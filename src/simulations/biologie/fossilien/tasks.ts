/** Übungsaufgaben „Fossilien“: sieben Arten je Niveau. Zahlenlösungen bleiben unter 1000. */
import { groupThousands } from '../../../sim-core';
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import type { Pic } from './art';
import { depositYears, expectedFinds, SPAN, type Find } from './model';
import { FIND } from './names';

export type TaskKind = 'reihenfolge' | 'typ' | 'bedingung' | 'lage' | 'leitfossil' | 'rudiment' | 'merkmal' | 'zeit' | 'rate' | 'funde' | 'fenster' | 'falte' | 'mosaik' | 'lebend';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['typ', 'reihenfolge', 'bedingung', 'lage', 'leitfossil', 'rudiment', 'merkmal'],
  erhoeht: ['zeit', 'fenster', 'funde', 'falte', 'rate', 'mosaik', 'lebend'],
};
export type TaskFigure = { pic: Pic };
const big = (n: number): string => groupThousands(String(Math.round(n)));
interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pic?: Pic;
}
const TYPES = {
  ab: L('ein Abdruck', 'an imprint'),
  kern: L('ein Steinkern', 'an internal mould'),
  ein: L('ein Einschluss', 'an inclusion'),
  spur: L('eine Spur', 'a trace'),
};
const typeTask = (what: BiText, right: BiText, why: BiText, pic: Pic): Pair => ({
  q: what,
  right,
  wrong: Object.values(TYPES).filter((t) => t !== right),
  why,
  pic,
});
const TYPE: readonly Pair[] = [
  typeTask(L('Eine Mücke steckt vollständig in Bernstein. Was für ein Fossil ist das?', 'A gnat is completely enclosed in amber. What kind of fossil is it?'), TYPES.ein, L('Harz hat das Tier umschlossen und ist zu Bernstein geworden.', 'Resin surrounded the animal and turned into amber.'), 'bernstein-insekt'),
  typeTask(L('Im Gestein sieht man die Form eines Farnblattes. Vom Blatt selbst ist fast nichts mehr da. Was für ein Fossil ist das?', 'The shape of a fern frond is visible in rock. Almost nothing of the leaf itself is left. What kind of fossil is it?'), TYPES.ab, L('Das Blatt hat seine Form im weichen Schlamm hinterlassen.', 'The leaf left its shape in soft mud.'), 'farnabdruck'),
  typeTask(L('Ein Saurier ist über feuchten Schlamm gelaufen. Sein Fußtritt ist im Gestein erhalten. Was ist das?', 'A dinosaur walked across wet mud. Its footprint is preserved in rock. What is it?'), TYPES.spur, L('Spuren zeigen, was ein Tier getan hat, nicht seinen Körper.', 'Traces show what an animal did, not its body.'), 'saurierspur'),
  typeTask(L('Die Schale eines Ammoniten füllte sich mit Schlamm. Die Füllung wurde zu Stein, die Schale löste sich auf. Was bleibt?', 'The shell of an ammonite filled with mud. The filling turned to stone and the shell dissolved. What remains?'), TYPES.kern, L('Der Steinkern ist die versteinerte Füllung eines Hohlraums.', 'The internal mould is the petrified filling of a cavity.'), 'ammonit'),
];
const ORDER = [L('Das Tier stirbt.', 'The animal dies.'), L('Sand oder Schlamm bedecken es rasch.', 'Sand or mud cover it quickly.'), L('Minerale lagern sich in Knochen oder Schale ein.', 'Minerals settle in bones or shell.'), L('Bewegungen der Erdkruste heben das Gestein an.', 'Movements of the crust lift the rock.'), L('Wind und Wasser tragen Gestein ab, das Fossil kommt frei.', 'Wind and water wear away rock and the fossil is exposed.')] as const;
const NEED: readonly Pair[] = [
  { q: L('Wo hat ein totes Tier die besten Chancen, ein Fossil zu werden?', 'Where does a dead animal have the best chance of becoming a fossil?'), right: L('am schlammigen Grund eines ruhigen Meeres', 'on the muddy floor of a calm sea'), wrong: [L('offen in der Steppe', 'in the open on a steppe'), L('auf einem Berggipfel', 'on a mountain top'), L('auf dem Waldboden mit vielen Zersetzern', 'on a forest floor with many decomposers')], why: L('Rasche Bedeckung mit feinem Schlamm schützt vor Aasfressern und Zersetzung.', 'Quick burial in fine mud protects against scavengers and decay.'), pic: 'fischfossil' },
  { q: L('Wird jedes tote Lebewesen irgendwann ein Fossil?', 'Does every dead organism become a fossil some day?'), right: L('Nein, nur sehr wenige werden rasch bedeckt, erhalten und gefunden.', 'No, only very few are quickly buried, preserved and found.'), wrong: [L('Ja, es dauert nur lange genug.', 'Yes, it just takes long enough.'), L('Ja, wenn es Knochen hat.', 'Yes, if it has bones.'), L('Nein, Fossilien entstehen nur aus Pflanzen.', 'No, fossils form only from plants.')], why: L('Die meisten toten Körper werden gefressen oder zersetzt.', 'Most dead bodies are eaten or decomposed.') },
];
const LAYER: readonly Pair[] = [
  { q: L('Gesteinsschichten liegen ungestört übereinander. Welche ist die älteste?', 'Rock layers lie undisturbed on top of each other. Which is the oldest?'), right: L('die unterste', 'the lowest'), wrong: [L('die oberste', 'the highest'), L('die dickste', 'the thickest'), L('die dunkelste', 'the darkest')], why: L('Neue Ablagerungen legen sich oben auf die älteren.', 'New deposits settle on top of older ones.'), pic: 'gesteinsschichten' },
  { q: L('An zwei Orten liegt in einer Schicht dieselbe Leitfossilart, das Gestein sieht aber verschieden aus. Was folgt daraus?', 'At two sites a layer contains the same index fossil species but the rock looks different. What follows?'), right: L('Die beiden Schichten sind etwa gleich alt.', 'The two layers are about equally old.'), wrong: [L('Die Schichten sind sehr verschieden alt.', 'The layers differ greatly in age.'), L('Eines der Fossilien ist falsch.', 'One of the fossils is wrong.'), L('Über das Alter sagt das nichts.', 'It says nothing about age.')], why: L('Gestein hängt vom Ort ab. Die Leitfossilart gab es nur in einem bestimmten Zeitraum.', 'Rock type depends on the place. The index species existed only during a certain period.') },
];
const INDEXQ: readonly Pair[] = [
  { q: L('Was macht ein gutes Leitfossil aus?', 'What makes a good index fossil?'), right: L('kurz gelebt (geologisch), weit verbreitet und häufig', 'short-lived (geologically), widespread and common'), wrong: [L('lange gelebt und nur an einem Ort', 'long-lived and only at one place'), L('sehr selten und groß', 'very rare and large'), L('lebt bis heute', 'still alive today')], why: L('Je kürzer die Lebensspanne, desto genauer ist die Zeitangabe.', 'The shorter the life span, the more precise the dating.'), pic: 'ammonit' },
  { q: L('Warum taugt der Quastenflosser schlecht als Leitfossil?', 'Why is the coelacanth a poor index fossil?'), right: L('Quastenflosser gibt es über einen sehr langen Zeitraum, bis heute.', 'Coelacanths have existed over a very long period, up to today.'), wrong: [L('Er lebte im Wasser.', 'It lived in water.'), L('Er hat Schuppen.', 'It has scales.'), L('Er ist zu groß.', 'It is too large.')], why: L('Ein Fund grenzt das Alter einer Schicht dann kaum ein.', 'Such a find hardly limits the age of a layer.'), pic: 'quastenflosser' },
];
const RUDI: readonly Pair[] = [
  { q: L('Was ist ein Rudiment?', 'What is a vestigial structure?'), right: L('ein zurückgebildeter Rest eines Organs, das bei Vorfahren voll ausgebildet war', 'a reduced remnant of an organ that was fully developed in ancestors'), wrong: [L('ein Organ, das gerade erst entsteht', 'an organ just now forming'), L('ein Organ, das nur beim Menschen vorkommt', 'an organ found only in humans'), L('ein versteinertes Organ', 'a petrified organ')], why: L('Rudimente können noch eine Aufgabe haben, aber nicht mehr die ursprüngliche.', 'Vestigial structures may still have a job, but no longer the original one.') },
  { q: L('Wale haben kleine Beckenknochen. Was ist richtig?', 'Whales have small pelvic bones. What is correct?'), right: L('Sie sind ein Rest und noch Ansatz für Muskeln.', 'They are a remnant and still an attachment for muscles.'), wrong: [L('Sie sind völlig nutzlos.', 'They are completely useless.'), L('Sie tragen das Gewicht beim Laufen.', 'They carry the weight when walking.'), L('Sie werden gerade zu neuen Beinen.', 'They are turning into new legs.')], why: L('Vorfahren der Wale liefen auf vier Beinen an Land.', 'Ancestors of whales walked on four legs on land.') },
];
const TRAIT: readonly Pair[] = [
  { q: L('Welches Merkmal von Tiktaalik gleicht dem der Landwirbeltiere?', 'Which feature of Tiktaalik resembles land vertebrates?'), right: L('ein beweglicher Hals', 'a movable neck'), wrong: [L('Schuppen', 'scales'), L('Kiemen', 'gills'), L('Flossenstrahlen', 'fin rays')], why: L('Fische haben keinen solchen Hals. Schuppen, Kiemen und Flossenstrahlen sind Fischmerkmale.', 'Fish have no such neck. Scales, gills and fin rays are fish features.') },
  { q: L('Welches Merkmal von Archaeopteryx haben heutige Vögel nicht?', 'Which feature of Archaeopteryx do modern birds not have?'), right: L('Zähne im Kiefer', 'teeth in the jaws'), wrong: [L('Federn', 'feathers'), L('ein Gabelbein', 'a wishbone'), L('zwei Beine', 'two legs')], why: L('Zähne und eine lange Schwanzwirbelsäule gleichen den Sauriern.', 'Teeth and a long bony tail resemble dinosaurs.') },
];
const FOLD: readonly Pair[] = [
  { q: L('In einer Bohrung kommen dieselben Leitfossilien zweimal vor, in umgekehrter Reihenfolge. Was ist die wahrscheinlichste Erklärung?', 'A borehole meets the same index fossils twice, in reverse order. What is the most likely explanation?'), right: L('Die Schichten sind gefaltet.', 'The layers are folded.'), wrong: [L('Die Arten sind zweimal neu entstanden.', 'The species arose twice.'), L('Ablagerungen fallen manchmal nach oben.', 'Deposits sometimes fall upwards.'), L('Die Fossilien sind unecht.', 'The fossils are fake.')], why: L('Durch Faltung können ältere Schichten über jüngeren liegen.', 'Folding can place older layers above younger ones.') },
  { q: L('Zwischen zwei Schichten fehlt an einem Ort eine ganze Schicht, die anderswo vorhanden ist. Wie nennt man das?', 'At one site a whole layer found elsewhere is missing between two layers. What is this called?'), right: L('eine Schichtlücke', 'a gap in the record'), wrong: [L('ein Steinkern', 'an internal mould'), L('ein Einschluss', 'an inclusion'), L('ein Rudiment', 'a vestige')], why: L('Dort wurde eine Zeit lang nichts abgelagert oder Gestein wieder abgetragen.', 'There nothing was deposited for a while, or rock was removed again.') },
];
const MOSAIC: readonly Pair[] = [
  { q: L('Was versteht man unter einer Mosaikform?', 'What is a mosaic form?'), right: L('ein Lebewesen mit Merkmalen zweier Gruppen nebeneinander', 'an organism with features of two groups side by side'), wrong: [L('ein halb fertiges Lebewesen mit halben Organen', 'a half-finished organism with half organs'), L('ein aus zwei Arten gekreuztes Tier', 'an animal crossed from two species'), L('ein Fossil aus mehreren Steinen', 'a fossil made of several stones')], why: L('Jedes Merkmal war für sich brauchbar.', 'Each feature was useful on its own.') },
  { q: L('Welche Aussage über Archaeopteryx ist richtig?', 'Which statement about Archaeopteryx is correct?'), right: L('Er ist ein Verwandter aus dem Umfeld der ersten Vögel.', 'It is a relative from around the first birds.'), wrong: [L('Er ist der Urahn aller heutigen Vögel.', 'It is the ancestor of all modern birds.'), L('Er lebt noch heute in Südamerika.', 'It still lives in South America today.'), L('Er hat sich entwickelt, um fliegen zu lernen.', 'It evolved in order to learn to fly.')], why: L('Fossilien zeigen Verwandtschaft, aber meist nicht den direkten Vorfahren.', 'Fossils show relationship, but usually not the direct ancestor.'), pic: 'archaeopteryx' },
];
const LIVING: readonly Pair[] = [
  { q: L('Quastenflosser werden „lebende Fossilien“ genannt. Was ist richtig?', 'Coelacanths are called “living fossils”. What is correct?'), right: L('Sie ähneln alten Funden, haben sich aber trotzdem verändert.', 'They resemble old finds but have still changed.'), wrong: [L('Sie haben sich seit 400 Millionen Jahren gar nicht verändert.', 'They have not changed at all for 400 million years.'), L('Die Fische sind selbst Millionen Jahre alt.', 'The fish themselves are millions of years old.'), L('Sie sind Steine, die schwimmen.', 'They are stones that swim.')], why: L('1938 wurde ein lebendes Tier gefangen. Die heutigen Arten sind nicht dieselben wie damals.', 'A living animal was caught in 1938. Today’s species are not the same as back then.'), pic: 'quastenflosser' },
  { q: L('Warum ist der Ausdruck „fehlendes Glied“ für Tiktaalik irreführend?', 'Why is the term “missing link” misleading for Tiktaalik?'), right: L('Evolution verläuft verzweigt, nicht als Kette mit festen Gliedern.', 'Evolution branches; it is not a chain with fixed links.'), wrong: [L('Tiktaalik ist noch gar nicht gefunden.', 'Tiktaalik has not been found yet.'), L('Tiktaalik ist ein Säugetier.', 'Tiktaalik is a mammal.'), L('Fossilien zeigen nie Merkmale zweier Gruppen.', 'Fossils never show features of two groups.')], why: L('Eine Übergangsform zeigt, welche Merkmale nebeneinander vorkamen.', 'A transitional form shows which features occurred side by side.') },
];
const WINDOWS: readonly (readonly [Find, Find])[] = [
  ['trilobit', 'ammonit'],
  ['ammonit', 'saurier'],
  ['trilobit', 'farn'],
  ['farn', 'saurier'],
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pic ? { pic: p.pic } : undefined);
  };
  switch (kind) {
    case 'typ':
      return ask(TYPE);
    case 'reihenfolge': {
      const i = 1 + (round % 3);
      return choice(
        L(`„${ORDER[i - 1]!.de}“ Was folgt beim Entstehen eines Fossils als Nächstes?`, `“${ORDER[i - 1]!.en}” What happens next when a fossil forms?`),
        ORDER[i]!,
        mix(r, ORDER.filter((_, x) => x !== i && x !== i - 1)).slice(0, 3),
        L('Tod, rasche Bedeckung, Versteinerung, Hebung, Freilegung.', 'Death, quick burial, petrification, uplift, exposure.'),
        { i },
      );
    }
    case 'bedingung':
      return ask(NEED);
    case 'lage':
      return ask(LAYER);
    case 'leitfossil':
      return ask(INDEXQ);
    case 'rudiment':
      return ask(RUDI);
    case 'merkmal':
      return ask(TRAIT);
    case 'zeit': {
      const m = pick(r, [5, 10, 20, 30, 40]);
      const rate = pick(r, [0.05, 0.1, 0.2]);
      const y = depositYears(m, rate) / 1000;
      return numeric(
        L(`Im Modell lagern sich je Jahr ${num(rate, 'de', 2)} mm ab. Wie viele tausend Jahre braucht eine ${m} m dicke Schicht?`, `In the model ${num(rate, 'en', 2)} mm are deposited per year. How many thousand years does a layer ${m} m thick need?`),
        y,
        0.5,
        '',
        L(`${m} m = ${big(m * 1000)} mm. ${big(m * 1000)} : ${num(rate, 'de', 2)} = ${big(y * 1000)} Jahre = ${num(y, 'de', 0)} Tausend Jahre. Echte Raten schwanken stark.`, `${m} m = ${big(m * 1000)} mm. ${big(m * 1000)} ÷ ${num(rate, 'en', 2)} = ${big(y * 1000)} years = ${num(y, 'en', 0)} thousand years. Real rates vary a lot.`),
        { m, rate },
      );
    }
    case 'rate': {
      const rate = pick(r, [0.02, 0.05, 0.1, 0.25]);
      const ky = pick(r, [100, 200, 400]);
      const m = rate * ky;
      return numeric(
        L(`Eine Schicht wuchs in ${ky} 000 Jahren. Je Jahr kamen im Mittel ${num(rate, 'de', 2)} mm dazu. Wie dick ist sie in Metern?`, `A layer grew over ${ky},000 years. On average ${num(rate, 'en', 2)} mm were added per year. How thick is it in metres?`),
        m,
        0.05,
        'm',
        L(`${ky} 000 · ${num(rate, 'de', 2)} mm = ${big(m * 1000)} mm = ${num(m, 'de', 1)} m`, `${ky},000 × ${num(rate, 'en', 2)} mm = ${big(m * 1000)} mm = ${num(m, 'en', 1)} m`),
        { rate, ky },
      );
    }
    case 'funde': {
      const animals = pick(r, [1, 2, 4]);
      const covered = pick(r, [1, 2]);
      const kept = pick(r, [10, 20]);
      // höchstens 800 Funde: Lösungen bleiben unter 1000
      const found = pick(r, animals * covered * kept > 80 ? [5] : [5, 10]);
      const n = expectedFinds(animals * 1e6, covered, kept, found);
      return numeric(
        L(`Modell: Von ${animals} ${animals === 1 ? 'Million' : 'Millionen'} Tieren werden ${covered} % rasch bedeckt, davon bleiben ${kept} % erhalten, davon werden ${found} % freigelegt. Wie viele Funde sind zu erwarten?`, `Model: of ${animals} million animals ${covered} % are quickly buried, ${kept} % of these are preserved and ${found} % of those are exposed. How many finds can be expected?`),
        n,
        0.5,
        '',
        L(`${big(animals * 1e6)} · ${num(covered / 100, 'de', 2)} · ${num(kept / 100, 'de', 2)} · ${num(found / 100, 'de', 2)} = ${num(n, 'de', 0)}`, `${big(animals * 1e6)} × ${num(covered / 100, 'en', 2)} × ${num(kept / 100, 'en', 2)} × ${num(found / 100, 'en', 2)} = ${num(n, 'en', 0)}`),
        { animals, covered, kept, found },
      );
    }
    case 'fenster': {
      const [a, b] = WINDOWS[round % WINDOWS.length]!;
      const oldest = r() < 0.5;
      const from = Math.min(SPAN[a][0], SPAN[b][0]);
      const to = Math.max(SPAN[a][1], SPAN[b][1]);
      const answer = oldest ? from : to;
      const s = (f: Find, lang: 'de' | 'en') => `${FIND[f][lang]} (${SPAN[f][0]} – ${SPAN[f][1] || (lang === 'de' ? 'heute' : 'today')})`;
      return numeric(
        L(`In einer Schicht liegen ${s(a, 'de')} und ${s(b, 'de')}, Angaben in Millionen Jahren vor heute. Wie alt ist die Schicht ${oldest ? 'höchstens' : 'mindestens'}?`, `A layer contains ${s(a, 'en')} and ${s(b, 'en')}, in million years before today. How old is the layer ${oldest ? 'at most' : 'at least'}?`),
        answer,
        0.5,
        '',
        L(`Beide müssen gleichzeitig gelebt haben: zwischen ${from} und ${to || 'heute'} Millionen Jahren.`, `Both must have lived at the same time: between ${from} and ${to || 'today'} million years.`),
        { from, to, oldest: oldest ? 1 : 0 },
      );
    }
    case 'falte':
      return ask(FOLD);
    case 'mosaik':
      return ask(MOSAIC);
    case 'lebend':
      return ask(LIVING);
  }
});
