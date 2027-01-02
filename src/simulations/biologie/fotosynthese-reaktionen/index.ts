import { defineSimulation, prefersReducedMotion, type Rect } from '../../../sim-core';
import { bioStage, L, label, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { arrow, carbonChain } from './draw';
import { action as actionAt, ATP_PER_CO2, calvinBalance, lightBalance, markedIn, uptake, type Marked, type Plant } from './model';
import { drawC4 } from './scene-c4';
import { drawCalvin } from './scene-calvin';
import { drawPigments } from './scene-farbe';
import { drawLight } from './scene-licht';
import { drawMark } from './scene-marke';
import { drawPlace, PART_NAME, PARTS, type Part } from './scene-ort';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is = (...m: string[]) => (v: Record<string, unknown>) => m.includes(v.mode as string);

/** Bild zu einer Aufgabe: C-Ketten vorher und nachher */
function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  const k = Math.min(1.5, r.w / 260, r.h / 140);
  const cy = r.y + r.h / 2;
  const put = (n: number, count: number, x: number) => {
    for (let i = 0; i < count; i++) carbonChain(v, x, cy + (i - (count - 1) / 2) * 22 * k, n, 8 * k);
  };
  put(f.from, f.nFrom, r.x + r.w * 0.22);
  arrow(v, r.x + r.w * 0.43, cy, r.x + r.w * 0.55, cy, v.th.muted, 3);
  // das Ergebnis ist gesucht
  label(v, '?', r.x + r.w * 0.76, cy, { size: 34 * Math.min(1.2, k), weight: 750, align: 'center', color: v.th.series[4] });
}

/**
 * Die Reaktionen der Fotosynthese: Ort im Chloroplasten, Lichtreaktionen, Calvin-Zyklus,
 * Herkunft des Sauerstoffs, Blattfarbstoffe, C4-Pflanzen und Aufgaben. Begrenzende Faktoren:
 * `fotosynthese-faktoren`; Wortgleichung und Nachweise: `zellatmung-fotosynthese`.
 */
export default defineSimulation({
  id: 'fotosynthese-reaktionen',
  layout: { aspect: 1.55, aspectNarrow: 0.55 },
  animated: true,
  animatedIf: (v) => ['licht', 'calvin', 'marke', 'farbe', 'c4'].includes(v.mode as string),
  images: {
    blatt: 'blatt.webp',
    spinat: 'spinat.webp',
    gruen: 'blattextrakt-gruen.webp',
    rot: 'blattextrakt-rot.webp',
    mais: 'maispflanze.webp',
    weizen: 'aehre-saatweizen.webp',
    kaktus: 'kaktus-kugel.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'ort', label: L('Chloroplast', 'Chloroplast') },
        { value: 'licht', label: L('Lichtreaktionen', 'Light reactions') },
        { value: 'calvin', label: L('Calvin-Zyklus', 'Calvin cycle') },
        { value: 'marke', label: L('Woher kommt O₂?', 'Where does O₂ come from?') },
        { value: 'farbe', label: L('Farbstoffe und Licht', 'Pigments and light') },
        { value: 'c4', label: L('C4-Pflanzen', 'C4 plants') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'ort',
    },
    { key: 'z', type: 'number', label: L('Vergrößerung (1 Blatt, 2 Zelle, 3 Chloroplast)', 'Magnification (1 leaf, 2 cell, 3 chloroplast)'), min: 1, max: 3, step: 1, default: 3, visibleIf: is('ort') },
    { key: 'teil', type: 'choice', label: L('Teil', 'Part'), options: PARTS.map((p) => ({ value: p, label: PART_NAME[p] })), default: 'membran', visibleIf: (v) => v.mode === 'ort' && v.z === 3 },
    { key: 'an', type: 'boolean', label: L('Licht', 'Light'), default: true, visibleIf: is('licht', 'calvin') },
    { key: 'gift', type: 'boolean', label: L('Hemmstoff DCMU', 'Inhibitor DCMU'), default: false, visibleIf: is('licht') },
    { key: 't', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 4, step: 1, default: 2, visibleIf: is('licht', 'calvin') },
    { key: 'n', type: 'number', label: L('Umdrehungen', 'Turns'), min: 1, max: 6, step: 1, default: 3, visibleIf: is('calvin') },
    {
      key: 'm',
      type: 'choice',
      label: L('Markiert mit ¹⁸O', 'Labelled with ¹⁸O'),
      options: [
        { value: 'wasser', label: L('Wasser', 'Water') },
        { value: 'co2', label: L('CO₂', 'CO₂') },
      ],
      default: 'wasser',
      visibleIf: is('marke'),
    },
    { key: 'nm', type: 'number', label: L('Wellenlänge', 'Wavelength'), min: 400, max: 700, step: 1, default: 550, unit: 'nm', visibleIf: is('farbe') },
    { key: 'st', type: 'number', label: L('Laufmittel', 'Solvent front'), min: 0, max: 100, step: 1, default: 100, unit: '%', visibleIf: is('farbe') },
    { key: 'uv', type: 'boolean', label: L('UV-Licht auf den Extrakt', 'UV light on the extract'), default: false, visibleIf: is('farbe') },
    {
      key: 'typ',
      type: 'choice',
      label: L('Pflanze', 'Plant'),
      options: [
        { value: 'c3', label: L('C3-Pflanze (Weizen)', 'C3 plant (wheat)') },
        { value: 'c4', label: L('C4-Pflanze (Mais)', 'C4 plant (maize)') },
      ],
      default: 'c4',
      visibleIf: is('c4'),
    },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), min: 10, max: 45, step: 1, default: 30, unit: '°C', visibleIf: is('c4') },
    { key: 'offen', type: 'number', label: L('Spaltöffnungen offen', 'Stomata open'), min: 0, max: 100, step: 5, default: 70, unit: '%', visibleIf: is('c4') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('licht', 'calvin') },
    { id: 'run', label: L('Noch einmal zeigen', 'Show again'), primary: true, visibleIf: is('marke') },
    { id: 'rise', label: L('Laufmittel steigen lassen', 'Let the solvent rise'), primary: true, visibleIf: is('farbe') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'ort'
      ? L('Tippe oben eine Stufe und im Chloroplasten die Teile an.', 'Tap a level at the top and the parts in the chloroplast.')
      : v.mode === 'licht'
        ? L('Schalte das Licht aus oder gib den Hemmstoff dazu.', 'Switch off the light or add the inhibitor.')
        : v.mode === 'calvin'
          ? L('Tippe oben einen Abschnitt an oder wähle „Nächster Schritt“.', 'Tap a stage at the top or choose “Next step”.')
          : v.mode === 'marke'
            ? L('Markiere Wasser oder CO₂ und verfolge den schweren Sauerstoff.', 'Label water or CO₂ and follow the heavy oxygen.')
            : v.mode === 'farbe'
              ? L('Zieh im Diagramm über die Farben.', 'Drag across the colours in the graph.')
              : v.mode === 'c4'
                ? L('Zieh im Diagramm die Temperatur und schließe die Spalten.', 'Drag the temperature in the graph and close the stomata.')
                : QUIZ_HINT,
  readouts: [
    { key: 'o2', label: L('O₂ frei', 'O₂ released'), spoiler: true },
    { key: 'nadph', label: L('NADPH', 'NADPH'), spoiler: true },
    { key: 'atp', label: L('ATP', 'ATP'), spoiler: true },
    { key: 'g3p', label: L('G3P abgegeben', 'G3P released'), spoiler: true },
    { key: 'gas', label: L('¹⁸O im Gas', '¹⁸O in the gas'), spoiler: true },
    { key: 'wirk', label: L('Wirkung dieses Lichts', 'Effect of this light'), spoiler: true },
    { key: 'auf', label: L('CO₂-Aufnahme (Modell)', 'CO₂ uptake (model)'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'blatt', label: L('Vom Blatt aus', 'Start at the leaf'), values: { mode: 'ort', z: 1 } },
    { id: 'zelle', label: L('Die Pflanzenzelle', 'The plant cell'), values: { mode: 'ort', z: 2 } },
    { id: 'stroma', label: L('Stroma', 'Stroma'), values: { mode: 'ort', z: 3, teil: 'stroma' } },
    { id: 'o2', label: L('Ein O₂ entsteht', 'One O₂ is made'), values: { mode: 'licht', an: true, gift: false, t: 2 } },
    { id: 'aus', label: L('Licht aus', 'Light off'), values: { mode: 'licht', an: false, gift: false, t: 2 } },
    { id: 'dcmu', label: L('Unkrautmittel DCMU', 'Weedkiller DCMU'), values: { mode: 'licht', an: true, gift: true, t: 2 } },
    { id: 'fix', label: L('CO₂ wird gebunden', 'CO₂ is fixed'), values: { mode: 'calvin', an: true, t: 1, n: 3 } },
    { id: 'zucker', label: L('Glucose: sechs Umdrehungen', 'Glucose: six turns'), values: { mode: 'calvin', an: true, t: 4, n: 6 } },
    { id: 'wasser', label: L('Wasser markiert', 'Water labelled'), values: { mode: 'marke', m: 'wasser' } },
    { id: 'co2', label: L('CO₂ markiert', 'CO₂ labelled'), values: { mode: 'marke', m: 'co2' } },
    { id: 'gruen', label: L('Grünes Licht', 'Green light'), values: { mode: 'farbe', nm: 550, st: 100, uv: false } },
    { id: 'rot', label: L('Rotes Licht', 'Red light'), values: { mode: 'farbe', nm: 662, st: 100, uv: false } },
    { id: 'uv', label: L('Extrakt leuchtet rot', 'Extract glows red'), values: { mode: 'farbe', nm: 430, st: 100, uv: true } },
    { id: 'heiss', label: L('Heißer Tag: Mais', 'Hot day: maize'), values: { mode: 'c4', typ: 'c4', T: 38, offen: 30 } },
    { id: 'kuehl', label: L('Kühler Tag: Weizen', 'Cool day: wheat'), values: { mode: 'c4', typ: 'c3', T: 18, offen: 80 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const still = () => prefersReducedMotion();
    // weich nachgeführte Werte: Weg der markierten Atome und Laufmittelfront
    let progress = 1;
    let front = p.st;
    let rising = false;

    function readouts(mode: string): void {
      const n = (x: number, d = 0) => ctx.fmt.num(x, d);
      const light = lightBalance(p.t, p.an, p.gift);
      const calvin = calvinBalance(p.n, p.an);
      ctx.readout('o2', mode === 'licht' ? n(light.o2) : null);
      ctx.readout('nadph', mode === 'licht' ? n(light.nadph) : mode === 'calvin' ? n(calvin.nadph) : null);
      ctx.readout('atp', mode === 'licht' ? n(light.atp, 1) : mode === 'calvin' ? n(calvin.atp) : mode === 'c4' ? `${ATP_PER_CO2[p.typ as Plant]} / CO₂` : null);
      ctx.readout('g3p', mode === 'calvin' ? n(calvin.g3p) : null);
      ctx.readout('gas', mode === 'marke' ? (markedIn(p.m as Marked, 'o2') ? L('ja', 'yes')[ctx.lang === 'en' ? 'en' : 'de'] : L('nein', 'no')[ctx.lang === 'en' ? 'en' : 'de']) : null);
      ctx.readout('wirk', mode === 'farbe' ? `${n(Math.round(actionAt(p.nm) * 100))} %` : null);
      ctx.readout('auf', mode === 'c4' ? n(Math.round(uptake(p.typ as Plant, p.T, p.offen))) : null);
    }

    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (m) => m !== 'ort',
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('z-')) ctx.set({ z: Number(k) });
        else if (id.startsWith('teil-')) ctx.set({ teil: k as Part });
        else if (id.startsWith('t-')) ctx.set({ t: Number(k) });
        else if (id.startsWith('m-')) ctx.set({ m: k as Marked });
        else if (id.startsWith('typ-')) ctx.set({ typ: k as Plant });
        else if (id === 'uv') ctx.set({ uv: !p.uv });
      },
      update(changed, _source, { fresh, entered }) {
        if (fresh || still()) {
          progress = 1;
          front = p.st;
          rising = false;
        } else {
          if (changed.has('m') || (entered && p.mode === 'marke')) progress = 0;
          if (changed.has('st') && !rising) front = p.st;
        }
      },
      readouts,
      action(id) {
        if (id === 'step') ctx.set({ t: p.t >= 4 ? (p.mode === 'calvin' ? 1 : 0) : p.t + 1 });
        else if (id === 'run') progress = still() ? 1 : 0;
        else if (id === 'rise') {
          rising = !still();
          front = still() ? 100 : 0;
          if (p.st !== 100) ctx.set({ st: 100 });
        }
      },
      tick(dt) {
        if (progress < 1) progress = Math.min(1, progress + dt / 2.4);
        if (front < p.st) front = Math.min(p.st, front + dt * 28);
        else rising = false;
      },
      reset() {
        progress = 1;
        front = p.st;
        rising = false;
      },
      draw(v, r, mode) {
        if (mode === 'licht') drawLight(v, r, { steps: p.t, light: p.an, poison: p.gift });
        else if (mode === 'calvin') drawCalvin(v, r, { turns: p.n, stage: p.t, light: p.an });
        else if (mode === 'marke') drawMark(v, r, p.m as Marked, progress);
        else if (mode === 'farbe') drawPigments(v, r, { nm: p.nm, front, uv: p.uv }, (nm) => ctx.set({ nm }));
        else if (mode === 'c4') drawC4(v, r, { plant: p.typ as Plant, t: p.T, open: p.offen }, (T) => ctx.set({ T }));
        else drawPlace(v, r, p.z, p.teil as Part);
      },
    });
  },
});
