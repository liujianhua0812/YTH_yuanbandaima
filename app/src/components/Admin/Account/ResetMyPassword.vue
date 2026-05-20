<template>
  <el-dialog append-to-body width="438px" class="resetPwd ac-dlg" :title="title" :visible.sync="dialogVisibility" @close="close">
    <el-form label-position="top" :model="formData" ref="accountForm" :rules="rules">
        <el-form-item :label="$t('form.account.oldPassword.label')" prop="password" :label-width="formLabelWidth">
            <el-input v-model="formData.password" :placeholder="$t('form.account.oldPassword.placeholder')" type="password" show-password></el-input>
        </el-form-item>
      <el-form-item :label="$t('form.account.password.label')" prop="password" :label-width="formLabelWidth">
        <el-input v-model="formData.newPassword" :placeholder="$t('form.account.password.placeholder')" type="password" show-password></el-input>
      </el-form-item>
      <el-form-item :label="$t('form.account.confirmPassword.label')" prop="confirmPassword" :label-width="formLabelWidth">
        <el-input v-model="formData.confirmPassword" :placeholder="$t('form.account.confirmPassword.placeholder')" type="password" show-password></el-input>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="close">{{$t("action.cancel")}}</el-button>
      <el-button type="primary" @click="submit">{{$t("action.submit")}}</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { updatePassword } from "@/assets/js/api/accounts";

  export default {
    name: "ResetMyPassword",
    props: {
      dialogId: String,
      dialogVisibility: Boolean
    },
    computed: {
      rules () {
        let that = this
        return {
          password: [
            { required: true, trigger: ['change', 'blur'], message: this.$t('form.account.password.error.empty') }
          ],
          newPassword: [
              { required: true, trigger: ['change', 'blur'], message: this.$t('form.account.password.error.empty') },
              { type: 'string', min: 6, trigger: ['change', 'blur'], message: this.$t('form.account.password.error.short') },
              { type: 'string', max: 32, trigger: ['change', 'blur'], message: this.$t('form.account.password.error.long') }
          ],
          confirmPassword: [
            { required: true, trigger: ['change', 'blur'], message: this.$t('form.account.confirmPassword.error.empty') },
            {
              validator (rule, value, callback) {
                if (value === that.formData.newPassword) {
                  return callback()
                }
                else {
                  return callback(new Error(that.$t('form.account.confirmPassword.error.mismatch')))
                }
              },
              trigger: ['change', 'blur']
            }
          ],
        }
      }
    },
    data() {
      return {
        title: this.$t('form.title.resetPassword') ,
        formLabelWidth: "140px",
        formData: {
          password: '',
          newPassword: '',
          confirmPassword: ''
        }
      }
    },
    methods: {
      close() {
        this.$emit('action-finished', this.dialogId, false)
      },
      submit() {
        this.$refs.accountForm.validate(valid => {
          if (valid) {
              updatePassword(this.formData).then(() => {
                  this.$message({
                      message: this.$t("message.account.passwordReset"),
                      type: 'success',
                      showClose: true,
                      duration: 2000
                  })
                  this.$emit('action-finished', this.dialogId, true)
              })
          }
        })
      }
    }
  }
</script>

<style scoped>
  .resetPwd.el-dialog {
    background: #fff !important;
  }

  .resetPwd.el-input__inner {
    background-color: #fff !important;
    border: 1px solid #dcdfe6 !important;
  }
</style>
