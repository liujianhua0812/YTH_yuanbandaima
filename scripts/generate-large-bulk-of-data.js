const Op = require('sequelize').Op
let dbconfig = require('../config').database.postgres;

async function execute () {
    let db = await require('../database')(
        dbconfig.dbname,
        dbconfig.username,
        dbconfig.password,
        dbconfig.config
    )
    let Model = db.models.model
    let Instance = db.models.model_instance
    let TimeSeries = db.models.time_series
    let SeriesValue = db.models.series_value

    let model = await Model.findOne({
        where: {
            name: "空气质量传感器"
        },
        include: [TimeSeries, Instance]
    })

    let instanceIds = model.model_instances.map(item => item.id)
    await SeriesValue.destroy({
        where: {
            instanceId: {
                [Op.in]: instanceIds
            }
        }
    })

    let startAt = new Date(2024, 0, 1)
    let endAt = new Date(2026, 0, 1)

    let gap = (endAt - startAt) / (1000 * 60 * 10)
    let total = model.model_instances.length * model.time_series.length * gap


    console.log(`Generating ${total} records in total.`)

    let instances = model.model_instances
    let series_list = model.time_series

    let dates = []
    for(let k = new Date(startAt.getTime()); k < endAt; k.setMinutes(k.getMinutes() + 10)) {
        dates.push(new Date(k.getTime()))
    }

    // console.log(dates.length * series_list.length)

    const CHUNK_SIZE = 100000

    for(let i = 0; i < instances.length; i++) {
        let data = []
        let instance = instances[i]
        for(let j = 0; j < series_list.length; j++) {
            let series = series_list[j]
            for(let k = 0; k < dates.length; k++) {
                data.push({
                    instanceId: instance.id,
                    seriesId: series.id,
                    time: dates[k],
                    value: Math.random() * 100
                })
            }
        }
        for(let j = 0; j < data.length; j += CHUNK_SIZE) {
            await SeriesValue.bulkCreate(data.slice(j, j + CHUNK_SIZE))
        }
        console.log(`Progress: ${i + 1} / ${instances.length} (${data.length})`)
    }
}

execute().then(() => {
    console.log("Data generated!")
})