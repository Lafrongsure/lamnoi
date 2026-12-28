// หน้าติดตั้ง: รู้เองว่าเปิดจากที่ไหน แล้วบอกขั้นตอนให้ตรงเครื่อง
const ua = navigator.userAgent;
const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const android = /Android/.test(ua);
export const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const place = installed ? 'app' : /\bLine\//i.test(ua) ? 'line' : /FBAN|FBAV|Instagram|TikTok|musical_ly|Bytedance|Messenger|Twitter/i.test(ua) ? 'inapp' : ios ? 'ios' : android ? 'android' : 'desktop';
const URL0 = location.origin + location.pathname.replace(/index\.html$/, '');
const EXT = URL0 + '?openExternalBrowser=1';
// เปิดใน LINE: ส่งต่อไป Safari/Chrome ทันที ไม่ต้องให้กด (ทำครั้งเดียว กันวนซ้ำ)
export const jump = place === 'line' && !new URLSearchParams(location.search).has('openExternalBrowser');
if (jump) location.replace(EXT);
let prompt = null; const waiting = new Set();
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; waiting.forEach(f => f()); });

const ICON = {
  share: '<path d="M12 15V3m0 0L8 7m4-4 4 4M6 11H5v10h14V11h-1"/>',
  dots: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  vdots: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
  add: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
const step = (...rows) => `<ol class="steps">${rows.map(r => `<li><div>${r}</div></li>`).join('')}</ol>`;
const opened = '<img src="icon-192.png" alt="" width="34" height="34"> เปิดจากไอคอนนี้บนหน้าจอโฮม';

// Safari ย้ายปุ่มแชร์ทุกรุ่น: วาดแถบล่างของรุ่นนั้น แล้ววงปุ่มที่ต้องกด
const ver = +(ua.match(/Version\/(\d+)/) || [])[1] || 0, safari = ios && ver && !/CriOS|FxiOS|EdgiOS|GSA/.test(ua);
const bar = (l, r, hit) => `<span class="bar" aria-hidden="true"><i>‹</i><span>${l ? `<em class="${hit === 'l' ? 'hit' : ''}">${ic(l)}</em>` : ''}<b>github.io</b><u>↻</u></span><i class="${hit === 'r' ? 'hit' : ''}">${r}</i></span>`;
const tabs = '<svg class="ic" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
// ลูกศรชี้ปุ่มจริงที่ขอบล่างของจอ (x = % จากซ้าย)
const arrow = x => `<div class="arrow" style="left:${x}%" aria-hidden="true"><svg viewBox="0 0 24 34" width="34" height="48" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v26M3 20l9 10 9-10"/></svg></div>`;
const iosSteps = () => {
  const add = `เลื่อนลง กด <b>เพิ่มไปยังหน้าจอโฮม</b> ${ic('add')}`, share = `กด <b>แชร์</b> ${ic('share')}`;
  if (safari && ver >= 27) return step(`กดปุ่มนี้ <b>ล่างสุดของจอ</b>${bar('menu', tabs, 'l')}`, share, add, opened) + '<p class="note">แถบล่างไม่เหมือนรูป? หาปุ่ม ' + ic('share') + ' แล้วกดได้เลย</p>';
  if (safari && ver === 26) return step(`กดปุ่มนี้ <b>ล่างสุดของจอ</b>${bar('menu', ic('dots'), 'r')}`, share, add, opened) + '<p class="note">แถบล่างไม่เหมือนรูป? หาปุ่ม ' + ic('share') + ' แล้วกดได้เลย</p>';
  return step(`กดปุ่มแชร์ ${ic('share')}<small>${safari ? 'อยู่ตรงกลางล่างของจอ' : 'อยู่ข้างช่องลิงก์'}</small>`, add, opened);
};
// dl(onProgress) = ฟังก์ชันโหลดคลังคำจาก app.js
export function open(dlg, dl, extra) {
  const head = (t, s) => `<img class="logo" src="icon-192.png" alt="" width="84" height="84"><h1>${t}</h1><p class="note">${s}</p>`;
  const skip = t => `<button class="lnk2" data-a="close">${t}</button>`;
  const sub = 'แปล ไทย จีน ญี่ปุ่น เกาหลี อังกฤษ ใช้ได้แม้ไม่มีเน็ต';
  const browser = ios ? 'Safari' : 'Chrome';
  const views = {
    // ปกติไม่มีใครเห็นหน้านี้ เพราะเด้งไป Safari/Chrome เองก่อนแล้ว (ดู jump)
    line: () => head(`ไปต่อใน ${browser}`, `LINE ติดตั้งแอปให้ไม่ได้ ต้องเปิดใน ${browser}`) + `<button class="btn main wide" data-a="ext">เปิดใน ${browser}</button>` + skip('ใช้ใน LINE ไปก่อน') + `<p class="note">กดแล้วไม่ไป? กด ${ic('vdots')} มุมขวาล่าง<br>แล้วเลือก เปิดในเบราว์เซอร์อื่น</p>${arrow(94)}`,
    inapp: () => head('ติดตั้งล่ามน้อย', sub) + step(`กด ${ic('dots')} มุมจอ`, `เลือก <b>เปิดใน ${browser}</b> หรือ <b>เปิดในเบราว์เซอร์</b>`) + `<button class="btn wide" data-a="copy">คัดลอกลิงก์ไปเปิดเอง</button>` + skip('ใช้ตรงนี้ไปก่อน'),
    ios: () => head('กดตามนี้เพื่อติดตั้ง', 'iPhone ให้เจ้าของเครื่องกดเพิ่มเองเท่านั้น') + iosSteps() + skip('ใช้บนเว็บไปก่อน') + (safari && ver >= 26 ? arrow(ver >= 27 ? 29 : 85) : ''),
    android: () => head('ติดตั้งล่ามน้อย', sub) + (prompt ? '<button class="btn main wide" data-a="install">ติดตั้งแอป</button>' : step(`กด ${ic('vdots')} มุมขวาบน`, `เลือก <b>ติดตั้งแอป</b> หรือ <b>เพิ่มลงในหน้าจอหลัก</b>`, opened)) + '<p class="note">ไม่ต้องใช้ Play Store และไม่เสียเงิน</p>' + skip('ใช้บนเว็บไปก่อน'),
    app: () => extra ? head('มีลำดับขีดแล้ว', 'โหลดเก็บไว้ จะได้ดูวิธีเขียนตัวจีนและญี่ปุ่นตอนไม่มีเน็ต') + '<button class="btn main wide" data-a="dl">โหลดลำดับขีด (ประมาณ 6 MB)</button><p class="note" data-s>คลังคำเดิมไม่ต้องโหลดใหม่</p><progress max="1" value="0" hidden></progress>' + skip('ไว้ทีหลัง') : head('อีกขั้นเดียว', 'โหลดคลังคำเก็บไว้ในเครื่อง จะได้ใช้ตอนไม่มีเน็ต') + '<button class="btn main wide" data-a="dl">โหลดคลังคำ (ประมาณ 35 MB)</button><p class="note" data-s>ต่อ Wi-Fi ไว้จะดีที่สุด</p><progress max="1" value="0" hidden></progress>' + skip('ไว้ทีหลัง'),
  };
  const view = views[place]; if (!view) return false;
  const draw = () => { dlg.innerHTML = `<div class="inst">${view()}</div>`; };
  if (place === 'android') { waiting.clear(); waiting.add(() => dlg.open && draw()); }
  dlg.onclick = async e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'close') dlg.close();
    if (a === 'ext') location.href = EXT + '&t=' + Date.now();
    if (a === 'copy') { try { await navigator.clipboard.writeText(URL0); b.textContent = `คัดลอกแล้ว ไปวางใน ${browser} ได้เลย`; } catch { b.textContent = URL0; } }
    if (a === 'install' && prompt) { const p = prompt; prompt = null; p.prompt(); const r = await p.userChoice.catch(() => ({})); if (r.outcome === 'accepted') dlg.innerHTML = `<div class="inst">${head('ติดตั้งแล้ว', 'เปิดล่ามน้อยจากไอคอนบนหน้าจอหลักได้เลย')}${skip('ปิด')}</div>`; else draw(); }
    if (a === 'dl') {
      const s = dlg.querySelector('[data-s]'), bar = dlg.querySelector('progress'), sk = dlg.querySelector('[data-a=close]');
      b.disabled = true; bar.hidden = false; sk.hidden = true; s.textContent = 'กำลังโหลด อย่าเพิ่งปิดแอป';
      const ok = await dl(p => { bar.value = p; b.textContent = `กำลังโหลด ${Math.round(p * 100)}%`; });
      if (ok) dlg.innerHTML = `<div class="inst">${head('พร้อมใช้แล้ว', 'ไม่มีเน็ตก็เปิดใช้ได้เลย')}<button class="btn main wide" data-a="close">เริ่มใช้</button></div>`;
      else { b.disabled = false; b.textContent = 'โหลดต่อ'; sk.hidden = false; s.textContent = 'โหลดไม่ครบ เช็กเน็ตแล้วกดโหลดต่อ ส่วนที่โหลดแล้วไม่ต้องโหลดใหม่'; }
    }
  };
  draw(); if (!dlg.open) { dlg.showModal(); dlg.tabIndex = -1; dlg.focus({ preventScroll: true }); dlg.scrollTop = 0; } return true;
}
