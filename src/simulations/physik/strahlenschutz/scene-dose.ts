/** Ansicht „Dosisgrößen“: Energiedosis, Äquivalentdosis und effektive Dosis als Rechenkette. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, banner, box, chips, columns, line, mainColor, nice, okColor, say, table, text, title, warnColor, type Message, type View } from './common';
import { doseChain, heating, ORGANS, W_R, W_T, type DoseChain, type Organ, type Radiation } from './model';
import { photoGrid } from './tiles';

export interface DoseState {
  /** Energiedosis in mGy. */
  d: number;
  /** Bestrahlte Masse in kg. */
  mass: number;
  radiation: Radiation;
  organ: Organ;
  hidden: boolean;
}

export const chain = (s: DoseState): DoseChain => doseChain(s.d, s.mass, s.radiation, s.organ);

export const radiationName = (v: Pick<View, 'lang'>, r: Radiation): string =>
  ({ gamma: say(v, 'Gamma, Röntgen', 'gamma, X-ray'), beta: say(v, 'Beta', 'beta'), proton: say(v, 'Protonen', 'protons'), alpha: say(v, 'Alpha', 'alpha') })[r];

const ORGAN_NAMES: Record<Organ, [string, string]> = {
  body: ['ganzer Körper', 'whole body'],
  marrow: ['rotes Knochenmark', 'red bone marrow'],
  colon: ['Dickdarm', 'colon'],
  lung: ['Lunge', 'lungs'],
  stomach: ['Magen', 'stomach'],
  breast: ['Brust', 'breast'],
  remainder: ['übrige Gewebe (zusammen)', 'remaining tissues (together)'],
  gonads: ['Keimdrüsen', 'gonads'],
  bladder: ['Blase', 'bladder'],
  oesophagus: ['Speiseröhre', 'oesophagus'],
  liver: ['Leber', 'liver'],
  thyroid: ['Schilddrüse', 'thyroid'],
  bone: ['Knochenoberfläche', 'bone surface'],
  brain: ['Gehirn', 'brain'],
  salivary: ['Speicheldrüsen', 'salivary glands'],
  skin: ['Haut', 'skin'],
};
export const organName = (v: Pick<View, 'lang'>, o: Organ): string => say(v, ...ORGAN_NAMES[o]);

/** Organe nach Wichtungsfaktor gruppiert (für die Tabelle). */
export const WT_GROUPS: readonly { w: number; organs: readonly Organ[] }[] = [0.12, 0.08, 0.04, 0.01].map((w) => ({
  w,
  organs: ORGANS.filter((o) => o !== 'body' && W_T[o] === w),
}));

export function doseMessage(v: Pick<View, 'lang' | 'fmt'>, s: DoseState): Message {
  if (s.hidden) return { tone: 'info', text: say(v, 'Rechne zuerst selbst: D, dann mal w_R, dann mal w_T.', 'Calculate first: D, then times w_R, then times w_T.') };
  const c = chain(s);
  if (s.radiation === 'alpha')
    return { tone: 'info', text: say(v, 'Bei gleicher Energiedosis zählt Alpha 20-fach: Die Ionen liegen dicht beieinander und schädigen Zellen stärker.', 'For the same absorbed dose alpha counts 20 times: its ions lie close together and damage cells more strongly.') };
  if (s.organ !== 'body')
    return { tone: 'info', text: say(v, `Nur ein Gewebe bestrahlt: Sein Beitrag zur effektiven Dosis ist ${nice(v, c.wT * 100)} % der Organdosis.`, `Only one tissue is irradiated: its share of the effective dose is ${nice(v, c.wT * 100)} % of the organ dose.`) };
  return { tone: 'info', text: say(v, `Schon ${nice(v, c.absorbed)} mGy sind wenig Energie: Wasser würde sich nur um ${nice(v, heating(c.absorbed / 1000) * 1e6)} µK erwärmen.`, `${nice(v, c.absorbed)} mGy is very little energy: water would warm up by only ${nice(v, heating(c.absorbed / 1000) * 1e6)} µK.`) };
}

interface Step {
  head: string;
  value: string;
  calc: string;
  color: string;
}

export function steps(v: Pick<View, 'lang' | 'fmt' | 'th'>, s: DoseState): Step[] {
  const c = chain(s);
  const q = (x: string) => (s.hidden ? '?' : x);
  return [
    { head: say(v, 'Energie E = D·m', 'Energy E = D·m'), value: q(`${nice(v, c.energy)} mJ`), calc: `${nice(v, c.absorbed)} mGy · ${nice(v, s.mass)} kg`, color: warnColor(v as View) },
    { head: say(v, 'Energiedosis D', 'Absorbed dose D'), value: `${nice(v, c.absorbed)} mGy`, calc: say(v, 'Energie je Kilogramm', 'energy per kilogram'), color: mainColor(v as View) },
    { head: say(v, 'Organdosis H = w_R·D', 'Organ dose H = w_R·D'), value: q(`${nice(v, c.equivalent)} mSv`), calc: `${c.wR} · ${nice(v, c.absorbed)} mGy`, color: altColor(v as View) },
    { head: say(v, 'Beitrag E_eff = w_T·H', 'Contribution E_eff = w_T·H'), value: q(`${nice(v, c.effective)} mSv`), calc: `${v.fmt.num(c.wT, 2)} · ${q(nice(v, c.equivalent))} mSv`, color: okColor(v as View) },
  ];
}

function drawChain(v: View, rr: Rect, s: DoseState): number {
  const list = steps(v, s);
  const h = 58;
  list.forEach((st, i) => {
    const y = rr.y + i * (h + 6);
    box(v, { x: rr.x, y, w: rr.w, h }, { fill: withAlpha(st.color, v.th.dark ? 0.2 : 0.1), stroke: st.color, width: 1.6 });
    line(v, st.head, rr.x + 10, y + 20, rr.w * 0.56 - 12, { size: 13, weight: 700 });
    line(v, st.calc, rr.x + 10, y + 43, rr.w * 0.56 - 12, { size: 12, color: v.th.muted });
    text(v, st.value, rr.x + rr.w - 10, y + 36, { align: 'right', size: 18, weight: 700 });
  });
  return list.length * (h + 6) - 6;
}

export function drawDose(v: View, r: Rect, s: DoseState): void {
  title(v, say(v, 'Drei Dosisgrößen', 'Three dose quantities'), r.w);
  const w = r.w - 16;
  let y = r.y + 30;
  y += chips(
    v,
    r.x + 8,
    y,
    w,
    (['gamma', 'beta', 'proton', 'alpha'] as const).map((k) => ({ id: `ra-${k}`, label: `${radiationName(v, k)} · w_R ${W_R[k]}`, active: s.radiation === k })),
    v.compact ? 2 : 4,
  ) + 8;
  const col = columns(v, r, y, 0.52);
  const bottom = r.y + r.h - 6;
  const yl = y + drawChain(v, { x: col.left.x, y, w: col.left.w, h: col.left.h }, s) + 8;
  const rows = WT_GROUPS.map((g) => [v.fmt.num(g.w, 2), g.organs.map((o) => organName(v, o)).join(', ')]);
  const tx = col.wide ? col.right.x : col.left.x;
  const tw = col.wide ? col.right.w : col.left.w;
  let yr = col.wide ? y : yl;
  line(v, `${say(v, 'Gewählt', 'Selected')}: ${organName(v, s.organ)}, w_T = ${v.fmt.num(chain(s).wT, 2)}`, tx, yr + 14, tw, { size: 13, weight: 700 });
  yr += 22;
  if (col.wide) {
    yr += wtTable(v, tx, yr, tw, s) + 8;
    yr += banner(v, tx, yr, tw, doseMessage(v, s)) + 8;
  } else {
    yr += table(v, tx, yr, tw, ['w_T', say(v, 'Zahl der Gewebe', 'number of tissues')], rows.map((row, i) => [row[0]!, `${WT_GROUPS[i]!.organs.length} × ${row[0]}`]), {
      widths: [1, 2],
      mark: WT_GROUPS.findIndex((g) => g.organs.includes(s.organ)),
      rowH: 19,
    }) + 8;
    yr += banner(v, tx, yr, tw, doseMessage(v, s)) + 8;
  }
  const list = [
    { key: 'roentgen' as const, caption: say(v, 'Röntgenstrahlung: w_R 1', 'X-rays: w_R 1') },
    { key: 'dosimeter' as const, caption: say(v, 'Dosimeter', 'dosimeter') },
    { key: 'radonmesser' as const, caption: say(v, 'Radon: Alphastrahler', 'radon: alpha emitter') },
  ];
  if (col.wide) {
    photoGrid(v, col.left.x, yl, col.left.w, bottom, list, 190);
    if (bottom - yr > 90)
      photoGrid(v, tx, yr, tw, bottom, [
        { key: 'wasser', caption: say(v, '4 Gy: kaum Wärme', '4 Gy: hardly any heat') },
        { key: 'zahn', caption: say(v, 'Zahnaufnahme', 'dental X-ray') },
        { key: 'zeichen', caption: say(v, 'Warnzeichen', 'warning sign') },
      ], 170);
  } else photoGrid(v, tx, yr, tw, bottom, list, 120);
}

/** Ausführliche Gewebetabelle für breite Bühnen. */
function wtTable(v: View, x: number, y: number, w: number, s: DoseState): number {
  let h = 0;
  for (const g of WT_GROUPS) {
    const names = g.organs.map((o) => organName(v, o)).join(', ');
    const words = names.split(' ');
    const lines: string[] = [];
    let cur = '';
    v.g.save();
    v.g.font = `500 13px ${v.th.font}`;
    for (const word of words) {
      const next = cur ? `${cur} ${word}` : word;
      if (cur && v.g.measureText(next).width > w - 70) {
        lines.push(cur);
        cur = word;
      } else cur = next;
    }
    v.g.restore();
    lines.push(cur);
    const rh = lines.length * 17 + 9;
    const on = g.organs.includes(s.organ);
    box(v, { x, y: y + h, w, h: rh }, on ? { fill: withAlpha(mainColor(v), v.th.dark ? 0.24 : 0.13), stroke: mainColor(v), width: 2 } : {});
    text(v, v.fmt.num(g.w, 2), x + 10, y + h + 18, { weight: 700 });
    lines.forEach((ln, k) => text(v, ln, x + 58, y + h + 18 + k * 17, { size: 13 }));
    h += rh + 4;
  }
  text(v, `${say(v, 'Summe aller w_T', 'Sum of all w_T')} = 1,00`.replace('1,00', v.fmt.fixed(1, 2)), x + 10, y + h + 14, { size: 12.5, color: v.th.muted });
  return h + 18;
}
