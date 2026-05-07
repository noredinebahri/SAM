const { Router } = require('express');
const dashboardController = require('./dashboard.controller');
const { authGuard } = require('../../common/guards/auth.guard');

const router = Router();

router.use(authGuard);
router.get('/', dashboardController.index);

module.exports = router;
