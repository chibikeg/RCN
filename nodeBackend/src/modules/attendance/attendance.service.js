'use strict';

const { prisma } = require('../../config/database');
const { Prisma } = require('@prisma/client');
const { getPagination, buildOrderBy } = require('../../utils/query');

const ATTENDANCE_INCLUDE = {
  member: {
    include: {
      profile: { select: { firstName: true, lastName: true } },
    },
  },
  event: { select: { id: true, title: true, startDate: true } },
};

async function recordAttendance(data, recordedById) {
  return prisma.attendanceRecord.create({
    data: { ...data, recordedById },
    include: ATTENDANCE_INCLUDE,
  });
}

async function bulkRecordAttendance(records, recordedById) {
  const data = records.map((r) => ({ ...r, recordedById }));
  return prisma.$transaction(
    data.map((d) => prisma.attendanceRecord.create({ data: d, include: ATTENDANCE_INCLUDE })),
  );
}

async function listAttendance(query) {
  const { page, limit, skip } = getPagination(query);
  const orderBy = buildOrderBy(query.sort, ['serviceDate', 'createdAt'], 'serviceDate', 'desc');

  const where = {};
  if (query.memberId) where.memberId = query.memberId;
  if (query.eventId) where.eventId = query.eventId;
  if (query.attendanceType) where.attendanceType = query.attendanceType;
  if (query.from || query.to) {
    where.serviceDate = {};
    if (query.from) where.serviceDate.gte = new Date(query.from);
    if (query.to) where.serviceDate.lte = new Date(query.to);
  }

  const [records, total] = await Promise.all([
    prisma.attendanceRecord.findMany({ where, skip, take: limit, orderBy, include: ATTENDANCE_INCLUDE }),
    prisma.attendanceRecord.count({ where }),
  ]);

  return { records, total, page, limit };
}

async function getAttendanceSummary(query) {
  const where = {};
  if (query.attendanceType) where.attendanceType = query.attendanceType;
  if (query.from || query.to) {
    where.serviceDate = {};
    if (query.from) where.serviceDate.gte = new Date(query.from);
    if (query.to) where.serviceDate.lte = new Date(query.to);
  }

  const [totalRecords, byType] = await Promise.all([
    prisma.attendanceRecord.count({ where }),
    prisma.attendanceRecord.groupBy({
      by: ['attendanceType'],
      where,
      _count: { id: true },
    }),
  ]);

  // Weekly breakdown (composed with prisma.sql fragments — nested $queryRaw breaks the SQL)
  const fromDate = query.from ? new Date(query.from) : null;
  const toDate = query.to ? new Date(query.to) : null;

  const weeklyData = await prisma.$queryRaw`
    SELECT
      DATE_TRUNC('week', "serviceDate") as week,
      COUNT(*) as count,
      "attendanceType"
    FROM attendance_records
    WHERE 1=1
      ${fromDate ? Prisma.sql`AND "serviceDate" >= ${fromDate}` : Prisma.empty}
      ${toDate ? Prisma.sql`AND "serviceDate" <= ${toDate}` : Prisma.empty}
    GROUP BY week, "attendanceType"
    ORDER BY week DESC
    LIMIT 52
  `;

  return {
    total: totalRecords,
    byType: byType.map((g) => ({ type: g.attendanceType, count: g._count.id })),
    weeklyBreakdown: weeklyData,
  };
}

module.exports = { recordAttendance, bulkRecordAttendance, listAttendance, getAttendanceSummary };
