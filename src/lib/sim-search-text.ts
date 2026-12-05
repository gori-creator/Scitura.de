/**
 * Suchtext einer Simulation – eine Quelle für den Schnellsuch-Index (`/<lang>/search.json`)
 * und die Karten im Katalog (`data-search`). So findet „Alle Treffer anzeigen“ im Katalog
 * genau dasselbe wie die Schnellsuche (vorher fehlten im Katalog Bereich und Klassen,
 * z. B. „Optik“ oder „Analysis“ fanden dort nichts).
 */
import { getArea, getSubject } from '../curriculum';
import type { SimulationEntry } from '../curriculum/types';
import type { Lang } from '../i18n/config';
import { formatGrades } from '../i18n/utils';

export interface SimSearchParts {
  /** Titel */
  title: string;
  /** Stichwörter */
  keywords: string[];
  /** weiterer Suchtext: Kurzbeschreibung, Bereich (mit Suchbegriffen), Fach, Klassen */
  rest: string;
  /** Klassenstufen von–bis (Uni zählt bis 14) */
  grades: [number, number];
}

export function simSearchParts(sim: SimulationEntry, lang: Lang): SimSearchParts {
  const subject = getSubject(sim.subject);
  let area = '';
  try {
    const a = getArea(sim.subject, sim.area);
    // Bereichsname und weitere Suchbegriffe des Bereichs („Stochastik“)
    area = [a.title[lang], a.searchAliases?.[lang] ?? ''].join(' ').trim();
  } catch {
    area = '';
  }
  return {
    title: sim.title[lang],
    keywords: [...(sim.keywords?.[lang] ?? [])],
    rest: [sim.summary?.[lang] ?? '', area, subject.title[lang], formatGrades(lang, sim.grades, sim.uni)].join(' '),
    grades: [sim.grades[0], sim.uni ? Math.max(sim.grades[1], 14) : sim.grades[1]],
  };
}

/** Ganzer Suchtext (Titel, Stichwörter, Rest) in einem String. */
export function simSearchText(sim: SimulationEntry, lang: Lang): string {
  const p = simSearchParts(sim, lang);
  return [p.title, ...p.keywords, p.rest].join(' ');
}
