const Op = require('sequelize').Op
let EWSEmailManager = require('../libs/EWSEmailManager')
let executor = require('../controllers/tables/record').createRecord
const Meta = require('../database/models/metas')

module.exports = {
    handler: async () => {
        console.log(`Start Fetching Daily Report at [${new Date()}]`)
        let DataTable = global.db.models.data_table
        let manager = new EWSEmailManager(global.config.ews.production)
        let reports = await manager.fetch_daily_report_list()
        let Miscellaneous = await DataTable.findOne({ where: { name: "Miscellaneous" } })
        let fields = await Miscellaneous.getTable_fields()
        let fieldMap = fields.reduce((result, field) => {
            result[field.name] = field
            return result
        }, {})
        let RealTable = global.db.models[Meta.getTableId(Miscellaneous.id)]

        for(let i = 0; i < reports.length; i++) {
            try {
                let data = await manager.fetch_daily_report_data(reports[i])
                let date = reports[i].ContextDate.format('yyyy-MM-dd')
                console.log(`Start Flushing Daily Report at ${date}`)
                // 清理掉对应日期的记录
                let destroyFilters = {}
                destroyFilters[Meta.getFieldId(fieldMap["Time"].id)] = date
                await RealTable.destroy({
                    where: destroyFilters
                })

                // 调用createRecord来创建当天的记录
                let records = []
                for(let i = 0; i < data.length; i++) {
                    let record = {}
                    record[Meta.getFieldId(fieldMap['Description'].id)] = data[i]
                    record[Meta.getFieldId(fieldMap['Time'].id)] = date
                    records.push(record)
                }
                records = await RealTable.bulkCreate(records)
                console.log(`Finish Flushing Daily Report at ${date}`)
            }
            catch (err) {
                console.log(`Failed to Flush Daily Report at ${date}`)
                console.log(err)
            }
        }
        console.log(`Finish Fetching Daily Report at [${new Date()}]`)
    },
    timer: '0 0 */2 * * *'
}
// require('../libs/Date')()
// global.config = require('../config')
//
// require('../database')(
//   global.config.database.postgres.dbname,
//   global.config.database.postgres.username,
//   global.config.database.postgres.password,
//   global.config.database.postgres.config
// ).then(db => {
//     global.db = db
//     module.exports.handler().then(() => {})
// })
