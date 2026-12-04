'use strict';

const { prisma } = require('../../config/database');
const { NotFoundError } = require('../../errors/AppError');
const { getPagination, buildOrderBy } = require('../../utils/query');

const ROSTER_INCLUDE = {
  department: { select: { id: true, name: true } },
  assignments: true,
};

async function listRosters(query) {
  const { page, limit, skip } = getPagination(query);
  const orderBy = buildOrderBy(query.sort, ['serviceDate', 'createdAt', 'title'], 'serviceDate', 'asc');

  const where = {};
  if (query.departmentId) where.departmentId = query.departmentId;
  if (query.from || query.to) {
    where.serviceDate = {};
    if (query.from) where.serviceDate.gte = new Date(query.from);
    if (query.to) where.serviceDate.lte = new Date(query.to);
  }

  const [rosters, total] = await Promise.all([
    prisma.serviceRoster.findMany({ where, skip, take: limit, orderBy, include: ROSTER_INCLUDE }),
    prisma.serviceRoster.count({ where }),
  ]);

  return { rosters, total, page, limit };
}

async function getRosterById(id) {
  const roster = await prisma.serviceRoster.findUnique({
    where: { id },
    include: ROSTER_INCLUDE,
  });
  if (!roster) throw new NotFoundError('Service Roster');
  return roster;
}

async function createRoster(data, createdById) {
  const { assignments = [], ...rosterData } = data;
  return prisma.serviceRoster.create({
    data: {
      ...rosterData,
      createdById,
      assignments: { create: assignments },
    },
    include: ROSTER_INCLUDE,
  });
}

async function updateRoster(id, data) {
  const roster = await prisma.serviceRoster.findUnique({ where: { id } });
  if (!roster) throw new NotFoundError('Service Roster');
  const { assignments, ...rosterData } = data;

  return prisma.$transaction(async (tx) => {
    if (assignments) {
      await tx.rosterAssignment.deleteMany({ where: { rosterId: id } });
      await tx.rosterAssignment.createMany({ data: assignments.map((a) => ({ ...a, rosterId: id })) });
    }
    return tx.serviceRoster.update({ where: { id }, data: rosterData, include: ROSTER_INCLUDE });
  });
}

async function deleteRoster(id) {
  const roster = await prisma.serviceRoster.findUnique({ where: { id } });
  if (!roster) throw new NotFoundError('Service Roster');
  await prisma.serviceRoster.delete({ where: { id } });
  return { success: true };
}

module.exports = { listRosters, getRosterById, createRoster, updateRoster, deleteRoster };
