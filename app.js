import { dist } from './typo.js';
import { strokes, FILES as STROKES } from './strokes.js';
import { levels, softer, LEVEL } from './levels.js';
import { talk } from './talk.js';
import { cards, money, review, due, prices, rateNote, freshRate } from './mine.js';
import * as N from './nlp.js';
import { place, open as openInstall } from './install.js';
const $ = s => document.querySelector(s);
const LANG = { th: 'ไทย', zh: 'จีน', ja: 'ญี่ปุ่น', en: 'อังกฤษ', ko: 'เกาหลี' };
const VOICE = { th: 'th-TH', zh: 'zh-CN', ja: 'ja-JP', en: 'en-US', ko: 'ko-KR' };
const POS = { noun: 'นาม', verb: 'กริยา', adjective: 'คุณศัพท์', adverb: 'กริยาวิเศษณ์', interjection: 'อุทาน', pronoun: 'สรรพนาม', numeral: 'ตัวเลข', preposition: 'บุพบท', conjunction: 'สันธาน', particle: 'คำช่วย', phrase: 'วลี', proverb: 'สำนวน' };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('ln-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('ln-' + k, JSON.stringify(v)); } catch {} } };
let from = store.get('from', 'th'), to = store.get('to', 'ja'), saved = store.get('saved', []), cat = 'ทั้งหมด', seq = 0;

function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k === 'lang' ? e.setAttribute('lang', v) : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : (e[k] = v);
  e.append(...kids.flat().filter(Boolean)); return e;
}
const opts = s => Object.entries(LANG).forEach(([k, v]) => s.append(el('option', { value: k, textContent: v })));
[$('#from'), $('#to'), $('#phl')].forEach(opts);
$('#phl').querySelector('[value=th]').remove();
$('#phl').value = to === 'th' ? 'ja' : to;

function say(t, l) {
  if (l === 'th') t = t.replace(/[A-Z][a-z]+ \(([ก-๙]+)\)/g, '$1'); // ชื่อคน: อ่านเฉพาะคำอ่านไทย
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = VOICE[l]; u.rate = .85;
  const v = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-') === VOICE[l]); if (v) u.voice = v;
  speechSynthesis.speak(u);
}
async function copy(t, b) { try { await navigator.clipboard.writeText(t); b.textContent = 'คัดลอกแล้ว'; } catch { b.textContent = 'คัดลอกไม่ได้'; } }
function show(dlg, ...kids) { dlg.replaceChildren(...kids.flat(2).filter(Boolean)); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d && d.id !== 'big') d.close(); }));
function enlarge(t, l, m) { show($('#big'), el('button', { textContent: 'ปิด', onclick: () => $('#big').close() }), el('div', { className: 't', lang: l, textContent: t }), m && el('div', { className: 'm', textContent: m })); }
const same = (a, b) => a.t === b.t && a.l === b.l;
function star(it) {
  const b = el('button'), on = () => saved.some(x => same(x, it)), draw = () => (b.textContent = on() ? 'เลิกบันทึก' : 'บันทึก'); draw();
  b.onclick = () => { saved = on() ? saved.filter(x => !same(x, it)) : [it, ...saved]; store.set('saved', saved); draw(); renderSaved(); };
  return b;
}
// คำอ่านไทย (เปิด/ปิดได้ในหน้าข้อมูลแอป)
let showTh = store.get('thread', true);
const tha = (t, l, p, main) => { const r = showTh && l !== 'th' && t ? N.thai(t, l, p) : ''; return r && el('span', { className: 'tha' + (main ? ' big' : ''), textContent: main ? `อ่านว่า ${r}` : r }); };
function resultCard(t, l, rd, label, src, p) {
  if (rd && rd.replace(/[。！？]/g, '') === t.replace(/[。！？]/g, '')) rd = '';
  return el('div', { className: 'sign' }, el('div', { className: 'in' },
    el('p', { className: 'src' }, el('span', { className: 'lg lg-' + l, textContent: LANG[l] }), label.replace(LANG[l], '').replace(' · ', ' ')), el('p', { className: 'res', lang: l, textContent: t }),
    rd && el('p', { className: 'rd', textContent: rd }), tha(t, l, p, 1),
    el('div', { className: 'tools' },
      el('button', { textContent: 'ฟังเสียง', onclick: () => say(t, l) }),
      el('button', { textContent: 'โชว์ตัวใหญ่', onclick: () => enlarge(t, l, src) }),
      (l === 'zh' || l === 'ja') && el('button', { textContent: 'วิธีเขียน', onclick: () => show($('#word'), closer(), el('p', { className: 'wr', lang: l, textContent: t }), strokes(t, l) || el('p', { className: 'note', textContent: 'ประโยคนี้ไม่มีตัวที่ต้องดูลำดับขีด' })) }),
      el('button', { textContent: 'คัดลอก', onclick: e => copy(t, e.target) }),
      star({ t, l, r: [rd, l !== 'th' && N.thai(t, l, p)].filter(Boolean).join(' · '), m: src }))));
}
const ready = l => l === 'zh' || l === 'ko' || !!N.data[l];
const phraseRow = (p, l, src = 'th') => el('button', { className: 'row', onclick: () => phraseSheet(p, l) },
  el('span', { className: 'f', lang: l, textContent: p[N.COL[l]] }), l !== 'th' && el('span', { className: 'r', textContent: N.phraseReading(p, l) }), tha(p[N.COL[l]], l, p), el('span', { className: 'm', textContent: p[N.COL[src]] }));
function phraseSheet(p, l) {
  show($('#word'), closer(), resultCard(p[N.COL[l]], l, N.phraseReading(p, l), LANG[l], p[1], p),
    el('h2', { textContent: 'ภาษาอื่น' }), el('div', {}, ['th', 'en', 'zh', 'ja', 'ko'].filter(x => x !== l).map(x => el('button', { className: 'row', onclick: () => phraseSheet(p, x) },
      el('span', { className: 'f', lang: x, textContent: p[N.COL[x]] }), el('span', { className: 'r', textContent: N.phraseReading(p, x) }), ready(x) && tha(p[N.COL[x]], x, p)))),
    l !== 'th' && wordsBlock(p[N.COL[l]], l, 'th'));
}
const closer = back => el('div', { className: 'x-row' }, back ? el('button', { textContent: '‹ ย้อนกลับ', onclick: back }) : el('span'), el('button', { textContent: 'ปิด', onclick: () => $('#word').close() }));

// ระดับความสุภาพ: แบบเดียวกันสำหรับคนละกลุ่ม แตะเพื่อเปิดดูใหญ่ๆ และฟังเสียง
const levelBox = (lv, l, src) => el('section', { className: 'lvl' }, el('h2', { textContent: 'เลือกตามคนที่คุยด้วย' }), lv.tip && el('p', { className: 'note', textContent: lv.tip }),
  el('div', {}, lv.rows.map(([i, t]) => { const rd = N.readLine(t, l); return el('div', { className: 'lv lv' + i }, el('p', { className: 'k' }, el('b', { textContent: LEVEL[i][0] }), ' ' + LEVEL[i][1]), sayBtn(t, l),
    el('button', { className: 'row', onclick: () => enlarge(t, l, src) }, el('span', { className: 'f', lang: l, textContent: t }), rd && rd !== t && el('span', { className: 'r', textContent: rd }), tha(t, l))); })));
const softBox = (k, l) => { const s = softer(k, l); return s && el('div', { className: 'soft' }, el('p', { textContent: s.note }), s.say && el('button', { className: 'row', onclick: () => show($('#word'), closer(), resultCard(s.say, l, N.readLine(s.say, l), LANG[l], '')) }, el('span', { className: 'f', lang: l, textContent: s.say }), tha(s.say, l))); };

function wordsBlock(text, a, b) {
  const segs = N.segment(text, a, b).filter(s => /\p{L}/u.test(s.t) && !/^(ครับ|ค่ะ|คะ|จ้า|จ้ะ)$/.test(s.t));
  return el('div', {}, el('h2', { textContent: 'แตะคำเพื่อดูความหมายและตัวอย่าง' }), el('div', { className: 'words' }, segs.map(s => {
    const g = N.gloss(s.k, a, b, s.t).slice(0, 1).join(''), rd = N.readLine(s.t, a);
    return el('button', { className: 'w' + (s.k ? '' : ' x'), disabled: !s.k, onclick: () => word(s.k, a, s.t) },
      el('b', { lang: a, textContent: s.t }), rd && rd !== s.t && el('small', { className: 'r', textContent: rd }), tha(s.t, a), el('small', { lang: b, textContent: g || (s.k ? 'ดูเพิ่ม' : 'ไม่พบคำนี้') }));
  })));
}

// ---- หน้าคำศัพท์ ----
const ICON = { say: 'M4 9v6h4l5 4V5L8 9H4zm12.5-1.5a6 6 0 0 1 0 9M19 5a9.5 9.5 0 0 1 0 14' };
const sayBtn = (t, l) => { const b = el('button', { className: 'say', ariaLabel: 'ฟังเสียง', onclick: e => { e.stopPropagation(); say(t, l); } }); b.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON.say}"/></svg>`; return b; };
const title = (t, n) => el('h2', {}, t, n && el('span', { className: 'n', textContent: n > 999 ? '999+' : n }));
const trCache = store.get('tr', {});

async function word(k, l, surface = k, back) {
  await N.needFor(l, 'th'); const again = () => word(k, l, surface, back);
  if (l === 'th') { // คำไทย: แสดงคำแปลทั้ง 3 ภาษา
    await N.needAll();
    return show($('#word'), closer(back), el('div', { className: 'sign' }, el('div', { className: 'head' }, el('div', { className: 'h', textContent: k }))),
      ['en', 'zh', 'ja', 'ko'].map(x => (N.data.th[k][1][x] || []).length ? [el('h2', { className: 'lgh' }, el('span', { className: 'lg lg-' + x, textContent: LANG[x] })), el('div', {}, N.data.th[k][1][x].map(w => wordRow(w, x, again)))] : []).flat());
  }
  if (N.data[l][k]) show($('#word'), closer(back), entry(k, l, surface, again));
}

function entry(k, l, surface, again) {
  const e = N.data[l][k], rd = N.reading(k, l), en = l === 'en' ? '' : e[2], m = N.gloss(k, l, 'th').slice(0, 3).join(', ') || en;
  const trad = l === 'zh' && e[4] && e[4] !== k ? e[4] : l === 'ko' ? e[0] : '', facts = [];
  if (l === 'ko' && e[4] === 'p') facts.push('ความหมายไทยแปลต่อจากอังกฤษ อาจคลาดเคลื่อน');
  if (l === 'zh' && e[5]?.length) facts.push(`อ่านได้อีก ${e[5].join(', ')}`);
  if (l === 'zh' && e[6]?.length) facts.push(`ลักษณนาม ${e[6].map(x => x.replace(/^.*\|/, '')).join(', ')}`);
  if (l === 'ja' && e[5]?.length) facts.push(`เขียนได้อีกแบบ ${e[5].join(', ')}`);
  if (surface !== k) facts.push(`ในประโยคเขียนว่า ${surface}`);
  const exBox = el('div', {}, title('ประโยคตัวอย่าง'), el('p', { className: 'note', textContent: 'กำลังหา…' })), chBox = el('div'), cpBox = el('div');
  const chars = l === 'en' ? [] : [...new Set([...k].filter(N.isKanji))];
  const root = el('div', {},
    el('div', { className: 'sign' }, el('div', { className: 'in entry' },
      el('div', { className: 'top' }, el('div', {}, el('span', { className: 'h', lang: l, textContent: k }), trad && el('span', { className: 'trad', lang: 'zh-Hant', textContent: `【${trad}】` })), sayBtn(k, l)),
      rd && el('p', { className: 'rd', textContent: rd }), tha(k, l, null, 1), facts.length && el('p', { className: 'note', lang: l, textContent: facts.join(' · ') }),
      e[1].length ? el('ol', { className: 'mean' }, e[1].map(s => el('li', {}, s[1] + ' ', el('i', { textContent: POS[s[0]] || '' })))) : el('p', { className: 'note', textContent: 'ยังไม่มีความหมายภาษาไทย' }),
      en && el('p', { className: 'note', lang: 'en', textContent: en }),
      el('div', { className: 'tools' }, el('button', { textContent: 'โชว์ตัวใหญ่', onclick: () => enlarge(k, l, m) }), star({ t: k, l, r: rd, m, w: 1 })))),
    softBox(k, l) || softBox(surface, l), strokes(k, l),
    exBox, cpBox, chBox);
  fill(); return root;

  async function fill() {
    await N.need('phrases', 'rad', ...(l === 'ja' || l === 'ko' ? [] : ['ex']), ...(l === 'en' ? ['zh', 'zhs'] : [])).catch(() => {});
    if (chars.length && N.data.rad) {
      chBox.append(title('ส่วนประกอบตัวอักษร'), el('div', {}, chars.map(c => {
        const [r, parts] = N.data.rad[c] || ['', ''], g = N.data[l][c];
        return el('button', { className: 'row ch', disabled: !g || c === k, onclick: () => word(c, l, c, again) }, el('b', { lang: l, textContent: c }),
          el('span', {}, el('span', { className: 'm', textContent: (g && N.gloss(c, l, 'th').slice(0, 3).join(', ')) || g?.[2] || '' }), r && el('span', { className: 'r', lang: l, textContent: `หมวดนำ ${r}` + ([...parts].length > 1 ? `  ·  ${[...parts].join(' + ')}` : '') })));
      })));
    }
    const cps = N.compounds(k, l); let ci = 0;
    if (cps.length) { const list = el('div'), more = el('button', { className: 'btn', textContent: 'ดูคำเพิ่ม', onclick: addC });
      function addC() { list.append(...cps.slice(ci, ci += 8).map(w => compRow(w, k, l, again))); more.hidden = ci >= cps.length; }
      addC(); cpBox.append(title(l === 'en' ? 'วลีที่มีคำนี้' : 'คำประสม', cps.length), list, more); }
    const forms = l === 'en' ? [k, ...Object.keys(N.data.enl).filter(x => N.data.enl[x] === k)] : [...new Set([k, l === 'ja' || l === 'ko' ? surface : k])];
    if (!N.data.phrases) return exBox.replaceChildren(title('ประโยคตัวอย่าง'), el('p', { className: 'note', textContent: 'โหลดประโยคตัวอย่างไม่ได้ ลองต่อเน็ตอีกครั้ง' }));
    const { own, big } = N.examples(k, l, forms), c = N.COL[l];
    const bare = t => t.toLowerCase().replace(/[\s.!?,。！？，]/g, ''), seen = new Set(own.map(p => bare(p[c]))); // กันประโยคซ้ำ
    const all = [...own.map(p => ({ p, f: p[c], r: N.phraseReading(p, l), th: p[1], trad: l === 'zh' ? p[7] : '', alt: l === 'en' ? p[3] : '', altR: p[6] })),
      ...big.filter(x => !seen.has(bare(l === 'zh' ? x[0] : x[1]))).map(x => l === 'zh' ? { f: x[0], en: x[1], trad: x[3] } : { f: x[1], alt: x[0] })];
    let n = 0; const list = el('div'), more = el('button', { className: 'btn', textContent: 'ดูประโยคเพิ่ม', onclick: add });
    function add() { const step = n ? 10 : Math.max(5, Math.min(10, own.length)); list.append(...all.slice(n, n += step).map(x => exRow(x, forms, l))); more.hidden = n >= all.length; }
    add(); exBox.replaceChildren(title('ประโยคตัวอย่าง', all.length), all.length ? list : el('p', { className: 'note', textContent: 'ยังไม่มีประโยคตัวอย่างของคำนี้' }), more);
  }
}
// ประโยคตัวอย่าง: ตัวย่อ [ตัวเต็ม] พินอิน คำแปลไทย
function exRow(x, forms, l) {
  const th = x.th || trCache[x.f], box = el('div', { className: 'th', textContent: th || '' });
  const toTr = () => { $('#word').close(); tab('tr'); setLang(l, 'th'); $('#in').value = x.f; run(); };
  if (!th) box.append(el('button', { className: 'lnk', textContent: 'แปลไทย (ใช้เน็ต)', onclick: async ev => { const b = ev.target; b.textContent = 'กำลังแปล…'; b.disabled = true;
    try { const t = await online(x.f, l, 'th'); trCache[x.f] = t; store.set('tr', trCache); box.textContent = t; } catch { b.textContent = 'แปลไม่ได้ตอนนี้ กดลองใหม่'; b.disabled = false; } } }));
  return el('div', { className: 'ex' }, sayBtn(x.f, l), el('div', {},
    el('button', { className: 'f', lang: l, title: 'แยกคำในประโยคนี้', onclick: toTr }, hi(x.f, forms, l)),
    x.trad && el('div', { className: 'tr2', lang: 'zh-Hant', textContent: `[${x.trad}]` }),
    (l === 'zh' || l === 'ja') && el('div', { className: 'r', textContent: x.r || N.readLine(x.f, l) }), tha(x.f, l, x.p), box,
    x.en && el('div', { className: 'm', lang: 'en', textContent: x.en }),
    x.alt && el('div', { className: 'alt' }, el('div', { lang: 'zh', textContent: x.alt }), N.data.zh && N.data.zhs && el('div', { className: 'r', textContent: x.altR || N.readLine(x.alt, 'zh') }))));
}
function compRow(w, k, l, back) {
  const i = w.indexOf(k), e = N.data[l][w], trad = l === 'zh' && e[4] && e[4] !== w ? `【${e[4]}】` : l === 'ko' && e[0] ? `【${e[0]}】` : '';
  return el('button', { className: 'row', onclick: () => word(w, l, w, back) }, el('span', { className: 'r', textContent: N.reading(w, l) }),
    el('span', { className: 'f', lang: l }, w.slice(0, i), el('mark', { textContent: k }), w.slice(i + k.length), trad && el('span', { className: 'trad', lang: 'zh-Hant', textContent: trad })), tha(w, l),
    el('span', { className: 'm', textContent: N.gloss(w, l, 'th').slice(0, 3).join(', ') }));
}
function hi(s, forms, l) {
  if ((l === 'ja' || l === 'ko') && !s.includes(forms[0])) { const g = N.segment(s, l).find(x => x.k === forms[0]); if (g) forms = [g.t]; }
  const m = s.match(new RegExp(l === 'en' ? `\\b(${forms.map(f => f.replace(/[^\w' -]/g, '.')).join('|')})\\b` : forms[0], 'i'));
  return m ? [s.slice(0, m.index), el('mark', { textContent: m[0] }), s.slice(m.index + m[0].length)] : [s];
}
const wordRow = (w, l, back) => el('button', { className: 'row', onclick: () => { const k = N.findKey(w, l); k ? word(k, l, w, back) : show($('#word'), closer(back), resultCard(w, l, N.readLine(w, l), LANG[l], '')); } }, el('span', { className: 'f', lang: l, textContent: w }), el('span', { className: 'r', textContent: N.reading(N.findKey(w, l) || w, l) }), tha(w, l), l !== 'th' && el('span', { className: 'm', textContent: (N.findKey(w, l) && (N.gloss(N.findKey(w, l), l, 'th').slice(0, 3).join(', ') || N.data[l][w]?.[2])) || '' }));

// ---- แปล ----
function setLang(a, b) { from = a; to = b === a ? (a === 'th' ? 'en' : 'th') : b; $('#from').value = from; $('#to').value = to; store.set('from', from); store.set('to', to); }
let asTyped = ''; // ข้อความที่ผู้ใช้บอกว่าไม่ต้องแก้คำผิด
async function run() {
  let text = $('#in').value.trim(); const out = $('#out'), my = ++seq; clearTimeout(tmNet);
  $('#clr').hidden = !$('#in').value; if (!text) return out.replaceChildren();
  const d = N.detect(text, from); if (d !== from) setLang(d, from === 'th' ? 'th' : to === d ? from : to);
  if (!N.data[from] || !N.data[to]) out.replaceChildren(el('p', { className: 'note', textContent: 'กำลังเปิดพจนานุกรม…' }));
  try { await N.needFor(from, to); } catch { return out.replaceChildren(el('p', { className: 'note', textContent: 'โหลดพจนานุกรมไม่ได้ ต่อเน็ตแล้วกด "เก็บไว้ใช้ออฟไลน์" ก่อนนะ' })); }
  if (my !== seq) return;
  if (/\n/.test(text)) return lines(text, my);
  // ไม่รู้จักทั้งประโยค: ลองแก้คำพิมพ์ผิด แล้วบอกให้รู้ว่าเข้าใจว่าอะไร
  let guess = null; const typed = text;
  if (text !== asTyped && !N.findKey(text, from) && N.matchPhrases(text, from)[0]?.[0] !== 1 && !N.offline(text, from, to)) {
    const c = N.correct(text, from);
    if (c !== text) { guess = el('p', { className: 'guess' }, 'เข้าใจว่า ', el('b', { lang: from, textContent: c }), el('button', { className: 'lnk', textContent: 'ไม่ใช่ แปลตามที่พิมพ์', onclick: () => { asTyped = typed; run(); } })); text = c; }
  }
  const say1 = from === 'th' && N.saying(text, to), kids = [], ph = N.matchPhrases(text, from);
  let key = say1 ? null : N.findKey(text, from); if (key && to !== 'th' && !N.gloss(key, from, to, text).length) key = null; // รู้จักคำแต่ไม่มีคำแปลภาษานี้: แปลแบบประโยคต่อ อย่าขึ้นหน้าว่าง
  if (key && from !== 'th' && to === 'th') { speakBack(N.gloss(key, from, 'th')[0], 'th'); return out.replaceChildren(...[guess, entry(key, from, text, null)].filter(Boolean)); } // ค้นคำเดียว: เปิดหน้าคำศัพท์เต็มเลย
  if (ph[0]?.[0] === 1 && !say1) { const p = ph.shift()[1]; kids.push(resultCard(p[N.COL[to]], to, N.phraseReading(p, to), LANG[to], text, p)); }
  else if (key) {
    const g = N.gloss(key, from, to, text);
    if (g.length) {
      kids.push(resultCard(g[0], to, N.reading(N.findKey(g[0], to), to), LANG[to], text), g[0].length < 7 && strokes(g[0], to) || '');
      if (to !== 'th' && g.length > 1) kids.push(el('h2', { textContent: 'คำแปลอื่น' }), el('div', {}, g.slice(1).map(w => N.findKey(w, to) ? wordRow(N.findKey(w, to), to) : '')));
      else if (g.length > 1) kids.push(el('p', { className: 'note', textContent: 'แปลได้อีก: ' + g.slice(1, 8).join(', ') }));
    }
    if (from !== 'th') kids.push(el('button', { className: 'btn', style: 'margin-top:12px', textContent: 'ดูความหมายเต็มและประโยคตัวอย่าง', onclick: () => word(key, from, text) }));
  }
  const lv = say1 ? levels(text, to) : null;
  const local = !kids.length && !key ? N.offline(text, from, to) : null;
  if (local) kids.push(resultCard(local, to, N.readLine(local, to), `${LANG[to]} · ${lv ? LEVEL[1].join(' · ') : 'แปลในเครื่อง'}`, text));
  if (lv && lv.rows.length > 1) kids.push(levelBox(lv, to, text));
  const sure = kids.length > 0 || !!key;
  if (!key || ph.length && !kids.length) kids.push(wordsBlock(text, from, to));
  if (ph.length) kids.push(el('h2', { textContent: 'ประโยคใกล้เคียงที่เตรียมไว้' }), el('div', {}, ph.map(x => phraseRow(x[1], to, from))));
  if (sure) { const p0 = kids[0]?.querySelector?.('.res'); speakBack(p0?.textContent, to); }
  const cash = prices(text, [from, to]);
  out.replaceChildren(...[guess, cash.length && el('div', { className: 'soft cash' }, cash.map(c => el('p', {}, el('b', { textContent: c.text }))), el('small', { textContent: rateNote() }))].filter(Boolean), el('div', { id: 'full' }), ...kids); out.dataset.t = text;
  // ยังไม่มีคำแปลทั้งประโยค: ใช้เน็ตแปลให้เองหลังหยุดพิมพ์
  if (!sure && auto) { const t = mt[mtKey(text, from, to)]; if (t) full(text, t, from, to); else if (navigator.onLine) { $('#full').replaceChildren(el('p', { className: 'note', textContent: 'กำลังแปลทั้งประโยค…' })); clearTimeout(tmNet); tmNet = setTimeout(() => my === seq && goNet(text), 900); } else full(text, null, from, to, 'offline'); }
}
// หลายบรรทัด (จากรูปหรือวางมา): แสดงคำแปลทีละบรรทัด แตะเพื่อดูทีละคำ
async function lines(text, my) {
  const [a, z] = [from, to], ls = text.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 40), todo = [];
  const rows = ls.map(t => {
    const m = el('span', { className: 'm tr' }), ph = N.matchPhrases(t, a)[0], k = N.findKey(t.replace(/[.!?。！？]+$/, ''), a);
    const hit = ph?.[0] === 1 ? ph[1][N.COL[z]] : (k && N.gloss(k, a, z, t).slice(0, 3).join(', ')) || N.offline(t, a, z) || mt[mtKey(t, a, z)];
    if (hit) m.textContent = hit; else { const near = ph?.[0] > .72 ? ph[1][N.COL[z]] : ''; m.textContent = near ? `ประมาณว่า: ${near}` : 'แตะเพื่อดูทีละคำ'; todo.push([t, m]); }
    return el('button', { className: 'row', onclick: () => { $('#ocr').replaceChildren(); $('#in').value = t; run(); scrollTo(0, 0); } }, el('span', { className: 'f', lang: a, textContent: t }), (a === 'zh' || a === 'ja') && el('span', { className: 'r', textContent: N.readLine(t, a) }), tha(t, a), m, prices(t, [a, z]).map(c => el('span', { className: 'cash1', textContent: c.text })));
  });
  $('#out').replaceChildren(el('h2', { textContent: 'แปลทีละบรรทัด' }), el('div', { id: 'full' }), el('div', { className: 'lines' }, rows));
  if (!auto || !navigator.onLine) return;
  for (const [t, m] of todo.slice(0, 12)) { if (my !== seq) return;
    const old = m.textContent; m.textContent = 'กำลังแปล…';
    try { const x = await online(t, a, z); mt[mtKey(t, a, z)] = x; store.set('mt', mt); m.textContent = x; } catch (e) { m.textContent = old; if (e.message === 'quota') { if (my === seq) $('#full')?.replaceChildren(el('p', { className: 'note', textContent: 'โควตาแปลฟรีของวันนี้เต็มแล้ว แตะแต่ละบรรทัดเพื่อดูทีละคำได้' })); return; } }
  }
}
$('#net').hidden = store.get('auto', true); // แปลเองอยู่แล้ว ไม่ต้องมีปุ่ม
let auto = store.get('auto', true), tmNet; const mt = store.get('mt', {}), mtKey = (t, a, b) => `${a}>${b}:${t}`;
const MT = { th: 'th', zh: 'zh-CN', ja: 'ja', en: 'en', ko: 'ko' };
// คำแปลไทยจากเน็ตบางทีมีตัวโรมันพ่วงท้าย และลงท้าย ครับ/ค่ะ ปนกัน: ตัดออกให้เหมือนกันหมด
const neat = (t, b) => { t = t.trim(); if (b !== 'th') return t; const c = t.replace(/\s+[A-Za-z][\p{Script=Latin}\p{M}'’ .-]*[\u0100-\u024F\u1E00-\u1EFF\u0300-\u036F][\p{Script=Latin}\p{M}'’ .-]*$/u, '').replace(/\s*(?:นะ)?(?:ครับ|คะ|ค่ะ)(?=[.!?]*$)/, '').trim(); return c || t; };
for (const k of Object.keys(mt)) if (k.includes('>th:')) mt[k] = neat(mt[k], 'th');
async function online(text, a, b) { // MyMemory: ฟรี ไม่ต้องใช้คีย์ จำกัด ~500 ไบต์ต่อครั้ง
  const parts = [], enc = new TextEncoder(); let cur = '';
  for (const s of text.split(/(?<=[。！？!?\n])|(?<=\.\s)|(?<=\s)/)) { if (cur && enc.encode(cur + s).length > 450) { parts.push(cur); cur = ''; } cur += s; }
  if (cur) parts.push(cur); const r = [];
  for (const p of parts) {
    const j = await (await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(p)}&langpair=${MT[a]}|${MT[b]}`, { signal: AbortSignal.timeout(12000) })).json();
    if (+j.responseStatus !== 200) throw new Error(/LIMIT|QUOTA|WARNING/i.test(j.responseDetails + j.responseData?.translatedText) ? 'quota' : 'api');
    r.push(j.responseData.translatedText);
  }
  return neat(r.join(b === 'zh' || b === 'ja' ? '' : ' '), b);
}
// แสดงผลแปลทั้งประโยค หรือบอกว่าแปลไม่ได้เพราะอะไร พร้อมทางออก
async function full(text, t, a, z, why) {
  if (t) await N.needFor(z, 'th').catch(() => {});
  const g = `https://translate.google.com/?sl=${MT[a]}&tl=${MT[z]}&op=translate&text=${encodeURIComponent(text)}`;
  const box = t ? resultCard(t, z, N.data[z] ? N.readLine(t, z) : '', `${LANG[z]} · แปลผ่านเน็ต`, text)
    : el('div', {}, el('p', { className: 'note', textContent: why === 'offline' ? 'ประโยคนี้ต้องใช้เน็ตแปล ตอนนี้ดูความหมายทีละคำก่อน หรือคัดลอกไปวางในแอป "แปลภาษา" ของ iPhone' : why === 'quota' ? 'โควตาแปลฟรีของวันนี้เต็มแล้ว ดูทีละคำด้านล่าง หรือ' : 'ตัวแปลออนไลน์ไม่ตอบ ดูทีละคำด้านล่าง หรือ' }), why !== 'offline' && el('a', { className: 'btn link', href: g, target: '_blank', rel: 'noopener', textContent: 'เปิดประโยคนี้ใน Google Translate' }), why !== 'quota' && el('button', { className: 'btn', style: 'margin-left:8px', textContent: 'ลองแปลอีกครั้ง', onclick: () => goNet(text) }));
  if ($('#full') && $('#out').dataset.t === text) { $('#full').replaceChildren(box); if (t) speakBack(t, z); else voice = false; }
}
async function goNet(text) {
  const [a, z] = [from, to], b = $('#net'); b.disabled = true; b.textContent = 'กำลังแปล…';
  try {
    const k = mtKey(text, a, z), t = mt[k] || await withName(text, a, z) || await online(text, a, z);
    if (!mt[k]) { mt[k] = t; const ks = Object.keys(mt); if (ks.length > 300) delete mt[ks[0]]; store.set('mt', mt); }
    await full(text, t, a, z);
  } catch (e) { await full(text, null, a, z, !navigator.onLine ? 'offline' : e.message === 'quota' ? 'quota' : 'api'); }
  b.disabled = false; b.textContent = 'แปลทั้งประโยค';
}
$('#net').onclick = async () => { const text = $('#in').value.trim(); if (!text) return $('#in').focus(); await run(); clearTimeout(tmNet); if (!/\n/.test(text)) await goNet(text); };
let tm; $('#in').addEventListener('input', () => { clearTimeout(tm); $('#clr').hidden = !$('#in').value; if (!hear.hidden && $('#in').value) hear.hidden = true; tm = setTimeout(run, voice ? 1300 : 300); });
$('#clr').onclick = () => { tell(''); voice = false; $('#in').value = ''; $('#ocr').replaceChildren(); run(); $('#in').focus(); };
$('#from').onchange = e => { const o = from; setLang(e.target.value, to === e.target.value ? o : to); run(); };
$('#to').onchange = e => { const o = to; from === e.target.value ? setLang(o, e.target.value) : setLang(from, e.target.value); run(); };
$('#swap').onclick = () => { const t = $('.res')?.textContent; setLang(to, from); if (t && $('#in').value.trim()) $('#in').value = t; run(); };

// ---- พูดแทนพิมพ์ ----
const SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = $('#mic'), hear = $('#hear');
let rec = null, voice = false; // voice = คำแปลรอบนี้มาจากการพูด ให้อ่านออกเสียงให้เลย
const DICT = 'เครื่องนี้ยังไม่เปิดให้พูดแทนพิมพ์ ไปที่ตั้งค่า > แป้นพิมพ์ แล้วเปิด "การป้อนตามคำบอก" จากนั้นเปิดหน้านี้ใหม่ ตอนนี้พิมพ์ไปก่อนได้';
const EX = { th: 'เช่น "ห้องน้ำอยู่ที่ไหน"', zh: '', ja: '', en: '', ko: '' };
const tell = (t, on) => { hear.textContent = t; hear.hidden = !t; mic.classList.toggle('on', !!on); mic.querySelector('span').textContent = on ? 'หยุด' : 'พูด'; };
function speakBack(t, l) { if (voice && t) { voice = false; say(t, l); } }
// ถ้าเครื่องไม่ให้แอปใช้ไมค์ตรงๆ: เปิดแป้นพิมพ์ให้ แล้วบอกให้กดไมค์บนแป้นพิมพ์
const keyboardMic = err => { tell(err === 'service-not-allowed' ? DICT : matchMedia('(pointer:coarse)').matches ? 'แตะรูปไมค์บนแป้นพิมพ์ แล้วพูดได้เลย' : 'ใช้ไมค์ในเบราว์เซอร์นี้ไม่ได้ พิมพ์แทนได้เลย'); $('#in').value = ''; run(); voice = true; $('#in').focus(); };
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const noMic = {}; // เหตุผลที่ไมค์ใช้ไม่ได้ในรอบนี้ ('*' = ทุกภาษา) เปิดแอปใหม่แล้วลองใหม่เสมอ
let deaf = false; // ไมค์ของ iPhone เงียบไปในรอบนี้ (WebKit bug 321436) ใช้ไมค์แป้นพิมพ์แทนจนกว่าจะเปิดแอปใหม่
// iOS 27: ต้องพูดเสียงสั้นๆ ก่อน แล้วค่อยเริ่มฟังหลังเสียงจบ และห้ามเรียก stop()/abort() ไม่งั้นครั้งต่อไปจะไม่ได้ยิน
const prime = () => new Promise(ok => {
  if (!('speechSynthesis' in window)) return ok();
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.onend = u.onerror = ok; speechSynthesis.speak(u);
  setTimeout(ok, isIOS ? 700 : 0);
});
// ฟังเสียงภาษา l แล้วบอกผลผ่าน h: on() เริ่มฟัง, part(ข้อความ), done(ข้อความ), none(สาเหตุ), keys() ใช้ไมค์ไม่ได้ให้พิมพ์แทน
async function listen(l, h) {
  if (!SR || deaf || noMic['*'] || noMic[l]) return h.keys(noMic['*'] || noMic[l]);
  const me = rec = new SR(); let got = '', err = '', dog, quiet;
  me.lang = VOICE[l]; me.interimResults = true; me.continuous = false; me.maxAlternatives = 1;
  const end = () => got.trim() ? h.done(got.trim()) : h.none(err);
  const watch = () => { clearTimeout(dog); dog = setTimeout(() => { if (rec !== me) return; rec = null; me.quit = true; if (got.trim()) return end(); if (!isIOS) { try { me.abort(); } catch {} return h.none(''); } deaf = true; h.keys(); }, 9000); };
  // เลิกฟังแล้วใช้สิ่งที่ได้ยิน (iPhone ห้ามสั่ง stop เพราะบั๊กด้านบน ปล่อยให้จบเอง)
  me.done = () => { clearTimeout(dog); clearTimeout(quiet); me.quit = true; if (rec === me) rec = null; if (!isIOS) try { me.stop(); } catch {} err = 'stop'; end(); };
  me.onstart = () => { if (!me.quit) h.on(); watch(); };
  me.onresult = e => { if (me.quit) return; watch(); got = [...e.results].map(x => x[0].transcript).join(''); h.part(got); clearTimeout(quiet); quiet = setTimeout(() => rec === me && got.trim() && me.done(), isIOS ? 2500 : 1800); }; // เงียบไปสักพัก = พูดจบ
  me.onerror = e => (err = e.error);
  me.onend = () => { clearTimeout(dog); clearTimeout(quiet); if (me.quit || rec !== me) return; rec = null;
    if (!got.trim() && (err === 'service-not-allowed' || err === 'language-not-supported' || err === 'audio-capture')) { noMic[err === 'language-not-supported' ? l : '*'] = err; return h.keys(err); } end(); };
  watch(); await prime(); if (me.quit) return;
  try { me.start(); } catch { clearTimeout(dog); rec = null; h.keys(); }
}
mic.onclick = () => {
  if (rec) return rec.done(); // แตะ "หยุด": ใช้ข้อความที่ได้ยินแล้วแปลเลย
  const l = from; $('#ocr').replaceChildren(); $('#in').value = ''; run(); tell('รอสักครู่…', true);
  listen(l, { on: () => tell(`กำลังฟังภาษา${LANG[l]} พูดได้เลย ${EX[l]}`, true), part: t => { $('#in').value = t; $('#clr').hidden = false; }, keys: keyboardMic,
    done: t => { tell(''); $('#in').value = t; voice = true; run(); },
    none: err => tell(err === 'stop' ? '' : err === 'not-allowed' ? 'แอปยังใช้ไมค์ไม่ได้ ไปที่ตั้งค่าของเครื่อง แล้วอนุญาตไมโครโฟน หรือแตะไมค์บนแป้นพิมพ์แทน' : err === 'network' ? 'ฟังเสียงต้องใช้เน็ต ตอนนี้ลองพิมพ์ หรือแตะไมค์บนแป้นพิมพ์แทน' : 'ไม่ได้ยินเสียง แตะ "พูด" แล้วลองใหม่ พูดใกล้ๆ เครื่อง') });
};
// แปลข้อความเดียวแบบไม่แตะหน้าจอ (ใช้ในโหมดคุยกัน): ในเครื่องก่อน ไม่ได้ค่อยใช้เน็ต
async function withName(t, a, z) { const i = z === 'th' && N.intro(t, a); return i ? (i.rest ? `${i.th} ${await translate(i.rest, a, z)}` : i.th) : null; }
async function translate(t, a, z) {
  await N.needFor(a, z); const ph = N.matchPhrases(t, a)[0], bare = t.replace(/[.!?。！？]+$/, ''), k = N.findKey(bare, a);
  const own = (a === 'th' && N.saying(t, z)) || (ph?.[0] === 1 && ph[1][N.COL[z]]) || (k && N.gloss(k, a, z, bare)[0]) || N.offline(t, a, z) || mt[mtKey(t, a, z)]; if (own) return own;
  const r = await withName(t, a, z) || await online(t, a, z); mt[mtKey(t, a, z)] = r; store.set('mt', mt); return r;
}
const ctx = { el, store, say, show, LANG, listen, translate, dlg: $('#info'), dict: DICT, stop: () => rec?.done(), saved: () => saved, lang: () => (to === 'th' ? from : to), reading: (t, l) => (showTh && ready(l) ? N.thai(t, l) : ''), thai: (t, l) => (showTh && l !== 'th' && ready(l) ? N.thai(t, l) : ''), done: () => renderSaved() };
// ตัวหนังสือใหญ่
const size = $('#size'), big = v => { document.documentElement.classList.toggle('bigtext', v); size.setAttribute('aria-pressed', v); size.textContent = v ? 'ก−' : 'ก+'; size.ariaLabel = v ? 'ย่อตัวหนังสือ' : 'ขยายตัวหนังสือ'; };
size.onclick = () => { const v = !store.get('big', false); store.set('big', v); big(v); }; big(store.get('big', false));

// ---- อ่านข้อความจากรูป ----
// อ่านพร้อมภาษาไทยเสมอ จะได้แยกตัวไทยในรูปออก ไม่อ่านเป็นตัวอังกฤษมั่วๆ
const OCR = { th: 'tha', zh: 'chi_sim', ja: 'jpn', en: 'eng', ko: 'kor' }, SCRIPT = { th: /[\u0E00-\u0E7F]/, zh: /[\u3400-\u9FFF]/, ja: /[\u3040-\u30FF\u3400-\u9FFF]/, en: /[A-Za-z]/, ko: /[\uAC00-\uD7A3]/ };
let worker, wl;
$('#cam').onclick = () => { tell(''); voice = false; $('#file').click(); };
$('#file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (from === 'th') setLang(to, 'th');
  const url = URL.createObjectURL(f), img = el('img', { src: url, alt: 'รูปที่เลือก', draggable: false }), sel = el('div', { className: 'sel', hidden: true }), pic = el('div', { className: 'pic' }, img, sel);
  const s = el('select', { ariaLabel: 'ภาษาในรูป' }); opts(s); s.value = from;
  const crop = el('button', { className: 'btn', textContent: 'เลือกเฉพาะส่วน' }), st = el('p', { className: 'note' }), bar = el('progress', { max: 1, value: 0 });
  $('#ocr').replaceChildren(pic, el('div', { className: 'two' }, el('label', { className: 'note' }, 'ภาษาในรูป', s), crop), st, bar);
  $('#in').value = ''; $('#out').replaceChildren(); $('#clr').hidden = false;
  let area = null, busy = false, again = false;
  const go = async () => {
    if (busy) { again = true; return; } busy = true;
    setLang(s.value, to === s.value ? 'th' : to); bar.hidden = false; bar.value = 0; st.textContent = 'กำลังอ่านตัวหนังสือในรูป… ถ้ารูปมีเงาอาจใช้เวลาสักครู่';
    try { const t = await read(img, from, p => (bar.value = p), area); $('#in').value = t;
      st.textContent = t ? 'อ่านผิดตรงไหน แก้ในช่องข้อความด้านบนได้' : 'ไม่เจอตัวหนังสือที่อ่านชัด ลองกด "เลือกเฉพาะส่วน" แล้วลากกรอบ ถ่ายให้ใกล้และตรงขึ้น หรือเปลี่ยนภาษาในรูป'; run(); }
    catch (err) { console.error(err); st.textContent = 'เปิดตัวอ่านรูปไม่ได้ ต่อเน็ตแล้วโหลดคลังคำให้ครบก่อนนะ'; }
    bar.hidden = true; busy = false; if (again) { again = false; go(); }
  };
  s.onchange = go;
  // ลากกรอบเลือกส่วนของรูป
  let on = false, a = null;
  const mode = v => { on = v; pic.classList.toggle('on', v); crop.textContent = v ? 'ลากนิ้วครอบข้อความ' : area ? 'อ่านทั้งรูป' : 'เลือกเฉพาะส่วน'; };
  crop.onclick = () => { if (on) return mode(false); if (area) { area = null; sel.hidden = true; mode(false); return go(); } mode(true); };
  const at = ev => { const b = img.getBoundingClientRect(); return [Math.max(0, Math.min(1, (ev.clientX - b.left) / b.width)), Math.max(0, Math.min(1, (ev.clientY - b.top) / b.height))]; };
  const box = p => [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.abs(a[0] - p[0]), Math.abs(a[1] - p[1])];
  pic.onpointerdown = ev => { if (!on) return; ev.preventDefault(); a = at(ev); try { pic.setPointerCapture(ev.pointerId); } catch {} };
  pic.onpointermove = ev => { if (!on || !a) return; const q = box(at(ev)).map(v => v * 100 + '%'); sel.hidden = false; [sel.style.left, sel.style.top, sel.style.width, sel.style.height] = q; };
  pic.onpointerup = ev => { if (!on || !a) return; const q = box(at(ev)); a = null; if (q[2] < .04 || q[3] < .015) { sel.hidden = true; return; } area = q; mode(false); go(); };
  pic.onpointercancel = () => (a = null);
  try { await img.decode(); } catch { st.textContent = 'เปิดรูปนี้ไม่ได้ ลองรูปอื่น'; bar.hidden = true; return; } go();
};
async function read(img, l, onp, area) {
  if (!window.Tesseract) await new Promise((ok, no) => document.head.append(el('script', { src: 'vendor/tesseract.min.js', onload: ok, onerror: no })));
  await N.needFor(l, 'th'); await N.need('phrases').catch(() => {});
  const at = p => new URL(p, location.href).href, langs = l === 'th' ? 'tha' : OCR[l] + '+tha';
  if (wl !== l) { await worker?.terminate(); wl = null;
    worker = await Tesseract.createWorker(langs, 1, { workerPath: at('vendor/worker.min.js'), corePath: at('vendor/tesseract-core-simd-lstm.wasm.js'), langPath: at('lang').replace(/\/$/, ''), workerBlobURL: false, cacheMethod: 'none', logger: m => m.status === 'recognizing text' && window.__p?.(m.progress) }); wl = l; }
  const W = img.naturalWidth, H = img.naturalHeight, [ax, ay, aw, ah] = area || [0, 0, 1, 1], w = W * aw, h = H * ah, k = Math.min(Math.max(1, 1000 / Math.max(w, h)), 2200 / Math.max(w, h));
  const draw = () => { const c = el('canvas', { width: Math.round(w * k), height: Math.round(h * k) }); c.getContext('2d', { willReadFrequently: true }).drawImage(img, W * ax, H * ay, w, h, 0, 0, c.width, c.height); return c; };
  // อ่าน 2 แบบ: ลบเงาก่อน (รูปหนังสือ/เมนู) กับภาพเดิม (ป้ายตัวใหญ่ ตัวขาวพื้นเข้ม) แล้วเอาบรรทัดที่อ่านชัดกว่า
  const same = c => c, passes = [[same, '3'], [same, '6'], [noShadow, area ? '6' : '11']]; let found = [], step = 0;
  window.__p = p => onp(Math.min(1, [0, .35, .4, .7][step] + p * [.35, .05, .3, .28][step]));
  for (const [prep, psm] of passes) {
    if (step === 1 && found.length) { step++; continue; } // โหมด 6 ใช้เฉพาะตอนโหมด 3 หาไม่เจอ (ป้ายสั้นๆ)
    await worker.setParameters({ tessedit_pageseg_mode: psm, preserve_interword_spaces: '0' });
    const { data } = await worker.recognize(prep(draw()), {}, { blocks: true, text: false });
    found = merge(found, clean(data, l), 1.08);
    step++;
  }
  found = await closer2(found);
  found.sort((a, b) => a.b.y0 - b.b.y0); if (l === 'en') found = tidyEn(found);
  return found.map(o => o.t).join('\n');
  // รอบสุดท้าย: รู้แล้วว่าข้อความอยู่ตรงไหนและเอียงเท่าไร ตัดเฉพาะส่วนนั้นจากรูปเต็ม หมุนให้ตรง ขยาย แล้วอ่านใหม่
  async function closer2(ls) {
    const many = ls.filter(o => o.n > 1), base = many.length ? many : ls; if (!base.length) return ls;
    const mid = (v, q = .5) => [...v].sort((a, b) => a - b)[Math.floor((v.length - 1) * q)], ang = mid(base.map(o => o.a)), hh = mid(base.map(o => o.h));
    const grp = base.filter(o => Math.abs(o.a - ang) < .07 && o.h < hh * 1.8 && o.h > hh * .5); if (!grp.length || Math.abs(ang) > .6 || (hh > 40 && Math.abs(ang) < .03)) return ls; // ตัวใหญ่และตรงอยู่แล้ว ไม่ต้องอ่านซ้ำ
    // พิกัดหลังหมุนให้ตรง
    const cs = Math.cos(ang), sn = Math.sin(ang), rot = (x, y) => [x * cs + y * sn, -x * sn + y * cs], pts = grp.map(o => ({ m: rot((o.b.x0 + o.b.x1) / 2, (o.b.y0 + o.b.y1) / 2), w: (o.b.x1 - o.b.x0) / 2 }));
    const x0 = Math.min(...pts.map(p => p.m[0] - p.w)) - hh * 6, x1 = Math.max(...pts.map(p => p.m[0] + p.w)) + hh * 4, y0 = Math.min(...pts.map(p => p.m[1])) - hh * 4, y1 = Math.max(...pts.map(p => p.m[1])) + hh * 4;
    const z = Math.min(38 / hh, 2400 / Math.max(x1 - x0, y1 - y0)), c = el('canvas', { width: Math.round((x1 - x0) * z), height: Math.round((y1 - y0) * z) }), g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high';
    g.scale(z, z); g.translate(-x0, -y0); g.rotate(-ang); g.scale(k, k); g.drawImage(img, W * ax, H * ay, w, h, 0, 0, w, h); g.setTransform(1, 0, 0, 1, 0, 0);
    await worker.setParameters({ tessedit_pageseg_mode: '11' });
    noShadow(c, Math.round(hh * z * .8)); let fresh = await again(), edge = -1e9;
    // บรรทัดเริ่มตรงแนวเดียวกัน: ลบของที่อยู่ซ้ายแนวนั้น (ซองขนม นิ้ว ขอบโต๊ะ) แล้วอ่านอีกที ตัวแรกของบรรทัดจะไม่หาย
    const L = fresh.filter(o => o.n > 1).map(o => o.b.x0).sort((a, b) => a - b), e = hh * z, row = L.map(v => L.filter(u => Math.abs(u - v) < e * .8).length), top = Math.max(0, ...row);
    if (top >= 3) { edge = L[row.indexOf(top)]; g.fillStyle = '#fff'; g.fillRect(0, 0, Math.max(0, edge - e * .45), c.height); await worker.setParameters({ tessedit_pageseg_mode: '6' }); const more = await again(); fresh = merge(fresh, more, 1);
      // บรรทัดไหนยังขาดคำหน้า อ่านเฉพาะบรรทัดนั้นตั้งแต่แนวซ้ายสุด
      await worker.setParameters({ tessedit_pageseg_mode: '7' });
      for (const o of fresh.filter(o => o.b.x0 > edge + e * 1.2 && o.b.x0 < edge + e * 9).slice(0, 6)) {
        const X = Math.max(0, edge - e * .4), Y = Math.max(0, o.b.y0 - e * .35), w2 = Math.min(c.width, o.b.x1 + e * .8) - X, h2 = o.b.y1 - o.b.y0 + e * .7, m = Math.round(e * .6), q = el('canvas', { width: Math.round(w2 + 2 * m), height: Math.round(h2 + 2 * m) }), qg = q.getContext('2d');
        qg.fillStyle = '#fff'; qg.fillRect(0, 0, q.width, q.height); qg.drawImage(c, X, Y, w2, h2, m, m, w2, h2);
        const best = (await again(q)).sort((a, b) => b.score - a.score)[0]; if (best && best.score > o.score) { o.t = best.t; o.score = best.score; o.n = best.n; o.b = { ...o.b, x0: X + best.b.x0 - m }; }
      }
      edge = edge / z + x0; }
    for (const n of fresh) { const cx = (n.b.x0 + n.b.x1) / 2 / z + x0, cy = (n.b.y0 + n.b.y1) / 2 / z + y0; n.r = { x: cx, y: cy, w: (n.b.x1 - n.b.x0) / 2 / z, h: (n.b.y1 - n.b.y0) / 2 / z }; }
    const old = ls.filter(o => { const [x, y] = rot((o.b.x0 + o.b.x1) / 2, (o.b.y0 + o.b.y1) / 2), ow = (o.b.x1 - o.b.x0) / 2, hit = fresh.filter(n => Math.abs(n.r.y - y) < hh * .8 && Math.abs(n.r.x - x) < n.r.w + ow); if (!hit.length) return true;
      if (hit.reduce((q, n) => q + n.score, 0) * 1.1 >= o.score) return false; hit.forEach(n => (n.dead = true)); return true; });
    const back = fresh.filter(n => !n.dead).map(n => ({ ...n, b: { x0: n.r.x * cs - n.r.y * sn - n.r.w, x1: n.r.x * cs - n.r.y * sn + n.r.w, y0: n.r.x * sn + n.r.y * cs - n.r.h, y1: n.r.x * sn + n.r.y * cs + n.r.h } }));
    // มีย่อหน้าชัดแล้ว: คำเดี่ยวที่เอียงคนละทาง (เศษจากซองขนม ป้าย ของรอบๆ) ไม่ต้องเอา
    return [...old.filter(o => grp.length < 3 || o.n > 1 || (Math.abs(o.a - ang) < .07 && rot(o.b.x1, (o.b.y0 + o.b.y1) / 2)[0] > edge)), ...back];
    async function again(q = c) { const { data } = await worker.recognize(q, {}, { blocks: true, text: false }); return clean(data, l); }
  }
}
// รวมผลอ่านสองรอบ: บรรทัดที่ทับกันเอาอันที่อ่านได้ชัดและครบกว่า
function merge(found, news, bias) {
  for (const n of news) {
    const hit = found.filter(o => { const y = Math.min(o.b.y1, n.b.y1) - Math.max(o.b.y0, n.b.y0), x = Math.min(o.b.x1, n.b.x1) - Math.max(o.b.x0, n.b.x0); return x > 0 && y > .5 * Math.min(o.b.y1 - o.b.y0, n.b.y1 - n.b.y0); });
    if (hit.reduce((q, o) => q + o.score, 0) * bias < n.score) found = [...found.filter(o => !hit.includes(o)), n];
  }
  return found;
}
// เก็บกวาดผลอ่านภาษาอังกฤษ: ตัดเศษตัวอักษรหัวท้าย และเศษคำเดี่ยวจากพื้นหลัง
const TINY = new Set('a i to of in on at is it we he me my no so up us or if by do go an as am be hi ok tv uk vs'.split(' '));
const rankEn = w => { const k = N.findKey(w, 'en'); return k && N.data.en[k] ? N.data.en[k][2] : 1e6; };
// ตัวเล็กหลุดไปบ้าง (Nice meet you) ถ้าตัวอักษรที่เหลือเรียงตรงกับประโยคที่รู้จัก เติมให้เต็ม; ประโยคปฏิเสธไม่เติม
function whole(t) {
  const bare = x => x.toLowerCase().replace(/\b10\b/g, 'to').replace(/[^a-z]/g, ''), a = bare(t); if (a.length < 9) return t;
  for (const p of N.data.phrases || []) { const b = bare(p[2]), miss = b.length - a.length; if (miss < 0 || miss > 3 || /n't|\bnot?\b|allerg/i.test(p[2] + t)) continue; let i = 0; for (const ch of b) if (ch === a[i]) i++; if (i === a.length) return p[2]; }
  return t;
}
function tidyEn(ls) {
  for (const o of ls) {
    let t = o.t.replace(/^[^A-Za-z0-9$£€"']+/, '').replace(/^\d\s+(?=[A-Z][a-z]+ [a-z])/, '');
    t = t.split(' ').filter(w => { const x = w.replace(/[^A-Za-z]/g, ''); return !x || x.length > 2 || TINY.has(x.toLowerCase()); }).join(' ');
    // หลังจบประโยค ถ้าไม่ได้ขึ้นต้นประโยคใหม่จริงๆ ให้ตัดทิ้ง เช่น "you. (lug"  "today? 815"
    t = t.replace(/([.!?])\s+(?![A-Z][A-Za-z']*(?:\s|[,.!?]))[^.!?]*$/, '$1');
    o.t = whole(t.replace(/\s*[(\[{][^)\]}]*$/, '').trim());
  }
  ls = ls.filter(o => /[A-Za-z]{2}/.test(o.t));
  ls = ls.filter((o, i) => !ls.slice(0, i).some(p => p.t === o.t && Math.abs(p.b.y0 - o.b.y0) < 1.2 * (o.b.y1 - o.b.y0))); // บรรทัดเดียวกันที่อ่านได้ซ้ำ
  const real = ls.filter(o => o.t.split(' ').length > 1).length;
  // มีประโยคเต็มอยู่แล้ว: คำเดี่ยวต้องเป็นคำที่ใช้กันจริง
  return real < 2 ? ls : ls.filter(o => o.t.includes(' ') || rankEn(o.t.replace(/[^A-Za-z']/g, '')) < 9000);
}
// หาสีกระดาษรอบๆ แต่ละจุด (ขยายส่วนสว่างแล้วหดกลับ) แล้วหารออก: เงาหายไปแม้ขอบเงาจะคมและพาดทับตัวหนังสือ
function noShadow(c, R = Math.max(10, Math.round(Math.max(c.width, c.height) / 110))) {
  const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), p = d.data, W = c.width, H = c.height, y = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) y[i] = (p[i * 4] * 77 + p[i * 4 + 1] * 150 + p[i * 4 + 2] * 29) >> 8;
  const sweep = (src, max) => { // ค่ามากสุด/น้อยสุดในหน้าต่าง 2R+1 (van Herk) แนวนอนแล้วแนวตั้ง
    const f = max ? Math.max : Math.min, K = 2 * R + 1, edge = max ? 0 : 255;
    const line = (n, get, put) => { const N2 = n + 2 * R, m = Math.ceil(N2 / K) * K, a = line.a, u = line.u, v = line.v;
      for (let i = 0; i < m; i++) a[i] = i >= R && i < n + R ? get(i - R) : edge;
      for (let i = 0; i < m; i++) u[i] = i % K ? f(u[i - 1], a[i]) : a[i];
      for (let i = m - 1; i >= 0; i--) v[i] = (i + 1) % K ? f(v[i + 1], a[i]) : a[i];
      for (let i = 0; i < n; i++) put(i, f(v[i], u[i + K - 1])); };
    const L = Math.max(W, H) + 4 * K; line.a = new Uint8Array(L); line.u = new Uint8Array(L); line.v = new Uint8Array(L);
    const t = new Uint8Array(W * H), o = new Uint8Array(W * H);
    for (let r = 0; r < H; r++) { const q = r * W; line(W, i => src[q + i], (i, x) => (t[q + i] = x)); }
    for (let x = 0; x < W; x++) line(H, i => t[i * W + x], (i, z) => (o[i * W + x] = z));
    return o; };
  const bg = sweep(sweep(y, true), false);
  for (let i = 0; i < W * H; i++) p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = Math.max(0, Math.min(255, (y[i] / Math.max(bg[i], 1) - .45) * 510));
  g.putImageData(d, 0, 0); return c;
}
// คำแรกอ่านไม่ชัด (fPreasure to meet you): ดูสองคำถัดไป ถ้าตรงกับประโยคที่รู้จักและตัวอักษรใกล้กัน ใช้คำนั้น
let after;
function mend(ws) {
  const low = x => x.toLowerCase().replace(/[^a-z']/g, '');
  if (!after && N.data.phrases) { after = {}; for (const p of N.data.phrases) { const w = p[2].split(/\s+/).map(low); for (let i = 0; i + 2 < w.length; i++) (after[w[i + 1] + ' ' + w[i + 2]] ||= new Set()).add(w[i]); } }
  for (let i = 0; i + 2 < ws.length; i++) { const w = ws[i], x = low(w.text); if (x.length < 5 || w.confidence > 60 || w.confidence < 15 || ws[i + 1].confidence < 85 || ws[i + 2].confidence < 85) continue;
    const c = [...(after?.[low(ws[i + 1].text) + ' ' + low(ws[i + 2].text)] || [])].filter(y => y.length > 4 && dist(x, y, y.length > 6 ? 2 : 1) < 9);
    if (c.length === 1) { const up = !ws.slice(0, i).some(q => q.confidence > 80 && /^[A-Za-z']+$/.test(q.text)); w.text = up ? c[0][0].toUpperCase() + c[0].slice(1) : c[0]; w.confidence = 85; } }
}
function clean(data, l) {
  const out = [], cjk = l === 'zh' || l === 'ja', mine = SCRIPT[l];
  for (const b of data.blocks || []) for (const p of b.paragraphs) for (const ln of p.lines) {
    if (l === 'en') mend(ln.words);
    // เก็บเฉพาะคำที่เป็นภาษานั้นและอ่านได้มั่นใจพอ
    const ws = ln.words.filter(x => { const t = x.text; if (l !== 'th' && SCRIPT.th.test(t)) return false; if (/^[\d.,:%/-]+$/.test(t)) return x.confidence > 80; if (!mine.test(t)) return false; if (l !== 'en') return x.confidence > 35;
      const w = t.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, ''); return x.confidence > (N.findKey(w, 'en') || w.includes("'") ? 60 : 88) && w.length > 0; });
    const core = ws.filter(x => mine.test(x.text)); if (!core.length) continue;
    const conf = core.reduce((q, x) => q + x.confidence, 0) / core.length, all = core.map(x => x.text).join('');
    if (conf < (l === 'en' ? 78 : 55)) continue;
    if (l === 'en' && !core.some(x => { const t = x.text.replace(/[^A-Za-z']/g, ''); return t.length > 2 && (x.confidence > 88 || N.findKey(t, 'en')); })) continue;
    if (l !== 'en' && all.length < 2 && conf < 80) continue;
    // เกาหลี: ตัวอ่านแยกเป็นพยางค์ เว้นวรรคเฉพาะที่ห่างกันจริง
    const gap = (a, b) => l !== 'ko' || !a.bbox || b.bbox.x0 - a.bbox.x1 > (ln.bbox.y1 - ln.bbox.y0) * .18 ? ' ' : '';
    const t = ws.reduce((q, x, i) => q + (i && !cjk && l !== 'th' ? gap(ws[i - 1], x) : '') + x.text, '').replace(/\s*[(\[{]\s*$/, '').replace(/([.!?])\s+[.,]$/, '$1').trim(); if (t) out.push({ t: l === 'en' ? t.replace(/\bI's\b/g, "It's").replace(/\bHOW\b(?= [a-z])/, 'How') : t, b: { ...ln.bbox, x0: ws[0].bbox.x0, x1: ws[ws.length - 1].bbox.x1 }, n: core.length, a: ln.baseline ? Math.atan2(ln.baseline.y1 - ln.baseline.y0, ln.baseline.x1 - ln.baseline.x0) : 0, h: Math.max(...core.map(x => x.bbox.y1 - x.bbox.y0)), score: core.reduce((q, x) => q + x.confidence * x.text.length, 0) });
  }
  return out;
}

// ---- ประโยคจำเป็น / ที่บันทึก ----
async function renderPh() {
  const l = $('#phl').value; try { await N.need('phrases'); N.needFor(l, 'th').then(() => { if (!renderPh.done?.[l]) { (renderPh.done ||= {})[l] = 1; renderPh(); } }).catch(() => {}); } catch { return $('#phs').replaceChildren(el('p', { className: 'note', textContent: 'โหลดประโยคไม่ได้ ลองต่อเน็ตอีกครั้ง' })); }
  const cs = ['ทั้งหมด', ...new Set(N.data.phrases.map(p => p[0]).filter(Boolean))];
  $('#cats').replaceChildren(...cs.map(c => el('button', { textContent: c, className: c === cat ? 'on' : '', onclick: () => { cat = c; renderPh(); } })));
  $('#phs').replaceChildren(...N.data.phrases.filter(p => p[0] && (cat === 'ทั้งหมด' || p[0] === cat)).map(p => phraseRowTh(p, l)));
}
const phraseRowTh = (p, l) => el('button', { className: 'row', onclick: async () => { try { await N.needFor(l, 'th'); } catch {} N.data[l] ? phraseSheet(p, l) : enlarge(p[N.COL[l]], l, p[1]); } }, el('span', { className: 'f', textContent: p[1] }), el('span', { className: 'm', lang: l, textContent: p[N.COL[l]] }), el('span', { className: 'r', textContent: N.phraseReading(p, l) }), ready(l) && tha(p[N.COL[l]], l, p));
$('#phl').onchange = renderPh;
function renderSaved() {
  const n = due(saved, store).length, all = saved.some(x => x.m);
  $('#rev').replaceChildren(...(all ? [el('button', { className: 'btn ' + (n ? 'main' : ''), textContent: n ? `ทบทวน ${Math.min(n, 20)} คำ` : 'ทบทวนอีกรอบ', onclick: async () => { for (const l of new Set(saved.map(x => x.l))) if (l !== 'th') await N.needFor(l, 'th').catch(() => {}); review(ctx, !n); } })] : []));
  $('#svs').replaceChildren(...(saved.length ? saved.map(x => el('button', { className: 'row', onclick: async () => { if (x.w) { try { await N.needFor(x.l, 'th'); return word(N.findKey(x.t, x.l) || x.t, x.l); } catch {} } show($('#word'), closer(), resultCard(x.t, x.l, x.r, LANG[x.l], x.m)); } },
    el('span', { className: 'f', lang: x.l, textContent: x.t }), x.r && el('span', { className: 'r', textContent: x.r }), x.m && el('span', { className: 'm', textContent: x.m }))) : [el('p', { className: 'note', textContent: 'ยังไม่มีคำที่บันทึก กด "บันทึก" ที่คำหรือประโยคไหนก็ได้ แล้วจะมาอยู่ตรงนี้' })]));
}
let made = {};
function tab(v) {
  rec?.done(); speechSynthesis?.cancel();
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); for (const x of ['tr', 'tk', 'ph', 'sv']) $('#v-' + x).hidden = x !== v; document.body.classList.toggle('talking', v === 'tk');
  if (v === 'ph') renderPh(); if (v === 'tk' && !made.tk) { made.tk = 1; talk($('#v-tk'), ctx); }
  if (v === 'sv') { if (!made.sv) { made.sv = 1; $('#mine').replaceChildren(cards(ctx), money(ctx)); } renderSaved(); } scrollTo(0, 0);
}
document.querySelectorAll('nav button').forEach(b => b.onclick = () => tab(b.dataset.v));

// ---- เก็บไว้ใช้ออฟไลน์ ----
const CACHE = 'ln-data-2', FILES = [...['th', 'zh', 'zhs', 'ja', 'jas', 'en', 'enl', 'er', 'ex', 'rad', 'ko', 'kol', 'thko', 'erko'].map(x => `data/${x}.json`), 'vendor/tesseract.min.js', 'vendor/worker.min.js', 'vendor/tesseract-core-simd-lstm.wasm.js', ...Object.values(OCR).map(x => `lang/${x}.traineddata.gz`), ...STROKES];
const off = $('#off');
async function missing() { const c = await caches.open(CACHE), r = []; for (const f of FILES) if (!(await c.match(f))) r.push(f); return r; }
let extra = false; // เก็บครบแล้วแต่มีของเพิ่มใหม่ (ลำดับขีด)
async function status() { const left = 'caches' in window && 'serviceWorker' in navigator ? await missing() : null, ok = left?.length === 0; extra = !!left?.length && left.every(f => STROKES.includes(f)); if (mobileWeb) { off.textContent = 'ติดตั้งแอป'; return ok; } off.classList.toggle('ok', ok); off.textContent = ok ? 'พร้อมใช้ออฟไลน์ ✓' : extra ? 'โหลดลำดับขีด' : 'เก็บไว้ใช้ออฟไลน์'; return ok; }
// โหลดคลังคำทั้งหมดลงเครื่อง (ถ้าหลุดกลางทาง กดใหม่แล้วโหลดต่อเฉพาะที่ขาด)
async function download(onp) {
  try {
    await navigator.serviceWorker.ready; navigator.storage?.persist?.();
    const c = await caches.open(CACHE), m = await missing(); let i = FILES.length - m.length; onp(i / FILES.length);
    for (const f of m) { const r = await fetch(f, { cache: 'reload' }); if (!r.ok) throw new Error(f); await c.put(f, r); onp(++i / FILES.length); }
    return await status();
  } catch (e) { console.error(e); return false; }
}
const mobileWeb = ['line', 'inapp', 'ios', 'android'].includes(place); // ยังไม่ได้ติดตั้ง
off.onclick = async () => {
  if (mobileWeb) return openInstall($('#inst'), download);
  if (off.classList.contains('ok')) return about();
  if (!('serviceWorker' in navigator)) return about('เบราว์เซอร์นี้เก็บไว้ใช้ออฟไลน์ไม่ได้ ลองเปิดด้วย Safari หรือ Chrome');
  if (place === 'app') return openInstall($('#inst'), download, extra);
  off.disabled = true;
  const ok = await download(p => (off.textContent = `กำลังเก็บ ${Math.round(p * 100)}%`));
  if (ok) about('เก็บครบแล้ว ปิดเน็ตแล้วเปิดแอปนี้ได้เลย ลองเปิดโหมดเครื่องบินเช็กดูก่อนเดินทาง'); else off.textContent = 'เก็บไม่ครบ กดลองอีกครั้ง';
  off.disabled = false;
};
function about(msg) {
  show($('#info'), el('div', { className: 'x-row' }, el('span'), el('button', { textContent: 'ปิด', onclick: () => $('#info').close() })),
    msg && el('h2', { textContent: msg }),
    el('p', { textContent: 'ปุ่ม "พูด" ใช้ระบบฟังเสียงของเครื่อง ซึ่งอาจส่งเสียงไปแปลงเป็นข้อความที่ Apple หรือ Google' }),
    el('p', { textContent: 'ไม่มีเน็ต: ใช้ประโยคจำเป็น ค้นคำ ดูตัวอย่าง อ่านรูป และแปลทีละคำได้' }),
    el('p', { textContent: 'มีเน็ต: ประโยคที่แปลในเครื่องไม่ได้จะถูกส่งไปแปลที่ MyMemory เองหลังหยุดพิมพ์ จึงไม่ควรใส่ข้อมูลส่วนตัว' }),
    el('button', { className: 'btn', textContent: auto ? 'ปิดการแปลผ่านเน็ตอัตโนมัติ' : 'เปิดการแปลผ่านเน็ตอัตโนมัติ', onclick: () => { auto = !auto; store.set('auto', auto); $('#net').hidden = auto; $('#info').close(); run(); } }), ' ',
    el('button', { className: 'btn', textContent: showTh ? 'ซ่อนคำอ่านไทย' : 'แสดงคำอ่านไทย', onclick: () => { showTh = !showTh; store.set('thread', showTh); $('#info').close(); run(); renderPh(); } }),
    el('p', { className: 'note', textContent: 'คำอ่านไทยเป็นเสียงใกล้เคียง กดฟังเสียงประกอบจะแม่นกว่า' }),
    el('p', { className: 'note', textContent: 'คำศัพท์: Langle, Wiktionary, CC-CEDICT, JMdict/EDRDG, WordNet (CC BY-SA 4.0) · ส่วนประกอบตัวอักษร: Make Me a Hanzi (LGPL) · ลำดับขีดจีน: Make Me a Hanzi / Arphic · ลำดับขีดญี่ปุ่น: KanjiVG © Ulrich Apel (CC BY-SA 3.0) · ความหมายไทยบางส่วนเขียนด้วย AI อาจมีผิด · ประโยคตัวอย่าง: Tatoeba (CC BY 2.0 FR) · อ่านรูป: Tesseract · เรตเงิน: fawazahmed0/exchange-api' }));
}
setLang(from, to); renderSaved(); freshRate(store);
try { const d = sessionStorage.getItem('ln-draft'); if (d) { sessionStorage.removeItem('ln-draft'); $('#in').value = d; run(); } } catch {}
if ('serviceWorker' in navigator) {
  // มีเวอร์ชันใหม่: โหลดหน้าใหม่ให้เอง แต่รอถ้ากำลังใช้อยู่
  let fresh = false; const had = !!navigator.serviceWorker.controller;
  // เก็บข้อความที่พิมพ์ค้างไว้ โหลดเวอร์ชันใหม่ แล้วใส่คืนให้ (รอถ้ากำลังพิมพ์ พูด อ่านรูป หรือเปิดหน้าต่างอยู่)
  let typed = 0; $('#in').addEventListener('input', () => (typed = Date.now()));
  const swap = () => {
    if (!fresh) return;
    if (rec || off.disabled || document.body.classList.contains('talking') || Date.now() - typed < 4000 || $('#ocr').childElementCount || document.querySelector('dialog[open]')) return void setTimeout(swap, 3000);
    fresh = false; try { sessionStorage.setItem('ln-draft', $('#in').value); } catch {} location.reload();
  };
  setInterval(() => navigator.serviceWorker.getRegistration().then(g => g?.update()).catch(() => {}), 10 * 6e4);
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { fresh = true; swap(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) navigator.serviceWorker.getRegistration().then(g => g?.update()).catch(() => {}); });
  navigator.serviceWorker.register('sw.js').then(status).then(ok => { if (place !== 'app' || ok || (extra && store.get('stk', 0))) return; if (extra) store.set('stk', 1); openInstall($('#inst'), download, extra); }).catch(() => {});
} else if (!mobileWeb) off.hidden = true;
if (mobileWeb) { // เปิดบนมือถือครั้งแรก: ชวนติดตั้งก่อน (กดข้ามแล้วไม่ถามซ้ำ 3 วัน)
  off.textContent = 'ติดตั้งแอป';
  if (place === 'line' || Date.now() - store.get('skip', 0) > 3 * 864e5) { openInstall($('#inst'), download); $('#inst').addEventListener('close', () => store.set('skip', Date.now()), { once: true }); }
}
