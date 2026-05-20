const LayoutPage = () => import("@/components/Admin/Layout/Layout.vue")
const HomePage = () => import("@/components/Admin/HomePage.vue")
const DailyReportPage = () => import("@/components/Admin/DailyReportList.vue")
const MonthlyReportPage = () => import("@/components/Admin/MonthlyReportList.vue")
const URSReportPage = () => import("@/components/Admin/URSReportList.vue")
const EnvironmentReportPage = () => import("@/components/Admin/EnvironmentReportList.vue")
const SecurityReportPage = () => import("@/components/Admin/SecurityReportList.vue")
const ProcessDiagramList = () => import("@/components/Admin/ProcessDiagramList.vue")
const ProcessDiagramDetail = () => import("@/components/Admin/ProcessDiagramDetail.vue")
const RoamingList = () => import("@/components/Admin/RoamingList.vue")
const RoamingDetail = () => import("@/components/Admin/RoamingDetail.vue")
const RoamingEditor = () => import("@/components/Admin/RoamingEditor.vue")
const PrivilegePage = () => import("@/components/Admin/PrivilegePage.vue")
const AccountPage = () => import("@/components/Admin/AccountPage.vue")
const ModelPageBackup = () => import("@/components/Admin/ModelPageBackup.vue")
const ModelPage = () => import("@/components/Admin/ModelPage.vue")
const ModelDetailPage = () => import("@/components/Admin/ModelDetailPage.vue")
const InstanceListPage = () => import("@/components/Admin/InstanceListPage.vue")
const InstanceDetailPage = () => import("@/components/Admin/InstanceDetailPage.vue")
const CCTVPage = () => import("@/components/Admin/CCTVPage.vue")
const DataTablePage = () => import("@/components/Admin/DataTablePage.vue")
const MediaPage = () => import("@/components/Admin/MediaPage.vue")
const PidEditPage = () => import("@/components/Admin/PidEditPage.vue")
const BIDashboard = () => import("@/components/Admin/BIDashboard.vue")
const BITemplates = () => import("@/components/Admin/BITemplates.vue")
const AlertListPage = () => import("@/components/Admin/AlertListPage.vue")
const SettingPage = () => import("@/components/Admin/SettingPage.vue")

export default {
    path: "/admin",
    component: LayoutPage,
    children: [
        {
            path: '',
            name: "AdminHome",
            component: HomePage,
            meta: {
                signInRequired: true
            }
        },{
            path: 'setting',
            name: "SettingPage",
            component: SettingPage,
            meta: {
                signInRequired: true,
                superOnly: true
            }
        },
        {
            path: '/data/media',
            name: "MediaPage",
            component: MediaPage,
            meta: {
                superOnly: false,
                auth: {resources: 'Data'}
            }
        },
        {
            path: '/data/report/monthly',
            name: "MonthlyReportPage",
            component: MonthlyReportPage,
            meta: {
                superOnly: false,
                auth: {resources: 'MonthlyReport'}
            }
        },
        {
            path: '/data/model/',
            name: "ModelListPage",
            component: ModelPage,
            meta: {
                superOnly: false,
                auth: {resources: 'Model'}
            },
            children: [
                {
                    path: ':modelId',
                    name: "ModelDetailPage",
                    component: ModelDetailPage,
                    meta: {
                        superOnly: false,
                        auth: {resources: 'Model'}
                    },
                },
                {
                    path: ':modelId/instance',
                    name: "InstanceListPage",
                    component: InstanceListPage,
                    meta: {
                        superOnly: false,
                        auth: {resources: 'ModelInstance'}
                    },
                },
                {
                    path: ':modelId/instances/:instanceId',
                    name: "InstanceDetailPage",
                    component: InstanceDetailPage,
                    meta: {
                        superOnly: false,
                        auth: {resources: 'ModelInstance'}
                    },
                },
            ]
        },
        {
            path: '/data/pid/:modelId/edit',
            name: "PidEdit",
            component: PidEditPage,
            meta: {
                superOnly: false,
                hideSideBar: true,
                auth: {resources: 'Model'}
            }
        },
        {
            path: '/data/table/',
            name: "DataTablePage",
            component: DataTablePage,
            meta: {
                superOnly: false,
                auth: {resources: 'Model'}
            }
        },
        {
            path: '/data/cctv/',
            name: "CCTVPage",
            component: CCTVPage,
            meta: {
                superOnly: false,
                auth: {resources: 'CCTV'}
            }
        },
        {
            path: '/data/privilege',
            name: "privilege",
            component: PrivilegePage,
            meta: {
                superOnly: false,
                auth: {resources: 'Privilege'}
            }
        },
        {
            path: '/data/account',
            name: "accounts",
            component: AccountPage,
            meta: {
                superOnly: false,
                auth: {resources: 'Account'}
            }
        },
        {
            path: 'alert',
            name: "AlertListPage",
            component: AlertListPage,
            meta: {
                superOnly: false,
                auth: {resources: 'Alert'}
            }
        },
        {
            path: '/bieditor/dashboard',
            name: "BIDashboard",
            component: BIDashboard,
            meta: {
                superOnly: false,
                auth: {resources: 'BIDashboard'}
            }
        },
        {
            path: '/bieditor/template',
            name: "BITemplates",
            component: BITemplates,
            meta: {
                superOnly: false,
                auth: {resources: 'BITemplates'}
            }
        }
    ]
}
