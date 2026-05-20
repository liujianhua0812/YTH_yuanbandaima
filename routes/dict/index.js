const router = require('koa-router')()
const DictController = require('../../controllers').dict

router.get('/oa', DictController.oa)

module.exports = router