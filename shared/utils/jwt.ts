import jwt from 'jsonwebtoken';
import { UserJWTPayload } from '../types';

//generate access token
export const generateAccessToken = (payload: UserJWTPayload): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not defined');

  return jwt.sign(payload, secret, { 
    expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN || '1h') as any
  });
};

//generate refresh token
export const generateRefreshToken = (payload: UserJWTPayload): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not defined');

  return jwt.sign(payload, secret, { 
    expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as any
  });
};

// function to generate both tokens at once
export const generateTokens = (payload: UserJWTPayload) => {
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload)
  };
};

//verify access token
export const verifyAccessToken = (token: string): UserJWTPayload => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT secret is not defined');
  return jwt.verify(token, secret) as UserJWTPayload;
};
