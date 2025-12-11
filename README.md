# Badminton Court Booking System (MERN)

## Overview
Production-ready full-stack Badminton Court Booking System using:
- Frontend: React (functional components & hooks) + Tailwind CSS
- Backend: Node.js + Express + Mongoose (MongoDB)
- Atomic multi-resource booking, dynamic pricing driven by `PricingRule` documents, admin CRUD endpoints, seed data.

## Quick Start (Local)
1. Install dependencies
   - Backend: `cd backend && npm install`
   - Frontend: `cd frontend && npm install`
2. Configure environment
   - Copy `.env.sample` to `.env` in `/backend` and set `MONGODB_URI`. For local transactions, use a MongoDB replica set (or MongoDB Atlas).
3. Seed database (optional)
   - `cd backend && node seed.js`
4. Run in development
   - Backend: `cd backend && npm run dev` (starts on PORT 5000)
   - Frontend: `cd frontend && npm start` (starts on PORT 3000)
5. Build & serve (production)
   - `cd frontend && npm run build`
   - `cd backend && npm start` (backend serves the frontend build)

## Project Structure
Root
```
/backend
  /controllers
  /models
  /routes
  app.js
  server.js
  seed.js
/frontend
  /src
    /components
    /pages
    App.jsx
    main.jsx
  tailwind.config.cjs
README.md
```

## DB Design (Mongoose)
- Court: `{ name, type: 'Indoor'|'Outdoor', hourlyRate }`
- Equipment: `{ name, quantity, pricePerItem }`
- Coach: `{ name, hourlyRate, availability: [{ dayOfWeek, from, to }] }`
- PricingRule: `{ name, type, active, matcher, value, stackable }` — rules are evaluated to produce multipliers/surcharges; matcher describes applicability (e.g., time range, weekend, courtType).
- Booking: `{ userName, date, from, to, court, equipment: [{equipmentId, qty}], coach, pricingBreakdown, totalAmount, createdAt }`

## Pricing Engine
- Pricing rules are stored in `PricingRule` documents.
- When calculating price:
  1. Start with base court price = court.hourlyRate * durationHours.
  2. Apply each active pricing rule whose matcher matches the booking (e.g., peak hour multiplier, weekend surcharge, indoor premium).
  3. Add equipment fees (pricePerItem * qty * duration) and coach fees (coach.hourlyRate * duration).
  4. Produce `pricingBreakdown` listing each component (base, rules applied, equipment, coach) and final total.

## Notes on Atomic Booking
- Backend uses MongoDB transactions (Mongoose sessions) to ensure resources are reserved atomically.
- For local dev, transactions require MongoDB replica set — see MongoDB docs or use Atlas.
