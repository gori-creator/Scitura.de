/** Ansicht „Was ist ein Sensor?“: von der Größe über das Signal zur Reaktion, ohne Formeln. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { line, arrow, banner, box, chips, dot, mainColor, say, title, wrap, text, type Message, type View } from './common';
import { photos, type ImageKey } from './tiles';

export type Device = 'thermostat' | 'laterne' | 'einpark' | 'waage' | 'tacho' | 'fieber' | 'melder';

interface DeviceData {
  name: [string, string];
  quantity: [string, string];
  sensor: [string, string];
  signal: [string, string];
  evaluate: [string, string];
  action: [string, string];
  devicePhoto: ImageKey;
  sensorPhoto: ImageKey;
  actionPhoto: ImageKey;
  actionCaption: [string, string];
}

export const DEVICES: Record<Device, DeviceData> = {
  thermostat: {
    name: ['Thermostat', 'thermostat'],
    quantity: ['Temperatur im Zimmer', 'room temperature'],
    sensor: ['Heißleiter (NTC)', 'thermistor (NTC)'],
    signal: ['Spannung, die mit der Temperatur steigt', 'voltage rising with temperature'],
    evaluate: ['vergleicht mit der Wunschtemperatur', 'compares with the set temperature'],
    action: ['Heizung an oder aus', 'heating on or off'],
    devicePhoto: 'thermostat',
    sensorPhoto: 'ntc',
    actionPhoto: 'heizung',
    actionCaption: ['Heizung', 'heating'],
  },
  laterne: {
    name: ['Straßenlaterne', 'street lamp'],
    quantity: ['Helligkeit', 'brightness'],
    sensor: ['Lichtsensor, im Schulversuch ein Fotowiderstand', 'light sensor, at school a photoresistor'],
    signal: ['Spannung, die von der Helligkeit abhängt', 'voltage depending on brightness'],
    evaluate: ['prüft: ist es dunkel genug?', 'checks: is it dark enough?'],
    action: ['Lampe an oder aus', 'lamp on or off'],
    devicePhoto: 'laterne',
    sensorPhoto: 'ldr',
    actionPhoto: 'haengelampe',
    actionCaption: ['Lampe', 'lamp'],
  },
  einpark: {
    name: ['Einparkhilfe', 'parking aid'],
    quantity: ['Abstand zum Hindernis', 'distance to the obstacle'],
    sensor: ['Ultraschallsensor', 'ultrasonic sensor'],
    signal: ['Zeit zwischen Ton und Echo', 'time between pulse and echo'],
    evaluate: ['rechnet daraus den Abstand aus', 'calculates the distance from it'],
    action: ['Piepton wird schneller', 'the beeping speeds up'],
    devicePhoto: 'parksensor',
    sensorPhoto: 'ultraschall',
    actionPhoto: 'lautsprecher',
    actionCaption: ['Lautsprecher', 'loudspeaker'],
  },
  waage: {
    name: ['Küchenwaage', 'kitchen scale'],
    quantity: ['Gewichtskraft', 'weight force'],
    sensor: ['Dehnungsmessstreifen', 'strain gauge'],
    signal: ['sehr kleine Änderung der Spannung', 'very small change of voltage'],
    evaluate: ['verstärkt und rechnet in Gramm um', 'amplifies and converts into grams'],
    action: ['Anzeige in Gramm', 'display in grams'],
    devicePhoto: 'kuechenwaage',
    sensorPhoto: 'dms',
    actionPhoto: 'gewicht',
    actionCaption: ['Wägestück', 'weight'],
  },
  tacho: {
    name: ['Fahrradtacho', 'bike computer'],
    quantity: ['Drehung des Rades', 'rotation of the wheel'],
    sensor: ['Reedkontakt oder Hall-Sensor mit Magnet', 'reed switch or Hall sensor with magnet'],
    signal: ['ein Impuls je Umdrehung', 'one pulse per revolution'],
    evaluate: ['misst die Zeit zwischen zwei Impulsen', 'measures the time between pulses'],
    action: ['Anzeige in km/h', 'display in km/h'],
    devicePhoto: 'tacho',
    sensorPhoto: 'reed',
    actionPhoto: 'fahrradrad',
    actionCaption: ['Vorderrad', 'front wheel'],
  },
  fieber: {
    name: ['Fieberthermometer', 'fever thermometer'],
    quantity: ['Körpertemperatur', 'body temperature'],
    sensor: ['Temperaturfühler, oft ein Heißleiter', 'temperature probe, often a thermistor'],
    signal: ['Spannung an einem Widerstand', 'voltage across a resistor'],
    evaluate: ['wartet, bis sich der Wert kaum noch ändert', 'waits until the value hardly changes'],
    action: ['Anzeige in °C', 'display in °C'],
    devicePhoto: 'fieber',
    sensorPhoto: 'ntc',
    actionPhoto: 'thermometer',
    actionCaption: ['Thermometer zum Vergleich', 'thermometer for comparison'],
  },
  melder: {
    name: ['Bewegungsmelder', 'motion detector'],
    quantity: ['Wärmestrahlung, die sich ändert', 'changing thermal radiation'],
    sensor: ['Infrarotsensor (PIR)', 'infrared sensor (PIR)'],
    signal: ['kurzer Spannungsstoß', 'short voltage pulse'],
    evaluate: ['prüft auch: ist es dunkel?', 'also checks: is it dark?'],
    action: ['Licht für eine Weile an', 'light on for a while'],
    devicePhoto: 'melder',
    sensorPhoto: 'ldr',
    actionPhoto: 'haengelampe',
    actionCaption: ['Lampe', 'lamp'],
  },
};

export const DEVICE_KEYS = Object.keys(DEVICES) as Device[];
export const deviceOf = (v: unknown): Device => (typeof v === 'string' && Object.hasOwn(DEVICES, v) ? (v as Device) : 'thermostat');

export interface SensorState {
  dev: Device;
}

const pickLang = (v: View, t: [string, string]): string => t[v.lang === 'de' ? 0 : 1];

/** Die fünf Stationen der Signalkette: Rolle und Inhalt. */
export function chain(v: View, dev: Device): { role: string; value: string }[] {
  const d = DEVICES[dev];
  return [
    { role: say(v, 'Größe', 'quantity'), value: pickLang(v, d.quantity) },
    { role: say(v, 'Sensor', 'sensor'), value: pickLang(v, d.sensor) },
    { role: say(v, 'Signal', 'signal'), value: pickLang(v, d.signal) },
    { role: say(v, 'Auswertung', 'processing'), value: pickLang(v, d.evaluate) },
    { role: say(v, 'Reaktion', 'response'), value: pickLang(v, d.action) },
  ];
}

export function sensorMessage(v: Pick<View, 'lang'>, s: SensorState): Message {
  const d = DEVICES[s.dev];
  const i = v.lang === 'de' ? 0 : 1;
  return {
    tone: 'info',
    text:
      i === 0
        ? `${d.name[0]}: Der Sensor wandelt nur um (${d.quantity[0]} → Signal). Entschieden wird in der Auswertung.`
        : `${d.name[1].charAt(0).toUpperCase()}${d.name[1].slice(1)}: the sensor only converts (${d.quantity[1]} → signal). The decision is made in the processing.`,
  };
}

/** Station als Kasten; das Sensorfeld ist hervorgehoben. */
function station(v: View, r: Rect, role: string, value: string, highlight: boolean, side: boolean): void {
  const col = mainColor(v);
  box(v, r, highlight ? { fill: withAlpha(col, v.th.dark ? 0.24 : 0.12), stroke: col, width: 2 } : {});
  if (side) {
    text(v, role, r.x + 10, r.y + r.h / 2 + 4, { size: 12, weight: 700, color: highlight ? col : v.th.muted });
    const lines = wrap(v, value, r.w - 104, 12.5, 500).slice(0, 3);
    lines.forEach((ln, k) => text(v, ln, r.x + 96, r.y + r.h / 2 + 4 + (k - (lines.length - 1) / 2) * 15, { size: 12.5, weight: 500 }));
  } else {
    text(v, role, r.x + r.w / 2, r.y + 18, { size: 12, weight: 700, color: highlight ? col : v.th.muted, align: 'center' });
    const lines = wrap(v, value, r.w - 10, 13, 500).slice(0, 5);
    lines.forEach((ln, k) => line(v, ln, r.x + r.w / 2, r.y + 40 + k * 17, r.w - 6, { size: 13, weight: 500, align: 'center' }));
  }
}

export function drawSensor(v: View, r: Rect, s: SensorState, phase: number): void {
  const d = DEVICES[s.dev];
  title(v, say(v, 'Was macht ein Sensor?', 'What does a sensor do?'), r.w);
  let y = r.y + 32;
  const chipList = DEVICE_KEYS.map((k) => ({ id: `dev-${k}`, label: pickLang(v, DEVICES[k].name), active: k === s.dev }));
  y += chips(v, r.x + 8, y, r.w - 16, chipList, v.compact ? 2 : 4, v.compact ? 30 : 34) + 10;
  const items = chain(v, s.dev);
  const col = mainColor(v);
  const caps = [
    { key: d.devicePhoto, caption: pickLang(v, d.name) },
    { key: d.sensorPhoto, caption: say(v, 'Sensor', 'sensor') },
    { key: d.actionPhoto, caption: pickLang(v, d.actionCaption) },
  ];
  if (v.compact) {
    const rowH = 44;
    items.forEach((it, i) => {
      station(v, { x: r.x + 8, y, w: r.w - 16, h: rowH }, it.role, it.value, i === 1, true);
      y += rowH;
      if (i < items.length - 1) {
        arrow(v, r.x + 38, y, r.x + 38, y + 12, col, 2);
        dot(v, r.x + 38, y + 1 + 9 * ((phase + i * 0.2) % 1), 3, col);
        y += 12;
      }
    });
    y += 8;
    y += banner(v, r.x + 8, y, r.w - 16, sensorMessage(v, s)) + 8;
    photos(v, r.x + 8, y, r.w - 16, r.y + r.h - 6, caps, 170);
    return;
  }
  const gap = 20;
  const bw = (r.w - 16 - gap * 4) / 5;
  const bh = 134;
  items.forEach((it, i) => {
    const x = r.x + 8 + i * (bw + gap);
    station(v, { x, y, w: bw, h: bh }, it.role, it.value, i === 1, false);
    if (i < items.length - 1) {
      arrow(v, x + bw + 2, y + bh / 2, x + bw + gap - 2, y + bh / 2, col, 2.4);
      dot(v, x + bw + 2 + (gap - 8) * ((phase + i * 0.2) % 1), y + bh / 2, 3.5, col);
    }
  });
  y += bh + 10;
  y += banner(v, r.x + 8, y, r.w - 16, sensorMessage(v, s)) + 12;
  const bottom = r.y + r.h - 8;
  const g = v.g;
  g.save();
  roundRect(g, r.x + 8, y, r.w - 16, bottom - y, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.04 : 0.025);
  g.fill();
  g.restore();
  photos(v, r.x + 16, y + 8, r.w - 32, bottom - 6, caps, 320);
}
