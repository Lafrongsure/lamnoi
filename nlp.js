// ตัวตัดคำ + เปิดพจนานุกรม ทำงานในเครื่องทั้งหมด ไม่ต้องใช้เน็ต
const D = {};                       // ข้อมูลที่โหลดแล้ว
const loading = {};
// แก้ความหมายไทยที่พจนานุกรมให้มากว้างไปหรือผิด เพิ่มคำอื่นตรงนี้ได้ { ภาษา: { คำ: [[ชนิดคำ, ความหมาย]] } }
const PATCH = {
  en: {
    'good morning': [['interjection', 'อรุณสวัสดิ์, สวัสดีตอนเช้า']], 'good afternoon': [['interjection', 'สวัสดีตอนบ่าย']],
    'good evening': [['interjection', 'สวัสดีตอนเย็น, สวัสดีตอนค่ำ']], 'good night': [['interjection', 'ราตรีสวัสดิ์, ฝันดี']],
  },
  zh: {
    '早安': [['interjection', 'อรุณสวัสดิ์']], '早上好': [['interjection', 'อรุณสวัสดิ์, สวัสดีตอนเช้า']], '下午好': [['interjection', 'สวัสดีตอนบ่าย']],
    '晚上好': [['interjection', 'สวัสดีตอนเย็น, สวัสดีตอนค่ำ']], '晚安': [['interjection', 'ราตรีสวัสดิ์, ฝันดี']],
  },
  ja: {
    'おはよう': [['interjection', 'อรุณสวัสดิ์ (กันเอง)']], 'おはようございます': [['interjection', 'อรุณสวัสดิ์ (สุภาพ)']],
    'こんにちは': [['interjection', 'สวัสดี, สวัสดีตอนบ่าย']], 'こんばんは': [['interjection', 'สวัสดีตอนเย็น, สวัสดีตอนค่ำ']], 'おやすみなさい': [['interjection', 'ราตรีสวัสดิ์, ฝันดี']],
  },
};
const load = n => D[n] ? D[n] : (loading[n] ||= fetch(`data/${n}.json`)
  .then(r => { if (!r.ok) throw new Error(n); return r.json(); })
  .then(j => { for (const [k, v] of Object.entries(PATCH[n] || {})) if (j[k]) j[k][1] = v; return (D[n] = j); }).catch(e => { delete loading[n]; throw e; }));
export const need = (...n) => Promise.all(n.map(load));
export const data = D;
const FILES = { th: ['th'], zh: ['zh', 'zhs'], ja: ['ja', 'jas'], en: ['en', 'enl'] };
export const needFor = (a, b) => need('phrases', 'th', ...FILES[a], ...(FILES[b] || []), ...(a !== 'th' && b !== 'th' ? ['er'] : []));
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

export function detect(t, hint) {
  if (/[\u0E00-\u0E7F]/.test(t)) return 'th';
  if (/[\u3040-\u30FF]/.test(t)) return 'ja';
  if (/[\u3400-\u9FFF]/.test(t)) return hint === 'ja' ? 'ja' : 'zh';
  if (/[A-Za-z]/.test(t)) return 'en';
  return hint;
}

// ---- ญี่ปุ่น: ผันกลับเป็นรูปพจนานุกรม ----
const V5 = [['か','き','く','け','こ','いて','いた'],['が','ぎ','ぐ','げ','ご','いで','いだ'],['さ','し','す','せ','そ','して','した'],
  ['た','ち','つ','て','と','って','った'],['な','に','ぬ','ね','の','んで','んだ'],['ば','び','ぶ','べ','ぼ','んで','んだ'],
  ['ま','み','む','め','も','んで','んだ'],['ら','り','る','れ','ろ','って','った'],['わ','い','う','え','お','って','った']];
const MASU = ['ます','ました','ません','ませんでした','ましょう','たい','たいです','たかった','たくない','ながら','すぎる','すぎます','やすい','にくい','なさい'];
const NAI = ['ない','なかった','なくて','ないで','ないでください','なければ'];
const TE = ['', 'いる','います','いました','いません','いた','いない','ください','しまう','しまった','しまいました','みる','もらえますか','もいいですか','もいい'];
const RULES = new Map();
const rule = (suf, base, kind) => { if (!RULES.has(suf)) RULES.set(suf, []); RULES.get(suf).push([base, kind]); };
for (const m of MASU) rule(m, 'る', 'v'); for (const m of NAI) rule(m, 'る', 'v');
for (const t of TE) rule('て' + t, 'る', 'v');
for (const s of ['た','られる','られます','られない','られません','れば','よう','ろ']) rule(s, 'る', 'v');
for (const [a, i, u, e, o, te, ta] of V5) {
  for (const m of MASU) rule(i + m, u, 'v'); for (const m of NAI) rule(a + m, u, 'v');
  for (const t of TE) rule(te + t, u, 'v'); rule(ta, u, 'v');
  for (const s of ['ば','る','ます','ません','ますか','ない']) rule(e + s, u, 'v'); rule(o + 'う', u, 'v'); rule(a + 'れる', u, 'v'); rule(a + 'れました', u, 'v');
}
for (const s of ['く','くて','くない','くないです','かった','かったです','ければ','すぎる','すぎます','そう']) rule(s, 'い', 'a');
const SURU = new Set(['し','して','した','します','しました','しません','しない','している','しています','してください','したい','したいです','しよう','できる','できます','できません']);
const KURU = new Set(['来ます','来ました','来て','来た','来ない','来ません','来ている','来ています']);
const IKU = new Map([['行って','行く'],['行った','行く'],['行ってください','行く'],['行っている','行く'],['行っています','行く']]);
const GRAM = new Map([['です','เป็น / ค่ะ ครับ'],['でした','เป็น (อดีต)'],['ですか','…ไหม'],['か','คำถาม'],['は','(ชี้หัวเรื่อง)'],['が','(ชี้ประธาน)'],['を','(ชี้กรรม)'],['に','ที่, ถึง'],['で','ที่, ด้วย'],['の','ของ'],['へ','ไปยัง'],['と','กับ, และ'],['も','ก็, ด้วย'],['から','จาก, เพราะ'],['まで','จนถึง'],['ね','นะ'],['よ','นะ (เน้น)'],['お願いします','ขอความกรุณา'],['ありません','ไม่มี'],['あります','มี'],['ありますか','มีไหม'],['じゃない','ไม่ใช่'],['ではありません','ไม่ใช่']]);

export function findJa(w) {
  const d = D.ja; if (!d) return null;
  if (w === '今日は') return null; // ให้ตัดเป็น 今日 + は
  if (has(d, w)) return w;
  if (has(D.jas, w)) return D.jas[w][0];
  if (IKU.has(w)) return IKU.get(w);
  if (SURU.has(w)) return 'する'; if (KURU.has(w)) return '来る';
  for (let i = Math.max(1, w.length - 11); i < w.length; i++) {
    const rs = RULES.get(w.slice(i)); if (!rs) continue;
    for (const [b, k] of rs) {
      let c = w.slice(0, i) + b;
      if (!has(d, c) && has(D.jas, c)) c = D.jas[c].find(x => d[x][4] === k) || '';
      if (c && has(d, c) && d[c][4] === k) return c;
    }
  }
  return null;
}
export function findKey(w, l) {
  if (l === 'ja') return findJa(w);
  if (l === 'zh') return has(D.zh, w) ? w : has(D.zhs, w) ? D.zhs[w] : null;
  if (l === 'th') return has(D.th, w) ? w : null;
  const x = w.toLowerCase().replace(/’/g, "'");
  if (has(D.en, x)) return x; if (has(D.enl, x)) return D.enl[x]; if (has(D.en, w)) return w;
  return null;
}
const rankOf = (k, l) => l === 'th' ? D.th[k][0] : l === 'en' ? D.en[k][2] : D[l][k][3];

// ตัดคำแบบเลือกเส้นทางที่ "คำที่ใช้บ่อย + คำยาว" รวมแล้วคุ้มที่สุด
export function segment(text, l, to) {
  if (l === 'en') return segEn(text);
  const out = [];
  const re = l === 'th' ? /[\u0E00-\u0E7F]+/g : /[\u3005\u3040-\u30FF\u3400-\u9FFF]+/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ t: text.slice(last, m.index) });
    out.push(...dp(m[0], l, to)); last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ t: text.slice(last) });
  return out;
}
function dp(s, l, to) {
  const n = s.length, best = Array(n + 1).fill(Infinity), from = Array(n + 1), max = l === 'th' ? 24 : 13;
  best[0] = 0;
  for (let i = 0; i < n; i++) {
    if (best[i] === Infinity) continue;
    if (l === 'th' && i && /[\u0E30-\u0E3A\u0E45\u0E47-\u0E4E]/.test(s[i])) continue; // ห้ามตัดหน้าสระ/วรรณยุกต์
    const put = (j, c, k) => { if (best[i] + c < best[j]) { best[j] = best[i] + c; from[j] = [i, k]; } };
    put(i + 1, 22, null);
    if (l === 'th') { let j = i + 1; while (j < n && /[\u0E30-\u0E3A\u0E45\u0E47-\u0E4E]/.test(s[j])) j++; put(j, 22, null); }
    for (let j = i + 1; j <= Math.min(n, i + max); j++) {
      const w = s.slice(i, j);
      if (l === 'ja' && GRAM.has(w)) { put(j, 5 - Math.min(2, w.length * .4), w); continue; }
      const k = findKey(w, l); if (!k) continue;
      let c = 3 + Math.log(rankOf(k, l) + 20);
      if (l === 'th' && to && !D.th[k][1][to]) c += 7; // คำที่ไม่มีคำแปลในภาษาปลายทาง
      if (l === 'ja') { if (k !== w) c += .5; if (/^[\u3040-\u309F]+$/.test(w) && w.length < 3) c += 5; }
      put(j, c, k);
    }
  }
  const r = []; for (let j = n; j > 0; j = from[j][0]) r.unshift({ t: s.slice(from[j][0], j), k: from[j][1] });
  const o = []; for (const x of r) { const p = o[o.length - 1]; if (!x.k && p && !p.k) p.t += x.t; else o.push(x); }
  return o;
}
function segEn(text) {
  const p = text.split(/([A-Za-z][A-Za-z'’-]*)/), out = [];
  for (let i = 0; i < p.length; i++) {
    if (!p[i]) continue;
    if (i % 2 === 0) { out.push({ t: p[i] }); continue; }
    let hit = false;
    for (const n of [4, 2]) {
      if (i + n < p.length && Array.from({ length: n / 2 }, (_, q) => p[i + 1 + q * 2]).every(x => x === ' ')) {
        const w = p.slice(i, i + n + 1).join('');
        if (has(D.en, w.toLowerCase())) { out.push({ t: w, k: w.toLowerCase() }); i += n; hit = true; break; }
      }
    }
    if (!hit) out.push({ t: p[i], k: findKey(p[i], 'en') });
  }
  return out;
}

export const isKanji = c => /[\u3400-\u9FFF]/.test(c);
export function compounds(k, l) {
  const r = [];
  for (const [w, e] of Object.entries(D[l])) {
    if (w === k || !e[1].length) continue;
    if (l === 'en' ? !(w.includes(' ') && w.split(' ').includes(k)) : !(w.includes(k) && w.length <= k.length + 4)) continue;
    r.push([l === 'en' ? e[2] : e[3], w]);
  }
  return r.sort((a, b) => a[0] - b[0] || a[1].length - b[1].length).map(x => x[1]);
}
const EN_G = { the: '(เจาะจงคำนาม)', a: 'หนึ่ง', an: 'หนึ่ง' };
const splitG = g => g.replace(/\([^)]*\)|\[[^\]]*\]/g, '').split(/[,;]/).map(x => x.trim()).filter(Boolean);
const enKeys = k => splitG(k || '').map(x => x.toLowerCase().replace(/^(to|a|an|the) /, ''));
const uniq = a => [...new Set(a)];
// คำแปลของคำหนึ่งคำ (k = รูปพจนานุกรม) เป็นภาษา b
export function gloss(k, a, b, surface) {
  if (!k) return [];
  if (a === 'en' && b === 'th' && EN_G[k]) return [EN_G[k]];
  if (a === 'ja' && GRAM.has(surface || k)) return b === 'th' ? [GRAM.get(surface || k)] : [];
  if (a === 'th') return D.th[k][1][b] || [];
  const e = D[a][k]; if (!e) return [];
  if (b === 'th') return uniq(e[1].flatMap(s => splitG(s[1])));
  const eng = a === 'en' ? [k.toLowerCase()] : enKeys(e[2]);
  if (b === 'en') return eng;
  const r = eng.flatMap(x => (D.er && has(D.er, x) && D.er[x][b]) || []);
  if (r.length) return uniq(r).slice(0, 6);
  return uniq(e[1].flatMap(s => splitG(s[1])).flatMap(x => (has(D.th, x) && D.th[x][1][b]) || [])).slice(0, 6);
}
export function reading(k, l) {
  if (!k || l === 'th') return '';
  const e = D[l] && D[l][k]; if (!e) return '';
  if (l === 'en') return e[0] ? `/${e[0]}/` : '';
  return e[0] === k ? '' : e[0];
}
// คำอ่านทั้งประโยค: พินอิน / ฮิรางานะ
export function readLine(text, l) {
  if (l !== 'zh' && l !== 'ja') return '';
  return segment(text, l).map((s, i0, arr) => {
    if (!s.k) return s.t;
    if (l === 'zh') return ' ' + D.zh[s.k][0];
    if (!/[\u3400-\u9FFF]/.test(s.t) || !D.ja[s.k]) return s.t;
    if (s.k === '来る') return s.t.replace('来', /^来(る|れば|られ)/.test(s.t) ? 'く' : /^来な|^来い/.test(s.t) ? 'こ' : 'き');
    if (s.k === '何') return /^(です|で|の|に)/.test(arr[i0 + 1]?.t || '') ? 'なん' : 'なに';
    if (s.k === '他') return 'ほか';
    // เก็บส่วนที่ผัน: 食べます -> たべます
    const rd = D.ja[s.k][0], base = [s.k, ...(D.ja[s.k][5] || [])].find(x => x[0] === s.t[0]) || '';
    if (!base || base === s.t) return rd;
    let i = 0; while (i < s.t.length && i < base.length && s.t[i] === base[i]) i++;
    const tail = base.slice(i);
    return rd.endsWith(tail) ? rd.slice(0, rd.length - tail.length) + s.t.slice(i) : rd;
  }).join('').replace(l === 'zh' ? /\s*([。？！，、?!,.])\s*/g : /$^/g, (m, c) => ({ '。': '. ', '？': '? ', '！': '! ', '，': ', ', '、': ', ' })[c] || c + ' ').trim();
}

// ---- ประโยคจำเป็น ----  [หมวด, ไทย, อังกฤษ, จีน, ญี่ปุ่น, คานะ, พินอิน]
export const COL = { th: 1, en: 2, zh: 3, ja: 4 };
export const phraseReading = (p, l) => l === 'zh' ? p[6] : l === 'ja' ? p[5] : '';
const norm = s => s.toLowerCase().replace(/[\s.,!?。、？！，'’"ๆ]/g, '').replace(/(ครับ|ค่ะ|คะ|นะคะ|นะ)$/, '');
const grams = s => { const g = new Set(); for (let i = 0; i < s.length - 1; i++) g.add(s.slice(i, i + 2)); return g; };
export function matchPhrases(t, l) {
  const q = norm(t), gq = grams(q); if (q.length < 2) return [];
  return D.phrases.map(p => {
    const x = norm(p[COL[l]]); if (x === q) return [1, p];
    const g = grams(x); let c = 0; for (const y of gq) if (g.has(y)) c++;
    return [Math.min(.99, 2 * c / (g.size + gq.size || 1)), p];
  }).filter(x => x[0] > .5).sort((a, b) => b[0] - a[0]).slice(0, 4);
}
const SKIP = /\b(sex|fuck|shit|bitch|rape|suicide|kill|murder|damn|bastard|naked|penis|whore|stupid|idiot)/i;
const jk = new Map();
const jaKeys = p => { if (!jk.has(p)) jk.set(p, new Set(segment(p[4], 'ja').map(s => s.k))); return jk.get(p); };
export function examples(k, l, forms = [k]) {
  const re = l === 'en' ? new RegExp(`\\b(${forms.map(f => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'i') : null;
  const hit = s => re ? re.test(s) : forms.some(f => s.includes(f));
  const own = D.phrases.filter(p => hit(p[COL[l]]) || (l === 'ja' && jaKeys(p).has(k)));
  const big = (l === 'zh' || l === 'en') && D.ex ? D.ex.filter(x => hit(l === 'zh' ? x[0] : x[1]) && !SKIP.test(x[1])) : [];
  if (l === 'en') big.sort((a, b) => a[1].length - b[1].length);
  return { own, big };
}
