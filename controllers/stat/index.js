const Sequelize = require('sequelize')
const { Op } = Sequelize

exports.general = async (ctx, next) => {
    let Instance = global.db.models.model_instance
    let Alert = global.db.models.alert
    let SeriesValue = global.db.models.series_value
    let Account = global.db.models.account
    return ctx.body = {
        data: {
            instance: await Instance.count(),
            alert: await Alert.count(),
            event: await SeriesValue.count(),
            user: await Account.count()
        }
    }
}

exports.series = async (ctx, next) => {
    let SeriesValue = global.db.models.series_value
    let endDate = new Date("2023-02-15"), startDate = new Date("2022-01-01")
    // startDate.setDate(startDate.getDate() - 7)
    return ctx.body = {
        data: await SeriesValue.findAll({
            attributes: [
                [ Sequelize.fn("DATE_TRUNC", "hour", Sequelize.col('time')), "time_h" ],
                [ Sequelize.fn("COUNT", Sequelize.col('id')), "count" ]
            ],
            where: {
                time: {
                    [Op.gte]: startDate,
                    [Op.lte]: endDate
                }
            },
            group: [ "time_h" ],
            order: [[ "time_h", "ASC" ]]
        })
    }
}

exports.alert = async (ctx, next) => {
    let Alert = global.db.models.alert
    let endDate = new Date(), startDate = new Date(0)
    // startDate.setDate(startDate.getDate() - 7)
    return ctx.body = {
        data: await Alert.findAll({
            attributes: [
                [ Sequelize.fn("DATE_TRUNC", "day", Sequelize.col('createdAt')), "date" ],
                [ Sequelize.fn("COUNT", Sequelize.col('id')), "count" ]
            ],
            where: {
                createdAt: {
                    [Op.gte]: startDate,
                    [Op.lte]: endDate
                }
            },
            group: [ "date" ],
            order: [[ "date", "ASC" ]]
        })
    }
}

exports.instance = async (ctx, next) => {
    let Instance = global.db.models.model_instance
    let Model = global.db.models.model
    return ctx.body = {
        data: await Model.findAll({
            attributes: [
                "id",
                "name",
                [ Sequelize.fn("COUNT", "model_instances.id"), "count" ]
            ],
            include: [{
                attributes: [],
                model: Instance
            }],
            group: [Sequelize.col("model.id"), Sequelize.col("model.name")]
        })
    }
}