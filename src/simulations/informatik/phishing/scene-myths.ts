/** Ansicht „Irrtümer“: sechs Fehlvorstellungen, jede mit einem Gegenbeispiel. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, breakLong, tag, text, title, wrap, type View } from './common';
import { PROVIDERS, SENDERS } from './data';
import { photos, type Photo } from './fill-photos';
import { backupRun, mailDomain, parseAddress, txt as L, type Txt } from './model';

export const MYTHS = 6;

export const MYTH_SHORT: Txt[] = [
  L('Fehler verraten Betrug', 'Typos reveal fraud'),
  L('Schloss = sicher', 'Padlock = safe'),
  L('Name beweist Absender', 'Name proves sender'),
  L('Mir passiert das nicht', 'Not me'),
  L('Eine Festplatte reicht', 'One disk is enough'),
  L('Antivirus reicht', 'Antivirus is enough'),
];

export const MYTH_CLAIMS: Txt[] = [
  L('„Betrug erkennt man an Rechtschreibfehlern.“', '“You spot fraud by spelling mistakes.”'),
  L('„Ein Schloss im Browser heißt: sichere Seite.“', '“A padlock in the browser means a safe page.”'),
  L('„Der Absendername beweist, wer schreibt.“', '“The sender name proves who is writing.”'),
  L('„Mir passiert das nicht.“', '“It will not happen to me.”'),
  L('„Ein Backup auf der angeschlossenen Festplatte reicht.“', '“A backup on a connected disk is enough.”'),
  L('„Antivirus hält alles auf.“', '“Antivirus stops everything.”'),
];

export const MYTH_TRUTH: Txt[] = [
  L('Fehlerfreie Texte können Betrug sein, Fehler können harmlos sein. Achte auf Absender, Link und Forderung.', 'Flawless texts can be fraud, typos can be harmless. Watch sender, link and demand.'),
  L('Das Schloss heißt: verschlüsselt. Nicht: ehrlich. Lies die Domain.', 'The padlock means encrypted, not honest. Read the domain.'),
  L('Der Anzeigename ist frei wählbar. Lies die Adresse, und prüfe im Zweifel auf bekanntem Weg.', 'The display name can be chosen freely. Read the address and check by a known way if unsure.'),
  L('Eile, Sorge, Neugier oder Müdigkeit treffen alle. Wichtig ist: schnell melden und handeln, ohne Scham.', 'Haste, worry, curiosity or tiredness hit everyone. What matters is to report and act quickly, without shame.'),
  L('Die angeschlossene Festplatte wird mit getroffen. Eine Kopie muss getrennt und eine außer Haus sein.', 'A connected disk is hit too. One copy must be disconnected and one off site.'),
  L('Virenschutz findet viel, aber nicht alles. Updates, Vorsicht und eine Sicherung gehören dazu.', 'Antivirus finds a lot, not all. Updates, care and a backup are needed too.'),
];

export interface MythExample {
  title: string;
  body: string;
  ok: boolean;
  mono?: boolean;
}

/** Die beiden Gegenbeispiele eines Irrtums. */
export function mythExamples(v: Pick<View, 't'>, which: number): MythExample[] {
  const bank = PROVIDERS.bank.domain;
  switch (which) {
    case 1:
      return [
        { title: v.t(L('Fehlerfrei, aber Betrug', 'Flawless but fraud')), body: v.t(L('„Ihr Konto wird heute gesperrt. Handeln Sie innerhalb von 2 Stunden.“', '“Your account will be locked today. Act within 2 hours.”')), ok: false },
        { title: v.t(L('Mit Fehler, aber echt', 'With a typo but genuine')), body: v.t(L('„Vergesst die Stiffte nicht.“ (in der Schulportal-App)', '“Dont forget your pens.” (in the school portal app)')), ok: true },
      ];
    case 2: {
      const good = 'https://www.musterbank.example/konto';
      const bad = 'https://musterbank.example.konto-pruefen.test/';
      return [
        { title: v.t(L('Mit Schloss und richtiger Domain', 'With padlock and right domain')), body: `${good}\n${v.t(L('Domain', 'Domain'))}: ${parseAddress(good).domain}`, ok: parseAddress(good).domain === bank, mono: true },
        { title: v.t(L('Mit Schloss und fremder Domain', 'With padlock and wrong domain')), body: `${bad}\n${v.t(L('Domain', 'Domain'))}: ${parseAddress(bad).domain}`, ok: parseAddress(bad).domain === bank, mono: true },
      ];
    }
    case 3:
      return [0, 1].map((i) => {
        const s = SENDERS[i]!;
        const good = mailDomain(s.address) === PROVIDERS[s.provider].domain;
        return { title: `${v.t(L('Anzeigename', 'Display name'))}: ${v.t(s.display)}`, body: s.address, ok: good, mono: true };
      });
    case 4:
      return [
        { title: v.t(L('Du wartest auf ein Paket', 'You are expecting a parcel')), body: v.t(L('Genau dann kommt die SMS „Ihr Paket wartet“. Sie passt zur Erwartung.', 'Just then the text “your parcel is waiting” arrives. It fits your expectation.')), ok: false },
        { title: v.t(L('Du bist müde und in Eile', 'You are tired and in a hurry')), body: v.t(L('Am Abend, am Handy, zwischen zwei Aufgaben liest man die Adresse kaum.', 'In the evening, on the phone, between two tasks, you hardly read the address.')), ok: false },
      ];
    case 5: {
      const bad = backupRun('dauer', 'erpresser', 10);
      const good = backupRun('drei', 'erpresser', 10);
      const line = (r: typeof bad) => v.t(L('Erpressungsprogramm an Tag 10: {k} von {n} Dateien übrig.', 'Ransomware on day 10: {k} of {n} files left.'), { k: r.kept.length, n: r.before.length });
      return [
        { title: v.t(L('Festplatte immer angeschlossen', 'Disk always connected')), body: line(bad), ok: bad.lost.length === 0 },
        { title: v.t(L('3-2-1 mit Kopie außer Haus', '3-2-1 with a copy off site')), body: line(good), ok: good.lost.length === 0 },
      ];
    }
    default:
      return [
        { title: v.t(L('Neues Schadprogramm', 'New malware')), body: v.t(L('Es ist dem Schutzprogramm noch nicht bekannt und rutscht durch.', 'The security software does not know it yet and it slips through.')), ok: false },
        { title: v.t(L('Gefälschte Anmeldeseite', 'Fake sign-in page')), body: v.t(L('Du tippst dein Passwort selbst ein. Kein Programm wird dafür gebraucht.', 'You type your password yourself. No program is needed for that.')), ok: false },
      ];
  }
}

export function mythMessage(v: Pick<View, 't'>, which: number): string {
  return `${v.t(MYTH_CLAIMS[which - 1]!)} ${v.t(L('Stimmt nicht.', 'Not true.'))} ${v.t(MYTH_TRUTH[which - 1]!)}`;
}

const PHOTOS: Record<number, Photo[]> = {
  1: [
    { key: 'lupe', caption: L('Genau hinsehen', 'Look closely') },
    { key: 'briefkasten', caption: L('Auch ordentliche Post kann Werbung sein', 'Tidy mail can still be junk') },
  ],
  2: [
    { key: 'zahlenschloss', caption: L('Verschlüsselt', 'Encrypted') },
    { key: 'haustuer', caption: L('Abschließbare Tür, fremdes Haus', 'A lockable door to a stranger’s house') },
  ],
  3: [
    { key: 'umschlag', caption: L('Absender frei wählbar', 'Sender freely chosen') },
    { key: 'ausweis', caption: L('Nachweis statt Name', 'Proof instead of a name') },
  ],
  4: [
    { key: 'paket', caption: L('Passende Erwartung', 'Fitting expectation') },
    { key: 'handy', caption: L('Schnell getippt', 'Tapped quickly') },
  ],
  5: [
    { key: 'platte', caption: L('Externe Festplatte', 'External disk') },
    { key: 'tresor', caption: L('Kopie an anderem Ort', 'Copy elsewhere') },
  ],
  6: [
    { key: 'rauchmelder', caption: L('Melder warnt, löscht aber nicht', 'Alarms warn but do not put fires out') },
    { key: 'koffer', caption: L('Zusätzlich vorsorgen', 'Prepare in addition') },
  ],
};

export function drawMyths(v: View, r: Rect, which: number, hidden = false): void {
  const x = 8;
  const w = r.w - 16;
  let y = title(v, v.t(L('Stimmt das?', 'Is that true?')), x, w);
  const wide = !v.compact && w >= 600;
  const cols = 3;
  const cw = (w - (cols - 1) * 6) / cols;
  const ch = v.compact ? 44 : 40;
  for (let i = 1; i <= MYTHS; i++) {
    const cell: Rect = { x: x + ((i - 1) % cols) * (cw + 6), y: y + Math.floor((i - 1) / cols) * (ch + 6), w: cw, h: ch };
    const on = i === which;
    const col = v.th.series[0]!;
    box(v, cell, on ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.15), stroke: col, width: 2.5 } : {});
    const lines = wrap(v, v.t(MYTH_SHORT[i - 1]!), cw - 10, 12, 700).slice(0, 2);
    lines.forEach((ln, k) => text(v, ln, cell.x + cw / 2, cell.y + ch / 2 + (k - (lines.length - 1) / 2) * 15, { size: 12, weight: 700, align: 'center', base: 'middle' }));
    v.hit(`ir${i}`, cell, v.t(MYTH_CLAIMS[i - 1]!));
  }
  y += Math.ceil(MYTHS / cols) * (ch + 6) + 4;
  y += banner(v, x, y, w, `${v.t(L('Behauptung', 'Claim'))}: ${v.t(MYTH_CLAIMS[which - 1]!)}`, hidden ? 'info' : 'bad') + 8;

  const list = mythExamples(v, which);
  const ew = wide ? (w - 8) / 2 : w;
  const layout = list.map((e) => {
    const body = e.body.split('\n').flatMap((part) => (e.mono ? breakLong(v, part, ew - 20, 13) : wrap(v, part, ew - 20, 13)));
    const head = wrap(v, e.title, ew - 20, 13.5, 700);
    return { body, head, h: 30 + head.length * 18 + body.length * 18 + 8 };
  });
  const rowH = wide ? Math.max(...layout.map((l) => l.h)) : 0;
  list.forEach((e, i) => {
    const l = layout[i]!;
    const h = wide ? rowH : l.h;
    const cx = wide ? x + i * (ew + 8) : x;
    const col = hidden ? v.th.series[0]! : e.ok ? v.th.series[2]! : v.th.series[1]!;
    box(v, { x: cx, y, w: ew, h }, { fill: withAlpha(col, v.th.dark ? 0.16 : 0.08), stroke: col, width: 1.5, dash: !hidden && !e.ok ? [5, 3] : [] });
    tag(v, cx + 10, y + 7, hidden ? v.t(L('? selbst prüfen', '? check yourself')) : e.ok ? v.t(L('✓ passt', '✓ fine')) : v.t(L('✗ Gefahr', '✗ danger')), col);
    l.head.forEach((ln, k) => text(v, ln, cx + 10, y + 48 + k * 18, { size: 13.5, weight: 700 }));
    l.body.forEach((ln, k) => text(v, ln, cx + 10, y + 48 + (l.head.length + k) * 18, { size: 13, mono: e.mono }));
    if (!wide) y += h + 8;
  });
  if (wide) y += rowH + 8;
  y += banner(v, x, y, w, hidden ? v.t(L('Die Auflösung ist verdeckt.', 'The explanation is hidden.')) : v.t(MYTH_TRUTH[which - 1]!), hidden ? 'info' : 'ok') + 8;
  photos(v, x, y, w, r.h - 6, PHOTOS[which]!);
}
