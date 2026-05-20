<template>
    <vgis-card :title="$t('label.dashboard.electricity.componentTrend')">
        <div class="fast-nav">
            {{$t('label.dashboard.electricity.navigation')}}
            <el-radio-group class="m-l-8" v-model="selectedModule" @input="scrollToTarget">
                <el-radio-button v-for="item in modules" :label="item"></el-radio-button>
            </el-radio-group>
        </div>
        <el-table
            height="calc(100% - 72px)"
            class="egt m-t-16"
            :row-class-name="getRowClassName"
            cell-class-name="egt-cell"
            header-row-class-name="egt-header"
            header-cell-class-name="egt-header-cell"
            :data="groupedRecords"
        >
            <el-table-column :label="$t('label.dashboard.electricity.usage')" width="180px">
                <template slot-scope="{ row }">
                    <div :ref="row.name">{{ row.name }}</div>
                </template>
            </el-table-column>
            <el-table-column :label="$t('label.dashboard.electricity.usageCurrMonth')" width="180px">
                <template slot-scope="{ row }">
                    {{ row.currentMonth ? `${parseFloat(row.currentMonth.toFixed(2))} kWh` : "—" }}
                </template>
            </el-table-column>
            <el-table-column :label="$t('label.dashboard.electricity.usageLastMonth')" width="180px">
                <template slot-scope="{ row }">
                    {{ row.lastMonth ? `${parseFloat(row.lastMonth.toFixed(2))} kWh` : "—" }}
                </template>
            </el-table-column>
            <el-table-column :label="$t('dict.terms.mom')" width="120px">
                <template slot-scope="{ row }">
                    <div :class="getPercentage(row.currentMonth, row.lastMonth) > 0 ? 'up' : 'down'">
                        {{getPercentage(row.currentMonth, row.lastMonth) > 0 ? "+" : ""}}{{ getPercentage(row.currentMonth, row.lastMonth) }}%
                    </div>
                </template>
            </el-table-column>
            <el-table-column :label="$t('label.dashboard.electricity.trend')">
                <template slot-scope="{ row }">
                    <v-chart :option="getOption(row.trend)" autoresize style="height: 20px;"></v-chart>
                </template>
            </el-table-column>
        </el-table>
    </vgis-card>
</template>

<script>
import VgisCard from "@/components/Standard/vgis-card.vue";
import {getTableRecords} from "@/assets/js/api/hierarchy";

export default {
    name: "SplitUsage",
    props: {
        year: Number
    },
    components: {VgisCard},
    computed: {
        groupedRecords () {
            let dateMap = Object.values(this.ratioData.reduce((result, item) => {
                let date = new Date(item.Year, item.Month - 1)
                result[new Date(date.format("yyyy-MM-01"))] = new Date(date.format("yyyy-MM-01"))
                return result
            }, {})).sort((i1, i2) => i2 - i1)
            let [ currMonth, lastMonth ] = dateMap.slice(0, 2)
            let records = this.ratioData.reduce((result, item) => {
                let date = new Date(item.Year, item.Month - 1)
                if (!result[item.Module]) {
                    result[item.Module] = {
                        currentMonth: 0,
                        lastMonth: 0,
                        trend: {},
                        children: {}
                    }
                }
                if (!result[item.Module].children[item.SubModule]) {
                    result[item.Module].children[item.SubModule] = {
                        currentMonth: 0,
                        lastMonth: 0,
                        trend: [],
                    }
                }
                if (currMonth && date.format("yyyyMM") === currMonth.format("yyyyMM")) {
                    result[item.Module].currentMonth += item.Value
                    result[item.Module].children[item.SubModule].currentMonth = item.Value
                }
                if (lastMonth && date.format("yyyyMM") === lastMonth.format("yyyyMM")) {
                    result[item.Module].lastMonth += item.Value
                    result[item.Module].children[item.SubModule].lastMonth = item.Value
                }
                result[item.Module].children[item.SubModule].trend.push(item)
                if (!result[item.Module].trend[date.format("yyyy-MM-01")]) {
                    result[item.Module].trend[date.format("yyyy-MM-01")] = 0
                }
                result[item.Module].trend[date.format("yyyy-MM-01")] += item.Value
                return result
            }, {})
            let result = []
            for(let Module in records) {
                result.push({
                    name: Module,
                    type: "Module",
                    currentMonth: records[Module].currentMonth,
                    lastMonth: records[Module].lastMonth,
                    trend: Object.entries(records[Module].trend).map(item => [new Date(item[0]), item[1]])
                })

                for(let SubModule in records[Module].children) {
                    result.push({
                        name: SubModule,
                        type: "SubModule",
                        currentMonth: records[Module].children[SubModule].currentMonth,
                        lastMonth: records[Module].children[SubModule].lastMonth,
                        trend: records[Module].children[SubModule].trend.map(item => [new Date(item.Year, item.Month - 1), item.Value])
                    })
                }
            }
            return result
        }
    },
    data() {
        return {
            modules: [],
            selectedModule: "",
            ratioData: []
        }
    },
    methods: {
        scrollToTarget (value) {
            this.$refs[value].scrollIntoView()
        },
        getOption (records) {
            let minDate = new Date(this.ratioData[0].Year, this.ratioData[0].Month - 1)
            let maxDate = new Date(this.ratioData[this.ratioData.length - 1].Year, this.ratioData[this.ratioData.length - 1].Month - 1)
            return {
                grid: {
                    left: 0,
                    right: 0,
                    top: 0,
                    bottom: 0
                },
                tooltip: {
                    trigger: "axis",
                    formatter (params, data) {
                        return `${params[0].value[0].format("yyyy年MM月")}：${params[0].value[1]}kWh`
                    },
                    position (point) {
                        return [point[0] + 5, "0"]
                    },
                    borderColor: "transparent",
                    backgroundColor: "transparent",
                    padding: 0,
                    textStyle: {
                        color: "#FFFFFF",
                        fontWeight: 600
                    }
                },
                xAxis: {
                    type: "time",
                    axisLabel: {
                        show: false
                    },
                    axisLine: {
                        show: false
                    },
                    axisTick: {
                        show: false
                    }
                },
                yAxis: {
                    type: "value",
                    splitLine: {
                        show: false
                    },
                    axisLabel: {
                        show: false
                    },
                },
                series: {
                    type: "line",
                    data: records,
                    symbolSize: 0,
                    lineStyle: {
                        color: "#02DBFF",
                        width: 3
                    }
                }
            }
        },
        getRowClassName ({ row }) {
            return ["egt-row", { group: row.type === "Module" }]
        },
        getPercentage (record1, record2) {
            if (record1 && record2) {
                if (record1 - record2) {
                    let percent = (record1 - record2) * 100 / record2
                    return parseFloat(percent.toFixed(1))
                }
                return 0
            }
            return 0
        },
        getData() {
            getTableRecords("分项用电数据", [{ name: "Year", value: [this.year - 1, this.year] }]).then(result => {
                this.ratioData = result.data.map(item => {
                    let res = {}
                    for(let key in item.field_values) {
                        res[item.field_values[key].fieldName] = item.field_values[key].value
                    }
                    return res
                }).sort((i1, i2) => new Date(i1.Year, i1.Month - 1) - new Date(i2.Year, i2.Month - 1))
                this.modules = Object.keys(this.ratioData.reduce((result, item) => {
                    result[item.Module] = 1
                    return result
                }, {}))

                this.selectedModule = this.modules[0]
            })
        }
    },
    created() {
        this.getData()
    }
}
</script>

<style lang="scss">
    .fast-nav {
        margin-top: 16px;
        color: #FFF;
        font-family: "HarmonyOS Sans SC";
        font-size: 18px;
        font-style: normal;
        font-weight: 400;
        line-height: normal;

        .el-radio-button:first-child .el-radio-button__inner {
            border-left-color: #003A8C;
        }

        .el-radio-button__inner {
            border-color: #003A8C;
            background: #04215C;
            color: #FFFFFF;
            font-family: "HarmonyOS Sans SC";
        }

        .el-radio-button.is-active .el-radio-button__inner {
            border-radius: 3px 0px 0px 3px;
            background: var(--Primary-5, #40A9FF);
        }
    }

    .egt {
        background: transparent;

        .egt-row {
            background: transparent;
        }

        .egt-row.group {
            background: #0050B3;
        }

        .egt-row:hover .egt-cell {
            background: rgba(255, 255, 255, 0.1) !important;
        }

        .egt-cell {
            padding: 16px;
            color: #FFFFFF;
            background: transparent;
            font-family: "HarmonyOS Sans SC";
            font-size: 14px;
            font-style: normal;
            font-weight: 500;
            line-height: 22px; /* 157.143% */
            border-bottom: 1px solid #595959 !important;
        }

        .egt-header {
            background: transparent;
        }

        .egt-header-cell {
            background: #04215C !important;
            padding: 16px;
            color: #FFFFFF;
            font-family: "HarmonyOS Sans SC";
            font-size: 14px;
            font-style: normal;
            font-weight: 500;
            line-height: 22px; /* 157.143% */
            border-bottom: 1px solid #595959 !important;
        }

    }

    .egt:before {
        content: none;
    }
</style>