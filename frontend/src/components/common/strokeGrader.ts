export type Point = { x: number; y: number };
export type Stroke = Point[];
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const length = (s: Stroke) => s.slice(1).reduce((n, p, i) => n + distance(p, s[i]), 0);
export function resample(s: Stroke, count = 32): Stroke {
  const total = length(s);
  if (!s.length || total === 0 || count < 2) return [];
  const out = [s[0]];
  let j = 1, traversed = 0;
  for (let i = 1; i < count - 1; i++) {
    const target = total * i / (count - 1);
    while (j < s.length - 1 && traversed + distance(s[j - 1], s[j]) < target) {
      traversed += distance(s[j - 1], s[j]);
      j++;
    }
    const d = distance(s[j - 1], s[j]);
    const t = d ? Math.min(1, Math.max(0, (target - traversed) / d)) : 0;
    out.push({ x: s[j - 1].x + (s[j].x - s[j - 1].x) * t, y: s[j - 1].y + (s[j].y - s[j - 1].y) * t });
  }
  return [...out, s[s.length - 1]];
}
export function grade(actual: Stroke[], expected: Stroke[]) {
  if (!expected.length) return { ok: false, message: 'Chưa có mẫu nét để chấm.' };
  if (actual.length !== expected.length) return { ok: false, message: `Cần ${expected.length} nét, bạn đã viết ${actual.length} nét.` };
  for (let i = 0; i < expected.length; i++) {
    const a = actual[i], b = expected[i], la = length(a), lb = length(b);
    const fail = (reason: string) => ({ ok: false, message: `Nét ${i + 1}: ${reason}` });
    if (la < 2 || lb < 1 || la / lb < 0.55 || la / lb > 1.65) return fail('Độ dài chưa đúng.');
    const p = resample(a), q = resample(b);
    if (!p.length || !q.length || p.length !== q.length) return fail('Nét quá ngắn.');
    const lastIdx = p.length - 1;
    if (distance(p[0], q[0]) > 12 || distance(p[lastIdx], q[lastIdx]) > 12) return fail('Sai điểm đầu/cuối hoặc hướng viết.');
    const errors = p.map((v, j) => distance(v, q[j]));
    if (errors.reduce((s, v) => s + v, 0) / p.length > 8 || Math.max(...errors) > 19) return fail('Hình dạng hoặc vị trí nét chưa đúng.');
  }
  return { ok: true, message: 'Đúng số nét, thứ tự và hình dạng theo mẫu.' };
}
