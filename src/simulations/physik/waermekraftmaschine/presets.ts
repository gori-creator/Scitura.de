/** Beispiele im Menü: Jedes zeigt genau, was sein Name sagt. */
const L = (de: string, en: string) => ({ de, en });

export const PRESETS = [
  { id: 'kraftwerk', label: L('Dampfkraftwerk', 'Steam power plant'), values: { mode: 'fluss', bsp: 'kraftwerk', th: 540, tk: 30, eta: 40, qh: 2500 } },
  { id: 'automotor', label: L('Automotor', 'Car engine'), values: { mode: 'fluss', bsp: 'auto', th: 2000, tk: 20, eta: 30, qh: 100 } },
  { id: 'dampf', label: L('Alte Dampfmaschine', 'Old steam engine'), values: { mode: 'fluss', bsp: 'dampf', th: 180, tk: 100, eta: 6, qh: 200 } },
  { id: 'fluss', label: L('Kühlwasser aus dem Fluss', 'Cooling water from a river'), values: { mode: 'fluss', bsp: 'fluss', th: 300, tk: 25, eta: 34, qh: 3000, fl: 200 } },
  { id: 'kwk', label: L('Heizkraftwerk mit Fernwärme', 'Combined heat and power'), values: { mode: 'fluss', bsp: 'fernwaerme', th: 540, tk: 100, eta: 30, qh: 500, fw: 70 } },
  { id: 'perfekt', label: L('„Besser als Carnot“?', '“Better than Carnot”?'), values: { mode: 'fluss', bsp: 'eigen', th: 327, tk: 27, eta: 60, qh: 1000 } },
  { id: 'otto', label: L('Ottomotor: Arbeitstakt', 'Otto engine: power stroke'), values: { mode: 'otto', r: 10, zt: 1800, os: 3.5 } },
  { id: 'zuendung', label: L('Ottomotor: Zündung', 'Otto engine: ignition'), values: { mode: 'otto', r: 10, zt: 1800, os: 2.6 } },
  { id: 'stirling', label: L('Stirling mit Regenerator', 'Stirling with regenerator'), values: { mode: 'stirling', sh: 327, sk: 27, vr: 2, rg: 100, ss: 0.5, cv: false } },
  { id: 'vergleich', label: L('Stirling und Carnot im Vergleich', 'Stirling and Carnot compared'), values: { mode: 'stirling', sh: 327, sk: 27, vr: 2, rg: 0, ss: 2.5, cv: true } },
  { id: 'pumpe', label: L('Wärmepumpe mit Fußbodenheizung', 'Heat pump with underfloor heating'), values: { mode: 'pumpe', dev: 'wp', tq: 5, tv: 35, gg: 45, qw: 8 } },
  { id: 'frost', label: L('Wärmepumpe bei Frost und heißem Vorlauf', 'Heat pump in frost with hot flow'), values: { mode: 'pumpe', dev: 'wp', tq: -15, tv: 55, gg: 40, qw: 8 } },
  { id: 'kuehlschrank', label: L('Kühlschrank', 'Refrigerator'), values: { mode: 'pumpe', dev: 'ks', ti: 5, tr: 22, gk: 30, qk: 60, op: false } },
  { id: 'offen', label: L('Offene Kühlschranktür', 'Fridge door left open'), values: { mode: 'pumpe', dev: 'ks', ti: 5, tr: 22, gk: 30, qk: 60, op: true } },
  { id: 'leitung', label: L('Wärme fließt einfach ab', 'Heat just flows away'), values: { mode: 'hauptsatz', pr: 'leitung', ht: 227, kt: -23, qs: 1000, rv: false } },
  { id: 'carnot', label: L('Umkehrbare Maschine', 'Reversible engine'), values: { mode: 'hauptsatz', pr: 'carnot', ht: 227, kt: -23, qs: 1000, rv: false } },
  { id: 'perpetuum', label: L('Alles in Arbeit verwandeln?', 'Turn everything into work?'), values: { mode: 'hauptsatz', pr: 'perfekt', ht: 227, kt: -23, qs: 1000, rv: false } },
  { id: 'heizen', label: L('Haus heizen: drei Wege', 'Heating a house: three ways'), values: { mode: 'heizen', hd: 15000, jz: 3.5, kw: 90, pf: 1.8, pg: 1.1 } },
];
