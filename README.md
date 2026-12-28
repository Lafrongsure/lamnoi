# ล่ามน้อย

แอปแปลภาษา ไทย · จีน · อังกฤษ · ญี่ปุ่น · เกาหลี ที่เปิดใช้ตอนไม่มีเน็ตได้ เป็นเว็บแอปล้วน (HTML/CSS/JS) ไม่ต้อง build

## ทำอะไรได้
| | ไม่มีเน็ต | มีเน็ต |
|---|---|---|
| ค้นคำ คำอ่าน ความหมาย ประโยคตัวอย่าง | ✓ | ✓ |
| ลำดับขีดตัวจีนและญี่ปุ่น | ✓ | ✓ |
| บัตรแพ้อาหาร/ที่พัก/หาหมอ (เก็บในเครื่องเท่านั้น) | ✓ | ✓ |
| แปลงเงินเป็นบาท | เรตล่าสุดที่เก็บไว้ | ✓ |
| ทบทวนคำที่บันทึก | ✓ | ✓ |
| คุยกันสองคนด้วยเสียง | พิมพ์ประโยคที่แปลในเครื่องได้ | ✓ |
| ประโยคจำเป็น 101 ประโยค | ✓ | ✓ |
| อ่านตัวหนังสือจากรูป | ✓ | ✓ |
| แปลทีละคำในประโยค | ✓ | ✓ |
| แปลทั้งประโยคที่ใช้บ่อย (อยากกิน… ขอ… …อยู่ที่ไหน) | ✓ | ✓ |
| แปลประโยคอื่นๆ (MyMemory) | – | ✓ |

## ส่งให้เพื่อน
ใช้ลิงก์ `https://lafrongsure.github.io/lamnoi/?openExternalBrowser=1` ถ้าส่งทาง LINE จะเปิดใน Safari/Chrome ให้เลย หน้าแรกจะบอกวิธีติดตั้งตามเครื่องเอง (`install.js`)

## ลองในเครื่อง
```
python3 -m http.server 8000
```
แล้วเปิด http://localhost:8000 (ดับเบิลคลิก index.html ตรงๆ ไม่ได้)

## ขึ้น GitHub Pages
push ขึ้น GitHub แล้วไปที่ Settings → Pages → Deploy from a branch → `main` / root

## แก้อะไรที่ไหน
- `data/phrases.json` ประโยคจำเป็น เรียงเป็น [หมวด, ไทย, อังกฤษ, จีน, ญี่ปุ่น, คำอ่านคานะ, พินอิน, ตัวเต็ม, เกาหลี, คานะตามเสียงพูด (ใส่เฉพาะที่จำเป็น)] แถวที่ช่องหมวดว่าง ("") จะใช้เป็นประโยคตัวอย่างอย่างเดียว
- `app.js` หน้าจอ, `nlp.js` ตัดคำและค้นพจนานุกรม, `thairead.js` คำอ่านไทย, `pattern.js` รูปประโยคที่แปลได้โดยไม่ใช้เน็ต (เพิ่มประโยคหรือคำตรงนี้ได้), `typo.js` เดาคำพิมพ์ผิด, `talk.js` โหมดคุยกันสองคน, `mine.js` บัตรของฉัน/แปลงเงิน/ทบทวนคำ, `levels.js` ระดับความสุภาพ (สุภาพมาก/สุภาพ/กันเอง/แรง), `words.js` คำและประโยคสั้นที่เติมเอง (หิวข้าว ปวดหัว ชื่อประเทศ), `strokes.js` ลำดับขีด, `style.css` สี
- แก้โค้ดแล้วให้เปลี่ยนเลข `SHELL` ใน `sw.js` ถ้าแก้ไฟล์ใน `data/` (ยกเว้น `phrases.json`) ให้เปลี่ยน `ln-data-2` ทั้งใน `sw.js` และ `app.js` ไม่งั้นเครื่องที่เก็บไว้แล้วจะไม่อัปเดต

## ที่มาของข้อมูล
- คำศัพท์ใน `data/`: Langle, Wiktionary, CC-CEDICT, JMdict/EDRDG, Thai WordNet (NICT) ปรับรูปแบบและเผยแพร่ต่อภายใต้ [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) ความหมายไทยบางส่วนเขียนด้วย AI
- เกาหลี (`ko.json`, `kol.json`, `thko.json`, `erko.json`): Langle / Wiktionary (CC BY-SA 4.0) ความหมายไทยของคำที่ใช้บ่อยเขียนเพิ่มด้วย AI ที่เหลือแปลต่อจากอังกฤษ
- `data/ex.json`: [Tatoeba](https://tatoeba.org) [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/) ตัวเลขท้ายแต่ละแถวคือรหัสประโยคอังกฤษใน Tatoeba
- `data/rad.json`: [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) / Unihan / CJKlib (LGPL-3.0)
- `data/s/zh*.json` ลำดับขีดจีน: [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) จากฟอนต์ Arphic แปลงพิกัดและตัดไฟล์ใหม่ เผยแพร่ภายใต้ Arphic Public License (`data/s/ARPHICPL.txt`)
- `data/s/ja*.json` ลำดับขีดญี่ปุ่น: [KanjiVG](https://kanjivg.tagaini.net) © Ulrich Apel ดัดแปลงและเผยแพร่ต่อภายใต้ [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- `vendor/`, `lang/`: Tesseract.js และ Tesseract (Apache-2.0)
- เรตเงิน: [fawazahmed0/exchange-api](https://github.com/fawazahmed0/exchange-api) (CC0) อัปเดตเมื่อเปิดแอปแล้วเรตเก่ากว่า 12 ชั่วโมง
