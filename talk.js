// คุยกันสองคน: จอครึ่งบนหันหาอีกฝ่าย ครึ่งล่างเป็นของเรา ต่างคนต่างกดพูดภาษาตัวเอง
const UI = {
  th: { say: 'พูด', stop: 'หยุด', type: 'พิมพ์', hint: '', wait: 'รอสักครู่…', hear: 'กำลังฟัง พูดได้เลย', tr: 'กำลังแปล…', none: 'ไม่ได้ยินเสียง ลองอีกครั้ง', kb: 'ใช้ไมค์ไม่ได้ พิมพ์แทนได้เลย', net: 'ประโยคนี้ต้องใช้เน็ตแปล', send: 'แปล', back: 'กลับ', again: 'ฟังอีกครั้ง' },
  en: { say: 'Speak', stop: 'Stop', type: 'Type', hint: 'Tap "Speak" and talk in English', wait: 'One moment…', hear: 'Listening, go ahead', tr: 'Translating…', none: "I didn't hear anything. Please try again", kb: 'Microphone unavailable. Please type', net: 'This needs an internet connection', send: 'Translate', back: 'Back', again: 'Play again' },
  zh: { say: '说话', stop: '停止', type: '打字', hint: '点一下“说话”，然后说中文', wait: '请稍等…', hear: '正在听，请说', tr: '正在翻译…', none: '没听到声音，请再试一次', kb: '麦克风不能用，请打字', net: '这句话需要联网翻译', send: '翻译', back: '返回', again: '再听一次' },
  ja: { say: '話す', stop: '停止', type: '入力', hint: '「話す」を押して日本語で話してください', wait: '少々お待ちください…', hear: '聞いています。どうぞ', tr: '翻訳中…', none: '聞き取れませんでした。もう一度お願いします', kb: 'マイクが使えません。文字で入力してください', net: 'この文の翻訳にはネット接続が必要です', send: '翻訳', back: '戻る', again: 'もう一度聞く' },
  ko: { say: '말하기', stop: '중지', type: '입력', hint: '"말하기"를 누르고 한국어로 말씀하세요', wait: '잠시만요…', hear: '듣고 있어요. 말씀하세요', tr: '번역 중…', none: '소리가 안 들려요. 다시 해 주세요', kb: '마이크를 쓸 수 없어요. 입력해 주세요', net: '이 문장은 인터넷이 필요해요', send: '번역', back: '뒤로', again: '다시 듣기' },
};
const MIC = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg> ';
// x = เครื่องมือจาก app.js: el, store, say, listen, translate, reading, LANG
export function talk(root, x) {
  const { el, store, LANG } = x; let them = store.get('tk', 'ja'), flip = store.get('tkflip', matchMedia('(pointer:coarse)').matches), live = null, job = 0;
  const pane = who => {
    const l = () => who === 'me' ? 'th' : them, u = () => UI[l()];
    const txt = el('p', { className: 'tk-t' }), rd = el('p', { className: 'tk-r' }), sub = el('p', { className: 'tk-s' }), st = el('p', { className: 'tk-n' }), bS = el('button', { className: 'tk-say' }), bT = el('button', { className: 'btn' }), bA = el('button', { className: 'btn', hidden: true });
    const inp = el('textarea', { rows: 2 }), bG = el('button', { className: 'btn main' }), bB = el('button', { className: 'btn' }), cap = el('p', { className: 'tk-c', lang: 'th' }), form = el('div', { className: 'tk-f', hidden: true }, cap, inp, el('div', { className: 'tk-b' }, bB, bG));
    const how = who === 'me' ? el('ol', { className: 'tk-h' }) : null, thai = t => who === 'them' ? el('small', { lang: 'th', textContent: t }) : ''; // ปุ่มฝั่งเขามีไทยกำกับ เจ้าของเครื่องจะได้รู้ว่าปุ่มอะไร
    const box = el('div', { className: 'tk-p ' + who }, el('div', { className: 'tk-m' }, el('div', {}, how, txt, rd, sub, st)), form, el('div', { className: 'tk-b main' }, bS, bT, bA));
    const p = { box, l, note: t => { st.textContent = t; st.hidden = !t; }, set(t, s, spoken) { txt.textContent = t; txt.setAttribute('lang', l()); txt.classList.toggle('long', t.length > 45); rd.textContent = who === 'them' ? x.reading(t, l()) : ''; sub.textContent = s || ''; if (how) how.hidden = !!t; bA.hidden = !spoken; p.last = t; p.note(''); },
      typing(v, n) { form.hidden = !v; cap.textContent = who === 'them' ? `${n ? n + ' ' : ''}ให้อีกฝ่ายพิมพ์ภาษา${LANG[them]}ตรงนี้ แล้วกดปุ่มเขียว` : n || 'พิมพ์ภาษาไทย แล้วกดแปล'; root.classList.toggle('typing', v); box.classList.toggle('on', v); p.note(''); if (v) { inp.value = ''; inp.focus(); } },
      draw(clear) { const w = u(); bS.innerHTML = MIC; bS.append(live === p ? w.stop : w.say, thai(live === p ? 'แตะเมื่อเขาพูดจบ' : `ให้เขาแตะแล้วพูด${LANG[them]}`)); bS.classList.toggle('on', live === p); bT.replaceChildren(w.type, thai('พิมพ์')); bA.replaceChildren(w.again, thai('ฟังซ้ำ')); bG.replaceChildren(w.send, thai('แปลเป็นไทย')); bB.replaceChildren(w.back, thai('กลับ')); if (how) how.replaceChildren(...['แตะ "พูด" แล้วพูดไทย', `ให้เขาอ่านคำแปลภาษา${LANG[them]} แอปจะพูดให้ฟังด้วย`, `พอเขาจะพูด ให้เขาแตะปุ่มไมค์ "${UI[them].say}" ฝั่งเขา (หรือเราแตะให้) คำแปลไทยจะขึ้นตรงนี้`].map(t => el('li', { textContent: t }))); inp.setAttribute('lang', l()); box.setAttribute('lang', l()); if (clear) { p.set('', ''); p.note(w.hint); bA.hidden = true; if (how) how.hidden = false; } } };
    bS.onclick = () => {
      if (live === p) return x.stop(); if (live) return; const other = who === 'me' ? B : A; live = p; both(); p.note(u().wait);
      x.listen(l(), { on: () => p.note(u().hear), part: t => { p.set(t); p.note(u().hear); }, done: t => { live = null; both(); send(p, other, t); }, none: () => { live = null; both(); p.note(u().none); }, keys: err => { live = null; both(); p.typing(true, err === 'service-not-allowed' ? x.dict : 'ใช้ไมค์ไม่ได้'); } });
    };
    bT.onclick = () => { if (!live) p.typing(true); }; bB.onclick = () => { p.typing(false); if (!p.last) p.note(u().hint); };
    bG.onclick = () => { const t = inp.value.trim(); if (!t) return inp.focus(); p.typing(false); send(p, who === 'me' ? B : A, t); };
    bA.onclick = () => p.last && x.say(p.last, l());
    return p;
  };
  async function send(a, b, t) {
    const my = ++job; a.set(t); b.set('', ''); b.note(UI[b.l()].tr);
    try { const r = await x.translate(t, a.l(), b.l()); if (my !== job) return; b.set(r, '', true); x.say(r, b.l()); }
    catch { if (my === job) { b.note(''); a.note(UI[a.l()].net); if (a === B) A.note('ประโยคของเขาต้องใช้เน็ตแปล'); } }
  }
  const A = pane('me'), B = pane('them'), both = c => { A.draw(c); B.draw(c); };
  const sel = el('select', { ariaLabel: 'ภาษาของอีกฝ่าย', onchange: e => { them = e.target.value; store.set('tk', them); job++; both(true); } }); for (const k of ['ja', 'zh', 'ko', 'en']) sel.append(el('option', { value: k, textContent: 'อีกฝ่ายพูด' + LANG[k] })); sel.value = them;
  const turn = el('button', { className: 'btn', onclick: () => { flip = !flip; store.set('tkflip', flip); face(); } }), face = () => { root.classList.toggle('flip', flip); turn.textContent = flip ? 'ไม่กลับหัว' : 'กลับหัวให้เขาอ่าน'; };
  root.className = 'tk'; root.replaceChildren(B.box, el('div', { className: 'tk-bar' }, sel, turn), A.box); face(); both(true);
}
