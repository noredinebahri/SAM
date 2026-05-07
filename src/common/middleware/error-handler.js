const { HttpException } = require('../exceptions');

const errorHandler = (err, req, res, _next) => {
  const statusCode = err instanceof HttpException ? err.statusCode : 500;
  const message = err.message || 'Internal Server Error';

  console.error(`[ERROR] ${statusCode} - ${message}`, err.stack);

  if (req.xhr || req.headers.accept?.includes('application/json')) {
    return res.status(statusCode).json({
      success: false,
      statusCode,
      message,
      ...(err.details && { details: err.details }),
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
  }

  res.status(statusCode).render('error', {
    title: `Error ${statusCode}`,
    statusCode,
    message,
    layout: 'main',
  });
};

module.exports = errorHandler;
