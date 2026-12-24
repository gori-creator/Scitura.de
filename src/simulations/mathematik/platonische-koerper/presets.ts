/** Beispiele im Menü; jedes zeigt genau, was sein Name sagt. */
import { L } from './common';

/** Behält die genauen Auswahlwerte im Typ. */
const preset = <const V>(id: string, de: string, en: string, values: V) => ({ id, label: L(de, en), values });

export const PRESETS = [
  preset('wuerfel', 'Würfel: 12 Kanten zählen', 'Cube: count the 12 edges', { mode: 'koerper', so: 'hexa', mk: 'k', zn: 30 }),
  preset('dodeka', 'Dodekaeder: 12 Flächen', 'Dodecahedron: 12 faces', { mode: 'koerper', so: 'dodeka', mk: 'f', zn: 30 }),
  preset('doppel', 'Gegenbeispiel: Doppelpyramide', 'Counterexample: double pyramid', { mode: 'koerper', so: 'doppel' }),
  preset('delle', 'Gegenbeispiel: nicht konvex', 'Counterexample: not convex', { mode: 'koerper', so: 'delle' }),
  preset('sechseck', 'Drei Sechsecke: nur flach', 'Three hexagons: only flat', { mode: 'fuenf', vp: '6', vq: 3, fu: 0 }),
  preset('fuenfdrei', 'Fünf Dreiecke zur Ecke geklappt', 'Five triangles folded into a corner', { mode: 'fuenf', vp: '3', vq: 5, fu: 100 }),
  preset('fuenfeck', 'Drei Fünfecke: Lücke 36°', 'Three pentagons: 36° gap', { mode: 'fuenf', vp: '5', vq: 3, fu: 0 }),
  preset('kreuz', 'Würfelnetz zusammenfalten', 'Fold up a cube net', { mode: 'netz', nt: 'hexa', nr: 1, fa: 60 }),
  preset('dodekanetz', 'Zwei Blumen: Dodekaedernetz', 'Two flowers: dodecahedron net', { mode: 'netz', nt: 'dodeka', nr: 1, fa: 0 }),
  preset('rahmen', 'Loch: e − k + f = 0', 'Hole: v − e + f = 0', { mode: 'euler', ek: 'rahmen' }),
  preset('ball', 'Fußball-Körper: 60 Ecken', 'Football solid: 60 vertices', { mode: 'euler', ek: 'fussball' }),
  preset('prisma8', 'Prisma mit Achteck', 'Octagonal prism', { mode: 'euler', ek: 'prisma', en: 8 }),
  preset('stern', 'Zwei Tetraeder ineinander', 'Two tetrahedra interlocked', { mode: 'dual', dk: 'tetra', dt: 100 }),
  preset('dualw', 'Würfel und Oktaeder', 'Cube and octahedron', { mode: 'dual', dk: 'hexa', dt: 0 }),
  preset('volumen', 'Gleiches Volumen: Oberfläche', 'Same volume: surface area', { mode: 'masse', mm: 'ikosa', a: 4, gl: 'volumen' }),
  preset('kante', 'Gleiche Kante 4 cm', 'Same edge 4 cm', { mode: 'masse', mm: 'dodeka', a: 4, gl: 'kante' }),
  preset('methan', 'Methan: Tetraederwinkel', 'Methane: tetrahedral angle', { mode: 'natur', nx: 'methan' }),
  preset('wuerfelsatz', 'Spielwürfel mit 4 bis 20 Flächen', 'Dice with 4 to 20 faces', { mode: 'natur', nx: 'wuerfel' }),
];
