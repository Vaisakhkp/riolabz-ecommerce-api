const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { notFound, errorHandler } = require('./middlewares/error.middleware'); // <--- ADDED

const app = express();

// Security headers & CORS
app.use(helmet());
app.use(cors());

// Request logger
app.use(morgan('dev'));

// Rate limiting: max 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

// Parse JSON request bodies
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'E-commerce API is running',
  });
});

// 404 & Centralized Error Handling (MUST stay at the very bottom)
app.use(notFound); // <--- ADDED
app.use(errorHandler); // <--- ADDED

module.exports = app;