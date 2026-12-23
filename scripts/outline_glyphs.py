"""Shapes short words with HarfBuzz and writes them as SVG outlines, so the Nastaliq motto shows without
downloading a 200 KB font in the English interface, and the share image renders the same on every machine.
Usage: pip install uharfbuzz fonttools brotli && python scripts/outline_glyphs.py"""
import io, json, pathlib
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.varLib.instancer import instantiateVariableFont

root = pathlib.Path(__file__).resolve().parent.parent
mods = root / "node_modules"
GULZAR = mods / "@fontsource/gulzar/files/gulzar-arabic-400-normal.woff2"
FRAUNCES = mods / "@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2"

def load(path, axes=None):
    font = TTFont(path)
    if axes:
        font = instantiateVariableFont(font, axes)
    font.flavor = None
    buf = io.BytesIO(); font.save(buf)
    return font, hb.Font(hb.Face(buf.getvalue()))

def outline(pair, text):
    font, shaper = pair
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(shaper, buf)
    glyphs, order = font.getGlyphSet(), font.getGlyphOrder()
    pen, bounds, x, y = SVGPathPen(glyphs, ntos=lambda v: str(round(v))), BoundsPen(glyphs), 0, 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        m = (1, 0, 0, -1, x + pos.x_offset, -(y + pos.y_offset))
        g = glyphs[order[info.codepoint]]
        g.draw(TransformPen(pen, m)); g.draw(TransformPen(bounds, m))
        x += pos.x_advance; y += pos.y_advance
    x0, y0, x1, y1 = bounds.bounds
    return {"viewBox": f"{round(x0)} {round(y0)} {round(x1 - x0)} {round(y1 - y0)}", "d": pen.getCommands()}

gulzar = load(GULZAR)
serif = load(FRAUNCES, {"opsz": 144, "wght": 420, "SOFT": 60, "WONK": 1})
out = {"ilm": outline(gulzar, "علم"), "tafakkur": outline(gulzar, "تفکر"), "tadabbur": outline(gulzar, "تدبر"), "urdu": outline(gulzar, "اردو")}
(root / "src/components/ui/glyphs.json").write_text(json.dumps(out, ensure_ascii=False) + "\n")
share = {"line1": outline(serif, "WUM Digital Library"), "line2": outline(serif, "The Women University Multan"), "motto": outline(serif, "Ilm · Tafakkur · Tadabbur"), **out}
(root / "scripts/share-outlines.json").write_text(json.dumps(share, ensure_ascii=False) + "\n")
