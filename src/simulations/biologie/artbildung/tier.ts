/** Ein Tier als Foto (wenn geladen) oder gezeichnet, in gemeinsamem Maßstab. */
import type { BioView } from '../../../sim-core/bio';
import type { Rect } from '../../../sim-core';
import * as birds from './art-birds';
import * as mammals from './art-mammals';
import type { G } from './art-util';
import type { Animal } from './model';

interface Art {
  draw: (g: G) => void;
  /** Feld der Zeichnung und Bodenlinie */
  w: number;
  h: number;
  ground: number;
  /** Zentimeter je Feldeinheit (Größenvergleich) */
  cm: number;
}

const mammal = (draw: (g: G) => void, cm: number): Art => ({ draw, w: 124, h: 100, ground: 96, cm });
const bird = (draw: (g: G) => void, cm: number): Art => ({ draw, w: 100, h: 100, ground: 93, cm });

export const ART: Record<Animal, Art> = {
  dogge: mammal(mammals.drawDogge, 1.3),
  dackel: mammal(mammals.drawDackel, 0.68),
  pferd: mammal(mammals.drawHorse, 2.5),
  esel: mammal(mammals.drawDonkey, 1.95),
  maultier: mammal(mammals.drawMule, 2.3),
  amsel: bird(birds.drawBlackbird, 0.3),
  singdrossel: bird(birds.drawThrush, 0.28),
  rabenkraehe: bird(birds.drawCarrionCrow, 0.55),
  nebelkraehe: bird(birds.drawHoodedCrow, 0.55),
};

/** Schatten am Boden und das Tier; `scale` = Pixel je Feldeinheit, `cx` Mitte, `gy` Boden */
export function drawAnimal(v: BioView, id: Animal, cx: number, gy: number, scale: number, mirror = false): void {
  const g = v.g;
  const a = ART[id];
  mammals.groundShadow(g, cx, gy, a.w * scale * 0.34);
  const img = v.image(id);
  g.save();
  g.translate(cx, gy);
  if (mirror) g.scale(-1, 1);
  if (v.th.dark) g.globalAlpha = 0.94;
  if (img) {
    // Fotos füllen etwa 90 % des Bildes
    const k = Math.min((a.w * scale) / img.width, (a.h * scale) / img.height);
    g.drawImage(img, (-img.width * k) / 2, -img.height * k * 0.95, img.width * k, img.height * k);
  } else {
    g.scale(scale, scale);
    g.translate(-a.w / 2, -a.ground);
    a.draw(g);
  }
  g.restore();
}

/** größter Maßstab, bei dem das Tier in das Rechteck passt */
export const fitScale = (id: Animal, r: Rect): number => Math.min(r.w / ART[id].w, r.h / ART[id].h);
