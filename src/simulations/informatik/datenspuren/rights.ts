/**
 * Grundsätze der Datenschutz-Grundverordnung in einfachen Worten und zwölf
 * Fälle dazu. Entwurf zur Einführung, keine Rechtsberatung. Alle Fälle sind
 * erfunden.
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from './model-text';

export type PrincipleId = 'zweck' | 'sparsam' | 'einwilligung' | 'auskunft' | 'berichtigung' | 'loeschung' | 'besonders' | 'bild';

export interface Principle {
  id: PrincipleId;
  name: Txt;
  /** In einfachen Worten. */
  plain: Txt;
  /** Wo es steht (Orientierung). */
  where: string;
}

export const PRINCIPLES: readonly Principle[] = [
  { id: 'zweck', name: txt('Zweckbindung', 'Purpose limitation'), plain: txt('Daten dürfen nur für den Zweck genutzt werden, für den sie erhoben wurden.', 'Data may only be used for the purpose they were collected for.'), where: 'DSGVO Art. 5' },
  { id: 'sparsam', name: txt('Datenminimierung', 'Data minimisation'), plain: txt('Nur so viele Daten wie für den Zweck nötig.', 'Only as much data as the purpose needs.'), where: 'DSGVO Art. 5' },
  { id: 'einwilligung', name: txt('Einwilligung', 'Consent'), plain: txt('Freiwillig, für einen klaren Zweck, verständlich erklärt und jederzeit widerrufbar.', 'Freely given, for a clear purpose, explained plainly and revocable at any time.'), where: 'DSGVO Art. 7' },
  { id: 'auskunft', name: txt('Auskunft', 'Right of access'), plain: txt('Du darfst erfahren, welche Daten über dich gespeichert sind.', 'You may find out which data about you are stored.'), where: 'DSGVO Art. 15' },
  { id: 'berichtigung', name: txt('Berichtigung', 'Rectification'), plain: txt('Falsche Daten müssen berichtigt werden.', 'Wrong data must be corrected.'), where: 'DSGVO Art. 16' },
  { id: 'loeschung', name: txt('Löschung', 'Erasure'), plain: txt('Du kannst Löschung verlangen. Es gibt Ausnahmen, etwa Pflichten zum Aufbewahren.', 'You can ask for erasure. There are exceptions, such as duties to keep records.'), where: 'DSGVO Art. 17' },
  { id: 'besonders', name: txt('Besondere Kategorien', 'Special categories'), plain: txt('Etwa Angaben zu Gesundheit, Religion oder Herkunft sind besonders geschützt.', 'For example health, religion or ethnic origin are specially protected.'), where: 'DSGVO Art. 9' },
  { id: 'bild', name: txt('Recht am eigenen Bild', 'Right to one’s own picture'), plain: txt('Bilder von Menschen darf man in der Regel nur mit ihrer Erlaubnis veröffentlichen.', 'As a rule, pictures of people may only be published with their permission.'), where: 'KunstUrhG § 22' },
];

export const principle = (id: PrincipleId): Principle => PRINCIPLES.find((p) => p.id === id)!;

export interface Case {
  text: Txt;
  right: PrincipleId;
  why: Txt;
}

export const CASES: readonly Case[] = [
  { text: txt('Eine Schule fragt Telefonnummern für Notfälle ab. Ein Jahr später nutzt jemand die Liste, um Werbung für ein Fest zu verschicken.', 'A school collects phone numbers for emergencies. A year later someone uses the list to send advertising for a party.'), right: 'zweck', why: txt('Die Nummern wurden für Notfälle erhoben. Werbung ist ein anderer Zweck.', 'The numbers were collected for emergencies. Advertising is another purpose.') },
  { text: txt('Ein Online-Spiel will beim Anlegen eines Kontos die Wohnadresse und das Geburtsdatum, obwohl nur ein Spielname nötig wäre.', 'An online game asks for home address and date of birth when creating an account, although a player name would be enough.'), right: 'sparsam', why: txt('Für den Zweck reicht weniger. Mehr abzufragen ist in der Regel nicht erlaubt.', 'Less is enough for the purpose. Asking for more is as a rule not allowed.') },
  { text: txt('Ein Kästchen „Ich möchte den Newsletter“ ist schon angekreuzt. Wer nichts tut, hat angeblich zugestimmt.', 'A box “I want the newsletter” is already ticked. Whoever does nothing has supposedly agreed.'), right: 'einwilligung', why: txt('Zustimmen muss man durch eigenes Handeln. Ein vorausgefülltes Kästchen reicht nicht.', 'Consent needs an active step. A pre-ticked box is not enough.') },
  { text: txt('Mika möchte wissen, was ein Verein über Mika gespeichert hat.', 'Mika wants to know what a club has stored about Mika.'), right: 'auskunft', why: txt('Der Verein muss Auskunft geben, in der Regel innerhalb eines Monats.', 'The club has to give the information, as a rule within one month.') },
  { text: txt('In der Kundendatei steht ein falsches Geburtsjahr, dadurch gelten falsche Preise.', 'The customer file has a wrong year of birth, so wrong prices apply.'), right: 'berichtigung', why: txt('Falsche Daten müssen auf Verlangen berichtigt werden.', 'Wrong data must be corrected on request.') },
  { text: txt('Yara hat ein Konto gekündigt und will, dass das alte Profil verschwindet.', 'Yara has closed an account and wants the old profile to disappear.'), right: 'loeschung', why: txt('Yara kann Löschung verlangen. Rechnungen darf der Anbieter trotzdem noch aufbewahren.', 'Yara can ask for erasure. The provider may still keep invoices.') },
  { text: txt('Ein Fragebogen der Klasse fragt, welcher Religion die Familie angehört.', 'A class questionnaire asks which religion the family belongs to.'), right: 'besonders', why: txt('Religion gehört zu den besonders geschützten Angaben. Dafür braucht es strenge Gründe, meist eine ausdrückliche Einwilligung.', 'Religion is specially protected. It needs strict grounds, usually explicit consent.') },
  { text: txt('Ein Foto von der Klassenfahrt, auf dem Lea gut zu erkennen ist, soll auf eine öffentliche Seite.', 'A class-trip photo on which Lea is clearly recognisable is to go on a public page.'), right: 'bild', why: txt('Ohne Erlaubnis in der Regel nicht, bei Kindern braucht es auch die Eltern.', 'As a rule not without permission; for children the parents are needed as well.') },
  { text: txt('Eine App erklärt nur in langem Kleingedruckten, dass sie Standorte verkauft. Ein einziger Knopf „Alles annehmen“ ist sichtbar.', 'An app explains only in long small print that it sells location data. Only one button “Accept all” is visible.'), right: 'einwilligung', why: txt('Zustimmung zählt nur, wenn man versteht, wozu man ja sagt, und auch nein sagen kann.', 'Consent only counts if you understand what you agree to and can also say no.') },
  { text: txt('Ein Sportverein meldet Messwerte von Puls und Herz an eine Versicherung.', 'A sports club reports pulse and heart readings to an insurance company.'), right: 'besonders', why: txt('Messwerte zum Körper sind Gesundheitsdaten und besonders geschützt.', 'Body readings are health data and specially protected.') },
  { text: txt('Eine Bibliothek verwendet die Liste der ausgeliehenen Bücher, um Werbung eines Verlags zu schicken.', 'A library uses the list of borrowed books to send a publisher’s advertising.'), right: 'zweck', why: txt('Die Liste dient der Ausleihe. Für Werbung braucht es eine eigene Grundlage.', 'The list is for lending. Advertising needs a ground of its own.') },
  { text: txt('Ein Elternteil möchte, dass ein Video vom Kindergeburtstag aus einer öffentlichen Videoseite entfernt wird.', 'A parent wants a video of a children’s party removed from a public video page.'), right: 'bild', why: txt('Die abgebildeten Kinder haben ein Recht am eigenen Bild. Zusätzlich kann Löschung verlangt werden.', 'The children shown have a right to their own picture. In addition, erasure can be requested.') },
];

export interface CaseChoice {
  /** Vier Grundsätze zur Auswahl. */
  options: PrincipleId[];
  answer: number;
}

/** Vier Antworten zum Fall n (ab 1), immer dieselbe Reihenfolge. */
export function caseOptions(n: number): CaseChoice {
  const i = Math.max(1, Math.min(CASES.length, Math.round(n) || 1)) - 1;
  const c = CASES[i]!;
  const rand = seededRandom(i * 97 + 5);
  const others = PRINCIPLES.map((p) => p.id).filter((id) => id !== c.right);
  const pick: PrincipleId[] = [c.right];
  while (pick.length < 4) pick.push(others.splice(Math.floor(rand() * others.length), 1)[0]!);
  const options = pick.sort((a, b) => PRINCIPLES.findIndex((p) => p.id === a) - PRINCIPLES.findIndex((p) => p.id === b));
  return { options, answer: options.indexOf(c.right) };
}
