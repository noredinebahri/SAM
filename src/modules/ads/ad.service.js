const Ad = require('./ad.model');
const AdGroup = require('../ad-groups/ad-group.model');
const { NotFoundException } = require('../../common/exceptions');

class AdService {
  async findAllByAdGroup(adGroupId) {
    return Ad.findAll({
      where: { adGroupId },
      include: [{ model: AdGroup, as: 'adGroup' }],
      order: [['createdAt', 'DESC']],
    });
  }

  async findById(id) {
    const ad = await Ad.findByPk(id, {
      include: [{ model: AdGroup, as: 'adGroup' }],
    });
    if (!ad) throw new NotFoundException('Ad not found');
    return ad;
  }

  async create(adGroupId, data) {
    return Ad.create({ ...data, adGroupId });
  }

  async update(id, data) {
    const ad = await this.findById(id);
    const allowedFields = [
      'adType', 'status', 'headlines', 'descriptions',
      'finalUrl', 'displayUrl', 'path1', 'path2',
      'sitelinks', 'callouts',
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (data[field] !== undefined) updates[field] = data[field];
    }
    await ad.update(updates);
    return ad;
  }

  async delete(id) {
    const ad = await this.findById(id);
    await ad.update({ status: 'removed' });
    return { message: 'Ad removed' };
  }

  async createFromAI(adGroupId, generatedData) {
    return Ad.create({
      adGroupId,
      adType: 'responsive_search',
      status: 'draft',
      headlines: generatedData.headlines,
      descriptions: generatedData.descriptions,
      finalUrl: generatedData.finalUrl,
      path1: generatedData.path1,
      path2: generatedData.path2,
      isAiGenerated: true,
      aiPrompt: generatedData.prompt,
    });
  }
}

module.exports = new AdService();
