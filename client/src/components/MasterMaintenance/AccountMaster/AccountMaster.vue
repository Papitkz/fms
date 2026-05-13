<template>
  <div v-resize="onResize">
    <div :style="{ border: `2px solid ${themeColor}` }" class="mt-2 mr-2 ml-2">
      <!-- Toolbar Header -->
      <v-toolbar elevation="11" dark :color="themeColor">
        <v-toolbar-title style="font-family: Poppins-Regular; font-weight: bold; font-size: 24px">
          Account Master
        </v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn
          v-if="userInfoo.EmployeeCode === '40923'"
          class="mr-2"
          :color="themeColor"
          dark
          tile
          @click="deleteDuplicate"
          style="border: 1px solid white"
        >
          Delete Duplicate
        </v-btn>
        <v-btn :color="themeColor" dark tile @click="openActiveUsersDialog" style="border: 1px solid white">
          View Active Users
        </v-btn>
      </v-toolbar>

      <!-- Filter Toolbar -->
      <v-toolbar
        elevation="11"
        class="ml-3 mr-3 mb-3 mt-3"
        :style="{
          color: 'white',
          borderRadius: '28px',
          border: `2px solid ${themeColor}`
        }"
      >
        <v-row no-gutters class="mt-6">
          <v-col xs="12" sm="2" md="3" class="mr-1">
            <v-text-field
              style="font-family: Poppins-Regular"
              outlined
              dense
              prepend-inner-icon="mdi-magnify"
              label="Search Here"
              :color="themeColor"
              clearable
              v-model="searchQuery"
            />
          </v-col>
          <v-col xs="12" sm="2" md="3" class="mr-1" v-if="currentGroup === 'HRD'">
            <v-autocomplete
              style="font-family: Poppins-Regular"
              outlined
              dense
              label="Filter Department"
              :color="themeColor"
              clearable
              v-model="departmentFilter"
              :items="allEmployees"
              item-text="DepartmentName"
            />
          </v-col>
          <v-col xs="12" sm="2" md="2">
            <v-btn
              :color="themeColor"
              dark
              @click="toggleGroup"
            >
              {{ currentGroup }}
            </v-btn>
          </v-col>
        </v-row>
      </v-toolbar>

      <!-- Data Table -->
      <v-card
        :style="{
          color: 'white',
          borderRadius: '28px',
          border: `2px solid ${themeColor}`
        }"
        class="ml-3 mr-3 mb-3 mt-3"
        elevation="11"
      >
        <v-card-text>
          <div v-if="currentGroup === 'HRD'">
            <v-data-table
              :style="{
                border: `1px solid ${themeColor}`,
                fontFamily: 'Poppins-Regular',
                width: '110%'
              }"
              height="50vh"
              :search="searchQuery"
              :items-per-page="10"
              :items="filteredEmployees"
              :headers="headers"
              dense
              class="elevation-12"
              mobile-breakpoint="0"
              fixed-header
            >
              <template v-slot:[`item.actions`]="{ item }">
                <v-btn
                  icon
                  :color="themeColor"
                  @click="viewAccountDetails('Edit Account', item)"
                  :disabled="!canEdit(item)"
                >
                  <v-icon>mdi-pencil-box-multiple</v-icon>
                </v-btn>
                <v-btn
                  icon
                  color="red"
                  @click="deleteAccount(item)"
                  :disabled="!canDelete(item)"
                >
                  <v-icon>mdi-delete-variant</v-icon>
                </v-btn>
              </template>
            </v-data-table>
          </div>
          <div v-else>
            <v-data-table
              :style="{
                border: `1px solid ${themeColor}`,
                fontFamily: 'Poppins-Regular',
                width: '110%'
              }"
              height="50vh"
              :search="searchQuery"
              :items-per-page="10"
              :headers="japaneseHeaders"
              dense
              :items="japaneseEmployees"
              class="elevation-12"
              mobile-breakpoint="0"
              fixed-header
            />
          </div>
        </v-card-text>
      </v-card>
    </div>

    <!-- Loading Overlay -->
    <div class="text-center">
      <v-overlay :value="isLoading" color="black">
        <div class="loading-wrapper">
          <div v-for="i in 8" :key="i" class="loading-rect" :style="{ '--i': i }"></div>
        </div>
      </v-overlay>
    </div>

    <!-- Dialog Components -->
    <view-account-dialog
      :dialog="accountDialog"
      :title="accountDialogTitle"
      :account-details="accountDetails"
      @closeAccountDialog="closeAccountDialog"
    />
    <active-users-dialog
      :users="activeUsers"
      :dialog="activeUsersDialog"
      @close="closeActiveUsersDialog"
    />
  </div>
</template>

<script>
import _ from 'lodash';
import axios from 'axios';
import viewAccountDialog from './AccountMasterDialog/viewAccountDialog.vue';
import ActiveUsersDialog from './AccountMasterDialog/ActiveUsersDialog.vue';

export default {
  components: { viewAccountDialog, ActiveUsersDialog },
  data() {
    return {
      searchQuery: '',
      departmentFilter: '',
      allEmployees: [],
      currentGroup: 'HRD',
      isLoading: false,
      accountDialog: false,
      accountDetails: {},
      accountDialogTitle: '',
      headers: [
        { width: '15%', text: 'Employee Code', align: 'center', sortable: false, value: 'EmployeeCode' },
        { width: '15%', text: 'Employee Name', align: 'center', sortable: false, value: 'EmployeeName' },
        { width: '15%', text: 'Department Name', align: 'center', sortable: false, value: 'DepartmentName' },
        { width: '15%', text: 'Section Name', align: 'center', sortable: false, value: 'SectionName' },
        { width: '15%', text: 'Team Name', align: 'center', sortable: false, value: 'TeamName' },
        { width: '8%', text: 'Actions', align: 'center', sortable: false, value: 'actions' }
      ],
      japaneseHeaders: [
        { width: '15%', text: 'Employee Code', align: 'center', sortable: false, value: 'IchijoEmployeeCode' },
        { width: '15%', text: 'English Name', align: 'center', sortable: false, value: 'EnglishName' },
        { width: '15%', text: 'Japanese Name', align: 'center', sortable: false, value: 'JapaneseNameKana' },
        { width: '15%', text: 'Email Address', align: 'center', sortable: false, value: 'EmailAddress' },
        { width: '15%', text: 'HRD Employee Code', align: 'center', sortable: false, value: 'HrdEmployeeCode' }
      ],
      activeUsersDialog: false,
      activeUsers: [],
      japaneseEmployees: [],
      duplicateEmployees: []
    };
  },
  computed: {
    filteredEmployees() {
      if (this.departmentFilter) {
        return this.allEmployees.filter(employee => employee.DepartmentName === this.departmentFilter);
      }
      return this.allEmployees;
    }
  },
  mounted() {
    this.loadAllAccounts();
    this.loadJapaneseEmployees();
  },
  methods: {
    // Account Management
    async loadAllAccounts() {
      this.isLoading = true;
      try {
        const response = await axios.get(`${this.apiFSPCAD14}AccountMaster/GetAllAccountsNEW`);
        if (response.data) {
          this.processEmployeeData(response.data);
        }
      } catch (error) {
        console.error('Error loading accounts:', error);
        this.$vToastify.error('Failed to load accounts');
      } finally {
        this.isLoading = false;
      }
    },

    processEmployeeData(data) {
      this.duplicateEmployees = [];
      this.allEmployees = data.filter((employee, index, self) => {
        const firstIndex = self.findIndex(e => e.EmployeeCode === employee.EmployeeCode);
        const isDuplicate = firstIndex !== index;
        if (isDuplicate) {
          this.duplicateEmployees.push(employee);
        }
        return !isDuplicate;
      });

      // Sort by department name
      this.allEmployees = _.orderBy(this.allEmployees, ['DepartmentName'], ['asc']);

      // Set default department filter
      if (this.allEmployees.length > 0) {
        this.departmentFilter = this.allEmployees[0].DepartmentName;
      }
    },

    async loadJapaneseEmployees() {
      try {
        const response = await axios.get(`http://hv12-hrd41/jamasterlist/api/getdata`);
        if (response.data) {
          this.japaneseEmployees = response.data;
        }
      } catch (error) {
        console.error('Error loading Japanese employees:', error);
        this.$vToastify.error('Failed to load Japanese employees');
      }
    },

    // Group Switching
    toggleGroup() {
      this.currentGroup = this.currentGroup === 'HRD' ? 'JAPAN' : 'HRD';
      this.departmentFilter = this.currentGroup === 'HRD' ? this.userInfoo.DepartmentName : '';
    },

    // Dialog Management
    openActiveUsersDialog() {
      this.activeUsersDialog = true;
      this.loadActiveUsers();
    },

    closeActiveUsersDialog() {
      this.activeUsersDialog = false;
    },

    async loadActiveUsers() {
      try {
        const date = new Date().toISOString().slice(0, 10);
        const response = await axios.get(`${this.apiFSPCAD14}AccountMaster/gettUserID/${date}`);
        this.activeUsers = response.data;
      } catch (error) {
        console.error('Error loading active users:', error);
        this.$vToastify.error('Failed to load active users');
      }
    },

    viewAccountDetails(title, item) {
      this.accountDialogTitle = title;
      this.accountDetails = item;
      this.accountDialog = true;
    },

    closeAccountDialog() {
      this.accountDialog = false;
      this.loadAllAccounts();
    },

    // Permission Checks
    canEdit(item) {
      return this.userInfoo.EmployeeCode === '40923' || 
             this.userInfoo.DepartmentName === item.DepartmentName;
    },

    canDelete(item) {
      return this.userInfoo.EmployeeCode === '40923' || 
             this.userInfoo.DepartmentName === item.DepartmentName;
    },

    // Account Actions
    async deleteAccount(item) {
      const confirmed = await this.$vToastify.prompt({
        body: 'You want to Delete?',
        answers: { Yes: true, No: false }
      });

      if (confirmed) {
        try {
          await axios.post(`${this.apiHRDAPPS79}AccountMaster/Delete`, item);
          this.$vToastify.success('Successfully Deleted');
          this.loadAllAccounts();
        } catch (error) {
          console.error('Error deleting account:', error);
          this.$vToastify.error('Failed to delete account');
        }
      }
    },

    async deleteDuplicate() {
      if (this.duplicateEmployees.length === 0) {
        this.$vToastify.info('No duplicates to delete');
        return;
      }

      try {
        await axios.post(`${this.apiHRDAPPS79}AccountMaster/DeleteMultiple`, this.duplicateEmployees);
        this.$vToastify.success('Duplicates deleted successfully');
        this.loadAllAccounts();
      } catch (error) {
        console.error('Error deleting duplicates:', error);
        this.$vToastify.error('Failed to delete duplicates');
      }
    }
  }
};
</script>

<style>
.loading-wrapper {
  position: absolute;
  top: 0;
  left: -30px;
  width: 100%;
  height: 100%;
  min-width: 80px;
  min-height: 80px;
  display: flex;
  justify-content: center;
  flex-direction: column;
  gap: 10px;
}

.loading-rect {
  position: absolute;
  width: 70px;
  height: 70px;
  border: 2px solid white;
  border-radius: 5px;
  transform: rotate(calc(var(--i) * 105deg)) scale(0);
  animation: scale 1s ease-in-out calc(var(--i) * 0.5s) infinite alternate;
  box-shadow: 1px 1px 10px rgba(1, 9, 8, 0.479);
}

@keyframes scale {
  from {
    transform: scale(0) rotate(calc(var(--i) * 35deg));
  }
  to {
    transform: scale(1) rotate(calc(var(--i) * 35deg));
  }
}
</style>