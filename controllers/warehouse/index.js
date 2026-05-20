const axios = require('axios')
const encrypt = require('../../libs/encrypt')
const Op = require('sequelize').Op
const Sequelize = require('sequelize')
const Meta = require('../../database/models/metas')

exports.index = async (ctx, next) => {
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
        result[field.name] = Meta.getFieldId(field.id)
        return result
    }, {})

    let fieldIdMap = table.table_fields.reduce((result, field) => {
        result[Meta.getFieldId(field.id)] = field
        return result
    }, {})

    let pagination = parseInt(ctx.request.query.pagination)
    let page = parseInt(ctx.request.query.page)

    pagination = !isNaN(pagination) && pagination > 0 ? pagination : 5
    page = !isNaN(page) && page > 0 ? page : 1

    delete ctx.request.query.pagination
    delete ctx.request.query.page

    let query = {}

    if (ctx.request.query.material_number) {
        query[fieldMap.MATNR] = ctx.request.query.material_number
    }
    if (ctx.request.query.manufacturer_part_number) {
        query[fieldMap.MFRPN] = ctx.request.query.manufacturer_part_number
    }
    if (ctx.request.query.material_description) {
        query[fieldMap.MAKTX] = {
            [Op.like]: `%${ctx.request.query.material_description.split('').join('%')}%`
        }
    }
    if (ctx.request.query.material_group) {
        query[fieldMap.MATKL] = ctx.request.query.material_group
    }
    if (ctx.request.query.abc_indicator) {
        query[fieldMap.MAABC] = ctx.request.query.abc_indicator
    }
    if (ctx.request.query.division) {
        query[fieldMap.SPART] = ctx.request.query.division
    }
    if (ctx.request.query.storage_location) {
        query[fieldMap.LGORT] = ctx.request.query.storage_location
    }
    if (ctx.request.query.storage_bin) {
        query[fieldMap.LGPBE] = ctx.request.query.storage_bin
    }
    if (ctx.request.query.manufacturer) {
        query[fieldMap.MFRNR] = ctx.request.query.manufacturer
    }
    if (ctx.request.query.manufacturer_name) {
        query[fieldMap.NAME_ORG] = {
            [Op.like]: `%${ctx.request.query.manufacturer_name.split('').join('%')}%`
        }
    }
    if (ctx.request.query.mrp_type) {
        query[fieldMap.DISMM] = ctx.request.query.mrp_type
    }

    let records = await RealTable.findAll({
        where: query,
        offset: (page - 1) * pagination,
        limit: pagination
    })

    let total = await RealTable.count({
        where: query,
    })

    ctx.body = {
        data: records.map(record => {
            let result = {}
            result.id = record.id
            for(let fieldId in record.dataValues) {
                if (fieldIdMap[fieldId]) {
                    result[fieldIdMap[fieldId].name] = record[fieldId]
                }
            }
            return result
        }),
        pagination: {
            total,
            pagination: pagination,
            current_page: page,
            total_page: Math.ceil(total / pagination)
        }
    }
}

exports.top = async (ctx, next) => {
    let Models = global.db.models
    let Table = Models.data_table
    let Field = Models.table_field

    let table = await Table.findOne({
        where: {
            name: 'Stock'
        },
        include: [Field]
    })
    let LABST = table.table_fields.filter(field => field.name === 'LABST')[0]
    let RealTable = Models[Meta.getTableId(table.id)]

    let fieldIdMap = table.table_fields.reduce((result, field) => {
        result[Meta.getFieldId(field.id)] = field
        return result
    }, {})

    let top = parseInt(ctx.request.query.top)
    top = !isNaN(top) && top > 0 ? top : 10

    let records = await RealTable.findAll({
        order: [[ Meta.getFieldId(LABST.id), "DESC" ]],
        limit: top
    })

    ctx.body = {
        data: records.map(record => {
            let result = {}
            result.id = record.id
            for(let fieldId in record.dataValues) {
                if (fieldIdMap[fieldId]) {
                    result[fieldIdMap[fieldId].name] = record[fieldId]
                }
            }
            return result
        })
    }
}

exports.stat = async (ctx, next) => {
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

    let MATNR = table.table_fields.filter(item => item.name === 'MATNR')[0]
    let VTEXT = table.table_fields.filter(item => item.name === 'VTEXT')[0]

    let total = (await RealTable.aggregate(Meta.getFieldId(MATNR.id), "DISTINCT")).length
    let stat = await RealTable.findAll({
        attributes: [[Meta.getFieldId(VTEXT.id), "name"], [Sequelize.fn("COUNT", Sequelize.col(Meta.getFieldId(VTEXT.id))), "value"]],
        group: Meta.getFieldId(VTEXT.id)
    })

    ctx.body = {
        data: {
            total,
            divisions: stat
        }
    }
}
