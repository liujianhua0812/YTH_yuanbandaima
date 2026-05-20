<template>
  <div class="section-title" :title="title">
      {{title}}
      <img v-if="!noDecoration" :src="TitleDecoration"/>
  </div>
</template>

<script>

import TitleDecoration from "@/assets/images/dashboard/SubTitle.png"
export default {
    name: "SectionTitle",
    props: {
        title: String,
        noDecoration: Boolean
    },
    data () {
        return {
            TitleDecoration
        }
    }
}
</script>

<style scoped>
  .section-title {
      color: #FFF;
      font-feature-settings: 'liga' off, 'clig' off;
      font-family: "HarmonyOS Sans SC";
      font-size: 16px;
      font-style: normal;
      font-weight: 500;
      line-height: normal;
      display: flex;
      align-items: center;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      img {
          margin-left: 8px;
      }
  }
</style>