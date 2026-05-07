const { Router } = require('express');
const keywordController = require('./keyword.controller');
const { authGuard } = require('../../common/guards/auth.guard');

const router = Router();

router.use(authGuard);

router.get('/ad-groups/:adGroupId/keywords', keywordController.index);
router.post('/ad-groups/:adGroupId/keywords', keywordController.create);
router.post('/ad-groups/:adGroupId/keywords/bulk', keywordController.bulkCreate);
router.put('/keywords/:id', keywordController.update);
router.delete('/keywords/:id', keywordController.delete);

module.exports = router;
