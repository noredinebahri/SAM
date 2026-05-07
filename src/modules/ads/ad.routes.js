const { Router } = require('express');
const adController = require('./ad.controller');
const { authGuard } = require('../../common/guards/auth.guard');

const router = Router();

router.use(authGuard);

router.get('/ad-groups/:adGroupId/ads', adController.index);
router.get('/ads/create/:adGroupId', adController.createPage);
router.post('/ad-groups/:adGroupId/ads', adController.create);
router.get('/ads/:id', adController.show);
router.put('/ads/:id', adController.update);
router.delete('/ads/:id', adController.delete);

module.exports = router;
