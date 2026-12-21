import {
  defineSimulation,
  prefersReducedMotion,
  Surface,
  TapTarget,
  Tween,
  type KeyTarget,
  type Rect,
} from "../../../sim-core";
import {
  BlockEditor,
  decodeSource,
  encodeSource,
  errorMessage,
  printProgram,
  StepPlayer,
  type LangError,
  type PaletteItem,
  type Program,
  type Step,
} from "../../../sim-core/info";
import { inside, type View } from "./common";
import { DEFAULT_FREE_WORLD, LEVELS, levelById, type Level } from "./levels";
import {
  blockCount,
  readProgram,
  runOnWorld,
  type RState,
  type RunOutcome,
} from "./model";
import {
  CATEGORIES,
  categoryOf,
  fieldOptions,
  hintOf,
  paletteFor,
} from "./palette";
import { drawBuild, type BuildState, type StatusKind } from "./scene-build";
import { applyTool, drawEdit, type Tool } from "./scene-edit";
import { drawQuiz } from "./scene-quiz";
import { drawTrace } from "./scene-trace";
import { STRINGS } from "./strings";
import { checkTask, makeTask, type RobotTask } from "./tasks";
import {
  cellIndex,
  emptyWorld,
  MAX_H,
  MAX_W,
  parseWorld,
  worldToText,
  type World,
} from "./world";

const L = (de: string, en: string) => ({ de, en });

type Mode = "bauen" | "ablauf" | "welt" | "ueben";

/** Schritte je Sekunde für die fünf Tempo-Stufen. */
const SPEEDS = [1, 2, 4, 8, 20] as const;
/** Dauer des gleitenden Übergangs zwischen zwei Schritten (ms). */
const SLIDE_MS = 220;

const enc = encodeSource;
const visibleRun = (v: Record<string, unknown>) =>
  v.mode === "bauen" || v.mode === "ablauf";
const multiWorld = (v: Record<string, unknown>) =>
  levelById(String(v.lv)).worlds.length > 1;

/**
 * Programmieren mit Blöcken: ein Roboter in einer Miniwelt. Programm aus
 * Blöcken oder als Text bauen, in mehreren Testwelten prüfen, Schritt für
 * Schritt mit Variablen und Aufrufstapel verfolgen, eigene Welten bauen und
 * üben.
 */
export default defineSimulation({
  id: "roboter-programmieren",
  animated: true,
  animatedIf: (v) => v.mode === "bauen" || v.mode === "ablauf",
  layout: { aspect: 1.7, aspectNarrow: 0.62, aspectPhone: 0.42 },
  images: {
    roboter: "lernroboter.webp",
    sauger: "saugroboter.webp",
    treppe: "treppe.webp",
    muenzen: "muenzen.webp",
    labyrinth: "heckenlabyrinth.webp",
    fliesen: "fliesen.webp",
    zaehler: "handzaehler.webp",
    bausteine: "bausteine.webp",
    pfeile: "pfeilkarten.webp",
    matte: "spielmatte.webp",
  },
  params: [
    {
      key: "mode",
      type: "choice",
      label: L("Ansicht", "View"),
      options: [
        { value: "bauen", label: L("Programm bauen", "Build a program") },
        { value: "ablauf", label: L("Schritt für Schritt", "Step by step") },
        { value: "welt", label: L("Welt bauen", "Build a world") },
        { value: "ueben", label: L("Üben", "Practice") },
      ],
      default: "bauen",
    },
    {
      key: "lv",
      type: "choice",
      label: L("Level", "Level"),
      options: LEVELS.map((l) => ({
        value: l.id,
        label: L(`${l.no}. ${l.title.de}`, `${l.no}. ${l.title.en}`),
      })),
      default: "gerade",
      display: "menu",
      visibleIf: visibleRun,
    },
    {
      key: "ed",
      type: "choice",
      label: L("Programm als", "Program as"),
      options: [
        { value: "blocks", label: L("Blöcke", "Blocks") },
        { value: "text", label: L("Text (Python)", "Text (Python)") },
      ],
      default: "blocks",
      help: L(
        "Beides ist dasselbe Programm: Eine Änderung in den Blöcken ändert den Text und umgekehrt.",
        "Both are the same program: a change in the blocks changes the text and vice versa.",
      ),
      visibleIf: (v) => v.mode === "bauen",
    },
    {
      key: "wv",
      type: "number",
      label: L("Testwelt", "Test world"),
      min: 1,
      max: 3,
      step: 1,
      default: 1,
      help: L(
        "Ab Level 5 gibt es mehrere Welten. Gelöst ist ein Level erst, wenn das Programm in jeder Welt klappt.",
        "From level 5 on there are several worlds. A level is solved only when the program works in every world.",
      ),
      visibleIf: (v) => visibleRun(v) && multiWorld(v),
    },
    {
      key: "sp",
      type: "choice",
      label: L("Tempo", "Speed"),
      options: [
        { value: "0", label: L("sehr langsam", "very slow") },
        { value: "1", label: L("langsam", "slow") },
        { value: "2", label: L("mittel", "medium") },
        { value: "3", label: L("schnell", "fast") },
        { value: "4", label: L("sehr schnell", "very fast") },
      ],
      default: "2",
      visibleIf: visibleRun,
    },
    {
      key: "ww",
      type: "number",
      label: L("Breite der Welt", "Width of the world"),
      min: 3,
      max: MAX_W,
      step: 1,
      default: 8,
      visibleIf: (v) => v.mode === "welt",
    },
    {
      key: "wh",
      type: "number",
      label: L("Höhe der Welt", "Height of the world"),
      min: 3,
      max: MAX_H,
      step: 1,
      default: 5,
      visibleIf: (v) => v.mode === "welt",
    },
    {
      key: "w",
      type: "text",
      label: L("Welt", "World"),
      default: DEFAULT_FREE_WORLD,
      maxLength: 120,
      control: false,
    },
    {
      key: "prg",
      type: "text",
      label: L("Programm", "Program"),
      default: "",
      maxLength: 4000,
      control: false,
    },
    {
      key: "qn",
      type: "number",
      label: L("Aufgabe Nr.", "Task no."),
      min: 1,
      max: 999,
      step: 1,
      default: 1,
      visibleIf: (v) => v.mode === "ueben",
    },
    {
      key: "qa",
      type: "text",
      label: L("Deine Antwort", "Your answer"),
      default: "",
      maxLength: 12,
      placeholder: L("Nummer oder Zahl", "number"),
      visibleIf: (v) => v.mode === "ueben",
    },
  ],
  actions: [
    { id: "first", label: L("⏮ Anfang", "⏮ Start"), visibleIf: visibleRun },
    { id: "prev", label: L("◀ Zurück", "◀ Back"), visibleIf: visibleRun },
    {
      id: "next",
      label: L("Vor ▶", "Next ▶"),
      primary: true,
      visibleIf: visibleRun,
    },
    { id: "last", label: L("Ende ⏭", "End ⏭"), visibleIf: visibleRun },
    {
      id: "starter",
      label: L("Startprogramm", "Starter program"),
      visibleIf: (v) => v.mode === "bauen",
    },
    {
      id: "solution",
      label: L("Musterlösung", "Sample solution"),
      visibleIf: (v) => v.mode === "bauen" && v.lv !== "frei",
    },
    {
      id: "wclear",
      label: L("Leere Welt", "Empty world"),
      visibleIf: (v) => v.mode === "welt",
    },
    {
      id: "wbuild",
      label: L("Mit dieser Welt programmieren", "Program with this world"),
      primary: true,
      visibleIf: (v) => v.mode === "welt",
    },
    {
      id: "check",
      label: L("Prüfen", "Check"),
      primary: true,
      visibleIf: (v) => v.mode === "ueben",
    },
    {
      id: "qnext",
      label: L("Nächste Aufgabe", "Next task"),
      visibleIf: (v) => v.mode === "ueben",
    },
  ],
  hint: (v) =>
    v.mode === "bauen"
      ? L(
          "Blöcke links antippen oder ins Programm ziehen; ein Block im Programm lässt sich antippen, verschieben und löschen. ▶ startet, „Vor“ geht einen Schritt.",
          "Tap blocks on the left or drag them into the program; a block in the program can be tapped, moved and deleted. ▶ starts, “Next” goes one step.",
        )
      : v.mode === "ablauf"
        ? L(
            "Die markierte Zeile läuft gerade. Bei jeder Zuweisung steht alter → neuer Wert; ein eigener Befehl erscheint beim Aufruf im Aufrufstapel.",
            "The highlighted line is running. Every assignment shows old → new value; an own command appears in the call stack when it is called.",
          )
        : v.mode === "welt"
          ? L(
              "Werkzeug wählen und Felder antippen. Danach „Mit dieser Welt programmieren“.",
              "Choose a tool and tap squares. Then “Program with this world”.",
            )
          : L(
              "Antwort antippen oder Nummer bzw. Zahl eingeben, dann „Prüfen“.",
              "Tap an answer or enter its number or the figure, then “Check”.",
            ),
  readouts: [
    { key: "info", label: L("Gerade", "Now") },
    { key: "blocks", label: L("Blöcke im Programm", "Blocks in the program") },
    {
      key: "cmds",
      label: L("Ausgeführte Roboterbefehle", "Robot commands executed"),
    },
    { key: "conds", label: L("Geprüfte Bedingungen", "Conditions checked") },
  ],
  presets: [
    {
      id: "start",
      label: L(
        "Level 1: geradeaus (Sequenz)",
        "Level 1: straight ahead (sequence)",
      ),
      values: { mode: "bauen", lv: "gerade", prg: "", ed: "blocks" },
    },
    {
      id: "treppe",
      label: L(
        "Treppe: Musterlösung mit repeat (5 Blöcke, 16 Befehle)",
        "Stairs: sample solution with repeat (5 blocks, 16 commands)",
      ),
      values: {
        mode: "bauen",
        lv: "treppe",
        prg: enc(levelById("treppe").solution),
        ed: "blocks",
      },
    },
    {
      id: "fest",
      label: L(
        "Feste Zahl klappt nur in einer Welt (Level 5)",
        "A fixed count works in one world only (level 5)",
      ),
      values: {
        mode: "bauen",
        lv: "bis-wand",
        prg: enc("for i in range(5):\n    move()"),
        wv: 2,
        ed: "blocks",
      },
    },
    {
      id: "ifwhile",
      label: L(
        "if wiederholt nicht: 3 Münzen, 1 pick()",
        "if does not repeat: 3 coins, 1 pick()",
      ),
      values: {
        mode: "ablauf",
        lv: "frei",
        w: ".3../....@1,0,E",
        prg: enc("if on_coin():\n    pick()"),
      },
    },
    {
      id: "zaehler",
      label: L(
        "Zähler: count = count + 1 Schritt für Schritt",
        "Counter: count = count + 1 step by step",
      ),
      values: {
        mode: "ablauf",
        lv: "zaehlen",
        prg: enc(levelById("zaehlen").solution),
        wv: 1,
      },
    },
    {
      id: "def",
      label: L(
        "def legt fest, der Aufruf führt aus (Level 9)",
        "def defines, the call runs it (level 9)",
      ),
      values: {
        mode: "ablauf",
        lv: "kehrt",
        prg: enc(levelById("kehrt").solution),
        wv: 1,
      },
    },
    {
      id: "stufen",
      label: L(
        "Parameter: step(1), step(2), step(3) im Aufrufstapel",
        "Parameter: step(1), step(2), step(3) in the call stack",
      ),
      values: {
        mode: "ablauf",
        lv: "stufen",
        prg: enc(levelById("stufen").solution),
      },
    },
    {
      id: "labyrinth",
      label: L(
        "Labyrinth: Rechte-Hand-Regel in zwei Welten",
        "Maze: right-hand rule in two worlds",
      ),
      values: {
        mode: "bauen",
        lv: "labyrinth",
        prg: enc(levelById("labyrinth").solution),
        ed: "blocks",
      },
    },
    {
      id: "endlos",
      label: L(
        "Endlosschleife: angehalten nach 2000 Schritten",
        "Endless loop: stopped after 2000 steps",
      ),
      values: {
        mode: "bauen",
        lv: "frei",
        w: DEFAULT_FREE_WORLD,
        prg: enc("while True:\n    turn_left()"),
        ed: "text",
      },
    },
    {
      id: "quadrat",
      label: L(
        "Quadrat als Text: verschachtelte Schleifen (12 Felder)",
        "Square as text: nested loops (12 squares)",
      ),
      values: {
        mode: "bauen",
        lv: "quadrat",
        prg: enc(levelById("quadrat").solution),
        ed: "text",
      },
    },
    {
      id: "welt",
      label: L("Eigene Welt bauen", "Build your own world"),
      values: { mode: "welt", w: DEFAULT_FREE_WORLD, ww: 8, wh: 5 },
    },
    {
      id: "quiz",
      label: L("Üben: 12 Aufgabenarten", "Practice: 12 kinds of tasks"),
      values: { mode: "ueben", qn: 1, qa: "" },
    },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t("canvas"));
    surface.autoZoom(760, 450);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const still = () => prefersReducedMotion();
    const tr = (key: string, vars: Record<string, string | number> = {}) =>
      ctx
        .t(key)
        .replace(/\{(\w+)\}/g, (m: string, k: string) =>
          k in vars ? String(vars[k]) : m,
        );
    const speed = () => SPEEDS[Math.max(0, Math.min(4, Number(p.sp) || 0))]!;

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = "";
    const tween = new Tween(SLIDE_MS);
    let prevWorld: World | null = null;

    let level: Level = levelById(String(p.lv));
    let program: Program | null = null;
    let syntax: LangError | null = null;
    let runs: RunOutcome[] = [];
    /** Platzhalter-Schritt, solange es keinen Lauf gibt (Schreibfehler). */
    const idleStep = (w: World): Step<RState> => ({
      state: {
        world: w,
        vars: [],
        stack: [L("Hauptprogramm", "main program")],
        output: [],
        kind: "start",
        bump: false,
      },
      line: 0,
      text: L("", ""),
      counters: {},
    });
    const player = new StepPlayer<RState>([idleStep(freeWorld())]);
    let hasSteps = false;
    /** Programm wurde in der gewählten Welt bis zum Ende ausgeführt (Ergebnis zeigen). */
    let ran = false;
    let editWorld: World = freeWorld();
    let tool: Tool = "wall";
    let focusCell: { x: number; y: number } | null = null;

    // Üben
    let task: RobotTask = makeTask(1);
    let qVerdict: "ok" | "wrong" | "invalid" | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    function freeWorld(): World {
      return parseWorld(String(p.w)) ?? parseWorld(DEFAULT_FREE_WORLD)!;
    }
    function worlds(): World[] {
      if (level.id === "frei") return [freeWorld()];
      return level.worlds.map((w) => parseWorld(w)!);
    }
    function source(): string {
      return p.prg ? decodeSource(String(p.prg)) : level.starter;
    }
    const wIndex = () =>
      Math.max(0, Math.min(worlds().length - 1, Math.round(Number(p.wv)) - 1));

    /* ---------------- Block-Editor ---------------- */
    const palette: PaletteItem[] = [];
    const editor: BlockEditor = new BlockEditor({
      lang: ctx.lang,
      palette,
      categories: CATEGORIES,
      categoryOf,
      fieldOptions: (role, stmt) => fieldOptions(editor.program, role, stmt),
      hintOf,
      onChange: (body) => {
        ctx.set({ prg: enc(printProgram(body)) });
      },
      requestRender: () => ctx.requestRender(),
      stage: ctx.stage,
      emptyText: L(
        "Tippe links einen Block an oder ziehe ihn hierher.",
        "Tap a block on the left or drag it here.",
      ),
      zoom: () => surface.zoom,
    });
    const blocksActive = () => mode() === "bauen" && p.ed !== "text" && !syntax;
    const edPtr = editor.pointer();
    const guarded: Parameters<Surface["addTarget"]>[0] = {
      contains: (x, y) => blocksActive() && edPtr.contains(x, y),
      pointerDown: (e) => blocksActive() && edPtr.pointerDown(e),
      pointerMove: (e) => edPtr.pointerMove(e),
      pointerUp: (e) => edPtr.pointerUp(e),
      hover: (e) => edPtr.hover(blocksActive() ? e : null),
      wheel: (x, y, d) => blocksActive() && edPtr.wheel(x, y, d),
    };
    surface.addTarget(guarded);

    /* ---------------- Textfeld (Text-Modus) ---------------- */
    let area: HTMLTextAreaElement | null = null;
    function textArea(): HTMLTextAreaElement {
      if (area) return area;
      const a = document.createElement("textarea");
      a.spellcheck = false;
      a.setAttribute("autocapitalize", "off");
      a.setAttribute("autocomplete", "off");
      a.setAttribute(
        "aria-label",
        ctx.lang === "de" ? "Programm als Text" : "Program as text",
      );
      a.wrap = "off";
      Object.assign(a.style, {
        position: "absolute",
        zIndex: "2",
        resize: "none",
        border: "none",
        outline: "none",
        background: "transparent",
        padding: "10px 12px",
        boxSizing: "border-box",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
        lineHeight: "1.45",
        touchAction: "auto",
      });
      a.addEventListener("input", () => {
        ctx.set({ prg: enc(a.value) });
      });
      a.addEventListener("keydown", (ev) => {
        ev.stopPropagation();
        if (ev.key === "Escape") a.blur();
        if (ev.key === "Enter" && !ev.shiftKey && !ev.ctrlKey && !ev.metaKey) {
          // Einrückung übernehmen, nach „:“ eine Stufe mehr
          const pos = a.selectionStart;
          const before = a.value.slice(0, pos);
          const line = before.slice(before.lastIndexOf("\n") + 1);
          let ind = /^ */.exec(line)![0];
          if (/:\s*$/.test(line)) ind += "    ";
          ev.preventDefault();
          a.setRangeText(`\n${ind}`, pos, a.selectionEnd, "end");
          a.dispatchEvent(new Event("input"));
        }
      });
      a.addEventListener("pointerdown", (ev) => ev.stopPropagation());
      ctx.stage.append(a);
      area = a;
      return a;
    }
    function placeTextArea(r: Rect | null): void {
      const show = r !== null && mode() === "bauen" && p.ed === "text";
      if (!show) {
        if (area) area.style.display = "none";
        return;
      }
      const a = textArea();
      const z = surface.zoom;
      Object.assign(a.style, {
        display: "block",
        left: `${r.x * z}px`,
        top: `${r.y * z}px`,
        width: `${r.w * z}px`,
        height: `${r.h * z}px`,
        fontSize: `${Math.round((v0compact() ? 14 : 15) * z)}px`,
        color: ctx.theme.text,
        caretColor: ctx.theme.series[0],
      });
      if (document.activeElement !== a && a.value !== source())
        a.value = source();
    }
    const v0compact = () => surface.width < 560;

    /* ---------------- Programm ausführen ---------------- */
    function rebuild(): void {
      level = levelById(String(p.lv));
      const res = readProgram(source());
      program = res.program;
      syntax = res.error;
      const goals = level.id === "frei" ? (["free"] as const) : level.goals;
      runs = program ? worlds().map((w) => runOnWorld(program!, w, goals)) : [];
      if (program) editor.setBody(program.body);
      palette.splice(
        0,
        palette.length,
        ...paletteFor(
          level.id === "frei"
            ? LEVELS[LEVELS.length - 1]!.palette
            : level.palette,
          program?.body ?? [],
        ),
      );
      loadPlayer();
      ran = false;
    }
    function loadPlayer(): void {
      const run = runs[wIndex()];
      player.load(
        run ? run.steps : [idleStep(worlds()[wIndex()] ?? freeWorld())],
      );
      hasSteps = !!run;
      prevWorld = null;
      tween.finish();
    }
    function currentWorld(): World {
      const st = hasSteps ? player.step.state : null;
      return st ? st.world : (worlds()[wIndex()] ?? freeWorld());
    }
    function trail(): number[] {
      const out: number[] = [];
      if (!hasSteps) return out;
      for (let i = 0; i <= player.index; i++) {
        const w = player.steps[i]!.state.world;
        const c = cellIndex(w, w.x, w.y);
        if (out[out.length - 1] !== c) out.push(c);
      }
      return out;
    }
    function noteStep(before: World | null): void {
      prevWorld = before;
      if (before && !still()) tween.play();
      else tween.finish();
      if (player.atEnd) {
        ran = true;
        ctx.announce(tr("announceRun", { v: statusText().text }));
      }
    }
    function stepBy(d: 1 | -1): void {
      const before = hasSteps ? player.step.state.world : null;
      ctx.clock.pause();
      const moved = d > 0 ? player.next() : player.prev();
      if (moved) {
        noteStep(before);
        if (!player.atEnd) ctx.announce(player.describe(ctx.lang));
      }
    }

    /** Satz unter der Welt: bereit, aktueller Schritt, Fehler oder Ergebnis. */
    function statusText(): { text: string; kind: StatusKind } {
      if (syntax)
        return { text: errorMessage(syntax, ctx.lang), kind: "error" };
      const run = runs[wIndex()];
      if (!run || !hasSteps) return { text: tr("statusReady"), kind: "info" };
      if (player.atEnd) {
        if (run.error) return { text: run.verdict[ctx.lang], kind: "error" };
        if (level.id === "frei")
          return { text: run.verdict[ctx.lang], kind: "ok" };
        const n = runs.length;
        const k = runs.filter((r) => r.success).length;
        const own = run.verdict[ctx.lang];
        if (n > 1)
          return {
            text: `${own} ${tr(k === n ? "statusAll" : "statusSome", { k, n })}`,
            kind: k === n ? "ok" : "fail",
          };
        return { text: own, kind: run.success ? "ok" : "fail" };
      }
      if (player.index === 0)
        return {
          text: `${player.step.text[ctx.lang]} ${tr("statusReady")}`,
          kind: "info",
        };
      return {
        text: player.step.text[ctx.lang],
        kind: player.step.state.kind === "error" ? "error" : "step",
      };
    }

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      qVerdict = res;
      if (res === "invalid") return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === "ok") {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(res === "ok" ? "qOk" : "qNo"));
    }

    /* ---------------- Welt bauen ---------------- */
    function setWorld(w: World): void {
      editWorld = w;
      ctx.set({ w: worldToText(w) });
    }
    function resized(w: World, nw: number, nh: number): World {
      const out = emptyWorld(nw, nh);
      for (let y = 0; y < Math.min(nh, w.h); y++)
        for (let x = 0; x < Math.min(nw, w.w); x++) {
          const a = cellIndex(w, x, y);
          const b = cellIndex(out, x, y);
          out.wall[b] = w.wall[a]!;
          out.coins[b] = w.coins[a]!;
          out.target[b] = w.target[a]!;
          if (w.goal === a) out.goal = b;
        }
      out.x = Math.min(w.x, nw - 1);
      out.y = Math.min(w.y, nh - 1);
      out.dir = w.dir;
      out.wall[cellIndex(out, out.x, out.y)] = false;
      return out;
    }

    /* ---------------- Tippen ---------------- */
    function tap(id: string): void {
      if (id.startsWith("wv")) {
        ctx.set({ wv: Number(id.slice(2)) });
        return;
      }
      if (id.startsWith("tool-")) {
        tool = id.slice(5) as Tool;
        ctx.announce(`${tr("toolLabel")}: ${tr(`t_${tool}`)}`);
        refresh();
        return;
      }
      if (id.startsWith("cell-")) {
        const [x, y] = id.slice(5).split("-").map(Number) as [number, number];
        focusCell = { x, y };
        const next = applyTool(editWorld, tool, x, y);
        if (next) setWorld(next);
        refresh();
        return;
      }
      if (id.startsWith("opt")) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
    }

    /* ---------------- Anzeige ---------------- */
    function updateReadouts(): void {
      const m = mode();
      if (m === "bauen" || m === "ablauf") {
        const c = hasSteps ? player.step.counters : {};
        ctx.readout(
          "info",
          hasSteps
            ? tr("rdStep", { k: player.index, n: player.length - 1 })
            : tr("rdLevel", { n: level.no, t: level.title[ctx.lang] }),
        );
        ctx.readout("blocks", String(blockCount(program)));
        ctx.readout("cmds", String(c.commands ?? 0));
        ctx.readout("conds", String(c.conditions ?? 0));
      } else if (m === "welt") {
        ctx.readout("info", tr("rdEdit", { w: editWorld.w, h: editWorld.h }));
        ctx.readout("blocks", null);
        ctx.readout("cmds", null);
        ctx.readout("conds", null);
      } else {
        ctx.readout(
          "info",
          tr("rdScore", { k: score.right, n: score.total, s: score.streak }),
        );
        ctx.readout("blocks", null);
        ctx.readout("cmds", null);
        ctx.readout("conds", null);
      }
    }
    function canvasLabel(): void {
      const k = {
        bauen: "canvasBuild",
        ablauf: "canvasTrace",
        welt: "canvasEdit",
        ueben: "canvasQuiz",
      }[mode()];
      surface.canvas.setAttribute("aria-label", ctx.t(k));
    }
    function refresh(): void {
      updateReadouts();
      ctx.requestRender();
    }

    function viewFor(): View {
      return {
        g: surface.g,
        th: ctx.theme,
        lang: ctx.lang,
        fmt: ctx.fmt,
        tr,
        hit: (id, r, label) => hits.push({ id, r, label }),
        still: still(),
        compact: surface.width < 560,
        image: (key) => ctx.images.get(key) ?? null,
      };
    }

    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--)
          if (inside(hits[i]!.r, px, py)) return hits[i]!.id;
        return null;
      },
      onTap: tap,
    });

    rebuild();

    return {
      update(changed, source) {
        const fresh = source === "init" || source === "replace";
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        // Neues Level: Startprogramm und erste Testwelt (nur bei Eingabe, sonst gilt der Link)
        if (source === "input" && changed.has("lv")) {
          ctx.set({ prg: "", wv: 1 });
        }
        if (source === "input" && any("ww", "wh")) {
          setWorld(
            resized(
              freeWorld(),
              Math.round(Number(p.ww)),
              Math.round(Number(p.wh)),
            ),
          );
        }
        if (fresh || changed.has("w")) {
          editWorld = freeWorld();
          if (fresh && (editWorld.w !== p.ww || editWorld.h !== p.wh))
            ctx.set({ ww: editWorld.w, wh: editWorld.h });
        }
        if (fresh || any("lv", "prg", "w")) rebuild();
        else if (changed.has("wv")) {
          loadPlayer();
          ran = false;
        }
        if (any("mode", "ed")) {
          ctx.clock.pause();
          editor.closeOverlays();
        }
        if (fresh || changed.has("qn")) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has("qa") && qVerdict !== "ok") qVerdict = null;
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === "first") {
          ctx.clock.pause();
          player.first();
          prevWorld = null;
          tween.finish();
        } else if (id === "last") {
          ctx.clock.pause();
          const before = hasSteps ? player.step.state.world : null;
          if (player.last()) noteStep(before);
        } else if (id === "next") stepBy(1);
        else if (id === "prev") stepBy(-1);
        else if (id === "starter") {
          ctx.set({ prg: "" });
          return;
        } else if (id === "solution") {
          ctx.set({ prg: enc(level.solution) });
          return;
        } else if (id === "wclear") {
          const w = emptyWorld(editWorld.w, editWorld.h);
          setWorld(w);
        } else if (id === "wbuild") {
          ctx.set({
            mode: "bauen",
            lv: "frei",
            prg: p.lv === "frei" ? p.prg : "",
          });
          return;
        } else if (id === "check") runCheck();
        else if (id === "qnext") {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: "" });
          return;
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if ((m !== "bauen" && m !== "ablauf") || !hasSteps) {
          ctx.clock.pause();
          return;
        }
        if (player.atEnd) player.first();
        const before = player.step.state.world;
        const taken = player.advance(Math.min(dt, 0.1), speed());
        if (taken > 0) {
          prevWorld = before;
          if (!still() && speed() <= 4)
            tween.play(Math.min(SLIDE_MS, 900 / speed()));
          else tween.finish();
        }
        if (player.atEnd) {
          ctx.clock.pause();
          ran = true;
          ctx.announce(tr("announceRun", { v: statusText().text }));
        }
        updateReadouts();
      },
      resetTime() {
        player.first();
        prevWorld = null;
        tween.finish();
        refresh();
      },
      render() {
        surface.begin();
        const v = viewFor();
        hits = [];
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const t = tween.value;
        const st = hasSteps ? player.step.state : null;
        const world = currentWorld();
        let editorKeys: KeyTarget[] = [];
        let textRect: Rect | null = null;
        const m = mode();
        if (m === "bauen") {
          const line = st && player.index > 0 ? player.step.line : 0;
          editor.activeLine = st?.kind === "error" ? 0 : line;
          editor.errorLine = st?.kind === "error" ? player.step.line : 0;
          const s: BuildState = {
            level,
            world,
            from: tween.running ? prevWorld : null,
            t,
            bump: st?.bump ?? false,
            trail: trail(),
            worldCount: worlds().length,
            wv: wIndex(),
            results: ran ? runs.map((x) => (x.success ? "ok" : "no")) : null,
            status: statusText(),
            output: st?.output ?? [],
            editor,
            textMode: p.ed === "text",
            syntaxError:
              syntax && p.ed !== "text" ? errorMessage(syntax, ctx.lang) : null,
            textNote:
              syntax && p.ed === "text" ? errorMessage(syntax, ctx.lang) : null,
          };
          const lay = drawBuild(v, r, s);
          if (p.ed === "text") textRect = lay.editorRect;
          else if (!syntax) editorKeys = editor.keyTargets();
        } else if (m === "ablauf") {
          const lines = source().split("\n");
          const label =
            worlds().length > 1 ? tr("tabWorld", { n: wIndex() + 1 }) : "";
          drawTrace(v, r, {
            world,
            from: tween.running ? prevWorld : null,
            t,
            bump: st?.bump ?? false,
            trail: trail(),
            lines,
            active: st && st.kind !== "error" ? player.step.line : 0,
            errorLine: st?.kind === "error" ? player.step.line : 0,
            vars: st?.vars ?? [],
            stack: st?.stack ?? [L("Hauptprogramm", "main program")],
            output: st?.output ?? [],
            status: statusText(),
            k: hasSteps ? player.index : 0,
            n: hasSteps ? player.length - 1 : 0,
            worldLabel: label,
          });
        } else if (m === "welt") {
          drawEdit(v, r, { world: editWorld, tool, focus: focusCell });
        } else {
          drawQuiz(v, r, {
            task,
            answer: String(p.qa),
            verdict: qVerdict,
            tries: qTries,
            score,
          });
        }
        placeTextArea(textRect);
        if (tween.running) ctx.requestRender();
        const targets = hits.filter((h) => h.label);
        const own: KeyTarget[] = targets.map((h) => ({
          id: h.id,
          label: h.label!,
          rect: h.r,
          activate: () => tap(h.id),
        }));
        const all = [...own, ...editorKeys];
        const sig = all
          .map(
            (k) =>
              `${k.id}:${k.label}:${k.rect ? Math.round(k.rect.x) + "," + Math.round(k.rect.y) : ""}`,
          )
          .join("|");
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => {
        editor.destroy();
        area?.remove();
        surface.destroy();
      },
    };
  },
});
