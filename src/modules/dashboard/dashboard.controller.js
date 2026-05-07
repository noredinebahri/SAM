const dashboardService = require('./dashboard.service');
const { asyncHandler } = require('../../common/utils/helpers');

class DashboardController {
  index = asyncHandler(async (req, res) => {
    const data = await dashboardService.getDashboardData(req.user.id);

    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json(data);
    }

    res.render('dashboard/index', {
      title: 'Dashboard',
      layout: 'main',
      ...data,
    });
  });
}

module.exports = new DashboardController();
