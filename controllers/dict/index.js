const axios = require('axios')

exports.oa = async (ctx, next) => {
    let config = ctx.app.config
    let client = axios.create({
        baseURL: config.oa.host,
    })

    let result = (await client({
        url: `/api/stock_items/search_data`,
        method: 'GET',
    })).data.data


    ctx.body = {
        data: result.reduce((res, record) => {
            switch(record.CAT) {
                case 'MATKL':
                    res.material_group.push(record)
                    break
                case 'SPART':
                    res.division.push(record)
                    break
                case 'MAABC':
                    res.abc_indicator.push(record)
                    break
                case 'LGORT':
                    res.storage_location.push(record)
                    break
                case 'DISMM':
                    res.mrp_type.push(record)
                    break
            }
            return res
        }, {
            material_group: [],
            division: [],
            abc_indicator: [],
            storage_location: [],
            mrp_type: [],
        })
    }
}
