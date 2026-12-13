/**
 * Übungsaufgaben „Nanomaterialien“: 12 Arten, die ersten sechs auf
 * grundlegendem, die anderen auf erhöhtem Niveau. Zahlen wechseln mit der
 * Aufgabennummer (reproduzierbar). Rechenwerte wie im Modell.
 */
import { cassie, fullereneBonds, fullereneHexagons, layersMillion, rng, surfaceFraction, WAX_ANGLE, type Localized } from './model';

export const TASK_COUNT = 12;

export interface QuizTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Localized;
  options: Localized[] | null;
  answer: number;
  tolerance?: number;
  unit?: string;
  solution: Localized;
}

const L = (de: string, en: string): Localized => ({ de, en });

function shuffled<T>(items: readonly T[], correct: number, rand: () => number): { items: T[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(correct) };
}

const pick = <T,>(items: readonly T[], rand: () => number): T => items[Math.floor(rand() * items.length) % items.length]!;

const de = (v: number, d = 0) => v.toFixed(d).replace('.', ',').replace('-', '−');
const en = (v: number, d = 0) => v.toFixed(d).replace('-', '−');
/** Text mit Zahlen in beiden Sprachen */
const T = (deText: (n: (v: number, d?: number) => string) => string, enText: (n: (v: number, d?: number) => string) => string): Localized => ({ de: deText(de), en: enText(en) });

/** Kanten für Aufgabe 7 und 8: Text und Teiler gegenüber 1 cm */
const EDGES: { de: string; en: string; div: number }[] = [
  { de: '1 mm', en: '1 mm', div: 10 },
  { de: '100 µm', en: '100 µm', div: 100 },
  { de: '10 µm', en: '10 µm', div: 1000 },
  { de: '1 µm', en: '1 µm', div: 1e4 },
  { de: '100 nm', en: '100 nm', div: 1e5 },
  { de: '10 nm', en: '10 nm', div: 1e6 },
];

/** Gesamtoberfläche (m²) nach dem Zerlegen von 1 cm³ in Würfel mit 1/div cm Kante */
export const splitArea = (div: number): number => 6e-4 * div;

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = rng(num * 71 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): QuizTask => {
    const s = shuffled(opts, correct, rand);
    return { n: num, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1:
      return choice(
        L('Wie groß ist ein Nanometer?', 'How big is one nanometre?'),
        [L('ein Milliardstel Meter (0,000 000 001 m)', 'one billionth of a metre (0.000 000 001 m)'), L('ein Millionstel Meter', 'one millionth of a metre'), L('ein Tausendstel Meter', 'one thousandth of a metre'), L('so groß wie ein Bakterium', 'as big as a bacterium')],
        0,
        L('Nano heißt ein Milliardstel: 1 nm = 10⁻⁹ m. Ein Bakterium ist etwa 2000 nm groß, ein Goldatom etwa 0,3 nm. Nanoteilchen sind 1 bis 100 nm groß.', 'Nano means one billionth: 1 nm = 10⁻⁹ m. A bacterium is about 2000 nm, a gold atom about 0.3 nm. Nanoparticles are 1 to 100 nm.'),
      );
    case 2:
      return choice(
        L('Ein Würfel wird in viele kleine Würfel zerschnitten. Was passiert mit der Oberfläche aller Würfel zusammen?', 'A cube is cut into many small cubes. What happens to the total surface of all cubes?'),
        [L('Sie wird größer, weil neue Schnittflächen entstehen.', 'It gets bigger because new cut faces appear.'), L('Sie bleibt gleich, weil es gleich viel Stoff ist.', 'It stays the same because it is the same amount of material.'), L('Sie wird kleiner, weil die Würfel kleiner sind.', 'It gets smaller because the cubes are smaller.'), L('Das hängt vom Stoff ab.', 'It depends on the material.')],
        0,
        L('Jeder Schnitt erzeugt zwei neue Flächen. Bei Kante 1/10 ist die Oberfläche 10-mal so groß, das Volumen bleibt.', 'Each cut creates two new faces. With 1/10 of the edge, the surface is 10 times as large; the volume stays the same.'),
      );
    case 3:
      return choice(
        L('Warum perlt Wasser vom Lotusblatt ab?', 'Why does water bead off a lotus leaf?'),
        [L('Winzige Noppen mit Wachs: Der Tropfen liegt nur auf den Spitzen, darunter ist Luft.', 'Tiny bumps with wax: the drop rests only on the tips, with air underneath.'), L('Das Blatt ist besonders glatt.', 'The leaf is especially smooth.'), L('Das Blatt ist mit Öl bedeckt.', 'The leaf is covered in oil.'), L('Das Blatt ist elektrisch geladen.', 'The leaf is electrically charged.')],
        0,
        L('Lotus-Effekt: Noppen und Wachskristalle verringern die Auflagefläche auf wenige Prozent. Der Tropfen wird fast zur Kugel und rollt schon bei kleiner Neigung ab – dabei nimmt er Schmutz mit.', 'Lotus effect: bumps and wax crystals reduce the contact area to a few per cent. The drop becomes almost a ball and rolls off at a small tilt, taking dirt with it.'),
      );
    case 4:
      return choice(
        L('Welche Form des Kohlenstoffs leitet keinen elektrischen Strom?', 'Which form of carbon does not conduct electricity?'),
        [L('Diamant', 'diamond'), L('Graphit', 'graphite'), L('Graphen', 'graphene'), L('Nanoröhre', 'nanotube')],
        0,
        L('Im Diamant ist jedes Atom an vier Nachbarn gebunden; alle Außenelektronen sitzen fest. In Graphit, Graphen und Nanoröhren hat jedes Atom drei Bindungen, ein Elektron ist beweglich.', 'In diamond each atom is bonded to four neighbours; all outer electrons are held. In graphite, graphene and nanotubes each atom has three bonds and one electron can move.'),
      );
    case 5:
      return choice(
        L('Welche Farbe hat eine Lösung mit Goldteilchen von 20 nm Durchmesser?', 'What colour is a solution of gold particles 20 nm across?'),
        [L('rubinrot', 'ruby red'), L('golden', 'golden'), L('farblos', 'colourless'), L('grün', 'green')],
        0,
        L('Gold-Nanoteilchen schlucken grünes Licht (um 520 nm), durchgelassen wird Rot. Erst Gold am Stück glänzt golden.', 'Gold nanoparticles absorb green light (around 520 nm) and let red through. Only bulk gold shines golden.'),
      );
    case 6:
      return choice(
        L('Wann ist ein Nanoprodukt am ehesten riskant?', 'When is a nanoproduct most likely to be risky?'),
        [L('wenn freie Nanoteilchen als Staub oder Spray eingeatmet werden können', 'when free nanoparticles can be inhaled as dust or spray'), L('wenn Nanoröhren fest im Kunststoff eines Schlägers stecken', 'when nanotubes are firmly bound in the plastic of a racket'), L('immer, sobald „Nano“ draufsteht', 'always, as soon as it says “nano”'), L('nie, weil Nanoteilchen zu klein sind, um zu wirken', 'never, because nanoparticles are too small to have an effect')],
        0,
        L('Das Risiko hängt vom Stoff, von der Freisetzung und vom Aufnahmeweg ab. Fest gebundene Teilchen kommen kaum heraus; freie Teilchen in der Atemluft können tief in die Lunge gelangen.', 'The risk depends on the substance, its release and the route of uptake. Firmly bound particles hardly get out; free particles in the air can reach deep into the lungs.'),
      );
    case 7: {
      const e = pick(EDGES, rand);
      const a = splitArea(e.div);
      return numeric(
        L(`Ein Würfel mit 1 cm Kante (6 cm² Oberfläche) wird in Würfel mit ${e.de} Kante zerlegt. Wie groß ist die Gesamtoberfläche in m²?`, `A cube with 1 cm edges (6 cm² surface) is cut into cubes with ${e.en} edges. What is the total surface in m²?`),
        a,
        Math.max(a * 0.03, 1e-4),
        'm²',
        T(
          (f) => `Die Kante wird ${f(e.div)}-mal kleiner, also wird die Oberfläche ${f(e.div)}-mal größer: 6 cm² · ${f(e.div)} = ${f(6 * e.div)} cm² = ${f(a, a < 1 ? 4 : 1)} m².`,
          (f) => `The edge becomes ${f(e.div)} times smaller, so the surface becomes ${f(e.div)} times larger: 6 cm² · ${f(e.div)} = ${f(6 * e.div)} cm² = ${f(a, a < 1 ? 4 : 1)} m².`,
        ),
      );
    }
    case 8: {
      const e = pick(EDGES, rand);
      const exp = 3 * Math.round(Math.log10(e.div));
      return numeric(
        L(`Wie viele Würfel mit ${e.de} Kante passen in einen Würfel mit 1 cm Kante? Gib die Hochzahl der Zehnerpotenz an (z. B. 6 für 10⁶).`, `How many cubes with ${e.en} edges fit into a cube with 1 cm edges? Give the exponent of the power of ten (e.g. 6 for 10⁶).`),
        exp,
        0,
        '',
        T(
          (f) => `Je Kante ${f(e.div)} Würfel, also (10^${f(exp / 3)})³ = 10^${f(exp)} Würfel. Antwort: ${f(exp)}.`,
          (f) => `${f(e.div)} cubes per edge, so (10^${f(exp / 3)})³ = 10^${f(exp)} cubes. Answer: ${f(exp)}.`,
        ),
      );
    }
    case 9: {
      const n = pick([4, 5, 6, 7, 8, 10, 12], rand);
      const p = surfaceFraction(n) * 100;
      return numeric(
        L(`Ein Würfel besteht aus ${n} × ${n} × ${n} Atomen. Wie viel Prozent der Atome liegen an der Oberfläche?`, `A cube consists of ${n} × ${n} × ${n} atoms. What percentage of the atoms are at the surface?`),
        p,
        1,
        '%',
        T(
          (f) => `Innen liegen (${n} − 2)³ = ${f((n - 2) ** 3)} von ${f(n ** 3)} Atomen. Außen: 1 − ${f((n - 2) ** 3)}/${f(n ** 3)} = ${f(p, 1)} %.`,
          (f) => `Inside are (${n} − 2)³ = ${f((n - 2) ** 3)} of ${f(n ** 3)} atoms. Surface: 1 − ${f((n - 2) ** 3)}/${f(n ** 3)} = ${f(p, 1)} %.`,
        ),
      );
    }
    case 10: {
      const fr = pick([0.05, 0.1, 0.15, 0.2, 0.3], rand);
      const ang = cassie(WAX_ANGLE, fr);
      const c = Math.cos((WAX_ANGLE * Math.PI) / 180);
      return numeric(
        L(
          `Auf einer Noppen-Fläche liegt ein Tropfen nur auf dem Anteil f = ${de(fr, 2)} auf; glattes Wachs hat den Kontaktwinkel 105°. Wie groß ist der Kontaktwinkel nach Cassie-Baxter, cos θ* = f · (cos θ + 1) − 1? (Grad)`,
          `On a bumpy surface a drop rests only on the fraction f = ${en(fr, 2)}; smooth wax has a contact angle of 105°. What is the contact angle by Cassie-Baxter, cos θ* = f · (cos θ + 1) − 1? (degrees)`,
        ),
        ang,
        1.5,
        '°',
        T(
          (f) => `cos 105° = ${f(c, 4)}. cos θ* = ${f(fr, 2)} · ${f(c + 1, 4)} − 1 = ${f(fr * (c + 1) - 1, 4)}, θ* = ${f(ang, 1)}°.`,
          (f) => `cos 105° = ${f(c, 4)}. cos θ* = ${f(fr, 2)} · ${f(c + 1, 4)} − 1 = ${f(fr * (c + 1) - 1, 4)}, θ* = ${f(ang, 1)}°.`,
        ),
      );
    }
    case 11: {
      const d = pick([0.1, 0.2, 0.5, 1], rand);
      const m = layersMillion(d);
      return numeric(
        L(`Ein Graphitblättchen ist ${de(d, 1)} mm dick, der Schichtabstand beträgt 0,335 nm. Wie viele Graphenschichten (in Millionen) enthält es?`, `A graphite flake is ${en(d, 1)} mm thick, the layer spacing is 0.335 nm. How many graphene layers (in millions) does it contain?`),
        m,
        Math.max(0.02, m * 0.03),
        '',
        T(
          (f) => `${f(d, 1)} mm = ${f(d * 1e6, 0)} nm. ${f(d * 1e6, 0)} nm / 0,335 nm = ${f(m * 1e6, 0)} Schichten ≈ ${f(m, 2)} Millionen.`,
          (f) => `${f(d, 1)} mm = ${f(d * 1e6, 0)} nm. ${f(d * 1e6, 0)} nm / 0.335 nm = ${f(m * 1e6, 0)} layers ≈ ${f(m, 2)} million.`,
        ),
      );
    }
    default: {
      const n = pick([60, 70, 80, 84], rand);
      const askBonds = rand() < 0.5;
      const ans = askBonds ? fullereneBonds(n) : fullereneHexagons(n);
      return numeric(
        askBonds
          ? L(`Im Fulleren C${n} ist jedes Atom an drei Nachbarn gebunden. Wie viele Bindungen hat das Molekül?`, `In the fullerene C${n} each atom is bonded to three neighbours. How many bonds does the molecule have?`)
          : L(`Ein Fulleren hat immer 12 Fünfecke. Wie viele Sechsecke hat C${n}? (Tipp: Sechsecke = n/2 − 10)`, `A fullerene always has 12 pentagons. How many hexagons does C${n} have? (Hint: hexagons = n/2 − 10)`),
        ans,
        0,
        '',
        askBonds
          ? T(
              (f) => `${f(n)} Atome · 3 Bindungen / 2 (jede Bindung verbindet zwei Atome) = ${f(ans)}.`,
              (f) => `${f(n)} atoms · 3 bonds / 2 (each bond joins two atoms) = ${f(ans)}.`,
            )
          : T(
              (f) => `${f(n)}/2 − 10 = ${f(ans)} Sechsecke. Probe mit Euler: ${f(n)} − ${f(fullereneBonds(n))} + ${f(12 + ans)} = 2.`,
              (f) => `${f(n)}/2 − 10 = ${f(ans)} hexagons. Euler check: ${f(n)} − ${f(fullereneBonds(n))} + ${f(12 + ans)} = 2.`,
            ),
      );
    }
  }
}

/** Antwort prüfen: Auswahl als Nummer, Zahl mit Toleranz */
export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit, '');
  s = s.replace(/(m²|m2|%|°|Millionen|million)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
