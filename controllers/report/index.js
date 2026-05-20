const Excel = require('exceljs')
const Op = require('sequelize').Op

exports.index = async (ctx, next) => {
    let DailyReport = global.db.models.daily_report
    return ctx.body = {
        data: await DailyReport.findAll({})
    }
}

exports.show = async (ctx, next) => {
    let extractor = ctx.app.extractor
    let date = new Date(ctx.params.date)
    let data = await extractor.downloadFile(date)
    ctx.set('content-type', data.mime)
    ctx.body = data.data
}

exports.create = async (ctx, next) => {
    let DailyReport = global.db.models.daily_report
    let SeriesValue = global.db.models.series_value
    let Model = global.db.models.model
    let ModelInstance = global.db.models.model_instance
    let TimeSeries = global.db.models.time_series
    let date = new Date(ctx.request.body.date)
    let file = ctx.request.files.report
    let transaction = await global.db.transaction()
    let record = await DailyReport.findOne({
        where: {
            date: new Date(date.format('yyyy-MM-dd'))
        }
    })
    if (!record) {
        record = await DailyReport.create({
            date: new Date(date.format('yyyy-MM-dd'))
        }, {
            transaction
        })
    }
    date = new Date(date.format('yyyy-MM-dd'))

    function filterEmpty (value) {
        if(!value || typeof value !== 'number') return 0
        return value
    }

    let workbook = file instanceof Buffer ? await new Excel.Workbook().xlsx.load(file) :await new Excel.Workbook().xlsx.readFile(file.path)
    let reportSheet = workbook.getWorksheet("Daily report")
    let wellSheet = workbook.getWorksheet("Well")
    let summarySheet = workbook.getWorksheet("Summary")
    let seriesData = [], seriesMap = {}

    // 提取站的信息
    let stations = await ModelInstance.findAll({
        where: {
            name: {
                [Op.in]: ['CPF1', 'DS2', 'MJ-E20', 'MJ-E22', "MJ-G24", "MJ-G28", 'MJ-E24', 'MJ-F25', 'Majnoon Oilfield']
            }
        }
    })

    // 提取总的油田信息
    let oilfield = stations.find(item => item.name === 'Majnoon Oilfield')
    let fieldSeries = await TimeSeries.findAll({
        where: {
            modelId: oilfield.modelId
        }
    })
    seriesMap = fieldSeries.reduce((result, series) => {
        result[series.name] = series
        return result
    }, {})
    for(let i = 3; i <= 9; i++) {
        let name = summarySheet.getCell(i, 6).value
        let value = (typeof summarySheet.getCell(i, 7).value === "number") ? summarySheet.getCell(i, 7).value : summarySheet.getCell(i, 7).value.result
        seriesData.push({
            instanceId: oilfield.id,
            seriesId: seriesMap[name].id,
            value: filterEmpty(value),
            time: date
        })
    }

    let productionTarget = reportSheet.getCell(3, 1).value
    let value = productionTarget.match(/Production target – ([\d.]+) KBOPD/)
    if (value && value[1]) {
        value = parseFloat(value[1]) * 1000
        if (!isNaN(value)) {
            seriesData.push({
                instanceId: oilfield.id,
                seriesId: seriesMap["Production Target"].id,
                value: filterEmpty(value),
                time: date
            })
        }
    }

    let rowMap = {
        'CPF1': 28,
        'DS2': 25,
        'MJ-E20': 35,
        'MJ-E22': 38,
        'MJ-E24': 41,
        'MJ-F25': 44,
        'MJ-G24': 47,
        'MJ-G28': 55,
        'Majnoon Oilfield': 31
    }

    for(let i = 0; i < stations.length; i++) {
        let station = stations[i]
        seriesMap = (await TimeSeries.findAll({ where: { modelId: station.modelId } })).reduce((result, series) => {
            result[series.name] = series
            return result
        }, {})
        // 单井状态信息
        seriesData = seriesData.concat([{
            instanceId: station.id,
            seriesId: seriesMap['Active Sour Wells'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 2, 9).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Active Sweet Wells'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 1, 9).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Closed Sour Wells'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 2, 10).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Closed Sweet Wells'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 1, 10).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Total Sour Wells'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 2, 11).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Total Sweet Wells'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 1, 11).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Total Active Wells'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name], 9).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Total Closed Wells'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name], 10).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Total Wells'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name], 11).value.result),
            time: date
        }])

        // 生产信息
        seriesData = seriesData.concat([{
            instanceId: station.id,
            seriesId: seriesMap['Total Oil Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name], 4).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Total Water Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name], 5).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Total Gas Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name], 6).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Total GOR Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name], 7).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Total BSW Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name], 8).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Sweet Oil Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 1, 4).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Sweet Water Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 1, 5).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Sweet Gas Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 1, 6).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Sweet GOR Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 1, 7).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Sweet BSW Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 1, 8).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Sour Oil Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 2, 4).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Sour Water Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 2, 5).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Sour Gas Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 2, 6).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Sour GOR Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 2, 7).value.result),
            time: date
        }, {
            instanceId: station.id,
            seriesId: seriesMap['Sour BSW Production'].id,
            value: filterEmpty(reportSheet.getCell(rowMap[station.name] + 2, 8).value.result),
            time: date
        }])

        // Potential信息（CPF1和DS2限定）
        if(station.name === 'CPF1' || station.name === 'DS2') {
            let nameMap = {
                'CPF1': 'CPF',
                'DS2': 'DS2'
            }
            let column = wellSheet.getColumn(6)
            let rowIndex = column.values.indexOf(`Potential ${nameMap[station.name]}:`)
            let row = wellSheet.getRow(rowIndex + 1)
            seriesData = seriesData.concat([{
                instanceId: station.id,
                seriesId: seriesMap['Oil Potential'].id,
                value: filterEmpty(row.getCell(9).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Gas Potential'].id,
                value: filterEmpty(row.getCell(12).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Water Potential'].id,
                value: filterEmpty(row.getCell(13).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Liquid Potential'].id,
                value: filterEmpty(row.getCell(14).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['WCT Potential'].id,
                value: filterEmpty(row.getCell(11).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['GOR Potential'].id,
                value: filterEmpty(row.getCell(10).value.result),
                time: date
            }])
        }
    }

    // 提取井的信息
    let Well = await Model.findOne({ where: { name: "Well" } })
    let wells = await Well.getModel_instances()
    seriesMap = (await TimeSeries.findAll({ where: { modelId: Well.id } })).reduce((result, series) => {
        result[series.name] = series
        return result
    }, {})
    let wellMap = wells.reduce((result, well) => {
        result[well.instanceId] = well
        return result
    }, {})
    let column = wellSheet.getColumn(1)
    for(let i = 4; i < column.values.length; i++) {
        let wellData = wellSheet.getRow(i)
        let wellName = wellData.getCell(5).value
        if (wellName.charAt(wellName.length - 3) !== '0') {
            wellName = `MJ-${wellName.substr(wellName.length - 3)}`
        }
        else {
            wellName = `MJ-${wellName.substr(wellName.length - 2)}`
        }
        let I = wellData.getCell("I").value
        let O = wellData.getCell("O").value
        let P = wellData.getCell("P").value
        let Q = wellData.getCell("Q").value
        let V = wellData.getCell("V").value.result || wellData.getCell("V").value
        let GOR = wellData.getCell("J").value
        let BSW = wellData.getCell("K").value
        let M = 0
        try {
            if (BSW === '-') BSW = 0
            M = I / (1 - BSW / 100) * BSW / 100
        }
        catch(err) {}
        let wellOil = I * O / 24 * V, wellGas = wellOil * GOR / 1000000, wellWater = M * O / 24 * V
        if (wellMap[wellName]) {
            let well = wellMap[wellName]
            seriesData = seriesData.concat([{
                instanceId: well.id,
                seriesId: seriesMap['Daily Oil Production'].id,
                value: wellOil,
                time: date
            }, {
                instanceId: well.id,
                seriesId: seriesMap['Daily Gas Production'].id,
                value: wellGas,
                time: date
            }, {
                instanceId: well.id,
                seriesId: seriesMap['Daily Water Production'].id,
                value: wellWater,
                time: date
            }, {
                instanceId: well.id,
                seriesId: seriesMap['Hrs Online'].id,
                value: O,
                time: date
            }, {
                instanceId: well.id,
                seriesId: seriesMap['Choke'].id,
                value: P,
                time: date
            }, {
                instanceId: well.id,
                seriesId: seriesMap['THP'].id,
                value: Q,
                time: date
            }, {
                instanceId: well.id,
                seriesId: seriesMap['BSW'].id,
                value: BSW,
                time: date
            }])
        }
    }

    // 提取DS1的信息
    let ds1 = await ModelInstance.findOne({ where: { name: 'DS1' } })
    seriesMap = (await TimeSeries.findAll({ where: { modelId: ds1.modelId } })).reduce((result, series) => {
        result[series.name] = series
        return result
    }, {})
    seriesData = seriesData.concat([{
        instanceId: ds1.id,
        seriesId: seriesMap['Daily Oil Export'].id,
        value: reportSheet.getCell(6, 1).value,
        time: date
    }, {
        instanceId: ds1.id,
        seriesId: seriesMap['Daily Gas Export'].id,
        value: reportSheet.getCell(6, 6).value.result,
        time: date
    }, {
        instanceId: ds1.id,
        seriesId: seriesMap['Salt in Oil Export'].id,
        value: reportSheet.getCell(6, 7).value,
        time: date
    }, {
        instanceId: ds1.id,
        seriesId: seriesMap['API in Oil Export'].id,
        value: reportSheet.getCell(6, 9).value,
        time: date
    }, {
        instanceId: ds1.id,
        seriesId: seriesMap['WC in Oil Export'].id,
        value: reportSheet.getCell(6, 8).value,
        time: date
    }, {
        instanceId: ds1.id,
        seriesId: seriesMap['H₂S in Oil Export'].id,
        value: reportSheet.getCell(6, 10).value,
        time: date
    }])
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
}

exports.destroy = async (ctx, next) => {
    let extractor = ctx.app.extractor
    let date = new Date(ctx.params.date)
    ctx.body = await extractor.deleteFile(date)
}

exports.monthly = require('./monthly')

exports.urs = require('./urs')

exports.environment = require('./environment')
