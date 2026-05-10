import { Router } from 'express';
import { signup, login, sendSignupOtp, sendForgotPasswordOtp, resetPassword } from '../controllers/auth.controller';

const router = Router();

// signup routes
router.post('/send-signup-otp', sendSignupOtp);
router.post('/signup', signup);

// login route
router.post('/login', login);

// password reset routes
router.post('/send-forgot-password-otp', sendForgotPasswordOtp);
router.post('/reset-password', resetPassword);

export default router;
