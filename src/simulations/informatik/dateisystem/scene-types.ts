/** Ansicht „Dateitypen“: Zwölf Dateinamen einer Art zuordnen, jede Antwort wird erklärt. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, measure, paragraph, text, type View } from './common';
import { endingOf, endingsOf, TYPES, typeOf, type FileType } from './fs';
import { badColor, footer, mainColor, okColor, panel, titleRow, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';
import { fileIcon } from './tree-view';

/** Dateinamen; `why` nennt einen besonderen Hinweis (Text `why_…`). */
export const FILES: readonly { de: string; en: string; why?: string }[] = [
  { de: 'referat.docx', en: 'report.docx' },
  { de: 'urlaub.png', en: 'holiday.png' },
  { de: 'podcast.mp3', en: 'podcast.mp3' },
  { de: 'trickfilm.mp4', en: 'cartoon.mp4' },
  { de: 'fotos.zip', en: 'photos.zip', why: 'zip' },
  { de: 'rechnung.pdf.exe', en: 'invoice.pdf.exe', why: 'exe' },
  { de: 'hund.jpg.txt', en: 'dog.jpg.txt', why: 'txt' },
  { de: 'logo.svg', en: 'logo.svg', why: 'svg' },
  { de: 'regen.wav', en: 'rain.wav' },
  { de: 'webseite.html', en: 'website.html', why: 'html' },
  { de: 'rechner.py', en: 'calculator.py', why: 'py' },
  { de: 'clip.webm', en: 'clip.webm' },
];
/** Buchstabe je Art im geteilten Link. */
const LETTER: Record<FileType, string> = { doc: 'd', bild: 'b', ton: 't', video: 'v', prog: 'p', archiv: 'a' };
const PHOTO: Record<FileType, ImageKey> = { doc: 'zettel', bild: 'kamera', ton: 'lautsprecher', video: 'filmklappe', prog: 'laptop', archiv: 'koffer' };
export type Answer = FileType | null;

export const typeAt = (i: number): FileType => typeOf(FILES[i]!.de)!;
/** Antworten aus dem Link lesen; Unlesbares gilt als offen. */
export const readAnswers = (code: string): Answer[] => FILES.map((_, i) => TYPES.find((k) => LETTER[k] === code[i]) ?? null);
/** Eine Antwort setzen; offene Stellen am Ende fallen weg (kurzer Link). */
export function setAnswer(code: string, i: number, type: FileType): string {
  const list = readAnswers(code);
  if (i >= 0 && i < list.length) list[i] = type;
  return list
    .map((k) => (k ? LETTER[k] : '-'))
    .join('')
    .replace(/-+$/, '');
}
export interface TypeView {
  answers: readonly Answer[];
  /** Aktuelle Karte (ab 0). */
  i: number;
  done: number;
  right: number;
  hidden: boolean;
}
export function typeView(code: string, card: number): Omit<TypeView, 'hidden'> {
  const answers = readAnswers(code);
  return {
    answers,
    i: Math.min(FILES.length, Math.max(1, card)) - 1,
    done: answers.filter((a) => a !== null).length,
    right: answers.filter((a, i) => a === typeAt(i)).length,
  };
}
/** Nächste offene Karte (ab 1); ist alles beantwortet, einfach die nächste. */
export function nextOpen(answers: readonly Answer[], i: number): number {
  const n = answers.length;
  for (let k = 1; k <= n; k++) if (answers[(i + k) % n] === null) return ((i + k) % n) + 1;
  return ((i + 1) % n) + 1;
}
export function typeMessage(tv: Tv, s: TypeView): Message {
  const { tr, lang } = tv;
  const item = FILES[s.i]!;
  const mine = s.answers[s.i]!;
  if (mine === null) return { text: tr('yAsk', { n: item[lang] }), tone: 'info' };
  if (s.hidden) return { text: tr('yNoted', { a: tr(`type_${mine}`) }), tone: 'info' };
  const type = typeAt(s.i);
  const ok = mine === type;
  const reason = item.why ? tr(`why_${item.why}`) : tr('why_plain', { e: endingOf(item[lang]) });
  return { text: `${tr(ok ? 'yRight' : 'yWrong', { k: tr(`type_${type}`) })} ${reason}`, tone: ok ? 'ok' : 'no' };
}
export function drawTypes(v: View, r: Rect, s: TypeView): void {
  const { tr, lang } = v;
  const wide = !v.compact;
  const item = FILES[s.i]!;
  const mine = s.answers[s.i]!;
  titleRow(v, tr('yTitle'), r.w, tr('yDone', { k: s.done, n: FILES.length }));
  const bottom = footer(v, r, typeMessage(v, s));
  const pic: Rect = wide ? { x: 8, y: 40, w: 330, h: bottom - 40 } : { x: 8, y: 36, w: r.w - 16, h: Math.max(80, bottom - 36 - 246) };
  // Das Foto zur Art erscheint erst nach der Antwort
  const photo = mine !== null && !s.hidden;
  const top: Rect = photo && wide ? { ...pic, h: pic.h * 0.46 } : photo ? { ...pic, w: pic.w * 0.5 - 4 } : pic;
  drawSheet(v, top, item[lang]);
  if (photo) {
    const type = typeAt(s.i);
    const low: Rect = wide ? { ...pic, y: top.y + top.h + 8, h: pic.h - top.h - 8 } : { ...pic, x: top.x + top.w + 8, w: pic.w - top.w - 8 };
    drawTile(v, low, PHOTO[type], tr(`type_${type}`));
  }
  const x = wide ? pic.x + pic.w + 22 : 8;
  const w = r.w - 8 - x;
  let y = wide ? 40 : pic.y + pic.h + 8;
  heading(v, tr('yCard', { k: s.i + 1, n: FILES.length }), x, y + 11);
  y += 18;
  const cols = 3;
  const bw = (w - 6 * (cols - 1)) / cols;
  TYPES.forEach((type, k) => {
    const box: Rect = { x: x + (k % cols) * (bw + 6), y: y + Math.floor(k / cols) * 54, w: bw, h: 48 };
    const mark = mine !== type || s.hidden ? null : type === typeAt(s.i) ? 'ok' : 'no';
    chip(v, box, tr(`type_${type}`), { active: mine === type, mark, size: 14, accent: mark === 'ok' ? okColor(v) : mark === 'no' ? badColor(v) : mainColor(v) });
    v.hit(`t${type}`, box, tr(`type_${type}`));
  });
  y += 116;
  if (wide) y += drawEndings(v, { x, y, w, h: 0 }, s) + 14;
  drawCards(v, { x, y, w, h: 0 }, s);
}
/** Großes Blatt mit dem Dateinamen; die Endung ist farbig und fett. */
function drawSheet(v: View, r: Rect, name: string): void {
  panel(v, r);
  const icon = Math.max(20, Math.min(r.w * 0.5, r.h - 50));
  fileIcon(v, r.x + (r.w - icon) / 2, r.y + 8, icon, v.th.muted);
  const end = `.${endingOf(name)}`;
  const head = name.slice(0, name.length - end.length);
  let size = 19;
  while (size > 11 && measure(v, name, size, 700, true) > r.w - 14) size -= 0.5;
  const total = measure(v, head, size, 700, true) + measure(v, end, size, 700, true);
  const x = r.x + (r.w - total) / 2;
  const y = r.y + r.h - 18;
  text(v, head, x, y, { size, weight: 700, mono: true });
  text(v, end, x + measure(v, head, size, 700, true), y, { size, weight: 700, mono: true, color: mainColor(v) });
}
/** Merkliste der Endungen; bei verdeckten Aufgaben bleibt sie weg. */
function drawEndings(v: View, r: Rect, s: TypeView): number {
  if (s.hidden) return paragraph(v, v.tr('yRule'), r.x, r.y, r.w, { size: 13, color: v.th.muted, maxLines: 4 });
  heading(v, v.tr('yList'), r.x, r.y + 11);
  TYPES.forEach((type, k) => {
    const x = r.x + (k % 2) * r.w * 0.54;
    const y = r.y + 30 + Math.floor(k / 2) * 19;
    text(v, `${v.tr(`type_${type}`)}: ${endingsOf(type).join(', ')}`, x, y, { size: 12 });
  });
  return 74;
}
/** Übersicht: ein Feld je Karte, antippen springt dorthin. */
function drawCards(v: View, r: Rect, s: TypeView): void {
  const g = v.g;
  const cols = 6;
  const cw = (r.w - 6 * (cols - 1)) / cols;
  s.answers.forEach((a, i) => {
    const box: Rect = { x: r.x + (i % cols) * (cw + 6), y: r.y + Math.floor(i / cols) * 52, w: cw, h: 46 };
    const ok = a === typeAt(i);
    const color = a === null || s.hidden ? v.th.muted : ok ? okColor(v) : badColor(v);
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.fillStyle = withAlpha(color, a === null ? 0.06 : 0.18);
    g.fill();
    g.lineWidth = i === s.i ? 2.5 : 1;
    g.strokeStyle = i === s.i ? mainColor(v) : withAlpha(v.th.text, 0.25);
    g.stroke();
    g.restore();
    const mark = a === null ? '' : s.hidden ? ' •' : ok ? ' ✓' : ' ✗';
    text(v, `${i + 1}${mark}`, box.x + box.w / 2, box.y + box.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle' });
    v.hit(`i${i + 1}`, box, v.tr('labCard', { k: i + 1, n: FILES[i]![v.lang] }));
  });
}
