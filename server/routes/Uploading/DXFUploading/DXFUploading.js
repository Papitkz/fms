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
const logger = require('../../ErrorLogs/ErrorLogs').logger;
const multer = require('multer')
const fs = require('fs-extra')
const nano = require('nano')

//!--------------COUDB CONNECTIONS -------------
//*--------------COUDB CONNECTIONS -------------
const FILEMANAGEMENTFSPCAD14 = nano('http://root:admin@10.168.64.166:5984').db.use(`filemanagement_new`)
const FILEMANAGEMENT79DB = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_system`)


let url = "http://10.11.1.166/bossservice2/rest/zumen/registForHrd"
const rp = require('request-promise');

var knex2 = require('knex')({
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

//!*--------------MYSQL CONNECTIONS -------------
//!*--------------MYSQL CONNECTIONS -------------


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

//!*-------------SQL ROUTES--------------------
//!*-------------SQL ROUTES--------------------
router.get('/getConstructionName/:code',(req,res)=>{
    let code = req.params.code
    let sql = `
    SELECT ConstructionCode,
    ConstructionName 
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

//!*-------------COUCH DB FUNCTION --------------------
//!*-------------COUCH DB  FUNCTION --------------------

router.get(`/GetAllFilingFiles`, (req, res) => {
  FILEMANAGEMENTFSPCAD14.view('UploadedFiles','FilingFiles',{
      include_docs: true
    }).then(body => {
      let data = body.rows.map(r=>{return r.doc})
      res.send(data)
    })
  })

  //FSPCAD14 FOR COMMENT 02-21
// router.post("/Insert", (req, res) => {
//   FILEMANAGEMENTFSPCAD14.insert(req.body).then((rec) => {
//     res.send(rec);
//   });
// });

// HRDAPPS79 FOR UNCOMMENT 02-21
router.post("/Insert", (req, res) => {
  FILEMANAGEMENT79DB.insert(req.body).then((rec) => {
    res.send(rec);
  });
});

  router.post("/Delete",(req,res)=>{
    FILEMANAGEMENTFSPCAD14.destroy(req.body._id, req.body._rev).then((rec)=>{
      res.send(rec);
    })
  })

  router.get(`/GetAllDeletedData`, (req, res) => {
    FILEMANAGEMENTFSPCAD14.view('UploadedFiles','DeletedPlans',{
      include_docs: true
    }).then(body => {
      let data = body.rows.map(r=>{return r.doc})
      res.send(data)
    })
  })
  
//!*-------------UPLOADING FUNCTION --------------------
//!*-------------UPLOADING FUNCTION --------------------

const storage = multer.diskStorage(
  {
    destination: (req, files, cb,) => {
     let myData = JSON.parse(req.body.myData);
     let dir ='', dir2 = '' 
    //  dir =  `\\\\hrdapps60\\FileManagement(Filing)\\DXFFiles\\${myData.FilingCode}\\${myData.ConstructionCode}\\${myData.directoryTime}`
    //  dir2 =   `\\\\hrdapps60\\FileManagement(Filing)\\DXFFiles(Removed_Plan)\\${myData.FilingCode}\\${myData.ConstructionCode}\\${myData.directoryTime}`
       dir =  `\\\\hrdapps72\\FileManagement(Filing)\\DXFFiles\\${myData.FilingCode}\\${myData.ConstructionCode}\\${myData.directoryTime}`
     dir2 =   `\\\\hrdapps72\\FileManagement(Filing)\\DXFFiles(Removed_Plan)\\${myData.FilingCode}\\${myData.ConstructionCode}\\${myData.directoryTime}`
     fs.mkdirSync(dir, { recursive: true })
     fs.mkdirSync(dir2, { recursive: true })
     return cb(null,dir,dir2)
     },
     filename: function ( req, files, cb ) {
     cb(null, files.originalname)
     
   }
 }
);

const upload = multer({storage: storage});

router.post('/submitfilingform', upload.array('files',), async (req, res) => {
  try {
      let tosendClient = false;
      let myData = JSON.parse(req.body.myData);
      let arrSave = await Promise.all(req.files.map(async (files) => {
          let toSave = {
              FilingCodefile: myData.FilingCode,
              ConstructionCode: files.originalname.substring(0, 12),
              FileName: files.originalname,
              FilingCode: myData.FilingCode,
              BossCode: myData.FilingCode,
              Directory: myData.Directory,
              FilingMark: myData.FilingMark,
              UserProcess: myData.UserProcess,
              PlanTitle: myData.PlanTitle,
              SORT_NO: myData.SORT_NO,

              //!HRDAPPS 72 = FILE SERVER
              // Server: `\\\\hrdapps72\\FileManagement(Filing)\\DXFFiles\\${myData.FilingCode}\\${myData.ConstructionCode}\\${myData.directoryTime}\\${files.originalname}`,
              // Ftp: `http://hrdapps72:1234/ftp/Filing(FileManagement1)/DXFFiles/${myData.FilingCode}/${myData.ConstructionCode}/${myData.directoryTime}/${files.originalname}`,
              // DownloadFtp: `//hrdapps72//FileManagement(Filing)//DXFFiles//${myData.FilingCode}//${myData.ConstructionCode}//${myData.directoryTime}//${files.originalname}`,
              // WasabiFtp: `filemanagementsystem/files/`,
              // DeletedFtp: `\\\\hrdapps72\\FileManagement(Filing)\\DXFFiles(Removed_Plan)\\${myData.FilingCode}\\${myData.ConstructionCode}\\${myData.directoryTime}\\`,
            
              //!HRDAPPS 60 = FILE SERVER
              Server: `\\\\hrdapps72\\FileManagement(Filing)\\DXFFiles\\${myData.FilingCode}\\${myData.ConstructionCode}\\${myData.directoryTime}\\${files.originalname}`,
              Ftp: `http://hrdapps72:1234/ftp/Filing(FileManagement)/DXFFiles/${myData.FilingCode}/${myData.ConstructionCode}/${myData.directoryTime}/${files.originalname}`,
              DownloadFtp: `//hrdapps72//FileManagement(Filing)//DXFFiles//${myData.FilingCode}//${myData.ConstructionCode}//${myData.directoryTime}//${files.originalname}`,
              WasabiFtp: `filemanagementsystem/files/`,
              DeletedFtp: `\\\\hrdapps72\\FileManagement(Filing)\\DXFFiles(Removed_Plan)\\${myData.FilingCode}\\${myData.ConstructionCode}\\${myData.directoryTime}\\`,

              DeletedBy: myData.DeletedBy,
              DeletedDate: myData.DeletedDate,
              Remarks: myData.Remarks,
              IsLatest: myData.IsLatest,
              EmployeeCode: myData.EmployeeCode,
              UploadedBy: myData.UploadedBy,
              DownloadedBy: myData.DownloadedBy,
              methods: myData.methods,
              UploadedByDepartment: myData.UploadedByDepartment,
              UploadedType: myData.UploadedType,
              uploadedDate: myData.uploadedDate,
              FirstuploadedDate: myData.FirstuploadedDate,
              directoryTime: myData.directoryTime,
              LastUpdate: myData.LastUpdate,
              ext: files.originalname.split('.').pop(),
              HrdID: `${moment().format('M')}P0${moment().format('YYYYMMDD')}${randomTextforId()}`,
              bossFileType: myData.bossFileType
          };

          try {
              let rec = await knex2.raw(`SELECT ConstructionCode,PlanNo FROM Constructions WHERE ConstructionCode = '${files.originalname.substring(0,12)}'`);
              let PlanNumber = rec[0].PlanNo;
              await registerToBoss(toSave, PlanNumber);
              tosendClient = true;
              console.log('TRIGGERED TO BOSS SYSTEM AFTER');
          } catch (error) {
          logger.error(error);
              console.error('Error in registerToBoss:', );
              throw error; // Throw error to be caught by the outer catch block
          }

          return toSave;
      }));

      // Send response if tosendClient is true
      if (tosendClient) {
          res.send(arrSave);
      }
  } catch (error) {
      logger.error(error);
      console.error('Error in submitfilingform:', error);
      res.status(500).send({ error: 'Internal Server Error' });
  }
});



//* ==================== SOFT DELETE OF FILE PDF
router.post("/SoftDeletePlan", (req, res) => {
  let CostumerCode = req.body.ConstructionCode
  let From = req.body.Server
  let To = req.body.DeletedFtp
  let FileName = req.body.FileName
    SoftDeleteData(CostumerCode,From,To,FileName)
});

async function SoftDeleteData(CostumerCode,From,To,FileName){
  var moveFile = (file, dir2)=>{
    const path = require('path');
    var f = path.basename(file);
    var dest = path.resolve(dir2, f);
    fs.rename(file, dest, (err)=>{
      if(err) throw err;
      else console.log('Successfully moved');
    });
  };
  moveFile(`${From}`,`${To}`);
}


function randomTextforId(){
  let r = (Math.random() + 1).toString(36).substring(7).toUpperCase();
  return r
}

async function registerToBoss( rec ,PlanNumber){
  return new Promise((resolve, reject) => {
      try {
          const fn  = async()=>{
               let filepath  =   `\\\\hrdapps72\\FileManagement(Filing)\\DXFFiles\\${rec.FilingCode}\\${rec.ConstructionCode}\\${rec.directoryTime}\\${rec.FileName}`
              // let filepath  =   `\\\\hrdapps60\\FileManagement(Filing)\\DXFFiles\\${rec.FilingCode}\\${rec.ConstructionCode}\\${rec.directoryTime}\\${rec.FileName}`
              let fileExists = fs.existsSync(filepath);
              let myFile = {
                  "action":"ADD",
                  "customerCode": rec.ConstructionCode,
                  'planNumber':PlanNumber,
                  "zumenlistNumber":'',
                  'hrdId': rec.HrdID,
                  'planType': rec.bossFileType,
                  'receivedDay': moment().format('YYYY/MM/DD HH:mm:ss'),
                  'finishPlanDay':moment().format('YYYY/MM/DD HH:mm:ss'),
                  'finishedDay': moment().format('YYYY/MM/DD HH:mm:ss'),
                  "plannerCode":'',
                  'remarks': rec.Remarks,
                  'zumenFile': {value :  fs.createReadStream(filepath),
                    options: {
                        filename: `${rec.FileName}`,
                        contentType: "multipart/form-data"
                    }
                 }
              }
              // console.log(fs.createReadStream(filepath));
              if (fileExists) {
                var options = {
                    method: 'POST',
                    uri: url,
                    formData: myFile,
                    auth: {
                        username: 'boss',
                        password: '2uaSKsrg5U'
                    },
                    resolveWithFullResponse: true,
                };
                if (fileExists) {
                    rp(options).then(response => {
                        console.log(response.statusCode + ':Succesfully Uploaded to Boss')
                        resolve(response.statusCode)
                    }).catch((error)=> {
logger.error(error);

                        reject(err); 
                    })
                } else {
                    reject(new Error('No File Exist!')); 
                }
            }
            }
          fn()
        }catch (error) {
logger.error(error);
          reject(error);
      }
  })
}
  module.exports = router;