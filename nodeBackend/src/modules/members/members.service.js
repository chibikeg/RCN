'use strict';

const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { prisma } = require('../../config/database');
const { NotFoundError, ConflictError, BadRequestError } = require('../../errors/AppError');
const { getPagination, buildSearchFilter, buildOrderBy } = require('../../utils/query');

const MEMBER_INCLUDE = {
  profile: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      phone: true,
      avatarUrl: true,
      gender: true,
      user: {
        select: {
          id: true,
          email: true,
        },
      },
    },
  },
  departmentAssignments: {
    include: {
      department: {
        select: { id: true, name: true },
      },
    },
  },
};

function formatMember(member) {
  if (!member) return member;
  const email = member.profile?.user?.email || null;
  const firstName = member.profile?.firstName || '';
  const lastName = member.profile?.lastName || '';
  const phone = member.profile?.phone || null;
  const gender = member.profile?.gender || null;
  const avatarUrl = member.profile?.avatarUrl || null;

  return {
    ...member,
    firstName,
    lastName,
    name: `${firstName} ${lastName}`.trim(),
    email,
    phone,
    gender,
    avatarUrl,
  };
}

async function listMembers(query) {
  const { page, limit, skip } = getPagination(query);
  const orderBy = buildOrderBy(query.sort, ['createdAt', 'memberNumber', 'joinedDate']);

  const where = {};
  if (query.status) where.status = query.status;
  if (query.search) {
    where.OR = [
      { memberNumber: { contains: query.search, mode: 'insensitive' } },
      {
        profile: {
          OR: buildSearchFilter(query.search, ['firstName', 'lastName', 'phone']).OR,
        },
      },
    ];
  }

  const [members, total] = await Promise.all([
    prisma.member.findMany({ where, skip, take: limit, orderBy, include: MEMBER_INCLUDE }),
    prisma.member.count({ where }),
  ]);

  return { members: members.map(formatMember), total, page, limit };
}

async function getMemberById(id) {
  const member = await prisma.member.findUnique({
    where: { id },
    include: MEMBER_INCLUDE,
  });
  if (!member) throw new NotFoundError('Member');
  return formatMember(member);
}

async function createMember(data) {
  let profileId = data.profileId;

  // If profileId is not supplied, create or find user & profile from details
  if (!profileId) {
    const firstName = data.firstName?.trim();
    const lastName = data.lastName?.trim();
    if (!firstName || !lastName) {
      throw new BadRequestError('First name and last name are required to create a member');
    }

    const email = (data.email?.trim() || `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${Date.now()}@member.rcn.internal`).toLowerCase();

    let user = await prisma.user.findUnique({ where: { email }, include: { profile: true } });

    if (!user) {
      const defaultPasswordHash = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10);
      user = await prisma.user.create({
        data: {
          email,
          passwordHash: defaultPasswordHash,
          role: 'MEMBER',
          isActive: true,
          isEmailVerified: true,
          profile: {
            create: {
              firstName,
              lastName,
              phone: data.phone || null,
              gender: data.gender || null,
            },
          },
        },
        include: { profile: true },
      });
    }

    profileId = user.profile?.id;
    if (!profileId) {
      const profile = await prisma.profile.create({
        data: {
          userId: user.id,
          firstName,
          lastName,
          phone: data.phone || null,
          gender: data.gender || null,
        },
      });
      profileId = profile.id;
    }
  }

  // Check if profile already has a member record
  const existing = await prisma.member.findUnique({ where: { profileId } });
  if (existing) throw new ConflictError('This profile already has a membership record');

  // Generate unique member number
  const count = await prisma.member.count();
  const memberNumber = `RCN${String(count + 1).padStart(4, '0')}`;

  const memberData = {
    profileId,
    memberNumber,
    status: data.status || 'ACTIVE',
    joinedDate: data.joinedDate ? new Date(data.joinedDate) : new Date(),
    waterBaptism: Boolean(data.waterBaptism),
    holyGhostBaptism: Boolean(data.holyGhostBaptism),
    notes: data.notes || null,
  };

  const member = await prisma.member.create({
    data: memberData,
    include: MEMBER_INCLUDE,
  });

  if (data.departmentId) {
    try {
      await prisma.departmentMember.create({
        data: {
          departmentId: data.departmentId,
          memberId: member.id,
          role: 'MEMBER',
        },
      });
    } catch {
      // department assignment optional error ignored
    }
  }

  return formatMember(await getMemberById(member.id));
}

async function updateMember(id, data) {
  const member = await prisma.member.findUnique({ where: { id }, include: { profile: true } });
  if (!member) throw new NotFoundError('Member');

  const { firstName, lastName, phone, gender, departmentId, ...memberFields } = data;

  if (firstName || lastName || phone || gender) {
    await prisma.profile.update({
      where: { id: member.profileId },
      data: {
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(phone !== undefined && { phone }),
        ...(gender !== undefined && { gender }),
      },
    });
  }

  if (departmentId) {
    await prisma.departmentMember.upsert({
      where: { departmentId_memberId: { departmentId, memberId: id } },
      update: {},
      create: { departmentId, memberId: id, role: 'MEMBER' },
    });
  }

  const updated = await prisma.member.update({
    where: { id },
    data: memberFields,
    include: MEMBER_INCLUDE,
  });

  return formatMember(updated);
}

async function deleteMember(id) {
  const member = await prisma.member.findUnique({ where: { id } });
  if (!member) throw new NotFoundError('Member');

  await prisma.member.delete({ where: { id } });
  return { success: true };
}

module.exports = { listMembers, getMemberById, createMember, updateMember, deleteMember };
