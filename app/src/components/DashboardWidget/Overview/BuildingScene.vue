<template>
    <el-image fit="cover" :src="PlaceholderImage"></el-image>
</template>

<script>
import VgisCard from "@/components/Standard/vgis-card.vue";
import PlaceholderImage from "@/assets/images/dashboard/placeholder.png"
export default {
    name: "BuildingScene",
    components: {VgisCard},
    data () {
        return {
            PlaceholderImage
        }
    }
}
</script>

<style scoped>

</style>