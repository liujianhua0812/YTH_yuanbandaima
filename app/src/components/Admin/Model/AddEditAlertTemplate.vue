<template>
  <el-dialog width="650px" v-auth="{ resources: 'Model', action: 'Admin' }" :title="title"
             :visible.sync="dialogVisibility" @close="close">
    <el-form label-position="top" :rules="rules" :model="formData" ref="alertForm">
      <el-form-item size="small" :label="$t('form.alertTemplate.name.label')">
        <el-input v-model="formData.name" :placeholder="$t('form.alertTemplate.name.placeholder')"></el-input>
      </el-form-item>
      <el-form-item size="small" :label="$t('form.alertTemplate.level.label')">
        <div class="flex align-items-center">
          <el-input-number v-model="formData.level"></el-input-number>
          <el-color-picker show-alpha :predefine="palette" class="m-l-10" v-model="formData.color"></el-color-picker>
        </div>
      </el-form-item>
      <el-form-item size="small" :label="$t('form.alertTemplate.subject.label')">
        <el-input v-model="formData.subject" :placeholder="$t('form.alertTemplate.subject.placeholder')"></el-input>
      </el-form-item>
      <el-form-item size="small" :label="$t('form.alertTemplate.template.label')">
        <rich-text-editor v-model="formData.template" :config="{ height: '200px' }"></rich-text-editor>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer text-center">
      <el-button size="small" @click="close">{{$t("action.cancel")}}</el-button>
      <el-button size="small" type="primary" @click="submit">{{$t("action.confirm")}}</el-button>
    </div>
  </el-dialog>
</template>

<script>

  import RichTextEditor from "@/components/Standard/RichTextEditor.vue";
  import config from "@/config"
  import {createAlertTemplate, updateAlertTemplate} from "@/assets/js/api/model-alert-template";

  export default {
    name: "AddEditAlertTemplate",
    props: {
      dialogId: String,
      dialogVisibility: Boolean,
      modelId: String,
      template: {
        type: Object,
        default: () => {}
      }
    },
    components: {
      RichTextEditor
    },
    computed: {
      title() {
        return !this.template.id ? this.$t("form.title.addAlertTemplate") : this.$t("form.title.editAlertTemplate")
      },
      language () {
        return this.$store.state.setting.language || "en"
      }
    },
    data() {
      return {
        formLabelWidth: "140px",
        editorKey: config.general.editorKey,
        formData: {
          name: '',
          level: 1,
          color: '#000000',
          subject: '',
          template: ''
        },
        palette: ["#FF0000", "#FFFF00", "#00FF00", "#027AFF"],
        rules: {
          name: [
            { required: true, trigger: ['change', 'blur'], message: this.$t("form.alertTemplate.name.error.empty") }
          ],
          level: [
            { required: true, trigger: ['change', 'blur'], message: this.$t("form.alertTemplate.level.error.empty") }
          ],
          color: [
            { required: true, trigger: ['change', 'blur'], message: this.$t("form.alertTemplate.color.error.empty") }
          ],
          subject: [
            { required: true, trigger: ['change', 'blur'], message: this.$t("form.alertTemplate.subject.error.empty") }
          ],
          content: [
            { required: true, trigger: ['change', 'blur'], message: this.$t("form.alertTemplate.content.error.empty") }
          ],
        }
      }
    },
    methods: {
      close() {
        this.$emit('action-finished', this.dialogId, false)
      },
      submit() {
        let formData = Object.assign({}, this.formData, {
          modelId: this.modelId
        })
        if (this.template.id) {
          updateAlertTemplate(this.modelId, this.template.id, formData).then(response => {
            this.$message({
              message: this.$t("message.alertTemplate.updated"),
              type: 'success',
              showClose: true,
              duration: 2000
            })
            this.$emit('action-finished', this.dialogId, true)
          })
        }
        else {
          createAlertTemplate(this.modelId, formData).then(response => {
            this.$message({
              message: this.$t("message.alertTemplate.created"),
              type: 'success',
              showClose: true,
              duration: 2000
            })
            this.$emit('action-finished', this.dialogId, true)
          })
        }
      }
    },
    created() {
      if (this.template.id) {
        this.formData = Object.assign({}, this.template)
      }
    }
  }
</script>
<style lang="scss" scoped>

</style>
