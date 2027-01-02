/** Ansicht „Auslöser-Schleife“: Auslöser, Verlangen, Handlung, Erleichterung und die Zeichen einer Sucht. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { L, T, card, cardTitle, fit, frame, label, loc, meter, paragraph, split, type BiText, type PanelView } from '../../../sim-core/bio';
import { craving, LEARNED, matches, type Change } from './model';
import { ball, cup, phone, photoAt } from './draw';

export const PLACE: Record<string, BiText> = { sofa: L('Sofa', 'sofa'), bus: L('Bus', 'bus'), tisch: L('Schreibtisch', 'desk') };
export const TIME: Record<string, BiText> = { abend: L('abends', 'evening'), mittag: L('mittags', 'midday'), morgen: L('morgens', 'morning') };
export const MOOD: Record<string, BiText> = { langeweile: L('Langeweile', 'boredom'), stress: L('Stress', 'stress'), froh: L('gute Laune', 'good mood') };
export const CHANGE: Record<Change, BiText> = {
  nichts: L('nichts ändern', 'change nothing'),
  ausloeser: L('Auslöser wegräumen', 'remove the cue'),
  warten: L('Verlangen abwarten', 'wait out the craving'),
  handlung: L('Handlung ersetzen', 'replace the action'),
};
const NOTE: Record<Change, BiText> = {
  nichts: L('Jeder Durchlauf übt die Schleife. So wird der Auslöser mit der Zeit stärker. Das ist Lernen, keine Willensschwäche.', 'Every round practises the loop. So the cue gets stronger over time. This is learning, not a weak will.'),
  ausloeser: L('Liegt das Gerät oder die Tasse außer Sicht, erinnert weniger daran. Das Verlangen wird schwächer.', 'If the device or the cup is out of sight, there is less to remind you. The craving gets weaker.'),
  warten: L('Ein Verlangen steigt an und lässt oft wieder nach, auch ohne dass man ihm folgt.', 'A craving rises and often fades again, even if you do not give in.'),
  handlung: L('Gleicher Auslöser, andere Handlung: zum Beispiel kurz rausgehen oder mit jemandem reden. Mit Übung entsteht ein neuer Weg.', 'Same cue, different action: for example step outside or talk to someone. With practice a new path forms.'),
};
export const SIGNS: readonly BiText[] = [
  L('starkes Verlangen', 'a strong craving'),
  L('öfter oder länger als gewollt', 'more often or longer than intended'),
  L('weitermachen, obwohl es schadet', 'carrying on although it does harm'),
  L('anderes wird unwichtig', 'other things stop mattering'),
];

type Point = readonly [number, number];

/** Viertelbogen mit Spitze genau am Ende, in Laufrichtung; die Linie endet unter der Spitze */
function arcArrow(g: CanvasRenderingContext2D, from: Point, corner: Point, to: Point, width: number, color: string, dashed: boolean): void {
  const k = 0.5523;
  const c1 = [from[0] + (corner[0] - from[0]) * k, from[1] + (corner[1] - from[1]) * k] as const;
  const c2 = [to[0] + (corner[0] - to[0]) * k, to[1] + (corner[1] - to[1]) * k] as const;
  const head = 8 + width;
  const pts: Point[] = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const u = 1 - t;
    const p = [0, 1].map((j) => u * u * u * from[j]! + 3 * u * u * t * c1[j]! + 3 * u * t * t * c2[j]! + t * t * t * to[j]!) as [number, number];
    if (Math.hypot(p[0] - to[0], p[1] - to[1]) < head) break;
    pts.push(p);
  }
  const base = pts[pts.length - 1] ?? from;
  const angle = Math.atan2(to[1] - base[1], to[0] - base[0]);
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'butt';
  g.setLineDash(dashed ? [7, 6] : []);
  g.beginPath();
  pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y));
  g.stroke();
  g.setLineDash([]);
  const half = width / 2 + 4.5;
  const bx = to[0] - Math.cos(angle) * (head + 1);
  const by = to[1] - Math.sin(angle) * (head + 1);
  g.beginPath();
  g.moveTo(to[0], to[1]);
  g.lineTo(bx - Math.sin(angle) * half, by + Math.cos(angle) * half);
  g.lineTo(bx + Math.sin(angle) * half, by - Math.cos(angle) * half);
  g.closePath();
  g.fillStyle = color;
  g.fill();
  g.restore();
}

export interface LoopState {
  ort: string;
  zeit: string;
  stimmung: string;
  glied: Change;
  /** 0 Handy, 1 Kaffeetasse */
  bsp: string;
}

export function drawLoop(v: PanelView, r: Rect, s: LoopState): void {
  const f = frame(r);
  const g = v.g;
  const [left, right] = split(r, f, 0.6, 0.42);
  const strength = craving(s.ort, s.zeit, s.stimmung, s.glied);
  const accent = v.th.series[4]!;
  const coffee = s.bsp === '1';

  card(v, left, accent);
  const top = cardTitle(v, left, T(v, 'Die Schleife einer Gewohnheit', 'The loop of a habit'), accent, T(v, 'Gewohnheits-Schleife', 'Habit loop'));
  const cx = left.x + left.w / 2;
  const h = left.y + left.h - top;
  const cy = top + h / 2;
  const nw = Math.min(left.w * (f.narrow ? 0.36 : 0.4), 178);
  const nh = Math.max(54, Math.min(h * 0.2, 70));
  const dx = (left.w - nw) / 2 - 8;
  const dy = h / 2 - nh / 2 - 8;
  const handlung = s.glied === 'handlung';
  const nodes: { x: number; y: number; title: string; sub: string; color: string; change?: Change }[] = [
    {
      x: cx,
      y: cy - dy,
      title: T(v, '1 Auslöser', '1 cue'),
      sub: s.glied === 'ausloeser' ? T(v, 'außer Sicht', 'out of sight') : `${loc(v, PLACE[s.ort]!)} · ${loc(v, TIME[s.zeit]!)} · ${loc(v, MOOD[s.stimmung]!)}`,
      color: v.th.series[0]!,
      change: 'ausloeser',
    },
    { x: cx + dx, y: cy, title: T(v, '2 Verlangen', '2 craving'), sub: s.glied === 'warten' ? T(v, 'abwarten', 'wait it out') : v.hide ? '?' : T(v, strength > 0.75 ? 'stark' : strength > 0.35 ? 'mittel' : 'schwach', strength > 0.75 ? 'strong' : strength > 0.35 ? 'medium' : 'weak'), color: v.th.series[3]!, change: 'warten' },
    {
      x: cx,
      y: cy + dy,
      title: T(v, '3 Handlung', '3 action'),
      sub: handlung ? T(v, 'etwas anderes tun', 'do something else') : coffee ? T(v, 'Kaffee holen', 'get a coffee') : T(v, 'aufs Handy schauen', 'check the phone'),
      color: handlung ? v.th.series[2]! : v.th.series[1]!,
      change: 'handlung',
    },
    { x: cx - dx, y: cy, title: T(v, '4 Erleichterung', '4 relief'), sub: T(v, 'kurz angenehm', 'briefly pleasant'), color: v.th.series[5]! },
  ];
  // Pfeile im Kreis: Viertelbögen mit gleichem Abstand zu den Kästen; Breite nach Stärke des Verlangens
  const width = v.hide ? 4.5 : 2.5 + 5 * strength;
  const gap = 6;
  const ex = nw / 2 + gap;
  const ey = nh / 2 + gap;
  ([
    [[cx + ex, cy - dy], [cx + dx, cy - dy], [cx + dx, cy - ey]],
    [[cx + dx, cy + ey], [cx + dx, cy + dy], [cx + ex, cy + dy]],
    [[cx - ex, cy + dy], [cx - dx, cy + dy], [cx - dx, cy + ey]],
    [[cx - dx, cy - ey], [cx - dx, cy - dy], [cx - ex, cy - dy]],
  ] as const).forEach(([from, corner, to], i) => arcArrow(g, from, corner, to, width, withAlpha(accent, i === 1 && handlung ? 0.3 : 1), i === 0 && s.glied === 'ausloeser'));
  // Mitte: Gegenstand der Gewohnheit
  const room = Math.max(30, 2 * (dx - nw / 2) - 14);
  const tall = Math.max(50, Math.min(2 * (dy - nh / 2) - 24, 170));
  // weggeräumt: der Gegenstand ist nur noch blass zu sehen
  g.save();
  if (s.glied === 'ausloeser') g.globalAlpha = 0.18;
  if (coffee) {
    const size = Math.min(room * 1.25, tall);
    photoAt(v, 'cup', cx, cy, size, size, () => cup(v, cx, cy, size * 0.9));
  } else photoAt(v, 'phone', cx, cy, room, tall, () => phone(v, cx, cy, Math.min(tall, room * 2)));
  g.restore();
  for (const node of nodes) {
    const q: Rect = { x: node.x - nw / 2, y: node.y - nh / 2, w: nw, h: nh };
    const on = node.change !== undefined && node.change === s.glied;
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.25)';
    g.shadowBlur = 10;
    g.shadowOffsetY = 3;
    roundRect(g, q.x, q.y, q.w, q.h, 14);
    g.fillStyle = v.th.dark ? '#182130' : '#ffffff';
    g.fill();
    g.restore();
    roundRect(g, q.x, q.y, q.w, q.h, 14);
    const gr = g.createLinearGradient(0, q.y, 0, q.y + q.h);
    gr.addColorStop(0, withAlpha(node.color, on ? 0.45 : 0.28));
    gr.addColorStop(1, withAlpha(node.color, on ? 0.2 : 0.08));
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = node.color;
    g.lineWidth = on ? 3 : 1.4;
    g.stroke();
    label(v, node.title, node.x, node.y - nh * 0.24, { size: fit(v, node.title, 14.5, nw - 10, 700), weight: 700, align: 'center' });
    // lange Angaben auf zwei Zeilen
    const parts = node.sub.split(' · ');
    if (parts.length === 3 && fit(v, node.sub, 12.5, nw - 12) < 12.5) {
      label(v, `${parts[0]} · ${parts[1]}`, node.x, node.y + nh * 0.07, { size: 12, align: 'center' });
      label(v, parts[2]!, node.x, node.y + nh * 0.32, { size: 12, align: 'center' });
    } else label(v, node.sub, node.x, node.y + nh * 0.23, { size: fit(v, node.sub, 12.5, nw - 10), align: 'center' });
    if (node.change) v.hit(`gl-${s.glied === node.change ? 'nichts' : node.change}`, q, `${node.title}: ${loc(v, CHANGE[node.change])}`);
  }

  /* ---------- Erklärung und Zeichen ---------- */
  const upper = f.narrow ? right.h - f.gap - 168 : Math.round(right.h * 0.5);
  const a: Rect = { x: right.x, y: right.y, w: right.w, h: upper };
  const b: Rect = { x: right.x, y: right.y + upper + f.gap, w: right.w, h: right.h - upper - f.gap };
  card(v, a, v.th.series[3]);
  let y = cardTitle(v, a, T(v, CHANGE[s.glied].de.replace(/^./, (c) => c.toUpperCase()), CHANGE[s.glied].en.replace(/^./, (c) => c.toUpperCase())), v.th.series[3]);
  const w = a.w - 2 * f.inner;
  meter(v, a.x + f.inner, y, w, T(v, 'Verlangen (Modell)', 'Craving (model)'), `${v.fmt.num(strength * 100, 0)} %`, v.hide ? null : strength, v.th.series[3]!);
  y += 34;
  const m = matches(s.ort, s.zeit, s.stimmung);
  const learned = T(v, `Gelernt: ${PLACE[LEARNED.ort]!.de}, ${TIME[LEARNED.zeit]!.de}, ${MOOD[LEARNED.stimmung]!.de}`, `Learned: ${PLACE[LEARNED.ort]!.en}, ${TIME[LEARNED.zeit]!.en}, ${MOOD[LEARNED.stimmung]!.en}`);
  const now = T(v, `Jetzt passen ${m} von 3`, `${m} of 3 match now`);
  // am Handy in einer Zeile, damit die Zeichen darunter Platz haben
  const lines = f.narrow ? [`${learned} (${m}/3)`] : [learned, now];
  lines.forEach((text, i) => label(v, text, a.x + f.inner, y + 4 + 16 * i, { size: fit(v, text, 12, w), color: v.th.muted }));
  y += 16 * lines.length + (f.narrow ? 1 : 0);
  paragraph(v, loc(v, NOTE[s.glied]), a.x + f.inner, y, w, { size: 13, maxH: a.y + a.h - y - 6 });

  card(v, b, v.th.series[1]);
  y = cardTitle(v, b, T(v, 'Wann spricht man von Sucht?', 'When is it called addiction?'), v.th.series[1], T(v, 'Zeichen einer Sucht', 'Signs of addiction'));
  const foot = f.narrow ? 44 : 54;
  const line = Math.min(23, (b.y + b.h - y - foot) / SIGNS.length);
  SIGNS.forEach((sign, i) => {
    const yy = y + line * (i + 0.5);
    ball(v, b.x + f.inner + 5, yy, 4.5, v.th.series[1]!);
    label(v, loc(v, sign), b.x + f.inner + 17, yy, { size: fit(v, loc(v, sign), 13, b.w - 2 * f.inner - 18) });
  });
  paragraph(v, T(v, 'Etwas oft zu tun, ist noch keine Sucht. Ob eine vorliegt, klären Fachleute. Das hier ist kein Test.', 'Doing something often is not yet an addiction. Professionals find out whether it is one. This is not a test.'), b.x + f.inner, b.y + b.h - foot + 2, b.w - 2 * f.inner, {
    size: 12.5,
    maxH: foot - 6,
    color: v.th.muted,
  });
}
