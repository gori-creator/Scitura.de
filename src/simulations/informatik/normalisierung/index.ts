import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { insertRows, formTables, lostFacts, toggleRow, updateTargets, type Form, type Op } from './anomaly';
import type { Lang, View } from './common';
import { EXAMPLES, tablesAt } from './data';
import { allPicked, rightPick, writePicks, type Pick } from './depend';
import { PRESETS } from './presets';
import type { Grid } from './rel';
import { anomalyMessage, anomalyView, drawAnomaly, updated } from './scene-anomaly';
import { dependMessage, dependView, drawDepend, nextCol, sourceText } from './scene-depend';
import { drawJoin, isReal, joinMessage, joinSteps, joinView, type Cut } from './scene-join';
import { drawQuiz } from './scene-quiz';
import { drawSplit, LEVELS, splitMessage, splitView } from './scene-split';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';
import { say } from './words';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['anomalien', 'abhaengig', 'zerlegen', 'verbund', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

/** Zeit zwischen zwei Schritten beim Abspielen (Sekunden). */
const PACE = 1.8;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const stepped = is('zerlegen', 'verbund');
const whole = (raw: unknown, fallback: number): number => (/^\d+$/.test(String(raw)) ? Number(raw) : fallback);
/** Kurzform einer Tabelle: Name(Spalten), Fremdschlüssel mit ↑. */
const short = (t: Grid, lang: Lang): string => `${say(t.name, lang)}(${t.cols.map((c) => (c.ref ? '↑' : '') + say(c.name, lang)).join(', ')})`;
/**
 * Normalisierung: Anomalien an einer großen Tabelle erleben, Abhängigkeiten
 * bestimmen, bis zur 3. Normalform zerlegen und mit dem Verbund prüfen.
 */
export default defineSimulation({
  id: 'normalisierung',
  animated: true,
  animatedIf: stepped,
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'anomalien', label: L('Anomalien', 'Anomalies') },
        { value: 'abhaengig', label: L('Abhängigkeiten', 'Dependencies') },
        { value: 'zerlegen', label: L('Zerlegen', 'Decompose') },
        { value: 'verbund', label: L('Verbund', 'Join') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'anomalien',
    },
    { key: 'e', type: 'choice', label: L('Beispiel', 'Example'), options: EXAMPLES.map((x) => ({ value: x.key, label: x.title })), default: 'kurse', visibleIf: (v) => !is('ueben')(v) },
    // Anomalien: Auftrag, Form, angetippte Zeilen, ausgeführt
    {
      key: 'op',
      type: 'choice',
      label: L('Auftrag', 'Job'),
      options: [
        { value: 'aendern', label: L('Ändern', 'Change') },
        { value: 'einfuegen', label: L('Einfügen', 'Insert') },
        { value: 'loeschen', label: L('Löschen', 'Delete') },
      ],
      default: 'aendern',
      visibleIf: is('anomalien'),
    },
    {
      key: 'fm',
      type: 'choice',
      label: L('Tabellen', 'Tables'),
      options: [
        { value: 'eine', label: L('Eine Tabelle', 'One table') },
        { value: 'zerlegt', label: L('Zerlegt', 'Decomposed') },
      ],
      default: 'eine',
      visibleIf: is('anomalien'),
    },
    { key: 'ur', type: 'text', label: L('Zeilen', 'Rows'), default: '', maxLength: 12, control: false },
    { key: 'dn', type: 'text', label: L('Ausgeführt', 'Carried out'), default: '', maxLength: 1, control: false },
    // Abhängigkeiten: Antwort je Spalte, aktuelle Spalte
    { key: 'fa', type: 'text', label: L('Antworten', 'Answers'), default: '', maxLength: 5, control: false },
    { key: 'fi', type: 'text', label: L('Spalte', 'Column'), default: '0', maxLength: 1, control: false },
    // Zerlegen: Schritt
    { key: 'zs', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 1, control: false },
    // Verbund: Zerlegung, Schritt
    {
      key: 'vc',
      type: 'choice',
      label: L('Zerlegung', 'Decomposition'),
      options: [
        { value: 'gut', label: L('Richtig', 'Good') },
        { value: 'schlecht', label: L('Schlecht', 'Bad') },
      ],
      default: 'gut',
      visibleIf: is('verbund'),
    },
    { key: 'vs', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 1, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'run', label: L('Ausführen', 'Carry out'), primary: true, visibleIf: (v) => is('anomalien')(v) && v.op !== 'aendern' },
    { id: 'prev', label: L('Vorige Spalte', 'Previous column'), visibleIf: is('abhaengig') },
    { id: 'next', label: L('Nächste Spalte', 'Next column'), primary: true, visibleIf: is('abhaengig') },
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: stepped },
    { id: 'step', label: L('Nächster Schritt', 'Next step'), visibleIf: stepped },
    { id: 'end', label: L('Bis zum Ende', 'To the end'), visibleIf: stepped },
    { id: 'again', label: L('Von vorn', 'Start again'), visibleIf: (v) => !is('ueben')(v) },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      anomalien: L('Auftrag wählen und ausführen. Danach denselben Auftrag mit zerlegten Tabellen versuchen.', 'Choose a job and carry it out. Then try the same job with decomposed tables.'),
      abhaengig: L('Regeln lesen und für die markierte Spalte antippen, wovon sie direkt abhängt.', 'Read the rules and tap what the marked column depends on directly.'),
      zerlegen: L('„Nächster Schritt“ führt von der Liste bis zur 3. Normalform.', '“Next step” leads from the list to third normal form.'),
      verbund: L('„Nächster Schritt“ setzt Zeile für Zeile zusammen. Vergleiche richtig und schlecht zerlegt.', '“Next step” joins row by row. Compare good and bad decomposition.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.anomalien;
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
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let time = 0;
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    /** Verdeckt „Weiter“, „Ende“ oder Abspielen versucht: Die Meldung erklärt, warum nichts passiert. */
    let blocked = false;
    /** Zustand, der verdeckt gezeigt wurde: Nach dem Aufdecken bleibt sein Ergebnis stehen, auch vor dem letzten Schritt. */
    let asked = '';
    /** Begründung zum zuletzt richtig bestimmten Spalte. */
    let praise = '';
    const topic = () => [p.mode, p.e, p.op, p.fm, p.vc].join();
    const job = () => ({ ...anomalyView(String(p.e), p.op as Op, p.fm as Form, String(p.ur), p.dn === '1'), hidden: veiled() });
    const deps = () => ({ ...dependView(String(p.e), String(p.fa), whole(p.fi, 0)), hidden: veiled() });
    const split = () => ({ ...splitView(String(p.e), whole(p.zs, 0)), hidden: veiled(), blocked });
    const join = () => ({ ...joinView(String(p.e), p.vc as Cut, whole(p.vs, 0)), hidden: veiled(), blocked });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'anomalien':
          return anomalyMessage(tv, job()).text;
        case 'abhaengig':
          return dependMessage(tv, deps()).text;
        case 'zerlegen':
          return splitMessage(tv, split()).text;
        case 'verbund':
          return joinMessage(tv, join()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    /** Antwort zur aktuellen Spalte; war sie richtig, geht es mit der nächsten offenen weiter. */
    function choose(k: Pick): void {
      const s = deps();
      const picks = s.picks.map((x, i) => (i === s.at ? k : x));
      const now = { ...s, picks };
      const right = k === rightPick(s.e, s.cols[s.at]!);
      if (right && !s.hidden) praise = dependMessage(tv, now).text;
      const open = picks.findIndex((x) => !x);
      ctx.set({ fa: writePicks(picks), fi: String(s.hidden ? (open < 0 ? s.at : open) : right ? nextCol(now, s.at) : s.at) });
    }
    function tap(id: string): void {
      const m = mode();
      halt();
      blocked = false;
      praise = '';
      const rest = id.slice(2);
      if (id.startsWith('p-')) choose(rest as Pick);
      else if (id.startsWith('k-')) ctx.set({ fi: rest });
      else if (id.startsWith('z-')) ctx.set({ ur: toggleRow(job().rows, Number(rest)) });
      else ctx.set({ qa: id.slice(3) });
      if (m !== 'ueben') ctx.announce(praise || message());
      refresh();
    }
    /** Tippfläche an dieser Stelle; bei überlappenden zählt die nächste Mitte. */
    function hitAt(px: number, py: number): string | null {
      const inside = hits.filter(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);
      const dist = ({ r }: { r: Rect }) => Math.hypot(px - r.x - r.w / 2, py - r.y - r.h / 2);
      return inside.sort((a, b) => dist(a) - dist(b))[0]?.id ?? null;
    }
    new TapTarget(surface, { hit: hitAt, onTap: tap });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa), lang);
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
      if (veiled()) asked = topic();
      const veil = asked === topic();
      switch (mode()) {
        case 'anomalien': {
          const s = job();
          const of = (k: number) => say(formTables(s.e, s.form)[k]!.name, lang);
          if (s.op === 'aendern') return veil || updated(s) ? tr('resOne', { k: updateTargets(s.e, s.form).rows.length }) : null;
          if (!veil && !s.done) return null;
          if (s.op === 'einfuegen') {
            if (s.form === 'zerlegt')
              return tr('resInsertOk', {
                t: insertRows(s.e, s.form)
                  .map((q) => of(q.table))
                  .join(', '),
              });
            return tr('resInsertNo', {
              c: s.e.pk
                .filter((k) => !(k in s.e.insert.values))
                .map((k) => say(k, lang))
                .join(', '),
            });
          }
          const lost = lostFacts(s.e, s.form).map((f) => say(f.was, lang));
          return lost.length ? tr('resLost', { l: lost.join(', ') }) : tr('resNone');
        }
        case 'abhaengig': {
          const s = deps();
          return veil || allPicked(s.e, s.picks) ? s.cols.map((c) => `${sourceText(tv, s.e, c, rightPick(s.e, c))} → ${say(c, lang)}`).join(' · ') : null;
        }
        case 'zerlegen': {
          const s = split();
          return veil || s.step === LEVELS
            ? tablesAt(s.e, LEVELS)
                .map((x) => short(x, lang))
                .join(' · ')
            : null;
        }
        case 'verbund': {
          const s = join();
          if (!veil && s.step < s.steps) return null;
          const rows = joinSteps(s, s.steps).flat();
          return tr('resJoin', { n: rows.length, k: rows.filter((q) => !isReal(s.e, q.row)).length });
        }
        default:
          return null;
      }
    }
    const cap = (m: Mode) => m[0]!.toUpperCase() + m.slice(1);
    /** Unterstriche in Namen wie „ist_leer“ sollen im Ergebnisfeld nicht als Tiefstellung erscheinen. */
    const plain = (t: string | null) => t && t.replace(/_/g, '\\_');
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', plain(message()));
      // Die Idee würde bei verdeckten Aufgaben oft schon die Antwort verraten
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(`i${cap(m)}`));
      ctx.readout('res', plain(result()));
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      time = 0;
    }
    /** Schritte der aktuellen Ansicht: Schlüssel, Stand und Ende. */
    function steps(): { key: 'zs' | 'vs'; at: number; end: number } {
      if (mode() === 'zerlegen') return { key: 'zs', at: split().step, end: LEVELS };
      const s = join();
      return { key: 'vs', at: s.step, end: s.steps };
    }
    function goTo(step: number): void {
      const s = steps();
      ctx.set({ [s.key]: String(Math.min(Math.max(0, step), s.end)) });
    }
    /** Einen Schritt weiter; `false` am Ende. */
    function forward(): boolean {
      const s = steps();
      if (veiled()) {
        blocked = true;
        return false;
      }
      if (s.at >= s.end) return false;
      goTo(s.at + 1);
      return true;
    }
    const start = (m: Mode) => {
      if (m === 'anomalien') ctx.set({ ur: '', dn: '' });
      else if (m === 'abhaengig') ctx.set({ fa: '', fi: '0' });
      else if (m !== 'ueben') ctx.set({ [m === 'zerlegen' ? 'zs' : 'vs']: '0' });
    };
    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        blocked = false;
        if (source === 'input') {
          if (changed.has('e') && !any('fa', 'zs', 'vs', 'ur')) ctx.set({ ur: '', dn: '', fa: '', fi: '0', zs: '0', vs: '0' });
          else if (any('op', 'fm') && !any('ur', 'dn')) ctx.set({ ur: '', dn: '' });
          else if (changed.has('vc') && !changed.has('vs')) ctx.set({ vs: '0' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || any('mode', 'e', 'vc')) halt();
        if (first || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        const m = mode();
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else {
          halt();
          blocked = false;
          praise = '';
          const s = deps();
          const n = s.cols.length;
          if (id === 'step') forward();
          else if (id === 'back') goTo(steps().at - 1);
          else if (id === 'end' && veiled()) blocked = true;
          else if (id === 'end') goTo(steps().end);
          else if (id === 'again') start(m);
          else if (id === 'run') ctx.set({ dn: '1' });
          else if (id === 'prev') ctx.set({ fi: String((s.at + n - 1) % n) });
          else if (id === 'next') ctx.set({ fi: String((s.at + 1) % n) });
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        if (!stepped(p)) {
          ctx.clock.pause();
          return;
        }
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (veiled()) {
          halt();
          blocked = true;
          ctx.announce(message());
          refresh();
          return;
        }
        time += Math.min(dt, 0.2);
        if (time < PACE) return;
        time -= PACE;
        if (!forward()) {
          halt();
          ctx.announce(message());
        }
        refresh();
      },
      resetTime() {
        blocked = false;
        time = 0;
        start(mode());
        refresh();
      },
      hiddenChange() {
        blocked = false;
        refresh();
      },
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
        if (m === 'anomalien') drawAnomaly(v, r, job());
        else if (m === 'abhaengig') drawDepend(v, r, deps(), praise);
        else if (m === 'zerlegen') drawSplit(v, r, split());
        else if (m === 'verbund') drawJoin(v, r, join());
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
