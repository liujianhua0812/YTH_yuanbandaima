const Sequelize = require('sequelize')
const Profiler = require("../../../libs/Profiler");
const Op = Sequelize.Op
const messages = require('../../../libs/Error').messages

function
aggregate_array(arr, method) {
    if (!method) {
        return arr[0].data
    } else if (method === 'sum') {
        arr = arr.map(e => Number(e.data))
        return arr.reduce((partialSum, a) => partialSum + a, 0);
    } else if (method === 'max') {
        arr = arr.map(e => Number(e.data))
        return Math.max(...arr);
    } else if (method === 'min') {
        arr = arr.map(e => Number(e.data))
        return Math.min(...arr)
    } else if (method === 'avg') {
        arr = arr.map(e => Number(e.data))
        return arr.reduce((partialSum, a) => partialSum + a, 0) / arr.length;
    } else if (method === 'latest') {
        let latest_v = arr[0].data, latest_time = arr[0].time
        arr.map(e => {
            if (e.time > latest_time) {
                latest_time = e.time
                latest_v = e.data
            }
        })
        return latest_v
    } else if (method === 'earliest') {
        let earliest_v = arr[0].data, earliest_time = arr[0].time
        arr.map(e => {
            if (e.time < earliest_time) {
                earliest_time = e.time
                earliest_v = e.data
            }
        })
        return earliest_v
    } else {
        console.error("Aggregate function is not supported!")
        throw new Error(messages.controller.hierarchy.DATA_INTERFACE_ERROR)
    }
}

/**
 * 获得特定instance的特定一组series在特定时间范围内的取值
 * 支持按照时间聚合，以及指定聚合方式
 * @param ctx
 * @param {boolean} latest 是否查询最新series数据
 * @param {boolean} singleInstance 是否只查询单个 instance 的结果
 * @returns {Promise<{}>}
 */
// 升级思路：拆分汇算SeriesValues和分组的工作，两部分独立进行，节省掉目前的大循环
let querySeries = async function (ctx, latest, singleInstance) {
    const ModelInstance = global.db.models.model_instance
    const TimeSeries = global.db.models.time_series
    const SeriesValue = global.db.models.series_value
    const Unit = global.db.models.unit

    // 一次性取回所有的instance
    let instances = await ModelInstance.findAll({
        where: {
            [Op.or]: [
                {
                    instanceId: ctx.request.body.instanceIds
                },
                {
                    id: ctx.request.body.instanceIds
                }
            ]

        }
    })

    let result = {}
    let instanceMap = instances.reduce((result, instance) => {
        result[instance.id] = instance
        return result
    }, {})

    // 一次性取回所有的series
    let series = await TimeSeries.findAll({
        where: {
            modelId: instances.map(item => item.modelId),
            [Op.or]: [
                {
                    name: ctx.request.body.seriesNames
                },
                {
                    id: ctx.request.body.seriesNames
                }
            ]
        },
        include: [Unit]
    })

    let modelMap = series.reduce((result, sery) => {
        if (!result[sery.modelId]) {
            result[sery.modelId] = {}
        }
        result[sery.modelId][sery.id] = sery
        return result
    }, {})

    // 拼凑出需要的数据结构
    for (let i = 0; i < instances.length; i++) {
        let instance = instances[i]
        let group = modelMap[instance.modelId]
        result[instance.id] = Object.values(group).reduce((result, sery) => {
            result[sery.id] = {
                name: sery.name,
                unit: sery.unit ? sery.unit.name : null,
                values: []
            }
            return result
        }, {})
    }

    let instanceIds = instances.map(item => item.id)
    let seriesIds = series.map(item => item.id)

    // 一次性取回所有的value

    /** 使用json_object_agg获取，在聚合的时间范围内的，时间和日期数值集合 e.g.
     * 查询语句：
     * SELECT date_trunc('week', "time") AS "timestamp",
     * json_object_agg("time", "value"),
     * "seriesId",
     * "instanceId"
     * FROM "series_values" AS "series_value"
     * WHERE "series_value"."instanceId" IN ('76dfb3a4-c1dd-4987-908f-6a6e56daf1aa')
     * AND "series_value"."seriesId" IN ('9aad7e1f-86c1-47bc-9f74-d78291a7ee68')
     * AND "series_value"."time" BETWEEN '1970-01-01 08:00:00.000 +08:00' AND '2023-05-22 17:15:05.962 +08:00'
     * GROUP BY "instanceId", "seriesId", "timestamp"
     * ORDER BY "timestamp" DESC;
     * 查询结果：
     * "2022-12-12 00:00:00+08"    "{ ""2022-12-18T08:00:00+08:00"" : ""24"", ""2022-12-17T08:00:00+08:00"" : ""24"", ""2022-12-16T08:00:00+08:00"" : ""24"" }"    "9aad7e1f-86c1-47bc-9f74-d78291a7ee68"
     * "2022-10-17 00:00:00+08"    "{ ""2022-10-17T08:00:00+08:00"" : ""24"", ""2022-10-19T08:00:00+08:00"" : ""24"", ""2022-10-18T08:00:00+08:00"" : ""24"" }"    "9aad7e1f-86c1-47bc-9f74-d78291a7ee68"
     * "2022-10-10 00:00:00+08"    "{ ""2022-10-16T08:00:00+08:00"" : ""24"", ""2022-10-14T08:00:00+08:00"" : ""24"", ""2022-10-15T08:00:00+08:00"" : ""24"" }"    "9aad7e1f-86c1-47bc-9f74-d78291a7ee68"
     */
    // const valueScale = Sequelize.fn('json_object_agg', Sequelize.col('time'), Sequelize.col('value'))
        let valueScale = "value"
        if (["sum", "max", "min", "avg"].includes(ctx.request.body.method)) {
            valueScale = Sequelize.fn(ctx.request.body.method, Sequelize.literal('value::decimal'))
        }

    let query = {
        instanceId: instanceIds,
        seriesId: seriesIds,
        time: {
            [Op.between]: [ctx.request.body.startAt, ctx.request.body.endAt]
        }
    }

    if (instanceIds.length === 1) {
        query.instanceId = instanceIds[0]
    }

    if (seriesIds.length === 1) {
        query.seriesId = seriesIds[0]
    }

    let values = []
    if (["sum", "max", "min", "avg"].includes(ctx.request.body.method)) {
        values = await SeriesValue.findAll({
            where: query,
            attributes: [
                [Sequelize.fn('date_trunc', ctx.request.body.aggregation, Sequelize.col('time')), 'timestamp'],
                [valueScale, 'value'],
                "seriesId",
                "instanceId"
            ],
            order: [
                ["timestamp", ctx.request.body.order ? ctx.request.body.order : 'DESC']
            ],
            group: ['instanceId', 'seriesId', 'timestamp'],
            limit: ctx.request.body.limit,
            offset: ctx.request.body.offset
        })
    }
    else if (["latest, earliest"].includes(ctx.request.body.method)) {
        values = await SeriesValue.findAll({
            where: query,
            attributes: [
                [Sequelize.fn("DISTINCT" , Sequelize.fn('date_trunc', ctx.request.body.aggregation, Sequelize.col('time'))), 'timestamp'],
                [valueScale, 'value'],
                "seriesId",
                "instanceId"
            ],
            order: [
                ["timestamp", ctx.request.body.method === "latest" ? "DESC" : "ASC"]
            ],
            group: ['instanceId', 'seriesId', 'timestamp'],
            limit: ctx.request.body.limit,
            offset: ctx.request.body.offset
        })
        let order = ctx.request.body.order === "ASC" ? 1: -1
        values = values.sort((i1, i2) => {
            let t1 = new Date(i1.dataValues.timestamp)
            let t2 = new Date(i2.dataValues.timestamp)
            return (t1 - t2) * order
        })
    }
    else {
        values = await SeriesValue.findAll({
            where: query,
            attributes: [
                ["time", 'timestamp'],
                "value",
                "seriesId",
                "instanceId"
            ],
            order: [
                ["timestamp", ctx.request.body.order ? ctx.request.body.order : 'DESC']
            ],
            limit: ctx.request.body.limit,
            offset: ctx.request.body.offset
        })
    }

    for (let i = 0; i < values.length; i++) {
        let value = values[i]
        result[value.instanceId][value.seriesId].values.push({
            value: value.dataValues.value,
            time: value.dataValues.timestamp
        })
    }

    for (let instanceId in result) {
        let instance = instanceMap[instanceId]
        result[instanceId] = Object.values(modelMap[instance.modelId]).reduce((res, sery) => {
            res[sery.name] = result[instanceId][sery.id]
            return res
        }, {})
    }

    let responseResult = Object.keys(result).reduce((res, instanceId) => {
        res[instanceMap[instanceId].instanceId] = result[instanceId]
        return res
    }, {})

    //封装结果
    if (latest) {
        //只取最新数据时需要重新封装
        for (let instanceId in responseResult) {
            let latest_result = []
            for (let key in responseResult[instanceId]) {
                let value = responseResult[instanceId][key]
                latest_result.push({
                    name: value.name,
                    unit: value.unit,
                    value: value.values[0] ? value.values[0].value : null,
                    time: value.values[0] ? value.values[0].time : null
                })
            }
            responseResult[instanceId] = latest_result
        }
    }
    //单个Instance抽取结果
    if (singleInstance) {
        for (let instanceId in responseResult) {
            responseResult = responseResult[instanceId]
        }
    }
    return responseResult
}

exports.querySeries = querySeries

exports.index = async (ctx, next) => {
    try {
        ctx.request.body.instanceIds = [ctx.params.instanceId]
        ctx.body = {
            data: await querySeries(ctx, false, true)
        }
    } catch (err) {
        console.error(err)
        throw new Error(messages.controller.hierarchy.DATA_INTERFACE_ERROR)
    }
}

exports.show = async (ctx, next) => {
    try {
        ctx.request.body.instanceIds = [ctx.params.instanceId]
        ctx.request.body.order = "DESC"
        ctx.request.body.startAt = ctx.request.body.after ? ctx.request.body.after : new Date(0)
        ctx.request.body.endAt = ctx.request.body.before ? ctx.request.body.before : new Date()
        ctx.body = {
            data: await querySeries(ctx, true, true)
        }
    } catch (err) {
        console.error(err)
        throw new Error(messages.controller.hierarchy.DATA_INTERFACE_ERROR)
    }
}

