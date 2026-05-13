const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");
const moment = require("moment");
const router = express.Router();
const _ = require("lodash");
const Excel = require("exceljs");
const mssql = require("mssql");
const multer = require('multer');
const fs = require('fs-extra');
const nano = require("nano");
const request = require("request-promise-native");
const axios = require('axios');
const cron = require('node-cron'); // Import node-cron

router.use(cors());
router.use(express.json({ limit: "50mb" }));
router.use(express.urlencoded({ limit: "50mb", extended: true }));

// COUCHDB CONNECTION
const FileManagementSDFS14 = nano('http://root:admin@10.168.64.166:5984').db.use(`filemanagement_new`);
const FILEMANAGEMENT79DB = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_system`)


// FORMATTING DATE FOR FOLDER CREATION
const now = moment();
const formattedCompletionDay = now.format('YYYYMMDD-HHmmss');

//! NOTE: RUN ALL OF THIS ONLY ON THE CLIENT SIDE OF THE DEPLOYED SYSTEM (HRDAPPS79 SERVER ONLY).

// // Function to fetch data from the BOSS API
// async function fetchIchijoData() {
//     const BossCodes = ['609', '756', '529', '532', '695', '696', '711'];
//     const today = moment().format('YYYY/MM/DD')
//     const dateFrom = today; // Date range start for BOSS system
//     const dateTo = today;   // Date range end for BOSS system
//     const dateType = "1";   // Fixed date type for BOSS system

//     const results = []; // Array to hold results from BOSS system

//     // Loop through each BossCode to gather data
//     try {
//         for (const BossCode of BossCodes) {
//             // Prepare the state object for the API request
//             const state = {
//                 customerCode: "", // This field should remain unchanged
//                 dateFrom: dateFrom,
//                 dateTo: dateTo,
//                 dateType: dateType,
//                 zumenType: BossCode
//             };
        
//             // Define the BOSS API URL
//             const url = `http://boss.ichijo.jp/HeadOfficeOperation/api/searchInfo`;
//             // Make a POST request to the BOSS API using Axios
//             const result = await axios.post(url, state);
        
//             // Check if zumenInfos exists and is an array
//             if (result.data.zumenInfos && Array.isArray(result.data.zumenInfos)) {
//                 // Filter zumenInfos to exclude those with HRD_ID containing "FMS"
//                 const filteredZumenInfos = result.data.zumenInfos.filter(zumenInfo => 
//                     !zumenInfo.HRD_ID || !zumenInfo.HRD_ID.includes("FMS")
//                 );
        
//                 // Map through the filtered zumenInfos to add additional properties
//                 const zumenInfosWithPdf = filteredZumenInfos.map(zumenInfo => {
//                     const FilingMark =
//                         zumenInfo.zumentypeid == 609 ? 'DE' :
//                         zumenInfo.zumentypeid == 756 ? 'TY4' :
//                         zumenInfo.zumentypeid == 529 ? 'DRN' :
//                         zumenInfo.zumentypeid == 532 ? 'DRH' :
//                         zumenInfo.zumentypeid == 695 ? 'WIR' :
//                         zumenInfo.zumentypeid == 696 ? 'AC' :
//                         zumenInfo.zumentypeid == 711 ? 'IAS' : '-';


//                     const PlanTitle =
//                         zumenInfo.zumentypeid == 609 ? 'A67_DenkiPlan.電気図面' :
//                         zumenInfo.zumentypeid == 756 ? 'A20_TY4_ｼｯｸﾊｳｽ関係書類(電気図)' :
//                         zumenInfo.zumentypeid == 529 ? 'RemoteNiche.ﾘﾓｺﾝﾆｯﾁ図' :
//                         zumenInfo.zumentypeid == 532 ? 'RimoteHeight.ﾘﾓｺﾝ高さ指示書' :
//                         zumenInfo.zumentypeid == 695 ? 'SV Solar Wire.配線経路図-幹線太陽光等' :
//                         zumenInfo.zumentypeid == 696 ? 'Q-Aircon.ｴｱｺﾝ経路図面' :
//                         zumenInfo.zumentypeid == 711 ? 'A66_照明仕様書' : '-';
        
//                     const FileName = `${zumenInfo.customerCode}${FilingMark}.PDF`;
        
//                     // Return the modified zumenInfo object with additional properties
//                     return {
//                         ...zumenInfo,
//                         downloadPdf: `http://boss.ichijo.jp/HeadOfficeOperation/api/downloadZumen?customerCode=${zumenInfo.customerCode}&url=http://app.ichijo.jp/files/${zumenInfo.filename}`,
//                         FilingMark: FilingMark,
//                         FileName: FileName,
//                         PlanTitle: PlanTitle
//                     };
//                 });
        
//                 // Push the results for the current BossCode into the results array
//                 results.push({ BossCode: BossCode, zumenInfos: zumenInfosWithPdf });
//             } else {
//                 // If no zumenInfos found, push an empty array for the current BossCode
//                 results.push({ BossCode: BossCode, zumenInfos: [] });
//             }
//         }

//         // Send the aggregated results back to the client
//         await createDirectory(results);
//     } catch (error) {
//         console.error('Error fetching data:', error);
//     }
// }

// // Schedule a task to run every hour {'0 * * * *'}
// cron.schedule('0 * * * *', () => {
//     console.log('Triggering getIchijo_DC every hour');
//     fetchIchijoData(); // Call the function directly
// });

// //! PROCESS 2
// async function createDirectory(arrayRecord) {
//     let DataFromBoss = [];

//     // Use flatMap to extract zumen Infos from each item and flatten the result
//     DataFromBoss = arrayRecord.flatMap(item => item.zumenInfos || []);

//     // Now DataFromBoss contains all the zumenInfos from all records
//     for (const result of DataFromBoss) {
//         // Define the directory path for saving files
//         const dirpath = `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${result.zumentypeid}\\${result.customerCode}\\${formattedCompletionDay}\\`;
        
//         try {
//             // Check if the record already exists in CouchDB
//             const exists = await CheckifExist(result);
//             console.log(exists);
            
//             if (exists) {
//                 console.log(`Record already exists for ${result.customerCode} with FilingMark ${result.FilingMark}. Skipping...`);
//             } else {
//                 // Create the directory recursively
//                 await fs.mkdir(dirpath, { recursive: true });
//                 // console.log(`Destination directory created: ${dirpath}`);
//                 // Define the output filename for the downloaded PDF
//                 const outputFilenameDIR = `${dirpath}${result.FileName}`;
//                 // console.log(outputFilenameDIR);
                
//                 // Download the PDF and save it to the specified directory
//                 await downloadPDF(result.downloadPdf, outputFilenameDIR);
//                 // Save the record to CouchDB
//                 await savingCouch(result); // Pass the correct result object
//             }
//         } catch (err) {
//             console.error(`Error creating directory ${dirpath}:`, err.message);
//             return; // Exit if directory creation fails
//         }
//     }
// }

// //! PROCESS 3
// async function downloadPDF(pdfURL, outputFilename) {
//     console.log(pdfURL);
//     console.log(outputFilename);
    
//     try {
//         // Download the PDF file as a buffer
//         let pdfBuffer = await request.get({ uri: pdfURL, encoding: null });
//         console.log("Writing downloaded PDF file to " + outputFilename + "...");
//         // Write the buffer to the specified output filename
//         fs.writeFileSync(outputFilename, pdfBuffer);
//     } catch (error) {
//         console.error('Error downloading PDF:', error);
//     }
// }

// //! PROCESS 4
// async function savingCouch(record) {
//     const now = moment();
//     const formattedDateTime = now.format(`YYYY-MM-DD, hh:mm:ss a`); 

//     let BossNumber = record.zumentypeid; // Get the Boss number from the record
//     // Prepare the item data to be saved in CouchDB
//     let itemData = {
//         FilingCodefile: record.zumentypeid,
//         ConstructionCode: record.customerCode,
//         FileName: record.FileName,
//         FilingCode: BossNumber,
//         BossCode: BossNumber,
//         Directory: '',
//         FilingMark: record.FilingMark,  
//         UserProcess: '',
//         PlanTitle: record.PlanTitle,
//         SORT_NO: '',
//         Server: `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${BossNumber}\\${record.customerCode}\\${formattedCompletionDay}\\${record.FileName}`,
//         Ftp: `http://hrdapps72:1234/ftp/Filing(FileManagement)/FilingFiles/${BossNumber}/${record.customerCode}/${formattedCompletionDay}/${record.FileName}`,
//         DownloadFtp: `//hrdapps72//FileManagement(Filing)//FilingFiles//${BossNumber}//${record.customerCode}//${formattedCompletionDay}//${record.FileName}`,
//         DeletedFtp: `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles(Removed_Plan)\\${BossNumber}\\${record.customerCode}\\${formattedCompletionDay}\\`,
//         Remarks: "Gathered from Boss System",
//         IsLatest: true,
//         EmployeeCode: '40923',
//         UploadedBy: '-',
//         DownloadedBy: [],
//         methods: 'Upload',
//         DeletedDate: '',
//         UploadedByDepartment: 'INTEGRATED HRD SYSTEM',
//         UploadedType: 'FilingFiles',
//         uploadedDate: formattedDateTime,
//         FirstuploadedDate: formattedDateTime,
//         directoryTime: formattedCompletionDay,
//         LastUpdate: '',
//         ext: 'PDF',
//         HrdID: record.hrdId,
//         bossFileType: BossNumber
//     };

//     try {
//         let forSave = await FILEMANAGEMENT79DB.insert({ data: [itemData] });
//         console.log(forSave, ' id for saving database?');
//     } catch (err) {
//         console.error(`Error saving to CouchDB:`, err.message);
//     }
// }

// // Checking if exist
// async function CheckifExist(itemData) {
//     let FileDated = moment(itemData.completionDay.substring(0, 10)).format('YYYY-MM-DD');
    
//     let FilingMark = itemData.FilingMark;
//     let ConstructionCode = itemData.customerCode;

//     try {
//         const body = await FILEMANAGEMENT79DB.view('UploadedFiles', 'getUploadedByFilingMarkwithCode', {
//             include_docs: true,
//             key: [true, `${FilingMark}`, `${ConstructionCode}`]
//         });

//         // Map the documents to an array
//         let toSend = body.rows.map(data => data.doc);

//         // Check if any document's uploadedDate matches FileDated
//         const exists = toSend.some(item => 
//             item.data.some(r => r.uploadedDate.substring(0, 10) === FileDated)
//         );

//         return exists; // Return true if exists, false otherwise
//     } catch (error) {
//         console.error('Error fetching data:', error);
//         return false; // Return false in case of an error
//     }
// }

// //reference
// router.get('/getIchijo', async (req, res) => {
//     let url = `http://boss.ichijo.jp/HeadOfficeOperation/api/searchInfo`;
//     const today = moment().format('YYYY/MM/DD');
//     const dateFrom = today; 
//     const dateTo = today;   
//     const dateType = "1";  

//     let state = {
//         customerCode: "",
//         dateFrom: dateFrom,
//         dateTo: dateTo,
//         dateType: dateType,
//         zumenType: "609"
//     };

//     let result = await axios.post(url, state);
//     if (result.data.zumenInfos) {
//         res.send(result.data.zumenInfos);
//     } else {
//         res.send([' NO DATA']);
//     }
// });

module.exports = router;