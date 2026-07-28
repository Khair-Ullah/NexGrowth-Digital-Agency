const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

const sendEmail = async ({ to, subject, text }) => {
  const transporter = createTransporter();
  return transporter.sendMail({
    from: `"NexGrowth Admin" <${process.env.EMAIL_USER}>`,
    to,
    subject: subject || 'NexGrowth - Inquiry Follow-up',
    text
  });
};

module.exports = { sendEmail };
