const router = require('koa-router')()
const EquipmentController = require('../../controllers').equipments

router.get('/master', EquipmentController.master)

module.exports = router