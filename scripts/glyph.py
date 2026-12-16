# بيطلّع شكل حرف د وكلمة «دُفعة» من خط Reem Kufi كـ SVG path.
# محتاج: pip install fonttools uharfbuzz brotli — وبيتشغل من جذر الريبو: python scripts/glyph.py
# الناتج scripts/<name>.path، وبعدها الأرقام بتتنقل لـ src/lib/glyphs.ts.
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

SRC = 'docs/brand/reem-kufi-arabic-700-normal.woff2'
TTF = '/tmp/rk.ttf'

f = TTFont(SRC)
f.flavor = None
f.save(TTF)
font = hb.Font(hb.Face(hb.Blob.from_file_path(TTF)))
tt = TTFont(TTF)
gs = tt.getGlyphSet()
order = tt.getGlyphOrder()


def shape(text):
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(font, buf, {})
    pen = SVGPathPen(gs)
    x = 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        tp = TransformPen(pen, (1, 0, 0, -1, x + pos.x_offset, -pos.y_offset))
        gs[order[info.codepoint]].draw(tp)
        x += pos.x_advance
    return pen.getCommands()


for name, text in [('dal', 'د'), ('word', 'دُفعة')]:
    open(f'scripts/{name}.path', 'w').write(shape(text))
