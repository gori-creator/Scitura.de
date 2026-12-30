/** Ansicht „Nahrungskette“: Lebewesen in die richtige Reihenfolge legen, Pfeile erscheinen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, frame, label, fit, paragraph, type PanelView } from '../../../sim-core/bio';
import { arrow, drawOrganism, levelColor, plate, speciesName, type Pt } from './common';
import { cards, chainSolved, judge, type Habitat, type SpeciesId } from './model';
import { scenery } from './bg';
import { habitatTabs } from './scene-netz';
import { notEaten } from './strings';

export interface ChainState {
  ort: Habitat;
  slots: readonly (SpeciesId | null)[];
  drag: { id: SpeciesId; at: Pt } | null;
}

export function drawChain(v: PanelView, r: Rect, s: ChainState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const g = v.g;
  const list = cards(s.ort);
  const n = list.length;
  const tabH = 34;
  habitatTabs(v, narrow ? { x: pad, y: pad, w: r.w - 2 * pad, h: tabH } : { x: pad + (r.w - 2 * pad) / 2 - 170, y: pad, w: 340, h: tabH }, s.ort);
  const msgH = narrow ? 108 : 78;
  const stage: Rect = { x: pad, y: pad + tabH + gap, w: r.w - 2 * pad, h: r.h - 2 * pad - tabH - 2 * gap - msgH };
  scenery(v, stage, s.ort);
  const slotRect: Rect[] = [];
  const cardRect = new Map<SpeciesId, Rect>();
  let size: number;
  if (narrow) {
    // Plätze links von unten nach oben, Karten rechts
    const colW = stage.w * 0.5;
    const rowH = (stage.h - 8) / n;
    size = Math.min(rowH - 32, colW - 22, 112);
    for (let i = 0; i < n; i++) {
      const y = stage.y + stage.h - 4 - (i + 1) * rowH;
      slotRect.push({ x: stage.x + 10, y: y + 20, w: colW - 20, h: rowH - 26 });
    }
    const cw = stage.w - colW - 18;
    const ch = Math.min(rowH - 10, 130);
    list.forEach((id, i) => cardRect.set(id, { x: stage.x + colW + 8, y: stage.y + 8 + i * ((stage.h - 16) / n) + ((stage.h - 16) / n - ch) / 2, w: cw, h: ch }));
  } else {
    const gapX = n > 3 ? 46 : 70;
    const w = Math.min(160, (stage.w - 24 - (n - 1) * gapX) / n);
    const x0 = stage.x + (stage.w - n * w - (n - 1) * gapX) / 2;
    const slotH = Math.min(stage.h * 0.46, w + 40);
    size = Math.min(w - 16, slotH - 40);
    for (let i = 0; i < n; i++) slotRect.push({ x: x0 + i * (w + gapX), y: stage.y + 30, w, h: slotH });
    const ch = Math.min(stage.h - slotH - 52, w * 0.92);
    const cw = Math.min(w, 150);
    const cx0 = stage.x + (stage.w - n * cw - (n - 1) * 18) / 2;
    list.forEach((id, i) => cardRect.set(id, { x: cx0 + i * (cw + 18), y: stage.y + stage.h - ch - 10, w: cw, h: ch }));
  }
  // Plätze
  slotRect.forEach((q, i) => {
    const id = s.slots[i] ?? null;
    const col = levelColor(v, i + 1);
    roundRect(g, q.x, q.y, q.w, q.h, 12);
    g.fillStyle = withAlpha(v.th.bg, id ? 0.82 : 0.6);
    g.fill();
    g.save();
    if (!id) g.setLineDash([6, 5]);
    g.strokeStyle = col;
    g.lineWidth = 2;
    g.stroke();
    g.restore();
    const title = v.tr(`ts${i + 1}`);
    label(v, title, q.x + q.w / 2, q.y - 9, { size: fit(v, title, 13, q.w + 16, 750), weight: 750, align: 'center', halo: true });
    if (id) {
      const s2 = Math.min(size, narrow ? q.h - 8 : q.h - 26);
      if (s.drag?.id !== id) {
        drawOrganism(v, id, q.x + q.w / 2, q.y + (narrow ? (q.h - 14) / 2 + 2 : 4 + s2 / 2), s2, { bob: i * 1.4 });
        plate(v, speciesName(v, id), q.x + q.w / 2, q.y + q.h - (narrow ? 10 : 14), q.w - 8);
      }
      v.hit(`slot_${i}`, q, `${title}: ${speciesName(v, id)}`);
    } else {
      label(v, String(i + 1), q.x + q.w / 2, q.y + q.h / 2, { size: 28, weight: 750, align: 'center', color: v.th.muted });
      v.hit(`slot_${i}`, q, v.tr('kSlot', { n: i + 1 }));
    }
  });
  // Pfeile zwischen benachbarten belegten Plätzen
  const wrong: string[] = [];
  for (let i = 0; i + 1 < n; i++) {
    const a = s.slots[i];
    const b = s.slots[i + 1];
    if (!a || !b) continue;
    const ok = judge(s.ort, a, b) === 'richtig';
    if (!ok) wrong.push(notEaten(a, b, v.lang));
    const p = slotRect[i]!;
    const q = slotRect[i + 1]!;
    const from = narrow ? { x: p.x + p.w / 2, y: p.y } : { x: p.x + p.w + 4, y: p.y + p.h / 2 };
    const to = narrow ? { x: q.x + q.w / 2, y: q.y + q.h } : { x: q.x - 4, y: q.y + q.h / 2 };
    if (narrow) {
      // neben dem Stufennamen vorbei
      from.x = p.x + 22;
      to.x = q.x + 22;
    }
    const color = v.hide ? v.th.muted : ok ? v.th.series[2]! : v.th.series[1]!;
    const mid = arrow(v, from, to, { color, vertical: narrow, width: narrow ? 3 : 4, flow: !v.hide && ok, dash: !v.hide && !ok ? [5, 5] : undefined });
    if (!v.hide && !ok) {
      g.beginPath();
      g.arc(mid.x, mid.y, 9, 0, Math.PI * 2);
      g.fillStyle = v.th.series[1]!;
      g.fill();
      g.strokeStyle = v.th.bg;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(mid.x - 3.5, mid.y - 3.5);
      g.lineTo(mid.x + 3.5, mid.y + 3.5);
      g.moveTo(mid.x + 3.5, mid.y - 3.5);
      g.lineTo(mid.x - 3.5, mid.y + 3.5);
      g.stroke();
    }
  }
  // Karten, die noch nicht liegen
  list.forEach((id, i) => {
    const q = cardRect.get(id)!;
    const used = s.slots.includes(id);
    roundRect(g, q.x, q.y, q.w, q.h, 12);
    g.fillStyle = withAlpha(v.th.bg, used ? 0.35 : 0.88);
    g.fill();
    g.save();
    if (used) g.setLineDash([4, 5]);
    g.strokeStyle = withAlpha(v.th.text, used ? 0.3 : 0.28);
    g.lineWidth = 1.5;
    g.stroke();
    g.restore();
    if (used || s.drag?.id === id) return;
    const s2 = Math.min(q.w - 12, q.h - 32);
    drawOrganism(v, id, q.x + q.w / 2, q.y + 4 + s2 / 2, s2, { bob: i * 2.1 });
    plate(v, speciesName(v, id), q.x + q.w / 2, q.y + q.h - 15, q.w - 8);
    v.hit(`card_${i}`, q, speciesName(v, id));
  });
  if (s.drag) {
    drawOrganism(v, s.drag.id, s.drag.at.x, s.drag.at.y, size);
    plate(v, speciesName(v, s.drag.id), s.drag.at.x, s.drag.at.y + size / 2 + 8, 150);
  }
  // Meldung
  const box: Rect = { x: pad, y: r.h - pad - msgH, w: r.w - 2 * pad, h: msgH };
  card(v, box, v.th.series[2]!);
  const full = s.slots.every(Boolean);
  let title = v.tr('kTitle');
  let text = `${v.tr('kHelp')} ${v.tr('kOrder')}`;
  if (!v.hide) {
    if (full && chainSolved(s.ort, s.slots)) {
      title = v.tr('kDone');
      text = `${v.tr('kArrowHint')} ${v.tr('eatenBy')}`;
    } else if (wrong.length) {
      title = v.tr('kSome');
      text = wrong.join(' ');
    } else if (full) {
      title = v.tr('kSome');
      text = v.tr('kOrder');
    }
  }
  label(v, title, box.x + inner + 4, box.y + 20, { size: fit(v, title, 15, box.w - 2 * inner, 750), weight: 750 });
  paragraph(v, text, box.x + inner + 4, box.y + 34, box.w - 2 * inner - 8, { size: 13.5, maxH: msgH - 40 });
}
