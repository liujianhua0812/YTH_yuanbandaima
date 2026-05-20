let fs = require('fs').promises
const Op = require('sequelize').Op
/**
 * 获取特定区域的PID图
 * @param ctx
 * @param next
 * @returns {Promise<void>}
 */
exports.index = async (ctx, next) => {
    let FlyRoute = global.db.models.fly_route
    let query = {}
    if (ctx.request.query.query) {
        query.where = {
            name: {
                [Op.iLike]: `%${ctx.request.query.query.split('').join('%')}%`
            }
        }
    }
    let data = await FlyRoute.findAll(query)
    for(let i = 0; i < data.length; i++) {
        let parsedRoute = JSON.parse(new Buffer(data[i].route, 'base64').toString())
        let stops = parsedRoute.stops
        data[i].dataValues.parsed = parsedRoute
        data[i].dataValues.stops = stops
        data[i].dataValues.config = parsedRoute.config
    }
    ctx.body = {
        data
    }
}

/**
 * 获取特定区域的PID图
 * @param ctx
 * @param next
 * @returns {Promise<void>}
 */
exports.show = async (ctx, next) => {
    let FlyRoute = global.db.models.fly_route
    let route = await FlyRoute.findOne({
        where: {
            id: ctx.params.routeId
        }
    })
    if (ctx.params.raw) {
        ctx.set("Content-Type", "application/xml");
        ctx.body = new Buffer(route.route, 'base64').toString()
    }
    else {
        route.dataValues.route = new Buffer(route.route, 'base64').toString()
        let parsedRoute = JSON.parse(route.route)
        route.dataValues.parsed = parsedRoute
        route.dataValues.stops = parsedRoute.stops
        route.dataValues.config = parsedRoute.config
        ctx.body = {
            data: route
        }
    }
}

exports.create = async (ctx, next) => {
    let FlyRoute = global.db.models.fly_route
    let route = ctx.request.files.route
    let routeData = await fs.readFile(route.path)
    let data = await FlyRoute.create({
        name: ctx.request.body.name,
        route: routeData.toString("base64")
    })
    ctx.body = {}
}

exports.update = async (ctx, next) => {
    let FlyRoute = global.db.models.fly_route
    let route = ctx.request.files.route
    let data = await FlyRoute.findByPk(ctx.params.routeId)
    if (ctx.request.query.name) {
        data.name = ctx.request.query.name
    }
    if (route) {
        let routeData = await fs.readFile(route.path)
        data.route = routeData.toString("base64")
    }
    await data.save()
    ctx.body = {}
}

exports.destroy = async (ctx, next) => {
    let FlyRoute = global.db.models.fly_route
    await FlyRoute.destroy({
        where: {
            id: ctx.params.routeId
        }
    })
    ctx.body = {}
}
