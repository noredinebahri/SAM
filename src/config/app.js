require('dotenv').config();

module.exports = {
  app: {
    name: process.env.APP_NAME || 'Smart Ads Manager',
    port: parseInt(process.env.PORT, 10) || 3000,
    env: process.env.NODE_ENV || 'development',
    url: process.env.APP_URL || 'http://localhost:3000',
  },
};
