const { Router } = require('express');
const adGroupController = require('./ad-group.controller');
const { authGuard } = require('../../common/guards/auth.guard');

const router = Router();

router.use(authGuard);

router.get('/campaigns/:campaignId/ad-groups', adGroupController.index);
router.post('/campaigns/:campaignId/ad-groups', adGroupController.create);
router.put('/ad-groups/:id', adGroupController.update);
router.delete('/ad-groups/:id', adGroupController.delete);

module.exports = router;
