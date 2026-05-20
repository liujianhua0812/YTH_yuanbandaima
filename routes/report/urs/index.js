const router = require('koa-router')()
const ReportController = require('../../../controllers').report.urs
const authentication = require('../../../middlewares/authentication')

router.get('/', ReportController.index)

router.get('/:date', ReportController.show)

router.post('/', authentication.privileges("URS Report", "Admin"), ReportController.create)

router.delete('/:date', authentication.privileges("URS Report", "Admin"), ReportController.destroy)

module.exports = router
