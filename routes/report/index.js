const router = require('koa-router')()
const ReportController = require('../../controllers').report
const MonthlyReportRouter = require('./monthly')
const URSReportRouter = require('./urs')
const EnvironmentReportRouter = require('./environment')
const authentication = require('../../middlewares/authentication')

router.use('/monthly', authentication.privileges("MonthlyReport"), MonthlyReportRouter.routes(), MonthlyReportRouter.allowedMethods())

router.get('/', ReportController.index)

router.get('/:date', ReportController.show)

module.exports = router
