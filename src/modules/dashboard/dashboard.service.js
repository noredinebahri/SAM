const campaignService = require('../campaigns/campaign.service');
const Campaign = require('../campaigns/campaign.model');
const Ad = require('../ads/ad.model');
const AdGroup = require('../ad-groups/ad-group.model');
const Keyword = require('../keywords/keyword.model');

class DashboardService {
  async getDashboardData(userId) {
    const stats = await campaignService.getStats(userId);

    // Recent campaigns
    const recentCampaigns = await Campaign.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
      limit: 5,
    });

    // Count totals
    const campaigns = await Campaign.findAll({ where: { userId } });
    const campaignIds = campaigns.map(c => c.id);

    let totalAdGroups = 0;
    let totalAds = 0;
    let totalKeywords = 0;
    let aiGeneratedAds = 0;

    if (campaignIds.length > 0) {
      totalAdGroups = await AdGroup.count({ where: { campaignId: campaignIds } });
      const adGroups = await AdGroup.findAll({ where: { campaignId: campaignIds }, attributes: ['id'] });
      const adGroupIds = adGroups.map(ag => ag.id);

      if (adGroupIds.length > 0) {
        totalAds = await Ad.count({ where: { adGroupId: adGroupIds } });
        aiGeneratedAds = await Ad.count({ where: { adGroupId: adGroupIds, isAiGenerated: true } });
        totalKeywords = await Keyword.count({ where: { adGroupId: adGroupIds } });
      }
    }

    return {
      stats,
      recentCampaigns: recentCampaigns.map(c => c.toJSON()),
      totals: {
        campaigns: campaigns.length,
        adGroups: totalAdGroups,
        ads: totalAds,
        keywords: totalKeywords,
        aiGeneratedAds,
      },
    };
  }
}

module.exports = new DashboardService();
