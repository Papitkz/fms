<template>
    <div>
      <v-dialog width="1150px" persistent v-model="activeUsersDialog" transition="scale-transition">
        <v-card>
          <v-toolbar :color="themeColor" style="font-family:Poppins-Regular">
            <h2 class="white--text mt-4">List Of Active User's</h2>
            <v-spacer />
            <v-icon @click="close()" color="white">mdi-close</v-icon>
          </v-toolbar>
          <v-card-text>
            <br>
            <v-menu
              ref="showDatePicker"
              v-model="showDatePicker"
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
                  v-model="selectedDate"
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
                v-model="selectedDate"
                no-title
                @input="showDatePicker = false; getUsersPerDate()"
              />
            </v-menu>
            <v-data-table :headers="headers" :items="localActiveUsers" height="50vh" fixed-header style="font-family:Poppins-Regular">
              <template v-slot:[`item.img`]="{ item }">
                <v-avatar>
                  <v-img :style="[{'border': `2px solid ${themeColor}`}]" width="50px" :src="`http://hrd-adminweb/photos/${item.EmployeeCode}.jpg`" />
                </v-avatar>
              </template>
              <template v-slot:[`item.actions`]="{ item }">
                <v-icon color="red" @click="openVnc(item)">mdi-account-arrow-left-outline</v-icon>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-dialog>
    </div>
</template>
<script>
import _ from 'lodash';
import axios from 'axios';

export default {
  props: ['closeListOfActiveUsers', 'activeUsersDialog', 'ActiveUsers'],
  data() {
    return {
      headers: [
        { width: '5%', text: 'Image', align: 'center', sortable: false, value: 'img' },
        { width: '15%', text: 'Employee Code', align: 'center', sortable: false, value: 'EmployeeCode' },
        { width: '15%', text: 'Employee Name', align: 'center', sortable: false, value: 'EmployeeName' },
        { width: '25%', text: 'Department', align: 'center', sortable: false, value: 'DepartmentName' },
        { width: '10%', text: 'Ip Address', align: 'center', sortable: false, value: 'ipAddress' },
        { width: '5%', text: 'Actions', align: 'center', sortable: false, value: 'actions' },
      ],
      previousUsersList: [], // Array to store previous users list
      usersList: [],
      selectedDate: new Date().toISOString().slice(0, 10),
      showDatePicker: false,
      localActiveUsers: [] // Local copy of ActiveUsers
    };
  },
  mounted() {
    this.getListofActive();
    this.previousUsersList = [...this.listOfActiveUsers];
    // Initialize localActiveUsers with the prop value
    this.localActiveUsers = [...this.ActiveUsers];
  },
  watch: {
    dialog() {
      this.getListofActive();
    },
    ActiveUsers: {
      handler(newVal) {
        // Update localActiveUsers when ActiveUsers prop changes
        this.localActiveUsers = [...newVal];
      },
      deep: true
    },
    listOfActiveUsers: _.debounce(function(newVal, oldVal) {
      this.compareLists(newVal, oldVal);
    }, 500)
  },
  methods: {
    async getUsersPerDate() {
      this.loading = true
      this.localActiveUsers = [];
      let result = await axios.get(`${this.apiFSPCAD14}AccountMaster/gettUserID/${this.selectedDate}`)
      this.loading = false
      this.localActiveUsers = result.data;
    },
    async openVnc(item) {
      let res = await axios.get(`${this.apiHRDAPPS79}openvnc/${item.ipAddress}`);
      console.log(res.data);
    },
    getListofActive() {
      this.usersList = this.listOfActiveUsers.sort((a, b) => {
        if (a.departmentName < b.departmentName) {
          return -1;
        }
        if (a.departmentName > b.departmentName) {
          return 1;
        }
        return 0;
      });
    },
    compareLists(newList, oldList) {
      const addedUsers = newList.filter(user => !oldList.some(oldUser => oldUser.idNumber === user.idNumber));
      if (addedUsers.length > 0) {
        addedUsers.forEach(() => {
          // Customize this alert according to your needs
          // this.$vToastify.success(`${user.name} has logged in.`);
          // console.log(`${user.name} has logged in.`);
        });
      }
      // Update previousUsersList with the new list
      this.previousUsersList = [...newList];
    },
    close() {
      this.$emit('closeListOfActiveUsers', 'forreload');
    }
  }
};
</script>