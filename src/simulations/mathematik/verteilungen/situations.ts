/**
 * Situationen der Ansicht „Welche passt?“: Was wird gefragt, welche Verteilung
 * passt und unter welchen Voraussetzungen.
 */
import { L, type Txt } from './common';
import type { ImageKey } from './tiles';

/** 1 Binomial, 2 Poisson, 3 hypergeometrisch, 4 geometrisch, 5 exponential */
export type DistNo = 1 | 2 | 3 | 4 | 5;

export interface Situation {
  id: string;
  name: Txt;
  text: Txt;
  dist: DistNo;
  /** Entscheidungsweg in Worten */
  why: Txt;
  /** Voraussetzungen des Modells */
  needs: Txt;
  /** wann es nicht passt */
  fails: Txt;
  photo: ImageKey;
  second: ImageKey;
}

export const SITUATION_LIST: readonly Situation[] = [
  {
    id: 'muenze', name: L('Münzserie', 'Coin series'), dist: 1,
    text: L('Eine Münze wird 20-mal geworfen. Wie oft kommt „Kopf“?', 'A coin is tossed 20 times. How often does “heads” come up?'),
    why: L('Feste Zahl n = 20, jeder Wurf mit gleichem p, unabhängig.', 'Fixed number n = 20, every toss with the same p, independent.'),
    needs: L('Zwei Ausgänge je Versuch, gleiches p, Unabhängigkeit.', 'Two outcomes per trial, same p, independence.'),
    fails: L('Nicht, wenn sich p während der Serie ändert.', 'Not if p changes during the series.'),
    photo: 'muenze', second: 'handzaehler',
  },
  {
    id: 'hotline', name: L('Hotline', 'Helpline'), dist: 2,
    text: L('Wie viele Anrufe gehen in der nächsten Minute ein?', 'How many calls arrive in the next minute?'),
    why: L('Ereignisse werden in einem Zeitraum gezählt; es gibt kein festes n.', 'Events are counted in a period of time; there is no fixed n.'),
    needs: L('Unabhängige Ereignisse, gleichbleibende Rate, keine zwei gleichzeitig.', 'Independent events, constant rate, never two at once.'),
    fails: L('Nicht zur Mittagsspitze oder wenn eine Meldung viele Anrufe auslöst.', 'Not at lunchtime peaks or when one piece of news triggers many calls.'),
    photo: 'headset', second: 'wanduhr',
  },
  {
    id: 'karten', name: L('Kartenspiel', 'Card game'), dist: 3,
    text: L('5 aus 32 Karten ziehen, nicht zurücklegen: Wie viele Asse sind dabei?', 'Draw 5 of 32 cards without replacing: how many aces are among them?'),
    why: L('Feste Zahl n = 5 Züge, aber ohne Zurücklegen aus kleiner Menge.', 'Fixed number n = 5 draws, but without replacement from a small set.'),
    needs: L('Jede Auswahl von 5 Karten ist gleich wahrscheinlich.', 'Every selection of 5 cards is equally likely.'),
    fails: L('Wird jede Karte zurückgelegt und gemischt, ist es binomial.', 'If each card is put back and shuffled, it is binomial.'),
    photo: 'karten', second: 'holzkiste',
  },
  {
    id: 'sechs', name: L('Erste Sechs', 'First six'), dist: 4,
    text: L('Es wird gewürfelt, bis die erste Sechs kommt. Beim wievielten Wurf?', 'A die is rolled until the first six. On which roll does it happen?'),
    why: L('Keine feste Zahl von Versuchen: Man wartet auf den ersten Treffer.', 'No fixed number of trials: we wait for the first hit.'),
    needs: L('Unabhängige Versuche mit gleichem p.', 'Independent trials with the same p.'),
    fails: L('Nicht, wenn ohne Zurücklegen gezogen wird.', 'Not when drawing without replacement.'),
    photo: 'wuerfel', second: 'sanduhr',
  },
  {
    id: 'bus', name: L('Nächster Anruf', 'Next call'), dist: 5,
    text: L('Wie lange dauert es bis zum nächsten Anruf? (Anrufe völlig zufällig)', 'How long until the next call? (calls completely random)'),
    why: L('Gemessen wird eine Zeit (stetig) bis zum nächsten Ereignis.', 'A time (continuous) until the next event is measured.'),
    needs: L('Ereignisse unabhängig und mit konstanter Rate.', 'Events independent and at a constant rate.'),
    fails: L('Bei festem Fahrplan (Bus alle 10 Minuten) gilt etwas anderes.', 'With a fixed timetable (a bus every 10 minutes) something else holds.'),
    photo: 'handy', second: 'stoppuhr',
  },
  {
    id: 'rosinen', name: L('Rosinenkuchen', 'Raisin cake'), dist: 2,
    text: L('Wie viele Rosinen stecken in einem Stück Kuchen?', 'How many raisins are in one slice of cake?'),
    why: L('Zufällig verteilte Punkte in einer Fläche werden gezählt.', 'Randomly scattered points in an area are counted.'),
    needs: L('Gut gerührter Teig, Rosinen unabhängig voneinander.', 'Well mixed dough, raisins independent of each other.'),
    fails: L('Klumpen oder verdrängende Rosinen verletzen das Modell.', 'Clumps or crowding raisins break the model.'),
    photo: 'rosinenkuchen', second: 'brot',
  },
  {
    id: 'flaschen', name: L('Flaschenprüfung', 'Bottle check'), dist: 3,
    text: L('Von 100 Flaschen sind 6 falsch gefüllt. 10 werden geprüft und beiseitegestellt.', 'Six of 100 bottles are filled wrongly. Ten are checked and set aside.'),
    why: L('Stichprobe ohne Zurücklegen: Der Anteil ändert sich mit jedem Zug.', 'Sampling without replacement: the proportion changes with every draw.'),
    needs: L('Zufällige Auswahl aus einer bekannten, festen Menge.', 'Random choice from a known, fixed lot.'),
    fails: L('Bei sehr großer Lieferung ist binomial eine gute Näherung.', 'For a very large lot, the binomial is a good approximation.'),
    photo: 'abfuellanlage', second: 'messschieber',
  },
  {
    id: 'lampen', name: L('Bauteil-Lebensdauer', 'Component lifetime'), dist: 5,
    text: L('Wie lange läuft eine Schaltung ohne Alterung bis zum ersten Ausfall?', 'How long does a circuit without ageing run until it first fails?'),
    why: L('Stetige Lebensdauer mit konstanter Ausfallrate.', 'A continuous lifetime with constant failure rate.'),
    needs: L('Die Ausfallrate hängt nicht vom Alter ab.', 'The failure rate does not depend on age.'),
    fails: L('Teile, die verschleißen (Glühlampe, Lager), altern.', 'Parts that wear out (filament bulb, bearing) age.'),
    photo: 'chip', second: 'rauchmelder',
  },
  {
    id: 'keimen', name: L('Keimtest', 'Germination test'), dist: 1,
    text: L('Von 50 gesäten Körnern: Wie viele keimen? (jedes mit 80 %)', 'Of 50 sown seeds: how many germinate? (each with 80 %)'),
    why: L('Feste Zahl n = 50 unabhängiger Versuche mit p = 0,8.', 'Fixed number n = 50 of independent trials with p = 0.8.'),
    needs: L('Körner unabhängig, alle mit demselben p.', 'Seeds independent, all with the same p.'),
    fails: L('Nicht, wenn eine Schale zu nass war und alle zusammen ausfallen.', 'Not if one tray was too wet and all fail together.'),
    photo: 'keimschale', second: 'leinsamen',
  },
  {
    id: 'zuschauer', name: L('Erster Kopf', 'First heads'), dist: 4,
    text: L('Wie viele Münzwürfe braucht man, bis erstmals „Kopf“ fällt?', 'How many coin tosses until “heads” first appears?'),
    why: L('Warten auf den ersten Treffer in einer Bernoulli-Kette.', 'Waiting for the first hit in a Bernoulli chain.'),
    needs: L('Unabhängige Würfe mit gleichem p.', 'Independent tosses with the same p.'),
    fails: L('Man zählt nicht Fehlwürfe und Versuche durcheinander.', 'Do not mix up counting misses and trials.'),
    photo: 'muenze', second: 'sanduhr',
  },
];
