<template>
  <div  v-resize="onResize">
    <div :style="{'border': `2px solid ${themeColor}` }" class="mt-2 mr-2 ml-2" >
      <v-toolbar elevation="11" dark :color="themeColor">
        <v-toolbar-title style="font-family:Poppins-Regular;font-weight:bold;font-size:24px">Product Category</v-toolbar-title>
          <v-spacer></v-spacer>
        <!-- <v-btn  :color="themeColor" dark>Add</v-btn> -->
      </v-toolbar>

      <v-toolbar elevation="11" class="ml-3 mr-3 mb-3 mt-3" :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" >
        <v-row no-gutters class="mt-6">
           <v-col xs="12" sm="2" md="3" class="mr-1">
            <v-text-field v-model="Search" outlined dense prepend-inner-icon="mdi-magnify" label="Search Product Category" :color="themeColor"
              clearable/>
               </v-col>
                <v-col xs="12" sm="2" md="3" class="mr-1">
                <v-autocomplete v-model="Search"  outlined dense label="Select Department" :color="themeColor" :items="ProductCategories" item-text="department"
                 clearable/>
               </v-col>
              <v-col xs="12" sm="5" md="3">
            <v-btn :color="themeColor" dark>Search</v-btn>
          </v-col>   
        </v-row>
      </v-toolbar>

      <v-card :style="{ 'color': 'white', 'border-radius': '28px', 'border': `2px solid ${themeColor}`}" class="ml-3 mr-3 mb-3 mt-3" elevation="11" >
        <v-card-text>
          <v-data-table  style="border:1px solid #1D7897;width: 100%;font-family: Poppins-Regular" height="50vh" :search="Search"
          :headers="headers"  :items="ProductCategories"   :items-per-page="10" dense
          class="elevation-12" mobile-breakpoint="0"  fixed-header>
          <template  v-slot:[`item.productType`]="{ item }">
            <v-chip  :color="getColor(item.productType)" dark label style="border-radius:0%">
              {{ item.productType }}
            </v-chip>
          </template>
           <template  v-slot:[`item.actions`]="{item }">
            <v-btn style icon :color="themeColor" @click="viewItem(item)"><v-icon>mdi-dots-horizontal-circle-outline</v-icon></v-btn>
          </template>
          </v-data-table>
        </v-card-text>
      </v-card>
    </div>
    <view-dialog :Dialog="Dialog" @closeItem="closeItem" :Title="Title" :Item="Item"/>

   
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
        <div  style = '--i : 8; background-color : #0fe0b7' class="rect"></div>
        </div>
        </v-overlay>
      </center>
    </div>



  </div>
</template>

<script>
import _ from 'lodash'
import axios from 'axios'
import viewDialog from './ProductCategoryDialog/viewDialog.vue';
export default {
  components: { viewDialog },
    data() {
        return {
          Department:"",
          Search:"",
          Item:"",
          Title:"",
          Dialog:"",
          ProductCategories:[],
          loading:false,
          headers: [
          { width:'22%', text: 'Product ID',align: 'center', sortable: false,value: 'productID', },
          { width:'22%', text: 'Product Name',align: 'center', sortable: false,value: 'productName', },
          { width:'22%', text: 'Department Name',align: 'center', sortable: false,value: 'department', },
          { width:'22%', text: 'Product Type',align: 'center', sortable: false,value: 'productType', },
          { width:'8%', text: 'Actions',align: 'center', sortable: false,value: 'actions', }, 
          ],
           
        }
    },
    mounted () {
        this.GetAllPcmsProduct();
    },
   
    methods: {
      viewItem(item){
      this.Item = item
      this.Title = item.productID
      this.Dialog = true
    },
    closeItem(){
      this.Dialog = false
    },
      getColor (productType) {
        if (productType == 'main') return '#1D7897'
        else return 'green'
      },
      GetAllPcmsProduct() {
        this.loading = true
        axios.get(`${this.apiFSPCAD14}SharedApi/getAfterKakouiraiProdCategory`).then((res)=>{
          if(res.data){
            this.ProductCategories = _.orderBy(res.data , ['department'],['asc'])
            this.loading = false

          }
      })
    }
    },

}
</script>

<style >

.theme--light.v-data-table
  > .v-data-table__wrapper
  > table
  > thead
  > tr:last-child
  > th {
  border-bottom: thin solid rgba(0, 0, 0, 0.12);
  background-color: #1D7897;
  font-size: 15px !important;
  color: white;
  font-family:'Poppins-Regular'
}

/* tr:nth-child(even) {
  background-color: #c5dee6;
}  */

/* //!loading */
div.wrapper { 
    position : absolute;
    top : 0px;
    left : -30px;
    width : 100%;
    height : 100%;
    min-width: 80px;
    min-height: 80pax;
    display: flex;
    justify-content: center;
    /* align-items: center; */
    flex-direction: column;
    gap: 10px;
}
div.rect { 
    position : absolute;
    width : 70px;
    height : 70px;
    border : 2px solid white;
    border-radius: 5px;
    transform :rotate(calc(var(--i) * 105deg)) scale(0);
    animation: scale 1s ease-in-out calc(var(--i) * 0.5s) infinite alternate ;
    box-shadow: 1px 1px 10px rgba(1, 9, 8, 0.479);
}

@keyframes scale {
    from { 
        transform : scale(0) rotate(calc(var(--i) * 35deg));
    }to {
        transform: scale(1) rotate(calc(var(--i) * 35deg));;
    }
}
</style>