import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mern-app'

app.use(cors())
app.use(express.json())


// Routes
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  })
})


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})


process.on ('uncaughtException', (err) => {
  console.log('Uncaught Exception: ', err)
  process.exit(1)
});

process.on ('SIGABRT'
, () => {
  console.log('Process aborted')
  process.exit(1)
});