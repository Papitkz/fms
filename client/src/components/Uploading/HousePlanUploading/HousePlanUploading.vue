<template>
    <div v-resize="onResize">
      <div :style="{'border': `2px solid ${themeColor}` }" class="mt-2 mr-2 ml-2">
          <v-toolbar  elevation="11" dark :color="themeColor">
              <v-toolbar-title style="font-family:Poppins-Regular;font-weight:bold;font-size:24px">House Plan Upload</v-toolbar-title>
          </v-toolbar>
          <!-- ONCE NA MERONG NILAGAY NA FILE ETO ANG LALABAS -->
  
          <v-card v-if="Files.length != []" :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3" elevation="11">
              <v-card-text>
                  <v-card flat>
                      <v-row>
                          <v-col>
                              <v-file-input  @click:clear="clearFiles()" multiple prepend-inner-icon="mdi-paperclip" :prepend-icon="null"  counter show-size
                              dense :color="themeColor" class="ml-3" style="font-family: Poppins-Regular;border-radius:0%"   
                              clearable outlined max-height="45px"
                              v-model="Files">
                                  <template v-slot:selection="{ text, index}">
                                      <v-chip @click.stop="removeFile(index,text)" v-if="Files[index].color == ''" :color="themeColor" dark  label  small>{{ text }}
                                          <v-icon @click.stop="removeFile(index,text)" class="ml-2" small>mdi-close</v-icon>
                                      </v-chip>
                                      <v-chip @click.stop="removeFile1(index,text)" v-if="Files[index].color == 'red'" color="red" dark  label  small>{{ text }}
                                              <v-icon @click.stop="removeFile1(index,text)" class="ml-2" small >mdi-close</v-icon>
                                          </v-chip>
                                  </template>
                              </v-file-input>
                          </v-col>
                      </v-row>
                  </v-card>
              </v-card-text>
          </v-card>
  
          <!-- ONCE WALA PANG NILAGAY NA FILE ETO ANG LALABAS -->
          <v-card v-if="Files.length == []" :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3" elevation="11">
              <v-card-text>
                  <div id="app">
                      <div>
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
                          <input @change="onChange" type="file" multiple accept=".pdf, .!dxf , .xls , xlsx , zip">
                          </div>
                          </v-card>
                      </div>
                  </div>
              </v-card-text>
          </v-card>
  
          <!-- ONCE NA MERONG PDF NA PINAPROCESS -->
          <v-card  v-if="Filteredfiles.length > 0" :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3" elevation="11" >
              <v-card-text>
                  <div class="table-scroll">
                      <v-card :style="[{'border': `2px solid ${themeColor}`}]" >
                          <v-card-text>
                              <v-row class="ml-1 mr-1" no-gutters>
                                  <v-col xs="12" sm="8" md="8">
                                      <v-simple-table height="40vh" id="main-table" class="main-table">
                                          <thead>
                                          <tr>
                                              <th height="30px" class="text-center" width="30%" :style="{ 'border': '1px solid black', 'color': 'white', 'font-size': '19px', 'font-family': 'Poppins-Regular', 'background': themeColor }">Customer Code</th>
                                              <th height="30px" class="text-center" width="20%" :style="{ 'border': '1px solid black', 'color': 'white', 'font-size': '19px', 'font-family': 'Poppins-Regular', 'background': themeColor }">Plan Title</th>
                                              <th height="30px" class="text-center" width="10px" :style="{ 'z-index': '4', 'border': '1px solid black', 'color': 'white', 'font-size': '19px', 'font-family': 'Poppins-Regular', 'background': themeColor }">Status</th>
                                              <th height="30px" class="text-center" width="40%" :style="{ 'z-index': '4', 'border': '1px solid black', 'color': 'white', 'font-size': '19px', 'font-family': 'Poppins-Regular', 'background': themeColor }">Remarks</th>
                                          </tr>
                                          </thead>
                                          <tbody>
                                          <tr v-for="(item,index) in Filteredfiles" :key="index">
                                              <td height="35px" class="text-center" width="30%" :style="{'border': `1px solid ${themeColor}`,'font-family':
                                              'Poppins-Regular','border-radius': '0%',}" >
                                                  {{item.ConstructionCode}}
                                              </td>
                                              <td height="35px" class="text-center" width="30%" :style="{'border': `1px solid ${themeColor}`,'font-family':
                                              'Poppins-Regular','border-radius': '0%',}">
                                                  <pre>{{item.FilingCode}} ({{item.PlanTitle}})</pre>
                                              </td>
                                              <td height="35px" class="text-center" width="10px" :style="{'border': `1px solid ${themeColor}`,'font-family':
                                              'Poppins-Regular','border-radius': '0%',}">
                                              <v-icon  color="green">mdi-checkbox-marked-circle</v-icon>
                                              </td>
                                              <td height="35px" class="text-center" width="10px" :style="{'border': `1px solid ${themeColor}`,'font-family':
                                              'Poppins-Regular','border-radius': '0%',}">
                                              <v-text-field hide-details="auto" class="mb-1" :style="{ 'color': themeColor, 'border': `1px solid ${themeColor}`, 'font-family': 'Poppins-Regular', 'border-radius': '0%' }" :color="themeColor"/>
                                              </td>
                                          </tr>
                                          </tbody>
                                      </v-simple-table>
                                  </v-col>
                                  <v-col xs="12" sm="4" md="4">
                                      <v-card style="border:1px solid #334F78;border-radius:0;" flat class="ml-3">
                                      <v-toolbar flat :style="{ 'font-family': 'Poppins-Regular','background-color': `${themeColor}` }" class="white--text " dense>Problem Encountered <v-spacer/>
                                       File/s</v-toolbar>
                                      <v-card-text>
                                      <v-data-table hide-default-footer style="border:1px solid #334F78;border-radius:0;font-family: Poppins-Regular;"   dense
                                           height="160"
                                          hide-default-header :headers="ProblemEncountered" :items="ProblemCounter">
                                          <!-- <template>
                                          <v-tooltip bottom>
                                              <template v-slot:activator="{ on, attrs }">
                                          <v-icon color="error" v-bind="attrs" v-on="on"  >mdi-close</v-icon>
                                          </template>
                                          <span>Doesnt meet the requirements</span>
                                          </v-tooltip>
                                      </template> -->
                                      </v-data-table>
                                      </v-card-text>
                                      </v-card>
                                  </v-col>
                              </v-row>
                          </v-card-text>
                      </v-card>
                  </div>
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
  
  
  
    </div>
  </template>
  
  <script>
  import axios from 'axios'
  export default {
      data() {
          return {
              Files: [],
              dragging: false,
              needToUpload: [],
              loading: false,
              file: [],
              Filteredfiles: [],
              ProblemCounter: [],
              errorFiles: [],
              filingCode: '-',
              ProblemEncountered:[
                  { text: 'Name', value: 'name',class:'black--text',align:'center',sortable:false},
                  { text: 'Actions', value: 'actions',class:'black--text',align:'center',sortable:false,width:'4%'}
              ],
          }
      },
  
      methods: {
          // THIS FUNCTION WILL RENAME YOUR FILE INTO UPPERCASE
          onChange(e) {
              var files = e.target.files || e.dataTransfer.files;
              var modifiedFiles = [];
              console.log(files);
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
  
          createFile(file) {
                  this.needToUpload = [];
                  this.file = file;
                  this.loading = true;
                  
                  // Step 1: Removing of file have 'Copy' in the Filename
                  [...file].filter((r) => {
                      if (!r.name.toLowerCase().includes("copy")) {
                          this.needToUpload.push(r);
                      }
                  });
  
                  this.Files = this.needToUpload;
                  this.Filteredfiles = [];
                  this.ProblemCounter = [];
                  this.errorFiles = [];
                  let filesProcessed = 0;
  
                  this.Files.filter((r) => {
                      r.color = '';
                      setTimeout(() => {
                          axios.get(`${this.apiFSPCAD12}FilingUploading/getConstructionName/${r.name.substring(0, 12)}`).then(async (res) => {
                              if (res.data) {
                                  if (r.name.includes('-') && (r.name.match(/-/g) || []).length === 2) {
                                      this.filingCode = r.name.split("-")[2].split(".")[0];
                                      let result = await axios.get(`${this.apiFSPCAD12}getSpecificHPSMaster/${this.filingCode}`);
                                      
                                      console.log(result.data ,); // Debugging: Check API response structure
                                      if (Array.isArray(result.data) && result.data.length > 0) {
                                          result.data[0].ConstructionCode = r.name.substring(0, 12);
                                          result.data[0].Remarks = '';
                                          result.data[0].FilingCode = result.data[0].Boss_Code;
                                          result.data[0].PlanTitle = result.data[0].HousePlanTypeName;
                                          result.data[0].FileName = r.name;
                                          result.data[0].UploadedType = 'HPS';
                                          result.data[0].FilingMark = result.data[0].HousePlanTypeAbbreviation;
                                          this.Filteredfiles.push(result.data[0]);
                                          this.Filteredfiles.sort((a, b) => (a.FileName > b.FileName ? 1 : -1));
                                          this.Files.sort((a, b) => (a.name > b.name ? 1 : -1));
                                      } else {
                                         // PROBLEM ENCOUNTERED
                                         // CHECKING THE FILING MARK IF ITS REGISTERED
                                          if (r.name.charAt(12)) {
                                          this.ProblemCounter.push({ name: r.name });
                                          this.Files.filter((r) => {
                                              this.ProblemCounter.forEach((r1) => {
                                                  if (r.name === r1.name) {
                                                      r.color = 'red';
                                                  }
                                              });
                                              return r;
                                          });
                                        }
                                      }
                                  } else {
                                      // PROBLEM ENCOUNTERED
                                      // CHECKING THE FILENAME IF THE 12TH CHARACTER WAS NOT DASH (-) 
                                      if (r.name.charAt(12) !== '-') {
                                          this.ProblemCounter.push({ name: r.name });
                                          this.Files.filter((r) => {
                                              this.ProblemCounter.forEach((r1) => {
                                                  if (r.name === r1.name) {
                                                      r.color = 'red';
                                                  }
                                              });
                                              return r;
                                          });
                                          console.log(this.ProblemCounter, 'PROBLEM');
                                      }
                                  }
                              } else {
                                  // NO FILING MARK IN MASTER WILL BE PUSH IN ERROR
                                  if (r.name.charAt(12) !== '-') {
                                      this.ProblemCounter.push({ name: r.name });
                                      this.Files.filter((r) => {
                                          this.ProblemCounter.forEach((r1) => {
                                              if (r.name === r1.name) {
                                                  r.color = 'red';
                                              }
                                          });
                                          return r;
                                      });
                                  }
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
                          }).catch(error => {
                              console.error('Error fetching data:', error);
                              this.$vToastify.error('An error occurred while processing the file.');
                              this.loading = false;
                          });
                      }, 900);
                  });
              },
              //CLEAR ALL
          clearFiles(){
              this.Files = []
              this.Filteredfiles = []
              this.ProblemCounter = []
              this.loading = false
              this.errorFiles = []
          },
              //REMOVE OR SPLICE
          removeFile(i, val) {
              let filename = val.match(/(.+?)(?=\s\()/)[0];
              console.log(filename);
              this.Files.splice(i, 1);
              this.Filteredfiles.splice(i, 1);
          },
              //REMOVE OR SPLICE FOR ERROR
          removeFile1(i, val) {
              let filename = val.split(' ')[0];
              this.ProblemCounter = this.ProblemCounter.filter((r) => r.name !== filename);
              this.Files.splice(i, 1);
          },
      },
  
  }
  </script>
  
  <style>
  
  </style>
