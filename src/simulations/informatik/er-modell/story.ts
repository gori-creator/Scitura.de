/**
 * Kurze Beschreibungen, aus denen das ER-Modell entsteht. Markierte Wörter
 * stehen als `[Wort|Ziel]` im Text. Ziele: `e0` Entitätstyp, `a0.1` Attribut 1
 * von Typ 0, `r0` Beziehung, `x0.0` Attribut einer Beziehung, `w` ein Wert.
 */
import { txt, type Txt } from '../../../sim-core/info';
import type { Lang } from './common';

export type Role = 'e' | 'a' | 'r' | 'w';
export const ROLES: readonly Role[] = ['e', 'a', 'r', 'w'];

export const STORIES: Record<string, Txt> = {
  schule: txt(
    'Jede [Klasse|e0] hat einen Namen und einen festen [Raum|a0.1]. Von jedem [Kind|e1] speichert die Schule den Namen und das [Alter|a1.1]. Eine Klasse [hat|r0] viele Kinder. [Ada|w] geht in die 7a. Am Nachmittag gibt es [Kurse|e2] mit einem [Titel|a2.0] und einem Tag, zum Beispiel [Robotik|w]. Kinder [belegen|r1] Kurse und bekommen für jeden belegten Kurs eine [Note|x1.0].',
    'Every [class|e0] has a name and a fixed [room|a0.1]. For every [pupil|e1] the school stores the name and the [age|a1.1]. A class [has|r0] many pupils. [Ada|w] is in 7a. In the afternoon there are [courses|e2] with a [title|a2.0] and a day, for example [Robotics|w]. Pupils [take|r1] courses and get a [mark|x1.0] for every course they take.',
  ),
  bibliothek: txt(
    'Ein [Verlag|e0] hat einen Namen und einen [Ort|a0.1]. Er [veröffentlicht|r0] viele [Bücher|e1]. Zu jedem Buch gehören ein Titel und ein [Jahr|a1.1]. Das Buch [Nachtzug|w] erschien [2019|w]. Die [Leser|e2] haben einen Namen und ein [Alter|a2.1]. Sie [bewerten|r1] Bücher, jede Bewertung hat eine Zahl von [Sternen|x1.0].',
    'A [publisher|e0] has a name and a [town|a0.1]. It [publishes|r0] many [books|e1]. Every book has a title and a [year|a1.1]. The book [NightTrain|w] came out in [2019|w]. The [readers|e2] have a name and an [age|a2.1]. They [rate|r1] books, and every rating has a number of [stars|x1.0].',
  ),
  verein: txt(
    'Jede [Mannschaft|e1] hat einen Namen und spielt in einer [Liga|a1.1]. Die [Trainer|e0] haben einen Namen; man merkt sich, [seit|a0.1] wann sie dabei sind. Ein Trainer [trainiert|r0] genau eine Mannschaft. [Kim|w] trainiert die [Falken|w]. Jedes [Mitglied|e2] hat einen Namen und einen [Jahrgang|a2.1]. Mitglieder [spielen in|r1] einer Mannschaft und tragen dort eine [Nummer|x1.0].',
    'Every [team|e1] has a name and plays in a [league|a1.1]. The [coaches|e0] have a name, and the club notes [since|a0.1] when they have been there. A coach [coaches|r0] exactly one team. [Kim|w] coaches the [Falcons|w]. Every [member|e2] has a name and a [birth year|a2.1]. Members [play in|r1] a team and wear a [number|x1.0] there.',
  ),
  zoo: txt(
    'Ein [Gehege|e0] hat einen Namen und eine [Fläche|a0.1]. Es [beherbergt|r0] mehrere [Tiere|e1]. Jedes Tier hat einen Namen und eine [Art|a1.1]. [Momo|w] lebt im [Teich|w]. Die [Pflegekräfte|e2] haben einen Namen und eine feste [Schicht|a2.1]. Sie [versorgen|r1] Tiere; notiert wird, [seit|x1.0] welchem Jahr.',
    'An [enclosure|e0] has a name and an [area|a0.1]. It [houses|r0] several [animals|e1]. Every animal has a name and a [species|a1.1]. [Momo|w] lives in the [Pond|w]. The [keepers|e2] have a name and a fixed [shift|a2.1]. They [look after|r1] animals; the zoo notes [since|x1.0] which year.',
  ),
};

export interface Mark {
  word: string;
  target: string;
  role: Role;
}
export interface Piece {
  text: string;
  /** Nummer der Markierung, sonst -1. */
  mark: number;
}
export const roleOf = (target: string): Role => (target[0] === 'x' ? 'a' : (target[0] as Role));
/** Zerlegt eine Beschreibung in Textstücke und Markierungen. */
export function readStory(key: string, lang: Lang): { pieces: Piece[]; marks: Mark[] } {
  const pieces: Piece[] = [];
  const marks: Mark[] = [];
  const s = (STORIES[key] ?? STORIES.schule!)[lang];
  let at = 0;
  for (const m of s.matchAll(/\[([^|\]]+)\|([^\]]+)\]/g)) {
    if (m.index > at) pieces.push({ text: s.slice(at, m.index), mark: -1 });
    pieces.push({ text: m[1]!, mark: marks.length });
    marks.push({ word: m[1]!, target: m[2]!, role: roleOf(m[2]!) });
    at = m.index + m[0].length;
  }
  pieces.push({ text: s.slice(at), mark: -1 });
  return { pieces, marks };
}
/** Antworten aus dem Link: je Markierung ein Zeichen, `-` heißt noch offen. */
export function readRoles(raw: string, count: number): (Role | null)[] {
  return Array.from({ length: count }, (_, i) => ROLES.find((r) => r === raw[i]) ?? null);
}
export const writeRoles = (roles: readonly (Role | null)[]): string =>
  roles
    .map((r) => r ?? '-')
    .join('')
    .replace(/-+$/, '');
/** Teile des Diagramms, die schon richtig eingeordnet sind. */
export const foundTargets = (marks: readonly Mark[], roles: readonly (Role | null)[]): Set<string> => new Set(marks.filter((m, i) => roles[i] === m.role && m.role !== 'w').map((m) => m.target));
