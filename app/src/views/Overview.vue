<template>
    <div class="full">
        <vue-headful :title="`${title}`"/>
        <vgis-row :gutter="24" class="full-h">
            <vgis-col :span="20" class="full-h">
                <vgis-cell style="height: 249px;" class="m-b-24">
                    <AnnualConsumption :year="year"></AnnualConsumption>
                </vgis-cell>
                <vgis-cell style="height: calc(100% - 249px - 24px);">
                    <MonthlyAnalysis :year="year"></MonthlyAnalysis>
                </vgis-cell>
            </vgis-col>
            <vgis-col :span="18" class="full-h">
                <vgis-cell class="full-h">
                    <MonthlyTrend :year="year"></MonthlyTrend>
                </vgis-cell>
            </vgis-col>
            <vgis-col :span="34" class="full-h">
                <vgis-cell style="height: calc(40% - 12px);" class="m-b-24">
                    <GeneralAirQuality></GeneralAirQuality>
                </vgis-cell>
                <vgis-cell style="height: calc(60% - 12px);">
                    <CCTVMatrix></CCTVMatrix>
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
import GeneralAirQuality from "@/components/DashboardWidget/Overview/GeneralAirQuality.vue";
import BuildingScene from "@/components/DashboardWidget/Overview/BuildingScene.vue";
import CCTVMatrix from "@/components/DashboardWidget/Overview/CCTVMatrix.vue";
export default {
    name: "Overview",
    components: {
        CCTVMatrix,
        BuildingScene,
        GeneralAirQuality,
        MonthlyTrend, MonthlyAnalysis, AnnualConsumption, VgisRow, VgisCol, VgisFlexColumn, VgisCell, VgisCard},
    computed: {
        title () {
            return `${this.$t("siteName")} - ${this.$t("menu.overview")}`
        },
        year () {
            let year = parseInt(this.$route.query.year || new Date().getFullYear())
            if (isNaN(year)) {
                year = new Date().getFullYear()
            }
            return year
        },
    },
    data () {
        return {

        }
    }
}
</script>

<style scoped>

</style>