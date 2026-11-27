// Regenerates layouts.json from the label maker's source of truth.
import { writeFileSync } from 'node:fs';
import { LAYOUTS, toPoints } from '../../products/label-maker/src/js/layouts.js';
const r = (n) => Math.round(n * 1000) / 1000;
const conv = (v, unit, to) => (unit === to ? v : unit === 'in' ? v * 25.4 : v / 25.4);
const out = LAYOUTS.map((l) => {
  const g = (to) => ({
    page: { w: r(conv(l.page.w, l.unit, to)), h: r(conv(l.page.h, l.unit, to)) },
    label: { w: r(conv(l.label.w, l.unit, to)), h: r(conv(l.label.h, l.unit, to)), cornerRadius: r(conv(l.label.r || 0, l.unit, to)) },
    margin: { top: r(conv(l.margin.top, l.unit, to)), left: r(conv(l.margin.left, l.unit, to)) },
    pitch: { x: r(conv(l.pitch.x, l.unit, to)), y: r(conv(l.pitch.y, l.unit, to)) },
  });
  const p = toPoints(l);
  return {
    id: l.id, code: l.code, title: l.title, paper: l.page.name, source: l.source,
    columns: l.cols, rows: l.rows, perSheet: l.cols * l.rows, nativeUnit: l.unit,
    sameLayoutAs: l.sameAs ? String(l.sameAs).split(',').map((s) => s.trim()).filter(Boolean) : [],
    inches: g('in'), millimetres: g('mm'),
    points: { page: { w: r(p.pageW), h: r(p.pageH) }, label: { w: r(p.labelW), h: r(p.labelH), cornerRadius: r(p.radius) }, margin: { top: r(p.top), left: r(p.left) }, pitch: { x: r(p.pitchX), y: r(p.pitchY) } },
  };
});
writeFileSync(new URL('./layouts.json', import.meta.url), JSON.stringify({ version: 1, generated: new Date().toISOString().slice(0, 10), layouts: out }, null, 2) + '\n');
console.log(out.length, 'layouts');
