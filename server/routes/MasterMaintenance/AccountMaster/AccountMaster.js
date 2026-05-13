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
const nano = require('nano')

//COUCHDB CONNECTION
const FILEMANAGEMENT79DB_EMP = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_employee_master`)
const FILEMANAGEMENT_USERS79 = nano('http://admin:FMSpwd@10.168.71.99:5984').db.use(`file_management_users`)
const FILEMANAGEMENTFSPCAD14 = nano('http://root:admin@10.168.64.166:5984').db.use(`filemanagement_new`)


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
    console.error("Error:", error);
    res.status(500).send("Internal Server Error");
  });
});

router.post('/Update', async (req, res) => {
  try {
    const existingDoc = await FILEMANAGEMENT79DB_EMP.get(req.body._id);
    req.body._id = existingDoc._id;
    req.body._rev = existingDoc._rev;
    const result = await FILEMANAGEMENT79DB_EMP.insert(req.body);
    res.send(result);
  } catch (error) {
    const result = await FILEMANAGEMENT79DB_EMP.insert(req.body);
    res.send(result);
  }
});


//INSERT ROUTE
router.post('/Insert', async (req, res) => {
  try {
    const existingDoc = await FILEMANAGEMENTFSPCAD14.get(req.body._id);
    req.body._id = existingDoc._id;
    req.body._rev = existingDoc._rev;
    const result = await FILEMANAGEMENTFSPCAD14.insert(req.body);
    res.send(result);
  } catch (error) {
    const result = await FILEMANAGEMENTFSPCAD14.insert(req.body);
    res.send(result);
  }
});
router.post('/insertt', async (req, res) => {
  try {
    const existingDoc = await FILEMANAGEMENT79DB_EMP.get(req.body.Database._id);
    req.body.Database._id = existingDoc._id;
    req.body.Database._rev = existingDoc._rev;
    const result = await FILEMANAGEMENT79DB_EMP.insert(req.body.Database);
    res.send(result);
  } catch (error) {
    const result = await FILEMANAGEMENT79DB_EMP.insert(req.body.Database);
    res.send(result);
  }
});
//DELETE ROUTE
router.post("/Delete",(req,res)=>{
  FILEMANAGEMENT79DB_EMP.destroy(req.body._id, req.body._rev).then((rec)=>{
      res.send(rec);
  })
})
router.post("/DeleteMultiple", async (req, res) => {
    console.log(req.body);
    try {
        const employees = req.body;
        for (let i = 0; i < employees.length; i++) {
            const employee = employees[i];
            const result = await FILEMANAGEMENTFSPCAD14.destroy(employee._id, employee._rev);
            console.log(`Deletion ${i + 1} successful.`);
        }
        res.sendStatus(200); 
    } catch (error) {
        console.error("Error deleting employees:", error);
        res.status(500).send({ error: "An error occurred while deleting employees." });
    }
});


//FETCHING ROUTE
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
    console.error("Error:", error);
    res.status(500).send("Internal Server Error");
  });
});
router.get(`/GetAllAccountsNEW`, (req, res) => {
  FILEMANAGEMENT79DB_EMP.view('Employee','getAllEmployee',{
      include_docs: true
    }).then(body => {
      let data = body.rows.map(r=>{return r.doc})
      res.send(data)
    })
})
router.get(`/GetAllAccounts`, (req, res) => {
  FILEMANAGEMENTFSPCAD14.view('AccountMaster','Accounts',{
      include_docs: true
    }).then(body => {
      let data = body.rows.map(r=>{return r.doc})
      res.send(data)
    })
})
router.get('/gettUserID/:date', (req, res) => {
  let Date = req.params.date
  FILEMANAGEMENT_USERS79.view('GetPerDate', 'getUserByDate', { include_docs: true, key: [`${Date}`] }).then(body => {
    let toSend = body.rows.map(data => data.doc)
    if (toSend.length > 0 && toSend[0]) {
      res.send(toSend);
    } else {
      res.send([]);
    }
  }).catch((error)=> {


    console.error("Error:", error);
    res.status(500).send("Internal Server Error");
  });
});

//POSTING ROUTE
router.post('/InsertUserID', async (req, res) => {
  const timestamp = moment().format('YYYYMMDDHHmmss'); 
  const date = moment().format('YYYY-MM-DD');
  let getIp = req.socket.remoteAddress;
  let myIP = getIp.split(':')[3];

  const doc = {
    _id: `${req.body.EmployeeCode}-${timestamp}`,
    EmployeeCode: req.body.EmployeeCode,
    EmployeeName: req.body.EmployeeName,
    type: 'login',
    date: date,
    timestamp: moment().format('MM/DD/YYYY hh:mm:ss A'), 
    DepartmentName: req.body.DepartmentName,
    ipAddress: myIP
  };

  try {
    const existingDoc = await FILEMANAGEMENT_USERS79.get(doc._id);
    if (existingDoc) {
      const updatedDoc = {
        ...doc,
        _rev: existingDoc._rev 
      };
      const result = await FILEMANAGEMENT_USERS79.insert(updatedDoc); 
    } else {
      const result = await FILEMANAGEMENT_USERS79.insert(doc); 
      res.send(result);
    }
  } catch (error) {
    console.error('Added As New');
    await FILEMANAGEMENT_USERS79.insert(doc);
    res.status(500).json({ error: 'An error occurred.' });
  }
});

module.exports = router;