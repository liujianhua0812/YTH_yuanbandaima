
let EWSEmailManager = require('../libs/EWSEmailManager')
let executor = require('../controllers/report').create

module.exports = {
    handler: async () => {
        console.log(`Start Fetching Daily Report at [${new Date()}]`)
        let manager = new EWSEmailManager(global.config.ews.production)
        let reports = await manager.fetch_allocation_report_list(10)
        for(let i = 0; i < reports.length; i++) {
            let data = await manager.fetch_allocation_report(reports[i])
            console.log(`Start Update Daily Report of ${data.date.format('yyyy-MM-dd')}`)
            if (data) {
                try {
                    await executor({
                        request: {
                            body: {
                                date: data.date
                            },
                            files: {
                                report: data.report
                            }
                        }
                    })
                    console.log(`Finish Update Daily Report of ${data.date.format('yyyy-MM-dd')}`)
                }
                catch(err) {
                    console.log(`Failed to Update Daily Report of ${data.date.format('yyyy-MM-dd')}`)
                    console.log(err)
                }
            }
            else {
                console.log(`No Daily Report for ${data.date.format('yyyy-MM-dd')}`)
            }
        }
        console.log(`Finish Fetching Daily Report at [${new Date()}]`)
    },
    timer: '0 0 */2 * * *'
}
