/** Beispiele: je Ansicht typische Fälle und eine Falle. */
const L = (de: string, en: string) => ({ de, en });
const val = (values: Record<string, string | number | boolean>) => values;
const build = (bm: string, bs = 1, bh = false, bd = '', va = 32, vh = 28) => val({ mode: 'bauen', bm, bd, bs, bh, va, vh });
const mesh = (nk: string, nn: string, nl = false) => val({ mode: 'netz', nk, nn, nl, va: 32, vh: 28 });
const print = (bm: string, sh: string, sn: number, va = 32, vh = 28) => val({ mode: 'schichten', bm, bd: '', sh, sn, sf: '20', va, vh });
export const PRESETS = [
  { id: 'loch', label: L('Würfel mit Loch', 'Cube with a hole'), values: build('wuerfel', 2) },
  { id: 'tasse', label: L('Tasse aus vier Schritten', 'Mug from four steps'), values: build('tasse', 4) },
  { id: 'reihenfolge', label: L('Tasse in falscher Reihenfolge', 'Mug in the wrong order'), values: build('tasse', 2, false, 'z+0,0,0,44,44,50;z-0,0,4,36,36,48;q+20,0,10,36,8,30;q-27,0,17,10,12,16', 20, 55) },
  { id: 'rund', label: L('Spielwürfel: Ecken abrunden', 'Die: rounding the corners'), values: build('spielwuerfel', 2, true) },
  { id: 'figur', label: L('Spielfigur aus drei Körpern', 'Game piece from three solids'), values: build('figur', 3) },
  { id: 'grob', label: L('Kugel aus wenigen Dreiecken', 'Sphere from few triangles'), values: mesh('kugel', '6') },
  { id: 'fein', label: L('Kugel aus vielen Dreiecken', 'Sphere from many triangles'), values: mesh('kugel', '32') },
  { id: 'offen', label: L('Netz mit fehlendem Dreieck', 'Mesh with a missing triangle'), values: mesh('zylinder', '12', true) },
  { id: 'anhaenger', label: L('Schlüsselanhänger drucken', 'Printing a key ring tag'), values: print('anhaenger', '0.2', 100) },
  { id: 'treppe', label: L('Spielfigur mit groben Schichten', 'Game piece with coarse layers'), values: print('figur', '2', 70, 20, 12) },
  { id: 'stuetzen', label: L('Brücke braucht Stützen', 'Bridge needs supports'), values: print('bruecke', '0.2', 40) },
  { id: 'practice', label: L('Üben', 'Practice'), values: val({ mode: 'ueben', qn: 1 }) },
];
