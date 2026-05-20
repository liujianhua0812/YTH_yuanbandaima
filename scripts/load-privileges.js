require('../libs/Date')()
const Op = require('sequelize').Op
let config = require('../config')
let dbconfig = config.database.postgres;
const timeout = 3000

async function execute () {
    let db = await require('../database')(
        dbconfig.dbname,
        dbconfig.username,
        dbconfig.password,
        dbconfig.config
    )
    let Resource = db.models.resources
    let Action = db.models.action

    await Action.destroy({ where: {} })
    await Action.bulkCreate([{
        name: "Browse"
    }, {
        name: "Admin"
    }])

    await Resource.destroy({ where: {} })
    await Resource.bulkCreate([{
        id: '38ebe6e8-4c20-4286-95d4-e4a1319ff795',
        name: 'AccessSecurity'
    }, {
        id: '979f01fb-54d1-44aa-8d66-0fbf040eb95e',
        name: 'Data'
    }, {
        id: 'e629ced8-1dd1-4852-aab6-787919773f01',
        name: 'Dashboard'
    }])
    await Resource.bulkCreate([{
        id: '0f225461-26e4-4707-b891-db0142e388f4',
        parentId: '38ebe6e8-4c20-4286-95d4-e4a1319ff795',
        name: 'Account'
    }, {
        id: '7707a246-4b3b-4ab2-ada8-0d284d21a11f',
        parentId: '38ebe6e8-4c20-4286-95d4-e4a1319ff795',
        name: 'Privilege'
    }, {
        id: '852ce43f-18ee-42da-b8f4-717d17aa4410',
        parentId: '979f01fb-54d1-44aa-8d66-0fbf040eb95e',
        name: 'MonthlyReport'
    }, {
        id: 'c7b3abf0-5e54-45d7-950d-0a78ae10c84b',
        parentId: '979f01fb-54d1-44aa-8d66-0fbf040eb95e',
        name: 'Model'
    }, {
        id: '8d6056ad-e9b6-4558-93bc-b2bd435ec331',
        parentId: '979f01fb-54d1-44aa-8d66-0fbf040eb95e',
        name: 'CCTV'
    }, {
        id: 'a5759ae1-70c0-4520-802a-372cbeb2d2d7',
        parentId: '979f01fb-54d1-44aa-8d66-0fbf040eb95e',
        name: 'ModelInstance'
    }, {
        id: 'c292f719-c105-4e3a-8fa7-350e39a426f9',
        parentId: 'e629ced8-1dd1-4852-aab6-787919773f01',
        name: 'Overview'
    }, {
        id: 'f1740057-a338-4b72-aac3-35159041381d',
        parentId: 'e629ced8-1dd1-4852-aab6-787919773f01',
        name: 'Electricity'
    }, {
        id: '26cbca9f-89db-425e-b79f-bc2257aaea2b',
        parentId: 'e629ced8-1dd1-4852-aab6-787919773f01',
        name: 'Air'
    }])

    console.log("Privilege data updated!")
}

execute()