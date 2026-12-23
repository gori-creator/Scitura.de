/**
 * Alle erfundenen Daten: Personen, Tabellen, Webseiten, Spuren, Apps und Fälle
 * zu Datenschutz-Grundsätzen. Keine echten Personen, Firmen oder Adressen;
 * Domains nur unter .example und .test, Postleitzahlen erfunden (05…, 43…).
 */
import { txt, type Txt } from './model-text';

export interface Born {
  d: number;
  m: number;
  y: number;
}

export interface Person {
  /** Nummer in der Vereinsliste (1 …). */
  n: number;
  name: string;
  plz: string;
  born: Born;
  sex: 'w' | 'm';
}

export interface Row {
  plz: string;
  born: Born;
  sex: 'w' | 'm';
  /** Bildschirmzeit am Tag in Stunden. */
  screen: number;
  /** Arzttermin in dieser Woche. */
  appointment: boolean;
}

const born = (s: string): Born => {
  const [d, m, y] = s.split('.').map(Number);
  return { d: d!, m: m!, y: y! };
};

/*
 * Aufbau: je Jahrzehnt vier Geburtsdaten, jedes Datum gehört zu zwei Personen
 * (verschiedene Postleitzahl und verschiedenes Geschlecht). Je Gegend (05/43),
 * Jahrzehnt und Geschlecht gibt es genau zwei Personen. So passt jedes Merkmal
 * allein zu mehreren, alle drei zusammen zu genau einer Person.
 * Spalten: Name, Postleitzahl, Geburtsdatum, Geschlecht, Stunden, Arzttermin.
 */
const TABLE: readonly (readonly [string, string, string, 'w' | 'm', number, 0 | 1])[] = [
  ['Amira', '05113', '14.03.1984', 'w', 3, 1],
  ['Ben', '43610', '14.03.1984', 'm', 2, 0],
  ['Rosa', '05127', '22.11.1987', 'w', 1, 0],
  ['Emil', '05131', '22.11.1987', 'm', 4, 1],
  ['Jonas', '05113', '03.07.1981', 'm', 2, 0],
  ['Priya', '43622', '03.07.1981', 'w', 3, 1],
  ['Chen', '43634', '29.01.1989', 'w', 2, 0],
  ['Tariq', '43648', '29.01.1989', 'm', 5, 1],
  ['Lea', '05142', '08.05.1993', 'w', 2, 1],
  ['Sami', '43610', '08.05.1993', 'm', 6, 1],
  ['Nia', '05131', '17.09.1996', 'w', 4, 0],
  ['Vito', '05127', '17.09.1996', 'm', 3, 0],
  ['Mateo', '05113', '26.02.1991', 'm', 1, 1],
  ['Zoe', '43634', '26.02.1991', 'w', 2, 1],
  ['Ida', '43622', '11.12.1998', 'w', 3, 0],
  ['Olek', '43648', '11.12.1998', 'm', 2, 1],
  ['Farah', '05142', '05.04.2002', 'w', 5, 0],
  ['Noah', '43622', '05.04.2002', 'm', 4, 0],
  ['Dana', '05127', '19.06.2007', 'w', 6, 1],
  ['Kai', '05142', '19.06.2007', 'm', 3, 0],
  ['Mehmet', '05131', '30.10.2004', 'm', 4, 1],
  ['Uma', '43610', '30.10.2004', 'w', 2, 0],
  ['Yara', '43648', '12.08.2009', 'w', 1, 1],
  ['Aaron', '43634', '12.08.2009', 'm', 5, 1],
];

export const PEOPLE: readonly Person[] = TABLE.map(([name, plz, date, sex], i) => ({ n: i + 1, name, plz, born: born(date), sex }));

/** Tabelle ohne Namen, in gemischter Reihenfolge (feste Folge). */
export const ORDER: readonly number[] = [13, 2, 22, 7, 18, 1, 10, 16, 5, 24, 11, 3, 20, 14, 8, 17, 4, 23, 12, 19, 6, 15, 9, 21];

export const ROWS: readonly Row[] = ORDER.map((n) => {
  const [, plz, date, sex, screen, appointment] = TABLE[n - 1]!;
  return { plz, born: born(date), sex, screen, appointment: appointment === 1 };
});

/* ------------------------------------------------------------------ */
/* Webseiten                                                           */
/* ------------------------------------------------------------------ */

export interface Site {
  domain: string;
  /** Bindet die Seite den Werbedienst ein? */
  ad: boolean;
  page: Txt;
  time: string;
  /** Hier meldet man sich mit Namen an. */
  login: boolean;
}

export const AD_DOMAIN = 'werbenetz.example';

export const SITES: readonly Site[] = [
  { domain: 'wetter.example', ad: true, page: txt('Wetter am Wohnort', 'Weather at home'), time: '07:02', login: false },
  { domain: 'rezepte.test', ad: true, page: txt('Rezept ohne Nüsse', 'Recipe without nuts'), time: '12:40', login: false },
  { domain: 'post.example', ad: false, page: txt('E-Mails lesen', 'Reading e-mail'), time: '13:05', login: true },
  { domain: 'sportblog.example', ad: true, page: txt('Laufschuhe im Test', 'Running shoes tested'), time: '17:15', login: false },
  { domain: 'shop.example', ad: true, page: txt('Zelt bestellen', 'Ordering a tent'), time: '20:30', login: true },
  { domain: 'nachrichten.test', ad: true, page: txt('Lokale Nachrichten', 'Local news'), time: '21:10', login: false },
];

/* ------------------------------------------------------------------ */
/* Spuren eines Tages (Kim)                                            */
/* ------------------------------------------------------------------ */

export type Device = 'uhr' | 'karte' | 'handy' | 'bon' | 'foto' | 'kalender';

export interface TraceEvent {
  time: string;
  device: Device;
  /** Was passiert. */
  what: Txt;
  /** Was gespeichert wird. */
  data: Txt;
  /** Was jemand daraus schließen könnte. */
  guess: Txt;
  /** Stimmt der Schluss? */
  right: boolean;
  /** Nur bei falschen Schlüssen: was wirklich los war. */
  truth: Txt | null;
  /** Nur mit Ortsangabe im Foto möglich. */
  photo?: boolean;
}

export const EVENTS: readonly TraceEvent[] = [
  { time: '06:40', device: 'uhr', what: txt('Fitnessuhr: aufgestanden', 'Fitness watch: got up'), data: txt('Schlafdauer, Puls, Uhrzeit', 'Sleep length, pulse, time'), guess: txt('steht früh auf', 'gets up early'), right: true, truth: null },
  { time: '07:18', device: 'karte', what: txt('Fahrkarte am Halt Lindenplatz', 'Travel card at Lindenplatz stop'), data: txt('Haltestelle, Uhrzeit, Kartennummer', 'Stop, time, card number'), guess: txt('wohnt nahe am Lindenplatz', 'lives near Lindenplatz'), right: true, truth: null },
  { time: '07:50', device: 'handy', what: txt('Handy verbindet sich mit „Schule-Gast“', 'Phone joins “School-Guest” Wi-Fi'), data: txt('WLAN-Name, Gerätekennung, Uhrzeit', 'Network name, device ID, time'), guess: txt('geht hier zur Schule', 'is a pupil here'), right: false, truth: txt('Kim arbeitet im Sekretariat.', 'Kim works in the school office.') },
  { time: '12:05', device: 'bon', what: txt('Bezahlen mit Karte beim Bäcker', 'Paying by card at the bakery'), data: txt('Ort, Betrag, Uhrzeit, Karte', 'Place, amount, time, card'), guess: txt('kauft mittags beim Bäcker', 'buys lunch at the bakery'), right: true, truth: null },
  { time: '15:30', device: 'foto', what: txt('Foto am Sportpark', 'Photo at the sports park'), data: txt('Bild, Uhrzeit, Ortsangabe (GPS)', 'Picture, time, location (GPS)'), guess: txt('spielt Fußball im Verein', 'plays football in a club'), right: false, truth: txt('Kim hat beim Spiel des Bruders zugeschaut.', 'Kim watched a brother’s match.'), photo: true },
  { time: '16:45', device: 'kalender', what: txt('Termin im Kalender', 'Calendar entry'), data: txt('Titel „Arzttermin 17:00“, Ort', 'Title “doctor 17:00”, place'), guess: txt('hat um 17 Uhr einen Arzttermin', 'has a doctor’s appointment at 5 pm'), right: true, truth: null },
  { time: '18:10', device: 'bon', what: txt('Kassenbon mit Kundenkarte', 'Receipt with loyalty card'), data: txt('Waren: Katzenfutter, Kundennummer', 'Goods: cat food, customer number'), guess: txt('hat eine Katze', 'has a cat'), right: false, truth: txt('Kim kauft für die Nachbarin ein.', 'Kim is shopping for a neighbour.') },
  { time: '22:15', device: 'handy', what: txt('Handy lädt, Bildschirm aus', 'Phone charging, screen off'), data: txt('Standort, Akkustand, Uhrzeit', 'Location, battery, time'), guess: txt('ist zu Hause, Lindenplatz 3', 'is at home, 3 Lindenplatz'), right: true, truth: null },
];

/* ------------------------------------------------------------------ */
/* Apps für die Datensparsamkeit                                       */
/* ------------------------------------------------------------------ */

export type AppId = 'lampe' | 'kino' | 'rad' | 'lese';

export interface Item {
  id: string;
  label: Txt;
  needed: boolean;
  /** Zeigt allein auf eine Person. */
  direct?: boolean;
  /** Sonst: auf wie viele gleich große Teile die Angabe die Stadt aufteilt. */
  parts: number;
  why: Txt;
}

export interface App {
  id: AppId;
  name: Txt;
  purpose: Txt;
  items: readonly Item[];
}

const item = (id: string, de: string, en: string, needed: boolean, parts: number, whyDe: string, whyEn: string, direct = false): Item => ({ id, label: txt(de, en), needed, parts, direct, why: txt(whyDe, whyEn) });

export const APPS: Record<AppId, App> = {
  lampe: {
    id: 'lampe',
    name: txt('Taschenlampen-App', 'Torch app'),
    purpose: txt('Zweck: das Licht am Handy einschalten.', 'Purpose: switch on the light of the phone.'),
    items: [
      item('blitz', 'Zugriff auf das Kameralicht', 'Access to the camera light', true, 1, 'Ohne das Licht geht die App nicht.', 'Without the light the app cannot work.'),
      item('ort', 'Standort, auch im Hintergrund', 'Location, also in the background', false, 1, 'Licht braucht keinen Ort. Aus dem Ort folgt oft die Adresse.', 'Light needs no place. The place often gives away the address.', true),
      item('kontakte', 'Kontakte lesen', 'Read contacts', false, 1, 'Die Kontakte anderer Menschen braucht kein Licht.', 'No light needs other people’s contacts.', true),
      item('mikro', 'Mikrofon', 'Microphone', false, 1, 'Zum Leuchten muss die App nichts hören.', 'The app need not hear anything to shine.'),
      item('mail', 'E-Mail-Adresse', 'E-mail address', false, 1, 'Ohne Konto geht das Licht auch.', 'The light works without an account.', true),
      item('jahr', 'Geburtsjahr', 'Year of birth', false, 60, 'Das Alter ist für das Licht egal.', 'Age does not matter for light.'),
    ],
  },
  kino: {
    id: 'kino',
    name: txt('Kinokarte online', 'Cinema ticket online'),
    purpose: txt('Zweck: eine Karte für eine Vorstellung kaufen.', 'Purpose: buy a ticket for one show.'),
    items: [
      item('film', 'gewählter Film und Uhrzeit', 'chosen film and time', true, 1, 'Das ist die Bestellung selbst.', 'This is the order itself.'),
      item('zahlung', 'Zahlungsangaben', 'payment details', true, 1, 'Die Karte muss bezahlt werden.', 'The ticket has to be paid.', true),
      item('mail', 'E-Mail-Adresse', 'e-mail address', true, 1, 'Die Karte kommt per E-Mail.', 'The ticket is sent by e-mail.', true),
      item('adresse', 'Wohnadresse', 'home address', false, 1, 'Die Karte muss nicht mit der Post kommen.', 'The ticket is not sent by post.', true),
      item('geburt', 'Geburtsdatum', 'date of birth', false, 20000, 'Ein Alter prüft man eher am Einlass.', 'Age is better checked at the door.'),
      item('ort', 'Standort', 'location', false, 1, 'Das Kino hast du schon selbst gewählt.', 'You have already chosen the cinema.', true),
    ],
  },
  rad: {
    id: 'rad',
    name: txt('Leihrad', 'Bike rental'),
    purpose: txt('Zweck: ein Rad mieten und bezahlen.', 'Purpose: rent and pay for a bike.'),
    items: [
      item('name', 'Name', 'name', true, 1, 'Der Vertrag gilt für eine Person.', 'The contract is with one person.', true),
      item('zahlung', 'Zahlungsangaben', 'payment details', true, 1, 'Die Fahrt wird abgerechnet.', 'The ride is billed.', true),
      item('fahrt', 'Standort während der Fahrt', 'location during the ride', true, 1, 'Nur so findet man das Rad. Nach der Fahrt nicht mehr.', 'This is how the bike is found. Not after the ride.'),
      item('immer', 'Standort den ganzen Tag', 'location all day', false, 1, 'Außerhalb der Fahrt braucht die Miete keinen Ort.', 'Outside the ride the rental needs no place.', true),
      item('kontakte', 'Kontakte', 'contacts', false, 1, 'Zum Radfahren braucht es keine Kontakte.', 'Cycling needs no contacts.', true),
      item('geschlecht', 'Geschlecht', 'sex', false, 2, 'Das Rad fährt für alle gleich.', 'The bike rides the same for everyone.'),
    ],
  },
  lese: {
    id: 'lese',
    name: txt('Buchtipp-Newsletter', 'Book-tip newsletter'),
    purpose: txt('Zweck: jeden Monat Buchtipps per E-Mail schicken.', 'Purpose: send book tips by e-mail every month.'),
    items: [
      item('mail', 'E-Mail-Adresse', 'e-mail address', true, 1, 'Ohne Adresse kommt keine Mail an.', 'No mail arrives without an address.', true),
      item('genre', 'Lieblingsgenre (freiwillig)', 'favourite genre (optional)', false, 5, 'Kann die Tipps verbessern, ist aber nicht nötig.', 'May improve the tips but is not needed.'),
      item('name', 'Vor- und Nachname', 'first and last name', false, 1, 'Eine Anrede ist kein Muss.', 'A greeting by name is not a must.', true),
      item('geburt', 'Geburtsdatum', 'date of birth', false, 20000, 'Für Buchtipps zu genau.', 'Much too exact for book tips.'),
      item('plz', 'Postleitzahl', 'postcode', false, 20, 'Die Tipps kommen per E-Mail.', 'The tips come by e-mail.'),
      item('tel', 'Telefonnummer', 'phone number', false, 1, 'Zum Schreiben braucht man kein Telefon.', 'Writing needs no phone.', true),
    ],
  },
};
export const APP_IDS: readonly AppId[] = ['lampe', 'kino', 'rad', 'lese'];
