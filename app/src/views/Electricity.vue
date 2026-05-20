<template>
    <div class="full">
        <vue-headful :title="`${title}`"/>
        <vgis-row :gutter="24" class="full-h">
            <vgis-col :span="24" class="full-h">
                <vgis-cell style="height: 492px;" class="m-b-24">
                    <GeneralUsage :year="year"></GeneralUsage>
                </vgis-cell>
                <vgis-cell style="height: calc(100% - 492px - 24px);">
                    <ComponentAnalysis :year="year"></ComponentAnalysis>
                </vgis-cell>
            </vgis-col>
            <vgis-col :span="48" class="full-h">
                <vgis-cell style="height: 492px;" class="m-b-24">
                    <MonthlyComparison :year="year"></MonthlyComparison>
                </vgis-cell>
                <vgis-cell style="height: calc(100% - 492px - 24px);">
                    <SplitUsage :year="year"></SplitUsage>
                </vgis-cell>
            </vgis-col>
        </vgis-row>
    </div>
</template>

<script>
import VgisRow from "@/components/Standard/vgis-row.vue";
import VgisCell from "@/components/Standard/vgis-cell.vue";
import VgisCol from "@/components/Standard/vgis-col.vue";
import config from "@/config";
import GeneralUsage from "@/components/DashboardWidget/Electricity/GeneralUsage.vue";
import ComponentAnalysis from "@/components/DashboardWidget/Electricity/ComponentAnalysis.vue";
import MonthlyComparison from "@/components/DashboardWidget/Electricity/MonthlyComparison.vue";
import SplitUsage from "@/components/DashboardWidget/Electricity/SplitUsage.vue";

export default {
    name: "Electricity",
    components: {SplitUsage, MonthlyComparison, ComponentAnalysis, GeneralUsage, VgisCol, VgisCell, VgisRow},
    computed: {
        title () {
            return `${this.$t("siteName")} - ${this.$t("menu.electricity")}`
        },
        year () {
            let year = parseInt(this.$route.query.year || new Date().getFullYear())
            if (isNaN(year)) {
                year = new Date().getFullYear()
            }
            return year
        },
    },
}
</script>

<style scoped>

</style>