const jwt = require('jsonwebtoken');
const { redisClient } = require('../config');
const { v4: uuidv4 } = require('uuid');

const ACCESS_EXPIRES = process.env.JWT_EXPIRES_IN || '15m';
const REFRESH_EXPIRES = process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';

exports.generateAccessToken = (payload)=>{
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: ACCESS_EXPIRES });
}

exports.generateRefreshToken = async (userId, role)=>{
  const id = uuidv4();
  const token = jwt.sign({id:userId, role}, process.env.JWT_SECRET, { expiresIn: REFRESH_EXPIRES });
  try {
    await redisClient.set(`refresh:${id}`, token, 'EX', 60*60*24*7);
  } catch (err) {
    console.warn('Refresh token cache write skipped:', err.message);
  }
  return token;
}

exports.verifyRefreshToken = async (token)=>{
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  return decoded;
}
