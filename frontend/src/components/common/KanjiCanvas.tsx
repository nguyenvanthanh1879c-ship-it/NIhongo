import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Eye, EyeOff, Check } from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import { grade, length as strokeLength, type Stroke, type Point } from './strokeGrader';
interface Props { character: string; hanViet: string; meaning: string; strokeCount?: number }
// KanjiVG (Ulrich Apel and contributors), CC BY-SA 3.0. Paths use a 109×109 coordinate system.
// Locally authored practice guides for basic characters, available without Internet.
const local: Record<string, string[]> = {
  '一': ['M18 55 Q54 51 91 50'], '二': ['M30 33 L80 31', 'M16 79 Q55 75 94 75'],
  '三': ['M25 23 L84 22', 'M32 53 L77 51', 'M15 86 L95 84'],
  '十': ['M17 47 L94 45', 'M55 13 L54 96'],
  '人': ['M58 17 Q54 67 17 93', 'M55 46 Q69 76 94 92'],
  '日': ['M29 19 L29 94', 'M29 19 L82 19 L82 94', 'M30 54 L81 54', 'M30 88 L81 88'],
  '口': ['M24 27 L24 87', 'M24 27 L85 27 L85 87', 'M24 82 L85 82'],
  'い': ['M28 25 Q18 63 35 81 Q41 87 49 67', 'M72 28 Q86 45 88 65'],
  'く': ['M69 15 Q51 34 34 51 Q30 55 37 61 Q57 76 72 95'],
  'し': ['M39 16 Q33 55 36 75 Q42 99 77 78 Q86 72 92 62'],
  'ア': ['M18 24 L91 24 Q81 42 66 48', 'M54 38 Q55 75 26 94'],
  'イ': ['M79 16 Q56 45 19 59', 'M55 41 L55 94'],
  'あ': ['M22 30 Q54 32 84 23', 'M51 12 Q39 47 48 83', 'M70 42 Q61 74 32 85 Q14 88 20 66 Q31 46 64 48 Q98 49 90 76 Q84 92 65 96'],
};
const cache = new Map<string, string[]>();
async function loadPaths(character: string, signal: AbortSignal): Promise<string[]> {
  if (local[character]) return local[character];
  const chars = Array.from(character.normalize('NFC'));
  if (chars.length !== 1) throw Error('MULTI_CHAR');
  if (cache.has(character)) return cache.get(character)!;
  const code = chars[0].codePointAt(0)!.toString(16).padStart(5, '0');
  const response = await fetch(`https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${code}.svg`, { signal });
  if (!response.ok) throw Error('missing template');
  const doc = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
  const paths = Array.from(doc.querySelectorAll('path')).filter(p => /-s\d+$/.test(p.id)).map(p => p.getAttribute('d') || '').filter(Boolean);
  if (!paths.length) throw Error('empty template');
  cache.set(character, paths);
  return paths;
}
export const KanjiCanvas: React.FC<Props> = props => <WritingPad key={props.character} {...props} />;
function WritingPad({ character, hanViet, meaning }: Props) {
  const isSingleChar = Array.from(character.normalize('NFC')).length === 1;
  const [paths, setPaths] = useState<string[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'unsupported'>(() => (isSingleChar ? 'loading' : 'unsupported'));
  const [retry, setRetry] = useState(0);
  const [guide, setGuide] = useState(true);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [live, setLive] = useState<Stroke>([]);
  const [feedback, setFeedback] = useState('');
  const [done, setDone] = useState(false);
  const active = useRef<number | null>(null);
  const current = useRef<Stroke>([]);
  const stored = useRef<Stroke[]>([]);
  const awarded = useRef(false);
  const svg = useRef<SVGSVGElement>(null);
  const { gainXp, triggerCelebration } = useGamification();

  useEffect(() => {
    if (!isSingleChar) return;
    const c = new AbortController();
    const timeout = setTimeout(() => c.abort(), 12000);
    let mounted = true;
    loadPaths(character, c.signal)
      .then(p => { if (mounted) { setPaths(p); setStatus('ready'); } })
      .catch(err => {
        if (!mounted) return;
        setStatus(err instanceof Error && err.message === 'MULTI_CHAR' ? 'unsupported' : 'error');
      })
      .finally(() => clearTimeout(timeout));
    return () => { mounted = false; c.abort(); clearTimeout(timeout); };
  }, [character, retry, isSingleChar]);

  const point = (e: React.PointerEvent<SVGSVGElement>): Point => {
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return { x: 0, y: 0 };
    return { x: (e.clientX - r.left) * 109 / r.width, y: (e.clientY - r.top) * 109 / r.height };
  };
  const start = (e: React.PointerEvent<SVGSVGElement>) => {
    if (done || status !== 'ready' || active.current !== null || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    active.current = e.pointerId;
    current.current = [point(e)];
    setLive([...current.current]);
    setFeedback('');
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (active.current !== e.pointerId) return;
    const nextPt = point(e);
    const prevPt = current.current[current.current.length - 1];
    if (prevPt && Math.hypot(nextPt.x - prevPt.x, nextPt.y - prevPt.y) < 0.8) return;
    current.current.push(nextPt);
    setLive([...current.current]);
  };
  const stop = (e: React.PointerEvent<SVGSVGElement>, cancel = false) => {
    if (active.current !== e.pointerId) return;
    active.current = null;
    if (!cancel) {
      const finishedStroke = [...current.current, point(e)];
      if (strokeLength(finishedStroke) >= 1.5) {
        stored.current = [...stored.current, finishedStroke];
        setStrokes(stored.current);
      }
    }
    current.current = [];
    setLive([]);
  };
  const reset = () => { active.current = null; current.current = []; stored.current = []; setLive([]); setStrokes([]); setFeedback(''); setDone(false); };
  const finish = () => {
    if (status !== 'ready' || active.current !== null || done) return;
    try {
      const nodes = Array.from(svg.current!.querySelectorAll<SVGPathElement>('path[data-template]'));
      const expected = nodes.map(p => {
        const n = p.getTotalLength();
        return Array.from({ length: 65 }, (_, i) => { const v = p.getPointAtLength(n * i / 64); return { x: v.x, y: v.y }; });
      });
      const result = grade(stored.current, expected);
      setFeedback(result.message);
      if (!result.ok) return;
      setDone(true);
      if (!awarded.current) {
        awarded.current = true;
        gainXp(15, `Hoàn thành luyện viết: ${character}`);
        triggerCelebration();
      }
    } catch {
      setFeedback('Không thể đọc mẫu nét. Chưa chấm điểm.');
    }
  };
  return <div className="flex flex-col items-center bg-white p-5 rounded-xl border border-slate-200 max-w-sm mx-auto">
    <div className="flex justify-between items-center w-full mb-3"><div><span className="text-xs text-red-600">{status === 'ready' ? `${paths.length} nét` : 'Luyện viết'}</span><h4 className="font-bold">{hanViet} ({meaning})</h4></div><button type="button" onClick={() => setGuide(!guide)} className="text-sm flex items-center gap-1">{guide ? <Eye size={16} /> : <EyeOff size={16} />} {guide ? 'Ẩn mẫu' : 'Hiện mẫu'}</button></div>
    <svg ref={svg} viewBox="0 0 109 109" className="w-full max-w-64 aspect-square border border-red-200 rounded-xl bg-white select-none cursor-crosshair" style={{ touchAction: 'none' }} onPointerDown={start} onPointerMove={move} onPointerUp={e => stop(e)} onPointerCancel={e => stop(e, true)} onLostPointerCapture={e => stop(e, true)} aria-label="Khung luyện viết">
      <path d="M54.5 0V109 M0 54.5H109 M0 0L109 109 M109 0L0 109" stroke="#e7caca" strokeWidth=".4" strokeDasharray="2 2" fill="none" />
      {paths.map((d, i) => <path key={i} data-template="true" d={d} fill="none" stroke="#a8a29e" strokeWidth="3" strokeLinecap="round" opacity={guide ? .45 : 0} />)}
      {[...strokes, live].map((s, i) => <polyline key={i} points={s.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#292524" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />)}
    </svg>
    {status === 'loading' && <p role="status">Đang tải mẫu nét chữ…</p>}
    {status === 'unsupported' && <p role="status" className="text-sm text-amber-700 mt-2 text-center">Khung luyện viết chỉ chấm từng ký tự đơn. Hãy chọn từng ký tự riêng lẻ để luyện.</p>}
    {status === 'error' && <div role="alert" className="text-sm text-red-700 mt-2">Không tải được mẫu nét cho chữ {character}. Không thể chấm hoặc cộng XP. <button type="button" className="underline" onClick={() => { setStatus('loading'); setRetry(v => v + 1); }}>Thử lại</button></div>}
    {status === 'ready' && <p className="text-xs mt-3">Đã viết {strokes.length}/{paths.length} nét. Viết từng nét đúng thứ tự.</p>}
    {feedback && <p role="status" className={`text-sm mt-2 ${done ? 'text-green-700' : 'text-red-700'}`}>{feedback}</p>}
    <div className="flex gap-2 mt-4 w-full"><button type="button" onClick={reset} className="flex-1 border rounded-lg py-2 text-sm flex justify-center items-center gap-1"><RotateCcw size={15} /> Viết lại</button><button type="button" onClick={finish} disabled={status !== 'ready' || !strokes.length || done || live.length > 0} className="flex-1 rounded-lg bg-red-700 text-white py-2 text-sm disabled:opacity-40">{done ? <span className="flex justify-center gap-1"><Check size={16} /> Đạt</span> : 'Kiểm tra chữ'}</button></div>
    <a href="https://kanjivg.tagaini.net/" target="_blank" rel="noreferrer" className="text-xs text-slate-500 mt-3">{local[character] ? 'Mẫu luyện viết nội bộ' : 'Mẫu nét: KanjiVG · CC BY-SA 3.0'}</a>
  </div>;
}
