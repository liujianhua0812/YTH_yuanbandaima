let spawn = require('child_process').spawn
const Op = require('sequelize').Op
/**
 * 获取CCTV视频的列表
 * @param ctx
 * @param next
 * @returns {Promise<void>}
 */
exports.index = async (ctx, next) => {
    let Instance = global.db.models.model_instance
    let Model = global.db.models.model
    let Attribute = global.db.models.static_attribute
    let AttributeValue = global.db.models.attribute_value
    let model = await Model.findOne({
        where: {
            name: 'CCTV'
        }
    })
    if (!model) {
        return ctx.body = {
            data: []
        }
    }
    let nameQuery = {
        modelId: model.id
    }
    if (ctx.request.query.query) {
        nameQuery.name = {
            [Op.iLike]: `%${ctx.request.query.query.split('').join('%')}%`
        }
    }
    let instances = await Instance.findAll({
        where: nameQuery,
        include: [{
            model: AttributeValue,
            include: [Attribute]
        }]
    })
    return ctx.body = {
        data: instances.map(item => {
            let result = {
                name: item.name,
                instanceId: item.instanceId
            }
            for(let i = 0; i < item.attribute_values.length; i++) {
                let value = item.attribute_values[i]
                result[value.static_attribute.name] = value.value
            }
            return result
        })
    }
}

/**
 * 启动CCTV的点播
 * @param ctx
 * @param next
 * @returns {Promise<void>}
 */
exports.show = async (ctx, next) => {
    let config = ctx.app.config
    let Instance = global.db.models.model_instance
    let AttributeValue = global.db.models.attribute_value
    let StaticAttribute = global.db.models.static_attribute
    let cctv = await Instance.findOne({
        where: {
            instanceId: ctx.params.cctvId
        },
        include: [{
            model: AttributeValue,
            include: [StaticAttribute]
        }]
    })
    let src = cctv.attribute_values.filter(value => value.static_attribute.name === 'src')[0].value
    if (!ctx.app.cctvManager[cctv.id] || ctx.app.cctvManager[cctv.id].process.killed) {
        let process = spawn('ffmpeg', [
            '-re',
            '-stream_loop', '-1',
            '-i',
            src,
            '-vcodec', 'copy',
            '-f', 'flv',
            `rtmp://${config.stream.host}:${config.stream.config.rtmp.port}/live/${cctv.id}`
        ])
        ctx.app.cctvManager[cctv.id] = {
            process,
            url: `ws://${config.stream.host}:${config.stream.config.http.port}/live/${cctv.id}.flv`,
            timeoutId: setTimeout(function () {
                ctx.app.cctvManager[cctv.id].process.kill()
                delete ctx.app.cctvManager[cctv.id]
            }, config.stream.closeOnIdlePeriod * 1000)
        }
    }
    else {
        clearTimeout(ctx.app.cctvManager[cctv.id].timeoutId)
        ctx.app.cctvManager[cctv.id].timeoutId = setTimeout(function () {
            ctx.app.cctvManager[cctv.id].process.kill()
            delete ctx.app.cctvManager[cctv.id]
        }, config.stream.closeOnIdlePeriod * 1000)
    }
    return ctx.body = {
        data: {
            url: ctx.app.cctvManager[cctv.id].url
        }
    }
}
