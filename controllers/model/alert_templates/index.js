const Sequelize = require('sequelize')
const Op = Sequelize.Op

exports.index = async (ctx, next) => {
    let AlertTemplate = global.db.models.alert_template
    let Instance = global.db.models.model_instance
    let Alert = global.db.models.alert
    let RuleChain = global.db.models.rule_chain
    let templates = await AlertTemplate.findAll({
        where: {
            modelId: ctx.params.modelId
        },
        order: [["level", "ASC"]]
    })
    let instances = await Instance.findAll({
        attributes: ["id"],
        where: {
            modelId: ctx.params.modelId
        }
    })
    let count = (await Alert.findAll({
        attributes: ["name", [Sequelize.fn("COUNT", "id"), "count"]],
        where: {
            instanceId: {
                [Op.in]: instances.map(item => item.id)
            }
        },
        group: "name"
    })).reduce((result, item) => {
        result[item.name] = item.count
        return result
    }, {})

    let chainIds = templates.reduce((result, protocol) => {
        let chains = protocol.chains || ""
        return result.concat(chains.split(","))
    }, [])
    let chains = await RuleChain.findAll({
        where: {
            id: {
                [Op.in]: chainIds
            }
        },
        attributes: ["id", "name", "instanceId", "modelId", "description"]
    })
    chains = chains.reduce((result, item) => {
        result[item.id] = item
        return result
    }, {})

    for(let i = 0; i < templates.length; i++) {
        let template = templates[i].dataValues
        template.recordCount = count[template.name] || 0
        template.chains = (template.chains || "").split(",").filter(item => chains[item]).map(item => chains[item])
    }
    ctx.body = {
        data: templates
    }
}

exports.create = async (ctx, next) => {
    let AlertTemplate = global.db.models.alert_template
    let template = await AlertTemplate.create(Object.assign(ctx.params, ctx.request.body))
    ctx.body = {
        data: template
    }
}

exports.update = async (ctx, next) => {
    let AlertTemplate = global.db.models.alert_template
    let template = await AlertTemplate.findOne({
        where: {
            id: ctx.params.templateId,
            modelId: ctx.params.modelId,
        }
    })
    Object.assign(template, ctx.request.body)
    if (ctx.request.body.chains) {
        template.chains = ctx.request.body.chains.join(",")
    }
    template = await template.save()
    ctx.body = {
        data: template
    }
}

exports.destroy = async (ctx, next) => {
    let AlertTemplate = global.db.models.alert_template
    let template = await AlertTemplate.findOne({
        where: {
            id: ctx.params.templateId,
            modelId: ctx.params.modelId,
        }
    })
    await template.destroy()
    ctx.body = {}
}