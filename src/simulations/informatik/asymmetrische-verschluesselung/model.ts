/**
 * Modell: Wer besitzt welche Schlüssel und Nachrichten, und was folgt daraus?
 *
 * Ein Ablauf ist eine Liste von Schritten. Jeder Schritt überträgt oder erzeugt
 * Dinge; der Besitz aller Personen und wer die Nachricht lesen kann, wird daraus
 * berechnet und nicht von Hand eingetragen (geprüft in den Tests).
 */
import { applyKey, smallKeyPair, type SmallKeyPair } from '../../../sim-core/info';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

export type Person = 'alice' | 'bob' | 'eve';
/** Inhaber eines Schlüsselpaars; `stelle` = Zertifizierungsstelle. */
export type Owner = Person | 'stelle';
/** Orte, an denen etwas liegen kann; `tafel` = öffentliches Verzeichnis, für alle lesbar. */
export type Place = Person | 'tafel';

export const PEOPLE: readonly Person[] = ['alice', 'bob', 'eve'];
export const NAMES: Record<Owner, string> = { alice: 'Alice', bob: 'Bob', eve: 'Eve', stelle: 'CA' };

export type KeyRef = { type: 'pub' | 'priv'; owner: Owner } | { type: 'sym' };

/** Gegenstände, die besessen und übertragen werden. */
export type Item =
  | { kind: 'pub'; owner: Owner; /** Steht ein anderer Name darauf? */ claims?: Owner; cert?: boolean }
  | { kind: 'priv'; owner: Owner }
  | { kind: 'sym' }
  /** Lesbare Nachricht. */
  | { kind: 'text' }
  /** Verschlüsselte Nachricht: nur mit `opens` zu öffnen. */
  | { kind: 'box'; opens: KeyRef };

export const itemId = (i: Item): string => (i.kind === 'pub' ? `pub-${i.owner}-${i.claims ?? i.owner}${i.cert ? '-cert' : ''}` : i.kind === 'priv' ? `priv-${i.owner}` : i.kind === 'box' ? `box-${keyId(i.opens)}` : i.kind);

export const keyId = (k: KeyRef): string => (k.type === 'sym' ? 'sym' : `${k.type}-${k.owner}`);

/** Der Gegenschlüssel: Was der eine Schlüssel verschließt, öffnet nur der andere. */
export const partner = (k: KeyRef): KeyRef => (k.type === 'sym' ? k : { type: k.type === 'pub' ? 'priv' : 'pub', owner: k.owner });

const holds = (items: readonly Item[], k: KeyRef): boolean => items.some((i) => (k.type === 'sym' ? i.kind === 'sym' : i.kind === k.type && i.owner === k.owner));

/** Kann jemand mit diesen Dingen die Nachricht lesen? */
export function canRead(items: readonly Item[]): boolean {
  return items.some((i) => i.kind === 'text' || (i.kind === 'box' && holds(items, i.opens)));
}

/* ------------------------------------------------------------------ */
/* Abläufe                                                             */
/* ------------------------------------------------------------------ */

export type FlowId = 'treffen' | 'leitung' | 'schloss' | 'ohne' | 'mit';

export interface FlowStep {
  text: Txt;
  /** Übertragung über die Leitung (Eve hört mit) oder auf die Tafel. */
  send?: { from: Place; to: Place; item: Item; /** Eve fängt ab: Es kommt nicht an. */ caught?: boolean; /** Übergabe beim Treffen: Eve sieht nichts. */ secret?: boolean };
  /** Jemand erzeugt oder öffnet etwas bei sich. */
  gain?: { who: Place; item: Item }[];
  /** Jemand wirft etwas weg (z. B. den Klartext nach dem Verpacken nicht nötig). */
  drop?: { who: Place; item: Item }[];
  /** Person, die gerade handelt. */
  actor: Person;
  tone?: 'ok' | 'no';
}

const pub = (owner: Owner, claims?: Owner, cert?: boolean): Item => ({ kind: 'pub', owner, ...(claims ? { claims } : {}), ...(cert ? { cert } : {}) });
const priv = (owner: Owner): Item => ({ kind: 'priv', owner });
const boxFor = (owner: Owner): Item => ({ kind: 'box', opens: { type: 'priv', owner } });
const SYM: Item = { kind: 'sym' };
const TEXT: Item = { kind: 'text' };
const SYMBOX: Item = { kind: 'box', opens: { type: 'sym' } };

export const FLOWS: Record<FlowId, FlowStep[]> = {
  leitung: [
    {
      actor: 'alice',
      gain: [{ who: 'alice', item: TEXT }],
      text: txt('Alice will Bob etwas Geheimes schreiben. Eve kann alles mitlesen, was über die Leitung geht.', 'Alice wants to write something secret to Bob. Eve can read everything that goes over the line.'),
    },
    {
      actor: 'alice',
      gain: [{ who: 'alice', item: SYM }],
      text: txt('Alice denkt sich einen Schlüssel aus. Mit demselben Schlüssel wird ver- und entschlüsselt: Das heißt symmetrisch.', 'Alice makes up a key. The same key encrypts and decrypts: this is called symmetric.'),
    },
    {
      actor: 'alice',
      send: { from: 'alice', to: 'bob', item: SYM },
      tone: 'no',
      text: txt('Bob braucht diesen Schlüssel auch. Alice schickt ihn über die Leitung – und Eve kopiert ihn.', 'Bob needs this key too. Alice sends it over the line – and Eve copies it.'),
    },
    {
      actor: 'alice',
      send: { from: 'alice', to: 'bob', item: SYMBOX },
      text: txt('Alice verschlüsselt die Nachricht und schickt sie ab. Eve fängt auch den Geheimtext auf.', 'Alice encrypts the message and sends it. Eve also catches the ciphertext.'),
    },
    {
      actor: 'eve',
      gain: [
        { who: 'bob', item: TEXT },
        { who: 'eve', item: TEXT },
      ],
      tone: 'no',
      text: txt(
        'Bob kann lesen – Eve aber auch. Der Schlüssel hätte selbst geheim übertragen werden müssen. Das ist das Problem des Schlüsselaustauschs.',
        'Bob can read it – but so can Eve. The key itself should have been sent secretly. This is the key exchange problem.',
      ),
    },
  ],
  treffen: [
    {
      actor: 'alice',
      gain: [
        { who: 'alice', item: TEXT },
        { who: 'alice', item: SYM },
      ],
      text: txt('Alice hat eine Nachricht und einen Schlüssel. Sie trifft Bob, bevor sie schreibt.', 'Alice has a message and a key. She meets Bob before she writes.'),
    },
    {
      actor: 'alice',
      send: { from: 'alice', to: 'bob', item: SYM, secret: true },
      text: txt('Beim Treffen gibt Alice den Schlüssel direkt an Bob. Eve sieht nichts davon.', 'When they meet, Alice hands the key directly to Bob. Eve sees nothing of it.'),
    },
    {
      actor: 'alice',
      send: { from: 'alice', to: 'bob', item: SYMBOX },
      text: txt('Später schickt Alice die verschlüsselte Nachricht. Eve fängt nur den Geheimtext auf.', 'Later Alice sends the encrypted message. Eve only catches the ciphertext.'),
    },
    {
      actor: 'bob',
      gain: [{ who: 'bob', item: TEXT }],
      tone: 'ok',
      text: txt('Nur Bob kann lesen. Aber: Mit jeder Person im Internet müsstest du dich vorher treffen. Das geht nicht.', 'Only Bob can read it. But: you would have to meet every person on the internet first. That does not work.'),
    },
  ],
  schloss: [
    {
      actor: 'bob',
      gain: [
        { who: 'bob', item: pub('bob') },
        { who: 'bob', item: priv('bob') },
      ],
      text: txt(
        'Bob erzeugt ein Schlüsselpaar: offene Schlösser (öffentlicher Schlüssel) und den einzigen Schlüssel dazu (privater Schlüssel).',
        'Bob makes a key pair: open padlocks (public key) and the only key that fits them (private key).',
      ),
    },
    {
      actor: 'bob',
      send: { from: 'bob', to: 'tafel', item: pub('bob') },
      text: txt('Das offene Schloss darf jeder haben. Bob legt es öffentlich aus. Den privaten Schlüssel gibt er nie her.', 'Everyone may have the open padlock. Bob puts it out in public. He never gives away the private key.'),
    },
    {
      actor: 'alice',
      gain: [
        { who: 'alice', item: TEXT },
        { who: 'alice', item: pub('bob') },
      ],
      text: txt('Alice schreibt ihre Nachricht und nimmt sich ein offenes Schloss von Bob.', 'Alice writes her message and takes one of Bob’s open padlocks.'),
    },
    {
      actor: 'alice',
      gain: [{ who: 'alice', item: boxFor('bob') }],
      drop: [{ who: 'alice', item: TEXT }],
      text: txt('Alice legt die Nachricht in eine Kiste und drückt Bobs Schloss zu. Jetzt kann nicht einmal Alice sie wieder öffnen.', 'Alice puts the message in a box and snaps Bob’s padlock shut. Now not even Alice can open it again.'),
    },
    {
      actor: 'eve',
      send: { from: 'alice', to: 'bob', item: boxFor('bob') },
      text: txt(
        'Die Kiste geht über die Leitung. Eve kopiert sie. Bobs öffentliches Schloss hat Eve auch, aber damit kann man nur zuschließen.',
        'The box goes over the line. Eve copies it. Eve has Bob’s public padlock too, but that can only lock.',
      ),
    },
    {
      actor: 'bob',
      gain: [{ who: 'bob', item: TEXT }],
      tone: 'ok',
      text: txt('Bob öffnet mit seinem privaten Schlüssel. Niemand musste vorher einen geheimen Schlüssel verschicken.', 'Bob opens it with his private key. Nobody had to send a secret key beforehand.'),
    },
  ],
  ohne: [
    {
      actor: 'bob',
      gain: [
        { who: 'bob', item: pub('bob') },
        { who: 'bob', item: priv('bob') },
        { who: 'eve', item: pub('eve') },
        { who: 'eve', item: priv('eve') },
        { who: 'alice', item: TEXT },
      ],
      text: txt(
        'Bob und Eve haben je ein eigenes Schlüsselpaar. Alice möchte Bob schreiben und bittet um seinen öffentlichen Schlüssel.',
        'Bob and Eve each have their own key pair. Alice wants to write to Bob and asks for his public key.',
      ),
    },
    {
      actor: 'eve',
      send: { from: 'bob', to: 'alice', item: pub('bob'), caught: true },
      text: txt('Bob schickt seinen öffentlichen Schlüssel. Eve sitzt in der Leitung und hält ihn auf.', 'Bob sends his public key. Eve sits in the line and stops it.'),
    },
    {
      actor: 'eve',
      send: { from: 'eve', to: 'alice', item: pub('eve', 'bob') },
      tone: 'no',
      text: txt('Eve schickt ihren eigenen öffentlichen Schlüssel weiter und schreibt „Bob“ darauf. Alice merkt nichts.', 'Eve sends on her own public key and writes “Bob” on it. Alice notices nothing.'),
    },
    {
      actor: 'alice',
      send: { from: 'alice', to: 'bob', item: boxFor('eve'), caught: true },
      text: txt('Alice verschlüsselt mit dem falschen Schlüssel. Diese Kiste passt zu Eves privatem Schlüssel. Eve hält sie auf.', 'Alice encrypts with the wrong key. This box fits Eve’s private key. Eve stops it.'),
    },
    {
      actor: 'eve',
      gain: [{ who: 'eve', item: TEXT }],
      tone: 'no',
      text: txt('Eve öffnet die Kiste und liest mit. Das Verfahren ist nicht geknackt: Alice hatte nur den falschen Schlüssel.', 'Eve opens the box and reads it. The method is not broken: Alice just had the wrong key.'),
    },
    {
      actor: 'eve',
      send: { from: 'eve', to: 'bob', item: boxFor('bob') },
      tone: 'no',
      text: txt('Eve verschlüsselt neu für Bob und schickt weiter. Auch Bob merkt nichts. Das heißt Man-in-the-Middle-Angriff.', 'Eve encrypts again for Bob and sends it on. Bob notices nothing either. This is a man-in-the-middle attack.'),
    },
  ],
  mit: [
    {
      actor: 'bob',
      gain: [
        { who: 'bob', item: pub('bob', undefined, true) },
        { who: 'bob', item: priv('bob') },
        { who: 'eve', item: pub('eve') },
        { who: 'eve', item: priv('eve') },
        { who: 'alice', item: TEXT },
        { who: 'alice', item: pub('stelle') },
      ],
      text: txt(
        'Bob hat ein Zertifikat: Eine Zertifizierungsstelle (CA) hat unterschrieben, dass dieser Schlüssel zu Bob gehört. Den Prüfschlüssel der Stelle hat Alice schon.',
        'Bob has a certificate: a certificate authority (CA) has signed that this key belongs to Bob. Alice already has the authority’s checking key.',
      ),
    },
    {
      actor: 'eve',
      send: { from: 'bob', to: 'alice', item: pub('bob', undefined, true), caught: true },
      text: txt('Bob schickt Schlüssel und Zertifikat. Eve hält beides auf und will wieder tauschen.', 'Bob sends key and certificate. Eve stops both and wants to swap them again.'),
    },
    {
      actor: 'eve',
      send: { from: 'eve', to: 'alice', item: pub('eve', 'bob') },
      text: txt('Eve schickt ihren Schlüssel als „Bob“. Eine gültige Unterschrift der Stelle für ihn hat sie nicht.', 'Eve sends her key as “Bob”. She has no valid signature from the authority for it.'),
    },
    {
      actor: 'alice',
      drop: [{ who: 'alice', item: pub('eve', 'bob') }],
      tone: 'ok',
      text: txt(
        'Alice prüft mit dem Schlüssel der Stelle: Die Unterschrift fehlt. Sie benutzt diesen Schlüssel nicht. Der Angriff fällt auf.',
        'Alice checks with the authority’s key: the signature is missing. She does not use this key. The attack is noticed.',
      ),
    },
    {
      actor: 'bob',
      send: { from: 'bob', to: 'alice', item: pub('bob', undefined, true) },
      text: txt('Erst der echte Schlüssel mit gültigem Zertifikat kommt durch die Prüfung.', 'Only the real key with a valid certificate passes the check.'),
    },
    {
      actor: 'alice',
      send: { from: 'alice', to: 'bob', item: boxFor('bob') },
      text: txt('Alice verschlüsselt mit Bobs echtem Schlüssel. Eve kopiert die Kiste, kann sie aber nicht öffnen.', 'Alice encrypts with Bob’s real key. Eve copies the box but cannot open it.'),
    },
    {
      actor: 'bob',
      gain: [{ who: 'bob', item: TEXT }],
      tone: 'ok',
      text: txt('Bob liest, Eve nicht. Ein Zertifikat beantwortet die Frage: Wem gehört dieser Schlüssel?', 'Bob can read it, Eve cannot. A certificate answers the question: whose key is this?'),
    },
  ],
};

export type Holdings = Record<Place, Item[]>;

/** Besitz aller nach den ersten `count` Schritten. */
export function holdingsAfter(steps: readonly FlowStep[], count: number): Holdings {
  const h: Holdings = { alice: [], bob: [], eve: [], tafel: [] };
  const add = (who: Place, item: Item) => {
    if (!h[who].some((i) => itemId(i) === itemId(item))) h[who].push(item);
  };
  for (const s of steps.slice(0, Math.max(0, count))) {
    for (const d of s.drop ?? []) h[d.who] = h[d.who].filter((i) => itemId(i) !== itemId(d.item));
    for (const x of s.gain ?? []) add(x.who, x.item);
    if (!s.send) continue;
    const { from, to, item, caught, secret } = s.send;
    if (!caught) add(to, item);
    // Alles auf der Leitung und auf der Tafel sieht auch Eve
    if (!secret && from !== 'eve') add('eve', item);
  }
  return h;
}

/** Wer kann die Nachricht nach `count` Schritten lesen? */
export function readers(steps: readonly FlowStep[], count: number): Person[] {
  const h = holdingsAfter(steps, count);
  return PEOPLE.filter((p) => canRead(h[p]));
}

/* ------------------------------------------------------------------ */
/* Welcher Schlüssel öffnet?                                           */
/* ------------------------------------------------------------------ */

/** Schlüssel zum Verschließen in „Schlüssel ausprobieren“. */
export const TRY_KEYS: readonly KeyRef[] = [
  { type: 'pub', owner: 'bob' },
  { type: 'priv', owner: 'bob' },
  { type: 'pub', owner: 'alice' },
  { type: 'priv', owner: 'alice' },
];

/** Öffnet Schlüssel `open` eine mit `lock` verschlossene Nachricht? */
export const opens = (lock: KeyRef, open: KeyRef): boolean => keyId(partner(lock)) === keyId(open);

/** Wer kann eine mit `lock` verschlossene Nachricht öffnen? Öffentliche Schlüssel haben alle. */
export function openers(lock: KeyRef): Person[] {
  const k = partner(lock);
  return PEOPLE.filter((p) => k.type === 'pub' || (k.type === 'priv' && k.owner === p));
}

/* ------------------------------------------------------------------ */
/* Schlüssel zählen                                                    */
/* ------------------------------------------------------------------ */

/** Symmetrisch: ein eigener Schlüssel für jedes Paar von Personen. */
export const symmetricKeys = (n: number): number => (n * (n - 1)) / 2;
/** Asymmetrisch: je Person ein Schlüsselpaar, also zwei Schlüssel. */
export const asymmetricKeys = (n: number): number => 2 * n;

/* ------------------------------------------------------------------ */
/* Kleine Schlüsselpaare                                               */
/* ------------------------------------------------------------------ */

const pair = (p: number, q: number, e: number): SmallKeyPair => smallKeyPair(p, q, e)!;

/** Zahlenpaare zum Rechnen; `id` steht im Link. */
export const PAIRS = { '22': pair(2, 11, 3), '33': pair(3, 11, 3), '55': pair(5, 11, 3), '85': pair(5, 17, 3) } as const;
export type PairId = keyof typeof PAIRS;
export const pairOf = (id: unknown): SmallKeyPair => PAIRS[String(id) as PairId] ?? PAIRS['33'];

/** Produkte zweier Primzahlen für den Angriff durch Teilen. */
export const TARGETS = { '33': [3, 11], '323': [17, 19], '10403': [101, 103], '1022117': [1009, 1013], '100160063': [10007, 10009] } as const;
export type TargetId = keyof typeof TARGETS;

/* ------------------------------------------------------------------ */
/* Digitale Signatur mit kleinen Zahlen                                */
/* ------------------------------------------------------------------ */

/** Alice (blau) und Eve unterschreiben mit verschiedenen Schlüsselpaaren, beide mit n = 33 bzw. 55. */
export const SIGN_KEYS: Record<'alice' | 'eve', SmallKeyPair> = { alice: PAIRS['33'], eve: PAIRS['55'] };

/**
 * Lern-Prüfzahl: Summe der Buchstabennummern (A = 1 … Z = 26) und Ziffern, Rest
 * beim Teilen durch 33. Ein echter Hashwert ist viel länger, und niemand findet
 * gezielt zwei Texte mit gleichem Wert.
 */
export function checkNumber(t: string): number {
  let sum = 0;
  for (const c of t.toUpperCase()) {
    const k = c.charCodeAt(0);
    if (k >= 65 && k <= 90) sum += k - 64;
    else if (k >= 48 && k <= 57) sum += k - 48;
  }
  return sum % 33;
}

/**
 * Nachrichten mit Eves Änderung. Die Zahlen sind so gewählt, dass jede Änderung
 * eine andere Prüfzahl ergibt und keine Prüfzahl beim Potenzieren gleich bleibt (Tests).
 */
export const NOTES: readonly { text: Txt; changed: Txt }[] = [
  { text: txt('Treffen um 3 Uhr', 'Meet at 3 pm'), changed: txt('Treffen um 8 Uhr', 'Meet at 8 pm') },
  { text: txt('Bob bekommt 4 Euro', 'Bob gets 9 euros'), changed: txt('Eve bekommt 4 Euro', 'Eve gets 9 euros') },
  { text: txt('Ich komme mit', 'I will join you'), changed: txt('Ich komme nie', 'I will not come') },
  { text: txt('Test am Montag', 'The test is on Monday'), changed: txt('Test am Dienstag', 'The test is on Friday') },
];

export type Attack = 'keiner' | 'text' | 'falsch';

export interface SignCase {
  /** Gesendete und angekommene Nachricht. */
  sent: Txt;
  got: Txt;
  signer: 'alice' | 'eve';
  /** Prüfzahl beim Unterschreiben, Signatur, zurückgerechneter Wert und Prüfzahl der angekommenen Nachricht. */
  hash: number;
  signature: number;
  opened: number;
  check: number;
  valid: boolean;
}

/** Unterschreiben, übertragen (ggf. mit Eves Eingriff) und mit Alices öffentlichem Schlüssel prüfen. */
export function signCase(note: number, attack: Attack, lang: 'de' | 'en'): SignCase {
  const m = NOTES[(Math.max(1, Math.round(note)) - 1) % NOTES.length]!;
  const signer = attack === 'falsch' ? 'eve' : 'alice';
  const own = attack === 'falsch' ? m.changed : m.text;
  const got = attack === 'keiner' ? m.text : m.changed;
  const s = SIGN_KEYS[signer];
  const a = SIGN_KEYS.alice;
  const hash = checkNumber(own[lang]);
  const signature = applyKey(hash, s.d, s.n);
  const opened = applyKey(signature, a.e, a.n);
  const check = checkNumber(got[lang]);
  return { sent: own, got, signer, hash, signature, opened, check, valid: opened === check };
}
