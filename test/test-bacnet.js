const BACNet = require('node-bacnet');

const client = new BACNet({
    port: 47809,                          // Use BAC1 as communication port
    interface: '192.168.0.103',          // Listen on a specific interface
    broadcastAddress: '192.168.0.255',  // Use the subnet broadcast address
    apduTimeout: 6000                     // Wait twice as long for response
});

client.on('error', (err) => {
    console.log('Error occurred: ', err);
    client.close();
});

// client.on('iAm', (msg) => {
//     console.log(
//         'address: ', msg.header.sender.address,
//         ' - deviceId: ', msg.payload.deviceId,
//         ' - maxApdu: ', msg.payload.maxApdu,
//         ' - segmentation: ', msg.payload.segmentation,
//         ' - vendorId: ', msg.payload.vendorId
//     );
// });
//
// client.whoIs("192.168.0.103")

// const DEVICE_ID = 2
// const SINGLE_AV_OBJECT = {
//     type: BACNet.enum.ObjectType.ANALOG_VALUE,
//     instance: DEVICE_ID
// }
// const PROPERTY_ID = 2

function readProperty (objectId, propertyId) {
    return new Promise((resolve, reject) => {
        client.readProperty("192.168.0.103", { instance: objectId, type: BACNet.enum.ObjectType.ANALOG_INPUT }, propertyId, (err, value) => {
            if (err) {
                return reject(err)
            }
            resolve(value)
        })
    })
}

async function execute () {
    // setInterval(async function () {
        try {
            let result = await readProperty(0, 77)
            console.log("objectId: ", 0, ", Result: ", result.values.map(item => item.value))
        }
        catch(err) {
            console.log(err)
        }
    // }, 1000)
}

execute()