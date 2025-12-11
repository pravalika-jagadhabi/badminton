require('dotenv').config();
const mongoose = require('mongoose');
const Court = require('./models/Court');
const Equipment = require('./models/Equipment');
const Coach = require('./models/Coach');
const PricingRule = require('./models/PricingRule');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/badminton';

async function seed(){
  await mongoose.connect(MONGODB_URI);
  console.log('Connected');
  await Court.deleteMany({});
  await Equipment.deleteMany({});
  await Coach.deleteMany({});
  await PricingRule.deleteMany({});

  const courts = await Court.create([
    { name: 'Indoor 1', type: 'Indoor', hourlyRate: 500 },
    { name: 'Indoor 2', type: 'Indoor', hourlyRate: 500 },
    { name: 'Outdoor 1', type: 'Outdoor', hourlyRate: 300 },
    { name: 'Outdoor 2', type: 'Outdoor', hourlyRate: 300 }
  ]);
  const equipments = await Equipment.create([
    { name: 'Racket', quantity: 20, pricePerItem: 30 },
    { name: 'Shoes', quantity: 20, pricePerItem: 50 }
  ]);
  const coaches = await Coach.create([
    { name: 'Coach A', hourlyRate: 200, availability: [{ dayOfWeek: 1, from: '09:00', to: '18:00' }] },
    { name: 'Coach B', hourlyRate: 250, availability: [{ dayOfWeek: 2, from: '10:00', to: '20:00' }] },
    { name: 'Coach C', hourlyRate: 180, availability: [{ dayOfWeek: 4, from: '08:00', to: '16:00' }] }
  ]);
  const rules = await PricingRule.create([
    { name: 'Peak Hours', action: 'multiplier', value: 1.5, matcher: { type: 'timeRange', from: '18:00', to: '21:00' } },
    { name: 'Weekend Premium', action: 'multiplier', value: 1.25, matcher: { type: 'weekend' } },
    { name: 'Indoor Premium', action: 'surcharge', value: 50, matcher: { type: 'courtType', courtType: 'Indoor' } }
  ]);
  console.log('Seeded:', { courts: courts.length, equipments: equipments.length, coaches: coaches.length, rules: rules.length });
  process.exit(0);
}
seed().catch(e=>{ console.error(e); process.exit(1); });
