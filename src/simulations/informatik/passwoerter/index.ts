import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { View } from './common';
import { CHARSETS, EXAMPLES, LIST_SIZES, MAX_LENGTH, MAX_RX, MAX_WORDS, RATE_IDS, rateOf, readExample, readLength, readList, readScenario, readSecond, readSentence, readService, readSet, readStrategy, readWords, SERVICES, SET_IDS, type RateId, acronym, affectedCount, bigWords, durationText, login, phraseCount, possibilities, SENTENCES, sizeOf } from './model';
import { PRESETS } from './presets';
import { ACCOUNT_STEPS, accountMessage, accountsOf, drawAccounts, type AccountState } from './scene-accounts';
import { countMessage, drawCount, type CountState } from './scene-count';
import { dictLength, dictMessage, drawDict, hitOf, type DictState } from './scene-dict';
import { drawFactor, FACTOR_STEPS, factorMessage, type FactorState } from './scene-factor';
import { drawPhrase, phraseLength, phraseMessage, phraseText, type PhraseState } from './scene-phrase';
import { drawQuiz } from './scene-quiz';
import { drawTime, meanSeconds, timeMessage, type TimeState } from './scene-time';
import { STRINGS } from './strings';
import { checkTask, makeTask, type PwTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'moeglich' | 'dauer' | 'woerter' | 'saetze' | 'konten' | 'faktor' | 'ueben';
type Values = Record<string, unknown>;

/** Sekunden je Schritt beim Abspielen. */
const SPEED: Record<'woerter' | 'saetze' | 'konten' | 'faktor', number> = { woerter: 3.5, saetze: 1.8, konten: 3.5, faktor: 3.5 };
const hasSteps = (v: Values) => v.mode === 'woerter' || v.mode === 'konten' || v.mode === 'faktor' || (v.mode === 'saetze' && v.art === 'wuerfel');
const setOptions = SET_IDS.map((id) => ({ value: id, label: L(`${CHARSETS[id].name.de} (${sizeOf(id)})`, `${CHARSETS[id].name.en} (${sizeOf(id)})`) }));
const rateNames: Record<RateId, { de: string; en: string }> = {
  sperre: rateOf('sperre').name,
  seite: rateOf('seite').name,
  langsam: rateOf('langsam').name,
  schnell: rateOf('schnell').name,
  eigen: L('eigene Annahme', 'own assumption'),
};

/**
 * Sichere Passwörter: Anzahl der Möglichkeiten, Angriffsdauer, Wörterbuch,
 * Passwortsätze, Wiederverwenden, Zwei-Faktor-Anmeldung und Aufgaben. Es gibt
 * bewusst kein Eingabefeld für Passwörter.
 */
export default defineSimulation({
  id: 'passwoerter',
  animated: true,
  animatedIf: (v) => hasSteps(v),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.54 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'moeglich', label: L('Anzahl Möglichkeiten', 'Number of possibilities') },
        { value: 'dauer', label: L('Angriffsdauer', 'Time to attack') },
        { value: 'woerter', label: L('Wörterbuchangriff', 'Dictionary attack') },
        { value: 'saetze', label: L('Passwortsätze und Manager', 'Passphrases and manager') },
        { value: 'konten', label: L('Wiederverwenden', 'Reusing') },
        { value: 'faktor', label: L('Zwei-Faktor-Anmeldung', 'Two-factor login') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'moeglich',
    },
    { key: 'zs', type: 'choice', label: L('Zeichenvorrat A', 'Character set A'), options: setOptions, default: 'z', visibleIf: (v) => v.mode === 'moeglich' || v.mode === 'dauer' },
    { key: 'n', type: 'number', label: L('Länge A', 'Length A'), min: 1, max: MAX_LENGTH, step: 1, default: 4, visibleIf: (v) => v.mode === 'moeglich' || v.mode === 'dauer' },
    { key: 'zs2', type: 'choice', label: L('Zeichenvorrat B', 'Character set B'), options: setOptions, default: 'k', visibleIf: (v) => v.mode === 'moeglich' },
    { key: 'n2', type: 'number', label: L('Länge B', 'Length B'), min: 1, max: MAX_LENGTH, step: 1, default: 4, visibleIf: (v) => v.mode === 'moeglich' },
    {
      key: 'r',
      type: 'choice',
      label: L('Annahme: Versuche', 'Assumption: tries'),
      options: RATE_IDS.map((id) => ({ value: id, label: rateNames[id] })),
      default: 'schnell',
      visibleIf: (v) => v.mode === 'dauer' || v.mode === 'woerter',
    },
    { key: 'rx', type: 'number', label: L('Versuche pro Sekunde: 10 hoch', 'Tries per second: 10 to the power'), min: 0, max: MAX_RX, step: 1, default: 6, visibleIf: (v) => (v.mode === 'dauer' || v.mode === 'woerter') && v.r === 'eigen' },
    {
      key: 'bsp',
      type: 'choice',
      label: L('Beispielpasswort', 'Example password'),
      options: EXAMPLES.map((e) => ({ value: e.id, label: L(e.word, e.word) })),
      default: 'e5',
      visibleIf: (v) => v.mode === 'woerter',
    },
    {
      key: 'art',
      type: 'choice',
      label: L('Weg', 'Way'),
      options: [
        { value: 'wuerfel', label: L('Wörter würfeln', 'Throw words') },
        { value: 'merk', label: L('Merksatz', 'Mnemonic sentence') },
        { value: 'manager', label: L('Passwortmanager', 'Password manager') },
      ],
      default: 'wuerfel',
      visibleIf: (v) => v.mode === 'saetze',
    },
    { key: 'w', type: 'number', label: L('Anzahl Wörter', 'Number of words'), min: 1, max: MAX_WORDS, step: 1, default: 5, visibleIf: (v) => v.mode === 'saetze' && v.art === 'wuerfel' },
    {
      key: 'wl',
      type: 'choice',
      label: L('Länge der Wortliste', 'Length of the word list'),
      options: LIST_SIZES.map((s) => ({ value: s, label: L(s === '36' ? '36 (Tabelle hier)' : s === '7776' ? '7776 (fünf Würfel)' : s, s === '36' ? '36 (table here)' : s === '7776' ? '7776 (five dice)' : s) })),
      default: '7776',
      visibleIf: (v) => v.mode === 'saetze' && v.art === 'wuerfel',
    },
    { key: 'wn', type: 'number', label: L('Würfelrunde Nr.', 'Dice round no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'saetze' && v.art !== 'merk' },
    { key: 'sz', type: 'number', label: L('Beispielsatz', 'Example sentence'), min: 1, max: 3, step: 1, default: 1, visibleIf: (v) => v.mode === 'saetze' && v.art === 'merk' },
    {
      key: 'wv',
      type: 'choice',
      label: L('Gewohnheit', 'Habit'),
      options: [
        { value: 'gleich', label: L('ein Passwort für alles', 'one password for everything') },
        { value: 'zwei', label: L('zwei Passwörter (wichtig, Rest)', 'two passwords (important, rest)') },
        { value: 'muster', label: L('Muster mit Dienstname', 'pattern with service name') },
        { value: 'eigen', label: L('jedes Konto ein eigenes', 'a separate one per account') },
      ],
      default: 'gleich',
      visibleIf: (v) => v.mode === 'konten',
    },
    { key: 'dienst', type: 'choice', label: L('Gestohlener Dienst', 'Stolen service'), options: SERVICES.map((s) => ({ value: s.id, label: s.name })), default: 'spiele', visibleIf: (v) => v.mode === 'konten' },
    { key: 'tf', type: 'boolean', label: L('Zweiter Faktor bei Postfach und Lernplattform', 'Second factor for e-mail and learning platform'), default: false, visibleIf: (v) => v.mode === 'konten' },
    {
      key: 'f2',
      type: 'choice',
      label: L('Zweiter Faktor', 'Second factor'),
      options: [
        { value: 'keiner', label: L('keiner', 'none') },
        { value: 'code', label: L('Code aus einer App', 'code from an app') },
        { value: 'push', label: L('Bestätigen mit Fingerabdruck', 'confirm by fingerprint') },
      ],
      default: 'code',
      visibleIf: (v) => v.mode === 'faktor',
    },
    {
      key: 'an',
      type: 'choice',
      label: L('Wer meldet sich an?', 'Who logs in?'),
      options: [
        { value: 'ich', label: L('du selbst', 'you yourself') },
        { value: 'pw', label: L('Angreifer mit gestohlenem Passwort', 'attacker with stolen password') },
        { value: 'geraet', label: L('Angreifer mit gestohlenem Handy', 'attacker with stolen phone') },
        { value: 'beides', label: L('Angreifer mit beidem', 'attacker with both') },
        { value: 'phishing', label: L('Phishing in Echtzeit', 'real-time phishing') },
      ],
      default: 'pw',
      visibleIf: (v) => v.mode === 'faktor',
    },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '1', maxLength: 3, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'roll', label: L('Neu würfeln', 'Throw again'), visibleIf: (v) => v.mode === 'saetze' && v.art !== 'merk' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'moeglich'
      ? L('Zeichenvorrat und Länge von A und B ändern und vergleichen.', 'Change character set and length of A and B and compare.')
      : v.mode === 'dauer'
        ? L('Annahme wählen: Wie viele Versuche schafft der Angreifer? Erst schätzen, dann ansehen.', 'Pick the assumption: how many tries can the attacker make? Estimate first.')
        : v.mode === 'woerter'
          ? L('Beispiel wählen und Stufe für Stufe suchen. Hier wird nie ein eigenes Passwort eingegeben.', 'Pick an example and search stage by stage. You never type your own password here.')
          : v.mode === 'saetze'
            ? L('Wörter würfeln, einen Merksatz ansehen oder den Manager.', 'Throw words, look at a mnemonic sentence or the manager.')
            : v.mode === 'konten'
              ? L('Gewohnheit und gestohlenen Dienst wählen, dann Schritt für Schritt.', 'Pick habit and stolen service, then go step by step.')
              : v.mode === 'faktor'
                ? L('Zweiten Faktor und Angriff wählen und den Ablauf verfolgen.', 'Pick second factor and attack and follow the steps.')
                : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 500);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang: ctx.lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit im laufenden Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;

    let task: PwTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const rate = () => rateOf(p.r, p.rx);
    const countState = (): CountState => ({ a: { set: readSet(p.zs), len: readLength(p.n) }, b: { set: readSet(p.zs2, 'k'), len: readLength(p.n2) }, hidden: veiled() });
    const timeState = (): TimeState => ({ set: readSet(p.zs), len: readLength(p.n), rate: rate(), hidden: veiled() });
    const phraseState = (): PhraseState => ({
      art: p.art === 'merk' || p.art === 'manager' ? p.art : 'wuerfel',
      words: readWords(p.w),
      list: readList(p.wl),
      seed: Number(p.wn) || 1,
      sentence: readSentence(p.sz),
      step: step(),
      hidden: veiled(),
    });
    const dictState = (): DictState => ({ ex: readExample(p.bsp).id, step: step(), rate: rate(), hidden: veiled() });
    const accountState = (): AccountState => ({ strategy: readStrategy(p.wv), leaked: readService(p.dienst), second: p.tf === true, step: step(), hidden: veiled() });
    const factorState = (): FactorState => ({ second: readSecond(p.f2), scenario: readScenario(p.an), step: step(), hidden: veiled() });

    const length = (): number => {
      const m = mode();
      if (m === 'woerter') return dictLength(readExample(p.bsp).id, veiled());
      if (m === 'saetze') return phraseLength({ art: p.art === 'merk' || p.art === 'manager' ? p.art : 'wuerfel', words: readWords(p.w) });
      if (m === 'konten') return ACCOUNT_STEPS;
      if (m === 'faktor') return FACTOR_STEPS;
      return 1;
    };
    /** Aktueller Schritt, auf die Länge der Ansicht begrenzt. */
    const step = (): number => {
      const k = /^\d{1,3}$/.test(String(p.st)) ? Number(p.st) : 1;
      return Math.max(1, Math.min(length(), k));
    };

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      const m = mode();
      if (m === 'moeglich') return countMessage(tv, countState()).text;
      if (m === 'dauer') return timeMessage(tv, timeState()).text;
      if (m === 'woerter') return dictMessage(tv, dictState()).text;
      if (m === 'saetze') return phraseMessage(tv, phraseState()).text;
      if (m === 'konten') return accountMessage(tv, accountState()).text;
      if (m === 'faktor') return factorMessage(tv, factorState()).text;
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }

    function goTo(k: number): void {
      const next = Math.max(1, Math.min(length(), k));
      if (next !== step() || Number(p.st) !== next) ctx.set({ st: String(next) });
      ctx.announce(`${tr('stepOf', { i: next, n: length() })}: ${message()}`);
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      ctx.announce(message());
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
      const solved = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid') ctx.announce(tr('qInvalid'));
      if (res === 'invalid' || solved) return;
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
    function result(): string | null {
      const m = mode();
      if (veiled()) return '?';
      if (m === 'moeglich') {
        const s = countState();
        return `A: ${bigWords(possibilities(sizeOf(s.a.set), s.a.len), ctx.lang)} · B: ${bigWords(possibilities(sizeOf(s.b.set), s.b.len), ctx.lang)}`;
      }
      if (m === 'dauer') return durationText(meanSeconds(timeState()), ctx.lang);
      if (m === 'woerter') {
        const s = dictState();
        return dictMessage(tv, s).done ? bigWords(hitOf(s.ex).attempt, ctx.lang) : null;
      }
      if (m === 'saetze') {
        const s = phraseState();
        if (s.art === 'merk') return acronym(SENTENCES[ctx.lang][s.sentence]!).password;
        if (s.art === 'manager' || s.step <= s.words) return null;
        return `${phraseText(s, ctx.lang)}: ${bigWords(phraseCount(s.list, s.words), ctx.lang)}`;
      }
      if (m === 'konten') {
        const s = accountState();
        return s.step >= ACCOUNT_STEPS ? `${affectedCount(accountsOf(s))} / ${SERVICES.length}` : null;
      }
      if (m === 'faktor') {
        const s = factorState();
        if (s.step < FACTOR_STEPS) return null;
        const o = login(s.second, s.scenario).outcome;
        return ctx.lang === 'de' ? (o === 'du' ? 'du bist drin' : o === 'angreifer' ? 'Angreifer drin' : 'abgewehrt') : o === 'du' ? 'you are in' : o === 'angreifer' ? 'attacker is in' : 'stopped';
      }
      return null;
    }
    function updateReadouts(): void {
      ctx.readout('info', message());
      ctx.readout('res', mode() === 'ueben' ? null : result());
    }
    function refresh(): void {
      const keys: Record<Mode, string> = { moeglich: 'canvasCount', dauer: 'canvasTime', woerter: 'canvasDict', saetze: 'canvasPhrase', konten: 'canvasAccounts', faktor: 'canvasFactor', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(keys[mode()]));
      updateReadouts();
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        const flow = any('mode', 'bsp', 'art', 'w', 'wn', 'wv', 'dienst', 'tf', 'f2', 'an');
        // Andere Ansicht oder andere Wahl: Der Ablauf beginnt von vorn (der Würfelsatz am Ende)
        if (source === 'input' && flow) ctx.set({ st: mode() === 'saetze' ? '99' : '1' });
        if (fresh || flow) {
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
        } else if (id === 'roll') {
          ctx.clock.pause();
          clockT = null;
          ctx.set({ wn: Number(p.wn) >= 999 ? 1 : Number(p.wn) + 1, st: '99' });
          ctx.announce(message());
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (!hasSteps(p)) {
          ctx.clock.pause();
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (step() >= length()) goTo(1);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT >= SPEED[m as keyof typeof SPEED]) {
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
        // Aufgedeckt: das Ende zeigen, sonst fehlt das Ergebnis noch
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
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'moeglich') drawCount(v, r, countState());
        else if (m === 'dauer') drawTime(v, r, timeState());
        else if (m === 'woerter') drawDict(v, r, dictState());
        else if (m === 'saetze') drawPhrase(v, r, phraseState());
        else if (m === 'konten') drawAccounts(v, r, accountState());
        else if (m === 'faktor') drawFactor(v, r, factorState());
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
