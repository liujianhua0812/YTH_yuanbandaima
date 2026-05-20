const router = require('koa-router')()
const WorkOrderController = require('../../controllers').work_orders

router.get('/', WorkOrderController.index)

module.exports = router