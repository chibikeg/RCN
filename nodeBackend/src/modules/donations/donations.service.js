'use strict';

const Stripe = require('stripe');
const { prisma } = require('../../config/database');
const { NotFoundError, BadRequestError } = require('../../errors/AppError');
const { getPagination, buildOrderBy } = require('../../utils/query');
const env = require('../../config/env');
const logger = require('../../config/logger');

let stripe;
function getStripe() {
  if (!stripe && env.STRIPE_SECRET_KEY) {
    stripe = new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: '2024-06-20' });
  }
  return stripe;
}

/**
 * Create a Stripe Checkout Session and record the pending donation.
 */
async function initiateCheckout({ amount, currency, purpose, donorName, donorEmail, successUrl, cancelUrl }, donorProfileId) {
  const stripeClient = getStripe();

  if (!stripeClient) {
    throw new BadRequestError('Payment processing is not configured. Contact an administrator.');
  }

  const amountInSmallestUnit = Math.round(amount * 100);

  // Create the donation record first
  const donation = await prisma.donation.create({
    data: {
      donorId: donorProfileId || null,
      donorName,
      donorEmail,
      amount,
      currency: currency.toLowerCase(),
      purpose,
      status: 'PENDING',
    },
  });

  let session;
  try {
    session = await stripeClient.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: currency.toLowerCase(),
            unit_amount: amountInSmallestUnit,
            product_data: {
              name: `Church Donation — ${purpose}`,
              description: `${donorName || 'Anonymous'} | ${new Date().toISOString().split('T')[0]}`,
            },
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        donationId: donation.id,
        purpose,
      },
      customer_email: donorEmail || undefined,
    });
  } catch (err) {
    // Roll back the pending donation on Stripe error
    await prisma.donation.delete({ where: { id: donation.id } });
    logger.error({ err }, 'Stripe checkout session creation failed');
    throw new BadRequestError('Failed to create payment session. Please try again.');
  }

  // Store the Stripe session reference
  await prisma.paymentTransaction.create({
    data: {
      donationId: donation.id,
      providerReference: session.id,
      amount,
      currency: currency.toLowerCase(),
      status: 'PENDING',
    },
  });

  return {
    donationId: donation.id,
    checkoutUrl: session.url,
    sessionId: session.id,
  };
}

/**
 * Process an incoming Stripe webhook event.
 * Handles checkout.session.completed and payment_intent events.
 */
async function handleWebhook(rawBody, signature) {
  const stripeClient = getStripe();

  if (!stripeClient) {
    logger.warn('Stripe webhook received but Stripe is not configured');
    return { received: true };
  }

  let event;
  try {
    event = stripeClient.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    logger.warn({ err: err.message }, 'Stripe webhook signature verification failed');
    throw new BadRequestError(`Webhook signature verification failed: ${err.message}`);
  }

  logger.info({ eventType: event.type, eventId: event.id }, 'Stripe webhook received');

  // Idempotency check
  const existingTx = await prisma.paymentTransaction.findFirst({
    where: { providerEventId: event.id },
  });
  if (existingTx) {
    logger.info({ eventId: event.id }, 'Duplicate webhook event, skipping');
    return { received: true };
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const donationId = session.metadata?.donationId;

    if (donationId) {
      const tx = await prisma.paymentTransaction.findFirst({
        where: { providerReference: session.id },
      });

      if (tx) {
        await prisma.$transaction([
          prisma.paymentTransaction.update({
            where: { id: tx.id },
            data: { status: 'COMPLETED', providerEventId: event.id, rawPayload: event },
          }),
          prisma.donation.update({
            where: { id: donationId },
            data: { status: 'COMPLETED' },
          }),
        ]);
        logger.info({ donationId, sessionId: session.id }, 'Donation marked as COMPLETED');
      }
    }
  }

  if (event.type === 'checkout.session.expired') {
    const session = event.data.object;
    const donationId = session.metadata?.donationId;
    if (donationId) {
      await prisma.donation.update({ where: { id: donationId }, data: { status: 'FAILED' } });
    }
  }

  return { received: true };
}

async function listDonations(query) {
  const { page, limit, skip } = getPagination(query);
  const orderBy = buildOrderBy(query.sort, ['createdAt', 'amount'], 'createdAt', 'desc');

  const where = {};
  if (query.status) where.status = query.status;
  if (query.purpose) where.purpose = { contains: query.purpose, mode: 'insensitive' };
  if (query.from || query.to) {
    where.createdAt = {};
    if (query.from) where.createdAt.gte = new Date(query.from);
    if (query.to) where.createdAt.lte = new Date(query.to);
  }

  const [donations, total] = await Promise.all([
    prisma.donation.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: { transaction: { select: { providerReference: true, status: true } } },
    }),
    prisma.donation.count({ where }),
  ]);

  return { donations, total, page, limit };
}

async function getDonationById(id) {
  const donation = await prisma.donation.findUnique({
    where: { id },
    include: { transaction: true },
  });
  if (!donation) throw new NotFoundError('Donation');
  return donation;
}

module.exports = { initiateCheckout, handleWebhook, listDonations, getDonationById };
