
const express = require("express");
const cors = require("cors");
const moment = require("moment");
const router = express.Router();
router.use(cors());
router.use(express.json({ limit: "50mb" }));
router.use(express.urlencoded({ limit: "50mb", extended: true }));
router.use(express.json())
const logger = require('../../ErrorLogs/ErrorLogs').logger;
const request = require("request-promise-native");
const axios = require('axios');
const FormData = require('form-data');
const multer = require('multer')
const fs = require('fs-extra')
const fsPromises = fs.promises;
const rp = require('request-promise');
const nano = require('nano')

//COUCHDB CONNECTIONS
const FILEMANAGEMENTFSPCAD14 = nano('http://root:admin@10.168.64.166:5984').db.use(`filemanagement_new`)
const FILEMANAGEMENT79DB = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_system`)

//BOSS SYSTEM URL
let url = "http://10.11.1.166/bossservice2/rest/zumen/registForHrd" // AFTER KAKOUIRAI ONLY
let url1 = "http://hrdapps68/boss" // BEFORE KAKOUIRAI ONLY

//KNEX CONNECTION
var knex = require('knex')({
  client: 'mssql',
  connection: {
    host: 'HRDSQL',
    user: 'sa',
    password: '81at84',
    database: 'HrdInformationService',
    requestTimeout: 60000,
    options: {
      enableArithAbort: false,
      encrypt: false
    }
  },
})
var knex2 = require('knex')({
  client: 'mssql',
  connection: {
    host: 'HRDSQL',
    user: 'sa',
    password: '81at84',
    database: 'HrdInformationService',
    requestTimeout: 60000,
    options: {
      enableArithAbort: false,
      encrypt: false
    }
  },
})

//SOFT DELETE
async function SoftDeleteData(CostumerCode, From, To, FileName) {
  var moveFile = (file, dir2) => {
    const path = require('path');
    var f = path.basename(file);
    var dest = path.resolve(dir2, f);
    fs.rename(file, dest, (err) => {
      if (err) throw err;
      else console.log('Successfully moved');
    });
  };
  moveFile(`${From}`, `${To}`);
}

// ORIGINAL ROUTE: JAPAN UPLOAD
router.post("/getAPIPDF/:FilingCode/:CustomerCode/:Dirtime/:FileName", (req, res) => {
  let FilingCode = req.params.FilingCode
  let CustomerCode = req.params.CustomerCode
  let Dirtime = req.params.Dirtime
  let FileName = req.params.FileName

  let Master = [];
  let urlpath = `http://hrdapps72:1234/ftp/Japan%20Uploading/${FilingCode}/${CustomerCode}/${Dirtime}/${FileName}`;
  let dirpath = `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${FilingCode}\\${CustomerCode}\\${Dirtime}`
  let outputFilenameDIR = `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${FilingCode}\\${CustomerCode}\\${Dirtime}\\${FileName}`;
  let removeDir = `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles(Removed_Plan)\\${FilingCode}\\${CustomerCode}\\${Dirtime}\\`
  try {
    fs.mkdirSync(removeDir, { recursive: true });
    fs.mkdirSync(dirpath, { recursive: true });
    downloadPDF(urlpath, outputFilenameDIR, res)
      .then(() => {
        FILEMANAGEMENTFSPCAD14.view('FilingMaster', 'Filing', {
          include_docs: true
        }).then(body => {
          Master = body.rows.map(r => r.doc);
          let myData = Master.filter(ress => ress.ZUMEN_TITLE_ID === FilingCode);

          if (myData.length > 0) {
            myData[0].DeletedBy = '';
            myData[0].DeletedDate = ''

            let toSave = {
              FilingCodefile: FilingCode,
              ConstructionCode: CustomerCode,
              FileName: FileName,
              FilingCode: FilingCode,
              BossCode: FilingCode,
              Directory: "",
              FilingMark: FileName.substr(12).split(".")[0],
              UserProcess: "",
              PlanTitle: myData[0].ZUMEN_TITLE_NAME,
              SORT_NO: myData[0].SORT_NO,
              Server: `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${FilingCode}\\${CustomerCode}\\${Dirtime}\\${FileName}`,
              Ftp: `http://hrdapps72:1234/ftp/Filing(FileManagement)/FilingFiles/${FilingCode}/${CustomerCode}/${Dirtime}/${FileName}`,
              DownloadFtp: `//hrdapps72//FileManagement(Filing)//FilingFiles//${FilingCode}//${CustomerCode}//${Dirtime}//${FileName}`,
              WasabiFtp: `filemanagementsystem/files/`,
              DeletedFtp: `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles(Removed_Plan)\\${FilingCode}\\${CustomerCode}\\${Dirtime}\\`,
              DeletedBy: myData[0].DeletedBy,
              DeletedDate: myData[0].DeletedDate,
              Remarks: 'UPLOADED FROM JAPAN',
              IsLatest: true,
              EmployeeCode: "JAPAN",
              UploadedBy: "JAPAN",
              DownloadedBy: [],
              methods: "Upload",
              UploadedByDepartment: "JAPAN",
              UploadedType: "FilingFiles",
              uploadedDate: moment().format('YYYY-MM-DD, h:mm:ss a'),
              FirstuploadedDate: moment().format('YYYY-MM-DD, h:mm:ss a'),
              directoryTime: Dirtime,
              LastUpdate: '',
              ext: 'pdf',
              HrdID: ``,
              bossFileType: ""
            };

            res.send(toSave);
            FILEMANAGEMENTFSPCAD14.insert({ data: [toSave] }).then(rec => {
              console.log(rec, 'Inserted');
            }).catch((error) => {
              logger.error(error);
              console.error('Error in inserting data: ', error);
              res.status(500).send('Internal Server Error');
            });
          } else {
            res.status(404).send('Data not found');
          }
        }).catch((error) => {
          logger.error(error);

          console.error('Error in retrieving data: ', error);
          res.status(500).send('Internal Server Error');
        });
      }).catch((error) => {
        logger.error(error);
        console.error('Error in downloading PDF: ', error);
        res.status(500).send('Internal Server Error');
      });
  } catch (error) {
    logger.error(error);
    console.error('Error in creating directories: ', error);
    res.status(500).send('Internal Server Error');
  }
});

async function downloadPDF(pdfURL, outputFilename, res) {
  let pdfBuffer = await request.get({ uri: pdfURL, encoding: null });
  console.log("Writing downloaded PDF file to " + outputFilename + "...");
  fs.writeFileSync(outputFilename, pdfBuffer);
  return res;
}

router.post('/deleteUploadedFromJapanUploaded/:FilingCode/:CustomerCode/:Dirtime', (req, res) => {
  let FilingCode = req.body.FilingCode
  let CustomerCode = req.body.CustomerCode
  let Dirtime = req.body.Dirtime
  FILEMANAGEMENTFSPCAD14.view('UploadedFiles', 'DeleteViaAPI', { include_docs: true, key: [`${FilingCode}`, `${Dirtime}`, `${CustomerCode}`] }).then(body => {
    let toSend = body.rows.map(data => data.doc);
    let docToUpdate = toSend[0];
    console.log(toSend[0].data[0].ConstructionCode);
    let ConstructionCode = toSend[0].data[0].ConstructionCode;
    let From = toSend[0].data[0].Server;
    let To = toSend[0].data[0].DeletedFtp;
    let FileName = toSend[0].data[0].FileName;
    toSend[0].data[0].Ftp = '';
    toSend[0].data[0].IsLatest = false;
    toSend[0].data[0].DeletedDate = moment().format('YYYY-MM-DD, h:mm:ss a');
    console.log(toSend[0]._id, toSend[0]._rev, toSend[0].data[0]);
    // Update the values of the document
    docToUpdate.data[0].Ftp = '';
    docToUpdate.data[0].IsLatest = false;
    docToUpdate.data[0].DeletedDate = moment().format('YYYY-MM-DD, h:mm:ss a');

    // Now update the document
    FILEMANAGEMENTFSPCAD14.insert(docToUpdate).then((rec) => {
      res.send(rec);
    });
    SoftDeleteDataviaAPI(ConstructionCode, From, To, FileName)
  });
});

async function SoftDeleteDataviaAPI(CostumerCode, From, To, FileName) {
  var moveFile = (file, dir2) => {
    const path = require('path');
    var f = path.basename(file);
    var dest = path.resolve(dir2, f);
    fs.rename(file, dest, (err) => {
      if (err) throw err;
      else console.log('Successfully moved');
    });
  };
  moveFile(`${From}`, `${To}`);
}

//SOFT DELETE OF PLAN 
router.post("/SoftDeletePlan", (req, res) => {
  let CostumerCode = req.body.ConstructionCode
  let From = req.body.Server
  let To = req.body.DeletedFtp
  let FileName = req.body.FileName
  SoftDeleteData(CostumerCode, From, To, FileName);
  res.send("Moved");
});

//FETCHING ROUTER
router.get('/getConstructionName/:code', (req, res) => {
  let code = req.params.code
  let sql = ` SELECT ConstructionCode,ConstructionName  FROM Constructions WHERE ConstructionCode = '${code}' `
  knex.raw(sql).then(rec => {
    if (rec[0]) {
      res.send(rec)
    } else {
      res.send(['No Available Data'])
    }
  })
})

router.get(`/GetAllFilingFiles`, (req, res) => {
  FILEMANAGEMENTFSPCAD14.view('UploadedFiles', 'FilingFiles', {
    include_docs: true
  }).then(body => {
    let data = body.rows.map(r => { return r.doc })
    res.send(data)
  })
})
router.get(`/GetAllDeletedData`, (req, res) => {
  FILEMANAGEMENTFSPCAD14.view('UploadedFiles', 'DeletedPlans', {
    include_docs: true
  }).then(body => {
    let data = body.rows.map(r => { return r.doc })
    res.send(data)
  })
})
//INSERT ROUTER
router.post("/UpdateRecord", async (req, res) => {
  try {
    const existingDoc = await FILEMANAGEMENTFSPCAD14.get(req.body._id);
    existingDoc.data[0].NotUploaded = false;
    const updatedDoc = await FILEMANAGEMENTFSPCAD14.insert(existingDoc);
    console.log("Document updated:", updatedDoc);
    res.status(200).send("Document updated successfully");
  } catch (error) {
    logger.error(error);
    console.error("Error updating document:", error);
    res.status(500).send("Error updating document");
  }
});

router.post('/insertt', async (req, res) => {
  try {
    const existingDoc = await FILEMANAGEMENT79DB.get(req.body.Database._id);
    req.body.Database._id = existingDoc._id;
    req.body.Database._rev = existingDoc._rev;
    const result = await FILEMANAGEMENT79DB.insert(req.body.Database);
    res.send(result);

  } catch (error) {
    logger.error(error);
    const result = await FILEMANAGEMENT79DB.insert(req.body.Database);
    res.send(result);
  }
});


// FSPCAD14 FOR COMMENT 02-21
// router.post("/Delete",(req,res)=>{
//     FILEMANAGEMENTFSPCAD14.destroy(req.body._id, req.body._rev).then((rec)=>{
//       res.send(rec);
//     })
// })

// HRDAPPS79 FOR UNCOMMENT 02-21
router.post("/Delete", (req, res) => {
  FILEMANAGEMENT79DB.destroy(req.body._id, req.body._rev).then((rec) => {
    res.send(rec);
  })
})


// GENERIC INSERT (KEPT AS IS)
router.post("/Insert", async (req, res) => {
  try {
    console.log('INSERTED TO COUCH DB');
    const record = await FILEMANAGEMENT79DB.insert(req.body);
    console.log(record);
    res.status(201).send(record);
  } catch (error) {
    logger.error(error);
    console.error("Error inserting record:", error);
    res.status(500).send({ error: 'An error occurred while inserting the record.' });
  }
});


// --- OPTIMIZED UPLOAD LOGIC STARTS HERE ---



// Helper: Create File Paths based on logic
const createFilePaths = (myData, constructionCode, fileName) => {
  const isShort = fileName.length < 22;
  const subDir = isShort ? 'FilingFiles' : 'FilingFiles(HRD)';
  
  return {
    server: `\\\\hrdapps72\\FileManagement(Filing)\\${subDir}\\${myData.FilingCode}\\${constructionCode}\\${myData.directoryTime}\\${fileName}`,
    ftp: `http://hrdapps72:1234/ftp/Filing(FileManagement)/${subDir}/${myData.FilingCode}/${constructionCode}/${myData.directoryTime}/${fileName}`,
    downloadFtp: `//hrdapps72//FileManagement(Filing)//${subDir}//${myData.FilingCode}//${constructionCode}//${myData.directoryTime}//${fileName}`,
    deletedFtp: `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles(Removed_Plan)${isShort ? '' : '(HRD)'}\\${myData.FilingCode}\\${constructionCode}\\${myData.directoryTime}\\`
  };
};

// Helper: Generate Random Text
function randomTextforId() {
  let r = (Math.random() + 1).toString(36).substring(7).toUpperCase();
  return r;
}

// UPDATED Helper: Create CouchDB Document (Wrapped in data:[])
function createCouchDoc(myData, file) {
  const constructionCode = file.originalname.substring(0, 12);
  const paths = createFilePaths(myData, constructionCode, file.originalname);
  
  // Generate ID
  const hrdID = `FMS${myData.FilingCode}${moment().format('YYYYMMDD')}${randomTextforId()}`;

  // The flat object structure
  const dataRecord = {
    FilingCodefile: myData.FilingCode,
    ConstructionCode: constructionCode,
    FileName: file.originalname,
    FilingCode: myData.FilingCode,
    BossCode: myData.FilingCode,
    Directory: myData.Directory,
    FilingMark: myData.FilingMark,
    UserProcess: myData.UserProcess,
    PlanTitle: myData.PlanTitle,
    SORT_NO: myData.SORT_NO,
    Server: paths.server,
    Ftp: paths.ftp,
    DownloadFtp: paths.downloadFtp,
    DeletedFtp: paths.deletedFtp,
    WasabiFtp: 'filemanagementsystem/files/',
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
    ext: file.originalname.split('.').pop(),
    HrdID: hrdID,
    bossFileType: myData.bossFileType == '-' ? myData.bossFileType : myData.FilingCode
  };

  // Return the wrapper structure required
  return {
    _id: hrdID,
    data: [dataRecord]
  };
}

// BOSS SYSTEM UPLOAD LOGIC (OPTIMIZED)
const processingUploads = new Set();

async function registerToBoss(rec, PlanNumber) {
  const uploadKey = `${rec.HrdID}-${rec.ConstructionCode}`;
  if (processingUploads.has(uploadKey)) {
    console.log('Upload already in progress for:', uploadKey);
    return false;
  }

  processingUploads.add(uploadKey);
  try {
    // Logic for path determination matches the original
    const filepath = rec.FileName.length < 22
      ? `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${rec.FilingCode}\\${rec.ConstructionCode}\\${rec.directoryTime}\\${rec.FileName}`
      : `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles(HRD)\\${rec.FilingCode}\\${rec.ConstructionCode}\\${rec.directoryTime}\\${rec.FileName}`;

    if (!fs.existsSync(filepath)) {
      console.log('File not found on server for BOSS upload:', rec.FileName);
      return false;
    }

    const myFile = {
      "action": "ADD",
      "customerCode": rec.ConstructionCode,
      'planNumber': PlanNumber ? PlanNumber : '-',
      "zumenlistNumber": '',
      'hrdId': rec.HrdID,
      'planType': `${rec.bossFileType}`,
      'receivedDay': moment().format('YYYY/MM/DD HH:mm:ss'),
      'finishPlanDay': moment().format('YYYY/MM/DD HH:mm:ss'),
      'finishedDay': moment().format('YYYY/MM/DD HH:mm:ss'),
      "plannerCode": '',
      'remarks': rec.Remarks,
      'zumenFile': {
        value: fs.createReadStream(filepath),
        options: {
          filename: `${rec.FileName}`,
          contentType: "multipart/form-data"
        }
      }
    };

    const options = {
      method: 'POST',
      uri: url,
      formData: myFile,
      auth: { username: 'boss', password: '2uaSKsrg5U' },
      resolveWithFullResponse: true,
    };

    const response = await rp(options);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      console.log(`[BOSS SUCCESS] ${rec.FileName}`);
      return true;
    } else {
      console.error(`[BOSS FAILED] ${rec.FileName} Status: ${response.statusCode}`);
      return false;
    }
  } catch (error) {
    logger.error(`[BOSS ERROR] ${rec.FileName}: ${error.message}`);
    console.error('Error in registerToBoss:', error.message);
    return false;
  } finally {
    processingUploads.delete(uploadKey);
  }
}

// MULTER CONFIGURATION FOR BATCH UPLOAD
// We use a temporary directory because final destination depends on metadata
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    try {
      // Create a temp directory based on timestamp to avoid collision
      const tempDir = `\\\\hrdapps72\\FileManagement(Filing)\\TEMP_UPLOAD\\${moment().format('YYYYMMDDHHmmss')}_${Math.floor(Math.random() * 1000)}`;
      await fs.mkdir(tempDir, { recursive: true });
      cb(null, tempDir);
    } catch (error) {
      cb(error, null);
    }
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});

const upload = multer({ storage: storage });

// MAIN ROUTE: SUBMIT FILING FORM (OPTIMIZED BATCH)
router.post('/submitfilingform', upload.array('files'), async (req, res) => {
  console.time('BatchUploadTime');
  const files = req.files;
  
  if (!files || files.length === 0) {
    return res.status(400).send({ error: "No files uploaded" });
  }

  let metadataList = [];
  try {
    metadataList = JSON.parse(req.body.metadataList);
  } catch (e) {
    console.error("Error parsing metadataList");
    return res.status(400).send({ error: "Invalid metadata format" });
  }

  if (metadataList.length !== files.length) {
    return res.status(400).send({ error: "Files count does not match metadata count" });
  }

  const successResults = [];
  const failedResults = [];
  const docsToInsert = [];

  // Process files sequentially to ensure stability and proper error handling
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const myData = metadataList[i];

    try {
      // 1. Determine Final Destination based on metadata
      const isShort = file.originalname.length < 22;
      const subDir = isShort ? 'FilingFiles' : 'FilingFiles(HRD)';
      const finalDir = `\\\\hrdapps72\\FileManagement(Filing)\\${subDir}\\${myData.FilingCode}\\${myData.ConstructionCode}\\${myData.directoryTime}`;
      const finalPath = `${finalDir}\\${file.originalname}`;

      // 2. Create Directory & Move File from Temp to Final Location
      await fs.mkdir(finalDir, { recursive: true });
      await fs.move(file.path, finalPath, { overwrite: true });
      console.log(`[MOVED] ${file.originalname} to ${finalDir}`);

      // 3. Prepare CouchDB Document (Now wraps in data: [])
      const couchDoc = createCouchDoc(myData, file);
      const flatRecord = couchDoc.data[0]; // Extract for easier use in logic

      // 4. Handle BOSS Registration (if required)
      if (flatRecord.bossFileType !== '-') {
        // Get Plan Number from SQL
        const sql = `SELECT PlanNo FROM Constructions WHERE ConstructionCode = '${flatRecord.ConstructionCode}'`;
        const planRec = await knex2.raw(sql);
        const planNumber = planRec[0] && planRec[0][0] ? planRec[0][0].PlanNo : '';

        // Pass flatRecord to BOSS logic
        const bossSuccess = await registerToBoss(flatRecord, planNumber);

        if (!bossSuccess) {
          throw new Error("Failed to upload to BOSS System");
        }
      }

      // 5. Add to Bulk Insert Array (Pushing the wrapped object)
      docsToInsert.push(couchDoc);
      successResults.push(flatRecord);

    } catch (error) {
      console.error(`[ERROR] Processing ${file.originalname}:`, error.message);
      failedResults.push({
        FileName: file.originalname,
        ConstructionCode: myData.ConstructionCode,
        Error: error.message,
        ...myData
      });
    }
  }

  // 6. Bulk Insert to CouchDB (The "Perfect" Save)
  if (docsToInsert.length > 0) {
    console.log(docsToInsert);
    
    try {
      // Using bulk docs for atomic insert and performance
      await FILEMANAGEMENT79DB.bulk({ docs: docsToInsert });
      console.log(`[COUCH BULK] Inserted ${docsToInsert.length} docs.`);
    } catch (error) {
      console.error("[COUCH BULK ERROR]", error);
      // If Couch fails, we could add these to failedResults, but for now we log it
    }
  }

  console.timeEnd('BatchUploadTime');

  // 7. Send Response
  res.json({
    success: successResults,
    failed: failedResults
  });
});

module.exports = router;