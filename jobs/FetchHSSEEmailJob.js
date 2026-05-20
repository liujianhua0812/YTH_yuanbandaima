const Op = require('sequelize').Op
let EWSEmailManager = require('../libs/EWSEmailManager')
let executor = require('../controllers/report').create
const Meta = require('../database/models/metas')

function extractCategory(email) {
  let subject = email.Subject.toLowerCase()
  let From = email.From

  if (From.Mailbox.Name.toLowerCase() === "mlc") {
    return "Personnel Notice"
  }
  if (subject.indexOf("gz") !== -1) {
    return "Personnel Notice"
  }
  if (subject.indexOf("it alert") !== -1) {
    return "Personnel Notice"
  }
  if (subject.indexOf("working hours suspension") !== -1) {
    return "Personnel Notice"
  }
  if (subject.indexOf("timing") !== -1) {
    return "Personnel Notice"
  }
  if (subject.indexOf("security") !== -1) {
    return "Personnel Notice"
  }
  if (subject.indexOf("smoking") !== -1) {
    return "Personnel Notice"
  }
  if (subject.indexOf("weekly newsletter") !== -1) {
    return "Personnel Notice"
  }

  if (subject.indexOf("road closure") !== -1) {
    return "Public Transit"
  }
  if (subject.indexOf("bus") !== -1) {
    return "Public Transit"
  }

  if (subject.indexOf("wind speed") !== -1) {
    return "Weather"
  }
  if (subject.indexOf("weather") !== -1) {
    return "Weather"
  }
  if (subject.indexOf("heat") !== -1) {
    return "Weather"
  }
  if (subject.indexOf("lightning") !== -1) {
    return "Weather"
  }
  if (subject.indexOf("dust") !== -1) {
    return "Weather"
  }

  if (subject.indexOf("ndt") !== -1) {
    return "Activity"
  }
  if (subject.indexOf("ppe") !== -1) {
    return "Activity"
  }
  if (subject.indexOf("x-ray") !== -1) {
    return "Activity"
  }
  if (subject.indexOf("xray") !== -1) {
    return "Activity"
  }if (subject.indexOf("x ray") !== -1) {
    return "Activity"
  }
  if (subject.indexOf("chlorination") !== -1) {
    return "Activity"
  }
  if (subject.indexOf("erw") !== -1) {
    return "Activity"
  }
  if (subject.indexOf("power") !== -1) {
    return "Activity"
  }
  if (subject.indexOf("water") !== -1) {
    return "Activity"
  }
  if (subject.indexOf("outrage") !== -1) {
    return "Activity"
  }
  if (subject.indexOf("drone") !== -1) {
    return "Activity"
  }

  return "Other"
}

module.exports = {
  handler: async () => {
    console.log(`Start Fetching HSSE Emails at [${new Date()}]`)
    let DataTable = global.db.models.data_table
    let MediaFile = global.db.models.media_file
    let HSSEEmail = await DataTable.findOne({where: {name: "HSSE Email"}})
    let fields = await HSSEEmail.getTable_fields()
    let fieldMap = fields.reduce((result, field) => {
      result[field.name] = field
      return result
    }, {})
    let RealTable = global.db.models[Meta.getTableId(HSSEEmail.id)]

    let manager = new EWSEmailManager(global.config.ews.hsse)
    let emails = await manager.fetch_hsse_email_list(50)
    for (let i = 0; i < emails.length; i++) {
      try {
        let email = await manager.fetch_hsse_email(emails[i])
        emails[i] = email.message
        let filters = {}
        filters[Meta.getFieldId(fieldMap['Exchange Id'].id)] = emails[i].ItemId.attributes.Id
        let record = await RealTable.findOne({
          where: filters
        })
        if (record) {
          console.log(`Fetching HSSE Emails Progress: ${i + 1}/${emails.length} (Already Synced - Skipped)`)
          continue
        }

        record = {}
        record[Meta.getFieldId(fieldMap['Exchange Id'].id)] = emails[i].ItemId.attributes.Id
        record[Meta.getFieldId(fieldMap['Category'].id)] = extractCategory(emails[i])
        record[Meta.getFieldId(fieldMap['From Account'].id)] = emails[i].From.Mailbox.Name
        record[Meta.getFieldId(fieldMap['From Email'].id)] = emails[i].From.Mailbox.EmailAddress
        record[Meta.getFieldId(fieldMap['Subject'].id)] = emails[i].Subject
        record[Meta.getFieldId(fieldMap['Content'].id)] = emails[i].Body.$value
        record[Meta.getFieldId(fieldMap['Received At'].id)] = emails[i].DateTimeReceived.format('yyyy-MM-dd hh:mm:ss')

        record = await RealTable.create(record)

        let attachments = null

        if (email.attachments) {
          attachments = await MediaFile.bulkCreate(email.attachments.map(item => ({
            name: item.Name,
            contentType: item.ContentType,
            content: item.Content,
            extra: {
              emailId: record.id,
              exchangeContentId: item.ContentId,
              exchangeId: item.AttachmentId.attributes.Id
            }
          })))

          record[Meta.getFieldId(fieldMap['AttachmentIds'].id)] = attachments.map(item => item.id).join(";")

          let text = record[Meta.getFieldId(fieldMap["Content"].id)]
          for (let j = 0; j < attachments.length; j++) {
            let file = attachments[j]
            if (file.extra.exchangeContentId) {
              while (text.indexOf(`cid:${file.extra.exchangeContentId}`) !== -1) {
                text = text.replace(`cid:${file.extra.exchangeContentId}`, `${global.config.server.public}/media/${file.id}`)
              }
            }
          }
          record[Meta.getFieldId(fieldMap["Content"].id)] = text
          await record.save()
        }
        console.log(`Fetching HSSE Emails Progress: ${i + 1}/${emails.length}`)
      } catch (err) {
        console.log(`Fetching HSSE Emails Progress: ${i + 1}/${emails.length} (Failed)`)
        console.log(err)
      }
    }

    console.log(`Finish Fetching HSSE Emails at [${new Date()}]`)
  },
  timer: '0 0 */2 * * *'
}
require('../libs/Date')()
global.config = require('../config')

require('../database')(
    global.config.database.postgres.dbname,
    global.config.database.postgres.username,
    global.config.database.postgres.password,
    global.config.database.postgres.config
).then(db => {
    global.db = db
    module.exports.handler().then(() => {})
})
