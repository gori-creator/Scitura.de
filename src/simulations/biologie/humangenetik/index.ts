import { defineSimulation } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT } from '../../../sim-core/bio';
import { affected, after, BEFORE, childRisk, conflict, FAMILIES, family, frequencies, isRight, isX, MODES, PLATES, PRIOR, SAMPLES, share, SIGHTS, total, withVerdict, type Before, type Mode, type Sight, type Test, type Verdict } from './model';
import { BEFORE_NAMES, MODE_NAMES, SIGHT_NAMES, TEST_NAMES } from './names';
import { drawKaryogram, drawKaryotype, drawSight } from './scene-chrom';
import { drawCounsel, drawCross, drawFrequency } from './scene-erb';
import { certain, drawExclusion, drawGenotypes, drawReading, drawTree } from './scene-stamm';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const TREES = ['lesen', 'erbgang', 'genotypen'];
const TESTS = (['offen', 'neg', 'pos'] as const).map((k) => ({ value: k, label: TEST_NAMES[k] }));
const PRIORS = BEFORE.map((k) => ({ value: k, label: BEFORE_NAMES[k] }));
const GENOS = [
  { value: '0', label: L('kein Merkmalsallel', 'no trait allele') },
  { value: '1', label: L('ein Merkmalsallel', 'one trait allele') },
  { value: '2', label: L('zwei Merkmalsallele', 'two trait alleles') },
];

/**
 * Stammbäume beim Menschen: lesen, Erbgang durch Ausschluss, Genotypen, Kreuzung auch am X,
 * Rot-Grün-Sehschwäche, Karyogramm, Häufigkeit (Hardy-Weinberg), genetische Beratung, Aufgaben.
 * Alle Familien sind erfunden. Grundlagen der Kreuzung: `mendel`; Fehlverteilung: `meiose`.
 */
export default defineSimulation({
  id: 'humangenetik',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  animated: true,
  animatedIf: (v) => v.mode === 'genotypen',
  images: { blutroehrchen: 'blutroehrchen.webp', speichelprobe: 'speichelprobe.webp', walderdbeere: 'walderdbeere.webp' },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'lesen', label: L('Stammbaum lesen', 'Read a pedigree') },
        { value: 'erbgang', label: L('Erbgang finden', 'Find the mode') },
        { value: 'genotypen', label: L('Genotypen', 'Genotypes') },
        { value: 'kreuz', label: L('Söhne und Töchter', 'Sons and daughters') },
        { value: 'sehen', label: L('Rot-Grün-Sehschwäche', 'Red-green blindness') },
        { value: 'karyo', label: L('Karyogramm', 'Karyogram') },
        { value: 'haeufig', label: L('Wie häufig?', 'How common?') },
        { value: 'beratung', label: L('Genetische Beratung', 'Genetic counselling') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'lesen',
    },
    { key: 'fam', type: 'number', label: L('Familie', 'Family'), min: 1, max: FAMILIES, step: 1, default: 1, visibleIf: is(...TREES) },
    { key: 'person', type: 'number', label: L('Person', 'Person'), min: 1, max: 12, step: 1, default: 6, visibleIf: is('lesen', 'genotypen') },
    { key: 'erb', type: 'choice', label: L('Erbgang', 'Mode of inheritance'), options: MODES.map((k) => ({ value: k, label: MODE_NAMES[k] })), default: 'ar', visibleIf: is('erbgang', 'genotypen', 'kreuz') },
    { key: 'urteil', type: 'text', label: L('Entscheidungen', 'decisions'), default: '', maxLength: 4, control: false },
    { key: 'mutter', type: 'choice', label: L('Mutter', 'Mother'), options: GENOS, default: '1', visibleIf: is('kreuz') },
    { key: 'vater', type: 'choice', label: L('Vater', 'Father'), options: GENOS, default: '1', visibleIf: is('kreuz') },
    { key: 'los', type: 'number', label: L('Ziehung', 'draw'), min: 0, max: 99, step: 1, default: 0, control: false },
    { key: 'sicht', type: 'choice', label: L('Auge', 'Eye'), options: SIGHTS.map((k) => ({ value: k, label: SIGHT_NAMES[k] })), default: 'normal', visibleIf: is('sehen') },
    { key: 'tafel', type: 'number', label: L('Farbtafel', 'Colour plate'), min: 1, max: PLATES.length, step: 1, default: 1, visibleIf: is('sehen') },
    { key: 'kn', type: 'number', label: L('Karyogramm', 'Karyogram'), min: 1, max: SAMPLES.length, step: 1, default: 2, visibleIf: is('karyo') },
    { key: 'tipp', type: 'text', label: L('Tipp', 'guess'), default: '', maxLength: 12, control: false },
    { key: 'q', type: 'number', label: L('Anteil des Merkmalsallels', 'Share of the trait allele'), unit: '%', min: 1, max: 50, step: 1, default: 8, visibleIf: is('haeufig') },
    { key: 'ort', type: 'choice', label: L('Ort des Gens', 'Where the gene is'), options: [{ value: 'auto', label: L('Chromosom 1 bis 22', 'chromosome 1 to 22') }, { value: 'x', label: L('X-Chromosom', 'X chromosome') }], default: 'auto', visibleIf: is('haeufig') },
    { key: 'va', type: 'choice', label: L('Partner A', 'Partner A'), options: PRIORS, default: 'geschwister', visibleIf: is('beratung') },
    { key: 'ta', type: 'choice', label: L('Gentest A', 'Genetic test A'), options: TESTS, default: 'offen', visibleIf: is('beratung') },
    { key: 'vb', type: 'choice', label: L('Partnerin B', 'Partner B'), options: PRIORS, default: 'allgemein', visibleIf: is('beratung') },
    { key: 'tb', type: 'choice', label: L('Gentest B', 'Genetic test B'), options: TESTS, default: 'offen', visibleIf: is('beratung') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'familie', label: L('Nächste Familie', 'Next family'), primary: true, visibleIf: is(...TREES) },
    { id: 'losen', label: L('100 Kinder auslosen', 'Draw 100 children'), primary: true, visibleIf: is('kreuz') },
    { id: 'tafel', label: L('Nächste Tafel', 'Next plate'), primary: true, visibleIf: is('sehen') },
    { id: 'karyo', label: L('Nächstes Karyogramm', 'Next karyogram'), primary: true, visibleIf: is('karyo') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'lesen'
      ? L('Tippe Personen an und verfolge die Linien.', 'Tap people and follow the lines.')
      : v.mode === 'erbgang'
        ? L('Suche für jeden Erbgang eine Familie aus Eltern und Kind, die nicht passt.', 'For each mode, look for parents and a child that do not fit.')
        : v.mode === 'genotypen'
          ? L('Tippe Personen an und wechsle den Erbgang.', 'Tap people and switch the mode of inheritance.')
          : v.mode === 'kreuz'
            ? L('Ändere die Eltern und vergleiche Söhne und Töchter.', 'Change the parents and compare sons and daughters.')
            : v.mode === 'sehen'
              ? L('Lies die Zahl und wechsle dann das Auge.', 'Read the number, then switch the eye.')
              : v.mode === 'karyo'
                ? L('Zähle die Chromosomen und tippe den passenden Befund an.', 'Count the chromosomes and tap the matching result.')
                : v.mode === 'haeufig'
                  ? L('Ziehe im Diagramm den Anteil des Allels.', 'Drag the share of the allele in the diagram.')
                  : v.mode === 'beratung'
                    ? L('Ändere Vorgeschichte und Gentests.', 'Change family history and genetic tests.')
                    : QUIZ_HINT,
  readouts: [
    { key: 'anzahl', label: L('Mit Merkmal', 'With the trait'), spoiler: true },
    { key: 'richtig', label: L('Richtig entschieden', 'Decided correctly'), spoiler: true },
    { key: 'sicher', label: L('Genotyp sicher', 'Genotype certain'), spoiler: true },
    { key: 'soehne', label: L('Söhne mit Merkmal', 'Sons with the trait'), spoiler: true },
    { key: 'toechter', label: L('Töchter mit Merkmal', 'Daughters with the trait'), spoiler: true },
    { key: 'zahl', label: L('Chromosomen', 'Chromosomes'), spoiler: true },
    { key: 'betroffen', label: L('Mit Merkmal', 'With the trait'), spoiler: true },
    { key: 'risiko', label: L('Kind mit Merkmal', 'Child with the trait'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'start', label: L('Erste Familie', 'First family'), values: { mode: 'lesen', fam: 1, person: 6 } },
    { id: 'rezessiv', label: L('Was bleibt übrig?', 'What remains?'), values: { mode: 'erbgang', fam: 1, erb: 'ad', urteil: '' } },
    { id: 'mehrere', label: L('Nicht eindeutig', 'Not clear-cut'), values: { mode: 'erbgang', fam: 4, erb: 'ad', urteil: '' } },
    { id: 'geno', label: L('Wer trägt ein a?', 'Who carries an a?'), values: { mode: 'genotypen', fam: 1, erb: 'ar', person: 1 } },
    { id: 'bluter', label: L('Überträgerin und Vater ohne Merkmal', 'Carrier and father without the trait'), values: { mode: 'kreuz', erb: 'xr', mutter: '1', vater: '0', los: 0 } },
    { id: 'dominant', label: L('Ein Elternteil mit dominantem Allel', 'One parent with a dominant allele'), values: { mode: 'kreuz', erb: 'ad', mutter: '1', vater: '0', los: 0 } },
    { id: 'farben', label: L('Mit anderen Augen', 'Through other eyes'), values: { mode: 'sehen', sicht: 'deutan', tafel: 7 } },
    { id: 'karyo', label: L('47 Chromosomen', '47 chromosomes'), values: { mode: 'karyo', kn: 2, tipp: '' } },
    { id: 'rotgruen', label: L('8 % auf dem X-Chromosom', '8% on the X chromosome'), values: { mode: 'haeufig', ort: 'x', q: 8 } },
    { id: 'selten', label: L('Seltenes rezessives Allel', 'Rare recessive allele'), values: { mode: 'haeufig', ort: 'auto', q: 2 } },
    { id: 'negativ', label: L('Test negativ', 'Negative test'), values: { mode: 'beratung', va: 'geschwister', ta: 'neg', vb: 'allgemein', tb: 'offen' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const father = () => Math.min(Number(p.vater), isX(p.erb as Mode) ? 1 : 2);
    const pct = (x: number) => `${ctx.fmt.num(x * 100, 0)} %`;
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => ('ped' in f ? drawTree(v, r, family(f.ped), { mark: f.mark }) : drawKaryogram(v, r, f.karyo)),
      moving: (mode) => mode === 'genotypen',
      tap(id) {
        const [kind, k, z] = id.split('-') as [string, string, string];
        if (kind === 'person') ctx.set({ person: Number(k) });
        else if (kind === 'erb') ctx.set({ erb: k as Mode });
        else if (kind === 'urteil') {
          const i = MODES.indexOf(k as Mode);
          ctx.set({ erb: k as Mode, urteil: withVerdict(p.urteil, i, z as Verdict) });
          if (!ctx.hidden && p.urteil[i] === z) ctx.announce(ctx.t(isRight(family(p.fam), p.urteil, i) ? 'sayRight' : 'sayWrong'));
        } else if (kind === 'sicht') ctx.set({ sicht: k as Sight });
        else if (kind === 'tipp') {
          ctx.set({ tipp: k });
          if (!ctx.hidden) ctx.announce(ctx.t(k === SAMPLES[p.kn - 1] ? 'sayRight' : 'sayWrong'));
        } else if (kind === 'vor') ctx.set(k === 'a' ? { va: z as Before } : { vb: z as Before });
        else if (kind === 'test') ctx.set(k === 'a' ? { ta: z as Test } : { tb: z as Test });
      },
      readouts(mode) {
        const m = p.erb as Mode;
        const ped = family(p.fam);
        ctx.readout('anzahl', mode === 'lesen' ? ctx.t('ofTwelve').replace('#', String(ped.filter((q) => q.affected).length)) : null);
        ctx.readout('richtig', mode === 'erbgang' ? ctx.t('ofFour').replace('#', String(MODES.filter((_, i) => isRight(ped, p.urteil, i)).length)) : null);
        ctx.readout('sicher', mode === 'genotypen' && !conflict(ped, m) ? ctx.t('ofTwelve').replace('#', String(certain(p.fam, m))) : null);
        ctx.readout('soehne', mode === 'kreuz' ? pct(share(m, Number(p.mutter), father(), 'm', affected)) : null);
        ctx.readout('toechter', mode === 'kreuz' ? pct(share(m, Number(p.mutter), father(), 'f', affected)) : null);
        ctx.readout('zahl', mode === 'karyo' && p.tipp === SAMPLES[p.kn - 1] ? String(total(SAMPLES[p.kn - 1]!)) : null);
        ctx.readout('betroffen', mode === 'haeufig' && p.ort === 'auto' ? `${ctx.fmt.num(frequencies(p.q / 100, false, 'f')[2] * 100, 2)} %` : null);
        ctx.readout('risiko', mode === 'beratung' ? `${ctx.fmt.num(childRisk(after(PRIOR[p.va as Before], p.ta as Test), after(PRIOR[p.vb as Before], p.tb as Test)) * 100, 2)} %` : null);
      },
      action(id) {
        if (id === 'familie') ctx.set({ fam: (p.fam % FAMILIES) + 1, urteil: '' });
        else if (id === 'losen') ctx.set({ los: (p.los % 99) + 1 });
        else if (id === 'tafel') ctx.set({ tafel: (p.tafel % PLATES.length) + 1 });
        else if (id === 'karyo') ctx.set({ kn: (p.kn % SAMPLES.length) + 1, tipp: '' });
      },
      draw(v, r, mode) {
        const m = p.erb as Mode;
        if (mode === 'lesen') drawReading(v, r, p.fam, p.person);
        else if (mode === 'erbgang') drawExclusion(v, r, p.fam, m, p.urteil);
        else if (mode === 'genotypen') drawGenotypes(v, r, p.fam, m, p.person);
        else if (mode === 'kreuz') drawCross(v, r, m, Number(p.mutter), father(), p.los, p.los > 0);
        else if (mode === 'sehen') drawSight(v, r, p.tafel, p.sicht as Sight);
        else if (mode === 'karyo') drawKaryotype(v, r, p.kn, SAMPLES[p.kn - 1]!, p.tipp);
        else if (mode === 'haeufig') drawFrequency(v, r, p.q / 100, p.ort === 'x', (q) => ctx.set({ q }));
        else drawCounsel(v, r, { before: p.va as Before, test: p.ta as Test }, { before: p.vb as Before, test: p.tb as Test });
      },
    });
  },
});
