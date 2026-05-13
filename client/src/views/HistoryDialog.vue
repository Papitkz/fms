<template>
    <div>
        <v-dialog v-model="HistoryDialog"  max-width="710" persistent scrollable>
           <v-card>
                <v-toolbar dark flat :color="themeColor">
                    <v-toolbar-title style="font-family:Poppins-Regular">
                            System Logs
                    </v-toolbar-title>
                    <v-spacer/>
                    <v-btn v-if="userInfoo.EmployeeCode == '40923' || userInfoo.EmployeeCode == '45113'" small icon fab outlined class="mr-3" color="green" @click="openDialog()"><v-icon color="green" >mdi-plus</v-icon></v-btn>
                    <v-btn small icon fab outlined class="mr-1" color="white" @click="close()"><v-icon color="white" >mdi-close</v-icon></v-btn>
                </v-toolbar>
                    <v-card-text>
                    <v-timeline>
                        <v-timeline-item
                            v-for="(year, i) in years"
                            :key="i"
                            :color="year.color"
                            small
                        >
                            <template v-slot:opposite>
                                <span
                                :class="`headline font-weight-bold ${year.color}--text`"
                                v-text="year.year"
                                ></span>
                            </template>
                            <v-card  :class="{'elevation-11': true, 'blink-border': i === 0 && !updatedVersionCount}" style="border: 5px solid transparent;" >
                            <v-card-subtitle>
                                <strong>{{year.caption}}   </strong> 
                              v <sup>{{year.ver}}</sup>
                            </v-card-subtitle>
                            <v-card-text>
                                {{year.details}}
                                <br>
                                <v-icon x-small>mdi-clock</v-icon> 
                                <span style="font-size:12px"> {{year.date}}</span>
                            </v-card-text>
                             <v-card-text class="mt-n5">
                                <strong>Attachments :</strong>
                                <br>
                                <span style="color:blue;cursor: pointer" @click="viewAttachment(year.fileName)">{{year.fileName}}</span>
                            </v-card-text>
                            </v-card>
                            </v-timeline-item>
                        </v-timeline>
                </v-card-text>
            </v-card>
        </v-dialog>




        <v-dialog v-model="dialog" width="500px" persistent>
            <v-card>
                <v-toolbar dark flat dense :color="themeColor">
                    <v-toolbar-title style="font-family: Poppins-Regular;">Add System Logs</v-toolbar-title>
                    <v-spacer/>
                    <v-icon @click="closeDialog()">mdi-close-circle</v-icon>
                </v-toolbar>
                <v-card-text class="mt-3">
                    <v-text-field v-model="obj.version" label="Version" outlined dense clearable/>
                    <v-text-field v-model="obj.caption" label="Caption" outlined dense clearable/>
                    <v-textarea v-model="obj.details" label="Details" outlined dense clearable/>
                    <v-menu
                        v-model="menu"
                        :close-on-content-click="false"
                        transition="scale-transition"
                        offset-y
                        max-width="290px"
                        min-width="auto"
                    >
                    <template v-slot:activator="{ on, attrs }">
                        <v-text-field
                            v-model="obj.date"
                            label="Date"
                            outlined
                            dense
                            clearable
                            v-bind="attrs"
                            v-on="on"
                            persistent-hint
                        />
                    </template>
                        <v-date-picker v-model="obj.date" no-title @input="menu = false" />
                    </v-menu>
                </v-card-text>
                <v-card-actions>
                    <v-spacer/>
                    <v-btn @click="saveData()" outlined dense><v-icon>mdi-plus</v-icon> SAVE</v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </div>
</template>
<script>
import axios from 'axios'
export default {
    name:'History',
    data() {
        return {
            years: [],
            obj: {},
            dialog: false,
            menu: false,
        }
    },
    
    props: ['HistoryDialog','closeHistoryRequest'],
    methods: {
        close(){
            this.$emit('closeHistoryRequest')
        },
        viewAttachment(fileName){
            let ftp = `http://hrdapps72:3001/ftp/deployment/Filing(FileManagement)/SystemHistory/${fileName}`
            window.open(ftp, "_blank");
        },
        async getSystemLogs(){
                const res = await axios.get(`${this.apiFSPCAD14}SharedAPI/getSystemLogs`)
                
                res.data.sort((a, b) => b.year - a.year);

                this.years = res.data
                console.log(this.years)
            },
        async saveData() {
            if (!this.obj.version || !this.obj.caption || !this.obj.details || !this.obj.date) {
                this.$vToastify.error("Please complete all fields.");
            } else {
                try {
                await axios.post(`${this.apiFSPCAD14}SharedAPI/insertSystemLogs`, this.obj);
                this.$vToastify.success("System log saved successfully");
                } catch (error) {
                    this.$vToastify.error("Failed to save system log: ");
                    console.log(error, 'error');
                }
            }
        },
        openDialog(){
            this.dialog = true
        },
        closeDialog(){
            this.dialog = false
        },
    },
    watch: {
        HistoryDialog(val) {
            if(val == true){
                this.getSystemLogs()
            }
        }
    },
}
</script>
<style>

@keyframes blink-border {
  0%, 100% { border-color: transparent; }
  50% { border-color: #ff0000; } /* Change to your preferred color */
}

.blink-border {
  animation: blink-border 1s infinite;
}
</style>