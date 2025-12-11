const mongoose = require('mongoose');
const BookingSchema = new mongoose.Schema({
  userName: String,
  date: String, // ISO date yyyy-mm-dd
  from: String, // HH:mm
  to: String,   // HH:mm
  durationHours: Number,
  court: { type: mongoose.Schema.Types.ObjectId, ref: 'Court' },
  equipment: [{ equipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment' }, qty: Number }],
  coach: { type: mongoose.Schema.Types.ObjectId, ref: 'Coach', default: null },
  pricingBreakdown: Object,
  totalAmount: Number,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Booking', BookingSchema);
