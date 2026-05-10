// shared types index file
export interface IUser {
  id: string;
  email: string;
  password?:string
  username: string | null;
  createdAt?: Date;
}

export interface UserJWTPayload {
  userId: string;
  email: string;
}

// Image processing job interface
export interface IImageJob {
  id: number;
  userId: string;
  originalName: string;
  fileName: string;
  path: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  retryCount: number;
}

// RabbitMQ event names
export enum RabbitMQEvents {
  USER_REGISTERED = 'user.registered',
  IMAGE_UPLOADED = 'image.uploaded',
  IMAGE_PROCESSED = 'image.processed',
  OTP_REQUESTED = 'otp.requested',
  PASSWORD_RESET_OTP_REQUESTED = 'password_reset_otp.requested'
}

// Generic API response
export interface ApiResponse<T = any> {
  message: string;
  data?: T;
  error?: string;
}
