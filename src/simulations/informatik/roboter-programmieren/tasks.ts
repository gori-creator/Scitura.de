/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Welten wechseln mit der Aufgabennummer
 * (reproduzierbar, `seededRandom`); jede Lösung kommt aus einem echten Lauf
 * des Programms im Modell (`runOnWorld`), nicht aus einer zweiten Rechnung.
 */
import { seededRandom } from "../../../sim-core";
import { parseProgram, txt, type Txt } from "../../../sim-core/info";
import { runOnWorld, type RunOutcome } from "./model";
import { DIR_NAME, parseWorld, type World } from "./world";

export const TASK_COUNT = 12;

export interface RobotTask {
  n: number;
  kind: number;
  level: "basic" | "advanced";
  question: Txt;
  /** Programm, das über der Frage steht (leer: keins). */
  code: string;
  /** Welt (Schreibweise aus world.ts) oder leer. */
  world: string;
  /** Weitere Welten (Aufgabe „in allen Welten“). */
  worlds2?: string[];
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Antworten in Schreibmaschinenschrift (Programme). */
  monoOptions?: boolean;
  /** Bei Auswahl: Index der richtigen Antwort; sonst die gesuchte Zahl. */
  answer: number;
  unit?: Txt;
  solution: Txt;
}

function run(code: string, world: string): RunOutcome {
  const w = parseWorld(world);
  if (!w) throw new Error(`Welt ungültig: ${world}`);
  return runOnWorld(parseProgram(code), w, ["free"]);
}

function shuffle<T>(
  items: readonly T[],
  correct: number,
  rand: () => number,
): { items: T[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(correct) };
}

const int = (rand: () => number, a: number, b: number) =>
  a + Math.floor(rand() * (b - a + 1));
const pos = (w: World) =>
  txt(
    `Spalte ${w.x}, Zeile ${w.y}, Blick nach ${DIR_NAME.de[w.dir]}`,
    `column ${w.x}, row ${w.y}, facing ${DIR_NAME.en[w.dir]}`,
  );
const indent = (lines: string[]) => lines.map((l) => `    ${l}`);
/** Leere Welt w × h mit Roboter oben links nach Osten. */
function openWorld(w: number, h: number, x = 0, y = 0, dir = "E"): string {
  const rows = Array.from({ length: h }, () => ".".repeat(w));
  return `${rows.join("/")}@${x},${y},${dir}`;
}
/** Gang mit `free` freien Feldern vor dem Roboter, ringsum Wand. */
const corridor = (free: number) =>
  `${"#".repeat(free + 2)}/>${".".repeat(free)}#/${"#".repeat(free + 2)}`;

export function makeTask(n: number): RobotTask {
  const kind = ((Math.max(1, Math.floor(n)) - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(n * 7919 + 13);
  const level = kind <= 6 ? "basic" : "advanced";
  const base = { n, kind, level } as const;
  switch (kind) {
    case 1: {
      // Lage nach einer Folge von Befehlen
      const a = int(rand, 1, 3);
      const b = int(rand, 1, 2);
      const turn = rand() < 0.5 ? "turn_left()" : "turn_right()";
      const lines = [
        ...Array(a).fill("move()"),
        turn,
        ...Array(b).fill("move()"),
      ];
      const world = openWorld(6, 5, 1, 2);
      const r = run(lines.join("\n"), world);
      const correct = pos(r.world);
      const end = r.world;
      const other = turn === "turn_left()" ? "turn_right()" : "turn_left()";
      const r2 = run(
        [...Array(a).fill("move()"), other, ...Array(b).fill("move()")].join(
          "\n",
        ),
        world,
      );
      const wrongs = [
        pos(r2.world),
        txt(
          `Spalte ${end.x}, Zeile ${end.y}, Blick nach ${DIR_NAME.de[0]}`,
          `column ${end.x}, row ${end.y}, facing ${DIR_NAME.en[0]}`,
        ),
        txt(
          `Spalte ${1 + a + b}, Zeile 2, Blick nach ${DIR_NAME.de[0]}`,
          `column ${1 + a + b}, row 2, facing ${DIR_NAME.en[0]}`,
        ),
      ];
      const s = shuffle([correct, ...wrongs], 0, rand);
      return {
        ...base,
        question: txt(
          "Der Roboter steht in Spalte 1, Zeile 2 und schaut nach Osten. Wo steht er nach dem Programm, und wohin schaut er?",
          "The robot stands in column 1, row 2 and faces east. Where is it after the program, and which way does it face?",
        ),
        code: lines.join("\n"),
        world,
        options: s.items,
        answer: s.answer,
        solution: txt(
          `${a}-mal vor nach Osten, dann ${turn === "turn_left()" ? "links" : "rechts"} drehen (jetzt Blick nach ${DIR_NAME.de[end.dir]}), dann ${b}-mal vor. Drehen ändert nur die Richtung, nicht das Feld.`,
          `${a} times ahead to the east, then turn ${turn === "turn_left()" ? "left" : "right"} (now facing ${DIR_NAME.en[end.dir]}), then ${b} times ahead. Turning changes only the direction, not the square.`,
        ),
      };
    }
    case 2: {
      // Richtung nach Drehungen
      const k = int(rand, 3, 5);
      const turns = Array.from({ length: k }, () =>
        rand() < 0.5 ? "turn_left()" : "turn_right()",
      );
      const r = run(turns.join("\n"), openWorld(3, 3, 1, 1));
      const opts = [0, 1, 2, 3].map((d) =>
        txt(DIR_NAME.de[d]!, DIR_NAME.en[d]!),
      );
      const left = turns.filter((t) => t === "turn_left()").length;
      return {
        ...base,
        question: txt(
          "Der Roboter schaut nach Osten. Wohin schaut er nach diesen Drehungen?",
          "The robot faces east. Which way does it face after these turns?",
        ),
        code: turns.join("\n"),
        world: openWorld(3, 3, 1, 1),
        options: opts,
        answer: r.world.dir,
        solution: txt(
          `${left}-mal links und ${k - left}-mal rechts: Eine Links- und eine Rechtsdrehung heben sich auf. Ergebnis: Blick nach ${DIR_NAME.de[r.world.dir]}.`,
          `${left} times left and ${k - left} times right: one left and one right turn cancel out. Result: facing ${DIR_NAME.en[r.world.dir]}.`,
        ),
      };
    }
    case 3: {
      // move() in einer Wiederholung zählen
      // höchstens 9 Schritte: Die Welt ist höchstens 10 Felder breit
      const inner = int(rand, 1, 2);
      const reps = inner === 2 ? int(rand, 2, 4) : int(rand, 3, 7);
      const after = int(rand, 0, 1);
      const lines = [
        `for i in range(${reps}):`,
        ...indent(Array(inner).fill("move()")),
        ...Array(after).fill("move()"),
      ];
      const len = reps * inner + after + 1;
      const r = run(lines.join("\n"), openWorld(len, 1));
      return {
        ...base,
        question: txt(
          "Wie oft wird move() ausgeführt?",
          "How many times is move() executed?",
        ),
        code: lines.join("\n"),
        world: "",
        options: null,
        answer: r.commands,
        unit: txt("mal", "times"),
        solution: txt(
          `Der eingerückte Teil läuft ${reps}-mal mit je ${inner} move(), das sind ${reps * inner}. Danach noch ${after}: zusammen ${r.commands}.`,
          `The indented part runs ${reps} times with ${inner} move() each, that is ${reps * inner}. Then ${after} more: ${r.commands} in total.`,
        ),
      };
    }
    case 4: {
      // Welches Programm erreicht das Ziel?
      const a = int(rand, 2, 3);
      const b = int(rand, 1, 2);
      const world =
        `${".".repeat(a + 2)}/${".".repeat(a + 2)}/${".".repeat(a + 2)}/${".".repeat(a + 2)}`.split(
          "/",
        );
      // Ziel: a nach Osten, dann b nach Norden; Start unten links
      const sy = 3;
      const gy = sy - b;
      world[gy] = world[gy]!.slice(0, a) + "G" + world[gy]!.slice(a + 1);
      const wtext = `${world.join("/")}@0,${sy},E`;
      const progs = [
        [...Array(a).fill("move()"), "turn_left()", ...Array(b).fill("move()")],
        [
          ...Array(a).fill("move()"),
          "turn_right()",
          ...Array(b).fill("move()"),
        ],
        [
          ...Array(a).fill("move()"),
          "turn_left()",
          ...Array(b + 1).fill("move()"),
        ],
        [
          ...Array(a - 1).fill("move()"),
          "turn_left()",
          ...Array(b).fill("move()"),
        ],
      ].map((l) => l.join("\n"));
      const ok = progs.map((p) => {
        const r = run(p, wtext);
        return !r.error && r.world.goal === r.world.y * r.world.w + r.world.x;
      });
      const correct = ok.indexOf(true);
      const s = shuffle(
        progs.map((p) => txt(p.replace(/\n/g, "; "), p.replace(/\n/g, "; "))),
        correct,
        rand,
      );
      return {
        ...base,
        question: txt(
          "Welches Programm bringt den Roboter auf das Ziel?",
          "Which program brings the robot to the goal?",
        ),
        code: "",
        world: wtext,
        options: s.items,
        monoOptions: true,
        answer: s.answer,
        solution: txt(
          `${a}-mal nach Osten, dann links drehen (Blick nach Norden) und ${b}-mal vor. Rechts drehen führt nach Süden gegen den Rand, ein move() zu viel über das Ziel hinaus, eine Drehung zu früh eine Spalte zu weit links.`,
          `${a} times east, then turn left (facing north) and ${b} times ahead. Turning right leads south into the edge, one move() too many goes past the goal, turning too early ends one column too far left.`,
        ),
      };
    }
    case 5: {
      // Fehlerzeile: Roboter läuft gegen die Wand
      const len = int(rand, 2, 4);
      const extra = int(rand, 1, 2);
      const lines = [
        "turn_left()",
        "turn_right()",
        ...Array(len + extra).fill("move()"),
        "turn_left()",
      ];
      const world = corridor(len);
      const r = run(lines.join("\n"), world);
      const line = r.error?.line ?? 0;
      return {
        ...base,
        question: txt(
          "Der Gang ist kurz. In welcher Zeile hält das Programm mit einer Fehlermeldung an?",
          "The corridor is short. In which line does the program stop with an error message?",
        ),
        code: lines.join("\n"),
        world,
        options: null,
        answer: line,
        unit: txt("Zeile", "line"),
        solution: txt(
          `Vor dem Roboter sind ${len} freie Felder. Die ersten ${len} move() klappen, das nächste in Zeile ${line} stößt gegen die Wand: „Vor dem Roboter ist eine Wand …“.`,
          `There are ${len} free squares in front of the robot. The first ${len} move() work, the next one in line ${line} hits the wall: “There is a wall in front of the robot …”.`,
        ),
      };
    }
    case 6: {
      // if oder while: wie oft pick()?
      const coins = int(rand, 2, 5);
      const useWhile = rand() < 0.5;
      const code = `${useWhile ? "while" : "if"} on_coin():\n    pick()`;
      const world = `...@1,0,E`.replace("...", `.${coins}.`);
      const r = run(code, world);
      const picks = r.world.bag;
      return {
        ...base,
        question: txt(
          `Auf dem Feld des Roboters liegen ${coins} Münzen. Wie oft führt er pick() aus?`,
          `There are ${coins} coins on the robot's square. How many times does it run pick()?`,
        ),
        code,
        world,
        options: null,
        answer: picks,
        unit: txt("mal", "times"),
        solution: useWhile
          ? txt(
              `while prüft vor jedem Durchlauf neu: ${coins}-mal True, dann False. Also ${picks}-mal pick().`,
              `while checks again before every pass: ${coins} times True, then False. So pick() runs ${picks} times.`,
            )
          : txt(
              `if prüft genau einmal und wiederholt nicht: ${picks}-mal pick(). Für alle Münzen bräuchte man while.`,
              `if checks exactly once and does not repeat: pick() runs ${picks} time. For all coins you would need while.`,
            ),
      };
    }
    case 7: {
      // Ausgabe eines Zählers
      const len = int(rand, 5, 8);
      const cells = Array.from({ length: len }, () =>
        rand() < 0.45 ? "o" : ".",
      );
      if (!cells.includes("o")) cells[1] = "o";
      const world = `${"#".repeat(len + 2)}/>${cells.join("")}#/${"#".repeat(len + 2)}`;
      const code =
        "count = 0\nwhile front_is_clear():\n    move()\n    if on_coin():\n        count = count + 1\nprint(count)";
      const r = run(code, world);
      const out = Number(r.output[r.output.length - 1] ?? "0");
      return {
        ...base,
        question: txt(
          "Welche Zahl gibt print am Ende aus?",
          "Which number does print output at the end?",
        ),
        code,
        world,
        options: null,
        answer: out,
        solution: txt(
          `count beginnt bei 0 und wird auf jedem Münzfeld um 1 erhöht („count = count + 1“ heißt: alten Wert nehmen, 1 addieren, wieder speichern). Es liegen ${out} Münzen im Gang.`,
          `count starts at 0 and is increased by 1 on every coin square (“count = count + 1” means: take the old value, add 1, store it again). There are ${out} coins in the corridor.`,
        ),
      };
    }
    case 8: {
      // Wie oft wird die while-Bedingung geprüft?
      const len = int(rand, 3, 8);
      const world = corridor(len);
      const code = "while front_is_clear():\n    move()";
      const r = run(code, world);
      return {
        ...base,
        question: txt(
          `Vor dem Roboter sind ${len} freie Felder. Wie oft wird front_is_clear() geprüft?`,
          `There are ${len} free squares in front of the robot. How many times is front_is_clear() checked?`,
        ),
        code,
        world,
        options: null,
        answer: r.conditions,
        unit: txt("mal", "times"),
        solution: txt(
          `${len}-mal ist die Bedingung True (dann folgt je ein move()), beim ${len + 1}. Mal False – die Schleife endet. Also ${r.conditions} Prüfungen, eine mehr als Schritte.`,
          `${len} times the condition is True (each followed by a move()), the ${len + 1}th time it is False – the loop ends. So ${r.conditions} checks, one more than moves.`,
        ),
      };
    }
    case 9: {
      // Verschachtelte Wiederholung: wie oft paint()?
      const a = int(rand, 2, 4);
      const b = int(rand, 2, 4);
      const code = `for i in range(${a}):\n    for j in range(${b}):\n        paint()\n        move()\n    turn_right()`;
      const r = run(code, openWorld(b + 1, b + 1, 0, 0));
      const paints = r.steps.filter((s) =>
        s.text.de.startsWith("paint()"),
      ).length;
      return {
        ...base,
        question: txt(
          "Wie oft wird paint() ausgeführt?",
          "How many times is paint() executed?",
        ),
        code,
        world: "",
        options: null,
        answer: paints,
        unit: txt("mal", "times"),
        solution: txt(
          `Die innere Schleife läuft bei jedem der ${a} Durchläufe der äußeren ${b}-mal: ${a} · ${b} = ${paints}.`,
          `The inner loop runs ${b} times in each of the ${a} passes of the outer loop: ${a} · ${b} = ${paints}.`,
        ),
      };
    }
    case 10: {
      // eigener Befehl mit Parameter
      const a = int(rand, 1, 4);
      const b = int(rand, 1, 4);
      const code = `def go(n):\n    for i in range(n):\n        move()\n\ngo(${a})\ngo(${b})`;
      const r = run(code, openWorld(a + b + 1, 1));
      return {
        ...base,
        question: txt(
          "Wie viele Felder geht der Roboter insgesamt?",
          "How many squares does the robot move in total?",
        ),
        code,
        world: "",
        options: null,
        answer: r.commands,
        unit: txt("Felder", "squares"),
        solution: txt(
          `def legt go nur fest. Erst die Aufrufe führen aus: go(${a}) setzt n = ${a}, go(${b}) setzt n = ${b}. Zusammen ${a} + ${b} = ${r.commands}.`,
          `def only defines go. Only the calls run it: go(${a}) sets n = ${a}, go(${b}) sets n = ${b}. Together ${a} + ${b} = ${r.commands}.`,
        ),
      };
    }
    case 11: {
      // Welches Programm klappt in allen Welten?
      const lens = [int(rand, 2, 3), int(rand, 4, 5), int(rand, 6, 7)];
      const worlds = lens.map((l) => {
        const row = `>${".".repeat(l - 1)}G#`;
        return `${"#".repeat(l + 2)}/${row}/${"#".repeat(l + 2)}`;
      });
      const progs = [
        "while front_is_clear():\n    move()",
        `for i in range(${lens[1]}):\n    move()`,
        "if front_is_clear():\n    move()",
        "while not front_is_clear():\n    move()",
      ];
      const passes = progs.map((p) =>
        worlds.every((w) => {
          const r = run(p, w);
          return !r.error && r.world.goal === r.world.y * r.world.w + r.world.x;
        }),
      );
      const s = shuffle(
        progs.map((p) =>
          txt(
            p.replace(/\n {4}/g, " → ").replace(/\n/g, "; "),
            p.replace(/\n {4}/g, " → ").replace(/\n/g, "; "),
          ),
        ),
        passes.indexOf(true),
        rand,
      );
      return {
        ...base,
        question: txt(
          `Die Gänge sind ${lens.join(", ")} Felder lang, das Ziel liegt jeweils vor der Wand. Welches Programm erreicht in allen drei Welten das Ziel?`,
          `The corridors are ${lens.join(", ")} squares long, the goal is always in front of the wall. Which program reaches the goal in all three worlds?`,
        ),
        code: "",
        world: worlds[0]!,
        worlds2: worlds.slice(1),
        options: s.items,
        monoOptions: true,
        answer: s.answer,
        solution: txt(
          `Nur while front_is_clear() passt sich der Länge an. Die feste Zahl ${lens[1]} klappt in einer Welt, in der kürzeren stößt der Roboter an, in der längeren bleibt er zu früh stehen. if prüft nur einmal.`,
          `Only while front_is_clear() adapts to the length. The fixed count ${lens[1]} works in one world; in the shorter one the robot bumps, in the longer one it stops too early. if checks only once.`,
        ),
      };
    }
    default: {
      // Variable in einer Schleife
      const k = int(rand, 3, 6);
      const code = `count = 0\nfor i in range(${k}):\n    count = count + i\nprint(count)`;
      const r = run(code, openWorld(1, 1));
      const out = Number(r.output[r.output.length - 1] ?? "0");
      const terms = Array.from({ length: k }, (_, i) => i).join(" + ");
      return {
        ...base,
        question: txt(
          "Welche Zahl gibt print aus? (range beginnt bei 0)",
          "Which number does print output? (range starts at 0)",
        ),
        code,
        world: "",
        options: null,
        answer: out,
        solution: txt(
          `i nimmt die Werte 0 bis ${k - 1} an (${k} Durchläufe, Zählung ab 0). count = ${terms} = ${out}.`,
          `i takes the values 0 to ${k - 1} (${k} passes, counting from 0). count = ${terms} = ${out}.`,
        ),
      };
    }
  }
}

export function checkTask(
  task: RobotTask,
  input: string,
): "ok" | "wrong" | "invalid" {
  const raw = input.trim().replace(",", ".").replace("−", "-");
  if (raw === "" || !/^-?\d+(\.0+)?$/.test(raw)) return "invalid";
  const v = Math.round(Number(raw));
  if (task.options) {
    if (v < 1 || v > task.options.length) return "invalid";
    return v - 1 === task.answer ? "ok" : "wrong";
  }
  return v === task.answer ? "ok" : "wrong";
}
