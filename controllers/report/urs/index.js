const Excel = require('exceljs')
let Sequelize = require('sequelize')
const Op = Sequelize.Op
const Meta = require('../../../database/models/metas')

exports.index = async (ctx, next) => {
    let URSReport = global.db.models.urs_report
    return ctx.body = {
        data: await URSReport.findAll({})
    }
}

exports.show = async (ctx, next) => {
    let extractor = ctx.app.urs_extractor
    let date = new Date(ctx.params.date)
    let data = await extractor.downloadFile(date)
    ctx.set('content-type', data.mime)
    ctx.body = data.data
}

exports.create = async (ctx, next) => {
    let URSReport = global.db.models.urs_report
    let Table = global.db.models.data_table

    let Model = global.db.models.model
    let Instance = global.db.models.model_instance
    let TimeSeries = global.db.models.time_series
    let SeriesValue = global.db.models.series_value

    let transaction = await global.db.transaction()

    let date = new Date(ctx.request.body.date)
    let file = ctx.request.files.report

    let record = await URSReport.findOne({
        where: {
            month: new Date(date.format('yyyy-MM'))
        }
    })
    if (!record) {
        record = await URSReport.create({
            month: new Date(date.format('yyyy-MM'))
        }, {
            transaction
        })
    }
    date = new Date(date.format('yyyy-MM'))

    let seriesData = []
    let workbook = await new Excel.Workbook().xlsx.readFile(file.path)

    let SecurityReport = await Table.findOne({ where: { name: "Security Report" } })
    let fields = await SecurityReport.getTable_fields()
    let fieldMap = fields.reduce((result, field) => {
        result[field.name] = field
        return result
    }, {})
    let RealTable = global.db.models[Meta.getTableId(SecurityReport.id)]

    let Oilfield = await Model.findOne({ where: { name: "Oil Field" } })
    let Majnoon = await Instance.findOne({ where: { name: "Majnoon Oilfield", modelId: Oilfield.id } })
    let seriesMap = (await Oilfield.getTime_series()).reduce((result, series) => {
        result[series.name] = series
        return result
    }, {})

    let safetySummarySheet = workbook.worksheets.find(sheet => sheet.name.trim() === "Safety Summary" && sheet.state === "visible")
    let envSheet = workbook.worksheets.find(sheet => sheet.name.trim() === "Annual Environmental" && sheet.state === "visible")
    let reportSheet = workbook.worksheets.find(sheet => sheet.name.trim() === "Monthly Security Report" && sheet.state === "visible")
    let accidentSheets = workbook.worksheets.filter(sheet => sheet.name.trim().indexOf("Prelim-Incident-Accident") !== -1 && sheet.state === "visible")
    let siteSheets = workbook.worksheets.filter(sheet => sheet.name.trim().indexOf("Monthly Work Site Safety") !== -1 && sheet.state === "visible")
    let start = new Date(date.getFullYear(), date.getMonth())
    let end = new Date(date.getFullYear(), date.getMonth() + 1)
    end.setDate(end.getDate() - 1)
    // 处理security report
    let destroyFilter = {}
    destroyFilter[Meta.getFieldId(fieldMap["Date"].id)] = { [Op.between]: [ start, end ] }
    await RealTable.destroy({
        where: destroyFilter,
        transaction
    })
    let column = reportSheet.getColumn(2).values
    let data = column.reduce((result, value, index) => {
        if (value instanceof Date) {
            let row = reportSheet.getRow(index)
            let values = row.values
            result.push({
                "Date": values[2].format('yyyy-MM-dd'),
                "Security Incident": values[3],
                "Location within Site using GPS": values[4],
                "Title": values[6],
                "Description and Procedure": values[7],
                "Future Recommendations": values[8],
            })
        }
        return result
    }, [])
    await RealTable.bulkCreate(data.map(item => {
        let record = {}
        for(let key in item) {
            record[Meta.getFieldId(fieldMap[key].id)] = item[key]
        }
        return record
    }), {
        transaction
    })

    // 处理Prelim Incident Accident
    let IncidentAccident = await Table.findOne({ where: { name: "Prelim Incident Accident" } })
    fields = await IncidentAccident.getTable_fields()
    fieldMap = fields.reduce((result, field) => {
        result[field.name] = field
        return result
    }, {})
    RealTable = global.db.models[Meta.getTableId(IncidentAccident.id)]

    destroyFilter = {}
    destroyFilter[Meta.getFieldId(fieldMap["Date"].id)] = { [Op.between]: [ start, end ] }
    await RealTable.destroy({
        where: destroyFilter,
        transaction
    })
    data = accidentSheets.map(sheet => {
        let result = {
            "Date": sheet.getCell("I11").value.format('yyyy-MM-dd'),
            "Incident Title": sheet.getCell("B13").value,
            "Location": sheet.getCell("I13").value,
            "What happened": sheet.getCell("B15").value,
            "Immediate action taken": sheet.getCell("B20").value,
            "Reason for no investigation": sheet.getCell("B27").value,
            "Formal investigation on the incident required": sheet.getCell("B25").value,
        }
        let row = sheet.getRow(14).values
        for(let i = 0; i < 5; i++) {
            if (row[3 + i * 2] && row[3 + i * 2].trim() === "*") {
                result.Type = row[2 + i * 2].trim()
                break
            }
        }
        return result
    })
    await RealTable.bulkCreate(data.map(item => {
        let record = {}
        for(let key in item) {
            record[Meta.getFieldId(fieldMap[key].id)] = item[key]
        }
        return record
    }), {
        transaction
    })

    // 处理Site Inspection
    let SiteSafetyReport = await Table.findOne({ where: { name: "Site Safety Report" } })
    fields = await SiteSafetyReport.getTable_fields()
    fieldMap = fields.reduce((result, field) => {
        result[field.name] = field
        return result
    }, {})
    RealTable = global.db.models[Meta.getTableId(SiteSafetyReport.id)]

    destroyFilter = {}
    destroyFilter[Meta.getFieldId(fieldMap["Inspection Date"].id)] = { [Op.between]: [ start, end ] }
    await RealTable.destroy({
        where: destroyFilter,
        transaction
    })
    data = siteSheets.map(sheet => {
        let result = {
            "Inspection Date": sheet.getCell("G11").value.format('yyyy-MM-dd'),
            "Location": sheet.getCell("C13").value,
            "Fire extinguisher inspection": sheet.getCell("C16").value,
            "Other inspections": sheet.getCell("C17").value,
            "NAME(S) & TITLE(S) OF INSPECTION TEAM": sheet.getCell("A32").value
        }
        let row = sheet.getRow(14)
        for(let i = 0; i < 3; i++) {
            let cell = row.getCell(3 + i)
            if (cell.style.fill.fgColor && cell.style.fill.fgColor.argb && cell.style.fill.fgColor.argb !== "FFFFFFFF") {
                result["General Conditions"] = cell.value
                break
            }
        }
        return result
    })
    await RealTable.bulkCreate(data.map(item => {
        let record = {}
        for(let key in item) {
            record[Meta.getFieldId(fieldMap[key].id)] = item[key]
        }
        return record
    }), {
        transaction
    })

    // 处理site inspection item
    let SiteInspectionItem = await Table.findOne({ where: { name: "Site Inspection Item" } })
    fields = await SiteInspectionItem.getTable_fields()
    fieldMap = fields.reduce((result, field) => {
        result[field.name] = field
        return result
    }, {})
    RealTable = global.db.models[Meta.getTableId(SiteInspectionItem.id)]

    destroyFilter = {}
    destroyFilter[Meta.getFieldId(fieldMap["Inspection Date"].id)] = { [Op.between]: [ start, end ] }
    await RealTable.destroy({
        where: destroyFilter,
        transaction
    })
    data = siteSheets.reduce((result, sheet, index) => {
        let column = sheet.getColumn(1).values
        for(let i = 19; column[i]; i++) {
            let row = sheet.getRow(i).values
            if (['Yes', 'No'].includes(row[4])) {
                result.push({
                    "Inspection Date": data[index]["Inspection Date"],
                    "Location": data[index]["Location"],
                    "Item":row[1],
                    "Hazard(s) Observed":row[3],
                    "Repeat Item": row[4],
                    "Priority": row[5],
                    "Recommended Action":row[6],
                })
            }
        }
        return result
    }, [])
    await RealTable.bulkCreate(data.map(item => {
        let record = {}
        for(let key in item) {
            record[Meta.getFieldId(fieldMap[key].id)] = item[key]
        }
        return record
    }), {
        transaction
    })

    // 处理site inspection follow-up
    let SiteInspectionFollowUp = await Table.findOne({ where: { name: "Site Inspection Follow-Up" } })
    fields = await SiteInspectionFollowUp.getTable_fields()
    fieldMap = fields.reduce((result, field) => {
        result[field.name] = field
        return result
    }, {})
    RealTable = global.db.models[Meta.getTableId(SiteInspectionFollowUp.id)]

    destroyFilter = {}
    destroyFilter[Meta.getFieldId(fieldMap["Inspection Date"].id)] = { [Op.between]: [ start, end ] }
    await RealTable.destroy({
        where: destroyFilter,
        transaction
    })
    data = siteSheets.reduce((result, sheet, index) => {
        let column = sheet.getColumn(1).values
        let start = column.indexOf("Responsible Person")
        if (start !== -1) {
            for(let i = start + 1; column[i] !== "NAME(S) & TITLE(S) OF INSPECTION TEAM" && i < column.length; i++) {
                let row = sheet.getRow(i).values
                if (row[1] || row[3] || row[4]) {
                    result.push({
                        "Inspection Date": data[index]["Inspection Date"],
                        "Location": data[index]["Location"],
                        "Responsible Person":row[1],
                        "Action": row[4],
                        "Date": row[3]
                    })
                }
            }
        }
        return result
    }, [])
    await RealTable.bulkCreate(data.map(item => {
        let record = {}
        for(let key in item) {
            record[Meta.getFieldId(fieldMap[key].id)] = item[key]
        }
        return record
    }), {
        transaction
    })

    // 处理safety summary
    column = safetySummarySheet.getColumn(1).values
    for(let i = 1; i <= column.length; i++) {
        let name = column[i] ? column[i].trim() : ""
        if (seriesMap[name]) {
            let row = safetySummarySheet.getRow(i)
            for(let j = 1; j <= date.getMonth() + 1; j++) {
                let value = row.getCell(j + 1).value
                if (value && typeof value === "object") {
                    value = value.result
                }
                value = value || 0
                seriesData.push({
                    instanceId: Majnoon.id,
                    seriesId: seriesMap[name].id,
                    time: new Date(date.getFullYear(), j - 1, 1),
                    value,
                })
            }
            let value = row.getCell(14).value
            if (value && typeof value === "object") {
                value = value.result
            }
            value = value || 0
            seriesData.push({
                instanceId: Majnoon.id,
                seriesId: seriesMap[`${name} Annually`].id,
                time: new Date(date.getFullYear(), 0, 1),
                value,
            })
        }
    }

    // 处理environment
    column = envSheet.getColumn(1).values
    for(let i = 1; i <= column.length; i++) {
        let name = column[i] ? column[i].trim() : ""
        if (seriesMap[name]) {
            let row = envSheet.getRow(i)
            for(let j = 1; j <= date.getMonth() +1; j++) {
                let value = row.getCell(j + 2).value
                if (value && typeof value === "object") {
                    value = value.result
                }
                value = value || 0
                seriesData.push({
                    instanceId: Majnoon.id,
                    seriesId: seriesMap[name].id,
                    time: new Date(date.getFullYear(), j - 1, 1),
                    value,
                })
            }
            let value = row.getCell(15).value
            if (value && typeof value === "object") {
                value = value.result
            }
            value = value || 0
            seriesData.push({
                instanceId: Majnoon.id,
                seriesId: seriesMap[`${name} Annually`].id,
                time: new Date(date.getFullYear(), 0, 1),
                value,
            })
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
}

exports.destroy = async (ctx, next) => {
    let extractor = ctx.app.urs_extractor
    let date = new Date(ctx.params.date)
    ctx.body = await extractor.deleteFile(date)
}
