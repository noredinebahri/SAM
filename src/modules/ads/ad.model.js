const { DataTypes } = require('sequelize');
const sequelize = require('../../database');

const Ad = sequelize.define('Ad', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  adGroupId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'ad_group_id',
    references: { model: 'ad_groups', key: 'id' },
  },
  googleAdId: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'google_ad_id',
  },
  adType: {
    type: DataTypes.ENUM('responsive_search', 'responsive_display', 'expanded_text', 'call', 'discovery'),
    defaultValue: 'responsive_search',
    field: 'ad_type',
  },
  status: {
    type: DataTypes.ENUM('active', 'paused', 'removed', 'draft'),
    defaultValue: 'draft',
  },
  // Responsive Search Ad fields
  headlines: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Array of up to 15 headlines (max 30 chars each)',
  },
  descriptions: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Array of up to 4 descriptions (max 90 chars each)',
  },
  // Display URLs
  finalUrl: {
    type: DataTypes.STRING(2048),
    allowNull: true,
    field: 'final_url',
    validate: { isUrl: true },
  },
  displayUrl: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'display_url',
  },
  path1: {
    type: DataTypes.STRING(15),
    allowNull: true,
  },
  path2: {
    type: DataTypes.STRING(15),
    allowNull: true,
  },
  // Sitelinks & extensions
  sitelinks: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  callouts: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  // AI generated flag
  isAiGenerated: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_ai_generated',
  },
  aiPrompt: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'ai_prompt',
  },
  qualityScore: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'quality_score',
  },
  // Performance
  impressions: { type: DataTypes.INTEGER, defaultValue: 0 },
  clicks: { type: DataTypes.INTEGER, defaultValue: 0 },
  conversions: { type: DataTypes.INTEGER, defaultValue: 0 },
  cost: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
}, {
  tableName: 'ads',
});

module.exports = Ad;
