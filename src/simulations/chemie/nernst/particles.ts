/**
 * Teilchen-Lupe an der Elektrodenoberfläche (Modell, nicht maßstäblich):
 * links das Metallgitter, rechts die Lösung mit Metall-Ionen. Zwei Vorgänge
 * laufen ständig: Atome gehen als Ionen in Lösung (Elektronen bleiben im
 * Metall) und Ionen scheiden sich ab (nehmen Elektronen auf). Wie oft sich
 * Ionen abscheiden, hängt von ihrer Konzentration ab; das Auflösen nicht.
 * Daraus folgt: Je verdünnter die Lösung, desto mehr Elektronen bleiben
 * zurück, desto negativer die Elektrode.
 */
import { drawArrowHead, mixColor, roundRect, subText, withAlpha } from '../../../sim-core';
import { atomColorsFor, drawSpecies, drawSphere, drawSphereShadow, metalSurfaceColor, redoxRoleColors, type ChemTheme } from '../../../sim-core/chem';
import type { Lang } from './util';

export interface LensOptions {
  x: number;
  y: number;
  r: number;
  theme: ChemTheme;
  lang: Lang;
  /** Elementsymbol des Metalls. */
  symbol: string;
  /** Ion als Text („Cu²⁺“). */
  ionText: string;
  /** Ladungszahl des Ions. */
  z: number;
  /** lg c(Mᶻ⁺), etwa −6 … 0. */
  logC: number;
  /** Bezugswert lg c, bei dem sich Auflösen und Abscheiden ohne Aufladung die Waage halten. */
  logCRef: number;
  /** Strom fließt: Netto-Richtung (+1 Auflösen/Anode, −1 Abscheiden/Kathode, 0 offen). */
  net: number;
  time: number;
  /** Überschrift über der Lupe. */
  title?: string;
}

/** Häufigkeit der beiden Vorgänge (relativ, 0–1) und Aufladung des Metalls. */
export interface LensRates {
  dissolve: number;
  deposit: number;
  /** −1 (stark negativ) … +1 (stark positiv). */
  charge: number;
}

/**
 * Modell der Häufigkeiten: Auflösen konstant, Abscheiden ∝ c. Ohne Strom
 * stellt sich eine Aufladung ein, die beide gleich macht; gezeigt wird die
 * Richtung dieser Aufladung relativ zum Bezugswert.
 */
export function lensRates(logC: number, logCRef: number, net: number): LensRates {
  const d = Math.max(-4, Math.min(4, logC - logCRef));
  const charge = Math.max(-1, Math.min(1, d / 3));
  // Ohne Strom halten sich beide Vorgänge die Waage (Gleichgewicht);
  // mit Strom überwiegt einer (Anode: Auflösen, Kathode: Abscheiden).
  const base = 0.55;
  const dissolve = net > 0 ? 0.85 : net < 0 ? 0.25 : base;
  const deposit = net < 0 ? 0.85 : net > 0 ? 0.25 : base;
  return { dissolve, deposit, charge };
}

/** Pseudozufall ohne Zustand (gleiche Bilder bei gleicher Zeit). */
const rnd = (i: number, k: number) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Ion im Kernstil (Kugel mit Glanz und Ladungsabzeichen); unbekannte Beschriftung: einfache Kugel. */
function drawIon(g: CanvasRenderingContext2D, t: ChemTheme, x: number, y: number, r: number, color: string, label: string): void {
  if (drawSpecies(g, { label, x, y, radius: r, colors: atomColorsFor(t), theme: t })) return;
  drawSphereShadow(g, x, y, r, t.dark);
  drawSphere(g, x, y, r, color, { dark: t.dark });
}

/**
 * Lupe zeichnen. Gibt die Zeilen der Bildunterschrift zurück (unter der Lupe
 * vom Aufrufer gesetzt).
 */
export function drawElectrodeLens(g: CanvasRenderingContext2D, o: LensOptions): string[] {
  const t = o.theme;
  const rc = redoxRoleColors(t);
  const de = o.lang === 'de';
  const { x, y } = o;
  const r = Math.max(0, o.r);
  const rates = lensRates(o.logC, o.logCRef, o.net);
  const metal = metalSurfaceColor(o.symbol, t);
  const ionColor = rc.cation;
  const surfaceX = x - r * 0.22;

  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.clip();
  // Lösung
  g.fillStyle = t.dark ? mixColor(t.bg, t.series[5]!, 0.18) : mixColor('#ffffff', t.series[5]!, 0.12);
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
  // Metall
  g.fillStyle = mixColor(metal, t.bg, 0.35);
  g.fillRect(x - r, y - r, surfaceX - (x - r), 2 * r);

  // Gitteratome
  const a = Math.max(5, r * 0.085);
  const step = a * 2.15;
  for (let col = 0; col < 6; col++) {
    const cx = surfaceX - a - col * step * 0.9;
    for (let row = -6; row <= 6; row++) {
      const cy = y + row * step + (col % 2 ? step / 2 : 0);
      if (cx < x - r - a || Math.abs(cy - y) > r + a) continue;
      drawSphere(g, cx, cy, a, metal, { dark: t.dark });
    }
  }

  // Aufladung des Metalls: Elektronen (−) oder Elektronenmangel (+) an der Oberfläche
  const nCharge = Math.round(Math.abs(rates.charge) * 6);
  for (let i = 0; i < nCharge; i++) {
    const cy = y - r * 0.6 + (i / Math.max(1, 5)) * r * 1.2;
    const cx = surfaceX - a * 0.9;
    const sign = rates.charge < 0 ? '−' : '+';
    const col = rates.charge < 0 ? rc.electron : rc.ox;
    g.fillStyle = col;
    g.beginPath();
    g.arc(cx, cy, a * 0.62, 0, Math.PI * 2);
    g.fill();
    subText(g, sign, cx, cy, { size: a * 1.2, family: t.font, weight: 800, color: '#ffffff', baseline: 'middle' });
  }

  // Ionen in der Lösung: Anzahl wächst mit lg c
  const nIons = Math.round(2 + 2.2 * Math.max(0, o.logC + 6));
  const ionR = Math.max(6, r * 0.1);
  for (let i = 0; i < nIons; i++) {
    const bx = surfaceX + ionR * 2 + rnd(i, 1) * (x + r - surfaceX - ionR * 3);
    const by = y - r * 0.85 + rnd(i, 2) * r * 1.7;
    const jx = Math.sin(o.time * 0.9 + i * 1.7) * ionR * 0.6;
    const jy = Math.cos(o.time * 0.7 + i * 2.3) * ionR * 0.6;
    if (Math.hypot(bx + jx - x, by + jy - y) > r - ionR) continue;
    drawIon(g, t, bx + jx, by + jy, ionR, ionColor, o.ionText);
  }

  // Vorgänge an der Oberfläche: oben Auflösen, unten Abscheiden (wiederholend)
  const cycle = 2.4;
  const events = [
    { kind: 'dissolve' as const, cy: y - r * 0.32, rate: rates.dissolve, phase: 0 },
    { kind: 'deposit' as const, cy: y + r * 0.32, rate: rates.deposit, phase: 0.5 },
  ];
  for (const ev of events) {
    const p = ((o.time / cycle + ev.phase) % 1 + 1) % 1;
    // seltener Vorgang: nur in einem Teil des Zyklus sichtbar
    const active = p < 0.35 + 0.6 * ev.rate;
    const s = Math.min(1, p / (0.35 + 0.6 * ev.rate));
    const far = surfaceX + r * 0.55;
    const near = surfaceX + a;
    if (!active) continue;
    if (ev.kind === 'dissolve') {
      const ix = near + (far - near) * s;
      drawIon(g, t, ix, ev.cy, ionR, ionColor, o.ionText);
      // zurückbleibende Elektronen
      for (let k = 0; k < Math.min(3, o.z); k++) {
        const ex = surfaceX - a * 0.4 - k * a * 0.9;
        g.fillStyle = rc.electron;
        g.beginPath();
        g.arc(ex, ev.cy - a * 0.9, a * 0.45, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      const ix = far - (far - near) * s;
      drawIon(g, t, ix, ev.cy, ionR, ionColor, o.ionText);
      // Elektronen aus dem Metall zum ankommenden Ion
      if (s > 0.6) {
        for (let k = 0; k < Math.min(3, o.z); k++) {
          const ex = surfaceX + (ix - surfaceX) * (s - 0.6) * 2.5 * 0.5;
          g.fillStyle = rc.electron;
          g.beginPath();
          g.arc(ex, ev.cy + (k - 0.5) * a, a * 0.45, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
  }
  g.restore();

  // Pfeile neben der Lupe: Dicke nach Häufigkeit
  const arrow = (yy: number, toRight: boolean, w: number, color: string, label: string) => {
    const x1 = surfaceX - r * 0.08;
    const x2 = surfaceX + r * 0.5;
    const from = toRight ? x1 : x2;
    const to = toRight ? x2 : x1;
    const head = 8 + w;
    g.save();
    g.strokeStyle = color;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(from, yy);
    g.lineTo(to + (toRight ? -head * 0.6 : head * 0.6), yy);
    g.stroke();
    g.restore();
    drawArrowHead(g, to, yy, toRight ? 0 : Math.PI, head, color);
    // Kleine Lupe: die Namen stehen als Legende auf der Karte (sonst verdecken sie die Teilchen)
    if (r < 60) return;
    // Plakette, damit die Beschriftung nicht auf den Teilchen steht
    const size = Math.max(11, r * 0.085);
    g.save();
    g.font = `700 ${size}px ${t.font}`;
    const lw = g.measureText(label).width + 10;
    g.fillStyle = withAlpha(t.bg, 0.94);
    roundRect(g, (x1 + x2) / 2 - lw / 2, yy - 6 - w - size / 2 - 3, lw, size + 6, 6);
    g.fill();
    g.restore();
    subText(g, label, (x1 + x2) / 2, yy - 6 - w, { size, family: t.font, weight: 700, color, baseline: 'middle' });
  };
  arrow(y - r * 0.52, true, 1.5 + 5 * rates.dissolve, rc.ox, de ? 'Auflösen' : 'dissolving');
  arrow(y + r * 0.12, false, 1.5 + 5 * rates.deposit, rc.red, de ? 'Abscheiden' : 'depositing');

  // Rand und Titel
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.55);
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  if (o.title) subText(g, o.title, x, y - r - 12, { size: 12.5, family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 3 });

  const lines: string[] = [];
  const e = o.z === 1 ? 'e⁻' : `${o.z} e⁻`;
  if (o.net > 0) lines.push(de ? `Anode: ${o.symbol} → ${o.ionText} + ${e} überwiegt` : `Anode: ${o.symbol} → ${o.ionText} + ${e} dominates`);
  else if (o.net < 0) lines.push(de ? `Kathode: ${o.ionText} + ${e} → ${o.symbol} überwiegt` : `Cathode: ${o.ionText} + ${e} → ${o.symbol} dominates`);
  else if (rates.charge < -0.05) lines.push(de ? 'Wenige Ionen: Metall lädt sich negativer auf' : 'Few ions: metal becomes more negative');
  else if (rates.charge > 0.05) lines.push(de ? 'Viele Ionen: Metall lädt sich positiver auf' : 'Many ions: metal becomes more positive');
  else lines.push(de ? 'Auflösen und Abscheiden gleich häufig' : 'Dissolving and depositing equally often');
  return lines;
}
