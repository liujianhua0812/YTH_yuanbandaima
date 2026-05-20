const axios = require('axios')
const Op = require('sequelize').Op
let dbconfig = require('../config').database.postgres;

let ExcelJS = require("exceljs")
const path = require("path");
const Excel = require("exceljs");

const USERNAME = "admin"
const PASSWORD = "admin123"

async function execute () {

    let db = await require('../database')(
        dbconfig.dbname,
        dbconfig.username,
        dbconfig.password,
        dbconfig.config
    )

    const Model = db.models.model
    const Instance = db.models.model_instance
    const Relation = db.models.instance_relation
    const Attribute = db.models.static_attribute
    const AttributeValue = db.models.attribute_value

    let filePath = path.join(__dirname, "../", "data", "cctv-list.xlsx")

    let workbook = await new Excel.Workbook().xlsx.readFile(filePath)
    let sheet = workbook.getWorksheet(1)

    let videoData = []
    let rowCount = sheet.rowCount
    for(let i = 2; i <= rowCount; i++) {
        if (sheet.getCell(`A${i}`).value) {
            videoData.push({
                id: sheet.getCell(`A${i}`).value,
                name: sheet.getCell(`C${i}`).value,
                ip: sheet.getCell(`E${i}`).value,
                instanceId: `CCTV-${sheet.getCell(`A${i}`).value}`
            })
        }
    }

    let CCTV = await Model.findOne({
        where: {
            name: "CCTV"
        },
        include: [Attribute]
    })

    let attributeMap = CCTV.static_attributes.reduce((result, attr) => {
        result[attr.name] = attr
        return result
    }, {})

    await Instance.destroy({
        where: {
            modelId: CCTV.id
        }
    })

    let instances = await Instance.bulkCreate(videoData.map((item, index) => ({
        name: item.name,
        modelId: CCTV.id,
        instanceId: item.instanceId,
        published: true,
        rank: index + 1
    })))

    let instanceMap = videoData.reduce((result, item) => {
        result[item.instanceId] = item
        return result
    }, {})

    let attributeInfo = instances.reduce((result, info) => {
        return result.concat([{
            instanceId: info.id,
            attributeId: attributeMap['src'].id,
            value: "rtsp://192.168.0.102:25544/mystream"
            // value: `rtsp://${USERNAME}:${PASSWORD}@${instanceMap[info.instanceId].ip}/cam/realmonitor?channel=1&subtype=0`
        }, {
            instanceId: info.id,
            attributeId: attributeMap['frameRate'].id,
            value: instanceMap[info.instanceId].frameRate || attributeMap['frameRate'].defaultValue
        }, {
            instanceId: info.id,
            attributeId: attributeMap['resolution'].id,
            value: instanceMap[info.instanceId].resolution || attributeMap['resolution'].defaultValue
        }])
    }, [])

    await AttributeValue.bulkCreate(attributeInfo)

    console.log("Initializing Equipment Attributes Finished.")
}

execute()
