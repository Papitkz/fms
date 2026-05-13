const express = require('express');
const app = express();
const session = require('express-session');
const http = require('http');
const server = http.createServer(app);
const serveIndex = require('serve-index');

const port = 9999;

// Import your routes
const router = require('./routes/controller.js');
const AccountMaster = require('./routes/MasterMaintenance/AccountMaster/AccountMaster');
const FilingMaster = require('./routes/MasterMaintenance/FilingMaster/FilingMaster');
const FilingUploading = require('./routes/Uploading/FilingUploading/FilingUploading');
const UploadingMonitoring = require('./routes/UploadingMonitoring/UploadingMonitoring');
const Downloading = require('./routes/Downloading/Downloading');
const SharedAPI = require('./routes/zShared_APIs/zShared_APIs');
const DXFUploading = require('./routes/Uploading/DXFUploading/DXFUploading');
const AutoGatherPDF = require('./routes/AutoGatherPDF/AutoGatherPDF.js');
const DenkiSvr2 = require('./routes/AutoGatherPDF/DenkiSvr2.js');

// Define your default access key
const DEFAULT_ACCESS_KEY = 'fmsfilemanagementafterkakouirai05232003_teamc2';

// Middleware to check access key
const checkAccess = (req, res, next) => {
  const accessKey = req.headers['access-key'] || req.query.access_key;

  // Check if the request is coming from your web system
  const isFromWebSystem = req.headers['user-agent'] && req.headers['user-agent'].includes('YourWebSystemIdentifier');

  // If it's from the web system, allow access without an access key
  if (isFromWebSystem) {
    next();
  } else {
    // If not from the web system, check for the access key
    if (accessKey && accessKey === DEFAULT_ACCESS_KEY) {
      next();
    } else {
      res.status(403).json({ success: false, message: 'Access denied. Invalid access key.' });
    }
  }
};

// Use your routes
app.use('/', router);
app.use('/AccountMaster', AccountMaster);
app.use('/FilingMaster', FilingMaster);
app.use('/FilingUploading', FilingUploading);
app.use('/UploadingMonitoring', UploadingMonitoring);
app.use('/Downloading', Downloading);

// Apply the access check middleware only to SharedAPI routes
app.use('/SharedAPI',  SharedAPI);
// checkAccess,

app.use('/DXFUploading', DXFUploading);
app.use('/AutoGatherPDF', AutoGatherPDF);
app.use('/DenkiSvr2', DenkiSvr2);

// Session configuration
app.use(session({
  secret: 'its my secret',
  cookie: { maxAge: 60000 },
  resave: false,
  rolling: false,
  saveUninitialized: true
}));

// Serve static files with directory listing
app.use('/Attachments', express.static('\\\\fsplanmngt\\STOP_2\\STOP'), serveIndex('\\\\fsplanmngt\\STOP_2\\STOP', {
  'icons': true,
  'view': 'details'
}));

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  console.error('Request details:', req.method, req.url);
  console.error('Stack trace:', err.stack);

  res.status(500).json({ 
    message: 'An internal server error occurred.',
    errorDetails: {
      statusCode: 500,
      errorMessage: err.message,
      stackTrace: err.stack.split('\n')
    }
  });
});

// Start the server
server.listen(port, function () {
  console.log('listening to port ' + port);
});


// const checkAccess = (req, res, next) => {
//   const accessKey = req.headers['access-key'] || req.query.access_key;
//   const isFromWebSystem = req.headers['user-agent'] && req.headers['user-agent'].includes('YourWebSystemIdentifier');
//   const clientIp = req.socket.remoteAddress.split(':').pop(); // This will give you the IPv4 address
//   if (clientIp === '10.169.130.43') {
//     return next();
//   }
//   if (isFromWebSystem) {
//     return next();
//   } else {
//     if (accessKey && accessKey === DEFAULT_ACCESS_KEY) {
//       return next();
//     } else {
//       return res.status(403).json({ success: false, message: 'Access denied. Invalid access key.' });
//     }
//   }
// };

module.exports = app; // Export the app instead of the router