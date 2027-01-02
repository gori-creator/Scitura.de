/** Übungsaufgaben „Wie Sucht entsteht“: sieben Arten je Niveau. */
import { groupThousands } from '../../../sim-core';
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { expectation, meanLoss } from './model';

export type TaskKind = 'glied' | 'art' | 'zeichen' | 'gewoehnung' | 'hilfe' | 'wege' | 'aussage' | 'erwartung' | 'ueberraschung' | 'automat' | 'zurueck' | 'abgrenzung' | 'rueckfall' | 'dopamin';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['glied', 'art', 'zeichen', 'gewoehnung', 'hilfe', 'wege', 'aussage'],
  erhoeht: ['erwartung', 'ueberraschung', 'automat', 'zurueck', 'abgrenzung', 'rueckfall', 'dopamin'],
};
export type Pic = 'slot' | 'phone' | 'cup' | 'ash' | 'beer';
export type TaskFigure = { pic: Pic };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pic?: Pic;
}

const LINKS = [L('der Auslöser', 'the cue'), L('das Verlangen', 'the craving'), L('die Handlung', 'the action'), L('die Erleichterung', 'the relief')] as const;
const SCENES: readonly { text: BiText; link: number }[] = [
  { text: L('Auf dem Sofa ertönt am Abend der Signalton des Handys.', 'In the evening on the sofa the phone makes its notification sound.'), link: 0 },
  { text: L('Jemand spürt den Drang, sofort nachzusehen.', 'Someone feels the urge to look at once.'), link: 1 },
  { text: L('Jemand entsperrt das Handy und scrollt.', 'Someone unlocks the phone and scrolls.'), link: 2 },
  { text: L('Die Unruhe lässt für einen Moment nach.', 'The restlessness eases for a moment.'), link: 3 },
];

const KIND_PAIRS: readonly Pair[] = [
  { pic: 'slot', q: L('Bei welchem Beispiel geht es um ein Verhalten und nicht um einen Stoff?', 'Which example is about a behaviour and not a substance?'), right: L('Glücksspiel am Automaten', 'gambling on a machine'), wrong: [L('Tabakrauch', 'tobacco smoke'), L('Alkohol', 'alcohol'), L('Nikotin', 'nicotine')], why: L('Auch ein Verhalten wie Glücksspiel kann süchtig machen, ohne dass ein Stoff in den Körper gelangt.', 'A behaviour such as gambling can also be addictive, without any substance entering the body.') },
  { pic: 'beer', q: L('Bei welchem Beispiel gelangt ein Stoff in den Körper, der süchtig machen kann?', 'In which example does a substance that can be addictive enter the body?'), right: L('Alkohol trinken', 'drinking alcohol'), wrong: [L('Glücksspiel', 'gambling'), L('ein Computerspiel spielen', 'playing a computer game'), L('Videos anschauen', 'watching videos')], why: L('Alkohol ist ein Stoff. Die anderen Beispiele sind Verhaltensweisen.', 'Alcohol is a substance. The other examples are behaviours.') },
  { pic: 'ash', q: L('Welche Aussage über Rauchen bei 12- bis 17-Jährigen in Deutschland stimmt (2025)?', 'Which statement about smoking among 12- to 17-year-olds in Germany is true (2025)?'), right: L('Die große Mehrheit raucht nicht.', 'The large majority do not smoke.'), wrong: [L('Fast alle rauchen.', 'Almost all of them smoke.'), L('Etwa die Hälfte raucht.', 'About half of them smoke.'), L('Niemand raucht.', 'Nobody smokes.')], why: L('Laut der Befragung rauchen 9,6 %, also etwa jede oder jeder Zehnte.', 'In the survey 9.6 % smoke, roughly one in ten.') },
];

const SIGN: readonly Pair[] = [
  { pic: 'phone', q: L('Was ist ein Zeichen für eine Sucht?', 'Which is a sign of addiction?'), right: L('Jemand macht weiter, obwohl es ihm deutlich schadet, und kommt nicht davon los.', 'Someone carries on although it clearly harms them and cannot stop.'), wrong: [L('Jemand hat ein Lieblingshobby.', 'Someone has a favourite hobby.'), L('Jemand tut etwas jeden Tag, zum Beispiel Zähne putzen.', 'Someone does something every day, such as brushing their teeth.'), L('Jemand freut sich auf das Wochenende.', 'Someone looks forward to the weekend.')], why: L('Kontrollverlust und Weitermachen trotz Schaden sind Zeichen. Häufigkeit allein reicht nicht.', 'Loss of control and carrying on despite harm are signs. Frequency alone is not enough.') },
  { q: L('Wer kann feststellen, ob jemand süchtig ist?', 'Who can find out whether someone is addicted?'), right: L('Fachleute, zum Beispiel in einer Beratungsstelle oder Arztpraxis', 'professionals, for example at a counselling centre or a doctor'), wrong: [L('ein Quiz im Internet', 'an online quiz'), L('die Mitschülerinnen und Mitschüler durch Abstimmen', 'classmates by voting'), L('niemand', 'nobody')], why: L('Eine Diagnose stellen nur Fachleute.', 'Only professionals make a diagnosis.') },
];

const HAB: readonly Pair[] = [
  { q: L('Ein harmloser Ton kommt immer wieder. Was passiert mit der Reaktion?', 'A harmless tone comes again and again. What happens to the reaction?'), right: L('Sie wird schwächer.', 'It gets weaker.'), wrong: [L('Sie wird immer stärker.', 'It gets stronger and stronger.'), L('Sie bleibt immer genau gleich.', 'It always stays exactly the same.'), L('Man verliert das Gehör.', 'You lose your hearing.')], why: L('Das ist Gewöhnung (Habituation).', 'This is habituation.') },
  { q: L('Nach der Gewöhnung gibt es eine lange Pause. Wie ist die Reaktion auf den nächsten Ton?', 'After habituation there is a long pause. What is the reaction to the next tone like?'), right: L('wieder stärker als kurz vor der Pause', 'stronger again than just before the pause'), wrong: [L('noch schwächer als vorher', 'even weaker than before'), L('Es gibt nie wieder eine Reaktion.', 'There is never a reaction again.'), L('genau so wie kurz vor der Pause', 'exactly as just before the pause')], why: L('Die Antwort erholt sich in der Pause.', 'The response recovers during the pause.') },
];

const HELPS: readonly Pair[] = [
  { q: L('Welche Nummer ruft man in Deutschland bei akuter Gefahr an?', 'Which number do you call in Germany in immediate danger?'), right: L('112', '112'), wrong: [L('0221 892031', '0221 892031'), L('116 111', '116 111'), L('0800 111 0 222', '0800 111 0 222')], why: L('112 ist der Notruf. Die anderen Nummern sind Beratungsangebote.', '112 is the emergency number. The others are advice lines.') },
  { q: L('Was ist die „Nummer gegen Kummer“ (116 111)?', 'What is the “Nummer gegen Kummer” (116 111)?'), right: L('ein kostenloses Beratungstelefon für Kinder und Jugendliche', 'a free advice line for children and teenagers'), wrong: [L('eine Nummer für Gewinnspiele', 'a number for prize games'), L('die Auskunft für Fahrpläne', 'timetable information'), L('ein kostenpflichtiger Wetterdienst', 'a paid weather service')], why: L('Dort kann man kostenlos über Sorgen sprechen, Montag bis Samstag von 14 bis 20 Uhr.', 'You can talk about worries there for free, Monday to Saturday from 2 to 8 pm.') },
];

const PATHS: readonly Pair[] = [
  { q: L('Im Bild der zwei Wege: Was passiert mit dem alten Weg, wenn man ihn selten geht?', 'In the picture of two paths: what happens to the old path if it is rarely used?'), right: L('Er wächst nach und nach zu.', 'It gradually grows over.'), wrong: [L('Er wird breiter.', 'It gets wider.'), L('Er ist nach einem Tag ganz weg.', 'It is completely gone after one day.'), L('Er verwandelt sich in den neuen Weg.', 'It turns into the new path.')], why: L('Was man nicht übt, wird schwächer, verschwindet aber nicht sofort und oft nicht ganz.', 'What is not practised gets weaker, but does not vanish at once and often not completely.') },
  { q: L('Was macht den neuen Weg leichter?', 'What makes the new path easier?'), right: L('Unterstützung durch andere und Übung', 'support from others and practice'), wrong: [L('sich dafür schämen', 'being ashamed of it'), L('mit niemandem darüber reden', 'talking to nobody about it'), L('allein auf den Willen hoffen', 'relying on willpower alone')], why: L('Wer Hilfe hat, muss nicht alles allein schaffen.', 'With help you do not have to manage everything alone.') },
];

const TRUE: readonly BiText[] = [
  L('Auch ein Verhalten wie Glücksspiel kann süchtig machen.', 'A behaviour such as gambling can also be addictive.'),
  L('Sucht ist eine Krankheit, bei der man Hilfe bekommen kann.', 'Addiction is an illness for which help is available.'),
  L('Orte und Stimmungen können ein Verlangen auslösen.', 'Places and moods can trigger a craving.'),
];
const FALSE: readonly BiText[] = [
  L('Sucht ist einfach Willensschwäche.', 'Addiction is simply a weak will.'),
  L('Süchtig wird man nur nach Stoffen.', 'You can only become addicted to substances.'),
  L('Wer etwas oft tut, ist immer süchtig.', 'Anyone who does something often is addicted.'),
  L('Nach einem Rückfall war alles umsonst.', 'After a relapse everything was for nothing.'),
  L('Wer süchtig ist, sollte sich schämen.', 'People with an addiction should be ashamed.'),
];

const DIFF: readonly Pair[] = [
  { q: L('Mina übt jeden Tag zwei Stunden Klavier, macht Hausaufgaben und trifft Freunde. Was trifft zu?', 'Mina practises the piano two hours a day, does her homework and meets friends. Which is true?'), right: L('Häufiges Tun allein ist kein Zeichen für eine Sucht.', 'Doing something often is not a sign of addiction on its own.'), wrong: [L('Sie ist sicher süchtig.', 'She is certainly addicted.'), L('Zwei Stunden sind immer eine Sucht.', 'Two hours are always an addiction.'), L('Nur Stoffe zählen, also kann Verhalten nie schaden.', 'Only substances count, so behaviour can never harm.')], why: L('Entscheidend sind Kontrollverlust und Weitermachen trotz Schaden.', 'What matters is loss of control and carrying on despite harm.') },
  { pic: 'slot', q: L('Jemand spielt um Geld, viel länger als geplant, belügt andere darüber und macht trotz Schulden weiter. Was ist sinnvoll?', 'Someone gambles for money far longer than planned, lies about it and carries on despite debts. What makes sense?'), right: L('Das sind Warnzeichen. Beratung kann helfen.', 'These are warning signs. Counselling can help.'), wrong: [L('Das ist harmlos, weil kein Stoff dabei ist.', 'It is harmless because no substance is involved.'), L('Man sollte ihn auslachen.', 'People should laugh at them.'), L('Man sollte weiterspielen, bis das Geld zurück ist.', 'They should play on until the money is back.')], why: L('Auch Glücksspiel kann süchtig machen. Fachleute klären, was vorliegt.', 'Gambling can be addictive too. Professionals find out what is going on.') },
];

const RELAPSE: readonly Pair[] = [
  { q: L('Nach acht Wochen auf dem neuen Weg gibt es einen Rückfall. Was zeigt das Modell?', 'After eight weeks on the new path there is a relapse. What does the model show?'), right: L('Der neue Weg bleibt erhalten; man kann dort weitermachen.', 'The new path remains; you can carry on there.'), wrong: [L('Der neue Weg ist gelöscht.', 'The new path is erased.'), L('Alles beginnt wieder bei null.', 'Everything starts again from zero.'), L('Der alte Weg war nie schwächer.', 'The old path was never weaker.')], why: L('Gelerntes verschwindet nicht durch einen Rückfall.', 'What has been learned is not erased by a relapse.') },
  { q: L('Warum kann ein alter Auslöser auch lange Zeit später noch ein Verlangen wecken?', 'Why can an old cue still trigger a craving long afterwards?'), right: L('Die alte Verknüpfung wird schwächer, verschwindet aber oft nicht ganz.', 'The old link gets weaker but often does not vanish completely.'), wrong: [L('Weil man nie etwas Neues lernen kann.', 'Because nothing new can ever be learned.'), L('Weil Auslöser jede Woche stärker werden, auch ohne Handlung.', 'Because cues get stronger every week even without the action.'), L('Weil man charakterlos ist.', 'Because one has no character.')], why: L('Darum lohnt es sich, auf Auslöser zu achten und Unterstützung zu behalten.', 'That is why it helps to watch out for cues and to keep support.') },
];

const DOPA: readonly Pair[] = [
  { q: L('Was melden Dopamin-Nervenzellen nach heutigem Wissen vor allem?', 'What do dopamine nerve cells mainly report, as far as we know today?'), right: L('den Unterschied zwischen dem Erwarteten und dem, was kommt', 'the difference between what was expected and what happens'), wrong: [L('wie glücklich man insgesamt ist', 'how happy you are overall'), L('wie müde man ist', 'how tired you are'), L('die Körpertemperatur', 'the body temperature')], why: L('Dopamin ist kein „Glückshormon“. Wie weit das Modell Sucht erklärt, ist umstritten.', 'Dopamine is not a “happiness hormone”. How far the model explains addiction is disputed.') },
  { q: L('Die Belohnung kommt immer und ist längst erwartet. Wie groß ist die Überraschung, wenn sie kommt?', 'The reward always comes and has long been expected. How big is the surprise when it comes?'), right: L('fast null', 'almost zero'), wrong: [L('so groß wie beim ersten Mal', 'as big as the first time'), L('doppelt so groß wie beim ersten Mal', 'twice as big as the first time'), L('immer genau 1', 'always exactly 1')], why: L('Überraschung = Belohnung − Erwartung. Ist die Erwartung fast 1, bleibt fast nichts übrig.', 'Surprise = reward − expectation. If the expectation is almost 1, hardly anything remains.') },
];

const grouped = (x: number) => groupThousands(String(x));

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pic ? { pic: p.pic } : undefined);
  };
  switch (kind) {
    case 'glied': {
      const s = SCENES[(round + 1) % SCENES.length]!;
      return choice(
        L(`Welches Glied der Schleife ist das? „${s.text.de}“`, `Which link of the loop is this? “${s.text.en}”`),
        LINKS[s.link]!,
        LINKS.filter((_, i) => i !== s.link),
        L('Reihenfolge: Auslöser, Verlangen, Handlung, Erleichterung.', 'Order: cue, craving, action, relief.'),
        { link: s.link },
        { pic: 'phone' },
      );
    }
    case 'art':
      return ask(KIND_PAIRS);
    case 'zeichen':
      return ask(SIGN);
    case 'gewoehnung':
      return ask(HAB);
    case 'hilfe':
      return ask(HELPS);
    case 'wege':
      return ask(PATHS);
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Sucht entsteht durch viele Einflüsse: Lernen, Gehirn und Lebensumstände. Hilfe ist möglich.', 'Addiction has many influences: learning, the brain and circumstances. Help is possible.'));
    case 'erwartung': {
      const n = pick(r, [1, 2, 3, 4, 5]);
      const x = expectation('immer', n);
      return numeric(
        L(`Modell: Die Erwartung V beginnt bei 0. Nach jedem Durchgang mit Belohnung kommt 0,2 · (1 − V) dazu. Wie groß ist V nach ${n} ${n === 1 ? 'Durchgang' : 'Durchgängen'}? (zwei Nachkommastellen)`, `Model: the expectation V starts at 0. After each rewarded trial 0.2 × (1 − V) is added. How large is V after ${n} ${n === 1 ? 'trial' : 'trials'}? (two decimals)`),
        x,
        0.006,
        '',
        L(`Es bleibt jedes Mal das 0,8-Fache vom Rest: V = 1 − 0,8^${n} = ${num(x, 'de', 2)}`, `Each time 0.8 of the rest remains: V = 1 − 0.8^${n} = ${num(x, 'en', 2)}`),
        { n },
      );
    }
    case 'ueberraschung': {
      const e = pick(r, [0.2, 0.36, 0.5, 0.67, 0.75, 0.9]);
      const comes = r() < 0.5;
      const x = (comes ? 1 : 0) - e;
      return numeric(
        L(`Überraschung = Belohnung − Erwartung. Die Erwartung ist ${num(e, 'de', 2)}. ${comes ? 'Die Belohnung (1) kommt.' : 'Die Belohnung bleibt aus (0).'} Wie groß ist die Überraschung?`, `Surprise = reward − expectation. The expectation is ${num(e, 'en', 2)}. ${comes ? 'The reward (1) arrives.' : 'The reward stays away (0).'} How large is the surprise?`),
        x,
        0.006,
        '',
        L(`${comes ? 1 : 0} − ${num(e, 'de', 2)} = ${num(x, 'de', 2)}`, `${comes ? 1 : 0} − ${num(e, 'en', 2)} = ${num(x, 'en', 2)}`),
        { e, r: comes ? 1 : 0 },
      );
    }
    case 'automat': {
      const n = pick(r, [200, 500, 1000, 2000]);
      const q = pick(r, [80, 85, 90, 95]);
      const x = meanLoss(n, q);
      return numeric(
        L(`Modell-Automat: Einsatz 1 Punkt je Runde, im Mittel kommen ${q} % zurück. Wie viele Punkte gehen nach ${grouped(n)} Runden im Mittel verloren?`, `Model machine: stake 1 point per round, on average ${q} % comes back. How many points are lost on average after ${grouped(n)} rounds?`),
        x,
        0,
        '',
        L(`Je Runde fehlen ${100 - q} %: ${grouped(n)} · ${num((100 - q) / 100, 'de', 2)} = ${x}`, `Each round ${100 - q} % is missing: ${grouped(n)} × ${num((100 - q) / 100, 'en', 2)} = ${x}`),
        { n, q },
        { pic: 'slot' },
      );
    }
    case 'zurueck': {
      const n = pick(r, [200, 300, 400, 500]);
      const q = pick(r, [60, 70, 80, 90]);
      const x = (n * q) / 100;
      return numeric(
        L(`Jemand setzt ${n}-mal 1 Spielpunkt ein, die Auszahlungsquote ist ${q} %. Wie viele Punkte kommen im Mittel zurück?`, `Someone stakes 1 point ${n} times, the payout rate is ${q} %. How many points come back on average?`),
        x,
        0,
        '',
        L(`${n} · ${num(q / 100, 'de', 2)} = ${x}. Das ist weniger als der Einsatz von ${n} Punkten.`, `${n} × ${num(q / 100, 'en', 2)} = ${x}. This is less than the ${n} points staked.`),
        { n, q },
        { pic: 'slot' },
      );
    }
    case 'abgrenzung':
      return ask(DIFF);
    case 'rueckfall':
      return ask(RELAPSE);
    case 'dopamin':
      return ask(DOPA);
  }
});
