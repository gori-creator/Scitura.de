/** Ansicht „Meselson und Stahl“: Banden im Dichtegradienten, Vorhersagen dreier Modelle. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, measure, paragraph, type BioView } from '../../../sim-core/bio';
import { dnaColors, rod, type DnaColors } from './common';
import { bands, molecules, type CopyModel, type Duplex } from './model';

export interface MeselsonState {
  g: number;
  model: CopyModel;
  hide: boolean;
}

export const MODELS: readonly CopyModel[] = ['semi', 'kons', 'disp'];

export const modelName = (lang: 'de' | 'en', m: CopyModel): string =>
  ({ semi: ['semikonservativ', 'semiconservative'], kons: ['konservativ', 'conservative'], disp: ['dispersiv', 'dispersive'] })[m][lang === 'de' ? 0 : 1]!;

/** Lage im Röhrchen: leicht (¹⁴N) oben, schwer (¹⁵N) unten */
export const level = (heavy: number): number => 0.3 + 0.45 * heavy;

/** Zentrifugenröhrchen mit Banden; `list` = null: noch unbekannt */
function tube(v: BioView, col: DnaColors, x: number, y: number, w: number, h: number, list: readonly { heavy: number; share: number }[] | null, focus: boolean): void {
  const g = v.g;
  const body = () => {
    g.beginPath();
    g.moveTo(x - w / 2, y);
    g.lineTo(x - w / 2, y + h - w * 0.8);
    g.quadraticCurveTo(x - w * 0.42, y + h - 3, x, y + h);
    g.quadraticCurveTo(x + w * 0.42, y + h - 3, x + w / 2, y + h - w * 0.8);
    g.lineTo(x + w / 2, y);
  };
  g.save();
  // Flüssigkeit: nach unten dichter
  const grad = g.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, withAlpha(v.th.series[0]!, 0.05));
  grad.addColorStop(1, withAlpha(v.th.series[0]!, 0.3));
  body();
  g.closePath();
  g.fillStyle = grad;
  g.fill();
  g.save();
  g.clip();
  if (list) {
    for (const b of list) {
      const by = y + h * level(b.heavy);
      const color = mixColor(col.fresh, col.old, b.heavy);
      const t = Math.max(5, Math.min(13, h * 0.05)) * (0.6 + 0.6 * b.share);
      const glow = g.createLinearGradient(0, by - t, 0, by + t);
      glow.addColorStop(0, withAlpha(color, 0));
      glow.addColorStop(0.5, withAlpha(color, 0.35 + 0.65 * Math.sqrt(b.share)));
      glow.addColorStop(1, withAlpha(color, 0));
      g.fillStyle = glow;
      g.fillRect(x - w / 2, by - t, w, 2 * t);
    }
  }
  // Glanz
  g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.1 : 0.45);
  g.fillRect(x - w * 0.36, y, w * 0.13, h);
  g.restore();
  body();
  g.strokeStyle = withAlpha(v.th.text, focus ? 0.9 : 0.45);
  g.lineWidth = focus ? 2.4 : 1.4;
  g.stroke();
  roundRect(g, x - w / 2 - 3, y - 6, w + 6, 6, 3);
  g.fillStyle = withAlpha(v.th.text, focus ? 0.55 : 0.3);
  g.fill();
  g.restore();
  if (!list) label(v, '?', x, y + h * 0.45, { size: Math.min(24, w * 0.55), align: 'center', color: v.th.muted, weight: 700 });
}

const percent = (v: BioView, share: number): string => `${v.fmt.num(share * 100, share * 100 % 1 ? 1 : 0)} %`;

/** ein Doppelstrang als kurzes, gewundenes Band; Farbe je Strang nach dem ¹⁵N-Anteil */
function miniDna(v: BioView, col: DnaColors, x: number, y: number, len: number, amp: number, d: Duplex): void {
  const thick = Math.max(2.4, amp * 0.55);
  const path = (phase: number, from: number, to: number) => {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = from + ((to - from) * i) / 10;
      pts.push({ x: x + t * len, y: y + Math.cos(t * Math.PI * 3 + phase) * amp });
    }
    return pts;
  };
  d.forEach((heavy, k) => {
    if (heavy > 0 && heavy < 1) {
      // dispersiv: alte und neue Stücke gemischt
      const parts = 8;
      for (let i = 0; i < parts; i++) {
        // gleichmäßig verteilte alte Stücke, Anteil = heavy
        const old = Math.floor((i + 1 + k) * heavy + 1e-9) > Math.floor((i + k) * heavy + 1e-9);
        rod(v.g, path(k * Math.PI, i / parts, (i + 1) / parts), thick, old ? col.old : col.fresh, 'butt');
      }
    } else rod(v.g, path(k * Math.PI, 0, 1), thick, heavy ? col.old : col.fresh);
  });
}

export function drawMeselsonView(v: BioView, r: Rect, s: MeselsonState): void {
  const narrow = r.w < 620;
  const T = (de: string, en: string) => (v.lang === 'de' ? de : en);
  const col = dnaColors(v.th);
  const pad = 10;
  const w = r.w - 2 * pad;
  const obs: Rect = narrow ? { x: pad, y: pad, w, h: r.h * 0.36 } : { x: pad, y: pad, w: w * 0.6, h: r.h * 0.58 };
  const pred: Rect = narrow ? { x: pad, y: obs.y + obs.h + 8, w, h: r.h * 0.31 } : { x: obs.x + obs.w + 10, y: pad, w: w - obs.w - 10, h: obs.h };
  const mol: Rect = narrow ? { x: pad, y: pred.y + pred.h + 8, w, h: r.h - (pred.y + pred.h + 8) - pad } : { x: pad, y: obs.y + obs.h + 10, w, h: r.h - obs.h - 2 * pad - 10 };

  // Messung: was im Versuch zu sehen ist (entspricht semikonservativ)
  card(v, obs, col.fresh);
  cardTitle(v, obs, T('Im Versuch: Banden in der Zentrifuge', 'In the experiment: bands in the centrifuge'), col.fresh, T('Im Versuch gemessen', 'Measured'));
  const left = narrow ? 52 : 76;
  const step = (obs.w - left - 8) / 5;
  const tw = Math.min(narrow ? 34 : 50, step * 0.66);
  const ty = obs.y + 52;
  const th = obs.h - 52 - (narrow ? 34 : 56);
  for (const [heavy, de, en] of [
    [0, 'leicht', 'light'],
    [0.5, 'mittel', 'middle'],
    [1, 'schwer', 'heavy'],
  ] as const) {
    const y = ty + th * level(heavy);
    label(v, T(de, en), obs.x + 10, y, { size: 12, color: v.th.muted });
    v.g.fillStyle = withAlpha(v.th.text, 0.12);
    v.g.fillRect(obs.x + left, y, obs.w - left - 10, 1);
  }
  for (let i = 0; i <= 4; i++) {
    const x = obs.x + left + step * (i + 0.5);
    const list = i <= s.g ? bands('semi', i) : null;
    tube(v, col, x, ty, tw, th, list ?? [], i === s.g);
    label(v, narrow ? `G${i}` : T(`Gen. ${i}`, `gen. ${i}`), x, ty + th + 14, { size: narrow ? 12 : 12.5, weight: i === s.g ? 800 : 500, align: 'center' });
    if (i === s.g && !narrow) {
      const txt = s.hide ? '?' : bands('semi', i).map((b) => percent(v, b.share)).join(' + ');
      // bei der letzten Röhre nach innen rücken, sonst ragt der Text über den Kartenrand
      const tx = Math.min(x, obs.x + obs.w - 10 - measure(v, txt, 12.5, 700) / 2);
      label(v, txt, tx, ty + th + 34, { size: 12.5, align: 'center', weight: 700 });
    }
    v.hit(`gen${i}`, { x: x - step / 2, y: ty - 8, w: step, h: th + 30 }, T(`Generation ${i}`, `generation ${i}`));
  }

  // Vorhersagen
  card(v, pred, col.old);
  cardTitle(v, pred, T(`Vorhersagen, Generation ${s.g}`, `Predictions, generation ${s.g}`), col.old);
  const pstep = (pred.w - 8) / 3;
  const py = pred.y + 52;
  const ph = pred.h - 52 - 58;
  MODELS.forEach((m, i) => {
    const x = pred.x + 4 + pstep * (i + 0.5);
    const list = bands(m, s.g);
    tube(v, col, x, py, Math.min(narrow ? 36 : 44, pstep * 0.55), ph, s.hide ? null : list, m === s.model);
    label(v, modelName(v.lang, m), x, py + ph + 14, { size: 11.5, weight: m === s.model ? 700 : 500, align: 'center' });
    const same = JSON.stringify(list) === JSON.stringify(bands('semi', s.g));
    if (!s.hide) label(v, same ? T('✓ passt', '✓ fits') : T('✗ passt nicht', '✗ does not fit'), x, py + ph + 34, { size: 12, weight: 700, align: 'center', color: same ? v.th.series[2] : v.th.series[1] });
    v.hit(`mo_${m}`, { x: x - pstep / 2, y: py - 8, w: pstep, h: ph + 48 }, T(`Modell ${modelName(v.lang, m)}`, `model ${modelName(v.lang, m)}`));
  });

  // Moleküle
  card(v, mol, col.fresh);
  const name = modelName(v.lang, s.model);
  const y0 = s.hide
    ? cardTitle(v, mol, T('DNA-Moleküle', 'DNA molecules'), col.fresh)
    : cardTitle(v, mol, T(`DNA-Moleküle, ${name} verdoppelt`, `DNA molecules, ${name} copying`), col.fresh, T(`Moleküle: ${name}`, `Molecules: ${name}`));
  const list = molecules(s.model, s.g);
  const legendH = 24;
  const textH = narrow ? 0 : 22;
  const areaH = mol.y + mol.h - y0 - legendH - textH - 4;
  // rechts daneben die Zentrifuge, wenn die Karte breit genug ist
  const pic = !narrow && areaH >= 56 ? v.image('centrifuge') : null;
  let pw = 0;
  if (pic && pic.width > 0) {
    // Ausschnitt ohne durchsichtigen Rand: 274 × 353 von 512 × 384
    const ph = Math.min(120, areaH + 8);
    pw = ph * (274 / 353) + 12;
    const k = pic.width / 512;
    v.g.drawImage(pic, 119 * k, 16 * k, 274 * k, 353 * k, mol.x + mol.w - pw - 6, y0 + (areaH - ph) / 2, pw - 12, ph);
  }
  const molW = mol.w - pw;
  if (s.hide) {
    paragraph(v, T('Wie sehen die Moleküle aus? Vergleiche die Banden und entscheide, welches Modell zur Messung passt.', 'What do the molecules look like? Compare the bands and decide which model fits the measurement.'), mol.x + 14, y0 + 6, molW - 28, { size: 14, maxH: areaH });
  } else {
    const cols = list.length <= 2 ? list.length : narrow ? 4 : list.length <= 8 ? list.length : 8;
    const rows = Math.ceil(list.length / cols);
    const cw = (molW - 24) / cols;
    const ch = areaH / rows;
    const len = Math.min(180, cw - 12);
    const amp = Math.max(2.5, Math.min(18, ch * 0.32));
    list.forEach((d, i) => {
      miniDna(v, col, mol.x + 12 + cw * (i % cols) + (cw - len) / 2, y0 + ch * (Math.floor(i / cols) + 0.5), len, amp, d);
    });
  }
  const ly = mol.y + mol.h - 14;
  let x = mol.x + 14;
  for (const [name, color] of [
    [T('¹⁵N (schwer, alt)', '¹⁵N (heavy, old)'), col.old],
    [T('¹⁴N (leicht, neu)', '¹⁴N (light, new)'), col.fresh],
  ] as const) {
    rod(v.g, [{ x, y: ly }, { x: x + 18, y: ly }], 6, color);
    label(v, name, x + 26, ly, { size: 12 });
    x += 26 + v.g.measureText(name).width + 28;
  }
  if (!narrow && !s.hide) label(v, T(`${list.length} Moleküle aus einem`, `${list.length} molecules from one`), mol.x + mol.w - 14, ly, { size: 12.5, align: 'right', color: v.th.muted });
}
