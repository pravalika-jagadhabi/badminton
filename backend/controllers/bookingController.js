const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Court = require('../models/Court');
const Equipment = require('../models/Equipment');
const Coach = require('../models/Coach');
const { calculatePrice } = require('./pricingService');

function timeToMinutes(t){ const [hh,mm]=t.split(':').map(Number); return hh*60+mm; }

// helper to check overlap for bookings on the same court/equipment/coach
async function hasOverlap(model, field, id, date, from, to){
  // find bookings referencing model id where time overlaps
  const fromMin = timeToMinutes(from);
  const toMin = timeToMinutes(to);
  const bookings = await Booking.find({ date });
  for(const b of bookings){
    if(field === 'court' && String(b.court)===String(id)){
      const bFrom = timeToMinutes(b.from), bTo = timeToMinutes(b.to);
      if(!(toMin <= bFrom || fromMin >= bTo)) return true;
    }
    if(field === 'coach' && b.coach && String(b.coach)===String(id)){
      const bFrom = timeToMinutes(b.from), bTo = timeToMinutes(b.to);
      if(!(toMin <= bFrom || fromMin >= bTo)) return true;
    }
    if(field === 'equipment' && Array.isArray(b.equipment) && b.equipment.length){
      for(const eq of b.equipment){
        if(String(eq.equipment)===String(id)){
          // count overlapping qty usage (simplified: if any overlap, return true if sum would exceed)
          const bFrom = timeToMinutes(b.from), bTo = timeToMinutes(b.to);
          if(!(toMin <= bFrom || fromMin >= bTo)) return true;
        }
      }
    }
  }
  return false;
}

module.exports = {
  listBookings: async (req,res)=>{
    const all = await Booking.find().populate('court').populate('equipment.equipment').populate('coach');
    res.json(all);
  },
  createBooking: async (req,res)=>{
    const session = await mongoose.startSession();
    session.startTransaction();
    try{
      const { userName, date, from, to, courtId, equipmentSelections, coachId } = req.body;
      const durationHours = (timeToMinutes(to)-timeToMinutes(from))/60;
      // check court availability
      const court = await Court.findById(courtId).session(session);
      if(!court) throw new Error('Court not found');
      const courtOverlap = await hasOverlap(Court,'court',courtId,date,from,to);
      if(courtOverlap) throw new Error('Court not available for this slot');

      // check equipment availability and attach equipment documents
      let equipmentList = [];
      if(Array.isArray(equipmentSelections)){
        for(const sel of equipmentSelections){
          const eq = await Equipment.findById(sel.equipmentId).session(session);
          if(!eq) throw new Error('Equipment not found: '+sel.equipmentId);
          // compute total reserved for that equipment for this time slot
          // simplified approach: count overlapping bookings and sum qty
          const bookings = await Booking.find({ date }).session(session);
          let used = 0;
          for(const b of bookings){
            const bFrom = timeToMinutes(b.from), bTo = timeToMinutes(b.to);
            const reqFrom = timeToMinutes(from), reqTo = timeToMinutes(to);
            if(!(reqTo <= bFrom || reqFrom >= bTo)){
              for(const beq of b.equipment || []){
                if(String(beq.equipment)===String(eq._id)) used += beq.qty;
              }
            }
          }
          if(used + sel.qty > eq.quantity) throw new Error(`Not enough ${eq.name} available`);
          equipmentList.push({ equipment: eq, qty: sel.qty });
        }
      }

      // check coach availability
      let coach = null;
      if(coachId){
        coach = await Coach.findById(coachId).session(session);
        if(!coach) throw new Error('Coach not found');
        // ensure coach is free in bookings
        const coachOverlap = await hasOverlap(Coach,'coach',coachId,date,from,to);
        if(coachOverlap) throw new Error('Coach not available');
        // also optionally check coach availability schedule (skipped for brevity)
      }

      // calculate price
      const pricing = await calculatePrice({ court, durationHours, date, from, to, equipmentList, coach });

      // create booking
      const booking = await Booking.create([{
        userName,
        date, from, to, durationHours,
        court: court._id,
        equipment: equipmentList.map(i=>({ equipment: i.equipment._id, qty: i.qty })),
        coach: coach ? coach._id : null,
        pricingBreakdown: pricing.breakdown,
        totalAmount: pricing.total
      }], { session });

      await session.commitTransaction();
      session.endSession();

      const populated = await Booking.findById(booking[0]._id).populate('court').populate('equipment.equipment').populate('coach');
      res.json(populated);
    }catch(err){
      await session.abortTransaction();
      session.endSession();
      res.status(400).json({ error: err.message });
    }
  }
};
