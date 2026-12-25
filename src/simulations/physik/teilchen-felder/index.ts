import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { type Lang, type Tv, type View } from './common';
import { particleOf, type SampleId } from './model';
import { PRESETS } from './presets';
import { cyclotronMessage, cyclotronSummary, drawCyclotron, type CycState } from './scene-cyclotron';
import { deflectMessage, deflectSummary, drawDeflect, type DeflectState } from './scene-deflect';
import { drawFaden, fadenMessage, fadenSummary, type FadenState } from './scene-faden';
import { drawGun, gunMessage, gunSummary, type GunState } from './scene-gun';
import { drawHall, hallMessage, hallSummary, type HallState } from './scene-hall';
import { drawHelix, helixMessage, helixSummary, type HelixState } from './scene-helix';
import { drawMillikan, millikanMessage, millikanSummary, motion, type MillikanState } from './scene-millikan';
import { drawOszi, osziMessage, osziSummary, type OsziState } from './scene-oszi';
import { drawQuiz, showSolution, type Verdict } from './scene-quiz';
import { drawSpectro, spectroMessage, spectroSummary, type SpectroState } from './scene-spectro';
import { STRINGS } from './strings';
import { checkTask, makeTask, type FieldTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'laengs' | 'quer' | 'millikan' | 'zyklotron' | 'hall' | 'spektro' | 'spirale' | 'faden' | 'oszi' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);

/** Zeigt Abspielen eine Bewegung? Beim Üben nicht. */
export const moves = (v: Values): boolean => v.mode !== 'ueben';

/**
 * Geladene Teilchen in elektrischen und magnetischen Feldern: Elektronenkanone,
 * Ablenkung im Querfeld, Millikan-Versuch, Zyklotron, Hall-Effekt,
 * Massenspektrometer, Schraubenbahn, Fadenstrahlrohr, Oszilloskop und Aufgaben.
 */
export default defineSimulation({
  id: 'teilchen-felder',
  animated: true,
  animatedIf: moves,
  layout: { aspect: 1.25, aspectNarrow: 0.62, aspectPhone: 0.46 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'laengs', label: L('Beschleunigung im Längsfeld', 'Acceleration in a longitudinal field') },
        { value: 'quer', label: L('Ablenkung im Querfeld', 'Deflection in a transverse field') },
        { value: 'millikan', label: L('Millikan-Versuch', 'Millikan experiment') },
        { value: 'zyklotron', label: L('Zyklotron', 'Cyclotron') },
        { value: 'hall', label: L('Hall-Effekt', 'Hall effect') },
        { value: 'spektro', label: L('Massenspektrometer', 'Mass spectrometer') },
        { value: 'spirale', label: L('Schraubenbahn und Polarlicht', 'Helical path and aurora') },
        { value: 'faden', label: L('Fadenstrahlrohr: e/m bestimmen', 'Fine-beam tube: measuring e/m') },
        { value: 'oszi', label: L('Oszilloskop: Bilder aus Spannungen', 'Oscilloscope: pictures from voltages') },
        { value: 'ueben', label: L('Üben: Aufgaben', 'Practice: tasks') },
      ],
      default: 'quer',
      display: 'menu',
    },
    {
      key: 'Ua',
      type: 'number',
      label: L('Beschleunigungsspannung U_B', 'Accelerating voltage U_B'),
      min: 100,
      max: 5000,
      step: 50,
      default: 1000,
      unit: 'V',
      visibleIf: is('laengs', 'quer'),
    },
    { key: 'Ud', type: 'number', label: L('Ablenkspannung U_y', 'Deflecting voltage U_y'), min: -300, max: 300, step: 10, default: 100, unit: 'V', visibleIf: is('quer') },
    {
      key: 'teil',
      type: 'choice',
      label: L('Teilchen', 'Particle'),
      options: [
        { value: 'e', label: L('Elektron', 'electron') },
        { value: 'p', label: L('Proton', 'proton') },
        { value: 'a', label: L('Alphateilchen', 'alpha particle') },
      ],
      default: 'e',
      visibleIf: is('quer', 'spirale'),
    },
    {
      key: 'n',
      type: 'number',
      label: L('Ladung des Tröpfchens (Vielfache von e)', 'Charge of the droplet (multiples of e)'),
      min: 1,
      max: 6,
      step: 1,
      default: 3,
      visibleIf: is('millikan'),
      spoiler: true,
    },
    { key: 'Um', type: 'number', label: L('Spannung am Kondensator', 'Voltage across the plates'), min: 0, max: 600, step: 1, default: 200, unit: 'V', visibleIf: is('millikan') },
    {
      key: 'B',
      type: 'number',
      label: L('Magnetische Flussdichte B', 'Magnetic flux density B'),
      min: 0.1,
      max: 2,
      step: 0.1,
      default: 1,
      unit: 'T',
      visibleIf: is('zyklotron', 'hall', 'spirale'),
    },
    { key: 'Uz', type: 'number', label: L('Spannung zwischen den Duanten', 'Voltage between the dees'), min: 5, max: 50, step: 1, default: 20, unit: 'kV', visibleIf: is('zyklotron') },
    { key: 'um', type: 'number', label: L('gezeigte Umläufe', 'turns shown'), min: 2, max: 20, step: 1, default: 10, visibleIf: is('zyklotron') },
    { key: 'I', type: 'number', label: L('Stromstärke im Plättchen', 'Current in the plate'), min: 0.1, max: 5, step: 0.1, default: 1, unit: 'A', visibleIf: is('hall') },
    {
      key: 'stoff',
      type: 'choice',
      label: L('Plättchen aus', 'Plate made of'),
      options: [
        { value: 'cu', label: L('Kupfer', 'copper') },
        { value: 'hl', label: L('Halbleiter (dotiert)', 'semiconductor (doped)') },
      ],
      default: 'hl',
      visibleIf: is('hall'),
    },
    {
      key: 'tr',
      type: 'choice',
      label: L('Ladungsträger im Halbleiter', 'Carriers in the semiconductor'),
      options: [
        { value: 'n', label: L('Elektronen (n-dotiert)', 'electrons (n-doped)') },
        { value: 'p', label: L('Löcher (p-dotiert)', 'holes (p-doped)') },
      ],
      default: 'n',
      visibleIf: (v) => v.mode === 'hall' && v.stoff === 'hl',
    },
    {
      key: 'probe',
      type: 'choice',
      label: L('Probe', 'Sample'),
      options: [
        { value: 'kohlenstoff', label: L('Kohlenstoff', 'carbon') },
        { value: 'chlor', label: L('Chlor', 'chlorine') },
        { value: 'neon', label: L('Neon', 'neon') },
        { value: 'uran', label: L('Uran', 'uranium') },
      ],
      default: 'chlor',
      display: 'menu',
      visibleIf: is('spektro'),
    },
    {
      key: 'B2',
      type: 'number',
      label: L('Magnetfeld im Ablenkraum B', 'Magnetic field in the deflection chamber B'),
      min: 0.2,
      max: 1.5,
      step: 0.05,
      default: 0.5,
      unit: 'T',
      visibleIf: is('spektro'),
    },
    { key: 'ef', type: 'number', label: L('elektrische Feldstärke im Filter E', 'electric field in the filter E'), min: 10, max: 40, step: 1, default: 20, unit: 'kV/m', visibleIf: is('spektro') },
    {
      key: 'al',
      type: 'number',
      label: L('Winkel zwischen Flugrichtung und Feld', 'Angle between velocity and field'),
      min: 0,
      max: 90,
      step: 5,
      default: 60,
      unit: '°',
      visibleIf: is('spirale'),
    },
    { key: 'uf', type: 'number', label: L('Beschleunigungsspannung', 'Accelerating voltage'), min: 100, max: 300, step: 10, default: 200, unit: 'V', visibleIf: is('faden') },
    { key: 'ih', type: 'number', label: L('Spulenstrom', 'Coil current'), min: 0.5, max: 3, step: 0.1, default: 1.5, unit: 'A', visibleIf: is('faden') },
    { key: 'osaw', type: 'boolean', label: L('Zeitablenkung (Sägezahn) in x-Richtung', 'time base (sawtooth) in x direction'), default: true, visibleIf: is('oszi') },
    { key: 'fr', type: 'number', label: L('Frequenzverhältnis y : x', 'Frequency ratio y : x'), min: 1, max: 4, step: 1, default: 2, visibleIf: is('oszi') },
    { key: 'ph', type: 'number', label: L('Phasenverschiebung', 'Phase shift'), min: 0, max: 180, step: 15, default: 90, unit: '°', visibleIf: (v) => v.mode === 'oszi' && v.osaw === false },
    { key: 'ay', type: 'number', label: L('Amplitude in y', 'Amplitude in y'), min: 0.2, max: 1, step: 0.1, default: 0.8, visibleIf: is('oszi') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 10, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('laengs')(v)
      ? L('Sage voraus: Wird ein Elektron bei vierfacher Spannung viermal so schnell?', 'Predict: at four times the voltage, is the electron four times as fast?')
      : is('quer')(v)
        ? L('Wechsle zum Proton. Wird es schwächer abgelenkt, weil es schwerer ist?', 'Switch to the proton. Is it deflected less because it is heavier?')
        : is('millikan')(v)
          ? L('Stell die Spannung so ein, dass das Tröpfchen schwebt.', 'Set the voltage so that the droplet hovers.')
          : is('zyklotron')(v)
            ? L('Achte auf die Treppe: Wann wird das Proton schneller, wann nicht?', 'Watch the staircase: when does the proton speed up, and when not?')
            : is('hall')(v)
              ? L('Wechsle zwischen Elektronen und Löchern. Was ändert sich an der Spannung?', 'Switch between electrons and holes. What changes about the voltage?')
              : is('spektro')(v)
                ? L('Schwere Isotope fliegen einen größeren Halbkreis. Ändere B und E.', 'Heavier isotopes fly a larger semicircle. Change B and E.')
                : is('spirale')(v)
                  ? L('Drehe den Winkel von 0° bis 90° und beobachte den Betrag der Geschwindigkeit.', 'Turn the angle from 0° to 90° and watch the magnitude of the velocity.')
                  : is('faden')(v)
                    ? L('Ändere U und den Spulenstrom. Bleibt e/m gleich?', 'Change U and the coil current. Does e/m stay the same?')
                    : is('oszi')(v)
                      ? L('Schalte die Zeitablenkung aus: Es entstehen Lissajous-Figuren.', 'Switch off the time base: Lissajous figures appear.')
                      : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 600);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv: Tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit für alle Bewegungen (Sekunden). */
    let time = 0.6;
    let dropY = 0.5;
    let task: FieldTask = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    /** Feste Zeit bei reduzierter Bewegung und in Bildtests. */
    const t = () => (prefersReducedMotion() ? 1.3 : time);

    const gun = (): GunState => ({ U: Number(p.Ua), t: t(), hidden: veiled() });
    const deflect = (): DeflectState => ({ Ub: Number(p.Ua), Uy: Number(p.Ud), part: particleOf(String(p.teil)).id, t: t(), hidden: veiled() });
    const millikan = (): MillikanState => ({ n: Number(p.n), U: Number(p.Um), y: dropY, hidden: veiled() || ctx.isHidden('n') });
    const cyc = (): CycState => ({ B: Number(p.B), Uz: Number(p.Uz), turns: Math.round(Number(p.um)), t: t(), hidden: veiled() });
    const hall = (): HallState => ({ B: Number(p.B), I: Number(p.I), material: p.stoff === 'cu' ? 'cu' : 'hl', carrier: p.tr === 'p' ? 'p' : 'n', t: t(), hidden: veiled() });
    const spectro = (): SpectroState => ({ probe: p.probe as SampleId, B: Number(p.B2), Ef: Number(p.ef), t: t(), hidden: veiled() });
    const helixState = (): HelixState => ({ B: Number(p.B), al: Number(p.al), part: particleOf(String(p.teil)).id, t: t(), hidden: veiled() });
    const faden = (): FadenState => ({ U: Number(p.uf), I: Number(p.ih), t: t(), hidden: veiled() });
    const oszi = (): OsziState => ({ saw: Boolean(p.osaw), ratio: Number(p.fr), phase: Number(p.ph), ay: Number(p.ay), t: t() });

    function message(): string {
      switch (mode()) {
        case 'laengs':
          return gunMessage(tv, gun()).text;
        case 'quer':
          return deflectMessage(tv, deflect()).text;
        case 'millikan':
          return millikanMessage(tv, millikan()).text;
        case 'zyklotron':
          return cyclotronMessage(tv, cyc()).text;
        case 'hall':
          return hallMessage(tv, hall()).text;
        case 'spektro':
          return spectroMessage(tv, spectro()).text;
        case 'spirale':
          return helixMessage(tv, helixState()).text;
        case 'faden':
          return fadenMessage(tv, faden()).text;
        case 'oszi':
          return osziMessage(tv, oszi()).text;
        default:
          return tr('quizScore', { k: score.right, n: score.total, s: score.streak });
      }
    }
    function result(): string | null {
      switch (mode()) {
        case 'laengs':
          return gunSummary(tv, gun());
        case 'quer':
          return deflectSummary(tv, deflect());
        case 'millikan':
          return millikanSummary(tv, millikan());
        case 'zyklotron':
          return cyclotronSummary(tv, cyc());
        case 'hall':
          return hallSummary(tv, hall());
        case 'spektro':
          return spectroSummary(tv, spectro());
        case 'spirale':
          return helixSummary(tv, helixState());
        case 'faden':
          return fadenSummary(tv, faden());
        case 'oszi':
          return osziSummary(tv, oszi());
        default:
          return null;
      }
    }
    let lastMessage = '';
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      lastMessage = message();
      ctx.readout('info', lastMessage);
      ctx.readout('res', result());
      ctx.requestRender();
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'opt') ctx.set({ qa: a });
      else if (ctx.locked) return;
      else if (kind === 'teil') ctx.set({ teil: a as 'e' | 'p' | 'a' });
      else if (kind === 'stoff') ctx.set({ stoff: a as 'cu' | 'hl' });
      else if (kind === 'tr') ctx.set({ stoff: 'hl', tr: a as 'n' | 'p' });
      refresh();
      if (mode() !== 'ueben') ctx.announce(message());
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = verdict === 'ok';
      verdict = res === null ? 'invalid' : res ? 'ok' : 'wrong';
      if (res === null || solved) return;
      tries++;
      if (tries === 1) score.total++;
      if (res) {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      const solution = showSolution({ verdict, tries, veiled: ctx.taskMode }) ? task.solution[lang] : '';
      ctx.announce(`${tr(res ? 'quizOk' : 'quizNo')} ${solution}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || changed.has('n') || changed.has('mode')) dropY = 0.5;
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!moves(p as unknown as Values)) {
          ctx.clock.pause();
          return;
        }
        const step = Math.min(dt, 0.05);
        time += step;
        if (mode() === 'millikan') {
          const m = motion(millikan());
          const speed = m === 'hover' ? 0 : (m === 'up' ? -1 : 1) * Math.min(0.4, Math.abs(Number(p.Um) / 200 - Number(p.n) / 3) * 0.4 + 0.03);
          dropY = Math.max(0, Math.min(1, dropY + speed * step));
        }
        if (message() !== lastMessage) refresh();
        else ctx.requestRender();
      },
      resetTime() {
        time = 0.6;
        dropY = 0.5;
        refresh();
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          tr,
          dpr: surface.dpr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'laengs') drawGun(v, r, gun());
        else if (m === 'quer') drawDeflect(v, r, deflect());
        else if (m === 'millikan') drawMillikan(v, r, millikan());
        else if (m === 'zyklotron') drawCyclotron(v, r, cyc());
        else if (m === 'hall') drawHall(v, r, hall());
        else if (m === 'spektro') drawSpectro(v, r, spectro());
        else if (m === 'spirale') drawHelix(v, r, helixState());
        else if (m === 'faden') drawFaden(v, r, faden());
        else if (m === 'oszi') drawOszi(v, r, oszi());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score, veiled: ctx.taskMode });
        // Alle Knöpfe im Bild sind auch über die Tastatur erreichbar
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
