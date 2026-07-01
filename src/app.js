const express = require('express');
const morgan = require('morgan');
const authRoutes = require('./routes/authRoutes');
const rateLimiter = require('./middleware/rateLimiter');

const app = express();
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', rateLimiter, authRoutes);

app.use((err,req,res,next)=>{
  console.error(err);
  res.status(500).json({message:'Server error'});
});

module.exports = app;
