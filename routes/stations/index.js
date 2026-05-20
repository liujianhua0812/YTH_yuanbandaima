const router = require('koa-router')()
const StationController = require('../../controllers').stations

router.get('/production', StationController.production)

router.get('/production/history', StationController.productionHistory)

module.exports = router