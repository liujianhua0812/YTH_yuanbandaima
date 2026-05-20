const Excel = require('exceljs')
const path = require('path')
const os = require('os')
require('./Date')()
const fs = require('fs').promises

class MonthlyElectricityExtractor {

    constructor() {}

    async extract (path) {
        let workbook = await new Excel.Workbook().xlsx.readFile(path)
        let sheet = workbook.getWorksheet(1)
        // 锁定表格中的年份范围
        let yearRow = sheet.getRow(2)
        let years = {}
        for(let i = 1; i <= yearRow.cellCount; i++) {
            let cell = yearRow.getCell(i)
            if (cell.value) {
                let year = cell.value.match(/(\d{4})/)
                if (year) {
                    year = year[1]
                }
                if (year) {
                    years[year] = year
                }
            }
        }
        years = Object.values(years).map(item => parseInt(item)).sort()
        // 提取月度信息
        let records = []
        let col = sheet.getColumn("C"), rowIndex = -1
        for(let i = 1; i < col.values.length; i++) {
            if (col.values[i] === "月度汇总") {
                rowIndex = i
                break
            }
        }
        let headerRow = sheet.getRow(3), valueRow = sheet.getRow(rowIndex)
        for(let i = 1; i < headerRow.cellCount; i++) {
            let year = yearRow.getCell(i).value
            if (year && year.match(/(\d{4})/)) {
                year = year.match(/(\d{4})/)[1]

                let month = headerRow.getCell(i).value
                if (month && month.match(/(\d+)月用电量/)) {
                    month = month.match(/(\d+)月用电量/)[1]
                    let value = valueRow.getCell(i).value
                    if (value && value.result && value.result > 0) {
                        records.push({
                            Year: parseInt(year),
                            Month: parseInt(month),
                            Value: value.result
                        })
                    }
                }
            }
        }

        // 提取成分信息
        let components = []
        let endIndex = -1
        for(let i = 1; i < col.values.length; i++) {
            if (col.values[i] === "系统分类") {
                rowIndex = i
                break
            }
        }
        yearRow = sheet.getRow(rowIndex - 1)
        let componentYears = {}
        for(let i = 5; i <= yearRow.cellCount; i++) {
            let cell = yearRow.getCell(i)
            if (cell.value) {
                let year = cell.value.match(/(\d{4})/)
                if (year) {
                    year = year[1]
                }
                if (year) {
                    componentYears[year] = year
                }
            }
        }
        componentYears = Object.values(componentYears).map(item => parseInt(item)).sort()


        headerRow = sheet.getRow(rowIndex)
        for(let i = rowIndex; i < sheet.rowCount; i++) {
            let value = sheet.getRow(i).getCell(3).value
            if (!value) {
                endIndex = i
                break
            }
        }

        for(let i = rowIndex + 1; i < endIndex; i++) {
            let Module = sheet.getRow(i).getCell("C").value
            let SubModule = sheet.getRow(i).getCell("D").value
            for(let j = 5; j < headerRow.cellCount; j++) {
                let year = yearRow.getCell(j).value
                if (year && year.match(/(\d{4})/)) {
                    year = year.match(/(\d{4})/)[1]
                    let month = headerRow.getCell(j).value
                    if (month && month.match(/(\d+)月用电量/)) {
                        month = month.match(/(\d+)月用电量/)[1]
                        let value = sheet.getRow(i).getCell(j).value
                        if (value && value.result) {
                            components.push({
                                Module,
                                SubModule,
                                Year: year,
                                Month: month,
                                Value: value.result
                            })
                        }
                    }
                }
            }
        }

        return {
            years,
            records,
            componentYears,
            components
        }
    }
}

module.exports = MonthlyElectricityExtractor
