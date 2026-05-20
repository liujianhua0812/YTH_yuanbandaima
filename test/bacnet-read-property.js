
const BACNet = require('node-bacnet');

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
const DIVIDER = "======================================"
const PORT = 47808
const IP = "192.168.251.10"
const BROADCAST = "192.168.251.255"
const TIMEOUT = 6000
const DEVICE_ID = 8504

// 测试单一AV属性的读取，使用1层大堂的二氧化碳点位作为用例
const SINGLE_AV_OBJECT = {
    type: BACNetObjectType.ANALOG_VALUE,
    instance: DEVICE_ID
}
const PROPERTY_ID_CO2 = 2

// 测试单一AI属性的读取，使用1层大堂的二氧化碳监运行状态指示点位作为用例
const SINGLE_AI_OBJECT = {
    type: BACNetObjectType.ANALOG_INPUT,
    instance: DEVICE_ID
}
const PROPERTY_ID_CO2_FLAG = 2

// 测试多属性的读取
const MULTIPLE_PROPERTIES = [
    {
        objectId: {
            type: BACNetObjectType.ANALOG_INPUT,
            instance: DEVICE_ID
        },
        properties: [
            { id: 1 }, // PM2.5监测状态指示
            { id: 2 }, // CO2监测状态指示
            { id: 3 }, // TVOC监测状态指示
            { id: 4 }, // 温度监测状态指示
            { id: 5 }, // 湿度监测状态指示
            { id: 6 }, // 设备总体运行状态指示
        ]
    },
    {
        objectId: {
            type: BACNetObjectType.ANALOG_VALUE,
            instance: DEVICE_ID
        },
        properties: [
            { id: 1 }, // PM2.5监测值
            { id: 2 }, // CO2监测值
            { id: 3 }, // TVOC监测值
            { id: 4 }, // 温度监测值
            { id: 5 }, // 湿度监测值
        ]
    }
]

const client = new BACNet()

// const client = new bacnet({
//     port: PORT,                          // Use BAC1 as communication port
//     interface: IP,          // Listen on a specific interface
//     broadcastAddress: BROADCAST,  // Use the subnet broadcast address
//     apduTimeout: TIMEOUT                     // Wait twice as long for response
// });

client.readProperty(IP, SINGLE_AV_OBJECT, PROPERTY_ID_CO2, (err, value) => {
    console.log(DIVIDER)
    console.log("【测试用例】1层大堂单点位数据读入（二氧化碳含量，数据类型AV）")
    if (err) {
        console.log(err)
    }
    console.log(`【读取成功】1层大堂的二氧化碳含量为${value}ppm`)
    console.log(DIVIDER)
})

client.readProperty(IP, SINGLE_AV_OBJECT, PROPERTY_ID_CO2_FLAG, (err, value) => {
    console.log(DIVIDER)
    console.log("【测试用例】1层大堂单点位数据读入（二氧化碳监测状态，数据类型AI）")
    if (err) {
        console.log(err)
    }
    let status = {
        0: "运行正常",
        1: "故障"
    }
    console.log(`【读取成功】1层大堂的二氧化碳监测点位${status[value]}，指示器示数为${value}`)
    console.log(DIVIDER)
})

client.readPropertyMultiple(IP, MULTIPLE_PROPERTIES, (err, value) => {
    console.log(DIVIDER)
    console.log("【测试用例】1层大堂多点位数据读入（全部数据）")
    if (err) {
        console.log(err)
    }
    let status = {
        0: "运行正常",
        1: "故障"
    }
    console.log(`【读取成功】1层大堂的空气质量监测数据如下所示`)
    console.log(value)
    console.log(DIVIDER)
})

client.close();