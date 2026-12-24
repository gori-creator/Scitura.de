import { L, type Txt } from './common';
import type { ArchId, CounterId, PlatonicId } from './model';

export const NAMES: Record<PlatonicId, Txt> = {
  tetra: L('Tetraeder', 'Tetrahedron'),
  hexa: L('Würfel', 'Cube'),
  okta: L('Oktaeder', 'Octahedron'),
  dodeka: L('Dodekaeder', 'Dodecahedron'),
  ikosa: L('Ikosaeder', 'Icosahedron'),
};
export const COUNTER_NAMES: Record<CounterId, Txt> = {
  doppel: L('Doppelpyramide', 'Double pyramid'),
  delle: L('Eingedrücktes Ikosaeder', 'Dented icosahedron'),
};
export const ARCH_NAMES: Record<ArchId, Txt> = {
  fussball: L('Fußball-Körper', 'Football solid'),
  stumpftetra: L('abgestumpftes Tetraeder', 'truncated tetrahedron'),
  stumpfokta: L('abgestumpftes Oktaeder', 'truncated octahedron'),
  kubokta: L('Kuboktaeder', 'cuboctahedron'),
};
/** Name der Flächen */
export const POLYGON: Record<number, Txt> = {
  3: L('Dreiecke', 'triangles'),
  4: L('Quadrate', 'squares'),
  5: L('Fünfecke', 'pentagons'),
  6: L('Sechsecke', 'hexagons'),
  7: L('Siebenecke', 'heptagons'),
  8: L('Achtecke', 'octagons'),
};
