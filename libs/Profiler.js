
module.exports = class Profiler {
    constructor() {}

    measure (label) {
        if (!this.startAt) {
            this.startAt = new Date()
        }
        console.log(`${label}: ${new Date() - this.startAt}`)
        this.startAt = new Date()
    }
}