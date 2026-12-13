require('dotenv').config();
const nodemailer = require('nodemailer');

(async () => {
  console.log('EMAIL_USER:', process.env.EMAIL_USER);
  console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '***SET***' : 'MISSING');

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: '[TEST] OTP Email from Neon Ramen Cart',
      html: '<h1 style="color:#ff7a00">Test OTP: 123456</h1><p>If you see this in your inbox, real email sending is working!</p>',
    });
    console.log('SUCCESS! Email sent. MessageId:', info.messageId);
  } catch (e) {
    console.error('FAILED:', e.message);
  }
})();
