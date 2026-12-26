/**
 * Ansicht „Stereochemie“: (R)-2-Brombutan mit Hydroxid. SN2 mit
 * Rückseitenangriff klappt den Schirm um (Walden-Umkehr, (S)-Butan-2-ol);
 * ein Angriff von vorn wird abgewiesen. SN1 läuft über das ebene Kation zum
 * Racemat. R/S wird aus den Koordinaten bestimmt; Polarimeter mit Drehsinn.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawElectronArrow } from '../../../sim-core/chem';
import { card, cardTitle, label, measure, paragraph, pill, wrap, type View } from './common';
import { configuration, netRotation, PRIORITY, rotationSign, sn1ProductGroups, sn2Geometry, startGroups, umbrella, UMBRELLA_PHI, type Group, type Vec3 } from './model';
import { add3, Builder, drawModel, drawPlane, scale3, v3, type Camera, type Projected } from './space';

export type StereoPath = 'sn2' | 'sn1';
export type Side = 'hinten' | 'vorn';

export interface StereoState {
  path: StereoPath;
  side: Side;
  /** 0 … 1 Ablauf */
  progress: number;
  numbers: boolean;
}

const GROUP_TEXT: Record<Group, string> = { Br: 'Br', OH: 'OH', Et: 'C_{2}H_{5}', Me: 'CH_{3}', H: 'H' };
const CIRCLED = ['①', '②', '③', '④'];

/** Molekül aus Gruppenlagen bauen; Zentrum im Ursprung. */
function build(groups: readonly { group: Group; p: Vec3 }[], o: { lgAlpha?: number; extra?: (b: Builder, c: number) => void } = {}): Builder {
  const b = new Builder();
  const c = b.atom('C', v3(0, 0, 0), { id: 'C' });
  for (const { group, p } of groups) {
    if (group === 'Br') {
      const br = b.atom('Br', scale3(p, 1.3), { id: 'Br' });
      b.bond(c, br);
    } else if (group === 'OH') {
      const o1 = b.atom('O', scale3(p, 0.95), { id: 'OH' });
      b.bond(c, o1);
      const h = b.atom('H', add3(scale3(p, 0.95), scale3(v3(p.x * 0.4, 0.75, 0.35), 0.72)));
      b.bond(o1, h);
    } else b.group(c, group, p, { id: group, phase: 60 });
  }
  o.extra?.(b, c);
  return b;
}

function groupLabels(v: View, byId: Record<string, Projected>, groups: readonly { group: Group }[], showPrio: boolean, balls: readonly Projected[], area: Rect): void {
  // Jede Beschriftung kommt nach außen neben ihr Atom, dorthin, wo keine Kugel und kein anderer Text liegt
  const placed: Rect[] = [];
  const centre = byId.C ?? { x: area.x + area.w / 2, y: area.y + area.h / 2 };
  for (const { group } of groups) {
    const p = byId[group === 'Br' ? 'Br' : group === 'OH' ? 'OH' : group];
    if (!p) continue;
    const txt = showPrio ? `${CIRCLED[PRIORITY[group] - 1]} ${GROUP_TEXT[group]}` : GROUP_TEXT[group];
    const w = measure(v, txt, 11.5, 600) + 4;
    const h = 14;
    const base = Math.atan2(p.y - centre.y, p.x - centre.x);
    let best: Rect | null = null;
    let bestCost = Infinity;
    for (const extra of [0, 10, 20, 32, 46]) {
      for (const turn of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, Math.PI]) {
        const a = base + turn;
        const reach = p.r + extra + 3 + Math.abs(Math.cos(a)) * (w / 2) + Math.abs(Math.sin(a)) * (h / 2);
        const box: Rect = { x: p.x + Math.cos(a) * reach - w / 2, y: p.y + Math.sin(a) * reach - h / 2, w, h };
        let cost = extra * 0.5 + Math.abs(turn) * 3;
        for (const q of balls) {
          const dx = Math.max(box.x - q.x, 0, q.x - box.x - box.w);
          const dy = Math.max(box.y - q.y, 0, q.y - box.y - box.h);
          const over = q.r - Math.hypot(dx, dy);
          if (q.r > 0 && over > 0) cost += 100 + over * 10;
        }
        for (const q of placed) if (box.x < q.x + q.w && box.x + box.w > q.x && box.y < q.y + q.h && box.y + box.h > q.y) cost += 400;
        if (box.x < area.x || box.x + box.w > area.x + area.w || box.y < area.y || box.y + box.h > area.y + area.h) cost += 250;
        if (cost < bestCost) {
          bestCost = cost;
          best = box;
        }
      }
    }
    if (!best) continue;
    placed.push(best);
    label(v, txt, best.x + w / 2, best.y + h / 2, { size: 11.5, align: 'center', weight: 600, halo: true, color: v.th.text });
  }
}

const ease = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};

export function drawStereo(v: View, r: Rect, s: StereoState): void {
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const gap = 12;
  const leftW = narrow ? r.w : (r.w - gap) * 0.62;
  const leftR: Rect = narrow ? { x: r.x, y: r.y, w: r.w, h: r.h * 0.55 } : { x: r.x, y: r.y, w: leftW, h: r.h };
  const rightR: Rect = narrow ? { x: r.x, y: r.y + leftR.h + 10, w: r.w, h: r.h - leftR.h - 10 } : { x: r.x + leftW + gap, y: r.y, w: r.w - leftW - gap, h: r.h };
  const g = v.g;
  const p = Math.max(0, Math.min(1, s.progress));
  const startCfg = configuration(startGroups());

  card(v, leftR);
  let y = cardTitle(v, leftR, v.tr(s.path === 'sn2' ? 'stTitle2' : 'stTitle1', { c: startCfg }), s.path === 'sn2' ? v.th.series[0] : v.th.series[4]);
  if (s.path === 'sn2') {
    const pw = Math.min(170, (leftR.w - 40) / 2);
    pill(v, 'side-hinten', { x: leftR.x + 14, y, w: pw, h: 28 }, v.tr('stBack'), { active: s.side === 'hinten' });
    pill(v, 'side-vorn', { x: leftR.x + 22 + pw, y, w: pw, h: 28 }, v.tr('stFront'), { active: s.side === 'vorn', color: v.th.series[1] });
    y += 36;
  }
  // Platz unten für den längsten Ergebnistext
  const resultH = 8 + 17.25 * Math.min(narrow ? 5 : 4, Math.max(...['stRes2', 'stFrontNo', 'stRes1'].map((k) => wrap(v, v.tr(k, { a: 'R', b: 'S' }), leftR.w - 28, 12.5).length)));
  const area: Rect = { x: leftR.x + 8, y, w: leftR.w - 16, h: leftR.y + leftR.h - y - resultH };
  let resultText = '';
  let endCfg: 'R' | 'S' | 'rac' | null = null;

  if (s.path === 'sn2') {
    const unit = Math.max(22, Math.min(area.w / 7.2, area.h / 3.6, 70));
    const cam: Camera = { cx: area.x + area.w / 2, cy: area.y + area.h * 0.5, unit, yaw: 24, pitch: 16 };
    if (s.side === 'hinten') {
      const t = ease((p - 0.25) / 0.6);
      const geo = sn2Geometry(t);
      const nuX = -3.4 + 2.45 * ease(p / 0.85);
      const brOut = ease((p - 0.55) / 0.45);
      const groups = geo.groups.filter((gr) => gr.group !== 'Br' && gr.group !== 'OH');
      const b = build(groups, {
        extra: (bb, c) => {
          const o = bb.atom('O', v3(Math.min(nuX, -0.95), 0, 0), { id: 'OH', charge: t > 0.6 ? 0 : -1 });
          const h = bb.atom('H', add3(v3(Math.min(nuX, -0.95), 0, 0), v3(-0.3, 0.62, 0.25)));
          bb.bond(o, h);
          const br = bb.atom('Br', v3(1.3 + 1.6 * brOut, -0.6 * brOut, 0), { id: 'Br', charge: t > 0.6 ? -1 : 0 });
          if (t < 0.35) bb.bond(c, br);
          else if (t < 0.65) {
            bb.bond(c, br, 'partial');
            bb.bond(c, o, 'partial');
          } else bb.bond(c, o);
          if (t >= 0.35 && t < 0.65) return;
          if (t < 0.35 && nuX > -2.6) bb.bond(c, o, 'partial', 0.4);
        },
      });
      const { byId, pos } = drawModel(v, b.model(), cam);
      groupLabels(v, byId, [...groups, { group: 'OH' }, ...(t < 0.65 ? [{ group: 'Br' as Group }] : [])], s.numbers, pos, area);
      if (p < 0.3) {
        const o = byId.OH!;
        const c = byId.C!;
        drawElectronArrow(g, { from: { x: o.x + o.r, y: o.y - o.r * 0.5 }, to: { x: c.x - c.r * 1.1, y: c.y - c.r * 0.4 }, kind: 'pair', bend: -0.3, color: v.th.series[1]!, lineWidth: 2.2, head: 10 });
      }
      if (p >= 0.999) {
        endCfg = configuration(sn2Geometry(1).groups);
        resultText = v.tr('stRes2', { a: startCfg, b: endCfg });
      } else resultText = v.tr('stRunning');
    } else {
      // Angriff von vorn: das Hydroxid-Ion prallt ab
      const groups = startGroups();
      const approach = p < 0.45 ? ease(p / 0.45) : 1 - ease((p - 0.45) / 0.55) * 0.6;
      const b = build(groups, {
        extra: (bb) => {
          const x = 4.2 - 1.3 * approach;
          const o = bb.atom('O', v3(x, 0.9, 0.2), { id: 'NU', charge: -1 });
          const h = bb.atom('H', add3(v3(x, 0.9, 0.2), v3(0.4, 0.55, 0.2)));
          bb.bond(o, h);
        },
      });
      // etwas nach links, damit das abprallende Ion rechts auch auf dem Handy in der Karte bleibt
      const { byId, pos } = drawModel(v, b.model(), { ...cam, cx: cam.cx - unit * 0.6 });
      groupLabels(v, byId, groups, s.numbers, pos, area);
      const nu = byId.NU!;
      const br = byId.Br!;
      if (p > 0.35) {
        g.save();
        g.strokeStyle = v.th.series[1]!;
        g.lineWidth = 2;
        g.setLineDash([4, 4]);
        g.beginPath();
        g.arc((nu.x + br.x) / 2, (nu.y + br.y) / 2, Math.hypot(nu.x - br.x, nu.y - br.y) / 2, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
      endCfg = null;
      resultText = v.tr('stFrontNo');
    }
  } else {
    // SN1: Ionisierung, ebenes Kation, Angriff von beiden Seiten → zwei Produkte
    const split = ease((p - 0.55) / 0.4);
    const unit = Math.max(20, Math.min(area.w / (7.5 + split * 4), area.h / 3.6, 64));
    if (p < 0.55) {
      const u = -1 / 3 + ease(p / 0.45) / 3;
      const brOut = ease(p / 0.45);
      const groups = (['Et', 'Me', 'H'] as const).map((gr) => ({ group: gr as Group, p: umbrella(u, UMBRELLA_PHI[gr]) }));
      const cam: Camera = { cx: area.x + area.w / 2, cy: area.y + area.h * 0.5, unit, yaw: 24, pitch: 16 };
      if (p > 0.35) drawPlane(v, cam, 1.3, v.th.series[4]!, 0.1);
      const b = build(groups, {
        extra: (bb, c) => {
          const br = bb.atom('Br', v3(1.3 + 1.6 * brOut, -0.8 * brOut, 0), { id: 'Br', charge: brOut > 0.4 ? -1 : 0 });
          if (brOut <= 0.4) bb.bond(c, br);
          bb.atoms[c]!.charge = brOut > 0.4 ? 1 : 0;
        },
      });
      const { byId, pos } = drawModel(v, b.model(), cam);
      groupLabels(v, byId, groups, false, pos, area);
      resultText = p < 0.3 ? v.tr('stIonize') : v.tr('stPlanar');
    } else {
      const { left, right } = sn1ProductGroups();
      const sepX = area.w * 0.25 * split;
      const camL: Camera = { cx: area.x + area.w / 2 - sepX, cy: area.y + area.h * 0.5, unit, yaw: 24, pitch: 16 };
      const camR: Camera = { ...camL, cx: area.x + area.w / 2 + sepX };
      const bl = build(left);
      const br = build(right);
      const a = drawModel(v, bl.model(), camL);
      // Bei zwei Molekülen nebeneinander nur dann beschriften, wenn genug Platz ist
      const roomy = unit >= 44;
      if (roomy || split < 0.05) groupLabels(v, a.byId, left, s.numbers && split < 0.05, a.pos, area);
      if (split > 0.05) {
        const bRes = drawModel(v, br.model(), camR);
        if (roomy) groupLabels(v, bRes.byId, right, false, bRes.pos, area);
        const cl = configuration(left);
        const cr = configuration(right);
        label(v, `(${cl})`, camL.cx, area.y + area.h - 6, { size: 15, weight: 700, align: 'center', color: v.th.series[0] });
        label(v, `(${cr})`, camR.cx, area.y + area.h - 6, { size: 15, weight: 700, align: 'center', color: v.th.series[1] });
        label(v, '1 : 1', area.x + area.w / 2, area.y + area.h - 6, { size: 14, weight: 700, align: 'center' });
      }
      endCfg = p >= 0.999 ? 'rac' : null;
      resultText = p >= 0.999 ? v.tr('stRes1') : v.tr('stRunning');
    }
  }
  paragraph(v, resultText, leftR.x + 14, leftR.y + leftR.h - resultH + 2, leftR.w - 28, { size: 12.5, maxLines: narrow ? 5 : 4 });

  // Polarimeter
  card(v, rightR);
  let ry = cardTitle(v, rightR, v.tr('polTitle'), v.th.series[3]);
  const img = v.image('polarimeter');
  const devH = Math.min(narrow ? 70 : 110, rightR.h * 0.22);
  const dev: Rect = { x: rightR.x + 12, y: ry, w: rightR.w - 24, h: devH };
  let usedH = devH;
  if (img) {
    // Ausschnitt um das Gerät (Foto 1152 × 576, Gerät x 26 … 1126, y 92 … 483), Seitenverhältnis bleibt
    const crop = { x: 20, y: 86, w: 1112, h: 402 };
    const k = Math.min(dev.w / crop.w, dev.h / crop.h);
    usedH = crop.h * k;
    g.drawImage(img, crop.x, crop.y, crop.w, crop.h, dev.x + (dev.w - crop.w * k) / 2, dev.y, crop.w * k, usedH);
  } else drawPolarimeterFallback(v, dev);
  ry += usedH + 10;
  const dialR = Math.max(26, Math.min(48, (rightR.w - 60) / 4.4, (rightR.y + rightR.h - ry - 120) / 2.4));
  const before = rotationSign(startCfg);
  const after = endCfg === 'R' || endCfg === 'S' ? rotationSign(endCfg) : endCfg === 'rac' ? netRotation(0.5) : null;
  const cx1 = rightR.x + rightR.w * 0.28;
  const cx2 = rightR.x + rightR.w * 0.72;
  const cy = ry + dialR + 6;
  drawDial(v, cx1, cy, dialR, before);
  drawDial(v, cx2, cy, dialR, after);
  label(v, v.tr('polBefore'), cx1, cy + dialR + 14, { size: 12, align: 'center', weight: 600 });
  label(v, `(${startCfg})-2-${v.lang === 'de' ? 'Brombutan' : 'bromobutane'}`, cx1, cy + dialR + 31, { size: 11.5, align: 'center', color: v.th.muted });
  label(v, v.tr('polAfter'), cx2, cy + dialR + 14, { size: 12, align: 'center', weight: 600 });
  const afterName = endCfg === 'rac' ? v.tr('racemate') : endCfg ? `(${endCfg})-${v.lang === 'de' ? 'Butan-2-ol' : 'butan-2-ol'}` : '–';
  label(v, afterName, cx2, cy + dialR + 31, { size: 11.5, align: 'center', color: v.th.muted });
  ry = cy + dialR + 46;
  const expl = endCfg === 'rac' ? v.tr('polRac') : endCfg ? v.tr('polInv') : v.tr('polWait');
  ry += paragraph(v, expl, rightR.x + 14, ry, rightR.w - 28, { size: 12, maxLines: narrow ? 3 : 5 }) + 6;
  const noteLines = Math.floor((rightR.y + rightR.h - ry - 4) / 15);
  if (noteLines >= 2) paragraph(v, v.tr('polNote'), rightR.x + 14, ry, rightR.w - 28, { size: 11.5, lineHeight: 15, color: v.th.muted, maxLines: Math.min(5, noteLines) });
}

/** Skala mit Zeiger: Drehsinn −1 (links), +1 (rechts), 0 (keine Drehung), null (noch nicht gemessen). */
function drawDial(v: View, cx: number, cy: number, R: number, sign: number | null): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.06 : 0.04);
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // Striche
  for (let k = -6; k <= 6; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 18;
    const r0 = R * (k % 3 === 0 ? 0.78 : 0.86);
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    g.lineTo(cx + Math.cos(a) * R * 0.96, cy + Math.sin(a) * R * 0.96);
    g.stroke();
  }
  if (sign !== null) {
    const a = -Math.PI / 2 + sign * (Math.PI / 6);
    g.strokeStyle = sign === 0 ? v.th.text : sign > 0 ? v.th.series[0]! : v.th.series[1]!;
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx - Math.cos(a) * R * 0.25, cy - Math.sin(a) * R * 0.25);
    g.lineTo(cx + Math.cos(a) * R * 0.8, cy + Math.sin(a) * R * 0.8);
    g.stroke();
    if (sign !== 0) {
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(cx, cy, R * 0.55, -Math.PI / 2, a, sign < 0);
      g.stroke();
    }
  }
  g.restore();
  const txt = sign === null ? '?' : sign === 0 ? '0' : sign > 0 ? '(+)' : '(−)';
  label(v, txt, cx, cy + R * 0.42, { size: 12, align: 'center', weight: 700 });
}

/** Gezeichnetes Polarimeter (Ersatz für das Foto): Lampe, Polarisator, Rohr, Analysator. */
function drawPolarimeterFallback(v: View, r: Rect): void {
  const g = v.g;
  const cy = r.y + r.h * 0.5;
  const h = Math.min(r.h * 0.4, 30);
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.12);
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.2;
  // Lampe
  g.beginPath();
  g.arc(r.x + h * 0.7, cy, h * 0.6, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // Polarisator, Rohr, Analysator
  const tubeX = r.x + r.w * 0.3;
  const tubeW = r.w * 0.45;
  g.fillRect(r.x + r.w * 0.2, cy - h * 0.7, 6, h * 1.4);
  g.strokeRect(r.x + r.w * 0.2, cy - h * 0.7, 6, h * 1.4);
  g.fillStyle = withAlpha(v.th.series[0]!, 0.12);
  g.fillRect(tubeX, cy - h * 0.35, tubeW, h * 0.7);
  g.strokeRect(tubeX, cy - h * 0.35, tubeW, h * 0.7);
  g.fillStyle = withAlpha(v.th.text, 0.12);
  g.beginPath();
  g.arc(r.x + r.w * 0.86, cy, h * 0.75, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // Lichtstrahl
  g.strokeStyle = withAlpha(v.th.series[3]!, 0.8);
  g.lineWidth = 2;
  g.setLineDash([6, 4]);
  g.beginPath();
  g.moveTo(r.x + h * 1.3, cy);
  g.lineTo(r.x + r.w * 0.86 - h * 0.75, cy);
  g.stroke();
  g.restore();
}
