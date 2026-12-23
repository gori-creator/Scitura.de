/**
 * Röntgenstrahlung: Röhre, Spektrum, Moseley-Gesetz, Bragg-Reflexion, Durchleuchten,
 * Compton-Effekt und Aufgaben.
 */
import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import { anodeOf, bounded, comptonLambda, contrastOf, currentOf, crystalOf, energyChoice, ELEMENTS, lambdaMin, powerBalance, probeElement, PROBES, type Obstacle } from './model';
import { PRESETS } from './presets';
import { drawBragg, braggMessage, braggRows, type BraggState, TH_MAX, TH_MIN } from './scene-bragg';
import { comptonMessage, drawCompton, type ComptonState } from './scene-compton';
import { drawMoseley, moseleyMessage, chosen, solved, elementName, type MoseleyState } from './scene-moseley';
import { drawQuiz, scoreText, showSolution } from './scene-quiz';
import { drawSpectrum, spectrumMessage, type SpectrumState } from './scene-spectrum';
import { drawTube, tubeMessage, type TubeState } from './scene-tube';
import { drawXray, percent, xrayMessage, type XrayState } from './scene-xray';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'roehre' | 'spektrum' | 'moseley' | 'bragg' | 'durchleuchten' | 'compton' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const tubeModes = is('roehre', 'spektrum', 'bragg');
const option = <T extends string>(value: T, de: string, en = de) => ({ value, label: L(de, en) });
/** Fortschritt der Drehkristall-Aufnahme in Sekunden bis „fertig“. */
const SCAN_SECONDS = 5;

export default defineSimulation({
  id: 'roentgen',
  animated: true,
  animatedIf: is('roehre', 'bragg', 'compton'),
  layout: { aspect: 1.25, aspectNarrow: 0.62, aspectPhone: 0.6 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        option('roehre', 'Röntgenröhre', 'X-ray tube'),
        option('spektrum', 'Spektrum', 'Spectrum'),
        option('moseley', 'Moseley-Gesetz', 'Moseley’s law'),
        option('bragg', 'Bragg-Reflexion', 'Bragg reflection'),
        option('durchleuchten', 'Durchleuchten', 'Radiography'),
        option('compton', 'Compton-Effekt', 'Compton effect'),
        option('ueben', 'Üben', 'Practice'),
      ],
      default: 'roehre',
    },
    { key: 'an', type: 'choice', label: L('Anode', 'Anode'), options: [option('cu', 'Kupfer (Z = 29)', 'copper (Z = 29)'), option('mo', 'Molybdän (Z = 42)', 'molybdenum (Z = 42)'), option('ag', 'Silber (Z = 47)', 'silver (Z = 47)'), option('w', 'Wolfram (Z = 74)', 'tungsten (Z = 74)')], default: 'mo', visibleIf: tubeModes },
    { key: 'U', type: 'number', label: L('Beschleunigungsspannung', 'Accelerating voltage'), min: 5, max: 150, step: 1, default: 40, unit: 'kV', visibleIf: tubeModes },
    { key: 'hz', type: 'choice', label: L('Heizung der Kathode', 'Cathode heating'), options: [option('off', 'aus (0 mA)', 'off (0 mA)'), option('low', 'schwach (5 mA)', 'low (5 mA)'), option('mid', 'mittel (10 mA)', 'medium (10 mA)'), option('high', 'stark (20 mA)', 'high (20 mA)')], default: 'mid', visibleIf: tubeModes },
    { key: 'u2', type: 'number', label: L('Vergleichsspannung (0 = aus)', 'Comparison voltage (0 = off)'), min: 0, max: 150, step: 1, default: 0, unit: 'kV', visibleIf: is('spektrum') },
    { key: 'ax', type: 'choice', label: L('Waagerechte Achse', 'Horizontal axis'), options: [option('l', 'Wellenlänge', 'wavelength'), option('e', 'Photonenenergie', 'photon energy')], default: 'l', visibleIf: is('spektrum') },
    { key: 'el', type: 'choice', label: L('Element', 'Element'), options: ELEMENTS.map((e) => option(String(e.Z), `${e.de} (${e.Z})`, `${e.en} (${e.Z})`)), default: '29', visibleIf: is('moseley') },
    { key: 'rt', type: 'boolean', label: L('Wurzelachse √E', 'Square-root axis √E'), default: true, visibleIf: is('moseley') },
    { key: 'pr', type: 'boolean', label: L('Unbekannte Probe', 'Unknown sample'), default: false, visibleIf: is('moseley') },
    { key: 'pn', type: 'number', label: L('Probe Nr.', 'Sample no.'), min: 1, max: PROBES.length, step: 1, default: 1, visibleIf: (v) => is('moseley')(v) && v.pr === true },
    { key: 'cr', type: 'choice', label: L('Kristall', 'Crystal'), options: [option('lif', 'LiF (d = 201,4 pm)', 'LiF (d = 201.4 pm)'), option('nacl', 'NaCl (d = 282,0 pm)', 'NaCl (d = 282.0 pm)'), option('kbr', 'KBr (d = 330,0 pm)', 'KBr (d = 330.0 pm)')], default: 'lif', visibleIf: is('bragg') },
    { key: 'th', type: 'number', label: L('Glanzwinkel θ', 'Glancing angle θ'), min: TH_MIN, max: TH_MAX, step: 0.1, default: 10.1, unit: '°', visibleIf: is('bragg') },
    { key: 'en', type: 'choice', label: L('Photonenenergie', 'Photon energy'), options: ['20', '30', '40', '50', '60', '80', '100', '150'].map((e) => option(e, `${e} keV`)), default: '60', visibleIf: is('durchleuchten') },
    { key: 'dk', type: 'number', label: L('Gewebedicke (Arm)', 'Tissue thickness (arm)'), min: 4, max: 30, step: 1, default: 8, unit: 'cm', visibleIf: is('durchleuchten') },
    { key: 'bo', type: 'number', label: L('Knochendicke', 'Bone thickness'), min: 0, max: 4, step: 0.5, default: 2, unit: 'cm', visibleIf: is('durchleuchten') },
    { key: 'ob', type: 'choice', label: L('Zusätzlich', 'Extra object'), options: [option('none', 'nichts', 'nothing'), option('al', 'Aluminiumplättchen', 'aluminium plate'), option('pb', 'Bleiplättchen', 'lead plate'), option('air', 'Lufteinschluss', 'air pocket')], default: 'none', visibleIf: is('durchleuchten') },
    { key: 'od', type: 'number', label: L('Dicke des Zusatzes', 'Thickness of the extra'), min: 0.1, max: 3, step: 0.1, default: 0.5, unit: 'cm', visibleIf: (v) => is('durchleuchten')(v) && v.ob !== 'none' },
    { key: 'l0', type: 'number', label: L('Wellenlänge vor dem Stoß', 'Wavelength before the collision'), min: 5, max: 100, step: 1, default: 20, unit: 'pm', visibleIf: is('compton') },
    { key: 'phi', type: 'number', label: L('Streuwinkel φ', 'Scattering angle φ'), min: 0, max: 180, step: 1, default: 90, unit: '°', visibleIf: is('compton') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: MAX_TASK, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'scan', label: L('Spektrum aufnehmen', 'Record spectrum'), primary: true, visibleIf: is('bragg') },
    { id: 'sample', label: L('Neue Probe', 'New sample'), visibleIf: (v) => is('moseley')(v) && v.pr === true },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('roehre')(v)
      ? L('Ändere nur die Heizung, dann nur die Spannung. Was ändert sich jeweils?', 'Change only the heating, then only the voltage. What changes each time?')
      : is('spektrum')(v)
        ? L('Wo beginnt das Spektrum? Vergleiche zwei Spannungen.', 'Where does the spectrum start? Compare two voltages.')
        : is('moseley')(v)
          ? L('Tippe einen Punkt an oder wähle ein Element. Wie weit liegt die Näherung daneben?', 'Tap a point or choose an element. How far off is the approximation?')
          : is('bragg')(v)
            ? L('Drehe den Kristall und beobachte Gangunterschied und Summenwelle.', 'Rotate the crystal and watch path difference and sum wave.')
            : is('durchleuchten')(v)
              ? L('Ändere die Energie: Wie ändert sich der Kontrast zwischen Knochen und Gewebe?', 'Change the energy: how does the contrast between bone and tissue change?')
              : is('compton')(v)
                ? L('Wähle den Streuwinkel und vergleiche die Wellenlängen.', 'Choose the scattering angle and compare the wavelengths.')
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
    const tv = { lang, fmt, tr: (k: string) => ctx.t(k) };
    const mode = () => p.mode as Mode;
    const veiled = () => ctx.isHidden('res');

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    let phase = 0.35;
    let scan = 1;
    const score = { right: 0, total: 0, streak: 0 };

    const tube = (): TubeState => ({ anode: anodeOf(p.an), U: bounded(p.U, 5, 150, 40), I: currentOf(p.hz), heating: String(p.hz), hidden: veiled() });
    const spectrum = (): SpectrumState => {
      const t = tube();
      const u2 = bounded(p.u2, 0, 150, 0);
      return { anode: t.anode, U: t.U, I: t.I, U2: u2 >= 5 ? u2 : 0, axis: p.ax === 'e' ? 'e' : 'l', hidden: t.hidden };
    };
    const moseley = (): MoseleyState => ({ Z: Number(p.el), root: Boolean(p.rt), probe: Boolean(p.pr), probeNr: bounded(p.pn, 1, PROBES.length, 1), hidden: veiled() });
    const bragg = (): BraggState => {
      const t = tube();
      return { crystal: crystalOf(p.cr), th: bounded(p.th, TH_MIN, TH_MAX, 10.1), anode: t.anode, U: t.U, I: t.I, scan, hidden: t.hidden };
    };
    const xray = (): XrayState => ({ energy: energyChoice(p.en), thickness: bounded(p.dk, 4, 30, 8), bone: bounded(p.bo, 0, 4, 2), obstacle: (['al', 'pb', 'air'].includes(String(p.ob)) ? p.ob : 'none') as Obstacle, obstacleThickness: bounded(p.od, 0.1, 3, 0.5), hidden: veiled() });
    const compton = (): ComptonState => ({ l0: bounded(p.l0, 5, 100, 20), phi: bounded(p.phi, 0, 180, 90), hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'roehre') return tubeMessage(tv, tube()).text;
      if (m === 'spektrum') return spectrumMessage(tv, spectrum()).text;
      if (m === 'moseley') return moseleyMessage(tv, moseley()).text;
      if (m === 'bragg') return braggMessage(tv, bragg()).text;
      if (m === 'durchleuchten') return xrayMessage(tv, xray()).text;
      if (m === 'compton') return comptonMessage(tv, compton()).text;
      return scoreText(tv, score);
    }

    function result(): string | null {
      const m = mode();
      if (m === 'roehre') {
        const s = tube();
        const b = powerBalance(s.U, s.I, s.anode.Z);
        return `P = ${fmt.num(b.input, 0)} W; ${lang === 'de' ? 'Wärme' : 'heat'} ≈ ${fmt.fixed(b.heat, 1)} W; η ≈ ${fmt.num(b.eta * 100, 2)} %`;
      }
      if (m === 'spektrum') return `λ_min = ${fmt.num(lambdaMin(spectrum().U), 2)} pm`;
      if (m === 'moseley') {
        const s = moseley();
        if (s.probe) return solved(s) ? `${elementName(tv, probeElement(s.probeNr))}` : null;
        const e = chosen(s);
        return `${elementName(tv, e)}: Kα = ${fmt.fixed(e.Ka, 3)} keV`;
      }
      if (m === 'bragg') {
        const rows = braggRows(tv, bragg());
        return `${rows[2]![0]}: ${rows[2]![1]}`;
      }
      if (m === 'durchleuchten') {
        const s = xray();
        const c = contrastOf(s.energy, s.thickness, s.bone);
        return `${lang === 'de' ? 'durch Gewebe' : 'through tissue'} ${percent(tv, c.tissue)}; ${lang === 'de' ? 'Kontrast' : 'contrast'} ${fmt.num(c.contrast * 100, 0)} %`;
      }
      if (m === 'compton') {
        const s = compton();
        return `λ' = ${fmt.fixed(comptonLambda(s.l0, s.phi), 2)} pm`;
      }
      return null;
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const i = id.indexOf('-');
      const kind = id.slice(0, i);
      const a = id.slice(i + 1);
      if (ctx.locked) return;
      if (kind === 'an') ctx.set({ an: a as (typeof p)['an'] });
      else if (kind === 'ax') ctx.set({ ax: a as (typeof p)['ax'] });
      else if (kind === 'cmp') ctx.set({ u2: a === '1' ? Math.max(5, Math.min(150, Math.round(Number(p.U) * 1.5))) : 0 });
      else if (kind === 'rt') ctx.set({ rt: a === '1' });
      else if (kind === 'pr') ctx.set({ pr: a === '1' });
      else if (kind === 'z') ctx.set({ el: a as (typeof p)['el'] });
      else if (kind === 'cr') ctx.set({ cr: a as (typeof p)['cr'] });
      else if (kind === 'ob') ctx.set({ ob: a as (typeof p)['ob'] });
      else if (kind === 'phi') ctx.set({ phi: Number(a) });
      else if (kind === 'opt') ctx.set({ qa: a });
      if (mode() !== 'ueben') ctx.announce(message());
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
      ctx.announce(`${head} ${showSolution({ verdict, tries }) ? task.solution[lang] : ''}`.trim());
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
        if (fresh || changed.has('mode')) phase = 0.35;
        if (fresh || changed.has('mode') || changed.has('cr') || changed.has('an') || changed.has('U')) scan = 1;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= MAX_TASK ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'sample') {
          ctx.set({ pn: (Number(p.pn) % PROBES.length) + 1 });
          ctx.announce(message());
        } else if (id === 'scan') {
          if (prefersReducedMotion()) scan = 1;
          else {
            scan = 0;
            ctx.clock.play();
          }
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if ((m !== 'roehre' && m !== 'bragg' && m !== 'compton') || veiled()) {
          ctx.clock.pause();
          return;
        }
        if (prefersReducedMotion()) return;
        const step = Math.min(dt, 0.1);
        phase = (phase + step * 0.35) % 1;
        if (scan < 1) scan = Math.min(1, scan + step / SCAN_SECONDS);
        ctx.requestRender();
      },
      resetTime() {
        phase = 0.35;
        scan = 1;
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
          tr: tv.tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'roehre') drawTube(v, r, tube(), phase);
        else if (m === 'spektrum') drawSpectrum(v, r, spectrum());
        else if (m === 'moseley') drawMoseley(v, r, moseley());
        else if (m === 'bragg') drawBragg(v, r, bragg(), phase);
        else if (m === 'durchleuchten') drawXray(v, r, xray());
        else if (m === 'compton') drawCompton(v, r, compton(), phase);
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
