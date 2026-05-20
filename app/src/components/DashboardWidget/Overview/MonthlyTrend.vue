<template>
    <vgis-card :title="$t('label.dashboard.overview.monthlyTrend')">
        <SectionTitle :title="$t('label.energy.electricity')" class="m-t-16"></SectionTitle>
        <v-chart :option="electricityOption" autoresize style="height: calc((100% - 37px * 3) / 3);"></v-chart>
        <SectionTitle :title="`${$t('label.energy.water')} & ${$t('label.energy.gas')}`" class="m-t-16"></SectionTitle>
        <v-chart :option="waterAndGasOption" autoresize style="height: calc((100% - 37px * 3) / 3);"></v-chart>
        <SectionTitle :title="$t('label.energy.hotWater')" class="m-t-16"></SectionTitle>
        <v-chart :option="hotWaterOption" autoresize style="height: calc((100% - 37px * 3) / 3);"></v-chart>
    </vgis-card>
</template>

<script>
import VgisCard from "@/components/Standard/vgis-card.vue";
import SectionTitle from "@/components/DashboardWidget/Shared/SectionTitle.vue";
import {getTableRecords} from "@/assets/js/api/hierarchy";
import {toFixedValue} from "@/utils/Statistics";

export default {
    name: "MonthlyTrend",
    props: {
        year: Number
    },
    components: {
        SectionTitle,
        VgisCard
    },
    computed: {
        electricityOption () {
            let that = this
            let months = []
            for(let i = 0; i < 12; i++) {
                months.push(new Date(this.year, i))
            }
            let records = this.records["电"] ? this.records["电"].values : []
            let data = []
            for(let i = 0; i < records.length; i++) {
                let record = records[i]
                data[new Date(record.time).getMonth()] = parseFloat(record.value)
            }
            return {
                grid: {
                    right: 10,
                    bottom: 20,
                    left: 30,
                    top: 50
                },
                tooltip: {
                    formatter (params) {
                        return `<b>${that.year}-${params.name}</b><br/>${toFixedValue(params.data, 2)} kWh`
                    }
                },
                xAxis: {
                    type: "category",
                    data: months.map(item => item.format("MM")),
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
                    type: "bar",
                    data: data,
                    itemStyle: {
                        color: "#FFC53D"
                    }
                }
            }
        },
        waterAndGasOption () {
            let that = this
            let months = []
            for(let i = 0; i < 12; i++) {
                months.push(new Date(this.year, i))
            }
            let gasData = [], waterData = []
            let records = this.records["天然气"] ? this.records["天然气"].values : []
            for(let i = 0; i < records.length; i++) {
                let record = records[i]
                gasData[new Date(record.time).getMonth()] = parseFloat(record.value)
            }
            records = this.records["冷水"] ? this.records["冷水"].values : []
            for(let i = 0; i < records.length; i++) {
                let record = records[i]
                waterData[new Date(record.time).getMonth()] = parseFloat(record.value)
            }
            return {
                grid: {
                    right: 10,
                    bottom: 20,
                    left: 30,
                    top: 50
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
                        return [`<b>${that.year}-${params[0].name}</b>`].concat(params.map(param => {
                            let unit = param.seriesName === "冷水" ? "t" : "m³"
                            return `<b>${param.seriesName}: </b> ${toFixedValue(param.data, 2)} ${unit}`
                        })).join("</br>")
                    }
                },
                xAxis: {
                    type: "category",
                    data: months.map(item => item.format("MM")),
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
                    name: "m³（t）",
                    type: "value",
                    nameTextStyle: {
                        align: "left",
                        color: "#F5F5F5",
                    },
                    axisLabel: {
                        color: "#F5F5F5",
                        formatter (value) {
                            return value / 1000
                        }
                    },
                    splitLine: {
                        lineStyle: {
                            color: "#0050B3"
                        }
                    }
                },
                series: [{
                    name: this.$t('label.energy.gas'),
                    type: "bar",
                    data: gasData,
                    itemStyle: {
                        color: "#40A9FF"
                    }
                }, {
                    name: this.$t('label.energy.water'),
                    type: "bar",
                    data: waterData,
                    itemStyle: {
                        color: "#FF9C6E"
                    }
                }]
            }
        },
        hotWaterOption () {
            let that = this
            let months = []
            for(let i = 0; i < 12; i++) {
                months.push(new Date(this.year, i))
            }
            let records = this.records["生活热水"] ? this.records["生活热水"].values : []
            let data = []
            for(let i = 0; i < records.length; i++) {
                let record = records[i]
                data[new Date(record.time).getMonth()] = parseFloat(record.value)
            }
            return {
                grid: {
                    right: 10,
                    bottom: 20,
                    left: 30,
                    top: 50
                },
                tooltip: {
                    formatter (params) {
                        return `<b>${that.year}-${params.name}</b><br/>${toFixedValue(params.data, 2)} GJ`
                    }
                },
                xAxis: {
                    type: "category",
                    data: months.map(item => item.format("MM")),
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
                    name: "GJ",
                    type: "value",
                    nameTextStyle: {
                        align: "right",
                        color: "#F5F5F5",
                    },
                    axisLabel: {
                        color: "#F5F5F5"
                    },
                    splitLine: {
                        lineStyle: {
                            color: "#0050B3"
                        }
                    }
                },
                series: {
                    type: "bar",
                    data: data,
                    itemStyle: {
                        color: "#B37FEB"
                    }
                }
            }
        }
    },
    data () {
        return {
            aspects: [{
                name: "电",
                unit: "kWh"
            }, {
                name: "冷水",
                unit: "t"
            }, {
                name: "生活热水",
                unit: "GJ"
            }, {
                name: "天然气",
                unit: "m³"
            }],
            records: {}
        }
    },
    methods: {
        toFixedValue,
        getData () {
            getTableRecords("月度能耗数据", [
                { name: "Year", value: this.year }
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

</style>