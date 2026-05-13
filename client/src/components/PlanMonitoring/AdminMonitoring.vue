<template>
    <div>
        <div v-resize="onResize">
            <div :style="{'border': `2px solid ${themeColor}` }" class="mt-2 mr-2 ml-2">
                <v-toolbar elevation="11" dark :color="themeColor">
                    <v-toolbar-title style="font-family:Poppins-Regular;font-weight:bold;font-size:24px">
                        Admin Monitoring
                    </v-toolbar-title>
                </v-toolbar>

                <v-card elevation="11" class="ml-3 mr-3 mb-3 mt-3" :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}">
                    <v-card-text>
                        <v-row>
                            <v-col cols="3">
                                <v-card height="150" :style="{'border': `2px solid ${themeColor}`}">
                                    <v-card-text>
                                        <br>
                                        <center>
                                            <h2 :style="{ 'color': `${themeColor}`}"><v-icon :style="{ 'color': `${themeColor}`}" large class="mt-n3 ml-3 mr-2">mdi-folder-upload</v-icon><strong>Total Uploaded : </strong><span style="color:red"><b>{{ this.totalUploaded }}</b></span></h2>
                                        </center>
                                        <center>
                                            <h2 :style="{ 'color': `${themeColor}`}"><v-icon :style="{ 'color': `${themeColor}`}" large class="mt-n3 ml-3 mr-2">mdi-account-group</v-icon> <strong>No. of Uploaders : </strong><span style="color:red"><b>{{ UsersCount.length }}</b></span></h2>
                                        </center>
                                    </v-card-text>
                                </v-card>
                            </v-col>
                            <v-col>
                                <v-card height="150" :style="{ 'border': `2px solid ${themeColor}`}">
                                    <v-toolbar dense flat class="mt-1">
                                        <v-row class="mt-6">
                                            <v-col cols="3">
                                                <v-text-field clearable :color="themeColor" v-model="Search" outlined dense prepend-inner-icon="mdi-magnify" label="Search"/>
                                            </v-col>
                                            <v-col cols="3">
                                                <v-autocomplete clearable @click:clear="reset()" @change="CheckCount()" v-model="SelectedDepartment" item-text="DepartmentName" :items="Departments" outlined dense label="Department" :color="themeColor"/>
                                            </v-col>
                                            <v-col cols="3">
                                                <v-menu ref="StartDateMenu" v-model="StartDateMenu" :close-on-content-click="false"
                                                        transition="scale-transition" offset-y max-width="290px" min-width="auto">
                                                    <template v-slot:activator="{ on, attrs }">
                                                        <v-text-field outlined dense v-model="StartDate2" label="Start Date" persistent-hint v-bind="attrs"
                                                                v-on="on" style="font-family: Poppins-Regular;border-radius:0%" :color="themeColor" clearable/>
                                                    </template>
                                                    <v-date-picker v-model="StartDate2" no-title @input="StartDateMenu = false"/>
                                                </v-menu>
                                            </v-col>
                                            <v-col cols="3">
                                                <v-menu ref="EndDateMenu" v-model="EndDateMenu" :close-on-content-click="false"
                                                        transition="scale-transition" offset-y max-width="290px" min-width="auto">
                                                    <template v-slot:activator="{ on, attrs }">
                                                        <v-text-field outlined dense v-model="EndDate2" label="End Date"
                                                                persistent-hint prepend-inner-icon="mdi-calendar" v-bind="attrs"
                                                                v-on="on" style="font-family: Poppins-Regular;border-radius:0%" :color="themeColor" clearable/>
                                                    </template>
                                                    <v-date-picker v-model="EndDate2" no-title @input="EndDateMenu = false" @change="CheckCount()"/>
                                                </v-menu>
                                            </v-col>
                                        </v-row>
                                    </v-toolbar>
                                    <br>
                                    <v-row>
                                        <v-toolbar dense flat class="mr-5 ml-5">
                                            <v-spacer/>
                                            <v-btn class="mr-2" @click="showDailyMonitoring()" outlined :style="{ 'color': `${themeColor}`}"><v-icon>mdi-monitor</v-icon>DAILY MONITORING</v-btn>
                                            <v-btn @click="ExtractCSV()" outlined :style="{ 'color': `${themeColor}`}"><v-icon>mdi-file-export</v-icon>EXPORT EXCEL</v-btn>
                                        </v-toolbar>
                                    </v-row>
                                </v-card>
                            </v-col>
                        </v-row>
                        <v-row>
                            <v-col cols="3">
                                <v-card height="380" :style="{ 'border': `2px solid ${themeColor}`}">
                                    <div v-if="loading == false">
                                        <v-simple-table dense fixed-header height="350">
                                            <thead>
                                                <tr>
                                                    <th class="text-center">Department Name</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr v-for="(item,index) in UploadedCheckCount" :key="index">
                                                    <td class="text-center">{{ item.DepartmentName }} ({{ item.UploadedLength }})</td>
                                                </tr>
                                            </tbody>
                                        </v-simple-table>
                                    </div>
                                    <div v-if="loading">
                                        <center>
                                            <div id="cssLoader19" class="main-wrap19 ">
                                                <div class="cssLoader19"></div>
                                            </div>
                                        </center>
                                    </div>
                                </v-card>
                            </v-col>
                            <v-col>
                                <v-card height="380" :style="{ 'border': `2px solid ${themeColor}`}">
                                    <div v-if="loading == false">
                                        <v-data-table :search="Search" fixed-header height="315" :headers="headers" :items="forSortArray"
                                        :items-per-page="9" dense class="elevation-1">
                                            <template v-slot:[`item.EmployeeCode`]="{ item }">
                                                <div @click="showUploadedbyEmployeeCode(item)" class="d-flex justify-center">{{ item.EmployeeCode }}</div>
                                            </template>
                                            <template v-slot:[`item.HrdID`]="{ item }">
                                                <td class="text-center" v-if="item.FileName.length < 22">{{ item.HrdID }}</td>
                                                <td class="text-center" v-else> - </td>
                                            </template>
                                            <template v-slot:[`item.actions`]="{ item }">
                                                <v-icon :style="{ 'color': `${themeColor}`}" @click="deleteItem(item)">mdi-delete</v-icon>
                                            </template>
                                        </v-data-table>
                                    </div>
                                    <div v-if="loading">
                                        <center>
                                            <div id="cssLoader19" class="main-wrap19 ">
                                                <div class="cssLoader19"></div>
                                            </div>
                                        </center>
                                    </div>
                                </v-card>
                            </v-col>
                        </v-row>
                    </v-card-text>
                </v-card>
            </div>
        </div>

        <div>
            <v-dialog v-model="dialog" persistent width="950px" height="450px">
                <v-card>
                    <v-toolbar dense :color="themeColor" dark>
                        <v-toolbar-title>
                            Total Uploaded of {{ viewObj.EmployeeCode }}
                        </v-toolbar-title>
                        <v-spacer/>
                        <h3 class="mt-3 white--text mr-3"><strong>{{ listofObjItem.length }} File/s</strong></h3>
                        <v-icon @click="dialog = false">mdi-close</v-icon>
                    </v-toolbar>
                    <v-card-text>
                        <br>
                        <v-row>
                            <v-col>
                                <v-simple-table height="450px" dense fixed-header>
                                    <thead>
                                        <tr>
                                            <th class="white--text text-center">Boss Code</th>
                                            <th class="white--text text-center">Filing Mark</th>
                                            <th class="white--text text-center">File Name</th>
                                            <th class="white--text text-center">Uploaded Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="(item , index) in listofObjItem" :key="index">
                                            <td class="black--text text-center">{{ item.BossCode}}</td>
                                            <td class="black--text text-center">{{ item.FilingMark }}</td>
                                            <td class="black--text text-center">{{ item.FileName }}</td>
                                            <td class="black--text text-center">{{ item.uploadedDate }}</td>
                                        </tr>
                                    </tbody>
                                </v-simple-table>
                            </v-col>
                        </v-row>
                    </v-card-text>
                </v-card>
            </v-dialog>
        </div>

        <div>
            <v-dialog v-model="Bossdialog" persistent width="850px" height="550px">
                <v-card>
                    <v-toolbar :color="themeColor">
                        <h2 class="white--text mt-2">Action will be deleted in Boss System</h2>
                        <v-spacer></v-spacer>
                        <v-icon color="white" @click="Bossdialog = false">mdi-close</v-icon>
                    </v-toolbar>
                    <v-card-text>
                        <br>
                        <v-simple-table>
                            <thead>
                                <tr>
                                    <th class="text-center">BossCode</th>
                                    <th class="text-center">FileName</th>
                                    <th class="text-center">HrdID</th>
                                    <th class="text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(item , index) in bossItem" :key="index">
                                    <td class="text-center">{{ item.BossCode }}</td>
                                    <td class="text-center">{{ item.FileName }}</td>
                                    <td class="text-center">{{ item.HrdID }}</td>
                                    <td class="text-center" @click="DeleteBossItem(item)" :color="themeColor"><v-icon>mdi-trash-can</v-icon></td>
                                </tr>
                            </tbody>
                        </v-simple-table>
                    </v-card-text>
                </v-card>
            </v-dialog>
        </div>

        <div>
            <DailyMonitoring 
                :DailyMonitoringDialog="DailyMonitoringDialog" 
                :UsersCount="UsersCount"
                :totalUploaded="totalUploaded"
                :UploadedCheckCount="UploadedCheckCount"
                :forSortArray="forSortArray"
                :StartDate2="StartDate2"
                :EndDate2="EndDate2"
                :Departments="Departments"
                @closeDailyMonitoring="closeDailyMonitoring">
            </DailyMonitoring>
        </div>
    </div>
</template>

<script>
import DailyMonitoring from './dialog/DailyMonitoring.vue'
import axios from 'axios';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

export default {
    components: { DailyMonitoring },
    data() {
        return {
            Search: '',
            headers: [
                { sortable: false, align: 'center', class: 'white--text', text: 'Employee Code', value: 'EmployeeCode' },
                { sortable: false, align: 'center', class: 'white--text', text: 'Employee Name', value: 'UploadedBy' },
                { sortable: false, align: 'center', class: 'white--text', text: 'Department Name', value: 'UploadedByDepartment' },
                { sortable: false, align: 'center', class: 'white--text', text: 'Uploaded Date', value: 'uploadedDate' },
                { sortable: false, align: 'center', class: 'white--text', text: 'Filename', value: 'FileName' },
                { sortable: false, align: 'center', class: 'white--text', text: 'HRDID', value: 'HrdID' },
                { sortable: false, align: 'center', class: 'white--text', text: 'Actions', value: 'actions' }
            ],
            viewObj: {},
            bossItem: [],
            listofObjItem: [],
            dialog: false,
            Bossdialog: false,
            SelectedDepartment: '',
            Departments: [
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
            StartDateMenu: false,
            StartDate2: (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substring(0, 10),
            StartDate: '',
            EndDateMenu: false,
            EndDate2: (new Date(Date.now() - (new Date()).getTimezoneOffset() * 60000)).toISOString().substring(0, 10),
            EndDate: '',
            UploadedCheckCount: [],
            ListOfFilingMarksCount: [],
            totalUploaded: 0,
            forSortArray: [],
            UsersCount: [],
            forCheck: [],
            loading: false,
            currentPage: 1,
            itemsPerPage: 15,
            totalItems: 0,
            DailyMonitoringDialog: false

        }
    },
    mounted() {
        this.CheckCount();
        this.totalUploaded = this.UploadedCheckCount.reduce((total, item) => total + item.UploadedLength, 0);
    },
    methods: {
        onResize() {
            // Handle resize event
        },
        openCouch(item) {
            let couchView = `http://fspcad14:5984/_utils/#database/filemanagement_new/${item._id}`
            window.open(couchView, "_blank");
        },
        async closeDailyMonitoring() {
            this.DailyMonitoringDialog = false
            this.CheckCount();
        },
        async showDailyMonitoring() {
            this.DailyMonitoringDialog = true
        },
        async DeleteBossItem(item) {
            this.$vToastify.prompt({
                body: "You want to Delete this item?",
                answers: { Yes: true, No: false }
            }).then(async value => {
                if (value) {
                    if (value == true) {
                        let obj = {
                            _id: item._id,
                            _rev: item._rev,
                            data: [item]
                        }
                        await axios.post(`${this.apiFSPCAD14}FilingUploading/Delete`, obj).then((recc) => {
                            console.log(recc, 'deleted in database')
                            const deleteItem = 'http://hrdapps68/boss/api/deletedata';
                            let formData = {
                                'customerCode': obj.data[0].ConstructionCode,
                                'hrdId': obj.data[0].HrdID,
                                'planType': obj.data[0].FilingCode,
                            }
                            let url = deleteItem;
                            axios.post(url, formData)
                                .then(res => {
                                    console.log(res.data)
                                    this.$vToastify.success("Deleted Successfully");
                                    location.window.reload()
                                })
                        })
                    }
                } else {
                    this.$vToastify.success("Cancelled !");
                }
            })
        },
        async deleteItem(item) {
            let boss = await axios.get(`http://hrdapps79:9828/getBossCustomerCode/${item.ConstructionCode}/${item.HrdID}`)
            if (boss.data.length > 0) {
                this.Bossdialog = true
                item.Status = 'IsBoss'
                this.bossItem = [item]
            } else {
                this.$vToastify.error("Unable to delete. Not in Boss System");
            }
        },
        showUploadedbyEmployeeCode(item) {
            let ItemUploaded = this.forSortArray.filter((data) => {
                return data.EmployeeCode === item.EmployeeCode
            })
            this.viewObj = item
            this.dialog = true
            this.listofObjItem = ItemUploaded
        },
        getPageIndices() {
            const startIndex = (this.currentPage - 1) * this.itemsPerPage;
            const endIndex = this.currentPage * this.itemsPerPage;
            return { startIndex, endIndex };
        },
        downloadPDF(item) {
            setTimeout(() => {
                let path = item.Ftp
                axios.get(path, { responseType: 'blob' })
                    .then(response => {
                        const blob = new Blob([response.data], { type: 'application/pdf' })
                        const link = document.createElement('a')
                        link.href = URL.createObjectURL(blob)
                        link.download = item.FileName
                        link.click()
                        URL.revokeObjectURL(link.href)
                    }).catch(console.error)
                this.$vToastify.success("Downloaded Successfully");
                this.loading = false
            }, 900);
        },
        async ExtractCSV() {
            this.loading = true;

            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Sheet1');

            worksheet.columns = [
                { header: 'Employee Code', key: 'EmployeeCode', width: 20 },
                { header: 'Employee Name', key: 'UploadedBy', width: 20 },
                { header: 'Department', key: 'UploadedByDepartment', width: 10 },
                { header: 'Uploaded Date', key: 'uploadedDate', width: 20 },
                { header: 'FileName', key: 'FileName', width: 20 },
                { header: 'Filing Mark', key: 'FilingMark', width: 20 },
            ];

            this.forSortArray.forEach(extractdata => {
                worksheet.addRow(
                    {
                        EmployeeCode: extractdata.EmployeeCode,
                        UploadedBy: extractdata.UploadedBy,
                        UploadedByDepartment: extractdata.UploadedByDepartment,
                        uploadedDate: extractdata.uploadedDate,
                        FileName: extractdata.FileName,
                        FilingMark: extractdata.FilingMark,
                    }
                );
            });

            const buffer = await workbook.xlsx.writeBuffer();

            const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            saveAs(blob, 'ExtractedData.xlsx');

            setTimeout(() => {
                this.loading = false;
            }, 1500);
        },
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
        async reset() {
            this.UploadedCheckCount = [];
            this.ListOfFilingMarksCount = [];
            this.forSortArray = []
            this.totalUploaded = 0
            this.UsersCount = []
            this.forCheck = []
            this.Departments = [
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
            ]
        },
        async CheckCount() {
            this.loading = true

            if (!this.SelectedDepartment || !this.SelectedDepartment == undefined) {

                this.UploadedCheckCount = [];
                this.ListOfFilingMarksCount = [];
                this.forSortArray = []
                this.totalUploaded = 0
                this.UsersCount = []

                const startDate = new Date(this.StartDate2);
                const endDate = new Date(this.EndDate2);
                const dateArray = await this.generateDateRange(startDate, endDate);
                const departmentTotals = {};

                await Promise.all(dateArray.map(async (r) => {
                    await Promise.all(this.Departments.map(async (resu) => {
                        const res = await axios.post(`${this.apiFSPCAD14}SharedAPI/getDepartmentsFiltered`, {
                            selectedDepartmentName: resu.DepartmentName,
                            SelectedDate: r
                        });
                        if (res.data.length > 0) {
                            if (!departmentTotals[resu.DepartmentName]) {
                                departmentTotals[resu.DepartmentName] = [{ UploadedLength: res.data.length, data: res.data }];
                            } else {
                                departmentTotals[resu.DepartmentName].push({ UploadedLength: res.data.length, data: res.data });
                            }
                        }
                    }));
                }));

                for (const departmentName in departmentTotals) {
                    const departmentData = departmentTotals[departmentName];
                    const UploadedLength = departmentData.reduce((total, { UploadedLength }) => total + UploadedLength, 0);
                    const data = departmentData.flatMap(({ data }) => data);
                    this.UploadedCheckCount.push({ DepartmentName: departmentName, UploadedLength, data });
                }

                this.UploadedCheckCount.sort((a, b) => (b.UploadedLength > a.UploadedLength ? 1 : -1));
                this.UploadedCheckCount.forEach(item => {
                    this.totalUploaded += item.UploadedLength;
                })

                this.forCheck = []
                this.UploadedCheckCount.filter((ress) => {
                    ress.data.filter((te) => {
                        this.forCheck.push(te)
                    })
                })
                this.forCheck.filter((res) => {
                    res.data[0]._id = res._id
                    res.data[0]._rev = res._rev
                    this.forSortArray.push(res.data[0])
                })

                this.forSortArray.sort((a, b) => {
                    const dateA = new Date(a.uploadedDate);
                    const dateB = new Date(b.uploadedDate);
                    return dateB - dateA;
                });

                this.UsersCount = [...new Set(this.forSortArray.map(item => item.EmployeeCode))];
            } else {
                this.Departments = []
                this.Departments.push({ DepartmentName: this.SelectedDepartment })
                this.UploadedCheckCount = [];
                this.ListOfFilingMarksCount = [];
                this.forSortArray = []
                this.totalUploaded = 0
                this.UsersCount = []

                const startDate = new Date(this.StartDate2);
                const endDate = new Date(this.EndDate2);
                const dateArray = await this.generateDateRange(startDate, endDate);
                const departmentTotals = {};

                await Promise.all(dateArray.map(async (r) => {
                    await Promise.all(this.Departments.map(async (resu) => {
                        const res = await axios.post(`${this.apiFSPCAD14}SharedAPI/getDepartmentsFiltered`, {
                            selectedDepartmentName: resu.DepartmentName,
                            SelectedDate: r
                        });
                        if (res.data.length > 0) {
                            if (!departmentTotals[resu.DepartmentName]) {
                                departmentTotals[resu.DepartmentName] = [{ UploadedLength: res.data.length, data: res.data }];
                            } else {
                                departmentTotals[resu.DepartmentName].push({ UploadedLength: res.data.length, data: res.data });
                            }
                        }
                    }));
                }));

                for (const departmentName in departmentTotals) {
                    const departmentData = departmentTotals[departmentName];
                    const UploadedLength = departmentData.reduce((total, { UploadedLength }) => total + UploadedLength, 0);
                    const data = departmentData.flatMap(({ data }) => data);
                    this.UploadedCheckCount.push({ DepartmentName: departmentName, UploadedLength, data });
                }

                this.UploadedCheckCount.sort((a, b) => (b.UploadedLength > a.UploadedLength ? 1 : -1));
                this.UploadedCheckCount.forEach(item => {
                    this.totalUploaded += item.UploadedLength;
                })

                this.forCheck = []

                this.UploadedCheckCount.filter((ress) => {
                    ress.data.filter((te) => {
                        this.forCheck.push(te)
                    })
                })
                this.forCheck.filter((res) => {
                    res.data[0]._id = res._id
                    res.data[0]._rev = res._rev
                    this.forSortArray.push(res.data[0])
                })

                this.forSortArray.sort((a, b) => {
                    const dateA = new Date(a.uploadedDate);
                    const dateB = new Date(b.uploadedDate);
                    return dateB - dateA;
                });

                this.UsersCount = [...new Set(this.forSortArray.map(item => item.EmployeeCode))];
                this.Departments = [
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
                ]
            }
            this.loading = false
        },
    }
}
</script>

<style>
.graph-container {
    display: flex;
    flex-direction: column;
    padding: 20px;
}

.bar {
    margin-bottom: 5px;
    border-radius: 5px;
    overflow: hidden;
}

.label {
    margin-left: 10px;
    font-size: 14px;
}

.cssLoader19 {
    position: relative;
    width: 2.5em;
    height: 2.5em;
    transform: rotate(165deg);
}

.cssLoader19:before,
.cssLoader19:after {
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