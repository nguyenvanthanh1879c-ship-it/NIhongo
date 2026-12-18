// Opt-in integration test against Supabase (PostgreSQL), only creates and removes its own temporary rows.
import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';
import { getDb } from '../src/config/db.js';

const db = getDb();
const base = `http://localhost:${process.env.PORT || 5013}/api`;
const suffix = randomBytes(5).toString('hex');
const name = 'nq_test_' + suffix;
const changed = name + '_edit';
const email = name + '@example.invalid';
const password = randomBytes(12).toString('hex');

let userId, vocabId, kanjiId, token;
const vocab = {
  word: '試験_' + suffix,
  reading: 'しけん',
  romaji: 'shiken',
  meaning: 'Kiểm thử',
  word_type: 'Danh từ',
  jlpt_level: 'N5',
  topic: 'Kiểm thử',
  han_viet: 'THÍ NGHIỆM',
  examples: [{ japanese: '試験です。', vietnamese: 'Đây là bài kiểm tra.' }]
};
const kanji = {
  character_kanji: '試' + suffix.slice(0, 7),
  on_reading: 'シ',
  kun_reading: 'ためす',
  han_viet: 'THÍ',
  meaning: 'Thử nghiệm',
  stroke_count: 13,
  radical: '言',
  jlpt_level: 'N5'
};

async function req(path, method = 'GET', body, expected = 200, authenticated = true) {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token && authenticated ? { Authorization: 'Bearer ' + token } : {})
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15000)
  });
  const result = await res.json();
  assert.equal(res.status, expected, JSON.stringify(result));
  return result;
}

async function scalar(sql, params) {
  const { rows } = await db.query(sql, params);
  return rows[0];
}

try {
  const a = await req('/auth/register', 'POST', { username: name, email, password, jlpt_level: 'N5' }, 201, false);
  userId = a.user.id;
  token = a.token;
  assert.equal((await scalar('SELECT username FROM users WHERE id = $1', [userId])).username, name);

  await req('/user/profile', 'PUT', { username: changed, jlpt_level: 'N4', daily_goal_words: 23 });
  const u = await scalar('SELECT username, jlpt_level, daily_goal_words, password_hash FROM users WHERE id = $1', [userId]);
  assert.equal(u.username, changed);
  assert.equal(u.jlpt_level, 'N4');
  assert.equal(u.daily_goal_words, 23);
  assert.notEqual(u.password_hash, password);

  const nextPass = password + 'A';
  await req('/user/password', 'PUT', { currentPassword: password, newPassword: nextPass });
  assert.notEqual((await scalar('SELECT password_hash FROM users WHERE id = $1', [userId])).password_hash, u.password_hash);

  const login = await req('/auth/login', 'POST', { emailOrUsername: changed, password: nextPass }, 200, false);
  token = login.token;

  const xpBefore = (await scalar('SELECT xp FROM users WHERE id = $1', [userId])).xp;
  await req('/user/xp', 'POST', { amount: 45, reason: 'Integration test XP' });
  assert.equal((await scalar('SELECT xp FROM users WHERE id = $1', [userId])).xp, xpBefore + 45);

  await req('/user/notebook', 'POST', { item_id: 1, item_type: 'vocab', status: 'learning', notes: 'Test note' });
  const nbList = (await req('/user/notebook')).data;
  assert.ok(nbList.some((i) => i.item_id === 1));
  const nbRow = nbList.find((i) => i.item_id === 1);
  await req('/user/notebook/' + nbRow.id, 'DELETE');

  await req('/quests/leaderboard?limit=abc', 'GET', undefined, 200, false);
  await req('/quests/leaderboard?limit=999', 'GET', undefined, 200, false);

  await req('/admin/vocabulary', 'POST', vocab, 403);
  await db.query("UPDATE users SET role = 'admin' WHERE id = $1", [userId]);

  vocabId = (await req('/admin/vocabulary', 'POST', vocab, 201)).data.id;
  assert.equal((await scalar('SELECT meaning FROM vocabulary WHERE id = $1', [vocabId])).meaning, vocab.meaning);

  await req('/admin/vocabulary/' + vocabId, 'PUT', {
    ...vocab,
    meaning: 'Đã sửa',
    examples: [{ japanese: '試験です。', vietnamese: 'Ví dụ đã sửa.' }]
  });
  assert.equal((await scalar('SELECT meaning FROM vocabulary WHERE id = $1', [vocabId])).meaning, 'Đã sửa');
  assert.equal((await scalar('SELECT vietnamese FROM example_sentences WHERE vocabulary_id = $1', [vocabId])).vietnamese, 'Ví dụ đã sửa.');
  assert.equal((await req('/dictionary/words/' + vocabId)).data.meaning, 'Đã sửa');

  kanjiId = (await req('/admin/kanji', 'POST', kanji, 201)).data.id;
  await req('/admin/kanji/' + kanjiId, 'PUT', { ...kanji, meaning: 'Đã sửa Kanji' });
  assert.equal((await scalar('SELECT meaning FROM kanji WHERE id = $1', [kanjiId])).meaning, 'Đã sửa Kanji');

  await req('/admin/vocabulary/' + vocabId, 'DELETE');
  assert.equal(await scalar('SELECT id FROM vocabulary WHERE id = $1', [vocabId]), undefined);

  await req('/admin/kanji/' + kanjiId, 'DELETE');
  assert.equal(await scalar('SELECT id FROM kanji WHERE id = $1', [kanjiId]), undefined);

  console.log('PASS: dang ky, sua ho so, doi mat khau, phan quyen, them/sua/xoa tu vung va Kanji; da doi chieu truc tiep Supabase (PostgreSQL).');
} catch (e) {
  console.error('FAIL:', e.message);
  process.exitCode = 1;
} finally {
  try {
    if (vocabId) await db.query('DELETE FROM vocabulary WHERE id = $1', [vocabId]);
    if (kanjiId) await db.query('DELETE FROM kanji WHERE id = $1', [kanjiId]);
    if (userId) await db.query('DELETE FROM users WHERE id = $1', [userId]);
  } catch (e) {
    console.error('Khong the don du lieu test:', e.message);
    process.exitCode = 1;
  }
  await db.end();
}
