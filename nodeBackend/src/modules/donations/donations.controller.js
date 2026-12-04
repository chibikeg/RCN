'use strict';

const service = require('./donations.service');
const { success, created, paginated } = require('../../utils/response');

async function initiateCheckout(req, res, next) {
  try {
    const profileId = req.user?.profile?.id || null;
    const result = await service.initiateCheckout(req.body, profileId);
    return created(res, { data: result, message: 'Checkout session created' });
  } catch (err) { next(err); }
}

async function handleWebhook(req, res, next) {
  try {
    const signature = req.headers['stripe-signature'];
    // req.body must be raw buffer (see routes)
    const result = await service.handleWebhook(req.body, signature);
    return res.status(200).json(result);
  } catch (err) { next(err); }
}

async function listDonations(req, res, next) {
  try {
    const { donations, total, page, limit } = await service.listDonations(req.query);
    return paginated(res, { data: donations, total, page, limit });
  } catch (err) { next(err); }
}

async function getDonation(req, res, next) {
  try {
    const donation = await service.getDonationById(req.params.id);
    return success(res, { data: donation });
  } catch (err) { next(err); }
}

module.exports = { initiateCheckout, handleWebhook, listDonations, getDonation };
