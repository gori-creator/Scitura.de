/** Ansicht „Gleiche Art?“: zwei Tiere, Vermutung zu den Nachkommen, Urteil und Grenzen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chip, clipTo, fit, frame, label, measure, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { lin, rnd } from './art-util';
import { drawMixedCrow } from './art-birds';
import { PAIR, PAIRS, type Offspring, type Pair } from './model';
import { ART, drawAnimal } from './tier';

export interface ArtState {
  pair: Pair;
  tipp: Offspring | 'offen';
}

const OFFSPRING: readonly Offspring[] = ['ja', 'steril', 'nein'];

function meadow(v: PanelView, r: Rect, ground: number): void {
  const g = v.g;
  const dark = v.th.dark;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  g.fillStyle = lin(g, 0, r.y, 0, ground, dark ? ['#17253a', '#2a3b52'] : ['#bfe0f4', '#eef8fb']);
  g.fillRect(r.x, r.y, r.w, r.h);
  // ferne Hügel und Bäume
  g.fillStyle = dark ? '#213326' : '#b9d6a4';
  g.beginPath();
  g.moveTo(r.x, ground);
  g.bezierCurveTo(r.x + r.w * 0.2, ground - r.h * 0.3, r.x + r.w * 0.4, ground - r.h * 0.06, r.x + r.w * 0.6, ground - r.h * 0.18);
  g.bezierCurveTo(r.x + r.w * 0.8, ground - r.h * 0.3, r.x + r.w * 0.9, ground - r.h * 0.1, r.x + r.w, ground - r.h * 0.15);
  g.lineTo(r.x + r.w, ground);
  g.fill();
  g.fillStyle = lin(g, 0, ground - r.h * 0.06, 0, r.y + r.h, dark ? ['#2c4526', '#1b2d18'] : ['#93c267', '#6a9c45']);
  g.fillRect(r.x, ground - r.h * 0.06, r.w, r.y + r.h - ground + r.h * 0.06);
  g.strokeStyle = dark ? 'rgba(150,200,110,0.25)' : 'rgba(60,110,35,0.4)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let i = 0; i < 70; i++) {
    const x = r.x + rnd(i, 41) * r.w;
    const y = ground - 4 + rnd(i, 42) * (r.y + r.h - ground);
    g.moveTo(x, y);
    g.lineTo(x + (rnd(i, 43) - 0.5) * 5, y - 4 - rnd(i, 44) * 4);
  }
  g.stroke();
  g.restore();
}

/** Namensschild unter einem Tier */
function tag(v: PanelView, text: string, cx: number, cy: number, maxW: number): void {
  const size = fit(v, text, 14.5, maxW - 14, 700);
  const width = Math.min(maxW, measure(v, text, size, 700) + 22);
  roundRect(v.g, cx - width / 2, cy - 12, width, 24, 12);
  v.g.fillStyle = withAlpha(v.th.dark ? '#111a26' : '#ffffff', 0.86);
  v.g.fill();
  label(v, text, cx, cy + 0.5, { size, weight: 700, align: 'center' });
}

export function drawSpecies(v: PanelView, r: Rect, s: ArtState): void {
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  const full = r.w - 2 * pad;
  // Auswahl der Paare
  const cols = narrow ? 2 : 4;
  const chipH = 30;
  const cw = (full - (cols - 1) * 6) / cols;
  PAIRS.forEach((id, i) => {
    const q: Rect = { x: pad + (i % cols) * (cw + 6), y: pad + Math.floor(i / cols) * (chipH + 6), w: cw, h: chipH };
    const text = v.tr(`pp_${id}`);
    chip(v, q, text, id === s.pair, v.th.series[0]!);
    v.hit(`paar_${id}`, q, text);
  });
  const top = pad + Math.ceil(PAIRS.length / cols) * (chipH + 6) - 6 + gap;

  const sceneH = narrow ? Math.round((r.h - top) * 0.4) : Math.round((r.h - top) * 0.55);
  const scene: Rect = { x: pad, y: top, w: full, h: sceneH };
  const ground = scene.y + scene.h - 44;
  meadow(v, scene, ground);
  const info = PAIR[s.pair];
  const answered = s.tipp !== 'offen' && !v.hide;
  const third = answered && (s.pair === 'pferd-esel' || s.pair === 'raben-nebelkraehe');
  const slot = full / (third ? 3 : 2);
  const ids = third && s.pair === 'pferd-esel' ? [info.a, 'maultier' as const, info.b] : [info.a, info.b];
  // gemeinsamer Maßstab: Zentimeter je Bildpunkt
  const room = { w: slot - 10, h: ground - scene.y - 14 };
  const cmPx = Math.min(...ids.map((id) => Math.min(room.w / (ART[id].w * ART[id].cm), room.h / (ART[id].h * ART[id].cm))));
  const place = (i: number) => scene.x + slot * (i + 0.5);
  const order = third ? [0, 2, 1] : [0, 1];
  [info.a, info.b].forEach((id, k) => {
    const cx = place(order[k]!);
    drawAnimal(v, id, cx, ground, cmPx * ART[id].cm, k === 1);
    tag(v, v.tr(`a_${id}`), cx, ground + 24, slot - 6);
  });
  if (third) {
    const cx = place(1);
    if (s.pair === 'pferd-esel') {
      drawAnimal(v, 'maultier', cx, ground, cmPx * ART.maultier.cm);
      tag(v, v.tr('a_maultier'), cx, ground + 24, slot - 6);
    } else {
      const k = cmPx * ART.rabenkraehe.cm;
      v.g.save();
      v.g.translate(cx - 50 * k, ground - 93 * k);
      v.g.scale(k, k);
      drawMixedCrow(v.g);
      v.g.restore();
      tag(v, v.tr('a_mischkraehe'), cx, ground + 24, slot - 6);
    }
  }
  if (s.pair === 'dogge-dackel' || s.pair === 'pferd-esel') label(v, v.tr('artSize'), scene.x + scene.w - 10, scene.y + 14, { size: 11.5, align: 'right', color: v.th.muted, halo: false });

  // Frage, Vermutung, Urteil
  const box: Rect = { x: pad, y: scene.y + scene.h + gap, w: full, h: r.h - pad - (scene.y + scene.h + gap) };
  card(v, box, v.th.series[0]!);
  clipTo(v, box, () => {
    const w = box.w - 2 * inner;
    let y = box.y + 10;
    y += paragraph(v, v.tr('artQ'), box.x + inner, y, w, { size: narrow ? 14.5 : 16, weight: 700 }) + 6;
    const nc = narrow ? 1 : 3;
    const bw = (w - (nc - 1) * 8) / nc;
    const bh = narrow ? 28 : 32;
    OFFSPRING.forEach((o, i) => {
      const q: Rect = { x: box.x + inner + (i % nc) * (bw + 8), y: y + Math.floor(i / nc) * (bh + 5), w: bw, h: bh };
      const right = o === info.offspring;
      const color = answered ? (right ? v.th.series[2]! : o === s.tipp ? v.th.series[1]! : v.th.series[0]!) : v.th.series[0]!;
      const on = answered && (right || o === s.tipp);
      chip(v, q, `${answered && right ? '✓ ' : answered && o === s.tipp ? '✗ ' : ''}${v.tr(`o_${o}`)}`, on, color, 14);
      v.hit(`tipp_${o}`, q, v.tr(`o_${o}`));
    });
    y += Math.ceil(3 / nc) * (bh + 5) + 4;
    const bottom = box.y + box.h - 8;
    const limit = v.tr('artLimit');
    const limitH = paragraph(v, limit, 0, 0, w, { size: 12.5, draw: false, maxH: 60 });
    if (answered) {
      const col = info.verdict === 'eine' ? v.th.series[2]! : info.verdict === 'zwei' ? v.th.series[0]! : v.th.series[3]!;
      const head = `${v.tr(s.tipp === info.offspring ? 'right' : 'wrong')} ${v.tr(`v_${info.verdict}`)}`;
      label(v, head, box.x + inner, y + 9, { size: fit(v, head, 16, w, 750), weight: 750, color: mixColor(col, v.th.text, 0.25) });
      y += 22;
      paragraph(v, v.tr(`ex_${s.pair}`), box.x + inner, y, w, { size: 13.5, maxH: bottom - limitH - y - 4 });
    } else {
      paragraph(v, `${v.tr('artDef')} ${v.hide ? '' : v.tr('artAsk')}`, box.x + inner, y + 2, w, { size: 13.5, maxH: bottom - limitH - y - 8 });
    }
    paragraph(v, limit, box.x + inner, bottom - limitH, w, { size: 12.5, color: v.th.muted, maxH: 60 });
  });
}
