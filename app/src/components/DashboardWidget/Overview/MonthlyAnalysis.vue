<template>
    <vgis-card :title="$t('label.dashboard.overview.monthlyComparison')">
        <div class="info-card m-t-16" v-for="item in aspects" style="height: calc((100% - 64px - 140px) / 4)">
            <el-image fit="contain" class="icon" :src="item.icon"></el-image>
            <div class="info-column">
                <div class="label">{{ $t(`label.energy.${item.label}`) }}</div>
                <div class="value" v-if="getLatestValue(item.name)">
                    {{ toFixedValue(getLatestValue(item.name).value, getLatestValue(item.name).precision || 2) }}
                    <small class="unit">{{ item.unit }}</small>
                </div>
                <div class="value" v-else>
                    —
                </div>
            </div>
            <div class="info-column">
                <div class="label">{{$t("label.dashboard.overview.lastMonth")}}</div>
                <div class="value" v-if="getPenultimateValue(item.name)">
                    {{ toFixedValue(getPenultimateValue(item.name).value, getPenultimateValue(item.name).precision || 2) }}
                    <small class="unit">{{ item.unit }}</small>
                </div>
                <div class="value" v-else>
                    —
                </div>
            </div>
            <div class="info-column">
                <div class="label">{{$t("dict.terms.mom")}}</div>
                <div :class="['value', getPercentage(getLatestValue(item.name), getPenultimateValue(item.name)) > 0 ? 'up' : 'down']">
                    {{getPercentage(getLatestValue(item.name), getPenultimateValue(item.name)) > 0 ? "+" : ""}}{{ getPercentage(getLatestValue(item.name), getPenultimateValue(item.name)) }}%
                </div>
            </div>
        </div>
    </vgis-card>
</template>

<script>
import VgisCard from "@/components/Standard/vgis-card.vue";
import SectionTitle from "@/components/DashboardWidget/Shared/SectionTitle.vue";
import {getTableRecords} from "@/assets/js/api/hierarchy";
import ElectricityIcon from "@/assets/images/resources/Large/Electricity.png";
import WaterIcon from "@/assets/images/resources/Large/Water.png";
import HotWaterIcon from "@/assets/images/resources/Large/HotWater.png";
import GasIcon from "@/assets/images/resources/Large/Gas.png";
import {toFixedValue} from "@/utils/Statistics";

export default {
    name: "MonthlyAnalysis",
    props: {
        year: Number
    },
    components: {SectionTitle, VgisCard},
    data() {
        return {
            aspects: [{
                icon: ElectricityIcon,
                name: "电",
                label: "electricity",
                unit: "kWh"
            }, {
                icon: WaterIcon,
                name: "冷水",
                label: "water",
                unit: "t"
            }, {
                icon: HotWaterIcon,
                name: "生活热水",
                label: "hotWater",
                unit: "GJ"
            }, {
                icon: GasIcon,
                name: "天然气",
                label: "gas",
                unit: "m³"
            }],
            records: {},
            ratioData: []
        }
    },
    methods: {
        toFixedValue,
        getLatestValue (series) {
            if (!this.records[series] || !this.records[series].values) {
                return null
            }
            return this.records[series].values[this.records[series].values.length - 1]
        },
        getPenultimateValue (series) {
            if (!this.records[series] || !this.records[series].values) {
                return null
            }
            return this.records[series].values[this.records[series].values.length - 2]
        },
        getPercentage (record1, record2) {
            if (record1 && record2) {
                if (record1.value - record2.value) {
                    let percent = (record1.value - record2.value) * 100 / record2.value
                    return parseFloat(percent.toFixed(1))
                }
                return 0
            }
            return 0
        },
        getData() {
            getTableRecords("月度能耗数据", [
                { name: "Year", value: [this.year - 1, this.year] }
            ]).then(result => {
                let records = result.data.reduce((res, record) => {
                    let values = record.field_values
                    let data = {}
                    for(let key in values) {
                        let field = values[key]
                        data[field.fieldName] = {
                            precision: field.precision,
                            unit: field.unit,
                            value: field.value
                        }
                    }
                    if (!res[data.Type.value]) {
                        res[data.Type.value] = {
                            values: [],
                            precision: data.Value.precision,
                        }
                    }
                    res[data.Type.value].values.push({ time: new Date(data.Year.value, data.Month.value - 1, 1), value: data.Value.value })
                    return res
                }, {})
                for(let key in records) {
                    records[key].values = records[key].values.filter(item => item.time <= new Date()).sort((i1, i2) => {
                        return i1.time - i2.time
                    })
                }
                this.records = records
            })
        }
    },
    created() {
        this.getData()
    }
}
</script>

<style scoped>
    .info-card {
        border-radius: 8px;
        background: linear-gradient(90deg, rgba(25, 48, 80, 0.60) 0%, #004093 51.5%, rgba(25, 48, 80, 0.60) 100%);
        display: flex;
        align-items: center;
        padding: 16px;
        margin-top: 16px;

        .icon {
            width: 60px;
            height: 60px;
            margin-right: 16px;
            flex-shrink: 0;
        }

        .info-column {
            flex-grow: 1;
            flex-basis: 0;

            .label {
                color: #C7C7C7;
                font-family: "HarmonyOS Sans SC";
                font-size: 16px;
                font-style: normal;
                font-weight: 400;
                line-height: normal;
                margin-bottom: 10px;
            }

            .value {
                color: #FFF;
                font-family: "HarmonyOS Sans SC";
                font-size: 18px;
                font-style: normal;
                font-weight: 700;
                line-height: normal;

                .unit {
                    font-size: 16px;
                    font-weight: 400;
                }
            }
        }
    }
</style>