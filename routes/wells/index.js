const router = require('koa-router')()
const WellController = require('../../controllers').wells

router.get('/production', WellController.production)

router.get('/top', WellController.top)

router.get('/:wellTag/status', WellController.status)

router.get('/:wellTag/sample_analysis', WellController.sampleAnalysis)

router.get('/:wellTag/estimated_rates', WellController.estimatedRates)

router.get('/:wellTag/production', WellController.dailyProduction)

module.exports = router