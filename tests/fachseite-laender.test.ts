import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allSimulations, SUBJECTS } from '../src/curriculum';
import { STATE_CURRICULA } from '../src/curriculum/lehrplaene';
import { LANGS } from '../src/i18n/config';
import { t } from '../src/i18n/utils';
import { curriculumFor, regionBadgeAttrs, regionBadgeTexts, regionCss, regionGradeLabels, regionIdOf, regionIds, regionsOf } from '../src/lib/region';
import { allRegionParts, REGION_PART_SEGMENT, regionPartHref, regionPartSegments, routePath } from '../src/lib/routes';

/**
 * Fachseiten laden die Länderansicht („Nach Jahrgangsstufe (Land)“) erst nach, wenn ein
 * Land gewählt ist (Teilseiten /<sprache>/<fach>/land/<land>/). Vorher standen alle
 * 16 Länder vorgerendert auf der Seite (Mathe über 2 MB, 23 000 Elemente).
 */
describe('Fachseiten: Länderansicht als Teilseite', () => {
  const subjectsWithReady = new Set(allSimulations().filter((s) => s.status === 'ready').map((s) => s.subject));

  it('baut für jedes Fach mit fertigen Simulationen jedes Land mit Lehrplan', () => {
    const parts = allRegionParts();
    const expected = STATE_CURRICULA.filter((c) => subjectsWithReady.has(c.subject)).map((c) => `${c.subject}/${regionIdOf(c)}`);
    expect(new Set(parts.map((p) => `${p.subject}/${p.region}`))).toEqual(new Set(expected));
    for (const { subject, region } of parts) expect(curriculumFor(subject, region)).toBeDefined();
  });

  it('hat eindeutige Adressen, die mit keinem Themenbereich zusammenfallen', () => {
    for (const lang of LANGS) {
      const paths = allRegionParts().map(({ subject, region }) => regionPartHref(lang, subject, region));
      expect(new Set(paths).size).toBe(paths.length);
      for (const subject of SUBJECTS) {
        expect(subject.areas.map((a) => a.slug[lang])).not.toContain(REGION_PART_SEGMENT[lang]);
      }
    }
    expect(regionPartSegments('de', 'mathematik', 'bayern')).toEqual(['mathematik', 'land', 'bayern']);
    expect(regionPartHref('de', 'mathematik', 'bayern').endsWith('/de/mathematik/land/bayern/')).toBe(true);
    expect(regionPartHref('en', 'physik', 'bayern').endsWith(`${routePath('en', { kind: 'subject', subject: 'physik' })}state/bayern/`)).toBe(true);
  });

  it('rendert auf der Fachseite nur Platzhalter, nicht die Länderansichten', () => {
    const view = readFileSync('src/views/SubjectView.astro', 'utf8');
    expect(view).toContain('data-region-slot');
    expect(view).not.toContain('RegionSubjectSection');
    expect(view).not.toContain('groupByCurriculumGrade');
    // Die Teilseite enthält den Abschnitt, den das Skript der Fachseite sucht
    expect(readFileSync('src/components/RegionSubjectSection.astro', 'utf8')).toContain('data-region-part={region.id}');
    expect(view).toContain('[data-region-part=');
  });

  it('Service Worker holt nachgeladene Teilseiten zuerst aus dem Netz', () => {
    const sw = readFileSync('tooling/service-worker.mjs', 'utf8');
    expect(sw).toMatch(/request\.mode === 'navigate' \|\| \(request\.headers\.get\('Accept'\) \|\| ''\)\.includes\('text\/html'\)/);
    expect(readFileSync('src/views/SubjectView.astro', 'utf8')).toContain("Accept: 'text/html'");
  });
});

describe('Kartenetikett Bundesland (ein Element für alle Länder)', () => {
  it('liefert je Land die Stufen wie bisher im Etikett', () => {
    for (const sim of allSimulations().filter((s) => s.status === 'ready')) {
      const attrs = regionBadgeAttrs(sim.id);
      for (const id of regionIds()) {
        const grades = regionGradeLabels(sim.id, id);
        if (grades.length === 0) {
          expect(attrs[`data-rg-${id}`]).toBeUndefined();
          expect(attrs[`data-rgs-${id}`]).toBeUndefined();
        } else if (grades.length === 1) expect(attrs[`data-rg-${id}`]).toBe(grades[0]);
        else expect(attrs[`data-rgs-${id}`]).toBe(grades.join(', '));
      }
    }
  });

  it('setzt aus Text davor, Stufen und Text danach dasselbe Etikett zusammen wie t()', () => {
    for (const lang of LANGS) {
      const texts = regionBadgeTexts(lang);
      for (const region of regionsOf(lang)) {
        const text = texts[region.id]!;
        expect(text.one.join('5/6')).toBe(t(lang, 'region.cardGrade', { state: region.name[lang], grades: '5/6' }));
        expect(text.many.join('5, 6')).toBe(t(lang, 'region.cardGrades', { state: region.name[lang], grades: '5, 6' }));
      }
    }
  });

  it('erzeugt CSS, das das Etikett nur beim gewählten Land zeigt', () => {
    const css = regionCss(regionIds(), regionBadgeTexts('de'));
    expect(css).toContain('[data-region-badge]{display:none}');
    expect(css).toContain(':root[data-region="bayern"] [data-rg-bayern],:root[data-region="bayern"] [data-rgs-bayern]{display:inline-flex}');
    expect(css).toContain(':root[data-region="bayern"] [data-rg-bayern]::before{content:"Bayern: Jgst. " attr(data-rg-bayern) ""}');
    expect(css).not.toContain('</');
    // ohne Texte (z. B. Tests) keine Etikett-Regeln
    expect(regionCss(regionIds())).not.toContain('data-rg-');
  });
});
