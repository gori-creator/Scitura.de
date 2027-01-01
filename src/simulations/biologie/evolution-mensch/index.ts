import { defineSimulation, prefersReducedMotion, type Rect } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { GAIT, skull } from './bones';
import { aliveAt, BRAIN, DIFF, FINDS, halfGenes, halfLearning, PAIRS, PARTS, reached, SKULLS, SPECIES, type Pair, type Part, type SkullId, type Species } from './model';
import { drawCulture, drawDna, drawSpread, fromU, PAIR_NAMES, toU } from './scene-welt';
import { drawGait, drawSkulls, drawTime, NAMES, PART_NAMES, S_NAMES } from './scene-zeit';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  if (f.type === 'skull') skull(v, r, f.id);
  else GAIT[f.part](v, r, f.id);
}

/**
 * Evolution des Menschen: Zeitbalken der Arten, Schädel und Knochen im Vergleich,
 * Ausbreitung von Homo sapiens, DNA-Vergleich, kulturelle Evolution, Aufgaben.
 * Stammbäume lesen und bauen: `verwandtschaft`; Selektion: `selektion`.
 */
export default defineSimulation({
  id: 'evolution-mensch',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: { stein: 'steinwerkzeug.webp', faustkeil: 'faustkeil.webp', feuer: 'lagerfeuer.webp', speer: 'holzspeer.webp', kunst: 'hoehlenbild.webp', acker: 'aehre-emmer.webp', schrift: 'tontafel.webp', druck: 'buch.webp', netz: 'laptop.webp' },
  animated: true,
  animatedIf: (v) => v.mode === 'weg',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'zeit', label: L('Zeitstrahl der Arten', 'Timeline of species') },
        { value: 'schaedel', label: L('Schädel vergleichen', 'Comparing skulls') },
        { value: 'gang', label: L('Aufrecht gehen', 'Walking upright') },
        { value: 'weg', label: L('Weg um die Welt', 'Journey around the world') },
        { value: 'dna', label: L('DNA vergleichen', 'Comparing DNA') },
        { value: 'kultur', label: L('Kultur und Gene', 'Culture and genes') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'zeit',
    },
    { key: 't', type: 'number', label: L('Zeit vor heute in Millionen Jahren', 'Million years ago'), min: 0, max: 7, step: 0.01, default: 1.8, visibleIf: is('zeit') },
    { key: 'art', type: 'choice', label: L('Art', 'Species'), options: SPECIES.map((s) => ({ value: s, label: NAMES[s] })), default: 'erectus', visibleIf: is('zeit') },
    { key: 'nah', type: 'boolean', label: L('Nur die letzten 500 000 Jahre', 'Only the last 500,000 years'), default: false, visibleIf: is('zeit') },
    { key: 'a', type: 'choice', label: L('Linker Schädel', 'Left skull'), options: SKULLS.map((s) => ({ value: s, label: S_NAMES[s] })), default: 'sapiens', visibleIf: is('schaedel') },
    { key: 'b', type: 'choice', label: L('Rechter Schädel', 'Right skull'), options: SKULLS.map((s) => ({ value: s, label: S_NAMES[s] })), default: 'neandertaler', visibleIf: is('schaedel') },
    { key: 'teil', type: 'choice', label: L('Körperteil', 'Part of the body'), options: PARTS.map((s) => ({ value: s, label: PART_NAMES[s] })), default: 'becken', visibleIf: is('gang') },
    { key: 'ka', type: 'number', label: L('Zeit vor heute in Tausend Jahren', 'Thousand years ago'), min: 0, max: 300, step: 0.05, default: 60, visibleIf: is('weg') },
    { key: 'paar', type: 'choice', label: L('Vergleich', 'Comparison'), options: PAIRS.map((s) => ({ value: s, label: PAIR_NAMES[s] })), default: 'kontinente', visibleIf: is('dna') },
    { key: 'vor', type: 'number', label: L('Vorteil des Merkmals je Generation', 'Advantage of the trait per generation'), unit: '%', min: 3, max: 20, step: 1, default: 5, visibleIf: is('kultur') },
    { key: 'lern', type: 'number', label: L('Wie viele es jede Person in 10 Jahren lehrt', 'How many people each person teaches in 10 years'), min: 0.1, max: 3, step: 0.1, default: 0.5, visibleIf: is('kultur') },
    ...QUIZ_PARAMS,
  ],
  actions: [{ id: 'play', label: L('Abspielen / Anhalten', 'Play / Pause'), primary: true, visibleIf: is('weg') }, ...QUIZ_ACTIONS],
  hint: (v) =>
    v.mode === 'zeit'
      ? L('Zieh die Linie durch die Zeit oder tippe eine Art an.', 'Drag the line through time or tap a species.')
      : v.mode === 'schaedel'
        ? L('Tippe oben an, welcher Schädel rechts stehen soll.', 'Tap at the top which skull to show on the right.')
        : v.mode === 'gang'
          ? L('Tippe einen Körperteil an.', 'Tap a part of the body.')
          : v.mode === 'weg'
            ? L('Zieh den Punkt auf der Zeitleiste.', 'Drag the point on the timeline.')
            : v.mode === 'dna'
              ? L('Tippe einen Vergleich an.', 'Tap a comparison.')
              : v.mode === 'ueben'
                ? QUIZ_HINT
                : null,
  readouts: [
    { key: 'arten', label: L('Arten zu dieser Zeit', 'Species at this time'), spoiler: true },
    { key: 'hirn', label: L('Gehirnvolumen', 'Brain volume'), spoiler: true },
    { key: 'gebiete', label: L('Erreichte Gebiete', 'Regions reached'), spoiler: true },
    { key: 'gleich', label: L('Gleiche DNA-Bausteine', 'Same DNA building blocks'), spoiler: true },
    { key: 'gene', label: L('Hälfte erreicht durch Vererbung', 'Half reached by inheritance'), spoiler: true },
    { key: 'wissen', label: L('Hälfte erreicht durch Lernen', 'Half reached by learning'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'lucy', label: L('Die Zeit von Lucy', 'Lucy’s time'), values: { mode: 'zeit', t: 3.2, art: 'afarensis', nah: false } },
    { id: 'viele', label: L('Viele Arten zugleich', 'Many species at once'), values: { mode: 'zeit', t: 1.8, art: 'habilis', nah: false } },
    { id: 'jung', label: L('Die letzten 500 000 Jahre', 'The last 500,000 years'), values: { mode: 'zeit', t: 0.3, art: 'naledi', nah: true } },
    { id: 'neander', label: L('Mensch und Neandertaler', 'Human and Neanderthal'), values: { mode: 'schaedel', a: 'sapiens', b: 'neandertaler' } },
    { id: 'schimp', label: L('Lucys Art und Schimpanse', 'Lucy’s species and chimpanzee'), values: { mode: 'schaedel', a: 'afarensis', b: 'schimpanse' } },
    { id: 'becken', label: L('Becken', 'Pelvis'), values: { mode: 'gang', teil: 'becken' } },
    { id: 'fuss', label: L('Fuß', 'Foot'), values: { mode: 'gang', teil: 'fuss' } },
    { id: 'start', label: L('Ursprung in Afrika', 'Origin in Africa'), values: { mode: 'weg', ka: 200 } },
    { id: 'eis', label: L('Landbrücke nach Amerika', 'Land bridge to America'), values: { mode: 'weg', ka: 18 } },
    { id: 'heute', label: L('Alle Erdteile bewohnt', 'All continents inhabited'), values: { mode: 'weg', ka: 0 } },
    { id: 'dnamensch', label: L('DNA: Menschen von zwei Kontinenten', 'DNA: people from two continents'), values: { mode: 'dna', paar: 'kontinente' } },
    { id: 'dnaaffe', label: L('DNA: Mensch und Schimpanse', 'DNA: human and chimpanzee'), values: { mode: 'dna', paar: 'schimpanse' } },
    { id: 'kultur', label: L('Kultur gegen Gene', 'Culture versus genes'), values: { mode: 'kultur', vor: 5, lern: 0.5 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    /** Lage auf der gestauchten Zeitleiste beim Abspielen (0 bis 1), sonst null */
    let run: number | null = null;
    const ka = () => (run === null ? p.ka : fromU(run));
    const put = (x: number) => ctx.set({ ka: x < 2 ? Math.round(x * 20) / 20 : Math.round(x) });

    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: () => run !== null,
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('art-')) ctx.set({ art: k as Species });
        else if (id.startsWith('kopf-')) ctx.set({ b: k as SkullId });
        else if (id.startsWith('teil-')) ctx.set({ teil: k as Part });
        else if (id.startsWith('paar-')) ctx.set({ paar: k as Pair });
      },
      update(changed, source, { entered }) {
        // ein Regler, der bewegt wird, beendet das Abspielen
        if (entered || (source === 'input' && changed.has('ka'))) run = null;
        if (source === 'input' && p.nah) {
          if (p.t > 0.5) ctx.set({ t: 0.3 });
          if (FINDS[p.art as Species].to >= 0.5) ctx.set({ art: 'sapiens' });
        }
      },
      readouts(mode) {
        const n = (x: number, k = 0) => ctx.fmt.num(x, k);
        const years = ctx.lang === 'en' ? 'years' : 'Jahre';
        ctx.readout('arten', mode === 'zeit' ? String(aliveAt(p.t).length) : null);
        ctx.readout('hirn', mode === 'zeit' ? `${n(FINDS[p.art as Species].brain)} mL` : mode === 'schaedel' ? `${n(BRAIN[p.a as SkullId])} mL / ${n(BRAIN[p.b as SkullId])} mL` : null);
        ctx.readout('gebiete', mode === 'weg' ? String(reached(p.ka).length) : null);
        ctx.readout('gleich', mode === 'dna' ? `${n(100 - DIFF[p.paar as Pair] / 10, 1)} %` : null);
        ctx.readout('gene', mode === 'kultur' ? `${n(Math.round(halfGenes(p.vor) / 10) * 10)} ${years}` : null);
        ctx.readout('wissen', mode === 'kultur' ? `${n(Math.round(halfLearning(p.lern)))} ${years}` : null);
      },
      action(id) {
        if (id !== 'play') return;
        if (prefersReducedMotion()) {
          // ohne Bewegung: schrittweise weiter
          const u = toU(p.ka);
          put(u >= 0.999 ? 300 : fromU(Math.min(1, u + 0.08)));
        } else if (run !== null) {
          const x = fromU(run);
          run = null;
          put(x);
        } else run = p.ka <= 0 ? 0 : toU(p.ka);
      },
      tick(dt) {
        if (run === null) return;
        run += dt * 0.08;
        if (run < 1) return;
        run = null;
        put(0);
        ctx.announce(ctx.t('sayEnd'));
      },
      reset() {
        run = null;
      },
      draw(v, r, mode) {
        if (mode === 'zeit') drawTime(v, r, p.t, p.art as Species, p.nah, (x) => ctx.set({ t: x }));
        else if (mode === 'schaedel') drawSkulls(v, r, [p.a as SkullId, p.b as SkullId]);
        else if (mode === 'gang') drawGait(v, r, p.teil as Part);
        else if (mode === 'weg')
          drawSpread(v, r, ka(), (x) => {
            run = null;
            put(x);
          });
        else if (mode === 'dna') drawDna(v, r, p.paar as Pair);
        else drawCulture(v, r, p.vor, p.lern);
      },
    });
  },
});
