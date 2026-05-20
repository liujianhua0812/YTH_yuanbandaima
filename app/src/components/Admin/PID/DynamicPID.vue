<template>
  <div id="dynamic_pid" class="dynamic_pid" ref="svgPid" v-html="model"></div>
</template>

<script>

import {getNodeDetail, getSeriesLatestValues, getStaticAttributeValues} from "../../../assets/js/api/hierarchy";

export default {
  name: "DynamicPID",
  props: {
    model: String,
  },
  data() {
    return {
      equipment: {},
      loopIds: [],
      allRelations: [],
    };
  },
  components: {},
  computed: {},
  methods: {
    // 根据 target 传参 处理 连续-->离散 , 离散-->离散 的映射关系
    selectSection(val, target) {
      // 有映射关系
      if (target.type) {
        let arr = target.data
        if (target.type === "CtoD") {
          let inputNum = Number(val)
          for (let item of arr) {
            if (!item.range[0] && inputNum <= item.range[1]) {
              return item.target
            }
            if (!item.range[1] && inputNum >= item.range[0]) {
              return item.target
            }
            if (inputNum >= item.range[0] && inputNum <= item.range[1]) {
              return item.target
            }
          }
          return target.default
        }
        if (target.type === "DtoD") {
          for (let item of arr) {
            if (item.source === val) {
              return item.target
            }
          }
          return target.default
        }
        if (target.type === "CtoC" || target.type === "Custom") {
          let cToCFunction = new Function('return ' + target.data)
          return cToCFunction()(val)
        }
      }
      // or...
      else {
        return val
      }
    },
    // 给 svg 元素赋样式
    assignmentAttr(firstRelation, data) {
      for (let key in firstRelation.attribute.sourceIds) {
        let attrId = firstRelation.attribute.sourceIds[key]
        let relationAttr = firstRelation.attribute.names[key]
        let attributeValue = this.selectSection(data, firstRelation.target)
        if (relationAttr === 'text') {
          let text = $(`#dynamic_pid #${this.escapeJquery(attrId)}`)[0]
          // text > tspan > t ...
          if (text.children.length) {
            text.children[0].innerHTML = attributeValue
          }
          // text > t
          else {
            text.innerHTML = attributeValue
          }
        } else {
          $(`#dynamic_pid #${this.escapeJquery(attrId)}`).attr(`${relationAttr}`, attributeValue)
        }
      }
    },
    // 收集所有映射关系
    linkData(item) {
      if (item.attr('relations')) {
        let relationObj = JSON.parse(item.attr('relations'))
        for (let attrName in relationObj) {
          // relationObj[attrName] 即为 此 attrName 属性对应的 rules 数组
          // 如果数组不为空，则取第一条 rule 即下面的 firstRelation
          if (relationObj[attrName].length) {
            let firstRelation = relationObj[attrName][0]
            this.allRelations.push(firstRelation)
          }
        }
      }
    },
    // 转义特殊字符 防止 console jquery 报错
    escapeJquery(srcString) {
      let resultStr = srcString;
      let jquerySpecialChars = ["~", "`", "@", "#", "%", "&", "=", "'", "\"", ":", ";", "<", ">", ",", "/"];
      for (let i = 0; i < jquerySpecialChars.length; i++) {
        resultStr = resultStr.replace(new RegExp(jquerySpecialChars[i],
          "g"), "\\" + jquerySpecialChars[i]);
      }
      return resultStr;
    },
    // 将 参数相同 & 计时器相同 的接口合并 减少请求次数
    reduceByParamsWithFrequency() {
      console.log('this.allRelations', this.allRelations)
      let paramMaps = []
      let resultRelations = this.allRelations.reduce((result, item) => {
        let params = this.getParams(item)
        if (paramMaps.includes(params)) {
          for (let resultItem of result) {
            if (this.getParams(resultItem) === params) {
              resultItem.attribute.names.push(item.attribute.name)
              resultItem.attribute.sourceIds.push(item.attribute.sourceId)
            }
          }
        } else {
          item.attribute.names = [item.attribute.name]
          item.attribute.sourceIds = [item.attribute.sourceId]
          result.push(item)
          paramMaps.push(params)
        }
        return result
      }, [])
      console.log('after this.allRelations', resultRelations)
      this.getAttrValues(resultRelations)
    },
    severalInterval(arr) {
      let timeLine = 0
      let notRun = true
      let loop = setInterval(() => {
        timeLine++
        console.log(timeLine)
        notRun = true
        for (let item of arr) {
          if(timeLine % item === 0 && notRun){
            console.log('once')
            notRun = false
          }
        }
      }, 1000)
      this.loopIds.push(loop)
    },
    // 根据优化后的 映射关系 去请求 接口
    getAttrValues(resultRelations) {
      for (let item of resultRelations) {
        let dataType = item.source.assort
        this[dataType](item)
        if (item.target.frequency && item.target.frequency.type) {
          let loopId = setInterval(() => {
            this[dataType](item)
          }, item.target.frequency.data * item.target.frequency.unit * 1000)
          this.loopIds.push(loopId)
        }
      }
    },
    mountDynamics() {
      let allEquipment = document.querySelectorAll('#dynamic_pid *')
      $.map(allEquipment, item => $(item)).reduce((result, item) => {
        this.linkData(item)
        return result
      }, {})
      this.reduceByParamsWithFrequency()
    },
    clearDynamics() {
      for (let item of this.loopIds) {
        clearInterval(item)
      }
    },
    Attribute(firstRelation) {
      console.log('attribute')
      getStaticAttributeValues(firstRelation.source.treeSelect.now, [firstRelation.source.name]).then(res => {
        // console.log(res.data)
        let attrValue = ''
        res.data.forEach(item => {
          if (item.name === firstRelation.source.name) {
            attrValue = item.value
          }
        })
        this.assignmentAttr(firstRelation, attrValue)
      })
    },
    Basic(firstRelation) {
      console.log('basic')
      getNodeDetail(firstRelation.source.treeSelect.now).then(res => {
        // console.log(res.data)
        let labelMap = {
          'Object name': res.data.name,
          'Object ID': res.data.instanceId,
          'Model name': res.data.model.name || '',
          'Model ID': res.data.model.modelId || '',
        }
        this.assignmentAttr(firstRelation, labelMap[firstRelation.source.name])
      })
    },
    Series(firstRelation) {
      console.log('series')
      let date = new Date()
      getSeriesLatestValues(firstRelation.source.treeSelect.now, [firstRelation.source.name], 'day', 'latest', date).then(res => {
        // console.log(res.data)
        this.assignmentAttr(firstRelation, res.data[0].value)
      })
    },
    getParams(item) {
      return item.source.treeSelect.now.toString() + item.source.name.toString() + item.target.frequency.type.toString() + item.target.frequency.data + item.target.frequency.unit
    },
  },
  mounted() {
    this.severalInterval([3, 5, 2, 7])
    this.mountDynamics()
    this.$nextTick(() => {
      this.$refs.svgPid.children[0].setAttribute("width", '100%')
      this.$refs.svgPid.children[0].setAttribute("height", '100%')
    })
  },
  beforeDestroy() {
    this.clearDynamics()
  }
}
</script>

<style lang="scss" scoped>
.dynamic_pid {
  background-color: #0c1c32;
  overflow: hidden;
  width: 100%;
}
</style>
