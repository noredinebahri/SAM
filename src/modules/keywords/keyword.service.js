const Keyword = require('./keyword.model');
const AdGroup = require('../ad-groups/ad-group.model');
const { NotFoundException } = require('../../common/exceptions');

class KeywordService {
  async findAllByAdGroup(adGroupId) {
    return Keyword.findAll({
      where: { adGroupId },
      order: [['createdAt', 'DESC']],
    });
  }

  async findById(id) {
    const keyword = await Keyword.findByPk(id, {
      include: [{ model: AdGroup, as: 'adGroup' }],
    });
    if (!keyword) throw new NotFoundException('Keyword not found');
    return keyword;
  }

  async create(adGroupId, data) {
    return Keyword.create({ ...data, adGroupId });
  }

  async bulkCreate(adGroupId, keywords) {
    const records = keywords.map(k => ({
      ...k,
      adGroupId,
    }));
    return Keyword.bulkCreate(records);
  }

  async update(id, data) {
    const keyword = await this.findById(id);
    await keyword.update(data);
    return keyword;
  }

  async delete(id) {
    const keyword = await this.findById(id);
    await keyword.destroy();
    return { message: 'Keyword removed' };
  }
}

module.exports = new KeywordService();
