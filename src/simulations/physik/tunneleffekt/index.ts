/**
 * Tunneleffekt: Vergleich klassisch/quantenphysikalisch, Wellenfunktion, Durchlass,
 * Rastertunnelmikroskop, Alphazerfall, Technik und Aufgaben.
 */
import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { html, plain, prob, type Lang, type View } from './common';
import { alphaDecay, bounded, lnFlash, lnTransmission, nuclideOf, PARTICLES, particleOf, SCAN_L, stmFactor, stmModeOf, thermalEnergy, gamowPeak, diodeCurrent } from './model';
import { PRESETS } from './presets';
import { alphaMessage, drawAlpha, energyOf, spanText, type AlphaState } from './scene-alpha';
import { dependMessage, drawDepend, variableOf, type DependState } from './scene-durchlass';
import { drawQuiz, scoreText, showSolution } from './scene-quiz';
import { drawStm, stmMessage, stmPoint, type StmState } from './scene-stm';
import { drawTech, techMessage, techOf, type TechState } from './scene-technik';
import { compareMessage, drawCompare, percentText, type CompareState } from './scene-vergleich';
import { drawWave, waveMessage, type WaveState } from './scene-welle';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'vergleich' | 'welle' | 'durchlass' | 'stm' | 'alpha' | 'technik' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const barrierModes = is('vergleich', 'welle', 'durchlass');
const option = <T extends string>(value: T, de: string, en = de) => ({ value, label: L(de, en) });
const animated = is('vergleich', 'welle', 'durchlass', 'stm', 'alpha', 'technik');

/** Ruhestellung je Ansicht: zeigt das Ergebnis (auch bei reduzierter Bewegung). */
const COMPARE_REST = 0.8;
/** Dauer eines Durchlaufs in Sekunden. */
const DURATION: Record<Mode, number> = { vergleich: 6, welle: 2, durchlass: 8, stm: 12, alpha: 8, technik: 6, ueben: 1 };

export default defineSimulation({
  id: 'tunneleffekt',
  animated: true,
  animatedIf: animated,
  layout: { aspect: 1.25, aspectNarrow: 0.52, aspectPhone: 0.46 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        option('vergleich', 'Klassisch oder quantenphysikalisch', 'Classical or quantum'),
        option('welle', 'Welle in der Barriere', 'Wave in the barrier'),
        option('durchlass', 'Wovon hängt T ab?', 'What does T depend on?'),
        option('stm', 'Rastertunnelmikroskop', 'Tunnelling microscope'),
        option('alpha', 'Alphazerfall', 'Alpha decay'),
        option('technik', 'Technik und Natur', 'Technology and nature'),
        option('ueben', 'Üben', 'Practice'),
      ],
      default: 'vergleich',
    },
    { key: 'E', type: 'number', label: L('Energie E des Elektrons', 'Electron energy E'), min: 0.5, max: 10, step: 0.1, default: 3, unit: 'eV', visibleIf: barrierModes },
    { key: 'V', type: 'number', label: L('Höhe V der Barriere', 'Barrier height V'), min: 1, max: 10, step: 0.1, default: 5, unit: 'eV', visibleIf: barrierModes },
    { key: 'd', type: 'number', label: L('Breite d der Barriere', 'Barrier width d'), min: 0.1, max: 1.5, step: 0.05, default: 0.4, unit: 'nm', visibleIf: barrierModes },
    { key: 'nr', type: 'number', label: L('Zählversuch Nr.', 'Counting run no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('vergleich') },
    { key: 'z', type: 'choice', label: L('Darstellung', 'Display'), options: [option('re', 'Realteil Re ψ', 'real part Re ψ'), option('rho', '|ψ|²')], default: 're', visibleIf: is('welle') },
    { key: 'xv', type: 'choice', label: L('Verändert wird', 'Variable'), options: [option('d', 'Breite', 'width'), option('V', 'Höhe', 'height'), option('E', 'Energie', 'energy'), option('m', 'Masse', 'mass')], default: 'd', visibleIf: is('durchlass') },
    { key: 'pt', type: 'choice', label: L('Teilchen', 'Particle'), options: [option('e', 'Elektron', 'electron'), option('mu', 'Myon', 'muon'), option('p', 'Proton', 'proton')], default: 'e', visibleIf: (v) => is('durchlass')(v) && v.xv !== 'm' },
    { key: 'na', type: 'boolean', label: L('Näherungen einzeichnen', 'Draw approximations'), default: true, visibleIf: (v) => is('durchlass')(v) && v.xv !== 'm' },
    { key: 'sm', type: 'choice', label: L('Betriebsart', 'Operating mode'), options: [option('h', 'konstante Höhe', 'constant height'), option('i', 'konstanter Strom', 'constant current')], default: 'h', visibleIf: is('stm') },
    { key: 's', type: 'number', label: L('Abstand der Spitze', 'Tip distance'), min: 0.4, max: 0.8, step: 0.05, default: 0.5, unit: 'nm', visibleIf: is('stm') },
    { key: 'phi', type: 'number', label: L('Austrittsarbeit φ', 'Work function φ'), min: 3, max: 6, step: 0.1, default: 4.5, unit: 'eV', visibleIf: is('stm') },
    { key: 'sx', type: 'number', label: L('Ort der Spitze', 'Tip position'), min: 0, max: SCAN_L, step: 0.05, default: 1.2, unit: 'nm', visibleIf: is('stm') },
    { key: 'nu', type: 'choice', label: L('Alphastrahler', 'Alpha emitter'), options: ['th232', 'u238', 'ra226', 'po210', 'rn222', 'am241', 'rn220', 'po214', 'po212'].map((id) => option(id, nuclideOf(id).name)), default: 'po212', visibleIf: is('alpha') },
    { key: 'dq', type: 'number', label: L('Zerfallsenergie ändern um', 'Change decay energy by'), min: -1, max: 1, step: 0.1, default: 0, unit: 'MeV', visibleIf: is('alpha') },
    { key: 'tk', type: 'choice', label: L('Beispiel aus Technik und Natur', 'Example from technology and nature'), options: [option('flash', 'Flash-Speicher', 'flash memory'), option('diode', 'Tunneldiode', 'tunnel diode'), option('sonne', 'Fusion in der Sonne', 'fusion in the Sun')], default: 'flash', visibleIf: is('technik') },
    { key: 'U', type: 'number', label: L('Spannung am Oxid', 'Voltage across the oxide'), min: 0, max: 12, step: 0.5, default: 0, unit: 'V', visibleIf: (v) => is('technik')(v) && v.tk === 'flash' },
    { key: 'ox', type: 'number', label: L('Dicke der Oxidschicht', 'Oxide thickness'), min: 4, max: 12, step: 0.5, default: 8, unit: 'nm', visibleIf: (v) => is('technik')(v) && v.tk === 'flash' },
    { key: 'ud', type: 'number', label: L('Spannung an der Diode', 'Voltage across the diode'), min: 0, max: 0.45, step: 0.005, default: 0.05, unit: 'V', visibleIf: (v) => is('technik')(v) && v.tk === 'diode' },
    { key: 'tm', type: 'number', label: L('Temperatur (Millionen Kelvin)', 'Temperature (million kelvin)'), min: 5, max: 30, step: 0.1, default: 15.7, visibleIf: (v) => is('technik')(v) && v.tk === 'sonne' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: MAX_TASK, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'again', label: L('Neue Elektronen schicken', 'Send new electrons'), primary: true, visibleIf: is('vergleich') },
    { id: 'scan', label: L('Linie abtasten', 'Scan the line'), primary: true, visibleIf: is('stm') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('vergleich')(v)
      ? L('Ändere Energie, Höhe und Breite. Vergleiche Ball und Elektron und schicke neue Elektronen.', 'Change energy, height and width. Compare ball and electron and send new electrons.')
      : is('welle')(v)
        ? L('Vergleiche Wellenlänge und Amplitude links und rechts der Barriere.', 'Compare wavelength and amplitude left and right of the barrier.')
        : is('durchlass')(v)
          ? L('Wähle, was verändert wird. Die Achse für T ist logarithmisch: jede Stufe ist ein Faktor.', 'Choose what is varied. The T axis is logarithmic: each step is a factor.')
          : is('stm')(v)
            ? L('Verschiebe die Spitze oder taste die Linie ab. Wo liegt Leerstelle, Fremdatom, Atom oben drauf?', 'Move the tip or scan the line. Where are the vacancy, the foreign atom and the adatom?')
            : is('alpha')(v)
              ? L('Wähle einen Kern und ändere die Energie ein wenig. Was geschieht mit der Halbwertszeit?', 'Choose a nucleus and change the energy a little. What happens to the half-life?')
              : is('technik')(v)
                ? L('Wähle ein Beispiel und ändere Spannung, Dicke oder Temperatur.', 'Choose an example and change voltage, thickness or temperature.')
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
    const fmt = ctx.fmt;
    const tv = { lang, fmt };
    const mode = () => p.mode as Mode;
    const veiled = () => ctx.isHidden('res');

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    /** Fortschritt der Animation, 0 bis 1. */
    let phase = 0;
    /** Ob seit dem letzten Zurücksetzen etwas gelaufen ist. */
    let moved = false;
    const score = { right: 0, total: 0, streak: 0 };

    const E = () => bounded(p.E, 0.5, 10, 3);
    const V = () => bounded(p.V, 1, 10, 5);
    const d = () => bounded(p.d, 0.1, 1.5, 0.4);
    const compare = (): CompareState => ({ E: E(), V: V(), d: d(), nr: Math.round(bounded(p.nr, 1, 999, 1)), hidden: veiled() });
    const wave = (): WaveState => ({ E: E(), V: V(), d: d(), show: p.z === 'rho' ? 'rho' : 're', hidden: veiled() });
    const depend = (): DependState => ({ x: variableOf(p.xv), E: E(), V: V(), d: d(), particle: particleOf(p.pt), approx: p.na !== false, hidden: veiled() });
    const stm = (): StmState => ({ mode: stmModeOf(p.sm), gap: bounded(p.s, 0.4, 0.8, 0.5), phi: bounded(p.phi, 3, 6, 4.5), x: bounded(p.sx, 0, SCAN_L, 1.2), hidden: veiled() });
    const alpha = (): AlphaState => ({ nuclide: nuclideOf(p.nu), dQ: Math.round(bounded(p.dq, -1, 1, 0) * 10) / 10, hidden: veiled() });
    const tech = (): TechState => ({ kind: techOf(p.tk), U: bounded(p.U, 0, 12, 0), ox: bounded(p.ox, 4, 12, 8), ud: bounded(p.ud, 0, 0.45, 0.05), TM: bounded(p.tm, 5, 30, 15.7), hidden: veiled() });

    const stmX = (): number => (moved && phase < 1 ? phase * SCAN_L : stm().x);

    function message(): string {
      const m = mode();
      if (m === 'vergleich') return compareMessage(tv, compare()).text;
      if (m === 'welle') return waveMessage(tv, wave()).text;
      if (m === 'durchlass') return dependMessage(tv, depend()).text;
      if (m === 'stm') return stmMessage(tv, stm()).text;
      if (m === 'alpha') return alphaMessage(tv, alpha()).text;
      if (m === 'technik') return techMessage(tv, tech()).text;
      return scoreText(tv, score);
    }

    /** Ergebnis mit Formel und eingesetzten Zahlen (HTML aus eigenem Code). */
    function result(): string | null {
      const m = mode();
      const de = lang === 'de';
      if (m === 'vergleich' || m === 'welle') {
        const ln = lnTransmission(E(), V(), d());
        return html(`T = ${percentText(tv, ln)} (E = ${fmt.fixed(E(), 1)} eV, V = ${fmt.fixed(V(), 1)} eV, d = ${fmt.fixed(d(), 2)} nm)`);
      }
      if (m === 'durchlass') {
        const s = depend();
        const mass = s.x === 'm' ? 1 : PARTICLES[s.particle].mass;
        return html(`T = ${prob(tv, lnTransmission(s.E, s.V, s.d, mass))}`);
      }
      if (m === 'stm') {
        const s = stm();
        const pt = stmPoint(s, stmX());
        return html(`I = ${fmt.num(pt.I, 3)} nA; e^{2κ·${fmt.num(0.1, 1)} nm} = ${fmt.num(stmFactor(s.phi), 1)}`);
      }
      if (m === 'alpha') {
        const s = alpha();
        const a = alphaDecay(s.nuclide.Z, s.nuclide.A, energyOf(s));
        return html(`T = e^{−${fmt.fixed(a.G, 1)}}; T_{½} ≈ ${spanText(tv, a.half)} (${de ? 'Modell' : 'model'})`);
      }
      if (m === 'technik') {
        const s = tech();
        if (s.kind === 'flash') return html(`T ≈ ${prob(tv, lnFlash(s.U, s.ox), 1)}`);
        if (s.kind === 'diode') return html(`I ≈ ${fmt.fixed(diodeCurrent(s.ud), 2)} mA`);
        const kT = thermalEnergy(s.TM);
        return html(`kT = ${fmt.fixed(kT, 2)} keV, E_{0} = ${fmt.fixed(gamowPeak(kT), 1)} keV`);
      }
      return null;
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', plain(message()));
      const r = result();
      ctx.readout('res', r === null ? null : { html: r });
      ctx.requestRender();
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const i = id.indexOf('-');
      const kind = id.slice(0, i);
      const a = id.slice(i + 1);
      if (ctx.locked) return;
      if (kind === 'z') ctx.set({ z: a as (typeof p)['z'] });
      else if (kind === 'x') ctx.set({ xv: a as (typeof p)['xv'] });
      else if (kind === 'sm') ctx.set({ sm: a as (typeof p)['sm'] });
      else if (kind === 'nu') ctx.set({ nu: a as (typeof p)['nu'], dq: 0 });
      else if (kind === 'tk') ctx.set({ tk: a as (typeof p)['tk'] });
      else if (kind === 'opt') ctx.set({ qa: a });
      if (mode() !== 'ueben') ctx.announce(plain(message()));
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let k = hits.length - 1; k >= 0; k--) {
          const { r } = hits[k]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[k]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solvedBefore = verdict === 'ok';
      verdict = res;
      if (res === 'invalid' || solvedBefore) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      const head = res === 'ok' ? (lang === 'de' ? 'Richtig!' : 'Correct!') : lang === 'de' ? 'Noch nicht richtig.' : 'Not yet right.';
      ctx.announce(plain(`${head} ${showSolution({ verdict, tries }) ? task.solution[lang] : ''}`.trim()));
    }

    function rest(): void {
      moved = false;
      phase = 0;
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (fresh || changed.has('mode') || changed.has('sx') || changed.has('tk') || changed.has('nr')) rest();
        refresh();
      },
      action(id) {
        if (ctx.locked && id !== 'scan') return;
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= MAX_TASK ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'again') {
          ctx.set({ nr: (Math.round(bounded(p.nr, 1, 999, 1)) % 999) + 1 });
          if (!prefersReducedMotion()) {
            moved = true;
            phase = 0;
            ctx.clock.play();
          }
          ctx.announce(plain(message()));
        } else if (id === 'scan') {
          if (prefersReducedMotion()) rest();
          else {
            moved = true;
            phase = 0;
            ctx.clock.play();
          }
          ctx.announce(plain(message()));
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (!animated(p as unknown as Values) || veiled()) {
          ctx.clock.pause();
          return;
        }
        if (prefersReducedMotion()) return;
        if (!moved) {
          moved = true;
          phase = 0;
        }
        const step = Math.min(dt, 0.1) / DURATION[m];
        if (m === 'stm') {
          phase = Math.min(1, phase + step);
          if (phase >= 1) ctx.clock.pause();
          refresh();
          return;
        }
        phase = (phase + step) % 1;
        ctx.requestRender();
      },
      resetTime() {
        rest();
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
          fmt,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'vergleich') drawCompare(v, r, compare(), moved ? phase : COMPARE_REST);
        else if (m === 'welle') drawWave(v, r, wave(), moved ? phase * Math.PI * 2 : 0);
        else if (m === 'durchlass') drawDepend(v, r, depend(), moved ? phase : 0);
        else if (m === 'stm') drawStm(v, r, stm(), stmX(), moved ? phase : 1);
        else if (m === 'alpha') drawAlpha(v, r, alpha(), moved ? phase : 0.1);
        else if (m === 'technik') drawTech(v, r, tech(), moved ? phase : 0);
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score });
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
