/** Beispiele: je Ansicht typische Fälle, dazu die beiden Fallbeispiele der Studie. */
const L = (de: string, en: string) => ({ de, en });
type Values = Record<string, string | number | boolean>;
const val = (values: Values) => values;
const hour = (hd: string, hn: string, hs: 'uba' | 'oeko', hq = '2', hp = false, mx = 344) => val({ mode: 'stunde', hd, hn, hs, hq, hp, mx });
const device = (gd: string, gh: number, gy: number, gz: number, mx = 344) => val({ mode: 'geraet', gd, gh, gy, gz, mx });
const year = (jd: string, jw: string, mx = 344) => val({ mode: 'jahr', jd, jw, mx });
/** Fallbeispiel „Intensive Nutzung“ (Öko-Institut 2020, Tabelle 6-1). */
export const INTENSIVE = 'tv1,4,6;dt1,4,5;lt1,4,5;tb1,1,4;hy1,24,1.5;ko1,2,5;sa1,1,3;ro1,24,7;la10,0,5;io5,0,2;st4;vk2;mu2;mo15;cl250';
export const THRIFTY = 'lt1,2,8;hy1,24,5;ro1,24,10;fn60;mo2;cl10';
export const PRESETS = [
  { id: 'tv', label: L('Film auf dem Fernseher', 'Film on the television'), values: hour('tv', 'vdsl', 'uba') },
  { id: 'unterwegs', label: L('Unterwegs mit dem Smartphone (4G)', 'On the move with a smartphone (4G)'), values: hour('hy', 'g4', 'uba', '0.7') },
  { id: 'andere', label: L('Gleicher Film, andere Quelle', 'Same film, different source'), values: hour('tv', 'vdsl', 'oeko', '2', false, 468) },
  { id: 'anteil', label: L('Herstellung mitgezählt', 'Production included'), values: hour('lt', 'glas', 'uba', '2', true) },
  { id: 'handy', label: L('Smartphone länger nutzen', 'Using a smartphone for longer'), values: device('hy', 24, 2, 4) },
  { id: 'fernseher', label: L('Fernseher: Strom zählt mit', 'Television: electricity matters'), values: device('tv', 3.5, 6, 12) },
  { id: 'kohlestrom', label: L('Strommix 1990', 'Electricity mix 1990'), values: val({ mode: 'strom', my: 1990 }) },
  { id: 'heute', label: L('Strommix 2025', 'Electricity mix 2025'), values: val({ mode: 'strom', my: 2025 }) },
  { id: 'durchschnitt', label: L('Studie: Durchschnitt', 'Study: average'), values: year('', 'tv', 468) },
  { id: 'intensiv', label: L('Studie: intensive Nutzung', 'Study: intensive use'), values: year(INTENSIVE, 'st', 468) },
  { id: 'sparsam', label: L('Wenige Geräte, lange genutzt', 'Few devices, used for long'), values: year(THRIFTY, 'hy') },
  { id: 'practice', label: L('Üben', 'Practice'), values: val({ mode: 'ueben', qn: 1 }) },
];
