const Court = require('../models/Court');
const Equipment = require('../models/Equipment');
const Coach = require('../models/Coach');
const { calculatePrice } = require('./pricingService');

module.exports = {
  preview: async (req,res)=>{
    try{
      const { courtId, date, from, to, equipmentSelections, coachId } = req.body;
      const court = await Court.findById(courtId);
      if(!court) return res.status(400).json({ error: 'court not found' });
      const equipmentList = [];
      if(Array.isArray(equipmentSelections)){
        for(const s of equipmentSelections){
          const eq = await Equipment.findById(s.equipment._id || s.equipmentId || s.equipment._id);
          equipmentList.push({ equipment: eq, qty: s.qty });
        }
      }
      const coach = coachId ? await Coach.findById(coachId) : null;
      const durationHours = ( (Number(from.split(':')[0])*60+Number(from.split(':')[1])) - 0, ((Number(to.split(':')[0])*60+Number(to.split(':')[1])) - 0 ) );
      // reuse pricing service
      const duration = ( (Number(to.split(':')[0])*60+Number(to.split(':')[1])) - (Number(from.split(':')[0])*60+Number(from.split(':')[1])) )/60;
      const p = await calculatePrice({ court, durationHours: duration, date, from, to, equipmentList, coach });
      res.json(p);
    }catch(e){
      res.status(400).json({ error: e.message });
    }
  }
};
