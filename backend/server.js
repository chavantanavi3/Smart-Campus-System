const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const dotenv = require('dotenv')
const path = require('path')
const helmet = require('helmet')
const morgan = require('morgan')

dotenv.config()

const authRoutes = require('./src/routes/auth.routes')
const superAdminRoutes = require('./src/routes/superAdmin.routes')
const adminRoutes = require('./src/routes/admin.routes')
const teacherRoutes = require('./src/routes/teacher.routes')
const studentRoutes = require('./src/routes/student.routes')
const parentRoutes = require('./src/routes/parent.routes')
const branchRoutes = require('./src/routes/branch.routes')
const commonRoutes = require('./src/routes/common.routes')

const { errorHandler } = require('./src/middleware/error.middleware')

const app = express()

const envOrigins = [
  process.env.FRONTEND_URL,
  ...(process.env.FRONTEND_URLS ? process.env.FRONTEND_URLS.split(',') : []),
]
  .map((value) => (value || '').trim())
  .filter(Boolean)

const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...envOrigins,
])

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser tools (curl, postman) and same-origin requests
      if (!origin) return callback(null, true)
      if (allowedOrigins.has(origin)) return callback(null, true)
      return callback(new Error(`CORS blocked for origin: ${origin}`))
    },
    credentials: true,
  })
)
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(helmet())
app.use(morgan('dev'))

app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/superadmin', superAdminRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/teacher', teacherRoutes)
app.use('/api/student', studentRoutes)
app.use('/api/parent', parentRoutes)
app.use('/api/branch', branchRoutes)
app.use('/api', commonRoutes)

app.use(errorHandler)

const PORT = Number(process.env.PORT) || 5000

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected successfully')

    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
      console.log(`Backend URL: http://localhost:${PORT}`)
    })

    process.on('unhandledRejection', (err) => {
      console.error('Unhandled Rejection:', err)
      server.close(() => process.exit(1))
    })
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err)
    process.exit(1)
  })
