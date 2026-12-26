/**
 * Ansicht „Wasserhärte“: Wasserprobe wählen und mit drei Versuchen prüfen,
 * wie viel Kalk gelöst ist: Eindampfen (Kalkrand auf dem Uhrglas),
 * Seifentest (Tropfen bis zum Schaum, vorher Flocken) und Wasserkocher
 * (Kesselstein nach vielen Litern, Entkalken mit Essig). Unten die
 * Härteskala weich – mittel – hart.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawGasBurner, drawTestTube, mixColor } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, loc, measure, paragraph, T, type View } from './common';
import { drawBench, drawBottle, drawBubbles, drawDrop, drawKettle, drawTiles, plate, drawWatchGlass, milkColor, safetyNote, safetyNoteH, waterColor, whiteColor } from './devices';
import {
  ease,
  EVAP_ML,
  hardRange,
  hardRight,
  hash,
  KETTLE_LITERS,
  MEDIUM_MAX,
  RANGE_NAME,
  residueMg,
  scaleMg,
  SOAP_MAX,
  SOAP_PORTION,
  soapDrops,
  soapState,
  SOFT_MAX,
  toDh,
  WATER,
  WATERS,
  type HardExp,
  type HardGuess,
  type KettleL,
  type WaterId,
} from './model';
import { drawSide, testLayout, type SideSpec } from './scene-side';

export interface HardViewState {
  id: WaterId;
  exp: HardExp;
  /** Eindampfen bzw. Kochen ist gelaufen */
  ran: boolean;
  /** Fortschritt eines laufenden Versuchs 0…1 oder null */
  anim: number | null;
  /** welcher Ablauf läuft */
  animKind: 'run' | 'soap' | 'descale' | null;
  soap: number;
  liters: KettleL;
  descaled: boolean;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export const HARD_GUESS_NAME: Record<HardGuess, { de: string; en: string }> = {
  viel: { de: 'viel Kalk', en: 'a lot of lime' },
  etwas: { de: 'etwas Kalk', en: 'some lime' },
  kein: { de: '(fast) kein Kalk', en: '(almost) no lime' },
};

export const EXP_NAME: Record<HardExp, { de: string; en: string }> = {
  eindampfen: { de: 'Ein\u00ADdampfen', en: 'Evaporate' },
  seife: { de: 'Seifen\u00ADtest', en: 'Soap test' },
  kocher: { de: 'Wasser\u00ADkocher', en: 'Kettle' },
};

/** Größter Kesselstein (zum Skalieren des Bildes): Mineralwasser, 365 L */
const SCALE_REF = scaleMg('mineral', 365);

/** Kesselstein als Bildanteil 0…1 (Wurzel, damit kleine Mengen sichtbar bleiben) */
export const scaleFrac = (mg: number): number => Math.min(1, Math.sqrt(Math.max(0, mg) / SCALE_REF));

export function hardDone(s: HardViewState): boolean {
  if (s.animKind === 'descale') return s.ran;
  if (s.anim !== null) return false;
  return s.exp === 'seife' ? s.soap > 0 : s.ran;
}

export function hardHead(v: View, id: WaterId): string {
  const r = hardRight(id);
  if (r === 'viel') return T(v, 'Viel gelöster Kalk: hartes Wasser.', 'A lot of dissolved lime: hard water.');
  if (r === 'etwas') return T(v, 'Etwas gelöster Kalk.', 'Some dissolved lime.');
  return T(v, 'So gut wie kein Kalk: sehr weiches Wasser.', 'Hardly any lime: very soft water.');
}

export function hardExplain(v: View, s: HardViewState): string {
  const f = v.fmt;
  const c = WATER[s.id].c;
  let t = T(v, 'Gelöster Kalk ist unsichtbar – auch klares Wasser kann viel davon enthalten.', 'Dissolved lime is invisible – even clear water can contain a lot of it.');
  if (s.exp === 'eindampfen') {
    const mg = residueMg(s.id);
    t +=
      mg >= 1
        ? T(v, ` Beim Eindampfen bleibt er als weißer Rand zurück${s.simple ? '' : ` (${f.num(mg, 0)} mg aus ${EVAP_ML} mL)`}.`, ` On evaporation it is left as a white ring${s.simple ? '' : ` (${f.num(mg, 0)} mg from ${EVAP_ML} mL)`}.`)
        : T(v, ' Beim Eindampfen bleibt (fast) nichts zurück.', ' On evaporation (almost) nothing is left.');
  } else if (s.exp === 'seife') {
    const need = soapDrops(s.id);
    t +=
      c > 0.5
        ? T(v, ` Der Kalk bildet mit Seife Flocken (Kalkseife). Erst nach ${need} Tropfen schäumt es – Seife wird verschwendet.`, ` The lime forms flakes with soap (lime soap). Only after ${need} drops does it foam – soap is wasted.`)
        : T(v, ` Schon nach ${need} Tropfen schäumt es kräftig.`, ` It foams well after only ${need} ${need === 1 ? 'drop' : 'drops'}.`);
  } else {
    const mg = scaleMg(s.id, s.liters);
    t += s.descaled
      ? T(v, ' Essig löst den Kesselstein unter Schäumen: Aus dem Kalk wird Kohlenstoffdioxid und ein gelöstes Salz.', ' Vinegar dissolves the scale with fizzing: the lime turns into carbon dioxide and a dissolved salt.')
      : T(
          v,
          ` Beim Kochen fällt der Kalk als Kesselstein aus: nach ${f.num(s.liters, 0)} L etwa ${mg >= 1000 ? `${f.num(mg / 1000, 1)} g` : `${f.num(mg, 0)} mg`}.`,
          ` On boiling the lime is deposited as scale: after ${f.num(s.liters, 0)} L about ${mg >= 1000 ? `${f.num(mg / 1000, 1)} g` : `${f.num(mg, 0)} mg`}.`,
        );
  }
  if (!s.simple) t += T(v, ` Härte: ${f.num(c, 1)} mmol/L = ${f.num(toDh(c), 1)} °dH (${loc(v, RANGE_NAME[hardRange(c)])}).`, ` Hardness: ${f.num(c, 1)} mmol/L = ${f.num(toDh(c), 1)} °dH (${loc(v, RANGE_NAME[hardRange(c)])}).`);
  return t;
}

export function drawHardView(v: View, r: Rect, s: HardViewState): void {
  const lay = testLayout(r, 2, true);
  const t = lay.tiles;
  const waterItems = WATERS.map((id) => ({ id: `wa:${id}`, text: loc(v, WATER[id].tile), sel: id === s.id, image: id === 'mineral' ? 'sprudelwasser' : undefined, icon: (b: Rect) => drawDrop(v, b, WATER[id].c / 5) }));
  const expItems = (['eindampfen', 'seife', 'kocher'] as HardExp[]).map((id) => ({
    id: `he:${id}`,
    text: loc(v, EXP_NAME[id]),
    sel: id === s.exp,
    image: id === 'kocher' ? 'wasserkocher' : id === 'seife' ? 'seife' : id === 'eindampfen' ? 'dreifuss' : undefined,
    icon: (b: Rect) => expIcon(v, id, b),
  }));
  if (lay.narrow) {
    const h1 = Math.round(t.h * 0.6);
    drawTiles(v, { x: t.x, y: t.y, w: t.w, h: h1 }, waterItems, v.th.series[0]);
    drawTiles(v, { x: t.x, y: t.y + h1 + 6, w: t.w, h: t.h - h1 - 6 }, expItems, v.th.series[5]);
  } else {
    const w1 = Math.round((t.w - 16) * 0.68);
    drawTiles(v, { x: t.x, y: t.y, w: w1, h: t.h }, waterItems, v.th.series[0]);
    drawTiles(v, { x: t.x + w1 + 16, y: t.y, w: t.w - w1 - 16, h: t.h }, expItems, v.th.series[5]);
  }
  drawExperiment(v, lay.exp, s);
  drawSide(v, lay.side, sideSpec(v, s));
}

function expIcon(v: View, id: HardExp, b: Rect): void {
  if (id === 'eindampfen') drawWatchGlass(v, b.x + b.w / 2, b.y + b.h * 0.6, Math.min(b.w * 0.8, b.h * 1.6), 0, 0.8);
  else if (id === 'seife') drawBottle(v, b, mixColor(v.th.series[4]!, v.th.bg, 0.5));
  else drawKettle(v, b.x + b.w / 2, b.y + b.h, b.h, 0.6, 0.6, 0, 0);
}

function sideSpec(v: View, s: HardViewState): SideSpec {
  const accent = v.th.series[0]!;
  const lvl = hardRange(WATER[s.id].c);
  return {
    accent,
    question: T(v, `Wie viel Kalk ist in „${loc(v, WATER[s.id].name)}“ gelöst?`, `How much lime is dissolved in “${loc(v, WATER[s.id].name)}”?`),
    options: (['viel', 'etwas', 'kein'] as HardGuess[]).map((id) => ({ id, text: loc(v, HARD_GUESS_NAME[id]) })),
    guess: s.guess,
    ask: s.ask,
    done: hardDone(s),
    started: s.anim !== null || hardDone(s),
    hintIdle: s.exp === 'seife' ? T(v, 'Jetzt „Seife dazu“ antippen.', 'Now tap “Add soap”.') : T(v, 'Jetzt „Versuch starten“ antippen.', 'Now tap “Start experiment”.'),
    hintRun: s.exp === 'eindampfen' ? T(v, 'Das Wasser verdampft …', 'The water evaporates …') : T(v, 'Das Wasser kocht …', 'The water boils …'),
    warn: s.warn,
    result: { head: hardHead(v, s.id), right: hardRight(s.id), text: hardExplain(v, s) },
    scale: {
      colors: [mixColor(v.th.series[0]!, v.th.bg, 0.6), mixColor(v.th.series[3]!, v.th.bg, 0.55), mixColor(v.th.series[1]!, v.th.bg, 0.5)],
      words: [T(v, 'weich', 'soft'), T(v, 'mittel', 'medium'), T(v, 'hart', 'hard')],
      hit: lvl === 'weich' ? 0 : lvl === 'mittel' ? 1 : 2,
    },
  };
}

function drawExperiment(v: View, r: Rect, s: HardViewState): void {
  const accent = v.th.series[5]!;
  card(v, r, accent);
  const expName = loc(v, EXP_NAME[s.exp]).replace(/\u00AD/g, '');
  const y0 = cardTitle(v, r, `${expName}: ${loc(v, WATER[s.id].name)}`, accent, expName);
  clipTo(v, r, () => {
    const pad = 14;
    const area: Rect = { x: r.x + pad, y: y0, w: r.w - 2 * pad, h: r.y + r.h - y0 - 10 };
    const gaugeH = area.h > 220 ? 46 : 0;
    const noteText = s.exp === 'kocher' ? T(v, 'Heißer Kocher: nicht anfassen, Entkalker nicht einatmen.', 'Hot kettle: do not touch, do not breathe in descaler.') : s.exp === 'eindampfen' ? T(v, 'Brenner: Schutzbrille, Haare zurück.', 'Burner: goggles, tie hair back.') : T(v, 'Seifenlösung nicht in die Augen bringen.', 'Keep soap solution out of the eyes.');
    const noteH = area.h > 320 ? safetyNoteH(v, area.w, noteText) + 6 : 0;
    const scene: Rect = { x: area.x, y: area.y, w: area.w, h: area.h - gaugeH - noteH - (gaugeH ? 6 : 0) };
    if (s.exp === 'eindampfen') drawEvap(v, scene, s);
    else if (s.exp === 'seife') drawSoap(v, scene, s);
    else drawKettleScene(v, scene, s);
    if (gaugeH) drawGauge(v, { x: area.x, y: scene.y + scene.h + 6, w: area.w, h: gaugeH }, WATER[s.id].c, s.simple);
    if (noteH) safetyNote(v, area.x, area.y + area.h - noteH + 4, area.w, noteText);
  });
}

function drawEvap(v: View, r: Rect, s: HardViewState): void {
  const p = s.anim !== null ? ease(s.anim) : s.ran ? 1 : 0;
  const table = drawBench(v, r);
  // Dreifuß so groß, wie Höhe und Breite zulassen
  const th = Math.min((table - r.y) * 0.92, r.w * 0.82, 330);
  const cx = r.x + Math.max(r.w * 0.34, th * 0.42);
  const gw = th * 0.62;
  const burnerH = th * 0.5;
  const base = table - burnerH - 18;
  const g = v.g;
  const mg = residueMg(s.id);
  const tri = v.image('dreifuss');
  // Dreifuß mit Drahtnetz und Abdampfschale: Foto, Wasser und Kalkrand liegen in der Schale
  const photoTri = !!tri && tri.width > 0;
  if (photoTri) {
    // Füße auf dem Tisch, das Drahtnetz knapp über der Brennermündung
    const tw = (th * tri!.width) / tri!.height;
    const ty = table - th;
    g.drawImage(tri!, cx - tw / 2, ty, tw, th);
    // Öffnung der Schale (Anteile des Fotos 640 × 448): Mitte (316, 42), Halbachsen 120 × 15
    const k = tw / 640;
    const ex = cx - tw / 2 + 316 * k;
    const ey = ty + 40 * k;
    const w = 1 - p;
    g.save();
    if (w > 0.02) {
      g.fillStyle = withAlpha(waterColor(v), 0.8 * Math.min(1, w * 1.5));
      g.beginPath();
      g.ellipse(ex, ey, 112 * k * (0.5 + 0.5 * w), 13 * k * (0.5 + 0.5 * w), 0, 0, Math.PI * 2);
      g.fill();
    }
    if (p > 0.02 && mg >= 1) {
      const kk = Math.min(1, mg / 40) * p;
      g.strokeStyle = withAlpha(mixColor(milkColor(v), v.th.text, 0.15), 0.55 + 0.45 * kk);
      g.lineWidth = 1.5 + 4 * kk;
      g.beginPath();
      g.ellipse(ex, ey, 104 * k, 11 * k, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
    const burnImg = v.image('brenner');
    drawGasBurner(g, { x: cx, y: table, h: burnerH, theme: v.th, air: 0.7, flame: s.anim !== null ? burnerH * 0.24 : 0, time: v.time, hose: -1, image: burnImg });
  } else {
  // Dreifuß mit Drahtnetz
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(cx - gw * 0.42, base + 4);
  g.lineTo(cx + gw * 0.42, base + 4);
  g.moveTo(cx - gw * 0.36, base + 4);
  g.lineTo(cx - gw * 0.42, table);
  g.moveTo(cx + gw * 0.36, base + 4);
  g.lineTo(cx + gw * 0.42, table);
  g.stroke();
  g.restore();
  drawWatchGlass(v, cx, base, gw, 1 - p, (Math.min(1, mg / 40) * p));
  drawGasBurner(g, { x: cx, y: table, h: burnerH, theme: v.th, air: 0.7, flame: s.anim !== null ? burnerH * 0.24 : 0, time: v.time, hose: -1, image: v.image('brenner') });
  }
  const f = v.fmt;
  const tx = cx + gw * 0.55 + 6;
  const room = r.x + r.w - tx - 6;
  if (room >= 70) {
    const ml = (1 - p) * EVAP_ML;
    let ty = r.y + 8;
    ty += plate(v, T(v, `Wasser: ${f.num(ml, 0)} mL`, `water: ${f.num(ml, 0)} mL`), tx, ty, room, { weight: 650 }) + 6;
    if (p >= 1) {
      const txt = mg >= 1 ? T(v, `Kalkrand${s.simple ? '' : `: ${f.num(mg, 0)} mg`}`, `lime ring${s.simple ? '' : `: ${f.num(mg, 0)} mg`}`) : T(v, 'kein Rand', 'no ring');
      ty += plate(v, txt, tx, ty, room, { size: 13, weight: 700, color: mg >= 1 ? v.th.text : v.th.muted }) + 6;
    }
    if (!s.simple) plate(v, T(v, `${EVAP_ML} mL Probe (im Versuch nur ein paar mL; hier hochgerechnet)`, `${EVAP_ML} mL sample (in practice a few mL; scaled up here)`), tx, ty, room, { size: 11, color: v.th.muted });
  }
}

function drawSoap(v: View, r: Rect, s: HardViewState): void {
  const st = soapState(s.id, s.soap);
  const th = Math.min(r.h - 30, 210);
  const x = r.x + Math.min(r.w * 0.3, 130);
  const base = r.y + r.h - 6;
  const water = mixColor(waterColor(v), whiteColor(v), st.flakes * 0.35);
  const geo = drawTestTube(v.g, { x, y: base, h: th, theme: v.th, level: 0.45, liquid: water });
  const g = v.g;
  // Flocken (Kalkseife)
  if (st.flakes > 0.01) {
    g.save();
    g.fillStyle = withAlpha(whiteColor(v), 0.95);
    g.strokeStyle = withAlpha(v.th.text, 0.3);
    const n = Math.round(4 + 16 * st.flakes);
    for (let i = 0; i < n; i++) {
      const fx = x + (hash(i * 3.3) - 0.5) * geo.halfWidth * 1.6;
      const fy = geo.surface + 6 + hash(i * 7.7) * (base - geo.surface - 12);
      g.beginPath();
      g.ellipse(fx, fy, 2.5 + 2 * hash(i), 1.5, hash(i * 2) * 3, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.restore();
  }
  // Schaum obenauf
  if (st.foam > 0.01) {
    const fh = th * 0.3 * st.foam;
    g.save();
    for (let i = 0; i < 26; i++) {
      const bx = x + (hash(i * 5.1) - 0.5) * geo.halfWidth * 1.7;
      const by = geo.surface - hash(i * 2.9) * fh;
      g.beginPath();
      g.arc(bx, by, 2.5 + 3 * hash(i * 1.3), 0, Math.PI * 2);
      g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.6 : 0.85);
      g.fill();
      g.strokeStyle = withAlpha(v.th.text, 0.25);
      g.stroke();
    }
    g.restore();
  }
  // Seifenflasche mit Tropfen
  const soapImg = v.image('seife');
  if (soapImg && soapImg.width > 0) {
    const bh = 60;
    const bw = (bh * soapImg.width) / soapImg.height;
    g.drawImage(soapImg, x + geo.halfWidth + 14 + (40 - bw) / 2, geo.top - 34, bw, bh);
  } else drawBottle(v, { x: x + geo.halfWidth + 14, y: geo.top - 30, w: 40, h: 56 }, mixColor(v.th.series[4]!, v.th.bg, 0.5));
  if (s.anim !== null) {
    g.save();
    g.fillStyle = mixColor(v.th.series[4]!, v.th.bg, 0.3);
    const dy = geo.top + (geo.surface - geo.top) * s.anim;
    g.beginPath();
    g.arc(x, dy, 3, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  const f = v.fmt;
  const tx = x + geo.halfWidth + 70;
  if (tx < r.x + r.w - 60) {
    let ty = r.y + 14;
    ty += paragraph(v, T(v, `Tropfen Seifenlösung: ${st.drops}`, `drops of soap solution: ${st.drops}`), tx, ty, r.x + r.w - tx, { size: 13, weight: 650, maxH: 40 }) + 8;
    const obs = st.drops === 0 ? '–' : st.foam > 0 ? T(v, 'Schaum bleibt stehen', 'foam stays') : T(v, 'Flocken, kein Schaum', 'flakes, no foam');
    ty += paragraph(v, obs, tx, ty, r.x + r.w - tx, { size: 13, weight: 700, color: st.foam > 0 ? v.th.series[2] : st.drops ? v.th.series[1] : v.th.muted, maxH: 40 }) + 8;
    if (!s.simple) paragraph(v, T(v, `Schaum ab ${soapDrops(s.id)} Tropfen (10 mL Probe, je Portion ${SOAP_PORTION} Tropfen, höchstens ${SOAP_MAX * SOAP_PORTION}).`, `foam from ${soapDrops(s.id)} drops (10 mL sample, ${SOAP_PORTION} drops per portion, at most ${SOAP_MAX * SOAP_PORTION}).`), tx, Math.max(ty, r.y + 86), r.x + r.w - tx, { size: 11.5, color: v.th.muted, maxH: 60 });
  }
}

function drawKettleScene(v: View, r: Rect, s: HardViewState): void {
  // Literauswahl als Knöpfe oben
  const chipH = 30;
  const f = v.fmt;
  const chips = KETTLE_LITERS.map((l) => `${f.num(l, 0)} L`);
  const cw = Math.min(90, (r.w - 8 * (chips.length - 1)) / chips.length);
  label(v, T(v, 'Wie viel Wasser gekocht?', 'How much water boiled?'), r.x, r.y + 9, { size: 12, color: v.th.muted });
  KETTLE_LITERS.forEach((l, i) => {
    const c: Rect = { x: r.x + i * (cw + 8), y: r.y + 20, w: cw, h: chipH };
    const on = l === s.liters;
    const g = v.g;
    g.save();
    roundRect(g, c.x, c.y, c.w, c.h, 8);
    g.fillStyle = on ? withAlpha(v.th.series[5]!, v.th.dark ? 0.3 : 0.15) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = on ? v.th.series[5]! : withAlpha(v.th.text, 0.2);
    g.lineWidth = on ? 2 : 1;
    g.stroke();
    g.restore();
    label(v, chips[i]!, c.x + c.w / 2, c.y + c.h / 2, { size: 13, align: 'center', weight: on ? 700 : 500 });
    v.hit(`hl:${l}`, c, chips[i]);
  });
  const top = r.y + 20 + chipH + 10;
  const kh = Math.min(r.h - (top - r.y) - 6, 190);
  const kx = r.x + Math.min(r.w * 0.3, 120);
  const base = r.y + r.h - 4;
  const mg = scaleMg(s.id, s.liters);
  const descaling = s.animKind === 'descale' && s.anim !== null;
  const p = s.animKind === 'run' && s.anim !== null ? ease(s.anim) : s.ran ? 1 : 0;
  const frac = descaling ? scaleFrac(mg) * (1 - ease(s.anim ?? 0)) : s.descaled ? 0 : scaleFrac(mg) * p;
  const boiling = s.animKind === 'run' && s.anim !== null ? Math.sin(Math.PI * s.anim) : 0;
  const win = drawKettle(v, kx, base, kh, frac, s.descaled || descaling ? 0.4 : 0.75, boiling, v.time);
  if (descaling) drawBubbles(v, { x: win.x + 8, y: win.y + win.h * 0.4, w: win.w - 16, h: win.h * 0.55 }, 0.8, v.time, 31, v.still);
  // Foto der Heizplatte mit Kesselstein, sobald sich Kalk abgesetzt hat (Größe wächst mit der Menge)
  const scaleImg = v.image('kesselstein');
  if (scaleImg && scaleImg.width > 0 && p >= 1 && !s.descaled && mg > 0 && r.w > 330 && r.h > 150) {
    const ps = Math.min(76, r.h * 0.34);
    v.g.drawImage(scaleImg, r.x + r.w - ps - 4, r.y + r.h - ps - 4, ps, ps);
    label(v, T(v, 'Heizplatte', 'heating plate'), r.x + r.w - ps / 2 - 4, r.y + r.h - ps - 12, { size: 11, align: 'center', color: v.th.muted });
  }
  const tx = kx + kh * 0.5 + 14;
  if (tx < r.x + r.w - 60) {
    const txt = s.descaled || descaling
      ? T(v, 'mit Essig entkalkt', 'descaled with vinegar')
      : p >= 1
        ? mg >= 1000
          ? T(v, `Kesselstein: ${f.num(mg / 1000, 1)} g`, `scale: ${f.num(mg / 1000, 1)} g`)
          : T(v, `Kesselstein: ${f.num(mg, 0)} mg`, `scale: ${f.num(mg, 0)} mg`)
        : T(v, `${f.num(s.liters, 0)} L kochen`, `boil ${f.num(s.liters, 0)} L`);
    let ty = top + 6;
    ty += paragraph(v, txt, tx, ty, r.x + r.w - tx, { size: 13, weight: 700, maxH: 40 }) + 6;
    if (p >= 1 && !s.descaled && mg > 0) ty += paragraph(v, T(v, 'Entkalken: Essig hinein, es schäumt.', 'Descaling: add vinegar, it fizzes.'), tx, ty, r.x + r.w - tx, { size: 12, color: v.th.muted, maxH: 40 }) + 6;
    if (s.liters === 365 && !s.simple && p >= 1) paragraph(v, T(v, '365 L ≈ 1 L am Tag ein Jahr lang', '365 L ≈ 1 L a day for a year'), tx, Math.max(ty, top + 72), r.x + r.w - tx, { size: 11.5, color: v.th.muted, maxH: 36 });
  }
}

/** Härteskala weich – mittel – hart mit Marke (vertieft mit Zahlen) */
function drawGauge(v: View, r: Rect, c: number, simple: boolean): void {
  const g = v.g;
  const max = 5.5;
  const y = r.y + 16;
  const h = 12;
  const X = (m: number) => r.x + (r.w * Math.min(max, m)) / max;
  const parts: [number, number, string][] = [
    [0, SOFT_MAX, mixColor(v.th.series[0]!, v.th.bg, 0.55)],
    [SOFT_MAX, MEDIUM_MAX, mixColor(v.th.series[3]!, v.th.bg, 0.5)],
    [MEDIUM_MAX, max, mixColor(v.th.series[1]!, v.th.bg, 0.45)],
  ];
  g.save();
  for (const [a, b, col] of parts) {
    g.fillStyle = col;
    g.fillRect(X(a), y, X(b) - X(a), h);
  }
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.strokeRect(r.x, y, r.w, h);
  // Marke
  g.fillStyle = v.th.text;
  g.beginPath();
  g.moveTo(X(c), y - 1);
  g.lineTo(X(c) - 6, y - 10);
  g.lineTo(X(c) + 6, y - 10);
  g.closePath();
  g.fill();
  g.restore();
  const words: [number, string][] = [
    [SOFT_MAX / 2, T(v, 'weich', 'soft')],
    [(SOFT_MAX + MEDIUM_MAX) / 2, T(v, 'mittel', 'medium')],
    [(MEDIUM_MAX + max) / 2, T(v, 'hart', 'hard')],
  ];
  for (const [m, w] of words) label(v, w, X(m), y + h + 9, { size: 11.5, align: 'center', color: v.th.muted });
  if (!simple) {
    const txt = `${v.fmt.num(c, 1)} mmol/L · ${v.fmt.num(toDh(c), 1)} °dH`;
    const tw = measure(v, txt, 12, 700);
    const lx = Math.max(r.x, Math.min(r.x + r.w - tw, X(c) - tw / 2));
    label(v, txt, lx, r.y + 2, { size: 12, weight: 700, halo: true });
    // wird es eng (Handy), stehen die Grenzwerte im Balken statt neben „mittel“
    const tight = X(MEDIUM_MAX) - X(SOFT_MAX) < measure(v, words[1]![1], 11.5) + measure(v, v.fmt.num(MEDIUM_MAX, 1), 11) + 8;
    for (const m of [SOFT_MAX, MEDIUM_MAX]) label(v, v.fmt.num(m, 1), X(m), tight ? y + h / 2 + 0.5 : y + h + 9, { size: 11, align: 'center', color: tight ? v.th.text : v.th.muted });
  }
}
