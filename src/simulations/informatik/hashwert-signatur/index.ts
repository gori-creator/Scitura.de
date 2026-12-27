import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { View } from './common';
import { attack, CERT_FAULTS, changeOneChar, checkChain, flipCount, hex, MESSAGES, SEARCH_BITS, search, SIG_CASES, signRun, toyHash, transfer, visit, type CertFault, type Channel, type Fault, type SearchKind, type SigCase, type Store } from './model';
import { PRESETS } from './presets';
import { CERT_STEPS, certMessage, drawCert, type CertState } from './scene-cert';
import { collisionMessage, drawCollision, searchLength, usableBits, type CollisionState } from './scene-collision';
import { drawHash, hashMessage, type HashState } from './scene-hash';
import { drawIntegrity, INTEGRITY_STEPS, integrityMessage, type IntegrityState } from './scene-integrity';
import { drawPass, passMessage, type PassState } from './scene-pass';
import { drawQuiz } from './scene-quiz';
import { drawSign, SIGN_STEPS, signMessage, type SignState } from './scene-sign';
import { STRINGS } from './strings';
import { checkTask, makeTask, type HashTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'hash' | 'kollision' | 'integritaet' | 'signatur' | 'zertifikat' | 'passwort' | 'ueben';
type Values = Record<string, unknown>;

/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME = 3.5;
const STEP_SEARCH = 0.2;

const hasSteps = (v: Values) => v.mode === 'kollision' || v.mode === 'integritaet' || v.mode === 'signatur' || v.mode === 'zertifikat';

/**
 * Hashwerte und digitale Signatur: Lern-Hashfunktion, Kollisionen, Integrität,
 * Signatur, Zertifikatskette, Passwörter mit Salt und Aufgaben.
 */
export default defineSimulation({
  id: 'hashwert-signatur',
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
        { value: 'hash', label: L('Hashwert', 'Hash value') },
        { value: 'kollision', label: L('Kollisionen', 'Collisions') },
        { value: 'integritaet', label: L('Integrität', 'Integrity') },
        { value: 'signatur', label: L('Signatur', 'Signature') },
        { value: 'zertifikat', label: L('Zertifikat', 'Certificate') },
        { value: 'passwort', label: L('Passwörter', 'Passwords') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'hash',
    },
    {
      key: 'hp',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'vergleich', label: L('Vergleichen', 'Compare') },
        { value: 'weg', label: L('Rechenweg', 'Calculation') },
        { value: 'rueck', label: L('Rückwärts?', 'Backwards?') },
      ],
      default: 'vergleich',
      visibleIf: (v) => v.mode === 'hash',
    },
    { key: 't1', type: 'text', label: L('Text 1', 'Text 1'), default: 'Hallo Bob!', maxLength: 40, visibleIf: (v) => v.mode === 'hash' },
    { key: 't2', type: 'text', label: L('Text 2', 'Text 2'), default: 'Hallo Bob?', maxLength: 40, visibleIf: (v) => v.mode === 'hash' && v.hp === 'vergleich' },
    {
      key: 'hb',
      type: 'choice',
      label: L('Länge des Hashwerts', 'Length of the hash value'),
      options: [
        { value: '8', label: L('8 Bit', '8 bits') },
        { value: '16', label: L('16 Bit', '16 bits') },
        { value: '32', label: L('32 Bit', '32 bits') },
      ],
      default: '16',
      visibleIf: (v) => v.mode === 'hash' && v.hp !== 'rueck',
    },
    { key: 'rv', type: 'text', label: L('Probiert', 'Tried'), default: '0', maxLength: 1, control: false },
    {
      key: 'ar',
      type: 'choice',
      label: L('Gesucht', 'Looking for'),
      options: [
        { value: 'paar', label: L('irgendein Paar', 'any pair') },
        { value: 'ziel', label: L('Zwilling zu einem Brief', 'a twin for one letter') },
      ],
      default: 'paar',
      visibleIf: (v) => v.mode === 'kollision',
    },
    {
      key: 'kb',
      type: 'choice',
      label: L('Länge des Hashwerts', 'Length of the hash value'),
      options: SEARCH_BITS.map((b) => ({ value: String(b), label: L(`${b} Bit`, `${b} bits`) })),
      default: '16',
      help: L('Beim Zwilling zu einem Brief sind höchstens 20 Bit möglich.', 'For a twin of one letter at most 20 bits are possible.'),
      visibleIf: (v) => v.mode === 'kollision',
    },
    { key: 'se', type: 'number', label: L('Startwert', 'Seed'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'kollision' },
    {
      key: 'an',
      type: 'choice',
      label: L('Was passiert unterwegs?', 'What happens on the way?'),
      options: [
        { value: 'keiner', label: L('nichts', 'nothing') },
        { value: 'zufall', label: L('Übertragungsfehler', 'transmission error') },
        { value: 'faelscher', label: L('Fälscher', 'forger') },
      ],
      default: 'zufall',
      visibleIf: (v) => v.mode === 'integritaet',
    },
    {
      key: 'wo',
      type: 'choice',
      label: L('Wie kommt der Hashwert zu Bob?', 'How does the hash reach Bob?'),
      options: [
        { value: 'mit', label: L('mit der Datei', 'with the file') },
        { value: 'getrennt', label: L('auf eigenem Weg', 'on its own path') },
      ],
      default: 'mit',
      visibleIf: (v) => v.mode === 'integritaet',
    },
    {
      key: 'sa',
      type: 'choice',
      label: L('Fall', 'Case'),
      options: [
        { value: 'keiner', label: L('alles in Ordnung', 'all fine') },
        { value: 'text', label: L('Nachricht geändert', 'message changed') },
        { value: 'sig', label: L('Signatur geändert', 'signature changed') },
        { value: 'schluessel', label: L('falscher Schlüssel', 'wrong key') },
        { value: 'kopiert', label: L('Signatur kopiert', 'signature copied') },
        { value: 'faelscher', label: L('Fälscher unterschreibt', 'forger signs') },
        { value: 'oeffentlich', label: L('mit öffentlichem Schlüssel', 'with the public key') },
        { value: 'kollision', label: L('gleicher Hashwert', 'same hash value') },
      ],
      default: 'keiner',
      visibleIf: (v) => v.mode === 'signatur',
    },
    { key: 'nm', type: 'number', label: L('Nachricht Nr.', 'Message no.'), min: 1, max: MESSAGES.length, step: 1, default: 1, visibleIf: (v) => v.mode === 'signatur' },
    {
      key: 'zf',
      type: 'choice',
      label: L('Fall', 'Case'),
      options: [
        { value: 'ok', label: L('alles richtig', 'all correct') },
        { value: 'abgelaufen', label: L('abgelaufen', 'expired') },
        { value: 'name', label: L('falscher Name', 'wrong name') },
        { value: 'wurzel', label: L('unbekannte Wurzel', 'unknown root') },
        { value: 'fehlt', label: L('Glied fehlt', 'link missing') },
        { value: 'geaendert', label: L('Inhalt geändert', 'content changed') },
        { value: 'phishing', label: L('ähnlicher Name', 'similar name') },
      ],
      default: 'ok',
      visibleIf: (v) => v.mode === 'zertifikat',
    },
    {
      key: 'sp',
      type: 'choice',
      label: L('Gespeichert wird', 'What is stored'),
      options: [
        { value: 'klar', label: L('Klartext', 'plain text') },
        { value: 'hash', label: L('Hashwert', 'hash value') },
        { value: 'salt', label: L('Salt und Hashwert', 'salt and hash') },
      ],
      default: 'hash',
      visibleIf: (v) => v.mode === 'passwort',
    },
    { key: 'pw', type: 'text', label: L('Eingabe beim Anmelden', 'Login input'), default: 'sonne123', maxLength: 16, visibleIf: (v) => v.mode === 'passwort' },
    { key: 'wr', type: 'text', label: L('Konto', 'Account'), default: '1', maxLength: 1, control: false },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '1', maxLength: 5, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 7, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'flip', label: L('Ein Zeichen ändern', 'Change one character'), primary: true, visibleIf: (v) => v.mode === 'hash' && v.hp === 'vergleich' },
    { id: 'try', label: L('Probieren', 'Try'), primary: true, visibleIf: (v) => v.mode === 'hash' && v.hp === 'rueck' },
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'ten', label: L('10 Texte mehr', '10 more texts'), visibleIf: (v) => v.mode === 'kollision' },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'hash'
      ? L('Text ändern oder „Ein Zeichen ändern“ drücken und die Bit vergleichen.', 'Edit the text or press “Change one character” and compare the bits.')
      : v.mode === 'kollision'
        ? L('Texte nacheinander hashen, bis zwei denselben Wert haben.', 'Hash texts one after another until two share a value.')
        : v.mode === 'integritaet' || v.mode === 'signatur'
          ? L('Mit „Nächster Schritt“ durchgehen und den Fall wechseln.', 'Go through with “Next step” and switch the case.')
          : v.mode === 'zertifikat'
            ? L('Von der Webseite bis zur Wurzel prüfen und einen Fehler wählen.', 'Check from the website up to the root and choose a fault.')
            : v.mode === 'passwort'
              ? L('Speicherart wechseln, ein Konto antippen und ein Passwort eingeben.', 'Switch the storage, tap an account and enter a password.')
              : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang: ctx.lang, fmt: ctx.fmt };

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT: number | null = null;

    let task: HashTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const int = (x: unknown, lo: number, hi: number, otherwise: number) => (/^\d+$/.test(String(x)) && Number(x) >= lo && Number(x) <= hi ? Number(x) : otherwise);
    const veiled = () => ctx.isHidden('res');
    const kind = () => p.ar as SearchKind;
    const bits = () => usableBits(kind(), Number(p.kb));
    const searchArgs = () => ({ kind: kind(), bits: bits(), seed: Number(p.se) });
    const length = (): number => (mode() === 'kollision' ? searchLength(searchArgs()) : mode() === 'integritaet' ? INTEGRITY_STEPS : mode() === 'signatur' ? SIGN_STEPS : CERT_STEPS);
    const step = (): number => Math.max(1, Math.min(length(), int(p.st, 1, 99999, 1)));

    const hashState = (): HashState => ({ a: String(p.t1), b: String(p.t2), bits: Number(p.hb), part: p.hp as HashState['part'], tried: p.rv === '1', hidden: veiled() });
    const collisionState = (): CollisionState => ({ ...searchArgs(), k: step(), hidden: veiled() });
    const integrityState = (): IntegrityState => ({ fault: p.an as Fault, channel: p.wo as Channel, step: step(), hidden: veiled() });
    const signState = (): SignState => ({ kind: SIG_CASES.find((k) => k === p.sa) as SigCase, nr: Number(p.nm), step: step(), hidden: veiled() });
    const certState = (): CertState => ({ fault: CERT_FAULTS.find((k) => k === p.zf) as CertFault, step: step(), hidden: veiled() });
    const passState = (): PassState => ({ store: p.sp as Store, typed: String(p.pw), who: int(p.wr, 1, 4, 1) - 1, hidden: veiled() });

    function message(): string {
      switch (mode()) {
        case 'hash':
          return hashMessage(tv, hashState()).text;
        case 'kollision':
          return collisionMessage(tv, collisionState()).text;
        case 'integritaet':
          return integrityMessage(tv, integrityState()).text;
        case 'signatur':
          return signMessage(tv, signState()).text;
        case 'zertifikat':
          return certMessage(tv, certState()).text;
        case 'passwort':
          return passMessage(tv, passState()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    function goTo(k: number): void {
      const next = Math.max(1, Math.min(length(), k));
      if (Number(p.st) !== next) ctx.set({ st: String(next) });
      // Bei der Suche verrät die Zahl der Schritte schon das Ergebnis
      ctx.announce(mode() === 'kollision' ? message() : `${tr('stepOf', { i: next, n: length() })}: ${message()}`);
    }

    function tap(id: string): void {
      const num = Number(id.replace(/^\D+/, ''));
      if (id.startsWith('acc')) ctx.set({ wr: String(num + 1) });
      else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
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

    /** Ergebniszeile unter der Bühne (wird bei Aufgabenlinks verdeckt). */
    function result(): string | null {
      const m = mode();
      // Verdeckt gibt es das Ergebnis immer, sonst fehlt der Knopf „Aufdecken“
      const atEnd = veiled() || step() >= length();
      if (m === 'hash') {
        const bitsN = Number(p.hb);
        if (p.hp === 'rueck') return p.rv === '1' || veiled() ? message() : null;
        const a = toyHash(String(p.t1), bitsN);
        if (p.hp === 'weg') return hex(a, bitsN);
        const b = toyHash(String(p.t2), bitsN);
        return `${hex(a, bitsN)} → ${hex(b, bitsN)} (${tr('hBits', { n: flipCount(a, b, bitsN) })})`;
      }
      if (m === 'kollision') {
        const r = search(kind(), bits(), Number(p.se));
        return atEnd ? `${r.a} = ${r.b} → ${hex(r.hash, bits())}` : null;
      }
      if (m === 'integritaet') {
        const t = transfer(p.an as Fault, p.wo as Channel, ctx.lang);
        return atEnd ? `${hex(t.computed, 16)} ${t.equal ? '=' : '≠'} ${hex(t.reference, 16)}` : null;
      }
      if (m === 'signatur') {
        const c = signRun(p.sa as SigCase, Number(p.nm), ctx.lang);
        return atEnd ? `${c.opened} ${c.valid ? '=' : '≠'} ${c.computed}` : null;
      }
      if (m === 'zertifikat') {
        if (!atEnd) return null;
        const res = checkChain(visit(p.zf as CertFault));
        return res.cause ? '✗' : '✓';
      }
      if (m === 'passwort') return `${attack(p.sp as Store).found.filter((f) => f !== null).length} / 4`;
      return null;
    }

    function updateReadouts(): void {
      ctx.readout('info', message());
      ctx.readout('res', result());
    }
    function refresh(): void {
      const names: Record<Mode, string> = { hash: 'canvasHash', kollision: 'canvasColl', integritaet: 'canvasInt', signatur: 'canvasSign', zertifikat: 'canvasCert', passwort: 'canvasPass', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(names[mode()]));
      updateReadouts();
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Anderer Fall oder andere Zahlen: Der Ablauf beginnt von vorn
          if (any('mode', 'ar', 'kb', 'se', 'an', 'wo', 'sa', 'nm', 'zf')) ctx.set({ st: '1' });
          if (any('t1', 'mode')) ctx.set({ rv: '0' });
        }
        if (fresh || any('mode', 'ar', 'kb', 'se', 'an', 'wo', 'sa', 'nm', 'zf')) {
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
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'ten' || id === 'last') {
          ctx.clock.pause();
          clockT = null;
          // Vom Ende aus beginnt „Nächster Schritt“ wieder vorn
          goTo(id === 'first' ? 1 : id === 'last' ? length() : id === 'prev' ? step() - 1 : id === 'ten' ? step() + 10 : step() >= length() ? 1 : step() + 1);
        } else if (id === 'flip') {
          // Stelle wandert mit: erstes noch gleiche Zeichen von hinten ändern
          const a = [...String(p.t1)];
          const b = [...String(p.t2)];
          let pos = a.length - 1;
          while (pos >= 0 && b.length === a.length && a[pos] !== b[pos]) pos--;
          ctx.set({ t2: changeOneChar(String(p.t1), pos < 0 ? 0 : pos) });
        } else if (id === 'try') ctx.set({ rv: '1' });
        else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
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
        const wait = mode() === 'kollision' ? STEP_SEARCH : STEP_TIME;
        if (clockT >= wait) {
          if (step() >= length()) {
            clockT = null;
            ctx.clock.pause();
          } else {
            clockT = 0;
            // Die Suche läuft in höchstens rund 40 Sprüngen bis zum Treffer
            goTo(step() + (mode() === 'kollision' && !prefersReducedMotion() ? Math.max(1, Math.ceil(length() / 40)) : mode() === 'kollision' ? length() : 1));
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
        if (!hidden && mode() === 'hash' && p.hp === 'rueck') ctx.set({ rv: '1' });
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
        if (m === 'hash') drawHash(v, r, hashState());
        else if (m === 'kollision') drawCollision(v, r, collisionState());
        else if (m === 'integritaet') drawIntegrity(v, r, integrityState());
        else if (m === 'signatur') drawSign(v, r, signState());
        else if (m === 'zertifikat') drawCert(v, r, certState());
        else if (m === 'passwort') drawPass(v, r, passState());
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
