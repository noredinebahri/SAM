const { Router } = require('express');
const campaignController = require('./campaign.controller');
const { authGuard } = require('../../common/guards/auth.guard');

const router = Router();

router.use(authGuard);

router.get('/', campaignController.index);
router.get('/create', campaignController.createPage);
router.post('/', campaignController.create);
router.get('/:id', campaignController.show);
router.get('/:id/edit', campaignController.editPage);
router.put('/:id', campaignController.update);
router.delete('/:id', campaignController.delete);

module.exports = router;
