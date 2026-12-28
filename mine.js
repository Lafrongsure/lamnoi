// หน้า "ของฉัน": บัตรของฉัน แปลงเงิน ทบทวนคำ (ข้อมูลทั้งหมดอยู่ในเครื่องนี้เท่านั้น)
const LS = ['ja', 'zh', 'ko', 'en'];
const tab = s => s.trim().split('\n').map(l => { const [th, en, zh, ja, ko] = l.split('|'); return { th, en, zh, ja, ko }; });
// ไทย|อังกฤษ|จีน|ญี่ปุ่น|เกาหลี  (เรื่องแพ้อาหาร แก้แล้วให้เจ้าของภาษาตรวจทุกครั้ง)
const ALG = tab(`
กุ้ง|shrimp|虾|えび|새우
ปู|crab|螃蟹|かに|게
หอย|shellfish (clams, oysters)|贝类|貝類|조개류
ปลาหมึก|squid and octopus|鱿鱼和章鱼|いか・たこ|오징어, 문어
ปลา|fish|鱼|魚|생선
ถั่วลิสง|peanuts|花生|ピーナッツ（落花生）|땅콩
ถั่วเปลือกแข็ง|tree nuts (almonds, walnuts, cashews)|坚果（杏仁、核桃、腰果）|ナッツ類（アーモンド、くるみ、カシューナッツ）|견과류(아몬드, 호두, 캐슈너트)
ถั่วเหลือง|soybeans|大豆|大豆|대두(콩)
งา|sesame|芝麻|ごま|참깨
นม|milk and dairy products|牛奶和乳制品|牛乳・乳製品|우유와 유제품
ไข่|eggs|鸡蛋|卵|달걀
แป้งสาลี|wheat (gluten)|小麦（麸质）|小麦（グルテン）|밀(글루텐)
โซบะ|buckwheat|荞麦|そば|메밀`);
const NOT = tab(`
หมู|pork|猪肉|豚肉|돼지고기
เนื้อวัว|beef|牛肉|牛肉|소고기
เนื้อสัตว์ทุกชนิด|any meat|任何肉类|肉類すべて|모든 고기
ของดิบ|raw food|生食|生もの|날음식
แอลกอฮอล์|alcohol|酒精|アルコール|술
ของเผ็ด|spicy food|辣的食物|辛いもの|매운 음식
ผักชี|coriander|香菜|パクチー|고수
หอมและกระเทียม|onion and garlic|葱和蒜|ねぎ・にんにく|파와 마늘`);
const ILL = tab(`
เบาหวาน|diabetes|糖尿病|糖尿病|당뇨병
ความดันสูง|high blood pressure|高血压|高血圧|고혈압
โรคหัวใจ|heart disease|心脏病|心臓病|심장병
หอบหืด|asthma|哮喘|ぜんそく|천식
ลมชัก|epilepsy|癫痫|てんかん|뇌전증
ตั้งครรภ์|pregnant|怀孕|妊娠中|임신 중`);
const S = Object.fromEntries(tab(`
alg|I have food allergies. I cannot eat anything that contains:|我有食物过敏，不能吃含有以下食材的东西：|食物アレルギーがあります。次の食材が入ったものは食べられません。|저는 음식 알레르기가 있어요. 아래 재료가 들어간 음식은 먹을 수 없어요.
bad|Even a small amount is dangerous for me.|哪怕一点点也很危险。|少量でも危険です。|조금만 들어가도 위험해요.
ask|If you are not sure, please tell me.|如果不确定，请告诉我。|わからない場合は、教えてください。|잘 모르시면 말씀해 주세요.
not|I don't eat:|我不吃：|次のものは食べません。|다음 음식은 먹지 않아요.
go|Please take me to this place.|请带我去这个地方。|ここまでお願いします。|여기로 가 주세요.
med|This is my medical information.|这是我的健康信息。|私の医療情報です。|제 의료 정보입니다.
amb|Please call an ambulance.|请帮我叫救护车。|救急車を呼んでください。|구급차를 불러 주세요.
name|Name|姓名|名前|이름
drug|Drug allergy|药物过敏|薬のアレルギー|약물 알레르기
ill|Medical conditions|健康状况|持病・体の状態|건강 상태
blood|Blood type|血型|血液型|혈액형
tel|Emergency contact|紧急联系人|緊急連絡先|비상 연락처`).map(r => [r.th, r]));
// เบอร์รถพยาบาล (เช็กเมื่อ 28 ธ.ค. 2026)
const TEL = { ja: [['ญี่ปุ่น', '119']], zh: [['จีน', '120'], ['ไต้หวัน', '119'], ['ฮ่องกง', '999'], ['มาเก๊า', '999']], ko: [['เกาหลีใต้', '119']], en: [['สิงคโปร์', '995'], ['มาเลเซีย', '999'], ['ยุโรป (EU)', '112'], ['อังกฤษ', '999'], ['สหรัฐ แคนาดา', '911']] };

export function cards(x) { // คืนกล่องสรุปสำหรับหน้า "ของฉัน"
  const { el, store, show, dlg, say, thai } = x; let me = store.get('me', {});
  const any = () => ['alg', 'not', 'ill'].some(k => me[k]?.length) || ['name', 'hotel', 'drug', 'tel'].some(k => me[k]);
  const bar = back => el('div', { className: 'x-row' }, back ? el('button', { textContent: '‹ แก้ข้อมูล', onclick: back }) : el('span'), el('button', { textContent: 'ปิด', onclick: () => dlg.close() }));
  const root = el('div', { className: 'mine' });
  function draw() {
    root.replaceChildren(el('h2', { textContent: 'บัตรของฉัน' }), el('p', { className: 'note', textContent: any() ? 'ยื่นให้ร้าน คนขับ หรือหมอดูได้เลย ใช้ได้ตอนไม่มีเน็ต' : 'กรอกครั้งเดียวว่าแพ้อะไร ไม่กินอะไร พักที่ไหน แล้วยื่นให้เขาดูเป็นภาษานั้นได้เลย' }),
      el('div', { className: 'go' }, (me.alg?.length || me.not?.length) && b('ร้านอาหาร', 'food'), me.hotel && b('แท็กซี่ไปที่พัก', 'taxi'), (['drug', 'name', 'blood', 'tel'].some(k => me[k]) || me.ill?.length || me.alg?.length) && b('หาหมอ', 'med'), el('button', { className: 'btn sos', textContent: 'ฉุกเฉิน ต้องการรถพยาบาล', onclick: () => view('sos') })),
      el('button', { className: any() ? 'lnk' : 'btn main wide', textContent: any() ? 'แก้ข้อมูลในบัตร' : 'ทำบัตรของฉัน', onclick: edit }));
  }
  const b = (t, k) => el('button', { className: 'btn main', textContent: t, onclick: () => view(k) });
  function edit() {
    const d = structuredClone(me), chips = (k, list) => el('div', { className: 'chips' }, list.map(r => { const c = el('button', { type: 'button', textContent: r.th, onclick: () => { const s = new Set(d[k] || []); s.has(r.th) ? s.delete(r.th) : s.add(r.th); d[k] = list.map(q => q.th).filter(q => s.has(q)); on(); } }), on = () => { const v = !!d[k]?.includes(r.th); c.classList.toggle('on', v); c.setAttribute('aria-pressed', v); }; on(); return c; }));
    const f = (k, label, ph, area) => el('label', { className: 'fld' }, label, el(area ? 'textarea' : 'input', { value: d[k] || '', placeholder: ph, rows: 3, oninput: e => (d[k] = e.target.value) }));
    const bad = el('input', { type: 'checkbox', checked: !!d.bad, onchange: e => (d.bad = e.target.checked) }), bt = el('select', { onchange: e => (d.blood = e.target.value) }, ['', 'A', 'B', 'AB', 'O'].map(v => el('option', { value: v, textContent: v || 'ไม่ระบุ' }))); bt.value = d.blood || '';
    show(dlg, bar(), el('h1', { textContent: 'บัตรของฉัน' }), el('p', { className: 'note', textContent: 'กรอกเท่าที่อยากใช้ ข้อมูลเก็บในเครื่องนี้เท่านั้น ไม่ได้ส่งไปไหน' }),
      el('h2', { textContent: 'แพ้อาหาร' }), chips('alg', ALG), el('label', { className: 'chk' }, bad, 'แพ้หนัก กินนิดเดียวก็อันตราย'),
      el('h2', { textContent: 'ไม่กิน' }), chips('not', NOT),
      el('h2', { textContent: 'ที่พัก' }), f('hotel', 'ชื่อและที่อยู่ คัดลอกจากหน้าจองมาวางเป็นภาษาของประเทศนั้น', '〒160-0022 東京都新宿区…', 1),
      el('h2', { textContent: 'เผื่อต้องหาหมอ' }), f('name', 'ชื่อตามพาสปอร์ต (ภาษาอังกฤษ)', 'Somying Jaidee'), f('drug', 'แพ้ยา (ชื่อยาภาษาอังกฤษ)', 'Penicillin'), el('p', { className: 'lab', textContent: 'โรคประจำตัว' }), chips('ill', ILL), el('label', { className: 'fld' }, 'กรุ๊ปเลือด', bt), f('tel', 'เบอร์ติดต่อฉุกเฉิน', '+66 81 234 5678'),
      el('button', { className: 'btn main wide', textContent: 'บันทึก', onclick: () => { for (const k in d) if (typeof d[k] === 'string') d[k] = d[k].trim(); me = d; store.set('me', me); draw(); dlg.close(); } }),
      Object.keys(me).length ? el('button', { className: 'lnk2', textContent: 'ลบข้อมูลทั้งหมด', onclick: e => { if (e.target.dataset.sure) { me = {}; store.set('me', me); draw(); dlg.close(); } else { e.target.dataset.sure = 1; e.target.textContent = 'แตะอีกครั้งเพื่อลบ'; } } }) : '');
  }
  function view(kind, l = LS.includes(x.lang()) ? x.lang() : store.get('cardl', 'ja')) {
    store.set('cardl', l); const read = [], line = (k, big) => { read.push(S[k][l]); return el('p', { className: big ? 'c-h' : 'c-p', lang: l, textContent: S[k][l] }); };
    const comma = l === 'en' || l === 'ko' ? ', ' : '、', full = l === 'en' || l === 'ko' ? '. ' : '。';
    const list = (k, all) => { const on = all.filter(r => me[k]?.includes(r.th)); read.push(on.map(r => r[l]).join(comma) + full); return el('ul', { className: 'c-l' }, on.map(r => el('li', {}, el('b', { lang: l, textContent: r[l] }), el('small', { textContent: r.th })))); };
    const row = (k, v) => v && (k !== 'tel' && read.push(S[k][l] + comma + v + full), 1) && el('p', { className: 'c-k' }, el('span', { lang: l, textContent: S[k][l] }), el('b', { lang: l, textContent: v }));
    const body = kind === 'food' ? [me.alg?.length && [line('alg', 1), list('alg', ALG), me.bad && el('div', { className: 'c-w' }, line('bad')), line('ask')], me.not?.length && [line('not', 1), list('not', NOT)]]
      : kind === 'taxi' ? [line('go', 1), el('p', { className: 'c-a', textContent: me.hotel })]
      : [kind === 'sos' && line('amb', 1), (kind === 'med' || any()) && line('med', 1), row('name', me.name), row('drug', me.drug), row('ill', ILL.filter(r => me.ill?.includes(r.th)).map(r => r[l]).join(comma)), me.alg?.length && [line('alg'), list('alg', ALG)], row('blood', me.blood), row('tel', me.tel)];
    show(dlg, bar(edit), el('div', { className: 'chips seg' }, LS.map(q => el('button', { textContent: x.LANG[q], className: q === l ? 'on' : '', onclick: () => view(kind, q) }))), kind === 'sos' ? el('div', { className: 'call' }, el('div', { className: 'go' }, TEL[l].map(([c, n]) => el('a', { className: 'btn', href: 'tel:' + n, textContent: `โทร ${n} (${c})` }))), el('p', { className: 'note', textContent: 'เลือกประเทศที่อยู่ตอนนี้ แตะเพื่อโทร หรือยื่นข้อความข้างล่างให้คนแถวนั้นช่วยเรียกให้' })) : '', el('div', { className: 'card' }, ...body.flat(3).filter(Boolean)),
      el('button', { className: 'btn wide', textContent: 'อ่านออกเสียงให้เขาฟัง', onclick: () => say(read.join(l === 'en' || l === 'ko' ? ' ' : ''), l) }));
  }
  draw(); return root;
}

// ---- แปลงเงินเป็นบาท ----
// เรตตั้งต้น 28 ธ.ค. 2026 (บาทต่อ 1 หน่วย) ใช้จนกว่าจะต่อเน็ตแล้วได้เรตใหม่
const BASE = { d: '2026-12-28', r: { jpy: .2099, cny: 5.099, krw: .0255, usd: 34.0855, eur: 36.4088, gbp: 43.5069, hkd: 4.3486, twd: 1.031, sgd: 26.2042, myr: 8.198, vnd: .0013, lak: .0015 } };
const CUR = { jpy: 'เยน', cny: 'หยวน', krw: 'วอน', usd: 'ดอลลาร์สหรัฐ', eur: 'ยูโร', gbp: 'ปอนด์', hkd: 'ดอลลาร์ฮ่องกง', twd: 'ดอลลาร์ไต้หวัน', sgd: 'ดอลลาร์สิงคโปร์', myr: 'ริงกิต', vnd: 'ดอง', lak: 'กีบ' };
let rate = BASE;
const fmt = n => n >= 100 ? Math.round(n).toLocaleString('en-US') : n >= 1 ? n.toFixed(n < 10 ? 2 : 1).replace(/\.0+$/, '') : n.toPrecision(2);
export async function freshRate(store) {
  rate = store.get('rate', BASE); if (rate.d < BASE.d) rate = BASE; if (!navigator.onLine || Date.now() - (rate.at || 0) < 12 * 36e5) return;
  for (const u of ['https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/thb.json', 'https://latest.currency-api.pages.dev/v1/currencies/thb.json']) try {
    const q = await fetch(u); if (!q.ok) continue; const j = await q.json(), r = {}; for (const c in CUR) { const v = 1 / j.thb[c]; if (!(v > 0) || !isFinite(v)) throw 0; r[c] = v; }
    rate = { d: j.date, r, at: Date.now() }; store.set('rate', rate); return;
  } catch {}
}
const day = d => new Date(d + 'T12:00').toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
// หาราคาในข้อความ: "1200 เยน" "¥980" "3,000원" -> [{ n, c }]
const NUM = '(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)';
const AFTER = [['jpy', '円|เยน|yen|jpy'], ['cny', '元|块|人民币|หยวน|yuan|rmb|cny'], ['krw', '원|วอน|won|krw'], ['hkd', 'ดอลลาร์ฮ่องกง|hkd'], ['twd', 'ดอลลาร์ไต้หวัน|twd|ntd'], ['sgd', 'ดอลลาร์สิงคโปร์|sgd'], ['usd', 'ดอลลาร์|ดอล|เหรียญ|dollars?|bucks|usd'], ['eur', 'ยูโร|euros?|eur|€'], ['gbp', 'ปอนด์|gbp'], ['myr', 'ริงกิต|myr'], ['vnd', 'ดอง|vnd|₫'], ['lak', 'กีบ|lak|₭']];
const BEFORE = [['krw', '₩'], ['hkd', 'HK\\$'], ['twd', 'NT\\$'], ['sgd', 'S\\$'], ['usd', '(?:US)?\\$'], ['eur', '€'], ['gbp', '£'], ['yen', '[¥￥]']];
export function prices(t, langs) {
  const s = t.replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/，/g, ','), out = [], used = [];
  const add = (m, c) => { const a = m.index, z = a + m[0].length; if (used.some(([p, q]) => a < q && z > p)) return; used.push([a, z]); const n = +m[1].replace(/,/g, ''); if (n > 0) out.push({ n, c }); };
  for (const [c, k] of BEFORE) for (const m of s.matchAll(new RegExp(k + '\\s?' + NUM, 'gi'))) add(m, c === 'yen' ? (langs.includes('zh') ? 'cny' : 'jpy') : c);
  for (const [c, k] of AFTER) for (const m of s.matchAll(new RegExp(NUM + '\\s?(?:' + k + ')(?![a-z])', 'gi'))) add(m, c);
  return out.slice(0, 4).map(p => ({ ...p, b: p.n * rate.r[p.c], text: `${p.n.toLocaleString('en-US')} ${CUR[p.c]} ≈ ${fmt(p.n * rate.r[p.c])} บาท` }));
}
export const rateNote = () => `เรตกลางวันที่ ${day(rate.d)} แลกจริงหรือรูดบัตรอาจต่างเล็กน้อย`;
export function money(x) {
  const { el, store } = x, inp = el('input', { inputMode: 'decimal', placeholder: '0', ariaLabel: 'จำนวนเงิน' }), sel = el('select', { ariaLabel: 'สกุลเงิน' }, Object.entries(CUR).map(([v, t]) => el('option', { value: v, textContent: t }))), out = el('p', { className: 'm-o', role: 'status' }), back = el('p', { className: 'note' }), quick = el('div', { className: 'm-q' });
  sel.value = store.get('cur', { zh: 'cny', ko: 'krw', en: 'usd' }[x.lang()] || 'jpy');
  const go = () => { const r = rate.r[sel.value], n = parseFloat(inp.value.replace(/[^\d.]/g, '')) || 0; out.textContent = n ? `≈ ${fmt(n * r)} บาท` : ''; out.hidden = !n; back.textContent = `100 บาท ≈ ${fmt(100 / r)} ${CUR[sel.value]} · ${rateNote()}`;
    const u = r > 1 ? [10, 50, 100, 500] : r > .1 ? [100, 500, 1000, 5000] : r > .01 ? [1000, 5000, 10000, 50000] : [10000, 50000, 100000, 500000]; quick.replaceChildren(...u.map(v => el('p', {}, el('span', { textContent: v.toLocaleString('en-US') }), el('b', { textContent: `${fmt(v * r)} บาท` })))); };
  inp.oninput = go; sel.onchange = () => { store.set('cur', sel.value); go(); }; go(); freshRate(store).then(go);
  return el('div', { className: 'mine' }, el('h2', { textContent: 'แปลงเงินเป็นบาท' }), el('div', { className: 'm-i' }, inp, sel), out, quick, back);
}

// ---- ทบทวนคำที่บันทึกไว้ ---- จำได้ = เว้นนานขึ้นเรื่อยๆ จำไม่ได้ = เจออีกในรอบนี้
const GAP = [0, 1, 3, 7, 14, 30], id = s => s.l + '|' + s.t;
export function due(saved, store) { const r = store.get('rev', {}), now = Date.now(); return saved.filter(s => s.m && !((r[id(s)]?.at || 0) > now)); }
export function review(x, all) {
  const { el, store, show, dlg, say, saved, thai, done } = x, r = store.get('rev', {}), q = (all ? saved().filter(s => s.m) : due(saved(), store)).sort(() => Math.random() - .5).slice(0, 20), total = q.length; let ok = 0; const missed = new Set();
  const save = (s, good) => { const lv = good ? Math.min(5, (r[id(s)]?.lv || 0) + (missed.has(id(s)) ? 0 : 1)) : 0; r[id(s)] = { lv, at: good ? Date.now() + Math.max(1, GAP[lv]) * 864e5 - 4 * 36e5 : 0 }; store.set('rev', r); };
  const top = () => el('div', { className: 'x-row' }, el('span', { textContent: total ? `${Math.min(ok + 1, total)} / ${total}` : '' }), el('button', { textContent: 'ปิด', onclick: () => dlg.close() }));
  dlg.addEventListener('close', done, { once: true }); next();
  function next() {
    const s = q[0]; if (!s) return show(dlg, el('div', { className: 'x-row' }, el('span'), el('button', { textContent: 'ปิด', onclick: () => dlg.close() })), el('div', { className: 'fc-e' }, el('h1', { textContent: 'ครบแล้ว' }), el('p', { textContent: `ทบทวนไป ${total} คำ` + (missed.size ? ` มี ${missed.size} คำที่ยังไม่แม่น เดี๋ยวพรุ่งนี้เจอกันอีก` : ' จำได้หมดเลย') }), el('button', { className: 'btn main wide', textContent: 'เสร็จ', onclick: () => dlg.close() })));
    const tr = thai(s.t, s.l), ans = el('div', { hidden: true }, s.r && el('p', { className: 'rd', textContent: s.r }), tr && !s.r?.includes(tr) ? el('p', { className: 'tha big', textContent: tr }) : '', el('p', { className: 'fc-m', textContent: s.m })), open = el('button', { className: 'btn main wide', textContent: 'ดูคำตอบ' });
    const pick = el('div', { className: 'two', hidden: true }, el('button', { className: 'btn', textContent: 'ยังไม่ได้', onclick: () => { missed.add(id(s)); save(s, false); q.push(q.shift()); next(); } }), el('button', { className: 'btn main', textContent: 'จำได้', onclick: () => { save(s, true); q.shift(); ok++; next(); } }));
    open.onclick = () => { ans.hidden = pick.hidden = false; open.hidden = true; say(s.t, s.l); };
    show(dlg, top(), el('div', { className: 'fc' }, el('p', { className: 'fc-t', lang: s.l, textContent: s.t }), ans), open, pick);
  }
}
