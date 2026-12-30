/** Große Schalter im Bild für die kleinen Moleküle (mit Bild des Moleküls). */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { disaccharide, palette, ring, tryptophan } from './molecules';

export type Small = 'lac' | 'glu' | 'trp' | 'klein';

/** Gezeichnetes Milchglas als Ersatz für das Foto */
function glass(v: PanelView, x: number, y: number, h: number): void {
  const g = v.g;
  const w = h * 0.62;
  const path = (top: number): void => {
    g.beginPath();
    g.moveTo(x - w / 2 + (top * w) / 8, y - h / 2 + top * h);
    g.lineTo(x + w / 2 - (top * w) / 8, y - h / 2 + top * h);
    g.lineTo(x + w * 0.38, y + h / 2);
    g.lineTo(x - w * 0.38, y + h / 2);
    g.closePath();
  };
  path(0);
  g.fillStyle = withAlpha(v.th.series[0]!, 0.14);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.2;
  g.stroke();
  path(0.2);
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  gr.addColorStop(0, '#d9dde6');
  gr.addColorStop(0.4, '#ffffff');
  gr.addColorStop(1, '#c9ced9');
  g.fillStyle = gr;
  g.fill();
}

function icon(v: PanelView, kind: Small, x: number, y: number, s: number): void {
  if (kind === 'lac') {
    const img = v.image('milk');
    const h = s * 2.3;
    if (img) v.g.drawImage(img, x - s * 1.2 - (h * img.width) / img.height / 2, y - h / 2, (h * img.width) / img.height, h);
    else glass(v, x - s * 1.2, y, h * 0.9);
    disaccharide(v, x + s * 0.55, y, s * 0.46, false);
  } else if (kind === 'glu') ring(v, x, y, s * 0.75, palette(v).glucose);
  else if (kind === 'trp') tryptophan(v, x - s * 0.15, y + s * 0.15, s * 0.65);
  else {
    disaccharide(v, x - s * 0.8, y, s * 0.4, true);
    tryptophan(v, x + s * 0.75, y + s * 0.1, s * 0.45);
  }
}

export function drawSwitch(v: PanelView, r: Rect, kind: Small, on: boolean, id = kind): void {
  const g = v.g;
  const color = kind === 'lac' ? palette(v).lactose : kind === 'glu' ? palette(v).glucose : kind === 'trp' ? palette(v).trp : v.th.series[0]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, r.h / 2);
  g.fillStyle = on ? mixColor(color, v.th.dark ? '#141c29' : '#ffffff', v.th.dark ? 0.68 : 0.8) : withAlpha(v.th.text, v.th.dark ? 0.07 : 0.04);
  g.fill();
  g.strokeStyle = on ? color : withAlpha(v.th.text, 0.2);
  g.lineWidth = on ? 2.2 : 1.2;
  g.stroke();
  g.restore();
  // Schiebeschalter rechts
  const kh = Math.min(22, r.h - 14);
  const kw = kh * 1.8;
  const kx = r.x + r.w - kw - 9;
  const ky = r.y + (r.h - kh) / 2;
  roundRect(g, kx, ky, kw, kh, kh / 2);
  g.fillStyle = on ? color : withAlpha(v.th.text, 0.25);
  g.fill();
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.35)';
  g.shadowBlur = 4;
  g.shadowOffsetY = 1;
  g.beginPath();
  g.arc(on ? kx + kw - kh / 2 : kx + kh / 2, ky + kh / 2, kh / 2 - 2.5, 0, Math.PI * 2);
  g.fillStyle = '#ffffff';
  g.fill();
  g.restore();
  const s = Math.min(14, r.h * 0.3);
  const iconW = r.w > 150 ? s * 3.6 : 0;
  if (iconW) icon(v, kind, r.x + 8 + iconW / 2, r.y + r.h / 2, s);
  const tx = r.x + 12 + iconW;
  const room = kx - tx - 6;
  const name = v.tr(kind === 'klein' ? 't_small' : `t_${kind}`);
  const state = v.tr(on ? 'there' : 'absent');
  label(v, name, tx, r.y + r.h / 2 - 8, { size: fit(v, name, 14, room, 700), weight: 700 });
  label(v, state, tx, r.y + r.h / 2 + 9, { size: fit(v, state, 12, room), color: v.th.muted });
  v.hit(`sw_${id}`, r, `${name}: ${state}`);
}
