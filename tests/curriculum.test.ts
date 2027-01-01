import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allSimulations, getSimulation, readySimulations, SUBJECTS } from '../src/curriculum';
import { getKmkStandard } from '../src/curriculum/kmk';
import { getCurriculum, getCurriculumGrade, gradeLabel, sameUnitElsewhere, simulationsOfGrade, STATE_CURRICULA, unitsOf } from '../src/curriculum/lehrplaene';
import { LANGS } from '../src/i18n/config';
import { allRoutes, routePath } from '../src/lib/routes';
import { registry } from '../src/simulations/registry';

/**
 * Konsistenz-Prüfungen für den Lehrplan. Sie schlagen an, wenn beim Anlegen
 * neuer Simulationen etwas vergessen wurde.
 */
describe('Lehrplan', () => {
  it('hat eindeutige IDs für Simulationen', () => {
    const ids = allSimulations().map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('hat eindeutige IDs für Bereiche und Themen', () => {
    for (const subject of SUBJECTS) {
      const areas = subject.areas.map((a) => a.id);
      expect(new Set(areas).size, subject.id).toBe(areas.length);
      for (const area of subject.areas) {
        const topics = area.topics.map((t) => t.id);
        expect(new Set(topics).size, area.id).toBe(topics.length);
      }
    }
  });

  it('hat Texte in allen Sprachen', () => {
    for (const sim of allSimulations()) {
      for (const lang of LANGS) {
        expect(sim.title[lang].trim(), `${sim.id} (${lang})`).not.toBe('');
        if (sim.summary) expect(sim.summary[lang].trim(), `${sim.id} (${lang})`).not.toBe('');
      }
    }
  });

  it('hat gültige Klassenstufen', () => {
    for (const sim of allSimulations()) {
      const [from, to] = sim.grades;
      expect(from, sim.id).toBeGreaterThanOrEqual(5);
      expect(to, sim.id).toBeGreaterThanOrEqual(from);
      expect(to, sim.id).toBeLessThanOrEqual(14);
    }
  });

  it('verweist nur auf bekannte KMK-Standards', () => {
    const ids = [
      ...SUBJECTS.flatMap((s) => s.areas.flatMap((a) => a.kmk)),
      ...allSimulations().flatMap((s) => s.kmk ?? []),
    ];
    for (const id of ids) expect(getKmkStandard(id), id).toBeDefined();
  });
});

describe('Fertige Simulationen', () => {
  const ready = readySimulations();

  it('haben einen Slug, eine Kurzbeschreibung und ein Vorschaubild', () => {
    for (const sim of ready) {
      expect(sim.slug, sim.id).toBeDefined();
      expect(sim.summary, sim.id).toBeDefined();
      // Vorschaubild: eigene thumb.svg oder eine Vorlage aus `thumb`
      const own = existsSync(`src/simulations/${sim.subject}/${sim.id}/thumb.svg`);
      expect(own || sim.thumb !== undefined, sim.id).toBe(true);
    }
  });

  it('setzen bei eigener thumb.svg nicht zusätzlich die Platzhalter-Vorlage', () => {
    for (const sim of ready) {
      if (existsSync(`src/simulations/${sim.subject}/${sim.id}/thumb.svg`)) expect(sim.thumb, sim.id).not.toBe('generic');
    }
  });

  it('haben gültige eigene Vorschaubilder (thumb.svg)', () => {
    for (const sim of ready) {
      const file = `src/simulations/${sim.subject}/${sim.id}/thumb.svg`;
      if (!existsSync(file)) continue;
      const svg = readFileSync(file, 'utf8');
      expect(svg, file).toMatch(/^<svg[^>]*viewBox="0 0 320 180"/);
      expect(svg, `${file}: Farben nur über currentColor`).not.toMatch(/(fill|stroke|color)\s*[=:]\s*["']?\s*(#|rgb|hsl)/i);
      expect(svg, `${file}: keine Skripte, Texte oder externen Verweise`).not.toMatch(/<script|<text|href=|url\(/i);
    }
  });

  it('sind im Simulations-Verzeichnis registriert (und umgekehrt)', () => {
    // auch fertige Simulationen versteckter Fächer (Chemie im Aufbau) sind registriert
    const allReady = allSimulations().filter((s) => s.status === 'ready');
    expect(Object.keys(registry).sort()).toEqual(allReady.map((s) => s.id).sort());
  });

  it('haben deutsches Lernmaterial', () => {
    for (const sim of ready) {
      expect(existsSync(`src/content/simulations/de/${sim.id}.md`), sim.id).toBe(true);
    }
  });
});

describe('Routen', () => {
  it('erzeugen eindeutige Adressen in jeder Sprache', () => {
    for (const lang of LANGS) {
      const paths = allRoutes().map((r) => routePath(lang, r));
      expect(new Set(paths).size, lang).toBe(paths.length);
      for (const path of paths) expect(path).toMatch(/^\/[a-z]{2}\/[a-z0-9\-/]+\/$/);
    }
  });

  it('haben Inhalte für alle Infoseiten', () => {
    for (const page of ['teachers', 'about', 'imprint', 'privacy']) {
      expect(existsSync(`src/content/pages/de/${page}.md`), page).toBe(true);
    }
  });
});

describe('Sortierung', () => {
  it('ordnet Themen und Simulationen innerhalb eines Bereichs nach Klassenstufe', () => {
    for (const subject of SUBJECTS) {
      for (const area of subject.areas) {
        const topicStarts = area.topics.map((t) => t.grades[0]);
        expect(topicStarts, `${subject.id}/${area.id}`).toEqual([...topicStarts].sort((a, b) => a - b));
        for (const topic of area.topics) {
          const simStarts = topic.simulations.map((s) => s.grades[0]);
          expect(simStarts, `${area.id}/${topic.id}`).toEqual([...simStarts].sort((a, b) => a - b));
        }
      }
    }
  });
});

describe('Länder-Lehrpläne', () => {
  it.each(STATE_CURRICULA.map((c) => [c.id, c] as const))('%s verweist nur auf bekannte Simulationen', (_id, curriculum) => {
    for (const grade of curriculum.grades) {
      for (const unit of unitsOf(grade)) {
        for (const simId of unit.simulations ?? []) {
          expect(() => getSimulation(simId), `${grade.grade}/${unit.code}: ${simId}`).not.toThrow();
        }
      }
    }
  });

  it.each(STATE_CURRICULA.map((c) => [c.id, c] as const))('%s passt zu den Klassenstufen der Simulationen', (_id, curriculum) => {
    for (const grade of curriculum.grades) {
      for (const unit of unitsOf(grade)) {
        for (const simId of unit.simulations ?? []) {
          const sim = getSimulation(simId);
          // Stufe (z. B. 5/6) und Klassenstufen der Simulation müssen sich überschneiden
          const to = grade.toGrade ?? grade.grade;
          expect(sim.grades[0] <= to && grade.grade <= sim.grades[1], `${simId} in Jgst. ${gradeLabel(grade)} (${sim.grades.join('–')})`).toBe(true);
          expect(sim.subject, simId).toBe(curriculum.subject);
        }
      }
    }
  });

  it.each(STATE_CURRICULA.map((c) => [c.id, c] as const))('%s hat eindeutige, vollständige Lernbereiche', (_id, curriculum) => {
    const grades = curriculum.grades.map((g) => g.grade);
    expect(new Set(grades).size).toBe(grades.length);
    for (const grade of curriculum.grades) {
      expect(grade.sourceUrl).toMatch(/^https:\/\//);
      const codes = unitsOf(grade).map((u) => u.code);
      expect(new Set(codes).size, `Jgst. ${grade.grade}`).toBe(codes.length);
      for (const unit of grade.units) {
        // Unterbereiche tragen die Nummer des Lernbereichs: „1.2“ zu „1“ (Bayern) oder „3.1.1 (1)–(11)“ zu „3.1.1“ (Baden-Württemberg)
        for (const part of unit.parts ?? []) {
          expect(part.code.startsWith(`${unit.code}.`) || part.code.startsWith(`${unit.code} (`), part.code).toBe(true);
        }
        // Ein Lernbereich hat entweder Unterbereiche oder eigene Simulationen
        if (unit.parts) expect(unit.simulations, unit.code).toBeUndefined();
        for (const u of [unit, ...(unit.parts ?? [])]) {
          for (const lang of LANGS) expect(u.title[lang].trim(), u.code).not.toBe('');
        }
      }
    }
  });

  /**
   * Fertige Simulationen ohne Platz in einem Länder-Lehrplan, mit Grund. Alle
   * anderen müssen bei mindestens einer Jahrgangsstufe stehen – sonst findet man
   * sie nach Wahl des Bundeslands bei keinem Jahrgang.
   */
  const NOT_IN_CURRICULUM: Record<string, Record<string, string>> = {
    'thueringen-gymnasium-chemie': {
      radioaktivitaet: 'Radioaktivität kommt in den erfassten Lernbereichen nicht vor.',
      arzneimittel: 'Arzneimittel kommen in den erfassten Lernbereichen nicht vor.',
      boden: 'Bodenchemie und Düngung kommen in den erfassten Lernbereichen nicht vor.',
      fotometrie: 'Fotometrie (Lambert-Beer) wird in den erfassten Lernbereichen nicht genannt.',
      farbstoffe: 'Farbstoffe und Lichtabsorption kommen in den erfassten Lernbereichen nicht vor.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'schleswig-holstein-gymnasium-chemie': {
      stoffumwandlung: 'Die Stufen 5/6 stehen nur als Möglichkeit innerhalb des Blocks 7 bis 10; die Simulation ist für Klasse 5 und 6 gedacht.',
      'molares-volumen': 'Stoffmenge und molares Volumen kommen in Jahrgang 7 bis 10 nicht vor; Stöchiometrie steht erst in der Einführungsphase.',
      komplexe: 'Komplexverbindungen kommen in den erfassten Lernbereichen nicht vor.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'sachsen-anhalt-gymnasium-chemie': {
      massenspektrometrie: 'Massenspektrometrie und Isotopenmassen werden in den erfassten Lernbereichen nicht genannt.',
      stoffumwandlung: 'Der Chemie-Lehrplan beginnt in Jahrgang 7; die Simulation ist für Klasse 5 und 6 gedacht.',
      radioaktivitaet: 'Radioaktivität kommt in den erfassten Lernbereichen nicht vor.',
      atomspektren: 'Emissionsspektren und Energiestufen werden in den erfassten Lernbereichen nicht genannt.',
      nanomaterialien: 'Nanomaterialien stehen nur in Jahrgang 9; die Simulation ist für Klasse 10 bis 13 gedacht.',
      orbitalmodell: 'Orbitalmodell und Hybridisierung werden in den erfassten Lernbereichen nicht genannt.',
      eliminierung: 'Eliminierung steht nur in Jahrgang 9; die Simulation (Mechanismen E1/E2) ist für Klasse 11 bis 13 gedacht.',
      kohlenhydrate: 'Kohlenhydrate kommen in den erfassten Lernbereichen nicht vor.',
      arzneimittel: 'Arzneimittel kommen in den erfassten Lernbereichen nicht vor.',
      boden: 'Bodenchemie und Düngung kommen in den erfassten Lernbereichen nicht vor.',
      fotometrie: 'Fotometrie (Lambert-Beer) wird in den erfassten Lernbereichen nicht genannt.',
      farbstoffe: 'Farbstoffe und Lichtabsorption kommen in den erfassten Lernbereichen nicht vor.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'sachsen-gymnasium-chemie': {
      luft: 'Luft wird erst in Jahrgang 8 behandelt; die Simulation ist für Klasse 5 bis 7 gedacht.',
      naehrstoffe: 'Nährstoffe kommen erst in Jahrgang 10 vor; die Simulation ist für Klasse 5 bis 7 gedacht.',
      stoffumwandlung: 'Der Chemie-Lehrplan beginnt in Jahrgang 7; die Simulation ist für Klasse 5 und 6 gedacht.',
      'zellatmung-fotosynthese': 'Zellatmung und Fotosynthese kommen im Chemie-Lehrplan nicht vor (gehören ins Fach Biologie).',
      radioaktivitaet: 'Radioaktivität kommt in den erfassten Lernbereichen nicht vor.',
      rotkohl: 'Indikatoren kommen erst in Jahrgang 8 vor; die Simulation ist für Klasse 5 bis 7 gedacht.',
      tenside: 'Tenside werden in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      nachhaltigkeit: 'Energie- und Ökobilanzen (grüne Chemie) kommen in den erfassten Lernbereichen nicht vor.',
      boden: 'Bodenchemie und Düngung kommen in den erfassten Lernbereichen nicht vor.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'saarland-gymnasium-chemie': {
      kristalle: 'Kristalle kommen in den erfassten Lernbereichen nicht vor; Jahrgang 5/6 nennt nur Nährstoffe und Luft.',
      stoffumwandlung: 'Stoffumwandlung wird erst in Jahrgang 8 (Chemische Reaktion) genannt; die Simulation ist für Klasse 5 und 6 gedacht.',
      rotkohl: 'Indikatoren kommen erst in Jahrgang 9 vor; die Simulation ist für Klasse 5 bis 7 gedacht.',
      eliminierung: 'Eliminierung (E1/E2) wird in den erfassten Lernbereichen nicht genannt.',
      kohlenhydrate: 'Kohlenhydrate kommen in den erfassten Lernbereichen nicht vor.',
      arzneimittel: 'Arzneimittel kommen in den erfassten Lernbereichen nicht vor.',
      nachhaltigkeit: 'Energie- und Ökobilanzen (grüne Chemie) kommen in den erfassten Lernbereichen nicht vor.',
      boden: 'Bodenchemie und Düngung kommen in den erfassten Lernbereichen nicht vor.',
      farbstoffe: 'Farbstoffe und Lichtabsorption kommen in den erfassten Lernbereichen nicht vor.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'rheinland-pfalz-gymnasium-chemie': {
      stoffumwandlung: 'Der Chemie-Lehrplan beginnt in Jahrgang 7; die Simulation ist für Klasse 5 und 6 gedacht.',
    },
    'nordrhein-westfalen-gymnasium-chemie': {
      stoffumwandlung: 'Der Chemie-Lehrplan beginnt in Jahrgang 7; die Simulation ist für Klasse 5 und 6 gedacht.',
      metallbindung: 'Metallbindung wird erst in der Oberstufe (Jahrgang 12) genannt; die Simulation ist für Klasse 8 bis 10 gedacht.',
      komplexe: 'Komplexverbindungen kommen in den erfassten Lernbereichen nicht vor.',
      kohlenhydrate: 'Kohlenhydrate kommen in den erfassten Lernbereichen nicht vor (Naturstoffe nur als Fette).',
      proteine: 'Aminosäuren und Proteine kommen in den erfassten Lernbereichen nicht vor.',
      arzneimittel: 'Arzneimittel kommen in den erfassten Lernbereichen nicht vor.',
      boden: 'Bodenchemie und Düngung kommen in den erfassten Lernbereichen nicht vor.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'niedersachsen-gymnasium-chemie': {
      stoffumwandlung: 'Chemische Reaktionen beginnen im Lehrplan erst in Jahrgang 7; die Simulation ist für Klasse 5 und 6 gedacht.',
      komplexe: 'Komplexverbindungen kommen in den erfassten Lernbereichen nicht vor.',
      arzneimittel: 'Arzneimittel kommen in den erfassten Lernbereichen nicht vor.',
      nachhaltigkeit: 'Energie- und Ökobilanzen (grüne Chemie) kommen in den erfassten Lernbereichen nicht vor.',
      boden: 'Bodenchemie und Düngung kommen in den erfassten Lernbereichen nicht vor.',
      fotometrie: 'Fotometrie (Lambert-Beer) wird in den erfassten Lernbereichen nicht genannt.',
      farbstoffe: 'Farbstoffe und Lichtabsorption kommen in den erfassten Lernbereichen nicht vor.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'mecklenburg-vorpommern-gymnasium-chemie': {
      radioaktivitaet: 'Radioaktivität kommt in den erfassten Lernbereichen nicht vor.',
      nanomaterialien: 'Nanomaterialien kommen in den erfassten Lernbereichen nicht vor.',
      rotkohl: 'Indikatoren kommen erst in Jahrgang 9 vor; die Simulation ist für Klasse 5 bis 7 gedacht.',
      kohlenhydrate: 'Kohlenhydrate kommen in den erfassten Lernbereichen nicht vor.',
      arzneimittel: 'Arzneimittel kommen in den erfassten Lernbereichen nicht vor.',
      nachhaltigkeit: 'Energie- und Ökobilanzen (grüne Chemie) kommen in den erfassten Lernbereichen nicht vor.',
      boden: 'Bodenchemie und Düngung kommen in den erfassten Lernbereichen nicht vor.',
      fotometrie: 'Fotometrie (Lambert-Beer) wird in den erfassten Lernbereichen nicht genannt.',
      farbstoffe: 'Farbstoffe und Lichtabsorption kommen in den erfassten Lernbereichen nicht vor.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'hessen-gymnasium-chemie': {
      kristalle: 'Der Hessen-Lehrplan beginnt in Jahrgang 8; die Simulation ist für Klasse 5 bis 7 gedacht.',
      luft: 'Der Hessen-Lehrplan beginnt in Jahrgang 8; die Simulation ist für Klasse 5 bis 7 gedacht.',
      naehrstoffe: 'Der Hessen-Lehrplan beginnt in Jahrgang 8; die Simulation ist für Klasse 5 bis 7 gedacht.',
      stoffumwandlung: 'Der Hessen-Lehrplan beginnt in Jahrgang 8; die Simulation ist für Klasse 5 und 6 gedacht.',
      'zellatmung-fotosynthese': 'Der Hessen-Lehrplan beginnt in Jahrgang 8; die Simulation ist für Klasse 5 bis 7 gedacht.',
      rotkohl: 'Der Hessen-Lehrplan beginnt in Jahrgang 8; die Simulation ist für Klasse 5 bis 7 gedacht.',
      nanomaterialien: 'Nanomaterialien kommen in den erfassten Lernbereichen nicht vor.',
      arzneimittel: 'Arzneimittel kommen in den erfassten Lernbereichen nicht vor.',
      boden: 'Bodenchemie und Düngung kommen in den erfassten Lernbereichen nicht vor.',
      fotometrie: 'Fotometrie (Lambert-Beer) wird in den erfassten Lernbereichen nicht genannt.',
      farbstoffe: 'Farbstoffe und Lichtabsorption kommen in den erfassten Lernbereichen nicht vor.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'hamburg-gymnasium-chemie': {
      komplexe: 'Komplexverbindungen kommen in den erfassten Lernbereichen nicht vor.',
      orbitalmodell: 'Orbitalmodell und Hybridisierung werden in den erfassten Lernbereichen nicht genannt.',
      kohlenhydrate: 'Kohlenhydrate kommen in den erfassten Lernbereichen nicht vor.',
      arzneimittel: 'Arzneimittel kommen in den erfassten Lernbereichen nicht vor.',
      boden: 'Bodenchemie und Düngung kommen in den erfassten Lernbereichen nicht vor.',
      fotometrie: 'Fotometrie (Lambert-Beer) wird in den erfassten Lernbereichen nicht genannt.',
      farbstoffe: 'Farbstoffe und Lichtabsorption kommen in den erfassten Lernbereichen nicht vor.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'bremen-gymnasium-chemie': {
      komplexe: 'Komplexverbindungen kommen in den erfassten Lernbereichen nicht vor.',
      nanomaterialien: 'Nanomaterialien kommen in den erfassten Lernbereichen nicht vor.',
      eliminierung: 'Eliminierung (E1/E2) wird in den erfassten Lernbereichen nicht genannt.',
      boden: 'Bodenchemie und Düngung kommen in den erfassten Lernbereichen nicht vor.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'brandenburg-gymnasium-chemie': {
      radioaktivitaet: 'Radioaktivität kommt in den erfassten Lernbereichen nicht vor.',
      komplexe: 'Komplexverbindungen kommen in den erfassten Lernbereichen nicht vor.',
      nanomaterialien: 'Nanomaterialien kommen in den erfassten Lernbereichen nicht vor.',
      eliminierung: 'Eliminierung (E1/E2) wird in den erfassten Lernbereichen nicht genannt.',
      kohlenhydrate: 'Kohlenhydrate kommen in den erfassten Lernbereichen nicht vor.',
      arzneimittel: 'Arzneimittel kommen in den erfassten Lernbereichen nicht vor.',
      nachhaltigkeit: 'Energie- und Ökobilanzen (grüne Chemie) kommen in den erfassten Lernbereichen nicht vor.',
      boden: 'Bodenchemie und Düngung kommen in den erfassten Lernbereichen nicht vor.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'berlin-gymnasium-chemie': {
      radioaktivitaet: 'Radioaktivität kommt in den erfassten Lernbereichen nicht vor.',
      komplexe: 'Komplexverbindungen kommen in den erfassten Lernbereichen nicht vor.',
      nanomaterialien: 'Nanomaterialien kommen in den erfassten Lernbereichen nicht vor.',
      eliminierung: 'Eliminierung (E1/E2) wird in den erfassten Lernbereichen nicht genannt.',
      kohlenhydrate: 'Kohlenhydrate kommen in den erfassten Lernbereichen nicht vor.',
      arzneimittel: 'Arzneimittel kommen in den erfassten Lernbereichen nicht vor.',
      nachhaltigkeit: 'Energie- und Ökobilanzen (grüne Chemie) kommen in den erfassten Lernbereichen nicht vor.',
      boden: 'Bodenchemie und Düngung kommen in den erfassten Lernbereichen nicht vor.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'baden-wuerttemberg-gymnasium-chemie': {
      'nukleophile-substitution': 'Nukleophile Substitution (SN1/SN2) wird in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      eliminierung: 'Eliminierung (E1/E2) wird in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      boden: 'Bodenchemie und Düngung kommen in den erfassten Lernbereichen nicht vor.',
      fotometrie: 'Fotometrie (Lambert-Beer) wird in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'bayern-gymnasium-chemie': {
      nanomaterialien: 'Nanomaterialien kommen in den erfassten Lernbereichen nicht vor.',
      boden: 'Bodenchemie und Düngung kommen in den erfassten Lernbereichen nicht vor.',
      'halbleiter-solarzelle': 'Halbleiter und Solarzellen kommen im Chemie-Lehrplan nicht vor.',
      leuchtmittel: 'Leuchtmittel (Glühlampe, Leuchtstofflampe, LED) kommen im Chemie-Lehrplan nicht vor.',
    },
    'sachsen-gymnasium-physik': {
      tunneleffekt: 'Der Tunneleffekt wird in den erfassten Lernbereichen nicht genannt; die Atomvorstellungen behandeln nur Energieniveaus, Orbitale und höchstens den Potentialtopf (bitte am Lehrplan prüfen).',
      standardmodell: 'Elementarteilchen und Standardmodell kommen in den erfassten Lernbereichen nicht vor (Kernaufbau nur bis Proton und Neutron).',
      drehimpuls: 'Drehimpuls und Trägheitsmoment werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      magnete: 'In den erfassten Lernbereichen kommen Dauermagnete nicht vor (bitte am Lehrplan prüfen).',
      hubble: 'Kosmologie, Rotverschiebung und Hubble-Beziehung kommen im Lehrplan nicht vor.',
    },
    'rheinland-pfalz-gymnasium-physik': {
      tunneleffekt: 'Der Tunneleffekt wird in den erfassten Lernbereichen nicht genannt; die Atomvorstellungen behandeln nur Energieniveaus, Orbitale und höchstens den Potentialtopf (bitte am Lehrplan prüfen).',
      schleifenbahn: 'Scheinbare Planetenbewegung, Schleifenbahnen und Weltbilder kommen in den erfassten Lernbereichen der Klassen 9 bis 13 nicht vor (bitte am Lehrplan prüfen).',
      leistung: 'Mechanische Arbeit und Leistung sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stromwirkungen: 'Wirkungen und Gefahren des Stroms sind in den erfassten Lernbereichen nicht ausdrücklich genannt (ggf. im Fach Naturwissenschaften 5/6).',
      magnete: 'In den erfassten Lernbereichen kommen Dauermagnete nicht vor (bitte am Lehrplan prüfen).',
      schall: 'Akustik erst als Wahlthema in 12/13; die Simulation ist für Klasse 5 bis 11 gedacht.',
    },
    'baden-wuerttemberg-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      zahlensysteme: 'Zahlensysteme und alte Zahlschriften werden in den erfassten Lernbereichen nicht genannt.',
      parameterkurven: 'Kurven in Parameterdarstellung und Polarkoordinaten kommen im Lehrplan nicht vor (Parameterform nur für Geraden und Ebenen).',
      'folgen-reihen': 'Folgen, Reihen und ihre Grenzwerte werden in den erfassten Lernbereichen der Klassen 10 bis 13 nicht genannt.',
      verteilungen: 'Poisson-, hypergeometrische, geometrische und Exponentialverteilung werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      kreisgleichung: 'Die Kreisgleichung in der Ebene kommt in den erfassten Lernbereichen nicht vor.',
      uebergangsmatrizen: 'Übergangsmatrizen und Markov-Ketten nicht im Lehrplan',
      richtungsfeld: 'Differenzialgleichungen und Richtungsfelder nicht im Lehrplan',
      konfidenzintervall: 'Prognose- und Konfidenzintervalle nicht im Lehrplan (nur Hypothesentests bzw. Sigma-Regeln der Normalverteilung)',
      'komplexe-zahlen': 'Komplexe Zahlen nicht im Lehrplan',
      kegelschnitte: 'Kegelschnitte nicht im Lehrplan (Ortslinien nur in Klasse 7/8 mit Kreis und Mittelsenkrechte)',
    },
    'bayern-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      zahlensysteme: 'Zahlensysteme und alte Zahlschriften werden in den erfassten Lernbereichen nicht genannt.',
      parameterkurven: 'Kurven in Parameterdarstellung und Polarkoordinaten kommen im Lehrplan nicht vor (Parameterform nur für Geraden und Ebenen).',
      'folgen-reihen': 'Folgen, Reihen und ihre Grenzwerte werden in den erfassten Lernbereichen der Klassen 10 bis 13 nicht genannt.',
      verteilungen: 'Poisson-, hypergeometrische, geometrische und Exponentialverteilung werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      kreisgleichung: 'Die Kreisgleichung in der Ebene kommt in den erfassten Lernbereichen nicht vor.',
      uebergangsmatrizen: 'Übergangsmatrizen und Markov-Ketten nicht im Lehrplan',
      richtungsfeld: 'Differenzialgleichungen und Richtungsfelder nicht im Lehrplan',
      konfidenzintervall: 'Prognose- und Konfidenzintervalle nicht im Lehrplan (nur Hypothesentests bzw. Sigma-Regeln der Normalverteilung)',
      'komplexe-zahlen': 'Komplexe Zahlen nicht im Lehrplan',
      kegelschnitte: 'Kegelschnitte und Ortslinien von Ellipse/Parabel/Hyperbel nicht im Lehrplan',
      'taylor-polynome': 'nicht im LehrplanPLUS (Hochschule)',
      'fourier-reihen': 'nicht im LehrplanPLUS (Hochschule)',
      'matrix-abbildungen': 'Matrizen nicht im LehrplanPLUS',
    },
    'bayern-gymnasium-physik': {
      baendermodell: 'Bändermodell und Supraleitung kommen in den erfassten Lernbereichen der Oberstufe nicht vor (Halbleiter nur qualitativ in der Mittelstufe).',
      sensoren: 'Sensoren und Messschaltungen wie der Spannungsteiler sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      laser: 'Laser (Besetzungsinversion, stimulierte Emission) kommt in den erfassten Lernbereichen nicht ausdrücklich vor.',
      'doppler-effekt': 'nur in der Lehrplanalternative Astrophysik (Jgst. 13), die nicht abgebildet ist',
    },
    'berlin-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      zahlensysteme: 'Zahlensysteme und alte Zahlschriften werden in den erfassten Lernbereichen nicht genannt.',
      parameterkurven: 'Kurven in Parameterdarstellung und Polarkoordinaten kommen im Lehrplan nicht vor (Parameterform nur für Geraden und Ebenen).',
      verteilungen: 'Poisson-, hypergeometrische, geometrische und Exponentialverteilung werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      kreisgleichung: 'Die Kreisgleichung in der Ebene kommt in den erfassten Lernbereichen nicht vor.',
      ungleichungen: 'Ungleichungen werden im Lehrplan nicht eigens genannt (nur Gleichungen).',
      uebergangsmatrizen: 'Übergangsmatrizen und Markov-Ketten nicht im Lehrplan',
      'komplexe-zahlen': 'Komplexe Zahlen nicht im Lehrplan',
      kegelschnitte: 'Kegelschnitte und Ortslinien von Ellipse/Parabel/Hyperbel nicht im Lehrplan',
      strahlensaetze: 'Strahlensätze nicht im Rahmenlehrplan (nur Ähnlichkeitsabbildungen; siehe docs/lehrplaene/berlin-gymnasium-mathematik.md)',
      'newton-verfahren': 'Newton-Verfahren nicht im Rahmenlehrplan',
      kugeln: 'Kugeln nur als Körper in der Sek. I; Kugelgleichung nicht im Rahmenlehrplan',
      'matrix-abbildungen': 'Matrizen nur als Koeffizientenmatrizen und Tabellen',
      'fourier-reihen': 'nicht im Rahmenlehrplan (Hochschule)',
    },
    'berlin-gymnasium-physik': {
      baendermodell: 'Bändermodell und Supraleitung kommen in den erfassten Lernbereichen der Oberstufe nicht vor (Halbleiter nur qualitativ in der Mittelstufe).',
      tunneleffekt: 'Der Tunneleffekt wird in den erfassten Lernbereichen nicht genannt; die Atomvorstellungen behandeln nur Energieniveaus, Orbitale und höchstens den Potentialtopf (bitte am Lehrplan prüfen).',
      sensoren: 'Sensoren und Messschaltungen wie der Spannungsteiler sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stroemung: 'Strömungen, Bernoulli-Gleichung und Auftrieb am Tragflügel werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      laser: 'Laser (Besetzungsinversion, stimulierte Emission) kommt in den erfassten Lernbereichen nicht ausdrücklich vor.',
      standardmodell: 'Elementarteilchen und Standardmodell kommen in den erfassten Lernbereichen nicht vor (Kernaufbau nur bis Proton und Neutron).',
      minkowski: 'Spezielle Relativitätstheorie mit Raum-Zeit-Diagrammen kommt in den erfassten Lernbereichen nicht vor.',
      schleifenbahn: 'Scheinbare Planetenbewegung, Schleifenbahnen und Weltbilder kommen in den erfassten Lernbereichen der Klassen 9 bis 13 nicht vor (bitte am Lehrplan prüfen).',
      drehimpuls: 'Drehimpuls und Trägheitsmoment werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      roentgen: 'Röntgenstrahlung wird in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      hubble: 'Kosmologie, Rotverschiebung und Hubble-Beziehung kommen im Lehrplan nicht vor.',
      magnete: 'Dauermagnete erst im Zusammenhang mit Elektromagnetismus (Jahrgang 9/10); die Simulation ist für Klasse 5–7 gedacht.',
      'hr-diagramm': 'Astrophysik und Sterne kommen in den erfassten Lernbereichen nicht vor (bitte am Lehrplan prüfen).',
      'diode-transistor': 'Halbleiter, Diode und Transistor nicht im Rahmenlehrplan (siehe docs/lehrplaene/berlin-gymnasium-physik.md)',
      stoesse: 'Impuls und Stöße nur im Wahlpflichtthema der Einführungsphase an ISS/Gemeinschaftsschulen, nicht am Gymnasium (siehe docs/lehrplaene/berlin-gymnasium-physik.md)',
      'schiefer-wurf': 'Wurfbewegungen nur im Wahlpflichtthema der Einführungsphase an ISS/Gemeinschaftsschulen, nicht am Gymnasium',
      'doppler-effekt': 'Doppler-Effekt nicht im Rahmenlehrplan',
      'licht-schatten': 'Licht und Schatten nur im Fach Naturwissenschaften 5/6, nicht in Physik 7–10',
      zeitdilatation: 'Spezielle Relativitätstheorie nicht im Rahmenlehrplan der Oberstufe',
    },
    'brandenburg-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      zahlensysteme: 'Zahlensysteme und alte Zahlschriften werden in den erfassten Lernbereichen nicht genannt.',
      parameterkurven: 'Kurven in Parameterdarstellung und Polarkoordinaten kommen im Lehrplan nicht vor (Parameterform nur für Geraden und Ebenen).',
      verteilungen: 'Poisson-, hypergeometrische, geometrische und Exponentialverteilung werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      kreisgleichung: 'Die Kreisgleichung in der Ebene kommt in den erfassten Lernbereichen nicht vor.',
      ungleichungen: 'Ungleichungen werden im Lehrplan nicht eigens genannt (nur Gleichungen).',
      uebergangsmatrizen: 'Übergangsmatrizen und Markov-Ketten nicht im Lehrplan',
      'komplexe-zahlen': 'Komplexe Zahlen nicht im Lehrplan',
      kegelschnitte: 'Kegelschnitte und Ortslinien von Ellipse/Parabel/Hyperbel nicht im Lehrplan',
      strahlensaetze: 'Strahlensätze nicht im Rahmenlehrplan (nur Ähnlichkeitsabbildungen; siehe docs/lehrplaene/brandenburg-gymnasium-mathematik.md)',
      'newton-verfahren': 'Newton-Verfahren nicht im Rahmenlehrplan',
      kugeln: 'Kugeln nur als Körper in der Sek. I; Kugelgleichung nicht im Rahmenlehrplan',
      'matrix-abbildungen': 'Matrizen nur als Koeffizientenmatrizen und Tabellen',
      'fourier-reihen': 'nicht im Rahmenlehrplan (Hochschule)',
    },
    'brandenburg-gymnasium-physik': {
      baendermodell: 'Bändermodell und Supraleitung kommen in den erfassten Lernbereichen der Oberstufe nicht vor (Halbleiter nur qualitativ in der Mittelstufe).',
      tunneleffekt: 'Der Tunneleffekt wird in den erfassten Lernbereichen nicht genannt; die Atomvorstellungen behandeln nur Energieniveaus, Orbitale und höchstens den Potentialtopf (bitte am Lehrplan prüfen).',
      sensoren: 'Sensoren und Messschaltungen wie der Spannungsteiler sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stroemung: 'Strömungen, Bernoulli-Gleichung und Auftrieb am Tragflügel werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      laser: 'Laser (Besetzungsinversion, stimulierte Emission) kommt in den erfassten Lernbereichen nicht ausdrücklich vor.',
      standardmodell: 'Elementarteilchen und Standardmodell kommen in den erfassten Lernbereichen nicht vor (Kernaufbau nur bis Proton und Neutron).',
      minkowski: 'Spezielle Relativitätstheorie mit Raum-Zeit-Diagrammen kommt in den erfassten Lernbereichen nicht vor.',
      schleifenbahn: 'Scheinbare Planetenbewegung, Schleifenbahnen und Weltbilder kommen in den erfassten Lernbereichen der Klassen 9 bis 13 nicht vor (bitte am Lehrplan prüfen).',
      drehimpuls: 'Drehimpuls und Trägheitsmoment werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      roentgen: 'Röntgenstrahlung wird in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      hubble: 'Kosmologie, Rotverschiebung und Hubble-Beziehung kommen im Lehrplan nicht vor.',
      magnete: 'Dauermagnete erst im Zusammenhang mit Elektromagnetismus (Jahrgang 9/10); die Simulation ist für Klasse 5–7 gedacht.',
      'hr-diagramm': 'Astrophysik und Sterne kommen in den erfassten Lernbereichen nicht vor (bitte am Lehrplan prüfen).',
      'diode-transistor': 'Halbleiter, Diode und Transistor nicht im Rahmenlehrplan (wie Berlin)',
      stoesse: 'Impuls und Stöße nur im Wahlpflichtthema der Einführungsphase an Gesamtschulen, nicht am Gymnasium (siehe docs/lehrplaene/brandenburg-gymnasium-physik.md)',
      'schiefer-wurf': 'Wurfbewegungen nur im Wahlpflichtthema der Einführungsphase an Gesamtschulen, nicht am Gymnasium',
      'doppler-effekt': 'Doppler-Effekt nicht im Rahmenlehrplan',
      'licht-schatten': 'Licht und Schatten nur im Fach Naturwissenschaften 5/6, nicht in Physik 7–10',
      zeitdilatation: 'Spezielle Relativitätstheorie nicht im Rahmenlehrplan der Oberstufe',
    },
    'bremen-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      zahlensysteme: 'Zahlensysteme und alte Zahlschriften werden in den erfassten Lernbereichen nicht genannt.',
      parameterkurven: 'Kurven in Parameterdarstellung und Polarkoordinaten kommen im Lehrplan nicht vor (Parameterform nur für Geraden und Ebenen).',
      'folgen-reihen': 'Folgen, Reihen und ihre Grenzwerte werden in den erfassten Lernbereichen der Klassen 10 bis 13 nicht genannt.',
      verteilungen: 'Poisson-, hypergeometrische, geometrische und Exponentialverteilung werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      kreisgleichung: 'Die Kreisgleichung in der Ebene kommt in den erfassten Lernbereichen nicht vor.',
      'uneigentliche-integrale': 'Uneigentliche Integrale werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      ungleichungen: 'Ungleichungen werden im Lehrplan nicht eigens genannt (nur Gleichungen).',
      richtungsfeld: 'Differenzialgleichungen und Richtungsfelder nicht im Lehrplan',
      'komplexe-zahlen': 'Komplexe Zahlen nicht im Lehrplan',
      kegelschnitte: 'Kegelschnitte und Ortslinien von Ellipse/Parabel/Hyperbel nicht im Lehrplan',
      strahlensaetze: 'Strahlensätze nicht im Bildungsplan (nur zentrische Streckung und Ähnlichkeit; siehe docs/lehrplaene/bremen-gymnasium-mathematik.md)',
      cavalieri: 'Prinzip von Cavalieri nicht im Bildungsplan',
      'sinussatz-kosinussatz': 'Trigonometrie nur im rechtwinkligen Dreieck',
      kugeln: 'Kugeln nur als Körper; vektorielle Kugelgleichungen ausdrücklich nicht gefordert',
      'matrix-abbildungen': 'Matrizen nur als Übergangs- und Populationsmatrizen im Schwerpunkt Lineare Algebra',
      'taylor-polynome': 'nicht im Bildungsplan (Hochschule)',
      'fourier-reihen': 'nicht im Bildungsplan (Hochschule)',
    },
    'bremen-gymnasium-physik': {
      baendermodell: 'Bändermodell und Supraleitung kommen in den erfassten Lernbereichen der Oberstufe nicht vor (Halbleiter nur qualitativ in der Mittelstufe).',
      sensoren: 'Sensoren und Messschaltungen wie der Spannungsteiler sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stroemung: 'Strömungen, Bernoulli-Gleichung und Auftrieb am Tragflügel werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      laser: 'Laser (Besetzungsinversion, stimulierte Emission) kommt in den erfassten Lernbereichen nicht ausdrücklich vor.',
      minkowski: 'Spezielle Relativitätstheorie mit Raum-Zeit-Diagrammen kommt in den erfassten Lernbereichen nicht vor.',
      schleifenbahn: 'Scheinbare Planetenbewegung, Schleifenbahnen und Weltbilder kommen in den erfassten Lernbereichen der Klassen 9 bis 13 nicht vor (bitte am Lehrplan prüfen).',
      drehimpuls: 'Drehimpuls und Trägheitsmoment werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      roentgen: 'Röntgenstrahlung wird in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stromwirkungen: 'Wirkungen und Gefahren des Stroms sind in den erfassten Lernbereichen nicht ausdrücklich genannt (ggf. im Fach Naturwissenschaften 5/6).',
      hubble: 'Kosmologie, Rotverschiebung und Hubble-Beziehung kommen im Lehrplan nicht vor.',
      'hr-diagramm': 'Astrophysik und Sterne kommen in den erfassten Lernbereichen nicht vor (bitte am Lehrplan prüfen).',
      'diode-transistor': 'Halbleiter, Diode und Transistor nicht im Bildungsplan (siehe docs/lehrplaene/bremen-gymnasium-physik.md)',
      hebelgesetz: 'Hebel und Drehmoment nicht im Bildungsplan (siehe docs/lehrplaene/bremen-gymnasium-physik.md)',
      zeitdilatation: 'Spezielle Relativitätstheorie nicht im Bildungsplan der Oberstufe',
    },
    'hamburg-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      zahlensysteme: 'Zahlensysteme und alte Zahlschriften werden in den erfassten Lernbereichen nicht genannt.',
      parameterkurven: 'Kurven in Parameterdarstellung und Polarkoordinaten kommen im Lehrplan nicht vor (Parameterform nur für Geraden und Ebenen).',
      'folgen-reihen': 'Folgen, Reihen und ihre Grenzwerte werden in den erfassten Lernbereichen der Klassen 10 bis 13 nicht genannt.',
      verteilungen: 'Poisson-, hypergeometrische, geometrische und Exponentialverteilung werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      kreisgleichung: 'Die Kreisgleichung in der Ebene kommt in den erfassten Lernbereichen nicht vor.',
      'uneigentliche-integrale': 'Uneigentliche Integrale werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      richtungsfeld: 'Differenzialgleichungen und Richtungsfelder nicht im Lehrplan',
      'komplexe-zahlen': 'Komplexe Zahlen nicht im Lehrplan',
      kegelschnitte: 'Kegelschnitte und Ortslinien von Ellipse/Parabel/Hyperbel nicht im Lehrplan',
      kugeln: 'Kugeln nur als Körper in der Sek. I; Kugelgleichung nicht im Bildungsplan (siehe docs/lehrplaene/hamburg-gymnasium-mathematik.md)',
      'matrix-abbildungen': 'Matrizen nur als Übergangsmatrizen im Wahlpflichtmodul Lineare Algebra',
      'taylor-polynome': 'nicht im Bildungsplan (Hochschule)',
      'fourier-reihen': 'nicht im Bildungsplan (Hochschule)',
    },
    'hamburg-gymnasium-physik': {
      baendermodell: 'Bändermodell und Supraleitung kommen in den erfassten Lernbereichen der Oberstufe nicht vor (Halbleiter nur qualitativ in der Mittelstufe).',
      tunneleffekt: 'Der Tunneleffekt wird in den erfassten Lernbereichen nicht genannt; die Atomvorstellungen behandeln nur Energieniveaus, Orbitale und höchstens den Potentialtopf (bitte am Lehrplan prüfen).',
      sensoren: 'Sensoren und Messschaltungen wie der Spannungsteiler sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stroemung: 'Strömungen, Bernoulli-Gleichung und Auftrieb am Tragflügel werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      laser: 'Laser (Besetzungsinversion, stimulierte Emission) kommt in den erfassten Lernbereichen nicht ausdrücklich vor.',
      standardmodell: 'Elementarteilchen und Standardmodell kommen in den erfassten Lernbereichen nicht vor (Kernaufbau nur bis Proton und Neutron).',
      drehimpuls: 'Drehimpuls und Trägheitsmoment werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      waermekraftmaschine: 'Wärmekraftmaschinen, Wärmepumpen und Entropie werden in den erfassten Lernbereichen nicht genannt.',
      leistung: 'Mechanische Arbeit und Leistung sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stromwirkungen: 'Wirkungen und Gefahren des Stroms sind in den erfassten Lernbereichen nicht ausdrücklich genannt (ggf. im Fach Naturwissenschaften 5/6).',
      magnete: 'Dauermagnete erst im Zusammenhang mit Elektromagnetismus (Jahrgang 9/10); die Simulation ist für Klasse 5–7 gedacht.',
      'diode-transistor': 'Halbleiter, Diode und Transistor nicht im Bildungsplan (siehe docs/lehrplaene/hamburg-gymnasium-physik.md)',
      'licht-schatten': 'Optik vollständig im Fach Naturwissenschaften und Technik 5/6 (siehe docs/lehrplaene/hamburg-gymnasium-physik.md)',
      reflexion: 'Strahlenoptik vollständig im Fach Naturwissenschaften und Technik 5/6',
      brechung: 'Strahlenoptik vollständig im Fach Naturwissenschaften und Technik 5/6',
      linsen: 'Strahlenoptik in NWT 5/6; Linsen in der Studienstufe nur im Wahlthema Astrophysik',
      farben: 'Licht und Farben vollständig im Fach Naturwissenschaften und Technik 5/6',
      'doppler-effekt': 'Doppler-Effekt nicht im Bildungsplan',
      gasgesetze: 'Gasgesetze nicht im Bildungsplan (Sek. I nur Temperatur im Teilchenmodell)',
    },
    'hessen-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      zahlensysteme: 'Zahlensysteme und alte Zahlschriften werden in den erfassten Lernbereichen nicht genannt.',
      kreisgleichung: 'Die Kreisgleichung in der Ebene kommt in den erfassten Lernbereichen nicht vor.',
      kegelschnitte: 'Kegelschnitte und Ortslinien von Ellipse/Parabel/Hyperbel nicht im Lehrplan',
      ziegenproblem: 'kein passender Schwerpunkt',
      'monte-carlo-pi': 'kein passender Schwerpunkt',
      kugeln: 'kein passender Schwerpunkt',
      'taylor-polynome': 'nicht im Kerncurriculum (Hochschule)',
      'fourier-reihen': 'nicht im Kerncurriculum (Hochschule)',
    },
    'hessen-gymnasium-physik': {
      sensoren: 'Sensoren und Messschaltungen wie der Spannungsteiler sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stroemung: 'Strömungen und Tragflügel werden nicht genannt; Luftwiderstand steht nur beim Fall (dafür freier-fall). Zuordnung bitte am Lehrplan prüfen.',
      standardmodell: 'Elementarteilchen und Standardmodell kommen in den erfassten Lernbereichen nicht vor (Kernaufbau nur bis Proton und Neutron).',
      'doppler-effekt': 'kein passender Schwerpunkt (siehe docs/lehrplaene/hessen-gymnasium-physik.md)',
    },
    'mecklenburg-vorpommern-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      zahlensysteme: 'Zahlensysteme und alte Zahlschriften werden in den erfassten Lernbereichen nicht genannt.',
      verteilungen: 'Poisson-, hypergeometrische, geometrische und Exponentialverteilung werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      kreisgleichung: 'Die Kreisgleichung in der Ebene kommt in den erfassten Lernbereichen nicht vor.',
      'uneigentliche-integrale': 'Uneigentliche Integrale werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'newton-verfahren': 'Näherungsverfahren für Nullstellen kommen in den Rahmenplänen nicht vor.',
      konfidenzintervall: 'Konfidenzintervalle kommen nicht vor; im Leistungskurs nur Hypothesentests.',
      'komplexe-zahlen': 'Komplexe Zahlen kommen in den Rahmenplänen nicht vor.',
      kegelschnitte: 'Kegelschnitte kommen in den Rahmenplänen nicht vor.',
      kugeln: 'Kugeln in der analytischen Geometrie kommen nicht vor (Kugel nur als Körper in Jahrgangsstufe 10).',
      uebergangsmatrizen: 'Übergangsmatrizen und Prozesse kommen nicht vor; Matrizen im Leistungskurs nur als Multiplikation und Abbildung.',
      richtungsfeld: 'Differentialgleichungen kommen in den Rahmenplänen nicht vor.',
      'taylor-polynome': 'Taylorpolynome kommen in den Rahmenplänen nicht vor.',
      'fourier-reihen': 'Fourierreihen kommen in den Rahmenplänen nicht vor.',
      parameterkurven: 'Parameterdarstellungen von Kurven und Polarkoordinaten kommen in den erfassten Lernbereichen nicht vor (bitte am Lehrplan prüfen).',
    },
    'mecklenburg-vorpommern-gymnasium-physik': {
      baendermodell: 'Bändermodell und Supraleitung kommen in den erfassten Lernbereichen der Oberstufe nicht vor (Halbleiter nur qualitativ in der Mittelstufe).',
      tunneleffekt: 'Der Tunneleffekt wird in den erfassten Lernbereichen nicht genannt; die Atomvorstellungen behandeln nur Energieniveaus, Orbitale und höchstens den Potentialtopf (bitte am Lehrplan prüfen).',
      sensoren: 'Sensoren und Messschaltungen wie der Spannungsteiler sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stroemung: 'Strömungen, Bernoulli-Gleichung und Auftrieb am Tragflügel werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      standardmodell: 'Elementarteilchen und Standardmodell kommen in den erfassten Lernbereichen nicht vor (Kernaufbau nur bis Proton und Neutron).',
      minkowski: 'Spezielle Relativitätstheorie mit Raum-Zeit-Diagrammen kommt in den erfassten Lernbereichen nicht vor.',
      schleifenbahn: 'Scheinbare Planetenbewegung, Schleifenbahnen und Weltbilder kommen in den erfassten Lernbereichen der Klassen 9 bis 13 nicht vor (bitte am Lehrplan prüfen).',
      drehimpuls: 'Drehimpuls und Trägheitsmoment werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      zeitdilatation: 'Spezielle Relativitätstheorie kommt in den Rahmenplänen nicht vor.',
      'hr-diagramm': 'Astronomie ist in M-V nicht Teil des Physik-Rahmenplans (nur Querverweise „[Astronomie]“); Sterne und HR-Diagramm kommen nicht vor.',
      hubble: 'Kosmologie und Rotverschiebung kommen in den Physik-Rahmenplänen nicht vor (nur Querverweise auf Astronomie).',
      'diode-transistor': 'Halbleiterbauelemente wie Diode und Transistor kommen nicht vor; Klasse 8 nennt nur LED und Solarzelle bei der Lichterzeugung.',
    },
    'niedersachsen-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      zahlensysteme: 'Zahlensysteme und alte Zahlschriften werden in den erfassten Lernbereichen nicht genannt.',
      parameterkurven: 'Kurven in Parameterdarstellung und Polarkoordinaten kommen im Lehrplan nicht vor (Parameterform nur für Geraden und Ebenen).',
      verteilungen: 'Poisson-, hypergeometrische, geometrische und Exponentialverteilung werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      ungleichungen: 'Ungleichungen werden im Lehrplan nicht eigens genannt (nur Gleichungen).',
      uebergangsmatrizen: 'Übergangsmatrizen und Markov-Ketten nicht im Lehrplan',
      'komplexe-zahlen': 'Komplexe Zahlen nicht im Lehrplan',
      'polstellen-asymptoten': 'gebrochenrationale Funktionen mit Polstellen nicht im Kerncurriculum (siehe docs/lehrplaene/niedersachsen-gymnasium-mathematik.md)',
      'newton-verfahren': 'Newton-Verfahren nicht im Kerncurriculum',
      'monte-carlo-pi': 'kein passender Lernbereich',
      signifikanztest: 'Hypothesentests mit Fehlern 1. und 2. Art nicht im Kerncurriculum (nur Prognoseintervalle und Verträglichkeit)',
      'taylor-polynome': 'nicht im Kerncurriculum (Hochschule)',
      'fourier-reihen': 'nicht im Kerncurriculum (Hochschule)',
    },
    'niedersachsen-gymnasium-physik': {
      baendermodell: 'Bändermodell und Supraleitung kommen in den erfassten Lernbereichen der Oberstufe nicht vor (Halbleiter nur qualitativ in der Mittelstufe).',
      tunneleffekt: 'Der Tunneleffekt wird in den erfassten Lernbereichen nicht genannt; die Atomvorstellungen behandeln nur Energieniveaus, Orbitale und höchstens den Potentialtopf (bitte am Lehrplan prüfen).',
      sensoren: 'Sensoren und Messschaltungen wie der Spannungsteiler sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stroemung: 'Strömungen, Bernoulli-Gleichung und Auftrieb am Tragflügel werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      laser: 'Laser (Besetzungsinversion, stimulierte Emission) kommt in den erfassten Lernbereichen nicht ausdrücklich vor.',
      standardmodell: 'Elementarteilchen und Standardmodell kommen in den erfassten Lernbereichen nicht vor (Kernaufbau nur bis Proton und Neutron).',
      minkowski: 'Spezielle Relativitätstheorie mit Raum-Zeit-Diagrammen kommt in den erfassten Lernbereichen nicht vor.',
      schleifenbahn: 'Scheinbare Planetenbewegung, Schleifenbahnen und Weltbilder kommen in den erfassten Lernbereichen der Klassen 9 bis 13 nicht vor (bitte am Lehrplan prüfen).',
      drehimpuls: 'Drehimpuls und Trägheitsmoment werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      hubble: 'Kosmologie, Rotverschiebung und Hubble-Beziehung kommen im Lehrplan nicht vor.',
      'hr-diagramm': 'Astrophysik und Sterne kommen in den erfassten Lernbereichen nicht vor (bitte am Lehrplan prüfen).',
      hebelgesetz: 'Hebel und einfache Maschinen nicht im Kerncurriculum (siehe docs/lehrplaene/niedersachsen-gymnasium-physik.md)',
      'schiefe-ebene': 'schiefe Ebene, Kräftezerlegung und Reibung nicht im Kerncurriculum',
      stoesse: 'Impuls und Stöße nicht im Kerncurriculum',
      planetenbahnen: 'Gravitationsgesetz und Kepler’sche Gesetze nicht im Kerncurriculum',
      'doppler-effekt': 'Doppler-Effekt nicht im Kerncurriculum',
      zeitdilatation: 'Spezielle Relativitätstheorie nicht im Kerncurriculum',
    },
    'nordrhein-westfalen-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      bauzeichnungen: 'Schrägbilder werden nur in den Klassen 5/6 genannt; Baupläne, Ansichten und wahre Größe kommen in den erfassten Lernbereichen der Klassen 8 bis 10 nicht vor.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      zahlensysteme: 'Zahlensysteme und alte Zahlschriften werden in den erfassten Lernbereichen nicht genannt.',
      parameterkurven: 'Kurven in Parameterdarstellung und Polarkoordinaten kommen im Lehrplan nicht vor (Parameterform nur für Geraden und Ebenen).',
      'folgen-reihen': 'Folgen, Reihen und ihre Grenzwerte werden in den erfassten Lernbereichen der Klassen 10 bis 13 nicht genannt.',
      verteilungen: 'Poisson-, hypergeometrische, geometrische und Exponentialverteilung werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      kreisgleichung: 'Die Kreisgleichung in der Ebene kommt in den erfassten Lernbereichen nicht vor.',
      ungleichungen: 'Ungleichungen werden im Lehrplan nicht eigens genannt (nur Gleichungen).',
      uebergangsmatrizen: 'Übergangsmatrizen und Markov-Ketten nicht im Lehrplan',
      richtungsfeld: 'Differenzialgleichungen und Richtungsfelder nicht im Lehrplan',
      'komplexe-zahlen': 'Komplexe Zahlen nicht im Lehrplan',
      kegelschnitte: 'Kegelschnitte und Ortslinien von Ellipse/Parabel/Hyperbel nicht im Lehrplan',
      'polstellen-asymptoten': 'gebrochenrationale Funktionen mit Polstellen nicht im Kernlehrplan (siehe docs/lehrplaene/nordrhein-westfalen-gymnasium-mathematik.md)',
      'newton-verfahren': 'Newton-Verfahren nicht im Kernlehrplan',
      'monte-carlo-pi': 'kein passender Schwerpunkt',
      signifikanztest: 'Hypothesentests nicht im Kernlehrplan (nur Prognose- und Konfidenzintervalle)',
      kugeln: 'Kugeln nicht im Kernlehrplan der Oberstufe',
      'taylor-polynome': 'nicht im Kernlehrplan (Hochschule)',
      'fourier-reihen': 'nicht im Kernlehrplan (Hochschule)',
      'matrix-abbildungen': 'Matrizen nicht im Kernlehrplan',
    },
    'nordrhein-westfalen-gymnasium-physik': {
      baendermodell: 'Bändermodell und Supraleitung kommen in den erfassten Lernbereichen der Oberstufe nicht vor (Halbleiter nur qualitativ in der Mittelstufe).',
      tunneleffekt: 'Der Tunneleffekt wird in den erfassten Lernbereichen nicht genannt; die Atomvorstellungen behandeln nur Energieniveaus, Orbitale und höchstens den Potentialtopf (bitte am Lehrplan prüfen).',
      sensoren: 'Sensoren und Messschaltungen wie der Spannungsteiler sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stroemung: 'Strömungen, Bernoulli-Gleichung und Auftrieb am Tragflügel werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      laser: 'Laser (Besetzungsinversion, stimulierte Emission) kommt in den erfassten Lernbereichen nicht ausdrücklich vor.',
      standardmodell: 'Elementarteilchen und Standardmodell kommen in den erfassten Lernbereichen nicht vor (Kernaufbau nur bis Proton und Neutron).',
      drehimpuls: 'Drehimpuls und Trägheitsmoment werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      hubble: 'Nur „Universum“ in Klasse 7–10 (Sterne, Lichtjahre); Kosmologie und Hubble-Beziehung fehlen.',
      'diode-transistor': 'Halbleiter, Diode und Transistor nicht im Kernlehrplan (siehe docs/lehrplaene/nordrhein-westfalen-gymnasium-physik.md)',
      'doppler-effekt': 'Doppler-Effekt nicht im Kernlehrplan (siehe docs/lehrplaene/nordrhein-westfalen-gymnasium-physik.md)',
    },
    'rheinland-pfalz-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      parameterkurven: 'Kurven in Parameterdarstellung und Polarkoordinaten kommen im Lehrplan nicht vor (Parameterform nur für Geraden und Ebenen).',
      verteilungen: 'Poisson-, hypergeometrische, geometrische und Exponentialverteilung werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'uneigentliche-integrale': 'Uneigentliche Integrale werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      uebergangsmatrizen: 'Übergangsmatrizen und Markov-Ketten nicht im Lehrplan',
      'komplexe-zahlen': 'Komplexe Zahlen nicht im Lehrplan',
      kegelschnitte: 'Kegelschnitte und Ortslinien von Ellipse/Parabel/Hyperbel nicht im Lehrplan',
      'taylor-polynome': 'nicht im Lehrplan (Hochschule; siehe docs/lehrplaene/rheinland-pfalz-gymnasium-mathematik.md)',
      'fourier-reihen': 'nicht im Lehrplan (Hochschule)',
    },
    'saarland-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      bauzeichnungen: 'Schrägbilder werden nur in Klasse 5 genannt; Baupläne, Ansichten und wahre Größe kommen in den erfassten Lernbereichen der Klassen 8 bis 10 nicht vor.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      parameterkurven: 'Kurven in Parameterdarstellung und Polarkoordinaten kommen im Lehrplan nicht vor (Parameterform nur für Geraden und Ebenen).',
      'folgen-reihen': 'Folgen, Reihen und ihre Grenzwerte werden in den erfassten Lernbereichen der Klassen 10 bis 13 nicht genannt.',
      verteilungen: 'Poisson-, hypergeometrische, geometrische und Exponentialverteilung werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'uneigentliche-integrale': 'Uneigentliche Integrale werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      uebergangsmatrizen: 'Übergangsmatrizen und Markov-Ketten nicht im Lehrplan',
      richtungsfeld: 'Differenzialgleichungen und Richtungsfelder nicht im Lehrplan',
      konfidenzintervall: 'Prognose- und Konfidenzintervalle nicht im Lehrplan (nur Hypothesentests bzw. Sigma-Regeln der Normalverteilung)',
      'komplexe-zahlen': 'Komplexe Zahlen nicht im Lehrplan',
      kegelschnitte: 'Kegelschnitte und Ortslinien von Ellipse/Parabel/Hyperbel nicht im Lehrplan',
      'matrix-abbildungen': 'Matrizen nur als Schreibweise für lineare Gleichungssysteme (siehe docs/lehrplaene/saarland-gymnasium-mathematik.md)',
      'taylor-polynome': 'nicht im Lehrplan (Hochschule)',
      'fourier-reihen': 'nicht im Lehrplan (Hochschule)',
    },
    'saarland-gymnasium-physik': {
      baendermodell: 'Bändermodell und Supraleitung kommen in den erfassten Lernbereichen der Oberstufe nicht vor (Halbleiter nur qualitativ in der Mittelstufe).',
      sensoren: 'Sensoren und Messschaltungen wie der Spannungsteiler sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stroemung: 'Strömungen, Bernoulli-Gleichung und Auftrieb am Tragflügel werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      laser: 'Laser (Besetzungsinversion, stimulierte Emission) kommt in den erfassten Lernbereichen nicht ausdrücklich vor.',
      standardmodell: 'Elementarteilchen und Standardmodell kommen in den erfassten Lernbereichen nicht vor (Kernaufbau nur bis Proton und Neutron).',
      minkowski: 'Spezielle Relativitätstheorie mit Raum-Zeit-Diagrammen kommt in den erfassten Lernbereichen nicht vor.',
      drehimpuls: 'Drehimpuls und Trägheitsmoment werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      hubble: 'Kosmologie, Rotverschiebung und Hubble-Beziehung kommen im Lehrplan nicht vor.',
      schall: 'Schall und Wellen erst in Klasse 12 (Mechanische Wellen); die Simulation ist für Klasse 5 bis 11 gedacht.',
      'schiefer-wurf': 'Einführungsphase nur mit senkrechtem Wurf; der waagerechte Wurf in der Hauptphase nur als qualitativer Vergleichsversuch (siehe docs/lehrplaene/saarland-gymnasium-physik.md)',
      'doppler-effekt': 'Doppler-Effekt nicht im Lehrplan',
      zeitdilatation: 'Spezielle Relativitätstheorie nicht im Lehrplan der Oberstufe',
    },
    'sachsen-gymnasium-mathematik': {
      verteilungen: 'Poisson-, hypergeometrische, geometrische und Exponentialverteilung werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      uebergangsmatrizen: 'Übergangsmatrizen und Markov-Ketten nicht im Lehrplan',
      'taylor-polynome': 'nicht im Lehrplan (Hochschule; siehe docs/lehrplaene/sachsen-gymnasium-mathematik.md)',
      'fourier-reihen': 'nicht im Lehrplan (Hochschule)',
      kugeln: 'Kugelgleichung und Tangentialebene nicht im Lehrplan (Kugeln nur als Körper in Klasse 9)',
      cavalieri: 'Prinzip von Cavalieri nicht im Lehrplan',
    },
    'sachsen-anhalt-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      zahlensysteme: 'Zahlensysteme und alte Zahlschriften werden in den erfassten Lernbereichen nicht genannt.',
      parameterkurven: 'Kurven in Parameterdarstellung und Polarkoordinaten kommen im Lehrplan nicht vor (Parameterform nur für Geraden und Ebenen).',
      'folgen-reihen': 'Folgen, Reihen und ihre Grenzwerte werden in den erfassten Lernbereichen der Klassen 10 bis 13 nicht genannt.',
      verteilungen: 'Poisson-, hypergeometrische, geometrische und Exponentialverteilung werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'uneigentliche-integrale': 'Uneigentliche Integrale werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      uebergangsmatrizen: 'Übergangsmatrizen und Markov-Ketten nicht im Lehrplan',
      richtungsfeld: 'Differenzialgleichungen und Richtungsfelder nicht im Lehrplan',
      'komplexe-zahlen': 'Komplexe Zahlen nicht im Lehrplan',
      kegelschnitte: 'Kegelschnitte und Ortslinien von Ellipse/Parabel/Hyperbel nicht im Lehrplan',
      cavalieri: 'Prinzip von Cavalieri nicht im Fachlehrplan (siehe docs/lehrplaene/sachsen-anhalt-gymnasium-mathematik.md)',
      kugeln: 'Kugeln nur als Körper in Schuljahrgang 7/8; Kugelgleichung und Tangentialebene nicht im Fachlehrplan',
      'matrix-abbildungen': 'Matrizen nicht im Fachlehrplan',
      signifikanztest: 'Hypothesentests nicht im Fachlehrplan (nur Prognose- und Vertrauensintervalle)',
      'taylor-polynome': 'nicht im Fachlehrplan (Hochschule)',
      'fourier-reihen': 'nicht im Fachlehrplan (Hochschule)',
    },
    'sachsen-anhalt-gymnasium-physik': {
      baendermodell: 'Bändermodell und Supraleitung kommen in den erfassten Lernbereichen der Oberstufe nicht vor (Halbleiter nur qualitativ in der Mittelstufe).',
      sensoren: 'Sensoren und Messschaltungen wie der Spannungsteiler sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stroemung: 'Strömungen, Bernoulli-Gleichung und Auftrieb am Tragflügel werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      laser: 'Laser (Besetzungsinversion, stimulierte Emission) kommt in den erfassten Lernbereichen nicht ausdrücklich vor.',
      standardmodell: 'Elementarteilchen und Standardmodell kommen in den erfassten Lernbereichen nicht vor (Kernaufbau nur bis Proton und Neutron).',
      drehimpuls: 'Drehimpuls und Trägheitsmoment werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      hubble: 'Kosmologie, Rotverschiebung und Hubble-Beziehung kommen im Lehrplan nicht vor.',
      'hr-diagramm': 'Astrophysik und Sterne kommen in den erfassten Lernbereichen nicht vor (bitte am Lehrplan prüfen).',
      'doppler-effekt': 'Doppler-Effekt nicht im Fachlehrplan (siehe docs/lehrplaene/sachsen-anhalt-gymnasium-physik.md)',
    },
    'schleswig-holstein-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      zahlensysteme: 'Zahlensysteme und alte Zahlschriften werden in den erfassten Lernbereichen nicht genannt.',
      parameterkurven: 'Kurven in Parameterdarstellung und Polarkoordinaten kommen im Lehrplan nicht vor (Parameterform nur für Geraden und Ebenen).',
      'folgen-reihen': 'Folgen, Reihen und ihre Grenzwerte werden in den erfassten Lernbereichen der Klassen 10 bis 13 nicht genannt.',
      kreisgleichung: 'Die Kreisgleichung in der Ebene kommt in den erfassten Lernbereichen nicht vor.',
      uebergangsmatrizen: 'Übergangsmatrizen und Markov-Ketten nicht im Lehrplan',
      richtungsfeld: 'Differenzialgleichungen und Richtungsfelder nicht im Lehrplan',
      'komplexe-zahlen': 'Komplexe Zahlen nicht im Lehrplan',
      kegelschnitte: 'Kegelschnitte und Ortslinien von Ellipse/Parabel/Hyperbel nicht im Lehrplan',
      cavalieri: 'Prinzip von Cavalieri nicht in den Fachanforderungen (siehe docs/lehrplaene/schleswig-holstein-gymnasium-mathematik.md)',
      'polstellen-asymptoten': 'gebrochenrationale Funktionen mit Polstellen nicht genannt (nur Verknüpfungen von Funktionen)',
      kugeln: 'Kugeln nur als Körper in der Sek. I; Kugelgleichung nicht in den Fachanforderungen',
      'matrix-abbildungen': 'Matrizen nur als Koeffizientenmatrix beim Gauß-Verfahren',
      'taylor-polynome': 'nicht in den Fachanforderungen (Hochschule)',
      'fourier-reihen': 'nicht in den Fachanforderungen (Hochschule)',
    },
    'schleswig-holstein-gymnasium-physik': {
      baendermodell: 'Bändermodell und Supraleitung kommen in den erfassten Lernbereichen der Oberstufe nicht vor (Halbleiter nur qualitativ in der Mittelstufe).',
      tunneleffekt: 'Der Tunneleffekt wird in den erfassten Lernbereichen nicht genannt; die Atomvorstellungen behandeln nur Energieniveaus, Orbitale und höchstens den Potentialtopf (bitte am Lehrplan prüfen).',
      sensoren: 'Sensoren und Messschaltungen wie der Spannungsteiler sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stroemung: 'Strömungen, Bernoulli-Gleichung und Auftrieb am Tragflügel werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      laser: 'Laser (Besetzungsinversion, stimulierte Emission) kommt in den erfassten Lernbereichen nicht ausdrücklich vor.',
      drehimpuls: 'Drehimpuls und Trägheitsmoment werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      leistung: 'Mechanische Arbeit und Leistung sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stromwirkungen: 'Wirkungen und Gefahren des Stroms sind in den erfassten Lernbereichen nicht ausdrücklich genannt (ggf. im Fach Naturwissenschaften 5/6).',
      'diode-transistor': 'Halbleiter, Diode und Transistor nicht in den Fachanforderungen (siehe docs/lehrplaene/schleswig-holstein-gymnasium-physik.md)',
      hebelgesetz: 'Hebel und Drehmoment nicht in den Fachanforderungen (siehe docs/lehrplaene/schleswig-holstein-gymnasium-physik.md)',
    },
    'thueringen-gymnasium-mathematik': {
      'lineare-optimierung': 'Lineare Optimierung wird in den erfassten Lernbereichen nicht genannt.',
      'funktionen-zwei-variablen': 'Funktionen mit zwei Veränderlichen werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      'platonische-koerper': 'Platonische Körper und der Eulersche Polyedersatz werden in den erfassten Lernbereichen nicht genannt.',
      'dynamische-systeme': 'Räuber-Beute-Modell, logistische Folge, Chaos und Fraktale werden in den erfassten Lernbereichen der Klassen 12 und 13 nicht genannt (bitte am Lehrplan prüfen).',
      zahlensysteme: 'Zahlensysteme und alte Zahlschriften werden in den erfassten Lernbereichen nicht genannt.',
      'folgen-reihen': 'Folgen, Reihen und ihre Grenzwerte werden in den erfassten Lernbereichen der Klassen 10 bis 13 nicht genannt.',
      verteilungen: 'Poisson-, hypergeometrische, geometrische und Exponentialverteilung werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      kreisgleichung: 'Die Kreisgleichung in der Ebene kommt in den erfassten Lernbereichen nicht vor.',
      'uneigentliche-integrale': 'Uneigentliche Integrale werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      ungleichungen: 'Ungleichungen nur in der Lernausgangslage (Grundschule) genannt, kein eigenes Ziel im Lehrplan.',
      cavalieri: 'Prinzip von Cavalieri nicht im Lehrplan.',
      'polstellen-asymptoten': 'Gebrochenrationale Funktionen nicht im Lehrplan (Asymptoten nur bei Potenzfunktionen in Klasse 10).',
      'newton-verfahren': 'Newton-Verfahren nicht im Lehrplan.',
      signifikanztest: 'Hypothesentests nicht im Lehrplan (nur Prognose- und Konfidenzintervalle auf eA).',
      richtungsfeld: 'Differenzialgleichungen und Richtungsfelder nicht im Lehrplan.',
      'taylor-polynome': 'nicht im Lehrplan (Hochschule).',
      'fourier-reihen': 'nicht im Lehrplan (Hochschule).',
      'komplexe-zahlen': 'Komplexe Zahlen nicht im Lehrplan.',
      kegelschnitte: 'Kegelschnitte und Ortslinien von Ellipse/Parabel/Hyperbel nicht im Lehrplan.',
      kugeln: 'Kugeln nur als Körper in Klasse 7/8; Kugelgleichung nicht im Lehrplan.',
      uebergangsmatrizen: 'Übergangsmatrizen und Markov-Ketten nicht im Lehrplan.',
      'matrix-abbildungen': 'Matrizen nur im Wahlbereich 2.4.7.3 (Gleichungssysteme, Determinanten), keine Abbildungsmatrizen.',
      parameterkurven: 'Parameterdarstellungen von Kurven und Polarkoordinaten kommen in den erfassten Lernbereichen nicht vor (bitte am Lehrplan prüfen).',
    },
    'baden-wuerttemberg-gymnasium-physik': {
      baendermodell: 'Bändermodell und Supraleitung kommen in den erfassten Lernbereichen der Oberstufe nicht vor (Halbleiter nur qualitativ in der Mittelstufe).',
      sensoren: 'Sensoren und Messschaltungen wie der Spannungsteiler sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stroemung: 'Strömungen und Tragflügel werden nicht genannt; Luftwiderstand steht nur beim Fall (dafür freier-fall). Zuordnung bitte am Lehrplan prüfen.',
      schleifenbahn: 'Scheinbare Planetenbewegung, Schleifenbahnen und Weltbilder kommen in den erfassten Lernbereichen der Klassen 9 bis 13 nicht vor (bitte am Lehrplan prüfen).',
      drehimpuls: 'Drehimpuls und Trägheitsmoment werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
    },
    'thueringen-gymnasium-physik': {
      baendermodell: 'Bändermodell und Supraleitung kommen in den erfassten Lernbereichen der Oberstufe nicht vor (Halbleiter nur qualitativ in der Mittelstufe).',
      tunneleffekt: 'Der Tunneleffekt wird in den erfassten Lernbereichen nicht genannt; die Atomvorstellungen behandeln nur Energieniveaus, Orbitale und höchstens den Potentialtopf (bitte am Lehrplan prüfen).',
      sensoren: 'Sensoren und Messschaltungen wie der Spannungsteiler sind in den erfassten Lernbereichen nicht ausdrücklich genannt.',
      stroemung: 'Strömungen, Bernoulli-Gleichung und Auftrieb am Tragflügel werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
      standardmodell: 'Elementarteilchen und Standardmodell kommen in den erfassten Lernbereichen nicht vor (Kernaufbau nur bis Proton und Neutron).',
      schleifenbahn: 'Scheinbare Planetenbewegung, Schleifenbahnen und Weltbilder kommen in den erfassten Lernbereichen der Klassen 9 bis 13 nicht vor (bitte am Lehrplan prüfen).',
      drehimpuls: 'Drehimpuls und Trägheitsmoment werden in den erfassten Lernbereichen nicht genannt (bitte am Lehrplan prüfen).',
    },
  };

  // Goldener Schnitt: nur ein Land nennt das Thema (Wahlbereich); sonst kein passender Lernbereich
  for (const c of STATE_CURRICULA.filter((x) => x.subject === 'mathematik' && x.id !== 'sachsen-gymnasium-mathematik')) {
    NOT_IN_CURRICULUM[c.id] = { ...NOT_IN_CURRICULUM[c.id], 'goldener-schnitt': 'Der goldene Schnitt wird in den erfassten Lernbereichen nicht genannt.' };
  }

  // Optische Täuschungen: nur Sachsen nennt das Thema (Wahlbereich „Unterhaltsame Geometrie“)
  for (const c of STATE_CURRICULA.filter((x) => x.subject === 'mathematik' && x.id !== 'sachsen-gymnasium-mathematik')) {
    NOT_IN_CURRICULUM[c.id] = { ...NOT_IN_CURRICULUM[c.id], 'optische-taeuschungen': 'Optische Täuschungen, unmögliche Figuren und Legespiele werden in den erfassten Lernbereichen nicht genannt.' };
  }

  // Biologie (Entwurf 01.01.2027): Themen, die der Plan des Landes nicht nennt
  const NOT_IN_BIOLOGY: Record<string, string[]> = {
    genregulation: ['bayern', 'berlin', 'brandenburg', 'hamburg', 'hessen', 'mecklenburg-vorpommern', 'niedersachsen', 'nordrhein-westfalen', 'sachsen-anhalt'],
    blutzucker: ['berlin', 'brandenburg', 'mecklenburg-vorpommern', 'niedersachsen'],
    bewegung: ['baden-wuerttemberg', 'hamburg', 'mecklenburg-vorpommern', 'niedersachsen', 'sachsen-anhalt'],
    osmose: ['bayern'],
    auge: ['nordrhein-westfalen'],
    artbildung: ['saarland'],
  };
  const BIOLOGY_REASON: Record<string, string> = {
    genregulation: 'Der Plan nennt Genregulation nur bei Eukaryoten; die Simulation zeigt Bakterien (Operon).',
    blutzucker: 'Die Blutzuckerregelung steht nicht in den erfassten Lernbereichen.',
    bewegung: 'Muskeln und Gelenke stehen nicht als Lernbereich im Plan.',
    osmose: 'Osmose wird in den erfassten Jahrgängen nicht genannt (Klasse 11 fehlt als Quelle).',
    auge: 'Das Auge steht in Nordrhein-Westfalen im Fach Physik.',
    artbildung: 'Artbildung fehlt in der Fassung 2026 und im Leistungskurs-Plan.',
  };
  for (const [simId, states] of Object.entries(NOT_IN_BIOLOGY))
    for (const state of states) {
      const id = `${state}-gymnasium-biologie`;
      NOT_IN_CURRICULUM[id] = { ...NOT_IN_CURRICULUM[id], [simId]: BIOLOGY_REASON[simId]! };
    }

  it.each(STATE_CURRICULA.map((c) => [c.id, c] as const))('%s ordnet jede fertige Simulation einem Jahrgang zu (oder begründet die Ausnahme)', (id, curriculum) => {
    const used = new Set(curriculum.grades.flatMap((g) => simulationsOfGrade(g)));
    const except = NOT_IN_CURRICULUM[id] ?? {};
    const missing = readySimulations()
      .filter((s) => s.subject === curriculum.subject && !used.has(s.id) && !(s.id in except))
      .map((s) => s.id);
    expect(missing, 'fehlen im Länder-Lehrplan (zuordnen oder in NOT_IN_CURRICULUM begründen)').toEqual([]);
    // Ausnahmen, die inzwischen zugeordnet sind, aus der Liste nehmen
    for (const simId of Object.keys(except)) expect(used.has(simId), `${simId} ist zugeordnet – Ausnahme streichen`).toBe(false);
  });

  it('fasst Doppeljahrgangsstufen zu einer Stufe zusammen', () => {
    const hessen = getCurriculum('hessen-gymnasium-mathematik');
    const stage = getCurriculumGrade(hessen.id, 5);
    expect(gradeLabel(stage)).toBe('5/6');
    // auch über den zweiten Jahrgang erreichbar
    expect(getCurriculumGrade(hessen.id, 6)).toBe(stage);
    // Brüche (Simulation für Klasse 6) stehen jetzt direkt in der Stufe 5/6
    expect(unitsOf(stage).find((u) => u.code === '1.1.3')?.simulations?.length).toBeGreaterThan(0);
    expect(sameUnitElsewhere(hessen, 5, unitsOf(stage).find((u) => u.code === '1.1.3')!)).toEqual([]);
    // Bayern hat keine Doppeljahrgangsstufen
    expect(getCurriculum('bayern-gymnasium-mathematik').grades.every((g) => g.toGrade === undefined)).toBe(true);
  });

  it.each(STATE_CURRICULA.map((c) => [c.id, c] as const))('%s hat keine zwei aufeinanderfolgenden Stufen mit gleichen Lernbereichen', (_id, curriculum) => {
    const sig = (g: (typeof curriculum.grades)[number]) => unitsOf(g).map((u) => `${u.code}|${u.title.de}`).join(';');
    const grades = [...curriculum.grades].sort((a, b) => a.grade - b.grade);
    for (let i = 1; i < grades.length; i++) {
      const prev = grades[i - 1]!;
      if (grades[i]!.grade === (prev.toGrade ?? prev.grade) + 1) expect(sig(grades[i]!), `${gradeLabel(prev)} und ${gradeLabel(grades[i]!)}`).not.toBe(sig(prev));
    }
  });

  it('bezeichnet Stufen als „7“, „5/6“ oder „7–10“', () => {
    const g = (grade: number, toGrade?: number) => ({ grade, toGrade, sourceUrl: 'https://x', units: [] });
    expect(gradeLabel(g(7))).toBe('7');
    expect(gradeLabel(g(5, 6))).toBe('5/6');
    expect(gradeLabel(g(7, 10))).toBe('7–10');
  });
});
