/**
 * Ansicht „Chancen und Risiken“: Nanoprodukte (Sonnencreme, Sonnenspray,
 * Socken mit Nanosilber, Tennisschläger mit Nanoröhren, Schnelltest mit
 * Gold, Nanoröhren-Pulver in der Fabrik). Nutzen, wo die Teilchen sitzen und
 * wie sie in Körper oder Umwelt kommen; Bewertung als Ampel. Vertieft mit
 * den drei Faktoren als Balken (vereinfachtes Modell zum Üben).
 *
 * Feste Farben: Weiß/Schwarz für Glanzlichter und Schatten sowie Stoff- und Gerätefarben
 * (Gold, Salzgelb, Spektrum) sind bewusst nicht aus dem Theme, sie stellen Material dar.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, loc, paragraph, T, type View } from './common';
import { ampelColors, bar, drawAmpel, drawTiles, goldMetal, paleColor } from './devices';
import { PRODUCT, PRODUCTS, riskClass, riskRight, riskScore, type ProductId, type RiskGuess } from './model';
import { drawSide, testLayout, type SideSpec } from './scene-side';

export interface RiskViewState {
  id: ProductId;
  rated: boolean;
  anim: number | null;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export const RISK_NAME: Record<RiskGuess, { de: string; en: string }> = {
  gering: { de: 'gering', en: 'low' },
  pruefen: { de: 'genauer prüfen', en: 'check more closely' },
  hoch: { de: 'hoch: Schutz nötig', en: 'high: protection needed' },
};

const RISK_INDEX: Record<RiskGuess, number> = { gering: 0, pruefen: 1, hoch: 2 };

/** Produkt als Symbol */
export function productIcon(v: View, id: ProductId, b: Rect): void {
  const g = v.g;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const s = Math.min(b.w, b.h) * 0.42;
  const line = withAlpha(v.th.text, 0.55);
  g.save();
  g.lineWidth = 1.3;
  g.strokeStyle = line;
  if (id === 'sonnencreme') {
    roundRect(g, cx - s * 0.32, cy - s * 0.85, s * 0.64, s * 1.45, s * 0.12);
    g.fillStyle = mixColor(v.th.series[3]!, '#ffffff', 0.55);
    g.fill();
    g.stroke();
    g.fillStyle = mixColor(v.th.text, v.th.bg, 0.3);
    g.fillRect(cx - s * 0.18, cy + s * 0.6, s * 0.36, s * 0.3);
    g.fillStyle = v.th.series[3]!;
    g.beginPath();
    g.arc(cx, cy - s * 0.25, s * 0.17, 0, Math.PI * 2);
    g.fill();
  } else if (id === 'spray') {
    roundRect(g, cx - s * 0.3, cy - s * 0.55, s * 0.6, s * 1.4, s * 0.1);
    g.fillStyle = mixColor(v.th.series[0]!, '#ffffff', 0.5);
    g.fill();
    g.stroke();
    g.fillStyle = mixColor(v.th.text, v.th.bg, 0.3);
    g.fillRect(cx - s * 0.12, cy - s * 0.78, s * 0.24, s * 0.24);
    g.fillStyle = withAlpha(v.th.muted, 0.7);
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.arc(cx + s * (0.25 + 0.12 * (i % 3)), cy - s * (0.95 - 0.12 * Math.floor(i / 3)), 1.6, 0, Math.PI * 2);
      g.fill();
    }
  } else if (id === 'socken') {
    g.beginPath();
    g.moveTo(cx - s * 0.25, cy - s * 0.9);
    g.lineTo(cx + s * 0.2, cy - s * 0.9);
    g.lineTo(cx + s * 0.2, cy + s * 0.2);
    g.quadraticCurveTo(cx + s * 0.75, cy + s * 0.3, cx + s * 0.7, cy + s * 0.75);
    g.lineTo(cx - s * 0.05, cy + s * 0.75);
    g.quadraticCurveTo(cx - s * 0.3, cy + s * 0.6, cx - s * 0.25, cy + s * 0.2);
    g.closePath();
    g.fillStyle = mixColor(paleColor(v), '#ffffff', 0.4);
    g.fill();
    g.stroke();
    g.fillStyle = mixColor(v.th.muted, v.th.bg, 0.2);
    g.fillRect(cx - s * 0.25, cy - s * 0.9, s * 0.45, s * 0.2);
  } else if (id === 'schlaeger') {
    g.save();
    g.translate(cx, cy);
    g.rotate(-0.5);
    g.beginPath();
    g.ellipse(0, -s * 0.3, s * 0.42, s * 0.55, 0, 0, Math.PI * 2);
    g.fillStyle = withAlpha(v.th.text, 0.05);
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = mixColor(v.th.text, v.th.bg, 0.2);
    g.stroke();
    g.lineWidth = 0.7;
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    for (let k = -3; k <= 3; k++) {
      g.beginPath();
      g.moveTo(k * s * 0.11, -s * 0.8);
      g.lineTo(k * s * 0.11, s * 0.2);
      g.stroke();
    }
    g.fillStyle = mixColor(v.th.text, v.th.bg, 0.2);
    g.fillRect(-s * 0.06, s * 0.25, s * 0.12, s * 0.7);
    g.restore();
  } else if (id === 'schnelltest') {
    roundRect(g, cx - s * 0.95, cy - s * 0.32, s * 1.9, s * 0.64, s * 0.14);
    g.fillStyle = mixColor('#ffffff', v.th.muted, 0.1);
    g.fill();
    g.stroke();
    roundRect(g, cx - s * 0.2, cy - s * 0.14, s * 0.7, s * 0.28, 3);
    g.fillStyle = mixColor('#ffffff', v.th.muted, 0.25);
    g.fill();
    g.fillStyle = mixColor(v.th.series[1]!, goldMetal(v), 0.25);
    g.fillRect(cx + s * 0.05, cy - s * 0.12, s * 0.06, s * 0.24);
    g.fillRect(cx + s * 0.28, cy - s * 0.12, s * 0.06, s * 0.24);
    g.beginPath();
    g.arc(cx - s * 0.6, cy, s * 0.11, 0, Math.PI * 2);
    g.stroke();
  } else {
    g.beginPath();
    g.moveTo(cx - s * 0.8, cy + s * 0.7);
    g.quadraticCurveTo(cx, cy - s * 0.4, cx + s * 0.8, cy + s * 0.7);
    g.closePath();
    g.fillStyle = mixColor(v.th.text, v.th.bg, 0.15);
    g.fill();
    g.fillStyle = withAlpha(v.th.text, 0.35);
    for (let i = 0; i < 14; i++) {
      g.beginPath();
      g.arc(cx - s * 0.6 + s * 1.2 * ((i * 0.37) % 1), cy - s * (0.1 + 0.7 * ((i * 0.61) % 1)), 1.3, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

export function drawRiskView(v: View, r: Rect, s: RiskViewState): void {
  const lay = testLayout(r, 1, true);
  drawTiles(
    v,
    lay.tiles,
    PRODUCTS.map((id) => ({ id: `bp:${id}`, text: loc(v, PRODUCT[id].short), sel: id === s.id, image: PRODUCT[id].image, icon: (b: Rect) => productIcon(v, id, b) })),
    v.th.series[5],
  );
  drawExperiment(v, lay.exp, s);
  drawSide(v, lay.side, sideSpec(v, s));
}

function riskExplain(v: View, s: RiskViewState): string {
  const d = PRODUCT[s.id];
  let t = `${loc(v, d.why)} ${T(v, 'Vorsorge:', 'Precaution:')} ${loc(v, d.care)}`;
  if (!s.simple) {
    const sc = riskScore(s.id);
    t += T(v, ` Punkte: ${d.hazard} · ${d.release} · ${d.path} = ${sc} (bis 4 gering, bis 12 genauer prüfen, darüber hoch).`, ` Points: ${d.hazard} · ${d.release} · ${d.path} = ${sc} (up to 4 low, up to 12 check more closely, above that high).`);
  }
  return t;
}

function sideSpec(v: View, s: RiskViewState): SideSpec {
  const accent = v.th.series[5]!;
  const cols = ampelColors(v);
  const right = riskRight(s.id);
  return {
    accent,
    question: T(v, `${loc(v, PRODUCT[s.id].name)}: Wie hoch ist das Risiko für Mensch und Umwelt?`, `${loc(v, PRODUCT[s.id].name)}: how high is the risk for people and the environment?`),
    options: (['gering', 'pruefen', 'hoch'] as RiskGuess[]).map((id) => ({ id, text: loc(v, RISK_NAME[id]), swatch: cols[RISK_INDEX[id]] })),
    guess: s.guess,
    ask: s.ask,
    done: s.rated && s.anim === null,
    started: s.rated || s.anim !== null,
    hintIdle: T(v, 'Jetzt „Bewerten“ antippen.', 'Now tap “Assess”.'),
    hintRun: T(v, 'Wird bewertet …', 'Assessing …'),
    warn: s.warn,
    result: { swatch: cols[RISK_INDEX[right]], head: T(v, `Risiko: ${loc(v, RISK_NAME[right])}`, `Risk: ${loc(v, RISK_NAME[right])}`), right, text: riskExplain(v, s) },
  };
}

function drawExperiment(v: View, r: Rect, s: RiskViewState): void {
  const accent = v.th.series[5]!;
  const d = PRODUCT[s.id];
  card(v, r, accent);
  const y0 = cardTitle(v, r, loc(v, d.name), accent, loc(v, d.short));
  clipTo(v, r, () => {
    const pad = 14;
    const area: Rect = { x: r.x + pad, y: y0, w: r.w - 2 * pad, h: r.y + r.h - y0 - 10 };
    const done = s.rated && s.anim === null;
    const iconS = Math.min(110, area.h * 0.36, area.w * 0.28);
    productIcon(v, s.id, { x: area.x, y: area.y, w: iconS, h: iconS });
    const tx = area.x + iconS + 14;
    const tw = area.x + area.w - tx - (done ? 44 : 0);
    let y = area.y;
    const row = (head: string, text: string, color?: string) => {
      label(v, head, tx, y + 8, { size: 11.5, weight: 700, color: color ?? v.th.muted });
      y += 16;
      y += paragraph(v, text, tx, y, tw, { size: 12.5, maxH: 36 }) + 4;
    };
    row(T(v, 'Nano-Stoff', 'Nanomaterial'), loc(v, d.nano));
    row(T(v, 'Nutzen (Chance)', 'Benefit (opportunity)'), loc(v, d.benefit), v.th.series[2]);
    row(T(v, 'Wo sitzen die Teilchen?', 'Where are the particles?'), loc(v, d.where));
    if (done) drawAmpel(v, area.x + area.w - 18, area.y + 2, Math.min(90, iconS), RISK_INDEX[riskRight(s.id)]);
    // Weg in Körper und Umwelt
    const py = Math.max(y + 4, area.y + iconS + 8);
    const pathH = Math.min(70, area.y + area.h - py - (s.simple ? 0 : 76));
    if (pathH > 40) drawPath(v, { x: area.x, y: py, w: area.w, h: pathH }, s);
    if (!s.simple && area.y + area.h - (py + Math.max(pathH, 0)) > 70) drawFactors(v, { x: area.x, y: area.y + area.h - 72, w: area.w, h: 72 }, s, done);
  });
}

/** Weg: Produkt → Freisetzung → Haut, Lunge, Abwasser */
function drawPath(v: View, r: Rect, s: RiskViewState): void {
  const g = v.g;
  const d = PRODUCT[s.id];
  const routes: { key: string; text: string; on: boolean }[] = [
    { key: 'haut', text: T(v, 'Haut', 'skin'), on: s.id === 'sonnencreme' },
    { key: 'lunge', text: T(v, 'Lunge', 'lungs'), on: d.path === 3 },
    { key: 'wasser', text: T(v, 'Abwasser', 'waste water'), on: s.id === 'socken' },
  ];
  label(v, T(v, 'Weg in Körper oder Umwelt', 'Route into body or environment'), r.x, r.y + 7, { size: 11.5, weight: 700, color: v.th.muted });
  const n = routes.length;
  const gap = 8;
  const bw = (r.w - gap * (n - 1)) / n;
  routes.forEach((ro, i) => {
    const b: Rect = { x: r.x + i * (bw + gap), y: r.y + 18, w: bw, h: r.h - 20 };
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, 8);
    g.fillStyle = ro.on ? withAlpha(v.th.series[1]!, v.th.dark ? 0.25 : 0.12) : withAlpha(v.th.text, 0.03);
    g.fill();
    g.strokeStyle = ro.on ? v.th.series[1]! : withAlpha(v.th.text, 0.15);
    g.lineWidth = ro.on ? 1.8 : 1;
    g.stroke();
    g.restore();
    label(v, ro.text, b.x + b.w / 2, b.y + b.h / 2 - (ro.on ? 6 : 0), { size: 12.5, align: 'center', weight: ro.on ? 700 : 500, color: ro.on ? v.th.text : v.th.muted });
    if (ro.on) label(v, T(v, 'möglich', 'possible'), b.x + b.w / 2, b.y + b.h / 2 + 10, { size: 11, align: 'center', color: v.th.series[1] });
  });
  if (!routes.some((ro) => ro.on)) label(v, T(v, 'kaum ein Weg: fest gebunden', 'hardly any route: firmly bound'), r.x + r.w / 2, r.y + r.h + 2, { size: 11, align: 'center', color: v.th.series[2], weight: 650 });
}

/** drei Faktoren als Balken (vertieft) */
function drawFactors(v: View, r: Rect, s: RiskViewState, done: boolean): void {
  const d = PRODUCT[s.id];
  const rows: [string, number][] = [
    [T(v, 'Stoff (Gefährlichkeit)', 'substance (hazard)'), d.hazard],
    [T(v, 'Freisetzung', 'release'), d.release],
    [T(v, 'Aufnahmeweg', 'route'), d.path],
  ];
  const cols = ampelColors(v);
  rows.forEach(([name, val], i) => {
    const y = r.y + i * 24;
    bar(v, { x: r.x, y, w: r.w, h: 20 }, done ? val / 3 : 0, cols[val - 1]!, done ? `${name}: ${val} ${T(v, 'von', 'of')} 3` : `${name}: ?`);
  });
  if (done) {
    const sc = riskScore(s.id);
    label(v, `= ${sc} → ${loc(v, RISK_NAME[riskClass(sc)])}`, r.x + r.w - 4, r.y + 2 * 24 + 10, { size: 12, align: 'right', weight: 700 });
  }
}
