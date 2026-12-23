/**
 * Rechenlogik: Ordnerbaum, absolute und relative Pfade, Weg Schritt für
 * Schritt, Verschieben und Kopieren, Verweise. Pfade nach der Schreibweise
 * von Linux und macOS mit `/`.
 */
export type Lang = 'de' | 'en';
export interface Node {
  /** Kürzel, steht in geteilten Links. */
  id: string;
  name: { de: string; en: string };
  /** Kürzel des Ordners; nur die Wurzel hat keinen. */
  parent: string | null;
  folder: boolean;
}
export type Tree = readonly Node[];

const dir = (id: string, parent: string | null, de: string, en: string): Node => ({ id, name: { de, en }, parent, folder: true });
const file = (id: string, parent: string, de: string, en: string): Node => ({ id, name: { de, en }, parent, folder: false });

export const ROOT = 'r';
/** Reihenfolge im Baum: Ordner und Dateien so, wie sie hier stehen. */
export const TREES = {
  schule: [
    dir(ROOT, null, '/', '/'),
    dir('s', ROOT, 'schule', 'school'),
    dir('m', 's', 'mathe', 'maths'),
    file('f', 'm', 'formeln.pdf', 'formulas.pdf'),
    file('u', 'm', 'uebung.docx', 'practice.docx'),
    dir('b', 's', 'bio', 'biology'),
    file('v', 'b', 'vortrag.html', 'talk.html'),
    dir('i', 'b', 'bilder', 'pictures'),
    file('h', 'i', 'hund.jpg', 'dog.jpg'),
    file('k', 'i', 'katze.jpg', 'cat.jpg'),
    dir('l', ROOT, 'musik', 'music'),
    file('a', 'l', 'lied.mp3', 'song.mp3'),
    dir('n', 'l', 'band', 'band'),
    file('p', 'n', 'probe.wav', 'rehearsal.wav'),
    dir('o', ROOT, 'fotos', 'photos'),
    dir('e', 'o', 'ferien', 'holiday'),
    file('t', 'e', 'strand.jpg', 'beach.jpg'),
    file('g', 'e', 'berge.jpg', 'hills.jpg'),
    file('c', 'o', 'klasse.jpg', 'class.jpg'),
  ],
  spiel: [
    dir(ROOT, null, '/', '/'),
    dir('s', ROOT, 'spiel', 'game'),
    file('x', 's', 'start.exe', 'start.exe'),
    dir('d', 's', 'level', 'levels'),
    file('1', 'd', 'eins.txt', 'one.txt'),
    file('2', 'd', 'zwei.txt', 'two.txt'),
    dir('g', 's', 'grafik', 'graphics'),
    file('h', 'g', 'held.png', 'hero.png'),
    file('b', 'g', 'baum.png', 'tree.png'),
    dir('k', ROOT, 'sicherung', 'backup'),
    file('z', 'k', 'stand.zip', 'save.zip'),
  ],
} as const satisfies Record<string, Tree>;
export type TreeId = keyof typeof TREES;
export const treeOf = (id: string): Tree => TREES[id as TreeId] ?? TREES.schule;

export const byId = (t: Tree, id: string): Node | undefined => t.find((n) => n.id === id);
export const nodeOr = (t: Tree, id: string, other = ROOT): Node => byId(t, id) ?? byId(t, other)!;
export const childrenOf = (t: Tree, id: string): Node[] => t.filter((n) => n.parent === id);
/** Von der Wurzel bis zum Eintrag, beide eingeschlossen. */
export function chain(t: Tree, id: string): Node[] {
  const out: Node[] = [];
  for (let n = byId(t, id); n; n = n.parent === null ? undefined : byId(t, n.parent)) out.unshift(n);
  return out;
}
export const depthOf = (t: Tree, id: string): number => chain(t, id).length - 1;
/** Der Ordner selbst oder der Ordner, in dem die Datei liegt. */
export const folderOf = (t: Tree, id: string): string => {
  const n = nodeOr(t, id);
  return n.folder ? n.id : n.parent!;
};
/** Alle Einträge unterhalb, ohne den Eintrag selbst. */
export const below = (t: Tree, id: string): Node[] => childrenOf(t, id).flatMap((n) => [n, ...below(t, n.id)]);
export const count = (list: readonly Node[]) => ({ folders: list.filter((n) => n.folder).length, files: list.filter((n) => !n.folder).length });

/* ---------------- Pfade ---------------- */
export function absolutePath(t: Tree, id: string, lang: Lang): string {
  return `/${chain(t, id)
    .slice(1)
    .map((n) => n.name[lang])
    .join('/')}`;
}
/** Kürzester relativer Pfad vom Ordner `from`; `.` heißt „hier“. */
export function relativePath(t: Tree, from: string, to: string, lang: Lang): string {
  const { up, down } = route(t, from, to);
  return [...up.map(() => '..'), ...down.map((n) => n.name[lang])].join('/') || '.';
}
/** Weg im Baum: Ordner nach oben, dann Einträge nach unten. */
export function route(t: Tree, from: string, to: string): { up: Node[]; down: Node[]; top: Node } {
  const a = chain(t, from);
  const b = chain(t, to);
  let k = 0;
  while (k < a.length && k < b.length && a[k]!.id === b[k]!.id) k++;
  return { up: a.slice(k).reverse(), down: b.slice(k), top: a[k - 1]! };
}
export interface Step {
  /** Teil des Pfads, wie er dasteht. */
  part: string;
  /** Eintrag nach dem Schritt; `null`, wenn es ihn nicht gibt. */
  at: string | null;
  error?: 'missing' | 'file';
}
/** Pfad vom Ordner `from` aus Schritt für Schritt gehen; nach einem Fehler ist Schluss. */
export function walk(t: Tree, from: string, path: string, lang: Lang): Step[] {
  const s = path.trim();
  if (!s) return [];
  const steps: Step[] = [];
  let at = nodeOr(t, folderOf(t, from));
  if (s.startsWith('/')) {
    at = nodeOr(t, ROOT);
    steps.push({ part: '/', at: ROOT });
  }
  for (const part of s.split('/').filter((x) => x !== '')) {
    if (!at.folder) return [...steps, { part, at: null, error: 'file' }];
    const next = part === '.' ? at : part === '..' ? nodeOr(t, at.parent ?? ROOT) : childrenOf(t, at.id).find((n) => n.name[lang] === part);
    if (!next) return [...steps, { part, at: null, error: 'missing' }];
    at = next;
    steps.push({ part, at: at.id });
  }
  return steps;
}
/** Wohin ein Pfad führt; `null`, wenn er ins Leere geht. */
export function resolve(t: Tree, from: string, path: string, lang: Lang): string | null {
  const steps = walk(t, from, path, lang);
  return steps.length ? steps.at(-1)!.at : folderOf(t, from);
}
/** Letzten Teil eines Pfads entfernen (Knopf „Zurück“). */
export function dropLast(path: string): string {
  const parts = path.replace(/\/+$/, '').split('/');
  parts.pop();
  const rest = parts.join('/');
  return rest === '' && path.startsWith('/') && path !== '/' ? '/' : rest;
}
/** Einen Teil anhängen. */
export const addPart = (path: string, part: string): string => (path === '' || path.endsWith('/') ? path + part : `${path}/${part}`);

/* ---------------- Verschieben und Kopieren ---------------- */
export const canMove = (t: Tree, id: string, to: string): boolean => {
  const n = byId(t, id);
  const target = byId(t, to);
  if (!n || !target?.folder || n.id === ROOT || chain(t, to).some((x) => x.id === id)) return false;
  return !childrenOf(t, to).some((x) => x.id !== id && x.name.de === n.name.de);
};
/** Kopien tragen das Kürzel mit einem Strich. */
export const copyId = (id: string): string => `${id}'`;
export function transfer(t: Tree, id: string, to: string, copy: boolean): Tree {
  if (!canMove(t, id, to) || (copy && byId(t, id)!.parent === to)) return t;
  const moved = [byId(t, id)!, ...below(t, id)].map((n) => ({
    ...n,
    id: copy ? copyId(n.id) : n.id,
    parent: n.id === id ? to : copy ? copyId(n.parent!) : n.parent,
  }));
  const rest = copy ? [...t] : t.filter((n) => !moved.some((m) => m.id === n.id));
  // Der neue Eintrag steht im Zielordner an letzter Stelle
  const last = [byId(rest, to)!, ...below(rest, to)].at(-1)!;
  const i = rest.findIndex((n) => n.id === last.id) + 1;
  return [...rest.slice(0, i), ...moved, ...rest.slice(i)];
}

/* ---------------- Dateitypen ---------------- */
export const TYPES = ['doc', 'bild', 'ton', 'video', 'prog', 'archiv'] as const;
export type FileType = (typeof TYPES)[number];
const ENDINGS: Record<FileType, readonly string[]> = {
  doc: ['txt', 'pdf', 'docx', 'odt', 'html'],
  bild: ['jpg', 'png', 'svg', 'gif', 'webp'],
  ton: ['mp3', 'wav', 'ogg'],
  video: ['mp4', 'webm', 'mov'],
  prog: ['exe', 'py', 'apk'],
  archiv: ['zip', '7z', 'rar'],
};
/** Endung: alles nach dem letzten Punkt; ein Punkt ganz vorn zählt nicht. */
export function endingOf(name: string): string {
  const i = name.lastIndexOf('.');
  return i > 0 ? name.slice(i + 1).toLowerCase() : '';
}
export const typeOf = (name: string): FileType | null => TYPES.find((k) => ENDINGS[k].includes(endingOf(name))) ?? null;
export const endingsOf = (type: FileType): readonly string[] => ENDINGS[type];
