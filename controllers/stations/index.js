
async function getProduction (ctx, date) {
    let extractor = ctx.app.extractor
    let day = new Date(date.format('yyyy-MM-dd'))
    let data = await extractor.getCells(
        day,
        day,
        'Daily report',
        5,
        46,
        1,
        11
    )
    if (!data[day.format('yyyy-MM-dd')]) {
        let dates = Object.keys(data).map(item => new Date(item)).filter(item => item < day)
        dates.sort((d1, d2) => d2 - d1)
        return data[dates[0].format('yyyy-MM-dd')]
    }
    else {
        return data[day.format('yyyy-MM-dd')]
    }
}

async function getPotential (ctx, date) {
    let extractor = ctx.app.extractor
    let day = new Date(date.format('yyyy-MM-dd'))
    let data = await extractor.getCells(
        day,
        day,
        'Well',
        5,
        null,
        1,
        14
    )
    if (!data[day.format('yyyy-MM-dd')]) {
        let dates = Object.keys(data).map(item => new Date(item)).filter(item => item < day)
        dates.sort((d1, d2) => d2 - d1)
        return data[dates[0].format('yyyy-MM-dd')]
    }
    else {
        return data[day.format('yyyy-MM-dd')]
    }
}

function getProductionInfo(data, startIndex) {
    // console.log(data[startIndex + 2])
    return {
        sweet: {
            oil: stripNumber(data[startIndex + 1][3].result),
            water: stripNumber(data[startIndex + 1][4].result),
            gas: stripNumber(data[startIndex + 1][5].result),
            GOR: stripNumber(data[startIndex + 1][6].result),
            BSW: stripNumber(data[startIndex + 1][7].result)
        },
        sour: {
            oil: stripNumber(data[startIndex + 2][3].result),
            water: stripNumber(data[startIndex + 2][4].result),
            gas: stripNumber(data[startIndex + 2][5].result),
            GOR: stripNumber(data[startIndex + 2][6].result),
            BSW: stripNumber(data[startIndex + 2][7].result)
        },
        total: {
            oil: stripNumber(data[startIndex][3].result),
            water: stripNumber(data[startIndex][4].result),
            gas: stripNumber(data[startIndex][5].result),
            GOR: stripNumber(data[startIndex][6].result),
            BSW: stripNumber(data[startIndex][7].result)
        }
    }
}

function stripNumber(value) {
    return isNaN(value) ? 0 : value
}

async function getMonthlyProduction (ctx, date, name) {
    let extractor = ctx.app.monthly_extractor
    let pattern = name.split('').join('.*')
    let day = new Date(date.format('yyyy-MM'))
    let oilData = await extractor.getCells(
        day,
        day,
        '300 Monthly Oil Prod Report',
        13,
        null,
        2,
        17
    )
    if (!oilData[day.format('yyyy-MM')]) {
        let dates = Object.keys(oilData).map(item => new Date(item)).filter(item => item < day)
        dates.sort((d1, d2) => d2 - d1)
        day = dates[0]
        oilData = oilData[day.format('yyyy-MM')]
    }
    else {
        oilData = oilData[day.format('yyyy-MM')]
    }
    let gasData = await extractor.getCells(
        day,
        day,
        'Monthly Gas Prod Report',
        13,
        null,
        2,
        13
    )
    gasData = gasData[day.format('yyyy-MM')]
    let wellNames = []
    switch (name) {
        case 'CPF1':
        case 'DS2':
            oilData = oilData.filter(item => (typeof item[15] === 'string' && item[15].match('Station Total')))
            gasData = gasData.filter(item => (typeof item[11] === 'string' && item[11].match('Station Total')))
            return {
                cumulativeOil: oilData.filter(item => (typeof item[0] === 'string' && item[0].match(new RegExp(pattern)))).reduce((sum, item) => sum + item[14], 0),
                cumulativeGas: gasData.filter(item => (typeof item[0] === 'string' && item[0].match(new RegExp(pattern)))).reduce((sum, item) => sum + item[10], 0)
            }
        case 'DS1':
            return {}
        case 'MJ-E20':
            wellNames = ['MJ-11', 'MJ-19', 'MJ-31', 'MJ-33', 'MJ-35', 'MJ-36', 'MJ-39', 'MJ-40', 'MJ-43', 'MJ-52', 'MJ-53', 'MJ-54', 'MJ-55', 'MJ-56', 'MJ-57', 'MJ-58', 'MJ-60', 'MJ-66']
            break
        case 'MJ-E22':
            wellNames = ['MJ-32', 'MJ-37', 'MJ-42', 'MJ-44', 'MJ-46', 'MJ-61', 'MJ-63']
            break
        case 'MJ-E24':
            wellNames = ['MJ-28', 'MJ-29', 'MJ-30', 'MJ-34', 'MJ-38', 'MJ-41', 'MJ-45', 'MJ-59', 'MJ-62', 'MJ-64', 'MJ-70', 'MJ-73']
            break
        case 'MJ-F25':
            wellNames = ['MJ-68', 'MJ-71', 'MJ-74', 'MJ-77', 'MJ-79']
            break
        default:
            return {}
    }
    return {
        cumulativeOil: oilData.filter(item => {
            if (!(typeof item[1] === 'string')) {
                return false
            }
            for(let i = 0; i < wellNames.length; i++) {
                let _name = wellNames[i]
                if (item[1].match(_name) && item[14]) {
                    return true
                }
            }
            return false
        }).reduce((sum, item) => sum + item[14], 0),
        cumulativeGas: gasData.filter(item => {
            if (!(typeof item[1] === 'string')) {
                return false
            }
            for(let i = 0; i < wellNames.length; i++) {
                let _name = wellNames[i]
                if (item[1].match(_name) && item[10]) {
                    return true
                }
            }
            return false
        }).reduce((sum, item) => sum + item[10], 0)
    }
}

async function getDailyProduction (ctx, date) {
    let data = await getProduction(ctx, date)
    let potential, item
    switch(ctx.request.query.name) {
        case 'DS1':
            data = {
                oilExport: stripNumber(data[1][0]),
                gasExport: stripNumber(data[1][5].result),
                salt: stripNumber(data[1][6]),
                WC: stripNumber(data[1][7]),
                API: stripNumber(data[1][8]),
                H2S: stripNumber(data[1][9])
            }
            break
        case 'CPF1':
            potential = await getPotential(ctx, date)
            item = potential.filter(item => (typeof item[5] === 'string') && item[5].match('Potential CPF'))[0]
            data = {
                activeSweet: stripNumber(data[24][8].result),
                activeSour: stripNumber(data[25][8].result),
                totalActive: stripNumber(data[24][8].result) + stripNumber(data[25][8].result),
                closedSweet: stripNumber(data[24][9].result),
                closedSour: stripNumber(data[25][9].result),
                totalClosed: stripNumber(data[24][9].result) + stripNumber(data[25][9].result),
                production: getProductionInfo(data, 23),
                potential: {
                    oil: item[8].result,
                    GOR: item[9].result,
                    wct: item[10].result,
                    gas: item[11].result,
                    water: item[12].result,
                    liquid: item[13].result
                }
            }
            break
        case 'DS2':
            potential = await getPotential(ctx, date)
            item = potential.filter(item => (typeof item[5] === 'string') && item[5].match('Potential DS2'))[0]
            data = {
                activeSweet: stripNumber(data[21][8].result),
                activeSour: stripNumber(data[22][8].result),
                totalActive: stripNumber(data[21][8].result) + stripNumber(data[22][8].result),
                closedSweet: stripNumber(data[21][9].result),
                closedSour: stripNumber(data[22][9].result),
                totalClosed: stripNumber(data[21][9].result) + stripNumber(data[22][9].result),
                production: getProductionInfo(data, 20),
                potential: {
                    oil: item[8].result,
                    GOR: item[9].result,
                    wct: item[10].result,
                    gas: item[11].result,
                    water: item[12].result,
                    liquid: item[13].result
                }
            }
            break
        case 'MJ-E20':
            data = {
                activeSweet: stripNumber(data[31][8].result),
                activeSour: stripNumber(data[32][8].result),
                totalActive: stripNumber(data[31][8].result) + stripNumber(data[32][8].result),
                closedSweet: stripNumber(data[31][9].result),
                closedSour: stripNumber(data[32][9].result),
                totalClosed: stripNumber(data[31][9].result) + stripNumber(data[32][9].result),
                production: getProductionInfo(data, 30)
            }
            break
        case 'MJ-E22':
            data = {
                activeSweet: stripNumber(data[34][8].result),
                activeSour: stripNumber(data[35][8].result),
                totalActive: stripNumber(data[34][8].result) + stripNumber(data[35][8].result),
                closedSweet: stripNumber(data[34][9].result),
                closedSour: stripNumber(data[35][9].result),
                totalClosed: stripNumber(data[34][9].result) + stripNumber(data[35][9].result),
                production: getProductionInfo(data, 33)
            }
            break
        case 'MJ-E24':
            data = {
                activeSweet: stripNumber(data[37][8].result),
                activeSour: stripNumber(data[38][8].result),
                totalActive: stripNumber(data[37][8].result) + stripNumber(data[38][8].result),
                closedSweet: stripNumber(data[37][9].result),
                closedSour: stripNumber(data[38][9].result),
                totalClosed: stripNumber(data[37][9].result) + stripNumber(data[38][9].result),
                production: getProductionInfo(data, 36)
            }
            break
        case 'MJ-F25':
            data = {
                activeSweet: stripNumber(data[40][8].result),
                activeSour: stripNumber(data[41][8].result),
                totalActive: stripNumber(data[40][8].result)+ stripNumber(data[41][8].result),
                closedSweet: stripNumber(data[40][9].result),
                closedSour: stripNumber(data[41][9].result),
                totalClosed: stripNumber(data[40][9].result) + stripNumber(data[41][9].result),
                production: getProductionInfo(data, 39)
            }
            break
        default:
            data = {}
    }
    return data
}

exports.production = async (ctx, next) => {
    let date = new Date()
    return ctx.body = {
        data: Object.assign(
            {},
            await getDailyProduction(ctx, date),
            await getMonthlyProduction(ctx, date, ctx.request.query.name)
        )
    }
}

exports.productionHistory = async (ctx, next) => {
    let day = new Date()
    let count = parseInt(ctx.request.query.count)
    count = isNaN(count) || count <= 0 ? 7 : count
    let extractor = ctx.app.extractor
    let data = await extractor.getCells(
        day,
        day,
        'Daily report',
        5,
        46,
        1,
        11
    )
    let dates = Object.keys(data).map(item => new Date(item)).filter(item => item < day)
    dates.sort((d1, d2) => d2 - d1)
    dates = dates.slice(0, count)
    let result = []
    for(let i = dates.length - 1; i >= 0; i--) {
        result.push({
            date: dates[i],
            info: await getDailyProduction(ctx, new Date(dates[i]))
        })
    }
    ctx.body = {
        data: result
    }
}