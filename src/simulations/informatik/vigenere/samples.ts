/**
 * Selbst geschriebene Klartexte für Häufigkeiten und Kasiski-Test, je Sprache
 * mit festem Schlüssel. Der Test prüft, dass Kasiski die Länge findet und das
 * Knacken den Schlüssel liefert.
 */
import { lettersOnly, prepareText } from '../../../sim-core/info';
import { txt, type Lang, type Txt } from './model';

export interface Sample {
  name: Txt;
  text: string;
  key: string;
}

export const SAMPLES: Record<Lang, readonly Sample[]> = {
  de: [
    {
      name: txt('Schulgarten', 'School garden'),
      key: 'MOND',
      text:
        'Im Garten der Schule wachsen in diesem Jahr Tomaten und Bohnen. Die Klasse giesst die Pflanzen am Morgen und am Nachmittag. Wenn die Sonne scheint, braucht der Garten viel Wasser. Die Klasse teilt sich die Arbeit: Eine Gruppe giesst die Tomaten, eine andere pflegt die Bohnen und die dritte zupft das Unkraut. Am Ende des Sommers feiern alle ein Fest im Garten der Schule und essen die Tomaten.',
    },
    {
      name: txt('Fahrradausflug', 'Bicycle trip'),
      key: 'BLUME',
      text:
        'Am Samstag fahren wir mit dem Fahrrad an den See. Wir treffen uns um neun Uhr vor der Schule. Jeder bringt Wasser und etwas zu essen mit. Der Weg fuehrt zuerst durch die Stadt und dann durch den Wald. Am See machen wir eine lange Pause und spielen mit dem Ball. Wenn es regnet, fahren wir nicht an den See, sondern treffen uns in der Schule und spielen dort ein Spiel. Bitte sagt rechtzeitig Bescheid.',
    },
    {
      name: txt('Bibliothek', 'Library'),
      key: 'GARTEN',
      text:
        'Die Bibliothek in unserer Stadt hat viele Buecher und auch viele Zeitschriften. Wer ein Buch ausleiht, muss es nach drei Wochen zurueckbringen. Man kann das Buch auch verlaengern, wenn niemand anderes das Buch bestellt hat. In der Bibliothek ist es ruhig, damit alle in Ruhe lesen koennen. Am Nachmittag kommen viele Kinder und lesen Geschichten. Manche Kinder lesen dort jeden Tag ein neues Buch und wollen gar nicht mehr nach Hause gehen. Die Bibliothek ist am Sonntag geschlossen.',
    },
    {
      name: txt('Kuchenverkauf', 'Cake sale'),
      key: 'ZITRONE',
      text:
        'Naechste Woche verkaufen wir Kuchen in der grossen Pause. Jede Klasse backt einen Kuchen und bringt ihn am Morgen mit. Der Verkauf beginnt in der grossen Pause und endet, wenn kein Kuchen mehr da ist. Das Geld aus dem Verkauf geht an das Tierheim in unserer Stadt. Das Tierheim braucht das Geld fuer Futter und Decken. Wer keinen Kuchen backen kann, hilft beim Verkauf oder beim Aufraeumen. Bitte schreibt auf den Kuchen, welche Zutaten darin sind, damit niemand etwas Falsches isst.',
    },
    {
      name: txt('Sternwarte', 'Observatory'),
      key: 'SCHULE',
      text:
        'Am Freitagabend besuchen wir die Sternwarte auf dem Berg. Dort zeigt uns eine Forscherin den Mond und die Planeten durch ein grosses Fernrohr. Wenn der Himmel klar ist, sieht man auch die Ringe des Planeten Saturn. Die Forscherin erklaert uns, wie die Sterne entstehen und wie weit die Sterne von der Erde entfernt sind. Bringt warme Kleidung mit, denn auf dem Berg ist es am Abend sehr kalt. Wenn der Himmel bedeckt ist, sehen wir einen Film ueber die Sterne und die Planeten.',
    },
    {
      name: txt('Probe im Chor', 'Choir rehearsal'),
      key: 'KLAVIER',
      text:
        'Die Probe im Chor beginnt jeden Dienstag um vier Uhr in der Aula. Wir singen zuerst ein leichtes Lied und danach ein schweres Lied. Wer die Noten noch nicht kann, hoert zuerst zu und singt dann mit. Vor dem Konzert im Dezember proben wir auch am Donnerstag. Zum Konzert laden wir unsere Eltern und Freunde ein. Die Lieder ueben wir zu Hause, damit das Konzert im Dezember gut klingt. Wer krank ist, sagt bitte rechtzeitig Bescheid, damit die Probe trotzdem klappt. Nach dem Konzert gibt es Saft und Kekse fuer alle, die gesungen haben.',
    },
  ],
  en: [
    {
      name: txt('Schulgarten', 'School garden'),
      key: 'MOON',
      text:
        'This year the school garden grows tomatoes and beans. The class waters the plants in the morning and in the afternoon. When the sun shines the garden needs a lot of water. The class shares the work: one group waters the tomatoes, another group looks after the beans and the third group pulls out the weeds. At the end of the summer everyone celebrates a party in the school garden and eats the tomatoes.',
    },
    {
      name: txt('Fahrradausflug', 'Bicycle trip'),
      key: 'ROSES',
      text:
        'On Saturday we ride our bicycles to the lake. We meet at nine in front of the school. Everyone brings water and something to eat. The way goes first through the town and then through the forest. At the lake we take a long break and play with the ball. If it rains we do not ride to the lake, we meet at the school and play a game there. Please tell us in time if you can not come to the lake.',
    },
    {
      name: txt('Bibliothek', 'Library'),
      key: 'GARDEN',
      text:
        'The library in our town has many books and also many magazines. If you borrow a book you have to bring the book back after three weeks. You can also keep the book longer if nobody else has ordered the book. It is quiet in the library so that everyone can read in peace. In the afternoon many children come and read stories. Some children read a new book there every day and do not want to go home at all. The library is closed on Sunday.',
    },
    {
      name: txt('Kuchenverkauf', 'Cake sale'),
      key: 'BALLOON',
      text:
        'Next week we sell cakes during the long break. Every class bakes a cake and brings the cake in the morning. The sale starts in the long break and ends when there is no more cake. The money from the sale goes to the animal shelter in our town. The animal shelter needs the money for food and blankets. If you can not bake a cake you help with the sale or with tidying up. Please write on the cake which ingredients are in the cake so that nobody eats something wrong.',
    },
    {
      name: txt('Sternwarte', 'Observatory'),
      key: 'SCHOOL',
      text:
        'On Friday evening we visit the observatory on the hill. There a scientist shows us the moon and the planets through a large telescope. If the sky is clear you can also see the rings of the planet Saturn. The scientist explains how the stars are born and how far the stars are from the earth. Bring warm clothes because it is very cold on the hill in the evening. If the sky is cloudy we watch a film about the stars and the planets.',
    },
    {
      name: txt('Probe im Chor', 'Choir rehearsal'),
      key: 'PIANIST',
      text:
        'The choir rehearsal starts every Tuesday at four in the hall. First we sing an easy song and after that a hard song. If you can not read the notes yet you listen first and then sing with us. Before the concert in December we also rehearse on Thursday. We invite our parents and our friends to the concert. We practise the songs at home so that the concert in December sounds good. If you are ill please tell us in time so that the rehearsal still works. After the concert there is juice and there are biscuits for everyone who has been singing.',
    },
  ],
};

export const SAMPLE_COUNT = 6;

export const sampleAt = (n: number, lang: Lang): Sample => SAMPLES[lang][Math.max(0, Math.min(SAMPLE_COUNT - 1, Math.round(Number(n) || 1) - 1))]!;

/** Klartext nur aus Buchstaben A bis Z. */
export const plainLetters = (s: string): string => lettersOnly(prepareText(s).text);
