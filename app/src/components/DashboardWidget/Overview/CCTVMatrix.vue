<template>
    <div class="full">
        <div class="title">{{$t('label.dashboard.overview.surveillance')}}</div>
        <el-row style="height: calc(100% - 31px);" :gutter="16">
            <el-col :span="8" v-for="i in 6" style="height: calc((100% - 34px) / 2);" class="m-t-16">
                <CCTVItem :cctv="cctv[i - 1]" :candidates="cctv"></CCTVItem>
            </el-col>
        </el-row>
    </div>
</template>

<script>
import VgisCard from "@/components/Standard/vgis-card.vue";
import CCTVItem from "@/components/DashboardWidget/Overview/CCTVItem.vue";
import {getNodesByModel} from "@/assets/js/api/hierarchy";

export default {
    name: "CCTVMatrix",
    components: {
        CCTVItem,
        VgisCard
    },
    data () {
        return {
            cctv: []
        }
    },
    methods: {
        getCCTV () {
            getNodesByModel("CCTV").then(result => {
                this.cctv = result.data
            })
        }
    },
    created() {
        this.getCCTV()
    }
}
</script>

<style scoped>
    .title {
        padding-left: 8px;
        border-left: 4px solid #00CBF9;
        color: #FFFFFF;
        font-family: "HarmonyOS Sans SC";
        font-size: 24px;
        font-style: normal;
        font-weight: 700;
        line-height: normal;
        background: linear-gradient(90deg, rgba(14, 151, 254, 0.40) 0%, rgba(14, 151, 254, 0.00) 100%);
    }
</style>