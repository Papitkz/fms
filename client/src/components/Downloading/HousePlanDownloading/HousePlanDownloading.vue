<template>
  <div  v-resize="onResize">
    <center>
    <!-- //THIS IS WILL BE THE INTERFACE OF DOWNLOADING IF NOT MOBILE -->
     <div :style="{'border': `2px solid ${themeColor}`,'width':'1040px' }" class="mt-5 mr-2 ml-2 hidden-sm-and-down" >
          <v-toolbar  elevation="11" dark :color="themeColor">
              <v-toolbar-title style="font-family:Poppins-Regular;font-weight:bold;font-size:24px" >House Plan Downloading</v-toolbar-title>
            <v-spacer/><v-btn tile color="red" @click="clear()">Clear</v-btn>
          </v-toolbar>

    <!-- //INTERFACE OF DOWNLOADING  -->
       <v-toolbar  elevation="11" class="ml-3 mr-3 mb-3 mt-3" :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" >
          <v-row class="mt-6">
            <v-col cols="4">
              <v-text-field outlined dense :color="themeColor" label="Customer Code"  clearable v-mask="maskCode" style="font-family: Poppins-Regular;"
              v-model="CustomerCodeSingle"  @keyup.enter="PushCustomerCode()"/>
            </v-col>
            <v-col cols="2">
               <v-menu offset-y>
              <template v-slot:activator="{ on, attrs }">
                  <v-btn v-bind="attrs" v-on="on" tile :color="themeColor" dark block>. . .</v-btn>
                </template>
                <v-list>
                  <v-list-item  style=" font-family: Poppins-Regular" @click="openDialog('Customer')">Customer Code</v-list-item>
                  <v-list-item  style=" font-family: Poppins-Regular" @click="openDialog('House')">House Code</v-list-item>
                </v-list>
              </v-menu>
            </v-col>
            <v-col cols="3">
              <v-text-field outlined dense :color="themeColor" label="Operations" v-model="OperationNameVal" @keyup.enter="GetFilteredMaster()" clearable
                prepend-inner-icon="mdi-magnify" style="font-family: Poppins-Regular;" @keyup="uppercase()" @click:clear="forPrint = []"/>
            </v-col>
             <v-col cols="2" >
              <v-btn tile :color="themeColor" dark block @click="openDialog2()" class="hidden-sm-and-down">Select Operations</v-btn>
              <v-btn tile :color="themeColor"  class="hidden-md-and-up" dark block @click="openDialog2()">...</v-btn>
            </v-col>
            <v-col cols="1">
            </v-col>
          </v-row>
       </v-toolbar>

    <!-- v-if="showdownloadDialog == true" -->
      <v-card class="ml-3 mr-3 mb-3 mt-3" :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}"  elevation-11 > 
        <v-card-text >
         <v-row>
          <v-col cols="6">
            
            <v-data-table :style="{ 'border': `1px solid ${themeColor}` }" height="45vh" :headers="computedHeaders" fixed-header :items="newCodescopy" dense
                :items-per-page="itemsPerPage" hide-default-footer>
              <template v-slot:body="{ items }">
                <tbody>
                  <tr v-for="(item, key) in items" :key="key">
                    <td class="text-center" style="font-family:Poppins-Regular" :color="themeColor">{{ item.ConstructionCode }}</td>
                    <td v-if="item.results && item.results.length > 0" class="text-center" style="font-family:Poppins-Regular" :color="themeColor">
                      <v-icon small @click="checkAvailable(item)" :color="themeColor">mdi-eye</v-icon> {{ item.results.length }}/{{ forPrint.length }}
                    </td>
                  </tr>
                </tbody>
              </template>
            </v-data-table>
            <v-row no-gutters class="mt-n3 ml-n12">
              <v-checkbox
                  style="font-family:Poppins-Regular; color:black"
                  class="mb-n6 ml-12 black--text"
                  color="black"
                  label="Retain Construction Code?"
                  v-model="Retain"
                  :style="{ 'color': `${themeColor}` }"
                  type="checkbox"
                  id="retainConstructionCode"
                />
            </v-row>
          </v-col>
          <v-col cols="6">
              <v-data-table :headers="headers2" dense  fixed-header :items="forPrint" height="40vh" :style="{'border': `1px solid ${themeColor}` }"
              hide-default-footer>
                <template v-slot:body="{ items }">
                 <tbody>
                   <tr v-for="(item, key) in items"   :key="key">
                    <td class="text-center " 
                    :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                    <span >{{item.HRD_FILING_CODE}}</span>
                    </td>
                    <td class="text-center " 
                    :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                    <span v-if="ItemFilingMark">{{item.ZUMEN_TITLE_NAME}}</span>
                    </td>
                    <td class="text-center" :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                      {{ item.SortNum ? item.SortNum : item.SORT_NO }}
                    </td>
                   </tr>
                 </tbody>
                </template>
            </v-data-table>
            
            <v-text-field  outlined dense :color="themeColor" label="Optional Zip Title" v-model="Ziptitle" 
                style="font-family: Poppins-Regular;" class="mb-n6 mt-1" clearable/>
            <v-btn block class="mt-1" :color="themeColor" tile dark @click="downloadPdf()">Download PDF<v-icon>mdi-file-download</v-icon></v-btn>
          </v-col>
         </v-row>
        </v-card-text>
       </v-card>
     </div>

    <!-- //THIS IS WILL BE THE INTERFACE OF DOWNLOADING IF MOBILE -->
    <div :style="{'border': `2px solid ${themeColor}`,'width':'100%' }"  class="mt-5 mr-2 ml-2 hidden-md-and-up" >
          <v-toolbar  elevation="11" dark :color="themeColor">
              <v-toolbar-title style="font-family:Poppins-Regular;font-weight:bold;font-size:24px">House Plan Downloading</v-toolbar-title>
            <v-spacer/>
      </v-toolbar>

        <v-toolbar  elevation="11" class="ml-3 mr-3 mb-3 mt-3" :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" >
          <v-row class="mt-6">
            <v-col cols="4">
              <v-text-field outlined dense :color="themeColor" label="Customer Code"  clearable v-mask="maskCode" style="font-family: Poppins-Regular;"
              v-model="CustomerCodeSingle"  @keyup.enter="PushCustomerCode()"/>
            </v-col>
            <v-col cols="2">
              <v-btn tile :color="themeColor" dark block @click="openDialog()">. . .</v-btn>
            </v-col>
            <v-col cols="3">
              <v-text-field outlined dense :color="themeColor" label="Operations" v-model="OperationNameVal" @keyup.enter="GetFilteredMaster()" clearable
                prepend-inner-icon="mdi-magnify" style="font-family: Poppins-Regular;" @keyup="uppercase()" @click:clear="forPrint = []"/>
            </v-col>
             <v-col cols="2" >
              <v-btn tile :color="themeColor" dark block @click="openDialog2()" class="hidden-sm-and-down">Select Operations</v-btn>
              <v-btn tile :color="themeColor"  class="hidden-md-and-up" dark block @click="openDialog2()">...</v-btn>
            </v-col>
            <v-col cols="1">
            </v-col>
          </v-row>
       </v-toolbar>

    <!-- v-if="showdownloadDialog == true" -->
      <v-card class="ml-3 mr-3 mb-3 mt-3" :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}"  elevation-11 > 
        <v-card-text >
         <v-row>
          <v-col cols="6">
            <v-data-table :style="{ 'border': `1px solid ${themeColor}` }" height="49vh" :headers="computedHeaders" fixed-header :items="newCodescopy" dense
                :items-per-page="itemsPerPage" hide-default-footer>
            <template v-slot:body="{ items }">
              <tbody>
                <tr v-for="(item, key) in items" :key="key">
                  <td class="text-center" style="font-family:Poppins-Regular" :color="themeColor">{{ item.ConstructionCode }}</td>
                  <td v-if="item.results && item.results.length > 0" class="text-center" style="font-family:Poppins-Regular" :color="themeColor">
                    <v-icon small @click="checkAvailable(item)" :color="themeColor">mdi-eye</v-icon> {{ item.results.length }}/{{ forPrint.length }}
                  </td>
                </tr>
              </tbody>
            </template>
          </v-data-table>
          <v-row no-gutters class="mt-n3 ml-n12">
              <v-checkbox
                  style="font-family:Poppins-Regular; color:black"
                  class="mb-n6 ml-12 black--text"
                  color="black"
                  label="Retain Construction Code?"
                  v-model="Retain"
                  :style="{ 'color': `${themeColor}` }"
                  type="checkbox"
                  id="retainConstructionCode"
                />
            </v-row>
          </v-col>
          <v-col cols="6">
              <v-data-table :headers="headers2" dense  fixed-header :items="forPrint" height="40vh" :style="{'border': `1px solid ${themeColor}` }"
              hide-default-footer>
                <template v-slot:body="{ items }">
                 <tbody>
                   <tr v-for="(item, key) in items"   :key="key">
                    <td class="text-center " 
                    :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                    <span >{{item.HRD_FILING_CODE}}</span>
                    </td>
                    <td class="text-center " 
                    :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                    <span v-if="ItemFilingMark">{{item.ZUMEN_TITLE_NAME}}</span>
                    </td>
                     <td class="text-center " 
                    :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                    <span v-if="ItemFilingMark">{{item.ZUMEN_TITLE_NAME}}</span>
                    </td>
                   </tr>
                 </tbody>
                </template>
            </v-data-table>
            <v-text-field  outlined dense :color="themeColor" label="Optional Zip Title" v-model="Ziptitle" 
                style="font-family: Poppins-Regular;" class="mb-n6 mt-1" clearable/>
            <v-btn block class="mt-1" :color="themeColor" tile dark @click="downloadPdf()">Print PDF</v-btn>
          </v-col>
         </v-row>
        </v-card-text>
       </v-card>
    </div>
    </center>

    <!-- //DIALOG WHERE WE CAN PASTE OR INPUT CONSTRUCTION CODES -->
    <div>
      <v-dialog v-model="dialog" persistent width="450px">
        <v-card>
          <v-toolbar :color="themeColor" dense><h3 class="mt-3 white--text"  style="font-family: Poppins-Regular;">Paste {{settype}} Code/s</h3>
          <v-spacer/><v-icon color="white" @click="closeDialog()">mdi-close</v-icon></v-toolbar>
          <v-card-text>
            <br/>
          <v-textarea height="350px" outlined :color="themeColor" no-resize v-model="ListOfCodes" />
          </v-card-text>
          <v-card-actions>
            <v-btn dark block class="mt-n7" @click="PushCustomerCode()" :color="themeColor" tile>Add</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>
    
    <!-- //DIALOG FOR MASTER MAINTENANCE -->
    <div>
      <v-dialog v-model="dialog2" persistent width="1650px">
        <v-card>
          <v-toolbar :color="themeColor" dense><h3 class="mt-3 white--text"  style="font-family: Poppins-Regular;">Select Operation</h3>
          <v-spacer/><v-icon color="white" @click="closeDialog2()">mdi-close</v-icon></v-toolbar>
          <v-card-text>
            <br/>
            <v-row no-gutters>
              <v-col xs="12" sm="8" md="3" class="mr-2">
                <v-text-field outlined dense style="font-family: Poppins-Regular;"  v-model="OperationNameVal"
                 :color="themeColor" label="Search Operations" clearable  @keyup="uppercase()" @keyup.enter="GetFilteredMaster()" class="code"/>
              </v-col>
              <v-col xs="12" sm="8" md="3" class="mr-2">
                <v-autocomplete outlined dense style="font-family: Poppins-Regular;"  :color="themeColor" label="Department Name"
                 :items="Department" v-model="ItemDepartment" @change="FilterSection()" clearable/>
              </v-col>
              <v-col xs="12" sm="8" md="3" class="mr-2">
                <v-autocomplete outlined dense style="font-family: Poppins-Regular;"  :color="themeColor" label="Section Name"
                :items="Section" v-model="ItemSection" clearable/>
              </v-col>
              <v-col xs="8" sm="4" md="2">
                <v-btn block  :color="themeColor" dark til @click="GetFilteredMaster()">Search</v-btn>
              </v-col>
            </v-row>

            <v-row>
              <v-col cols="8">
                <v-card :style="{'border': `2px solid ${themeColor}` }" elevation-11>
                  <v-card-text>
                    <v-data-table :headers="headers1"  dense  fixed-header :items="FilteredMasterMainte"
                height="40vh">
                 <template v-slot:body="{ items }">
                    <tbody>
                      <tr :class="key === selectedRow ? 'custom-highlight-row' : ''" @click="SelectItem(key,item)" v-for="(item, key) in items" 
                        :key="item.ID">
                        <td  class="text-center " 
                          :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                          <input type="checkbox" :color="themeColor" v-model="selected" v-if="key === selectedRow"/>
                          <input type="checkbox" :color="themeColor" v-model="notselected" v-else/>
                        </td>
                        <td class="text-center " 
                          :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                          {{item.ID}}
                        </td>
                        <td class="text-center " 
                          :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                          {{item.OperationName}}
                        </td>
                        <td class="text-center " 
                          :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                          {{item.DepartmentName}}
                        </td>
                        <td class="text-center " 
                          :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                          {{item.SectionName}}  
                        </td>
                      </tr>
                    </tbody>
                   </template>
               </v-data-table>
                  </v-card-text>
                </v-card>
              </v-col>
              <v-col cols="4">
                 <v-card :style="{'border': `2px solid ${themeColor}` }" elevation-11 >
                  <v-card-text>
                     <v-data-table :headers="headers2" dense  fixed-header :items="ItemFilingMark" height="36vh">
                       <template v-slot:body="{ items }">
                        <tbody>
                          <tr v-for="(item, key) in items"   :key="key">
                           <td class="text-center " 
                           :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                           <span >{{item.HRD_FILING_CODE}}</span>
                           </td>
                           <td class="text-center " 
                           :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                           <span v-if="ItemFilingMark">{{item.ZUMEN_TITLE_NAME}}</span>
                           </td>
                            <td class="text-center " 
                            :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                            <span>{{item.SortNum}}</span>
                            </td>
                          </tr>
                        </tbody>
                       </template>
                     </v-data-table>
                     <v-btn block :color="themeColor" dark tile @click="ProceedtoDownload()">Select</v-btn>
                  </v-card-text>
                 </v-card>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-dialog>
    </div>

    <!-- //DIALOG WHERE WE CAN CHECK IF ITS ALREADY IN FILE MANAGEMENT -->
    <div>
      <v-dialog v-model="dialog3" persistent width="450px">
        <v-card>
          <v-toolbar :color="themeColor" dense>
            <h3 class="mt-3 white--text"  style="font-family: Poppins-Regular;">No Record Found for Filing Plan</h3>
          </v-toolbar>
          <v-card-text>
            <br/>
          <v-textarea height="350px" outlined :color="themeColor" no-resize v-model="ListOfCodes"/>
          </v-card-text>
          <v-card-actions>
            <v-card-text>
              <v-row class="mt-n7">
                <v-col>
                  <v-btn dark block class="mt-n7" :color="themeColor" tile @click="extractToCSV()">EXTRACT TO CSV</v-btn>
                </v-col>
                <v-col>
                  <v-btn dark block class="mt-n7" :color="themeColor" tile @click="copyText()" v-clipboard="ListOfCodes1">COPY</v-btn>
                </v-col>
              </v-row>
              <v-row class="mt-6">
                <v-col>
                <v-btn dark block class="mt-n7" @click="closeIt()" :color="themeColor" tile>OK</v-btn>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>

    <!-- //DIALOG THAT SHOWS AVAILABLE DATA PER CUSTOMER CODE -->
    <div>
      <v-dialog v-model="dialogAvailable" persistent width="750px">
        <v-card>
          <v-toolbar :color="themeColor" dense><h3 class="mt-3 white--text"  style="font-family: Poppins-Regular;">Available Data</h3>
          </v-toolbar>
          <v-card-text>
            <br/>
            <v-data-table :itemsPerPage="9000" hide-default-footer fixed-header height="250px" :items="availableItems" :headers="availableHeader">

            </v-data-table>
          </v-card-text>
          <v-card-actions>
            <v-btn dark block class="mt-n7" :color="themeColor" tile @click="closedialogAvailable()">OK</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>

    <div>
      <v-dialog v-model="mergederrorDownloadDialog" persistent width="750px">
        <v-card>
          <v-toolbar :color="themeColor" dense><h3 class="mt-3 white--text"  style="font-family: Poppins-Regular;">Merged Error Record</h3>
          </v-toolbar>
          <v-card-text>
            <br/>
            <v-data-table :itemsPerPage="9000" hide-default-footer fixed-header height="250px" :items="mergederrorDownloadArray"
             :headers="mergederrorDownloadHeader">

            </v-data-table>
          </v-card-text>
          <v-card-actions>
            <v-btn dark block class="mt-n7" :color="themeColor" tile @click="mergederrorDownloadDialog = false">OK</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>
    

    <!-- //LOADERS -->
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
import _ from 'lodash'
import axios from 'axios'
export default {
  data() {
    return {
      mergederrorDownloadArray:[],
      mergederrorDownloadHeader:[
        { width:'5%', text: 'Customer Code', align: 'center',sortable: false, value: 'customerCpde', },
        { width:'15%', text: 'Filing Mark', align: 'center',sortable: false, value: 'filingmark', },
        { width:'15%', text: 'Error Trappings', align: 'center',sortable: false, value: 'error', },

      ],
      mergederrorDownloadContent:'',
      mergederrorDownloadDialog:false,
      search:'',
      maskCode:'XXXXXXX-XXXX',
      dialogDownload:true,
      dialog:false,
      dialog2:false,
      Retain:false,
      headers1:[
          { width:'5%', text: 'ID', align: 'center',sortable: false, value: 'ID', },
          { width:'15%', text: 'Name', align: 'center',sortable: false, value: '', },
          { width:'25%', text: 'Operation Name', align: 'center',sortable: false, value: '', },
          { width:'25%', text: 'Department Name', align: 'center',sortable: false, value: '', },
          { width:'25%', text: 'Section Name', align: 'center',sortable: false, value: '', },
      ],
      headers2:[
          { text: 'Filing Plan', align: 'center',sortable: false, value: '', },
          { text: 'Filing Mark', align: 'center',sortable: false, value: '', },
          { text: 'Sort No.', align: 'center',sortable: false, value: '', },
      ],
      headeeer:[
          {width:'90%', text: 'Customer Code', align: 'center',sortable: false, value: 'ConstructionCode', },
      ],
      headeeer1:[
          {width:'90%', text: 'Customer Code', align: 'center',sortable: false, value: 'ConstructionCode', },
          {width:'10%', text: 'Available', align: 'center',sortable: false, value: 'pcs', },
      ],
      availableHeader:[
          { text: 'Customer Code', align: 'center',sortable: false, value: 'ConstructionCode', },
          { text: 'Filing Mark', align: 'center',sortable: false, value: 'FilingMark', },
          { text: 'Plan Title', align: 'center',sortable: false, value: 'PlanTitle', },

      ],
      ItemDepartment:'',
      ItemSection:'',
      selectedRow:null,
      selected:true,
      notselected:false,
      CustomerCode:'',
      CustomerCodeSingle:'',
      ListOfCodes:'',
      itemsPerPage:1000,
      SingleControlNumber:'',
      operationName:'',
      verifyDownload:'',
      verifyDisabled:'',
      verifyDownloadOne:'',
      loading:false,
      OperationNameVal: '',
      showdownloadDialog:false,
      Ziptitle:'',
      verifyNeedFilingPlan:'',
      dialog3: false,
      MultipleControlNumber: '',
      ListOfCodes1: '',
      settype:'',
      dialogAvailable:false,
      availableItems:[],
      downloadforHouseCodeCopy:[],
      downloadforHouseCode:[],
      CompiledPDFforComparing:[],
      ForFileConstructions:[],
      Section:[],
      forPrint:[],
      newCodes1:[],
      HPDMaster:[],
      FilingData:[],
      Department:[],
      newCodescopy:[],
      ItemFilingMark:[],
      FilteredMasterMainte:[],
    }
  },
  watch: {
    dialog2(newValue) {
      if(newValue){
        this.ItemDepartment = this.userInfoo.DepartmentName
        setTimeout(() => {
          this.FilterSection()
          let SectionFiltered = this.Section.filter((res)=>{
            return res === this.userInfoo.SectionName
          })
          this.ItemSection = SectionFiltered[0]
          setTimeout(() => {
              this.GetFilteredMaster()
          }, 300);
          
        }, 300);
      }
      
    }
  },
  mounted () {
    
    //FETCHING MASTER MAINTENANCE OF HOUSE PLAN DOWNLOADING
    this.getAllMasterHPD();
  },
  computed: {
    computedHeaders() {
      const hasResults = this.newCodescopy.some(item => item.results && item.results.length > 0);
      return hasResults ? this.headeeer1 : this.headeeer;
    },
  },
  methods: {
    //FUNCTION FOR PUSHING CUSTOMER CODE INTO ARRAY NEEDED FOR DOWNLOAD
    async PushCustomerCode(){
    //FIRST CONDITION OF DIALOG IS NOT OPEN
    this.newCodes1= []
    this.newCodescopy = []
    if(this.dialog != true){
    //SINGLE CUSTOMER CODE
    if(!this.CustomerCodeSingle){
            this.$vToastify.warning("Please input Control Number/House Code");
            return false
    }
    //IF NOT SINGLE CUSTOMER CODE
    else{
    //CONDITION THAT WE CAN PUSH CUSTOMER CODE
    if(this.CustomerCodeSingle.length == 12){
           console.log('PUSHING USING CUSTOMER CODE');
           this.settype == 'Customer'
           this.ForFileConstructions.push({ConstructionCode:this.CustomerCodeSingle})
           this.CustomerCodeSingle = ''
           const arr = this.ForFileConstructions.reduce((result,obj)=>{
           let row = result.find(x => x.ConstructionCode === obj.ConstructionCode)
           if (!row)
                result.push({...obj})
            return result
            },
          [])
      this.newCodes1 = arr
      this.newCodescopy = arr
      }
    //CONDITION THAT WE CAN PUSH HOUSE CODE
    else if(this.CustomerCodeSingle.length == 5) {  
          console.log('HOUSE CODE');
          this.settype == 'House'
          this.ListOfCodes = this.CustomerCodeSingle
          this.ForFileConstructions.push({ConstructionCode:this.CustomerCodeSingle})
          this.CustomerCodeSingle = ''
          let a = this.ListOfCodes.replace(/[\s,?]+/g, "")
          let b = a.match(/.{5}/g,'$1<br/>') 
          if(!b){return false}
          b.forEach(async val=> {
            let res = await axios.get(`${this.apiFSPCAD14}UploadingMonitoring/getConstructionName1/${val}`)
            this.newCodes1.push({ConstructionCode:res.data[0].ConstructionCode})
            this.newCodescopy.push({ConstructionCode:val})
            this.downloadforHouseCode.push({ConstructionCode:res.data[0].ConstructionCode})
          }) 
          this.downloadforHouseCodeCopy = this.newCodes1
        }
        else{
          this.$vToastify.warning("Customer Code must be 12 digits");
          this.ForFileConstructions = []
        }
       }
    }
    //SECOND CONDITION OF DIALOG IS NOT OPEN
    else{
    //CONDITIONING BASED ON HOUSE
    if(this.settype == 'House'){
          if(!this.ListOfCodes){
              this.$vToastify.warning("Please input House Code");
              return false
          }
          let a = this.ListOfCodes.replace(/[\s,?]+/g, "")
          let b = a.match(/.{5}/g,'$1<br/>') 
          if(!b){return false}
          b.forEach(async val=>{
          if(!_.includes(this.newCodes1,val)&& val.length == 5){
            console.log(val,'haha');
            
           let res = await axios.get(`${this.apiFSPCAD14}UploadingMonitoring/getConstructionName1/${val}`)
              this.newCodes1.push({ConstructionCode:val})
              this.newCodescopy.push({ConstructionCode:val})
              this.downloadforHouseCode.push({ConstructionCode:res.data[0].ConstructionCode})
          }
          this.downloadforHouseCodeCopy = this.newCodes1
          }) 
          this.closeDialog()
     }
    //CONDITIONING BASED ON CUSTOMER CODE
    else{
      if(!this.ListOfCodes){
       this.$vToastify.warning("Please input Control Number");
         return false
       }

       let a = this.ListOfCodes.replace(/[\s,?]+/g, "")
       let b = a.match(/.{12}/g,'$1<br/>') 
       if(!b){return false}
       b.forEach(val=>{
       if(!_.includes(this.newCodes1,val)&& val.length == 12 && val[7]=='-'){
             this.newCodes1.push({ConstructionCode:val})
             this.newCodescopy.push({ConstructionCode:val})
      }
      }) 
        this.closeDialog()
      }
    }
    },
  // MAIN FUNCTION OF DOWNLOADING PDF
    async downloadPdf(){
      // IF HOUSE CODE INPUTTED IT WILL BE PUSHED IN THIS
      if(this.settype == 'House'){
        this.newCodes1 = this.downloadforHouseCode
      }

    // CONDITION 1 = THIS IS THE FUNCTION OF NOT MERGE DOWNLOADING
    if (this.verifyDisabled == true && this.verifyDownload == false) {
       console.log('NOT MERGE');
      try {
          this.loading = true;

          // Fetch the latest uploaded per construction code
          const result = await Promise.all(
              this.newCodes1.map((r) => {
                  return axios.get(`${this.apiFSPCAD14}SharedAPI/GetCustomerCodeLatest/${r.ConstructionCode}`);
              })
          );

          // Prepare for printing
          let forPrinting = [];
          const forPrintable = result.flatMap((r) => r.data);

          // Filter for PDFs
          forPrintable.forEach((rr2) => {
              if (rr2.data[0].FileName.length < 22 || 
                  (rr2.data[0].FileName.length > 22 && 
                  rr2.data[0].UploadedType !== 'HousePlanSending' && 
                  rr2.data[0].ext !== 'zip')) {
                  forPrinting.push(rr2.data[0]);
              }
          });

          // Remove duplicates and keep the latest uploaded based on uploaded date
          let resultforTRY = forPrinting.reduce((unique, o) => {
              const index = unique.findIndex(obj =>
                  obj.ConstructionCode === o.ConstructionCode && obj.FilingCodefile === o.FilingCodefile
              );
              if (index >= 0) {
                  const existingDate = new Date(unique[index].uploadedDate);
                  const currentDate = new Date(o.uploadedDate);
                  if (currentDate > existingDate) {
                      unique[index] = o;
                  }
              } else {
                  unique.push(o);
              }
              return unique;
          }, []);

          // Filter results based on FilingMark
          let results = resultforTRY.filter(({ FilingMark: id1 }) => 
              this.forPrint.some(({ HRD_FILING_CODE: id2 }) => id2 === id1)
          ).map((item) => {
              const matchingForPrint = this.forPrint.find(({ HRD_FILING_CODE }) => HRD_FILING_CODE === item.FilingMark);
              return {
                  ...item,
                  Sortnum: matchingForPrint ? matchingForPrint.SortNum : null
              };
          });

          // Sort results by sortNum
          results.sort((a, b) => a.Sortnum - b.Sortnum);

          // Compare arrays and return non-duplicates
          let arr3arr3 = [].concat(
              results.filter(obj1 => 
                  this.newCodes1.every(obj2 => 
                      obj1.ConstructionCode !== obj2.ConstructionCode 
                  )
              ),
              this.newCodes1.filter(obj2 => 
                  results.every(obj1 => 
                      obj2.ConstructionCode !== obj1.ConstructionCode 
                  )
              )
          );

          // Group results by ConstructionCode
          const dataByConstructionCode = {};
          if (results.length > 0) {
              results.forEach((resultItem) => {
                  const constructionCode = resultItem.ConstructionCode;
                  if (!dataByConstructionCode.hasOwnProperty(constructionCode)) {
                      dataByConstructionCode[constructionCode] = [];
                  }
                  dataByConstructionCode[constructionCode].push(resultItem);
              });
          }

          // If filing plan settings were checked
          if (this.verifyNeedFilingPlan) {
              this.loading = false;
              const forDownloadForConstructionCode = [];
              for (const constructionCode in dataByConstructionCode) {
                  const resultsForConstructionCode = dataByConstructionCode[constructionCode];
                  results.forEach((item) => {
                      if (item.ConsCode === constructionCode) {
                          forDownloadForConstructionCode.push(item);
                      }
                  });

                  resultsForConstructionCode.forEach(( test) => {
                      forDownloadForConstructionCode.push({
                          Ziptitle: this.Ziptitle,
                          FTP: test.DownloadFtp,
                          ConsCode: test.ConstructionCode,
                          OperationName: this.OperationNameVal,
                          directFTP: test.Ftp,
                          sortNum: test.Sortnum,
                          HRD_FILING_CODE: test.FilingMark
                      });
                  });

                  forDownloadForConstructionCode.sort((a, b) => a.sortNum - b.sortNum);
                  let arr1 = forDownloadForConstructionCode.filter(obj1 => this.forPrint.every(obj2 => obj1.HRD_FILING_CODE !== obj2.HRD_FILING_CODE));
                  let arr2 = this.forPrint.filter(obj2 => forDownloadForConstructionCode.every(obj1 => obj2.HRD_FILING_CODE !== obj1.HRD_FILING_CODE));
                  let arr3 = arr1.concat(arr2);
                  let uniqueHRDFilingCodes = [];
                  if (arr3.length === 0) {
                      uniqueHRDFilingCodes.push({ filingMaRK: 'COMPLETE', FilingName: '??' });
                  }

                  arr3.forEach(item => {
                      if (!uniqueHRDFilingCodes.some(code => code.filingMaRK === item.HRD_FILING_CODE)) {
                          uniqueHRDFilingCodes.push({ filingMaRK: item.HRD_FILING_CODE, FilingName: item.ZUMEN_TITLE_NAME });
                      }
                  });

                  this.dialog3 = true;
                  this.ListOfCodes += `${constructionCode}\n`;
                  this.ListOfCodes1 += `${constructionCode}\n`;
                  uniqueHRDFilingCodes.forEach((code) => {
                      this.ListOfCodes += `(${code.filingMaRK}) ${code.FilingName}\n`;
                  });

                  this.ListOfCodes += '\n';
              }
              if (arr3arr3.length > 0) {
                  arr3arr3.forEach((r) => {
                      this.ListOfCodes += `${r.ConstructionCode}\n`;
                      this.ListOfCodes += `(ERROR) ?\n`;
                  });
              }

              let showDialog = true;
              this.$watch('dialog3', (newValue, oldValue) => {
                  this.loading = true;
                  if (oldValue === true && newValue === false && showDialog) {
                      this.$vToastify.prompt({
                          body: "You want to proceed download?",
                          answers: { Yes: true, No: false }
                      }).then(value => {
                          if (value) {
                              if (value === true) {
                                  setTimeout(async () => {
                                      this.$vToastify.success("Please Wait");
                                      let uniqueId;
                                      if (typeof crypto !== 'undefined' && crypto.randomUUID) {
                                          uniqueId = crypto.randomUUID();
                                      } else {
                                          uniqueId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
                                      }
                                      const dirtime = moment().format('YYYYMMDD-HHmmss') + this.userInfoo.EmployeeCode + '-' + uniqueId;
                                      const downloadPromises = results.map(async (fordownload) => {
                                          fordownload.fordownloadDirectoryTime = dirtime;
                                          fordownload.Ziptitle = this.Ziptitle;
                                          const path = fordownload.Ftp;
                                          const response = await axios.get(path, { responseType: 'blob' });
                                          const blob = new Blob([response.data], { type: 'application/pdf' });
                                          const link = document.createElement('a');
                                          link.href = URL.createObjectURL(blob);
                                          link.download = fordownload.FileName;
                                          const formData = new FormData();
                                          formData.append('myData', JSON.stringify(fordownload));
                                          formData.append('files[]', blob);
                                          const url = `${this.apiFSPCAD14}submitform`;
                                          const res = await axios.post(url, formData, {
                                              headers: {
                                                  'Content-Type': 'multipart/form-data',
                                                  dataType: 'json',
                                              },
                                          });
                                          return res.data;
                                      });
                                      const resultData = await Promise.all(downloadPromises);
                                      let res;
                                      try {
                                          res = await axios.post(`${this.apiFSPCAD14}test`, resultData[0]);
                                      } catch (err) {
                                          this.$vToastify.error('No Data Found');
                                          return; // Stop execution if the post request fails
                                      }
                                      try {
                                          const path = res.data.ftp;
                                          this.$vToastify.success('Loading, Please wait ..');
                                          await new Promise((resolve) => setTimeout(resolve, 2500));
                                          const openedWindow = window.open(path, '_blank');
                                          if (!openedWindow) {
                                              throw new Error('Popup failed to open');
                                          }
                                          this.newCodes1 = [];
                                          this.newCodescopy = [];
                                          this.loading = false;

                                      } catch (err) {
                                          // Handle error
                                      }
                                  }, 900);
                              }
                          } else {
                              this.$vToastify.error("Cancelled !");
                              this.loading = false;
                          }
                      });
                      showDialog = false;
                  }
              });
          } else {
              // If filing is not checked, process normally
              results.sort((a, b) => a.sortNum - b.sortNum);

              let uniqueId;
              if (typeof crypto !== 'undefined' && crypto.randomUUID) {
                  uniqueId = crypto.randomUUID();
              } else {
                  uniqueId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
              }
              const dirtime = moment().format('YYYYMMDD-HHmmss') + this.userInfoo.EmployeeCode + '-' + uniqueId;
              const downloadPromises = results.map(async (fordownload) => {
                  fordownload.fordownloadDirectoryTime = dirtime;
                  fordownload.Ziptitle = this.Ziptitle;
                  const path = fordownload.Ftp;
                  const response = await axios.get(path, { responseType: 'blob' });
                  const blob = new Blob([response.data], { type: 'application/pdf' });
                  const formData = new FormData();
                  formData.append('myData', JSON.stringify(fordownload));
                  formData.append('files[]', blob);
                  const url = `${this.apiFSPCAD14}submitform`;
                  const res = await axios.post(url, formData, {
                      headers: {
                          'Content-Type': 'multipart/form-data',
                          dataType: 'json',
                      },
                  });
                  return res.data;
              });
              
              const resultData = await Promise.all(downloadPromises);
              let res;
              try {
                  res = await axios.post(`${this.apiFSPCAD14}test`, resultData[0]);
              } catch (err) {
                  this.$vToastify.error('No Data Found');
              }
              try {
                  const path = res.data.ftp;
                  this.$vToastify.success('Loading, Please wait ..');
                  await new Promise((resolve) => setTimeout(resolve, 2500));
                  window.open(path, '_blank');
                  this.newCodes1 = [];
                  this.newCodescopy = [];
                  this.loading = false;
              } catch (err) {
                  // Handle error
              }
          }
      } catch (error) {
          // Handle error
      } finally {
          this.loading = false;
      }
    }
    // CONDITION 2 = THIS IS THE FUNCTION OF COMBINED ONE
    else if (this.verifyDownloadOne == true && this.verifyDisabled == false && this.verifyDownload == false ){
        console.log('COMBINED ONE')
        const dirtime = moment().format('YYYYMMDD-hhmmss');
        this.loading = true
        //GETTING THE LATEST CUSTOMER CODES
        let Title = this.Ziptitle  !== '' ? this.Ziptitle : dirtime
        const result = await Promise.all(
          this.newCodes1.map((r) => {
            return axios.get(`${this.apiFSPCAD14}SharedAPI/GetCustomerCodeLatest/${r.ConstructionCode}`);
          })
        );
        // PUSHING ALL CONTROL NUMBER TO ONE ARRAY FOR PRINT PDF
        let forPrinting = []
        const forPrintable = result.flatMap((r) => r.data);
            forPrintable.map((rr2)=>{
                 if(  rr2.data[0].FileName.length < 22 || rr2.data[0].FileName.length > 22 && rr2.data[0].UploadedType !== 'HousePlanSending' && rr2.data[0].ext !='zip')
                 forPrinting.push((rr2.data[0]))
         })

        //TO REMOVE DUPLICATES DATA FROM API FETCHED//
        //  let resulltAllLatest = forPrinting.reduce((unique, o) => {
        //     const index = unique.findIndex(
        //          (obj) =>
        //           obj.ConstructionCode === o.ConstructionCode &&
        //           obj.FilingCodefile === o.FilingCodefile
        //   );
        //     //SORTING UPLOADED DATA GET BASED ON UPLOADEDDATE//
        //     if (index !== -1) {
        //       const currentDate = new Date(unique[index].uploadedDate);
        //       const newDate = new Date(o.uploadedDate);
        //       if (newDate > currentDate ||
        //           (newDate.getTime() === currentDate.getTime() &&
        //               o.uploadedTime === 'am' && unique[index].uploadedTime === 'pm')) {
        //           unique[index] = o;
        //       }
        //     } else {
        //         unique.push(o);
        //     }
        //       return unique;
        //   }, []);
        //! added 11-13
        let resulltAllLatest = forPrinting.reduce((unique, o) => {
          // Check if the current object should be skipped
          if (o.UploadedType === 'HousePlanSending') {
              return unique; // Skip this object
          }

          const index = unique.findIndex(
              (obj) =>
                  obj.ConstructionCode === o.ConstructionCode &&
                  obj.FilingCodefile === o.FilingCodefile
          );

          // SORTING UPLOADED DATA GET BASED ON UPLOADEDDATE//
          if (index !== -1) {
              const currentDate = new Date(unique[index].uploadedDate);
              const newDate = new Date(o.uploadedDate);
              if (newDate > currentDate ||
                  (newDate.getTime() === currentDate.getTime() &&
                      o.uploadedTime === 'am' && unique[index].uploadedTime === 'pm')) {
                  unique[index] = o;
              }
          } else {
              unique.push(o);
          }
          return unique;
      }, []);
       
        // COMPARING THE ALL FILES FILING MARK TO MASTER SELECTED FOR DOWNLOADING//
          const ComparedFilingMarkbasedtoMaster = resulltAllLatest.filter(({ FilingMark: id1 }) =>
          this.forPrint.some(({ HRD_FILING_CODE: id2 }) => id2 === id1)
        )

        ComparedFilingMarkbasedtoMaster.sort((a, b) => {
              const constructionCodeA = a.ConstructionCode;
              const constructionCodeB = b.ConstructionCode;
              if (constructionCodeA < constructionCodeB) return -1;
              if (constructionCodeA > constructionCodeB) return 1;

              const sortNumA = this.forPrint.find(item => item.HRD_FILING_CODE === a.FilingMark)?.SortNum || 0;
              const sortNumB = this.forPrint.find(item => item.HRD_FILING_CODE === b.FilingMark)?.SortNum || 0;
              return sortNumA - sortNumB;
        });
        

        //IF HAVE DATA SORTED AND IF ITS NOT EMPTY//
        if(ComparedFilingMarkbasedtoMaster.length > 0){
           let download =  await axios.post(`${this.apiFSPCAD14}Downloading/MergeIntoOnePDF`,
             {array:ComparedFilingMarkbasedtoMaster, title:Title , dirtime:dirtime ,OperationNameVal:this.OperationNameVal})
          
        if(download.data){
            try{
              let path = download.data.FTP;
                axios.get(path, { responseType: 'blob' }).then(response => {
               const blob = new Blob([response.data], { type: 'application/pdf' });
               const link = document.createElement('a');
               link.href = URL.createObjectURL(blob);
               link.download = download.data.FileName;
               link.click();
               URL.revokeObjectURL(link.href);
               this.loading = false;
               this.forDownload = [];
               this.newCodes1 = [];
               this.newCodescopy = []
             }).catch(console.error);
            }catch(err){
              let path = download.data.FTP1;
              axios.get(path, { responseType: 'blob' }).then(response => {
               const blob = new Blob([response.data], { type: 'application/pdf' });
               const link = document.createElement('a');
               link.href = URL.createObjectURL(blob);
               link.download = download.data.FileName;
               link.click();
               URL.revokeObjectURL(link.href);
              //  this.loading = false;
              //  this.forDownload = [];
              //  this.newCodes1 = [];
              //  this.newCodescopy = []
              if(this.Retain == false){
                 this.loading = false;
                 this.forDownload = [];
                 this.newCodes1 = []; 
                 this.newCodescopy = []
               }else{
                 this.loading = false;
                 this.forDownload = [];
                 // this.newCodes1 = []; 
                 // this.newCodescopy = []
               }
             }).catch(console.error);
            }
          }
         }
         else{
           this.$vToastify.warning("No Available Data for Download ..");
           this.loading = false;
         }
    }
    else{
    // CONDITION 3 = THIS IS THE FUNCTION OF MERGE DOWNLOADING
     console.log('MERGE FUNCTION')

          this.loading = true;
          let forDownload = [];
          let directoryTime = moment().format('YYYYMMDD-hhmmss');

          //IF CONTROL NUMBER WAS ONLY 1
          if(this.newCodes1.length == 1){ 
          console.log('MERGE PDF SINGLE CONTROL NUMBER');
          this.SingleControlNumber = this.newCodes1[0].ConstructionCode;
          Promise.all(this.newCodes1.map((r) => {
            return axios.get(`${this.apiFSPCAD14}SharedAPI/GetCustomerCodeLatest/${r.ConstructionCode}`);
          })).then( async(result) => {
            let forDownloadPush = []
                result.forEach((r) => {
                r.data.forEach((r1) => {
                  if ((r1.data[0].ext === 'pdf' || r1.data[0].ext === 'PDF') &&  r1.data[0].ext !== 'dxf' ) {
                      forDownloadPush.push(r1.data[0]);
                  }
                });
          });

          // IF THE CONTROL NUMBER DONT HAVE ANY UPLOAD
          if (forDownloadPush.length == 0) {
              this.$vToastify.warning("No Record");
              this.loading = false;
          } 
          // IF THE CONTROL NUMBER HAVE UPLOAD
          else {
          //GETTING THE CONTROL NUMBER FOR UPLOAD AND GETTING THE LATEST UPLOAD
          let resultforTRY = forDownloadPush.reduce((unique, o) => {
                    const index = unique.findIndex(
                        (obj) =>  obj.ConstructionCode === o.ConstructionCode && obj.FilingCodefile === o.FilingCodefile
          );
          if (index !== -1) {
                    const currentDate = new Date(unique[index].uploadedDate);
                    const newDate = new Date(o.uploadedDate);
                    if (newDate > currentDate ||
                        (newDate.getTime() === currentDate.getTime() &&
                            o.uploadedTime === 'am' && unique[index].uploadedTime === 'pm')) {
                        unique[index] = o;
                    }
          }else {
                   unique.push(o);
          }
          return unique;
        },[]);

        //!added 11-13
        // const mergePrinting = resultforTRY
        //   .filter(({ FilingMark: id1, UploadedType }) => 
        //       this.forPrint.some(({ HRD_FILING_CODE: id2 }) => id2 === id1) && 
        //       UploadedType !== 'HousePlanSending'
        //   )
        //   .map((item) => {
        //       const matchingForPrint = this.forPrint.find(({ HRD_FILING_CODE }) => HRD_FILING_CODE === item.FilingMark);
              
        //       // CHECKING OF SORT NUMBER TO SORT THE FILING MARKS
        //       return {
        //           ...item,
        //           Sortnum: matchingForPrint ? matchingForPrint.SortNum : null 
        //       };
        //   });
          const mergePrinting = resultforTRY
          .filter(({ FilingMark: id1 }) => 
              this.forPrint.some(({ HRD_FILING_CODE: id2 }) => id2 === id1)
          )
          .map((item) => {
              const matchingForPrint = this.forPrint.find(({ HRD_FILING_CODE }) => HRD_FILING_CODE === item.FilingMark);
              
              // CHECKING OF SORT NUMBER TO SORT THE FILING MARKS
              return {
                  ...item,
                  Sortnum: matchingForPrint ? matchingForPrint.SortNum : null 
              };
          });

          // const mergePrinting = resultforTRY.filter(  ({ FilingMark: id1 }) =>
          //     this.forPrint.some(({ HRD_FILING_CODE: id2 }) => id2 === id1)).map( (item) => {
          //     const matchingForPrint = this.forPrint.find(({ HRD_FILING_CODE }) => HRD_FILING_CODE === item.FilingMark);
              
          //     //CHECKING OF SORT NUMBER TO SORT THE FILING MARKS
          //     return {
          //         ...item,
          //         Sortnum: matchingForPrint ? matchingForPrint.SortNum : null 
          //     };
          // });

          let warningShown = false;
            if (mergePrinting.length > 0) {
                //PUSHING INTO ONE ARRAY THE CUSTOMER CODES HAVE THE FILING MARKS SELECTED
                await Promise.all(mergePrinting.map(async (test) => {
                let b = await axios.get(`${this.apiFSPCAD14}UploadingMonitoring/getConstructionName/${test.ConstructionCode}`);
                forDownload.push({
                    FTP: test.DownloadFtp,
                    ConsCode: this.SingleControlNumber,
                    OperationName: this.OperationNameVal,
                    Directory: directoryTime,
                    directFTP: test.Ftp,
                    sortNum: test.Sortnum,
                    FilingMark: test.FilingMark,
                    HouseCode: b.data[0].NameCode,
                    bossCode: test.FilingCode,

                });
            }));

                //SORTING OF CUSTOMER CODES
            forDownload.sort((a, b) => {
                   const aSortNum = Number.isNaN(a.sortNum) ? a.SORT_NO : a.sortNum;
                   const bSortNum = Number.isNaN(b.sortNum) ? b.SORT_NO : b.sortNum;
                   return aSortNum - bSortNum;
            });
            

            let forAlertarray = [];

              //IF NEED FILING ISCHECKED IN MASTER USING MERGE SINGLE
            if (this.verifyNeedFilingPlan) {
                    this.forPrint.forEach(result1 => {
                      if (!forDownload.some(result2 => result2.FilingMark === result1.HRD_FILING_CODE)) {
                            forAlertarray.push(result1);
                      }
                 });
                 let showDialog = true;
                 this.ListOfCodes = '';
                 if (forAlertarray.length > 0) {
                    this.dialog3 = true;
                    this.ListOfCodes += `${this.SingleControlNumber}\n`;
                    forAlertarray.forEach((r, index) => {
                       const formattedString = `(${r.HRD_FILING_CODE}) ${r.ZUMEN_TITLE_NAME}`;
                       this.ListOfCodes += formattedString;
                       if (index < forAlertarray.length - 1) {
                              this.ListOfCodes += '\n';
                       }
                    });
                    this.$watch('dialog3', (newValue, oldValue) => {
                            // Check if dialog3 has changed to false (dialog is closing)
                            if (oldValue === true && newValue === false && showDialog) {
                                // Show the prompt
                                this.$vToastify.prompt({
                                    body: "You want to proceed download?",
                                    answers: { Yes: true, No: false }
                                }).then(value => {
                            if (value) {
                              if (value === true) {
                            setTimeout(() => {
                              this.$vToastify.success("Please Wait");
                              if(this.settype == 'House'){
                                axios.post(`${this.apiFSPCAD14}Downloading/DownloadPDFALLMerge1`, forDownload).then(async (res) => {
                                  warningShown = true;
                                  if (res.data) {
                                   if (res.data.includes('No Available for Merge only one file uploaded for') && !warningShown) {
                                     this.$vToastify.warning(res.data);
                                     warningShown = true; 
                                     this.loading = false;
                                 } else {
                                    let test = []
                                    this.loading = true;
                                    test.push(res.data[0]);
                                    let result = await axios.post(`${this.apiFSPCAD14}Downloading/ZipMultipleMergePDF`, test[0]);
                                    this.loading = true;
                                    let path = result.data.ftp; 
                                  axios.get(path, { responseType: 'blob' }).then(response => {
                                      const blob = new Blob([response.data], { type: 'application/pdf' });
                                      const link = document.createElement('a');
                                      link.href = URL.createObjectURL(blob);
                                      link.download = result.data.fileName;
                                      link.click();
                                      URL.revokeObjectURL(link.href);
                                      // this.forDownload = [];
                                      // this.newCodes1 = [];
                                      // this.newCodescopy = []
                                      // this.loading = false;
                                      if(this.Retain == false){
                                      this.loading = false;
                                      this.forDownload = [];
                                      this.newCodes1 = []; 
                                      this.newCodescopy = []
                                    }else{
                                      this.loading = false;
                                      this.forDownload = [];
                                      // this.newCodes1 = []; 
                                      // this.newCodescopy = []
                                    }
                                   }).catch(() => {
                                      path = result.data.ftp1;
                                      return axios.get(path, { responseType: 'blob' });
                                   }).then(response => {
                                      if (!response) return; 
                                        const blob = new Blob([response.data], { type: 'application/pdf' });
                                        const link = document.createElement('a');
                                        link.href = URL.createObjectURL(blob);
                                        link.download = result.data.fileName;
                                        link.click();
                                        URL.revokeObjectURL(link.href);
                                        // this.forDownload = [];
                                        // this.newCodes1 = [];
                                        // this.newCodescopy = []
                                        // this.loading = false;
                                        if(this.Retain == false){
                                        this.loading = false;
                                        this.forDownload = [];
                                        this.newCodes1 = []; 
                                        this.newCodescopy = []
                                      }else{
                                        this.loading = false;
                                        this.forDownload = [];
                                        // this.newCodes1 = []; 
                                        // this.newCodescopy = []
                                      }
                                   }).catch(() => {
                                        //console.error(error);
                                        this.loading = false;
                                    });
                             }
                              if (warningShown) {
                                  this.loading = false;
                              }
                             }
                             }).catch(() => {
                                         // console.error("Error occurred during download:", error);
                            });
                         }else{
                         console.log(forDownload)
                            axios.post(`${this.apiFSPCAD14}Downloading/DownloadPDFALLMerge`, forDownload).then(async (res) => {
                            if(res.data[0].mergeErrors != null){
                              this.mergederrorDownloadDialog = true
                              this.mergederrorDownloadArray = res.data[0].mergeErrors
                            }
                              warningShown = true;
                              if (res.data) {
                                  if (res.data.includes('No Available for Merge only one file uploaded for') && !warningShown) {
                                      this.$vToastify.warning(res.data);
                                      warningShown = true; 
                                      this.loading = false;
                                  } else {
                                    console.log('trigger 3');
                                   let test = []
                                   this.loading = true;
                                   test.push(res.data[0]);
                                   let result = await axios.post(`${this.apiFSPCAD14}Downloading/ZipMultipleMergePDF`, test[0]);
                                   this.loading = true;

                                   let path =  result.data.ftp; 

                                   axios.get(path, { responseType: 'blob' })
                                     .then(response => {
                                       const blob = new Blob([response.data], { type: 'application/pdf' });
                                       const link = document.createElement('a');
                                       link.href = URL.createObjectURL(blob);
                                       link.download = result.data.fileName;
                                       link.click();
                                       URL.revokeObjectURL(link.href);
                                      //  this.forDownload = [];
                                      //  this.newCodes1 = [];
                                      //  this.newCodescopy = []
                                      //  this.loading = false;
                                      if(this.Retain == false){
                                        this.loading = false;
                                        this.forDownload = [];
                                        this.newCodes1 = []; 
                                        this.newCodescopy = []
                                      }else{
                                        this.loading = false;
                                        this.forDownload = [];
                                        // this.newCodes1 = []; 
                                        // this.newCodescopy = []
                                      }
                                     })
                                     .catch(() => {
                                       //console.error(error);
                                       path = result.data.ftp1;
                                       return axios.get(path, { responseType: 'blob' });
                                     })
                                     .then(response => {
                                       if (!response) return; 

                                       const blob = new Blob([response.data], { type: 'application/pdf' });
                                       const link = document.createElement('a');
                                       link.href = URL.createObjectURL(blob);
                                       link.download = result.data.fileName;
                                       link.click();
                                       URL.revokeObjectURL(link.href);
                                      //  this.forDownload = [];
                                      //  this.newCodes1 = [];
                                      //  this.newCodescopy = []
                                      //  this.loading = false;
                                      if(this.Retain == false){
                                        this.loading = false;
                                        this.forDownload = [];
                                        this.newCodes1 = []; 
                                        this.newCodescopy = []
                                      }else{
                                        this.loading = false;
                                        this.forDownload = [];
                                        // this.newCodes1 = []; 
                                        // this.newCodescopy = []
                                      }
                                     })
                                     .catch(() => {
                                       //console.error(error);
                                       this.loading = false;
                                     });
                                 }
                                 if (warningShown) {
                                     this.loading = false;
                                 }
                             }
                         }).catch(() => {
                                         // console.error("Error occurred during download:", error);
                         });
                        }
                         return false;
                        }, 900);
                              }
                          } else {
                              this.$vToastify.error("Cancelled !");
                              this.loading = false;
                              // this.loading = false;

                          }
                      });
                      showDialog = false;
                    }
                  });
                 } 
                else{
                axios.post(`${this.apiFSPCAD14}Downloading/DownloadPDFALLMerge`, forDownload).then((res) => {
                  console.log(res.data)
                  if(res.data[0].mergeErrors != null){
                        this.mergederrorDownloadDialog = true
                        this.mergederrorDownloadArray = res.data[0].mergeErrors
                    }
                  if (res.data) {
                    setTimeout(() => {
                      try{
                      let path = res.data[0].Directory;
                      axios.get(path, { responseType: 'blob' }).then(response => {
                        const blob = new Blob([response.data], { type: 'application/pdf' });
                        const link = document.createElement('a');
                        link.href = URL.createObjectURL(blob);
                        link.download = res.data[0].FileName;
                        link.click();
                        URL.revokeObjectURL(link.href);
                        // this.loading = false;
                        // this.forDownload = [];
                        // this.newCodes1 = []; 
                        // this.newCodescopy = []
                        if(this.Retain == false){
                          this.loading = false;
                          this.forDownload = [];
                          this.newCodes1 = []; 
                          this.newCodescopy = []
                        }else{
                          this.loading = false;
                          this.forDownload = [];
                          // this.newCodes1 = []; 
                          // this.newCodescopy = []
                        }
                      }).catch(console.error);
                      }catch(err){
                      let path = res.data[0].Directory1;
                      axios.get(path, { responseType: 'blob' }).then(response => {
                        const blob = new Blob([response.data], { type: 'application/pdf' });
                        const link = document.createElement('a');
                        link.href = URL.createObjectURL(blob);
                        link.download = res.data[0].FileName;
                        link.click();
                        URL.revokeObjectURL(link.href);
                        // this.loading = false;
                        // this.forDownload = [];
                        // this.newCodes1 = []; 
                        // this.newCodescopy = []
                        if(this.Retain == false){
                          this.loading = false;
                          this.forDownload = [];
                          this.newCodes1 = []; 
                          this.newCodescopy = []
                        }else{
                          this.loading = false;
                          this.forDownload = [];
                          // this.newCodes1 = []; 
                          // this.newCodescopy = []
                        }
                      }).catch(console.error);
                      }
                      // console.log(path);
                      
                    }, 1500);
                  }
                });
                }
            }else{
              console.log('MERGE 2ND CONDITION');
        
                  axios.post(`${this.apiFSPCAD14}Downloading/DownloadPDFALLMerge`, forDownload).then((res) => {
                    console.log(res.data);
                    if(res.data[0].mergeErrors != null){
                      this.mergederrorDownloadDialog = true
                      this.mergederrorDownloadArray = res.data[0].mergeErrors
                    }
                    if (res.data) {
                      setTimeout(() => {
                        //!10-17
                        //FOR CHANGE DIRECTORY1 TO DIRECTORY = HRDAPPS72
                        try{
                        let path = res.data[0].Directory;
                        axios.get(path, { responseType: 'blob' }).then(response => {
                          const blob = new Blob([response.data], { type: 'application/pdf' });
                          const link = document.createElement('a');
                          link.href = URL.createObjectURL(blob);
                          link.download = res.data[0].FileName;
                          link.click();
                          //!fritz 11-14
                          URL.revokeObjectURL(link.href);
                          console.log(this.Retain);
                          if(this.Retain == false){
                            this.loading = false;
                            this.forDownload = [];
                            this.newCodes1 = []; 
                            this.newCodescopy = []
                          }else{
                            this.loading = false;
                            this.forDownload = [];
                            // this.newCodes1 = []; 
                            // this.newCodescopy = []
                          }
                         
                        }).catch(console.error);
                        }catch(err){
                          console.error
                        }
                      }, 1500);
                    }
                  });
            }
            } else {
                this.$vToastify.warning("No Record Found");
                this.loading = false;
            }
                  }
          });
              return false;
          }
          //IF CONTROL NUMBER WAS MORE THAN ONE
        else{
               Promise.all(this.newCodes1.map((r) => {
                      return axios.get(`${this.apiFSPCAD14}SharedAPI/GetCustomerCodeLatest/${r.ConstructionCode}`);
               })).then((result) => {

                   let b = [];
                   result.map(async (r) => {
                     await r.data.filter((r1) => {
                       if (r1.data[0].ext === 'pdf' || r1.data[0].ext === 'PDF') {
                         b.push(r1.data[0]);
                       }
                     });
              });

              let resultforTRY = b.reduce((unique, o) => {
                  const index = unique.findIndex(
                    (obj) =>
                      obj.ConstructionCode === o.ConstructionCode &&
                      obj.FilingCodefile === o.FilingCodefile
              );
              if (index !== -1) {
                   const currentDate = new Date(unique[index].uploadedDate);
                   const newDate = new Date(o.uploadedDate);
                   if (newDate > currentDate ||
                       (newDate.getTime() === currentDate.getTime() &&
                           o.uploadedTime === 'am' && unique[index].uploadedTime === 'pm')) {
                       unique[index] = o;
                   }
               } 
              else {
                  unique.push(o);
              }
                  return unique;
              }, []);

              const results = resultforTRY.filter(({ FilingMark: id1 }) =>
                    this.forPrint.some(({ HRD_FILING_CODE: id2 }) => id2 === id1)).map((item) => {
                    const matchingForPrint = this.forPrint.find(({ HRD_FILING_CODE }) => HRD_FILING_CODE === item.FilingMark);
                    return {
                        ...item,
                        Sortnum: matchingForPrint ? matchingForPrint.SortNum : null
                    };
              });

               //IF IT HAVE RECORD IT WILL CONTINUE HERE IN THIS CONDITION//
              const dataByConstructionCode = {};
              if(results.length > 0){
                  results.forEach((resultItem) => {
                      const constructionCode = resultItem.ConstructionCode;
                      if (!dataByConstructionCode.hasOwnProperty(constructionCode)) {
                        dataByConstructionCode[constructionCode] = [];
                      }
                      dataByConstructionCode[constructionCode].push(resultItem);
                    });

                let test = [];
                let totalIterations = Object.keys(dataByConstructionCode).length;
                let completedIterations = 0;
                let warningShown = false;

                //IF NEED FILING PLAN SETTINGS WAS CHECKED IN MASTER MAINTENANCE SELECTED//
                //TO TRIGGER THE OPEN DIALOG//
                if(this.verifyNeedFilingPlan){
                      this.loading = false
                      for (const constructionCode in dataByConstructionCode) {
                            const resultsForConstructionCode = dataByConstructionCode[constructionCode];
                            let forDownloadForConstructionCode = [];

                      forDownload.forEach((item) => {
                          if (item.ConsCode === constructionCode) {
                              forDownloadForConstructionCode.push(item);
                          }
                    });

                    resultsForConstructionCode.forEach((test) => {
                        forDownloadForConstructionCode.push({
                            Ziptitle: this.Ziptitle,
                            FTP: test.DownloadFtp,
                            ConsCode: test.ConstructionCode,
                            OperationName: this.OperationNameVal,
                            Directory: directoryTime,
                            directFTP: test.Ftp,
                            sortNum: test.Sortnum,
                            HRD_FILING_CODE: test.FilingMark
                        });
                    });

                    forDownloadForConstructionCode.sort((a, b) => a.sortNum - b.sortNum);

                    let arr1 = forDownloadForConstructionCode.filter(obj1 => this.forPrint.every(obj2 => obj1.HRD_FILING_CODE !== obj2.HRD_FILING_CODE));
                    let arr2 = this.forPrint.filter(obj2 => forDownloadForConstructionCode.every(obj1 => obj2.HRD_FILING_CODE !== obj1.HRD_FILING_CODE));
                    
                    let arr3 = arr1.concat(arr2);
                    let uniqueHRDFilingCodes = [];

                    if (arr3.length === 0) {
                        uniqueHRDFilingCodes.push({ filingMaRK: 'COMPLETE', FilingName: '??'}); 
                    }

                    arr3.forEach(item => {
                        if (!uniqueHRDFilingCodes.some(code => code.filingMaRK === item.HRD_FILING_CODE)) {
                            uniqueHRDFilingCodes.push({ filingMaRK: item.HRD_FILING_CODE, FilingName: item.ZUMEN_TITLE_NAME });
                        }
                    });

                    this.dialog3 = true;
                    this.ListOfCodes += `${constructionCode}\n`;
                    this.ListOfCodes1 += `${constructionCode}\n`;

                    uniqueHRDFilingCodes.forEach((code) => {
                        this.ListOfCodes += `(${code.filingMaRK}) ${code.FilingName}\n`;
                    });

                    this.ListOfCodes += '\n';
                    this.completed = true;
              }
              let showDialog = true;
              this.loading = true
              this.$watch('dialog3', (newValue, oldValue) => {
                 if (oldValue === true && newValue === false && showDialog) {
                     this.$vToastify.prompt({
                         body: "You want to proceed download?",
                         answers: { Yes: true, No: false }
                     }).then(value => {
                         if (value) {
                             if (value === true) {
                                 setTimeout(() => {
                                     this.$vToastify.success("Please Wait");
                                      for (const constructionCode in dataByConstructionCode) {
                                             const resultsForConstructionCode = dataByConstructionCode[constructionCode];
                                             const forDownloadForConstructionCode = [];

                                             forDownload.forEach((item) => {
                                                 if (item.ConsCode === constructionCode) {
                                                     forDownloadForConstructionCode.push(item);
                                                 }
                                             });

                                             resultsForConstructionCode.filter(async  (test) => {
                                               let b =  await axios.get(`${this.apiFSPCAD14}UploadingMonitoring/getConstructionName/${test.ConstructionCode}`)
                                                 forDownloadForConstructionCode.push({
                                                     Ziptitle: this.Ziptitle,
                                                     FTP: test.DownloadFtp,
                                                     ConsCode: test.ConstructionCode,
                                                     OperationName: this.OperationNameVal,
                                                     Directory: directoryTime,
                                                     directFTP: test.Ftp,
                                                     sortNum: test.Sortnum,
                                                     HouseCode:b.data[0].NameCode
                                                 });
                                             });

                     forDownloadForConstructionCode.sort((a, b) => a.sortNum - b.sortNum);
                     

                     if(this.settype == 'House'){
                                             setTimeout(() => {
                                                axios.post(`${this.apiFSPCAD14}Downloading/DownloadPDFALLMerge1`, forDownloadForConstructionCode)
                                                 .then(async (res) => {
                                                     if (res.data) {
                                                         if (res.data.includes('No Available for Merge only one file uploaded for') && !warningShown) {
                                                             this.$vToastify.warning(res.data);
                                                             warningShown = true; 
                                                             this.loading = false;
                                                         } else {
                                                             this.loading = true;
                                                             test.push(res.data[0]);
                                                             completedIterations++;

                                                             if (completedIterations === totalIterations) {
                                                             let result = await axios.post(`${this.apiFSPCAD14}Downloading/ZipMultipleMergePDF`, test[0]);
                                                             this.loading = true;

                                                             let path = result.data.ftp1; 

                                                             axios.get(path, { responseType: 'blob' })
                                                               .then(response => {
                                                                 const blob = new Blob([response.data], { type: 'application/pdf' });
                                                                 const link = document.createElement('a');
                                                                 link.href = URL.createObjectURL(blob);
                                                                 link.download = result.data.fileName;
                                                                 link.click();
                                                                 URL.revokeObjectURL(link.href);
                                                                //  this.forDownload = [];
                                                                //  this.newCodes1 = [];
                                                                //  this.newCodescopy = []
                                                                //  this.loading = false;
                                                                if(this.Retain == false){
                                                                  this.loading = false;
                                                                  this.forDownload = [];
                                                                  this.newCodes1 = []; 
                                                                  this.newCodescopy = []
                                                                }else{
                                                                  this.loading = false;
                                                                  this.forDownload = [];
                                                                  // this.newCodes1 = []; 
                                                                  // this.newCodescopy = []
                                                                }
                                                               })
                                                               .catch(() => {
                                                                 //console.error(error);
                                                                 path = result.data.ftp;
                                                                 return axios.get(path, { responseType: 'blob' });
                                                               })
                                                               .then(response => {
                                                                 if (!response) return; 

                                                                 const blob = new Blob([response.data], { type: 'application/pdf' });
                                                                 const link = document.createElement('a');
                                                                 link.href = URL.createObjectURL(blob);
                                                                 link.download = result.data.fileName;
                                                                 link.click();
                                                                 URL.revokeObjectURL(link.href);
                                                                //  this.forDownload = [];
                                                                //  this.newCodes1 = [];
                                                                //  this.newCodescopy = []
                                                                //  this.loading = false;
                                                                if(this.Retain == false){
                                                                  this.loading = false;
                                                                  this.forDownload = [];
                                                                  this.newCodes1 = []; 
                                                                  this.newCodescopy = []
                                                                }else{
                                                                  this.loading = false;
                                                                  this.forDownload = [];
                                                                  // this.newCodes1 = []; 
                                                                  // this.newCodescopy = []
                                                                }
                                                               })
                                                               .catch(() => {
                                                                 //console.error(error);
                                                                 this.loading = false;
                                                               });
                                                                
                                                             }
                                                         }
                                                         if (warningShown) {
                                                             this.loading = false;
                                                         }
                                                     }
                                                 })
                                                 .catch(() => {
                                                     // console.error("Error occurred during download:", error);
                                                 });

                                             if (warningShown) {
                                                 return;
                                             }
                                             }, 900);
                     }else{
                       setTimeout(() => {axios.post(`${this.apiFSPCAD14}Downloading/DownloadPDFALLMerge`, forDownloadForConstructionCode)
                         .then(async (res) => {
                          console.log(res.data)
                          if(res.data[0].mergeErrors != null){
                              this.mergederrorDownloadDialog = true
                              this.mergederrorDownloadArray = res.data[0].mergeErrors
                            }
                             if (res.data) {

                                 if (res.data.includes('No Available for Merge only one file uploaded for') && !warningShown) {
                                     this.$vToastify.warning(res.data);
                                     warningShown = true; 
                                     this.loading = false;
                                 } 
                                 else {
                                     this.loading = true;
                                     test.push(res.data[0]);
                                     completedIterations++;

                                     if (completedIterations === totalIterations) {
                                       test.push(res.data[0]);
                                     let result = await axios.post(`${this.apiFSPCAD14}Downloading/ZipMultipleMergePDF`, test[0]);
                                     this.loading = true;

                                     let path = result.data.ftp1; 

                                     axios.get(path, { responseType: 'blob' })
                                       .then(response => {
                                         const blob = new Blob([response.data], { type: 'application/pdf' });
                                         const link = document.createElement('a');
                                         link.href = URL.createObjectURL(blob);
                                         link.download = result.data.fileName;
                                         link.click();
                                         URL.revokeObjectURL(link.href);
                                        //  this.forDownload = [];
                                        //  this.newCodes1 = [];
                                        //  this.newCodescopy = []
                                        //  this.loading = false;
                                        if(this.Retain == false){
                                           this.loading = false;
                                           this.forDownload = [];
                                           this.newCodes1 = []; 
                                           this.newCodescopy = []
                                         }else{
                                           this.loading = false;
                                           this.forDownload = [];
                                           // this.newCodes1 = []; 
                                           // this.newCodescopy = []
                                         }
                                       })
                                       .catch(() => {
                                         //console.error(error);
                                         path = result.data.ftp;
                                         return axios.get(path, { responseType: 'blob' });
                                       })
                                       .then(response => {
                                         if (!response) return; 

                                         const blob = new Blob([response.data], { type: 'application/pdf' });
                                         const link = document.createElement('a');
                                         link.href = URL.createObjectURL(blob);
                                         link.download = result.data.fileName;
                                         link.click();
                                         URL.revokeObjectURL(link.href);
                                        //  this.forDownload = [];
                                        //  this.newCodes1 = [];
                                        //  this.newCodescopy = []
                                        //  this.loading = false;
                                        if(this.Retain == false){
                                           this.loading = false;
                                           this.forDownload = [];
                                           this.newCodes1 = []; 
                                           this.newCodescopy = []
                                         }else{
                                           this.loading = false;
                                           this.forDownload = [];
                                           // this.newCodes1 = []; 
                                           // this.newCodescopy = []
                                         }
                                       })
                                       .catch(() => {
                                         //console.error(error);
                                         this.loading = false;
                                       });
                                         
                                     }
                                 }
                                 if (warningShown) {
                                     this.loading = false;
                                 }
                             }
                         })
                         .catch(() => {
                        });

                       if (warningShown) {
                           return; 
                       }
                         }, 900);
                       }
                     }
                           }, 1500);
                         return false;
                       }
                  } else {
                      this.$vToastify.error("Cancelled !");
                      this.loading = false;
                             }
                  });
                  showDialog = false;
                  }
                });
                }
                else{
                    //!IF THE SELECTED MASTER DONT HAVE CHECKED THE NEED FILING PLAN 
                    //^IF THE SELECTED MASTER DONT HAVE CHECKED THE NEED FILING PLAN 
                        for (const constructionCode in dataByConstructionCode) {
                          const resultsForConstructionCode = dataByConstructionCode[constructionCode];
                          const forDownloadForConstructionCode = [];

                          forDownload.forEach((item) => {
                              if (item.ConsCode === constructionCode) {
                                  forDownloadForConstructionCode.push(item);
                              }
                          });

                          resultsForConstructionCode.forEach((test) => {
                              forDownloadForConstructionCode.push({
                                  Ziptitle: this.Ziptitle,
                                  FTP: test.DownloadFtp,
                                  ConsCode: test.ConstructionCode,
                                  OperationName: this.OperationNameVal,
                                  Directory: directoryTime,
                                  directFTP: test.Ftp,
                                  sortNum: test.Sortnum
                              });
                          });

                        forDownloadForConstructionCode.sort((a, b) => a.sortNum - b.sortNum);
                        axios.post(`${this.apiFSPCAD14}Downloading/DownloadPDFALLMerge`, forDownloadForConstructionCode)
                              .then(async (res) => {
                                console.log(res.data)
                                if(res.data[0].mergeErrors != null){
                                    this.mergederrorDownloadDialog = true
                                    this.mergederrorDownloadArray = res.data[0].mergeErrors
                                  }
                                  if (res.data) {
                                      if (res.data.includes('No Available for Merge only one file uploaded for') && !warningShown) {
                                          this.$vToastify.warning(res.data);
                                          warningShown = true; 
                                          this.loading = false;
                                      } else {
                                          this.loading = true;
                                          test.push(res.data[0]);
                                          completedIterations++;

                                          if (completedIterations === totalIterations) {
                                                 let result = await axios.post(`${this.apiFSPCAD14}Downloading/ZipMultipleMergePDF`, test[0]);
                                                 this.loading = true;

                                                 let path =  result.data.ftp1; 

                                                 axios.get(path, { responseType: 'blob' })
                                                   .then(response => {
                                                     const blob = new Blob([response.data], { type: 'application/pdf' });
                                                     const link = document.createElement('a');
                                                     link.href = URL.createObjectURL(blob);
                                                     link.download = result.data.fileName;
                                                     link.click();
                                                     URL.revokeObjectURL(link.href);
                                                     this.forDownload = [];
                                                     this.newCodes1 = [];
                                                     this.newCodescopy = []
                                                     this.loading = false;
                                                   })
                                                   .catch(() => {

                                                     path = result.data.ftp;
                                                     return axios.get(path, { responseType: 'blob' });
                                                   })
                                                   .then(response => {
                                                     if (!response) return; 

                                                     const blob = new Blob([response.data], { type: 'application/pdf' });
                                                     const link = document.createElement('a');
                                                     link.href = URL.createObjectURL(blob);
                                                     link.download = result.data.fileName;
                                                     link.click();
                                                     URL.revokeObjectURL(link.href);
                                                     this.forDownload = [];
                                                     this.newCodes1 = [];
                                                     this.newCodescopy = []
                                                     this.loading = false;
                                                   })
                                                   .catch(() => {
                                                     this.loading = false;
                                               });
                                        }
                                      }
                                      if (warningShown) {
                                          this.loading = false;
                                      }
                                  }
                              })
                              .catch(() => {
                                  // console.error("Error occurred during download:", error);
                              });

                          if (warningShown) {
                              return; 
                          }
                      }
                      }
                }else{
                   this.$vToastify.warning("No Record Found");
                   this.loading = false
                }
              });

            } 
    }
    },
    //MAIN PROCEEDING DOWNLOADING OF PDF//
    async ProceedtoDownload() {
      this.forPrint = this.ItemFilingMark;
      
          this.forPrint.forEach(item => {
              const sortNum = parseFloat(item.SortNum);
              item.SortNum = !isNaN(sortNum) ? sortNum : parseFloat(item.SORT_NO);
          });
          this.forPrint.sort((a, b) => (a.SortNum > b.SortNum ? 1 : -1));
          this.closeDialog2();

          const promises = this.newCodes1.map(async (rest) => {
            let checkAvailable = await axios.get(`${this.apiFSPCAD14}SharedAPI/GetCustomerCode/${rest.ConstructionCode}`);
            let forcompare = [];
            
            checkAvailable.data.forEach(rebu => {
              if (rebu.data && rebu.data.length > 0) { 
                forcompare.push(rebu.data[0]);
              }
            });
            let results = forcompare.filter(({ FilingMark: id1 }) =>  this.forPrint.some(({ HRD_FILING_CODE: id2 }) => id2 === id1))
              .map((item) => {
                const matchingForPrint = this.forPrint.find(({ HRD_FILING_CODE }) => HRD_FILING_CODE === item.FilingMark);
                return {
                    ...item,
                    Sortnum: matchingForPrint ? matchingForPrint.SortNum : null
                };
              });
            return { ConstructionCode: rest.ConstructionCode, results };
          });

          Promise.all(promises).then(results => {
          const latestEntriesMap = new Map();
          results.forEach((result) => {
              result.results.forEach(entry => {
                  const key = `${entry.FilingCode}-${entry.ConstructionCode}`;
                  if (!latestEntriesMap.has(key) || new Date(entry.uploadedDate) > new Date(latestEntriesMap.get(key).uploadedDate)) {
                      latestEntriesMap.set(key, entry);
                  }
              });
              const latestEntries = Array.from(latestEntriesMap.values());
              result.results = latestEntries;
              latestEntriesMap.clear();
          });
          
          this.newCodescopy = results
      });
    },
    //DECLARATION OF PASSING DATA FROM VARIABLE TO CLOSE
    async closedialogAvailable(){
          this.dialogAvailable = false
    },
    //DECLARATION OF PASSING DATA FROM VARIABLE TO OPEN
    async checkAvailable(item){
          this.availableItems = item.results
          this.dialogAvailable = true
    },
    //FOR COPYING TEXT
    async copyText() {
          this.$vToastify.success("Successfully copied.");
    },
//EXTRACT CSV FUNCTION//
    async extractToCSV(){
      this.$vToastify.prompt({
          body: "You want to extract?",
          answers: { Yes: true, No: false }
      }).then(value => {
          if (value) {
              if (value === true) {
                  setTimeout(() => {
                      this.$vToastify.success("Please Wait");
                      let Extracted = this.ListOfCodes;

                      // Split the string into an array of blocks
                      let blocks = Extracted.split(/[\r\n]{2,}/);

                      // Function to convert block to CSV
                      function convertBlockToCSV(block) {
                          let lines = block.trim().split(/[\r\n]+/).map(line => line.trim());
                          return lines.join('\n') + '\n\n';
                      }

                      // Convert data to CSV
                      let csvData = '';
                      for (let i = 0; i < blocks.length; i++) {
                          csvData += convertBlockToCSV(blocks[i]);
                      }

                      // Create a Blob object with the CSV data
                      const blob = new Blob([csvData], { type: 'text/csv' });

                      // Create a download link
                      const downloadLink = document.createElement('a');
                      downloadLink.href = window.URL.createObjectURL(blob);
                      downloadLink.download = 'dataextracted.csv';

                      // Append the link to the body
                      document.body.appendChild(downloadLink);

                      // Trigger the download
                      downloadLink.click();

                      // Remove the download link from the body
                      document.body.removeChild(downloadLink);


                      return false;
                  }, 900);
              }
          } else {
              this.$vToastify.error("Cancelled !");
              this.loading = false;
          }
      });
    },
    async clear(){
          this.ForFileConstructions = []
          this.newCodes1 = []
          this.newCodescopy = []
    },  
    //CLOSING DIALOG//
    closeDialog(){
          this.ListOfCodes = ''
          this.dialog = false
    },
    //OPENING DIALOG//
    openDialog(title) {
          this.settype = title
          this.dialog = true
    },
    //OPENING DIALOG 2//
    openDialog2() {
          this.dialog2 = true
          this.OperationNameVal = ''
    },
    //CLOSING DIALOG 2//
    closeDialog2(){
          this.dialog2 = false
          this.ItemDepartment= '',
          this.ItemSection= '',
          this.FilteredMasterMainte =[],
          this.selectedRow = null,
          this.ItemFilingMark = []
    },
    //CLOSING VERIFYING DIALOG USING OK BUTTON//
    closeIt(){
          this.dialog3 = false
          this.ListOfCodes = ''
    },
    //SELECT ITEM FROM DIALOG//
    SelectItem(idx,item){
          this.operationName = item.ID
          this.verifyDownload = item.combined
          this.verifyDisabled = item.disabled
          this.verifyDownloadOne = item.combinedOne
          this.verifyNeedFilingPlan = item.needFilingPlan
          this.ItemFilingMark = []
          this.selectedRow = idx;
          this.ItemFilingMark = item.FilingSelected
          this.OperationNameVal = item.OperationName
    },
    //FILTERING FILING MARKS BASED ON SELECTED MASTER//
    GetFilteredMaster(){
          this.forPrint = []
          this.FilteredMasterMainte = []
          if(!this.OperationNameVal && !this.ItemDepartment && !this.ItemSection ){
            this.$vToastify.warning("Please Input fields");
            return false
          }else if(this.OperationNameVal != '' && !this.ItemDepartment && !this.ItemSection){
              let Filtered =  this.HPDMaster.filter(ress =>{
              return (
                ress.OperationName == this.OperationNameVal
              )
          })
          if(Filtered.length>0){
            
            this.FilteredMasterMainte = Filtered
            this.FilteredMasterMainte = _.orderBy(Filtered , ['ID'],['asc'])
            this.forPrint = this.FilteredMasterMainte[0].FilingSelected 
            this.verifyDownload = this.FilteredMasterMainte[0].combined
            this.verifyDisabled = this.FilteredMasterMainte[0].disabled
            this.verifyDownloadOne = this.FilteredMasterMainte[0].combinedOne


            const promises = this.newCodes1.map(async (rest) => {
                  let checkAvailable = await axios.get(`${this.apiFSPCAD14}SharedAPI/GetCustomerCode/${rest.ConstructionCode}`);
                  let forcompare = [];
                  
                  checkAvailable.data.forEach(rebu => {
                    if (rebu.data && rebu.data.length > 0) { 
                      forcompare.push(rebu.data[0]);
                    }
                  });
                  let results = forcompare.filter(({ FilingMark: id1 }) =>  this.forPrint.some(({ HRD_FILING_CODE: id2 }) => id2 === id1))
                    .map((item) => {
                      const matchingForPrint = this.forPrint.find(({ HRD_FILING_CODE }) => HRD_FILING_CODE === item.FilingMark);
                      return {
                          ...item,
                          Sortnum: matchingForPrint ? matchingForPrint.SortNum : null
                      };
                    });
                  return { ConstructionCode: rest.ConstructionCode, results };
                });

                Promise.all(promises).then(results => {
                const latestEntriesMap = new Map();
                results.forEach((result) => {
                    result.results.forEach(entry => {
                        const key = `${entry.FilingCode}-${entry.ConstructionCode}`;
                        if (!latestEntriesMap.has(key) || new Date(entry.uploadedDate) > new Date(latestEntriesMap.get(key).uploadedDate)) {
                            latestEntriesMap.set(key, entry);
                        }
                    });
                    const latestEntries = Array.from(latestEntriesMap.values());
                    result.results = latestEntries;
                    latestEntriesMap.clear();
                });
                this.newCodescopy = results
              })

          }else{
            this.$vToastify.warning("No Operation Name Found");
          }
          
          }else if(!this.OperationNameVal&& this.ItemDepartment != '' && this.ItemSection != ''){
              this.ItemFilingMark = []
            this.FilteredMasterMainte = []
            let Filtered =  this.HPDMaster.filter(ress =>{
                  return (
                    ress.DepartmentName == this.ItemDepartment
                    && ress.SectionName ==  this.ItemSection
                  )
              })
              if(Filtered.length>0){
                this.FilteredMasterMainte = Filtered
                this.FilteredMasterMainte = _.orderBy(Filtered , ['ID'],['asc'])
                const promises = this.newCodes1.map(async (rest) => {
                  let checkAvailable = await axios.get(`${this.apiFSPCAD14}SharedAPI/GetCustomerCode/${rest.ConstructionCode}`);
                  let forcompare = [];
                  
                  checkAvailable.data.forEach(rebu => {
                    if (rebu.data && rebu.data.length > 0) { 
                      forcompare.push(rebu.data[0]);
                    }
                  });
                  let results = forcompare.filter(({ FilingMark: id1 }) =>  this.forPrint.some(({ HRD_FILING_CODE: id2 }) => id2 === id1))
                    .map((item) => {
                      const matchingForPrint = this.forPrint.find(({ HRD_FILING_CODE }) => HRD_FILING_CODE === item.FilingMark);
                      return {
                          ...item,
                          Sortnum: matchingForPrint ? matchingForPrint.SortNum : null
                      };
                    });
                  return { ConstructionCode: rest.ConstructionCode, results };
                });

                Promise.all(promises).then(results => {
                const latestEntriesMap = new Map();
                results.forEach((result) => {
                    result.results.forEach(entry => {
                        const key = `${entry.FilingCode}-${entry.ConstructionCode}`;
                        if (!latestEntriesMap.has(key) || new Date(entry.uploadedDate) > new Date(latestEntriesMap.get(key).uploadedDate)) {
                            latestEntriesMap.set(key, entry);
                        }
                    });
                    const latestEntries = Array.from(latestEntriesMap.values());
                    result.results = latestEntries;
                    latestEntriesMap.clear();
                });
                this.newCodescopy = results
              })
              }else{
                this.$vToastify.warning("No Operation Name Found");
            }
          }
    },
    //FILTERING BY SECTION//
    FilterSection(){0
          this.Section = []
          let b = this.HPDMaster.filter(rr =>{
                  return (  
                    rr.DepartmentName == this.ItemDepartment
                  )
                })
                if(b.length > 0){
                  b.filter(rrr =>{
                    this.Section.push(rrr.SectionName)
                  this.OperationNameVal = ''
                  })
                }
              
    },
    //FETCHING HOUSE PLAN DOWNLOADING MASTER//
    getAllMasterHPD(){
            axios.get(`${this.apiFSPCAD14}Downloading/getAllHPDMaster`).then((res)=>{
              if(res.data){
                this.HPDMaster = res.data
              }
                this.HPDMaster.filter(r => {
                  this.Department.push(r.DepartmentName)
                })
            })
    },
    //TO MAKE LOWERCASE INTO UPPERCASE//
    uppercase() {
          this.OperationNameVal = this.OperationNameVal.toUpperCase();
          this.ItemDepartment = ''
          this.ItemSection = ''
    },
},
}
</script>

<style>
.code input {
  text-transform: uppercase;
}
.small-checkbox {
  transform: scale(0.8); /* Adjust the scale as needed */
  margin: 0; /* Optional: adjust margin */
}
</style>
