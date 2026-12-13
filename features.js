/* Bài khoá (课文) và Viết chữ Hán (写汉字) cho mọi cấp HSK 1–6.
   File này nạp trước app.js; các hàm chỉ chạy khi được gọi nên dùng chung được S, $, esc, quiz... của app.js. */
'use strict';

/* =================== BÀI KHOÁ =================== */
const TX = window.TEXTS || [];
function textIndexOfDay(d) { return TX.length ? Math.min(TX.length - 1, Math.floor((d - 1) * TX.length / TOTAL_DAYS)) : -1; }
function textDays(i) { const ds = []; for (let d = 1; d <= TOTAL_DAYS; d++) if (textIndexOfDay(d) === i) ds.push(d); return ds; }
function textStore() { return S.textsDone || (S.textsDone = {}); }
function lvTag(lv) { return lv === 0 ? '<span class="pill">ngoài DS</span>' : lv === LEVEL ? `<span class="pill ok">HSK ${lv}</span>` : `<span class="pill">HSK ${lv}</span>`; }

function textView(i, el, onDone, d) {
  const t = TX[i]; if (!t) { el.innerHTML = '<div class="card">Chưa có bài khoá cho cấp này.</div>'; return; }
  const showPy = LEVEL <= 2, st = textStore();
  const ds = textDays(i), dayNote = d && ds.length > 1 ? (d === ds[0] ? `Bài khoá này dùng cho Ngày ${ds[0]}–${ds[ds.length - 1]}. Hôm nay: đọc hiểu và làm câu hỏi.` : `Hôm nay ôn lại bài khoá (Ngày ${ds[0]}–${ds[ds.length - 1]}): che pinyin đọc to cả bài, rồi kể lại bằng lời của bạn.`) : '';
  const lines = t.lines.map((l, k) => `<div class="tline${l.sp ? '' : ' pas'}">${l.sp ? `<span class="sp zh">${esc(l.sp)}：</span>` : ''}<div class="tbody"><span class="zh tzh" data-say="${esc(l.zh)}" title="Bấm để nghe">${esc(l.zh)}</span><div class="tpy ${showPy ? '' : 'hide'}">${esc(l.py)}</div><div class="tvi hide">${esc(l.vi)}</div></div></div>`).join('');
  el.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start">
      <div><div class="mut small">课文 ${i + 1} · Bài khoá HSK ${LEVEL} · ${esc(t.topic)}</div><h2 style="margin:4px 0" class="zh">${esc(t.t)}</h2><div class="mut">${esc(t.tv)}</div></div>
      <div class="row"><label class="small"><input type="checkbox" id="tPy" ${showPy ? 'checked' : ''}> Pinyin</label><label class="small"><input type="checkbox" id="tVi"> Bản dịch</label>
      <button class="btn sm" id="tPlay">🔊 Nghe cả bài</button><button class="btn sm" id="tSlow">🐢 Nghe chậm</button></div></div>
      ${dayNote ? `<div class="note" style="margin:10px 0">${dayNote}</div>` : ''}
      <p class="mut small">Đọc bài trước khi xem bản dịch. Bấm vào từng câu để nghe; đọc to theo, chú ý thanh điệu. Pinyin được tạo tự động theo từ điển, có thể lệch ở vài chữ đa âm.</p>
      <div class="ttext">${lines}</div></div>
    <div class="grid g2">
      <div class="card"><h3 style="margin-top:0">Từ mới trong bài (${t.words.length})</h3>
        ${t.words.length ? `<table class="wtab">${t.words.map(w => `<tr><td class="zh" style="font-size:18px">${esc(w[0])} ${sayBtn(w[0])}</td><td class="py">${esc(w[1])}</td><td>${esc(w[2])}</td><td>${lvTag(w[3])}</td></tr>`).join('')}</table>
        <p class="mut small">Nhãn HSK cho biết từ thuộc cấp nào trong danh sách HSK 3.0; “ngoài DS” là từ không có trong danh sách (đã giải nghĩa thêm).</p>` : '<p class="mut">Bài này chỉ dùng từ của các cấp trước.</p>'}</div>
      <div class="card"><h3 style="margin-top:0">Chú thích ngữ pháp và cách dùng</h3><ul class="notes">${t.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>
    </div>
    <div class="card"><h3 style="margin-top:0">Câu hỏi đọc hiểu bài khoá</h3><div id="tq"></div></div>
    <div class="card"><h3 style="margin-top:0">Luyện nói và viết theo bài</h3>
      <ol><li>Đọc to cả bài 2 lần: lần 1 xem pinyin, lần 2 che pinyin.</li><li>${t.kind === 'dialog' ? 'Đóng vai một nhân vật, đọc thuộc lời thoại của mình.' : 'Tìm câu chủ đề của mỗi đoạn.'}</li><li>Kể lại nội dung bài bằng tiếng Trung (${LEVEL <= 2 ? '3–5 câu' : LEVEL <= 4 ? '5–8 câu' : 'một đoạn 100–150 chữ'}), dùng ít nhất 3 từ mới.</li></ol>
      <textarea id="tRetell" placeholder="Viết phần kể lại của bạn ở đây...">${esc((st[i] && st[i].retell) || '')}</textarea>
      <div class="row" style="margin-top:8px"><button class="btn" id="tCopy">📋 Chép để nhờ Claude sửa</button><span class="mut small">Bài được lưu tự động trên máy này.</span></div></div>`;
  $('#tPy', el).onchange = e => $$('.tpy', el).forEach(x => x.classList.toggle('hide', !e.target.checked));
  $('#tVi', el).onchange = e => $$('.tvi', el).forEach(x => x.classList.toggle('hide', !e.target.checked));
  const play = rate => speakLines(t.lines.map(l => [l.sp || 'x', l.zh]), rate);
  $('#tPlay', el).onclick = () => play(S.settings.rate); $('#tSlow', el).onclick = () => play(0.65);
  $('#tRetell', el).oninput = e => { st[i] = Object.assign(st[i] || {}, { retell: e.target.value }); save(); };
  $('#tCopy', el).onclick = () => copyText(`Bạn là giáo viên tiếng Trung. Tôi đang học HSK ${LEVEL}. Đây là phần kể lại bài khoá "${t.t}" của tôi:\n${$('#tRetell', el).value}\n\nHãy sửa lỗi ngữ pháp và cách dùng từ, giải thích bằng tiếng Việt, rồi viết lại một phiên bản tự nhiên ở trình độ HSK ${LEVEL} (kèm pinyin cho từ khó).`);
  const qs = t.q.map(q => mcq(`<span class="zh">${esc(q.q)}</span>${q.qv ? `<div class="mut small qv">${esc(q.qv)}</div>` : ''}`, q.o[q.a], q.o.filter((_, j) => j !== q.a), { kind: 'Bài khoá', explain: 'Xem lại bài khoá và bật “Bản dịch” để kiểm tra.' }));
  quiz($('#tq', el), qs, sc => { st[i] = Object.assign(st[i] || {}, { score: sc, date: today() }); save(); onDone && onDone(sc); }, { day: d || null, id: 'tx', pass: 60 });
}
function textQs(i, n) {
  const t = TX[i]; if (!t) return [];
  return pick(t.q, n).map(q => mcq(`<span class="zh">${esc(q.q)}</span>`, q.o[q.a], q.o.filter((_, j) => j !== q.a), { kind: 'Bài khoá · ' + t.t }));
}
function partText(d, el) {
  const i = textIndexOfDay(d);
  textView(i, el, sc => { markPart(d, 'text', { score: sc, text: i }); const b = document.createElement('div'); b.className = 'row'; b.style.marginTop = '10px'; b.innerHTML = nextBtn(d, 'text'); $('#tq', el).appendChild(b); }, d);
}
function textsPage(arg) {
  if (arg !== undefined && arg !== '' && TX[+arg]) {
    const i = +arg;
    $('#main').innerHTML = `<div class="row" style="justify-content:space-between"><h1>Bài khoá HSK ${LEVEL}</h1><div class="row">${i > 0 ? `<a class="btn sm" href="#/texts/${i - 1}">← Bài ${i}</a>` : ''}<a class="btn sm" href="#/texts">Danh sách</a>${i < TX.length - 1 ? `<a class="btn sm" href="#/texts/${i + 1}">Bài ${i + 2} →</a>` : ''}</div></div><div id="tv"></div>`;
    textView(i, $('#tv')); return;
  }
  const st = textStore();
  $('#main').innerHTML = `<h1>Bài khoá HSK ${LEVEL} <span class="mut small">(${TX.length} bài)</span></h1>
    <div class="card"><p>Các bài khoá được soạn riêng cho app theo chủ đề của từng cấp (tham khảo khung chủ đề giáo trình chuẩn HSK, nhưng không chép nguyên văn sách). Nội dung xoay quanh <b>A Nam</b> – một bạn sinh viên Việt Nam đi du học Bắc Kinh – và bạn thân <b>Tiểu Vũ</b>; lên cấp cao hơn là các bài đọc về văn hoá, xã hội, khoa học. Mỗi bài có pinyin, bản dịch (ẩn đến khi bạn bật), từ mới theo danh sách HSK 3.0, chú thích ngữ pháp và câu hỏi.</p>
    <p class="mut small">Trong lộ trình, mỗi ngày học có một bài khoá (mục “Bài khoá” trong bài học). Bạn cũng có thể đọc tự do bất kỳ bài nào ở đây.</p></div>
    <div class="tlist">${TX.map((t, i) => { const ds = textDays(i); return `<a class="card tcard" href="#/texts/${i}"><div class="mut small">Bài ${i + 1}${ds.length ? ` · Ngày ${ds[0]}${ds.length > 1 ? '–' + ds[ds.length - 1] : ''}` : ''}</div><div class="zh" style="font-size:20px">${esc(t.t)}</div><div class="small">${esc(t.tv)}</div><div class="mut small">${esc(t.topic)}</div>${st[i] && st[i].score != null ? `<span class="pill ${st[i].score >= 60 ? 'ok' : 'no'}">Đã làm: ${st[i].score}%</span>` : ''}</a>`; }).join('')}</div>`;
}

/* =================== VIẾT CHỮ HÁN =================== */
window.HZ = window.HZ || {}; const HZ_LOADED = {};
window.HZ_ADD = function (n, obj) { Object.assign(HZ, obj); HZ_LOADED[n] = true; };
function hzLoadLevel(n) {
  if (HZ_LOADED[n]) return Promise.resolve();
  return new Promise(res => { const s = document.createElement('script'); s.src = 'data/hanzi/L' + n + '.js'; s.onload = res; s.onerror = res; document.head.appendChild(s); });
}
function hzLoadUpTo(n) { const ps = []; for (let k = 1; k <= n; k++) ps.push(hzLoadLevel(k)); return Promise.all(ps); }
async function hzGet(c) {
  if (HZ[c]) return HZ[c];
  await hzLoadUpTo(LEVEL); if (HZ[c]) return HZ[c];
  await hzLoadUpTo(6); if (HZ[c]) return HZ[c];
  try { // chữ ngoài HSK: tải từ mạng nếu đang online
    const r = await fetch('https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/' + encodeURIComponent(c) + '.json');
    if (r.ok) { const j = await r.json(); HZ[c] = { s: j.strokes, m: j.medians, rs: j.radStrokes, r: '', d: '', e: '' }; return HZ[c]; }
  } catch (e) { }
  return null;
}
const isHan = c => /[\u3400-\u9fff]/.test(c);
function charsOfWords(ws) { const out = []; ws.forEach(w => [...w.w].forEach(c => { if (isHan(c) && !out.includes(c)) out.push(c); })); return out; }
function hanziOfDay(d) {
  if (d > NEW_DAYS) return charsOfWords(reviewWordsOfDay(d)).slice(0, 10);
  const before = new Set(charsOfWords(V.slice(0, (d - 1) * PER_DAY)));
  const LC = window.HZ_LEVEL_CHARS || {}; for (let k = 1; k < LEVEL; k++) for (const c of (LC[k] || '')) before.add(c);
  return charsOfWords(wordsOfDay(d)).filter(c => !before.has(c));
}
function hzStore() { return S.hz || (S.hz = {}); }
const GRID = '<line x1="0" y1="0" x2="1024" y2="1024" class="g"/><line x1="1024" y1="0" x2="0" y2="1024" class="g"/><line x1="512" y1="0" x2="512" y2="1024" class="g"/><line x1="0" y1="512" x2="1024" y2="512" class="g"/>';
/* Vẽ chữ bằng SVG: upto = số nét hiện, hl = nét tô đỏ (tính từ 0), ghost = hiện mờ các nét còn lại */
function hzSvg(d, o = {}) {
  const n = d.s.length, upto = o.upto == null ? n : o.upto, size = o.size || 80;
  const paths = d.s.map((p, k) => { const cls = k === o.hl ? 'hl' : k < upto ? (o.trace ? 'tr' : 'on') : (o.ghost ? 'gh' : ''); return cls ? `<path d="${p}" class="${cls}"/>` : ''; }).join('');
  return `<svg class="hzsvg" viewBox="0 0 1024 1024" width="${size}" height="${size}">${o.grid === false ? '' : `<rect x="4" y="4" width="1016" height="1016" class="b"/>${GRID}`}<g transform="translate(0,900) scale(1,-1)">${paths}</g></svg>`;
}
function hzStrip(d, size = 52) { return `<div class="strip">${d.s.map((_, k) => `<div>${hzSvg(d, { upto: k + 1, hl: k, ghost: true, size })}<span>${k + 1}</span></div>`).join('')}</div>`; }
const IDS = { '⿰': 'trái – phải', '⿱': 'trên – dưới', '⿲': 'trái – giữa – phải', '⿳': 'trên – giữa – dưới', '⿴': 'bao quanh', '⿵': 'bao phía trên (hở dưới)', '⿶': 'bao phía dưới (hở trên)', '⿷': 'bao bên trái', '⿸': 'bao trên – trái', '⿹': 'bao trên – phải', '⿺': 'bao dưới – trái', '⿻': 'chồng lên nhau' };
function wordsWithChar(c) { return V.filter(w => w.w.includes(c)).slice(0, 8); }

/* Bảng bộ thủ thường gặp: [tên Hán Việt, nghĩa, ghi chú] */
const RAD = {
  '扌': ['Thủ (tay)', 'tay', 'dạng đứng của 手, chữ chỉ động tác tay: 打 拿 找 推'], '手': ['Thủ', 'tay', '拿 拳'], '口': ['Khẩu', 'miệng', 'ăn, nói, âm thanh: 吃 喝 叫 吗'], '氵': ['Thuỷ (ba chấm thuỷ)', 'nước', 'sông nước, chất lỏng: 河 海 洗 汤'], '水': ['Thuỷ', 'nước', '水 永 泉'], '氺': ['Thuỷ', 'nước', 'dạng biến thể của 水'],
  '亻': ['Nhân (nhân đứng)', 'người', 'dạng đứng của 人: 你 他 们 住'], '人': ['Nhân', 'người', '人 今 会'], '木': ['Mộc', 'cây, gỗ', '树 桌 椅 林'], '讠': ['Ngôn', 'lời nói', 'dạng giản thể của 言: 说 话 语 请'], '言': ['Ngôn', 'lời nói', '言 警'],
  '辶': ['Sước (quai xước)', 'bước đi', 'chỉ đi lại, khoảng cách: 这 进 远 道'], '纟': ['Mịch', 'sợi tơ', 'dạng giản thể của 糸: 红 给 绿 练'], '糸': ['Mịch', 'sợi tơ', '紧 累 素'], '土': ['Thổ', 'đất', '地 场 在 城'], '心': ['Tâm', 'tim, lòng', 'tình cảm, suy nghĩ: 想 思 意 忘'], '忄': ['Tâm (tâm đứng)', 'tim, lòng', 'dạng đứng của 心: 快 忙 情 怕'],
  '⺼': ['Nhục (nhục nguyệt)', 'thịt, cơ thể', 'viết giống 月 nhưng là bộ thịt: 脸 脚 腿 胖'], '月': ['Nguyệt', 'mặt trăng, tháng', '朋 期 望 (nhiều chữ chỉ bộ phận cơ thể thật ra là bộ 肉)'], '肉': ['Nhục', 'thịt', '肉 腐'], '宀': ['Miên', 'mái nhà', '家 字 安 室'], '日': ['Nhật', 'mặt trời, ngày', 'thời gian, ánh sáng: 明 早 晚 时'], '曰': ['Viết', 'nói', 'dẹt hơn 日: 最 曾'],
  '艹': ['Thảo', 'cỏ', 'cây cỏ, rau: 花 草 茶 菜'], '阝': ['Phụ / Ấp', 'gò đồi (bên trái) / thành ấp (bên phải)', 'bên trái: 院 阳 陪; bên phải: 都 那 部'], '贝': ['Bối', 'vỏ sò (tiền)', 'tiền bạc, của cải: 贵 货 买 费'], '女': ['Nữ', 'phụ nữ', '妈 姐 好 她'], '一': ['Nhất', 'một', '不 下 三'], '刂': ['Đao (đao đứng)', 'dao', 'dạng đứng của 刀: 到 别 刻 利'], '刀': ['Đao', 'dao', '分 切'],
  '钅': ['Kim', 'kim loại', 'dạng giản thể của 金: 钱 银 铁 错'], '金': ['Kim', 'vàng, kim loại', '金 鉴'], '大': ['Đại', 'to lớn', '太 天 头'], '⺮': ['Trúc', 'tre', 'dạng trên đầu chữ của 竹: 笔 第 等 答'], '竹': ['Trúc', 'tre', '竹'], '火': ['Hoả', 'lửa', '灯 烧 炒 烟'], '灬': ['Hoả (bốn chấm hoả)', 'lửa', 'dạng nằm dưới chữ của 火: 热 照 点 熟'],
  '目': ['Mục', 'mắt', '看 眼 睡 睛'], '足': ['Túc', 'chân', 'đi lại bằng chân: 跑 跳 路 踢'], '巾': ['Cân', 'khăn', '帮 带 希 常'], '广': ['Nghiễm', 'mái nhà rộng', '店 床 座 应'], '禾': ['Hoà', 'cây lúa', '秋 种 和 科'], '攵': ['Phộc', 'đánh nhẹ', '教 放 数 收'], '力': ['Lực', 'sức lực', '动 助 加 男'], '页': ['Hiệt', 'đầu', '题 顾 颜 须'],
  '石': ['Thạch', 'đá', '码 研 碗 确'], '彳': ['Xích (nhân kép)', 'bước chân', '很 得 往 行'], '又': ['Hựu', 'tay phải, lại', '友 双 难 发'], '王': ['Ngọc (vương)', 'ngọc', 'đứng bên trái là bộ 玉: 玩 班 球 现'], '玉': ['Ngọc', 'ngọc', '玉 宝'], '车': ['Xa', 'xe', '辆 输 转 软'], '囗': ['Vi', 'vây quanh', '国 回 图 园'], '十': ['Thập', 'mười', '午 半 南 博'], '厂': ['Hán', 'sườn núi', '历 厅 压'],
  '门': ['Môn', 'cửa', '问 间 闻 闭'], '儿': ['Nhân (nhân đi)', 'chân người', '先 光 元 兄'], '冫': ['Băng (hai chấm thuỷ)', 'băng giá', '冷 冰 决 次'], '犭': ['Khuyển', 'chó, thú', '狗 猫 独 猜'], '犬': ['Khuyển', 'chó', '犬 哭 (dạng)'], '欠': ['Khiếm', 'há miệng, thiếu', '欢 歌 次 吹'], '田': ['Điền', 'ruộng', '男 留 界 累'], '米': ['Mễ', 'gạo', '粉 精 料 糖'], '皿': ['Mãnh', 'bát đĩa', '盘 盒 盐 盖'],
  '戈': ['Qua', 'giáo mác', '我 或 战 成'], '丿': ['Phiệt', 'nét phẩy', '么 久 乐'], '八': ['Bát', 'tám', '公 共 六 关'], '饣': ['Thực', 'ăn', 'dạng giản thể của 食: 饭 饿 馆 饱'], '食': ['Thực', 'ăn', '食 餐'], '尸': ['Thi', 'thân thể', '层 屋 展 居'], '寸': ['Thốn', 'tấc', '对 时 寺 封'], '走': ['Tẩu', 'chạy', '起 超 趣 越'], '二': ['Nhị', 'hai', '些 云 五'], '子': ['Tử', 'con', '孩 学 字 存'],
  '立': ['Lập', 'đứng', '站 新 亲 音'], '疒': ['Nạch', 'bệnh tật', '病 疼 痛 瘦'], '马': ['Mã', 'ngựa', '妈 吗 骑 验'], '酉': ['Dậu', 'bình rượu', '酒 醒 配 酸'], '衤': ['Y (y đứng)', 'áo', 'dạng đứng của 衣: 衬 被 裤 初'], '衣': ['Y', 'áo', '衣 装 表'], '方': ['Phương', 'vuông, hướng', '放 旅 旁 族'], '山': ['Sơn', 'núi', '岁 岛 岸'], '户': ['Hộ', 'cửa một cánh', '房 所 扇'],
  '雨': ['Vũ', 'mưa', '雪 雷 零 需'], '弓': ['Cung', 'cây cung', '张 弟 强 引'], '礻': ['Thị', 'thần linh, cúng tế', 'dạng đứng của 示: 礼 神 福 视'], '示': ['Thị', 'chỉ bảo, thần linh', '票 示'], '耳': ['Nhĩ', 'tai', '听 职 聊 取'], '丨': ['Cổn', 'nét sổ', '中 个 半'], '见': ['Kiến', 'thấy', '觉 观 视 现'], '穴': ['Huyệt', 'hang', '空 穿 窗 突'],
  '牛': ['Ngưu', 'trâu bò', '物 特 告 牵'], '亠': ['Đầu', 'nắp đậy', '京 交 六 市'], '夕': ['Tịch', 'buổi tối', '多 外 名 梦'], '工': ['Công', 'công việc', '左 差 功 巧'], '止': ['Chỉ', 'dừng', '正 步 此 歪'], '舌': ['Thiệt', 'lưỡi', '甜 舒 乱'], '白': ['Bạch', 'trắng', '百 的 皆'], '亅': ['Quyết', 'nét móc', '了 事 予'], '里': ['Lý', 'dặm, làng', '里 重 野 量'], '小': ['Tiểu', 'nhỏ', '少 尖 尘'], '⺌': ['Tiểu', 'nhỏ', 'dạng trên đầu chữ của 小: 当 常 堂'],
  '廾': ['Củng', 'chắp hai tay', '开 弄 异'], '彡': ['Sam', 'lông tóc, hoa văn', '形 影 须 彩'], '虫': ['Trùng', 'sâu bọ', '虾 蛋 蚊 蛇'], '丶': ['Chủ', 'nét chấm', '主 为 头'], '舟': ['Chu', 'thuyền', '船 航 般'], '士': ['Sĩ', 'kẻ sĩ', '声 喜 壮'], '歹': ['Đãi', 'xấu, chết', '死 残 殊'], '彐': ['Kệ', 'đầu con nhím', '当 录 归'], '幺': ['Yêu', 'nhỏ bé', '么 幼 乡'], '罒': ['Võng', 'cái lưới', '罗 罪 置 罚'], '网': ['Võng', 'cái lưới', '网'],
  '乚': ['Ất', 'nét gập', '乱 也 乳'], '乙': ['Ất', 'can Ất', '九 也'], '厶': ['Khư', 'riêng tư', '去 能 参 台'], '冖': ['Mịch', 'khăn trùm', '写 军 农'], '身': ['Thân', 'thân thể', '躺 躲 射'], '父': ['Phụ', 'cha', '爸 爷 爹'], '气': ['Khí', 'hơi, khí', '氛 氧'], '鸟': ['Điểu', 'chim', '鸡 鸭 鸣'], '入': ['Nhập', 'vào', '全 内'], '片': ['Phiến', 'tấm, mảnh', '版 牌'], '角': ['Giác', 'sừng, góc', '解 触'],
  '卩': ['Tiết', 'đốt tre', '印 却 即'], '母': ['Mẫu (Vô)', 'mẹ; chớ', '每 毒'], '羊': ['Dương', 'con dê', '美 差 养 着'], '羽': ['Vũ', 'lông vũ', '翻 习(phồn thể)'], '鱼': ['Ngư', 'cá', '鲜 鲸'], '黑': ['Hắc', 'đen', '默 点(phồn thể)'], '自': ['Tự', 'tự mình (mũi)', '臭 息'], '己': ['Kỷ', 'bản thân', '已 巴'], '隹': ['Chuy', 'chim đuôi ngắn', '难 准 集 谁'], '毛': ['Mao', 'lông', '毯 笔(phần dưới)'],
  '老': ['Lão', 'già', '考 者'], '耂': ['Lão', 'già', 'dạng trên đầu chữ của 老: 考 者 孝'], '高': ['Cao', 'cao', '高'], '风': ['Phong', 'gió', '风 飘'], '文': ['Văn', 'văn vẻ', '这(một phần) 斑'], '长': ['Trường', 'dài', '长'], '生': ['Sinh', 'sinh ra', '星 姓 性'], '飞': ['Phi', 'bay', '飞'], '面': ['Diện', 'mặt', '面'], '音': ['Âm', 'âm thanh', '意 章 响'], '用': ['Dụng', 'dùng', '用'],
  '西': ['Á (Tây)', 'che đậy', '要 票 需'], '覀': ['Á', 'che đậy', '要 票'], '色': ['Sắc', 'màu sắc', '色 艳'], '青': ['Thanh', 'màu xanh', '静 情 请'], '香': ['Hương', 'thơm', '香'], '首': ['Thủ', 'đầu', '首 道'], '龙': ['Long', 'rồng', '龙'], '皮': ['Bì', 'da', '被 破 波'], '麻': ['Ma', 'cây gai', '麻'], '黄': ['Hoàng', 'màu vàng', '黄'],
  '匚': ['Phương', 'cái hộp', '区 医 匹'], '凵': ['Khảm', 'há miệng', '出 画 函'], '冂': ['Quynh', 'vùng biên', '同 网 周'], '几': ['Kỷ', 'ghế dựa', '机 凡'], '斤': ['Cân', 'cái rìu', '新 近 所 断'], '矢': ['Thỉ', 'mũi tên', '知 短 矮'], '干': ['Can', 'thiên can, khiên', '干 平 年'], '夂': ['Truy', 'theo sau', '冬 各 备 务'], '匕': ['Chuỷ', 'cái thìa', '北 化 比'], '勹': ['Bao', 'bao bọc', '包 句 够'],
  '比': ['Tỷ', 'so sánh', '比 毕'], '而': ['Nhi', 'mà', '需 耐'], '殳': ['Thù', 'binh khí', '没 般 段'], '革': ['Cách', 'da thú', '鞋 靴'], '至': ['Chí', 'đến', '到 致 室'], '甘': ['Cam', 'ngọt', '甜 某'], '爫': ['Trảo', 'móng vuốt', '爱 采 受'], '爪': ['Trảo', 'móng vuốt', '爬 爪'], '卜': ['Bốc', 'xem bói', '外 卡 占'], '⺊': ['Bốc', 'xem bói', '上 卓'],
  '瓦': ['Ngoã', 'ngói', '瓶 瓷'], '弋': ['Dặc', 'bắn tên', '式 代'], '支': ['Chi', 'cành nhánh', '支'], '血': ['Huyết', 'máu', '血'], '舛': ['Suyễn', 'sai lầm', '舞'], '缶': ['Phẫu', 'đồ sành', '缺 罐'], '丬': ['Tường', 'tấm ván', '将 状 壮'], '齐': ['Tề', 'ngang bằng', '齐'], '疋': ['Sơ', 'đơn vị đo vải', '蛋 楚'], '艮': ['Cấn', 'bền cứng', '很 跟 眼 根'], '癶': ['Bát', 'gạt ra', '登 发(phồn thể)'],
  '牙': ['Nha', 'răng', '呀 穿 雅'], '巳': ['Tỵ', 'chi Tỵ', '包 导'], '玄': ['Huyền', 'màu đen huyền', '率 畜'], '骨': ['Cốt', 'xương', '滑 骨'], '瓜': ['Qua', 'quả dưa', '瓜'], '豆': ['Đậu', 'hạt đậu', '短 登 头(phồn thể)'], '鬼': ['Quỷ', 'ma quỷ', '魔'], '齿': ['Xỉ', 'răng', '龄'], '鼓': ['Cổ', 'cái trống', '鼓'], '矛': ['Mâu', 'cây giáo', '柔 务'], '鼠': ['Thử', 'con chuột', '鼠'], '虍': ['Hô', 'vằn hổ', '虎 虑 虚'], '虎': ['Hổ', 'con hổ', '虎'],
  '鼻': ['Tỵ', 'mũi', '鼻'], '肀': ['Duật', 'cây bút', '肃'], '攴': ['Phộc', 'đánh nhẹ', 'dạng gốc của 攵'], '臣': ['Thần', 'bề tôi', '卧 临'], '豸': ['Trãi', 'loài sâu không chân', '貌'], '爻': ['Hào', 'hào (Kinh Dịch)', '爽'], '鬲': ['Cách', 'cái đỉnh', '融'], '耒': ['Lỗi', 'cái cày', '耕'], '麦': ['Mạch', 'lúa mạch', '麦'], '谷': ['Cốc', 'thung lũng', '欲 俗'], '斗': ['Đẩu', 'cái đấu', '料 斜'], '豕': ['Thỉ', 'con lợn', '家 象'], '辛': ['Tân', 'cay đắng', '辣 辞'], '尢': ['Uông', 'yếu đuối', '就 尤'], '廴': ['Dẫn', 'bước dài', '建 延'], '夊': ['Tuy', 'đi chậm', '夏'], '禸': ['Nhựu', 'vết chân thú', '离 禽'], '⺀': ['Băng', 'băng giá', 'dạng biến thể'], '乛': ['Ất', 'nét gập', '买 予'], '无': ['Vô', 'không', '无'], '旡': ['Ký', 'nghẹn', '既'], '民': ['Dân', 'dân', '民']
};
const STROKES = [ // [tên, pinyin, tiếng Việt, chữ ví dụ, chỉ số nét]
  ['横', 'héng', 'Ngang: viết từ trái sang phải', '一', 0], ['竖', 'shù', 'Sổ: viết từ trên xuống dưới', '十', 1], ['撇', 'piě', 'Phẩy: từ trên phải xuống dưới trái', '人', 0], ['捺', 'nà', 'Mác: từ trên trái xuống dưới phải, cuối nét đè mạnh rồi nhấc bút', '人', 1],
  ['点', 'diǎn', 'Chấm: nét ngắn từ trên xuống', '六', 0], ['提', 'tí', 'Hất: từ dưới trái hất lên trên phải', '打', 2], ['横折', 'héngzhé', 'Ngang gập: ngang rồi gập xuống', '口', 1], ['竖钩', 'shùgōu', 'Sổ móc: sổ xuống rồi móc lên trái', '小', 0],
  ['横钩', 'hénggōu', 'Ngang móc', '写', 1], ['竖弯钩', 'shùwāngōu', 'Sổ cong móc', '儿', 1], ['斜钩', 'xiégōu', 'Móc chéo', '我', 4], ['卧钩', 'wògōu', 'Móc nằm', '心', 1],
  ['横折钩', 'héngzhégōu', 'Ngang gập móc', '月', 1], ['竖折', 'shùzhé', 'Sổ gập', '山', 1], ['撇折', 'piězhé', 'Phẩy gập', '么', 1], ['竖提', 'shùtí', 'Sổ hất', '长', 3]
];
const RULES = [ // [quy tắc TQ, tiếng Việt, chữ ví dụ]
  ['先横后竖', 'Ngang trước, sổ sau', '十'], ['先撇后捺', 'Phẩy trước, mác sau', '人'], ['从上到下', 'Trên trước, dưới sau', '三'], ['从左到右', 'Trái trước, phải sau', '你'],
  ['从外到内', 'Ngoài trước, trong sau', '月'], ['先里头后封口', 'Vào nhà trước, đóng cửa sau (nét đáy khung viết cuối)', '国'], ['先中间后两边', 'Giữa trước, hai bên sau', '小']
];

/* Khung luyện một chữ: hoạt hình thứ tự nét + tự viết bằng chuột/ngón tay (HanziWriter) */
function hzPanel(el, c, ctx) {
  el.innerHTML = `<div class="card hzp"><div class="mut">Đang tải dữ liệu nét chữ…</div></div>`;
  hzGet(c).then(d => {
    if (!d) { el.innerHTML = `<div class="card">Chưa có dữ liệu nét cho chữ <span class="zh">${esc(c)}</span> (cần kết nối mạng cho chữ ngoài danh sách HSK).</div>`; return; }
    const rad = d.r && RAD[d.r], dec = d.d && d.d[0] in IDS ? IDS[d.d[0]] : '', ws = wordsWithChar(c), rec = hzStore()[c];
    const py = ws.length ? [...new Set(ws.map(w => { const k = [...w.w].indexOf(c); const p = (w.p || '').split(/\s+/); return p.length === [...w.w].length ? p[k] : ''; }).filter(Boolean))].join(', ') : '';
    el.innerHTML = `<div class="card hzp"><div class="hzrow">
      <div class="hzleft"><div id="hzw" class="hzw"></div>
        <div class="row" style="justify-content:center;margin-top:8px"><button class="btn sm" id="hzAni">▶ Xem cách viết</button><button class="btn sm pri" id="hzQ1">✍ Tô theo mẫu</button><button class="btn sm" id="hzQ2">✍ Viết không mẫu</button></div>
        <div id="hzMsg" class="small" style="text-align:center;min-height:22px;margin-top:6px"></div></div>
      <div class="hzinfo"><div class="row"><span class="zh" style="font-size:54px;line-height:1">${esc(c)}</span><div>${py ? `<div class="py" style="font-size:20px">${esc(py)}</div>` : ''}<div><b>${d.s.length}</b> nét ${sayBtn(c)}</div>${rec ? `<div class="small mut">Đã luyện ${rec.n} lần${rec.best != null ? ` · ít lỗi nhất: ${rec.best}` : ''}</div>` : ''}</div></div>
        ${d.r ? `<p><b>Bộ thủ:</b> <span class="zh" style="font-size:22px">${esc(d.r)}</span> ${rad ? `– bộ <b>${esc(rad[0])}</b> (${esc(rad[1])})` : ''}</p>` : ''}
        ${dec ? `<p><b>Cấu tạo:</b> <span class="zh">${esc([...d.d.replace(/[⿰-⿻]/g, '')].map(x => x === '？' ? '…' : x).join(' + '))}</span> – kiểu ${dec}</p>` : ''}
        ${d.e ? `<p class="small mut"><b>Gợi ý nguồn gốc (EN):</b> ${esc(d.e)}</p>` : ''}
        ${ws.length ? `<p><b>Từ có chữ này (HSK ${LEVEL}):</b></p><div class="wlist">${ws.map(w => `<span><span class="zh">${esc(w.w)}</span> <span class="py">${esc(w.p)}</span> – ${esc(w.vi)}</span>`).join('')}</div>` : ''}
      </div></div>
      <h3>Thứ tự nét</h3>${hzStrip(d)}</div>`;
    if (!window.HanziWriter) { $('#hzw', el).innerHTML = hzSvg(d, { size: 240 }); $('#hzMsg', el).textContent = 'Không tải được thư viện viết chữ.'; return; }
    const W = HanziWriter.create($('#hzw', el), c, {
      width: 240, height: 240, padding: 10, showOutline: true, strokeAnimationSpeed: 1, delayBetweenStrokes: 250, strokeColor: '#22252b', outlineColor: '#e4ddd0', drawingColor: '#c0392b', highlightColor: '#f1b44c', drawingWidth: 22, showHintAfterMisses: 2,
      charDataLoader: (ch, ok) => ok({ strokes: d.s, medians: d.m, radStrokes: d.rs })
    });
    const msg = t => { $('#hzMsg', el).innerHTML = t; };
    $('#hzAni', el).onclick = () => { W.showOutline(); W.animateCharacter(); msg('Quan sát hướng đi và thứ tự từng nét.'); };
    const startQuiz = outline => {
      outline ? W.showOutline() : W.hideOutline(); W.hideCharacter(); msg(outline ? 'Dùng chuột hoặc ngón tay tô lần lượt từng nét theo đúng thứ tự.' : 'Viết theo trí nhớ. Sai 2 lần ở một nét sẽ có gợi ý.');
      W.quiz({ showHintAfterMisses: outline ? 1 : 2, onComplete: r => { const st = hzStore(), o = st[c] || { n: 0 }; o.n++; o.best = o.best == null ? r.totalMistakes : Math.min(o.best, r.totalMistakes); o.date = today(); st[c] = o; save(); msg(r.totalMistakes === 0 ? '🎉 Hoàn hảo! Đúng hết thứ tự nét.' : `Xong! Bạn sai <b>${r.totalMistakes}</b> lần. Viết lại để nhớ chắc hơn.`); ctx && ctx.onPracticed && ctx.onPracticed(c); } });
    };
    $('#hzQ1', el).onclick = () => startQuiz(true); $('#hzQ2', el).onclick = () => startQuiz(false);
  });
}
function hzGrid(chars, sel) { const st = hzStore(); return `<div class="hzgrid">${chars.map(c => `<button class="hzc ${c === sel ? 'on' : ''} ${st[c] ? 'done' : ''}" data-hz="${esc(c)}">${esc(c)}</button>`).join('')}</div>`; }
function partHanzi(d, el) {
  const chars = hanziOfDay(d);
  el.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Viết chữ Hán: ${chars.length} chữ mới hôm nay</h2><div class="row"><a class="btn sm" href="#/write/print/${encodeURIComponent(chars.join(''))}">🖨 In giấy luyện viết</a><a class="btn sm" href="#/write">📘 Học cách viết chữ</a></div></div>
    <p class="mut small">Đây là các chữ Hán lần đầu xuất hiện trong từ vựng hôm nay. Với mỗi chữ: xem cách viết → tô theo mẫu → viết không mẫu. Chữ đã luyện được đánh dấu xanh. Mới học viết chữ? Hãy đọc mục <a href="#/write">Viết chữ › Nhập môn</a> trước (nét cơ bản, quy tắc thứ tự nét, bộ thủ).</p>
    ${chars.length ? hzGrid(chars, chars[0]) : '<p>Hôm nay không có chữ mới (các chữ đều đã gặp ở những ngày trước). Bạn có thể ôn lại chữ ở mục <a href="#/write/practice">Luyện chữ</a>.</p>'}
    <div id="hzPanel"></div>
    <div class="row" style="margin-top:12px"><button class="btn pri" id="doneH">✓ Đã luyện viết xong</button>${nextBtn(d, 'hanzi')}</div></div>`;
  const open = c => { $$('.hzc', el).forEach(b => b.classList.toggle('on', b.dataset.hz === c)); hzPanel($('#hzPanel', el), c, { onPracticed: c2 => { const b = $(`.hzc[data-hz="${c2}"]`, el); b && b.classList.add('done'); } }); };
  $$('.hzc', el).forEach(b => b.onclick = () => open(b.dataset.hz));
  if (chars.length) open(chars[0]);
  $('#doneH', el).onclick = () => { markPart(d, 'hanzi', { chars: chars.length }); alertBox('Đã lưu phần viết chữ.'); const i = PARTS.findIndex(p => p[0] === 'hanzi'); if (PARTS[i + 1]) lesson(d, PARTS[i + 1][0]); };
}

function writePage(tab, arg) {
  tab = tab || 'intro';
  const tabs = [['intro', 'Nhập môn: nét và thứ tự nét'], ['radicals', 'Bộ thủ thường gặp'], ['practice', 'Luyện chữ'], ['print', 'In giấy luyện viết']];
  $('#main').innerHTML = `<h1>Viết chữ Hán <span class="mut small">写汉字</span></h1><div class="tabs">${tabs.map(t => `<a class="tab ${t[0] === tab ? 'on' : ''}" href="#/write/${t[0]}">${t[1]}</a>`).join('')}</div><div id="wp"><div class="card mut">Đang tải dữ liệu nét chữ…</div></div>`;
  const el = $('#wp');
  hzLoadUpTo(tab === 'practice' || tab === 'print' ? LEVEL : tab === 'intro' ? 2 : 1).then(() => {
    if (tab === 'intro') return writeIntro(el);
    if (tab === 'radicals') return writeRadicals(el);
    if (tab === 'practice') return writePractice(el, arg);
    if (tab === 'print') return writePrint(el, arg);
  });
}
function writeIntro(el) {
  const ok = c => HZ[c];
  el.innerHTML = `<div class="card"><h2 style="margin-top:0">1. Chữ Hán được ghép từ các nét (笔画 bǐhuà)</h2>
    <p>Mỗi chữ Hán được viết bằng một số nét theo thứ tự nhất định. Viết đúng thứ tự nét giúp chữ cân đối, viết nhanh hơn, nhớ chữ lâu hơn và tra từ điển viết tay chính xác hơn. Dưới đây là các nét cơ bản (nét được tô đỏ trong chữ ví dụ):</p>
    <div class="sgrid">${STROKES.map(s => ok(s[3]) ? `<div class="scell">${hzSvg(HZ[s[3]], { hl: s[4], upto: s[4], ghost: true, size: 84 })}<div><b class="zh">${s[0]}</b> <span class="py">${s[1]}</span></div><div class="small">${esc(s[2])}</div><div class="small mut">Ví dụ: <span class="zh">${s[3]}</span> (nét ${s[4] + 1})</div></div>` : '').join('')}</div></div>
    <div class="card"><h2 style="margin-top:0">2. Bảy quy tắc thứ tự nét (笔顺规则)</h2>
    ${RULES.map((r, k) => ok(r[2]) ? `<div class="rule"><div><b>${k + 1}. <span class="zh">${r[0]}</span></b> – ${esc(r[1])}. Ví dụ: <span class="zh" style="font-size:20px">${r[2]}</span> ${sayBtn(r[2])}</div>${hzStrip(HZ[r[2]], 46)}</div>` : '').join('')}
    <p class="note">Mẹo: khi gặp chữ mới, bấm “Xem cách viết” trong mục Luyện chữ. Các quy tắc trên đúng với đa số chữ, nhưng có ngoại lệ (ví dụ <span class="zh">火</span>, <span class="zh">必</span>), nên luôn kiểm tra bằng hoạt hình.</p></div>
    <div class="card"><h2 style="margin-top:0">3. Viết trong ô chữ điền (田字格 tiánzìgé)</h2>
      <div class="row" style="align-items:flex-start">${ok('永') ? hzSvg(HZ['永'], { size: 130 }) : ''}<div style="flex:1;min-width:260px"><p>Người Trung Quốc tập viết trong ô vuông có đường kẻ chữ thập và đường chéo. Các đường này giúp bạn đặt chữ vào giữa ô, chia tỉ lệ các bộ phận (trái – phải, trên – dưới) cho cân đối.</p>
      <ul><li>Chữ chiếm khoảng 4/5 ô, không chạm mép.</li><li>Chữ kiểu trái – phải (<span class="zh">你 好 明</span>): phần trái thường hẹp hơn phần phải.</li><li>Chữ kiểu trên – dưới (<span class="zh">字 想 花</span>): các phần xếp chồng, không kéo dài quá ô.</li><li>Chữ <span class="zh">永</span> (vĩnh) chứa gần đủ các nét cơ bản, xưa nay được dùng để luyện nét (“永字八法”).</li></ul></div></div></div>
    <div class="card"><h2 style="margin-top:0">4. Lỗi người Việt hay gặp</h2><ul>
      <li>Viết khung <span class="zh">口 日 国</span> theo kiểu vẽ hình vuông một nét: đúng ra là sổ trái → ngang gập → (nét trong) → ngang đáy đóng cuối cùng.</li>
      <li>Nhầm các chữ gần giống: <span class="zh">己 / 已 / 巳</span>, <span class="zh">土 / 士</span>, <span class="zh">未 / 末</span>, <span class="zh">人 / 入</span>, <span class="zh">日 / 曰</span>, <span class="zh">拨 / 拔</span>, <span class="zh">体 / 休</span>.</li>
      <li>Viết bộ <span class="zh">月</span> (nguyệt) và <span class="zh">⺼</span> (nhục) giống nhau là đúng, nhưng cần biết chữ chỉ cơ thể như <span class="zh">脸 脚 胖</span> thuộc bộ thịt.</li>
      <li>Quên chấm hoặc thừa chấm: <span class="zh">王</span> không có chấm, <span class="zh">玉</span> có chấm; <span class="zh">太 / 大 / 犬</span> khác nhau ở vị trí chấm.</li>
      <li>Viết phồn thể lẫn giản thể: HSK dùng chữ giản thể (<span class="zh">说 们 学</span>, không phải <span class="zh">說 們 學</span>).</li></ul></div>
    <div class="card"><h2 style="margin-top:0">5. Cách luyện mỗi ngày (5–10 phút)</h2><ol>
      <li>Xem hoạt hình thứ tự nét một lần, đọc to âm và nghĩa.</li><li>Tô theo mẫu 1–2 lần, rồi viết không mẫu cho đến khi không sai nét nào.</li>
      <li>Viết tay ra giấy (mục <a href="#/write/print">In giấy luyện viết</a>) mỗi chữ 5–10 lần, vừa viết vừa đọc to.</li>
      <li>Nhớ chữ qua bộ thủ: <span class="zh">妈</span> = <span class="zh">女</span> (nữ, chỉ nghĩa) + <span class="zh">马</span> (mã, gợi âm). Khoảng 80% chữ Hán là chữ hình thanh như vậy.</li>
      <li>Ngày hôm sau viết lại các chữ cũ không nhìn mẫu (ôn tập ngắt quãng).</li></ol>
      <a class="btn pri" href="#/write/practice">Bắt đầu luyện chữ →</a></div>`;
}
function writeRadicals(el) {
  const top = ['亻', '口', '氵', '扌', '木', '讠', '辶', '纟', '土', '心', '忄', '⺼', '宀', '日', '艹', '阝', '贝', '女', '刂', '钅', '⺮', '火', '灬', '目', '足', '巾', '广', '禾', '攵', '力', '页', '石', '彳', '又', '王', '车', '囗', '门', '冫', '犭', '欠', '田', '米', '皿', '饣', '尸', '走', '疒', '马', '衤', '礻', '雨', '耳', '穴', '虫', '鸟', '鱼', '见', '言', '食'];
  const cnt = {}; Object.keys(HZ).forEach(c => { const r = HZ[c].r; if (r) (cnt[r] = cnt[r] || []).push(c); });
  el.innerHTML = `<div class="card"><p>Bộ thủ (部首 bùshǒu) là bộ phận dùng để xếp chữ trong từ điển, thường gợi ý <b>nghĩa</b> của chữ. Biết khoảng 50 bộ thủ thường gặp, bạn có thể đoán nghĩa và nhớ được rất nhiều chữ. Tên bộ thủ ghi theo âm Hán Việt (như cách gọi quen thuộc của người Việt). Bấm vào một chữ để luyện viết.</p></div>
    <div class="card"><table class="radtab"><tr><th>Bộ</th><th>Tên (Hán Việt)</th><th>Nghĩa</th><th>Chữ HSK cấp 1 có bộ này</th></tr>
    ${top.filter(r => RAD[r]).map(r => `<tr><td class="zh" style="font-size:26px">${r}</td><td><b>${esc(RAD[r][0])}</b></td><td>${esc(RAD[r][1])}<div class="small mut">${esc(RAD[r][2])}</div></td><td class="zh">${(cnt[r] || []).slice(0, 10).map(c => `<a href="#/write/practice/${encodeURIComponent(c)}">${c}</a>`).join(' ') || '<span class="mut small">–</span>'}</td></tr>`).join('')}</table>
    <p class="mut small">Cột cuối lấy từ các chữ của HSK 1 (các chữ cấp cao hơn hiện khi bạn học cấp đó trong mục Luyện chữ).</p></div>`;
}
function writePractice(el, arg) {
  const pick1 = arg ? decodeURIComponent(arg) : '';
  const days = []; for (let d = 1; d <= NEW_DAYS; d++) days.push(d);
  const cur = Math.min(currentDay(), NEW_DAYS);
  el.innerHTML = `<div class="card"><div class="row"><label>Chữ theo ngày học: <select id="wpDay">${days.map(d => `<option value="${d}" ${d === cur ? 'selected' : ''}>Ngày ${d}</option>`).join('')}<option value="all">Tất cả chữ HSK ${LEVEL}</option></select></label>
      <label style="flex:1">Hoặc gõ chữ bất kỳ: <input type="text" id="wpQ" placeholder="ví dụ: 爱 或 学习" style="width:160px"></label><span class="mut small">Ô xanh: chữ đã luyện.</span></div>
      <div id="wpG" style="margin-top:10px"></div></div><div id="wpP"></div>`;
  const allChars = () => { const s = new Set(charsOfWords(V)); return [...s]; };
  const draw = (chars, sel) => {
    $('#wpG', el).innerHTML = hzGrid(chars, sel);
    $$('.hzc', el).forEach(b => b.onclick = () => { $$('.hzc', el).forEach(x => x.classList.toggle('on', x === b)); hzPanel($('#wpP', el), b.dataset.hz, { onPracticed: () => b.classList.add('done') }); });
    if (sel) hzPanel($('#wpP', el), sel, {});
  };
  const byDay = v => v === 'all' ? allChars() : hanziOfDay(+v);
  $('#wpDay', el).onchange = e => { const cs = byDay(e.target.value); draw(cs, cs[0]); };
  $('#wpQ', el).oninput = e => { const cs = [...e.target.value].filter(isHan); if (cs.length) draw([...new Set(cs)], cs[0]); };
  if (pick1) { $('#wpQ', el).value = pick1; draw([...new Set([...pick1].filter(isHan))], [...pick1].find(isHan)); }
  else { const cs = byDay(String(cur)); draw(cs, cs[0]); }
}
function writePrint(el, arg) {
  const init = arg ? decodeURIComponent(arg) : hanziOfDay(Math.min(currentDay(), NEW_DAYS)).join('');
  el.innerHTML = `<div class="card noprint"><p>Tạo giấy luyện viết ô chữ điền (田字格) để in ra và viết tay. Mỗi chữ một dòng: ô đầu là chữ mẫu, 3 ô chữ mờ để tô, còn lại để tự viết. Phía trên mỗi dòng có thứ tự nét.</p>
    <div class="row"><input type="text" id="prQ" value="${esc(init)}" style="flex:1;min-width:220px" placeholder="Nhập các chữ cần luyện"><label class="small"><input type="checkbox" id="prPy" checked> Pinyin</label><button class="btn pri" id="prGo">🖨 In</button></div>
    <p class="mut small">Gợi ý: khi in, chọn khổ A4, tắt “đầu trang và chân trang”. Có thể “Lưu thành PDF” để in sau.</p></div><div id="prOut" class="sheet"></div>`;
  const render = async () => {
    const cs = [...new Set([...$('#prQ', el).value].filter(isHan))].slice(0, 40), out = [];
    for (const c of cs) {
      const d = await hzGet(c); if (!d) continue;
      const ws = wordsWithChar(c), w = ws[0], py = w ? (w.p.split(/\s+/)[[...w.w].indexOf(c)] || '') : '';
      out.push(`<div class="prow"><div class="phead"><span class="zh">${c}</span> ${$('#prPy', el).checked && py ? `<span class="py">${esc(py)}</span>` : ''} <span class="mut small">${d.s.length} nét${w ? ' · ' + esc(w.w) + ' – ' + esc(w.vi) : ''}</span>${hzStrip(d, 26)}</div>
        <div class="pcells">${hzSvg(d, { size: 64 })}${[0, 1, 2].map(() => hzSvg(d, { size: 64, trace: true })).join('')}${Array(6).fill(`<svg class="hzsvg" viewBox="0 0 1024 1024" width="64" height="64"><rect x="4" y="4" width="1016" height="1016" class="b"/>${GRID}</svg>`).join('')}</div></div>`);
    }
    $('#prOut', el).innerHTML = out.join('') || '<p class="mut">Nhập chữ Hán để tạo giấy luyện viết.</p>';
  };
  $('#prQ', el).oninput = render; $('#prPy', el).onchange = render; $('#prGo', el).onclick = () => window.print();
  render();
}
