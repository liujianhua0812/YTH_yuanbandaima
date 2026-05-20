const Op = require('sequelize').Op
const Meta = require('../../database/models/metas')

exports.index = async (ctx, next) => {
    let Models = global.db.models
    let Model = Models.model
    let Instance = Models.model_instance
    let Relation = Models.table_relation
    let Table = Models.data_table
    let Field = Models.table_field

    let instance = await Instance.findOne({
        where: {
            instanceId: ctx.request.query.tag
        },
        include: [Model]
    })

    let table = await Table.findOne({
        where: {
            name: 'WorkOrder'
        },
        include: [Field]
    })

    let relation = await Relation.findOne({
        where: {
            tableId: table.id,
            modelId: instance.model.id
        }
    })

    let RealTable = Models[Meta.getTableId(table.id)]
    let filters = {}
    filters[Meta.getFieldId(relation.fieldId)] = instance.instanceId

    let date = new Date(ctx.request.query.date)
    date = isNaN(date.getTime()) ? new Date() : date
    date = new Date(date.format('yyyy-MM-dd'))

    let workOrders = await RealTable.findAll({
        where: filters
    })

    let fieldMap = table.table_fields.reduce((result, field) => {
        result[field.name] = field.id
        return result
    }, {})

    let result = []

    for(let i = 0; i < workOrders.length; i++) {
        let values = workOrders[i]
        let basicFinishDate = new Date(values[Meta.getFieldId(fieldMap.gLTRP)])
        let basicStartDate = new Date(values[Meta.getFieldId(fieldMap.gSTRP)])
        let status = 'Not Started'
        if (isNaN(basicFinishDate.getTime()) || basicFinishDate < date) {
            status = 'Completed'
        }
        else if (basicStartDate < date) {
            status = 'Processing'
        }
        let orderNumber = values[Meta.getFieldId(fieldMap.aUFNR)]
        let description = values[Meta.getFieldId(fieldMap.kTEXT_WO)]
        let descriptionFull = values[Meta.getFieldId(fieldMap.kTEXT_WO)]
        let type = values[Meta.getFieldId(fieldMap.aUART)]
        let functionalLocation = values[Meta.getFieldId(fieldMap.sTRNO)]
        let equipment = values[Meta.getFieldId(fieldMap.eQUNR)]
        let creator = values[Meta.getFieldId(fieldMap.eRNAM)]
        let lafd = new Date(values[Meta.getFieldId(fieldMap.zLAFDATE)])
        let plannerGroup = values[Meta.getFieldId(fieldMap.iNGPR)]
        let mainWorkCenter = values[Meta.getFieldId(fieldMap.aRBPL)]
        let condText = values[Meta.getFieldId(fieldMap.aNLZUX)]
        let activityType = values[Meta.getFieldId(fieldMap.iLATX)]

        result.push({
            orderNumber,
            time: status === 'Completed' ? basicFinishDate.format('yyyy-MM-dd') : basicStartDate.format('yyyy-MM-dd'),
            status,
            description,
            descriptionFull,
            type,
            equipment,
            basicStartDate: basicStartDate.format('yyyy-MM-dd'),
            basicFinishDate: isNaN(basicFinishDate.getTime()) ? '' : basicFinishDate.format('yyyy-MM-dd'),
            functionalLocation,
            creator,
            lafd: lafd.format('yyyy-MM-dd'),
            plannerGroup,
            mainWorkCenter,
            condText,
            activityType
        })
    }
    result.sort((r1, r2) => new Date(r2.time) - new Date(r1.time))
    if (ctx.request.query.raw) {
        return ctx.body = {
            data: data
        }
    }
    else {
        return ctx.body = {
            data: result
        }
    }
}
