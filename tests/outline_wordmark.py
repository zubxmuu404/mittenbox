"""Run with a genuine La Belle Aurore TTF supplied locally. Requires fonttools."""
import sys,pathlib,xml.etree.ElementTree as E
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
font=TTFont(sys.argv[1]); names=font['name']; assert 'La Belle Aurore' in names.getDebugName(1), 'Wrong font family'
gs=font.getGlyphSet(); cmap=font.getBestCmap(); upm=font['head'].unitsPerEm; ns='{http://www.w3.org/2000/svg}'; E.register_namespace('',ns[1:-1]); root=pathlib.Path(__file__).parents[1]
for f in (root/'assets/brand').glob('logo-*.svg'):
 t=E.parse(f); r=t.getroot(); el=next((x for x in r.findall(ns+'text') if x.text=='MittenBox'),None)
 if el is None:continue
 glyphs=[cmap[ord(c)] for c in el.text]; scale=float(el.get('font-size'))/upm; width=sum(gs[g].width for g in glyphs); x=float(el.get('x'))-width*scale/2; y=float(el.get('y')); group=E.Element(ns+'g',{'fill':'#54372A','aria-label':'MittenBox','transform':f'translate({x} {y}) scale({scale} {-scale})'}); offset=0
 for g in glyphs:
  pen=SVGPathPen(gs);gs[g].draw(pen);E.SubElement(group,ns+'path',{'d':pen.getCommands(),'transform':f'translate({offset} 0)'});offset+=gs[g].width
 r.insert(list(r).index(el),group);r.remove(el);t.write(f,encoding='unicode')
print('Outlined wordmark; inspect optical spacing and font shaping before approval.')
