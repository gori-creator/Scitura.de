import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import { balance, CT_DOSE, DOSE_STEPS, LIMITS, type AlphaSource, type BetaMaterial, type BetaSource, type Ct, type GammaMaterial, type GammaSource, type Organ, type Radiation, type Ray, deterministicEffect, ORGANS } from './model';

import { PRESETS } from './presets';
import { dailyMessage, drawDaily, type DailyState } from './scene-daily';
import { current, distanceMessage, drawDistance, shownRate, type DistanceState } from './scene-distance';
import { chain, doseMessage, drawDose, organName, type DoseState } from './scene-dose';
import { caseText, drawEffect, effectMessage, EFFECT_NAMES, type EffectState } from './scene-effect';
import { drawQuiz, scoreText, showSolution } from './scene-quiz';
import { drawRules, factors, ruleMessage, sampleRates, type RuleState, type Topic } from './scene-rules';
import { drawShield, shieldMessage, transmissionOf, type ShieldState } from './scene-shield';

import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';
import { doseText, msvText, nice, rateText } from './common';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'regeln' | 'abstand' | 'abschirmung' | 'dosis' | 'alltag' | 'wirkung' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const rules = (v: Values) => is('regeln')(v) && v.th === 'regeln';
const probe = (v: Values) => is('regeln')(v) && v.th === 'probe';
const ray = (r: Ray) => (v: Values) => is('abschirmung')(v) && v.ray === r;
const option = <T extends string>(value: T, de: string, en = de) => ({ value, label: L(de, en) });

/**
 * Ionisierende Strahlung und Strahlenschutz: die A-Regeln, Abstandsgesetz und
 * Zählrohr, Abschirmung, Dosisgrößen, Strahlung im Alltag, Wirkung und Aufgaben.
 */
export default defineSimulation({
  id: 'strahlenschutz',
  animated: true,
  animatedIf: is('abschirmung'),
  layout: { aspect: 1.25, aspectNarrow: 0.6, aspectPhone: 0.47 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        option('regeln', 'Die Regeln', 'The rules'),
        option('abstand', 'Abstand', 'Distance'),
        option('abschirmung', 'Abschirmung', 'Shielding'),
        option('dosis', 'Dosisgrößen', 'Dose quantities'),
        option('alltag', 'Alltag', 'Daily life'),
        option('wirkung', 'Wirkung', 'Effects'),
        option('ueben', 'Üben', 'Practice'),
      ],
      default: 'regeln',
    },
    { key: 'th', type: 'choice', label: L('Thema', 'Topic'), options: [option('regeln', 'A-Regeln', 'Rules'), option('probe', 'Bestrahlt oder verunreinigt?', 'Irradiated or contaminated?')], default: 'regeln', visibleIf: is('regeln') },
    { key: 'h0', type: 'number', label: L('Dosisleistung in 1 m', 'Dose rate at 1 m'), min: 1, max: 200, step: 1, default: 20, unit: 'µSv/h', visibleIf: rules },
    { key: 'r', type: 'number', label: L('Abstand', 'Distance'), min: 0.5, max: 5, step: 0.5, default: 1, unit: 'm', visibleIf: rules },
    { key: 't', type: 'number', label: L('Aufenthaltsdauer', 'Time spent'), min: 0.25, max: 8, step: 0.25, default: 1, unit: 'h', visibleIf: rules },
    { key: 'n', type: 'number', label: L('Halbwertsdicken Abschirmung', 'Half-value layers of shielding'), min: 0, max: 6, step: 1, default: 0, visibleIf: rules },
    { key: 'fa', type: 'number', label: L('Aktivität', 'Activity'), min: 10, max: 100, step: 10, default: 100, unit: '%', visibleIf: rules },
    { key: 'in', type: 'boolean', label: L('Stoff in den Körper aufgenommen', 'Material taken into the body'), default: false, visibleIf: rules },
    { key: 'qu', type: 'boolean', label: L('Quelle noch da', 'Source still there'), default: true, visibleIf: probe },
    { key: 'wa', type: 'boolean', label: L('Apfel abgewaschen', 'Apple washed'), default: false, visibleIf: probe },
    { key: 'c0', type: 'choice', label: L('Quelle: Nettorate in 10 cm', 'Source: net rate at 10 cm'), options: ['40', '120', '400'].map((c) => option(c, `${c} 1/s`)), default: '400', visibleIf: is('abstand') },
    { key: 'd', type: 'number', label: L('Abstand zum Zählrohr', 'Distance to the counter'), min: 8, max: 60, step: 1, default: 20, unit: 'cm', visibleIf: is('abstand') },
    { key: 'tm', type: 'choice', label: L('Messzeit', 'Measuring time'), options: ['1', '10', '60'].map((c) => option(c, `${c} s`)), default: '10', visibleIf: is('abstand') },
    { key: 'sn', type: 'number', label: L('Zufallsnummer', 'Random number'), min: 1, max: 99, step: 1, default: 1, help: L('Gleiche Nummer, gleiche Ergebnisse.', 'Same number, same results.'), visibleIf: is('abstand') },
    { key: 'nb', type: 'boolean', label: L('Nullrate abziehen', 'Subtract background'), default: true, visibleIf: is('abstand') },
    { key: 'vm', type: 'boolean', label: L('Vermutung 1/r zeigen', 'Show guess 1/r'), default: false, visibleIf: is('abstand') },
    { key: 'ray', type: 'choice', label: L('Strahlung', 'Radiation'), options: [option('alpha', 'Alpha (α)', 'alpha (α)'), option('beta', 'Beta (β)', 'beta (β)'), option('gamma', 'Gamma (γ)', 'gamma (γ)')], default: 'gamma', visibleIf: is('abschirmung') },
    { key: 'al', type: 'choice', label: L('Alphastrahler', 'Alpha emitter'), options: [option('po210', 'Po-210 (5,30 MeV)', 'Po-210 (5.30 MeV)'), option('am241', 'Am-241 (5,49 MeV)', 'Am-241 (5.49 MeV)'), option('po214', 'Po-214 (7,69 MeV)', 'Po-214 (7.69 MeV)')], default: 'am241', visibleIf: ray('alpha') },
    { key: 'ad', type: 'number', label: L('Abstand durch Luft', 'Distance through air'), min: 0.5, max: 8, step: 0.5, default: 2, unit: 'cm', visibleIf: ray('alpha') },
    { key: 'pa', type: 'boolean', label: L('Blatt Papier davor', 'Sheet of paper in front'), default: false, visibleIf: ray('alpha') },
    { key: 'be', type: 'choice', label: L('Betastrahler', 'Beta emitter'), options: [option('c14', 'C-14 (0,156 MeV)', 'C-14 (0.156 MeV)'), option('cs137', 'Cs-137 (0,514 MeV)', 'Cs-137 (0.514 MeV)'), option('sr90', 'Sr-90 / Y-90 (2,28 MeV)', 'Sr-90 / Y-90 (2.28 MeV)')], default: 'sr90', visibleIf: ray('beta') },
    {
      key: 'bm',
      type: 'choice',
      label: L('Material', 'Material'),
      options: [option('water', 'Wasser', 'Water'), option('plexiglass', 'Plexiglas', 'Acrylic'), option('aluminium', 'Aluminium'), option('lead', 'Blei', 'Lead')],
      default: 'aluminium',
      visibleIf: ray('beta'),
    },
    { key: 'bd', type: 'number', label: L('Dicke', 'Thickness'), min: 0, max: 20, step: 0.1, default: 1, unit: 'mm', visibleIf: ray('beta') },
    { key: 'ga', type: 'choice', label: L('Gammastrahler', 'Gamma emitter'), options: [option('tc99m', 'Tc-99m (141 keV)'), option('cs137', 'Cs-137 (662 keV)'), option('co60', 'Co-60 (1,25 MeV)', 'Co-60 (1.25 MeV)')], default: 'cs137', visibleIf: ray('gamma') },
    { key: 'gm', type: 'choice', label: L('Material', 'Material'), options: [option('water', 'Wasser', 'Water'), option('concrete', 'Beton', 'Concrete'), option('aluminium', 'Aluminium'), option('lead', 'Blei', 'Lead')], default: 'lead', visibleIf: ray('gamma') },
    { key: 'gd', type: 'number', label: L('Dicke', 'Thickness'), min: 0, max: 500, step: 0.5, default: 6, unit: 'mm', visibleIf: ray('gamma') },
    { key: 'ra', type: 'choice', label: L('Strahlungsart', 'Type of radiation'), options: [option('gamma', 'Gamma, Röntgen', 'gamma, X-ray'), option('beta', 'Beta'), option('proton', 'Protonen', 'protons'), option('alpha', 'Alpha')], default: 'alpha', visibleIf: is('dosis') },
    { key: 'org', type: 'choice', label: L('Gewebe', 'Tissue'), options: ORGANS.map((o) => option(o, organName({ lang: 'de' }, o), organName({ lang: 'en' }, o))), default: 'lung', visibleIf: is('dosis') },
    { key: 'dm', type: 'number', label: L('Energiedosis D', 'Absorbed dose D'), min: 0.1, max: 100, step: 0.1, default: 1, unit: 'mGy', visibleIf: is('dosis') },
    { key: 'ms', type: 'number', label: L('Bestrahlte Masse', 'Irradiated mass'), min: 0.1, max: 70, step: 0.1, default: 1.2, unit: 'kg', visibleIf: is('dosis') },
    { key: 'rn', type: 'number', label: L('Radon in der Wohnung', 'Radon at home'), min: 10, max: 600, step: 10, default: 50, unit: 'Bq/m³', visibleIf: is('alltag') },
    { key: 'fl', type: 'number', label: L('Flüge nach New York und zurück', 'Round trips to New York'), min: 0, max: 20, step: 1, default: 1, visibleIf: is('alltag') },
    { key: 'zn', type: 'number', label: L('Zahnaufnahmen', 'Dental X-rays'), min: 0, max: 10, step: 1, default: 1, visibleIf: is('alltag') },
    { key: 'xr', type: 'number', label: L('Röntgenaufnahmen Brustkorb', 'Chest X-rays'), min: 0, max: 5, step: 1, default: 0, visibleIf: is('alltag') },
    { key: 'ct', type: 'choice', label: L('Computertomografie', 'CT scan'), options: [option('none', 'keine', 'none'), option('head', 'Kopf', 'head'), option('chest', 'Brustkorb', 'chest'), option('abdomen', 'Bauch', 'abdomen')], default: 'none', visibleIf: is('alltag') },
    { key: 'vg', type: 'boolean', label: L('Gleiche Dosis vergleichen', 'Compare the same dose'), default: false, visibleIf: is('alltag') },
    { key: 'ed', type: 'choice', label: L('Ganzkörperdosis', 'Whole-body dose'), options: DOSE_STEPS.map((d) => option(String(d), d >= 1000 ? `${d / 1000} Sv` : `${String(d).replace('.', ',')} mSv`, d >= 1000 ? `${d / 1000} Sv` : `${d} mSv`)), default: '100', visibleIf: is('wirkung') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: MAX_TASK, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'again', label: L('Neu messen', 'Measure again'), primary: true, visibleIf: is('abstand') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('regeln')(v)
      ? L('Ändere eine Regel nach der anderen und vergleiche die Faktoren in der Tabelle.', 'Change one rule at a time and compare the factors in the table.')
      : is('abstand')(v)
        ? L('Sage die Zählrate bei doppeltem Abstand voraus, dann lies sie ab.', 'Predict the count rate at twice the distance, then read it.')
        : is('abschirmung')(v)
          ? L('Wähle Strahlung, Material und Dicke. Was kommt noch durch?', 'Choose radiation, material and thickness. What still gets through?')
          : is('dosis')(v)
            ? L('Wähle Strahlungsart und Gewebe und folge der Rechnung von oben nach unten.', 'Choose radiation type and tissue and follow the calculation from top to bottom.')
            : is('alltag')(v)
              ? L('Stelle dein eigenes Jahr zusammen.', 'Put together your own year.')
              : is('wirkung')(v)
                ? L('Wähle eine Dosis und vergleiche die beiden Arten von Wirkung.', 'Choose a dose and compare the two kinds of effect.')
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
    const score = { right: 0, total: 0, streak: 0 };

    const ruleState = (): RuleState => ({
      topic: p.th as Topic,
      h0: Number(p.h0),
      r: Number(p.r),
      t: Number(p.t),
      layers: Number(p.n),
      activity: Number(p.fa),
      intake: Boolean(p.in),
      source: Boolean(p.qu),
      washed: Boolean(p.wa),
    });
    const distanceState = (): DistanceState => ({ c0: Number(p.c0), d: Number(p.d), seconds: Number(p.tm), seed: Number(p.sn), net: Boolean(p.nb), guess: Boolean(p.vm), hidden: veiled() });
    const shieldState = (): ShieldState => ({
      ray: p.ray as Ray,
      alpha: p.al as AlphaSource,
      air: Number(p.ad),
      paper: Boolean(p.pa),
      beta: p.be as BetaSource,
      betaMat: p.bm as BetaMaterial,
      betaD: Number(p.bd),
      gamma: p.ga as GammaSource,
      gammaMat: p.gm as GammaMaterial,
      gammaD: Number(p.gd),
      hidden: veiled(),
    });
    const doseState = (): DoseState => ({ d: Number(p.dm), mass: Number(p.ms), radiation: p.ra as Radiation, organ: p.org as Organ, hidden: veiled() });
    const dailyState = (): DailyState => ({ radon: Number(p.rn), flights: Number(p.fl), dental: Number(p.zn), chest: Number(p.xr), ct: (p.ct in CT_DOSE ? p.ct : 'none') as Ct, compare: Boolean(p.vg), hidden: veiled() });
    const effectState = (): EffectState => ({ dose: Number(p.ed), hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'regeln') return ruleMessage(tv, ruleState()).text;
      if (m === 'abstand') return distanceMessage(tv, distanceState()).text;
      if (m === 'abschirmung') return shieldMessage(tv, shieldState()).text;
      if (m === 'dosis') return doseMessage(tv, doseState()).text;
      if (m === 'alltag') return dailyMessage(tv, dailyState()).text;
      if (m === 'wirkung') return effectMessage(tv, effectState()).text;
      return scoreText(tv, score);
    }

    function result(): string | null {
      const m = mode();
      if (m === 'regeln') {
        const s = ruleState();
        if (s.topic === 'probe') {
          const r = sampleRates(s);
          return `${lang === 'de' ? 'bestrahlt' : 'irradiated'} ${fmt.num(r.irradiated, 1)} /s, ${lang === 'de' ? 'verunreinigt' : 'contaminated'} ${fmt.num(r.contaminated, 1)} /s`;
        }
        if (s.intake) return null;
        const f = factors(s);
        return `${rateText(tv, f.rate)} · ${fmt.num(s.t, 2)} h ≈ ${doseText(tv, f.dose)}`;
      }
      if (m === 'abstand') {
        const s = distanceState();
        const c = current(s);
        return `r = ${fmt.num(s.d, 0)} cm: ${c.counts} / ${fmt.num(s.seconds, 0)} s = ${fmt.num(shownRate(s, c), 2)} 1/s`;
      }
      if (m === 'abschirmung') {
        const s = shieldState();
        return `${lang === 'de' ? 'Durchlass' : 'Transmission'} ≈ ${nice(tv, transmissionOf(s) * 100)} %`;
      }
      if (m === 'dosis') {
        const c = chain(doseState());
        return `H = ${nice(tv, c.equivalent)} mSv, E = ${nice(tv, c.effective)} mSv`;
      }
      if (m === 'alltag') {
        const s = dailyState();
        if (s.compare) return '1 mSv = 1 mSv';
        const b = balance(s);
        return `${fmt.fixed(b.total, 2)} mSv (${lang === 'de' ? 'Grenzwert zusätzlich' : 'additional limit'}: ${LIMITS.public} mSv)`;
      }
      if (m === 'wirkung') {
        const s = effectState();
        return `${msvText(tv, s.dose)}: ${EFFECT_NAMES[deterministicEffect(s.dose)][lang === 'de' ? 0 : 1]}; ${caseText(tv, s.dose)}`;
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
      if (kind === 'th') ctx.set({ th: a as Topic });
      else if (kind === 'src') ctx.set({ qu: a === '1' });
      else if (kind === 'wash') ctx.set({ wa: !p.wa });
      else if (kind === 'net') ctx.set({ nb: a === '1' });
      else if (kind === 'vm') ctx.set({ vm: a === '1' });
      else if (kind === 'ray') ctx.set({ ray: a as Ray });
      else if (kind === 'pa') ctx.set({ pa: a === '1' });
      else if (kind === 'bm') ctx.set({ bm: a as (typeof p)['bm'] });
      else if (kind === 'gm') ctx.set({ gm: a as GammaMaterial });
      else if (kind === 'ra') ctx.set({ ra: a as Radiation });
      else if (kind === 'vg') ctx.set({ vg: a === '1' });
      else if (kind === 'ed') ctx.set({ ed: a as (typeof p)['ed'] });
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
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= MAX_TASK ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'again') {
          ctx.set({ sn: (Number(p.sn) % 99) + 1 });
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        if (mode() !== 'abschirmung' || veiled()) {
          ctx.clock.pause();
          return;
        }
        if (prefersReducedMotion()) return;
        phase = (phase + Math.min(dt, 0.1) * 0.35) % 1;
        ctx.requestRender();
      },
      resetTime() {
        phase = 0.35;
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
        if (m === 'regeln') drawRules(v, r, ruleState());
        else if (m === 'abstand') drawDistance(v, r, distanceState());
        else if (m === 'abschirmung') drawShield(v, r, shieldState(), phase);
        else if (m === 'dosis') drawDose(v, r, doseState());
        else if (m === 'alltag') drawDaily(v, r, dailyState());
        else if (m === 'wirkung') drawEffect(v, r, effectState());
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
