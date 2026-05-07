const AdGroup = require('./ad-group.model');
const Ad = require('../ads/ad.model');
const Keyword = require('../keywords/keyword.model');
const Campaign = require('../campaigns/campaign.model');
const { NotFoundException } = require('../../common/exceptions');

class AdGroupService {
  async findAllByCampaign(campaignId, userId) {
    // Verify campaign belongs to user
    const campaign = await Campaign.findOne({ where: { id: campaignId, userId } });
    if (!campaign) throw new NotFoundException('Campaign not found');

    return AdGroup.findAll({
      where: { campaignId },
      include: [
        { model: Ad, as: 'ads' },
        { model: Keyword, as: 'keywords' },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  async findById(id) {
    const adGroup = await AdGroup.findByPk(id, {
      include: [
        { model: Ad, as: 'ads' },
        { model: Keyword, as: 'keywords' },
        { model: Campaign, as: 'campaign' },
      ],
    });
    if (!adGroup) throw new NotFoundException('Ad Group not found');
    return adGroup;
  }

  async create(campaignId, data) {
    return AdGroup.create({ ...data, campaignId });
  }

  async update(id, data) {
    const adGroup = await this.findById(id);
    await adGroup.update(data);
    return adGroup;
  }

  async delete(id) {
    const adGroup = await this.findById(id);
    await adGroup.update({ status: 'removed' });
    return { message: 'Ad Group removed' };
  }
}

module.exports = new AdGroupService();
