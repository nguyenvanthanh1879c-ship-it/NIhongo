import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import { testConnection } from './config/db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5013;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5183',
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));

// Root greeting
app.get('/', (req, res) => {
  res.json({
    message: '🌸 Chào mừng đến với Nihongo Quest API - 日本語学習!',
    version: '2.2.0-supabase',
    health: '/api/health'
  });
});

// Main API Routes
app.use('/api', apiRoutes);

// 404 & Centralized Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

// Start Server
app.listen(PORT, 'localhost', async () => {
  console.log(`🚀 [Server] Nihongo Quest Backend đang chạy tại http://localhost:${PORT}`);
  const dbOk = await testConnection();
  if (dbOk) {
    console.log(`✅ [Supabase] Kết nối cơ sở dữ liệu PostgreSQL (Supabase) thành công!`);
  } else {
    console.log(`⚡ [Supabase] Chưa kết nối được Supabase. Kiểm tra DATABASE_URL trong backend/.env. Khách vẫn có thể học thử.`);
  }
});

export default app;
