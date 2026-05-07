const adGroupService = require('./ad-group.service');
const { asyncHandler } = require('../../common/utils/helpers');

class AdGroupController {
  // GET /campaigns/:campaignId/ad-groups
  index = asyncHandler(async (req, res) => {
    const adGroups = await adGroupService.findAllByCampaign(req.params.campaignId, req.user.id);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({ adGroups });
    }
    res.render('campaigns/ad-groups', {
      title: 'Ad Groups',
      layout: 'main',
      adGroups: adGroups.map(ag => ag.toJSON()),
      campaignId: req.params.campaignId,
    });
  });

  // POST /campaigns/:campaignId/ad-groups
  create = asyncHandler(async (req, res) => {
    const adGroup = await adGroupService.create(req.params.campaignId, req.body);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.status(201).json(adGroup);
    }
    res.redirect(`/campaigns/${req.params.campaignId}`);
  });

  // PUT /ad-groups/:id
  update = asyncHandler(async (req, res) => {
    const adGroup = await adGroupService.update(req.params.id, req.body);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json(adGroup);
    }
    res.redirect('back');
  });

  // DELETE /ad-groups/:id
  delete = asyncHandler(async (req, res) => {
    await adGroupService.delete(req.params.id);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({ success: true });
    }
    res.redirect('back');
  });
}

module.exports = new AdGroupController();
