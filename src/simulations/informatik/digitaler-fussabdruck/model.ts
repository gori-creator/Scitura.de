/** Rechenmodell: eine Stunde Streaming, ein Gerät über zwölf Jahre, das ganze Jahr. */
import { ACCESS, CORE, DEVICE_IDS, DEVICES, HOME_HOURS, MIX_STUDY, NETS, RADIO, SERVICE_IDS, SERVICES, STORAGE, UBA_CENTRE, UBA_GB, type DeviceId, type NetId, type ServiceId } from './data';

const DAYS = 365;
const within = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
/** Strom eines Geräts in kWh je Jahr; außerhalb der Nutzung läuft der Standby. */
export function kwhPerYear(id: DeviceId, hours: number): number {
  const d = DEVICES[id];
  const h = d.fixed ? d.hours : within(hours, 0, 24);
  return ((h * d.power + (24 - h) * d.standby) * DAYS) / 1000;
}
/** Emissionen in kg aus kWh und Strommix in g je kWh. */
export const kgOf = (kwh: number, mix: number): number => (kwh * mix) / 1000;

/* ---------------- Eine Stunde Streaming ---------------- */
export const PART_IDS = ['centre', 'net', 'router', 'device', 'made'] as const;
export type PartId = (typeof PART_IDS)[number];
export type Source = 'uba' | 'oeko';
export interface Hour {
  device: DeviceId;
  net: NetId;
  gb: number;
  source: Source;
  /** Gramm je Stunde; `null`: Die Quelle nennt keinen Wert. */
  parts: Record<PartId, number | null>;
  total: number;
  biggest: PartId;
}
/** Datennetz in Gramm je Stunde. */
export function netGrams(net: NetId, gb: number, source: Source, mix: number): number | null {
  // Umrechnung auf andere Datenmengen: eigene Annahme, proportional
  if (source === 'uba') return ((NETS[net].uba - UBA_CENTRE) * gb) / UBA_GB;
  if (!NETS[net].mobile) return (gb * CORE + ACCESS) * mix;
  const radio = RADIO[net];
  return radio === undefined ? null : gb * (CORE + radio) * mix;
}
/** Anteil der Herstellung je Betriebsstunde in Gramm. */
export function madePerHour(id: DeviceId): number {
  const d = DEVICES[id];
  return (d.made * 1000) / (d.years * DAYS * d.hours);
}
export function hourOf(device: DeviceId, net: NetId, gb: number, source: Source, withMade: boolean, mix: number): Hour {
  const parts: Hour['parts'] = {
    centre: source === 'uba' ? (UBA_CENTRE * gb) / UBA_GB : null,
    net: netGrams(net, gb, source, mix),
    router: NETS[net].mobile ? 0 : (DEVICES.ro.power * mix) / 1000,
    device: (DEVICES[device].power * mix) / 1000,
    made: withMade ? madePerHour(device) : 0,
  };
  const biggest = PART_IDS.reduce((a, b) => ((parts[b] ?? 0) > (parts[a] ?? 0) ? b : a));
  return { device, net, gb, source, parts, total: PART_IDS.reduce((sum, k) => sum + (parts[k] ?? 0), 0), biggest };
}

/* ---------------- Ein Gerät über mehrere Jahre ---------------- */
export const SPAN = 12;
export interface Plan {
  /** Jahre bis zum nächsten Kauf. */
  years: number;
  bought: number;
  /** kg je Jahr aus der Herstellung (verteilt) und aus Strom. */
  madeYear: number;
  useYear: number;
  /** Summe nach `SPAN` Jahren. */
  total: number;
}
/** Gekaufte Geräte bis zum Zeitpunkt t (ab 0, der erste Kauf zählt mit). */
export const boughtUntil = (t: number, years: number): number => Math.floor(t / years + 1e-9) + 1;
export function planOf(id: DeviceId, hours: number, years: number, mix: number): Plan {
  const useYear = kgOf(kwhPerYear(id, hours), mix);
  const bought = Math.ceil(SPAN / years - 1e-9);
  return { years, bought, madeYear: DEVICES[id].made / years, useYear, total: bought * DEVICES[id].made + SPAN * useYear };
}
/** Treppenkurve der Summe in kg: Punkte (Jahr, Summe). */
export function stairs(made: number, p: Plan): [number, number][] {
  const out: [number, number][] = [[0, 0]];
  for (let k = 0; k < p.bought; k++) {
    const from = k * p.years;
    const to = Math.min(SPAN, from + p.years);
    out.push([from, (k + 1) * made + from * p.useYear], [to, (k + 1) * made + to * p.useYear]);
  }
  return out;
}
export interface DeviceView {
  device: DeviceId;
  hours: number;
  kwh: number;
  a: Plan;
  b: Plan;
  /** Anteil der Herstellung an einem Jahr mit Plan a, in Prozent. */
  share: number;
  /** Jahre, bis der Strom so viel verursacht hat wie die Herstellung; `null` ohne Strom. */
  even: number | null;
}
export function deviceView(id: DeviceId, hours: number, ya: number, yb: number, mix: number): DeviceView {
  const a = planOf(id, hours, ya, mix);
  const b = planOf(id, hours, yb, mix);
  return {
    device: id,
    hours: DEVICES[id].fixed ? DEVICES[id].hours : hours,
    kwh: kwhPerYear(id, hours),
    a,
    b,
    share: (100 * a.madeYear) / (a.madeYear + a.useYear),
    even: a.useYear > 0 ? DEVICES[id].made / a.useYear : null,
  };
}

/* ---------------- Mein digitales Jahr ---------------- */
export type ItemId = DeviceId | ServiceId;
export const ITEM_IDS: readonly ItemId[] = [...DEVICE_IDS, ...SERVICE_IDS];
export const isDevice = (id: string): id is DeviceId => (DEVICE_IDS as readonly string[]).includes(id);
export interface Entry {
  /** Geräte: Anzahl. Dienste: Menge in der jeweiligen Einheit. */
  n: number;
  hours: number;
  years: number;
}
export type Year = Record<ItemId, Entry>;
export const YEARS_MIN = 0.5;
export const YEARS_MAX = 12;
export const COUNT_MAX = 30;

function yearOf(amount: (id: ItemId) => Partial<Entry>): Year {
  return Object.fromEntries(
    ITEM_IDS.map((id) => {
      const base: Entry = isDevice(id) ? { n: 0, hours: DEVICES[id].hours, years: DEVICES[id].years } : { n: 0, hours: 0, years: 0 };
      return [id, { ...base, ...amount(id) }];
    }),
  ) as Year;
}
/** Durchschnitt in Deutschland nach der Studie (Kap. 6.1). */
export const averageYear = (): Year => yearOf((id) => (isDevice(id) ? { n: ['sa', 'la', 'io'].includes(id) ? 0 : 1 } : { n: SERVICES[id].average }));

export interface Item {
  id: ItemId;
  kwh: number;
  /** kg je Jahr aus Herstellung und Strom. */
  made: number;
  use: number;
}
/** Strom eines Dienstes in kWh je Jahr. */
export function serviceKwh(id: ServiceId, n: number): number {
  const s = SERVICES[id];
  if (id === 'cl') return ((n / 1000) * STORAGE * 24 * DAYS) / 1000;
  if (id === 'mo') return n * 12 * (CORE + RADIO.g4!);
  if (id === 'fn') return n > 0 ? n * 12 * CORE + HOME_HOURS * DAYS * ACCESS : 0;
  return n * DAYS * (s.rate * CORE + ACCESS);
}
export function itemOf(id: ItemId, e: Entry, mix: number): Item {
  const kwh = isDevice(id) ? e.n * kwhPerYear(id, e.hours) : serviceKwh(id, e.n);
  return { id, kwh, made: isDevice(id) ? (e.n * DEVICES[id].made) / e.years : 0, use: kgOf(kwh, mix) };
}
export interface YearSum {
  items: Item[];
  made: number;
  /** Strom zu Hause und Strom im Netz, in kg. */
  home: number;
  net: number;
  kwh: number;
  total: number;
  biggest: Item;
}
export function sumYear(y: Year, mix: number): YearSum {
  const items = ITEM_IDS.map((id) => itemOf(id, y[id], mix));
  const add = (f: (i: Item) => number) => items.reduce((a, i) => a + f(i), 0);
  const made = add((i) => i.made);
  const home = add((i) => (isDevice(i.id) ? i.use : 0));
  const net = add((i) => (isDevice(i.id) ? 0 : i.use));
  return { items, made, home, net, kwh: add((i) => i.kwh), total: made + home + net, biggest: items.reduce((a, i) => (i.made + i.use > a.made + a.use ? i : a)) };
}
/** Durchschnitt der Studie bei einem anderen Strommix. */
export const averageTotal = (mix: number): number => sumYear(averageYear(), mix).total;
export const STUDY_TOTAL = Math.round(averageTotal(MIX_STUDY));

/* ---------------- Speichern im Link ---------------- */
const short = (x: number): string => String(Math.round(x * 10) / 10);
/** `tv1,3.5,6;fn124`: Geräte mit Anzahl, Stunden, Jahren; Dienste mit Menge. Fehlendes zählt 0. */
export function encodeYear(y: Year): string {
  return ITEM_IDS.filter((id) => y[id].n > 0)
    .map((id) => {
      const e = y[id];
      return id + (isDevice(id) ? [e.n, e.hours, e.years].map(short).join(',') : short(e.n));
    })
    .join(';');
}
/** Unlesbares fällt weg; ein leerer Text ist der Durchschnitt. */
export function decodeYear(s: string): Year {
  if (!s.trim()) return averageYear();
  const found = new Map<ItemId, Partial<Entry>>();
  for (const part of s.split(';')) {
    const m = /^([a-z]{2})([\d.]+)(?:,([\d.]+),([\d.]+))?$/.exec(part.trim());
    const id = m?.[1] as ItemId | undefined;
    if (!m || !id || !ITEM_IDS.includes(id)) continue;
    const [n, hours, years] = [Number(m[2]), Number(m[3] ?? NaN), Number(m[4] ?? NaN)];
    if (!Number.isFinite(n)) continue;
    if (!isDevice(id)) found.set(id, { n: within(n, 0, SERVICES[id].max) });
    else
      found.set(id, {
        n: within(Math.round(n), 0, COUNT_MAX),
        hours: DEVICES[id].fixed || !Number.isFinite(hours) ? DEVICES[id].hours : within(hours, 0, 24),
        years: Number.isFinite(years) ? within(years, YEARS_MIN, YEARS_MAX) : DEVICES[id].years,
      });
  }
  return yearOf((id) => found.get(id) ?? {});
}
export type EntryField = keyof Entry;
/** Ein Feld um eine Stufe ändern. */
export function stepEntry(id: ItemId, e: Entry, field: EntryField, dir: 1 | -1): Entry {
  if (field === 'years') return { ...e, years: within(e.years + dir * 0.5, YEARS_MIN, YEARS_MAX) };
  if (field === 'hours') return { ...e, hours: within(e.hours + dir * 0.5, 0, 24) };
  if (isDevice(id)) return { ...e, n: within(e.n + dir, 0, COUNT_MAX) };
  const { step, max } = SERVICES[id];
  // Auf runde Stufen springen: 124 GB werden zu 130 oder 120
  const next = dir > 0 ? Math.floor(e.n / step + 1e-9) + 1 : Math.ceil(e.n / step - 1e-9) - 1;
  return { ...e, n: within(next * step, 0, max) };
}
