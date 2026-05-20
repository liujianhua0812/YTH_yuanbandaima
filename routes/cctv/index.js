const router = require('koa-router')()
const CCTVController = require('../../controllers').cctv

router.get('/', CCTVController.index)

router.get('/:cctvId', CCTVController.show)

module.exports = router
