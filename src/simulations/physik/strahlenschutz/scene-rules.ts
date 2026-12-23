/** Ansicht „Die Regeln“: die fünf A-Regeln an einer Punktquelle und Bestrahlung gegen Verunreinigung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, card, chips, columns, line, mainColor, nice, doseText, rateText, say, table, text, title, warnColor, badColor, okColor, type Message, type View } from './common';
import { BACKGROUND, ruleDose, type RuleFactors } from './model';
import { drawTile, photoGrid, type ImageKey } from './tiles';

export type Topic = 'regeln' | 'probe';

export interface RuleState {
  topic: Topic;
  h0: number;
  r: number;
  t: number;
  layers: number;
  activity: number;
  /** Radioaktiver Stoff aufgenommen (eingeatmet, verschluckt). */
  intake: boolean;
  /** Quelle noch da (Thema Bestrahlung). */
  source: boolean;
  /** Verunreinigung abgewaschen. */
  washed: boolean;
}

export const factors = (s: RuleState): RuleFactors => ruleDose(s);

/** Zählraten am Apfel (Lernmodell): bestrahlt bzw. verunreinigt, in Impulsen je Sekunde. */
export function sampleRates(s: Pick<RuleState, 'source' | 'washed'>): { irradiated: number; contaminated: number } {
  return {
    irradiated: (s.source ? 85 : 0) + BACKGROUND,
    contaminated: (s.washed ? 0 : 14) + (s.source ? 85 : 0) + BACKGROUND,
  };
}

export function ruleMessage(v: Pick<View, 'lang' | 'fmt'>, s: RuleState): Message {
  if (s.topic === 'probe') {
    if (s.source)
      return { tone: 'info', text: say(v, 'Solange die Quelle da ist, misst das Zählrohr auch ihre Strahlung. Nimm sie weg und vergleiche.', 'While the source is there, the counter also measures its radiation. Remove it and compare.') };
    return {
      tone: 'ok',
      text: say(
        v,
        `Ohne Quelle zeigt der bestrahlte Apfel nur die Nullrate: Bestrahlung macht nicht radioaktiv. ${s.washed ? 'Nach dem Abwaschen ist auch die Verunreinigung weg.' : 'Der verunreinigte Apfel strahlt weiter, weil radioaktiver Staub darauf liegt.'}`,
        `Without the source the irradiated apple only shows the background: irradiation does not make things radioactive. ${s.washed ? 'After washing, the contamination is gone too.' : 'The contaminated apple keeps radiating because radioactive dust sits on it.'}`,
      ),
    };
  }
  if (s.intake)
    return { tone: 'no', text: say(v, 'Aufgenommener radioaktiver Stoff strahlt von innen: Abstand und Abschirmung helfen nicht mehr. Deshalb gilt: nicht essen, nicht einatmen.', 'Radioactive material taken into the body radiates from inside: distance and shielding no longer help. So: do not eat it, do not inhale it.') };
  const f = factors(s);
  return {
    tone: 'info',
    text: say(
      v,
      `Am Ort: ${rateText(v, f.rate)}. In ${v.fmt.num(s.t, 2)} h kommen ${doseText(v, f.dose)} zusammen.`,
      `At the spot: ${rateText(v, f.rate)}. In ${v.fmt.num(s.t, 2)} h this adds up to ${doseText(v, f.dose)}.`,
    ),
  };
}

/** Quelle, Abschirmplatten und Messgerät auf einem Maßstab von 0 bis 5 m. */
function scale(v: View, rr: Rect, s: RuleState): void {
  const g = v.g;
  const cy = rr.y + rr.h * 0.42;
  const x0 = rr.x + 26;
  const x1 = rr.x + rr.w - 30;
  const at = (m: number) => x0 + ((x1 - x0) * m) / 5;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x0, cy + 34);
  g.lineTo(x1, cy + 34);
  for (let m = 0; m <= 5; m++) {
    g.moveTo(at(m), cy + 30);
    g.lineTo(at(m), cy + 38);
  }
  g.stroke();
  g.restore();
  for (let m = 0; m <= 5; m++) text(v, `${m} m`, at(m), cy + 52, { align: 'center', color: v.th.muted, size: 12 });
  // Strahlen (mit Abstand dünner)
  g.save();
  g.strokeStyle = withAlpha(warnColor(v), 0.65);
  g.lineWidth = 1.5;
  const dx = at(s.r);
  for (let i = -2; i <= 2; i++) {
    g.beginPath();
    g.moveTo(x0, cy);
    g.lineTo(dx, cy + i * 12);
    g.stroke();
  }
  g.restore();
  // Quelle: kleiner Bleibehälter mit Präparat
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.75);
  g.fillRect(x0 - 10, cy - 14, 14, 28);
  g.fillStyle = warnColor(v);
  g.beginPath();
  g.arc(x0 + 3, cy, 4.5, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // Abschirmplatten
  const n = Math.round(s.layers);
  for (let i = 0; i < n; i++) {
    g.save();
    g.fillStyle = withAlpha(mainColor(v), 0.75);
    g.fillRect(x0 + 16 + i * 7, cy - 28, 5, 56);
    g.restore();
  }
  // Messgerät
  g.save();
  g.fillStyle = v.th.bg;
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.fillRect(dx - 11, cy - 24, 22, 48);
  g.strokeRect(dx - 11, cy - 24, 22, 48);
  g.fillStyle = withAlpha(okColor(v), 0.8);
  g.fillRect(dx - 7, cy - 18, 14, 12);
  g.restore();
}

function ruleRows(v: View, s: RuleState): string[][] {
  const f = factors(s);
  const off = say(v, 'wirkt nicht', 'no effect');
  return [
    [say(v, 'Abstand', 'Distance'), `${v.fmt.num(s.r, 1)} m`, s.intake ? off : `× ${nice(v, f.distance)}`],
    [say(v, 'Abschirmung', 'Shielding'), `${s.layers} × d½`, s.intake ? off : `× ${nice(v, f.shield)}`],
    [say(v, 'Aktivität', 'Activity'), `${v.fmt.num(s.activity, 0)} %`, `× ${nice(v, f.activity)}`],
    [say(v, 'Aufenthaltsdauer', 'Time spent'), `${v.fmt.num(s.t, 2)} h`, s.intake ? say(v, 'bleibt drin', 'stays inside') : `× ${v.fmt.num(f.time, 2)} h`],
    [say(v, 'Aufnahme', 'Intake'), s.intake ? say(v, 'ja', 'yes') : say(v, 'keine', 'none'), s.intake ? say(v, 'von innen', 'from inside') : '✓'],
  ];
}

function drawRuleTopic(v: View, r: Rect, s: RuleState, y: number): void {
  const col = columns(v, r, y, 0.52);
  const L = col.left;
  const picH = col.wide ? Math.min(150, L.h * 0.34) : 112;
  card(v, { x: L.x, y: L.y, w: L.w, h: picH });
  scale(v, { x: L.x, y: L.y, w: L.w, h: picH }, s);
  let yl = L.y + picH + 8;
  const rows = ruleRows(v, s);
  const tx = col.wide ? col.right : { ...L, y: yl };
  const rowH = col.wide ? 24 : 21;
  const th = table(v, tx.x, tx.y, tx.w, [say(v, 'Regel', 'Rule'), say(v, 'Einstellung', 'Setting'), say(v, 'Faktor', 'Factor')], rows, { widths: [1.25, 1, 1], rowH });
  let yt = tx.y + th + 8;
  const f = factors(s);
  const base = `${say(v, 'Dosisleistung in 1 m', 'Dose rate at 1 m')}: ${rateText(v, s.h0)}`;
  const calc = s.intake
    ? say(v, 'Dosis: mit diesem Modell nicht berechenbar.', 'Dose: cannot be computed with this model.')
    : `${rateText(v, f.rate)} × ${v.fmt.num(s.t, 2)} h ≈ ${doseText(v, f.dose)}`;
  line(v, base, tx.x, yt + 13, tx.w, { size: 13, color: v.th.muted });
  line(v, calc, tx.x, yt + 34, tx.w, { size: 15, weight: 700 });
  yt += 44;
  const msg = ruleMessage(v, s);
  yt += banner(v, tx.x, yt, tx.w, msg) + 8;
  const bottom = r.y + r.h - 6;
  const list: { key: ImageKey; caption: string }[] = [
    { key: 'behaelter', caption: say(v, 'Quelle im Bleibehälter', 'Source in a lead container') },
    { key: 'stoppuhr', caption: say(v, 'Zeit kurz halten', 'Keep the time short') },
    { key: 'lineal', caption: say(v, 'Abstand zählt', 'Distance counts') },
    { key: 'handschuhe', caption: say(v, 'nicht anfassen', 'do not touch') },
    { key: 'zaehlgeraet', caption: say(v, 'Messen statt raten', 'measure, do not guess') },
    { key: 'zeichen', caption: say(v, 'Warnzeichen beachten', 'heed warning signs') },
  ];
  if (col.wide) {
    yl = L.y + picH + 8;
    photoGrid(v, L.x, yl, L.w, bottom, list.slice(0, 3), 190);
    if (bottom - yt > 90) photoGrid(v, tx.x, yt, tx.w, bottom, list.slice(3), 170);
  } else photoGrid(v, L.x, yt, L.w, bottom, list, 140);
}

function drawProbeTopic(v: View, r: Rect, s: RuleState, y: number): void {
  const w = r.w - 16;
  const x = r.x + 8;
  const controls = [
    { id: 'src-1', label: say(v, 'Quelle da', 'Source there'), active: s.source },
    { id: 'src-0', label: say(v, 'Quelle weg', 'Source removed'), active: !s.source },
    { id: 'wash', label: s.washed ? say(v, 'Abgewaschen ✓', 'Washed ✓') : say(v, 'Apfel abwaschen', 'Wash the apple'), active: s.washed },
  ];
  y += chips(v, x, y, w, controls, 3) + 10;
  const rates = sampleRates(s);
  const half = (w - 10) / 2;
  const bottom = r.y + r.h - 6;
  const msg = ruleMessage(v, s);
  const mh = bannerHeight(v, msg, w);
  const cardH = Math.min(v.compact ? 250 : 330, bottom - y - mh - (v.compact ? 130 : 40));
  const items = [
    { name: say(v, 'bestrahlt', 'irradiated'), rate: rates.irradiated, dust: false },
    { name: say(v, 'verunreinigt', 'contaminated'), rate: rates.contaminated, dust: !s.washed },
  ];
  items.forEach((it, i) => {
    const cx = x + i * (half + 10);
    const c = { x: cx, y, w: half, h: cardH };
    card(v, c, i ? badColor(v) : okColor(v));
    text(v, it.name, cx + half / 2, y + 20, { align: 'center', size: 15, weight: 700 });
    const pic: Rect = { x: cx + 10, y: y + 30, w: half - 20, h: cardH - 74 };
    drawTile(v, pic, 'apfel');
    if (it.dust) {
      const g = v.g;
      g.save();
      g.fillStyle = warnColor(v);
      g.strokeStyle = v.th.text;
      for (const [a, b] of [[0.4, 0.45], [0.55, 0.35], [0.62, 0.55], [0.45, 0.66], [0.57, 0.72], [0.36, 0.58]] as const) {
        g.beginPath();
        g.arc(pic.x + pic.w * a, pic.y + pic.h * b, 3.5, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
      g.restore();
    }
    text(v, say(v, 'Zählrate', 'Count rate'), cx + half / 2, y + cardH - 28, { align: 'center', size: 12, color: v.th.muted });
    text(v, `${v.fmt.num(it.rate, 1)} /s`, cx + half / 2, y + cardH - 10, { align: 'center', size: 17, weight: 700 });
  });
  y += cardH + 8;
  y += banner(v, x, y, w, msg) + 8;
  photoGrid(v, x, y, w, bottom, [
    { key: 'zaehlgeraet', caption: say(v, 'misst die Strahlung', 'measures radiation') },
    { key: 'wasser', caption: say(v, 'Staub abspülen', 'rinse off dust') },
    { key: 'handschuhe', caption: say(v, 'Schutzhandschuhe', 'protective gloves') },
  ], 150);
}

export function drawRules(v: View, r: Rect, s: RuleState): void {
  title(v, s.topic === 'regeln' ? say(v, 'Die fünf A-Regeln', 'The five rules of protection') : say(v, 'Bestrahlt oder verunreinigt?', 'Irradiated or contaminated?'), r.w);
  let y = r.y + 30;
  y += chips(v, r.x + 8, y, r.w - 16, [
    { id: 'th-regeln', label: say(v, 'A-Regeln', 'Rules'), active: s.topic === 'regeln' },
    { id: 'th-probe', label: say(v, 'Bestrahlt oder verunreinigt?', 'Irradiated or contaminated?'), active: s.topic === 'probe' },
  ], 2) + 8;
  if (s.topic === 'regeln') drawRuleTopic(v, r, s, y);
  else drawProbeTopic(v, r, s, y);
}
