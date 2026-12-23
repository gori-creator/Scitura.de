/**
 * Zahlen aus veröffentlichten Quellen, am 23.12.2026 im Original gelesen.
 *
 * [OEKO] J. Gröger, Öko-Institut (2020): Digitaler CO2-Fußabdruck. Datensammlung.
 *        https://www.oeko.de/fileadmin/oekodoc/Digitaler-CO2-Fussabdruck.pdf
 * [UBA]  Umweltbundesamt (7.9.2020): Klimawirkung von Videostreaming & Co.
 *        https://www.umweltbundesamt.de/system/files/medien/2546/dokumente/factsheet_klimawirkung_video-streaming.pdf
 * [MIX]  Umweltbundesamt (März 2026): Climate Change 16/2026, Strommix 1990–2025.
 *        https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-03/16_2026_CC.pdf
 */
import { txt, type Txt } from '../../../sim-core/info';
import type { ImageKey } from './tiles';

/* ---------------- Geräte: [OEKO] Tabelle 5-1 ---------------- */
export interface Device {
  id: DeviceId;
  name: Txt;
  image: ImageKey;
  /** Herstellung in kg CO₂-Äquivalenten. */
  made: number;
  /** Leistung im Betrieb und im Standby in Watt. */
  power: number;
  standby: number;
  /** Übliche Stunden je Tag und Jahre beim ersten Besitzer. */
  hours: number;
  years: number;
  /** Läuft den ganzen Tag oder wird nur im Standby gezählt: Stunden sind fest. */
  fixed?: boolean;
}
export const DEVICE_IDS = ['tv', 'dt', 'lt', 'tb', 'hy', 'ko', 'sa', 'ro', 'la', 'io'] as const;
export type DeviceId = (typeof DEVICE_IDS)[number];
export const DEVICES: Record<DeviceId, Device> = {
  // 4 h je Tag in der Tabelle sind gerundet; Text und Fallbeispiel rechnen mit 3,5 h
  tv: { id: 'tv', name: txt('Fernseher (55 Zoll)', 'Television (55 inch)'), image: 'fernseher', made: 1000, power: 116, standby: 2, hours: 3.5, years: 6 },
  dt: { id: 'dt', name: txt('PC mit Monitor', 'PC with monitor'), image: 'desktop', made: 435, power: 87, standby: 2, hours: 2, years: 5 },
  lt: { id: 'lt', name: txt('Laptop', 'Laptop'), image: 'laptop', made: 311, power: 13, standby: 2, hours: 2, years: 5 },
  tb: { id: 'tb', name: txt('Tablet', 'Tablet'), image: 'tablet', made: 200, power: 4, standby: 0, hours: 1, years: 4 },
  hy: { id: 'hy', name: txt('Smartphone', 'Smartphone'), image: 'handy', made: 100, power: 1.3, standby: 1.3, hours: 24, years: 2.5, fixed: true },
  ko: { id: 'ko', name: txt('Spielekonsole', 'Games console'), image: 'konsole', made: 150, power: 108, standby: 13, hours: 0.5, years: 5 },
  sa: { id: 'sa', name: txt('Sprachassistent', 'Voice assistant'), image: 'sprachassistent', made: 100, power: 12, standby: 2.5, hours: 1, years: 3 },
  ro: { id: 'ro', name: txt('WLAN-Router', 'Wi-Fi router'), image: 'router', made: 77, power: 13, standby: 13, hours: 24, years: 7, fixed: true },
  la: { id: 'la', name: txt('Smarte Lampe', 'Smart lamp'), image: 'lampe', made: 4, power: 0.5, standby: 0.5, hours: 0, years: 5, fixed: true },
  io: { id: 'io', name: txt('Fitnessarmband', 'Fitness band'), image: 'armband', made: 4, power: 0, standby: 0, hours: 0, years: 2, fixed: true },
};

/* ---------------- Datennetz: [OEKO] Kap. 4.1, Tabelle 4-1 und 5-2 ---------------- */
/** Kernnetz in kWh je GB. */
export const CORE = 0.052;
/** Zugangsnetz am Festnetz in kW, solange Daten fließen. */
export const ACCESS = 0.004;
/** Mobilfunk-Zugang in kWh je GB, zusätzlich zum Kernnetz. */
export const RADIO: Partial<Record<NetId, number>> = { g4: 0.2, g3: 1 };

export const NET_IDS = ['glas', 'vdsl', 'g5', 'g4', 'g3'] as const;
export type NetId = (typeof NET_IDS)[number];
export interface Net {
  name: Txt;
  image: ImageKey;
  mobile: boolean;
  /** [UBA] S. 3: Gramm je Stunde HD-Video, Rechenzentrum und Netz zusammen. */
  uba: number;
}
export const NETS: Record<NetId, Net> = {
  glas: { name: txt('Glasfaser', 'Fibre'), image: 'glasfaser', mobile: false, uba: 2 },
  vdsl: { name: txt('VDSL', 'VDSL'), image: 'verteilerkasten', mobile: false, uba: 4 },
  g5: { name: txt('5G', '5G'), image: 'funkmast', mobile: true, uba: 5 },
  g4: { name: txt('4G', '4G'), image: 'funkmast', mobile: true, uba: 13 },
  g3: { name: txt('3G', '3G'), image: 'funkmast', mobile: true, uba: 90 },
};
/** [UBA] S. 2: Rechenzentrum je Stunde HD-Video in Gramm, bei 2 GB je Stunde. */
export const UBA_CENTRE = 1.45;
export const UBA_GB = 2;
/** Datenmengen in GB je Stunde: [UBA] Tabelle 1 und S. 2 (HD-Stream mit 2 GB). */
export const RATES = [0.3, 0.7, 2, 3, 7] as const;

/* ---------------- Dienste: [OEKO] Tabelle 5-2 ---------------- */
export const SERVICE_IDS = ['fn', 'st', 'vk', 'mu', 'mo', 'cl'] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];
export interface Service {
  id: ServiceId;
  name: Txt;
  image: ImageKey;
  /** Einheit der Eingabe: GB je Monat, Stunden je Tag oder gespeicherte GB. */
  unit: 'month' | 'day' | 'stored';
  /** Datenmenge je Stunde bei Diensten, die nach Stunden zählen. */
  rate: number;
  step: number;
  max: number;
  average: number;
}
export const SERVICES: Record<ServiceId, Service> = {
  fn: { id: 'fn', name: txt('Internet zu Hause', 'Internet at home'), image: 'glasfaser', unit: 'month', rate: 0, step: 10, max: 2000, average: 124 },
  st: { id: 'st', name: txt('HD-Streaming', 'HD streaming'), image: 'fernseher', unit: 'day', rate: 2, step: 0.5, max: 24, average: 0 },
  vk: { id: 'vk', name: txt('Videokonferenz', 'Video call'), image: 'monitor', unit: 'day', rate: 0.5, step: 0.5, max: 24, average: 0 },
  mu: { id: 'mu', name: txt('Musikstreaming', 'Music streaming'), image: 'lautsprecher', unit: 'day', rate: 0.06, step: 0.5, max: 24, average: 0 },
  mo: { id: 'mo', name: txt('Mobiles Internet', 'Mobile internet'), image: 'funkmast', unit: 'month', rate: 0, step: 1, max: 500, average: 5 },
  cl: { id: 'cl', name: txt('Speicher in der Cloud', 'Cloud storage'), image: 'rechenzentrum', unit: 'stored', rate: 0, step: 10, max: 5000, average: 10 },
};
/** Cloud-Speicher: 30 W je 1000 GB, rund um die Uhr. */
export const STORAGE = 30;
/** Die Studie nimmt für das Internet zu Hause 2 Stunden Nutzung am Tag an. */
export const HOME_HOURS = 2;

/* ---------------- Strommix: [MIX] Tabelle „CO₂-Emissionsfaktor Strommix“ ---------------- */
const MIX_VALUES = [765, 765, 732, 727, 723, 714, 687, 671, 673, 649, 646, 661, 656, 638, 618, 614, 608, 626, 582, 571, 559, 570, 572, 572, 559, 529, 524, 490, 473, 409, 365, 406, 433, 379, 353, 344] as const;
export const FIRST_YEAR = 1990;
export const LAST_YEAR = 2025;
/** Gramm CO₂ je kWh im Jahr (2024 vorläufig, 2025 geschätzt). */
export const mixOf = (year: number): number => MIX_VALUES[Math.min(LAST_YEAR, Math.max(FIRST_YEAR, Math.round(year) || LAST_YEAR)) - FIRST_YEAR]!;
export const MIX_NOW = 344;
/** [OEKO] Kap. 2: Strommix der Studie, damaliger Stand für 2018. */
export const MIX_STUDY = 468;
/** Höchster einstellbarer Wert. */
export const MIX_MAX = 800;
