<template>
  <div>
    <v-dialog v-model="Dialog" persistent width="550px" transition="scale-transition">
      <v-card :style="{'border': `2px solid ${themeColor}` }">
        <v-toolbar style="font-family:Poppins-Regular" dark dense :color="themeColor">{{Title}}<v-spacer/><v-icon @click="close()">mdi-close</v-icon> </v-toolbar>
          <v-card-text>
            <v-row>
              <v-col cols="4"><v-img :style="{'border': `2px solid ${themeColor}` }"
               width="130px" :src="`http://hrd-adminweb/photos/${EditAccountObj.EmployeeCode}.jpg`"></v-img></v-col>
              <v-col>
               <v-autocomplete :item="'./'"  outlined dense label="User Access"  :color="themeColor"
               v-model="EditAccountObj.UserAccessRights" :items="['User','Admin','Master']"/>
               <v-text-field :readonly="Title == 'Edit Account'" outlined dense label="Employee Code" :color="themeColor"
              v-model="EditAccountObj.EmployeeCode"/>
              </v-col>
            </v-row>
            <v-row class="mt-2">
              <v-col>
                <v-text-field :readonly="Title == 'Edit Account'" outlined dense label="Employee Name"  :color="themeColor"
                 v-model="EditAccountObj.EmployeeName"/>
              </v-col>
            </v-row>
            <v-row class="mt-n6">
              <v-col>
            <v-text-field  outlined dense label="Department Name" :color="themeColor"
              v-model="EditAccountObj.DepartmentName" />
            <v-text-field :readonly="Title == 'Edit Account'" outlined dense label="Section Name" :color="themeColor"
              v-model="EditAccountObj.SectionName"/>
               <v-text-field outlined dense label="Ip Address" :color="themeColor"
              v-model="EditAccountObj.IpAddress"/>
              </v-col>
            </v-row>
          </v-card-text>
          <v-card-actions class="mt-n8">
            <v-btn block :color="themeColor" class="white--text" tile @click="UpdateAccount()" >
              <v-icon color="white">mdi-content-save-move</v-icon>Update</v-btn>
          </v-card-actions>
      </v-card>
    </v-dialog>
    
  </div>
</template>

<script>
import axios from 'axios'
export default {
  props:['Dialog',"Title","AccountDetails","closeAccountDetails, closeAccountDialog"],
  data() {
    return {
      EditAccountObj:{},
      DisabledButton:false
      
    }
  },

  watch: {
    Dialog() {
      this.EditAccountObj = this.AccountDetails
    }
  },
  methods: {
    close() {
      
      this.$emit('closeAccountDialog')
    },
    UpdateAccount(){
      this.DisabledButton = true
      this.$vToastify.prompt({
      body: "You want to Update?",
        answers: { Yes: true, No: false }
      }).then(value => {
        if (value) {
          if(value == true){ 
          setTimeout(() => {
          axios.post(`${this.apiHRDAPPS79}AccountMaster/insertt`, {Database:this.EditAccountObj}).then((res)=>{
              if(res.data){
                this.EditAccountObj._id = res.data.id
                this.EditAccountObj._rev = res.data.rev
                this.$vToastify.success("Successfully Update");
                this.close();
              }
          
             return false
            })
          }, 900);
          }
           
        }else{
            this.DisabledButton = false
            this.$vToastify.error("Cancelled !");
          }
    }) 

    }
  },

}
</script>

<style>

</style>