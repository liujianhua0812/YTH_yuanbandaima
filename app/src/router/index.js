import Vue from "vue";
import Router from "vue-router";
import AdminRoutes from './admin'
import {getUserInfo, getUserStatus} from "@/assets/js/api/sso";
import { validate } from "@/utils";
import store from '../store'
import config from "../config";

const SignIn = () => import("@/views/SignIn")
const ErrorPage = () => import("@/views/Error")
const BIPanel = () => import("@/components/Layout/BIPanel")
const OverviewDashboard = () => import("@/views/Overview")
const MapTool = () => import("@/components/Maps/Babylon3D")

const UnityMapTool = () => import("@/components/Maps/Unity3DMap")
const ElectricityDashboard = () => import("@/views/Electricity")
const AirQualityDashboard = () => import("@/views/AirQuality")

Vue.use(Router);

let router = new Router({
  mode: 'history',
  routes: [
    {
      path: "/map",
      component: MapTool
    },
    {
      path: "/u3d",
      component: UnityMapTool
    },
    {
      path: "/",
      component: BIPanel,
      children: [{
        path: '',
        name: "Overview",
        component: OverviewDashboard,
        meta: {
          superOnly: false,
          auth: {
            resources: "Overview"
          }
        }
      }, {
        path: "electricity",
        name: "Electricity",
        component: ElectricityDashboard,
        meta: {
          superOnly: false,
          auth: {
            resources: "Electricity"
          }
        }
      }, {
        path: "air",
        name: "AirQuality",
        component: AirQualityDashboard,
        meta: {
          superOnly: false,
          auth: {
            resources: "Air"
          }
        }
      }]
    },
    {
      path: "/sign_in",
      name: "SignInPage",
      component: SignIn
    }, {
      path: "/error",
      name: "ErrorPage",
      component: ErrorPage,
      props: (route) => ({
        redirectUri: route.query.redirectUri
      }),
    },
    AdminRoutes,
    {
      path: "*",
      redirect: '/'
    }
  ]
});


function isSignInPage (route) {
  return route.name === 'SignInPage'
}

function checkCode (route) {
  let code = route.query.code
  return !!code
}

function launchSSO (next) {
  if (!config.sso.enabled) {
    return next({ name: 'SignInPage' })
  }
  let query = {
    client_id: config.sso.appID,
    redirect_uri: encodeURIComponent(config.sso.callback),
    response_type: 'code',
    oauth_timestamp: new Date().getTime()
  }
  window.location.href = `${config.sso.host}/esc-sso/oauth2.0/authorize?${Object.entries(query).map(item => item.join('=')).join('&')}`
}

function getUser (route) {
  let code = route.query.code
  let redirect_uri = config.sso.callback
  return getUserInfo({ code, redirect_uri: redirect_uri })
}

function redirectTarget (route, next) {
  if (validate(store.state.user, route.meta.auth, route.meta.superOnly, route.meta.signInRequired)) {
    return next()
  }
  else if (route.name !== 'SignInPage') {
    return next({ name: 'SignInPage' })
  }
  else {
    return next()
  }
}

router.beforeEach((to, from, next) => {
  if(!isSignInPage(to)) {
    getUserStatus().then(result => {
      if (result.data) {
        store.commit('updateUserState', result.data)
        //this.verified = true
        redirectTarget(to, next)
      }
      else if (checkCode(to)) {
        getUser(to).then(user => {
          if (user.code === 200) {
            getUserStatus().then(result => {
              store.commit('updateUserState', result.data)
              redirectTarget(to, next)
            })
          }
          else {
            return next({
              name: 'ErrorPage',
              params: { msg: user.msg },
              query: { redirectUri: '/sign_in' }
            })
          }
        }).catch(err => {
          return next({
            name: 'ErrorPage',
            params: { msg: err.msg },
            query: { redirectUri: '/sign_in' }
          })
        })
      }
      else {
        launchSSO(next)
      }
    })
  }
  else {
    return next()
  }
})

export default router
