<template>
    <header>
        <div class="site-title">{{ $t("siteName") }}</div>
        <div class="menu">
            <div :class="['menu-item', { active: $route.path === item.to }]" v-for="item in menu" :key="item.name"
                 @click="$router.push(item.to)" v-auth="item.auth">
                <router-link :to="item.to">{{ $t(`menu.${item.name}`) }}</router-link>
            </div>
        </div>
        <div class="tools">
            <div class="m-r-16">{{ now.format("yyyy.MM.dd") }}</div>
            <div class="m-l-16 m-r-16">{{ $t(`dict.week.${weekMap[now.getDay()]}`) }}&nbsp;&nbsp;{{ now.format("hh:mm:ss") }}</div>
            <i class="el-icon-user m-l-16"></i>
            <div class="m-l-4">{{ $store.state.user.accountName }}</div>
            <el-switch class="m-l-16 m-r-5 language-controller" active-text="中文" inactive-text="Eng" v-model="useChinese" @change="resetLocale"></el-switch>
            <i class="el-icon-setting m-l-16 pointer" @click="$router.push('/admin')"></i>
            <i class="iconfont icon-log-out m-l-16 pointer" @click="signOut"></i>
        </div>
    </header>
</template>

<script>

import config from "@/config"
import {signOut} from "@/assets/js/api/sso";

export default {
    name: "CustomHeader",
    data() {
        return {
            siteName: config.name,
            useChinese: true,
            now: new Date(),
            weekMap: {
                1: "monday",
                2: "tuesday",
                3: "wednesday",
                4: "thursday",
                5: "friday",
                6: "saturday",
                0: "sunday",
            },
            menu: [{
                name: "overview",
                to: "/",
                auth: { resources: "Overview" },
            }, {
                name: "electricity",
                to: "/electricity",
                auth: { resources: "Electricity" },
            }, {
                name: "air",
                to: "/air",
                auth: { resources: "Air" },
            }]
        }
    },
    methods: {
        resetLocale (value) {
            this.$store.commit("updateLocale", {
                language: value ? "cn" : "en",
                instance: this
            })
        },
        updateTimer() {
            this.now = new Date()
        },
        addEventListener() {
            this.loopId = setInterval(this.updateTimer, 1000)
        },
        removeEventListener() {
            clearInterval(this.loopId)
        },
        signOut() {
            this.$confirm(this.$t("message.shared.signOut")).then(() => {
                signOut().then(result => {
                    this.$message({
                        type: 'success',
                        message: this.$t("message.shared.signedOut")
                    })
                    this.$router.replace({name: 'SignInPage'})
                })
            }).catch(() => {
            })
        }
    },
    created() {
        this.useChinese = this.$store.state.setting.language === "cn"
        this.addEventListener()
    },
    beforeDestroy() {
        this.removeEventListener()
    }
}
</script>
<style lang="scss">
.language-controller .el-switch__label.el-switch__label--left {
  color: #DDDDDD;
}
.language-controller .el-switch__label.el-switch__label--right {
    color: #DDDDDD;
}

.language-controller .el-switch__label.is-active {
    color: #409EFF !important;
}
</style>
<style lang="scss" scoped>
header {
  height: 80px;
  background: #04215C;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;

  .site-title {
    height: 57px;
    background: url("@/assets/images/dashboard/TopNavBg.png");
    color: #FFFFFF;
    font-family: "HarmonyOS Sans SC";
    font-size: 28px;
    font-weight: 700;
    width: 735px;
    display: flex;
    align-items: center;
    padding-left: 19px;
  }

  .tools {
    color: #FFFFFF;
    font-family: "HarmonyOS Sans SC";
    font-size: 22px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
    display: flex;
    align-items: center;
  }

  .menu {

    .menu-item {
      display: inline-block;
      text-decoration: none;
      background: rgba(0, 108, 208, 0.1);
      padding: 16px 32px;
      transform: skewX(-30deg);
      margin-right: 16px;
      cursor: pointer;

      a {
        display: inline-block;
        color: #FFF;
        text-decoration: none;
        font-family: "HarmonyOS Sans SC";
        font-size: 16px;
        line-height: 16px;
        font-style: normal;
        font-weight: 400;
        transform: skewX(30deg);
      }
    }

    .menu-item:hover {
      background: linear-gradient(0deg, rgba(68, 155, 255, 0.70) 0%, rgba(0, 73, 140, 0.30) 104.17%);
    }

    .menu-item.active {
      background: linear-gradient(0deg, rgba(68, 155, 255, 0.70) 0%, rgba(0, 73, 140, 0.30) 104.17%);
    }
  }
}
</style>