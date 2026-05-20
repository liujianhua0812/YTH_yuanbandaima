<template>
  <div class="bi">
    <custom-header></custom-header>
    <div class="bi-body">
      <router-view></router-view>
    </div>
  </div>
</template>

<script>

    import VgisRow from '../Standard/vgis-row'
    import CustomHeader from "@/components/Layout/CustomHeader.vue";

    export default {
        name: "BIPanel",
        components: {
            CustomHeader,
          VgisRow,
        }
    }
</script>

<style scoped>
  .bi {
    width: 100%;
    height: 100%;
    background: #0a121e;
    flex-direction: column;
    flex-wrap: wrap;
    color: #fff;
    overflow: hidden;
    flex-grow: 1;
  }

  .bi-body {
      margin: 24px;
      height: calc(100% - 128px);
      width: calc(100% - 48px);
  }
</style>
