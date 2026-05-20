const BACNet = require('node-bacnet');
const {Op} = require("sequelize");

const BACNetObjectType = {
    ACCUMULATOR: 1,
    ANALOG_INPUT: 2,
    ANALOG_OUTPUT: 3,
    ANALOG_VALUE: 4,
    AVERAGING: 5,
    BINARY_INPUT: 6,
    BINARY_OUTPUT: 7,
    BINARY_VALUE: 8,
    CALENDAR: 9,
    COMMAND: 10,
    DEVICE: 11,
    EVENT_ENROLLMENT: 12,
    EVENT_LOG: 13,
    FILE: 14,
    GLOBAL_GROUP: 15,
    GROUP: 16,
    LIFE_SAFETY_POINT: 17,
    LIFE_SAFETY_ZONE: 18,
    LOOP: 19,
    MULTI_STATE_INPUT: 20,
    MULTI_STATE_OUTPUT: 21,
    MULTI_STATE_VALUE: 22,
    NOTIFICATION_CLASS: 23,
    PROGRAM: 24,
    PULSE_CONVERTER: 25,
    SCHEDULE: 26,
    TREND_LOG: 27,
    TREND_LOG_MULTIPLE: 28
}

class BACNetClient {
    constructor(config) {
        this.config = config
        this.client = new BACNet()
    }

    /**
     * 根据端口号、IP地址和设备ID生成唯一编号
     * @returns {string}
     */
    static getClientId(config) {
        return `${config.ip}:${config.port}@${config.bacnetId}`
    }

    /**
     * TODO: 检验这部分的逻辑是否正确
     * @param properties
     * @returns {Promise<void>}
     */
    async readProperties(properties = []) {
        let that = this
        properties = Object.values(properties.reduce((result, item) => {
            if (!result[item.type]) {
                result[item.type] = {
                    objectId: { type: item.type, instance: this.config.bacnetId },
                    properties: []
                }
            }
            result[item.type].properties.push({ id: item.propertyId })
            return result
        }, {}))
        return await new Promise((resolve, reject) => {
            that.client.readPropertyMultiple(`${this.config.ip}:${this.config.port}`, properties, (err, value) => {
                if (err) {
                    return reject(err)
                }
                return resolve(value)
            })
        })
    }

    close() {
        this.client.close();
    }
}

class BACNetManager {
    constructor() {
        this.clients = {}
        this.taskMap = {}
    }

    async update() {
        let Protocol = global.db.models.protocol
        let protocols = await Protocol.findAll({
            where: {
                isActive: true,
                protocolType: "BACNet",
                isInterface: false
            }
        })
        // 关闭并删掉之前的client，并停止所有的任务
        for(let clientId in this.clients) {
            this.clients[clientId].close()
            delete this.clients[clientId]
        }
        for(let taskId in this.taskMap) {
            clearInterval(taskId)
            delete this.taskMap[taskId]
        }

        this.clients = protocols.reduce((result, protocol) => {
            let config = {
                ip: protocol.configuration.ipAddress,
                port: protocol.configuration.port,
                bacnetId: parseInt(protocol.configuration.bacnetId)
            }
            let clientId = BACNetClient.getClientId(config)
            if (!result[clientId]) {
                result[clientId] = new BACNetClient(config)
            }
            return result
        }, {})

        this.taskMap = {}
        for(let i = 0; i < protocols.length; i++) {
            let protocol = protocols[i]
            let config = {
                ip: protocol.configuration.ipAddress,
                port: protocol.configuration.port,
                bacnetId: parseInt(protocol.configuration.bacnetId)
            }
            let client = this.clients[BACNetClient.getClientId(config)]
            let interval = protocol.sampleInterval * 1000 // 毫秒表示的轮询间隔
            let mappings = protocol.configuration.mapping
            let taskId = setInterval(this.createTask(client, mappings), interval)
            this.taskMap[taskId] = true
        }
    }

    createTask(client, mappings) {
        return async function () {
            let Models = global.db.models
            if (Models) {
                let TimeSeries = Models.time_series
                let SeriesValue = Models.series_value
                let series = await TimeSeries.findAll({
                    where: {
                        id: {
                            [Op.in]: mappings.map(item => item.seriesId)
                        }
                    }
                })
                try {
                    let result = await client.readProperties(mappings)
                    let data = []
                    // TODO: 处理返回结果
                    if (data.length > 0) {
                        await SeriesValue.bulkCreate(data)
                    }
                }
                catch (err) {
                    console.log(err)
                }
            }
            console.log("Task executed at: ", new Date().toLocaleString())
        }
    }
}

module.exports = {
    BACNetClient,
    BACNetManager
}