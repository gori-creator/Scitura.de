import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { DEVICE_IDS, DEVICES, FIRST_YEAR, LAST_YEAR, MIX_MAX, MIX_NOW, NET_IDS, NETS, RATES, SERVICES, type DeviceId, type NetId } from './data';
import { decodeYear, deviceView, encodeYear, hourOf, isDevice, ITEM_IDS, SPAN, stepEntry, type EntryField, type ItemId, type Source } from './model';
import { gText, kgText } from './parts';
import { PRESETS } from './presets';
import { deviceMessage, drawDevice } from './scene-device';
import { drawHour, hourMessage } from './scene-hour';
import { drawMix, mixMessage, mixView, yearAt } from './scene-mix';
import { drawQuiz } from './scene-quiz';
import { drawYear, yearMessage, yearView } from './scene-year';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['stunde', 'geraet', 'strom', 'jahr', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, def: number, visibleIf: (v: Values) => boolean, more: { step?: number; unit?: string; help?: { de: string; en: string } } = {}) => ({
  key,
  type: 'number' as const,
  label,
  min,
  max,
  step: 1,
  default: def,
  visibleIf,
  ...more,
});
/** Geräte, auf denen man streamen kann. */
const SCREENS = ['tv', 'dt', 'lt', 'tb', 'hy', 'ko'] as const;
const deviceOptions = (ids: readonly DeviceId[]) => ids.map((id) => ({ value: id, label: DEVICES[id].name }));
const known = <T extends string>(list: readonly T[], x: unknown): T => list.find((k) => k === x) ?? list[0]!;
const after = <T>(list: readonly T[], x: T, step = 1): T => list[(list.indexOf(x) + step + list.length) % list.length]!;

/**
 * Energie und CO₂ digitaler Systeme: Emissionen abschätzen, mit sichtbaren
 * Annahmen und Werten aus veröffentlichten Quellen (siehe `data.ts`).
 */
export default defineSimulation({
  id: 'digitaler-fussabdruck',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.46 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'stunde', label: L('Eine Stunde Streaming', 'One hour of streaming') },
        { value: 'geraet', label: L('Herstellung und Nutzung', 'Production and use') },
        { value: 'strom', label: L('Strommix', 'Electricity mix') },
        { value: 'jahr', label: L('Mein digitales Jahr', 'My digital year') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'stunde',
    },
    // Eine Stunde Streaming
    { key: 'hd', type: 'choice', label: L('Gerät', 'Device'), options: deviceOptions(SCREENS), default: 'tv', display: 'menu', visibleIf: is('stunde') },
    { key: 'hn', type: 'choice', label: L('Netz', 'Network'), options: NET_IDS.map((id) => ({ value: id, label: NETS[id].name })), default: 'vdsl', visibleIf: is('stunde') },
    {
      key: 'hq',
      type: 'choice',
      label: L('Datenmenge in GB je Stunde', 'Data in GB per hour'),
      options: RATES.map((x) => ({ value: String(x), label: L(String(x).replace('.', ','), String(x)) })),
      default: '2',
      help: L('0,3 niedrige, 0,7 mittlere Qualität, 2 HD, 3 hohe Qualität, 7 Ultra-HD.', '0.3 low, 0.7 medium quality, 2 HD, 3 high quality, 7 Ultra HD.'),
      visibleIf: is('stunde'),
    },
    {
      key: 'hs',
      type: 'choice',
      label: L('Quelle für Netz und Rechenzentrum', 'Source for network and data centre'),
      options: [
        { value: 'uba', label: L('Umweltbundesamt', 'German Environment Agency') },
        { value: 'oeko', label: L('Öko-Institut', 'Öko-Institut') },
      ],
      default: 'uba',
      help: L('Beide Quellen sind von 2020 und rechnen verschieden.', 'Both sources are from 2020 and calculate differently.'),
      visibleIf: is('stunde'),
    },
    { key: 'hp', type: 'boolean', label: L('Herstellung des Geräts mitzählen', 'Include producing the device'), default: false, visibleIf: is('stunde') },
    // Herstellung und Nutzung
    { key: 'gd', type: 'choice', label: L('Gerät', 'Device'), options: deviceOptions(DEVICE_IDS), default: 'hy', display: 'menu', visibleIf: is('geraet') },
    num('gh', L('Stunden am Tag', 'Hours a day'), 0, 24, 2, (v) => v.mode === 'geraet' && !DEVICES[known(DEVICE_IDS, v.gd)].fixed, { step: 0.5 }),
    num('gy', L('Rot: neu alle … Jahre', 'Red: new every … years'), 1, SPAN, 2.5, is('geraet'), { step: 0.5 }),
    num('gz', L('Blau: neu alle … Jahre', 'Blue: new every … years'), 1, SPAN, 5, is('geraet'), { step: 0.5 }),
    // Strommix
    num('my', L('Jahr', 'Year'), FIRST_YEAR, LAST_YEAR, LAST_YEAR, is('strom')),
    // Mein digitales Jahr
    { key: 'jd', type: 'text', label: L('Geräte und Dienste', 'Devices and services'), default: '', maxLength: 400, control: false },
    { key: 'jw', type: 'choice', label: L('Eintrag', 'Entry'), options: ITEM_IDS.map((id) => ({ value: id, label: (isDevice(id) ? DEVICES[id] : SERVICES[id]).name })), default: 'tv', display: 'menu', visibleIf: is('jahr') },
    // gemeinsam
    num('mx', L('Strommix', 'Electricity mix'), 0, MIX_MAX, MIX_NOW, is('stunde', 'geraet', 'jahr'), {
      unit: 'g/kWh',
      help: L('344 g: Schätzung für 2025. 468 g: Wert der Studie von 2020.', '344 g: estimate for 2025. 468 g: value of the 2020 study.'),
    }),
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, 999, 1, is('ueben')),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'average', label: L('Durchschnitt laden', 'Load the average'), visibleIf: is('jahr') },
    { id: 'clear', label: L('Alles auf 0', 'Set all to 0'), visibleIf: is('jahr') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      stunde: L('Wechsle Gerät, Netz und Quelle. Wo liegt der größte Anteil?', 'Change device, network and source. Where is the largest share?'),
      geraet: L('Ändere, nach wie vielen Jahren ein neues Gerät kommt. Jede Stufe ist ein Kauf.', 'Change after how many years a new device comes. Every step is a purchase.'),
      strom: L('Tippe im Diagramm auf ein Jahr oder benutze den Regler.', 'Tap a year in the chart or use the slider.'),
      jahr: L('Wähle einen Eintrag und ändere Anzahl, Stunden und Jahre mit − und +.', 'Choose an entry and change number, hours and years with − and +.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.stunde;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Idee', 'Idea') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => known(MODES, p.mode);
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const mix = () => Number(p.mx);
    const hour = () => ({ ...hourOf(known(SCREENS, p.hd), known(NET_IDS, p.hn) as NetId, Number(p.hq), known(['uba', 'oeko'] as const, p.hs) as Source, Boolean(p.hp), mix()), withMade: Boolean(p.hp), mix: mix(), hidden: veiled() });
    const device = () => ({ ...deviceView(known(DEVICE_IDS, p.gd), Number(p.gh), Number(p.gy), Number(p.gz), mix()), mix: mix(), hidden: veiled() });
    const power = () => ({ ...mixView(Number(p.my)), hidden: veiled() });
    const year = () => ({ ...yearView(decodeYear(String(p.jd)), known(ITEM_IDS, p.jw), mix()), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'stunde':
          return hourMessage(tv, hour()).text;
        case 'geraet':
          return deviceMessage(tv, device()).text;
        case 'strom':
          return mixMessage(tv, power()).text;
        case 'jahr':
          return yearMessage(tv, year()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    /** Übliche Nutzung des gewählten Geräts als Startwerte. */
    const usual = (id: DeviceId) => ({ gd: id, gh: DEVICES[id].hours, gy: DEVICES[id].years, gz: Math.min(SPAN, DEVICES[id].years * 2) });
    const stepYears = (key: 'gy' | 'gz', dir: number) => ctx.set({ [key]: Math.min(SPAN, Math.max(1, Number(p[key]) + dir * 0.5)) });
    const FIELD: Record<string, EntryField> = { jn: 'n', jh: 'hours', jy: 'years' };
    function tapYear(id: string): void {
      const { year: y, sel } = year();
      const field = FIELD[id.slice(0, 2)];
      if (id === 'prev' || id === 'next') ctx.set({ jw: after(ITEM_IDS, sel, id === 'next' ? 1 : -1) });
      else if (field) ctx.set({ jd: encodeYear({ ...y, [sel]: stepEntry(sel, y[sel], field, id.endsWith('+') ? 1 : -1) }) || 'io0' });
      else ctx.set({ jw: ITEM_IDS[Number(id.slice(1))] as ItemId });
    }
    function tap(id: string): void {
      const n = Number(id.replace(/^\D+/, ''));
      if (mode() === 'ueben') ctx.set({ qa: String(n) });
      else {
        if (mode() === 'jahr') tapYear(id);
        else if (id.startsWith('yr')) ctx.set({ my: n });
        else if (id === 'net') ctx.set({ hn: after(NET_IDS, known(NET_IDS, p.hn)) });
        else if (id === 'device') ctx.set({ hd: after(SCREENS, known(SCREENS, p.hd)) });
        else if (id === 'gd') ctx.set(usual(after(DEVICE_IDS, known(DEVICE_IDS, p.gd))));
        else if (id[0] === 'n') ctx.set({ hn: NET_IDS[n]! });
        else stepYears(id[1] === 'a' ? 'gy' : 'gz', id.endsWith('+') ? 1 : -1);
        ctx.announce(message());
      }
      refresh();
    }
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const hitAt = (px: number, py: number): string | null => {
      const h = hits.find(({ r }) => inside(r, px, py));
      return h?.id === 'year' ? `yr${yearAt(h.r, px)}` : (h?.id ?? null);
    };
    new TapTarget(surface, { hit: hitAt, onTap: tap });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const done = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid' || done) return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo'));
    }

    /* ---------------- Anzeige ---------------- */
    /** Ergebnis je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      switch (mode()) {
        case 'stunde': {
          const s = hour();
          return tr(s.total > 0 ? 'resStunde' : 'resStunde0', { g: gText(tv, s.total), n: tr(`r_${s.biggest}`) });
        }
        case 'geraet': {
          const s = device();
          return tr('resGeraet', { a: kgText(tv, s.a.total), b: kgText(tv, s.b.total), p: ctx.fmt.num(s.share, 0) });
        }
        case 'strom': {
          const s = power();
          return tr('resStrom', { g: s.mix, k: kgText(tv, s.now.total) });
        }
        case 'jahr': {
          const { sum } = year();
          return tr('resJahr', { k: kgText(tv, sum.total), m: kgText(tv, sum.made), h: kgText(tv, sum.home), n: kgText(tv, sum.net) });
        }
        default:
          return null;
      }
    }
    const cap = (m: Mode) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      // Die Idee würde bei verdeckten Aufgaben oft schon die Antwort verraten
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(`k${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    return {
      update(changed, src) {
        const first = src === 'init' || src === 'replace';
        if (src === 'input') {
          // Neues Gerät: übliche Stunden und Jahre einsetzen
          if (changed.has('gd') && !changed.has('gy')) ctx.set(usual(known(DEVICE_IDS, p.gd)));
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else {
          ctx.set({ jd: id === 'clear' ? 'io0' : '' });
          ctx.announce(message());
        }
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
          still: prefersReducedMotion(),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'stunde') drawHour(v, r, hour());
        else if (m === 'geraet') drawDevice(v, r, device());
        else if (m === 'strom') drawMix(v, r, power());
        else if (m === 'jahr') drawYear(v, r, year());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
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
