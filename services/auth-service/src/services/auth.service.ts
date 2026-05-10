import bcrypt from 'bcrypt';
import { generateTokens } from '@shared/utils/jwt';
import { prisma } from '../lib/prisma';
import { RabbitMQEvents, type IUser } from '@shared/types';
import { publishToQueue } from '@shared/utils/rabbitmq';

export class AuthService {
  // helper to generate 6 digit otp
  private static generateOtp() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // helper to verify otp
  private static async verifyOtp(email: string, otp: string, type: string) {
    const otpRecord = await prisma.otp.findFirst({
      where: {
        email,
        type,
        otp,
        expiresAt: {
          gt: new Date()
        }
      }
    });

    if (!otpRecord) {
      throw new Error('Invalid or expired OTP');
    }

    return otpRecord;
  }

  // send signup otp
  static async sendSignupOtp(email: string) {
    const normalizedEmail = email.trim().toLowerCase();
    
    const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existingUser) {
      throw new Error('An account with this email already exists');
    }

    const otp = this.generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    await prisma.otp.deleteMany({ where: { email: normalizedEmail, type: 'SIGNUP' } });
    await prisma.otp.create({
      data: { email: normalizedEmail, otp, type: 'SIGNUP', expiresAt }
    });

    await publishToQueue(RabbitMQEvents.OTP_REQUESTED, { email: normalizedEmail, otp });
  }

  // register a new user
  static async registerUser(userData: { email: string, password: string, username: string, otp: string }) {
    const { email, password, username, otp } = userData;
    const normalizedEmail = email.trim().toLowerCase();

    const otpRecord = await this.verifyOtp(normalizedEmail, otp, 'SIGNUP');

    // hash password
    const hashedPassword = await bcrypt.hash(password as string, 10);

    // create user with prisma
    const newUser = await prisma.user.create({
      data: {
        email: normalizedEmail,
        password: hashedPassword,
        username,
      },
      select: {
        id: true,
        email: true,
        username: true,
      },
    });

    // delete used otp
    await prisma.otp.delete({ where: { id: otpRecord.id } });

    // publish user registered event for mail service
    await publishToQueue(RabbitMQEvents.USER_REGISTERED, {
      email: newUser.email,
      username: newUser.username,
    });

    return newUser;
  }

  // authenticate user and return token
  static async authenticateUser(credentials: any) {
    const { email, password } = credentials;
    const normalizedEmail = email.trim().toLowerCase();

    // find user by email
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });


    if (!user) {
      throw new Error('Invalid credentials');
    }

    // compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    // generate jwt tokens
    const tokens = generateTokens({ userId: user.id, email: user.email });

    return {
      token: tokens.accessToken, 
      refreshToken: tokens.refreshToken,
      user: { id: user.id, email: user.email, username: user.username },
    };
  }

  // send forgot password otp
  static async sendForgotPasswordOtp(email: string) {
    const normalizedEmail = email.trim().toLowerCase();
    
    const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!existingUser) {
      throw new Error('User not found');
    }

    const otp = this.generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    await prisma.otp.deleteMany({ where: { email: normalizedEmail, type: 'RESET' } });
    await prisma.otp.create({
      data: { email: normalizedEmail, otp, type: 'RESET', expiresAt }
    });

    await publishToQueue(RabbitMQEvents.PASSWORD_RESET_OTP_REQUESTED, { email: normalizedEmail, otp });
  }

  // reset password
  static async resetPassword(email: string, otp: string, newPassword: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const otpRecord = await this.verifyOtp(normalizedEmail, otp, 'RESET');

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { email: normalizedEmail },
      data: { password: hashedPassword }
    });

    await prisma.otp.delete({ where: { id: otpRecord.id } });
  }
}
