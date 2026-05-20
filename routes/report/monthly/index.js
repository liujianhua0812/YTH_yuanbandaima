const router = require('koa-router')()
const ReportController = require('../../../controllers').report.monthly
const authentication = require('../../../middlewares/authentication')

router.get('/', authentication.privileges("MonthlyReport"), ReportController.show)

router.post('/', authentication.privileges("MonthlyReport", "Admin"), ReportController.create)

module.exports = router
