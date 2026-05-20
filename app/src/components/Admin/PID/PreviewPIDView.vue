<template>
  <el-dialog custom-class="svg-dialog" :visible.sync="dialogVisibility" :before-close="close" title="Preview" top="4vh">
    <div class="svg-c">
      <DynamicPID :model="model"/>
    </div>
    <el-footer class="svg-pre-footer">
      <el-button @click="close" type="primary" size="small">Close</el-button>
    </el-footer>
  </el-dialog>
</template>

<script>

import DynamicPID from "./DynamicPID";

export default {
  name: "PreviewPIDView",
  props: {
    dialogVisibility: Boolean,
    dialogId: String,
    model: String,
  },
  data() {
    return {};
  },
  components: {DynamicPID},
  methods: {
    close() {
      this.$emit('action-finished', false, this.dialogId)
    },
  },
  mounted() {
  }
}
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  width: fit-content;
}

.svg-c {
  position: relative;
  display: flex;
  height: 723px;
  width: 1291px;
  overflow: scroll;
  border: 1px solid #e5e3e3;
  border-radius: 12px;
  justify-content: center;
}

.svg-pre-footer {
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
