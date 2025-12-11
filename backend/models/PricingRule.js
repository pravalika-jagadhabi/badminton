const mongoose = require('mongoose');
/*
matcher example:
{ type: 'timeRange', from: '18:00', to: '21:00' }
{ type: 'weekend' }
{ type: 'courtType', courtType: 'Indoor' }
*/
const PricingRuleSchema = new mongoose.Schema({
  name: String,
  active: { type: Boolean, default: true },
  // type: multiplier | surcharge (absolute)
  action: { type: String, enum: ['multiplier','surcharge'], required: true },
  value: Number,
  matcher: Object,
  stackable: { type: Boolean, default: true }
});
module.exports = mongoose.model('PricingRule', PricingRuleSchema);
