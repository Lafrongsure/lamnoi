// เดาคำที่พิมพ์ผิดหรือตกหล่น
// 1) เทียบ "เสียง" ของคำ: ไม่สนวรรณยุกต์ การันต์ สระสั้นยาว และตัวที่ออกเสียงเหมือนกัน (ศ ษ ส / ณ น / ใ ไ)
// 2) ถ้ายังไม่ตรง ยอมให้ผิด 1-2 ตัวอักษรตามความยาวคำ
const MAP = { ศ: 'ซ', ษ: 'ซ', ส: 'ซ', ณ: 'น', ญ: 'ย', ภ: 'พ', ผ: 'พ', ฝ: 'ฟ', ธ: 'ท', ฒ: 'ท', ฑ: 'ท', ถ: 'ท', ฐ: 'ท', ข: 'ค', ฆ: 'ค', ฎ: 'ด', ฏ: 'ต', ฬ: 'ล', ร: 'ล', ฉ: 'ช', ฌ: 'ช', ฮ: 'ห', ใ: 'ไ', 'ี': 'ิ', 'ู': 'ุ', 'ื': 'ึ' };
export const sound = s => s.toLowerCase().replace(/[\s\u200b]/g, '').replace(/เเ/g, 'แ').replace(/ํา/g, 'ำ').replace(/[ก-ฮ][ิุ]?์/g, '').replace(/ไย/g, 'ไ').replace(/รร(?=[ก-ฮ])/g, 'ั').replace(/รร/g, 'ัน').replace(/ำ/g, 'ัม').replace(/[่้๊๋็ฺๆะ]/g, '').replace(/./gu, c => MAP[c] || c).replace(/[ิึ]{2,}/g, 'ิ').replace(/(.)\1+/gu, '$1');
export function dist(a, b, max) { // Damerau: เพิ่ม ลด เปลี่ยน สลับตัวติดกัน
  if (Math.abs(a.length - b.length) > max) return 99;
  let p2, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; let lo = i;
    for (let j = 1; j <= b.length; j++) { let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1); c[j] = v; lo = Math.min(lo, v); }
    if (lo > max) return 99; p2 = p; p = c; }
  return p[b.length];
}
const allow = n => n >= 9 ? 2 : n >= 5 ? 1 : 0;
// หาคำใกล้ที่สุดในรายการ [คำ, เสียง] ถ้ามีหลายคำใกล้เท่ากันถือว่าไม่แน่ใจ ไม่เดา
export function nearest(x, list, exactOnly) {
  const s = sound(x); if (s.length < 2) return null;
  const same = list.filter(e => e[1] === s); if (same.length) return same[0][0];
  const max = exactOnly ? 0 : allow(s.length); if (!max) return null;
  let best = 99, hit = [];
  for (const e of list) { const d = dist(s, e[1], max); if (d > max) continue; if (d < best) { best = d; hit = [e]; } else if (d === best && e[1] !== hit[0][1]) hit.push(e); }
  return hit.length === 1 ? hit[0][0] : null;
}
// วลีหัวท้ายประโยคที่ตัวแปลในเครื่องรู้จัก
const HEAD = ['ไม่อยากกิน', 'อยากกิน', 'อยากดื่ม', 'อยากไปที่', 'อยากไป', 'อยากซื้อ', 'อยากได้', 'อยากดู', 'กำลังหา', 'ไม่ชอบ', 'ไม่ใส่', 'ไม่กิน'];
const TAIL = ['อยู่ที่ไหน', 'อยู่ตรงไหน', 'ซื้อได้ที่ไหน', 'ราคาเท่าไร', 'ราคาเท่าไหร่', 'เท่าไหร่', 'เท่าไร', 'ไปยังไง'];
const close = (a, b) => { const x = sound(a), y = sound(b); return x === y || (y.length >= 5 && dist(x, y, 1) <= 1); };
export function fixEdges(t) {
  const same = (list, ok) => list.some(ok); let r = t.replace(/(?:มัย|ไมย|มั้ยย+|ไหมม+|ไหน่ม|ใหม)$/, 'ไหม');
  if (!same(HEAD, h => r.startsWith(h))) out: for (const h of HEAD) for (const n of [0, 1, -1, 2]) { const k = h.length + n, a = r.slice(0, k); if (r.length > k + 1 && a[0] === h[0] && !/^[ะ-ูๅ็-๎]/.test(r.slice(k)) && close(a, h)) { r = h + r.slice(k); break out; } }
  if (!same(TAIL, h => r.endsWith(h))) out: for (const h of TAIL) for (const n of [0, 1, -1, 2]) { const k = h.length + n, a = r.slice(-k); if (r.length > k + 1 && !/^[ะ-ูๅ็-๎]/.test(a) && close(a, h)) { r = r.slice(0, -k) + h; break out; } }
  return r;
}
export const EDGE = { HEAD: [...HEAD, 'หา', 'แพ้', 'ชอบ', 'ขอ', 'เอา', 'ไป', 'มี'], TAIL: [...TAIL, 'ไหม', 'มั้ย', 'ยังไง', 'ไม่ได้'] };
