const responseInterceptor = (req, res, next) => {
  const originalJson = res.json.bind(res);

  res.json = (data) => {
    if (data && typeof data === 'object' && !data.hasOwnProperty('success')) {
      return originalJson({
        success: true,
        data,
        timestamp: new Date().toISOString(),
      });
    }
    return originalJson(data);
  };

  next();
};

module.exports = responseInterceptor;
