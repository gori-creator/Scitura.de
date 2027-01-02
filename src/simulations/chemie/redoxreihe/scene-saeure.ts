/**
 * Ansicht „Metalle in Säure“: sechs Reagenzgläser mit Salzsäure, Gasbläschen je
 * nach Stellung in der Reihe (Stoff); ausgewähltes Metall mit Kolbenprober,
 * Volumen-Zeit-Kurve, Knallgasprobe, Gleichungen; Wasserstoff in der Reihe
 * zwischen Eisen und Kupfer (Symbol).
 */
import { drawSyringePhoto } from './syringe-photo';
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { aqueousColor, drawTestTube, redoxRoleColors } from '../../../sim-core/chem';
import { HIDDEN_NOTE, axes, bench, card, cardTitle, clipTo, label, loc, paragraph, polyline, statusLine, type View } from './common';
import { acidEquations, acidProgress, acidRate, ACID_T_MAX, AL_ACID_DELAY, hash, hydrogenVolume, METAL, METALS, reactsWithAcid, SYRINGE_CAP, type MetalId } from './model';
import { atomCol, cap, equations, ladder, nameOf, tx } from './parts';

export interface SaeureView {
  sel: MetalId;
  /** Masse des Metalls (g) */
  mass: number;
  /** Sekunden seit Zugabe der Säure */
  t: number;
  numbers: boolean;
  simple: boolean;
}

export function drawSaeure(v: View, r: Rect, s: SaeureView): void {
  const pad = 12;
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.48);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.4) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawTubes(v, left, s));
  clipTo(v, right, () => drawGas(v, right, s));
}

export function acidStatus(v: View, s: SaeureView): string {
  const m = s.sel;
  if (!reactsWithAcid(m)) return tx(v, `${cap(nameOf(v, m))} steht hinter dem Wasserstoff: kein Gas.`, `${cap(nameOf(v, m))} is after hydrogen: no gas.`);
  if (s.t <= 0) return tx(v, '„Säure zugeben“ startet den Versuch.', '"Add acid" starts the experiment.');
  if (m === 'al' && s.t < AL_ACID_DELAY) return tx(v, 'Aluminium: Zuerst muss die Säure die Oxidschicht lösen.', 'Aluminium: the acid first has to dissolve the oxide layer.');
  const u = acidProgress(m, s.t);
  if (u > 0.98) return tx(v, `${cap(nameOf(v, m))} hat sich aufgelöst; das Gas ist Wasserstoff (Knallgasprobe).`, `The ${nameOf(v, m)} has dissolved; the gas is hydrogen (squeaky pop test).`);
  return m === 'mg' ? tx(v, 'Heftige Gasentwicklung, das Glas wird warm.', 'Vigorous fizzing, the tube gets warm.') : m === 'fe' ? tx(v, 'Nur wenige Bläschen: Eisen reagiert langsam.', 'Only a few bubbles: iron reacts slowly.') : tx(v, 'Gleichmäßige Gasentwicklung.', 'Steady fizzing.');
}

function drawTubes(v: View, r: Rect, s: SaeureView): void {
  const g = v.g;
  card(v, r, v.th.series[0]);
  const y0 = cardTitle(v, r, tx(v, 'Metalle in Salzsäure', 'Metals in hydrochloric acid'), v.th.series[0]);
  label(v, `t = ${v.fmt.num(s.t, 0)} s`, r.x + r.w - 14, r.y + 21, { size: 12.5, align: 'right', color: v.th.muted, weight: 650 });
  const status = acidStatus(v, s);
  const lines = statusLine(v, r, status, v.th.muted, false);
  // Unterkante des Ständers; darunter die Symbole und die Statuszeile
  const floor = r.y + r.h - 56 - (lines - 1) * 16;
  // Ständerfoto (1400 × 600): Löcher, Lochrand, Fuß in Bildpunkten
  const rack = v.image('rack');
  const k = Math.min((r.w - 24) / 1340, (floor - y0 - 6) / 640);
  const rx0 = r.x + r.w / 2 - 699 * k;
  const ry0 = floor - 576 * k;
  const step = 178.4 * k;
  const bottom = ry0 + 462 * k;
  const th = Math.min(720 * k, bottom - y0 - 6);
  const tw = 104 * k;
  const acid = aqueousColor('none', 0, v.th);
  bench(v, { x: r.x + 8, y: y0, w: r.w - 16, h: floor + 8 - y0 }, floor - 5);
  const paintRack = (): void => {
    if (rack) {
      g.drawImage(rack, rx0, ry0, 1400 * k, 600 * k);
      if (v.th.dark) {
        g.save();
        g.globalCompositeOperation = 'multiply';
        g.globalAlpha = 0.45;
        g.drawImage(rack, rx0, ry0, 1400 * k, 600 * k);
        g.restore();
      }
    } else {
      g.fillStyle = withAlpha(v.th.text, 0.18);
      g.fillRect(rx0 + 60 * k, ry0 + 125 * k, 1280 * k, 55 * k);
      g.fillRect(rx0 + 35 * k, ry0 + 465 * k, 1330 * k, 105 * k);
    }
  };
  const holeX = (i: number) => rx0 + (254 + 178.4 * i) * k;
  paintRack();
  METALS.forEach((m, i) => {
    const cx = holeX(i);
    const geo = drawTestTube(g, { x: cx, y: bottom, h: th, w: tw, theme: v.th, level: 0.36, liquid: acid });
    const u = acidProgress(m, s.t);
    // Metallstück am Boden, wird kleiner
    const pr = tw * 0.32 * Math.sqrt(Math.max(0, 1 - 0.95 * u));
    if (pr > 0.6) {
      g.save();
      g.fillStyle = atomCol(v, m);
      roundRect(g, cx - pr * 1.3, bottom - tw * 0.18 - pr, pr * 2.6, pr * 1.4, 2);
      g.fill();
      g.restore();
    }
    // Bläschen
    const rate = s.t > 0 && s.t < ACID_T_MAX ? acidRate(m, s.t) : 0;
    const count = rate > 0.005 ? Math.max(3, Math.round(rate * 30)) : 0;
    const H = bottom - geo.surface - tw * 0.3;
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.7);
    g.lineWidth = 1.2;
    for (let b = 0; b < count; b++) {
      const ph = v.still ? hash(b + i * 7) : (v.time * (0.5 + rate) + hash(b + i * 7)) % 1;
      const bx = cx + (hash(b * 3 + i) - 0.5) * geo.halfWidth * 1.3;
      g.beginPath();
      g.arc(bx, bottom - tw * 0.3 - ph * H, 1.2 + 1.6 * hash(b + 31), 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  });
  // Lochrand noch einmal vor die Gläser setzen, vordere Lochhälfte frei
  g.save();
  g.beginPath();
  g.rect(rx0, ry0 + 112 * k, 1400 * k, 70 * k);
  METALS.forEach((_, i) => {
    g.moveTo(holeX(i) + 64 * k, ry0 + 112 * k);
    g.ellipse(holeX(i), ry0 + 112 * k, 64 * k, 19 * k, 0, 0, Math.PI);
    g.closePath();
  });
  g.clip('evenodd');
  paintRack();
  g.restore();
  METALS.forEach((m, i) => {
    const cx = holeX(i);
    const sel = m === s.sel;
    const top = bottom - th - 6;
    if (sel) {
      g.save();
      g.strokeStyle = v.th.series[4]!;
      g.lineWidth = 2;
      roundRect(g, cx - step / 2 + 1, top, step - 2, floor + 26 - top, 8);
      g.stroke();
      g.restore();
    }
    label(v, METAL[m].symbol, cx, floor + 17, { size: 13, weight: sel ? 700 : 600, align: 'center' });
    v.hit(`a_${m}`, { x: cx - step / 2, y: top, w: step, h: floor + 26 - top }, tx(v, `${cap(nameOf(v, m))} auswählen`, `select ${nameOf(v, m)}`));
  });
  statusLine(v, r, status, reactsWithAcid(s.sel) && s.t > 0 ? v.th.series[2] : v.th.muted);
}

/** Kolbenprober waagerecht: Spitze links bei x, Füllung in mL */
function syringe(v: View, x: number, y: number, len: number, fill: number, capacity: number): void {
  const g = v.g;
  const img = v.image('syringe');
  // Mit Foto bestimmt dessen Seitenverhältnis die Höhe des Glaskörpers
  const h = img ? drawSyringePhoto(g, img, x, y, len) : 24;
  g.save();
  if (!img) {
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.08 : 0.05);
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 1.6;
    roundRect(g, x, y - h / 2, len, h, 4);
    g.fill();
    g.stroke();
  }
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  for (let k = 0; k <= capacity; k += 10) {
    const xx = x + (len * k) / capacity;
    g.beginPath();
    g.moveTo(xx, y - h / 2);
    g.lineTo(xx, y - h / 2 + (k % 50 === 0 ? 8 : 4));
    g.stroke();
  }
  const px = x + (len * Math.min(capacity, fill)) / capacity;
  g.fillStyle = withAlpha(v.th.series[0]!, 0.16);
  g.fillRect(x, y - h / 2 + 2, px - x, h - 4);
  g.fillStyle = withAlpha(v.th.text, 0.35);
  g.fillRect(px - 3, y - h / 2 + 1, 6, h - 2);
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(px, y);
  g.lineTo(px + len * 0.25, y);
  g.stroke();
  g.restore();
  // Schlauch zur Spitze
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(img ? x - len * 0.13 : x, y);
  g.lineTo(x - (img ? len * 0.13 : 0) - 14, y);
  g.stroke();
  g.restore();
}

function drawGas(v: View, r: Rect, s: SaeureView): void {
  const rc = redoxRoleColors(v.th);
  card(v, r, v.th.series[4]);
  const m = s.sel;
  const M = METAL[m];
  const y0 = cardTitle(v, r, tx(v, `${cap(nameOf(v, m))}: Gas im Kolbenprober`, `${cap(nameOf(v, m))}: gas in the gas syringe`), v.th.series[4]);
  const x0 = r.x + 14;
  const w = r.w - 28;
  let y = y0 + 4;
  const Vmax = hydrogenVolume(m, s.mass);
  const V = Vmax * acidProgress(m, s.t);
  // Kolbenprober
  const photo = !!v.image('syringe');
  // Mit Foto ist der Zylinder höher (Seitenverhältnis bleibt), daher kürzer zeichnen
  const len = Math.min(photo ? 170 : 260, w - 120);
  const syH = photo ? len * 0.185 : 24;
  const syY = y + 4 + syH / 2 + (photo ? 2 : 8);
  syringe(v, x0 + 20, syY, len, V, SYRINGE_CAP);
  label(v, v.hide ? '? mL' : `${v.fmt.num(V, 1)} mL`, x0 + 20 + len * 1.25 + 10, syY, { size: 14, weight: 700 });
  y += photo ? syH + 18 : 36;
  // Volumen-Zeit-Kurve, blass alle Metalle mit derselben Masse
  const gh = Math.max(90, Math.min(170, (r.y + r.h - y) * 0.42));
  const top = Math.max(50, ...METALS.map((x) => hydrogenVolume(x, s.mass)));
  const y1 = top <= 100 ? 100 : top <= 150 ? 150 : top <= 200 ? 200 : 250;
  const a = axes(v, { x: x0, y, w, h: gh }, { x1: ACID_T_MAX, y1, xTicks: [0, 60, 120, 180], yTicks: [0, y1 / 2, y1], xLabel: 't / s', yLabel: 'V(H₂) / mL', yFmt: (q) => v.fmt.num(q, 0) });
  const curve = (id: MetalId, t1: number): [number, number][] => {
    const pts: [number, number][] = [];
    const vm = hydrogenVolume(id, s.mass);
    for (let t = 0; t <= t1 + 1e-9; t += 2) pts.push([t, vm * acidProgress(id, t)]);
    return pts;
  };
  // Namen am Kurvenende: liegen Enden dicht beieinander, werden die Namen auseinandergerückt
  const ends: { id: MetalId; y: number }[] = [];
  for (const id of METALS)
    if (id !== m && reactsWithAcid(id)) {
      polyline(v, a, curve(id, ACID_T_MAX), withAlpha(v.th.muted, 0.45), { width: 1.4, dash: [4, 4] });
      ends.push({ id, y: a.Y(hydrogenVolume(id, s.mass) * acidProgress(id, ACID_T_MAX)) - 7 });
    }
  ends.sort((p, q) => p.y - q.y);
  ends.forEach((e, i) => {
    if (i > 0 && e.y - ends[i - 1]!.y < 12) e.y = ends[i - 1]!.y + 12;
    label(v, METAL[e.id].symbol, a.right - 2, e.y, { size: 11, align: 'right', color: v.th.muted, halo: true });
  });
  if (reactsWithAcid(m)) polyline(v, a, curve(m, s.t), v.th.series[0]!, { width: 2.6 });
  y += gh + 6;
  // Gleichungen
  if (v.hide) {
    paragraph(v, loc(v, HIDDEN_NOTE), x0, y, w, { size: 12.5, color: v.th.muted });
    return;
  }
  if (!reactsWithAcid(m)) {
    y += paragraph(v, tx(v, `${M.symbol} steht in der Redoxreihe rechts vom Wasserstoff: Die H⁺-Ionen der Säure nehmen von ${M.symbol}-Atomen keine Elektronen auf.`, `${M.symbol} is to the right of hydrogen in the series: the H⁺ ions of the acid take no electrons from ${M.symbol} atoms.`), x0, y, w, { size: 12.5 }) + 4;
  } else if (s.simple) {
    y += equations(v, x0, y, w, [{ tag: tx(v, 'Wortgleichung', 'Word equation'), text: tx(v, `${cap(nameOf(v, m))} + Salzsäure → ${cap(nameOf(v, m))}chlorid + Wasserstoff`, `${cap(nameOf(v, m))} + hydrochloric acid → ${nameOf(v, m)} chloride + hydrogen`), color: v.th.series[4]! }], 13);
  } else {
    const eq = acidEquations(m);
    y += equations(
      v,
      x0,
      y,
      w,
      [
        { tag: tx(v, 'Oxidation', 'Oxidation'), text: eq.ox, color: rc.ox },
        { tag: tx(v, 'Reduktion', 'Reduction'), text: eq.red, color: rc.red },
        { tag: tx(v, 'Redox', 'Redox'), text: eq.redox, color: v.th.series[4]! },
      ],
      13,
    );
  }
  if (s.numbers && reactsWithAcid(m) && y + 20 < r.y + r.h) y += paragraph(v, tx(v, `${v.fmt.num(s.mass, 2)} g ${M.symbol} = ${v.fmt.num((s.mass / M.M) * 1000, 2)} mmol → ${v.fmt.num((s.mass / M.M) * (M.z / 2) * 1000, 2)} mmol H₂ · 24,06 L/mol = ${v.fmt.num(Vmax, 1)} mL (20 °C)`, `${v.fmt.num(s.mass, 2)} g ${M.symbol} = ${v.fmt.num((s.mass / M.M) * 1000, 2)} mmol → ${v.fmt.num((s.mass / M.M) * (M.z / 2) * 1000, 2)} mmol H₂ · 24.06 L/mol = ${v.fmt.num(Vmax, 1)} mL (20 °C)`), x0, y + 4, w, { size: 12, color: v.th.muted }) + 6;
  if (y + 60 < r.y + r.h) ladder(v, x0, y + 8, w, { hydrogen: true, mark: { [m]: reactsWithAcid(m) ? rc.ox : v.th.muted, h: rc.red } });
}
