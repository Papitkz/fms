<template>
  <div class="login-wrapper" v-resize="onResize">
    <v-container fluid class="d-flex align-center justify-center" style="min-height: 90vh; ">
      <v-card class="login-card" elevation="24" max-width="650" width="100%">
        <!-- Header Section -->
        <div class="card-header" :style="{ background: `linear-gradient(135deg, ${themeColor} 0%, ${themeColor}dd 100%)` }">
          <div class="text-center py-6">
            <!-- <div class="logo-container">
              <v-img 
                src="../../../../client/src/assets/test1.png" 
                max-width="150"
                class="mx-auto mb-4 logo-image"
              />
            </div> -->
            <div class="title-container">
              <br/>
              <h1 class="white--text font-weight-bold text-h3 mb-2 title-text">File Management System</h1>
            </div>
          </div>
        </div>

        <!-- Login Form -->
        <v-card-text class="pa-6">
          <v-form @submit.prevent="Login">
            <v-text-field
              outlined
              prepend-inner-icon="mdi-account-arrow-right-outline"
              label="UserCode"
              v-model="loginData.EmployeeCode"
              :color="themeColor"
              class="mb-4"
              height="50"
              hide-details
            />
            <v-text-field
              outlined
              prepend-inner-icon="mdi-lock"
              :type="isShow ? 'text' : 'password'"
              v-model="loginData.Password"
              @click:append="isShow = !isShow"
              label="Password"
              :append-icon="isShow ? 'mdi-eye' : 'mdi-eye-off'"
              :color="themeColor"
              class="mb-6"
              height="50"
              hide-details
              @keyup.enter="Login"
              
            />
            <v-btn
              large
              block
              :color="themeColor"
              dark
              class="text-capitalize font-weight-bold login-btn"
              height="50"
              @click="Login"
            >
              <v-icon left>mdi-login</v-icon>
              Sign In
            </v-btn>
          </v-form>

          <v-divider class="my-4"></v-divider>

          <div class="text-center">
            <v-btn 
              text 
              small 
              :color="themeColor" 
              @click="downloadUserManual()"
              class="mb-2"
            >
              <v-icon left small>mdi-help-circle-outline</v-icon>
              Download User Manual
            </v-btn>
           <v-btn 
              text 
              small 
              :color="themeColor" 
               @click="openMasterMaintenance"
              class="mb-2"
            >
              <v-icon left small>mdi-cog</v-icon>
              Master Maintenance
            </v-btn>

            <div class="text-caption text--secondary">
              Version 1.9.0 | © 2025 File Management System
            </div>
          </div>
        </v-card-text>
      </v-card>
    </v-container>

    <!-- Dialog for product category -->
    <v-dialog v-model="Dialog" persistent width="550px" transition="scale-transition">
      <v-card>
        <v-toolbar style="font-family: Poppins-Regular" dense :color="themeColor" dark>
          Select Product Category
          <v-spacer />
          <v-icon @click="close()">mdi-close</v-icon>
        </v-toolbar>
        <v-card-text>
          <br />
          <v-autocomplete 
            style="font-family: Poppins-Regular" 
            label="Product Category" 
            :items="UserProductCategory"
            outlined 
            dense 
            v-model="AssignedProductCategory" 
            :color="themeColor" 
            item-text="productName" 
            item-value="productName" 
          />
        </v-card-text>
        <v-card-actions class="mt-n8">
          <v-btn :color="themeColor" block dark @click="LoginUserWithProdCategory()">
            <v-icon>mdi-selection-ellipse-arrow-inside</v-icon>Select
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog for verifying IP address -->
    <v-dialog v-model="verifyDialog" persistent width="550">
      <v-card>
        <v-toolbar dense :color="themeColor" dark>
          Verify your IP
          <v-spacer />
          <v-icon @click="verifyDialog = false" color="white">mdi-close</v-icon>
        </v-toolbar>
        <v-card-text>
          <br />
          <v-text-field 
            outlined 
            dense 
            :color="themeColor" 
            label="Ip Address" 
            v-model="VeriFyIp" 
            @keyup.enter="LoginAdmin()"
            prepend-inner-icon="mdi-lock" 
            :type="isShow ? 'text' : 'password'" 
            style="font-family: Poppins-Regular"
            @click:append="isShow = !isShow" 
            class="mt-n2" 
            :append-icon="isShow ? 'mdi-eye' : 'mdi-eye-off'" 
          />
        </v-card-text>
        <v-card-actions class="mt-n8">
          <v-btn :color="themeColor" block dark @click="LoginAdmin()">
            <v-icon>mdi-selection-ellipse-arrow-inside</v-icon>Verify Ip Address
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    
    <!-- Dialog for verifying IP address -->
    <v-dialog v-model="verifyDialog1" persistent width="550">
      <v-card>
        <v-toolbar dense :color="themeColor" dark>
          Verify your IP 
          <v-spacer />
          <v-icon @click="verifyDialog1 = false" color="white">mdi-close</v-icon>
        </v-toolbar>
        <v-card-text>
          <br />
          <v-text-field 
            outlined 
            dense 
            :color="themeColor" 
            label="Ip Address" 
            v-model="VeriFyIp" 
            @keyup.enter="Login()" 
          />
        </v-card-text>
        <v-card-actions class="mt-n8">
          <v-btn :color="themeColor" block dark @click="Login()">
            <v-icon>mdi-selection-ellipse-arrow-inside</v-icon>Verify
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import axios from 'axios'
import store from '../../store'
export default {
  data() {
    return {
      colorTheme: store.state.themeColor ? store.state.themeColor : '#1D7897',
      loginData: {},
      isShow: false,
      LoginUserWithProd: [],
      Dialog: false,
      AssignedProductCategory: '',
      RegisteredAccounts: [],
      UserProductCategory: [],
      logintoOther: false,
      verifyDialog: false,
      verifyDialog1: false,
      VeriFyIp: '',
      loginAccount: []
    }
  },

  mounted() {
    //Fetching automated login
    axios.get('http://hrdapps79:9999').then(async (result) => {
      let EmployeeCode =
        result.data == '10.169.130.43' ? '40923' :
          result.data == '10.169.142.105' ? '45113' :
            result.data == '10.169.142.29' ? '35855' :
              result.data == '10.169.142.63' ? '22690' :
                result.data == '10.169.142.56' ? '18101' : ''
      let loginUser = await axios.get(`${this.apiFSPCAD14}SharedApi/getEmployeeCode/${EmployeeCode}`)
      if (loginUser.data.length > 0) {
        this.DisabledLogout = true
        this.$vToastify.prompt({
          body: `You want to Login ${loginUser.data[0].FirstName} ?`,
          answers: { Yes: true, No: false }
        }).then(value => {
          if (value) {
            if (value == true) {
              loginUser.data[0].UserAccessRights = 'Admin'
              let IPAddress = axios.get(`http://hrdapps79:9999`)
              loginUser.data[0].IpAddress = IPAddress.data
              this.$store.commit("STORE_userInfoo", loginUser.data[0]);
              this.$store.commit("STORE_USER_PRODUCT_CATEGORY", this.UserProductCategory);
              setTimeout(() => {
                axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, loginUser.data[0])
                this.$router.push("/");
                window.location.reload();
              }, 1000);
              sessionStorage.setItem('isLoggedIn', 'true');
              this.$vToastify.success(" Loading...")
            }
          } else {
            this.DisabledLogout = false
          }
        })
      }
    })
    this.saveTheme()
    this.GetAllPcmsProduct();
    // this.loadallRegisterAccounts()
    if (this.$store.state.userInfoo.EmployeeCode != undefined) {
      this.$router.push("/");
    }
  },
  methods: {
     openMasterMaintenance() {
      window.open('http://hrdapps79:2026/login', '_blank');
    },
    //load all register accounts
    async loadallRegisterAccounts() {
      axios.get(`${this.apiFSPCAD14}AccountMaster/GetAllAccounts`).then((res) => {
        if (res.data) {
          this.RegisteredAccounts = res.data
          this.loading = false
        }
      })
    },
    //closing dialog
    async close() {
      this.Dialog = false
    },
    //main function of login page
    async Login() {
      if (!this.loginData.EmployeeCode || !this.loginData.Password) {
        this.$vToastify.error("Please Input Fields");
        return false
      }
      else if (this.loginData.EmployeeCode != this.loginData.Password) {
        this.$vToastify.error("Invalid User/Password");
        return false
      }
      else {
        //if hrd users
        if (this.loginData.EmployeeCode.length == 5 && this.loginData.Password.length == 5) {
          let loginUser = await axios.get(`${this.apiFSPCAD14}SharedApi/getEmployeeCode/${this.loginData.EmployeeCode}`)
          if (loginUser.data.length > 0) {

            this.loginAccount = loginUser.data

            if (loginUser.data.length > 0) {
              //IF PROGRAMMER LOGIN FROM IHS
              if (this.loginAccount[0].DepartmentName == 'INTEGRATED HRD SYSTEM') {
                if (this.loginAccount[0].EmployeeCode == '40923'
                  || this.loginAccount[0].EmployeeCode == '45113'
                  || this.loginAccount[0].EmployeeCode == '35855'
                  || this.loginAccount[0].EmployeeCode == '18101'
                  || this.loginAccount[0].EmployeeCode == '22690'
                ) {
                  this.verifyDialog = true
                }
                //IF  LOGIN FROM IHS FOR MAAM WILMA
                else if (this.loginAccount[0].EmployeeCode == '00704') {

                  let IPAddress = axios.get(`http://hrdapps79:9999`)
                  this.loginAccount[0].IpAddress = IPAddress.data
                  this.loginAccount[0].UserAccessRights = 'User'
                  this.$store.commit("STORE_userInfoo", this.loginAccount[0]);
                  this.$store.commit("STORE_USER_PRODUCT_CATEGORY", this.UserProductCategory);
                  setTimeout(() => {
                    axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, this.loginAccount[0])
                    this.$router.push("/UploadingMonitoring");
                    window.location.reload();
                  }, 1000);
                  sessionStorage.setItem('isLoggedIn', 'true');
                  this.$vToastify.success(" Loading...")
                }
                //IF  LOGIN FROM IHS LOGIN
                else {
                  let IPAddress = axios.get(`http://hrdapps79:9999`)
                  this.loginAccount[0].IpAddress = IPAddress.data
                  this.loginAccount[0].UserAccessRights = 'User'
                  this.$store.commit("STORE_userInfoo", this.loginAccount[0]);
                  this.$store.commit("STORE_USER_PRODUCT_CATEGORY", this.UserProductCategory);
                  setTimeout(() => {
                    axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, this.loginAccount[0])
                    this.$router.push("/");
                    window.location.reload();
                  }, 1000);
                  sessionStorage.setItem('isLoggedIn', 'true');
                  this.$vToastify.success(" Loading...")
                }
              }
              // IF LOGIN FROM SPECIFICATION
               else if (this.loginAccount[0].DepartmentName == 'Specification') {
                  let IPAddress = axios.get(`http://hrdapps79:9999`)
                  this.loginAccount[0].IpAddress = IPAddress.data
                  this.loginAccount[0].UserAccessRights = 'User'
                  this.$store.commit("STORE_userInfoo", this.loginAccount[0]);
                  this.$store.commit("STORE_USER_PRODUCT_CATEGORY", this.UserProductCategory);
                  setTimeout(() => {
                    axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, this.loginAccount[0])
                    this.$router.push("/");
                    window.location.reload();
                  }, 1000);
                  sessionStorage.setItem('isLoggedIn', 'true');
                  this.$vToastify.success(" Loading...")
                }
              //IF LOGIN FROM DHR DIRECT LOGIN
              else if (this.loginAccount[0].DepartmentName == 'Development of Human Resource') {
                let IPAddress = axios.get(`http://hrdapps79:9999`)
                this.loginAccount[0].IpAddress = IPAddress.data
                this.loginAccount[0].UserAccessRights = 'User'
                this.$store.commit("STORE_userInfoo", loginUser.data[0]);
                setTimeout(() => {
                  axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, this.loginAccount[0])
                  this.$router.push("/");
                  window.location.reload();
                }, 1000);
                sessionStorage.setItem('isLoggedIn', 'true');
                this.$vToastify.success(" Loading...")
              }
              //IF LOGIN FROM R&D DIRECT LOGIN
              else if (this.loginAccount[0].DepartmentName == 'R&D') {
                let IPAddress = axios.get(`http://hrdapps79:9999`)
                loginUser.data[0].IpAddress = IPAddress.data
                loginUser.data[0].UserAccessRights = 'User'
                this.$store.commit("STORE_userInfoo", loginUser.data[0]);
                setTimeout(() => {
                  axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, loginUser.data[0])
                  this.$router.push("/");
                  window.location.reload();
                }, 1000);
                sessionStorage.setItem('isLoggedIn', 'true');
                this.$vToastify.success(" Loading...")
              }
              else if (this.loginAccount[0].DepartmentName == 'CAD Planning 1' || this.loginAccount[0].DepartmentName == 'CAD Planning 2'
                || this.loginAccount[0].DepartmentName == 'CAD Planning 3'
              ) {
                let IPAddress = axios.get(`http://hrdapps79:9999`)
                loginUser.data[0].IpAddress = IPAddress.data
                loginUser.data[0].UserAccessRights = 'User'
                this.$store.commit("STORE_userInfoo", loginUser.data[0]);
                setTimeout(() => {
                  axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, loginUser.data[0])
                  this.$router.push("/");
                  window.location.reload();
                }, 1000);
                sessionStorage.setItem('isLoggedIn', 'true');
                this.$vToastify.success(" Loading...")
              }
              else if (this.loginAccount[0].DepartmentName == 'Denki' &&
                this.loginAccount[0].SectionName == 'Administration' &&
                this.loginAccount[0].TeamName == 'Denki Support') {
                let IPAddress = axios.get(`http://hrdapps79:9999`)
                loginUser.data[0].IpAddress = IPAddress.data
                loginUser.data[0].UserAccessRights = 'User'
                this.$store.commit("STORE_userInfoo", loginUser.data[0]);
                setTimeout(() => {
                  axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, loginUser.data[0])
                  this.$router.push("/");
                  window.location.reload();
                }, 1000);
                sessionStorage.setItem('isLoggedIn', 'true');
                this.$vToastify.success(" Loading...")
              }
              else if (this.loginAccount[0].DepartmentName == 'Structural Planning A' &&
                this.loginAccount[0].SectionName == 'Technical & Support' && this.loginAccount[0].TeamName == 'SUPPORT' ||
                this.loginAccount[0].SectionName == 'Structural Design 2' && this.loginAccount[0].TeamName == 'Document') {
                let IPAddress = axios.get(`http://hrdapps79:9999`)
                loginUser.data[0].IpAddress = IPAddress.data
                loginUser.data[0].UserAccessRights = 'User'
                this.$store.commit("STORE_userInfoo", loginUser.data[0]);
                setTimeout(() => {
                  axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, loginUser.data[0])
                  this.$router.push("/");
                  window.location.reload();
                }, 1000);
                sessionStorage.setItem('isLoggedIn', 'true');
                this.$vToastify.success(" Loading...")
              }
              else if (this.loginAccount[0].DepartmentName == 'QA') {
                let IPAddress = axios.get(`http://hrdapps79:9999`)
                loginUser.data[0].IpAddress = IPAddress.data
                loginUser.data[0].UserAccessRights = 'User'
                this.$store.commit("STORE_userInfoo", loginUser.data[0]);
                setTimeout(() => {
                  axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, loginUser.data[0])
                  this.$router.push("/");
                  window.location.reload();
                }, 1000);
                sessionStorage.setItem('isLoggedIn', 'true');
                this.$vToastify.success(" Loading...")
              }
              //IF LOGIN IS FROM PRODUCTION 
              //NEED TO CHECK IF IT HAVE PRODUCT CATEGORY
              else {
                let ProductionAccount = this.storeProductCategory.filter((ProdCategory) => {
                  return (
                    ProdCategory.department !== undefined &&
                    ProdCategory.department?.toUpperCase() === this.loginAccount[0]?.DepartmentName?.toUpperCase()
                  );
                });

                if (this.loginAccount[0].DepartmentName == 'Plan Application') {
                  ProductionAccount.push({ product_fm_idd: "476", department: "Plan Application", productName: "SHASEN" })
                }
                if (this.loginAccount[0].DepartmentName == 'Structural Panel') {
                  ProductionAccount.push({ product_fm_idd: "477", department: "Structural Panel", productName: "HENKOU" })
                }
                if (this.loginAccount[0].DepartmentName == 'Structural Planning A') {
                  ProductionAccount.push({ product_fm_idd: "477", department: "Structural Planning A", productName: "HENKOU" })
                }
                if (this.loginAccount[0].DepartmentName == 'Structural Planning B') {
                  ProductionAccount.push({ product_fm_idd: "477", department: "Structural Planning B", productName: "HENKOU" })
                }
                this.Dialog = true

                this.UserProductCategory = ProductionAccount
                this.$store.commit("STORE_USER_PRODUCT_CATEGORY", this.UserProductCategory);
              }
            }
            //IF ACCOUNT IS NOT REGISTER
            //IT WILL AUTOMATICALLY REGISTERED
            else {
              loginUser.data[0].UserAccessRights = 'User'
              await axios.post(`${this.apiFSPCAD14}AccountMaster/Insert`, loginUser.data[0]).then((res2) => {
                if (res2.data) {
                  this.$store.commit("STORE_userInfoo", loginUser.data[0]);
                  this.$store.commit("STORE_USER_PRODUCT_CATEGORY", this.UserProductCategory);
                  setTimeout(() => {
                    axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, loginUser.data[0])
                    this.$router.push("/");
                    window.location.reload();
                  }, 1000);
                  sessionStorage.setItem('isLoggedIn', 'true');
                  this.$vToastify.success(" Account Registered...")
                  return false
                }
              })

            }
          }
          //IF ACCOUNT IS NOT REGISTER IN DATABASE OF FILE MANAGEMENT
          else {
            this.$vToastify.warning("No Record in FMS Database")
          }
        }
        //IF USERS IS FROM ANOTHER COMPANY
        else if (this.loginData.EmployeeCode.length == 7 && this.loginData.Password.length == 7) {
          let loginUser = await axios.get(`${this.apiFSPCAD14}getEmployeesName/${this.loginData.EmployeeCode}`)
          if (loginUser.data) {
            if (loginUser.data.length > 0) {
              axios.get(`http://hrdapps79:9999`).then((ressu) => {
                if (ressu.data) {
                  let user = {
                    EmployeeCode: loginUser.data[0].EmployeeCode,
                    EmployeeName: loginUser.data[0].EmployeeName,
                    FirstName: loginUser.data[0].EmployeeName,
                    CompanyCode: loginUser.data[0].CompanyCode,
                    CompanyName: loginUser.data[0].CompanyName,
                    DepartmentCode: loginUser.data[0].DepartmentCode,
                    DepartmentName: loginUser.data[0].DepartmentName,
                    SectionCode: loginUser.data[0].SectionCode,
                    SectionName: loginUser.data[0].SectionName,
                    IpAddress: ressu.data,
                    UserAccessRights: 'User'
                  }
                  this.$store.commit("STORE_userInfoo", user);
                  setTimeout(() => {
                    axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, user)
                    this.$router.push("/UploadingMonitoring");
                    window.location.reload();
                  }, 1000);
                  sessionStorage.setItem('isLoggedIn', 'true');
                  this.$vToastify.success(" Loading...")
                }
              })
            } else {
              this.$vToastify.error("No Account")
            }
          }
        }
        else {
          //JAPANESE LOGIN
          axios.get(`${this.apiFSPCAD14}sharedApi/getJA_Employee/${this.loginData.EmployeeCode}`).then((res) => {
            if (res.data) {
              let b = res.data.filter((r) => {
                return (
                  r.EmployeeCode == this.loginData.EmployeeCode
                  && r.EmployeeCode == this.loginData.Password
                )
              })
              if (b.length > 0) {
                axios.get(`http://hrdapps79:9999`).then((ressu) => {
                  if (ressu.data) {
                    let user = {
                      EmployeeCode: b[0].EmployeeCode,
                      EmployeeName: b[0].EnglishName,
                      DepartmentName: b[0].JapaneseName,
                      IchijoEmployeeCode: b[0].IchijoEmployeeCode,
                      TemporaryCode: b[0].TemporaryCode,
                      IpAddress: ressu.data,
                      UserAccessRights: 'User'
                    }
                    this.$store.commit("STORE_userInfoo", user);
                    setTimeout(() => {
                      axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, user)
                      this.$router.push("/");
                      window.location.reload();
                    }, 1000);
                    sessionStorage.setItem('isLoggedIn', 'true');
                    this.$vToastify.success(" Loading...")
                  }
                })
              } else {
                this.$vToastify.error("No Account")
              }
            }
          })
        }
      }
    },
    //LOGIN  WITH SELECTION OF PRODUCT CATEGORY - PRODUCTION
    async LoginUserWithProdCategory() {
      if (!this.AssignedProductCategory) {
        this.$vToastify.warning(" Please Input Product Category!")
        return false
      }
      else {
        let IPAddress = axios.get(`http://hrdapps79:9999`)
        this.loginAccount[0].IpAddress = IPAddress.data
        this.loginAccount[0].UserAccessRights = 'User'
        this.loginAccount[0].UsedProductCategory = this.AssignedProductCategory
        this.$store.commit("STORE_userInfoo", this.loginAccount[0]);
        this.$store.commit("STORE_USER_PRODUCT_CATEGORY", this.UserProductCategory);

        setTimeout(() => {
          axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, this.loginAccount[0])
          this.$router.push("/");
          window.location.reload();
        }, 1200);
        sessionStorage.setItem('isLoggedIn', 'true');
        this.$vToastify.success(" Loading...")
      }
    },
    //LOGIN FUNCTION OF ALL ADMIN OF FILE MANAGEMENT
    async LoginAdmin() {
      if (!this.VeriFyIp) {
        this.$vToastify.warning(" Please input IP Address")
      } else {
        if (this.loginAccount[0].EmployeeCode == '45113' && this.VeriFyIp == '10.169.142.105' ||
          this.loginAccount[0].EmployeeCode == '35855' && this.VeriFyIp == '10.169.142.29' ||
          this.loginAccount[0].EmployeeCode == '22690' && this.VeriFyIp == '10.169.142.63' ||
          this.loginAccount[0].EmployeeCode == '18101' && this.VeriFyIp == '10.169.142.56' ||
          this.loginAccount[0].EmployeeCode == '40923' && this.VeriFyIp == '10.169.130.43'
        ) {
          this.loginAccount[0].UserAccessRights = 'Admin'
          let IPAddress = axios.get(`http://hrdapps79:9999`)
          this.loginAccount[0].IpAddress = IPAddress.data
          this.$store.commit("STORE_userInfoo", this.loginAccount[0]);
          this.$store.commit("STORE_USER_PRODUCT_CATEGORY", this.UserProductCategory);
          setTimeout(() => {
            axios.post(`${this.apiFSPCAD14}AccountMaster/InsertUserID`, this.loginAccount[0])
            this.$router.push("/");
            window.location.reload();
          }, 1000);
          sessionStorage.setItem('isLoggedIn', 'true');
          this.$vToastify.success(" Loading...")
        } else {
          this.$vToastify.error("Invalid IP Address")
        }
      }
    },
    //FUNCTION OF DOWNLOADING MANUAL
    async userManual() {
      let ftp = `http://hrdapps65:5050/fritz/file_management/-/wikis/USER-MANUAL-OF-FILE-MANAGEMENT`
      window.open(ftp, "_blank");
    },
    //FUNCTION OF DOWNLOADING FULL USER MANUAL
    async downloadUserManual() {
      const link = document.createElement('a');
      link.href = "http://hrdapps72:3001/ftp/deployment/CustomerInformation/FILE_%20MANAGEMENT_USER_MANUAL.xls";
      link.download = 'UserManual.xls';
      link.click();
    },
    //SAVING THEME COLOR INTO DEFAULT
    async saveTheme() {
      this.$store.commit("STORE_COLOR", this.colorTheme);
    },
    //GETTNG PCMS PROCESS COMBINING TO FMS PROCESS CATEGORY
    async GetAllPcmsProduct() {
      Promise.all([
        axios.get(`${this.apiFSPCAD14}SharedApi/getAfterKakouiraiProdCategory`),
        axios.get(`${this.apiFSPCAD14}SharedAPI/getBeforeKakouiraiProdCategory`)
      ]).then(([res1, res2]) => {
        if (res1.data && res2.data) {
          const combinedProducts = [...res1.data, ...res2.data];
          this.$store.commit("STORE_PRODUCT_CATEGORY", combinedProducts);
        }
      }).catch(() => {
      });
    }
  },
}
</script>

<style scoped>
.login-wrapper {
  font-family: 'Poppins', sans-serif;
}

.login-card {
  border-radius: 0 !important;
  overflow: hidden;
  animation: slideUp 0.5s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card-header {
  position: relative;
  overflow: hidden;
}

.card-header::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
  animation: pulse 4s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

.logo-container {
  position: relative;
  display: inline-block;
}

.logo-image {
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2));
  transition: transform 0.3s ease;
}

.logo-image:hover {
  transform: scale(1.05);
}

.title-container {
  position: relative;
  overflow: hidden;
  padding: 10px 0;
}

.title-text {
  letter-spacing: 1px;
  text-transform: uppercase;
  position: relative;
  display: inline-block;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  background: linear-gradient(90deg, #ffffff, #f0f0f0, #ffffff);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: shine 3s linear infinite;
  transition: all 0.3s ease;
  transform: translateY(0);
}

.title-text:hover {
  transform: translateY(-3px);
  text-shadow: 0 5px 10px rgba(0, 0, 0, 0.3);
}

@keyframes shine {
  to {
    background-position: 200% center;
  }
}

.title-underline {
  position: relative;
  height: 3px;
  width: 100px;
  background: white;
  margin: 0 auto;
  margin-top: -5px;
  border-radius: 3px;
  overflow: hidden;
}

.title-underline::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent);
  animation: slide 2s infinite;
}

@keyframes slide {
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
}

.title-underline::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, white, transparent);
  animation: shine 3s infinite;
}

/* Add floating particles effect */
.title-container::before,
.title-container::after {
  content: '';
  position: absolute;
  width: 10px;
  height: 10px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 50%;
  animation: float 4s infinite ease-in-out;
}

.title-container::before {
  top: 20%;
  left: 10%;
  animation-delay: 0s;
}

.title-container::after {
  top: 60%;
  right: 10%;
  animation-delay: 1s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) translateX(0);
    opacity: 0.5;
  }
  50% {
    transform: translateY(-20px) translateX(10px);
    opacity: 0.8;
  }
}

.login-btn {
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(29, 120, 151, 0.3);
  border-radius: 0 !important;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(29, 120, 151, 0.4);
}

.v-text-field--outlined >>> fieldset {
  border-color: rgba(0, 0, 0, 0.12);
  border-radius: 0 !important;
  transition: all 0.3s ease;
}

.v-btn {
  text-transform: none;
  letter-spacing: 0.5px;
  border-radius: 0 !important;
}

.v-divider {
  border-color: rgba(0, 0, 0, 0.08);
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  border-radius: 0;
}

::-webkit-scrollbar-thumb {
  background: #1D7897;
  border-radius: 0;
}

::-webkit-scrollbar-thumb:hover {
  background: #0A4D6C;
}
</style>