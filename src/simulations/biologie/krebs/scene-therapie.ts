/** Ansicht „Therapien“: wo jede Behandlung ansetzt. Keine Behandlungsempfehlung. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, chipRow, cover, fit, frame, L, label, loc, paragraph, split, T, type PanelView } from '../../../sim-core/bio';
import { arrow, blob, cell, odd, tag, tissue, zigzag } from './draw';
import { THERAPIES, type Therapy } from './model';
import { INFO, THERAPY } from './names';

function surgery(v: PanelView, r: Rect): void {
  const geo = tissue(v, r, 3, 2, false);
  const g = v.g;
  const m = geo.cw * 0.6;
  const x = geo.left - m;
  const y = Math.max(r.y + 24, geo.top - m);
  const w = geo.right - geo.left + 2 * m;
  const h = geo.bottom + m - y;
  g.save();
  roundRect(g, x, y, w, Math.min(h, geo.vy - geo.vr - 4 - y), Math.min(w, h) * 0.35);
  g.setLineDash([9, 7]);
  g.lineWidth = 3.5;
  g.strokeStyle = v.th.text;
  g.stroke();
  g.restore();
  tag(v, r, T(v, 'Schnitt mit gesundem Rand', 'cut with a healthy margin'), geo.cx, Math.max(r.y + 14, y - 16), 'center');
  tag(v, r, T(v, 'Tumor', 'tumour'), geo.cx, geo.base - geo.ch * 0.5, 'center', odd(v));
}

/** Gezeichnetes Bestrahlungsgerät mit Liege */
function machine(v: PanelView, r: Rect): void {
  const g = v.g;
  const s = Math.min(r.w / 1.5, r.h);
  const cx = r.x + r.w / 2 - s * 0.25;
  const cy = r.y + r.h * 0.46;
  const body = mixColor(v.th.text, v.th.dark ? '#c7cedb' : '#ffffff', v.th.dark ? 0.75 : 0.82);
  g.save();
  g.lineCap = 'round';
  g.strokeStyle = body;
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 10;
  g.lineWidth = s * 0.17;
  g.beginPath();
  g.arc(cx, cy, s * 0.36, Math.PI * 0.55, Math.PI * 1.65);
  g.stroke();
  roundRect(g, cx, cy - s * 0.46, s * 0.3, s * 0.2, s * 0.05);
  g.fillStyle = body;
  g.fill();
  roundRect(g, cx - s * 0.05, cy + s * 0.14, s * 0.8, s * 0.08, 6);
  g.fill();
  roundRect(g, cx + s * 0.35, cy + s * 0.22, s * 0.18, s * 0.24, 6);
  g.fill();
  g.restore();
}

function radiation(v: PanelView, r: Rect): void {
  const photoH = r.h * 0.52;
  const pw = Math.min(r.w, photoH * 1.55);
  const p = { x: r.x + (r.w - pw) / 2, y: r.y, w: pw, h: photoH };
  if (!cover(v, 'bestrahlungsgeraet', p)) {
    roundRect(v.g, p.x, p.y, p.w, p.h, 10);
    v.g.fillStyle = withAlpha(v.th.series[0]!, 0.08);
    v.g.fill();
    machine(v, p);
  }
  const y = r.y + photoH + 10;
  const h = r.y + r.h - y;
  const rad = Math.min(r.w * 0.17, (h - 36) * 0.44);
  const cy = y + (h - 34) * 0.54;
  const items: [number, boolean, string, string][] = [
    [r.x + r.w * 0.27, true, T(v, 'Tumorzelle', 'tumour cell'), T(v, 'schwere Schäden', 'severe damage')],
    [r.x + r.w * 0.73, false, T(v, 'gesunde Zelle', 'healthy cell'), T(v, 'repariert meist', 'usually repairs')],
  ];
  for (const [cx, bad, text, more] of items) {
    cell(v, cx, cy, rad, rad * 0.88, bad);
    for (const [dx, dy] of bad ? [[-0.15, 0.05], [0.2, 0.25]] : [[0.05, 0.12]]) zigzag(v, cx + dx! * rad, cy + dy! * rad, rad * 0.2, v.th.series[3]!);
    arrow(v, cx - rad * 0.9, y + 2, cx - rad * 0.3, cy - rad * 0.45, v.th.series[3]!, 3);
    label(v, text, cx, r.y + r.h - 24, { size: fit(v, text, 12.5, r.w * 0.45), weight: 700, align: 'center' });
    label(v, more, cx, r.y + r.h - 8, { size: fit(v, more, 12.5, r.w * 0.45), align: 'center' });
  }
}

function chemo(v: PanelView, r: Rect): void {
  const panels = [L('Tumor', 'tumour'), L('Haarwurzel', 'hair root'), L('Darmschleimhaut', 'gut lining'), L('Knochenmark', 'bone marrow')];
  const w = (r.w - 8) / 2;
  const h = (r.h - 8) / 2;
  const g = v.g;
  panels.forEach((name, i) => {
    const q = { x: r.x + (i % 2) * (w + 8), y: r.y + Math.floor(i / 2) * (h + 8), w, h };
    roundRect(g, q.x, q.y, q.w, q.h, 10);
    g.fillStyle = withAlpha(i === 0 ? odd(v) : v.th.series[0]!, 0.1);
    g.fill();
    g.save();
    g.clip();
    const cx = q.x + q.w / 2;
    const cy = q.y + (q.h - 22) / 2 + 4;
    const s = Math.min(q.w / 5.2, (q.h - 26) / 3.4);
    /** Zelle, die sich gerade teilt */
    const dividing = (x: number, y: number, k: number, bad: boolean) => {
      for (const side of [-1, 1]) cell(v, x + side * s * k * 0.55, y, s * k * 0.68, s * k * 0.7, bad, { seed: side + 4 });
    };
    if (i === 0) {
      cell(v, cx - s * 1.1, cy - s * 0.4, s * 0.8, s * 0.75, true, { seed: 2 });
      cell(v, cx + s * 1.2, cy - s * 0.6, s * 0.7, s * 0.66, true, { seed: 9 });
      cell(v, cx - s * 0.9, cy + s * 0.8, s * 0.68, s * 0.62, true, { seed: 14 });
      dividing(cx + s * 0.5, cy + s * 0.5, 1, true);
    } else if (i === 1) {
      // Haarschaft in der Wurzel
      const top = q.y + 2;
      g.strokeStyle = mixColor(v.th.series[3]!, '#000000', 0.45);
      g.lineWidth = s * 0.5;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(cx + s * 0.7, top);
      g.quadraticCurveTo(cx + s * 0.1, cy - s * 0.4, cx, cy + s * 0.35);
      g.stroke();
      blob(v, cx, cy + s * 0.65, s * 1.15, s * 0.8, mixColor(v.th.series[3]!, v.th.dark ? '#3b2f28' : '#ffffff', 0.35));
      dividing(cx - s * 0.4, cy + s * 0.6, 0.55, false);
      dividing(cx + s * 0.5, cy + s * 0.9, 0.5, false);
    } else if (i === 2) {
      // Zotten mit Zellreihe
      const base = cy + s * 1.4;
      for (let k = -1; k <= 1; k++) {
        const x = cx + k * s * 1.4;
        roundRect(g, x - s * 0.5, cy - s * (k ? 0.9 : 1.3), s, base - cy + s * (k ? 0.9 : 1.3), s * 0.5);
        g.fillStyle = mixColor(v.th.series[1]!, v.th.dark ? '#3a2226' : '#ffffff', 0.62);
        g.fill();
        for (let j = 0; j < 3; j++) {
          cell(v, x - s * 0.5, cy - s * 0.5 + j * s * 0.62, s * 0.22, s * 0.3, false, { nucleus: false });
          cell(v, x + s * 0.5, cy - s * 0.5 + j * s * 0.62, s * 0.22, s * 0.3, false, { nucleus: false });
        }
      }
      dividing(cx - s * 0.7, base - s * 0.15, 0.55, false);
      dividing(cx + s * 0.7, base - s * 0.15, 0.55, false);
    } else {
      cell(v, cx - s * 1.3, cy - s * 0.4, s * 0.7, s * 0.66, false, { color: mixColor(v.th.series[4]!, v.th.dark ? '#222' : '#ffffff', 0.4) });
      dividing(cx + s * 0.4, cy - s * 0.5, 0.85, false);
      for (const [dx, dy] of [[-0.6, 0.9], [0.5, 1], [1.4, 0.4]] as const) {
        blob(v, cx + dx * s, cy + dy * s, s * 0.46, s * 0.4, v.th.series[1]!);
        blob(v, cx + dx * s, cy + dy * s, s * 0.18, s * 0.15, mixColor(v.th.series[1]!, '#000000', 0.15), false);
      }
    }
    // Wirkstoff überall
    for (let k = 0; k < 9; k++) {
      const x = q.x + 10 + ((k * 0.381) % 1) * (q.w - 20);
      const y = q.y + 10 + ((k * 0.618) % 1) * (q.h - 40);
      blob(v, x, y, 3.5, 3.5, v.th.series[2]!, false);
    }
    g.restore();
    label(v, loc(v, name), cx, q.y + q.h - 11, { size: fit(v, loc(v, name), 13, q.w - 8, 700), weight: 700, align: 'center' });
  });
}

/** Wirkstoff in Y-Form */
function antibody(v: PanelView, x: number, y: number, s: number, color: string, up = false): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  if (up) g.rotate(Math.PI);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(0, -s);
  g.lineTo(0, 0);
  g.lineTo(-s * 0.7, s * 0.7);
  g.moveTo(0, 0);
  g.lineTo(s * 0.7, s * 0.7);
  g.strokeStyle = color;
  g.lineWidth = s * 0.36;
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 4;
  g.stroke();
  g.restore();
}

function targeted(v: PanelView, r: Rect): void {
  const g = v.g;
  const s = Math.min(r.w / 11, r.h / 10);
  const mem = r.y + r.h * 0.36;
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = mixColor(bioColors(v.th).cytoplasm, odd(v), 0.08);
  g.save();
  g.clip();
  g.fillRect(r.x, mem, r.w, r.y + r.h - mem);
  // Membran aus zwei Schichten
  for (const dy of [0, s * 0.45])
    for (let x = r.x + 4; x < r.x + r.w; x += s * 0.42) blob(v, x, mem + dy, s * 0.2, s * 0.2, bioColors(v.th).membrane, false);
  // Kern
  blob(v, r.x + r.w / 2, r.y + r.h * 1.02, r.w * 0.32, r.h * 0.24, bioColors(v.th).nucleus, true);
  g.restore();
  const receptor = (x: number, color: string) => {
    for (const side of [-1, 1]) {
      blob(v, x + side * s * 0.4, mem - s * 0.65, s * 0.35, s * 0.72, color);
      blob(v, x + side * s * 0.25, mem + s * 0.85, s * 0.2, s * 0.55, color);
    }
  };
  const bad = r.x + r.w * 0.32;
  receptor(bad, odd(v));
  receptor(r.x + r.w * 0.76, v.th.series[2]!);
  antibody(v, bad, mem - s * 2.15, s * 0.9, v.th.series[4]!);
  antibody(v, bad + s * 2.4, r.y + s * 1.3, s * 0.7, v.th.series[4]!);
  // unterbrochenes Signal zum Kern
  g.setLineDash([5, 5]);
  arrow(v, bad + s * 0.3, mem + s * 1.7, r.x + r.w * 0.45, r.y + r.h * 0.76, withAlpha(odd(v), 0.6), 3);
  g.setLineDash([]);
  const mx = (bad + r.x + r.w * 0.45) / 2;
  const my = (mem + s * 1.7 + r.y + r.h * 0.76) / 2;
  label(v, '×', mx, my, { size: s * 1.6, weight: 800, align: 'center', color: v.th.series[1], halo: true });
  tag(v, r, T(v, 'Wirkstoff', 'drug'), bad - s * 1.1, mem - s * 2.3, 'right', v.th.series[4]);
  tag(v, r, T(v, 'veränderter Empfänger', 'altered receptor'), bad - s * 0.4, mem + s * 2, 'right', odd(v));
  tag(v, r, T(v, 'normaler Empfänger', 'normal receptor'), r.x + r.w * 0.76, mem + s * 2, 'center', v.th.series[2]);
  tag(v, r, T(v, 'Zellkern', 'nucleus'), r.x + r.w / 2, r.y + r.h - 14, 'center');
}

function immune(v: PanelView, r: Rect): void {
  const rad = Math.min(r.w * 0.22, r.h * 0.3);
  const cy = r.y + r.h * 0.48;
  const tx = r.x + r.w * 0.28;
  const ix = r.x + r.w * 0.74;
  const col = v.th.series[2]!;
  cell(v, tx, cy, rad * 1.15, rad * 1.05, true, { seed: 21 });
  cell(v, ix, cy, rad * 0.9, rad * 0.9, false, { color: mixColor(col, v.th.dark ? '#1c2737' : '#ffffff', 0.35) });
  const a = tx + rad * 1.1;
  const b = ix - rad * 0.88;
  const g = v.g;
  // Bremse: zwei Andockstellen, dazwischen der Wirkstoff
  g.save();
  g.lineCap = 'round';
  g.lineWidth = Math.max(7, rad * 0.16);
  g.strokeStyle = odd(v);
  g.beginPath();
  g.moveTo(a - 4, cy - rad * 0.22);
  g.lineTo(a + (b - a) * 0.3, cy - rad * 0.22);
  g.stroke();
  g.strokeStyle = col;
  g.beginPath();
  g.moveTo(b + 4, cy - rad * 0.22);
  g.lineTo(b - (b - a) * 0.3, cy - rad * 0.22);
  g.stroke();
  g.restore();
  antibody(v, (a + b) / 2, cy - rad * 0.55, rad * 0.24, v.th.series[4]!);
  arrow(v, ix - rad * 0.75, cy + rad * 0.65, tx + rad * 0.95, cy + rad * 0.65, col, 4);
  tag(v, r, T(v, 'Tumorzelle', 'tumour cell'), tx, cy + rad * 1.35, 'center', odd(v));
  tag(v, r, T(v, 'T-Zelle', 'T cell'), ix, cy + rad * 1.35, 'center', col);
  tag(v, r, T(v, 'Wirkstoff löst die Bremse', 'drug releases the brake'), (a + b) / 2, cy - rad * 1.35, 'center', v.th.series[4]);
}

const PICTURE: Record<Therapy, (v: PanelView, r: Rect) => void> = { op: surgery, strahlen: radiation, chemo, ziel: targeted, immun: immune };

export function drawTherapie(v: PanelView, r: Rect, art: Therapy): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.4);
  const t = THERAPY[art];

  card(v, a, v.th.series[4]!);
  const top = cardTitle(v, a, loc(v, t.name), v.th.series[4]!);
  PICTURE[art](v, { x: a.x + 10, y: top + 2, w: a.w - 20, h: a.y + a.h - top - 12 });

  card(v, b, v.th.series[0]!);
  const x = b.x + 14;
  const w = b.w - 28;
  const items = THERAPIES.map((id) => ({ id: `art-${id}`, name: THERAPY[id].short, on: id === art, color: v.th.series[4]! }));
  let y = b.y + 12 + chipRow(v, x, b.y + 12, w, items, w > 270 ? 3 : 2) + 8;
  const end = b.y + b.h - 10;
  const infoH = paragraph(v, loc(v, INFO), x, 0, w, { size: 11.5, draw: false }) + 2;
  const where = v.hide ? '?' : loc(v, t.where);
  const parts: [string, string][] = [
    [T(v, 'Ansatz', 'How it works'), v.hide ? '?' : loc(v, t.how)],
    [T(v, 'Wirkt', 'Acts'), where],
    [T(v, 'Nebenwirkungen', 'Side effects'), v.hide ? '?' : loc(v, t.side)],
  ];
  // eine Schriftgröße für alle drei Absätze, die in die Höhe passt
  const room = end - y - infoH - 6;
  let size = 14;
  const gap = f.narrow ? 3 : 7;
  const head = f.narrow ? 16 : 18;
  const need = () => parts.reduce((s, [, text]) => s + head + paragraph(v, text, x, 0, w, { size, lineHeight: Math.round(size * 1.24), draw: false }) + gap, 0);
  while (size > 11 && need() > room) size -= 0.5;
  for (const [title, text] of parts) {
    label(v, title, x, y + 8, { size: 13, weight: 700, color: v.th.series[4] });
    y += head;
    y += paragraph(v, text, x, y, w, { size, lineHeight: Math.round(size * 1.24) }) + gap;
  }
  paragraph(v, loc(v, INFO), x, end - infoH + 2, w, { size: 11.5, color: v.th.muted });
}
