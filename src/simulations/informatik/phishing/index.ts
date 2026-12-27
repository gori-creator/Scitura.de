import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { type View } from './common';
import { ADDRESSES, GOALS, INCIDENTS, MALWARE, MESSAGES, PROVIDERS, SENDERS, SITUATIONS } from './data';
import { backupRun, clampInt, DAYS, EVENT_IDS, parseAddress, parseGoals, parseMarks, STRATEGY_IDS, txt as L, type EventId, type GoalId, type Judgement, type StrategyId } from './model';
import { fill } from '../../../sim-core/info';
import { PRESETS } from './presets';
import { addressMessage, drawAddress, POST_STEPS, WEB_STEPS, type AddressState } from './scene-address';
import { backupMessage, BACKUP_STEPS, drawBackup, drawMalware, malwareMessage, type BackupState } from './scene-backup';
import { decideMessage, drawDecide, stepsOf, type DecideState } from './scene-decide';
import { drawGoals, goalMessage, type GoalState } from './scene-goals';
import { drawMessage, messageMessage, type MessageState } from './scene-message';
import { drawMyths, mythMessage, MYTH_TRUTH, MYTHS } from './scene-myths';
import { drawQuiz, scoreText, verdictText } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task } from './tasks';
import { IMAGES } from './tiles';

type Mode = 'adressen' | 'nachricht' | 'tun' | 'ziele' | 'backup' | 'irrtum' | 'ueben';
type Values = Record<string, unknown>;

/** Ansichten mit Schritten (vor, zurück, abspielen). */
const hasSteps = (v: Values) => v.mode === 'adressen' || v.mode === 'tun' || (v.mode === 'backup' && v.bx === 'sicher');

/**
 * Phishing und Schutzziele: Adressen zerlegen, Nachrichten untersuchen,
 * richtig handeln, Schutzziele zuordnen, Schadprogramme und Backup,
 * Irrtümer, Aufgaben. Alle Beispiele sind erfunden.
 */
export default defineSimulation({
  id: 'phishing',
  animated: true,
  animatedIf: (v) => hasSteps(v),
  layout: { aspect: 1.3, aspectNarrow: 0.56, aspectPhone: 0.54 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'adressen', label: L('Adressen prüfen', 'Check addresses') },
        { value: 'nachricht', label: L('Nachricht untersuchen', 'Inspect a message') },
        { value: 'tun', label: L('Was tun?', 'What to do?') },
        { value: 'ziele', label: L('Schutzziele', 'Security goals') },
        { value: 'backup', label: L('Schadprogramme und Backup', 'Malware and backup') },
        { value: 'irrtum', label: L('Irrtümer', 'Misconceptions') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'adressen',
    },
    {
      key: 'ak',
      type: 'choice',
      label: L('Was prüfen?', 'Check what?'),
      options: [
        { value: 'web', label: L('Webadresse', 'Web address') },
        { value: 'post', label: L('E-Mail-Absender', 'Email sender') },
      ],
      default: 'web',
      visibleIf: (v) => v.mode === 'adressen',
    },
    { key: 'ad', type: 'number', label: L('Adresse Nr.', 'Address no.'), min: 1, max: ADDRESSES.length, step: 1, default: 2, visibleIf: (v) => v.mode === 'adressen' && v.ak === 'web' },
    { key: 'sn', type: 'number', label: L('Absender Nr.', 'Sender no.'), min: 1, max: SENDERS.length, step: 1, default: 1, visibleIf: (v) => v.mode === 'adressen' && v.ak === 'post' },
    { key: 'ms', type: 'number', label: L('Nachricht Nr.', 'Message no.'), min: 1, max: MESSAGES.length, step: 1, default: 1, visibleIf: (v) => v.mode === 'nachricht' },
    { key: 'mk', type: 'text', label: L('Markierte Stellen', 'Marked spots'), default: '', maxLength: 9, control: false },
    { key: 'tp', type: 'text', label: L('Zuletzt angetippt', 'Last tapped'), default: '0', maxLength: 1, control: false },
    {
      key: 'ju',
      type: 'choice',
      label: L('Dein Urteil', 'Your call'),
      options: [
        { value: 'offen', label: L('noch offen', 'open') },
        { value: 'b', label: L('Betrug', 'fraud') },
        { value: 'e', label: L('echt', 'genuine') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'nachricht',
    },
    { key: 'au', type: 'boolean', label: L('Alle Warnzeichen zeigen', 'Show all warning signs'), default: false, visibleIf: (v) => v.mode === 'nachricht' },
    { key: 'sz', type: 'number', label: L('Lage Nr.', 'Situation no.'), min: 1, max: SITUATIONS.length, step: 1, default: 1, visibleIf: (v) => v.mode === 'tun' },
    { key: 'in', type: 'number', label: L('Vorfall Nr.', 'Incident no.'), min: 1, max: INCIDENTS.length, step: 1, default: 1, visibleIf: (v) => v.mode === 'ziele' },
    { key: 'gl', type: 'text', label: L('Gewählte Ziele', 'Chosen goals'), default: '', maxLength: 4, control: false },
    { key: 'pr', type: 'text', label: L('Geprüft', 'Checked'), default: '0', maxLength: 1, control: false },
    {
      key: 'bx',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'sicher', label: L('Backup-Kalender', 'Backup calendar') },
        { value: 'schad', label: L('Schadprogramme', 'Malware') },
      ],
      default: 'sicher',
      visibleIf: (v) => v.mode === 'backup',
    },
    {
      key: 'bk',
      type: 'choice',
      label: L('Sicherung', 'Backup'),
      options: [
        { value: 'keine', label: L('keine', 'none') },
        { value: 'dauer', label: L('Festplatte immer angeschlossen', 'disk always connected') },
        { value: 'woche', label: L('Festplatte nur sonntags', 'disk on Sundays only') },
        { value: 'drei', label: L('3-2-1-Regel', '3-2-1 rule') },
      ],
      default: 'dauer',
      visibleIf: (v) => v.mode === 'backup' && v.bx === 'sicher',
    },
    {
      key: 'ev',
      type: 'choice',
      label: L('Vorfall', 'Incident'),
      options: [
        { value: 'platte', label: L('Festplatte defekt', 'disk failure') },
        { value: 'erpresser', label: L('Erpressungsprogramm', 'ransomware') },
        { value: 'diebstahl', label: L('Diebstahl', 'theft') },
        { value: 'brand', label: L('Brand', 'fire') },
      ],
      default: 'erpresser',
      visibleIf: (v) => v.mode === 'backup' && v.bx === 'sicher',
    },
    { key: 'd', type: 'number', label: L('Vorfall an Tag', 'Incident on day'), min: 2, max: DAYS, step: 1, default: 10, visibleIf: (v) => v.mode === 'backup' && v.bx === 'sicher' },
    { key: 'sk', type: 'number', label: L('Schadprogramm Nr.', 'Malware no.'), min: 1, max: MALWARE.length, step: 1, default: 1, visibleIf: (v) => v.mode === 'backup' && v.bx === 'schad' },
    { key: 'ir', type: 'number', label: L('Irrtum Nr.', 'Misconception no.'), min: 1, max: MYTHS, step: 1, default: 1, visibleIf: (v) => v.mode === 'irrtum' },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '99', maxLength: 3, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 3, placeholder: L('Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'msnext', label: L('Nächste Nachricht', 'Next message'), primary: true, visibleIf: (v) => v.mode === 'nachricht' },
    { id: 'reset', label: L('Markierungen löschen', 'Clear marks'), visibleIf: (v) => v.mode === 'nachricht' },
    { id: 'goals', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ziele' },
    { id: 'innext', label: L('Nächster Vorfall', 'Next incident'), visibleIf: (v) => v.mode === 'ziele' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'adressen'
      ? L('Mit „Nächster Schritt“ zerlegen oder abspielen. Nummern wählen ein anderes Beispiel.', 'Split step by step with “Next step” or press play. Numbers pick another example.')
      : v.mode === 'nachricht'
        ? L('Verdächtige Stellen antippen, dann entscheiden: Betrug oder echt?', 'Tap suspicious spots, then decide: fraud or genuine?')
        : v.mode === 'tun'
          ? L('Eine Lage wählen und den Weg Schritt für Schritt gehen.', 'Pick a situation and walk the path step by step.')
          : v.mode === 'ziele'
            ? L('Betroffene Ziele antippen, dann „Prüfen“.', 'Tap the goals that are hit, then “Check”.')
            : v.mode === 'backup'
              ? L('Sicherung und Vorfall wählen, dann Schritt für Schritt: was bleibt?', 'Choose backup and incident, then step through: what remains?')
              : v.mode === 'irrtum'
                ? L('Behauptung antippen und das Gegenbeispiel prüfen.', 'Tap a claim and check the counterexample.')
                : L('Aufgabe lesen, antworten, dann „Prüfen“.', 'Read the task, answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 560);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const t: View['t'] = (text, vars) => fill(text[ctx.lang], vars);
    const tv = { t };

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT: number | null = null;
    let task: Task = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    const message = () => clampInt(p.ms, 1, MESSAGES.length, 1);

    function length(): number {
      if (mode() === 'adressen') return p.ak === 'post' ? POST_STEPS : WEB_STEPS;
      if (mode() === 'tun') return stepsOf(clampInt(p.sz, 1, SITUATIONS.length, 1));
      return BACKUP_STEPS;
    }
    /** `st` darf größer sein als die Ansicht lang ist: dann gilt der letzte Schritt. */
    const step = (): number => Math.max(1, Math.min(length(), clampInt(p.st, 1, 999, 999)));

    const addressState = (): AddressState => {
      const ak = p.ak === 'post' ? 'post' : 'web';
      return { ak, index: ak === 'post' ? clampInt(p.sn, 1, SENDERS.length, 1) : clampInt(p.ad, 1, ADDRESSES.length, 1), step: step(), hidden: veiled() };
    };
    const messageState = (): MessageState => {
      const m = MESSAGES[message() - 1]!;
      const last = clampInt(p.tp, 0, 9, 0);
      const ju = String(p.ju);
      return { index: message(), marks: parseMarks(String(p.mk), m.parts.length), last: last <= m.parts.length ? last : 0, judgement: (ju === 'b' || ju === 'e' ? ju : '') as Judgement, reveal: !!p.au, hidden: veiled() };
    };
    const decideState = (): DecideState => ({ index: clampInt(p.sz, 1, SITUATIONS.length, 1), step: step() });
    const goalState = (): GoalState => ({ index: clampInt(p.in, 1, INCIDENTS.length, 1), chosen: parseGoals(String(p.gl)), checked: p.pr === '1', hidden: veiled() });
    const backupState = (): BackupState => ({
      strategy: STRATEGY_IDS.includes(p.bk as StrategyId) ? (p.bk as StrategyId) : 'dauer',
      event: EVENT_IDS.includes(p.ev as EventId) ? (p.ev as EventId) : 'erpresser',
      day: clampInt(p.d, 2, DAYS, 10),
      step: step(),
      hidden: veiled(),
    });
    const malware = () => clampInt(p.sk, 1, MALWARE.length, 1);
    const myth = () => clampInt(p.ir, 1, MYTHS, 1);

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function status(): string {
      const m = mode();
      if (m === 'ueben') return qVerdict ? `${verdictText(tv, qVerdict)} ${scoreText(tv, score)}` : scoreText(tv, score);
      if (m === 'adressen') return addressMessage(tv, addressState());
      if (m === 'nachricht') return messageMessage(tv, messageState());
      if (m === 'tun') return decideMessage(tv, decideState());
      if (m === 'ziele') return goalMessage(tv, goalState());
      if (m === 'backup') return p.bx === 'schad' ? malwareMessage(tv, malware()) : backupMessage(tv, backupState());
      return veiled() ? t(L('Die Auflösung ist verdeckt.', 'The explanation is hidden.')) : mythMessage(tv, myth());
    }

    /** Ergebnis unter der Bühne (im Aufgabenmodus verdeckt). */
    function result(): string | null {
      const m = mode();
      if (m === 'adressen') {
        const s = addressState();
        if (s.step < length() && !veiled()) return null;
        if (s.ak === 'post') {
          const c = SENDERS[s.index - 1]!;
          return c.address.split('@')[1]!;
        }
        const c = ADDRESSES[s.index - 1]!;
        const domain = parseAddress(c.url).domain;
        return `${domain} (${t(domain === PROVIDERS[c.provider].domain ? L('passt', 'matches') : L('fremd', 'does not match'))})`;
      }
      if (m === 'nachricht') {
        const msg = MESSAGES[message() - 1]!;
        return messageState().judgement || p.au || veiled() ? t(msg.fraud ? L('Betrug', 'fraud') : L('echt', 'genuine')) : null;
      }
      if (m === 'ziele') return p.pr === '1' || veiled() ? INCIDENTS[goalState().index - 1]!.yes.map((g: GoalId) => t(GOALS[g].name)).join(', ') : null;
      if (m === 'backup' && p.bx === 'sicher') {
        const s = backupState();
        if (s.step < BACKUP_STEPS && !veiled()) return null;
        const run = backupRun(s.strategy, s.event, s.day);
        return t(L('{k} von {n} {n|Datei|Dateien}', '{k} of {n} {n|file|files}'), { k: run.kept.length, n: run.before.length });
      }
      if (m === 'irrtum') return t(MYTH_TRUTH[myth() - 1]!);
      return null;
    }

    function updateReadouts(): void {
      ctx.readout('info', status());
      ctx.readout('res', result());
    }
    function refresh(): void {
      const m = mode();
      const k = { adressen: p.ak === 'post' ? 'canvasSender' : 'canvasAddress', nachricht: 'canvasMessage', tun: 'canvasDecide', ziele: 'canvasGoals', backup: p.bx === 'schad' ? 'canvasMalware' : 'canvasBackup', irrtum: 'canvasMyths', ueben: 'canvasQuiz' }[m];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
      updateReadouts();
      ctx.requestRender();
    }

    function goTo(k: number): void {
      const next = Math.max(1, Math.min(length(), k));
      if (next !== step() || Number(p.st) !== next) ctx.set({ st: String(next) });
      ctx.announce(status());
    }
    const clearMessage = { mk: '', tp: '0', ju: 'offen', au: false } as const;

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id.startsWith('ad')) ctx.set({ ad: Number(id.slice(2)), st: '99' });
      else if (id.startsWith('sn')) ctx.set({ sn: Number(id.slice(2)), st: '1' });
      else if (id === 'show') ctx.set({ st: '3' });
      else if (id.startsWith('ms')) ctx.set({ ms: Number(id.slice(2)), ...clearMessage });
      else if (id.startsWith('pt')) {
        const n = Number(id.slice(2));
        const s = messageState();
        // Erneutes Antippen der zuletzt gewählten Stelle nimmt die Markierung zurück
        const marks = s.marks.includes(n) && s.last === n ? s.marks.filter((x) => x !== n) : s.marks.includes(n) ? s.marks : [...s.marks, n];
        ctx.set({ mk: marks.sort((a, b) => a - b).join(''), tp: String(marks.includes(n) ? n : 0) });
      } else if (id.startsWith('ju')) ctx.set({ ju: id.slice(2) as 'b' | 'e' });
      else if (id.startsWith('sz')) ctx.set({ sz: Number(id.slice(2)), st: '1' });
      else if (id.startsWith('st')) ctx.set({ st: id.slice(2) });
      else if (id.startsWith('in')) ctx.set({ in: Number(id.slice(2)), gl: '', pr: '0' });
      else if (id.startsWith('gl')) {
        const g = id.slice(2) as GoalId;
        const chosen = parseGoals(String(p.gl));
        ctx.set({ gl: (chosen.includes(g) ? chosen.filter((x) => x !== g) : parseGoals(chosen.join('') + g)).join(''), pr: '0' });
      } else if (id.startsWith('bk')) ctx.set({ bk: id.slice(2) as StrategyId });
      else if (id.startsWith('ev')) ctx.set({ ev: id.slice(2) as EventId });
      else if (id.startsWith('dy')) ctx.set({ d: Math.max(2, Number(id.slice(2))) });
      else if (id.startsWith('sk')) ctx.set({ sk: Number(id.slice(2)) });
      else if (id.startsWith('ir')) ctx.set({ ir: Number(id.slice(2)) });
      ctx.announce(status());
      refresh();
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
      ctx.announce(verdictText(tv, res));
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        // Regler geändert: zugehörige Markierungen zurücksetzen
        if (source === 'input') {
          if (changed.has('ms') && !changed.has('mk')) ctx.set({ ...clearMessage });
          if (changed.has('in') && !changed.has('gl')) ctx.set({ gl: '', pr: '0' });
          if (any('mode', 'ak', 'ad', 'sn', 'sz', 'bk', 'ev', 'd', 'bx') && !changed.has('st')) ctx.set({ st: '99' });
        }
        if (fresh || any('mode', 'ak', 'bx', 'sz', 'ad', 'sn')) {
          ctx.clock.pause();
          clockT = null;
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'last') {
          ctx.clock.pause();
          clockT = null;
          // Vom Ende aus beginnt „Nächster Schritt“ wieder vorn
          goTo(id === 'first' ? 1 : id === 'last' ? length() : id === 'prev' ? step() - 1 : step() >= length() ? 1 : step() + 1);
        } else if (id === 'msnext') ctx.set({ ms: (message() % MESSAGES.length) + 1, ...clearMessage });
        else if (id === 'reset') ctx.set({ ...clearMessage });
        else if (id === 'goals') ctx.set({ pr: '1' });
        else if (id === 'innext') ctx.set({ in: (goalState().index % INCIDENTS.length) + 1, gl: '', pr: '0' });
        else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
        ctx.announce(status());
      },
      tick(dt) {
        if (!hasSteps(p)) {
          ctx.clock.pause();
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (step() >= length()) goTo(1);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT >= 2.2) {
          if (step() >= length()) {
            clockT = null;
            ctx.clock.pause();
          } else {
            clockT = 0;
            goTo(step() + 1);
          }
        }
        refresh();
      },
      resetTime() {
        clockT = null;
        if (hasSteps(p)) goTo(1);
        refresh();
      },
      hiddenChange(hidden) {
        // Aufgedeckt: die Auflösung zeigen, sonst fehlt das Ergebnis noch
        if (!hidden && mode() === 'nachricht') ctx.set({ au: true });
        if (!hidden && mode() === 'ziele') ctx.set({ pr: '1' });
        if (!hidden && hasSteps(p)) ctx.set({ st: String(length()) });
        refresh();
      },
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt: ctx.fmt,
          t,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'ueben') drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        else if (m === 'adressen') drawAddress(v, r, addressState());
        else if (m === 'nachricht') drawMessage(v, r, messageState());
        else if (m === 'tun') drawDecide(v, r, decideState());
        else if (m === 'ziele') drawGoals(v, r, goalState());
        else if (m === 'backup') {
          if (p.bx === 'schad') drawMalware(v, r, malware());
          else drawBackup(v, r, backupState());
        } else drawMyths(v, r, myth(), veiled());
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
