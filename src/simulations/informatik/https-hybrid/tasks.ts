/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell.
 */
import { groupThousands, joinThousands, seededRandom } from '../../../sim-core';
import { certReasons, fromBytes, keyPair, keystream, PAIR_IDS, symmetricKeys, asymmetricKeys, times, txt, unwrapKey, wrapKey, type CertReason, type Txt } from './model';

export const TASK_COUNT = 12;

export interface HtTask {
  n: number;
  /** Art 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort (0-basiert), sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Mischt Antworten; die erste der Liste ist die richtige. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}

interface Question {
  q: Txt;
  right: Txt;
  wrong: Txt[];
  why: Txt;
}

const Q1: Question[] = [
  {
    q: txt('Alice will Bob eine lange Datei verschlüsselt schicken (hybrides Verfahren). Womit wird die Datei selbst verschlüsselt?', 'Alice wants to send Bob a long encrypted file (hybrid method). What encrypts the file itself?'),
    right: txt('mit dem zufälligen Sitzungsschlüssel (symmetrisch)', 'with the random session key (symmetric)'),
    wrong: [txt('mit Bobs öffentlichem Schlüssel', 'with Bob’s public key'), txt('mit Bobs privatem Schlüssel', 'with Bob’s private key'), txt('gar nicht, nur der Schlüssel wird geschützt', 'not at all, only the key is protected')],
    why: txt('Die Datei verschlüsselt ein schnelles symmetrisches Verfahren mit dem Sitzungsschlüssel. Asymmetrisch wird nur der kurze Schlüssel verpackt.', 'The file is encrypted by a fast symmetric method with the session key. Only the short key is wrapped asymmetrically.'),
  },
  {
    q: txt('Womit packt Bob den verpackten Sitzungsschlüssel aus?', 'What does Bob use to unwrap the wrapped session key?'),
    right: txt('mit seinem privaten Schlüssel', 'with his private key'),
    wrong: [txt('mit seinem öffentlichen Schlüssel', 'with his public key'), txt('mit Alices privatem Schlüssel', 'with Alice’s private key'), txt('mit dem Sitzungsschlüssel selbst', 'with the session key itself')],
    why: txt('Verpackt wird mit Bobs öffentlichem Schlüssel, auspacken kann nur sein privater.', 'Wrapping uses Bob’s public key, only his private key can unwrap.'),
  },
  {
    q: txt('Warum verschlüsselt man beim hybriden Verfahren nicht alles asymmetrisch?', 'Why is not everything encrypted asymmetrically in the hybrid method?'),
    right: txt('Asymmetrische Verfahren sind bei großen Datenmengen viel langsamer.', 'Asymmetric methods are much slower for large amounts of data.'),
    wrong: [txt('Asymmetrische Verfahren sind unsicher.', 'Asymmetric methods are insecure.'), txt('Man kann damit keine Buchstaben verschlüsseln.', 'They cannot encrypt letters.'), txt('Sie brauchen einen geheim ausgetauschten Schlüssel.', 'They need a secretly exchanged key.')],
    why: txt('Sie sind langsam, lösen aber den Schlüsselaustausch. Deshalb nimmt man sie nur dafür.', 'They are slow but solve the key exchange. So they are used only for that.'),
  },
];

const Q2: Question[] = [
  {
    q: txt('Welcher Schritt kommt beim hybriden Verfahren zuerst?', 'Which step comes first in the hybrid method?'),
    right: txt('Bob veröffentlicht seinen öffentlichen Schlüssel.', 'Bob publishes his public key.'),
    wrong: [txt('Alice schickt den Sitzungsschlüssel im Klartext.', 'Alice sends the session key in plain text.'), txt('Bob entschlüsselt die Nachricht.', 'Bob decrypts the message.'), txt('Bob packt den Sitzungsschlüssel aus.', 'Bob unwraps the session key.')],
    why: txt('Ohne Bobs öffentlichen Schlüssel kann Alice nichts verpacken.', 'Without Bob’s public key Alice cannot wrap anything.'),
  },
  {
    q: txt('Alice hat den Sitzungsschlüssel gewählt. Was tut sie als Nächstes?', 'Alice has chosen the session key. What does she do next?'),
    right: txt('Sie verpackt ihn mit Bobs öffentlichem Schlüssel und verschlüsselt die Nachricht.', 'She wraps it with Bob’s public key and encrypts the message.'),
    wrong: [txt('Sie schickt ihn offen an Bob.', 'She sends it openly to Bob.'), txt('Sie entschlüsselt ihn mit Bobs privatem Schlüssel.', 'She decrypts it with Bob’s private key.'), txt('Sie wartet, bis Bob ihn selbst errät.', 'She waits until Bob guesses it.')],
    why: txt('Beides geht dann zusammen zu Bob: das Paket mit dem Schlüssel und der Geheimtext.', 'Both then go to Bob: the package with the key and the ciphertext.'),
  },
];

const Q4: { wrong: CertReason; q: Txt }[] = [
  { wrong: 'name', q: txt('Du rufst shop.example auf, das Zertifikat ist aber für alt-server.example ausgestellt. Es ist gültig und der Aussteller bekannt.', 'You open shop.example, but the certificate is issued for old-server.example. It is still valid and the issuer is known.') },
  { wrong: 'expired', q: txt('Du rufst shop.example auf. Der Name stimmt und der Aussteller ist bekannt, das Zertifikat ist aber seit März abgelaufen.', 'You open shop.example. The name is right and the issuer known, but the certificate expired in March.') },
  { wrong: 'issuer', q: txt('Du rufst shop.example auf. Name und Datum stimmen, den Aussteller kennt dein Browser aber nicht.', 'You open shop.example. Name and date are fine, but your browser does not know the issuer.') },
];

const CERT_ANSWER: Record<CertReason, Txt> = {
  name: txt('Warnung: Der Name passt nicht.', 'Warning: the name does not match.'),
  expired: txt('Warnung: Das Zertifikat ist abgelaufen.', 'Warning: the certificate has expired.'),
  issuer: txt('Warnung: Der Aussteller ist unbekannt.', 'Warning: the issuer is unknown.'),
};

const Q5: Question[] = [
  {
    q: txt('Du surfst mit https in einem offenen WLAN. Was kann das Funknetz NICHT erkennen?', 'You browse with https on an open Wi-Fi network. What can the wireless network NOT see?'),
    right: txt('den Seitenpfad und den Inhalt', 'the page path and the content'),
    wrong: [txt('die IP-Adresse des Servers', 'the server’s IP address'), txt('den Zeitpunkt der Anfrage', 'the time of the request'), txt('die ungefähre Datenmenge', 'the approximate amount of data')],
    why: txt('Pfad und Inhalt sind verschlüsselt. Adressen, Zeit und Menge bleiben sichtbar.', 'Path and content are encrypted. Addresses, time and amount stay visible.'),
  },
  {
    q: txt('Jemand schickt bei http ein Formular ab. Wer kann den Inhalt unterwegs lesen?', 'Someone submits a form over http. Who can read the content on the way?'),
    right: txt('jede Stelle auf dem Weg, z. B. WLAN und Anbieter', 'every point on the way, e.g. Wi-Fi and provider'),
    wrong: [txt('nur der Server', 'only the server'), txt('niemand, weil es unterwegs ist', 'nobody, because it is on the way'), txt('nur der eigene Laptop', 'only your own laptop')],
    why: txt('http schickt alles offen, wie eine Postkarte.', 'http sends everything in the open, like a postcard.'),
  },
  {
    q: txt('Was schützt https NICHT?', 'What does https NOT protect against?'),
    right: txt('vor einer Seite, die selbst betrügt', 'against a site that is itself fraudulent'),
    wrong: [txt('vor dem Mitlesen des Inhalts im WLAN', 'against reading the content on the Wi-Fi'), txt('vor dem Verändern der Daten unterwegs', 'against changing data on the way'), txt('vor dem Mitlesen beim Anbieter', 'against reading by the provider')],
    why: txt('https schützt den Weg zum Server, nicht vor den Absichten der Betreiber.', 'https protects the way to the server, not against the operators’ intentions.'),
  },
];

const Q6: Question[] = [
  {
    q: txt('Ein Dienst nutzt nur Transportverschlüsselung. Wo liegt deine Nachricht lesbar vor?', 'A service uses only transport encryption. Where is your message readable?'),
    right: txt('auf deinem Gerät, auf dem Server und beim Empfänger', 'on your device, on the server and at the recipient'),
    wrong: [txt('nur auf den beiden Geräten', 'only on the two devices'), txt('nirgends, sie ist immer verschlüsselt', 'nowhere, it is always encrypted'), txt('nur auf den Leitungen', 'only on the lines')],
    why: txt('Der Server entschlüsselt, kann mitlesen und verschlüsselt neu für die nächste Strecke.', 'The server decrypts, can read along and encrypts again for the next leg.'),
  },
  {
    q: txt('Bei Ende-zu-Ende-Verschlüsselung: Was sieht der Server trotzdem?', 'With end-to-end encryption: what does the server still see?'),
    right: txt('wer an wen, wann und wie viel sendet', 'who sends to whom, when and how much'),
    wrong: [txt('den Text der Nachricht', 'the text of the message'), txt('den privaten Schlüssel der Empfängerin', 'the recipient’s private key'), txt('gar nichts', 'nothing at all')],
    why: txt('Die Metadaten bleiben sichtbar, der Inhalt nicht.', 'The metadata stay visible, the content does not.'),
  },
  {
    q: txt('Welche Verschlüsselung verbirgt den Inhalt auch vor dem Server des Dienstes?', 'Which encryption hides the content even from the service’s server?'),
    right: txt('Ende-zu-Ende-Verschlüsselung', 'end-to-end encryption'),
    wrong: [txt('Transportverschlüsselung', 'transport encryption'), txt('https allein', 'https alone'), txt('ein längeres Passwort beim Anmelden', 'a longer password at login')],
    why: txt('Nur bei Ende-zu-Ende kann allein das Gerät der anderen Person entschlüsseln.', 'Only with end-to-end can just the other person’s device decrypt.'),
  },
];

const Q12: Question[] = [
  {
    q: txt('Warum bekommt jede neue Sitzung einen neuen Sitzungsschlüssel?', 'Why does every new session get a new session key?'),
    right: txt('Wird ein Schlüssel bekannt, bleiben alle anderen Sitzungen geschützt.', 'If one key becomes known, all other sessions stay protected.'),
    wrong: [txt('Weil symmetrische Schlüssel nach einer Minute verfallen.', 'Because symmetric keys expire after one minute.'), txt('Damit das Zertifikat erneuert wird.', 'So that the certificate is renewed.'), txt('Weil sonst der Server die Daten nicht lesen kann.', 'Because otherwise the server cannot read the data.')],
    why: txt('Ein bekannter Sitzungsschlüssel öffnet nur seine eigene Sitzung.', 'A leaked session key opens only its own session.'),
  },
  {
    q: txt('Der private Schlüssel eines Servers wird Monate später bekannt. Gespeicherte Gespräche, deren Schlüssel mit Diffie-Hellman und jedes Mal neuen Zufallszahlen vereinbart wurde, sind …', 'A server’s private key becomes known months later. Stored conversations whose key was agreed with Diffie-Hellman and fresh random numbers each time are …'),
    right: txt('weiterhin geschützt', 'still protected'),
    wrong: [txt('alle lesbar', 'all readable'), txt('nur noch teilweise verschlüsselt', 'only partly encrypted'), txt('gelöscht', 'deleted')],
    why: txt('Der private Schlüssel dient hier nur zum Unterschreiben, nicht zum Verpacken des Sitzungsschlüssels.', 'Here the private key is only used for signing, not for wrapping the session key.'),
  },
  {
    q: txt('Eine Seite zeigt das Schloss, verlangt aber ungewöhnlich eilig deine Kartendaten. Was gilt?', 'A site shows the padlock but urgently asks for your card data. What is true?'),
    right: txt('Das Schloss sagt nichts über die Ehrlichkeit; vorsichtig sein.', 'The padlock says nothing about honesty; be careful.'),
    wrong: [txt('Mit Schloss ist die Seite sicher ehrlich.', 'With a padlock the site is surely honest.'), txt('Das Schloss zeigt, dass die Daten nicht gespeichert werden.', 'The padlock shows the data are not stored.'), txt('Ohne Warnung kann nichts passieren.', 'Without a warning nothing can happen.')],
    why: txt('Geprüft sind nur Name und Weg. Betrugsseiten haben oft ein gültiges Zertifikat.', 'Only name and path are checked. Fraudulent sites often have a valid certificate.'),
  },
];

/** Größen (Byte) für die Zeitaufgaben: ergeben ganze Millisekunden bzw. Sekunden. */
export const HYBRID_SIZES = [100_000_000, 200_000_000, 300_000_000, 500_000_000, 800_000_000];
export const ASYM_SIZES = [500_000, 1_000_000, 2_000_000, 5_000_000, 10_000_000];

/** Aufgabe Nummer n. */
export function makeTask(n: number): HtTask {
  const nn = Math.max(1, Math.min(999, Math.round(Number.isFinite(n) ? n : 1)));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 139 + kind * 41 + 3);
  rand();
  rand();
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const pick = <T>(list: readonly T[]): T => list[int(0, list.length - 1)]!;
  const base = { n: nn, kind, level: (kind <= 6 ? 'basic' : 'advanced') as HtTask['level'], options: null };
  const fromList = (list: Question[]): HtTask => {
    const t = list[round % list.length]!;
    return { ...base, ...choice([t.right, ...t.wrong], rand), question: t.q, solution: t.why };
  };
  const num = (answer: number, question: Txt, solution: Txt): HtTask => ({ ...base, answer, question, solution });

  switch (kind) {
    case 1:
      return fromList(Q1);
    case 2:
      return fromList(Q2);
    case 3: {
      const persons = int(4, 30);
      const sym = rand() < 0.5;
      const ans = sym ? symmetricKeys(persons) : asymmetricKeys(persons);
      return num(
        ans,
        sym
          ? txt(`${persons} Personen wollen paarweise geheim schreiben, nur mit symmetrischen Schlüsseln. Wie viele Schlüssel braucht man?`, `${persons} people want to write secretly in pairs, using symmetric keys only. How many keys are needed?`)
          : txt(`${persons} Personen nutzen asymmetrische Verschlüsselung (jede Person ein Paar). Wie viele einzelne Schlüssel sind das?`, `${persons} people use asymmetric encryption (one pair each). How many single keys is that?`),
        sym
          ? txt(`Jedes Paar einen Schlüssel: ${persons} · ${persons - 1} : 2 = ${ans}.`, `One key per pair: ${persons} · ${persons - 1} ÷ 2 = ${ans}.`)
          : txt(`Je Person ein öffentlicher und ein privater Schlüssel: 2 · ${persons} = ${ans}.`, `A public and a private key per person: 2 · ${persons} = ${ans}.`),
      );
    }
    case 4: {
      const c = Q4[round % Q4.length]!;
      const reasons = certReasons({ name: c.wrong !== 'name', valid: c.wrong !== 'expired', issuer: c.wrong !== 'issuer' });
      const right = CERT_ANSWER[reasons[0]!];
      const others = (['name', 'expired', 'issuer'] as const).filter((r) => r !== reasons[0]).map((r) => CERT_ANSWER[r]);
      return {
        ...base,
        ...choice([right, ...others, txt('Keine Warnung: Das Schloss erscheint.', 'No warning: the padlock appears.')], rand),
        question: txt(`${c.q.de} Was macht der Browser?`, `${c.q.en} What does the browser do?`),
        solution: txt(`Ein einziger falscher Prüfpunkt genügt für eine Warnung. ${right.de}`, `A single failed check is enough for a warning. ${right.en}`),
      };
    }
    case 5:
      return fromList(Q5);
    case 6:
      return fromList(Q6);
    case 7: {
      const pair = keyPair(pick(PAIR_IDS));
      const k = int(2, 40);
      const c = wrapKey(k, pair);
      return num(
        c,
        txt(`Bobs öffentlicher Schlüssel: n = ${pair.n}, e = ${pair.e}. Alice verpackt den Sitzungsschlüssel K = ${k}. Berechne c = K^e mod n.`, `Bob’s public key: n = ${pair.n}, e = ${pair.e}. Alice wraps the session key K = ${k}. Calculate c = K^e mod n.`),
        txt(`c = ${k}^${pair.e} mod ${pair.n} = ${c}. Rechne schrittweise: immer nach dem Malnehmen den Rest bilden.`, `c = ${k}^${pair.e} mod ${pair.n} = ${c}. Calculate step by step: take the remainder after every multiplication.`),
      );
    }
    case 8: {
      const k = int(2, 255);
      const letter = pick(['A', 'B', 'H', 'i', 'o', 'k', 'x']);
      const plain = letter.charCodeAt(0);
      const stream = keystream(k, 1)[0]!;
      const c = plain ^ stream;
      return num(
        c,
        txt(`Zeichen „${letter}“ hat den Code ${plain}. Das passende Byte des Schlüsselstroms ist ${stream}. Welche Zahl entsteht durch XOR (dezimal)?`, `The character “${letter}” has code ${plain}. The matching key stream byte is ${stream}. Which number does XOR give (decimal)?`),
        txt(`${plain} = ${plain.toString(2).padStart(8, '0')}₂, ${stream} = ${stream.toString(2).padStart(8, '0')}₂. Bit für Bit verschieden = 1: ${c.toString(2).padStart(8, '0')}₂ = ${c}. Noch einmal XOR mit ${stream} ergibt wieder „${fromBytes([plain])}“.`, `${plain} = ${plain.toString(2).padStart(8, '0')}₂, ${stream} = ${stream.toString(2).padStart(8, '0')}₂. Different bits give 1: ${c.toString(2).padStart(8, '0')}₂ = ${c}. XOR with ${stream} again gives “${fromBytes([plain])}”.`),
      );
    }
    case 9: {
      const bytes = pick(HYBRID_SIZES);
      const ms = Math.round(times(bytes, 1000).hybrid * 1000);
      const mb = bytes / 1e6;
      return num(
        ms,
        txt(`Annahme: symmetrisch 100 MB/s, Verpacken des Schlüssels 1 ms. Wie viele Millisekunden braucht das hybride Verfahren für ${mb} MB?`, `Assumption: symmetric 100 MB/s, wrapping the key 1 ms. How many milliseconds does the hybrid method need for ${mb} MB?`),
        txt(`Verpacken 1 ms, Daten ${mb} MB : 100 MB/s = ${mb / 100} s = ${mb * 10} ms. Zusammen ${ms} ms.`, `Wrapping 1 ms, data ${mb} MB ÷ 100 MB/s = ${mb / 100} s = ${mb * 10} ms. Together ${ms} ms.`),
      );
    }
    case 10: {
      const bytes = pick(ASYM_SIZES);
      const sec = Math.round(times(bytes, 1000).asym);
      const mb = bytes / 1e6;
      return num(
        sec,
        txt(`Annahme: nur asymmetrisch schafft 100 kB pro Sekunde. Wie viele Sekunden braucht es für ${mb === 0.5 ? '0,5' : mb} MB?`, `Assumption: asymmetric only manages 100 kB per second. How many seconds does it need for ${mb} MB?`),
        txt(`${groupThousands(String(bytes / 1000))} kB : 100 kB/s = ${sec} s.`, `${groupThousands(String(bytes / 1000))} kB ÷ 100 kB/s = ${sec} s.`),
      );
    }
    case 11: {
      const pair = keyPair(pick(PAIR_IDS));
      const k = int(2, 30);
      const c = wrapKey(k, pair);
      const back = unwrapKey(c, pair);
      return num(
        back,
        txt(`Bob hat n = ${pair.n} und den privaten Schlüssel d = ${pair.d}. Alice schickt das Paket c = ${c}. Ihr öffentlicher Exponent war e = ${pair.e}. Welchen Sitzungsschlüssel packt Bob aus? (Tipp: c = K^e mod n, probiere kleine K.)`, `Bob has n = ${pair.n} and the private key d = ${pair.d}. Alice sends the package c = ${c}. The public exponent was e = ${pair.e}. Which session key does Bob unwrap? (Hint: c = K^e mod n, try small K.)`),
        txt(`K = c^d mod n = ${c}^${pair.d} mod ${pair.n} = ${back}. Probe: ${back}^${pair.e} mod ${pair.n} = ${c}.`, `K = c^d mod n = ${c}^${pair.d} mod ${pair.n} = ${back}. Check: ${back}^${pair.e} mod ${pair.n} = ${c}.`),
      );
    }
    default:
      return fromList(Q12);
  }
}

/** Antwort prüfen: Auswahl als Nummer 1 … n, sonst eine ganze Zahl. */
export function checkTask(task: HtTask, input: string): 'ok' | 'wrong' | 'invalid' {
  input = joinThousands(input, task.answer);
  const s = input.trim();
  if (!/^\d{1,6}$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) {
    if (x < 1 || x > task.options.length) return 'invalid';
    return x - 1 === task.answer ? 'ok' : 'wrong';
  }
  return x === task.answer ? 'ok' : 'wrong';
}
