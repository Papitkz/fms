<template>
  <div>
    <div v-resize="onResize">
      <div  :style="{'border': `2px solid ${themeColor}` }"  class="mt-2 mr-2 ml-2"  >
        <v-toolbar elevation="11" dark :color="themeColor">
          <v-toolbar-title  style="font-family:Poppins-Regular;font-weight:bold;font-size:24px" >
            Data Extraction
          </v-toolbar-title>
          <v-spacer />
        </v-toolbar>
      <v-container fluid>
        <v-row class="ml-2 mr-2">
            <v-tabs :style="{'border': `2px solid ${themeColor}`,}">
              <v-tab @click="tabName='DEPARTMENT'" >EXTRACT PER DEPARTMENT</v-tab>
              <v-tab @click="tabName='CATEGORY'" >EXTRACT PER PRODUCT CATEGORY</v-tab>
              <v-tab @click="tabName='CONSTRUCTION'" >EXTRACT PER CONSTRUCTION CODE</v-tab>
            </v-tabs>
        </v-row>
      </v-container>

      <!-- TAB FOR EXTRACTION OF DEPARTMENT -->
        <v-card v-if="tabName == 'DEPARTMENT'"  :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3" elevation="11" >
          <v-card-text>
            <v-row>
              <v-col cols="2">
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
              <v-col cols="2">
                <v-autocomplete
                  :color="themeColor"
                  style="font-family: Poppins-Regular;border-radius:0%"
                  label="Department"
                  outlined
                  dense
                  :items="Departments"
                  item-text="DepartmentName"
                  v-model="DepartmentName"
                  item-value="DepartmentName"
                  clearable
                  @click:clear="Close()"
                />
        
              </v-col>
              <v-col>
                <v-menu offset-y max-width="200">
                <template v-slot:activator="{ on }">
                  <v-btn
                    :color="themeColor"
                    v-on="on"
                    tile
                    dark
                  >
                    <v-icon>mdi-file-export</v-icon> EXPORT
                  </v-btn>
                </template>
                <v-list>
                  <v-list-item @click="getListforExtraction('CSV')">
                    <v-list-item-title :style="{'color': `${themeColor}`,}">Export as CSV</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="getListforExtraction('CSVBOSS')">
                    <v-list-item-title :style="{'color': `${themeColor}`,}">CSV(BOSS CHECK)</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="getListforExtraction('XLS')">
                    <v-list-item-title :style="{'color': `${themeColor}`,}">Export as XLS</v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
        
      <!-- TAB FOR EXTRACTION OF PRODUCT CATEGORY -->
        <v-card v-if="tabName == 'CATEGORY'"  :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3"  elevation="11">
          <v-card-text>
            <v-row>
              <v-col cols="2">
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
              <v-col cols="2">
                <v-autocomplete
                  :color="themeColor"
                  style="font-family: Poppins-Regular;border-radius:0%"
                  label="Department"
                  outlined
                  dense
                  :items="Departments"
                  item-text="DepartmentName"
                  v-model="DepartmentName"
                  item-value="DepartmentName"
                  clearable
                  @click:clear="Close()"
                  @change="FilteredProductCategory()"
                />
                <!-- <v-text-field outlined dense label="House Plan Type Code" v-model="Department"  style="font-family: Poppins-Regular;border-radius:0%" 
                        :color="themeColor"/> -->
              </v-col>
              <v-col cols="2">
                <v-autocomplete
                  :color="themeColor"
                  style="font-family: Poppins-Regular;border-radius:0%"
                  label="Product Category"
                  outlined
                  dense
                  :items="ProductcategoryItem"
                  v-model="Productcategory"
                  clearable
                  @click:clear="Close()"
                />
                <!-- <v-text-field outlined dense label="House Plan Type Code" v-model="Department"  style="font-family: Poppins-Regular;border-radius:0%" 
                        :color="themeColor"/> -->
              </v-col>
              <v-col>
                <v-menu offset-y max-width="200">
                <template v-slot:activator="{ on }">
                  <v-btn
                    :color="themeColor"
                    v-on="on"
                    tile
                    dark
                  >
                    <v-icon>mdi-file-export</v-icon> EXPORT
                  </v-btn>
                </template>
                <v-list>
                  <v-list-item @click="getListforExtraction('CSV')">
                    <v-list-item-title :style="{'color': `${themeColor}`,}">Export as CSV</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="getListforExtraction('XLS')">
                    <v-list-item-title :style="{'color': `${themeColor}`,}">Export as XLS</v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
        
      <!-- TAB FOR EXTRACTION OF CONSTRUCTION CODE -->
        <v-card v-if="tabName == 'CONSTRUCTION'"  :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3"  elevation="11">
          <v-card-text>
            <v-row>
              <v-col cols="2">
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
              <v-col cols="2">
                <v-autocomplete
                  :color="themeColor"
                  style="font-family: Poppins-Regular;border-radius:0%"
                  label="Department"
                  outlined
                  dense
                  :items="Departments"
                  item-text="DepartmentName"
                  v-model="DepartmentName"
                  item-value="DepartmentName"
                  clearable
                  @click:clear="Close()"
                  @change="FilteredProductCategory()"
                />
                <!-- <v-text-field outlined dense label="House Plan Type Code" v-model="Department"  style="font-family: Poppins-Regular;border-radius:0%" 
                        :color="themeColor"/> -->
              </v-col>
              <v-col cols="2">
                <v-autocomplete
                  :color="themeColor"
                  style="font-family: Poppins-Regular;border-radius:0%"
                  label="Product Category"
                  outlined
                  dense
                  :items="ProductcategoryItem"
                  v-model="Productcategory"
                  clearable
                  @click:clear="Close()"
                />
                <!-- <v-text-field outlined dense label="House Plan Type Code" v-model="Department"  style="font-family: Poppins-Regular;border-radius:0%" 
                        :color="themeColor"/> -->
              </v-col>
              <v-col cols="1">
                <v-btn tile :color="themeColor" dark block @click="openDialog()">. . .</v-btn>
                </v-col>
              <v-col>
                <v-menu offset-y max-width="200">
                <template v-slot:activator="{ on }">
                  <v-btn
                    :color="themeColor"
                    v-on="on"
                    tile
                    dark
                  >
                    <v-icon>mdi-file-export</v-icon> EXPORT
                  </v-btn>
                </template>
                <v-list>
                  <v-list-item @click="getListforExtraction('CSV')">
                    <v-list-item-title :style="{'color': `${themeColor}`,}">Export as CSV</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="getListforExtraction('XLS')">
                    <v-list-item-title :style="{'color': `${themeColor}`,}">Export as XLS</v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </div>

      <!-- //DIALOG FOR EXTRACTION OF CONSTRUCTION CODE -->
      <div>
      <v-dialog v-model="dialog" persistent width="450px">
        <v-card>
          <v-toolbar :color="themeColor" dense><h3 class="mt-3 white--text"  style="font-family: Poppins-Regular;">Paste Customer Code/s</h3>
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

      <!-- //DIALOG FOR EXTRACTION OF EXPORTING DATA-->
    <div>
      <v-dialog v-model="dialog1" persistent width="450px">
        <v-card>
          <v-toolbar :color="themeColor" dense><h3 class="mt-3 white--text"  style="font-family: Poppins-Regular;"></h3>
            <v-spacer/></v-toolbar>
          <v-card-text>
          <br/>
            <v-textarea height="350px" outlined :color="themeColor" no-resize v-model="ListOfCodes" readonly/>
          </v-card-text>
          <h3 class="mb-10 mt-n10" style="text-align: center;">Legends:<br>✅ : Available<br>❌ : Not Available</h3>
          <v-card-actions>
            
              <v-btn dark block class="mt-n7" :color="themeColor" tile @click="extraction()">Continue</v-btn>
            <!-- <v-btn v-else dark block class="mt-n7" @click="exportAsXLS()" :color="themeColor" tile>Continue</v-btn> -->
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>

      <!-- //LOADERS-->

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

    </div>
  </div>
</template>


<script>
import _ from 'lodash';
import axios from 'axios';
import moment from 'moment';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

export default {
    data() {
        return {
            StartDateMenu:false,
            StartDate2:(new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substring(0, 10),
            StartDate:'',
            EndDateMenu:false,
            EndDate2:(new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substring(0, 10),
            EndDate:'',
            Department:'',
            loading:false,
            Departments:[],
            DepartmentName:'',
            tabName:'DEPARTMENT',
            ProductcategoryItem:[],
            Productcategory:'',
            dialog:false,
            ListOfCodes:[],
            ListOfCodesforFilter:[],
            combinedResponses:[],
            ListOfUserProcess:[],
            Productcategory3rd:'',
            ListOfFilteredUploadedBasedOnProductCategory:[],
            listofLastCondition:[],
            dialog1: false,
            forContinueArray:[],
            title: '',
            forExtractList:[]
        }
    },
     watch: {
    //TO EMPTY THE DIALOG BOX FOR CONSTRUCTION CODES
    dialog1(val){
        console.log(val);
        if(val == false){ 
          this.ListOfCodes = ''
        }
      },
    //TAB NAME WILL RESET INTO CONSTRUCTION  AFTER REFRESHING PAGE
    tabName(newTabName) {
      if (newTabName === 'CONSTRUCTION') {
        console.log(newTabName);
      }
      if (newTabName === 'DEPARTMENT') {
        this.DepartmentName = ''
      }
      if (newTabName === 'CATEGORY') {
        this.DepartmentName = ''
      }
    },
    //FORMATTING THE DATE FROM* FOR TODAY'S DATE
    EndDate2 () {
           this.EndDate = this.formatDate1(this.EndDate2)
    },
    //FORMATTING THE DATE TO* FOR TODAY'S DATE
    StartDate2 () {
           this.StartDate = this.formatDate1(this.StartDate2)
    },
    },
    //FETCHING OF GET ALL DEPARTMENTS
    mounted () {
        this.GetDepartments();
    },
    methods: {
    // FUNCTION THAT CAN GET ALL FILING MARKS DOES NOT HAVE UPLOAD
    async checklistofFilingMarksUploaded(){
        try {
          const res = await axios.get(`${this.apiFSPCAD14}AccountMaster/GetAllAccounts`);
          const filteredDepartments = res.data.filter((r) => r.DepartmentName);
          const uniqueDepartments = [...new Map(filteredDepartments.map(item => [item.DepartmentName, item])).values()];
          this.Departments = uniqueDepartments.sort((a, b) => (a.DepartmentName > b.DepartmentName ? 1 : -1));

          // Create a Set to store unique filing marks
          const filingMarksSet = new Set();

          // Loop through departments
          for (const department of this.Departments) {
            if (department.DepartmentName !== 'Development of Human Resource') {
              // Fetch data for the department
              const b = await axios.get(`${this.apiFSPCAD14}SharedApi/getByDate/${department.DepartmentName}`);
              if (b.data.length > 0) {
                console.log(b.data, department.DepartmentName);

                // Loop through the data and add unique filing marks to the Set
                b.data.forEach(rr => {
                  filingMarksSet.add(rr.data[0].FilingMark);
                });
              }
            }
          }

          // Convert the Set back to an array
          const departmentDataArray = [...filingMarksSet];

          // Now departmentDataArray contains unique filing marks
          // console.log(departmentDataArray);
          this.forExtractList = departmentDataArray

              //  const endFormatted = moment(this.EndDate2).format("YYYYMMDD"); // Format end date as YYYYMMDD
                  const filename = `list of filing marks`;
                  
                  let arr = this.forExtractList

                  // Map data to CSV format
                  let csvData = arr.map(extractdata => {
                      // const Department = extractdata.Department === "000" ? "000" : extractdata.Department;
                      // const formattedDate = moment(extractdata.uploadedDate).format("YYYY-MM-DD HH:mm");
                    return [
                      extractdata
                  ].join(",");
                  });

                  // Create the CSV content with headers and data
                  let csvContent = [
                      "FilingMark",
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

          this.getSpecificProductCategory(this.Departments,this.tabName);
        } catch (error) {
          console.log(error);
        }
    },
    // PUSHING CUSTOMER CODES INTO ARRAY FOR NEEDED EXTRACTION
    async PushCustomerCode() {
      let a = this.ListOfCodes.replace(/[\s,?]+/g, "")
        let b = a.match(/.{12}/g,'$1<br/>') 
        if(!b){return false}
        b.forEach(val=>{
        if(!_.includes(this.newCodes1,val)&& val.length == 12 && val[7]=='-'){
            this.combinedResponses.push({ConstructionCode:val})
            // this.showdownloadDialog = true
        }
      }) 
      this.closeDialog()
      
    },
    //DIALOG FUNCTIONS OPEN & CLOSED
    openDialog(){
    this.dialog = true
    },
    closeDialog(){
    this.dialog = false
    },
    openDialog1(){
    this.dialog1 = true
    },
    closeDialog1(){
    this.dialog1 = false
    },

    //FILTERING PRODUCT CATEGORY BASED ON 3RD TAB COMPARISON WITH CONSTRUCTION CODE'S
    async FilteredProductCategory() {
          this.loading = true;
          this.ProductcategoryItem = []
          let Extracted = []
          const startDate = new Date(this.StartDate2);
          const endDate = new Date(this.EndDate2);
          const dateArray = await this.generateDateRange(startDate, endDate);
          // Map over dateArray and fetch data concurrently
          await Promise.all(dateArray.map(async (r) => {
              const res = await axios.post(`${this.apiFSPCAD14}SharedAPI/getDepartmentsFiltered`, {
                  selectedDepartmentName: this.DepartmentName,
                  SelectedDate: r
              });
              Extracted.push(...res.data); // Push all data from response into getData array
          }));
        this.listofLastCondition = Extracted
            Extracted.filter(async (r)=>{
                  await  this.ProductcategoryItem.push(r.data[0].UserProcess);
        })
          this.loading = false;
    },
    // FETCHING OF ALL DEPARTMENTS REGISTERED IN FILE MANAGEMENT
    async GetDepartments() {
      axios.get(`${this.apiFSPCAD14}AccountMaster/GetAllAccounts`)
        .then((res) => {
          const filteredDepartments = res.data.filter((r) => r.DepartmentName);
          const uniqueDepartments = [...new Map(filteredDepartments.map(item => [item.DepartmentName, item])).values()];
          this.Departments = uniqueDepartments.sort((a, b) => (a.DepartmentName > b.DepartmentName ? 1 : -1));
        })
        .catch((error) => {
          console.log(error);
        });
    },
    //GETTING OF SPECIFIC CATEGORY BASED ON DEPARTMENT UPLOADED PROCESS(PRODUCT CATEGORY)
    async getSpecificProductCategory(Departments, tabName) {
        if (tabName === 'CONSTRUCTION') {
          this.loading = true;
          const uniqueDepartments = [...new Map(Departments.map(item => [item.DepartmentName, item])).values()];

          const axiosRequests = uniqueDepartments.map(r =>
            axios.get(`${this.apiFSPCAD14}SharedApi/getByDate/${r.DepartmentName}`)
        );

        Promise.all(axiosRequests)
            .then(responses => {
              responses.forEach(res => {
                if (res.data) {
                  res.data.forEach(re => {
                    if (re.data[0].UserProcess != null && re.data[0].UserProcess !== '' && re.data[0].UserProcess !== undefined) {
                      this.ListOfUserProcess.push(re.data[0].UserProcess);
                      this.ListOfUserProcess.sort();
                    }
                  });
                }
              });
              this.loading = false;
        }).catch(error => {
              console.error(error);
              this.loading = false; // Ensure loading state is updated even in case of an error
            });
        }
    },
    //FORMATTING DATES OF DATE TO * AND DATE FROM * WITHOUT USING MOMENT FORMATTING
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
    async formatDate1(test) {
            if (!test) return '';
            const [year, month, day] = test.split('-');
            return `${month}/${day}/${year}`;
    },
    //GETTING OF LIST CUSTOMER CODES FOR EXTRACTION AND BASED ON TABNAME (filetype was TABNAME VALUE)
    async getListforExtraction(fileType) {
    this.title = fileType
    // console.log(this.title, 'HAHAHAHA');
      if (!this.DepartmentName && this.tabName != 'CONSTRUCTION') {
        this.$vToastify.error('Please Input Department');
      } else {
        if(this.tabName  == 'DEPARTMENT'){
        this.loading = true;
        let Extracted = []
        const startDate = new Date(this.StartDate2);
        const endDate = new Date(this.EndDate2);
        const dateArray = await this.generateDateRange(startDate, endDate);

        // Map over dateArray and fetch data concurrently
        await Promise.all(dateArray.map(async (r) => {
            const res = await axios.post(`${this.apiFSPCAD14}SharedAPI/getDepartmentsFiltered`, {
                selectedDepartmentName: this.DepartmentName,
                SelectedDate: r
            });
            Extracted.push(...res.data); // Push all data from response into getData array
        }));
        // Sort getData array after fetching all data
       Extracted.sort((a, b) => {
            let dateA = new Date(a.data[0].uploadedDate);
            let dateB = new Date(b.data[0].uploadedDate);
            return dateB - dateA;
        });
            this.loading = false;
            if (Extracted.length > 0) {
                if (fileType === 'CSV') {
                  this.exportAsCSV(Extracted);
                } else if (fileType === 'XLS') {
                  this.exportAsXLS(Extracted);
                }else{
                  this.exportAsCSVBOSS(Extracted);
                }
              } else {
                this.$vToastify.error('No Data Found');
                this.loading = false;
              }
        }else if(this.tabName  == 'CATEGORY'){
        this.loading = true;
        let Extracted = []
        const startDate = new Date(this.StartDate2);
        const endDate = new Date(this.EndDate2);
        const dateArray = await this.generateDateRange(startDate, endDate);

        // Map over dateArray and fetch data concurrently
        await Promise.all(dateArray.map(async (r) => {
            const res = await axios.post(`${this.apiFSPCAD14}SharedAPI/getDepartmentsFiltered`, {
                selectedDepartmentName: this.DepartmentName,
                SelectedDate: r
            });
            Extracted.push(...res.data); // Push all data from response into getData array
        }));
        // Sort getData array after fetching all data
       Extracted.sort((a, b) => {
            let dateA = new Date(a.data[0].uploadedDate);
            let dateB = new Date(b.data[0].uploadedDate);
            return dateB - dateA;
        });
            this.loading = false;
          let filteredResults = await Promise.all(Extracted.map(async (result) => {
              let data = await result;
              return data.data[0].UserProcess == this.Productcategory;
          }));

          let equaled = Extracted.filter((_, index) => filteredResults[index]);
              if (equaled.length > 0) {
                if (fileType === 'CSV') {
                  this.exportAsCSV(equaled);
                } else if (fileType === 'XLS') {
                  this.exportAsXLS(equaled);
                }
              } else {
                this.$vToastify.error('No Data Found');
                this.loading = false;
              }
        }
        else{  
          this.loading = true;
          let Extracted = [];
          const startDate = new Date(this.StartDate2);
          const endDate = new Date(this.EndDate2);
          const dateArray = await this.generateDateRange(startDate, endDate);

          // Map over dateArray and fetch data concurrently
          await Promise.all(dateArray.map(async (r) => {
              const res = await axios.post(`${this.apiFSPCAD14}SharedAPI/getDepartmentsFiltered`, {
                  selectedDepartmentName: this.DepartmentName,
                  SelectedDate: r
              });
              const data = res.data.map(item => ({
                  ...item,
                  arrayOfConstructionCodes: this.arrayOfConstructionCodes
              }));
              Extracted.push(...data); // Push all data from response into Extracted array
          }));

          // Sort Extracted array after fetching all data
          Extracted.sort((a, b) => {
              let dateA = new Date(a.data[0].uploadedDate);
              let dateB = new Date(b.data[0].uploadedDate);
              return dateB - dateA;
          });
          this.loading = false;

          let filteredResults = await Promise.all(Extracted.map(async (result) => {
              let data = await result;
              return data.data[0].UserProcess == this.Productcategory;
          }));

          let equaled = Extracted.filter((_, index) => filteredResults[index]);
          if (equaled.length > 0) {
              let ListOfCodes = equaled.map(item => item.listofcodes);
              console.log(ListOfCodes); // Output the list of codes
              if (fileType === 'CSV') {
                  this.dialog1=false
                  this.exportAsCSV(equaled);
              } else if (fileType === 'XLS') {
                  this.dialog1=false
                  this.exportAsXLS(equaled);
              }
          } else {
              this.$vToastify.error('No Data Found');
          }


          }
        }
    },
    //EXTRACTION OF CSV THAT WILL CHECK IF ITS ON BOSS SYSTEM
    async exportAsCSVBOSS(Extracted){
  this.loading = true;
              if (Extracted.length > 0) {
              const startFormatted = moment(this.StartDate2).format("YYYYMMDD"); // Format start date as YYYYMMDD
              const endFormatted = moment(this.EndDate2).format("YYYYMMDD"); // Format end date as YYYYMMDD
              const filename = `DataExtracted()-${startFormatted}-${endFormatted}-DEPARTMENT`;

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

                  // Extract the hours and minutes
                  const hoursA = dateA.getHours();
                  const hoursB = dateB.getHours();
                  const minutesA = dateA.getMinutes();
                  const minutesB = dateB.getMinutes();

                  // Convert hours to 24-hour format
                  const hours24A = hoursA % 12 + (dateA.getHours() >= 12 ? 12 : 0);
                  const hours24B = hoursB % 12 + (dateB.getHours() >= 12 ? 12 : 0);

                  // Compare the dates, considering PM as later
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

              // Map data to CSV format
              let uploadedStatus;
              let csvDataPromises = arr.map(async extractdata => {
                  if(extractdata.FileName.length < 22){
                  let bes = await axios.get(`http://hrdapps79:9828/getBossCustomerCode/${extractdata.ConstructionCode}/${extractdata.HrdID}`);
                  uploadedStatus = bes && bes.data ? 'Uploaded' : 'Not Uploaded';
                  }
                  return [
                      extractdata.ConstructionCode,
                      extractdata.FileName,
                      extractdata.FileName.length < 22 ? extractdata.HrdID:'-' ,
                      uploadedStatus,
                      extractdata.PlanTitle,
                      extractdata.UploadedByDepartment,
                      extractdata.UploadedBy,
                      `"${extractdata.uploadedDate}"`,
                      extractdata.Remarks
                  ].join(",");
              });

              Promise.all(csvDataPromises)
                  .then(csvData => {
                      // Create the CSV content with headers and data
                      let csvContent = [
                          "ConstructionCode,FileName,HRDID,BossStatus,PlanTitle,UploadedByDepartment,UploadedByStaff,UploadedDate,Remarks",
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

                      this.loading = false;
                      // Reset dates
                      this.StartDate2 = this.formatDate1((new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10));
                      this.EndDate2 = this.formatDate1((new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10));
                      location.reload();
                  })
                  .catch(error => {
                      console.error("Error occurred during CSV generation:", error);
                  });
    }
    },
    //EXTRACTION FUNCTION OF EACH
    async extraction() {
          this.loading = true;
          this.$vToastify.prompt({
            body: "Do you want to extract?",
            answers: { Yes: true, No: false }
          }).then(value => {
            if (value === true && this.title === 'CSV' ) {
              this.dialog1 = false
              const startFormatted = moment(this.StartDate2).format("YYYYMMDD"); // Format start date as YYYYMMDD
                    const endFormatted = moment(this.EndDate2).format("YYYYMMDD"); // Format end date as YYYYMMDD
                    const filename = `DataExtracted()-${startFormatted}-${endFormatted}-CATEGORY`;
                    
                    let arr = this.forContinueArray

                    // arr.sort((a, b) => (a.uploadedDate < b.uploadedDate ? 1 : -1));
                    arr.sort((a, b) => {
                        const dateA = new Date(a.uploadedDate);
                        const dateB = new Date(b.uploadedDate);

                        // Extract the hours and minutes
                        const hoursA = dateA.getHours();
                        const hoursB = dateB.getHours();
                        const minutesA = dateA.getMinutes();
                        const minutesB = dateB.getMinutes();

                        // Convert hours to 24-hour format
                        const hours24A = hoursA % 12 + (dateA.getHours() >= 12 ? 12 : 0);
                        const hours24B = hoursB % 12 + (dateB.getHours() >= 12 ? 12 : 0);

                        // Compare the dates, considering PM as later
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
                        
                    // Map data to CSV format
                    let csvData = arr.map(extractdata => {
                        // const Department = extractdata.Department === "000" ? "000" : extractdata.Department;
                        // const formattedDate = moment(extractdata.uploadedDate).format("YYYY-MM-DD HH:mm");
                      return [
                        extractdata.ConstructionCode,
                        extractdata.FileName,
                        extractdata.FileName.length < 22 ? extractdata.HrdID:'-' ,
                        extractdata.PlanTitle,
                        extractdata.UploadedByDepartment,
                        extractdata.UploadedBy,
                        // extractdata.ext,
                        `"${extractdata.uploadedDate}"`,
                        extractdata.Remarks
                    ].join(",");
                    });

                    // Create the CSV content with headers and data
                    let csvContent = [
                        "ConstructionCode,FileName,HRDID,PlanTitle,UploadedByDepartment,UploadedByStaff,UploadedDate,Remarks",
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

                    this.loading = false;
                    // Reset dates
                    this.StartDate2 = this.formatDate1((new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10));
                    this.EndDate2 = this.formatDate1((new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10));

                    // Refresh the page after a delay
                    setTimeout(() => {
                        location.reload();
                    }, 1500);
              
            }
            else if (value === true  && this.title === 'XLS'){
              this.dialog1 = false
              const startFormatted = moment(this.StartDate2).format("YYYYMMDD"); // Format start date as YYYYMMDD
                    const endFormatted = moment(this.EndDate2).format("YYYYMMDD"); // Format end date as YYYYMMDD
                    const filename = `DataExtracted(${startFormatted}-${endFormatted}-CONSCODE).xlsx`;
                    
                    let arr = this.forContinueArray;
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

                    // Generate Excel file
                    workbook.xlsx.writeBuffer().then((buffer) => {
                      // Convert the buffer to a Blob
                      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                      saveAs(blob, filename);
                      this.loading = false;
                      this.StartDate2 = this.formatDate1(
                        (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10)
                      );
                      this.EndDate2 = this.formatDate1(
                        (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10)
                      );
                      setTimeout(() => {
                        location.reload();
                      }, 1500);
                    });
          
                  } else {
              this.dialog1 = false
              this.$vToastify.error("Cancelled!");
            }
            this.loading = false;
          });
    },
    //EXTRACTION FUNCTION OF DATA FORMATTED IN CSV
    async  exportAsCSV (Extracted) {

      if (!this.DepartmentName && this.tabName != 'CONSTRUCTION') {
          this.$vToastify.error("Please Input Department");
          } else {
            if(this.tabName  == 'DEPARTMENT'){
              this.loading = true;
          if (Extracted.length > 0) {
            
                          const startFormatted = moment(this.StartDate2).format("YYYYMMDD"); // Format start date as YYYYMMDD
                          const endFormatted = moment(this.EndDate2).format("YYYYMMDD"); // Format end date as YYYYMMDD
                          const filename = `DataExtracted()-${startFormatted}-${endFormatted}-DEPARTMENT`;
                          
                          let data = Extracted.filter((r, i, s) => s.indexOf(r) === i);
                          let arr = [];

                          for (let i = 0; i < data.length; i++) {
                              for (let j = 0; j < data[i].data.length; j++) {
                                  arr.push(data[i].data[j]);
                              }
                          }

                          // arr.sort((a, b) => (a.uploadedDate < b.uploadedDate ? 1 : -1));
                          arr.sort((a, b) => {
                              const dateA = new Date(a.uploadedDate);
                              const dateB = new Date(b.uploadedDate);

                              // Extract the hours and minutes
                              const hoursA = dateA.getHours();
                              const hoursB = dateB.getHours();
                              const minutesA = dateA.getMinutes();
                              const minutesB = dateB.getMinutes();

                              // Convert hours to 24-hour format
                              const hours24A = hoursA % 12 + (dateA.getHours() >= 12 ? 12 : 0);
                              const hours24B = hoursB % 12 + (dateB.getHours() >= 12 ? 12 : 0);

                              // Compare the dates, considering PM as later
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

                          // Map data to CSV format
                          let csvData = arr.map(extractdata => {
                              // const Department = extractdata.Department === "000" ? "000" : extractdata.Department;
                              // const formattedDate = moment(extractdata.uploadedDate).format("YYYY-MM-DD HH:mm");
                              
                            return [
                              extractdata.ConstructionCode,
                              extractdata.FileName,
                              extractdata.FileName.length < 22 ? extractdata.HrdID:'-' ,
                              extractdata.PlanTitle,
                              extractdata.UploadedByDepartment,
                              extractdata.UploadedBy,
                              // extractdata.ext,
                              `"${extractdata.uploadedDate}"`,
                              extractdata.Remarks
                          ].join(",");
                          });

                          // Create the CSV content with headers and data
                          let csvContent = [
                              "ConstructionCode,FileName,HRDID,PlanTitle,UploadedByDepartment,UploadedByStaff,UploadedDate,Remarks",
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

                          this.loading = false;
                          // Reset dates
                          this.StartDate2 = this.formatDate1((new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10));
                          this.EndDate2 = this.formatDate1((new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10));

                          // Refresh the page after a delay
                          setTimeout(() => {
                              location.reload();
                          }, 1500);
                      }else{
                    this.$vToastify.error("No Data Found");
                    this.loading = false
                    }
            }else if (this.tabName == 'CATEGORY'){
                      if (Extracted.length > 0) {
                          const startFormatted = moment(this.StartDate2).format("YYYYMMDD"); // Format start date as YYYYMMDD
                          const endFormatted = moment(this.EndDate2).format("YYYYMMDD"); // Format end date as YYYYMMDD
                          const filename = `DataExtracted()-${startFormatted}-${endFormatted}-CATEGORY`;
                          
                          let data = Extracted.filter((r, i, s) => s.indexOf(r) === i);
                          let arr = [];

                          for (let i = 0; i < data.length; i++) {
                              for (let j = 0; j < data[i].data.length; j++) {
                                  arr.push(data[i].data[j]);
                              }
                          }

                          // arr.sort((a, b) => (a.uploadedDate < b.uploadedDate ? 1 : -1));
                          arr.sort((a, b) => {
                              const dateA = new Date(a.uploadedDate);
                              const dateB = new Date(b.uploadedDate);

                              // Extract the hours and minutes
                              const hoursA = dateA.getHours();
                              const hoursB = dateB.getHours();
                              const minutesA = dateA.getMinutes();
                              const minutesB = dateB.getMinutes();

                              // Convert hours to 24-hour format
                              const hours24A = hoursA % 12 + (dateA.getHours() >= 12 ? 12 : 0);
                              const hours24B = hoursB % 12 + (dateB.getHours() >= 12 ? 12 : 0);

                              // Compare the dates, considering PM as later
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

                          // Map data to CSV format
                          let csvData = arr.map(extractdata => {
                              // const Department = extractdata.Department === "000" ? "000" : extractdata.Department;
                              // const formattedDate = moment(extractdata.uploadedDate).format("YYYY-MM-DD HH:mm");
                            return [
                              extractdata.ConstructionCode,
                              extractdata.FileName,
                              extractdata.FileName.length < 22 ? extractdata.HrdID:'-' ,
                              extractdata.PlanTitle,
                              extractdata.UploadedByDepartment,
                              extractdata.UploadedBy,
                              // extractdata.ext,
                              `"${extractdata.uploadedDate}"`,
                              extractdata.Remarks
                          ].join(",");
                          });

                          // Create the CSV content with headers and data
                          let csvContent = [
                              "ConstructionCode,FileName,HRDID,PlanTitle,UploadedByDepartment,UploadedByStaff,UploadedDate,Remarks",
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

                          this.loading = false;
                          // Reset dates
                          this.StartDate2 = this.formatDate1((new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10));
                          this.EndDate2 = this.formatDate1((new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10));

                          // Refresh the page after a delay
                          setTimeout(() => {
                              location.reload();
                          }, 1500);
                      }else{
                    this.$vToastify.error("No Data Found");
                    this.loading = false
                    }
            }else{
                if (Extracted.length > 0) {
                  
                  let filteredResults = await Promise.all(Extracted.map(async (result) => {
                      let data = await result;
                      return data.data[0].UserProcess == this.Productcategory;
                  }));

                  let equaled = Extracted.filter((_, index) => filteredResults[index]);
                  let forcompareArray = []

                  equaled.filter(async (r)=>{
                    await forcompareArray.push(r.data[0])
                  })
                    let equalConstructionObjects = forcompareArray.filter(obj1 =>
                        this.combinedResponses.some(obj2 => obj1.ConstructionCode === obj2.ConstructionCode)
                    );




                    //!=== addded by fritz
                    let equalConstructionCodes = equalConstructionObjects.map(obj => obj.ConstructionCode);
                    let combinedResponsesNotInEqual = this.combinedResponses.filter(obj =>
                        !equalConstructionCodes.includes(obj.ConstructionCode)
                    );
                    let combinedResponsesInEqual = this.combinedResponses.filter(obj =>
                        equalConstructionCodes.includes(obj.ConstructionCode)
                    );
                    this.ListOfCodes = '';
                    if(combinedResponsesInEqual.length > 0){
                        this.dialog1 = true;
                        combinedResponsesInEqual.forEach((r) => {
                            this.ListOfCodes += `✅ ${r.ConstructionCode}\n`;
                        });
                        if (combinedResponsesNotInEqual.length > 0) {
                            this.ListOfCodes += '\n'; // Add newline after processing combinedResponsesInEqual
                        }
                    }
                    if(combinedResponsesNotInEqual.length > 0){
                        this.dialog1 = true;
                        combinedResponsesNotInEqual.forEach((r) => {
                            this.ListOfCodes += `❌ ${r.ConstructionCode}\n`;
                        });

                        // this.forContinueArray = equalConstructionObjects
                    }
                    if(combinedResponsesInEqual.length > 0 || combinedResponsesNotInEqual.length > 0){
                      this.dialog1 = true;
                      this.forContinueArray = equalConstructionObjects
                    }


                    
                    // hahaahha
                    // hahaahha
                    
                  //!=== addded by fritz
                    else{
                    const startFormatted = moment(this.StartDate2).format("YYYYMMDD"); // Format start date as YYYYMMDD
                    const endFormatted = moment(this.EndDate2).format("YYYYMMDD"); // Format end date as YYYYMMDD
                    const filename = `DataExtracted()-${startFormatted}-${endFormatted}-CATEGORY`;
                    
                    let arr = equalConstructionObjects

                    // arr.sort((a, b) => (a.uploadedDate < b.uploadedDate ? 1 : -1));
                    arr.sort((a, b) => {
                        const dateA = new Date(a.uploadedDate);
                        const dateB = new Date(b.uploadedDate);

                        // Extract the hours and minutes
                        const hoursA = dateA.getHours();
                        const hoursB = dateB.getHours();
                        const minutesA = dateA.getMinutes();
                        const minutesB = dateB.getMinutes();

                        // Convert hours to 24-hour format
                        const hours24A = hoursA % 12 + (dateA.getHours() >= 12 ? 12 : 0);
                        const hours24B = hoursB % 12 + (dateB.getHours() >= 12 ? 12 : 0);

                        // Compare the dates, considering PM as later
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

                    // Map data to CSV format
                    let csvData = arr.map(extractdata => {
                        // const Department = extractdata.Department === "000" ? "000" : extractdata.Department;
                        // const formattedDate = moment(extractdata.uploadedDate).format("YYYY-MM-DD HH:mm");
                      return [
                        extractdata.ConstructionCode,
                        extractdata.FileName,
                        extractdata.FileName.length < 22 ? extractdata.HrdID:'-' ,
                        extractdata.PlanTitle,
                        extractdata.UploadedByDepartment,
                        extractdata.UploadedBy,
                        // extractdata.ext,
                        `"${extractdata.uploadedDate}"`,
                        extractdata.Remarks
                    ].join(",");
                    });

                    // Create the CSV content with headers and data
                    let csvContent = [
                        "ConstructionCode,FileName,HRDID,PlanTitle,UploadedByDepartment,UploadedByStaff,UploadedDate,Remarks",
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

                    this.loading = false;
                    // Reset dates
                    this.StartDate2 = this.formatDate1((new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10));
                    this.EndDate2 = this.formatDate1((new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10));

                    // Refresh the page after a delay
                    setTimeout(() => {
                        location.reload();
                    }, 1500);
                    }

                    
                }else{
              this.$vToastify.error("No Data Found");
              this.loading = false
              }
            }
          
      }
    },
    //EXTRACTION FUNCTION OF DATA FORMATTED IN EXCEL
    async exportAsXLS(Extracted) {
        if (!this.DepartmentName && this.tabName != 'CONSTRUCTION') {
          this.$vToastify.error("Please Input Department");
        } else {
          if(this.tabName == 'DEPARTMENT'){
           this.loading = true;
             if (Extracted.length > 0) {
                  const startFormatted = moment(this.StartDate2).format("YYYYMMDD"); // Format start date as YYYYMMDD
                  const endFormatted = moment(this.EndDate2).format("YYYYMMDD"); // Format end date as YYYYMMDD
                  const filename = `DataExtracted(${startFormatted}-${endFormatted}-DEPARTMENT).xlsx`;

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

                    if (dateA === dateB) {
                      return 0;
                    } else {
                      return dateA > dateB ? -1 : 1;
                    }
                  });

                  // Create a new Excel workbook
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

                  // Add headers to the worksheet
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
                    arr.forEach((rowData) => {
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

                  // Generate Excel file
                  workbook.xlsx.writeBuffer().then((buffer) => {
                    // Convert the buffer to a Blob
                    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

                    // Use file-saver to save the Blob as a file
                    saveAs(blob, filename);

                    this.loading = false;
                    // Reset dates
                    this.StartDate2 = this.formatDate1(
                      (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10)
                    );
                    this.EndDate2 = this.formatDate1(
                      (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10)
                    );

                    setTimeout(() => {
                      location.reload();
                    }, 1500);
                  });
                } else {
                  this.$vToastify.error("No Data Found");
                  this.loading = false;
                }
          }else if(this.tabName == 'CATEGORY'){
                this.loading = true;
                if (Extracted.length > 0) {
                  const startFormatted = moment(this.StartDate2).format("YYYYMMDD"); // Format start date as YYYYMMDD
                  const endFormatted = moment(this.EndDate2).format("YYYYMMDD"); // Format end date as YYYYMMDD
                  const filename = `DataExtracted(${startFormatted}-${endFormatted}-CATEGORY).xlsx`;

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

                    if (dateA === dateB) {
                      return 0;
                    } else {
                      return dateA > dateB ? -1 : 1;
                    }
                  });

                  // Create a new Excel workbook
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
                    arr.forEach((rowData) => {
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

                  // Generate Excel file
                  workbook.xlsx.writeBuffer().then((buffer) => {
                    // Convert the buffer to a Blob
                    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

                    // Use file-saver to save the Blob as a file
                    saveAs(blob, filename);

                    this.loading = false;
                    // Reset dates
                    this.StartDate2 = this.formatDate1(
                      (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10)
                    );
                    this.EndDate2 = this.formatDate1(
                      (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10)
                    );

                    setTimeout(() => {
                      location.reload();
                    }, 1500);
                  });
                } else {
                  this.$vToastify.error("No Data Found");
                  this.loading = false;
                }
             
          } else {
               this.loading = true;
               
                if (Extracted.length > 0) {
                  
                  let filteredResults = await Promise.all(Extracted.map(async (result) => {
                    let data = await result;
                    return data.data[0].UserProcess == this.Productcategory;
                }));

                let equaled = Extracted.filter((_, index) => filteredResults[index]);
                let forcompareArray = []

                equaled.filter(async (r)=>{
                  await forcompareArray.push(r.data[0])
                })
                let equalConstructionObjects = forcompareArray.filter(obj1 =>
                    this.combinedResponses.some(obj2 => obj1.ConstructionCode === obj2.ConstructionCode)
                );

                let equalConstructionCodes = equalConstructionObjects.map(obj => obj.ConstructionCode);
                  let combinedResponsesNotInEqual = this.combinedResponses.filter(obj =>
                      !equalConstructionCodes.includes(obj.ConstructionCode)
                  );
                  let combinedResponsesInEqual = this.combinedResponses.filter(obj =>
                      equalConstructionCodes.includes(obj.ConstructionCode)
                  );
                  this.ListOfCodes = '';
                  if(combinedResponsesInEqual.length > 0){
                      this.dialog1 = true;
                      combinedResponsesInEqual.forEach((r) => {
                          this.ListOfCodes += `✅ ${r.ConstructionCode}\n`;
                      });
                      if (combinedResponsesNotInEqual.length > 0) {
                          this.ListOfCodes += '\n'; // Add newline after processing combinedResponsesInEqual
                      }
                  }
                  if(combinedResponsesNotInEqual.length > 0){
                      this.dialog1 = true;
                      combinedResponsesNotInEqual.forEach((r) => {
                          this.ListOfCodes += `❌ ${r.ConstructionCode}\n`;
                          this.forContinueArray = equalConstructionObjects
                      });
                  }
                  if(combinedResponsesInEqual.length > 0 || combinedResponsesNotInEqual.length > 0){
                    this.dialog1 = true;
                    this.forContinueArray = equalConstructionObjects
                  }
                  else{
                    const startFormatted = moment(this.StartDate2).format("YYYYMMDD"); // Format start date as YYYYMMDD
                  const endFormatted = moment(this.EndDate2).format("YYYYMMDD"); // Format end date as YYYYMMDD
                  const filename = `DataExtracted(${startFormatted}-${endFormatted}-CONSCODE).xlsx`;
                  
                  let arr = equalConstructionObjects;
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

                  // Generate Excel file
                  workbook.xlsx.writeBuffer().then((buffer) => {
                    // Convert the buffer to a Blob
                    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                    saveAs(blob, filename);
                    this.loading = false;
                    this.StartDate2 = this.formatDate1(
                      (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10)
                    );
                    this.EndDate2 = this.formatDate1(
                      (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substr(0, 10)
                    );
                    setTimeout(() => {
                      location.reload();
                    }, 1500);
                  });
                  }



                  
                } else {
                  this.$vToastify.error("No Data Found");
                  this.loading = false;
                }
          }
        }
    },

 },
}

</script>

<style>
.v-tabs-slider {
    background-color: red !important;
    height: 100%;
    width: 100%;
}
</style>
