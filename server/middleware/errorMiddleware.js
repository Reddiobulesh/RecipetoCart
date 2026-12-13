const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || (error.name === "CastError" ? 400 : 500);
  const message =
    error.type === "entity.parse.failed"
      ? "Invalid JSON request body"
      : statusCode === 500
        ? "Internal server error"
        : error.message;

  if (statusCode === 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = { notFound, errorHandler };
