<template>
    <div class="full m-l-20">
        <vgis-breadscrumb :navs="navs"></vgis-breadscrumb>
        <el-card style="min-height: calc(100% - 35px);" shadow="none">
            <div class="flex align-items-center justify-content-between m-b-20">
                <h3>月报记录</h3>
                <div>
                    <el-popover v-auth="{ resources: 'MonthlyReport', action: 'Admin' }" trigger="click" width="300"
                                ref="uploadElectricity">
                        <el-form @submit.native.prevent label-position="top">
                            <el-form-item size="small" :label="$t('form.report.report.label')">
                                <el-upload action="#" :multiple="false" :auto-upload="false" :show-file-list="false"
                                           :on-change="selectReport">
                                    <el-button size="small" type="default">{{ $t("form.report.report.placeholder") }}
                                    </el-button>
                                    <div slot="tip" class="el-upload__tip" v-if="formData.report">
                                        {{ formData.report.name }}
                                    </div>
                                </el-upload>
                            </el-form-item>
                            <el-button v-loading="loading" type="primary" @click="uploadElectricity">{{ $t("action.submit") }}</el-button>
                        </el-form>
                        <el-button slot="reference" type="primary" size="small">{{ $t("action.uploadElectricity") }}</el-button>
                    </el-popover>
                    <el-popover v-auth="{ resources: 'MonthlyReport', action: 'Admin' }" trigger="click" width="300"
                                ref="uploadEnergy">
                        <el-form @submit.native.prevent label-position="top">
                            <el-form-item size="small" :label="$t('form.report.report.label')">
                                <el-upload action="#" :multiple="false" :auto-upload="false" :show-file-list="false"
                                           :on-change="selectReport">
                                    <el-button size="small" type="default">{{ $t("form.report.report.placeholder") }}
                                    </el-button>
                                    <div slot="tip" class="el-upload__tip" v-if="formData.report">
                                        {{ formData.report.name }}
                                    </div>
                                </el-upload>
                            </el-form-item>
                            <el-button v-loading="loading" type="primary" @click="uploadEnergy">{{ $t("action.submit") }}</el-button>
                        </el-form>
                        <el-button class="m-l-10" slot="reference" type="primary" size="small">{{ $t("action.uploadEnergy") }}</el-button>
                    </el-popover>
                </div>
            </div>
            <el-table border header-cell-class-name="table-header-cell" cell-class-name="table-cell"
                      :data="calendarData">
                <el-table-column label="Year">
                    <template slot-scope="{ row }">
                        <div class="text-bold">{{ row.year }}</div>
                    </template>
                </el-table-column>
                <el-table-column v-for="(month, index) in months" :key="month" :label="month">
                    <template slot-scope="{ row }">
                        <p class="p-t-10 m-b-0">
                            {{ new Date(row.year, index, 1).format('yyyy-MM') }}
                        </p>
                        <p class="text-info flex align-items-center">
                            {{$t("label.monthlyReport.electricity")}}
                            <b class="text-success m-l-5" v-if="(monthlyStat[new Date(row.year, index, 1).format('yyyy-MM')] || {}).electricity">✔</b>
                            <b class="text-danger el-icon-close text-bold m-l-5" v-else></b>
                        </p>
                        <p class="text-info flex align-items-center">
                            {{$t("label.monthlyReport.electricityComponent")}}
                            <b class="text-success m-l-5" v-if="(monthlyStat[new Date(row.year, index, 1).format('yyyy-MM')] || {}).electricityComponent">✔</b>
                            <b class="text-danger el-icon-close text-bold m-l-5" v-else></b>
                        </p>
                        <p class="text-info flex align-items-center">
                            {{$t("label.monthlyReport.gas")}}
                            <b class="text-success m-l-5" v-if="(monthlyStat[new Date(row.year, index, 1).format('yyyy-MM')] || {}).gas">✔</b>
                            <b class="text-danger el-icon-close text-bold m-l-5" v-else></b>
                        </p>
                        <p class="text-info flex align-items-center">
                            {{$t("label.monthlyReport.water")}}
                            <b class="text-success m-l-5" v-if="(monthlyStat[new Date(row.year, index, 1).format('yyyy-MM')] || {}).water">✔</b>
                            <b class="text-danger el-icon-close text-bold m-l-5" v-else></b>
                        </p>
                        <p class="text-info flex align-items-center">
                            {{$t("label.monthlyReport.hotWater")}}
                            <b class="text-success m-l-5" v-if="(monthlyStat[new Date(row.year, index, 1).format('yyyy-MM')] || {}).hotWater">✔</b>
                            <b class="text-danger el-icon-close text-bold m-l-5" v-else></b>
                        </p>
                    </template>
                </el-table-column>
            </el-table>
        </el-card>
    </div>
</template>

<script>
import VgisBreadscrumb from "../Standard/vgis-breadscrumb"
import {
    getMonthlyReport,
    getMonthlyReports,
    uploadMonthlyReport,
    removeMonthlyReport
} from "@/assets/js/api/monthly-report";
import {getTableRecords} from "@/assets/js/api/hierarchy";

export default {
    name: "MonthlyReportList",
    components: {
        VgisBreadscrumb
    },
    computed: {
        monthlyStat () {
            let result = {}
            for(let i = 0; i < this.electricity.length; i++) {
                let record = this.electricity[i]
                if (!result[new Date(record.time).format("yyyy-MM")]) {
                    result[new Date(record.time).format("yyyy-MM")] = {}
                }
                result[new Date(record.time).format("yyyy-MM")].electricity = true
            }
            for(let i = 0; i < this.water.length; i++) {
                let record = this.water[i]
                if (!result[new Date(record.time).format("yyyy-MM")]) {
                    result[new Date(record.time).format("yyyy-MM")] = {}
                }
                result[new Date(record.time).format("yyyy-MM")].water = true
            }
            for(let i = 0; i < this.hotWater.length; i++) {
                let record = this.hotWater[i]
                if (!result[new Date(record.time).format("yyyy-MM")]) {
                    result[new Date(record.time).format("yyyy-MM")] = {}
                }
                result[new Date(record.time).format("yyyy-MM")].hotWater = true
            }
            for(let i = 0; i < this.gas.length; i++) {
                let record = this.gas[i]
                if (!result[new Date(record.time).format("yyyy-MM")]) {
                    result[new Date(record.time).format("yyyy-MM")] = {}
                }
                result[new Date(record.time).format("yyyy-MM")].gas = true
            }
            for(let i = 0; i < this.componentUsage.length; i++) {
                let record = this.componentUsage[i]
                if (record.Month) {
                    if (!result[new Date(record.Year, record.Month - 1).format("yyyy-MM")]) {
                        result[new Date(record.Year, record.Month - 1).format("yyyy-MM")] = {}
                    }
                    result[new Date(record.Year, record.Month - 1).format("yyyy-MM")].electricityComponent = true
                }
            }
            return result
        }
    },
    data() {
        return {
            loading: false,
            navs: [{
                name: this.$t("menu.home"),
                url: '/admin'
            }, {
                name: this.$t("menu.monthlyReport")
            }],
            componentUsage: [],
            electricity: [],
            water: [],
            hotWater: [],
            gas: [],
            filter: {
                startAt: '',
                endAt: ''
            },
            months: [
                this.$t("dict.month.jan"),
                this.$t("dict.month.feb"),
                this.$t("dict.month.mar"),
                this.$t("dict.month.apr"),
                this.$t("dict.month.may"),
                this.$t("dict.month.jun"),
                this.$t("dict.month.jul"),
                this.$t("dict.month.aug"),
                this.$t("dict.month.sep"),
                this.$t("dict.month.oct"),
                this.$t("dict.month.nov"),
                this.$t("dict.month.dec")
            ],
            calendarData: ((startY, endY) => {
                let result = []
                for (let i = endY; i >= startY; i--) {
                    result.push({year: i})
                }
                return result
            })(2010, new Date().getFullYear()),
            formData: {
                report: ''
            },
            visible: false,
            reports: {}
        }
    },
    methods: {
        selectReport(file) {
            if (!['XLSX', 'XLSM'].includes(file.name.substr(file.name.length - 4, 4).toUpperCase()) && file.name.substr(file.name.length - 3, 3).toUpperCase() !== 'XLS') {
                this.$message({
                    type: 'error',
                    message: this.$t("form.report.report.error.xlsxOnly"),
                    showClose: true
                })
            } else {
                this.formData.report = file.raw
            }
            return false
        },
        uploadElectricity(date) {
            if (this.loading) return
            if (!this.formData.report) {
                return this.$message({
                    type: 'error',
                    message: this.$t('form.report.report.error.empty'),
                    showClose: true
                })
            }
            this.loading = true
            this.formData.type = "electricity"
            uploadMonthlyReport(this.formData).then(result => {
                this.$message({
                    type: 'success',
                    message: this.$t('message.report.uploaded'),
                    showClose: true
                })
                this.$refs.uploadElectricity.showPopper = false
                this.loading = false
                this.refresh()
            }).catch(err => {
                this.loading = false
            })
        },
        uploadEnergy(date) {
            if (this.loading) return
            if (!this.formData.report) {
                return this.$message({
                    type: 'error',
                    message: this.$t('form.report.report.error.empty'),
                    showClose: true
                })
            }
            this.loading = true
            this.formData.type = "energy"
            uploadMonthlyReport(this.formData).then(result => {
                this.$message({
                    type: 'success',
                    message: this.$t('message.report.uploaded'),
                    showClose: true
                })
                this.$refs.uploadEnergy.showPopper = false
                this.loading = false
                this.refresh()
            }).catch(err => {
                this.loading = false
            })
        },
        remove(date) {
            this.$confirm(this.$t("message.shared.confirm"), this.$t("message.shared.warning"), {
                confirmButtonText: this.$t("action.confirm"),
                cancelButtonText: this.$t("action.cancel"),
                type: 'warning'
            }).then(() => {
                removeMonthlyReport(date).then(result => {
                    this.$message({
                        type: 'success',
                        message: this.$t("message.report.deleted"),
                        showClose: true
                    })
                    this.refresh()
                })
            })
        },
        refresh() {
            getMonthlyReports().then(result => {
                this.componentUsage = result.data.components
                this.electricity = result.data.electricity
                this.gas = result.data.gas
                this.water = result.data.water
                this.hotWater = result.data.hotWater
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
