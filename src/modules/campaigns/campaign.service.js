const Campaign = require('./campaign.model');
const AdGroup = require('../ad-groups/ad-group.model');
const { NotFoundException } = require('../../common/exceptions');
const { Op } = require('sequelize');

class CampaignService {
  async findAll(userId, { page = 1, limit = 10, status, search } = {}) {
    const where = { userId };
    if (status) where.status = status;
    if (search) where.name = { [Op.like]: `%${search}%` };

    const offset = (page - 1) * limit;
    const { rows, count } = await Campaign.findAndCountAll({
      where,
      include: [{ model: AdGroup, as: 'adGroups' }],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    return {
      campaigns: rows,
      total: count,
      page,
      totalPages: Math.ceil(count / limit),
    };
  }

  async findById(id, userId) {
    const campaign = await Campaign.findOne({
      where: { id, userId },
      include: [{ model: AdGroup, as: 'adGroups' }],
    });
    if (!campaign) throw new NotFoundException('Campaign not found');
    return campaign;
  }

  async create(userId, data) {
    return Campaign.create({ ...data, userId });
  }

  async update(id, userId, data) {
    const campaign = await this.findById(id, userId);
    const allowedFields = [
      'name', 'status', 'campaignType', 'budget', 'budgetType',
      'biddingStrategy', 'targetCpa', 'targetRoas', 'startDate',
      'endDate', 'targetLocations', 'targetLanguages', 'networkSettings',
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (data[field] !== undefined) updates[field] = data[field];
    }
    await campaign.update(updates);
    return campaign;
  }

  async delete(id, userId) {
    const campaign = await this.findById(id, userId);
    await campaign.update({ status: 'removed' });
    return { message: 'Campaign removed successfully' };
  }

  async getStats(userId) {
    const campaigns = await Campaign.findAll({ where: { userId } });
    return {
      total: campaigns.length,
      active: campaigns.filter(c => c.status === 'active').length,
      paused: campaigns.filter(c => c.status === 'paused').length,
      draft: campaigns.filter(c => c.status === 'draft').length,
      totalBudget: campaigns.reduce((sum, c) => sum + parseFloat(c.budget || 0), 0),
      totalClicks: campaigns.reduce((sum, c) => sum + (c.clicks || 0), 0),
      totalImpressions: campaigns.reduce((sum, c) => sum + (c.impressions || 0), 0),
      totalConversions: campaigns.reduce((sum, c) => sum + (c.conversions || 0), 0),
      totalCost: campaigns.reduce((sum, c) => sum + parseFloat(c.cost || 0), 0),
    };
  }
}

module.exports = new CampaignService();
