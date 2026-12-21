/**
 * Miniwelt: Gitter mit Wänden, Münzen, Zielfeld, Feldern zum Färben und
 * einem Roboter, der in eine von vier Richtungen schaut.
 *
 * Schreibweise einer Welt (Beispiele und Link): Zeilen durch `/` getrennt,
 * je Zeichen ein Feld:
 *   `.` frei   `#` Wand   `o` Münze (`2`…`9`: so viele Münzen)   `G` Ziel
 *   `*` Feld, das gefärbt werden soll   `>` `^` `<` `v` Roboter (schaut nach
 *   Osten, Norden, Westen, Süden; das Feld darunter ist frei)
 * Steht der Roboter auf einem besonderen Feld (Ziel, Münze, Farbfeld), steht er
 * stattdessen am Ende: `@x,y,R` mit R aus E, N, W, S (z. B. `@1,1,E`).
 * Oben ist Norden (Zeile 0), links Westen (Spalte 0).
 */

/** 0 = Osten, 1 = Norden, 2 = Westen, 3 = Süden (Linksdrehung: +1). */
export type Dir = 0 | 1 | 2 | 3;

export const DX = [1, 0, -1, 0] as const;
export const DY = [0, -1, 0, 1] as const;
const ROBOT_CHARS = [">", "^", "<", "v"] as const;

export const DIR_NAME = {
  de: ["Osten", "Norden", "Westen", "Süden"],
  en: ["east", "north", "west", "south"],
} as const;

export interface World {
  w: number;
  h: number;
  wall: boolean[];
  coins: number[];
  target: boolean[];
  painted: boolean[];
  goal: number;
  x: number;
  y: number;
  dir: Dir;
  /** Münzen im Beutel des Roboters. */
  bag: number;
}

export const MAX_W = 10;
export const MAX_H = 8;

export function emptyWorld(w: number, h: number): World {
  const n = w * h;
  return {
    w,
    h,
    wall: new Array<boolean>(n).fill(false),
    coins: new Array<number>(n).fill(0),
    target: new Array<boolean>(n).fill(false),
    painted: new Array<boolean>(n).fill(false),
    goal: -1,
    x: 0,
    y: 0,
    dir: 0,
    bag: 0,
  };
}

/** Welt aus der Schreibweise lesen; `null`, wenn sie nicht stimmt. */
export function parseWorld(text: string): World | null {
  let robotSpec: { x: number; y: number; dir: Dir } | null = null;
  const at = text.indexOf("@");
  if (at >= 0) {
    const m = /^(\d+),(\d+),([ENWS])$/.exec(text.slice(at + 1));
    if (!m) return null;
    robotSpec = {
      x: Number(m[1]),
      y: Number(m[2]),
      dir: "ENWS".indexOf(m[3]!) as Dir,
    };
    text = text.slice(0, at);
  }
  const rows = text.split("/");
  const h = rows.length;
  const w = rows[0]?.length ?? 0;
  if (
    w < 1 ||
    h < 1 ||
    w > MAX_W ||
    h > MAX_H ||
    rows.some((r) => r.length !== w)
  )
    return null;
  const world = emptyWorld(w, h);
  let robots = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = rows[y]![x]!;
      const i = y * w + x;
      const r = ROBOT_CHARS.indexOf(c as (typeof ROBOT_CHARS)[number]);
      if (r >= 0) {
        world.x = x;
        world.y = y;
        world.dir = r as Dir;
        robots++;
      } else if (c === "#") world.wall[i] = true;
      else if (c === "o") world.coins[i] = 1;
      else if (c >= "2" && c <= "9") world.coins[i] = Number(c);
      else if (c === "G") {
        if (world.goal >= 0) return null;
        world.goal = i;
      } else if (c === "*") world.target[i] = true;
      else if (c !== ".") return null;
    }
  }
  if (robotSpec) {
    if (
      robots !== 0 ||
      robotSpec.x >= w ||
      robotSpec.y >= h ||
      world.wall[robotSpec.y * w + robotSpec.x]
    )
      return null;
    world.x = robotSpec.x;
    world.y = robotSpec.y;
    world.dir = robotSpec.dir;
    return world;
  }
  return robots === 1 ? world : null;
}

/** Welt in die Schreibweise (Gegenstück zu `parseWorld`; gefärbte Felder gehen verloren). */
export function worldToText(world: World): string {
  const rows: string[] = [];
  const ri = world.y * world.w + world.x;
  // Roboter auf einem besonderen Feld: Lage am Ende angeben
  const special = world.goal === ri || world.target[ri] || world.coins[ri]! > 0;
  for (let y = 0; y < world.h; y++) {
    let row = "";
    for (let x = 0; x < world.w; x++) {
      const i = y * world.w + x;
      if (x === world.x && y === world.y && !special)
        row += ROBOT_CHARS[world.dir];
      else if (world.wall[i]) row += "#";
      else if (world.goal === i) row += "G";
      else if (world.target[i]) row += "*";
      else if (world.coins[i]! >= 2)
        row += String(Math.min(9, world.coins[i]!));
      else if (world.coins[i] === 1) row += "o";
      else row += ".";
    }
    rows.push(row);
  }
  return (
    rows.join("/") +
    (special ? `@${world.x},${world.y},${"ENWS"[world.dir]}` : "")
  );
}

export function cloneWorld(w: World): World {
  return {
    ...w,
    wall: [...w.wall],
    coins: [...w.coins],
    target: [...w.target],
    painted: [...w.painted],
  };
}

export function cellIndex(w: World, x: number, y: number): number {
  return y * w.w + x;
}

/** Ist das Feld in Richtung `dir` vom Roboter aus frei (im Gitter, keine Wand)? */
export function isClear(w: World, dir: Dir): boolean {
  const nx = w.x + DX[dir];
  const ny = w.y + DY[dir];
  return nx >= 0 && ny >= 0 && nx < w.w && ny < w.h && !w.wall[ny * w.w + nx];
}

export function turnLeft(d: Dir): Dir {
  return ((d + 1) % 4) as Dir;
}

export function turnRight(d: Dir): Dir {
  return ((d + 3) % 4) as Dir;
}

export function coinsLeft(w: World): number {
  return w.coins.reduce((a, b) => a + b, 0);
}

/** Stimmen die gefärbten Felder genau mit den Zielfeldern überein? */
export function paintMatches(w: World): boolean {
  return w.target.every((t, i) => t === w.painted[i]);
}
