<template>
  <div>
    <el-scrollbar class="page-component__scroll">
      <aside class="vgis-admin-menu">
        <el-menu class="vgis-menu" :default-active="activeIndex" :default-openeds="['5', '6', '8']" @select="togglePage">
          <el-menu-item index="1">
            <span slot="title">{{$t("menu.home")}}</span>
          </el-menu-item>
          <el-menu-item index="2" v-auth="{ superOnly: true }">
            <span slot="title">{{$t("menu.setting")}}</span>
          </el-menu-item>
          <el-submenu v-auth="{ resources: 'AccessSecurity' }" index="5">
            <template slot="title">
              <span>{{$t("menu.accessSecurity")}}</span>
            </template>
            <el-menu-item v-auth="{ resources: 'Account' }" index="5-1">{{$t("menu.account")}}</el-menu-item>
            <el-menu-item v-auth="{ resources: 'Privilege' }" index="5-2">{{$t("menu.privilege")}}</el-menu-item>
          </el-submenu>
          <el-menu-item v-auth="{ resources: 'Model' }" index="4">
            <template slot="title">
              <span>{{$t("menu.hierarchy")}}</span>
            </template>
          </el-menu-item>
          <el-submenu v-auth="{ resources: 'Data' }" index="6">
            <template slot="title">
              <span>{{$t("menu.data")}}</span>
            </template>
            <el-menu-item v-auth="{ resources: 'CCTV' }" index="6-1">{{$t("menu.cctv")}}</el-menu-item>
            <el-menu-item v-auth="{ resources: 'Model' }" index="6-2">{{$t("menu.table")}}</el-menu-item>
            <el-menu-item v-auth="{ resources: 'MonthlyReport' }" index="6-3">{{$t("menu.monthlyReport")}}</el-menu-item>
          </el-submenu>
          <el-submenu v-auth="{ resources: 'Dashboard' }" index="8">
              <template slot="title">
                  <span>{{$t("menu.dashboard")}}</span>
              </template>
              <el-menu-item v-auth="{ resources: 'Overview' }" index="8-1">{{$t("menu.overview")}}</el-menu-item>
              <el-menu-item v-auth="{ resources: 'Electricity' }" index="8-2">{{$t("menu.electricity")}}</el-menu-item>
              <el-menu-item v-auth="{ resources: 'Air' }" index="8-3">{{$t("menu.air")}}</el-menu-item>
          </el-submenu>
        </el-menu>
      </aside>
    </el-scrollbar>
  </div>

</template>

<script>

  import EventBus from "@/utils/EventBus";
  import { getDashboardList } from "@/assets/js/api/bidashboard";

  export default {
    name: "Sidebar",
    computed: {
      activeIndex() {
        for (let key in this.paths) {
          if (this.paths[key] === this.$route.path) {
            return key;
          }
        }
        return "home";
      }
    },
    data() {
      return {
        paths: {
          "1": "/admin",
          "2": "/admin/setting",
          "3": "/admin/alert",
          "4": "/data/model",
          "5-1": "/data/account",
          "5-2": "/data/privilege",
          "6-1": "/data/cctv",
          "6-2": "/data/table",
          "6-3": "/data/report/monthly",
          "7-1": "/dashboard",
          "7-2": "/dashboard/production",
          "7-3": "/dashboard/hsse",
          "7-4": "/dashboard/pid",
          "7-5": "/dashboard/corrosion",
          "8-1": "/",
          "8-2": "/electricity",
          "8-3": "/air",
        },
        dashboards: []
      }
    },
    methods: {
      togglePage(index) {
        if (this.paths[index]) {
          this.$router.push(this.paths[index]);
        }
        else {
          this.$router.push(`/dashboard/${index}`);
        }
      },
      getDashboards () {
        getDashboardList({ published: true }).then(result => {
          this.dashboards = result.data
        })
      },
      addListeners () {
        EventBus.$on("dashboard-updated", this.getDashboards)
      },
      removeListeners () {
        EventBus.$off("dashboard-updated", this.getDashboards)
      }
    },
    created() {
      this.getDashboards()
      this.addListeners()
    },
    beforeDestroy() {
      this.removeListeners()
    }
  }
</script>

<style lang="scss" scoped>
  .vgis-admin-menu {
    height: calc(100vh - 75px);
    width: 226px;
    background: #56617B;

    ::v-deep .el-menu.vgis-menu {
      >.el-menu-item {
        font-family: 'HarmonyOS Sans';
        font-style: normal;
        font-weight: 700;
        font-size: 16px;
        color: #E3EDFF;
      }
    }

    ::v-deep .el-menu {
      background: #56617B;
      border-right: none;
      width: 100%;

      .el-submenu .el-submenu__title * {
        font-family: 'HarmonyOS Sans';
        font-style: normal;
        font-weight: 700;
        font-size: 16px;
        line-height: 22px;
        color: #E3EDFF;
      }

      .el-submenu .el-submenu__title:hover {
        background: #2C3445;
      }

      .el-menu-item * {
        color: #E3EDFF;
      }

      .el-menu-item:hover {
        background: #2C3445;
      }

      .el-menu-item {
        color: #E3EDFF;
      }

      .el-menu-item.is-active {
        background: #4FACFF;
        color: #E3EDFF;
      }
    }
  }
</style>
