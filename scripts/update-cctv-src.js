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
    let Attribute = db.models.static_attribute
    let Value = db.models.attribute_value

    let attr = await Attribute.findOne({
        where: {
            name: "src"
        }
    })
    let values = await Value.findAll({
        where: {
            attributeId: attr.id,
            value: {
                [Op.like]: "D:/Projects/VGIS-Demo/Data/Video-%"
            }
        }
    })

    for(let i = 0; i < values.length; i++) {
        let record = values[i]
        record.value = `E:/Projects/VGIS-Demo/Data/Video-${i % 11}.mp4`
        await record.save()
    }
    console.log("cctv src updated")
}

execute()
