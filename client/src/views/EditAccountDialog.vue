<template>
  <div>
<v-dialog persistent max-width="1600px" v-model="EditAccountDialog" >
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
      <v-card   height="660px">
        <v-toolbar dense flat :color="themeColor">
          <v-btn tile color="red" @click="close" class="mr-3">
            <v-icon color="white">mdi-close</v-icon>
          </v-btn>
          <v-toolbar-title class="white--text" style="font-family:Poppins-Regular">Edit Profile</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn tile @click="updateProfile"  dark :color="themeColor" class="mr-3" style="border:1px solid white"><v-icon @click="updateProfile" >mdi-refresh</v-icon>Update Latest Profile</v-btn>
          <v-btn tile @click="save" dark :color="themeColor" :disabled="isNewIpAddressSameAsOld">SAVE</v-btn>
        </v-toolbar>

        <v-toolbar dense style="z-index:4" class="mt-2" flat>
           <v-row class="mt-5">
            <!-- <v-col cols="4"></v-col> -->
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
              <v-col cols="1" >
                <v-btn tile  dark :color="themeColor" class="mr-3" @click="getUploadedFileofUser()"><v-icon @click="getUploadedFileofUser()">mdi-gesture-double-tap</v-icon>SUBMIT</v-btn>
              </v-col>
              <v-col cols="1" class="ml-5">
                  <v-btn tile  dark :color="themeColor" class="mr-3" @click="ExportCSV()"><v-icon  >mdi-download</v-icon>EXTRACT</v-btn>
              </v-col>
              <v-spacer/>
              <h1 v-if="activeTab === 0" class="mr-10 mt-3" style="font-family: Poppins-Regular">Uploaded File/s : <b style="color: red">{{uploadedFiles.length}}</b></h1>
              <h1 v-if="activeTab === 1" class="mr-10 mt-3" style="font-family: Poppins-Regular">Not Uploaded File/s : <b style="color: red">{{notUploadedFiles.length}}</b></h1>
              <!-- <h1 v-if="activeTab === 2" class="mr-10 mt-3" style="font-family: Poppins-Regular">Sended File/s : <b style="color: red">{{uploadedFiles.length}}</b></h1> -->
           </v-row>
        </v-toolbar>
        <br/>

        <v-card-text>
          <v-row class="mt-n3">
            <v-col cols="12" md="3">
              <!-- Profile Picture -->
              <center>
                <v-avatar size="150" class="mb-2 mt-1" :style="{'border': `2px solid ${themeColor}` }">
                  <img :src="`http://hrd-adminweb/photos/${userInfoo.EmployeeCode}.jpg`" alt="Profile Picture" />
                </v-avatar>
              </center>
              <!-- Employee Code -->
              <v-text-field
                style="font-family: Poppins-Regular;" 
                :color="themeColor"
                :value="userInfoo.EmployeeCode"
                outlined
                dense
                label="Employee Code"
                readonly
              ></v-text-field>

              <!-- Employee Name -->
              <v-text-field 
                style="font-family: Poppins-Regular;" class="mt-n3"
                :color="themeColor"
                :value="userInfoo.EmployeeName"
                outlined
                dense
                label="Employee Name"
                readonly
              ></v-text-field>

              <!-- IP Address -->
              <v-text-field
                v-model="NewIpAddress"
                style="font-family: Poppins-Regular;" class="mt-n3"
                :color="themeColor"
                outlined
                dense
                label="IP Address"
                :append-icon="readOnly ? 'mdi-pencil' : 'mdi-close'"
                :readonly="readOnly"
                @click:append="editIP"
              ></v-text-field>

              <!-- Department Name -->
              <v-text-field
                v-model="userInfoo.DepartmentName"
                style="font-family: Poppins-Regular;" class="mt-n3"
                :color="themeColor"
                outlined
                dense
                label="Department Name"
                readonly
              ></v-text-field>

              <!-- Section Name -->
              <v-text-field
                v-model="userInfoo.SectionName"
                style="font-family: Poppins-Regular;" class="mt-n3"
                :color="themeColor"
                outlined
                dense
                label="Section Name"
                readonly
              ></v-text-field>

              <!-- Team Name -->
              <v-text-field
                v-model="userInfoo.TeamName"
                style="font-family: Poppins-Regular;" class="mt-n3"
                :color="themeColor"
                outlined
                dense
                label="Team Name"
                readonly
              ></v-text-field>
            </v-col>
            
            <v-col cols="12" md="9">
              <v-tabs v-model="activeTab" grow>
                <v-tab  style="font-family:Bungee-Regular">Uploaded Files</v-tab>
                <v-tab  style="font-family:Bungee-Regular">Not Uploaded Files</v-tab>
                <!-- <v-tab  style="font-family:Poppins-Regular">Deleted Sended Files</v-tab> -->
              </v-tabs>

              <!-- Uploaded Files Tab -->
              <v-card v-if="activeTab === 0" class="tab-card" height="420px" :style="{'border': `3px solid ${themeColor}`,'font-family':'Poppins-Regular' }" >
              <v-simple-table height="400px">
                <tr  v-for="item in uploadedFiles" :key="item.id">
                    <td height="20px" style="font-size:14px" >
                         <v-list-item-content>
                         <v-list-item-title class="file-name" style="font-size:15px">{{ item.data[0].FileName}}</v-list-item-title>
                         <v-list-item-subtitle class="upload-date" style="font-size:13px">Uploaded on: {{ item.data[0].uploadedDate }}</v-list-item-subtitle>
                         </v-list-item-content>
                    </td>
                        <td>
                            <v-icon :color="themeColor"  v-if="item.data[0].ext =='pdf'" @click="viewItem(item)">mdi-eye</v-icon>
                        </td>
                </tr>
              </v-simple-table>
              </v-card>

              <!-- Deleted Files Tab -->
              <v-card v-else-if="activeTab === 1" class="tab-card"  :style="{'border': `3px solid ${themeColor}`,'font-family':'Poppins-Regular' }" height="420">
               <v-simple-table height="400px">
                <tr  v-for="item in notUploadedFiles" :key="item.id">
                    <td height="20px" style="font-size:14px" >
                         <v-list-item-content>
                         <v-list-item-title class="file-name" style="font-size:15px">{{ item.data[0].FileName}} 
                          <v-btn small   v-if="item.data[0].ReuploadedCheck == true"  class="red--text alerts-border"  label>REUPLOADED</v-btn></v-list-item-title>
                         <v-list-item-subtitle class="upload-date" style="font-size:13px">Deleted on: {{ item.data[0].uploadedDate }}

                         </v-list-item-subtitle>
                         </v-list-item-content>
                    </td>
                        <td>
                          
                            <v-icon disabled  @click="viewItem(item)">mdi-eye</v-icon>
                        </td>
                </tr>
              </v-simple-table>
              </v-card>

               <!-- <v-card v-else-if="activeTab === 2" class="tab-card"  :style="{'border': `3px solid ${themeColor}`,'font-family':'Poppins-Regular' }" height="420">
               <v-simple-table height="420px">
                <tr  v-for="item in deletedSendedFiles" :key="item.id">
                    <td height="20px" style="font-size:14px" >
                         <v-list-item-content>
                         <v-list-item-title class="file-name">{{ item.data[0].FileName}}</v-list-item-title>
                         <v-list-item-subtitle class="upload-date">Deleted on: {{ item.data[0].DeletedDate }}</v-list-item-subtitle>
                         </v-list-item-content>
                    </td>
                        <td>
                          
                            <v-icon disabled  @click="viewItem(item)">mdi-eye</v-icon>
                        </td>
                </tr>
              </v-simple-table>
              </v-card> -->
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-dialog>

    <div>
        <v-dialog v-model="dialog" persistent width="1000" transition="scale-transition">
            <v-card>
                <v-toolbar :color="themeColor" dark style="font-family: Poppins-Regular"><h3 style="font-family: Poppins-Regular" class="mt-3 white--text" >{{PreviewTitle}}</h3>
                    <v-spacer/>
                    <!-- <v-icon color="white" class="mr-3" v-clipboard="PreviewPDF">mdi-share-variant</v-icon>
                     -->
                     <v-btn tile v-clipboard="PreviewPDF" class="mr-3"><v-icon color="white" class="mr-3" v-clipboard="PreviewPDF">mdi-share-variant</v-icon> Copy FTP</v-btn>
                    <v-icon @click="ClosePreviewPdf()">mdi-close</v-icon></v-toolbar>
                <v-card-text>
                    <br/>
                     <iframe style="border:solid #334F78;border-radius:0%"  :src="PreviewPDF" width="100%" height="530px" />
                </v-card-text>
            </v-card>
        </v-dialog>
     </div>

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
</template>

<script>
import moment from 'moment';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import axios from 'axios';
export default {
  props: ["EditAccountDialog", "closeEditAccount"],
  data() {
    return {
      loading:false,
      PreviewTitle:false,
      PreviewPDF:false,
      dialog:false,
      readOnly: false,
      NewIpAddress: '',
      IpAddress: '',
      activeTab: 0,
      departmentName: '',
      sectionName: '',
      teamName: '',
      dateOfBirth: '',
      hireDate: '',
      uploadedFiles: [], 
      deletedFiles: [], 
      deletedSendedFiles:[],
      StartDateMenu:false,
      StartDate2:(new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substring(0, 10),
      StartDate:'',
      EndDateMenu:false,
      EndDate2:(new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substring(0, 10),
      EndDate:'',
      notUploadedFiles:[]

    };
  },
  computed: {
    isNewIpAddressSameAsOld() {
      return this.NewIpAddress === this.IpAddress;
    },
  },
  watch: {
    EndDate2 () {
           this.EndDate = this.formatDate1(this.EndDate2)
    },
    StartDate2 () {
           this.StartDate = this.formatDate1(this.StartDate2)
    },

   async EditAccountDialog() {
    await  axios.get(`${this.apiHRDAPPS79}Accountmaster/getEmployeeCode/${this.userInfoo.EmployeeCode}`).then(async(r) => {
        if (r.data) {
          let b =  await axios.get(`http://hrdapps79:9999`)
          let data = r.data.filter(async (rr) => {
            return rr.EmployeeCode === this.userInfoo.EmployeeCode;
          })
          this.resetDatePickers();
          this.NewIpAddress = b.data;
          this.IpAddress = data[0].IpAddress;
          this.userInfoo.IpAddress = b.data
          // Set other values from data here if needed
        }
      });
      this.getUploadedFileofUser(); 
     
      this.activeTab = 0
    },
  },
  methods: {
  ExportCSV(){
    this.$vToastify.prompt({
        body: "You want to Export ?",
        answers: { Yes: true, No: false }
      }).then(value => {
      if (value) {
        if(value == true){
          this.loading = true
          setTimeout(() => {
             const Extracted = this.uploadedFiles.filter((item) => {
                let date = item.data[0].uploadedDate.split(',')[0];
                item.data[0]._id = item._id
                item.data[0]._rev = item._rev

                return date >= this.StartDate2 &&
                  date <= this.EndDate2 
              });
              if(Extracted.length > 0){
                this.exportAsCSV(Extracted)
              }else{
                this.$vToastify.error('No Data Found');
                this.loading = false
              }
        }, 900);
        }
      } 
    })   
          
  },
  exportAsCSV (Extracted){
    if(Extracted.length > 0){
                const startFormatted = moment(this.StartDate2).format("YYYYMMDD"); 
                const endFormatted = moment(this.EndDate2).format("YYYYMMDD");
                const filename = `DataExtracted()-${startFormatted}-${endFormatted}-${this.userInfoo.EmployeeCode}.xlsx`;
                let data = Extracted.filter((r, i, s) => s.indexOf(r) === i);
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
                      // location.reload();
                    this.loading = false;
                    }, 1500);
                  });
      
  }
},
  ClosePreviewPdf(){
             this.dialog = false
  },
  viewItem(item){
            setTimeout(() => {
            this.dialog = true
            this.PreviewPDF = item.data[0].Ftp
            this.PreviewTitle = `${item.data[0].ConstructionCode} ${item.data[0].PlanTitle}` 
          }, 1000);
  },
async updateProfile() {
  this.$vToastify.prompt({
        body: "You want to Update ?",
        answers: { Yes: true, No: false }
      }).then( async value => {
      if (value) {
        if(value == true){
           let forChange = {};
              axios
                .get("http://hrd-adminweb/api/basicinfo/" + this.userInfoo.EmployeeCode, {
                  headers: { "master-api": `db588403f0a1d3b897442a28724166b4` },
                })
                .then( async (res) => {
                  if (res.data) {
                    const updatedInfo = res.data[0];
                    if (JSON.stringify(this.userInfoo) === JSON.stringify(updatedInfo)) {
                      this.$vToastify.error("No changes to update.");
                    } else {
                      this.loading = true
                      Object.assign(this.userInfoo, updatedInfo);
                      forChange = this.userInfoo;
                      let result =  await axios.get(`${this.apiHRDAPPS79}AccountMaster/getEmployeeCode/${this.userInfoo.EmployeeCode}`)
                      let forReplaceData = result.data

                     Object.assign(forReplaceData[0], forChange);
                     
                     this.loading = false
                     console.log(forReplaceData[0]);
                     
                      axios.post(`${this.apiHRDAPPS79}AccountMaster/Update`, forReplaceData[0]).then((res) => {
                        if (res.data) {
                          forReplaceData[0]._id = res.data.id;
                          forReplaceData[0]._rev = res.data.rev;
                          this.$vToastify.success("Successfully updated.");
                          this.$store.commit("STORE_userInfoo",  forReplaceData[0]);
                          this.dialog = false;
                          setTimeout(() => {
                          window.location.reload();
                          }, 2100);
                        }
                      }).catch((error) => {
                        console.error("Error while updating:", error);
                      });
                    }
                  }
                })
                .catch((error) => {
                  console.error("Error while fetching data:", error);
                });
        }
      }
    })   
   
  },
  getUploadedFileofUser() {
    console.log('ey');
    
  this.loading = true;
  axios.get(`${this.apiFSPCAD14}SharedAPI/getUploadedFilebyUser/${this.userInfoo.EmployeeCode}`)
    .then((res) => {
      this.uploadedFiles = res.data.filter((item) => {
        let date = item.data[0].uploadedDate.split(",")[0];
        return date >= this.StartDate2 && date <= this.EndDate2;
      });
      this.uploadedFiles.sort((a, b) => {
        let dateA = new Date(a.data[0].uploadedDate);
        let dateB = new Date(b.data[0].uploadedDate);
        return dateA - dateB;
      });

      // Filter out items where item.data[0].NotUploaded is true
      this.uploadedFiles = this.uploadedFiles.filter((item) => !item.data[0].NotUploaded);

      // this.getnotUploadedFileofUser()
      this.loading = false;
    })
    .catch((error) => {
      console.error("Error fetching uploaded files:", error);
      this.loading = false;
    });
},

async getnotUploadedFileofUser() {
  await axios.get(`${this.apiFSPCAD14}SharedAPI/NotUploadedgetUploadedFilebyUser/${this.userInfoo.EmployeeCode}`)
    .then(res => {
      
      // Parse dates correctly and filter based on date range
      this.notUploadedFiles = res.data.filter(item => {
        const date = new Date(item.data[0].uploadedDate.substring(0,10));
        return date >= new Date(this.StartDate2) && date <= new Date(this.EndDate2);
      });
      
      // Sort the files by upload date
      this.notUploadedFiles.sort((a, b) => {
        const dateA = new Date(a.data[0].uploadedDate);
        const dateB = new Date(b.data[0].uploadedDate);
        return dateA - dateB;
      });

      // Remove duplicates
      const filenameMap = new Map();
      this.notUploadedFiles = this.notUploadedFiles.filter(item => {
        const filename = item.data[0].FileName.toLowerCase();
        if (!filenameMap.has(filename)) {
          filenameMap.set(filename, true);
          return true;
        }
        return false;
      });


      // Compare with uploadedFiles and mark reuploaded files
      this.uploadedFiles.forEach(uploadedFile => {
        const filingCode = uploadedFile.data[0].FilingCode;
        const notUploadedFile = this.notUploadedFiles.find(file => 
          file.data.some(dataObj => dataObj.FilingCode === filingCode)
        );
        if (notUploadedFile) {
          notUploadedFile.data[0].ReuploadedCheck = true;
        }
      });

    });
},


  
  save() {
     if(this.NewIpAddress == this.IpAddress){
                  this.$vToastify.error("No Changes");
            }else if(!this.NewIpAddress){
                  this.$vToastify.error("Please Input IP Address");
            }else{
            axios.get(`${this.apiHRDAPPS79}AccountMaster/GetAllAccounts`).then((res)=>{
            if(res.data){
                let b = res.data.filter((r)=>{
                    return r.EmployeeCode == this.userInfoo.EmployeeCode
                })
               setTimeout(() => {
                 b[0].IpAddress =   this.NewIpAddress
                 axios.post(`${this.apiHRDAPPS79}AccountMaster/Insert`,b[0]).then((ree)=>{
                    b._id = ree.data._id
                    b._rev = ree.data.rev
                })
                  this.$vToastify.success("Updated");
                  this.close('saveed')
               }, 300);
            }
        })
            }
  },
  editIP() {
      this.readOnly = !this.readOnly;
  },
  close(val) {
      this.readOnly = false;
      this.$emit("closeEditAccount", val);
  },
  formatDate1(test) {
            if (!test) return '';
            const [year, month, day] = test.split('-');
            return `${month}/${day}/${year}`;
            //  ${moment().format('HH:mm')}`
  },
  resetDatePickers() {
      this.StartDate2 = (new Date(Date.now() - new Date().getTimezoneOffset() * 60000)).toISOString().substring(0, 10);
      this.EndDate2 = (new Date(Date.now() - new Date().getTimezoneOffset() * 60000)).toISOString().substring(0, 10);
      this.StartDateMenu = false;
      this.EndDateMenu = false;
  },
  },
};
</script>
<style>
/* Add your custom styles for the unique design here */

/* Adjust the height of the v-card inside the tab */
.tab-card {
  padding: 16px;
  margin-top: 16px;
  height: 500px; /* Adjust the height as needed */
}

/* Additional styles for the layout */
.profile-fields {
  margin-bottom: 16px;
}
.file-name {
  font-family: "Poppins-Regular";
  font-weight: bold;
  color: #1D7897;
}

.upload-date {
  font-family: "Poppins-Regular";
  color: #6b6b6b;
}
@media (max-width: 600px) {
  .v-col {
    width: 100% !important;
  }
}

@media (min-width: 601px) and (max-width: 960px) {
  .v-col {
    width: 50% !important;
  }
}

@media (min-width: 961px) {
  .v-col {
    width: 33.33% !important;
  }
}

</style>
