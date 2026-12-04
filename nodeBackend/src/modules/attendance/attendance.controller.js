'use strict';

const service = require('./attendance.service');
const { success, created, paginated } = require('../../utils/response');

async function recordAttendance(req, res, next) {
  try {
    const record = await service.recordAttendance(req.body, req.user.id);
    return created(res, { data: record, message: 'Attendance recorded' });
  } catch (err) { next(err); }
}

async function bulkRecord(req, res, next) {
  try {
    const records = await service.bulkRecordAttendance(req.body.records, req.user.id);
    return created(res, { data: records, message: `${records.length} attendance records saved` });
  } catch (err) { next(err); }
}

async function listAttendance(req, res, next) {
  try {
    const { records, total, page, limit } = await service.listAttendance(req.query);
    return paginated(res, { data: records, total, page, limit });
  } catch (err) { next(err); }
}

async function getAttendanceSummary(req, res, next) {
  try {
    const summary = await service.getAttendanceSummary(req.query);
    return success(res, { data: summary });
  } catch (err) { next(err); }
}

module.exports = { recordAttendance, bulkRecord, listAttendance, getAttendanceSummary };
