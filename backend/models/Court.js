const mongoose = require('mongoose');
const CourtSchema = new mongoose.Schema({
  name: String,
  type: { type: String, enum: ['Indoor','Outdoor'], required: true },
  hourlyRate: { type: Number, required: true }
});
module.exports = mongoose.model('Court', CourtSchema);
