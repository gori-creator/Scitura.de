/** Ansicht „Wirkung“: Energie der Photonen, Ionisation und was Stoffe durchlassen. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, box, chips, layout, line, loc, mythMessage, say, segment, text, type View } from './common';
import { CHEM_RANGE_EV, MAT_ORDER, MATERIALS, passOf, RAY_ORDER, rayEnergy, RAYS, transmission, type MatId, type RayId } from './effects';
import { energyText, pow10 } from './fmt';
import { ION_RANGE_EV, regionOf } from './model';
import { regionColor } from './scene-spectrum';
import { photos, picture } from './tiles';

export interface EffectState {
  str: RayId;
  hind: MatId;
}

const RAY_SHORT: Record<RayId, [string, string]> = {
  radio: ['Funk', 'radio'],
  micro: ['Mikro', 'micro'],
  ir: ['Wärme', 'heat'],
  light: ['Licht', 'light'],
  uv: ['UV-B', 'UV-B'],
  xray: ['Röntgen', 'X-ray'],
  gamma: ['Gamma', 'gamma'],
};
const MAT_SHORT: Record<MatId, [string, string]> = {
  glas: ['Glas', 'glass'],
  wasser: ['Wasser', 'water'],
  koerper: ['Körper', 'body'],
  alu: ['Alu', 'alu\u00adminium'],
  blei: ['Blei', 'lead'],
  luft: ['Luft\u00adhülle', 'atmos\u00adphere'],
};

const PASS_TEXT: [string, string][] = [
  ['kaum', 'hardly'],
  ['teilweise', 'partly'],
  ['großteils', 'mostly'],
];

/** Verdikt als Wort, bei Röntgen und Gamma mit Prozentzahl. */
export function passText(v: Pick<View, 'lang' | 'fmt'>, mat: MatId, ray: RayId): string {
  const word = loc(v, PASS_TEXT[passOf(mat, ray)]!);
  if (ray !== 'xray' && ray !== 'gamma') return word;
  const t = transmission(mat, ray);
  if (t === null) return word;
  const pct = 100 * t;
  return `${word} (${pct < 0.1 ? '< 0,1'.replace(',', v.lang === 'de' ? ',' : '.') : v.fmt.num(pct, pct < 10 ? 1 : 0)}\u00a0%)`;
}

/** Quelle, Strahl, Stoff, Rest: so viel kommt hinten an. */
function scene(v: View, r: Rect, s: EffectState): void {
  const g = v.g;
  const th = v.th;
  box(v, r);
  const ray = RAYS[s.str];
  const col = regionColor(v, regionOf(ray.lambda));
  const cy = r.y + 24 + (r.h - 62) / 2;
  const srcW = r.w * 0.26;
  const src: Rect = { x: r.x + 6, y: r.y + 24, w: srcW, h: r.h - 62 };
  picture(v, src, ray.photo);
  const slabX = r.x + r.w * 0.5;
  const slabW = r.w * 0.14;
  const slab: Rect = { x: slabX, y: r.y + 24, w: slabW, h: r.h - 62 };
  const pass = v.hidden ? null : passOf(s.hind, s.str);
  const beam = (x0: number, x1: number, alpha: number, amp: number) => {
    if (x1 - x0 < 8 || amp <= 0) return;
    g.save();
    g.strokeStyle = withAlpha(col, alpha);
    g.lineWidth = 3;
    // Abstand der drei Strahlen an die Höhe anpassen (Handy)
    const gap = Math.max(8, Math.min(20, (r.h - 62) / 2 - 8));
    for (const off of [-gap, 0, gap]) {
      g.beginPath();
      for (let x = x0; x <= x1; x += 2) {
        const y = cy + off + amp * Math.sin((x - x0) / 5);
        if (x === x0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
    g.restore();
  };
  beam(src.x + src.w + 4, slabX - 2, 1, 5);
  const out = slabX + slabW + 2;
  const end = r.x + r.w - 10;
  const tr = s.str === 'xray' || s.str === 'gamma' ? transmission(s.hind, s.str) : null;
  const strength = pass === null ? 0 : pass === 2 ? Math.max(0.75, tr ?? 1) : pass === 1 ? 0.4 : 0;
  beam(out, end, strength > 0.5 ? 1 : 0.55, 5 * strength);
  if (pass === null) text(v, '?', out + 24, cy + 7, { size: 22, weight: 700, align: 'center' });
  else if (!strength) {
    segment(v, out + 8, cy - 10, out + 28, cy + 10, th.series[1]!, 3);
    segment(v, out + 8, cy + 10, out + 28, cy - 10, th.series[1]!, 3);
  }
  // Stoff als Scheibe mit Foto
  g.save();
  roundRect(g, slab.x, slab.y, slab.w, slab.h, 6);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.16 : 0.08);
  g.fill();
  g.strokeStyle = th.text;
  g.lineWidth = 1.5;
  g.stroke();
  g.clip();
  const photo = v.image(MATERIALS[s.hind].photo);
  if (photo) {
    g.globalAlpha = 0.85;
    drawImageFit(g, photo, slab, s.hind === 'luft' || s.hind === 'glas' ? 'cover' : 'contain');
  }
  g.restore();
  text(v, loc(v, ray.source), r.x + 8, r.y + 17, { size: 12, weight: 700, color: th.muted });
  text(v, loc(v, MATERIALS[s.hind].name), slab.x + slab.w / 2, r.y + r.h - 22, { size: 12, weight: 700, align: 'center' });
  const verdict = `${say(v, 'kommt durch', 'gets through')}: ${v.hidden ? '?' : passText(v, s.hind, s.str)}`;
  text(v, verdict, r.x + r.w / 2, r.y + r.h - 6, { size: 13, weight: 700, align: 'center' });
}

/** Photonenenergie aller Beispiele auf einer logarithmischen Skala mit Ionisationsbereich. */
function energies(v: View, r: Rect, s: EffectState): void {
  const th = v.th;
  const g = v.g;
  box(v, r);
  const lo = -8;
  const hi = 7;
  const nameW = 62;
  const x0 = r.x + 8 + nameW;
  const x1 = r.x + r.w - 10;
  const X = (e: number) => x0 + ((Math.log10(e) - lo) / (hi - lo)) * (x1 - x0);
  text(v, say(v, 'Energie je Photon in eV', 'energy per photon in eV'), r.x + 8, r.y + 15, { size: 12, weight: 700, color: th.muted });
  const top = r.y + 22;
  const bot = r.y + r.h - 34;
  const rowH = (bot - top) / RAY_ORDER.length;
  g.fillStyle = withAlpha(th.series[3]!, 0.25);
  g.fillRect(X(CHEM_RANGE_EV[0]), top, X(CHEM_RANGE_EV[1]) - X(CHEM_RANGE_EV[0]), bot - top);
  g.fillStyle = withAlpha(th.series[1]!, 0.25);
  g.fillRect(X(ION_RANGE_EV[0]), top, X(ION_RANGE_EV[1]) - X(ION_RANGE_EV[0]), bot - top);
  g.fillStyle = withAlpha(th.series[1]!, 0.08);
  g.fillRect(X(ION_RANGE_EV[1]), top, x1 - X(ION_RANGE_EV[1]), bot - top);
  for (let e = lo; e <= hi; e += v.compact ? 5 : 3) {
    segment(v, X(10 ** e), top, X(10 ** e), bot, withAlpha(th.text, 0.12), 1);
    text(v, pow10(e), Math.min(x1 - 14, X(10 ** e)), bot + 14, { size: 12, color: th.muted, align: 'center' });
  }
  RAY_ORDER.forEach((id, i) => {
    const y = top + i * rowH;
    const mid = y + rowH / 2;
    const sel = id === s.str;
    const col = regionColor(v, regionOf(RAYS[id].lambda));
    if (sel) {
      g.fillStyle = withAlpha(th.text, 0.08);
      g.fillRect(r.x + 2, y, r.w - 4, rowH);
    }
    line(v, loc(v, RAY_SHORT[id]), r.x + 8, mid + 4, nameW - 4, { size: 12, weight: sel ? 700 : 400 });
    g.fillStyle = col;
    g.fillRect(x0, mid - 4, Math.max(3, X(rayEnergy(id)) - x0), 8);
    v.hit(`str-${id}`, { x: r.x, y, w: r.w, h: rowH }, `${loc(v, RAYS[id].name)}, ${energyText(v.fmt, rayEnergy(id))}`);
  });
  segment(v, x0, bot, x1, bot, th.axis, 1);
  text(v, say(v, '▮ Chemie 3–5 eV', '▮ chemistry 3–5 eV'), r.x + 8, r.y + r.h - 6, { size: 12, color: th.series[3]!, weight: 700 });
  text(v, say(v, '▮ Ionisation ab ≈ 10 eV', '▮ ionisation from ≈ 10 eV'), x1, r.y + r.h - 6, { size: 12, color: th.series[1]!, weight: 700, align: 'right' });
}

/** Alle Stoffe für die gewählte Strahlung. */
function table(v: View, r: Rect, s: EffectState): void {
  const th = v.th;
  const head = 20;
  const rowH = Math.max(17, Math.min(24, (r.h - head - 8) / MAT_ORDER.length));
  box(v, { x: r.x, y: r.y, w: r.w, h: head + rowH * MAT_ORDER.length + 6 });
  text(v, `${say(v, 'Durch … kommt', 'Through … passes')}: ${loc(v, RAYS[s.str].name)}`, r.x + 8, r.y + 15, { size: 12, weight: 700, color: th.muted });
  MAT_ORDER.forEach((m, i) => {
    const y = r.y + head + i * rowH;
    if (m === s.hind) {
      v.g.fillStyle = withAlpha(th.series[0]!, 0.18);
      v.g.fillRect(r.x + 2, y, r.w - 4, rowH);
    }
    const mid = y + rowH / 2 + 4.5;
    const value = v.hidden ? '?' : passText(v, m, s.str);
    line(v, loc(v, MATERIALS[m].name), r.x + 8, mid, r.w * 0.56, { size: 12.5 });
    text(v, value, r.x + r.w - 8, mid, { size: 12.5, weight: 700, align: 'right' });
    v.hit(`hind-${m}`, { x: r.x, y, w: r.w, h: rowH }, `${loc(v, MATERIALS[m].name)}: ${value}`);
  });
}

function myth(v: View, s: EffectState) {
  if (s.str === 'radio' || s.str === 'light')
    return mythMessage(v, ['„Fensterglas lässt alle Strahlen durch.“', '“Window glass lets every ray through.”'], [
      'Licht und Funk gehen durch, UV-B und Wärmestrahlung (10 µm) kaum: Hinter Glas bekommst du kaum Sonnenbrand, UV-A kommt teils durch.',
      'Light and radio pass, UV-B and thermal radiation (10 µm) hardly: behind glass you hardly get sunburnt, UV-A partly passes.',
    ]);
  if (s.str === 'micro')
    return mythMessage(v, ['„Handystrahlung ist ionisierend.“', '“Phone radiation is ionising.”'], [
      `Ein Photon trägt etwa ${energyText(v.fmt, rayEnergy('micro'))}, für Ionisation braucht es etwa 10 eV. Mehr Sendeleistung ändert die Photonenenergie nicht.`,
      `One photon carries about ${energyText(v.fmt, rayEnergy('micro'))}; ionisation needs about 10 eV. More power does not change the photon energy.`,
    ]);
  if (s.str === 'xray' || s.str === 'gamma')
    return mythMessage(v, ['„Bestrahlte Dinge werden radioaktiv.“', '“Irradiated things become radioactive.”'], [
      'Bei Röntgen- und Gammastrahlung dieser Energien bleiben die Atomkerne unverändert; die Strahlung ist weg, sobald die Quelle aus oder entfernt ist. Die Dosis zählt trotzdem.',
      'At these energies X-rays and gamma rays leave the atomic nuclei unchanged; the radiation is gone once the source is off or removed. The dose still matters.',
    ]);
  return mythMessage(v, ['„Jede Strahlung ist radioaktiv.“', '“All radiation is radioactive.”'], [
    'Radioaktiv sind nur Stoffe mit instabilen Atomkernen. Wärme und UV entstehen in Elektronenhüllen und warmen Körpern.',
    'Only substances with unstable atomic nuclei are radioactive. Heat and UV come from electron shells and warm bodies.',
  ]);
}

export function drawEffectView(v: View, r: Rect, s: EffectState): void {
  const rays = RAY_ORDER.map((id) => ({ id: `str-${id}`, label: loc(v, RAY_SHORT[id]), active: id === s.str }));
  const mats = MAT_ORDER.map((id) => ({ id: `hind-${id}`, label: loc(v, MAT_SHORT[id]), active: id === s.hind }));
  // Am Handy wählt man über die Zeilen von Diagramm und Tabelle (und über die Regler)
  let head = 0;
  if (!v.compact) {
    head += chips(v, r.x + 8, r.y + 6, r.w - 16, rays, 30) + 4;
    head += chips(v, r.x + 8, r.y + 6 + head, r.w - 16, mats, 30) + 4;
  }
  const L = layout(v, r, head, v.compact ? { a: 0.22, b: 0.25, t: 0.22 } : { body: 0.69, wide: 0.55 });
  scene(v, L.a, s);
  energies(v, L.b, s);
  table(v, L.t, s);
  // In Aufgaben-Links steht keine Erklärung, sie könnte die Antwort sein
  let bh = -5;
  if (!v.hidden) {
    const msg = myth(v, s);
    bh = bannerHeight(v, msg, L.foot.w);
    banner(v, L.foot.x, L.foot.y, L.foot.w, msg);
  }
  const ray = RAYS[s.str];
  const list = [ray.photo, MATERIALS[s.hind].photo, ...(s.str === 'uv' ? (['cream', 'shades'] as const) : s.str === 'gamma' ? (['geiger', 'lead'] as const) : s.str === 'xray' ? (['lead'] as const) : s.str === 'ir' ? (['irthermo'] as const) : (['phone'] as const))];
  photos(v, { x: L.foot.x, y: L.foot.y + bh + 5, w: L.foot.w, h: L.foot.h - bh - 5 }, [...new Set(list)]);
}
