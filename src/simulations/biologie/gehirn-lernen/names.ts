/** Namen und kurze Texte. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Act, Area, StepKey, Way } from './model';

export const AREA: Record<Area, BiText> = {
  stirn: L('Stirnlappen', 'Frontal lobe'),
  scheitel: L('Scheitellappen', 'Parietal lobe'),
  schlaefen: L('Schläfenlappen', 'Temporal lobe'),
  hinterhaupt: L('Hinterhauptslappen', 'Occipital lobe'),
  kleinhirn: L('Kleinhirn', 'Cerebellum'),
  stamm: L('Hirnstamm', 'Brain stem'),
};
export const AREA_TEXT: Record<Area, BiText> = {
  stirn: L('plant, entscheidet und steuert willkürliche Bewegungen', 'plans, decides and controls voluntary movements'),
  scheitel: L('verarbeitet Berührung, Schmerz und die Lage des Körpers', 'processes touch, pain and the position of the body'),
  schlaefen: L('verarbeitet Töne und Sprache', 'processes sounds and language'),
  hinterhaupt: L('verarbeitet, was die Augen sehen', 'processes what the eyes see'),
  kleinhirn: L('stimmt Bewegungen ab und hält das Gleichgewicht', 'coordinates movements and keeps balance'),
  stamm: L('steuert Atmung und Herzschlag, ohne dass wir daran denken', 'controls breathing and heartbeat without us thinking about it'),
};
export const ACT: Record<Act, BiText> = {
  lesen: L('Ein Wort lesen', 'Read a word'),
  musik: L('Musik hören', 'Listen to music'),
  schuss: L('Einen Ball schießen', 'Kick a ball'),
  fuehlen: L('Eine Feder fühlen', 'Feel a feather'),
  rad: L('Auf dem Rad balancieren', 'Balance on a bike'),
  planen: L('Einen Weg planen', 'Plan a route'),
  atmen: L('Im Schlaf atmen', 'Breathe while asleep'),
};
export const ACT_PIC: Record<Act, string> = { lesen: 'buch', musik: 'trompete', schuss: 'fussball', fuehlen: 'vogelfeder', rad: 'fahrrad', planen: 'landkarte', atmen: 'schlafmaske' };
export const WAY: Record<Way, BiText> = { reflex: L('Kniesehnenreflex', 'Knee-jerk reflex'), bewusst: L('Bewusste Reaktion', 'Conscious reaction') };
export const STEP: Record<Way, Partial<Record<StepKey, BiText>>> = {
  reflex: {
    sinn: L('Der Muskel wird gedehnt', 'The muscle is stretched'),
    hin: L('Nerv zum Rückenmark', 'Nerve to the spinal cord'),
    mark: L('Umschalten im Rückenmark', 'Switching in the spinal cord'),
    zurueck: L('Nerv zurück zum Muskel', 'Nerve back to the muscle'),
    muskel: L('Der Muskel zieht sich zusammen', 'The muscle contracts'),
  },
  bewusst: {
    sinn: L('Das Auge nimmt den Ball auf', 'The eye picks up the ball'),
    hin: L('Sehnerv zum Gehirn', 'Optic nerve to the brain'),
    hirn: L('Das Gehirn erkennt und entscheidet', 'The brain recognises and decides'),
    zurueck: L('Rückenmark und Nerv zum Muskel', 'Spinal cord and nerve to the muscle'),
    muskel: L('Der Muskel zieht sich zusammen', 'The muscle contracts'),
  },
};
