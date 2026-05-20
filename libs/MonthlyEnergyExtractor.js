const Excel = require('exceljs')
const path = require('path')
const os = require('os')
require('./Date')()
const fs = require('fs').promises

class MonthlyEnergyExtractor {

    constructor() {}

    async extract (path) {
        let workbook = await new Excel.Workbook().xlsx.readFile(path)
        let sheet = workbook.getWorksheet()

        let recordW = [], recordHW = [], recordG = []
        let col = sheet.getColumn("A")

        let years = []
        let year = -1, month = -1
        for(let i = 3; i < col.values.length; i++) {
            let label = col.values[i]
            if (label && label.match(/(\d{4})/)) {
                year = parseInt(label.match(/(\d{4})/)[1])
                years.push(year)
            }
            else if (label && label.match(/(\d+)月份/)) {
                month = parseInt(label.match(/(\d+)月份/)[1])
                let water = sheet.getRow(i).getCell("B").value
                let hotWater = sheet.getRow(i).getCell("D").value
                let gas = sheet.getRow(i).getCell("F").value
                if (water && !isNaN(water)) {
                    recordW.push({
                        Year: year,
                        Month: month,
                        Value: water
                    })
                }
                if (gas && !isNaN(gas)) {
                    recordG.push({
                        Year: year,
                        Month: month,
                        Value: gas
                    })
                }
                if (hotWater && !isNaN(hotWater)) {
                    recordHW.push({
                        Year: year,
                        Month: month,
                        Value: hotWater
                    })
                }
            }
        }
        years = years.sort()
        return {
            years,
            recordW,
            recordHW,
            recordG
        }
    }
}

module.exports = MonthlyEnergyExtractor
