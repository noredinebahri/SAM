const { DataTypes } = require('sequelize');
const sequelize = require('../../database');

const Keyword = sequelize.define('Keyword', {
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
  googleKeywordId: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'google_keyword_id',
  },
  text: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  matchType: {
    type: DataTypes.ENUM('exact', 'phrase', 'broad'),
    defaultValue: 'broad',
    field: 'match_type',
  },
  status: {
    type: DataTypes.ENUM('active', 'paused', 'removed'),
    defaultValue: 'active',
  },
  bid: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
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
  avgCpc: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'avg_cpc' },
  avgPosition: { type: DataTypes.DECIMAL(3, 1), allowNull: true, field: 'avg_position' },
}, {
  tableName: 'keywords',
});

module.exports = Keyword;
