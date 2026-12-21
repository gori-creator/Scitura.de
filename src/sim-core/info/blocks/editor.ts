/**
 * Block-Editor auf der Zeichenfläche (für jüngere Klassen, docs/agenten/QUALITAET-INFORMATIK.md 2.2).
 *
 * Die Blöcke sind eine Ansicht des Syntaxbaums der Lehrsprache. Jede Änderung
 * liefert einen neuen Baum an `onChange`; die Simulation macht daraus Text
 * (`printProgram`) und speichert ihn im Link. Beim nächsten Zeichnen bekommt
 * der Editor den Baum über `setBody` zurück.
 *
 * Bedienung:
 * - Ziehen: Block aus der Palette ins Programm, Block im Programm an eine andere
 *   Stelle, Block auf die Palette = löschen.
 * - Antippen (Handy, Tastatur): Palettenblock wird an der Einfügemarke
 *   eingesetzt; Programmblock wird ausgewählt (Knöpfe: nach oben, nach unten,
 *   heraus, hinein, löschen); Feld im Block öffnet Vorschläge oder Eingabe.
 * - Tastatur: alle diese Stellen sind Ziele für `ctx.setKeyTargets`
 *   (Pfeiltasten wählen, Enter löst aus).
 */
import type { Lang } from "../../../i18n/config";
import { roundRect, withAlpha } from "../../draw";
import type { KeyTarget } from "../../key-targets";
import type { PointerTarget, Rect, SurfacePointer } from "../../surface";
import type { Theme } from "../../theme";
import type { Expr, Stmt } from "../lang/ast";
import { errorMessage, LangError } from "../lang/errors";
import { parseExpression, parseProgram } from "../lang/parser";
import { printExpr } from "../lang/printer";
import type { Txt } from "../steps";
import { monoFont, roleColor, ROLE_STYLE } from "../style";
import {
  getStmt,
  indentStmt,
  innerSlots,
  insertStmt,
  isRepeat,
  moveStmt,
  outdentStmt,
  pathKey,
  removeStmt,
  samePath,
  setField,
  setSignature,
  shiftStmt,
  shownList,
  slotList,
  toggleElse,
  addElif,
  removeBranch,
  fieldsOf,
  getField,
  type BlockPath,
  type InsertPos,
  type ListPath,
  type Slot,
  type SlotRole,
} from "./tree";

export interface PaletteCategory {
  id: string;
  label: Txt;
  /** Index in `theme.series`. */
  series: number;
}

export interface PaletteItem {
  id: string;
  /** Quelltext des Blocks (eine Anweisung, Schleifen mit `pass` im Körper). */
  code: string;
  category: string;
  /** Kurzer Hinweis unter dem Block (z. B. „1 Feld vor“). */
  hint?: Txt;
}

export interface FieldOption {
  code: string;
  /** Anzeige statt des Codes (selten nötig). */
  label?: Txt;
}

export interface BlockEditorOptions {
  lang: Lang;
  palette: readonly PaletteItem[];
  categories: readonly PaletteCategory[];
  /** Kategorie eines Blocks im Programm (bestimmt die Farbe). */
  categoryOf(stmt: Stmt): string;
  /** Vorschläge für ein Feld; `key` siehe `fieldsOf`. */
  fieldOptions(role: SlotRole, stmt: Stmt, key: string): readonly FieldOption[];
  /** Kurzer Hinweis neben einem Block im Programm (oder `null`). */
  hintOf?(stmt: Stmt): Txt | null;
  /** Neuer Baum nach einer Änderung. */
  onChange(body: Stmt[]): void;
  requestRender(): void;
  /** Bühne für das Eingabefeld beim Eintippen eines Werts. */
  stage: HTMLElement | null;
  /** Leeres Programm: Text im Programmbereich. */
  emptyText?: Txt;
  /** Zoom der Zeichenfläche (`surface.zoom`), damit das Eingabefeld an der richtigen Stelle liegt. */
  zoom?(): number;
}

type Hit =
  | { k: "pal"; rect: Rect; item: PaletteItem }
  | { k: "tab"; rect: Rect; cat: string }
  | { k: "row"; rect: Rect; path: BlockPath }
  | { k: "field"; rect: Rect; path: BlockPath; key: string; role: SlotRole }
  | { k: "empty"; rect: Rect; pos: InsertPos }
  | { k: "tool"; rect: Rect; action: ToolAction; label: string }
  | { k: "chip"; rect: Rect; code: string | null; label: string }
  | { k: "area"; rect: Rect }
  | { k: "palArea"; rect: Rect };

type ToolAction =
  | "up"
  | "down"
  | "out"
  | "in"
  | "delete"
  | "else"
  | "elif"
  | "unbranch"
  | "done";

interface Row {
  kind: "stmt" | "branch" | "else" | "empty" | "end";
  path: BlockPath;
  /** Bei `branch`: Index des Zweigs; bei `stmt` eines `if`: 0. */
  branch: number;
  /** Bei `empty`: Einfügestelle. */
  pos?: InsertPos;
  depth: number;
  y: number;
  h: number;
  line: number;
  stmt: Stmt;
  /** Pfad des umgebenden C-Blocks bei `end`/`branch`/`else`/`empty`. */
  owner?: BlockPath;
}

interface Gap {
  pos: InsertPos;
  y: number;
  depth: number;
}

const T = (lang: Lang, de: string, en: string) => (lang === "de" ? de : en);

export class BlockEditor {
  private body: Stmt[] = [];
  private selected: BlockPath | null = null;
  private cursor: InsertPos = { list: [], index: 0 };
  private field: { path: BlockPath; key: string; role: SlotRole } | null = null;
  private typing: {
    path: BlockPath;
    key: string;
    role: SlotRole;
    input: HTMLInputElement;
    error: string;
    box: Rect;
  } | null = null;
  private scroll = 0;
  private palScroll = 0;
  private tab: string;
  private hits: Hit[] = [];
  private rows: Row[] = [];
  private gaps: Gap[] = [];
  private down: {
    hit: Hit | null;
    x: number;
    y: number;
    moved: boolean;
    scroll0: number;
    palScroll0: number;
  } | null = null;
  private drag:
    | { source: "pal"; item: PaletteItem; x: number; y: number }
    | { source: "prog"; path: BlockPath; x: number; y: number }
    | null = null;
  private dropGap: Gap | null = null;
  private keepVisible = false;
  private geo = {
    area: { x: 0, y: 0, w: 0, h: 0 },
    pal: { x: 0, y: 0, w: 0, h: 0 },
    rowH: 36,
    indent: 22,
    top: 0,
    contentH: 0,
    palContentH: 0,
    compact: false,
  };
  /** Zeile, die gerade läuft (Hervorhebung „aktuell“), 0 = keine. */
  activeLine = 0;
  /** Zeile mit Fehler (Hervorhebung „Fehler“), 0 = keine. */
  errorLine = 0;
  /** Nur lesen (z. B. während des Ablaufs). */
  readOnly = false;

  constructor(private readonly opts: BlockEditorOptions) {
    this.tab = opts.categories[0]?.id ?? "";
  }

  private get lang(): Lang {
    return this.opts.lang;
  }

  /** Neuer Baum (aus dem Link bzw. nach einer Änderung). Auswahl bleibt, wenn es den Block noch gibt. */
  setBody(body: Stmt[]): void {
    this.body = body;
    if (this.selected && !getStmt(body, this.selected)) this.selected = null;
    if (this.field && !getStmt(body, this.field.path)) this.field = null;
  }

  get program(): Stmt[] {
    return this.body;
  }

  get selection(): BlockPath | null {
    return this.selected;
  }

  /** Auswahl und offene Felder schließen (z. B. beim Wechsel der Ansicht). */
  closeOverlays(): void {
    this.field = null;
    this.stopTyping();
  }

  destroy(): void {
    this.stopTyping();
  }

  private change(body: Stmt[], select: BlockPath | null = this.selected): void {
    this.body = body;
    this.selected = select;
    this.keepVisible = true;
    this.opts.onChange(body);
    this.opts.requestRender();
  }

  /* ----------------------------- Aufbau ------------------------------- */

  private layoutRows(): void {
    const { rowH } = this.geo;
    const endH = 12;
    const emptyH = this.geo.compact ? 40 : 30;
    const gap = 4;
    const rows: Row[] = [];
    const gaps: Gap[] = [];
    let y = 0;
    const walk = (list: readonly Stmt[], listPath: ListPath, depth: number) => {
      const shown = shownList(list);
      if (shown.length === 0 && listPath.length) {
        const owner = listPath.slice(0, -1);
        const pos = { list: listPath, index: 0 };
        gaps.push({ pos, y: y + emptyH / 2, depth });
        rows.push({
          kind: "empty",
          path: [...listPath, 0],
          branch: 0,
          pos,
          depth,
          y,
          h: emptyH,
          line: 0,
          stmt: getStmt(this.body, owner)!,
          owner,
        });
        y += emptyH + gap;
        return;
      }
      shown.forEach((s, i) => {
        const path: BlockPath = [...listPath, i];
        gaps.push({ pos: { list: listPath, index: i }, y: y - gap / 2, depth });
        rows.push({
          kind: "stmt",
          path,
          branch: 0,
          depth,
          y,
          h: rowH,
          line: s.k === "if" ? s.branches[0]!.line : s.line,
          stmt: s,
        });
        y += rowH + gap;
        const slots = innerSlots(s);
        slots.forEach((slot, si) => {
          if (si > 0) {
            const isElse = slot === "else";
            const b = isElse ? 0 : Number(slot.slice(1));
            const line =
              s.k === "if" ? (isElse ? s.elseLine : s.branches[b]!.line) : 0;
            rows.push({
              kind: isElse ? "else" : "branch",
              path,
              branch: b,
              depth,
              y,
              h: rowH,
              line,
              stmt: s,
              owner: path,
            });
            y += rowH + gap;
          }
          walk(slotList(s, slot as Slot)!, [...path, slot], depth + 1);
        });
        if (slots.length) {
          rows.push({
            kind: "end",
            path,
            branch: 0,
            depth,
            y,
            h: endH,
            line: 0,
            stmt: s,
            owner: path,
          });
          y += endH + gap;
        }
      });
      gaps.push({
        pos: { list: listPath, index: shown.length },
        y: y - gap / 2,
        depth,
      });
    };
    walk(this.body, [], 0);
    this.rows = rows;
    this.gaps = gaps;
    this.geo.contentH = y;
  }

  /* ----------------------------- Zeichnen ----------------------------- */

  draw(g: CanvasRenderingContext2D, r: Rect, theme: Theme): void {
    this.hits = [];
    const compact = r.w < 560;
    const rowH = compact ? 44 : 36;
    this.geo.compact = compact;
    this.geo.rowH = rowH;
    this.geo.indent = compact ? 18 : 24;
    let pal: Rect;
    let area: Rect;
    if (compact) {
      const palH = this.compactPaletteHeight(g, r.w);
      pal = { x: r.x, y: r.y, w: r.w, h: palH };
      area = { x: r.x, y: r.y + palH + 6, w: r.w, h: r.h - palH - 6 };
    } else {
      const pw = Math.round(Math.min(260, Math.max(180, r.w * 0.34)));
      pal = { x: r.x, y: r.y, w: pw, h: r.h };
      area = { x: r.x + pw + 10, y: r.y, w: r.w - pw - 10, h: r.h };
    }
    this.geo.pal = pal;
    this.geo.area = area;
    this.drawPalette(g, pal, theme);
    this.drawProgram(g, area, theme);
    if (this.drag) this.drawDrag(g, theme);
  }

  private catColor(theme: Theme, cat: string): string {
    const c =
      this.opts.categories.find((x) => x.id === cat) ?? this.opts.categories[0];
    return theme.series[c?.series ?? 0]!;
  }

  private itemsOf(cat: string): PaletteItem[] {
    return this.opts.palette.filter((p) => p.category === cat);
  }

  private compactPaletteHeight(g: CanvasRenderingContext2D, w: number): number {
    const tabs = this.opts.categories.length > 1 ? 44 + 6 : 0;
    const items = this.itemsOf(this.tab);
    g.font = monoFont(14, 600);
    let x = 0;
    let lines = 1;
    for (const it of items) {
      const iw = this.chipWidth(g, it.code);
      if (x > 0 && x + iw > w) {
        lines++;
        x = 0;
      }
      x += iw + 6;
    }
    return tabs + lines * 50 - 6;
  }

  private chipWidth(g: CanvasRenderingContext2D, code: string): number {
    return Math.max(56, g.measureText(firstLine(code)).width + 24);
  }

  private drawPalette(
    g: CanvasRenderingContext2D,
    pal: Rect,
    theme: Theme,
  ): void {
    const lang = this.lang;
    this.hits.push({ k: "palArea", rect: pal });
    g.save();
    roundRect(g, pal.x, pal.y, pal.w, pal.h, 10);
    g.fillStyle = withAlpha(theme.grid, theme.dark ? 0.25 : 0.35);
    g.fill();
    g.clip();
    if (this.geo.compact) {
      let y = pal.y;
      if (this.opts.categories.length > 1) {
        const n = this.opts.categories.length;
        const tw = (pal.w - 6 * (n - 1)) / n;
        this.opts.categories.forEach((c, i) => {
          const rect = { x: pal.x + i * (tw + 6), y, w: tw, h: 44 };
          const on = c.id === this.tab;
          const col = theme.series[c.series]!;
          roundRect(g, rect.x, rect.y, rect.w, rect.h, 8);
          g.fillStyle = on ? withAlpha(col, 0.22) : withAlpha(theme.bg, 0.6);
          g.fill();
          g.strokeStyle = col;
          g.lineWidth = on ? 2.5 : 1;
          g.stroke();
          g.fillStyle = theme.text;
          g.font = `${on ? 700 : 500} 13px ${theme.font}`;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(
            fitText(g, c.label[lang], rect.w - 8),
            rect.x + rect.w / 2,
            rect.y + 22,
          );
          this.hits.push({ k: "tab", rect, cat: c.id });
        });
        y += 50;
      }
      let x = pal.x;
      g.font = monoFont(14, 600);
      for (const it of this.itemsOf(this.tab)) {
        const iw = this.chipWidth(g, it.code);
        if (x > pal.x && x + iw > pal.x + pal.w) {
          x = pal.x;
          y += 50;
        }
        const rect = { x, y, w: iw, h: 44 };
        this.drawPaletteBlock(g, rect, it, theme, false);
        x += iw + 6;
      }
      g.restore();
      return;
    }
    // breite Bühne: Spalte mit Kategorien als Überschrift, bei Bedarf rollbar
    const itemH = 42;
    let y = pal.y + 8 - this.palScroll;
    for (const c of this.opts.categories) {
      const items = this.itemsOf(c.id);
      if (!items.length) continue;
      g.fillStyle = theme.muted;
      g.font = `600 12px ${theme.font}`;
      g.textAlign = "left";
      g.textBaseline = "middle";
      g.fillText(c.label[lang], pal.x + 10, y + 8);
      y += 20;
      for (const it of items) {
        const rect = { x: pal.x + 8, y, w: pal.w - 16, h: itemH };
        if (rect.y + rect.h > pal.y && rect.y < pal.y + pal.h)
          this.drawPaletteBlock(g, rect, it, theme, true);
        y += itemH + 6;
      }
      y += 4;
    }
    this.geo.palContentH = y + this.palScroll - pal.y;
    g.restore();
    if (this.geo.palContentH > pal.h)
      this.drawScrollHint(g, pal, this.palScroll, this.geo.palContentH, theme);
  }

  private drawPaletteBlock(
    g: CanvasRenderingContext2D,
    rect: Rect,
    it: PaletteItem,
    theme: Theme,
    withHint: boolean,
  ): void {
    const col = this.catColor(theme, it.category);
    blockShape(g, rect, col, theme, false);
    const code = firstLine(it.code);
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillStyle = theme.text;
    const hint = withHint && it.hint ? it.hint[this.lang] : "";
    g.font = monoFont(13, 600);
    if (hint) {
      g.fillText(fitText(g, code, rect.w - 20), rect.x + 12, rect.y + 15);
      g.font = `500 11px ${theme.font}`;
      g.fillStyle = theme.muted;
      g.fillText(
        fitText(g, hint, rect.w - 20),
        rect.x + 12,
        rect.y + rect.h - 11,
      );
    } else {
      g.font = monoFont(14, 600);
      g.fillText(
        fitText(g, code, rect.w - 20),
        rect.x + 12,
        rect.y + rect.h / 2,
      );
    }
    this.hits.push({ k: "pal", rect, item: it });
  }

  private drawScrollHint(
    g: CanvasRenderingContext2D,
    r: Rect,
    scroll: number,
    content: number,
    theme: Theme,
  ): void {
    const h = Math.max(24, (r.h * r.h) / content);
    const y = r.y + ((r.h - h) * scroll) / Math.max(1, content - r.h);
    roundRect(g, r.x + r.w - 5, y, 3, h, 1.5);
    g.fillStyle = withAlpha(theme.muted, 0.6);
    g.fill();
  }

  private toolbar(): { action: ToolAction; label: string; text: string }[] {
    const lang = this.lang;
    if (!this.selected) return [];
    const s = getStmt(this.body, this.selected);
    const tools: { action: ToolAction; label: string; text: string }[] = [
      {
        action: "up",
        label: T(lang, "Block nach oben", "Move block up"),
        text: "↑",
      },
      {
        action: "down",
        label: T(lang, "Block nach unten", "Move block down"),
        text: "↓",
      },
      {
        action: "out",
        label: T(
          lang,
          "Block aus dem umgebenden Block heraus",
          "Move block out of the enclosing block",
        ),
        text: "⇤",
      },
      {
        action: "in",
        label: T(
          lang,
          "Block in den Block darüber hinein",
          "Move block into the block above",
        ),
        text: "⇥",
      },
    ];
    if (s?.k === "if") {
      tools.push({
        action: "elif",
        label: T(lang, "Zweig elif anfügen", "Add elif branch"),
        text: "+elif",
      });
      tools.push({
        action: "else",
        label: s.orelse
          ? T(lang, "else-Zweig entfernen", "Remove else branch")
          : T(lang, "else-Zweig anfügen", "Add else branch"),
        text: s.orelse ? "−else" : "+else",
      });
      if (s.branches.length > 1)
        tools.push({
          action: "unbranch",
          label: T(
            lang,
            "Letzten elif-Zweig entfernen",
            "Remove last elif branch",
          ),
          text: "−elif",
        });
    }
    tools.push({
      action: "delete",
      label: T(lang, "Block löschen", "Delete block"),
      text: "🗑",
    });
    tools.push({
      action: "done",
      label: T(lang, "Auswahl beenden", "Deselect"),
      text: "✓",
    });
    return tools;
  }

  private drawProgram(
    g: CanvasRenderingContext2D,
    area: Rect,
    theme: Theme,
  ): void {
    const lang = this.lang;
    const { rowH, indent } = this.geo;
    this.hits.push({ k: "area", rect: area });
    // Kopfzeile: Werkzeuge des ausgewählten Blocks oder Hinweis
    const headH = this.geo.compact ? 44 : 36;
    const tools = this.readOnly ? [] : this.toolbar();
    g.textBaseline = "middle";
    if (tools.length) {
      let x = area.x;
      const bw = Math.min(
        this.geo.compact ? 44 : 40,
        (area.w - 4 * (tools.length - 1)) / tools.length,
      );
      for (const t of tools) {
        const w = t.text.length > 2 ? Math.max(bw, 52) : bw;
        const rect = { x, y: area.y, w, h: headH };
        roundRect(g, rect.x, rect.y, rect.w, rect.h, 8);
        g.fillStyle = withAlpha(theme.series[0]!, 0.12);
        g.fill();
        g.strokeStyle = withAlpha(theme.series[0]!, 0.6);
        g.lineWidth = 1;
        g.stroke();
        g.fillStyle = t.action === "delete" ? theme.series[1]! : theme.text;
        g.font = `600 ${t.text.length > 2 ? 12 : 16}px ${theme.font}`;
        g.textAlign = "center";
        g.fillText(t.text, rect.x + rect.w / 2, rect.y + headH / 2);
        this.hits.push({ k: "tool", rect, action: t.action, label: t.label });
        x += w + 4;
      }
    } else {
      g.fillStyle = theme.muted;
      g.font = `500 12px ${theme.font}`;
      g.textAlign = "left";
      const text = this.readOnly
        ? T(
            lang,
            "Programm läuft – zum Ändern zurücksetzen",
            "Program is running – reset to edit",
          )
        : this.geo.compact
          ? T(
              lang,
              "Block antippen: einfügen an der Marke ▸",
              "Tap a block: insert at the marker ▸",
            )
          : T(
              lang,
              "Blöcke hierher ziehen oder antippen (Einfügen an der Marke ▸)",
              "Drag blocks here or tap them (inserted at the marker ▸)",
            );
      g.fillText(fitText(g, text, area.w - 8), area.x + 4, area.y + headH / 2);
    }
    const prog = {
      x: area.x,
      y: area.y + headH + 6,
      w: area.w,
      h: area.h - headH - 6,
    };
    this.geo.top = prog.y;
    g.save();
    roundRect(g, prog.x, prog.y, prog.w, prog.h, 10);
    g.fillStyle = theme.bg;
    g.fill();
    g.strokeStyle = theme.grid;
    g.lineWidth = 1;
    g.stroke();
    g.clip();
    this.layoutRows();
    const maxScroll = Math.max(0, this.geo.contentH + 16 - prog.h);
    if (this.keepVisible) {
      this.keepVisible = false;
      const target = this.selected
        ? this.rows.find(
            (rw) => rw.kind === "stmt" && samePath(rw.path, this.selected!),
          )
        : this.rowAtCursor();
      if (target) {
        if (target.y - this.scroll < 0) this.scroll = target.y - 8;
        else if (target.y + target.h - this.scroll > prog.h - 16)
          this.scroll = target.y + target.h - prog.h + 24;
      }
    }
    this.scroll = Math.max(0, Math.min(maxScroll, this.scroll));
    const ox = prog.x + 8;
    const oy = prog.y + 8 - this.scroll;
    const fullW = prog.w - 16;
    if (this.rows.length === 0) {
      g.fillStyle = theme.muted;
      g.font = `500 13px ${theme.font}`;
      g.textAlign = "left";
      g.fillText(
        fitText(
          g,
          (this.opts.emptyText ?? {
            de: "Noch keine Blöcke. Ziehe einen Block hierher.",
            en: "No blocks yet. Drag a block here.",
          })[lang],
          fullW - 30,
        ),
        ox + 22,
        oy + 22,
      );
    }
    // C-Blöcke: senkrechte Leiste links vom Inhalt
    for (const rw of this.rows) {
      if (rw.kind !== "stmt" || !innerSlots(rw.stmt).length) continue;
      const end = this.rows.find(
        (e) => e.kind === "end" && samePath(e.path, rw.path),
      );
      if (!end) continue;
      const x = ox + rw.depth * indent;
      const col = this.catColor(theme, this.opts.categoryOf(rw.stmt));
      g.fillStyle = withAlpha(col, theme.dark ? 0.3 : 0.22);
      g.fillRect(x, oy + rw.y + rw.h - 6, indent - 6, end.y - rw.y - rw.h + 12);
      g.fillStyle = col;
      g.fillRect(x, oy + rw.y + rw.h - 6, 4, end.y - rw.y - rw.h + 12);
    }
    for (const rw of this.rows) {
      const x = ox + rw.depth * indent;
      const y = oy + rw.y;
      if (y + rw.h < prog.y - 4 || y > prog.y + prog.h + 4) continue;
      const w = fullW - rw.depth * indent;
      const col = this.catColor(theme, this.opts.categoryOf(rw.stmt));
      if (rw.kind === "end") {
        roundRect(g, x, y, Math.min(w, 120), rw.h, 4);
        g.fillStyle = withAlpha(col, theme.dark ? 0.45 : 0.35);
        g.fill();
        continue;
      }
      if (rw.kind === "empty") {
        const rect = { x, y, w, h: rw.h };
        const atCursor =
          samePath(this.cursor.list, rw.pos!.list) &&
          this.cursor.index === 0 &&
          !this.selected;
        g.setLineDash([5, 4]);
        roundRect(g, rect.x, rect.y, Math.min(rect.w, 260), rect.h, 6);
        g.strokeStyle = atCursor ? theme.series[0]! : theme.muted;
        g.lineWidth = atCursor ? 2 : 1;
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = theme.muted;
        g.font = `500 12px ${theme.font}`;
        g.textAlign = "left";
        g.fillText(
          atCursor
            ? T(this.lang, "▸ hier einfügen", "▸ insert here")
            : T(
                this.lang,
                "leer – antippen, um hier einzufügen",
                "empty – tap to insert here",
              ),
          rect.x + 10,
          rect.y + rect.h / 2,
        );
        this.hits.push({ k: "empty", rect, pos: rw.pos! });
        continue;
      }
      const rect = { x, y, w, h: rw.h };
      const isSel =
        rw.kind === "stmt" &&
        !!this.selected &&
        samePath(rw.path, this.selected);
      const role =
        rw.line && rw.line === this.errorLine
          ? "error"
          : rw.line && rw.line === this.activeLine
            ? "current"
            : null;
      blockShape(g, rect, col, theme, isSel);
      if (role) {
        const st = ROLE_STYLE[role];
        roundRect(g, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 8);
        g.strokeStyle = roleColor(theme, role);
        g.lineWidth = st.line;
        g.setLineDash(st.dash);
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = roleColor(theme, role);
        g.font = `700 14px ${theme.font}`;
        g.textAlign = "right";
        g.fillText(
          role === "current" ? "▶" : "✗",
          rect.x - 4,
          rect.y + rect.h / 2,
        );
      }
      this.drawRowText(g, rw, rect, theme);
      if (rw.kind === "stmt") this.hits.push({ k: "row", rect, path: rw.path });
    }
    // Einfügemarke
    if (!this.selected && !this.readOnly) {
      const gp = this.gaps.find(
        (gp) =>
          samePath(gp.pos.list, this.cursor.list) &&
          gp.pos.index === this.cursor.index,
      );
      const emptyHere = this.rows.some(
        (rw) => rw.kind === "empty" && samePath(rw.pos!.list, this.cursor.list),
      );
      if (gp && !emptyHere)
        this.drawMarker(
          g,
          ox + gp.depth * indent,
          oy + gp.y,
          fullW - gp.depth * indent,
          theme.series[0]!,
          theme,
        );
    }
    if (this.drag && this.dropGap) {
      const gp = this.dropGap;
      this.drawMarker(
        g,
        ox + gp.depth * indent,
        oy + gp.y,
        fullW - gp.depth * indent,
        theme.series[2]!,
        theme,
      );
    }
    g.restore();
    if (this.geo.contentH + 16 > prog.h)
      this.drawScrollHint(g, prog, this.scroll, this.geo.contentH + 16, theme);
    if (this.field && !this.typing) this.drawPopover(g, prog, theme);
    if (this.typing) this.drawTypingError(g, prog, theme);
    void rowH;
  }

  private rowAtCursor(): Row | undefined {
    const gp = this.gaps.find(
      (gp) =>
        samePath(gp.pos.list, this.cursor.list) &&
        gp.pos.index === this.cursor.index,
    );
    if (!gp) return undefined;
    return {
      kind: "empty",
      path: [],
      branch: 0,
      depth: gp.depth,
      y: gp.y - 10,
      h: 20,
      line: 0,
      stmt: { k: "pass", line: 0 },
    };
  }

  private drawMarker(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    color: string,
    theme: Theme,
  ): void {
    g.fillStyle = color;
    roundRect(g, x, y - 2, Math.min(w, 220), 4, 2);
    g.fill();
    g.font = `700 14px ${theme.font}`;
    g.textAlign = "right";
    g.textBaseline = "middle";
    g.fillText("▸", x - 1, y);
  }

  /** Text eines Blocks mit antippbaren Feldern. */
  private drawRowText(
    g: CanvasRenderingContext2D,
    rw: Row,
    rect: Rect,
    theme: Theme,
  ): void {
    const lang = this.lang;
    const parts = this.segments(rw);
    const hint =
      rw.kind === "stmt" ? this.opts.hintOf?.(rw.stmt)?.[lang] : null;
    let size = this.geo.compact ? 15 : 14;
    const avail = rect.w - 24;
    const measure = () => {
      g.font = monoFont(size, 600);
      let w = 0;
      for (const p of parts)
        w += g.measureText(p.text).width + (p.field ? 12 : 0);
      return w;
    };
    while (measure() > avail && size > 11) size--;
    g.font = monoFont(size, 600);
    let x = rect.x + 12;
    const cy = rect.y + rect.h / 2;
    g.textAlign = "left";
    g.textBaseline = "middle";
    for (const p of parts) {
      const tw = Math.min(
        g.measureText(p.text).width,
        Math.max(20, rect.x + rect.w - 12 - x - (p.field ? 12 : 0)),
      );
      if (p.field) {
        const fr = { x, y: rect.y + 5, w: tw + 12, h: rect.h - 10 };
        const open =
          !!this.field &&
          samePath(this.field.path, rw.path) &&
          this.field.key === p.field.key;
        roundRect(g, fr.x, fr.y, fr.w, fr.h, 6);
        g.fillStyle = theme.bg;
        g.fill();
        g.strokeStyle = open ? theme.series[0]! : withAlpha(theme.muted, 0.7);
        g.lineWidth = open ? 2.5 : 1;
        g.stroke();
        g.fillStyle = theme.text;
        g.fillText(fitText(g, p.text, tw), x + 6, cy);
        if (!this.readOnly)
          this.hits.push({
            k: "field",
            rect: fr,
            path: rw.path,
            key: p.field.key,
            role: p.field.role,
          });
        x += tw + 12;
      } else {
        g.fillStyle = theme.text;
        g.fillText(fitText(g, p.text, tw), x, cy);
        x += tw;
      }
      if (x > rect.x + rect.w - 16) break;
    }
    if (hint && x + 40 < rect.x + rect.w) {
      g.font = `500 11px ${theme.font}`;
      g.fillStyle = theme.muted;
      g.textAlign = "right";
      const room = rect.x + rect.w - 10 - (x + 12);
      if (room > 30)
        g.fillText(fitText(g, hint, room), rect.x + rect.w - 10, cy);
    }
  }

  private segments(
    rw: Row,
  ): { text: string; field?: { key: string; role: SlotRole } }[] {
    const s = rw.stmt;
    const f = (key: string, role: SlotRole) => {
      const e = getField(s, key);
      return {
        text:
          key === "sig" && s.k === "def"
            ? `${s.name}(${s.params.join(", ")})`
            : e
              ? printExpr(e)
              : "…",
        field: { key, role },
      };
    };
    if (rw.kind === "else") return [{ text: "else:" }];
    if (rw.kind === "branch")
      return [{ text: "elif " }, f(`cond${rw.branch}`, "cond"), { text: ":" }];
    switch (s.k) {
      case "for":
        if (isRepeat(s))
          return [{ text: "repeat " }, f("count", "count"), { text: " ×" }];
        return [{ text: `for ${s.var} in ` }, f("iter", "iter"), { text: ":" }];
      case "while":
        return [{ text: "while " }, f("cond0", "cond"), { text: ":" }];
      case "if":
        return [{ text: "if " }, f("cond0", "cond"), { text: ":" }];
      case "def":
        return [{ text: "def " }, f("sig", "sig"), { text: ":" }];
      case "assign":
        if (s.targets.length !== 1)
          return [
            {
              text: `${s.targets.map(printExpr).join(", ")} = ${s.values.map(printExpr).join(", ")}`,
            },
          ];
        return [f("target", "target"), { text: " = " }, f("value", "value")];
      case "aug":
        return [
          f("target", "target"),
          { text: ` ${s.op} ` },
          f("value", "value"),
        ];
      case "expr": {
        const e = s.e;
        if (e.k === "call" && (e.fn.k === "name" || e.fn.k === "attr")) {
          if (e.args.length === 0) return [{ text: printExpr(e) }];
          const out: {
            text: string;
            field?: { key: string; role: SlotRole };
          }[] = [{ text: `${printExpr(e.fn)}(` }];
          e.args.forEach((_, i) => {
            if (i) out.push({ text: ", " });
            out.push(f(`arg${i}`, "arg"));
          });
          out.push({ text: ")" });
          return out;
        }
        return [f("value", "value")];
      }
      case "return":
        return s.value
          ? [{ text: "return " }, f("value", "value")]
          : [{ text: "return" }];
      default:
        return [{ text: s.k }];
    }
  }

  /** Vorschläge zum offenen Feld als Knöpfe unter dem Block. */
  private drawPopover(
    g: CanvasRenderingContext2D,
    prog: Rect,
    theme: Theme,
  ): void {
    const fd = this.field!;
    const s = getStmt(this.body, fd.path);
    if (!s) return;
    const lang = this.lang;
    const opts =
      fd.role === "sig" ? [] : this.opts.fieldOptions(fd.role, s, fd.key);
    const chips: { code: string | null; label: string }[] = opts.map((o) => ({
      code: o.code,
      label: o.label ? o.label[lang] : o.code,
    }));
    chips.push({ code: null, label: T(lang, "✎ eintippen …", "✎ type …") });
    const chipH = this.geo.compact ? 44 : 34;
    const w = Math.min(prog.w - 16, 420);
    g.font = monoFont(13, 600);
    // Zeilen berechnen
    const placed: {
      x: number;
      y: number;
      w: number;
      chip: (typeof chips)[number];
    }[] = [];
    let x = 0;
    let y = 0;
    for (const c of chips) {
      const cw = Math.min(
        w - 16,
        Math.max(44, g.measureText(c.label).width + 20),
      );
      if (x > 0 && x + cw > w - 16) {
        x = 0;
        y += chipH + 6;
      }
      placed.push({ x, y, w: cw, chip: c });
      x += cw + 6;
    }
    const h = y + chipH + 16 + 22;
    const row = this.rows.find(
      (rw) =>
        (rw.kind === "stmt" || rw.kind === "branch") &&
        samePath(rw.path, fd.path) &&
        (rw.kind === "stmt"
          ? fd.key === "cond0" || !fd.key.startsWith("cond")
          : fd.key === `cond${rw.branch}`),
    );
    const rowBottom = row
      ? prog.y + 8 - this.scroll + row.y + row.h
      : prog.y + 40;
    let top = rowBottom + 4;
    if (top + h > prog.y + prog.h)
      top = Math.max(
        prog.y + 4,
        (row ? prog.y + 8 - this.scroll + row.y : prog.y) - h - 4,
      );
    const px =
      prog.x +
      8 +
      Math.min(
        (row?.depth ?? 0) * this.geo.indent,
        Math.max(0, prog.w - 16 - w),
      );
    g.save();
    roundRect(g, px, top, w, h, 10);
    g.fillStyle = theme.bg;
    g.shadowColor = "rgba(0,0,0,0.25)";
    g.shadowBlur = 12;
    g.fill();
    g.restore();
    roundRect(g, px, top, w, h, 10);
    g.strokeStyle = theme.series[0]!;
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = theme.muted;
    g.font = `600 12px ${theme.font}`;
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillText(T(lang, "Wert wählen", "Choose a value"), px + 10, top + 13);
    for (const p of placed) {
      const rect = { x: px + 8 + p.x, y: top + 26 + p.y, w: p.w, h: chipH };
      roundRect(g, rect.x, rect.y, rect.w, rect.h, 7);
      g.fillStyle = withAlpha(
        theme.series[0]!,
        p.chip.code === null ? 0.06 : 0.12,
      );
      g.fill();
      g.strokeStyle = withAlpha(theme.series[0]!, 0.5);
      g.lineWidth = 1;
      g.stroke();
      g.fillStyle = theme.text;
      g.font =
        p.chip.code === null ? `600 13px ${theme.font}` : monoFont(13, 600);
      g.textAlign = "center";
      g.fillText(
        fitText(g, p.chip.label, rect.w - 10),
        rect.x + rect.w / 2,
        rect.y + rect.h / 2,
      );
      this.hits.push({
        k: "chip",
        rect,
        code: p.chip.code,
        label: p.chip.label,
      });
    }
  }

  private drawTypingError(
    g: CanvasRenderingContext2D,
    prog: Rect,
    theme: Theme,
  ): void {
    const t = this.typing!;
    if (!t.error) return;
    const top = t.box.y + t.box.h + 4;
    const left = t.box.x;
    const w = Math.min(prog.w - 16, 420);
    g.font = `500 12px ${theme.font}`;
    const lines = wrapText(g, t.error, w - 16);
    const h = lines.length * 16 + 10;
    roundRect(g, left, top, w, h, 6);
    g.fillStyle = theme.bg;
    g.fill();
    g.strokeStyle = roleColor(theme, "error");
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = theme.text;
    g.textAlign = "left";
    g.textBaseline = "top";
    lines.forEach((ln, i) => g.fillText(ln, left + 8, top + 5 + i * 16));
    g.textBaseline = "middle";
  }

  private drawDrag(g: CanvasRenderingContext2D, theme: Theme): void {
    const d = this.drag!;
    let label: string;
    let cat: string;
    if (d.source === "pal") {
      label = firstLine(d.item.code);
      cat = d.item.category;
    } else {
      const s = getStmt(this.body, d.path);
      if (!s) return;
      label = this.segments({
        kind: "stmt",
        path: d.path,
        branch: 0,
        depth: 0,
        y: 0,
        h: 0,
        line: 0,
        stmt: s,
      })
        .map((p) => p.text)
        .join("");
      cat = this.opts.categoryOf(s);
    }
    g.font = monoFont(14, 600);
    const w = Math.min(300, g.measureText(label).width + 28);
    const rect = {
      x: d.x - 20,
      y: d.y - this.geo.rowH / 2,
      w,
      h: this.geo.rowH,
    };
    g.save();
    g.globalAlpha = 0.9;
    g.shadowColor = "rgba(0,0,0,0.3)";
    g.shadowBlur = 10;
    blockShape(g, rect, this.catColor(theme, cat), theme, true);
    g.restore();
    g.fillStyle = theme.text;
    g.font = monoFont(14, 600);
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillText(fitText(g, label, w - 20), rect.x + 12, rect.y + rect.h / 2);
    const overPal = contains(this.geo.pal, d.x, d.y);
    if (overPal && d.source === "prog") {
      g.fillStyle = roleColor(theme, "error");
      g.font = `600 12px ${theme.font}`;
      g.fillText(
        T(this.lang, "🗑 loslassen = löschen", "🗑 release = delete"),
        rect.x,
        rect.y - 10,
      );
    }
  }

  /* ---------------------------- Bedienung ----------------------------- */

  private hitAt(x: number, y: number): Hit | null {
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const h = this.hits[i]!;
      if (contains(h.rect, x, y)) return h;
    }
    return null;
  }

  private nearestGap(x: number, y: number): Gap | null {
    const oy = this.geo.top + 8 - this.scroll;
    const ox = this.geo.area.x + 8;
    let best: Gap | null = null;
    let bestD = Infinity;
    for (const gp of this.gaps) {
      const dy = Math.abs(oy + gp.y - y);
      const dx = Math.abs(ox + gp.depth * this.geo.indent + 20 - x) / 4;
      const d = dy + dx;
      if (d < bestD) {
        bestD = d;
        best = gp;
      }
    }
    return best;
  }

  /** Zeiger-Ziel für die Zeichenfläche (`surface.addTarget(editor.pointer())`). */
  pointer(onScrollRender = () => this.opts.requestRender()): PointerTarget {
    const ed = this;
    const R = () => ({
      x: Math.min(ed.geo.pal.x, ed.geo.area.x),
      y: Math.min(ed.geo.pal.y, ed.geo.area.y),
      w:
        Math.max(ed.geo.pal.x + ed.geo.pal.w, ed.geo.area.x + ed.geo.area.w) -
        Math.min(ed.geo.pal.x, ed.geo.area.x),
      h:
        Math.max(ed.geo.pal.y + ed.geo.pal.h, ed.geo.area.y + ed.geo.area.h) -
        Math.min(ed.geo.pal.y, ed.geo.area.y),
    });
    return {
      contains(px, py) {
        return contains(R(), px, py) || !!ed.drag;
      },
      pointerDown(p: SurfacePointer) {
        if (!contains(R(), p.px, p.py)) return false;
        ed.down = {
          hit: ed.hitAt(p.px, p.py),
          x: p.px,
          y: p.py,
          moved: false,
          scroll0: ed.scroll,
          palScroll0: ed.palScroll,
        };
        return true;
      },
      pointerMove(p: SurfacePointer) {
        const d = ed.down;
        if (!d) return;
        if (!d.moved && Math.hypot(p.px - d.x, p.py - d.y) > 8) {
          d.moved = true;
          const h = d.hit;
          if (!ed.readOnly && h?.k === "pal")
            ed.drag = { source: "pal", item: h.item, x: p.px, y: p.py };
          else if (
            !ed.readOnly &&
            (h?.k === "row" || (h?.k === "field" && p.type !== "touch"))
          )
            ed.drag = { source: "prog", path: h.path, x: p.px, y: p.py };
          if (ed.drag) {
            ed.field = null;
            ed.stopTyping();
          }
        }
        if (ed.drag) {
          ed.drag.x = p.px;
          ed.drag.y = p.py;
          ed.dropGap = contains(ed.geo.area, p.px, p.py)
            ? ed.nearestGap(p.px, p.py)
            : null;
          ed.opts.requestRender();
        } else if (d.moved) {
          // Ziehen auf freier Fläche rollt
          if (contains(ed.geo.pal, d.x, d.y) && !ed.geo.compact)
            ed.palScroll = Math.max(
              0,
              Math.min(
                Math.max(0, ed.geo.palContentH - ed.geo.pal.h),
                d.palScroll0 - (p.py - d.y),
              ),
            );
          else ed.scroll = d.scroll0 - (p.py - d.y);
          onScrollRender();
        }
      },
      pointerUp(p: SurfacePointer) {
        const d = ed.down;
        ed.down = null;
        if (ed.drag) {
          const drag = ed.drag;
          ed.drag = null;
          const gap = ed.dropGap;
          ed.dropGap = null;
          if (drag.source === "prog" && contains(ed.geo.pal, p.px, p.py))
            ed.deleteBlock(drag.path);
          else if (gap && contains(ed.geo.area, p.px, p.py)) {
            if (drag.source === "pal") ed.insertItem(drag.item, gap.pos);
            else ed.moveBlock(drag.path, gap.pos);
          }
          ed.opts.requestRender();
          return;
        }
        if (d && !d.moved) ed.tap(d.hit);
      },
      hover() {},
      wheel(px, py, dy) {
        if (contains(ed.geo.area, px, py)) {
          ed.scroll += dy;
          onScrollRender();
          return true;
        }
        if (
          contains(ed.geo.pal, px, py) &&
          !ed.geo.compact &&
          ed.geo.palContentH > ed.geo.pal.h
        ) {
          ed.palScroll = Math.max(
            0,
            Math.min(ed.geo.palContentH - ed.geo.pal.h, ed.palScroll + dy),
          );
          onScrollRender();
          return true;
        }
        return false;
      },
    };
  }

  private tap(h: Hit | null): void {
    if (this.typing && h?.k !== "chip") this.stopTyping();
    if (!h) return;
    switch (h.k) {
      case "tab":
        this.tab = h.cat;
        break;
      case "pal":
        if (!this.readOnly) this.insertItem(h.item, this.cursor);
        break;
      case "row":
        this.field = null;
        this.selected =
          this.selected && samePath(this.selected, h.path) ? null : h.path;
        if (!this.selected)
          this.cursor = {
            list: h.path.slice(0, -1),
            index: (h.path[h.path.length - 1] as number) + 1,
          };
        break;
      case "field":
        this.selected = null;
        this.field =
          this.field &&
          samePath(this.field.path, h.path) &&
          this.field.key === h.key
            ? null
            : { path: h.path, key: h.key, role: h.role };
        if (this.field?.role === "sig") {
          this.startTyping(h.path, h.key, h.role);
          this.field = null;
        }
        break;
      case "empty":
        this.selected = null;
        this.field = null;
        this.cursor = h.pos;
        break;
      case "tool":
        this.runTool(h.action);
        break;
      case "chip":
        this.applyChip(h.code);
        break;
      case "area":
        this.field = null;
        if (this.selected) this.selected = null;
        else this.cursor = { list: [], index: shownList(this.body).length };
        break;
      case "palArea":
        this.field = null;
        break;
    }
    this.opts.requestRender();
  }

  /** Palettenblock an einer Stelle einsetzen; Schleifen und Verzweigungen: Marke wandert hinein. */
  insertItem(item: PaletteItem, pos: InsertPos): void {
    let stmt: Stmt;
    try {
      const p = parseProgram(item.code);
      if (p.body.length !== 1) return;
      stmt = p.body[0]!;
    } catch {
      return;
    }
    const { body, path } = insertStmt(this.body, pos, stmt);
    const slots = innerSlots(getStmt(body, path) ?? stmt);
    this.cursor = slots.length
      ? { list: [...path, slots[0]!], index: 0 }
      : {
          list: path.slice(0, -1),
          index: (path[path.length - 1] as number) + 1,
        };
    this.field = null;
    this.change(body, null);
  }

  private moveBlock(from: BlockPath, to: InsertPos): void {
    const r = moveStmt(this.body, from, to);
    if (r) this.change(r.body, null);
    if (r)
      this.cursor = {
        list: r.path.slice(0, -1),
        index: (r.path[r.path.length - 1] as number) + 1,
      };
  }

  private deleteBlock(path: BlockPath): void {
    const { body, removed } = removeStmt(this.body, path);
    if (!removed) return;
    this.cursor = {
      list: path.slice(0, -1),
      index: path[path.length - 1] as number,
    };
    this.field = null;
    this.change(body, null);
  }

  private runTool(action: ToolAction): void {
    const sel = this.selected;
    if (!sel) return;
    let r: { body: Stmt[]; path: BlockPath } | null = null;
    switch (action) {
      case "up":
        r = shiftStmt(this.body, sel, -1);
        break;
      case "down":
        r = shiftStmt(this.body, sel, 1);
        break;
      case "out":
        r = outdentStmt(this.body, sel);
        break;
      case "in":
        r = indentStmt(this.body, sel);
        break;
      case "delete":
        this.deleteBlock(sel);
        return;
      case "else":
        this.change(toggleElse(this.body, sel), sel);
        return;
      case "elif":
        this.change(
          addElif(this.body, sel, { k: "bool", v: true, line: 0 }),
          sel,
        );
        return;
      case "unbranch": {
        const s = getStmt(this.body, sel);
        if (s?.k === "if")
          this.change(removeBranch(this.body, sel, s.branches.length - 1), sel);
        return;
      }
      case "done":
        this.cursor = {
          list: sel.slice(0, -1),
          index: (sel[sel.length - 1] as number) + 1,
        };
        this.selected = null;
        return;
    }
    if (r) this.change(r.body, r.path);
  }

  private applyChip(code: string | null): void {
    const fd = this.field;
    if (!fd) return;
    if (code === null) {
      this.startTyping(fd.path, fd.key, fd.role);
      this.field = null;
      return;
    }
    let e: Expr;
    try {
      e = parseExpression(code);
    } catch {
      return;
    }
    const next = setField(this.body, fd.path, fd.key, e);
    this.field = null;
    if (next) this.change(next, null);
  }

  private startTyping(path: BlockPath, key: string, role: SlotRole): void {
    this.stopTyping();
    const stage = this.opts.stage;
    const s = getStmt(this.body, path);
    if (!stage || !s) return;
    const fieldHit = this.hits.find(
      (h) => h.k === "field" && samePath(h.path, path) && h.key === key,
    ) as Extract<Hit, { k: "field" }> | undefined;
    const lang = this.lang;
    const input = document.createElement("input");
    input.type = "text";
    input.className = "ctl__text";
    input.spellcheck = false;
    input.autocomplete = "off";
    input.setAttribute("autocapitalize", "off");
    input.maxLength = 200;
    const current =
      key === "sig" && s.k === "def"
        ? `${s.name}(${s.params.join(", ")})`
        : (() => {
            const e = getField(s, key);
            return e ? printExpr(e) : "";
          })();
    input.value = current;
    input.setAttribute(
      "aria-label",
      T(
        lang,
        "Wert eintippen, Enter übernimmt, Escape bricht ab",
        "Type a value, Enter applies, Escape cancels",
      ),
    );
    const prog = this.geo.area;
    const left = fieldHit
      ? Math.max(prog.x + 4, Math.min(fieldHit.rect.x, prog.x + prog.w - 220))
      : prog.x + 8;
    const top = fieldHit
      ? fieldHit.rect.y + fieldHit.rect.h + 6
      : this.geo.top + 8;
    const width = Math.min(prog.w - 16, 360);
    const height = this.geo.compact ? 44 : 34;
    // Logische Koordinaten der Zeichenfläche → CSS-Pixel der Bühne (Zoom)
    const z = this.opts.zoom?.() ?? 1;
    Object.assign(input.style, {
      position: "absolute",
      left: `${left * z}px`,
      top: `${top * z}px`,
      width: `${width * z}px`,
      height: `${height * z}px`,
      zIndex: "3",
      fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
      fontSize: `${Math.round(15 * z)}px`,
      touchAction: "auto",
    });
    const commit = () => {
      const t = this.typing;
      if (!t) return;
      const text = t.input.value;
      let next: Stmt[] | null = null;
      if (role === "sig") {
        next = setSignature(this.body, path, text);
        if (!next) {
          t.error = T(
            lang,
            "Schreibe den Kopf als name(a, b), zum Beispiel go(n).",
            "Write the header as name(a, b), for example go(n).",
          );
          this.opts.requestRender();
          return;
        }
      } else {
        try {
          const e = parseExpression(text);
          next = setField(this.body, path, key, e);
          if (!next) {
            t.error = T(
              lang,
              "Links vom = muss ein Variablenname stehen.",
              "The left side of = must be a variable name.",
            );
            this.opts.requestRender();
            return;
          }
        } catch (err) {
          t.error =
            err instanceof LangError ? errorMessage(err, lang) : String(err);
          this.opts.requestRender();
          return;
        }
      }
      this.stopTyping();
      this.change(next, null);
    };
    input.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        commit();
      } else if (ev.key === "Escape") {
        ev.preventDefault();
        this.stopTyping();
        this.opts.requestRender();
      }
      ev.stopPropagation();
    });
    input.addEventListener("pointerdown", (ev) => ev.stopPropagation());
    stage.append(input);
    this.typing = {
      path,
      key,
      role,
      input,
      error: "",
      box: { x: left, y: top, w: width, h: height },
    };
    input.focus();
    input.select();
  }

  private stopTyping(): void {
    if (this.typing) {
      this.typing.input.remove();
      this.typing = null;
    }
  }

  /* ----------------------------- Tastatur ----------------------------- */

  /** Ziele für `ctx.setKeyTargets` (Palette, Blöcke, Felder, Knöpfe, Vorschläge). */
  keyTargets(): KeyTarget[] {
    const lang = this.lang;
    const out: KeyTarget[] = [];
    const act = (h: Hit) => () => this.tap(h);
    for (const h of this.hits) {
      switch (h.k) {
        case "tab":
          out.push({
            id: `blk-tab-${h.cat}`,
            label: T(
              lang,
              `Blockgruppe ${this.opts.categories.find((c) => c.id === h.cat)?.label.de}`,
              `Block group ${this.opts.categories.find((c) => c.id === h.cat)?.label.en}`,
            ),
            rect: h.rect,
            activate: act(h),
          });
          break;
        case "pal":
          out.push({
            id: `blk-pal-${h.item.id}`,
            label: T(
              lang,
              `Block ${firstLine(h.item.code)} einfügen${h.item.hint ? ` (${h.item.hint.de})` : ""}`,
              `Insert block ${firstLine(h.item.code)}${h.item.hint ? ` (${h.item.hint.en})` : ""}`,
            ),
            rect: h.rect,
            disabled: this.readOnly,
            activate: act(h),
          });
          break;
        case "row": {
          const s = getStmt(this.body, h.path);
          const text = s
            ? this.segments({
                kind: "stmt",
                path: h.path,
                branch: 0,
                depth: 0,
                y: 0,
                h: 0,
                line: 0,
                stmt: s,
              })
                .map((p) => p.text)
                .join("")
            : "";
          out.push({
            id: `blk-row-${pathKey(h.path)}`,
            label: T(lang, `Block ${text} auswählen`, `Select block ${text}`),
            rect: h.rect,
            activate: act(h),
          });
          break;
        }
        case "field": {
          const s = getStmt(this.body, h.path);
          const e = s ? getField(s, h.key) : null;
          out.push({
            id: `blk-fld-${pathKey(h.path)}-${h.key}`,
            label: T(
              lang,
              `Feld ${e ? printExpr(e) : ""} ändern`,
              `Change field ${e ? printExpr(e) : ""}`,
            ),
            rect: h.rect,
            activate: act(h),
          });
          break;
        }
        case "empty":
          out.push({
            id: `blk-empty-${pathKey(h.pos.list)}`,
            label: T(
              lang,
              "Leere Stelle: Einfügemarke hierher",
              "Empty place: move the insert marker here",
            ),
            rect: h.rect,
            activate: act(h),
          });
          break;
        case "tool":
          out.push({
            id: `blk-tool-${h.action}`,
            label: h.label,
            rect: h.rect,
            activate: act(h),
          });
          break;
        case "chip":
          out.push({
            id: `blk-chip-${h.code ?? "type"}`,
            label: h.label,
            rect: h.rect,
            activate: act(h),
          });
          break;
      }
    }
    return out;
  }
}

/* ------------------------------ Hilfen ---------------------------------- */

function contains(r: Rect, x: number, y: number): boolean {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/** Erste Zeile eines Palettenblocks; `for i in range(n):` mit leerem Körper heißt wie im Programm „repeat n ×“. */
function firstLine(code: string): string {
  const line = code.split("\n")[0]!;
  const m = /^for [A-Za-z_]\w* in range\(([^,()]+)\):$/.exec(line);
  return m ? `repeat ${m[1]} ×` : line;
}

/** Text kürzen, bis er in `w` passt (mit „…“). */
export function fitText(
  g: CanvasRenderingContext2D,
  text: string,
  w: number,
): string {
  if (g.measureText(text).width <= w) return text;
  let t = text;
  while (t.length > 1 && g.measureText(t + "…").width > w) t = t.slice(0, -1);
  return t + "…";
}

function wrapText(
  g: CanvasRenderingContext2D,
  text: string,
  w: number,
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const word of words) {
    const next = cur ? `${cur} ${word}` : word;
    if (g.measureText(next).width > w && cur) {
      lines.push(cur);
      cur = word;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Form eines Blocks: zarte Füllung in der Farbe der Gruppe, Leiste links, Rahmen. */
function blockShape(
  g: CanvasRenderingContext2D,
  r: Rect,
  color: string,
  theme: Theme,
  selected: boolean,
): void {
  roundRect(g, r.x, r.y, r.w, r.h, 7);
  g.fillStyle = theme.bg;
  g.fill();
  roundRect(g, r.x, r.y, r.w, r.h, 7);
  g.fillStyle = withAlpha(color, theme.dark ? 0.28 : 0.16);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = selected ? 3 : 1.2;
  g.stroke();
  g.fillStyle = color;
  roundRect(g, r.x, r.y, 5, r.h, 2.5);
  g.fill();
}
