<template>
  <div class="info-panel">
      <div class="title">{{$t("label.dashboard.overview.comprehensiveAQI")}}</div>
      <div v-for="aspect in aspects" :key="aspect.name" class="flex align-items-center index-item">
          <i :style="{ color: aspect.color }" :class="aspect.icon"></i>
          <div>
              <div class="label">{{$t(`label.air.${aspect.label}`)}}</div>
              <div class="value" v-if="averageAir">
                  {{ toFixedValue(averageAir[aspect.name].count ? averageAir[aspect.name].value / averageAir[aspect.name].count : 0, series[aspect.name] ? series[aspect.name].precision : 1) }}
                  <small class="unit">{{averageAir[aspect.name].unit}}</small>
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
import {getMultipleSeriesLatestValues, getNodesByModel} from "@/assets/js/api/hierarchy";

export default {
    name: "BuildingInfoPanel",
    computed: {
        averageAir () {
            if (!Object.keys(this.series).length) {
                return null
            }
            let result = this.aspects.reduce((res, aspect) => {
                if (!res[aspect.name]) {
                    res[aspect.name] = { name: aspect.name, unit: this.series[aspect.name].unit ? this.series[aspect.name].unit.name : "", value: 0, count: 0 }
                }
                return res
            }, {})
            for(let instanceId in this.records) {
                let data = this.records[instanceId]
                for(let seriesName in data) {
                    if (result[seriesName]) {
                        let value = parseFloat(data[seriesName].value)
                        if (!isNaN(value)) {
                            result[seriesName].value += value
                            result[seriesName].count ++
                        }
                    }
                }
            }
            return result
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
            getNodesByModel("AQI Sensor").then(result => {
                getMultipleSeriesLatestValues(result.data.map(item => item.instanceId), [
                    "H",
                    "T",
                    "ECO2",
                    "PM25",
                ], null, null, endAt, startAt).then(result => {
                    for(let instanceId in result.data) {
                        result.data[instanceId] = result.data[instanceId].reduce((result, item) => {
                            result[item.name] = item
                            return result
                        }, {})
                    }
                    this.records = result.data
                })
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