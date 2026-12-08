/**
 * Übungsaufgaben „Kunststoffe“: 12 Arten, die ersten sechs auf grundlegendem,
 * die anderen auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer
 * (reproduzierbar).
 */
import { burn, CLASS, chainAfter, density, ethanolDensity, floats, passesUntil, PLASTIC, PLASTICS, rng, saltDensity, stateAt, type ClassId, type Localized, type PlasticId } from './model';

export const TASK_COUNT = 12;

export interface PlasticTask {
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

const CLASS_NAMES: Record<ClassId, Localized> = {
  amorph: L('Thermoplast (amorph)', 'thermoplastic (amorphous)'),
  teilkrist: L('Thermoplast (teilkristallin)', 'thermoplastic (semi-crystalline)'),
  elastomer: L('Elastomer', 'elastomer'),
  duroplast: L('Duroplast', 'thermoset'),
};

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): PlasticTask {
  const nn = Math.max(1, Math.round(n));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const rand = rng(nn * 37 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): PlasticTask => {
    const s = shuffled(opts, correct, rand);
    return { n: nn, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): PlasticTask => ({ n: nn, kind, level, question, options: null, answer, tolerance, unit, solution });
  const classOpts = [CLASS_NAMES.teilkrist, CLASS_NAMES.elastomer, CLASS_NAMES.duroplast];
  switch (kind) {
    case 1: {
      const c = pick(['teilkrist', 'elastomer', 'duroplast'] as const, rand);
      const txt: Record<'teilkrist' | 'elastomer' | 'duroplast', Localized> = {
        teilkrist: L('Eine Probe wird auf der Heizplatte erst weich und schmilzt dann zu einer klaren Schmelze. Nach dem Abkühlen ist sie wieder fest und lässt sich neu formen.', 'On the hot plate a sample first softens and then melts to a clear melt. After cooling it is solid again and can be reshaped.'),
        elastomer: L('Eine Probe lässt sich bei Raumtemperatur weit dehnen und springt beim Loslassen zurück. Beim Erhitzen schmilzt sie nicht, sondern zersetzt sich.', 'A sample can be stretched a lot at room temperature and springs back when released. On heating it does not melt but decomposes.'),
        duroplast: L('Eine Probe bleibt beim Erhitzen hart und formstabil, bis sie sich schließlich dunkel verfärbt und zersetzt.', 'A sample stays hard and keeps its shape on heating until it finally turns dark and decomposes.'),
      };
      return choice(
        L(`${txt[c].de} Zu welcher Klasse gehört der Kunststoff?`, `${txt[c].en} Which class does the plastic belong to?`),
        classOpts,
        ['teilkrist', 'elastomer', 'duroplast'].indexOf(c),
        L(
          'Thermoplaste bestehen aus unvernetzten Ketten, die beim Erwärmen aneinander vorbeigleiten (schmelzbar). Elastomere sind weitmaschig vernetzt (gummielastisch, nicht schmelzbar), Duroplaste engmaschig (hart, nicht schmelzbar).',
          'Thermoplastics consist of chains that are not cross-linked and slide past each other on heating (meltable). Elastomers are loosely cross-linked (rubber-elastic, not meltable), thermosets densely cross-linked (hard, not meltable).',
        ),
      );
    }
    case 2: {
      const c = pick(['teilkrist', 'elastomer', 'duroplast'] as const, rand);
      const q: Record<'teilkrist' | 'elastomer' | 'duroplast', Localized> = {
        teilkrist: L('Ketten ohne Vernetzung, teils geordnet in Kristallbereichen', 'chains without cross-links, partly ordered in crystalline regions'),
        elastomer: L('Ketten mit wenigen Vernetzungsstellen (weitmaschig)', 'chains with few cross-links (loose network)'),
        duroplast: L('Ketten mit sehr vielen Vernetzungsstellen (engmaschig)', 'chains with very many cross-links (dense network)'),
      };
      return choice(
        L(`Im Teilchenbild eines Kunststoffs sieht man: ${q[c].de}. Welche Klasse ist es?`, `The particle picture of a plastic shows: ${q[c].en}. Which class is it?`),
        classOpts,
        ['teilkrist', 'elastomer', 'duroplast'].indexOf(c),
        L(
          'Vernetzung entscheidet: keine → Thermoplast, wenige Brücken → Elastomer, viele → Duroplast. Je enger das Netz, desto weniger können sich die Ketten bewegen.',
          'Cross-linking decides: none → thermoplastic, a few bridges → elastomer, many → thermoset. The denser the network, the less the chains can move.',
        ),
      );
    }
    case 3: {
      const id = pick(PLASTICS, rand);
      const liq = pick(['wasser', 'salz', 'ethanol'] as const, rand);
      const rho = liq === 'wasser' ? 0.9982 : liq === 'salz' ? saltDensity(26) : ethanolDensity(50);
      const name = { wasser: L('Wasser (0,998 g/cm³)', 'water (0.998 g/cm³)'), salz: L('gesättigter Kochsalzlösung (1,197 g/cm³)', 'saturated salt solution (1.197 g/cm³)'), ethanol: L('einem Ethanol-Wasser-Gemisch (0,914 g/cm³)', 'an ethanol-water mixture (0.914 g/cm³)') }[liq];
      const fl = floats(id, rho);
      return choice(
        T((n) => `Ein Schnipsel ${PLASTIC[id].short} (ρ = ${n(PLASTIC[id].rho, 3)} g/cm³) wird in ${name.de} getaucht. Was geschieht?`, (n) => `A ${PLASTIC[id].short} chip (ρ = ${n(PLASTIC[id].rho, 3)} g/cm³) is put into ${name.en}. What happens?`),
        [L('Er schwimmt oben.', 'It floats.'), L('Er sinkt zu Boden.', 'It sinks to the bottom.'), L('Er löst sich auf.', 'It dissolves.')],
        fl ? 0 : 1,
        L(
          `Ist die Dichte des Kunststoffs kleiner als die der Flüssigkeit, schwimmt er, sonst sinkt er. Hier: ${fl ? 'kleiner, er schwimmt' : 'größer, er sinkt'}. Kunststoffe lösen sich in Wasser nicht.`,
          `If the density of the plastic is lower than that of the liquid it floats, otherwise it sinks. Here: ${fl ? 'lower, it floats' : 'higher, it sinks'}. Plastics do not dissolve in water.`,
        ),
      );
    }
    case 4: {
      const id = pick(['pp', 'pehd', 'ps', 'pet'] as const, rand);
      const res = (rho: number) => floats(id, rho);
      const desc = (fl: boolean, d: string, e: string) => (fl ? L(`schwimmt in ${d}`, `floats in ${e}`) : L(`sinkt in ${d}`, `sinks in ${e}`));
      const a = desc(res(ethanolDensity(50)), 'Ethanol-Wasser (0,914)', 'ethanol-water (0.914)');
      const b = desc(res(0.9982), 'Wasser', 'water');
      const c = desc(res(saltDensity(26)), 'Salzlösung (1,197)', 'salt solution (1.197)');
      const opts = (['pp', 'pehd', 'ps', 'pet'] as const).map((k) => L(PLASTIC[k].short, PLASTIC[k].short));
      return choice(
        L(`Ein unbekannter Schnipsel ${a.de}, ${b.de} und ${c.de}. Welcher Kunststoff ist es?`, `An unknown chip ${a.en}, ${b.en} and ${c.en}. Which plastic is it?`),
        opts,
        ['pp', 'pehd', 'ps', 'pet'].indexOf(id),
        T(
          (n) => `Dichten: PP ${n(0.905, 3)}, PE-HD ${n(0.955, 3)}, PS ${n(1.05, 2)}, PET ${n(1.38, 2)} g/cm³. Nur ${PLASTIC[id].short} passt zu allen drei Beobachtungen.`,
          (n) => `Densities: PP ${n(0.905, 3)}, HDPE ${n(0.955, 3)}, PS ${n(1.05, 2)}, PET ${n(1.38, 2)} g/cm³. Only ${PLASTIC[id].short} fits all three observations.`,
        ),
      );
    }
    case 5: {
      const k = pick(['pet', 'duro', 'verbund'] as const, rand);
      const q = { pet: L('saubere, sortenreine PET-Flaschen', 'clean PET bottles of a single type'), duro: L('Bruchstücke von Steckdosen aus Duroplast', 'broken sockets made of thermoset'), verbund: L('verschmutzte Verbundverpackungen aus mehreren Kunststoffschichten', 'dirty composite packaging made of several plastic layers') }[k];
      return choice(
        L(`Welcher Verwertungsweg passt am besten für ${q.de}?`, `Which recovery route fits best for ${q.en}?`),
        [L('werkstofflich (einschmelzen, neu formen)', 'mechanical (melt and reshape)'), L('rohstofflich oder energetisch', 'feedstock or energy recovery'), L('Deponie', 'landfill')],
        k === 'pet' ? 0 : 1,
        L(
          'Sortenreine Thermoplaste lassen sich einschmelzen und neu verarbeiten. Duroplaste schmelzen nicht, Verbunde lassen sich kaum trennen: Hier bleibt die rohstoffliche (Pyrolyse) oder energetische Verwertung. Kunststoffe auf Deponien sind in Deutschland verboten.',
          'Thermoplastics of a single type can be melted and processed again. Thermosets do not melt and composites can hardly be separated: feedstock recycling (pyrolysis) or energy recovery remain. Landfilling plastics is banned in Germany.',
        ),
      );
    }
    case 6:
      return choice(
        L('Warum lassen sich Duroplaste nicht einschmelzen und neu formen?', 'Why can thermosets not be melted and reshaped?'),
        [
          L('Die Ketten sind eng vernetzt und können nicht aneinander vorbeigleiten; vorher zersetzt sich der Stoff.', 'The chains are densely cross-linked and cannot slide past each other; the material decomposes first.'),
          L('Ihre Ketten sind zu kurz.', 'Their chains are too short.'),
          L('Sie enthalten keinen Kohlenstoff.', 'They contain no carbon.'),
          L('Ihre Schmelztemperatur liegt unter 0 °C.', 'Their melting point is below 0 °C.'),
        ],
        0,
        L(
          'Zum Schmelzen müssen sich ganze Ketten gegeneinander verschieben. Im engmaschigen Netz sind alle Ketten durch Atombindungen verbunden; um sie zu lösen, müssten Bindungen brechen, und das ist Zersetzung.',
          'For melting, whole chains have to move against each other. In a dense network all chains are joined by covalent bonds; to free them, bonds would have to break, and that is decomposition.',
        ),
      );
    case 7: {
      const id = pick(['pehd', 'pp', 'ps', 'pet'] as const, rand);
      const m = pick([0.5, 1, 2, 5], rand);
      const b = burn(id, m);
      return numeric(
        T((n) => `Wie viel Kohlenstoffdioxid entsteht bei der vollständigen Verbrennung von ${n(m, 1)} kg ${PLASTIC[id].short} (Wiederholungseinheit ${PLASTIC[id].unit.replace(/(\d)/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!)})?`, (n) => `How much carbon dioxide forms when ${n(m, 1)} kg of ${PLASTIC[id].short} (repeat unit ${PLASTIC[id].unit.replace(/(\d)/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!)}) burns completely?`),
        b.co2,
        Math.max(0.02, b.co2 * 0.02),
        'kg',
        T(
          (n) => `n(Einheit) = ${n(m * 1000, 0)} g / ${n((m * 1000) / b.n, 2)} g/mol = ${n(b.n, 1)} mol; je Einheit ${PLASTIC[id].unit.match(/C(\d*)/)![1] || '1'} CO₂ → m(CO₂) = ${n(b.co2, 2)} kg. Aus Kunststoff wird mehr CO₂-Masse, als Kunststoff verbrannt wurde: Der Sauerstoff kommt aus der Luft.`,
          (n) => `n(unit) = ${n(m * 1000, 0)} g / ${n((m * 1000) / b.n, 2)} g/mol = ${n(b.n, 1)} mol; ${PLASTIC[id].unit.match(/C(\d*)/)![1] || '1'} CO₂ per unit → m(CO₂) = ${n(b.co2, 2)} kg. The CO₂ has more mass than the plastic burnt: the oxygen comes from the air.`,
        ),
      );
    }
    case 8: {
      const m = pick([0.5, 1, 2, 4], rand);
      const b = burn('pvc', m);
      return numeric(
        T((n) => `Wie viel Chlorwasserstoff entsteht bei der Verbrennung von ${n(m, 1)} kg PVC (Wiederholungseinheit C₂H₃Cl, 62,50 g/mol)?`, (n) => `How much hydrogen chloride forms when ${n(m, 1)} kg of PVC (repeat unit C₂H₃Cl, 62.50 g/mol) burns?`),
        b.hcl,
        Math.max(0.01, b.hcl * 0.02),
        'kg',
        T(
          (n) => `n = ${n(m * 1000, 0)} g / 62,50 g/mol = ${n(b.n, 1)} mol; je Einheit 1 HCl (36,46 g/mol) → m(HCl) = ${n(b.hcl, 3)} kg. Deshalb braucht eine Müllverbrennung eine Rauchgaswäsche.`,
          (n) => `n = ${n(m * 1000, 0)} g / 62.50 g/mol = ${n(b.n, 1)} mol; 1 HCl (36.46 g/mol) per unit → m(HCl) = ${n(b.hcl, 3)} kg. This is why waste incinerators need flue gas cleaning.`,
        ),
      );
    }
    case 9: {
      const id = pick(['pp', 'pehd', 'ps', 'pet', 'pvc'] as const, rand);
      const V = pick([0.4, 0.5, 0.8, 1.2], rand);
      const m = Math.round(PLASTIC[id].rho * V * 1000) / 1000;
      const rho = density(m, V);
      return numeric(
        T((n) => `Ein Kunststoffschnipsel hat die Masse ${n(m, 3)} g und verdrängt ${n(V, 2)} mL Wasser. Berechne seine Dichte.`, (n) => `A plastic chip has a mass of ${n(m, 3)} g and displaces ${n(V, 2)} mL of water. Calculate its density.`),
        rho,
        0.01,
        'g/cm³',
        T(
          (n) => `ρ = m / V = ${n(m, 3)} g / ${n(V, 2)} cm³ = ${n(rho, 3)} g/cm³. Das passt zu ${PLASTIC[id].short}; der Schnipsel ${rho < 0.9982 ? 'schwimmt' : 'sinkt'} in Wasser.`,
          (n) => `ρ = m / V = ${n(m, 3)} g / ${n(V, 2)} cm³ = ${n(rho, 3)} g/cm³. This fits ${PLASTIC[id].short}; the chip ${rho < 0.9982 ? 'floats' : 'sinks'} in water.`,
        ),
      );
    }
    case 10: {
      const w = pick([6, 10, 14, 20, 26], rand);
      const rho = saltDensity(w);
      const up = PLASTICS.filter((id) => floats(id, rho));
      const opts = [L('PP, PE-LD, PE-HD', 'PP, LDPE, HDPE'), L('PP, PE-LD, PE-HD, PS', 'PP, LDPE, HDPE, PS'), L('alle sechs', 'all six'), L('keiner', 'none')];
      const correct = up.length === 3 ? 0 : up.length === 4 ? 1 : up.length === 6 ? 2 : 3;
      return choice(
        T((n) => `Eine Kochsalzlösung mit ${n(w)} % NaCl hat ρ = ${n(rho, 3)} g/cm³. Welche der Kunststoffe PP, PE-LD, PE-HD, PS, PET und PVC schwimmen darin?`, (n) => `A salt solution with ${n(w)} % NaCl has ρ = ${n(rho, 3)} g/cm³. Which of the plastics PP, LDPE, HDPE, PS, PET and PVC float in it?`),
        opts,
        correct,
        T(
          (n) => `Es schwimmt, was leichter ist als ${n(rho, 3)} g/cm³. PS (1,05) schwimmt erst ab etwa 8 % NaCl; PET (1,38) und PVC (1,39) sinken auch in gesättigter Lösung (1,197).`,
          (n) => `Everything lighter than ${n(rho, 3)} g/cm³ floats. PS (1.05) only floats from about 8 % NaCl; PET (1.38) and PVC (1.39) sink even in saturated solution (1.197).`,
        ),
      );
    }
    case 11: {
      const share = pick([0.7, 0.6, 0.5, 0.4], rand);
      const k = passesUntil(share);
      return numeric(
        T((n) => `Beim Einschmelzen werden die Ketten je Durchgang um 15 % kürzer. Nach wie vielen Durchgängen ist die Kettenlänge erstmals kleiner als ${n(share * 100)} % der Neuware?`, (n) => `Each melting pass shortens the chains by 15 %. After how many passes is the chain length first below ${n(share * 100)} % of the virgin material?`),
        k,
        0,
        '',
        T((n) => `0,85ⁿ < ${n(share, 2)} ⇒ n > lg ${n(share, 2)} / lg 0,85 = ${n(Math.log(share) / Math.log(0.85), 2)}; also n = ${k} (0,85^${k} = ${n(chainAfter(k), 3)}).`, (n) => `0.85ⁿ < ${n(share, 2)} ⇒ n > lg ${n(share, 2)} / lg 0.85 = ${n(Math.log(share) / Math.log(0.85), 2)}; so n = ${k} (0.85^${k} = ${n(chainAfter(k), 3)}).`),
      );
    }
    default: {
      const c = pick(['amorph', 'teilkrist', 'elastomer'] as const, rand);
      const Tq = pick(c === 'amorph' ? [20, 120, 200] : c === 'teilkrist' ? [20, 160] : [-90, 20], rand);
      const st = stateAt(c, Tq);
      const states = ['glas', 'zaeh', 'gummi', 'schmelze'] as const;
      const names = [L('glasartig hart', 'glassy, hard'), L('zäh-hart (teilkristallin)', 'tough (semi-crystalline)'), L('gummielastisch', 'rubber-elastic'), L('Schmelze', 'melt')];
      return choice(
        T(
          (n) => `${CLASS_NAMES[c].de} (${CLASS[c].example.de}) mit T_g = ${n(CLASS[c].tg)} °C${CLASS[c].tm !== null ? ` und ${c === 'teilkrist' ? 'T_m' : 'Fließbeginn'} = ${n(CLASS[c].tm!)} °C` : ''}: In welchem Zustand ist der Stoff bei ${n(Tq)} °C?`,
          (n) => `${CLASS_NAMES[c].en} (${CLASS[c].example.en}) with T_g = ${n(CLASS[c].tg)} °C${CLASS[c].tm !== null ? ` and ${c === 'teilkrist' ? 'T_m' : 'onset of flow'} = ${n(CLASS[c].tm!)} °C` : ''}: what state is it in at ${n(Tq)} °C?`,
        ),
        names,
        states.indexOf(st as (typeof states)[number]),
        L(
          `Unter T_g ist der Stoff glasartig; darüber werden amorphe Bereiche beweglich (der Modul fällt bei gummielastischen Stoffen auf etwa 10⁶ Pa). Teilkristalline Thermoplaste bleiben bis T_m zäh-hart, unvernetzte Thermoplaste fließen oberhalb von T_m bzw. dem Fließbeginn.`,
          `Below T_g the material is glassy; above it amorphous regions become mobile (for rubber-elastic materials the modulus drops to about 10⁶ Pa). Semi-crystalline thermoplastics stay tough up to T_m; thermoplastics that are not cross-linked flow above T_m or the onset of flow.`,
        ),
      );
    }
  }
}

/** Antwort prüfen: Nummer der Auswahl oder Zahl mit Toleranz */
export function checkTask(task: PlasticTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit.replace(/\s+/g, ''), '');
  s = s.replace(/(kg|g\/cm³|g\/ml|%)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
