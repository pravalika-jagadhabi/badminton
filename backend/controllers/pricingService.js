const PricingRule = require('../models/PricingRule');
/*
pricing engine:
- accepts booking info: court, durationHours, date (yyyy-mm-dd), from/to, courtType, equipment list, coach
- returns { breakdown: [...], total }
*/
function timeToMinutes(t){ const [hh,mm]=t.split(':').map(Number); return hh*60+mm; }
function isWeekend(dateStr){
  const d = new Date(dateStr+'T00:00:00'); const wd = d.getUTCDay(); return wd===0||wd===6;
}

async function calculatePrice({court, durationHours, date, from, to, equipmentList, coach}){
  const rules = await PricingRule.find({ active: true });
  let breakdown = [];
  // base
  const base = (court.hourlyRate || 0) * durationHours;
  breakdown.push({ key: 'base', label: 'Base court price', amount: base });
  let subtotal = base;

  // apply rules
  for(const r of rules){
    const m = r.matcher || {};
    let applies = false;
    if(m.type === 'timeRange'){
      const start = timeToMinutes(m.from);
      const end = timeToMinutes(m.to);
      const bookingStart = timeToMinutes(from);
      const bookingEnd = timeToMinutes(to);
      // overlap
      applies = !(bookingEnd <= start || bookingStart >= end);
    } else if(m.type === 'weekend'){
      applies = isWeekend(date);
    } else if(m.type === 'courtType'){
      applies = (court.type === m.courtType);
    }
    if(applies){
      if(r.action === 'multiplier'){
        const added = subtotal * (r.value - 1);
        subtotal = subtotal * r.value;
        breakdown.push({ key: r.name, label: r.name, amount: added, type: 'multiplier', multiplier: r.value });
      } else {
        // surcharge absolute on subtotal
        subtotal += r.value;
        breakdown.push({ key: r.name, label: r.name, amount: r.value, type: 'surcharge' });
      }
    }
  }

  // equipment fees
  let equipmentTotal = 0;
  if(Array.isArray(equipmentList)){
    for(const item of equipmentList){
      const unit = item.equipment.pricePerItem || 0;
      const amt = unit * item.qty * durationHours;
      if(item.qty>0){
        breakdown.push({ key: 'equipment_'+item.equipment._id, label: 'Equipment: '+item.equipment.name, amount: amt });
      }
      equipmentTotal += amt;
    }
  }
  subtotal += equipmentTotal;

  // coach fee
  let coachTotal = 0;
  if(coach){
    coachTotal = (coach.hourlyRate || 0) * durationHours;
    breakdown.push({ key: 'coach', label: 'Coach: '+coach.name, amount: coachTotal });
    subtotal += coachTotal;
  }

  return { breakdown, total: Math.round(subtotal*100)/100 };
}

module.exports = { calculatePrice };
