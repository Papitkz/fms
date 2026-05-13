<template>
    <div>
      <v-dialog v-model="DailyMonitoringDialog" persistent width="750">
        <v-card>
          <v-toolbar :color="themeColor" dark>
            <h2 class="white--text mt-3"><strong>Daily Monitoring</strong></h2>
            <v-spacer/>
            <v-icon @click="close()" color="white" class="mr-3">mdi-close</v-icon>
          </v-toolbar>
          <v-card-text>
            <v-row>
                <v-col cols="1"/>
                <v-col cols="4">
                  <v-autocomplete @change="logDates()" hide-details clearable
                    v-model="selectedMonth" outlined dense :color="themeColor"
                    :items="Months.map(item => item.Month)" label="Month" item-title="Month" />
                </v-col>
              <v-col cols="4">
                <v-menu
                  v-model="menuYear" :close-on-content-click="false" transition="scale-transition"
                  offset-y min-width="auto">
                  <template v-slot:activator="{ on, attrs }">
                    <v-text-field :color="themeColor" outlined dense hide-details
                      v-model="selectedYear" label="Year" prepend-inner-icon="mdi-calendar"
                       v-bind="attrs" v-on="on" />
                  </template>
                  <v-date-picker v-model="selectedYear" :max="new Date().getFullYear()"
                    @input="menuYear = false" type="year" />
                </v-menu>
              </v-col>
              <v-col>
             <v-btn @click="getDates()" block dark :color="themeColor">Get Dates</v-btn>
              </v-col>
            </v-row>
            <div>
                <v-row>
                    <v-col cols="4">
                     <h2 class="ml-2 mt-3"><strong>Total  :</strong> <u>{{ TotalUploaded }}</u></h2>
                    </v-col>
                    <v-col cols="4">
                     <h2 class="ml-2 mt-3"><strong>Total Users  :</strong> <u>{{ TotalUsers }}</u></h2>
                    </v-col>
                    <v-col>
                        <v-btn @click="exportExcel()" dark block :color="themeColor"><v-icon>mdi-file-export</v-icon>Export</v-btn>
                    </v-col>
                </v-row>
                <div v-if="loading">
                            <center>
                                <div id="cssLoader19" class="main-wrap19 ">
                                  <div class="cssLoader19"></div>
                                </div>
                            </center>
                        </div>
                <div v-else>
                    <v-simple-table dense fixed-header height="550">
                    <thead>
                        <tr>
                            <th class="text-center" :style="{ 'background': `${themeColor}`, 'color': 'white' }">Date</th>
                            <th class="text-center" :style="{ 'background': `${themeColor}`, 'color': 'white' }">No. of Users</th>
                            <th class="text-center" :style="{ 'background': `${themeColor}`, 'color': 'white' }">Total Uploaded Count</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(item , index) in dailyFormattedResults" :key="index">
                            <td class="text-center" style="border:1px solid black">{{item.Date}}</td>
                            <td class="text-center" style="border:1px solid black; color: blue;"><strong>{{ item.UsersCount }}</strong></td>
                            <td class="text-center" style="border:1px solid black; color: red;"><strong>{{ item.TotalUploadedCount }}</strong></td>
                        </tr>
                    </tbody>
                    <tfoot>
                        <tr :style="{ 'background': `${themeColor}20` }">
                            <td class="text-center" style="border:1px solid black"><strong>TOTAL</strong></td>
                            <td class="text-center" style="border:1px solid black; color: blue;"><strong>{{ TotalUsers }}</strong></td>
                            <td class="text-center" style="border:1px solid black; color: red;"><strong>{{ TotalUploaded }}</strong></td>
                        </tr>
                    </tfoot>
                </v-simple-table>
                </div>
            </div>
          </v-card-text>
        </v-card>
      </v-dialog>
    </div>
</template>

<script>
import axios from 'axios'
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

export default {
    props: ['DailyMonitoringDialog', 'closeDailyMonitoring'],
    data() {
      return {
        Departments:[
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
        ],
        Months: [
          { Month: 'January', value: 1 },
          { Month: 'February', value: 2 },
          { Month: 'March', value: 3 },
          { Month: 'April', value: 4 },
          { Month: 'May', value: 5 },
          { Month: 'June', value: 6 },
          { Month: 'July', value: 7 },
          { Month: 'August', value: 8 },
          { Month: 'September', value: 9 },
          { Month: 'October', value: 10 },
          { Month: 'November', value: 11 },
          { Month: 'December', value: 12 },
        ],
        menuYear: false,
        selectedMonth: null,
        selectedYear: new Date().getFullYear(),
        dates: [],
        dailyFormattedResults: [],
        TotalUploaded: 0,
        TotalUsers: 0,
        loading: false
      };
    },
    computed: {
        themeColor() {
            return this.$store.state.themeColor || '#1976D2'
        }
    },
    watch: {
      selectedMonth() {
        this.updateDates();
      },
      selectedYear() {
        this.updateDates();
      }
    },
    methods: {
        async exportExcel(){
            if(this.dailyFormattedResults.length === 0){
                this.$vToastify.warning("Please Generate Data");
                return;
            }

            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Sheet1');

            // Define columns with styling
            worksheet.columns = [
                { header: 'Date', key: 'Date', width: 20 },
                { header: 'No. of Users', key: 'UsersCount', width: 20 },
                { header: 'Total Uploaded Count', key: 'TotalUploadedCount', width: 25 },
            ];

            // Style header row
            const headerRow = worksheet.getRow(1);
            headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
            headerRow.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF1976D2' }
            };

            // Add data rows
            this.dailyFormattedResults.forEach(extractdata => {
                worksheet.addRow({
                    Date: extractdata.Date,
                    UsersCount: extractdata.UsersCount,
                    TotalUploadedCount: extractdata.TotalUploadedCount,
                });
            });

            // Add total row
            const totalRow = worksheet.addRow({
                Date: 'TOTAL',
                UsersCount: this.TotalUsers,
                TotalUploadedCount: this.TotalUploaded,
            });
            totalRow.font = { bold: true };
            totalRow.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFE0E0E0' }
            };

            // Write to buffer
            const buffer = await workbook.xlsx.writeBuffer();
            // Save file
            const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            const monthName = this.selectedMonth || 'All';
            saveAs(blob, `DailyMonitoring_${monthName}_${this.selectedYear}.xlsx`);
        },
        
        close(){
            this.$emit('closeDailyMonitoring')
            this.dailyFormattedResults = [];
            this.TotalUploaded = 0;
            this.TotalUsers = 0;
            this.selectedMonth = null;
        },  
        
        logDates() {
            if (!this.selectedMonth) {
              console.log('Please select a month first.');
              return;
            }
        },

        async getDates() {
            if(!this.selectedMonth){
                this.$vToastify.warning("Please Select Month");
                return;
            }
            
            this.loading = true;
            this.dailyFormattedResults = [];
            this.TotalUploaded = 0;
            this.TotalUsers = 0;
            this.updateDates();
            
            // Format the dates
            const dateArray = this.dates.map(date => {
                const monthIndex = this.Months.findIndex(month => month.Month === this.selectedMonth) + 1;
                const formattedDate = `${date.getFullYear()}-${monthIndex.toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
                return formattedDate;
            });

            // Object to hold daily totals and unique users per date
            const dailyData = {};

            // Initialize all dates with 0 values and empty user sets
            dateArray.forEach(date => {
                dailyData[date] = {
                    TotalUploadedCount: 0,
                    uniqueUsers: new Set() // Track unique EmployeeCodes
                };
            });

            // Fetch data for each date and department
            await Promise.all(dateArray.map(async (date) => {
                await Promise.all(this.Departments.map(async (dept) => {
                    try {
                        const res = await axios.post(`${this.apiFSPCAD14}SharedAPI/getDepartmentsFiltered`, {
                            selectedDepartmentName: dept.DepartmentName,
                            SelectedDate: date
                        });

                        if (res.data && res.data.length > 0) {
                            // Increment total uploaded count for the date
                            dailyData[date].TotalUploadedCount += res.data.length;

                            // Extract and add unique EmployeeCodes from the response
                            res.data.forEach(item => {
                                if (item.data && item.data[0] && item.data[0].EmployeeCode) {
                                    dailyData[date].uniqueUsers.add(item.data[0].EmployeeCode);
                                }
                            });
                        }
                    } catch (error) {
                        console.error(`Error fetching data for ${dept.DepartmentName} on ${date}:`, error);
                    }
                }));
            }));

            // Format the results for display
            this.dailyFormattedResults = dateArray.map(date => ({
                Date: date,
                UsersCount: dailyData[date].uniqueUsers.size,
                TotalUploadedCount: dailyData[date].TotalUploadedCount
            }));

            // Calculate totals
            this.TotalUploaded = this.dailyFormattedResults.reduce((sum, item) => sum + item.TotalUploadedCount, 0);
            
            // Calculate total unique users across all dates
            const allUniqueUsers = new Set();
            dateArray.forEach(date => {
                dailyData[date].uniqueUsers.forEach(userCode => {
                    allUniqueUsers.add(userCode);
                });
            });
            this.TotalUsers = allUniqueUsers.size;

            this.loading = false;
        },

        updateDates() {
            this.dates = [];
            if (this.selectedMonth && this.selectedYear) {
              const monthIndex = this.Months.findIndex(month => month.Month === this.selectedMonth) + 1;
              // Populate dates array
              const lastDay = new Date(this.selectedYear, monthIndex, 0).getDate();
              for (let day = 1; day <= lastDay; day++) {
                this.dates.push(new Date(this.selectedYear, monthIndex - 1, day));
              }
            }
        },
  
        getMonthName(index) {
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
              'July', 'August', 'September', 'October', 'November', 'December'];
            return monthNames[index];
        }
    }
    
};
</script>
<style scoped>
.cssLoader19 {
    position: relative;
    width: 2.5em;
    height: 2.5em;
    transform: rotate(165deg);
}
.cssLoader19:before, .cssLoader19:after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    display: block;
    width: 0.5em;
    height: 0.5em;
    border-radius: 0.25em;
    transform: translate(-50%, -50%);
}
.cssLoader19:before {
    animation: before 2s infinite;
}
.cssLoader19:after {
    animation: after 2s infinite;
}
.main-wrap19 {
    background-color: white !important;
    display: flex;
    height: 300px !important;
    justify-content: center;
    align-items: center;
}
</style>