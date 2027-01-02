import { defineSimulation } from '../../../sim-core';
import { bioStage, L, photo, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, sortAnswer, withSortAnswer } from '../../../sim-core/bio';
import { binds, CARDS_N, CASES, eaters, GEN_MAX, GENES, matches, outcome, POS_MAX, PROMOTERS, reached, resistance, STEPS, type Case, type Gene, type Promoter, type Repair, type Step } from './model';
import { CASE_NAMES, GENE_NAMES, PROMOTER_NAMES, STEP_NAMES } from './names';
import { drawInsulin, drawMaize, drawPlasmid, drawRice, drawScissors, drawSeqRow, drawWeigh } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const PHOTOS = ['bioreaktor', 'insulin', 'maispflanze', 'maiszuensler', 'reis-golden', 'reis-weiss', 'sojabohnen', 'mikropipette'];

/**
 * Gentechnik: Anwendungen – Insulin aus Bakterien, Genschere CRISPR/Cas9, Bt-Mais und
 * Resistenz, Goldener Reis, Abwägen ohne Vorgabe, Aufgaben.
 * Schneiden, PCR und Gel: `gentechnik`; Ablesen und Übersetzen: `proteinbiosynthese`.
 */
export default defineSimulation({
  id: 'gentechnik-nutzen',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  animated: true,
  animatedIf: (v) => ['insulin', 'bt', 'reis'].includes(String(v.mode)),
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'insulin', label: L('Insulin aus Bakterien', 'Insulin from bacteria') },
        { value: 'cas', label: L('Genschere', 'Gene scissors') },
        { value: 'bt', label: L('Bt-Mais und Resistenz', 'Bt maize and resistance') },
        { value: 'reis', label: L('Goldener Reis', 'Golden Rice') },
        { value: 'abw', label: L('Abwägen', 'Weighing up') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'insulin',
    },
    { key: 'prom', type: 'choice', label: L('Promotor', 'Promoter'), options: PROMOTERS.map((k) => ({ value: k, label: PROMOTER_NAMES[k] })), default: 'mensch', visibleIf: is('insulin') },
    { key: 'gen', type: 'choice', label: L('Insulin-Gen', 'Insulin gene'), options: GENES.map((k) => ({ value: k, label: GENE_NAMES[k] })), default: 'introns', visibleIf: is('insulin') },
    { key: 'res', type: 'boolean', label: L('Resistenzgen', 'Resistance gene'), default: true, visibleIf: is('insulin') },
    { key: 's', type: 'choice', label: L('Schritt', 'Step'), options: STEPS.map((k) => ({ value: k, label: STEP_NAMES[k] })), default: '1', visibleIf: is('insulin') },
    { key: 'pos', type: 'number', label: L('Ort von Cas9', 'Position of Cas9'), min: 0, max: POS_MAX, step: 1, default: 6, visibleIf: is('cas') },
    { key: 'cut', type: 'boolean', label: L('geschnitten', 'cut'), default: false, control: false },
    {
      key: 'rep',
      type: 'choice',
      label: L('Reparatur', 'Repair'),
      options: [
        { value: 'fehler', label: L('ohne Vorlage', 'without a template') },
        { value: 'vorlage', label: L('nach Vorlage', 'from a template') },
      ],
      default: 'fehler',
      visibleIf: is('cas'),
    },
    { key: 'seed', type: 'number', label: L('Versuch', 'attempt'), min: 1, max: 99, step: 1, default: 1, control: false },
    { key: 'z', type: 'number', label: L('Ausweichfläche', 'Refuge area'), unit: '%', min: 0, max: 50, step: 5, default: 20, visibleIf: is('bt') },
    { key: 'g', type: 'number', label: L('Generationen', 'Generations'), min: 0, max: GEN_MAX, step: 1, default: 8, visibleIf: is('bt') },
    { key: 'e1', type: 'boolean', label: L('Enzym 1 einbauen', 'Add enzyme 1'), default: false, visibleIf: is('reis') },
    { key: 'e2', type: 'boolean', label: L('Enzym 2 einbauen', 'Add enzyme 2'), default: false, visibleIf: is('reis') },
    { key: 'fall', type: 'choice', label: L('Fall', 'Case'), options: CASES.map((k) => ({ value: k, label: CASE_NAMES[k] })), default: 'soja', visibleIf: is('abw') },
    { key: 'c', type: 'number', label: L('Karte', 'card'), min: 0, max: CARDS_N - 1, step: 1, default: 0, control: false },
    { key: 'k', type: 'text', label: L('gelegte Karten', 'placed cards'), default: '', maxLength: CARDS_N, control: false },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'schritt', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('insulin') },
    { id: 'schnitt', label: L('Schneiden', 'Cut'), primary: true, visibleIf: is('cas') },
    { id: 'neu', label: L('Anderer Versuch', 'Another attempt'), visibleIf: (v) => v.mode === 'cas' && v.cut === true && v.rep === 'fehler' },
    { id: 'plus', label: L('5 Generationen weiter', '5 generations on'), primary: true, visibleIf: is('bt') },
    { id: 'karte', label: L('Nächste Karte', 'Next card'), primary: true, visibleIf: is('abw') },
    { id: 'zurueck', label: L('Von vorn', 'Start again'), visibleIf: is('insulin', 'cas', 'bt', 'abw') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'insulin'
      ? L('Wähle die drei Bauteile, dann gehe Schritt für Schritt weiter.', 'Choose the three parts, then go on step by step.')
      : v.mode === 'cas'
        ? L('Schiebe Cas9 über das Gen, bis die Leit-RNA passt, dann „Schneiden“.', 'Move Cas9 along the gene until the guide RNA fits, then “Cut”.')
        : v.mode === 'bt'
          ? L('Ziehe im Diagramm durch die Generationen und ändere die Ausweichfläche.', 'Drag through the generations in the chart and change the refuge area.')
          : v.mode === 'reis'
            ? L('Tippe die Enzyme an.', 'Tap the enzymes.')
            : v.mode === 'abw'
              ? L('Lies die Karte und ordne sie ein. Es gibt keine richtige Lösung.', 'Read the card and place it. There is no right answer.')
              : QUIZ_HINT,
  readouts: [
    { key: 'insulin', label: L('Insulin', 'Insulin'), spoiler: true },
    { key: 'passt', label: L('Passende Basen', 'Matching bases'), spoiler: true },
    { key: 'q', label: L('Resistenz-Allel', 'Resistance allele'), spoiler: true },
    { key: 'lebt', label: L('Raupen überleben Bt-Mais', 'Caterpillars surviving Bt maize'), spoiler: true },
    { key: 'farbe', label: L('Korn', 'Grain'), spoiler: true },
    { key: 'gelegt', label: L('Karten gelegt', 'Cards placed') },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'richtig', label: L('Plasmid, das funktioniert', 'Plasmid that works'), values: { mode: 'insulin', prom: 'bakterium', gen: 'cdna', res: true, s: '4' } },
    { id: 'introns', label: L('Gen mit Introns', 'Gene with introns'), values: { mode: 'insulin', prom: 'bakterium', gen: 'introns', res: true, s: '3' } },
    { id: 'ohne', label: L('Ohne Resistenzgen', 'Without a resistance gene'), values: { mode: 'insulin', prom: 'bakterium', gen: 'cdna', res: false, s: '2' } },
    { id: 'aus', label: L('Gen ausschalten', 'Switch off a gene'), values: { mode: 'cas', pos: 19, cut: true, rep: 'fehler', seed: 1 } },
    { id: 'vorlage', label: L('Eine Base gezielt ändern', 'Change one base on purpose'), values: { mode: 'cas', pos: 19, cut: true, rep: 'vorlage' } },
    { id: 'falle', label: L('NGG ohne passende Stelle', 'NGG without a match'), values: { mode: 'cas', pos: 39, cut: false } },
    { id: 'schnell', label: L('Kaum Ausweichfläche', 'Hardly any refuge'), values: { mode: 'bt', z: 5, g: 7 } },
    { id: 'viel', label: L('Viel Ausweichfläche', 'Large refuge'), values: { mode: 'bt', z: 50, g: 40 } },
    { id: 'gold', label: L('Goldener Reis', 'Golden Rice'), values: { mode: 'reis', e1: true, e2: true } },
    { id: 'therapie', label: L('Gentherapie abwägen', 'Weigh up gene therapy'), values: { mode: 'abw', fall: 'therapie', c: 0, k: '' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const num = (x: number, d = 0) => ctx.fmt.num(x, d);
    const de = () => ctx.lang === 'de';
    return bioStage(ctx, {
      makeTask,
      drawFigure(v, r, f) {
        if (f.seq) drawSeqRow(v, r, f.seq);
        else if (f.plasmid) drawPlasmid(v, r.x + r.w / 2, r.y + r.h / 2 - 2, Math.min(r.w * 0.24, r.h * 0.31), f.plasmid, true);
        else if (f.pic) {
          const h = Math.min(r.h - 20, r.w - 24);
          photo(v, f.pic, { x: r.x + 12, y: r.y + (r.h - h) / 2, w: r.w - 24, h });
        }
      },
      moving: (mode) => mode === 'insulin' || mode === 'bt' || mode === 'reis',
      update(changed, source) {
        // anderer Ort: die Schere setzt neu an
        if (source === 'input' && changed.has('pos') && p.cut) ctx.set({ cut: false });
        if (source === 'input' && changed.has('fall')) ctx.set({ k: '', c: 0 });
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('prom-')) ctx.set({ prom: k as Promoter });
        else if (id.startsWith('gen-')) ctx.set({ gen: k as Gene });
        else if (id.startsWith('res-')) ctx.set({ res: k === '1' });
        else if (id.startsWith('schritt-')) ctx.set({ s: k as Step });
        else if (id === 'enzym-1') ctx.set({ e1: !p.e1 });
        else if (id === 'enzym-2') ctx.set({ e2: !p.e2 });
        else if (id.startsWith('fall-')) ctx.set({ fall: k as Case, k: '', c: 0 });
        else if (id.startsWith('seite-')) ctx.set({ k: withSortAnswer(p.k, p.c, k) });
        else if (id.startsWith('karte-')) ctx.set({ c: Number(k) });
      },
      readouts(mode) {
        const o = outcome(p.prom as Promoter, p.gen as Gene, p.res);
        ctx.readout('insulin', mode === 'insulin' ? (o === 'ok' ? (de() ? 'ja' : 'yes') : de() ? 'nein' : 'no') : null);
        ctx.readout('passt', mode === 'cas' ? `${matches(p.pos)} / 20` : null);
        const q = resistance(p.z / 100, p.g);
        ctx.readout('q', mode === 'bt' ? `${num(q * 100, 1)} %` : null);
        ctx.readout('lebt', mode === 'bt' ? `${num(eaters(q) * 100, 1)} %` : null);
        ctx.readout('farbe', mode === 'reis' ? (reached(p.e1, p.e2) === 3 ? (de() ? 'goldgelb' : 'golden') : de() ? 'weiß' : 'white') : null);
        ctx.readout('gelegt', mode === 'abw' ? `${Array.from({ length: CARDS_N }, (_, i) => sortAnswer(p.k, i)).filter(Boolean).length} / ${CARDS_N}` : null);
      },
      action(id) {
        if (id === 'schritt') ctx.set({ s: STEPS[(STEPS.indexOf(p.s as Step) + 1) % STEPS.length]! });
        else if (id === 'schnitt' && binds(p.pos)) ctx.set({ cut: true });
        else if (id === 'neu') ctx.set({ seed: (p.seed % 99) + 1 });
        else if (id === 'plus') ctx.set({ g: Math.min(GEN_MAX, p.g + 5) });
        else if (id === 'karte') {
          // nächste Karte ohne Platz, sonst einfach die nächste
          const order = Array.from({ length: CARDS_N }, (_, i) => (p.c + 1 + i) % CARDS_N);
          ctx.set({ c: order.find((i) => sortAnswer(p.k, i) === null) ?? order[0]! });
        } else if (id === 'zurueck') {
          if (p.mode === 'insulin') ctx.set({ s: '1' });
          else if (p.mode === 'cas') ctx.set({ cut: false, pos: 6, seed: 1 });
          else if (p.mode === 'bt') ctx.set({ g: 0 });
          else ctx.set({ k: '', c: 0 });
        }
      },
      draw(v, r, mode) {
        if (mode === 'insulin') drawInsulin(v, r, { p: p.prom as Promoter, gene: p.gen as Gene, res: p.res }, p.s as Step);
        else if (mode === 'cas') drawScissors(v, r, p.pos, p.cut, p.rep as Repair, p.seed, (pos) => pos !== p.pos && ctx.set({ pos, cut: false }));
        else if (mode === 'bt') drawMaize(v, r, p.z, p.g, (g) => ctx.set({ g }));
        else if (mode === 'reis') drawRice(v, r, p.e1, p.e2);
        else drawWeigh(v, r, p.fall as Case, p.c, p.k);
      },
    });
  },
});
