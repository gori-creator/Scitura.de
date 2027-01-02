import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { art, widthOf } from './draw';
import { BASES, CHROM_TYPES, damage, geneResult, GENE, GENS, KINDS, PLANTS, series, T_END, chromosomes, type ChromType, type Kind, type Place, type Plant } from './model';
import { CHROM, EFFECT, KIND, PLANT } from './names';
import { drawChrom, drawGene } from './scene-gen';
import { CASE_TEXT, CASES, drawGenome, drawModi, type Case } from './scene-genom';
import { drawSickle, drawUv } from './scene-uv';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  const h = Math.min(r.h * 0.7, ((r.w - 24) * 100) / widthOf(f.pic, 100));
  art(v, f.pic, r.x + r.w / 2, r.y + (r.h + h) / 2, h);
};

const IMAGES = ['gartenerdbeere', 'walderdbeere', 'kulturbanane', 'wildbanane', 'loewenzahn-berg', 'loewenzahn-tal', 'tagpfauenauge', 'erythrozyt-rund', 'erythrozyt-sichel', 'sonnencreme', 'hantel'];

/**
 * Mutationen und ihre Folgen: Gen-, Chromosomen- und Genommutation, UV-Schäden und Reparatur,
 * Modifikation, Sichelzellen und Malaria, Aufgaben. Übersetzung des Codes: `proteinbiosynthese`.
 */
export default defineSimulation({
  id: 'mutation',
  layout: { aspect: 1.55, aspectNarrow: 0.54 },
  animated: true,
  animatedIf: (v) => v.mode === 'uv' || v.mode === 'chrom',
  images: Object.fromEntries(IMAGES.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'gen', label: L('Im Gen', 'In the gene') },
        { value: 'chrom', label: L('Am Chromosom', 'On the chromosome') },
        { value: 'genom', label: L('Ganze Sätze', 'Whole sets') },
        { value: 'uv', label: L('UV und Reparatur', 'UV and repair') },
        { value: 'modi', label: L('Mutation oder Modifikation?', 'Mutation or modification?') },
        { value: 'sichel', label: L('Sichelzellen und Malaria', 'Sickle cells and malaria') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'gen',
    },
    { key: 'art', type: 'choice', label: L('Art der Änderung', 'Kind of change'), options: KINDS.map((k) => ({ value: k, label: KIND[k] })), default: 'tausch', visibleIf: is('gen') },
    { key: 'pos', type: 'number', label: L('Stelle im Gen (Base)', 'Position in the gene (base)'), min: 1, max: GENE.length, step: 1, default: 20, visibleIf: is('gen') },
    { key: 'b', type: 'choice', label: L('Neue Base', 'New base'), options: BASES.map((x) => ({ value: x, label: L(x, x) })), default: 'T', visibleIf: (v) => v.mode === 'gen' && v.art !== 'verlust' },
    { key: 'typ', type: 'choice', label: L('Art der Mutation', 'Kind of mutation'), options: CHROM_TYPES.map((t) => ({ value: t, label: CHROM[t].name })), default: 'verlust', visibleIf: is('chrom') },
    { key: 'schritt', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 3, step: 1, default: 3, visibleIf: is('chrom') },
    { key: 'bsp', type: 'choice', label: L('Pflanze', 'Plant'), options: PLANTS.map((p) => ({ value: p, label: PLANT[p].title })), default: 'erdbeere', visibleIf: is('genom') },
    { key: 'f', type: 'choice', label: L('Keimzellen von', 'Gametes of'), options: [{ value: 'wild', label: L('Wildform', 'wild form') }, { value: 'kultur', label: L('Kulturform', 'cultivated form') }], default: 'kultur', visibleIf: is('genom') },
    { key: 'dosis', type: 'number', label: L('Stärke der UV-Strahlung', 'Strength of UV light'), min: 1, max: 11, step: 1, default: 6, visibleIf: is('uv') },
    { key: 'schutz', type: 'choice', label: L('Lichtschutzfaktor', 'Sun protection factor'), options: [{ value: '1', label: L('ohne', 'none') }, { value: '10', label: L('LSF 10', 'SPF 10') }, { value: '30', label: L('LSF 30', 'SPF 30') }, { value: '50', label: L('LSF 50', 'SPF 50') }], default: '1', visibleIf: is('uv') },
    { key: 'rep', type: 'boolean', label: L('Reparatur', 'Repair'), default: true, visibleIf: is('uv') },
    { key: 'std', type: 'number', label: L('Zeit (Stunden)', 'Time (hours)'), min: 0, max: T_END, step: 0.5, default: 1, visibleIf: is('uv') },
    { key: 'fall', type: 'choice', label: L('Beispiel', 'Example'), options: CASES.map((c) => ({ value: c, label: CASE_TEXT[c].name })), default: 'loewenzahn', visibleIf: is('modi') },
    { key: 'zr', type: 'number', label: L('Stand im Versuch', 'Stage of the experiment'), min: 0, max: 2, step: 1, default: 1, visibleIf: (v) => v.mode === 'modi' && v.fall === 'loewenzahn' },
    { key: 'e', type: 'text', label: L('Entscheidung', 'Decision'), default: '', maxLength: 3, control: false },
    { key: 'ort', type: 'choice', label: L('Ort', 'Place'), options: [{ value: 'mit', label: L('mit Malaria', 'with malaria') }, { value: 'ohne', label: L('ohne Malaria', 'without malaria') }], default: 'mit', visibleIf: is('sichel') },
    { key: 'gen', type: 'number', label: L('Generation', 'Generation'), min: 0, max: GENS, step: 1, default: 40, visibleIf: is('sichel') },
    ...QUIZ_PARAMS,
  ],
  actions: [...QUIZ_ACTIONS],
  hint: (v) =>
    v.mode === 'gen'
      ? L('Tippe eine Base „vorher“ an und wähle, was mit ihr geschieht.', 'Tap a base in “before” and choose what happens to it.')
      : v.mode === 'chrom'
        ? L('Wähle die Art und gehe Schritt für Schritt: Bruch, Bewegen, neu verbinden.', 'Choose the kind and go step by step: break, move, join again.')
        : v.mode === 'genom'
          ? L('Vergleiche Wild- und Kulturform. Tippe eine an, um ihre Keimzellen zu sehen.', 'Compare wild and cultivated form. Tap one to see its gametes.')
          : v.mode === 'uv'
            ? L('Ändere Stärke und Schutz und ziehe die Zeit im Diagramm.', 'Change strength and protection and drag the time in the chart.')
            : v.mode === 'modi'
              ? L('Entscheide: Mutation oder Modifikation? Beim Löwenzahn hilft der Versuch.', 'Decide: mutation or modification? With the dandelion, the experiment helps.')
              : v.mode === 'sichel'
                ? L('Wähle den Ort und ziehe die Generation im Diagramm.', 'Choose the place and drag the generation in the chart.')
                : QUIZ_HINT,
  readouts: [
    { key: 'art', label: L('Art der Mutation', 'Kind of mutation'), spoiler: true },
    { key: 'zahl', label: L('Chromosomen je Körperzelle', 'Chromosomes per body cell'), spoiler: true },
    { key: 'dmg', label: L('Offene Schäden (Modell)', 'Open damage (model)'), spoiler: true },
    { key: 'urteil', label: L('Auflösung', 'Answer'), spoiler: true },
    { key: 'q', label: L('Anteil Sichelallel', 'Share of sickle allele'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'sichel-gen', label: L('Ein Basentausch: Sichelzelle', 'One base swap: sickle cell'), values: { mode: 'gen', art: 'tausch', pos: 20, b: 'T' } },
    { id: 'still', label: L('Stille Mutation', 'Silent mutation'), values: { mode: 'gen', art: 'tausch', pos: 21, b: 'A' } },
    { id: 'nonsense', label: L('Zu früh Stopp', 'Early stop'), values: { mode: 'gen', art: 'tausch', pos: 25, b: 'T' } },
    { id: 'raster', label: L('Rastermutation', 'Frameshift'), values: { mode: 'gen', art: 'verlust', pos: 7 } },
    { id: 'umkehr', label: L('Chromosom: Umkehr', 'Chromosome: inversion'), values: { mode: 'chrom', typ: 'umkehr', schritt: 3 } },
    { id: 'umzug', label: L('Chromosom: Verlagerung', 'Chromosome: translocation'), values: { mode: 'chrom', typ: 'verlagerung', schritt: 3 } },
    { id: 'banane', label: L('Banane ohne Samen', 'Banana without seeds'), values: { mode: 'genom', bsp: 'banane', f: 'kultur' } },
    { id: 'erdbeere', label: L('Achtfache Erdbeere', 'Eightfold strawberry'), values: { mode: 'genom', bsp: 'erdbeere', f: 'kultur' } },
    { id: 'sonne', label: L('Starke Sonne ohne Schutz', 'Strong sun, no protection'), values: { mode: 'uv', dosis: 9, schutz: '1', rep: true, std: 1 } },
    { id: 'creme', label: L('Mit LSF 30', 'With SPF 30'), values: { mode: 'uv', dosis: 9, schutz: '30', rep: true, std: 1 } },
    { id: 'loewenzahn', label: L('Löwenzahn-Versuch', 'Dandelion experiment'), values: { mode: 'modi', fall: 'loewenzahn', zr: 1, e: '' } },
    { id: 'albino', label: L('Albino-Kaninchen', 'Albino rabbit'), values: { mode: 'modi', fall: 'albino', e: '' } },
    { id: 'malaria', label: L('Sichelzellen und Malaria', 'Sickle cells and malaria'), values: { mode: 'sichel', ort: 'mit', gen: 60 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    // angezeigter Schritt der Chromosomenmutation (gleitet zum gewählten Wert)
    let shown = p.schritt;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode === 'uv' || mode === 'chrom',
      update(changed, source, { fresh, entered }) {
        if (fresh || entered || changed.has('typ')) shown = p.schritt;
        if (source === 'input' && changed.has('fall') && !changed.has('e')) ctx.set({ e: '' });
      },
      tick(dt) {
        const d = p.schritt - shown;
        shown = Math.abs(d) < 0.01 ? p.schritt : shown + Math.sign(d) * Math.min(Math.abs(d), dt * 1.6);
      },
      tap(id) {
        const i = id.indexOf('-');
        const kind = id.slice(0, i);
        const k = id.slice(i + 1);
        if (kind === 'pos') ctx.set({ pos: Number(k) });
        else if (kind === 'art') ctx.set({ art: k as Kind });
        else if (kind === 'nb') ctx.set({ b: k as 'A' });
        else if (kind === 'typ') ctx.set({ typ: k as ChromType });
        else if (kind === 'sch') ctx.set({ schritt: Number(k) });
        else if (kind === 'bsp') ctx.set({ bsp: k as Plant });
        else if (kind === 'f') ctx.set({ f: k as 'wild' });
        else if (kind === 'fall') ctx.set({ fall: k as Case, e: '' });
        else if (kind === 'zr') ctx.set({ zr: Number(k) });
        else if (kind === 'e') {
          ctx.set({ e: k });
          const c = CASE_TEXT[p.fall as Case];
          if (!ctx.hidden) ctx.announce(k === c.answer ? (ctx.lang === 'de' ? 'Richtig.' : 'Correct.') : ctx.lang === 'de' ? 'Nicht ganz.' : 'Not quite.');
        } else if (kind === 'ort') ctx.set({ ort: k as Place });
      },
      readouts(mode) {
        const n = (x: number, d = 0) => ctx.fmt.num(x, d);
        ctx.readout('art', mode === 'gen' ? EFFECT[geneResult(p.art as Kind, p.pos, p.b as 'A').effect][ctx.lang] : mode === 'chrom' ? CHROM[p.typ as ChromType].name[ctx.lang] : null);
        ctx.readout('zahl', mode === 'genom' ? `${chromosomes(p.bsp as Plant, false)} / ${chromosomes(p.bsp as Plant, true)}` : null);
        ctx.readout('dmg', mode === 'uv' ? n(Math.round(damage(p.std, p.dosis, Number(p.schutz), p.rep))) : null);
        ctx.readout('urteil', mode === 'modi' && p.e ? (CASE_TEXT[p.fall as Case].answer === 'mod' ? (ctx.lang === 'de' ? 'Modifikation' : 'Modification') : 'Mutation') : null);
        ctx.readout('q', mode === 'sichel' ? `${n(series(p.ort as Place)[p.gen]! * 100, 1)} %` : null);
      },
      draw(v, r, mode) {
        if (mode === 'gen') drawGene(v, r, p.art as Kind, p.pos, p.b as 'A');
        else if (mode === 'chrom') drawChrom(v, r, p.typ as ChromType, p.schritt, v.still ? p.schritt : shown);
        else if (mode === 'genom') drawGenome(v, r, p.bsp as Plant, p.f as 'wild');
        else if (mode === 'uv') drawUv(v, r, p.dosis, Number(p.schutz), p.rep, p.std, (o) => ctx.set(o));
        else if (mode === 'modi') drawModi(v, r, p.fall as Case, p.e, p.zr);
        else drawSickle(v, r, p.ort as Place, p.gen, (o) => ctx.set(o));
      },
    });
  },
});
