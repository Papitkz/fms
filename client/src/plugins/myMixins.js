import { mapState, mapMutations} from 'vuex'

const myPlugins = {
    install(Vue,{ store }) {
        if (!store) {
            throw new Error('Please provide a Vuex store.');
          }
          const style = document.createElement('style');
          style.type = 'text/css';
          document.head.appendChild(style);
        Vue.mixin({
              watch: {
                themeColor(newColor) {
                  // Update the styles dynamically
                  style.innerHTML = `
                    .theme--light.v-data-table .v-data-table__wrapper table thead tr:last-child th {
                      border-bottom: thin solid rgba(0, 0, 0, 0.12);
                      background-color: ${newColor};
                      font-size: 15px !important;
                      color: white;
                      font-family: 'Poppins-Regular';
                    }
                  `;
                }
              },
              mounted() {
                // Set the initial theme color
                style.innerHTML = `
                .theme--light.v-data-table .v-data-table__wrapper table thead tr:last-child th {
                  border-bottom: thin solid rgba(0, 0, 0, 0.12);
                  background-color: ${this.themeColor};
                  font-size: 15px !important;
                  color: white;
                  font-family: 'Poppins-Regular';
                }
                .v-tooltip__content {
                  margin-left:8px !important;
                  margin-top: 10px;
                  border: 3px solid ${this.themeColor}!important;
                  font-size: 12px !important;
                  color: #485772 !important;
                  background-color: #ffffff !important;
                  font-family: Poppins-Regular;
                  font-weight: bold !important;
                }
                .vt-notification {
                  border:5px solid ${this.themeColor} !important;
                  background-color:black !important;
                  font-family: Poppins-Regular !important;
                }
                .vt-theme-dark>.vt-prompt {
                  border-color:${this.themeColor};
                }
                .mdi-folder-upload::before {
                  color: ${this.themeColor};
                }
                .mdi-folder-download::before {
                  color: ${this.themeColor};
                }
                .mdi-monitor-multiple::before {
                  content: "\u1F493";
                  color: ${this.themeColor};
                }
                .mdi-cog::before {
                  content: "\u2699";
                  color:${this.themeColor};
                }

                .v-date-picker-table {
                  position: relative;
                  padding: 0 12px;
                  height: 242px;
                  border-left:3px solid ${this.themeColor} !important;
                  border-right:3px solid ${this.themeColor} !important;
                  border-bottom:3px solid ${this.themeColor} !important;
                  font-family: "Poppins-Regular";
              }
              .v-date-picker-header {
                  padding: 4px 16px;
                  align-items: center;
                  display: flex;
                  justify-content: space-between;
                  position: relative;
                  border:3px solid ${this.themeColor} !important;
                  font-family: "Poppins-Regular";
              }
              // .bg-active {
              //   background-color: ${this.themeColor} !important;
              //   color : white !important;
              // }
              `;
              },
            
            data: () => ({
                //!apiHRDAPPS79  IS INSERTING DATA SERVER // UPLOADING
                //!apiFSPCAD14  IS FOR DOWNLOADING SERVER // DOWNLOADING
                //!apiFSPCAD12  IS FOR FETCHING SERVER // MONITORING
                apiFSPCAD12: process.env.VUE_APP_URL,//VUE_APP_URL <- ACTUAL IS YUNG NAKACOMMENT USED FOR TEMPORARY
                apiHRDAPPS79: process.env.VUE_APP_URL1,
                apiFSPCAD14: process.env.VUE_APP_URL2,//VUE_APP_URL2 <- ACTUAL IS YUNG NAKACOMMENT USED FOR TEMPORARY
                windowSize: {
                    x: 0,
                    y: 0
                },
                
            }),
            computed: {
                themeColor() {
                    return store.state.themeColor; // Accessing the store directly
                  },
                ...mapState([
                    'userInfoo',
                    'storeProductCategory',
                    'storeUserProductCategory',
                    'usersCount',
                    'listOfActiveUsers',
                    'userLoggedOn',
                    'forReuploadLength',
                    'filterUsersperDept',
                    'updatedVersionCount',
                    'onlineUsers',
                    'isMenuOpen',
                    'storeColor'
                    
                ]),
            },
            methods: {
                onResize() {
                    this.windowSize = { x: window.innerWidth, y: window.innerHeight }
                },
                ...mapMutations([
                    'STORE_userInfoo',
                    'STORE_PRODUCT_CATEGORY',
                    'STORE_USER_PRODUCT_CATEGORY',
                    'STORE_TOGGLEMENU'
                ])
            }
        })
    }
}

export default myPlugins    