// main.js
import Vue from 'vue'
import App from './App.vue'
import './registerServiceWorker'
import router from './router'
import store from './store'
import vuetify from './plugins/vuetify';
import myMixins from "./plugins/myMixins";
import Antd from "ant-design-vue";
import VueToastify from "vue-toastify";
import VueTheMask from 'vue-the-mask'
import Vidle from 'v-idle'
import Clipboard from 'v-clipboard'
// import axios from 'axios'
// Style imports
import "ant-design-vue/dist/antd.css";

// Vue configuration
Vue.config.productionTip = false;

// Plugin registrations
// Plugin actual connection
Vue.use(myMixins, { store });
Vue.use(Antd);
Vue.use(VueTheMask);
Vue.use(Vidle);
Vue.use(Clipboard);
Vue.use(VueToastify, {
  position: "top-right",
  canTimeout: true,
  errorDuration: 1400,
  successDuration: 1400,
  alertInfoDuration: 1400,
  duration: 1400,
  // duration: 1400,

});
  
new Vue({
  router,
  store,
  vuetify,
  render: h => h(App),
  mounted () {
    const checkUserSession = sessionStorage.getItem('isLoggedIn');
    if (checkUserSession == null) {
      // Clear userInfoo and user product category if user session is not found
      this.$store.commit("STORE_userInfoo", []);
      this.$store.commit("STORE_USER_PRODUCT_CATEGORY", []);
      // Redirect to login page
      this.$router.push("/LoginPage").catch(()=>{});
    }
  },
  created() {
  },
  methods: {
  }
}).$mount('#app');

