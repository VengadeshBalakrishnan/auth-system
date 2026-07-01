require('dotenv').config();
const app = require('./app');
const mongoose = require('mongoose');
const { redisClient } = require('./config');

const PORT = process.env.PORT || 4000;

async function start() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/authdb', {
      serverSelectionTimeoutMS: 2000,
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB connected');
  } catch (err) {
    console.warn('MongoDB unavailable, continuing without database:', err.message);
  }

  try {
    await redisClient.connect();
    console.log('Redis connected');
  } catch (err) {
    console.warn('Redis unavailable, continuing without Redis store:', err.message);
  }

  const server = app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Stop the existing process or change PORT in .env.`);
      process.exit(1);
    }
    throw err;
  });
}

start().catch(err => {
  console.error(err);
  process.exit(1);
});
