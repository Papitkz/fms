const express = require("express");
const cors = require("cors");
const moment = require("moment");
const router = express.Router();
const fs = require("fs-extra");
const path = require("path");
const nano = require("nano");
const chokidar = require("chokidar");

// const FileManagementSDFS14 = nano('http://root:admin@10.168.64.166:5984').db.use(`filemanagement_new`);
// const FILEMANAGEMENT79DB = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_system`)

// router.use(cors());
// router.use(express.json({ limit: "50mb" }));
// router.use(express.urlencoded({ limit: "50mb", extended: true }));

// // const sendPath = 'C:\\Users\\support050\\Desktop\\FORSEND'; // Source directory to watch
// // const sourcePath = 'C:\\Users\\support050\\Desktop\\FORUPLOAD'; // Destination directory
// const sendPath = '\\\\s_denkisvr\\PLAN CONTROL DATA\\FOR UPLOADING'; // Source directory to watch
// const sourcePath = '\\\\10.168.64.31\\for_filing_system'; // Destination directory

// // Initialize watcher
// const watcher = chokidar.watch(sendPath, {
//     persistent: true,
//     ignored: /[\/\\]\./, // Ignore dotfiles
//     ignoreInitial: true, // Ignore initial add events
// });

// const now = moment();
// const formattedCompletionDay = now.format('YYYYMMDD-HHmmss');

// // Event listener for newly added PDF files in sendPath
// watcher.on('add', async (filePath) => {
//     if (filePath.toLowerCase().endsWith('twpb.pdf')) { // Check if the file ends with 'TWPB.pdf'
//         console.log(`New TWPB PDF file detected: ${filePath}`);
//         const fileName = path.basename(filePath);
//         const subdirectoryName = fileName.substring(0, 12); // Get first 12 characters

//         // Copy the PDF file to sourcePath with retry logic
//         const destinationFilePath = path.join(sourcePath, fileName); // Destination file path
//         const maxRetries = 5; // Maximum number of retries
//         const delayBetweenRetries = 1000; // Delay in milliseconds

//         for (let attempt = 0; attempt < maxRetries; attempt++) {
//             try {
//                 console.log(`Attempting to copy file from ${filePath} to ${destinationFilePath} (Attempt ${attempt + 1})`);
//                 await fs.copyFile(filePath, destinationFilePath); // Copy the file
//                 console.log(`File copied successfully to: ${destinationFilePath}`);
//                 break; // Exit the loop if successful
//             } catch (err) {
//                 if (attempt < maxRetries - 1) {
//                     console.error(`Error copying file ${fileName}: ${err.message}. Retrying in ${delayBetweenRetries / 1000} seconds...`);
//                     await new Promise(resolve => setTimeout(resolve, delayBetweenRetries)); // Wait before retrying
//                 } else {
//                     console.error(`Failed to copy file ${fileName} after ${maxRetries} attempts:`, err.message);
//                     return; // Exit if all attempts fail
//                 }
//             }
//         }

//         // Remove the file from sendPath after 3 seconds
//         setTimeout(async () => {
//             try {
//                 await fs.remove(filePath); // Remove the file from sendPath
//                 console.log(`File removed from sendPath: ${filePath}`);
//             } catch (err) {
//                 console.error(`Error removing file ${fileName} from sendPath:`, err.message);
//             }
//         }, 3000); // 3000 milliseconds = 3 seconds

//         const dirpath = `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\564\\${subdirectoryName}\\${formattedCompletionDay}\\`; // Destination path for metadata

//         // Create the destination directory if it doesn't exist
//         try {
//             await fs.mkdir(dirpath, { recursive: true });
//             console.log(`Destination directory created: ${dirpath }`);
//         } catch (err) {
//             console.error(`Error creating directory ${dirpath}:`, err.message);
//             return; // Exit if directory creation fails
//         }

//         // Save metadata to CouchDB
//         await copyPDF(destinationFilePath, dirpath, fileName);
//     }
// });

// async function copyPDF(sourcePath, destinationBasePath, fileName) {
//     const filename = path.basename(sourcePath); // Name of the PDF
//     const destinationFilePath = path.join(destinationBasePath, filename); // Destination file path
//     try {
//         console.log(`Copying file from ${sourcePath} to ${destinationFilePath}`);
//         await fs.copyFile(sourcePath, destinationFilePath); // Copy the file
//         console.log(`File copied successfully to: ${destinationFilePath}`);
        
//         await savingCouch(fileName.substring(0, 12), filename); // Save metadata to CouchDB
//     } catch (err) {
//         console.error(`Error copying file ${filename}:`, err.message);
//         throw err; // Rethrow the error for further handling if needed
//     }
// }

// async function savingCouch(subdirectoryName, filename) {
//     const now = moment();
//     const formattedDateTime = now.format(`YYYY-MM-DD, hh:mm:ss a`); // Use 'hh' for 12-hour format and 'A' for AM/PM

//     let BossNumber = '564';
//     let itemData = {
//         FilingCodefile: BossNumber,
//         ConstructionCode: subdirectoryName,
//         FileName: filename,
//         FilingCode: BossNumber,
//         BossCode: BossNumber,
//         Directory: '',
//         FilingMark: 'TWPB',
//         UserProcess: '',
//         PlanTitle: 'PV TWPB.鳥よけﾓｼﾞｭｰﾙｶﾊﾞｰ拾い表',
//         SORT_NO: '',
//         Server: `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles\\${BossNumber}\\${subdirectoryName}\\${formattedCompletionDay}\\${subdirectoryName}TWPB.pdf`,
//         Ftp: `http://hrdapps72:1234/ftp/Filing(FileManagement)/FilingFiles/${BossNumber}/${subdirectoryName}/${formattedCompletionDay}/${subdirectoryName}TWPB.pdf`,
//         DownloadFtp: `//hrdapps72//FileManagement(Filing)//FilingFiles//${BossNumber}//${subdirectoryName}//${formattedCompletionDay}//${subdirectoryName}TWPB.pdf`,
//         DeletedFtp: `\\\\hrdapps72\\FileManagement(Filing)\\FilingFiles(Removed_Plan)\\${BossNumber}\\${subdirectoryName}\\${formattedCompletionDay}\\`,
//         Remarks: "Gathered from Filing File Server",
//         IsLatest: true,
//         EmployeeCode: '40923',
//         UploadedBy: 'JOHN FRITZ E. IZAR',
//         DownloadedBy: [],
//         methods: 'Upload',
//         DeletedDate: '',
//         UploadedByDepartment: 'INTEGRATED HRD SYSTEM',
//         UploadedType: 'FilingFiles',
//         uploadedDate: formattedDateTime, // This now includes AM/PM
//         FirstuploadedDate: formattedDateTime, // This also includes AM/PM
//         directoryTime: formattedCompletionDay,
//         LastUpdate: '',
//         ext: 'PDF',
//         HrdID: '-',
//         bossFileType: BossNumber
//     };

//     // Call the database insert function
//     try {
//                let forSave = await FILEMANAGEMENT79DB.insert({ data: [itemData] });
//         console.log({ data: [itemData] }, forSave, '? id for saving database?');
//     } catch (err) {
//         console.error(`Error saving to CouchDB:`, err.message);
//     }
// }

module.exports = router;