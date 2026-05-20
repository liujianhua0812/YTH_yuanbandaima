const router = require('koa-router')()
const SystemRouter = require('./system')
const PIDRouter = require('./pid')
const StationRouter = require('./stations')
const EquipmentRouter = require('./equipments')
const EventRouter = require('./event')
const CCTVRouter = require('./cctv')
const HierarchyRouter = require('./hierarchy')
const ReportRouter = require('./report')
const UserRouter = require('./user')
const RoamingRouter = require('./roaming')
const RoleRouter = require('./roles')
const WellRouter = require('./wells')
const WarehouseRouter = require('./warehouse')
const WorkOrderRouter = require('./work_orders')
const DictRouter = require('./dict')
const ModelGroupRouter = require('./model_group')
const ModelRouter = require('./model')
const ModelInstanceRouter = require('./instance')
const UnitRouter = require('./unit')
const LabelRouter = require('./label')
const TablesRouter = require('./tables')
const DashboardRouter = require('./dashboard')
const DashboardGroupRouter = require('./dashboard_group')
const MediaRouter = require('./media')
const RuleChainRouter = require('./rule_chains')
const DataRouter = require('./data')
const StatRouter = require('./stat')
const AlertRouter = require('./alerts')
const AlertTemplateRouter = require('./alert_templates')
const authentication = require('../middlewares/authentication')

router.use('/system', SystemRouter.routes(), SystemRouter.allowedMethods())

router.use('/unit', UnitRouter.routes(), UnitRouter.allowedMethods())

router.use('/label', LabelRouter.routes(), LabelRouter.allowedMethods())

router.use('/user', UserRouter.routes(), UserRouter.allowedMethods())

router.use('/instance', ModelInstanceRouter.routes(), ModelInstanceRouter.allowedMethods())

router.use(authentication.is_user)

router.use('/alert_template', AlertTemplateRouter.routes(), AlertTemplateRouter.allowedMethods())

router.use('/alert', AlertRouter.routes(), AlertRouter.allowedMethods())

router.use('/stat', StatRouter.routes(), StatRouter.allowedMethods())

router.use('/report', authentication.privileges('Data'), ReportRouter.routes(), ReportRouter.allowedMethods())

router.use('/model', authentication.privileges('Data'), ModelRouter.routes(), ModelRouter.allowedMethods())

router.use('/model_group', authentication.privileges('Data'), ModelGroupRouter.routes(), ModelGroupRouter.allowedMethods())

router.use('/role', authentication.privileges('Privilege'), RoleRouter.routes(), RoleRouter.allowedMethods())

router.use('/roaming', RoamingRouter.routes(), RoamingRouter.allowedMethods())

router.use('/hierarchy', HierarchyRouter.routes(), HierarchyRouter.allowedMethods())

router.use('/pid', PIDRouter.routes(), PIDRouter.allowedMethods())

router.use('/event', EventRouter.routes(), EventRouter.allowedMethods())

router.use('/cctv', CCTVRouter.routes(), CCTVRouter.allowedMethods())

router.use('/rule_chains', RuleChainRouter.routes(), RuleChainRouter.allowedMethods())

router.use('/wells', WellRouter.routes(), WellRouter.allowedMethods())

router.use('/stations', StationRouter.routes(), StationRouter.allowedMethods())

router.use('/equipments', EquipmentRouter.routes(), EquipmentRouter.allowedMethods())

router.use('/work_orders', WorkOrderRouter.routes(), WorkOrderRouter.allowedMethods())

router.use('/warehouse', WarehouseRouter.routes(), WarehouseRouter.allowedMethods())

router.use('/dict', DictRouter.routes(), DictRouter.allowedMethods())

router.use('/media', MediaRouter.routes(), MediaRouter.allowedMethods())

router.use('/tables', TablesRouter.routes(), TablesRouter.allowedMethods())

router.use('/dashboard', DashboardRouter.routes(), DashboardRouter.allowedMethods())

router.use('/dashboard_group', DashboardGroupRouter.routes(), DashboardGroupRouter.allowedMethods())

router.use('/data', DataRouter.routes(), DataRouter.allowedMethods())

router.get('/', async (ctx, next) => {
    ctx.body = {
        message: 'Server is online!'
    }
    return next()
})

module.exports = router
