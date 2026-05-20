<template>
  <div class="full-h">
      <vgis-card style="height: calc(50% - 12px)" class="m-b-24" no-header>
          <SectionTitle class="m-t-16 m-b-8" :title="$t('label.dashboard.overview.comprehensiveAQI')"></SectionTitle>
          <div class="flex align-items-center justify-content-between" style="height: calc(100% - 45px);">
              <div v-for="item in aspects" class="air-card" style="height: calc(100% - 24px)">
                  <div>
                      <div>
                          <div class="label">
                              <i :style="{ color: item.color }" :class="item.icon"></i>
                              {{$t(`label.air.${item.label}`)}}
                          </div>
                      </div>
                      <div>
                          <div class="value" v-if="averageAir">
                              {{ toFixedValue(averageAir[item.name].count ? averageAir[item.name].value / averageAir[item.name].count : 0, series[item.name] ? series[item.name].precision : 1) }}
                              <small class="unit">{{averageAir[item.name].unit}}</small>
                          </div>
                          <div class="value" v-else>
                              —
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </vgis-card>
      <vgis-card style="height: calc(50% - 12px)" no-header>
          <SectionTitle class="m-t-16 m-b-8" :title="$t('label.dashboard.overview.lobbyAirQuality')"></SectionTitle>
          <div class="flex align-items-center justify-content-between" style="height: calc(100% - 45px);">
              <div v-for="item in aspects" class="air-card" style="height: calc(100% - 24px)">
                  <div>
                      <div>
                          <div class="label">
                              <i :style="{ color: item.color }" :class="item.icon"></i>
                              {{$t(`label.air.${item.label}`)}}
                          </div>
                      </div>
                      <div>
                          <div class="value" v-if="fistFloorHall">
                              {{ toFixedValue(fistFloorHall[item.name].value, series[item.name] ? series[item.name].precision : 1) }}
                              <small class="unit">{{fistFloorHall[item.name].unit}}</small>
                          </div>
                          <div class="value" v-else>
                              —
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </vgis-card>
  </div>
</template>

<script>
import VgisCard from "@/components/Standard/vgis-card.vue";
import {getMultipleSeriesLatestValues, getNodesByModel} from "@/assets/js/api/hierarchy";
import SectionTitle from "@/components/DashboardWidget/Shared/SectionTitle.vue";
import {getModelInstanceList} from "@/assets/js/api/model-instance";
import {getTimeSeriesList} from "@/assets/js/api/model-series";
import {toFixedValue} from "@/utils/Statistics";

export default {
    name: "GeneralAirQuality",
    components: {
        SectionTitle,
        VgisCard
    },
    computed: {
        fistFloorHall () {
            return this.records["6#-VOC2.F1Lobby"]
        },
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
  .air-card {
      flex-grow: 1;
      border-radius: 8px;
      border: 1px solid #49A7FF;
      background: radial-gradient(60.16% 60.16% at 50% 50%, #005ED8 0%, #183050 100%);
      margin-right: 17px;
      text-align: center;
      padding: 8px;
      display: flex;
      align-items: center;
      justify-content: center;

      .label {
          color: #FFF;
          font-family: "HarmonyOS Sans SC";
          font-size: 18px;
          font-style: normal;
          font-weight: 400;
          line-height: 20px;
          margin-bottom: 8px;
      }

      .value {
          color: #FFF;
          text-align: center;
          font-family: "HarmonyOS Sans SC";
          font-size: 22px;
          font-style: normal;
          font-weight: 700;
          line-height: normal;

          .unit {
              font-size: 16px;
              font-weight: 400;
          }
      }
  }

  .air-card:last-child {
      margin-right: 0;
  }
</style>