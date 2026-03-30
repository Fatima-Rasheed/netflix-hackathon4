const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();
const VideoTest = require('./models/Video');
console.log('🔍 Video model type:', typeof VideoTest);
console.log('🔍 Video.find type:', typeof VideoTest.find);
console.log('🔍 Video model:', VideoTest);
const app = express();

// Body parser — increased limit for video uploads
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));

// Enable CORS
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5000'],
  credentials: true,
}));

// Mount routers
const authRoutes  = require('./routes/authRoutes');
const userRoutes  = require('./routes/userRoutes');
const videoRoutes = require('./routes/videoRoutes');

app.use('/api/auth',   authRoutes);
app.use('/api/users',  userRoutes);
app.use('/api/videos', videoRoutes);

app.get('/', (req, res) => {
    res.send('API is running...');
});

// Basic error handler
app.use((err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode);
    res.json({
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`));