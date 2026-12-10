// Wraps an async route handler so a thrown error or rejected promise reaches
// the error handler below instead of crashing the request.
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// 404 for any /api route that doesn't exist.
function notFound(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found.` });
}

// Central error handler: every error becomes a JSON response with a status.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON.' });
  }
  // Postgres constraint violations
  if (err.code === '23505') return res.status(409).json({ error: 'That record already exists.' });
  if (err.code === '23514') return res.status(400).json({ error: 'Data failed a database check.' });

  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    error: status >= 500 && !err.status ? 'Something went wrong on our end.' : err.message,
    ...(err.details ? { details: err.details } : {}),
  });
}

module.exports = { asyncHandler, notFound, errorHandler };
