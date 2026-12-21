/**
 * Levels: Welt(en), Aufgabe, erlaubte Blöcke, Startprogramm und Musterlösung.
 *
 * Ab Level 5 gibt es mehrere Testwelten: Ein Programm gilt erst als gelöst,
 * wenn es in jeder Welt das Ziel erreicht (Fehlvorstellung „klappt einmal,
 * also richtig“). Jede Musterlösung wird im Test in jeder Welt ausgeführt.
 */
import type { Txt } from "../../../sim-core/info";

const L = (de: string, en: string): Txt => ({ de, en });

/** Was am Ende in jeder Testwelt gelten muss. */
export type Goal = "reach" | "coins" | "paint" | "print" | "free";

export interface Level {
  id: string;
  /** Nummer in der Auswahl (1 …). */
  no: number;
  title: Txt;
  /** Aufgabe in einem Satz (über der Welt). */
  task: Txt;
  /** Idee, die das Level zeigt (für Lehrkräfte und Hinweise). */
  idea: Txt;
  worlds: string[];
  goals: Goal[];
  /** Erlaubte Blöcke (IDs aus der Palette). */
  palette: string[];
  starter: string;
  solution: string;
  /** Bildschlüssel der Kachel (docs/BILDER.md). */
  image: string;
}

const MOVE = ["move", "left", "right"];

export const LEVELS: Level[] = [
  {
    id: "gerade",
    no: 1,
    title: L("Geradeaus", "Straight ahead"),
    task: L(
      "Bringe den Roboter auf das Zielfeld.",
      "Bring the robot to the goal.",
    ),
    idea: L(
      "Sequenz: Befehle laufen der Reihe nach ab.",
      "Sequence: commands run one after another.",
    ),
    worlds: ["....../>....G/......"],
    goals: ["reach"],
    palette: MOVE,
    starter: "move()\nmove()",
    solution: "move()\nmove()\nmove()\nmove()\nmove()",
    image: "roboter",
  },
  {
    id: "ecke",
    no: 2,
    title: L("Um die Ecke", "Round the corner"),
    task: L(
      "Bringe den Roboter um die Ecke auf das Zielfeld.",
      "Bring the robot round the corner to the goal.",
    ),
    idea: L(
      "Sequenz mit Drehungen: Der Roboter dreht sich auf der Stelle.",
      "Sequence with turns: the robot turns on the spot.",
    ),
    worlds: ["###.G/###.#/>...#"],
    goals: ["reach"],
    palette: MOVE,
    starter: "move()\nmove()\nmove()",
    solution:
      "move()\nmove()\nmove()\nturn_left()\nmove()\nmove()\nturn_right()\nmove()",
    image: "roboter",
  },
  {
    id: "treppe",
    no: 3,
    title: L("Treppe", "Stairs"),
    task: L(
      "Steige die Treppe hinauf bis zum Ziel. Jede Stufe ist gleich.",
      "Climb the stairs to the goal. Every step is the same.",
    ),
    idea: L(
      "Wiederholung mit fester Zahl: repeat 4 (for i in range(4)).",
      "Repetition with a fixed count: repeat 4 (for i in range(4)).",
    ),
    worlds: ["....G/...../....#/...##/>.###"],
    goals: ["reach"],
    palette: [...MOVE, "repeat"],
    starter: "move()\nturn_left()\nmove()\nturn_right()",
    solution:
      "for i in range(4):\n    move()\n    turn_left()\n    move()\n    turn_right()",
    image: "treppe",
  },
  {
    id: "muenzreihe",
    no: 4,
    title: L("Münzreihe", "Row of coins"),
    task: L("Sammle alle Münzen ein.", "Collect all coins."),
    idea: L(
      "Wiederholung: zwei Befehle im Körper der Schleife.",
      "Repetition: two commands in the loop body.",
    ),
    worlds: ["......./>oooooo/......."],
    goals: ["coins"],
    palette: [...MOVE, "pick", "repeat"],
    starter: "move()\npick()",
    solution: "for i in range(6):\n    move()\n    pick()",
    image: "muenzen",
  },
  {
    id: "bis-wand",
    no: 5,
    title: L("Bis zur Wand", "Up to the wall"),
    task: L(
      "Laufe bis zum Ziel vor der Wand. Der Gang ist in jeder Testwelt anders lang.",
      "Walk to the goal in front of the wall. The corridor has a different length in every test world.",
    ),
    idea: L(
      "Bedingte Wiederholung: while front_is_clear() statt fester Zahl.",
      "Conditional repetition: while front_is_clear() instead of a fixed count.",
    ),
    worlds: [
      "##########/>..G######/##########",
      "##########/>....G####/##########",
      "##########/>.......G#/##########",
    ],
    goals: ["reach"],
    palette: [...MOVE, "repeat", "while"],
    starter: "for i in range(3):\n    move()",
    solution: "while front_is_clear():\n    move()",
    image: "sauger",
  },
  {
    id: "luecken",
    no: 6,
    title: L("Münzen hier und da", "Coins here and there"),
    task: L(
      "Sammle alle Münzen bis zur Wand. Sie liegen in jeder Welt woanders.",
      "Collect all coins up to the wall. They lie somewhere else in every world.",
    ),
    idea: L(
      "Verzweigung mit Sensor: if on_coin(): pick() – geprüft wird auf jedem Feld einmal.",
      "Branch with a sensor: if on_coin(): pick() – checked once on every square.",
    ),
    worlds: [
      "##########/>.o..o.o.#/##########",
      "##########/>oo.....o#/##########",
      "##########/>...o.o..#/##########",
    ],
    goals: ["coins"],
    palette: [...MOVE, "pick", "repeat", "while", "if"],
    starter: "while front_is_clear():\n    move()\n    pick()",
    solution:
      "while front_is_clear():\n    move()\n    if on_coin():\n        pick()",
    image: "muenzen",
  },
  {
    id: "quadrat",
    no: 7,
    title: L("Quadrat malen", "Paint a square"),
    task: L(
      "Färbe genau die markierten Felder: den Rand eines Quadrats.",
      "Paint exactly the marked squares: the border of a square.",
    ),
    idea: L(
      "Verschachtelte Wiederholung: vier Seiten mit je drei Feldern.",
      "Nested repetition: four sides with three squares each.",
    ),
    worlds: ["....../.****./.*..*./.*..*./.****./......@1,1,E"],
    goals: ["paint"],
    palette: [...MOVE, "paint", "repeat"],
    starter: "for i in range(3):\n    paint()\n    move()\nturn_right()",
    solution:
      "for i in range(4):\n    for j in range(3):\n        paint()\n        move()\n    turn_right()",
    image: "fliesen",
  },
  {
    id: "zaehlen",
    no: 8,
    title: L("Münzen zählen", "Count the coins"),
    task: L(
      "Zähle die Münzen bis zur Wand (ohne sie aufzuheben) und gib die Zahl mit print aus.",
      "Count the coins up to the wall (without picking them up) and output the number with print.",
    ),
    idea: L(
      "Variable als Zähler: count = count + 1 ist eine Zuweisung, keine Gleichung.",
      "A variable as a counter: count = count + 1 is an assignment, not an equation.",
    ),
    worlds: [
      "##########/>.o.oo..o#/##########",
      "##########/>......o.#/##########",
      "##########/>oo.o.o.o#/##########",
    ],
    goals: ["print"],
    palette: [...MOVE, "while", "if", "var", "inc", "print"],
    starter: "count = 0\nwhile front_is_clear():\n    move()\nprint(count)",
    solution:
      "count = 0\nwhile front_is_clear():\n    move()\n    if on_coin():\n        count = count + 1\nprint(count)",
    image: "zaehler",
  },
  {
    id: "kehrt",
    no: 9,
    title: L("Kehrt marsch", "About turn"),
    task: L(
      "Hole die Münze am Ende des Gangs und bringe sie zurück bis zum Ziel hinter dem Roboter.",
      "Fetch the coin at the end of the corridor and bring it back to the goal behind the robot.",
    ),
    idea: L(
      "Eigener Befehl: def turn_around() legt fest, erst der Aufruf führt aus.",
      "Own command: def turn_around() defines it, only the call runs it.",
    ),
    worlds: ["########/G>....o#/########", "########/G>..o###/########"],
    goals: ["coins", "reach"],
    palette: [...MOVE, "pick", "while", "def"],
    starter:
      "def turn_around():\n    turn_left()\n\nwhile front_is_clear():\n    move()\npick()",
    solution:
      "def turn_around():\n    turn_left()\n    turn_left()\n\nwhile front_is_clear():\n    move()\npick()\nturn_around()\nwhile not on_goal():\n    move()",
    image: "bausteine",
  },
  {
    id: "stufen",
    no: 10,
    title: L("Stufen", "Steps"),
    task: L(
      "Steige die drei Stufen hinauf. Sie sind 1, 2 und 3 Felder hoch.",
      "Climb the three steps. They are 1, 2 and 3 squares high.",
    ),
    idea: L(
      "Eigener Befehl mit Parameter: step(h) für eine Stufe der Höhe h.",
      "Own command with a parameter: step(h) for a step of height h.",
    ),
    worlds: ["...G/...#/...#/...#/..##/..##/>###"],
    goals: ["reach"],
    palette: [...MOVE, "repeat", "defp"],
    starter:
      "def step(h):\n    turn_left()\n    for i in range(h):\n        move()\n    turn_right()\n    move()\n\nstep(1)",
    solution:
      "def step(h):\n    turn_left()\n    for i in range(h):\n        move()\n    turn_right()\n    move()\n\nstep(1)\nstep(2)\nstep(3)",
    image: "treppe",
  },
  {
    id: "labyrinth",
    no: 11,
    title: L("Labyrinth", "Maze"),
    task: L(
      "Finde den Weg zum Ziel – in beiden Labyrinthen mit demselben Programm.",
      "Find the way to the goal – in both mazes with the same program.",
    ),
    idea: L(
      "Rechte-Hand-Regel: while, if, elif und else zusammen.",
      "Right-hand rule: while, if, elif and else together.",
    ),
    worlds: [
      ">..#.../##.#.#./...#.#./.###.#./.....#G",
      "G#...../.#.###./.#...#./.###.#./.....#^",
    ],
    goals: ["reach"],
    palette: [...MOVE, "while", "if", "ifelse"],
    starter:
      "while not on_goal():\n    if front_is_clear():\n        move()\n    else:\n        turn_left()",
    solution:
      "while not on_goal():\n    if right_is_clear():\n        turn_right()\n        move()\n    elif front_is_clear():\n        move()\n    else:\n        turn_left()",
    image: "labyrinth",
  },
  {
    id: "frei",
    no: 12,
    title: L("Freie Welt", "Free world"),
    task: L(
      "Baue deine eigene Welt (Ansicht „Welt bauen“) und programmiere frei.",
      "Build your own world (view “Build a world”) and program freely.",
    ),
    idea: L(
      "Alle Blöcke: Sequenz, Wiederholung, Verzweigung, Variablen, eigene Befehle.",
      "All blocks: sequence, repetition, branches, variables, own commands.",
    ),
    worlds: [],
    goals: ["free"],
    palette: [
      ...MOVE,
      "pick",
      "put",
      "paint",
      "repeat",
      "while",
      "if",
      "ifelse",
      "var",
      "inc",
      "print",
      "def",
      "defp",
    ],
    starter: "while front_is_clear():\n    move()",
    solution: "while front_is_clear():\n    move()",
    image: "roboter",
  },
];

export const LEVEL_IDS = LEVELS.map((l) => l.id);

export function levelById(id: string): Level {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0]!;
}

/** Standardwelt für „Freie Welt“ und „Welt bauen“. */
export const DEFAULT_FREE_WORLD =
  "......../.>....o./...##.../....*.../......G.";
