/** Ansicht „Belastung“: Atemfrequenz, Atemzugvolumen und Atemminutenvolumen als Beutel zu 1 L. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, veil, wrap, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { load, oxygenUptake, perDay, REST } from './model';
import { slider } from './scene-volumen';
import { CHEST, colors, drawChest, fitBox } from './shapes';

export interface SportState {
  /** Belastung 0…100 % */
  b: number;
  /** Atemzüge seit Beginn; der Nachkommateil ist die Stelle im Atemzug */
  breaths: number;
  setB: (b: number) => void;
}

/** Beutel mit zugebundenem Hals; `fill` 0…1 */
function bag(v: PanelView, x: number, y: number, w: number, h: number, fill: number): void {
  const g = v.g;
  const c = colors(v);
  const path = new Path2D();
  path.moveTo(x + w * 0.38, y + h * 0.16);
  path.bezierCurveTo(x - w * 0.02, y + h * 0.3, x - w * 0.02, y + h, x + w * 0.5, y + h);
  path.bezierCurveTo(x + w * 1.02, y + h, x + w * 1.02, y + h * 0.3, x + w * 0.62, y + h * 0.16);
  path.lineTo(x + w * 0.7, y);
  path.lineTo(x + w * 0.3, y);
  path.closePath();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.05);
  g.fill(path);
  if (fill > 0) {
    g.save();
    g.clip(path);
    g.fillStyle = mixColor(c.o2, c.cavity, v.th.dark ? 0.2 : 0.35);
    g.fillRect(x - w, y + h * (1 - fill), 3 * w, h * fill);
    g.fillStyle = withAlpha('#ffffff', 0.45);
    g.beginPath();
    g.ellipse(x + w * 0.3, y + h * 0.55, w * 0.09, h * 0.17, 0.4, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.strokeStyle = fill > 0 ? c.o2 : withAlpha(v.th.muted, 0.45);
  g.lineWidth = 1.2;
  g.stroke(path);
}

export function drawSport(v: PanelView, r: Rect, s: SportState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const L = load(s.b);
  const R0 = load(0);
  const body: Rect = f.narrow ? { x: pad, y: pad, w: Math.round(full * 0.4), h: Math.round(H * 0.38) } : { x: pad, y: pad, w: Math.round(full * 0.3), h: H };
  const vals: Rect = { x: body.x + body.w + gap, y: pad, w: full - body.w - gap, h: f.narrow ? body.h : Math.round((H - gap) * 0.44) };
  const bags: Rect = f.narrow ? { x: pad, y: pad + body.h + gap, w: full, h: H - body.h - gap } : { x: vals.x, y: vals.y + vals.h + gap, w: vals.w, h: H - vals.h - gap };

  card(v, body);
  clipTo(v, body, () => {
    const u = v.still ? 0.3 : ((s.breaths % 1) + 1) % 1;
    const fill = (1 - Math.cos(2 * Math.PI * u)) / 2;
    // Fahrrad als Zeichen für die Belastung, in Ruhe blass
    const img = v.image('bike');
    let top = 10;
    const bw = Math.min(body.w * 0.62, body.h * 0.34, 170);
    if (img && body.h > 250) {
      const bh = (bw * img.height) / img.width;
      v.g.save();
      v.g.globalAlpha = 0.3 + 0.7 * Math.min(1, s.b / 100);
      v.g.drawImage(img, body.x + (body.w - bw) / 2, body.y + 14, bw, bh);
      v.g.restore();
      top = bh + 20;
    }
    // größere Atemzüge: Zwerchfell und Rippen bewegen sich weiter
    const k = 0.3 + 0.7 * ((L.vt - 0.5) / 2);
    drawChest(v, fitBox({ x: body.x + 8, y: body.y + top, w: body.w - 16, h: body.h - top - 30 }, CHEST.w, CHEST.h), { diaphragm: fill * k, ribs: fill * k, fill: fill * k, zf: true, zr: true }, { tree: true });
    const one = v.hide ? v.tr('one') : `${v.tr('one')}: ${v.fmt.fixed(L.vt, 1)} L`;
    label(v, one, body.x + body.w / 2, body.y + body.h - 16, { size: fit(v, one, 13, body.w - 12, 700), weight: 700, align: 'center' });
  });

  const accent = v.th.series[1]!;
  card(v, vals, accent);
  clipTo(v, vals, () => {
    const y0 = cardTitle(v, vals, v.tr('sTitle'), accent, v.tr('sShort'));
    const x0 = vals.x + inner + 9;
    const x1 = vals.x + vals.w - inner - 9;
    const ty = y0 + 12;
    slider(v, x0, x1, ty, s.b, accent, s.setB);
    const rows: [string, string, number][] = [
      [v.tr('vRate'), v.fmt.num(L.rate, 0), L.rate / R0.rate],
      [v.tr('vStroke'), `${v.fmt.fixed(L.vt, 1)} L`, L.vt / R0.vt],
      [v.tr('vOut'), v.hide ? '?' : `${v.fmt.num(L.minute, 1)} L/min`, L.minute / R0.minute],
    ];
    const ry = ty + 34;
    const rh = (vals.y + vals.h - 6 - ry) / 3;
    rows.forEach(([name, val, k], i) => {
      const y = ry + (i + 0.5) * rh;
      const times = v.hide || s.b === 0 ? '' : `× ${v.fmt.num(k, 1)}`;
      if (f.narrow) {
        label(v, name, vals.x + inner, y - 8, { size: fit(v, name, 12.5, vals.w - 2 * inner), color: v.th.muted });
        label(v, val, vals.x + inner, y + 9, { size: 16, weight: 750 });
        label(v, times, vals.x + vals.w - inner, y + 9, { size: 13, weight: 650, align: 'right', color: accent });
        return;
      }
      label(v, name, vals.x + inner, y, { size: 14.5 });
      label(v, times, vals.x + vals.w - inner, y, { size: 14, weight: 650, align: 'right', color: accent });
      label(v, val, vals.x + vals.w - inner - 58, y, { size: 19, weight: 750, align: 'right' });
    });
  });

  card(v, bags, v.th.series[0]);
  clipTo(v, bags, () => {
    const yb = cardTitle(v, bags, v.tr('bagTitle'), v.th.series[0]!);
    if (v.hide) {
      veil(v, { x: bags.x + 10, y: yb, w: bags.w - 20, h: bags.y + bags.h - yb - 10 }, v.tr('bagHidden'));
      return;
    }
    const w = bags.w - 2 * inner;
    const lines = [v.tr('sDead', { a: v.fmt.num(L.alveolar, 1) })];
    if (s.b === 0) lines.push(v.tr('sDay', { d: v.fmt.num(perDay(R0.minute), 0) }), v.tr('sO2', { o: v.fmt.num(oxygenUptake(REST.rate * REST.vt), 2) }));
    else lines.push(v.tr('sNote'));
    const size = f.narrow ? 12 : 13;
    const textH = lines.reduce((n, l) => n + wrap(v, l, w, size).length * (size + 4) + 2, 0);
    label(v, v.tr('bagNote'), bags.x + bags.w - inner, bags.y + 22, { size: 12, align: 'right', color: v.th.muted });
    const cols = f.narrow || bags.w < 440 ? 10 : 20;
    const rows = 100 / cols;
    const gh = bags.y + bags.h - textH - 8 - yb;
    const cw = w / cols;
    const ch = gh / rows;
    const bh = Math.min(ch - 3, cw * 1.35);
    const bw = Math.min(cw - 3, bh * 0.85);
    for (let i = 0; i < 100; i++) {
      bag(v, bags.x + inner + (i % cols) * cw + (cw - bw) / 2, yb + Math.floor(i / cols) * ch + (ch - bh) / 2, bw, bh, Math.max(0, Math.min(1, L.minute - i)));
    }
    let y = bags.y + bags.h - textH - 4;
    for (const line of lines) y += paragraph(v, line, bags.x + inner, y, w, { size, lineHeight: size + 4 }) + 2;
  });
}
