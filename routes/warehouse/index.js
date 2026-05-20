const router = require('koa-router')()
const WarehouseController = require('../../controllers').warehouse

router.get('/', WarehouseController.index)

router.get('/top', WarehouseController.top)

router.get('/stat', WarehouseController.stat)

module.exports = router
