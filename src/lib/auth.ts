import jwt from 'jsonwebtoken';
import dbConnect from './mongodb';
import User from './models/User';

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET!);
  } catch {
    return null;
  }
}

export async function getUserFromToken(token: string) {
  await dbConnect();
  const decoded = verifyToken(token);
  if (!decoded || typeof decoded !== 'object' || !decoded.userId) return null;
  return await User.findById(decoded.userId);
}