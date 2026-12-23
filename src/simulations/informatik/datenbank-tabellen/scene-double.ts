/** Ansicht „Doppelte Daten“: dieselbe Angabe mehrfach oder nur einmal gespeichert. */
import type { Rect } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { paragraph, text, type View } from './common';
import { drawTable, type Mark } from './grid';
import { arrow, badColor, footer, okColor, titleRow, valueRows, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface Story {
  /** Tabellennamen: alles zusammen und die zweite Tabelle. */
  names: readonly [Txt, Txt];
  /** Spalten: Nummer, Sache, Name aus der zweiten Tabelle, doppelte Angabe. */
  heads: readonly [Txt, Txt, Txt, Txt];
  /** Fremdschlüssel in der ersten Tabelle. */
  refHead: Txt;
  things: readonly Txt[];
  /** Zu welchem Eintrag der zweiten Tabelle gehört jede Zeile (ab 0)? */
  refs: readonly number[];
  owners: readonly { name: Txt; info: Txt }[];
  /** Der erste Eintrag ändert sich. */
  fresh: Txt;
  photos: readonly [ImageKey, ImageKey];
}
const same = (s: string): Txt => txt(s, s);
export const STORIES = {
  ausleihe: {
    names: [txt('Ausleihe', 'Loans'), txt('Personen', 'People')],
    heads: [txt('Nr', 'No'), txt('Buch', 'Book'), txt('Person', 'Person'), txt('Adresse', 'Address')],
    refHead: txt('Pers.-Nr', 'Person no'),
    things: [txt('Nachtzug', 'Night Train'), txt('Mondlicht', 'Moonlight'), txt('Sturmtage', 'Stormy Days'), txt('Eisvogel', 'Kingfisher'), txt('Inselwinter', 'Island Winter')],
    refs: [0, 1, 0, 2, 0],
    owners: [
      { name: same('Mia Koch'), info: txt('Am Bach 3', '3 Brook Rd') },
      { name: same('Ben Roth'), info: txt('Ringweg 8', '8 Ring Rd') },
      { name: same('Lea Yilmaz'), info: txt('Parkweg 5', '5 Park Rd') },
    ],
    fresh: txt('Waldweg 1', '1 Forest Rd'),
    photos: ['umzugswagen', 'bibliotheksbuch'],
  },
  ag: {
    names: [txt('Anmeldungen', 'Sign-ups'), txt('AGs', 'Clubs')],
    heads: [txt('Nr', 'No'), txt('Kind', 'Child'), txt('AG', 'Club'), txt('Raum', 'Room')],
    refHead: txt('AG-Nr', 'Club no'),
    things: ['Mia', 'Can', 'Lea', 'Ben', 'Ida'].map(same),
    refs: [0, 1, 0, 2, 0],
    owners: [
      { name: txt('Robotik', 'Robotics'), info: txt('Raum 12', 'room 12') },
      { name: txt('Theater', 'Drama'), info: txt('Aula', 'hall') },
      { name: txt('Schach', 'Chess'), info: txt('Raum 5', 'room 5') },
    ],
    fresh: txt('Raum 20', 'room 20'),
    photos: ['klemmbrett', 'namensschild'],
  },
} as const satisfies Record<string, Story>;
export type StoryId = keyof typeof STORIES;
export const STORY_IDS = Object.keys(STORIES) as StoryId[];

export interface DoubleView {
  id: StoryId;
  s: Story;
  two: boolean;
  /** Zeilen der ersten Tabelle, in denen die alte Angabe steht (ab 0). */
  spots: number[];
  /** Schon geänderte Stellen: Zeilen (eine Tabelle) oder [0] (zwei Tabellen). */
  changed: number[];
  /** So viele Stellen müssen geändert werden. */
  need: number;
  row: number;
  state: 'start' | 'conflict' | 'done';
}
export interface DoubleState extends DoubleView {
  hidden: boolean;
}
export function doubleView(id: string, how: string, code: string, row: number): DoubleView {
  const key = STORY_IDS.find((s) => s === id) ?? 'ausleihe';
  const s: Story = STORIES[key];
  const two = how === 'zwei';
  const spots = s.refs.flatMap((k, i) => (k === 0 ? [i] : []));
  const marks = [...new Set([...code].map((c) => Number(c) - 1))];
  const changed = two ? (marks.length && code ? [0] : []) : spots.filter((i) => marks.includes(i));
  const need = two ? 1 : spots.length;
  return { id: key, s, two, spots, changed, need, row: Math.min(s.refs.length, Math.max(1, row)) - 1, state: !changed.length ? 'start' : changed.length < need ? 'conflict' : 'done' };
}
/** Neue Liste geänderter Stellen nach dem Antippen; `null`: Hier ist nichts zu ändern. */
export function changeSpot(v: DoubleView, row: number): string | null {
  if (v.two) return v.changed.length ? '' : '1';
  if (!v.spots.includes(row)) return null;
  const list = v.changed.includes(row) ? v.changed.filter((i) => i !== row) : [...v.changed, row].sort((a, b) => a - b);
  return list.map((i) => i + 1).join('');
}
/** Angabe, die in Zeile `i` der ersten Tabelle steht oder über den Fremdschlüssel gefunden wird. */
export function infoOf(s: DoubleView, i: number): Txt {
  const k = s.s.refs[i]!;
  return k === 0 && (s.two ? s.changed.length > 0 : s.changed.includes(i)) ? s.s.fresh : s.s.owners[k]!.info;
}
export function doubleMessage(v: Tv, s: DoubleState): Message {
  const l = v.lang;
  const o = s.s.owners[0]!;
  const vars = { o: o.name[l], x: s.s.fresh[l], a: o.info[l], k: s.changed.length, n: s.need, m: s.spots.length };
  if (s.hidden) return { text: v.tr(`rAsk_${s.id}`, vars), tone: 'info' };
  if (s.state === 'conflict') return { text: v.tr('rConflict', vars), tone: 'no' };
  if (s.state === 'start') return { text: v.tr(`rStart_${s.id}`, vars) + ' ' + v.tr(s.two ? 'rTapTwo' : 'rTapOne'), tone: 'info' };
  return { text: v.tr(s.two ? 'rDoneTwo' : 'rDoneOne', vars), tone: 'ok' };
}
export function drawDouble(v: View, r: Rect, s: DoubleState): void {
  const l = v.lang;
  titleRow(v, v.tr(s.two ? 'rTitleTwo' : 'rTitleOne'), r.w);
  const end = footer(v, r, doubleMessage(v, s));
  const wide = !v.compact;
  const st = s.s;
  const fresh: Mark = { color: okColor(v) };
  const old: Mark = { color: badColor(v), dash: true };
  const name = (t: Txt, x: number, y: number) => text(v, t[l], x, y + 13, { size: 14, weight: 700 });
  const headH = 32;
  const leftW = wide ? (s.two ? 360 : 490) : r.w - 16;
  const top = 30;
  name(st.names[0], 8, top);
  const y = top + 20;
  const heads = s.two ? [st.heads[0], st.heads[1], st.refHead] : st.heads;
  const placed = drawTable(
    v,
    { x: 8, y, w: leftW },
    {
      cols: heads.map((h, i) => ({ name: h[l], w: i === 0 ? 0.6 : s.two && i === 2 ? 1.1 : 1.6, key: i === 0 })),
      rows: st.things.map((t, i) => ({ cells: s.two ? [String(i + 1), t[l], String(st.refs[i]! + 1)] : [String(i + 1), t[l], st.owners[st.refs[i]!]!.name[l], infoOf(s, i)[l]] })),
      headH,
      rowH: 45,
      selected: s.two && !s.hidden ? s.row : undefined,
      mark: (i, c) => {
        if (i < 0) return s.two && c === 2 ? { color: warmColor(v) } : null;
        if (s.two) return c === 2 && i === s.row && !s.hidden ? { color: warmColor(v), strong: true } : null;
        if (c !== 3 || s.hidden || st.refs[i] !== 0 || s.state === 'start') return null;
        return s.changed.includes(i) ? fresh : old;
      },
      tapRow: (i) => v.tr(s.two ? 'labLoan' : 'labChange', { n: i + 1, x: st.things[i]![l] }),
    },
  );
  let px = 8;
  let q = placed.bottom + 8;
  if (s.two) {
    const x = wide ? 420 : 8;
    const ty = wide ? top + 60 : placed.bottom + 6;
    name(st.names[1], x, ty);
    const people = drawTable(
      v,
      { x, y: ty + 20, w: r.w - x - 8 },
      {
        cols: [st.heads[0], st.heads[2], st.heads[3]].map((h, i) => ({ name: h[l], w: i === 0 ? 0.6 : 1.6, key: i === 0 })),
        rows: st.owners.map((o, i) => ({ cells: [String(i + 1), o.name[l], (i === 0 && s.changed.length ? st.fresh : o.info)[l]] })),
        headH,
        rowH: 45,
        id: (i) => i + 11,
        mark: (i, c) => {
          if (s.hidden || i < 0) return null;
          if (i === 0 && c === 2 && s.changed.length) return fresh;
          return i === st.refs[s.row] && c === 0 ? { color: warmColor(v), strong: true } : null;
        },
        tapRow: (i) => v.tr('labOwner', { x: st.owners[i]!.name[l] }),
      },
    );
    if (wide && !s.hidden) {
      const from = placed.cell(s.row, 2);
      const to = people.cell(st.refs[s.row]!, 0);
      arrow(v, [from.x + from.w + 2, from.y + from.h / 2], [to.x - 2, to.y + to.h / 2], warmColor(v), true);
    }
    q = Math.max(q, people.bottom + 8);
    px = 8;
  }
  const rows: [string, string][] = [
    [v.tr('rStored', { a: st.heads[3][l] }), v.tr('rTimes', { n: s.two ? st.owners.length : st.refs.length })],
    [v.tr('rNeed'), s.hidden || s.state === 'start' ? '?' : String(s.need)],
  ];
  if (wide && !s.two) {
    px = 516;
    const pw = r.w - px - 8;
    q = 50 + valueRows(v, { x: px, y: 50, w: pw, h: 50 }, rows, 24) + 8;
    q += paragraph(v, v.tr('rWhyOne'), px, q, pw, { size: 13, color: v.th.muted, maxLines: 4 }) + 8;
    drawTile(v, { x: px, y: q, w: pw, h: Math.min(230, end - q) }, st.photos[0], v.tr(`cap_${st.photos[0]}`));
    const h = end - placed.bottom - 12;
    if (h > 70) drawTile(v, { x: 8, y: placed.bottom + 12, w: 490, h }, st.photos[1], v.tr(`cap_${st.photos[1]}`));
  } else if (wide) {
    const y0 = placed.bottom + 14;
    valueRows(v, { x: 8, y: y0, w: 360, h: 50 }, rows, 24);
    paragraph(v, v.tr('rWhyTwo'), 8, y0 + 54, 360, { size: 13, color: v.th.muted, maxLines: 3 });
    drawTile(v, { x: 420, y: q + 4, w: r.w - 428, h: end - q - 4 }, 'schubladen', v.tr('cap_schubladen'));
  } else {
    if (end - q > 44) q += valueRows(v, { x: 8, y: q, w: r.w - 16, h: 44 }, rows, 21) + 6;
    if (end - q > 60) drawTile(v, { x: 8, y: q, w: r.w - 16, h: end - q }, st.photos[0]);
  }
}
