import { pattern, EXTRA, POST, PRE } from './pattern.js';
import { WORDS, KEYS, saying as say0 } from './words.js';
import { levels, KEYS as LKEYS } from './levels.js';
export const saying = (t, to) => levels(t, to)?.main || say0(t, to);
import { sound, nearest, dist, fixEdges, EDGE } from './typo.js';
import { thaiPinyin, thaiKana, thaiHangul, thaiIPA } from './thairead.js';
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
  .then(j => { for (const [k, v] of Object.entries(PATCH[n] || {})) if (j[k]) j[k][1] = v; D[n] = j; if (n === 'th') addExtra(); return j; }).catch(e => { delete loading[n]; throw e; }));
export const need = (...n) => Promise.all(n.map(load));
export const data = D;
const FILES = { th: ['th'], zh: ['zh', 'zhs'], ja: ['ja', 'jas'], en: ['en', 'enl'], ko: ['ko', 'kol', 'thko', 'erko'] };
export const needFor = async (a, b) => { await need('phrases', 'th', ...FILES[a], ...(FILES[b] || []), ...(a !== 'th' && b !== 'th' ? ['er'] : [])); mergeKo(); };
export const needAll = () => need('phrases', 'th', ...Object.values(FILES).flat()).then(mergeKo);
let merged = false;
function mergeKo() { if (merged || !D.thko || !D.th) return; merged = true; for (const [k, v] of Object.entries(D.thko)) { if (!has(D.th, k)) D.th[k] = [60000, {}]; D.th[k][1].ko = v; } addExtra(); }
function addExtra() { if (!D.th) return; for (const [k, v] of Object.entries({ ...WORDS, 'กินข้าว': { en: 'to eat a meal', zh: '吃饭', ja: 'ご飯を食べる', ko: '밥을 먹다' }, ...EXTRA })) { const o = (D.th[k] ||= [9000, {}])[1]; for (const [l, w] of Object.entries(v)) { const c = l === 'en' ? w.replace(/^(the|an?) /, '') : w; o[l] = [c, ...(o[l] || []).filter(x => x !== c)].slice(0, 6); } } }
// แปลประโยคไทยรูปแบบที่ใช้บ่อย ไม่ต้องใช้เน็ต
const offline1 = (t, b) => saying(t, b) || pattern(t, b, (x, l) => { const w = has(D.th, x) && D.th[x][1][l]?.[0], k = w && findKey(w, l); return k && D[l][k][1][0]?.[0] === 'noun' ? w : undefined; }); // เติมเฉพาะคำนาม
// แนะนำตัว: ชื่อคนต้องถอดเสียง ห้ามแปลความหมาย (我叫你丹 = ฉันชื่อ Nidan ไม่ใช่ แดน) -> { th: คำแปลส่วนชื่อ, rest: ที่เหลือ }
const HI = { zh: '你好|您好|大家好|嗨|哈喽', ja: 'こんにちは|はじめまして|初めまして|どうも', ko: '안녕하세요|안녕하십니까|안녕', en: 'hello|hi there|hi|hey' };
const INTRO = {
  zh: [/^(?:我叫做|我叫|我的名字叫做|我的名字叫|我的名字是|我名叫|我名字叫)([\u3400-\u9FFF·]{1,4}?|[A-Za-z][A-Za-z ·]*?)(?=很高兴|认识|见到|你呢|您呢|你叫|您贵|请问|来自|我|今年|是|[，,。.!！\s]|$)/],
  ja: [/^(?:私の名前は|わたしの名前は|僕の名前は|名前は)(.{1,12}?)(?:です|といいます|と言います|と申します)/, /^(?:私は|わたしは|僕は)?(.{1,12}?)(?:といいます|と言います|と申します)/, /^(?:私は|わたしは|僕は)([ァ-ヶー・]{2,12})です/],
  ko: [/^(?:제|내) ?이름은 ?([가-힣A-Za-z ]{1,12}?)(?:이에요|예요|이예요|입니다|이라고 ?해요|라고 ?해요|이라고 ?합니다|라고 ?합니다|이야|야)/, /^(?:저는|나는) ?([가-힣A-Za-z ]{1,12}?)(?:이라고|라고) ?(?:해요|합니다|해)/],
  en: [/^(?:my name is|my name's|you can call me|call me) ([A-Za-z'’-]+(?: [A-Z][A-Za-z'’-]*){0,2})/i],
};
export function intro(text, l) {
  let t = text.trim(), hi = ''; if (!INTRO[l]) return null;
  const h = t.match(new RegExp(`^(${HI[l]})(?:です)?[\\s,，、。.!！]*`, 'i')); if (h && h[0].length < t.length) { hi = /はじめ|初め/.test(h[1]) ? 'ยินดีที่ได้รู้จัก ' : 'สวัสดี '; t = t.slice(h[0].length); }
  const m = INTRO[l].map(r => t.match(r)).find(Boolean); if (!m) return null; const n = m[1].trim(); if (!n || /^(什么|啥|谁|何|なん|なに|뭐|뭐라고|무엇|what|who)/i.test(n)) return null;
  // หน้าตาคล้ายแต่ไม่ใช่ชื่อ: 我叫了出租车, 我叫外卖, 我叫你起床, これは何と…
  if (l === 'zh' && (/^[了过着他她它们车人]/.test(n) || (n.length > 1 && has(D.zh, n)) || (n[0] === '你' && (n.length > 2 && has(D.zh, n.slice(1)) || /^你[来去走吃看等说做们别不快]/.test(n))))) return null;
  if (l === 'ja' && /[はがをに、]|^[これそあ]れ|^何/.test(n)) return null;
  let show = n; if (!/^[A-Za-z]/.test(n)) { const r = thai(n, l), py = l === 'zh' ? readLine(n, 'zh').normalize('NFD').replace(/[\u0300-\u036f\s'’]/g, '') : ''; show = py ? `${py[0].toUpperCase() + py.slice(1)} (${r.replace(/ /g, '')})` : r.replace(/ /g, ''); }
  return { th: `${hi}ฉันชื่อ ${show}`, rest: t.slice(m[0].length).replace(/^[\s,，、。.!！]+/, '') };
}
export function offline(t, a, b) {
  if (a !== 'th') { const i = b === 'th' && intro(t, a); if (!i) return null; if (!i.rest) return i.th; const p = matchPhrases(i.rest, a)[0]; return p?.[0] === 1 ? `${i.th} ${p[1][1]}` : null; }
  // "สวัสดี + ประโยค" / "ขอโทษ + ประโยค": แปลแยกแล้วต่อกัน
  const m = t.trim().match(/^(สวัสดี(?:ตอนเช้า|ตอนบ่าย|ตอนเย็น)?|ขอโทษ|อรุณสวัสดิ์)(?:ครับ|คับ|ค่ะ|คะ|จ้า|นะครับ|นะคะ)?[\s,]*(.+)$/);
  const one = x => { const p = matchPhrases(x, 'th')[0]; return p?.[0] === 1 ? p[1][COL[b]] : offline1(x, b); };
  if (m) { const rest = one(m[2]), h = D.phrases.find(p => p[1] === (m[1] === 'ขอโทษ' ? 'ขอโทษนะคะ รบกวนหน่อย' : m[1])); if (rest && h) return h[COL[b]] + (b === 'zh' || b === 'ja' ? '' : ' ') + rest; }
  return offline1(SAME.slice(0, 1).reduce((x, [p, q]) => x.replace(p, q), t), b);
}
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

export function detect(t, hint) {
  if (/[\u0E00-\u0E7F]/.test(t)) return 'th';
  if (/[\uAC00-\uD7A3]/.test(t)) return 'ko';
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
// ---- เกาหลี: คำช่วยและคำลงท้าย ----
const KG = new Map([['은', '(ชี้หัวเรื่อง)'], ['는', '(ชี้หัวเรื่อง)'], ['이', '(ชี้ประธาน)'], ['가', '(ชี้ประธาน)'], ['을', '(ชี้กรรม)'], ['를', '(ชี้กรรม)'], ['에', 'ที่, ถึง'], ['에서', 'ที่, จาก'], ['에게', 'แก่, ถึง'], ['한테', 'แก่, ถึง'], ['로', 'ไปทาง, ด้วย'], ['으로', 'ไปทาง, ด้วย'], ['와', 'และ, กับ'], ['과', 'และ, กับ'], ['도', 'ก็, ด้วย'], ['만', 'แค่'], ['의', 'ของ'], ['부터', 'ตั้งแต่'], ['까지', 'จนถึง'], ['들', 'พวก, หลาย'], ['보다', 'กว่า'], ['라고', 'ว่า'], ['이에요', 'เป็น, คือ'], ['예요', 'เป็น, คือ'], ['입니다', 'เป็น, คือ'], ['입니까', 'เป็น...ไหม']]);
function findKo(w) { if (has(D.ko, w)) return w; const b = has(D.kol, w) ? D.kol[w] : null; if (b) return b; if (w.length > 2 && w.endsWith('요')) return has(D.kol, w.slice(0, -1)) ? D.kol[w.slice(0, -1)] : null; return null; }

export function findKey(w, l) {
  if (l === 'ko') return findKo(w);
  if (l === 'ja') return findJa(w);
  if (l === 'zh') return has(D.zh, w) ? w : has(D.zhs, w) ? D.zhs[w] : null;
  if (l === 'th') return has(D.th, w) ? w : null;
  const x = w.toLowerCase().replace(/’/g, "'");
  if (x.includes("'") && has(EN_G, x)) return x;
  if (has(D.en, x)) return x; if (has(D.enl, x)) return D.enl[x]; if (has(D.en, w)) return w;
  return null;
}
const rankOf = (k, l) => l === 'th' ? D.th[k][0] : l === 'en' ? D.en[k][2] : D[l][k][3];

// ตัดคำแบบเลือกเส้นทางที่ "คำที่ใช้บ่อย + คำยาว" รวมแล้วคุ้มที่สุด
export function segment(text, l, to) {
  if (l === 'en') return segEn(text);
  const out = [];
  const re = l === 'th' ? /[\u0E00-\u0E7F]+/g : l === 'ko' ? /[\uAC00-\uD7A3]+/g : /[\u3005\u3040-\u30FF\u3400-\u9FFF]+/g;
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
      if (l === 'ko' && i && KG.has(w)) { put(j, 6.5 - w.length, w); continue; }
      const k = findKey(w, l); if (!k) continue;
      let c = 3 + Math.log(rankOf(k, l) + 20);
      if (l === 'th' && to && !D.th[k][1][to]) c += 7; // คำที่ไม่มีคำแปลในภาษาปลายทาง
      if (l === 'ko' && w.length === 1 && n > 1) c += 5;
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
const EN_G = { the: '(เจาะจงคำนาม)', a: 'หนึ่ง', an: 'หนึ่ง', "it's": 'มันคือ', "i'm": 'ฉันคือ', "you're": 'คุณคือ', "he's": 'เขาคือ', "she's": 'เธอคือ', "we're": 'เราคือ', "they're": 'พวกเขาคือ', "that's": 'นั่นคือ', "what's": 'อะไรคือ', "there's": 'มี', "let's": '...กันเถอะ', "don't": 'ไม่, อย่า', "doesn't": 'ไม่', "didn't": 'ไม่ได้', "can't": 'ไม่สามารถ', "won't": 'จะไม่', "isn't": 'ไม่ใช่', "aren't": 'ไม่ใช่', "i'll": 'ฉันจะ', "i've": 'ฉันได้', "i'd": 'ฉันอยาก' };
const splitG = g => g.replace(/\([^)]*\)|\[[^\]]*\]/g, '').split(/[,;]/).map(x => x.trim()).filter(Boolean);
const enKeys = k => splitG(k || '').map(x => x.toLowerCase().replace(/^(to|a|an|the) /, ''));
const uniq = a => [...new Set(a)];
// คำแปลของคำหนึ่งคำ (k = รูปพจนานุกรม) เป็นภาษา b
export function gloss(k, a, b, surface) {
  if (!k) return [];
  if (a === 'en' && has(EN_G, k)) { if (b === 'th') return [EN_G[k]]; if (!has(D.en, k)) return []; }
  if (a === 'ko' && KG.has(surface) && surface === k && surface.length < 4) return b === 'th' ? [KG.get(k)] : [];
  if (a === 'ja' && GRAM.has(surface || k)) return b === 'th' ? [GRAM.get(surface || k)] : [];
  if (a === 'th') return D.th[k][1][b] || [];
  const e = D[a][k]; if (!e) return [];
  if (b === 'th') return uniq(e[1].flatMap(s => splitG(s[1])));
  const eng = a === 'en' ? [k.toLowerCase()] : enKeys(e[2]);
  if (b === 'en') return eng;
  const r = eng.flatMap(x => (b === 'ko' ? D.erko && has(D.erko, x) && D.erko[x] : D.er && has(D.er, x) && D.er[x][b]) || []);
  if (r.length) return uniq(r).slice(0, 6);
  return uniq(e[1].flatMap(s => splitG(s[1])).flatMap(x => (has(D.th, x) && D.th[x][1][b]) || [])).slice(0, 6);
}
export function reading(k, l) {
  if (!k || l === 'th' || l === 'ko') return '';
  const e = D[l] && D[l][k]; if (!e) return '';
  if (l === 'en') return e[0] ? `/${e[0]}/` : '';
  return e[0] === k ? '' : e[0];
}
// คำอ่านทั้งประโยค: พินอิน / ฮิรางานะ
const readLine2 = (s, text) => { const a = segment(text, 'ja'), i = a.findIndex(x => x.t === s.t); return readSeg(a[i], 'ja', i, a); };
export function readLine(text, l) {
  if (l !== 'zh' && l !== 'ja') return '';
  return segment(text, l).map((s, i, arr) => readSeg(s, l, i, arr)).join('').replace(l === 'zh' ? /\s*([。？！，、?!,.])\s*/g : /$^/g, (m, c) => ({ '。': '. ', '？': '? ', '！': '! ', '，': ', ', '、': ', ' })[c] || c + ' ').trim();
}
function readSeg(s, l, i0, arr) {
  if (!s.k) return l === 'zh' && /^[A-Za-z]/.test(s.t) ? ' ' + s.t : s.t;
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
}

// ---- คำอ่านไทย ----
// p = แถวประโยคจำเป็น (มีคำอ่านที่ตรวจแล้ว)
export function thai(text, l, p) {
  return thaiRaw(text, l, p).replace(/[。！？.!?]+/g, ' ').replace(/[，、,]/g, ' ').replace(/\s+/g, ' ').trim();
}
function thaiRaw(text, l, p) {
  try {
    if (l === 'zh') return p?.[6] ? thaiPinyin(p[6]) : text.split(/([A-Za-z][A-Za-z'’ .-]*[A-Za-z]|[A-Za-z])/).map((x, i) => i % 2 ? x.split(' ').map(w => (D.en && D.enl && enThai(w)) || w).join(' ') : thaiPinyin(readLine(x, 'zh'))).join(' ');
    if (l === 'ko') return thaiHangul(text);
    if (l === 'ja') return thaiKana(p?.[9] || spoken(text)).replace(/\s+/g, ' ').trim();
    if (l === 'en') return segment(text, 'en').map(s => /[A-Za-z]/.test(s.t) ? enThai(s.t) || s.t : s.t).join('');
  } catch (e) { console.error(e); }
  return '';
}
const enThai = t => t.split(' ').map(w => { const x = w.toLowerCase().replace(/’/g, "'"), y = has(D.en, x) ? x : null; if (y && D.en[y][0]) return thaiIPA(D.en[y][0], x); const b = has(D.enl, x) && D.enl[x]; if (b && D.en[b]?.[0]) { const r = thaiIPA(D.en[b][0], b); return x === b + 's' || x === b + 'es' ? r + 'ส์' : x === b + 'ing' ? r + 'อิง' : /ed$/.test(x) ? (/[td]e?$/.test(b) ? r + 'เท็ด' : r + 'ด์') : ''; } return thaiIPA('', x); }).join(' ');
export function spoken(text) { // คานะตามเสียงพูดจริง: は->วะ へ->เอะ を->โอะ
  const K = /[ァ-ヺー]/;
  return segment(text, 'ja').map((s, i, arr) => { const g = GRAM.has(s.t) && !/^(あり|お願い|じゃ)/.test(s.t); const r = s.t === 'は' ? 'わ' : s.t === 'へ' ? 'え' : s.t === 'を' ? 'お' : s.t === 'ではありません' ? 'でわありません' : /^(こんにちは|こんばんは)$/.test(s.t) ? s.t.slice(0, -1) + 'わ' : readLine2(s, text); return (i && !g && s.k && !(K.test(s.t[0]) && K.test(arr[i - 1].t.at(-1))) ? ' ' : '') + r; }).join('');
}
// ---- ประโยคจำเป็น ----  [หมวด, ไทย, อังกฤษ, จีน, ญี่ปุ่น, คานะ, พินอิน]
export const COL = { th: 1, en: 2, zh: 3, ja: 4, ko: 8 };
export const phraseReading = (p, l) => l === 'zh' ? p[6] : l === 'ja' ? p[5] : '';
// คำพูดหลายแบบที่ความหมายเดียวกัน -> แบบเดียวกับที่ใช้ในประโยคจำเป็น เพิ่มคู่ใหม่ตรงนี้ได้
const SAME = [[/ชื่อว่า/g, 'ชื่อ'], [/เท่าไหร่|เท่าไร่/g, 'เท่าไร'], [/อยู่(?:ตรงไหน|แถวไหน|ไหน)/g, 'อยู่ที่ไหน'], [/มั้ย|มั๊ย|ไม๊|หรือเปล่า|รึเปล่า|ป่าว(?=$)/g, 'ไหม'], [/^(?:ผม|หนู|ดิฉัน|เรา)/, 'ฉัน'], [/ห้องสุขา|สุขา/g, 'ห้องน้ำ'], [/อังกิด/g, 'อังกฤษ'], [/โรงบาล/g, 'โรงพยาบาล'], [/หนังสือเดินทาง/g, 'พาสปอร์ต'], [/เก็บตังค์|เก็บเงิน|คิดเงิน|คิดตังค์/g, 'เช็คบิล'], [/ใช้เวลาเท่าไร|นานแค่ไหน/g, 'ใช้เวลานานเท่าไร'], [/ขอบคุณ(?=$)/g, 'ขอบคุณมาก']];
const norm0 = s => (/[ก-๙]/.test(s) ? SAME.reduce((t, [a, b]) => t.replace(a, b), s.trim().replace(/\s+/g, '').replace(/(ครับ|คับ|ค่ะ|คะ|นะคะ|นะครับ|จ้า)+[?.!]*$/, '')) : s).toLowerCase().replace(/[\s.,!?。、？！，'’"ๆ]/g, '').replace(/(ครับ|ค่ะ|คะ|นะคะ|นะ)$/, '');
const SAME_EN = [[/^(?:its|itis)?(?:a|my)?pleasure(?:to|to finally)?meet(?:ing)?you$/, 'itsapleasuretomeetyou'], [/^(?:its|itis|itwas)?(?:so|very)?(?:nice|good|great|lovely)(?:to|tofinally)?meet(?:ing)?you(?:too)?$/, 'nicetomeetyou'], [/^howareyou(?:today|doing|doingtoday)$/, 'howareyou'], [/^(?:hi|hey|hellothere)$/, 'hello'], [/^thank(?:s|you)(?:verymuch|somuch|alot)?$/, 'thankyouverymuch'], [/^wheres?(?:is)?the(?:toilet|bathroom|restroom)$/, 'whereisthetoilet']];
const norm = s => { const t = norm0(s); return /^[a-z]/.test(t) ? SAME_EN.reduce((x, [a, b]) => x.replace(a, b), t) : t; };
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
const keysOf = (p, l) => { const id = l + p[1]; if (!jk.has(id)) jk.set(id, new Set(segment(p[COL[l]], l).map(s => s.k))); return jk.get(id); };
export function examples(k, l, forms = [k]) {
  const re = l === 'en' ? new RegExp(`\\b(${forms.map(f => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'i') : null;
  const hit = s => re ? re.test(s) : forms.some(f => s.includes(f));
  const own = D.phrases.filter(p => hit(p[COL[l]]) || ((l === 'ja' || l === 'ko') && keysOf(p, l).has(k)));
  const big = (l === 'zh' || l === 'en') && D.ex ? D.ex.filter(x => hit(l === 'zh' ? x[0] : x[1]) && !SKIP.test(x[1])) : [];
  if (l === 'en') big.sort((a, b) => a[1].length - b[1].length);
  return { own, big };
}

// ---- แก้คำพิมพ์ผิด ---- คืนข้อความที่แก้แล้ว (หรือข้อความเดิมถ้าไม่มั่นใจ)
let foods, common, enWords, phr;
const known = x => !!EXTRA[x] || (x.startsWith('ร้าน') && !!EXTRA[x.slice(4)]);
export function correct(text, l) {
  if (l === 'en') return correctEn(text);
  if (l !== 'th') return text;
  foods ||= Object.keys(EXTRA).map(k => [k, sound(k)]);
  let t = text.trim().replace(/\s+/g, ' '), c; do { c = t; t = t.replace(POST, ''); } while (c !== t && t); if (!t) return text;
  const orig = t;
  // ทั้งประโยคใกล้กับประโยคจำเป็น (ประโยคแพ้/ปฏิเสธ ต้องเสียงตรงกันเท่านั้น ห้ามเดา)
  phr ||= [...D.phrases.map(p => [p[1], sound(norm(p[1]))]), ...[...new Set([...KEYS, ...LKEYS])].map(k => [k, sound(k)])];
  const no = /แพ|ไม่|ห้าม|อย่า/.test(t), hit = nearest(norm(text), phr, no) || nearest(norm(t), phr, no); if (hit) return hit;
  t = fixEdges(t.replace(/ /g, ''));
  const pre = t.match(PRE)?.[0] || '', body = t.slice(pre.length);
  const strict = /^(แพ้|ไม่)/.test(body);
  const obj = x => known(x) || (x.startsWith('ร้าน') && x.length > 6 ? (y => y && 'ร้าน' + y)(nearest(x.slice(4), foods, strict)) : nearest(x, foods, strict));
  for (const h of EDGE.HEAD) if (body.startsWith(h) && body.length > h.length + 2) { const x = body.slice(h.length), tail = EDGE.TAIL.find(e => x.endsWith(e) && x.length > e.length + 2) || '', y = obj(tail ? x.slice(0, -tail.length) : x); if (typeof y === 'string') return pre + h + y + tail; }
  for (const e of EDGE.TAIL) if (body.endsWith(e) && body.length > e.length + 2) { const y = obj(body.slice(0, -e.length)); if (typeof y === 'string') return pre + y + e; }
  if (/^แพ้/.test(body)) return text; // แพ้อะไรไม่แน่ใจ: ไม่เดาเด็ดขาด
  // คำทั่วไป: รวมช่วงที่ไม่รู้จักกับคำข้างๆ แล้วหาคำที่เสียงตรงกัน
  if (!common) { common = new Map(); for (const [k, v] of Object.entries(D.th)) { if (k.length < 3 || v[0] > 40000 && !EXTRA[k]) continue; const q = sound(k), o = common.get(q); if (!o || D.th[o][0] > v[0]) common.set(q, k); } }
  let seg = segment(t, 'th');
  for (let round = 0; round < 3; round++) {
    const bad = seg.findIndex(s => !s.k && /[ก-๙]/.test(s.t)); if (bad < 0) break; let done = false;
    const spans = []; for (let n = 1; n <= 5; n++) for (let i = Math.max(0, bad - n + 1); i <= bad && i + n <= seg.length; i++) { const w = seg.slice(i, i + n).map(s => s.t).join(''); if (w.length >= 3 && w.length <= 26) spans.push([i, n, w]); }
    // เสียงตรงกันก่อน (ช่วงยาวก่อน) แล้วค่อยเดาแบบผิดตัวอักษร (ช่วงสั้นก่อน จะได้ไม่กินคำข้างๆ)
    const use = (list, f) => { for (const [i, n, w] of list) { const y = f(w); if (y && y !== w) { seg.splice(i, n, { t: y, k: y }); return (done = true); } } return false; };
    use([...spans].reverse(), w => common.get(sound(w))) || strict || use(spans, w => w.length >= 6 ? nearest(w, foods) : null);
    if (!done) break;
  }
  t = seg.map(s => s.t).join('');
  return t === orig.replace(/ /g, '') ? text : t;
}
function correctEn(text) {
  enWords ||= Object.entries(D.en).filter(([k, v]) => v[2] < 12000 && /^[a-z]{3,}$/.test(k)).map(([k, v]) => [k, v[2]]);
  return text.replace(/[A-Za-z']+/g, w => {
    const x = w.toLowerCase(); if (x.length < 4 || x.includes("'") || findKey(w, 'en') || /^[A-Z]/.test(w) && !text.startsWith(w)) return w;
    let best = null, bs = 1e9; for (const [k, rk] of enWords) { if (Math.abs(k.length - x.length) > 1) continue; const d = dist(x, k, 1); if (d > 1) continue; const q = rk + (k[0] === x[0] ? 0 : 6000) - (k.startsWith(x) ? 5000 : 0); if (q < bs) { bs = q; best = k; } }
    return best ? (/^[A-Z]/.test(w) ? best[0].toUpperCase() + best.slice(1) : best) : w;
  });
}
