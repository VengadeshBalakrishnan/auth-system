const User = require('../models/userModel');
const tokenService = require('../services/tokenService');
const emailService = require('../services/emailService');
const { generateOtp } = require('../utils/otp');

exports.signup = async (req,res)=>{
  try{
    const { name,email,password } = req.body;
    if(!email||!password) return res.status(400).json({message:'Missing fields'});
    let user = await User.findOne({email});
    if(user) return res.status(400).json({message:'User exists'});
    user = new User({name,email,password});
    const otp = generateOtp();
    user.otp = { code: otp, expiresAt: new Date(Date.now()+1000*60*10) };
    await user.save();
    await emailService.sendOtp(email, otp);
    res.status(201).json({message:'User created. Verify OTP sent to email.'});
  }catch(err){
    console.error(err);res.status(500).json({message:'Server error'});
  }
}

exports.verifyOtp = async (req,res)=>{
  try{
    const { email, code } = req.body;
    const user = await User.findOne({email});
    if(!user) return res.status(400).json({message:'Invalid'});
    if(!user.otp?.code || user.otp.expiresAt < new Date()) return res.status(400).json({message:'OTP expired'});
    if(user.otp.code !== String(code)) return res.status(400).json({message:'Invalid code'});
    user.isVerified = true; user.otp = undefined; await user.save();
    res.json({message:'Verified'});
  }catch(err){console.error(err);res.status(500).json({message:'Server error'})}
}

exports.signin = async (req,res)=>{
  try{
    const { email,password } = req.body;
    const user = await User.findOne({email});
    if(!user) return res.status(400).json({message:'Invalid credentials'});
    const ok = await user.comparePassword(password);
    if(!ok) return res.status(400).json({message:'Invalid credentials'});
    if(!user.isVerified) return res.status(403).json({message:'Email not verified'});
    const accessToken = tokenService.generateAccessToken({id:user._id,role:user.role});
    const refreshToken = await tokenService.generateRefreshToken(user._id, user.role);
    res.json({accessToken,refreshToken});
  }catch(err){console.error(err);res.status(500).json({message:'Server error'})}
}

exports.refreshToken = async (req,res)=>{
  try{
    const { refreshToken } = req.body;
    if(!refreshToken) return res.status(400).json({message:'No token'});
    const payload = await tokenService.verifyRefreshToken(refreshToken);
    const accessToken = tokenService.generateAccessToken({id:payload.id,role:payload.role});
    res.json({accessToken});
  }catch(err){res.status(401).json({message:'Invalid refresh token'})}
}

exports.forgotPassword = async (req,res)=>{
  try{
    const { email } = req.body;
    const user = await User.findOne({email});
    if(!user) return res.status(200).json({message:'If user exists, email sent'});
    const otp = generateOtp();
    user.otp = { code: otp, expiresAt: new Date(Date.now()+1000*60*15) };
    await user.save();
    await emailService.sendOtp(email, otp, 'Password reset OTP');
    res.json({message:'If user exists, email sent'});
  }catch(err){console.error(err);res.status(500).json({message:'Server error'})}
}

exports.resetPassword = async (req,res)=>{
  try{
    const { email, code, password } = req.body;
    const user = await User.findOne({email});
    if(!user) return res.status(400).json({message:'Invalid'});
    if(!user.otp?.code || user.otp.expiresAt < new Date()) return res.status(400).json({message:'OTP expired'});
    if(user.otp.code !== String(code)) return res.status(400).json({message:'Invalid code'});
    user.password = password; user.otp = undefined; await user.save();
    res.json({message:'Password reset'});
  }catch(err){console.error(err);res.status(500).json({message:'Server error'})}
}
