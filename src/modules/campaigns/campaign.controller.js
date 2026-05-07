const campaignService = require('./campaign.service');
const { asyncHandler } = require('../../common/utils/helpers');

class CampaignController {
  // GET /campaigns
  index = asyncHandler(async (req, res) => {
    const { page, limit, status, search } = req.query;
    const result = await campaignService.findAll(req.user.id, { page, limit, status, search });

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json(result);
    }

    res.render('campaigns/index', {
      title: 'Campaigns',
      layout: 'main',
      ...result,
    });
  });

  // GET /campaigns/create
  createPage(req, res) {
    res.render('campaigns/create', { title: 'Create Campaign', layout: 'main' });
  }

  // POST /campaigns
  create = asyncHandler(async (req, res) => {
    const campaign = await campaignService.create(req.user.id, req.body);

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.status(201).json(campaign);
    }
    res.redirect(`/campaigns/${campaign.id}`);
  });

  // GET /campaigns/:id
  show = asyncHandler(async (req, res) => {
    const campaign = await campaignService.findById(req.params.id, req.user.id);

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json(campaign);
    }

    res.render('campaigns/show', {
      title: campaign.name,
      layout: 'main',
      campaign: campaign.toJSON(),
    });
  });

  // GET /campaigns/:id/edit
  editPage = asyncHandler(async (req, res) => {
    const campaign = await campaignService.findById(req.params.id, req.user.id);
    res.render('campaigns/edit', {
      title: `Edit ${campaign.name}`,
      layout: 'main',
      campaign: campaign.toJSON(),
    });
  });

  // PUT /campaigns/:id
  update = asyncHandler(async (req, res) => {
    const campaign = await campaignService.update(req.params.id, req.user.id, req.body);

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json(campaign);
    }
    res.redirect(`/campaigns/${campaign.id}`);
  });

  // DELETE /campaigns/:id
  delete = asyncHandler(async (req, res) => {
    await campaignService.delete(req.params.id, req.user.id);

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({ success: true, message: 'Campaign deleted' });
    }
    res.redirect('/campaigns');
  });
}

module.exports = new CampaignController();
