
class TimeSeriesRequest {

    constructor(type, instances, series, callback) {
        this.type = type
        this.instances = instances
        this.series = series
        this.callback = callback
        this.caller = caller
    }
}


class TimeSeriesManager {

    requests = []

    constructor() {

    }

    // MEMO: 已知查询Series的数据接口，同一个类型的面板，查询内容和周期是完全一致的

    // 注册请求，由Manager另行按周期汇总发起查询
    register(type, instance, series, callback) {

    }

    // 取消注册，避免资源浪费
    unregister (config) {

    }

    __updateScheduler () {

    }

}