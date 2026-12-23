/**
 * Arbeitsspeicher und Massenspeicher: Ein Text wird geöffnet, ergänzt und gespeichert.
 * Der Ablauf steht als Buchstabenfolge im Link und wird jedes Mal neu durchgerechnet.
 */
export const DOC_START = 3;
export const DOC_MAX = 9;
export const MAX_ACTIONS = 24;
/** ö(o)ffnen, tippen, speichern, Strom aus, Strom an. */
export const ACTIONS = ['o', 't', 's', 'x', 'e'] as const;
export type Action = (typeof ACTIONS)[number];

export interface Machine {
  on: boolean;
  /** Wörter im Arbeitsspeicher; `null` = Text nicht geöffnet. */
  ram: number | null;
  /** Wörter auf dem Massenspeicher. */
  disk: number;
  /** Beim letzten Ausschalten verlorene Wörter. */
  lost: number;
}
export const FRESH: Machine = { on: true, ram: null, disk: DOC_START, lost: 0 };

/** Ist die Aktion gerade möglich? */
export function can(m: Machine, a: Action): boolean {
  if (a === 'e') return !m.on;
  if (!m.on) return false;
  if (a === 'x') return true;
  if (a === 'o') return m.ram === null;
  return m.ram !== null && (a === 's' ? m.ram !== m.disk : m.ram < DOC_MAX);
}
export function act(m: Machine, a: Action): Machine {
  if (!can(m, a)) return m;
  switch (a) {
    case 'o':
      return { ...m, ram: m.disk, lost: 0 };
    case 't':
      return { ...m, ram: m.ram! + 1, lost: 0 };
    case 's':
      return { ...m, disk: m.ram!, lost: 0 };
    case 'x':
      return { ...m, on: false, ram: null, lost: m.ram === null ? 0 : m.ram - m.disk };
    case 'e':
      return { ...m, on: true };
  }
}
/** Ablauf lesen: Unbekannte und gerade unmögliche Zeichen fallen weg. */
export function readRun(code: string): { run: Action[]; state: Machine; before: Machine } {
  const run: Action[] = [];
  let state = FRESH;
  let before = FRESH;
  for (const c of code.slice(0, MAX_ACTIONS)) {
    const a = ACTIONS.find((k) => k === c);
    if (!a || !can(state, a)) continue;
    run.push(a);
    before = state;
    state = act(state, a);
  }
  return { run, state, before };
}
/** Wörter, die nur im Arbeitsspeicher stehen. */
export const unsaved = (m: Machine): number => (m.ram === null ? 0 : m.ram - m.disk);

/* ---------------- Platz und Ladezeit ---------------- */
export const PROGRAMS = ['b', 'w', 'm', 'v', 'g'] as const;
export type Program = (typeof PROGRAMS)[number];
/** Bedarf in GB (gerundete, erfundene Werte in üblicher Größe). */
export const NEED: Record<Program, number> = { b: 3, w: 1, m: 1, v: 6, g: 8 };
export const SYSTEM = 3;
export const RAM_SIZES = [4, 8, 16, 32] as const;
export const DRIVES = ['hdd', 'ssd', 'nvme'] as const;
export type Drive = (typeof DRIVES)[number];
/** Datenrate in MB pro Sekunde. */
export const RATE: Record<Drive, number> = { hdd: 150, ssd: 500, nvme: 3000 };

export const readOpen = (code: string): Program[] => PROGRAMS.filter((p) => code.includes(p));
/** Programm öffnen oder schließen; die Reihenfolge im Link ist fest. */
export function toggle(code: string, p: string): string {
  const open = readOpen(code);
  return PROGRAMS.filter((q) => (q === p ? !open.includes(q) : open.includes(q))).join('');
}
export interface Load {
  open: readonly Program[];
  ram: number;
  drive: Drive;
  /** Bedarf mit System in GB. */
  need: number;
  free: number;
  /** Ausgelagert auf den Massenspeicher in GB. */
  swap: number;
}
export function loadOf(code: string, ram: number, drive: string): Load {
  const open = readOpen(code);
  const need = SYSTEM + open.reduce((a, p) => a + NEED[p], 0);
  return { open, ram, drive: DRIVES.find((d) => d === drive) ?? 'ssd', need, free: Math.max(0, ram - need), swap: Math.max(0, need - ram) };
}
/** Ladezeit in Sekunden für `gb` Gigabyte (1 GB = 1000 MB). */
export const seconds = (gb: number, d: Drive): number => (gb * 1000) / RATE[d];
