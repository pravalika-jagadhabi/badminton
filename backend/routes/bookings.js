const router = require('express').Router();
const ctrl = require('../controllers/bookingController');
router.get('/', ctrl.listBookings);
router.post('/', ctrl.createBooking);
module.exports = router;
