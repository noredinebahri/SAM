const sequelize = require('./index');
const User = require('../modules/users/user.model');
const Campaign = require('../modules/campaigns/campaign.model');
const AdGroup = require('../modules/ad-groups/ad-group.model');
const Ad = require('../modules/ads/ad.model');
const Keyword = require('../modules/keywords/keyword.model');

// === Associations ===

// User -> Campaigns
User.hasMany(Campaign, { foreignKey: 'user_id', as: 'campaigns' });
Campaign.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Campaign -> AdGroups
Campaign.hasMany(AdGroup, { foreignKey: 'campaign_id', as: 'adGroups' });
AdGroup.belongsTo(Campaign, { foreignKey: 'campaign_id', as: 'campaign' });

// AdGroup -> Ads
AdGroup.hasMany(Ad, { foreignKey: 'ad_group_id', as: 'ads' });
Ad.belongsTo(AdGroup, { foreignKey: 'ad_group_id', as: 'adGroup' });

// AdGroup -> Keywords
AdGroup.hasMany(Keyword, { foreignKey: 'ad_group_id', as: 'keywords' });
Keyword.belongsTo(AdGroup, { foreignKey: 'ad_group_id', as: 'adGroup' });

const initDatabase = async (force = false) => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    await sequelize.sync({ alter: true });
    console.log('✅ All models synchronized.');
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error.message);
    throw error;
  }
};

module.exports = {
  sequelize,
  User,
  Campaign,
  AdGroup,
  Ad,
  Keyword,
  initDatabase,
};
