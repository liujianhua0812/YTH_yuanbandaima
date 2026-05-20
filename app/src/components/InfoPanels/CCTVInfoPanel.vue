<template>
  <div class="info-panel">
      <div class="cctv-title flex align-items-center justify-content-between" v-if="poi">
          {{getLabel(poi)}}
          <i class="el-icon-full-screen" @click="fullScreen = !fullScreen"></i>
      </div>
      <video v-show="poi && poi.id && loaded" ref="player" muted class="cctv"></video>
      <div :class="['placeholder', { full: fullScreen }]" v-show="!(poi && poi.tag && loaded)">
          {{$t(message)}}
      </div>
  </div>
</template>

<script>

  import SectionTitle from "@/components/DashboardWidget/Shared/SectionTitle.vue";
  import VgisCard from "@/components/Standard/vgis-card.vue";
  import {getCCTV} from "@/assets/js/api/cctv";
  import flvjs from "flv.js";
  import {getLabel} from "@/utils";

  export default {
      name: "CCTVInfoPanel",
      props: {
          poi: Object
      },
      components: {
          SectionTitle,
          VgisCard
      },
      watch: {
          poi: {
              handler (newValue) {
                  this.selectCCTV()
              },
              deep: true
          }
      },
      data () {
          return {
              message: "label.dashboard.overview.loadingSurveillance",
              loaded: false,
              WAITING_INTERVAL: 10000,
              fullScreen: false
          }
      },
      methods: {
          getLabel,
          selectCCTV () {
              this.closeCCTV()
              this.openCCTV()
          },
          openCCTV() {
              if (!this.poi || !this.poi.tag) {
                  return
              }
              clearTimeout(this.waitingId)
              this.message = "label.dashboard.overview.loadingSurveillance"
              getCCTV(this.poi.tag).then(result => {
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
          this.selectCCTV()
      }
  }
</script>

<style lang="scss" scoped>
.cctv {
  width: 100%;
  margin-top: 8px;
  height: calc(100% - 8px);
  object-fit: cover;
}

.cctv-title {
  color: #FFFFFF;
}

.placeholder {
  color: #FFFFFF;
  width: 320px;
  height: 180px;
  margin-top: 8px;
  background: #021232;
  background-size: cover;
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder.full {
  width: 640px;
  height: 360px;
}
</style>

