const { DataTypes } = require('sequelize');
const sequelize = require('../../database');

const AdGroup = sequelize.define('AdGroup', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  campaignId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'campaign_id',
    references: { model: 'campaigns', key: 'id' },
  },
  googleAdGroupId: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'google_ad_group_id',
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('active', 'paused', 'removed'),
    defaultValue: 'active',
  },
  cpcBid: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    field: 'cpc_bid',
  },
  // Performance
  impressions: { type: DataTypes.INTEGER, defaultValue: 0 },
  clicks: { type: DataTypes.INTEGER, defaultValue: 0 },
  conversions: { type: DataTypes.INTEGER, defaultValue: 0 },
  cost: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
}, {
  tableName: 'ad_groups',
});

module.exports = AdGroup;
