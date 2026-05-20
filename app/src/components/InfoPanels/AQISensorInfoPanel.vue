<template>
    <div class="info-panel">
        <div class="title">{{$t('label.dashboard.air.aqi', { location: getLabel(poi) })}}</div>
        <div v-for="aspect in aspects" :key="aspect.name" class="flex align-items-center index-item">
            <i :style="{ color: aspect.color }" :class="aspect.icon"></i>
            <div>
                <div class="label">{{$t(`label.air.${aspect.label}`)}}</div>
                <div class="value" v-if="records[aspect.name] && records[aspect.name].value">
                    {{ toFixedValue(records[aspect.name].value, series[aspect.name] ? series[aspect.name].precision : 1) }}
                    <small class="unit">{{records[aspect.name].unit}}</small>
                </div>
                <div class="value" v-else>
                    —
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import {toFixedValue} from "@/utils/Statistics";
import {getTimeSeriesList} from "@/assets/js/api/model-series";
import {getSeriesLatestValues} from "@/assets/js/api/hierarchy";
import {getLabel} from "@/utils";

export default {
    name: "AQISensorInfoPanel",
    props: {
        poi: Object,
    },
    watch: {
        poi: {
            handler () {
                this.getData()
            },
            deep: true
        }
    },
    data () {
        return {
            aspects: [{
                color: "#FF9B9B",
                icon: "iconfont icon-temperature",
                label: "temperature",
                name: "T"
            }, {
                color: "#1890FF",
                icon: "iconfont icon-humidity",
                label: "humidity",
                name: "H"
            }, {
                color: "#A0D911",
                icon: "iconfont icon-CO2-concentration",
                label: "CO2",
                name: "ECO2"
            }, {
                color: "#C87500",
                icon: "iconfont icon-PM25-concentration",
                label: "PM25",
                name: "PM25"
            }],
            series: {},
            records: {},
            interval: 30
        }
    },
    methods: {
        toFixedValue,
        getLabel,
        getSeries () {
            getTimeSeriesList("AQI Sensor").then(result => {
                this.series = result.data.reduce((result, item) => {
                    result[item.name] = item
                    return result
                }, {})
            })
        },
        getData () {
            let endAt = new Date(), startAt = new Date(endAt.getTime())
            startAt.setHours(startAt.getHours() - 2)
            getSeriesLatestValues(encodeURIComponent(this.poi.tag), [
                "H",
                "T",
                "ECO2",
                "PM25",
            ], null, null, endAt, startAt).then(result => {
                this.records = result.data.reduce((res, item) => {
                    res[item.name] = item
                    return res
                }, {})
            })
        },
        setLoop () {
            this.loopId = setInterval(this.getData, this.interval * 1000)
        },
        removeLoop () {
            clearInterval(this.loopId)
        }
    },
    created() {
        this.getSeries()
        this.getData()
        this.setLoop()
    },
    beforeDestroy() {
        this.removeLoop()
    }
}
</script>

<style scoped>
.title {
    color: #FFFFFF;
    font-size: 18px;
    font-weight: bold;
}

.index-item {
    margin-top: 12px;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 3px;

    i {
        font-size: 48px;
        border-radius: 5px;
        padding: 5px;
        margin-right: 8px;
    }

    .label {
        color: #FFFFFF;
        font-size: 16px;
        margin-right: 8px;
    }

    .value {
        color: #FFFFFF;
        font-size: 16px;
    }
}
</style>