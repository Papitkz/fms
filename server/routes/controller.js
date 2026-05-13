const express = require("express");
const mysql = require("mysql2");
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
const multer = require('multer')
const fs = require('fs-extra')
const request = require("request-promise-native");
const logger = require('./ErrorLogs/ErrorLogs').logger;
const axios = require('axios')

const GroupCompanyInformation ={
  user:'sa',
  password:"81at84",
  server:"HRDSQL",
  database:"GroupCompanyInformation",
  options:{encrypt: false,
    enableArithAbort: false, },
};
//!*--------------MYSQL CONNECTIONS -------------
//!*--------------MYSQL CONNECTIONS -------------
router.use(bodyParser.json());


const knex = require('knex');
const createKnexInstance = (client, connection) => {
  return knex({
    client,
    connection: {
      ...connection,
      requestTimeout: 60000,
      options: {
        enableArithAbort: false,
        encrypt: false,
      },
    },
  });
};

const knex1 = createKnexInstance('mssql', {
  host: 'HRDSQL',
  user: 'sa',
  password: '81at84',
  database: 'GroupCompanyInformation',
});

const knex2 = createKnexInstance('mssql', {
  host: 'HRDSQL',
  user: 'sa',
  password: '81at84',
  database: 'HrdInformationService',
});

const knex3 = createKnexInstance('mssql', {
  host: 'HRDSQL3',
  user: 'sa',
  password: '81at84',
  database: 'SuidoSurvey',
});

const nokiten = createKnexInstance('mysql', {
  host: 'hrdapps33',
  user: 'root',
  password: 'admin',
  database: 'nokiten',
});

// COUCH DB CONNECTION
const nano = require('nano')
const FFILEMANAGEMENT72DB = nano('http://root:IHSpwd@10.168.72.116:5984').db.use(`file_management_emp_master`)
const FILEMANAGEMENT14DB_EMP = nano('http://root:admin@10.168.64.166:5984').db.use(`file_management_emp_master_new1`)
const FILEMANAGEMENTFSPCAD14 = nano('http://root:admin@10.168.64.166:5984').db.use(`filemanagement_new`)
const FILEMANAGEMENT65DB = nano('http://root:sd1pwd@10.169.141.8:5984').db.use(`file_management_emp_master_new`)
const FILEMANAGEMENT79DB = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_master_maintenance`)
const FILEMANAGEMENTDBACTUAL = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_system`)


// INSERT ROUTER
router.post("/InsertDownload", async (req, res) => {
  console.log(req.body);
  try {
    const existingDoc = await FILEMANAGEMENTFSPCAD14.get(req.body._id);
    console.log(existingDoc._id);
    const result = await FILEMANAGEMENTFSPCAD14.insert(req.body);
    res.send(result);
    
  } catch (error) {
    logger.error(error);
    const result = await FILEMANAGEMENTFSPCAD14.insert(req.body);
    req.body._id = result._id;
    req.body._rev = result._rev;
    res.send(result);
  }
});
router.post('/insertt', async (req, res) => {
  try {
    const existingDoc = await FILEMANAGEMENTFSPCAD14.get(req.body.Database._id);
    req.body.Database._id = existingDoc._id;
    req.body.Database._rev = existingDoc._rev;
    const result = await FILEMANAGEMENTFSPCAD14.insert(req.body.Database);
    res.send(result);
  } catch (error) {
    logger.error(error);
    const result = await FILEMANAGEMENTFSPCAD14.insert(req.body.Database);
    res.send(result);
  }
});
router.post('/Insert', async (req, res) => {
  try {
    const existingDoc = await FILEMANAGEMENTFSPCAD14.get(req.body._id);
    req.body._id = existingDoc._id;
    req.body._rev = existingDoc._rev;
    const result = await FILEMANAGEMENTFSPCAD14.insert(req.body);
    res.send(result);
  } catch (error) {
    logger.error(error);
    const result = await FILEMANAGEMENTFSPCAD14.insert(req.body);
    res.send(result);
  }
});
router.post("/InsertEMP", async (req, res) => {
  // try {
  //   for (let i = 0; i < req.body.length; i++) {
  //     const item = req.body[i];
  //     await FILEMANAGEMENT14DB_EMP.insert(item);
  //     console.log(`Inserted item at index ${i}:`, item.EmployeeCode);
  //   }
  //   res.sendStatus(200); 
  // } catch (error) {
  // logger.error(error);
  //   console.error("Error inserting data:", error);
  //   res.sendStatus(500); 
  // }
});

// DOWNLOADING ROUTER
var archiver = require('archiver');
router.post("/test", async (req, res) => {
  try {
    const pathToFolder = req.body[0].ftp ? req.body[0].ftp : req.body[0].ftp1;
    const fileName = req.body[0].directorytime;
    const ZipTitle = req.body[0].Ziptitle;
    const archiveTitle = ZipTitle !== '' ? ZipTitle : fileName;
    
    if (!fs.existsSync(pathToFolder)) {
      return res.status(404).send('Source folder not found.');
    }

    const outputPath = `\\\\hrdapps72\\FileManagement(Filing)\\HousePlanDownloading\\PDFFolders\\ZipFiles\\${archiveTitle}.zip`;
    const output = fs.createWriteStream(outputPath);

    // Handle network errors when creating the write stream
    output.on('error', (err) => {
      console.error('Error writing to output stream:', err);
      return res.status(500).send('Network error while writing to output stream.');
    });

    const archive = archiver('zip', {
      zlib: { level: 9 }
    });

    output.on('close', function () {
      const toSend = {
        ftp: `http://hrdapps72:1234/ftp/Filing(FileManagement)/HousePlanDownloading/PDFFolders/ZipFiles/${archiveTitle}.zip`,
        ftp1: `http://hrdapps72:1234/ftp/Filing(FileManagement1)/HousePlanDownloading/PDFFolders/ZipFiles/${archiveTitle}.zip`,
        fileName: fileName,
        ZipTitle: ZipTitle
      };
      res.send(toSend);
    });

    archive.on('error', function (err) {
      console.error('Error during archive:', err);
      return res.status(500).send('Error during archive.');
    });

    archive.pipe(output);
    archive.directory(pathToFolder, false);
    
    // Finalize the archive and catch any errors
    try {
      await archive.finalize();
    } catch (err) {
      console.error('Error finalizing archive:', err);
      return res.status(500).send('Error finalizing archive.');
    }
  } catch (error) {
    logger.error(error);
    console.error('Error:', error);
    res.status(500).send('Internal Server Error');
  }
});

//FUNCTION FOR GETTING FTP SERVER
// FUNCTION FOR GETTING FTP SERVER
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let myData = JSON.parse(req.body.myData);
    
    // IMPORTANT: Do NOT add random keys here. 
    // Use the 'fordownloadDirectoryTime' sent from the frontend exactly as is.
    // This ensures all files in the loop go into the SAME folder.
    let dir = `\\\\hrdapps72\\FileManagement(Filing)\\HousePlanDownloading\\PDFFolders\\PDFs\\${myData.fordownloadDirectoryTime}\\${myData.ConstructionCode}`;
    
    fs.mkdirSync(dir, { recursive: true });
    return cb(null, dir);
  },
  filename: function (req, file, cb) {
    let myData = JSON.parse(req.body.myData);
    // Optional: It is still safe to make the filename unique if needed, 
    // but keeping it consistent with your request:
    cb(null, `${myData.FileName}`);
  }
});

const upload = multer({ storage: storage });

router.post('/submitform', upload.array('files[]'), (req, res) => {
  let myData = JSON.parse(req.body.myData);
  
  console.log(myData, 'myData');

  let arrSave = req.files.map(files => {
    let toSave = {
      // Return the specific directory time generated by the frontend
      ftp: `\\\\hrdapps72\\FileManagement(Filing)\\HousePlanDownloading\\PDFFolders\\PDFs\\${myData.fordownloadDirectoryTime}`,
      ftp1: `\\\\hrdapps60\\FileManagement(Filing)\\HousePlanDownloading\\PDFFolders\\PDFs\\${myData.fordownloadDirectoryTime}`,
      directorytime: myData.fordownloadDirectoryTime,
      Ziptitle: myData.Ziptitle,
    };
    return toSave;
  });

  res.send(arrSave);
});

// FUNCTION FOR OFFLINE
router.post("/l", (req, res) => {
  let itemData = req.body
  console.log(itemData);
  let urlpath = `http://boss.ichijo.jp/HeadOfficeOperation/api/downloadZumen?customerCode=3420239-2023&url=http://app.ichijo.jp/files/${itemData.data[0].backupDownload}`
  let dirpath = `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${itemData.data[0].FilingCode}\\${itemData.data[0].ConstructionCode}\\${itemData.data[0].directoryTime}\\`
  let outputFilenameDIR = `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${itemData.data[0].FilingCode}\\${itemData.data[0].ConstructionCode}\\${itemData.data[0].directoryTime}\\${itemData.data[0].ConstructionCode}${itemData.data[0].FilingMark}.pdf`
  
  fs.mkdirSync(dirpath, { recursive: true })
    downloadPDF(urlpath,outputFilenameDIR,res).then(()=>{
      let ftp = ''
      ftp = `http://hrdapps72:1234/ftp/Filing(FileManagement)/TempDir/Filing/${itemData.data[0].FilingCode}/${itemData.data[0].ConstructionCode}/${itemData.data[0].directoryTime}/${itemData.data[0].ConstructionCode}${itemData.data[0].FilingMark}.pdf`,
      res.send(ftp)
      console.log(ftp);
    })
});
router.post("/latestDownloading", (req, res) => {
  let itemData = req.body
  
  let urlpath = `http://boss.ichijo.jp/HeadOfficeOperation/api/downloadZumen?customerCode=3${itemData.ConstructionCode}&url=http://app.ichijo.jp/files/${itemData.backupDownload}`
  let dirpath = `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${itemData.FilingCode}\\${itemData.ConstructionCode}\\${itemData.directoryTime}\\`
  let outputFilenameDIR = `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${itemData.FilingCode}\\${itemData.ConstructionCode}\\${itemData.directoryTime}\\${itemData.ConstructionCode}${itemData.FilingMark}.pdf`
  console.log(urlpath);
  
  fs.mkdirSync(dirpath, { recursive: true })
    downloadPDF(urlpath,outputFilenameDIR,res).then(()=>{
      let ftp = ''
      ftp = `http://hrdapps72:1234/ftp/Filing(FileManagement)/TempDir/Filing/${itemData.FilingCode}/${itemData.ConstructionCode}/${itemData.directoryTime}/${itemData.ConstructionCode}${itemData.FilingMark}.pdf`,
      res.send(ftp)
      console.log(ftp);
    })
});
async function downloadPDF(pdfURL, outputFilename,res) {
  let pdfBuffer = await request.get({uri: pdfURL, encoding: null});
  console.log("Writing downloaded PDF file to " + outputFilename + "...");
  fs.writeFileSync(outputFilename, pdfBuffer);
  return res
}

//FETCHING ROUTER
router.get("/getEmployeesName/:code",(req,res)=>{
  let code = req.params.code
  let sql = ` SELECT  
    E.EmployeeCode,
    E.EmployeeName,
    E.NickName,
    E.DepartmentCode,
    E.SectionCode,
    E.TeamCode,
    E.DesignationCode,
    E.ContractStatus,
    E.ContractHiredDate,
    E.RegularHiredDate,
    E.Gender,
    E.DateBirth,
    E.RetiredDate,
    C.CompanyCode,
    C.CompanyName,
    D.DepartmentName,
    S.SectionName,
    T.TeamName
    FROM Employees E
    LEFT JOIN Companies C ON C.CompanyCode = E.CompanyCode
    LEFT JOIN Departments D
    ON D.DepartmentCode = E.DepartmentCode
    AND D.CompanyCode = E.CompanyCode
    LEFT JOIN Sections S
    ON S.SectionCode = E.SectionCode
    AND S.CompanyCode = E.CompanyCode
    LEFT JOIN Teams T
    ON T.TeamCode = E.TeamCode
    WHERE E.EmployeeCode = '${code}' 
    AND E.CompanyCode = T.CompanyCode
`
  mssql.connect(GroupCompanyInformation, function(err){
    if(err)console.log(err);
    let request = new mssql.Request();
    request.query(sql,function(error,result){
      if(error)
      console.log(error);
    else res.send(result.recordset);
    })
  })
})

router.get('/getEmployeeCode/:EmployeeCode', (req, res) => {
  let EmployeeCode = req.params.EmployeeCode
  FILEMANAGEMENT14DB_EMP.view('Employee', 'getSpecificEmployee', { include_docs: true, key: [`${EmployeeCode}`] }).then(body => {
    let toSend = body.rows.map(data => data.doc)
    if (toSend.length > 0 && toSend[0]) {
      delete toSend[0]._id;
      delete toSend[0]._rev;
      res.send(toSend);
    } else {
      res.send([]);
    }
  }).catch((error)=> {
    logger.error(error);
    console.error("Error:", error);
    res.status(500).send("Internal Server Error");
  });
});

router.get(`/getDepartments`, (req, res) => {
  FFILEMANAGEMENT72DB.view('Departments','getDepartments',{
    include_docs: true
  }).then(body => {
    let data = body.rows.map(r=>{return r.doc})
    res.send(data)
  })
})


//OPEN VNC
const { exec } = require('child_process');
const { log } = require("winston");
router.get('/openvnc/:ip', (req, res) => {
  // Get the IP address from the request parameters
  const ipAddress = req.params.ip;
  let path = `"C:\\Program Files\\RealVNC\\VNC Viewer\\vncviewer.exe" ${ipAddress}`;
  exec(path, (error, stdout, stderr) => {
      if (error) {
          console.error('Error opening RealVNC:', error);
          res.status(500).send('Error opening RealVNC');
          return;
      }
      if (stderr) {
          console.error('RealVNC stderr:', stderr);
      }
      console.log('RealVNC stdout:', stdout);
      res.send('RealVNC opened successfully');
  });
});

//FIVE WHYS
router.get(`/getActiveEmployeesHRD`, (req, res) => {
  FILEMANAGEMENT65DB.view('Employee','getEmployees',{
      include_docs: true
    }).then(body => {
      let data = body.rows.map(r=>{return r.doc})
      res.send(data)
    })
})
router.get('/getEmployeeByDept/:DepartmentName', (req, res) => {
  let DepartmentName = req.params.DepartmentName
  FILEMANAGEMENT65DB.view('Employee', 'getSpecificEmployeeByDepartment', { include_docs: true, key: [`${DepartmentName}`] }).then(body => {
    let toSend = body.rows.map(data => data.doc)
    res.send(toSend)
  })
})
router.get('/getEmployeeByDeptandSect/:DepartmentName/:SectionName', (req, res) => {
  let DepartmentName = req.params.DepartmentName
  let SectionName = req.params.SectionName
  FILEMANAGEMENT65DB.view('Employee', 'getSpecificEmployeeByDepartmentAndSection', { include_docs: true, key: [`${DepartmentName}`,`${SectionName}`] }).then(body => {
    let toSend = body.rows.map(data => data.doc)
    res.send(toSend)
  })
})
router.get('/getEmployeeByDeptandSectandTeam/:DepartmentName/:SectionName/:TeamName', (req, res) => {
  let DepartmentName = req.params.DepartmentName
  let SectionName = req.params.SectionName
  let TeamName = req.params.TeamName
  FILEMANAGEMENT65DB.view('Employee', 'getSpecificEmployeeByDepartmentAndSectionAndTeam', { include_docs: true, key: [`${DepartmentName}`,`${SectionName}`,`${TeamName}`] }).then(body => {
    let toSend = body.rows.map(data => data.doc)
    res.send(toSend)
  })
})

router.get(`/GetAllFMSMaster`, (req, res) => {
  FILEMANAGEMENT79DB.view('FileManagement','Mastermaintenance',{
      include_docs: true
    }).then(body => {
      let data = body.rows.map(r=>{return r.doc})
      res.send(data)
    })
})

//get specific master using boss code - master maintenance
router.get('/getSpecificFMSMaster/:bosscode', (req, res) => {
  let BossCode = req.params.bosscode
  FILEMANAGEMENT79DB.view('FileManagement', 'getSpecificFilingMark', { include_docs: true, key: [`FMS`, BossCode] }).then(body => {
    let toSend = body.rows.map(data => data.doc)
    if (toSend.length > 0) {
      res.send(toSend)
    } else {
      res.send([])
    }
  })
})
const fetch = require('node-fetch');
router.get('/getIchijo_BC/:BossCode/:ConstructionCode/:HrdID', async (req, res) => {
  const { BossCode, ConstructionCode, HrdID } = req.params; // Destructure params
  const state = {
    customerCode: ConstructionCode,
    zumentypeid: BossCode,
    hrdId: HrdID
  };
  try {
    const controller = new AbortController(); // For timeout
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout
    const response = await fetch("http://boss.ichijo.jp/HeadOfficeOperation/api/searchInfo", { 
      method: "POST",
      signal: controller.signal, // Abort on timeout
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerCode: state.customerCode,
        zumenType: state.zumentypeid,
        // Add defaults or req.query for missing fields
        dateType: "",
        dateFrom: "",
        dateTo: ""
      })
    });
    clearTimeout(timeoutId);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const data = await response.json();
    const forReturnData = data.zumenInfos?.filter(r => 
      r.customerCode === state.customerCode && 
      r.zumentypeid === state.zumentypeid && 
      r.hrdId === state.hrdId
    ) || [];
    // Fixed response logic BEFORE res.send()
    if (data.errorMsg) {
      return res.status(400).json({ errorStatus: 1, errorMessage: [data.errorMsg] });
    }
    res.send(forReturnData );
    
  } catch (error) {
    console.error('getIchijo_BC error:', error.message);
    if (error.name === 'AbortError') {
      return res.status(408).json({ errorStatus: 1, errorMessage: ['Request timeout (10s)'] });
    }
    res.status(500).json({ errorStatus: 1, errorMessage: [error.message] });
  }
});


router.post('/SavedPDF', async (req , res)=>{
  console.log(req.body);
  let urlpath = `http://boss.ichijo.jp/HeadOfficeOperation/api/downloadZumen?customerCode=${req.body.ConstructionCode}&url=http://app.ichijo.jp/files/${req.body.filename}`
  console.log(urlpath);
  let dirpath = `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${req.body.FilingCode}\\${req.body.ConstructionCode}\\${req.body.directoryTime}\\`
  let outputFilenameDIR = `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${req.body.FilingCode}\\${req.body.ConstructionCode}\\${req.body.directoryTime}\\${req.body.ConstructionCode}${req.body.FilingMark}.PDF`
  console.log(dirpath,outputFilenameDIR)
  fs.mkdirSync(dirpath, { recursive: true })
  await downloadPDF(urlpath, outputFilenameDIR, res)
  let forSave =  await FILEMANAGEMENTDBACTUAL.insert({ data: [req.body] });
  res.send(forSave)
})
async function downloadPDF(pdfURL, outputFilename,res) {
  let pdfBuffer = await request.get({uri: pdfURL, encoding: null});
  console.log("Writing downloaded PDF file to " + outputFilename + "...");
  fs.writeFileSync(outputFilename, pdfBuffer);
  return res
}

router.get('/', (req, res) => {
  let getIp = req.socket.remoteAddress
  let myIP = getIp.split(':')[3]
  res.send(myIP)
})

const FILEMANAGEMENT79DBRESEND = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use('file_management_system');

  router.get('/deleteBulk', async (req, res) => {
    const records = [
     
    ]
     
      try {
        const bulkDeleteDocs = [];
        const deleteItem = 'http://hrdapps68/boss/api/deletedata';
     
        const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
     
       async function processRecords() {
      for (let i = 0; i < records.length; i++) {
        try {
          const formData = {
            customerCode: records[i].CUSTOMER_CODE,
            hrdId: records[i].HRD_ID.trim(),
            planType: records[i].planType,
          };
     
          await delay(600); // delay between iterations
          console.log(formData, i);
     
          let body1 = await FILEMANAGEMENTDBACTUAL.view('UploadedFiles', 'getUploadedByFilingMarkwithCode', {
            include_docs: true,
            key: [true, `${records[i].filingMark}`, `${records[i].CUSTOMER_CODE}`]
          });
     
          let bodyfordelete = body1.rows.map(item => item.doc);
          let fordelete = bodyfordelete.filter((item) => {
            // safe check to avoid TypeError, check existence before trim
            return item.data && item.data[0] &&
                   typeof item.data[0].HrdID === 'string' &&
                   item.data[0].HrdID.trim() === records[i].HRD_ID.trim();
          });
     
          if (fordelete.length > 0) {
            console.log(fordelete[0]._id, 'zxc');
            await FILEMANAGEMENTDBACTUAL.destroy(fordelete[0]._id, fordelete[0]._rev);
          }
     
          await axios.post(deleteItem, formData).then((res) => {
            console.log(res.data);
          });
     
        } catch (error) {
          // Log the error and the index but continue to next iteration
          console.error(`Error processing record at index ${i}:`, error);
        }
      }
    }
     
     
        await processRecords();
     
        res.status(200).json({ message: 'Bulk delete successful' });
      } catch (error) {
        console.error('Bulk delete error:', error);
        res.status(500).json({ error: 'Failed to delete records' });
      }
     
    });
  

//  let body1 = await FILEMANAGEMENTDBACTUAL.view('UploadedFiles', 'getUploadedByFilingMarkwithCode', {
//           include_docs: true,
//             key: [true, `${records[i].filingMark}`, `${records[i].CUSTOMER_CODE}`]
//           });
//           let bodyfordelete = body1.rows.map(item => item.doc)
//          console.log(bodyfordelete);

module.exports = router;  