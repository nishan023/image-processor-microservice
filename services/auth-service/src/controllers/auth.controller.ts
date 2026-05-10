import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { 
  sendSignupOtpSchema, 
  signupSchema, 
  loginSchema, 
  sendForgotPasswordOtpSchema, 
  resetPasswordSchema 
} from '../validators/auth.validator';

// send signup otp
export const sendSignupOtp = async (req: Request, res: Response) => {
  try {
    const validatedData = sendSignupOtpSchema.parse(req.body);
    await AuthService.sendSignupOtp(validatedData.email);
    res.status(200).json({ message: 'OTP sent successfully' });
  } catch (error: any) {
    console.error('Send signup OTP error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    const statusCode = error.message.includes('already exists') ? 409 : 500;
    res.status(statusCode).json({ message: error.message || 'Error sending OTP' });
  }
};

// user signup function
export const signup = async (req: Request, res: Response) => {
  try {
    const validatedData = signupSchema.parse(req.body);
    const newUser = await AuthService.registerUser(validatedData);

    res.status(201).json({
      message: 'User registered successfully',
      user: newUser,
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    // P2002 = Prisma unique constraint violation (e.g. duplicate email)
    if (error?.code === 'P2002') {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }
    if (error.name === 'ZodError') {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    if (error.message.includes('Invalid or expired OTP')) {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Error registering user', error: error.message });
  }
};

// user login function
export const login = async (req: Request, res: Response) => {
  try {
    const validatedData = loginSchema.parse(req.body);
    const authResult = await AuthService.authenticateUser(validatedData);

    res.status(200).json({
      message: 'Login successful',
      token: authResult.token,
      refreshToken: authResult.refreshToken,
      user: authResult.user,
    });
  } catch (error: any) {
    console.error('Login error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    const statusCode = error.message === 'Invalid credentials' ? 401 : 500;
    res.status(statusCode).json({ message: error.message || 'Error logging in' });
  }
};

// send forgot password otp
export const sendForgotPasswordOtp = async (req: Request, res: Response) => {
  try {
    const validatedData = sendForgotPasswordOtpSchema.parse(req.body);
    await AuthService.sendForgotPasswordOtp(validatedData.email);
    res.status(200).json({ message: 'Password reset OTP sent successfully' });
  } catch (error: any) {
    console.error('Send forgot password OTP error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    const statusCode = error.message === 'User not found' ? 404 : 500;
    res.status(statusCode).json({ message: error.message || 'Error sending password reset OTP' });
  }
};

// reset password
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const validatedData = resetPasswordSchema.parse(req.body);
    await AuthService.resetPassword(validatedData.email, validatedData.otp, validatedData.newPassword);
    res.status(200).json({ message: 'Password reset successfully' });
  } catch (error: any) {
    console.error('Reset password error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    const statusCode = error.message.includes('Invalid or expired OTP') ? 400 : 500;
    res.status(statusCode).json({ message: error.message || 'Error resetting password' });
  }
};
