/** Ansichten „Pubertät“ und „Verhütung vergleichen“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { L, T, card, cardTitle, chip, fit, frame, label, loc, paragraph, photo, plate, split, type PanelView } from '../../../sim-core/bio';
import { CHANGES, METHODS, RATES, stateAt, type Method } from './model';

const C_NAMES: Record<string, { de: string; en: string }> = {
  brust: L('Brüste beginnen zu wachsen', 'Breasts start to grow'),
  hoden: L('Hoden beginnen zu wachsen', 'Testicles start to grow'),
  haare: L('Schamhaare', 'Pubic hair'),
  wachsen: L('Wachstumsschub', 'Growth spurt'),
  blutung: L('erste Regelblutung', 'first period'),
  erguss: L('erster Samenerguss', 'first ejaculation'),
  stimme: L('tiefere Stimme', 'deeper voice'),
};
const A0 = 7;
const A1 = 18;

export function drawPuberty(v: PanelView, r: Rect, who: 'm' | 'j', age: number, set: (a: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.6, 0.58);
  const list = CHANGES[who];
  const acc = v.th.series[who === 'm' ? 4 : 0]!;
  card(v, a, acc);
  const y0 = cardTitle(v, a, T(v, `Mit ${v.fmt.num(age, 1)} Jahren`, `At the age of ${v.fmt.num(age, 1)}`), acc);
  const x0 = a.x + 20;
  const x1 = a.x + a.w - 20;
  const X = (q: number) => x0 + ((q - A0) / (A1 - A0)) * (x1 - x0);
  const axisY = a.y + a.h - 56;
  const row = Math.min(80, (axisY - y0 - 6) / list.length);
  const top = y0 + 4;
  for (let q = 8; q <= 18; q += 2) {
    g.strokeStyle = v.th.grid;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(X(q), top);
    g.lineTo(X(q), axisY);
    g.stroke();
    label(v, String(q), X(q), axisY + 19, { size: 12, align: 'center', color: v.th.muted });
  }
  label(v, T(v, 'Alter in Jahren', 'age in years'), x1, axisY + 38, { size: 12, align: 'right', color: v.th.muted });
  // Altersmarke unter den Balken
  const warm = v.th.series[3]!;
  g.strokeStyle = warm;
  g.lineWidth = 2;
  g.setLineDash([5, 4]);
  g.beginPath();
  // nur neben den Balken, damit die Linie keine Schrift kreuzt
  list.forEach((_, i) => {
    g.moveTo(X(age), top + (i + 0.44) * row);
    g.lineTo(X(age), i === list.length - 1 ? axisY : top + (i + 0.94) * row);
  });
  g.stroke();
  g.setLineDash([]);
  list.forEach((c, i) => {
    const y = top + i * row;
    const st = stateAt(c, age);
    const word = v.hide ? '?' : [T(v, 'meist noch nicht', 'mostly not yet'), T(v, 'bei manchen schon', 'in some already'), T(v, 'bei fast allen', 'in almost all')][st]!;
    const name = loc(v, C_NAMES[c.id]!);
    const ww = label(v, word, x1, y + row * 0.27, { size: 12.5, align: 'right', halo: true, weight: st === 1 ? 700 : 400, color: st === 1 ? v.th.text : v.th.muted }) || 0;
    label(v, name, x0, y + row * 0.27, { size: fit(v, name, 13.5, x1 - x0 - Math.max(ww, 116) - 6, 650), weight: 650, halo: true });
    const by = y + row * 0.52;
    const bh = Math.min(15, row * 0.3);
    if (v.hide) {
      label(v, '? – ?', (x0 + x1) / 2, by + bh / 2, { size: 13, align: 'center', color: v.th.muted, halo: true });
      return;
    }
    roundRect(g, X(c.from), by, X(c.to) - X(c.from), bh, bh / 2);
    g.fillStyle = withAlpha(acc, v.th.dark ? 0.32 : 0.2);
    g.fill();
    const to = Math.min(age, c.to);
    if (to > c.from) {
      g.save();
      roundRect(g, X(c.from), by, X(c.to) - X(c.from), bh, bh / 2);
      g.clip();
      g.fillStyle = withAlpha(acc, 0.7);
      g.fillRect(X(c.from), by, X(to) - X(c.from), bh);
      g.restore();
    }
    if (c.mid) {
      g.beginPath();
      g.arc(X(c.mid), by + bh / 2, bh / 2 + 2, 0, Math.PI * 2);
      g.fillStyle = v.th.dark ? '#10161f' : '#ffffff';
      g.fill();
      g.strokeStyle = acc;
      g.lineWidth = 2.5;
      g.stroke();
    }
  });
  g.beginPath();
  g.arc(X(age), axisY, 9, 0, Math.PI * 2);
  g.fillStyle = warm;
  g.fill();
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = 2.5;
  g.stroke();
  if (!v.hide) {
    g.beginPath();
    g.arc(x0 + 6, axisY + 38, 5, 0, Math.PI * 2);
    g.strokeStyle = acc;
    g.lineWidth = 2.5;
    g.stroke();
    label(v, T(v, 'bei der Hälfte erreicht', 'reached by half'), x0 + 17, axisY + 38, { size: 12, color: v.th.muted });
  }
  v.grab('alter', { x: x0 - 12, y: top, w: x1 - x0 + 24, h: axisY - top + 24 }, (q) => set(Math.max(8, Math.min(18, Math.round((A0 + ((q - x0) / (x1 - x0)) * (A1 - A0)) * 2) / 2))));

  // Hormonkette
  card(v, b, warm);
  const y1 = cardTitle(v, b, T(v, 'Hormone geben den Anstoß', 'Hormones give the signal'), warm);
  const steps = [
    { t: T(v, 'Gehirn mit Hirnanhangdrüse', 'Brain with pituitary gland'), h: 'FSH, LH' },
    { t: who === 'm' ? T(v, 'Eierstöcke', 'Ovaries') : T(v, 'Hoden', 'Testicles'), h: who === 'm' ? T(v, 'vor allem Östrogen', 'mainly oestrogen') : T(v, 'vor allem Testosteron', 'mainly testosterone') },
    { t: T(v, 'Veränderungen im Körper', 'Changes in the body'), h: '' },
  ];
  const text = v.hide
    ? T(v, 'Welche Hormone gehören an die Pfeile?', 'Which hormones belong to the arrows?')
    : T(v, 'Der Zeitpunkt ist bei jedem Menschen anders. Früh oder spät sagt nichts darüber, wie jemand später aussieht.', 'The timing differs from person to person. Early or late says nothing about what someone will look like later.');
  const th = f.narrow ? 54 : 92;
  const room = b.y + b.h - y1 - th;
  const bh = Math.min(44, room * 0.22);
  const gap = (room - 3 * bh) / 2 - 2;
  steps.forEach((s, i) => {
    const y = y1 + 2 + i * (bh + gap);
    plate(v, { x: b.x + 14, y, w: b.w - 28, h: bh }, s.t, i === 1 ? acc : warm, 14);
    if (i === 2) return;
    const ax = b.x + 40;
    g.strokeStyle = v.th.muted;
    g.fillStyle = v.th.muted;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(ax, y + bh + 3);
    g.lineTo(ax, y + bh + gap - 8);
    g.stroke();
    g.beginPath();
    g.moveTo(ax, y + bh + gap - 2);
    g.lineTo(ax - 5, y + bh + gap - 10);
    g.lineTo(ax + 5, y + bh + gap - 10);
    g.fill();
    label(v, v.hide ? '?' : s.h, ax + 16, y + bh + gap / 2, { size: 13.5, weight: 650 });
  });
  paragraph(v, text, b.x + 14, b.y + b.h - th + 8, b.w - 28, { size: 13, maxH: th - 12 });
}

/* ---------- Verhütung ---------- */

export const M_NAMES: Record<Method, { de: string; en: string }> = {
  ohne: L('ohne Verhütung', 'no contraception'),
  tage: L('Tage zählen', 'counting days'),
  kondom: L('Kondom', 'condom'),
  pille: L('Pille', 'the pill'),
  spirale: L('Spirale', 'intrauterine device (IUD)'),
};
const M_TEXT: Record<Method, { de: string; en: string }> = {
  ohne: L('Ohne Verhütung wird im Modelljahr die große Mehrheit schwanger.', 'Without contraception the large majority become pregnant within a year.'),
  tage: L('Fruchtbare Tage werden berechnet oder gemessen. Der Eisprung verschiebt sich aber leicht.', 'Fertile days are calculated or measured. But ovulation shifts easily.'),
  kondom: L('Eine dünne Hülle hält Spermien und viele Krankheitserreger zurück.', 'A thin sheath holds back sperm cells and many pathogens.'),
  pille: L('Hormone verhindern den Eisprung. Vergessene Tabletten verringern den Schutz.', 'Hormones prevent ovulation. Forgotten tablets reduce the protection.'),
  spirale: L('Sie wird ärztlich in die Gebärmutter eingesetzt und wirkt mehrere Jahre durch Kupfer oder Hormone.', 'A doctor places it in the uterus. It works for several years through copper or hormones.'),
};

export function drawMethods(v: PanelView, r: Rect, m: Method, perfect: boolean): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.5);
  const q = RATES[m];
  const n = perfect ? q.perfect : q.typical;
  const under = perfect ? !!q.underP : !!q.underT;
  const warm = v.th.series[3]!;
  const calm = v.th.series[2]!;
  card(v, a, warm);
  const val = `${under ? T(v, 'unter ', 'under ') : ''}${n}`;
  const y0 = cardTitle(v, a, v.hide ? T(v, '100 Paare, ein Jahr: ? Schwangerschaften', '100 couples, one year: ? pregnancies') : T(v, `100 Paare, ein Jahr: ${val} ${n === 1 ? 'Schwangerschaft' : 'Schwangerschaften'}`, `100 couples, one year: ${val} ${n === 1 ? 'pregnancy' : 'pregnancies'}`), warm, v.hide ? T(v, '? von 100 Paaren', '? of 100 couples') : T(v, `${val} von 100 Paaren schwanger`, `${val} of 100 couples pregnant`));
  const box: Rect = { x: a.x + 14, y: y0 + 2, w: a.w - 28, h: a.y + a.h - y0 - 44 };
  const cols = box.w / box.h > 1.7 ? 20 : 10;
  const rows = 100 / cols;
  const cw = Math.min(box.w / cols, box.h / rows);
  const ox = box.x + (box.w - cw * cols) / 2;
  const oy = box.y + (box.h - cw * rows) / 2;
  for (let i = 0; i < 100; i++) {
    // feste, gut verteilte Reihenfolge statt eines Blocks
    const on = !v.hide && (i * 37) % 100 < n;
    const x = ox + ((i % cols) + 0.5) * cw;
    const y = oy + (Math.floor(i / cols) + 0.5) * cw;
    for (const d of [-0.16, 0.16]) {
      g.beginPath();
      g.arc(x + d * cw, y, cw * 0.25, 0, Math.PI * 2);
      g.fillStyle = on ? warm : withAlpha(calm, v.th.dark ? 0.42 : 0.3);
      g.fill();
      g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
      g.lineWidth = 1.4;
      g.stroke();
    }
  }
  label(v, T(v, 'Zwei Kreise stehen für ein Paar.', 'Two circles stand for one couple.'), a.x + 14, a.y + a.h - 20, { size: 12.5, color: v.th.muted });

  card(v, b, calm);
  const y1 = cardTitle(v, b, T(v, 'Methode wählen', 'Choose a method'), calm);
  const ch = f.narrow ? 30 : 34;
  const cw2 = (b.w - 28 - 8) / 2;
  METHODS.forEach((k, i) => {
    const c: Rect = { x: b.x + 14 + (i === 0 ? 0 : ((i - 1) % 2) * (cw2 + 8)), y: y1 + 2 + (i === 0 ? 0 : 1 + Math.floor((i - 1) / 2)) * (ch + 7), w: i === 0 ? 2 * cw2 + 8 : cw2, h: ch };
    const s = loc(v, M_NAMES[k]);
    chip(v, c, s.charAt(0).toUpperCase() + s.slice(1), k === m, warm, 13.5);
    v.hit(`weg-${k}`, c, s);
  });
  let y = y1 + 3 * (ch + 7) + 8;
  const pw = f.narrow ? 0 : 92;
  const has = pw > 0 && m !== 'ohne' && m !== 'tage' && photo(v, m, { x: b.x + b.w - 14 - pw, y, w: pw, h: pw });
  const tw = b.w - 28 - (has ? pw + 10 : 0);
  y += paragraph(v, loc(v, M_TEXT[m]), b.x + 14, y, tw, { size: 14, maxH: 92 }) + 8;
  const shield = v.hide ? T(v, 'Schützt es auch vor Infektionen? Begründe.', 'Does it also protect from infections? Give reasons.') : q.infection ? T(v, 'Verringert auch das Risiko sexuell übertragbarer Infektionen.', 'Also lowers the risk of sexually transmitted infections.') : T(v, 'Schützt nicht vor sexuell übertragbaren Infektionen.', 'Does not protect from sexually transmitted infections.');
  y += paragraph(v, shield, b.x + 14, y, b.w - 28, { size: 14, weight: 650, color: v.hide || q.infection ? v.th.text : warm, maxH: 44 }) + 8;
  if (!f.narrow) paragraph(v, T(v, 'Gerundete Durchschnittswerte. Ärztinnen, Ärzte und Beratungsstellen beraten vertraulich.', 'Rounded average values. Doctors and advice centres give confidential advice.'), b.x + 14, y, b.w - 28, { size: 12.5, color: v.th.muted, maxH: b.y + b.h - y - 8 });
}
