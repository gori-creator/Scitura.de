/**
 * Schaltungs-Editor auf der Zeichenfläche: Bauteile aus der Palette setzen,
 * verschieben, mit Leitungen verbinden, Schalter umlegen.
 *
 * Jede Änderung liefert eine neue Schaltung an `onChange`; die Simulation
 * speichert sie als Code im Link (`encodeCircuit`) und gibt sie über
 * `setCircuit` zurück. Der Editor rechnet nur die Signale für die Anzeige.
 *
 * Bedienung:
 * - Palette antippen (freie Stelle) oder auf die Fläche ziehen.
 * - Leitung: vom Ausgang zum Eingang ziehen (oder umgekehrt) oder beide
 *   nacheinander antippen. Belegten Eingang antippen löst die Leitung, daran
 *   ziehen steckt sie um.
 * - Schalter antippen legt ihn um; Gatter antippen wählt es aus (Knöpfe:
 *   verschieben, Zahl der Eingänge, löschen). Auf die Palette ziehen löscht.
 * - Tastatur: Palette, Bauteile, Anschlüsse und Knöpfe sind Ziele für
 *   `ctx.setKeyTargets`.
 */
import type { Lang } from '../../../i18n/config';
import { roundRect, withAlpha } from '../../draw';
import type { KeyTarget } from '../../key-targets';
import type { PointerTarget, Rect, SurfacePointer } from '../../surface';
import type { Theme } from '../../theme';
import type { Txt } from '../steps';
import { drawCircuit, drawNodeIcon, gridGeom, inPin, nodeRect, outPin, strokeSignal, toPx, type CircuitGeom, type SymbolStyle } from './draw';
import {
  addNode,
  connect,
  defaultArity,
  disconnect,
  emptyCircuit,
  evaluate,
  GRID_H,
  GRID_W,
  isGate,
  isMultiInput,
  MAX_INPUTS,
  MAX_NODES,
  MAX_OUTPUTS,
  moveNode,
  nodeName,
  nodeSize,
  removeNode,
  setArity,
  type Circuit,
  type NodeType,
  type Signal,
} from './logic';

/** Namen der Bauteile (Palette, Bildschirmleser, Meldungen). */
export const NODE_LABEL: Record<NodeType, Txt> = {
  in: { de: 'Schalter', en: 'switch' },
  out: { de: 'Lampe', en: 'lamp' },
  and: { de: 'UND', en: 'AND' },
  or: { de: 'ODER', en: 'OR' },
  not: { de: 'NICHT', en: 'NOT' },
  xor: { de: 'XOR', en: 'XOR' },
  nand: { de: 'NAND', en: 'NAND' },
  nor: { de: 'NOR', en: 'NOR' },
  xnor: { de: 'XNOR', en: 'XNOR' },
};

export interface CircuitEditorOptions {
  lang: Lang;
  onChange(c: Circuit): void;
  /** Schalter Nr. `k` (0 = A) umlegen. */
  onToggle(k: number): void;
  requestRender(): void;
  /** Meldung vorlesen (Live-Region). */
  announce?(text: string): void;
}

type ToolAction = 'left' | 'right' | 'up' | 'down' | 'less' | 'more' | 'delete' | 'done' | 'cancel';

type Hit =
  { k: 'pal'; rect: Rect; type: NodeType } | { k: 'tool'; rect: Rect; action: ToolAction; label: string } | { k: 'node'; rect: Rect; i: number } | { k: 'outPin'; rect: Rect; i: number } | { k: 'inPin'; rect: Rect; i: number; pin: number };

type Pending = { from: number } | { to: number; pin: number };
type Drag = { kind: 'new'; type: NodeType; x: number; y: number } | { kind: 'node'; i: number; dx: number; dy: number; x: number; y: number } | { kind: 'wire'; end: Pending; x: number; y: number };

const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

export class CircuitEditor {
  private c: Circuit = emptyCircuit();
  private inputs: readonly number[] = [];
  private selected: number | null = null;
  private pending: Pending | null = null;
  private drag: Drag | null = null;
  private down: { hit: Hit | null; x: number; y: number; moved: boolean } | null = null;
  private hits: Hit[] = [];
  private area: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private board: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private pal: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private gm: CircuitGeom = { x: 0, y: 0, u: 10 };
  private message: { text: string; bad: boolean } | null = null;
  /** Bauteile in der Palette. */
  palette: readonly NodeType[] = ['in', 'and', 'or', 'not', 'xor', 'nand', 'nor', 'out'];
  style: SymbolStyle = 'iec';
  /** Nur ansehen und Schalter umlegen (z. B. während des Ablaufs). */
  readOnly = false;
  /** Signale statt der eigenen Auswertung (Schritt für Schritt), sonst `null`. */
  values: readonly Signal[] | null = null;
  /** Gerade ausgewertetes Bauteil. */
  active: number | null = null;
  /** Text in der leeren Fläche. */
  emptyText: Txt = { de: 'Bauteile oben antippen oder hierher ziehen', en: 'Tap the parts above or drag them here' };

  constructor(private readonly opts: CircuitEditorOptions) {}

  private t(de: string, en: string): string {
    return this.opts.lang === 'de' ? de : en;
  }

  setCircuit(c: Circuit, inputs: readonly number[]): void {
    if (c.nodes.length !== this.c.nodes.length) {
      this.pending = null;
      if (this.selected !== null && this.selected >= c.nodes.length) this.selected = null;
    }
    this.c = c;
    this.inputs = inputs;
  }

  get circuit(): Circuit {
    return this.c;
  }
  get selection(): number | null {
    return this.selected;
  }

  /** Auswahl, begonnene Leitung und Meldung verwerfen (z. B. beim Wechsel der Ansicht). */
  reset(): void {
    this.selected = null;
    this.pending = null;
    this.drag = null;
    this.down = null;
    this.message = null;
  }

  private say(text: string, bad = false): void {
    this.message = { text, bad };
    this.opts.announce?.(text);
  }

  private change(c: Circuit): void {
    this.c = c;
    this.opts.onChange(c);
    this.opts.requestRender();
  }

  /* ------------------------------ Aktionen ----------------------------- */

  add(type: NodeType, near?: { x: number; y: number }): void {
    if (this.readOnly) return;
    const r = addNode(this.c, type, near);
    if (r.problem) {
      this.say(
        r.problem === 'full'
          ? this.t(`Mehr als ${MAX_NODES} Bauteile passen nicht auf die Fläche.`, `No more than ${MAX_NODES} parts fit on the board.`)
          : r.problem === 'inputs'
            ? this.t(`Höchstens ${MAX_INPUTS} Schalter: Die Tafel hätte sonst zu viele Zeilen.`, `At most ${MAX_INPUTS} switches: otherwise the table would have too many rows.`)
            : this.t(`Höchstens ${MAX_OUTPUTS} Lampen.`, `At most ${MAX_OUTPUTS} lamps.`),
        true,
      );
      return;
    }
    this.message = null;
    this.selected = isGate(type) ? r.index : null;
    this.change(r.circuit);
  }

  link(from: number, to: number, pin: number): void {
    this.pending = null;
    const r = connect(this.c, from, to, pin);
    if (r.problem) {
      this.say(
        r.problem === 'loop'
          ? this.t('Diese Leitung würde einen Kreis schließen. Rückkopplung gehört zu Speicherschaltungen.', 'This wire would close a loop. Feedback belongs to memory circuits.')
          : this.t('Eine Leitung verbindet immer einen Ausgang mit einem Eingang.', 'A wire always connects an output to an input.'),
        true,
      );
      return;
    }
    this.message = null;
    this.change(r.circuit);
  }

  private firstPin(i: number): number {
    const n = this.c.nodes[i]!;
    const open = n.src.indexOf(null);
    return open >= 0 ? open : n.src.length === 1 ? 0 : -1;
  }

  /** Offene Leitung mit einem Bauteil oder Anschluss beenden. */
  private finish(end: Pending, h: Hit | null): void {
    this.pending = null;
    if (!h || (h.k !== 'inPin' && h.k !== 'outPin' && h.k !== 'node')) return;
    if ('from' in end) {
      if (h.k === 'inPin') this.link(end.from, h.i, h.pin);
      else if (h.i !== end.from) {
        const n = this.c.nodes[h.i]!;
        const pin = n.type === 'in' ? -1 : this.firstPin(h.i);
        if (n.type === 'in') this.say(this.t('Ein Schalter hat keinen Eingang.', 'A switch has no input.'), true);
        else if (pin < 0) this.say(this.t('Alle Eingänge sind belegt. Tippe den Eingang an, den du ersetzen willst.', 'All inputs are taken. Tap the input you want to replace.'), true);
        else this.link(end.from, h.i, pin);
      }
    } else if (h.k === 'outPin' || (h.k === 'node' && h.i !== end.to)) this.link(h.i, end.to, end.pin);
    else if (h.k === 'inPin' && !(h.i === end.to && h.pin === end.pin)) this.say(this.t('Zwei Eingänge lassen sich nicht verbinden. Beginne an einem Ausgang.', 'Two inputs cannot be connected. Start at an output.'), true);
  }

  private tap(h: Hit | null): void {
    if (!h) {
      this.pending = null;
      this.selected = null;
      this.message = null;
      return;
    }
    if (h.k === 'tool') return this.tool(h.action);
    if (h.k === 'node' && this.c.nodes[h.i]!.type === 'in' && !(this.pending && 'to' in this.pending)) {
      this.pending = null;
      this.message = null;
      this.selected = this.readOnly ? null : h.i;
      const k = this.c.nodes.slice(0, h.i).filter((n) => n.type === 'in').length;
      this.opts.onToggle(k);
      return;
    }
    if (this.readOnly) return;
    if (h.k === 'pal') return this.add(h.type);
    if (this.pending) return this.finish(this.pending, h);
    this.message = null;
    if (h.k === 'node') this.selected = this.selected === h.i ? null : h.i;
    else if (h.k === 'outPin') {
      this.selected = null;
      this.pending = { from: h.i };
    } else if (this.c.nodes[h.i]!.src[h.pin] !== null) {
      this.change(disconnect(this.c, h.i, h.pin));
      this.say(this.t('Leitung gelöst.', 'Wire removed.'));
    } else {
      this.selected = null;
      this.pending = { to: h.i, pin: h.pin };
    }
  }

  private tool(a: ToolAction): void {
    const i = this.selected;
    if (a === 'cancel') {
      this.pending = null;
      return;
    }
    if (i === null || !this.c.nodes[i]) return;
    const n = this.c.nodes[i]!;
    if (a === 'done') this.selected = null;
    else if (a === 'delete') this.remove(i);
    else if (a === 'less' || a === 'more') this.change(setArity(this.c, i, n.src.length + (a === 'more' ? 1 : -1)));
    else {
      const [dx, dy] = a === 'left' ? [-1, 0] : a === 'right' ? [1, 0] : a === 'up' ? [0, -1] : [0, 1];
      // belegte Stellen überspringen
      for (let k = 1; k <= 8; k++) {
        const next = moveNode(this.c, i, n.x + dx * k, n.y + dy * k);
        if (next) {
          this.change(next);
          break;
        }
      }
    }
  }

  remove(i: number): void {
    this.selected = null;
    this.pending = null;
    this.message = null;
    this.change(removeNode(this.c, i));
  }

  /* ------------------------------ Zeichnen ----------------------------- */

  /** Höhe der Palette bei einer Breite (zwei Reihen auf schmalen Bühnen). */
  paletteHeight(w: number): number {
    const p = this.palGrid(w);
    return p.rows * p.h + (p.rows - 1) * 6;
  }
  private palGrid(w: number): { cols: number; rows: number; h: number } {
    const n = this.palette.length;
    const cols = w / n >= 62 ? n : n <= 4 ? n : Math.ceil(n / 2);
    return { cols, rows: Math.ceil(n / cols), h: w < 560 ? 44 : 46 };
  }

  draw(g: CanvasRenderingContext2D, r: Rect, th: Theme): void {
    this.hits = [];
    this.area = r;
    const compact = r.w < 560;
    // Palette
    const ph = this.readOnly ? 0 : this.paletteHeight(r.w);
    this.pal = { x: r.x, y: r.y, w: r.w, h: ph };
    if (ph) this.drawPalette(g, th);
    // Leiste: Werkzeuge oder Hinweis
    const barH = compact ? 40 : 34;
    const barY = r.y + ph + (ph ? 6 : 0);
    this.board = { x: r.x, y: barY + barH + 4, w: r.w, h: r.y + r.h - barY - barH - 4 };
    this.drawBar(g, { x: r.x, y: barY, w: r.w, h: barH }, th, compact);
    // Fläche
    const b = this.board;
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, 10);
    g.fillStyle = withAlpha(th.text, th.dark ? 0.04 : 0.02);
    g.fill();
    g.strokeStyle = th.grid;
    g.lineWidth = 1;
    g.stroke();
    g.restore();
    this.gm = gridGeom({ x: b.x + 4, y: b.y + 4, w: b.w - 8, h: b.h - 8 });
    if (!this.readOnly) this.drawDots(g, th);
    let shown = this.c;
    const d = this.drag;
    if (d?.kind === 'node') {
      const want = this.dragSpot(d);
      const m = moveNode(this.c, d.i, want.x, want.y);
      if (m) shown = m;
    }
    const values = this.values ?? evaluate(shown, this.inputs);
    drawCircuit(g, th, this.gm, shown, { style: this.style, values, selected: this.selected, active: this.active });
    this.collectHits(shown);
    if (!shown.nodes.length) {
      g.save();
      g.fillStyle = th.muted;
      g.font = `500 14px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(this.emptyText[this.opts.lang], b.x + b.w / 2, b.y + b.h / 2, b.w - 20);
      g.restore();
    }
    this.drawPins(g, th, shown);
    if (d) this.drawDrag(g, th, d);
  }

  private drawPalette(g: CanvasRenderingContext2D, th: Theme): void {
    const { cols, h } = this.palGrid(this.pal.w);
    const gap = 6;
    const w = (this.pal.w - gap * (cols - 1)) / cols;
    this.palette.forEach((type, k) => {
      const rect: Rect = { x: this.pal.x + (k % cols) * (w + gap), y: this.pal.y + Math.floor(k / cols) * (h + gap), w, h };
      roundRect(g, rect.x, rect.y, rect.w, rect.h, 8);
      g.fillStyle = withAlpha(th.text, th.dark ? 0.07 : 0.035);
      g.fill();
      g.strokeStyle = withAlpha(th.text, 0.22);
      g.lineWidth = 1;
      g.stroke();
      const label = NODE_LABEL[type][this.opts.lang];
      const fs = w < 74 ? 11.5 : 13;
      g.font = `600 ${fs}px ${th.font}`;
      const tw = g.measureText(label).width;
      const iw = type === 'in' ? 30 : type === 'out' ? 24 : 24;
      const ih = type === 'in' ? 22 : 24;
      const beside = w >= tw + iw + 34;
      const ix = beside ? rect.x + (w - tw - iw - 12) / 2 : rect.x + (w - iw) / 2;
      const small = beside ? 1 : 0.78;
      const icon: Rect = beside ? { x: ix, y: rect.y + (h - ih) / 2, w: iw, h: ih } : { x: rect.x + (w - iw * small) / 2, y: rect.y + 5, w: iw * small, h: ih * small };
      drawNodeIcon(g, th, icon, type, this.style);
      g.fillStyle = th.text;
      g.textBaseline = 'middle';
      g.textAlign = beside ? 'left' : 'center';
      g.font = `600 ${fs}px ${th.font}`;
      if (beside) g.fillText(label, ix + iw + 12, rect.y + h / 2 + 1);
      else g.fillText(label, rect.x + w / 2, rect.y + h - 9);
      this.hits.push({ k: 'pal', rect, type });
    });
  }

  private barTools(): { action: ToolAction; label: string; text: string }[] {
    if (this.readOnly) return [];
    if (this.pending) return [{ action: 'cancel', label: this.t('Leitung abbrechen', 'Cancel wire'), text: this.t('Abbrechen', 'Cancel') }];
    const n = this.selected === null ? null : this.c.nodes[this.selected];
    if (!n) return [];
    const out: { action: ToolAction; label: string; text: string }[] = [
      { action: 'left', label: this.t('nach links', 'move left'), text: '←' },
      { action: 'right', label: this.t('nach rechts', 'move right'), text: '→' },
      { action: 'up', label: this.t('nach oben', 'move up'), text: '↑' },
      { action: 'down', label: this.t('nach unten', 'move down'), text: '↓' },
    ];
    if (isMultiInput(n.type)) {
      if (n.src.length > 2) out.push({ action: 'less', label: this.t('ein Eingang weniger', 'one input less'), text: this.t('− Eing.', '− input') });
      if (n.src.length < 4) out.push({ action: 'more', label: this.t('ein Eingang mehr', 'one more input'), text: this.t('+ Eing.', '+ input') });
    }
    out.push({ action: 'delete', label: this.t('löschen', 'delete'), text: '🗑' });
    return out;
  }

  private drawBar(g: CanvasRenderingContext2D, r: Rect, th: Theme, compact: boolean): void {
    const tools = this.barTools();
    let x = r.x;
    const gap = 4;
    const bw = compact ? 38 : 36;
    g.save();
    g.textBaseline = 'middle';
    for (const t of tools) {
      const w = t.text.length > 6 ? 84 : t.text.length > 2 ? 54 : bw;
      const rect: Rect = { x, y: r.y, w, h: r.h };
      roundRect(g, rect.x, rect.y, rect.w, rect.h, 8);
      g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.22 : 0.1);
      g.fill();
      g.strokeStyle = withAlpha(th.series[0]!, 0.6);
      g.lineWidth = 1;
      g.stroke();
      g.fillStyle = t.action === 'delete' ? th.series[1]! : th.text;
      g.font = `600 ${t.text.length > 2 ? 12.5 : 16}px ${th.font}`;
      g.textAlign = 'center';
      g.fillText(t.text, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
      this.hits.push({ k: 'tool', rect, action: t.action, label: t.label });
      x += w + gap;
    }
    const m = this.message;
    const text = m?.text ?? this.hint();
    const room = r.x + r.w - x - 6;
    if (text && room > 90) {
      g.fillStyle = m?.bad ? th.series[1]! : th.muted;
      g.textAlign = 'left';
      let size = 13;
      let lines: string[] = [];
      for (; size >= 11; size -= 0.5) {
        g.font = `${m?.bad ? 600 : 500} ${size}px ${th.font}`;
        lines = wrapText(g, (m?.bad ? '⚠ ' : '') + text, room);
        if (lines.length <= 2) break;
      }
      lines = lines.slice(0, 2);
      lines.forEach((ln, k) => g.fillText(ln, x + (tools.length ? 6 : 2), r.y + r.h / 2 + 1 + (k - (lines.length - 1) / 2) * (size + 3)));
    }
    g.restore();
  }

  private hint(): string {
    if (this.readOnly) return '';
    if (this.pending) return 'from' in this.pending ? this.t('Jetzt einen Eingang antippen.', 'Now tap an input.') : this.t('Jetzt einen Ausgang antippen.', 'Now tap an output.');
    if (this.selected !== null) {
      const n = this.c.nodes[this.selected];
      return n ? `${NODE_LABEL[n.type][this.opts.lang]} ${nodeName(this.c, this.selected)}`.trim() : '';
    }
    return this.t('Vom Ausgang (rechts) zum Eingang (links) ziehen verbindet.', 'Drag from an output (right) to an input (left) to connect.');
  }

  private drawDots(g: CanvasRenderingContext2D, th: Theme): void {
    const { x, y, u } = this.gm;
    if (u < 8) return;
    g.save();
    g.fillStyle = withAlpha(th.muted, 0.28);
    for (let i = 0; i <= GRID_W; i += 2) for (let j = 0; j <= GRID_H; j += 2) g.fillRect(x + i * u - 0.75, y + j * u - 0.75, 1.5, 1.5);
    g.restore();
  }

  private collectHits(c: Circuit): void {
    c.nodes.forEach((n, i) => this.hits.push({ k: 'node', rect: nodeRect(this.gm, n), i }));
    const rad = Math.max(17, this.gm.u * 0.75);
    // Eingänge eines Gatters liegen zwei Rasterschritte auseinander: Höhe begrenzen
    const half = Math.min(rad, this.gm.u);
    c.nodes.forEach((n, i) => {
      n.src.forEach((_, pin) => {
        const p = toPx(this.gm, inPin(n, pin));
        this.hits.push({ k: 'inPin', rect: { x: p.x - rad * 1.35, y: p.y - half, w: rad * 1.7, h: 2 * half }, i, pin });
      });
      if (n.type !== 'out') {
        const p = toPx(this.gm, outPin(n));
        this.hits.push({ k: 'outPin', rect: { x: p.x - rad * 0.3, y: p.y - rad, w: rad * 1.7, h: rad * 2 }, i });
      }
    });
  }

  private drawPins(g: CanvasRenderingContext2D, th: Theme, c: Circuit): void {
    if (this.readOnly) return;
    const end = this.drag?.kind === 'wire' ? this.drag.end : this.pending;
    const ring = (p: { x: number; y: number }, hot: boolean, fill: boolean) => {
      g.beginPath();
      g.arc(p.x, p.y, Math.max(3.5, this.gm.u * (hot ? 0.36 : 0.24)), 0, Math.PI * 2);
      g.fillStyle = fill ? th.series[0]! : th.bg;
      g.fill();
      g.strokeStyle = th.series[0]!;
      g.lineWidth = hot ? 2.5 : 1.5;
      g.stroke();
    };
    // Ringe etwas außerhalb, damit sie Namen und Ziffern nicht verdecken
    const shift = (p: { x: number; y: number }, d: number) => toPx(this.gm, { x: p.x + d, y: p.y });
    g.save();
    c.nodes.forEach((n, i) => {
      n.src.forEach((s, pin) => ring(shift(inPin(n, pin), -0.3), !!end && 'from' in end, s !== null || (!!end && 'to' in end && end.to === i && end.pin === pin)));
      if (n.type !== 'out') ring(shift(outPin(n), 0.3), !!end && 'to' in end, !!end && 'from' in end && end.from === i);
    });
    g.restore();
  }

  private pinPoint(end: Pending): { x: number; y: number } | null {
    const n = this.c.nodes['from' in end ? end.from : end.to];
    if (!n) return null;
    return toPx(this.gm, 'from' in end ? outPin(n) : inPin(n, end.pin));
  }

  private dragSpot(d: { x: number; y: number; dx: number; dy: number }): { x: number; y: number } {
    return { x: (d.x - d.dx - this.gm.x) / this.gm.u, y: (d.y - d.dy - this.gm.y) / this.gm.u };
  }

  private drawDrag(g: CanvasRenderingContext2D, th: Theme, d: Drag): void {
    if (d.kind === 'wire') {
      const p = this.pinPoint(d.end);
      if (p) strokeSignal(g, { ...th, muted: th.series[0]! }, [p, { x: d.x, y: d.y }], 0, this.gm.u);
      return;
    }
    if (d.kind === 'new') {
      const s = nodeSize({ type: d.type, src: Array.from({ length: defaultArity(d.type) }, () => null) });
      g.save();
      g.globalAlpha = 0.85;
      drawNodeIcon(g, th, { x: d.x - (s.w * this.gm.u) / 2, y: d.y - (s.h * this.gm.u) / 2, w: s.w * this.gm.u, h: s.h * this.gm.u }, d.type, this.style);
      g.restore();
      return;
    }
    if (inside(this.pal, d.x, d.y)) {
      g.save();
      roundRect(g, this.pal.x, this.pal.y, this.pal.w, this.pal.h, 8);
      g.fillStyle = withAlpha(th.series[1]!, 0.2);
      g.fill();
      g.fillStyle = th.text;
      g.font = `700 14px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(this.t('🗑 Loslassen löscht das Bauteil', '🗑 Release to delete the part'), this.pal.x + this.pal.w / 2, this.pal.y + this.pal.h / 2);
      g.restore();
    }
  }

  /* ------------------------------- Zeiger ------------------------------ */

  private hitAt(x: number, y: number): Hit | null {
    // Anschlüsse: der nächste gewinnt
    let best: Hit | null = null;
    let bestD = Infinity;
    for (const h of this.hits) {
      if ((h.k !== 'inPin' && h.k !== 'outPin') || !inside(h.rect, x, y) || this.readOnly) continue;
      const n = this.c.nodes[h.i];
      if (!n) continue;
      const p = toPx(this.gm, h.k === 'inPin' ? inPin(n, h.pin) : outPin(n));
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestD) {
        bestD = d;
        best = h;
      }
    }
    if (best) return best;
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const h = this.hits[i]!;
      if (h.k !== 'inPin' && h.k !== 'outPin' && inside(h.rect, x, y)) return h;
    }
    return null;
  }

  /** Zeiger-Ziel für die Zeichenfläche; `on` schaltet es je nach Ansicht frei. */
  pointer(on: () => boolean, setCursor?: (c: string) => void): PointerTarget {
    return {
      contains: (x, y) => on() && (inside(this.area, x, y) || !!this.drag),
      pointerDown: (p: SurfacePointer) => {
        if (!on()) return false;
        const hit = this.hitAt(p.px, p.py);
        // Auf freier Fläche bleibt am Handy das Scrollen der Seite möglich
        if (!hit && p.type === 'touch' && !this.pending && this.selected === null) return false;
        this.down = { hit, x: p.px, y: p.py, moved: false };
        return true;
      },
      pointerMove: (p: SurfacePointer) => {
        const d = this.down;
        if (!d) return;
        if (!d.moved && Math.hypot(p.px - d.x, p.py - d.y) > 7) {
          d.moved = true;
          this.startDrag(d.hit, d.x, d.y);
        }
        if (this.drag) {
          this.drag.x = p.px;
          this.drag.y = p.py;
          this.opts.requestRender();
        }
      },
      pointerUp: (p: SurfacePointer) => {
        const d = this.down;
        this.down = null;
        const g = this.drag;
        this.drag = null;
        if (g) this.drop(g, p.px, p.py);
        else if (d && !d.moved) this.tap(d.hit);
        this.opts.requestRender();
      },
      hover: (p) => {
        const h = p && on() ? this.hitAt(p.px, p.py) : null;
        setCursor?.(!h ? '' : h.k === 'inPin' || h.k === 'outPin' ? 'crosshair' : h.k === 'node' && this.c.nodes[h.i]?.type !== 'in' ? 'grab' : 'pointer');
      },
      wheel: () => false,
    };
  }

  private startDrag(h: Hit | null, x: number, y: number): void {
    if (this.readOnly || !h) return;
    this.message = null;
    if (h.k === 'pal') this.drag = { kind: 'new', type: h.type, x, y };
    else if (h.k === 'node') {
      this.drag = { kind: 'node', i: h.i, dx: x - h.rect.x, dy: y - h.rect.y, x, y };
      this.selected = h.i;
      this.pending = null;
    } else if (h.k === 'outPin') this.drag = { kind: 'wire', end: { from: h.i }, x, y };
    else if (h.k === 'inPin') {
      const s = this.c.nodes[h.i]!.src[h.pin] ?? null;
      if (s !== null) {
        // belegten Eingang ziehen: Leitung umstecken
        this.change(disconnect(this.c, h.i, h.pin));
        this.drag = { kind: 'wire', end: { from: s }, x, y };
      } else this.drag = { kind: 'wire', end: { to: h.i, pin: h.pin }, x, y };
    }
    if (this.drag?.kind === 'wire') {
      this.pending = null;
      this.selected = null;
    }
  }

  private drop(d: Drag, x: number, y: number): void {
    if (d.kind === 'new') {
      if (!inside(this.board, x, y)) return;
      const s = nodeSize({ type: d.type, src: Array.from({ length: defaultArity(d.type) }, () => null) });
      this.add(d.type, { x: (x - this.gm.x) / this.gm.u - s.w / 2, y: (y - this.gm.y) / this.gm.u - s.h / 2 });
    } else if (d.kind === 'wire') this.finish(d.end, this.hitAt(x, y));
    else if (inside(this.pal, x, y)) this.remove(d.i);
    else {
      const want = this.dragSpot({ ...d, x, y });
      const m = moveNode(this.c, d.i, want.x, want.y);
      if (m) this.change(m);
    }
  }

  /* ------------------------------ Tastatur ----------------------------- */

  private nodeTitle(i: number): string {
    const n = this.c.nodes[i]!;
    const name = nodeName(this.c, i);
    if (name) return `${NODE_LABEL[n.type][this.opts.lang]} ${name}`;
    const nr = this.c.nodes.slice(0, i + 1).filter((m) => isGate(m.type)).length;
    return this.t(`Gatter ${nr} (${NODE_LABEL[n.type].de})`, `Gate ${nr} (${NODE_LABEL[n.type].en})`);
  }

  keyTargets(): KeyTarget[] {
    const vals = this.values ?? evaluate(this.c, this.inputs);
    const out: KeyTarget[] = [];
    const run = (h: Hit) => () => {
      this.tap(h);
      this.opts.requestRender();
    };
    for (const h of this.hits) {
      if (h.k === 'pal') out.push({ id: `cir-pal-${h.type}`, label: this.t(`${NODE_LABEL[h.type].de} einsetzen`, `Insert ${NODE_LABEL[h.type].en}`), rect: h.rect, activate: run(h) });
      else if (h.k === 'tool') out.push({ id: `cir-tool-${h.action}`, label: h.label, rect: h.rect, activate: run(h) });
      else if (h.k === 'node') {
        const s = vals[h.i] ?? null;
        out.push({ id: `cir-node-${h.i}`, label: `${this.nodeTitle(h.i)}, ${s === null ? this.t('offen', 'open') : s}`, rect: h.rect, activate: run(h) });
      } else if (!this.readOnly) {
        if (h.k === 'outPin') out.push({ id: `cir-out-${h.i}`, label: this.t(`Ausgang von ${this.nodeTitle(h.i)}`, `Output of ${this.nodeTitle(h.i)}`), rect: h.rect, activate: run(h) });
        else {
          const src = this.c.nodes[h.i]?.src[h.pin] ?? null;
          const from = src === null ? this.t('offen', 'open') : this.t(`verbunden mit ${this.nodeTitle(src)}`, `connected to ${this.nodeTitle(src)}`);
          out.push({ id: `cir-in-${h.i}-${h.pin}`, label: this.t(`Eingang ${h.pin + 1} von ${this.nodeTitle(h.i)}, ${from}`, `Input ${h.pin + 1} of ${this.nodeTitle(h.i)}, ${from}`), rect: h.rect, activate: run(h) });
        }
      }
    }
    return out;
  }
}

function wrapText(g: CanvasRenderingContext2D, s: string, w: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of s.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > w) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}
