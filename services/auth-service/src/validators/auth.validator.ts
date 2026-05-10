import { z } from 'zod';

export const sendSignupOtpSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  username: z.string().min(3, 'Username must be at least 3 characters long'),
  otp: z.string().length(6, 'OTP must be exactly 6 digits'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const sendForgotPasswordOtpSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
  otp: z.string().length(6, 'OTP must be exactly 6 digits'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters long'),
});
