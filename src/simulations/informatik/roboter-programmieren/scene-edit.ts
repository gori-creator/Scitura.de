/**
 * Ansicht „Welt bauen“: Werkzeug wählen, Felder antippen. Die Welt gehört
 * zu Level 12 „Freie Welt“ und steht im Link (Parameter `w`).
 */
import type { Rect } from "../../../sim-core";
import { chip, paragraph, text, type View } from "./common";
import { drawTile, drawWorld } from "./draw-world";
import { cellIndex, DIR_NAME, turnLeft, type World } from "./world";

export const TOOLS = [
  "wall",
  "coin",
  "goal",
  "target",
  "robot",
  "erase",
] as const;
export type Tool = (typeof TOOLS)[number];

const TOOL_ICON: Record<Tool, string> = {
  wall: "▦",
  coin: "●",
  goal: "⚑",
  target: "▢",
  robot: "➤",
  erase: "⌫",
};

export interface EditState {
  world: World;
  tool: Tool;
  focus: { x: number; y: number } | null;
}

/** Werkzeug auf ein Feld anwenden; gibt die geänderte Welt zurück (oder `null`, wenn nichts passiert). */
export function applyTool(
  world: World,
  tool: Tool,
  x: number,
  y: number,
): World | null {
  const w: World = {
    ...world,
    wall: [...world.wall],
    coins: [...world.coins],
    target: [...world.target],
    painted: world.painted.map(() => false),
  };
  const i = cellIndex(w, x, y);
  const robotHere = w.x === x && w.y === y;
  switch (tool) {
    case "wall":
      if (robotHere) return null;
      w.wall[i] = !w.wall[i];
      if (w.wall[i]) {
        w.coins[i] = 0;
        w.target[i] = false;
        if (w.goal === i) w.goal = -1;
      }
      return w;
    case "coin":
      if (w.wall[i]) return null;
      w.coins[i] = (w.coins[i]! + 1) % 10;
      return w;
    case "goal":
      if (w.wall[i]) return null;
      w.goal = w.goal === i ? -1 : i;
      return w;
    case "target":
      if (w.wall[i]) return null;
      w.target[i] = !w.target[i];
      return w;
    case "robot":
      if (w.wall[i]) return null;
      if (robotHere) w.dir = turnLeft(w.dir);
      else {
        w.x = x;
        w.y = y;
      }
      return w;
    default:
      if (robotHere && !w.coins[i] && !w.target[i] && w.goal !== i) return null;
      w.wall[i] = false;
      w.coins[i] = 0;
      w.target[i] = false;
      if (w.goal === i) w.goal = -1;
      return w;
  }
}

/** Beschreibung eines Feldes (Tastatur, Bildschirmleser). */
export function cellLabel(v: View, world: World, x: number, y: number): string {
  const i = cellIndex(world, x, y);
  const parts: string[] = [];
  if (world.wall[i]) parts.push(v.tr("cWall"));
  if (world.coins[i]! > 0) parts.push(v.tr("cCoins", { n: world.coins[i]! }));
  if (world.goal === i) parts.push(v.tr("cGoal"));
  if (world.target[i]) parts.push(v.tr("cTarget"));
  if (world.x === x && world.y === y)
    parts.push(v.tr("cRobot", { d: DIR_NAME[v.lang][world.dir]! }));
  return `${v.tr("cell", { x, y })}: ${parts.length ? parts.join(", ") : v.tr("cFree")}`;
}

export function drawEdit(v: View, r: Rect, s: EditState): void {
  const pad = 10;
  const c: Rect = {
    x: r.x + pad,
    y: r.y + pad,
    w: r.w - 2 * pad,
    h: r.h - 2 * pad,
  };
  const h = v.compact ? 44 : 38;
  const gap = 6;
  // Werkzeuge: am Handy zwei Reihen zu je drei
  const perRow = v.compact ? 3 : TOOLS.length;
  const sideW = v.compact ? 0 : Math.min(300, c.w * 0.3);
  const toolsW = c.w - (sideW ? sideW + 16 : 0);
  const tw = Math.min(150, (toolsW - gap * (perRow - 1)) / perRow);
  TOOLS.forEach((t, k) => {
    const row = Math.floor(k / perRow);
    const col = k % perRow;
    const rr: Rect = {
      x: c.x + col * (tw + gap),
      y: c.y + row * (h + gap),
      w: tw,
      h,
    };
    chip(v, rr, `${TOOL_ICON[t]} ${v.tr(`t_${t}`)}`, {
      active: s.tool === t,
      accent: v.th.series[3],
      size: v.compact ? 13 : 13.5,
    });
    v.hit(
      `tool-${t}`,
      rr,
      `${v.tr("toolLabel")}: ${v.tr(`t_${t}`)}${s.tool === t ? ` (${v.tr("chosen")})` : ""}`,
    );
  });
  const rows = Math.ceil(TOOLS.length / perRow);
  let y = c.y + rows * (h + gap) + 4;
  y +=
    paragraph(v, v.tr(`th_${s.tool}`), c.x, y, toolsW, {
      size: 13,
      color: v.th.muted,
      maxLines: 2,
    }) + 6;
  const avail = c.y + c.h - y - (v.compact ? 120 : 0);
  // am Handy oben anliegend (Platz für den Text darunter), sonst ganze Höhe
  const wr: Rect = {
    x: c.x,
    y,
    w: toolsW,
    h: v.compact
      ? Math.min(avail, ((toolsW - 16) * s.world.h) / s.world.w + 22)
      : avail,
  };
  const geo = drawWorld(v, wr, s.world, { focus: s.focus, labels: true });
  for (let yy = 0; yy < s.world.h; yy++)
    for (let xx = 0; xx < s.world.w; xx++) {
      const cr: Rect = {
        x: geo.x0 + xx * geo.cell,
        y: geo.y0 + yy * geo.cell,
        w: geo.cell,
        h: geo.cell,
      };
      v.hit(`cell-${xx}-${yy}`, cr, cellLabel(v, s.world, xx, yy));
    }

  // Seite: Erklärung und Unplugged-Kachel
  if (sideW) {
    const sx = c.x + c.w - sideW;
    let sy = c.y;
    text(v, v.tr("editHead"), sx, sy + 15, {
      size: 15,
      weight: 700,
      color: v.th.series[3],
    });
    sy += 24;
    sy +=
      paragraph(v, v.tr("editTip"), sx, sy, sideW, { size: 13, maxLines: 7 }) +
      10;
    const tileH = Math.min(c.y + c.h - sy, sideW * 0.75 + 52);
    if (tileH > 100)
      drawTile(
        v,
        { x: sx, y: sy, w: sideW, h: tileH },
        "pfeile",
        v.tr("unplugged"),
      );
  } else {
    const ty = wr.y + wr.h + 8;
    paragraph(v, v.tr("editTip"), c.x, ty, c.w, {
      size: 12.5,
      color: v.th.muted,
      maxLines: 6,
    });
  }
}
