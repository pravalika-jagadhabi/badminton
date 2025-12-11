const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

// routes
app.use('/api/admin', require('./routes/admin'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api', require('./routes/preview'));

app.get('/ping', (req,res)=>res.json({ok:true}));

// serve frontend build if exists
const path = require('path');
const buildPath = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(buildPath));
app.get('*', (req,res) => {
  res.sendFile(path.join(buildPath, 'index.html'));
});

module.exports = app;
