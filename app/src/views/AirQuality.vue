<template>
    <div class="full">
        <vue-headful :title="`${title}`"/>
        <vgis-row :gutter="24" class="full-h">
            <vgis-col :span="48" class="full-h">
                <vgis-cell class="full-h">
<!--                    <Babylon3D></Babylon3D>-->
                    <Unity3DMap></Unity3DMap>
                </vgis-cell>
            </vgis-col>
            <vgis-col :span="24" class="full-h">
                <vgis-cell class="full-h">
                    <AirQualityByFloor></AirQualityByFloor>
                </vgis-cell>
            </vgis-col>
        </vgis-row>
    </div>
</template>

<script>

import config from "@/config"
import VgisCard from "@/components/Standard/vgis-card.vue";
import VgisCell from "@/components/Standard/vgis-cell.vue";
import VgisFlexColumn from "@/components/Standard/vgis-flex-column.vue";
import VgisCol from "@/components/Standard/vgis-col.vue";
import VgisRow from "@/components/Standard/vgis-row.vue";
import AnnualConsumption from "@/components/DashboardWidget/Overview/AnnualConsumption.vue";
import MonthlyAnalysis from "@/components/DashboardWidget/Overview/MonthlyAnalysis.vue";
import MonthlyTrend from "@/components/DashboardWidget/Overview/MonthlyTrend.vue";
import GeneralAirCondition from "@/components/DashboardWidget/Overview/GeneralAirQuality.vue";
import BuildingScene from "@/components/DashboardWidget/Overview/BuildingScene.vue";
import CCTVMatrix from "@/components/DashboardWidget/Overview/CCTVMatrix.vue";
import Babylon3D from "@/components/Maps/Babylon3D.vue";
import AirQualityByFloor from "@/components/DashboardWidget/Overview/AirQualityByFloor.vue";
import Unity3DMap from "@/components/Maps/Unity3DMap.vue";
export default {
    name: "AirQuality",
    components: {
        Unity3DMap,
        AirQualityByFloor,
        Babylon3D,
        CCTVMatrix,
        BuildingScene,
        GeneralAirCondition,
        MonthlyTrend, MonthlyAnalysis, AnnualConsumption, VgisRow, VgisCol, VgisFlexColumn, VgisCell, VgisCard},
    computed: {
        title () {
            return `${this.$t("siteName")} - ${this.$t("menu.air")}`
        }
    },
    data () {
        return {

        }
    }
}
</script>

<style scoped>

</style>