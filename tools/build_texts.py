#!/usr/bin/env python3
"""Dựng data/texts{N}.js (bài khoá) từ tools/texts/L{N}.txt.

Định dạng nguồn:
  # Tiêu đề Trung | Tiêu đề Việt | Chủ đề
  Tên：câu tiếng Trung | bản dịch           (hội thoại)
  - câu tiếng Trung | bản dịch              (đoạn văn)
  ? câu hỏi ~ dịch câu hỏi | *đáp án đúng | sai | sai
  ! ghi chú tiếng Việt
Pinyin được tạo tự động: từ có trong danh sách HSK 3.0 lấy pinyin của danh sách, chữ lẻ dùng pypinyin theo ngữ cảnh.
Cách chạy: python3 tools/build_texts.py   (cần: pip install pypinyin; node để đọc data/vocab*.js)
"""
import json, os, re, subprocess, sys
from pypinyin import pinyin, Style

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAMES = {'阿南': 'Ā Nán', '小雨': 'Xiǎoyǔ', '越南': 'Yuènán', '河内': 'Hénèi', '上海': 'Shànghǎi', '日本': 'Rìběn',
         '李明': 'Lǐ Míng', '王老师': 'Wáng lǎoshī', '胡志明市': 'Húzhìmíng Shì', '西安': 'Xī\'ān', '广州': 'Guǎngzhōu',
         '长城': 'Chángchéng', '故宫': 'Gùgōng', '杭州': 'Hángzhōu', '西湖': 'Xīhú', '云南': 'Yúnnán', '春节': 'Chūnjié',
         '中秋节': 'Zhōngqiūjié', '黄河': 'Huánghé', '长江': 'Chángjiāng', '孔子': 'Kǒngzǐ', '庄子': 'Zhuāngzǐ', '老张': 'Lǎo Zhāng',
         '小林': 'Xiǎolín', '陈': 'Chén', '会安': 'Huì\'ān', '下龙湾': 'Xiàlóng Wān', '岘港': 'Xiàngǎng', '丝绸之路': 'Sīchóu zhī Lù', '长安': 'Cháng\'ān', '兵马俑': 'Bīngmǎyǒng', '回民街': 'Huímín Jiē', '羊肉泡馍': 'yángròu pàomó', '肉夹馍': 'ròujiāmó', '四川': 'Sìchuān', '乌龙茶': 'wūlóngchá', '室友': 'shìyǒu', '监考': 'jiānkǎo', '茶满欺客': 'chá mǎn qī kè', '冰美式': 'bīng měishì', '国庆节': 'Guóqìngjié', '北海公园': 'Běihǎi Gōngyuán', '年夜饭': 'niányèfàn', '年糕': 'niángāo', '米粉': 'mǐfěn', '越南语': 'Yuènányǔ', '苏东坡': 'Sū Dōngpō', '东坡肉': 'Dōngpō ròu', '大熊猫': 'dàxióngmāo', '熊猫': 'xióngmāo', '乐乐': 'Lèle', '滴漏咖啡': 'dīlòu kāfēi', '鸡蛋咖啡': 'jīdàn kāfēi', '塞翁': 'Sài wēng', '黄州': 'Huángzhōu', '北宋': 'Běi Sòng', '胡同': 'hútòng', '四合院': 'sìhéyuàn', '厢房': 'xiāngfáng', '正房': 'zhèngfáng', '立春': 'Lìchūn', '清明': 'Qīngmíng', '夏至': 'Xiàzhì', '秋分': 'Qiūfēn', '冬至': 'Dōngzhì', '联合国教科文组织': 'Liánhéguó Jiàokēwén Zǔzhī', '二十四节气': 'èrshísì jiéqi', '东坡': 'Dōngpō', '庄子': 'Zhuāngzǐ', '福建': 'Fújiàn', '闽南话': 'Mǐnnán huà', '断舍离': 'duàn shě lí', '朋友圈': 'péngyouquān', '牛肉粉': 'niúròu fěn', '树联网': 'shù liánwǎng', '人间世': 'Rénjiān Shì', '马拉松': 'mǎlāsōng'}
PUNCT = '，。！？；：、""''（）《》…—,.!?;:'


def load_vocab():
    js = "const o={};for(const n of [1,2,3,4,5,6]){global.window={};require('%s/data/vocab'+(n===6?'':n)+'.js');o[n]=window.VOCAB.map(w=>[w.w,w.p,w.vi])}console.log(JSON.stringify(o))" % ROOT
    data = json.loads(subprocess.check_output(['node', '-e', js]))
    lex = {}
    for lv in range(1, 7):
        for w, p, vi in data[str(lv)]:
            if w not in lex:
                lex[w] = (lv, p, vi)
    return lex


LEX = load_vocab()
MAXLEN = max(len(w) for w in list(LEX) + list(NAMES))


EXTRA = {'一下', '这个', '那个', '一点', '不太', '有点'}
NUM = set('零一二三四五六七八九十百千万两几')


def segment(s):
    """Tách từ kiểu khớp dài nhất; dấu / trong nguồn dùng để ép ranh giới từ."""
    out = []
    for part in s.split('/'):
        out += _segment(part)
    # gộp số đếm liền nhau: 二十五, 十二
    res = []
    for w in out:
        if res and len(w) == 1 and w in NUM and w != '几' and res[-1] and all(c in NUM and c != '几' for c in res[-1]):
            res[-1] += w
        else:
            res.append(w)
    return res


def _segment(s):
    out, i = [], 0
    while i < len(s):
        for L in range(min(MAXLEN, len(s) - i), 0, -1):
            w = s[i:i + L]
            if w in NAMES or w in LEX or w in EXTRA or L == 1:
                out.append(w); i += L; break
    return out


def is_han(c):
    return '一' <= c <= '鿿'


def join_syl(sy):
    out = sy[0]
    for x in sy[1:]:
        out += ("'" + x) if x[:1].lower() in 'aāáǎàeēéěèoōóǒò' else x
    return out


def tone(syl):
    for ch in syl:
        for t, group in enumerate(['āēīōūǖ', 'áéíóúǘ', 'ǎěǐǒǔǚ', 'àèìòùǜ'], 1):
            if ch in group: return t
    return 0


def line_pinyin(s):
    """Pinyin theo từ, cách nhau bằng dấu cách, viết hoa đầu câu và tên riêng."""
    forced = {}
    def _ov(m):
        return m.group(1)
    # X{pinyin} ép cách đọc cho chữ X
    pos, clean = 0, ''
    for m in re.finditer(r'(.)\{([^}]+)\}', s):
        clean += s[pos:m.start()] + m.group(1)
        forced[len(clean.replace('/', '')) - 1] = m.group(2)
        pos = m.end()
    s = clean + s[pos:]
    orig = s
    plain = s.replace('/', '')
    flat = [seg[0] for seg in pinyin(plain, style=Style.TONE, errors=lambda x: list(x))]
    assert len(flat) == len(plain), (s, flat)
    # luật ngữ cảnh cho chữ đa âm đứng riêng (từ ghép đã lấy theo danh sách HSK)
    segs, k0, single = segment(orig), 0, set()
    for w in segs:
        if len(w) == 1: single.add(k0)
        k0 += len(w)
    for k, c in enumerate(plain):
        if k not in single: continue
        nc = plain[k + 1] if k + 1 < len(plain) else ''
        if c in '地': flat[k] = 'de'
        elif c == '了': flat[k] = 'le'
        elif c == '都': flat[k] = 'dōu'
        elif c == '得': flat[k] = 'dé' if nc in '了到' else 'de'
        elif c == '教': flat[k] = 'jiāo'
        elif c == '长': flat[k] = 'zhǎng' if nc and nc in '得着了成出在大' else 'cháng'
        elif c == '着': flat[k] = 'zhe'
    for k, v in forced.items(): flat[k] = v
    # biến điệu 一 / 不
    for k, c in enumerate(plain):
        if c not in '一不': continue
        nxt = flat[k + 1] if k + 1 < len(plain) and is_han(plain[k + 1]) else ''
        t = tone(nxt)
        if c == '不':
            flat[k] = 'bú' if t == 4 else 'bù'
        else:
            prev = plain[k - 1] if k else ''
            nc = plain[k + 1] if k + 1 < len(plain) else ''
            if prev in NUM or prev == '第' or nc in NUM or not nxt or nc in '月号':
                flat[k] = 'yī'
            else:
                flat[k] = 'yí' if t == 4 or nc == '个' else 'yì'
    words, i = [], 0
    for w in segment(orig):
        sy = flat[i:i + len(w)]
        if w in NAMES:
            txt = NAMES[w]
        elif not is_han(w[0]):
            txt = w
        elif len(w) > 1 and w in LEX and '一' not in w and '不' not in w and all(is_han(c) for c in w) and len(LEX[w][1].split()) == len(w):
            txt = join_syl([('r' if c == '儿' and k else x) for k, (c, x) in enumerate(zip(w, LEX[w][1].split()))])
        else:
            if len(w) == 3 and (w[1] == '不' or (w[1] == '一' and w[0] == w[2])):
                sy = sy[:1] + [{'不': 'bu', '一': 'yi'}[w[1]]] + sy[2:]
            sy = [('r' if c == '儿' and k else x) for k, (c, x) in enumerate(zip(w, sy))]
            txt = join_syl(sy)
        words.append((w, txt))
        i += len(w)
    res, cap, opened = '', True, False
    for w, txt in words:
        if w == '儿' and res and res[-1].isalpha():
            res += 'r'; continue
        if not is_han(w[0]):
            if w in '“《（':
                res += (' ' if res else '') + {'“': '"', '《': '«', '（': '('}[w]; opened = True
            elif w in '”》）':
                res = res.rstrip() + {'”': '"', '》': '»', '）': ')'}[w]
            else:
                res = res.rstrip() + {'，': ',', '。': '.', '！': '!', '？': '?', '；': ';', '：': ':', '、': ','}.get(w, w)
            if w in '。！？!?.': cap = True
            if w == '“' and res[-3:-2] == ':': cap = True
            continue
        if cap and txt: txt = txt[0].upper() + txt[1:]
        cap = False
        if res and not opened: res += ' '
        opened = False
        res += txt
    return re.sub(r'\s+', ' ', res).strip()


def load_extra():
    ex, cur = {}, None
    for ln in open(os.path.join(ROOT, 'tools', 'texts', 'extra.txt'), encoding='utf-8'):
        ln = ln.strip()
        if not ln or ln.startswith('#'): continue
        if ln.startswith('@'): cur = ln[1:].strip(); ex[cur] = []; continue
        w, p, vi = [x.strip() for x in ln.split('|')]
        ex[cur].append([w, p, vi, 0])
    return ex


EXTRA_GLOSS = load_extra()


def build(level):
    src = open(os.path.join(ROOT, 'tools', 'texts', 'L%d.txt' % level), encoding='utf-8').read()
    texts, report = [], []
    for block in re.split(r'^# ', src, flags=re.M)[1:]:
        lines = block.strip('\n').split('\n')
        t, tv, topic = [x.strip() for x in lines[0].split('|')]
        T = {'t': t, 'tv': tv, 'topic': topic, 'lines': [], 'q': [], 'notes': [], 'kind': 'dialog'}
        for ln in lines[1:]:
            ln = ln.strip()
            if not ln: continue
            if ln.startswith('?'):
                parts = [x.strip() for x in ln[1:].split('|')]
                q, qv = (parts[0].split('~') + [''])[:2]
                opts = parts[1:]
                a = next(i for i, o in enumerate(opts) if o.startswith('*'))
                T['q'].append({'q': q.strip(), 'qv': qv.strip(), 'o': [o.lstrip('*') for o in opts], 'a': a})
            elif ln.startswith('!'):
                T['notes'].append(ln[1:].strip())
            else:
                zh, vi = [x.strip() for x in ln.split('|', 1)]
                k = [0]
                zh = re.sub('"', lambda m: '“' if (k.__setitem__(0, k[0] + 1) or k[0] % 2) else '”', zh)
                sp = ''
                if zh.startswith('- '):
                    zh = zh[2:].strip(); T['kind'] = 'passage'
                else:
                    m = re.match(r'^([^：]{1,5})：(.*)$', zh)
                    if m: sp, zh = m.group(1), m.group(2)
                T['lines'].append({'sp': sp, 'zh': re.sub(r'\{[^}]+\}', '', zh).replace('/', ''), 'seg': re.sub(r'\{[^}]+\}', '', zh), 'py': line_pinyin(zh), 'vi': vi})
        # Từ vựng của bài: lấy từ danh sách HSK 3.0
        seen, words, above, unknown = set(), [], [], []
        for L in T['lines']:
            for w in segment(L['sp'] + '，' + L.pop('seg')):
                if w in seen or w in NAMES or not is_han(w[0]): continue
                seen.add(w)
                if w in LEX:
                    lv, p, vi = LEX[w]
                    if lv == level or (lv > level and len(w) > 1) or (lv > level and len(w) == 1):
                        words.append([w, p, vi, lv])
                    if lv > level: above.append('%s(%d)' % (w, lv))
                elif not all(c in NUM for c in w) and w not in EXTRA:
                    unknown.append(w)
        T['words'] = sorted(words, key=lambda x: (x[3] != level, x[3]))
        have = {w[0] for w in words}
        for e in EXTRA_GLOSS.pop(t, []):
            if e[0] in LEX:
                lv, p, vi = LEX[e[0]]
                if e[0] not in have: T['words'].append([e[0], p, vi, lv])
            elif e[0] not in have:
                T['words'].append(e)
        texts.append(T)
        report.append('%s: >cấp: %s | ngoài DS: %s' % (t, ' '.join(above) or '-', ' '.join(unknown) or '-'))
    with open(os.path.join(ROOT, 'data', 'texts%d.js' % level), 'w', encoding='utf-8') as f:
        f.write('window.TEXTS=' + json.dumps(texts, ensure_ascii=False, separators=(',', ':')) + ';\n')
    return texts, report


if __name__ == '__main__':
    levels = [int(x) for x in sys.argv[1:]] or [n for n in range(1, 7) if os.path.exists(os.path.join(ROOT, 'tools', 'texts', 'L%d.txt' % n))]
    for n in levels:
        texts, rep = build(n)
        print('== HSK %d: %d bài, %d chữ' % (n, len(texts), sum(len(l['zh']) for t in texts for l in t['lines'])))
        print('\n'.join(rep))
    if EXTRA_GLOSS: print('Chưa dùng trong extra.txt:', list(EXTRA_GLOSS))
