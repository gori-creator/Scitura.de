/** Namen und gezeichnete Ersatzbilder der Arten; Fotos stehen unter demselben Schlüssel. */
import { withAlpha } from '../../../sim-core';
import { L, photo, type BiText, type PanelView } from '../../../sim-core/bio';

export const NAMES: Readonly<Record<string, BiText>> = {
  graeser: L('Gräser', 'grasses'),
  klee: L('Rotklee', 'red clover'),
  loewenzahn: L('Löwenzahn', 'dandelion'),
  heuschrecke: L('Grashüpfer', 'grasshopper'),
  honigbiene: L('Honigbiene', 'honeybee'),
  schnecke: L('Schnecke', 'snail'),
  schmetterling: L('Tagpfauenauge', 'peacock butterfly'),
  spinne: L('Kreuzspinne', 'garden spider'),
  grasfrosch: L('Grasfrosch', 'common frog'),
  zauneidechse: L('Zauneidechse', 'sand lizard'),
  amsel: L('Amsel', 'blackbird'),
  weizenaehren: L('Weizen', 'wheat'),
  feldmaus: L('Feldmaus', 'common vole'),
  feldhase: L('Feldhase', 'brown hare'),
  blaumeise: L('Blaumeise', 'blue tit'),
  waldkauz: L('Waldkauz', 'tawny owl'),
  fledermaus: L('Fledermaus', 'bat'),
  storch: L('Weißstorch', 'white stork'),
  reh: L('Reh', 'roe deer'),
  fuchs: L('Fuchs', 'fox'),
  eiche: L('Eiche', 'oak'),
  pilze: L('Pilze', 'fungi'),
};
/** kurze Namen für enge Stellen */
export const SHORT: Readonly<Record<string, BiText>> = {
  schmetterling: L('Falter', 'butterfly'),
  honigbiene: L('Biene', 'bee'),
  zauneidechse: L('Eidechse', 'lizard'),
  spinne: L('Spinne', 'spider'),
  grasfrosch: L('Frosch', 'frog'),
};
const PLANTS = new Set(['graeser', 'klee', 'loewenzahn', 'weizenaehren', 'eiche', 'pilze']);

/** Art um (x, y) in ein Quadrat mit Seite `s` zeichnen */
export function creature(v: PanelView, sp: string, x: number, y: number, s: number, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  if (!photo(v, sp, { x: x - s / 2, y: y - s / 2, w: s, h: s })) {
    // Ersatz, solange das Foto lädt: Blatt für Pflanzen, Tropfenform für Tiere
    const col = PLANTS.has(sp) ? '#4f9a4a' : '#9a6a3c';
    g.fillStyle = col;
    g.beginPath();
    if (PLANTS.has(sp)) {
      g.moveTo(x, y + s * 0.4);
      g.quadraticCurveTo(x - s * 0.4, y - s * 0.05, x, y - s * 0.4);
      g.quadraticCurveTo(x + s * 0.4, y - s * 0.05, x, y + s * 0.4);
    } else {
      g.ellipse(x - s * 0.06, y + s * 0.06, s * 0.3, s * 0.2, 0, 0, Math.PI * 2);
      g.ellipse(x + s * 0.26, y - s * 0.06, s * 0.13, s * 0.12, 0, 0, Math.PI * 2);
    }
    g.fill();
    g.strokeStyle = withAlpha('#000000', 0.25);
    g.lineWidth = 1;
    g.stroke();
  }
  g.restore();
}
