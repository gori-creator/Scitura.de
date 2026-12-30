/** Ansicht „Homologiekriterien“: Lage, Stetigkeit und spezifische Qualität. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, frame, label, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { boneColor, drawLimb } from './bones';
import { BONES, CRIT_IDS, HORSES, type Bone, type CritId } from './model';
import { boneLegend, chipRows } from './scene-homo';
import { dots, say, stage } from './ui';

export interface CritState {
  k: CritId;
  /** hervorgehobenes Teil beim Abspielen */
  step: number;
}

export function drawCrit(v: PanelView, r: Rect, s: CritState): void {
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const chips = chipRows(
    v,
    CRIT_IDS.map((k) => ({ id: `crit_${k}`, text: v.tr(`k_${k}`), on: k === s.k, label: v.tr('pickCrit', { s: v.tr(`kt_${k}`) }) })),
    f.pad,
    f.pad,
    W,
    v.th.series[4]!,
  );
  const top = chips + f.gap;
  const h = r.h - f.pad - top;
  let pic: Rect;
  let text: Rect;
  if (f.narrow) {
    const th = Math.min(250, Math.round(h * 0.36));
    pic = { x: f.pad, y: top, w: W, h: h - th - f.gap };
    text = { x: f.pad, y: pic.y + pic.h + f.gap, w: W, h: th };
  } else {
    const tw = Math.round(W * 0.34);
    pic = { x: f.pad, y: top, w: W - tw - f.gap, h };
    text = { x: f.pad + pic.w + f.gap, y: top, w: tw, h };
  }
  card(v, pic);
  card(v, text, v.th.series[4]);
  const x = text.x + f.inner;
  const w = text.w - 2 * f.inner;
  let y = cardTitle(v, text, v.tr(`kt_${s.k}`), v.th.series[4], v.tr(`k_${s.k}`)) + 4;
  y = say(v, v.tr(`kx_${s.k}`), x, y, w, { size: f.narrow ? 13.5 : 14.5, maxH: text.y + text.h - y - 8, gap: 10 });

  const box = { x: pic.x + 10, y: pic.y + 10, w: pic.w - 20, h: pic.h - 20 };
  if (s.k === 'lage') {
    const focus: Bone | null = s.step >= 0 ? BONES[s.step % BONES.length]! : null;
    const lh = box.h - (f.narrow ? 70 : 52);
    const a = { x: box.x, y: box.y + 20, w: box.w * 0.4, h: lh - 20 };
    const b = { x: box.x + box.w * 0.46, y: box.y + 20, w: box.w * 0.54, h: lh - 20 };
    label(v, v.tr('a_mensch'), a.x + a.w / 2, box.y + 8, { size: 13.5, weight: 700, align: 'center' });
    label(v, v.tr('a_fledermaus'), b.x + b.w / 2, box.y + 8, { size: 13.5, weight: 700, align: 'center' });
    const pa = drawLimb(v, a, 'mensch', focus);
    const pb = drawLimb(v, b, 'fledermaus', focus);
    const g = v.g;
    for (const bone of BONES) {
      const p = pa.get(bone)!;
      const q = pb.get(bone)!;
      g.save();
      g.setLineDash([5, 4]);
      g.lineWidth = bone === focus ? 2.6 : 1.3;
      g.strokeStyle = withAlpha(boneColor(v, bone), !focus || bone === focus ? 0.95 : 0.4);
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.bezierCurveTo((p.x + q.x) / 2, p.y, (p.x + q.x) / 2, q.y, q.x, q.y);
      g.stroke();
      g.restore();
    }
    dots(v, boneLegend(v), box.x + 4, box.y + lh + 6, box.w - 8);
  } else if (s.k === 'kontinuitaet') drawHorses(v, box, f.narrow, s.step);
  else drawScales(v, box, s.step);
}

/* ---------- Pferdereihe ---------- */

function drawHorses(v: PanelView, box: Rect, narrow: boolean, step: number): void {
  const cols = narrow ? 2 : 4;
  const rows = narrow ? 2 : 1;
  const cw = box.w / cols;
  const ch = (box.h - 30) / rows;
  HORSES.forEach((h, i) => {
    const x = box.x + (i % cols) * cw;
    const y = box.y + Math.floor(i / cols) * ch;
    const on = step >= 0 && step % 4 === i;
    stage(v, { x: x + 3, y, w: cw - 6, h: ch - 4 }, on ? v.th.series[3]! : v.th.series[0]!);
    foot(v, { x: x + 8, y: y + 8, w: cw - 16, h: ch - 62 }, i);
    label(v, v.tr(`h_${h.id}`), x + cw / 2, y + ch - 42, { size: 13.5, weight: 700, align: 'center' });
    label(v, h.age ? v.tr('horseAge', { t: v.fmt.num(h.age, 0) }) : v.tr('today'), x + cw / 2, y + ch - 27, { size: 12, color: v.th.muted, align: 'center' });
    label(v, v.tr(`toes_${h.toes}`), x + cw / 2, y + ch - 13, { size: 12, weight: 600, align: 'center' });
  });
  say(v, v.tr('midToe'), box.x + 6, box.y + box.h - 22, box.w - 12, { size: 12, color: v.th.muted, gap: 0 });
}

/** Vorderfuß von vorn: Unterarmende, Handwurzel, Zehen mit Hufen; Feld 100 × 160 */
function foot(v: PanelView, r: Rect, kind: number): void {
  const g = v.g;
  const k = Math.min(r.w / 64, r.h / 160);
  g.save();
  g.translate(r.x + (r.w - 100 * k) / 2, r.y + (r.h - 160 * k) / 2);
  g.scale(k, k);
  const edge = v.th.dark ? '#05080d' : '#2a3140';
  const seg = (ax: number, ay: number, bx: number, by: number, width: number, color: string): void => {
    g.lineCap = 'round';
    for (const [c, extra] of [
      [edge, 2],
      [color, 0],
    ] as const) {
      g.strokeStyle = c;
      g.fillStyle = c;
      g.lineWidth = width * 0.8 + extra;
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(bx, by);
      g.stroke();
      for (const [px, py] of [[ax, ay], [bx, by]] as const) {
        g.beginPath();
        g.arc(px, py, (width + extra) * 0.55, 0, Math.PI * 2);
        g.fill();
      }
    }
  };
  const hoof = (x: number, y: number, s: number): void => {
    g.beginPath();
    g.moveTo(x - s * 0.55, y);
    g.lineTo(x + s * 0.55, y);
    g.lineTo(x + s * 0.85, y + s * 0.8);
    g.quadraticCurveTo(x, y + s * 1.05, x - s * 0.85, y + s * 0.8);
    g.closePath();
    g.fillStyle = v.th.dark ? '#8d8274' : '#5a4f45';
    g.fill();
    g.strokeStyle = edge;
    g.lineWidth = 1;
    g.stroke();
  };
  seg(50, 4, 50, 30, 16, boneColor(v, 'speiche'));
  for (const [x, y] of [[41, 41], [50, 42], [59, 41], [45, 49], [55, 49]] as const) seg(x, y, x, y, 8, boneColor(v, 'wurzel'));
  const mc = boneColor(v, 'mittel');
  const ph = boneColor(v, 'finger');
  const soft = (c: string) => mixColor(c, v.th.dark ? '#141b26' : '#ffffff', 0.45);
  /** Zehe: Versatz, Ende der Mittelhand, Ende der Glieder, Dicke, Mitte? */
  const toe = (dx: number, mcEnd: number, end: number, width: number, main: boolean): void => {
    const x0 = 50 + dx * 0.45;
    const x1 = 50 + dx;
    seg(x0, 57, x1, mcEnd, width, main ? mc : soft(mc));
    const step = (end - mcEnd - 6) / 3;
    for (let i = 0; i < 3; i++) seg(x1 + dx * 0.05 * i, mcEnd + 6 + step * i, x1 + dx * 0.05 * (i + 1), mcEnd + 6 + step * i + step * 0.55, width * (0.95 - i * 0.1), main ? ph : soft(ph));
    hoof(x1 + dx * 0.15, end - 2, width * 0.95);
  };
  if (kind === 0) {
    toe(-24, 100, 132, 7, false);
    toe(21, 104, 138, 7.5, false);
    toe(-8, 108, 148, 9, true);
    toe(7, 106, 143, 8, false);
  } else if (kind === 1) {
    toe(-19, 106, 138, 7, false);
    toe(19, 106, 138, 7, false);
    toe(0, 110, 149, 11, true);
  } else if (kind === 2) {
    toe(-17, 100, 126, 5.6, false);
    toe(17, 100, 126, 5.6, false);
    toe(0, 111, 150, 13, true);
  } else {
    // Griffelbeine: Reste der Mittelhandknochen
    seg(40, 57, 36, 88, 4, soft(mc));
    seg(60, 57, 64, 88, 4, soft(mc));
    toe(0, 111, 150, 17, true);
  }
  g.restore();
}

/* ---------- Hautschuppe und Zahn ---------- */

function drawScales(v: PanelView, box: Rect, step: number): void {
  const g = v.g;
  const narrow = box.w < 420;
  const h = box.h - (narrow ? 60 : 40);
  const half = box.w / 2;
  const enamel = v.th.dark ? '#cfe0e8' : '#e9f3f8';
  const dentin = '#e8c77e';
  const pulp = '#c4485f';
  const base = '#c99a86';
  const layer = step >= 0 ? step % 3 : -1;
  const paint = (d: string, color: string, i: number): void => {
    const p = new Path2D(d);
    g.save();
    g.fillStyle = color;
    g.fill(p);
    g.strokeStyle = v.th.dark ? '#05080d' : '#4a3b28';
    g.lineWidth = 1.2;
    g.stroke(p);
    // beim Abspielen leuchtet eine Schicht in beiden Bildern auf
    if (i >= 0 && layer === i) {
      g.shadowColor = v.th.series[4]!;
      g.shadowBlur = 12;
      g.strokeStyle = v.th.series[4]!;
      g.lineWidth = 3;
      g.stroke(p);
    }
    g.restore();
  };
  const place = (cx: number, draw: () => void): void => {
    const k = Math.min((half - 16) / 120, (h - 26) / 180);
    g.save();
    g.translate(cx - 60 * k, box.y + 26 + (h - 26 - 180 * k) / 2);
    g.scale(k, k);
    draw();
    g.restore();
  };
  label(v, v.tr('hairScale'), box.x + half / 2, box.y + 10, { size: narrow ? 12.5 : 14, weight: 700, align: 'center' });
  label(v, v.tr('tooth'), box.x + half * 1.5, box.y + 10, { size: narrow ? 12.5 : 14, weight: 700, align: 'center' });
  place(box.x + half / 2, () => {
    paint('M2 128C30 118 90 118 118 128L112 160C80 170 40 170 8 160Z', base, -1);
    paint('M8 124C30 114 90 112 112 124L104 134C80 128 40 128 16 134Z', dentin, 1);
    // nach hinten gebogene Spitze
    paint('M24 126C30 80 56 34 108 10C92 44 92 90 100 126Z', enamel, 0);
    paint('M34 126C40 86 60 50 92 30C82 58 82 96 88 126Z', dentin, 1);
    paint('M50 130C52 104 62 78 78 60C72 84 70 108 76 130C68 140 58 140 50 130Z', pulp, 2);
    g.strokeStyle = '#8f2438';
    g.lineWidth = 2;
    g.stroke(new Path2D('M62 160C62 140 62 110 72 80'));
  });
  place(box.x + half * 1.5, () => {
    // Kiefer und Zahnfleisch umschließen die Wurzeln
    paint('M2 82C14 72 22 80 30 88L90 88C98 80 106 72 118 82L112 172C80 180 40 180 8 172Z', base, -1);
    paint('M14 70C24 56 40 52 60 54C80 52 96 56 106 70L98 100C96 130 92 160 82 166C74 166 72 130 60 122C48 130 46 166 38 166C28 160 24 130 22 100Z', dentin, 1);
    paint('M14 70C10 40 20 14 36 14C46 14 50 24 60 24C70 24 74 14 84 14C100 14 110 40 106 70C92 62 76 62 60 66C44 62 28 62 14 70Z', enamel, 0);
    paint('M42 58C50 48 70 48 78 58C76 74 72 92 76 110C80 130 84 148 80 154C74 148 72 116 60 108C48 116 46 148 40 154C36 148 40 130 44 110C48 92 44 74 42 58Z', pulp, 2);
  });
  dots(
    v,
    [
      { color: mixColor(enamel, '#4a7890', 0.35), text: v.tr('t_schmelz') },
      { color: dentin, text: v.tr('t_dentin') },
      { color: pulp, text: v.tr('t_pulpa') },
    ],
    box.x + 8,
    box.y + h + 10,
    box.w - 16,
    narrow ? 12 : 13,
  );
}
