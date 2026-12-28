// แปลประโยคที่ใช้บ่อยแบบออฟไลน์: จับรูปประโยคไทย แล้วเติมคำลงในแม่แบบของแต่ละภาษา
// X = คำที่เติม  {は/가 ...} เกาหลีเลือกคำช่วยตามตัวสะกดให้เอง: [을를] [이가] [은는]
const P = [
  // [รูปประโยคไทย, อังกฤษ, จีน, ญี่ปุ่น, เกาหลี]
  ['อยากไป(?:ที่|เที่ยว)?(?:ที่)?', 'I want to go to X.', '我想去X。', 'Xに行きたいです。', 'X에 가고 싶어요.'],
  ['ไม่อยากกิน', "I don't want to eat X.", '我不想吃X。', 'Xは食べたくないです。', 'X[은는] 먹고 싶지 않아요.', 'strict'],
  ['อยาก(?:จะ)?กิน', 'I want to eat X.', '我想吃X。', 'Xが食べたいです。', 'X[을를] 먹고 싶어요.'],
  ['อยาก(?:จะ)?ดื่ม', 'I want to drink X.', '我想喝X。', 'Xが飲みたいです。', 'X[을를] 마시고 싶어요.'],
  ['อยาก(?:จะ)?ซื้อ', 'I want to buy X.', '我想买X。', 'Xを買いたいです。', 'X[을를] 사고 싶어요.'],
  ['อยาก(?:จะ)?ดู', 'I want to see X.', '我想看X。', 'Xが見たいです。', 'X[을를] 보고 싶어요.'],
  ['อยากได้', 'I want X.', '我想要X。', 'Xが欲しいです。', 'X[을를] 원해요.'],
  ['(?:กำลัง)?(?:ตาม)?หา', "I'm looking for X.", '我在找X。', 'Xを探しています。', 'X[을를] 찾고 있어요.'],
  ['แพ้', "I'm allergic to X.", '我对X过敏。', 'Xアレルギーがあります。', 'X 알레르기가 있어요.', 'strict'],
  ['ไม่ชอบ', "I don't like X.", '我不喜欢X。', 'Xは好きじゃないです。', 'X[을를] 안 좋아해요.'],
  ['ชอบ', 'I like X.', '我喜欢X。', 'Xが好きです。', 'X[을를] 좋아해요.'],
  ['ไม่กิน', "I don't eat X.", '我不吃X。', 'Xは食べません。', 'X[을를] 안 먹어요.', 'strict'],
  ['กิน(.+)ไม่ได้$', "I can't eat X.", '我不能吃X。', 'Xは食べられません。', 'X[을를] 못 먹어요.', 'strict'],
  ['ไม่ใส่', 'No X, please.', '不要放X。', 'X抜きでお願いします。', 'X 빼 주세요.', 'strict'],
  ['ไม่เอา', "I don't need X.", '我不要X。', 'Xはいりません。', 'X[은는] 필요 없어요.'],
  ['(.+)อยู่(?:ที่ไหน|ไหน|ตรงไหน|ที่ใด)$', 'Where is X?', 'X在哪里？', 'Xはどこですか。', 'X[이가] 어디에 있어요?'],
  ['(?:ซื้อ|หาซื้อ)(.+)ได้ที่ไหน$', 'Where can I buy X?', '哪里可以买X？', 'Xはどこで買えますか。', 'X[을를] 어디서 살 수 있어요?'],
  ['(.+?)(?:ราคา)?(?:เท่าไร|เท่าไหร่|กี่บาท|กี่หยวน|กี่เยน|กี่วอน)$', 'How much is X?', 'X多少钱？', 'Xはいくらですか。', 'X 얼마예요?'],
  ['(?:ที่นี่)?มี(.+)(?:ไหม|มั้ย|มั๊ย|หรือเปล่า|รึเปล่า|ป่าว)$', 'Do you have X?', '有X吗？', 'Xはありますか。', 'X 있어요?'],
  ['(?:นี่|อันนี้|นี้)(?:คือ|เป็น)?(.+)(?:ใช่ไหม|หรือเปล่า|ไหม|มั้ย)$', 'Is this X?', '这是X吗？', 'これはXですか。', '이거 X예요?'],
  ['ไป(.+)(?:ยังไง|อย่างไร)$', 'How do I get to X?', '去X怎么走？', 'Xへはどうやって行きますか。', 'X에 어떻게 가요?'],
  ['(?:พา|ช่วยพา|ช่วยไปส่งที่|ไปส่งที่)(?:ฉัน|ผม|เรา)?(?:ไป)?(?:ที่)?', 'Please take me to X.', '请带我去X。', 'Xまでお願いします。', 'X까지 가 주세요.'],
  ['(?:ขอ|เอา)', 'X, please.', '请给我X。', 'Xをください。', 'X 주세요.', 'strict'],
  ['(?:ฉัน|ผม|หนู|เรา)?(?:เป็น)', 'I am X.', '我是X。', '私はXです。', '저는 X예요.', 'person'],
];
const COL = { en: 1, zh: 2, ja: 3, ko: 4 };
// คำที่พจนานุกรมฟรีไม่มีหรือให้มาไม่ตรง (อาหารไทยและของที่ใช้บ่อยตอนเที่ยว)
export const EXTRA = Object.fromEntries(`ข้าวมันไก่|chicken rice|海南鸡饭|カオマンガイ|카오만까이
ผัดไทย|pad thai|泰式炒河粉|パッタイ|팟타이
ต้มยำกุ้ง|tom yum goong|冬阴功汤|トムヤムクン|똠얌꿍
ส้มตำ|papaya salad|青木瓜沙拉|ソムタム|쏨땀
ผัดกะเพรา|basil stir-fry|打抛肉|ガパオライス|팟끄라파오
แกงเขียวหวาน|green curry|绿咖喱|グリーンカレー|그린 커리
ข้าวเหนียวมะม่วง|mango sticky rice|芒果糯米饭|マンゴーもち米|망고 찹쌀밥
ข้าวผัด|fried rice|炒饭|チャーハン|볶음밥
ก๋วยเตี๋ยว|noodles|米粉|麺|국수
ชาไทย|Thai tea|泰式奶茶|タイティー|타이 밀크티
ชานม|milk tea|奶茶|ミルクティー|밀크티
ชานมไข่มุก|bubble tea|珍珠奶茶|タピオカミルクティー|버블티
ราเม็ง|ramen|拉面|ラーメン|라멘
ราเมน|ramen|拉面|ラーメン|라멘
ซูชิ|sushi|寿司|寿司|초밥
ซาชิมิ|sashimi|生鱼片|刺身|회
หมูกระทะ|Thai barbecue|泰式烤肉|ムーガタ|무카타
ปิ้งย่าง|barbecue|烧烤|焼肉|고기구이
หม่าล่า|mala|麻辣|マーラー|마라
หม่าล่าทั่ง|mala tang|麻辣烫|マーラータン|마라탕
ชาบู|shabu-shabu|涮锅|しゃぶしゃぶ|샤부샤부
สุกี้|hot pot|火锅|すき焼き|전골
เป็ดปักกิ่ง|Peking duck|北京烤鸭|北京ダック|베이징덕
เกี๊ยว|dumplings|饺子|餃子|만두
เสี่ยวหลงเปา|soup dumplings|小笼包|小籠包|샤오롱바오
ไก่ทอด|fried chicken|炸鸡|フライドチキン|치킨
ต๊อกบกกี|tteokbokki|辣炒年糕|トッポッキ|떡볶이
ทาโกยากิ|takoyaki|章鱼烧|たこ焼き|타코야키
ทาโกะยากิ|takoyaki|章鱼烧|たこ焼き|타코야키
โอโคโนมิยากิ|okonomiyaki|大阪烧|お好み焼き|오코노미야키
ยากิโซบะ|yakisoba|日式炒面|焼きそば|야키소바
ยากินิกุ|yakiniku|日式烤肉|焼肉|야키니쿠
ยากิโทริ|yakitori|烤鸡串|焼き鳥|야키토리
อุด้ง|udon|乌冬面|うどん|우동
โซบะ|soba|荞麦面|そば|소바
ทงคัตสึ|tonkatsu|炸猪排|とんかつ|돈카츠
ทงคัตสึราเม็ง|tonkotsu ramen|豚骨拉面|豚骨ラーメン|돈코츠 라멘
เทมปุระ|tempura|天妇罗|天ぷら|튀김
เกี๊ยวซ่า|gyoza|煎饺|餃子|교자
คาราอาเกะ|karaage|日式炸鸡|唐揚げ|가라아게
แกงกะหรี่|curry rice|咖喱饭|カレーライス|카레
ข้าวหน้าเนื้อ|gyudon|牛肉盖饭|牛丼|규동
ข้าวหน้าปลาไหล|unagi don|鳗鱼饭|うな丼|장어덮밥
ปลาไหล|eel|鳗鱼|うなぎ|장어
แซลมอน|salmon|三文鱼|サーモン|연어
โอมากาเสะ|omakase|主厨发办|おまかせ|오마카세
โอนิกิริ|onigiri|饭团|おにぎり|주먹밥
ข้าวปั้น|onigiri|饭团|おにぎり|주먹밥
โมจิ|mochi|麻糬|もち|모찌
ไดฟุกุ|daifuku|大福|大福|다이후쿠
ดังโงะ|dango|团子|団子|당고
ไทยากิ|taiyaki|鲷鱼烧|たい焼き|붕어빵
โดรายากิ|dorayaki|铜锣烧|どら焼き|도라야키
มัทฉะ|matcha|抹茶|抹茶|말차
ชาเขียว|green tea|绿茶|緑茶|녹차
ชาบูชาบู|shabu-shabu|涮锅|しゃぶしゃぶ|샤부샤부
สาเก|sake|日本酒|日本酒|사케
สาหร่าย|seaweed|海苔|海苔|김
บิบิมบับ|bibimbap|石锅拌饭|ビビンバ|비빔밥
บิงซู|bingsu|韩式刨冰|ピンス|빙수
จาจังมยอน|jajangmyeon|炸酱面|ジャージャー麺|짜장면
รามยอน|ramyeon|韩国拉面|韓国ラーメン|라면
มาม่า|instant noodles|方便面|カップラーメン|컵라면
ไก่เกาหลี|Korean fried chicken|韩式炸鸡|韓国チキン|치킨
หมูสามชั้น|pork belly|五花肉|豚バラ|삼겹살
ซัมกยอบซัล|samgyeopsal|烤五花肉|サムギョプサル|삼겹살
โซจู|soju|烧酒|焼酎|소주
บะหมี่|egg noodles|面条|麺|면
บะหมี่เกี๊ยว|wonton noodles|馄饨面|ワンタン麺|완탕면
ติ่มซำ|dim sum|点心|点心|딤섬
ซาลาเปา|steamed buns|包子|肉まん|찐빵
โจ๊ก|congee|粥|お粥|죽
ข้าวต้ม|rice soup|粥|お粥|죽
ไก่ย่าง|grilled chicken|烤鸡|焼き鳥|닭구이
หมูปิ้ง|grilled pork skewers|烤猪肉串|豚の串焼き|돼지고기 꼬치
พิซซ่า|pizza|披萨|ピザ|피자
แฮมเบอร์เกอร์|a hamburger|汉堡|ハンバーガー|햄버거
สเต๊ก|steak|牛排|ステーキ|스테이크
สปาเกตตี|spaghetti|意大利面|スパゲッティ|스파게티
ขนมปัง|bread|面包|パン|빵
ช็อกโกแลต|chocolate|巧克力|チョコレート|초콜릿
น้ำส้ม|orange juice|橙汁|オレンジジュース|오렌지 주스
โค้ก|Coke|可乐|コーラ|콜라
สตรอว์เบอร์รี|strawberries|草莓|いちご|딸기
มะม่วง|mango|芒果|マンゴー|망고
ทุเรียน|durian|榴莲|ドリアン|두리안
กิมจิ|kimchi|泡菜|キムチ|김치
คิมบับ|gimbap|紫菜包饭|キンパ|김밥
เค้ก|cake|蛋糕|ケーキ|케이크
ไอศกรีม|ice cream|冰淇淋|アイスクリーム|아이스크림
ไอติม|ice cream|冰淇淋|アイスクリーム|아이스크림
น้ำเปล่า|water|水|お水|물
น้ำแข็ง|ice|冰块|氷|얼음
น้ำ|water|水|水|물
กาแฟ|coffee|咖啡|コーヒー|커피
กาแฟเย็น|iced coffee|冰咖啡|アイスコーヒー|아이스커피
เบียร์|beer|啤酒|ビール|맥주
ผักชี|coriander|香菜|パクチー|고수
ถั่ว|peanuts and nuts|花生和坚果|ピーナッツとナッツ|땅콩과 견과류
เนื้อสัตว์|meat|肉|肉|고기
ทะเล|the sea|海边|海|바다
ภูเขา|the mountains|山|山|산
ถั่วลิสง|peanuts|花生|ピーナッツ|땅콩
ปลาร้า|fermented fish|腌鱼酱|発酵魚|젓갈
ส้มตำปูปลาร้า|papaya salad with crab and fermented fish|螃蟹腌鱼青木瓜沙拉|カニと発酵魚のソムタム|게와 젓갈을 넣은 쏨땀
กุ้ง|shrimp|虾|エビ|새우
ปู|crab|螃蟹|カニ|게
หอย|shellfish|贝类|貝|조개
นม|milk|牛奶|牛乳|우유
ไข่|eggs|鸡蛋|卵|계란
อาหารทะเล|seafood|海鲜|シーフード|해산물
หมู|pork|猪肉|豚肉|돼지고기
เนื้อหมู|pork|猪肉|豚肉|돼지고기
เนื้อ|beef|牛肉|牛肉|소고기
เนื้อวัว|beef|牛肉|牛肉|소고기
ไก่|chicken|鸡肉|鶏肉|닭고기
ปลา|fish|鱼|魚|생선
ข้าว|rice|米饭|ご飯|밥
ผัก|vegetables|蔬菜|野菜|야채
ผลไม้|fruit|水果|果物|과일
อาหารเผ็ด|spicy food|辣的|辛いもの|매운 음식
พริก|chili|辣椒|唐辛子|고추
น้ำตาล|sugar|糖|砂糖|설탕
เมนู|the menu|菜单|メニュー|메뉴판
ช้อน|a spoon|勺子|スプーン|숟가락
ส้อม|a fork|叉子|フォーク|포크
ตะเกียบ|chopsticks|筷子|お箸|젓가락
ทิชชู่|tissues|纸巾|ティッシュ|휴지
ถุง|a bag|袋子|袋|봉투
ใบเสร็จ|the receipt|收据|レシート|영수증
ตั๋ว|a ticket|票|切符|표
ซิม|a SIM card|电话卡|SIMカード|유심
ซิมการ์ด|a SIM card|电话卡|SIMカード|유심
ห้องน้ำ|the toilet|厕所|トイレ|화장실
สถานีรถไฟ|the train station|火车站|駅|기차역
สถานีรถไฟใต้ดิน|the subway station|地铁站|地下鉄の駅|지하철역
รถไฟใต้ดิน|the subway|地铁|地下鉄|지하철
ป้ายรถเมล์|the bus stop|公交车站|バス停|버스 정류장
สนามบิน|the airport|机场|空港|공항
โรงแรม|the hotel|酒店|ホテル|호텔
ร้านสะดวกซื้อ|a convenience store|便利店|コンビニ|편의점
เซเว่น|7-Eleven|7-11便利店|セブンイレブン|세븐일레븐
ร้านขายยา|a pharmacy|药店|薬局|약국
โรงพยาบาล|the hospital|医院|病院|병원
ร้านอาหาร|a restaurant|餐厅|レストラン|식당
ตู้เอทีเอ็ม|an ATM|取款机|ATM|현금인출기
ธนาคาร|a bank|银行|銀行|은행
ทางออก|the exit|出口|出口|출구
วัด|the temple|寺庙|お寺|절
ลิฟต์|an elevator|电梯|エレベーター|엘리베이터
ห้าง|the mall|商场|デパート|백화점
ตลาด|the market|市场|市場|시장
ชายหาด|the beach|海滩|ビーチ|해변
ไวไฟ|Wi-Fi|无线网|Wi-Fi|와이파이
ร่ม|an umbrella|雨伞|傘|우산
ที่ชาร์จ|a charger|充电器|充電器|충전기
ของฝาก|souvenirs|纪念品|お土産|기념품
เสื้อ|a shirt|衣服|服|옷
เสื้อผ้า|clothes|衣服|服|옷
รองเท้า|shoes|鞋子|靴|신발
กระเป๋า|a bag|包|かばん|가방
อันนี้|this|这个|これ|이거
อันนั้น|that|那个|それ|그거
ที่นี่|here|这里|ここ|여기
หมา|dogs|狗|犬|강아지
แมว|cats|猫|猫|고양이
ญี่ปุ่น|Japan|日本|日本|일본
จีน|China|中国|中国|중국
เกาหลี|Korea|韩国|韓国|한국
คนไทย|Thai|泰国人|タイ人|태국 사람
นักศึกษา|a university student|大学生|大学生|대학생
นักเรียน|a student|学生|学生|학생`.split('\n').map(l => { const [t, en, zh, ja, ko] = l.split('|'); return [t, { en, zh, ja, ko }]; }));

// "ร้านราเม็ง" = ร้าน + ของที่รู้จัก
const shop = (x, to) => { const f = x.startsWith('ร้าน') && EXTRA[x.slice(4)]; return f && { en: `a ${f.en.replace(/^(the|an?) /, '')} place`, zh: f.zh + '店', ja: f.ja + '屋', ko: f.ko + ' 가게' }[to]; };
export const PRE = /^(?:ฉัน|ผม|หนู|ดิฉัน|เรา|เค้า|กู)(?=[ก-๙])/;
export const POST = /(?:นะ)?(?:ครับผม|ครับ|คับ|ค่ะ|คะ|จ้า|จ้ะ|จ๊ะ|หน่อย|ที|นะ|อ่ะ|อะ|อ่า|น่ะ|ง่ะ|ล่ะ|สิ|ซิ|เถอะ|เนอะ|มาก|มากๆ|จัง|เลย|ด้วย|\?|\.|!)+$/;
const batchim = s => { const c = s.trim().at(-1).charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 ? c % 28 > 0 : false; };
const PERSON = /^(คนไทย|นักศึกษา|นักเรียน)$/;
// 'strict' = ใช้เฉพาะคำใน EXTRA ที่คัดไว้ (เรื่องแพ้อาหาร/ขอของ ห้ามเดาคำจากพจนานุกรม)
// find(คำไทย, ภาษา) -> คำแปลที่ดีที่สุด หรือ undefined
export function pattern(text, to, find) {
  let t = text.replace(/[\s\u200b]+/g, ''), c; if (!COL[to] || t.length > 60) return null;
  do { c = t; t = t.replace(POST, ''); } while (c !== t && t); if (!t) return null;
  const tries = [t]; if (PRE.test(t)) tries.unshift(t.replace(PRE, ''));
  for (const s of tries) for (const row of P) {
    const re = /\(\.\+\??\)/.test(row[0]) ? new RegExp('^' + row[0]) : new RegExp('^' + row[0] + '(.+)$'), m = s.match(re); if (!m) continue;
    const x = m[m.length - 1]; if (!x) continue;
    if (row[5] === 'person' && !PERSON.test(x)) continue;
    let w = EXTRA[x]?.[to] || shop(x, to) || (row[5] !== 'strict' && find(x, to)); if (!w) continue;
    if (to === 'en' && !EXTRA[x] && /go to X|Where is|get to X|me to X/.test(row[1]) && !/^[A-Z]/.test(w)) w = 'the ' + w;
    let r = row[COL[to]].replace('X', () => w);
    if (to === 'ko') { const b = batchim(w); r = r.replace(/\[(.)(.)\]/g, (_, a, z) => b ? a : z).replace(w + '예요', w + (b ? '이에요' : '예요')); }
    if (to === 'en') r = (r[0].toUpperCase() + r.slice(1)).replace(/\b(How much|Where) is ((?:peanuts and nuts|shoes|souvenirs|eggs|clothes|noodles|dumplings|peanuts|chopsticks|vegetables))\b/, '$1 are $2');
    return r;
  }
  return null;
}
