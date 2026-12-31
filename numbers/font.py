# Makes numbers/digits.woff2, the font of the numbers on the boards, from an open-licensed font. Needs fonttools and brotli.
# Usage: font.py source.woff2 digits.woff2 [scale]
# The size and the vertical middle are written into the file, because Safari ignores the CSS that would set them.
import sys
from fontTools.ttLib import TTFont
from fontTools import subset
src,out=sys.argv[1:3];scale=float(sys.argv[3]) if len(sys.argv)>3 else 1
f=TTFont(src);o=subset.Options();o.layout_features=[];o.hinting=False
s=subset.Subsetter(o);s.populate(text='0123456789+=');s.subset(f)
g=f.getGlyphSet();from fontTools.pens.boundsPen import BoundsPen
b=BoundsPen(g);g[f.getBestCmap()[ord('1')]].draw(b);cap=b.bounds[3]
f['head'].unitsPerEm=em=round(f['head'].unitsPerEm/scale)
down=round((em*1.2-cap)/2);up=cap+down   # half of (up - down) is the middle of a digit
h,w=f['hhea'],f['OS/2'];h.ascent=w.sTypoAscender=w.usWinAscent=up;h.descent=w.sTypoDescender=-down;w.usWinDescent=down;h.lineGap=w.sTypoLineGap=0
f.flavor='woff2';f.save(out);print(out,'digit height',round(cap/em,3))
