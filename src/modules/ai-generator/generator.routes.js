const { Router } = require('express');
const generatorController = require('./generator.controller');
const { authGuard } = require('../../common/guards/auth.guard');

const router = Router();

router.use(authGuard);

router.get('/', generatorController.generatorPage);
router.post('/generate', generatorController.generate);
router.post('/save/:adGroupId', generatorController.saveToAdGroup);
router.post('/suggest-keywords', generatorController.suggestKeywords);

module.exports = router;
