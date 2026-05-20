const imaps = require('imap-simple')
const Excel = require('exceljs')
const Op = require('sequelize').Op

class DailyReportMailReceiver {

    constructor(config) {
        this.config = config
    }

    async extract_daily_report (transaction, date, report) {
        let DailyReport = global.db.models.daily_report
        let SeriesValue = global.db.models.series_value
        let ModelInstance = global.db.models.model_instance
        let TimeSeries = global.db.models.time_series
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

        function filterEmpty (value) {
            if(!value || typeof value !== 'number') return 0
            return value
        }

        let workbook = await new Excel.Workbook().xlsx.load(report)
        let summarySheet = workbook.getWorksheet("Daily report")
        let wellSheet = workbook.getWorksheet("Well")
        let seriesData = [], seriesMap = {}

        // 提取站的信息
        let stations = await ModelInstance.findAll({
            where: {
                name: {
                    [Op.in]: ['CPF1', 'DS2', 'MJ-E20', 'MJ-E22', 'MJ-E24', 'MJ-F25', 'Majnoon Oilfield']
                }
            }
        })
        let rowMap = {
            'CPF1': 28,
            'DS2': 25,
            'MJ-E20': 35,
            'MJ-E22': 38,
            'MJ-E24': 41,
            'MJ-F25': 44,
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
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 2, 9).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Active Sweet Wells'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 1, 9).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Closed Sour Wells'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 2, 10).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Closed Sweet Wells'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 1, 10).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Total Sour Wells'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 2, 11).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Total Sweet Wells'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 1, 11).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Total Active Wells'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name], 9).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Total Closed Wells'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name], 10).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Total Wells'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name], 11).value.result),
                time: date
            }])

            // 生产信息
            seriesData = seriesData.concat([{
                instanceId: station.id,
                seriesId: seriesMap['Total Oil Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name], 4).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Total Water Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name], 5).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Total Gas Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name], 6).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Total GOR Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name], 7).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Total BSW Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name], 8).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Sweet Oil Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 1, 4).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Sweet Water Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 1, 5).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Sweet Gas Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 1, 6).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Sweet GOR Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 1, 7).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Sweet BSW Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 1, 8).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Sour Oil Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 2, 4).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Sour Water Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 2, 5).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Sour Gas Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 2, 6).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Sour GOR Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 2, 7).value.result),
                time: date
            }, {
                instanceId: station.id,
                seriesId: seriesMap['Sour BSW Production'].id,
                value: filterEmpty(summarySheet.getCell(rowMap[station.name] + 2, 8).value.result),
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

        // 提取DS1的信息
        let ds1 = await ModelInstance.findOne({ where: { name: 'DS1' } })
        seriesMap = (await TimeSeries.findAll({ where: { modelId: ds1.modelId } })).reduce((result, series) => {
            result[series.name] = series
            return result
        }, {})
        seriesData = seriesData.concat([{
            instanceId: ds1.id,
            seriesId: seriesMap['Daily Oil Export'].id,
            value: summarySheet.getCell(6, 1).value,
            time: date
        }, {
            instanceId: ds1.id,
            seriesId: seriesMap['Daily Gas Export'].id,
            value: summarySheet.getCell(6, 6).value.result,
            time: date
        }, {
            instanceId: ds1.id,
            seriesId: seriesMap['Salt in Oil Export'].id,
            value: summarySheet.getCell(6, 7).value,
            time: date
        }, {
            instanceId: ds1.id,
            seriesId: seriesMap['API in Oil Export'].id,
            value: summarySheet.getCell(6, 9).value,
            time: date
        }, {
            instanceId: ds1.id,
            seriesId: seriesMap['WC in Oil Export'].id,
            value: summarySheet.getCell(6, 8).value,
            time: date
        }, {
            instanceId: ds1.id,
            seriesId: seriesMap['H2S in Oil Export'].id,
            value: summarySheet.getCell(6, 10).value,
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
    }

    async save_report (transaction) {
        try {
            await transaction.commit()
            return true
        }
        catch (err) {
            await transaction.rollback()
            return false
        }
    }

    async fetch_email () {
        let transaction = await global.db.transaction()
        let connection = await imaps.connect(this.config)
        await connection.openBox('INBOX')
        let searchCriteria = [
            'UNSEEN'
        ];

        let fetchOptions = {
            bodies: ['HEADER', 'TEXT'],
            struct: true,
            markSeen: true
        };

        let results = await connection.search(searchCriteria, fetchOptions)

        let valid = results.filter(res => {
            let subject = res.parts.filter(function (part) {
                return part.which === 'HEADER';
            })[0].body.subject[0];
            return subject.match(/Production Allocation/)
        })
        for(let i = 0; i < valid.length; i++) {
            let message = valid[i]
            let parts = imaps.getParts(message.attributes.struct)
            let attachments = parts.filter(function (part) {
                return part.disposition && part.disposition.type.toUpperCase() === 'ATTACHMENT';
            }).filter(part => {
                return part.params.name.match(/Production Allocation.*\d+-\d+-\d+\.xls[mx]?/ms)
            })
            for(let j = 0; j < attachments.length; j++) {
                let part = attachments[i]
                let [_, month, day, year] = part.params.name.match(/Production Allocation.*(\d+)-(\d+)-(\d+)\.xls[mx]?/ms)
                console.log(year, month, day)
                let date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day) - 1)
                if (!isNaN(date.getTime())) {
                    let file = await connection.getPartData(message, part)
                    await this.extract_daily_report(transaction, date, file)
                }
            }
        }
        if (await this.save_report(transaction)) {
            console.log('Daily Report extracted successfully')
        }
    }

}

module.exports = DailyReportMailReceiver
