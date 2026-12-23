/** Links auflösen: Vom Ordner der aktuellen Seite aus Schritt für Schritt zum Ziel. */
import { FILES, type FileEntry } from './data';

export type StepKind = 'root' | 'up' | 'into' | 'here' | 'file';
export interface Step {
  kind: StepKind;
  /** Geschriebener Teil des Pfads. */
  part: string;
  /** Ordner nach dem Schritt ('' = Hauptordner). */
  folder: string;
}
export type LinkState = 'ok' | 'folder' | 'missing' | 'case' | 'above' | 'external' | 'anchor' | 'empty';
export interface LinkResult {
  state: LinkState;
  steps: Step[];
  /** Gefundene Datei. */
  file: FileEntry | null;
  /** Teil des Pfads, bei dem es scheitert. */
  bad: string;
}
const folderOf = (path: string): string => path.split('/').slice(0, -1).join('/');
const join = (folder: string, name: string): string => (folder ? `${folder}/${name}` : name);

export function resolveLink(from: string, href: string): LinkResult {
  const raw = href.trim();
  const none = { steps: [], file: null, bad: '' };
  if (!raw) return { ...none, state: 'empty' };
  if (/^[a-z]+:/i.test(raw)) return { ...none, state: 'external' };
  const path = raw.split('#')[0]!;
  if (!path) return { ...none, state: 'anchor' };
  const steps: Step[] = [];
  let folder = folderOf(from);
  if (path.startsWith('/')) {
    folder = '';
    steps.push({ kind: 'root', part: '/', folder });
  }
  const parts = path.split('/').filter((p) => p !== '');
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]!;
    if (part === '.') {
      steps.push({ kind: 'here', part, folder });
      continue;
    }
    if (part === '..') {
      if (!folder) return { state: 'above', steps, file: null, bad: part };
      folder = folderOf(folder);
      steps.push({ kind: 'up', part, folder });
      continue;
    }
    const at = join(folder, part);
    const hit = FILES.find((f) => f.path === at);
    const last = i === parts.length - 1;
    if (!hit || (!last && hit.kind !== 'folder') || (last && hit.kind !== 'folder' && path.endsWith('/'))) {
      const close = FILES.some((f) => f.path.toLowerCase() === at.toLowerCase());
      return { state: !hit && close ? 'case' : 'missing', steps, file: null, bad: part };
    }
    if (hit.kind === 'folder') {
      folder = at;
      steps.push({ kind: 'into', part, folder });
    } else {
      steps.push({ kind: 'file', part, folder });
      return { state: 'ok', steps, file: hit, bad: '' };
    }
  }
  return { state: 'folder', steps, file: null, bad: '' };
}
/** Kürzester relativer Pfad von einer Seite zu einer Datei. */
export function relativePath(from: string, to: string): string {
  const a = folderOf(from).split('/').filter(Boolean);
  const b = to.split('/');
  let k = 0;
  while (k < a.length && k < b.length - 1 && a[k] === b[k]) k++;
  return [...a.slice(k).map(() => '..'), ...b.slice(k)].join('/');
}
