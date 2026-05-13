<template>
  
  <div  v-resize="onResize" style="background-color:#d1e4e9; max-height: 80vh; overflow-y: auto;" >
      <div :style="{'border': `2px solid ${themeColor}` }" class="mt-2 mr-2 ml-2" >
       <v-toolbar  elevation="11" dark :color="themeColor">
        <v-toolbar-title style="font-family:Poppins-Regular;font-weight:bold;font-size:24px">Plan Upload </v-toolbar-title>
        <v-spacer/>
        <v-spacer/>
        <v-btn  :style="{'color': `white`}" outlined @click="openUpload()">
          <v-icon class="mr-1">mdi-file-cabinet</v-icon>
          <b style="font-family: Poppins-Regular">VIEW UPLOADED FILES</b>
        </v-btn>
        </v-toolbar>
      <v-card v-if="Files.length == []" :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3" elevation="11" >
        <v-card-text>
            <v-card>
                <div  >
                    <v-card >
                    <div :class="['dropZone', dragging ? 'dropZone-over' : '']" @dragenter="dragging = true"
                    @dragleave="dragging = false">
                    <div class="dropZone-info" @drag="onChange">
                        <span class="fa fa-cloud-upload dropZone-title"></span>
                        <span class="dropZone-title"  style="font-family:Poppins-Regular;font-weight:bold;font-size:24px" >Drop file or click to upload</span>
                        <div class="dropZone-upload-limit-info">
                        <div><v-icon x-large :color="themeColor">mdi-file-rotate-left</v-icon></div>
                        </div>
                    </div>
                    <input type="file" @change="onChange" multiple accept=".pdf, .!dxf , .xls , .xlsx , .zip">
                    </div>
                    </v-card>
                </div>
             </v-card>
            </v-card-text>
      </v-card>
      <v-card v-if="Files.length != []" :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3" elevation="11" >
        <v-card-text>
            <v-row>
                <v-col >
                    <v-file-input v-model="Files"   multiple prepend-inner-icon="mdi-paperclip"   :prepend-icon="null"  counter show-size  accept=".pdf , .zip"
                      dense  :color="themeColor" class="ml-3" style="font-family: Poppins-Regular;border-radius:0%"   @click:clear="clearFiles()"
                        clearable   outlined max-height="45px">
                        <template v-slot:selection="{ text, index }">
                         <v-chip v-if="Files[index].color == ''" @click.stop="removeFile(index,text)" :color="themeColor" dark  label  small>{{ text }}
                             <v-icon class="ml-2" small @click.stop="removeFile(index,text)">mdi-close</v-icon>
                          </v-chip>
                         <v-chip v-if="Files[index].color == 'red'" @click.stop="removeFile1(index,text)" color="red" dark  label  small>{{ text }}
                             <v-icon class="ml-2" small @click.stop="removeFile1(index,text)">mdi-close</v-icon>
                         </v-chip>
                         <v-chip v-if="Files[index].color == 'blue'" @click.stop="removeFile(index,text)" color="primary" dark  label  small>{{ text }}
                             <v-icon class="ml-2" small @click.stop="removeFile(index,text)">mdi-close</v-icon>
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
            <v-card :style="[{'border': `2px solid ${themeColor}`}]"
            >
              <v-card-text>
                <v-row class="ml-1 mr-1" no-gutters>
                  <v-col xs="12" sm="8" md="8">
                    <v-simple-table height="40vh" id="main-table" class="main-table">
                    <thead>
                      <tr>
                        <th height="30px" class="text-center" width="30%"  style="z-index:2" :style="{ 'border': '1px solid black', 'color': 'white', 'font-size': '19px', 'font-family': 'Poppins-Regular', 'background': themeColor }">Customer Code</th>
                        <th height="30px" class="text-center" width="20%"  style="z-index:2" :style="{ 'border': '1px solid black', 'color': 'white', 'font-size': '19px', 'font-family': 'Poppins-Regular', 'background': themeColor }">Plan Title</th>
                        <th height="30px" class="text-center" width="10px" style="z-index:2" :style="{ 'border': '1px solid black', 'color': 'white', 'font-size': '19px', 'font-family': 'Poppins-Regular', 'background': themeColor }">Status</th>
                        <th height="30px" class="text-center" width="40%"  style="z-index:2" :style="{ 'border': '1px solid black', 'color': 'white', 'font-size': '19px', 'font-family': 'Poppins-Regular', 'background': themeColor }">Remarks</th>
                      </tr> 
                    </thead>
                    <tbody>
                      <tr v-for="(item, i) in Filteredfiles" :key="i" :class="rowClass(item)">
                        <td height="35px" class="text-center" width="30%" :style="{'border': `1px solid ${themeColor}`,'font-family':
                         'Poppins-Regular','border-radius': '0%','background-color': item.isError ? 'rgb(233, 148, 148)' : '' }">
                         <a href="javascript:void(0)" 
                            @click.prevent="viewFile(item)" 
                            class="file-link">
                            {{item.ConstructionCode}}
                          </a>
                        </td>
                        <td height="35px" class="text-center" width="30%" :style="{'border': `1px solid ${themeColor}`,'font-family':
                         'Poppins-Regular', 'border-radius': '0%','background-color': item.isError ? 'rgb(233, 148, 148)' : ''}">
                          <pre>{{item.FilingCode}} ({{item.PlanTitle}})</pre>
                        </td>
                        <td height="35px" class="text-center" width="10px" :style="{'border': `1px solid ${themeColor}`,'font-family':
                         'Poppins-Regular','border-radius': '0%','background-color': item.isError ? 'rgb(233, 148, 148)' : ''}">
                          <v-icon style="z-index:1" v-if="item.FileName.length > 22 &&  item.isError == false" color="blue">mdi-checkbox-marked-circle</v-icon>
                          <v-icon style="z-index:1" v-if="item.FileName.length < 22 &&  item.isError == false"  color="green">mdi-checkbox-marked-circle</v-icon>
                          <v-icon style="z-index:1" v-if="item.FileName.length < 22 &&  item.isError == true" color="red">mdi-close-circle</v-icon>
                        </td>
                        <td height="35px" class="text-center" width="30%" :style="{'border': `1px solid ${themeColor}`,'font-family': 
                        'Poppins-Regular','border-radius': '0%','background-color': item.isError ? 'rgb(233, 148, 148)' : '' }">
                          <v-text-field v-model="item.Remarks" hide-details="auto" class="mb-1" :style="{ 'color': themeColor, 'border': `1px solid ${themeColor}`, 'font-family': 'Poppins-Regular', 'border-radius': '0%' }" :color="themeColor"/>
                        </td>
                      </tr>
                    </tbody>
                  </v-simple-table>
                  </v-col>
                  <v-col xs="12" sm="4" md="4"  v-if="Filteredfiles.length > 0">
                    <v-card style="border:1px solid #334F78;border-radius:0;" flat class="ml-3">
                     <v-toolbar flat :style="{ 'font-family': 'Poppins-Regular','background-color': `${themeColor}` }" class="white--text " dense>Problem Encountered <v-spacer/>
                     {{ProblemCounter.length}} File/s</v-toolbar>
                     <v-card-text>
                      <v-data-table hide-default-footer style="border:1px solid #334F78;border-radius:0;font-family: Poppins-Regular;"   dense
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
        <v-toolbar :style="{'border': `2px solid ${themeColor}`}" class="ml-4 mb-4 mr-4" v-if="Filteredfiles.length > 0">
          <v-container fluid>
            <v-row align="center" justify="space-between">
              <v-col cols="12" sm="10" md="8" lg="6">
                <h2 class="black--text mt-2" style="font-family:Poppins-Regular;font-weight:bold;font-size:24px" v-if="uploadProgressPercentage !== ''">
                  {{`(${this.uploadProgressPercentage} completed)` }}
                </h2>
               
               <div  v-else>
                <v-row>
                  <v-icon color="blue" class="mr-1">mdi-checkbox-marked-circle</v-icon><span style="font-family:Poppins-Regular;font-weight:bold;font-size:14px"> - For File Management Only</span>
                </v-row>
                <v-row  class="mt-1">
                  <v-icon color="green" class="mr-1">mdi-checkbox-marked-circle</v-icon><span style="font-family:Poppins-Regular;font-weight:bold;font-size:14px"> - For Boss System</span>
                </v-row>
               </div>
                
              </v-col>
              <v-spacer></v-spacer>
              <v-col cols="auto">
                <v-btn :color="themeColor" class="white--text mr-2" @click="updateAllremarks()">
                  <v-icon color="white">mdi-update</v-icon>Update All Remarks
                </v-btn>
                <v-btn v-if="userInfoo.DepartmentName != 'Development of Human Resource'" :color="themeColor" class="white--text" @click="UploadFilingFiles()" :disabled="DisabledButton == true">
                  <v-icon color="white">mdi-upload-outline</v-icon>Execute
                </v-btn>
                <v-btn :color="themeColor" class="white--text" v-else disabled>
                  <v-icon color="white">mdi-upload-outline</v-icon>Please Update Info
                </v-btn>
              </v-col>
            </v-row>
          </v-container>
        </v-toolbar>
        
      </v-card>
      
      </div>
      <div v-if="(this.userInfoo.DepartmentName == 'Panel Assembly') && this.isShowUploaded == true" 
        :style="{'border': `2px solid ${themeColor}` }" class="mt-2 mr-2 ml-2" >
          <v-card :style="{'border': `2px solid ${themeColor}`, 'border-radius': '28px' }" class="mt-2 mr-4 ml-4 mb-4" style="" >
            <v-card-text>
              <v-simple-table fixed-header height="70vh">
              <thead>
                <tr>
                  <th class="text-center">No.</th>
                  <th class="text-center">Construction Code</th>
                  <th class="text-center">Uploaded Date</th>
                  <th class="text-center">FMS Status</th>
                  <th class="text-center">Boss Status</th>
                  <th class="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in uploadedFiles" :key="index">
                  <th class="text-center">{{ index + 1 }}</th>
                  <td class="text-center">{{ item.data[0].FileName }}</td>
                  <td class="text-center">{{ item.data[0].uploadedDate }}</td>
                  <td class="text-center">{{ item.data[0].Status }}</td>
                  <td class="text-center" :style="{ color: item.data[0].BossStatus === 'Not Uploaded to File Entry Check' ? 'red' : 'inherit' }">
                    <b v-if="item.data[0].BossStatus === 'Not Uploaded to File Entry Check'">{{ item.data[0].BossStatus }}</b>
                    <span v-else>{{ item.data[0].BossStatus }}</span>
                  </td>
                  <td class="text-center">
                    <v-btn
                      @click="sendItem(item)" 
                      color="primary" 
                      :disabled="item.data[0].BossStatus !== 'Not Uploaded to File Entry Check'"
                    >
                      <v-icon>mdi-send-circle</v-icon>
                    </v-btn>
                  </td>
                </tr>
              </tbody>
            </v-simple-table>
            </v-card-text>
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
        <div  style = '--i : 8; background-color : #0fe0b7' class="rect">
        </div>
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

  <div>
    <v-dialog v-model="dialogSystemLogs" persistent width="550px">
    <v-card>
      <v-toolbar dense :color="themeColor" dark><h3 class="white--text" style="font-family: Poppins-Regular;" >Not Uploaded Found</h3>
      <v-spacer/><v-icon @click="dialogSystemLogs = false">mdi-close</v-icon></v-toolbar>
      <v-card-text>
        <br/>
        <v-card-text>
          <v-data-table hide-default-footer style="border:1px solid #334F78;border-radius:0;font-family: Poppins-Regular;" class="mt-n4"   dense
            :headers="forSystemLogsHeader" :items="forSystemLogs" height="160" fixed-header
              >
          </v-data-table>
        </v-card-text>
      </v-card-text>
      <v-card-actions>
        <v-btn :color="themeColor" class="mr-4 mt-n6" block dark tile @click="ExtractSystemlog()">Extract</v-btn>
      </v-card-actions>
    </v-card>
    </v-dialog>
    
  </div>

  <div>
    <v-dialog v-model="uploadDialog" persistent>
      <v-card :style="{'border': `2px solid ${themeColor}`}">
        <v-toolbar flat>
          <h3 class="mt-2 ml-2"><b>Total Uploaded Files: {{ filteredFiles.length }} files</b></h3>
          <v-spacer/>
          <v-text-field
            v-model="Search"  
            prepend-inner-icon="mdi-magnify"
            label="Search"
            outlined
            dense
            style="width: 200px;"
            class="mt-7 mr-7"
          />
          <v-spacer/>
          <v-icon @click="closeUpload()" style="color: red;" large>mdi-close-circle</v-icon>
        </v-toolbar>
        <v-card-text>
          <v-simple-table fixed-header height="70vh">
            <thead>
              <tr>
                <th class="text-center">No.</th>
                <th class="text-center">Construction Code</th>
                <th class="text-center">Uploaded Date</th>
                <th class="text-center">FMS Status</th>
                <th class="text-center">Boss Status</th>
                <th class="text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              
              <tr v-for="(item, index) in filteredFiles" :key="index">
                <th class="text-center">{{ index + 1 }}</th>
                <td class="text-center">{{ item.data[0].FileName }}</td>
                <td class="text-center">{{ item.data[0].uploadedDate }}</td>
                <td class="text-center">{{ item.data[0].Status }}</td>
                <td class="text-center" :style="{ color: item.data[0].BossStatus === 'Not Uploaded to File Entry Check' ? 'red' : 'inherit' }">
                  <b v-if="item.data[0].BossStatus === 'Not Uploaded to File Entry Check'">{{ item.data[0].BossStatus }}</b>
                  <span v-else>{{ item.data[0].BossStatus }}</span>
                </td>
                <td class="text-center">
                  <v-btn
                    @click="sendItem(item)" 
                    color="primary" 
                    :disabled="item.data[0].BossStatus !== 'Not Uploaded to File Entry Check'"
                  >
                    <v-icon>mdi-send-circle</v-icon>
                  </v-btn>
                </td>
              </tr>
            </tbody>
          </v-simple-table>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>

  <div>
    <v-dialog v-model="viewFileDialog" persistent width="1000" transition="scale-transition">
      <v-card>
        <v-toolbar dark flat dense :color="themeColor">
          <v-toolbar-title>Viewing File: <b>{{ currentViewingFile }}</b></v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="closeViewFileDialog()">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text>
          <iframe
            style="border:solid #334F78; border-radius:0%"
            v-if="viewFileUrl" 
            :src="viewFileUrl" 
            width="100%"
            height="613px"
            frameborder="0">
          </iframe>
          <div v-else class="text-center">
            Loading preview...
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
  </div>
</template>

<script>
import moment from 'moment'
import axios from 'axios'

export default {
  data() {
    return {
      isShowUploaded: false,
      uploadedFiles: [],
      errorFiles: [],
      coloredTable: false,
      uploadProgressPercentage: '',
      uploadedFilesCount: 0,
      forAllRemarks: '',
      Search: '',
      Files: [],
      FilingMaster: [],
      Filteredfiles: [],
      ForFilingUpload: [],
      forDataBase: [],
      ProblemCounter: [],
      ForCouchData: [],
      FilesUploadedHistory: [],
      arrFilingUpload: [],
      forSystemLogs: [],
      dialogSystemLogs: false,
      DisabledButton: false,
      loading: false,
      dialog: false,
      dragging: false,
      uploadDialog: false,
      viewFileDialog: false,
      viewFileUrl: null,
      currentViewingFile: '',
      forSystemLogsHeader: [
        { text: 'Construction Code', value: 'ConstructionCode', class: 'white--text', align: 'center', sortable: false },
        { text: 'File Name', value: 'FileName', class: 'white--text', align: 'center', sortable: false, }
      ],
      ProblemEncountered: [
        { text: 'Name', value: 'name', class: 'black--text', align: 'center', sortable: false },
        { text: 'Actions', value: 'actions', class: 'black--text', align: 'center', sortable: false, width: '4%' }
      ],
      forHeader: [
        { text: 'Construction Code', align: 'center', sortable: false, value: 'ConstructionCode' },
        { text: 'Uploaded Date', align: 'center', sortable: false, value: 'uploadedDate' },
      ]
    }
  },
  mounted() {
    setTimeout(() => {
      if (this.userInfoo.EmployeeCode != undefined) {
        this.getIpAddress()
      }
    }, 1000);
  },

  computed: {
    filteredFiles() {
      return this.uploadedFiles.filter(item => {
        const fileName = item.data[0].FileName.toLowerCase();
        return fileName.includes(this.Search.toLowerCase());
      });
    },
  },

  methods: {
    viewFile(item) {
      const fileObject = this.Files.find(f => f.name === item.FileName);
      if (fileObject) {
        this.currentViewingFile = item.FileName;
        this.viewFileUrl = URL.createObjectURL(fileObject);
        this.viewFileDialog = true;
      } else {
        this.$vToastify.error("File not found");
      }
    },

    closeViewFileDialog() {
      this.viewFileDialog = false;
      if (this.viewFileUrl) {
        URL.revokeObjectURL(this.viewFileUrl);
        this.viewFileUrl = null;
      }
      this.currentViewingFile = '';
    },

    openUpload() {
      this.loading = true;
      this.getUploadedFileofUser().then(() => {
        this.closeUpload()
        this.uploadDialog = true;
      }).catch(error => {
        console.error("Error fetching uploaded files:", error);
        this.closeUpload()
      });
    },

    closeUpload() {
      this.uploadDialog = false;
      this.Search = '';
    },

    async sendItem(item) {
      const shouldUpload = await this.$vToastify.prompt({
        body: "You want to upload this File?",
        answers: { Yes: true, No: false }
      });

      if (shouldUpload) {
        try {
          await axios.post(`${this.apiHRDAPPS79}Downloading/reuploadToBoss`, item).then((res) => {
            if (res.data) {
              this.$vToastify.success("File uploaded successfully")
              this.uploadedFiles.filter((r) => {
                if (r._id == item._id) {
                  r.data[0].BossStatus = 'Uploaded to File Entry Check'
                }
              })
            }
          })
        } catch (error) {
          console.error("Error uploading file:", error);
        }
      }
    },

    async getUploadedFileofUser() {
      this.uploadedFiles = [];
      try {
        const res = await axios.get(`${this.apiHRDAPPS79}SharedAPI/getUploadedFilebyUser/${this.userInfoo.EmployeeCode}`);
        const startDate = moment().format('YYYY-MM-DD');

        const filteredFiles = res.data.filter((item) => {
          item.data[0].Status = 'Uploaded';
          const uploadedMoment = moment(item.data[0].uploadedDate, 'YYYY-MM-DD, h:mm:ss a');
          const date = uploadedMoment.format('YYYY-MM-DD');
          return date === startDate;
        });

        filteredFiles.sort((a, b) => {
          const dateA = moment(a.data[0].uploadedDate, 'YYYY-MM-DD, h:mm:ss a');
          const dateB = moment(b.data[0].uploadedDate, 'YYYY-MM-DD, h:mm:ss a');
          return dateA - dateB;
        });

        this.uploadedFiles = filteredFiles;
        this.loading = false;
        this.isShowUploaded = true;
        return this.uploadedFiles;
      } catch (error) {
        console.error("Error fetching uploaded files:", error);
        this.loading = false;
        this.isShowUploaded = false;
        return [];
      }
    },

    rowClass(item) {
      const isErrorFile = this.errorFiles.some(errorFile => errorFile.FileName === item.FileName);
      if (isErrorFile && !item.coloredTest) {
        item.isError = true;
        item.coloredTest = false;
      } else {
        item.isError = isErrorFile;
      }
      return {
        'is-error': item.isError,
        'is-': item.coloredTest
      };
    },

    onChange(e) {
      this.uploadProgressPercentage = "";
      this.isShowUploaded = false;
      var files = e.target.files || e.dataTransfer.files;
      var modifiedFiles = [];
      for (let i = 0; i < files.length; i++) {
        let file = files[i];
        let modifiedFile = new File([file], file.name.toUpperCase(), { type: file.type });
        modifiedFiles.push(modifiedFile);
      }
      if (!modifiedFiles.length) {
        this.dragging = false;
        return;
      }
      this.createFile(modifiedFiles);
    },

    async createFile(file) {
      this.needToUpload = [];
      this.file = file;
      this.loading = true;
      this.needToUpload = file.filter(r => !r.name.toLowerCase().includes("copy"));

      this.Files = this.needToUpload;
      this.Filteredfiles = [];
      this.ProblemCounter = [];
      this.errorFiles = [];
      let filesProcessed = 0;

      for (const r of this.Files) {
        this.loading = true;
        r.color = '';

        setTimeout(async () => {
          try {
            const res = await axios.get(`${this.apiFSPCAD14}FilingUploading/getConstructionName/${r.name.substring(0, 12)}`);
            if (res.data && res.data.length > 0) {
              const filingCode = this.extractFilingCode(r.name);
              if (filingCode !== '-') {
                const result = await axios.get(`${this.apiFSPCAD14}getSpecificFMSMaster/${filingCode}`);
                if (result.data.length > 0) {
                  const output = r.name.length < 22 ? r.name.substr(12).split(".")[0] : (r.name.split("-")[4]?.split(".")[0] || '-');
                  const cleanedOutput = output.replace(/^-/, '') || '-';
                  const dataItem = res.data[0];
                  
                  // Set Remarks logic
                  const depts = ['Plan Application', 'Frame'];
                  const teams = ['Bearing Wall Application', 'Government Application', 'Site Plan Application', 'Plan Administration', 'Plan Control'];
                  
                  if (depts.includes(this.userInfoo.DepartmentName) || teams.includes(this.userInfoo.TeamName)) {
                    dataItem.Remarks = this.userInfoo.EmployeeName;
                  } else {
                    dataItem.Remarks = ''; 
                  }
                    //
                  dataItem.SORT_NO = result.data[0].SORT_NO;
                  dataItem.FilingCode = result.data[0].ZUMEN_TITLE_ID;
                  dataItem.PlanTitle = result.data[0].ZUMEN_TITLE_NAME;
                  dataItem.FileName = r.name;
                  dataItem.UploadedType = r.name.length < 22 ? 'FilingFiles' : 'FilingFiles(HRD)';
                  dataItem.FilingMark = cleanedOutput;
                  dataItem.bossFileType = result.data[0].BOSS_linkage == 0 ? '-' : r.name.length > 22 ? '-' : r.name.includes('HRD') ? '-' : result.data[0].ZUMEN_TITLE_ID;
                  
                  this.Filteredfiles.push(dataItem);
                  this.Filteredfiles.sort((a, b) => a.FileName.localeCompare(b.FileName));
                  this.Files.sort((a, b) => a.name.localeCompare(b.name));
                } else {
                  this.markFileAsProblem(r);
                  if (!this.ProblemCounter.some(p => p.name === r.name)) {
                    this.ProblemCounter.push({ name: r.name });
                  }
                }
              } else {
                this.markFileAsProblem(r);
                if (!this.ProblemCounter.some(p => p.name === r.name)) {
                  this.ProblemCounter.push({ name: r.name });
                }
              }
            } else {
              console.log('No Available Filename');
            }
            filesProcessed++;
            if (filesProcessed === this.Files.length) {
              this.loading = false;
              if (this.Filteredfiles.length > 0) {
                console.log('files will be processed');
              } else {
                this.$vToastify.error("No Uploaded File/ Check FileName");
                setTimeout(() => {
                  window.location.reload();
                }, 2500);
              }
            }
          } catch (error) {
            this.markFileAsProblem(r);
            if (!this.ProblemCounter.some(p => p.name === r.name)) {
              this.ProblemCounter.push({ name: r.name });
            }
            this.loading = false;
          }
        }, 100);
      }
    },

    extractFilingCode(name) {
      let filingCode = '-';
      if (name.includes('-DE') || name.includes('-F') || name.includes('-SS')) {
        filingCode = '-';
      }
      else if (name.includes('-') && (name.match(/-/g) || []).length === 1 && name.length < 22) {
        filingCode = name.substr(12).split(".")[0];
      } else if (name.includes('-') && name.includes('AD-') && (name.match(/-/g) || []).length === 2 && name.length < 22) {
        filingCode = name.substr(12).split(".")[0];
      } else if (name.includes('-') && name.includes('CY-') && (name.match(/-/g) || []).length === 2 && name.length < 22) {
        filingCode = name.substr(12).split(".")[0];
      } else if (name.includes('-') && (name.match(/-/g) || []).length === 2 && name.length < 22) {
        filingCode = name.split("-")[2].split(".")[0];
      } else if (name.includes('-') && (name.match(/-/g) || []).length === 3 && name.length < 22) {
        filingCode = name.split("-")[3].split(".")[0];
      } else if (name.length > 22) {
        filingCode = name.split("-")[4].split(".")[0];
      }
      return filingCode;
    },

    markFileAsProblem(file) {
      this.Files.forEach(f => {
        if (f.name === file.name) {
          f.color = 'red';
          if (!this.ProblemCounter.some(p => p.name === f.name)) {
             this.ProblemCounter.push({ name: f.name });
          }
        }
      });
    },

    // IMPROVED BATCH UPLOAD WITH ERROR RETENTION
    async UploadFilingFiles() {
      this.coloredTable = false;

      if (this.ProblemCounter.length > 0) {
        this.$vToastify.error("Error Encounter Please Check FileName before Upload");
        return;
      }

      const shouldUpload = await this.$vToastify.prompt({
        body: "You want to Upload these Files?",
        answers: { Yes: true, No: false }
      });

      if (!shouldUpload) return;

      this.loading = true;
      this.uploadedFilesCount = 0;
      this.forSystemLogs = [];
      this.arrFilingUpload = [];

      // Create a copy of the files to iterate over
      const filesQueue = [...this.Filteredfiles];
      const totalFiles = filesQueue.length;

      if (totalFiles === 0) {
        this.loading = false;
        this.$vToastify.error("No files to upload");
        return;
      }

      try {
        for (let i = 0; i < totalFiles; i++) {
          const filing = filesQueue[i];
          
          // 1. Update Progress Text
          this.uploadProgressPercentage = `Uploading ${i + 1} out of ${totalFiles}`;

          // 2. Find the actual file object
          const file = this.Files.find(f => f.name === filing.FileName);
          
          if (!file) {
            console.warn(`File object not found for ${filing.FileName}, skipping.`);
            continue; 
          }

          // 3. Prepare Metadata for single file
          const myData = {
            ConstructionCode: filing.ConstructionCode,
            ConstructionName: filing.ConstructionName,
            FilingCode: filing.FilingCode,
            FileName: filing.FileName,
            PlanTitle: filing.PlanTitle,
            FilingMark: filing.FilingMark,
            Remarks: filing.Remarks,
            SORT_NO: filing.SORT_NO,
            bossFileType: filing.bossFileType,
            // Additional System Fields
            Directory: '',
            UserProcess: this.userInfoo.UsedProductCategory,
            Server: '',
            Ftp: '',
            DownloadFtp: '',
            WasabiFtp: '',
            DeletedFtp: '',
            DeletedBy: this.userInfoo.EmployeeCode,
            DeletedDate: '',
            IsLatest: true,
            EmployeeCode: this.userInfoo.EmployeeCode,
            UploadedBy: this.userInfoo.EmployeeName,
            DownloadedBy: [],
            methods: 'Upload',
            UploadedType: this.getUploadedType(filing.FileName),
            UploadedByDepartment: this.userInfoo.DepartmentName,
            FirstuploadedDate: moment().format('YYYY-MM-DD, h:mm:ss a'),
            directoryTime: moment().format('YYYYMMDD-hhmmss'),
            LastUpdate: '',
            uploadedDate: moment().format('YYYY-MM-DD, h:mm:ss a'),
            uploadedIpAddress: this.userInfoo.IpAddress
          };
          
          const metadataList = [myData];
          this.arrFilingUpload.push(file);

          // 4. Prepare FormData for single file
          const formData = new FormData();
          formData.append('files', file);
          formData.append('metadataList', JSON.stringify(metadataList));

          // 5. Send Request
          try {
            const res = await axios.post(`${this.apiHRDAPPS79}FilingUploading/submitfilingform`, formData);

            // 6. Handle Response (Success)
            if (res.data.success && res.data.success.length > 0) {
              // SPLICE SUCCESSFUL FILE (Remove from table)
              const index = this.Filteredfiles.findIndex(f => f.FileName === filing.FileName);
              if (index !== -1) {
                this.Filteredfiles.splice(index, 1);
              }
              
              // Remove from Files array as well
              const fIndex = this.Files.findIndex(f => f.name === filing.FileName);
              if (fIndex !== -1) {
                this.Files.splice(fIndex, 1);
              }

              this.$vToastify.success(`${filing.FileName} uploaded successfully`);
            } 
            // 7. Handle Response (Fail) - RETAIN IN TABLE AND MARK RED
            else {
              // If backend returns failed list or if success is empty/missing
              const failedItem = res.data.failed && res.data.failed.length > 0 ? res.data.failed[0] : filing;
              this.forSystemLogs.push(failedItem);

              // FIND AND MARK ERROR - DO NOT SPLICE
              const index = this.Filteredfiles.findIndex(f => f.FileName === filing.FileName);
              if (index !== -1) {
                this.Filteredfiles[index].isError = true; // Mark row as red
              }

              // Optionally add to errorFiles list for consistency with rowClass
              if(!this.errorFiles.some(ef => ef.FileName === filing.FileName)){
                  this.errorFiles.push(filing);
              }

              // Do not remove from Files array to keep file in input if needed, 
              // or remove it from Files to clear input but keep in table. 
              // Based on request "Retain in table", we keep Filteredfiles entry.
            }

          } catch (err) {
            console.error("Error uploading single file:", err);
            this.forSystemLogs.push(filing);
            
            // MARK ERROR - DO NOT SPLICE
            const index = this.Filteredfiles.findIndex(f => f.FileName === filing.FileName);
            if (index !== -1) {
                this.Filteredfiles[index].isError = true; // Mark row as red
            }

            // Optionally add to errorFiles list
            if(!this.errorFiles.some(ef => ef.FileName === filing.FileName)){
                this.errorFiles.push(filing);
            }
          }
        }

        // Show error dialog if any files failed during the loop
        if (this.forSystemLogs.length > 0) {
          this.dialogSystemLogs = true;
          this.$vToastify.warning(`${this.forSystemLogs.length} Files failed to upload.`);
        }

        if (this.userInfoo.DepartmentName === 'Panel Assembly') {
            await this.getUploadedFileofUser();
        }

      } catch (error) {
        console.error("Loop Error:", error);
        this.$vToastify.error("An unexpected error occurred during the upload process.");
      } finally {
        this.loading = false;
        this.uploadProgressPercentage = "";
        this.clearFormData();
      }
    },

    getUploadedType(fileName) {
      if (fileName.includes('-') && (fileName.match(/-/g) || []).length === 2 && fileName.length < 22) {
        return 'HousePlanSending';
      } else if (fileName.length < 22) {
        return 'FilingFiles';
      } else {
        return 'FilingFiles(HRD)';
      }
    },

    applyAllremarks() {
      this.Filteredfiles.filter(r => {
        r.Remarks = this.forAllRemarks
      })
      this.dialog = false
      this.forAllRemarks = ''
    },
    closeupdateAllremarks() {
      this.dialog = false
    },
    updateAllremarks() {
      this.dialog = true
    },
    
    async ExtractSystemlog(forSystemLogs) {
      if (!forSystemLogs) {
        forSystemLogs = this.forSystemLogs
        const filename = `Data not uploaded`;
        let csvData = forSystemLogs.map(extractdata => {
          return [
            extractdata.ConstructionCode,
            extractdata.FileName,
          ].join(",");
        });
        let csvContent = [
          "ConstructionCode,FileName",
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
        this.dialogSystemLogs = false
        setTimeout(() => {
        }, 1500);
      }
    },

    clearFormData() {
      if (this.Filteredfiles.length === 0) {
        this.Files = [];
      }
      this.ProblemCounter = [];
      this.DisabledButton = false;
    },

    clearFiles() {
      this.Files = []
      this.Filteredfiles = []
      this.ProblemCounter = []
      this.loading = false
      this.errorFiles = []
    },

    removeProblemEncountered(index) {
      if (index > -1 && index < this.ProblemCounter.length) {
        this.ProblemCounter.splice(index, 1);
      }
    },

    removeFile(i, val) {
      let filename = val.match(/(.+?)(?=\s\()/)[0];
      console.log(filename)
      this.Files.splice(i, 1);
      this.Filteredfiles.splice(i, 1);
    },

    removeFile1(i, val) {
      let filename = val.split(' ')[0];
      this.ProblemCounter = this.ProblemCounter.filter((r) => r.name !== filename);
      this.Files.splice(i, 1);
    },

    getIpAddress() {
      axios.get(`http://fspcad14:9999`).then((resuu) => {
        this.userInfoo.IpAddress = resuu.data
      })
    },
  },
}
</script>

<style >
.mdi-paperclip::before {
    content: "\F03E2";
    color:#1D7897 !important;
}

.table-scroll thead th{
  background: #333;
  color: #fff;
  position: -webkit-sticky;
  position: sticky;
  top: 0;
}

.table-scroll table{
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



@keyframes scale {
    from { 
        transform : scale(0) rotate(calc(var(--i) * 35deg));
    }to {
        transform: scale(1) rotate(calc(var(--i) * 35deg));;
    }
} 
.red-background {
  background-color: rgb(228, 100, 100);
}
.is-error {
  background-color: rgb(233, 148, 148); /* Style for error rows */
}

.is-colored {
  background-color: yellow; /* Style for colored rows */
}
</style>