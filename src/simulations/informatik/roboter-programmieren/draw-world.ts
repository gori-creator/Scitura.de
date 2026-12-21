/**
 * Zeichnung der Miniwelt (Gitter, Wände, Münzen, Ziel, Farbfelder, Roboter)
 * und der Bildkacheln zu den Levels mit gezeichneter Ersatzgrafik.
 *
 * Alles, was sich beim Ablauf ändert (Roboter, Münzen, Farbe), bleibt
 * gezeichnet; Fotos gibt es nur als Kacheln (docs/BILDER.md).
 */
import { roundRect, withAlpha, type Rect } from "../../../sim-core";
import { text, wrap, type View } from "./common";
import { cellIndex, DX, DY, type Dir, type World } from "./world";

export interface WorldGeometry {
  x0: number;
  y0: number;
  cell: number;
  w: number;
  h: number;
}

/** Gitter in das Rechteck einpassen (quadratische Felder, mittig). */
export function worldGeometry(
  r: Rect,
  world: Pick<World, "w" | "h">,
  maxCell = 64,
): WorldGeometry {
  const cell = Math.max(
    12,
    Math.min(maxCell, Math.floor(Math.min(r.w / world.w, r.h / world.h))),
  );
  const w = cell * world.w;
  const h = cell * world.h;
  return {
    x0: Math.round(r.x + (r.w - w) / 2),
    y0: Math.round(r.y + (r.h - h) / 2),
    cell,
    w,
    h,
  };
}

/** Feld unter einem Punkt (oder `null`). */
export function cellAt(
  geo: WorldGeometry,
  world: Pick<World, "w" | "h">,
  px: number,
  py: number,
): { x: number; y: number } | null {
  const x = Math.floor((px - geo.x0) / geo.cell);
  const y = Math.floor((py - geo.y0) / geo.cell);
  if (x < 0 || y < 0 || x >= world.w || y >= world.h) return null;
  return { x, y };
}

export interface WorldDrawOptions {
  /** Roboter ist gegen eine Wand gestoßen (roter Blitz vor ihm). */
  bump?: boolean;
  /** Übergang vom vorigen Zustand (t = 0 … 1) für gleitende Bewegung. */
  from?: World | null;
  t?: number;
  /** Feld hervorheben (Tastaturauswahl im Welt-Editor). */
  focus?: { x: number; y: number } | null;
  /** Spur des Roboters (Feld-Indizes in Reihenfolge). */
  trail?: readonly number[];
  /** Roboter gestrichelt (Startstellung, z. B. in Aufgaben „wo steht er danach?“). */
  ghost?: boolean;
  /** Roboter nicht zeichnen. */
  noRobot?: boolean;
  /** Spalten- und Zeilennummern am Rand. */
  labels?: boolean;
}

export function drawWorld(
  v: View,
  r: Rect,
  world: World,
  o: WorldDrawOptions = {},
): WorldGeometry {
  const g = v.g;
  const th = v.th;
  // Platz für Spalten- und Zeilennummern
  const area: Rect = o.labels
    ? { x: r.x + 16, y: r.y + 14, w: r.w - 16, h: r.h - 14 }
    : r;
  const geo = worldGeometry(area, world);
  const { x0, y0, cell } = geo;
  const accentWall = withAlpha(th.text, th.dark ? 0.55 : 0.62);

  // Boden
  g.save();
  roundRect(g, x0 - 3, y0 - 3, geo.w + 6, geo.h + 6, 6);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.35);
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();

  for (let y = 0; y < world.h; y++) {
    for (let x = 0; x < world.w; x++) {
      const i = cellIndex(world, x, y);
      const cx = x0 + x * cell;
      const cy = y0 + y * cell;
      if (world.wall[i]) {
        g.save();
        g.fillStyle = accentWall;
        g.fillRect(cx + 1, cy + 1, cell - 2, cell - 2);
        // Mauerfugen
        g.strokeStyle = withAlpha(th.bg, 0.45);
        g.lineWidth = 1;
        g.beginPath();
        const rows = cell >= 30 ? 3 : 2;
        for (let k = 1; k < rows; k++) {
          const yy = cy + 1 + ((cell - 2) * k) / rows;
          g.moveTo(cx + 1, yy);
          g.lineTo(cx + cell - 1, yy);
        }
        for (let k = 0; k < rows; k++) {
          const xx = cx + (k % 2 === 0 ? cell / 2 : cell / 4);
          const ya = cy + 1 + ((cell - 2) * k) / rows;
          g.moveTo(xx, ya);
          g.lineTo(xx, ya + (cell - 2) / rows);
        }
        g.stroke();
        g.restore();
        continue;
      }
      // Farbfelder: Soll gestrichelt, gefärbt gefüllt
      if (world.painted[i]) {
        g.save();
        g.fillStyle = withAlpha(th.series[4]!, world.target[i] ? 0.55 : 0.32);
        g.fillRect(cx + 2, cy + 2, cell - 4, cell - 4);
        if (!world.target[i]) {
          // falsch gefärbt: Schraffur
          g.strokeStyle = th.series[1]!;
          g.lineWidth = 1.5;
          g.beginPath();
          g.moveTo(cx + 4, cy + cell - 4);
          g.lineTo(cx + cell - 4, cy + 4);
          g.stroke();
        }
        g.restore();
      }
      if (world.target[i]) {
        g.save();
        g.strokeStyle = th.series[4]!;
        g.lineWidth = 2;
        g.setLineDash([4, 3]);
        g.strokeRect(cx + 4, cy + 4, cell - 8, cell - 8);
        g.restore();
      }
      if (world.goal === i) drawGoal(v, cx, cy, cell);
      const coins = world.coins[i]!;
      if (coins > 0) drawCoins(v, cx, cy, cell, coins);
    }
  }

  // Gitterlinien
  g.save();
  g.strokeStyle = th.grid;
  g.lineWidth = 1;
  g.beginPath();
  for (let x = 1; x < world.w; x++) {
    g.moveTo(x0 + x * cell + 0.5, y0);
    g.lineTo(x0 + x * cell + 0.5, y0 + geo.h);
  }
  for (let y = 1; y < world.h; y++) {
    g.moveTo(x0, y0 + y * cell + 0.5);
    g.lineTo(x0 + geo.w, y0 + y * cell + 0.5);
  }
  g.stroke();
  g.restore();

  if (o.labels && cell >= 22) {
    for (let x = 0; x < world.w; x++)
      text(v, String(x), x0 + x * cell + cell / 2, y0 - 7, {
        size: 11,
        color: th.muted,
        align: "center",
      });
    for (let y = 0; y < world.h; y++)
      text(v, String(y), x0 - 7, y0 + y * cell + cell / 2, {
        size: 11,
        color: th.muted,
        align: "right",
        base: "middle",
      });
  }

  // Spur
  if (o.trail && o.trail.length > 1) {
    g.save();
    g.strokeStyle = withAlpha(th.series[0]!, 0.45);
    g.lineWidth = Math.max(2, cell * 0.08);
    g.lineCap = "round";
    g.lineJoin = "round";
    g.setLineDash([2, Math.max(4, cell * 0.12)]);
    g.beginPath();
    o.trail.forEach((idx, k) => {
      const px = x0 + (idx % world.w) * cell + cell / 2;
      const py = y0 + Math.floor(idx / world.w) * cell + cell / 2;
      if (k === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    });
    g.stroke();
    g.restore();
  }

  if (o.focus) {
    g.save();
    g.strokeStyle = th.series[3]!;
    g.lineWidth = 3;
    g.strokeRect(
      x0 + o.focus.x * cell + 1.5,
      y0 + o.focus.y * cell + 1.5,
      cell - 3,
      cell - 3,
    );
    g.restore();
  }

  if (!o.noRobot) {
    let rx = world.x;
    let ry = world.y;
    let angle = dirAngle(world.dir);
    const t = o.t ?? 1;
    if (o.from && t < 1) {
      rx = o.from.x + (world.x - o.from.x) * t;
      ry = o.from.y + (world.y - o.from.y) * t;
      let a0 = dirAngle(o.from.dir);
      let d = angle - a0;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      a0 += d * t;
      angle = a0;
    }
    drawRobot(
      v,
      x0 + rx * cell + cell / 2,
      y0 + ry * cell + cell / 2,
      cell,
      angle,
      { ghost: o.ghost, bag: world.bag },
    );
    if (o.bump) {
      const bx = x0 + (world.x + DX[world.dir] * 0.5) * cell + cell / 2;
      const by = y0 + (world.y + DY[world.dir] * 0.5) * cell + cell / 2;
      drawBump(v, bx, by, cell);
    }
  }
  return geo;
}

/** Winkel der Blickrichtung (0 = Osten, gegen den Uhrzeigersinn, Bildschirm: y nach unten). */
export function dirAngle(d: Dir): number {
  return -d * (Math.PI / 2);
}

function drawGoal(v: View, cx: number, cy: number, cell: number): void {
  const g = v.g;
  const th = v.th;
  g.save();
  g.fillStyle = withAlpha(th.series[2]!, th.dark ? 0.3 : 0.18);
  g.fillRect(cx + 2, cy + 2, cell - 4, cell - 4);
  // Zielfahne
  const s = cell;
  const px = cx + s * 0.32;
  g.strokeStyle = th.series[2]!;
  g.lineWidth = Math.max(1.5, s * 0.05);
  g.beginPath();
  g.moveTo(px, cy + s * 0.82);
  g.lineTo(px, cy + s * 0.18);
  g.stroke();
  g.fillStyle = th.series[2]!;
  g.beginPath();
  g.moveTo(px, cy + s * 0.18);
  g.lineTo(px + s * 0.42, cy + s * 0.3);
  g.lineTo(px, cy + s * 0.44);
  g.closePath();
  g.fill();
  g.restore();
}

function drawCoins(
  v: View,
  cx: number,
  cy: number,
  cell: number,
  n: number,
): void {
  const g = v.g;
  const th = v.th;
  const r = cell * 0.2;
  const shown = Math.min(n, 3);
  for (let k = shown - 1; k >= 0; k--) {
    const x = cx + cell * 0.62 + k * 2;
    const y = cy + cell * 0.64 - k * r * 0.45;
    g.save();
    g.beginPath();
    g.ellipse(x, y, r, r * 0.92, 0, 0, Math.PI * 2);
    g.fillStyle = th.series[3]!;
    g.fill();
    g.strokeStyle = withAlpha(th.text, 0.5);
    g.lineWidth = 1;
    g.stroke();
    g.beginPath();
    g.ellipse(x, y, r * 0.55, r * 0.5, 0, 0, Math.PI * 2);
    g.strokeStyle = withAlpha(th.bg, 0.7);
    g.stroke();
    g.restore();
  }
  if (n > 1 && cell >= 24)
    text(v, `${n}`, cx + cell * 0.24, cy + cell * 0.3, {
      size: 11,
      weight: 700,
      color: th.text,
      align: "center",
      base: "middle",
    });
}

/** Roboter: Körper mit Rädern, Auge und Pfeil in Blickrichtung. */
export function drawRobot(
  v: View,
  x: number,
  y: number,
  cell: number,
  angle: number,
  o: { ghost?: boolean; bag?: number } = {},
): void {
  const g = v.g;
  const th = v.th;
  const s = cell * 0.36;
  const body = th.series[0]!;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  if (o.ghost) {
    g.globalAlpha = 0.55;
    g.setLineDash([4, 3]);
  }
  // Räder
  g.fillStyle = withAlpha(th.text, 0.75);
  g.fillRect(-s * 0.7, -s * 1.12, s * 1.1, s * 0.34);
  g.fillRect(-s * 0.7, s * 0.78, s * 1.1, s * 0.34);
  // Körper
  roundRect(g, -s, -s * 0.85, s * 2, s * 1.7, s * 0.45);
  g.fillStyle = o.ghost ? withAlpha(body, 0.25) : body;
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.7);
  g.lineWidth = 1.5;
  g.stroke();
  // Pfeil (Blickrichtung)
  g.setLineDash([]);
  g.fillStyle = th.bg;
  g.beginPath();
  g.moveTo(s * 0.85, 0);
  g.lineTo(s * 0.15, -s * 0.48);
  g.lineTo(s * 0.15, s * 0.48);
  g.closePath();
  g.fill();
  // Auge
  g.beginPath();
  g.arc(-s * 0.4, 0, s * 0.2, 0, Math.PI * 2);
  g.fill();
  g.restore();
  if (o.bag && o.bag > 0 && cell >= 26) {
    g.save();
    g.beginPath();
    g.arc(x + s * 1.05, y - s * 1.05, Math.max(7, s * 0.42), 0, Math.PI * 2);
    g.fillStyle = th.series[3]!;
    g.fill();
    g.restore();
    text(v, String(o.bag), x + s * 1.05, y - s * 1.05 + 0.5, {
      size: 11,
      weight: 700,
      align: "center",
      base: "middle",
      color: th.dark ? th.bg : th.text,
    });
  }
}

function drawBump(v: View, x: number, y: number, cell: number): void {
  const g = v.g;
  const r = cell * 0.22;
  g.save();
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 2.5;
  g.beginPath();
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    g.moveTo(x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35);
    g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.stroke();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Bildkacheln                                                         */
/* ------------------------------------------------------------------ */

/**
 * Kachel mit Foto (falls geliefert) oder gezeichneter Ersatzgrafik und
 * Bildunterschrift darunter.
 */
export function drawTile(v: View, r: Rect, key: string, caption: string): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 12, 12).slice(0, 3) : [];
  const capH = capLines.length * 16 + (capLines.length ? 6 : 0);
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    // Bild einpassen (ganz sichtbar)
    const s = Math.min(pic.w / img.naturalWidth, pic.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else drawFallback(v, pic, key);
  g.restore();
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  capLines.forEach((ln, k) =>
    text(v, ln, r.x + 4, pic.y + pic.h + 16 + k * 16, {
      size: 12,
      color: th.muted,
    }),
  );
}

/** Ersatzgrafiken (docs/BILDER.md, Spalte „Ersatzgrafik“). */
function drawFallback(v: View, r: Rect, key: string): void {
  const g = v.g;
  const th = v.th;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const s = Math.min(r.w, r.h);
  const line = withAlpha(th.text, 0.6);
  g.save();
  g.lineWidth = 2;
  g.strokeStyle = line;
  switch (key) {
    case "roboter":
      drawRobot(v, cx, cy, s * 0.55, -Math.PI / 2);
      break;
    case "sauger": {
      g.beginPath();
      g.ellipse(cx, cy, s * 0.36, s * 0.32, 0, 0, Math.PI * 2);
      g.fillStyle = withAlpha(th.series[0]!, 0.3);
      g.fill();
      g.stroke();
      g.lineWidth = 4;
      g.strokeStyle = th.series[0]!;
      g.beginPath();
      g.ellipse(cx, cy, s * 0.36, s * 0.32, 0, -Math.PI * 0.8, -Math.PI * 0.2);
      g.stroke();
      break;
    }
    case "treppe": {
      const n = 4;
      const st = (s * 0.7) / n;
      const x0 = cx - (st * n) / 2;
      const y0 = cy + (st * n) / 2;
      g.fillStyle = withAlpha(th.text, 0.18);
      g.beginPath();
      g.moveTo(x0, y0);
      for (let k = 0; k < n; k++) {
        g.lineTo(x0 + k * st, y0 - (k + 1) * st);
        g.lineTo(x0 + (k + 1) * st, y0 - (k + 1) * st);
      }
      g.lineTo(x0 + n * st, y0);
      g.closePath();
      g.fill();
      g.stroke();
      break;
    }
    case "muenzen": {
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.ellipse(
          cx,
          cy + s * 0.18 - k * s * 0.09,
          s * 0.22,
          s * 0.07,
          0,
          0,
          Math.PI * 2,
        );
        g.fillStyle = th.series[3]!;
        g.fill();
        g.stroke();
      }
      break;
    }
    case "labyrinth": {
      const n = 5;
      const c = (s * 0.8) / n;
      const x0 = cx - (c * n) / 2;
      const y0 = cy - (c * n) / 2;
      g.strokeStyle = th.series[2]!;
      g.lineWidth = 4;
      g.strokeRect(x0, y0, c * n, c * n);
      const walls = [
        [1, 0, 1, 3],
        [2, 1, 4, 1],
        [3, 2, 3, 5],
        [0, 4, 2, 4],
        [2, 2, 2, 3],
      ];
      g.beginPath();
      for (const [a, b, cc, d] of walls) {
        g.moveTo(x0 + a! * c, y0 + b! * c);
        g.lineTo(x0 + cc! * c, y0 + d! * c);
      }
      g.stroke();
      break;
    }
    case "fliesen": {
      const n = 4;
      const c = (s * 0.7) / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const edge = i === 0 || j === 0 || i === n - 1 || j === n - 1;
          g.fillStyle = edge
            ? withAlpha(th.series[4]!, 0.55)
            : withAlpha(th.text, 0.08);
          g.fillRect(
            cx - (c * n) / 2 + i * c + 1,
            cy - (c * n) / 2 + j * c + 1,
            c - 2,
            c - 2,
          );
        }
      break;
    }
    case "zaehler": {
      roundRect(g, cx - s * 0.22, cy - s * 0.18, s * 0.44, s * 0.36, 10);
      g.fillStyle = withAlpha(th.text, 0.12);
      g.fill();
      g.stroke();
      g.fillStyle = th.bg;
      g.fillRect(cx - s * 0.15, cy - s * 0.08, s * 0.3, s * 0.14);
      g.strokeRect(cx - s * 0.15, cy - s * 0.08, s * 0.3, s * 0.14);
      g.beginPath();
      g.arc(cx + s * 0.12, cy - s * 0.26, s * 0.06, 0, Math.PI * 2);
      g.fillStyle = th.series[2]!;
      g.fill();
      g.stroke();
      break;
    }
    case "bausteine": {
      const cols = [th.series[0]!, th.series[3]!, th.series[4]!];
      for (let k = 0; k < 3; k++) {
        roundRect(
          g,
          cx - s * 0.3 + k * s * 0.06,
          cy + s * 0.12 - k * s * 0.16,
          s * 0.5,
          s * 0.14,
          4,
        );
        g.fillStyle = withAlpha(cols[k]!, 0.55);
        g.fill();
        g.stroke();
      }
      break;
    }
    case "pfeile": {
      for (let k = 0; k < 3; k++) {
        const x = cx + (k - 1) * s * 0.3;
        roundRect(g, x - s * 0.12, cy - s * 0.16, s * 0.24, s * 0.32, 5);
        g.fillStyle = th.bg;
        g.fill();
        g.stroke();
        g.save();
        g.translate(x, cy);
        g.rotate([0, -Math.PI / 2, Math.PI / 2][k]!);
        g.fillStyle = th.series[0]!;
        g.beginPath();
        g.moveTo(-s * 0.06, s * 0.05);
        g.lineTo(-s * 0.06, -s * 0.02);
        g.lineTo(-s * 0.09, -s * 0.02);
        g.lineTo(0, -s * 0.1);
        g.lineTo(s * 0.09, -s * 0.02);
        g.lineTo(s * 0.06, -s * 0.02);
        g.lineTo(s * 0.06, s * 0.05);
        g.closePath();
        g.fill();
        g.restore();
      }
      break;
    }
    default: {
      // Spielmatte
      const n = 5;
      const c = (s * 0.8) / n;
      g.strokeStyle = withAlpha(th.text, 0.35);
      g.lineWidth = 1;
      for (let i = 0; i <= n; i++) {
        g.beginPath();
        g.moveTo(cx - (c * n) / 2 + i * c, cy - (c * n) / 2);
        g.lineTo(cx - (c * n) / 2 + i * c, cy + (c * n) / 2);
        g.moveTo(cx - (c * n) / 2, cy - (c * n) / 2 + i * c);
        g.lineTo(cx + (c * n) / 2, cy - (c * n) / 2 + i * c);
        g.stroke();
      }
      drawRobot(v, cx - c * 1.5, cy + c * 1.5, c, 0);
    }
  }
  g.restore();
}
