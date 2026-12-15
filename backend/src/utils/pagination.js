function getPagination(query = {}, defaults = {}) {
  const defaultLimit = defaults.limit || 12;
  const maxLimit = defaults.maxLimit || 100;

  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(query.limit, 10) || defaultLimit, 1), maxLimit);

  return { page, limit, offset: (page - 1) * limit };
}

function buildMeta(total, { page, limit }) {
  const totalPages = limit > 0 ? Math.ceil(total / limit) : 0;
  return {
    page,
    limit,
    total,
    total_pages: totalPages,
    has_prev: page > 1,
    has_next: page < totalPages,
  };
}

module.exports = { getPagination, buildMeta };
