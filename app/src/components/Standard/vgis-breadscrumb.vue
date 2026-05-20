<template>
    <div class="vgis-breadscrumb flex align-items-center">
      <div v-for="(nav, index) in navs">
        <router-link class="m-r-5" v-if="index !== navs.length - 1" :to="nav.url">{{nav.name}}</router-link>
        <span class="m-r-5" v-else>{{nav.name}}</span>
        <span class="m-r-5" v-if="index !== navs.length - 1">/</span>
      </div>
    </div>
</template>

<script>
    export default {
        name: "vgis-breadscrumb",
        props: {
          navs: Array
        }
    }
</script>

<style lang="scss" scoped>
  .vgis-breadscrumb {
    padding: 8px 0;
    font-family: 'HarmonyOS Sans';
    font-style: normal;
    font-weight: 500;
    font-size: 16px;
    line-height: 19px;

    a {
      color: #4FACFF;
    }

    span {
      color: #B3B3B3;
    }
  }
</style>
