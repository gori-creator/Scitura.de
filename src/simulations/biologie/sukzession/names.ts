/** Namen und kurze Beschreibungen in beiden Sprachen. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Age, Disturbance, Goal, Plant, StageId, Start, Verdict } from './model';

export const START_NAMES: Record<Start, BiText> = {
  fels: L('Nackter Fels', 'Bare rock'),
  kahl: L('Kahlfläche', 'Clearing'),
  acker: L('Alter Acker', 'Old field'),
};

export const STAGE_NAMES: Record<StageId, BiText> = {
  gestein: L('Nacktes Gestein', 'Bare rock'),
  flechten: L('Flechten', 'Lichens'),
  kraeuter: L('Kräuter und Moose', 'Herbs and mosses'),
  schlag: L('Frische Kahlfläche', 'Fresh clearing'),
  brombeer: L('Himbeeren und Brombeeren', 'Raspberries and brambles'),
  acker: L('Umgepflügter Acker', 'Ploughed field'),
  wiese: L('Gräser und Stauden', 'Grasses and perennials'),
  gebuesch: L('Gebüsch', 'Scrub'),
  vorwald: L('Vorwald', 'Early woodland'),
  pionierwald: L('Pionierwald', 'Pioneer forest'),
  mischwald: L('Mischwald', 'Mixed forest'),
  wald: L('Später Wald', 'Late forest'),
};

const STAGE_TEXT: Partial<Record<StageId, BiText>> = {
  gestein: L('Frisch freigelegt, zum Beispiel nach dem Rückzug eines Gletschers. Es gibt noch keinen Boden.', 'Freshly exposed, for example after a glacier has retreated. There is no soil yet.'),
  flechten: L('Flechten haften auf dem Fels. Staub und abgestorbene Reste sammeln sich in Ritzen.', 'Lichens cling to the rock. Dust and dead material collect in cracks.'),
  schlag: L('Die Bäume sind weg, der Boden ist noch da. Samen und Wurzeln warten im Boden.', 'The trees are gone, but the soil remains. Seeds and roots wait in the soil.'),
  brombeer: L('Dichtes Gestrüpp beschattet den Boden. Junge Birken und Weiden wachsen hindurch.', 'Dense thickets shade the ground. Young birches and willows grow through them.'),
  acker: L('Der Boden ist vorhanden, aber frisch bearbeitet. Im Boden liegen viele Samen.', 'Soil is present but freshly worked. It holds many seeds.'),
  wiese: L('Gräser und ausdauernde Kräuter verdrängen die einjährigen Ackerkräuter.', 'Grasses and perennial herbs push out the annual field weeds.'),
  gebuesch: L('Sträucher und junge Bäume kommen auf. Am Boden wird es dunkler.', 'Shrubs and young trees come up. It gets darker on the ground.'),
  vorwald: L('Schnell wachsende Bäume wie Birke und Weide bilden einen lichten Wald.', 'Fast-growing trees such as birch and willow form a light forest.'),
  pionierwald: L('Birken und andere Pionierbäume stehen dicht. Darunter keimen Schattenbäume.', 'Birches and other pioneer trees stand close. Shade-tolerant trees sprout below.'),
  mischwald: L('Buchen wachsen im Schatten hoch und überholen die Pionierbäume.', 'Beeches grow up in the shade and overtake the pioneer trees.'),
  wald: L('Hier im Modell herrschen Buchen vor. Nach Sturm oder Holzschlag beginnt es von Neuem.', 'In this model beeches dominate. After a storm or felling it starts again.'),
};

export function stageText(id: StageId, start: Start): BiText {
  if (id === 'kraeuter')
    return start === 'fels'
      ? L('Moose und erste Kräuter wachsen, wo sich etwas Boden gebildet hat.', 'Mosses and first herbs grow where a little soil has formed.')
      : start === 'kahl'
        ? L('Im vollen Licht breiten sich Kräuter aus, oft das Weidenröschen.', 'In full light herbs spread, often rosebay willowherb.')
        : L('Einjährige Kräuter wie Klatschmohn besiedeln den offenen Boden.', 'Annual herbs such as poppies colonise the open soil.');
  return STAGE_TEXT[id]!;
}

export const PLANT_NAMES: Record<Plant, BiText> = {
  flechte: L('Flechte', 'Lichen'),
  moos: L('Moos', 'Moss'),
  weidenroeschen: L('Weidenröschen', 'Willowherb'),
  birke: L('Birke', 'Birch'),
  himbeere: L('Himbeere', 'Raspberry'),
  sauerklee: L('Sauerklee', 'Wood sorrel'),
  buche: L('Junge Buche', 'Young beech'),
};

export const NEED_TEXT: Record<Plant, BiText> = {
  flechte: L('viel Licht, nackter Stein', 'much light, bare rock'),
  moos: L('etwas Boden, nicht zu grell', 'some soil, not too bright'),
  weidenroeschen: L('viel Licht, offener Boden', 'much light, open soil'),
  birke: L('viel Licht, wenig Boden reicht', 'much light, little soil is enough'),
  himbeere: L('Licht und guter Boden', 'light and good soil'),
  sauerklee: L('Schatten, tiefer Boden', 'shade, deep soil'),
  buche: L('Schatten, tiefer Boden', 'shade, deep soil'),
};

export const VERDICT_TEXT: Record<Verdict, BiText> = {
  ok: L('Sie wächst an.', 'It takes hold.'),
  dunkel: L('Sie geht ein: zu wenig Licht.', 'It dies: not enough light.'),
  hell: L('Sie geht ein: zu viel Sonne.', 'It dies: too much sun.'),
  flach: L('Sie geht ein: zu wenig Boden.', 'It dies: too little soil.'),
  tief: L('Sie geht ein: Auf tiefem Boden wird sie überwachsen.', 'It dies: on deep soil it gets overgrown.'),
};

export const DIST_NAMES: Record<Disturbance, BiText> = { sturm: L('Sturm', 'Storm'), feuer: L('Feuer', 'Fire'), mahd: L('Mahd', 'Mowing') };

export const AGE_NAMES: Record<Age, BiText> = {
  offen: L('frisch gestört', 'just disturbed'),
  kraut: L('Kräuter', 'herbs'),
  gebuesch: L('Gebüsch', 'scrub'),
  jung: L('junger Wald', 'young forest'),
  alt: L('alter Wald', 'old forest'),
};

export const GOAL_NAMES: Record<Goal, BiText> = {
  blumen: L('Blumenwiese', 'Flower meadow'),
  gehoelz: L('Gebüsch für Vögel', 'Scrub for birds'),
  kurz: L('Niedrige Spielfläche', 'Low play area'),
};
