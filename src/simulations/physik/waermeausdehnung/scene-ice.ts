/** Ansicht „Eis“: Gefrieren dehnt Wasser um etwa 9 % aus, Eis schwimmt und sprengt. */
import { drawImageFit, roundRect, scaledSprite, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { fx, layout, nf, say, segment, text, values, type View } from './common';
import { ICE_DENSITY, ICE_EXPANSION, SEA_DENSITY, submergedFraction } from './physics';
import { footer } from './tiles';

export interface IceState {
  /** Füllgrad der Flasche in %. */
  fill: number;
  salt: boolean;
  time: number;
}

export function drawIce(v: View, r: Rect, s: IceState): void {
  const L = layout(v, r, 0, { a: 0.3, b: 0.28, t: 0.18 });
  const fill = s.fill / 100;
  const burst = fill * ICE_EXPANSION > 1;
  drawBottles(v, L.a, fill, burst);
  drawIceberg(v, L.b, s);
  values(v, L.t, [
    { label: say(v, 'Masse: Wasser und Eis', 'mass: water and ice'), value: say(v, '1,00 kg und 1,00 kg', '1.00 kg and 1.00 kg'), strong: true },
    { label: say(v, 'Volumen: Wasser und Eis', 'volume: water and ice'), value: v.hidden ? '?' : say(v, `1,00 L und ${fx(v, ICE_EXPANSION, 2)} L`, `1.00 L and ${fx(v, ICE_EXPANSION, 2)} L`) },
    { label: say(v, 'Dichte: Wasser und Eis (kg/m³)', 'density: water and ice (kg/m³)'), value: say(v, `1000 und ${nf(v, ICE_DENSITY, 1)}`, `1000 and ${nf(v, ICE_DENSITY, 1)}`) },
    { label: say(v, `Eis in der Flasche (${nf(v, s.fill)} % gefüllt)`, `ice in the bottle (filled to ${nf(v, s.fill)} %)`), value: v.hidden ? '?' : `${fx(v, fill * ICE_EXPANSION * 100, 0)}\u00a0%` },
  ]);
  footer(
    v,
    L.foot,
    v.hidden
      ? { text: say(v, 'Passt das Eis noch in die Flasche?', 'Does the ice still fit into the bottle?'), tone: 'info' }
      : {
          text: burst
            ? say(v, 'Das Eis passt nicht mehr hinein. In einem verschlossenen, vollen Gefäß entstehen beim Gefrieren sehr große Kräfte: Flaschen, Rohre und Felsspalten werden gesprengt.', 'The ice no longer fits. In a closed, full container freezing creates very large forces: bottles, pipes and cracks in rocks burst.')
            : say(v, 'Das Eis hat noch Platz. Auch beim Gefrieren bleibt die Masse gleich, nur das Volumen wächst.', 'The ice still has room. When freezing the mass stays the same, only the volume grows.'),
          tone: burst ? 'no' : 'ok',
        },
    ['burstPipe', 'frost', 'cube'],
  );
}

function drawBottles(v: View, r: Rect, fill: number, burst: boolean): void {
  const g = v.g;
  const th = v.th;
  const bottom = r.y + r.h - 22;
  const bh = bottom - r.y - 4;
  const one = (cx: number, level: number, frozen: boolean, label: string) => {
    const key = frozen && burst ? 'bottleBurst' : 'bottleFull';
    const img = v.image(key);
    const tint = frozen ? withAlpha(th.series[0]!, 0.14) : withAlpha(th.series[0]!, 0.3);
    if (img && key === 'bottleBurst') {
      const k = bh / 447;
      g.drawImage(scaledSprite(img, 236 * k, 447 * k, v.dpr, { crop: { x: 10, y: 96, w: 236, h: 447 } }), cx - 83.5 * k, bottom - 447 * k, 236 * k, 447 * k);
    } else if (img) {
      const k = bh / 590;
      const left = cx - 109 * k;
      const top = bottom - 590 * k;
      g.drawImage(scaledSprite(img, 219 * k, 590 * k, v.dpr, { crop: { x: 18, y: 25, w: 219, h: 590 } }), left, top, 219 * k, 590 * k);
      const bodyTop = top + 210 * k;
      const bodyBot = top + 580 * k;
      const lv = Math.min(1, level);
      g.fillStyle = tint;
      roundRect(g, left + 3 * k, bodyTop + (bodyBot - bodyTop) * (1 - lv), 214 * k, (bodyBot - bodyTop) * lv, 10 * k);
      g.fill();
    } else {
      const w = Math.min(54, bh * 0.36);
      const body = bh - 24;
      g.fillStyle = tint;
      g.fillRect(cx - w / 2, bottom - body * Math.min(1, level), w, body * Math.min(1, level));
      g.strokeStyle = th.text;
      g.lineWidth = 2;
      g.strokeRect(cx - w / 2, bottom - body, w, body);
      g.strokeRect(cx - w * 0.18, bottom - body - 18, w * 0.36, 18);
      if (frozen && burst) {
        segment(v, cx - w * 0.3, bottom - body * 0.8, cx + w * 0.1, bottom - body * 0.5, th.series[1]!, 2.5);
        segment(v, cx + w * 0.1, bottom - body * 0.5, cx - w * 0.2, bottom - body * 0.2, th.series[1]!, 2.5);
      }
    }
    text(v, label, cx, r.y + r.h - 4, { size: 13, weight: 700, align: 'center' });
  };
  one(r.x + r.w * 0.28, fill, false, say(v, 'Wasser', 'water'));
  // verdeckt: rechts dieselbe Flasche, ohne das Ergebnis zu zeigen
  if (v.hidden) text(v, '?', r.x + r.w * 0.72, r.y + r.h / 2, { size: 40, weight: 700, align: 'center', color: th.muted });
  else one(r.x + r.w * 0.72, fill * ICE_EXPANSION, true, say(v, 'gefroren', 'frozen'));
}

function drawIceberg(v: View, r: Rect, s: IceState): void {
  const g = v.g;
  const th = v.th;
  const sub = submergedFraction(s.salt ? SEA_DENSITY : 1000);
  const wl = r.y + r.h * 0.42;
  const photo = v.image('polarSea');
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.clip();
  if (photo) {
    drawImageFit(g, photo, r, 'cover');
    if (th.dark) {
      g.fillStyle = withAlpha(th.bg, 0.45);
      g.fillRect(r.x, r.y, r.w, r.h);
    }
  } else {
    g.fillStyle = withAlpha(th.series[0]!, 0.25);
    g.fillRect(r.x, wl, r.w, r.y + r.h - wl);
  }
  g.restore();
  const ih = Math.min((r.y + r.h - wl - 6) / sub, (wl - r.y - 4) / (1 - sub), 170);
  const cx = r.x + r.w / 2;
  const bob = Math.sin(s.time * 1.5) * 2;
  const top = wl - ih * (1 - sub) + bob;
  const berg = v.image('iceberg');
  if (berg) {
    // Foto (768 × 768): Wasserlinie bei y 180, Eis von y 17 bis 749
    const k = ih / 732;
    const shift = ih * (sub - submergedFraction(SEA_DENSITY));
    g.save();
    softShadow(g, th.dark, 10, 3);
    g.drawImage(scaledSprite(berg, 768 * k, 768 * k, v.dpr), cx - 384 * k, wl - 180 * k + bob + shift, 768 * k, 768 * k);
    g.restore();
  } else {
    const iw = ih * 0.9;
    g.beginPath();
    g.moveTo(cx - iw * 0.15, top);
    g.lineTo(cx + iw * 0.2, top + ih * 0.06);
    g.lineTo(cx + iw * 0.5, top + ih * 0.55);
    g.lineTo(cx + iw * 0.3, top + ih);
    g.lineTo(cx - iw * 0.35, top + ih);
    g.lineTo(cx - iw * 0.5, top + ih * 0.5);
    g.closePath();
    g.fillStyle = withAlpha(th.muted, 0.5);
    g.fill();
    g.strokeStyle = th.text;
    g.lineWidth = 1.5;
    g.stroke();
  }
  segment(v, r.x + 4, wl, r.x + r.w - 4, wl, th.series[0]!, 2);
  if (v.hidden) return;
  const label = say(v, `Über Wasser: etwa ${nf(v, (1 - sub) * 100)} % (${s.salt ? 'Meerwasser' : 'Süßwasser'})`, `above water: about ${nf(v, (1 - sub) * 100)} % (${s.salt ? 'sea water' : 'fresh water'})`);
  g.fillStyle = withAlpha(th.bg, 0.9);
  roundRect(g, r.x + 8, r.y + 6, Math.min(r.w - 16, 280), 24, 7);
  g.fill();
  text(v, label, r.x + 16, r.y + 23, { size: 13, weight: 700 });
}
