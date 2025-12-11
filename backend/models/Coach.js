const mongoose = require('mongoose');
const CoachSchema = new mongoose.Schema({
  name: String,
  hourlyRate: Number,
  // availability array with dayOfWeek (0-6), from (HH:mm), to (HH:mm)
  availability: [{ dayOfWeek: Number, from: String, to: String }]
});
module.exports = mongoose.model('Coach', CoachSchema);
