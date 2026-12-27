/**
 * Automaten-Editor auf der Zeichenfläche: Zustände setzen und verschieben,
 * Start- und Endzustand wählen, Pfeile je Eingabezeichen festlegen.
 *
 * Jede Änderung liefert einen neuen Automaten an `onChange`; die Simulation
 * speichert ihn als Code im Link (`encodeDfa`) und gibt ihn über `setDfa`
 * zurück.
 *
 * Bedienung:
 * - „+ Zustand“ setzt einen Zustand auf den nächsten freien Platz; Ziehen
 *   verschiebt ihn.
 * - Zustand antippen wählt ihn aus. Darunter steht je Zeichen ein Knopf, z. B.
 *   „a → q1“. Knopf antippen, dann den Zielzustand antippen (auch denselben
 *   Zustand für eine Schleife). Danach ist das nächste offene Zeichen dran.
 * - `openArrow` (z. B. aus der Übergangstabelle) wählt Zustand und Zeichen direkt.
 * - Tastatur: Zustände, Knöpfe und das Verschieben sind Ziele für
 *   `ctx.setKeyTargets`.
 */
import type { Lang } from '../../../i18n/config';
import { roundRect, withAlpha } from '../../draw';
import type { KeyTarget } from '../../key-targets';
import type { PointerTarget, Rect, SurfacePointer } from '../../surface';
import type { Theme } from '../../theme';
import { monoFont } from '../style';
import { addState, symbolName, emptyDfa, MAX_STATES, moveState, removeState, setStart, setTarget, stateName, toggleAccept, type Dfa } from './dfa';
import { dfaGeom, drawDfa, layoutDfa, statePx, type DfaDrawOptions, type DfaGeom, type DfaLayout } from './draw';

/** Ausgaben an den Übergängen (Mealy-Automat); die Simulation speichert sie selbst. */
export interface EditorOutputs {
  /** Namen der Ausgabezeichen. Die leere Ausgabe (ε) kommt als Knopf dazu. */
  labels(): readonly string[];
  get(from: number, sym: number): number | null;
  set(from: number, sym: number, out: number | null): void;
  /** Zustand `i` wird gelöscht (vor `onChange`). */
  removeState(i: number): void;
}

export interface DfaEditorOptions {
  lang: Lang;
  /** Mit Ausgaben: Beschriftung „Eingabe / Ausgabe“, keine Endzustände. */
  outputs?: EditorOutputs;
  /** Namen der Zustände (sonst q0, q1, …). */
  stateName?: (i: number) => string;
  /** Eigener Name je Eingabezeichen. */
  symbolName?: (c: string) => string;
  onChange(d: Dfa): void;
  requestRender(): void;
  announce(text: string): void;
}

type Tool = 'add' | 'start' | 'accept' | 'delete' | 'cut' | 'done';
type Hit =
  | { k: 'state'; i: number; rect: Rect }
  | { k: 'tool'; tool: Tool; rect: Rect; label: string }
  | { k: 'sym'; s: number; rect: Rect; label: string }
  | { k: 'out'; o: number | null; from: number; s: number; rect: Rect; label: string }
  | { k: 'pick'; i: number; rect: Rect }
  | { k: 'edge'; from: number; sym: number; rect: Rect };

const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

export class DfaEditor {
  /** Nur Pfeile bearbeiten (Zustände, Start und Ende sind vorgegeben). */
  arrowsOnly = false;
  /** Nur zeigen (während eines Tests): keine Werkzeuge. */
  locked = false;
  /** Zusätzliche Hervorhebung beim Testen eines Wortes. */
  mark: Pick<DfaDrawOptions, 'current' | 'active' | 'currentSeries'> = {};
  selected: number | null = null;
  /** Zeichen, für das gerade ein Ziel gesucht wird. */
  armed: number | null = null;
  /** Zuletzt gesetzter Pfeil (für die Wahl der Ausgabe). */
  private last: { from: number; sym: number } | null = null;

  private d: Dfa = emptyDfa('ab');
  private gm: DfaGeom = { x: 0, y: 0, u: 10, r: 20 };
  private lay: DfaLayout | null = null;
  private area: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private hits: Hit[] = [];
  private down: { hit: Hit | null; x: number; y: number; moved: boolean } | null = null;
  private drag: { i: number; dx: number; dy: number; x: number; y: number } | null = null;

  constructor(private readonly opts: DfaEditorOptions) {}

  private t(de: string, en: string): string {
    return this.opts.lang === 'de' ? de : en;
  }

  private sym(k: number): string {
    const c = this.d.alphabet[k] ?? '';
    return this.opts.symbolName?.(c) ?? symbolName(c, this.opts.lang);
  }

  private name(i: number): string {
    return this.opts.stateName?.(i) ?? stateName(i);
  }

  private outName(from: number, sym: number): string {
    const o = this.opts.outputs;
    const k = o?.get(from, sym);
    return k === null || k === undefined ? 'ε' : (o!.labels()[k] ?? 'ε');
  }

  /** Pfeil, dessen Ausgabe gerade gewählt werden kann. */
  private outputArrow(): { from: number; sym: number } | null {
    const i = this.selected;
    if (i === null || !this.opts.outputs) return null;
    if (this.armed !== null && this.d.delta[i]?.[this.armed] !== null) return { from: i, sym: this.armed };
    const l = this.last;
    return l && l.from === i && this.d.delta[i]?.[l.sym] !== null && this.d.delta[i]?.[l.sym] !== undefined ? l : null;
  }

  setDfa(d: Dfa): void {
    this.d = d;
    if (this.selected !== null && this.selected >= d.states.length) this.reset();
  }

  reset(): void {
    this.selected = null;
    this.armed = null;
    this.drag = null;
    this.down = null;
    this.last = null;
  }

  /** Pfeil zum Bearbeiten wählen (z. B. aus der Tabelle). */
  openArrow(state: number, sym: number): void {
    if (!this.d.states[state]) return;
    this.selected = state;
    this.armed = sym;
    this.opts.announce(this.hint());
    this.opts.requestRender();
  }

  /** Höhe der Knopfleiste mit Hinweiszeile. */
  static barHeight(compact: boolean, rows = 2): number {
    return (compact ? 49 : 37) * rows + 24;
  }

  private change(d: Dfa): void {
    this.d = d;
    this.opts.onChange(d);
  }

  private tap(h: Hit | null): void {
    if (!h) {
      this.selected = null;
      this.armed = null;
      return;
    }
    if (h.k === 'state') this.tapState(h.i);
    else if (h.k === 'pick') this.tapState(h.i);
    else if (h.k === 'sym') this.armed = this.armed === h.s ? null : h.s;
    else if (h.k === 'edge') {
      this.selected = h.from;
      this.armed = h.sym;
    } else if (h.k === 'out') {
      this.last = { from: h.from, sym: h.s };
      this.opts.outputs!.set(h.from, h.s, h.o);
      this.opts.announce(h.label);
      return;
    } else this.useTool(h.tool);
    if (h.k !== 'state' && h.k !== 'pick' && this.armed !== null) this.opts.announce(this.hint());
  }

  private tapState(i: number): void {
    const { selected: from, armed: sym } = this;
    if (from === null || sym === null) {
      this.selected = i;
      // Beim ersten Antippen gleich das erste offene Zeichen anbieten
      const open = this.d.delta[i]!.indexOf(null);
      this.armed = open >= 0 && this.selected === from ? open : null;
      this.opts.announce(this.stateLabel(i));
      return;
    }
    const next = setTarget(this.d, from, sym, i);
    const open = next.delta[from]!.indexOf(null);
    // Mit Ausgaben bleibt der neue Pfeil gewählt, damit seine Ausgabe folgen kann
    this.armed = open >= 0 && !this.opts.outputs ? open : null;
    this.last = { from, sym };
    this.opts.announce(this.t(`Pfeil ${this.sym(sym)} von ${this.name(from)} nach ${this.name(i)}`, `Arrow ${this.sym(sym)} from ${this.name(from)} to ${this.name(i)}`));
    this.change(next);
  }

  private useTool(tool: Tool): void {
    const i = this.selected;
    if (tool === 'add') {
      const next = addState(this.d);
      if (!next) {
        this.opts.announce(this.t('Mehr Zustände passen nicht.', 'No room for more states.'));
        return;
      }
      this.selected = next.states.length - 1;
      this.armed = null;
      this.opts.announce(this.t(`Zustand ${this.name(this.selected)} hinzugefügt`, `State ${this.name(this.selected)} added`));
      this.change(next);
    } else if (i === null) return;
    else if (tool === 'start') this.change(setStart(this.d, i));
    else if (tool === 'accept') this.change(toggleAccept(this.d, i));
    else if (tool === 'delete') {
      this.reset();
      this.opts.announce(this.t(`Zustand ${this.name(i)} gelöscht, spätere Nummern rücken auf`, `State ${this.name(i)} deleted, later numbers move up`));
      this.opts.outputs?.removeState(i);
      this.change(removeState(this.d, i));
    } else if (tool === 'cut' && this.armed !== null) {
      const s = this.armed;
      this.armed = null;
      this.change(setTarget(this.d, i, s, null));
    } else if (tool === 'done') this.reset();
  }

  hint(): string {
    const i = this.selected;
    if (i !== null && this.armed !== null) {
      const c = this.sym(this.armed);
      return this.t(`${this.name(i)}, Zeichen ${c}: Zielzustand antippen (auch ${this.name(i)} selbst).`, `${this.name(i)}, symbol ${c}: tap the target state (even ${this.name(i)} itself).`);
    }
    if (i !== null && this.outputArrow()) return this.t(`Ausgabe wählen oder das nächste Zeichen antippen.`, `Choose the output or tap the next symbol.`);
    if (i !== null) return this.t(`${this.name(i)} gewählt: unten ein Zeichen antippen, dann das Ziel.`, `${this.name(i)} selected: tap a symbol below, then the target.`);
    if (!this.d.states.length) return this.t('Beginne mit „+ Zustand“.', 'Start with “+ State”.');
    return this.arrowsOnly ? this.t('Zustand antippen, um seine Pfeile festzulegen.', 'Tap a state to set its arrows.') : this.t('Zustand antippen zum Bearbeiten, ziehen zum Verschieben.', 'Tap a state to edit it, drag to move it.');
  }

  /* ------------------------------- Zeichnen ------------------------------ */

  draw(g: CanvasRenderingContext2D, r: Rect, th: Theme, compact: boolean): void {
    this.area = r;
    this.hits = [];
    const barH = this.locked ? 0 : DfaEditor.barHeight(compact, (this.arrowsOnly ? 1 : 2) + (this.opts.outputs ? 1 : 0));
    const board: Rect = { x: r.x, y: r.y, w: r.w, h: r.h - barH };
    g.save();
    roundRect(g, board.x, board.y, board.w, board.h, 10);
    g.fillStyle = withAlpha(th.text, th.dark ? 0.035 : 0.018);
    g.fill();
    g.strokeStyle = withAlpha(th.text, 0.16);
    g.lineWidth = 1;
    g.stroke();
    g.restore();

    // Leere Fläche: blasser erster Zustand als Platzhalter
    if (!this.d.states.length && !this.locked) {
      const cx = board.x + board.w / 2;
      const cy = board.y + board.h / 2;
      const rr = 26;
      g.save();
      g.strokeStyle = th.muted;
      g.fillStyle = th.muted;
      g.lineWidth = 1.5;
      g.setLineDash([5, 5]);
      g.beginPath();
      g.arc(cx, cy, rr, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
      g.beginPath();
      g.moveTo(cx - rr - 34, cy);
      g.lineTo(cx - rr - 8, cy);
      g.stroke();
      g.beginPath();
      g.moveTo(cx - rr - 3, cy);
      g.lineTo(cx - rr - 12, cy - 5);
      g.lineTo(cx - rr - 12, cy + 5);
      g.closePath();
      g.fill();
      g.font = monoFont(15, 600);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('q0', cx, cy + 1);
      g.font = `400 13px ${th.font}`;
      g.fillText(this.t('So sieht dein erster Zustand aus.', 'Your first state will look like this.'), cx, cy + rr + 22);
      g.restore();
    }

    this.gm = dfaGeom({ x: board.x + 2, y: board.y + 2, w: board.w - 4, h: board.h - 4 });
    let shown = this.d;
    if (this.drag) shown = moveState(this.d, this.drag.i, (this.drag.x - this.drag.dx - this.gm.x) / this.gm.u, (this.drag.y - this.drag.dy - this.gm.y) / this.gm.u);
    g.save();
    g.font = monoFont(14, 600);
    this.lay = layoutDfa(
      shown,
      this.gm,
      (s) => g.measureText(s).width,
      (k) => this.sym(k),
      board,
      undefined,
      this.opts.outputs ? (from, syms) => syms.map((k) => `${this.sym(k)} / ${this.outName(from, k)}`).join('\n') : undefined,
    );
    g.restore();
    for (const e of this.lay.edges) {
      const l = e.label;
      this.hits.push({ k: 'edge', from: e.from, sym: e.syms[0]!, rect: { x: l.x - 6, y: l.y - 8, w: l.w + 12, h: l.h + 16 } });
    }
    const pad = Math.max(3, 23.5 - this.gm.r);
    this.lay.centers.forEach((p, i) => this.hits.push({ k: 'state', i, rect: { x: p.x - this.gm.r - pad, y: p.y - this.gm.r - pad, w: 2 * (this.gm.r + pad), h: 2 * (this.gm.r + pad) } }));
    const act = this.selected !== null && this.armed !== null && this.d.delta[this.selected]?.[this.armed] !== null ? { from: this.selected, sym: this.armed } : null;
    const labels = this.opts.stateName ? shown.states.map((_, i) => this.name(i)) : undefined;
    drawDfa(g, th, shown, this.lay, { mono: monoFont(14, 600).replace(/^.*?px /, ''), selected: this.selected, targets: this.armed !== null, active: act, currentSeries: act ? 4 : 0, stateLabels: labels, ...this.mark });
    if (!this.locked) this.drawBar(g, { x: r.x, y: board.y + board.h, w: r.w, h: barH }, th, compact);
  }

  private drawBar(g: CanvasRenderingContext2D, r: Rect, th: Theme, compact: boolean): void {
    const h = compact ? 46 : 34;
    const i = this.selected;
    g.save();
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    let size = 13;
    const hint = this.hint();
    do g.font = `500 ${size}px ${th.font}`;
    while (g.measureText(hint).width > r.w - 4 && (size -= 0.5) >= 11);
    g.fillStyle = this.armed !== null ? th.series[4]! : th.muted;
    g.fillText(hint, r.x + 2, r.y + 12, r.w - 4);
    const button = (rect: Rect, label: string, o: { on?: boolean; warn?: boolean; mono?: boolean; accent?: number }) => {
      const col = th.series[o.accent ?? 0]!;
      roundRect(g, rect.x, rect.y, rect.w, rect.h, 8);
      g.fillStyle = withAlpha(col, o.on ? (th.dark ? 0.42 : 0.26) : th.dark ? 0.18 : 0.08);
      g.fill();
      g.strokeStyle = withAlpha(col, o.on ? 1 : 0.55);
      g.lineWidth = o.on ? 2.2 : 1;
      g.stroke();
      g.fillStyle = o.warn ? th.series[1]! : th.text;
      let fs = 13.5;
      do g.font = o.mono ? monoFont(fs, 600) : `600 ${fs}px ${th.font}`;
      while (g.measureText(label).width > rect.w - 8 && (fs -= 0.5) >= 11);
      g.textAlign = 'center';
      g.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, rect.w - 6);
    };
    const row = (y: number, items: { w: number; draw: (rect: Rect) => void }[]) => {
      const gap = 5;
      const sum = items.reduce((s, q) => s + q.w, 0);
      const k = Math.min(compact ? 170 : 118, (r.w - gap * (items.length - 1)) / sum);
      let x = r.x;
      for (const q of items) {
        q.draw({ x, y, w: q.w * k, h });
        x += q.w * k + gap;
      }
    };
    const y1 = r.y + 24;
    const tool = (t: Tool, text: string, label: string, w: number, o: Parameters<typeof button>[2] = {}) => ({
      w,
      draw: (rect: Rect) => {
        button(rect, text, o);
        this.hits.push({ k: 'tool', tool: t, rect, label });
      },
    });
    const s = i === null ? null : this.d.states[i];
    const tools: { w: number; draw: (rect: Rect) => void }[] = [];
    if (!this.arrowsOnly) {
      if (this.d.states.length < MAX_STATES) tools.push(tool('add', this.t('+ Zustand', '+ State'), this.t('Zustand hinzufügen', 'Add a state'), 1));
      if (i !== null && s) {
        const n = this.name(i);
        tools.push(tool('start', 'Start', this.t(`${n} als Startzustand`, `Make ${n} the start state`), 0.8, { on: this.d.start === i }));
        if (!this.opts.outputs) tools.push(tool('accept', this.t('Endzustand', 'Accepting'), this.t(`${n}: Endzustand an oder aus`, `${n}: accepting on or off`), 1.1, { on: s.accept }));
        tools.push(tool('delete', this.t('Löschen', 'Delete'), this.t(`${n} löschen`, `Delete ${n}`), 0.9, { warn: true, accent: 1 }));
      }
    }
    if (tools.length) row(y1, tools);
    const y2 = this.arrowsOnly ? y1 : y1 + h + 3;
    if (i !== null && s) {
      const syms = this.d.alphabet.map((_, k) => {
        const c = this.sym(k);
        const to = this.d.delta[i]![k] ?? null;
        const out = this.opts.outputs && to !== null ? ` / ${this.outName(i, k)}` : '';
        const text = `${c} → ${to === null ? '?' : this.name(to)}${out}`;
        const label =
          to === null
            ? this.t(`Pfeil ${c} von ${this.name(i)}: noch keiner`, `Arrow ${c} from ${this.name(i)}: none yet`)
            : this.t(`Pfeil ${c} von ${this.name(i)} nach ${this.name(to)}`, `Arrow ${c} from ${this.name(i)} to ${this.name(to)}`) + (out ? this.t(`, Ausgabe ${this.outName(i, k)}`, `, output ${this.outName(i, k)}`) : '');
        return {
          w: 1,
          draw: (rect: Rect) => {
            button(rect, text, { on: this.armed === k, mono: true, accent: 4 });
            this.hits.push({ k: 'sym', s: k, rect, label });
          },
        };
      });
      if (this.armed !== null && this.d.delta[i]![this.armed] !== null) syms.push(tool('cut', this.t('Pfeil weg', 'Remove'), this.t('Diesen Pfeil löschen', 'Delete this arrow'), 1, { warn: true, accent: 1 }));
      if (this.arrowsOnly) syms.push(tool('done', this.t('Fertig', 'Done'), this.t('Auswahl aufheben', 'Clear selection'), 0.8));
      row(y2, syms);
      const a = this.outputArrow();
      if (a) {
        const y3 = y2 + h + 3;
        const now = this.opts.outputs!.get(a.from, a.sym);
        const what = `${this.name(a.from)}, ${this.sym(a.sym)}`;
        row(
          y3,
          [null, ...this.opts.outputs!.labels().map((_, k) => k)].map((o) => {
            const name = o === null ? 'ε' : this.opts.outputs!.labels()[o]!;
            const label = this.t(`Ausgabe ${name} für ${what}`, `Output ${name} for ${what}`);
            return {
              w: 1,
              draw: (rect: Rect) => {
                button(rect, this.t(`Ausgabe ${name}`, `Output ${name}`), { on: now === o, accent: 2 });
                this.hits.push({ k: 'out', o, from: a.from, s: a.sym, rect, label });
              },
            };
          }),
        );
      }
    } else if (this.d.states.length) {
      // Ohne Auswahl: Zustände auch als Knöpfe wählbar
      row(
        y2,
        this.d.states.map((_, k) => ({
          w: 0.6,
          draw: (rect: Rect) => {
            button(rect, this.name(k), {});
            this.hits.push({ k: 'pick', i: k, rect });
          },
        })),
      );
    }
    g.restore();
  }

  /* ------------------------------- Zeiger ------------------------------ */

  private hitAt(x: number, y: number): Hit | null {
    let best: Hit | null = null;
    let bestD = Infinity;
    for (const h of this.hits) {
      if (h.k !== 'state' || !inside(h.rect, x, y)) continue;
      const d = Math.hypot(h.rect.x + h.rect.w / 2 - x, h.rect.y + h.rect.h / 2 - y);
      if (d < bestD) {
        bestD = d;
        best = h;
      }
    }
    if (best) return best;
    // Während ein Ziel gesucht wird, stören die Beschriftungen nicht
    return this.hits.find((h) => h.k !== 'state' && !(h.k === 'edge' && this.armed !== null) && inside(h.rect, x, y)) ?? null;
  }

  pointer(on: () => boolean, setCursor?: (c: string) => void): PointerTarget {
    return {
      contains: (x, y) => on() && (inside(this.area, x, y) || !!this.drag),
      pointerDown: (p: SurfacePointer) => {
        if (!on()) return false;
        const hit = this.hitAt(p.px, p.py);
        // Auf freier Fläche bleibt am Handy das Scrollen der Seite möglich
        if (!hit && p.type === 'touch' && this.selected === null) return false;
        this.down = { hit, x: p.px, y: p.py, moved: false };
        return true;
      },
      pointerMove: (p: SurfacePointer) => {
        const d = this.down;
        if (!d) return;
        if (!d.moved && Math.hypot(p.px - d.x, p.py - d.y) > 7) {
          d.moved = true;
          const c = d.hit?.k === 'state' && !this.arrowsOnly ? this.lay?.centers[d.hit.i] : null;
          if (d.hit?.k === 'state' && c) this.drag = { i: d.hit.i, dx: d.x - c.x, dy: d.y - c.y, x: p.px, y: p.py };
        }
        if (this.drag) {
          this.drag.x = p.px;
          this.drag.y = p.py;
          this.opts.requestRender();
        }
      },
      pointerUp: () => {
        const d = this.down;
        const g = this.drag;
        this.down = null;
        this.drag = null;
        if (g) this.change(moveState(this.d, g.i, (g.x - g.dx - this.gm.x) / this.gm.u, (g.y - g.dy - this.gm.y) / this.gm.u));
        else if (d && !d.moved) this.tap(d.hit);
        this.opts.requestRender();
      },
      hover: (p) => {
        const h = p && on() ? this.hitAt(p.px, p.py) : null;
        setCursor?.(!h ? '' : h.k === 'state' && this.armed === null ? 'grab' : 'pointer');
      },
      wheel: () => false,
    };
  }

  /* ------------------------------ Tastatur ----------------------------- */

  stateLabel(i: number): string {
    const s = this.d.states[i]!;
    const bits = [this.t(`Zustand ${this.name(i)}`, `State ${this.name(i)}`)];
    if (this.d.start === i) bits.push('Start');
    if (s.accept) bits.push(this.t('Endzustand', 'accepting'));
    const out = (k: number) => (this.opts.outputs ? this.t(`, Ausgabe ${this.outName(i, k)}`, `, output ${this.outName(i, k)}`) : '');
    this.d.delta[i]!.forEach((t, k) => t !== null && bits.push(this.t(`${this.sym(k)} nach ${this.name(t)}`, `${this.sym(k)} to ${this.name(t)}`) + out(k)));
    return bits.join(', ');
  }

  keyTargets(): KeyTarget[] {
    const run = (f: () => void) => () => {
      f();
      this.opts.requestRender();
    };
    const out: KeyTarget[] = [];
    for (const h of this.hits) {
      if (h.k === 'state') out.push({ id: `dfa-state-${h.i}`, label: this.stateLabel(h.i), rect: h.rect, activate: run(() => this.tap(h)) });
      else if (h.k === 'tool') out.push({ id: `dfa-tool-${h.tool}`, label: h.label, rect: h.rect, activate: run(() => this.tap(h)) });
      else if (h.k === 'sym') out.push({ id: `dfa-sym-${h.s}`, label: h.label, rect: h.rect, activate: run(() => this.tap(h)) });
      else if (h.k === 'out') out.push({ id: `dfa-out-${h.o ?? 'e'}`, label: h.label, rect: h.rect, activate: run(() => this.tap(h)) });
    }
    const i = this.selected;
    const s = i === null ? null : this.d.states[i];
    if (i !== null && s && !this.arrowsOnly) {
      const c = this.lay ? statePx(this.gm, s) : { x: 0, y: 0 };
      const rect: Rect = { x: c.x - this.gm.r - 3, y: c.y - this.gm.r - 3, w: 2 * this.gm.r + 6, h: 2 * this.gm.r + 6 };
      for (const [id, de, en, dx, dy] of [
        ['l', 'nach links', 'left', -1, 0],
        ['r', 'nach rechts', 'right', 1, 0],
        ['u', 'nach oben', 'up', 0, -1],
        ['d', 'nach unten', 'down', 0, 1],
      ] as const)
        out.push({ id: `dfa-move-${id}`, label: this.t(`${this.name(i)} ${de} schieben`, `Move ${this.name(i)} ${en}`), rect, activate: run(() => this.change(moveState(this.d, i, s.x + dx, s.y + dy))) });
    }
    return out;
  }
}
