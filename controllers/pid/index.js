let fs = require('fs').promises
const Op = require('sequelize').Op
/**
 * 获取特定区域的PID图
 * @param ctx
 * @param next
 * @returns {Promise<void>}
 */
exports.index = async (ctx, next) => {
    let PID = global.db.models.pid
    let query = {}
    if (ctx.request.query.name) {
        query.where = {
            name: {
                [Op.iLike]: `%${ctx.request.query.name.split('').join('%')}%`
            }
        }
    }
    let pid = await PID.findAll(query)
    ctx.body = {
        data: pid
    }
}

/**
 * 获取特定区域的PID图
 * @param ctx
 * @param next
 * @returns {Promise<void>}
 */
exports.show = async (ctx, next) => {
    let PID = global.db.models.pid
    let pid = await PID.findOne({
        where: {
            name: ctx.params.name
        }
    })
    pid.dataValues.map = new Buffer(pid.map, 'base64').toString()
    ctx.body = {
        data: pid
    }
}

exports.create = async (ctx, next) => {
    let PID = global.db.models.pid
    let pid = ctx.request.files.pid
    let pidData = await fs.readFile(pid.path)
    let data = await PID.create({
        name: ctx.request.body.name,
        nodeId: null,
        map: pidData.toString("base64")
    })
    ctx.body = {}
}

exports.destroy = async (ctx, next) => {
    let PID = global.db.models.pid
    await PID.destroy({
        where: {
            id: ctx.params.diagramId
        }
    })
    ctx.body = {}
}
