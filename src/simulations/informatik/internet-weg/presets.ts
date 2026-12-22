import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'trip', label: L('Die ganze Reise von Anfang an', 'The whole trip from the start'), values: val({ mode: 'reise', st: '1' }) },
  { id: 'net', label: L('Netz mit allen Geräten', 'Network with all devices'), values: val({ mode: 'netz', zi: 'a', aus: '' }) },
  { id: 'detour', label: L('Zwei Router fallen aus: Umweg', 'Two routers fail: detour'), values: val({ mode: 'netz', zi: 'a', aus: '13' }) },
  { id: 'home-off', label: L('Heimrouter aus: nichts geht mehr', 'Home router off: nothing works'), values: val({ mode: 'netz', zi: 'a', aus: 'h' }) },
  { id: 'url-all', label: L('Adresse mit allen sechs Teilen', 'Address with all six parts'), values: val({ mode: 'url', ad: 'https://www.schule.example:8443/klassen/7b.html?tag=montag#mittag', te: 'host' }) },
  { id: 'url-trick', label: L('Wem gehört diese Adresse wirklich?', 'Who really owns this address?'), values: val({ mode: 'url', ad: 'https://www.schule.example.gewinn.test/anmelden', te: 'host' }) },
  { id: 'dns-cold', label: L('Namen auflösen, nichts gespeichert', 'Resolve a name, nothing stored'), values: val({ mode: 'dns', hn: 'schule', ca: 'leer', st: '1' }) },
  { id: 'dns-warm', label: L('Der Helfer kennt die Antwort noch', 'The helper still knows the answer'), values: val({ mode: 'dns', hn: 'schule', ca: 'helfer', st: '1' }) },
  { id: 'dns-typo', label: L('Tippfehler im Namen', 'Typo in the name'), values: val({ mode: 'dns', hn: 'tipp', ca: 'leer', st: '1' }) },
  { id: 'http-ok', label: L('Drei Anfragen für eine Seite', 'Three requests for one page'), values: val({ mode: 'http', ht: 'ablauf', pg: 'start', st: '1' }) },
  { id: 'http-404', label: L('404: Seite nicht gefunden', '404: page not found'), values: val({ mode: 'http', ht: 'ablauf', pg: 'fehlt', st: '2' }) },
  { id: 'http-301', label: L('301: Seite umgezogen', '301: page moved'), values: val({ mode: 'http', ht: 'ablauf', pg: 'umzug', st: '1' }) },
  { id: 'load-far', label: L('Ladezeit: ferner Server, schnelle Leitung', 'Loading time: distant server, fast line'), values: val({ mode: 'http', ht: 'zeit', pi: 200, bw: 100, bi: 4 }) },
  { id: 'load-slow', label: L('Ladezeit: naher Server, langsame Leitung', 'Loading time: close server, slow line'), values: val({ mode: 'http', ht: 'zeit', pi: 20, bw: 5, bi: 4 }) },
  { id: 'nat', label: L('Drei Geräte, eine öffentliche Adresse', 'Three devices, one public address'), values: val({ mode: 'adressen', ge: '1', so: 'web', st: '1' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
