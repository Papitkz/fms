<template>
  <div>
    <v-dialog v-model="Dialog" persistent width="950px" transition="scale-transition">
        <v-card>
             <v-toolbar  dense :color="themeColor" dark>{{Title}}<v-spacer/><v-icon @click="close()">mdi-close</v-icon></v-toolbar>
            <v-card-text>
                <v-row class="mt-2">
                    <v-col>
                        <v-card elevation="11" :style="[{'border': `2px solid ${themeColor}`}]">
                        <v-toolbar dense style="font-family:Poppins-Regular;border-bottom:1px solid #1D7897"><v-spacer/>Assigned To<v-spacer/></v-toolbar>
                            <v-data-table dense :items="Item.assignedTo"  hide-default-footer height="150px">
                            <template v-slot:body="{items}">
                                <tbody>
                                    <tr v-for="(item,i) in items" :key="i">
                                        <td class="text-center" style="font-family:Poppins-Regular" :color="themeColor">{{item.Section}}</td>
                                        <td class="text-center" style="font-family:Poppins-Regular" :color="themeColor">{{item.Team}}</td>
                                    </tr>
                                </tbody>
                            </template>
                            </v-data-table>
                        </v-card>
                    </v-col>
                     <v-col>
                        <v-card elevation="11" :style="[{'border': `2px solid ${themeColor}`}]">
                            <v-toolbar dense style="font-family:Poppins-Regular;border-bottom:1px solid #1D7897"><v-spacer/>Suppliers<v-spacer/></v-toolbar>
                            <v-data-table dense :items="Item.suppliers"  hide-default-footer height="150px">
                            <template v-slot:body="{items}">
                                <tbody>
                                    <tr v-for="(item,i) in items" :key="i">
                                        <td class="text-center" style="font-family:Poppins-Regular" :color="themeColor">{{item.productID}}</td>
                                        <td class="text-center" style="font-family:Poppins-Regular" :color="themeColor">{{item.productName}}</td>
                                    </tr>
                                </tbody>
                            </template>
                            </v-data-table>
                        </v-card>
                    </v-col>
                </v-row>
            </v-card-text>
        </v-card>
     </v-dialog>
  </div>
</template>

<script>
export default {
    props:['Dialog','closeItem','Title','Item'],
    data() {
        return {
            
        }
    },
    watch: {
        Dialog() {
            console.log(this.Item)
        }
    },
    methods: {
        close() {
            this.$emit('closeItem')
        }
    },

}
</script>

<style scoped>
/* tr:nth-child(even) {
  background-color: #c5dee6;
} */
tr:hover {
  background-color: #1D7897;
  color:black !important;
}


</style>