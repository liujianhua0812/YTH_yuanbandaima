<template>
    <div class="flex align-items-center flex-column">
        <h3 class="text-bold" :style="{ color }">{{label}}</h3>
        <div class="m-b-10" v-if="currentTemplate" :style="{ color: currentTemplate.color }">
            ●
            {{currentTemplate.name}}
        </div>
        <div class="test-result" v-if="testing && testResult">
            <div class="text-center text-bold">{{testResult.result.subject}}</div>
        </div>
        <div class="test-result m-t-5" v-if="testing && testResult">
            <div v-html="testResult.result.content"></div>
        </div>
        <el-button v-show="!testing" size="mini" type="primary" @click="editConfig">{{$t("action.configure")}}</el-button>
        <el-dialog width="800px" append-to-body :title="$t('form.title.editRule')" :visible.sync="dVisibility" @close="close">
            <el-card body-style="padding: 10px;" shadow="none" class="m-b-10 pointer" @click.native="selectTemplate(template)" v-for="template in templates" :key="template.id">
                <div class="flex align-items-center justify-content-between">
                    <h3 class="text-bold flex align-items-center">
                        <el-tag :color="template.color" size="small" class="m-r-10" :style="{ color: getLabelColor(template.color), border: 'none' }">{{template.level}}</el-tag>
                        {{template.name}}
                    </h3>
                    <i class="el-icon-circle-check text-primary text-large" v-if="currentTemplate && currentTemplate.id === template.id"></i>
                </div>
            </el-card>
            <div class="text-center m-t-10">
                <el-button type="primary" @click="close">{{$t('action.save')}}</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>

import Color from "color"
import { getAlertTemplateList } from "@/assets/js/api/model-alert-template";
import WidgetTemplate from "../../template.vue"

export default {
    name: "FireAlertTemplate",
    extends: WidgetTemplate,
    computed: {
        currentTemplate () {
            return this.templates.find(item => item.id === this.nodeConfig.templateId)
        }
    },
    data() {
        return {
            nodeConfig: {
                templateId: "",
            },
            selectedTemplate: {},
            templates: [],
            palette: ["#FF0000", "#FFFF00", "#00FF00", "#027AFF"]
        }
    },
    i18n: {
        messages: {
            en: {
                form: {
                    type: {
                        label: "Type",
                        placeholder: "Please specify alert type."
                    },
                    level: {
                        label: "Please specify alert level"
                    },
                    subject: {
                        label: "Subject",
                        placeholder: "Please specify alert subject."
                    },
                    template: {
                        label: "Content Template",
                        placeholder: "Please specify alert content template."
                    }
                }
            },
            cn: {
                form: {
                    type: {
                        label: "告警类型",
                        placeholder: "请选择告警类型。"
                    },
                    level: {
                        label: "告警层级",
                        placeholder: "请设置告警等级。"
                    },
                    subject: {
                        label: "事件摘要",
                        placeholder: "请设置事件摘要"
                    },
                    template: {
                        label: "告警内容模板",
                        placeholder: "请设置告警内容模板"
                    }
                }
            }
        }
    },
    methods: {
        getLabelColor (color) {
            let c = Color(color)
            return c.grayscale().color[0] / 255 > 0.8 ? "#000000" : "#FFFFFF"
        },
        getAlertTemplates () {
            getAlertTemplateList(this.$route.params.modelId).then(result => {
                this.templates = result.data
            })
        },
        selectTemplate (template) {
            this.selectedTemplate = template
            this.nodeConfig.templateId = template.id
        }
    },
    created() {
        this.getAlertTemplates()
    }
}
</script>

<style lang="scss" scoped>

    .test-result {
        background: #DDDDDD;
        border-radius: 3px;
        width: 100%;
    }

    .rectangle {
        width: 14px;
        height: 14px;
    }
</style>
