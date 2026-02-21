import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateAccessToken(userId: string, role: string): string {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET!, {
    expiresIn: '15m',
  });
}

export function generateRefreshToken(userId: string, role: string): string {
  return jwt.sign({ userId, role }, process.env.JWT_REFRESH_SECRET!, {
    expiresIn: '15d',
  });
}

export function verifyAccessToken(token: string): { userId: string; role: string } {
  return jwt.verify(token, process.env.JWT_SECRET!) as { userId: string; role: string };
}

export function verifyRefreshToken(token: string): { userId: string; role: string } {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as { userId: string; role: string };
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
