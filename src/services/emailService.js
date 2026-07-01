const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});

exports.sendOtp = async (to, code, subject='Your verification code')=>{
  try{
    if(!process.env.SMTP_HOST) return console.log(`OTP for ${to}: ${code}`);
    await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, text:`Your code: ${code}` });
  }catch(err){ console.error('Email error', err); }
}
