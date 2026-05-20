let axios = require('axios')

exports.master = async (ctx, next) => {
    let config = ctx.app.config
    let client = axios.create({
        baseURL: config.oa.host,
    })

    let equipmentTag = ctx.request.query.tag
    let locationTag = ctx.request.query.location
    if (locationTag === 'CPF1') {
        locationTag = 'CP1'
    }

    let data = (await client({
        url: `/api/cm/equipment/list`,
        method: 'get',
        params: {
            STRNO: `B.MJ.${locationTag}.${equipmentTag}`
        }
    })).data

    if (data.code === 1 && data.api_datas.list[0]) {
        let item = data.api_datas.list[0]
        ctx.body = {
            data: {
                equipmentNumber: item.equipmentNumber,
                equipmentCategory: item.equipmentCategory,
                manufacturerOfAsset: item.manufacturerOfAsset,
                functionalLocation: item.functionalLocationLabel,
                objectType: item.textForObjectType
            }
        }
    }
    else {
        ctx.body = {}
    }
}
