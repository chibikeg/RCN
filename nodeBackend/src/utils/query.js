'use strict';

/**
 * Pagination helper.
 * Parses and validates page/limit query parameters.
 */
function getPagination(query) {
  const page = Math.max(1, parseInt(query.page || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(query.limit || '20', 10)));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

/**
 * Build a Prisma `where` clause for a text search across given fields.
 */
function buildSearchFilter(search, fields) {
  if (!search || !fields.length) return {};
  return {
    OR: fields.map((field) => ({
      [field]: { contains: search, mode: 'insensitive' },
    })),
  };
}

/**
 * Build a Prisma `orderBy` from a query string like `?sort=createdAt:desc`
 */
function buildOrderBy(sort, allowedFields, defaultField = 'createdAt', defaultDir = 'desc') {
  if (!sort) return { [defaultField]: defaultDir };
  const [field, dir] = sort.split(':');
  if (!allowedFields.includes(field)) return { [defaultField]: defaultDir };
  const direction = dir === 'asc' ? 'asc' : 'desc';
  return { [field]: direction };
}

module.exports = { getPagination, buildSearchFilter, buildOrderBy };
