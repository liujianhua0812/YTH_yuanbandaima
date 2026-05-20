const RichText = require('../../../../Richtext')

module.exports = async function (context, config, inputs = [], outputs) {
    let AlertTemplate = global.db.models.alert_template
    let Alert = global.db.models.alert
    let Instance = global.db.models.model_instance
    let template = await AlertTemplate.findByPk(config.templateId)

    let input = inputs[0]

    let result = null, error = null

    if (template) {
        if (config.test) {
             result = {
                name: template.name,
                level: template.level,
                color: template.color,
                subject: RichText.composeDefault(template.subject, context),
                content: RichText.composeDefault(template.template, context),
                checked: false,
                checkedBy: null,
                instanceId: context.instance.id
            }
        }
        else {
            let instance = await Instance.findByPk(context.instance.id)
            if (!instance) {
                error = "INVALID_INSTANCE"
            }
            else {
                result = await Alert.create({
                    name: template.name,
                    level: template.level,
                    color: template.color,
                    subject: RichText.composeDefault(template.subject, context),
                    content: RichText.composeDefault(template.template, context),
                    checked: false,
                    checkedBy: null,
                    instanceId: context.instance.id,
                    templateId: template.id
                })
            }
        }
    }
    else {
        error = "INVALID_TEMPLATE"
    }
    for(let i = 0; i < outputs.length; i++) {
        outputs[i].result = input
    }
    return {
        input,
        result,
        canceled: false,
        error: error
    }
}