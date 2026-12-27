/**
 * Ansicht „Vergleich“: Zelltypen im Diagramm Energie je Kilogramm gegen
 * Energie je Liter (Bereiche als Rechtecke, Richtwerte), Kenndaten als
 * Tabelle und eine Anwendung mit Gründen für und gegen den gewählten Typ.
 * Antippen eines Bereichs wählt den Zelltyp.
 */
import { roundRect, subText, withAlpha } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { battery, BATTERIES, SHORT_NAME, suitability, type Application, type BatteryId } from './model';
import { card, cardFill, linesCard, niceStep, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

type Img = HTMLImageElement | null | undefined;

/** Farbe je Zelltyp im Diagramm (Reihenfolge der Theme-Reihen). */
export function typeColor(t: Theme, id: BatteryId): string {
  const i = BATTERIES.findIndex((b) => b.id === id);
  return t.series[i % t.series.length]!;
}

export interface CompareOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  selected: BatteryId;
  app: Application;
  appImg: Img;
  hideVerdict: boolean;
  fmt: (v: number, d: number) => string;
  narrow: boolean;
}

export interface CompareLayout {
  hits: { id: BatteryId; box: Box }[];
}

/** Bild der Anwendung oder einfache gezeichnete Ersatzgrafik (Umriss und Name). */
function drawAppPicture(g: CanvasRenderingContext2D, t: Theme, r: Box, app: Application, img: Img, lang: Lang): void {
  if (img) {
    const s = Math.min(r.w / img.width, r.h / img.height);
    g.drawImage(img, r.x + (r.w - img.width * s) / 2, r.y + (r.h - img.height * s) / 2, img.width * s, img.height * s);
    return;
  }
  const c = mixColor(t.muted, t.bg, 0.3);
  g.save();
  g.fillStyle = withAlpha(c, 0.35);
  g.strokeStyle = c;
  g.lineWidth = 2;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const s = Math.min(r.w, r.h);
  switch (app.id) {
    case 'remote':
      roundRect(g, cx - s * 0.16, cy - s * 0.42, s * 0.32, s * 0.84, s * 0.08);
      g.fill();
      g.stroke();
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.arc(cx + ((i % 2) - 0.5) * s * 0.14, cy - s * 0.22 + Math.floor(i / 2) * s * 0.14, s * 0.035, 0, Math.PI * 2);
        g.stroke();
      }
      break;
    case 'phone':
      roundRect(g, cx - s * 0.2, cy - s * 0.42, s * 0.4, s * 0.84, s * 0.06);
      g.fill();
      g.stroke();
      break;
    case 'flashlight':
      roundRect(g, cx - s * 0.42, cy - s * 0.08, s * 0.6, s * 0.16, s * 0.04);
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(cx + s * 0.18, cy - s * 0.08);
      g.lineTo(cx + s * 0.4, cy - s * 0.16);
      g.lineTo(cx + s * 0.4, cy + s * 0.16);
      g.lineTo(cx + s * 0.18, cy + s * 0.08);
      g.closePath();
      g.fill();
      g.stroke();
      break;
    case 'hearing':
      g.beginPath();
      g.ellipse(cx, cy, s * 0.18, s * 0.3, 0.4, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      break;
    case 'starter':
      roundRect(g, cx - s * 0.4, cy - s * 0.22, s * 0.8, s * 0.48, s * 0.04);
      g.fill();
      g.stroke();
      g.fillRect(cx - s * 0.3, cy - s * 0.3, s * 0.1, s * 0.08);
      g.fillRect(cx + s * 0.2, cy - s * 0.3, s * 0.1, s * 0.08);
      break;
    case 'ecar':
      g.beginPath();
      g.moveTo(cx - s * 0.45, cy + s * 0.12);
      g.lineTo(cx - s * 0.4, cy - s * 0.04);
      g.lineTo(cx - s * 0.18, cy - s * 0.18);
      g.lineTo(cx + s * 0.2, cy - s * 0.18);
      g.lineTo(cx + s * 0.38, cy - s * 0.02);
      g.lineTo(cx + s * 0.46, cy + s * 0.12);
      g.closePath();
      g.fill();
      g.stroke();
      for (const dx of [-0.26, 0.26]) {
        g.beginPath();
        g.arc(cx + dx * s, cy + s * 0.14, s * 0.07, 0, Math.PI * 2);
        g.stroke();
      }
      break;
  }
  g.restore();
  subText(g, app.name[lang], r.x + r.w / 2, r.y + r.h - 6, { size: 11, family: t.font, weight: 600, color: t.muted });
}

/** Diagramm Wh/kg gegen Wh/L mit einem Rechteck je Zelltyp. */
function drawScatter(g: CanvasRenderingContext2D, t: Theme, r: Box, o: CompareOptions): CompareLayout['hits'] {
  card(g, t, r);
  const de = o.lang === 'de';
  const size = Math.max(10, Math.min(12.5, r.w / 34));
  subText(g, de ? 'Energiedichte (Richtwerte)' : 'Energy density (typical values)', r.x + 14, r.y + 16, { size: size + 1, family: t.font, weight: 700, color: t.text, align: 'left' });
  const left = r.x + 16 + size * 3;
  const right = r.x + r.w - 14;
  const top = r.y + 34;
  const bottom = r.y + r.h - size * 3;
  const xMax = 300;
  const yMax = 750;
  const px = (v: number) => left + (v / xMax) * (right - left);
  const py = (v: number) => bottom - (v / yMax) * (bottom - top);
  g.save();
  g.strokeStyle = t.grid;
  g.lineWidth = 1;
  const xs = niceStep(xMax, 5);
  const ys = niceStep(yMax, 5);
  for (let v = 0; v <= xMax; v += xs) {
    g.beginPath();
    g.moveTo(px(v), top);
    g.lineTo(px(v), bottom);
    g.stroke();
    subText(g, o.fmt(v, 0), px(v), bottom + size, { size: size * 0.9, family: t.font, color: t.muted });
  }
  for (let v = 0; v <= yMax; v += ys) {
    g.beginPath();
    g.moveTo(left, py(v));
    g.lineTo(right, py(v));
    g.stroke();
    subText(g, o.fmt(v, 0), left - 5, py(v), { size: size * 0.9, family: t.font, color: t.muted, align: 'right' });
  }
  g.strokeStyle = t.axis;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(left, top);
  g.lineTo(left, bottom);
  g.lineTo(right, bottom);
  g.stroke();
  g.restore();
  subText(g, de ? 'Energie je Masse in Wh/kg' : 'energy per mass in Wh/kg', right, bottom + size * 2.2, { size: size * 0.95, family: t.font, weight: 600, color: t.muted, align: 'right' });
  subText(g, de ? 'Wh/L' : 'Wh/L', left + 4, top + 2, { size: size * 0.95, family: t.font, weight: 600, color: t.muted, align: 'left', halo: cardFill(t), haloWidth: 3 });
  const hits: CompareLayout['hits'] = [];
  const boxOf = (b: (typeof BATTERIES)[number]): Box => ({ x: px(b.whPerKg[0]), y: py(b.whPerL[1]), w: px(b.whPerKg[1]) - px(b.whPerKg[0]), h: py(b.whPerL[0]) - py(b.whPerL[1]) });
  // Erst alle Bereiche (der gewählte zuletzt, also oben), dann alle Namen darüber
  const order = [...BATTERIES].sort((a, b) => Number(a.id === o.selected) - Number(b.id === o.selected));
  for (const b of order) {
    const c = typeColor(t, b.id);
    const sel = b.id === o.selected;
    const box = boxOf(b);
    g.save();
    g.fillStyle = withAlpha(c, sel ? 0.45 : 0.2);
    g.strokeStyle = c;
    g.lineWidth = sel ? 3 : 1.5;
    roundRect(g, box.x, box.y, box.w, box.h, 6);
    g.fill();
    g.stroke();
    g.restore();
  }
  // Namen: freie Lage nahe am eigenen Bereich suchen; nie auf einem fremden Bereich oder einem anderen Namen,
  // bei größerem Abstand mit kurzer Führungslinie
  g.save();
  g.font = `600 ${size * 0.95}px ${t.font}`;
  const unit: Box = { x: left, y: top - 6, w: g.measureText('Wh/L').width + 10, h: size + 8 };
  g.restore();
  const placed: Box[] = [unit];
  const area = (a: Box, q: Box) => Math.max(0, Math.min(a.x + a.w, q.x + q.w) - Math.max(a.x, q.x)) * Math.max(0, Math.min(a.y + a.h, q.y + q.h) - Math.max(a.y, q.y));
  const grow = (q: Box, d: number): Box => ({ x: q.x - d, y: q.y - d, w: q.w + 2 * d, h: q.h + 2 * d });
  /** Kürzeste Verbindung zwischen zwei Rechtecken (Länge 0, wenn sie sich überdecken) */
  const link = (a: Box, q: Box) => {
    const ends = (a0: number, a1: number, q0: number, q1: number): [number, number] => {
      if (a1 < q0) return [a1, q0];
      if (q1 < a0) return [a0, q1];
      const m = (Math.max(a0, q0) + Math.min(a1, q1)) / 2;
      return [m, m];
    };
    const [x0, x1] = ends(a.x, a.x + a.w, q.x, q.x + q.w);
    const [y0, y1] = ends(a.y, a.y + a.h, q.y, q.y + q.h);
    return { x0, y0, x1, y1, len: Math.hypot(x1 - x0, y1 - y0) };
  };
  // Der gewählte Name zuerst, danach die kleinen Bereiche (sie haben die wenigsten freien Lagen in der Nähe)
  const size2 = (id: BatteryId) => {
    const own = boxOf(battery(id));
    return own.w * own.h;
  };
  const queue = [...BATTERIES].sort((a, b) => Number(b.id === o.selected) - Number(a.id === o.selected) || size2(a.id) - size2(b.id));
  for (const b of queue) {
    const c = typeColor(t, b.id);
    const sel = b.id === o.selected;
    const box = boxOf(b);
    const name = SHORT_NAME[b.id][o.lang];
    const fs = Math.max(11, size * (sel ? 1 : 0.92));
    g.save();
    g.font = `${sel ? 800 : 600} ${fs}px ${t.font}`;
    const w = g.measureText(name).width;
    g.restore();
    const h = fs * 1.2;
    const others = BATTERIES.filter((q) => q.id !== b.id).map(boxOf);
    let at: Box = { x: box.x, y: box.y - 4 - h, w, h };
    let best = Infinity;
    const x1 = Math.min(right + 2 - w, box.x + box.w + 60);
    const y1 = Math.min(bottom - 2 - h, box.y + box.h + 60);
    for (let y = Math.max(top - 4, box.y - 60 - h); y <= y1; y += 2) {
      for (let x = Math.max(left + 3, box.x - 60 - w); x <= x1; x += 3) {
        const q: Box = { x, y, w, h };
        const own = area(q, box);
        const inside = own >= w * h - 0.5 && area(q, grow(box, -3)) >= w * h - 0.5;
        const l = link(q, box);
        // neben dem Bereich (Abstand etwa 4 px) oder ganz darin; quer über den eigenen Rand ungern
        let v = inside ? 6 : own > 0 ? 40 : Math.abs(l.len - 4) * 2;
        v += Math.abs(x + w / 2 - (box.x + box.w / 2)) * 0.08 + (y > box.y ? 1 : 0);
        for (const p of placed) if (area(grow(q, 2), p) > 0) v += 2000 + area(q, p);
        for (const p of others) if (area(grow(q, 3), p) > 0) v += 500 + area(q, p);
        if (v >= best) continue;
        if (l.len > 8) {
          // Führungslinie soll weder andere Namen noch fremde Bereiche kreuzen
          for (let i = 1; i < 8; i++) {
            const dot: Box = { x: l.x0 + ((l.x1 - l.x0) * i) / 8 - 1, y: l.y0 + ((l.y1 - l.y0) * i) / 8 - 1, w: 2, h: 2 };
            if (placed.some((p) => area(dot, p) > 0)) v += 100;
            if (others.some((p) => area(dot, p) > 0)) v += 6;
          }
        }
        if (v < best) {
          best = v;
          at = q;
        }
      }
    }
    placed.push(at);
    const l = link(at, box);
    if (l.len > 8) {
      g.save();
      g.strokeStyle = c;
      g.lineWidth = sel ? 1.6 : 1.2;
      g.beginPath();
      g.moveTo(l.x0, l.y0);
      g.lineTo(l.x1, l.y1);
      g.stroke();
      g.restore();
      // spätere Namen nicht auf die Führungslinie setzen
      for (let i = 0; i <= 8; i++) placed.push({ x: l.x0 + ((l.x1 - l.x0) * i) / 8 - 1, y: l.y0 + ((l.y1 - l.y0) * i) / 8 - 1, w: 2, h: 2 });
    }
    subText(g, name, at.x, at.y + h / 2, { size: fs, family: t.font, weight: sel ? 800 : 600, color: sel ? t.text : c, align: 'left', halo: cardFill(t), haloWidth: 3 });
  }
  for (const b of BATTERIES) hits.push({ id: b.id, box: boxOf(b) });
  return hits;
}

/** Kenndaten als Tabelle (alle Typen, gewählter hervorgehoben). */
function drawTable(g: CanvasRenderingContext2D, t: Theme, r: Box, o: CompareOptions): void {
  card(g, t, r);
  const de = o.lang === 'de';
  const cols = [de ? 'Typ' : 'Type', 'U', de ? 'Zyklen' : 'Cycles', de ? 'Verlust/Mon.' : 'Loss/month', 'Wh/kg'];
  const rows = BATTERIES.map((b) => [
    SHORT_NAME[b.id][o.lang],
    `${o.fmt(b.nominal, 1)} V`,
    b.cycles === null ? '–' : `≈ ${b.cycles}`,
    `${o.fmt(b.selfDischarge, b.selfDischarge < 1 ? 1 : 0)} %`,
    `${b.whPerKg[0]}–${b.whPerKg[1]}`,
  ]);
  const size = Math.max(9.5, Math.min(12.5, r.w / 40, r.h / 10.5));
  const rowH = (r.h - 16) / (rows.length + 1);
  // Spaltenbreiten nach dem längsten Eintrag; übriger Platz wird gleichmäßig verteilt
  g.save();
  g.font = `700 ${size}px ${t.font}`;
  const need = cols.map((c, i) => Math.max(g.measureText(c).width, ...rows.map((row) => g.measureText(row[i]!).width)) + 8);
  g.restore();
  const extra = Math.max(0, (r.w - 24 - need.reduce((a, b) => a + b, 0)) / cols.length);
  const xs: number[] = [];
  let acc = r.x + 12;
  for (const w of need) {
    xs.push(acc);
    acc += w + extra;
  }
  cols.forEach((c, i) => subText(g, c, xs[i]!, r.y + 8 + rowH / 2, { size, family: t.font, weight: 700, color: t.muted, align: 'left' }));
  rows.forEach((row, j) => {
    const y = r.y + 8 + (j + 1.5) * rowH;
    const sel = BATTERIES[j]!.id === o.selected;
    if (sel) {
      g.save();
      g.fillStyle = withAlpha(typeColor(t, o.selected), 0.18);
      roundRect(g, r.x + 6, y - rowH / 2, r.w - 12, rowH, 5);
      g.fill();
      g.restore();
    }
    row.forEach((cell, i) => subText(g, cell, xs[i]!, y, { size, family: t.font, weight: sel ? 700 : 500, color: t.text, align: 'left' }));
  });
}

/** Ganze Ansicht. */
export function drawCompareView(g: CanvasRenderingContext2D, o: CompareOptions): CompareLayout {
  const t = o.theme;
  const de = o.lang === 'de';
  const { box } = o;
  const rc = roleColors(t);
  const leftW = o.narrow ? box.w : box.w * 0.55;
  const plotH = o.narrow ? box.h * 0.36 : box.h * 0.6;
  const plot: Box = { x: box.x, y: box.y, w: leftW, h: plotH };
  const table: Box = o.narrow ? { x: box.x, y: box.y + plotH + 8, w: box.w, h: box.h * 0.22 } : { x: box.x, y: box.y + plotH + 10, w: leftW, h: box.h - plotH - 10 };
  const right: Box = o.narrow ? { x: box.x, y: table.y + table.h + 8, w: box.w, h: box.y + box.h - (table.y + table.h + 8) } : { x: box.x + leftW + 10, y: box.y, w: box.w - leftW - 10, h: box.h };
  const hits = drawScatter(g, t, plot, o);
  drawTable(g, t, table, o);
  // Anwendung
  const s = suitability(o.selected, o.app);
  const picH = o.narrow ? 0 : Math.min(right.h * 0.32, 180);
  if (picH > 0) {
    card(g, t, { x: right.x, y: right.y, w: right.w, h: picH });
    drawAppPicture(g, t, { x: right.x + 10, y: right.y + 10, w: right.w - 20, h: picH - 20 }, o.app, o.appImg, o.lang);
  }
  const b = battery(o.selected);
  const kg = s.mass;
  const massTxt = kg >= 1 ? `${o.fmt(kg, kg >= 100 ? 0 : 1)} kg` : `${o.fmt(kg * 1000, 0)} g`;
  const energy = o.app.energy >= 1000 ? `${o.fmt(o.app.energy / 1000, 0)} kWh` : `${o.fmt(o.app.energy, o.app.energy < 10 ? 1 : 0)} Wh`;
  const lines: CardLine[] = [
    {
      label: de ? 'Bedarf (Richtwert)' : 'Requirement (typical)',
      text: `${energy}${o.app.highPower ? (de ? ' · hoher Strom' : ' · high current') : ''}${o.app.rechargeable ? (de ? ' · oft geladen' : ' · charged often') : ''}${o.app.longStorage ? (de ? ' · lange gelagert' : ' · stored for long') : ''}`,
    },
    { label: de ? `${SHORT_NAME[o.selected].de}: Masse für diese Energie` : `${SHORT_NAME[o.selected].en}: mass for this energy`, text: `≈ ${massTxt} (${b.cell[o.lang]})` },
  ];
  for (const p of s.pros) lines.push({ text: `+ ${p[o.lang]}`, color: rc.ok });
  for (const c of s.cons) lines.push({ text: `− ${c[o.lang]}`, color: rc.warn });
  lines.push({
    label: de ? 'Urteil' : 'Verdict',
    text: s.good ? (de ? 'geeignet – übliche Wahl' : 'suitable – the usual choice') : de ? 'eher nicht die übliche Wahl' : 'not the usual choice',
    bold: true,
    color: s.good ? rc.ok : rc.warn,
    hidden: o.hideVerdict,
  });
  lines.push({ text: o.app.why[o.lang], color: t.muted, hidden: o.hideVerdict });
  linesCard(g, t, { x: right.x, y: right.y + picH + (picH ? 10 : 0), w: right.w, h: right.h - picH - (picH ? 10 : 0) }, o.app.name[o.lang], lines, typeColor(t, o.selected));
  return { hits };
}
