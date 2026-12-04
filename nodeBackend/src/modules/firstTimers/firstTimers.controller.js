'use strict';

const service = require('./firstTimers.service');
const { success, created, paginated } = require('../../utils/response');

async function registerFirstTimer(req, res, next) {
  try {
    const ft = await service.registerFirstTimer(req.body);
    return created(res, { data: ft, message: 'First-timer registered' });
  } catch (err) { next(err); }
}

async function listFirstTimers(req, res, next) {
  try {
    const { records, total, page, limit } = await service.listFirstTimers(req.query);
    return paginated(res, { data: records, total, page, limit });
  } catch (err) { next(err); }
}

async function getFirstTimer(req, res, next) {
  try {
    const ft = await service.getFirstTimerById(req.params.id);
    return success(res, { data: ft });
  } catch (err) { next(err); }
}

async function updateFirstTimer(req, res, next) {
  try {
    const ft = await service.updateFirstTimer(req.params.id, req.body);
    return success(res, { data: ft, message: 'First-timer record updated' });
  } catch (err) { next(err); }
}

module.exports = { registerFirstTimer, listFirstTimers, getFirstTimer, updateFirstTimer };
