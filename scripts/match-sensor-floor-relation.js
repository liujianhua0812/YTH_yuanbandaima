const Op = require('sequelize').Op
let dbconfig = require('../config').database.postgres;

async function execute () {
    let db = await require('../database')(
        dbconfig.dbname,
        dbconfig.username,
        dbconfig.password,
        dbconfig.config
    )
    let Model = db.models.model
    let Instance = db.models.model_instance
    let InstanceRelation = db.models.instance_relation

    let CCTV = await Model.findOne({
        where: {
            name: "CCTV"
        },
        include: [Instance]
    })

    let Building = await Instance.findOne({
        where : {
            instanceId: "Building"
        }
    })

    let AQISensor = await Model.findOne({
        where: {
            name: "空气质量传感器"
        },
        include: [Instance]
    })

    let Floor = await Model.findOne({
        where: {
            name: "楼层"
        },
        include: [Instance]
    })

    await InstanceRelation.destroy({
        where: {
            childId: {
                [Op.in]: CCTV.model_instances.map(item => item.id),
            },
            parentId: Building.id
        }
    })

    let data = []
    for(let i = 0; i < CCTV.model_instances.length; i++) {
        let instance = CCTV.model_instances[i]
        data.push({
            childId: instance.id,
            parentId: Building.id
        })
    }

    await InstanceRelation.bulkCreate(data)

    await InstanceRelation.destroy({
        where: {
            childId: {
                [Op.in]: AQISensor.model_instances.map(item => item.id),
            },
            parentId: {
                [Op.in]: Floor.model_instances.map(item => item.id),
            }
        }
    })

    let floorMap = Floor.model_instances.reduce((result, item) => {
        result[item.name] = item
        return result
    }, {})

    data = []
    for(let i = 0; i < AQISensor.model_instances.length; i++) {
        let instance = AQISensor.model_instances[i]
        let floor = floorMap[`${instance.name.split("层")[0]}层`]
        if (floor) {
            data.push({
                childId: instance.id,
                parentId: floor.id
            })
        }
    }

    await InstanceRelation.bulkCreate(data)
}

execute().then(() => {
    console.log("Data generated!")
})