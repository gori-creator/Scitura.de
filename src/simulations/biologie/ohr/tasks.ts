/** Übungsaufgaben „Ohr und Hören“: sieben Arten je Niveau. */
import { L, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { allowedMinutes, AREA_RATIO, dose, LEVER_RATIO, PART_IDS, SOUND_C, type PartId } from './model';
import { PART, PART_TEXT } from './names';

export type TaskKind = 'teil' | 'funktion' | 'weg' | 'hoehe' | 'schutz' | 'zeit' | 'lage' | 'verstaerkung' | 'dosis' | 'laufzeit' | 'drehen' | 'wirkt' | 'richtung' | 'haarzellen';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['teil', 'funktion', 'weg', 'hoehe', 'schutz', 'zeit', 'lage'],
  erhoeht: ['verstaerkung', 'dosis', 'laufzeit', 'drehen', 'wirkt', 'richtung', 'haarzellen'],
};
export type TaskFigure = { type: 'teil'; part: PartId } | { type: 'pic'; pic: string };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pic?: string;
}

/** Reihenfolge des Schalls, je Schritt der Nachfolger */
export const ORDER: readonly PartId[] = ['ohrmuschel', 'gehoergang', 'trommelfell', 'hammer', 'amboss', 'steigbuegel', 'fenster', 'schnecke', 'nerv'];

const HIGH: readonly Pair[] = [
  { q: L('Wo in der Hörschnecke wirken hohe Töne am stärksten?', 'Where in the cochlea do high tones act most?'), right: L('am Anfang, nahe am Steigbügel', 'at the start, near the stirrup'), wrong: [L('an der Spitze der Schnecke', 'at the tip of the cochlea'), L('in den Bogengängen', 'in the semicircular canals'), L('überall gleich', 'equally everywhere')], why: L('Dort ist die Haut schmal und straff. Sie schwingt bei hohen Frequenzen mit.', 'There the membrane is narrow and stiff. It moves with high frequencies.') },
  { q: L('Wo wirken tiefe Töne am stärksten?', 'Where do low tones act most?'), right: L('nahe an der Spitze der Schnecke', 'near the tip of the cochlea'), wrong: [L('am Trommelfell', 'at the eardrum'), L('am Anfang, nahe am Steigbügel', 'at the start, near the stirrup'), L('im Hörnerv', 'in the auditory nerve')], why: L('Zur Spitze hin ist die Haut breiter und weicher.', 'Towards the tip the membrane is wider and softer.') },
];
const PROTECT: readonly Pair[] = [
  { pic: 'boxen', q: L('Welche Aussage zu Lärm ist richtig?', 'Which statement about noise is correct?'), right: L('Lärm kann auch ohne Schmerz das Gehör schädigen.', 'Noise can damage hearing even without pain.'), wrong: [L('Nur Lärm, der wehtut, schadet.', 'Only noise that hurts does harm.'), L('Zerstörte Haarzellen wachsen bald nach.', 'Destroyed hair cells soon grow back.'), L('Die Dauer spielt keine Rolle.', 'Duration does not matter.')], why: L('Entscheidend sind Lautstärke und Dauer.', 'What counts is loudness and duration.') },
  { pic: 'kapsel', q: L('Was hilft auf einem lauten Konzert am meisten?', 'What helps most at a loud concert?'), right: L('Gehörschutz, Abstand zu den Boxen und Pausen', 'hearing protection, distance from the speakers and breaks'), wrong: [L('Watte, die man gar nicht spürt', 'cotton wool you cannot feel'), L('sich nah an die Boxen stellen, dann gewöhnt man sich', 'standing close to the speakers to get used to it'), L('öfter schlucken', 'swallowing often')], why: L('Gehörschutz senkt den Pegel, Abstand auch, und Pausen kürzen die Zeit. Watte dämpft kaum.', 'Protection lowers the level, distance does too, and breaks cut the time. Cotton wool hardly dampens.') },
];
const POSITION: readonly Pair[] = [
  { q: L('Welcher Teil des Ohrs meldet eine Drehung des Kopfes?', 'Which part of the ear reports a rotation of the head?'), right: L('die Bogengänge', 'the semicircular canals'), wrong: [L('das Trommelfell', 'the eardrum'), L('die Hörschnecke', 'the cochlea'), L('die Ohrtrompete', 'the Eustachian tube')], why: L('Die Flüssigkeit in den Bögen bleibt beim Drehen zurück und biegt die Gallertkuppel.', 'When you turn, the fluid in the loops lags behind and bends the cupula.') },
  { q: L('Wozu dienen die Kalksteinchen im Innenohr?', 'What are the tiny chalk stones in the inner ear for?'), right: L('Sie melden, wie der Kopf zur Schwerkraft steht.', 'They report how the head is placed relative to gravity.'), wrong: [L('Sie verstärken den Schall.', 'They amplify sound.'), L('Sie schließen den Gehörgang.', 'They close the ear canal.'), L('Sie bilden Ohrenschmalz.', 'They make earwax.')], why: L('Beim Neigen ziehen sie die Gallerte mit und biegen Härchen.', 'When you tilt, they drag the jelly along and bend hairs.') },
];
const SPIN: readonly Pair[] = [
  { q: L('Du drehst dich lange und bleibst dann stehen. Warum scheint sich alles weiterzudrehen?', 'You spin for a long time and then stop. Why does everything seem to keep spinning?'), right: L('Die Flüssigkeit im Bogengang läuft weiter und biegt die Kuppel.', 'The fluid in the canal keeps moving and bends the cupula.'), wrong: [L('Die Augen drehen die Bogengänge.', 'The eyes turn the canals.'), L('Das Trommelfell schwingt weiter.', 'The eardrum keeps vibrating.'), L('Das Gehirn bekommt keine Signale mehr.', 'The brain gets no more signals.')], why: L('Die Kuppel biegt sich andersherum als beim Start.', 'The cupula bends the opposite way to the start.') },
  { q: L('Warum spürt man eine lange, gleichmäßige Drehung kaum noch?', 'Why do you hardly feel a long, steady rotation?'), right: L('Die Flüssigkeit dreht mit, die Kuppel richtet sich auf.', 'The fluid turns along, the cupula stands up again.'), wrong: [L('Die Haarzellen schlafen ein.', 'The hair cells fall asleep.'), L('Die Bogengänge leeren sich.', 'The canals empty.'), L('Der Hörnerv ist nur für Töne da.', 'The auditory nerve is only for tones.')], why: L('Der Drehsinn meldet vor allem Änderungen der Drehung.', 'The sense of rotation mainly reports changes in rotation.') },
];
const DIRECTION: readonly Pair[] = [
  { q: L('Eine Stimme kommt genau von vorn oder genau von hinten. Wie groß ist der Zeitunterschied zwischen den Ohren?', 'A voice comes exactly from the front or exactly from behind. How big is the time difference between the ears?'), right: L('beide Male null', 'zero in both cases'), wrong: [L('vorn größer als hinten', 'larger in front than behind'), L('hinten größer als vorn', 'larger behind than in front'), L('beide Male am größten', 'largest in both cases')], why: L('Beide Ohren sind gleich weit entfernt. Vorn und hinten unterscheidet man mit der Ohrmuschel und durch Kopfdrehen.', 'Both ears are equally far away. Front and back are told apart with the auricle and by turning the head.') },
  { q: L('Aus welcher Richtung ist der Zeitunterschied am größten?', 'From which direction is the time difference largest?'), right: L('genau von der Seite', 'exactly from the side'), wrong: [L('genau von vorn', 'exactly from the front'), L('genau von hinten', 'exactly from behind'), L('genau von oben', 'exactly from above')], why: L('Dann ist der Umweg zum zweiten Ohr am längsten.', 'Then the extra path to the other ear is longest.') },
];
const HAIR: readonly Pair[] = [
  { q: L('Welche Haarzellen leiten die Information vor allem an den Hörnerv weiter?', 'Which hair cells mainly pass information on to the auditory nerve?'), right: L('die inneren Haarzellen in einer Reihe', 'the inner hair cells in one row'), wrong: [L('die äußeren Haarzellen in drei Reihen', 'the outer hair cells in three rows'), L('die Haut im Gehörgang', 'the skin of the ear canal'), L('die Härchen im Bogengang', 'the hairs in the semicircular canal')], why: L('Die äußeren Haarzellen verstärken vor allem leise Schwingungen.', 'The outer hair cells mainly amplify quiet vibrations.') },
  { q: L('Was gilt beim Menschen für zerstörte Haarzellen in der Hörschnecke?', 'What is true for destroyed hair cells in the human cochlea?'), right: L('Sie wachsen nicht nach.', 'They do not grow back.'), wrong: [L('Sie wachsen über Nacht nach.', 'They grow back overnight.'), L('Das Trommelfell ersetzt sie.', 'The eardrum replaces them.'), L('Sie werden zu Knöchelchen.', 'They turn into ossicles.')], why: L('Deshalb ist Schutz vor Lärm wichtig. Hörgeräte und Cochlea-Implantate können beim Hören helfen.', 'That is why protection from noise matters. Hearing aids and cochlear implants can help with hearing.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, n, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pic ? { type: 'pic', pic: p.pic } : undefined);
  };
  const others = (id: PartId): BiText[] => {
    const rest = PART_IDS.filter((x) => x !== id);
    const out: PartId[] = [];
    while (out.length < 3) {
      const x = pick(r, rest);
      if (!out.includes(x)) out.push(x);
    }
    return out.map((x) => PART[x]);
  };
  switch (kind) {
    case 'teil': {
      const id = PART_IDS[(round * 4 + 2) % PART_IDS.length]!;
      return choice(L('Wie heißt der markierte Teil des Ohrs?', 'What is the marked part of the ear called?'), PART[id], others(id), PART_TEXT[id], { id }, { type: 'teil', part: id });
    }
    case 'funktion': {
      const list: readonly [PartId, BiText][] = [
        ['trommelfell', L('Welcher Teil wird direkt von der Luft in Schwingung versetzt?', 'Which part is set vibrating directly by the air?')],
        ['trompete', L('Welcher Teil gleicht beim Schlucken den Luftdruck aus?', 'Which part evens out the air pressure when you swallow?')],
        ['steigbuegel', L('Welches Knöchelchen drückt auf das ovale Fenster?', 'Which ossicle pushes on the oval window?')],
        ['schnecke', L('Wo wird die Schwingung in Nervensignale umgewandelt?', 'Where is the vibration turned into nerve signals?')],
        ['bogen', L('Welcher Teil gehört zum Drehsinn und nicht zum Hören?', 'Which part belongs to the sense of rotation, not to hearing?')],
        ['hammer', L('Welches Knöchelchen ist mit dem Trommelfell verwachsen?', 'Which ossicle is joined to the eardrum?')],
      ];
      const [id, q] = list[(round + n) % list.length]!;
      return choice(q, PART[id], others(id), PART_TEXT[id], { id });
    }
    case 'weg': {
      const i = (round * 3 + 2) % (ORDER.length - 1);
      const id = ORDER[i]!;
      const next = ORDER[i + 1]!;
      const wrong = ORDER.filter((x) => x !== id && x !== next);
      const w: PartId[] = [];
      while (w.length < 3) {
        const x = pick(r, wrong);
        if (!w.includes(x)) w.push(x);
      }
      return choice(
        L(`Schall ist auf dem Weg ins Innenohr. Was kommt direkt nach: ${PART[id].de}?`, `Sound is on its way into the inner ear. What comes directly after: ${PART[id].en}?`),
        PART[next],
        w.map((x) => PART[x]),
        L('Reihenfolge: Ohrmuschel, Gehörgang, Trommelfell, Hammer, Amboss, Steigbügel, ovales Fenster, Hörschnecke, Hörnerv.', 'Order: auricle, ear canal, eardrum, hammer, anvil, stirrup, oval window, cochlea, auditory nerve.'),
        { id },
      );
    }
    case 'hoehe':
      return ask(HIGH);
    case 'schutz':
      return ask(PROTECT);
    case 'zeit': {
      const db = [88, 91, 94][(round + n) % 3]!;
      const hours = allowedMinutes(db) / 60;
      return numeric(
        L(`Bei 85 dB ist die Grenze nach 8 Stunden am Tag erreicht. Je 3 dB mehr halbiert die Zeit. Nach wie vielen Stunden ist sie bei ${db} dB erreicht?`, `At 85 dB the limit is reached after 8 hours a day. Every 3 dB more halves the time. After how many hours is it reached at ${db} dB?`),
        hours,
        0.01,
        'h',
        L(`${db} dB sind ${db - 85} dB mehr, also ${(db - 85) / 3}-mal halbieren: ${num(hours, 'de', 2)} h.`, `${db} dB are ${db - 85} dB more, so halve ${(db - 85) / 3} times: ${num(hours, 'en', 2)} h.`),
        { db },
      );
    }
    case 'lage':
      return ask(POSITION);
    case 'verstaerkung': {
      const a = pick(r, [15, AREA_RATIO, 20]);
      const h = pick(r, [1.2, LEVER_RATIO]);
      const g = a * h;
      return numeric(
        L(`Das Trommelfell hat in diesem Beispiel ${a}-mal so viel wirksame Fläche wie das ovale Fenster. Die Hebelwirkung der Knöchelchen ist ${num(h, 'de')}-fach. Wievielfach wird der Druck?`, `In this example the eardrum has ${a} times the effective area of the oval window. The lever effect of the ossicles is ${num(h, 'en')}-fold. By what factor does the pressure rise?`),
        g,
        0.6,
        '×',
        L(`Fläche mal Hebel: ${a} · ${num(h, 'de')} = ${num(g, 'de')}.`, `Area times lever: ${a} · ${num(h, 'en')} = ${num(g, 'en')}.`),
        { a, h },
      );
    }
    case 'dosis': {
      const [db, min] = pick(r, [
        [88, 120],
        [91, 60],
        [94, 30],
        [94, 90],
        [100, 30],
        [100, 45],
      ] as const);
      const d = dose(db, min) * 100;
      const t = allowedMinutes(db);
      return numeric(
        L(`Bei ${db} dB ist die Tagesgrenze nach ${t} Minuten erreicht. Wie viel Prozent sind ${min} Minuten davon?`, `At ${db} dB the daily limit is reached after ${t} minutes. What percentage of it are ${min} minutes?`),
        d,
        0.6,
        '%',
        L(`${min} : ${t} = ${num(d / 100, 'de', 2)}, also ${num(d, 'de')} %.`, `${min} : ${t} = ${num(d / 100, 'en', 2)}, that is ${num(d, 'en')} %.`),
        { db, min, t },
      );
    }
    case 'laufzeit': {
      const cm = pick(r, [7, 10, 14, 17, 21]);
      const ms = ((cm / 100) / SOUND_C) * 1000;
      return numeric(
        L(`Zum einen Ohr ist der Weg ${cm} cm länger als zum anderen. Schall legt ${SOUND_C} m in einer Sekunde zurück. Wie viele Millisekunden später kommt er dort an?`, `The path to one ear is ${cm} cm longer than to the other. Sound travels ${SOUND_C} m in one second. How many milliseconds later does it arrive there?`),
        ms,
        0.015,
        'ms',
        L(`${num(cm / 100, 'de', 2)} m : ${SOUND_C} m/s = ${num(ms / 1000, 'de', 5)} s ≈ ${num(ms, 'de', 2)} ms.`, `${num(cm / 100, 'en', 2)} m : ${SOUND_C} m/s = ${num(ms / 1000, 'en', 5)} s ≈ ${num(ms, 'en', 2)} ms.`),
        { cm },
      );
    }
    case 'drehen':
      return ask(SPIN);
    case 'wirkt': {
      const [hi, lo] = pick(r, [
        [8000, 250],
        [4000, 500],
        [12000, 1000],
        [2000, 100],
      ] as const);
      return choice(
        L(`Zwei Töne: ${hi} Hz und ${lo} Hz. Welcher wirkt näher am Steigbügel?`, `Two tones: ${hi} Hz and ${lo} Hz. Which one acts closer to the stirrup?`),
        L(`der mit ${hi} Hz`, `the one with ${hi} Hz`),
        [L(`der mit ${lo} Hz`, `the one with ${lo} Hz`), L('beide an derselben Stelle', 'both at the same place'), L('keiner, beide wirken im Bogengang', 'neither, both act in the canals')],
        L('Je höher der Ton, desto näher am Anfang der Schnecke.', 'The higher the tone, the closer to the start of the cochlea.'),
        { hi, lo },
      );
    }
    case 'richtung':
      return ask(DIRECTION);
    case 'haarzellen':
      return ask(HAIR);
  }
});

