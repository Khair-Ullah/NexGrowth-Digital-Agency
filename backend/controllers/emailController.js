const { sendEmail } = require('../services/emailService');

exports.sendEmailToLead = async (req, res) => {
  const { toEmail, leadName, subject, message } = req.body;

  if (!toEmail) {
    return res.status(400).json({ success: false, message: 'Recipient email is required' });
  }

  try {
    const defaultText = `Hi ${leadName},\n\nThank you for your inquiry.\n\nBest regards,\nNexGrowth Team`;

    await sendEmail({
      to: toEmail,
      subject: subject || 'NexGrowth - Inquiry Follow-up',
      text: message || defaultText
    });

    res.json({ success: true, message: 'Email sent successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send email' });
  }
};
