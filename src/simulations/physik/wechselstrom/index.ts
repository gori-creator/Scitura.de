import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { num, q, scaled, type Lang, type Tv, type View } from './common';
import { deg, rad, resonanceFrequency, series, parallel, type Part, type Shape } from './model';
import { PRESETS } from './presets';
import { drawGen, genMessage, genValues, type GenState } from './scene-gen';
import { drawNet, driftValues, lineValues, netMessage, NET_TOPICS, trafoValues, type NetState, type NetTopic } from './scene-net';
import { drawPart, partMessage, PARTS, partValues, type PartState } from './scene-part';
import { drawPower, powerMessage, powerValues, type PowerState } from './scene-power';
import { drawQuiz, showSolution } from './scene-quiz';
import { drawRlc, rlcMessage, type RlcState } from './scene-rlc';
import { drawRms, rmsMessage, rmsValues, type RmsState } from './scene-rms';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'erzeugen' | 'effektiv' | 'bauteil' | 'reihe' | 'leistung' | 'netz' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const netIs = (t: NetTopic) => (v: Values) => is('netz')(v) && v.tn === t;

/** Zeigt Abspielen eine Bewegung? Beim Üben und bei den Verlustbalken nicht nötig. */
export const moves = (v: Values): boolean => v.mode !== 'ueben';

/** Umdrehungen je Sekunde im Bild (Zeitlupe). */
export const showSpeed = (mode: Mode, fg: number): number => (mode === 'erzeugen' ? Math.max(0.08, Math.min(0.6, (fg / 50) * 0.25)) : mode === 'reihe' ? 0.08 : 0.25);

/**
 * Wechselstrom und Zeigerdiagramm: Erzeugung, Effektivwert, Bauteile, Reihen- und
 * Parallelschaltung, Leistung, Transformator und Leitung, Aufgaben.
 */
export default defineSimulation({
  id: 'wechselstrom',
  animated: true,
  animatedIf: moves,
  layout: { aspect: 1.25, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'erzeugen', label: L('Spannung erzeugen', 'Generating voltage') },
        { value: 'effektiv', label: L('Effektivwert', 'Rms value') },
        { value: 'bauteil', label: L('R, C, L einzeln', 'R, C, L alone') },
        { value: 'reihe', label: L('Zeigerdiagramm', 'Phasor diagram') },
        { value: 'leistung', label: L('Leistung', 'Power') },
        { value: 'netz', label: L('Trafo und Netz', 'Transformer and grid') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'erzeugen',
    },
    {
      key: 'th',
      type: 'number',
      label: L('Augenblick ωt', 'Instant ωt'),
      min: 0,
      max: 360,
      step: 5,
      default: 60,
      unit: '°',
      help: L('Stellung der Drehung bzw. Zeitpunkt der Schwingung. „Abspielen“ läuft in Zeitlupe weiter.', 'Position of the rotation or instant of the oscillation. “Play” continues in slow motion.'),
      visibleIf: (v) => is('erzeugen', 'effektiv', 'bauteil', 'leistung')(v) || (is('netz')(v) && v.tn !== 'leitung'),
    },
    { key: 'n', type: 'number', label: L('Windungen N', 'Turns N'), min: 10, max: 1000, step: 10, default: 200, visibleIf: is('erzeugen') },
    { key: 'b', type: 'number', label: L('Magnetfeld B', 'Magnetic field B'), min: 10, max: 1000, step: 10, default: 200, unit: 'mT', visibleIf: is('erzeugen') },
    { key: 'fa', type: 'number', label: L('Schleifenfläche A', 'Loop area A'), min: 5, max: 500, step: 5, default: 100, unit: 'cm²', visibleIf: is('erzeugen') },
    { key: 'fg', type: 'number', label: L('Drehfrequenz f', 'Rotation frequency f'), min: 1, max: 100, step: 1, default: 50, unit: 'Hz', visibleIf: is('erzeugen') },
    { key: 'up', type: 'number', label: L('Scheitelwert Û', 'Peak value Û'), min: 1, max: 400, step: 1, default: 325, unit: 'V', visibleIf: is('effektiv') },
    {
      key: 'form',
      type: 'choice',
      label: L('Kurvenform', 'Waveform'),
      options: [
        { value: 'sin', label: L('Sinus', 'Sine') },
        { value: 'rect', label: L('Rechteck', 'Square') },
        { value: 'tri', label: L('Dreieck', 'Triangle') },
      ],
      default: 'sin',
      visibleIf: is('effektiv'),
    },
    { key: 'rw', type: 'number', label: L('Widerstand R', 'Resistance R'), min: 5, max: 1000, step: 1, default: 53, unit: 'Ω', visibleIf: is('effektiv') },
    {
      key: 'bt',
      type: 'choice',
      label: L('Bauteil', 'Component'),
      options: [
        { value: 'R', label: L('Widerstand', 'Resistor') },
        { value: 'C', label: L('Kondensator', 'Capacitor') },
        { value: 'L', label: L('Spule', 'Coil') },
      ],
      default: 'C',
      visibleIf: is('bauteil'),
    },
    {
      key: 'sw',
      type: 'choice',
      label: L('Schaltung', 'Circuit'),
      options: [
        { value: 'serie', label: L('Reihe', 'Series') },
        { value: 'parallel', label: L('Parallel', 'Parallel') },
      ],
      default: 'serie',
      visibleIf: is('reihe'),
    },
    { key: 'u', type: 'number', label: L('Spannung U (effektiv)', 'Voltage U (rms)'), min: 1, max: 24, step: 1, default: 12, unit: 'V', visibleIf: is('bauteil', 'reihe') },
    { key: 'f', type: 'number', label: L('Frequenz f', 'Frequency f'), min: 1, max: 1000, step: 1, default: 50, unit: 'Hz', visibleIf: is('bauteil', 'reihe') },
    { key: 'R', type: 'number', label: L('Widerstand R', 'Resistance R'), min: 10, max: 1000, step: 10, default: 100, unit: 'Ω', visibleIf: (v) => (is('bauteil')(v) && v.bt === 'R') || is('reihe')(v) },
    { key: 'Lm', type: 'number', label: L('Induktivität L', 'Inductance L'), min: 10, max: 2000, step: 10, default: 300, unit: 'mH', visibleIf: (v) => (is('bauteil')(v) && v.bt === 'L') || is('reihe')(v) },
    { key: 'C', type: 'number', label: L('Kapazität C', 'Capacitance C'), min: 1, max: 500, step: 1, default: 20, unit: 'µF', visibleIf: (v) => (is('bauteil')(v) && v.bt === 'C') || is('reihe')(v) },
    { key: 'dr', type: 'number', label: L('Zeigerbild drehen (ωt)', 'Rotate phasors (ωt)'), min: 0, max: 360, step: 5, default: 0, unit: '°', visibleIf: is('reihe') },
    { key: 'pw', type: 'number', label: L('Wirkleistung des Geräts P', 'Real power of the device P'), min: 50, max: 3000, step: 50, default: 1000, unit: 'W', visibleIf: is('leistung') },
    { key: 'cp', type: 'number', label: L('Leistungsfaktor cos φ (induktiv)', 'Power factor cos φ (inductive)'), min: 0.2, max: 1, step: 0.05, default: 0.7, visibleIf: is('leistung') },
    { key: 'ck', type: 'number', label: L('Kondensator parallel', 'Parallel capacitor'), min: 0, max: 200, step: 1, default: 0, unit: 'µF', visibleIf: is('leistung') },
    {
      key: 'tn',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: NET_TOPICS.map((t) => ({ value: t, label: L(STRINGS.de[`tn_${t}`], STRINGS.en[`tn_${t}`]) })),
      default: 'trafo',
      visibleIf: is('netz'),
    },
    { key: 'n1', type: 'number', label: L('Windungen primär N₁', 'Primary turns N₁'), min: 10, max: 2000, step: 5, default: 500, visibleIf: netIs('trafo') },
    { key: 'n2', type: 'number', label: L('Windungen sekundär N₂', 'Secondary turns N₂'), min: 10, max: 2000, step: 5, default: 25, visibleIf: netIs('trafo') },
    { key: 'u1', type: 'number', label: L('Primärspannung U₁', 'Primary voltage U₁'), min: 1, max: 400, step: 1, default: 230, unit: 'V', visibleIf: netIs('trafo') },
    { key: 'la', type: 'boolean', label: L('Last angeschlossen', 'Load connected'), default: false, visibleIf: netIs('trafo') },
    { key: 'rl', type: 'number', label: L('Lastwiderstand', 'Load resistance'), min: 1, max: 1000, step: 1, default: 12, unit: 'Ω', visibleIf: (v) => netIs('trafo')(v) && Boolean(v.la) },
    { key: 'pt', type: 'number', label: L('übertragene Leistung', 'transmitted power'), min: 1, max: 1000, step: 1, default: 10, unit: 'MW', visibleIf: netIs('leitung') },
    {
      key: 'ut',
      type: 'choice',
      label: L('Übertragungsspannung', 'Transmission voltage'),
      options: [
        { value: '400', label: L('400 V', '400 V') },
        { value: '20000', label: L('20 kV', '20 kV') },
        { value: '110000', label: L('110 kV', '110 kV') },
        { value: '220000', label: L('220 kV', '220 kV') },
        { value: '380000', label: L('380 kV', '380 kV') },
      ],
      default: '380000',
      visibleIf: netIs('leitung'),
    },
    { key: 'rv', type: 'number', label: L('Widerstand der Leitung', 'Line resistance'), min: 1, max: 50, step: 1, default: 5, unit: 'Ω', visibleIf: netIs('leitung') },
    { key: 'ie', type: 'number', label: L('Stromstärke (effektiv)', 'Current (rms)'), min: 0.1, max: 16, step: 0.1, default: 1, unit: 'A', visibleIf: netIs('elektronen') },
    {
      key: 'aq',
      type: 'choice',
      label: L('Drahtquerschnitt', 'Wire cross-section'),
      options: [
        { value: '1.5', label: L('1,5 mm²', '1.5 mm²') },
        { value: '2.5', label: L('2,5 mm²', '2.5 mm²') },
        { value: '10', label: L('10 mm²', '10 mm²') },
      ],
      default: '1.5',
      visibleIf: netIs('elektronen'),
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('erzeugen')(v)
      ? L('Verändere Windungen, Feld, Fläche und Drehfrequenz. Wann ist die Spannung null, wann am größten?', 'Change turns, field, area and rotation frequency. When is the voltage zero, when largest?')
      : is('effektiv')(v)
        ? L('Sage voraus, wie groß die mittlere Leistung ist, bevor du sie abliest.', 'Predict the mean power before reading it.')
        : is('bauteil')(v)
          ? L('Wähle ein Bauteil und erhöhe die Frequenz. Was geschieht mit dem Strom?', 'Choose a component and raise the frequency. What happens to the current?')
          : is('reihe')(v)
            ? L('Suche die Resonanzfrequenz: Dort sind U_L und U_C bzw. I_L und I_C gleich lang.', 'Find the resonance frequency: there U_L and U_C (or I_L and I_C) are equally long.')
            : is('leistung')(v)
              ? L('Erhöhe die Kapazität und beobachte den Strom in der Zuleitung.', 'Raise the capacitance and watch the supply current.')
              : is('netz')(v)
                ? L('Wähle Trafo, Leitung oder Elektronen.', 'Choose transformer, line or electrons.')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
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
    /** Zusätzlicher Drehwinkel durch das Abspielen (rad). */
    let run = 0;
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    const angle = (start: number) => (rad(start) + run) % (4 * Math.PI);
    const henry = () => Number(p.Lm) / 1000;
    const farad = () => Number(p.C) / 1e6;

    const genState = (): GenState => ({ n: Number(p.n), b: Number(p.b), area: Number(p.fa), f: Number(p.fg), theta: angle(Number(p.th)), hidden: veiled() });
    const rmsState = (): RmsState => ({ peak: Number(p.up), shape: p.form as Shape, r: Number(p.rw), theta: angle(Number(p.th)), hidden: veiled() });
    const partState = (): PartState => ({ part: (PARTS as readonly string[]).includes(String(p.bt)) ? (p.bt as Part) : 'C', u: Number(p.u), f: Number(p.f), r: Number(p.R), l: henry(), c: farad(), theta: angle(Number(p.th)), hidden: veiled() });
    const rlcState = (): RlcState => ({ kind: p.sw === 'parallel' ? 'parallel' : 'serie', u: Number(p.u), f: Number(p.f), r: Number(p.R), l: henry(), c: farad(), rot: rad(Number(p.dr)) + run, hidden: veiled() });
    const powerState = (): PowerState => ({ p: Number(p.pw), cos: Number(p.cp), ck: Number(p.ck) / 1e6, theta: angle(Number(p.th)), hidden: veiled() });
    const netState = (): NetState => ({
      topic: p.tn as NetTopic,
      n1: Number(p.n1),
      n2: Number(p.n2),
      u1: Number(p.u1),
      load: Boolean(p.la),
      rl: Number(p.rl),
      pt: Number(p.pt) * 1e6,
      ut: Number(p.ut),
      rv: Number(p.rv),
      ie: Number(p.ie),
      area: Number(p.aq) * 1e-6,
      theta: angle(Number(p.th)),
      hidden: veiled(),
    });

    function message(): string {
      switch (mode()) {
        case 'erzeugen':
          return genMessage(tv, genState()).text;
        case 'effektiv':
          return rmsMessage(tv, rmsState()).text;
        case 'bauteil':
          return partMessage(tv, partState()).text;
        case 'reihe':
          return rlcMessage(tv, rlcState()).text;
        case 'leistung':
          return powerMessage(tv, powerState()).text;
        case 'netz':
          return netMessage(tv, netState()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }
    function result(): string | null {
      switch (mode()) {
        case 'erzeugen': {
          const w = genValues(genState());
          return `Û = ${q(tv, w.peak, 'V')}, U_eff = ${q(tv, w.peak / Math.SQRT2, 'V')}`;
        }
        case 'effektiv': {
          const w = rmsValues(rmsState());
          return `U_eff = ${q(tv, w.rms, 'V')}, P = ${scaled(tv, w.power, 'W')}`;
        }
        case 'bauteil': {
          const w = partValues(partState());
          return `${p.bt === 'R' ? 'R' : p.bt === 'C' ? 'X_C' : 'X_L'} = ${scaled(tv, w.x, 'Ω')}, I = ${scaled(tv, w.current, 'A')}`;
        }
        case 'reihe': {
          const s = rlcState();
          const w = s.kind === 'serie' ? series(s.u, s.f, s.r, s.l, s.c) : parallel(s.u, s.f, s.r, s.l, s.c);
          return `Z = ${scaled(tv, w.z, 'Ω')}, I = ${scaled(tv, w.current, 'A')}, φ = ${num(tv, deg(w.phi))}°, f₀ = ${q(tv, resonanceFrequency(s.l, s.c), 'Hz')}`;
        }
        case 'leistung': {
          const w = powerValues(powerState());
          return `S = ${scaled(tv, w.s, 'VA')}, cos φ = ${num(tv, w.cos)}, I = ${q(tv, w.current, 'A')}`;
        }
        case 'netz': {
          const s = netState();
          if (s.topic === 'trafo') {
            const w = trafoValues(s);
            return `U₂ = ${q(tv, w.u2, 'V')}, I₂ = ${scaled(tv, w.i2, 'A')}`;
          }
          if (s.topic === 'leitung') {
            const w = lineValues(s);
            return `I = ${scaled(tv, w.current, 'A')}, P_V = ${scaled(tv, w.loss, 'W')}`;
          }
          return scaled(tv, driftValues(s).amplitude, 'm');
        }
        default:
          return null;
      }
    }
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      run = 0;
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'opt') ctx.set({ qa: a });
      else if (ctx.locked) return;
      else if (kind === 'form') ctx.set({ form: a as Shape });
      else if (kind === 'bt') ctx.set({ bt: a as Part });
      else if (kind === 'sw') ctx.set({ sw: a as 'serie' });
      else if (kind === 'tn') ctx.set({ tn: a as NetTopic });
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
      verdict = res;
      if (res === 'invalid' || solved) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      const solution = showSolution({ verdict, tries, veiled: ctx.taskMode }) ? task.solution[lang] : '';
      ctx.announce(`${tr(res === 'ok' ? 'qOk' : 'qNo')} ${solution}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || changed.has('mode') || changed.has('th') || changed.has('dr') || changed.has('tn')) halt();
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
        else if (id === 'qnext') {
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
        const speed = showSpeed(mode(), Number(p.fg)) * (prefersReducedMotion() ? 0.3 : 1);
        run = (run + 2 * Math.PI * speed * Math.min(dt, 0.2)) % (4 * Math.PI);
        refresh();
      },
      resetTime() {
        halt();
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
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'erzeugen') drawGen(v, r, genState());
        else if (m === 'effektiv') drawRms(v, r, rmsState());
        else if (m === 'bauteil') drawPart(v, r, partState());
        else if (m === 'reihe') drawRlc(v, r, rlcState());
        else if (m === 'leistung') drawPower(v, r, powerState());
        else if (m === 'netz') drawNet(v, r, netState());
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
