/** Übungsaufgaben „Blut und Blutgruppen“: sechs Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { abo, donors, fits, groupName, GROUPS, redCells, renewal, SHARE, type Kind } from './model';
import type { TaskFigure } from './scene';

export type TaskKind = 'aufgabe' | 'schicht' | 'stimmt' | 'wunde' | 'test' | 'plasma' | 'zellen' | 'spendeplasma' | 'antikoerper' | 'anteil' | 'neu' | 'stoerung';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['aufgabe', 'schicht', 'test', 'wunde', 'plasma', 'stimmt'],
  erhoeht: ['zellen', 'antikoerper', 'spendeplasma', 'stoerung', 'anteil', 'neu'],
};
interface Item {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  fig: TaskFigure;
}
const pics = (...p: string[]): TaskFigure => ({ pics: p });
const JOBS: readonly Item[] = [
  { fig: pics('erythrozyt-rund'), q: L('Welche Aufgabe haben diese Zellen?', 'What is the job of these cells?'), right: L('Sauerstoff transportieren', 'transporting oxygen'), wrong: [L('Bakterien fressen', 'eating bacteria'), L('Wunden verschließen', 'closing wounds'), L('Hormone bilden', 'making hormones')], why: L('Rote Blutkörperchen enthalten Hämoglobin. Es bindet in der Lunge Sauerstoff.', 'Red blood cells contain haemoglobin. It binds oxygen in the lungs.') },
  { fig: pics('blutausstrich'), q: L('In der Mitte liegt eine Zelle mit violettem Kern. Was macht sie?', 'In the middle there is a cell with a violet nucleus. What does it do?'), right: L('Sie wehrt Erreger ab.', 'It fights pathogens.'), wrong: [L('Sie bringt Sauerstoff in die Muskeln.', 'It brings oxygen to the muscles.'), L('Sie speichert Zucker.', 'It stores sugar.'), L('Sie färbt das Blut rot.', 'It makes blood red.')], why: L('Es ist ein weißes Blutkörperchen. Nur die weißen Zellen hier haben einen Kern.', 'It is a white blood cell. Only the white cells here have a nucleus.') },
  { fig: pics('pflaster'), q: L('Nach kurzer Zeit blutet ein kleiner Schnitt nicht mehr. Welche Blutbestandteile beginnen damit?', 'After a short time a small cut stops bleeding. Which parts of the blood start this?'), right: L('Blutplättchen', 'platelets'), wrong: [L('rote Blutkörperchen', 'red blood cells'), L('weiße Blutkörperchen', 'white blood cells'), L('Hormone', 'hormones')], why: L('Blutplättchen haften an der verletzten Stelle und bilden einen Pfropf.', 'Platelets stick to the injured spot and form a plug.') },
];
const LAYERS: readonly Item[] = [
  { fig: pics('blut-zentrifugiert'), q: L('Das Röhrchen war in der Zentrifuge. Was ist die gelbe Flüssigkeit oben?', 'The tube was in the centrifuge. What is the yellow liquid at the top?'), right: L('Blutplasma', 'blood plasma'), wrong: [L('rote Blutkörperchen', 'red blood cells'), L('Urin', 'urine'), L('Fett aus der Haut', 'fat from the skin')], why: L('Plasma ist Wasser mit Eiweißen, Salzen und Nährstoffen. Es macht gut die Hälfte des Bluts aus.', 'Plasma is water with proteins, salts and nutrients. It makes up just over half of the blood.') },
  { fig: pics('blut-zentrifugiert'), q: L('Zwischen Gelb und Rot liegt ein dünner heller Saum. Was ist darin?', 'There is a thin pale band between yellow and red. What is in it?'), right: L('weiße Zellen und Plättchen', 'white cells and platelets'), wrong: [L('nur Wasser', 'only water'), L('Luft', 'air'), L('Hämoglobin', 'haemoglobin')], why: L('Es sind nur wenige, darum ist der Saum so dünn.', 'There are only a few of them, so the band is very thin.') },
  { fig: pics('blutroehrchen', 'blut-zentrifugiert'), q: L('Warum liegen die roten Blutkörperchen nach dem Drehen unten?', 'Why are the red blood cells at the bottom after spinning?'), right: L('Sie haben eine größere Dichte als Plasma.', 'They are denser than plasma.'), wrong: [L('Sie sind geplatzt.', 'They have burst.'), L('Sie schwimmen aktiv nach unten.', 'They actively swim down.'), L('Das Plasma ist verdampft.', 'The plasma has evaporated.')], why: L('Beim Drehen sinken dichte Teilchen nach außen, im Röhrchen also zum Boden.', 'During spinning dense particles move outwards, towards the bottom of the tube.') },
];
const TRUE: readonly Item[] = [
  { fig: pics('blutbeutel'), q: L('„Blut ohne viel Sauerstoff ist blau.“ Stimmt das?', '“Blood without much oxygen is blue.” Is that true?'), right: L('Nein, es ist dunkelrot.', 'No, it is dark red.'), wrong: [L('Ja, in den Venen.', 'Yes, in the veins.'), L('Ja, aber nur im Arm.', 'Yes, but only in the arm.'), L('Nein, es ist farblos.', 'No, it is colourless.')], why: L('Blau ist nur die Farbe in Zeichnungen. Adern schimmern durch die Haut bläulich.', 'Blue is only the colour in drawings. Veins look bluish through the skin.') },
  { fig: pics('blut-zentrifugiert'), q: L('„Blut ist eine rote Flüssigkeit.“ Was stimmt?', '“Blood is a red liquid.” What is true?'), right: L('Die Flüssigkeit ist gelblich, rot sind die Zellen.', 'The liquid is yellowish, the cells are red.'), wrong: [L('Alles im Blut ist rot.', 'Everything in blood is red.'), L('Das Plasma färbt die Zellen rot.', 'The plasma makes the cells red.'), L('Blut enthält keine Flüssigkeit.', 'Blood contains no liquid.')], why: L('Die rote Farbe kommt vom Hämoglobin in den roten Blutkörperchen.', 'The red colour comes from the haemoglobin in the red blood cells.') },
  { fig: pics('pflaster'), q: L('„Blut gerinnt, weil es trocknet.“ Was stimmt?', '“Blood clots because it dries.” What is true?'), right: L('Ein Netz aus Eiweißfäden entsteht.', 'A net of protein threads forms.'), wrong: [L('Das Wasser verdunstet nur.', 'The water only evaporates.'), L('Luft macht die Zellen hart.', 'Air makes the cells hard.'), L('Das Pflaster saugt es auf.', 'The plaster soaks it up.')], why: L('Auch unter Wasser oder im Körper kann Blut gerinnen. Die Fäden heißen Fibrin.', 'Blood can clot under water or inside the body too. The threads are called fibrin.') },
];
const WOUND: readonly Item[] = [
  { fig: pics('pflaster'), q: L('In welcher Reihenfolge schließt sich eine kleine Wunde?', 'In which order does a small wound close?'), right: L('Gefäß verengt sich, Pfropf, Fibrinnetz', 'vessel narrows, plug, fibrin net'), wrong: [L('Fibrinnetz, Pfropf, Gefäß verengt sich', 'fibrin net, plug, vessel narrows'), L('Pfropf, Fibrinnetz, Gefäß weitet sich', 'plug, fibrin net, vessel widens'), L('Fibrinnetz, Gefäß verengt sich, Pfropf', 'fibrin net, vessel narrows, plug')], why: L('Zuerst fließt weniger Blut, dann haften Plättchen, zuletzt festigt das Netz den Pfropf.', 'First less blood flows, then platelets stick, finally the net strengthens the plug.') },
  { fig: pics('pflaster'), q: L('Woraus besteht das Netz, das die Wunde fest verschließt?', 'What is the net made of that seals the wound firmly?'), right: L('aus dem Eiweiß Fibrin', 'of the protein fibrin'), wrong: [L('aus Zucker', 'of sugar'), L('aus Haaren', 'of hairs'), L('aus Calcium', 'of calcium')], why: L('Calcium wird gebraucht, baut aber das Netz nicht. Fibrin entsteht aus gelöstem Fibrinogen.', 'Calcium is needed but does not build the net. Fibrin forms from dissolved fibrinogen.') },
  { fig: pics('pflaster'), q: L('Was geschieht gleich nach einem kleinen Schnitt als Erstes?', 'What happens first right after a small cut?'), right: L('Das Gefäß zieht sich zusammen.', 'The vessel narrows.'), wrong: [L('Neue Haut ist fertig.', 'New skin is finished.'), L('Das Fibrinnetz löst sich auf.', 'The fibrin net dissolves.'), L('Alle Zellen platzen.', 'All cells burst.')], why: L('So fließt weniger Blut aus, bis der Pfropf sitzt.', 'So less blood flows out until the plug is in place.') },
];
const FAULT: readonly Item[] = [
  { fig: pics('blutroehrchen'), q: L('In manchen Röhrchen bindet ein Salz das Calcium. Warum macht man das?', 'In some tubes a salt binds the calcium. Why is this done?'), right: L('Damit das Blut nicht gerinnt.', 'So that the blood does not clot.'), wrong: [L('Damit es röter wird.', 'So that it becomes redder.'), L('Damit die Zellen platzen.', 'So that the cells burst.'), L('Damit mehr Plasma entsteht.', 'So that more plasma forms.')], why: L('Ohne Calcium entsteht kein Thrombin, also auch kein Fibrin.', 'Without calcium no thrombin forms, and so no fibrin.') },
  { fig: pics('pflaster'), q: L('Jemand hat sehr wenige Blutplättchen. Was ist zu erwarten?', 'A person has very few platelets. What can be expected?'), right: L('Kleine Wunden bluten länger.', 'Small wounds bleed longer.'), wrong: [L('Die Blutgruppe ändert sich.', 'The blood group changes.'), L('Das Blut ist blau.', 'The blood is blue.'), L('Wunden schließen sich sofort.', 'Wounds close at once.')], why: L('Der Pfropf aus Plättchen bildet sich schlechter.', 'The plug of platelets forms less well.') },
  { fig: pics('pflaster'), q: L('Bei der Bluterkrankheit fehlt ein Gerinnungsfaktor. Welcher Schritt läuft zu langsam?', 'In haemophilia a clotting factor is missing. Which step runs too slowly?'), right: L('die Bildung von Fibrin', 'the formation of fibrin'), wrong: [L('das Verengen des Gefäßes', 'the narrowing of the vessel'), L('die Bildung roter Zellen', 'the formation of red cells'), L('der Transport von Sauerstoff', 'the transport of oxygen')], why: L('Die Faktoren führen zum Thrombin. Ohne Thrombin bleibt Fibrinogen gelöst. Heute kann man den Faktor spritzen.', 'The factors lead to thrombin. Without thrombin fibrinogen stays dissolved. Today the factor can be injected.') },
];
const both = (x: string): BiText => L(x, x);

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Item[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.fig);
  };
  const give = (k: Kind) => {
    // ein Empfänger, für den es mindestens drei unpassende Konserven gibt
    const e = k === 'zellen' ? [2, 5, 0, 3, 4, 1][round % 6]! : [5, 2, 7, 4, 3, 6][round % 6]!;
    const to = GROUPS[e]!;
    const good = GROUPS.map((_, i) => i).filter((i) => i !== e && fits(to, GROUPS[i]!, k));
    const bad = GROUPS.map((_, i) => i).filter((i) => !fits(to, GROUPS[i]!, k));
    const right = good.length ? pick(r, good) : e;
    const wrong = mix(r, bad).slice(0, 3);
    const n = groupName(to);
    return { e, right, wrong, n };
  };
  switch (kind) {
    case 'aufgabe':
      return ask(JOBS);
    case 'schicht':
      return ask(LAYERS);
    case 'stimmt':
      return ask(TRUE);
    case 'wunde':
      return ask(WOUND);
    case 'stoerung':
      return ask(FAULT);
    case 'test': {
      const i = pick(r, [0, 1, 2, 3, 4, 5, 6, 7]);
      const p = GROUPS[i]!;
      const wrong = mix(r, [0, 1, 2, 3, 4, 5, 6, 7].filter((x) => x !== i)).slice(0, 3);
      const list = [p.a ? 'Anti-A' : '', p.b ? 'Anti-B' : '', p.d ? 'Anti-D' : ''].filter(Boolean);
      return choice(
        L('Lies die Testkarte ab: Welche Blutgruppe ist das?', 'Read the test card: which blood group is this?'),
        both(groupName(p)),
        wrong.map((x) => both(groupName(GROUPS[x]!))),
        list.length ? L(`Verklumpt ist das Blut mit ${list.join(' und ')}. Diese Merkmale tragen die Zellen.`, `The blood clumped with ${list.join(' and ')}. The cells carry these markers.`) : L('Nichts verklumpt, also fehlen A, B und D.', 'Nothing clumped, so A, B and D are missing.'),
        { i },
        { group: i },
      );
    }
    case 'plasma': {
      const v = [5, 4, 6][round % 3]!;
      const h = pick(r, [40, 45, 50]);
      const x = (v * (100 - h)) / 100;
      return numeric(L(`Jemand hat ${v} Liter Blut, davon sind ${h} % Zellen. Wie viele Liter Plasma sind es?`, `A person has ${v} litres of blood, ${h}% of it are cells. How many litres of plasma are there?`), x, 0.01, 'L', L(`100 − ${h} = ${100 - h} % sind Plasma. ${v} · ${num((100 - h) / 100, 'de', 2)} = ${num(x, 'de', 2)}`, `100 − ${h} = ${100 - h}% are plasma. ${v} × ${num((100 - h) / 100, 'en', 2)} = ${num(x, 'en', 2)}`), { v, h }, pics('blut-zentrifugiert'));
    }
    case 'zellen': {
      const g = give('zellen');
      return choice(
        L(`Jemand mit ${g.n} braucht Blutzellen. Welche Konserve passt?`, `A person with ${g.n} needs blood cells. Which bag fits?`),
        both(groupName(GROUPS[g.right]!)),
        g.wrong.map((i) => both(groupName(GROUPS[i]!))),
        L(`Die fremden Zellen dürfen kein Merkmal tragen, das bei ${g.n} fehlt.`, `The donated cells must not carry a marker that ${g.n} lacks.`),
        { e: g.e, right: g.right, plasma: 0 },
        pics('blutbeutel'),
      );
    }
    case 'spendeplasma': {
      const g = give('plasma');
      return choice(
        L(`Jemand mit ${g.n} braucht Plasma. Welche Gruppe darf der Spender haben?`, `A person with ${g.n} needs plasma. Which group may the donor have?`),
        both(groupName(GROUPS[g.right]!)),
        g.wrong.map((i) => both(groupName(GROUPS[i]!))),
        L(`Bei Plasma zählen die Antikörper des Spenders. Sie dürfen nicht gegen ${abo(GROUPS[g.e]!) === 'AB' ? 'A oder B' : abo(GROUPS[g.e]!)} gerichtet sein.`, `For plasma the donor’s antibodies count. They must not act against ${abo(GROUPS[g.e]!) === 'AB' ? 'A or B' : abo(GROUPS[g.e]!)}.`),
        { e: g.e, right: g.right, plasma: 1 },
        pics('blut-zentrifugiert'),
      );
    }
    case 'antikoerper': {
      const i = [2, 4, 0, 6][round % 4]!;
      const p = GROUPS[i]!;
      const name = (a: boolean, b: boolean): BiText => (a && b ? L('weder Anti-A noch Anti-B', 'neither anti-A nor anti-B') : a ? L('nur Anti-B', 'only anti-B') : b ? L('nur Anti-A', 'only anti-A') : L('Anti-A und Anti-B', 'anti-A and anti-B'));
      const all = [name(true, false), name(false, true), name(false, false), name(true, true)];
      const right = name(p.a, p.b);
      return choice(
        L(`Welche Antikörper sind im Plasma bei Blutgruppe ${abo(p)}?`, `Which antibodies are in the plasma of blood group ${abo(p)}?`),
        right,
        all.filter((x) => x.de !== right.de),
        L('Im Plasma sind nur Antikörper gegen Merkmale, die auf den eigenen Zellen fehlen.', 'The plasma only contains antibodies against markers that are missing on the own cells.'),
        { i },
        { cell: i },
      );
    }
    case 'anteil': {
      const e = pick(r, [0, 2, 4, 6]);
      const to = GROUPS[e]!;
      const x = donors(to, 'zellen');
      const parts = (['0', 'A', 'B', 'AB'] as const).filter((n) => fits(to, GROUPS.find((g) => abo(g) === n && !g.d)!, 'zellen'));
      const sum = parts.reduce((s, n) => s + SHARE[n], 0);
      return numeric(
        L(`15 % aller Menschen hier sind Rhesus-negativ. Gruppe 0 haben 41 %, A 43 %, B 11 %, AB 5 %. Wie viel Prozent haben passende Zellen für ${groupName(to)}?`, `15% of all people here are Rhesus negative. 41% have group 0, 43% A, 11% B, 5% AB. What percentage have suitable cells for ${groupName(to)}?`),
        x,
        0.11,
        '%',
        L(`Es passen ${parts.join(', ')}, jeweils Rhesus-negativ: 0,15 · ${sum} % = ${num(x, 'de', 2)} %`, `${parts.join(', ')} fit, each Rhesus negative: 0.15 × ${sum}% = ${num(x, 'en', 2)}%`),
        { e },
        pics('blutbeutel'),
      );
    }
    case 'neu': {
      const litres = [5, 4, 6][round % 3]!;
      const per = pick(r, [4.5, 5]);
      const t = redCells(litres, per);
      const x = renewal(t, 120);
      return numeric(
        L(`${litres} Liter Blut enthalten ${num(t, 'de')} Billionen rote Blutkörperchen. Sie leben etwa 120 Tage, ein Tag hat 86 400 s. Wie viele Millionen entstehen je Sekunde?`, `${litres} litres of blood contain ${num(t, 'en')} trillion red blood cells. They live about 120 days, a day has 86,400 s. How many million form per second?`),
        x,
        0.1,
        '',
        L(`${num(t, 'de')} Billionen : (120 · 86 400 s) ≈ ${num(x, 'de', 1)} Millionen je Sekunde`, `${num(t, 'en')} trillion ÷ (120 × 86,400 s) ≈ ${num(x, 'en', 1)} million per second`),
        { litres, per },
        pics('erythrozyt-rund'),
      );
    }
  }
});
