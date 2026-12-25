/** Wärmeströmung: Wassertopf, Zimmer mit Heizkörper und Wind an der Küste. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, coldColor, cover, foot, hotColor, layout, nf, table, tag, tempColor, text, type Chart, type Params, type View } from './common';
import { airDensity, waterDensity } from './model';
import { drawTile } from './tiles';

/** Strömt es? Nur wenn geheizt wird, die Wärme von unten kommt und es Schwerkraft gibt. */
export const flows = (p: Pick<Params, 'sz' | 'heiz' | 'ho' | 'gr'>): boolean => (p.sz === 'topf' ? p.heiz > 0 && p.ho === 'unten' && p.gr : p.sz === 'zimmer' ? p.heiz > 0 : true);

/** Beispieltemperaturen (°C) der warmen und der kühlen Stelle je Szene; dienen nur zur Veranschaulichung. */
export function spots(p: Pick<Params, 'sz' | 'heiz' | 'nacht'>): { warm: number; cool: number } {
  if (p.sz === 'zimmer') return { warm: 18 + 0.2 * p.heiz, cool: 18 };
  if (p.sz === 'see') return p.nacht ? { warm: 18, cool: 12 } : { warm: 28, cool: 18 };
  return { warm: 20 + 0.6 * p.heiz, cool: 20 };
}

/** Punkte auf einem abgerundeten Umlauf im Uhrzeigersinn (Start: links unten, nach oben). */
function loopPoint(b: Rect, s: number): [number, number] {
  const len = 2 * (b.w + b.h);
  let d = ((s % len) + len) % len;
  if (d < b.h) return [b.x, b.y + b.h - d];
  d -= b.h;
  if (d < b.w) return [b.x + d, b.y];
  d -= b.w;
  if (d < b.h) return [b.x + b.w, b.y + d];
  d -= b.h;
  return [b.x + b.w - d, b.y + b.h];
}

/** Teilchen auf dem Umlauf; `dir` = 1 Uhrzeigersinn, -1 dagegen. Farbe nach Seite: `warmLeft` warm links. */
function loop(v: View, b: Rect, dir: 1 | -1, speed: number, warmLeft: boolean, rad: number): void {
  const g = v.g;
  const len = 2 * (b.w + b.h);
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.22);
  g.lineWidth = 1.5;
  g.setLineDash([5, 6]);
  g.strokeRect(b.x, b.y, b.w, b.h);
  g.setLineDash([]);
  const n = 22;
  for (let i = 0; i < n; i++) {
    const [x, y] = loopPoint(b, (i / n) * len + dir * v.t * speed);
    const rel = (x - b.x) / b.w;
    const warmth = warmLeft ? 1 - rel : rel;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fillStyle = tempColor(v, warmth, 0, 1);
    g.fill();
  }
  g.restore();
  // Pfeile in Umlaufrichtung auf allen vier Seiten
  const col = v.th.text;
  const k = 20;
  const mx = b.x + b.w / 2;
  const my = b.y + b.h / 2;
  arrow(v, b.x - 12, my + dir * k, b.x - 12, my - dir * k, col, 3);
  arrow(v, mx - dir * k, b.y - 12, mx + dir * k, b.y - 12, col, 3);
  arrow(v, b.x + b.w + 12, my - dir * k, b.x + b.w + 12, my + dir * k, col, 3);
  arrow(v, mx + dir * k, b.y + b.h + 12, mx - dir * k, b.y + b.h + 12, col, 3);
}

/** Topf mit Wasser (Zeichnung oder Foto), Heizung unten oder oben. */
function potScene(v: View, r: Rect, p: Params): void {
  const g = v.g;
  const k = p.heiz / 100;
  const top = p.ho === 'oben';
  const pw = Math.min(r.w * 0.7, 360, r.h * 1.5);
  const ph = Math.min(r.h * 0.62, pw * 0.62);
  const x = r.x + (r.w - pw) / 2;
  const y = r.y + (r.h - ph) / 2;
  // Wasser
  g.save();
  const grad = g.createLinearGradient(0, y, 0, y + ph);
  const warm = 20 + 60 * k;
  if (!flows(p) && k > 0) {
    // Warmes Wasser bleibt auf der geheizten Seite
    grad.addColorStop(top ? 0 : 1, withAlpha(tempColor(v, warm, 20, 80), 0.55));
    grad.addColorStop(top ? 0.35 : 0.65, withAlpha(tempColor(v, 20, 20, 80), 0.18));
    grad.addColorStop(top ? 1 : 0, withAlpha(tempColor(v, 20, 20, 80), 0.18));
  } else {
    grad.addColorStop(0, withAlpha(coldColor(v), 0.14));
    grad.addColorStop(1, withAlpha(coldColor(v), 0.14));
  }
  g.fillStyle = grad;
  g.fillRect(x, y, pw, ph);
  g.strokeStyle = v.th.text;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(x, y - 14);
  g.lineTo(x, y + ph);
  g.lineTo(x + pw, y + ph);
  g.lineTo(x + pw, y - 14);
  g.stroke();
  // Heizung
  const hy = top ? y - 6 : y + ph + 8;
  roundRect(g, x + pw * 0.25, hy, pw * 0.5, 12, 4);
  g.fillStyle = k > 0 ? tempColor(v, warm, 20, 80) : v.th.muted;
  g.fill();
  g.restore();
  tag(v, v.tr(top ? 'heater_top' : 'heater'), r.x + r.w / 2, top ? y - 24 : y + ph + 36, v.th.text, r);
  text(v, v.tr('water'), x + 10, y + ph - 10, { size: 12.5, color: v.th.muted });
  if (flows(p)) {
    const w = pw * 0.3;
    const h = ph * 0.6;
    const by = y + ph * 0.2;
    // links: in der Mitte aufwärts (rechte Seite der linken Walze)
    loop(v, { x: x + pw * 0.12, y: by, w, h }, -1, 40 * k, false, 5);
    loop(v, { x: x + pw * 0.58, y: by, w, h }, 1, 40 * k, true, 5);
  } else {
    // Ruhendes Wasser: die Teilchen zittern nur
    g.save();
    for (let i = 0; i < 40; i++) {
      const fx = ((i * 0.7549) % 1) * (pw - 24) + x + 12;
      const fy = ((i * 0.5698) % 1) * (ph - 24) + y + 12;
      const hot = k > 0 && (top ? fy < y + ph * 0.3 : fy > y + ph * 0.7);
      g.beginPath();
      g.arc(fx + Math.sin(v.t * 8 + i) * (hot ? 2.5 : 0.8), fy, 4.5, 0, Math.PI * 2);
      g.fillStyle = tempColor(v, hot ? 1 : 0, 0, 1);
      g.fill();
    }
    g.restore();
  }
}

function roomScene(v: View, r: Rect, p: Params): void {
  const g = v.g;
  if (!cover(v, 'room', r)) {
    g.save();
    roundRect(g, r.x, r.y, r.w, r.h, 8);
    g.fillStyle = withAlpha(v.th.series[3]!, 0.1);
    g.fill();
    g.restore();
  }
  const k = p.heiz / 100;
  const rw = Math.min(110, r.w * 0.22);
  const rh = Math.min(96, r.h * 0.38);
  drawTile(v, { x: r.x + 14, y: r.y + r.h - rh - 8, w: rw, h: rh }, 'radiator');
  if (flows(p)) loop(v, { x: r.x + 14 + rw / 2, y: r.y + 30, w: r.w - rw / 2 - 44, h: r.h - 60 }, 1, 18 + 40 * k, true, 6);
  tag(v, v.tr('radiator'), r.x + 14 + rw / 2, r.y + r.h - rh - 22, hotColor(v), r);
}

function coastScene(v: View, r: Rect, p: Params): void {
  const g = v.g;
  // Im Foto liegt das Land links, das Meer rechts
  if (!cover(v, 'coast', r)) {
    g.save();
    g.fillStyle = withAlpha(v.th.series[3]!, 0.35);
    g.fillRect(r.x, r.y + r.h * 0.72, r.w / 2, r.h * 0.28);
    g.fillStyle = withAlpha(coldColor(v), 0.35);
    g.fillRect(r.x + r.w / 2, r.y + r.h * 0.72, r.w / 2, r.h * 0.28);
    g.restore();
  }
  if (p.nacht) {
    g.save();
    roundRect(g, r.x, r.y, r.w, r.h, 8);
    g.fillStyle = 'rgba(8,14,40,0.62)';
    g.fill();
    g.restore();
  }
  // Am Tag steigt die Luft über dem warmen Land (links) auf, unten weht der Seewind
  loop(v, { x: r.x + r.w * 0.16, y: r.y + 34, w: r.w * 0.68, h: r.h - 86 }, p.nacht ? -1 : 1, 40, !p.nacht, 6);
  const { warm, cool } = spots(p);
  const land = p.nacht ? cool : warm;
  const sea = p.nacht ? warm : cool;
  tag(v, `${v.tr('land')} ${nf(v, land)}\u00a0°C`, r.x + 8, r.y + r.h - 16, p.nacht ? coldColor(v) : hotColor(v), r, 'left');
  tag(v, `${v.tr('sea')} ${nf(v, sea)}\u00a0°C`, r.x + r.w - 8, r.y + r.h - 16, p.nacht ? hotColor(v) : coldColor(v), r, 'right');
  tag(v, v.tr(p.nacht ? 'wind_land' : 'wind_sea'), r.x + r.w / 2, r.y + 14, v.th.text, r);
}

export function drawStroemung(v: View, r: Rect, p: Params, chart: Chart): void {
  const lay = layout(v, r, { a: v.compact ? 0.34 : 0.48 });
  if (p.sz === 'zimmer') roomScene(v, lay.a, p);
  else if (p.sz === 'see') coastScene(v, lay.a, p);
  else potScene(v, lay.a, p);
  const water = p.sz === 'topf';
  const rho = water ? waterDensity : airDensity;
  const { warm, cool } = spots(p);
  const dec = water ? 1 : 3;
  const range: [number, number] = water ? [0, 100] : [0, 50];
  const yr: [number, number] = water ? [955, 1004] : [1.05, 1.32];
  chart(lay.b, { x: range, y: yr, xLabel: v.tr('ax_T'), yLabel: v.tr(water ? 'ax_rho_w' : 'ax_rho_a') }, (plot) => {
    plot.fn((t) => rho(t), { color: v.th.series[2]!, width: 2.5, from: water ? 4 : 0, to: water ? 99 : 50 });
    if (p.heiz > 0 || p.sz === 'see') plot.point(warm, rho(warm), { color: hotColor(v), radius: 6 });
    plot.point(cool, rho(cool), { color: coldColor(v), radius: 6 });
  });
  const warmName = p.sz === 'topf' ? 'row_warm_water' : p.sz === 'zimmer' ? 'row_warm_air' : p.nacht ? 'row_sea' : 'row_land';
  const coolName = p.sz === 'topf' ? 'row_cold_water' : p.sz === 'zimmer' ? 'row_cool_air' : p.nacht ? 'row_land' : 'row_sea';
  table(v, lay.t, {
    head: [v.tr('col_where'), v.tr('col_temp'), v.tr(water ? 'col_rho_w' : 'col_rho_a')],
    rows: [
      { cells: [v.tr(warmName), `${nf(v, warm)}\u00a0°C`, nf(v, rho(warm), dec)], color: hotColor(v), active: true },
      { cells: [v.tr(coolName), `${nf(v, cool)}\u00a0°C`, nf(v, rho(cool), dec)], color: coldColor(v) },
    ],
  });
  let msg: string;
  if (p.sz === 'see') msg = v.tr(p.nacht ? 'msg_night' : 'msg_day');
  else if (p.sz === 'zimmer') msg = v.tr(p.heiz > 0 ? 'msg_room' : 'msg_off');
  else if (p.heiz === 0) msg = v.tr('msg_off');
  else if (!p.gr) msg = v.tr('msg_nog');
  else if (p.ho === 'oben') msg = v.tr('msg_top');
  else msg = v.tr('msg_pot');
  foot(v, lay.foot, msg, p.sz === 'topf' ? ['pot', 'balloon', 'kettle'] : p.sz === 'zimmer' ? ['radiator', 'fanheater', 'candle'] : ['coast', 'balloon'], hotColor(v));
}
