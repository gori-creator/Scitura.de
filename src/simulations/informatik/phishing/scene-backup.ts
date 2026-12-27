/**
 * Ansicht „Schadprogramme und Backup“: vier Arten von Schadprogrammen und
 * ein Kalender, der nach einem Vorfall zeigt, was noch da ist.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, chip, fitted, paragraph, paragraphHeight, text, title, type View } from './common';
import { MALWARE } from './data';
import { photos } from './fill-photos';
import { backupRun, DAYS, rule321, txt as L, type BackupRun, type CopyId, type EventId, type StrategyId, type Txt } from './model';
import { drawTile, type ImageKey } from './tiles';

export const BACKUP_STEPS = 3;

export interface BackupState {
  strategy: StrategyId;
  event: EventId;
  day: number;
  step: number;
  hidden: boolean;
}

export const STRATEGY_SHORT: Record<StrategyId, Txt> = {
  keine: L('keine', 'none'),
  dauer: L('immer dran', 'always on'),
  woche: L('sonntags', 'Sundays'),
  drei: L('3-2-1', '3-2-1'),
};
export const STRATEGY_LONG: Record<StrategyId, Txt> = {
  keine: L('Keine Sicherung', 'No backup'),
  dauer: L('Festplatte bleibt angeschlossen, sichert jeden Abend', 'Disk stays connected, backs up every evening'),
  woche: L('Festplatte nur sonntags anschließen, dann abziehen', 'Plug in the disk on Sundays only, then unplug'),
  drei: L('3-2-1: Festplatte sonntags, dazu täglich Online-Sicherung mit früheren Versionen', '3-2-1: disk on Sundays plus daily online backup with older versions'),
};
export const EVENT_SHORT: Record<EventId, Txt> = {
  platte: L('Defekt', 'Failure'),
  erpresser: L('Erpresser', 'Ransom'),
  diebstahl: L('Diebstahl', 'Theft'),
  brand: L('Brand', 'Fire'),
};
export const EVENT_LONG: Record<EventId, Txt> = {
  platte: L('Die Festplatte des Laptops geht kaputt', 'The laptop disk breaks'),
  erpresser: L('Ein Erpressungsprogramm verschlüsselt alles Erreichbare', 'Ransomware encrypts everything it can reach'),
  diebstahl: L('Laptop und angeschlossene Geräte werden gestohlen', 'Laptop and connected devices are stolen'),
  brand: L('Zu Hause brennt es', 'There is a fire at home'),
};
const COPY_NAME: Record<CopyId, Txt> = { laptop: L('Laptop', 'Laptop'), platte: L('Festplatte', 'Disk'), online: L('Online', 'Online') };
const COPY_PHOTO: Record<CopyId, ImageKey> = { laptop: 'laptop', platte: 'platte', online: 'server' };

export const runOf = (s: BackupState): BackupRun => backupRun(s.strategy, s.event, s.day);

export function backupMessage(v: Pick<View, 't'>, s: BackupState): string {
  const run = runOf(s);
  if (s.step === 1) return v.t(L('Tag {d}, morgens: {n} {n|Datei|Dateien} vorhanden. Sicherung: {s}.', 'Morning of day {d}: {n} {n|file|files} on hand. Backup: {s}.'), { d: run.day, n: run.before.length, s: v.t(STRATEGY_LONG[s.strategy]) });
  if (s.step === 2) return `${v.t(EVENT_LONG[s.event])}.`;
  if (s.hidden) return v.t(L('Was übrig bleibt, ist verdeckt. Rechne selbst.', 'What remains is hidden. Work it out yourself.'));
  return v.t(L('Noch da: {k} von {n} {n|Datei|Dateien}, verloren: {l}.', 'Left: {k} of {n} {n|file|files}, lost: {l}.'), { n: run.before.length, k: run.kept.length, l: run.lost.length });
}

function drawCopies(v: View, x: number, y: number, w: number, s: BackupState, run: BackupRun): number {
  const n = run.copies.length;
  const cw = (w - (Math.max(2, n) - 1) * 8) / Math.max(2, n);
  const h = v.compact ? 112 : 132;
  const struck = s.step >= 2 && !s.hidden;
  run.copies.forEach((c, i) => {
    const cell: Rect = { x: x + i * (cw + 8), y, w: cw, h };
    const hit = struck && c.hit;
    const col = hit ? v.th.series[1]! : v.th.series[2]!;
    box(v, cell, hit ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.11), stroke: col, width: 2, dash: [5, 3] } : {});
    const ph = h - 68;
    drawTile(v, { x: cell.x + (cw - Math.min(cw - 12, ph * 1.4)) / 2, y: cell.y + 6, w: Math.min(cw - 12, ph * 1.4), h: ph }, COPY_PHOTO[c.id]);
    fitted(v, v.t(COPY_NAME[c.id]), cell.x + cw / 2, cell.y + h - 50, cw - 8, { size: 14, weight: 700, align: 'center' });
    const files = hit ? v.t(L('✗ weg', '✗ gone')) : v.t(L('{n} {n|Datei|Dateien}', '{n} {n|file|files}'), { n: s.hidden && c.id !== 'laptop' ? '?' : c.files.length });
    fitted(v, files, cell.x + cw / 2, cell.y + h - 31, cw - 8, { size: 13, weight: 700, align: 'center', color: hit ? col : v.th.text });
    const where = c.id === 'online' ? v.t(L('außer Haus', 'off site')) : c.id === 'laptop' ? v.t(L('Original', 'original')) : c.connected ? v.t(L('angeschlossen', 'connected')) : v.t(L('abgezogen', 'unplugged'));
    fitted(v, where, cell.x + cw / 2, cell.y + h - 13, cw - 8, { size: 12, align: 'center', color: v.th.muted });
  });
  return h;
}

function drawCalendar(v: View, x: number, y: number, w: number, s: BackupState, run: BackupRun): number {
  const cols = 7;
  const cw = (w - (cols - 1) * 4) / cols;
  const h = v.compact ? 40 : 42;
  const show = s.step >= 3 && !s.hidden;
  for (let d = 1; d <= DAYS; d++) {
    const cell: Rect = { x: x + ((d - 1) % cols) * (cw + 4), y: y + Math.floor((d - 1) / cols) * (h + 4), w: cw, h };
    const exists = d < run.day;
    const incident = d === run.day;
    const kept = show && exists && run.kept.includes(d);
    const lost = show && exists && !run.kept.includes(d);
    const col = incident ? v.th.series[3]! : kept ? v.th.series[2]! : lost ? v.th.series[1]! : v.th.series[0]!;
    box(v, cell, incident || kept || lost ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.15), stroke: col, width: 1.5, dash: lost ? [4, 3] : [] } : exists ? { fill: withAlpha(col, 0.07) } : { dash: [2, 3] });
    const sun = d % 7 === 0;
    text(v, sun ? v.t(L('{d} So', '{d} Su'), { d }) : String(d), cell.x + cell.w / 2, cell.y + 13, { size: 12, align: 'center', base: 'middle', color: v.th.muted });
    const mark = incident ? '!' : kept ? '✓' : lost ? '✗' : exists ? '•' : '–';
    text(v, mark, cell.x + cell.w / 2, cell.y + h - 13, { size: 15, weight: 700, align: 'center', base: 'middle', color: exists || incident ? v.th.text : v.th.muted });
    v.hit(`dy${d}`, cell, `${v.t(L('Tag', 'Day'))} ${d}`);
  }
  return Math.ceil(DAYS / cols) * (h + 4);
}

export function drawBackup(v: View, r: Rect, s: BackupState): void {
  const x = 8;
  const w = r.w - 16;
  const run = runOf(s);
  let y = title(v, v.t(L('Was bleibt nach dem Vorfall?', 'What survives the incident?')), x, w, v.t(L('Schritt {i} von {n}', 'Step {i} of {n}'), { i: s.step, n: BACKUP_STEPS }));
  const rowChips = <T extends string>(ids: T[], names: Record<T, Txt>, long: Record<T, Txt>, selected: T, prefix: string) => {
    const cw = (w - (ids.length - 1) * 6) / ids.length;
    ids.forEach((id, i) => {
      const cell: Rect = { x: x + i * (cw + 6), y, w: cw, h: 40 };
      chip(v, cell, v.t(names[id]), { active: id === selected, size: 13 });
      v.hit(`${prefix}${id}`, cell, v.t(long[id]));
    });
    y += 46;
  };
  rowChips(['keine', 'dauer', 'woche', 'drei'], STRATEGY_SHORT, STRATEGY_LONG, s.strategy, 'bk');
  rowChips(['platte', 'erpresser', 'diebstahl', 'brand'], EVENT_SHORT, EVENT_LONG, s.event, 'ev');
  y += paragraph(v, `${v.t(STRATEGY_LONG[s.strategy])}. ${v.t(L('Vorfall am Morgen von Tag {d}', 'Incident on the morning of day {d}'), { d: run.day })}: ${v.t(EVENT_LONG[s.event])}.`, x, y, w, { size: 13 }) + 8;
  y += drawCopies(v, x, y, w, s, run) + 8;
  y += drawCalendar(v, x, y, w, s, run) + 2;
  y += paragraph(v, v.t(L('• Datei da   ✓ gerettet   ✗ verloren   ! Vorfall   So: Sicherung auf die Festplatte', '• file exists   ✓ saved   ✗ lost   ! incident   Su: backup to disk')), x, y, w, { size: 12, color: v.th.muted }) + 8;
  if (s.step >= BACKUP_STEPS) {
    if (s.hidden) y += banner(v, x, y, w, v.t(L('Was übrig bleibt, ist verdeckt.', 'What remains is hidden.')), 'info') + 6;
    else y += banner(v, x, y, w, backupMessage(v, s) + (s.strategy === 'dauer' && s.event === 'erpresser' ? ` ${v.t(L('Die angeschlossene Festplatte wird mitverschlüsselt.', 'The connected disk is encrypted too.'))}` : ''), run.lost.length ? 'bad' : 'ok') + 6;
  }
  const rule = rule321(s.strategy);
  const mark = (ok: boolean) => (ok ? '✓' : '✗');
  const line = v.t(L('3-2-1-Regel: {a} Kopien {am}, {b} Speicher {bm}, {c} außer Haus {cm}', '3-2-1 rule: {a} copies {am}, {b} devices {bm}, {c} off site {cm}'), { a: rule.copies, am: mark(rule.copies >= 3), b: rule.devices, bm: mark(rule.devices >= 2), c: rule.away, cm: mark(rule.away >= 1) });
  if (y + paragraphHeight(v, line, w, 13, 700) < r.h - 4) y += paragraph(v, line, x, y, w, { size: 13, weight: 700 }) + 8;
  photos(v, x, y, w, r.h - 6, [
    { key: 'platte', caption: L('Abziehen nach dem Sichern', 'Unplug after backing up') },
    { key: 'tresor', caption: L('Zweite Kopie an anderem Ort', 'Second copy elsewhere') },
    { key: 'rauchmelder', caption: L('Vorsorge, bevor es brennt', 'Prepare before it burns') },
  ]);
}

export function malwareMessage(v: Pick<View, 't'>, k: number): string {
  const m = MALWARE[k - 1]!;
  return `${v.t(m.name)}: ${v.t(m.what)} ${v.t(m.protect)}`;
}

const MAL_PHOTO: ImageKey[] = ['umschlag', 'server', 'paket', 'zahlenschloss'];

export function drawMalware(v: View, r: Rect, selected: number): void {
  const x = 8;
  const w = r.w - 16;
  let y = title(v, v.t(L('Schadprogramme einordnen', 'Sorting malware')), x, w);
  const cols = v.compact ? 2 : 4;
  const cw = (w - (cols - 1) * 8) / cols;
  const h = v.compact ? 112 : 150;
  MALWARE.forEach((m, i) => {
    const cell: Rect = { x: x + (i % cols) * (cw + 8), y: y + Math.floor(i / cols) * (h + 8), w: cw, h };
    const on = i + 1 === selected;
    const col = v.th.series[0]!;
    box(v, cell, on ? { fill: withAlpha(col, v.th.dark ? 0.24 : 0.13), stroke: col, width: 2.5 } : {});
    drawTile(v, { x: cell.x + 8, y: cell.y + 8, w: cw - 16, h: h - 52 }, MAL_PHOTO[i]!);
    fitted(v, v.t(m.name), cell.x + cw / 2, cell.y + h - 24, cw - 6, { size: 14, weight: 700, align: 'center', base: 'middle' });
    v.hit(`sk${i + 1}`, cell, v.t(m.name));
  });
  y += Math.ceil(MALWARE.length / cols) * (h + 8) + 2;
  const m = MALWARE[selected - 1]!;
  y += banner(v, x, y, w, `${v.t(m.name)}: ${v.t(m.what)}`, 'info') + 6;
  y += paragraph(v, `${v.t(L('Merkmal', 'Trait'))}: ${v.t(m.sign)}`, x, y, w, { size: 14 }) + 6;
  y += paragraph(v, `${v.t(L('Schutz', 'Protection'))}: ${v.t(m.protect)}`, x, y, w, { size: 14, weight: 700 }) + 8;
  y += banner(v, x, y, w, v.t(L('Die Arten überschneiden sich. Ein Virenschutz hilft, hält aber nicht alles auf und erkennt keine gefälschte Nachricht.', 'The categories overlap. Antivirus helps but does not stop everything and does not spot a fake message.')), 'bad') + 8;
  photos(v, x, y, w, r.h - 6, [
    { key: 'rauchmelder', caption: L('Warnung ernst nehmen', 'Take warnings seriously') },
    { key: 'platte', caption: L('Sicherung getrennt halten', 'Keep the backup apart') },
    { key: 'haustuer', caption: L('Updates: Lücken schließen', 'Updates close gaps') },
  ]);
}
