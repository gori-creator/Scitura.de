import { defineSimulation, prefersReducedMotion, type Rect } from '../../../sim-core';
import { bioStage, label, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { arrow, chain, co2 } from './draw';
import { after, chainState, efficiency, pathAtp, totalAtp, YEAST_MINUTES, yeastGas, aerobicShare, type Count, type Path, type Stage } from './model';
import { drawBalance, drawFermentation } from './scene-gaer';
import { drawChain, follow, type ChainView } from './scene-kette';
import { drawJourney } from './scene-reise';
import { drawSport, drawYeast, type Trial } from './scene-versuch';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const L = (de: string, en: string) => ({ de, en });
/** Dauer der Zeitraffer-Stunde im Hefeversuch in Sekunden */
const RUN = 8;
const is = (...m: string[]) => (v: Record<string, unknown>) => m.includes(v.mode as string);

/** Bild zu einer Aufgabe: links die C-Ketten vorher, rechts nachher */
function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  const k = Math.min(1.5, r.w / 250, r.h / 130);
  const cy = r.y + r.h / 2;
  const put = (list: readonly number[], x: number) => list.forEach((n, i) => chain(v, x, cy + (i - (list.length - 1) / 2) * 26 * k, n, 8.5 * k));
  put(f.from, r.x + r.w * 0.24);
  arrow(v, r.x + r.w * 0.46, cy, r.x + r.w * 0.58, cy, v.th.muted, 3);
  put(f.to, r.x + r.w * 0.78);
  for (let i = 0; i < f.co2; i++) co2(v, r.x + r.w * 0.66 + i * 34 * k, cy - 44 * k, 6.5 * k);
  if (f.co2) label(v, `${f.co2} CO₂`, r.x + r.w * 0.66 + f.co2 * 34 * k, cy - 44 * k, { size: 13, weight: 650 });
}

/**
 * Zellatmung und Gärung: vier Schritte mit Bilanz, Atmungskette, Gärung, Energie im
 * Vergleich, Hefeversuch, Muskeln beim Sport und Aufgaben. Wortgleichung, Stoffkreislauf
 * und Nachweise: Simulation `zellatmung-fotosynthese`.
 */
export default defineSimulation({
  id: 'zellatmung',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: { rider: 'radfahrer.webp', bread: 'hefeteig.webp', milk: 'joghurt.webp', bench: 'labortisch.webp', therm: 'thermometer.webp' },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'bilanz',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'reise', label: L('Vier Schritte', 'Four steps') },
        { value: 'kette', label: L('Atmungskette', 'Respiratory chain') },
        { value: 'gaer', label: L('Ohne Sauerstoff: Gärung', 'Without oxygen: fermentation') },
        { value: 'bilanz', label: L('Energie im Vergleich', 'Comparing energy') },
        { value: 'hefe', label: L('Versuch: Hefe und Luftballon', 'Experiment: yeast and balloon') },
        { value: 'sport', label: L('Muskeln beim Sport', 'Muscles during sport') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'reise',
    },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 4, step: 1, default: 0, visibleIf: is('reise') },
    { key: 'o2', type: 'boolean', label: L('Sauerstoff vorhanden', 'Oxygen available'), default: true, visibleIf: is('kette') },
    { key: 'ent', type: 'boolean', label: L('Entkoppler: Loch für Protonen', 'Uncoupler: leak for protons'), default: false, visibleIf: is('kette') },
    {
      key: 'weg',
      type: 'choice',
      label: L('Weg', 'Pathway'),
      options: [
        { value: 'atmung', label: L('Zellatmung (mit O₂)', 'Respiration (with O₂)') },
        { value: 'milch', label: L('Milchsäuregärung', 'Lactic acid fermentation') },
        { value: 'alkohol', label: L('Alkoholische Gärung', 'Alcoholic fermentation') },
      ],
      default: 'milch',
      visibleIf: is('gaer'),
    },
    { key: 'nad', type: 'boolean', label: L('NAD⁺ wird zurückgebildet', 'NAD⁺ is regenerated'), default: true, visibleIf: is('gaer') },
    {
      key: 'zw',
      type: 'choice',
      label: L('ATP je NADH und FADH₂', 'ATP per NADH and FADH₂'),
      options: [
        { value: 'neu', label: L('2,5 und 1,5 (neuere Messungen)', '2.5 and 1.5 (newer measurements)') },
        { value: 'alt', label: L('3 und 2 (ältere Bücher)', '3 and 2 (older books)') },
      ],
      default: 'neu',
      visibleIf: is('reise', 'bilanz'),
    },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), min: 0, max: 60, step: 1, default: 20, unit: '°C', visibleIf: is('hefe') },
    { key: 'zu', type: 'number', label: L('Traubenzucker', 'Glucose'), min: 0, max: 5, step: 0.5, default: 2, unit: 'g', visibleIf: is('hefe') },
    { key: 'sec', type: 'number', label: L('Dauer der Anstrengung', 'Duration of the effort'), min: 10, max: 240, step: 5, default: 30, unit: 's', visibleIf: is('sport') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('reise') },
    { id: 'start', label: L('Eine Stunde warten', 'Wait for one hour'), primary: true, visibleIf: is('hefe') },
    { id: 'clear', label: L('Messkurven löschen', 'Clear curves'), visibleIf: is('hefe') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'reise'
      ? L('Tippe eine Nummer im Bild an oder wähle „Nächster Schritt“.', 'Tap a number in the picture or choose “Next step”.')
      : v.mode === 'gaer'
        ? L('Tippe oben einen Weg an.', 'Tap a pathway at the top.')
        : v.mode === 'hefe'
          ? L('Ändere nur eine Sache und vergleiche die Kurven.', 'Change only one thing and compare the curves.')
          : v.mode === 'sport'
            ? L('Zieh im Diagramm nach links und rechts.', 'Drag left and right in the graph.')
            : v.mode === 'ueben'
              ? QUIZ_HINT
              : null,
  readouts: [
    { key: 'atp', label: L('ATP je Glucose', 'ATP per glucose'), spoiler: true },
    { key: 'co2', label: L('CO₂ je Glucose', 'CO₂ per glucose'), spoiler: true },
    { key: 'kette', label: L('ATP-Bildung in der Kette', 'ATP production in the chain'), spoiler: true },
    { key: 'grad', label: L('Anteil der Energie in ATP', 'Share of energy in ATP'), spoiler: true },
    { key: 'gas', label: L('CO₂ nach 60 min', 'CO₂ after 60 min'), spoiler: true },
    { key: 'aer', label: L('Anteil der Zellatmung', 'Share of respiration'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'glyk', label: L('Schritt 1: Glykolyse', 'Step 1: glycolysis'), values: { mode: 'reise', st: 1 } },
    { id: 'co2weg', label: L('Schritt 2: CO₂ wird frei', 'Step 2: CO₂ is released'), values: { mode: 'reise', st: 2 } },
    { id: 'citrat', label: L('Schritt 3: Citratzyklus', 'Step 3: citric acid cycle'), values: { mode: 'reise', st: 3 } },
    { id: 'endstand', label: L('Schritt 4: fertige Bilanz', 'Step 4: final balance'), values: { mode: 'reise', st: 4, zw: 'neu' } },
    { id: 'normal', label: L('Atmungskette läuft', 'Respiratory chain running'), values: { mode: 'kette', o2: true, ent: false } },
    { id: 'ohne', label: L('Atmungskette ohne Sauerstoff', 'Respiratory chain without oxygen'), values: { mode: 'kette', o2: false, ent: false } },
    { id: 'braun', label: L('Braunes Fett: Wärme statt ATP', 'Brown fat: heat instead of ATP'), values: { mode: 'kette', o2: true, ent: true } },
    { id: 'joghurt', label: L('Joghurt: Milchsäuregärung', 'Yoghurt: lactic acid fermentation'), values: { mode: 'gaer', weg: 'milch', nad: true } },
    { id: 'teig', label: L('Brotteig: alkoholische Gärung', 'Bread dough: alcoholic fermentation'), values: { mode: 'gaer', weg: 'alkohol', nad: true } },
    { id: 'stopp', label: L('Ohne NAD⁺ steht alles still', 'Without NAD⁺ everything stops'), values: { mode: 'gaer', weg: 'milch', nad: false } },
    { id: 'vergleich', label: L('32 gegen 2 ATP', '32 versus 2 ATP'), values: { mode: 'bilanz', zw: 'neu' } },
    { id: 'buch', label: L('38 ATP im alten Schulbuch', '38 ATP in the old textbook'), values: { mode: 'bilanz', zw: 'alt' } },
    { id: 'kalt', label: L('Hefe im Kühlschrank: 5 °C', 'Yeast in the fridge: 5 °C'), values: { mode: 'hefe', T: 5, zu: 2 } },
    { id: 'warm', label: L('Hefe im Warmen: 35 °C', 'Yeast in the warm: 35 °C'), values: { mode: 'hefe', T: 35, zu: 2 } },
    { id: 'heiss', label: L('Hefe zu heiß: 55 °C', 'Yeast too hot: 55 °C'), values: { mode: 'hefe', T: 55, zu: 2 } },
    { id: 'kontrolle', label: L('Kontrolle ohne Zucker', 'Control without sugar'), values: { mode: 'hefe', T: 35, zu: 0 } },
    { id: 'sprint', label: L('Sprint: 10 Sekunden', 'Sprint: 10 seconds'), values: { mode: 'sport', sec: 10 } },
    { id: 'lang', label: L('Vier Minuten Vollgas', 'Four minutes flat out'), values: { mode: 'sport', sec: 240 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const still = () => prefersReducedMotion();
    const chainView: ChainView = { oxygen: true, uncoupler: false, ...chainState(true, false), run: 0, spin: 0 };
    // Hefeversuch: laufende Stunde und frühere Messkurven dieser Sitzung
    let run: number | null = null;
    let done: Trial[] = [];
    const keep = () => {
      if (run === 1 && !done.some((d) => d.t === p.T && d.sugar === p.zu)) done = [...done, { t: p.T, sugar: p.zu }].slice(-4);
    };
    // Messwerte der gerade fertigen Stunde, bevor ein Regler sie ändert
    let last: Trial | null = null;
    function finish(): void {
      run = 1;
      last = { t: p.T, sugar: p.zu };
      ctx.announce(ctx.hidden ? ctx.t('sayDone') : ctx.t('sayGas').replace('{n}', ctx.fmt.num(Math.round(yeastGas(YEAST_MINUTES, p.T, p.zu)), 0)));
      readouts(p.mode);
      ctx.requestRender();
    }
    const pct = (x: number, d = 0) => `${ctx.fmt.num(x, d)} %`;

    function readouts(mode: string): void {
      const count = p.zw as Count;
      const sum = after(p.st as Stage, count);
      const path = p.weg as Path;
      ctx.readout('atp', mode === 'reise' ? ctx.fmt.num(sum.atp, 1) : mode === 'gaer' ? ctx.fmt.num(p.nad ? pathAtp(path, 'neu') : 0, 0) : mode === 'bilanz' ? `${totalAtp(count)} : 2` : null);
      ctx.readout('co2', mode === 'reise' ? ctx.fmt.num(sum.co2, 0) : null);
      ctx.readout('kette', mode === 'kette' ? pct(chainState(p.o2, p.ent).atp) : null);
      ctx.readout('grad', mode === 'bilanz' ? pct(efficiency(totalAtp(count)) * 100) : null);
      ctx.readout('gas', mode === 'hefe' ? (run === 1 ? `${ctx.fmt.num(Math.round(yeastGas(YEAST_MINUTES, p.T, p.zu)), 0)} mL` : '–') : null);
      ctx.readout('aer', mode === 'sport' ? pct(aerobicShare(p.sec)) : null);
    }

    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (m) => m !== 'bilanz' && !(m === 'hefe' && run === 1),
      tap(id) {
        if (id.startsWith('st')) ctx.set({ st: Number(id.slice(2)) });
        else if (id.startsWith('weg-')) ctx.set({ weg: id.slice(4) as Path });
      },
      update(changed, _source, { fresh, entered }) {
        if (entered || changed.has('T') || changed.has('zu')) {
          if (!fresh && last && !done.some((d) => d.t === last!.t && d.sugar === last!.sugar)) done = [...done, last].slice(-4);
          last = null;
          run = null;
        }
        chainView.oxygen = p.o2;
        chainView.uncoupler = p.ent;
        if (fresh || still()) Object.assign(chainView, chainState(p.o2, p.ent));
      },
      readouts,
      action(id) {
        if (id === 'step') ctx.set({ st: (p.st + 1) % 5 });
        else if (id === 'start') {
          keep();
          last = null;
          if (still()) finish();
          else run = 0;
        } else if (id === 'clear') {
          done = [];
          last = null;
          run = null;
        }
      },
      tick(dt) {
        if (p.mode === 'kette') follow(chainView, dt);
        if (p.mode === 'hefe' && run !== null && run < 1) {
          run += dt / RUN;
          if (run >= 1) {
            finish();
            ctx.clock.pause();
          }
        }
      },
      reset() {
        run = null;
      },
      draw(v, r, mode) {
        if (mode === 'kette') drawChain(v, r, chainView);
        else if (mode === 'gaer') drawFermentation(v, r, p.weg as Path, p.nad, 'neu');
        else if (mode === 'bilanz') drawBalance(v, r, p.zw as Count);
        else if (mode === 'hefe') drawYeast(v, r, { t: p.T, sugar: p.zu, run, done });
        else if (mode === 'sport') drawSport(v, r, p.sec, (sec) => ctx.set({ sec }));
        else drawJourney(v, r, p.st as Stage, p.zw as Count);
      },
    });
  },
});
