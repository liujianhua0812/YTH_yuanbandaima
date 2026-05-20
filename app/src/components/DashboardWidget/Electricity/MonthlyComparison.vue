<template>
    <vgis-card :title="$t('label.dashboard.electricity.monthlyTrend')">
        <el-row :gutter="24" class="m-t-16" style="height: calc(100% - 16px);">
            <el-col :span="12" class="full-h">
                <SectionTitle :title="$t('label.dashboard.electricity.twoYearComparisonByYear')"></SectionTitle>
                <v-chart :option="comparisonOption" autoresize></v-chart>
            </el-col>
            <el-col :span="12" class="full-h">
                <SectionTitle :title="$t('label.dashboard.electricity.slidingComparison')"></SectionTitle>
                <v-chart :option="monthlyTrendOption" autoresize></v-chart>
            </el-col>
        </el-row>
    </vgis-card>
</template>

<script>
import VgisCard from "@/components/Standard/vgis-card.vue";
import {getSeriesHistoryValues, getTableRecords} from "@/assets/js/api/hierarchy";
import SectionTitle from "@/components/DashboardWidget/Shared/SectionTitle.vue";
import {toFixedValue} from "@/utils/Statistics";

export default {
    name: "MonthlyComparison",
    props: {
        year: Number
    },
    components: {SectionTitle, VgisCard},
    computed: {
        comparisonOption () {
            let that = this
            let months = []
            for(let i = 0; i < 12; i++) {
                months.push(i + 1)
            }
            let records = this.records.values || []
            let lastYear = []
            let thisYear = []
            for(let i = 0; i < records.length; i++) {
                let record = records[i]
                let value = parseFloat(record.value)
                let date = new Date(record.time)
                if (date.getFullYear() === this.year) {
                    thisYear[date.getMonth()] = value
                }
                if (date.getFullYear() === this.year - 1) {
                    lastYear[date.getMonth()] = value
                }
            }
            return {
                color: ["#40A9FF", "#FF9C6E"],
                grid: {
                    left: 40,
                    right: 10,
                    bottom: 50
                },
                legend: {
                    top: 15,
                    icon: "rect",
                    itemWidth: 12,
                    itemHeight: 12,
                    textStyle: {
                        color: "#FFFFFF",
                        fontSize: 12
                    }
                },
                tooltip: {
                    trigger: "axis",
                    formatter (params) {
                        if (params.length === 0) {
                            return ""
                        }
                        return params.map(param => {
                            return `<b>${param.seriesName}.${params[0].name.padStart(2, "0")}: </b> ${toFixedValue(param.data, 2)} kWh`
                        }).join("</br>")
                    }
                },
                xAxis: {
                    type: "category",
                    data: months,
                    axisLine: {
                        color: "#8C8C8C"
                    },
                    axisTick: {
                        length: 4,
                        lineStyle: {
                            color: "#8C8C8C",
                            width: 1
                        }
                    },
                    axisLabel: {
                        color: "#F5F5F5"
                    }
                },
                yAxis: {
                    name: "10^4kWh",
                    type: "value",
                    nameTextStyle: {
                        align: "center",
                        color: "#F5F5F5",
                    },
                    axisLabel: {
                        color: "#F5F5F5",
                        formatter (value) {
                            return value / 10000
                        }
                    },
                    splitLine: {
                        lineStyle: {
                            color: "#0050B3"
                        }
                    }
                },
                series: [{
                    name: this.year,
                    type: "bar",
                    data: thisYear
                }, {
                    name: this.year - 1,
                    type: "bar",
                    data: lastYear
                }]
            }
        },
        monthlyTrendOption () {
            let months = []
            for(let i = 0; i < 12; i++) {
                months.push(`${new Date(this.year - 1, i + 1).format("yy.MM")}-${new Date(this.year, i).format("yy.MM")}`)
            }
            let records = this.records.values || []
            let lastYear = []
            let thisYear = []
            let dateMap = records.reduce((result, item) => {
                result[new Date(item.time).format("yyyy-MM")] = parseFloat(item.value)
                return result
            }, {})
            let data = []
            for(let i = 0; i < 12; i++) {
                data[i] = 0
                for(let j = 0; j < 12; j++) {
                    let date = new Date(this.year, i - j)
                    if (dateMap[date.format("yyyy-MM")]) {
                        data[i] += dateMap[date.format("yyyy-MM")]
                    }
                }
            }
            return {
                grid: {
                    left: 40,
                    right: 10,
                    bottom: 90
                },
                legend: {
                    top: 15,
                    icon: "rect",
                    itemWidth: 12,
                    itemHeight: 12,
                    textStyle: {
                        color: "#FFFFFF",
                        fontSize: 12
                    }
                },
                tooltip: {
                    show: true,
                    trigger: "axis",
                    formatter ([params]) {
                        return `<b>${params.name}: </b>${toFixedValue(params.data, 2)} kWh`
                    }
                },
                xAxis: {
                    type: "category",
                    data: months,
                    axisLine: {
                        color: "#8C8C8C"
                    },
                    axisTick: {
                        length: 4,
                        lineStyle: {
                            color: "#8C8C8C",
                            width: 1
                        }
                    },
                    axisLabel: {
                        color: "#F5F5F5",
                        rotate: 45
                    }
                },
                yAxis: {
                    name: "10^4kWh",
                    type: "value",
                    nameTextStyle: {
                        align: "center",
                        color: "#F5F5F5",
                    },
                    axisLabel: {
                        color: "#F5F5F5",
                        formatter (value) {
                            return value / 10000
                        }
                    },
                    splitLine: {
                        lineStyle: {
                            color: "#0050B3"
                        }
                    }
                },
                series: {
                    type: "line",
                    data: data,
                    symbolSize: 0,
                    lineStyle: {
                        color: "#FFC935",
                        width: 3
                    },
                    areaStyle: {
                        color: "#FFC935",
                        opacity: 0.3
                    }
                }
            }
        }
    },
    data() {
        return {
            year: 2024,
            records: {}
        }
    },
    methods: {
        getData() {
            getTableRecords("月度能耗数据", [
                { name: "Year", value: [this.year - 1, this.year] },
                { name: "Type", value: "电" }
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
                this.records = records["电"]
            })
            // getSeriesHistoryValues("Building", [
            //     "MonthlyElectricityUsage"
            // ], {
            //     startAt: new Date(this.year - 1, 0, 1),
            //     endAt: new Date(this.year, 12, 31),
            //     aggregation: "month"
            // }).then(result => {
            //     this.records = result.data.MonthlyElectricityUsage
            // })
        }
    },
    created() {
        this.getData()
    }
}
</script>

<style scoped>

</style>