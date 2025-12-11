const Court = require('../models/Court');
const Equipment = require('../models/Equipment');
const Coach = require('../models/Coach');
const PricingRule = require('../models/PricingRule');

module.exports = {
  createCourt: async (req,res)=>{
    const c = await Court.create(req.body);
    res.json(c);
  },
  listCourts: async (req,res)=>{
    res.json(await Court.find());
  },
  createEquipment: async (req,res)=>{
    res.json(await Equipment.create(req.body));
  },
  listEquipment: async (req,res)=>{
    res.json(await Equipment.find());
  },
  createCoach: async (req,res)=>{
    res.json(await Coach.create(req.body));
  },
  listCoaches: async (req,res)=>{
    res.json(await Coach.find());
  },
  createPricingRule: async (req,res)=>{
    res.json(await PricingRule.create(req.body));
  },
  listPricingRules: async (req,res)=>{
    res.json(await PricingRule.find());
  }
};
