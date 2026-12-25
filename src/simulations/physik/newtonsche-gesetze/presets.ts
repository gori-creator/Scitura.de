/** Beispiele im Menü. */
const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'loose', label: L('Lose Kiste', 'Loose box'), values: val({ mode: 'traeg', tv: 'brems', gurt: false, mub: 0.3 }) },
  { id: 'belt', label: L('Festgeschnallt', 'Strapped down'), values: val({ mode: 'traeg', tv: 'brems', gurt: true }) },
  { id: 'rubber', label: L('Gummimatte (μ = 0,8)', 'Rubber mat (μ = 0.8)'), values: val({ mode: 'traeg', tv: 'brems', gurt: false, mub: 0.8 }) },
  { id: 'startup', label: L('Anfahren: Kiste rutscht nach hinten', 'Starting: box slides back'), values: val({ mode: 'traeg', tv: 'anfahr', gurt: false, mub: 0.2, ab: 4 }) },
  { id: 'glidewood', label: L('Gleiten auf Holz', 'Gliding on wood'), values: val({ mode: 'traeg', tv: 'gleit', un: 'holz', u0: 3 }) },
  { id: 'glideice', label: L('Gleiten auf Eis', 'Gliding on ice'), values: val({ mode: 'traeg', tv: 'gleit', un: 'eis', u0: 3 }) },
  { id: 'glidefree', label: L('Ohne Reibung: fliegt weiter', 'No friction: keeps going'), values: val({ mode: 'traeg', tv: 'gleit', un: 'luft', u0: 2 }) },
  { id: 'base', label: L('F = m · a', 'F = m · a'), values: val({ mode: 'grund', gv: 'rolle', mc: 0.5, mh: 0.1, mu: 0 }) },
  { id: 'double', label: L('Doppelte Wagenmasse', 'Double cart mass'), values: val({ mode: 'grund', gv: 'rolle', mc: 1, mh: 0.1, mu: 0 }) },
  { id: 'fric', label: L('Mit Reibung', 'With friction'), values: val({ mode: 'grund', gv: 'rolle', mu: 0.1 }) },
  { id: 'brakecar', label: L('Auto bremst aus 50 km/h', 'Car braking from 50 km/h'), values: val({ mode: 'grund', gv: 'auto', ak: 'brems', av: 50, am: 1200, af: 6 }) },
  { id: 'brakefast', label: L('Doppeltes Tempo: vierfacher Bremsweg', 'Twice the speed: four times the distance'), values: val({ mode: 'grund', gv: 'auto', ak: 'brems', av: 100, am: 1200, af: 6 }) },
  { id: 'startcar', label: L('Auto fährt an', 'Car pulling away'), values: val({ mode: 'grund', gv: 'auto', ak: 'anfahr', am: 1200, af: 4 }) },
  { id: 'rocket', label: L('Modellrakete startet', 'Model rocket lift-off'), values: val({ mode: 'grund', gv: 'rakete', rk: 200, rs: 6 }) },
  { id: 'rocketweak', label: L('Schub zu klein', 'Not enough thrust'), values: val({ mode: 'grund', gv: 'rakete', rk: 500, rs: 4 }) },
  { id: 'push', label: L('Abstoßen 1 kg / 2 kg', 'Push-off 1 kg / 2 kg'), values: val({ mode: 'wechsel', wv: 'wagen', m1: 1, m2: 2 }) },
  { id: 'pusheq', label: L('Abstoßen gleich schwer', 'Push-off equal masses'), values: val({ mode: 'wechsel', wv: 'wagen', m1: 2, m2: 2 }) },
  { id: 'boards', label: L('Rollbretter: wer drückt stärker?', 'Skateboards: who pushes harder?'), values: val({ mode: 'wechsel', wv: 'board', bm1: 70, bm2: 35, bf: 80, wp: 'a', wm: false }) },
  { id: 'boardsmyth', label: L('Irrtum: Der Schwerere drückt stärker', 'Myth: the heavier one pushes harder'), values: val({ mode: 'wechsel', wv: 'board', bm1: 90, bm2: 30, wm: true }) },
  { id: 'applebal', label: L('Apfel auf dem Tisch: Gleichgewicht', 'Apple on a table: balance'), values: val({ mode: 'wechsel', wv: 'paare', pv: 'apfel', ks: 'gg', pk: 0.2 }) },
  { id: 'applepair', label: L('Apfel: Wechselwirkungspaare', 'Apple: action–reaction pairs'), values: val({ mode: 'wechsel', wv: 'paare', pv: 'apfel', ks: 'ww', pk: 0.2 }) },
  { id: 'lamp', label: L('Lampe an der Decke', 'Lamp on the ceiling'), values: val({ mode: 'wechsel', wv: 'paare', pv: 'lampe', ks: 'ww', pk: 2 }) },
  { id: 'tow', label: L('Traktor und Anhänger', 'Tractor and trailer'), values: val({ mode: 'wechsel', wv: 'paare', pv: 'gespann', ks: 'ww', hf: 6, hr: 2 }) },
  { id: 'stick', label: L('Zu schwach: Haftreibung hält', 'Too weak: static friction holds'), values: val({ mode: 'kraft', fs: 150, mk: 40, muh: 0.5, mug: 0.3, toff: 3 }) },
  { id: 'slide', label: L('Kiste rutscht an', 'Box starts to slide'), values: val({ mode: 'kraft', fs: 250, mk: 40, muh: 0.5, mug: 0.3, toff: 3 }) },
  { id: 'ice', label: L('Auf Eis: ohne Reibung weiter', 'On ice: keeps going without friction'), values: val({ mode: 'kraft', fs: 40, mk: 40, muh: 0, mug: 0, toff: 2 }) },
  { id: 'even', label: L('Gleichförmig: Kräfte im Gleichgewicht', 'Constant speed: forces balanced'), values: val({ mode: 'kraft', fs: 120, mk: 40, muh: 0.3, mug: 0.3, toff: 8 }) },
  { id: 'liftup', label: L('Aufzug nach oben', 'Lift going up'), values: val({ mode: 'aufzug', pm: 60, ldir: 'up', la: 1.5, fall: false }) },
  { id: 'liftdown', label: L('Aufzug nach unten', 'Lift going down'), values: val({ mode: 'aufzug', pm: 60, ldir: 'down', la: 1.5, fall: false }) },
  { id: 'liftfall', label: L('Seil reißt: schwerelos', 'Cable snaps: weightless'), values: val({ mode: 'aufzug', pm: 60, fall: true }) },
  { id: 'messF', label: L('Messreihe a ~ F', 'Series a ∝ F'), values: val({ mode: 'mess', mr: 'F', mf: 0.5, mw: 0.5 }) },
  { id: 'messm', label: L('Messreihe a ~ 1/m', 'Series a ∝ 1/m'), values: val({ mode: 'mess', mr: 'm', mf: 0.5, mw: 0.5 }) },
  { id: 'quiz', label: L('Üben: zwölf Aufgabenarten', 'Practice: twelve kinds of task'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
