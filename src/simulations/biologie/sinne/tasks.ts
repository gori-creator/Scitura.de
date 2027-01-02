/** Übungsaufgaben „Sinne und Wahrnehmung“: 16 Arten auf zwei Niveaus. */
import { L, num, pick, taskMaker, type BiText, type TaskBody, type TaskTools } from '../../../sim-core/bio';
import { ANIMALS, felt2, MID, PROBES, SENSES, signalTime, SITES, SMELL_CELLS, THRESHOLD, type Animal } from './model';
import { ANIMAL, PROBE_NAME, SENSE, SITE, TASTE } from './names';

export interface TaskFigure {
  pic: string;
}

export const KINDS = {
  grund: ['reihe', 'zelle', 'organ', 'geschmack', 'zunge', 'warm', 'tier', 'nerv'],
  erhoeht: ['spitzen', 'faktor', 'differenz', 'nasezu', 'riech', 'laufzeit', 'tiersinn', 'taeuschung'],
} as const;
type Kind = (typeof KINDS.grund)[number] | (typeof KINDS.erhoeht)[number];

const others = <T>(t: TaskTools<TaskFigure>, all: readonly T[], not: T, n = 3): T[] => {
  const pool = all.filter((x) => x !== not);
  const out: T[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(t.r() * pool.length), 1)[0]!);
  return out;
};

const ANIMAL_CLUE: Record<Animal, BiText> = {
  fledermaus: L('hört das Echo seiner eigenen sehr hohen Rufe', 'hears the echo of its own very high calls'),
  hai: L('nimmt sehr schwache elektrische Felder wahr', 'detects very weak electric fields'),
  eule: L('ortet nachts ein Rascheln mit unterschiedlich hoch sitzenden Ohröffnungen', 'locates a rustle at night with ear openings at different heights'),
  hund: L('folgt mit sehr vielen Riechzellen einer Duftspur', 'follows a scent trail with very many olfactory cells'),
  biene: L('sieht Muster in ultraviolettem Licht', 'sees patterns in ultraviolet light'),
  schlange: L('nimmt mit Gruben am Kopf Wärmestrahlung wahr', 'detects heat radiation with pits on its head'),
};

function build(kind: Kind, t: TaskTools<TaskFigure>): TaskBody<TaskFigure> {
  switch (kind) {
    case 'reihe': {
      const chain = L('Reiz → Sinneszelle → Nerv → Gehirn → Wahrnehmung', 'stimulus → sensory cell → nerve → brain → perception');
      return t.choice(
        L('Welche Reihenfolge stimmt?', 'Which order is right?'),
        chain,
        [
          L('Reiz → Nerv → Sinneszelle → Gehirn → Wahrnehmung', 'stimulus → nerve → sensory cell → brain → perception'),
          L('Wahrnehmung → Gehirn → Reiz → Nerv → Sinneszelle', 'perception → brain → stimulus → nerve → sensory cell'),
          L('Sinneszelle → Reiz → Gehirn → Nerv → Wahrnehmung', 'sensory cell → stimulus → brain → nerve → perception'),
        ],
        L('Die Sinneszelle nimmt den Reiz auf, der Nerv leitet Signale zum Gehirn, dort entsteht die Wahrnehmung.', 'The sensory cell takes up the stimulus, the nerve carries signals to the brain, there the perception arises.'),
        {},
        { pic: 'zitrone' },
      );
    }
    case 'zelle':
    case 'organ': {
      const s = pick(t.r, SENSES);
      if (kind === 'zelle') {
        // Wärme und Kälte gehören zu einem eigenen Zelltyp; Tasten und Temperatur nicht verwechseln
        return t.choice(
          L(`Welche Sinneszellen nehmen diesen Reiz auf: ${SENSE[s].stim.de}?`, `Which sensory cells take up this stimulus: ${SENSE[s].stim.en}?`),
          SENSE[s].cellsShort,
          others(t, SENSES, s).map((k) => SENSE[k].cellsShort),
          L(`${SENSE[s].cells.de} reagieren auf ${SENSE[s].stim.de}.`, `${SENSE[s].cells.en.charAt(0).toUpperCase()}${SENSE[s].cells.en.slice(1)} respond to ${SENSE[s].stim.en}.`),
          { sense: s },
          { pic: SENSE[s].pic },
        );
      }
      const organs = [L('Auge', 'eye'), L('Ohr', 'ear'), L('Nase', 'nose'), L('Zunge', 'tongue'), L('Haut', 'skin')];
      const right = SENSE[s].organ;
      return t.choice(
        L(`Welches Sinnesorgan reagiert auf ${SENSE[s].stim.de}?`, `Which sense organ responds to ${SENSE[s].stim.en}?`),
        right,
        others(t, organs.map((o) => o.de), right.de).map((d) => organs.find((o) => o.de === d)!),
        L(`${right.de}: Dort sitzen die passenden Sinneszellen.`, `${right.en}: the matching sensory cells are located there.`),
        { sense: s },
        { pic: SENSE[s].pic },
      );
    }
    case 'geschmack': {
      const probe = pick(t.r, ['zucker', 'zitrone', 'salz', 'kaffee'] as const);
      const taste = ({ zucker: 'suess', zitrone: 'sauer', salz: 'salzig', kaffee: 'bitter' } as const)[probe];
      const name = PROBE_NAME[probe].name;
      return t.choice(
        L(`Welche Geschmacksrichtung meldet die Zunge vor allem bei ${name.de}?`, `Which taste does the tongue mainly report for ${name.en.toLowerCase()}?`),
        TASTE[taste],
        others(t, Object.keys(TASTE) as (keyof typeof TASTE)[], taste).map((k) => TASTE[k]),
        L(`${name.de} schmeckt vor allem ${TASTE[taste].de}.`, `${name.en} tastes mainly ${TASTE[taste].en}.`),
        { probe },
        { pic: PROBE_NAME[probe].pic },
      );
    }
    case 'zunge':
      return t.choice(
        L('Wo auf der Zunge schmeckt man süß?', 'Where on the tongue do you taste sweet?'),
        L('in allen Bereichen mit Geschmacksknospen', 'in all areas with taste buds'),
        [L('nur an der Spitze', 'only at the tip'), L('nur ganz hinten', 'only at the very back'), L('nur an den Seiten', 'only at the sides')],
        L('Die Karte mit getrennten Zonen ist ein Irrtum. Alle Bereiche schmecken alle fünf Richtungen.', 'The map with separate zones is a mistake. All areas taste all five.'),
        {},
        { pic: 'zucker' },
      );
    case 'warm': {
      const cold = pick(t.r, [10, 12, 15] as const);
      const left = t.r() < 0.5;
      const coldHand = left ? L('die linke Hand', 'the left hand') : L('die rechte Hand', 'the right hand');
      const other = left ? L('die rechte Hand', 'the right hand') : L('die linke Hand', 'the left hand');
      return t.choice(
        L(
          `${left ? 'Links' : 'Rechts'} lag die Hand in ${cold} °C, ${left ? 'rechts' : 'links'} in 40 °C. Dann kommen beide in ${MID} °C. Welche Hand empfindet das Wasser als warm?`,
          `The ${left ? 'left' : 'right'} hand rested in ${cold} °C, the ${left ? 'right' : 'left'} in 40 °C. Then both go into ${MID} °C. Which hand feels the water as warm?`,
        ),
        coldHand,
        [other, L('beide gleich warm', 'both equally warm'), L('keine, beide kalt', 'neither, both cold')],
        L('Die Haut hat sich angepasst. Für die kalt gewordene Hand ist das Wasser wärmer als vorher.', 'The skin has adapted. For the cooled hand the water is warmer than before.'),
        { cold },
        { pic: 'eiswuerfel' },
      );
    }
    case 'tier':
    case 'tiersinn': {
      const a = pick(t.r, ANIMALS);
      if (kind === 'tier')
        return t.choice(
          L(`Welches Tier ${ANIMAL_CLUE[a].de}?`, `Which animal ${ANIMAL_CLUE[a].en}?`),
          ANIMAL[a].name,
          others(t, ANIMALS, a).map((k) => ANIMAL[k].name),
          L(`${ANIMAL[a].name.de}: ${ANIMAL[a].sense.de}.`, `${ANIMAL[a].name.en}: ${ANIMAL[a].sense.en}.`),
          { animal: a },
          { pic: ANIMAL[a].pic },
        );
      return t.choice(
        L(`Welchen Sinn nutzt dieses Tier besonders: ${ANIMAL[a].name.de}?`, `Which sense does this animal rely on: ${ANIMAL[a].name.en.toLowerCase()}?`),
        ANIMAL[a].sense,
        others(t, ANIMALS, a).map((k) => ANIMAL[k].sense),
        L(`${ANIMAL[a].name.de} ${ANIMAL_CLUE[a].de}.`, `The ${ANIMAL[a].name.en.toLowerCase()} ${ANIMAL_CLUE[a].en}.`),
        { animal: a },
        { pic: ANIMAL[a].pic },
      );
    }
    case 'nerv':
      return t.choice(
        L('Was läuft im Sehnerv vom Auge zum Gehirn?', 'What travels along the optic nerve from the eye to the brain?'),
        L('elektrische Signale', 'electrical signals'),
        [L('Lichtstrahlen', 'light rays'), L('ein kleines Bild', 'a little picture'), L('Blut mit Farbstoff', 'blood with dye')],
        L('Sinneszellen wandeln den Reiz in elektrische Signale um. Nur diese laufen im Nerv.', 'Sensory cells turn the stimulus into electrical signals. Only these travel in the nerve.'),
        {},
        { pic: 'zitrone' },
      );
    case 'spitzen': {
      const site = SITES[t.round % SITES.length]!;
      const th = THRESHOLD[site];
      const d = t.r() < 0.5 ? Math.max(1, Math.round(th * 0.4)) : Math.round(th * 1.4);
      return t.numeric(
        L(`Zwei Spitzen stehen ${d} mm auseinander. Stelle: ${SITE[site].de} (Schwelle ${th} mm). Wie viele Spitzen spürt man im Modell?`, `Two tips are ${d} mm apart. Place: ${SITE[site].en.toLowerCase()} (threshold ${th} mm). How many tips are felt in the model?`),
        felt2(site, d),
        0,
        '',
        L(d >= th ? `${d} mm ist mindestens ${th} mm: zwei Spitzen.` : `${d} mm ist kleiner als ${th} mm: eine Spitze.`, d >= th ? `${d} mm is at least ${th} mm: two tips.` : `${d} mm is less than ${th} mm: one tip.`),
        { d, site, th },
        { pic: 'vogelfeder' },
      );
    }
    case 'faktor': {
      const pairs = [['ruecken', 'finger'], ['arm', 'hand'], ['hand', 'finger'], ['ruecken', 'hand']] as const;
      const [big, small] = pairs[t.round % pairs.length]!;
      const f = THRESHOLD[big] / THRESHOLD[small];
      return t.numeric(
        L(`Schwelle: ${SITE[big].de} ${THRESHOLD[big]} mm, ${SITE[small].de} ${THRESHOLD[small]} mm. Wie viel Mal so groß ist die erste?`, `Threshold: ${SITE[big].en.toLowerCase()} ${THRESHOLD[big]} mm, ${SITE[small].en.toLowerCase()} ${THRESHOLD[small]} mm. How many times larger is the first?`),
        f,
        0.05,
        '',
        L(`${THRESHOLD[big]} mm : ${THRESHOLD[small]} mm = ${num(f, 'de')}.`, `${THRESHOLD[big]} mm : ${THRESHOLD[small]} mm = ${num(f, 'en')}.`),
        { big: THRESHOLD[big], small: THRESHOLD[small] },
        { pic: 'vogelfeder' },
      );
    }
    case 'differenz': {
      const skin = pick(t.r, [12, 15, 18, 35, 38] as const);
      const bath = MID;
      const diff = Math.abs(bath - skin);
      const warm = bath > skin;
      return t.numeric(
        L(`Die Haut ist an ${skin} °C angepasst und kommt in Wasser mit ${bath} °C. Um wie viel Grad weicht das Wasser davon ab?`, `The skin has adapted to ${skin} °C and goes into water at ${bath} °C. By how many degrees does the water differ?`),
        diff,
        0.01,
        '°C',
        L(`${bath} °C und ${skin} °C: ${diff} °C Unterschied. Die Hand empfindet das Wasser als ${warm ? 'warm' : 'kalt'}.`, `${bath} °C and ${skin} °C: a difference of ${diff} °C. The hand feels the water as ${warm ? 'warm' : 'cold'}.`),
        { skin, bath },
        { pic: 'eiswuerfel' },
      );
    }
    case 'nasezu': {
      const p = pick(t.r, PROBES.filter((x) => ['zitrone', 'kaffee', 'kaese'].includes(x)));
      const taste = p === 'zitrone' ? L('sauer', 'sour') : p === 'kaffee' ? L('bitter', 'bitter') : L('umami und salzig', 'umami and salty');
      const name = PROBE_NAME[p].name;
      // „bei“ verlangt den Dativ
      const nameDe = p === 'kaese' ? 'reifem Käse' : name.de;
      return t.choice(
        L(`Die Nase ist zugehalten. Was bleibt bei ${nameDe} vor allem übrig?`, `The nose is held closed. What mainly remains with ${name.en.toLowerCase()}?`),
        taste,
        [L('nur der Duft', 'only the aroma'), L('gar nichts', 'nothing at all'), p === 'zitrone' ? L('süß', 'sweet') : L('das volle Aroma', 'the full aroma')],
        L('Ohne Luft durch die Nase kommt kaum Duft an. Die Zunge meldet die Geschmacksrichtungen weiter.', 'Without air through the nose hardly any aroma arrives. The tongue still reports the basic tastes.'),
        { probe: p },
        { pic: PROBE_NAME[p].pic },
      );
    }
    case 'riech': {
      const human = pick(t.r, [5, 10] as const);
      const f = SMELL_CELLS.hund / human;
      return t.numeric(
        L(`Hund: etwa ${SMELL_CELLS.hund} Millionen Riechzellen, Mensch: etwa ${human} Millionen. Wie viel Mal so viele hat der Hund?`, `Dog: about ${SMELL_CELLS.hund} million olfactory cells, human: about ${human} million. How many times as many has the dog?`),
        f,
        0.01,
        '',
        L(`${SMELL_CELLS.hund} : ${human} = ${num(f, 'de')}.`, `${SMELL_CELLS.hund} : ${human} = ${num(f, 'en')}.`),
        { human, dog: SMELL_CELLS.hund },
        { pic: 'hundenase' },
      );
    }
    case 'laufzeit': {
      const m = pick(t.r, [1, 2] as const);
      const speed = pick(t.r, [20, 50, 80, 100] as const);
      const ms = signalTime(m, speed);
      return t.numeric(
        L(`Ein Signal läuft im Nerv ${m} m mit ${speed} m/s. Wie viele Millisekunden braucht es?`, `A signal travels ${m} m in a nerve at ${speed} m/s. How many milliseconds does it take?`),
        ms,
        0.5,
        'ms',
        L(`t = ${m} m : ${speed} m/s = ${num(m / speed, 'de', 3)} s = ${num(ms, 'de')} ms.`, `t = ${m} m : ${speed} m/s = ${num(m / speed, 'en', 3)} s = ${num(ms, 'en')} ms.`),
        { m, speed },
        { pic: 'vogelfeder' },
      );
    }
    case 'taeuschung':
      return t.choice(
        L('Zwei gleich graue Quadrate liegen auf dunklem und hellem Grund. Wie wirkt das auf dunklem Grund?', 'Two squares of the same grey lie on a dark and a light background. How does the one on the dark background look?'),
        L('heller, weil wir mit der Umgebung vergleichen', 'lighter, because we compare with the surroundings'),
        [L('dunkler, weil Dunkles abfärbt', 'darker, because the dark rubs off'), L('genau gleich, weil das Auge misst', 'exactly the same, because the eye measures'), L('farbig, weil Grau nicht existiert', 'coloured, because grey does not exist')],
        L('Wahrnehmung vergleicht. Mit einer Blende sieht man: Beide Grautöne sind gleich.', 'Perception compares. With a mask you can see that both greys are equal.'),
      );
  }
}

export const makeTask = taskMaker<Kind, TaskFigure>(KINDS, build);
