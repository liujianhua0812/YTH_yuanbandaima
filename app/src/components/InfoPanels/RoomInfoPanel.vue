<template>
  <div class="info-panel" style="width: 500px;">
    <div class="title">{{getLabel(poi)}}</div>
      <SectionTitle :title="$t('label.dashboard.air.environment')" class="m-t-10"></SectionTitle>
      <el-row :gutter="12">
          <el-col :span="8" v-for="item in envData">
              <div class="series-item">
                  <div class="label">{{$t(`label.vav.${aspectMap[item.name]}`)}}</div>
                  <div class="value" v-if="records[item.name] && records[item.name].value !== null">
                      {{ toFixedValue(records[item.name].value, item.precision || 2) }}
                      <small class="unit">{{item.unit ? item.unit.name : ""}}</small>
                  </div>
                  <div class="value" v-else>—</div>
              </div>
          </el-col>
      </el-row>
      <SectionTitle :title="$t('label.dashboard.air.vav')" class="m-t-10"></SectionTitle>
      <el-row :gutter="12">
          <el-col :span="8" v-for="item in vavData">
              <div class="series-item">
                  <div class="label">{{$t(`label.vav.${aspectMap[item.name]}`)}}</div>
                  <div class="value" v-if="records[item.name] && records[item.name].value !== null">
                      {{ toFixedValue(records[item.name].value, item.precision || 2) }}
                      <small class="unit">{{item.unit ? item.unit.name : ""}}</small>
                  </div>
                  <div class="value" v-else>—</div>
              </div>
          </el-col>
      </el-row>
      <SectionTitle :title="$t('label.dashboard.air.floor')" class="m-t-10"></SectionTitle>
      <el-row :gutter="12">
          <el-col :span="8" v-for="item in floorData">
              <div class="series-item">
                  <div class="label">{{$t(`label.vav.${aspectMap[item.name]}`)}}</div>
                  <div class="value" v-if="records[item.name] && records[item.name].value !== null">
                      {{ toFixedValue(records[item.name].value, item.precision || 2) }}
                      <small class="unit">{{item.unit ? item.unit.name : ""}}</small>
                  </div>
                  <div class="value" v-else>—</div>
              </div>
          </el-col>
      </el-row>
  </div>
</template>

<script>
import SectionTitle from "@/components/DashboardWidget/Shared/SectionTitle.vue";
import {getTimeSeriesList} from "@/assets/js/api/model-series";
import {getSeriesLatestValues} from "@/assets/js/api/hierarchy";
import {toFixedValue} from "@/utils/Statistics";
import {getLabel} from "@/utils";

export default {
    name: "RoomInfoPanel",
    props: {
        poi: Object
    },
    components: {
        SectionTitle
    },
    watch: {
        poi: {
            handler () {
              this.getData()
            },
            deep: true
        }
    },
    computed: {
        aspectMap () {
            return this.aspects.reduce((result, item) => {
                result[item.name] = item.label
                return result
            }, {})
        },
        envData () {
            return this.series.filter(item => item.labels.find(label => label.name === "环境"))
        },
        vavData () {
            return this.series.filter(item => item.labels.find(label => label.name === "VAV"))
        },
        floorData () {
            return this.series.filter(item => item.labels.find(label => label.name === "地台"))
        },
    },
    data () {
        return {
            aspects: [{
               name: "设定温度",
               label: "envTemperature"
            }, {
                name: "环境温度",
                label: "setTemperature"
            }, {
                name: "地台风速",
                label: "airSpeed"
            }, {
                name: "风量",
                label: "airflow"
            }, {
                name: "阀门开度",
                label: "openness"
            }],
            series: [],
            records: [],
            interval: 30
        }
    },
    methods: {
        toFixedValue,
        getLabel,
        getSeries () {
            getTimeSeriesList("Room").then(result => {
                this.series = result.data
            })
        },
        getData () {
            let endAt = new Date(), startAt = new Date(endAt.getTime())
            startAt.setHours(startAt.getHours() - 2)
            getSeriesLatestValues(this.poi.tag, aspects.map(item => item.name), null, null, endAt, startAt).then(result => {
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

.series-item {

    .label {
        color: #FFFFFF;
        font-size: 14px;
        font-weight: normal;
        margin-top: 12px;
    }

    .value {
        font-size: 20px;
        font-weight: bold;

        .unit {
            font-size: 14px;
        }
    }
}
</style>