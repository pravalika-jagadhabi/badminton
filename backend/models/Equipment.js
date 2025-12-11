const mongoose = require('mongoose');
const EquipmentSchema = new mongoose.Schema({
  name: String,
  quantity: Number,
  pricePerItem: Number
});
module.exports = mongoose.model('Equipment', EquipmentSchema);
