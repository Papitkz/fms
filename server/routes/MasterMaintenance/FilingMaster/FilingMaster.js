const express = require("express");
const mysql = require("mysql");
const cors = require("cors");
const bodyParser = require("body-parser");
const moment = require("moment");
const router = express.Router();
const _ = require("lodash");
const Excel = require("exceljs");
const mssql = require("mssql");
router.use(cors()); 
router.use(express.json({ limit: "50mb" }));
router.use(express.urlencoded({ limit: "50mb", extended: true }));
router.use(express.json())
const logger = require('../../ErrorLogs/ErrorLogs').logger;
const nano = require('nano')

//COUCHDB CONNECTIONS
const FILEMANAGEMENTFSPCAD14 = nano('http://root:admin@10.168.64.166:5984').db.use(`filemanagement_new`)
const FILEMANAGEMENT79DB = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_master_maintenance`)

//INSERT ROUTE
router.post("/UpdateMaster", async (req, res) => {
  console.log(req.body);
  try {
    const existingDoc = await FILEMANAGEMENT79DB.get(req.body._id);
    console.log(existingDoc._id);
    const result = await FILEMANAGEMENT79DB.insert(req.body);
    res.send(result);
    
  } catch (error) {
    logger.error(error);
    const result = await FILEMANAGEMENT79DB.insert(req.body);
    req.body._id = result._id;
    req.body._rev = result._rev;
    res.send(result);
  }
});

router.post("/Insert", (req, res) => {
  FILEMANAGEMENTFSPCAD14.insert(req.body).then((rec) => {
    res.send(rec);
  });
});


//DELETE ROUTE
router.post('/deleteItem',(req,res)=>{
  FILEMANAGEMENTFSPCAD14.destroy(req.body._id,req.body._rev).then(rec=>{
    console.log(rec)
    res.send('Deleted')
  })
})
router.post('/deleteAll',(req,res)=>{
  console.log(req.body,"req.body")
  let toDeleteArr = req.body
  toDeleteArr.map(r=>{
      r._deleted = true
      return r
  })
  FILEMANAGEMENTFSPCAD14
  .bulk({ docs: toDeleteArr })
  .then(body=>{
      console.log(body,"body")
      res.send(body)
  })
})

//FETCHING ROUTE
router.get(`/GetAllFilingData`, (req, res) => {
  FILEMANAGEMENTFSPCAD14.view('FilingMaster','Filing',{
      include_docs: true
    }).then(body => {
      let data = body.rows.map(r=>{return r.doc})
      res.send(data)
    })
})
router.get(`/GetAllFilingDataHRD`, (req, res) => {
  FILEMANAGEMENTFSPCAD14.view('FilingMasterHRD','FilingForHrd',{
    include_docs: true
  }).then(body => {
    let data = body.rows.map(r=>{return r.doc})
    res.send(data)
  })
})


module.exports = router;