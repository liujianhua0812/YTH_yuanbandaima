const router = require('koa-router')()
const ReportController = require('../../../controllers').report.environment
const authentication = require('../../../middlewares/authentication')

router.get('/', ReportController.index)

router.get('/:date', ReportController.show)

router.post('/', authentication.privileges("Environment Report", "Admin"), ReportController.create)

module.exports = router
