<template>
  <div class="full" style="position: relative">
      <iframe ref="unity3d" class="unity-3d" :src="source"></iframe>
      <el-button style="position: absolute; right: 20px; bottom: 20px;" size="mini" type="primary" @click="confirmModelAndView">{{$t("action.confirm")}}</el-button>
  </div>
</template>

<script>
export default {
    name: "Unity3DViewPointSelector",
    props: {
        value: Object
    },
    data () {
        let that = this
        return {
            loading: false,
            source: this.$store.state.setting.unity,
            hierarchy: [],
            selectedNode: "",
            showInfo: false
        }
    },
    methods: {
        confirmModelAndView () {
            if (!this.$refs.unity3d) {
                return
            }
            this.$refs.unity3d.contentWindow.postMessage(JSON.stringify({ method: "getCameraStatus" }), this.source)
        },
        receiveCameraPosition (event) {
            try {
                let data = JSON.parse(event.data)
                if (data.method === "get_camera_status") {
                    this.$emit("input", JSON.parse(data.result))
                }
                else if (data.method === "scene_loaded") {
                    this.setCameraPosition()
                }
            }
            catch (err) {}
        },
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
        isValidPos (pos) {
            if (!pos) {
                return false
            }
            let attrs = ["x", "y", "z", "rx", "ry", "rz", "w", "crx", "cry", "crz", "cw"]
            for(let i = 0; i < attrs.length; i++) {
                if (!pos.hasOwnProperty(attrs[i])) {
                    return false
                }
            }
            return true
        },
        setCameraPosition () {
            if (this.isValidPos(this.value)) {
                let param = this.getCameraStatusParam(this.value)
                this.$refs.unity3d.contentWindow.postMessage(JSON.stringify({ method: "setCameraStatus", param }), this.source)
            }
        },
        addEventListeners () {
          window.addEventListener("message", this.receiveCameraPosition)
        },
        removeEventListeners () {
            window.removeEventListener("message", this.receiveCameraPosition)
        }
    },
    mounted () {
        this.setCameraPosition()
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