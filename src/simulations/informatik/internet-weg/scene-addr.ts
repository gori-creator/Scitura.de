/**
 * Ansicht „Absender und Ports“: Drei Geräte zu Hause teilen sich eine
 * öffentliche Adresse. Der Heimrouter tauscht die Absenderangabe und merkt sich
 * in einer Tabelle, wer gefragt hat.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, paragraph, text, type View } from './common';
import { DEVICES, NAT_STEPS, packetAt, PUBLIC_IP, SERVICES, type ServiceId } from './model';
import { along, answerColor, arrowHead, askColor, banner, device, letter, titleRow, type Pt, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export interface AddrState {
  device: number;
  service: ServiceId;
  step: number;
  move: number | null;
  hidden: boolean;
}

type T = Pick<View, 'tr' | 'lang'>;

export function addrMessage(v: T, s: AddrState): { text: string; tone: Tone } {
  const d = DEVICES[s.device]!;
  if (s.hidden && s.step >= 3) return { text: v.tr('guess'), tone: 'info' };
  return {
    text: v.tr(`aStep${s.step}`, { d: d.name[v.lang], ip: d.ip, p: d.port, o: d.outPort, pub: PUBLIC_IP, s: SERVICES[s.service].name[v.lang], sp: SERVICES[s.service].port }),
    tone: s.step === NAT_STEPS ? 'ok' : 'info',
  };
}

interface Layout {
  dev: Pt[];
  home: Pt;
  web: Pt;
  size: number;
}

export function addrLayout(r: Rect, compact: boolean): Layout {
  const size = compact ? 44 : 52;
  if (compact) {
    const y = r.y + size / 2;
    return { dev: [0.17, 0.5, 0.83].map((f) => ({ x: r.x + f * r.w, y })), home: { x: r.x + r.w / 2, y: y + 104 }, web: { x: r.x + r.w / 2, y: y + 208 }, size };
  }
  return { dev: [0, 1, 2].map((i) => ({ x: r.x + 90, y: r.y + size / 2 + i * 84 })), home: { x: r.x + r.w * 0.47, y: r.y + size / 2 + 84 }, web: { x: r.x + r.w - 90, y: r.y + size / 2 + 84 }, size };
}

export function drawAddr(v: View, r: Rect, s: AddrState): void {
  titleRow(v, v.tr('aTitle'), r.w, { i: s.step, n: NAT_STEPS });
  const L = addrLayout({ x: 4, y: 34, w: r.w - 8, h: 270 }, v.compact);
  const g = v.g;
  const back = s.step >= 4;
  const col = back ? answerColor(v) : askColor(v);
  const line = (a: Pt, b: Pt, hot: boolean) => {
    g.save();
    g.strokeStyle = hot ? col : withAlpha(v.th.text, 0.25);
    g.lineWidth = hot ? 4 : 2;
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    g.restore();
  };
  const inside = s.step === 2 || s.step === 5;
  const outside = s.step === 3 || s.step === 4;
  L.dev.forEach((p, i) => line(p, L.home, inside && i === s.device));
  line(L.home, L.web, outside);
  // Beschriftung der beiden Netze
  if (!v.compact) {
    text(v, v.tr('aInside'), (L.dev[0]!.x + L.home.x) / 2 + 24, 50, { size: 12, color: v.th.muted, align: 'center' });
    text(v, v.tr('aOutside'), (L.home.x + L.web.x) / 2, 50, { size: 12, color: v.th.muted, align: 'center' });
  }
  const under = (p: Pt, a: string, b: string, bold = false, side = false) => {
    if (side) {
      // Am Handy läuft die Leitung nach unten: Beschriftung daneben
      text(v, a, p.x + L.size / 2 + 9, p.y - 4, { size: 11.5, weight: 700 });
      text(v, b, p.x + L.size / 2 + 9, p.y + 12, { size: 11.5, weight: bold ? 700 : 400, mono: true });
      return;
    }
    for (const [t, dy, mono] of [
      [a, 13, false],
      [b, 27, true],
    ] as const) {
      const w = measure(v, t, 11.5, 600, mono) + 6;
      g.save();
      g.fillStyle = withAlpha(v.th.bg, 0.85);
      g.fillRect(p.x - w / 2, p.y + L.size / 2 + dy - 10, w, 13);
      g.restore();
      text(v, t, p.x, p.y + L.size / 2 + dy, { size: 11.5, weight: mono && !bold ? 400 : 700, mono, align: 'center' });
    }
  };
  DEVICES.forEach((d, i) => {
    const p = L.dev[i]!;
    device(v, d.kind, p.x, p.y, L.size, { active: i === s.device });
    under(p, d.name[v.lang], d.ip);
    v.hit(`dev-${i}`, { x: p.x - 46, y: p.y - L.size / 2, w: 92, h: L.size + 28 }, `${d.name[v.lang]}, ${d.ip}`);
  });
  device(v, 'home', L.home.x, L.home.y, L.size, { active: s.step === 3 || s.step === 5, color: v.th.series[4] });
  under(L.home, v.tr('aHome'), PUBLIC_IP, true, v.compact);
  device(v, 'server', L.web.x, L.web.y, L.size, { active: s.step === 4, color: answerColor(v) });
  under(L.web, v.tr('aServer'), SERVICES[s.service].ip, false, v.compact);
  const me = L.dev[s.device]!;
  const way: [Pt, Pt] | null = s.step === 2 ? [me, L.home] : s.step === 3 ? [L.home, L.web] : s.step === 4 ? [L.web, L.home] : s.step === 5 ? [L.home, me] : null;
  if (way) {
    const d = Math.hypot(way[1].x - way[0].x, way[1].y - way[0].y);
    arrowHead(v, way[0], along(way, 1 - (L.size / 2 + 5) / d), col, 13);
    const p = along(way, s.move ?? (!v.compact ? 0.5 : s.step === 2 ? 0.64 : s.step === 5 ? 0.36 : 0.5));
    letter(v, p.x, p.y, col, 28);
  } else letter(v, me.x + L.size / 2, me.y - L.size / 2 + 8, col, 24);

  let y = v.compact ? L.web.y + L.size / 2 + 38 : 34 + L.size + 168 + 42;
  const x = 8;
  const w = r.w - 16;
  const half = v.compact ? w : (w - 14) / 2;
  const top = y;
  y += drawPacket(v, x, y, half, s) + 8;
  if (!v.compact) {
    banner(v, x, y, half, addrMessage(v, s).text, addrMessage(v, s).tone, 58);
    const tw = 130;
    const h = drawTable(v, x + half + 14, top, half - tw - 12, s);
    drawTile(v, { x: r.w - 8 - tw, y: top, w: tw, h: r.h - top - 6 }, 'briefkaesten', v.tr('tileBoxes'));
    paragraph(v, v.tr('aNote'), x + half + 14, top + h + 6, half - tw - 12, { size: 11.5, color: v.th.muted, maxLines: Math.max(1, Math.floor((r.h - top - h - 10) / 16)) });
    return;
  }
  y += banner(v, x, y, w, addrMessage(v, s).text, addrMessage(v, s).tone) + 8;
  y += drawTable(v, x, y, w, s) + 8;
  if (r.h - y > 84) drawTile(v, { x, y, w, h: r.h - y - 6 }, 'briefkaesten', v.tr('tileBoxes'));
}

/** Adresszeile des Pakets: Absender und Ziel. */
function drawPacket(v: View, x: number, y: number, w: number, s: AddrState): number {
  const p = packetAt(s.step, s.device, s.service);
  const g = v.g;
  const h = 48;
  const hide = s.hidden && s.step >= 3;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.04);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.stroke();
  g.restore();
  const changed = s.step === 3 ? 'from' : s.step === 5 ? 'to' : null;
  (['from', 'to'] as const).forEach((k, i) => {
    const ly = y + 14 + i * 20;
    text(v, v.tr(k === 'from' ? 'aFrom' : 'aTo'), x + 10, ly, { size: 12.5, weight: 700, base: 'middle', color: v.th.muted });
    // In Schritt 4 nennt das Ziel die Adresse, die der Server als Absender sah
    const val = hide && (k === changed || (s.step === 4 && k === 'to')) ? '?' : p[k];
    text(v, val, x + 84, ly, { size: 13, mono: true, weight: changed === k ? 700 : 400, base: 'middle', color: changed === k ? v.th.series[1] : v.th.text });
  });
  return h;
}

/** Merkliste des Heimrouters; der Eintrag erscheint in Schritt 3. */
function drawTable(v: View, x: number, y: number, w: number, s: AddrState): number {
  const g = v.g;
  text(v, v.tr('aTable'), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  const rowH = 20;
  const c2 = x + w * 0.42;
  text(v, v.tr('aColOut'), x + 6, y + 30, { size: 11.5, color: v.th.muted });
  text(v, v.tr('aColIn'), c2, y + 30, { size: 11.5, color: v.th.muted });
  let ry = y + 36;
  DEVICES.forEach((d, i) => {
    const mine = i === s.device;
    const known = !mine || s.step >= 3;
    g.save();
    g.fillStyle = mine && known ? withAlpha(v.th.series[1]!, v.th.dark ? 0.24 : 0.12) : withAlpha(v.th.text, 0.04);
    g.fillRect(x, ry, w, rowH - 2);
    g.restore();
    const hide = s.hidden;
    let fs = 12.5;
    while (fs > 11 && measure(v, `${d.ip}:${d.port}`, fs, 700, true) > x + w - c2 - 4) fs -= 0.5;
    text(v, known ? (hide ? '?' : String(d.outPort)) : '…', x + 6, ry + rowH / 2 - 1, { size: fs, mono: true, base: 'middle', weight: mine ? 700 : 400 });
    text(v, known ? (hide ? '?' : `${d.ip}:${d.port}`) : '…', c2, ry + rowH / 2 - 1, { size: fs, mono: true, base: 'middle', weight: mine ? 700 : 400 });
    ry += rowH;
  });
  return ry - y;
}
