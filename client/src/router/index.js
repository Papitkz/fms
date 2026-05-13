import Vue from 'vue'
import VueRouter from 'vue-router'
import store from '../store'

import LoginPage from '../components/LoginPage/LoginPage'
import AccountMaster from '../components/MasterMaintenance/AccountMaster/AccountMaster'
import FilingMaster from '../components/MasterMaintenance/FilingMaster/FilingMaster'
import MasterMaintenance from '../components/Downloading/MasterMaintenance/MasterMaintenance'
import FilingUploading from '../components/Uploading/FilingUploading/FilingUploading'
import DXFUploading from '../components/Uploading/DXFUploading/DXFUploading'
import UploadingMonitoring from '../components/UploadingMonitoring/UploadingMonitoring'
import PlanMonitoring from '../components/PlanMonitoring/PlanMonitoring'
import HousePlanDownloading from '../components/Downloading/HousePlanDownloading/HousePlanDownloading'
import DataExtraction from '../components/DataExtraction/DataExtraction'
import InserttoCouchDB from '../components/InserttoCouchDB/InserttoCouchDB'
import AdminMonitoring from '../components/PlanMonitoring/AdminMonitoring.vue'
import CheckingFileEntry from '../components/CheckingFileEntry/CheckingFileEntry.vue'

Vue.use(VueRouter)

const routes = [
  { path: '/LoginPage', name: 'LoginPage', component: LoginPage },
  { path: '/CheckingFileEntry', name: 'CheckingFileEntry', component: CheckingFileEntry },
  { path: '/AccountMaster', name: 'AccountMaster', component: AccountMaster },
  { path: '/FilingMaster', name: 'FilingMaster', component: FilingMaster },
  { path: '/', name: 'FilingUploading', component: FilingUploading },
  { path: '/UploadingMonitoring', name: 'UploadingMonitoring', component: UploadingMonitoring },
  { path: '/HousePlanDownloading', name: 'HousePlanDownloading', component: HousePlanDownloading },
  { path: '/MasterMaintenance', name: 'MasterMaintenance', component: MasterMaintenance },
  { path: '/PlanMonitoring', name: 'PlanMonitoring', component: PlanMonitoring },
  { path: '/DXFUploading', name: 'DXFUploading', component: DXFUploading },
  { path: '/DataExtraction', name: 'DataExtraction', component: DataExtraction },
  { path: '/InserttoCouchDB', name: 'InserttoCouchDB', component: InserttoCouchDB },
  { path: '/AdminMonitoring', name: 'AdminMonitoring', component: AdminMonitoring },
  { path: '/*', name: 'PageNotFound', component: () => import('../views/PageNotfound.vue') },
]

const restrictedRoutes = [
  'AccountMaster',
  'FilingMaster',
  'FilingMasterForHRD',
  'AdminMonitoring'
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

router.beforeEach((to, from, next) => {
  const userAccessRights = store.state.userInfoo.UserAccessRights
  const isUserLoggedIn = store.state.userInfoo.EmployeeCode !== undefined
  if (to.path !== '/LoginPage') {
    if (isUserLoggedIn) {
      if (userAccessRights === 'User' && restrictedRoutes.includes(to.name)) {
        next({ name: 'PageNotFound' }) 
      } else {
        next()
      }
    } else {
      next('/LoginPage')
    }
  } else {
    next()
  }
})

export default router