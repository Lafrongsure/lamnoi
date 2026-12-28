// ลำดับขีดของตัวจีนและญี่ปุ่น: ภาพเคลื่อนไหว + ภาพนิ่งทีละขีด
// จีน [เส้นขอบ, แกน] (Make Me a Hanzi)  ญี่ปุ่น = แกนเส้น (KanjiVG) ลำดับของสองภาษาไม่เหมือนกันบางตัว จึงแยกข้อมูล
const N = { zh: 32, ja: 8 }, NS = 'http://www.w3.org/2000/svg', got = {};
export const FILES = Object.entries(N).flatMap(([l, n]) => Array.from({ length: n }, (_, i) => `data/s/${l}${i}.json`));
const RE = { zh: /[\u3400-\u9FFF]/, ja: /[\u3005\u3041-\u3096\u30A1-\u30FA\u30FC\u3400-\u9FFF]/ };
export const chars = (t, l) => RE[l] ? [...new Set([...t].filter(c => RE[l].test(c)))] : [];
const load = f => (got[f] ||= fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.json(); }).catch(e => { delete got[f]; throw e; }));
const get = async (c, l) => (await load(`data/s/${l}${c.codePointAt(0) % N[l]}.json`))[c];
const s = (tag, a = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); e.append(...kids); return e; };
const h = (tag, a = {}, ...kids) => { const e = Object.assign(document.createElement(tag), a); e.append(...kids); return e; };
const axis = m => { let [x, y] = m, d = `M${x} ${y}`; for (let i = 2; i < m.length; i += 2) d += `L${x += m[i]} ${y += m[i + 1]}`; return d; };
let uid = 0;
// หนึ่งช่อง: ขีด 1..n วาดแล้ว ขีดที่ n เป็นสีเน้น ที่เหลือสีจาง
function cell(st, l, n, dot) {
  const zh = l === 'zh', g = s('g', zh ? { transform: 'matrix(1 0 0 -1 0 900)' } : {}), W = zh ? 1024 : 109;
  st.forEach((p, i) => g.append(s('path', { d: zh ? p[0] : p, class: (zh ? 'f ' : 'l ') + (i >= n ? 'no' : i === n - 1 && dot ? 'now' : 'yes') })));
  if (dot && n) { const [x, y] = zh ? st[n - 1][1] : st[n - 1].match(/-?[\d.]+/g).map(Number); g.append(s('circle', { cx: x, cy: y, r: W / 22, class: 'dot' })); }
  return s('svg', { viewBox: `0 0 ${W} ${W}`, 'aria-hidden': 'true' }, s('path', { d: `M${W / 2} 0V${W}M0 ${W / 2}H${W}`, class: 'grid' }), g);
}
export function strokes(text, l) {
  const cs = chars(text, l); if (!cs.length) return null;
  const count = h('span', { className: 'n' }), tabs = h('div', { className: 'stk-t' }), body = h('div'), root = h('section', { className: 'stk' }, h('h2', {}, 'ลำดับขีด', count), tabs, body);
  let run = 0; const slow = matchMedia('(prefers-reduced-motion: reduce)').matches;
  tabs.hidden = cs.length < 2;
  tabs.append(...cs.map(c => h('button', { textContent: c, lang: l, onclick: () => pick(c) })));
  pick(cs[0]); return root;
  async function pick(c) {
    const my = ++run; [...tabs.children].forEach(b => { b.classList.toggle('on', b.textContent === c); b.setAttribute('aria-pressed', b.textContent === c); });
    let st; try { st = await get(c, l); } catch { if (my === run) { count.hidden = true; body.replaceChildren(h('p', { className: 'note', textContent: 'ลำดับขีดยังไม่ได้เก็บลงเครื่อง ต่อเน็ตแล้วเปิดคำนี้อีกครั้ง' })); } return; }
    if (my !== run) return;
    count.hidden = !st; if (!st) return body.replaceChildren(h('p', { className: 'note', textContent: `ยังไม่มีลำดับขีดของ ${c}` }));
    count.textContent = `${st.length} ขีด`;
    const big = h('div', { className: 'stk-b' }), say = h('p', { className: 'note', ariaLive: 'off' });
    const steps = h('div', { className: 'stk-s' }, ...st.map((_, i) => { const b = h('button', { ariaLabel: `ขีดที่ ${i + 1}`, onclick: () => play(i, i + 1) }, cell(st, l, i + 1, true), h('span', { textContent: i + 1 })); return b; }));
    body.replaceChildren(h('div', { className: 'stk-m' }, big, h('div', {}, say, h('button', { className: 'btn', textContent: 'ดูอีกครั้ง', onclick: () => play(0, st.length) }))), steps);
    if (slow) { big.replaceChildren(cell(st, l, st.length)); say.textContent = 'แตะช่องข้างล่างเพื่อดูทีละขีด'; }
    else { // รอให้เลื่อนมาเห็นก่อนค่อยเริ่มวาด
      big.replaceChildren(cell(st, l, 0)); const io = new IntersectionObserver(v => { if (!v.some(x => x.isIntersecting)) return; io.disconnect(); if (my === run) play(0, st.length); }, { threshold: .6 }); io.observe(big);
    }
    async function play(from, to) {
      const id = ++run, zh = l === 'zh', svg = cell(st, l, from), g = svg.lastChild; big.replaceChildren(svg);
      for (let i = from; i < to; i++) {
        say.textContent = `ขีดที่ ${i + 1} จาก ${st.length}`; [...steps.children].forEach((b, k) => b.classList.toggle('on', k === i));
        const line = s('path', { d: zh ? axis(st[i][1]) : st[i], class: zh ? 'ink zh' : 'ink' });
        if (zh) { const k = 'sk' + ++uid; g.append(s('clipPath', { id: k }, s('path', { d: st[i][0] }))); line.setAttribute('clip-path', `url(#${k})`); }
        g.append(line); const L = line.getTotalLength(), W = zh ? 1024 : 109; line.style.strokeDasharray = `${L} ${L * 2 + W}`;
        await line.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 260 + 750 * L / W, easing: 'ease-in-out', fill: 'both' }).finished.catch(() => {});
        await new Promise(r => setTimeout(r, 160)); if (id !== run || !svg.isConnected) return;
        if (to - from > 1) { g.children[i].setAttribute('class', (zh ? 'f' : 'l') + ' yes'); line.remove(); }
      }
      if (to - from > 1) { say.textContent = 'แตะช่องข้างล่างเพื่อดูทีละขีด'; [...steps.children].forEach(b => b.classList.remove('on')); }
    }
  }
}
