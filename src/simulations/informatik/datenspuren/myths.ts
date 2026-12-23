/**
 * Sechs Irrtümer mit einem Gegenbeispiel, das aus den Daten der Simulation
 * gerechnet wird.
 */
import { fill } from '../../../sim-core/info';
import { AD_DOMAIN, EVENTS, PEOPLE, SITES } from './data';
import { AWAY, copiesLeft, COPIES, kValue, matching, summary, track, type Levels } from './model';
import { txt, type Txt } from './model-text';

export const MYTHS = 6;

export interface Myth {
  claim: Txt;
  short: Txt;
  truth: Txt;
  /** Falsche Antworten für die Aufgabe „Was stimmt?“. */
  wrong: readonly Txt[];
}

export const MYTH_TEXTS: readonly Myth[] = [
  { claim: txt('„Ohne Namen heißt anonym.“', '“Without a name means anonymous.”'), short: txt('Ohne Namen = anonym?', 'No name = anonymous?'), truth: txt('Aus wenigen Merkmalen zusammen kann eine Person wieder erkennbar werden.', 'A few details together can make a person recognisable again.'), wrong: [txt('Ja, ohne Namen kann niemand mehr herausfinden, wer es war.', 'Yes, without a name nobody can find out who it was.'), txt('Nur Namen und Telefonnummern verraten eine Person.', 'Only names and phone numbers give a person away.')] },
  { claim: txt('„Ich habe nichts zu verbergen.“', '“I have nothing to hide.”'), short: txt('Nichts zu verbergen?', 'Nothing to hide?'), truth: txt('Auch Alltägliches verrät etwas, zum Beispiel, wann die Wohnung leer ist. Privates zu schützen ist kein Zeichen von Schuld.', 'Everyday things reveal something too, such as when a home is empty. Protecting private life is no sign of guilt.'), wrong: [txt('Stimmt: Wer nichts Verbotenes tut, braucht keinen Datenschutz.', 'True: who does nothing forbidden needs no data protection.'), txt('Daten über einen Tagesablauf sagen nichts über eine Person aus.', 'Data about a day say nothing about a person.')] },
  { claim: txt('„Ein privates Fenster macht unsichtbar.“', '“A private window makes you invisible.”'), short: txt('Privates Fenster = unsichtbar?', 'Private window = invisible?'), truth: txt('Es räumt nur den eigenen Browser auf. Seiten, Werbedienst und Netzbetreiber sehen die Besuche trotzdem.', 'It only tidies up your own browser. Sites, ad service and network operator still see the visits.'), wrong: [txt('Ja, im privaten Fenster sieht niemand, was man tut.', 'Yes, in a private window nobody sees what you do.'), txt('Es verbirgt auch die eigene Netzadresse vor allen Seiten.', 'It also hides your network address from all sites.')] },
  { claim: txt('„Eine einzelne Angabe verrät nichts, also auch nicht viele.“', '“One detail reveals nothing, so many do not either.”'), short: txt('Einzeln harmlos = harmlos?', 'Harmless alone = harmless?'), truth: txt('Jede Angabe allein passt zu mehreren. Zusammen bleibt nur eine Person.', 'Each detail alone fits several people. Together only one remains.'), wrong: [txt('Stimmt: Harmloses bleibt harmlos, auch wenn man es sammelt.', 'True: harmless stays harmless even when collected.'), txt('Nur eine einzige geheime Angabe kann jemanden verraten.', 'Only a single secret detail can give someone away.')] },
  { claim: txt('„Gelöscht ist überall gelöscht.“', '“Deleted means deleted everywhere.”'), short: txt('Gelöscht = überall weg?', 'Deleted = gone everywhere?'), truth: txt('Löschen wirkt nur dort, wo man löscht. Sicherungen, Chats und weitergeleitete Kopien bleiben.', 'Deleting only works where you delete. Backups, chats and forwarded copies remain.'), wrong: [txt('Ja, beim Löschen verschwinden automatisch alle Kopien.', 'Yes, deleting automatically removes all copies.'), txt('Weitergeleitete Bilder löschen sich nach einem Tag selbst.', 'Forwarded pictures delete themselves after a day.')] },
  { claim: txt('„Mit Einwilligung ist alles erlaubt.“', '“With consent everything is allowed.”'), short: txt('Einwilligung = alles erlaubt?', 'Consent = anything goes?'), truth: txt('Eine Einwilligung gilt nur für das, wozu sie gegeben wurde, muss freiwillig sein und kann widerrufen werden.', 'Consent covers only what it was given for, must be voluntary and can be withdrawn.'), wrong: [txt('Ja, nach einem Ja darf der Anbieter alles mit den Daten machen.', 'Yes, after a yes the provider may do anything with the data.'), txt('Eine Einwilligung kann man nie zurücknehmen.', 'Consent can never be withdrawn.')] },
];

const FULL: Levels = { plz: '5', birth: 'd', sex: true };

/** Zeilen des Gegenbeispiels in beiden Sprachen. */
export function mythLines(n: number, lang: 'de' | 'en', hidden = false): string[] {
  const q = (x: number | string) => (hidden ? '?' : String(x));
  const t = (de: string, en: string, vars: Record<string, string | number> = {}) => fill(lang === 'de' ? de : en, vars);
  const amira = PEOPLE[0]!;
  switch (n) {
    case 1:
      return [
        t('In der Befragung steht kein Name, aber PLZ, Geburtsdatum und Geschlecht.', 'The survey has no name, but postcode, date of birth and sex.'),
        t('Die Vereinsliste nennt zu {name} genau diese drei Angaben.', 'The club list gives exactly these three details for {name}.', { name: amira.name }),
        t('Passende Zeilen in der Befragung: {k}. Damit ist auch die Antwort bekannt.', 'Matching rows in the survey: {k}. So the answer is known too.', { k: q(matching(amira, FULL).length) }),
      ];
    case 2:
      return [
        t('Aus {n} Spuren eines Tages entsteht ein Bild von Kims Leben.', '{n} traces of one day give a picture of Kim’s life.', { n: EVENTS.length }),
        t('Zwischen {from} und {to} war Kim offenbar nicht zu Hause.', 'Between {from} and {to} Kim was apparently not at home.', { from: q(AWAY.from), to: q(AWAY.to) }),
        t('Wer das weiß, weiß auch, wann man ungestört vor der Tür stehen könnte.', 'Whoever knows this also knows when nobody would notice at the door.'),
      ];
    case 3: {
      const s = summary(track({ cookies: true, privateWindow: true, clear: false, blocker: false }));
      return [
        t('Die letzten drei der {n} Besuche laufen in einem privaten Fenster.', 'The last three of the {n} visits run in a private window.', { n: SITES.length }),
        t('{dom} erfährt trotzdem von {seen} Besuchen.', '{dom} still learns of {seen} visits.', { dom: AD_DOMAIN, seen: q(s.seen) }),
        t('Adresse und Browsermerkmale sind gleich geblieben, die Seiten sehen dich auch.', 'Address and browser features are unchanged, and the sites see you too.'),
      ];
    }
    case 4:
      return [
        t('Nur PLZ: passende Zeilen {a}.', 'Postcode only: matching rows {a}.', { a: q(matching(amira, { plz: '5', birth: '0', sex: false }).length) }),
        t('Nur Geschlecht: {a}. Nur Geburtsdatum: {b}.', 'Sex only: {a}. Date of birth only: {b}.', { a: q(matching(amira, { plz: '0', birth: '0', sex: true }).length), b: q(matching(amira, { plz: '0', birth: 'd', sex: false }).length) }),
        t('Alle drei zusammen: {a}.', 'All three together: {a}.', { a: q(matching(amira, FULL).length) }),
      ];
    case 5:
      return [
        t('Ein Foto liegt an {n} Stellen, etwa in der Sicherung und in Chats.', 'A photo lies in {n} places, such as the backup and in chats.', { n: COPIES.length }),
        t('Du löschst es auf deinem Handy.', 'You delete it on your phone.'),
        t('Kopien, die noch da sind: {k}.', 'Copies still there: {k}.', { k: q(copiesLeft()) }),
      ];
    default:
      return [
        t('Du erlaubst einer App, dir einen Newsletter zu schicken.', 'You allow an app to send you a newsletter.'),
        t('Die App verkauft die Adresse an andere Firmen.', 'The app sells the address to other companies.'),
        t('Das war nicht erlaubt: Die Einwilligung galt nur dem Newsletter.', 'That was not allowed: the consent was only for the newsletter.'),
      ];
  }
}

/** k der Tabelle mit allen drei Merkmalen; für den Hinweis in Irrtum 1. */
export const fullK = (): number => kValue(FULL);
