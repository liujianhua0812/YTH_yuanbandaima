const axios = require('axios')
const Op = require('sequelize').Op
const Meta = require('../database/models/metas')

module.exports = {
    handler: async () => {
        console.log(`Start Sync Work Orders at [${new Date().format('yyyy-MM-dd hh:mm:ss')}]`)

        let config = global.config
        let DataTable = global.db.models.data_table
        let TableField = global.db.models.table_field
        let Model = global.db.models.model
        let Instance = global.db.models.model_instance
        let AttributeValue = global.db.models.attribute_value
        let Attribute = global.db.models.static_attribute

        let table = await DataTable.findOne({
            where: {
                name: 'WorkOrder'
            },
            include: [TableField, Model]
        })

        let RealTable = global.db.models[Meta.getTableId(table.id)]

        let tagField = table.table_fields.filter(item => item.name === 'tag')[0]
        let fieldMap = table.table_fields.reduce((result, field) => {
            result[field.name] = field.id
            return result
        }, {})

        let instances = await Instance.findAll({
            where: {
                modelId: {
                    [Op.in]: table.models.map(item => item.id)
                }
            },
            include: [{
                model: Instance,
                as: 'Parents',
                include: [{
                    model: AttributeValue,
                    include: [Attribute]
                }]
            }, {
                model: AttributeValue,
                include: [Attribute]
            }]
        })

        let client = axios.create({
            baseURL: config.oa.host,
        })

        for(let i = 0; i < instances.length; i++) {
            let parent = instances[i].Parents[0]
            let parentTag = parent.attribute_values.filter(item => item.static_attribute.name === 'OA Tag')[0].value
            let equipmentNumber = instances[i].attribute_values.filter(item => item.static_attribute.name === 'Equipment Number')[0]
            let tag = `${parentTag}.${instances[i].instanceId}`

            if (!equipmentNumber) continue

            equipmentNumber = equipmentNumber.value.padStart(18, '0')

            console.log(`Sync work order of [${tag}](${equipmentNumber}) started.`)

            let result = (await client({
                url: `/api/work_order/vgis_data`,
                method: 'get',
                params: {
                    // equipment: equipmentNumber,
                    fl: tag
                }
            })).data

            console.log("Sync Finished")

            if (result.api_status) {
                let data = result.api_datas
                let length = data.workorder.length
                let workorder = data.workorder
                let component = data.component
                let longtext = data.longtext
                let operation = data.operation

                console.log(`Got ${length} records`)
                // 清理已有的record
                let destroyFilter = {}
                destroyFilter[Meta.getFieldId(fieldMap["tag_truncated"])] = instances[i].instanceId
                await RealTable.destroy({
                    where: destroyFilter
                })
                // 重新创建record
                result = []
                for(let j = 0; j < length; j++) {
                    let data = Object.assign({}, longtext[j], workorder[j], { tag, tag_truncated: instances[i].instanceId })
                    let record = {}
                    for(let field in data) {
                        if (fieldMap[field]) {
                            record[Meta.getFieldId(fieldMap[field])] = data[field]
                        }
                    }
                    result.push(record)
                }
                let orders = await RealTable.bulkCreate(result)
                console.log(`Sync work order of [${tag}] successfully at ${new Date().format('yyyy-MM-dd hh:mm:ss')}, progress: ${((i + 1) / instances.length * 100).toFixed(2)}%.`)
            }
            else {
                console.log(`Sync work order of [${tag}] failed, progress at ${new Date().format('yyyy-MM-dd hh:mm:ss')}: ${((i + 1) / instances.length * 100).toFixed(2)}%.`)
            }
        }
        console.log(`Sync Work Orders finished at [${new Date().format('yyyy-MM-dd hh:mm:ss')}]`)
    },
    timer: '0 0 0 * * *'
}
// require('../libs/Date')()
// global.config = require('../config')
//
// require('../database')(
//     global.config.database.postgres.dbname,
//     global.config.database.postgres.username,
//     global.config.database.postgres.password,
//     global.config.database.postgres.config
// ).then(db => {
//     global.db = db
//     module.exports.handler().then(() => {})
// })
