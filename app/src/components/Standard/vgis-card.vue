<template>
  <div :class="['vgis-card', {
    'vgis-card-flex': flex,
    'noc-vgis-card-flex': flex
  }]">
    <div class="vgis-card-title" v-if="!noHeader">{{title}}</div>
    <div :class="['vgis-card-content', {
      'vgis-card-content-nh': noHeader,
      'noc-vgis-card-content-nh': noHeader
    }]">
      <slot></slot>
    </div>
  </div>
</template>

<script>

  export default {
    name: "vgis-card",
    props: {
      title: String,
      noHeader: Boolean,
      noBackground: Boolean
    },
    computed: {
      flex() {
        let parent = this.$parent
        while (parent && parent.$options._componentTag !== 'vgis-cell') {
          parent = parent.$parent
        }
        return !!parent
      }
    }
  }
</script>

<style lang="scss" scoped>

  @each $affix in [noc-vgis vgis] {

    .#{$affix}-card {
      display: block;
      width: 100%;
      height: auto;
      border-radius: 8px;
      border: 1px solid #8AC3FF;
      background: linear-gradient(100deg, rgba(0, 108, 208, 0.60) 2.09%, #002548 100.55%);
    }

    .#{$affix}-card-flex {
      height: 100%;
    }

    .#{$affix}-card-title {
      margin: 16px 16px 0 16px;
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

    .#{$affix}-card-content {
      margin: 0 16px 16px 16px;
      overflow-y: scroll;
    }

    .#{$affix}-card-flex .#{$affix}-card-content {
      height: calc(100% - 61px);
    }

    .#{$affix}-card-flex .#{$affix}-card-content-nh {
      height: calc(100% - 16px);
    }

  }
</style>
