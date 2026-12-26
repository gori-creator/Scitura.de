import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { allSimulations, isHiddenSubject, PUBLIC_SUBJECTS, readySimulations, SUBJECTS } from '../src/curriculum';
import { allRoutes } from '../src/lib/routes';

/**
 * Fächer im Aufbau (`hidden`) sind nur über den direkten Link
 * erreichbar: Seiten werden gebaut, aber nirgends verlinkt oder gezählt.
 * `noindex` setzen die Ansichten selbst (SubjectView, AreaView, SimulationView),
 * die Sitemap lässt `noindex`-Seiten aus (tooling/sitemap.mjs).
 */
describe('versteckte Fächer', () => {
  const hidden = SUBJECTS.filter((s) => s.hidden);

  it('Chemie ist freigeschaltet (Endabnahme), alle drei Fächer öffentlich', () => {
    expect(isHiddenSubject('chemie')).toBe(false);
    expect(PUBLIC_SUBJECTS.map((s) => s.id)).toEqual(['mathematik', 'physik', 'chemie']);
  });

  it('Informatik und Biologie sind (noch) versteckt, öffentlich bleiben Mathematik, Physik und Chemie', () => {
    expect(isHiddenSubject('informatik')).toBe(true);
    expect(isHiddenSubject('biologie')).toBe(true);
    expect(PUBLIC_SUBJECTS.map((s) => s.id)).toEqual(['mathematik', 'physik', 'chemie']);
  });

  it('keine Simulation eines versteckten Fachs in Zahlen, Suche und Startseite', () => {
    for (const sim of readySimulations()) expect(isHiddenSubject(sim.subject)).toBe(false);
  });

  it('Seiten versteckter Fächer werden trotzdem gebaut (Link funktioniert)', () => {
    const routes = allRoutes();
    for (const subject of hidden) {
      expect(routes).toContainEqual({ kind: 'subject', subject: subject.id });
      for (const area of subject.areas) expect(routes).toContainEqual({ kind: 'area', subject: subject.id, area: area.id });
    }
    for (const sim of allSimulations().filter((s) => s.status === 'ready' && isHiddenSubject(s.subject))) {
      expect(routes).toContainEqual({ kind: 'simulation', id: sim.id });
    }
  });

  it('Komponenten und Ansichten listen Fächer nur über PUBLIC_SUBJECTS', () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const full = path.join(dir, name);
        if (statSync(full).isDirectory()) walk(full);
        else if (/\.(astro|ts)$/.test(name)) files.push(full);
      }
    };
    for (const dir of ['src/components', 'src/views', 'src/layouts', 'src/pages']) walk(dir);
    const offenders = files.filter((f) => /(?<![A-Z_])SUBJECTS\b/.test(readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
