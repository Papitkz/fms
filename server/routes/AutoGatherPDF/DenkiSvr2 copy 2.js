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

// FORMATTING DATE FOR FOLDER CREATION
const now = moment();
const formattedCompletionDay = now.format('YYYYMMDD-HHmmss');

// Function to trigger the API call
async function fetchIchijoData() {
    let url = `http://boss.ichijo.jp/HeadOfficeOperation/api/searchInfo`;
    const today = moment().format('YYYY/MM/DD');
    const dateFrom = today; 
    const dateTo = today;   
    const dateType = "1";  

    let state = {
        customerCode: "",
        dateFrom: dateFrom,
        dateTo: dateTo,
        dateType: dateType,
        zumenType: "609"
    };

    try {
        let result = await axios.post(url, state);
        if (result.data.zumenInfos) {
            console.log(result.data.zumenInfos); // Log or process the data as needed
        } else {
            console.log('NO DATA');
        }
    } catch (error) {
        console.error('Error fetching data:', error);
    }
}

// Schedule the job to run every minute
cron.schedule('*/5 * * * *', () => {
    console.log('Triggering fetchIchijoData every 2 minutes');
    fetchIchijoData();
});

//reference
router.get('/getIchijo', async (req, res) => {
    let url = `http://boss.ichijo.jp/HeadOfficeOperation/api/searchInfo`;
    const today = moment().format('YYYY/MM/DD');
    const dateFrom = today; 
    const dateTo = today;   
    const dateType = "1";  

    let state = {
        customerCode: "",
        dateFrom: dateFrom,
        dateTo: dateTo,
        dateType: dateType,
        zumenType: "609"
    };

    let result = await axios.post(url, state);
    if (result.data.zumenInfos) {
        res.send(result.data.zumenInfos);
    } else {
        res.send([' NO DATA']);
    }
});

module.exports = router;