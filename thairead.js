// คำอ่านไทย: แปลงพินอิน / คานะ / ฮันกึล / IPA เป็นตัวหนังสือไทย (เสียงใกล้เคียง)
// แม่แบบ: C = พยัญชนะต้น, T = วรรณยุกต์

// ---------- จีน ----------
const INI = { b: 'ป', p: 'พ', m: 'ม', f: 'ฟ', d: 'ต', t: 'ท', n: 'น', l: 'ล', g: 'ก', k: 'ค', h: 'ฮ', j: 'จ', q: 'ช', x: 'ซ', zh: 'จ', ch: 'ช', sh: 'ช', r: 'ร', z: 'จ', c: 'ช', s: 'ซ', '': 'อ', y: 'ย', w: 'ว' };
const HIGH = { ค: 'ข', ท: 'ถ', พ: 'ผ', ฟ: 'ฝ', ซ: 'ส', ฮ: 'ห', ช: 'ฉ' }, MID = 'กจตปอดบ';
const FIN = { a: 'CTา', o: 'CTอ', e: 'เCTอ', ai: 'ไCT', ei: 'เCTย', ao: 'CTาว', ou: 'โCTว', an: 'CTาน', en: 'เCิTน', ang: 'CTาง', eng: 'เCิTง', ong: 'CTง', i: 'CีT', ia: 'เCีTย', ie: 'เCีTย', iao: 'เCีTยว', iu: 'CิTว', ian: 'เCีTยน', in: 'CิTน', iang: 'เCีTยง', ing: 'CิTง', iong: 'CฺยTง', u: 'CูT', ua: 'CวTา', uo: 'CัTว', uai: 'ไCวT', ui: 'CุTย', uan: 'CวTาน', un: 'CุTน', uang: 'CวTาง', 'ü': 'CวีT', 'üe': 'เCวีTย', 'üan': 'เCวีTยน', 'ün': 'CวิTน' };
const WHOLE = { zhi: ['จ', 'CืTอ'], chi: ['ช', 'CืTอ'], shi: ['ช', 'CืTอ'], ri: ['ร', 'CืTอ'], zi: ['จ', 'CืTอ'], ci: ['ช', 'CืTอ'], si: ['ซ', 'CืTอ'], yi: ['อ', 'CีT'], yin: ['อ', 'CิTน'], ying: ['อ', 'CิTง'], ye: ['ย', 'เCT'], yan: ['ย', 'เCีTยน'], yu: ['อ', 'CวีT'], yue: ['ย', 'เCวีTย'], yuan: ['ย', 'CวTน'], yun: ['อ', 'CวิTน'], wu: ['อ', 'CูT'], wo: ['ว', 'CTอ'], er: ['อ', 'เCTอร์'], r: ['', 'ร์'] };
const TM = { 'ā': 'a1', 'á': 'a2', 'ǎ': 'a3', 'à': 'a4', 'ē': 'e1', 'é': 'e2', 'ě': 'e3', 'è': 'e4', 'ī': 'i1', 'í': 'i2', 'ǐ': 'i3', 'ì': 'i4', 'ō': 'o1', 'ó': 'o2', 'ǒ': 'o3', 'ò': 'o4', 'ū': 'u1', 'ú': 'u2', 'ǔ': 'u3', 'ù': 'u4', 'ǖ': 'ü1', 'ǘ': 'ü2', 'ǚ': 'ü3', 'ǜ': 'ü4' };
function spell(c, tpl, tone) { // เลือกอักษรสูง/กลาง/ต่ำ + วรรณยุกต์ ให้ได้เสียงที่ถูก (1 สามัญ, 2 จัตวา, 3 เอก, 4 โท)
  let m = '';
  if (MID.includes(c)) m = ['', '', '๋', '่', '้'][tone];
  else if (HIGH[c]) { if (tone === 2 || tone === 3) c = HIGH[c]; m = tone === 3 || tone === 4 ? '่' : ''; }
  else { if (tone === 2 || tone === 3) c = 'ห' + c; m = tone === 3 || tone === 4 ? '่' : ''; }
  return tpl.replace('C', c).replace('T', m);
}
const parseSyl = s => {
  if (WHOLE[s]) return WHOLE[s];
  const m = s.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw]?)(.+)$/); if (!m) return null;
  let [, i, f] = m; if ('jqx'.includes(i) && i && f[0] === 'u') f = 'ü' + f.slice(1);
  return FIN[f] ? [INI[i], FIN[f]] : null;
};
function splitPy(w) { // xuéxí -> [xue2, xi2]
  const plain = [], tones = [];
  for (const ch of w) { const t = TM[ch]; plain.push(t ? t[0] : ch); tones.push(t ? +t[1] : 0); }
  const s = plain.join(''), memo = {};
  const go = i => {
    if (i === s.length) return []; if (i in memo) return memo[i];
    for (let n = Math.min(6, s.length - i); n > 0; n--) {
      const y = s.slice(i, i + n); if (!parseSyl(y) || (y === 'r' && i === 0)) continue;
      if (i + n < s.length && /[aoeiuü]/.test(s[i + n])) continue;
      const r = go(i + n); if (r) return (memo[i] = [[y, Math.max(0, ...tones.slice(i, i + n))], ...r]);
    }
    return (memo[i] = null);
  };
  return go(0);
}
export function thaiPinyin(line) {
  const parts = line.toLowerCase().normalize('NFC').split(/([^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+)/), all = [];
  const out = parts.map((p, i) => { if (i % 2 || !p) return p.replace(/['’]/g, ''); const r = splitPy(p); if (!r) return p; all.push(...r); return r; });
  // เสียง 3+3 -> 2+3: ในคำเดียวกันก่อน แล้วค่อยข้ามคำ (ไม่ข้ามวรรคตอน)
  const sandhi = r => { for (let i = r.length - 2; i >= 0; i--) if (r[i][1] === 3 && r[i + 1][1] === 3) r[i][1] = 2; };
  out.forEach(p => typeof p !== 'string' && sandhi(p));
  for (let i = out.length - 3; i >= 0; i--) { const a = out[i], b = out[i + 2]; if (typeof a !== 'string' && typeof b !== 'string' && out[i + 1] === ' ' && a.at(-1)[1] === 3 && b[0][1] === 3) a.at(-1)[1] = 2; }
  for (let i = all.length - 2; i >= 0; i--) { // ปู้ หน้าเสียง 4 -> ปู๋
    if (all[i][0] === 'bu' && all[i][1] === 4 && all[i + 1][1] === 4) all[i][1] = 2;
  }
  return out.map(p => typeof p === 'string' ? p : p.map(([y, t]) => {
    let [c, f] = parseSyl(y);
    if (t === 0) { if (f === 'CTา') return c + 'ะ'; if (f === 'เCTอ') return 'เ' + c + 'อะ'; if (y === 'zi') return 'จึ'; }
    return spell(c, f, t || 1);
  }).join('')).join('').replace(/ +/g, ' ').trim();
}

// ---------- ญี่ปุ่น ----------
const KB = {}; const row = (c, s) => [...s].forEach((k, i) => (KB[k] = [c, 'aiueo'[i]]));
row('', 'あいうえお'); row('k', 'かきくけこ'); row('s', 'さしすせそ'); row('t', 'たちつてと'); row('n', 'なにぬねの'); row('h', 'はひふへほ'); row('m', 'まみむめも'); row('r', 'らりるれろ'); row('g', 'がぎぐげご'); row('z', 'ざじずぜぞ'); row('d', 'だぢづでど'); row('b', 'ばびぶべぼ'); row('p', 'ぱぴぷぺぽ');
Object.assign(KB, { や: ['y', 'a'], ゆ: ['y', 'u'], よ: ['y', 'o'], わ: ['w', 'a'], を: ['', 'o'], し: ['sh', 'i'], ち: ['ch', 'i'], つ: ['ts', 'u'], ふ: ['f', 'u'], じ: ['j', 'i'], ぢ: ['j', 'i'], づ: ['z', 'u'], ゔ: ['b', 'u'] });
const JI = { '': 'อ', k: 'ค', s: 'ซ', sh: 'ช', t: 'ท', ch: 'ช', ts: 'ทส', n: 'น', h: 'ฮ', f: 'ฟ', m: 'ม', y: 'ย', r: 'ร', w: 'ว', g: 'ก', z: 'ซ', j: 'จ', d: 'ด', b: 'บ', p: 'พ' }, JM = { k: 'ก', t: 'ต', ch: 'จ', p: 'ป' };
const SMALL = { ゃ: 'a', ゅ: 'u', ょ: 'o', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o' };
const JV = { a: ['Cะ', 'Cา', 'Cั'], i: ['Cิ', 'Cี', 'Cิ'], u: ['Cุ', 'Cู', 'Cุ'], e: ['เCะ', 'เC', 'เC็'], o: ['โCะ', 'โC', 'C'] };
export function thaiKana(kana) {
  const s = kana.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
  return s.split(/([^ぁ-ゖー]+)/).map((w, i) => i % 2 ? w : word(w)).join('');
  function word(w) {
    const mo = [];
    for (let i = 0; i < w.length; i++) {
      const c = w[i], p = mo[mo.length - 1];
      if (SMALL[c] && p && !p.end) { const v = SMALL[c]; if ('ゃゅょ'.includes(c)) { if (!['sh', 'ch', 'j'].includes(p.c)) p.gl = 1; } else if (p.c === 'ts') p.c = 'ts'; p.v = v; if (p.c === 'f' || p.c === 't' || p.c === 'd') p.gl = 0; continue; }
      if (c === 'ー') { if (p) p.long = 1; continue; }
      if (c === 'ん') { if (p) p.end = 'n'; else mo.push({ c: '', v: 'u', end: 'n' }); continue; }
      if (c === 'っ') { if (p && i < w.length - 1) p.end = 'q'; continue; }
      const k = KB[c]; if (!k) continue;
      if (!k[0] && p && !p.end && !p.long && ((c === 'う' && 'uo'.includes(p.v)) || (c === 'い' && 'ie'.includes(p.v)) || (c === 'あ' && p.v === 'a') || (c === 'お' && p.v === 'o') || (c === 'え' && p.v === 'e'))) { p.long = 1; continue; }
      if (c === 'い' && p && !p.end && !p.long && p.v === 'a' && !p.gl) { p.ai = 1; p.long = 1; continue; }
      mo.push({ c: k[0], v: k[1] });
    }
    for (let i = mo.length - 1; i > 0; i--) { // です = เดส, ます = มัส
      const p = mo[i - 1]; if (mo[i].c === 's' && mo[i].v === 'u' && !mo[i].end && !mo[i].long && ((p.c === 'd' && p.v === 'e') || (p.c === 'm' && p.v === 'a')) && !p.end && !p.long && (i === mo.length - 1 || (i === mo.length - 2 && /[かねよが]$/.test(w)))) { p.end = 's'; mo.splice(i, 1); }
    }
    let r = '';
    mo.forEach((m, i) => {
      const n = mo[i + 1]; let c = i ? JM[m.c] || JI[m.c] : JI[m.c];
      if (m.gl) { const y = { a: m.long ? 'เCีย' : 'เCียะ', u: 'Cิว', o: 'เCียว' }[m.v] || 'Cิ'; r += y.replace('C', c); }
      else if (m.ai) r += 'ไ' + c;
      else {
        if (m.c === 'ts' && m.v === 'u') { r += (m.long ? 'ทสึ' : 'ทสึ'); if (!m.end) return; }
        else {
          const t = JV[m.v][m.end ? 2 : m.long ? 1 : 0];
          if (m.end && m.v === 'a') r += (c + 'ั'); else if (m.end && m.v === 'o' && c === 'อ') r += 'อ'; else r += t.replace('C', c);
        }
      }
      if (m.end === 's') { r = r.replace(/เด็$/, 'เด'); r += 'ส'; }
      if (m.end === 'n') r += !n ? 'ง'.replace('ง', 'น') : 'mbp'.includes(n.c) && n.c ? 'ม' : n.c === 'k' || n.c === 'g' ? 'ง' : 'น';
      if (m.end === 'q' && n) r += { k: 'ก', t: 'ต', ch: 'ต', ts: 'ต', p: 'ป', s: 'ส', sh: 'ช' }[n.c] || 'ต';
    });
    return r;
  }
}

// ---------- เกาหลี ----------
const L = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', V = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', F = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const KI = { ㄱ: 'ค', ㄲ: 'ก', ㄴ: 'น', ㄷ: 'ท', ㄸ: 'ต', ㄹ: 'ร', ㅁ: 'ม', ㅂ: 'พ', ㅃ: 'ป', ㅅ: 'ซ', ㅆ: 'ซ', ㅇ: 'อ', ㅈ: 'ช', ㅉ: 'จ', ㅊ: 'ช', ㅋ: 'ค', ㅌ: 'ท', ㅍ: 'พ', ㅎ: 'ฮ' }, VOICED = { ㄱ: 'ก', ㄷ: 'ด', ㅂ: 'บ', ㅈ: 'จ' }, TENSE = { ㄱ: 'ㄲ', ㄷ: 'ㄸ', ㅂ: 'ㅃ', ㅅ: 'ㅆ', ㅈ: 'ㅉ' }, ASP = { ㄱ: 'ㅋ', ㄷ: 'ㅌ', ㅂ: 'ㅍ', ㅈ: 'ㅊ' };
const DBL = { ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ' };
const REP = { ㄲ: 'ㄱ', ㅋ: 'ㄱ', ㄳ: 'ㄱ', ㄺ: 'ㄱ', ㅅ: 'ㄷ', ㅆ: 'ㄷ', ㅈ: 'ㄷ', ㅊ: 'ㄷ', ㅌ: 'ㄷ', ㅎ: 'ㄷ', ㅍ: 'ㅂ', ㅄ: 'ㅂ', ㄿ: 'ㅂ', ㄵ: 'ㄴ', ㄶ: 'ㄴ', ㄼ: 'ㄹ', ㄽ: 'ㄹ', ㄾ: 'ㄹ', ㅀ: 'ㄹ', ㄻ: 'ㅁ' };
const KF = { ㄱ: 'ก', ㄴ: 'น', ㄷ: 'ด', ㄹ: 'ล', ㅁ: 'ม', ㅂ: 'บ', ㅇ: 'ง' };
const KV = { ㅏ: ['Cา', 'Cั'], ㅐ: ['แC', 'แC'], ㅑ: ['Cยา', 'Cยั'], ㅒ: ['แCย', 'แCย'], ㅓ: ['Cอ', 'Cอ'], ㅔ: ['เC', 'เC็'], ㅕ: ['Cยอ', 'Cยอ'], ㅖ: ['เCย', 'เCย็'], ㅗ: ['โC', 'C'], ㅘ: ['Cวา', 'Cวั'], ㅙ: ['แCว', 'แCว'], ㅚ: ['เCว', 'เCว็'], ㅛ: ['โCย', 'Cย'], ㅜ: ['Cู', 'Cุ'], ㅝ: ['Cวอ', 'Cวอ'], ㅞ: ['เCว', 'เCว็'], ㅟ: ['Cวี', 'Cวิ'], ㅠ: ['Cยู', 'Cยุ'], ㅡ: ['Cือ', 'Cึ'], ㅢ: ['Cึย', 'Cึย'], ㅣ: ['Cี', 'Cิ'] };
export function thaiHangul(text) {
  return text.split(/([^가-힣]+)/).map((w, i) => i % 2 ? w : word(w)).join('');
  function word(w) {
    const a = [...w].map(c => { const n = c.charCodeAt(0) - 0xAC00; return { l: L[Math.floor(n / 588)], v: V[Math.floor(n % 588 / 28)], f: F[n % 28] }; });
    for (let i = 0; i < a.length; i++) {
      const x = a[i], n = a[i + 1]; if (!x.f) continue;
      if (!n) { x.f = REP[x.f] || x.f; continue; }
      if (n.l === 'ㅇ' && x.f !== 'ㅇ') { // เสียงเลื่อน
        if (x.f === 'ㅎ') x.f = ''; else if (x.f === 'ㄶ' || x.f === 'ㅀ') { n.l = DBL[x.f][0]; x.f = ''; }
        else if (DBL[x.f]) { const d = DBL[x.f]; n.l = d[1] === 'ㅅ' ? 'ㅆ' : d[1]; x.f = d[0]; }
        else { n.l = x.f === 'ㄷ' && n.v === 'ㅣ' ? 'ㅈ' : x.f === 'ㅌ' && n.v === 'ㅣ' ? 'ㅊ' : x.f; x.f = ''; }
        n.link = 1; continue;
      }
      if (/[ㅎㄶㅀ]/.test(x.f) && ASP[n.l]) { n.l = ASP[n.l]; x.f = x.f === 'ㅎ' ? '' : DBL[x.f][0]; continue; }
      if (n.l === 'ㅎ') { const r = REP[x.f] || x.f, p = x.f === 'ㅈ' || x.f === 'ㄵ' ? 'ㅊ' : { ㄱ: 'ㅋ', ㄷ: 'ㅌ', ㅂ: 'ㅍ' }[r]; if (p) { n.l = p; x.f = x.f === 'ㄵ' ? 'ㄴ' : ''; continue; } }
      x.f = REP[x.f] || x.f;
      if ('ㄴㅁ'.includes(n.l)) x.f = { ㄱ: 'ㅇ', ㄷ: 'ㄴ', ㅂ: 'ㅁ' }[x.f] || x.f;
      if (n.l === 'ㄹ') { if (x.f === 'ㄴ' || x.f === 'ㄹ') { x.f = 'ㄹ'; n.l = 'll'; } else if ('ㅁㅇ'.includes(x.f)) n.l = 'ㄴ'; else { x.f = { ㄱ: 'ㅇ', ㄷ: 'ㄴ', ㅂ: 'ㅁ' }[x.f]; n.l = 'ㄴ'; } }
      else if (x.f === 'ㄹ' && n.l === 'ㄴ') n.l = 'll';
      if ('ㄱㄷㅂ'.includes(x.f) && TENSE[n.l]) n.l = TENSE[n.l];
    }
    return a.map((x, i) => {
      let c = x.l === 'll' ? 'ล' : KI[x.l]; const p = a[i - 1];
      if (p && VOICED[x.l] && (!p.f || 'ㄴㅁㅇㄹ'.includes(p.f))) c = VOICED[x.l];
      if ('ㅅㅆ'.includes(x.l) && 'ㅣㅟ'.includes(x.v)) c = 'ช';
      let t = KV[x.v][x.f ? 1 : 0];
      if (x.l === 'ㅇ') { // ไม่มีพยัญชนะต้น: ย ว เป็นตัวต้นเอง
        t = { ㅑ: ['ยา', 'ยั'], ㅕ: ['ยอ', 'ยอ'], ㅛ: ['โย', 'ย'], ㅠ: ['ยู', 'ยุ'], ㅖ: ['เย', 'เย็'], ㅒ: ['แย', 'แย'], ㅘ: ['วา', 'วั'], ㅝ: ['วอ', 'วอ'], ㅙ: ['แว', 'แว'], ㅚ: ['เว', 'เว็'], ㅞ: ['เว', 'เว็'], ㅟ: ['วี', 'วิ'], ㅗ: ['โอ', 'อ'], ㅓ: ['ออ', 'ออ'] }[x.v]?.[x.f ? 1 : 0] || t;
        if (x.v === 'ㅗ' && x.f) t = 'โอ';
      }
      return t.replace('C', c) + (KF[x.f] || '');
    }).join('');
  }
}

// ---------- อังกฤษ (จาก IPA) ----------
const EC = { p: 'พ', b: 'บ', t: 'ท', d: 'ด', k: 'ค', g: 'ก', f: 'ฟ', v: 'ว', θ: 'ธ', ð: 'ด', s: 'ซ', z: 'ซ', ʃ: 'ช', ʒ: 'ช', tʃ: 'ช', dʒ: 'จ', m: 'ม', n: 'น', l: 'ล', r: 'ร', w: 'ว', j: 'ย', h: 'ฮ', ŋ: 'ง' };
const EF = { p: 'พ', b: 'บ', t: 'ท', d: 'ด', k: 'ก', g: 'ก', f: 'ฟ', v: 'ฟ', θ: 'ธ', ð: 'ด', s: 'ส', z: 'ซ', ʃ: 'ช', ʒ: 'ช', tʃ: 'ช', dʒ: 'จ', m: 'ม', n: 'น', l: 'ล', r: 'ร์', ŋ: 'ง' };
const EV = { iː: ['Cี', 'Cี'], ɪ: ['Cิ', 'Cิ'], eɪ: ['เC', 'เC'], ɛ: ['เCะ', 'เC็'], æ: ['แC', 'แC'], ɑː: ['Cา', 'Cา'], ʌ: ['Cะ', 'Cั'], ə: ['เCอะ', 'เCิ'], ɜː: ['เCอร์', 'เCิร์'], ɔː: ['Cอ', 'Cอ'], oʊ: ['โC', 'โC'], ʊ: ['Cุ', 'Cุ'], uː: ['Cู', 'Cู'], aɪ: ['ไC', 'ไC'], aʊ: ['Cาว', 'Cาว'], ɔɪ: ['Cอย', 'Cอย'] };
const CL = new Set(['pr', 'pl', 'br', 'bl', 'tr', 'dr', 'kr', 'kl', 'gr', 'gl', 'fr', 'fl', 'θr', 'kw', 'tw', 'sw', 'sl', 'sm', 'sn', 'sp', 'st', 'sk', 'spr', 'str', 'skr', 'spl', 'skw', 'ʃr', 'kj', 'mj', 'fj', 'bj', 'pj', 'hj', 'vj', 'nj', 'tj', 'dj', 'gw']);
const EW = { the: 'เดอะ', headache: 'เฮดเอค', nah: 'แน', beg: 'เบก', pardon: 'พาร์เดิน', quieter: 'ไควเอ็ทเทอร์', "you're": 'ยัวร์', starving: 'สตาร์วิ่ง', annoying: 'อะนอยอิ้ง', disgusting: 'ดิสกัสติ้ง', stomachache: 'สตอมัคเอค', toothache: 'ทูธเอค', diarrhea: 'ไดอะเรีย', carsick: 'คาร์ซิค', expensive: 'เอ็กซ์เพนซีฟ', eaten: 'อีทเท็น', hurts: 'เฮิร์ทส์', already: 'ออลเรดี', weather: 'เวเธอร์', a: 'อะ', an: 'แอน', to: 'ทู', of: 'ออฟ', i: 'ไอ', you: 'ยู', and: 'แอนด์', is: 'อิส', are: 'อาร์', hello: 'เฮลโล', thank: 'แธงก์', thanks: 'แธงกส์', can: 'แคน', for: 'ฟอร์', this: 'ดิส', that: 'แดท', please: 'พลีส', very: 'เวรี', do: 'ดู', does: 'ดัส', how: 'ฮาว', who: 'ฮู', was: 'วอส', were: 'เวอร์', your: 'ยัวร์', they: 'เดย์', there: 'แดร์', where: 'แวร์', my: 'มาย', no: 'โน', from: 'ฟรอม', some: 'ซัม', come: 'คัม', love: 'เลิฟ', money: 'มันนี่', pleasure: 'เพลเชอร์', with: 'วิธ', have: 'แฮฟ', welcome: 'เวลคัม', today: 'ทูเดย์', tomorrow: 'ทูมอร์โรว์', tonight: 'ทูไนท์', together: 'ทูเก็ทเธอร์', good: 'กู๊ด', on: 'ออน', what: 'วอท', hotel: 'โฮเทล', 'wi-fi': 'ไวไฟ', tv: 'ทีวี', "i'm": 'ไอม์', "i'll": 'ไอล์', "i'd": 'ไอด์', "i've": 'ไอฟ์', "can't": 'แคนท์', "don't": 'โดนท์', "doesn't": 'ดัสซึนท์', "didn't": 'ดิดึนท์', "it's": 'อิทส์', "won't": 'โวนท์', "let's": 'เล็ทส์', "that's": 'แดทส์', "what's": 'วอทส์', "there's": 'แดร์ส' };
export function thaiIPA(ipa, word = '') {
  if (EW[word.toLowerCase()]) return EW[word.toLowerCase()];
  let s = ipa.replace(/[\/\[\]ˈˌ.()͡‿ˑ\u0329\u032F\u0303ʰ ̯̩]/g, '').replace(/[ɹɾɻ]/g, m => m === 'ɾ' ? 't' : 'r').replace(/ʔ/g, 't').replace(/ɡ/g, 'g').replace(/ɫ/g, 'l').replace(/ʍ/g, 'w').replace(/:/g, 'ː')
    .replace(/ɝ|ɚ/g, 'ɜː').replace(/ɜr|ɜːr|ər/g, 'ɜː').replace(/ɜ(?!ː)/g, 'ɜː').replace(/[ɒɑ]ː?/g, m => m[0] === 'ɒ' ? 'ɔː' : 'ɑː').replace(/ɔ(?![ːɪ])/g, 'ɔː').replace(/əʊ|oː|o(?!ʊ)/g, 'oʊ').replace(/eː|e(?!ɪ)/g, 'ɛ').replace(/a(?![ɪʊ])ː?/g, 'æ').replace(/[ɐɵ]/g, 'ə').replace(/ᵻ|ɨ/g, 'ɪ').replace(/ɪə/g, 'ɪr').replace(/ʉ/g, 'u').replace(/i(?!ː)/g, 'iː').replace(/u(?!ː)/g, 'uː').replace(/oʊr/g, 'ɔːr').replace(/ɛɜː/g, 'ɛr').replace(/iːɜː|ɪɜː/g, 'ɪr').replace(/[uʊ]ː?ɜː/g, 'ʊr');
  if (/o/i.test(word)) s = s.replace(/ɑː(?!r)/g, 'ɔː');
  const tok = s.match(/tʃ|dʒ|eɪ|oʊ|aɪ|aʊ|ɔɪ|iː|uː|ɑː|ɔː|ɜː|[ɪɛæʌəʊ]|[pbtdkgfvθðszʃʒmnlrwjhŋ]/g); if (!tok) return '';
  const vi = tok.map((t, i) => EV[t] ? i : -1).filter(i => i >= 0); if (!vi.length) return '';
  const syl = vi.map(i => ({ v: tok[i], on: [], co: [] })); syl[0].on = tok.slice(0, vi[0]);
  for (let q = 0; q < vi.length; q++) {
    const mid = tok.slice(vi[q] + 1, vi[q + 1] ?? tok.length);
    if (q === vi.length - 1) { syl[q].co = mid; break; }
    let k = mid.length ? mid.length - 1 : 0; if (mid.length > 1 && CL.has(mid.slice(-2).join('')) ) k = mid.length - 2; if (mid[k] === 'ŋ') k++;
    syl[q].co = mid.slice(0, k); syl[q + 1].on = mid.slice(k);
    if (!k && mid.length === 1 && 'ɛʌæ'.includes(syl[q].v) && 'mnlŋ'.includes(mid[0])) syl[q].co = [mid[0]]; // many -> เม็น-นี
  }
  return syl.map(({ v, on, co }, si) => {
    if (v === 'ə' && on.length === 1 && on[0] === 'ʃ' && co.join('') === 'n') return 'ชัน';
    if (v === 'ə' && si === 0 && syl.length > 1 && co.length === 1 && 'mn'.includes(co[0])) return (EC[on[0]] || 'อ') + 'ั' + EF[co[0]];
    if (on[0] === 's' && on.length > 1) { const rest = on.slice(1); return 'ส' + render(v, rest, co, true); }
    return render(v, on, co);
  }).join('').replace(/์์/g, '์');
  function render(v, on, co, afterS) {
    const c = on.map((x, i) => afterS && i === 0 ? ({ p: 'ป', t: 'ต', k: 'ก' }[x] || EC[x]) : EC[x]).join('') || 'อ';
    let cc = [...co]; if (cc[0] === 'r' && cc.length > 1) { cc.shift(); if (v === 'ɑː' || v === 'ɔː') return build(v, c, cc); return build(v, c, ['r', ...cc]); }
    return build(v, c, cc);
  }
  function build(v, c, co) {
    let fin = co.map(x => EF[x] || ''), cl = co.length ? 1 : 0;
    if (v === 'ə' && co.length && co[0] !== 'r') { const t = { n: 'เCิน', m: 'เCิม', l: 'เCิล' }[co[0]]; if (t) return t.replace('C', c) + tail(fin.slice(1)); }
    if (v === 'ə' && !co.length) return c === 'อ' ? 'อะ' : c.length > 1 ? 'เ' + c + 'อะ' : c + 'ะ';
    if (v === 'ɜː' && co.length) return co.length === 1 ? 'เ' + c + 'ิร์' + fin[0].replace(/์$/, '') : 'เ' + c + 'ิ' + fin[0] + tail(fin.slice(1));
    if (v === 'ɑː' && co[0] === 'r' && co.length === 1) return c + 'าร์';
    if (v === 'ɔː' && co[0] === 'r' && co.length === 1) return c + 'อร์';
    if (v === 'aʊ' && co[0] === 'n') return c + 'าวน์' + tail(fin.slice(1));
    let b = EV[v][cl].replace('C', c);
    if (!co.length) return b;
    if (/^(ไ|.*าว$|.*อย$|.*ร์$)/.test(b)) return b + fin.map(x => x.replace(/์$/, '') + '์').join('');
    if (v === 'ɛ' && co[0] === 'r') return 'แ' + c + 'ร์' + tail(fin.slice(1));
    if (v === 'ɪ' && co[0] === 'r') return 'เ' + c + 'ียร์' + tail(fin.slice(1));
    return b + fin[0] + tail(fin.slice(1));
  }
  function tail(a) { return a.map(x => x.replace(/์$/, '') + '์').join(''); }
}
