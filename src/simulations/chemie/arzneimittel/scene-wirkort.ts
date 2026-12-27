/**
 * Ansicht „Wirkort und Aufnahme“ mit drei Teilen: Enzym (ASS blockiert die
 * Tasche der Cyclooxygenase), Aufnahme (Anteil ungeladener Teilchen bei
 * Magen-, Darm- und Blut-pH, Membran) und Weg (vom Wirkstoff zum
 * Medikament). Aufbau wie `kalk/scene-haerte.ts`.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawSmallCharge, drawSphere } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, measure, noteBox, paragraph, split, T, wrap, type View } from './common';
import { drawAssBall, drawEnzyme, drawMembraneView, drawSiteIcon, drawSubstrate, drawTimeline, type TimelineItem } from './devices';
import { activeEnzyme, CANDIDATES_PER_DRUG, ENZYME_BLOCKED, ENZYME_RENEW_HALF, PKS_ASS, SITES, STAGES, TOTAL_YEARS, unchargedCount, unchargedFraction, type Site } from './model';

export interface WirkState {
  part: 'enzym' | 'aufnahme' | 'weg';
  given: boolean;
  /** Stunden nach der Gabe */
  hours: number;
  /** Fortschritt „ASS gelangt zum Enzym“ 0…1 oder null */
  give: number | null;
  site: Site;
  simple: boolean;
  hide: boolean;
  warn: boolean;
}

export function drawWirkView(v: View, r: Rect, s: WirkState): void {
  if (s.part === 'enzym') drawEnzymeView(v, r, s);
  else if (s.part === 'aufnahme') drawUptakeView(v, r, s);
  else drawPathView(v, r);
}

/* ------------------------------------------------------------------ */
/* Teil „Enzym“                                                        */
/* ------------------------------------------------------------------ */

function drawEnzymeView(v: View, r: Rect, s: WirkState): void {
  const L = split(r, 0, 0.56, 0.58);
  const accent = v.th.series[4]!;
  card(v, L.a, accent);
  const y = cardTitle(v, L.a, s.given ? T(v, 'Das Enzym ist blockiert', 'The enzyme is blocked') : T(v, 'Das Enzym arbeitet', 'The enzyme is working'), accent, T(v, 'Enzym', 'Enzyme'));
  const area: Rect = { x: L.a.x + 10, y, w: L.a.w - 20, h: L.a.y + L.a.h - y - 8 };
  clipTo(v, area, () => drawEnzymeScene(v, area, s, accent));
  drawEnzymeSide(v, L.b, s, accent);
}

function drawEnzymeScene(v: View, a: Rect, s: WirkState, accent: string): void {
  const g = v.g;
  const strip = 30;
  const hover = Math.max(18, Math.min(46, a.h * 0.1));
  const prodBlock = Math.min(130, Math.max(110, a.h * 0.3));
  const ew = Math.min(a.w * 0.74, 320);
  const eh = Math.max(56, Math.min(ew * 0.6, a.h - strip - hover - prodBlock - 24));
  const ex = a.x + (a.w - ew) / 2;
  const ey = a.y + strip + hover + 14;
  const blocked = s.given;
  const geo = drawEnzyme(v, { x: ex, y: ey, w: ew, h: eh }, { blocked: blocked && s.give === null, tint: accent, name: T(v, 'Cyclooxygenase', 'cyclooxygenase') });
  const t = v.still ? 0 : v.time;
  // Arachidonsäure pendelt: sinkt in die Tasche und steigt wieder (blockiert: bleibt oben und prallt ab)
  const cyc = (Math.sin(t * 1.3) + 1) / 2;
  const lift = blocked ? hover + cyc * 6 : v.still ? 0 : hover * (1 - Math.min(1, cyc * 1.6));
  const sub = drawSubstrate(v, geo.pocket, lift, v.th.series[3]!);
  // Beschriftung links neben dem Substrat (rechts liegt die Acetylgruppe)
  const lx = Math.min(sub.x - 10, geo.pocket.x - 6);
  label(v, T(v, 'Arachidonsäure', 'arachidonic acid'), lx, ey - 26, { size: 12.5, color: v.th.muted, weight: 600, align: 'right' });
  if (blocked) label(v, a.w < 400 ? T(v, 'passt nicht mehr', 'no longer fits') : T(v, 'passt nicht mehr hinein', 'no longer fits in'), lx, ey - 10, { size: 12.5, color: v.th.series[1], weight: 700, align: 'right' });
  // Produkte unter dem Enzym
  const prodY = ey + eh + 40;
  const rad = Math.max(13, Math.min(18, a.w * 0.05));
  const room = Math.min(a.w * 0.46, 150);
  const prods: [number, string, string, number][] = [
    [a.x + a.w * 0.26, T(v, 'Prostaglandin', 'prostaglandin'), T(v, 'Schmerz, Fieber, Entzündung', 'pain, fever, inflammation'), 0.3],
    [a.x + a.w * 0.74, T(v, 'Thromboxan', 'thromboxane'), T(v, 'Blutplättchen verkleben', 'platelets stick together'), 0.7],
  ];
  for (const [px, name, what, from] of prods) {
    g.save();
    g.globalAlpha = blocked ? 0.4 : 1;
    // Pfeil vom Enzym zum Produkt
    const x1 = ex + ew * from;
    const y1 = ey + eh + 2;
    const y2 = prodY - rad - 4;
    g.strokeStyle = withAlpha(v.th.text, 0.7);
    g.fillStyle = withAlpha(v.th.text, 0.7);
    g.lineWidth = 1.8;
    g.lineCap = 'round';
    g.setLineDash(blocked ? [4, 3] : []);
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(px, y2);
    g.stroke();
    g.setLineDash([]);
    const ang = Math.atan2(y2 - y1, px - x1);
    g.beginPath();
    g.moveTo(px, y2 + 2);
    g.lineTo(px - Math.cos(ang - 0.45) * 9, y2 + 2 - Math.sin(ang - 0.45) * 9);
    g.lineTo(px - Math.cos(ang + 0.45) * 9, y2 + 2 - Math.sin(ang + 0.45) * 9);
    g.closePath();
    g.fill();
    g.beginPath();
    g.arc(px, prodY, rad, 0, Math.PI * 2);
    g.fillStyle = withAlpha(v.th.series[1]!, v.th.dark ? 0.5 : 0.3);
    g.fill();
    g.setLineDash(blocked ? [4, 3] : []);
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 2;
    g.stroke();
    g.restore();
    label(v, name, px, prodY + rad + 12, { size: 13, weight: 700, align: 'center' });
    const lines = wrap(v, what, room, 12);
    lines.slice(0, 2).forEach((ln, k) => label(v, ln, px, prodY + rad + 28 + k * 15, { size: 12, color: v.th.muted, align: 'center' }));
  }
  // ASS-Teilchen unterwegs
  if (s.give !== null) {
    const p = s.give;
    const x0 = a.x + 22;
    const y0 = a.y + 16;
    const x1 = geo.pocket.x + geo.pocket.w / 2;
    const y1 = geo.pocket.y + geo.pocket.h * 0.3;
    const e = p * p * (3 - 2 * p);
    drawAssBall(v, x0 + (x1 - x0) * e, y0 + (y1 - y0) * e - Math.sin(Math.PI * e) * 18, 12);
  } else if (!s.given) {
    drawAssBall(v, a.x + 22, a.y + 16, 12);
    label(v, T(v, 'ASS', 'ASA'), a.x + 42, a.y + 16, { size: 12.5, weight: 700 });
  }
  if (s.warn) label(v, T(v, 'Tippe auf „ASS geben“.', 'Press “Give ASA”.'), a.x + a.w - 6, a.y + 16, { size: 13, weight: 700, color: v.th.series[1], align: 'right', halo: true });
}

function drawEnzymeSide(v: View, r: Rect, s: WirkState, accent: string): void {
  card(v, r, accent);
  let y = cardTitle(v, r, T(v, 'Wie viele Enzyme arbeiten noch?', 'How many enzymes still work?'), accent, T(v, 'Aktive Enzyme', 'Active enzymes'));
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 10;
  const blocked = s.given ? ENZYME_BLOCKED : 0;
  const cell = activeEnzyme(blocked, s.hours, true);
  const plate = activeEnzyme(blocked, s.hours, false);
  const bars: [string, string, number, string][] = [
    [T(v, 'Körperzelle', 'Body cell'), T(v, 'bildet neue Enzyme nach', 'makes new enzymes'), cell, v.th.series[0]!],
    [T(v, 'Blutplättchen', 'Platelet'), T(v, 'kann keine neuen bilden', 'cannot make new ones'), plate, v.th.series[2]!],
  ];
  for (const [name, sub, frac, col] of bars) {
    label(v, name, x0, y + 8, { size: 13.5, weight: 700 });
    label(v, sub, x0 + w, y + 8, { size: 11.5, color: v.th.muted, align: 'right' });
    y += 20;
    const bh = 22;
    v.g.save();
    roundRect(v.g, x0, y, w, bh, 6);
    v.g.fillStyle = withAlpha(v.th.text, 0.07);
    v.g.fill();
    if (frac > 0.005) {
      roundRect(v.g, x0, y, Math.max(6, w * frac), bh, 6);
      v.g.fillStyle = withAlpha(col, 0.7);
      v.g.fill();
    }
    v.g.restore();
    const pct = s.hide ? '?' : `${v.fmt.num(frac * 100, 0)} %`;
    // deckende Plakette, damit die Zahl auf dem farbigen Balken lesbar bleibt
    v.g.save();
    roundRect(v.g, x0 + 4, y + 3, measure(v, pct, 12.5, 700) + 10, bh - 6, 5);
    v.g.fillStyle = withAlpha(v.th.bg, 0.94);
    v.g.fill();
    v.g.restore();
    label(v, pct, x0 + 9, y + bh / 2, { size: 12.5, weight: 700 });
    y += bh + 12;
  }
  const lines = [
    s.given
      ? T(v, `Die Acetylgruppe sitzt dauerhaft in der Tasche. ${s.hours < 1 ? 'Ab jetzt bildet die Zelle nach und nach' : `Nach ${v.fmt.num(s.hours, 0)} h hat die Zelle schon wieder`} neue Enzyme${s.hours < 1 ? '' : ' gebildet'} (Halbwertszeit ${v.fmt.num(ENZYME_RENEW_HALF, 0)} h, Modellwert). Blutplättchen können das nicht: Bei ihnen hält die Hemmung an, bis neue Blutplättchen gebildet sind (Tage).`, `The acetyl group stays in the pocket. ${s.hours < 1 ? 'From now on the cell gradually makes' : `After ${v.fmt.num(s.hours, 0)} h the cell has already made`} new enzymes (half-life ${v.fmt.num(ENZYME_RENEW_HALF, 0)} h, model value). Platelets cannot: in them the block lasts until new platelets are made (days).`)
      : T(v, 'Das Enzym baut aus Arachidonsäure Prostaglandin (Schmerz, Fieber, Entzündung) und Thromboxan (Blutplättchen verkleben). Tippe auf „ASS geben“.', 'The enzyme turns arachidonic acid into prostaglandin (pain, fever, inflammation) and thromboxane (platelets stick together). Press “Give ASA”.'),
  ];
  const noteH = r.h > 330 ? 54 : 0;
  const textRoom = bottom - y - (noteH ? noteH + 8 : 0);
  if (textRoom > 20) y += paragraph(v, lines[0]!, x0, y, w, { size: 13, maxH: textRoom }) + 6;
  if (noteH && bottom - y >= noteH) noteBox(v, { x: x0, y: bottom - noteH, w, h: noteH }, T(v, 'ASS verteilt sich mit dem Blut im ganzen Körper. Es wirkt dort, wo das Enzym arbeitet, nicht gezielt am schmerzenden Ort.', 'ASA spreads through the whole body with the blood. It acts wherever the enzyme works, not only at the aching spot.'), v.th.series[3]!, 12);
}

/* ------------------------------------------------------------------ */
/* Teil „Aufnahme“                                                     */
/* ------------------------------------------------------------------ */

/** Anteil in Prozent mit passend vielen Stellen */
export function pctText(v: View, frac: number): string {
  const p = frac * 100;
  return v.fmt.sig(p, p >= 10 ? 3 : 2);
}

function drawUptakeView(v: View, r: Rect, s: WirkState): void {
  const top = r.w < 560 ? 84 : Math.round(Math.max(72, Math.min(88, r.h * 0.16)));
  const L = split(r, top, 0.56, 0.5);
  const accent = v.th.series[2]!;
  const kinds = ['magen', 'darm', 'blut'] as const;
  const items: TimelineItem[] = kinds.map((k) => ({
    id: k,
    title: SITES[k].name[v.lang],
    sub: `pH ${v.fmt.num(SITES[k].ph, 1)}`,
    sel: s.site === k,
    icon: (b) => drawSiteIcon(v, k, b),
  }));
  drawTimeline(v, L.top, items, accent);
  const site = SITES[s.site];
  const count = unchargedCount(site.ph);
  const frac = unchargedFraction(site.ph);
  card(v, L.a, accent);
  const y = cardTitle(v, L.a, T(v, `100 Teilchen ASS im ${s.site === 'blut' ? 'Blut' : s.site === 'magen' ? 'Magen' : 'Dünndarm'}`, `100 particles of ASA in the ${s.site === 'blut' ? 'blood' : s.site === 'magen' ? 'stomach' : 'small intestine'}`), accent, T(v, '100 Teilchen', '100 particles'));
  const pic: Rect = { x: L.a.x + 12, y: y + 2, w: L.a.w - 24, h: L.a.y + L.a.h - y - 34 };
  clipTo(v, pic, () => drawMembraneView(v, pic, { uncharged: count, total: 100, time: v.time }));
  label(v, T(v, 'Lösung', 'solution'), pic.x + 6, L.a.y + L.a.h - 18, { size: 12, color: v.th.muted });
  label(v, T(v, 'Membran', 'membrane'), pic.x + pic.w * 0.6 + 6, L.a.y + L.a.h - 18, { size: 12, color: v.th.muted, align: 'center' });
  label(v, T(v, 'dahinter', 'beyond'), pic.x + pic.w - 4, L.a.y + L.a.h - 18, { size: 12, color: v.th.muted, align: 'right' });
  drawUptakeSide(v, L.b, s, accent, count, frac);
}

function drawUptakeSide(v: View, r: Rect, s: WirkState, accent: string, count: number, frac: number): void {
  card(v, r, accent);
  let y = cardTitle(v, r, T(v, 'Was gelangt durch?', 'What passes through?'), accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 10;
  const g = v.g;
  // Legende
  drawSphere(g, x0 + 6, y + 9, 5.5, v.th.series[0]!, { dark: v.th.dark });
  y += paragraph(v, T(v, 'ungeladen: kommt durch die Membran', 'uncharged: passes the membrane'), x0 + 20, y + 1, w - 20, { size: 12.5, maxH: 34 }) + 4;
  drawSphere(g, x0 + 6, y + 9, 5.5, v.th.series[1]!, { dark: v.th.dark });
  drawSmallCharge(g, x0 + 6, y + 9, 5.5, -1, v.th);
  y += paragraph(v, T(v, 'geladen (−): bleibt draußen', 'charged (−): stays outside'), x0 + 20, y + 1, w - 20, { size: 12.5, maxH: 34 }) + 8;
  const name = SITES[s.site].name[v.lang];
  const head = s.hide
    ? T(v, `${name}: ? von 100 Teilchen sind ungeladen.`, `${name}: ? of 100 particles are uncharged.`)
    : T(v, `${name}: ${count} von 100 Teilchen sind ungeladen (${pctText(v, frac)} %).`, `${name}: ${count} of 100 particles are uncharged (${pctText(v, frac)} %).`);
  y += paragraph(v, head, x0, y, w, { size: 14, weight: 700, maxH: 54 }) + 6;
  const why = s.site === 'magen'
    ? T(v, 'Im sauren Magen behalten die Säureteilchen ihr H⁺ und bleiben ungeladen.', 'In the acidic stomach the acid particles keep their H⁺ and stay uncharged.')
    : T(v, 'Bei diesem pH geben fast alle Säureteilchen ein H⁺ ab und werden geladen.', 'At this pH almost all acid particles lose an H⁺ and become charged.');
  if (!s.simple) {
    const f = v.fmt;
    const ph = SITES[s.site].ph;
    const lines = [
      T(v, 'Anteil ungeladen = 1 / (1 + 10^(pH − pKₛ))', 'uncharged share = 1 / (1 + 10^(pH − pKₛ))'),
      s.hide ? '= ?' : `= 1 / (1 + 10^(${f.num(ph, 1)} − ${f.num(PKS_ASS, 1)})) = ${(frac >= 0.1 ? f.fixed(frac, 3) : f.sig(frac, 2))}`,
    ];
    for (const ln of lines) {
      if (y + 18 > bottom) break;
      y += paragraph(v, ln, x0, y, w, { size: 12.5, weight: 600, maxH: 36 }) + 2;
    }
    y += 4;
  }
  if (bottom - y > 30) y += paragraph(v, why, x0, y, w, { size: 12.5, maxH: Math.min(bottom - y, 56) }) + 4;
  if (bottom - y > 40) noteBox(v, { x: x0, y: Math.min(y, bottom - 44), w, h: 0 }, T(v, 'Im Modell. In Wirklichkeit wird der größte Teil im Dünndarm aufgenommen: Er hat eine sehr große Oberfläche.', 'This is a model. In reality most is taken up in the small intestine: it has a very large surface.'), v.th.series[3]!, 11.5);
}

/* ------------------------------------------------------------------ */
/* Teil „Weg“                                                          */
/* ------------------------------------------------------------------ */

function drawPathView(v: View, r: Rect): void {
  const pad = 10;
  const c: Rect = { x: pad, y: pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const accent = v.th.series[5]!;
  card(v, c, accent);
  let y = cardTitle(v, c, T(v, 'Vom Wirkstoff zum Medikament', 'From active substance to medicine'), accent);
  const f = v.fmt;
  const narrow = c.w < 460;
  const x0 = c.x + 14;
  const w = c.w - 28;
  const bottom = c.y + c.h - 12;
  const footer = T(
    v,
    `Aus etwa ${f.num(CANDIDATES_PER_DRUG[0], 0)} bis ${f.num(CANDIDATES_PER_DRUG[1], 0)} untersuchten Stoffen wird im Mittel ein Medikament. Der Weg dauert etwa ${TOTAL_YEARS[0]} bis ${TOTAL_YEARS[1]} Jahre.`,
    `About ${f.num(CANDIDATES_PER_DRUG[0], 0)} to ${f.num(CANDIDATES_PER_DRUG[1], 0)} substances studied give one medicine on average. The path takes about ${TOTAL_YEARS[0]} to ${TOTAL_YEARS[1]} years.`,
  );
  const footLines = wrap(v, footer, w - 20, 13, 600).length;
  const footH = footLines * 17 + 14;
  const rows = STAGES.length;
  const rowH = Math.max(narrow ? 46 : 33, Math.min(58, (bottom - y - footH - 10) / rows));
  const nameW = narrow ? w : Math.min(150, w * 0.26);
  const barX = x0 + (narrow ? 0 : nameW + 8);
  const barW = narrow ? w : Math.min(w * 0.3, 200);
  const textX = narrow ? x0 : barX + barW + 12;
  const textW = narrow ? w : x0 + w - textX;
  const mids = STAGES.map((st) => (st.years[0] + st.years[1]) / 2);
  const total = mids.reduce((a, b) => a + b, 0);
  let acc = 0;
  STAGES.forEach((st, i) => {
    const ry = y + i * rowH;
    const mid = mids[i]!;
    const isPhase = st.id.startsWith('phase') && st.id !== 'phase4';
    label(v, `${i + 1}`, x0 + 8, ry + 12, { size: 12.5, weight: 800, color: accent, align: 'center' });
    label(v, st.name[v.lang], x0 + 20, ry + 12, { size: 13.5, weight: 700 });
    const years = st.years[1] === 0 ? T(v, 'danach', 'afterwards') : st.years[0] === st.years[1] ? `${st.years[0]}` : `${st.years[0]}–${st.years[1]}`;
    const yearsLabel = st.years[1] === 0 ? years : T(v, `${years} Jahre`, `${years} years`);
    if (narrow) {
      label(v, yearsLabel, x0 + w, ry + 12, { size: 12, color: v.th.muted, align: 'right' });
      paragraph(v, st.text[v.lang], x0 + 20, ry + 20, w - 20, { size: 12, color: v.th.muted, maxH: rowH - 22 });
    } else {
      // Balken: Lage und Länge in der Gesamtdauer (Mittelwerte)
      const bx = barX + (acc / total) * barW;
      const bw = Math.max(st.years[1] === 0 ? 4 : 6, (mid / total) * barW);
      fillBar(v, bx, ry + 5, bw, 13, isPhase ? v.th.series[3]! : accent);
      label(v, yearsLabel, barX, ry + 30, { size: 11.5, color: v.th.muted });
      paragraph(v, st.text[v.lang], textX, ry + 3, textW, { size: 12.5, maxH: rowH - 4 });
    }
    acc += mid;
  });
  y += rows * rowH + 8;
  noteBox(v, { x: x0, y: Math.min(y, bottom - footH), w, h: 0 }, footer, accent, 13);
}

/** Balken in der Zeitleiste der Medikamentenentwicklung */
function fillBar(v: View, x: number, y: number, w: number, h: number, color: string): void {
  v.g.save();
  roundRect(v.g, x, y, w, h, 4);
  v.g.fillStyle = withAlpha(color, v.th.dark ? 0.8 : 0.75);
  v.g.fill();
  v.g.restore();
}
