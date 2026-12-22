/**
 * Ansicht „Vom Weidenbaum zur Tablette“: Zeitleiste mit drei Kacheln
 * (Weidenrinde, Salicylsäure, Acetylsalicylsäure), Strukturformeln mit
 * markierten Gruppen, Versuch im Wasserbad mit Massenbilanz und die
 * Reinheitsprobe mit Eisen(III)-chlorid (erst vermuten, dann zugeben).
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { equationText, formulaText, mixColor, parseEquation } from '../../../sim-core/chem';
import { bigButton, card, cardTitle, clipTo, label, measure, noteBox, paragraph, split, T, wrap, type GroupId, type View } from './common';
import { clearColor, drawBathBeaker, drawFeTube, drawGroupLegend, drawPill, drawStructure, drawTileIcon, drawTimeline, groupsOf, probeColor, type MolId, type TimelineItem } from './devices';
import { atomEconomy, decomposedImpurity, DECOMPOSITION_EQUATION, isViolet, molar, OLD_TABLET_DECOMPOSED, PKS_SALICYLIC, SYNTHESIS_EQUATION, synthesis, violetIntensity } from './model';

export const SYNTH_EQ = equationText(parseEquation(SYNTHESIS_EQUATION));
const DECOMPOSE_EQ = equationText(parseEquation(DECOMPOSITION_EQUATION));

/** Namen der Gruppen für die Legende */
export const groupName = (v: View, g: GroupId): string => ({ ring: T(v, 'Benzolring', 'benzene ring'), carboxy: T(v, 'Carboxygruppe', 'carboxy group'), ester: T(v, 'Estergruppe', 'ester group'), phenol: T(v, 'phenolische OH-Gruppe', 'phenolic OH group') })[g];

export interface SynthState {
  /** gewählte Kachel 0…2 */
  st: number;
  /** Masse Salicylsäure in g */
  mass: number;
  /** Umsatz 0…1 */
  conv: number;
  sample: 'frisch' | 'alt';
  started: boolean;
  dropped: boolean;
  guess: string;
  ask: boolean;
  simple: boolean;
  /** Aufgabenmodus: Zahlen verdecken */
  hide: boolean;
  /** Fortschritt „Kristalle fallen aus“ 0…1 oder null */
  run: number | null;
  /** Fortschritt „Eisen(III)-chlorid zugeben“ 0…1 oder null */
  fe: number | null;
  warn: boolean;
}

/** Aufteilung der Ansicht (auch für die Tests der Tippflächen) */
/** `calc`: schmal braucht die Karte mit Gleichung und Rechnung mehr Höhe */
export const synthLayout = (r: Rect, calc = false) => split(r, r.w < 560 ? 92 : Math.round(Math.max(76, Math.min(92, r.h * 0.17))), 0.43, calc ? 0.58 : 0.46);

export function drawSynthView(v: View, r: Rect, s: SynthState): void {
  let L = synthLayout(r, s.st === 2 && !s.simple);
  const compact = s.st === 2 && L.narrow && r.h < 760;
  if (compact) L = split(r, 76, 0.43, 0.5);
  // Handy: Die rechte Karte bekommt, was ihr Inhalt braucht; die Formelkarte nimmt den Rest und lässt Bild und Legende weg, wenn der Platz fehlt
  if (compact) {
    const gap = 10;
    const total = r.h - 10 - L.a.y - gap;
    const minA = 51 + equationNeed(v, L.a.w - 28, s) + 10;
    const bH = Math.min(experimentNeed(v, L.b.w, s), total - minA);
    const aH = total - bH;
    L = { ...L, a: { ...L.a, h: aH }, b: { ...L.b, y: L.a.y + aH + gap, h: bH } };
  }
  const accent = v.th.series[s.st === 2 ? 2 : s.st === 1 ? 3 : 4]!;
  const items: TimelineItem[] = [
    { id: 'rinde', title: T(v, 'Weidenrinde', 'Willow bark'), sub: T(v, 'seit der Antike', 'since antiquity'), sel: s.st === 0, image: 'weidenrinde', icon: (b) => drawTileIcon(v, 'bark', b) },
    { id: 'sal', title: T(v, 'Salicylsäure', 'Salicylic acid'), sub: T(v, 'wirksam, aber bitter', 'works, but bitter'), sel: s.st === 1, icon: (b) => drawTileIcon(v, 'salicylic', b) },
    { id: 'ass', title: T(v, 'Acetylsalicylsäure (ASS)', 'Acetylsalicylic acid (ASA)'), short: T(v, 'ASS', 'ASA'), sub: T(v, '1897, verträglicher', '1897, better tolerated'), sel: s.st === 2, image: 'kristalle', icon: (b) => drawTileIcon(v, 'ass', b) },
  ];
  drawTimeline(v, L.top, items, accent);
  if (s.st === 0) {
    drawBarkCard(v, L.a, accent);
    drawFacts(v, L.b, accent, T(v, 'Seit der Antike', 'Since antiquity'), [
      T(v, 'Vor über 2000 Jahren kaute man Weidenrinde gegen Schmerzen und Fieber.', 'Over 2000 years ago people chewed willow bark against pain and fever.'),
      T(v, 'Der Wirkstoff in der Rinde heißt Salicin. Im Körper entsteht daraus Salicylsäure.', 'The active substance in the bark is called salicin. The body turns it into salicylic acid.'),
      T(v, 'Naturstoff heißt nicht automatisch gut verträglich. Das zeigt die nächste Stufe.', 'Natural does not automatically mean well tolerated. The next step shows this.'),
    ]);
  } else if (s.st === 1) {
    drawStructureCard(v, L.a, accent, 'salicylic', s);
    drawFacts(v, L.b, accent, T(v, 'Wirksam, aber unangenehm', 'Effective, but unpleasant'), [
      T(v, 'Salicylsäure wirkt gegen Schmerz und Entzündung.', 'Salicylic acid works against pain and inflammation.'),
      T(v, 'Sie schmeckt sehr bitter und reizt den Magen.', 'It tastes very bitter and irritates the stomach.'),
      T(v, 'Darum verändert man die OH-Gruppe am Ring: Sie wird zur Estergruppe. So entsteht ASS.', 'So the OH group on the ring is changed: it becomes an ester group. That gives ASA.'),
      ...(s.simple ? [] : [T(v, `Salicylsäure: ${formulaText('C7H6O3')}, M = ${v.fmt.num(molar('salicylic'), 2)} g/mol, pKₛ = ${v.fmt.num(PKS_SALICYLIC, 1)}.`, `Salicylic acid: ${formulaText('C7H6O3')}, M = ${v.fmt.num(molar('salicylic'), 2)} g/mol, pKₛ = ${v.fmt.num(PKS_SALICYLIC, 1)}.`)]),
    ]);
  } else {
    drawStructureCard(v, L.a, accent, 'ass', s);
    drawExperiment(v, L.b, accent, s, compact);
  }
}

/** Karte „Weidenrinde“: Foto oder gezeichnete Rindenstreifen */
function drawBarkCard(v: View, r: Rect, accent: string): void {
  card(v, r, accent);
  const y = cardTitle(v, r, T(v, 'Weidenrinde', 'Willow bark'), accent);
  const box: Rect = { x: r.x + 14, y: y + 4, w: r.w - 28, h: Math.max(60, r.h - (y - r.y) - 52) };
  const img = v.image('weidenrinde');
  if (img && img.width > 0) {
    const sc = Math.min(box.w / img.width, box.h / img.height);
    v.g.drawImage(img, box.x + (box.w - img.width * sc) / 2, box.y + (box.h - img.height * sc) / 2, img.width * sc, img.height * sc);
  } else {
    const side = Math.min(box.w, box.h);
    const b: Rect = { x: box.x + (box.w - side) / 2, y: box.y + (box.h - side) / 2, w: side, h: side };
    drawTileIcon(v, 'bark', b);
  }
  label(v, T(v, 'Enthält den Wirkstoff Salicin', 'Contains the active substance salicin'), r.x + r.w / 2, r.y + r.h - 22, { size: 13, align: 'center', color: v.th.muted });
}

/** Karte mit kurzen Aussagen (Punkte) */
function drawFacts(v: View, r: Rect, accent: string, title: string, facts: string[]): void {
  card(v, r, accent);
  let y = cardTitle(v, r, title, accent) + 2;
  const w = r.w - 40;
  const bottom = r.y + r.h - 10;
  const size = r.h < 190 ? 13 : 14;
  facts.forEach((f, i) => {
    const lines = wrap(v, f, w, size);
    const h = lines.length * Math.round(size * 1.34);
    if (y + h > bottom) return;
    label(v, '•', r.x + 18, y + size * 0.7 + 1, { size: size + 2, color: accent, weight: 800, align: 'center' });
    paragraph(v, f, r.x + 30, y, r.w - 44, { size });
    y += h + 10 + (i === facts.length - 1 ? 0 : 0);
  });
}

/** Karte mit Strukturformel, Legende und (bei ASS) Gleichung und Rechnung */
function drawStructureCard(v: View, r: Rect, accent: string, id: MolId, st: SynthState): void {
  card(v, r, accent);
  const title = id === 'ass' ? T(v, 'Acetylsalicylsäure (ASS)', 'Acetylsalicylic acid (ASA)') : T(v, 'Salicylsäure', 'Salicylic acid');
  let y = cardTitle(v, r, title, accent, id === 'ass' ? T(v, 'ASS', 'ASA') : undefined);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 10;
  const withEq = id === 'ass';
  const eqH = withEq ? (st.sample === 'alt' ? 96 : st.simple ? (w < 290 ? 122 : 92) : w < 290 ? 134 : 158) : 0;
  const legendRows = Math.max(1, Math.ceil((groupsOf(id).length * 150) / w));
  const legendH = legendRows * 19 + 6;
  const minBox = w < 290 ? 56 : 70;
  let boxH = Math.max(minBox, bottom - y - eqH - legendH - 6);
  let showLegend = true;
  // zu wenig Platz (Handy): erst die Legende, dann das Bild weglassen, damit Gleichung und Rechnung vollständig bleiben
  if (withEq && bottom - y - eqH - legendH - 6 < minBox) {
    showLegend = false;
    boxH = bottom - y - eqH - 6;
    if (boxH < 44) boxH = 0;
  }
  if (boxH > 0) drawStructure(v, { x: x0, y, w, h: boxH }, id, { maxBond: Math.min(54, w / 4.4), groups: !st.hide });
  y += boxH;
  // im Aufgabenmodus verraten Farben und Legende die funktionellen Gruppen: Platz bleibt gleich, Legende entfällt
  if (!showLegend) y += 0;
  else if (st.hide) y += 20;
  else y += drawGroupLegend(v, { x: x0, y, w, h: legendH }, id, { ring: groupName(v, 'ring'), carboxy: groupName(v, 'carboxy'), ester: groupName(v, 'ester'), phenol: groupName(v, 'phenol') });
  if (!withEq) return;
  y += 4;
  v.g.save();
  v.g.strokeStyle = withAlpha(v.th.text, 0.14);
  v.g.lineWidth = 1;
  v.g.beginPath();
  v.g.moveTo(x0, y);
  v.g.lineTo(x0 + w, y);
  v.g.stroke();
  v.g.restore();
  y += 8;
  clipTo(v, { x: x0, y, w, h: bottom - y }, () => {
    drawEquation(v, { x: x0, y, w, h: bottom - y }, st);
  });
}

/** Gleichung, Massenbilanz und (vertieft) die Rechnung mit eingesetzten Zahlen */
function drawEquation(v: View, r: Rect, s: SynthState): number {
  const f = v.fmt;
  let y = r.y;
  if (s.sample === 'alt') {
    label(v, DECOMPOSE_EQ, r.x, y + 8, { size: measure(v, DECOMPOSE_EQ, 14.5, 650) > r.w ? 12.5 : 14.5, weight: 650 });
    y += 20;
    y += paragraph(v, T(v, 'ASS + Wasser → Salicylsäure + Essigsäure', 'ASA + water → salicylic acid + acetic acid'), r.x, y, r.w, { size: 12, color: v.th.muted, maxH: 34 }) + 4;
    y += paragraph(v, T(v, 'Feuchtigkeit zersetzt ASS langsam. Dabei entsteht Essigsäure: Die Tablette riecht nach Essig.', 'Moisture slowly decomposes ASA. Acetic acid forms: the tablet smells of vinegar.'), r.x, y, r.w, { size: 12.5, maxH: r.y + r.h - y });
    return y - r.y;
  }
  const eqSize = measure(v, SYNTH_EQ, 14.5, 650) > r.w ? 12.5 : 14.5;
  label(v, SYNTH_EQ, r.x, y + 8, { size: eqSize, weight: 650 });
  y += 20;
  // in der schmalen Rechenansicht fehlt der Platz für die Wortgleichung
  if (s.simple || r.w >= 290) y += paragraph(v, T(v, 'Salicylsäure + Essigsäureanhydrid → ASS + Essigsäure', 'salicylic acid + acetic anhydride → ASA + acetic acid'), r.x, y, r.w, { size: 12, color: v.th.muted, maxH: 34 }) + 4;
  const res = synthesis(s.mass, s.conv);
  const hide = s.hide;
  const num = (x: number, d = 2) => (hide ? '?' : f.fixed(x, d));
  if (s.simple) {
    if (s.started && s.sample === 'frisch') {
      // auf zwei Stellen gerundet; Essigsäure als Differenz, damit die gezeigte Bilanz aufgeht
      const r2 = (x: number) => Math.round(x * 100) / 100;
      const a1 = r2(s.mass * s.conv);
      const a2 = r2(res.n * s.conv * molar('anhydride'));
      const p1 = r2(res.ass);
      const p2 = r2(a1 + a2 - p1);
      const line = T(v, `Masse bleibt gleich: ${num(a1)} g Salicylsäure + ${num(a2)} g Anhydrid = ${num(p1)} g ASS + ${num(p2)} g Essigsäure`, `Mass stays the same: ${num(a1)} g salicylic acid + ${num(a2)} g anhydride = ${num(p1)} g ASA + ${num(p2)} g acetic acid`);
      y += paragraph(v, line, r.x, y, r.w, { size: 12.5, maxH: r.y + r.h - y });
    } else y += paragraph(v, T(v, 'Essigsäureanhydrid wird im Überschuss eingesetzt. Beim Starten siehst du die Massen.', 'Acetic anhydride is used in excess. Press start to see the masses.'), r.x, y, r.w, { size: 12.5, color: v.th.muted, maxH: r.y + r.h - y });
    return y - r.y;
  }
  const narrow = r.w < 290;
  const lines = [
    T(v, `n = ${f.fixed(s.mass, 2)} g : ${f.fixed(molar('salicylic'), 2)} g/mol = ${num(res.n, 5)} mol`, `n = ${f.fixed(s.mass, 2)} g ÷ ${f.fixed(molar('salicylic'), 2)} g/mol = ${num(res.n, 5)} mol`),
    T(v, `m(ASS, theoretisch) = ${num(res.n, 5)} mol · ${f.fixed(molar('ass'), 2)} g/mol = ${num(res.theoretical)} g`, `m(ASA, theoretical) = ${num(res.n, 5)} mol × ${f.fixed(molar('ass'), 2)} g/mol = ${num(res.theoretical)} g`),
    T(v, `Umsatz ${f.num(s.conv * 100, 0)} %: erhalten ${num(res.ass)} g (Ausbeute ${hide ? '?' : f.num(s.conv * 100, 0)} %)`, `Conversion ${f.num(s.conv * 100, 0)} %: obtained ${num(res.ass)} g (yield ${hide ? '?' : f.num(s.conv * 100, 0)} %)`),
    T(v, `Atomökonomie = ${f.fixed(molar('ass'), 2)} : ${narrow ? f.fixed(molar('salicylic') + molar('anhydride'), 2) : `(${f.fixed(molar('salicylic'), 2)} + ${f.fixed(molar('anhydride'), 2)})`} = ${hide ? '?' : f.fixed(atomEconomy() * 100, 1)} %`, `Atom economy = ${f.fixed(molar('ass'), 2)} ÷ ${narrow ? f.fixed(molar('salicylic') + molar('anhydride'), 2) : `(${f.fixed(molar('salicylic'), 2)} + ${f.fixed(molar('anhydride'), 2)})`} = ${hide ? '?' : f.fixed(atomEconomy() * 100, 1)} %`),
  ];
  let size = 12.5;
  const all = () => lines.reduce((a, ln) => a + wrap(v, ln, r.w, size).length * Math.round(size * 1.3) + 3, 0);
  while (size > 11 && y + all() > r.y + r.h) size -= 0.5;
  for (const ln of lines) {
    const h = paragraph(v, ln, r.x, y, r.w, { size, lineHeight: Math.round(size * 1.3), maxH: Math.max(0, r.y + r.h - y) });
    y += h + 3;
  }
  return y - r.y;
}

/** Höhe von Gleichung und Rechnung bei gegebener Breite (unsichtbare Probezeichnung) */
function equationNeed(v: View, w: number, s: SynthState): number {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(0, 0, 0, 0);
  g.clip();
  const h = drawEquation(v, { x: 0, y: 0, w, h: 3000 }, s);
  g.restore();
  return Math.ceil(h);
}

/** Rechte Karte der Stufe 3: Versuch, Vermutung und Reinheitsprobe */
function drawExperiment(v: View, r: Rect, accent: string, s: SynthState, compact = false): number {
  card(v, r, accent);
  const old = s.sample === 'alt';
  const title = old ? T(v, 'Alte Tablette prüfen', 'Test an old tablet') : s.started ? T(v, 'Ist das Produkt rein?', 'Is the product pure?') : T(v, 'Versuch: ASS herstellen', 'Experiment: making ASA');
  let y = cardTitle(v, r, title, accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 10;
  const showTubes = old || s.started;
  let extraY = 0;
  let vh0 = 88;
  if (compact && !showTubes) {
    const tw0 = x0 + w - (x0 + 104);
    if (tw0 > 90) vh0 = Math.max(vh0, 6 + ingredientLines(v, s).reduce((a, ln) => a + paragraph(v, ln, 0, 0, tw0, { size: 12, weight: 600, maxH: 40, draw: false }) + 4, 0));
  }
  const vh = compact ? vh0 : Math.max(96, Math.min(r.h < 330 ? 130 : 190, (bottom - y) * 0.52));
  const zone: Rect = { x: x0, y, w, h: vh };
  const res = synthesis(s.mass, s.conv);
  const imp = old ? decomposedImpurity(OLD_TABLET_DECOMPOSED) : res.impurity;
  // Anzeige links: Becherglas bzw. alte Tablette
  const leftW = showTubes ? Math.min(w * 0.38, 130) : Math.min(w, 190);
  const lx = showTubes ? zone.x + leftW / 2 : compact ? zone.x + 46 : zone.x + w / 2 - (w < 260 ? 0 : 60);
  if (old) {
    const pw = Math.min(leftW, 96);
    const tabletY = zone.y + 22;
    drawPill(v, { x: lx - pw / 2, y: tabletY, w: pw, h: pw * 0.55 });
    // Essiggeruch als wellige Linien
    v.g.save();
    v.g.strokeStyle = withAlpha(v.th.series[3]!, 0.75);
    v.g.lineWidth = 1.8;
    v.g.lineCap = 'round';
    for (let k = -1; k <= 1; k++) {
      v.g.beginPath();
      for (let q = 0; q <= 6; q++) {
        const xx = lx + k * 18 + Math.sin(q * 1.2 + (v.still ? 0 : v.time * 2) + k) * 3;
        const yy = tabletY - 5 - q * 1.8;
        if (q === 0) v.g.moveTo(xx, yy);
        else v.g.lineTo(xx, yy);
      }
      v.g.stroke();
    }
    v.g.restore();
    paragraph(v, T(v, 'Riecht nach Essig', 'Smells of vinegar'), zone.x, tabletY + pw * 0.55 + 10, leftW + 8, { size: 12.5, weight: 650, maxH: 36 });
  } else {
    const bh = Math.min(vh - 16, 160);
    drawBathBeaker(v, lx, zone.y + vh - 4, bh, { crystals: s.started ? Math.max(0.15, s.conv) * (s.mass / 5 * 0.5 + 0.5) : 0, falling: s.run, time: v.time, hot: !s.started || s.run !== null });
    label(v, T(v, 'Wasserbad', 'water bath'), lx, zone.y + vh + 8, { size: 12, align: 'center', color: v.th.muted });
  }
  // Rechts: Text (vor dem Start) oder drei Reagenzgläser
  if (!showTubes) {
    const tx = compact ? zone.x + 104 : zone.x + w * 0.5 + (w < 260 ? 0 : 20);
    const tw = zone.x + w - tx;
    if (tw > 90) {
      const lines = ingredientLines(v, s);
      let yy = zone.y + 6;
      for (const ln of lines) yy += paragraph(v, ln, tx, yy, tw, { size: compact ? 12 : 12.5, weight: 600, maxH: 40 }) + 4;
    }
  } else {
    const names = [T(v, 'Salicylsäure', 'salicylic acid'), old ? T(v, 'alte Tablette', 'old tablet') : T(v, 'Produkt', 'product'), T(v, 'reine ASS', 'pure ASA')];
    const impurities = [1, imp, 0];
    const tubesX = zone.x + leftW + 6;
    const tubesW = zone.x + w - tubesX;
    const th = vh - 20;
    // zu schmal (Handy): mittlere Beschriftung eine Zeile tiefer, damit nichts überlappt
    const tight = names.some((nm) => measure(v, nm, 10.5, 600) > tubesW / 3 - 2);
    if (tight) extraY = 13;
    names.forEach((nm, i) => {
      const cx = tubesX + (tubesW / 3) * (i + 0.5);
      const fe = s.dropped ? 1 : s.fe === null ? 0 : Math.max(0, (s.fe - 0.45) / 0.55);
      const drop = s.fe === null ? null : Math.min(1, s.fe / 0.45);
      const col = mixColor(clearColor(v), probeColor(v, violetIntensity(impurities[i]!)), fe);
      drawFeTube(v, cx, zone.y + th, th, col, s.dropped ? null : drop, true);
      let size = 12;
      while (size > 10.5 && measure(v, nm, size, 600) > tubesW / 3 - 2) size -= 0.5;
      label(v, nm, cx, zone.y + th + 14 + (tight && i === 1 ? 13 : 0), { size, align: 'center', weight: i === 1 ? 700 : 500 });
    });
  }
  y += vh + 20 + extraY;
  const area: Rect = { x: x0, y, w, h: bottom - y };
  if (area.h < 24) return y - r.y + 10;
  const used = clipTo(v, area, () => drawExperimentText(v, area, s, imp, compact));
  return y - r.y + used + 10;
}

/** Zutaten vor dem Start (rechts neben dem Wasserbad) */
function ingredientLines(v: View, s: SynthState): string[] {
  return [
    T(v, `${v.fmt.fixed(s.mass, 1)} g Salicylsäure`, `${v.fmt.fixed(s.mass, 1)} g salicylic acid`),
    T(v, '+ Essigsäureanhydrid (Überschuss)', '+ acetic anhydride (excess)'),
    T(v, '+ Phosphorsäure (Katalysator)', '+ phosphoric acid (catalyst)'),
    T(v, `Umsatz ${v.fmt.num(s.conv * 100, 0)} %`, `Conversion ${v.fmt.num(s.conv * 100, 0)} %`),
  ];
}

/** Höhe, die die Versuchskarte für ihren Inhalt braucht (Probezeichnung auf einer leeren Fläche, nichts sichtbar) */
function experimentNeed(v: View, w: number, s: SynthState): number {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(0, 0, 0, 0);
  g.clip();
  const h = drawExperiment({ ...v, hit: () => {} }, { x: 0, y: 0, w, h: 3000 }, '#000000', s, true);
  g.restore();
  return Math.ceil(h);
}

/** Text unter dem Versuch: Hinweis, Vermutung oder Ergebnis */
function drawExperimentText(v: View, a: Rect, s: SynthState, imp: number, compact = false): number {
  const old = s.sample === 'alt';
  const f = v.fmt;
  const res = synthesis(s.mass, s.conv);
  let y = a.y;
  if (!old && !s.started) {
    y += noteBox(v, { x: a.x, y, w: a.w, h: 0 }, T(v, 'Nur mit Lehrkraft: Essigsäureanhydrid ätzt, Schutzbrille und Abzug. Selbst hergestellte ASS wird nie eingenommen.', 'Teacher only: acetic anhydride is corrosive, use goggles and a fume hood. Never take self-made ASA.'), v.th.series[3]!, 12) + 6;
    y += paragraph(v, s.warn ? T(v, 'Erst auf „Reaktion starten“ tippen.', 'Press “Start reaction” first.') : T(v, 'Tippe auf „Reaktion starten“: Die Kristalle fallen aus.', 'Press “Start reaction”: the crystals separate.'), a.x, y, a.w, { size: compact ? 12.5 : 13.5, weight: s.warn ? 700 : 400, color: s.warn ? v.th.series[1] : v.th.muted, maxH: a.y + a.h - y });
    return y - a.y;
  }
  if (!s.dropped) {
    if (!old) {
      const head = T(v, `Rohprodukt: ${s.hide ? '?' : f.fixed(res.ass + res.leftover, 2)} g weiße Kristalle`, `Crude product: ${s.hide ? '?' : f.fixed(res.ass + res.leftover, 2)} g white crystals`);
      y += paragraph(v, head, a.x, y, a.w, { size: 13, weight: 650, maxH: 34 }) + 4;
    } else y += paragraph(v, T(v, 'Ist die Tablette noch rein? Prüfe mit Eisen(III)-chlorid.', 'Is the tablet still pure? Test it with iron(III) chloride.'), a.x, y, a.w, { size: 13, weight: 650, maxH: 36 }) + 4;
    if (s.ask && s.guess === 'offen') {
      y += paragraph(v, T(v, 'Färbt sich die Probe violett? Deine Vermutung:', 'Will the sample turn violet? Your prediction:'), a.x, y, a.w, { size: 13, color: s.warn ? v.th.series[1] : v.th.text, weight: s.warn ? 700 : 400, maxH: 36 }) + 6;
    } else if (s.ask) y += 2;
    if (s.ask) {
      const bh = Math.max(34, Math.min(42, a.y + a.h - y - 4));
      const bw = (a.w - 8) / 2;
      bigButton(v, { x: a.x, y, w: bw, h: bh }, T(v, 'violett', 'violet'), 'guess:violett', s.guess === 'violett' ? 1 : 0, v.th.series[4]!);
      bigButton(v, { x: a.x + bw + 8, y, w: bw, h: bh }, T(v, 'nicht violett', 'not violet'), 'guess:nicht', s.guess === 'nicht' ? 1 : 0, v.th.series[4]!);
      y += bh + 6;
    }
    if (a.y + a.h - y > 18 && (s.guess !== 'offen' || !s.ask)) y += paragraph(v, T(v, 'Tippe auf „Eisen(III)-chlorid zugeben“.', 'Press “Add iron(III) chloride”.'), a.x, y, a.w, { size: 13, color: v.th.muted, maxH: a.y + a.h - y });
    return y - a.y;
  }
  // Ergebnis
  const violet = isViolet(imp);
  if (s.ask && s.guess !== 'offen') {
    const ok = (s.guess === 'violett') === violet;
    label(v, ok ? T(v, '✓ Deine Vermutung stimmt.', '✓ Your prediction is right.') : T(v, '✗ Deine Vermutung stimmt nicht.', '✗ Your prediction is not right.'), a.x, y + 8, { size: 13.5, weight: 700, color: ok ? v.th.series[2] : v.th.series[1] });
    y += 22;
  }
  const head = violet ? T(v, 'Die Probe wird violett.', 'The sample turns violet.') : T(v, 'Die Probe bleibt gelblich.', 'The sample stays yellowish.');
  y += paragraph(v, head, a.x, y, a.w, { size: 14.5, weight: 700, maxH: 22 }) + 2;
  if (s.hide) return y - a.y; // Aufgabenmodus: Deutung bleibt der Aufgabe
  let text: string;
  if (old) text = T(v, `Violett heißt: freie Salicylsäure ist entstanden. ASS zersetzt sich mit Feuchtigkeit: ${DECOMPOSE_EQ}. Essig riecht nach Essigsäure.`, `Violet means free salicylic acid has formed. ASA decomposes with moisture: ${DECOMPOSE_EQ}. Vinegar smell is acetic acid.`);
  else if (violet) text = T(v, 'Das Produkt enthält noch Salicylsäure (phenolische OH-Gruppe). Es muss noch gereinigt werden.', 'The product still contains salicylic acid (phenolic OH group). It must be purified.');
  else text = T(v, 'Kaum Salicylsäure im Produkt: ASS hat keine freie phenolische OH-Gruppe.', 'Hardly any salicylic acid in the product: ASA has no free phenolic OH group.');
  if (!s.simple && !s.hide) text += T(v, ` Salicylsäure im Rohprodukt: ${f.num(imp * 100, 1)} %.`, ` Salicylic acid in the crude product: ${f.num(imp * 100, 1)} %.`);
  y += paragraph(v, text, a.x, y, a.w, { size: 12.5, maxH: a.y + a.h - y });
  return y - a.y;
}
