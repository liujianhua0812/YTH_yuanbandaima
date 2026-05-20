const Excel = require('exceljs')
const Op = require('sequelize').Op
const MonthlyElectricityExtractor = require('../../../libs/MonthlyElectricityExtractor')
const MonthlyEnergyExtractor = require('../../../libs/MonthlyEnergyExtractor')
const Meta = require("../../../database/models/metas");

exports.show = async (ctx, next) => {
    let Models = global.db.models
    let MonthlyReport = Models.monthly_report
    let Model = Models.model
    let Instance = Models.model_instance
    let TimeSeries = Models.time_series
    let SeriesValue = Models.series_value
    let Table = Models.data_table
    let Field = Models.table_field

    let GeneralEnergy = await Table.findOne({
        where: {
            name: '月度能耗数据'
        },
        include: [Field]
    })
    let EnergyTable = Models[Meta.getTableId(GeneralEnergy.id)]
    let energyFieldMap = GeneralEnergy.table_fields.reduce((result, field) => {
        result[field.name] = Meta.getFieldId(field.id)
        return result
    }, {})

    let ComponentUsage = await Table.findOne({
        where: {
            name: '分项用电数据'
        },
        include: [Field]
    })
    let ElectricityUsage = Models[Meta.getTableId(ComponentUsage.id)]
    let fieldMap = ComponentUsage.table_fields.reduce((result, field) => {
        result[Meta.getFieldId(field.id)] = field.name
        return result
    }, {})
    let cRecords = await ElectricityUsage.findAll({})
    cRecords = cRecords.map(record => {
        let item = {}
        for(let key in record.dataValues) {
            if (fieldMap[key]) {
                item[fieldMap[key]] = record.dataValues[key]
            }
        }
        return item
    })

    let records = await EnergyTable.findAll({})

    ctx.body = {
        data: {
            components: cRecords,
            electricity: records.filter(item => item[energyFieldMap["Type"]] === "电").map(item => ({time: new Date(item[energyFieldMap["Year"]], item[energyFieldMap["Month"]] - 1, 1)})),
            gas: records.filter(item => item[energyFieldMap["Type"]] === "天然气").map(item => ({time: new Date(item[energyFieldMap["Year"]], item[energyFieldMap["Month"]] - 1, 1)})),
            water: records.filter(item => item[energyFieldMap["Type"]] === "冷水").map(item => ({time: new Date(item[energyFieldMap["Year"]], item[energyFieldMap["Month"]] - 1, 1)})),
            hotWater: records.filter(item => item[energyFieldMap["Type"]] === "生活热水").map(item => ({time: new Date(item[energyFieldMap["Year"]], item[energyFieldMap["Month"]] - 1, 1)})),
        }
    }
}

exports.create = async (ctx, next) => {
    let Models = global.db.models
    let Table = Models.data_table
    let Field = Models.table_field

    let transaction = await global.db.transaction()

    let type = ctx.request.body.type
    let file = ctx.request.files.report

    let data = []

    if (type === "electricity") {
        let table = await Table.findOne({
            where: {
                name: '分项用电数据'
            },
            include: [Field],
            transaction
        })

        let ElectricityUsage = Models[Meta.getTableId(table.id)]
        let YearField = table.table_fields.find(item => item.name === "Year")
        let fieldMap = table.table_fields.reduce((result, field) => {
            result[field.name] = Meta.getFieldId(field.id)
            return result
        }, {})

        let extractor = new MonthlyElectricityExtractor()
        data = await extractor.extract(file.path)

        let GeneralEnergy = await Table.findOne({
            where: {
                name: '月度能耗数据'
            },
            include: [Field],
            transaction
        })
        let EnergyTable = Models[Meta.getTableId(GeneralEnergy.id)]
        let EnergyYearField = GeneralEnergy.table_fields.find(item => item.name === "Year")
        let EnergyTypeField = GeneralEnergy.table_fields.find(item => item.name === "Type")
        let energyFieldMap = GeneralEnergy.table_fields.reduce((result, field) => {
            result[field.name] = Meta.getFieldId(field.id)
            return result
        }, {})

        // 清理年份范围内的月度能耗数据
        let filters = {}
        filters[Meta.getFieldId(EnergyYearField.id)] = {
            [Op.in]: data.years
        }
        filters[Meta.getFieldId(EnergyTypeField.id)] = "电"

        await EnergyTable.destroy({
            where: filters,
            transaction
        })

        // 清理年份范围内的分项用电数据
        filters = {}
        filters[Meta.getFieldId(YearField.id)] = {
            [Op.in]: data.componentYears
        }

        await ElectricityUsage.destroy({
            where: filters,
            transaction
        })

        // 插入月度数据
        await EnergyTable.bulkCreate(data.records.map(record => {
            let result = {}
            for(let name in record) {
                result[energyFieldMap[name]] = record[name]
            }
            result[energyFieldMap["Type"]] = "电"
            return result
        }), {
            transaction
        })

        // 插入分项月度数据
        await ElectricityUsage.bulkCreate(data.components.map(record => {
            let result = {}
            for(let name in record) {
                result[fieldMap[name]] = record[name]
            }
            return result
        }), {
            transaction
        })
    }
    else if (type === "energy") {
        let extractor = new MonthlyEnergyExtractor()
        data = await extractor.extract(file.path)

        let GeneralEnergy = await Table.findOne({
            where: {
                name: '月度能耗数据'
            },
            include: [Field],
            transaction
        })

        let EnergyTable = Models[Meta.getTableId(GeneralEnergy.id)]
        let EnergyYearField = GeneralEnergy.table_fields.find(item => item.name === "Year")
        let EnergyTypeField = GeneralEnergy.table_fields.find(item => item.name === "Type")
        let energyFieldMap = GeneralEnergy.table_fields.reduce((result, field) => {
            result[field.name] = Meta.getFieldId(field.id)
            return result
        }, {})

        let filters = {}
        filters[Meta.getFieldId(EnergyYearField.id)] = {
            [Op.in]: data.years
        }
        filters[Meta.getFieldId(EnergyTypeField.id)] = {
            [Op.in]: ["天然气", "冷水", "生活热水"]
        }

        await EnergyTable.destroy({
            where: filters,
            transaction
        })

        await EnergyTable.bulkCreate(data.recordHW.map(record => {
            let result = {}
            for(let name in record) {
                result[energyFieldMap[name]] = record[name]
            }
            result[energyFieldMap["Type"]] = "生活热水"
            return result
        }).concat(data.recordW.map(record => {
            let result = {}
            for(let name in record) {
                result[energyFieldMap[name]] = record[name]
            }
            result[energyFieldMap["Type"]] = "冷水"
            return result
        })).concat(data.recordG.map(record => {
            let result = {}
            for(let name in record) {
                result[energyFieldMap[name]] = record[name]
            }
            result[energyFieldMap["Type"]] = "天然气"
            return result
        })), {
            transaction
        })
    }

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
    let extractor = ctx.app.monthly_extractor
    let date = new Date(ctx.params.date)
    ctx.body = await extractor.deleteFile(date)
}
