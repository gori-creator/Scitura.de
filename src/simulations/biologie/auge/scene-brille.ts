/** Ansicht „Fehlsichtigkeit“: Augapfel zu lang oder zu kurz, passende Linse wählen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { at, CORNEA_APEX, drawEye, drawRay, fitEye, palette, rayPath, retinaX } from './eye';
import { imagePlace, residual, sightError, type SightType } from './model';
import { drawThing } from './scene-nah';

export interface BrilleState {
  typ: SightType;
  lens: number;
}

/** Verschiebung in Augen-mm je Dioptrie (in der Zeichnung übertrieben) */
export const MM_PER_DPT = 0.55;
const GLASS_X = CORNEA_APEX - 4.5;
const F0 = 9.9;

export const lensText = (v: PanelView, d: number): string => `${d > 0 ? '+' : ''}${v.fmt.num(d, d % 1 ? 1 : 0)} ${v.tr('dpt')}`;

/** Linsenquerschnitt: dünn in der Mitte (−) oder dick in der Mitte (+) */
export function lensSection(v: PanelView, cx: number, cy: number, h: number, d: number, unit: number): void {
  const g = v.g;
  const c = palette(v);
  const k = Math.abs(d) / 6;
  const edge = (d < 0 ? 0.3 + 1.3 * k : 0.25) * unit;
  const mid = (d < 0 ? 0.25 : 0.3 + 1.4 * k) * unit;
  g.beginPath();
  g.moveTo(cx - edge, cy - h);
  g.lineTo(cx + edge, cy - h);
  g.quadraticCurveTo(cx + 2 * mid - edge, cy, cx + edge, cy + h);
  g.lineTo(cx - edge, cy + h);
  g.quadraticCurveTo(cx - 2 * mid + edge, cy, cx - edge, cy - h);
  g.closePath();
  g.fillStyle = withAlpha(c.cornea, 0.55);
  g.fill();
  g.strokeStyle = c.cornea;
  g.lineWidth = 1.5;
  g.stroke();
}

/** Brille von vorn: Foto oder gezeichnetes Gestell; Ringe zeigen die Stärke */
export function drawGlasses(v: PanelView, r: Rect, d: number): void {
  const g = v.g;
  const img = d === 0 ? null : v.image(d < 0 ? 'glassesMinus' : 'glassesPlus');
  if (img) {
    const k = Math.min(r.w / img.width, r.h / img.height);
    // dunkler Grund: heller Schimmer, damit sich das dunkle Gestell abhebt
    if (v.th.dark) {
      roundRect(g, r.x + r.w / 2 - img.width * k * 0.52, r.y, img.width * k * 1.04, r.h, 14);
      g.fillStyle = withAlpha(v.th.text, 0.2);
      g.fill();
    }
    g.drawImage(img, r.x + (r.w - img.width * k) / 2, r.y + (r.h - img.height * k) / 2, img.width * k, img.height * k);
    return;
  }
  const rad = Math.min(r.w * 0.2, r.h * 0.42);
  const cy = r.y + r.h / 2;
  const cx = r.x + r.w / 2;
  g.save();
  g.lineCap = 'round';
  for (const side of [-1, 1]) {
    const x = cx + side * rad * 1.2;
    g.beginPath();
    g.ellipse(x, cy, rad, rad * 0.82, 0, 0, 2 * Math.PI);
    const gr = g.createRadialGradient(x, cy, 0, x, cy, rad);
    const k = Math.abs(d) / 6;
    // Zerstreuungslinse: Rand dunkler; Sammellinse: Mitte dunkler
    gr.addColorStop(0, withAlpha('#4aa8e0', d > 0 ? 0.15 + 0.4 * k : 0.06));
    gr.addColorStop(1, withAlpha('#4aa8e0', d < 0 ? 0.15 + 0.4 * k : 0.06));
    g.fillStyle = d === 0 ? 'transparent' : gr;
    g.fill();
    g.strokeStyle = v.th.text;
    g.lineWidth = Math.max(2.5, rad * 0.09);
    g.setLineDash(d === 0 ? [6, 6] : []);
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.moveTo(x + side * rad, cy - rad * 0.2);
    g.lineTo(x + side * rad * 1.45, cy - rad * 0.45);
    g.stroke();
  }
  g.strokeStyle = v.th.text;
  g.lineWidth = Math.max(2.5, rad * 0.09);
  g.beginPath();
  g.moveTo(cx - rad * 0.22, cy - rad * 0.12);
  g.quadraticCurveTo(cx, cy - rad * 0.4, cx + rad * 0.22, cy - rad * 0.12);
  g.stroke();
  g.restore();
}

function scene(v: PanelView, r: Rect, s: BrilleState, narrow: boolean): void {
  const g = v.g;
  card(v, r);
  clipTo(v, r, () => {
    label(v, v.tr('brilleTitle'), r.x + r.w / 2, r.y + 16, { size: fit(v, v.tr('brilleTitle'), 13, r.w - 20, 650), weight: 650, align: 'center' });
    const inner: Rect = { x: r.x + 6, y: r.y + 26, w: r.w - 12, h: r.h - 66 };
    const front = narrow ? 11 : 17;
    const p = fitEye(inner, front, 5, 24);
    const E = sightError(s.typ);
    const len = MM_PER_DPT * E;
    const c = palette(v);
    drawEye(v, p, { len });
    // Baum in der Ferne
    const far = at(p, CORNEA_APEX - front + 2, 0);
    drawThing(v, true, far.x, far.y + 3.6 * p.s, 7.2 * p.s);
    const res = residual(s.typ, s.lens);
    const image = { x: F0 - MM_PER_DPT * s.lens, y: 0 };
    for (const h of [-2.2, -1.1, 1.1, 2.2]) {
      const start = { x: CORNEA_APEX - front + 4, y: h };
      const bend = { x: GLASS_X, y: h };
      const slope = -s.lens * 0.018 * h;
      let hc = h;
      for (let i = 0; i < 4; i++) {
        const xc = -5.67 - Math.sqrt(7.8 ** 2 - hc ** 2);
        hc = h + slope * (xc - GLASS_X);
      }
      const ray = rayPath({ from: bend, h: hc }, image, len);
      ray.points.unshift(start);
      // Verlängerung gestrichelt ab dem Netzhauttreffer
      const beyond = ray.beyond;
      const path = { ...ray, beyond: null };
      drawRay(v, p, path, c.ray, 1.7, v.still ? null : v.time);
      if (beyond) {
        const a = at(p, ray.points[ray.points.length - 1]!.x, ray.points[ray.points.length - 1]!.y);
        const b = at(p, beyond.x, beyond.y);
        g.strokeStyle = c.ray;
        g.setLineDash([4, 4]);
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
        g.setLineDash([]);
      }
    }
    if (s.lens !== 0) {
      const l = at(p, GLASS_X, 0);
      lensSection(v, l.x, l.y, 5 * p.s, s.lens, p.s);
    }
    // Bildpunkt
    const q = at(p, image.x, 0);
    if (!v.hide) {
      g.fillStyle = Math.abs(res) < 0.05 ? v.th.series[2]! : v.th.series[1]!;
      g.beginPath();
      g.arc(q.x, q.y, 5, 0, 2 * Math.PI);
      g.fill();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1.5;
      g.stroke();
    }
    // Netzhaut der normalen Länge gestrichelt
    if (E !== 0) {
      g.strokeStyle = withAlpha(v.th.muted, 0.9);
      g.setLineDash([3, 4]);
      g.lineWidth = 1.5;
      g.beginPath();
      for (let y = -6; y <= 6; y += 0.5) {
        const a = at(p, retinaX(y, 0), y);
        if (y === -6) g.moveTo(a.x, a.y);
        else g.lineTo(a.x, a.y);
      }
      g.stroke();
      g.setLineDash([]);
    }
    const key = E === 0 ? 'len_normal' : E > 0 ? 'len_lang' : 'len_kurz';
    const text = v.hide ? '?' : v.tr(key);
    label(v, text, r.x + r.w / 2, r.y + r.h - 26, { size: fit(v, text, 13, r.w - 20, 700), weight: 700, align: 'center' });
    label(v, v.tr(E === 0 ? 'exaggerated' : 'dashed'), r.x + r.w / 2, r.y + r.h - 10, { size: fit(v, v.tr('dashed'), 11.5, r.w - 16), color: v.th.muted, align: 'center' });
  });
}

function verdictCard(v: PanelView, r: Rect, s: BrilleState): void {
  card(v, r, v.th.series[2]!);
  clipTo(v, r, () => {
    const res = residual(s.typ, s.lens);
    const place = imagePlace(res);
    let y = cardTitle(v, r, v.hide ? v.tr('brilleHidden') : v.tr('verdictTitle'), v.th.series[2]!);
    const w = r.w - 28;
    y += paragraph(v, v.hide ? v.tr('brilleHint') : v.tr(`place_${place}`), r.x + 14, y, w, { size: 13.5, weight: 650, color: place === 'auf' || v.hide ? v.th.text : v.th.series[1], maxH: 60 }) + 6;
    const E = sightError(s.typ);
    if (E > 0 && !v.hide) y += paragraph(v, v.tr('farPoint', { d: `${v.fmt.num(100 / E, 0)} cm` }), r.x + 14, y, w, { size: 13.5, maxH: 40 }) + 4;
    if (E < 0 && !v.hide) y += paragraph(v, v.tr('hyperNote'), r.x + 14, y, w, { size: 13, maxH: 56 }) + 4;
    paragraph(v, v.tr('warn'), r.x + 14, y, w, { size: 12, color: v.th.muted, maxH: r.y + r.h - y - 4 });
  });
}

function lensCard(v: PanelView, r: Rect, s: BrilleState): void {
  card(v, r, v.th.series[0]!);
  clipTo(v, r, () => {
    const title = v.tr('lensTitle', { d: s.lens === 0 ? v.tr('lens_none') : lensText(v, s.lens) });
    const y = cardTitle(v, r, title, v.th.series[0]!);
    const h = Math.max(40, r.y + r.h - y - 40);
    drawGlasses(v, { x: r.x + 12, y, w: r.w - 24, h }, s.lens);
    const t = s.lens === 0 ? v.tr('brilleHint') : v.tr(s.lens < 0 ? 'lens_minus' : 'lens_plus');
    paragraph(v, t, r.x + 14, y + h + 4, r.w - 28, { size: 13, maxH: r.y + r.h - y - h - 6 });
  });
}

export function drawBrille(v: PanelView, r: Rect, s: BrilleState): void {
  const f = frame(r);
  const { pad, gap } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (f.narrow) {
    const top = Math.round(H * 0.42);
    scene(v, { x: pad, y: pad, w: full, h: top }, s, true);
    const a = Math.round((H - top - 2 * gap) * 0.55);
    verdictCard(v, { x: pad, y: pad + top + gap, w: full, h: a }, s);
    lensCard(v, { x: pad, y: pad + top + a + 2 * gap, w: full, h: H - top - a - 2 * gap }, s);
    return;
  }
  const top = Math.round(H * 0.6);
  scene(v, { x: pad, y: pad, w: full, h: top }, s, false);
  const w = (full - gap) / 2;
  verdictCard(v, { x: pad, y: pad + top + gap, w, h: H - top - gap }, s);
  lensCard(v, { x: pad + w + gap, y: pad + top + gap, w, h: H - top - gap }, s);
}
