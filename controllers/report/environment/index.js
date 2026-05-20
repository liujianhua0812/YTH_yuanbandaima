const Op = require('sequelize').Op
const parser = require('pdf-table-extractor')

exports.index = async (ctx, next) => {
  let EnvironmentReport = global.db.models.environment_report
  return ctx.body = {
    data: await EnvironmentReport.findAll({})
  }
}

exports.show = async (ctx, next) => {
  let extractor = ctx.app.environment_extractor
  let date = new Date(ctx.params.date)
  let data = await extractor.downloadFile(date)
  ctx.set('content-type', data.mime)
  ctx.body = data.data
}

exports.create = async (ctx, next) => {
  let EnvironmentReport = global.db.models.environment_report
  let Model = global.db.models.model
  let Instance = global.db.models.model_instance
  let TimeSeries = global.db.models.time_series
  let SeriesValue = global.db.models.series_value

  let transaction = await global.db.transaction()

  let date = new Date(ctx.request.body.date)
  let file = ctx.request.files.report

  let record = await EnvironmentReport.findOne({
    where: {
      month: new Date(date.format('yyyy-MM'))
    }
  })
  if (!record) {
    record = await EnvironmentReport.create({
      month: new Date(date.format('yyyy-MM'))
    }, {
      transaction
    })
  }
  date = new Date(date.format('yyyy-MM'))

  let result = await new Promise((resolve, reject) => {
    parser(file.path, function (result) {
      resolve(result)
    }, function (err) {
      reject(err)
    })
  })

  let monthMap = {
    Jan: 0,
    Feb: 1,
    Mar: 2,
    Apr: 3,
    May: 4,
    Jun: 5,
    Jul: 6,
    Aug: 7,
    Sep: 8,
    Oct: 9,
    Nov: 10,
    Dec: 11
  }

  let CPF1 = await Instance.findOne({
    where: {
      name: "CPF1"
    },
    include: [{
      model: Model,
      include: [TimeSeries]
    }]
  })

  let DS2 = await Instance.findOne({
    where: {
      name: "DS2"
    },
    include: [{
      model: Model,
      include: [TimeSeries]
    }]
  })

  let cpfSeriesMap = CPF1.model.time_series.reduce((result, item) => {
    result[item.name] = item
    return result
  }, {})

  let ds2SeriesMap = DS2.model.time_series.reduce((result, item) => {
    result[item.name] = item
    return result
  }, {})

  let seriesData = []

  let tables = result.pageTables
  for(let i = 0; i < tables.length; i++) {
    let table = tables[i]
    let rows = table.tables
    try {
      for(let j = 0; j < rows.length; j++) {
        let [rdate, CPF1Produced, CPF2Produced, CPF1Flared, CPF2Flared, FCP1, FPC2] = rows[j]
        if (rdate.split("-").length === 2) {
          rdate = rdate.split("-")
          rdate = new Date(2000 + parseInt(rdate[1]), monthMap[rdate[0]])
          CPF1Produced = parseFloat(CPF1Produced.replace(/,/g, ""))
          CPF2Produced = parseFloat(CPF2Produced.replace(/,/g, ""))
          CPF1Flared = parseFloat(CPF1Flared.replace(/,/g, ""))
          CPF2Flared = parseFloat(CPF2Flared.replace(/,/g, ""))
          FCP1 = parseFloat(FCP1.replace(/,/g, ""))
          FPC2 = parseFloat(FPC2.replace(/,/g, ""))
          if (!isNaN(rdate.getTime())) {
            seriesData = seriesData.concat([{
              instanceId: CPF1.id,
              seriesId: cpfSeriesMap["Monthly Flared Gas"].id,
              time: rdate,
              value: CPF1Flared
            }, {
              instanceId: DS2.id,
              seriesId: ds2SeriesMap["Monthly Flared Gas"].id,
              time: rdate,
              value: CPF2Flared
            }, {
              instanceId: CPF1.id,
              seriesId: cpfSeriesMap["FCP Sweet Gas Train 1 Processed Gas"].id,
              time: rdate,
              value: FCP1
            }, {
              instanceId: CPF1.id,
              seriesId: cpfSeriesMap["FCP Sweet Gas Train 2 Processed Gas"].id,
              time: rdate,
              value: FPC2
            }])
          }
        }
      }
    }
    catch(err) {
      console.log(err)
    }
  }

  await SeriesValue.destroy({
    where: {
      [Op.or]: seriesData.map(item => ({
        instanceId: item.instanceId,
        seriesId: item.seriesId,
        time: item.time
      }))
    },
    transaction
  })
  await SeriesValue.bulkCreate(seriesData, { transaction })
  try {
    await transaction.commit()
    ctx.body = {}
  }
  catch (err) {
    await transaction.rollback()
    return next(err)
  }

  ctx.body = {

  }
}
