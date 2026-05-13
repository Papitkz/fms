const express = require("express");
const mysql = require("mysql");
const cors = require('cors');
const bodyParser = require("body-parser");
const moment = require("moment");
const router = express.Router();  // ✅ DEFINE ROUTER FIRST
const _ = require("lodash");
const Excel = require("exceljs");
const mssql = require("mssql");
const PDFMerge = require('pdf-merge');
const PDFMerger = require('pdf-merger-js');
const fetch = require("node-fetch");
const { PDFDocument } = require("pdf-lib");
const logger = require('../ErrorLogs/ErrorLogs').logger;
const multer = require('multer')
const path = require('path');
const axios = require('axios');
const request = require("request-promise-native");
const FormData = require('form-data');
const fs = require('fs-extra')
const fsPromises = fs.promises;
const rp = require('request-promise');
const nano = require('nano')

// ✅ NOW you can use router - it's defined above
const corsOptions = {
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Content-Length', 'X-Requested-With'],
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 204
};

router.use(cors(corsOptions));
router.options('*', cors(corsOptions));

// Body parser and other middleware AFTER cors
router.use(express.json({ limit: "50mb" }));
router.use(express.urlencoded({ limit: "50mb", extended: true }));
//COUCH CONNECTION
const FILEMANAGEMENTHRDAPPS79 = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_system`)

//BOSS SYSTEM URL
let url = "http://10.11.1.166/bossservice2/rest/zumen/registForHrd" // AFTER KAKOUIRAI ONLY
let url1 = "http://hrdapps68/boss" // BEFORE KAKOUIRAI ONLY

// KNEX CONNECTION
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
var archiver = require('archiver');

// ==========================================
// FIXED PROXY DOWNLOAD ROUTE - REPLACE YOUR OLD ONE
// ==========================================

router.get("/proxyDownload", async (req, res) => {
    console.log('=== PROXY DOWNLOAD REQUEST ===');
    
    try {
        const fileUrl = decodeURIComponent(req.query.url);
        console.log('Decoded URL:', fileUrl);

        // Stream the file instead of buffering (fixes memory issues)
        const response = await axios({
            method: 'get',
            url: fileUrl,
            responseType: 'stream',
            timeout: 300000, // 5 minutes for large files
            headers: {
                'Accept': '*/*'
            }
        });

        const fileName = fileUrl.split('/').pop() || 'download.zip';
        
        // Set headers BEFORE piping
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
        
        console.log('Streaming response...');
        
        // Handle stream errors
        response.data.on('error', (err) => {
            console.error('Stream error:', err);
            if (!res.headersSent) {
                res.status(500).send({ error: 'Stream failed' });
            }
        });

        // Pipe the data directly to client
        response.data.pipe(res);

    } catch (error) {
        console.error('Proxy error:', error.message);
        if (!res.headersSent) {
            res.status(500).send({ error: 'Download failed', details: error.message });
        }
    }
});

router.post("/DownloadPDFALLMerge", async (req, res) => {
  let Ftp = ''; 
  let Ftp1 = ''; 
  let mergeErrors = []; 

  try {
    let File = req.body;

    File.sort((a, b) => {
      return a.ConsCode.localeCompare(b.ConsCode);
    });

    let ConstructionCode = File[0].ConsCode;
    let OperationName = File[0].OperationName;
    let Directory = File[0].Directory;
    let DirectFTP = File[0].directFTP; 
    let DownloadMerge = [];

    File.forEach(r => {
      DownloadMerge.push(r.FTP);
    });

    var merger = new PDFMerger();
    let dirBase = `//hrdapps72/FileManagement(Filing)/HousePlanDownloading/MergePDF/MULTIPLEPDF/${Directory}/`;
    let dir = '';
    let filePath = '';

    for (let item of File) {
      let ConsCode = item.ConsCode;
      dir = `${dirBase}/${ConsCode}/`;

      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      filePath = `${dir}${ConstructionCode}-${OperationName}.pdf`;
      
      try {
        await merger.add(item.FTP);
        Ftp = `http://hrdapps72:1234/ftp/Filing(FileManagement)/HousePlanDownloading/MergePDF/MULTIPLEPDF/${Directory}/${ConsCode}/${ConstructionCode}-${OperationName}.pdf`;
        Ftp1 = `http://hrdapps72:1234/ftp/Filing(FileManagement1)/HousePlanDownloading/MergePDF/MULTIPLEPDF/${Directory}/${ConsCode}/${ConstructionCode}-${OperationName}.pdf`;
        await merger.save(filePath);
      } catch (itemError) {
        console.error(`Error processing FTP: ${item.FTP}, File Path: ${filePath}`, itemError);
        mergeErrors.push({
          ftp: item.FTP,
          filePath: filePath,
          error: itemError.message,
          filingmark: item.FilingMark,
          customerCpde: item.ConsCode,
        });
      }
    }

    res.send([
      { 
        Directory: Ftp,  
        Directory1: Ftp1, 
        FileName: `${ConstructionCode}-${OperationName}.pdf`,
        dir: dirBase, 
        Title: req.body[0].Ziptitle,
        Title1: Directory,
        mergeErrors: mergeErrors.length > 0 ? mergeErrors : null
      }
    ]);
  } catch (error) {
    logger.error(error);
    console.log('Error PDF : Have Stamped');
    console.log('Last FTP URL:', Ftp, filePath); 
    res.status(500).send({ error: 'Internal Server Error' });
  }
});

router.post("/DownloadPDFALLMerge1", async (req, res) => {
  try {
    let File = req.body;
    let ConstructionCode = req.body[0].ConsCode;
    let OperationName = req.body[0].OperationName;
    let Directory = req.body[0].Directory;
    let DirectFTP = req.body[0].directFTP;
    let Ftp = ''; 
    let Ftp1 = ''; 
    let DownloadMerge = [];
    File.forEach(r => {
      DownloadMerge.push(r.FTP);
    });
    var merger = new PDFMerger();
    let dirBase = `//hrdapps72/FileManagement(Filing)/HousePlanDownloading/MergePDF/MULTIPLEPDF/${Directory}/`;
      for (let item of File) {
        let housecode = item.HouseCode;
        let dir = `${dirBase}/${housecode}/`;
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        let filePath = `${dir}/${ConstructionCode}-${OperationName}.pdf`;
        await merger.add(item.FTP);
        Ftp = `http://hrdapps72:1234/ftp/Filing(FileManagement)/HousePlanDownloading/MergePDF/MULTIPLEPDF/${Directory}/${ConstructionCode}-${OperationName}.pdf`;
        Ftp1 = `http://hrdapps72:1234/ftp/Filing(FileManagement1)/HousePlanDownloading/MergePDF/MULTIPLEPDF/${Directory}/${ConstructionCode}-${OperationName}.pdf`;
        await merger.save(filePath);
   }
    res.send([
      { Directory: Ftp,  Directory1: Ftp1, 
        FileName: `${ConstructionCode}-${OperationName}.pdf`,
        dir: dirBase, Title: req.body[0].Ziptitle, Title1: Directory 
      }]
    );
  } catch (error) {
    logger.error(error);
    console.log(error, 'Error');
    res.status(500).send({ error: 'Internal Server Error' });
  }
});

router.post("/ZipMultipleMergePDF",async (req,res)=>{
  try {
    const pathToFolder = req.body.dir;
    const ZipTitle = req.body.Title1
    const fileNameWithExtension = req.body.FileName;
    const fileNameWithoutExtension = fileNameWithExtension.split('.').slice(0, -1).join('.'); 
    const archiveTitle = ZipTitle  !== '' ? ZipTitle : fileNameWithoutExtension
    if (!fs.existsSync(pathToFolder)) {
      return res.status(404).send('Source folder not found.');
    }
    const output = fs.createWriteStream(`\\\\hrdapps72\\FileManagement(Filing)\\HousePlanDownloading\\MergePDF\\MULTIPLEZIP\\${archiveTitle}.zip`);
    const archive = archiver('zip', {zlib: { level: 9 }});
    output.on('close', function () {
      const toSend = {
      ftp: `http://hrdapps72:1234/ftp/Filing(FileManagement)/HousePlanDownloading/MergePDF/MULTIPLEZIP/${archiveTitle}.zip`,
      ftp1: `http://hrdapps79:1234/ftp/Filing(FileManagement)/HousePlanDownloading/MergePDF/MULTIPLEZIP/${archiveTitle}.zip`,
      fileName: `${archiveTitle}.zip`
      };
      res.send(toSend);
    });
    archive.on('error', function (err) {
      console.error('Error during archive:', err);
      res.status(500).send('Error during archive.');
    });
    archive.pipe(output);
    archive.directory(pathToFolder, false);
    archive.finalize();
  } catch (error) {
    logger.error(error);
    console.error('Error:', error);
    res.status(500).send('Internal Server Error');
  }
})

router.post("/MergeIntoOnePDF", async (req, res) => {
  try {
    let Files = req.body.array;
    let DirectoryTime = req.body.dirtime;
    let Title = req.body.title;
    let OperationNameVal = req.body.OperationNameVal;
    let DownloadMergedPDF = Files.map((re) => re.Ftp);
    let outputDirectory = `\\\\hrdapps72\\FileManagement(Filing)\\HousePlanDownloading\\MergePDF\\MERGED\\${DirectoryTime}`;
    let outputFilePath = `${outputDirectory}\\${Title}(${OperationNameVal}).pdf`;
    if (!fs.existsSync(outputDirectory)) {
      fs.mkdirSync(outputDirectory, { recursive: true });
    }
      const localFilePaths = [];
      for (const pdfUrl of DownloadMergedPDF) {
      const pdfBuffer = await fetch(pdfUrl).then((res) => res.buffer());
      const fileName = path.basename(pdfUrl);
      const localFilePath = path.join(outputDirectory, fileName);
      fs.writeFileSync(localFilePath, pdfBuffer);
      localFilePaths.push(localFilePath);
    }
    const mergedPdf = await mergePDFs(localFilePaths);
    fs.writeFileSync(outputFilePath, mergedPdf);
    
    let forDownloadlink = `http://hrdapps72:1234/ftp/Filing(FileManagement)/HousePlanDownloading/MergePDF/MERGED/${DirectoryTime}/${Title}(${OperationNameVal}).pdf`;
    let forDownloadlink1 = `http://hrdapps72:1234/ftp/Filing(FileManagement1)/HousePlanDownloading/MergePDF/MERGED/${DirectoryTime}/${Title}(${OperationNameVal}).pdf`;
    res.send({ FTP: forDownloadlink,FTP1: forDownloadlink1, FileName: `${Title}(${OperationNameVal}).pdf` });
  } catch (err) {
    console.error("Error merging PDFs:", err);
    res.status(500).send("Error merging PDFs.");
  }
});

async function mergePDFs(pdfPaths) {
  const mergedPdf = await PDFDocument.create();
  for (const pdfPath of pdfPaths) {
    const pdfBytes = fs.readFileSync(pdfPath);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }
  return mergedPdf.save();
}

router.post("/Insert", async (req, res) => {
  try {
    const existingDoc = await FILEMANAGEMENTHRDAPPS79.get(req.body._id);
    req.body.Database._id = existingDoc._id;
    req.body.Database._rev = existingDoc._rev;
    const result = await FILEMANAGEMENTHRDAPPS79.insert(req.body);
    res.send(result);
  } catch (error) {
    logger.error(error);
    const result = await FILEMANAGEMENTHRDAPPS79.insert(req.body);
    res.send(result);
  }
});

router.post("/Delete",(req,res)=>{
  FILEMANAGEMENTHRDAPPS79.destroy(req.body._id, req.body._rev).then((rec)=>{
    res.send(rec);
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
    
router.get(`/getAllHPDMaster`, (req, res) => {
    FILEMANAGEMENTHRDAPPS79.view('HousePlanDownloading','MasterMaintenance',{
      include_docs: true
    }).then(body => {
      let data = body.rows.map(r=>{return r.doc})
      res.send(data)
  })
})

const storage = multer.diskStorage({
    destination: async (req, files, cb) => {
        try {
            let myData = JSON.parse(req.body.myData);
            const dir = `\\\\hrdapps72\\FileManagement(Filing)\\HousePlanDownloading\\CombinedMergePDF\\ForMergeList\\${myData.dirTime}`;
            await fs.mkdir(dir, { recursive: true });
            cb(null, dir);
        } catch (err) {
            console.error(err);
            cb(err, null);
        }
    },
    filename: (req, files, cb) => {
        cb(null, files.originalname);
    }
});

const upload = multer({ storage: storage });

router.post('/submitfilingform', upload.array('files'), async (req, res) => {
  let myData = JSON.parse(req.body.myData);
  try {
      const outputFilePath = await mergeintoonePDF(req.files,myData.FileName,myData.dirTime);
      res.send(outputFilePath);
  } catch (error) {
      logger.error(error);
      console.error('Error in submitfilingform:', error);
      res.status(500).send({ error: 'Internal Server Error' });
  }
});

async function mergeintoonePDF(files, FileName,dirTime) {
  const now =dirTime
  let Files = files;
  let DownloadMergedPDF = Files.map((re) => re.path);
  let Title = 'Merge';
  let ForFileName = FileName == null || FileName === undefined || FileName.trim() === "" ? '-' : FileName;
  let outputDirectory = `\\\\hrdapps72\\FileManagement(Filing)\\HousePlanDownloading\\CombinedMergePDF\\ForMerge\\${now}`;
  let outputFilePath;
  let PDFName = '';
  if (ForFileName != '' || ForFileName != null) {
      outputFilePath = `${outputDirectory}\\${Title}-${ForFileName}.pdf`;
      PDFName = `${ForFileName}.pdf`;
  } else {
      outputFilePath = `${outputDirectory}\\${Title}-${now}.pdf`;
      PDFName = `${now}.pdf`;
  }

  if (!fs.existsSync(outputDirectory)) {
      fs.mkdirSync(outputDirectory, { recursive: true });
  }
  const localFilePaths = [];
  for (const pdfPath of DownloadMergedPDF) {
    const pdfBytes = fs.readFileSync(pdfPath);
    const fileName = path.basename(pdfPath);
    const localFilePath = path.join(outputDirectory, fileName);
    fs.writeFileSync(localFilePath, pdfBytes);
    localFilePaths.push(localFilePath);
  }

  const mergedPdf = await mergePDFs(localFilePaths);
  fs.writeFileSync(outputFilePath, mergedPdf);

  localFilePaths.forEach(filePath => {
    fs.unlinkSync(filePath);
  });

  let returnObj = {
      Path: outputFilePath,
      FileName: PDFName,
      FtpPath: `http://fspcad14:1234/ftp/Filing(FileManagement)/HousePlanDownloading/CombinedMergePDF/ForMerge/${now}/${PDFName}`
  };
  return returnObj;
}

router.post('/reuploadToBoss', async (req, res)=>{
  let item = req.body.data[0]
  
  const filepath = item.FileName.length < 22
    ? `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${item.FilingCode}\\${item.ConstructionCode}\\${item.directoryTime}\\${item.FileName}`
    : `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles(HRD)\\${item.FilingCode}\\${item.ConstructionCode}\\${item.directoryTime}\\${item.FileName}`;

  const sql = `SELECT A.ConstructionCode, A.PlanNo, B.SentProcessRequestDate 
        FROM Constructions A 
        LEFT JOIN ConstructionSchedule B ON A.ConstructionCode = B.ConstructionCode 
        WHERE A.ConstructionCode = '${item.ConstructionCode}'`;
  const rec = await knex.raw(sql);
  if (!rec.length) {
      throw new Error('No records found');
  }
  const [row] = rec;
  let obj = {
    sentType: row.SentProcessRequestDate,
    planNumber: row.PlanNo ? row.PlanNo.trim() : ''
  }
  await fsPromises.access(filepath);
  const myFile = {
      "action": "ADD",
      "customerCode": item.ConstructionCode,
      'planNumber': obj.planNumber,
      "zumenlistNumber": '',
      'hrdId': item.HrdID1 ? item.HrdID1 : item.HrdID,
      'planType': `${item.bossFileType}`,
      'receivedDay': moment().format('YYYY/MM/DD HH:mm:ss'),
      'finishPlanDay': moment().format('YYYY/MM/DD HH:mm:ss'),
      'finishedDay': moment().format('YYYY/MM/DD HH:mm:ss'),
      "plannerCode": '',
      'remarks': item.Remarks,
      'zumenFile': {
      value: fs.createReadStream(filepath),
      options: {
        filename: `${item.FileName}`,
        contentType: "multipart/form-data"
      }
    }
  }
  const options = {
    method: 'POST',
    uri: url,
    formData: myFile,
    auth: { username: 'boss', password: '2uaSKsrg5U'},
    resolveWithFullResponse: true,
  };
  const response = await rp(options);
  if (response.statusCode >= 200 && response.statusCode < 300) {
    console.log('SUCCESSFULLY UPLOADED TO BOSS');
    res.send('SUCCESSFULLY UPLOADED TO BOSS')
    await ifInBossSystem(item);
  } else {
    console.error(`UPLOADED FAILED ${response}`);
  }
})

router.post('/reuploadToBossNew', async (req, res)=>{
  let item = req.body.data[0]
  console.log(item)
  const filepath = item.FileName.length < 22
    ? `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${item.FilingCode}\\${item.ConstructionCode}\\${item.directoryTime}\\${item.FileName}`
    : `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles(HRD)\\${item.FilingCode}\\${item.ConstructionCode}\\${item.directoryTime}\\${item.FileName}`;

  const sql = `SELECT A.ConstructionCode, A.PlanNo, B.SentProcessRequestDate 
        FROM Constructions A 
        LEFT JOIN ConstructionSchedule B ON A.ConstructionCode = B.ConstructionCode 
        WHERE A.ConstructionCode = '${item.ConstructionCode}'`;
  const rec = await knex.raw(sql);
  if (!rec.length) {
      throw new Error('No records found');
  }
  const [row] = rec;
  let obj = {
    sentType: row.SentProcessRequestDate,
    planNumber: row.PlanNo ? row.PlanNo.trim() : ''
  }
  await fsPromises.access(filepath);
  const myFile = {
      "action": "ADD",
      "customerCode": item.ConstructionCode,
      'planNumber': obj.planNumber,
      "zumenlistNumber": '',
      'hrdId': item.HrdID1 ? item.HrdID1 : item.HrdID,
      'planType': `${item.bossFileType}`,
      'receivedDay': moment().format('YYYY/MM/DD HH:mm:ss'),
      'finishPlanDay': moment().format('YYYY/MM/DD HH:mm:ss'),
      'finishedDay': moment().format('YYYY/MM/DD HH:mm:ss'),
      "plannerCode": '',
      'remarks': item.Remarks,
      'zumenFile': {
      value: fs.createReadStream(filepath),
      options: {
        filename: `${item.FileName}`,
        contentType: "multipart/form-data"
      }
    }
  }
  const options = {
    method: 'POST',
    uri: url,
    formData: myFile,
    auth: { username: 'boss', password: '2uaSKsrg5U'},
    resolveWithFullResponse: true,
  };
  const response = await rp(options);
  if (response.statusCode >= 200 && response.statusCode < 300) {
    console.log('SUCCESSFULLY UPLOADED TO BOSS');
    res.send('SUCCESSFULLY UPLOADED TO BOSS')
    await ifInBossSystem(item);
  } else {
    console.error(`UPLOADED FAILED ${response}`);
  }
})

const cache = new Map();

async function ifInBossSystem(rec) {
  const cacheKey = `${rec.ConstructionCode}-${rec.HrdID}-${rec.FilingCode}`;
  console.log(cacheKey);
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  let state = {
    customerCode: rec.ConstructionCode,
    hrdId: rec.HrdID,
    zumentypeid: rec.FilingCode
  };
  try {
    const response = await fetch("http://boss.ichijo.jp/HeadOfficeOperation/api/searchInfo", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        customerCode: state.customerCode,
        zumenType: state.fileType,
        dateType: state.dateType,
        dateFrom: state.dateFrom,
        dateTo: state.dateTo
      })
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    if (!data || !Array.isArray(data.zumenInfos)) {
      return false;
    }
    let existsInBossSystem = data.zumenInfos.some((r) => {
      return r.hrdId == state.hrdId && r.customerCode == state.customerCode && r.zumentypeid == state.zumentypeid;
    });
    cache.set(cacheKey, existsInBossSystem);
    return existsInBossSystem;
  } catch (error) {
    logger.error(error);
    console.error('Error in ifInBossSystem:', error.message);
    throw new Error(error.message);
  }
}

// ==========================================
// NEW BATCH LOGIC (SERVER SIDE)
// ==========================================

// 1. DEFINE API BASE URL
// The client uses 'this.apiFSPCAD14'. Adjust if this is different on the server side.
const API_FSPCAD14 = 'http://10.168.71.99:9999/'; 

// 2. HELPER FUNCTION: Upload Logic (Extracted)
async function uploadSingleItem(item) {
    const filepath = item.FileName.length < 22
        ? `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${item.FilingCode}\\${item.ConstructionCode}\\${item.directoryTime}\\${item.FileName}`
        : `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles(HRD)\\${item.FilingCode}\\${item.ConstructionCode}\\${item.directoryTime}\\${item.FileName}`;

    // SQL Query to get Plan Info
    const sql = `SELECT A.ConstructionCode, A.PlanNo, B.SentProcessRequestDate 
          FROM Constructions A 
          LEFT JOIN ConstructionSchedule B ON A.ConstructionCode = B.ConstructionCode 
          WHERE A.ConstructionCode = '${item.ConstructionCode}'`;
    
    const rec = await knex.raw(sql);
    if (!rec || !rec.length) {
        throw new Error('No records found for Construction Code');
    }
    const [row] = rec;
    
    // Form Data for BOSS API
    const myFile = {
        "action": "ADD",
        "customerCode": item.ConstructionCode,
        'planNumber': row.PlanNo ? row.PlanNo.trim() : '',
        "zumenlistNumber": '',
        'hrdId': item.HrdID1 ? item.HrdID1 : item.HrdID,
        'planType': `${item.bossFileType}`,
        'receivedDay': moment().format('YYYY/MM/DD HH:mm:ss'),
        'finishPlanDay': moment().format('YYYY/MM/DD HH:mm:ss'),
        'finishedDay': moment().format('YYYY/MM/DD HH:mm:ss'),
        "plannerCode": '',
        'remarks': item.Remarks,
        'zumenFile': {
            value: fs.createReadStream(filepath),
            options: {
                filename: `${item.FileName}`,
                contentType: "multipart/form-data"
            }
        }
    };

    const options = {
        method: 'POST',
        uri: url, 
        formData: myFile,
        auth: { username: 'boss', password: '2uaSKsrg5U'},
        resolveWithFullResponse: true,
    };

    // Execute Upload
    const response = await rp(options);
    if (response.statusCode >= 200 && response.statusCode < 300) {
        console.log(`SUCCESSFULLY UPLOADED: ${item.FileName}`);
        return true;
    } else {
        console.error(`UPLOAD FAILED: ${item.FileName} - Status: ${response.statusCode}`);
        return false;
    }
}

// 3. HELPER FUNCTION: Generate Date Range
function getDateArray(start, end) {
    const arr = [];
    let dt = new Date(start);
    const endDate = new Date(end);
    while (dt <= endDate) {
        arr.push(dt.toISOString().split('T')[0]);
        dt.setDate(dt.getDate() + 1);
    }
    return arr;
}

// 4. THE NEW BATCH ROUTE
router.post("/BatchFileEntryCheck", async (req, res) => {
    const { startDate, endDate, selectedDepartment } = req.body;
    
    // Stats object to return to frontend
    const stats = {
        totalProcessed: 0,
        totalUploaded: 0,
        errors: []
    };

    try {
        console.log(`Starting Batch Process: ${startDate} to ${endDate} for ${selectedDepartment}`);
        
        const dateArray = getDateArray(startDate, endDate);

        // 1. Iterate through Dates
        for (const date of dateArray) {
            try {
                // 2. Get Data for specific date
                const response = await axios.post(`${API_FSPCAD14}SharedAPI/getDepartmentsFiltered`, {
                    selectedDepartmentName: selectedDepartment,
                    SelectedDate: date
                });

                if (response.data && Array.isArray(response.data)) {
                    // 3. Iterate through items
                    for (const itemWrapper of response.data) {
                        // Replicate Client Data Logic
                        const dataItem = itemWrapper.data && itemWrapper.data[0] && itemWrapper.data[0];

                        if (dataItem) {
                            stats.totalProcessed++;

                            try {
                                // 4. Check Boss Code
                                let bossRes;
                                try {
                                    bossRes = await axios.get(`http://hrdapps79:9828/getBossCustomerCode/${dataItem.ConstructionCode}/${dataItem.HrdID}/${dataItem.FilingCode}`);
                                } catch (bossErr) {
                                    console.error("Error checking Boss Code:", bossErr.message);
                                    bossRes = { data: [] }; 
                                }

                                const inBoss = bossRes.data.length > 0;

                                // 5. Check Upload Conditions
                                if (inBoss == 0 && dataItem.FilingCode !== '000' && dataItem.FilingCode !== '001') {
                                    console.log(`Processing: ${dataItem.FileName} (Date: ${date})`);
                                    
                                    // Perform Upload
                                    const success = await uploadSingleItem(dataItem);
                                    
                                    if (success) {
                                        stats.totalUploaded++;
                                    } else {
                                        stats.errors.push(`Failed to upload ${dataItem.FileName}`);
                                    }
                                }

                            } catch (itemError) {
                                console.error(`Error processing item ${dataItem.FileName}:`, itemError.message);
                                stats.errors.push(`Item Error: ${dataItem.FileName} - ${itemError.message}`);
                            }
                        }
                    }
                }
            } catch (dateError) {
                console.error(`Error fetching data for date ${date}:`, dateError.message);
                stats.errors.push(`Date Error: ${date} - ${dateError.message}`);
            }
        }

        console.log("Batch Process Completed.", stats);
        res.send({ success: true, ...stats });

    } catch (error) {
        console.error("Critical Batch Error:", error);
        res.status(500).send({ success: false, error: error.message });
    }
});

module.exports = router;
