<template>
  <div class="full m-l-20">
    <vgis-breadscrumb :navs="navs"></vgis-breadscrumb>
    <el-card style="min-height: calc(100% - 35px);" shadow="none">
      <div class="flex align-items-center justify-content-between m-b-25 m-t-0">
        <div class="flex align-items-center">
          <el-input class="filter" style="width: 213px;" clearable placeholder="Search by name" v-model="filter.name"
                    @clear="refresh" @keyup.enter.native="refresh">
            <template slot="append">
              <el-button type="primary" icon="el-icon-search" @click="refresh"></el-button>
            </template>
          </el-input>
        </div>
        <el-popover v-auth="{ resources: 'Process Diagram', action: 'Admin' }" trigger="manual" width="300" v-model="visible">
          <el-form @submit.native.prevent label-position="top">
            <el-form-item size="small" label="Name">
              <el-input placeholder="Input Diagram Name" v-model="formData.name"></el-input>
            </el-form-item>
            <el-form-item size="small" label="SVG">
              <el-upload action="#" :multiple="false" :auto-upload="false" :show-file-list="false"
                         :on-change="selectPID">
                <el-button size="small" type="default">Select a File</el-button>
                <div slot="tip" class="el-upload__tip" v-if="formData.pid">{{formData.pid.name}}</div>
              </el-upload>
            </el-form-item>
            <el-button type="primary" @click="upload">Submit</el-button>
          </el-form>
          <el-button slot="reference" type="primary" plain icon="el-icon-upload2" @click="visible = !visible">Upload</el-button>
        </el-popover>
      </div>
      <el-table :data="diagrams" header-cell-class-name="table-header-cell" cell-class-name="table-cell">
        <el-table-column label="Name" prop="name"></el-table-column>
        <el-table-column label="Uploaded At">
          <template slot-scope="scope">
            {{new Date(scope.row.createdAt).format('dd/MM/yyyy hh:mm:ss')}}
          </template>
        </el-table-column>
        <el-table-column width="200px" label="Action">
          <template slot-scope="scope">
            <el-button icon="el-icon-view" plain size="mini" type="primary" @click="viewDetail(scope.row)">View</el-button>
            <el-button icon="el-icon-delete" v-auth="{ resources: 'Process Diagram', action: 'Admin' }" plain size="mini" type="danger" @click="remove(scope.row)">Delete
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>

  import {validate} from "../../utils";
  import VgisBreadscrumb from "../Standard/vgis-breadscrumb"
  import { getDiagrams, removeDiagram, uploadPID } from "../../assets/js/api/pid";

  export default {
    name: "ProcessDiagramList",
    components: {
      VgisBreadscrumb
    },
    data() {
      return {
        navs: [{
          name: 'Home',
          url: '/admin'
        }, {
          name: 'Process Diagram'
        }],
        filter: {
          name: '',
        },
        formData: {
          name: '',
          pid: ''
        },
        visible: false,
        diagrams: []
      }
    },
    methods: {
      validate,
      selectPID(file) {
        if (file.name.substr(file.name.length - 3, 3) !== 'svg') {
          this.$message({
            type: 'error',
            message: 'SVG format only.',
            showClose: true
          })
        }
        else {
          this.formData.pid = file.raw
        }
        return false
      },
      upload() {
        uploadPID(this.formData).then(result => {
          this.$message({
            type: 'success',
            message: 'Diagram uploaded successfully.',
            showClose: true
          })
          this.visible = false
          this.refresh()
        })
      },
      viewDetail(pid) {
        this.$router.push({ name: 'ProcessDiagramDetail', params: { diagramId: pid.name } })
      },
      remove(pid) {
        this.$confirm('Action cannot be reversed, are you sure?', 'Warning', {
          confirmButtonText: 'Confirm',
          cancelButtonText: 'Cancel',
          type: 'warning'
        }).then(() => {
          removeDiagram(pid.id).then(result => {
            this.$message({
              type: 'success',
              message: 'Diagram deleted successfully.',
              showClose: true
            })
            this.refresh()
          })
        })
      },
      refresh() {
        getDiagrams(this.filter).then(result => {
          this.diagrams = result.data
        })
      }
    },
    created() {
      this.refresh()
    }
  }
</script>

<style scoped>

</style>
