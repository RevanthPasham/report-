import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Gmail configuration - requires App Password (not regular password)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASSWORD?.replace(/\s/g, ''), // Remove spaces from App Password
  },
});

// Verify email configuration on startup (non-blocking)
transporter.verify((error, success) => {
  if (error) {
    console.warn('⚠️  Email configuration error:', error.message);
    console.warn('💡 Registration will work, but OTP emails will fail');
    console.warn('💡 To fix: Use Gmail App Password (not regular password)');
    console.warn('💡 See EMAIL_SETUP.md for instructions');
    console.warn('💡 Or use "Resend OTP" feature after fixing email config');
  } else {
    console.log('✅ Email service ready');
  }
});

export async function sendOTPEmail(email: string, otp: string, name: string): Promise<void> {
  const mailOptions = {
    from: process.env.EMAIL,
    to: email,
    subject: 'Verify your Hostel Account',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Verify your Hostel Account</h2>
        <p>Hello ${name},</p>
        <p>Your verification code is: <strong style="font-size: 24px; color: #2563eb;">${otp}</strong></p>
        <p>This code expires in 5 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
}

export async function sendResolutionEmail(email: string, name: string, title: string): Promise<void> {
  const mailOptions = {
    from: process.env.EMAIL,
    to: email,
    subject: 'Complaint Resolved',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Complaint Resolved</h2>
        <p>Hello ${name},</p>
        <p>Your complaint "<strong>${title}</strong>" has been resolved.</p>
        <p>Thank you for reporting the issue.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
}
