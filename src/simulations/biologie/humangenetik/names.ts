/** Namen und Begründungen in beiden Sprachen. */
import { L, type BiText } from '../../../sim-core/bio';
import { isX, marriedIn, type Fall, type Mode, type Pedigree, type Why } from './model';

export const MODE_NAME: Record<Mode, BiText> = {
  ad: L('autosomal-dominant', 'autosomal dominant'),
  ar: L('autosomal-rezessiv', 'autosomal recessive'),
  xd: L('X-chromosomal-dominant', 'X-linked dominant'),
  xr: L('X-chromosomal-rezessiv', 'X-linked recessive'),
};

export const TRAITS: Record<string, BiText> = {
  muko: L('Mukoviszidose', 'cystic fibrosis'),
  kurz: L('Kurzfingrigkeit', 'short fingers'),
  rotgruen: L('Rot-Grün-Sehschwäche', 'red-green colour blindness'),
  albino: L('Albinismus', 'albinism'),
  haemo: L('Hämophilie A', 'haemophilia A'),
  rachitis: L('Vitamin-D-resistente Rachitis', 'vitamin D resistant rickets'),
};

/** Genotyp-Menge als kurzer Text: „Aa“, „A?“, „XᴬX?“ */
export function genoText(set: ReadonlySet<string>, mode: Mode, sex: 'm' | 'f'): string {
  const list = [...set];
  const x = (a: string) => (a === 'A' ? 'Xᴬ' : 'Xᵃ');
  if (isX(mode) && sex === 'm') return list.length > 1 ? 'X?Y' : `${x(list[0]!)}Y`;
  const wrap = (g: string) => (isX(mode) ? x(g[0]!) + x(g[1]!) : g);
  if (list.length === 1) return wrap(list[0]!);
  const has = (g: string) => list.includes(g);
  if (list.length === 2 && has('AA') && has('Aa')) return isX(mode) ? 'XᴬX?' : 'A?';
  if (list.length === 2 && has('Aa') && has('aa')) return isX(mode) ? 'X?Xᵃ' : '?a';
  return isX(mode) ? 'X?X?' : '??';
}

const join = (ids: readonly number[], lang: 'de' | 'en'): string =>
  ids.length < 2 ? String(ids[0]) : `${ids.slice(0, -1).join(', ')} ${lang === 'de' ? 'und' : 'and'} ${ids[ids.length - 1]}`;

/** Warum dieser Erbgang an dieser Stelle scheitert */
export function whyText(why: Why, ped: Pedigree, lang: 'de' | 'en'): string {
  const de = lang === 'de';
  const sex = (id: number) => ped.find((p) => p.id === id)!.sex;
  switch (why.key) {
    case 'domNeu':
      return de
        ? `Kind ${why.child} hat das Merkmal, die Eltern ${join(why.parents, lang)} nicht. Bei dominantem Erbgang müsste mindestens ein Elternteil es haben.`
        : `Child ${why.child} has the trait, parents ${join(why.parents, lang)} do not. With dominant inheritance at least one parent would have to have it.`;
    case 'rezFrei':
      return de
        ? `Die Eltern ${join(why.parents, lang)} haben das Merkmal, Kind ${why.child} nicht. Bei rezessivem Erbgang geben beide nur das Merkmalsallel weiter.`
        : `Parents ${join(why.parents, lang)} have the trait, child ${why.child} does not. With recessive inheritance both pass on only the trait allele.`;
    case 'xrTochter':
      return de
        ? `Tochter ${why.child} hat das Merkmal, Vater ${why.parent} nicht. Sie braucht zwei Xᵃ, eines davon vom Vater. Dann hätte er das Merkmal.`
        : `Daughter ${why.child} has the trait, father ${why.parent} does not. She needs two Xᵃ, one of them from her father. Then he would have the trait.`;
    case 'xrSohn':
      return de
        ? `Mutter ${why.parent} hat das Merkmal, Sohn ${why.child} nicht. Er bekommt sein X von ihr, und beide sind Xᵃ. Er müsste das Merkmal haben.`
        : `Mother ${why.parent} has the trait, son ${why.child} does not. He gets his X from her, and both are Xᵃ. He would have to have the trait.`;
    case 'xdTochter':
      return de
        ? `Vater ${why.parent} hat das Merkmal, Tochter ${why.child} nicht. Jede Tochter bekommt sein X und damit das Allel.`
        : `Father ${why.parent} has the trait, daughter ${why.child} does not. Every daughter gets his X and with it the allele.`;
    case 'xdSohn':
      return de
        ? `Sohn ${why.child} hat das Merkmal, Mutter ${why.parent} nicht. Sein X kommt von ihr, der Vater gibt ihm nur das Y.`
        : `Son ${why.child} has the trait, mother ${why.parent} does not. His X comes from her, his father gives him only the Y.`;
    case 'selten': {
      const p = de ? (sex(why.parent) === 'm' ? 'Er' : 'Sie') : sex(why.parent) === 'm' ? 'He' : 'She';
      return de
        ? `Person ${why.parent} heiratet ein und hat das Merkmal nicht. ${p} trägt das Allel nicht, weil es selten ist. Kind ${why.child} kann es dann nicht zweimal bekommen.`
        : `Person ${why.parent} marries into the family and does not have the trait. ${p} does not carry the allele because it is rare. Then child ${why.child} cannot get it twice.`;
    }
    case 'kette':
      return de
        ? `Für die Personen ${join(why.persons, lang)} gibt es keine Genotypen, die alle zugleich passen.`
        : `There is no set of genotypes that fits persons ${join(why.persons, lang)} at the same time.`;
  }
}

export { marriedIn };

export const FALL_NAME: Record<Fall, BiText> = {
  xx: L('46,XX', '46,XX'),
  xy: L('46,XY', '46,XY'),
  xx21: L('47,XX,+21', '47,XX,+21'),
  xy21: L('47,XY,+21', '47,XY,+21'),
  x: L('45,X', '45,X'),
  xxy: L('47,XXY', '47,XXY'),
};

export const FALL_TEXT: Record<Fall, BiText> = {
  xx: L('46 Chromosomen: 22 Paare Autosomen und zwei X-Chromosomen. Der übliche Satz bei Frauen.', '46 chromosomes: 22 pairs of autosomes and two X chromosomes. The usual set in women.'),
  xy: L('46 Chromosomen: 22 Paare Autosomen, ein X und ein Y. Der übliche Satz bei Männern.', '46 chromosomes: 22 pairs of autosomes, one X and one Y. The usual set in men.'),
  xx21: L('Chromosom 21 ist dreimal vorhanden: Trisomie 21. Menschen mit Trisomie 21 leben sehr verschieden.', 'Chromosome 21 is present three times: trisomy 21. People with trisomy 21 live very different lives.'),
  xy21: L('Chromosom 21 ist dreimal vorhanden: Trisomie 21. Menschen mit Trisomie 21 leben sehr verschieden.', 'Chromosome 21 is present three times: trisomy 21. People with trisomy 21 live very different lives.'),
  x: L('Ein X-Chromosom, ein zweites Geschlechtschromosom fehlt (Turner-Syndrom).', 'One X chromosome, no second sex chromosome (Turner syndrome).'),
  xxy: L('Zwei X-Chromosomen und ein Y (Klinefelter-Syndrom).', 'Two X chromosomes and one Y (Klinefelter syndrome).'),
};
