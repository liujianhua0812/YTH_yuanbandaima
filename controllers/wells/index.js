const axios = require('axios')

async function getAllWellProduction (ctx, date) {
    let extractor = ctx.app.extractor
    let day = new Date(date.format('yyyy-MM-dd'))
    let data = await extractor.getCells(
        day,
        day,
        'Well',
        4,
        100,
        1,
        32
    )
    if (!data[day.format('yyyy-MM-dd')]) {
        let dates = Object.keys(data).map(item => new Date(item)).filter(item => item < day)
        dates.sort((d1, d2) => d2 - d1)
        return {
            data: data[dates[0].format('yyyy-MM-dd')],
            date: dates[0]
        }
    }
    else {
        return {
            data: data[day.format('yyyy-MM-dd')],
            date: day
        }
    }
}

exports.production = async (ctx, next) => {
    let today = new Date()
    let data = await getAllWellProduction(ctx, today)
    today = data.date
    data = data.data
    today.setDate(today.getDate() - 1)
    let yesterdayData = (await getAllWellProduction(ctx, today)).data
    let dateData = []
    for(let i = 0; i < 5; i++) {
        today.setDate(today.getDate() - 1)
        dateData.push((await getAllWellProduction(ctx, today)).data)
    }
    dateData = dateData.concat([yesterdayData, data])
    let dateWellMap = dateData.reduce((result, item) => {
        if (item) {
            item = item.filter(record => record[0])
            for(let i = 0; i < item.length; i++) {
                let record = item[i]
                let v4 = record[21].result
                let wellName = `${record[4].substr(0, 2)}-${record[4].substr(4, 2)}`
                if (!result[wellName]) {
                    result[wellName] = []
                }
                result[wellName].push(record[14] * record[8] / 24 * v4)
            }
        }
        return result
    }, {})
    data = data.filter(record => record[0])
    let wellMap = data.reduce((result, record, index) => {
        let v4 = record[21].result
        let wellName = `${record[4].substr(0, 2)}-${record[4].substr(4, 2)}`
        result[wellName] = {
            name: wellName,
            type: record[3],
            reservoir: record[2],
            facility: record[0],
            testDate: new Date(record[5]),
            startProductionDate: new Date(record[5]),
            choke: record[6],
            THP: record[7],
            oil: record[8],
            oilSeries: dateWellMap[wellName],
            GOR: record[9],
            wct: record[10],
            gas: record[11].result,
            water: record[12].result,
            liquid: record[13].result,
            oilProduction: record[14] * record[8] / 24 * v4,
            gasProduction: (record[14] * record[8] / 24 * v4) * record[9] / 1000000,
            waterProduction: record[12].result * record[14] / 24 * v4,
            hrsOnline: record[14],
            chokeDiffer: parseInt(record[14]) !== 0 ? parseFloat(record[15]) - parseFloat(record[6]) : 0
        }
        return result
    }, {})
    yesterdayData = yesterdayData.filter(record => record[0])
    let yesterdayWellMap = yesterdayData.reduce((result, record, index) => {
        let v4 = record[21].result
        let wellName = `${record[4].substr(0, 2)}-${record[4].substr(4, 2)}`
        result[wellName] = {
            name: wellName,
            type: record[3],
            reservoir: record[2],
            facility: record[0],
            testDate: new Date(record[5]),
            startProductionDate: new Date(record[5]),
            choke: record[6],
            THP: record[7],
            oil: record[8],
            oilSeries: dateWellMap[wellName],
            GOR: record[9],
            wct: record[10],
            gas: record[11].result,
            water: record[12].result,
            liquid: record[13].result,
            oilProduction: record[14] * record[8] / 24 * v4,
            gasProduction: (record[14] * record[8] / 24 * v4) * record[9] / 1000000,
            waterProduction: record[12].result * record[14] / 24 * v4,
            hrsOnline: record[14],
            chokeDiffer: parseInt(record[14]) !== 0 ? parseFloat(record[15]) - parseFloat(record[6]) : 0
        }
        return result
    }, {})

    function compare(value1, value2) {
        if (value1 < value2) {
            return 'down'
        }
        else if (value1 > value2) {
            return 'up'
        }
        return null
    }

    for(let name in wellMap) {
        wellMap[name].oilChange = compare(wellMap[name].oilProduction, yesterdayWellMap[name].oilProduction)
        wellMap[name].gasChange = compare(wellMap[name].gasProduction, yesterdayWellMap[name].gasProduction)
        wellMap[name].waterChange = compare(wellMap[name].waterProduction, yesterdayWellMap[name].waterProduction)
        // wellMap[name].liquidChange = compare(wellMap[name].liquid, yesterdayWellMap[name].liquid)
    }
    if (ctx.request.query.name) {
        let names = ctx.request.query.name.split(',')
        return ctx.body = {
            data: names.reduce((result, name) => {
                result[name] = wellMap[name]
                return result
            }, {})
        }
    }
    return ctx.body = {
        data: wellMap
    }
}

exports.top = async (ctx, next) => {
    let data = (await getAllWellProduction(ctx, new Date())).data
    data = data.filter(record => record[0])
    let wellMap = data.reduce((result, record) => {
        let v4 = record[21].result
        let wellName = `${record[4].substr(0, 2)}-${record[4].substr(4, 2)}`
        if (ctx.request.query.facility) {
            if (['MJ-E20', 'MJ-E22', 'MJ-E24', 'MJ-F25'].includes(ctx.request.query.facility)) {
                if (record[1].match(ctx.request.query.facility)) {
                    result[wellName] = {
                        name: wellName,
                        facility: record[0],
                        type: record[3],
                        oil: record[14] * record[8] / 24 * v4,
                    }
                }
            }
            else if (record[0] === ctx.request.query.facility) {
                result[wellName] = {
                    name: wellName,
                    facility: record[0],
                    type: record[3],
                    oil: record[14] * record[8] / 24 * v4,
                }
            }
        }
        else {
            result[wellName] = {
                name: wellName,
                facility: record[0],
                type: record[3],
                oil: record[14] * record[8] / 24 * v4,
            }
        }
        return result
    }, {})
    data = Object.values(wellMap)
    data.sort((well1, well2) => {
        return well2.oil - well1.oil
    })
    let count = parseInt(ctx.request.query.count)
    count = isNaN(count) || count <= 0 ? 10 : count
    return ctx.body = {
        data: data.slice(0, count)
    }
}

exports.status = async (ctx, next) => {
    let extractor = ctx.app.monthly_extractor
    let date = new Date()
    let month = new Date(date.format('yyyy-MM'))
    let oilData = await extractor.getCells(
        month,
        month,
        '300 Monthly Oil Prod Report',
        13,
        null,
        2,
        16
    )
    oilData = oilData[month.format('yyyy-MM')] ? oilData[month.format('yyyy-MM')].filter(item => (typeof item[1] === 'string') && item[1].match(ctx.params.wellTag) && item[14]) : []
    let gasData = await extractor.getCells(
        month,
        month,
        'Monthly Gas Prod Report',
        13,
        null,
        2,
        12
    )
    gasData = gasData[month.format('yyyy-MM')] ? gasData[month.format('yyyy-MM')].filter(item => (typeof item[1] === 'string') && item[1].match(ctx.params.wellTag) && item[10]) : []

    let config = ctx.app.config
    let client = axios.create({
        baseURL: config.ec.host,
    })
    let result = (await client({
        url: '/api/ec/well_status/list',
        method: 'GET',
        params: {
            wellName: ctx.params.wellTag
        }
    })).data

    ctx.body = {
        data: Object.assign({}, result.api_datas[0], {
            reservoir: Object.keys(gasData.reduce((result, item) => {
                result[item[2]] = item[2]
                return result
            }, oilData.reduce((result, item) => {
                result[item[2]] = item[2]
                return result
            }, {}))).join(', '),
            cumulativeOil: oilData.reduce((sum, item) => sum + item[14], 0),
            cumulativeGas: gasData.reduce((sum, item) => sum + item[10], 0)
        })
    }
}

exports.sampleAnalysis = async (ctx, next) => {
    let config = ctx.app.config
    let client = axios.create({
        baseURL: config.ec.host,
    })
    let result = (await client({
        url: '/api/ec/sample_analysis/list',
        method: 'GET',
        params: {
            wellName: ctx.params.wellTag
        }
    })).data
    ctx.body = {
        data: result.api_datas
    }
}

exports.estimatedRates = async (ctx, next) => {
    let config = ctx.app.config
    let client = axios.create({
        baseURL: config.ec.host,
    })
    let startDate = new Date(ctx.request.query.startDate)
    let endDate = new Date(ctx.request.query.endDate)
    if (isNaN(endDate.getTime())) {
        endDate = new Date()
    }
    if (isNaN(startDate.getTime())) {
        startDate = new Date(endDate.getTime())
        startDate.setDate(startDate.getDate() - 90)
    }

    let result = (await client({
        url: '/api/ec/prod_well_esti_rate/list',
        method: 'GET',
        params: {
            wellName: ctx.params.wellTag,
            startDate: startDate.format('yyyy-MM-dd'),
            endDate: endDate.format('yyyy-MM-dd')
        }
    })).data
    ctx.body = {
        data: result.api_datas
    }
}

exports.dailyProduction = async (ctx, next) => {
    let config = ctx.app.config
    let client = axios.create({
        baseURL: config.ec.host,
    })

    let startDate = new Date(ctx.request.query.startDate)
    let endDate = new Date(ctx.request.query.endDate)
    if (isNaN(endDate.getTime())) {
        endDate = new Date()
    }
    if (isNaN(startDate.getTime())) {
        startDate = new Date(endDate.getTime())
        startDate.setDate(startDate.getDate() - 7)
    }

    let result = (await client({
        url: '/api/ec/well_daily_prod/list',
        method: 'GET',
        params: {
            wellName: ctx.params.wellTag,
            benchmark: ctx.request.query.benchmark,
            startDate: startDate.format('yyyy-MM-dd'),
            endDate: endDate.format('yyyy-MM-dd')
        }
    })).data.api_datas
    result.sort((r1, r2) => new Date(r1.dayTime) - new Date(r2.dayTime))
    ctx.body = {
        data: result
    }
}
