/** Beschreibungen der Spektralbereiche und Größenvergleiche. */
import type { RegionId } from './model';
import type { ImageKey } from './tiles';

export interface RegionInfo {
  name: [string, string];
  short: [string, string];
  src: [string, string];
  use: [string, string];
  /** Stelle auf der Band-Skala (log₁₀ λ), die man beim Antippen wählt. */
  lg: number;
  photos: ImageKey[];
  /** Fehlvorstellung zum Bereich: falsche Aussage und Berichtigung. */
  myth: { wrong: [string, string]; right: [string, string] };
}

export const REGION_INFO: Record<RegionId, RegionInfo> = {
  radio: {
    name: ['Radiowellen', 'Radio waves'],
    short: ['Radio', 'Radio'],
    src: ['Antennen (schwingende Elektronen in Leitern)', 'antennas (oscillating electrons in conductors)'],
    use: ['Rundfunk, Funk, Fernsehen, RFID, Radioastronomie', 'broadcasting, radio links, TV, RFID, radio astronomy'],
    lg: 0.5,
    photos: ['tower', 'radio', 'radiotel'],
    myth: {
      wrong: ['„Radiowellen sind Schall.“', '“Radio waves are sound.”'],
      right: [
        'Schall ist eine Druckschwingung in Stoffen. Radiowellen sind elektromagnetisch, laufen auch durchs Vakuum und sind rund 900 000-mal schneller als Schall in Luft. Erst das Radio macht daraus Schall.',
        'Sound is a pressure oscillation in matter. Radio waves are electromagnetic, also travel through a vacuum and are about 900,000 times faster than sound in air. Only the radio set turns them into sound.',
      ],
    },
  },
  micro: {
    name: ['Mikrowellen', 'Microwaves'],
    short: ['Mikro', 'Micro'],
    src: ['Magnetron, Sender, kosmische Hintergrundstrahlung', 'magnetron, transmitters, cosmic background radiation'],
    use: ['Mobilfunk, WLAN, Radar, Mikrowellenherd, Satelliten', 'mobile phones, Wi-Fi, radar, microwave ovens, satellites'],
    lg: -0.9,
    photos: ['mikro', 'router', 'radar'],
    myth: {
      wrong: ['„Handystrahlung ionisiert und macht Atome kaputt.“', '“Phone radiation ionises and breaks atoms.”'],
      right: [
        'Ein Photon bei 1,8 GHz hat etwa 7 µeV, rund eine Million Mal zu wenig zum Ionisieren. Mikrowellen erwärmen; dafür gelten Grenzwerte.',
        'A photon at 1.8 GHz carries about 7 µeV, about a million times too little to ionise. Microwaves heat; limits apply to that.',
      ],
    },
  },
  ir: {
    name: ['Infrarot (Wärmestrahlung)', 'Infrared (thermal radiation)'],
    short: ['IR', 'IR'],
    src: ['jeder warme Körper, Wärmelampe, IR-LED', 'every warm body, heat lamp, IR LED'],
    use: ['Wärmebildkamera, Fernbedienung, Glasfaser, Nachtsicht', 'thermal camera, remote control, optical fibre, night vision'],
    lg: -5,
    photos: ['thermal', 'remote', 'irthermo'],
    myth: {
      wrong: ['„Jede Strahlung ist gefährlich oder radioaktiv.“', '“All radiation is dangerous or radioactive.”'],
      right: [
        'Auch du sendest Infrarot aus. „Radioaktiv“ sind nur Stoffe mit instabilen Atomkernen; Wärme, Licht und Funk sind keine radioaktive Strahlung.',
        'You emit infrared yourself. Only substances with unstable atomic nuclei are radioactive; heat, light and radio are not radioactive radiation.',
      ],
    },
  },
  visible: {
    name: ['Sichtbares Licht', 'Visible light'],
    short: ['Licht', 'Light'],
    src: ['Sonne, Glühlampe, LED, Laser', 'Sun, light bulb, LED, laser'],
    use: ['Sehen, Fotosynthese, Fotografie, Laser', 'vision, photosynthesis, photography, lasers'],
    lg: -6.25,
    photos: ['bulb', 'led', 'prism'],
    myth: {
      wrong: ['„Licht ist etwas ganz anderes als Funk.“', '“Light is something quite different from radio.”'],
      right: [
        'Licht ist der kleine Ausschnitt von etwa 380 bis 780 nm, den unser Auge sieht: dieselbe Art Welle wie Funk, nur mit viel kürzerer Wellenlänge.',
        'Light is the small slice from about 380 to 780 nm that our eyes see: the same kind of wave as radio, only with a much shorter wavelength.',
      ],
    },
  },
  uv: {
    name: ['Ultraviolett (UV)', 'Ultraviolet (UV)'],
    short: ['UV', 'UV'],
    src: ['Sonne, Quecksilberdampflampe, UV-LED', 'Sun, mercury vapour lamp, UV LED'],
    use: ['Desinfektion, Geldscheinprüfung, Bräunung (Sonnenbrand!)', 'disinfection, banknote checks, tanning (sunburn!)'],
    lg: -6.55,
    photos: ['uvlamp', 'cream', 'shades'],
    myth: {
      wrong: ['„Nur ionisierende Strahlung kann die Haut schädigen.“', '“Only ionising radiation can damage skin.”'],
      right: [
        'UV-B (etwa 4 eV) ionisiert nicht, verändert aber Moleküle der Erbsubstanz: Sonnenbrand und Hautkrebs. Schutz: Schatten, Kleidung, Creme.',
        'UV-B (about 4 eV) does not ionise but alters molecules of the DNA: sunburn and skin cancer. Protection: shade, clothing, sunscreen.',
      ],
    },
  },
  xray: {
    name: ['Röntgenstrahlung', 'X-rays'],
    short: ['Röntgen', 'X-ray'],
    src: ['Röntgenröhre (abgebremste Elektronen)', 'X-ray tube (decelerated electrons)'],
    use: ['Medizin, Gepäckkontrolle, Kristallstrukturen', 'medicine, baggage screening, crystal structures'],
    lg: -10,
    photos: ['xray', 'lead', 'geiger'],
    myth: {
      wrong: ['„Nach dem Röntgen ist man radioaktiv.“', '“After an X-ray you are radioactive.”'],
      right: [
        'Die Strahlung ist weg, sobald die Röhre aus ist; Atomkerne werden bei diesen Energien nicht verändert. Die Dosis zählt trotzdem.',
        'The radiation stops as soon as the tube is off; nuclei are not changed at these energies. The dose still matters.',
      ],
    },
  },
  gamma: {
    name: ['Gammastrahlung', 'Gamma rays'],
    short: ['Gamma', 'Gamma'],
    src: ['Atomkerne (radioaktiver Zerfall), Weltall', 'atomic nuclei (radioactive decay), outer space'],
    use: ['Tumorbehandlung, Sterilisation, Materialprüfung', 'tumour treatment, sterilisation, materials testing'],
    lg: -12,
    photos: ['source', 'geiger', 'lead'],
    myth: {
      wrong: ['„Gammastrahlung ist schneller als Radiowellen.“', '“Gamma rays are faster than radio waves.”'],
      right: [
        'Im Vakuum sind alle gleich schnell (c). Röntgen und Gamma unterscheiden sich vor allem durch die Entstehung: Elektronenhülle und Röhre oder Atomkern.',
        'In a vacuum all are equally fast (c). X-rays and gamma rays differ mainly in origin: electron shell and tube, or atomic nucleus.',
      ],
    },
  },
};

export const REGION_ORDER: readonly RegionId[] = ['radio', 'micro', 'ir', 'visible', 'uv', 'xray', 'gamma'];

/** Größenvergleich: Gegenstand mit ungefähr dieser Größe (m). */
export const SIZES: [number, string, string][] = [
  [1e4, 'eine Kleinstadt', 'a small town'],
  [1e3, 'ein Dorf', 'a village'],
  [1e2, 'ein Fußballfeld', 'a football pitch'],
  [1e1, 'ein Haus', 'a house'],
  [1, 'ein Mensch', 'a person'],
  [1e-1, 'eine Hand', 'a hand'],
  [1e-2, 'eine Fingerkuppe', 'a fingertip'],
  [1e-3, 'ein Sandkorn', 'a grain of sand'],
  [1e-4, 'ein Haar (Dicke)', 'a hair (thickness)'],
  [1e-5, 'eine Zelle', 'a cell'],
  [1e-6, 'ein Bakterium', 'a bacterium'],
  [1e-7, 'ein Virus', 'a virus'],
  [1e-8, 'ein großes Molekül', 'a large molecule'],
  [1e-9, 'ein kleines Molekül', 'a small molecule'],
  [1e-10, 'ein Atom', 'an atom'],
  [1e-12, 'ein Hundertstel eines Atoms', 'one hundredth of an atom'],
  [1e-14, 'ein Atomkern', 'an atomic nucleus'],
];

export function sizeFor(lambda: number): [number, string, string] {
  let best = SIZES[0]!;
  for (const s of SIZES) if (Math.abs(Math.log10(s[0]) - Math.log10(lambda)) < Math.abs(Math.log10(best[0]) - Math.log10(lambda))) best = s;
  return best;
}
