/** Ansicht „Abwehr im Überblick“: Gewebe unter der Haut, Schritt für Schritt. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, fluidCard, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { cellColor, drawAntibody, drawCell, drawVirus, type CellOptions } from './cells';
import { ACTOR, antigen, DEFENCE, SINCE, STEPS, type CellId, type Defence } from './model';

export interface FlowState {
  /** 0…8: Schritt und Fortschritt darin */
  pos: number;
  selected: CellId | null;
}

const AG = antigen(1);
const ease = (x: number, a = 0, b = 1): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
type P = readonly [number, number];
const mix = (a: P, b: P, t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export const stepColor = (v: PanelView, i: number): string => cellColor(v, ACTOR[i]!);
export const stepTitle = (v: PanelView, i: number): string => `${i}. ${v.tr(`st_${STEPS[i]!}`)}`;

function skin(v: PanelView, r: Rect, h: number): void {
  const g = v.g;
  const c = cellColor(v, 'haut');
  const base = v.th.dark ? '#141b26' : '#ffffff';
  const gap = [r.x + r.w * 0.13, r.x + r.w * 0.29] as const;
  for (const [x0, x1] of [
    [r.x, gap[0]],
    [gap[1], r.x + r.w],
  ] as const) {
    const gr = g.createLinearGradient(0, r.y, 0, r.y + h);
    gr.addColorStop(0, mixColor(base, c, v.th.dark ? 0.62 : 0.5));
    gr.addColorStop(1, mixColor(base, c, v.th.dark ? 0.4 : 0.24));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(x0, r.y);
    g.lineTo(x1, r.y);
    g.lineTo(x1 - (x1 === gap[0] ? h * 0.5 : 0), r.y + h);
    g.lineTo(x0 + (x0 === gap[1] ? h * 0.5 : 0), r.y + h);
    g.closePath();
    g.fill();
    // Hautzellen in zwei Reihen
    g.save();
    g.clip();
    const cw = h * 0.78;
    for (let row = 0; row < 2; row++)
      for (let x = r.x - (row * cw) / 2; x < x1; x += cw) {
        roundRect(g, x + 1.5, r.y + row * h * 0.5 + 2, cw - 3, h * 0.5 - 3, h * 0.2);
        g.strokeStyle = withAlpha(c, 0.7);
        g.lineWidth = 1.2;
        g.stroke();
      }
    g.restore();
  }
}

interface Actor {
  id: CellId;
  x: number;
  y: number;
  r: number;
  alpha?: number;
  label?: boolean;
  o?: CellOptions;
}

export function drawFlowPicture(v: PanelView, r: Rect, s: FlowState, o: { labels: boolean; hit: boolean }): void {
  const g = v.g;
  const pos = s.pos;
  const step = Math.min(7, Math.floor(pos));
  const k = pos - step;
  const t = v.still ? 0 : v.time;
  const skinH = Math.max(22, r.h * 0.11);
  const area: Rect = { x: r.x, y: r.y + skinH, w: r.w, h: r.h - skinH - 20 };
  const u = Math.min(area.w * 0.072, area.h * 0.085);
  const at = (p: P): [number, number] => [area.x + p[0] * area.w, area.y + p[1] * area.h];
  const bob = (i: number): [number, number] => [Math.sin(t * 1.1 + i * 2.1) * u * 0.12, Math.cos(t * 0.9 + i * 1.3) * u * 0.12];
  skin(v, r, skinH);
  if (o.labels) {
    label(v, v.tr('skin'), r.x + r.w - 12, r.y + skinH / 2, { size: 12.5, weight: 650, align: 'right', halo: true });
    label(v, v.tr('wound'), r.x + r.w * 0.21, r.y + skinH + 10, { size: 12.5, weight: 650, align: 'center', color: v.th.muted });
  }

  const actors: Actor[] = [];
  const add = (id: CellId, p: P, rad: number, extra: Partial<Actor> = {}, i = actors.length) => {
    const [x, y] = at(p);
    const [dx, dy] = bob(i);
    actors.push({ id, x: x + dx, y: y + dy, r: rad, ...extra });
  };

  // Körperzellen: zwei gesunde, eine befallene
  add('koerper', [0.08, 0.93], u * 0.95, { label: false }, 11);
  add('koerper', [0.4, 0.93], u * 0.9, { label: false }, 12);
  const burst = step < 6 ? 0 : step === 6 ? ease(k, 0.4, 1) : 1;
  if (burst < 0.999) add('koerper', [0.2, 0.67], u * 1.3, { o: { infected: pos > 0.6 ? AG : undefined, burst, phase: 3 }, label: pos > 0.6 && burst < 0.4 && !(step === 6 && k > 0.15) }, 13);

  // weitere Körperzellen, solange rechts noch Platz ist
  const room = step < 3 ? 1 : step === 3 ? 1 - ease(k, 0, 0.5) : 0;
  if (room > 0)
    for (const [px, py, size] of [
      [0.62, 0.9, 0.95],
      [0.87, 0.8, 1.05],
      [0.9, 0.34, 0.9],
      [0.72, 0.58, 1],
    ] as const)
      add('koerper', [px, py], u * size, { alpha: room, label: false, o: { phase: px * 9 } });

  // Fresszelle: kommt, frisst, räumt Klumpen ab
  const clump: P = [0.17, 0.43];
  let fp: [number, number] = step === 1 ? mix([0.5, 0.2], [0.32, 0.24], ease(k, 0, 0.6)) : [0.32, 0.24];
  if (step === 5) fp = mix([0.32, 0.24], [0.25, 0.36], ease(k, 0.55, 0.9));
  if (step > 5) fp = step === 6 ? mix([0.25, 0.36], [0.33, 0.22], ease(k, 0, 0.6)) : [0.33, 0.22];
  if (step >= 1) add('fress', fp, u * 1.55, { alpha: step === 1 ? ease(k, 0, 0.25) : 1, o: { shows: pos >= 2.4 ? AG : undefined, phase: 1 } }, 1);

  if (step >= 3) {
    const home: P = [0.54, 0.23];
    let hp: [number, number] = step === 3 ? mix([0.75, 0.1], home, ease(k, 0, 0.6)) : [home[0], home[1]];
    if (step === 4) hp = mix(home, [0.6, 0.34], ease(k, 0, 0.35));
    if (step > 4) hp = [0.55, 0.18];
    add('helfer', hp, u, { alpha: step === 3 ? ease(k, 0, 0.2) : 1 }, 2);
  }

  if (step >= 4) {
    const split = step === 4 ? ease(k, 0.3, 0.85) : 1;
    if (step === 4) {
      const c: P = [0.79, 0.34];
      if (split < 0.05) add('bzelle', c, u, { o: { receptor: AG } }, 3);
      else {
        add('bzelle', mix(c, [0.79, 0.17], split), u * 0.92, { o: { receptor: AG }, label: false }, 3);
        add('bzelle', mix(c, [0.83, 0.43], split), u * 0.92, { o: { receptor: AG } }, 4);
        if (split > 0.6) add('bzelle', mix(c, [0.67, 0.5], ease(split, 0.6, 1)), u * 0.85, { o: { receptor: AG }, label: false }, 5);
      }
    }
    // T-Killerzelle
    let kp: [number, number] = step === 4 ? mix([0.62, 1.02], [0.54, 0.76], ease(k, 0.2, 0.8)) : [0.54, 0.76];
    if (step === 6) kp = mix([0.54, 0.76], [0.35, 0.7], ease(k, 0, 0.45));
    if (step === 7) kp = [0.52, 0.72];
    add('killer', kp, u, { alpha: step === 4 ? ease(k, 0.2, 0.5) : 1 }, 6);
  }

  if (step >= 5) {
    const born = step === 5 ? ease(k, 0, 0.25) : 1;
    const fade = step === 7 ? 1 - ease(k, 0.2, 0.9) * 0.75 : 1;
    add('plasma', [0.8, 0.24], u * 1.05, { alpha: born * fade }, 7);
    add('plasma', [0.77, 0.52], u * 1.05, { alpha: born * fade, label: false }, 8);
  }
  if (step >= 7) {
    const born = ease(k, 0, 0.4);
    add('memory', [0.8, 0.8], u * 0.95, { alpha: born, o: { receptor: AG } }, 9);
    add('memory', [0.66, 0.65], u * 0.8, { alpha: born, o: { receptor: AG }, label: false }, 10);
  }

  // Antikörper wandern von den Plasmazellen zu den Erregern
  const virusHome: readonly P[] = [
    [0.1, 0.36],
    [0.24, 0.47],
    [0.12, 0.54],
    [0.34, 0.49],
    [0.45, 0.4],
    [0.08, 0.2],
  ];
  const eaten = step === 1 ? ease(k, 0.55, 0.95) : step > 1 ? 1 : 0;
  const viruses: [number, number, number][] = [];
  virusHome.forEach((home, i) => {
    let p: [number, number] = [home[0], home[1]];
    let alpha = 1;
    if (step === 0) {
      const enter = ease(k, i * 0.07, 0.55 + i * 0.07);
      p = mix([0.21 + (i - 2.5) * 0.012, -0.08], home, enter);
      alpha = ease(k, i * 0.07, 0.1 + i * 0.07);
      if (i === 2) {
        const inCell = ease(k, 0.65, 0.95);
        p = mix(p, [0.2, 0.68], inCell);
        alpha = 1 - ease(k, 0.82, 0.95);
      }
    } else if (i === 2) alpha = 0;
    // zwei werden gefressen
    if (i === 4 && step >= 1) {
      p = mix(home, fp, eaten);
      alpha = 1 - ease(eaten, 0.7, 1);
    }
    if (i === 5 && step >= 1) {
      p = mix(home, fp, eaten);
      alpha = 1 - ease(eaten, 0.7, 1);
    }
    if (step === 5 && i < 4 && i !== 2) {
      p = mix(home, [clump[0] + (i === 0 ? -0.06 : i === 1 ? 0.05 : 0.1), clump[1] + (i === 3 ? 0.06 : 0)], ease(k, 0.25, 0.6));
      const taken = ease(k, 0.7, 0.98);
      p = mix(p, [0.25, 0.36], taken);
      alpha = 1 - ease(taken, 0.6, 1) * 0.9;
    }
    if (step >= 6) alpha = step === 6 && i !== 2 && i < 4 ? 0.1 * (1 - ease(k, 0, 0.5)) : 0;
    if (alpha > 0.02) viruses.push([...at(p), alpha] as [number, number, number]);
  });

  for (const a of actors) {
    if (a.id === 'koerper') drawCell(v, a.id, a.x, a.y, a.r, { ...a.o, alpha: a.alpha });
  }
  viruses.forEach(([x, y, alpha], i) => {
    const [dx, dy] = bob(i + 20);
    drawVirus(v, x + dx, y + dy, u * 0.34, AG, { rot: i + t * 0.25, alpha });
  });
  for (const a of actors) if (a.id !== 'koerper') drawCell(v, a.id, a.x, a.y, a.r, { ...a.o, alpha: a.alpha });

  // Botenstoffe von der Helferzelle
  if ((step === 3 && k > 0.55) || step === 4) {
    const h = actors.find((a) => a.id === 'helfer')!;
    const to = step === 3 ? [actors.find((a) => a.id === 'fress')!] : actors.filter((a) => a.id === 'bzelle' || a.id === 'killer').slice(0, 2);
    for (const b of to)
      for (let j = 0; j < 4; j++) {
        const q = v.still ? (j + 0.7) / 4.6 : (t * 0.45 + j / 4) % 1;
        const d = Math.hypot(b.x - h.x, b.y - h.y) || 1;
        const from = h.r / d;
        const end = 1 - b.r / d;
        const w = from + (end - from) * q;
        g.beginPath();
        g.arc(h.x + (b.x - h.x) * w, h.y + (b.y - h.y) * w, Math.max(2.5, u * 0.1), 0, Math.PI * 2);
        g.fillStyle = cellColor(v, 'helfer');
        g.fill();
      }
  }

  // Antikörper
  const plasma = actors.filter((a) => a.id === 'plasma');
  const targets = viruses.length ? viruses : [];
  let abPos: [number, number] | null = null;
  if (step >= 5) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const src = plasma[i % plasma.length]!;
      const goal = targets.length ? targets[i % targets.length]! : null;
      let q = step === 5 ? ease(k, 0.08 + (i % 7) * 0.04, 0.45 + (i % 7) * 0.04) : 1;
      if (step > 5 && i > 8) continue;
      const end: [number, number] = goal && step === 5 ? [goal[0] + Math.cos(i * 2.3) * u * 0.55, goal[1] + Math.sin(i * 2.3) * u * 0.55] : at([0.36 + ((i * 0.137) % 0.55), 0.3 + ((i * 0.29) % 0.55)]);
      if (step > 5) q = 1;
      const start: [number, number] = [src.x - src.r, src.y];
      const p = mix(start, end, q);
      const [dx, dy] = bob(i + 40);
      const alpha = step === 5 ? ease(k, 0.05, 0.2) * (goal ? Math.min(1, goal[2] + 0.1) : 1) : 0.8;
      drawAntibody(v, p[0] + dx * (1 - (goal ? q : 0)), p[1] + dy * (1 - (goal ? q : 0)), u * 0.8, i * 1.7 + (1 - q) * 3, AG, { alpha });
      if (i === 2) abPos = [p[0], p[1]];
    }
  }

  if (o.labels) {
    const seen = new Set<CellId>();
    const name = (id: CellId, x: number, y: number) => {
      const text = v.tr(`n_${id}`);
      const size = 12.5;
      const cx = Math.max(r.x + 56, Math.min(r.x + r.w - 56, x));
      label(v, text, cx, Math.min(r.y + r.h - 26, y), { size: fit(v, text, size, r.w * 0.34, 650), weight: 650, align: 'center', halo: true });
    };
    for (const a of actors)
      if (a.label !== false && !seen.has(a.id) && (a.alpha ?? 1) > 0.5) {
        seen.add(a.id);
        name(a.id, a.x, a.y + a.r * (a.id === 'bzelle' || a.id === 'memory' ? 1.55 : 1.25) + 9);
      }
    if (step === 0 && viruses.length && k > 0.4) name('virus', viruses[0]![0] + u, viruses[0]![1] - u);
    if (abPos && step === 5 && k > 0.4) {
      const [x, y] = at([0.14, 0.51]);
      name('antikoerper', x, y);
    }
  }
  if (s.selected) {
    const list: { x: number; y: number; r: number }[] =
      s.selected === 'virus' ? viruses.slice(0, 1).map(([x, y]) => ({ x, y, r: u * 0.5 })) : s.selected === 'antikoerper' ? (abPos ? [{ x: abPos[0], y: abPos[1], r: u * 0.5 }] : []) : actors.filter((a) => a.id === s.selected && a.label !== false).slice(0, 1);
    for (const a of list) {
      g.beginPath();
      g.arc(a.x, a.y, a.r * 1.42, 0, Math.PI * 2);
      g.strokeStyle = withAlpha(v.th.text, 0.65);
      g.lineWidth = 1.8;
      g.setLineDash([5, 5]);
      g.stroke();
      g.setLineDash([]);
    }
  }
  if (o.hit) {
    const done = new Set<CellId>();
    const hit = (id: CellId, x: number, y: number, rad: number) => {
      const first = !done.has(id);
      done.add(id);
      v.hit(`c_${id}`, { x: x - rad, y: y - rad, w: 2 * rad, h: 2 * rad }, first ? v.tr(`n_${id}`) : undefined);
    };
    if (abPos) hit('antikoerper', abPos[0], abPos[1], u * 0.6);
    for (const [x, y] of viruses) hit('virus', x, y, u * 0.55);
    for (const a of [...actors].reverse()) if ((a.alpha ?? 1) > 0.5 && !(a.id === 'koerper' && a.o === undefined)) hit(a.id, a.x, a.y, a.r);
    v.hit('c_haut', { x: r.x + r.w * 0.35, y: r.y, w: r.w * 0.65, h: skinH }, v.tr('n_haut'));
  }
}

function portrait(v: PanelView, id: CellId, x: number, y: number, r: number): void {
  if (id === 'virus') drawVirus(v, x, y, r * 0.62, AG, {});
  else if (id === 'antikoerper') drawAntibody(v, x, y - r * 0.05, r * 2.1, 0, AG);
  else if (id === 'haut') {
    const c = cellColor(v, 'haut');
    for (let j = 0; j < 6; j++) {
      roundRect(v.g, x - r + (j % 3) * r * 0.68, y - r * 0.55 + Math.floor(j / 3) * r * 0.6, r * 0.62, r * 0.54, r * 0.16);
      v.g.fillStyle = withAlpha(c, j < 3 ? 0.65 : 0.4);
      v.g.fill();
    }
  } else {
    const small = id === 'bzelle' || id === 'memory' ? 0.68 : id === 'plasma' || id === 'koerper' || id === 'helfer' || id === 'killer' ? 0.8 : 0.92;
    drawCell(v, id, x, y, r * small, { receptor: AG, shows: id === 'fress' ? AG : undefined, infected: id === 'koerper' ? AG : undefined });
  }
}

/** Fresszelle im Stil einer Elektronenmikroskop-Aufnahme; ohne Foto oder Platz entfällt sie */
function comparePhoto(v: PanelView, r: Rect): void {
  const img = v.image('macrophage');
  // Bild links, Erklärung rechts daneben
  const h = img && img.width > 0 ? Math.min(r.h, ((r.w - 100) * img.height) / img.width, 156) : 0;
  if (!img || h < 60) return;
  const g = v.g;
  const w = (h * img.width) / img.height;
  const y = r.y + (r.h - h) / 2;
  g.save();
  roundRect(g, r.x, y, w, h, 10);
  g.clip();
  g.drawImage(img, r.x, y, w, h);
  if (v.th.dark) {
    g.fillStyle = withAlpha(v.th.bg, 0.22);
    g.fillRect(r.x, y, w, h);
  }
  g.restore();
  const text = v.lang === 'de' ? 'Fresszelle fängt Bakterien, dargestellt wie im Elektronenmikroskop (nachgestellt).' : 'A phagocyte catching bacteria, shown as under an electron microscope (illustration).';
  paragraph(v, text, r.x + w + 10, y + 2, r.w - w - 10, { size: 12, color: v.th.muted, maxH: Math.max(h, 60), lineHeight: 15 });
}

/** Unterarm mit Pflaster zum ersten Schritt; ohne Foto oder Platz entfällt er */
function plasterPhoto(v: PanelView, r: Rect): void {
  const img = v.image('plaster');
  const h = img && img.width > 0 ? Math.min(r.h, (r.w * 0.55 * 276) / 471, 110) : 0;
  if (!img || h < 50) return;
  // Ausschnitt mit dem Arm aus dem Foto 512 × 384
  const u = img.width / 512;
  const w = (h * 471) / 276;
  v.g.drawImage(img, 21 * u, 54 * u, 471 * u, 276 * u, r.x, r.y + (r.h - h) / 2, w, h);
  const text = v.lang === 'de' ? 'Kleine Wunde, mit einem Pflaster abgedeckt.' : 'A small wound covered with a plaster.';
  paragraph(v, text, r.x + w + 10, r.y + (r.h - h) / 2 + h * 0.2, r.w - w - 10, { size: 12, color: v.th.muted, maxH: h * 0.8, lineHeight: 15 });
}

export function drawFlow(v: PanelView, r: Rect, s: FlowState): void {
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const w0 = Math.round((full - gap) * 0.6);
  const h0 = Math.round((H - gap) * 0.5);
  const pic: Rect = narrow ? { x: pad, y: pad, w: full, h: h0 } : { x: pad, y: pad, w: w0, h: H };
  const info: Rect = narrow ? { x: pad, y: pad + h0 + gap, w: full, h: H - h0 - gap } : { x: pad + w0 + gap, y: pad, w: full - w0 - gap, h: H };
  const g = v.g;
  const step = Math.min(7, Math.floor(s.pos));
  const selected: CellId = s.selected && SINCE[s.selected] <= step ? s.selected : ACTOR[step]!;
  fluidCard(v, pic, () => {
    drawFlowPicture(v, pic, { pos: s.pos, selected: v.hide || !s.selected ? null : selected }, { labels: !v.hide, hit: !v.hide });
    label(v, v.tr('modelNote'), pic.x + 10, pic.y + pic.h - 11, { size: fit(v, v.tr('modelNote'), 11.5, pic.w - 20), color: v.th.muted, halo: true });
  });
  const c = v.hide ? v.th.series[4]! : stepColor(v, step);
  card(v, info, c);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let y = cardTitle(v, info, v.hide ? v.tr('stepAsk') : stepTitle(v, step), c);
    const bw = (w - 7 * 4) / 8;
    STEPS.forEach((id, i) => {
      const b: Rect = { x: x + i * (bw + 4), y, w: bw, h: 30 };
      const on = i === step;
      roundRect(g, b.x, b.y, b.w, b.h, 9);
      g.fillStyle = withAlpha(v.hide ? v.th.text : stepColor(v, i), on && !v.hide ? 0.34 : 0.1);
      g.fill();
      if (on && !v.hide) {
        g.fillStyle = stepColor(v, i);
        g.fillRect(b.x + 4, b.y + b.h - 4, (b.w - 8) * Math.min(1, s.pos - i), 3);
      }
      label(v, String(i), b.x + b.w / 2, b.y + 14, { size: 14, weight: 700, align: 'center' });
      v.hit(`s_${i}`, b, v.tr('goStep', { n: i, t: v.tr(`st_${id}`) }));
    });
    y += 38;
    const bottom = info.y + info.h - 8;
    if (v.hide) {
      paragraph(v, v.tr('flowAsk'), x, y, w, { size: 14, maxH: bottom - y });
      return;
    }
    const levels: readonly Defence[] = ['barriere', 'angeboren', 'erworben'];
    const lw = [0.4, 0.3, 0.3];
    let lx = x;
    levels.forEach((id, i) => {
      const bw3 = (w - 8) * lw[i]!;
      const on = DEFENCE[step] === id;
      roundRect(g, lx, y, bw3, 22, 7);
      g.fillStyle = on ? withAlpha(c, 0.28) : withAlpha(v.th.text, 0.05);
      g.fill();
      g.strokeStyle = on ? c : withAlpha(v.th.text, 0.12);
      g.lineWidth = on ? 1.6 : 1;
      g.stroke();
      const t = v.tr(`lv_${id}`);
      label(v, t, lx + bw3 / 2, y + 11.5, { size: fit(v, t, 12.5, bw3 - 6, on ? 700 : 400), weight: on ? 700 : 400, align: 'center', color: on ? undefined : v.th.muted });
      lx += bw3 + 4;
    });
    y += 31;
    const boxH = narrow ? 82 : 136;
    y += paragraph(v, v.tr(`tx_${STEPS[step]!}`), x, y, w, { size: 14, maxH: bottom - y - boxH - 8 });
    const by = Math.max(y + 8, bottom - boxH);
    // zur Fresszelle, wenn dazwischen Platz ist: Vergleichsbild
    if (selected === 'fress') comparePhoto(v, { x, y: y + 4, w, h: by - y - 10 });
    else if (step === 0) plasterPhoto(v, { x, y: y + 4, w, h: by - y - 10 });
    const box: Rect = { x, y: by, w, h: bottom - by };
    if (box.h < 60) return;
    const col = cellColor(v, selected);
    roundRect(g, box.x, box.y, box.w, box.h, 12);
    g.fillStyle = withAlpha(col, v.th.dark ? 0.13 : 0.08);
    g.fill();
    g.strokeStyle = withAlpha(col, 0.45);
    g.lineWidth = 1;
    g.stroke();
    const pr = narrow ? 22 : 32;
    portrait(v, selected, box.x + pr + 12, box.y + Math.min(box.h / 2, pr + 16), pr);
    const tx = box.x + 2 * pr + 24;
    const tw = box.x + box.w - tx - 8;
    const name = v.tr(`n_${selected}`);
    label(v, name, tx, box.y + 15, { size: fit(v, name, 14, tw, 700), weight: 700 });
    paragraph(v, v.tr(`ro_${selected}`), tx, box.y + 27, tw, { size: narrow ? 12.5 : 13, maxH: box.h - 30 });
  });
}
