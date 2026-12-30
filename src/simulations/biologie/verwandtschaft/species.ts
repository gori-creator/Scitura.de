/** Tiere als Foto (wenn geladen) oder gezeichnet, in ein Rechteck eingepasst. */
import type { Rect } from '../../../sim-core';
import type { BioView } from '../../../sim-core/bio';
import * as art from './art';
import * as pairs from './art-pairs';
import type { G } from './art-util';

interface Art {
  draw: (g: G) => void;
  /** Ausschnitt der Zeichnung: x, y, Breite, Höhe */
  box: readonly [number, number, number, number];
  /** Schlüssel des Fotos */
  photo?: string;
}

const ART: Record<string, Art> = {
  forelle: { draw: (g) => art.drawTrout(g), box: [0, 3, 100, 44], photo: 'forelle' },
  frosch: { draw: art.drawFrog, box: [16, 14, 82, 64], photo: 'frosch' },
  eidechse: { draw: (g) => art.drawLizard(g), box: [0, 16, 102, 29], photo: 'eidechse' },
  amsel: { draw: art.drawBlackbird, box: [1, 20, 96, 76], photo: 'amsel' },
  maus: { draw: (g) => art.drawMouse(g), box: [2, 16, 98, 50], photo: 'maus' },
  mensch: { draw: art.drawHuman, box: [0, 2, 78, 90] },
  krokodil: { draw: art.drawCroc, box: [0, 6, 120, 34] },
  delfin: { draw: pairs.drawDolphin, box: [0, 1, 119, 54], photo: 'delfin' },
  hai: { draw: pairs.drawShark, box: [0, 0, 120, 55], photo: 'hai' },
  schmetterling: { draw: (g) => pairs.drawButterfly(g), box: [2, 2, 96, 73], photo: 'schmetterling' },
  fledermaus: { draw: (g) => pairs.drawBat(g), box: [1, 4, 118, 54], photo: 'fledermaus' },
  maulwurf: { draw: pairs.drawMole, box: [1, 9, 99, 42], photo: 'maulwurf' },
  grille: { draw: pairs.drawCricket, box: [1, 8, 99, 43], photo: 'grille' },
};

/** Zeichnet das Tier mittig in `r`; `tilt` dreht nur das Foto (Delfin im Sprung wird waagerecht) */
export function drawSpecies(v: BioView, id: string, r: Rect, o: { alpha?: number; tilt?: number } = {}): void {
  const g = v.g;
  const a = ART[id]!;
  const img = a.photo ? v.image(a.photo) : null;
  g.save();
  g.globalAlpha *= (o.alpha ?? 1) * (v.th.dark ? 0.95 : 1);
  if (img) {
    // gedreht liegt das Tier flacher im Bild und darf größer werden
    const k = Math.min(r.w / img.width, r.h / img.height) * (o.tilt ? 1.35 : 1);
    g.translate(r.x + r.w / 2, r.y + r.h / 2);
    g.rotate(o.tilt ?? 0);
    g.drawImage(img, (-img.width * k) / 2, (-img.height * k) / 2, img.width * k, img.height * k);
  } else {
    const [x, y, w, h] = a.box;
    const k = Math.min(r.w / w, r.h / h);
    g.translate(r.x + r.w / 2, r.y + r.h / 2);
    g.scale(k, k);
    g.translate(-x - w / 2, -y - h / 2);
    a.draw(g);
  }
  g.restore();
}
