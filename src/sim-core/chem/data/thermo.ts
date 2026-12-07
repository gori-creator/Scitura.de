/**
 * Standardbildungsenthalpie Δ_fH° (kJ/mol) und Standardentropie S° (J/(mol·K))
 * bei 298,15 K und 1 bar; gelöste Ionen bei c° = 1 mol/L (Konvention H⁺(aq): 0, 0).
 *
 * Quelle: CRC Handbook of Chemistry and Physics, „Standard thermodynamic
 * properties of chemical substances“ (auf eine Nachkommastelle gerundet,
 * H₂O, CO₂ und O₂ nach CODATA Key Values). Andere Tabellen (NBS, Atkins)
 * weichen teils um wenige kJ/mol ab; in Simulationen den Wert dieser Tabelle
 * nehmen, damit alle gleich rechnen.
 */

export interface ThermoData {
  /** Formel mit Aggregatzustand, z. B. „H2O(l)“, „Cu^2+(aq)“. */
  species: string;
  name: { de: string; en: string };
  /** Δ_fH° in kJ/mol. */
  dHf: number;
  /** S° in J/(mol·K). */
  S: number;
}

const t = (species: string, de: string, en: string, dHf: number, S: number): ThermoData => ({ species, name: { de, en }, dHf, S });

export const THERMO: readonly ThermoData[] = [
  // Elemente
  t('H2(g)', 'Wasserstoff', 'Hydrogen', 0, 130.7),
  t('O2(g)', 'Sauerstoff', 'Oxygen', 0, 205.2),
  t('N2(g)', 'Stickstoff', 'Nitrogen', 0, 191.6),
  t('Cl2(g)', 'Chlor', 'Chlorine', 0, 223.1),
  t('F2(g)', 'Fluor', 'Fluorine', 0, 202.8),
  t('Br2(l)', 'Brom', 'Bromine', 0, 152.2),
  t('Br2(g)', 'Brom (gasförmig)', 'Bromine (gas)', 30.9, 245.5),
  t('I2(s)', 'Iod', 'Iodine', 0, 116.1),
  t('I2(g)', 'Iod (gasförmig)', 'Iodine (gas)', 62.4, 260.7),
  t('C(s)', 'Kohlenstoff (Graphit)', 'Carbon (graphite)', 0, 5.7),
  t('S(s)', 'Schwefel (rhombisch)', 'Sulfur (rhombic)', 0, 32.1),
  t('Na(s)', 'Natrium', 'Sodium', 0, 51.3),
  t('Mg(s)', 'Magnesium', 'Magnesium', 0, 32.7),
  t('Al(s)', 'Aluminium', 'Aluminium', 0, 28.3),
  t('Ca(s)', 'Calcium', 'Calcium', 0, 41.6),
  t('Fe(s)', 'Eisen', 'Iron', 0, 27.3),
  t('Cu(s)', 'Kupfer', 'Copper', 0, 33.2),
  t('Zn(s)', 'Zink', 'Zinc', 0, 41.6),
  t('Ag(s)', 'Silber', 'Silver', 0, 42.6),
  t('O3(g)', 'Ozon', 'Ozone', 142.7, 238.9),
  // Wasser, Oxide, Gase
  t('H2O(l)', 'Wasser (flüssig)', 'Water (liquid)', -285.8, 70.0),
  t('H2O(g)', 'Wasser (gasförmig)', 'Water (gas)', -241.8, 188.8),
  t('H2O2(l)', 'Wasserstoffperoxid', 'Hydrogen peroxide', -187.8, 109.6),
  t('CO2(g)', 'Kohlenstoffdioxid', 'Carbon dioxide', -393.5, 213.8),
  t('CO(g)', 'Kohlenstoffmonooxid', 'Carbon monoxide', -110.5, 197.7),
  t('NH3(g)', 'Ammoniak', 'Ammonia', -45.9, 192.8),
  t('NO(g)', 'Stickstoffmonooxid', 'Nitric oxide', 91.3, 210.8),
  t('NO2(g)', 'Stickstoffdioxid', 'Nitrogen dioxide', 33.2, 240.1),
  t('N2O4(g)', 'Distickstofftetraoxid', 'Dinitrogen tetroxide', 11.1, 304.4),
  t('HCl(g)', 'Chlorwasserstoff', 'Hydrogen chloride', -92.3, 186.9),
  t('HF(g)', 'Fluorwasserstoff', 'Hydrogen fluoride', -273.3, 173.8),
  t('HBr(g)', 'Bromwasserstoff', 'Hydrogen bromide', -36.3, 198.7),
  t('HI(g)', 'Iodwasserstoff', 'Hydrogen iodide', 26.5, 206.6),
  t('H2S(g)', 'Schwefelwasserstoff', 'Hydrogen sulfide', -20.6, 205.8),
  t('SO2(g)', 'Schwefeldioxid', 'Sulfur dioxide', -296.8, 248.2),
  t('SO3(g)', 'Schwefeltrioxid', 'Sulfur trioxide', -395.7, 256.8),
  t('MgO(s)', 'Magnesiumoxid', 'Magnesium oxide', -601.6, 27.0),
  t('CaO(s)', 'Calciumoxid', 'Calcium oxide', -634.9, 38.1),
  t('Al2O3(s)', 'Aluminiumoxid', 'Aluminium oxide', -1675.7, 50.9),
  t('Fe2O3(s)', 'Eisen(III)-oxid', 'Iron(III) oxide', -824.2, 87.4),
  t('Fe3O4(s)', 'Eisen(II,III)-oxid', 'Iron(II,III) oxide', -1118.4, 146.4),
  t('CuO(s)', 'Kupfer(II)-oxid', 'Copper(II) oxide', -157.3, 42.6),
  t('ZnO(s)', 'Zinkoxid', 'Zinc oxide', -350.5, 43.7),
  // Salze und Hydroxide
  t('NaCl(s)', 'Natriumchlorid', 'Sodium chloride', -411.2, 72.1),
  t('KCl(s)', 'Kaliumchlorid', 'Potassium chloride', -436.5, 82.6),
  t('CaCl2(s)', 'Calciumchlorid', 'Calcium chloride', -795.4, 108.4),
  t('NaOH(s)', 'Natriumhydroxid', 'Sodium hydroxide', -425.8, 64.4),
  t('Ca(OH)2(s)', 'Calciumhydroxid', 'Calcium hydroxide', -985.2, 83.4),
  t('CaCO3(s)', 'Calciumcarbonat (Calcit)', 'Calcium carbonate (calcite)', -1207.6, 91.7),
  t('NH4Cl(s)', 'Ammoniumchlorid', 'Ammonium chloride', -314.4, 94.6),
  t('NH4NO3(s)', 'Ammoniumnitrat', 'Ammonium nitrate', -365.6, 151.1),
  t('KNO3(s)', 'Kaliumnitrat', 'Potassium nitrate', -494.6, 133.1),
  t('AgCl(s)', 'Silberchlorid', 'Silver chloride', -127.0, 96.3),
  t('BaSO4(s)', 'Bariumsulfat', 'Barium sulfate', -1473.2, 132.2),
  t('CuSO4(s)', 'Kupfer(II)-sulfat', 'Copper(II) sulfate', -771.4, 109.2),
  t('CuSO4·5H2O(s)', 'Kupfer(II)-sulfat-Pentahydrat', 'Copper(II) sulfate pentahydrate', -2279.7, 300.4),
  // organische Stoffe
  t('CH4(g)', 'Methan', 'Methane', -74.6, 186.3),
  t('C2H6(g)', 'Ethan', 'Ethane', -84.0, 229.2),
  t('C3H8(g)', 'Propan', 'Propane', -103.8, 270.3),
  t('C4H10(g)', 'Butan', 'Butane', -125.7, 310.2),
  t('CH(CH3)3(g)', '2-Methylpropan (Isobutan)', '2-Methylpropane (isobutane)', -134.2, 295.4),
  t('C2H4(g)', 'Ethen', 'Ethene', 52.4, 219.3),
  t('C3H6(g)', 'Propen', 'Propene', 20.0, 267.0),
  t('C2H2(g)', 'Ethin', 'Ethyne', 227.4, 200.9),
  // Halogenalkane (radikalische Substitution)
  t('CH3F(g)', 'Fluormethan', 'Fluoromethane', -234.0, 222.9),
  t('CH3Cl(g)', 'Chlormethan', 'Chloromethane', -81.9, 234.6),
  t('CH2Cl2(g)', 'Dichlormethan', 'Dichloromethane', -95.4, 270.2),
  t('CHCl3(g)', 'Trichlormethan (Chloroform)', 'Trichloromethane (chloroform)', -102.7, 295.7),
  t('CCl4(g)', 'Tetrachlormethan', 'Tetrachloromethane', -95.7, 310.0),
  t('CH3Br(g)', 'Brommethan', 'Bromomethane', -35.4, 246.4),
  t('CH3I(g)', 'Iodmethan', 'Iodomethane', 14.4, 254.1),
  // Halogenalkan aus einer Addition (elektrophile Addition von HCl an Ethen)
  t('C2H5Cl(g)', 'Chlorethan', 'Chloroethane', -112.1, 276.0),
  t('C6H6(l)', 'Benzol', 'Benzene', 49.1, 173.4),
  t('CH3OH(l)', 'Methanol', 'Methanol', -239.2, 126.8),
  t('C2H5OH(l)', 'Ethanol', 'Ethanol', -277.6, 160.7),
  t('C2H5OH(g)', 'Ethanol (gasförmig)', 'Ethanol (gas)', -234.8, 281.6),
  t('CH3COOH(l)', 'Essigsäure', 'Acetic acid', -484.3, 159.8),
  t('CH3COOC2H5(l)', 'Ethylacetat', 'Ethyl acetate', -479.3, 257.7),
  t('C6H12O6(s)', 'Glucose', 'Glucose', -1273.3, 212.1),
  // gelöste Ionen
  t('H+(aq)', 'Wasserstoff-Ion', 'Hydrogen ion', 0, 0),
  t('OH-(aq)', 'Hydroxid-Ion', 'Hydroxide ion', -230.0, -10.9),
  t('Na+(aq)', 'Natrium-Ion', 'Sodium ion', -240.1, 59.0),
  t('K+(aq)', 'Kalium-Ion', 'Potassium ion', -252.4, 102.5),
  t('Ag+(aq)', 'Silber-Ion', 'Silver ion', 105.6, 72.7),
  t('NH4+(aq)', 'Ammonium-Ion', 'Ammonium ion', -132.5, 113.4),
  t('Mg^2+(aq)', 'Magnesium-Ion', 'Magnesium ion', -466.9, -138.1),
  t('Ca^2+(aq)', 'Calcium-Ion', 'Calcium ion', -542.8, -53.1),
  t('Cu^2+(aq)', 'Kupfer(II)-Ion', 'Copper(II) ion', 64.8, -99.6),
  t('Zn^2+(aq)', 'Zink-Ion', 'Zinc ion', -153.9, -112.1),
  t('Fe^2+(aq)', 'Eisen(II)-Ion', 'Iron(II) ion', -89.1, -137.7),
  t('Fe^3+(aq)', 'Eisen(III)-Ion', 'Iron(III) ion', -48.5, -315.9),
  t('Al^3+(aq)', 'Aluminium-Ion', 'Aluminium ion', -531.0, -321.7),
  t('Cl-(aq)', 'Chlorid-Ion', 'Chloride ion', -167.2, 56.5),
  t('NO3^-(aq)', 'Nitrat-Ion', 'Nitrate ion', -207.4, 146.4),
  t('SO4^2-(aq)', 'Sulfat-Ion', 'Sulfate ion', -909.3, 20.1),
  t('CO3^2-(aq)', 'Carbonat-Ion', 'Carbonate ion', -677.1, -56.9),
  t('HCO3^-(aq)', 'Hydrogencarbonat-Ion', 'Hydrogen carbonate ion', -692.0, 91.2),
];
