<template>
  <div>
   <v-card>
    <v-card-text>
      <v-tabs v-model="activeTab">
      <v-tab>Data Insert</v-tab>
      <v-tab>Import/Export</v-tab>
    </v-tabs>


    <v-tabs-items v-model="activeTab">
      <!-- Data Insert Tab -->
      <v-tab-item>
        <div :style="{'border': `2px solid ${themeColor}` }" class="mt-2 mr-2" >
          <v-toolbar elevation="11"  class="mt-2 mb-2 ml-3 mr-3">
            <v-toolbar-title style="font-family:Poppins-Regular" @click="getEmployeeLatest()">Data Insert</v-toolbar-title>
            <v-spacer></v-spacer>
          </v-toolbar>


          <v-toolbar elevation="11" class="ml-3 mr-3 mb-3 mt-3" :style="{ color: 'white', borderRadius: '28px', border: `2px solid ${themeColor}` }" >
            <v-row no-gutters>
              <v-col xs="12" sm="2" md="4" class="d-flex align-center">
                <v-btn :color="themeColor" dark tile @click="addItems()">INSERT</v-btn>
                <v-btn :color="themeColor" dark tile @click="deleteItem()" class="ml-3">DELETE</v-btn>
              </v-col>
            </v-row>
          </v-toolbar>
        </div>
      </v-tab-item>


      <!-- Import/Export Tab: File Input & Table -->
      <v-tab-item>
        <div :style="{'border': `2px solid ${themeColor}` }" class="mt-2 mr-2 ml-2  pb-3" >
          <v-toolbar elevation="11"  class="mt-2 mb-2 ml-3 mr-3">
          <v-spacer/>
          <v-btn :color="themeColor" dark tile class="ml-3" @click="exportToExcel">EXPORT</v-btn>
        </v-toolbar>
       
        <v-card elevation="11" class="ml-3 mt-3 mr-3 pb-5">
          <v-card-text>
            <v-file-input
          label="Import CSV or XLS"
          @change="handleFileUpload"
          accept=".csv, .xls, .xlsx"
          outlined
          class="my-5 mt-3"
          dense
        ></v-file-input>


        <v-data-table
          :headers="headers"
          :items="importedData"
          class="elevation-1 mb-6 ml-3 mr-3"
          dense
          :items-per-page="5"
        ></v-data-table>
          </v-card-text>
        </v-card>
        </div>
      </v-tab-item>
    </v-tabs-items>
    </v-card-text>
   </v-card>
  </div>
</template>


<script>
import axios from 'axios';
import moment from 'moment';
import * as XLSX from 'xlsx';


export default {
  data() {
    return {
      toInsert: [],
      duplicateEmployees: [],
      importedData: [],
      headers: [
        { text: 'お客様コード', value: 'constructionCode' },
        { text: '加工依頼日', value: 'orderDate' },
        { text: '建方予定日', value: 'scheduledDate' },
        { text: 'Upload BPF Date', value: 'uploadBpfDate' },
        { text: 'Upload BPS Date', value: 'uploadBpsDate' }
      ],
      apiBase: 'http://10.11.1.98/api/',
      // Assuming you have this apiHRDAPPS79 in your actual code; adjust accordingly:
      activeTab: 0  // for controlling active tab
    };
  },
  mounted() {
    this.getEmployeeLatest();
    this.getEmployeeLatestforDelete();
  },
  methods: {
    // Convert Excel serial date number to JS Date object
    excelDateToJSDate(serial) {
      if (typeof serial !== 'number') return null;


      const utc_days = Math.floor(serial - 25569);
      const utc_value = utc_days * 86400; // seconds
      const date_info = new Date(utc_value * 1000);


      const fractional_day = serial - Math.floor(serial) + 0.0000001;


      let total_seconds = Math.floor(86400 * fractional_day);
      const seconds = total_seconds % 60;
      total_seconds -= seconds;

      const hours = Math.floor(total_seconds / 3600);
      const minutes = Math.floor((total_seconds % 3600) / 60);


      return new Date(date_info.getFullYear(), date_info.getMonth(), date_info.getDate(), hours, minutes, seconds);
    },


    //#1 Fetching Employee Latest Data
    async getEmployeeLatest() {
      try {
        const res = await axios.get(`http://10.11.1.98/api/employees/HRD`, {
          headers: { "master-api": "db588403f0a1d3b897442a28724166b4" }
        });
        if (res.data) {
          this.toInsert = res.data.filter(r => {
            r.Dateinsert = moment().format('YYYY-MM-DD');
            return r.SeparationDate == null;
          });
          console.log(this.toInsert, 'LATEST');
        }
      } catch (error) {
        console.error('Error fetching latest employees:', error);
      }
    },


    //#2 Fetch Non Latest Employees for Deletion
    async getEmployeeLatestforDelete() {
      try {
        const result = await axios.get(`${this.apiHRDAPPS79}AccountMaster/GetAllAccountsNEW`);
        const employeeMap = {};
        const today = moment().startOf('day');
        const ForDeleteArray = [];


        result.data.forEach(employee => {
          const employeeCode = employee.EmployeeCode;
          const dateInsert = moment(employee.Dateinsert).startOf('day');


          if (!employeeMap[employeeCode]) {
            employeeMap[employeeCode] = { latestEmployee: employee, latestDateInsert: dateInsert };
          } else {
            if (dateInsert.isAfter(employeeMap[employeeCode].latestDateInsert)) {
              if (!employeeMap[employeeCode].latestDateInsert.isSame(today, 'day')) {
                ForDeleteArray.push(employeeMap[employeeCode].latestEmployee);
              }
              employeeMap[employeeCode] = { latestEmployee: employee, latestDateInsert: dateInsert };
            } else {
              if (!dateInsert.isSame(today, 'day')) {
                ForDeleteArray.push(employee);
              }
            }
          }
        });
        console.log('Duplicates for deletion:', ForDeleteArray);
        this.duplicateEmployees = ForDeleteArray;
      } catch (error) {
        console.error('Error fetching employees for deletion:', error);
      }
    },


    //#3 Add Items to Database
    async addItems() {
      try {
        const result = await axios.post(`${this.apiHRDAPPS79}SharedAPI/InsertEMP`, this.toInsert);
        if (result.data) {
          console.log(result.data);
          alert('Insert operation completed successfully.');
        }
      } catch (error) {
        console.error('Error adding items:', error);
      }
    },


    //#4 Delete Non-Latest Employees
    async deleteItem() {
      try {
        const result = await axios.post(`${this.apiHRDAPPS79}SharedAPI/deleteEMP`, this.duplicateEmployees);
        if (result.data) {
          console.log(result.data);
          alert('Delete operation completed successfully.');
        }
      } catch (error) {
        console.error('Error deleting items:', error);
      }
    },


    //#5 Handle File Upload and Parse CSV/XLS
    async handleFileUpload(fileEvent) {
      try {
        const file = (fileEvent.target ? fileEvent.target.files[0] : fileEvent);
        if (!file) return;


        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

 
        this.importedData = json.map(row => {
          // Convert Excel serial date to formatted date, if necessary
          const orderDate = typeof row['加工依頼日'] === 'number'
            ? moment(this.excelDateToJSDate(row['加工依頼日'])).format('YYYY/MM/DD')
            : row['加工依頼日'];


          const scheduledDate = typeof row['建方予定日'] === 'number'
            ? moment(this.excelDateToJSDate(row['建方予定日'])).format('YYYY/MM/DD')
            : row['建方予定日'];


          return {
            constructionCode: row['お客様コード'],
            orderDate,
            scheduledDate,
            uploadBpfDate: row['Upload BPF Date'],
            uploadBpsDate: row['Upload BPS Date'] || ''

          };
        });


        // Fetch Upload BPF Dates from backend API
        await this.fetchUploadedBpfBpsDates();
      } catch (error) {
        console.error('Error processing file upload:', error);
        alert('Failed to process file upload. Please check the file format.');
      }
    },


    //#6 Fetch Upload BPF Dates for each Construction Code
    async fetchUploadedBpfBpsDates() {
      try {
        const codes = Array.from(new Set(this.importedData.map(r => r.constructionCode).filter(Boolean)));
        if (!codes.length) return;

        const response = await axios.post(`${this.apiHRDAPPS79}SharedAPI/getUploadedBFPBPSDate`, { array: codes });

        if (response.data) {
          const dateMap = {};
          response.data.forEach(item => {
            dateMap[item.ConstructionCode] = {
              uploadBpfDate: item.uploadedBpfDate || '',
              uploadBpsDate: item.uploadedBpsDate || '',
            };
          });

          this.importedData = this.importedData.map(row => ({
            ...row,
            uploadBpfDate: dateMap[row.constructionCode]?.uploadBpfDate || row.uploadBpfDate || '',
            uploadBpsDate: dateMap[row.constructionCode]?.uploadBpsDate || row.uploadBpsDate || '',
          }));
        }
      } catch (error) {
        console.error('Error fetching uploaded BPF and BPS dates:', error);
        alert('Failed to fetch Upload BPF and BPS Dates from server.');
      }
    },


    // Export current importedData to Excel (.xlsx)
    exportToExcel() {
      try {
        if (!this.importedData || this.importedData.length === 0) {
          alert('No data to export.');
          return;
        }


        // Prepare worksheet data - include header as keys
        const worksheetData = this.importedData.map(row => ({
          'お客様コード': row.constructionCode,
          '加工依頼日': row.orderDate,
          '建方予定日': row.scheduledDate,
          'Upload BPF Date': row.uploadBpfDate,
          'Upload BPS Date': row.uploadBpsDate
        }));


        // Create a new workbook and worksheet
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(worksheetData);


        // Append worksheet to workbook
        XLSX.utils.book_append_sheet(wb, ws, 'ExportedData');

        const datetime = moment().format('MMDDYYYYhhmmss')
        // Generate XLSX file and trigger download
        XLSX.writeFile(wb, `${datetime}-BPFBPS.xlsx`);
      } catch (error) {
        console.error('Error exporting data:', error);
        alert('Failed to export data.');
      }
    }
  }
};
</script>


<style>
/* Add any custom styles if needed */
</style>  
