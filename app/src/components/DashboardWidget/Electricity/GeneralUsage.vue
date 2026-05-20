<template>
    <vgis-card :title="$t('label.dashboard.electricity.general')">
        <SectionTitle :title="$t('label.dashboard.electricity.annual')" class="m-t-16 m-b-16"></SectionTitle>
        <el-row :gutter="16" style="height: calc((100% - 21px * 2 - 16px * 5) / 3);">
            <el-col :span="9" class="full-h">
                <div class="energy-card">
                    <div>
                        <div class="label">{{$t("label.dashboard.electricity.annualSum", { year })}}</div>
                        <div class="value">
                            {{ currYear || "—" }}
                            <small class="unit">kWh</small>
                        </div>
                    </div>
                </div>
            </el-col>
            <el-col :span="9" class="full-h">
                <div class="energy-card">
                    <div>
                        <div class="label">{{$t("label.dashboard.electricity.annualSum", { year: year - 1 })}}</div>
                        <div class="value">
                            {{ lastYear || "—" }}
                            <small class="unit">kWh</small>
                        </div>
                    </div>
                </div>
            </el-col>
            <el-col :span="6" class="full-h">
                <div class="energy-card">
                    <div>
                        <div class="label">{{$t("dict.terms.yoy")}}</div>
                        <div :class="['value', getPercentage({value: currYear}, {value: lastYear}) > 0 ? 'up' : 'down']">
                            {{getPercentage({value: currYear}, {value: lastYear}) > 0 ? "+" : ""}}{{ getPercentage({value: currYear}, {value: lastYear}) }}%
                        </div>
                    </div>
                </div>
            </el-col>
        </el-row>
        <SectionTitle :title="$t('label.dashboard.electricity.annualComparison')" class="m-t-16 m-b-16"></SectionTitle>
        <el-row :gutter="16" style="height: calc((100% - 21px * 2 - 16px * 5) / 3);">
            <el-col :span="24" class="full-h">
                <div class="energy-card">
                    <div>
                        <div class="label">{{$t("label.dashboard.electricity.monthlySum", { month: currMonth ? currMonth.time.format("yyyy-MM") : year })}}</div>
                        <div class="value">
                            {{ currMonth ? currMonth.value : "—" }}
                            <small class="unit">kWh</small>
                        </div>
                    </div>
                </div>
            </el-col>
        </el-row>
        <el-row :gutter="16" style="height: calc((100% - 21px * 2 - 16px * 5) / 3);" class="m-t-16">
            <el-col :span="12" class="full-h">
                <div class="energy-card">
                    <div style="flex-grow: 1; flex-basis: 0;">
                        <div class="label">{{$t("label.dashboard.electricity.monthlySumPrev", { month: lastMonth ? lastMonth.time.format("yyyy-MM") : "" })}}</div>
                        <div class="value">
                            {{ lastMonth ? lastMonth.value : "—" }}
                            <small class="unit">kWh</small>
                        </div>
                    </div>
                    <div style="flex-grow: 1; flex-basis: 0;">
                        <div class="label">{{$t("dict.terms.mom")}}</div>
                        <div :class="['value', getPercentage(currMonth, lastMonth) > 0 ? 'up' : 'down']">
                            {{getPercentage(currMonth, lastMonth) > 0 ? "+" : ""}}{{ getPercentage(currMonth, lastMonth) }}%
                        </div>
                    </div>
                </div>
            </el-col>
            <el-col :span="12" class="full-h">
                <div class="energy-card">
                    <div style="flex-grow: 1; flex-basis: 0;">
                        <div class="label">{{$t("label.dashboard.electricity.monthlySumPrevYear", { month: currMonthOfLastYear ? currMonthOfLastYear.time.format("yyyy-MM") : "" })}}</div>
                        <div class="value">
                            {{ currMonthOfLastYear ? currMonthOfLastYear.value : "—" }}
                            <small class="unit">kWh</small>
                        </div>
                    </div>
                    <div style="flex-grow: 1; flex-basis: 0;">
                        <div class="label">{{$t("dict.terms.yoy")}}</div>
                        <div :class="['value', getPercentage(currMonth, currMonthOfLastYear) > 0 ? 'up' : 'down']">
                            {{getPercentage(currMonth, currMonthOfLastYear) > 0 ? "+" : ""}}{{ getPercentage(currMonth, currMonthOfLastYear) }}%
                        </div>
                    </div>
                </div>
            </el-col>
        </el-row>
    </vgis-card>
</template>

<script>
import VgisCard from "@/components/Standard/vgis-card.vue";
import ElectricityIcon from "@/assets/images/resources/Electricity.png";
import {getSeriesHistoryValues, getTableRecords} from "@/assets/js/api/hierarchy";
import SectionTitle from "@/components/DashboardWidget/Shared/SectionTitle.vue";

export default {
    name: "GeneralUsage",
    props: {
        year: Number
    },
    components: {SectionTitle, VgisCard},
    computed: {
        currYear () {
            let baseLine = new Date(this.year, new Date().getMonth())
            let records = this.records.values.filter(item => {
                let time = new Date(item.time)
                return time.getFullYear() === this.year && time <= baseLine;
            })
            let sum = records.reduce((s, item) => s + parseFloat(item.value), 0)
            return parseFloat(sum.toFixed(this.records.precision))
        },
        lastYear () {
            let baseLine = new Date(this.year - 1, new Date().getMonth())
            let records = this.records.values.filter(item => {
                let time = new Date(item.time)
                return time.getFullYear() === this.year - 1 && time <= baseLine;
            })
            let sum = records.reduce((s, item) => s + parseFloat(item.value), 0)
            return parseFloat(sum.toFixed(this.records.precision))
        },
        currMonth () {
            let record = this.records.values[this.records.values.length - 1]
            if (!record) {
                return null
            }
            return {
                value: parseFloat(parseFloat(record.value).toFixed(this.records.precision)),
                time: new Date(record.time),
            }
        },
        lastMonth () {
            let record = this.records.values[this.records.values.length - 2]
            if (!record) {
                return null
            }
            return {
                value: parseFloat(parseFloat(record.value).toFixed(this.records.precision)),
                time: new Date(record.time),
            }
        },
        currMonthOfLastYear () {
            let record = this.currMonth
            if (!record) {
                return null
            }
            let time = new Date(record.time)
            time.setFullYear(time.getFullYear() - 1)
            record = this.records.values.find(item => {
                let _time = new Date(item.time)
                return _time.format("yyyyMM") === time.format("yyyyMM")
            })
            if (!record) {
                return null
            }
            return {
                value: parseFloat(parseFloat(record.value).toFixed(this.records.precision)),
                time: new Date(record.time),
            }
        }
    },
    data() {
        return {
            aspects: [{
                icon: ElectricityIcon,
                label: "电",
                name: "MonthlyElectricityUsage",
                target: "/electricity"
            }],
            records: {
                values: []
            }
        }
    },
    methods: {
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
                {name: "Year", value: [this.year - 1, this.year]},
                {name: "Type", value: "电"}
            ]).then(result => {
                this.records = result.data.reduce((res, record) => {
                    let values = record.field_values
                    let data = {}
                    for (let key in values) {
                        let field = values[key]
                        data[field.fieldName] = {
                            precision: field.precision,
                            unit: field.unit,
                            value: field.value
                        }
                    }
                    if (!res[data.Type.value]) {
                        res[data.Type.value] = {
                            value: 0,
                            values: [],
                            precision: data.Value.precision,
                        }
                    }
                    res[data.Type.value].value += data.Value.value
                    res[data.Type.value].values.push({
                        time: new Date(data.Year.value, data.Month.value - 1, 1),
                        value: data.Value.value
                    })
                    return res
                }, {})["电"]
            })
        }
    },
    created() {
        this.getData()
    }
}
</script>

<style scoped>
    .energy-card {
        color: #FFFFFF;
        font-family: "HarmonyOS Sans SC";
        width: calc(100% - 32px);
        height: 100%;
        border-radius: 8px;
        background: linear-gradient(90deg, rgba(25, 48, 80, 0.60) 0%, #004093 51.5%, rgba(25, 48, 80, 0.60) 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0 16px;

        .label {
            text-align: center;
            font-size: 16px;
            font-weight: 400;
            line-height: 24px;
            margin-bottom: 8px;
        }

        .value {
            text-align: center;
            color: #FFF;
            font-family: "HarmonyOS Sans SC";
            font-size: 20px;
            font-weight: 700;

            .unit {
                font-size: 12px;
                font-weight: 400;
            }
        }
    }
</style>