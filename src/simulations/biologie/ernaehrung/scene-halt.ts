/** Ansicht „Haltbar machen“: Bild zum Verfahren und Keimzahl über die Zeit. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chipRow, curve, fit, frame, handle, label, legend, lineIcon, loc, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { drawFood, rnd, TAU } from './draw';
import { coarse, DAYS, germs, METHOD, METHODS, type Method } from './model';

function thermometer(v: PanelView, x: number, y: number, h: number, t: number): void {
  const g = v.g;
  const share = Math.max(0.06, Math.min(1, (t + 25) / 105));
  const color = t > 20 ? '#d9413a' : '#2f7fd6';
  roundRect(g, x - 5, y, 10, h, 5);
  g.fillStyle = '#ffffff';
  g.fill();
  g.strokeStyle = '#55606f';
  g.lineWidth = 1.4;
  g.stroke();
  g.fillStyle = color;
  roundRect(g, x - 2.5, y + h - 4 - (h - 8) * share, 5, (h - 8) * share + 4, 2.5);
  g.fill();
  g.beginPath();
  g.arc(x, y + h + 4, 8, 0, TAU);
  g.fill();
}

/** Szene: eine Tomate (7 cm) mit dem gewählten Verfahren */
function scene(v: PanelView, r: Rect, m: Method): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 11);
  g.clip();
  const cold = m === 'kuehlen' || m === 'gefrieren';
  const bg = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  bg.addColorStop(0, cold ? (v.th.dark ? '#1c3247' : '#d6ebfb') : v.th.dark ? '#3a3226' : '#fff3da');
  bg.addColorStop(1, cold ? (v.th.dark ? '#16283a' : '#bcdaf2') : v.th.dark ? '#2b251d' : '#f6e2bc');
  g.fillStyle = bg;
  g.fillRect(r.x, r.y, r.w, r.h);
  const floor = r.y + r.h - 14;
  g.fillStyle = cold ? 'rgba(255,255,255,0.35)' : 'rgba(110,80,40,0.25)';
  g.fillRect(r.x, floor, r.w, 3);
  // cm je Bildpunkt
  const k = Math.min((r.h - 24) / 17, r.w / 40);
  const cx = r.x + r.w * 0.3;
  const ty = floor - 3.4 * k;
  const tomato = (x: number, y: number) => drawFood(v, 'tomate', x, y, 7 * k);
  if (m === 'warm') {
    const sx = r.x + 30;
    const sy = r.y + 30;
    g.strokeStyle = '#f2a81d';
    g.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      g.beginPath();
      g.moveTo(sx + Math.cos(a) * 17, sy + Math.sin(a) * 17);
      g.lineTo(sx + Math.cos(a) * 24, sy + Math.sin(a) * 24);
      g.stroke();
    }
    g.beginPath();
    g.arc(sx, sy, 13, 0, TAU);
    g.fillStyle = '#ffc93c';
    g.fill();
    tomato(cx, ty);
  } else if (m === 'kuehlen') {
    g.strokeStyle = 'rgba(255,255,255,0.75)';
    g.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.moveTo(r.x + (i + 0.5) * (r.w / 9), floor + 3);
      g.lineTo(r.x + (i + 0.5) * (r.w / 9), r.y + r.h);
      g.stroke();
    }
    tomato(cx, ty);
  } else if (m === 'gefrieren') {
    tomato(cx, ty);
    g.fillStyle = 'rgba(205,232,255,0.4)';
    roundRect(g, cx - 5 * k, ty - 4.6 * k, 10 * k, 8 * k, 1.2 * k);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = 1.5;
    g.stroke();
    for (let i = 0; i < 14; i++) {
      const x = r.x + rnd(i) * r.w * 0.6;
      const y = r.y + 10 + rnd(i + 20) * (r.h - 40);
      const s = 4 + rnd(i + 30) * 4;
      g.beginPath();
      for (let j = 0; j < 3; j++) {
        const a = (j / 3) * Math.PI;
        g.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s);
        g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
      }
      g.strokeStyle = v.th.dark ? 'rgba(220,240,255,0.7)' : '#ffffff';
      g.stroke();
    }
  } else if (m === 'trocknen') {
    // getrocknete, runzelige Tomatenhälften
    for (const [dx, dy, s] of [[-5.6, -0.2, 1], [0.3, 0.2, 0.95], [6, -0.3, 1]] as const) {
      const x = cx + dx * k;
      const y = ty + dy * k + 1.2 * k;
      g.beginPath();
      for (let i = 0; i <= 16; i++) {
        const a = (i / 16) * TAU;
        const q = 1 + (i % 2 ? -0.07 : 0.04);
        g.lineTo(x + Math.cos(a) * 2.8 * k * s * q, y + Math.sin(a) * 2.1 * k * s * q);
      }
      g.fillStyle = '#9b2f1f';
      g.fill();
      g.strokeStyle = '#6a1d12';
      g.lineWidth = 1.2;
      g.stroke();
      for (let i = 0; i < 7; i++) {
        g.beginPath();
        g.arc(x + (rnd(i + dx) - 0.5) * 2.8 * k, y + (rnd(i * 3 + dx) - 0.5) * 1.4 * k, 0.17 * k, 0, TAU);
        g.fillStyle = '#e8bd6a';
        g.fill();
      }
    }
  } else if (m === 'erhitzen') {
    // Topf (20 cm breit) auf der Herdplatte
    const w = 17 * k;
    const h = 7 * k;
    const y = floor - h;
    g.fillStyle = '#3b3f46';
    g.fillRect(cx - w * 0.55, floor - 3, w * 1.1, 6);
    tomato(cx - 3 * k, y - 0.6 * k);
    tomato(cx + 3.4 * k, y - 0.2 * k);
    const steel = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    steel.addColorStop(0, '#7b8694');
    steel.addColorStop(0.35, '#e1e6ec');
    steel.addColorStop(1, '#6d7886');
    roundRect(g, cx - w / 2, y, w, h - 3, 1.2 * k);
    g.fillStyle = steel;
    g.fill();
    g.fillStyle = '#5d6672';
    g.fillRect(cx - w / 2 - 2 * k, y + k, 2 * k, 0.9 * k);
    g.fillRect(cx + w / 2, y + k, 2 * k, 0.9 * k);
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 2.5;
    for (let i = -1; i <= 1; i++) {
      const x = cx + i * 4.5 * k;
      g.beginPath();
      g.moveTo(x, y - 4.5 * k);
      g.bezierCurveTo(x - 1.4 * k, y - 6 * k, x + 1.4 * k, y - 7 * k, x, y - 8.6 * k);
      g.stroke();
    }
  } else {
    // Einmachglas (11 cm breit, 14 cm hoch)
    const w = 11 * k;
    const h = 14 * k;
    const y = floor - h;
    tomato(cx - 1.4 * k, floor - 3.6 * k);
    tomato(cx + 1.3 * k, floor - 8.6 * k);
    roundRect(g, cx - w / 2, y + 2 * k, w, h - 2 * k, 2 * k);
    g.fillStyle = 'rgba(190,200,90,0.28)';
    g.fill();
    roundRect(g, cx - w / 2, y + 0.6 * k, w, h - 0.6 * k, 2 * k);
    g.strokeStyle = v.th.dark ? '#cfe2ee' : '#5f7f99';
    g.lineWidth = 2;
    g.stroke();
    roundRect(g, cx - w * 0.44, y - 0.6 * k, w * 0.88, 1.6 * k, 3);
    g.fillStyle = '#8b95a3';
    g.fill();
  }
  const temp = m === 'warm' ? 30 : m === 'gefrieren' ? -18 : m === 'erhitzen' ? 75 : m === 'kuehlen' || m === 'einlegen' ? 7 : 20;
  if (m === 'warm' || m === 'kuehlen' || m === 'gefrieren' || m === 'erhitzen') thermometer(v, r.x + r.w * 0.56, r.y + r.h * 0.34, r.h * 0.42, temp);
  g.restore();
}

/** Keime in der Lupe: je mehr Stäbchen, desto mehr Keime (nicht maßstäblich) */
function lens(v: PanelView, x: number, y: number, rad: number, count: number): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, rad, 0, TAU);
  g.fillStyle = v.th.dark ? '#e7ecf2' : '#ffffff';
  g.fill();
  g.clip();
  const n = Math.round(Math.log10(Math.max(1, count)) ** 2 * 1.3);
  for (let i = 0; i < n; i++) {
    const a = rnd(i) * TAU;
    const d = Math.sqrt(rnd(i + 200)) * rad * 0.9;
    const w = v.still ? 0 : Math.sin(v.time * 2 + i) * 0.8;
    g.save();
    g.translate(x + Math.cos(a) * d + w, y + Math.sin(a) * d - w);
    g.rotate(rnd(i + 400) * Math.PI);
    roundRect(g, -rad * 0.085, -rad * 0.035, rad * 0.17, rad * 0.07, rad * 0.035);
    g.fillStyle = '#3f8f4a';
    g.fill();
    g.restore();
  }
  g.restore();
  g.beginPath();
  g.arc(x, y, rad, 0, TAU);
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = 2.5;
  g.stroke();
}

export function drawKeeping(v: PanelView, r: Rect, m: Method, days: number, set: (d: number) => void): void {
  const f = frame(r);
  const [p, q] = split(r, f, 0.48, 0.55);
  const info = METHOD[m];
  const accent = v.th.series[0]!;
  const warm = v.th.series[1]!;
  const n = germs(m, days);
  card(v, p, accent);
  let y = cardTitle(v, p, T(v, 'Haltbar machen', 'Preserving food'), accent);
  y += chipRow(v, p.x + 10, y, p.w - 20, METHODS.map((x) => ({ id: `wie-${x}`, name: METHOD[x].short, on: x === m, color: accent })), 3) + 8;
  const foot = f.narrow ? 62 : 82;
  const s: Rect = { x: p.x + 10, y, w: p.w - 20, h: p.y + p.h - y - foot };
  scene(v, s, m);
  const rad = Math.min(s.h * 0.4, s.w * 0.17);
  const lx = s.x + s.w - rad - 8;
  const ly = s.y + rad + 8;
  if (v.hide) veil(v, { x: lx - rad, y: ly - rad, w: 2 * rad, h: 2 * rad }, '');
  else lens(v, lx, ly, rad, n);
  label(v, `${loc(v, info.temp)}`, p.x + 14, s.y + s.h + 14, { size: 13, weight: 700 });
  paragraph(v, v.hide ? T(v, 'Was passiert mit den Keimen?', 'What happens to the germs?') : loc(v, info.text), p.x + 14, s.y + s.h + 26, p.w - 28, { size: f.narrow ? 12.5 : 13.5, maxH: p.y + p.h - s.y - s.h - 30 });

  const a = chart(v, q, {
    title: T(v, 'Keime je Gramm (Modell)', 'Germs per gram (model)'),
    accent,
    x1: DAYS,
    y1: 9,
    xTicks: [0, 1, 2, 3, 4, 5, 6, 7],
    yTicks: [],
    xLabel: '',
    yLabel: T(v, 'Anzahl', 'number'),
    extraTop: 22,
    extraBottom: 6,
  });
  const g = v.g;
  label(v, T(v, 'Tage', 'days'), a.left - 8, a.bottom + 13, { size: 12, align: 'right', color: v.th.muted });
  for (const [e, de, en] of [[0, '1', '1'], [3, '1000', '1000'], [6, '1 Mio.', '1 M'], [9, '1 Mrd.', '1 bn']] as const) {
    g.strokeStyle = v.th.grid;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(a.left, a.Y(e));
    g.lineTo(a.right, a.Y(e));
    g.stroke();
    label(v, T(v, de, en), a.left - 5, a.Y(e), { size: 11.5, align: 'right', color: v.th.muted });
  }
  legend(
    v,
    [
      { text: loc(v, info.short), icon: lineIcon(v, accent) },
      ...(m === 'warm' ? [] : [{ text: T(v, 'zum Vergleich: warm', 'for comparison: warm'), icon: lineIcon(v, warm, [5, 4]) }]),
    ],
    q.x + 12,
    a.top - 52,
    q.w - 24,
  );
  const lg = (x: Method) => (d: number) => Math.log10(germs(x, d));
  if (!v.hide) {
    if (m !== 'warm') curve(v, a, DAYS, lg('warm'), warm, { dash: [6, 5], width: 2 });
    curve(v, a, DAYS, lg(m), accent, { fill: true });
  }
  handle(v, a, days, v.hide ? null : lg(m)(days), accent);
  v.grab('d', { x: a.left - 10, y: a.top - 8, w: a.right - a.left + 20, h: a.bottom - a.top + 28 }, (x) => set(Math.round(Math.max(0, Math.min(DAYS, a.invX(x))) * 4) / 4));
  const count = n >= 9.5e8 ? T(v, '1 Milliarde', '1 billion') : n >= 1e6 ? `${v.fmt.num(coarse(n) / 1e6, 1)} ${T(v, 'Mio.', 'million')}` : v.fmt.num(coarse(n));
  const line = v.hide ? T(v, `Nach ${v.fmt.num(days, 2)} Tagen: ?`, `After ${v.fmt.num(days, 2)} days: ?`) : T(v, `Nach ${v.fmt.num(days, 2)} ${days === 1 ? 'Tag' : 'Tagen'}: etwa ${count} Keime je g`, `After ${v.fmt.num(days, 2)} ${days === 1 ? 'day' : 'days'}: about ${count} germs per g`);
  label(v, line, q.x + 14, q.y + q.h - 16, { size: fit(v, line, 13.5, q.w - 28, 700), weight: 700, color: mixColor(accent, v.th.text, 0.4) });
}
