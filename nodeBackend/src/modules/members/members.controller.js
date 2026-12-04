'use strict';

const membersService = require('./members.service');
const { success, created, paginated, noContent } = require('../../utils/response');

async function listMembers(req, res, next) {
  try {
    const { members, total, page, limit } = await membersService.listMembers(req.query);
    return paginated(res, { data: members, total, page, limit });
  } catch (err) {
    next(err);
  }
}

async function getMember(req, res, next) {
  try {
    const member = await membersService.getMemberById(req.params.id);
    return success(res, { data: member });
  } catch (err) {
    next(err);
  }
}

async function createMember(req, res, next) {
  try {
    const member = await membersService.createMember(req.body);
    return created(res, { data: member, message: 'Member record created' });
  } catch (err) {
    next(err);
  }
}

async function updateMember(req, res, next) {
  try {
    const member = await membersService.updateMember(req.params.id, req.body);
    return success(res, { data: member, message: 'Member updated' });
  } catch (err) {
    next(err);
  }
}

async function deleteMember(req, res, next) {
  try {
    await membersService.deleteMember(req.params.id);
    return noContent(res);
  } catch (err) {
    next(err);
  }
}

module.exports = { listMembers, getMember, createMember, updateMember, deleteMember };
