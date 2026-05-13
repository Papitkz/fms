
import Vue from 'vue'
import Vuex from 'vuex'
import createdPersistedState from 'vuex-persistedstate'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    userInfoo:{},
    storeProductCategory:[],
    storeUserProductCategory:[],
    storeSocketUser:{},
    usersCount:"",
    listOfActiveUsers:[],
    forReuploadLength:"",
    themeColor:'',
    filterUsersperDept:[],
    updatedVersionCount:false,
    isMenuOpen: false,
    storeColor:''
  },
  mutations: {
    STORE_TOGGLEMENU : (state,newState) => {
      state.isMenuOpen = newState;
    },
    STORE_UPDATEDVERSION : (state,newState) => {
      state.updatedVersionCount = newState;
    },
    STORE_COLOR : (state,newState) => {
      state.themeColor = newState;
    },
    STORE_REUPLOADLENGTH: (state,newState) => {
      state.forReuploadLength = newState;
    },
    STORE_userInfoo: (state,newState) => {
      state.userInfoo = newState;
    },
    STORE_PRODUCT_CATEGORY : (state,newState ) => {
      state.storeProductCategory = newState;
    },
    STORE_USER_PRODUCT_CATEGORY : (state,newState) => {
      state.storeUserProductCategory = newState;
    },
    
  },
  plugins: [
    createdPersistedState() 
  ],
  actions: {
  },
  modules: {
  }
})
