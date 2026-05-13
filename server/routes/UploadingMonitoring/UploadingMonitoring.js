const express = require("express");
const mysql = require("mysql");
const cors = require("cors");
const bodyParser = require("body-parser");
const moment = require("moment");
const router = express.Router();
const _ = require("lodash");
const Excel = require("exceljs");
const mssql = require("mssql");
router.use(cors()); //Cross-Origin Resource Sharing (CORS)
router.use(express.json({ limit: "50mb" }));
router.use(express.urlencoded({ limit: "50mb", extended: true }));
router.use(express.json())
const logger = require('../ErrorLogs/ErrorLogs').logger;
const nano = require('nano')
//COUCHDB CONNECTIONS
const FILEMANAGEMENTFSPCAD14 = nano('http://root:admin@10.168.64.166:5984').db.use(`filemanagement_new`)
const FILEMANAGEMENTHRDAPPS79 = nano('http://admin:root@10.168.71.99:5984').db.use(`file_management_system`)

//KNEX CONNECTION
var knex = require('knex')({
    client: 'mssql',
    connection: {
      host: 'HRDSQL',
      user: 'sa',
      password: '81at84',
      database: 'HrdInformationService',
      requestTimeout: 60000,
      options:{
        enableArithAbort: false,
         encrypt: false
      }
    },
})
  
router.get('/getConstructionName/:code',(req,res)=>{
      let code = req.params.code
      let sql = `
      SELECT ConstructionCode,
      ConstructionName, NameCode
      FROM Constructions 
      WHERE ConstructionCode = '${code}' 
    `
    knex.raw(sql).then(rec=>{
          if(rec[0]){
          res.send(rec)
          }
          else {
            res.send(['No Available Data'])
          }
      })
})
router.get('/getConstructionName1/:code',(req,res)=>{
      let code = req.params.code
      let sql = `
      SELECT ConstructionCode,
      ConstructionName, NameCode
      FROM Constructions 
      WHERE NameCode =  '${code}' 
    `
    knex.raw(sql).then(rec=>{
          if(rec[0]){
          res.send(rec)
          }
          else {
            res.send(['No Available Data'])
          }
      })
})
router.get(`/GetAllFilingFiles`, (req, res) => {
  FILEMANAGEMENTHRDAPPS79.view('UploadedFiles','FilingFiles',{
    include_docs: true
  }).then(body => {
    let data = body.rows.map(r=>{return r.doc})
    res.send(data)
  })
})
router.post("/Insert", (req, res) => {
  FILEMANAGEMENTFSPCAD14.insert(req.body).then((rec) => {
    res.send(rec);
  });
});
router.post("/Delete", async (req, res) => {
  try {
    const rec1 = await FILEMANAGEMENTFSPCAD14.destroy(req.body._id, req.body._rev);
    const rec2 = await FILEMANAGEMENTFSPCAD14.destroy(req.body._id, req.body._rev);
    res.send({ rec1, rec2 });
  } catch (error) {
logger.error(error);
    res.status(500).send(error.message);
  }
});
router.get('/GetCustomerCode/:ConstructionCode', (req, res) => {
  let CustomerCode = req.params.ConstructionCode
  FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getUploadedControlNumberLatest', { include_docs: true, key: [`${CustomerCode}`] }).then(body => {
    let toSend = body.rows.map(data => data.doc)
    res.send(toSend)
  })
})


//Delete Item - Plan Monitoring
router.post("/deleteItemTrial", async (req, res) => {
  try {
    for (let i = 0; i < req.body.length; i++) {
      const item = req.body[i];
      console.log(`Deleted item at index ${i}:`, item);
    }
    res.sendStatus(200); 
  } catch (error) {
    logger.error(error);
    console.error("Error inserting data:", error);
    res.sendStatus(500); 
  }
});


module.exports = router;