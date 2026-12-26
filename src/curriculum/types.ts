import type { Localized } from '../i18n/config';

export type SubjectId = 'mathematik' | 'physik' | 'chemie' | 'informatik' | 'biologie';

/** "ready" = umgesetzt und spielbar, "planned" = im Lehrplan eingetragen, noch nicht gebaut. */
export type SimStatus = 'ready' | 'planned';

/** Vorschaubild auf Karten (siehe components/SimThumb.astro). */
export type Thumb =
  | 'line'
  | 'parabola'
  | 'sine'
  | 'unit-circle'
  | 'thales'
  | 'binomial'
  | 'pythagoras'
  | 'frequency'
  | 'doors'
  | 'monte-carlo'
  | 'secant'
  | 'galton'
  | 'fraction'
  | 'circle-pi'
  | 'growth'
  | 'riemann'
  | 'projectile'
  | 'pendulum'
  | 'coaster'
  | 'refraction'
  | 'generic';

/** Klassenstufen von–bis. Werte über 13 stehen für die Universität. */
export type GradeSpan = readonly [from: number, to: number];

export interface SimulationMeta {
  /** Eindeutige, stabile ID (wird auch als Ordnername der Umsetzung genutzt). */
  id: string;
  status: SimStatus;
  title: Localized;
  /** Ein bis zwei Sätze für Karten und Suchergebnisse. */
  summary?: Localized;
  /** URL-Segment je Sprache. Pflicht für fertige Simulationen. */
  slug?: Localized;
  grades: GradeSpan;
  /** Auch für die Universität geeignet. */
  uni?: boolean;
  /** IDs aus curriculum/kmk.ts. */
  kmk?: string[];
  /** Zusätzliche Suchbegriffe. */
  keywords?: Localized<string[]>;
  thumb?: Thumb;
  /**
   * Beitrag aus der Community (Pull Request von außen). Fehlt das Feld, ist es
   * eine offizielle, von Scitura fachlich geprüfte Simulation. Community-
   * Simulationen sind technisch geprüft (Tests, Sicherheit), aber noch nicht
   * fachlich; nach der fachlichen Prüfung fällt das Feld weg. Ablauf:
   * CONTRIBUTING.md.
   */
  community?: {
    /** Name oder GitHub-Name der Person, die die Simulation gebaut hat. */
    author: string;
    /** Adresse des Pull Requests oder Profils (optional). */
    url?: string;
  };
}

export interface Topic {
  id: string;
  title: Localized;
  grades: GradeSpan;
  simulations: SimulationMeta[];
}

export interface Area {
  id: string;
  slug: Localized;
  title: Localized;
  description: Localized;
  /** weitere Suchbegriffe für alle Simulationen des Bereichs (z. B. „Stochastik“ für „Daten und Zufall“) */
  searchAliases?: Localized;
  grades: GradeSpan;
  kmk: string[];
  topics: Topic[];
}

export interface Subject {
  id: SubjectId;
  slug: Localized;
  title: Localized;
  description: Localized;
  status: 'active' | 'planned';
  /**
   * Fach im Aufbau, noch nicht öffentlich: Seiten werden gebaut und sind über den
   * direkten Link erreichbar, tragen aber `noindex` und stehen nirgends (Kopfleiste,
   * Startseite, Katalog, Suche, Fußzeile, Kontaktformular, Sitemap, Zahlen).
   */
  hidden?: boolean;
  areas: Area[];
}

/** Simulation mit ihrer Position im Lehrplan. */
export interface SimulationEntry extends SimulationMeta {
  subject: SubjectId;
  area: string;
  topic: string;
}
