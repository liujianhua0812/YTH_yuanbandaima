<template>
    <vgis-card :title="$t('label.dashboard.overview.annual')">
        <el-row :gutter="16">
            <el-col :span="12" v-for="item in aspects">
                <div class="info-card m-t-16">
                    <el-image fit="contain" class="icon" :src="item.icon"></el-image>
                    <div>
                        <div class="label">{{ $t(`label.energy.${item.label}`) }}</div>
                        <div class="value" v-if="records[item.name]">
                            {{ toFixedValue(records[item.name].value, records[item.name].precision || 2) }}
                            <small class="unit">{{ item.unit }}</small>
                        </div>
                        <div class="value" v-else>
                            —
                        </div>
                    </div>
                </div>
            </el-col>
        </el-row>
    </vgis-card>
</template>

<script>
import VgisCard from "@/components/Standard/vgis-card.vue";
import {getTableRecords} from "@/assets/js/api/hierarchy";
import ElectricityIcon from "@/assets/images/resources/Electricity.png"
import WaterIcon from "@/assets/images/resources/Water.png"
import GasIcon from "@/assets/images/resources/Gas.png"
import HotWaterIcon from "@/assets/images/resources/HotWater.png"
import {toFixedValue} from "@/utils/Statistics";

export default {
    name: "AnnualConsumption",
    props: {
        year: Number
    },
    components: {VgisCard},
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
            records: {}
        }
    },
    methods: {
        toFixedValue,
        getData() {
            getTableRecords("月度能耗数据", [
                { name: "Year", value: this.year }
            ]).then(result => {
                this.records = result.data.reduce((res, record) => {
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
                            value: 0,
                            precision: data.Value.precision,
                        }
                    }
                    res[data.Type.value].value += data.Value.value
                    return res
                }, {})
            })
        }
    },
    created() {
        this.getData()
    }
}
</script>

<style lang="scss" scoped>

.info-card.highlighted {
  background: linear-gradient(90deg, rgba(25, 48, 80, 0.60) 0%, #0083EE 51.5%, rgba(25, 48, 80, 0.60) 100%);
}

.info-card {
  display: flex;
  align-items: center;
  border-radius: 8px;
  background: linear-gradient(90deg, rgba(25, 48, 80, 0.60) 0%, #004093 51.5%, rgba(25, 48, 80, 0.60) 100%);
  padding: 12px;

  .icon {
    width: 48px;
    height: 48px;
    margin-right: 8px;
  }

  .label {
    color: #C7C7C7;
    font-family: "HarmonyOS Sans SC";
    font-size: 16px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
    margin-bottom: 4px;
  }

  .value {
    color: #FFF;
    font-family: "HarmonyOS Sans SC";
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;

    .unit {
      font-weight: 400;
    }
  }
}
</style>