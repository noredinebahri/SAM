const { DataTypes } = require('sequelize');
const sequelize = require('../../database');

const Campaign = sequelize.define('Campaign', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'user_id',
    references: { model: 'users', key: 'id' },
  },
  googleCampaignId: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'google_campaign_id',
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('draft', 'active', 'paused', 'removed', 'pending'),
    defaultValue: 'draft',
  },
  campaignType: {
    type: DataTypes.ENUM('search', 'display', 'shopping', 'video', 'performance_max', 'demand_gen'),
    allowNull: false,
    defaultValue: 'search',
    field: 'campaign_type',
  },
  budget: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
  },
  budgetType: {
    type: DataTypes.ENUM('daily', 'total'),
    defaultValue: 'daily',
    field: 'budget_type',
  },
  biddingStrategy: {
    type: DataTypes.ENUM('manual_cpc', 'maximize_clicks', 'maximize_conversions', 'target_cpa', 'target_roas', 'target_impression_share'),
    defaultValue: 'maximize_clicks',
    field: 'bidding_strategy',
  },
  targetCpa: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    field: 'target_cpa',
  },
  targetRoas: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    field: 'target_roas',
  },
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'start_date',
  },
  endDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'end_date',
  },
  targetLocations: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'target_locations',
  },
  targetLanguages: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'target_languages',
  },
  networkSettings: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'network_settings',
    defaultValue: { searchNetwork: true, displayNetwork: false },
  },
  // Performance metrics (synced from Google Ads)
  impressions: { type: DataTypes.INTEGER, defaultValue: 0 },
  clicks: { type: DataTypes.INTEGER, defaultValue: 0 },
  conversions: { type: DataTypes.INTEGER, defaultValue: 0 },
  cost: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  ctr: { type: DataTypes.DECIMAL(5, 4), defaultValue: 0 },
  avgCpc: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'avg_cpc' },
  lastSyncedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'last_synced_at',
  },
}, {
  tableName: 'campaigns',
});

module.exports = Campaign;
