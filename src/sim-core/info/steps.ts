/**
 * Schritt-Player für Informatik-Simulationen.
 *
 * Ein Algorithmus läuft einmal vollständig in `model.ts` und hält dabei jeden
 * Zwischenstand mit einem `StepRecorder` fest (reine Funktion, testbar). Die
 * Darstellung bekommt die fertige Liste und zeigt mit dem `StepPlayer` einen
 * Schritt nach dem anderen: vor, zurück, Anfang, Ende, Abspielen mit Tempo.
 *
 * Jeder Schritt trägt
 * - den Zustand (z. B. die Zahlenreihe mit Markierungen),
 * - die hervorgehobene Code-Zeile (1-basiert, 0 = keine),
 * - einen Satz in beiden Sprachen (Anzeige und Bildschirmleser),
 * - die Zählerstände bis einschließlich dieses Schritts.
 *
 * Der Player hängt an der gemeinsamen Uhr der Seite: Die Simulation ruft in
 * `tick(dt)` nur `player.advance(dt, tempo)` auf. Pausiert die Seite, ruft
 * niemand `tick` – der Player steht.
 */
import type { Lang } from '../../i18n/config';

/** Zweisprachiger Satz. */
export interface Txt {
  de: string;
  en: string;
}

export function txt(de: string, en: string): Txt {
  return { de, en };
}

export function pickTxt(value: Txt | string, lang: Lang): string {
  return typeof value === 'string' ? value : value[lang];
}

/** Zählerstände. Übliche Namen: comparisons, swaps, assignments. */
export type Counters = Record<string, number>;

export interface Step<S> {
  state: S;
  /** Hervorgehobene Zeile im Code (1-basiert), 0 = keine. */
  line: number;
  text: Txt;
  counters: Counters;
}

/**
 * Sammelt Schritte, während ein Algorithmus läuft.
 *
 * ```ts
 * const rec = new StepRecorder<number[]>(['comparisons', 'swaps']);
 * rec.count('comparisons');
 * rec.emit([...a], 3, txt('Vergleiche …', 'Compare …'));
 * return rec.steps;
 * ```
 *
 * Der Zustand wird so gespeichert, wie er übergeben wird: Felder vorher
 * kopieren, sonst zeigen alle Schritte auf dasselbe Feld.
 */
export class StepRecorder<S> {
  readonly steps: Step<S>[] = [];
  private readonly counters: Counters;
  /** Höchstzahl der Schritte; danach wird nichts mehr aufgezeichnet. */
  readonly limit: number;
  truncated = false;

  constructor(counterNames: readonly string[] = ['comparisons', 'swaps', 'assignments'], limit = 20000) {
    this.counters = {};
    for (const name of counterNames) this.counters[name] = 0;
    this.limit = limit;
  }

  count(name: string, by = 1): void {
    this.counters[name] = (this.counters[name] ?? 0) + by;
  }

  get(name: string): number {
    return this.counters[name] ?? 0;
  }

  /** Aktuelle Zählerstände (Kopie). */
  snapshot(): Counters {
    return { ...this.counters };
  }

  emit(state: S, line: number, text: Txt): void {
    if (this.steps.length >= this.limit) {
      this.truncated = true;
      return;
    }
    this.steps.push({ state, line, text, counters: this.snapshot() });
  }
}

/** Tempo-Stufen in Schritten pro Sekunde (Regler `sp` o. Ä. wählt den Index). */
export const STEP_SPEEDS = [0.5, 1, 2, 4, 8] as const;

/**
 * Zeigt aufgezeichnete Schritte an. Rein (kein DOM, keine Uhr), damit testbar.
 */
export class StepPlayer<S> {
  private list: Step<S>[];
  private i = 0;
  private acc = 0;

  constructor(steps: Step<S>[]) {
    if (steps.length === 0) throw new Error('StepPlayer braucht mindestens einen Schritt');
    this.list = steps;
  }

  /** Neue Schrittliste (z. B. nach neuer Eingabe); springt an den Anfang. */
  load(steps: Step<S>[]): void {
    if (steps.length === 0) throw new Error('StepPlayer braucht mindestens einen Schritt');
    this.list = steps;
    this.i = 0;
    this.acc = 0;
  }

  get steps(): readonly Step<S>[] {
    return this.list;
  }

  get index(): number {
    return this.i;
  }

  get length(): number {
    return this.list.length;
  }

  get step(): Step<S> {
    return this.list[this.i]!;
  }

  get atStart(): boolean {
    return this.i === 0;
  }

  get atEnd(): boolean {
    return this.i === this.list.length - 1;
  }

  /** Anteil des Wegs zum nächsten Schritt (0..1), für ruhige Übergänge. */
  get progress(): number {
    return this.atEnd ? 0 : this.acc;
  }

  /** Springt zu Schritt `index` (wird begrenzt). Gibt zurück, ob sich etwas änderte. */
  goto(index: number): boolean {
    const n = Math.max(0, Math.min(this.list.length - 1, Math.round(index)));
    this.acc = 0;
    if (n === this.i) return false;
    this.i = n;
    return true;
  }

  first(): boolean {
    return this.goto(0);
  }

  last(): boolean {
    return this.goto(this.list.length - 1);
  }

  next(): boolean {
    return this.goto(this.i + 1);
  }

  prev(): boolean {
    return this.goto(this.i - 1);
  }

  /**
   * Läuft `dt` Sekunden mit `stepsPerSecond` weiter. Gibt die Zahl der
   * genommenen Schritte zurück (0, wenn keiner fällig war oder das Ende
   * erreicht ist).
   */
  advance(dt: number, stepsPerSecond: number): number {
    if (this.atEnd || !(dt > 0) || !(stepsPerSecond > 0)) return 0;
    this.acc += dt * stepsPerSecond;
    let taken = 0;
    while (this.acc >= 1 && !this.atEnd) {
      this.acc -= 1;
      this.i++;
      taken++;
    }
    if (this.atEnd) this.acc = 0;
    return taken;
  }

  /** Satz des aktuellen Schritts mit Stand „Schritt 3 von 12“. */
  describe(lang: Lang): string {
    const pos = lang === 'de' ? `Schritt ${this.i + 1} von ${this.list.length}` : `Step ${this.i + 1} of ${this.list.length}`;
    return `${pos}: ${this.step.text[lang]}`;
  }
}

/** Zählernamen in beiden Sprachen (für Zählerfelder). */
export const COUNTER_LABELS: Record<string, Txt> = {
  comparisons: txt('Vergleiche', 'Comparisons'),
  swaps: txt('Vertauschungen', 'Swaps'),
  assignments: txt('Zuweisungen', 'Assignments'),
  shifts: txt('Verschiebungen', 'Shifts'),
  placed: txt('abgelegt', 'Placed'),
  reads: txt('Lesezugriffe', 'Reads'),
  steps: txt('Schritte', 'Steps'),
};

export function counterLabel(name: string, lang: Lang): string {
  return COUNTER_LABELS[name]?.[lang] ?? name;
}
