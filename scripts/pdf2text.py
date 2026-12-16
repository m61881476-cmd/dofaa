#!/usr/bin/env python3
"""بيطلّع كلام المراجعات من ملفات PDF (منسوخة من مذاكِر) لملف JSON يتعرض جوه دُفعة بخط الآيفون.
   الـ PDF معمول بكروم، والحروف فيه مترتبة من الشمال لليمين، والحروف الملزوقة (زي «لا») حرف واحد.
   فبنقلب ترتيب الحروف نفسها (مش اللي جوه الحرف الملزوق) عشان الكلام يطلع صح، والأرقام والإنجليزي بيفضلوا زي ما هم.
   الاستعمال: python3 scripts/pdf2text.py content/pdfs static/finals/text"""
import json, re, sys, unicodedata, logging
logging.disable(logging.WARNING)
from collections import Counter, defaultdict
from pathlib import Path
from pdfminer.high_level import extract_pages
from pdfminer.layout import LTChar

pdfs, out = Path(sys.argv[1]), Path(sys.argv[2])
LTR = re.compile(r'[A-Za-z0-9٠-٩.,%/+=×\-–()\[\]:]')
LTR_CORE = re.compile(r'[A-Za-z0-9٠-٩]')
MIRROR = str.maketrans('()[]«»', ')(][»«')

class _Sp:
    def get_text(self): return ' '

def chars_of(layout):
    for el in layout:
        if isinstance(el, LTChar): yield el
        elif hasattr(el, '__iter__'): yield from chars_of(el)

def logical(cs):
    """الحروف بالترتيب المرئي (من الشمال) → بالترتيب الصح للقراءة"""
    runs, cur, kind = [], [], None
    for c in cs:
        t = c.get_text()
        k = 'L' if LTR_CORE.search(t) else ('N' if LTR.fullmatch(t) or t == ' ' else 'R')
        if k == 'N': k = kind if kind == 'L' else 'R'
        if k != kind and cur: runs.append((kind, cur)); cur = []
        kind = k; cur.append(t)
    if cur: runs.append((kind, cur))
    txt = []
    for k, r in reversed(runs):
        txt.append(''.join(r) if k == 'L' else ''.join(x.translate(MIRROR) for x in reversed(r)))
    return ''.join(txt)

def clean(cl):
    t = unicodedata.normalize('NFKC', logical(cl)).replace('\x00', '')
    t = re.sub('([\u0621-\u064a])(\\d)', r'\1 \2', t)
    t = re.sub('(\\d)([\u0621-\u064a])', r'\1 \2', t)
    t = re.sub(' ([\u064b-\u0652])', r'\1', t)
    t = re.sub(r'\s+', ' ', t).strip()
    return re.sub('^[\u064b-\u0652]+$', '', t)

def to_cells(cs):
    size = max(c.size for c in cs)
    cells, cur = [], [cs[0]]
    for a, b in zip(cs, cs[1:]):
        gap = b.x0 - a.x1
        if gap > size * 1.6: cells.append(cur); cur = []
        elif gap > size * 0.18 and a.get_text() != ' ' and b.get_text() != ' ':
            cur.append(_Sp())  # مسافة بين كلمتين
        cur.append(b)
    cells.append(cur)
    texts = [t for t in (clean(cl) for cl in reversed(cells)) if t]  # الخانات من اليمين للشمال
    return (texts, size, cs[0].fontname) if texts else None

def page_rows(layout):
    lines = defaultdict(list)
    for c in chars_of(layout):
        if not c.get_text().strip(): continue
        lines[round(c.y0 / 3)].append(c)
    ys = sorted(lines, reverse=True)
    L = [sorted(lines[y], key=lambda c: c.x0) for y in ys]
    W = layout.width
    # الصفحة عمودين؟ بندوّر على خط طولي في النص مفيش كلام بيعدّي عليه
    best, gx = None, W / 2
    for x in range(int(0.38 * W), int(0.62 * W), 2):
        n = sum(1 for cs in L if any(c.x0 < x < c.x1 for c in cs))
        if best is None or n < best: best, gx = n, x
    both = sum(1 for cs in L if any(c.x1 < gx for c in cs) and any(c.x0 > gx for c in cs))
    two = best is not None and best <= 0.3 * len(L) and both >= 0.3 * len(L)
    rows, colR, colL = [], [], []
    for cs in L:
        spans = any(c.x0 < gx < c.x1 for c in cs)
        if two and not spans:
            r = [c for c in cs if c.x0 >= gx]; l = [c for c in cs if c.x1 <= gx]
            if r and (x := to_cells(r)): colR.append(x)
            if l and (x := to_cells(l)): colL.append(x)
        else:
            rows += colR + colL; colR, colL = [], []
            if (x := to_cells(cs)): rows.append(x)
    return rows + colR + colL

docs = {}
for pdf in sorted(pdfs.glob('*.pdf')):
    pages = [page_rows(p) for p in extract_pages(str(pdf))]
    seen = Counter(' '.join(t) for pg in pages for t, _, _ in pg)
    blocks = []
    for pg in pages:
        for texts, size, font in pg:
            key = ' '.join(texts)
            if seen[key] > 2 and len(pages) > 2: continue  # هيدر وفوتر بيتكرروا
            if re.fullmatch(r'مذا\S*كر\s*·.*', key) or re.fullmatch(r'\d+\s*/\s*\d+', key): continue
            bold = 'Bold' in font or 'SemiBold' in font
            if len(texts) >= 3 or (len(texts) == 2 and not bold):
                blocks.append({'row': texts}); continue
            text = ' '.join(texts)
            if size >= 13 or (bold and len(text) < 70):
                blocks.append({'h': text, 'big': size >= 16}); continue
            prev = blocks[-1] if blocks else None
            if prev and 'p' in prev and prev.get('_w', 0) > 70 and not re.search(r'[.:؟!»]$', prev['p']) and not re.match(r'^(\d+[.)]|[•·✓✗✅❌⭐])', text):
                prev['p'] += ' ' + text
            else:
                blocks.append({'p': text})
            blocks[-1]['_w'] = len(text)
    # إيموجي لوحده في سطر: بيتحط قدام اللي بعده
    fixed = []
    for b in blocks:
        b.pop('_w', None)
        lone = fixed and next((fixed[-1].get(k) for k in ('p', 'h') if fixed[-1].get(k)), None)
        if lone and not re.search('[\u0621-\u064aA-Za-z0-9]', lone):
            e = lone.strip(); fixed.pop()
            for k in ('h', 'p'):
                if k in b: b[k] = e + ' ' + b[k]
            if 'row' in b: b['row'][0] = e + ' ' + b['row'][0]
        fixed.append(b)
    blocks = [b for b in fixed if (b.get('p') or b.get('h') or b.get('row'))]
    docs[pdf.stem] = blocks
    print(pdf.stem, len(blocks), 'blocks')
out.mkdir(parents=True, exist_ok=True)
for k, v in docs.items():
    (out / f'{k}.json').write_text(json.dumps(v, ensure_ascii=False, separators=(',', ':')))
