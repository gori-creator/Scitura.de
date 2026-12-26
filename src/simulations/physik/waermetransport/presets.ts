/** Beispiele; Kennungen und Werte der früheren Beispiele bleiben erhalten. */
const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'cu', label: L('Kupfer', 'Copper'), values: val({ mode: 'leitung', vers: 'stab', mat: 'copper' }) },
  { id: 'wood', label: L('Holz', 'Wood'), values: val({ mode: 'leitung', vers: 'stab', mat: 'wood', raffer: '10000' }) },
  { id: 'iron', label: L('Eisen im Zeitraffer', 'Iron in time-lapse'), values: val({ mode: 'leitung', vers: 'stab', mat: 'iron', raffer: '1000' }) },
  { id: 'alle', label: L('Fünf Stäbe im Wettlauf', 'Five rods in a race'), values: val({ mode: 'leitung', vers: 'alle', th: 100, raffer: '1000' }) },
  { id: 'touch', label: L('Anfassen: Metall und Holz bei 20 °C', 'Touching: metal and wood at 20 °C'), values: val({ mode: 'leitung', vers: 'anfassen', rt: 20 }) },
  { id: 'sauna', label: L('Anfassen in der Sauna', 'Touching in the sauna'), values: val({ mode: 'leitung', vers: 'anfassen', rt: 80 }) },
  { id: 'conv', label: L('Wassertopf', 'Pot of water'), values: val({ mode: 'stroemung', sz: 'topf', ho: 'unten', gr: true }) },
  { id: 'gentle', label: L('Kleine Heizstufe', 'Low heat'), values: val({ mode: 'stroemung', sz: 'topf', heiz: 20, ho: 'unten', gr: true }) },
  { id: 'oben', label: L('Von oben geheizt', 'Heated from the top'), values: val({ mode: 'stroemung', sz: 'topf', heiz: 80, ho: 'oben', gr: true }) },
  { id: 'space', label: L('Ohne Schwerkraft', 'Without gravity'), values: val({ mode: 'stroemung', sz: 'topf', heiz: 80, ho: 'unten', gr: false }) },
  { id: 'zimmer', label: L('Heizkörper im Zimmer', 'Radiator in a room'), values: val({ mode: 'stroemung', sz: 'zimmer', heiz: 60 }) },
  { id: 'seewind', label: L('Seewind am Nachmittag', 'Sea breeze in the afternoon'), values: val({ mode: 'stroemung', sz: 'see', nacht: false }) },
  { id: 'landwind', label: L('Landwind in der Nacht', 'Land breeze at night'), values: val({ mode: 'stroemung', sz: 'see', nacht: true }) },
  { id: 'rad', label: L('Herdplatte (500 °C)', 'Hotplate (500 °C)'), values: val({ mode: 'strahlung', tk: 500, tu: 20, surf: '0.95' }) },
  { id: 'shiny', label: L('Blanke Oberfläche strahlt kaum', 'Shiny surface hardly radiates'), values: val({ mode: 'strahlung', tk: 200, surf: '0.05', tu: 20 }) },
  { id: 'body', label: L('Mensch (34 °C Haut)', 'Human (34 °C skin)'), values: val({ mode: 'strahlung', tk: 34, surf: '0.95', tu: 20 }) },
  { id: 'cold', label: L('Kalter Körper in warmer Umgebung', 'Cold body in warm surroundings'), values: val({ mode: 'strahlung', tk: 20, surf: '0.95', tu: 100 }) },
  { id: 'old', label: L('Altbau ohne Dämmung', 'Old wall without insulation'), values: val({ mode: 'daemmung', bau: 'wand', dw: 24, di: 0 }) },
  { id: 'new', label: L('Mit 16 cm Dämmung', 'With 16 cm insulation'), values: val({ mode: 'daemmung', bau: 'wand', dw: 24, di: 16 }) },
  { id: 'win1', label: L('Einfachglas', 'Single glazing'), values: val({ mode: 'daemmung', bau: 'fenster', fen: 'einfach', fa: 4, ta: -5 }) },
  { id: 'win3', label: L('Dreifachglas', 'Triple glazing'), values: val({ mode: 'daemmung', bau: 'fenster', fen: 'dreifach', fa: 4, ta: -5 }) },
  { id: 'tea', label: L('Tee im offenen Becher', 'Tea in an open mug'), values: val({ mode: 'abkuehlen', gef: 'becher', t0: 85, dauer: '60' }) },
  { id: 'flask', label: L('Thermoskanne über 6 Stunden', 'Vacuum flask over 6 hours'), values: val({ mode: 'abkuehlen', gef: 'thermos', t0: 85, dauer: '360' }) },
  { id: 'winter', label: L('Winterspaziergang mit Wind', 'Winter walk in the wind'), values: val({ mode: 'koerper', kw: 'mensch', kclo: 2, kta: -5, kv: 6, kakt: 'gehen' }) },
  { id: 'tshirt', label: L('T-Shirt bei 5 °C', 'T-shirt at 5 °C'), values: val({ mode: 'koerper', kw: 'mensch', kclo: 0.5, kta: 5, kv: 0, kakt: 'ruhe' }) },
  { id: 'eis', label: L('Macht die Decke warm? Eiswürfel im Wolltuch', 'Does a blanket warm? Ice cube in wool'), values: val({ mode: 'koerper', kw: 'eis', rt: 20, wd: 1 }) },
  { id: 'sommer', label: L('Kollektor im Sommer', 'Collector in summer'), values: val({ mode: 'kollektor', sg: 800, stc: 50, sta: 20, sglas: true, sschw: true }) },
  { id: 'nackt', label: L('Ohne Glas, blankes Blech', 'No glass, bare sheet metal'), values: val({ mode: 'kollektor', sg: 800, stc: 50, sta: 20, sglas: false, sschw: false }) },
  { id: 'quiz', label: L('Üben: zwölf Aufgabenarten', 'Practice: twelve kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
