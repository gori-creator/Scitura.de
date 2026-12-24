/** Beispiele: Jedes zeigt genau, was sein Name sagt. */
import { L } from './common';

/** Behält die genauen Auswahlwerte im Typ. */
const preset = <const V>(id: string, de: string, en: string, values: V) => ({ id, label: L(de, en), values });

export const PRESETS = [
  preset('anrufe', 'Hotline: 3 Anrufe pro Minute', 'Helpline: 3 calls per minute', { mode: 'beob', sit: 'anruf', lam: 3, st: 7, bk: 5, sd: 1 }),
  preset('wenig', 'Nur 5 Minuten gezählt', 'Only 5 minutes counted', { mode: 'beob', sit: 'auto', lam: 3, st: 3, bk: 2, sd: 3 }),
  preset('rosinen', 'Rosinen im Kuchen (λ = 4)', 'Raisins in a cake (λ = 4)', { mode: 'beob', sit: 'rosinen', lam: 4, st: 6, bk: 4, sd: 2 }),
  preset('selten', 'Seltene Zerfälle (λ = 0,5)', 'Rare decays (λ = 0.5)', { mode: 'beob', sit: 'zerfall', lam: 0.5, st: 8, bk: 0, sd: 5 }),
  preset('n10', 'Näherung schlecht: n = 10', 'Poor approximation: n = 10', { mode: 'grenz', gl: 3, gn: 0, gk: 3 }),
  preset('n500', 'Näherung gut: n = 500', 'Good approximation: n = 500', { mode: 'grenz', gl: 3, gn: 5, gk: 3 }),
  preset('lotto', 'Lotto 6 aus 49: 3 Richtige', 'Lottery 6 of 49: 3 correct', { mode: 'urne', un: 49, um: 6, uz: 6, uk: 3, uv: true, ud: 30, sd: 4 }),
  preset('kontrolle', 'Kontrolle: 4 defekt von 20', 'Check: 4 faulty of 20', { mode: 'urne', un: 20, um: 4, uz: 5, uk: 0, uv: true, ud: 30, sd: 1 }),
  preset('gross', 'Große Urne: fast binomial', 'Large urn: almost binomial', { mode: 'urne', un: 100, um: 30, uz: 5, uk: 2, uv: true, ud: 30, sd: 2 }),
  preset('sechs', 'Warten auf die erste Sechs', 'Waiting for the first six', { mode: 'treffer', tp: 0.17, tk: 3, tm: 10, tz: 'versuch', tr: 200, sd: 6 }),
  preset('fehlversuche', 'Fehlversuche zählen', 'Counting misses', { mode: 'treffer', tp: 0.25, tk: 2, tm: 5, tz: 'fehl', tr: 200, sd: 9 }),
  preset('warten', 'Wartezeit: höchstens 2 h', 'Waiting at most 2 h', { mode: 'warte', wa: 'flaeche', rt: 0.5, wt: 2 }),
  preset('dichte', 'Dichte über 1 (λ = 2/h)', 'Density above 1 (λ = 2/h)', { mode: 'warte', wa: 'flaeche', rt: 2, wt: 0.5 }),
  preset('punkt', 'Genau t: Wahrscheinlichkeit 0', 'Exactly t: probability 0', { mode: 'warte', wa: 'punkt', rt: 0.5, wt: 2, wd: 0.5 }),
  preset('gedaechtnis', 'Schon 3 h gewartet', 'Already waited 3 h', { mode: 'warte', wa: 'alter', rt: 0.5, wt: 1, ws: 3 }),
  preset('halbwert', '100 Geräte und Halbwertszeit', '100 devices and half-life', { mode: 'warte', wa: 'halb', rt: 0.5, wt: 1.5, sd: 3 }),
  preset('entscheiden', 'Welche passt? Kartenspiel', 'Which fits? Card game', { mode: 'wahl', wf: 3, wg: '0', wr: false }),
  preset('weg', 'Entscheidungsweg zeigen', 'Show the decision path', { mode: 'wahl', wf: 2, wg: '0', wr: true }),
  preset('aufgabe', 'Aufgabe 1 üben', 'Practise task 1', { mode: 'ueben', qn: 1, qa: '' }),
];
