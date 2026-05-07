const { Router } = require('express');
const googleAdsController = require('./google-ads.controller');
const { authGuard } = require('../../common/guards/auth.guard');

const router = Router();

router.use(authGuard);

router.get('/connect', googleAdsController.connectPage);
router.get('/accounts', googleAdsController.accounts);
router.post('/connect/:customerId', googleAdsController.connect);
router.get('/campaigns', googleAdsController.getCampaigns);
router.get('/account-info', googleAdsController.getAccountInfo);

module.exports = router;
