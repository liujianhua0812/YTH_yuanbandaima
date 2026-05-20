
let names = {
  // 'Daily Oil Production': 'OILVOLA',
  // 'Daily Gas Production': 'GASVOLA',
  // 'Daily Water Production': 'WATERVOLA',
  // 'BSW': 'BSW',
  // 'THP': 'THP',
  'THT': 'THT',
  // 'Choke': 'CHOKE1SIZE',
  'Status': 'STATUS',
  // 'Hrs Online': 'ONSTRM'
}

let reverseMap = {}
for(let key in names) {
  reverseMap[names[key]] = key
}

const axios = require('axios')
const Op = require('sequelize').Op

module.exports = {
  handler: async () => {
    let date = new Date()
    date.setHours(12)
    let yesterday = new Date(date.getTime())
    yesterday.setDate(yesterday.getDate() - 1)
    console.log(`Start Fetching Daily EC Data for [${date.format('yyyy-MM-dd')}]`)
    let client = axios.create({
      baseURL: global.config.ec.host,
    })

    let Model = global.db.models.model
    let ModelInstance = global.db.models.model_instance
    let TimeSeries = global.db.models.time_series
    let SeriesValue = global.db.models.series_value

    let model = await Model.findOne({
      where: {
        name: 'Well'
      },
      include: [TimeSeries]
    })

    let seriesMap = model.time_series.reduce((result, series) => {
      result[series.name] = series
      return result
    }, {})

    let wells = await ModelInstance.findAll({
      where: {
        modelId: model.id
      }
    })

    let startDate = yesterday
    let endDate = date

    let seriesData = []

    for(let i = 0; i < wells.length; i++) {
      let well = wells[i]
      let result = (await client({
        url: '/api/ec/well_daily_prod/list',
        method: 'GET',
        params: {
          wellName: well.instanceId,
          startDate: startDate.format('yyyy-MM-dd'),
          endDate: endDate.format('yyyy-MM-dd')
        }
      })).data.api_datas
      console.log(well.name, `${i + 1}/${ wells.length }`)
      for(let j = 0; j < result.length; j++) {
        let record = result[j]
        if (record.value) {
          for(let key in record.value) {
            if (record.value[key] && seriesMap[reverseMap[key]]) {
              seriesData.push({
                instanceId: well.id,
                time: new Date(record.dayTime),
                value: record.value[key],
                seriesId: seriesMap[reverseMap[key]].id
              })
            }
          }
        }
      }
    }

    await SeriesValue.destroy({
      where: {
        seriesId: {
          [Op.in]: Object.keys(names).map(name => seriesMap[name].id)
        },
        instanceId: {
          [Op.in]: wells.map(item => item.id)
        },
        time: {
          [Op.between]: [startDate, endDate]
        }
      }
    })

    await SeriesValue.bulkCreate(seriesData)

    console.log("Initializing Wells Finished.")
  },
  timer: '*/30 * * * *'
}
