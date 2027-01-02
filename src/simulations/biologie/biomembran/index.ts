import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { lipid } from './draw';
import { addPoint, FINDINGS, FITS, leak, mixing, net, PUMP_STEPS, route, structure, STUFFS, TYPICAL, YEARS, N_MAX, N_MIN, COUNT_MAX, T_MINUTES, BETE_T, type Finding, type Form, type Medium, type Stuff, type Year } from './model';
import { FINDING, PART, PARTS, ROUTE_NAME, STRUCTURE, STUFF, VERDICT, type Part } from './names';
import { drawBete } from './scene-bete';
import { drawFluss } from './scene-fluss';
import { drawHist, membraneModel } from './scene-hist';
import { drawMosaik } from './scene-mosaik';
import { drawSelbst } from './scene-selbst';
import { drawTransport, particle } from './scene-transport';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

/** Sekunden, in denen sich die eingestreuten Lipide ordnen */
const SORT = 3.5;

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  const box: Rect = { x: r.x + 8, y: r.y + 6, w: r.w - 16, h: r.h - 12 };
  const fit = (key: string): boolean => {
    const img = v.image(key);
    if (!img) return false;
    const k = Math.min(box.w / img.width, box.h / img.height);
    v.g.drawImage(img, box.x + (box.w - img.width * k) / 2, box.y + (box.h - img.height * k) / 2, img.width * k, img.height * k);
    return true;
  };
  const cx = box.x + box.w / 2;
  const s = Math.min(box.w, box.h);
  if (f.pic === 'versuch' || f.pic === 'bete') {
    if (fit(f.pic === 'versuch' ? 'versuch' : 'rote')) return;
    particle(v, 'glc', cx, box.y + box.h / 2, s * 0.2);
  } else if (f.pic === 'lipid') {
    const R = Math.min(22, s / 8);
    lipid(v, cx, box.y + box.h / 2 - R * 2.6, Math.PI / 2, R, { len: 4 * R });
  } else if (f.pic === 'pumpe') {
    particle(v, 'na', cx - s * 0.18, box.y + box.h / 2, s * 0.11);
    particle(v, 'k', cx + s * 0.18, box.y + box.h / 2, s * 0.11);
  } else membraneModel(v, box, f.pic === 'mosaik' ? '1972' : f.pic);
};

/**
 * Bau der Biomembran: Selbstorganisation, Flüssig-Mosaik-Modell, Durchlässigkeit und
 * Transportwege, Beweglichkeit, Rote-Bete-Versuch und Geschichte der Modelle.
 * Osmose: `osmose`; Kanäle beim Aktionspotenzial: `aktionspotenzial`.
 */
export default defineSimulation({
  id: 'biomembran',
  layout: { aspect: 1.55, aspectNarrow: 0.44 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'bete',
  images: {
    versuch: 'rote-bete-versuch.webp',
    rote: 'rote-bete.webp',
    oel: 'oel.webp',
    seife: 'seifenblasen.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'selbst', label: L('Von selbst geordnet', 'Self-assembly') },
        { value: 'mosaik', label: L('Flüssiges Mosaik', 'Fluid mosaic') },
        { value: 'transport', label: L('Durchlässigkeit und Transport', 'Permeability and transport') },
        { value: 'fluss', label: L('Beweglich', 'Mobile') },
        { value: 'bete', label: L('Rote Bete', 'Beetroot') },
        { value: 'hist', label: L('Modelle im Lauf der Zeit', 'Models through time') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'selbst',
    },
    { key: 'n', type: 'number', label: L('Anzahl Lipide', 'Number of lipids'), min: N_MIN, max: N_MAX, step: 8, default: 56, visibleIf: is('selbst') },
    {
      key: 'form',
      type: 'choice',
      label: L('Schwänze je Lipid', 'Tails per lipid'),
      options: [
        { value: '2', label: L('zwei', 'two') },
        { value: '1', label: L('einer', 'one') },
      ],
      default: '2',
      visibleIf: is('selbst'),
    },
    {
      key: 'medium',
      type: 'choice',
      label: L('Umgebung', 'Surroundings'),
      options: [
        { value: 'w', label: L('Wasser', 'water') },
        { value: 'oel', label: L('Öl', 'oil') },
      ],
      default: 'w',
      visibleIf: is('selbst'),
    },
    { key: 'teil', type: 'choice', label: L('Bauteil', 'Part'), options: PARTS.map((p) => ({ value: p, label: PART[p] })), default: 'lipid', visibleIf: is('mosaik') },
    { key: 'stoff', type: 'choice', label: L('Teilchen', 'Particle'), options: STUFFS.map((s) => ({ value: s, label: STUFF[s] })), default: 'o2', visibleIf: is('transport') },
    { key: 'a', type: 'number', label: L('Teilchen außen', 'Particles outside'), min: 0, max: COUNT_MAX, step: 1, default: 12, visibleIf: (v) => v.mode === 'transport' && v.stoff !== 'pumpe' },
    { key: 'i', type: 'number', label: L('Teilchen innen', 'Particles inside'), min: 0, max: COUNT_MAX, step: 1, default: 4, visibleIf: (v) => v.mode === 'transport' && v.stoff !== 'pumpe' },
    { key: 'prot', type: 'boolean', label: L('Mit Transportproteinen', 'With transport proteins'), default: true, visibleIf: (v) => v.mode === 'transport' && v.stoff !== 'pumpe' },
    { key: 'schritt', type: 'number', label: L('Pumpschritt', 'Pump step'), min: 1, max: PUMP_STEPS, step: 1, default: 1, visibleIf: (v) => v.mode === 'transport' && v.stoff === 'pumpe' },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), unit: '°C', min: 0, max: 45, step: 1, default: 37, visibleIf: is('fluss') },
    { key: 'ung', type: 'number', label: L('Ungesättigte Schwänze', 'Unsaturated tails'), unit: '%', min: 0, max: 100, step: 25, default: 50, visibleIf: is('fluss') },
    { key: 'chol', type: 'boolean', label: L('Mit Cholesterin', 'With cholesterol'), default: true, visibleIf: is('fluss') },
    { key: 't', type: 'number', label: L('Zeit nach dem Verschmelzen', 'Time after fusion'), unit: 'min', min: 0, max: T_MINUTES, step: 5, default: 0, visibleIf: is('fluss') },
    { key: 'w', type: 'number', label: L('Temperatur im Wasserbad', 'Water bath temperature'), unit: '°C', min: BETE_T.min, max: BETE_T.max, step: 1, default: 40, visibleIf: is('bete') },
    { key: 'mess', type: 'boolean', label: L('Modellkurve zeigen', 'Show model curve'), default: false, visibleIf: is('bete') },
    { key: 'g', type: 'text', label: L('Messpunkte', 'measurements'), default: '', maxLength: 30, control: false },
    {
      key: 'jahr',
      type: 'choice',
      label: L('Modell', 'Model'),
      options: YEARS.map((y) => ({ value: y, label: L(y, y) })),
      default: '1925',
      visibleIf: is('hist'),
    },
    { key: 'bef', type: 'choice', label: L('Befund', 'Finding'), options: FINDINGS.map((f) => ({ value: f, label: FINDING[f] })), default: 'film', visibleIf: is('hist') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'mix', label: L('Neu einstreuen', 'Scatter again'), primary: true, visibleIf: is('selbst') },
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'transport' && v.stoff === 'pumpe' },
    { id: 'later', label: L('5 Minuten weiter', '5 minutes on'), primary: true, visibleIf: is('fluss') },
    { id: 'point', label: L('Messpunkt eintragen', 'Record a point'), primary: true, visibleIf: is('bete') },
    { id: 'clear', label: L('Punkte löschen', 'Clear points'), visibleIf: is('bete') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'selbst'
      ? L('Ändere Anzahl, Schwänze oder Umgebung und streue die Lipide neu ein.', 'Change the number, tails or surroundings and scatter the lipids again.')
      : v.mode === 'mosaik'
        ? L('Tippe eine Nummer oder einen Namen an.', 'Tap a number or a name.')
        : v.mode === 'transport'
          ? L('Wähle ein Teilchen und ändere, wie viele außen und innen sind.', 'Choose a particle and change how many are outside and inside.')
          : v.mode === 'fluss'
            ? L('Lass Zeit vergehen und ändere Temperatur, Fettsäuren und Cholesterin.', 'Let time pass and change temperature, fatty acids and cholesterol.')
            : v.mode === 'bete'
              ? L('Stelle die Temperatur ein und trage Messpunkte ein. Du kannst auch in der Kurve ziehen.', 'Set the temperature and record points. You can also drag in the graph.')
              : v.mode === 'hist'
                ? L('Wähle ein Modell und einen Befund.', 'Choose a model and a finding.')
                : QUIZ_HINT,
  readouts: [
    { key: 'bau', label: L('Anordnung', 'Arrangement'), spoiler: true },
    { key: 'teil', label: L('Bauteil', 'Part'), spoiler: true },
    { key: 'weg', label: L('Weg', 'Route'), spoiler: true },
    { key: 'netto', label: L('Netto-Transport', 'Net transport'), spoiler: true },
    { key: 'misch', label: L('Durchmischung', 'Mixing'), spoiler: true },
    { key: 'farbe', label: L('Farbaustritt', 'Colour released'), spoiler: true },
    { key: 'urteil', label: L('Befund', 'Finding'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'doppel', label: L('Stück Doppelschicht', 'Patch of bilayer'), values: { mode: 'selbst', n: 32, form: '2', medium: 'w' } },
    { id: 'blase', label: L('Bläschen', 'Vesicle'), values: { mode: 'selbst', n: 56, form: '2', medium: 'w' } },
    { id: 'mizelle', label: L('Nur ein Schwanz', 'Only one tail'), values: { mode: 'selbst', n: 48, form: '1', medium: 'w' } },
    { id: 'oel', label: L('In Öl', 'In oil'), values: { mode: 'selbst', n: 40, form: '2', medium: 'oel' } },
    { id: 'mosaik', label: L('Flüssiges Mosaik', 'Fluid mosaic'), values: { mode: 'mosaik', teil: 'kanal' } },
    { id: 'sauerstoff', label: L('Sauerstoff', 'Oxygen'), values: { mode: 'transport', stoff: 'o2', a: 12, i: 4, prot: true } },
    { id: 'glucose', label: L('Glucose mit Carrier', 'Glucose with carrier'), values: { mode: 'transport', stoff: 'glc', a: 12, i: 3, prot: true } },
    { id: 'ohne', label: L('Na⁺ ohne Proteine', 'Na⁺ without proteins'), values: { mode: 'transport', stoff: 'na', a: 12, i: 3, prot: false } },
    { id: 'gleich', label: L('Gleiche Anzahl', 'Equal numbers'), values: { mode: 'transport', stoff: 'co2', a: 8, i: 8, prot: true } },
    { id: 'pumpe', label: L('Natrium-Kalium-Pumpe', 'Sodium-potassium pump'), values: { mode: 'transport', stoff: 'pumpe', schritt: 1 } },
    { id: 'warm', label: L('Bei 37 °C nach 40 min', 'At 37 °C after 40 min'), values: { mode: 'fluss', T: 37, ung: 50, chol: true, t: 40 } },
    { id: 'kalt', label: L('Bei 5 °C nach 40 min', 'At 5 °C after 40 min'), values: { mode: 'fluss', T: 5, ung: 50, chol: false, t: 40 } },
    { id: 'bete', label: L('Rote Bete messen', 'Measure beetroot'), values: { mode: 'bete', w: 60, mess: true, g: '20.40.60' } },
    { id: 'modell1925', label: L('Modell 1925', '1925 model'), values: { mode: 'hist', jahr: '1925', bef: 'spannung' } },
    { id: 'modell1972', label: L('Modell 1972', '1972 model'), values: { mode: 'hist', jahr: '1972', bef: 'gefrier' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    /** Sekunden seit dem Einstreuen; beim Laden schon geordnet */
    let sorting = SORT;
    const stuff = () => p.stoff as Stuff;
    const passive = () => stuff() as Exclude<Stuff, 'pumpe'>;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      tick(dt) {
        sorting += dt;
      },
      reset() {
        sorting = SORT;
      },
      update(changed, source) {
        if (source !== 'input') {
          if (source === 'init' || source === 'replace') sorting = SORT;
          return;
        }
        if (changed.has('n') || changed.has('form') || changed.has('medium')) sorting = 0;
        if (changed.has('stoff') && stuff() !== 'pumpe') {
          const [a, i] = TYPICAL[passive()];
          ctx.set({ a, i });
        }
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('teil-')) ctx.set({ teil: k as Part });
        else if (id.startsWith('stoff-')) {
          const s = k as Stuff;
          if (s === 'pumpe') ctx.set({ stoff: s });
          else ctx.set({ stoff: s, a: TYPICAL[s][0], i: TYPICAL[s][1] });
        } else if (id.startsWith('jahr-')) ctx.set({ jahr: k as Year });
        else if (id.startsWith('bef-')) ctx.set({ bef: k as Finding });
      },
      action(id) {
        if (id === 'mix') sorting = 0;
        else if (id === 'step') ctx.set({ schritt: (p.schritt % PUMP_STEPS) + 1 });
        else if (id === 'later') ctx.set({ t: p.t >= T_MINUTES ? 0 : p.t + 5 });
        else if (id === 'point') {
          ctx.set({ g: addPoint(p.g, p.w) });
          ctx.announce(ctx.hidden ? `${p.w} °C` : `${p.w} °C: ${Math.round(leak(p.w) * 100)} %`);
        } else if (id === 'clear') ctx.set({ g: '' });
      },
      readouts(mode) {
        const lang = ctx.lang === 'en' ? 'en' : 'de';
        const s = stuff();
        ctx.readout('bau', mode === 'selbst' ? STRUCTURE[structure(p.n, p.form as Form, p.medium as Medium)][lang] : null);
        ctx.readout('teil', mode === 'mosaik' ? PART[p.teil as Part][lang] : null);
        ctx.readout('weg', mode === 'transport' ? ROUTE_NAME[route(s, p.prot)][lang] : null);
        let dir: string | null = null;
        if (mode === 'transport') {
          if (s === 'pumpe') dir = lang === 'de' ? '3 Na⁺ hinaus, 2 K⁺ hinein' : '3 Na⁺ out, 2 K⁺ in';
          else {
            const d = net(s, p.a, p.i, p.prot);
            dir = d > 0 ? (lang === 'de' ? 'nach innen' : 'inwards') : d < 0 ? (lang === 'de' ? 'nach außen' : 'outwards') : lang === 'de' ? 'keiner' : 'none';
          }
        }
        ctx.readout('netto', dir);
        ctx.readout('misch', mode === 'fluss' ? `${Math.round(mixing(p.t, p.T, p.ung, p.chol) * 100)} %` : null);
        ctx.readout('farbe', mode === 'bete' ? `${ctx.fmt.num(leak(p.w) * 100, leak(p.w) < 0.1 ? 1 : 0)} %` : null);
        ctx.readout('urteil', mode === 'hist' ? VERDICT[FITS[p.bef as Finding][p.jahr as Year]][lang] : null);
      },
      draw(v, r, mode) {
        if (mode === 'selbst') drawSelbst(v, r, { n: p.n, form: p.form as Form, medium: p.medium as Medium, progress: v.still ? 1 : sorting / SORT });
        else if (mode === 'mosaik') drawMosaik(v, r, p.teil as Part);
        else if (mode === 'transport') drawTransport(v, r, { stuff: stuff(), outside: p.a, inside: p.i, proteins: p.prot, step: p.schritt - 1 });
        else if (mode === 'fluss') drawFluss(v, r, { temp: p.T, ung: p.ung, chol: p.chol, minutes: p.t });
        else if (mode === 'bete') drawBete(v, r, { temp: p.w, model: p.mess, text: p.g, setTemp: (w) => ctx.set({ w }) });
        else drawHist(v, r, p.jahr as Year, p.bef as Finding);
      },
    });
  },
});
