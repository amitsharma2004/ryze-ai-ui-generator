# MERN Stack Project

A modern full-stack application using MongoDB, Express, React, and Node.js.

## Project Structure

```
/frontend    - React + Vite frontend application
/backend     - Node.js/Express + MongoDB backend
/shared      - Shared types and constants
/docs        - Architecture and documentation
```

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## Getting Started

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Development

- Frontend runs on http://localhost:5173
- Backend runs on http://localhost:3000
- MongoDB connection required (default: mongodb://localhost:27017/mern-app)

## Environment Variables

Create a `.env` file in the backend directory:
```
MONGODB_URI=mongodb://localhost:27017/mern-app
PORT=3000
```
