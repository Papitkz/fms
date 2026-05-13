<template>
    <div  v-resize="onResize">
       <div :style="{'border': `2px solid ${themeColor}` }" class="mt-2 mr-2 ml-2" >
          <v-toolbar  elevation="11" dark :color="themeColor">
              <v-toolbar-title style="font-family:Poppins-Regular;font-weight:bold;font-size:24px">Plan Reference</v-toolbar-title>
              <!-- <v-btn @click="deleteTest()">DeleteTEST</v-btn> -->
              <v-row>
                   <v-spacer/> <v-spacer/>
                   <v-icon class="mt-n1 mr-1" style="border:2px solid blue; background-color: blue;" color="white">mdi-check</v-icon><span style="font-family:Poppins-Regular;font-weight:bold;font-size:14px" class="mr-4"> - Local Only</span>
                  <v-icon class="mt-n1 mr-1" style="border:2px solid greenyellow; background-color: greenyellow;" color="white">mdi-check</v-icon><span style="font-family:Poppins-Regular;font-weight:bold;font-size:14px" class="mr-4"> - Connected from Japan</span>
              </v-row>
              <v-btn tile class="ml-2" color="red" dark @click="closeALL()" v-if="ShowCloseButton == true">CLOSE</v-btn>
          </v-toolbar>
  
          <!-- //FIRST INTERFACE USING V-CARD -->
          <v-card :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3" elevation="11" >
              <v-toolbar  elevation="11" height="115px">
                  <v-icon :disabled ="disabledawhile == false" class="mt-12 ml-n2 mr-2" color="red" @click="ActiveUpload()" v-if="this.uploadVal == false">mdi-checkbox-blank-outline</v-icon>
                  <v-icon :disabled ="disabledawhile == false" class="mt-12 ml-n2 mr-2" :color="themeColor"  @click="ActiveUpload()" v-else>mdi-checkbox-marked</v-icon>
               <v-row no-gutters class="mt-6"> 
                  <v-col cols="2">
                      <v-text-field outlined dense label="Customer Code" class="mr-2" @change="LoadConstructionCode()" v-model="CustomerCode" 
                          style="font-family: Poppins-Regular;" :color="themeColor" v-mask="maskCode" clearable @click:clear="closeALL()"
                           @keyup.enter="getCustomerCodeUploadedFile()"/>
                       <v-menu  ref="menu1" v-model="menu1"  :close-on-content-click="false"
                              transition="scale-transition"  offset-y max-width="290px"   
                              min-width="auto" >
                              <template v-slot:activator="{ on, attrs }">
                                  <v-text-field outlined dense  v-model="dateFormattedFrom" :disabled="uploadVal == false"
                                  label="Date From" persistent-hint prepend-inner-icon="mdi-calendar"
                                  v-bind="attrs" v-on="on" style="font-family: Poppins-Regular;" class="mt-n4 mr-2"
                                  :color="themeColor" clearable/>
                              </template>
                              <v-date-picker  v-model="date"  no-title @input="menu1 = false"/>
                          </v-menu>
                  </v-col>
                 
                  <v-col cols="2">
                      <v-text-field outlined dense label="Customer Name" v-model="CustomerCodeKanji" readonly style="font-family: 'MS Gothic';" :color="themeColor" class="mr-2"></v-text-field>
                      <v-menu  ref="menu2" v-model="menu2"  :close-on-content-click="false"
                              transition="scale-transition"  offset-y max-width="290px"   
                              min-width="auto" >
                              <template v-slot:activator="{ on, attrs }">
                                  <v-text-field outlined dense  v-model="dateFormattedTo" :disabled="uploadVal == false"
                                  label="Date To" persistent-hint prepend-inner-icon="mdi-calendar"
                                  v-bind="attrs" v-on="on" style="font-family: Poppins-Regular;" class="mt-n4 mr-2"
                                  :color="themeColor" clearable/>
                              </template>
                              <v-date-picker  v-model="DateTo"  no-title @input="menu2 = false"/>
                          </v-menu>
                  </v-col>
                   <v-col cols="2" class="mr-2">
                  <v-text-field outlined  dense label="House Code" @click:clear="closeALL()"   @input="uppercase1()" @keyup.enter="LoadHouseCode()" v-model="CustomerHouseCode" style="font-family: Poppins-Regular;" :color="themeColor" 
                      clearable/>
                      <v-tooltip bottom>
                        <template v-slot:activator="{ on, attrs }">
                            <v-text-field
                            v-bind="attrs"
                            v-on="on"
                            :disabled="disabledawhile == false"
                            outlined dense
                            v-model="PlanTitle"
                            style="font-family: Poppins-Regular;"
                            :color="themeColor"
                            class="mt-n4"
                            label="Search"
                            @input="uppercase3(), filteredNeededRecord()"
                            />
                        </template>
                        <span style="margin-bottom: 30px;">Plan Title/Boss Code/Filing Mark</span>
                        </v-tooltip>
                  </v-col>
                  <v-col cols="2">
                      <v-text-field outlined dense label=" Search By Code"   @keyup="uppercase()" v-model="SearchCode" style="font-family: Poppins-Regular;" :color="themeColor" 
                      clearable/>
                     <v-chip v-if="filteredViewingforData.length == 0 && PlanTitle" style="color: red; font-weight: bold;" class="mt-n4" label>NO UPLOADED FILE</v-chip>
                  </v-col>
                  <v-col  cols="2" class="ml-1">
                      <v-btn tile :color="themeColor" dark @click="getCustomerCodeUploadedFile()">Enter</v-btn>
                  </v-col>
              </v-row>
              <v-spacer/> <v-divider  inset vertical :style="{'border': `1px solid ${themeColor}` }" class="mr-2" v-if="ItemClickedTitle"></v-divider>
              <v-chip label :color="themeColor" v-if="ItemClickedTitle" ><h3 class="mt-2 white--text" style="font-family: Poppins-Regular;" >{{ItemClickedTitle}}</h3></v-chip>
              </v-toolbar>
          </v-card>


  
          <v-card :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3" elevation="11" v-if="ShowDetailsofPdf == true">
              <v-card-text>
                  <v-row>
                   <v-col xs="12" sm="6" md="4">
                      <div class="table-scroll">
                       <v-card  :style="{'border': `2px solid ${themeColor}` }"
                       >
                          <v-card-text>
                              <v-data-table :headers="headers1" :items="filteredViewingforData" item-key="_id" class="elevation-11 main-table" 
                                          height="40vh" id="main-table" hide-default-footer fixed-header dense :search="PlanTitle" :items-per-page="100000"> 
                              <template v-slot:body="{ items }">
                                  <tbody>
                                  <tr :class="key === selectedRow ? 'custom-highlight-row' : ''" @click="viewItem(key,item)" v-for="(item, key) in items" 
                                      :key="item._id">
                                      <td height="35px" class="text-left" width="30%" 
                                        :style="{'border': `1px solid ${themeColor}`,'border-radius':'0%','font-family':'Poppins-Regular' }"
                                          >
                                          [{{item.BossCode}}] ({{item.FilingMark}}) {{item.PlanTitle}}
                                      </td>
                                  </tr>
                                  </tbody>
                              </template>
                              </v-data-table>
                          </v-card-text>
                          </v-card>
                      </div>
                   </v-col>
                  <v-col xs="12" sm="6" md="8">
                      <div class="table-scroll">
                           <v-card :style="{'border': `2px solid ${themeColor}`}">
                              <v-card-text>
                                  <v-data-table   :headers="headers2" :items-per-page="99999"  :items=" filteredViewingforData.length > 0 ? FilteredForViewingData : []"  item-key="_id" class="elevation-11 main-table" 
                                 height="40vh" id="main-table" hide-default-footer fixed-header dense  :style="{'border': `1px solid ${themeColor}`}">
                                  <template v-slot:body="{ items }">
                                      <tbody>
                                      <tr :class="key === selectedRow1 ? 'custom-highlight-row' : ''" @click="SelectItem(key,item)" v-for="(item, key) in items" 
                                          :key="item.data[0]._id">
                                      <td  height="35px" class="text-center "  width="2%" 
                                            :style="{'border': `1px solid ${themeColor}`,'border-radius':'0%','font-family':'Poppins-Regular' }">
                                          <v-chip  v-if="item.data[0].UploadedType != 'HousePlanSending'" :color="item.data[0].color" class="ma-1 white--text" label   > <v-icon left > mdi-pdf</v-icon>
                                           {{item.data[0].ext}}
                                          </v-chip>
                                          <v-chip v-else :color="item.data[0].color" class="ma-1 white--text" label   > <v-icon left > mdi-pdf</v-icon>
                                           {{item.data[0].ext}}
                                          </v-chip>
                                      </td>
                                      <td height="35px" class="text-center "  width="14%" 
                                             :style="{'border': `1px solid ${themeColor}`,'border-radius':'0%','font-family':'Poppins-Regular' }">
                                          <span  v-if="item.data[0].FileName.length < 22">{{item.data[0].HrdID}}
                                          </span>
                                      </td>
                                      <td height="35px" class="text-center "  width="28%" 
                                            :style="{'border': `1px solid ${themeColor}`,'border-radius':'0%','font-family':'Poppins-Regular' }">
                                           <span  v-if="item.data[0].FileName.length < 22">
                                              (
                                              <v-icon v-if="item.data[0].color === 'primary'" size="small" class="mt-n1 mr-1" style="border:2px solid blue;background-color: blue;" color="white">mdi-check</v-icon>
                                              <v-icon v-else size="small" class="mt-n1 mr-1" style="border:2px solid greenyellow;background-color: greenyellow;" color="white">mdi-check</v-icon>
                                              {{item.data[0].BossDate }})
                                          </span>
                                           <span  v-else> ({{item.data[0].uploadedDate.split(',')[0]}}
                                          ,{{item.data[0].uploadedDate.split(',')[1]}})
                                           </span>
  
                                      </td>
                                      <td height="35px" class="text-center "  width="28%" 
                                        :style="{'border': `1px solid ${themeColor}`,'border-radius':'0%','font-family':'Poppins-Regular' }">
                                          {{item.data[0].Remarks}}
                                      </td>
                                      <td height="35px" class="text-center "  width="28%" 
                                         :style="{'border': `1px solid ${themeColor}`,'border-radius':'0%','font-family':'Poppins-Regular' }">
                                          <v-tooltip bottom>
                                      <template v-slot:activator="{ on }">
                                          <!-- <v-icon :disabled="item.data[0].ext != 'pdf'" :color="themeColor" v-on="on" @click="viewPdf(item)" class="mr-5">mdi-eye</v-icon> -->
                                              <v-icon v-if="item.data[0].ext !== null && item.data[0].ext !== undefined" :color="themeColor" v-on="on" @click="viewPdf(item)" class="mr-5">mdi-eye</v-icon>
                                              </template>
                                              <span>View PDF File</span>
                                                  </v-tooltip>
                                                  <v-tooltip bottom>
                                                  <template v-slot:activator="{ on }">
                                                  <v-icon :color="themeColor" v-on="on" @click="downloadPDF(item)">mdi-file-download</v-icon>
                                                      </template>
                                                  <span>Download File</span>
                                                  </v-tooltip>
                                                  <v-tooltip bottom>
                                              <template v-slot:activator="{ on }">
                                              <v-icon :color="themeColor"  v-on="on" @click="viewDetails(item)" class="ml-5">mdi-chevron-double-right</v-icon>
                                          </template>
                                          <span>View Details</span>
                                      </v-tooltip>
                                              <v-tooltip bottom>
                                              <template v-slot:activator="{ on }">
                                              <v-icon :color="themeColor" v-if=" userInfoo.EmployeeCode == '40923' || userInfoo.EmployeeCode == '35855' || userInfoo.EmployeeCode == '45113' || userInfoo.EmployeeCode == '22690'"
                                               @click="Resend(item)"  v-on="on" class="ml-5">mdi-send</v-icon>
                                          </template>
                                          <span>Resend Item</span>
                                      </v-tooltip>
                                      <v-tooltip bottom>
                                              <template v-slot:activator="{ on }">
                                                  <v-icon v-if="userInfoo.UserAccessRights == 'Admin'" :color="themeColor"  v-on="on" @click="openCouch(item)" class="ml-5">mdi-gesture-double-tap</v-icon>
                                          </template>
                                          <span>View File Couch</span>
                                      </v-tooltip>
                                      </td>
                                      </tr>
                                      </tbody>
                                  </template>
                                  </v-data-table>
                                  
                              </v-card-text>
                           </v-card>
                      </div>
                  </v-col>
                  </v-row>
              </v-card-text>
          </v-card>
       </div>
       
       <div>
          <v-dialog v-model="dialog" persistent width="1000" transition="scale-transition">
              <v-card>
                  <v-toolbar :color="themeColor" dark style="font-family: Poppins-Regular"><h3 style="font-family: Poppins-Regular" class="mt-3 white--text" >{{PreviewTitle}}</h3>
                      <v-spacer/>
                      <!-- <v-icon color="white" class="mr-3" v-clipboard="PreviewPDF">mdi-share-variant</v-icon>
                       -->
                       <v-btn tile @click="previewZoom()" class="mr-3"><v-icon color="white" class="mr-3"  @click="previewZoom()">mdi-eye</v-icon>VIEW ZOOM</v-btn>
                       <v-btn @click="copyToClipboard(PreviewPDF)" tile v-clipboard="() => PreviewPDF" class="mr-3"><v-icon v-clipboard="() => PreviewPDF"  color="white" class="mr-3 " >mdi-share-variant</v-icon> Copy FTP</v-btn>
                      <v-icon @click="ClosePreviewPdf()">mdi-close</v-icon></v-toolbar>
                  <v-card-text>
                      <br/>
                       <iframe style="border:solid #334F78;border-radius:0%"  :src="PreviewPDF" width="100%" height="613px" />
                  </v-card-text>
              </v-card>
          </v-dialog>
       </div>
  
        <div>
          <v-dialog v-model="dialogDetails" persistent width="450px">
              <v-card>
                  <v-toolbar :color="themeColor" dark>
                  <v-toolbar-title style="font-family: Poppins-Regular" >File Details</v-toolbar-title><v-spacer/><v-icon @click="closeDetails()">mdi-close</v-icon></v-toolbar>
                  <v-card-text>
                      <br/>
                      <v-text-field readonly :color="themeColor" style="font-family: Poppins-Regular" v-model="FileDetails.UserProcess" outlined dense label="Process"/>
                      <v-text-field readonly :color="themeColor" style="font-family: Poppins-Regular" v-model="FileDetails.FileName" outlined dense label="File Name"/>
                      <v-text-field readonly :color="themeColor" style="font-family: Poppins-Regular" v-model="FileDetails.UploadedBy" outlined dense label="Uploaded By"/>
                      <v-text-field readonly :color="themeColor" style="font-family: Poppins-Regular" v-model="FileDetails.uploadedDate" outlined dense label="Uploaded Date"/>
                      <v-text-field readonly :color="themeColor" style="font-family: Poppins-Regular" v-model="FileDetails.UploadedByDepartment" outlined dense label="From Department of:"/>
                  </v-card-text>
              </v-card>
          </v-dialog>
       </div>
  
       <div class="text-center">
        <center>
          <v-overlay :value="loading" color="black">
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
      
    </div>
</template>
  
  <script>
  import moment from 'moment'
//   import _ from 'lodash'
  import axios from 'axios'
  export default {
      data() {
          return {
              forDelete :[],
              headers: [
              { width:'15%', text: 'Plan Title',align: 'center', sortable: false,value: 'EmployeeCode', },
              ],
              CustomerCode:'',
              CustomerCodeKanji:"",
              CustomerHouseCode:"",
              FilingMaster:[],
              FilteredCustomerCodeData:[],
              FilteredFileData:[],
              FilteredForViewingData:[],
              FilteredForViewingDataCopy:[],
              maskCode: "XXXXXXX-XXXX",
              DateRange:[],
              dialog:false,
              dialogDetails:false,
              loading:false,
              menu1:false,
              menu2:false,
              HideVcard:true,
              date: (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substring(0, 10),
              dateFormattedFrom:this.formatDate((new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10)),
              DateTo:(new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substring(0, 10),
              dateFormattedTo:this.formatDate((new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10)),
              Item:{},
              PreviewPDF:'',
              PreviewTitle:'',
              ShowDetailsofPdf:false,
              ShowCloseButton:false,
              FileDetails:{},
              ItemClickedTitle:'',
              selectedRow: null,
              selectedRow1:null,
              headers1:[
                   { width:'15%', text: 'PLAN TITLE',align: 'center', sortable: false,value: 'PlanTitleCombined', },
              ],
              headers2:[
                  { width:'5%', text: 'TYPE',align: 'center', sortable: false,value: 'PlanTitle', },
                  { width:'5%', text: 'HRDID',align: 'center', sortable: false,value: 'PlanTitle', },
                  { width:'15%', text: 'DATE',align: 'center', sortable: false,value: 'PlanTitle', },
                  { width:'15%', text: 'REMARKS',align: 'center', sortable: false,value: 'PlanTitle', },
                  { width:'15%', text: 'ACTIONS',align: 'center', sortable: false,value: 'PlanTitle', },
              ],
              uploadVal:false  ,
              PlanTitle:'',
              SearchCode:'',
              HPDMaster:[],
              disabledawhile:false,
              
            
          }
      },
      watch: {
       date () {
             this.dateFormattedFrom = this.formatDate(this.date)
      },
      DateTo () {
             this.dateFormattedTo = this.formatDate1(this.DateTo)
        },
      },
      mounted () {
        //!additional - fritz 05/22/2024
      // this.$store.commit("STORE_ONLINEUSERS", this.$store.state.userInfoo);
      this.getAllMasterHPD() ;
        window.addEventListener('keydown', this.handleKeyDown);  
  
      },
      beforeDestroy() {
               window.removeEventListener('keydown', this.handleKeyDown)
       },
  
    computed: {
        filteredViewingforData() {
            if (this.FilteredCustomerCodeData) {
                return this.FilteredCustomerCodeData.filter((r) => {
                let bossCodeStr = r.BossCode.toString();
                let input = this.PlanTitle;

                if (input.length > 2) {
                    return r.FilingMark.toUpperCase().includes(input.toUpperCase()) ||
                        bossCodeStr.toUpperCase().includes(input.toUpperCase()) ||
                        r.PlanTitle.toLowerCase().includes(input.toLowerCase());  // case insensitive for PlanTitle to search Japanese chars
                } else if (input.length < 2) {
                    return r.FilingMark.toUpperCase().includes(input.toUpperCase()) ||
                        bossCodeStr.toUpperCase().includes(input.toUpperCase()) ||
                        r.PlanTitle.toLowerCase().includes(input.toLowerCase());
                } else {
                    return this.FilteredCustomerCodeData;
                }
                });
            } else {
                return [];
            }
        }
    },
    
  methods: {
   
    async  copyToClipboard(id) {
        this.$clipboard(id)
    },

      openCouch(item){
          let couchView = `http://hrdapps79:5984/_utils/#database/file_management_system/${item._id}`
        window.open(couchView, "_blank");
      },
      async deleteTest() {
      try {
          // Map each item in the array to a promise that resolves with the response of its deletion request
          const deletePromises = this.forDelete.map(r => {
              const deleteItem = 'http://hrdapps68/boss/api/deletedata';
              let formData = {
                  'customerCode': r.CUSTOMER_CODE,
                  'hrdId': r.HRD_ID,
                  'planType': 'PA7',
              };
              return axios.post(deleteItem, formData);
          });
  
          // Wait for all deletion requests to complete
          const responses = await Promise.all(deletePromises);
  
          // Process the responses here if needed
          responses.forEach(response => {
              console.log(response.data);
          });
      } catch (error) {
          console.error(error);
      }
  },
  filteredNeededRecord() {
  if (this.PlanTitle.length > 2) {
    let input = this.PlanTitle; // preserve case for Japanese text search
      
    let b = this.FilteredForViewingDataCopy.filter((r) => {
      // Make search case insensitive for PlanTitle by using lowercase method
      if (r.PlanTitle.toLowerCase().includes(input.toLowerCase())) {
        return true;
      }
      if (r.FilingMark.toUpperCase().includes(input.toUpperCase())) {
        return true;
      }
      if (r.BossCode.toUpperCase().includes(input.toUpperCase())) {
        return true;
      }
    });

    if (b.length > 0) {
      b.forEach((re, index) => {
        this.viewItem(index, re);
      });
      this.filteredViewingforData.filter((r, index) => {
        if (r.FilingMark === b[0].FilingMark) {
          this.selectedRow = index;
        }
      });
    }
  } else {
    let b = this.FilteredForViewingDataCopy.filter((r) => {
      // also do same case insensitive includes for PlanTitleCombined
      return r.PlanTitleCombined.toLowerCase().includes(this.PlanTitle.toLowerCase());
    });
    this.FilteredCustomerCodeData = b;
    this.viewItem(0, this.FilteredCustomerCodeData[0]);
  }
},
     handleKeyDown(event) {
      try {
          if (event.key.startsWith('Arrow')) {
          event.preventDefault();
          let idx = this.selectedRow !== null ? this.selectedRow : -1;
          switch (event.key) {
              case 'ArrowUp':
              idx = Math.max(0, idx - 1); 
              break;
              case 'ArrowDown':
              idx = Math.min(this.FilteredCustomerCodeData.length - 1, idx + 1); 
              break;
          }
          this.selectedRow = idx;
          const tableBody = document.getElementById('main-table').querySelector('tbody');
          const selectedRowElement = tableBody.querySelector(`tr:nth-child(${idx + 1})`);
          if (selectedRowElement) {
              selectedRowElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          const selectedItem = this.FilteredCustomerCodeData[idx];
          this.viewItem(idx,selectedItem)
          return selectedItem;
          }
      } catch (error) {
          // Catch and handle the error here
      }
          },
//manual delete
        async  Resend(item){
            console.log(item)
            
            const shouldUpload = await this.$vToastify.prompt({
                body: "You want to upload this File?",
                answers: { Yes: true, No: false }
            });

            if (shouldUpload) {
                try {
                await axios.post(`${this.apiFSPCAD12}Downloading/reuploadToBoss`, item).then((res)=>{
                    console.log(res);
                    if(res.data){
                    this.$vToastify.success("File uploaded successfully")
                    }
                })
                
                } catch (error) {
                console.error("Error uploading file:", error);
                }
            }
                
        },
       
    //!==== VIEWING PDF ON NEW TAB OF IN BROWSER
    //^==== VIEWING PDF ON NEW TAB OF IN BROWSER
          previewZoom() {
              if (this.PreviewPDF) {
                      const newTab = window.open(this.PreviewPDF, '_blank');
                      newTab.focus();
                  } else {
                     console.error('No valid URL found in this.PreviewPDF');
              }
          },
    //!==== COPY FTP OF ITEM 
    //^==== COPY FTP OF ITEM 
          copyText(){
              console.log(this.PreviewPDF);
          },
    //!==== GETTING OF HOUSE PLAN DOWNLOADING
    //^==== GETTING OF HOUSE PLAN DOWNLOADING
          getAllMasterHPD(){
           axios.get(`${this.apiFSPCAD12}Downloading/getAllHPDMaster`).then((res)=>{
            if(res.data){
              this.HPDMaster = res.data
            }
           })
           },
//DOWNLOAD DATA ZIP OR PDF OR DXF 
          downloadPDF(item){
            
            let backupDownload = `http://boss.ichijo.jp/HeadOfficeOperation/api/downloadZumen?customerCode=${item.data[0].ConstructionCode}&url=http://app.ichijo.jp/files/${item.data[0].backupDownload}`
              console.log(backupDownload);
              let forCheck = this.filteredViewingforData.filter((r,index)=>{
                  if(r.FilingMark === item.data[0].FilingMark){
                      this.selectedRow = index
                      return r.FilingMark === item.data[0].FilingMark
                  }
              })
              if(forCheck.length > 0){
                  item.data[0].DownloadedBy.push(
                  {
                      downloadedBy:this.userInfoo.EmployeeCode,
                      downloadedByWho:this.userInfoo.EmployeeName,
                      downloadedFromDepartment:this.userInfoo.DepartmentName,
                      downloadedDate:moment().format('YYYY-MM-DD, h:mm:ss a')
                  }
                  )
                  this.loading = true
                  let path = item.data[0].Ftp
                  axios.get(path, { responseType: 'blob' })   
                  .then(response => {
                      const blob = new Blob([response.data], { type: 'application/pdf' })
                      const link = document.createElement('a')
                      link.href = URL.createObjectURL(blob)
                      link.download = item.data[0].FileName
                      link.click()
                      URL.revokeObjectURL(link.href)
                      this.loading = false
  
                  }).catch(( ) =>{
                      axios.get(backupDownload, { responseType: 'blob' })
                          .then(response => {
                              const blob = new Blob([response.data], { type: 'application/pdf' })
                                  const link = document.createElement('a')
                                  link.href = URL.createObjectURL(blob)
                                  link.download = item.data[0].FileName
                                  link.click()
                                  URL.revokeObjectURL(link.href)
                                  this.loading = false
                          })
                          .catch(error => {
                              console.error(error)
                          })
                  })
                //   console.log(item)
                  item.data[0]._id = item._id
                  item.data[0]._rev = item._rev
              }else{
                  this.$vToastify.error("wrong pdf download");
              }
          },
    //!==== ENABLING BUTTON
    //^==== ENABLING BUTTON
          ActiveUpload(){
              if(this.uploadVal == false){
                this.uploadVal = true
              }else{
                this.uploadVal = false 
              } 
          },
    //!==== CLOSE FUNCTION
    //^==== CLOSE FUNCTION
          closeDetails(){
               this.dialogDetails = false
               this.FileDetails = {}
          },
//view details of item included users who uploaded the file
          viewDetails(item){
              this.dialogDetails = true
              this.FileDetails = item.data[0]
          },
//closing all record in monitoring
          closeALL(){
              this.PlanTitle = ''
              this.disabledawhile = false
              this.CustomerCode = '',
              this.CustomerCodeKanji = "",
              this.CustomerHouseCode = ""
              this.FilingMaster = [],
              this.FilteredCustomerCodeData = [],
              this.FilteredFileData = [],
              this.FilteredForViewingData =[]
              this.PreviewPDF= '',
              this.PreviewTitle= '',
              this.ShowDetailsofPdf = false
              this.ShowCloseButton = false
              this.ItemClickedTitle = ''
          },
//closing dialog
          ClosePreviewPdf(){
               this.dialog = false
               this.PreviewPDF = ''
               this.PreviewTitle = ''
          },
//view pdf
      async viewPdf(item) {
          if(item.data[0].ext === 'ZIP'){
            this.loading = true;
            this.$vToastify.success('Downloading Zip ....');
            setTimeout(() => {
            window.open(item.data[0].Ftp, "_blank");
            this.loading = false
            }, 2000);
          }else{
            try {

              let pdfSource = "";
              if (item.data && item.data[0] && item.data[0].Ftp) {
                  this.loading = true;
              const response = await fetch(item.data[0].Ftp, { method: 'HEAD' });
              if (response.ok) {
                pdfSource = item.data[0].Ftp;
              this.loading = false
              } 
         else {
            if (item.data[0].BossCode == '564') {
                    //ADDED 01/04
                    const originalFtp = item.data[0].Ftp;
                    const newBaseUrl = 'http://hrdapps79:1234';
                    const newFtp = originalFtp.replace('http://fspcad14:1234', newBaseUrl);
                    const dateTimePart = newFtp.match(/(\d{8}-\d{6})/);
                    if (dateTimePart) {
                        const originalDateTime = dateTimePart[0]; // e.g., 20241228-105000
                        const [date, time] = originalDateTime.split('-');
                        let hours = parseInt(time.substring(0, 2), 10);
                        let minutes = parseInt(time.substring(2, 4), 10);
                        let seconds = parseInt(time.substring(4, 6), 10);
                        seconds -= 1;
                        if (seconds < 0) {
                            seconds = 59;
                            minutes -= 1;
                            if (minutes < 0) {
                                minutes = 59;
                                hours -= 1;
                                if (hours < 0) {
                                    hours = 23;
                                }
                            }
                        }
                        const newTime = `${String(hours).padStart(2, '0')}${String(minutes).padStart(2, '0')}${String(seconds).padStart(2, '0')}`;
                        const newDateTime = `${date}-${newTime}`;
                        const finalFtp = newFtp.replace(originalDateTime, newDateTime);
                        pdfSource = finalFtp
                }
            }else{
                  const result = await axios.post(`${this.apiFSPCAD12}getAPIPDF`, item);
                  pdfSource = result.data;
                }
              }
              } else {
              const result = await axios.post(`${this.apiFSPCAD12}getAPIPDF`, item);
              pdfSource = result.data;
              }
  
              // Now that you have the PDF source, proceed with setting up the preview
              this.PreviewPDF = pdfSource;
              this.dialog = true;
              this.PreviewTitle = `${item.data[0].ConstructionCode} ${item.data[0].PlanTitle}`;
          } catch (error) {
              console.error(error);
              this.$vToastify.error('Failed to load PDF');
          } finally {
              this.loading = false;
          }
          }
          },
//select plan title
      SelectItem(idx){
          this.selectedRow1 = idx;
          
          },

//DISPLAYING UPLOADED FILES OF CONSTRUCTION CODE
viewItem(idx, item) {
    if (item != undefined) {
        this.selectedRow1 = null;
        this.loading = true;
        this.selectedRow = idx;
        this.ItemClickedTitle = item.PlanTitle;

        setTimeout(async () => {
            // Filter the main data list based on the clicked item's FilingCode
            this.FilteredForViewingData = this.FilteredFileData.filter(filteringFile => {
                filteringFile.data[0].BossDate = '';
                filteringFile.data[0].PlanTitleCombined = `[${filteringFile.data[0].FilingCode}] (${filteringFile.data[0].FilingMark}) ${filteringFile.data[0].PlanTitle}`;
                return filteringFile.data[0].FilingCode === item.FilingCode && filteringFile.data[0].Ftp !== "";
            });

            // Sort by uploadedDate initially
            this.FilteredForViewingData.sort((a, b) => {
                return new Date(b.data[0].uploadedDate) - new Date(a.data[0].uploadedDate);
            });

            // Use Promise.all to process each item and set its properties
            await Promise.all(this.FilteredForViewingData.map(async (r) => {
                // *** KEY FIX: Preserve the original HrdID value at the start ***
                const originalHrdId = r.data[0].HrdID;

                try {
                    // --- Case 1: Files from Japan ---
                    if (r.data[0].FileName.length < 22 && r.data[0].UploadedBy == 'JAPAN') {
                        let b = await axios.post(`http://hrdapps79:9828/getBossSingleJapan`, r.data);
                        if (!b.data[0]) throw new Error("No data received from the server");
                        
                        r.data[0].backupDownload = b.data[0].filename;
                        r.data[0].BossDate = b.data[0].completionDay ? `${b.data[0].completionDay}` : `${r.data[0].uploadedDate} `;
                        r.data[0].HrdID = b.data[0].hrdId ? b.data[0].hrdId : '';
                        // Set HrdID1 from the API response, or fallback to original if empty
                        r.data[0].HrdID1 = r.data[0].HrdID || originalHrdId;
                        r.data[0].color = b.data[0].completionDay ? 'green' : 'primary';
                    } 
                    // --- Case 2: Files from other locations (not Japan) ---
                    else if (r.data[0].FileName.length < 22 && r.data[0].UploadedBy != 'JAPAN') {
                        let b;
                        if (r.data[0].HrdID !== '-') {
                            b = await axios.get(`http://hrdapps79:9828/getBossCustomerCode/${r.data[0].ConstructionCode}/${r.data[0].HrdID}/${r.data[0].FilingCode}`);
                        } else {
                            b = await axios.get(`http://hrdapps79:9828/getBossCustomerCodebyDate/${r.data[0].ConstructionCode}/${r.data[0].uploadedDate}/${r.data[0].FilingCode}`);
                        }
                        if (!b.data[0]) throw new Error("No data received from the server");

                        r.data[0].backupDownload = b.data[0].filename;
                        r.data[0].BossDate = b.data[0].completionDay ? `${b.data[0].completionDay}` : `${r.data[0].uploadedDate} `;
                        r.data[0].HrdID = b.data[0].hrdId ? b.data[0].hrdId : '';
                        // Set HrdID1 from the API response, or fallback to original if empty
                        r.data[0].HrdID1 = r.data[0].HrdID || originalHrdId;
                        r.data[0].color = b.data[0].completionDay ? 'green' : 'primary';
                    } 
                    // --- Case 3: Local uploads ---
                    else {
                        r.data[0].BossDate = moment(r.data[0].uploadedDate).format('YYYY/MM/DD HH:mm:ss');
                        // *** KEY FIX: Assign the preserved original value to HrdID1 ***
                        r.data[0].HrdID1 = originalHrdId;
                        r.data[0].color = 'primary';
                        r.data[0].HrdID = ''; // Clear HrdID for display purposes as intended
                    }
                } catch (error) {
                    // Fallback in case of an API error
                    r.data[0].HrdID1 = originalHrdId;
                    r.data[0].color = 'primary';
                    r.data[0].BossDate = `${r.data[0].uploadedDate} `;
                    r.data[0].HrdID = '';
                    console.error("Error processing item in viewItem:", error);
                }
            }));

            // Final sort by BossDate
            this.FilteredForViewingData.sort((a, b) => {
                return new Date(b.data[0].BossDate) - new Date(a.data[0].BossDate);
            });

            // Apply date filter if the checkbox is checked
            if (this.uploadVal) {
                this.FilteredForViewingData = this.FilteredForViewingData.filter(r => {
                    let date = r.data[0].uploadedDate.split(",")[0];
                    return date >= this.dateFormattedFrom && date <= this.dateFormattedTo;
                });
                // Re-sort after filtering
                this.FilteredForViewingData.sort((a, b) => {
                    return new Date(b.data[0].BossDate) - new Date(a.data[0].BossDate);
                });
            }
            this.loading = false;
        }, 1000);
    } else {
        this.loading = false;
    }
},
//formatted date
          formatDate1(DateTo) {
              if (!DateTo) return null
              const [year, month, day] = DateTo.split('-')
              return `${year}-${month}-${day}`
          },
          formatDate (date) {
              if (!date) return null
              const [year, month, day] = date.split('-')
              return `${year}-${month}-${day}`
          },
//MAIN FUNCTION OF PLAN REFERENCE
          getCustomerCodeUploadedFile(){

            //EMPTY THE VARIABLES
              this.PlanTitle = ''
              this.disabledawhile = true
              this.selectedRow = null
              if(!this.SearchCode){
               if(this.uploadVal == false){//UPLOAD VAL IS CHECKBOX
            // ERROR TRAPPINGS BY CLICKING ENTER WITHPOUT CONTROL NUMBER
               if(!this.CustomerCode){
                      this.$vToastify.warning("Please Input Customer Code");
                      return false
              }else{

              this.loading = true
              setTimeout(() => {
              this.ShowDetailsofPdf = true
              this.ShowCloseButton = true
              let filteredData = []
              this.FilteredForViewingData =[]
              axios.get(`${this.apiFSPCAD12}SharedAPI/GetCustomerCodeLatest/${this.CustomerCode}`).then((res)=>{
                  if(res.data){
                    //RECORD OF ALL UPLOADED BASED ON CONTROL NUMBER
                      this.FilteredFileData = res.data
                    // IF MERON
                      if(this.FilteredFileData.length > 0){

                     this.FilteredFileData.filter(rr=>{ 
                    // IPUPUSH TO ANOTHER ARRAY NAMED filteredData*
                          if(rr.data[0].BossCode){
                              filteredData.push(rr.data[0])
                          }
                      })
                        let result = filteredData.reduce((unique, o) => {
                    //removing duplicate data with same filing code and plantitle
                        if(!unique.some(obj => obj.FilingCode === o.FilingCode && obj.PlanTitle === o.PlanTitle)) {
                        o.PlanTitleCombined = `[${o.FilingCode}] (${o.FilingMark}) ${o.PlanTitle}`
                        unique.push(o);
                        }
                      return unique;
                      },[]);
                      // total ng nicondition based sa nireduce
                      // this is the only extension of file for return
                      const filteredResult = filteredData.filter((r) => {
                          return r.BossCode!== undefined && (r.ext === 'pdf' || r.ext === 'PDF' || r.ext === 'ZIP'|| r.ext === 'zip');
                      });
                      
                      //converting FilingCode a number data type into string
                      const groupedByFilingCodeType = filteredResult.reduce((acc, item) => {
                          const key = typeof item.FilingCode === 'number'? 'numeric' : 'string';
                          acc[key] = acc[key] || [];
                          acc[key].push(item);
                          return acc;
                      }, {});
                      
                      //loop every file based on filing code by group or by batch
                      for (let fileType in groupedByFilingCodeType) {
                          if (groupedByFilingCodeType.hasOwnProperty(fileType)) {
                              for (let filingCode in groupedByFilingCodeType[fileType]) {
                                  if (groupedByFilingCodeType[fileType].hasOwnProperty(filingCode)) {
                                      if (Array.isArray(groupedByFilingCodeType[fileType][filingCode])) {
                                          const oppositeKey = fileType === 'numeric'? 'string' : 'numeric';
                                          const oppositeFilingCode = Object.keys(groupedByFilingCodeType[oppositeKey]).find(key => key === filingCode);
                                          if (oppositeFilingCode && Array.isArray(groupedByFilingCodeType[oppositeKey][oppositeFilingCode])) {
                                              groupedByFilingCodeType[fileType][filingCode].forEach(item => {
                                                  item.Plantitle = groupedByFilingCodeType[oppositeKey][oppositeFilingCode][0].Plantitle;
                                              });
                                          }
                                      }
                                  }
                              }
                          }
                      }
  
                      if (groupedByFilingCodeType && Array.isArray(groupedByFilingCodeType.numeric) && Array.isArray(groupedByFilingCodeType.string)) {
                          for (let i = 0; i < groupedByFilingCodeType.numeric.length; i++) {
                              for (let j = 0; j < groupedByFilingCodeType.string.length; j++) {
                                  if (groupedByFilingCodeType.numeric[i].FilingCode == groupedByFilingCodeType.string[j].FilingCode) {
                                      groupedByFilingCodeType.numeric[i].PlanTitle = groupedByFilingCodeType.string[j].PlanTitle;
                                      groupedByFilingCodeType.numeric[i].FilingCode = groupedByFilingCodeType.string[j].FilingCode;
                                      groupedByFilingCodeType.numeric[i].BossCode = groupedByFilingCodeType.string[j].BossCode;
                                      break; 
                                  }
                              }
                          }
  
                          const array = [ ...groupedByFilingCodeType.string, ...groupedByFilingCodeType.numeric, ].filter((item, index, arr) => {
                              return arr.findIndex((otherItem) => {
                                  return item.FilingCode === otherItem.FilingCode;
                              }) === index;
                          });
  
                          this.FilteredCustomerCodeData = array;
                          this.viewItem(0,array[0]) //DIRECT CLICK INTO FIRST INDEX OF PLAN TITLE
                      } else {
                          this.FilteredCustomerCodeData = result;
                          this.viewItem(0,result[0])
                          
                      }
                      
                      this.FilteredForViewingDataCopy = this.FilteredCustomerCodeData
                      return false
                      
                      }else{
                      this.FilingMaster = [],
                      this.FilteredCustomerCodeData = [],
                      this.FilteredFileData = [],
                      this.FilteredForViewingData =[]
                      this.PreviewPDF= '',
                      this.PreviewTitle= '',
                      this.ShowDetailsofPdf = false
                      this.ShowCloseButton = false
                      this.$vToastify.error("No Data Found !");
                      this.ItemClickedTitle = ''
                  }
                  }
                 
              })
              this.loading = false;
            }, 1500);
           }
          } else{
              this.selectedRow = null
              this.loading = true
              setTimeout(() => {
              this.ShowDetailsofPdf = true
              this.ShowCloseButton = true
              this.FilteredForViewingData =[]
               axios.get(`${this.apiFSPCAD12}SharedAPI/GetCustomerCodeLatest/${this.CustomerCode}`).then((res)=>{
                  if(res.data){

                        //irereturn yung equal na customer code based sa ininput
                      this.FilteredFileData = res.data.filter(r=>{
                          r.data[0]._id = r._id
                          r.data[0]._rev = r._rev
                          return (
                              r.data[0].ConstructionCode == this.CustomerCode
                          )
                      })  
                      
                      //irereturn same with date selected
                     let returnfiltered = this.FilteredFileData.filter((r)=>{
                          let date = r.data[0].uploadedDate.split(",")[0];
                          
                          return date >= this.dateFormattedFrom && date <= this.dateFormattedTo;
                      })

                      //based on boss code
                      let forFilteredSelection = []
                      returnfiltered.filter((r)=>{
                             if(r.data[0].BossCode !== undefined){
                              forFilteredSelection.push(r.data[0])
                              }
                      })
  
                       this.FilteredCustomerCodeData = forFilteredSelection
  
                      const Extracted  = this.FilteredFileData.filter((item) => {
                      item.data[0].HouseType = ''
                      item.data[0].JoutouDate = ''
                      let date = item.data[0].uploadedDate.split(",")[0];
  
                      return date >= this.dateFormattedFrom && date <= this.dateFormattedTo;
                      });

                      if(Extracted.length > 0){
                          this.FilteredCustomerCodeData = forFilteredSelection
                          this.FilteredForViewingDataCopy = this.FilteredCustomerCodeData
                          this.viewItem(0,forFilteredSelection[0])
                      }else{
                      this.FilingMaster = [],
                      this.FilteredCustomerCodeData = [],
                      this.FilteredFileData = [],
                      this.FilteredForViewingData =[]
                      this.PreviewPDF= '',
                      this.PreviewTitle= '',
                      this.ShowDetailsofPdf = false
                      this.ShowCloseButton = false
                      this.$vToastify.error("No Data Found !");
                      this.ItemClickedTitle = ''
                      
                      }
                  }
              })
               this.loading = false;
               }, 1500);
          }  
          } else{
              let FilteredCode =   this.HPDMaster.filter((re)=>{
                  return (
                      re.OperationName == this.SearchCode
                  )
              })
              if(FilteredCode.length > 0){
  
              if(this.uploadVal == false){
  
              if(!this.CustomerCode){
                      this.$vToastify.warning("Please Input Customer Code");
                      return false
              }else{
  
              this.loading = true
              setTimeout(() => {
              this.ShowDetailsofPdf = true
              this.ShowCloseButton = true
              let filteredData = []
              this.FilteredForViewingData =[]
              axios.get(`${this.apiFSPCAD12}SharedAPI/GetCustomerCodeLatest/${this.CustomerCode}`).then((res)=>{
                  if(res.data){
                      this.FilteredFileData = res.data
                      if(this.FilteredFileData.length >0){
                       this.FilteredFileData.filter(rr=>{
                          filteredData.push(rr.data[0])
                      })
  
                      //!COMPARE TWO ARRAYS AND RETURN SAME
                      const results = filteredData.filter(({ FilingMark: id1 }) => 
                      FilteredCode[0].FilingSelected.some(({ HRD_FILING_CODE: id2 }) => id2 === id1));
  
                      let result = results.reduce((unique, o) => {
                      if (!unique.some(obj => obj.FilingCode === o.FilingCode && obj.PlanTitle === o.PlanTitle) && o.Ftp) {
                          o.PlanTitleCombined = `[${o.FilingCode}] (${o.FilingMark}) ${o.PlanTitle}`
                          unique.push(o);
                      }
                      return unique;
                      }, []);
                    //12-06
                      let forreturnResult = result
                    //   let forreturnResult = result.filter((re)=>{
                    //               return re.ext !== 'zip'
                    //   })
                      this.FilteredCustomerCodeData = forreturnResult

                        const sortNumMap = {};
                        FilteredCode[0].FilingSelected.forEach((item) => {
                            sortNumMap[item.ZUMEN_TITLE_ID] = item.SortNum;
                        });

                        this.FilteredCustomerCodeData.sort((a, b) => {
                            const sortNumA = sortNumMap[a.BossCode];
                            const sortNumB = sortNumMap[b.BossCode];
                            return sortNumA - sortNumB;
                        });

                      this.FilteredForViewingDataCopy = forreturnResult
                      return false
                      }else{
                      this.FilingMaster = [],
                      this.FilteredCustomerCodeData = [],
                      this.FilteredFileData = [],
                      this.FilteredForViewingData =[]
                      this.PreviewPDF= '',
                      this.PreviewTitle= '',
                      this.ShowDetailsofPdf = false
                      this.ShowCloseButton = false
                      this.$vToastify.error("No Data Found !");
                      this.ItemClickedTitle = ''
                  }
                  }
                 
              })
              this.loading = false;
            }, 1500);
           }
          }else{
               this.selectedRow = null
              this.loading = true
              setTimeout(() => {
              this.ShowDetailsofPdf = true
              this.ShowCloseButton = true
              let filteredData = []
              this.FilteredForViewingData =[]
               axios.get(`${this.apiFSPCAD12}SharedAPI/GetCustomerCodeLatest/${this.CustomerCode}`).then((res)=>{
                  if(res.data){
                      this.FilteredFileData = res.data.filter(r=>{
                          r.data[0]._id = r._id
                          r.data[0]._rev = r._rev
                          return (
                              r.data[0].ConstructionCode == this.CustomerCode
                          )
                      })
  
                      const Extracted  = this.FilteredFileData.filter((item) => {
                      item.data[0].HouseType = ''
                      item.data[0].JoutouDate = ''
                      let date = item.data[0].uploadedDate.split(",")[0];
                      // return date >= this.dateFormattedFrom && date <= this.dateFormattedTo;
  
                      return date >= this.dateFormattedFrom && date <= this.dateFormattedTo;
                      });
  
                      if(Extracted.length >0){
                       Extracted.filter(rr=>{
                          filteredData.push(rr.data[0])
                      })
                      const filteredResults = filteredData.filter(({ FilingMark: id1 }) => 
                      FilteredCode[0].FilingSelected.some(({ HRD_FILING_CODE: id2 }) => id2 === id1));
  
                      let result = filteredResults.reduce((unique, o) => {
                      if(!unique.some(obj => obj.FilingCode === o.FilingCode && obj.PlanTitle === o.PlanTitle)) {
                      o.PlanTitleCombined = `[${o.FilingCode}] (${o.FilingMark}) ${o.PlanTitle}`
                      unique.push(o);
                      }
                      return unique;
                      },[]);
                      //12-06
                       const filteredResult = result.filter((r) => {
                          return r.BossCode!== undefined && (r.ext === 'pdf' || r.ext === 'PDF' || r.ext === 'ZIP' || r.ext === 'zip');
                      });
            
                      // this.FilteredCustomerCodeData = filteredResult
                      const groupedByFilingCodeType = filteredResult.reduce((acc, item) => {
                          const key = typeof item.FilingCode === 'number'? 'numeric' : 'string';
                          acc[key] = acc[key] || [];
                          acc[key].push(item);
                          return acc;
                      }, {});
                      for (let fileType in groupedByFilingCodeType) {
                          if (groupedByFilingCodeType.hasOwnProperty(fileType)) {
                              for (let filingCode in groupedByFilingCodeType[fileType]) {
                                  if (groupedByFilingCodeType[fileType].hasOwnProperty(filingCode)) {
                                      if (Array.isArray(groupedByFilingCodeType[fileType][filingCode])) {
                                          const oppositeKey = fileType === 'numeric'? 'string' : 'numeric';
                                          const oppositeFilingCode = Object.keys(groupedByFilingCodeType[oppositeKey]).find(key => key === filingCode);
                                          if (oppositeFilingCode && Array.isArray(groupedByFilingCodeType[oppositeKey][oppositeFilingCode])) {
                                              groupedByFilingCodeType[fileType][filingCode].forEach(item => {
                                                  item.Plantitle = groupedByFilingCodeType[oppositeKey][oppositeFilingCode][0].Plantitle;
                                              });
                                          }
                                      }
                                  }
                              }
                          }
                      }
  
                      if (groupedByFilingCodeType && Array.isArray(groupedByFilingCodeType.numeric) && Array.isArray(groupedByFilingCodeType.string)) {
                          for (let i = 0; i < groupedByFilingCodeType.numeric.length; i++) {
                              for (let j = 0; j < groupedByFilingCodeType.string.length; j++) {
                                  if (groupedByFilingCodeType.numeric[i].FilingCode == groupedByFilingCodeType.string[j].FilingCode) {
                                      groupedByFilingCodeType.numeric[i].PlanTitle = groupedByFilingCodeType.string[j].PlanTitle;
                                      groupedByFilingCodeType.numeric[i].FilingCode = groupedByFilingCodeType.string[j].FilingCode;
                                      groupedByFilingCodeType.numeric[i].BossCode = groupedByFilingCodeType.string[j].BossCode;
                                      break; 
                                  }
                              }
                          }
  
                          const array = [...groupedByFilingCodeType.numeric, ...groupedByFilingCodeType.string].filter((item, index, arr) => {
                              return arr.findIndex((otherItem) => {
                                  return item.FilingCode === otherItem.FilingCode;
                              }) === index;
                          });
  
                          this.FilteredCustomerCodeData = array;
                          this.viewItem(0,array[0])
                      } else {
                          this.FilteredCustomerCodeData = result; // Set to an empty array or any other default value you prefer
                          this.viewItem(0,result[0])
                      }
                      
                      this.FilteredForViewingDataCopy = this.FilteredCustomerCodeData
                      this.loading = false
                      return false
                      }else{
                      this.FilingMaster = [],
                      this.FilteredCustomerCodeData = [],
                      this.FilteredFileData = [],
                      this.FilteredForViewingData =[]
                      this.PreviewPDF= '',
                      this.PreviewTitle= '',
                      this.ShowDetailsofPdf = false
                      this.ShowCloseButton = false
                      this.$vToastify.error("No Data Found !");
                      this.ItemClickedTitle = ''
                  }
                  }
              })
               this.loading = false;
               }, 1500);
          }
          }else{
              this.$vToastify.error("No Operation Name Found !");
          }
  
            
          }
          },
//LOADING A CONSTRCTION CODE HOUSECODE , HOUS NAME
          LoadHouseCode() {
              if(this.CustomerHouseCode.length == 5 ){
              axios.get(`${this.apiFSPCAD12}UploadingMonitoring/getConstructionName1/${this.CustomerHouseCode}`).then((res)=>{
                  if(res.data ){
                      this.CustomerCodeKanji = res.data[0].ConstructionName
                      this.CustomerHouseCode = res.data[0].NameCode
                      this.CustomerCode = res.data[0].ConstructionCode
                      this.getCustomerCodeUploadedFile()
                  }else{
                      this.$vToastify.warning("No House Code Found !");
                  }
              })
          }
          },
//LOADING A CONSTRCTION CODE HOUSECODE , HOUS NAME
          LoadConstructionCode() {
              if(this.CustomerCode.length == 12 ){
              axios.get(`${this.apiFSPCAD12}UploadingMonitoring/getConstructionName/${this.CustomerCode}`).then((res)=>{
                  if(res.data){
                      this.CustomerCodeKanji = res.data[0].ConstructionName
                      this.CustomerHouseCode = res.data[0].NameCode
                  }else{
                      this.$vToastify.warning("No Customer Code Found !");
                  }
              })
          }
          },
//SMALL CASES CHARACTER CONVERTER INTO CAPITAL
          uppercase() {
           this.SearchCode = this.SearchCode.toUpperCase();
          },
//SMALL CASES CHARACTER CONVERTER INTO CAPITAL
          uppercase1() {
           this.CustomerHouseCode = this.CustomerHouseCode.toUpperCase();
          },
 //SMALL CASES CHARACTER CONVERTER INTO CAPITAL         
          uppercase3() {
         this.PlanTitle = this.PlanTitle.toUpperCase();
      },
      },
  
  }
  </script>
  
  <style scoped>
  .table-scroll thead th {
    background: #333;
    color: #fff;
    position: -webkit-sticky;
    position: sticky;
    top: 0;
  }
  /* .table-scroll {
    position: relative;
    width:100%;
    z-index: 1;
    margin: auto;
    overflow: auto;
    height: 50vh;
  } */
  .table-scroll table {
    width: 100%;
    margin: auto;
    border-collapse: separate;
    border-spacing: 0;
  }
  .table-wrap {
    position: relative;
  }
  .table-scroll thead th {
    background: #333;
    color: #fff;
    position: -webkit-sticky;
    position: sticky;
    top: 0;
  }
  div.wrapper { 
      position : absolute;
      top : 0px;
      left : -30px;
      width : 100%;
      height : 100%;
      min-width: 80px;
      min-height: 80pax;
      display: flex;
      justify-content: center;
      /* align-items: center; */
      flex-direction: column;
      gap: 10px;
  }
  div.rect { 
      position : absolute;
      width : 70px;
      height : 70px;
      border : 2px solid white;
      border-radius: 5px;
      transform :rotate(calc(var(--i) * 105deg)) scale(0);
      animation: scale 0.5s ease-in-out calc(var(--i) * 0.5s) infinite alternate ;
      box-shadow: 1px 1px 10px rgba(1, 9, 8, 0.479);
  }

  
  @keyframes scale {
      from { 
          transform : scale(0) rotate(calc(var(--i) * 35deg));
      }to {
          transform: scale(1) rotate(calc(var(--i) * 35deg));;    
      }
  }
  .custom-highlight-row{
    background-color: pink
  }
  .code input {
    text-transform: uppercase !important;
    
  }
  /* test */
  
  @font-face {
    font-family: 'MS Gothic';
    src: url('http://hrdapps79:1234/ftp/systemFont/gaigotg.woff');
  }
  
  </style>
