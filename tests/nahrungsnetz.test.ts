import { describe, expect, it } from 'vitest';
import {
  ALL_SPECIES, cards, cascade, chainSolved, complete, DEFAULT_GONE, energy, formatArrows, formatChain, HABITATS, habitatOf, judge, level, lost, parseArrows, parseChain, place, preyOf, pyramid,
  rightArrows, solvedArrows, solvedChain, speciesOf, trace, WEBS, widths, type Habitat, type SpeciesId,
} from '../src/simulations/biologie/nahrungsnetz/model';
import { NAMES, notEaten, STRINGS, theEn } from '../src/simulations/biologie/nahrungsnetz/strings';
import { checkTask, FOLLOWS, KINDS, makeTask, type Level } from '../src/simulations/biologie/nahrungsnetz/tasks';
import { XPOS } from '../src/simulations/biologie/nahrungsnetz/web';

const links = (h: Habitat) => WEBS[h].links.map((l) => `${l.from}>${l.to}`).sort();
const effects = (h: Habitat, s: SpeciesId) => Object.fromEntries(cascade(h, s).map((e) => [e.id, e.tendency]));

describe('Nahrungsnetz: Arten und Verbindungen aus dem Steckbrief', () => {
  it('Wald: jede Verbindung', () => {
    expect(links('wald')).toEqual(
      ['eiche>raupe', 'raupe>blaumeise', 'blaumeise>sperber', 'eiche>waldmaus', 'waldmaus>fuchs', 'waldmaus>waldkauz', 'graeser>reh', 'graeser>waldmaus', 'reh>fuchs'].sort(),
    );
    expect(WEBS.wald.links.filter((l) => l.rare).map((l) => l.from)).toEqual(['reh']);
    // Der Sperber jagt fast nur Vögel
    expect(preyOf('wald', 'sperber').map((l) => l.from)).toEqual(['blaumeise']);
  });
  it('See: Kette und Reiher, dazu die Schlammschnecke an den Algen', () => {
    expect(links('see')).toEqual(['algen>wasserfloh', 'algen>schnecke', 'wasserfloh>rotauge', 'rotauge>hecht', 'rotauge>graureiher'].sort());
  });
  it('Wiese: jede Verbindung', () => {
    expect(links('wiese')).toEqual(['wgras>feldmaus', 'klee>feldmaus', 'wgras>heuschrecke', 'feldmaus>bussard', 'feldmaus>storch', 'heuschrecke>spinne', 'heuschrecke>storch'].sort());
  });
  it('Ernährungsstufen', () => {
    const table: Record<SpeciesId, number> = {
      eiche: 1, graeser: 1, raupe: 2, waldmaus: 2, reh: 2, blaumeise: 3, fuchs: 3, waldkauz: 3, sperber: 4,
      algen: 1, schilf: 1, wasserfloh: 2, schnecke: 2, rotauge: 3, hecht: 4, graureiher: 4,
      wgras: 1, klee: 1, feldmaus: 2, heuschrecke: 2, spinne: 3, bussard: 3, storch: 3,
    };
    expect(ALL_SPECIES.slice().sort()).toEqual(Object.keys(table).sort());
    for (const h of HABITATS)
      for (const s of speciesOf(h)) {
        expect(level(h, s), s).toBe(table[s]);
        // die Zeile im Bild ist die Ernährungsstufe
        expect(WEBS[h].rows[level(h, s) - 1]).toContain(s);
        expect(habitatOf(s)).toBe(h);
        expect(XPOS[s]).toBeGreaterThan(0);
        expect(NAMES[s]).toBeDefined();
      }
  });
  it('Destruenten', () => {
    expect(WEBS.wald.decomposers).toEqual(['regenwurm', 'pilze', 'bakterien']);
  });
  it('Beispielketten sind richtig', () => {
    expect(WEBS.wald.chain).toEqual(['eiche', 'raupe', 'blaumeise', 'sperber']);
    expect(WEBS.see.chain).toEqual(['algen', 'wasserfloh', 'rotauge', 'hecht']);
    for (const h of HABITATS) for (let i = 1; i < WEBS[h].chain.length; i++) expect(judge(h, WEBS[h].chain[i - 1]!, WEBS[h].chain[i]!)).toBe('richtig');
  });
});

describe('Nahrungsnetz: Kette legen und Netz knüpfen', () => {
  it('Kette: Karten sind gemischt, Lösung und Tauschen', () => {
    for (const h of HABITATS) {
      expect(cards(h)).not.toEqual(WEBS[h].chain);
      expect(cards(h).slice().sort()).toEqual(WEBS[h].chain.slice().sort());
      expect(chainSolved(h, parseChain(h, solvedChain(h)))).toBe(true);
      expect(parseChain(h, '')).toEqual(WEBS[h].chain.map(() => null));
      expect(formatChain(h, parseChain(h, ''))).toBe('');
    }
    const a = place(parseChain('wald', ''), 'eiche', 0);
    expect(place(a, 'eiche', 2)).toEqual([null, null, 'eiche', null]);
    expect(place(place(a, 'raupe', 1), 'raupe', 0)).toEqual(['raupe', 'eiche', null, null]);
    expect(parseChain('wald', '1111').filter(Boolean)).toHaveLength(1);
    expect(parseChain('wald', '9x')).toEqual([null, null, null, null]);
  });
  it('Netz: richtig, falsch herum, nicht vorhanden', () => {
    expect(judge('wald', 'eiche', 'raupe')).toBe('richtig');
    expect(judge('wald', 'raupe', 'eiche')).toBe('falschherum');
    expect(judge('wald', 'eiche', 'fuchs')).toBe('nein');
    for (const h of HABITATS) {
      const all = parseArrows(h, solvedArrows(h));
      expect(all).toHaveLength(WEBS[h].links.length);
      expect(rightArrows(h, all)).toBe(WEBS[h].links.length);
      for (const s of speciesOf(h)) expect(complete(h, s, all)).toBe(h === 'see' && s === 'schilf' ? false : true);
      expect(formatArrows(h, all)).toBe(solvedArrows(h));
      expect(solvedArrows(h).length).toBeLessThanOrEqual(90);
    }
    expect(parseArrows('wald', '0.0,99.1,a.b,0.2,2.0')).toEqual([['eiche', 'raupe']]);
  });
});

describe('Nahrungsnetz: eine Art fehlt', () => {
  it('ohne Blaumeise: mehr Raupen, weniger Eiche, weniger Sperber', () => {
    expect(effects('wald', 'blaumeise')).toEqual({ raupe: 'mehr', sperber: 'weniger', eiche: 'weniger', waldmaus: 'unklar' });
  });
  it('ohne Sperber: die Folge läuft bis zur Eiche', () => {
    const all = cascade('wald', 'sperber');
    expect(effects('wald', 'sperber')).toEqual({ blaumeise: 'mehr', raupe: 'weniger', eiche: 'mehr', waldmaus: 'unklar' });
    expect(trace(all, 'eiche')).toEqual(['sperber', 'blaumeise', 'raupe', 'eiche']);
  });
  it('ohne Eiche', () => {
    expect(effects('wald', 'eiche')).toEqual({ raupe: 'weniger', waldmaus: 'unklar', blaumeise: 'weniger', sperber: 'weniger' });
  });
  it('Ausweichnahrung und seltene Verbindung bleiben offen', () => {
    expect(effects('wald', 'fuchs')).toEqual({ waldmaus: 'unklar', reh: 'unklar' });
    expect(effects('wald', 'waldmaus')).toMatchObject({ waldkauz: 'weniger', fuchs: 'weniger', eiche: 'unklar', graeser: 'unklar', reh: 'unklar' });
    expect(effects('wald', 'reh')).toEqual({ graeser: 'unklar', fuchs: 'unklar' });
    expect(effects('wald', 'graeser')).toMatchObject({ reh: 'weniger', waldmaus: 'unklar', fuchs: 'unklar' });
    expect(effects('wald', 'waldkauz')).toEqual({ waldmaus: 'unklar' });
  });
  it('See und Wiese', () => {
    expect(effects('see', 'rotauge')).toMatchObject({ wasserfloh: 'mehr', hecht: 'weniger', graureiher: 'weniger', algen: 'weniger', schnecke: 'weniger' });
    expect(effects('see', 'algen')).toEqual({ wasserfloh: 'weniger', schnecke: 'weniger', rotauge: 'weniger', hecht: 'weniger', graureiher: 'weniger' });
    expect(effects('see', 'hecht')).toEqual({ rotauge: 'unklar' });
    expect(effects('see', 'schilf')).toEqual({});
    expect(effects('wiese', 'heuschrecke')).toEqual({ wgras: 'unklar', spinne: 'weniger', storch: 'unklar' });
    expect(effects('wiese', 'feldmaus')).toMatchObject({ klee: 'mehr', wgras: 'unklar', bussard: 'weniger', storch: 'unklar' });
  });
  it('jede Art: keine Folge für die fehlende Art, jede Art höchstens einmal, Ursachen vorhanden', () => {
    for (const h of HABITATS)
      for (const s of speciesOf(h)) {
        const all = cascade(h, s);
        const ids = all.map((e) => e.id);
        expect(ids).not.toContain(s);
        expect(new Set(ids).size).toBe(ids.length);
        for (const e of all) {
          expect(e.causes.length).toBeGreaterThan(0);
          expect(trace(all, e.id)[0]).toBe(s);
        }
      }
    for (const h of HABITATS) expect(speciesOf(h)).toContain(DEFAULT_GONE[h]);
  });
});

describe('Nahrungsnetz: Energie und Pyramiden', () => {
  it('Prüfwerte', () => {
    expect(energy(10_000, 10)).toEqual([10_000, 1000, 100, 10]);
    expect(energy(10_000, 20)).toEqual([10_000, 2000, 400, 80]);
    expect(lost(10_000, 10)).toBe(9000);
  });
  it('Breiten im Verhältnis 1 : 0,1 : 0,01', () => {
    const w = widths(pyramid('energie', false, 10_000, 10));
    expect(w).toEqual([1, 0.1, 0.01, 0.001]);
  });
  it('Zahlenpyramide Baum und Umkehr', () => {
    expect(pyramid('zahl', true).map((l) => l.value)).toEqual([1, 10_000, 40, 1]);
    const masse = pyramid('masse', true).map((l) => l.value);
    expect(masse[1]!).toBeGreaterThan(masse[0]!);
    for (const t of ['masse', 'zahl'] as const) {
      const v = pyramid(t, false).map((l) => l.value);
      for (let i = 1; i < v.length; i++) expect(v[i]!).toBeLessThan(v[i - 1]!);
    }
    // Energie kann nie auf dem Kopf stehen
    for (let eta = 5; eta <= 20; eta++) {
      const v = pyramid('energie', true, 10_000, eta).map((l) => l.value);
      for (let i = 1; i < v.length; i++) expect(v[i]!).toBeLessThan(v[i - 1]!);
    }
    for (const l of (['energie', 'masse', 'zahl'] as const).flatMap((t) => [...pyramid(t, false), ...pyramid(t, true)]))
      for (const lang of ['de', 'en'] as const) if (!l.name.startsWith('tl')) expect(STRINGS[lang][l.name], l.name).toBeTruthy();
  });
});

describe('Nahrungsnetz: Aufgaben', () => {
  const levels: Level[] = ['grund', 'erhoeht'];
  const all = levels.flatMap((level) => Array.from({ length: 300 }, (_, i) => makeTask(i + 1, level)));

  it('mindestens zwölf Arten auf zwei Niveaus', () => {
    expect(new Set([...KINDS.grund, ...KINDS.erhoeht]).size).toBeGreaterThanOrEqual(12);
  });
  it('die Lösung wird angenommen, Falsches nicht', () => {
    for (const t of all) {
      const right = t.choices ? String(t.answer) : String(t.answer).replace('.', ',');
      expect(checkTask(t, right), `${t.level} ${t.n}`).toBe(true);
      expect(checkTask(t, String(t.answer + 1)), `${t.level} ${t.n}`).toBe(false);
      expect(checkTask(t, 'abc')).toBeNull();
    }
    const big = all.find((t) => !t.choices && t.answer >= 1000)!;
    expect(checkTask(big, big.answer.toLocaleString('de-DE'))).toBe(true);
  });
  it('Antworten sind eindeutig und in beiden Sprachen da', () => {
    for (const t of all) {
      expect(t.question.de && t.question.en && t.solution.de && t.solution.en).toBeTruthy();
      expect(t.question.de + t.question.en + t.solution.de + t.solution.en).not.toMatch(/undefined|NaN/);
      if (!t.choices) continue;
      expect(t.choices.length).toBe(4);
      for (const lang of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[lang])).size, `${t.level} ${t.n}`).toBe(t.choices.length);
    }
  });
  it('die richtige Antwort ist nicht immer die längste', () => {
    const choice = all.filter((t) => t.choices);
    const longest = choice.filter((t) => {
      const l = t.choices!.map((c) => c.de.length);
      return l[t.answer - 1] === Math.max(...l) && l.filter((x) => x === Math.max(...l)).length === 1;
    });
    expect(longest.length / choice.length).toBeLessThan(0.45);
  });
  it('Rechenaufgaben nachgerechnet', () => {
    for (const t of all) {
      const { start, eta, k } = t.data as { start: number; eta: number; k: number };
      if (t.kind === 'energie') expect(t.answer).toBeCloseTo(start * (eta / 100) ** k, 8);
      if (t.kind === 'prozent') expect(t.answer).toBe(eta);
      if (t.kind === 'verlust') expect(t.answer).toBeCloseTo(start * (1 - eta / 100), 8);
      if (t.kind === 'faktor') expect(t.answer).toBeCloseTo((100 / eta) ** 2, 8);
    }
  });
  it('Folgen und Netzfragen passen zum Modell', () => {
    for (const t of all.filter((x) => x.kind === 'folge')) {
      const { h, gone, target } = t.data as { h: Habitat; gone: SpeciesId; target: SpeciesId };
      const e = cascade(h, gone).find((x) => x.id === target)!;
      expect(t.choices![t.answer - 1]!.de).toContain(e.tendency === 'mehr' ? 'mehr' : e.tendency === 'weniger' ? 'weniger' : 'offen');
    }
    for (const [h, gone, target] of FOLLOWS) expect(cascade(h, gone).map((e) => e.id), `${gone} ${target}`).toContain(target);
    for (const t of all.filter((x) => x.kind === 'frisst')) {
      const { h, s, right } = t.data as { h: Habitat; s: SpeciesId; right: SpeciesId };
      expect(judge(h, right, s)).toBe('richtig');
      const wrong = t.choices!.filter((_, i) => i !== t.answer - 1).map((c) => speciesOf(h).find((x) => NAMES[x][0] === c.de)!);
      for (const w of wrong) expect(judge(h, w, s)).not.toBe('richtig');
    }
  });
});

it('englische Sätze: Gräser und Kräuter mit „and“ statt Komma', () => {
  for (const s of ALL_SPECIES) expect(theEn(s)).not.toContain(',');
  expect(notEaten('graeser', 'fuchs', 'en')).toBe('The fox does not eat the grasses and herbs.');
});
