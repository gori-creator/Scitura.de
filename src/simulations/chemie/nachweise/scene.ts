/**
 * Versuchsaufbauten der Nachweise auf dem Labortisch. `q` (0 … 1) ist der Ablauf:
 * Reagenz zugeben, Reaktion entsteht; bei 1 steht das Ergebnis.
 */
import { roundRect, withAlpha } from '../../../sim-core';
import { drawFlame, drawGasBurner, drawGasTestTube, drawLabBench, drawTestTube, drawTubeRack, fitTubeRack, type ChemTheme, type TubeSpot } from '../../../sim-core/chem';
import { SAMPLE_INFO, type Result, type SampleId, type TestId } from './model';
import { drawSplintPhoto } from './splint-photo';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

type Img = (CanvasImageSource & { width: number; height: number }) | null;

export interface SceneOptions {
  box: Box;
  theme: ChemTheme;
  test: TestId;
  sample: SampleId;
  /** Unbekannte Probe: keine Formel am Glas verraten */
  secret: string | null;
  result: Result;
  q: number;
  image: (key: string) => Img;
  tx: (de: string, en: string) => string;
}

const clamp = (v: number): number => Math.max(0, Math.min(1, v));

/** Weißes Kupfersulfat: Foto der blauen Kristalle ohne Farbe und aufgehellt */
let whiteSalt: HTMLCanvasElement | null = null;
function bleached(img: NonNullable<Img>): CanvasImageSource {
  if (whiteSalt) return whiteSalt;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const k = c.getContext('2d');
  if (!k) return img;
  k.drawImage(img, 0, 0);
  k.globalCompositeOperation = 'saturation';
  k.fillStyle = '#808080';
  k.fillRect(0, 0, c.width, c.height);
  k.globalCompositeOperation = 'screen';
  k.fillStyle = '#c4c4c4';
  k.fillRect(0, 0, c.width, c.height);
  k.globalCompositeOperation = 'destination-in';
  k.drawImage(img, 0, 0);
  whiteSalt = c;
  return c;
}

export function drawScene(g: CanvasRenderingContext2D, o: SceneOptions): void {
  const { box: b, theme: t, result: r, tx, q } = o;
  const info = SAMPLE_INFO[o.sample];
  const small = b.w < 420;
  const name = o.secret ?? info.formula;
  const cx = b.x + b.w / 2;
  const benchTop = b.y + b.h * 0.76;
  const floor = b.y + b.h * 0.94;

  const tag = (s: string, x: number, y: number): void => {
    const fs = small ? 12 : 13;
    g.save();
    g.font = `700 ${fs}px ${t.font}`;
    const w = g.measureText(s).width + 16;
    const left = Math.max(b.x + 6, Math.min(b.x + b.w - w - 6, x - w / 2));
    roundRect(g, left, y - fs * 0.85, w, fs * 1.7, fs * 0.85);
    g.fillStyle = withAlpha(t.dark ? '#0f1624' : '#ffffff', 0.92);
    g.fill();
    g.fillStyle = t.text;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(s, left + w / 2, y + 0.5);
    g.restore();
  };

  /** Foto mit Mitte unten bei (x, y) und Höhe h */
  const photo = (img: NonNullable<Img>, x: number, y: number, h: number): void => {
    const w = (h * img.width) / img.height;
    g.drawImage(img, x - w / 2, y - h, w, h);
  };

  const pipette = (x: number, tipY: number, h: number, liquid: string): void => {
    const img = o.image('pipette');
    g.save();
    if (img) {
      // Flüssigkeit im Glasrohr, dann das Foto darüber
      g.fillStyle = liquid;
      const w = (h * img.width) / img.height;
      roundRect(g, x - w * 0.27, tipY - h * 0.5, w * 0.54, h * 0.33, w * 0.1);
      g.fill();
      photo(img, x, tipY, h);
    } else {
      g.fillStyle = withAlpha(t.text, 0.12);
      g.strokeStyle = t.text;
      g.lineWidth = 1.5;
      roundRect(g, x - 5, tipY - h * 0.72, 10, h * 0.72, 3);
      g.fill();
      g.stroke();
      g.fillStyle = '#c93a3a';
      roundRect(g, x - 8, tipY - h, 16, h * 0.28, 6);
      g.fill();
    }
    g.restore();
  };

  const drop = (x: number, y: number, size: number, color: string): void => {
    g.save();
    g.fillStyle = color;
    g.strokeStyle = 'rgba(40,70,110,0.55)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y - size * 1.6);
    g.bezierCurveTo(x + size * 0.5, y - size * 0.7, x + size, y - size * 0.3, x + size, y);
    g.arc(x, y, size, 0, Math.PI);
    g.bezierCurveTo(x - size, y - size * 0.3, x - size * 0.5, y - size * 0.7, x, y - size * 1.6);
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.8)';
    g.beginPath();
    g.arc(x - size * 0.35, y - size * 0.1, size * 0.25, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };

  g.save();
  roundRect(g, b.x, b.y, b.w, b.h, 12);
  g.clip();
  drawLabBench(g, { ...b, top: benchTop, theme: t, image: o.image('bench') });
  if (o.test === 'flamme') {
    // Raum abdunkeln, damit die Flammenfarbe wirkt
    g.fillStyle = 'rgba(12,16,28,0.8)';
    g.fillRect(b.x, b.y, b.w, b.h);
  }

  // Ständer, in dem noch Platz für Gerät darüber bleibt
  const rack = (tubes: number[], draw: (i: number, s: TubeSpot) => void, above = 0.3): TubeSpot[] => {
    const w = fitTubeRack(3, b.w * 0.84, (floor - b.y) * (1 - above));
    return drawTubeRack(g, { x: cx - w / 2, bottom: floor, w, theme: t, image: o.image('rack'), tube: (i, s) => tubes.includes(i) && draw(i, s) });
  };

  const water = withAlpha('#9cc7ee', 0.35);
  const solution = info.kind === 'gas' ? undefined : info.color ? withAlpha(info.color, 0.75) : water;

  switch (o.test) {
    case 'glimm': {
      const spots = rack([0, 1], (i, s) => {
        if (i === 0) {
          if (info.kind === 'gas') drawGasTestTube(g, { x: s.x, y: s.bottom, h: s.h, w: s.w, theme: t, stopper: true });
          else drawTestTube(g, { x: s.x, y: s.bottom, h: s.h, w: s.w, theme: t, level: 0.4, liquid: solution });
          return;
        }
        drawTestTube(g, { x: s.x, y: s.bottom, h: s.h, w: s.w, theme: t, level: info.kind === 'gas' ? 0 : 0.4, liquid: solution });
      });
      const s = spots[1]!;
      const rim = s.bottom - s.h;
      const inside = info.kind === 'gas' ? 0.32 : -0.12;
      const e = clamp(q / 0.55);
      const tipY = rim - s.h * 0.15 + (s.h * (0.15 + inside)) * e;
      const len = Math.min(b.h * 0.62, s.h * 1.05);
      const lean = 0.09;
      const img = o.image('splint');
      if (img) drawSplintPhoto(g, img, s.x, tipY, Math.sin(lean) * len, -Math.cos(lean) * len, len);
      else {
        g.save();
        g.strokeStyle = '#b5874d';
        g.lineWidth = 6;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(s.x + Math.sin(lean) * len, tipY - Math.cos(lean) * len);
        g.lineTo(s.x, tipY);
        g.stroke();
        g.restore();
      }
      const burn = r.positive ? clamp((q - 0.55) / 0.35) : 0;
      const ember = o.sample === 'co2' ? 1 - clamp((q - 0.55) / 0.35) : 1;
      if (ember > 0) {
        const gl = g.createRadialGradient(s.x, tipY, 0, s.x, tipY, s.w * 0.42);
        gl.addColorStop(0, `rgba(255,220,120,${ember})`);
        gl.addColorStop(0.35, `rgba(240,84,30,${0.95 * ember})`);
        gl.addColorStop(1, 'rgba(230,60,20,0)');
        g.fillStyle = gl;
        g.beginPath();
        g.arc(s.x, tipY, s.w * 0.42, 0, Math.PI * 2);
        g.fill();
      }
      if (burn > 0) {
        const hh = s.h * 0.46 * burn;
        const gl = g.createRadialGradient(s.x, tipY - hh * 0.4, 0, s.x, tipY - hh * 0.4, hh * 1.3);
        gl.addColorStop(0, 'rgba(255,214,90,0.5)');
        gl.addColorStop(1, 'rgba(255,190,60,0)');
        g.fillStyle = gl;
        g.fillRect(s.x - hh * 1.4, tipY - hh * 1.8, hh * 2.8, hh * 2.8);
        drawFlame(g, { x: s.x, y: tipY + s.w * 0.1, h: hh, theme: t, sooty: 0.7 });
      }
      tag(name, spots[0]!.x, spots[0]!.bottom - spots[0]!.h - (small ? 26 : 34));
      break;
    }

    case 'knall': {
      const img = o.image('brenner');
      const bh = b.h * 0.42;
      const fx = b.x + b.w * 0.68;
      const out = r.show === 'pop' && o.sample === 'co2' && q > 0.6;
      drawGasBurner(g, { x: fx, y: floor, h: bh, theme: t, air: 0.8, flame: out ? 0 : bh * (o.sample === 'o2' ? 0.62 : 0.5), hose: 1, image: img, imageSleeve: [0.548, 0.648], imageTube: 0.045 });
      // Reagenzglas mit der Öffnung schräg nach unten zur Flamme
      const L = Math.min(b.w * 0.5, b.h * 0.66);
      const ang = Math.PI / 2 + 0.3;
      const e = clamp(q / 0.5);
      const mx = fx - b.w * 0.035 - (1 - e) * b.w * 0.14;
      const my = floor - bh - bh * 0.2;
      const bx = mx - Math.sin(ang) * L;
      const by = my + Math.cos(ang) * L;
      const tw = L * 0.18;
      g.save();
      g.translate(bx, by);
      g.rotate(ang);
      drawTestTube(g, { x: 0, y: 0, h: L, w: tw, theme: t, level: 0 });
      // Reagenzglasklammer aus Holz
      const wood = g.createLinearGradient(0, -L * 0.34, 0, -L * 0.24);
      wood.addColorStop(0, '#d9ab70');
      wood.addColorStop(1, '#a87642');
      g.fillStyle = wood;
      g.strokeStyle = '#7d5529';
      g.lineWidth = 1;
      roundRect(g, -tw * 2.6, -L * 0.33, tw * 3.35, L * 0.05, 3);
      g.fill();
      g.stroke();
      roundRect(g, -tw * 2.6, -L * 0.27, tw * 3.35, L * 0.05, 3);
      g.fill();
      g.stroke();
      g.fillStyle = '#8b95a3';
      roundRect(g, -tw * 1.25, -L * 0.34, tw * 0.22, L * 0.13, 2);
      g.fill();
      g.restore();
      if (r.positive) {
        const a = clamp((q - 0.55) / 0.3);
        if (a > 0) {
          const fl = g.createRadialGradient(mx, my, 0, mx, my, tw * 2.4 * a);
          fl.addColorStop(0, 'rgba(255,240,190,0.95)');
          fl.addColorStop(0.35, 'rgba(255,170,70,0.7)');
          fl.addColorStop(1, 'rgba(255,120,40,0)');
          g.fillStyle = fl;
          g.beginPath();
          g.arc(mx, my, tw * 2.4 * a, 0, Math.PI * 2);
          g.fill();
          const fs = small ? 24 : 34;
          const px = Math.min(b.x + b.w - fs * 2, mx + tw * 0.4);
          const py = b.y + fs * 1.5;
          g.save();
          g.globalAlpha = a;
          g.font = `900 ${fs}px ${t.font}`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.lineWidth = fs * 0.28;
          g.lineJoin = 'round';
          g.strokeStyle = t.dark ? '#0f1624' : '#ffffff';
          const word = tx('Plopp!', 'Pop!');
          g.strokeText(word, px, py);
          g.fillStyle = t.series[3]!;
          g.fillText(word, px, py);
          g.restore();
        }
      }
      tag(name, bx + Math.sin(ang) * L * 0.62, by - Math.cos(ang) * L * 0.62 - tw * 1.35 - 8);
      break;
    }

    case 'kalk': {
      const done = clamp((q - 0.2) / 0.7);
      const cyl = o.image('gas');
      const spots = rack(
        [1, 2],
        (i, s) => {
          const cloudy = i === 1 && r.positive;
          const milk = cloudy ? `rgba(244,244,240,${0.35 + 0.6 * done})` : water;
          drawTestTube(g, { x: s.x, y: s.bottom, h: s.h, w: s.w, theme: t, level: 0.5, liquid: milk });
          if (cloudy) {
            // Trübung: weißer Schleier, unten dichter
            g.save();
            g.beginPath();
            g.rect(s.x - s.w * 0.44, s.bottom - s.h * 0.5, s.w * 0.88, s.h * 0.5 - s.w * 0.4);
            g.arc(s.x, s.bottom - s.w * 0.45, s.w * 0.42, 0, Math.PI);
            g.clip();
            const gr = g.createLinearGradient(0, s.bottom - s.h * 0.5, 0, s.bottom);
            gr.addColorStop(0, `rgba(255,255,255,${0.45 * done})`);
            gr.addColorStop(1, `rgba(255,255,255,${0.95 * done})`);
            g.fillStyle = gr;
            g.fillRect(s.x - s.w, s.bottom - s.h * 0.5, s.w * 2, s.h * 0.5);
            g.restore();
          }
          if (i === 1) {
            // Einleitungsrohr und Blasen
            const end = s.bottom - s.w * 0.9;
            const top = s.bottom - s.h - s.w * 0.75;
            const from = { x: b.x + b.w * (small ? 0.1 : 0.12), y: floor - b.h * 0.5 };
            g.save();
            g.lineJoin = 'round';
            g.lineCap = 'round';
            const path = (): void => {
              g.beginPath();
              g.moveTo(from.x, from.y);
              g.bezierCurveTo(from.x + b.w * 0.05, top, from.x + b.w * 0.06, top, from.x + b.w * 0.14, top);
              g.lineTo(s.x - s.w * 0.1, top);
              g.quadraticCurveTo(s.x, top, s.x, top + s.w * 0.12);
              g.lineTo(s.x, end);
            };
            for (const [w0, c] of [
              [s.w * 0.2, t.dark ? '#b9c9dc' : '#6d829c'],
              [s.w * 0.13, t.dark ? '#33445c' : '#e6eff8'],
              [s.w * 0.04, 'rgba(255,255,255,0.9)'],
            ] as const) {
              g.strokeStyle = c;
              g.lineWidth = w0;
              path();
              g.stroke();
            }
            for (let k = 0; k < 7; k++) {
              const y = end + s.w * 0.1 - ((k + (q < 1 ? (q * 9) % 1 : 0)) / 7) * (s.h * 0.46 - s.w * 0.9);
              const x = s.x + (k % 2 ? 1 : -1) * s.w * (0.2 + 0.07 * (k % 3));
              g.fillStyle = 'rgba(255,255,255,0.75)';
              g.strokeStyle = 'rgba(60,90,130,0.7)';
              g.lineWidth = 1;
              g.beginPath();
              g.arc(x, y, s.w * (0.06 + 0.02 * (k % 3)), 0, Math.PI * 2);
              g.fill();
              g.stroke();
            }
            g.restore();
          }
        },
        0.24,
      );
      const gx = b.x + b.w * (small ? 0.1 : 0.12);
      if (info.kind === 'gas') {
        if (cyl) photo(cyl, gx, floor, b.h * 0.56);
        else {
          g.fillStyle = '#7b8697';
          roundRect(g, gx - b.w * 0.05, floor - b.h * 0.5, b.w * 0.1, b.h * 0.5, 10);
          g.fill();
        }
      } else drawTestTube(g, { x: gx, y: floor, h: b.h * 0.5, theme: t, level: 0.5, liquid: solution });
      tag(name, gx + (small ? 14 : 0), floor - b.h * (small ? 0.2 : 0.22));
      tag(tx('nachher', 'after'), spots[1]!.x - 8, floor + b.h * 0.02);
      tag(tx('vorher', 'before'), spots[2]!.x + 8, floor + b.h * 0.02);
      break;
    }

    case 'wasser': {
      const img = o.image('salz');
      const size = Math.min(b.w * 0.62, b.h * 0.74);
      const wet = r.positive ? clamp((q - 0.4) / 0.5) : 0;
      const bottom = floor + size * 0.12;
      if (img) {
        const w = size;
        const y = bottom - w * 0.88;
        g.drawImage(bleached(img), cx - w / 2, y, w, w);
        if (wet > 0) {
          g.save();
          g.globalAlpha = wet;
          g.drawImage(img, cx - w / 2, y, w, w);
          g.restore();
        }
      } else {
        g.save();
        g.fillStyle = withAlpha('#cfe2f5', 0.6);
        g.strokeStyle = '#7f96b0';
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(cx, floor - size * 0.12, size * 0.42, size * 0.15, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = wet > 0.5 ? r.color! : '#f7f7f5';
        g.beginPath();
        g.ellipse(cx, floor - size * 0.14, size * 0.28, size * 0.22, 0, Math.PI, 0);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
      if (info.kind !== 'gas') {
        const tip = bottom - size * 0.86;
        const h = Math.min(b.h * 0.46, tip - b.y + b.h * 0.16);
        pipette(cx, tip, h, solution ?? water);
        if (q < 0.4) drop(cx, tip + size * 0.3 * (q / 0.4), 6, withAlpha('#7fb4e6', 0.9));
        else drop(cx, tip + 13, 5, withAlpha('#7fb4e6', 0.9));
        tag(name, cx + b.w * 0.2, tip - h * 0.45);
      } else {
        const cyl = o.image('gas');
        const gx = b.x + b.w * 0.88;
        if (cyl) photo(cyl, gx, floor - b.h * 0.06, b.h * 0.5);
        tag(`${name} · ${tx('trocken', 'dry')}`, cyl ? gx - b.w * 0.05 : cx, cyl ? floor - b.h * 0.62 : b.y + b.h * 0.2);
      }
      tag(tx('Kupfersulfat', 'copper sulfate'), cx, floor + b.h * 0.025);
      break;
    }

    case 'silber':
    case 'barium': {
      const fall = r.positive ? clamp((q - 0.35) / 0.6) : 0;
      const spots = rack([0, 1], (i, s) => {
        const lv = i === 0 ? 0.42 : 0.42 + 0.06 * clamp(q / 0.35);
        const geo = drawTestTube(g, { x: s.x, y: s.bottom, h: s.h, w: s.w, theme: t, level: info.kind === 'gas' ? 0 : lv, liquid: solution });
        if (i !== 1 || fall <= 0) return;
        const col = r.color!;
        const hw = geo.halfWidth * 0.94;
        g.save();
        g.beginPath();
        g.rect(s.x - hw, geo.surface, hw * 2, s.bottom - geo.surface - hw);
        g.arc(s.x, s.bottom - hw - 1.5, hw, 0, Math.PI);
        g.clip();
        // Schlieren in der Lösung und Bodensatz
        const gr = g.createLinearGradient(0, geo.surface, 0, s.bottom);
        gr.addColorStop(0, withAlpha(col, 0.35 * fall));
        gr.addColorStop(0.5, withAlpha(col, 0.7 * fall));
        gr.addColorStop(1, withAlpha(col, 0.95 * fall));
        g.fillStyle = gr;
        g.fillRect(s.x - hw, geo.surface, hw * 2, s.bottom - geo.surface);
        let seed = 3;
        const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const depth = s.bottom - geo.surface;
        for (let k = 0; k < 46; k++) {
          const px = s.x + (rnd() - 0.5) * hw * 1.9;
          const goal = 1 - rnd() ** 1.8 * 0.95;
          const py = geo.surface + depth * goal * fall;
          const rad = s.w * (0.05 + 0.06 * rnd());
          g.fillStyle = withAlpha(col, 0.95);
          g.strokeStyle = 'rgba(70,80,100,0.22)';
          g.lineWidth = 1;
          g.beginPath();
          g.arc(px, py, rad, 0, Math.PI * 2);
          g.fill();
          g.stroke();
        }
        g.restore();
      });
      const s = spots[1]!;
      const rim = s.bottom - s.h;
      const h = Math.min(b.h * 0.42, rim - b.y + b.h * 0.12);
      const reagent = withAlpha('#b9d4ee', 0.7);
      pipette(s.x, rim - 12, h, reagent);
      if (q < 0.35) drop(s.x, rim + s.h * 0.4 * (q / 0.35), 5, withAlpha('#8fbce6', 0.95));
      else drop(s.x, rim + 6, 4.5, withAlpha('#8fbce6', 0.95));
      const bottle = o.image('flasche');
      const bx = b.x + b.w * (small ? 0.88 : 0.87);
      const bh = b.h * 0.36;
      if (bottle) photo(bottle, bx, floor + b.h * 0.01, bh);
      const [formula, x0] = o.test === 'silber' ? ['AgNO₃', bx] : ['BaCl₂', bx];
      tag(formula, x0, floor - bh * 0.3);
      tag(name, spots[0]!.x, rim - (small ? 16 : 20));
      break;
    }

    case 'flamme': {
      const img = o.image('brenner');
      const bh = b.h * 0.44;
      const fh = b.h * 0.4;
      const bx = cx - b.w * 0.06;
      const e = clamp(q / 0.45);
      const tint = r.positive ? clamp((q - 0.4) / 0.4) : 0;
      if (tint > 0) {
        const glow = g.createRadialGradient(bx, floor - bh - fh * 0.4, 0, bx, floor - bh - fh * 0.4, b.h * 0.62);
        glow.addColorStop(0, withAlpha(r.color!, 0.5 * tint));
        glow.addColorStop(1, withAlpha(r.color!, 0));
        g.fillStyle = glow;
        g.fillRect(b.x, b.y, b.w, b.h);
      }
      // Brenner und Flamme immer in den Farben für dunklen Hintergrund
      drawGasBurner(g, { x: bx, y: floor, h: bh, theme: { ...t, dark: true }, air: 1, flame: fh * 0.62, hose: -1, image: img, imageSleeve: [0.548, 0.648], imageTube: 0.045 });
      const my = floor - bh;
      if (tint > 0) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (const [ws, hs, a] of [
          [0.2, 1, 0.55],
          [0.13, 0.8, 0.75],
          [0.07, 0.55, 0.6],
        ] as const) {
          const hh = fh * hs;
          const ww = fh * ws;
          const gr = g.createLinearGradient(0, my, 0, my - hh);
          gr.addColorStop(0, withAlpha(r.color!, 0.15 * tint));
          gr.addColorStop(0.35, withAlpha(r.color!, a * tint));
          gr.addColorStop(1, withAlpha(r.color!, 0.05 * tint));
          g.fillStyle = gr;
          g.beginPath();
          g.moveTo(bx - ww * 0.4, my);
          g.bezierCurveTo(bx - ww * 1.3, my - hh * 0.35, bx - ww * 0.45, my - hh * 0.75, bx, my - hh);
          g.bezierCurveTo(bx + ww * 0.45, my - hh * 0.75, bx + ww * 1.3, my - hh * 0.35, bx + ww * 0.4, my);
          g.closePath();
          g.fill();
        }
        g.restore();
      }
      // Magnesiastäbchen am Flammensaum
      const tipX = bx + fh * 0.1 + (1 - e) * b.w * 0.2;
      const tipY = my - fh * 0.2;
      const rx = b.x + b.w * 0.95 + (1 - e) * b.w * 0.2;
      const ry = tipY - b.h * 0.16;
      g.save();
      g.lineCap = 'round';
      g.lineWidth = small ? 5 : 7;
      g.strokeStyle = '#aab2bd';
      g.beginPath();
      g.moveTo(rx, ry);
      g.lineTo(tipX, tipY);
      g.stroke();
      g.lineWidth = small ? 2 : 3;
      g.strokeStyle = '#ffffff';
      g.beginPath();
      g.moveTo(rx, ry - 1);
      g.lineTo(tipX, tipY - 1);
      g.stroke();
      if (info.kind !== 'gas') {
        g.fillStyle = withAlpha(r.positive ? r.color! : '#dfe6ef', 0.95);
        g.beginPath();
        g.arc(tipX, tipY, small ? 4.5 : 6, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      tag(name, b.x + b.w * 0.76, my - fh * 0.2 - b.h * 0.2);
      break;
    }
  }

  if (r.show === 'none') {
    // Test passt nicht: Hinweis gut lesbar über dem Aufbau
    const s = tx('Test passt nicht zur Probe', 'Test does not suit the sample');
    const fs = small ? 14 : 17;
    g.font = `800 ${fs}px ${t.font}`;
    const w = g.measureText(s).width + 36;
    const y = b.y + b.h * 0.52;
    roundRect(g, cx - w / 2, y - fs * 1.2, w, fs * 2.4, fs * 1.2);
    g.fillStyle = t.dark ? '#1c2635' : '#ffffff';
    g.fill();
    g.strokeStyle = t.series[3]!;
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = t.series[3]!;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(s, cx, y + 1);
  }
  g.restore();

  g.save();
  roundRect(g, b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1, 12);
  g.strokeStyle = withAlpha(t.muted, 0.3);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}
