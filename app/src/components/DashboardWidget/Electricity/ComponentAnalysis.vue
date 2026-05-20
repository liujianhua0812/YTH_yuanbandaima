<template>
    <vgis-card :title="$t('label.dashboard.electricity.component')">
        <v-chart :option="ratioOption" autoresize></v-chart>
    </vgis-card>
</template>

<script>
import VgisCard from "@/components/Standard/vgis-card.vue";
import {getTableRecords} from "@/assets/js/api/hierarchy";

export default {
    name: "ComponentAnalysis",
    props: {
        year: Number
    },
    components: {VgisCard},
    computed: {
        ratioData () {
            return Object.entries(this.rawData.reduce((result, item) => {
                if (!result[item.Module]) {
                    result[item.Module] = item.Value
                }
                else {
                    result[item.Module] += item.Value
                }
                return result
            }, {})).map(item => ({ name: item[0], value: item[1].toFixed(1) }))
        },
        subData () {

        },
        ratioOption () {
            return {
                color: [
                    "#1890FF",
                    "#FAAD14",
                    "#FA541C",
                    "#FA8C16",
                    "#A0D911",
                    "#11B2BA",
                    "#9254DE",
                    "#EB2F96",
                    "#85A5FF",
                ],
                legend: {
                    show: true,
                    orient: "vertical",
                    right: 20,
                    top: "center",
                    icon: "rect",
                    itemWidth: 12,
                    itemHeight: 12,
                    itemGap: 16,
                    textStyle: {
                        color: "#FFFFFF"
                    }
                },
                series: {
                    type: "pie",
                    data: this.ratioData,
                    center: ["40%", "50%"],
                    radius: ["50%", "75%"],
                    label: {
                        position: "center",
                        show: false,
                        textStyle: {
                            color: "#FFFFFF"
                        },
                        formatter (item) {
                            return `{name|${item.name}}\n{value|${item.value}kWh}\n{percent|${item.percent}%}`
                        },
                        rich: {
                            name: {
                                color: "#FFFFFF",
                                fontSize: 18,
                                fontWeight: 600
                            },
                            value: {
                                color: "#FFFFFF",
                                fontSize: 16,
                                padding: [15, 0, 0, 0]
                            },
                            percent: {
                                color: "#FFFFFF",
                                fontSize: 14,
                                padding: [5, 0, 0, 0]
                            }
                        }
                    },
                    emphasis: {
                        label: {
                            show: true
                        }
                    }
                }
            }
        }
    },
    data () {
        return {
            rawData: []
        }
    },
    methods: {
        getData() {
            getTableRecords("分项用电数据", [{ name: "Year", value: [this.year - 1, this.year] }]).then(result => {
                this.rawData = result.data.map(item => {
                    let res = {}
                    for(let key in item.field_values) {
                        res[item.field_values[key].fieldName] = item.field_values[key].value
                    }
                    return res
                }).sort((i1, i2) => new Date(i1.Year, i1.Month - 1) - new Date(i2.Year, i2.Month - 1))
            })
        }
    },
    created () {
        this.getData()
    }
}
</script>

<style scoped>

</style>