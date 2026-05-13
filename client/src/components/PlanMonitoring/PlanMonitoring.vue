<template>
  <div>
    <div :style="{'border': `2px solid ${themeColor}` }" class="mt-2 mr-2 ml-2" >
      <v-toolbar elevation="11" :color="themeColor" dark>
        <v-toolbar-title style="font-family: Poppins-Regular; font-weight: bold; font-size: 24px">Plan Monitoring </v-toolbar-title>
        <v-spacer/>
        <h1 v-if="tab == 'Single' || tab == 'Multiple'" class="white--text mt-4" style="font-family: Poppins-Regular; font-weight: bold; font-size: 24px">{{filteredRecord.length}} File/s({{selectedDepartment}})</h1>
        <h1 v-if="tab == 'PerBossCode'" class="white--text mt-4" style="font-family: Poppins-Regular; font-weight: bold; font-size: 24px">{{getDataSelected.length}} File/s</h1>
     
      <v-btn color="yellow" rounded class="mr-2 ml-2 black--text"  @click="CheckCount()">Check Count  </v-btn>
      <v-btn color="green" rounded class="mr-2 ml-2"  @click="GotoPerDay()"> PER DAY</v-btn>
      <v-btn color="warning" class="mr-2 ml-2" rounded  @click="GotoPerRange()">DATE RANGED</v-btn>
      <v-btn color="dark" rounded  @click="GotoBossCode()">PER BOSS CODE</v-btn>
      </v-toolbar>

   <!-- //! PLAN MONITORING PER DAY   
   //^ PLAN MONITORING PER DAY    -->
      <!-- //!SINGLE DATE -->
      <!-- //!SINGLE DATE -->
      <div v-if="tab == 'Single'">
        <v-card class="mt-2 mr-2 ml-2 mb-5" :style="{'border': `2px solid ${themeColor}` }">
        <v-row class="mt-6" no-gutters>
          <v-col cols="12" md="4" class="mr-2">
            <v-card class="ml-3 mr-3 mt-3 mb-3" height="550px" :style="{ 'border': `2px solid ${themeColor}`,'font-family':'Poppins-Regular'}">
              <v-card-text>
                <v-data-table
                  :headers="headers"
                  :items="Departments"
                  hide-default-footer
                  fixed-header
                  :items-per-page="99999"
                  height="520px"
                >
                  <template v-slot:body="{ items }">
                    <tr :class="key === selectedRow1 ? 'custom-highlight-row' : ''" @click="SelectItem(key,item)" v-for="(item, key) in items" 
                                        :key="item._id">
                      <td @click="ChooseItem(item)" height="35px" class="text-center" width="28%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{ item.DepartmentName }}</td>
                    </tr>
                  </template>
                </v-data-table>
              </v-card-text>
            </v-card>
          </v-col>
          <v-col>
            <v-card class="ml-3 mr-3 mt-3 mb-3" height="550px" :style="{ 'border': `2px solid ${themeColor}`,'font-family':'Poppins-Regular'}">
              <v-toolbar class="mt-1 mr-1 ml-1" :style="{ 'border-radius': '0%', 'border': `2px solid ${themeColor}`}"
              
              
>
                <v-row class="mt-5">
                  <v-col cols="3">
                    <v-menu
                      ref="StartDateMenu"
                      v-model="StartDateMenu"
                      :close-on-content-click="false"
                      transition="scale-transition"
                      offset-y
                      max-width="290px"
                      min-width="auto"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <v-text-field
                          outlined
                          dense
                          v-model="StartDate2"
                          label="Start Date"
                          persistent-hint
                          prepend-inner-icon="mdi-calendar"
                          v-bind="attrs"
                          v-on="on"
                          style="font-family: Poppins-Regular;border-radius:0%"
                          :color="themeColor"
                          clearable
                        />
                      </template>
                      <v-date-picker
                        v-model="StartDate2"
                        no-title
                        @input="StartDateMenu = false"
                      />
                    </v-menu>
                  </v-col>
                  <v-col cols="3">
                   <v-autocomplete v-model="SelectedBossCode" :items="FilingMarks" outlined dense :color="themeColor" prepend-inner-icon="mdi-magnify" style="font-family: Poppins-Regular;" label="Search" clearable/>
                  </v-col>  
                  <v-col cols="2">
                    <v-btn block dark :color="themeColor" @click="triggerGetAllUploaded()">Select Date</v-btn>
                  </v-col>
                  <v-col cols="2" >
                    <!-- @click="DeleteForTrial()" -->
                    <!-- <v-btn block dark :color="themeColor" >DELETE</v-btn> -->
                    <v-btn block dark :color="themeColor" @click="exportAsCSV()">EXTRACT</v-btn>
                  </v-col>
                  <v-spacer/>
                  <v-col>
                  </v-col>
                </v-row>
              </v-toolbar>
              <v-card-text>
                <v-data-table
                :style="{ 'border-radius': '0%', 'border': `2px solid ${themeColor}`}"
                  :headers="headers1"
                  :items="filteredRecord"
                  hide-default-footer
                  fixed-header
                  :items-per-page="99999"
                  height="455px"
                >
                  <template v-slot:body="{ items }">
                    <tr v-for="(item, i) in items" :key="i"  >
                      <td height="35px" class="text-center" width="25%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].FileName}}</td>
                      <td height="35px" class="text-center" width="10%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].BossCode}}</td>
                      <td height="35px" class="text-center" width="10%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].HrdID}}</td>
                      <td height="35px" class="text-center" width="10%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].FilingMark}}</td>
                      <td height="35px" class="text-center" width="28%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].FirstuploadedDate}}</td>
                      <td height="35px" class="text-center" width="35%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].UploadedBy}}</td>
                      <td height="35px" class="text-center" width="35%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                        <v-btn block dark color="red" icon disabled ><v-icon @click="DeleteForTrialSingle(item)">mdi-delete</v-icon></v-btn>
                      </td>
                    </tr> 
                  </template>
                </v-data-table>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-card>
      </div>
      <!-- //!PER CODE -->
      <!-- //!PER CODE -->
    <div v-else-if="tab == 'PerBossCode'">
        <h4 class="ml-4 mt-6" style=" font-family: Poppins-Regular">{{ongoingCount}}</h4>
        <v-row class="mt-1" no-gutters>
          <v-col>
            <v-card class="ml-3 mr-3 mt-3 mb-3" height="630px" :style="{ 'border': `2px solid ${themeColor}`,'font-family':'Poppins-Regular'}">
                <v-row class="pl-6 pr-6">
                  <v-col cols="2">
                    <v-menu
                      ref="StartDateMenu"   v-model="StartDateMenu" :close-on-content-click="false"  transition="scale-transition"
                      offset-y  max-width="290px"  min-width="auto">
                      <template v-slot:activator="{ on, attrs }">
                        <v-text-field
                          outlined
                          dense
                          v-model="StartDate2"
                          label="Start Date"
                          persistent-hint
                          prepend-inner-icon="mdi-calendar"
                          v-bind="attrs"
                          v-on="on"
                          style="font-family: Poppins-Regular;border-radius:0%"
                          :color="themeColor"
                          clearable
                        />
                      </template>
                      <v-date-picker
                        v-model="StartDate2"
                        no-title
                        @input="StartDateMenu = false"
                      />
                    </v-menu>
                  </v-col>
                    <v-col cols="2">
                    <v-menu
                      ref="EndDateMenu"
                      v-model="EndDateMenu"
                      :close-on-content-click="false"
                      transition="scale-transition"
                      offset-y
                      max-width="290px"
                      min-width="auto"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <v-text-field
                          outlined
                          dense
                          v-model="EndDate2"
                          label="End Date"
                          persistent-hint
                          prepend-inner-icon="mdi-calendar"
                          v-bind="attrs"
                          v-on="on"
                          style="font-family: Poppins-Regular;border-radius:0%"
                          :color="themeColor"
                          clearable
                        />
                      </template>
                      <v-date-picker
                        v-model="EndDate2"
                        no-title
                        @input="EndDateMenu = false"
                      />
                    </v-menu>
                  </v-col>
                      <v-col cols="12" md="2">
                  <v-autocomplete 
                    v-model="selectedItems"  
                    :items="FilingMarks"  
                    item-text="ZUMEN_TITLE_ID"
                    item-value="ZUMEN_TITLE_ID"
                    outlined  
                    dense
                    :color="themeColor"  
                    prepend-inner-icon="mdi-magnify"  
                    label="Search Boss Codes"  
                    multiple
                    clearable
                    small-chips
                    hide-details
                  >
                    <template v-slot:selection="{ item, index }">
                      <v-chip v-if="index === 0" small>
                        <span>{{ item.ZUMEN_TITLE_ID }}</span>
                      </v-chip>
                      <span v-if="index === 1" class="grey--text text-caption ml-1">
                        (+{{ selectedItems.length - 1 }} more)
                      </span>
                    </template>
                    <template v-slot:item="{ item, on, attrs }">
                      <v-list-item v-on="on" v-bind="attrs" dense>
                        <v-list-item-action>
                           <v-checkbox dense :input-value="selectedItems.includes(item.ZUMEN_TITLE_ID)"></v-checkbox>
                        </v-list-item-action>
                        <v-list-item-content>
                          <v-list-item-title class="text-caption">{{ item.ZUMEN_TITLE_ID }} - {{ item.ZUMEN_TITLE_NAME }}</v-list-item-title>
                        </v-list-item-content>
                      </v-list-item>
                    </template>
                  </v-autocomplete>
                  </v-col>
                      <v-col cols="12" md="2"/>
                  <v-col cols="2">
                    <v-btn block dark :color="themeColor" @click="triggerGetperBossCode()">Select Date</v-btn>
                  </v-col>
                  <v-col cols="2" >
                    <v-btn block dark :color="themeColor"  @click="exportAsCSVPerBossCode()">EXTRACT</v-btn>
                  </v-col>
                  <v-spacer/>
                  <v-col>
                  </v-col>
                </v-row>
              <v-card v-if="isShowPerBossCode" :style="{'border': `1px solid ${themeColor}` }" class="mt-2 mr-3 ml-3">
                 <v-data-table class="ml-3 mr-3 mb-3 mt-3"  :style="{ 'border-radius': '0%', 'border': `2px solid ${themeColor}`}"
                  :headers="headers3"
                  :items="getDataSelected"
                  hide-default-footer
                  fixed-header
                  :items-per-page="99999"
                  height="455px"
                >
                  <template v-slot:body="{ items }">
                    <tr v-for="(item, i) in items" :key="i"  >
                      <td height="35px" class="text-center" width="5%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                        <v-icon v-if="item.data[0].Status === 'blue'" size="small" class="mt-n1 mr-1" style="border:2px solid blue;background-color: blue;" color="white">mdi-check</v-icon>
                        <v-icon v-else size="small" class="mt-n1 mr-1" style="border:2px solid greenyellow;background-color: greenyellow;" color="white">mdi-check</v-icon>
                      </td>
                      <td height="35px" class="text-center" width="15%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].ConstructionCode}}</td>
                      <td height="35px" class="text-center" width="15%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].DodaiDelivery}}</td>
                      <td height="35px" class="text-center" width="15%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].DodaiDeliveryCount}}</td>
                      <td height="35px" class="text-center" width="10%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].BossCode}}</td>
                      <td height="35px" class="text-center" width="10%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].FilingMark}}</td>
                      <td height="35px" class="text-center" width="18%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].uploadedDate}}</td>
                      <td height="35px" class="text-center" width="5%"  :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                        <v-btn  v-if="item.data[0].Ftp" icon :color="themeColor"><v-icon @click="DownloadPDF(item)">mdi-file-download</v-icon></v-btn>
                        <v-btn v-else><v-icon :color="themeColor">mdi-publish-off</v-icon></v-btn>
                      </td>
                      <td height="35px" class="text-center" width="15%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].Remarks}}</td>
                      <td height="35px" class="text-center" width="35%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].HrdID}}</td>
                    </tr> 
                  </template>
                </v-data-table>

              </v-card>
            </v-card>
          </v-col>   
        </v-row>
        
         </div>
         <!-- //!MULTIPLE DATE -->
         <!-- //!MULTIPLE DATE -->
      <div v-else>
         <v-card class="mt-2 mr-2 ml-2 mb-5" :style="{'border': `2px solid ${themeColor}` }">
        <v-row class="mt-6" no-gutters>
          <v-col cols="12" md="4" class="mr-2">
            <v-card class="ml-3 mr-3 mt-3 mb-3" height="550px" :style="{ 'border': `2px solid ${themeColor}`,'font-family':'Poppins-Regular'}">
              <v-card-text>
                <v-data-table
                  :headers="headers"
                  :items="Departments"
                  hide-default-footer
                  fixed-header
                  :items-per-page="99999"
                  height="520px"
                >
                  <template v-slot:body="{ items }">
                    <tr :class="key === selectedRow1 ? 'custom-highlight-row' : ''" @click="SelectItem(key,item)" v-for="(item, key) in items" 
                                        :key="item._id">
                      <td @click="ChooseItem(item)" height="35px" class="text-center" width="28%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{ item.DepartmentName }}</td>
                    </tr>
                  </template>
                </v-data-table>
              </v-card-text>
            </v-card>
          </v-col>
          <v-col>
            <v-card class="ml-3 mr-3 mt-3 mb-3" height="550px" :style="{ 'border': `2px solid ${themeColor}`,'font-family':'Poppins-Regular'}">
              <v-toolbar class="mt-1 mr-1 ml-1" :style="{ 'border-radius': '0%', 'border': `2px solid ${themeColor}`}">
                <v-row class="mt-11">
                  <v-col cols="3">
                    <v-menu
                      ref="StartDateMenu"
                      v-model="StartDateMenu"
                      :close-on-content-click="false"
                      transition="scale-transition"
                      offset-y
                      max-width="290px"
                      min-width="auto"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <v-text-field
                          outlined
                          dense
                          v-model="StartDate2"
                          label="Start Date"
                          persistent-hint
                          prepend-inner-icon="mdi-calendar"
                          v-bind="attrs"
                          v-on="on"
                          style="font-family: Poppins-Regular;border-radius:0%"
                          :color="themeColor"
                          clearable
                        />
                      </template>
                      <v-date-picker
                        v-model="StartDate2"
                        no-title
                        @input="StartDateMenu = false"
                      />
                    </v-menu>
                  </v-col>
                    <v-col cols="3">
                    <v-menu
                      ref="EndDateMenu"
                      v-model="EndDateMenu"
                      :close-on-content-click="false"
                      transition="scale-transition"
                      offset-y
                      max-width="290px"
                      min-width="auto"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <v-text-field
                          outlined
                          dense
                          v-model="EndDate2"
                          label="End Date"
                          persistent-hint
                          prepend-inner-icon="mdi-calendar"
                          v-bind="attrs"
                          v-on="on"
                          style="font-family: Poppins-Regular;border-radius:0%"
                          :color="themeColor"
                          clearable
                        />
                      </template>
                      <v-date-picker
                        v-model="EndDate2"
                        no-title
                        @input="EndDateMenu = false"
                      />
                    </v-menu>
                  </v-col>
                  <v-col cols="2">
                   <v-autocomplete v-model="SelectedBossCode" :items="FilingMarks" outlined dense :color="themeColor" prepend-inner-icon="mdi-magnify" style="font-family: Poppins-Regular;" label="Search" clearable/>
                  </v-col>
                  <v-col cols="2">
                    <v-btn block dark :color="themeColor" @click="triggerGetAllUploadedMultiple()">Select Date</v-btn>
                  </v-col>
                  <v-col cols="2" >
                    <!-- @click="DeleteForTrial()" -->
                    <!-- <v-btn block dark :color="themeColor" >DELETE</v-btn> -->
                    <v-btn block dark :color="themeColor" @click="exportAsCSV()">EXTRACT</v-btn>
                  </v-col>
                  <v-spacer/>
                  <v-col>
                  </v-col>
                </v-row>
              </v-toolbar>
              <v-card-text>
                <v-data-table
                :style="{ 'border-radius': '0%', 'border': `2px solid ${themeColor}`}"
                  :headers="headers1"
                  :items="filteredRecord"
                  hide-default-footer
                  fixed-header
                  :items-per-page="99999"
                  height="455px"
                >
                  <template v-slot:body="{ items }">
                    <tr v-for="(item, i) in items" :key="i"  >
                      <td height="35px" class="text-center" width="25%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].FileName}}</td>
                      <td height="35px" class="text-center" width="10%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].BossCode}}</td>
                      <td height="35px" class="text-center" width="10%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].FilingMark}}</td>
                      <td height="35px" class="text-center" width="28%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].FirstuploadedDate}}</td>
                      <td height="35px" class="text-center" width="35%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.data[0].UploadedBy}}</td>
                      <td height="35px" class="text-center" width="35%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                        <v-btn block dark color="red" icon disabled @click="DeleteForTrialSingle(item)"><v-icon @click="DeleteForTrialSingle(item)">mdi-delete</v-icon></v-btn>
                      </td>
                    </tr> 
                  </template>
                </v-data-table>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-card>
      </div>
    </div>


    <div>
      <v-dialog v-model="dialog" persistent width="1000px">

        <div class="text-center">
          <center>
            <v-overlay :value="loading1" color="black">
            <div class="wrapper">
            <div  style = '--i : 1; background-color : tomato' class="rect"></div>
            <div  style = '--i : 2; background-color : #5037c9' class="rect"></div>
            <div  style = '--i : 3; background-color : #1ae2ac' class="rect"></div>
            <div  style = '--i : 4; background-color : #e29f1a' class="rect"></div>
            <div  style = '--i : 5; background-color : #e21ab9' class="rect"></div>
            <div  style = '--i : 6; background-color : #c395bf' class="rect"></div>
            <div  style = '--i : 7; background-color : #4032bb' class="rect"></div>
            <div  style = '--i : 8; background-color : #0fe0b7' class="rect"></div>
            </div>
            </v-overlay>
          </center>
        </div>

       <v-card >
        <v-toolbar  style="font-family: Poppins-Regular;" :color="themeColor" dark><h2 class="mt-3 white--text">Check Count</h2><v-spacer/>
          <h2 class="mt-3 white--text mr-3">Total uploaded : ({{totalUploaded}})</h2>
          <v-icon @click="closeDialog()">mdi-close</v-icon></v-toolbar>
        <v-card-text>
        <v-row>
          <v-col>
            <v-toolbar class="mt-1 mr-1 ml-1" :style="{ 'border-radius': '0%', 'border': `2px solid ${themeColor}`}">
                <v-row class="mt-6">
                  <v-col cols="3">
                    <v-menu
                      ref="fromDateMenu"  v-model="fromDateMenu"  :close-on-content-click="false"  transition="scale-transition"
                      offset-y  max-width="290px"   min-width="auto">
                      <template v-slot:activator="{ on, attrs }">
                        <v-text-field
                          outlined  dense  v-model="fromDate2" label="Start Date"  persistent-hint   prepend-inner-icon="mdi-calendar"
                          v-bind="attrs"  v-on="on" style="font-family: Poppins-Regular;border-radius:0%"
                          :color="themeColor"  clearable />
                      </template>
                      <v-date-picker  v-model="fromDate2"  no-title  @input="fromDateMenu = false" />
                    </v-menu>
                  </v-col>
                    <v-col cols="3">
                    <v-menu  ref="toDateMenu"  v-model="toDateMenu"  :close-on-content-click="false" transition="scale-transition"  offset-y
                      max-width="290px"  min-width="auto" >
                      <template v-slot:activator="{ on, attrs }">
                        <v-text-field  outlined dense  v-model="toDate2" label="End Date"  persistent-hint  prepend-inner-icon="mdi-calendar"
                          v-bind="attrs" v-on="on" style="font-family: Poppins-Regular;border-radius:0%" :color="themeColor" clearable />
                      </template>
                      <v-date-picker  v-model="toDate2"  no-title  @input="toDateMenu = false"/>
                    </v-menu>
                  </v-col>
                  <v-col cols="2">
                    <v-btn block dark :color="themeColor" @click="CheckCount()">Select Date</v-btn>
                  </v-col>
                  <v-col cols="2" >
                    <v-btn block dark :color="themeColor" @click="exportAsCheckCount()">EXTRACT</v-btn>
                  </v-col>
                  <v-spacer/>
                  <v-col>
                  </v-col>
                </v-row>
          </v-toolbar>
          </v-col>
        </v-row>
        <v-row>
              <v-col :cols="showItems ? 8 : 12">
              <v-text-field outlined dense label="Search Department" :color="themeColor" v-model="SearchDepartment" />
                  <v-data-table
                  :style="{ 'border-radius': '0%', 'border': `2px solid ${themeColor}`}"
                  :headers="headersCount"
                  :items="UploadedCheckCount"
                  hide-default-footer
                  fixed-header
                  :items-per-page="99999"
                  height="455px"
                  :search="SearchDepartment"
                >
                  <template v-slot:body="{ items }" >
                    <tr
                   :class="key === selectedRow ? 'custom-highlight-row' : ''" @click="SelectItemFiltered(key,item)" v-for="(item, key) in items" 
                                        :key="item.idIndex">
                    <td @click="viewItem(item)" height="35px" class="text-center" width="25%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.DepartmentName}}</td>
                    <td @click="viewItem(item)" height="35px" class="text-center" width="10%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.UploadedLength}}</td>
                    </tr> 
                  </template>
                </v-data-table>
                </v-col>
                <v-col v-if="showItems == true">
                <v-text-field outlined dense label="Search Filing Mark" :color="themeColor" v-model="SearchFilingMark" />
                  <v-data-table
                  :style="{ 'border-radius': '0%', 'border': `2px solid ${themeColor}`}"
                  :headers="ShowItemandCount"
                  :items="ListOfFilingMarksCount"
                  hide-default-footer
                  fixed-header
                  :items-per-page="99999"
                  height="455px"
                  :search="SearchFilingMark"
                >
                  <template v-slot:body="{ items }">
                    <tr v-for="(item, i) in items" :key="i"  >
                    <td  height="35px" class="text-center" width="25%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.FilingMark}}</td>
                    <td  height="35px" class="text-center" width="10%" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">{{item.Count}}</td>
                    </tr> 
                  </template>
                </v-data-table>
                </v-col>
             </v-row>
            </v-card-text>
        </v-card>
      </v-dialog>
    </div>


      <div class="text-center">
      <center>
        <v-overlay :value="loading" color="black">
          <div class="wrapper">
            <div style="--i: 1; background-color: tomato" class="rect"></div>
            <div style="--i: 2; background-color: #5037c9" class="rect"></div>
            <div style="--i: 3; background-color: #1ae2ac" class="rect"></div>
            <div style="--i: 4; background-color: #e29f1a" class="rect"></div>
            <div style="--i: 5; background-color: #e21ab9" class="rect"></div>
            <div style="--i: 6; background-color: #c395bf" class="rect"></div>
            <div style="--i: 7; background-color: #4032bb" class="rect"></div>
            <div style="--i: 8; background-color: #0fe0b7" class="rect"></div>
          </div>
          <div class="overlay-content">
            <h2><span class="white--text" style="color: #318bd9;font-family:Poppins-Regular"><b>{{ ongoingCount }}</b></span></h2>
          </div>
        </v-overlay>
      </center>
    </div>

  </div>
</template>

<script>
import moment from 'moment';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import axios from 'axios';
export default {
  data() {
    return {
      selectedItems:[],
      isShowPerBossCode:false,
      DepartmentName: '',
      PlanTitleName: '',
      Departments: [],
      PlanTitle: [],
      ShowItemandCount: [
        { text: 'Filing Mark', value: 'FilingMark', align: 'center', sortable: false },
        { text: 'Count', value: 'UploadedCount', align: 'center', sortable: false },
      ],
      headers: [
        { text: 'Department Name', value: 'DepartmentName', align: 'center', sortable: false },
      ],
      headersCount: [
        { text: 'Department Name', value: 'DepartmentName', align: 'center', sortable: false },
        { text: 'Uploaded Count', value: 'UploadedLength', align: 'center', sortable: false },
      ],
      headers1: [
        { text: 'FileName', value: 'FileName', align: 'center', sortable: false },
        { text: 'Boss Code', value: 'BossCode', align: 'center', sortable: false },
        { text: 'HRD ID', value: 'HrdID', align: 'center', sortable: false },

        { text: 'Filing Mark', value: 'FilingMark', align: 'center', sortable: false },
        { text: 'Uploaded Date', value: 'UploadedDate', align: 'center', sortable: false },
        { text: 'Uploaded By', value: 'UploadedBy', align: 'center', sortable: false },
        { text: 'Actions', value: 'action', align: 'center', sortable: false },
      ],
      headers3:[
        { text: 'Status', value: 'ConstructionCode', align: 'center', sortable: false },
        { text: 'Construction Code', value: 'ConstructionCode', align: 'center', sortable: false },
        { text: 'Dodai Delivery Date', value: 'DodaiDelivery', align: 'center', sortable: false },
        { text: 'Days Count', value: 'DodaiDeliveryCount', align: 'center', sortable: false },
        { text: 'Boss Code', value: 'BossCode', align: 'center', sortable: false },
        { text: 'Filing Mark', value: 'FilingMark', align: 'center', sortable: false },
        { text: 'Uploaded Date', value: 'UploadedDate', align: 'center', sortable: false },
        { text: 'File', value: 'Ftp', align: 'center', sortable: false },
        { text: 'Remarks', value: 'Remarks', align: 'center', sortable: false },
        { text: 'HRD ID', value: 'HrdID', align: 'center', sortable: false },
      ],
      StartDateMenu: false,
      StartDate2: (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substring(0, 10),
      StartDate: '',
      EndDateMenu: false,
      EndDate2: (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substring(0, 10),
      EndDate: '',
      selectedDepartment: '',
      getData:[],
      loading:false,
      loading1:false,
      selectedRow1:null,
      tab:'Single',
      FilingMarks:[],
      SelectedBossCode:'',
      SelectedBossCodePerbossCode:[],
      getDataSelected:[],
      ongoingCount:'',
      dialog:false,
      UploadedCheckCount:[],
      fromDate:'',
      toDate:'',
      fromDate2: (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substring(0, 10),
      toDate2: (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substring(0, 10),
      fromDateMenu:false,
      toDateMenu:false,
      showItems:false,
      ListOfFilingMarksCount:[],
      SearchDepartment:'',
      SearchFilingMark:'',
      selectedRow:null,
      totalUploaded:0



    };
  },
  mounted() {
      //!additional - fritz 05/22/2024
    // this.$store.commit("STORE_ONLINEUSERS", this.$store.state.userInfoo);
    this.getAllDepartmentsFromUser();
  },
  computed: {
    filteredRecord() {
      if(this.SelectedBossCode){
        return this.getData.filter((r)=>{
            return (
              r.data[0].FilingCode == this.SelectedBossCode
            )
        })  
      }else{
      return this.getData 
      }
    }
  },
  methods: {
    toggleSelection(item) {
      const index = this.selectedItems.indexOf(item.ZUMEN_TITLE_ID);
      if (index === -1) {
        this.selectedItems.push(item.ZUMEN_TITLE_ID);
      } else {
        this.selectedItems.splice(index, 1);
      }
    },
    exportAsCheckCount(){
     this.loading1 = true;
    let Extracted = this.UploadedCheckCount
    if(Extracted.length > 0){
         const filename = `DataExtracted-${this.fromDate2}- ${this.toDate2}`;
         let csvData = Extracted.map(extractdata => {
           return [
             extractdata.DepartmentName,
             extractdata.UploadedLength,
          
         ].join(",");
         });

         let csvContent = [
             "DepartmentName,Count",
             ...csvData
         ].join("\r\n");

         // Convert CSV content to Blob
         const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });

         // Download the CSV file
         if (window.navigator.msSaveBlob) {
             window.navigator.msSaveBlob(blob, filename);
         } else {
             const url = URL.createObjectURL(blob);
             const download = document.createElement("a");
             download.href = url;
             download.download = filename;
             download.click();
             URL.revokeObjectURL(url);
         }

         this.loading1 = false;
    }

    },
    SelectItemFiltered(idx) {
      this.selectedRow = idx;
    },
 async viewItem(item) {
  this.loading1 = true;
  setTimeout(async () => {
    this.ListOfFilingMarksCount = [];
    this.showItems = true;
    const countMap = item.data.reduce((acc, curr) => {
      const FilingMark = curr.data[0].FilingMark;
      if (acc[FilingMark]) {
        acc[FilingMark]++;
      } else {
        acc[FilingMark] = 1;
      }
      return acc;
    }, {});

    let index = 0;
    for (const [FilingMark, Count] of Object.entries(countMap)) {
      const idIndex = index + 'A';
      await this.ListOfFilingMarksCount.push({ FilingMark, Count, idIndex });
      index++;
    }

    this.ListOfFilingMarksCount.sort((a, b) => b.Count - a.Count);
    this.loading1 = false;
  }, 1200);
},
  closeDialog(){
     this.showItems = false
     this.dialog = false
     this.selectedRow1 = null
     this.totalUploaded = 0
  },
    async CheckCount() {
      this.totalUploaded = 0
      this.loading1 = true
      this.dialog = true;
      this.showItems = false
      this.UploadedCheckCount = [];
      this.ListOfFilingMarksCount = []
      this.SearchFilingMark = ''
      this.SearchDepartment = ''

      const startDate = new Date(this.fromDate2);
      const endDate = new Date(this.toDate2);
      const dateArray = await this.generateDateRange(startDate, endDate);
      const departmentTotals = {};
      await Promise.all(dateArray.map(async (r) => {
        await Promise.all(this.Departments.map(async (resu) => {
          const res = await axios.post(`${this.apiFSPCAD14}SharedAPI/getDepartmentsFiltered`, {
            selectedDepartmentName: resu.DepartmentName,
            SelectedDate: r
          });
          if (res.data.length > 0) {
            if (!departmentTotals[resu.DepartmentName]) {
              departmentTotals[resu.DepartmentName] = [{ UploadedLength: res.data.length, data: res.data }];
            } else {
              departmentTotals[resu.DepartmentName].push({ UploadedLength: res.data.length, data: res.data });
            }
          }
        }));
      }));

      for (const departmentName in departmentTotals) {
        const departmentData = departmentTotals[departmentName];
        const UploadedLength = departmentData.reduce((total, { UploadedLength }) => total + UploadedLength, 0);
        const data = departmentData.flatMap(({ data }) => data);
        this.UploadedCheckCount.push({ DepartmentName: departmentName, UploadedLength, data });
      }
       this.UploadedCheckCount.filter((r)=>{
            this.totalUploaded += r.data.length
       })
      this.loading1 = false
    },

    DownloadPDF(item){
      this.loading1 = true
      setTimeout(() => {
        let path = item.data[0].Ftp
            axios.get(path, { responseType: 'blob' })
                .then(response => {
                    const blob = new Blob([response.data], { type: 'application/pdf' })
                    const link = document.createElement('a')
                    link.href = URL.createObjectURL(blob)
                    link.download = item.data[0].FileName
                    link.click()
                    URL.revokeObjectURL(link.href)
                }).catch(console.error)
                this.$vToastify.success("Downloaded Successfully");
                this.loading1 = false
      }, 900);
    },
      async triggerGetperBossCode() {
        // UI Reset
        this.isShowPerBossCode = false;
        this.getDataSelected = [];
        this.loading = true;
        
        try {
          // --- PHASE 1: DATE GENERATION ---
          const startDate = new Date(this.StartDate2);
          const endDate = new Date(this.EndDate2);
          const dateArray = await this.generateDateRange(startDate, endDate);
          
          this.ongoingCount = "Fetching data from server...";
          
          // --- PHASE 2: SEQUENTIAL FETCHING ---
          // We use for...of loops with await to ensure strict sequential fetching.
          // It will NOT fetch the next date/bosscode until the current one is finished.
          for (const bossCode of this.selectedItems) {
            for (const dateStr of dateArray) {
              try {
                const res = await axios.post(`${this.apiFSPCAD14}SharedAPI/getBossCodeFiltered`, {
                  SelectedBossCode: bossCode, 
                  SelectedDate: dateStr
                });
                
                if (res.data && Array.isArray(res.data)) {
                  this.getDataSelected.push(...res.data); 
                }
              } catch (error) {
                // Log error but DO NOT stop the whole process. Proceed to next date/code.
                console.error(`Fetch Error [${bossCode} - ${dateStr}]:`, error.message);
              }
            }
          }

          // --- PHASE 3: SEQUENTIAL PROCESSING (The "Accuracy" Logic) ---
          const totalItems = this.getDataSelected.length;
          
          // If no data found, stop here.
          if (totalItems === 0) {
            this.ongoingCount = "No data found for selection.";
            this.loading = false;
            return;
          }

          this.ongoingCount = `Processing 0 of ${totalItems}...`;

          for (let i = 0; i < totalItems; i++) {
            // Update UI to show exactly which item we are on
            this.ongoingCount = `Processing item ${i + 1} of ${totalItems}...`;
            
            const item = this.getDataSelected[i];

            // Safety check
            if (!item.data || !item.data[0]) continue;

            const data = item.data[0];

            // Default values to ensure accuracy if APIs fail
            data.DodaiDelivery = '-';
            data.DodaiDeliveryCount = '-';
            data.Status = 'gray'; // Default status

            try {
              // Logic for files with FileName length < 22
              if (data.FileName && data.FileName.length < 22) {
                
                // A. Get Dodai Delivery Info (Strictly wait for this)
                try {
                  const deliveryRes = await axios.get(`http://10.11.1.49:9220/GetConstructionDelivery/${data.ConstructionCode}`);
                  const deliveredDate = deliveryRes.data?.[0]?.DeliveredFoundationDate; // Optional chaining
                  
                  if (deliveredDate) {
                    data.DodaiDelivery = deliveredDate;
                    
                    const uploadedDate = moment(data.uploadedDate, 'YYYY-MM-DD'); 
                    const dodaiDeliveryDate = moment(data.DodaiDelivery, 'YYYY/MM/DD');
                    
                    // Calculate difference
                    const differenceInDays = dodaiDeliveryDate.diff(uploadedDate, 'days');
                    data.DodaiDeliveryCount = differenceInDays < 1 ? '1 day' : `${differenceInDays} days`;
                  } else {
                    data.DodaiDelivery = 'No Date';
                  }

                } catch (err) {
                  // If API fails, we mark it as Error so the status is accurate
                  console.error(`Dodai API Error for ${data.ConstructionCode}:`, err.message);
                  data.DodaiDelivery = 'API Error';
                }

                // B. Get Boss Customer Code (Strictly wait for this)
                // This line ensures we do NOT proceed to the next item until this specific API finishes.
                try {
                  const bossRes = await axios.get(`http://hrdapps79:9828/getBossCustomerCode/${data.ConstructionCode}/${data.HrdID}/${data.FilingCode}`);
                  
                  if (bossRes.data && bossRes.data[0]) {
                    // Accurate status assignment
                    data.Status = bossRes.data[0].completionDay ? `green` : `blue`;
                  } else {
                    data.Status = 'red'; // No data found in response
                  }
                } catch (err) {
                  console.error(`Boss Code API Error for ${data.ConstructionCode}:`, err.message);
                  data.Status = 'red'; // API Failed
                }

              } else {
                // Logic for longer filenames
                data.BossDate = moment(data.uploadedDate).format('YYYY/MM/DD HH:mm:ss');
              }

            } catch (error) {
              console.error(`Unexpected error processing item index ${i}:`, error.message);
              data.Status = 'gray'; // Catch-all for processing errors
            }
            
            // Only after the above finishes does the loop increment (i++)
          }

          // --- PHASE 4: SORTING ---
          this.getDataSelected.sort((a, b) => {
            const dateA = new Date(a.data[0]?.uploadedDate || 0);
            const dateB = new Date(b.data[0]?.uploadedDate || 0);
            return dateB - dateA; // Sort descending
          });

          this.isShowPerBossCode = true;
          this.ongoingCount = "Completed";

        } catch (error) {
          console.error("Fatal Error in triggerGetperBossCode:", error);
          this.ongoingCount = "Process Failed";
        } finally {
          this.loading = false;
        }
      },
    getAllFilingMaster() {
            this.loading = true
            axios.get(`${this.apiFSPCAD14}GetAllFMSMaster`).then((res)=>{
               if(res.data){
                 this.FilingMaster = res.data
                 this.FilingMaster.filter(async (r)=> {
                   this.FilingMarks.push(r)
                 })

                this.FilingMarks.sort((a, b) => (a.ZUMEN_TITLE_ID > b.ZUMEN_TITLE_ID ? 1 : -1));
                console.log(this.FilingMarks);
                ``
                this.loading = false
               }
            })
            //  axios.get(`${this.apiFSPCAD14}Sending/getMasterMaintenance`).then((res)=>{
            //     if(res.data){
            //         this.HPSMasterMaintenance = res.data
            //         this.HPSMasterMaintenance.filter(async (r1)=> {
            //         r1.BOSS_Code = r1.Boss_Code
            //         r1.japanese_filing_name = r1.Boss_Name
            //         r1.symbol = r1.HousePlanTypeAbbreviation
            //          this.FilingMarks.push(r1)
            //       })
            //     this.FilingMarks.sort((a, b) => (a.BOSS_Code > b.BOSS_Code ? 1 : -1));
            //     }
            // })
    },
    //*ALL FUNCTION FOR PER DAY
    GotoBossCode(){
      this.loading = true
      this.getDataSelected = []
      this.getData = [];
      this.FilingMarks = [];
      setTimeout(() => {
      this.getAllFilingMaster()
      this.tab = 'PerBossCode'
      this.loading = false
      }, 900);
    },
    GotoPerDay(){
      this.loading = true
      this.getData = [];
      this.getDataSelected = []
      this.FilingMarks = [];
      setTimeout(() => {
      this.tab = 'Single'
        this.loading = false
      }, 900);
    },
    GotoPerRange(){
      this.getData = [];
      this.FilingMarks = [];
      this.loading = true
      setTimeout(() => {
        this.tab = 'Multiple'
        this.loading = false
      }, 900);
    },
    exportAsCSV(){
                  const startFormatted = moment(this.StartDate2).format("YYYYMMDD"); 
                  const endFormatted = moment(this.EndDate2).format("YYYYMMDD");
                  const filename = `DataExtracted(${startFormatted}-${endFormatted}).xlsx`;
                  
                  let data = this.filteredRecord.filter((r, i, s) => s.indexOf(r) === i);
                let arr = [];

                for (let i = 0; i < data.length; i++) {
                    for (let j = 0; j < data[i].data.length; j++) {
                        arr.push(data[i].data[j]);
                    }
                 }
                  //!ONLY LATEST FOR EXTRACTION 
                   const latestDates = {};
                   arr.forEach((item) => {
                       const key = `${item.ConstructionCode}-${item.FilingCode}-${item.FilingMark}`;
                       const currentDate = new Date(item.uploadedDate);

                       if (!latestDates[key] || currentDate > latestDates[key]) {
                           latestDates[key] = currentDate;
                       }
                   });
                   const filteredArr = arr.filter((item) => {
                       const key = `${item.ConstructionCode}-${item.FilingCode}-${item.FilingMark}`;
                       const currentDate = new Date(item.uploadedDate);

                       return currentDate.getTime() === latestDates[key].getTime();
                   });
                   filteredArr.sort((a, b) => {
                       const dateA = new Date(a.uploadedDate);
                       const dateB = new Date(b.uploadedDate);
                       return dateA > dateB ? -1 : 1;
                   });

                  const workbook = new ExcelJS.Workbook();
                  const worksheet = workbook.addWorksheet('Data');

                  // Define headers
                  const headers = [
                    'ConstructionCode',
                    'FileName',
                    'HrdID',
                    'PlanTitle',
                    'UploadedByDepartment',
                    'UploadedBy',
                    'uploadedDate',
                    'Remarks'
                  ];

                  worksheet.addRow(headers);
                  // Add data rows to the worksheet
                  // arr.forEach((rowData) => {
                  //   const row = [];
                  //   headers.forEach((header) => {
                  //     row.push(rowData[header] || '');
                  //   });
                  //   worksheet.addRow(row);
                  // });
                  // Add data rows to the worksheet with condition for 'HrdID' and 'FileName' length
                 // Add data rows to the worksheet with condition for 'HrdID' and 'FileName' length

                    filteredArr.forEach((rowData) => {
                      const row = [];
                      headers.forEach((header) => {
                        if (header === 'HrdID') {
                          if (rowData['FileName'] && rowData['FileName'].length < 22) {
                            row.push(rowData[header] || ''); // Add exact HrdID value if FileName length is < 22
                          } else {
                            row.push(' - '); // Add ' - ' if FileName length is not < 22
                          }
                        } else {
                          row.push(rowData[header] || '');
                        }
                      });
                      worksheet.addRow(row);
                    });

                  workbook.xlsx.writeBuffer().then((buffer) => {
                    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                    saveAs(blob, filename);
                    this.loading = true
                    
                    setTimeout(() => {
                    this.loading = false;
                    }, 1500);
                  });
    },
  
    exportAsCSVPerBossCode (){
    let Extracted = this.getDataSelected
    if(Extracted.length > 0){
         this.loading = true;
         const filename = `DataExtracted-${this.userInfoo.EmployeeCode}`;
         let data = Extracted.filter((r, i, s) => s.indexOf(r) === i);
         let arr = [];

         for (let i = 0; i < data.length; i++) {
             for (let j = 0; j < data[i].data.length; j++) {
                 arr.push(data[i].data[j]);
             }
         }
         arr.sort((a, b) => {
             const dateA = new Date(a.uploadedDate);
             const dateB = new Date(b.uploadedDate);
             const hoursA = dateA.getHours();
             const hoursB = dateB.getHours();
             const minutesA = dateA.getMinutes();
             const minutesB = dateB.getMinutes();

             const hours24A = hoursA % 12 + (dateA.getHours() >= 12 ? 12 : 0);
             const hours24B = hoursB % 12 + (dateB.getHours() >= 12 ? 12 : 0);

             if (hours24A === hours24B) {
                 if (minutesA === minutesB) {
                 return 0;
                 } else {
                 return minutesA > minutesB ? -1 : 1;
                 }
             } else {
                 return dateA > dateB ? -1 : 1;
             }
             });

         let csvData = arr.map(extractdata => {
             
           return [
             extractdata.Status = extractdata.Status ? `uploaded ` : `not uploaded`,
             extractdata.ConstructionCode,
             extractdata.DodaiDelivery,
             extractdata.DodaiDeliveryCount,
             extractdata.FilingCode,
             extractdata.FileName,
             extractdata.FilingMark,
             extractdata.PlanTitle,
             `"${extractdata.uploadedDate}"`,
             extractdata.Remarks,
             extractdata.HrdID,
             
         ].join(",");
         });
         let csvContent = [
             "Status,ConstructionCode,DodaiDeliveryDate,DodaiDeliveryCount,BossCode,FileName,FilingMark,PlanTitle,UploadedDate,Remarks,HrdID",
             ...csvData
         ].join("\r\n");
         const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
         if (window.navigator.msSaveBlob) {
             window.navigator.msSaveBlob(blob, filename);
         } else {
             const url = URL.createObjectURL(blob);
             const download = document.createElement("a");
             download.href = url;
             download.download = filename;
             download.click();
             URL.revokeObjectURL(url);
         }

         this.loading = false;
    }
    },
   async DeleteForTrialSingle(item){
    console.log(item);
          // await axios.post(`${this.apiFSPCAD14}FilingUploading/Delete`,item).then((recc)=>{
          //                   console.log(recc)
          //               })
          //               const deleteItem = 'http://hrdapps68/boss/api/deletedata';
    
          //                 let formData = {
          //                     'customerCode': item.data[0].ConstructionCode,
          //                     'hrdId': item.data[0].HrdID,
          //                     'planType': item.data[0].FilingCode,
          //                 }
          //                 let url = deleteItem;
          //                 axios.post(url, formData)
          //                 .then(res => {
          //                     console.log(res.data)
          //                     //alert(res.data)
          //                 })
    },
   async DeleteForTrial(){
        await axios.post(`${this.apiFSPCAD14}UploadingMonitoring/deleteItemTrial`,this.getData)
    },
    SelectItem(idx){
        this.selectedRow1 = idx;
    },
    async ChooseItem(item) {
      this.selectedDepartment = item.DepartmentName;
      this.getAllUploadedbyDepartment()
    },

    async triggerGetAllUploadedMultiple(){
        this.getData = [];
        this.FilingMarks = [];
        this.loading = true;
        const startDate = new Date(this.StartDate2);
        const endDate = new Date(this.EndDate2);
        const dateArray = await this.generateDateRange(startDate, endDate);

        // Map over dateArray and fetch data concurrently
        await Promise.all(dateArray.map(async (r) => {
            const res = await axios.post(`${this.apiFSPCAD14}SharedAPI/getDepartmentsFiltered`, {
                selectedDepartmentName: this.selectedDepartment,
                SelectedDate: r
            });
            this.getData.push(...res.data); 
        }));

        this.getData.sort((a, b) => {
            let dateA = new Date(a.data[0].uploadedDate);
            let dateB = new Date(b.data[0].uploadedDate);
            return dateB - dateA;
        });

        this.loading = false;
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
    async triggerGetAllUploaded(item) {
      try {
        await this.getAllUploadedbyDepartment(item);
      } catch (error) {
        console.error('Error triggering getAllUploadedbyDepartment:', error);
      }
    },
    async getAllUploadedbyDepartment(val) {
      this.getData = []
      this.FilingMarks = []
      this.loading = true
      if(val == undefined){
          let res = await axios.post(`${this.apiFSPCAD14}SharedAPI/getDepartmentsFiltered`,
          {selectedDepartmentName:this.selectedDepartment,SelectedDate:this.StartDate2});
          this.getData = res.data
          res.data.filter((r)=>{
            this.FilingMarks.push(r.data[0].FilingCode)
          })
          this.getData.sort((a, b) => {
            let dateA = new Date(a.data[0].uploadedDate);
            let dateB = new Date(b.data[0].uploadedDate);
            return dateB - dateA;
          });
          this.loading = false
      }
    },
    async getAllDepartmentsFromUser() {
       this.Departments = []
      this.loading = true
      setTimeout(() => {
        this.Departments =  [
        { DepartmentName: 'Denki' },
        { DepartmentName: 'Exterior' },
        { DepartmentName: 'Frame' },
        { DepartmentName: 'HACCHU' },
        { DepartmentName: 'INTEGRATED HRD SYSTEM' },
        { DepartmentName: 'Panel Assembly' },
        { DepartmentName: 'Panel Completion' },
        { DepartmentName: 'Plan Application' },
        { DepartmentName: 'SUIDOU' },
        { DepartmentName: 'Structural Panel' },
        { DepartmentName: 'Structural Planning A' },
        { DepartmentName: 'R&D' },
        { DepartmentName: 'UNIT WIRING' },
         ]
         this.loading = false

      }, 300);
    },
  },
};
</script>

<style>
.custom-highlight-row{
  background-color: pink
} 


  .overlay-content {
    display: flex;
    justify-content: center;
    height: 100%; 
    padding-top: 150px; 
  }
  .custom-list {
    height: 20px; 
  }
</style>
