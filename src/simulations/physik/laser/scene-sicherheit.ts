/** Ansicht „Sicherheit“: Laserklassen, Auge als Sammellinse und Regeln. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, card, chips, dot, mainColor, nice, okColor, polyline, say, sci, table, text, title, warnColor, type Message, type Tv, type View } from './common';
import { page, tail, type Shot } from './layout';
import { classOf, POWERS, retinaLaser, retinaSun, type LaserClass } from './model';

export interface SafetyState {
  /** Leistung in mW. */
  mW: number;
  /** Pupillendurchmesser in m (für den Vergleich mit der Sonne). */
  pupil: number;
  hidden: boolean;
}

export const CLASS_INFO: readonly { id: LaserClass; limit: { de: string; en: string }; use: { de: string; en: string } }[] = [
  { id: '1', limit: { de: 'sehr kleine Leistung oder gekapselt', en: 'very low power or enclosed' }, use: { de: 'bei normaler Benutzung ungefährlich', en: 'safe in normal use' } },
  { id: '2', limit: { de: 'sichtbar bis 1 mW', en: 'visible, up to 1 mW' }, use: { de: 'nicht in den Strahl sehen; Augen schließen', en: 'do not stare in; close your eyes' } },
  { id: '3R', limit: { de: 'sichtbar bis 5 mW', en: 'visible, up to 5 mW' }, use: { de: 'Blick in den Strahl kann schaden', en: 'looking into it can harm' } },
  { id: '3B', limit: { de: 'bis 500 mW', en: 'up to 500 mW' }, use: { de: 'gefährlich für die Augen; Schutzbrille', en: 'dangerous to eyes; goggles' } },
  { id: '4', limit: { de: 'über 500 mW', en: 'above 500 mW' }, use: { de: 'auch Haut und Brand, Streulicht gefährlich', en: 'also skin and fire; even scattered light' } },
];

export function safetyRows(t: Pick<Tv, 'lang' | 'fmt'>, s: SafetyState): string[][] {
  const hide = (x: string): string => (s.hidden ? '?' : x);
  const laser = retinaLaser(s.mW);
  const sun = retinaSun(s.pupil);
  return [
    [say(t, 'Leistung des Strahls', 'Beam power'), `${t.fmt.num(s.mW, 1)} mW`],
    [say(t, 'Klasse (vereinfacht)', 'Class (simplified)'), hide(classOf(s.mW))],
    [say(t, 'Netzhaut: Laser', 'Retina: laser'), hide(`${sci(t, laser)} W/m²`)],
    [say(t, 'Netzhaut: Blick zur Sonne', 'Retina: looking at the Sun'), hide(`${sci(t, sun)} W/m²`)],
    [say(t, 'Laser : Sonne', 'Laser : Sun'), hide(`${nice(t, laser / sun)} : 1`)],
  ];
}

export function safetyMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: SafetyState): Message {
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus: Ist diese Leistung groß oder klein? Und für das Auge?', 'Predict: is this power large or small? And for the eye?') };
  const c = classOf(s.mW);
  const low = c === '1' || c === '2';
  const eyeRule = say(t, 'Das Auge bündelt den Strahl auf einen winzigen Fleck der Netzhaut. Nie in einen Strahl schauen, nie auf Menschen, Tiere, Fahrzeuge oder Flugzeuge richten.', 'The eye focuses the beam onto a tiny spot on the retina. Never look into a beam, never point it at people, animals, vehicles or aircraft.');
  const lead = low ? say(t, 'Die Leistung ist klein, gefährlich ist die Leistung pro Fläche.', 'The power is small; what is dangerous is the power per area.') : say(t, 'Hohe Leistung: Hier braucht es Fachkunde und Schutzmaßnahmen.', 'High power: this needs trained staff and protective measures.');
  return { tone: low ? 'info' : 'no', text: `${lead} ${eyeRule}` };
}

export function safetyShots(v: Pick<View, 'lang'>): Shot[] {
  return [
    { key: 'warnschild', caption: say(v, 'Warnzeichen Laserstrahl', 'laser warning sign') },
    { key: 'brille', caption: say(v, 'Schutzbrille passend zur Wellenlänge', 'goggles matched to the wavelength') },
    { key: 'pointer', caption: say(v, 'Pointer (ausgeschaltet)', 'pointer (switched off)') },
    { key: 'auge', caption: say(v, 'das Auge: Linse und Netzhaut', 'the eye: lens and retina') },
  ];
}

/** Auge im Schnitt: parallele Strahlen werden auf der Netzhaut zu einem Punkt. */
function eye(v: View, rr: Rect, s: SafetyState): void {
  card(v, rr);
  const g = v.g;
  const R = Math.min(rr.h * 0.34, rr.w * 0.17);
  const cx = rr.x + rr.w * 0.66;
  const cy = rr.y + rr.h * 0.56;
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.fillStyle = withAlpha(mainColor(v), 0.08);
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // Linse vorn
  g.fillStyle = withAlpha(mainColor(v), 0.3);
  g.beginPath();
  g.ellipse(cx - R + 10, cy, 7, R * 0.4, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
  const col = classOf(s.mW) === '1' || classOf(s.mW) === '2' ? warnColor(v) : badColor(v);
  const half = R * 0.28;
  for (const k of [-1, 0, 1]) polyline(v, [[rr.x + 14, cy + k * half], [cx - R + 10, cy + k * half], [cx + R - 3, cy]], col, 2);
  dot(v, cx + R - 3, cy, 4, col);
  text(v, say(v, 'Strahl', 'beam'), rr.x + 14, cy - half - 8, { size: 12, color: col });
  text(v, say(v, 'Linse', 'lens'), cx - R + 6, cy - R - 8, { size: 12, color: v.th.muted, align: 'center' });
  text(v, say(v, 'Netzhaut', 'retina'), rr.x + rr.w - 10, cy + R + 16, { size: 12, color: v.th.muted, align: 'right' });
}

function ladder(v: View, r: Rect, s: SafetyState): void {
  const rowH = r.h / CLASS_INFO.length;
  CLASS_INFO.forEach((c, i) => {
    const y = r.y + i * rowH;
    const active = !s.hidden && classOf(s.mW) === c.id;
    const col = i < 2 ? okColor(v) : i === 2 ? warnColor(v) : badColor(v);
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(col, active ? (v.th.dark ? 0.45 : 0.3) : v.th.dark ? 0.16 : 0.09);
    g.fillRect(r.x, y + 2, r.w, rowH - 4);
    if (active) {
      g.strokeStyle = col;
      g.lineWidth = 2.5;
      g.strokeRect(r.x, y + 2, r.w, rowH - 4);
    }
    g.restore();
    const two = rowH >= 36;
    text(v, c.id, r.x + 18, y + rowH / 2, { size: 15, weight: 700, align: 'center', base: 'middle' });
    text(v, c.limit[v.lang], r.x + 40, y + rowH / 2 - (two ? 8 : 0), { size: 12, weight: 600, base: 'middle' });
    if (two) text(v, c.use[v.lang], r.x + 40, y + rowH / 2 + 9, { size: 12, base: 'middle', color: v.th.muted });
  });
}

export function drawSafety(v: View, r: Rect, s: SafetyState): void {
  title(v, say(v, 'Lasersicherheit (Entwurf)', 'Laser safety (draft)'), r.w);
  let y = r.y + 30;
  y += chips(v, r.x + 8, y, r.w - 16, POWERS.map((id) => ({ id: `pw-${id}`, label: `${v.fmt.num(Number(id), 1)} mW`, active: s.mW === Number(id) })), v.compact ? 3 : 6, 30) + 8;
  const p = page(v, r, y);
  const rows = safetyRows(v, s);
  const head = [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')];
  if (p.wide) {
    const lh = Math.min(250, (p.bottom - y) * 0.52);
    ladder(v, { x: p.left.x, y, w: p.left.w, h: lh }, s);
    eye(v, { x: p.left.x, y: y + lh + 8, w: p.left.w, h: Math.min(190, p.bottom - y - lh - 8) }, s);
    const h = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1.3, 1], rowH: 26 });
    tail(v, p, y + h + 8, safetyMessage(v, s), safetyShots(v));
  } else {
    const avail = p.limit - y;
    const lh = Math.min(120, avail * 0.3);
    ladder(v, { x: p.left.x, y, w: p.left.w, h: lh }, s);
    let yy = y + lh + 8;
    yy += table(v, p.left.x, yy, p.left.w, head, rows, { widths: [1.3, 1], rowH: 19 }) + 8;
    if (p.limit - yy >= 90) {
      const eh = Math.min(110, p.limit - yy);
      eye(v, { x: p.left.x, y: yy, w: p.left.w, h: eh }, s);
      yy += eh + 8;
    }
    tail(v, p, yy, safetyMessage(v, s), safetyShots(v));
  }
}
