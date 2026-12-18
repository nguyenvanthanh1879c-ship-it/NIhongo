import dotenv from 'dotenv';
dotenv.config();

const rawSecret = process.env.JWT_SECRET;
if (!rawSecret && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET bắt buộc phải được cấu hình trong môi trường production.');
}

export const JWT_SECRET = rawSecret || 'dev_only_nihongo_quest_jwt_secret';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
