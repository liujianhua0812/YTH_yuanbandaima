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
    let StaticAttribute = db.models.static_attribute

    await StaticAttribute.destroy({
        where: {
            name: "英文名"
        }
    })

    let models = await Model.findAll({
        where: {}
    })

    let data = models.map((model, index) => ({
        modelId: model.id,
        name: "英文名",
        dataType: "Text",
        rank: index
    }))

    await StaticAttribute.bulkCreate(data)
}

execute().then(() => {
    console.log("Attribute for English name generated!")
})