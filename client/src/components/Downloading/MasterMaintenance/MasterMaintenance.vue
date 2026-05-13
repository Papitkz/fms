<template>
  <div v-resize="onResize">
     <div :style="{'border': `2px solid ${themeColor}` }" class="mt-2 mr-2 ml-2" >
       <v-toolbar  elevation="11" dark :color="themeColor">
            <v-toolbar-title style="font-family:Poppins-Regular;font-weight:bold;font-size:24px">(Master Maintenance)</v-toolbar-title>
            <v-spacer/>
      </v-toolbar>

       <v-toolbar  elevation="11" class="ml-3 mr-3 mb-3 mt-3" :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" >
        <v-row no-gutters class="mt-4">
          <v-col xs="12" sm="4" md="2" class="mr-2">
            <v-text-field outlined dense :color="themeColor" v-model="Search" prepend-inner-icon="mdi-magnify" style="font-family: Poppins-Regular;" label="Search" clearable/>
          </v-col>
          <v-col>
            <v-btn @click="addMaster({},'Add')" :color="themeColor" dark tile>Add</v-btn>
            <v-btn class="ml-6"  :color="themeColor" tile dark @click="Filtered()">Filter</v-btn>
            <v-btn class="ml-6"  color="red" tile dark @click="ClearFiltered()">Clear Filter</v-btn>
          </v-col>
        </v-row>
       </v-toolbar>

       <v-card :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3" elevation="11" >
            <v-card-text>
             <v-data-table   :headers="headers1"  :items="getFilteredMaser"  class="elevation-11 main-table" 
             height="450px" id="main-table" hide-default-footer fixed-header dense item-key="ID" :items-per-page="2500"> 
                <template v-slot:body="{ items }">
                    <tbody>
                    <tr :class="key === selectedRow ? 'custom-highlight-row' : ''" @click="viewItem(key,item)" v-for="(item, key) in items" 
                        :key="item.key" style="text-align: center">
                    <td  class="text-center " 
                       :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                        {{key + 1}}
                        <!-- {{item._id}} -->
                    </td>
                    <td  class="text-center " 
                       :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                        {{item.OperationName}}
                    </td>
                    <td  class="text-center " 
                       :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                        {{item.DepartmentName}}
                    </td>
                    <!-- <td  class="text-center" 
                       :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                        {{item.SectionName}}
                    </td> -->
                    <td  class="text-center"  
                       :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                          <input type="checkbox" v-model="item.combined" :color="themeColor" 	disabled/>
                    </td>
                    <td  class="text-center" 
                       :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                          <input type="checkbox" v-model="item.combinedOne" :color="themeColor" 	disabled/>
                    </td>
                    <td  class="text-center " 
                       :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                          <input type="checkbox" v-model="item.disabled" :color="themeColor" 	 disabled/>
                    </td>
                    <td  class="text-center" 
                       :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                          <input type="checkbox" v-model="item.needFilingPlan" :color="themeColor" 	disabled/>
                    </td>
                    <td  class="text-center " 
                       :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                        {{item.AddedByWho}}
                    </td>
                    <td  class="text-center " 
                       :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','border-radius':'0%' }">
                        <v-icon :color="themeColor" @click="viewFilingMarks(item)">mdi-eye </v-icon>
                        <v-icon :color="themeColor" @click="addMaster(item,'Edit')" :disabled="item.AddedBy != userInfoo.EmployeeCode && userInfoo.UserAccessRights == 'User'">mdi-pencil</v-icon>
                        <v-icon color="red" :disabled="item.AddedBy != userInfoo.EmployeeCode && userInfoo.UserAccessRights == 'User' " @click="deleteMaster(item)">mdi-delete-variant</v-icon>
                    </td>
                    </tr>
                    </tbody>
                </template>
            </v-data-table>
            </v-card-text>
        </v-card>
     </div>
     
     <!-- //Dialog for adding master maintenance -->
     <div>
      <v-dialog v-model="dialog" persistent width="950px">
        <v-card >
          <v-toolbar dense :color="themeColor" class="mt-3 pr-3 pl-3 mb-3" dark><h2 style="font-family: Poppins-Regular;" class="white--text mt-3">{{Title}} Master</h2>
          <v-spacer/><v-icon @click="closeaddMaster()" color="white">mdi-close</v-icon></v-toolbar>
          <v-card-text>
            <br/>
            <v-row no-gutters>
               <v-col xs="8" sm="4" md="2" class="mr-2">
                <v-text-field v-model="AddObj.ID" outlined dense style="font-family: Poppins-Regular;"  readonly  :color="themeColor" label="ID" />
              </v-col>
              <v-col xs="12" sm="8" md="3" class="mr-2">
                <v-text-field v-model="AddObj.OperationName" outlined dense style="font-family: Poppins-Regular;"  :color="themeColor" label="Operation Name" @keyup="uppercase()"/>
              </v-col>
              <v-col xs="12" sm="8" md="3" class="mr-2">
                <v-text-field outlined v-model="AddObj.DepartmentName" dense style="font-family: Poppins-Regular;"  :color="themeColor" label="Department Name" readonly/>
              </v-col>
              <v-col xs="12" sm="8" md="3" class="mr-2">
                <v-text-field outlined v-model="AddObj.SectionName" dense style="font-family: Poppins-Regular;"  :color="themeColor" label="Section Name" readonly/>
              </v-col>
             
            </v-row>
            <v-row no-gutters class="mt-n9">
              <v-layout>
           <v-checkbox class="mr-4" :color="themeColor" v-model="AddObj.combined" 
           :disabled="AddObj.combinedOne || AddObj.disabled || AddObj.needFilingPlan" >
                <template v-slot:label>
                  <span id="checkboxLabel" style="font-family: Poppins-Regular;">Combined</span>
                </template>
              </v-checkbox>

              <v-checkbox class="mr-4" :color="themeColor" v-model="AddObj.combinedOne" :disabled="AddObj.combined || AddObj.disabled || AddObj.needFilingPlan" >
                <template v-slot:label>
                  <span id="checkboxLabel" style="font-family: Poppins-Regular;">Combined Merge</span>
                </template>
              </v-checkbox>

              <v-checkbox class="mr-4" :color="themeColor" v-model="AddObj.disabled" :disabled="AddObj.combined || AddObj.combinedOne || AddObj.needFilingPlan">
                <template v-slot:label>
                  <span id="checkboxLabel" style="font-family: Poppins-Regular;">Not Combined</span>
                </template>
              </v-checkbox>

              <v-checkbox :color="themeColor" v-model="AddObj.needFilingPlan" >
                <template v-slot:label>
                  <span id="checkboxLabel" style="font-family: Poppins-Regular;">Need Filing Plan</span>
                </template>
              </v-checkbox>

              </v-layout>
            </v-row>
            <v-row class="mt-n5">
    <v-col>
        <v-card :style="{'border': `2px solid ${themeColor}` }" elevation-11>
            <v-text-field class="mr-3 ml-3 mt-3" outlined dense label="Search" style="font-family: Poppins-Regular;"  :color="themeColor" v-model="search"/>
            <v-data-table class="mr-3 ml-3 mt-n2" hide-default-footer :items-per-page="1500" :headers="headers2" show-select :items="FilingMaster" dense height="32vh" fixed-header  :search="search"
             v-model="selected"  item-key="_id">
                <template v-slot:[`item.sortNo`]="{ item , index}">
                    <td><input  style="border:1px solid black;width:60%" class="text-center" v-model="item.SortNum" @input="handleInputChange($event.target.value, item,index)"/></td>
                </template>
            </v-data-table>
        </v-card>
    </v-col>
</v-row>
            <v-card-actions>
              <v-btn block :color="themeColor" tile dark @click="SaveMaster()"> {{Title}} Master</v-btn>
            </v-card-actions>
          </v-card-text>
        </v-card>
      </v-dialog>
     </div>

     <!-- //Dialog for viewing filing marks per master maintenance -->
      <div>
        <v-dialog v-model="dialogView" persistent width="450px">
          <v-card>
            <v-card-title :style="{'background-color': `${themeColor}`,'font-family':'Poppins-Regular','font-weight':'bold' }" class="white--text">Details <v-spacer/>
            <v-icon color="white" @click="closeFilingMarks()">mdi-close</v-icon></v-card-title>
            <v-card-text>
            <br/>
              <center>
                <div class="table-container">
                <v-simple-table dense height="50vh">
                  <thead>
                    <tr>
                      <th class="sticky-header">Filing Marks</th>
                      <th class="sticky-header">Filing Code</th>
                      <th class="sticky-header">Sort No</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(item, i) in SelectedFilingMarks" :key="i">
                      <td class="text-center">{{item.HRD_FILING_CODE}}</td>
                      <td class="text-center">{{item.ZUMEN_TITLE_ID}}</td>
                      <td class="text-center">{{ item.SortNum !== undefined && item.SortNum !== '' ? item.SortNum : item.SORT_NO }}</td>
                    </tr>
                  </tbody>
                </v-simple-table>
              </div>

              </center>
            </v-card-text>
            <v-card-actions>

            </v-card-actions>
          </v-card>
        </v-dialog>
      </div>

  </div>
</template>

<script>
import axios from 'axios'
export default {
  data() {
    return {
      dialog:false,
      AddObj:{},
      loading:false,
      FilingMaster:[],
      selected:[],
      disabled:false,
      combined:false,
      needFilingPlan:false,
      HPDMaster:[],
      selectedRow: null,
      Search:'',
      search:'',
      headers2:[
          { text: 'Filing Plan', align: 'center',sortable: false, value: 'HRD_FILING_CODE', },
          { text: 'Filing Mark', align: 'center',sortable: false, value: 'ZUMEN_TITLE_NAME', },
          { text: 'Boss Code', align: 'center',sortable: false, value: 'ZUMEN_TITLE_ID', },
          { width:'15%', text: 'Sort Number', align: 'center',sortable: false, value: 'sortNo', },

      ],
      headers1:[
        { width:'5%', text: 'ID',align: 'center', sortable: false,value: 'ID', },
        { width:'15%', text: 'Operation Name',align: 'center', sortable: false,value: 'OperationName', },
        { width:'15%', text: 'Department Name',align: 'center', sortable: false,value: 'DepartmentName', },
        // { width:'15%', text: 'Section Name',align: 'center', sortable: false,value: 'SectionName', },    
        { width:'10%', text: 'Combined',align: 'center', sortable: false,value: 'Combined', },
        { width:'10%', text: 'CombinedOne',align: 'center', sortable: false,value: 'Combined', },
        { width:'10%', text: 'Disabled',align: 'center', sortable: false,value: 'Disabled', },
        { width:'10%', text: 'Need Filing Plan',align: 'center', sortable: false,value: 'NeedFilingPlan', },
        { width:'15%', text: 'Added By',align: 'center', sortable: false,value: 'AddedByWho', },
        { width:'15%', text: 'Actions',align: 'center', sortable: false,value: 'actions', },
      ],
      item1:{},
      Title:'',
      dialogView:false,
      SelectedFilingMarks:[],
      filtered:true,
      HPDMasterActual:[]
    }
  },
  watch: {
    dialog() {
      //CONDITIONS IF DIALOG WAS OPEN
      if(this.dialog == true){
        if(this.Title == 'Add'){
        this.AddObj.DepartmentName = this.userInfoo.DepartmentName
        this.AddObj.SectionName = this.userInfoo.SectionName
        const maxID = this.HPDMasterActual.length
        console.log(maxID,'ey');
        this.AddObj.ID = parseInt(maxID) + 1;
        this.Search = ''
       }else if(this.Title == 'Edit'){
          this.Search = ''
          this.AddObj.ID = this.item1.ID
          this.selected = this.item1.FilingSelected
          this.item1.FilingSelected.forEach(selectedItem => {
            const masterItem = this.FilingMaster.find(master => master.HRD_FILING_CODE === selectedItem.HRD_FILING_CODE);
            if (masterItem) {
              masterItem.SortNum = selectedItem.SortNum;
            }
          });
        this.AddObj = Object.assign({}, this.item1)
        }
      }else{
      //CONDITIONS IF DIALOG WAS CLOSE
        this.closeaddMaster()
      }
      
    }
  },
  computed: {
    //FETCHING MASTER MAINTENANCE REGISTERED IN HOUSE PLAN DOWNLOADING MASTER
    getFilteredMaser() {
      if(this.Search){
        return this.HPDMaster.filter((r)=>{
          return (
            r.OperationName.includes(this.Search.toUpperCase())
          )
        })
      }else{
        return this.HPDMaster
      }
    }
  },
  mounted () {
    //FETCHING OF ALL MASTER MAINTENANCE FROM HOUSE PLAN DOWNLOADING
    this.getAllMasterHPD(true)
    this.getAllFilingMaster();
    this.getAllMasterHPDActual()
  },
  methods: {
    //HANDLE THE INPUTTED TEXT 
    handleInputChange(newValue, item) {
      const itemIndex = this.AddObj.FilingSelected.findIndex(filingItem => filingItem._id === item._id);
      if (itemIndex!== -1) {
          this.AddObj.FilingSelected.splice(itemIndex, 1, {...item, SortNum: parseInt(newValue)});
      } else {
          console.error("Item not found in FilingSelected");
      }
    },
    //FILTERING MASTERMAINTENANCE BASED ON USER LOG ON
    Filtered(){
      this.getAllMasterHPD(true)
    },
    //RESETTING FILTER OR REMOVING FILTER
    ClearFiltered(filtered){
      this.filtered = false
      this.getAllMasterHPD(filtered)
    },
    //CLOSING DIALOG
    closeFilingMarks(){
      this.dialogView = false
    },
    //VIEWING OF FILING MARKS PER ITEM
    viewFilingMarks(item) {
    this.SelectedFilingMarks = item.FilingSelected;
    this.SelectedFilingMarks.sort((a, b) => {
        return a.SortNum - b.SortNum || a.SORT_NO - b.SORT_NO;
    });
    this.dialogView = true;
    },
    //DELETEING MASTER MAINTENANCE
    deleteMaster(item){
       this.$vToastify.prompt({
          body: "You want to Delete?",
            answers: { Yes: true, No: false }
          }).then(value => {
            if (value) {
              if(value == true){
                setTimeout(() => {
                  axios.post(`${this.apiFSPCAD14}Downloading/Delete`,item).then((res)=>{
                  if(res.data){
                    this.$vToastify.success("Successfully Delete");
                    this.getAllMasterHPD()
                  }
                })
              }, 900);   
            }}else{ 
                this.$vToastify.error("Cancelled !");
              }
        })  
      
    },
    // SAVING MASTER MAINTENANCE 
    SaveMaster(){
      if(!this.AddObj.ID || !this.AddObj.OperationName ){
          this.$vToastify.warning("Please Add ID/Operation Name !");
        }else if (!(this.AddObj.combined || this.AddObj.disabled || this.AddObj.needFilingPlan || this.AddObj.combinedOne)) {
          this.$vToastify.warning("Add Property if Combined / or not Combined");
        }else if (this.selected.length === 0) {
          this.$vToastify.warning("Please select at least one (1) filling mark");
        }else{
        if(this.Title == 'Add'){
          let AlreadyHave = this.HPDMaster.filter(r =>{
            return(
              r.OperationName == this.AddObj.OperationName
            )
        })
            if(AlreadyHave.length > 0){
                this.$vToastify.error("This is Already Exist !");
                return false
            }else{
              if(this.AddObj.combined == undefined){
                 this.AddObj.combined = false
              }
              if(this.AddObj.disabled == undefined){
                 this.AddObj.disabled = false
              }
              if(this.AddObj.needFilingPlan == undefined){
                 this.AddObj.needFilingPlan = false
              }
              if(this.AddObj.combinedOne == undefined){
                 this.AddObj.combinedOne = false
              }
              this.AddObj.AddedBy = this.userInfoo.EmployeeCode;
              this.AddObj.AddedByWho = this.userInfoo.EmployeeName;
              this.AddObj.FilingSelected = []; 
              this.AddObj.FilingSelected = this.selected;

              this.AddObj.FilingSelected.forEach(r => {
                const match = this.FilingMaster.find(re => r.HRD_FILING_CODE === re.HRD_FILING_CODE && r.SortNum.trim() === '');
                if (match) {
                    r.SortNum = match.SORT_NO;
                } else {
                    r.SortNum = +r.SortNum;
                }
            });
                axios.post(`${this.apiHRDAPPS79}Downloading/Insert`,this.AddObj).then((res)=>{
                  if(res.data){
                    this.closeaddMaster()
                    this.getAllMasterHPD()
                    this.$vToastify.success("Added Successfully !");
                  }
            })
        }
        }else{
              this.AddObj.FilingSelected = [] 
              this.AddObj.FilingSelected = this.selected
              axios.post(`${this.apiHRDAPPS79}Downloading/Insert`,this.AddObj).then((res)=>{
                if(res.data){
                  this.closeaddMaster()
                  this.getAllMasterHPD()
                  this.$vToastify.success("Edit Successfully !");
              }
          })
        }
      }
    },
    //VIEWING OF ITEM
    viewItem(idx){
        this.selectedRow = idx;
    },
    // GET ALL FILING MASTER SETTINGS
    // ADDED 11-18-2024
    getAllFilingMaster() {
            this.loading = true
            axios.get(`${this.apiFSPCAD14}GetAllFMSMaster`).then((res)=>{
               if(res.data){
                   this.FilingMaster =   res.data.filter((r)=>{
                      r.SortNum = ' '
                      return r
                    })
                 this.loading = false
               }
               
            })
    },
    //FETCING OF HOUSE PLAN DOWNLOADING MASTER
    getAllMasterHPDActual(){
     axios.get(`${this.apiFSPCAD14}Downloading/getAllHPDMaster`).then((res) => {
            if (res.data) {
              res.data.sort((a, b) => a.ID - b.ID);
              // Assigning the sorted data to this.HPDMaster
              this.HPDMasterActual = res.data;
              this.loading = false
            }
          });
    },
    //Get Master settings for HRD
    getAllMasterHPD(filtered) {
      this.loading = true
      if (filtered === true) {
          axios.get(`${this.apiFSPCAD14}Downloading/getAllHPDMaster`).then((res) => {
            if (res.data) {
              res.data.sort((a, b) => a.ID - b.ID);
              // Filter the data based on the condition r.AddedBy == this.userInfoo.EmployeeCode
              this.HPDMaster = res.data.filter(r => r.AddedBy === this.userInfoo.EmployeeCode);
              this.loading = false
            }
          });
        } else {
          axios.get(`${this.apiFSPCAD14}Downloading/getAllHPDMaster`).then((res) => {
            if (res.data) {
              res.data.sort((a, b) => a.ID - b.ID);
              // Assigning the sorted data to this.HPDMaster
              this.HPDMaster = res.data;
              this.loading = false
            }
          });
        }
    },
    //Closing Dialog
    closeaddMaster(){
        this.dialog = false
        this.Title = ''
        this.selected = []
        this.AddObj = {}
    },
    //Adding master maintenance
    addMaster(item,title) {
        this.Title = title
        this.item1 = item
        this.dialog = true
    },
    //switchcase in to uppercase
    uppercase() {
      this.AddObj.OperationName = this.AddObj.OperationName.toUpperCase();
    }
  },
}
</script>

<style>
#checkboxLabel {
   color: #1D7897 !important;
   font-size: 16px;
}
.custom-highlight-row{
  background-color: pink
}
.mdi-checkbox-marked::before {
    content: "\F0132";
    color:#1D7897 !important;
}
.code input {
  text-transform: uppercase;
}
.table-container {
  overflow-y: auto;
  max-height: 50vh;
}

.sticky-header {
  position: sticky;
  top: 0;
  background-color: #1D7897;
  font-family: Poppins-Regular;
  font-weight: bold;
  text-align: center;
  color: white;
}

</style>