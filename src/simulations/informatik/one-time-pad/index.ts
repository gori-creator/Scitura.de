import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { View } from './common';
import { clampPos, clampSeed, cleanCrib, cribTexts, hex, lastPos, MOTIFS, pad, parseByte, pictures, readablePositions, reuse, SAMPLE_PAIR, toAscii, PIC_H, type MotifId } from './model';
import { PRESETS } from './presets';
import { bildMessage, drawBild, type BildState } from './scene-bild';
import { cribMessage, cribResult, drawCrib, type CribState } from './scene-crib';
import { drawPad, padMessage, padResult, type PadState } from './scene-pad';
import { drawQuiz } from './scene-quiz';
import { candidates, CONDITION_IDS, drawSafe, safeMessage, safeResult, type Condition, type SafeState, type Topic, type Volume } from './scene-safe';
import { drawXor, xorMessage, xorResult, type XorState } from './scene-xor';
import { STRINGS } from './strings';
import { checkTask, makeTask, type OtpTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'xor' | 'pad' | 'sicher' | 'bild' | 'wieder' | 'ueben';

/** Sekunden je Abspielschritt. */
const STEP: Partial<Record<Mode, number>> = { xor: 1.1, pad: 0.55, sicher: 1.6, bild: 0.08, wieder: 0.8 };

/** Längste Nachricht im One-Time-Pad. */
const MESSAGE_MAX = 12;

const motifOptions = [
  { value: 'herz', label: L('Herz', 'Heart') },
  { value: 'haus', label: L('Haus', 'House') },
  { value: 'smiley', label: L('Gesicht', 'Face') },
  { value: 'stern', label: L('Stern', 'Star') },
  { value: 'fisch', label: L('Fisch', 'Fish') },
  { value: 'schluessel', label: L('Schlüssel', 'Key') },
];

/**
 * XOR und One-Time-Pad: Bits verknüpfen, Nachrichten mit Zufallsschlüssel
 * verschlüsseln, warum das sicher ist, Bilder, wiederverwendeter Schlüssel und
 * Aufgaben.
 */
export default defineSimulation({
  id: 'one-time-pad',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && !(v.mode === 'sicher' && v.th !== 'alle'),
  layout: { aspect: 1.4, aspectNarrow: 0.6, aspectPhone: 0.5 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'xor', label: L('XOR', 'XOR') },
        { value: 'pad', label: L('One-Time-Pad', 'One-time pad') },
        { value: 'sicher', label: L('Warum sicher?', 'Why secure?') },
        { value: 'bild', label: L('Bild verschlüsseln', 'Encrypt a picture') },
        { value: 'wieder', label: L('Schlüssel wiederverwendet', 'Key used again') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'xor',
    },
    { key: 'a', type: 'text', label: L('Klartext (8 Bit)', 'Plaintext (8 bits)'), default: '01000001', maxLength: 9, visibleIf: (v) => v.mode === 'xor' },
    { key: 'b', type: 'text', label: L('Schlüssel (8 Bit)', 'Key (8 bits)'), default: '00100111', maxLength: 9, visibleIf: (v) => v.mode === 'xor' },
    { key: 'ad', type: 'boolean', label: L('Zum Vergleich addieren (mit Übertrag)', 'Add for comparison (with carry)'), default: false, visibleIf: (v) => v.mode === 'xor' },
    { key: 't', type: 'text', label: L('Nachricht (höchstens 12 Zeichen)', 'Message (at most 12 characters)'), default: '', maxLength: MESSAGE_MAX, placeholder: L('TREFF UM 8', 'MEET AT 8'), visibleIf: (v) => v.mode === 'pad' },
    {
      key: 'di',
      type: 'choice',
      label: L('Wer?', 'Who?'),
      options: [
        { value: 'ver', label: L('Sender', 'Sender') },
        { value: 'ent', label: L('Empfänger', 'Receiver') },
      ],
      default: 'ver',
      visibleIf: (v) => v.mode === 'pad',
    },
    { key: 'fl', type: 'number', label: L('Bit kippen (0 = keines)', 'Flip bit (0 = none)'), min: 0, max: 96, step: 1, default: 0, visibleIf: (v) => v.mode === 'pad' && v.di === 'ent' },
    {
      key: 'th',
      type: 'choice',
      label: L('Frage', 'Question'),
      options: [
        { value: 'alle', label: L('Jede Nachricht passt', 'Every message fits') },
        { value: 'caesar', label: L('Vergleich mit Caesar', 'Compare with Caesar') },
        { value: 'bed', label: L('Bedingungen', 'Conditions') },
      ],
      default: 'alle',
      visibleIf: (v) => v.mode === 'sicher',
    },
    { key: 'ca', type: 'number', label: L('Nachricht Nr.', 'Message no.'), min: 1, max: 7, step: 1, default: 1, visibleIf: (v) => v.mode === 'sicher' && v.th === 'alle' },
    { key: 'ow', type: 'text', label: L('Eigene Nachricht (genau 10 Zeichen)', 'Your own message (exactly 10 characters)'), default: '', maxLength: 10, placeholder: L('z. B. BIS MORGEN', 'e.g. CALL ME UP'), visibleIf: (v) => v.mode === 'sicher' && v.th === 'alle' },
    { key: 'bd', type: 'text', label: L('Bedingung', 'Condition'), default: 'zufall', maxLength: 9, control: false },
    {
      key: 'vl',
      type: 'choice',
      label: L('Datenmenge', 'Amount of data'),
      options: [
        { value: 'sms', label: L('SMS (160 B)', 'SMS (160 B)') },
        { value: 'foto', label: L('Foto (3 MB)', 'Photo (3 MB)') },
        { value: 'film', label: L('Film (4 GB)', 'Film (4 GB)') },
      ],
      default: 'sms',
      visibleIf: (v) => v.mode === 'sicher' && v.th === 'bed' && v.bd === 'transport',
    },
    { key: 'm1', type: 'choice', label: L('Bild 1', 'Picture 1'), options: motifOptions, default: 'herz', visibleIf: (v) => v.mode === 'bild' },
    { key: 'm2', type: 'choice', label: L('Bild 2', 'Picture 2'), options: motifOptions, default: 'haus', visibleIf: (v) => v.mode === 'bild' },
    { key: 'sk', type: 'boolean', label: L('Schlüssel wiederverwenden', 'Use the same key again'), default: true, visibleIf: (v) => v.mode === 'bild' },
    {
      key: 'art',
      type: 'choice',
      label: L('Fall', 'Case'),
      options: [
        { value: 'zwei', label: L('Zwei Nachrichten', 'Two messages') },
        { value: 'wdh', label: L('Schlüssel wiederholt sich', 'Key repeats') },
      ],
      default: 'zwei',
      visibleIf: (v) => v.mode === 'wieder',
    },
    { key: 't1', type: 'text', label: L('Text 1 (höchstens 14 Zeichen)', 'Text 1 (at most 14 characters)'), default: '', maxLength: 14, placeholder: L(SAMPLE_PAIR.de[0], SAMPLE_PAIR.en[0]), visibleIf: (v) => v.mode === 'wieder' },
    { key: 't2', type: 'text', label: L('Text 2', 'Text 2'), default: '', maxLength: 14, placeholder: L(SAMPLE_PAIR.de[1], SAMPLE_PAIR.en[1]), visibleIf: (v) => v.mode === 'wieder' },
    { key: 'cr', type: 'text', label: L('Vermutetes Wort', 'Guessed word'), default: '', maxLength: 8, placeholder: L('DER ', 'THE '), visibleIf: (v) => v.mode === 'wieder' },
    { key: 'po', type: 'number', label: L('Stelle des Worts', 'Place of the word'), min: 1, max: 14, step: 1, default: 1, visibleIf: (v) => v.mode === 'wieder' },
    { key: 'au', type: 'boolean', label: L('Beide Klartexte zeigen', 'Show both plaintexts'), default: false, visibleIf: (v) => v.mode === 'wieder' },
    {
      key: 'sd',
      type: 'number',
      label: L('Startwert des Zufallsschlüssels', 'Seed of the random key'),
      min: 1,
      max: 999,
      step: 1,
      default: 7,
      help: L('Gleicher Startwert, gleicher Schlüssel. Echte One-Time-Pads brauchen echten Zufall.', 'Same seed, same key. Real one-time pads need true randomness.'),
      visibleIf: (v) => v.mode === 'pad' || v.mode === 'sicher' || v.mode === 'bild' || v.mode === 'wieder',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 9, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: (v) => v.mode === 'xor' || v.mode === 'pad' },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'xor' || v.mode === 'pad' },
    { id: 'newkey', label: L('Neuer Schlüssel', 'New key'), visibleIf: (v) => v.mode === 'xor' || v.mode === 'pad' || v.mode === 'bild' || v.mode === 'wieder' },
    { id: 'unflip', label: L('Bit zurückkippen', 'Flip the bit back'), visibleIf: (v) => v.mode === 'pad' && v.di === 'ent' },
    { id: 'cnext', label: L('Nächste Nachricht', 'Next message'), primary: true, visibleIf: (v) => v.mode === 'sicher' && v.th === 'alle' },
    { id: 'wprev', label: L('Wort nach links', 'Word to the left'), visibleIf: (v) => v.mode === 'wieder' },
    { id: 'wnext', label: L('Wort nach rechts', 'Word to the right'), primary: true, visibleIf: (v) => v.mode === 'wieder' },
    { id: 'wfind', label: L('Nächste lesbare Stelle', 'Next readable place'), visibleIf: (v) => v.mode === 'wieder' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'xor'
      ? L('Bits antippen. Verschlüsseln und entschlüsseln ist dieselbe Rechnung.', 'Tap bits. Encrypting and decrypting is the same calculation.')
      : v.mode === 'pad'
        ? v.di === 'ent'
          ? L('Eine Zeile wählen und ein Bit im Geheimtext kippen.', 'Choose a row and flip a bit in the ciphertext.')
          : L('Eigene Nachricht eingeben und Zeichen für Zeichen verschlüsseln.', 'Enter your own message and encrypt it character by character.')
        : v.mode === 'sicher'
          ? L('Erst vermuten, dann antippen und vergleichen.', 'Guess first, then tap and compare.')
          : v.mode === 'bild'
            ? L('Motive wählen. Was passiert, wenn der Schlüssel zweimal benutzt wird?', 'Choose motifs. What happens if the key is used twice?')
            : v.mode === 'wieder'
              ? L('Ein Wort raten und über die Stellen schieben.', 'Guess a word and slide it over the places.')
              : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 540);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT = 0;
    /** Sichtbarer Fortschritt: XOR-Schritt, Zeichen im Pad, Bildzeilen. */
    let pos = 0;
    /** Ausgewählte Bitspalte (XOR) bzw. Zeile (Pad). */
    let sel = 7;

    /** Verdeckt weitergeklickt: Die Meldung sagt, wie es weitergeht. */
    let blocked = false;

    // Üben
    let task: OtpTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /* ---------------- Zustände der Ansichten ---------------- */
    const veiled = () => ctx.isHidden('res');
    const message = () => toAscii(String(p.t), MESSAGE_MAX) || (ctx.lang === 'de' ? 'TREFF UM 8' : 'MEET AT 8');
    const padded = () => pad(message(), clampSeed(Number(p.sd)), Number(p.fl));
    const xorState = (): XorState => ({ a: parseByte(String(p.a), 65), b: parseByte(String(p.b), 39), sel, step: veiled() ? 0 : pos, add: !!p.ad, hidden: veiled() });
    const padState = (): PadState => {
      const x = padded();
      return { p: x, seed: clampSeed(Number(p.sd)), dir: p.di as 'ver' | 'ent', sel: Math.min(sel, x.plain.length - 1), pos: Math.min(pos, x.plain.length), hidden: veiled() };
    };
    const safeState = (): SafeState => ({ topic: p.th as Topic, ca: Number(p.ca), own: String(p.ow), seed: clampSeed(Number(p.sd)), bd: p.bd as Condition, vl: p.vl as Volume, hidden: veiled(), lang: ctx.lang });
    const motifId = (s: unknown, fb: MotifId): MotifId => (MOTIFS.includes(s as MotifId) ? (s as MotifId) : fb);
    const bildState = (): BildState => {
      const m1 = motifId(p.m1, 'herz');
      const m2 = motifId(p.m2, 'haus');
      return { pics: pictures(m1, m2, Number(p.sd), !!p.sk), m1, m2, same: !!p.sk, rows: veiled() ? 0 : Math.min(PIC_H, pos), hidden: veiled() };
    };
    const cribState = (): CribState => {
      const texts = cribTexts(String(p.t1), String(p.t2), ctx.lang);
      const data = reuse(texts[0], texts[1], Number(p.sd));
      const crib = cleanCrib(String(p.cr), ctx.lang).slice(0, data.x.length);
      return { art: p.art as 'zwei' | 'wdh', texts, data, crib, pos: clampPos(Number(p.po), data.x, crib), show: !!p.au, hidden: veiled() };
    };

    /** Anzahl der Schritte, die „Abspielen“ in der Ansicht zeigt. */
    const last = (): number => (mode() === 'xor' ? 3 : mode() === 'pad' ? message().length : mode() === 'bild' ? PIC_H : 0);
    /** Beim Öffnen ist alles zu sehen, im Aufgabenlink noch nichts. */
    const startPos = () => (veiled() ? 0 : last());

    /** Gesperrt, solange das Ergebnis verdeckt ist: Jeder Schritt würde es zeigen. */
    function lock(): boolean {
      if (!veiled()) return false;
      blocked = true;
      ctx.clock.pause();
      ctx.announce(tr('locked'));
      return true;
    }
    function goTo(n: number): void {
      if (n > pos && lock()) return;
      const next = Math.max(0, Math.min(last(), n));
      if (next === pos) return;
      pos = next;
      if (mode() === 'xor') ctx.announce(xorMessage(tv, xorState()));
      else if (mode() === 'pad') ctx.announce(padMessage(tv, padState()));
      else if (mode() === 'bild') ctx.announce(bildMessage(tv, bildState()));
    }
    function moveWord(to: number): void {
      const s = cribState();
      const n = lastPos(s.data.x, s.crib);
      ctx.set({ po: ((to - 1 + n) % n) + 1 });
      ctx.announce(cribMessage(tv, cribState()));
    }
    function findWord(): void {
      if (lock()) return;
      const s = cribState();
      const found = readablePositions(s.data.x, s.crib);
      const next = found.find((q) => q > s.pos) ?? found[0];
      if (next !== undefined) moveWord(next);
      else ctx.announce(cribMessage(tv, s));
    }

    function toggleBit(key: 'a' | 'b', i: number): void {
      const n = parseByte(String(p[key]), key === 'a' ? 65 : 39) ^ (1 << (7 - i));
      sel = i;
      ctx.set({ [key]: n.toString(2).padStart(8, '0') });
      ctx.announce(xorMessage(tv, xorState()));
    }

    function tap(id: string): void {
      blocked = false;
      const num = Number(id.replace(/^\D+/, ''));
      if (/^[ab]\d$/.test(id)) toggleBit(id[0] as 'a' | 'b', num);
      else if (id.startsWith('col')) {
        sel = Number(id.split('_')[1]);
        ctx.announce(xorMessage(tv, xorState()));
      } else if (id.startsWith('row')) {
        sel = num;
      } else if (id.startsWith('flip')) {
        const bit = Math.min(message().length - 1, sel) * 8 + num + 1;
        ctx.set({ fl: Number(p.fl) === bit ? 0 : bit });
        ctx.announce(padMessage(tv, padState()));
      } else if (id.startsWith('cand')) {
        ctx.clock.pause();
        ctx.set({ ca: num });
        ctx.announce(safeMessage(tv, safeState()));
      } else if (id.startsWith('bd-')) {
        const c = CONDITION_IDS.find((x) => x === id.slice(3)) ?? 'zufall';
        ctx.set({ bd: c });
        ctx.announce(safeMessage(tv, safeState()));
      } else if (id.startsWith('vl-')) ctx.set({ vl: id.slice(3) as Volume });
      else if (id.startsWith('pos') || id.startsWith('at')) {
        ctx.clock.pause();
        const s = cribState();
        moveWord(Math.min(num, lastPos(s.data.x, s.crib)));
      } else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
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
    function updateReadouts(): void {
      const m = mode();
      if (m === 'xor') {
        const s = xorState();
        ctx.readout('info', xorMessage(tv, s));
        ctx.readout('res', xorResult(s));
      } else if (m === 'pad') {
        const s = padState();
        ctx.readout('info', padMessage(tv, s));
        ctx.readout('res', padResult(s));
      } else if (m === 'sicher') {
        const s = safeState();
        ctx.readout('info', safeMessage(tv, s));
        ctx.readout('res', s.topic === 'alle' ? safeResult(s) : null);
      } else if (m === 'bild') {
        const s = bildState();
        ctx.readout('info', bildMessage(tv, s));
        ctx.readout('res', tr(s.same ? 'bResSame' : 'bResNew'));
      } else if (m === 'wieder') {
        const s = cribState();
        ctx.readout('info', cribMessage(tv, s));
        ctx.readout('res', s.hidden ? '?' : `${s.data.x.map(hex).join(' ')} → ${cribResult(s)}`);
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
        ctx.readout('res', null);
      }
      if (blocked && veiled()) ctx.readout('info', tr('locked'));
    }
    function refresh(): void {
      const k = { xor: 'canvasXor', pad: 'canvasPad', sicher: 'canvasSafe', bild: 'canvasBild', wieder: 'canvasCrib', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
      updateReadouts();
      ctx.requestRender();
    }

    pos = startPos();

    return {
      update(changed, source) {
        blocked = false;
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (fresh || changed.has('mode')) {
          ctx.clock.pause();
          clockT = 0;
        }
        if (fresh || any('mode', 't', 'di', 'sd', 'm1', 'm2', 'sk', 'a', 'b')) {
          // Beim Umschalten eines Bits bleibt die Spalte, sonst beginnt es vorn
          if (!any('a', 'b') || fresh) sel = mode() === 'xor' ? 7 : 0;
          pos = startPos();
          clockT = 0;
        }
        if (fresh && mode() === 'pad' && Number(p.fl) > 0) sel = Math.floor((Number(p.fl) - 1) / 8);
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        blocked = false;
        if (id === 'prev' || id === 'next') {
          ctx.clock.pause();
          if (id === 'next' && pos >= last() && !veiled()) goTo(0);
          else goTo(pos + (id === 'next' ? 1 : -1));
        } else if (id === 'newkey') {
          if (mode() === 'xor') {
            const n = pad('x', clampSeed(parseByte(String(p.b), 39) + 3)).key[0]!;
            ctx.set({ b: n.toString(2).padStart(8, '0') });
          } else ctx.set({ sd: (clampSeed(Number(p.sd)) % 999) + 1 });
          return;
        } else if (id === 'unflip') ctx.set({ fl: 0 });
        else if (id === 'cnext') {
          ctx.clock.pause();
          const n = candidates(safeState()).length;
          ctx.set({ ca: (Number(p.ca) % n) + 1 });
          ctx.announce(safeMessage(tv, safeState()));
        } else if (id === 'wprev' || id === 'wnext') {
          ctx.clock.pause();
          moveWord(cribState().pos + (id === 'wnext' ? 1 : -1));
        } else if (id === 'wfind') {
          ctx.clock.pause();
          findWord();
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (m !== 'ueben' && lock()) {
          refresh();
          return;
        }
        const step = STEP[m];
        if (step === undefined || (m === 'sicher' && p.th !== 'alle')) {
          ctx.clock.pause();
          return;
        }
        if (clockT === 0 && (m === 'xor' || m === 'pad' || m === 'bild') && pos >= last()) pos = 0;
        clockT += Math.min(dt, 0.2);
        if (clockT < step) return;
        clockT -= step;
        let done = false;
        if (m === 'sicher') {
          const n = candidates(safeState()).length;
          ctx.set({ ca: (Number(p.ca) % n) + 1 });
          done = Number(p.ca) >= n;
        } else if (m === 'wieder') {
          const s = cribState();
          const n = lastPos(s.data.x, s.crib);
          moveWord(s.pos + 1);
          done = s.pos + 1 >= n;
        } else {
          goTo(pos + 1);
          done = pos >= last();
        }
        if (done) {
          clockT = 0;
          ctx.clock.pause();
        }
        refresh();
      },
      resetTime() {
        blocked = false;
        clockT = 0;
        if (mode() === 'wieder') ctx.set({ po: 1 });
        else if (mode() === 'sicher') ctx.set({ ca: 1 });
        else pos = 0;
        refresh();
      },
      hiddenChange() {
        blocked = false;
        pos = startPos();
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
          still: false,
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'xor') drawXor(v, r, xorState());
        else if (m === 'pad') drawPad(v, r, padState());
        else if (m === 'sicher') drawSafe(v, r, safeState());
        else if (m === 'bild') drawBild(v, r, bildState());
        else if (m === 'wieder') drawCrib(v, r, cribState());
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
