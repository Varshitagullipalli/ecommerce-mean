# Ecommerce New — MEAN Stack

A clean, independent Angular + Express + MongoDB project scaffold.

## Requirements
- Node.js 20.19+ or a currently supported Node.js LTS release
- npm
- Angular CLI (installed locally through npm scripts)
- MongoDB Community Server running locally, or a MongoDB connection string

## Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
On Windows CMD, copy `.env.example .env` instead of `cp`.

### Frontend
```bash
cd frontend
npm install
npm start
```

Open http://localhost:4200. Backend health check: http://localhost:5000/api/health.

## Database
The backend connects to `MONGO_URI` from `backend/.env`. Default:
`mongodb://127.0.0.1:27017/ecommerce_new`

## Current scope
This downloadable project contains the Phase 1 scaffold and a working Phase 2-ready backend health endpoint. It is not yet the complete store: product catalog, authentication, cart, checkout, orders, admin tools, category/product seed data and their UI/API workflows still need to be implemented and tested in subsequent development phases.
