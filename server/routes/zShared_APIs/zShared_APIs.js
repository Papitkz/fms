
const express = require("express");
const mysql = require("mysql");
const cors = require("cors");
const bodyParser = require("body-parser");
const moment = require("moment");
const router = express.Router();
const _ = require("lodash");
const Excel = require("exceljs");
const mssql = require("mssql");
const PDFMerger = require('pdf-merger-js');
const logger = require('../ErrorLogs/ErrorLogs').logger;
const fs = require('fs-extra')
const path = require('path');
const axios = require('axios')
var archiver = require('archiver');      
const nano = require('nano');

router.use(cors()); 
router.use(express.json({ limit: "50mb" }));
router.use(express.urlencoded({ limit: "50mb", extended: true }));
router.use(express.json())

const FILEMANAGEMENTFSPCAD14 = nano('http://root:admin@10.168.64.164:5984').db.use(`filemanagement_new`)
const FILEMANAGEMENTHRDAPPS65 = nano('http://root:sd1pwd@10.169.141.8:5984').db.use(`customer_information_master`)
const FILEMANAGEMENT79_BEFOREPRODCATEGORY = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_product_category_before`)
const FILEMANAGEMENT79DB_EMP = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_employee_master`)
const FILEMANAGEMENT79_AFTERPRODCATEGORY = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_product_category_after_new`)
const FILEMANAGEMENT79_FMSSYSTEMLOGS = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_system_systemlogs`)
//MAIN DATABASE
//HRDAPPS79
const FILEMANAGEMENTHRDAPPS79 = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_system`)
// const FILEMANAGEMENTHRDAPPS79 = nano('http://root:admin@10.168.64.164:5984').db.use(`filemanagement_new`)

//FSPCAD12
const FILEMANAGEMENTHRDAPPS12 = nano('http://root:admin@10.168.64.164:5984').db.use(`filemanagement_new`)
//FSPCAD14
// const FILEMANAGEMENTHRDAPPS79 = nano('http://root:admin@10.168.64.166:5984').db.use(`filemanagement_new`)


// Helper Functions
function excelDateToJSDate(serial) {
  if (typeof serial !== 'number') return null;
  const utc_days = Math.floor(serial - 25569);
  const utc_seconds = utc_days * 86400;
  const date = new Date(utc_seconds * 1000);
  const fractional_day = serial - Math.floor(serial) + 0.0000001;
  let total_seconds = Math.floor(86400 * fractional_day);
  const seconds = total_seconds % 60;
  total_seconds -= seconds;
  const hours = Math.floor(total_seconds / 3600);
  const minutes = Math.floor((total_seconds % 3600) / 60);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes, seconds);
}

async function downloadFile(url, destination) {
  const writer = fs.createWriteStream(destination);
  const response = await axios({
    url,
    method: 'GET',
    responseType: 'stream'
  });
  response.data.pipe(writer);
  return new Promise((resolve, reject) => {
    writer.on('finish', resolve);
    writer.on('error', reject);
  });
}

async function archiveDirectory(sourceDir, outputPath, archiveTitle) {
  const output = fs.createWriteStream(outputPath);
  const archive = archiver('zip', { zlib: { level: 9 } });
  output.on('close', () => {
    console.log(archive.pointer() + ' total bytes');
    console.log('archiver has been finalized and the output file descriptor has closed.');
  });
  archive.on('error', err => {
    console.error('Error during archive:', err);
    throw err;
  });
  archive.pipe(output);
  archive.directory(sourceDir, false);
  await archive.finalize();
}

const checkDocumentExists = async (id) => {
  try {
    return await FILEMANAGEMENTHRDAPPS79.get(id);
  } catch (error) {
    if (error.statusCode === 404) {
      return null;
    }
    throw error;
  }
};

// GET Routes
router.get(`/getPileMaster`, (req, res) => {
  FILEMANAGEMENTHRDAPPS65.view('getAllMaster','MasterMaintenance',{
      include_docs: true
    }).then(body => {
      let data = body.rows.map(r=>{return r.doc})
      res.send(data)
  })
})

router.get('/getUploadedFilebyUser/:EmployeeCode', (req, res) => {
  const EmployeeCode = req.params.EmployeeCode;

  FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getUploadedByUser', {
    include_docs: true,
    key: [true, `${EmployeeCode}`]
  })
  .then(body => {
    const results = body.rows.map(row => row.doc);

    // Filter valid docs FIRST
    const validDocs = results.filter(doc => 
      doc && doc.data && doc.data.length > 0 && doc.data[0].HrdID !== undefined
    );

    // Format NESTED dates in data[0]
    const processedResults = validDocs.map(doc => {
      const fileData = doc.data[0]; // Get the nested data object
      
      // Format nested uploadedDate
      if (fileData.uploadedDate) {
        const uploadedMoment = moment(fileData.uploadedDate);
        fileData.uploadedDate = uploadedMoment.isValid() 
          ? uploadedMoment.format('YYYY-MM-DD, h:mm:ss a')
          : fileData.uploadedDate;
      }
      
      // Format nested FirstuploadedDate
      if (fileData.FirstuploadedDate) {
        const firstMoment = moment(fileData.FirstuploadedDate);
        fileData.FirstuploadedDate = firstMoment.isValid() 
          ? firstMoment.format('YYYY-MM-DD, h:mm:ss a')
          : fileData.FirstuploadedDate;
      }
      
      return doc;
    });

    res.send(processedResults);
  })
  .catch(error => {
    console.error("Database error:", error);
    res.status(500).send({ message: "Error fetching files from the database." });
  });
});

router.get(`/getELCompany`, (req, res) => {
  FILEMANAGEMENTHRDAPPS79.view('ELAddress','PrefectureandAddresses',{
    include_docs: true
  }).then(body => {
    let data = body.rows.map(r=>{return r.doc})
    res.send(data)
  })
})

router.get('/getELCompany/:Prefecture', (req, res) => {
  let Prefecture = req.params.Prefecture
  FILEMANAGEMENTHRDAPPS79.view('ELAddress', 'getSpecificAddress', { include_docs: true, key: [`${Prefecture}`] }).then(body => {
    let toSend = body.rows.map(data => data.doc)
    res.send(toSend)  
  })
})

router.get('/getUploadedFile/:DepartmentName', (req, res) => {
  let DepartmentName = req.params.DepartmentName
  FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getUploadedByDepartment', { include_docs: true, key: [true,`${DepartmentName}`] }).then(body => {
    let toSend = body.rows.map(data => data.doc)
    res.send(toSend)
  })
})

router.get('/GetUploadedbyFilingMark/:filingmark', (req, res) => {
  let filingmark = req.params.filingmark
  FILEMANAGEMENTHRDAPPS12.view('UploadedFiles', 'getUploadedByFilingMark', { include_docs: true, key: [true,`${filingmark}`] }).then(body => {
    let toSend = body.rows.map(data => data.doc)
    res.send(toSend)
  })
})

router.get('/GetUploadedbyFilingMarkwithCodebyDate/:FilingMark/:Date', (req, res) => {
  let FilingMark = req.params.FilingMark
  let Date = req.params.Date
  FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getUploadedByUserbyDate', 
  { include_docs: true, key: [true,`${FilingMark}`,`${Date}`] }).then(body => {
    let toSend = body.rows.map(data => data.doc)
    res.send(toSend)
  })
})

router.get('/NotUploadedgetUploadedFilebyUser/:EmployeeCode', (req, res) => {
  let EmployeeCode = req.params.EmployeeCode
  FILEMANAGEMENTHRDAPPS79.view('UNotUploadedFiles', 'FilingFiles', { include_docs: true, key: [true,`${EmployeeCode}`] }).then(body => {
    let toSend = body.rows.map(data => data.doc)
    res.send(toSend)
  })
})

router.get(`/GetAllFilingData_new`, (req, res) => {
  FILEMANAGEMENTHRDAPPS79.view('FilingMaster','Filing_New',{
    include_docs: true
  }).then(body => {
    let data = body.rows.map(r=>{return r.doc})
    res.send(data)
  })
})

router.get(`/getSpecificBossCodeHPS/:code`, (req, res) => {
  const code = req.params.code;
  if (!code) {
    return res.status(400).json({ error: "Please provide a valid 'code' parameter." });
  }
  FILEMANAGEMENTHRDAPPS79.view('HousePlanSending', 'MasterMaintenance', {
    include_docs: true
  }).then(body => {
    let data = body.rows.map(r => r.doc).filter(doc => doc.HousePlanTypeAbbreviation === code);
    res.send(data);
  }).catch((error)=> {
    logger.error(error);
    console.error("Error fetching FilingMaster:", error);
    res.sendStatus(500); 
  });
});

router.get(`/getJA_Employee/:code`, (req, res) => {
  const code = req.params.code;
  if (!code) {
    return res.status(400).json({ error: "Please provide a valid 'code' parameter." });
  }
  FILEMANAGEMENTHRDAPPS79.view('JA_Employees', 'ja_employees', {
    include_docs: true
  }).then(body => {
    let data = body.rows.map(r => r.doc).filter(doc => doc.EmployeeCode === code);
    res.send(data);
  }).catch((error)=> {
    logger.error(error);
    console.error("Error fetching JA_Employee:", error);
    res.sendStatus(500); 
  });
});

router.get('/GetCustomerCode/:CustomerCode', async (req, res) => {
  let CustomerCode = req.params.CustomerCode;
  try {
    let body1 = await FILEMANAGEMENTHRDAPPS79.view(
      'UploadedFiles',
      'getUploadedByFilingMarkwithCode1',
      { include_docs: true, key: [true, `${CustomerCode}`] }
    );
    let data1 = body1.rows.map(row => row.doc);
    let transformedData1 = data1.map(doc => {
      if (doc && doc.Ftp) {
        doc.Ftp = doc.Ftp.replace('http://hrdapps72:1234', 'http://fspcad14:1234');
        if (doc.FilingMark === 'TWPB') {
          const regexFtp = /(FilingFiles\/)([^/]+)/;
          const matchFtp = doc.Ftp.match(regexFtp);
          if (matchFtp) {
            const prefix = matchFtp[1];
            const segment = matchFtp[2];
            if (segment.length > 10 && doc.BossCode) {
              doc.Ftp = doc.Ftp.replace(
                regexFtp,
                `${prefix}${doc.BossCode}/${segment}`
              );
            }
          }
        }
      }

      if (doc && doc.DownloadFtp && doc.FilingMark === 'TWPB') {
        doc.DownloadFtp = doc.DownloadFtp.replace('http://hrdapps72:1234', 'http://fspcad14:1234');
        const regexDownload = /(FilingFiles\/\/)([^\/]+)/;
        const matchDownload = doc.DownloadFtp.match(regexDownload);
        if (matchDownload) {
          const prefix = matchDownload[1];
          const segment = matchDownload[2];
          if ((segment.length > 10 || segment.startsWith('564')) && doc.BossCode) {
            doc.DownloadFtp = doc.DownloadFtp.replace(
              regexDownload,
              `${prefix}${doc.BossCode}${segment}`
            );
          }
        }
      }

      if (doc.FilingMark !== 'AD-1' && doc.FilingMark !== 'CY-1') {
        doc.FilingMark = doc.FilingMark.replace(/-/g, '');
      }

      return {
        _id: doc._id,
        _rev: doc._rev,
        data: [doc]
      };
    });

    let body2 = await FILEMANAGEMENTHRDAPPS79.view(
      'UploadedFiles',
      'getUploadedControlNumber',
      { include_docs: true, key: [`${CustomerCode}`, true] }
    );
    let data2 = body2.rows.map(row => row.doc);

    let transformedData2 = data2.map(doc => {
      if (doc.data && doc.data[0]) {
        let d = doc.data[0];

        if (d.Ftp) {
          d.Ftp = d.Ftp.replace('http://hrdapps72:1234', 'http://fspcad14:1234');
          if (d.FilingMark === 'TWPB') {
            const regexFtp = /(FilingFiles\/)([^/]+)/;
            const matchFtp = d.Ftp.match(regexFtp);
            if (matchFtp) {
              const prefix = matchFtp[1];
              const segment = matchFtp[2];
              if (segment.length > 10 && d.BossCode) {
                d.Ftp = d.Ftp.replace(
                  regexFtp,
                  `${prefix}${d.BossCode}/${segment}`
                );
              }
            }
          }
        }

        if (d.DownloadFtp && d.FilingMark === 'TWPB') {
          d.DownloadFtp = d.DownloadFtp.replace('http://hrdapps72:1234', 'http://fspcad14:1234');
          const regexDownload = /(FilingFiles\/\/)([^\/]+)/;
          const matchDownload = d.DownloadFtp.match(regexDownload);
          if (matchDownload) {
            const prefix = matchDownload[1];
            const segment = matchDownload[2];
            if ((segment.length > 10 || segment.startsWith('564')) && d.BossCode) {
              d.DownloadFtp = d.DownloadFtp.replace(
                regexDownload,
                `${prefix}${d.BossCode}/${segment}`
              );
            }
          }
        }

        if (d.FilingMark !== 'AD-1' && d.FilingMark !== 'CY-1') {
          d.FilingMark = d.FilingMark.replace(/-/g, '');
        }
      }

      return doc;
    });

    let combinedData = [...transformedData1, ...transformedData2];
    let filteredData = combinedData.filter(item => item.data[0].Ftp !== '');
    res.send(filteredData);

  } catch (err) {
    console.error(err);``
    res.status(500).send('An error occurred while fetching the data.');
  }
});
router.get('/GetCustomerCodeLatest/:CustomerCode', async (req, res) => {
  let CustomerCode = req.params.CustomerCode;
  try {
    let body1 = await FILEMANAGEMENTHRDAPPS79.view(
      'UploadedFiles',
      'getUploadedByFilingMarkwithCode1',
      { include_docs: true, key: [true, `${CustomerCode}`] }
    );
    let data1 = body1.rows.map(row => row.doc);
    console.log(data1,'dsadsa');
    let transformedData1 = data1.map(doc => {
        // Specify the input format to prevent deprecation warning
        doc.uploadedDate = moment(doc.uploadedDate, 'YYYY-MM-DD, h:mm:ss a').format('YYYY-MM-DD, h:mm:ss a')
        doc.FirstuploadedDate = moment(doc.FirstuploadedDate, 'YYYY-MM-DD, h:mm:ss a').format('YYYY-MM-DD, h:mm:ss a')
      if (doc && doc.Ftp) {
        doc.Ftp = doc.Ftp.replace('http://hrdapps72:1234', 'http://fspcad14:1234');
        if (doc.FilingMark === 'TWPB') {
          const regexFtp = /(FilingFiles\/)([^/]+)/;
          const matchFtp = doc.Ftp.match(regexFtp);
          if (matchFtp) {
            const prefix = matchFtp[1];
            const segment = matchFtp[2];
            if (segment.length > 10 && doc.BossCode) {
              doc.Ftp = doc.Ftp.replace(
                regexFtp,
                `${prefix}${doc.BossCode}/${segment}`
              );
            }
          }
        }
      }

      if (doc && doc.DownloadFtp && doc.FilingMark === 'TWPB') {
        doc.DownloadFtp = doc.DownloadFtp.replace('http://hrdapps72:1234', 'http://fspcad14:1234');
        const regexDownload = /(FilingFiles\/\/)([^\/]+)/;
        const matchDownload = doc.DownloadFtp.match(regexDownload);
        if (matchDownload) { 
          const prefix = matchDownload[1];
          const segment = matchDownload[2];
          if ((segment.length > 10 || segment.startsWith('564')) && doc.BossCode) {
            doc.DownloadFtp = doc.DownloadFtp.replace(
              regexDownload,
              `${prefix}${doc.BossCode}${segment}`
            );
          }
        }
      }

      if (doc.FilingMark !== 'AD-1' && doc.FilingMark !== 'CY-1') {
        doc.FilingMark = doc.FilingMark.replace(/-/g, '');
      }

      return {
        _id: doc._id,
        _rev: doc._rev,
        data: [doc]
      };
    });

    let body2 = await FILEMANAGEMENTHRDAPPS79.view(
      'UploadedFiles',
      'getUploadedControlNumber',
      { include_docs: true, key: [`${CustomerCode}`, true] }
    );
    let data2 = body2.rows.map(row => row.doc);

    let transformedData2 = data2.map(doc => {
      if (doc.data && doc.data[0]) {
        let d = doc.data[0];
        // Specify the input format to prevent deprecation warning
        d.uploadedDate = moment(d.uploadedDate, 'YYYY-MM-DD, h:mm:ss a').format('YYYY-MM-DD, h:mm:ss a')
        d.FirstuploadedDate = moment(d.FirstuploadedDate, 'YYYY-MM-DD, h:mm:ss a').format('YYYY-MM-DD, h:mm:ss a')


        if (d.Ftp) {
          d.Ftp = d.Ftp.replace('http://hrdapps72:1234', 'http://fspcad14:1234');
          if (d.FilingMark === 'TWPB') {
            const regexFtp = /(FilingFiles\/)([^/]+)/;
            const matchFtp = d.Ftp.match(regexFtp);
            if (matchFtp) {
              const prefix = matchFtp[1];
              const segment = matchFtp[2];
              if (segment.length > 10 && d.BossCode) {
                d.Ftp = d.Ftp.replace(
                  regexFtp,
                  `${prefix}${d.BossCode}/${segment}`
                );
              }
            }
          }
        }

        if (d.DownloadFtp && d.FilingMark === 'TWPB') {
          d.DownloadFtp = d.DownloadFtp.replace('http://hrdapps72:1234', 'http://fspcad14:1234');
          const regexDownload = /(FilingFiles\/\/)([^\/]+)/;
          const matchDownload = d.DownloadFtp.match(regexDownload);
          if (matchDownload) {
            const prefix = matchDownload[1];
            const segment = matchDownload[2];
            if ((segment.length > 10 || segment.startsWith('564')) && d.BossCode) {
              d.DownloadFtp = d.DownloadFtp.replace(
                regexDownload,
                `${prefix}${doc.BossCode}${segment}`
              );
            }
          }
        }

        if (d.FilingMark !== 'AD-1' && d.FilingMark !== 'CY-1') {
          d.FilingMark = d.FilingMark.replace(/-/g, '');
        }
      }

      return doc;
    });

    let combinedData = [...transformedData1, ...transformedData2];
    let filteredData = combinedData.filter(item => item.data[0].Ftp !== '');
    res.send(filteredData);

  } catch (err) {
    console.error(err);
    res.status(500).send('An error occurred while fetching the data.');
  }
});

router.get('/getEmployeeCode/:EmployeeCode', (req, res) => {
  let EmployeeCode = req.params.EmployeeCode
  FILEMANAGEMENT79DB_EMP.view('Employee', 'getSpecificEmployee', { include_docs: true, key: [`${EmployeeCode}`] }).then(body => {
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

router.get(`/getSpecificBossCode/:code`, (req, res) => {
  const code = req.params.code;
  if (!code) {
    return res.status(400).json({ error: "Please provide a valid 'code' parameter." });
  }
  FILEMANAGEMENTFSPCAD14.view('FilingMaster', 'Filing_New', {
    include_docs: true
  }).then(body => {
    let data = body.rows.map(r => r.doc).filter(doc => doc.BOSS_Code === code);
    res.send(data);
  }).catch((error)=> {
    logger.error(error);
    console.error("Error fetching FilingMaster:", error);
    res.sendStatus(500); 
  });
});

router.get('/getByDate/:Department', (req, res) => {
  let Department = req.params.Department
  FILEMANAGEMENTFSPCAD14.view('DataExtraction', 'FilingDataExtraction', { include_docs: true, key: [true,`${Department}`] }).then(body => {
    let toSend = body.rows.map(data => data.doc)
    res.send(toSend)  
  })
})

router.get('/GetSPCDownloadMaster/:CUSTOMERCODE/:ID', async (req, res) => {
  const CUSTOMERCODE = req.params.CUSTOMERCODE;
  const ID = req.params.ID;
  try {
    const body = await FILEMANAGEMENTHRDAPPS79.view('HousePlanDownloading', 'MasterDownload', {
      include_docs: true,
      key: [ID]
    });
    const toSend = body.rows.map(data => data.doc);
    
    const forDownload = toSend[0].FilingSelected.map(r => ({ filingmark: r.HRD_FILING_CODE, customercode: CUSTOMERCODE }));
    const downloadResults = await getAllfordownload(forDownload);
    if (downloadResults) {
      res.send(downloadResults);
    } else {
      res.send('NO DATA');
    }
  } catch (error) {
    logger.error(error);
    res.status(500).send(error);
  }
});

router.get(`/GetTY13FilingData`, (req, res) => {
  const allowedCodes = [
    'AR', 'BSA', 'BS', 'HAS', 'JGZ', 'PC', 'PK', 'PR', 'PVBR', 'PW', 
    'TY1', 'TY5', 'TY5F', 'TY6', 'TY7', 'KP', 'TY8', 'TY11', 'TY12', 'TY49', 'F'
  ];
  
  FILEMANAGEMENTHRDAPPS79.view('FilingMaster', 'Filing', {
    include_docs: true
  }).then(body => {
    let data = body.rows
      .map(r => r.doc).filter(doc => allowedCodes.includes(doc.HRD_FILING_CODE)); 
    res.send(data); 
  });
})

// router.get('/GetTY13FilingUploadedRecord/:filingmark/:code', (req, res) => {
//   let filingmark = req.params.filingmark;
//   let code = req.params.code;
//   let promises = [];

//   promises.push(
//     FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getUploadedByFilingMarkwithCode', { include_docs: true, key: [true, `${filingmark}`, `${code}`] })
//   );

//   let hyphenatedFilingmark = `-${filingmark}`;
//   let hyphenatedFilingmark1 = `${filingmark}`;
//   console.log(hyphenatedFilingmark,hyphenatedFilingmark1)
//   promises.push(
//     FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getUploadedByFilingMarkwithCode', { include_docs: true, key: [true, `${hyphenatedFilingmark}`, `${code}`] })
//   );

//   promises.push(
//     FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getUploadedByFilingMarkwithCode1', { include_docs: true, key: [true, `${hyphenatedFilingmark1}`, `${code}`] })
//   );

//   Promise.all(promises).then(results => {
//     const uniqueDocs = new Map();
//   console.log(results)

//     results.forEach(body => {
//       body.rows.forEach(data => {
//         const doc = data.doc;
//         if (!uniqueDocs.has(doc._id)) {
//           uniqueDocs.set(doc._id, doc);
//         }
//       });
//     });

//     let toSend = Array.from(uniqueDocs.values());

//     let filteredAndSorted = toSend.filter((r) => {
//       return r.data[0].Ftp !== '' && r.data[0].uploadedDate !== undefined;
//     }).sort((a, b) => {
//       return new Date(b.data[0].uploadedDate) - new Date(a.data[0].uploadedDate);
//     });

//     console.log(filteredAndSorted)
//     res.send(filteredAndSorted);
//   }).catch(err => {
//     console.error(err);
//     res.status(500).send({ error: 'An error occurred while fetching records.' });
//   });
// });

router.get("/InsertRecord", async (req, res) => {
  let master = await axios.get('http://10.169.130.43:9999/SharedAPI/GetAllFilingData_new')
  
  try {
    for (let i = 0; i < master.data.length; i++) {
      const item = master.data[i];
      item.master = 'FilingSystem'
      delete item._id
      delete item._rev
      console.log(`Inserted item at index ${i}:`, item);
  }
    res.sendStatus(200); 
  } catch (error) {
    logger.error(error);
    console.error("Error inserting data:", error);
    res.sendStatus(500); 
  }
});

router.get("/DownloadPDFALLMerge/:ID/:ConstructionCode", async (req, res) => {
  let ID = req.params.ID
  let ConstructionCode = req.params.ConstructionCode
  let newCodes = []
  let directoryTime = moment().format('YYYYMMDD-hhmmss');

const body = await FILEMANAGEMENTFSPCAD14.view('HousePlanDownloading', 'MasterDownload', {
  include_docs: true,
  key: [ID]
});

newCodes.push({ConstructionCode: ConstructionCode});

// Get docs first, then sort/filter immediately
const HPDFILTEREDMASTER = body.rows
  .map(data => data.doc)
  .map(masterDoc => ({
    ...masterDoc,
    // Filter and sort FilingSelected by SortNum right here
    FilingSelected: masterDoc.FilingSelected
      .filter(item => item.SortNum != null) // Remove items without SortNum
      .sort((a, b) => {
        const sa = Number(a.SortNum) || 0;
        const sb = Number(b.SortNum) || 0;
        return sa - sb;
      })
  }));

  Promise.all(newCodes.map( async (r) => {
      return axios.get(`http://hrdapps79:9999/SharedAPI/GetCustomerCodeLatest/${r.ConstructionCode}`);
    })).then( async(result) => {
      let forDownloadPush = []
          result.forEach( async (r) => {
            r.data.forEach((r1) => {
              if ((r1.data[0].ext === 'pdf' || r1.data[0].ext === 'PDF') &&  r1.data[0].ext !== 'dxf' ) {
                  forDownloadPush.push(r1.data[0]);
              }
            });

          if (forDownloadPush.length == 0) {
            console.log('No Available');
          }else{

            let resultforMERGE = forDownloadPush.reduce((unique, o) => {
              const index = unique.findIndex(
                  (obj) =>  obj.ConstructionCode === o.ConstructionCode && obj.FilingCodefile === o.FilingCodefile
            );
          if (index !== -1) {
                        const currentDate = new Date(unique[index].uploadedDate);
                        const newDate = new Date(o.uploadedDate);
                        if (newDate > currentDate ||
                            (newDate.getTime() === currentDate.getTime() &&
                                o.uploadedTime === 'am' && unique[index].uploadedTime === 'pm')) {
                            unique[index] = o;
                        }
          }else {
                      unique.push(o);
          }
              return unique;  
          },[]);

        // Replace your existing map with this - it will be sorted by Sortnum
          const mergePrinting = resultforMERGE
            .filter(({ FilingMark: id1 }) =>
              HPDFILTEREDMASTER[0].FilingSelected.some(({ HRD_FILING_CODE: id2 }) => id2 === id1)
            )
            .map((item) => {
              const matchingForPrint = HPDFILTEREDMASTER[0].FilingSelected.find(
                ({ HRD_FILING_CODE }) => HRD_FILING_CODE === item.FilingMark
              );
              
              return {
                ...item,
                Sortnum: matchingForPrint ? matchingForPrint.SortNum : null 
              };
            })
            // **CRITICAL**: Sort by Sortnum RIGHT HERE
            .sort((a, b) => {
              const sa = Number(a.Sortnum) || 999999; // Large number for nulls goes last
              const sb = Number(b.Sortnum) || 999999;
              return sa - sb;
            });

          
          let forDownload = []
          let OperationName = HPDFILTEREDMASTER[0].OperationName
          let Directory = directoryTime
          console.log(mergePrinting,'mergePrinting');

          await Promise.all(mergePrinting.filter(async (test) => {
            forDownload.push({
                FTP: test.DownloadFtp,
                ConsCode: ConstructionCode,
                OperationName: OperationName,
                Directory: directoryTime,
                directFTP: test.Ftp,
                sortNum: test.Sortnum,
                FilingMark: test.FilingMark,
            });
        }));
          let DownloadMerge = [];
          let File = forDownload
          File.forEach((r) => {
            DownloadMerge.push(r.Ftp);
          });
          var merger = new PDFMerger();
          let dirBase = `//hrdapps72/FileManagement(Filing)/HousePlanDownloading/MergePDF/MULTIPLEPDF/${Directory}/`;
          let dir = ''
          let filePath = ''
            for (let item of File) {
                dir = `${dirBase}/${ConstructionCode}/`;

                if (!fs.existsSync(dir)) {
                  fs.mkdirSync(dir, { recursive: true });
                }

                filePath = `${dir}${ConstructionCode}-${OperationName}.pdf`;
                await merger.add(item.FTP)
                Ftp = `http://hrdapps72:1234/ftp/Filing(FileManagement)/HousePlanDownloading/MergePDF/MULTIPLEPDF/${Directory}/${ConstructionCode}/${ConstructionCode}-${OperationName}.pdf`;
                Ftp1 = `http://hrdapps72:1234/ftp/Filing(FileManagement1)/HousePlanDownloading/MergePDF/MULTIPLEPDF/${Directory}/${ConstructionCode}/${ConstructionCode}-${OperationName}.pdf`;
                await merger.save(filePath)
              }
              res.send([
                { Directory: Ftp,  FileName: `${ConstructionCode}-${OperationName}.pdf`,dir: dirBase, Title1: Directory }]);
          }
      });
    })
})


router.get('/deleteDepartmentsUpload', async (req, res) => {
  try {
    const departments = [ 
      'Denki', 'Exterior', 'Frame', 'HACCHU', 'Panel Assembly', 
      'Panel Completion', 'Plan Application', 
      'SUIDOU', 'Structural Panel', 
      'Structural Planning A', 'R&D', 
      'UNIT WIRING'
    ];
    const date = '2026-05-09';
    let deletedDocuments = [];

    for (const department of departments) {
      const result = await FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getFilteredDateTrigger', {
        include_docs: true,
        key: [true, department, date]
      });

      const documents = result.rows.map(row => row.doc);
      const filteredDocuments = documents.filter(doc => !doc.data[0].NotUploaded);

      const duplicates = filteredDocuments.filter((doc, index, self) => {
        const hrdId = doc.data[0].HrdID;
        return self.findIndex(item => item.data[0].HrdID === hrdId) !== index;
      });

      const deletePromises = duplicates.map(async (item) => {
        const existingDoc = await checkDocumentExists(item._id);
        if (existingDoc) {
          const deletedDoc = await FILEMANAGEMENTHRDAPPS79.destroy(item._id, item._rev);
          return { 
            id: item._id, 
            rev: item._rev, 
            data: item.data[0],
            deleted: true 
          }; 
        } else {
          console.warn(`Document with ID ${item._id} not found. Skipping deletion.`);
          return null;
        }
      });

      const results = await Promise.all(deletePromises);
      const successfulDeletions = results.filter(result => result !== null);
      deletedDocuments = deletedDocuments.concat(successfulDeletions);
    }

    res.send({ deletedCount: deletedDocuments.length, deletedDocuments });
    
  } catch (error) {
    logger.error(error);
    console.error('Error processing request:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.get(`/getBeforeKakouiraiProdCategory`, (req, res) => {
  FILEMANAGEMENT79_BEFOREPRODCATEGORY.view('ProductCategory','Before_Kakouirai',{
    include_docs: true
  }).then(body => {
    let data = body.rows.map(r=>{return r.doc})
    res.send(data)
  })
})

router.get(`/getAfterKakouiraiProdCategory`, (req, res) => {
  FILEMANAGEMENT79_AFTERPRODCATEGORY.view('ProductCategory', 'After_Kakouirai', {
    include_docs: true
  }).then(body => {
    let data = body.rows.map(r => {
      const doc = r.doc;

      if (doc && doc.productName) {
        doc.productName = doc.productName.replace(/[-_]/g, ' ');
      }
      return doc;
    });
    res.send(data);
  }).catch(err => {
    // It's good practice to add error handling
    console.error("Error fetching product categories:", err);
    res.status(500).send("Failed to retrieve product categories.");
  });
});

// POST Routes
router.post(`/getBossCodeFiltered`, async (req, res) => {
  try {
    let date = req.body.SelectedDate;
    let SelectedBossCode = req.body.SelectedBossCode
    console.log(date,SelectedBossCode);
    const result = await FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getFilteredDateTriggerBossCode', {
      include_docs: true,
      key: [true ,SelectedBossCode, date] 
    });
    const documents = result.rows.map(row => row.doc);
    let b = documents.filter((r)=>{
      return r.data[0].NotUploaded == undefined &&   r.data[0].FileName.length < 22 
      || r.data[0].NotUploaded == null &&   r.data[0].FileName.length < 22
    })
    res.send(b);
    console.log(b.length)
  } catch (error) {
  logger.error(error);
    console.error('Error fetching documents:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});
router.post(`/getDepartmentsFiltered`, async (req, res) => {
  try {
    let department = req.body.selectedDepartmentName;
    let date = req.body.SelectedDate;
    const result = await FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getFilteredDateTrigger', {
      include_docs: true,
      key: [true, department, date]
    });
    const documents = result.rows.map(row => row.doc);
    let b = documents.filter((r)=>{
      return r.data[0].NotUploaded == undefined || r.data[0].NotUploaded == null
    })
    res.send(b);
  } catch (error) {
    logger.error(error);
    console.error('Error fetching documents:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.post("/InsertEMP", async (req, res) => {
  try {
    for (let i = 0; i < req.body.length; i++) {
      const item = req.body[i];
      await FILEMANAGEMENT79DB_EMP.insert(item);
      console.log(`Inserted item at index ${i}:`, item.EmployeeCode);
    }
    res.sendStatus(200); 
  } catch (error) {
    logger.error(error);
    console.error("Error inserting data:", error);
    res.sendStatus(500); 
  }
});

router.post("/deleteEMP", async (req, res) => {
  try {
    for (let i = 0; i < req.body.length; i++) {
      const item = req.body[i];
      await FILEMANAGEMENT79DB_EMP.destroy(item._id,item._rev);
      console.log(`Deleted item at index ${i}:`, item.EmployeeCode);
    }
    res.sendStatus(200); 
  } catch (error) {
    logger.error(error);
    console.error("Error inserting data:", error);
    res.sendStatus(500); 
  }
});

router.post('/getUploadedBFPBPSDate', async (req, res) => {
  try {
    const { array } = req.body;
    if (!Array.isArray(array) || array.length === 0) {
      return res.status(400).json({ success: false, message: 'Array of construction codes is required.' });
    }

    const results = [];

    for (const constructionCode of array) {
      try {
        const bpfViewResult = await FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getUploadedByFilingMarkwithCode', {
          key: [true, 'BPF', constructionCode],
          include_docs: true,
        });

        const bpsViewResult = await FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getUploadedByFilingMarkwithCode', {
          key: [true, 'BPS', constructionCode],
          include_docs: true,
        });

        const parseDate = (rawDate) => {
          if (rawDate === undefined || rawDate === null) return null;

          if (typeof rawDate === 'number') {
            const jsDate = excelDateToJSDate(rawDate);
            return jsDate ? moment(jsDate).format('YYYY/MM/DD') : null;
          } else if (typeof rawDate === 'string') {
            const normalizedDate = rawDate.replace(',', '').trim();
            const m = moment(normalizedDate, ['YYYY-MM-DD h:mm:ss a', 'YYYY-MM-DD H:mm:ss', 'YYYY-MM-DD'], true);
            return m.isValid() ? m.format('YYYY/MM/DD') : null;
          } else {
            const m = moment(rawDate);
            return m.isValid() ? m.format('YYYY/MM/DD') : null;
          }
        };

        let uploadedBpfDate = null;
        if (bpfViewResult.rows.length > 0) {
          const doc = bpfViewResult.rows[0].doc;
          if (doc.data && Array.isArray(doc.data) && doc.data.length > 0) {
            uploadedBpfDate = parseDate(doc.data[0].uploadedDate);
          }
        }

        let uploadedBpsDate = null;
        if (bpsViewResult.rows.length > 0) {
          const doc = bpsViewResult.rows[0].doc;
          if (doc.data && Array.isArray(doc.data) && doc.data.length > 0) {
            uploadedBpsDate = parseDate(doc.data[0].uploadedDate);
          }
        }

        results.push({ ConstructionCode: constructionCode, uploadedBpfDate, uploadedBpsDate });
      } catch (innerErr) {
        results.push({ ConstructionCode: constructionCode, uploadedBpfDate: null, uploadedBpsDate: null, error: innerErr.message });
      }
    }

    res.json(results);
  } catch (err) {
    console.error('Error in /getUploadedBFPBPSDate:', err);
    res.status(500).json({ success: false, message: 'Internal server error', error: err.message });
  }
});

router.get('/getSystemLogs', (req, res) => {
  FILEMANAGEMENT79_FMSSYSTEMLOGS.view('SystemLogs', 'getSystemLogs', {
    include_docs: true
  }).then(body => {
    let data = body.rows.map(r => r.doc);
    data.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.send(data);
  }).catch(error => {
    res.status(500).json({ message: 'Error retrieving logs', error: error.message });
  });
});

router.post('/insertSystemLogs', async (req, res) => {
  const { ver, caption, details, date, year, fileName } = req.body;

  // 1. Validation
  if (!ver || !caption || !details || !date) {
    return res.status(400).json({ error: "Please complete all fields." });
  }

  try {
    // 2. Fetch all existing logs
    // Note: .list({include_docs: true}) gets all documents in the database
    const allDocs = await FILEMANAGEMENT79_FMSSYSTEMLOGS.list({ include_docs: true });

    // 3. Prepare old logs for bulk update (setting color to green)
    const updatedOldLogs = allDocs.rows
      .map(row => {
        const doc = row.doc;
        // Only update if it's not already green and isn't a design document
        if (doc.color !== 'green' && !doc._id.startsWith('_design/')) {
          return { ...doc, color: 'green' };
        }
        return null;
      })
      .filter(doc => doc !== null);

    // 4. Perform bulk update if there are logs to change
    if (updatedOldLogs.length > 0) {
      await FILEMANAGEMENT79_FMSSYSTEMLOGS.bulk({ docs: updatedOldLogs });
    }

    // 5. Prepare the NEW document (set to red)
    const newLog = {
      ver,
      caption,
      details,
      date,
      year,      // Added based on your data structure
      fileName: fileName || "", // Added based on your data structure
      color: 'red',
      createdAt: new Date().toISOString()
    };

    // 6. Insert the new red log
    const response = await FILEMANAGEMENT79_FMSSYSTEMLOGS.insert(newLog);

    res.status(200).json({ 
      message: "Previous logs updated to green and new log saved as red", 
      id: response.id 
    });

  } catch (error) {
    console.error("Error processing system logs:", error);
    res.status(500).json({ error: "Failed to process system logs" });
  }
});

async function getAllfordownload(forDownload) {
  const downloadResults = [];
  const directoryTime = moment().format('YYYYMMDD-hhmmss');
  const archiveTitle = `FMS${directoryTime}`;
  const destinationDir = `\\\\hrdapps60\\FileManagement(Filing)\\HousePlanDownloading\\PDFFolders\\PDFs\\FMS${directoryTime}`;

  try {
    await fs.promises.mkdir(destinationDir, { recursive: true });
        let result = await axios.get(`http://hrdapps79:9999/SharedAPI/GetCustomerCodeLatest/${forDownload[0].customercode}`);
        const forPrintable = result.data.flatMap((r) => r.data);
        let forPrinting = []
          forPrintable.map((rr2)=>{
              forPrinting.push(rr2) 
            });
            let resultforTRY = forPrinting.reduce((unique, o) => {
              const index = unique.findIndex(obj =>
                  obj.ConstructionCode === o.ConstructionCode && obj.FilingCodefile === o.FilingCodefile
              );
                      
              if (index >= 0) {
                  const existingDate = new Date(unique[index].uploadedDate);
                  const currentDate = new Date(o.uploadedDate);
                  if (currentDate > existingDate) {
                      unique[index] = o;
                  }
              } else {
                  unique.push(o);
              }
                    return unique;
              }, []);
              
              let results = resultforTRY.filter(({ FilingMark: id1 }) => forDownload.some(({ filingmark: id2 }) => id2 === id1)
              ).map((item) => {
                  const matchingForPrint = forDownload.find(({ filingmark }) => filingmark === item.FilingMark);
                  return {
                      ...item,
                      Sortnum: matchingForPrint ? matchingForPrint.SortNum : null
                  };
              });
          for (const r of results) {
              const pathToFolder = r.Ftp;
              const destinationFilePath = path.join(destinationDir, `${r.ConstructionCode}${r.FilingMark}.pdf`);
              await downloadFile(pathToFolder, destinationFilePath);
          }

        const outputPath = `\\\\hrdapps60\\FileManagement(Filing)\\HousePlanDownloading\\PDFFolders\\ZipFiles\\${archiveTitle}.zip`;
        await archiveDirectory(destinationDir, outputPath, archiveTitle);
        const downloadResult = {
          ftp: `http://fspcad14:1234/ftp/Filing(FileManagement1)/HousePlanDownloading/PDFFolders/ZipFiles/${archiveTitle}.zip`,
          fileName: directoryTime,
          ZipTitle: archiveTitle
        };
        downloadResults.push(downloadResult);
        return downloadResult.ftp;
      } catch (error) {
         logger.error(error);
        downloadResults.push({ error: 'Internal Server Error' });
        return null;
      }
}


router.get('/checkRecord', async (req, res) => {
  let recordSet = [
    'U720688-2026',
  ];

  let forSend = [];

  try {
    // First, get all the initial data
    const initialResponses = await Promise.all(
      recordSet.map(async (item) => {
        try {
          return await axios.get(`http://hrdapps79:9999/SharedAPI/GetCustomerCodeLatest/${item}`);
        } catch (error) {
          console.error(`Error fetching ${item}:`, error);
          return null;
        }
      })
    );

    // Process each response
    const bossChecks = [];
    initialResponses.forEach((response, index) => {
      if (!response) return;

      response.data.forEach(itemm => {
        if (itemm.data && itemm.data[0] && itemm.data[0].FilingCode === '749') {
          const record = itemm.data[0];
          bossChecks.push(
            axios.get(`http://hrdapps79:9828/getBossCustomerCode/${record.ConstructionCode}/${record.HrdID}/${record.FilingCode}`)
              .then(checkdata => {
                record.atBoss = checkdata.data.length > 0;
                forSend.push(record);
              })
              .catch(error => {
                console.error(`Error checking boss for ${record.FilingCode}:`, error);
                record.atBoss = false;
                forSend.push(record);
              })
          );
        }
      });
    });

    // Wait for all boss checks to complete
    await Promise.all(bossChecks);

    // Send the final result
    res.json({
      success: true,
      recordsWith764: forSend,
      count: forSend.length
    });

  } catch (error) {
    console.error('Error in checkRecord:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

const knexConfig = {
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
  pool: {
    min: 2,
    max: 10
  }
};
const fsPromises = fs.promises;
var knex2 = require('knex')(knexConfig);
let url = "http://10.11.1.166/bossservice2/rest/zumen/registForHrd"; // AFTER KAKOUIRAI ONLY
const rp = require('request-promise');

// router.get(`/getDepartmentsFilteredNEW1`, async (req, res) => {
//   try {
//     let department = 'HACCHU';
//     const startDate = new Date('2026-01-19');
//     const endDate = new Date('2026-01-19');
    
//     let allMatchingDocuments = [];
//     for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
//       const date = d.toISOString().split('T')[0]; 
      
//       const result = await FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getFilteredDateTrigger', {
//         include_docs: true,
//         key: [true, department, date]
//       });
//       for (const row of result.rows) {
//         const doc = row.doc;
//         if (doc.data && doc.data[0]) {
//           const docData = doc.data[0];
//           // 1. Get PlanNo (safe)
//           const rec = await knex2.raw(`
//             SELECT A.ConstructionCode, A.PlanNo, B.SentProcessRequestDate 
//             FROM Constructions A 
//             LEFT JOIN ConstructionSchedule B ON A.ConstructionCode = B.ConstructionCode 
//             WHERE A.ConstructionCode = ?
//           `, [docData.ConstructionCode]);
          
//           const planNo = rec[0]?.PlanNo?.trim() || '';
//           const fileName = docData.FileName || '';
          
//           // 2. Check Boss API with TIMEOUT (502 fix)
//           let checkifinBoss;
//           try {
//             const controller = new AbortController();
//             const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout
            
//             checkifinBoss = await axios.get(
//               `http://hrdapps79:9828/getBossCustomerCode/${docData.ConstructionCode}/${docData.HrdID}/${docData.FilingCode}`,
//               { signal: controller.signal }
//             );
//             clearTimeout(timeout);
//           } catch (timeoutError) {
//             console.log(`? Boss check timeout for ${docData.ConstructionCode}`);
//             checkifinBoss = { data: [] }; // Treat timeout as "not found"
//           }
//          console.log(`? PROCESS: ${docData.ConstructionCode} , ${docData.FilingCode}`);
          
//           // 3. If NOT in Boss, process & upload
//           if (checkifinBoss.data.length === 0) {
//             allMatchingDocuments.push(docData);
            
//             // ? UPLOAD IMMEDIATELY (don't queue)
//             try {
//               await fsPromises.access(docData.Server, fs.constants.R_OK);
              
//               const myFile = {
//                 "action": "ADD",
//                 "customerCode": docData.ConstructionCode,
//                 "planNumber": planNo,
//                 "zumenlistNumber": '',
//                 "hrdId": docData.HrdID,
//                 "planType": docData.bossFileType || '',
//                 "receivedDay": moment().format('YYYY/MM/DD HH:mm:ss'),
//                 "finishPlanDay": moment().format('YYYY/MM/DD HH:mm:ss'),
//                 "finishedDay": moment().format('YYYY/MM/DD HH:mm:ss'),
//                 "plannerCode": '',
//                 "remarks": `transfer from ${docData.FirstuploadedDate}`,
//                 "zumenFile": {
//                   value: fs.createReadStream(docData.Server),
//                   options: {
//                     filename: fileName,
//                     contentType: "multipart/form-data"
//                   }
//                 }
//               };

//               const options = {
//                 method: 'POST',
//                 uri: url, // Make sure 'url' is defined!
//                 formData: myFile,
//                 auth: { username: 'boss', password: '2uaSKsrg5U' },
//                 resolveWithFullResponse: true,
//                 timeout: 30000
//               };

//               const response = await rp(options);
              
//               if (response.statusCode >= 200 && response.statusCode < 300) {
//                 console.log(`? Uploaded: ${docData.ConstructionCode} , ${docData.FilingCode}`);
//                 docData.uploadStatus = 'success';
//                 docData.retention = 1;
//               } else {
//                 console.log(`? Upload failed: ${response.statusCode}`);
//                 docData.uploadStatus = 'failed';
//               }
//             } catch (uploadError) {
//               console.log(`? Upload error ${docData.ConstructionCode}:`, uploadError.message);
//               docData.uploadStatus = 'error';
//             }
//           }
//         }
//       }
//     }
    
//     // ? SEND RESPONSE IMMEDIATELY AFTER ALL PROCESSING
//     console.log(`? Finished processing ${allMatchingDocuments.length} documents`);
//     res.send(allMatchingDocuments); // ?? SIMPLE res.send!
    
//   } catch (error) {
//     console.error('? Error:', error.message);
//     if (!res.headersSent) {
//       res.status(500).json({ error: 'Server Error' });
//     }
//   }
// });


// router.get(`/getDepartmentsFilteredNEW1`, async (req, res) => {
//   try {
//     let department = 'HACCHU';
//     // Hardcoded dates from your snippet
//     const startDate = new Date('2026-12-11');
//     const endDate = new Date('2026-12-11');
    
//     let allMatchingDocuments = [];
    
//     // ?? STEP 1: Collect ALL documents
//     console.log('?? Scanning documents...');
//     for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
//       const date = d.toISOString().split('T')[0]; 
//       const result = await FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getFilteredDateTrigger', {
//         include_docs: true,
//         key: [true, department, date]
//       });
      
//       result.rows
//         .filter(row => row.doc?.data?.[0])
//         .forEach(row => allMatchingDocuments.push(row.doc.data[0]));
//     }
    
//     const totalDocs = allMatchingDocuments.length;
//     console.log(`?? Found ${totalDocs} documents to process`);
    
//     // ?? STEP 2: SEQUENTIAL PROCESSING (1 Item at a time)
//     const MAX_CONCURRENT = 1; // ? 1 at a time to strictly control flow
//     const processPromises = [];
    
//     for (let i = 0; i < totalDocs; i += MAX_CONCURRENT) {
//       const batch = allMatchingDocuments.slice(i, i + MAX_CONCURRENT);
      
//       console.log(`? Processing Item ${i + 1}/${totalDocs}`);
      
//       // Process batch in parallel (max 1 at once here)
//       const batchPromises = batch.map((docData, batchIndex) => {
//         const globalIndex = i + batchIndex + 1;
//         return processDocumentFast(docData, globalIndex, totalDocs);
//       });
      
//       await Promise.allSettled(batchPromises);
      
//       // ?? 1 SECOND DELAY between items
//       if (i + MAX_CONCURRENT < totalDocs) {
//         console.log(`?? Waiting 1 second...`);
//         await new Promise(resolve => setTimeout(resolve, 1000)); 
//       }
//     }
    
//     // ? FILTER: ONLY RETURN ITEMS THAT ARE RE-UPLOADING
//     // We filter for documents that have 'processingIndex', meaning they passed the check
//     // and are queued for upload (skipped items return null and don't have this index).
//     const documentsToReturn = allMatchingDocuments.filter(doc => doc.processingIndex);
    
//     console.log(`\n?? FINAL STATS [${totalDocs} SCANNED]:`);
//     console.log(`?? Re-uploading: ${documentsToReturn.length}`);
//     console.log(`??  Skipped (Exists in BOSS): ${totalDocs - documentsToReturn.length}`);
//     // Send only the items that required re-upload
//     res.send(documentsToReturn);
    
//   } catch (error) {
//     console.error('?? CRASH:', error.message);
//     if (!res.headersSent) res.status(500).send([]);
//   }
// });

router.get(`/getDepartmentsFilteredNEW1`, async (req, res) => {
  try {
    let department = 'Exterior';
    const url = "http://10.11.1.166/bossservice2/rest/zumen/registForHrd";
    
    // Hardcoded dates
    const startDate = new Date('2026-04-01');
    const endDate = new Date('2026-01-26');

    let allMatchingDocuments = [];

    // ?? STEP 1: Collect ALL documents
    console.log('?? Scanning documents...');
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const date = d.toISOString().split('T')[0]; 
      const result = await FILEMANAGEMENTHRDAPPS79.view('UploadedFiles', 'getFilteredDateTrigger', {
        include_docs: true,
        key: [true, department, date]
      });
      
      result.rows
        .filter(row => row.doc?.data?.[0])
        .forEach(row => allMatchingDocuments.push(row.doc.data[0]));
    }
    // ?? STEP 2: Filter by BossCode Q22 OR Q23
    const filteredDocuments = allMatchingDocuments.filter(doc => 
      doc.FilingCode == 'Q22' || doc.FilingCode == 'Q23'
    );
    res.send(filteredDocuments);

    // const totalDocs = filteredDocuments.length;
    // console.log(`?? Found ${totalDocs} documents to process`);

    // res.send(results);

    // ?? STEP 3: SEQUENTIAL PROCESSING - UPLOAD ONE BY ONE, WAIT FOR COMPLETION
    // const results = [];
    
    // for (let i = 0; i < totalDocs; i++) {
    //   const docData = filteredDocuments[i];
    //   console.log(`\n? [${i+1}/${totalDocs}] Processing: (${docData.FilingCode}) ${docData.ConstructionCode}`);
      
    //   // Skip empty paths
    //   if (!docData.Server || docData.Server.trim() === '') {
    //     console.log(`  ? [${i+1}/${totalDocs}] EMPTY PATH - SKIP`);
    //     continue;
    //   }

    //   try {
    //     // ? PARALLEL PRE-CHECKS
    //     const [fileCheck, sqlCheck, bossCheck] = await Promise.allSettled([
    //       fsPromises.access(docData.Server, fs.constants.R_OK),
    //       knex2.raw(`SELECT PlanNo FROM Constructions WHERE ConstructionCode = ?`, [docData.ConstructionCode]),
    //       axios.get(`http://hrdapps79:9828/getBossCustomerCode/${docData.ConstructionCode}/${docData.HrdID}/${docData.FilingCode}`, {
    //         timeout: 5000
    //       }).catch(() => ({ data: [] }))
    //     ]);
    //     console.log(sqlCheck.value)

    //     const planNo = sqlCheck.value[0].PlanNo
    //     const bossRecords = (bossCheck.status === 'fulfilled' ? bossCheck.value.data.length : 0);
        
    //     console.log(`  ?? Boss: ${bossRecords}, PlanNo: ${planNo}, File: ${fileCheck.status}`);

    //     // ? SKIP if already in Boss OR file missing
    //     if (bossRecords > 0 || fileCheck.status !== 'fulfilled') {
    //       console.log(`  ?? SKIP (Boss=${bossRecords}, File=${fileCheck.status})`);
    //       continue;
    //     }

    //     // ?? UPLOAD THIS FILE NOW - BLOCKING (wait for completion)
    //     console.log(`  ?? UPLOADING [${i+1}/${totalDocs}]...`);
    //     const uploadResult = await uploadFileSequential(docData, planNo, url, i+1, totalDocs);
        
    //     results.push(uploadResult);
    //     console.log(`  ? [${i+1}/${totalDocs}] COMPLETE`);

    //   } catch (e) {
    //     console.log(`  ?? [${i+1}/${totalDocs}] ERROR: ${e.message}`);
    //     results.push({
    //       ...docData,
    //       uploadStatus: `error: ${e.message}`,
    //       processingIndex: i+1
    //     });
    //   }
    // }
    // console.log(`\n?? FINAL RESULTS: ${results.length}/${totalDocs} processed`);
    // res.send(results);

  } catch (error) {
    console.error('?? CRASH:', error.message);
    if (!res.headersSent) res.status(500).send([]);
  }
});

// ?? SEQUENTIAL UPLOAD - YOUR EXACT FORMAT
async function uploadFileSequential(docData, planNo, url, index, totalDocs) {
  return new Promise((resolve, reject) => {
    console.log(`  ?? [${index}/${totalDocs}] Streaming: ${docData.FileName}`);
    
    const myFile = {
      "action": "ADD",
      "customerCode": docData.ConstructionCode,
      'planNumber': planNo ? planNo : '-',
      "zumenlistNumber": '',
      'hrdId': docData.HrdID,
      'planType': docData.FilingCode,
      'receivedDay': moment().format('YYYY/MM/DD HH:mm:ss'),
      'finishPlanDay': moment().format('YYYY/MM/DD HH:mm:ss'),
      'finishedDay': moment().format('YYYY/MM/DD HH:mm:ss'),
      "plannerCode": '',
      'remarks':`REUPLOADED FROM DATE ${docData.FirstuploadedDate}`,
      'zumenFile': {
        value: fs.createReadStream(docData.Server),
        options: {
          filename: `${docData.FileName}`,
          contentType: "multipart/form-data"
        }
      }
    };
    console.log(myFile)
     const options = {
      method: 'POST',
      uri: url,
      formData: myFile,
      auth: { username: 'boss', password: '2uaSKsrg5U' },
      resolveWithFullResponse: true,
    };

    rp(options)
    .then(response => {
      const result = {
        ...docData,
        processingIndex: index,
        uploadStatus: response.statusCode === 200 ? 'success' : `http-${response.statusCode}`,
        responseTime: response.time || 0,
        retention: response.statusCode === 200 ? 1 : 0,
        planNo: planNo
      };
      
      console.log(`  ? [${index}/${totalDocs}] SUCCESS (${response.time || 'N/A'}ms)`);
      resolve(result);
    })
    .catch(error => {
      const result = {
        ...docData,
        processingIndex: index,
        uploadStatus: `error: ${error.message}`,
        planNo: planNo
      };
      
      console.log(`  ? [${index}/${totalDocs}] FAILED: ${error.message}`);
      resolve(result); // Still resolve to continue queue
    });
  });
}


router.get('/GetTY13FilingUploadedRecord/:FilingMark/:CustomerCode', async (req, res) => {
  let CustomerCode = req.params.CustomerCode;
  let FilingMark = req.params.FilingMark;

  try {
    let body1 = await FILEMANAGEMENTHRDAPPS79.view(
      'UploadedFiles',
      'getUploadedByFilingMarkwithCode1',
      { include_docs: true, key: [true, `${CustomerCode}`] }
    );
    let data1 = body1.rows.map(row => row.doc);
    // console.log(data1, 'dsadsa'); // Commented out to reduce console noise, uncomment if needed

    let transformedData1 = data1.map(doc => {
      // Specify the input format to prevent deprecation warning
      doc.uploadedDate = moment(doc.uploadedDate, 'YYYY-MM-DD, h:mm:ss a').format('YYYY-MM-DD, h:mm:ss a')
      doc.FirstuploadedDate = moment(doc.FirstuploadedDate, 'YYYY-MM-DD, h:mm:ss a').format('YYYY-MM-DD, h:mm:ss a')
      
      if (doc && doc.Ftp) {
        doc.Ftp = doc.Ftp.replace('http://hrdapps72:1234', 'http://fspcad14:1234');
        if (doc.FilingMark === 'TWPB') {
          const regexFtp = /(FilingFiles\/)([^/]+)/;
          const matchFtp = doc.Ftp.match(regexFtp);
          if (matchFtp) {
            const prefix = matchFtp[1];
            const segment = matchFtp[2];
            if (segment.length > 10 && doc.BossCode) {
              doc.Ftp = doc.Ftp.replace(
                regexFtp,
                `${prefix}${doc.BossCode}/${segment}`
              );
            }
          }
        }
      }

      if (doc && doc.DownloadFtp && doc.FilingMark === 'TWPB') {
        doc.DownloadFtp = doc.DownloadFtp.replace('http://hrdapps72:1234', 'http://fspcad14:1234');
        const regexDownload = /(FilingFiles\/\/)([^\/]+)/;
        const matchDownload = doc.DownloadFtp.match(regexDownload);
        if (matchDownload) {
          const prefix = matchDownload[1];
          const segment = matchDownload[2];
          if ((segment.length > 10 || segment.startsWith('564')) && doc.BossCode) {
            doc.DownloadFtp = doc.DownloadFtp.replace(
              regexDownload,
              `${prefix}${doc.BossCode}${segment}`
            );
          }
        }
      }

      if (doc.FilingMark !== 'AD-1' && doc.FilingMark !== 'CY-1') {
        doc.FilingMark = doc.FilingMark.replace(/-/g, '');
      }

      return {
        _id: doc._id,
        _rev: doc._rev,
        data: [doc]
      };
    });

    let body2 = await FILEMANAGEMENTHRDAPPS79.view(
      'UploadedFiles',
      'getUploadedControlNumber',
      { include_docs: true, key: [`${CustomerCode}`, true] }
    );
    let data2 = body2.rows.map(row => row.doc);

    let transformedData2 = data2.map(doc => {
      if (doc.data && doc.data[0]) {
        let d = doc.data[0];
        // Specify the input format to prevent deprecation warning
        d.uploadedDate = moment(d.uploadedDate, 'YYYY-MM-DD, h:mm:ss a').format('YYYY-MM-DD, h:mm:ss a')
        d.FirstuploadedDate = moment(d.FirstuploadedDate, 'YYYY-MM-DD, h:mm:ss a').format('YYYY-MM-DD, h:mm:ss a')

        if (d.Ftp) {
          d.Ftp = d.Ftp.replace('http://hrdapps72:1234', 'http://fspcad14:1234');
          if (d.FilingMark === 'TWPB') {
            const regexFtp = /(FilingFiles\/)([^/]+)/;
            const matchFtp = d.Ftp.match(regexFtp);
            if (matchFtp) {
              const prefix = matchFtp[1];
              const segment = matchFtp[2];
              if (segment.length > 10 && d.BossCode) {
                d.Ftp = d.Ftp.replace(
                  regexFtp,
                  `${prefix}${d.BossCode}/${segment}`
                );
              }
            }
          }
        }

        if (d.DownloadFtp && d.FilingMark === 'TWPB') {
          d.DownloadFtp = d.DownloadFtp.replace('http://hrdapps72:1234', 'http://fspcad14:1234');
          const regexDownload = /(FilingFiles\/\/)([^\/]+)/;
          const matchDownload = d.DownloadFtp.match(regexDownload);
          if (matchDownload) {
            const prefix = matchDownload[1];
            const segment = matchDownload[2];
            if ((segment.length > 10 || segment.startsWith('564')) && d.BossCode) {
              d.DownloadFtp = d.DownloadFtp.replace(
                regexDownload,
                `${prefix}${d.BossCode}${segment}`
              );
            }
          }
        }

        if (d.FilingMark !== 'AD-1' && d.FilingMark !== 'CY-1') {
          d.FilingMark = d.FilingMark.replace(/-/g, '');
        }
      }

      return doc;
    });

   let combinedData = [...transformedData1, ...transformedData2];

    // Sort by uploadedDate in descending order (latest first)
    combinedData.sort((a, b) => {
      const dateA = new Date(a.data[0].uploadedDate);
      const dateB = new Date(b.data[0].uploadedDate);
      return dateB - dateA;  // Latest first
    });

    // Filter after sorting
    let filteredData = combinedData.filter(item => {
      const hasFtp = item.data[0].Ftp !== '';
      const isMatchingMark = item.data[0].FilingMark === FilingMark;
      return hasFtp && isMatchingMark;
    });

    res.send(filteredData);


  } catch (err) {
    console.error(err);
    res.status(500).send('An error occurred while fetching the data.');
  }
});

module.exports = router; 
