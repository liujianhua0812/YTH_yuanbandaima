const router = require('koa-router')()
const EventController = require('../../controllers').event

router.get('/', EventController.index)

router.get('/security', EventController.security)

module.exports = router