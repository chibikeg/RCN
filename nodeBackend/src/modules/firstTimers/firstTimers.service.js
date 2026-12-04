'use strict';

const { prisma } = require('../../config/database');
const { NotFoundError } = require('../../errors/AppError');
const { getPagination, buildSearchFilter, buildOrderBy } = require('../../utils/query');

async function registerFirstTimer(data) {
  const convertedAt = data.status === 'CONVERTED' ? (data.convertedAt || new Date()) : null;
  return prisma.firstTimer.create({ data: { ...data, convertedAt } });
}

async function listFirstTimers(query) {
  const { page, limit, skip } = getPagination(query);
  const orderBy = buildOrderBy(query.sort, ['serviceDate', 'createdAt', 'status'], 'serviceDate', 'desc');

  const where = {};
  if (query.status) where.status = query.status;
  if (query.from || query.to) {
    where.serviceDate = {};
    if (query.from) where.serviceDate.gte = new Date(query.from);
    if (query.to) where.serviceDate.lte = new Date(query.to);
  }
  if (query.search) {
    Object.assign(where, buildSearchFilter(query.search, ['firstName', 'lastName', 'phone', 'email']));
  }

  const [records, total] = await Promise.all([
    prisma.firstTimer.findMany({ where, skip, take: limit, orderBy }),
    prisma.firstTimer.count({ where }),
  ]);

  return { records, total, page, limit };
}

async function getFirstTimerById(id) {
  const ft = await prisma.firstTimer.findUnique({ where: { id } });
  if (!ft) throw new NotFoundError('First-timer record');
  return ft;
}

async function updateFirstTimer(id, data) {
  const ft = await prisma.firstTimer.findUnique({ where: { id } });
  if (!ft) throw new NotFoundError('First-timer record');

  const convertedAt =
    data.status === 'CONVERTED' && !ft.convertedAt ? new Date() : data.convertedAt;

  return prisma.firstTimer.update({ where: { id }, data: { ...data, convertedAt } });
}

module.exports = { registerFirstTimer, listFirstTimers, getFirstTimerById, updateFirstTimer };
