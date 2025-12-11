const r = require('express').Router();
const ctrl = require('../controllers/previewController');
r.post('/preview', ctrl.preview);
module.exports = r;
