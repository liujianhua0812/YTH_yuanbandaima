/**
 * 获取事件的列表
 * @param ctx
 * @param next
 * @returns {Promise<void>}
 */
exports.index = async (ctx, next) => {
    let type = ctx.request.query.type
    switch(type) {
        case 'production':
            ctx.body = {
                data: [{
                    type: 'Separator',
                    num: 'CP001-27-V-002',
                    alarm: 'Liquid level: 85%',
                    facility: 'CPF1',
                    level: 'High'
                }, {
                    type: 'Separator',
                    num: 'CP002-27-V-003',
                    alarm: 'Pressure: 6.34bar',
                    facility: 'CPF1',
                    level: 'Low'
                }, {
                    type: 'Tank',
                    num: 'DS001-25-T-001',
                    alarm: 'Liquid level: 83%',
                    facility: 'DS1',
                    level: 'High'
                }, {
                    type: 'Well',
                    num: 'MJ-01',
                    alarm: 'THP: 82 barg',
                    facility: 'DS2',
                    level: 'High'
                }, {
                    type: 'Well',
                    num: 'MJ-64',
                    alarm: 'THC: 76 ℃',
                    facility: 'MJ-E24',
                    level: 'High'
                }, {
                    type: 'Separator',
                    num: 'DS002-27-V-001',
                    alarm: 'Pressure: 6.34bar',
                    facility: 'DS2',
                    level: 'Low'
                }]
            }
            break
    }
}

exports.security = async (ctx, next) => {
    let region = ctx.request.query.region
    ctx.body = {
        data: [{
            "occurredAt": "2020-12-31",
            "reportedAt": "2020-12-31",
            "category": "Criminality",
            "definition": "Theft",
            "adversary": "Unknown",
            "partyInvolved": "IFMS Wells Team",
            "location": "TMC - Pad B",
            "description": "IFMS Wells team reported that 3 of their storage containers located at PAD B had been broken into, all containers were storing legacy items from SIPD contract. Wells Team identified that an old legacy hydraulic hand pump was missing, an inventory check was conducted which did not identify any other discrepancies.",
            "whichUnit": "BOC SM",
            "loggedBy": "DS",
            "FIMNumber": "21001",
            "remark": "Wells Team instructed to remove all items to the area of TMC, they had previously been advised that PAD B was not an authorised storage facility"
        }]
    }
}