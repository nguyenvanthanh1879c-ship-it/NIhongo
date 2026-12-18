import { getDb } from '../src/config/db.js';

const db = getDb();
const name = process.argv[2];

try {
  if (!name) throw new Error('Dung: npm run grant-admin -- ten_tai_khoan');
  const { rows } = await db.query('SELECT id, username FROM users WHERE username = $1', [name]);
  if (!rows.length) throw new Error('Tai khoan chua ton tai. Hay dang ky tren web truoc.');
  await db.query("UPDATE users SET role = 'admin' WHERE id = $1", [rows[0].id]);
  console.log('Da cap quyen admin cho: ' + rows[0].username + '; dang xuat va dang nhap lai.');
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await db.end();
}
