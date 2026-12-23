// Runs when no route matches the request
const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// One central place that turns every error into a JSON response
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message;

  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON in request body';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => (e.name === 'CastError' ? `Invalid value for ${e.path}` : e.message))
      .join(', ');
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.code === 11000) {
    statusCode = 400;
    message = 'Duplicate value is not allowed';
  } else if (statusCode >= 500) {
    // Log details on the server only; never send them to the client
    console.error(err);
    statusCode = 500;
    message = 'Internal server error';
  }

  res.status(statusCode).json({ success: false, message });
};

module.exports = { notFound, errorHandler };
