
exports.index = async (ctx, next) => {
    let SeriesValue = global.db.models.series_value
    let series =  await SeriesValue.findAll({
        where: {
            instanceId: ctx.params.instanceId,
            seriesId: ctx.params.seriesId
        },
        order: [['time', 'DESC']]
    })
    ctx.body = {
        data: series.reduce((result, record) => {
            result[record.seriesId] = record
            return result
        }, {})
    }
}

exports.create = async (ctx, next) => {
    let Instance = global.db.models.model_instance
    let SeriesValue = global.db.models.series_value
    let time = new Date(ctx.request.body.time)
    delete ctx.request.body.time
    let instance = await Instance.findByPk(ctx.params.instanceId)
    let series =  await SeriesValue.bulkCreate(Object.entries(ctx.request.body).map(entry => ({
        time,
        instanceId: ctx.params.instanceId,
        seriesId: entry[0],
        value: entry[1]
    })))
    instance.updatedAt = new Date()
    await instance.save()
    ctx.body = {
        data: series
    }
}

exports.update = async (ctx, next) => {

}

exports.destroy = async (ctx, next) => {

}
