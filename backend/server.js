import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mern-app'

app.use(cors())
app.use(express.json())

// MongoDB connection
mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err))

// Routes
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    llm: process.env.OPENAI_API_KEY ? 'configured' : 'mock-mode'
  })
})

// Note: Agent routes will be added after TypeScript compilation
// import plannerRoutes from './src/routes/planner.js'
// import generatorRoutes from './src/routes/generator.js'
// import explainerRoutes from './src/routes/explainer.js'
// app.use('/api/planner', plannerRoutes)
// app.use('/api/generator', generatorRoutes)
// app.use('/api/explainer', explainerRoutes)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
  console.log(`LLM Mode: ${process.env.OPENAI_API_KEY ? 'Real API' : 'Mock'}`)
})

process.on('uncaughtException', (err) => {
  console.log('Uncaught Exception: ', err)
  process.exit(1)
})

process.on('SIGABRT', () => {
  console.log('Process aborted')
  process.exit(1)
})
