/**
 * Ansicht „Ampel“: Straße mit Autoampel, Fußgängerampel und Taster; Taster und
 * Takt sind die Eingaben. Das Diagramm zeigt den Automaten als Mealy-Automat
 * (Ausgabe am Pfeil) oder als Moore-Automat (Lampenbild am Zustand).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, buttonRow, panel, paragraph, text, type View } from './common';
import { EPS, LAMPS, lampCode, LIGHT, lightLabels, runMealy, zName, type Lamps } from './model';
import { drawGraph, drawTapes } from './parts';
import { drawTile } from './tiles';

export interface LightState {
  word: string;
  moore: boolean;
}

/** Letzte Eingabe als Satz. */
export function lightText(v: Pick<View, 'tr' | 'lang'>, s: LightState): string {
  const run = runMealy(LIGHT, s.word);
  const now = run.path[run.path.length - 1]!;
  const labels = lightLabels(v.lang);
  if (!s.word) return v.tr(s.moore ? 'aStartMoore' : 'aStart');
  const input = labels.inputs['TZ'.indexOf(s.word[s.word.length - 1]!)]!;
  const before = run.path[run.path.length - 2]!;
  const out = run.outs[run.outs.length - 1];
  if (s.moore) return v.tr('aMoore', { e: input, z: zName(now), l: lampCode(LAMPS[now]!, v.lang) });
  return v.tr(out === null ? 'aNone' : 'aOut', { e: input, a: zName(before), b: zName(now), o: out === null || out === undefined ? EPS : labels.outputs[out]! });
}

function lamp(v: View, x: number, y: number, r: number, series: number, on: boolean): void {
  const g = v.g;
  const c = v.th.series[series]!;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = on ? c : withAlpha(c, 0.13);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, on ? 0.7 : 0.3);
  g.lineWidth = 1.3;
  g.stroke();
  if (on) {
    g.beginPath();
    g.arc(x, y, r + 4, 0, Math.PI * 2);
    g.strokeStyle = withAlpha(c, 0.4);
    g.lineWidth = 4;
    g.stroke();
    g.beginPath();
    g.arc(x - r * 0.32, y - r * 0.32, r * 0.25, 0, Math.PI * 2);
    g.fillStyle = withAlpha(v.th.bg, 0.75);
    g.fill();
  }
  g.restore();
}

function housing(v: View, x: number, y: number, w: number, h: number, foot: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.35);
  g.fillRect(x + w / 2 - 3, y + h, 6, foot - y - h);
  roundRect(g, x, y, w, h, 9);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.2 : 0.4);
  g.fill();
  g.restore();
}

/** Straßenszene: links Autoampel, rechts Fußgängerampel mit Taster. */
function street(v: View, r: Rect, l: Lamps): void {
  const g = v.g;
  const th = v.th;
  panel(v, r);
  const road = r.y + r.h * 0.7;
  g.save();
  g.fillStyle = withAlpha(th.text, th.dark ? 0.16 : 0.22);
  g.fillRect(r.x + 1, road, r.w - 2, r.y + r.h - road - 6);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.5 : 0.08);
  // Zebrastreifen
  for (let y = road + 5; y < r.y + r.h - 14; y += 13) {
    g.fillStyle = th.bg;
    g.fillRect(r.x + r.w * 0.58, y, r.w * 0.2, 7);
  }
  g.restore();
  // Auto: fährt bei Grün an der Haltlinie vorbei, sonst steht es davor
  const carW = Math.min(64, r.w * 0.24);
  const cx = l.car === 'green' ? r.x + r.w * 0.6 : r.x + r.w * 0.5 - carW - 6;
  const cy = road + 8;
  g.save();
  roundRect(g, cx, cy + 8, carW, 16, 6);
  g.fillStyle = th.series[0]!;
  g.fill();
  roundRect(g, cx + carW * 0.22, cy - 1, carW * 0.48, 12, 5);
  g.fill();
  g.fillStyle = th.text;
  for (const dx of [0.22, 0.78]) {
    g.beginPath();
    g.arc(cx + carW * dx, cy + 25, 5.5, 0, Math.PI * 2);
    g.fill();
  }
  if (l.car !== 'green') g.fillRect(r.x + r.w * 0.52, road + 3, 4, r.y + r.h - road - 12);
  g.restore();

  const rad = Math.max(7, Math.min(13, r.h * 0.052));
  const ch = rad * 7.6;
  const carX = r.x + r.w * 0.36;
  const top = r.y + 24;
  text(v, v.tr('aCars'), carX + rad * 1.5, r.y + 16, { size: 12, weight: 700, align: 'center' });
  housing(v, carX, top, rad * 3, ch, road);
  const red = l.car === 'red' || l.car === 'redamber';
  lamp(v, carX + rad * 1.5, top + rad * 1.5, rad, 1, red);
  lamp(v, carX + rad * 1.5, top + rad * 3.8, rad, 3, l.car === 'amber' || l.car === 'redamber');
  lamp(v, carX + rad * 1.5, top + rad * 6.1, rad, 2, l.car === 'green');

  const px = r.x + r.w * 0.8;
  text(v, v.tr('aWalk'), px + rad * 1.5, r.y + 16, { size: 12, weight: 700, align: 'center' });
  housing(v, px, top, rad * 3, rad * 5.3, road);
  lamp(v, px + rad * 1.5, top + rad * 1.5, rad, 1, !l.walk);
  lamp(v, px + rad * 1.5, top + rad * 3.8, rad, 2, l.walk);
  // Taster mit Anzeige „Signal kommt“
  const bx = px - 2;
  const by = top + rad * 5.3 + 8;
  g.save();
  roundRect(g, bx, by, rad * 3 + 4, rad * 2.8, 5);
  g.fillStyle = withAlpha(th.series[3]!, 0.75);
  g.fill();
  g.restore();
  lamp(v, bx + rad * 1.5 + 2, by + rad * 1.4, rad * 0.75, 1, l.wait);
  if (l.wait) text(v, v.tr('aWait'), bx - 8, by + rad * 1.4 + 1, { size: 11.5, weight: 700, align: 'right', base: 'middle' });
  // Fotos am linken Rand, wenn Platz ist
  const tw = Math.min(r.w * 0.28, 92);
  const th3 = (road - r.y - 24) / 3;
  if (th3 >= 36) (['ampel', 'taster', 'zebra'] as const).forEach((k, i) => drawTile(v, { x: r.x + 8, y: r.y + 8 + i * (th3 + 4), w: tw, h: th3 }, k));
}

export function drawLight(v: View, r: Rect, s: LightState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const labels = lightLabels(v.lang);
  const run = runMealy(LIGHT, s.word);
  const now = run.path[run.path.length - 1]!;
  const active = s.word ? { from: run.path[run.path.length - 2]!, sym: 'TZ'.indexOf(s.word[s.word.length - 1]!) } : null;
  const graph = { current: now, active, stateOutputs: s.moore ? LAMPS.map((l) => lampCode(l, v.lang)) : undefined };
  const msg = lightText(v, s);
  const buttons = labels.inputs.map((label, i) => ({ id: `light${i}`, label: `${label} (${'TZ'[i]})`, aria: v.tr(i ? 'aTickAria' : 'aPressAria') }));
  // An den Pfeilen stehen nur die Buchstaben, sonst wird es eng
  const short = { ...labels, inputs: ['T', 'Z'] };
  // Die letzten Schritte als Ein- und Ausgabeband
  const last = 8;
  const from = Math.max(0, s.word.length - last);
  const tape = [
    { title: v.tr('in'), cells: [...s.word.slice(from)].map((c) => c as string | null) },
    {
      title: v.tr(s.moore ? 'stateRow' : 'out'),
      cells: [...s.word.slice(from)].map((_, i) => {
        const o = run.outs[from + i];
        return s.moore ? zName(run.path[from + i + 1]!) : o === null || o === undefined ? EPS : String(o + 1);
      }),
    },
  ];
  const legend = s.moore ? v.tr('aLegendMoore') : v.tr('aLegend', { l: labels.outputs.map((o, i) => `${i + 1} = ${o}`).join(', ') });
  const title = v.tr(s.moore ? 'aTitleMoore' : 'aTitle');

  if (v.compact) {
    let y = r.y + 6;
    text(v, title, x, y + 14, { size: 15, weight: 700, maxWidth: w });
    y += 21;
    street(v, { x, y, w, h: 156 }, LAMPS[now]!);
    y += 162;
    y += buttonRow(v, x, y, w, buttons, 170) + 6;
    y += banner(v, x, y, w, msg, 'plain', 42) + 6;
    const bottom = r.y + r.h - 6;
    const gh = bottom - y - 38;
    drawGraph(v, { x, y, w, h: gh }, LIGHT, short, { ...graph, quietLoops: true, nearOnly: true, inset: 24 });
    paragraph(v, v.tr(s.moore ? 'aLegendMoore' : 'aShort'), x, y + gh + 5, w, { size: 12, color: v.th.muted, maxLines: 2 });
    return;
  }

  const side = 268;
  const gx = x + side + 12;
  const gw = w - side - 12;
  let y = r.y + pad;
  text(v, title, x, y + 14, { size: 15.5, weight: 700, maxWidth: side });
  y += 22;
  street(v, { x, y, w: side, h: 208 }, LAMPS[now]!);
  y += 216;
  y += buttonRow(v, x, y, side, buttons, 134) + 8;
  y += banner(v, x, y, side, msg, 'plain', 56) + 8;
  y += drawTapes(v, x, y, side, tape, -1) + 2;
  paragraph(v, legend, x, y, side, { size: 12, color: v.th.muted, maxLines: Math.max(2, Math.floor((r.y + r.h - y) / 17)) });
  drawGraph(v, { x: gx, y: r.y + pad, w: gw, h: r.h - 2 * pad }, LIGHT, short, graph);
}
