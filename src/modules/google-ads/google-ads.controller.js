const googleAdsService = require('./google-ads.service');
const { asyncHandler } = require('../../common/utils/helpers');

class GoogleAdsController {
  // GET /google-ads/connect
  connectPage(req, res) {
    res.render('google-ads/connect', {
      title: 'Connect Google Ads',
      layout: 'main',
      isConnected: !!req.user.googleAdsCustomerId,
      customerId: req.user.googleAdsCustomerId,
    });
  }

  // GET /google-ads/accounts
  accounts = asyncHandler(async (req, res) => {
    const accounts = await googleAdsService.getAccessibleAccounts(req.user.id);

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({ accounts });
    }

    res.render('google-ads/accounts', {
      title: 'Google Ads Accounts',
      layout: 'main',
      accounts,
    });
  });

  // POST /google-ads/connect/:customerId
  connect = asyncHandler(async (req, res) => {
    const { customerId } = req.params;
    await googleAdsService.connectAccount(req.user.id, customerId);

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({ success: true, message: 'Account connected successfully' });
    }
    res.redirect('/dashboard');
  });

  // GET /google-ads/campaigns
  getCampaigns = asyncHandler(async (req, res) => {
    const customerId = req.user.googleAdsCustomerId;
    const campaigns = await googleAdsService.getCampaigns(req.user.id, customerId);

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({ campaigns });
    }

    res.render('google-ads/campaigns', {
      title: 'Google Ads Campaigns',
      layout: 'main',
      campaigns,
    });
  });

  // GET /google-ads/account-info
  getAccountInfo = asyncHandler(async (req, res) => {
    const customerId = req.user.googleAdsCustomerId;
    const account = await googleAdsService.getAccountInfo(req.user.id, customerId);
    res.json({ account });
  });
}

module.exports = new GoogleAdsController();
