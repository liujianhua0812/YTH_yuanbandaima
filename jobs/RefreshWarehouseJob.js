const axios = require('axios')
const Op = require('sequelize').Op
const Meta = require('../database/models/metas')

module.exports = {
    handler: async () => {
        console.log(`Start Sync Warehouse Info at [${new Date().format('yyyy-MM-dd hh:mm:ss')}]`)

        let Models = global.db.models
        let Table = Models.data_table
        let Field = Models.table_field

        let table = await Table.findOne({
            where: {
                name: 'Stock'
            },
            include: [Field]
        })
        let RealTable = Models[Meta.getTableId(table.id)]

        let fieldMap = table.table_fields.reduce((result, field) => {
            result[field.name] = field.id
            return result
        }, {})

        let config = global.config
        let client = axios.create({
            baseURL: config.oa.host,
        })

        let query = {
            "material_number": "",
            "material_description": "",
            "material_group": "",
            "division": "",
            "manufacturer": "",
            "manufacturer_name": "",
            "manufacturer_part_number": "",
            "abc_indicator": "",
            "mrp_type": "",
            "storage_location": "",
            "storage_bin": "",
            "search_oper": "IN_AND",
            "exclude_oper": "EX_AND",
            "word1": "",
            "word2": "",
            "word3": "",
            "word4": "",
            "word5": "",
            "word6": "",
            "word7": "",
            "word8": ""
        }

        let result = (await client({
            url: `/api/stock_items/data`,
            method: 'POST',
            data: query
        })).data.data

        await RealTable.destroy({
            where: {
                id: {
                    [Op.ne]: null
                }
            }
        })

        let batch_size = 500, batch = [], records = []

        for(let i = 0; i < result.length; i += batch_size) {
            batch = result.slice(i, i + batch_size)
            let data = []
            for(let j = 0; j < batch.length; j++) {
                let record = {}
                for(let fieldName in batch[j]) {
                    record[Meta.getFieldId(fieldMap[fieldName])] = batch[j][fieldName]
                }
                data.push(record)
            }
            await RealTable.bulkCreate(data)
            console.log(`Flushing batch ${i}~${Math.min(i + batch_size, result.length - 1)}`)
        }

        console.log(`Sync Warehouse Info finished at [${new Date().format('yyyy-MM-dd hh:mm:ss')}]`)
    },
    timer: '0 0 * * * *'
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
