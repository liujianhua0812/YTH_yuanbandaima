const router = require('koa-router')()
const PIDController = require('../../controllers').pid
const authentication = require('../../middlewares/authentication')

router.get('/', PIDController.index)

router.get('/:name', PIDController.show)

router.post('/', authentication.privileges("Data", "Admin"), PIDController.create)

router.delete('/:diagramId', authentication.privileges("Data", "Admin"), PIDController.destroy)

module.exports = router