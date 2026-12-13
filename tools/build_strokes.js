// Dựng data/hanzi/L{N}.js: dữ liệu nét chữ (thứ tự nét) cho các chữ Hán xuất hiện lần đầu ở cấp N.
// Nguồn: hanzi-writer-data (npm, dữ liệu Make Me a Hanzi, giấy phép Arphic Public License) và dictionary.txt của makemeahanzi.
// Cách chạy: npm pack hanzi-writer-data && tar xzf hanzi-writer-data-*.tgz -C /tmp/hwd
//            curl -o /tmp/mmah_dict.txt https://raw.githubusercontent.com/skishore/makemeahanzi/master/dictionary.txt
//            node tools/build_strokes.js /tmp/hwd/package /tmp/mmah_dict.txt
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const [dataDir, dictFile] = process.argv.slice(2);
const dict = {};
for (const ln of fs.readFileSync(dictFile, 'utf8').split('\n')) { if (!ln.trim()) continue; const o = JSON.parse(ln); dict[o.character] = o; }
const seen = new Set(), stats = [], lists = {};
for (let n = 1; n <= 6; n++) {
  global.window = {}; require(path.join(ROOT, 'data', 'vocab' + (n === 6 ? '' : n) + '.js'));
  const chars = [];
  for (const w of window.VOCAB) for (const c of w.w) if (/[一-鿿]/.test(c) && !seen.has(c)) { seen.add(c); chars.push(c); }
  lists[n] = chars.join('');
  const out = {};
  for (const c of chars) {
    const f = path.join(dataDir, c + '.json');
    if (!fs.existsSync(f)) continue;
    const j = JSON.parse(fs.readFileSync(f, 'utf8')), d = dict[c] || {};
    out[c] = { s: j.strokes, m: j.medians, r: d.radical || '', d: d.decomposition || '', e: (d.etymology && d.etymology.hint) || '' };
    if (j.radStrokes) out[c].rs = j.radStrokes;
  }
  fs.writeFileSync(path.join(ROOT, 'data', 'hanzi', 'L' + n + '.js'), 'HZ_ADD(' + n + ',' + JSON.stringify(out) + ');\n');
  stats.push(`L${n}: ${Object.keys(out).length}/${chars.length} chữ`);
}
fs.writeFileSync(path.join(ROOT, 'data', 'hanzi', 'chars.js'), 'window.HZ_LEVEL_CHARS=' + JSON.stringify(lists) + ';\n');
console.log(stats.join('\n'));
