import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import { testConnection } from './config/db.js';

dotenv.config();

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5013;
const HOST = process.env.HOST || '0.0.0.0';

// Middleware (hỗ trợ nhiều CORS origin phân tách bởi dấu phẩy và wildcard *.pages.dev)
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5183,https://nihongo-quest-e0c.pages.dev')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.includes('*') ||
      allowedOrigins.includes(origin) ||
      /^https:\/\/([a-z0-9-]+\.)?nihongo-quest(-[a-z0-9]+)?\.pages\.dev$/i.test(origin)
    ) {
      return callback(null, true);
    }
    return callback(new Error(`Origin không được phép bởi CORS: ${origin}`));
  },
  credentials: true
}));
app.use(express.json({ limit: '5mb' }));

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
app.listen(PORT, HOST, async () => {
  console.log(`🚀 [Server] Nihongo Quest Backend đang chạy tại http://${HOST}:${PORT}`);
  const dbOk = await testConnection();
  if (dbOk) {
    console.log(`✅ [Supabase] Kết nối cơ sở dữ liệu PostgreSQL (Supabase) thành công!`);
  } else {
    console.log(`⚡ [Supabase] Chưa kết nối được Supabase. Kiểm tra DATABASE_URL trong backend/.env. Khách vẫn có thể học thử.`);
  }
});

export default app;
