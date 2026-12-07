/**
 * Weitere Elementeigenschaften für das Periodensystem (Ordnungszahl 1 bis 118).
 *
 * Quellen (Werte gerundet, nur für Schulzwecke):
 * - Erste Ionisierungsenergie: NIST Atomic Spectra Database (umgerechnet in kJ/mol);
 *   Lawrencium nach Sato et al., Nature 520 (2015) 209. Ab Z = 104 nicht gemessen.
 * - Elektronenaffinität: CRC Handbook of Chemistry and Physics (freiwerdende Energie,
 *   positiv = Anion stabiler als Atom); 0 = kein stabiles einfach geladenes Anion
 *   (Edelgase, Be, Mg, N, Mn, Zn, Cd, Hf, Hg); Astat nach Leimbach et al., Nat. Commun. 11 (2020) 3824.
 *   Lanthanoide, Actinoide und schwerere Elemente ohne Angabe (unsicher oder nicht gemessen).
 * - Schmelz- und Siedetemperatur bei 1013 hPa, Dichte bei 20–25 °C (Gase bei 0 °C):
 *   CRC Handbook; Phosphor als weißer Phosphor, Kohlenstoff als Graphit, Zinn als weißes Zinn.
 *   Kohlenstoff und Arsen sublimieren bei Normaldruck (Siedetemperatur = Sublimationstemperatur).
 *   Geschätzte Werte (At, Fr, schwerste Elemente) sind weggelassen.
 * - Entdeckung: Jahr der ersten Beschreibung oder Herstellung als Element (bei
 *   umstrittenen Fällen das in Schulbüchern übliche Jahr); 0 = seit dem Altertum bekannt.
 */

export interface ElementProperties {
  /** Erste Ionisierungsenergie in kJ/mol. */
  ionization: number | null;
  /** Elektronenaffinität in kJ/mol (freiwerdend); 0 = kein stabiles Anion. */
  electronAffinity: number | null;
  /** Schmelztemperatur in °C (bei Normaldruck). */
  meltingPoint: number | null;
  /** Siede- bzw. Sublimationstemperatur in °C (bei Normaldruck). */
  boilingPoint: number | null;
  /** true: sublimiert bei Normaldruck (C, As). */
  sublimes: boolean;
  /** Dichte in g/cm³ (Gase bei 0 °C und 1013 hPa). */
  density: number | null;
  /** Entdeckungsjahr; 0 = seit dem Altertum bekannt. */
  discovered: number;
}

export type StateOfMatter = 'solid' | 'liquid' | 'gas' | 'unknown';

type Row = [symbol: string, ie: number | null, ea: number | null, mp: number | null, bp: number | null, density: number | null, discovered: number];

/** Reihenfolge = Ordnungszahl. */
const ROWS: Row[] = [
  ['H', 1312, 72.8, -259.16, -252.88, 8.99e-05, 1766],
  ['He', 2372.3, 0, null, -268.93, 0.0001785, 1868],
  ['Li', 520.2, 59.6, 180.5, 1342, 0.534, 1817],
  ['Be', 899.5, 0, 1287, 2470, 1.85, 1798],
  ['B', 800.6, 26.7, 2076, 3927, 2.34, 1808],
  ['C', 1086.5, 121.8, null, 3642, 2.26, 0],
  ['N', 1402.3, 0, -210, -195.79, 0.0012506, 1772],
  ['O', 1313.9, 141, -218.79, -182.96, 0.001429, 1774],
  ['F', 1681, 328, -219.67, -188.11, 0.001696, 1886],
  ['Ne', 2080.7, 0, -248.59, -246.05, 0.0009002, 1898],
  ['Na', 495.8, 52.8, 97.79, 882.9, 0.968, 1807],
  ['Mg', 737.7, 0, 650, 1090, 1.738, 1755],
  ['Al', 577.5, 41.8, 660.32, 2519, 2.7, 1825],
  ['Si', 786.5, 134.1, 1414, 3265, 2.33, 1824],
  ['P', 1011.8, 72, 44.15, 280.5, 1.82, 1669],
  ['S', 999.6, 200.4, 115.21, 444.6, 2.07, 0],
  ['Cl', 1251.2, 348.6, -101.5, -34.04, 0.003214, 1774],
  ['Ar', 1520.6, 0, -189.34, -185.85, 0.001784, 1894],
  ['K', 418.8, 48.4, 63.5, 759, 0.862, 1807],
  ['Ca', 589.8, 2.4, 842, 1484, 1.55, 1808],
  ['Sc', 633.1, 18.1, 1541, 2836, 2.99, 1879],
  ['Ti', 658.8, 7.6, 1668, 3287, 4.51, 1791],
  ['V', 650.9, 50.9, 1910, 3407, 6, 1801],
  ['Cr', 652.9, 64.3, 1907, 2671, 7.19, 1797],
  ['Mn', 717.3, 0, 1246, 2061, 7.21, 1774],
  ['Fe', 762.5, 15.7, 1538, 2862, 7.874, 0],
  ['Co', 760.4, 63.9, 1495, 2927, 8.9, 1735],
  ['Ni', 737.1, 111.6, 1455, 2913, 8.908, 1751],
  ['Cu', 745.5, 119.2, 1084.62, 2562, 8.96, 0],
  ['Zn', 906.4, 0, 419.53, 907, 7.14, 1746],
  ['Ga', 578.8, 41.5, 29.76, 2400, 5.91, 1875],
  ['Ge', 762.2, 118.9, 938.25, 2833, 5.323, 1886],
  ['As', 947, 77.6, null, 615, 5.727, 1250],
  ['Se', 941, 195, 221, 685, 4.81, 1817],
  ['Br', 1139.9, 324.5, -7.2, 58.8, 3.1, 1826],
  ['Kr', 1350.8, 0, -157.37, -153.42, 0.003749, 1898],
  ['Rb', 403, 46.9, 39.3, 688, 1.532, 1861],
  ['Sr', 549.5, 5, 777, 1382, 2.64, 1790],
  ['Y', 600, 29.6, 1526, 3336, 4.47, 1794],
  ['Zr', 640.1, 41.8, 1855, 4409, 6.52, 1789],
  ['Nb', 652.1, 88.5, 2477, 4744, 8.57, 1801],
  ['Mo', 684.3, 72.1, 2623, 4639, 10.28, 1778],
  ['Tc', 702, 53, 2157, 4265, 11, 1937],
  ['Ru', 710.2, 101.3, 2334, 4150, 12.45, 1844],
  ['Rh', 719.7, 110.3, 1964, 3695, 12.41, 1803],
  ['Pd', 804.4, 54.2, 1554.9, 2963, 12.02, 1803],
  ['Ag', 731, 125.9, 961.78, 2162, 10.49, 0],
  ['Cd', 867.8, 0, 321.07, 767, 8.65, 1817],
  ['In', 558.3, 37, 156.6, 2072, 7.31, 1863],
  ['Sn', 708.6, 107.3, 231.93, 2602, 7.29, 0],
  ['Sb', 834, 101.1, 630.63, 1587, 6.697, 0],
  ['Te', 869.3, 190.2, 449.51, 988, 6.24, 1782],
  ['I', 1008.4, 295.2, 113.7, 184.3, 4.93, 1811],
  ['Xe', 1170.4, 0, -111.75, -108.1, 0.005894, 1898],
  ['Cs', 375.7, 45.5, 28.44, 671, 1.93, 1860],
  ['Ba', 502.9, 13.95, 727, 1845, 3.51, 1772],
  ['La', 538.1, null, 920, 3464, 6.15, 1839],
  ['Ce', 534.4, null, 795, 3443, 6.77, 1803],
  ['Pr', 527, null, 935, 3520, 6.77, 1885],
  ['Nd', 533.1, null, 1024, 3074, 7.01, 1885],
  ['Pm', 540, null, 1042, 3000, 7.26, 1945],
  ['Sm', 544.5, null, 1072, 1794, 7.52, 1879],
  ['Eu', 547.1, null, 826, 1529, 5.24, 1901],
  ['Gd', 593.4, null, 1312, 3273, 7.9, 1880],
  ['Tb', 565.8, null, 1356, 3230, 8.23, 1843],
  ['Dy', 573, null, 1407, 2567, 8.54, 1886],
  ['Ho', 581, null, 1461, 2720, 8.79, 1878],
  ['Er', 589.3, null, 1529, 2868, 9.07, 1843],
  ['Tm', 596.7, null, 1545, 1950, 9.32, 1879],
  ['Yb', 603.4, null, 824, 1196, 6.9, 1878],
  ['Lu', 523.5, null, 1652, 3402, 9.84, 1907],
  ['Hf', 658.5, 0, 2233, 4603, 13.31, 1923],
  ['Ta', 761, 31.1, 3017, 5458, 16.69, 1802],
  ['W', 770, 78.8, 3422, 5930, 19.25, 1783],
  ['Re', 760, 5.8, 3186, 5630, 21.02, 1925],
  ['Os', 840, 104, 3033, 5012, 22.59, 1803],
  ['Ir', 880, 151, 2446, 4130, 22.56, 1803],
  ['Pt', 870, 205.3, 1768.3, 3825, 21.45, 1735],
  ['Au', 890.1, 222.8, 1064.18, 2970, 19.3, 0],
  ['Hg', 1007.1, 0, -38.83, 356.73, 13.53, 0],
  ['Tl', 589.4, 31, 304, 1473, 11.85, 1861],
  ['Pb', 715.6, 34.4, 327.46, 1749, 11.34, 0],
  ['Bi', 703, 91, 271.4, 1564, 9.78, 1753],
  ['Po', 812.1, null, 254, 962, 9.2, 1898],
  ['At', 899, 233, null, null, null, 1940],
  ['Rn', 1037.1, 0, -71, -61.7, 0.00973, 1899],
  ['Fr', 393, null, null, null, null, 1939],
  ['Ra', 509.3, null, 700, 1737, 5.5, 1898],
  ['Ac', 499, null, 1050, 3200, 10.07, 1899],
  ['Th', 587, null, 1750, 4788, 11.72, 1829],
  ['Pa', 568, null, 1568, null, 15.37, 1913],
  ['U', 597.6, null, 1132.2, 4131, 19.1, 1789],
  ['Np', 604.5, null, 639, 4000, 20.45, 1940],
  ['Pu', 584.7, null, 639.4, 3228, 19.82, 1940],
  ['Am', 578, null, 1176, 2607, 12, 1944],
  ['Cm', 581, null, 1340, 3110, 13.51, 1944],
  ['Bk', 601, null, 986, null, 14.78, 1949],
  ['Cf', 608, null, 900, null, 15.1, 1950],
  ['Es', 619, null, 860, null, 8.84, 1952],
  ['Fm', 627, null, null, null, null, 1952],
  ['Md', 635, null, null, null, null, 1955],
  ['No', 642, null, null, null, null, 1958],
  ['Lr', 479, null, null, null, null, 1961],
  ['Rf', null, null, null, null, null, 1964],
  ['Db', null, null, null, null, null, 1967],
  ['Sg', null, null, null, null, null, 1974],
  ['Bh', null, null, null, null, null, 1981],
  ['Hs', null, null, null, null, null, 1984],
  ['Mt', null, null, null, null, null, 1982],
  ['Ds', null, null, null, null, null, 1994],
  ['Rg', null, null, null, null, null, 1994],
  ['Cn', null, null, null, null, null, 1996],
  ['Nh', null, null, null, null, null, 2004],
  ['Fl', null, null, null, null, null, 1999],
  ['Mc', null, null, null, null, null, 2004],
  ['Lv', null, null, null, null, null, 2000],
  ['Ts', null, null, null, null, null, 2010],
  ['Og', null, null, null, null, null, 2002],
];

const SUBLIMES = new Set(['C', 'As']);

/** Eigenschaften je Element, Index = Ordnungszahl − 1. */
export const ELEMENT_PROPERTIES: readonly ElementProperties[] = ROWS.map(([symbol, ionization, electronAffinity, meltingPoint, boilingPoint, density, discovered]) => ({
  ionization,
  electronAffinity,
  meltingPoint,
  boilingPoint,
  sublimes: SUBLIMES.has(symbol),
  density,
  discovered,
}));

/** Symbol der Zeile (für Konsistenztests mit `ELEMENTS`). */
export const ELEMENT_PROPERTY_SYMBOLS: readonly string[] = ROWS.map((r) => r[0]);

/** Eigenschaften zur Ordnungszahl (1–118), sonst undefined. */
export function elementProperties(z: number): ElementProperties | undefined {
  return ELEMENT_PROPERTIES[z - 1];
}

/**
 * Aggregatzustand bei der Temperatur t (°C) und Normaldruck.
 * Helium bleibt bei Normaldruck flüssig bis zum absoluten Nullpunkt.
 */
export function stateAt(z: number, t = 25): StateOfMatter {
  const p = ELEMENT_PROPERTIES[z - 1];
  if (!p) return 'unknown';
  if (p.sublimes) return p.boilingPoint !== null && t >= p.boilingPoint ? 'gas' : 'solid';
  if (p.boilingPoint !== null && t >= p.boilingPoint) return 'gas';
  if (p.meltingPoint !== null && t >= p.meltingPoint) return p.boilingPoint === null ? 'unknown' : 'liquid';
  if (p.meltingPoint === null) return z === 2 ? 'liquid' : 'unknown';
  return 'solid';
}
