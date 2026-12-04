'use strict';

const { prisma } = require('../../config/database');
const { NotFoundError, ExternalServiceError } = require('../../errors/AppError');
const { getPagination, buildSearchFilter, buildOrderBy } = require('../../utils/query');
const pythonClient = require('../../services/pythonClient');
const logger = require('../../config/logger');

function formatSermon(sermon) {
  if (!sermon) return sermon;
  return {
    ...sermon,
    speaker: sermon.preacher,
    preachedAt: sermon.sermonDate,
    duration: sermon.duration || 3600,
    tags: Array.isArray(sermon.tags) ? sermon.tags : (sermon.series ? [sermon.series] : []),
  };
}

async function listSermons(query, userRole) {
  const { page, limit, skip } = getPagination(query);
  const orderBy = buildOrderBy(query.sort, ['sermonDate', 'createdAt', 'title'], 'sermonDate', 'desc');

  const where = {};
  if (!['ADMIN', 'SUPER_ADMIN', 'PASTOR'].includes(userRole)) {
    where.status = 'PUBLISHED';
  } else if (query.status) {
    where.status = query.status;
  }
  if (query.series) where.series = { contains: query.series, mode: 'insensitive' };
  if (query.preacher) where.preacher = { contains: query.preacher, mode: 'insensitive' };
  if (query.search) {
    Object.assign(where, buildSearchFilter(query.search, ['title', 'description', 'preacher', 'series']));
  }

  const [sermons, total] = await Promise.all([
    prisma.sermon.findMany({ where, skip, take: limit, orderBy }),
    prisma.sermon.count({ where }),
  ]);

  return { sermons: sermons.map(formatSermon), total, page, limit };
}

async function getSermonById(id) {
  const sermon = await prisma.sermon.findUnique({ where: { id } });
  if (!sermon) throw new NotFoundError('Sermon');
  return formatSermon(sermon);
}

async function createSermon(data, createdById) {
  const payload = { ...data };
  if (payload.speaker && !payload.preacher) payload.preacher = payload.speaker;
  delete payload.speaker;
  if (payload.preachedAt && !payload.sermonDate) payload.sermonDate = new Date(payload.preachedAt);
  delete payload.preachedAt;
  delete payload.duration;
  delete payload.tags;

  if (!payload.sermonDate) payload.sermonDate = new Date();

  const created = await prisma.sermon.create({ data: { ...payload, createdById } });
  return formatSermon(created);
}

async function updateSermon(id, data) {
  const sermon = await prisma.sermon.findUnique({ where: { id } });
  if (!sermon) throw new NotFoundError('Sermon');

  const payload = { ...data };
  if (payload.speaker && !payload.preacher) payload.preacher = payload.speaker;
  delete payload.speaker;
  if (payload.preachedAt && !payload.sermonDate) payload.sermonDate = new Date(payload.preachedAt);
  delete payload.preachedAt;
  delete payload.duration;
  delete payload.tags;

  const updated = await prisma.sermon.update({ where: { id }, data: payload });
  return formatSermon(updated);
}

async function deleteSermon(id) {
  const sermon = await prisma.sermon.findUnique({ where: { id } });
  if (!sermon) throw new NotFoundError('Sermon');

  await prisma.sermon.delete({ where: { id } });
  return { success: true };
}

/**
 * Request a transcription job from the Python service.
 */
async function requestTranscription(sermonId, options = {}) {
  const sermon = await prisma.sermon.findUnique({ where: { id: sermonId } });
  if (!sermon) throw new NotFoundError('Sermon');

  if (!sermon.audioUrl && !sermon.videoUrl) {
    throw new Error('Sermon has no audio or video URL to transcribe');
  }

  let jobId;
  try {
    const response = await pythonClient.post('/internal/v1/sermons/transcriptions', {
      sermon_id: sermonId,
      media_url: sermon.audioUrl || sermon.videoUrl,
      priority: options.priority || 'NORMAL',
      language: options.language || 'en',
    });
    jobId = response.data?.job_id;
  } catch (err) {
    logger.error({ err, sermonId }, 'Failed to submit transcription job to Python service');
    throw new ExternalServiceError(
      'Transcription service is currently unavailable. Please try again later.',
      'PythonTranscriptionService',
    );
  }

  const updated = await prisma.sermon.update({
    where: { id: sermonId },
    data: { transcriptionJobId: jobId, transcriptionStatus: 'PROCESSING' },
  });

  logger.info({ sermonId, jobId }, 'Transcription job submitted');
  return formatSermon(updated);
}

/**
 * Retrieve a completed transcript for a sermon.
 */
async function getTranscript(sermonId) {
  const sermon = await prisma.sermon.findUnique({ where: { id: sermonId } });
  if (!sermon) throw new NotFoundError('Sermon');

  if (sermon.transcriptUrl) {
    return { transcriptUrl: sermon.transcriptUrl, status: sermon.transcriptionStatus };
  }

  if (!sermon.transcriptionJobId) {
    return { status: 'PENDING', message: 'No transcription job has been submitted for this sermon' };
  }

  try {
    const response = await pythonClient.get(`/internal/v1/sermons/${sermonId}/transcript`);
    const transcriptUrl = response.data?.transcript_url;

    if (transcriptUrl) {
      await prisma.sermon.update({
        where: { id: sermonId },
        data: { transcriptUrl, transcriptionStatus: 'COMPLETED' },
      });
    }

    return {
      status: response.data?.status || sermon.transcriptionStatus,
      transcriptUrl: transcriptUrl || null,
      data: response.data,
    };
  } catch (err) {
    logger.warn({ err, sermonId }, 'Could not fetch transcript from Python service');
    return { status: sermon.transcriptionStatus, message: 'Transcript not yet available' };
  }
}

/**
 * Callback from Python service to update transcription status.
 */
async function updateTranscriptionStatus(sermonId, status, transcriptUrl) {
  const sermon = await prisma.sermon.findUnique({ where: { id: sermonId } });
  if (!sermon) throw new NotFoundError('Sermon');

  const updated = await prisma.sermon.update({
    where: { id: sermonId },
    data: {
      transcriptionStatus: status,
      ...(transcriptUrl && { transcriptUrl }),
    },
  });
  return formatSermon(updated);
}

module.exports = {
  listSermons,
  getSermonById,
  createSermon,
  updateSermon,
  deleteSermon,
  requestTranscription,
  getTranscript,
  updateTranscriptionStatus,
};
