import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { avalanche, hex4, KEY_LENGTHS, linearity, MAX_ROUNDS, meanChange, parseWord, PIC_BLOCKS, VARIANTS, type BlockMode, type PictureId, type Variant, type Where } from './model';
import { PRESETS } from './presets';
import { avalancheMessage, drawAvalanche, type AvalancheState } from './scene-avalanche';
import { drawKeys, keyMessage, timeText, type KeyState } from './scene-key';
import { drawMix, mixMessage, spread, type MixState } from './scene-mix';
import { drawModes, modeMessage, resultOf, type ModeState } from './scene-mode';
import { drawMyths, MYTHS, mythMessage, type MythState } from './scene-myths';
import { drawQuiz, showSolution } from './scene-quiz';
import { drawRound, roundMessage, shown, stepsOf, type RoundState } from './scene-round';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'runde' | 'lawine' | 'wirrung' | 'betrieb' | 'laenge' | 'irrtum' | 'ueben';
type Values = Record<string, unknown>;
/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME = 1.6;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);

/** Vorgabewerte, die bei unlesbaren Eingaben gelten. */
export const FALLBACK = { t: 0x4869, k: 0xcdd6, u: 0x1234, w: 0xf0a5, iv: 0x5c1b } as const;
export const intOf = (s: unknown, lo: number, hi: number): number => Math.max(lo, Math.min(hi, /^\d{1,4}$/.test(String(s)) ? Number(s) : lo));
export const wordOf = (raw: unknown, key: keyof typeof FALLBACK): number => parseWord(String(raw)) ?? FALLBACK[key];

/**
 * Vereinfachte Blockchiffre mit 16-Bit-Block und 16-Bit-Schlüssel als Lernmodell:
 * Runden, Lawineneffekt, Verwirrung und Streuung, Betriebsarten, Schlüssellänge.
 */
export default defineSimulation({
  id: 'blockchiffre',
  animated: true,
  animatedIf: is('runde'),
  layout: { aspect: 1.35, aspectNarrow: 0.62, aspectPhone: 0.6 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'runde', label: L('Eine Runde', 'One round') },
        { value: 'lawine', label: L('Lawineneffekt', 'Avalanche effect') },
        { value: 'wirrung', label: L('Verwirrung und Streuung', 'Confusion and diffusion') },
        { value: 'betrieb', label: L('Betriebsart', 'Mode of operation') },
        { value: 'laenge', label: L('Schlüssellänge', 'Key length') },
        { value: 'irrtum', label: L('Irrtümer', 'Misconceptions') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'runde',
    },
    { key: 't', type: 'text', label: L('Klartext', 'Plaintext'), default: '4869', maxLength: 9, help: L('Vier Hex-Ziffern oder zwei Zeichen.', 'Four hex digits or two characters.'), visibleIf: is('runde', 'lawine', 'wirrung') },
    { key: 'k', type: 'text', label: L('Schlüssel (16 Bit)', 'Key (16 bits)'), default: 'CDD6', maxLength: 9, help: L('Vier Hex-Ziffern oder zwei Zeichen.', 'Four hex digits or two characters.'), visibleIf: is('runde', 'lawine', 'wirrung', 'betrieb') },
    { key: 'r', type: 'number', label: L('Zahl der Runden', 'Number of rounds'), min: 1, max: MAX_ROUNDS, step: 1, default: 4, visibleIf: is('runde', 'lawine', 'wirrung', 'betrieb') },
    {
      key: 'd',
      type: 'choice',
      label: L('Richtung', 'Direction'),
      options: [
        { value: 'enc', label: L('verschlüsseln', 'encrypt') },
        { value: 'dec', label: L('entschlüsseln', 'decrypt') },
      ],
      default: 'enc',
      help: L('Beim Entschlüsseln ist der Klartext-Eintrag der Geheimblock.', 'When decrypting, the plaintext field is the cipher block.'),
      visibleIf: is('runde'),
    },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 3, control: false },
    { key: 'fw', type: 'choice', label: L('Gekippt wird', 'Flip in'), options: [{ value: 'text', label: L('der Klartext', 'the plaintext') }, { value: 'key', label: L('der Schlüssel', 'the key') }], default: 'text', visibleIf: is('lawine') },
    { key: 'fl', type: 'number', label: L('Gekipptes Bit', 'Flipped bit'), min: 1, max: 16, step: 1, default: 16, help: L('Bit 1 steht links.', 'Bit 1 is on the left.'), visibleIf: is('lawine', 'wirrung') },
    {
      key: 'v',
      type: 'choice',
      label: L('Aufbau', 'Design'),
      options: [
        { value: 'full', label: L('alle Schritte', 'all steps') },
        { value: 'nosub', label: L('ohne Ersetzen', 'without substitution') },
        { value: 'noperm', label: L('ohne Vertauschen', 'without permutation') },
      ],
      default: 'full',
      visibleIf: is('wirrung'),
    },
    { key: 'u', type: 'text', label: L('Block b', 'Block b'), default: '1234', maxLength: 9, visibleIf: is('wirrung') },
    { key: 'w', type: 'text', label: L('Block c', 'Block c'), default: 'F0A5', maxLength: 9, visibleIf: is('wirrung') },
    {
      key: 'bild',
      type: 'choice',
      label: L('Pixelbild', 'Pixel picture'),
      options: [
        { value: 'schloss', label: L('Schloss', 'Padlock') },
        { value: 'haus', label: L('Haus', 'House') },
        { value: 'streifen', label: L('Streifen', 'Stripes') },
      ],
      default: 'schloss',
      visibleIf: is('betrieb'),
    },
    {
      key: 'bm',
      type: 'choice',
      label: L('Betriebsart', 'Mode of operation'),
      options: [
        { value: 'ecb', label: L('ECB (Blöcke einzeln)', 'ECB (blocks on their own)') },
        { value: 'cbc', label: L('CBC (verkettet)', 'CBC (chained)') },
        { value: 'ctr', label: L('Zählerbetrieb', 'counter mode') },
      ],
      default: 'ecb',
      visibleIf: is('betrieb'),
    },
    { key: 'iv', type: 'text', label: L('Startwert', 'Start value'), default: '5C1B', maxLength: 9, help: L('Für CBC und Zählerbetrieb. Er muss nicht geheim sein, aber je Nachricht neu.', 'For CBC and counter mode. It need not be secret but new for each message.'), visibleIf: (v) => is('betrieb')(v) && v.bm !== 'ecb' },
    { key: 'bk', type: 'number', label: L('Veränderter Geheimblock', 'Changed cipher block'), min: 0, max: PIC_BLOCKS, step: 1, default: 0, help: L('0 = nichts verändern.', '0 = change nothing.'), visibleIf: is('betrieb') },
    { key: 'n', type: 'choice', label: L('Schlüssellänge in Bit', 'Key length in bits'), options: KEY_LENGTHS.map((b) => ({ value: String(b), label: L(`${b} Bit`, `${b} bits`) })), default: '16', visibleIf: is('laenge') },
    { key: 'sp', type: 'number', label: L('Versuche je Sekunde: 10 hoch', 'Tries per second: 10 to the'), min: 3, max: 18, step: 1, default: 9, help: L('Angenommene Prüfgeschwindigkeit. 9 bedeutet eine Milliarde je Sekunde.', 'Assumed testing speed. 9 means a billion per second.'), visibleIf: is('laenge') },
    { key: 'ir', type: 'number', label: L('Behauptung Nr.', 'Claim no.'), min: 1, max: MYTHS, step: 1, default: 1, visibleIf: is('irrtum') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Wert', 'number or value'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: is('runde') },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: is('runde') },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('runde') },
    { id: 'last', label: L('Ende', 'End'), visibleIf: is('runde') },
    { id: 'flip', label: L('Nächstes Bit kippen', 'Flip the next bit'), primary: true, visibleIf: is('lawine', 'wirrung') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('runde')(v)
      ? L('Sag vor jedem Schritt voraus, welche Bits kippen. Dann weiter.', 'Before each step predict which bits will flip. Then go on.')
      : is('lawine')(v)
        ? L('Ein einziges Bit ist anders. Verfolge die Unterschiede Runde für Runde.', 'Just one bit differs. Follow the differences round by round.')
        : is('wirrung')(v)
          ? L('Lass einen Schritt weg und sieh, was dann verloren geht.', 'Leave out one step and see what gets lost.')
          : is('betrieb')(v)
            ? L('Kann man im Geheimbild noch etwas erkennen? Tippe einen Block an.', 'Can you still see something in the encrypted picture? Tap a block.')
            : is('laenge')(v)
              ? L('Schätze zuerst die Zeit. Tippe dann eine Zeile an.', 'Estimate the time first. Then tap a row.')
              : is('irrtum')(v)
                ? L('Stimmt die Behauptung? Überlege, dann vergleiche.', 'Is the claim true? Think, then compare.')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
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
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT: number | null = null;
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    /** Hinweise zu unlesbaren Eingaben. */
    const notice = (...keys: ('t' | 'k' | 'iv' | 'u' | 'w')[]) =>
      keys
        .filter((k) => parseWord(String(p[k])) === null)
        .map((k) => tr({ t: 'badT', k: 'badK', iv: 'badIv', u: 'badU', w: 'badW' }[k], { x: hex4(FALLBACK[k]) }))
        .join(' ');
    const roundState = (): RoundState => {
      const base = { block: wordOf(p.t, 't'), key: wordOf(p.k, 'k'), rounds: Number(p.r), decrypt: p.d === 'dec' };
      return { ...base, at: intOf(p.st, 0, stepsOf(base).length - 1), hidden: veiled(), notice: notice('t', 'k') };
    };
    const avalancheState = (): AvalancheState => ({ block: wordOf(p.t, 't'), key: wordOf(p.k, 'k'), rounds: Number(p.r), bit: Number(p.fl), where: p.fw as Where, hidden: veiled(), notice: notice('t', 'k') });
    const mixState = (): MixState => ({
      variant: (VARIANTS.includes(p.v as Variant) ? p.v : 'full') as Variant,
      a: wordOf(p.t, 't'),
      b: wordOf(p.u, 'u'),
      c: wordOf(p.w, 'w'),
      key: wordOf(p.k, 'k'),
      rounds: Number(p.r),
      bit: Number(p.fl),
      hidden: veiled(),
      notice: notice('t', 'u', 'w', 'k'),
    });
    const modeState = (): ModeState => ({ picture: p.bild as PictureId, mode: p.bm as BlockMode, key: wordOf(p.k, 'k'), rounds: Number(p.r), iv: wordOf(p.iv, 'iv'), tamper: Number(p.bk), hidden: veiled(), notice: notice('k', 'iv') });
    const keyState = (): KeyState => ({ bits: Number(p.n), speed: Number(p.sp), hidden: veiled() });
    const mythState = (): MythState => ({ which: Number(p.ir), hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'runde') return roundMessage(tv, roundState()).text;
      if (m === 'lawine') return avalancheMessage(tv, avalancheState()).text;
      if (m === 'wirrung') return mixMessage(tv, mixState()).text;
      if (m === 'betrieb') return modeMessage(tv, modeState()).text;
      if (m === 'laenge') return keyMessage(tv, keyState()).text;
      if (m === 'irrtum') return mythMessage(tv, mythState()).text;
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    function result(): string | null {
      const m = mode();
      if (m === 'runde') {
        const s = roundState();
        const steps = stepsOf(s);
        return tr(s.decrypt ? 'rResultDec' : 'rResult', { y: shown(lang, steps[steps.length - 1]!.after) });
      }
      if (m === 'lawine') {
        const s = avalancheState();
        const a = avalanche(s.block, s.key, s.rounds, s.bit, s.where);
        return tr('rAval', { n: a.counts[a.counts.length - 1]!, m: ctx.fmt.num(meanChange(s.rounds, s.where), 1) });
      }
      if (m === 'wirrung') {
        const s = mixState();
        return tr('rMix', { n: spread(s).groups, p: tr(linearity(s.a, s.b, s.c, s.key, s.rounds, s.variant).holds ? 'rHolds' : 'rFails') });
      }
      if (m === 'betrieb') {
        const x = resultOf(modeState());
        return tr('rBlocks', { c: x.distinctCipher, n: x.wrongBits });
      }
      if (m === 'laenge') return timeText(tv, Number(p.n), Number(p.sp));
      if (m === 'irrtum') return tr('iWrong');
      return null;
    }
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      clockT = null;
    }
    const lastStep = () => stepsOf(roundState()).length - 1;
    function goTo(n: number): void {
      const next = String(Math.max(0, Math.min(lastStep(), n)));
      if (String(p.st) !== next) ctx.set({ st: next });
      ctx.announce(message());
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const cut = id.indexOf('-');
      const kind = id.slice(0, cut);
      const a = id.slice(cut + 1);
      if (kind === 'jump') {
        halt();
        goTo(Number(a));
      } else if (kind === 'fl') ctx.set({ fl: Number(a) });
      else if (kind === 'r') ctx.set({ r: Number(a) });
      else if (kind === 'v') ctx.set({ v: a as Variant });
      else if (kind === 'bm') ctx.set({ bm: a as BlockMode });
      else if (kind === 'bild') ctx.set({ bild: a as PictureId });
      else if (kind === 'bk') ctx.set({ bk: Number(p.bk) === Number(a) ? 0 : Number(a) });
      else if (kind === 'n') ctx.set({ n: a });
      else if (kind === 'ir') ctx.set({ ir: Number(a) });
      else if (kind === 'opt') ctx.set({ qa: a });
      if (mode() !== 'ueben') ctx.announce(message());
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

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = verdict === 'ok';
      verdict = res;
      if (res === 'invalid') ctx.announce(tr('qInvalid'));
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
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          if (any('t', 'k', 'r', 'd') && !changed.has('st')) ctx.set({ st: '0' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 't', 'k', 'r', 'd')) halt();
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
        } else if (id === 'flip') {
          ctx.set({ fl: (Number(p.fl) % 16) + 1 });
          ctx.announce(message());
        } else {
          halt();
          const at = roundState().at;
          goTo(id === 'first' ? 0 : id === 'prev' ? at - 1 : id === 'next' ? at + 1 : lastStep());
        }
        refresh();
      },
      tick(dt) {
        // Auch verdeckt erlaubt: Der Ablauf zeigt nicht mehr als „Weiter“, das Ergebnis bleibt „?“
        if (mode() !== 'runde') {
          ctx.clock.pause();
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (roundState().at >= lastStep()) goTo(0);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT < STEP_TIME * (prefersReducedMotion() ? 1.5 : 1)) return;
        clockT = 0;
        if (roundState().at >= lastStep()) halt();
        else goTo(roundState().at + 1);
        refresh();
      },
      resetTime() {
        clockT = null;
        if (mode() === 'runde') goTo(0);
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
        if (m === 'runde') drawRound(v, r, roundState());
        else if (m === 'lawine') drawAvalanche(v, r, avalancheState());
        else if (m === 'wirrung') drawMix(v, r, mixState());
        else if (m === 'betrieb') drawModes(v, r, modeState());
        else if (m === 'laenge') drawKeys(v, r, keyState());
        else if (m === 'irrtum') drawMyths(v, r, mythState());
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
