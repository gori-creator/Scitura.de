import { describe, expect, it } from "vitest";
import {
  LEVELS,
  levelById,
  DEFAULT_FREE_WORLD,
} from "../src/simulations/informatik/roboter-programmieren/levels";
import {
  blockCount,
  checkGoals,
  dirAfter,
  MAX_STEPS,
  readProgram,
  runAll,
  runOnWorld,
} from "../src/simulations/informatik/roboter-programmieren/model";
import {
  coinsLeft,
  parseWorld,
  worldToText,
  type World,
} from "../src/simulations/informatik/roboter-programmieren/world";
import { decodeSource, encodeSource, errorMessage } from "../src/sim-core/info";
import {
  categoryOf,
  fieldOptions,
  hintOf,
  PALETTE,
  paletteFor,
  userDefs,
} from "../src/simulations/informatik/roboter-programmieren/palette";
import { applyTool } from "../src/simulations/informatik/roboter-programmieren/scene-edit";
import {
  checkTask,
  makeTask,
  TASK_COUNT,
} from "../src/simulations/informatik/roboter-programmieren/tasks";
import sim from "../src/simulations/informatik/roboter-programmieren/index";

const W = (text: string): World => {
  const w = parseWorld(text);
  if (!w) throw new Error(`Welt ungültig: ${text}`);
  return w;
};

function run(
  src: string,
  world: string,
  goals: Parameters<typeof runOnWorld>[2] = ["free"],
) {
  const { program, error } = readProgram(src);
  if (!program)
    throw new Error(error ? errorMessage(error, "de") : "kein Programm");
  return runOnWorld(program, W(world), goals);
}

describe("Welten", () => {
  it("jede Levelwelt ist gültig und lässt sich zurückschreiben", () => {
    for (const lv of LEVELS) {
      for (const text of lv.worlds) {
        const w = W(text);
        expect(worldToText(w), `${lv.id}`).toBe(text);
      }
    }
    expect(worldToText(W(DEFAULT_FREE_WORLD))).toBe(DEFAULT_FREE_WORLD);
  });

  it("ungültige Welten werden abgelehnt", () => {
    expect(parseWorld(">..G/...")).toBeNull(); // Zeilen ungleich lang
    expect(parseWorld("...G/....")).toBeNull(); // kein Roboter
    expect(parseWorld(">..</....")).toBeNull(); // zwei Roboter
    expect(parseWorld(">.x.")).toBeNull(); // unbekanntes Zeichen
    expect(parseWorld("...........")).toBeNull(); // zu breit
    expect(parseWorld("#..@0,0,E")).toBeNull(); // Roboter in der Wand
    expect(parseWorld("G..@0,0,E")).not.toBeNull(); // Roboter auf dem Ziel
  });
});

describe("Levels: Musterlösung besteht jede Testwelt, Startprogramm nicht", () => {
  it.each(LEVELS.filter((l) => l.worlds.length).map((l) => [l.id]))(
    "%s",
    (id) => {
      const lv = levelById(id);
      const worlds = lv.worlds.map(W);
      const sol = runAll(lv.solution, worlds, lv.goals);
      expect(sol.syntax).toBeNull();
      sol.runs.forEach((r, i) => {
        expect(
          r.error,
          `${id} Welt ${i + 1}: ${r.error ? errorMessage(r.error, "de") : ""}`,
        ).toBeNull();
        expect(r.success, `${id} Welt ${i + 1}: ${r.verdict.de}`).toBe(true);
      });
      const start = runAll(lv.starter, worlds, lv.goals);
      expect(start.syntax).toBeNull();
      expect(
        start.runs.every((r) => r.success),
        `${id}: Startprogramm löst schon alles`,
      ).toBe(false);
    },
  );
});

describe("Prüfwerte aus dem Steckbrief", () => {
  it("Treppe: Musterlösung hat 5 Blöcke und führt 16 Befehle aus", () => {
    const lv = levelById("treppe");
    const { program } = readProgram(lv.solution);
    expect(blockCount(program)).toBe(5);
    const r = run(lv.solution, lv.worlds[0]!, lv.goals);
    expect(r.success).toBe(true);
    expect(r.commands).toBe(16);
  });

  it("while front_is_clear(): bei 3, 5, 8 freien Feldern 4, 6, 9 Prüfungen", () => {
    const src = "while front_is_clear():\n    move()";
    for (const [len, conds] of [
      [3, 4],
      [5, 6],
      [8, 9],
    ] as const) {
      const world = `${"#".repeat(len + 2)}/>${".".repeat(len)}#/${"#".repeat(len + 2)}`;
      const r = run(src, world);
      expect(r.error).toBeNull();
      expect(r.commands).toBe(len);
      expect(r.conditions).toBe(conds);
    }
  });

  it("count über range(5) aufsummiert ergibt 10", () => {
    const r = run(
      "count = 0\nfor i in range(5):\n    count = count + i\nprint(count)",
      ">.",
    );
    expect(r.output).toEqual(["10"]);
  });

  it("go(1) bis go(4) sind zusammen 10 Schritte", () => {
    const src =
      "def go(n):\n    for i in range(n):\n        move()\n\ngo(1)\ngo(2)\ngo(3)\nturn_right()\ngo(4)";
    const r = run(src, ">....../......./......./......./.......");
    expect(r.error).toBeNull();
    expect(r.steps.filter((s) => s.text.de.startsWith("move()")).length).toBe(
      10,
    );
    expect([r.world.x, r.world.y]).toEqual([6, 4]);
  });

  it("Quadrat: 12 gefärbte Felder, 28 Befehle", () => {
    const lv = levelById("quadrat");
    const r = run(lv.solution, lv.worlds[0]!, lv.goals);
    expect(r.success).toBe(true);
    expect(r.world.painted.filter(Boolean).length).toBe(12);
    expect(r.commands).toBe(28);
  });

  it("while True hält nach 2000 Schritten mit Meldung an", () => {
    const r = run("while True:\n    turn_left()", DEFAULT_FREE_WORLD);
    expect(r.error).not.toBeNull();
    expect(MAX_STEPS).toBe(2000);
    expect(errorMessage(r.error!, "de")).toMatch(
      /angehalten nach 2000 Schritten/i,
    );
    expect(errorMessage(r.error!, "en")).toContain("2000");
    expect(r.steps.length).toBeLessThanOrEqual(6002);
  });
});

describe("Fehlermeldungen des Roboters", () => {
  it("gegen die Wand: Zeile und Richtung im Satz", () => {
    const r = run("move()\nmove()\nmove()", "#####/>.#../#####");
    expect(r.error?.line).toBe(2);
    const de = errorMessage(r.error!, "de");
    expect(de).toContain("Zeile 2");
    expect(de).toContain("Wand");
    expect(de).toContain("Osten");
    expect(r.steps[r.steps.length - 1]!.state.bump).toBe(true);
  });

  it("pick ohne Münze und put mit leerem Beutel", () => {
    expect(errorMessage(run("pick()", ">.").error!, "de")).toContain(
      "keine Münze",
    );
    expect(errorMessage(run("put()", ">.").error!, "en")).toContain("no coin");
  });

  it("Schreibfehler werden vor dem Lauf gemeldet", () => {
    const r = runAll(
      "while front_is_clear()\n    move()",
      [W(">..")],
      ["reach"],
    );
    expect(r.syntax).not.toBeNull();
    expect(r.runs).toHaveLength(0);
    expect(errorMessage(r.syntax!, "de")).toMatch(/Zeile 1/);
  });

  it("unbekannter Befehl mit Vorschlag", () => {
    const r = run("mvoe()", ">..");
    expect(errorMessage(r.error!, "de")).toContain("move");
  });
});

describe("Ablauf: Schritte und Sätze", () => {
  it("def führt nicht aus, erst der Aufruf; Aufrufstapel mit Zeile", () => {
    const r = run(
      "def turn_around():\n    turn_left()\n    turn_left()\n\nturn_around()",
      ">..",
    );
    const kinds = r.steps.map((s) => s.state.kind);
    const iDef = kinds.indexOf("def");
    const iCall = kinds.indexOf("call");
    expect(iDef).toBeGreaterThan(0);
    expect(iCall).toBeGreaterThan(iDef);
    expect(r.steps[iDef]!.state.world.dir).toBe(0);
    expect(r.steps[iDef]!.text.de).toContain("noch nicht ausgeführt");
    const inside = r.steps.find((s) => s.state.stack.length === 2)!;
    expect(inside.state.stack[1]!.de).toContain("Zeile 5");
    expect(r.world.dir).toBe(2);
  });

  it("Zuweisung zeigt alten und neuen Wert", () => {
    const r = run("count = 0\ncount = count + 1", ">.");
    const s = r.steps.filter((x) => x.state.kind === "assign");
    expect(s).toHaveLength(2);
    expect(s[1]!.text.de).toContain("war 0");
    expect(s[1]!.text.de).toContain("keine Gleichung");
    const row = s[1]!.state.vars.find((v) => v.name === "count")!;
    expect(row.changed).toBe(true);
    expect(row.old).toBe("0");
    expect(row.value).toBe("1");
  });

  it("if prüft einmal, while so lange es gilt", () => {
    const world = ".3.@1,0,E";
    expect(run("if on_coin():\n    pick()", world).world.bag).toBe(1);
    expect(run("while on_coin():\n    pick()", world).world.bag).toBe(3);
  });

  it("erster Schritt ist der Start, letzter das Ergebnis", () => {
    const lv = levelById("gerade");
    const r = run(lv.solution, lv.worlds[0]!, lv.goals);
    expect(r.steps[0]!.state.kind).toBe("start");
    expect(r.steps[r.steps.length - 1]!.state.kind).toBe("end");
    expect(r.steps[r.steps.length - 1]!.text.de).toContain("Geschafft");
  });

  it("Ziel print: erwartet die Zahl der Münzen", () => {
    const start = W(">.o.o");
    const end = W(".....@4,0,E");
    expect(checkGoals(start, end, ["print"], ["2"]).ok).toBe(true);
    expect(checkGoals(start, end, ["print"], ["3"]).ok).toBe(false);
    expect(checkGoals(start, end, ["print"], []).text.de).toContain(
      "nichts ausgegeben",
    );
    expect(coinsLeft(start)).toBe(2);
  });

  it("Drehungen: dirAfter", () => {
    expect(dirAfter(0, ["L"])).toBe(1);
    expect(dirAfter(0, ["L", "L", "R"])).toBe(1);
    expect(dirAfter(3, ["L"])).toBe(0);
  });
});

describe("Palette", () => {
  it("jeder Block eines Levels existiert und ist ein gültiges Programmstück", () => {
    for (const lv of LEVELS) {
      for (const id of lv.palette) {
        expect(PALETTE[id], `${lv.id}: ${id}`).toBeDefined();
        const { program, error } = readProgram(PALETTE[id]!.code);
        expect(error, id).toBeNull();
        expect(program!.body).toHaveLength(1);
      }
    }
  });

  it("eigene Befehle erscheinen als Blöcke mit passender Zahl von Angaben", () => {
    const { program } = readProgram(
      "def step(h):\n    move()\n\ndef turn_around():\n    turn_left()",
    );
    const items = paletteFor(["move"], program!.body);
    expect(items.map((i) => i.code)).toEqual([
      "move()",
      "step(1)",
      "turn_around()",
    ]);
    expect(userDefs(program!.body).map((d) => d.name)).toEqual([
      "step",
      "turn_around",
    ]);
  });

  it("Kategorien und Vorschläge", () => {
    const { program } = readProgram(
      "count = 0\nfor i in range(3):\n    move()\nwhile front_is_clear():\n    count = count + 1\nprint(count)",
    );
    const body = program!.body;
    expect(categoryOf(body[0]!)).toBe("data");
    expect(categoryOf(body[1]!)).toBe("control");
    expect(categoryOf(body[3]!)).toBe("data");
    expect(fieldOptions(body, "count", body[1]!).map((o) => o.code)).toContain(
      "count",
    );
    const conds = fieldOptions(body, "cond", body[2]!).map((o) => o.code);
    expect(conds).toContain("front_is_clear()");
    expect(conds).toContain("not on_goal()");
    expect(fieldOptions(body, "value", body[0]!).map((o) => o.code)).toContain(
      "count + 1",
    );
    expect(hintOf(body[2]!)?.de).toContain("vor jedem Durchlauf");
  });
});

describe("Welt bauen", () => {
  it("Werkzeuge ändern die Welt wie beschrieben", () => {
    let w = W(">...");
    w = applyTool(w, "wall", 2, 0)!;
    expect(w.wall[2]).toBe(true);
    expect(applyTool(w, "wall", 0, 0)).toBeNull(); // nicht auf den Roboter
    w = applyTool(w, "coin", 1, 0)!;
    w = applyTool(w, "coin", 1, 0)!;
    expect(w.coins[1]).toBe(2);
    w = applyTool(w, "goal", 3, 0)!;
    expect(w.goal).toBe(3);
    w = applyTool(w, "robot", 0, 0)!;
    expect(w.dir).toBe(1); // auf den Roboter tippen dreht nach links
    w = applyTool(w, "robot", 1, 0)!;
    expect([w.x, w.y]).toEqual([1, 0]);
    w = applyTool(w, "erase", 1, 0)!;
    expect(w.coins[1]).toBe(0);
    expect(parseWorld(worldToText(w))).not.toBeNull();
  });

  it("Münzen zählen bis 9 und dann zurück auf 0", () => {
    let w = W(">.");
    for (let k = 0; k < 10; k++) w = applyTool(w, "coin", 1, 0)!;
    expect(w.coins[1]).toBe(0);
  });
});

describe("Übungsaufgaben", () => {
  it("jede Aufgabenart ergibt eindeutige, prüfbare Antworten", () => {
    for (let n = 1; n <= TASK_COUNT * 6; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(((n - 1) % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= 6 ? "basic" : "advanced");
      if (t.options) {
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        const texts = t.options.map((o) => o.de);
        expect(new Set(texts).size, `Aufgabe ${n}: doppelte Antworten`).toBe(
          texts.length,
        );
        expect(checkTask(t, String(t.answer + 1))).toBe("ok");
        expect(
          checkTask(t, String(((t.answer + 1) % t.options.length) + 1)),
        ).toBe("wrong");
      } else {
        expect(Number.isInteger(t.answer)).toBe(true);
        expect(checkTask(t, String(t.answer))).toBe("ok");
        expect(checkTask(t, String(t.answer + 1))).toBe("wrong");
      }
      expect(checkTask(t, "abc")).toBe("invalid");
      for (const w of [t.world, ...(t.worlds2 ?? [])])
        if (w) expect(parseWorld(w), `Aufgabe ${n}`).not.toBeNull();
      if (t.code) expect(readProgram(t.code).error, `Aufgabe ${n}`).toBeNull();
      expect(t.solution.de.length).toBeGreaterThan(20);
      expect(t.solution.en.length).toBeGreaterThan(20);
    }
  });

  it("gleiche Nummer, gleiche Aufgabe", () => {
    expect(makeTask(17)).toEqual(makeTask(17));
  });

  it("Auswahlaufgabe „welches Programm erreicht das Ziel“: genau eine Antwort ist richtig", () => {
    for (const n of [4, 16, 28, 40]) {
      const t = makeTask(n);
      let ok = 0;
      for (const o of t.options!) {
        const src = o.de.replace(/; /g, "\n");
        const r = run(src, t.world, ["reach"]);
        if (r.success) ok++;
      }
      expect(ok, `Aufgabe ${n}`).toBe(1);
    }
  });

  it("while-Aufgabe: eine Prüfung mehr als Schritte", () => {
    const t = makeTask(8);
    const w = W(t.world);
    const free = w.w - 2;
    expect(t.answer).toBe(free + 1);
  });
});

describe("Beispiele der Simulation", () => {
  it("jedes Beispiel hat ein lesbares Programm und eine gültige Welt", () => {
    for (const pr of sim.presets ?? []) {
      const v = pr.values as Record<string, unknown>;
      if (typeof v.prg === "string" && v.prg) {
        const src = decodeSource(v.prg);
        expect(readProgram(src).error, pr.id).toBeNull();
        expect(v.prg.length).toBeLessThanOrEqual(4000);
      }
      if (typeof v.w === "string")
        expect(parseWorld(v.w), pr.id).not.toBeNull();
      if (typeof v.lv === "string")
        expect(
          LEVELS.some((l) => l.id === v.lv),
          pr.id,
        ).toBe(true);
    }
    expect((sim.presets ?? []).length).toBeGreaterThanOrEqual(8);
  });

  it("Musterlösungen über den Link: kodieren und dekodieren ohne Verlust", () => {
    for (const lv of LEVELS)
      expect(decodeSource(encodeSource(lv.solution))).toBe(lv.solution);
  });

  it("Beispiel „Feste Zahl“: klappt in genau einer der drei Welten", () => {
    const lv = levelById("bis-wand");
    const r = runAll(
      "for i in range(5):\n    move()",
      lv.worlds.map(W),
      lv.goals,
    );
    expect(r.runs.filter((x) => x.success)).toHaveLength(1);
  });
});
