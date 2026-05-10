import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { initRabbitMQ, consumeFromQueue } from '@shared/utils/rabbitmq';
import { RabbitMQEvents } from '@shared/types';

dotenv.config();

// email sending helper function
async function sendWelcomeEmail(email: string, username: string) {
  try {
    // create ethereal account for testing or use real smtp
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.ethereal.email',
      port: Number(process.env.SMTP_PORT) || 587,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: '"Image Processor" <noreply@example.com>',
      to: email,
      subject: 'Welcome to Image Processor!',
      text: `Hello ${username}, you have been registered successfully!`,
      html: `<b>Hello ${username}</b>, <p>You have been registered successfully!</p>`,
    });

    console.log(`Email sent to ${email}: ${info.messageId}`);
  } catch (error) {
    console.error(`Failed to send email to ${email}:`, error);
    throw error;
  }
}

async function sendOtpEmail(email: string, otp: string, type: 'signup' | 'reset') {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.ethereal.email',
      port: Number(process.env.SMTP_PORT) || 587,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const subject = type === 'signup' ? 'Verify your email - Image Processor' : 'Password Reset OTP - Image Processor';
    const text = type === 'signup' 
      ? `Your verification code is: ${otp}` 
      : `Your password reset code is: ${otp}`;
    const html = type === 'signup'
      ? `<b>Your verification code is:</b> <h2>${otp}</h2><p>This code will expire in 10 minutes.</p>`
      : `<b>Your password reset code is:</b> <h2>${otp}</h2><p>This code will expire in 10 minutes.</p>`;

    const info = await transporter.sendMail({
      from: '"Image Processor" <noreply@example.com>',
      to: email,
      subject,
      text,
      html,
    });

    console.log(`OTP Email sent to ${email}: ${info.messageId}`);
  } catch (error) {
    console.error(`Failed to send OTP email to ${email}:`, error);
    throw error;
  }
}

// start consumer function
async function startConsumer() {
  try {
    await initRabbitMQ(process.env.RABBITMQ_URL);
    
    console.log('Mail service waiting for messages...');
    
    await consumeFromQueue(RabbitMQEvents.USER_REGISTERED, async (data) => {
      console.log('Received user.registered event:', data);
      const { email, username } = data;
      await sendWelcomeEmail(email, username);
    });

    await consumeFromQueue(RabbitMQEvents.OTP_REQUESTED, async (data) => {
      console.log('Received otp.requested event:', data);
      const { email, otp } = data;
      await sendOtpEmail(email, otp, 'signup');
    });

    await consumeFromQueue(RabbitMQEvents.PASSWORD_RESET_OTP_REQUESTED, async (data) => {
      console.log('Received password_reset_otp.requested event:', data);
      const { email, otp } = data;
      await sendOtpEmail(email, otp, 'reset');
    });
  } catch (error) {
    console.error('Failed to start mail service consumer:', error);
    process.exit(1);
  }
}

startConsumer();
