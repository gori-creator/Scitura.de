/**
 * Übungsaufgaben „Osmose“: 11 Arten, die ersten sechs grundlegend, die
 * anderen vertieft (rechnen). Zahlen wechseln mit der Aufgabennummer.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import type { BiText } from '../../../sim-core/bio';
import { naclMolar, osmoticPressure, protoplastVolume } from './model';

export const TASK_COUNT = 11;

export interface QuizTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: BiText;
  options: BiText[] | null;
  answer: number;
  tolerance?: number;
  unit?: string;
  solution: BiText;
}

const L = (de: string, en: string): BiText => ({ de, en });
type Num = (v: number, d?: number) => string;
const de: Num = (v, d = 0) => v.toFixed(d).replace('.', ',').replace('-', '−');
const en: Num = (v, d = 0) => v.toFixed(d).replace('-', '−');
const T = (deText: (n: Num) => string, enText: (n: Num) => string): BiText => ({ de: deText(de), en: enText(en) });

export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(num * 97 + kind);
  rand();
  const pick = <V>(items: readonly V[]): V => items[Math.floor(rand() * items.length) % items.length]!;
  const level = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: BiText, options: BiText[], solution: BiText): QuizTask => {
    // richtige Antwort steht in `options` an erster Stelle und wird gemischt
    const idx = options.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [idx[i], idx[j]] = [idx[j]!, idx[i]!];
    }
    return { n: num, kind, level, question, options: idx.map((i) => options[i]!), answer: idx.indexOf(0), solution };
  };
  const numeric = (question: BiText, answer: number, tolerance: number, unit: string, solution: BiText): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1:
      return choice(
        L('Was wandert bei der Osmose netto durch die teildurchlässige Membran?', 'What has a net movement through the partially permeable membrane in osmosis?'),
        [L('vor allem Wasser', 'mainly water'), L('vor allem die gelösten Teilchen (Zucker, Salz)', 'mainly the dissolved particles (sugar, salt)'), L('beides gleich gut', 'both equally well'), L('gar nichts, die Membran ist dicht', 'nothing, the membrane is sealed')],
        L('Die Membran lässt Wasser durch, die gelösten Teilchen hier nicht. Osmose ist die Diffusion von Wasser durch eine teildurchlässige Membran.', 'The membrane lets water through but not the dissolved particles here. Osmosis is the diffusion of water through a partially permeable membrane.'),
      );
    case 2:
      return choice(
        L('Eine Zwiebelzelle liegt in konzentrierter Zuckerlösung. Was passiert?', 'An onion cell lies in concentrated sugar solution. What happens?'),
        [L('Der Protoplast löst sich von der Zellwand ab (Plasmolyse).', 'The protoplast pulls away from the cell wall (plasmolysis).'), L('Die ganze Zelle samt Zellwand schrumpft auf die Hälfte.', 'The whole cell including its wall shrinks to half.'), L('Die Zelle platzt.', 'The cell bursts.'), L('Es passiert nichts, die Zellwand hält alles Wasser fest.', 'Nothing happens, the wall holds all the water.')],
        L('Wasser verlässt netto den Protoplasten. Die feste Zellwand behält ihre Form, der Protoplast löst sich von ihr ab.', 'Water has a net movement out of the protoplast. The firm wall keeps its shape and the protoplast pulls away from it.'),
      );
    case 3:
      return choice(
        L('Rote Blutkörperchen kommen in destilliertes Wasser. Was passiert?', 'Red blood cells are put into distilled water. What happens?'),
        [L('Sie nehmen Wasser auf und platzen (Hämolyse).', 'They take up water and burst (haemolysis).'), L('Sie bekommen Turgor wie eine Pflanzenzelle und bleiben ganz.', 'They become turgid like a plant cell and stay whole.'), L('Sie schrumpfen zur Stechapfelform.', 'They shrink into a spiky shape.'), L('Sie bleiben unverändert.', 'They stay unchanged.')],
        L('Ohne Zellwand hält nichts dagegen: Netto strömt Wasser ein, bis die Membran reißt.', 'Without a cell wall nothing holds back: water has a net movement in until the membrane breaks.'),
      );
    case 4:
      return choice(
        L('Beide Seiten der Membran haben dieselbe Konzentration. Was tun die Wasserteilchen?', 'Both sides of the membrane have the same concentration. What do the water particles do?'),
        [L('Sie wandern in beide Richtungen, im Mittel gleich viele.', 'They move both ways, equally many on average.'), L('Sie bewegen sich nicht mehr.', 'They stop moving.'), L('Sie wandern nur noch nach links.', 'They only move to the left.'), L('Sie bleiben in den Kanälen stecken.', 'They get stuck in the channels.')],
        L('Die Teilchen bewegen sich weiter. Es gibt nur keine Nettobewegung.', 'The particles keep moving. There is just no net movement.'),
      );
    case 5:
      return choice(
        L('Bei der Plasmolyse entsteht ein Raum zwischen Zellwand und Zellmembran. Womit ist er gefüllt?', 'In plasmolysis a space forms between wall and cell membrane. What fills it?'),
        [L('mit der Außenlösung', 'with the outside solution'), L('mit Luft', 'with air'), L('mit nichts (Vakuum)', 'with nothing (vacuum)'), L('mit reinem Wasser aus der Vakuole', 'with pure water from the vacuole')],
        L('Die Zellwand ist durchlässig für Wasser und gelöste Teilchen: Die Außenlösung füllt den Zwischenraum.', 'The cell wall lets water and dissolved particles through: the outside solution fills the space.'),
      );
    case 6: {
      const low = pick([0.1, 0.2, 0.3]);
      const high = low + pick([0.2, 0.4, 0.6]);
      const rightHigh = rand() < 0.5;
      const l = rightHigh ? low : high;
      const r = rightHigh ? high : low;
      const right = L('netto nach rechts', 'net to the right');
      const left = L('netto nach links', 'net to the left');
      return choice(
        T((x) => `Links ${x(l, 1)} mol/L Zucker, rechts ${x(r, 1)} mol/L, dazwischen eine Membran, die nur Wasser durchlässt. Wohin geht das Wasser netto?`, (x) => `Left ${x(l, 1)} mol/L sugar, right ${x(r, 1)} mol/L, between them a membrane that only lets water through. Which way does water move on balance?`),
        [rightHigh ? right : left, rightHigh ? left : right, L('gar nicht, kein Teilchen bewegt sich', 'no way, no particle moves')],
        L('Netto geht das Wasser zur höheren Konzentration: Auf der verdünnten Seite treffen mehr Wasserteilchen die Poren.', 'On balance water goes to the higher concentration: on the dilute side more water particles hit the pores.'),
      );
    }
    case 7: {
      const c = pick([0.1, 0.2, 0.3, 0.4, 0.5]);
      const ans = osmoticPressure(c, 20, 1);
      return numeric(
        T((x) => `Wie groß ist der osmotische Druck einer Saccharose-Lösung mit ${x(c, 1)} mol/L bei 20 °C? (π = i · c · R · T, i = 1, R = 0,08314 L·bar/(mol·K))`, (x) => `What is the osmotic pressure of a sucrose solution with ${x(c, 1)} mol/L at 20 °C? (π = i · c · R · T, i = 1, R = 0.08314 L·bar/(mol·K))`),
        ans,
        0.05,
        'bar',
        T((x) => `π = 1 · ${x(c, 1)} · 0,08314 · 293,15 bar ≈ ${x(ans, 2)} bar.`, (x) => `π = 1 · ${x(c, 1)} · 0.08314 · 293.15 bar ≈ ${x(ans, 2)} bar.`),
      );
    }
    case 8: {
      const p = pick([0.45, 0.9, 1.8, 3]);
      const ans = naclMolar(p);
      return numeric(
        T((x) => `Eine Kochsalzlösung hat ${x(p, 2)} g NaCl je 100 mL. Wie viel mol/L sind das? (M = 58,44 g/mol, drei Nachkommastellen)`, (x) => `A salt solution has ${x(p, 2)} g of NaCl per 100 mL. How many mol/L is that? (M = 58.44 g/mol, three decimals)`),
        ans,
        0.002,
        'mol/L',
        T((x) => `${x(p, 2)} g je 100 mL = ${x(p * 10, 1)} g/L; ${x(p * 10, 1)} : 58,44 ≈ ${x(ans, 3)} mol/L.`, (x) => `${x(p, 2)} g per 100 mL = ${x(p * 10, 1)} g/L; ${x(p * 10, 1)} : 58.44 ≈ ${x(ans, 3)} mol/L.`),
      );
    }
    case 9: {
      const c = pick([0.05, 0.1, 0.154, 0.2]);
      const ans = osmoticPressure(c, 37, 2);
      return numeric(
        T((x) => `NaCl zerfällt in zwei Ionen (i = 2, ideal). Wie groß ist π bei ${x(c, 3)} mol/L und 37 °C? (R = 0,08314 L·bar/(mol·K))`, (x) => `NaCl splits into two ions (i = 2, ideal). What is π at ${x(c, 3)} mol/L and 37 °C? (R = 0.08314 L·bar/(mol·K))`),
        ans,
        0.1,
        'bar',
        T((x) => `π = 2 · ${x(c, 3)} · 0,08314 · 310,15 bar ≈ ${x(ans, 2)} bar (ideal; wirklich etwas weniger).`, (x) => `π = 2 · ${x(c, 3)} · 0.08314 · 310.15 bar ≈ ${x(ans, 2)} bar (ideal; really a little less).`),
      );
    }
    case 10: {
      const c = pick([0.4, 0.5, 0.6, 0.9]);
      const ans = protoplastVolume(c) * 100;
      return numeric(
        T((x) => `Modell Zwiebelzelle: V/V₀ = b + (1 − b) · c₀/c mit b = 0,1 und c₀ = 0,30 mol/L. Wie viel Prozent des Volumens hat der Protoplast bei ${x(c, 1)} mol/L Saccharose?`, (x) => `Onion cell model: V/V₀ = b + (1 − b) · c₀/c with b = 0.1 and c₀ = 0.30 mol/L. What percentage of its volume does the protoplast have at ${x(c, 1)} mol/L sucrose?`),
        ans,
        1,
        '%',
        T((x) => `0,1 + 0,9 · 0,30 : ${x(c, 1)} = ${x(ans / 100, 3)}, also ${x(ans, 0)} %.`, (x) => `0.1 + 0.9 · 0.30 : ${x(c, 1)} = ${x(ans / 100, 3)}, so ${x(ans, 0)}%.`),
      );
    }
    default: {
      const zero = pick([0.24, 0.26, 0.28]);
      const slope = pick([50, 80, 100]);
      const y1 = slope * (zero - 0.2);
      const y2 = slope * (zero - 0.3);
      return numeric(
        T((x) => `Kartoffelstäbchen: bei 0,2 mol/L ${x(y1, 1)} % Massenänderung, bei 0,3 mol/L ${x(y2, 1)} %. Bei welcher Konzentration ist die Lösung isotonisch? (linear dazwischen)`, (x) => `Potato sticks: ${x(y1, 1)}% mass change at 0.2 mol/L, ${x(y2, 1)}% at 0.3 mol/L. At what concentration is the solution isotonic? (linear in between)`),
        zero,
        0.005,
        'mol/L',
        T((x) => `Nullstelle: 0,2 + 0,1 · ${x(y1, 1)} : (${x(y1, 1)} + ${x(-y2, 1)}) = ${x(zero, 2)} mol/L.`, (x) => `Zero point: 0.2 + 0.1 · ${x(y1, 1)} : (${x(y1, 1)} + ${x(-y2, 1)}) = ${x(zero, 2)} mol/L.`),
      );
    }
  }
}

export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = joinThousands(raw, task.answer).trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit.replace(/\s+/g, ''), '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
