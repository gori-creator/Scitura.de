/** Ansicht „Irrtümer“: sechs Behauptungen, jede mit einem gerechneten Gegenbeispiel. */
import { type Rect } from '../../../sim-core';
import { banner, chips, line, paragraph, pct, table, title, type Chip, type Tv, type View } from './common';
import { ALICE, bobAfter, finalPair, finalState, fromAngle, probabilities, randomFor, repeatMeasure, sampleBits, coinProbability } from './model';
import { bitBox, probabilityBar, signedBars } from './parts';
import { photos, type Photo } from './tiles';

export const MYTHS = 6;
export const SHOT_SEED = 11;

export interface MythState {
  which: number;
  hidden: boolean;
}

/** |+⟩ = H|0⟩ */
export const PLUS = finalState(fromAngle(0), ['H']);

/** Zwölf einzelne Messungen an frisch vorbereiteten |+⟩. */
export const singleShots = (): number[] => Array.from(sampleBits(PLUS, SHOT_SEED, 12));

/** Acht Läufe mit drei Qubits nach je einem H: Ergebnis als Bitfolge. */
export function threeQubitRuns(): string[] {
  const rand = randomFor(SHOT_SEED + 2);
  return Array.from({ length: 8 }, () => Math.floor(rand() * 8).toString(2).padStart(3, '0'));
}

/** Wege zu Behauptung 6: Wahrscheinlichkeit für 0 mit und ohne Messung zwischen den beiden H. */
export function measureInBetween(): { without: number; with: number } {
  const without = probabilities(finalState(fromAngle(0), ['H', 'H']))[0];
  const mid = finalState(fromAngle(0), ['H']);
  const [p0, p1] = probabilities(mid);
  const after = (bit: 0 | 1) => probabilities(finalState(bit ? [0, 1] : [1, 0], ['H']))[0];
  return { without, with: p0 * after(0) + p1 * after(1) };
}

/** Beispiel aus Behauptung 6 nachgestellt: wiederholte Messung desselben Qubits. */
export const repeated = (): (0 | 1)[] => repeatMeasure(PLUS, SHOT_SEED, 4);

export function mythMessage(v: Tv, s: MythState): string {
  const claim = v.tr(`claim${s.which}`);
  return s.hidden ? claim : `${claim} ${v.tr('iWrong')} ${v.tr(`truth${s.which}`)}`;
}

export function mythChips(v: Tv, s: Pick<MythState, 'which'>): Chip[] {
  return Array.from({ length: MYTHS }, (_, i) => ({ id: `ir-${i + 1}`, label: v.tr(`short${i + 1}`), aria: v.tr(`claim${i + 1}`), active: s.which === i + 1 }));
}

const PHOTOS: Record<number, Photo[]> = {
  1: [{ key: 'muenze', caption: 'pCoin' }, { key: 'wuerfel', caption: 'pDie' }],
  2: [{ key: 'luft', caption: 'pAir' }, { key: 'wellen', caption: 'pWaves' }],
  3: [{ key: 'labyrinth', caption: 'pMaze' }, { key: 'server', caption: 'pRack' }],
  4: [{ key: 'brief', caption: 'pLetter' }, { key: 'schloss', caption: 'pLock' }],
  5: [{ key: 'laptop', caption: 'pLaptop' }, { key: 'kryostat', caption: 'pCryo' }],
  6: [{ key: 'thermometer', caption: 'pThermo' }, { key: 'filter', caption: 'pFilters' }],
};

function evidence(v: View, r: Rect, y: number, s: MythState): number {
  const bw = r.w - 16;
  const veil = s.hidden;
  const w = Math.min(bw, 540);
  if (s.which === 1) {
    y += paragraph(v, v.tr('iShots'), 10, y, bw - 4, { size: 13, weight: 700 }) + 4;
    const shots = singleShots();
    const size = Math.min(36, (w - 5 * 6) / 6);
    shots.forEach((b, i) => bitBox(v, { x: 8 + (i % 6) * (size + 6), y: y + Math.floor(i / 6) * (size + 6), w: size, h: size }, veil ? null : (b as 0 | 1)));
    y += 2 * (size + 6) + 2;
    const ones = shots.reduce((a, b) => a + b, 0);
    if (!veil) y += paragraph(v, v.tr('iZeros', { k: shots.length - ones, m: ones }), 10, y, bw - 4, { size: 13 }) + 4;
  } else if (s.which === 2) {
    const rows: [string, number][] = [
      [v.tr('iCoin'), coinProbability(0.5, ['H'])],
      [v.tr('iQubit'), probabilities(finalState(PLUS, ['H']))[1]],
    ];
    for (const [label, p1] of rows) {
      y += paragraph(v, label, 10, y, bw - 4, { size: 13, weight: 700 }) + 2;
      line(v, `${v.tr('iBefore')}:`, 10, y + 12, w, { size: 12, color: v.th.muted });
      y += 14;
      y += probabilityBar(v, 8, y, w, 0.5, 0.5, false) + 4;
      line(v, `${v.tr('iAfterH')}:`, 10, y + 12, w, { size: 12, color: v.th.muted });
      y += 14;
      y += probabilityBar(v, 8, y, w, 1 - p1, p1, veil) + 8;
    }
  } else if (s.which === 3) {
    y += paragraph(v, v.tr('iEight'), 10, y, bw - 4, { size: 13, weight: 700 }) + 2;
    const amps = Array.from({ length: 8 }, () => Math.SQRT1_2 / 2);
    signedBars(v, { x: 8, y, w, h: 130 }, amps, ['000', '001', '010', '011', '100', '101', '110', '111'], veil);
    y += 136;
    y += paragraph(v, v.tr('iRuns'), 10, y, bw - 4, { size: 13 }) + 2;
    if (!veil) {
      const runs = threeQubitRuns();
      runs.forEach((b, i) => line(v, b, 8 + ((i % 4) + 0.5) * (w / 4), y + 14 + Math.floor(i / 4) * 20, w / 4, { size: 14, weight: 700, align: 'center' }));
      y += 44;
    }
  } else if (s.which === 4) {
    const bell = finalPair(['H1', 'CN']);
    const rows = ALICE.map((a) => [v.tr(`act_${a}`), veil ? '?' : pct(v, bobAfter(bell, a))]);
    y += table(v, 8, y, w, ['Alice', v.tr('zAliceCol')], rows, { widths: [1.3, 1], rowH: 24 }) + 6;
  } else if (s.which === 5) {
    const rows = [
      [v.tr('iRowA'), v.tr('iFast'), v.tr('iSameRow')],
      [v.tr('iRowB'), v.tr('iFast'), v.tr('iSameRow')],
      [v.tr('iRowC'), v.tr('iAvg'), v.tr('iCheaper')],
      [v.tr('iRowD'), v.tr('iVery'), v.tr('iFar')],
    ];
    const head = [v.tr('iTaskA'), v.tr('iTaskB'), v.tr('iTaskC')];
    y += table(v, 8, y, w, head, veil ? rows.map(([a]) => [a!, '?', '?']) : rows, { widths: [1.5, 1.1, 1], rowH: 28 }) + 6;
  } else {
    const q = measureInBetween();
    for (const [label, p0, sub] of [
      [v.tr('iPath1'), q.without, 'iNoStep'],
      [v.tr('iPath2'), q.with, 'iWithStep'],
    ] as const) {
      y += paragraph(v, `${label} (${v.tr(sub)})`, 10, y, bw - 4, { size: 13, weight: 700 }) + 2;
      y += probabilityBar(v, 8, y, w, p0, 1 - p0, veil) + 12;
    }
  }
  return y;
}

export function drawMyths(v: View, r: Rect, s: MythState): void {
  title(v, v.tr('iTitle'), r.w);
  const bw = r.w - 16;
  const bottom = r.h - 8;
  let y = 32;
  y += chips(v, 8, y, bw, mythChips(v, s), v.compact ? 2 : 3, v.compact ? 34 : 36) + 10;
  y += banner(v, 8, y, bw, { text: `${v.tr('iClaim')} ${v.tr(`claim${s.which}`)}`, tone: 'no' }) + 8;
  y = evidence(v, r, y, s);
  if (!s.hidden) y += banner(v, 8, y, bw, { text: v.tr(`truth${s.which}`), tone: 'ok' }) + 8;
  photos(v, 8, y, bw, bottom, PHOTOS[s.which]!, 150);
}
