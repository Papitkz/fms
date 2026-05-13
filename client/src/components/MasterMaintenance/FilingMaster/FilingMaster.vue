<template>
  <div v-resize="onResize">
    <div :style="{'border': `2px solid ${themeColor}` }" class="mt-2 mr-2 ml-2" >
      <v-toolbar elevation="11" dark :color="themeColor">
        <v-toolbar-title style="font-family:Poppins-Regular;font-weight:bold;font-size:24px">FMS Master</v-toolbar-title>
        <v-spacer></v-spacer>
        <!-- CSV Import Button -->
        <v-btn color="" dark @click="$refs.csvInput.click()">Import CSV</v-btn>
        <input type="file" ref="csvInput" accept=".csv" @change="handleFile" style="display:none" />
      </v-toolbar>

      <v-toolbar elevation="11" class="ml-3 mr-3 mb-3 mt-3" :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" >
        <v-row no-gutters class="mt-6">
          <v-col xs="12" sm="2" md="3" class="mr-1">
            <v-text-field v-model="Search" outlined dense prepend-inner-icon="mdi-magnify" label="Search Filing Code" :color="themeColor"
              clearable/>
          </v-col>
          <v-col xs="12" sm="5" md="3">
            <v-btn :color="themeColor" dark @click="getAllFilingMaster">Search</v-btn>
          </v-col>   
        </v-row>
      </v-toolbar>

      <v-card :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3" elevation="11" >
        <v-card-text>
          <v-row no-gutters >
            <v-col >
              <v-data-table :style="{'border': `1px solid ${themeColor}`,'font-family':'Poppins-Regular','width':'110%' }" height="50vh" :search="Search"
                :items-per-page="10" :headers="headers" :items="FilingMaster" sort-by="ID" dense
                class="elevation-12" mobile-breakpoint="0" fixed-header>
                <template v-slot:[`item.actions`]="{item}">
                  <v-btn small @dblclick="setDisabledBoss(item)" color="green" v-if="item.BOSS_linkage !== 0">
                    ENABLED
                  </v-btn>
                  <v-btn small v-else @dblclick="setDisabledBoss(item)" color="red">
                    DISABLED
                  </v-btn>
                </template>
              </v-data-table>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
      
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
  </div>
</template>

<script>
import axios from 'axios'

export default {
  data() {
    return {
      Search: "",
      loading: false,
      FilingMaster: [],
      headers: [
        { width:'15%', text: 'ID', align: 'center', sortable: false, value: 'ZUMEN_TITLE_ID' },
        { width:'15%', text: 'FILING CODE', align: 'center', sortable: false, value: 'HRD_FILING_CODE' },
        { width:'15%', text: 'ZUMEN TITLE ID', align: 'center', sortable: false, value: 'ZUMEN_TITLE_ID' },
        { width:'20%', text: 'ZUMEN TITLE NAME', align: 'center', sortable: false, value: 'ZUMEN_TITLE_NAME' },
        { width:'20%', text: 'BOSS LINKAGE', align: 'center', sortable: false, value: 'BOSS_linkage' },
        { width:'5%', text: 'Actions', align: 'center', sortable: false, value: 'actions' },
      ],
    }
  },
  mounted() {
    this.getAllFilingMaster();
  },
  methods: {
    async setDisabledBoss(item) {
      item.BOSS_linkage = item.BOSS_linkage === 0 ? 1 : 0;
      await axios.post(`${this.apiHRDAPPS79}FilingMaster/UpdateMaster`, item);
      this.getAllFilingMaster();
    },
    async getAllFilingMaster() {
      this.loading = true;
      try {
        const res = await axios.get(`${this.apiHRDAPPS79}getAllFMSMaster`);
        if (res.data) {
          this.FilingMaster = res.data;
          this.FilingMaster.sort((a, b) => a.BOSS_linkage - b.BOSS_linkage);
        }
      } catch (error) {
        console.error("Error fetching FilingMaster:", error);
      } finally {
        this.loading = false;
      }
    },
    handleFile(event) {
      const file = event.target.files[0];
      if (!file) return;

      if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
        alert("Please select a valid CSV file.");
        return;
      }

      this.loading = true;

      const reader = new FileReader();

      // Specify encoding for Japanese characters (Shift_JIS)
      reader.onload = (e) => {
        const text = e.target.result;
        const parsedData = this.parseCSV(text);
        this.importCSV(parsedData);
      };
      reader.onerror = () => {
        alert("Error reading file");
        this.loading = false;
      };

      reader.readAsText(file, 'Shift_JIS');
    },
    parseCSV(text) {
      const lines = text.trim().split(/\r\n|\n/);
      if (lines.length < 2) {
        alert("CSV file is empty or missing header");
        this.loading = false;
        return [];
      }

      const headers = lines[0].split(',').map(h => h.trim());

      const requiredHeaders = ['ZUMEN_TITLE_ID', 'HRD_FILING_CODE', 'ZUMEN_TITLE_NAME', 'BOSS_linkage'];
      const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));
      if (missingHeaders.length) {
        alert(`Missing required columns: ${missingHeaders.join(', ')}`);
        this.loading = false;
        return [];
      }

      const data = [];
      for (let i = 1; i < lines.length; i++) {
        const row = lines[i].split(',').map(cell => cell.trim());
        if (row.length !== headers.length) {
          continue; // Skip malformed row
        }
        const obj = {};
        headers.forEach((header, idx) => {
          obj[header] = row[idx];
        });
        data.push(obj);
      }
      return data;
    },
    async importCSV(parsedData) {
      if (!parsedData.length) {
        this.loading = false;
        return;
      }

      // Find max SORT_NO in current data (convert to number, ignore invalid)
      const maxSortNo = this.FilingMaster.reduce((max, item) => {
        const sortNo = Number(item.SORT_NO);
        return (!isNaN(sortNo) && sortNo > max) ? sortNo : max;
      }, 0);

      // Assign SORT_NO starting from maxSortNo + 1
      let nextSortNo = maxSortNo + 1;

      const formattedData = parsedData.map(row => ({
        ZUMEN_TITLE_ID: row.ZUMEN_TITLE_ID || '',
        HRD_FILING_CODE: row.HRD_FILING_CODE || '',
        ZUMEN_TITLE_NAME: row.ZUMEN_TITLE_NAME || '',
        specification: row.specification || '',
        BOSS_linkage: row.BOSS_linkage ? Number(row.BOSS_linkage) : 0,
        SORT_NO: `${nextSortNo++}`,
      }));
      console.log(formattedData);
      

      try {
        await axios.post(`${this.apiHRDAPPS79}InsertBulkMaster`, formattedData);
        alert("CSV data imported successfully!");
        this.getAllFilingMaster();
      } catch (error) {
        console.error("Error importing CSV data:", error);
        alert("Failed to import CSV data.");
      } finally {
        this.loading = false;
        this.$refs.csvInput.value = null;
      }
    }
  }
}
</script>

<style scoped>
/* Add any custom styles if needed */
</style>
