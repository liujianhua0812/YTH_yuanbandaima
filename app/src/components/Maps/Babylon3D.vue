<template>
    <div class="full" style="position: relative;">
        <el-popover popper-class="hierarchy-popper" trigger="click" placement="top" v-if="!loading">
            <div style="height: 400px; overflow-y: scroll;">
                <el-tree :data="hierarchy" :default-expand-all="false" :props="treeProps" @node-click="selectInstance"></el-tree>
            </div>
            <div slot="reference" class="hierarchy-entry el-icon-s-grid">&nbsp;{{$t("label.dashboard.air.hierarchy")}}</div>
        </el-popover>
        <canvas ref="canvas" class="map-container"></canvas>
        <loading-indicator class="loading-indicator" v-show="loading" :message="loadingMessage"></loading-indicator>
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

    import { ParticleOptimization } from "@/utils/ParticleOptimization";
    import LoadingIndicator from "@/components/Standard/LoadingIndicator.vue";
    import config from "@/config";
    import {
        Engine,
        Scene,
        SceneLoader,
        FreeCamera,
        Vector3,
        HemisphericLight,
        DirectionalLight,
        Plane,
        MeshBuilder,
        StandardMaterial,
        Color3,
        ShadowGenerator,
        Color4,
        GlowLayer,
        HighlightLayer,
        PointerEventTypes,
        ArcRotateCamera
    } from "@babylonjs/core";
    import "@babylonjs/loaders/glTF"
    import {getHierarchy} from "@/assets/js/api/hierarchy";
    import AQISensorInfoPanel from "@/components/InfoPanels/AQISensorInfoPanel.vue";
    import RoomInfoPanel from "@/components/InfoPanels/RoomInfoPanel.vue";
    import CCTVInfoPanel from "@/components/InfoPanels/CCTVInfoPanel.vue";
    import BuildingInfoPanel from "@/components/InfoPanels/BuildingInfoPanel.vue";

    export default {
        name: "Babylon3D",
        components: {
            BuildingInfoPanel,
            CCTVInfoPanel,
            RoomInfoPanel,
            AQISensorInfoPanel,
            LoadingIndicator
        },
        data () {
            let that = this
            return {
                loading: true,
                source: `${config.backend.host}models/`,
                loadingMessage: this.$t("label.dashboard.air.loadingModels"),
                hierarchy: [],
                treeProps: {
                    label (data, node) {
                        if (that.$store.state.setting.language === "en") {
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
            selectNode (node) {
                let ids = node.id.split("-"), list = this.meshes, result = null
                for(let i = 0; i < ids.length; i++) {
                    let id = parseInt(ids[i])
                    result = list[id]
                    list = result.subMeshes || []
                }
                this.highlightSelectedMesh(this.meshes, result)
            },
            highlightSelectedMesh (meshes, exclude) {
                for(let i = 0; i < meshes.length; i++) {
                    let mesh = meshes[i]
                    if (mesh !== exclude) {
                        // mesh.visibility = 0.1
                        this.highlight.removeMesh(mesh)
                    } else {
                        mesh.visibility = 1
                        this.highlight.addMesh(mesh, Color3.FromHexString("#00ff13"))
                    }
                }
            },
            pickMesh () {
                this.scene.pick(this.scene.pointerX, this.scene.pointerY, null, false, null, (p0, p1, p2, ray) => {
                //     let hit = this.scene.pickWithRay(ray);
                //     // console.log(hit)
                    console.log(2333)
                })
            },
            loadModel (name) {``
                let that = this
                return SceneLoader.ImportMeshAsync(null, that.source, name, that.scene)
            },
            loadScene () {
                let that = this
                const canvas = this.$refs.canvas
                const engine = new Engine(canvas, true, {
                    preserveDrawingBuffer: true,
                    stencil: true
                });
                const scene = new Scene(engine);
                // scene.createDefaultVRExperience({ useMultiview: true });
                scene.clearColor = Color3.White()

                const camera = new FreeCamera("camera1", new Vector3(0, 5, -10), scene);
                camera.setTarget(new Vector3(0, 0, 0))
                camera.attachControl(canvas, true);

                const light = new HemisphericLight("light", new Vector3(0, 1, 0), scene);
                light.intensity = 1.2

                const highlight = new HighlightLayer("hl1", scene);
                highlight.innerGlow = true
                highlight.outerGlow = true

                engine.runRenderLoop(() => {
                    scene.render();
                });

                this.scene = scene
                this.engine = engine
                this.highlight = highlight

                let sceneConfig = null, models = []
                this.meshes = []
                try {
                    sceneConfig = this.$store.state.setting.scene
                    models = sceneConfig.models || []
                    // models = models.filter(item => item === "interior.glb") || []
                }
                catch (err) {
                    this.loadingMessage = this.$t("label.dashboard.air.noAvailableModels")
                }

                Promise.all(models.map(item => this.loadModel(item))).then(results => {
                    that.meshes = results.reduce((res, item) => res.concat(item.meshes || []), [])
                    that.loadEnvironment()
                    that.loadEvents()
                    that.getHierarchy()
                    that.loading = false
                }).catch(err => {
                    this.loadingMessage = this.$t("label.dashboard.air.loadingError")
                })
            },
            loadEnvironment () {
                let scene = this.scene
                let camera = this.scene.activeCamera
                this.boundingBox = scene.getWorldExtends()
                let { min, max } = this.boundingBox

                let center = Vector3.Center(min, max)
                let zoomScale = 0.8
                camera.inertia = 0.6
                camera.position = new Vector3(
                    // max.x,
                    max.x + (max.x - min.x) * zoomScale,
                    // (max.x + min.x) / 2,
                    // max.y,
                    max.y + (max.y - min.y) * zoomScale,
                    // (max.y + min.y) / 2,
                    // max.z,
                    max.z + (max.z - min.z) * zoomScale,
                    // (max.z + min.z) / 2,
                )
                camera.setTarget(Vector3.Center(min, max));
                const ground = MeshBuilder.CreatePlane("ground", { size: Math.max(max.x - min.x, max.z - min.z) * 100 }, scene);
                let material = new StandardMaterial("box-material", scene);
                material.diffuseColor = Color3.FromHexString("#CCCCCC");
                ground.material = material;
                ground.position = new Vector3(0, min.y, 0)
                ground.rotate(new Vector3(1, 0, 0), Math.PI / 2)
                ground.receiveShadows = true
                ground.isPickable = false
                // let shadowGenerator = new ShadowGenerator(1024, light)
                // shadowGenerator.getShadowMap().renderList = shadowGenerator.getShadowMap().renderList.concat(scene.meshes);
                // scene.fogMode = Scene.FOGMODE_LINEAR

                let diameter = max.subtract(min).length()

                const boundingSphere = MeshBuilder.CreateSphere("boundingSphere", {
                    diameter: diameter * 5,
                    sideOrientation: 1
                })

                boundingSphere.isPickable = false
                boundingSphere.visibility = 0
                material = new StandardMaterial("sphere-material", scene);
                material.diffuseColor = Color3.White();
                boundingSphere.material = material;
                boundingSphere.position = center

                scene.collisionsEnabled = true
                ground.checkCollisions = true
                boundingSphere.checkCollisions = true
                camera.checkCollisions = true

                scene.fogColor = Color3.White();
                scene.fogDensity = 0.01;
                scene.fogStart = diameter / 2
                scene.fogEnd = diameter
            },
            loadEvents () {
                // this.scene.onPointerPick = (event, pickInfo) => {
                //     this.highlightSelectedMesh(this.meshes, pickInfo.pickedMesh)
                // }
            },
            resizeScene () {
                if (this.engine) {
                    this.engine.resize()
                }
            },
            selectInstance (data, node, elem) {
                if (data.poi) {
                    this.selectedNode = data
                    this.showInfo = true
                }
                // 根据配置结果，调整观察视点
                if (data.viewPoint.pos) {
                    let viewPoint = data.viewPoint
                    let camera = this.scene.activeCamera
                    camera.position = new Vector3(viewPoint.pos.x, viewPoint.pos.y, viewPoint.pos.z)
                    camera.rotation = new Vector3(viewPoint.rot.x, viewPoint.rot.y, viewPoint.rot.z)
                }
            },
            getHierarchy () {
                getHierarchy().then(result => {
                    this.hierarchy = result.data
                    let root = this.hierarchy.find(item => item.type === "大楼")
                    if (root) {
                        this.selectInstance(root)
                    }
                })
            },
            addEventListeners () {
                window.addEventListener("resize", this.resizeScene)
            },
            removeEventListeners () {
                window.removeEventListener("resize", this.resizeScene)
            }
        },
        mounted() {
            this.loadScene()
            this.addEventListeners()
        },
        beforeDestroy() {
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
<style scoped lang="scss">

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