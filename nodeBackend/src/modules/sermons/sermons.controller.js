'use strict';

const service = require('./sermons.service');
const { success, created, paginated, noContent } = require('../../utils/response');

async function listSermons(req, res, next) {
  try {
    const { sermons, total, page, limit } = await service.listSermons(req.query, req.user?.role);
    return paginated(res, { data: sermons, total, page, limit });
  } catch (err) { next(err); }
}

async function getSermon(req, res, next) {
  try {
    const sermon = await service.getSermonById(req.params.id);
    return success(res, { data: sermon });
  } catch (err) { next(err); }
}

async function createSermon(req, res, next) {
  try {
    const sermon = await service.createSermon(req.body, req.user.id);
    return created(res, { data: sermon, message: 'Sermon created' });
  } catch (err) { next(err); }
}

async function updateSermon(req, res, next) {
  try {
    const sermon = await service.updateSermon(req.params.id, req.body);
    return success(res, { data: sermon, message: 'Sermon updated' });
  } catch (err) { next(err); }
}

async function deleteSermon(req, res, next) {
  try {
    await service.deleteSermon(req.params.id);
    return noContent(res);
  } catch (err) { next(err); }
}

async function requestTranscription(req, res, next) {
  try {
    const sermon = await service.requestTranscription(req.params.id, req.body);
    return success(res, { data: sermon, message: 'Transcription job submitted' });
  } catch (err) { next(err); }
}

async function getTranscript(req, res, next) {
  try {
    const transcript = await service.getTranscript(req.params.id);
    return success(res, { data: transcript });
  } catch (err) { next(err); }
}

module.exports = { listSermons, getSermon, createSermon, updateSermon, deleteSermon, requestTranscription, getTranscript };
