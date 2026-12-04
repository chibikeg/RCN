'use strict';

const { prisma } = require('../../config/database');
const { NotFoundError, ConflictError } = require('../../errors/AppError');
const { getPagination, buildSearchFilter, buildOrderBy } = require('../../utils/query');

async function listDepartments(query) {
  const { page, limit, skip } = getPagination(query);
  const orderBy = buildOrderBy(query.sort, ['name', 'createdAt']);

  const where = {};
  if (typeof query.isActive !== 'undefined') where.isActive = query.isActive;
  if (query.search) {
    Object.assign(where, buildSearchFilter(query.search, ['name', 'description']));
  }

  const [departments, total] = await Promise.all([
    prisma.department.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: { _count: { select: { members: true } } },
    }),
    prisma.department.count({ where }),
  ]);

  return { departments, total, page, limit };
}

async function getDepartmentById(id) {
  const dept = await prisma.department.findUnique({
    where: { id },
    include: {
      members: {
        include: {
          member: {
            include: {
              profile: { select: { firstName: true, lastName: true, avatarUrl: true } },
            },
          },
        },
      },
      _count: { select: { members: true } },
    },
  });
  if (!dept) throw new NotFoundError('Department');
  return dept;
}

async function createDepartment(data) {
  const existing = await prisma.department.findUnique({ where: { name: data.name } });
  if (existing) throw new ConflictError(`Department "${data.name}" already exists`);
  return prisma.department.create({ data });
}

async function updateDepartment(id, data) {
  const dept = await prisma.department.findUnique({ where: { id } });
  if (!dept) throw new NotFoundError('Department');
  if (data.name && data.name !== dept.name) {
    const conflict = await prisma.department.findUnique({ where: { name: data.name } });
    if (conflict) throw new ConflictError(`Department "${data.name}" already exists`);
  }
  return prisma.department.update({ where: { id }, data });
}

async function deleteDepartment(id) {
  const dept = await prisma.department.findUnique({ where: { id } });
  if (!dept) throw new NotFoundError('Department');
  await prisma.department.delete({ where: { id } });
  return { success: true };
}

async function assignMember(departmentId, memberId, role) {
  const dept = await prisma.department.findUnique({ where: { id: departmentId } });
  if (!dept) throw new NotFoundError('Department');

  const member = await prisma.member.findUnique({ where: { id: memberId } });
  if (!member) throw new NotFoundError('Member');

  const existing = await prisma.departmentMember.findUnique({
    where: { departmentId_memberId: { departmentId, memberId } },
  });
  if (existing) throw new ConflictError('Member is already assigned to this department');

  return prisma.departmentMember.create({
    data: { departmentId, memberId, role },
    include: {
      member: {
        include: { profile: { select: { firstName: true, lastName: true } } },
      },
    },
  });
}

async function removeMember(departmentId, memberId) {
  const assignment = await prisma.departmentMember.findUnique({
    where: { departmentId_memberId: { departmentId, memberId } },
  });
  if (!assignment) throw new NotFoundError('Department member assignment');
  await prisma.departmentMember.delete({
    where: { departmentId_memberId: { departmentId, memberId } },
  });
}

module.exports = {
  listDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  assignMember,
  removeMember,
};
