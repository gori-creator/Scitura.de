/**
 * Ansicht „Metall in Salzlösung“: Blech im Becherglas, Belag wächst, Lösung
 * entfärbt bzw. färbt sich, Waage mit der Masse des Blechs (Stoff);
 * Metallatome geben Elektronen ab, Ionen nehmen sie auf (Teilchen);
 * Teilgleichungen, Redoxgleichung, Elektronenbilanz, Redoxreihe (Symbol).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { aqueousColor, drawBeaker, drawDigitalBalance, mixColor, redoxRoleColors } from '../../../sim-core/chem';
import { HIDDEN_NOTE, bench, card, cardTitle, plate, clipTo, label, loc, measure, paragraph, statusLine, type View } from './common';
import { AL_DELAY, hash, METAL, reacts, saltBalance, saltEquations, saltProgress, SALT_T_MAX, type MetalId } from './model';
import { atom, atomCol, cap, electron, equations, facts, ion, ladder, nameOf, tx, zoomCircle } from './parts';

export interface BlechView {
  m: MetalId;
  n: MetalId;
  /** Minuten seit dem Eintauchen */
  t: number;
  /** Masse des Blechs (g), Volumen (mL) und Konzentration (mol/L) der Lösung */
  mass: number;
  V: number;
  c: number;
  zoom: boolean;
  numbers: boolean;
  simple: boolean;
}

/** Name des gelösten Salzes ohne „-lösung“ */
export function saltName(v: View, id: MetalId): string {
  const s = loc(v, METAL[id].solution);
  return v.lang === 'de' ? s.replace(/lösung$/, '') : s.replace(/ solution$/, '');
}

export function drawBlech(v: View, r: Rect, s: BlechView): void {
  const pad = 12;
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.42);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.42) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawStage(v, left, s));
  clipTo(v, right, () => drawSymbols(v, right, s));
}

/** Beobachtung als Satz */
export function blechStatus(v: View, s: BlechView): string {
  const M = METAL[s.m];
  const N = METAL[s.n];
  if (s.m === s.n) return tx(v, `${cap(nameOf(v, s.m))} in der eigenen Salzlösung: keine Veränderung.`, `${cap(nameOf(v, s.m))} in its own salt solution: no change.`);
  if (!reacts(s.m, s.n)) return tx(v, `Keine Veränderung: ${nameOf(v, s.m)} ist edler als ${nameOf(v, s.n)}. ${N.ion}-Ionen nehmen von ${M.symbol}-Atomen keine Elektronen auf.`, `No change: ${nameOf(v, s.m)} is nobler than ${nameOf(v, s.n)}. ${N.ion} ions take no electrons from ${M.symbol} atoms.`);
  if (s.t <= 0) return tx(v, '„Eintauchen“ startet den Versuch.', '"Dip in" starts the experiment.');
  if (s.m === 'al' && s.t < AL_DELAY) return tx(v, 'Noch passiert nichts: Die Oxidschicht schützt das Aluminium.', 'Nothing happens yet: the oxide layer protects the aluminium.');
  const b = saltBalance(s.m, s.n, s.mass, s.V, s.c, saltProgress(s.m, s.n, s.t));
  const parts: string[] = [cap(loc(v, N.coating))];
  if (N.tint === 'blue') parts.push(b.ionLeft < 0.05 ? tx(v, 'Lösung entfärbt', 'solution decolourised') : tx(v, 'blaue Farbe verblasst', 'blue colour fades'));
  if (M.tint === 'blue') parts.push(tx(v, 'Lösung wird blau (Cu²⁺)', 'solution turns blue (Cu²⁺)'));
  if (M.tint === 'paleGreen') parts.push(tx(v, 'blassgrün (Fe²⁺)', 'pale green (Fe²⁺)'));
  if (b.metalLeft < 0.02) parts.push(tx(v, 'das Metall ist aufgebraucht', 'the metal is used up'));
  return parts.join(' · ');
}

/** Farbe der Lösung aus übrigen und neuen Ionen */
function solutionColor(v: View, s: BlechView, ionLeft: number, formed: number): string {
  let col = aqueousColor(METAL[s.n].tint, 0.85 * ionLeft, v.th);
  const tm = METAL[s.m].tint;
  if (tm !== 'none' && formed > 0) col = mixColor(col, aqueousColor(tm, 0.85, v.th), Math.min(1, formed));
  return col;
}

function drawStage(v: View, r: Rect, s: BlechView): void {
  const g = v.g;
  const M = METAL[s.m];
  const N = METAL[s.n];
  card(v, r, v.th.series[0]);
  const title = `${M.symbol} ${tx(v, 'in', 'in')} ${loc(v, N.solution)}`;
  const y0 = cardTitle(v, r, title, v.th.series[0]);
  // Zeit neben dem Titel; passt sie dort nicht, steht sie rechts unter dem Titel
  const tText = `t = ${v.fmt.num(s.t, 1)} min`;
  const tBelow = measure(v, tText, 12.5, 650) + 16 > r.x + r.w - 14 - (r.x + 22 + measure(v, title, 14, 650));
  label(v, tText, r.x + r.w - 14, tBelow ? y0 + 6 : r.y + 21, { size: 12.5, align: 'right', color: v.th.muted, weight: 650 });
  const u = saltProgress(s.m, s.n, s.t);
  const b = saltBalance(s.m, s.n, s.mass, s.V, s.c, u);
  const status = blechStatus(v, s);
  const lines = statusLine(v, r, status, u > 0 ? v.th.series[2] : v.th.muted, false);
  const bottom = r.y + r.h - 34 - (lines - 1) * 16;
  const showBalance = s.numbers && r.w > 300;
  const bh = Math.max(60, Math.min(270, (bottom - y0 - 34) * 0.9, (showBalance ? r.w * 0.6 : r.w * 0.8) / 0.78));
  const cx = r.x + (showBalance ? r.w * 0.36 : r.w * 0.5);
  const formed = b.nIon > 0 ? (b.e / M.z) / b.nIon : 0;
  const liquid = solutionColor(v, s, s.m === s.n ? 1 : b.ionLeft, formed);
  const benchY = Math.max(y0 + (tBelow ? 16 : 0), bottom - bh - 60);
  bench(v, { x: r.x + 8, y: benchY, w: r.w - 16, h: bottom + 10 - benchY }, bottom - 4);
  drawBeaker(g, { x: cx, y: bottom, h: bh, theme: v.th, level: 0.75, liquid, marks: false });
  const surface = bottom - bh * 0.6;
  // Halter und Blech
  const pw = Math.max(12, bh * 0.15);
  const top = bottom - bh - 22;
  const pBottom = bottom - 14;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(cx - bh * 0.32, top - 6);
  g.lineTo(cx + bh * 0.32, top - 6);
  g.stroke();
  g.fillStyle = withAlpha(v.th.text, 0.55);
  g.fillRect(cx - pw * 0.35, top - 12, pw * 0.7, 12);
  // Blech: der eingetauchte Teil wird dünner, wenn sich Metall löst
  const thin = s.m === s.n ? 1 : 0.5 + 0.5 * b.metalLeft;
  g.fillStyle = atomCol(v, s.m);
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1;
  roundRect(g, cx - pw / 2, top, pw, surface - top + 2, 2);
  g.fill();
  g.stroke();
  const sw = pw * thin;
  roundRect(g, cx - sw / 2, surface, sw, pBottom - surface, 2);
  g.fill();
  g.stroke();
  // Oxidschicht des Aluminiums (heller Rand), solange sie hält
  if (s.m === 'al' && s.t < AL_DELAY) {
    g.strokeStyle = withAlpha(v.th.dark ? '#ffffff' : '#9aa4ad', 0.8);
    g.lineWidth = 2.5;
    roundRect(g, cx - sw / 2, surface, sw, pBottom - surface, 2);
    g.stroke();
  }
  g.restore();
  // Belag
  const amount = b.eMax > 0 ? b.e / b.eMax : 0;
  if (amount > 0.01) {
    const col = atomCol(v, s.n);
    const H = pBottom - surface;
    if (s.n === 'ag') {
      // Silberbaum: Nadeln wachsen seitlich
      g.save();
      g.strokeStyle = col;
      g.lineWidth = 1.6;
      const k = Math.round(6 + 10 * amount);
      for (let i = 0; i < k; i++) {
        const side = i % 2 ? 1 : -1;
        const yy = surface + 6 + hash(i + 3) * (H - 10);
        const len = (6 + 22 * hash(i + 11)) * amount * (bh / 200);
        const x0 = cx + (side * sw) / 2;
        g.beginPath();
        g.moveTo(x0, yy);
        g.lineTo(x0 + side * len, yy - len * 0.35);
        g.moveTo(x0 + side * len * 0.5, yy - len * 0.17);
        g.lineTo(x0 + side * len * 0.75, yy + len * 0.2);
        g.stroke();
      }
      g.restore();
    } else {
      g.save();
      g.fillStyle = col;
      const k = Math.round(10 + 50 * amount);
      for (let i = 0; i < k; i++) {
        const side = i % 2 ? 1 : -1;
        const yy = surface + 3 + hash(i * 7.31 + 7) * (H - 5);
        const rr = (1.2 + 2.4 * hash(i + 21)) * Math.sqrt(amount) * (bh / 200) + 0.8;
        g.beginPath();
        g.arc(cx + side * (sw / 2) + side * rr * 0.3, yy, rr, 0, Math.PI * 2);
        g.fill();
      }
      // Schicht auf der Vorderseite
      g.globalAlpha = Math.min(0.85, amount * 1.2);
      roundRect(g, cx - sw / 2, surface + 1, sw, H - 1, 2);
      g.fill();
      g.restore();
    }
  }
  if (showBalance) {
    const bw = Math.min(150, r.x + r.w - (cx + bh * 0.39) - 22);
    if (bw > 70) {
      const bx = r.x + r.w - 12 - bw;
      const bal = drawDigitalBalance(g, { x: bx, y: bottom - bw * 0.5, w: bw, h: bw * 0.5, theme: v.th, value: v.hide ? '? g' : `${v.fmt.fixed(b.plate, 3)} g` });
      // kleines Blech auf der Waage
      g.save();
      g.fillStyle = atomCol(v, s.m);
      roundRect(g, bal.pan.x - bw * 0.18, bal.pan.y - 6, bw * 0.36, 6, 2);
      g.fill();
      if (amount > 0.01) {
        g.fillStyle = withAlpha(atomCol(v, s.n), Math.min(0.9, amount));
        roundRect(g, bal.pan.x - bw * 0.18, bal.pan.y - 8, bw * 0.36, 3, 1.5);
        g.fill();
      }
      g.restore();
      plate(v, bx - 4, bottom - bw * 0.5 - 45, bw + 8, 36);
      paragraph(v, tx(v, 'Blech, abgespült und getrocknet', 'plate, rinsed and dried'), bx, bottom - bw * 0.5 - 42, bw, { size: 11, color: v.th.text, maxLines: 2 });
    }
  }
  statusLine(v, r, status, u > 0 ? v.th.series[2] : v.th.muted);
}

/** Plätze der Ionen im Zoom (Anteile des Ausschnitts) */
const SLOTS: [number, number][] = [
  [0.32, 0.18],
  [0.58, 0.14],
  [0.78, 0.3],
  [0.18, 0.38],
  [0.46, 0.34],
  [0.66, 0.5],
  [0.3, 0.54],
  [0.86, 0.5],
];

/** Phase der Teilchenbewegung (0–1); ohne Bewegung fest */
const phaseOf = (v: View) => (v.still ? 0.55 : (v.time * 0.35) % 1);

function drawZoom(v: View, cx: number, cy: number, rad: number, s: BlechView, u: number): void {
  const active = reacts(s.m, s.n) && s.t > 0 && !(s.m === 'al' && s.t < AL_DELAY);
  zoomCircle(v, cx, cy, rad, (box) => {
    const ar = rad / 7.5;
    const surf = box.y + box.h * 0.68;
    // Lösung
    v.g.fillStyle = withAlpha(v.th.series[5]!, v.th.dark ? 0.12 : 0.08);
    v.g.fillRect(box.x, box.y, box.w, surf - box.y);
    const cols = Math.ceil(box.w / (2 * ar)) + 1;
    // Metallgitter (zwei Reihen), oben fehlen Atome, die als Ionen gegangen sind
    const gone = Math.round(u * cols * 0.5);
    for (let row = 1; row >= 0; row--)
      for (let i = 0; i < cols; i++) {
        if (row === 0 && i % 2 === 1 && Math.floor(i / 2) < gone) continue;
        atom(v, box.x + i * 2 * ar + (row ? ar : 0), surf + ar + row * 1.7 * ar, ar, s.m);
      }
    // abgeschiedene Atome des edleren Metalls
    const dep = Math.round(u * cols * 0.6);
    for (let i = 0; i < dep; i++) atom(v, box.x + ar + ((i * 5) % cols) * 2 * ar, surf - ar * 0.7, ar * 0.95, s.n);
    // Ionen in der Lösung: übrige Ionen von n, neue Ionen von m
    const left = s.m === s.n ? 4 : Math.round(4 * (1 - u * 0.8));
    const neu = Math.round(4 * u);
    const wob = (i: number) => (v.still ? 0 : Math.sin(v.time * 0.8 + i * 1.7) * ar * 0.6);
    for (let i = 0; i < left + neu; i++) {
      const [sx, sy] = SLOTS[i]!;
      ion(v, box.x + box.w * sx + wob(i), box.y + box.h * sy + wob(i + 9), ar, i < left ? s.n : s.m);
    }
    if (!active || u > 0.97) return;
    // Ablauf: Atom wird Ion, Elektronen wandern, Ion wird Atom
    const ph = phaseOf(v);
    const x1 = box.x + box.w * 0.3;
    const x2 = box.x + box.w * 0.7;
    const up = Math.min(1, ph / 0.5);
    if (ph < 0.3) atom(v, x1, surf - ar * 0.2, ar, s.m);
    else ion(v, x1, surf - ar * 0.2 - up * ar * 2.6, ar, s.m);
    const z = METAL[s.m].z;
    const te = Math.max(0, Math.min(1, (ph - 0.2) / 0.5));
    if (ph > 0.2 && ph < 0.75) for (let k = 0; k < z; k++) electron(v, x1 + (x2 - x1) * te + k * 7 - (z - 1) * 3.5, surf + ar * 0.3, Math.max(2.4, ar * 0.32));
    const down = Math.min(1, ph / 0.7);
    if (ph < 0.72) ion(v, x2, box.y + box.h * 0.12 + down * (surf - ar * 0.7 - box.y - box.h * 0.12), ar, s.n);
    else atom(v, x2, surf - ar * 0.7, ar * 0.95, s.n);
  });
}

function drawSymbols(v: View, r: Rect, s: BlechView): void {
  const rc = redoxRoleColors(v.th);
  card(v, r, v.th.series[4]);
  const y0 = cardTitle(v, r, s.zoom ? tx(v, 'Teilchen und Gleichungen', 'Particles and equations') : tx(v, 'Gleichungen', 'Equations'), v.th.series[4]);
  const u = saltProgress(s.m, s.n, s.t);
  const x0 = r.x + 14;
  const w = r.w - 28;
  let y = y0 + 2;
  const zr = s.zoom ? Math.max(44, Math.min(86, w * 0.17, r.h * 0.2)) : 0;
  const ladderX = s.zoom ? x0 + 2 * zr + 18 : x0;
  const ladderW = r.x + r.w - 14 - ladderX;
  if (s.zoom) drawZoom(v, x0 + zr, y + zr, zr, s, u);
  const mark: Partial<Record<MetalId, string>> = { [s.m]: rc.ox };
  if (s.n !== s.m) mark[s.n] = rc.red;
  const lh = ladder(v, ladderX, y + 4, ladderW, { mark });
  y += Math.max(2 * zr + 10, lh + 14);
  const ok = reacts(s.m, s.n);
  const M = METAL[s.m];
  const N = METAL[s.n];
  if (v.hide) {
    paragraph(v, loc(v, HIDDEN_NOTE), x0, y, w, { size: 13, color: v.th.muted });
    return;
  }
  if (!ok) {
    paragraph(
      v,
      s.m === s.n
        ? tx(v, 'Atome und Ionen desselben Metalls: Es gibt keinen Grund für einen Elektronenübergang.', 'Atoms and ions of the same metal: there is no reason for electrons to move.')
        : tx(v, `${M.symbol} steht rechts von ${N.symbol}: Das edlere Metall gibt an die Ionen des unedleren Metalls keine Elektronen ab. Umgekehrt reagiert es: ${N.symbol} in ${loc(v, M.solution)}.`, `${M.symbol} is to the right of ${N.symbol}: the nobler metal gives no electrons to the ions of the base metal. The reverse works: ${N.symbol} in ${loc(v, M.solution)}.`),
      x0,
      y,
      w,
      { size: 13 },
    );
    return;
  }
  if (s.simple) {
    y += equations(
      v,
      x0,
      y,
      w,
      [
        { tag: tx(v, 'Wortgleichung', 'Word equation'), text: `${cap(nameOf(v, s.m))} + ${saltName(v, s.n)} → ${saltName(v, s.m)} + ${nameOf(v, s.n)}`, color: v.th.series[4]! },
        { tag: tx(v, 'Oxidation', 'Oxidation'), text: tx(v, `${M.symbol}-Atome geben Elektronen ab und werden zu ${M.ion}-Ionen.`, `${M.symbol} atoms give up electrons and become ${M.ion} ions.`), color: rc.ox },
        { tag: tx(v, 'Reduktion', 'Reduction'), text: tx(v, `${N.ion}-Ionen nehmen Elektronen auf und werden zu ${N.symbol}-Atomen.`, `${N.ion} ions take up electrons and become ${N.symbol} atoms.`), color: rc.red },
      ],
      13,
    );
    paragraph(v, tx(v, `Das unedlere Metall (${M.symbol}) ist der Elektronendonator, die Ionen des edleren Metalls (${N.symbol}) sind der Elektronenakzeptor.`, `The base metal (${M.symbol}) is the electron donor, the ions of the nobler metal (${N.symbol}) are the electron acceptor.`), x0, y + 6, w, { size: 12.5, color: v.th.muted });
    return;
  }
  const eq = saltEquations(s.m, s.n, true);
  y += equations(v, x0, y, w, [
    { tag: tx(v, 'Oxidation', 'Oxidation'), text: eq.ox, color: rc.ox },
    { tag: tx(v, 'Reduktion', 'Reduction'), text: eq.red, color: rc.red },
    { tag: tx(v, 'Redox', 'Redox'), text: eq.redox, color: v.th.series[4]! },
  ]);
  const q = eq.e / M.z;
  const p = eq.e / N.z;
  const de = `Elektronenbilanz: ${q} ${M.symbol}-Atom${q > 1 ? 'e geben' : ' gibt'} ${eq.e} e⁻ ab, ${p} ${N.ion}-Ion${p > 1 ? 'en nehmen' : ' nimmt'} ${eq.e} e⁻ auf.`;
  const en = `Electron balance: ${q} ${M.symbol} atom${q > 1 ? 's give' : ' gives'} up ${eq.e} e⁻, ${p} ${N.ion} ion${p > 1 ? 's take' : ' takes'} up ${eq.e} e⁻.`;
  y += 4 + paragraph(v, tx(v, de, en), x0, y + 4, w, { size: 12.5, color: v.th.muted });
  if (s.numbers && y + 70 < r.y + r.h) {
    const b = saltBalance(s.m, s.n, s.mass, s.V, s.c, u);
    const f = v.fmt;
    y += 6;
    facts(v, x0, y, w, [
      [tx(v, `${M.symbol} gelöst`, `${M.symbol} dissolved`), `${f.fixed(b.dissolved, 3)} g`],
      [tx(v, `${N.symbol} abgeschieden`, `${N.symbol} deposited`), `${f.fixed(b.deposited, 3)} g`],
      [tx(v, 'Blech vorher → jetzt', 'plate before → now'), `${f.fixed(s.mass, 3)} g → ${f.fixed(b.plate, 3)} g`],
      [tx(v, 'übertragene Elektronen', 'electrons transferred'), `${f.num(b.e * 1000, 2)} mmol${b.e >= b.eMax * 0.999 && b.eMax > 0 ? (b.limit === 'ion' ? tx(v, ' (Ionen verbraucht)', ' (ions used up)') : tx(v, ' (Metall verbraucht)', ' (metal used up)')) : ''}`],
    ], 12.5, r.y + r.h - 4);
  }
}

export { SALT_T_MAX };
