<template>
  <div class="tryer">
   <center>
     <v-img width="35%" src="../assets/404.png"/>
     <h1 style=" font-family: Poppins-Regular; font-size:44px">We can't find that page</h1>
        <h2>
            <p class="mt-4" style=" font-family: Poppins-Regular; font-size:24px"> 
            We're fairly sure that page used to be here, but seems to have gone missing.
            We do apologize on it's behalf.
         </p>
        </h2> 
        <v-btn width="25%" @click="gotoHome()" :color="themeColor" class="white--text"
         x-large tile style=" font-family: Poppins-Regular;"><v-icon>mdi-home</v-icon>BACK TO HOME</v-btn>
   </center>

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

export default {
    data() {
        return {
            loading:false
        }
    },
    methods: {
        gotoHome() {
        this.loading = true;
           setTimeout(() => {
           this.loading = false;
           this.$router.push("/");
        }, 1600);     
        }
    },

}
</script>

<style>
.tryer{
    margin-top :3% !important;
}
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