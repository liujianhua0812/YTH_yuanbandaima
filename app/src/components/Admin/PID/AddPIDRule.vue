<template>
  <el-dialog top="5%" width="60%" v-auth="{ resources: 'Model', action: 'Admin' }" :title="data.target?'Edit':'Add'"
             :visible.sync="dialogVisibility" :before-close="close">
    <el-steps :active="active" :align-center="true">
      <el-step>
        <div slot="icon">
          <span class="pointer" @click="pr">1</span>
        </div>
        <div slot="title">
          <span class="pointer" @click="pr">Select</span>
        </div>
      </el-step>
      <el-step title="Transform">
        <div slot="icon"><span class="pointer" @click="ne">2</span></div>
        <div slot="title"><span class="pointer" @click="ne">Transform</span></div>
      </el-step>
    </el-steps>
    <div v-show="active===0">
      <SelectDataView :selected="data.source||{}" @next="next"></SelectDataView>
    </div>
    <div v-show="active===1">
      <TransformDataView :editData="data.target||{}" :info="data.attribute" :source="nowSelect||{}" @back="back"
                         @finished="finished"></TransformDataView>
    </div>
  </el-dialog>
</template>

<script>
import TransformDataView from "./TransformDataView";
import SelectDataView from "./SelectDataView"

export default {
  name: "AddPIDRule",
  props: {
    dialogId: String,
    dialogVisibility: Boolean,
    model: {
      type: Object,
      default: () => {
      }
    },
  },
  components: {
    SelectDataView,
    TransformDataView
  },
  data() {
    return {
      active: 0,         //步骤数
      nowSelect: {},
      data: {}
    }
  },
  created() {
    this.data = Object.assign({}, this.model)
    this.nowSelect=this.data.source
  },
  methods: {
    finished(result) {
        let div = document.getElementById(`${this.data.attribute.sourceId}`)

        let push = div.getAttribute('relations') ? JSON.parse(div.getAttribute('relations')) : {}
        if (this.data.target) {
          // //  编辑
          for (let i = 0; i < push[this.data.attribute.name].length; i++) {
            //判断编辑的是哪个规则
            if (JSON.stringify(this.model) === JSON.stringify(push[this.data.attribute.name][i])) {
              push[this.data.attribute.name][i]=Object.assign({},result)
            }
          }
          div.setAttribute('relations', JSON.stringify(push))
          this.$message.success({
            type: 'success',
            message: 'Modification succeeded'
          })

        } else {
          //新增规则
          push[this.model.attribute.name] ? push[this.model.attribute.name].push(result) : push[this.model.attribute.name] = [result]
          div.setAttribute('relations', JSON.stringify(push))
          this.$message.success({
            type: 'success',
            message: 'Successfully added'
          })

        }


        this.$emit('action-finished', false, this.dialogId)


    },
    close() {
      this.$confirm('Change not saved, are you sure?', 'Exit', {
        confirmButtonText: 'Yes',
        cancelButtonText: 'No',
        type: 'warning'
      }).then(() => {
        this.$emit('action-finished', false, this.dialogId)
      }).catch(()=>{})
    },
    ne() {

      this.data.target ? this.active = 1 : ''
    },
    pr() {
      this.active = 0
    },
    next(data) {
      //绑定数据后赋值，进入第二步骤
      this.nowSelect = data
      this.active > 1 ? this.active = 0 : this.active++
    },
    back() {
      //返回第一步骤
      this.active < 0 ? this.active = 0 : this.active--
    },

  },

}
</script>

<style lang="scss" scoped>

* {

  font-family: 'HarmonyOS_Sans';
}

:deep(.el-dialog) {
  border-radius: 10px !important;
}
</style>
