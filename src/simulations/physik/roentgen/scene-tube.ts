/** Ansicht „Röntgenröhre“: Heizung, Elektronen, Anode, Energie- und Leistungsbilanz. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { arrow, card, chips, dot, mainColor, say, table, text, title, warnColor, badColor, type Message, type Tv, type View } from './common';
import { page, tail, type Shot } from './layout';
import { betaClassic, betaRel, lambdaMin, powerBalance, type Anode } from './model';
import type { ImageKey } from './tiles';

export interface TubeState {
  anode: Anode;
  /** Beschleunigungsspannung in kV. */
  U: number;
  /** Anodenstrom in mA. */
  I: number;
  heating: string;
  hidden: boolean;
}

export const anodeName = (t: Pick<Tv, 'lang'>, a: Anode): string => ({ cu: say(t, 'Kupfer', 'copper'), mo: say(t, 'Molybdän', 'molybdenum'), ag: say(t, 'Silber', 'silver'), w: say(t, 'Wolfram', 'tungsten') })[a.id];

export const ANODE_PHOTO: Record<Anode['id'], ImageKey> = { cu: 'kupfer', mo: 'molybdaen', ag: 'silber', w: 'wolfram' };

/** Elektronen je Sekunde als „6,2·10¹⁶“. */
export function power10(t: Pick<Tv, 'fmt'>, x: number): string {
  if (!(x > 0)) return '0';
  let e = Math.floor(Math.log10(x));
  let m = Math.round((x / 10 ** e) * 10) / 10;
  if (m >= 10) {
    m /= 10;
    e += 1;
  }
  const sup = String(e).split('').map((c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]!)).join('');
  return `${t.fmt.num(m, 1)}·10${sup}`;
}

/** Tabellenzeilen: jede Zahl einzeln gerundet, Summe der Leistungen geht auf. */
export function tubeRows(t: Pick<Tv, 'lang' | 'fmt'>, s: TubeState): string[][] {
  const b = powerBalance(s.U, s.I, s.anode.Z);
  const hide = (x: string): string => (s.hidden ? '?' : x);
  return [
    [say(t, 'Energie je Elektron e·U', 'Energy per electron e·U'), hide(`${t.fmt.num(s.U, 0)} keV`)],
    [say(t, 'Tempo beim Aufprall', 'Speed on impact'), hide(`${t.fmt.fixed(betaRel(s.U), 3)} c`)],
    [say(t, 'klassisch gerechnet', 'classical result'), hide(`${t.fmt.fixed(betaClassic(s.U), 3)} c`)],
    [say(t, 'Elektronen je Sekunde', 'Electrons per second'), power10(t, b.electrons)],
    [say(t, 'Leistung P = U·I', 'Power P = U·I'), `${t.fmt.num(b.input, 0)} W`],
    [say(t, 'Röntgenstrahlung ≈', 'X-radiation ≈'), hide(`${t.fmt.fixed(b.xray, 1)} W`)],
    [say(t, 'Wärme in der Anode ≈', 'Heat in the anode ≈'), hide(`${t.fmt.fixed(b.heat, 1)} W`)],
  ];
}

export function tubeMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: TubeState): Message {
  if (s.I === 0) return { tone: 'info', text: say(t, 'Ohne Heizung treten keine Elektronen aus der Kathode aus: kein Strom, keine Strahlung.', 'Without heating no electrons leave the cathode: no current, no radiation.') };
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus: Wie viel der Leistung wird zu Röntgenstrahlung?', 'Predict: how much of the power becomes X-radiation?') };
  const b = powerBalance(s.U, s.I, s.anode.Z);
  return {
    tone: 'no',
    text: say(
      t,
      `Nur rund ${t.fmt.num(b.eta * 100, 2)} % werden Röntgenstrahlung, fast alles wird Wärme. Die Heizung ändert die Zahl der Elektronen, die Spannung ihre Energie.`,
      `Only about ${t.fmt.num(b.eta * 100, 2)} % become X-radiation, almost all turns into heat. Heating changes the number of electrons, voltage their energy.`,
    ),
  };
}

const DOTS = Array.from({ length: 24 }, (_, i) => {
  const r = seededRandom(i * 17 + 3);
  return { phase: (i + r() * 0.7) / 24, y: r() - 0.5 };
});

/** Zeichnung der Röhre; `phase` bewegt Elektronen und Wellen. */
function tube(v: View, rr: Rect, s: TubeState, phase: number): void {
  const g = v.g;
  const cy = rr.y + rr.h * 0.42;
  const hh = Math.min(rr.h * 0.24, 44);
  const x0 = rr.x + 12;
  const x1 = rr.x + rr.w - 12;
  const kx = x0 + 28;
  const ax = x1 - 34;
  g.save();
  roundRect(g, x0, cy - hh, x1 - x0, hh * 2, hh);
  g.fillStyle = withAlpha(mainColor(v), 0.07);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.7);
  g.lineWidth = 1.6;
  g.stroke();
  // Glühwendel: je stärker die Heizung, desto kräftiger der Schein
  if (s.I > 0) {
    g.fillStyle = withAlpha(warnColor(v), 0.12 + s.I / 80);
    g.beginPath();
    g.arc(kx, cy, 16, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = s.I > 0 ? warnColor(v) : v.th.muted;
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i <= 10; i++) {
    const y = cy - 14 + i * 2.8;
    const x = kx + (i % 2 ? 4 : -4);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.stroke();
  // Anode mit schräger Fläche
  g.fillStyle = withAlpha(badColor(v), 0.15 + Math.min(0.6, (s.U * s.I) / 2500));
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(ax - 10, cy - 20);
  g.lineTo(ax + 20, cy - 20);
  g.lineTo(ax + 20, cy + 20);
  g.lineTo(ax + 6, cy + 20);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
  // Elektronen: Anzahl ~ Strom, Tempo ~ β
  const count = Math.round((s.I / 20) * DOTS.length);
  const speed = 0.4 + betaRel(s.U) * 2;
  for (const q of DOTS.slice(0, count)) {
    const u = ((q.phase + phase * speed) % 1) ** 1.4;
    dot(v, kx + 6 + u * (ax - kx - 14), cy + q.y * 26, 2.4, mainColor(v));
  }
  // Röntgenstrahlung tritt nach unten aus
  if (s.I > 0) {
    const n = Math.max(2, Math.min(5, Math.round(s.I / 4)));
    const wl = Math.max(7, Math.min(22, lambdaMin(s.U) / 3));
    g.save();
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 1.8;
    for (let k = 0; k < n; k++) {
      const off = (phase * 3 + k / n) % 1;
      const sx = ax - 4;
      const sy = cy + 10;
      const dx = -0.55 + k * 0.22;
      const len = (rr.y + rr.h - 36 - sy) * Math.max(0.2, off);
      g.beginPath();
      for (let i = 0; i <= 20; i++) {
        const t = Math.max(0, len - 26 + (i / 20) * 26);
        const w = 3 * Math.sin((t / wl) * 2 * Math.PI);
        const x = sx + dx * t + w;
        const y = sy + t;
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.stroke();
    }
    g.restore();
  }
  text(v, say(v, 'Kathode (−)', 'cathode (−)'), x0, rr.y + 16, { color: v.th.muted });
  text(v, `${say(v, 'Anode', 'anode')} ${s.anode.symbol} (+)`, x1, rr.y + 16, { color: v.th.muted, align: 'right' });
  // Spannungsquelle unten links
  const by = rr.y + rr.h - 12;
  text(v, `U = ${v.fmt.num(s.U, 0)} kV`, x0, by, { weight: 700 });
  text(v, `I = ${v.fmt.num(s.I, 0)} mA`, x0, by - 17, { weight: 700 });
  text(v, say(v, 'Röntgenstrahlung', 'X-rays'), x1, by, { align: 'right', color: v.th.series[1]! });
  if (s.I <= 0) return;
  // Schmal ist über der Röhre kein Platz: Die Richtung steht dann unter der Röhre.
  if (v.compact) text(v, say(v, 'Elektronen →', 'electrons →'), (kx + ax) / 2 - 8, by - 17, { align: 'center', color: mainColor(v) });
  else {
    arrow(v, kx + 20, cy - hh - 8, ax - 20, cy - hh - 8, mainColor(v), 1.6);
    text(v, say(v, 'Elektronen', 'electrons'), (kx + ax) / 2, cy - hh - 14, { align: 'center', color: mainColor(v) });
  }
}

export function tubeShots(v: Pick<View, 'lang'>, s: TubeState): Shot[] {
  const list: Shot[] = [
    { key: 'geraet', caption: say(v, 'Röntgengerät in der Praxis', 'X-ray machine in a clinic') },
    { key: ANODE_PHOTO[s.anode.id], caption: say(v, `Anodenmaterial ${anodeName(v, s.anode)}`, `anode metal ${anodeName(v, s.anode)}`) },
    { key: 'gluehlampe', caption: say(v, 'Glühdraht wie in der Kathode', 'glowing wire as in the cathode') },
    { key: 'roehre', caption: say(v, 'Röntgenröhre aus Glas', 'glass X-ray tube') },
    { key: 'drehanode', caption: say(v, 'Drehanode verteilt die Wärme', 'rotating anode spreads the heat') },
    { key: 'kupferdraht', caption: say(v, 'Kupfer leitet Wärme gut ab', 'copper carries heat away') },
  ];
  return list;
}

export function drawTube(v: View, r: Rect, s: TubeState, phase: number): void {
  title(v, say(v, 'Röntgenröhre', 'X-ray tube'), r.w);
  let y = r.y + 30;
  y += chips(
    v,
    r.x + 8,
    y,
    r.w - 16,
    (['cu', 'mo', 'ag', 'w'] as const).map((id) => ({ id: `an-${id}`, label: ({ cu: 'Cu', mo: 'Mo', ag: 'Ag', w: 'W' })[id], aria: `${say(v, 'Anode', 'anode')} ${id}`, active: s.anode.id === id })),
    4,
    30,
  ) + 8;
  const p = page(v, r, y);
  const picH = p.wide ? Math.min(260, (p.bottom - y) * 0.46) : Math.min(170, (p.limit - y) * 0.4);
  card(v, { x: p.left.x, y, w: p.left.w, h: picH });
  tube(v, { x: p.left.x, y, w: p.left.w, h: picH }, s, phase);
  const rows = tubeRows(v, s);
  if (p.wide) {
    table(v, p.left.x, y + picH + 8, p.left.w, [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')], rows, { widths: [1.25, 1], rowH: Math.min(26, (p.bottom - y - picH - 8) / 8) });
    powerBar(v, { x: p.right.x, y, w: p.right.w, h: 70 }, s);
    tail(v, p, y + 78, tubeMessage(v, s), tubeShots(v, s));
  } else {
    let yy = y + picH + 8;
    const short = rows.filter((_, i) => i !== 2 && i !== 3);
    yy += table(v, p.left.x, yy, p.left.w, [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')], short, { widths: [1.35, 1], rowH: 19 }) + 8;
    tail(v, p, yy, tubeMessage(v, s), tubeShots(v, s));
  }
}

/** Balken: Anteil Röntgenstrahlung an der Leistung (maßstäblich, deshalb sehr schmal). */
function powerBar(v: View, r: Rect, s: TubeState): void {
  card(v, r);
  const b = powerBalance(s.U, s.I, s.anode.Z);
  text(v, say(v, 'Aufteilung der Leistung', 'Where the power goes'), r.x + 10, r.y + 18, { weight: 700 });
  const bx = r.x + 10;
  const bw = r.w - 20;
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(badColor(v), 0.35);
  g.fillRect(bx, r.y + 28, s.I && !s.hidden ? bw : 0, 14); // verdeckt: leerer Balken, sonst verrät er die Antwort
  g.fillStyle = mainColor(v);
  if (!s.hidden && s.I) g.fillRect(bx, r.y + 28, Math.max(1.5, bw * b.eta), 14);
  g.strokeStyle = v.th.text;
  g.strokeRect(bx, r.y + 28, bw, 14);
  g.restore();
  text(v, say(v, 'blau: Strahlung', 'blue: radiation'), bx, r.y + 60, { color: mainColor(v) });
  text(v, say(v, 'rot: Wärme', 'red: heat'), bx + bw, r.y + 60, { color: badColor(v), align: 'right' });
}
