import { defineSimulation, prefersReducedMotion, type Rect } from '../../../sim-core';
import { bioStage, card, L, label, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { BUDGET, cost, COST, counted, evenness, LINKS, MEASURES, ponds, residents, shannon, shares, speciesLeft, survival, YEARS, type Habitat, type Measure } from './model';
import { CASES, drawNew, drawPlan, INFO, type Case } from './scene-mensch';
import { drawArea, drawNet, type NetState } from './scene-raum';
import { drawCount, drawMix } from './scene-zaehlen';
import { creature } from './species';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

/** Auswahl als Ziffern im Link („03“ → 0 und 3); Ungültiges fällt weg */
const picks = (s: string, n: number): Set<number> => new Set([...s.toLowerCase()].map((c) => parseInt(c, 16)).filter((i) => i >= 0 && i < n));
const toggle = (s: string, n: number, i: number): string => {
  const set = picks(s, n);
  if (!set.delete(i)) set.add(i);
  return [...set].sort((a, b) => a - b).map((k) => k.toString(16)).join('');
};

/** Probeflächen zur Aufgabe; ein einzelnes Tier groß in der Mitte */
function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  const n = f.plots.length;
  f.plots.forEach((list, i) => {
    const w = (r.w - 12 * (n - 1)) / n;
    const q: Rect = { x: r.x + i * (w + 12), y: r.y + (n > 1 ? 20 : 0), w, h: r.h - (n > 1 ? 20 : 0) };
    if (n > 1) label(v, `${v.lang === 'de' ? 'Fläche' : 'Plot'} ${'AB'[i]}`, q.x + w / 2, r.y + 9, { size: 13.5, weight: 700, align: 'center' });
    card(v, q);
    const cols = list.length === 1 ? 1 : Math.max(2, Math.round(Math.sqrt((list.length * q.w) / q.h)));
    const rows = Math.ceil(list.length / cols);
    const s = Math.min(q.w / cols, q.h / rows) * 0.9;
    list.forEach((sp, k) => creature(v, sp, q.x + ((k % cols) + 0.5) * (q.w / cols), q.y + (Math.floor(k / cols) + 0.5) * (q.h / rows), s));
  });
}

/**
 * Artenvielfalt und Naturschutz: Arten auf Probeflächen zählen, Vielfalt vergleichen,
 * Lebensraumgröße, verbundene Teiche, eingeführte Arten, Maßnahmen planen und Aufgaben.
 * Nahrungsbeziehungen: Simulation `nahrungsnetz`; Umweltfaktoren: `oekologische-nische`.
 */
export default defineSimulation({
  id: 'biodiversitaet',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: { kamille: 'kamille.webp', springkraut: 'springkraut.webp', waschbaer: 'waschbaer.webp', amsel: 'amsel.webp', blaumeise: 'blaumeise.webp', boden: 'boden.webp', eiche: 'eiche.webp', feldhase: 'feldhase.webp', feldmaus: 'feldmaus.webp', fledermaus: 'fledermaus.webp', fuchs: 'fuchs.webp', graeser: 'graeser.webp', grasfrosch: 'grasfrosch.webp', heuschrecke: 'heuschrecke.webp', honigbiene: 'honigbiene.webp', kartoffel: 'kartoffel.webp', klee: 'klee.webp', loewenzahn: 'loewenzahn.webp', pilze: 'pilze.webp', reh: 'reh.webp', schilf: 'schilf.webp', schmetterling: 'schmetterling.webp', schnecke: 'schnecke.webp', sonnenblume: 'sonnenblume.webp', spinne: 'spinne.webp', storch: 'storch.webp', wald: 'wald.webp', waldkauz: 'waldkauz.webp', weizenaehren: 'weizenaehren.webp', zauneidechse: 'zauneidechse.webp' },
  animated: true,
  animatedIf: (v) => v.mode === 'netz' || v.mode === 'plan',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'zaehlen', label: L('Arten zählen', 'Counting species') },
        { value: 'vielfalt', label: L('Vielfalt vergleichen', 'Comparing diversity') },
        { value: 'flaeche', label: L('Wie viel Platz brauchen Arten?', 'How much space do species need?') },
        { value: 'netz', label: L('Lebensräume verbinden', 'Linking habitats') },
        { value: 'neu', label: L('Eingeführte Arten', 'Introduced species') },
        { value: 'plan', label: L('Naturschutz planen', 'Planning conservation') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'zaehlen',
    },
    {
      key: 'ort',
      type: 'choice',
      label: L('Fläche', 'Area'),
      options: [
        { value: 'wiese', label: L('bunte Wiese', 'flower meadow') },
        { value: 'rasen', label: L('kurzer Rasen', 'short lawn') },
        { value: 'acker', label: L('Weizenfeld', 'wheat field') },
      ],
      default: 'wiese',
      visibleIf: is('zaehlen'),
    },
    { key: 'f', type: 'text', label: L('untersuchte Felder', 'squares examined'), default: '5', maxLength: 16, control: false },
    { key: 'ar', type: 'number', label: L('Artenzahl', 'Number of species'), min: 1, max: 8, step: 1, default: 6, visibleIf: is('vielfalt') },
    { key: 'dom', type: 'number', label: L('Eine Art überwiegt', 'One species dominates'), min: 0, max: 100, step: 5, default: 0, unit: '%', visibleIf: is('vielfalt') },
    { key: 'fl', type: 'number', label: L('übrige Waldfläche', 'forest area left'), min: 1, max: 100, step: 1, default: 100, unit: '%', visibleIf: is('flaeche') },
    { key: 'vb', type: 'text', label: L('gebaute Verbindungen', 'links built'), default: '', maxLength: 6, control: false },
    { key: 'lauf', type: 'number', label: L('Durchlauf', 'Run'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('netz') },
    {
      key: 'art',
      type: 'choice',
      label: L('Art', 'Species'),
      options: [
        { value: 'kartoffel', label: L('Kartoffel', 'Potato') },
        { value: 'sonnenblume', label: L('Sonnenblume', 'Sunflower') },
        { value: 'kamille', label: L('Strahlenlose Kamille', 'Pineappleweed') },
        { value: 'springkraut', label: L('Drüsiges Springkraut', 'Himalayan balsam') },
        { value: 'waschbaer', label: L('Waschbär', 'Raccoon') },
      ],
      default: 'waschbaer',
      visibleIf: is('neu'),
    },
    { key: 'ma', type: 'text', label: L('gewählte Maßnahmen', 'measures chosen'), default: '', maxLength: 6, control: false },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'more', label: L('Zufälliges Feld untersuchen', 'Examine a random square'), primary: true, visibleIf: is('zaehlen') },
    { id: 'none', label: L('Neu beginnen', 'Start again'), visibleIf: is('zaehlen') },
    { id: 'start', label: L('40 Jahre ablaufen lassen', 'Run 40 years'), primary: true, visibleIf: is('netz') },
    { id: 'clear', label: L('Auswahl löschen', 'Clear selection'), visibleIf: is('plan', 'netz') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'zaehlen'
      ? L('Tippe Felder an, um sie zu untersuchen.', 'Tap squares to examine them.')
      : v.mode === 'flaeche'
        ? L('Zieh im Diagramm nach links und rechts.', 'Drag left and right in the graph.')
        : v.mode === 'netz'
          ? L('Tippe auf + zwischen den Teichen, dann starte.', 'Tap + between the ponds, then start.')
          : v.mode === 'neu'
            ? L('Tippe oben eine Art an.', 'Tap a species at the top.')
            : v.mode === 'plan'
              ? L('Wähle Maßnahmen, bis die Punkte verbraucht sind.', 'Choose measures until the points are used up.')
              : v.mode === 'ueben'
                ? QUIZ_HINT
                : null,
  readouts: [
    { key: 'arten', label: L('gefundene Arten', 'species found'), spoiler: true },
    { key: 'index', label: L('Shannon-Index', 'Shannon index'), spoiler: true },
    { key: 'even', label: L('Gleichmäßigkeit', 'Evenness'), spoiler: true },
    { key: 'rest', label: L('Arten, die bleiben', 'Species remaining'), spoiler: true },
    { key: 'chance', label: L('Chance nach 40 Jahren', 'Chance after 40 years'), spoiler: true },
    { key: 'stufe', label: L('erreichte Stufe', 'Stage reached'), spoiler: true },
    { key: 'hilft', label: L('Arten mit Lebensraum', 'Species with a habitat'), spoiler: true },
    { key: 'pkt', label: L('Punkte', 'Points') },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'wiese', label: L('Bunte Wiese: vier Felder', 'Flower meadow: four squares'), values: { mode: 'zaehlen', ort: 'wiese', f: '05af' } },
    { id: 'alles', label: L('Bunte Wiese: alle Felder', 'Flower meadow: all squares'), values: { mode: 'zaehlen', ort: 'wiese', f: '0123456789abcdef' } },
    { id: 'rasen', label: L('Kurzer Rasen', 'Short lawn'), values: { mode: 'zaehlen', ort: 'rasen', f: '05af' } },
    { id: 'acker', label: L('Weizenfeld', 'Wheat field'), values: { mode: 'zaehlen', ort: 'acker', f: '05af' } },
    { id: 'gleich', label: L('Sechs Arten, gleich häufig', 'Six species, equally common'), values: { mode: 'vielfalt', ar: 6, dom: 0 } },
    { id: 'schief', label: L('Sechs Arten, eine überwiegt', 'Six species, one dominates'), values: { mode: 'vielfalt', ar: 6, dom: 90 } },
    { id: 'halb', label: L('Halber Wald', 'Half the forest'), values: { mode: 'flaeche', fl: 50 } },
    { id: 'rest', label: L('Nur ein Zehntel Wald', 'Only a tenth of the forest'), values: { mode: 'flaeche', fl: 10 } },
    { id: 'einzeln', label: L('Teiche ohne Verbindung', 'Ponds without links'), values: { mode: 'netz', vb: '', lauf: 1 } },
    { id: 'kette', label: L('Teiche als Kette verbunden', 'Ponds linked in a chain'), values: { mode: 'netz', vb: '0123', lauf: 1 } },
    { id: 'netz', label: L('Teiche als Netz verbunden', 'Ponds linked in a network'), values: { mode: 'netz', vb: '012345', lauf: 1 } },
    { id: 'waschbaer', label: L('Waschbär', 'Raccoon'), values: { mode: 'neu', art: 'waschbaer' } },
    { id: 'springkraut', label: L('Drüsiges Springkraut', 'Himalayan balsam'), values: { mode: 'neu', art: 'springkraut' } },
    { id: 'kartoffel', label: L('Kartoffel: eingeführt, nicht invasiv', 'Potato: introduced, not invasive'), values: { mode: 'neu', art: 'kartoffel' } },
    { id: 'leer', label: L('Landschaft ohne Maßnahmen', 'Landscape without measures'), values: { mode: 'plan', ma: '' } },
    { id: 'wasser', label: L('Tümpel und Hecke', 'Pond and hedge'), values: { mode: 'plan', ma: '12' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const still = () => prefersReducedMotion();
    const net: NetState = { links: new Set(), year: null, history: [] };
    const measures = (): Set<Measure> => {
      // aus einem Link können zu viele Maßnahmen kommen: nur so viele, wie Punkte da sind
      const out = new Set<Measure>();
      for (const i of picks(p.ma, MEASURES.length)) {
        out.add(MEASURES[i]!);
        if (cost(out) > BUDGET) out.delete(MEASURES[i]!);
      }
      return out;
    };
    const cells = () => picks(p.f, 16);
    const lang = ctx.lang === 'en' ? 'en' : 'de';

    function readouts(mode: string): void {
      const n = shares(p.ar, p.dom);
      const e = evenness(n);
      const m = measures();
      ctx.readout('arten', mode === 'zaehlen' ? String(counted(p.ort as Habitat, cells()).size) : null);
      ctx.readout('index', mode === 'vielfalt' ? ctx.fmt.num(shannon(n), 2) : null);
      ctx.readout('even', mode === 'vielfalt' ? (e === null ? '–' : ctx.fmt.num(e, 2)) : null);
      ctx.readout('rest', mode === 'flaeche' ? `${ctx.fmt.num(speciesLeft(p.fl), 0)} %` : null);
      ctx.readout('chance', mode === 'netz' ? `${ctx.fmt.num(Math.round(survival(picks(p.vb, LINKS.length)) * 100), 0)} %` : null);
      ctx.readout('stufe', mode === 'neu' ? [L('eingeführt', 'introduced'), L('wild gefunden', 'found in the wild'), L('eingebürgert', 'established'), L('invasiv', 'invasive')][INFO[p.art as Case].stage]![lang] : null);
      ctx.readout('hilft', mode === 'plan' ? String(residents(m).length) : null);
      ctx.readout('pkt', mode === 'plan' ? `${cost(m)} / ${BUDGET}` : null);
    }
    function finish(): void {
      net.year = YEARS;
      const n = net.history[YEARS]!.filter(Boolean).length;
      ctx.announce(ctx.t('sayEnd').replace('{n}', String(n)));
      ctx.requestRender();
    }

    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (m) => m === 'plan' || (m === 'netz' && net.year !== null && net.year < YEARS),
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('z')) ctx.set({ f: toggle(p.f, 16, Number(id.slice(1))) });
        else if (id.startsWith('l')) ctx.set({ vb: toggle(p.vb, LINKS.length, Number(id.slice(1))) });
        else if (id.startsWith('neu-')) ctx.set({ art: k as Case });
        else if (id.startsWith('m-')) {
          const m = measures();
          if (m.has(k as Measure) || cost(m) + COST[k as Measure] <= BUDGET) ctx.set({ ma: toggle([...m].map((x) => MEASURES.indexOf(x)).join(''), MEASURES.length, MEASURES.indexOf(k as Measure)) });
        }
      },
      update(changed, _source, { entered }) {
        if (entered || changed.has('vb') || changed.has('lauf')) {
          net.links = picks(p.vb, LINKS.length);
          net.history = ponds(net.links, p.lauf);
          net.year = null;
        }
      },
      readouts,
      action(id) {
        if (id === 'more') {
          const free = Array.from({ length: 16 }, (_, i) => i).filter((i) => !cells().has(i));
          if (free.length) ctx.set({ f: toggle(p.f, 16, free[Math.floor(Math.random() * free.length)]!) });
        } else if (id === 'none') ctx.set({ f: '' });
        else if (id === 'clear') ctx.set(p.mode === 'plan' ? { ma: '' } : { vb: '' });
        else if (id === 'start') {
          // nach einem ganzen Lauf beginnt der nächste mit neuem Zufall
          if (net.year !== null && net.year >= YEARS) ctx.set({ lauf: p.lauf >= 99 ? 1 : p.lauf + 1 });
          if (still()) finish();
          else net.year = 0;
        }
      },
      tick(dt) {
        if (p.mode !== 'netz' || net.year === null || net.year >= YEARS) return;
        net.year += dt * 5;
        if (net.year >= YEARS) finish();
      },
      reset() {
        net.year = null;
      },
      draw(v, r, mode) {
        if (mode === 'zaehlen') drawCount(v, r, p.ort as Habitat, cells());
        else if (mode === 'vielfalt') drawMix(v, r, p.ar, p.dom);
        else if (mode === 'flaeche') drawArea(v, r, p.fl, (x) => ctx.set({ fl: x }));
        else if (mode === 'netz') drawNet(v, r, net);
        else if (mode === 'neu') drawNew(v, r, CASES.includes(p.art as Case) ? (p.art as Case) : 'waschbaer');
        else drawPlan(v, r, measures());
      },
    });
  },
});
