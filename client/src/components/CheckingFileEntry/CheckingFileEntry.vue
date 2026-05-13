<template>
  <div>
    <v-card style="border:1px solid black !important;border-radius:0px; position: relative;">
        <!-- LOADING OVERLAY -->
        <v-overlay :value="loading" absolute>
            <div class="text-center">
                <v-progress-circular
                    indeterminate
                    size="64"
                    :color="themeColor"
                ></v-progress-circular>
                <div class="white--text mt-4">Processing... Please wait</div>
                <div v-if="loadingStats" class="white--text mt-2 caption">
                    Processed: {{ loadingStats.totalProcessed }} | Uploaded: {{ loadingStats.totalUploaded }}
                </div>
            </div>
        </v-overlay>

        <v-card-text>
            <v-row>
                <!-- START DATE COLUMN -->
                <v-col cols="12" md="3">
                    <v-menu
                        ref="startDateMenu"
                        v-model="startDateMenu"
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
                            v-model="startDate"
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
                        v-model="startDate"
                        no-title
                        @input="startDateMenu = false"
                        />
                    </v-menu>
                </v-col>

                <!-- END DATE COLUMN -->
                <v-col cols="12" md="3">
                    <v-menu
                        ref="endDateMenu"
                        v-model="endDateMenu"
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
                            v-model="endDate"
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
                        v-model="endDate"
                        no-title
                        @input="endDateMenu = false"
                        />
                    </v-menu>
                </v-col>

                <!-- DEPARTMENT COLUMN -->
                <v-col  cols="12" md="3">
                    <v-autocomplete 
                        v-model="selectedDepartment"
                        :items="Departments" 
                        item-value="DepartmentName" 
                        item-text="DepartmentName" 
                        dense 
                        label="Department" 
                        outlined 
                    />
                </v-col>

                <!-- BUTTON COLUMN -->
                <v-col cols="12" md="3">
                    <v-btn 
                        @click="checkfileentry" 
                        style="border-radius:0px" 
                        :color="themeColor" 
                        dark
                        :loading="loading"
                    >Check File Entry Check</v-btn>
                </v-col>
            </v-row>
        </v-card-text>
    </v-card>
  </div>
</template>

<script>
import axios from 'axios';

export default {
    data() {
        // Helper function to get YYYY-MM-DD format for today
        const getTodayDate = () => {
            const date = new Date();
            const year = date.getFullYear();
            let month = date.getMonth() + 1;
            let day = date.getDate();
            month = month < 10 ? '0' + month : month;
            day = day < 10 ? '0' + day : day;
            return `${year}-${month}-${day}`;
        };

        const today = getTodayDate();

        return {
            // Loading State
            loading: false,
            loadingStats: null, // Stores stats while loading

            // Date Variables
            startDate: today,
            endDate: today,

            // Menu Toggles
            startDateMenu: false,
            endDateMenu: false,

            // Selection Variable
            selectedDepartment: '',

            // Department List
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
            ]
        }
    },
    methods: {
        async checkfileentry() {
            // Validation
            if(!this.startDate || !this.endDate || !this.selectedDepartment){
                this.$vToastify.error("Please select Start Date, End Date, and Department.");
                return;
            }

            // Start Loading
            this.loading = true;
            this.loadingStats = { totalProcessed: 0, totalUploaded: 0 };

            try {
                // CALL THE NEW BACKEND ROUTE
                // apiFSPCAD12 is assumed to be the base URL for this router
                const res = await axios.post(`${this.apiFSPCAD12}Downloading/BatchFileEntryCheck`, {
                    startDate: this.startDate,
                    endDate: this.endDate, 
                    selectedDepartment: this.selectedDepartment
                });

                if (res.data.success) {
                    // Update stats on final success
                    this.loadingStats = {
                        totalProcessed: res.data.totalProcessed,
                        totalUploaded: res.data.totalUploaded
                    };

                    const msg = `Completed! Processed: ${res.data.totalProcessed}, Uploaded: ${res.data.totalUploaded}`;
                    this.$vToastify.success(msg);
                    
                    if(res.data.errors.length > 0){
                        console.warn("Errors encountered:", res.data.errors);
                        // Optionally show a warning toast if errors exist
                        this.$vToastify.warning(`${res.data.errors.length} errors occurred. Check console for details.`);
                    }
                } else {
                    this.$vToastify.error("Process failed: " + res.data.error);
                }

            } catch (error) {
                console.error(error);
                this.$vToastify.error("An error occurred while communicating with the server.");
            } finally {
                this.loading = false;
                this.loadingStats = null;
            }
        },
    },
}
</script>