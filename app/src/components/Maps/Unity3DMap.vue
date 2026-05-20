<template>
  <div class="full" style="position: relative">
      <iframe ref="unity3d" class="unity-3d" :src="source" v-if="source"></iframe>
      <el-popover popper-class="hierarchy-popper" trigger="click" placement="top" v-if="!loading">
          <div style="height: 400px; overflow-y: scroll;">
              <el-tree :data="hierarchy" :default-expand-all="false" :props="treeProps" @node-click="selectInstance"></el-tree>
          </div>
          <div slot="reference" class="hierarchy-entry el-icon-s-grid">&nbsp;{{$t("label.dashboard.air.hierarchy")}}</div>
      </el-popover>
      <div class="left-top-info-panel" v-if="!loading && showInfo">
          <RoomInfoPanel v-if="selectedNode.type === '房间'" :poi="selectedNode"></RoomInfoPanel>
      </div>
      <div class="top-right-info-panel" v-if="!loading">
          <AQISensorInfoPanel v-if="selectedNode.type === '空气质量传感器'" :poi="selectedNode"></AQISensorInfoPanel>
      </div>
      <div class="building-info-panel" v-if="!loading">
          <BuildingInfoPanel></BuildingInfoPanel>
      </div>
      <div class="bottom-right-info-panel" v-if="!loading && showInfo">
          <CCTVInfoPanel v-if="selectedNode.type === 'CCTV'" :poi="selectedNode"></CCTVInfoPanel>
      </div>
  </div>
</template>

<script>
import {getHierarchy} from "@/assets/js/api/hierarchy";
import BuildingInfoPanel from "@/components/InfoPanels/BuildingInfoPanel.vue";
import RoomInfoPanel from "@/components/InfoPanels/RoomInfoPanel.vue";
import AQISensorInfoPanel from "@/components/InfoPanels/AQISensorInfoPanel.vue";
import CCTVInfoPanel from "@/components/InfoPanels/CCTVInfoPanel.vue";
import LoadingIndicator from "@/components/Standard/LoadingIndicator.vue";
import {getLabel} from "../../utils";

export default {
    name: "Unity3DMap",
    components: {LoadingIndicator, CCTVInfoPanel, AQISensorInfoPanel, RoomInfoPanel, BuildingInfoPanel},
    data () {
        let that = this
        return {
            loading: true,
            source: this.$store.state.setting.unity,
            hierarchy: [],
            treeProps: {
                label (data, node) {
                    let lang = that.$store.state.tempLang ? that.$store.state.tempLang : (that.$store.state.setting.language || "cn")
                    if (lang === "en") {
                        if (data.poi) {
                            return data.engName || data.name
                        }
                        else {
                            return data.tag
                        }
                    }
                    return data.name
                }
            },
            selectedNode: "",
            showInfo: false
        }
    },
    methods: {
        getLabel,
        getCameraStatusParam (status) {
            if (this.isValidPos(status)) {
                return [
                    status.x,
                    status.y,
                    status.z,
                    status.rx,
                    status.ry,
                    status.rz,
                    status.w,
                    status.crx,
                    status.cry,
                    status.crz,
                    status.cw,
                ].join(",")
            }
            return ""
        },
        receiveCameraPosition (event) {
            try {
                let data = JSON.parse(event.data)
                if (data.method === "scene_loaded") {
                    this.getHierarchy()
                }
            }
            catch (err) {}
        },
        setCameraPosition (status) {
            if (this.isValidPos(status)) {
                let param = this.getCameraStatusParam(status)
                this.$refs.unity3d.contentWindow.postMessage(JSON.stringify({ method: "setCameraStatus", param }), this.source)
            }
        },
        isValidPos (pos) {
            if (!pos) {
                return false
            }
            let attrs = ["x", "y", "z", "rx", "ry", "rz", "w"]
            for(let i = 0; i < attrs.length; i++) {
                if (!pos.hasOwnProperty(attrs[i])) {
                    return false
                }
            }
            return true
        },
        selectInstance (data, node, elem) {
            if (data.poi) {
                this.selectedNode = data
                this.showInfo = true
            }
            // 根据配置结果，调整观察视点
            if (this.isValidPos(data.viewPoint)) {
                this.setCameraPosition(data.viewPoint)
            }
        },
        getHierarchy () {
            getHierarchy().then(result => {
                this.hierarchy = result.data
                let root = this.hierarchy.find(item => item.type === "大楼")
                if (root) {
                    this.selectInstance(root)
                }
                this.loading = false
            })
        },
        addEventListeners () {
          window.addEventListener("message", this.receiveCameraPosition)
        },
        removeEventListeners () {
            window.removeEventListener("message", this.receiveCameraPosition)
        }
    },
    mounted () {

    },
    created () {
      this.addEventListeners()
    },
    beforeDestroy () {
      this.removeEventListeners()
    }
}
</script>
<style lang="scss">
.hierarchy-popper {
  background: linear-gradient(100deg, rgba(0, 108, 208, 1) 2.09%, #002548 100.55%);

  .el-tree {
    background: transparent;

    .el-tree-node__content:hover {
      background: rgba(255, 255, 255, 0.5) !important;
    }

    .el-tree-node__content {
      color: #FFFFFF;
    }
  }
}
</style>
<style lang="scss" scoped>
  .unity-3d {
      width: 100%;
      height: 100%;
      overflow: hidden;
  }

  .hierarchy-entry {
      cursor: pointer;
      position: absolute;
      left: 24px;
      bottom: 24px;
      height: 20px;
      background: linear-gradient(100deg, rgba(0, 108, 208, 0.6) 2.09%, #002548 100.55%);
      color: #FFFFFF;
      font-size: 16px;
      line-height: 16px;
      padding: 10px;
      border-radius: 4px;
      z-index: 999;
      display: flex;
      align-items: center;
      justify-content: center;
  }

  .map-container {
      position: absolute;
      width: 100%;
      height: 100%;
      background: white;
      border-radius: 5px;
  }

  .loading-indicator {
      position: absolute;
      z-index: 800;
      width: 100%;
      height: 100%;
  }

  .left-top-info-panel {
      position: absolute;
      top: 24px;
      left: 24px;
  }

  .bottom-right-info-panel {
      position: absolute;
      right: 24px;
      bottom: 24px;
  }

  .top-right-info-panel {
      position: absolute;
      right: 300px;
      top: 24px;
  }

  .building-info-panel {
      position: absolute;
      right: 24px;
      top: 24px;
  }
</style>