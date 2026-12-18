import assert from 'node:assert/strict';
import { createRateLimiter } from '../backend/src/middlewares/rateLimit.middleware.js';
import { validateRegister, validateLogin } from '../backend/src/validations/auth.validation.js';
import { validateDictSearch } from '../backend/src/validations/dict.validation.js';

function mockRes() {
  const headers = {};
  return {
    statusCode: 200,
    body: null,
    headers,
    setHeader(k, v) { headers[k] = v; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; }
  };
}

// TC-AUTO-07: Rate limiter chặn đúng ở request thứ max + 1
{
  const limiter = createRateLimiter({ windowMs: 60_000, max: 3 });
  let passed = 0;
  for (let i = 0; i < 3; i++) {
    const res = mockRes();
    limiter({ ip: '127.0.0.1' }, res, () => { passed++; });
    assert.equal(res.statusCode, 200);
  }
  assert.equal(passed, 3, 'TC-AUTO-07a should allow up to max');
  const blockedRes = mockRes();
  limiter({ ip: '127.0.0.1' }, blockedRes, () => { assert.fail('Should be rate-limited'); });
  assert.equal(blockedRes.statusCode, 429, 'TC-AUTO-07b should return 429');
  assert.ok(blockedRes.headers['Retry-After'], 'TC-AUTO-07c should set Retry-After header');
}

// TC-AUTO-08: validateRegister & validateLogin
{
  const badRes = mockRes();
  validateRegister({ body: { username: 'ab', email: 'bad-email', password: '123', jlpt_level: 'N9' } }, badRes, () => {
    assert.fail('Should fail invalid registration');
  });
  assert.equal(badRes.statusCode, 400);
  assert.equal(badRes.body.errors.length, 4, 'TC-AUTO-08a expected 4 validation errors');

  const okReq = { body: { username: '  tanaka  ', email: '  TANAKA@Example.com ', password: 'password123', jlpt_level: 'N5' } };
  let okNext = false;
  validateRegister(okReq, mockRes(), () => { okNext = true; });
  assert.equal(okNext, true, 'TC-AUTO-08b valid register should pass');
  assert.equal(okReq.body.username, 'tanaka');
  assert.equal(okReq.body.email, 'tanaka@example.com');

  const badLogin = mockRes();
  validateLogin({ body: { emailOrUsername: '   ', password: '' } }, badLogin, () => assert.fail('Should fail empty login'));
  assert.equal(badLogin.statusCode, 400);
}

// TC-AUTO-09: validateDictSearch clamp limit/page & check JLPT
{
  const req1 = { query: { limit: '9999', page: '-3', jlpt: 'n4' } };
  let next1 = false;
  validateDictSearch(req1, mockRes(), () => { next1 = true; });
  assert.equal(next1, true);
  assert.equal(req1.query.limit, 100, 'TC-AUTO-09a limit clamped to 100');
  assert.equal(req1.query.page, 1, 'TC-AUTO-09b page clamped to 1');
  assert.equal(req1.query.jlpt, 'N4', 'TC-AUTO-09c jlpt uppercased');

  const badJlpt = mockRes();
  validateDictSearch({ query: { jlpt: 'N9' } }, badJlpt, () => assert.fail('Should reject invalid JLPT'));
  assert.equal(badJlpt.statusCode, 400);
}

// TC-AUTO-10: Safe limit clamping formula (dùng trong getLeaderboardService)
{
  const clampLimit = (limit = 10) => Math.min(Math.max(Math.floor(Number(limit) || 10), 1), 100);
  assert.equal(clampLimit('abc'), 10, 'TC-AUTO-10a NaN fallback');
  assert.equal(clampLimit(-5), 1, 'TC-AUTO-10b negative clamp');
  assert.equal(clampLimit(99999), 100, 'TC-AUTO-10c upper clamp');
  assert.equal(clampLimit(25), 25, 'TC-AUTO-10d normal value');
}

console.log('PASS test_backend_unit: 4/4 testcases (TC-AUTO-07 -> TC-AUTO-10)');
