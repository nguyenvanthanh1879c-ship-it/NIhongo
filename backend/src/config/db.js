import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Pool, types } = pg;

// Parse PostgreSQL BIGINT (OID 20, used by COUNT(*) / SUM()) as JS integer
types.setTypeParser(20, (val) => (val === null ? null : parseInt(val, 10)));

let pool = null;

try {
  const connectionString = process.env.DATABASE_URL || process.env.SUPABASE_DB_URL;
  const useSsl =
    process.env.DB_SSL === 'true' ||
    (connectionString && /supabase\.(co|com)/i.test(connectionString)) ||
    (process.env.DB_HOST && /supabase\.(co|com)/i.test(process.env.DB_HOST));

  const poolConfig = connectionString
    ? {
        connectionString,
        ssl: useSsl ? { rejectUnauthorized: false } : false,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000
      }
    : {
        host: process.env.DB_HOST || 'db.iuponxqhgmgadktwniea.supabase.co',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'postgres',
        port: Number(process.env.DB_PORT) || 5432,
        ssl: useSsl ? { rejectUnauthorized: false } : false,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000
      };

  pool = new Pool(poolConfig);

  pool.on('error', (err) => {
    console.error('⚠️ [Supabase/PG] Lỗi kết nối pool:', err.message);
  });
} catch (err) {
  console.warn('⚠️ [Supabase/PG] Không thể tạo pool kết nối. Server sẽ chạy chế độ dự phòng.');
}

export const getDb = () => pool;

export const testConnection = async () => {
  if (!pool) return false;
  let client;
  try {
    client = await pool.connect();
    await client.query('SELECT 1 FROM users LIMIT 1');
    await client.query('SELECT 1 FROM vocabulary LIMIT 1');
    await client.query('SELECT 1 FROM kanji LIMIT 1');
    return true;
  } catch (error) {
    return false;
  } finally {
    if (client) client.release();
  }
};
