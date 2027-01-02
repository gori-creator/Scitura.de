/** Ansichten: Filterwand, Nierenkanälchen, Wasserbilanz, Dialyse, Haut. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chipRow, cover, curve, fit, frame, handle, L, label, loc, meter, num, paragraph, photo, photoRow, plate, slider, split, T, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { clipBox, disc, kidney, particle, skin, SKIN_SPOTS, SPOTS, SUB_COLOR, tag, TAU, TRACK, wayAt } from './draw';
import { bath, cooling, evaporated, flowOf, FOOD, HOURS, lack, left, MADE, OTHER, partOf, passes, PRIMARY, returns, SUBS, sugarDay, sugarLeft, sweatOf, THRESHOLD, tint, tipOk, urea, urine, type Solute } from './model';

export type Put = (x: Record<string, number | string | boolean>) => void;
const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const SUB_NAME = [L('Wasser', 'Water'), L('Salz', 'Salt'), L('Zucker', 'Sugar'), L('Harnstoff', 'Urea'), L('Eiweiß', 'Protein'), L('Blutzelle', 'Blood cell')] as const;
const size = (f: { narrow: boolean }): number => (f.narrow ? 14 : 15);

/* ---------- Filtern ---------- */
const PART = [
  { name: L('Nierenrinde', 'Cortex'), text: L('Hier liegen die Filterkörperchen, etwa eine Million in jeder Niere.', 'The filter bodies lie here, about one million in each kidney.') },
  { name: L('Nierenmark', 'Medulla'), text: L('Lange Kanälchen ziehen hindurch und geben Wasser und Salz ans Blut zurück.', 'Long tubules run through it and return water and salt to the blood.') },
  { name: L('Nierenbecken', 'Renal pelvis'), text: L('Hier sammelt sich der fertige Harn.', 'The finished urine collects here.') },
  { name: L('Harnleiter', 'Ureter'), text: L('Er führt den Harn zur Blase.', 'It carries the urine to the bladder.') },
  { name: L('Blutgefäße', 'Blood vessels'), text: L('Durch das rote Gefäß kommt das Blut, durch das blaue fließt es gereinigt zurück.', 'Blood arrives through the red vessel and flows back cleaned through the blue one.') },
] as const;
const SUB_WHY = [
  L('Wasser ist winzig und passt durch. Fast alles wird später zurückgeholt.', 'Water is tiny and fits through. Nearly all of it is taken back later.'),
  L('Salz ist im Wasser gelöst. Die kleinen Teilchen passen durch.', 'Salt is dissolved in the water. Its small particles fit through.'),
  L('Auch Zucker passt durch, obwohl der Körper ihn braucht. Er wird danach zurückgeholt.', 'Sugar fits through too although the body needs it. It is taken back afterwards.'),
  L('Harnstoff ist ein Abfallstoff aus dem Abbau von Eiweiß. Er passt durch.', 'Urea is a waste product from the breakdown of protein. It fits through.'),
  L('Eiweiße sind zu groß. Sie bleiben im Blut.', 'Proteins are too large. They stay in the blood.'),
  L('Blutzellen sind viel größer als die Poren. Sie bleiben im Blut.', 'Blood cells are much larger than the pores. They stay in the blood.'),
] as const;
export function drawFilter(v: PanelView, r: Rect, part: number, sel: number, tips: string): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.6, 0.52);
  const [blue, red, green] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!];
  card(v, a, red);
  const y = cardTitle(v, a, T(v, 'Was passt durch die Filterwand?', 'What fits through the filter wall?'), red);
  const q: Rect = { x: a.x + 10, y, w: a.w - 20, h: a.y + a.h - 10 - y };
  const R = Math.min(q.w * 0.3, q.h * 0.49);
  const cx = q.x + q.w - R - 2;
  const cy = q.y + q.h / 2;
  const z = kidney(v, { x: q.x, y: q.y, w: q.w - 2 * R - 14, h: q.h });
  const from = { x: z.x + z.w * 0.72, y: z.y + z.h * 0.2 };
  const k = R * 0.05;
  const time = v.still ? 2.2 : v.time;
  zoomCircle(
    v,
    cx,
    cy,
    R,
    (box) => {
      g.fillStyle = '#f6dfa8';
      g.fillRect(box.x, box.y, box.w, R);
      g.fillStyle = v.th.dark ? '#2c4250' : '#e9f4f8';
      g.fillRect(box.x, cy, box.w, R);
      SUBS.forEach((s, j) => {
        const answered = !v.hide && tipOk(tips, j) !== null;
        const through = answered && passes(s);
        const n = s === 'zelle' ? 2 : s === 'eiweiss' ? 4 : 6;
        const rnd = seededRandom(20 + j);
        for (let i = 0; i < n; i++) {
          const [u0, u1, pore] = [rnd(), rnd(), Math.floor(rnd() * 7)];
          if (through) {
            // Weg durch eine Pore: oben breit verteilt, an der Wand in der Lücke
            const t = (i / n + time * 0.11 + u0 * 0.1) % 1;
            const py = (t * 1.9 - 0.9) * R;
            const slot = ((pore - 3) * 2 * R) / 8;
            particle(v, s, cx + slot + (u1 - 0.5) * R * 0.5 * Math.min(1, Math.abs(py / R) * 1.8), cy + py, k, i);
          } else {
            const big = s === 'zelle' ? 0.24 : s === 'eiweiss' ? 0.12 : 0.06;
            const px = ((i + u0 * 0.7) / n + time * 0.03) % 1;
            const py = -(0.09 + big + (s === 'zelle' ? 0.3 * (i % 2) + 0.06 : u1 * (0.72 - big)));
            particle(v, s, cx + (px * 2.3 - 1.15) * R, cy + py * R + Math.sin(time * 1.5 + i * 2 + j) * k * 0.6, k, i);
          }
        }
      });
      // Wand: Fußfortsätze mit Lücken
      for (let i = -4; i <= 4; i++) {
        const wx = cx + ((i + 0.5) * 2 * R) / 8 - R / 8;
        const w = R * 0.19;
        roundRect(g, wx - w / 2 + R / 8, cy - R * 0.045, w, R * 0.09, R * 0.04);
        g.fillStyle = '#b4605a';
        g.fill();
        g.strokeStyle = '#7f332f';
        g.lineWidth = 1.5;
        g.stroke();
      }
    },
    from,
  );
  const pw = Math.min(R * 1.2, 150);
  plate(v, { x: cx - pw / 2, y: cy - R + 5, w: pw, h: 22 }, T(v, 'Blut', 'blood'), red, 13);
  plate(v, { x: cx - pw / 2, y: cy + R - 27, w: pw, h: 22 }, T(v, 'Primärharn', 'primary urine'), blue, 13);
  SPOTS.forEach(([ux, uy], i) => {
    const [x, y2] = [z.x + ux * z.w, z.y + uy * z.h];
    tag(v, x, y2, String(i + 1), part === i, v.th.series[4]!, f.narrow ? 10 : 12);
    v.hit(`teil-${i}`, { x: x - 17, y: y2 - 17, w: 34, h: 34 }, v.hide ? String(i + 1) : loc(v, PART[i]!.name));
  });

  const ok = sel >= 0 ? tipOk(tips, sel) : null;
  card(v, b, ok === null || v.hide ? undefined : ok ? green : red);
  const done = SUBS.filter((_, i) => tipOk(tips, i) !== null).length;
  const y1 = cardTitle(v, b, T(v, `Dein Tipp: ${done} von 6`, `Your guess: ${done} of 6`), blue);
  const [x, w] = [b.x + 14, b.w - 28];
  let ty = y1 + chipRow(v, x, y1, w, SUB_NAME.map((name, i) => {
    const t = v.hide ? null : tipOk(tips, i);
    const mark = t === null ? '' : t ? ' ✓' : ' ✗';
    return { id: `stoff-${i}`, name: L(name.de + mark, name.en + mark), on: sel === i, color: t === null ? blue : t ? green : red };
  }), 3) + 12;
  if (sel >= 0) {
    const s = SUBS[sel]!;
    const ph = f.narrow ? 46 : 62;
    roundRect(g, x, ty, w, ph, 10);
    g.fillStyle = withAlpha(v.th.text, 0.045);
    g.fill();
    particle(v, s, x + 34, ty + ph / 2, s === 'zelle' ? 5.2 : s === 'eiweiss' ? 7 : 11, 0.3);
    label(v, loc(v, SUB_NAME[sel]!), x + 72, ty + ph / 2, { size: 16, weight: 700 });
    ty += ph + 9;
    const tip = tips[sel];
    ty +=
      chipRow(v, x, ty, w, [
        { id: 'tipp-j', name: L('passt durch', 'fits through'), on: tip === 'j', color: blue },
        { id: 'tipp-n', name: L('bleibt im Blut', 'stays in the blood'), on: tip === 'n', color: blue },
      ], 2) + 12;
  }
  const say =
    part >= 0
      ? v.hide
        ? T(v, `Wie heißt Teil ${part + 1} und welche Aufgabe hat er?`, `What is part ${part + 1} called and what does it do?`)
        : `${loc(v, PART[part]!.name)}: ${loc(v, PART[part]!.text)}`
      : sel < 0
        ? T(v, 'Wähle einen Stoff oder tippe eine Nummer an der Niere an.', 'Choose a substance or tap a number on the kidney.')
        : v.hide
          ? T(v, 'Vergleiche die Größe des Teilchens mit den Lücken in der Wand.', 'Compare the size of the particle with the gaps in the wall.')
          : ok === null
            ? done === 0
              ? T(v, 'Passt dieses Teilchen durch die Lücken? Tippe eine Nummer an der Niere an, um ihre Teile kennenzulernen.', 'Does this particle fit through the gaps? Tap a number on the kidney to learn its parts.')
              : T(v, 'Passt dieses Teilchen durch die Lücken?', 'Does this particle fit through the gaps?')
            : `${ok ? T(v, 'Richtig.', 'Correct.') : T(v, 'Nein.', 'No.')} ${loc(v, SUB_WHY[sel]!)}`;
  ty += paragraph(v, say, x, ty, w, { size: size(f), maxH: b.y + b.h - ty - 6 }) + 10;
  if (!v.hide && done === 6 && part < 0) paragraph(v, T(v, 'Die Filterwand trennt nach Größe, nicht nach nützlich und schädlich.', 'The filter wall sorts by size, not by useful and harmful.'), x, ty, w, { size: size(f), weight: 650, maxH: Math.max(0, b.y + b.h - ty - 6), draw: b.y + b.h - ty > 44 });
}

/* ---------- Zurückholen ---------- */
const WAY = [
  { name: L('Gewundener Anfang', 'Coiled first part'), text: L('Hier geht das meiste zurück ins Blut: zwei Drittel von Wasser und Salz und der ganze Zucker.', 'Most goes back to the blood here: two thirds of the water and salt and all the sugar.') },
  { name: L('Schleife abwärts', 'Loop going down'), text: L('Im Mark ist die Umgebung salzig. Wasser strömt aus dem Kanälchen heraus.', 'The surroundings in the medulla are salty. Water flows out of the tubule.') },
  { name: L('Schleife aufwärts', 'Loop going up'), text: L('Diese Wand hält Wasser zurück. Salz wird hinausgepumpt.', 'This wall holds water back. Salt is pumped out.') },
  { name: L('Gewundenes Ende', 'Coiled last part'), text: L('Noch mehr Salz und Wasser gehen zurück ins Blut.', 'More salt and water go back to the blood.') },
  { name: L('Sammelrohr', 'Collecting duct'), text: L('Hier wird eingestellt, wie viel Wasser im Körper bleibt. Übrig bleibt der Harn.', 'How much water stays in the body is adjusted here. What remains is urine.') },
] as const;
const SOLUTES: readonly { id: Solute; name: (typeof SUB_NAME)[number] }[] = [
  { id: 'wasser', name: SUB_NAME[0] },
  { id: 'zucker', name: SUB_NAME[2] },
  { id: 'salz', name: SUB_NAME[1] },
  { id: 'harnstoff', name: SUB_NAME[3] },
];
export function drawNephron(v: PanelView, r: Rect, at: number, sugar: number, put: Put): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.5);
  const [blue, orange] = [v.th.series[0]!, v.th.series[3]!];
  const i = partOf(at);
  card(v, a, blue);
  const y = cardTitle(v, a, at <= 0 ? T(v, 'Start: Das Blut ist gefiltert', 'Start: the blood is filtered') : at >= 100 ? T(v, 'Ziel: fertiger Harn', 'End: finished urine') : v.hide ? T(v, `Abschnitt ${i + 1}`, `Section ${i + 1}`) : loc(v, WAY[i]!.name), blue);
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 8 - y };
  const X = (u: number) => q.x + u * q.w;
  const Y = (u: number) => q.y + u * q.h;
  const s = Math.min(q.w / 400, q.h / 380, 1.15);
  const time = v.still ? 0.6 : v.time;
  clipBox(v, q, () => {
    const rind = Y(0.375);
    g.fillStyle = '#eda99a';
    g.fillRect(q.x, q.y, q.w, q.h);
    const mark = g.createLinearGradient(0, rind, 0, q.y + q.h);
    mark.addColorStop(0, '#d98478');
    mark.addColorStop(1, '#a9443f');
    g.fillStyle = mark;
    g.fillRect(q.x, rind, q.w, q.h);
    const rnd = seededRandom(3);
    g.lineWidth = 1.2;
    for (let n = 0; n < 60; n++) {
      const px = X(rnd());
      g.strokeStyle = 'rgba(120,30,30,0.16)';
      g.beginPath();
      g.moveTo(px, rind + rnd() * 30);
      g.lineTo(px + (rnd() - 0.5) * 20, q.y + q.h);
      g.stroke();
    }
    const path = (lo = 0, hi = 100) => {
      g.beginPath();
      for (const p of TRACK) if (p.at >= lo && p.at <= hi) g.lineTo(X(p.x), Y(p.y));
    };
    g.lineCap = 'round';
    g.lineJoin = 'round';
    // Netz der Blutgefäße um das Kanälchen
    for (const [lw, c, off] of [
      [4.5, '#c4302c', -17],
      [4.5, '#3d63b8', 17],
    ] as const) {
      g.strokeStyle = c;
      g.lineWidth = lw * s;
      g.beginPath();
      TRACK.forEach((p, n) => {
        const p2 = TRACK[Math.min(TRACK.length - 1, n + 1)]!;
        const p1 = TRACK[Math.max(0, n - 1)]!;
        const [dx, dy] = [X(p2.x) - X(p1.x), Y(p2.y) - Y(p1.y)];
        const d = Math.hypot(dx, dy) || 1;
        const m = (off + Math.sin(n * 0.9) * 2.5) * s;
        if (p.at > 1 && p.at < 99) g.lineTo(X(p.x) - (dy / d) * m, Y(p.y) + (dx / d) * m);
      });
      g.stroke();
    }
    path();
    g.strokeStyle = '#7d3f2d';
    g.lineWidth = 23 * s;
    g.stroke();
    g.strokeStyle = '#f3d2b4';
    g.lineWidth = 20 * s;
    g.stroke();
    // Inhalt: wird mit dem Wasserentzug gelber
    for (let n = 0; n < 25; n++) {
      const lo = n * 4;
      path(lo - 0.5, lo + 4.5);
      const c = 1 - left('wasser', lo + 2);
      g.strokeStyle = `rgb(${Math.round(250 - 20 * c)},${Math.round(240 - 60 * c ** 3)},${Math.round(205 - 165 * c ** 2)})`;
      g.lineWidth = 11 * s;
      g.stroke();
    }
    // Filterkörperchen: Kapsel mit Gefäßknäuel
    const [kx, ky, kr] = [X(0.14), Y(0.2), Math.min(34 * s, q.h * 0.15)];
    disc(g, kx, ky, kr + 3, '#7d3f2d');
    disc(g, kx, ky, kr, '#faf0cd');
    g.strokeStyle = '#c4302c';
    g.lineWidth = 7 * s;
    for (const d of [-9, 9]) {
      g.beginPath();
      g.moveTo(q.x - 6, ky + d * s * 1.6);
      g.lineTo(kx - kr * 0.5, ky + d * s * 0.7);
      g.stroke();
    }
    g.lineWidth = 6.5 * s;
    g.beginPath();
    for (let n = 0; n <= 90; n++) {
      const u = (n / 90) * TAU * 5;
      const d = kr * (0.4 + 0.24 * Math.sin(u * 1.37));
      g.lineTo(kx - kr * 0.08 + Math.cos(u) * d, ky + Math.sin(u) * d);
    }
    g.stroke();
    g.strokeStyle = '#ef7d72';
    g.lineWidth = 1.8 * s;
    g.stroke();
    // zurückgeholte Teilchen wandern an der Stelle des Tropfens hinaus
    const h = wayAt(at);
    const near = TRACK.filter((p) => Math.abs(p.at - at) < 9);
    SOLUTES.forEach((o, j) => {
      if (v.hide || !returns(o.id, at, sugar)) return;
      for (let n = 0; n < 5; n++) {
        const p = near[Math.floor(((n * 0.37 + j * 0.21) % 1) * near.length)]!;
        const u = (time * 0.5 + n / 5 + j * 0.13) % 1;
        const an = n * 2.1 + j * 1.3;
        const d = (4 + u * 19) * s;
        g.globalAlpha = Math.min(1, (1 - u) * 2.4);
        particle(v, o.id, X(p.x) + Math.cos(an) * d, Y(p.y) + Math.sin(an) * d, 6.2 * s, an);
      }
      g.globalAlpha = 1;
    });
    // Tropfen zum Ziehen
    const [hx, hy] = [X(h.x), Y(h.y)];
    const rr = 15 * Math.max(0.85, s);
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.45)';
    g.shadowBlur = 7;
    g.beginPath();
    g.moveTo(hx, hy - rr * 1.5);
    g.bezierCurveTo(hx + rr * 0.5, hy - rr * 0.75, hx + rr, hy - rr * 0.2, hx + rr, hy + rr * 0.2);
    g.arc(hx, hy + rr * 0.2, rr, 0, Math.PI);
    g.bezierCurveTo(hx - rr, hy - rr * 0.2, hx - rr * 0.5, hy - rr * 0.75, hx, hy - rr * 1.5);
    g.closePath();
    g.fillStyle = '#2f86d6';
    g.fill();
    g.restore();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2.5;
    g.stroke();
    disc(g, hx - rr * 0.35, hy + rr * 0.05, rr * 0.2, 'rgba(255,255,255,0.75)');
    const pw = f.narrow ? 54 : 66;
    plate(v, { x: q.x + q.w * 0.635, y: rind - 26, w: pw, h: 22 }, T(v, 'Rinde', 'cortex'), v.th.muted, 12.5);
    plate(v, { x: q.x + q.w * 0.635, y: rind + 5, w: pw, h: 22 }, T(v, 'Mark', 'medulla'), v.th.muted, 12.5);
    if (!v.hide) plate(v, { x: q.x + 5, y: ky + kr + 7, w: Math.min(q.w * 0.3, 128), h: 22 }, T(v, 'Filterkörperchen', 'filter body'), v.th.muted, 12.5);
  });
  v.grab('ort', q, (x2, y2) => {
    // nur in der Nähe suchen, damit der Tropfen nicht zwischen den Schlingen springt
    let best = Infinity;
    let to = at;
    for (const p of TRACK) {
      if (Math.abs(p.at - at) > 26) continue;
      const d = Math.hypot(X(p.x) - x2, Y(p.y) - y2);
      if (d < best) [best, to] = [d, p.at];
    }
    put({ ort: Math.round(to) });
  });

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Noch im Kanälchen', 'Still in the tubule'), blue);
  const [x, w] = [b.x + 14, b.w - 28];
  let ty = y1 + 2;
  const step = f.narrow ? 33 : 38;
  for (const o of SOLUTES) {
    const share = left(o.id, at, sugar);
    const text = o.id === 'wasser' ? `${num(PRIMARY * share, v.lang, PRIMARY * share < 10 ? 1 : 0)} L` : o.id === 'zucker' ? `${num(sugarDay(sugar) * share, v.lang, 0)} g` : `${num(100 * share, v.lang, 0)} %`;
    meter(v, x, ty, w, loc(v, o.name), text, v.hide ? null : share, SUB_COLOR[o.id]);
    ty += step;
  }
  ty += 4;
  slider(v, { x, y: ty, w, h: 40 }, { id: 'g', text: T(v, 'Blutzucker', 'Blood sugar'), value: `${num(sugar, v.lang, 0)} mg/dL`, min: 80, max: 350, x: sugar, color: orange, set: (n) => put({ g: Math.round(n / 10) * 10 }) });
  ty += 50;
  const say = v.hide
    ? T(v, 'Welche Stoffe gehen hier zurück ins Blut?', 'Which substances go back to the blood here?')
    : sugar > THRESHOLD && at > 20
      ? T(v, `Über etwa ${THRESHOLD} mg/dL schafft das Kanälchen nicht allen Zucker. ${num(100 * sugarLeft(sugar), 'de', 0)} % bleiben im Harn.`, `Above about ${THRESHOLD} mg/dL the tubule cannot take back all the sugar. ${num(100 * sugarLeft(sugar), 'en', 0)}% stay in the urine.`)
      : at <= 0
        ? T(v, 'Jeden Tag werden etwa 180 L gefiltert. Zieh den Tropfen durch das Kanälchen.', 'About 180 L are filtered every day. Drag the drop through the tubule.')
        : at >= 100
          ? T(v, 'Von 180 L bleiben etwa 1,5 L Harn. Rund 99 % des Wassers sind wieder im Blut.', 'About 1.5 L of urine remain of 180 L. Around 99% of the water is back in the blood.')
          : loc(v, WAY[i]!.text);
  ty += paragraph(v, say, x, ty, w, { size: size(f), maxH: b.y + b.h - ty - 6 }) + 10;
  const ph = b.y + b.h - ty - 12;
  if (ph > 80) photo(v, v.hide ? 'nierenmodell' : at >= 100 ? 'urinprobe' : at > 35 && sugar <= THRESHOLD ? 'salz' : 'zuckerwuerfel', { x, y: ty, w, h: Math.min(ph, 150) });
}

/* ---------- Trinken und Schwitzen ---------- */
/** Harnbecher aus dem Foto; `u` Liter am Tag bestimmt Füllhöhe und Farbtiefe */
function cup(v: PanelView, r: Rect, u: number | null): void {
  const g = v.g;
  const img = v.image('urinprobe');
  const k = Math.min(r.w, r.h);
  const [x, y] = [r.x + (r.w - k) / 2, r.y + (r.h - k) / 2];
  if (!img) return;
  g.drawImage(img, x, y, k, k);
  // Innenraum: Glas aus dem leeren Teil des Fotos, darüber die Flüssigkeit in der passenden Höhe
  const [x0, x1, top, bottom] = [0.16, 0.84, 0.33, 0.95];
  const [iw, ih] = [img.width, img.height];
  const shape = () => {
    g.beginPath();
    g.moveTo(x + 0.135 * k, y + 0.3 * k);
    g.lineTo(x + 0.865 * k, y + 0.3 * k);
    g.lineTo(x + 0.825 * k, y + 0.9 * k);
    g.quadraticCurveTo(x + 0.82 * k, y + 0.955 * k, x + 0.74 * k, y + 0.96 * k);
    g.lineTo(x + 0.26 * k, y + 0.96 * k);
    g.quadraticCurveTo(x + 0.18 * k, y + 0.955 * k, x + 0.175 * k, y + 0.9 * k);
    g.closePath();
  };
  g.save();
  shape();
  g.clip();
  g.fillStyle = v.th.dark ? '#c3ccd3' : '#eef3f5';
  g.fillRect(x, y + top * k, k, k);
  const share = u === null ? 0.5 : clamp(u / 4, 0.16, 1);
  const level = top + 0.04 + (1 - share) * (bottom - top - 0.1);
  g.drawImage(img, x0 * iw, 0.45 * ih, (x1 - x0) * iw, 0.5 * ih, x + 0.13 * k, y + level * k, 0.74 * k, (bottom + 0.01 - level) * k);
  // mehr Wasser macht die Farbe heller
  const pale = u === null ? 0.5 : 1 - tint(u);
  g.fillStyle = withAlpha('#fffbe0', pale * 0.85);
  g.fillRect(x, y + level * k, k, k);
  if (u !== null && pale < 0.4) {
    g.fillStyle = withAlpha('#c77700', (0.4 - pale) * 0.85);
    g.fillRect(x, y + level * k, k, k);
  }
  g.restore();
  shape();
  g.strokeStyle = 'rgba(120,135,145,0.55)';
  g.lineWidth = 1.5;
  g.stroke();
}
export function drawBalance(v: PanelView, r: Rect, drink: number, sweat: number, put: Put): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.54, 0.47);
  const [blue, red, orange] = [v.th.series[0]!, v.th.series[1]!, v.th.series[3]!];
  const u = urine(drink, sweat);
  const miss = lack(drink, sweat);
  card(v, a, miss > 0.001 && !v.hide ? red : blue);
  const y = cardTitle(v, a, v.hide ? T(v, 'Wie viel Harn entsteht?', 'How much urine forms?') : miss > 0.001 ? T(v, 'Dem Körper fehlt Wasser', 'The body lacks water') : T(v, 'Hinein und hinaus', 'In and out'), blue);
  const q: Rect = { x: a.x + 12, y, w: a.w - 24, h: a.y + a.h - 12 - y };
  const half = (q.w - 14) / 2;
  // Gläser zu je einem Viertelliter
  const n = drink / 0.25;
  const cols = 4;
  const gh = q.h - 24;
  const gw = Math.min(half / cols, gh / 4);
  const gx = q.x + (half - gw * cols) / 2;
  const img = v.image('wasserglas');
  for (let i = 0; i < 16; i++) {
    const [px, py] = [gx + (i % cols) * gw, q.y + (gh - gw * 4) / 2 + Math.floor(i / cols) * gw];
    g.save();
    g.globalAlpha = i < Math.ceil(n - 1e-6) ? (n - i < 1 ? 0.55 : 1) : 0.13;
    if (img) g.drawImage(img, px + 1, py + 1, gw - 2, gw - 2);
    else {
      roundRect(g, px + gw * 0.2, py + gw * 0.15, gw * 0.6, gw * 0.7, 3);
      g.fillStyle = '#9cc8e4';
      g.fill();
    }
    g.restore();
  }
  label(v, T(v, `${num(drink, 'de', 2)} L getrunken`, `${num(drink, 'en', 2)} L drunk`), q.x + half / 2, q.y + q.h - 8, { size: fit(v, `${num(drink, v.lang, 2)} L getrunken`, 14, half, 650), weight: 650, align: 'center' });
  const rx = q.x + half + 14;
  const hh = (q.h - 52) * 0.4;
  cover(v, 'haut-schweiss', { x: rx, y: q.y, w: half, h: hh }, 9);
  // ohne Schwitzen verdeckt ein Schleier die Tropfen
  if (sweat < 2) {
    roundRect(g, rx, q.y, half, hh, 9);
    g.fillStyle = withAlpha(v.th.dark ? '#1a2331' : '#f2f5fa', 0.78 * (1 - sweat / 2));
    g.fill();
  }
  const st = T(v, `${num(sweat, 'de', 2)} L Schweiß`, `${num(sweat, 'en', 2)} L sweat`);
  label(v, st, rx + half / 2, q.y + hh + 13, { size: fit(v, st, 14, half, 650), weight: 650, align: 'center' });
  const cy = q.y + hh + 28;
  cup(v, { x: rx, y: cy, w: half, h: q.y + q.h - 22 - cy }, v.hide ? null : u);
  const ut = v.hide ? T(v, '? L Harn', '? L urine') : T(v, `${num(u, 'de', 2)} L Harn`, `${num(u, 'en', 2)} L urine`);
  label(v, ut, rx + half / 2, q.y + q.h - 8, { size: fit(v, ut, 14, half, 700), weight: 700, align: 'center' });

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Ein Tag im Gleichgewicht', 'One day in balance'), blue);
  const [x, w] = [b.x + 14, b.w - 28];
  slider(v, { x, y: y1, w, h: 40 }, { id: 'tr', text: T(v, 'Trinken', 'Drinking'), value: `${num(drink, v.lang, 2)} L`, min: 0.5, max: 4, x: drink, color: blue, set: (k) => put({ tr: Math.round(k * 4) / 4 }) });
  slider(v, { x, y: y1 + 44, w, h: 40 }, { id: 'sw', text: T(v, 'Schwitzen', 'Sweating'), value: `${num(sweat, v.lang, 2)} L`, min: 0, max: 2, x: sweat, color: orange, set: (k) => put({ sw: Math.round(k * 4) / 4 }) });
  let ty = y1 + 96;
  const top = 5.4;
  const bar = (name: string, parts: readonly (readonly [number, string, string])[]) => {
    const sum = parts.reduce((s, p) => s + p[0], 0);
    label(v, name, x, ty + 7, { size: 13.5, weight: 650 });
    label(v, v.hide ? '?' : `${num(sum, v.lang, 2)} L`, x + w, ty + 7, { size: 13.5, weight: 700, align: 'right' });
    let px = x;
    for (const [val, color, text] of parts) {
      const bw = (val / top) * w;
      if (bw <= 0) continue;
      g.fillStyle = color;
      g.fillRect(px, ty + 18, Math.max(1, bw - 1.5), 24);
      if (bw > 30) label(v, text, px + bw / 2, ty + 30.5, { size: fit(v, text, 12, bw - 4, 650), weight: 650, align: 'center', color: '#ffffff' });
      px += bw;
    }
    ty += 52;
  };
  bar(T(v, 'Hinein', 'In'), [
    [drink, '#2568ad', T(v, 'Trinken', 'drinks')],
    [FOOD + MADE, '#1b7f5d', T(v, 'Nahrung', 'food')],
  ]);
  if (!v.hide)
    bar(T(v, 'Hinaus', 'Out'), [
      [u, '#8a6a00', T(v, 'Harn', 'urine')],
      [sweat, '#b85a12', T(v, 'Schweiß', 'sweat')],
      [OTHER, '#67748a', T(v, 'Atem u. a.', 'breath etc.')],
    ]);
  const say = v.hide
    ? T(v, 'Berechne den Harn: Trinken minus Schweiß, mindestens aber 0,7 L.', 'Calculate the urine: drinking minus sweat, but at least 0.7 L.')
    : miss > 0.001
      ? T(v, `Es fehlen ${num(miss, 'de', 2)} L. Mindestens etwa 0,7 L Harn sind nötig, um Abfallstoffe loszuwerden. Ein Hormon meldet der Niere, Wasser zu sparen.`, `${num(miss, 'en', 2)} L are missing. At least about 0.7 L of urine is needed to get rid of waste. A hormone tells the kidney to save water.`)
      : u > 2.2
        ? T(v, 'Viel Wasser: Die Niere gibt mehr Harn ab. Er ist hell, weil die Farbstoffe stark verdünnt sind.', 'Much water: the kidney releases more urine. It is pale because the pigments are strongly diluted.')
        : T(v, 'Die Niere gleicht aus. Weniger Wasser bedeutet weniger und dunkleren Harn.', 'The kidney balances. Less water means less and darker urine.');
  paragraph(v, say, x, ty + 2, w, { size: size(f), maxH: b.y + b.h - ty - 8 });
}

/* ---------- Dialyse ---------- */
export function drawDialysis(v: PanelView, r: Rect, t: number, fresh: boolean, put: Put): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.55, 0.47);
  const [blue, green, violet] = [v.th.series[0]!, v.th.series[2]!, v.th.series[4]!];
  card(v, a, violet);
  const y = cardTitle(v, a, T(v, 'Harnstoff wandert durch die Membran', 'Urea passes through the membrane'), violet, T(v, 'Harnstoff wandert', 'Urea passes over'));
  const q: Rect = { x: a.x + 10, y, w: a.w - 20, h: a.y + a.h - 10 - y };
  const R = Math.min(q.w * 0.31, q.h * 0.49);
  const cx = q.x + q.w - R - 2;
  const cy = q.y + q.h / 2;
  const pk = Math.min((q.w - 2 * R - 12) / 384, q.h / 512);
  const pr: Rect = { x: q.x, y: cy - 256 * pk, w: 384 * pk, h: 512 * pk };
  photo(v, 'dialysegeraet', pr);
  const time = v.still ? 1.4 : v.time;
  // im Aufgabenmodus bleibt das Bild beim Anfang
  const seen = v.hide ? 0 : t;
  zoomCircle(
    v,
    cx,
    cy,
    R,
    (box) => {
      g.fillStyle = '#f6dfa8';
      g.fillRect(box.x, box.y, R, box.h);
      g.fillStyle = v.th.dark ? '#284152' : '#e3f1f8';
      g.fillRect(cx, box.y, R, box.h);
      const k = R * 0.055;
      const rnd = seededRandom(8);
      // Strömung: Blut nach unten, Spülflüssigkeit nach oben
      for (let i = 0; i < 3; i++) particle(v, 'zelle', cx - R * (0.3 + 0.3 * (i % 2)), box.y + ((i / 3 + time * 0.05) % 1) * 2.5 * R - R * 0.25, k * 0.85, i);
      for (let i = 0; i < 4; i++) particle(v, 'eiweiss', cx - R * (0.2 + rnd() * 0.5), box.y + ((i / 4 + 0.13 + time * 0.05) % 1) * 2.3 * R - R * 0.15, k * 0.8, i);
      const full = 30;
      const [nb, nd] = [Math.round(full * urea(seen, fresh)), Math.round(full * bath(seen, fresh))];
      for (let i = 0; i < nb; i++) particle(v, 'harnstoff', cx - R * (0.1 + rnd() * 0.82), box.y + ((rnd() + time * 0.05) % 1) * 2 * R, k, i);
      const r2 = seededRandom(17);
      for (let i = 0; i < nd; i++) particle(v, 'harnstoff', cx + R * (0.1 + r2() * 0.82), box.y + (1 - ((r2() + time * (fresh ? 0.12 : 0.02)) % 1)) * 2 * R, k, i);
      // Teilchen, die gerade durch eine Pore gehen
      const gap = urea(seen, fresh) - bath(seen, fresh);
      const cross = Math.round(6 * gap);
      for (let i = 0; i < cross; i++) {
        const u = (i / cross + time * 0.25) % 1;
        particle(v, 'harnstoff', cx + (u - 0.5) * R * 0.5, cy + (((i * 3) % 7) - 3) * R * 0.25, k, i);
      }
      for (let i = -5; i <= 5; i++) {
        roundRect(g, cx - R * 0.03, cy + i * R * 0.25 + R * 0.05, R * 0.06, R * 0.15, R * 0.03);
        g.fillStyle = v.th.dark ? '#aab6c2' : '#6c7a88';
        g.fill();
      }
    },
    { x: pr.x + pr.w / 2 + (0.83 - 0.5) * 384 * pk, y: pr.y + pr.h / 2 + (0.29 - 0.5) * 512 * pk },
  );
  const pw = R * 0.82;
  plate(v, { x: cx - R * 0.14 - pw, y: cy + R - 46, w: pw, h: 22 }, T(v, 'Blut', 'blood'), v.th.series[1]!, 13);
  plate(v, { x: cx + R * 0.14, y: cy + R - 46, w: pw, h: 22 }, T(v, 'Spülung', 'fluid'), blue, 13);

  const [x, w] = [b.x + 14, b.w - 28];
  const ax = chart(v, b, {
    title: T(v, 'Harnstoff im Blut', 'Urea in the blood'),
    accent: violet,
    x1: HOURS,
    y1: 100,
    xTicks: [0, 1, 2, 3, 4, 5],
    yTicks: [0, 20, 40, 60, 80, 100],
    xText: (k) => (k === HOURS ? `${k} h` : String(k)),
    xLabel: '',
    yLabel: '%',
    extraTop: 44,
    extraBottom: f.narrow ? 46 : 92,
  });
  chipRow(v, x, b.y + 40, w, [
    { id: 'frisch-1', name: L('frisch nachfließend', 'fresh inflow'), on: fresh, color: blue },
    { id: 'frisch-0', name: L('ohne Wechsel', 'not replaced'), on: !fresh, color: blue },
  ], 2);
  const color = fresh ? green : v.th.series[1]!;
  if (!v.hide) {
    curve(v, ax, HOURS, (k) => 100 * urea(k, !fresh), withAlpha(v.th.text, 0.3), { dash: [5, 5], width: 2 });
    curve(v, ax, t, (k) => 100 * urea(k, fresh), color, { width: 3.2 });
    handle(v, ax, t, 100 * urea(t, fresh), color);
  } else handle(v, ax, t, null, color);
  v.grab('t', { x: ax.left - 10, y: ax.top - 8, w: ax.right - ax.left + 20, h: ax.bottom - ax.top + 26 }, (px) => put({ t: Math.round(clamp(ax.invX(px), 0, HOURS) * 10) / 10, an: false }));
  const lh = f.narrow ? 48 : 92;
  const say = v.hide
    ? T(v, 'Wie viel Harnstoff bleibt im Blut? Was ändert frische Flüssigkeit?', 'How much urea stays in the blood? What does fresh fluid change?')
    : `${T(v, `Nach ${num(t, 'de', 1)} h: ${num(100 * urea(t, fresh), 'de', 0)} %.`, `After ${num(t, 'en', 1)} h: ${num(100 * urea(t, fresh), 'en', 0)}%.`)} ${
        fresh
          ? T(v, 'Frische Spülflüssigkeit hält den Unterschied groß. Zellen und Eiweiße bleiben im Blut.', 'Fresh fluid keeps the difference large. Cells and proteins stay in the blood.')
          : T(v, 'Ohne Wechsel gleichen sich beide Seiten an. Dann sinkt der Wert nicht weiter.', 'Without replacement both sides become equal. Then the value stops falling.')
      }`;
  paragraph(v, say, x, b.y + b.h - lh + (f.narrow ? 2 : 6), w, { size: f.narrow ? 13 : 15, maxH: lh - 8 });
}

/* ---------- Haut ---------- */
const SKIN_PART = [
  { name: L('Oberhaut', 'Epidermis'), text: L('Außen liegen tote, verhornte Zellen. Sie schützen vor Erregern und Austrocknung.', 'Dead, horny cells lie outside. They protect against pathogens and drying out.') },
  { name: L('Lederhaut', 'Dermis'), text: L('Zähe Fasern machen die Haut reißfest. Hier liegen Gefäße, Drüsen und Sinneszellen.', 'Tough fibres make the skin tear-resistant. Vessels, glands and sensory cells lie here.') },
  { name: L('Unterhaut', 'Subcutis'), text: L('Fettzellen polstern, speichern Energie und halten warm.', 'Fat cells cushion, store energy and keep warm.') },
  { name: L('Schweißdrüse', 'Sweat gland'), text: L('Sie gibt Wasser mit etwas Salz ab. Verdunstet es, kühlt die Haut ab.', 'It releases water with a little salt. When it evaporates, the skin cools.') },
  { name: L('Blutgefäße', 'Blood vessels'), text: L('Weite Gefäße geben Wärme ab, enge halten sie im Körper.', 'Wide vessels give off heat, narrow ones keep it in the body.') },
  { name: L('Tastkörperchen', 'Touch corpuscle'), text: L('Es meldet leichte Berührung an das Gehirn.', 'It reports light touch to the brain.') },
  { name: L('Haar', 'Hair'), text: L('Bei Kälte richtet ein kleiner Muskel es auf. So entsteht Gänsehaut.', 'A small muscle raises it in the cold. This makes goose bumps.') },
] as const;
export function drawSkin(v: PanelView, r: Rect, part: number, temp: number, damp: number, put: Put): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.6, 0.52);
  const [blue, red, green, orange] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!, v.th.series[3]!];
  const hot = sweatOf(temp) > 0.02;
  const cold = flowOf(temp) < 0.3;
  const tone = hot ? red : cold ? blue : green;
  card(v, a, tone);
  const y = cardTitle(v, a, v.hide ? T(v, 'Die Haut im Schnitt', 'The skin in section') : part >= 0 ? loc(v, SKIN_PART[part]!.name) : hot ? T(v, 'Die Haut kühlt', 'The skin cools') : cold ? T(v, 'Die Haut hält warm', 'The skin keeps warm') : T(v, 'Die Haut im Schnitt', 'The skin in section'), tone);
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 8 - y };
  clipBox(v, q, () => skin(v, q, flowOf(temp), sweatOf(temp), evaporated(damp)));
  SKIN_SPOTS.forEach(([ux, uy], i) => {
    const [x, y2] = [q.x + Math.max(16, ux * q.w), q.y + uy * q.h];
    tag(v, x, y2, String(i + 1), part === i, v.th.series[4]!, f.narrow ? 10 : 12);
    const wide = i < 3 ? q.w * 0.22 : 20;
    v.hit(`haut-${i}`, { x: x - 18, y: y2 - 17, w: 18 + wide, h: 34 }, v.hide ? String(i + 1) : loc(v, SKIN_PART[i]!.name));
  });

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Wärme und Kälte', 'Heat and cold'), tone);
  const [x, w] = [b.x + 14, b.w - 28];
  slider(v, { x, y: y1, w, h: 40 }, { id: 'ta', text: T(v, 'Lufttemperatur', 'Air temperature'), value: `${num(temp, v.lang, 0)} °C`, min: 5, max: 40, x: temp, color: red, set: (k) => put({ ta: Math.round(k) }) });
  slider(v, { x, y: y1 + 44, w, h: 40 }, { id: 'luft', text: T(v, 'Luftfeuchte', 'Humidity'), value: `${num(damp, v.lang, 0)} %`, min: 20, max: 100, x: damp, color: blue, set: (k) => put({ luft: Math.round(k / 5) * 5 }) });
  let ty = y1 + 94;
  const step = f.narrow ? 32 : 38;
  const fl = flowOf(temp);
  const sw = sweatOf(temp);
  const co = cooling(temp, damp);
  meter(v, x, ty, w, T(v, 'Durchblutung', 'Blood flow'), fl > 0.7 ? T(v, 'stark', 'strong') : fl > 0.35 ? T(v, 'mittel', 'medium') : T(v, 'schwach', 'weak'), v.hide ? null : fl, red);
  meter(v, x, ty + step, w, T(v, 'Schweiß', 'Sweat'), `${num(sw, v.lang, 1)} L/h`, v.hide ? null : sw, orange);
  meter(v, x, ty + 2 * step, w, T(v, 'Kühlung durch Verdunsten', 'Cooling by evaporation'), `${num(Math.round(co / 10) * 10, v.lang, 0)} W`, v.hide ? null : co / 610, blue);
  ty += 3 * step + 6;
  const say = v.hide
    ? part >= 0
      ? T(v, `Wie heißt Teil ${part + 1} und welche Aufgabe hat er?`, `What is part ${part + 1} called and what does it do?`)
      : T(v, 'Wie reagiert die Haut auf Wärme und Kälte?', 'How does the skin respond to heat and cold?')
    : part >= 0
      ? loc(v, SKIN_PART[part]!.text)
      : hot
        ? damp > 75
          ? T(v, 'In feuchter Luft verdunstet wenig. Der Schweiß tropft ab und kühlt kaum.', 'Little evaporates in humid air. The sweat drips off and hardly cools.')
          : T(v, 'Die Gefäße sind weit, Schweiß verdunstet und nimmt Wärme mit.', 'The vessels are wide, sweat evaporates and carries heat away.')
        : cold
          ? T(v, 'Die Gefäße sind eng. So bleibt die Wärme im Körper.', 'The vessels are narrow. This keeps the heat in the body.')
          : T(v, 'Tippe eine Nummer an oder ändere die Temperatur.', 'Tap a number or change the temperature.');
  ty += paragraph(v, say, x, ty, w, { size: size(f), maxH: b.y + b.h - ty - 6 }) + 10;
  const ph = b.y + b.h - ty - 12;
  if (ph > 70 && hot) cover(v, 'haut-schweiss', { x, y: ty, w, h: ph }, 9);
}

/* ---------- Aufgabenbilder ---------- */
export type TaskFigure = { pics?: readonly string[]; spot?: number; skin?: number; subs?: readonly number[]; urine?: number };
export function drawTaskPic(v: PanelView, r: Rect, f: TaskFigure): void {
  if (f.spot !== undefined) {
    const z = kidney(v, { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 20 });
    const [ux, uy] = SPOTS[f.spot]!;
    tag(v, z.x + ux * z.w, z.y + uy * z.h, '?', true, v.th.series[4]!, 14);
  } else if (f.skin !== undefined) {
    const h = Math.min(r.h - 16, (r.w - 16) * 0.95);
    const w = Math.min(r.w - 16, h * 1.35);
    const q: Rect = { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h };
    clipBox(v, q, () => skin(v, q, 0.6, 0.3, 0.6));
    const [ux, uy] = SKIN_SPOTS[f.skin]!;
    tag(v, q.x + Math.max(16, ux * q.w), q.y + uy * q.h, '?', true, v.th.series[4]!, 13);
  } else if (f.subs) {
    const n = f.subs.length;
    f.subs.forEach((s, i) => {
      const x = r.x + (r.w * (i + 0.5)) / n;
      const k = Math.min(r.h * 0.13, r.w / n / 5.5);
      particle(v, SUBS[s]!, x, r.y + r.h * 0.42, SUBS[s] === 'zelle' ? k * 0.55 : SUBS[s] === 'eiweiss' ? k * 0.8 : k, 0.4);
      label(v, loc(v, SUB_NAME[s]!), x, r.y + r.h * 0.42 + Math.min(r.h * 0.42, 76), { size: fit(v, loc(v, SUB_NAME[s]!), 14, r.w / n - 6, 650), weight: 650, align: 'center' });
    });
  } else if (f.urine !== undefined) cup(v, { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 }, f.urine);
  else photoRow(v, r, f.pics ?? []);
}
