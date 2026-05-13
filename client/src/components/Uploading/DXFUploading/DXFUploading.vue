<template>
  <div  v-resize="onResize" >
      <div :style="{'border': `2px solid ${themeColor}` }" class="mt-2 mr-2 ml-2" >
        <v-toolbar  elevation="11" dark :color="themeColor">
        <v-toolbar-title style="font-family:Poppins-Regular;font-weight:bold;font-size:24px">DXF Upload </v-toolbar-title>
        </v-toolbar>

      <v-card :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3" elevation="11" >
        <v-card-text>
            <v-row>
                <v-col >
                    <v-file-input v-model="Files"  label="File input" multiple prepend-inner-icon="mdi-paperclip"   :prepend-icon="null"  counter show-size  accept=".dxf,.zip"
                      dense  :color="themeColor" class="ml-3" style="font-family: Poppins-Regular;border-radius:0%" @change="onFileChange()"  @click:clear="clearFiles()"
                        clearable   outlined max-height="45px">
                        <template v-slot:selection="{ text, index }">
                         <v-chip v-if="Files[index].color == ''" @click.stop="removeFile(index)" :color="themeColor" dark  label  small>{{ text }}
                             <v-icon class="ml-2" small @click.stop="removeFile(index)">mdi-close</v-icon>
                          </v-chip>
                         <v-chip v-if="Files[index].color == 'red'" @click.stop="removeFile1(index)" color="red" dark  label  small>{{ text }}
                             <v-icon class="ml-2" small @click.stop="removeFile1(index)">mdi-close</v-icon>
                         </v-chip>
                        </template>
                    </v-file-input>
                </v-col>
            </v-row>
        </v-card-text>
      </v-card>

      <v-card :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3" elevation="11" >
        <v-card-text>
          <div class="table-scroll" v-if="Filteredfiles.length > 0">
            <v-card :style="[{'border': `2px solid ${themeColor}`}]">
              <v-card-text>
                <v-row class="ml-1 mr-1" no-gutters>
                  <v-col xs="12" sm="8" md="8">
                    <v-simple-table height="40vh" id="main-table" class="main-table" >
                      <thead>
                        <tr>
                            <th height="30px" class="text-center "  width="30%" :style="{ 'border': '1px solid black','color': 'white','font-size':  '19px','font-family': 'Poppins-Regular','background': `${themeColor}` }" >Customer Code
                            </th>
                            <th height="30px" class="text-center "  width="20%" :style="{ 'border': '1px solid black','color': 'white','font-size':  '19px','font-family': 'Poppins-Regular','background': `${themeColor}` }" >Plan Title
                            </th>
                            <th height="30px" class="text-center "  width="40%"  :style="{ 'z-index': '4','border': '1px solid black','color': 'white','font-size':  '19px','font-family': 'Poppins-Regular','background': `${themeColor} ` }" >Remarks
                            </th>
                          </tr>
                      </thead>
                       <tbody v-for="(item, i) in Filteredfiles" :key="i">
                           <tr>
                            <td  height="35px" class="text-center "  width="30%" :style="{ 'border': `1px solid ${themeColor}`,'font-family': 'Poppins-Regular','border-radius': '0%' }">
                                {{item.ConstructionCode}} -  {{item.ConstructionName}} {{(item.FilingMark.substr(8,9))}}
                            </td>
                            <td  height="35px" class="text-center "  width="30%" :style="{ 'border': `1px solid ${themeColor}`,'font-family': 'Poppins-Regular','border-radius': '0%' }">
                                <pre> {{item.FilingCode}} ({{item.PlanTitle }})</pre>
                            </td>
                            <td  height="35px" class="text-center "  width="30%" :style="{ 'border': `1px solid ${themeColor}`,'font-family': 'Poppins-Regular','border-radius': '0%' }">
                                 <v-text-field v-model="item.Remarks" hide-details="auto" class="mb-1"  :style="{ 'border': `1px solid ${themeColor}`,'font-family': 'Poppins-Regular','border-radius': '0%' }"
                                 :color="themeColor"/>
                            </td>
                          </tr>
                        </tbody>
                    </v-simple-table>
                  </v-col>
                  <v-col xs="12" sm="4" md="4"  v-if="Filteredfiles.length > 0">
                    <v-card style="border:1px solid #334F78;border-radius:0;" flat class="ml-3">
                     <v-toolbar flat :style="{ 'font-family': 'Poppins-Regular','background-color': `${themeColor}` }" class="white--text mr-2" dense>Problem Encountered <v-spacer/>
                     {{ProblemCounter.length}} File/s</v-toolbar>
                     <v-card-text>
                      <v-data-table hide-default-footer style="border:1px solid #334F78;border-radius:0;font-family: Poppins-Regular;" class="mr-2"  dense
                         :headers="ProblemEncountered" :items="ProblemCounter" height="160"
                          hide-default-header	>
                        <template v-slot:[`item.actions`]="{}">
                         <v-tooltip bottom>
                            <template v-slot:activator="{ on, attrs }">
                           <v-icon color="error" v-bind="attrs" v-on="on"  >mdi-close</v-icon>
                          </template>
                         <span>Doesnt meet the requirements</span>
                        </v-tooltip>
                       </template>
                      </v-data-table>
                     </v-card-text>
                    </v-card>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </div>
          <div v-else>
              <center><h1 class="mt-5" style="font-family: Poppins-Regular">NO FILE INSERTED 
              <v-icon x-large color="black">mdi-eye-off</v-icon></h1></center>
          </div>
        </v-card-text>
        <v-toolbar  :style="{'border': `2px solid ${themeColor}` }" class="ml-4 mb-4 mr-4" v-if="Filteredfiles.length > 0" >
            <v-spacer/>
              <v-btn :color="themeColor" class="white--text mr-2" @click="updateAllremarks()"><v-icon color="white" >mdi-update</v-icon>Update All Remarks</v-btn>
              <v-btn :color="themeColor" class="white--text" @click="UploadFilingFiles()"  :disabled="DisabledButton == true"><v-icon color="white"
              >mdi-upload-outline</v-icon>Execute</v-btn>
        </v-toolbar>
      </v-card>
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

  <div>
      <v-dialog v-model="dialog" persistent width="550px">
      <v-card>
        <v-toolbar dense :color="themeColor" dark><h3 class="white--text" style="font-family: Poppins-Regular;" >Update All Remarks</h3>
        <v-spacer/><v-icon @click="closeupdateAllremarks()">mdi-close</v-icon></v-toolbar>
        <v-card-text>
          <br/>
          <v-textarea outlined dense height="350" v-model="forAllRemarks" :color="themeColor"/>
        </v-card-text>
        <v-card-actions>
         <v-spacer/> <v-btn :color="themeColor" class="mr-4 mt-n10" dark tile @click="applyAllremarks()">Apply</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>

  </div>
</template>

<script>
// import { io } from "socket.io-client";
// const socket = io("ws://10.168.72.116:9829");
import moment from 'moment'
import axios from 'axios'
export default {
  data() {
    return {
       Files: [],
       FilingMaster:[],
       Filteredfiles:[],
       ForFilingUpload:[],
       forDataBase:[],
       ProblemCounter:[],
       ForCouchData:[],
       FilesUploadedHistory:[],
       DisabledButton:false,
       loading:false,
       ProblemEncountered:[
       { text: 'Name', value: 'name',class:'black--text',align:'center',sortable:false},
       { text: 'Actions', value: 'actions',class:'black--text',align:'center',sortable:false,width:'4%'}
       ],
       dialog:false,
       forAllRemarks:'',
       arrFilingUpload:[]
      
    }
  },
  mounted () {
      //!additional - fritz 05/22/2024
    // this.$store.commit("STORE_ONLINEUSERS", this.$store.state.userInfoo);
    setTimeout(() => {
      if (this.userInfoo.EmployeeCode != undefined) {
            this.getIpAddress() 
      } 
    }, 1000);
  },
  methods: {
  //!==== UPLOADING FUNCTION FOR WASABI
  //^==== UPLOADING FUNCTION FOR WASABI
    async  uploadFilesWasabi() {
          const formData = new FormData();
          let path = ''
          for(let file of this.arrFilingUpload){
            path = file.UploadedType
            let filename = `${file.UploadedType}/${file.FilingCode}/${file.ConstructionCode}/${file.DirectoryTime}/${file.name}`
            filename = btoa(encodeURI(filename))
            formData.append("files", file,filename);}
            formData.append("path", path);
            const config = {
            headers: {"content-type": "multipart/form-data",},
          }
          await axios.post("http://sys-com_svr:7011/FilingFileManagement/upload_wasabi", formData, config);
    },
  //!==== APPLYING REMARKS FOR EACH FILE
  //^==== APPLYING REMARKS FOR EACH FILE
    applyAllremarks(){
      this.Filteredfiles.filter(r =>{
        r.Remarks = this.forAllRemarks
      })
      this.dialog = false
      this.forAllRemarks = ''
    },
  //!==== CLOSE DIALOG FOR ALL FILE REMARKS
  //^==== CLOSE DIALOG FOR ALL FILE REMARKS
    closeupdateAllremarks(){
    this.dialog = false
    },
  //!==== OPEN DIALOG FOR ALL FILE REMARKS
  //^==== OPEN DIALOG FOR ALL FILE REMARKS
    updateAllremarks(){
    this.dialog = true
    },
  //!==== UPLOADING FUNCTION OF FILING - FILE MANAGEMENT
  //^==== UPLOADING FUNCTION OF FILING - FILE MANAGEMENT
  //*==== IMPORTANT
    async UploadFilingFiles() {
        
        //!1ST STEP TO EMPTY THE ARRAY
        this.disabledbtn = true;
        this.arrFilingUpload = [];

        //!2ND STEP TO CONDITION FOR UPLOADING
        const shouldUpload = await this.$vToastify.prompt({
            body: "You want to Upload these Files?",
            answers: { Yes: true, No: false }
        });

        //!3RD STEP IF YES IT WILL CONTINUE THIS CONDITION
        if (shouldUpload) {
          this.loading = true
            const config = {
                headers: { "content-type": "multipart/form-data", dataType: 'json' },
            };
        //!4TH STEP FIRST PROCESS WILL PROVIDE THE NEEDED DATA TO SEND AT BACKEND
            const firstProcess = async () => {
                const DirectoryTime = moment().format('YYYYMMDD-hhmm');
                this.Filteredfiles.forEach(filing => {
                    this.Files.forEach(file => {
                        if (file.name === filing.FileName) {
                         file.DirectoryTime = DirectoryTime
                        file.ConstructionCode  = filing.ConstructionCode
                        file.ConstructionName = filing.ConstructionName
                        file.FilingCode = filing.FilingCode
                        file.FileName = filing.FileName
                        file.PlanTitle = filing.PlanTitle
                        file.FilingMark = filing.FilingMark
                        file.Remarks = filing.Remarks
                        file.SORT_NO = filing.SORT_NO
                        file.UploadedType = filing.UploadedType
                        this.arrFilingUpload.push(file)
                        }
                    });
                });
                return this.arrFilingUpload;
            };
        //!5TH STEP TO ASSIGN ALL RECORD PER PDF/DXF/ZIP FOR EACH RECORD
                const secondProcess = async (value) => {
                    const arr = [];
                    for (const rr of value) {
                        const myData = {
                                 ConstructionCode:rr.ConstructionCode,
                                ConstructionName:rr.ConstructionName,
                                FileName:rr.FileName,
                                FilingCode:rr.FilingCode,
                                BossCode:'',
                                Directory: '',
                                FilingMark:rr.FilingMark,
                                UserProcess:this.userInfoo.UsedProductCategory,
                                PlanTitle:rr.PlanTitle,
                                SORT_NO:rr.SORT_NO,
                                Server:'',
                                Ftp:'',
                                DownloadFtp:'',
                                WasabiFtp:'filemanagementsystem/files/',
                                DeletedFtp:'',
                                DeletedBy:this.userInfoo.EmployeeCode,
                                DeletedDate:'',
                                Remarks:rr.Remarks,
                                IsLatest : true,
                                EmployeeCode :this.userInfoo.EmployeeCode,
                                UploadedBy: this.userInfoo.EmployeeName,
                                DownloadedBy:[],
                                methods:'Upload',
                                UploadedByDepartment:this.userInfoo.DepartmentName,
                                FirstuploadedDate:moment().format('YYYY-MM-DD, h:mm:ss a'),
                                directoryTime:moment().format('YYYYMMDD-hhmm'),
                                LastUpdate:'',
                                UploadedType : rr.UploadedType,
                                uploadedDate: moment().format('YYYY-MM-DD, h:mm:ss a'),
                                HrdID:'',
                                bossFileType:rr.FilingCode,
                                uploadedIpAddress:this.userInfoo.IpAddress

                        };
        //!6TH STEP TO MAKE THE DATA OBJECT AS JSON
                        const formData = new FormData();
                        formData.append('myData', JSON.stringify(myData));
                        formData.append("files", rr);
        //!7TH STEP TO UPLOAD THE FILE AND SAVE RECORD TO BACKEND
                       try {
                            const res = await axios.post(`${this.apiHRDAPPS79}DXFUploading/submitfilingform`, formData, config);
                            if (res.data.length > 0) {
        //^IF THE NETWORK CONDITION WAS GOOD IT WILL GOOD  UPLOAD
                                await arr.push(res.data[0]);
                                this.Filteredfiles = this.Filteredfiles.filter(filing => filing.FileName !== myData.FileName);
                                await this.thirdProcess(res.data);
                                this.$vToastify.success("File uploaded successfully ");
                            } 
        //^IF THE NETWORK CONDITION WAS ERROR IT WILL NOT UPLOAD
                            else {
                                throw new Error("Empty response received.");
                            }
          } catch (error) {
                            if (process.env.NODE_ENV === 'development') {
                                console.error("Error occurred:", error);
                      }
                      this.$vToastify.warning("An error occurred during file upload. Please Reupload.");
                  }
          }
              this.loading = false;
                    return arr;
              };
                  try {
                    const value1 = await firstProcess();
                    this.ForFilingUpload = value1;
                    const value2 = await secondProcess(this.ForFilingUpload);

                    while (value2.length < this.ForFilingUpload.length) {
                          await new Promise(resolve => setTimeout(resolve, 200)); 
                    }
                  } catch (error) {
                      console.error("An error occurred:", error);
                      this.$vToastify.error("An error occurred while uploading files.");
                      this.loading = false; 
                  }
                  this.disabledbtn = false;
        } else {
            this.disabledbtn = false;
        }
    },
    async thirdProcess(value) {
          try {
            this.ForCouchData = value;
            this.clearFormData();
            for (const rec of this.ForCouchData) {
              await this.sendDataToApi({ data: [rec] });
            }
          } catch (error) {
            // Handle error if needed
          }
    },
  //!==== FOR CLEAR TEXT-FIELD AND OTHER
  //^==== FOR CLEAR TEXT-FIELD AND OTHER
      clearFormData() {
      if (this.Filteredfiles.length === 0) {
          this.Files = [];
      }
      this.ProblemCounter = [];
      this.DisabledButton = false;
  },
    clearFiles(){
        this.Files = []
        this.Filteredfiles = []
        this.ProblemCounter = []
        this.loading = false
    },
    removeFile(i){
        this.Files.splice(i,1)
        this.Filteredfiles.splice(i,1)
    },
    removeFile1(i){
        this.Files.splice(i,1)
    },
  //!==== CHECKING FUNCTION IF THE RECORD IS EXISTING
  //^==== CHECKING FUNCTION IF THE RECORD IS EXISTING
    findExistingRecord(rec) {
            return this.FilesUploadedHistory.find(r =>
                r.data.some(item => item.ConstructionCode === rec.ConstructionCode && item.FileName === rec.FileName)
            );
    },
  //!==== SAVING FUNCTION TO COUCH DB
  //^==== SAVING FUNCTION TO COUCH DB
  //*==== IMPORTANT
    async sendDataToApi(data) {
            try {
                await axios.post(`${this.apiHRDAPPS79}FilingUploading/Insert`, data);
            } catch (error) {
                // Handle error if needed
            }
    },
  //!==== THIS IS ON CHANGE FOR READING EACH FILE TO LOAD IN TABLE
  //^==== THIS IS ON CHANGE FOR READING EACH FILE TO LOAD IN TABLE
  //*==== IMPORTANT
    onFileChange(){
        this.Filteredfiles = [];
        this.ProblemCounter = []
        this.Files.filter(r=>{
          r.color = ''
          this.loading = true
             setTimeout(() => {
             axios.get(`${this.apiHRDAPPS79}FilingUploading/getConstructionName/${r.name.substring(0,12)}`).then((res)=>{
                if(res.data){
                    axios.get(`${this.apiHRDAPPS79}Sending/getMasterMaintenance`).then((resu)=>{
                    if(resu.data){
                        this.FilingMaster = resu.data
                        let b = ''

                        //!!FOR PLAN  APPLICATION
                        //!*FOR PLAN  APPLICATION
                        if(this.userInfoo.DepartmentName =='Plan Application'){
                          b  = this.FilingMaster.filter(r1=>{
                          // console.log(r.name.split("-")[3].split(".")[0].substring(2,4));
                            return (
                              r1.HousePlanTypeAbbreviation == r.name.split("-")[3].split(".")[0].substring(2,4)
                            ) 
                         })
                        if(b.length > 0 ){
                            res.data[0].Remarks = this.userInfoo.DepartmentName == 'Plan Application' ? this.userInfoo.EmployeeName + ''
                            :this.userInfoo.DepartmentName != 'Plan Application' ? '' : ''
                            res.data[0].SORT_NO = ''
                            res.data[0].FilingCode = b[0].Boss_Code
                            res.data[0].PlanTitle = b[0].Boss_Name
                            res.data[0].FileName = r.name
                            res.data[0].UploadedType = 'DXFFiles'
                            res.data[0].FilingMark = 'L'
                            // res.data[0].FilingMark = r.name.substr(12).split(".")[0]

                            
                            this.Filteredfiles.push(res.data[0])
                            this.Filteredfiles.sort((a, b) => (a.FileName > b.FileName ? 1 : -1));
                            this.Files.sort((a, b) => (a.name > b.name ? 1 : -1));
                            }else{
                            this.ProblemCounter.push({name:r.name})
                            this.Files.filter((r)=>{
                                  this.ProblemCounter.forEach((r1)=>{
                                    if(r.name == r1.name){
                                      r.color = 'red'
                                    }
                                    return r
                                })
                            })
                          }
                        }
                        //!!FOR PLAN  FOUNDATION
                        //!*FOR PLAN  FOUNDATION
                        else {
                          b = this.FilingMaster.filter(r1 => {
                                console.log(r.name.split("-")[2].split(".")[0]); // This line logs a value from the 'r' object

                                return (
                                    r1.HousePlanTypeAbbreviation ==  r.name.split("-")[3].split(".")[0].substring(2, 4) 
                                );
                            });
                         if(b.length > 0 ){
                            res.data[0].Remarks = this.userInfoo.DepartmentName == 'Plan Application' ? this.userInfoo.EmployeeName + ''
                            :this.userInfoo.DepartmentName != 'Plan Application' ? '' : ''
                            res.data[0].SORT_NO = ''
                            res.data[0].FilingCode = b[0].Boss_Code
                            res.data[0].PlanTitle = b[0].Boss_Name
                            res.data[0].FileName = r.name
                            res.data[0].UploadedType = 'DXFFiles'
                            res.data[0].FilingMark = 'L'
                            // res.data[0].FilingMark = r.name.substr(12).split(".")[0]

                            
                            this.Filteredfiles.push(res.data[0])
                            this.Filteredfiles.sort((a, b) => (a.FileName > b.FileName ? 1 : -1));
                            this.Files.sort((a, b) => (a.name > b.name ? 1 : -1));
                            }else{
                            this.ProblemCounter.push({name:r.name})
                            this.Files.filter((r)=>{
                                  this.ProblemCounter.forEach((r1)=>{
                                    if(r.name == r1.name){
                                      r.color = 'red'
                                    }
                                    return r
                                })
                            })
                          }
                        }

                        
                    }
                   })   
                }  
            })
            this.loading = false
            }, 2500);
            
            
        })
    },
  //!==== GETTING HISTORY UPLOADED FROM COUCHDB
  //^==== GETTING HISTORY UPLOADED FROM COUCHDB
  //*==== IMPORTANT
    getFilesHistory(){
    axios.get(`${this.apiHRDAPPS79}FilingUploading/GetAllFilingFiles`).then((res)=>{
      if(res.data){
       res.data.filter(rec=>{   
        this.FilesUploadedHistory.push(rec) 
      })
      this.FilesUploadedHistory = this.FilesUploadedHistory.flat()
      }
    })
    },
  //!==== GETTING IP ADDRESS TO SAVE USERINFO FOR SOCKET IO
  //^==== GETTING IP ADDRESS TO SAVE USERINFO FOR SOCKET IO
    getIpAddress(){
       axios.get(`http://hrdapps79:9999`).then((resuu)=>{
         this.userInfoo.IpAddress = resuu.data
        //  socket.emit("loggedIn",  this.userInfoo);
        //  this.$store.commit("STORE_ONLINEUSERS", this.userInfoo);
       })
    },
  },

}
</script>

<style>
.mdi-paperclip::before {
    content: "\F03E2";
    color:#1D7897 !important;
}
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
</style>