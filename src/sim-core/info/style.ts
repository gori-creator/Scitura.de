/**
 * Gemeinsame Gestaltung der Informatik-Simulationen: Rollen (aktuell,
 * verglichen, getauscht, fertig, Fehler) mit Farbe UND Form, Schriften.
 *
 * Jede Rolle hat ein Zeichen und eine Linienart, damit sie nie nur über die
 * Farbe zu erkennen ist (docs/agenten/QUALITAET-INFORMATIK.md, Abschnitt 4).
 */
import type { Lang } from '../../i18n/config';
import type { Theme } from '../theme';

/** Schrift für Code, Bits und Tabellenwerte (System-Monospace, keine Webfonts). */
export const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

export function monoFont(size: number, weight: 400 | 600 | 700 = 400): string {
  return `${weight} ${Math.max(11, Math.round(size))}px ${MONO_FONT}`;
}

export type Role = 'current' | 'compare' | 'swap' | 'done' | 'error';

export const ROLES: readonly Role[] = ['current', 'compare', 'swap', 'done', 'error'];

export interface RoleStyle {
  /** Index in `theme.series`. */
  series: number;
  /** Zeichen über dem Element. */
  mark: string;
  /** Strichmuster des Rahmens ([] = durchgezogen). */
  dash: number[];
  /** Rahmenbreite. */
  line: number;
  de: string;
  en: string;
}

/**
 * Feste Zuordnung für alle Informatik-Simulationen:
 * - aktuell: blau, Dreieck ▼, durchgezogen
 * - verglichen: orange, „?“, gestrichelt
 * - getauscht: lila, „⇄“, doppelt so dick
 * - fertig: grün, „✓“, durchgezogen
 * - Fehler: rot, „✗“, dick
 */
export const ROLE_STYLE: Record<Role, RoleStyle> = {
  current: { series: 0, mark: '▼', dash: [], line: 2.5, de: 'aktuell', en: 'current' },
  compare: { series: 3, mark: '?', dash: [5, 3], line: 2.5, de: 'verglichen', en: 'compared' },
  swap: { series: 4, mark: '⇄', dash: [], line: 4, de: 'getauscht', en: 'swapped' },
  done: { series: 2, mark: '✓', dash: [], line: 2, de: 'fertig', en: 'done' },
  error: { series: 1, mark: '✗', dash: [2, 2], line: 4, de: 'Fehler', en: 'error' },
};

export function roleColor(theme: Theme, role: Role): string {
  return theme.series[ROLE_STYLE[role].series]!;
}

export function roleLabel(role: Role, lang: Lang): string {
  return ROLE_STYLE[role][lang];
}
