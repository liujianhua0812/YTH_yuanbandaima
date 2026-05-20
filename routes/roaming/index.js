const router = require('koa-router')()
const RoamingController = require('../../controllers').roaming
const authentication = require('../../middlewares/authentication')

router.get('/', RoamingController.index)

router.get('/:routeId', RoamingController.show)

router.get('/:routeId/:raw', RoamingController.show)

router.post('/', authentication.privileges("Data", "Admin"), RoamingController.create)

router.put('/:routeId', authentication.privileges("Data", "Admin"), RoamingController.update)

router.delete('/:routeId', authentication.privileges("Data", "Admin"), RoamingController.destroy)

module.exports = router