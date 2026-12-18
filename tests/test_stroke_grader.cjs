const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const ts = require(path.join(root, 'frontend/node_modules/typescript'));
const sourcePath = path.join(root, 'frontend/src/components/common/strokeGrader.ts');
const transpiled = ts.transpileModule(fs.readFileSync(sourcePath, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText;

const exportsObj = {};
vm.runInNewContext(transpiled, { exports: exportsObj, Math });
const { grade, resample, length } = exportsObj;

const line = (x1, y1, x2, y2, steps = 20) =>
  Array.from({ length: steps + 1 }, (_, i) => ({
    x: x1 + ((x2 - x1) * i) / steps,
    y: y1 + ((y2 - y1) * i) / steps
  }));

// TC-AUTO-01: Nét chuẩn đạt yêu cầu
const expectedHorizontal = [line(18, 55, 91, 50)];
const actualGood = [line(19, 54, 90, 51)];
assert.equal(grade(actualGood, expectedHorizontal).ok, true, 'TC-AUTO-01 failed');

// TC-AUTO-02: Thiếu / thừa số nét
assert.equal(grade([], expectedHorizontal).ok, false, 'TC-AUTO-02a failed');
assert.equal(grade([actualGood[0], actualGood[0]], expectedHorizontal).ok, false, 'TC-AUTO-02b failed');

// TC-AUTO-03: Viết ngược hướng (đầu <-> cuối)
const reversed = [line(91, 50, 18, 55)];
const revRes = grade(reversed, expectedHorizontal);
assert.equal(revRes.ok, false, 'TC-AUTO-03 failed');
assert.match(revRes.message, /hướng viết|điểm đầu/, 'TC-AUTO-03 message mismatch');

// TC-AUTO-04: Độ dài nét quá ngắn (<55%) hoặc quá dài (>165%)
const tooShort = [line(18, 55, 45, 53)];
assert.equal(grade(tooShort, expectedHorizontal).ok, false, 'TC-AUTO-04a failed');
const tooLong = [line(0, 55, 130, 50)];
assert.equal(grade(tooLong, expectedHorizontal).ok, false, 'TC-AUTO-04b failed');

// TC-AUTO-05: Sai hình dạng / lệch vị trí vượt ngưỡng
const bent = [[{ x: 18, y: 55 }, { x: 54, y: 85 }, { x: 91, y: 50 }]];
assert.equal(grade(bent, expectedHorizontal).ok, false, 'TC-AUTO-05 failed');

// TC-AUTO-06: resample không sinh NaN và hỗ trợ count tùy biến
assert.equal(resample([{ x: 10, y: 10 }, { x: 10, y: 10 }]).length, 0, 'TC-AUTO-06a zero-length failed');
const custom = resample(line(0, 0, 100, 0, 5), 10);
assert.equal(custom.length, 10, 'TC-AUTO-06b custom count failed');
assert.ok(custom.every(p => Number.isFinite(p.x) && Number.isFinite(p.y)), 'TC-AUTO-06c NaN check failed');
assert.ok(Math.abs(length(line(0, 0, 3, 4, 2)) - 5) < 1e-6, 'TC-AUTO-06d length failed');

console.log('PASS test_stroke_grader: 6/6 testcases (TC-AUTO-01 -> TC-AUTO-06)');
