<template>
  <vgis-card no-header>
    <div class="flex align-items-center justify-content-between m-t-8" v-if="selectedCCTV">
        <SectionTitle style="width: calc(100% - 100px);" no-decoration :title="getLabel(selectedCCTV)"></SectionTitle>
        <el-select style="width: 90px" size="mini" class="cctv-selector" v-model="selectedId" @change="selectCCTV">
            <el-option v-for="cand in candidates" :key="cand.id" :value="cand.id" :label="getLabel(cand)"></el-option>
        </el-select>
    </div>
      <video v-show="selectedCCTV && selectedCCTV.id && loaded" ref="player" muted class="cctv" @dblclick="toggleFullScreen"></video>
    <div class="placeholder" v-show="!(selectedCCTV && selectedCCTV.id && loaded)">
        {{$t(message)}}
    </div>
  </vgis-card>
</template>

<script>
import VgisCard from "@/components/Standard/vgis-card.vue";
import SectionTitle from "@/components/DashboardWidget/Shared/SectionTitle.vue";
import {getCCTV} from "@/assets/js/api/cctv";
import flvjs from "flv.js";
import {getLabel} from "@/utils";

export default {
    name: "CCTVItem",
    props: {
        cctv: Object,
        candidates: []
    },
    components: {
        SectionTitle,
        VgisCard
    },
    watch: {
        cctv (newValue) {
            this.selectCCTV(newValue ? newValue.id : "")
        }
    },
    data () {
        return {
            message: "label.dashboard.overview.loadingSurveillance",
            selectedId: "",
            selectedCCTV: {},
            loaded: false,
            WAITING_INTERVAL: 10000
        }
    },
    methods: {
        getLabel,
        toggleFullScreen () {
            if (document.fullscreenElement) {
                document.exitFullscreen()
            }
            else {
                this.$refs.player.requestFullscreen()
            }
        },
        selectCCTV (value) {
            this.closeCCTV()
            this.selectedCCTV = this.candidates.find(item => item.id === value)
            if (!this.selectedCCTV) {
                this.message = "label.dashboard.overview.noSurveillance"
            }
            else {
                this.openCCTV()
            }
        },
        openCCTV() {
            clearTimeout(this.waitingId)
            this.message = "label.dashboard.overview.loadingSurveillance"
            getCCTV(this.selectedCCTV.instanceId).then(result => {
                this.url = result.data.url
                if (flvjs.isSupported()) {
                    let videoElement = this.$refs.player;
                    this.flvPlayer = flvjs.createPlayer({
                        type: 'flv',
                        url: this.url,
                        isLive: true
                    });
                    // this.flvPlayer.on(flvjs.Events.ERROR, this.showError)
                    this.flvPlayer.on(flvjs.Events.STATISTICS_INFO, this.playerLoaded)
                    this.flvPlayer.attachMediaElement(videoElement);
                    this.flvPlayer.load();
                    this.flvPlayer.play();
                    this.waitingId = setTimeout(this.dropConnection, this.WAITING_INTERVAL)
                }
                this.heartbeatId = setInterval(this.sendHeartbeat, 1000 * 10)
            })
        },
        playerLoaded (event) {
            if (event.speed > 0) {
                clearTimeout(this.waitingId)
                this.loaded = true
            }
        },
        dropConnection () {
            this.message = "label.dashboard.overview.loadingSurveillanceFailed"
            this.loaded = false
        },
        closeCCTV () {
            clearTimeout(this.waitingId)
            if (this.flvPlayer) {
                this.flvPlayer.destroy()
            }
            clearInterval(this.heartbeatId)
            this.loaded = false
        },
    },
    mounted () {
        this.selectCCTV(this.cctv ? this.cctv.id : "")
    }
}
</script>

<style scoped>
  .cctv-selector {

      input {
          border-radius: 2px;
          border-color: #005FBD;
          background: #005FBD;
          color: rgba(255, 255, 255, 0.85);
          box-shadow: 0px 2px 0px 0px rgba(0, 0, 0, 0.02);
      }
  }

  .cctv {
      width: 100%;
      margin-top: 8px;
      height: calc(100% - 8px);
      object-fit: cover;
  }

  .placeholder {
      width: 100%;
      margin-top: 8px;
      height: calc(100% - 36px);
      background: #021232;
      background-size: cover;
      display: flex;
      align-items: center;
      justify-content: center;
  }
</style>