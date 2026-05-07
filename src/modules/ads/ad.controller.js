const adService = require('./ad.service');
const { asyncHandler } = require('../../common/utils/helpers');

class AdController {
  // GET /ad-groups/:adGroupId/ads
  index = asyncHandler(async (req, res) => {
    const ads = await adService.findAllByAdGroup(req.params.adGroupId);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({ ads });
    }
    res.render('ads/index', {
      title: 'Ads',
      layout: 'main',
      ads: ads.map(a => a.toJSON()),
      adGroupId: req.params.adGroupId,
    });
  });

  // GET /ads/create/:adGroupId
  createPage(req, res) {
    res.render('ads/create', {
      title: 'Create Ad',
      layout: 'main',
      adGroupId: req.params.adGroupId,
    });
  }

  // POST /ad-groups/:adGroupId/ads
  create = asyncHandler(async (req, res) => {
    const data = req.body;
    // Parse headlines and descriptions from form
    if (typeof data.headlines === 'string') {
      data.headlines = data.headlines.split('\n').filter(h => h.trim());
    }
    if (typeof data.descriptions === 'string') {
      data.descriptions = data.descriptions.split('\n').filter(d => d.trim());
    }

    const ad = await adService.create(req.params.adGroupId, data);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.status(201).json(ad);
    }
    res.redirect(`/ads/${ad.id}`);
  });

  // GET /ads/:id
  show = asyncHandler(async (req, res) => {
    const ad = await adService.findById(req.params.id);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json(ad);
    }
    res.render('ads/show', {
      title: 'Ad Details',
      layout: 'main',
      ad: ad.toJSON(),
    });
  });

  // PUT /ads/:id
  update = asyncHandler(async (req, res) => {
    const data = req.body;
    if (typeof data.headlines === 'string') {
      data.headlines = data.headlines.split('\n').filter(h => h.trim());
    }
    if (typeof data.descriptions === 'string') {
      data.descriptions = data.descriptions.split('\n').filter(d => d.trim());
    }
    const ad = await adService.update(req.params.id, data);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json(ad);
    }
    res.redirect(`/ads/${ad.id}`);
  });

  // DELETE /ads/:id
  delete = asyncHandler(async (req, res) => {
    await adService.delete(req.params.id);
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({ success: true });
    }
    res.redirect('back');
  });
}

module.exports = new AdController();
