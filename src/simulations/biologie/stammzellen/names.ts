/** Namen und kurze Texte (zweisprachig). */
import { L, type BiText } from '../../../sim-core/bio';
import type { Animal, Cut, Goal, Potency, Stage, Start, Value } from './model';

export const STAGE: Record<Stage, BiText> = {
  zygote: L('Befruchtete Eizelle (Zygote)', 'Fertilised egg (zygote)'),
  zwei: L('2-Zell-Stadium', '2-cell stage'),
  vier: L('4-Zell-Stadium', '4-cell stage'),
  acht: L('8-Zell-Stadium', '8-cell stage'),
  morula: L('Morula („Maulbeerkeim“)', 'Morula (“mulberry”)'),
  blasto: L('Blastozyste (Bläschenkeim)', 'Blastocyst'),
  einnistung: L('Einnistung', 'Implantation'),
  blaetter: L('Drei Keimblätter', 'Three germ layers'),
};

export const STAGE_TEXT: Record<Stage, BiText> = {
  zygote: L('Eine einzige Zelle in einer Hülle. Aus ihr kann ein ganzer Mensch mit Mutterkuchen entstehen.', 'A single cell inside a coat. A whole human with placenta can develop from it.'),
  zwei: L('Die Zelle hat sich geteilt. Dabei wächst der Keim nicht: Die Zellen werden kleiner.', 'The cell has divided. The embryo does not grow: the cells become smaller.'),
  vier: L('Jede Zelle hat dasselbe Erbgut. Noch sehen alle gleich aus.', 'Every cell has the same genetic material. They still all look alike.'),
  acht: L('Nach dem Lehrbuch kann bis etwa hier noch jede einzelne Zelle ein ganzes Lebewesen bilden.', 'According to textbooks, up to about here each single cell can still form a whole organism.'),
  morula: L('Ein dichter Zellhaufen. Die Zellen rücken eng zusammen.', 'A compact ball of cells. The cells move close together.'),
  blasto: L('Ein Bläschen: außen eine Zellschicht (später Teil des Mutterkuchens), innen die innere Zellmasse. Aus ihr entsteht der Embryo.', 'A hollow ball: an outer layer of cells (later part of the placenta) and the inner cell mass. The embryo develops from the latter.'),
  einnistung: L('Die Blastozyste nistet sich in die Schleimhaut der Gebärmutter ein.', 'The blastocyst implants into the lining of the womb.'),
  blaetter: L('In der 3. Woche bilden sich drei Zellschichten. Aus jeder entstehen bestimmte Gewebe.', 'In week 3 three layers of cells form. Each gives rise to certain tissues.'),
};

export const POT: Record<Potency, BiText> = {
  toti: L('totipotent', 'totipotent'),
  pluri: L('pluripotent', 'pluripotent'),
  multi: L('multipotent', 'multipotent'),
  uni: L('unipotent', 'unipotent'),
  spez: L('spezialisiert', 'specialised'),
};

export const POT_TEXT: Record<Potency, BiText> = {
  toti: L('Kann alle Zellen bilden, auch den Anteil für den Mutterkuchen.', 'Can form all cells, including the part for the placenta.'),
  pluri: L('Kann alle Zellen des Körpers bilden, aber allein keinen ganzen Menschen.', 'Can form all cells of the body, but not a whole human on its own.'),
  multi: L('Kann mehrere Zelltypen einer Gruppe bilden, hier nur Blutzellen.', 'Can form several cell types of one family, here only blood cells.'),
  uni: L('Kann sich erneuern und bildet nur einen Zelltyp.', 'Can renew itself and forms only one cell type.'),
  spez: L('Ist keine Stammzelle. Im natürlichen Verlauf bleibt sie, was sie ist.', 'Is not a stem cell. Naturally it stays what it is.'),
};

export const START: Record<Start, BiText> = {
  zygote: L('Zygote', 'Zygote'),
  es: L('Embryonale Stammzelle', 'Embryonic stem cell'),
  blut: L('Blutstammzelle', 'Blood stem cell'),
  hautsz: L('Hautstammzelle', 'Skin stem cell'),
  koerper: L('Nervenzelle', 'Nerve cell'),
};

export const GOAL: Record<Goal, BiText> = {
  mutterkuchen: L('Mutterkuchen', 'Placenta'),
  nerv: L('Nervenzelle', 'Nerve cell'),
  muskel: L('Muskelfaser', 'Muscle fibre'),
  darm: L('Darmzelle', 'Gut cell'),
  rot: L('rote Blutzelle', 'red blood cell'),
  weiss: L('weiße Blutzelle', 'white blood cell'),
  platt: L('Blutplättchen', 'platelet'),
  haut: L('Hautzelle', 'skin cell'),
};

export const ANIMAL: Record<Animal, BiText> = {
  planarie: L('Planarie', 'Planarian'),
  axolotl: L('Axolotl', 'Axolotl'),
  haut: L('Mensch: Haut', 'Human: skin'),
};

export const CUT: Record<Cut, BiText> = {
  quer: L('quer', 'across'),
  laengs: L('längs', 'lengthwise'),
  drei: L('in drei Stücke', 'into three pieces'),
};

export const VALUE: Record<Value, BiText> = {
  schutz: L('Schutz des Embryos', 'Protecting the embryo'),
  helfen: L('Heilen und Helfen', 'Healing and helping'),
  freiheit: L('Freiheit der Forschung', 'Freedom of research'),
  ehrlich: L('Ehrliche Begründung', 'Honest reasoning'),
};

export const ARGUMENTS: readonly BiText[] = [
  L('„Ein menschlicher Embryo hat von Anfang an Würde. Er darf nicht für andere Zwecke zerstört werden.“', '“A human embryo has dignity from the start. It must not be destroyed for other purposes.”'),
  L('„Eine Blastozyste hat noch kein Nervensystem und spürt nichts. Deshalb wiegt ihr Schutz weniger.“', '“A blastocyst has no nervous system yet and feels nothing. So its protection weighs less.”'),
  L('„Die Forschung kann helfen, Krankheiten zu verstehen und eines Tages vielleicht zu behandeln.“', '“Research can help to understand diseases and perhaps treat them one day.”'),
  L('„Übrige Embryonen aus künstlichen Befruchtungen werden sonst irgendwann verworfen.“', '“Spare embryos from in-vitro fertilisation will otherwise be discarded at some point.”'),
  L('„Man darf Kranken keine Heilung versprechen, die noch nicht belegt ist.“', '“Sick people must not be promised cures that are not yet proven.”'),
  L('„Die Gewinnung verbieten, aber die Einfuhr erlauben: Das passt nicht zusammen.“', '“Banning derivation but allowing imports: that does not fit together.”'),
];

/** Rechtslage in Deutschland (Stand Januar 2027), nur Belegtes */
export const LAW: readonly BiText[] = [
  L('Aus Embryonen Stammzellen zu gewinnen, ist verboten (Embryonenschutzgesetz).', 'Deriving stem cells from embryos is banned (Embryo Protection Act).'),
  L('Einfuhr und Verwendung embryonaler Stammzellen sind grundsätzlich verboten.', 'Importing and using embryonic stem cells is banned in principle.'),
  L('Ausnahme: Forschung mit Genehmigung des Robert Koch-Instituts und nur mit Zellen, die vor dem 1. Mai 2007 gewonnen wurden (§ 4 Stammzellgesetz).', 'Exception: research approved by the Robert Koch Institute, and only with cells derived before 1 May 2007 (section 4 Stem Cell Act).'),
  L('Über eine Reform wird diskutiert. Eine beschlossene Änderung ist nicht bekannt.', 'A reform is being discussed. No adopted change is known.'),
];
