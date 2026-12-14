import { allSimulations, getArea, getSimulation, getSubject, SUBJECTS } from '../curriculum';
import { getCurriculum, getCurriculumGrade, STATE_CURRICULA } from '../curriculum/lehrplaene';
import type { SubjectId } from '../curriculum/types';
import { LANGS, type Lang, type Localized } from '../i18n/config';
import { COURSES, getCourse, getLesson, lessonsOf } from '../kurse';
import { GAMES, getGame } from '../spiele';
import { curriculumFor, regionIds } from './region';

/**
 * Alle Seiten der Website und ihre (sprachabhängigen) Adressen.
 *
 * Seiten werden über eine `Route` beschrieben statt über feste Pfade. So kann
 * der Sprachumschalter zu jeder Seite die passende Übersetzung finden und
 * Links bleiben korrekt, wenn sich Slugs ändern.
 */
export type InfoPageId = 'teachers' | 'about' | 'contribute' | 'contact' | 'imprint' | 'privacy';

export type Route =
  | { kind: 'home' }
  | { kind: 'catalog' }
  | { kind: 'page'; page: InfoPageId }
  | { kind: 'subject'; subject: SubjectId }
  | { kind: 'area'; subject: SubjectId; area: string }
  | { kind: 'simulation'; id: string }
  /** Länder-Lehrplan: Übersicht aller Jahrgangsstufen */
  | { kind: 'curriculum'; curriculum: string }
  /** Länder-Lehrplan: eine Jahrgangsstufe */
  | { kind: 'grade'; curriculum: string; grade: number }
  /** Kurs (z. B. KI-Abenteuer): Karte mit allen Lektionen */
  | { kind: 'course'; course: string }
  /** Eine Lektion eines Kurses */
  | { kind: 'lesson'; course: string; lesson: string }
  /** Kleines Spiel (z. B. Zahlenfabrik) */
  | { kind: 'game'; game: string };

export const INFO_PAGES: Record<InfoPageId, Localized> = {
  teachers: { de: 'lehrkraefte', en: 'teachers' },
  about: { de: 'ueber', en: 'about' },
  contribute: { de: 'mitmachen', en: 'contribute' },
  contact: { de: 'kontakt', en: 'contact' },
  imprint: { de: 'impressum', en: 'imprint' },
  privacy: { de: 'datenschutz', en: 'privacy' },
};

export const CATALOG_SLUG: Localized = { de: 'simulationen', en: 'simulations' };

/** URL-Segment einer Jahrgangsstufe, z. B. "jahrgangsstufe-7" / "grade-7", bei einer Stufe "jahrgangsstufe-5-6". */
export function gradeSlug(lang: Lang, grade: number, toGrade?: number): string {
  const n = toGrade !== undefined && toGrade !== grade ? `${grade}-${toGrade}` : String(grade);
  return lang === 'de' ? `jahrgangsstufe-${n}` : `grade-${n}`;
}

/** Pfadsegmente einer Route (ohne Sprache und ohne Basis-Pfad). */
export function routeSegments(lang: Lang, route: Route): string[] {
  switch (route.kind) {
    case 'home':
      return [];
    case 'catalog':
      return [CATALOG_SLUG[lang]];
    case 'page':
      return [INFO_PAGES[route.page][lang]];
    case 'subject':
      return [getSubject(route.subject).slug[lang]];
    case 'area':
      return [getSubject(route.subject).slug[lang], getArea(route.subject, route.area).slug[lang]];
    case 'curriculum': {
      const curriculum = getCurriculum(route.curriculum);
      return [getSubject(curriculum.subject).slug[lang], curriculum.slug[lang]];
    }
    case 'grade': {
      const curriculum = getCurriculum(route.curriculum);
      const stage = getCurriculumGrade(route.curriculum, route.grade);
      return [getSubject(curriculum.subject).slug[lang], curriculum.slug[lang], gradeSlug(lang, stage.grade, stage.toGrade)];
    }
    case 'course':
      return [getCourse(route.course).slug[lang]];
    case 'game':
      return [getGame(route.game).slug[lang]];
    case 'lesson':
      return [getCourse(route.course).slug[lang], getLesson(route.course, route.lesson).slug[lang]];
    case 'simulation': {
      const sim = getSimulation(route.id);
      if (!sim.slug) throw new Error(`Simulation ${sim.id} hat keinen Slug (nur fertige Simulationen haben eine Seite).`);
      return [getSubject(sim.subject).slug[lang], getArea(sim.subject, sim.area).slug[lang], sim.slug[lang]];
    }
  }
}

/** Pfad relativ zur Website-Wurzel, z. B. "/de/mathematik/". */
export function routePath(lang: Lang, route: Route): string {
  const segments = [lang, ...routeSegments(lang, route)];
  return `/${segments.join('/')}/`;
}

/** Link mit Basis-Pfad (für GitHub Pages o. Ä.). */
export function href(lang: Lang, route: Route): string {
  return withBase(routePath(lang, route));
}

/** Adressen dieser Route in allen Sprachen (für Sprachumschalter und hreflang). */
export function alternates(route: Route): Record<Lang, string> {
  return Object.fromEntries(LANGS.map((l) => [l, href(l, route)])) as Record<Lang, string>;
}

/** Stellt einem Pfad den konfigurierten Basis-Pfad voran. */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

/**
 * Länderansicht einer Fachseite als Teilseite (nur der Abschnitt „Nach Jahrgangsstufe“
 * eines Bundeslands). Die Fachseite lädt sie nach, sobald ein Land gewählt ist –
 * statt alle 16 Länder vorzurendern (das machte die Fachseiten über 2 MB groß).
 * Kein eigener `Route`-Eintrag: Die Teilseiten sind keine Seiten zum Aufrufen
 * (noindex, ohne Kopfleiste) und stehen weder in der Sitemap noch im Sprachumschalter.
 */
export const REGION_PART_SEGMENT: Localized = { de: 'land', en: 'state' };

/** Pfadsegmente der Länderansicht (ohne Sprache), z. B. ["mathematik", "land", "bayern"]. */
export function regionPartSegments(lang: Lang, subject: SubjectId, region: string): string[] {
  return [getSubject(subject).slug[lang], REGION_PART_SEGMENT[lang], region];
}

/** Adresse der Länderansicht mit Basis-Pfad, z. B. "/de/mathematik/land/bayern/". */
export function regionPartHref(lang: Lang, subject: SubjectId, region: string): string {
  return withBase(`/${[lang, ...regionPartSegments(lang, subject, region)].join('/')}/`);
}

/**
 * Alle Länderansichten, die gebaut werden: je Fach mit fertigen Simulationen
 * jedes Land, das für dieses Fach einen Lehrplan hat (in jeder Sprache).
 */
export function allRegionParts(): { subject: SubjectId; region: string }[] {
  const ready = new Set(allSimulations().filter((s) => s.status === 'ready').map((s) => s.subject));
  return SUBJECTS.filter((subject) => ready.has(subject.id)).flatMap((subject) =>
    regionIds()
      .filter((region) => curriculumFor(subject.id, region))
      .map((region) => ({ subject: subject.id, region })),
  );
}

/** Alle Routen außer der Startseite – Grundlage für `getStaticPaths`. */
export function allRoutes(): Route[] {
  const routes: Route[] = [{ kind: 'catalog' }];
  for (const page of Object.keys(INFO_PAGES) as InfoPageId[]) routes.push({ kind: 'page', page });
  for (const subject of SUBJECTS) {
    routes.push({ kind: 'subject', subject: subject.id });
    for (const area of subject.areas) routes.push({ kind: 'area', subject: subject.id, area: area.id });
  }
  for (const sim of allSimulations()) if (sim.status === 'ready') routes.push({ kind: 'simulation', id: sim.id });
  for (const game of GAMES) routes.push({ kind: 'game', game: game.id });
  for (const course of COURSES) {
    routes.push({ kind: 'course', course: course.id });
    for (const lesson of lessonsOf(course)) if (lesson.status === 'ready') routes.push({ kind: 'lesson', course: course.id, lesson: lesson.id });
  }
  for (const curriculum of STATE_CURRICULA) {
    routes.push({ kind: 'curriculum', curriculum: curriculum.id });
    for (const grade of curriculum.grades) routes.push({ kind: 'grade', curriculum: curriculum.id, grade: grade.grade });
  }
  return routes;
}
