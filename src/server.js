const app = require('./app');
const { initDatabase } = require('./database/associations');
const { logger } = require('./common/middleware/logger');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    // Initialize database
    await initDatabase();

    // Start server
    app.listen(PORT, () => {
      logger.info(`🚀 Smart Ads Manager running at http://localhost:${PORT}`);
      logger.info(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`🔗 Dashboard: http://localhost:${PORT}/dashboard`);
      logger.info(`✨ AI Generator: http://localhost:${PORT}/generator`);
    });
  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
};

startServer();
