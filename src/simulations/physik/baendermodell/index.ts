import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, Message, View } from './common';
import { sciText, sigText } from './common';
import {
  absorbs,
  cutoffNm,
  D_MAX,
  D_MIN,
  gapAt,
  intrinsicDensity,
  isSuper,
  LEDS,
  LIGHT_STUFF,
  lightStuff,
  ledOf,
  MATERIALS,
  MATERIAL_IDS,
  materialId,
  metalRatio,
  N_MAX,
  photonEnergy,
  semiRatio,
  superOf,
  SUPERS,
  SUPER_IDS,
  pt100,
  ntc,
  fermi,
} from './model';
import { PRESETS } from './presets';
import { besetzungMessage, drawBesetzung, SEMI_IDS, type BesetzungState } from './scene-besetzung';
import { APPROACH_TIME, bildungMessage, drawBildung, type BildungState } from './scene-bildung';
import { drawLicht, lambdaOfLed, lichtMessage, NM_HI, NM_LO, type LichtState } from './scene-licht';
import { drawQuiz, showSolution } from './scene-quiz';
import { drawStoffe, stoffeMessage, type StoffeState } from './scene-stoffe';
import { drawSupra, supraMessage, type SupraState } from './scene-supra';
import { drawWiderstand, T_HI, T_LO, widerstandMessage, type WiderstandState } from './scene-widerstand';
import { STRINGS } from './strings';
import { checkTask, makeTask, taskNumber, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'bildung' | 'stoffe' | 'besetzung' | 'widerstand' | 'licht' | 'supra' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const choiceOpts = (ids: readonly string[], label: (id: string) => { de: string; en: string }) => ids.map((value) => ({ value, label: label(value) }));

/**
 * Bändermodell: Bänder entstehen, Leiter/Halbleiter/Isolator, Fermi-Verteilung, Widerstand und
 * Temperatur, Licht und Bandlücke, Supraleitung und Aufgaben.
 */
export default defineSimulation({
  id: 'baendermodell',
  animated: true,
  animatedIf: is('bildung', 'besetzung', 'widerstand', 'licht', 'supra'),
  layout: { aspect: 1.3, aspectNarrow: 0.62, aspectPhone: 0.52 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bildung', label: L('Vom Atom zum Kristall', 'From atom to crystal') },
        { value: 'stoffe', label: L('Leiter, Halbleiter, Isolator', 'Conductor, semiconductor, insulator') },
        { value: 'besetzung', label: L('Besetzung und Temperatur', 'Occupation and temperature') },
        { value: 'widerstand', label: L('Widerstand und Temperatur', 'Resistance and temperature') },
        { value: 'licht', label: L('Licht und Bandlücke', 'Light and band gap') },
        { value: 'supra', label: L('Supraleitung', 'Superconductivity') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bildung',
    },
    { key: 'na', type: 'number', label: L('Anzahl der Atome N', 'Number of atoms N'), min: 1, max: N_MAX, step: 1, default: 6, visibleIf: is('bildung') },
    { key: 'd', type: 'number', label: L('Abstand der Atome d (relativ zum Gitter)', 'Distance of the atoms d (relative to lattice)'), min: D_MIN, max: D_MAX, step: 0.05, default: 1, visibleIf: is('bildung') },
    { key: 'z', type: 'choice', label: L('Elektronen je Atom', 'Electrons per atom'), options: [{ value: '1', label: L('1', '1') }, { value: '2', label: L('2', '2') }], default: '1', visibleIf: is('bildung') },
    { key: 'st', type: 'choice', label: L('Stoff', 'Material'), options: choiceOpts(MATERIAL_IDS, (id) => MATERIALS[materialId(id)].name), default: 'si', visibleIf: is('stoffe') },
    { key: 'grenze', type: 'boolean', label: L('Vereinbarte Grenze 4 eV zeigen', 'Show the conventional 4 eV limit'), default: true, visibleIf: is('stoffe') },
    { key: 'bm', type: 'choice', label: L('Betrachtet wird', 'Looking at'), options: [{ value: 'metall', label: L('Metall', 'Metal') }, { value: 'halb', label: L('Halbleiter', 'Semiconductor') }], default: 'metall', visibleIf: is('besetzung') },
    { key: 'sm', type: 'choice', label: L('Halbleiter', 'Semiconductor'), options: choiceOpts(SEMI_IDS, (id) => MATERIALS[materialId(id)].name), default: 'si', visibleIf: (v) => is('besetzung')(v) && v.bm === 'halb' },
    { key: 't', type: 'number', label: L('Temperatur T', 'Temperature T'), min: 0, max: 1000, step: 10, default: 300, unit: 'K', visibleIf: (v) => is('besetzung')(v) || (is('widerstand')(v) && v.wm === 'stoffe'), help: L('Im Widerstandsbild zählt der Bereich 200 K bis 600 K.', 'The resistance picture uses the range 200 K to 600 K.') },
    { key: 'de', type: 'number', label: L('Zustand: E − E_F', 'State: E − E_F'), min: -0.4, max: 0.4, step: 0.01, default: 0.05, unit: 'eV', visibleIf: (v) => is('besetzung')(v) && v.bm === 'metall' },
    { key: 'wm', type: 'choice', label: L('Zeige', 'Show'), options: [{ value: 'stoffe', label: L('Metall und Halbleiter', 'Metal and semiconductor') }, { value: 'fuehler', label: L('Messfühler', 'Sensors') }], default: 'stoffe', visibleIf: is('widerstand') },
    { key: 'th', type: 'number', label: L('Temperatur', 'Temperature'), min: 20, max: 200, step: 1, default: 77, unit: '°C', visibleIf: (v) => is('widerstand')(v) && v.wm === 'fuehler' },
    { key: 'gitter', type: 'boolean', label: L('Gitterbild zeigen', 'Show the lattice picture'), default: false, visibleIf: (v) => is('widerstand')(v) && v.wm === 'stoffe' },
    { key: 'lr', type: 'choice', label: L('Versuch', 'Experiment'), options: [{ value: 'absorb', label: L('Licht trifft Stoff', 'Light hits material') }, { value: 'led', label: L('Leuchtdiode', 'LED') }], default: 'absorb', visibleIf: is('licht') },
    { key: 'lm', type: 'choice', label: L('Kristall', 'Crystal'), options: choiceOpts(LIGHT_STUFF.map((s) => s.id), (id) => lightStuff(id).name), default: 'si', visibleIf: (v) => is('licht')(v) && v.lr === 'absorb' },
    { key: 'nm', type: 'number', label: L('Wellenlänge λ', 'Wavelength λ'), min: NM_LO, max: NM_HI, step: 10, default: 550, unit: 'nm', visibleIf: (v) => is('licht')(v) && v.lr === 'absorb' },
    { key: 'ld', type: 'choice', label: L('Leuchtdiode', 'LED'), options: choiceOpts(LEDS.map((s) => s.id), (id) => ledOf(id).name), default: 'red', visibleIf: (v) => is('licht')(v) && v.lr === 'led' },
    { key: 'sv', type: 'choice', label: L('Zeige', 'Show'), options: [{ value: 'kurve', label: L('Widerstand', 'Resistance') }, { value: 'feld', label: L('Magnetfeld', 'Magnetic field') }, { value: 'schweben', label: L('Schweben', 'Levitation') }], default: 'kurve', visibleIf: is('supra') },
    { key: 'sl', type: 'choice', label: L('Probe', 'Sample'), options: choiceOpts(SUPER_IDS, (id) => superOf(id).name), default: 'pb', visibleIf: is('supra') },
    { key: 'ts', type: 'number', label: L('Temperatur', 'Temperature'), min: 0, max: 20, step: 0.1, default: 5, unit: 'K', visibleIf: (v) => is('supra')(v) && v.sl !== 'ybco' },
    { key: 'th2', type: 'number', label: L('Temperatur', 'Temperature'), min: 20, max: 150, step: 1, default: 77, unit: 'K', visibleIf: (v) => is('supra')(v) && v.sl === 'ybco' },
    { key: 'vg', type: 'boolean', label: L('Mit gedachtem idealem Leiter vergleichen', 'Compare with an imagined ideal conductor'), default: false, visibleIf: (v) => is('supra')(v) && v.sv === 'feld' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('bildung')(v)
      ? L('Erhöhe die Zahl der Atome und drücke „Abspielen“: Die Atome rücken zusammen.', 'Increase the number of atoms and press play: the atoms move together.')
      : is('stoffe')(v)
        ? L('Tippe auf einen Stoff. Welche Lücke ist klein genug für Wärme?', 'Tap a material. Which gap is small enough for heat?')
        : is('besetzung')(v)
          ? L('Stelle die Temperatur ein: Wie scharf ist die Stufe? Wie viele Paare entstehen?', 'Set the temperature: how sharp is the step? How many pairs appear?')
          : is('widerstand')(v)
            ? L('Sag voraus, was beim Erwärmen passiert, dann verschiebe die Temperatur.', 'Predict what happens on heating, then move the temperature.')
            : is('licht')(v)
              ? L('Verschiebe die Wellenlänge und suche die Grenze.', 'Move the wavelength and find the cut-off.')
              : is('supra')(v)
                ? L('Kühle unter die Sprungtemperatur.', 'Cool below the critical temperature.')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 640);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    /** Sekunden seit Beginn der Animation (0 = steht still). */
    let time = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    const bildung = (): BildungState => ({ N: Math.round(Number(p.na)), d: Number(p.d), z: p.z === '2' ? 2 : 1, hidden: veiled() });
    const stoffe = (): StoffeState => ({ st: materialId(p.st), grenze: Boolean(p.grenze), hidden: veiled() });
    const besetzung = (): BesetzungState => ({ mode: p.bm === 'halb' ? 'halb' : 'metall', T: Number(p.t), dE: Number(p.de), sm: materialId(p.sm), hidden: veiled() });
    const widerstand = (): WiderstandState => ({ mode: p.wm === 'fuehler' ? 'fuehler' : 'stoffe', T: Math.max(T_LO, Math.min(T_HI, Number(p.t))), theta: Number(p.th), lattice: Boolean(p.gitter), hidden: veiled() });
    const licht = (): LichtState => ({ mode: p.lr === 'led' ? 'led' : 'absorb', stuff: String(p.lm), nm: Number(p.nm), led: String(p.ld), hidden: veiled() });
    const supra = (): SupraState => {
      const id = superOf(p.sl).id;
      return { view: p.sv === 'feld' ? 'feld' : p.sv === 'schweben' ? 'schweben' : 'kurve', id, T: id === 'ybco' ? Number(p.th2) : Number(p.ts), compare: Boolean(p.vg), hidden: veiled() };
    };

    function message(): Message {
      const m = mode();
      if (m === 'bildung') return bildungMessage(tv, bildung());
      if (m === 'stoffe') return stoffeMessage(tv, stoffe());
      if (m === 'besetzung') return besetzungMessage(tv, besetzung());
      if (m === 'widerstand') return widerstandMessage(tv, widerstand());
      if (m === 'licht') return lichtMessage(tv, licht());
      if (m === 'supra') return supraMessage(tv, supra());
      return { tone: 'info', text: tr('qScore', { k: score.right, n: score.total, s: score.streak }) };
    }

    function result(): string | null {
      const m = mode();
      const f = ctx.fmt;
      if (m === 'bildung') {
        const s = bildung();
        const g = gapAt(s.d);
        return g > 0 ? `${lang === 'de' ? 'Bandlücke (großer Kristall)' : 'Band gap (large crystal)'}: ${f.fixed(g, 2)} eV` : `${lang === 'de' ? 'Bänder überlappen um' : 'Bands overlap by'} ${f.fixed(-g, 2)} eV`;
      }
      if (m === 'stoffe') {
        const s = MATERIALS[stoffe().st];
        return s.metal ? `${s.name[lang]}: ${lang === 'de' ? 'keine Lücke (Metall)' : 'no gap (metal)'}` : `${s.name[lang]}: E_g = ${f.fixed(s.gap, 2)} eV`;
      }
      if (m === 'besetzung') {
        const s = besetzung();
        if (s.mode === 'metall') {
          const x = fermi(s.dE, s.T);
          return `f = ${x > 0.001 && x < 0.999 ? f.fixed(x, 3) : sciText(tv, x)}`;
        }
        return `n = ${sciText(tv, intrinsicDensity(MATERIALS[s.sm], s.T))} ${lang === 'de' ? 'je cm³' : 'per cm³'}`;
      }
      if (m === 'widerstand') {
        const s = widerstand();
        return s.mode === 'fuehler'
          ? `Pt100: ${sigText(tv, pt100(s.theta))} Ω, NTC: ${sciText(tv, ntc(s.theta), 3)} Ω`
          : `${tr('wCu')} ${sigText(tv, metalRatio(s.T))}, ${tr('wSi')} ${sciText(tv, semiRatio(MATERIALS.si.gap, s.T), 3)} (R/R(300 K))`;
      }
      if (m === 'licht') {
        const s = licht();
        if (s.mode === 'led') return `λ ≈ ${f.num(Math.round(lambdaOfLed(ledOf(s.led).gap)), 0)} nm`;
        const st = lightStuff(s.stuff);
        return `E = ${f.fixed(photonEnergy(s.nm), 2)} eV, λ_g = ${f.num(Math.round(cutoffNm(st.gap)), 0)} nm, ${absorbs(st.gap, s.nm) ? (lang === 'de' ? 'geschluckt' : 'absorbed') : lang === 'de' ? 'geht durch' : 'passes'}`;
      }
      if (m === 'supra') {
        const s = supra();
        const info = SUPERS[s.id];
        return `${isSuper(info.tc, s.T) ? 'R = 0' : 'R > 0'}${info.tc ? `, T_c = ${f.num(info.tc, 2)} K` : ''}`;
      }
      return null;
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', message().text);
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      time = 0;
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split(/-(.*)/);
      if (kind === 'opt') ctx.set({ qa: a });
      else if (ctx.locked) return;
      else if (kind === 'z') ctx.set({ z: a === '2' ? '2' : '1' });
      else if (kind === 'st') ctx.set({ st: materialId(a) });
      else if (kind === 'bm') ctx.set({ bm: a === 'halb' ? 'halb' : 'metall' });
      else if (kind === 'sm') ctx.set({ sm: materialId(a) as 'si' });
      else if (kind === 'wm') ctx.set({ wm: a === 'fuehler' ? 'fuehler' : 'stoffe' });
      else if (kind === 'lr') ctx.set({ lr: a === 'led' ? 'led' : 'absorb' });
      else if (kind === 'lm') ctx.set({ lm: lightStuff(a).id });
      else if (kind === 'ld') ctx.set({ ld: ledOf(a).id });
      else if (kind === 'sv') ctx.set({ sv: a === 'feld' ? 'feld' : a === 'schweben' ? 'schweben' : 'kurve' });
      else if (kind === 'sl') ctx.set({ sl: superOf(a).id });
      if (mode() !== 'ueben') ctx.announce(message().text);
      refresh();
    }
    let pointer = { x: 0, y: 0 };
    new TapTarget(surface, {
      hit: (px, py) => {
        pointer = { x: px, y: py };
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (pointer.x >= r.x && pointer.x <= r.x + r.w && pointer.y >= r.y && pointer.y <= r.y + r.h) return hits[i]!.id;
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
      ctx.announce(`${tr(res === 'ok' ? 'qOk' : 'qNo')} ${showSolution({ verdict, tries }) ? task.solution[lang] : ''}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || (source === 'input' && ['mode', 'd', 'na'].some((k) => changed.has(k)))) halt();
        if (fresh || changed.has('qn')) {
          task = makeTask(taskNumber(p.qn));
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
        const m = mode();
        // Verdeckte Aufgabe: Die Bewegung würde die Lösung zeigen
        if (veiled() || m === 'stoffe' || m === 'ueben') {
          ctx.clock.pause();
          return;
        }
        if (prefersReducedMotion()) {
          halt();
          refresh();
          return;
        }
        time += Math.min(dt, 0.2);
        if (m === 'bildung' && time >= APPROACH_TIME) halt();
        ctx.requestRender();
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
          time,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'bildung') drawBildung(v, r, bildung());
        else if (m === 'stoffe') drawStoffe(v, r, stoffe());
        else if (m === 'besetzung') drawBesetzung(v, r, besetzung());
        else if (m === 'widerstand') drawWiderstand(v, r, widerstand());
        else if (m === 'licht') drawLicht(v, r, licht());
        else if (m === 'supra') drawSupra(v, r, supra());
        else drawQuiz(v, r, { n: taskNumber(p.qn), task, answer: String(p.qa), verdict, tries, score });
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
