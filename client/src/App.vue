<template>
  <div id="app" v-resize="onResize">
    <v-app id="inspire">
      <!-- APP BAR -->
      <v-app-bar app clipped-left dark :color="themeColor" v-if="userInfoo.EmployeeCode != undefined" elevation="4">
        <v-badge v-if="this.update == true" :content="'!'" color="error" overlap>
          <v-app-bar-nav-icon large @click.stop="drawer = !drawer"></v-app-bar-nav-icon>
        </v-badge>
        <v-app-bar-nav-icon v-else large @click.stop="drawer = !drawer"></v-app-bar-nav-icon>
        
        <v-toolbar-title style="font-family: Poppins-Regular;font-weight:bold" class="title-container">
          <h2 class="hidden-sm-and-down mt-4 white--text title-text">{{SystemName}} <sup class="version-badge">v1.9.0</sup></h2>
          <h4 class="hidden-md-and-up mt-4 white--text title-text">{{SystemName}} <sup class="version-badge">v1.9.0</sup></h4>
        </v-toolbar-title>
        
        <v-spacer/>

        <!-- IF MOBILE VIEW -->
        <v-menu :open-delay="1000" :close-delay="1000">
          <template v-slot:activator="{ on }">
            <v-btn color="white" v-on="on" icon class="hidden-md-and-up">
              <v-icon large class="mr-n4">mdi-apps</v-icon>
            </v-btn>
          </template>
          <v-list>
            <v-list-item>
              <v-list-item-icon>
                <v-icon :color="themeColor" @click="gotoIchijo()">mdi-face-man-profile</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Boss Ichijo</v-list-item-title>
            </v-list-item>
            <v-list-item>
              <v-list-item-icon>
                <v-badge small :content="1" color="error">
                  <v-icon @click="openHistoryRequest()" :color="themeColor">mdi-history</v-icon>
                </v-badge>
              </v-list-item-icon>
              <v-list-item-title>System Logs</v-list-item-title>
            </v-list-item>
            <v-list-item>
              <v-list-item-icon>
                <v-icon :color="themeColor" @click="changeUserProductCategory()">mdi-dip-switch</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Change Product Category</v-list-item-title>
            </v-list-item>
            <v-list-item>
              <v-list-item-icon>
                <v-icon :color="themeColor" @click="Logout()">mdi-logout</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Logout</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>

        <!-- DESKTOP VIEW -->
        <!-- 1ST ICON APP-BAR -->
        <v-menu location="top" max-width="650px" :close-on-content-click="isMenuOpen ? true : false" :open="isMenuOpen">
          <v-card width="400px" v-if="loadingcheck" :style="{'border': `3px solid ${themeColor}` }" style="margin-top:18%" class="upload-monitor-card">
            <v-card-text>
              <div id="cssLoader17" class="main-wrap main-wrap--white">
                <div class="cssLoader17"></div>
              </div>
            </v-card-text>
          </v-card>
          
          <v-card max-width="650px" v-else :style="{'border': `3px solid ${themeColor}` }" style="margin-top:18%" class="upload-monitor-card">
            <v-toolbar dense flat>
              <v-toolbar-title style="font-family: Poppins-Regular;font-weight:bold">
                <h3 class="mt-3" v-if="notUploaded.length > 0"><b>For Re-Upload</b></h3>
                <h3 class="mt-3" v-else><b>File Upload Monitoring</b></h3>
              </v-toolbar-title>
              <v-spacer/>
              <v-icon @click="closeStoreMenu()">mdi-close</v-icon>
            </v-toolbar>
            <v-card-text>
              <v-simple-table v-if="notUploaded.length > 0" height="480px">
                <template v-slot:default>
                  <thead>
                    <tr>
                      <th class="text-center">Construction Code</th>
                      <th class="text-center">Boss Code</th>
                      <th class="text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(item, index) in notUploaded" :key="index">
                      <td class="text-center">{{ item.ConstructionCode }}</td>
                      <td class="text-center">{{ item.BossCode }}</td>
                      <td class="text-center">{{ item.Status }}</td>
                    </tr>
                  </tbody>
                </template>
              </v-simple-table>
              <div v-else>
                <v-card width="350px" :style="{'border': `3px solid ${themeColor}` }" class="success-card">
                  <v-card-text>
                    <center>
                      <h3 style="font-family: Poppins-Regular;font-weight:bold">
                        <v-icon x-large color="green" class="mr-3">mdi-check-circle</v-icon>
                        <b>Uploaded Today Completed Without Errors</b>
                      </h3>
                    </center>
                  </v-card-text>
                </v-card>
              </div>
            </v-card-text>
          </v-card>
        </v-menu>
        
        <!-- 2ND ICON APP-BAR -->
        <v-tooltip bottom>
          <template v-slot:activator="{ on }">
            <v-menu v-on="on" offset-y transition="slide-x-transition" style="border: 1px solid black" :close-on-content-click="false">
              <template v-slot:activator="{ on: menu, attrs }">
                <v-tooltip bottom>
                  <template v-slot:activator="{ on: tooltip }">
                    <v-icon class="mt-2 mr-2" x-large v-bind="attrs" v-on="{ ...menu, ...tooltip }">mdi-format-color-fill</v-icon>
                  </template>
                  <span>Change Color</span>
                </v-tooltip>
              </template>
              <v-card :style="{'border': `3px solid ${themeColor}` }" class="color-picker-card">
                <v-card-text>
                  <br />
                  <v-text-field hide-details :style="{'border': `1px solid ${themeColor}` }" dense outlined v-model="colorTheme"/>
                  <v-color-picker :style="{'border': `2px solid ${themeColor}` }" v-model="colorTheme" class="ma-2" 
                    show-swatches elevation="15" dark>
                  </v-color-picker>
                  <v-btn block small dark @click="saveTheme()" :color="themeColor">save</v-btn>
                </v-card-text>
              </v-card>
            </v-menu>
          </template>
        </v-tooltip>
        
        <!-- 3RD ICON APP-BAR -->
        <v-tooltip bottom>
          <template v-slot:activator="{ on }">
            <v-icon class="text-none hidden-sm-and-down mr-2" x-large @click="gotoIchijo()" v-on="on">mdi-face-man-profile</v-icon>
          </template>
          <span>Boss Ichijo</span>
        </v-tooltip>
        
        <!-- 4TH ICON APP-BAR -->
        <v-tooltip bottom>
          <template v-slot:activator="{ on }">
            <v-icon class="text-none hidden-sm-and-down" large @click="gotoDataExtraction()" v-on="on">mdi-file-export</v-icon>
          </template>
          <span>Data Extraction</span>
        </v-tooltip>
        
        <!-- 5TH ICON APP-BAR -->
        <v-tooltip bottom>
          <template v-slot:activator="{ on }">
            <v-btn class="text-none hidden-sm-and-down" @click="openHistoryRequest()" stacked icon v-on="on">
              <v-icon :color="updatedVersionCount !== true ? 'red' : 'white'" :class="{ blink: updatedVersionCount === false }" x-large>mdi-history</v-icon>
            </v-btn>
          </template>
          <span>System Logs</span>
        </v-tooltip>
        
        <!-- 6TH ICON APP-BAR -->
        <v-tooltip bottom>
          <template v-slot:activator="{ on }">
            <v-icon v-on="on" large @click="changeUserProductCategory()" class="mr-2 hidden-sm-and-down">mdi-dip-switch</v-icon>
          </template>
          <span>Change Product Category</span>
        </v-tooltip>
        
        <!-- 7TH ICON APP-BAR -->
        <v-tooltip bottom>
          <template v-slot:activator="{ on }">
            <v-icon @click="Logout()" :disabled="DisabledLogout == true" v-on="on" large class="hidden-sm-and-down">mdi-logout</v-icon>
          </template>
          <span>Logout</span>
        </v-tooltip>
      </v-app-bar>

      <v-navigation-drawer v-model="drawer" app clipped v-if="userInfoo.EmployeeCode != undefined" :style="{'border': `2px solid ${themeColor}` }" class="nav-drawer">
        <center>
          <v-list-item-avatar height="100px" class="mt-4" width="100px" :style="{'border': `2px solid ${themeColor}` }">
            <v-img :src="(userInfoo.EmployeeCode.length === 5 || userInfoo.EmployeeCode.length === 7) ? cPicture : cPicture1" v-on:error="onImgError"></v-img>
          </v-list-item-avatar>
          <v-btn tile @click="gotoAdminMonitoring()" small :color="themeColor" dark 
            v-if="userInfoo.UserAccessRights === 'Admin' && adminEmployeeCodes.includes(userInfoo.EmployeeCode)" class="admin-btn">
            ADMIN MONITORING
          </v-btn>
        </center>

        <!-- USER INFORMATION WITH BUTTON OF HISTORY OF UPLOADED -->
        <v-list>
          <v-list-item link dense>
            <v-list-item-content>
              <v-list-item-title class="text-h6" style="font-family: Poppins-Regular;">
                <center> 
                  <div v-if="this.update == true" class="alerts-border" style="height:30px; width:100%">
                    <h6 class="mt-1" style="color: red; font-family: Poppins-Regular;"><b>Please update your profile</b></h6>
                  </div>
                  <h5 style="font-family: Poppins-Regular;" class="black--text">
                    <v-btn :style="{'border': `3px solid ${themeColor}` }" :hidden="userInfoo.EmployeeCode.length == 5 || userInfoo.EmployeeCode.length == 7" 
                      outlined tile :color="themeColor" class="user-name-btn">
                      <h5 class="mt-2"><b>{{userInfoo.EmployeeName}} </b></h5>
                    </v-btn>
                    <v-btn :style="{'border': `3px solid ${themeColor}` }" :hidden="userInfoo.EmployeeCode.length < 5" @click="openEditAccount()" outlined tile :color="themeColor" class="user-name-btn">
                      <h5 class="mt-2"><b>
                          <v-tooltip top>
                            <template v-slot:activator="{ on }">
                              <v-badge v-if="forReuploadLength" :content="forReuploadLength" v-on="on" color="error" class="mr-5" />
                            </template>
                            <span>{{ `For Reupload: ${forReuploadLength}` }}</span>
                          </v-tooltip>{{ userInfoo.FirstName }}
                        </b>
                      </h5>
                    </v-btn>
                  </h5>
                </center>
              </v-list-item-title>
              <v-list-item-subtitle>
                <center>
                  <h4 class="black--text" style="font-family: Poppins-Regular;" :hidden="userInfoo.EmployeeCode.length < 5">
                    {{userInfoo.DepartmentName}} 
                    <v-icon @click="openEditAccount()" class="ml-3" color="red">mdi-pencil</v-icon>
                  </h4>
                </center>
              </v-list-item-subtitle>
            </v-list-item-content>
          </v-list-item>
        </v-list>

        <v-divider class="mt-n3" :style="{'border': `1px solid ${themeColor}` }"></v-divider>

        <!-- MASTER MAINTENANCE DRAWER FOR ADMIN ONLY -->
        <v-list-group :value="true" prepend-icon="mdi-cog" :color="themeColor" active-class="bg-active"
          style="border-top: 1px solid white !important" v-if="isAdminUser">
          <template v-slot:activator>
            <v-list-item-title class="black--text" style="font-family:Poppins-Regular; font-size:14px">Master</v-list-item-title>
          </template>
          <v-list-item link :to="item.to" v-for="(item, i) in items" :style="{'border': `1px solid ${themeColor}` }" :key="i" dense>
            <v-tooltip right>
              <template v-slot:activator="{ on }">
                <v-list-item-icon v-on="on">
                  <v-icon v-on="on" :color="themeColor" dark>{{ item.icon }}</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title style="font-family:Poppins-Regular; font-size:14px" class="black--text">{{ item.title }}</v-list-item-title>
                </v-list-item-content>
              </template>
              <span>{{ item.tooltip }}</span>
            </v-tooltip>
          </v-list-item>
        </v-list-group>
      
        <!-- FOR ADMIN TO DISPLAY UPLOADING WITH DXF UPLOAD -->
        <v-list-group v-if="userInfoo.UserAccessRights == 'Admin'" :value="true" prepend-icon="mdi-folder-upload" :color="themeColor" active-class="bg-active"
          style="border-top: 1px solid white !important">
          <template v-slot:activator>
            <v-list-item-title class="black--text" style="font-family:Poppins-Regular;font-size:14px">Uploading</v-list-item-title>
          </template>
          <v-list-item link :to="item.to" v-for="(item, i) in adminNAV" :style="{'border': `1px solid ${themeColor}` }" :key="i" dense>
            <v-tooltip right>
              <template v-slot:activator="{ on }">
                <v-list-item-icon v-on="on">
                  <v-icon v-on="on" :color="themeColor" dark>{{ item.icon }}</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title style="font-family:Poppins-Regular; font-size:14px" class="black--text">{{ item.title}}</v-list-item-title>
                </v-list-item-content>
              </template>
              <span>{{ item.tooltip }}</span>
            </v-tooltip>
          </v-list-item>
        </v-list-group>

        <!-- NAVIGATION DRAWER FOR USER -->
        <v-list-group v-if="userInfoo.UserAccessRights == 'User'" :value="true" prepend-icon="mdi-monitor" :color="themeColor" active-class="bg-active"
          style="border-top: 1px solid white !important">
          <template v-slot:activator>
            <v-list-item-title class="black--text" style="font-family:Poppins-Regular;font-size:14px">Monitoring</v-list-item-title>
          </template>
          <v-list-item link :to="item.to" v-for="(item, i) in masterUSER" :style="{'border': `1px solid ${themeColor}` }" :key="i" dense>
            <v-tooltip right>
              <template v-slot:activator="{ on }">
                <v-list-item-icon v-on="on">
                  <v-icon v-on="on" :color="themeColor" dark>{{ item.icon }}</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title style="font-family:Poppins-Regular; font-size:14px" class="black--text">{{ item.title}}</v-list-item-title>
                </v-list-item-content>
              </template>
              <span>{{ item.tooltip }}</span>
            </v-tooltip>
          </v-list-item>
        </v-list-group>
        
        <!-- Condition for dxf upload -->
        <v-list-group v-if="(userInfoo.DepartmentName !== 'Plan Application' && userInfoo.UserAccessRights !== 'Admin' && 
             userInfoo.DepartmentName !== 'Foundation') || 
             (userInfoo.DepartmentName === 'Plan Application' || userInfoo.DepartmentName === 'Foundation')" :value="true" 
             prepend-icon="mdi-folder-upload" :color="themeColor" active-class="bg-active" style="border-top: 1px solid white !important">
          <template v-slot:activator>
            <v-list-item-title class="black--text" style="font-family:Poppins-Regular;font-size:14px">Uploading</v-list-item-title>
          </template>
          <v-list-item link :to="item.to" v-for="(item, i) in (userInfoo.DepartmentName === 'Plan Application' || userInfoo.DepartmentName === 'Foundation' ? uploadingPlanApp : uploading)" 
            :style="{'border': `1px solid ${themeColor}` }" :key="i" dense>
            <v-tooltip right>
              <template v-slot:activator="{ on }">
                <v-list-item-icon v-on="on">
                  <v-icon v-on="on" :color="themeColor" dark>{{ item.icon }}</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title style="font-family:Poppins-Regular; font-size:14px" class="black--text">{{ item.title }}</v-list-item-title>
                </v-list-item-content>
              </template>
              <span>{{ item.tooltip }}</span>
            </v-tooltip>
          </v-list-item>
        </v-list-group>

        <!-- Navigation for house plan downloading-->
        <v-list-group :value="true" prepend-icon="mdi-folder-download" :color="themeColor"
          style="border-top: 1px solid white !important" active-class="bg-active">
          <template v-slot:activator>
            <v-list-item-title class="black--text" style="font-family:Poppins-Regular;font-size:14px">Downloading</v-list-item-title>
          </template>
          <v-list-item link :to="item.to" v-for="(item, i) in downloading" :style="{'border': `1px solid ${themeColor}` }" :key="i" dense>
            <v-tooltip right>
              <template v-slot:activator="{ on }">
                <v-list-item-icon v-on="on">
                  <v-icon v-on="on" :color="themeColor" dark>{{ item.icon }}</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title style="font-family:Poppins-Regular; font-size:14px" class="black--text "> {{ item.title}}</v-list-item-title>
                </v-list-item-content>
              </template>
              <span>{{ item.tooltip }}</span>
            </v-tooltip>
          </v-list-item>
        </v-list-group>
      </v-navigation-drawer>

      <!-- dialog for product category -->
      <div>
        <v-dialog v-model="DialogUserProduct" persistent width="550px" transition="scale-transition">
          <v-card>
            <v-toolbar style="font-family: Poppins-Regular" dense :color="themeColor" dark>
              Change Product Category
              <v-spacer/>
              <v-icon @click="DialogUserProduct = false">mdi-close</v-icon>
            </v-toolbar>
            <v-card-text>
              <br/>
              <v-autocomplete style="font-family: Poppins-Regular" label="Product Category" :items="storeUserProductCategory"
                outlined dense v-model="AssignedProductCategory" :color="themeColor" item-text="productName" item-value="productName"/>
            </v-card-text>
            <v-card-actions class="mt-n8">
              <v-btn :color="themeColor" block dark @click="LoginUserWithProdCategory()">
                <v-icon>mdi-selection-ellipse-arrow-inside</v-icon>Select
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </div>

      <!-- dialog for getting boss dialog -->
      <div>
        <v-dialog v-model="getBossDialog" persistent width="850px" transition="scale-transition">
          <v-card>
            <v-toolbar flat style="font-family: Poppins-Regular" dense :color="themeColor" dark>
              Get From Boss
              <v-spacer/>
              <v-icon @click="getBossDialog = false">mdi-close</v-icon>
            </v-toolbar>
            <v-card-text>
              <div>
                <br/>
                <v-row>
                  <v-col>
                    <v-text-field :readonly="loading1 == true" :color="themeColor" v-model="getBossObj.ConstructionCode" outlined dense label="Construction Code"/>
                    <v-text-field :readonly="loading1 == true" @input="uppercase()" class="mt-n3" :color="themeColor" v-model="getBossObj.FilingMark" outlined dense label="Filing Mark"/>
                    <v-text-field :readonly="loading1 == true" class="mt-n3" :color="themeColor" v-model="getBossObj.HrdID" outlined dense label="HRDID"/>
                    <v-row>
                      <v-spacer/>
                      <v-btn :color="themeColor" block dark @click="pushToTable()">
                        <v-icon>mdi-plus</v-icon>ADD
                      </v-btn>
                    </v-row>
                  </v-col>
                  <v-col>
                    <v-data-table :headers="forHeader" :items="tableData"/>
                  </v-col>
                </v-row>
                <br/>
              </div>
            </v-card-text>
            <v-card-actions class="mt-n8">
              <v-spacer/>
              <v-btn @click="DownloadFromBoss()" :color="themeColor" dark width="300px">
                <v-icon>mdi-selection-ellipse-arrow-inside</v-icon>get
              </v-btn>
              <v-spacer/>
            </v-card-actions>
          </v-card>

          <div v-if="loading1 == true">
            <v-overlay :value="loading1" color="black">
              <div class="loader">
                <div class="bar1"></div>
                <div class="bar2"></div>
                <div class="bar3"></div>
                <div class="bar4"></div>
                <div class="bar5"></div>
                <div class="bar6"></div>
              </div>
            </v-overlay>
          </div>
        </v-dialog>
        </div>
        
      <!-- UPDATED DIALOG FOR MY UPLOADS -->
      <div>
        <v-dialog v-model="MyUploadsDialog" persistent width="1050px" transition="slide-y-transition" style="z-index: 200;">
          <v-card>
            <!-- 1. Header/Toolbar -->
            <v-toolbar flat :color="themeColor" dark class="rounded-t">
              <v-toolbar-title class="text-h5 font-weight-bold">My Uploads</v-toolbar-title>
              <v-spacer></v-spacer>
              <v-btn icon @click="closeMyUploadsDialog()">
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </v-toolbar>

            <!-- 2. Statistics Cards (New UI) -->
            <v-container fluid class="py-4" style="background-color: #f9f9f9; border-bottom: 1px solid #e0e0e0;">
              <v-row dense>
                <!-- Total Count -->
                <v-col cols="4">
                  <v-card style="border-radius:0%" color="white" elevation="2" hover class="pa-3 d-flex align-center justify-center rounded-lg">
                    <div class="text-center">
                      <div class="grey--text text--darken-1 text-subtitle-2 font-weight-regular">Total Records</div>
                      <div class="text-h4 font-weight-black mt-1" :style="{color: themeColor}">
                        {{ totalUploadCount }}
                      </div>
                    </div>
                    <v-icon x-large :color="themeColor" class="ml-4 opacity-50">mdi-file-document-multiple</v-icon>
                  </v-card>
                </v-col>

                <!-- Not Uploaded Count (Highlighted) -->
                <v-col cols="4">
                  <v-card  color="white" elevation="2" hover class="pa-3 d-flex align-center justify-center rounded-lg" style="border-left: 5px solid #F44336;border-radius:0%">
                    <div class="text-center">
                      <div class="grey--text text--darken-1 text-subtitle-2 font-weight-regular">Not Uploaded</div>
                      <div class="text-h4 font-weight-black mt-1 error--text">
                        {{ notUploadedCount }}
                      </div>
                    </div>
                    <v-icon x-large color="error" class="ml-4 opacity-50">mdi-alert-circle-outline</v-icon>
                  </v-card>
                </v-col>
                <!-- Uploaded Count -->
                <v-col cols="4">
                  <v-card color="white" elevation="2" hover class="pa-3 d-flex align-center justify-center rounded-lg" style="border-left: 5px solid #4CAF50;border-radius:0%">
                    <div class="text-center">
                      <div class="grey--text text--darken-1 text-subtitle-2 font-weight-regular">Uploaded</div>
                      <div class="text-h4 font-weight-black mt-1 success--text">
                        {{ uploadedCount }}
                      </div>
                    </div>
                    <v-icon x-large color="success" class="ml-4 opacity-50">mdi-check-circle-outline</v-icon>
                  </v-card>
                </v-col>
              </v-row>
            </v-container>

          <v-card-text>
            <br/>
              <v-text-field :color="themeColor" style="border-radius:0%"  label="Search uploaded file . . ." v-model="searchmyUploads" dense outlined></v-text-field>
            <!-- 3. Data Table -->
            <v-data-table 
              :color="themeColor"
              :search="searchmyUploads"
              :headers="myuploadHeaders" 
              :items="myUpload" 
              class="elevation-0" 
              height="320px" 
              dense 
              fixed-header
              :items-per-page="15"
              :footer-props="{
                'items-per-page-options': [10, 15, 20, -1],
                showFirstLastPage: true
              }"
            >
              <!-- STATUS COLUMN -->
              <template v-slot:item.Status="{ item }">
                <v-chip 
                  small 
                  :color="item.Status == 'Uploaded' ? 'green lighten-1' : 'Uploaded to Local'? 'primary' : 'red lighten-1'" 
                  :text-color="item.Status == 'Uploaded' ? 'white' : 'white'" 
                  label
                  class="font-weight-bold"
                >
                  <v-icon left small>{{ item.Status == 'Uploaded' ? 'mdi-check' : 'Uploaded to Local'? 'mdi-check' : 'mdi-close' }}</v-icon>
                  {{ item.Status }}
                </v-chip>
              </template>

              <!-- ACTIONS COLUMN -->
              <template v-slot:item.actions="{ item }">
                <v-tooltip bottom>
                  <template v-slot:activator="{ on, attrs }">
                    <v-icon 
                      :disabled="item.Status == 'Uploaded' || item.Status == 'Uploaded to Local'"
                      v-bind="attrs" 
                      v-on="on" 
                      :color="item.Status == 'Uploaded' ? 'grey' : 'blue darken-2'"
                      @click="sendItem(item)"
                      class="cursor-pointer"
                    >
                      mdi-send
                    </v-icon>
                  </template>
                  <span>{{ item.Status == 'Uploaded' ? 'Already Uploaded' : 'Resend Item' }}</span>
                </v-tooltip>
              </template>

            </v-data-table>
          </v-card-text>

            <!-- Loading Overlay -->
            <v-overlay absolute :value="loading1">
              <div class="loader">
                <div class="bar1"></div>
                <div class="bar2"></div>
                <div class="bar3"></div>
                <div class="bar4"></div>
                <div class="bar5"></div>
                <div class="bar6"></div>
              </div>
            </v-overlay>
          </v-card>
        </v-dialog>
      </div>
      
      <!-- dialog for delete boss dialog -->
       <div>
        <v-dialog v-model="deleteBossDialog" persistent width="950px" transition="scale-transition" style="z-index:auto">
          <v-card>
            <v-toolbar flat style="font-family: Poppins-Regular" dense :color="themeColor" dark>
              Delete From Boss
              <v-spacer/>
              <v-icon @click="closeDeleteBoss()">mdi-close</v-icon>
            </v-toolbar>
            <v-card-text>
              <v-row>
                <v-col cols="3">
                  <v-text-field v-model="getBossConstructionsObj.ConstructionCode" v-mask="maskCode" outlined dense :color="themeColor" label="Construction Code"/>
                </v-col>
                <v-col cols="3">
                  <v-text-field v-model="getBossConstructionsObj.BossCode" outlined dense :color="themeColor" label="Boss Code"/>
                </v-col>
                <v-col cols="2">
                  <v-btn @click="getBossConstructions()" :color="themeColor" block dark tile>Check Boss</v-btn>
                </v-col>
                <v-col cols="4">
                  <v-btn 
                    :disabled="selectedItems.length === 0" 
                    @click="bulkDelete()" 
                    :color="themeColor" 
                    dark 
                    tile
                    class="mt-0"
                  >
                    <v-icon class="mr-2">mdi-delete</v-icon>
                    Delete Selected ({{ selectedItems.length }})
                  </v-btn>
                </v-col>
              </v-row>
              <v-row>
                <v-col>
                  <v-row>
                    <v-col cols="5"></v-col>
                    <v-col>
                      <v-row class="mt-n12">
                        <v-checkbox
                          v-model="deleteBoth"
                          label="Delete Both"
                          color="primary"
                          hide-details
                          @change="handleCheckboxChange('deleteBoth')"
                          style="font-family:Poppins-Regular"
                          class="mr-2"
                        />
                        <!-- Delete FMS checkbox -->
                        <v-checkbox
                          v-model="deletefms"
                          label="Delete FMS only"
                          color="primary"
                          hide-details
                          @change="handleCheckboxChange('deletefms')"
                          style="font-family:Poppins-Regular"
                          class="mr-2"
                        />
                        <!-- Delete Boss checkbox -->
                        <v-checkbox
                          v-model="deleteboss"
                          label="Delete Boss only"
                          color="primary"
                          hide-details
                          @change="handleCheckboxChange('deleteboss')"
                          style="font-family:Poppins-Regular"
                        />
                      </v-row>
                    </v-col>
                  </v-row> 
                  <v-simple-table>
                    <thead>
                      <tr>
                        <th class="text-center">
                          <v-checkbox class="mt-n2"
                            v-model="selectAll"
                            @change="toggleSelectAll"
                            :indeterminate="selectedItems.length > 0 && selectedItems.length < deleteBossArray.length"
                            hide-details
                          ></v-checkbox>
                        </th>
                        <th class="text-center">Construction Code</th>
                        <th class="text-center">Boss Code</th>
                        <th class="text-center">Filing Mark</th>
                        <th class="text-center">HRDID</th>
                        <th class="text-center">Actions</th>
                      </tr>
                    </thead>
                    
                    <tbody v-for="(item , index) in deleteBossArray" :key="index">
                      <tr>
                        <td class="text-center">
                          <v-checkbox
                            v-model="selectedItems"
                            :value="item"
                            hide-details
                          ></v-checkbox>
                        </td>
                        <td class="text-center">{{item.data[0].ConstructionCode}}</td>
                        <td class="text-center">{{item.data[0].BossCode}}</td>
                        <td class="text-center">{{item.data[0].FilingMark}}</td>
                        <td class="text-center">{{item.data[0].HrdID}}</td>
                        <td class="text-center">
                          <v-btn icon color="error" @click="Deletee(item,index)">
                            <v-icon>mdi-delete</v-icon>
                          </v-btn>
                        </td>
                      </tr>
                    </tbody>
                  </v-simple-table>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-dialog>
      </div>

      <!-- Loading Design -->
      <div class="text-center">
        <center>
          <v-overlay :value="loading" color="black">
            <div class="wrapper">
              <div style="--i : 1; background-color : tomato" class="rect"></div>
              <div style="--i : 2; background-color : #5037c9" class="rect"></div>
              <div style="--i : 3; background-color : #1ae2ac" class="rect"></div>
              <div style="--i : 4; background-color : #e29f1a" class="rect"></div>
              <div style="--i : 5; background-color : #e21ab9" class="rect"></div>
              <div style="--i : 6; background-color : #c395bf" class="rect"></div>
              <div style="--i : 7; background-color : #4032bb" class="rect"></div>
              <div style="--i : 8; background-color : #0fe0b7" class="rect"></div>
            </div>
          </v-overlay>
        </center>
      </div>

      <!-- Footer -->
      <v-main style="background-color:#d1e4e9">
        <v-container fluid>
          <transition name="slide-fade" mode="out-in">
            <router-view/>
          </transition>
        </v-container>
        
        <v-footer fixed bottom padless style="font-family: Poppins-Regular; background-color:#d1e4e9" v-if="this.$route.name !== 'LoginPage'">
          <v-toolbar flat style="background-color:#d1e4e9" v-if="this.$route.name !== 'LoginPage'">
            <v-spacer/>
            
            <!-- UPDATED: BUTTON WITH BLINKING LABEL -->
            <div class="d-flex flex-column align-center justify-center mr-4" style="min-width: 180px;">
                <!-- Blinking Label -->
                <span class="blink-alert-text mb-1 mt-n5">ALWAYS CHECK YOUR UPLOADS</span>
                
                <!-- Button with Badge -->
                <v-badge
                    :content="notUploadedCount"
                    :value="notUploadedCount > 0"
                    color="error"
                    offset-x="22"
                    offset-y="22"
                >
                    <v-btn @click="openMyUploadsDialog()" tile :color="themeColor" dark>
                        <v-icon class="mr-3" large>mdi-file-upload</v-icon>CHECK MY UPLOADS
                    </v-btn>
                </v-badge>
            </div>

            <v-btn v-if="userInfoo.EmployeeCode === '40923' || userInfoo.EmployeeCode === '45113'" @click="openDeleteBoss()" class="mr-4" tile :color="themeColor" dark>
              <v-icon class="mr-3" large>mdi-file-document-remove</v-icon>DELETE BOSS
            </v-btn>
            <v-btn v-if="userInfoo.EmployeeCode === '19273' || userInfoo.EmployeeCode === '40923' || userInfoo.EmployeeCode === '45113'" @click="openGetBoss()" class="mr-4" tile :color="themeColor" dark>
              <v-icon class="mr-3" large>mdi-file-import</v-icon>GET BOSS
            </v-btn>
            <v-tooltip top>
              <template v-slot:activator="{ on }">
                <v-menu v-on="on" offset-y transition="slide-x-transition" style="border: 1px solid black" class="ml-5">
                  <template v-slot:activator="{ on: menu, attrs }">
                    <v-menu offset-y transition="slide-x-transition" style="border: 1px solid black" class="ml-5">
                      <v-card style="border-radius:0%" :style="[{'border': `2px solid ${themeColor}`}]" width="650px" s>
                        <v-data-table class="mt-2 ml-2 mr-2 mb-2 elevation-1" dense :headers="headersTE" :items="filterUsersperDept" height="250px" 
                          :sort-by="['idNumber']" :sort-desc="[true]" :items-per-page="99999" hide-default-footer style="border-radius:0%;font-family: Poppins-Regular" 
                          fixed-header>
                          <template v-slot:[`item.img`]="{item}">
                            <v-avatar>
                              <v-img :style="[{'border': `2px solid ${themeColor}`}]" width="50px" :src="`http://hrd-adminweb/photos/${item.idNumber}.jpg`"/>
                            </v-avatar>
                          </template>
                        </v-data-table>
                      </v-card>
                    </v-menu>
                    <v-btn tile v-bind="attrs" v-on="{ ...menu }" :color="themeColor" dark>
                      <v-icon class="mr-3" large v-bind="attrs" v-on="{ ...menu }">mdi-face-man-profile</v-icon>FMS ICHIJO
                    </v-btn>
                  </template> 
                  <v-list dense :style="{'border': `2px solid ${themeColor}`,'background-color':'#d1e4e9' }">
                    <v-list-item style="font-family: Poppins-Regular; font-size: 25px">
                      <v-layout class="mt-2">
                        <v-card width="1250px" height="650px" :style="{'border': `2px solid ${themeColor}` }" >
                          <v-card-text>
                            <iframe width="1200px" height="570px" src="http://boss.ichijo.jp/HeadOfficeOperation/FileEntryCheckWithFilter" frameborder="0"></iframe>
                          </v-card-text>
                        </v-card>
                      </v-layout>
                    </v-list-item>
                  </v-list>
                </v-menu>
              </template>
              <span>Boss Ichijo</span>
            </v-tooltip>
          </v-toolbar>
        </v-footer>
        <v-footer fixed bottom :color="themeColor" padless style="font-family: Poppins-Regular" v-if="this.$route.name == 'LoginPage'">
          <v-row justify="center" no-gutters>
            <v-col :color="themeColor" class=" py-4 text-center white--text" cols="12">
              <sup>c</sup> {{ 2023 }} @ <strong>H.R.D. Singapore Pte. Ltd.
              "INTEGRATED HRD SYSTEM"</strong>
            </v-col>
          </v-row>
        </v-footer>
      </v-main>
      <!-- IMPORTED DIALOG -->
      <edit-account-dialog :EditAccountDialog="EditAccountDialog" @closeEditAccount="closeEditAccount"/>
      <history-dialog :HistoryDialog="HistoryDialog" @closeHistoryRequest="closeHistoryRequest"/>
    </v-app>
  </div>
</template>
<script>
  import axios from 'axios';
  import moment from 'moment'
  import Vue from 'vue';
  import EditAccountDialog from './views/EditAccountDialog.vue';  
  import HistoryDialog from './views/HistoryDialog.vue';
  import store from './store';
  export default Vue.extend({
    name: 'App',
    components: {HistoryDialog,EditAccountDialog},
    data: () => ({
      searchmyUploads:'',
      myuploadHeaders:[
        { text: 'Construction Code', value: 'data[0].ConstructionCode',align:'center',class:'white--text',sortable:false },
        { text: 'Filing Mark', value: 'data[0].FilingMark',align:'center',class:'white--text',sortable:false },
        { text: 'Boss Code', value: 'data[0].BossCode' ,align:'center',class:'white--text',sortable:false  },
        { text: 'Uploaded Date', value: 'data[0].FirstuploadedDate' ,align:'center',class:'white--text',sortable:false  },
        {text: 'Boss Status', align: 'center',sortable: false, value: 'Status'},
        {text: 'Actions', align: 'center',sortable: false, value: 'actions'},
      ],
      MyUploadsDialog:false,
      adminEmployeeCodes: ['40923', '28120', '18101', '35855', '45113', '22690'],
      browserInfo: null,
      headersTE: [
        { text: '', value: 'img',align:'center',class:'white--text',sortable:false },
        { text: 'ID', value: 'idNumber',align:'center',class:'white--text',sortable:false },
        { text: 'Name', value: 'name' ,align:'center',class:'white--text',sortable:false  },
      ],
      maskCode:'XXXXXXX-XXXX',
      getBossDialog:false,
      deleteBossDialog:false,
      getBossConstructionsObj:{
        ConstructionCode:'',
        BossCode:'',
      },
      getBossObj:{},
      deleteBossArray:[],
      notUploadedFiles:[],
      StartDate2:[],
      EndDate2: [], 
      forReuploadedArray:[],
      uploadedFiles:[],
      checkInterval: null,
      notUploaded:[],
      tableData: [],
      AssignedProductCategory:'',
      colorTheme:store.state.themeColor ? store.state.themeColor : '#1D7897',
      SystemName:'File Management',
      loadingcheck:false,
      failed_image: false,
      failed_image1: false,
      isChecking: false,
      HistoryDialog:false,
      loading:false,
      loading1:false,
      drawer:false ,
      mini: true,
      DialogUserProduct:false,
      DisabledLogout:false,
      EditAccountDialog:false,
      update: false,
      deleteBoth:true,
      deletefms:false,
      deleteboss:false,
      getData:[],
      reminderTimeout: null, // ADDED: Variable to store the reminder timer
      forHeader:[
        {text: 'Construction Code', align: 'center',sortable: false, value: 'ConstructionCode'},
        {text: 'Filing Mark', align: 'center',sortable: false, value: 'FilingMark'},
        {text: 'HRD ID', align: 'center',sortable: false, value: 'HrdID'},
       
      ],
      items:[
        {title: 'Account Master' ,icon:'mdi-account-group', to:'/AccountMaster',tooltip:'Account Master'},
        {title: 'FMS Master' ,icon:'mdi-file-cog-outline', to:'/FilingMaster',tooltip:'Filing  Master'},
        {title: 'Plan Monitoring' ,icon:'mdi-monitor', to:'/planmonitoring',tooltip:'Plan Monitoring'},
      ],
      items1:[
        {title: 'Account Master' ,icon:'mdi-account-group', to:'/AccountMaster',tooltip:'Account Master'},
      ],
      masterUSER:[
        {title: 'Plan Monitoring' ,icon:'mdi-monitor-dashboard', to:'/planmonitoring',tooltip:'Plan Monitoring'},
      ],
      master:[
        {title: 'Account Master' ,icon:'mdi-account-group', to:'/AccountMaster',tooltip:'Account Master'},
        {title: 'Plan Monitoring' ,icon:'mdi-cog', to:'/planmonitoring',tooltip:'Plan Monitoring'},
      ],
      adminNAV :[
        {title: 'Plan Upload' ,icon:'mdi-file-upload', to:'/',tooltip:'Filing Upload'},
        {title: 'DXF Upload' ,icon:'mdi-card-bulleted-settings', to:'/DXFUploading',tooltip:'DXFUploading Uploading'},
        {title: 'Plan Reference' ,icon:'mdi-format-list-bulleted-square', to:'/UploadingMonitoring',tooltip:'Plan Reference'},
      ],
      uploading:[
        {title: 'Plan Upload' ,icon:'mdi-file-upload', to:'/',tooltip:'Filing Upload'},
        {title: 'Plan Reference' ,icon:'mdi-format-list-bulleted-square', to:'/UploadingMonitoring',tooltip:'Plan Reference'},
      ],
      uploadingPlanApp:[
        {title: 'Plan Upload' ,icon:'mdi-file-upload', to:'/',tooltip:'Filing Upload'},
        {title: 'DXF Upload' ,icon:'mdi-card-bulleted-settings', to:'/DXFUploading',tooltip:'DXFUploading Uploading'},
        {title: 'Plan Reference' ,icon:'mdi-format-list-bulleted-square', to:'/UploadingMonitoring',tooltip:'Plan Reference'},
      ],
      downloading:[
        {title: 'Download' ,icon:'mdi-file-download', to:'/HousePlanDownloading',tooltip:'House Plan Downloading'},
        {title: 'Master Maintenance' ,icon:'mdi-file-settings', to:'/MasterMaintenance',tooltip:'Master Maintenance'},
      ],
      Data:[
        {title: 'Plan Monitoring' ,icon:'mdi-monitor', to:'/PlanMonitoring',tooltip:'Plan Monitoring'},
      ],
      sending:[
        {title: 'Single Send' ,icon:'mdi-file-upload', to:'/HousePlanSend',tooltip:'House Plan Send'},
        {title: 'Multiple Send' ,icon:'mdi-file-upload', to:'/HousePlanSendForMany',tooltip:'House Plan Send Multiple'},
        {title: 'House Plan Search' ,icon:'mdi-file-search', to:'/HousePlanSearch',tooltip:'House Plan Search'},
        {title: 'House Plan Delete' ,icon:'mdi-file-remove', to:'/HousePlanDelete',tooltip:'House Plan Delete'},
        {title: 'Master Maintenance' ,icon:'mdi-file-settings', to:'/MasterMaintenanceHPS',tooltip:'Master Maintenance'},
        {title: 'Export Log' ,icon:'mdi-file-export', to:'/HousePlanExportLog',tooltip:'House Plan Export Log'},
      ],
      selectedItems: [],
      selectAll: false,
      myUpload:[]
    }),

    computed: {
      isAdminUser () {
        return this.userInfoo.UserAccessRights === 'Admin' && this.adminEmployeeCodes.includes(this.userInfoo.EmployeeCode);
      },
      cPicture() {
        return this.failed_image ? `http://hrd-adminweb/photos/${this.userInfoo.EmployeeCode}1.jpg` 
        : `http://asd_sql/photos/${this.userInfoo.EmployeeCode}.jpg`;
      },
      cPicture1() {
         return this.failed_image1 ? `http://hrdapps48:4333/ftp/FileImg/00407.jpg` 
        : `http://hrdapps48:4333/ftp/FileImg/000407.jpg`;
      },
      // Computed Properties for the UI Stats
      totalUploadCount() {
        return this.myUpload.length;
      },
      notUploadedCount() {
        return this.myUpload.filter(item => item.Status === 'Not Uploaded').length;
      },
      uploadedCount() {
        return this.myUpload.filter(item => item.Status === 'Uploaded').length;
      }
    },
    
    mounted() {
      // Check if EmployeeCode is defined
      if (this.$store.state.userInfoo.EmployeeCode !== undefined) {
        this.getIpAddress();
        this.StartDate2 = (new Date(Date.now() - new Date().getTimezoneOffset() * 60000)).toISOString().substring(0, 10);
        this.EndDate2 = (new Date(Date.now() - new Date().getTimezoneOffset() * 60000)).toISOString().substring(0, 10);
        
        // Start the reminder loop when the app loads
        this.startUploadReminder();
      } 

      this.getListofActive();
      this.previousUsersList = [...this.listOfActiveUsers];
    },

    beforeDestroy() {
      // Clean up the timer when the component is destroyed
      this.stopUploadReminder();
    },
    
    methods: {
      // --- REMINDER METHODS ---
      startUploadReminder() {
        this.stopUploadReminder(); // Clear any existing timer
        
        // Random time between 5 and 8 minutes (in milliseconds)
        const min = 5 * 60 * 1000;
        const max = 8 * 60 * 1000;
        const delay = Math.floor(Math.random() * (max - min + 1)) + min;

        this.reminderTimeout = setTimeout(() => {
          this.triggerUploadReminder();
        }, delay);
      },

      stopUploadReminder() {
        if (this.reminderTimeout) {
          clearTimeout(this.reminderTimeout);
          this.reminderTimeout = null;
        }
      },

      triggerUploadReminder() {
        // Only show reminder if user is logged in
        if (!this.userInfoo.EmployeeCode) return;

        let message = "Reminder: Please check your upload status.";
        
        // Customize message if there are pending files
        if (this.notUploadedCount > 0) {
          message = `Warning: You have ${this.notUploadedCount} file(s) pending upload! Please check now.`;
          this.$vToastify.error(message, "Upload Alert");
        } else {
          this.$vToastify.info(message, "System Reminder");
        }

        // Restart the timer for the next loop
        this.startUploadReminder();
      },
      // ------------------------

      // REUSABLE METHOD: Fetches data and sets myUpload
      async getMyUploadsData() {
        try {
          const startDate = new Date(this.StartDate2);
          const endDate = new Date(this.EndDate2);
          const dateArray = await this.generateDateRange(startDate, endDate);

          // Fetch Department Data
          const deptPromises = dateArray.map(date =>
              axios.post(`${this.apiFSPCAD14}SharedAPI/getDepartmentsFiltered`, {
                  selectedDepartmentName: this.userInfoo.DepartmentName,
                  SelectedDate: date
              })
          );

          const deptResponses = await Promise.all(deptPromises);

          let getData = [];
          deptResponses.forEach(res => {
              if (res.data && Array.isArray(res.data)) {
                  getData.push(...res.data);
              }
          });

          // Filter by Employee Code
          let employeeUploads = getData.filter(item => {
              return item.data && 
                    item.data[0] && 
                    item.data[0].EmployeeCode === this.userInfoo.EmployeeCode;
          });

          // Asynchronous Filter & Data Transformation
          const verificationPromises = employeeUploads.map(async (record) => {
              try {
                  const { FilingCode, ConstructionCode, HrdID , FileName } = record.data[0];
                  
                  // Wait for the verification check
                  const result = await axios.get(`http://hrdapps79:9999/getIchijo_BC/${FilingCode}/${ConstructionCode}/${HrdID}`);
                  if(result.data.length > 0){
                    record.Status = "Uploaded";
                  }else{
                    console.log(FileName.length < 22)
                    if(FileName.length < 22){
                     record.Status = "Not Uploaded";
                    }else{
                     record.Status = "Uploaded to Local";
                    }
                  }
                  record.BossData = result.data; 
                  return record; 
              } catch (error) {
                  console.warn(`Verification failed for FilingCode: ${record.data[0].FilingCode}`);
                  return null;
              }
          });

         const verifiedResults = await Promise.all(verificationPromises);
        this.myUpload = verifiedResults
          .filter(result => result !== null)
          .sort((a, b) => new Date(b.data[0].FirstuploadedDate) - new Date(a.data[0].FirstuploadedDate));  // Descending by FirstuploadedDate


        } catch (error) {
            console.error("Error in getMyUploadsData:", error);
        }
      },

      async sendItem(item) {
      this.loading1 = true;

      const shouldUpload = await this.$vToastify.prompt({
        body: "You want to upload this File?",
        answers: { Yes: true, No: false }
      });

      if (shouldUpload) {
        try {
          const response = await axios.post(`${this.apiFSPCAD12}Downloading/reuploadToBoss`, item);
          console.log(response);
          
          if (response.data) {
            item.Status = "Uploaded";
            this.$vToastify.success("File uploaded successfully");
          }
        } catch (error) {
          console.error("Error uploading file:", error);
          this.$vToastify.error("Error uploading file");
        } finally {
          // Refresh data to update badge counts immediately
          await this.getMyUploadsData(); 
          this.loading1 = false;
        }
      } else {
        this.loading1 = false;
      }
    },

    async openMyUploadsDialog() {
      this.MyUploadsDialog = true;
      this.loading1 = true;
      // Reuse the fetch method to refresh data when opening
      await this.getMyUploadsData();
      this.loading1 = false;
    },

    async generateDateRange(startDate, endDate) {
        const dateArray = [];
        let currentDate = new Date(startDate);
        const finalDate = new Date(endDate);
        while (currentDate <= finalDate) {
            const formattedDate = currentDate.toISOString().split('T')[0];
            dateArray.push(formattedDate);
            currentDate.setDate(currentDate.getDate() + 1);
        }
        return dateArray;
    },
    async closeMyUploadsDialog(){
      this.MyUploadsDialog = false
    },
        toggleSelectAll() {
        if (this.selectAll) {
          this.selectedItems = [...this.deleteBossArray];
        } else {
          this.selectedItems = [];
        }
      },
      async bulkDelete() {
        if (this.selectedItems.length === 0) {
          this.$vToastify.warning("No items selected for deletion!");
          return;
        }
        
        this.$vToastify.prompt({
          body: `You want to delete ${this.selectedItems.length} item(s)?`,
          answers: { Yes: true, No: false }
        }).then(async value => {
          if (value) {
            this.loading = true;
            let successCount = 0;
            let failureCount = 0;
            
            const batchSize = 5;
            for (let i = 0; i < this.selectedItems.length; i += batchSize) {
              const batch = this.selectedItems.slice(i, i + batchSize);
              
              await Promise.all(batch.map(async (item) => {
                try {
                  let deletionSuccessful = false;
                  
                  if (this.deleteBoth) {
                    await axios.post(`${this.apiFSPCAD14}FilingUploading/Delete`, item);
                    const deleteItem = 'http://hrdapps68/boss/api/deletedata';
                    let formData = {
                      'customerCode': item.data[0].ConstructionCode,
                      'hrdId': item.data[0].HrdID,
                      'planType': item.data[0].FilingCode,
                    };
                    await axios.post(deleteItem, formData);
                    deletionSuccessful = true;
                  }
                  
                  if (this.deletefms) {
                    await axios.post(`${this.apiFSPCAD14}FilingUploading/Delete`, item);
                    deletionSuccessful = true;
                  }
                  
                  if (this.deleteboss) {
                    const deleteItem = 'http://hrdapps68/boss/api/deletedata';
                    let formData = {
                      'customerCode': item.data[0].ConstructionCode,
                      'hrdId': item.data[0].HrdID,
                      'planType': item.data[0].FilingCode,
                    };
                    await axios.post(deleteItem, formData);
                    deletionSuccessful = true;
                  }
                  
                  if (deletionSuccessful) {
                    const index = this.deleteBossArray.findIndex(el => 
                      el.data[0].ConstructionCode === item.data[0].ConstructionCode && 
                      el.data[0].HrdID === item.data[0].HrdID
                    );
                    if (index !== -1) {
                      this.deleteBossArray.splice(index, 1);
                    }
                    successCount++;
                  }
                } catch (error) {
                  console.error('Error deleting item:', error);
                  failureCount++;
                }
              }));
            }
            
            this.loading = false;
            this.selectedItems = [];
            this.selectAll = false;
            
            if (successCount > 0 && failureCount === 0) {
              this.$vToastify.success(`${successCount} item(s) deleted successfully`);
            } else if (successCount > 0 && failureCount > 0) {
              this.$vToastify.warning(`${successCount} item(s) deleted successfully, ${failureCount} item(s) failed`);
            } else {
              this.$vToastify.error("All deletions failed. Please try again.");
            }
          } else {
            this.$vToastify.error("Canceled!");
          }
        });
      },
      handleCheckboxChange(checkedBox) {
        switch(checkedBox) {
          case 'deleteBoth':
            this.deletefms = false
            this.deleteboss = false
            break
          case 'deletefms':
            this.deleteBoth = false
            this.deleteboss = false
            break
          case 'deleteboss':
            this.deleteBoth = false
            this.deletefms = false
            break
        }
      },
      async Deletee(item, index) {
        this.$vToastify.prompt({
            body: "You want to Delete?",
            answers: { Yes: true, No: false }
        }).then(async value => {
            if (value) {
                if (value == true) {
                    let deletionSuccessful = false; 
                    try {
                        if (this.deleteBoth == true) {
                            let response = await axios.post(`${this.apiFSPCAD14}FilingUploading/Delete`, item);
                            console.log(response);

                            const deleteItem = 'http://hrdapps68/boss/api/deletedata';
                            let formData = {
                                'customerCode': item.data[0].ConstructionCode,
                                'hrdId': item.data[0].HrdID,
                                'planType': item.data[0].FilingCode,
                            };

                            const res = await axios.post(deleteItem, formData);
                            console.log(res.data);
                            deletionSuccessful = res.data ? true : false; 
                        }

                        if (this.deletefms == true) {
                            let response = await axios.post(`${this.apiFSPCAD14}FilingUploading/Delete`, item);
                            console.log(response);
                            deletionSuccessful = true; 
                        }

                        if (this.deleteboss == true) {
                            const deleteItem = 'http://hrdapps68/boss/api/deletedata';
                            let formData = {
                                'customerCode': item.data[0].ConstructionCode,
                                'hrdId': item.data[0].HrdID,
                                'planType': item.data[0].FilingCode,
                            };

                            const res = await axios.post(deleteItem, formData);
                            console.log(res.data);
                            deletionSuccessful = res.data ? true : false; 
                        }

                        if (deletionSuccessful) {
                            this.deleteBossArray.splice(index, 1); 
                            this.$vToastify.success("Deleted Successfully");
                        } else {
                            this.$vToastify.error("Deletion failed. Please try again.");
                        }

                    } catch (error) {
                        console.error('Error deleting item:', error);
                        this.$vToastify.error("An error occurred while deleting the item.");
                    }
                }
            } else {
                this.$vToastify.error("Canceled!.");
            }
        });
      },
      
      async getBossConstructions() {
        try {
            const { ConstructionCode, BossCode } = this.getBossConstructionsObj;
            if (!ConstructionCode || !BossCode) {
                this.$vToastify.warning("Please input all required fields!");
                return;
            }
            const response = await axios.get(`${this.apiFSPCAD14}sharedApi/GetCustomerCodeLatest/${ConstructionCode}`);
            const matchedConstructions = response.data.filter(item => 
                item.data[0].ConstructionCode === ConstructionCode && 
                item.data[0].BossCode === BossCode
            );
            matchedConstructions.sort((a, b) => {
                const dateA = new Date(a.data[0].uploadedDate);
                const dateB = new Date(b.data[0].uploadedDate);
                return dateB - dateA; 
            });

            if (matchedConstructions.length > 0) {
                console.log('Matched constructions:', matchedConstructions);
                this.deleteBossArray = matchedConstructions; 
            } else {
               this.$vToastify.warning("No Record Found!");
            }
        } catch (error) {
            console.error('Error fetching boss constructions:', error);
        }
      },
      
      async uppercase() {
        this.getBossObj.FilingMark = this.getBossObj.FilingMark.toUpperCase();
      },
      
      pushToTable() {
        if (!this.getBossObj.ConstructionCode || !this.getBossObj.FilingMark || !this.getBossObj.HrdID ) {
          this.$vToastify.warning("Please Please Please Input Field/s!");
        } else {
            const newEntry = { ...this.getBossObj };
            this.tableData.push(newEntry);
            this.clearInputs();
        }
      },
      
      clearInputs() {
        this.getBossObj.ConstructionCode = '';
        this.getBossObj.FilingMark = '';
        this.getBossObj.HrdID = '';
      },
      
      async DownloadFromBoss(){
        if(this.tableData.length == 0){
           this.$vToastify.warning("Please Please Please Input Field/s!");
          return ;
        }
        this.loading1 = true;
        for (const item of this.tableData) {
          try {
            let result = await axios.get(`${this.apiFSPCAD14}getSpecificFMSMaster/${item.FilingMark}`);
            
            await new Promise(resolve => setTimeout(resolve, 800));

            let bossRecord = await axios.get(`${this.apiFSPCAD14}getIchijo_BC/${result.data[0].ZUMEN_TITLE_ID}/${item.ConstructionCode}/${item.HrdID}`);
            console.log(bossRecord.data);

            const completionDateString = bossRecord.data[0].completionDay;
            const dateObj = new Date(completionDateString);
            const year = dateObj.getFullYear().toString();
            const month = ("0" + (dateObj.getMonth() + 1)).slice(-2).toString();
            const day = ("0" + dateObj.getDate()).slice(-2).toString();
            const hours = ("0" + dateObj.getHours()).slice(-2).toString();
            const minutes = ("0" + dateObj.getMinutes()).slice(-2).toString();
            const seconds = ("0" + dateObj.getSeconds()).slice(-2).toString();
            const formattedCompletionDay = `${year}${month}${day}-${hours}${minutes}${seconds}`;

            let Remarks = bossRecord.data[0].outline == null ? '-' : bossRecord.data[0].outline;
            let hrdId = bossRecord.data[0].hrdId;  
            let uploadedDate = moment(bossRecord.data[0].completionDay).format('YYYY-MM-DD, h:mm:ss a');

            let data = {
              FilingCodefile: result.data[0].ZUMEN_TITLE_ID,
              ConstructionCode: item.ConstructionCode,
              FileName: `${item.ConstructionCode}${item.FilingMark}.PDF`,
              FilingCode: result.data[0].ZUMEN_TITLE_ID,
              BossCode: result.data[0].ZUMEN_TITLE_ID,
              Directory: "",
              FilingMark: item.FilingMark,
              PlanTitle: result.data[0].ZUMEN_TITLE_NAME,
              SORT_NO: result.data[0].SORT_NO,
              Server: `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${result.data[0].ZUMEN_TITLE_ID}\\${item.ConstructionCode}\\${formattedCompletionDay}\\${item.ConstructionCode}${item.FilingMark}.pdf`,
              Ftp: `http://hrdapps72:1234/ftp/Filing(FileManagement)/FilingFiles/${result.data[0].ZUMEN_TITLE_ID}/${item.ConstructionCode}/${formattedCompletionDay}/${item.ConstructionCode}${item.FilingMark}.pdf`,
              DownloadFtp: `//hrdapps72//FileManagement(Filing)//FilingFiles//${result.data[0].ZUMEN_TITLE_ID}//${item.ConstructionCode}//${formattedCompletionDay}//${item.ConstructionCode}${item.FilingMark}.pdf`,
              WasabiFtp: `filemanagementsystem/files/`,
              DeletedFtp: `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles(Removed_Plan)\\${result.data[0].ZUMEN_TITLE_ID}\\${item.ConstructionCode}\\${formattedCompletionDay}\\`,
              DeletedBy: '40923',
              DeletedDate: "",
              Remarks: Remarks,
              IsLatest: true,
              EmployeeCode: "40923",
              UploadedBy: this.userInfoo.EmployeeName,
              DownloadedBy: [],
              methods: `Upload`,
              UploadedByDepartment: "INTEGRATED HRD SYSTEM",
              UploadedType: "FilingFiles",
              uploadedDate: uploadedDate,
              FirstuploadedDate: uploadedDate,
              directoryTime: formattedCompletionDay,
              LastUpdate: "",
              ext: "PDF",
              HrdID: hrdId,
              bossFileType: result.data[0].ZUMEN_TITLE_ID,
              filename: bossRecord.data[0].filename
            };

            let resultRecord = await axios.post(`${this.apiFSPCAD14}SavedPDF`, data);
            if (resultRecord.data) {
              this.$vToastify.success("Successfully Fetch");
              this.tableData = [];
              this.getBossDialog = false;
            }
          } catch {
            this.$vToastify.error("Error in fetching data.");
            console.log('Error in fetching data.');
            this.tableData = [];
            this.getBossDialog = false
          }
        }
        this.loading1 = false
      },
      
      async openGetBoss(){
        this.getBossDialog = true
      },
      
      async openDeleteBoss(){
        this.deleteBossDialog = true
      },
      
      closeDeleteBoss(){
        this.deleteBossDialog = false;
        this.getBossConstructionsObj = {};
        this.deleteBossArray = [];
        this.selectedItems = [];
        this.selectAll = false;
      },
      
      saveTheme() {
        this.$store.commit("STORE_COLOR", this.colorTheme);
        const newPath = this.$route.path;
        if (this.$route.path === newPath) {
          return;
        }
        this.$router.push(newPath);
      },
      
      gotoAdminMonitoring(){
        let newPath = '/AdminMonitoring'
        if (this.$route.path === newPath) {
          return;
        }
        this.$router.push(newPath);
      },
      
      closeStoreMenu(){
        this.$store.commit('STORE_TOGGLEMENU', false)
      },
      
      checkUploaded() {
        this.$store.commit('STORE_TOGGLEMENU', true)
        this.notUploaded = []
        this.loadingcheck = true
        axios.get(`${this.apiFSPCAD14}SharedAPI/getUploadedFilebyUser/${this.userInfoo.EmployeeCode}`)
          .then(res => {
            const startDate = (new Date(Date.now() - new Date().getTimezoneOffset() * 60000)).toISOString().substring(0, 10);
            
            const filteredData = res.data.filter(item => {
              const date = item.data[0].uploadedDate.split(',')[0];
              return date >= startDate && date <= startDate && item.data[0].HrdID !== undefined;
            });

            console.log(startDate,'HAHA');

            this.uploadedFiles = filteredData.sort((a, b) => {
              const dateA = new Date(a.data[0].uploadedDate);
              const dateB = new Date(b.data[0].uploadedDate);
              return dateA - dateB;
            });

            Promise.all(
              this.uploadedFiles.map(async r => {
                try {
                  let forCheck = await axios.get(`http://hrdapps79:9828/getBossCustomerCode/${r.data[0].ConstructionCode}/${r.data[0].HrdID}/${r.data[0].FilingCode}`)

                  if (forCheck.data.length === 0) {
                    this.notUploaded.push({ConstructionCode:r.data[0].ConstructionCode,BossCode:r.data[0].BossCode})
                  }
                } catch (error) {
                  console.log(`Error processing file`)
                }
              })
            ).then(()=>{
                this.loadingcheck = false;
              })
          })
          .catch(error => {
            console.error("Error fetching uploaded files:", error);
            this.loadingcheck = false;
          });
        this.$store.commit("STORE_COLOR", this.colorTheme);
        const newPath = this.$route.path;
        if (this.$route.path === newPath) {
          return;
        }
        this.$router.push(newPath);
      },
      
      getnotUploadedFileofUser() {
        axios.get(`${this.apiFSPCAD14}SharedAPI/NotUploadedgetUploadedFilebyUser/${this.userInfoo.EmployeeCode}`)
        .then((res) => {
            this.notUploadedFiles = res.data.filter((item) => {
                let date = item.data[0].uploadedDate.split(",")[0];
                return date >= this.StartDate2 && date <= this.EndDate2;
            });
            this.notUploadedFiles.sort((a, b) => {
                let dateA = new Date(a.data[0].uploadedDate);
                let dateB = new Date(b.data[0].uploadedDate);
                return dateA - dateB;
            });
            this.notUploadedFiles.forEach(notUploadedFile => {
                let found = this.uploadedFiles.find(uploadedFile => uploadedFile.id === notUploadedFile.id);
                if (found) {
                    notUploadedFile.reupload = true;
                }
            });
            setTimeout(() => {
                let b = this.notUploadedFiles.filter((r) => {
                    return r.data[0].ReuploadedCheck === undefined;
                });
                this.$store.commit("STORE_REUPLOADLENGTH", b.length);
            }, 1200);
    
            this.uploadedFiles.forEach(uploadedFile => {
                const filingCode = uploadedFile.data[0].FilingCode;
                const notUploadedFile = this.notUploadedFiles.find(file => file.data.some(dataObj => dataObj.FilingCode === filingCode));
                if (notUploadedFile) {
                    notUploadedFile.data[0].ReuploadedCheck = true;
                    this.notUploadedFiles.sort((a, b) => {
                        let dateA = new Date(a.data[0].uploadedDate);
                        let dateB = new Date(b.data[0].uploadedDate);
                        return dateA - dateB;
                    });
                }
            });
        }).catch((error) => {
            console.error("Error fetching not uploaded files:", error);
            this.loading = false;
        });
      },
      
      getListofActive(){
        this.usersList = this.listOfActiveUsers.sort((a, b) => {
            if (a.departmentName < b.departmentName) {
                return -1;
            }
            if (a.departmentName > b.departmentName) {
                return 1;
            }
            return 0;
        });
      },
      
      gotoDataExtraction() {
        this.loading = true
        setTimeout(() => {
          const currentRoute = this.$route.path;
          const targetRoute = "/DataExtraction";
          if (currentRoute !== targetRoute) {
              this.$router.push(targetRoute);
          }
          this.loading = false
        }, 1200);
      },
      
      gotoIchijo() {
        let ftp = `http://boss.ichijo.jp/HeadOfficeOperation/FileEntryCheckWithFilter`
        window.open(ftp, "_blank");
      },
      
      onImgError() {
        this.failed_image = true;
      },
      
      closeEditAccount(val){
        this.EditAccountDialog = false
        if(val == 'saveed'){
           sessionStorage.setItem('isLoggedIn', 'false');
            setTimeout(() => {
            this.$store.commit("STORE_userInfoo", []);
            this.$store.commit("STORE_USER_PRODUCT_CATEGORY", []);
            this.$vToastify.success("Successfully Logout");
            this.drawer = false
            this.DisabledLogout = false
            setTimeout(() => {
            this.$router.push("/LoginPage");
            }, 1200);
            setTimeout(() => {
              window.location.reload()
            }, 1300);
            return false
          }, 900);
        }
      },
      
      openEditAccount(){
        this.EditAccountDialog = true
      },
      
      onremind(time) {
        alert('You been idle for too long',time);
      },
      
      onidle() {
         sessionStorage.setItem('isLoggedIn', 'false');
            setTimeout(() => {
            this.$router.push("/LoginPage");
            this.$store.commit("STORE_userInfoo", []);
            this.$store.commit("STORE_USER_PRODUCT_CATEGORY", []);
            this.$vToastify.success("You idle for too long, you been Logout");
            this.drawer = false
            this.DisabledLogout = false
            setTimeout(() => {
              window.location.reload()
            }, 1200);
            return false
          }, 900);
      },
      
      closeHistoryRequest(){
        this.HistoryDialog = false
        this.$store.commit('STORE_UPDATEDVERSION',true)
      },
      
      openHistoryRequest(){
        this.HistoryDialog = true
      },
      
      getIpAddress(){
         axios.get(`http://hrdapps58:8989`).then((resuu)=>{
           this.userInfoo.IpAddress = resuu.data
         })
      },
      
      changeUserProductCategory(){
        this.DialogUserProduct = true
      },
      
      LoginUserWithProdCategory(){
              if(!this.AssignedProductCategory ){
                  this.$vToastify.warning(" Please Input Product Category!")
                  return false
              }
              else{
                this.userInfoo.UsedProductCategory = ''
                this.userInfoo.UsedProductCategory = this.AssignedProductCategory
                this.$store.commit("STORE_userInfoo", this.userInfoo);  
                this.AssignedProductCategory = ''
                this.DialogUserProduct = false
                this.$vToastify.success("Change Sucessfully ")
              }  
      },
      
      Logout() {
        this.stopUploadReminder(); // Stop the reminder when logging out
        this.DisabledLogout = true
        this.$vToastify.prompt({
          body: "You want to Logout?",
          answers: { Yes: true, No: false }
        }).then(value => {
        if (value) {
          if(value == true){
            sessionStorage.setItem('isLoggedIn', 'false');
            setTimeout(() => {
            this.$router.push("/LoginPage");
            this.$store.commit("STORE_userInfoo", []);
            this.$store.commit("STORE_USER_PRODUCT_CATEGORY", []);
            this.$vToastify.success("Successfully Logout");
            this.drawer = false
            this.DisabledLogout = false
            setTimeout(() => {
              window.location.reload()
            }, 1200);
            return false
          }, 900);
          }
        }else{
              this.DisabledLogout = false
          } 
      })    
      }
    },
  });
</script>

<style>
/* Enhanced styles for better visual appeal */
tr:nth-child(even) {
  background-color: #c5dee6;
} 

.v-toastify-toast {
  font-size: 14px; 
  padding: 8px 12px;
  border-radius: 4px; 
}

.v-toastify-success {
  background-color: #4caf50; 
  color: #fff; 
}

.v-toastify-error {
  background-color: #f44336; 
  color: #fff; 
}

@font-face {
  font-family: "Poppins-Regular";
  src: local("Poppins-Regular"),
  url(../../z_font/Poppins-Regular.otf) format("opentype");
}

@font-face {
  font-family: "Bungee-Regular";
  src: local("Bungee-Regular"),
  url(../../z_font/Bungee-Regular.ttf) format("opentype");
}
.v-tooltip__content {
  margin-left:8px !important;
  margin-top: 10px;
  border: 3px solid #1D7897!important;
  font-size: 12px !important;
  color: #485772 !important;
  background-color: #ffffff !important;
  font-family: Poppins-Regular;
  font-weight: bold !important;
}

.swal2-popup { 
  border: 3px solid #1D7897!important;
  background-color: #fff !important;
  font-size: 14px !important;
  font-family: Poppins-Regular !important;
  color: #1D7897!important;
}

.vt-theme-dark>.vt-buttons>button {
  background-color: #d1e4e9;
}

.bg-active {
  background-color: rgb(156, 217, 225) !important;
  color : white !important;
}

.alerts-border {
  border: 3px #ff0000 solid;
  animation: blink 1s;
  animation-iteration-count: infinite;
  margin-bottom: 13px;
}

@keyframes blink {70% { border-color:#fff ; } }

.dropZone {
  width: 100%;
  height: 150px;
  position: relative;
  border: 2px solid #1D7897;
  transition: all 0.3s ease;
}

.dropZone:hover {
  border: 2px #2e94c4;
  border: 2px solid red;
}

.dropZone:hover .dropZone-title {
  color: #1975A0;
}

.dropZone-info {
  color: #A8A8A8;
  position: absolute;
  top: 50%;
  width: 100%;
  transform: translate(0, -50%);
  text-align: center;
}

.dropZone-title {
  color: #787878;
}

.dropZone input {
  position: absolute;
  cursor: pointer;
  top: 0px;
  right: 0;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
}

.dropZone-upload-limit-info {
  display: flex;
  justify-content: flex-start;
  flex-direction: column;
}

.dropZone-over {
  opacity: 0.8;
}

.dropZone-uploaded {
  width: 100%;
  height: 200px;
  position: relative;
  border: 2px solid #1D7897;
}

.dropZone-uploaded-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #A8A8A8;
  position: absolute;
  top: 50%;
  width: 100%;
  transform: translate(0, -50%);
  text-align: center;
}

.removeFile {
  width: 200px;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s;
}

.fade-enter, .fade-leave-to {
  opacity: 0;
}

.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.3s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}

/* Enhanced title styles */
.title-container {
  position: relative;
  display: inline-block;
}

.title-text {
  position: relative;
  display: inline-block;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.title-text:hover {
  transform: translateY(-2px);
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.version-badge {
  font-size: 0.6em;
  background-color: rgba(255, 255, 255, 0.2);
  padding: 2px 6px;
  border-radius: 4px;
  margin-left: 5px;
  transition: all 0.3s ease;
}

.title-text:hover .version-badge {
  background-color: rgba(255, 255, 255, 0.3);
}

/* Enhanced navigation drawer */
.nav-drawer {
  box-shadow: 4px 0 10px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.nav-drawer:hover {
  box-shadow: 6px 0 15px rgba(0, 0, 0, 0.15);
}

/* Enhanced user name button */
.user-name-btn {
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.user-name-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.user-name-btn::after {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transition: all 0.5s ease;
}

.user-name-btn:hover::after {
  left: 100%;
}

/* Enhanced admin button */
.admin-btn {
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.admin-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.admin-btn::after {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transition: all 0.5s ease;
}

.admin-btn:hover::after {
  left: 100%;
}

/* Enhanced upload monitor card */
.upload-monitor-card {
  animation: slideDown 0.3s ease-out;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Enhanced success card */
.success-card {
  animation: pulse 2s infinite;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(76, 175, 80, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(76, 175, 80, 0);
  }
}

/* Enhanced color picker card */
.color-picker-card {
  animation: slideDown 0.3s ease-out;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

/* Enhanced loader */
.wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}

.rect {
  width: 15px;
  height: 80px;
  margin: 0 5px;
  border-radius: 4px;
  animation: animate 1.4s ease-in-out infinite;
}

.rect:nth-child(1) {
  animation-delay: 0s;
}

.rect:nth-child(2) {
  animation-delay: 0.1s;
}

.rect:nth-child(3) {
  animation-delay: 0.2s;
}

.rect:nth-child(4) {
  animation-delay: 0.3s;
}

.rect:nth-child(5) {
  animation-delay: 0.4s;
}

.rect:nth-child(6) {
  animation-delay: 0.5s;
}

.rect:nth-child(7) {
  animation-delay: 0.6s;
}

.rect:nth-child(8) {
  animation-delay: 0.7s;
}

@keyframes animate {
  0%, 40%, 100% {
    transform: scaleY(0.4);
  }
  20% {
    transform: scaleY(1);
  }
}

/* Enhanced blink animation */
.blink {
  animation: blink-animation 1s steps(5, start) infinite;
}

@keyframes blink-animation {
  to {
    visibility: hidden;
  }
}

/* NEW: Specific blink style for the footer alert */
.blink-alert-text {
  color: #D32F2F;
  font-weight: 900;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  animation: blink-anim 1s infinite;
}

@keyframes blink-anim {
  0% { opacity: 1; }
  50% { opacity: 0; }
  100% { opacity: 1; }
}

/* Enhanced loader bars */
.loader {
  margin: 0 auto;
  width: 60px;
  height: 50px;
  text-align: center;
  font-size: 10px;
  position: absolute;
  top: 50%;
  left: 50%;
  -webkit-transform: translateY(-50%) translateX(-50%);
}

.loader > div {
  height: 100%;
  width: 8px;
  display: inline-block;
  float: left;
  margin-left: 2px;
  -webkit-animation: delay 0.8s infinite ease-in-out;
  animation: delay 0.8s infinite ease-in-out;
}

.loader .bar1 {
  background-color: #754fa0;
}

.loader .bar2 {
  background-color: #09b7bf;
  -webkit-animation-delay: -0.7s;
  animation-delay: -0.7s;
}

.loader .bar3 {
  background-color: #90d36b;
  -webkit-animation-delay: -0.6s;
  animation-delay: -0.6s;
}

.loader .bar4 {
  background-color: #f2d40d;
  -webkit-animation-delay: -0.5s;
  animation-delay: -0.5s;
}

.loader .bar5 {
  background-color: #fcb12b;
  -webkit-animation-delay: -0.4s;
  animation-delay: -0.4s;
}

.loader .bar6 {
  background-color: #ed1b72;
  -webkit-animation-delay: -0.3s;
  animation-delay: -0.3s;
}

@-webkit-keyframes delay {
  0%, 40%, 100% {
    -webkit-transform: scaleY(0.05);
  }
  20% {
    -webkit-transform: scaleY(1);
  }
}

@keyframes delay {
  0%, 40%, 100% {
    transform: scaleY(0.05);
    -webkit-transform: scaleY(0.05);
  }
  20% {
    transform: scaleY(1);
    -webkit-transform: scaleY(1);
  }
}

/* Enhanced app bar */
.v-app-bar {
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.v-app-bar:hover {
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.15);
}

/* Enhanced list items */
.v-list-item {
  transition: all 0.3s ease;
}

.v-list-item:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

/* Enhanced buttons */
.v-btn {
  transition: all 0.3s ease;
}

.v-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

/* Enhanced cards */
.v-card {
  transition: all 0.3s ease;
}

.v-card:hover {
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.15);
}

/* Enhanced icons */
.v-icon {
  transition: all 0.3s ease;
}

.v-icon:hover {
  transform: scale(1.1);
}
</style>