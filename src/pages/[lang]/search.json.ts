/**
 * Suchindex für die Schnellsuche (Lupe in der Kopfleiste, Suchfeld auf der Startseite):
 * alle fertigen Simulationen einer Sprache mit Titel, Fach/Klassen, Adresse und Suchtext.
 * Wird erst beim Öffnen der Suche geladen (gzip etwa 15 KB) und vom Service Worker zwischengespeichert.
 */
import type { APIRoute } from 'astro';
import { getSubject, readySimulations } from '../../curriculum';
import { LANGS, type Lang } from '../../i18n/config';
import { formatGrades } from '../../i18n/utils';
import { byShowcase } from '../../lib/home/showcase';
import { href } from '../../lib/routes';
import { simSearchParts } from '../../lib/sim-search-text';

export function getStaticPaths() {
  return LANGS.map((lang) => ({ params: { lang } }));
}

export interface SearchEntry {
  /** Titel */
  t: string;
  /** Fach · Klassen */
  m: string;
  /** Adresse */
  h: string;
  /** Fach (für die Suche auf den Fachseiten) */
  f: string;
  /** Stichwörter (eigene Rangstufe in der Trefferliste); als Liste, weil manche „·“ enthalten („F = m · a“) */
  k: string[];
  /** weiterer Suchtext (Kurzbeschreibung, Bereich, Fach, Klassen) – wie im Katalog */
  s: string;
  /** Klassenstufen von–bis (für „Klasse 8“ usw.) */
  g: [number, number];
}

export const GET: APIRoute = ({ params }) => {
  const lang = params.lang as Lang;
  // eindrucksvollste zuerst – bei gleich guten Treffern stehen sie oben
  const entries: SearchEntry[] = byShowcase(readySimulations()).map((sim) => {
    const subject = getSubject(sim.subject);
    const parts = simSearchParts(sim, lang);
    return {
      t: parts.title,
      m: `${subject.title[lang]} · ${formatGrades(lang, sim.grades, sim.uni)}`,
      h: href(lang, { kind: 'simulation', id: sim.id }),
      f: sim.subject,
      k: parts.keywords,
      s: parts.rest,
      g: parts.grades,
    };
  });
  return new Response(JSON.stringify(entries), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
