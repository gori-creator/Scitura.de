/**
 * Erfundene Beispiele. Alle Anbieter, Adressen und Nachrichten sind frei
 * erfunden; Domains enden nur auf .example oder .test. Keine echten
 * Marken, Banken, Behörden oder Personen, kurze Texte, keine Vorlagen.
 */
import { txt as L, type GoalId, type Incident, type Message, type Txt } from './model';

/* ------------------------------------------------------------------ */
/* Anbieter                                                            */
/* ------------------------------------------------------------------ */

export type ProviderId = 'bank' | 'post' | 'buecherei' | 'schule' | 'spiel' | 'chat';

export const PROVIDERS: Record<ProviderId, { name: Txt; domain: string }> = {
  bank: { name: L('Musterbank', 'Sample Bank'), domain: 'musterbank.example' },
  post: { name: L('Sonnenpost (Paketdienst)', 'Sunpost (parcel service)'), domain: 'sonnenpost.example' },
  buecherei: { name: L('Stadtbücherei', 'City library'), domain: 'stadtbuecherei.example' },
  schule: { name: L('Schulportal', 'School portal'), domain: 'schulportal.example' },
  spiel: { name: L('Spieleladen Kometenhof', 'Comet Yard game shop'), domain: 'kometenhof.example' },
  chat: { name: L('Chatdienst Plauderrad', 'Chatwheel chat service'), domain: 'plauderrad.example' },
};

export const PROVIDER_IDS = Object.keys(PROVIDERS) as ProviderId[];

/* ------------------------------------------------------------------ */
/* Webadressen                                                         */
/* ------------------------------------------------------------------ */

export type TrickId = 'echt' | 'unterdomain' | 'pfad' | 'aehnlich' | 'strich' | 'at' | 'endung' | 'zahl';

export const TRICKS: Record<TrickId, { title: Txt; why: Txt }> = {
  echt: { title: L('Passt zum Anbieter', 'Matches the provider'), why: L('Die Domain ist genau die des Anbieters. Unterdomains und Pfade davor und dahinter ändern daran nichts.', 'The domain is exactly the provider’s. Subdomains and paths before and after it change nothing.') },
  unterdomain: { title: L('Bekannter Name als Unterdomain', 'Known name as subdomain'), why: L('Der bekannte Name steht links. Unterdomains darf jeder selbst vergeben. Es zählt, was rechts direkt vor dem ersten Schrägstrich steht.', 'The familiar name is on the left. Anyone may name subdomains freely. What counts is what stands on the right, just before the first slash.') },
  pfad: { title: L('Bekannter Name im Pfad', 'Known name in the path'), why: L('Alles hinter dem ersten einzelnen Schrägstrich ist nur ein Pfad auf dem Rechner. Der Name dort beweist nichts.', 'Everything after the first single slash is only a path on the computer. A name there proves nothing.') },
  aehnlich: { title: L('Ähnliche Zeichen', 'Look-alike characters'), why: L('Zwei Zeichen sehen fast wie eines aus oder eine Ziffer wie ein Buchstabe, etwa „rn“ statt „m“ oder „0“ statt „o“. Lies Buchstabe für Buchstabe.', 'Two characters look like one, or a digit like a letter, such as “rn” for “m” or “0” for “o”. Read character by character.') },
  strich: { title: L('Name mit Bindestrich und Zusatz', 'Name with hyphen and addition'), why: L('Mit Bindestrich entsteht eine ganz neue Domain. „musterbank-sicherheit“ ist nicht „musterbank“.', 'A hyphen makes a completely new domain. “musterbank-security” is not “musterbank”.') },
  at: { title: L('Zeichen @ in der Adresse', 'An @ in the address'), why: L('Alles vor dem @ ist nur eine Angabe zum Benutzer. Der Rechner steht erst hinter dem @.', 'Everything before the @ is just user information. The computer name comes after the @.') },
  endung: { title: L('Andere Endung', 'Different ending'), why: L('Gleicher Name, andere Endung: Das ist eine andere Domain mit womöglich anderem Besitzer.', 'Same name, different ending: that is a different domain, possibly with a different owner.') },
  zahl: { title: L('Nur Zahlen statt Name', 'Numbers instead of a name'), why: L('Statt eines Namens steht eine Zahlenadresse da. Sie sagt nicht, wem der Rechner gehört. Große Anbieter schreiben so nicht.', 'Instead of a name there is a numeric address. It does not say who owns the computer. Large providers do not write like this.') },
};

export interface AddressCase {
  url: string;
  provider: ProviderId;
  trick: TrickId;
}

export const ADDRESSES: AddressCase[] = [
  { url: 'https://www.musterbank.example/konto', provider: 'bank', trick: 'echt' },
  { url: 'https://musterbank.example.konto-pruefen.test/login', provider: 'bank', trick: 'unterdomain' },
  { url: 'https://sicher-einloggen.test/musterbank.example/konto', provider: 'bank', trick: 'pfad' },
  { url: 'https://www.rnusterbank.example/konto', provider: 'bank', trick: 'aehnlich' },
  { url: 'https://sonnenp0st.example/paket', provider: 'post', trick: 'aehnlich' },
  { url: 'https://musterbank-sicherheit.example/pin', provider: 'bank', trick: 'strich' },
  { url: 'https://musterbank.example@konto-hilfe.test/', provider: 'bank', trick: 'at' },
  { url: 'https://musterbank.test/konto', provider: 'bank', trick: 'endung' },
  { url: 'https://login.schulportal.example/start', provider: 'schule', trick: 'echt' },
  { url: 'https://kurse.stadtbuecherei.example:8443/musterbank?tag=3', provider: 'buecherei', trick: 'echt' },
  { url: 'http://192.0.2.45/sonnenpost/paket', provider: 'post', trick: 'zahl' },
  { url: 'https://schulportal.example.anmeldung.kometenhof-gratis.test/', provider: 'schule', trick: 'unterdomain' },
];

/* ------------------------------------------------------------------ */
/* E-Mail-Absender                                                     */
/* ------------------------------------------------------------------ */

export interface SenderCase {
  display: Txt;
  address: string;
  provider: ProviderId;
  why: Txt;
}

export const SENDERS: SenderCase[] = [
  { display: L('Musterbank Service', 'Sample Bank service'), address: 'service@konto-hilfe.test', provider: 'bank', why: L('Der Anzeigename ist frei wählbar. Die Adresse dahinter gehört zu einer fremden Domain.', 'The display name can be chosen freely. The address behind it belongs to a foreign domain.') },
  { display: L('Musterbank Service', 'Sample Bank service'), address: 'service@musterbank.example', provider: 'bank', why: L('Die Domain passt. Trotzdem beweist auch das nichts allein, weil sich Absender fälschen lassen. Bei Geld oder Passwort selbst prüfen.', 'The domain matches. Even so this proves nothing alone, because senders can be forged. With money or passwords, check yourself.') },
  { display: L('Schulleitung', 'Head teacher'), address: 'schulleitung.schulportal@freipost.test', provider: 'schule', why: L('Der Name des Schulportals steht vor dem @. Entscheidend ist, was hinter dem @ steht: ein freier Mailanbieter.', 'The school portal’s name is before the @. What counts is what follows the @: a free mail provider.') },
  { display: L('service@musterbank.example', 'service@musterbank.example'), address: 'info@post-liste.test', provider: 'bank', why: L('Sogar der Anzeigename kann wie eine Adresse aussehen. Die echte Adresse steht in den spitzen Klammern bzw. im Detailfeld.', 'Even the display name can look like an address. The real address is in the angle brackets or the details field.') },
  { display: L('Sonnenpost', 'Sunpost'), address: 'paket@sonnenp0st.example', provider: 'post', why: L('Die Domain enthält eine Null statt des o. Auf kleinen Bildschirmen fällt das kaum auf.', 'The domain contains a zero instead of the letter o. On small screens this is hard to notice.') },
  { display: L('Stadtbücherei', 'City library'), address: 'ausleihe@mail.stadtbuecherei.example', provider: 'buecherei', why: L('Eine Unterdomain „mail“ der richtigen Domain ist unauffällig: Domain und Endung stimmen.', 'A subdomain “mail” of the right domain is fine: domain and ending match.') },
];

/* ------------------------------------------------------------------ */
/* Warnzeichen                                                         */
/* ------------------------------------------------------------------ */

export const SIGNS: Record<Message['parts'][number]['sign'] & string, { name: Txt; tip: Txt }> = {
  druck: { name: L('Zeitdruck', 'Time pressure'), tip: L('Echte Stellen geben dir Zeit. Erst durchatmen.', 'Real organisations give you time. Take a breath first.') },
  drohung: { name: L('Drohung', 'Threat'), tip: L('Angst soll das Nachdenken ersetzen. Selbst prüfen.', 'Fear is meant to replace thinking. Check yourself.') },
  gewinn: { name: L('Gewinn oder Geschenk', 'Prize or gift'), tip: L('Wer nicht teilgenommen hat, hat nicht gewonnen.', 'If you did not enter, you did not win.') },
  geld: { name: L('Geldforderung', 'Money demand'), tip: L('Nie auf Zuruf zahlen, erst bei bekannter Nummer nachfragen.', 'Never pay on request; first ask via a number you already know.') },
  geheim: { name: L('Bitte um Geheimhaltung', 'Request for secrecy'), tip: L('Gerade dann jemandem davon erzählen.', 'Then tell someone all the more.') },
  absender: { name: L('Absender passt nicht', 'Sender does not match'), tip: L('Adresse hinter dem Anzeigenamen lesen.', 'Read the address behind the display name.') },
  link: { name: L('Link passt nicht', 'Link does not match'), tip: L('Ziel vor dem Antippen ansehen und die Domain lesen.', 'Look at the target before tapping and read the domain.') },
  anhang: { name: L('Verdächtiger Anhang', 'Suspicious attachment'), tip: L('Unerwartete Anhänge nicht öffnen.', 'Do not open unexpected attachments.') },
  code: { name: L('Frage nach Code oder Passwort', 'Asking for a code or password'), tip: L('Codes und Passwörter gibt man niemandem.', 'Never give codes or passwords to anyone.') },
};

/* ------------------------------------------------------------------ */
/* Nachrichten                                                         */
/* ------------------------------------------------------------------ */

const ok = (de: string, en: string) => L(de, en);

export const MESSAGES: Message[] = [
  {
    id: 'bank',
    channel: 'mail',
    title: L('Konto gesperrt', 'Account locked'),
    official: 'musterbank.example',
    fraud: true,
    typos: false,
    parts: [
      { role: 'absender', text: L('Musterbank <konto@konto-hilfe.test>', 'Sample Bank <konto@konto-hilfe.test>'), target: 'konto@konto-hilfe.test', sign: 'absender', why: ok('Die Domain hinter dem @ gehört nicht zur Musterbank.', 'The domain after the @ does not belong to the Sample Bank.') },
      { role: 'betreff', text: L('Ihr Konto wird heute gesperrt', 'Your account will be locked today'), sign: 'drohung', why: ok('Eine angedrohte Sperre soll Angst machen.', 'A threatened lock is meant to frighten.') },
      { role: 'text', text: L('Guten Tag, wir haben eine ungewöhnliche Anmeldung bemerkt.', 'Hello, we noticed an unusual sign-in.'), why: ok('Dieser Satz allein fordert nichts. Auch echte Warnungen klingen so.', 'On its own this sentence asks for nothing. Real warnings sound like this too.') },
      { role: 'text', text: L('Handeln Sie innerhalb von 2 Stunden.', 'Act within 2 hours.'), sign: 'druck', why: ok('Eine sehr kurze Frist soll verhindern, dass du nachfragst.', 'A very short deadline is meant to stop you from asking.') },
      { role: 'link', text: L('„Konto entsperren“', '“Unlock account”'), target: 'https://musterbank.example.konto-pruefen.test/login', sign: 'link', why: ok('Der Link führt zur Domain konto-pruefen.test.', 'The link leads to the domain konto-pruefen.test.') },
    ],
    verdict: L('Betrug: fremde Domain bei Absender und Link, dazu Drohung und Zeitdruck. Ohne Rechtschreibfehler!', 'Fraud: foreign domain in sender and link, plus threat and time pressure. No spelling mistakes!'),
  },
  {
    id: 'paket',
    channel: 'sms',
    title: L('Paket wartet', 'Parcel waiting'),
    official: 'sonnenpost.example',
    fraud: true,
    typos: true,
    parts: [
      { role: 'absender', text: L('Unbekannte Handynummer', 'Unknown mobile number'), sign: 'absender', why: ok('Ein Paketdienst schreibt nicht von einer beliebigen Privatnummer.', 'A parcel service does not text from a random private number.') },
      { role: 'text', text: L('Ihr Paket wartet. Zahlen Sie 1,99 Euro Gebür.', 'Your parcel is waiting. Pay a 1.99 euro fee.'), sign: 'geld', why: ok('Kleine Beträge sollen harmlos wirken. Der Fehler „Gebür“ fällt auf, ist aber nicht der Beweis.', 'Small amounts are meant to look harmless. The typo stands out but is not the proof.') },
      { role: 'text', text: L('Sonst geht es morgen zurück.', 'Otherwise it goes back tomorrow.'), sign: 'druck', why: ok('Frist und Verlust sollen zum schnellen Tippen verleiten.', 'A deadline and a loss tempt you to tap quickly.') },
      { role: 'link', text: L('„Gebühr bezahlen“', '“Pay fee”'), target: 'https://sonnenp0st.example/paket', sign: 'link', why: ok('Die Adresse hat eine Null statt eines o.', 'The address has a zero instead of an o.') },
    ],
    verdict: L('Betrug: fremde Nummer, Geldforderung, Zeitdruck und ein Link mit ähnlichen Zeichen.', 'Fraud: foreign number, money demand, time pressure and a look-alike link.'),
  },
  {
    id: 'nummer',
    channel: 'messenger',
    title: L('Neue Nummer', 'New number'),
    official: '',
    fraud: true,
    typos: false,
    parts: [
      { role: 'absender', text: L('Unbekannte Nummer, Profilbild fehlt', 'Unknown number, no profile picture'), sign: 'absender', why: ok('Die Nummer ist nicht in deinen Kontakten. Behauptet ist noch nicht bewiesen.', 'The number is not in your contacts. Claimed is not proven.') },
      { role: 'text', text: L('Hallo, ich bin es. Mein Handy ist kaputt, das ist meine neue Nummer.', 'Hi, it’s me. My phone is broken, this is my new number.'), why: ok('Für sich kann so etwas vorkommen. Prüfe über die alte Nummer.', 'By itself this can happen. Check via the old number.') },
      { role: 'text', text: L('Überweis mir bitte sofort 80 Euro.', 'Please send me 80 euros right now.'), sign: 'geld', why: ok('Geld per Nachricht und von einer neuen Nummer ist ein typisches Muster.', 'Money by message from a new number is a typical pattern.') },
      { role: 'text', text: L('Ich brauche es in zehn Minuten.', 'I need it within ten minutes.'), sign: 'druck', why: ok('Keine Zeit zum Nachfragen: genau das soll es bewirken.', 'No time to check: that is exactly the point.') },
      { role: 'text', text: L('Sag bitte niemandem davon.', 'Please don’t tell anyone.'), sign: 'geheim', why: ok('Wer geheim halten soll, fragt nicht nach und bekommt keinen Rat.', 'Someone who keeps it secret does not ask and gets no advice.') },
    ],
    verdict: L('Betrug: Ruf die bekannte alte Nummer an. Wer wirklich Hilfe braucht, versteht das.', 'Fraud: call the known old number. Someone who really needs help will understand.'),
  },
  {
    id: 'qr',
    channel: 'aushang',
    title: L('QR-Code am Schwarzen Brett', 'QR code on the noticeboard'),
    official: 'schulportal.example',
    fraud: true,
    typos: false,
    parts: [
      { role: 'betreff', text: L('Gratis-WLAN für alle: hier gewinnen!', 'Free Wi-Fi for all: win here!'), sign: 'gewinn', why: ok('Ein Gewinn als Lockmittel, um zum Scannen zu bringen.', 'A prize as bait to make you scan.') },
      { role: 'text', text: L('Scanne den Code und melde dich mit deinem Schulkonto an.', 'Scan the code and sign in with your school account.'), sign: 'code', why: ok('Ein Aushang, der dein Schulpasswort will, ist ein Alarmzeichen.', 'A poster that wants your school password is an alarm sign.') },
      { role: 'link', text: L('QR-Code (zeigt das Ziel nach dem Scannen)', 'QR code (target visible after scanning)'), target: 'https://schulportal.example.anmeldung.kometenhof-gratis.test/', sign: 'link', why: ok('Der Code führt zu kometenhof-gratis.test, nicht zum Schulportal. Zeigt die Kamera-App die Adresse, erst lesen.', 'The code leads to kometenhof-gratis.test, not the school portal. If the camera shows the address, read it first.') },
    ],
    verdict: L('Betrug: Ein QR-Code ist ein Link, dessen Ziel man nicht sieht. Aushang der Schule melden.', 'Fraud: a QR code is a link whose target you cannot see. Report the poster to the school.'),
  },
  {
    id: 'codebitte',
    channel: 'messenger',
    title: L('Schick mir den Code', 'Send me the code'),
    official: '',
    fraud: true,
    typos: false,
    parts: [
      { role: 'absender', text: L('Kontakt „Kim“ (Konto vielleicht übernommen)', 'Contact “Kim” (account may be taken over)'), why: ok('Der Name ist bekannt. Das beweist nicht, dass Kim selbst tippt.', 'The name is familiar. That does not prove Kim is typing.') },
      { role: 'text', text: L('Ich habe aus Versehen einen Code an dein Handy schicken lassen.', 'I accidentally had a code sent to your phone.'), why: ok('Eine Ausrede, die harmlos klingt.', 'An excuse that sounds harmless.') },
      { role: 'text', text: L('Schick ihn mir bitte.', 'Please send it to me.'), sign: 'code', why: ok('Mit diesem Code kann jemand dein Konto übernehmen.', 'With this code someone can take over your account.') },
      { role: 'text', text: L('Schnell, er läuft gleich ab!', 'Quick, it is about to expire!'), sign: 'druck', why: ok('Eile soll das Nachfragen verhindern.', 'Haste is meant to stop questions.') },
    ],
    verdict: L('Betrug: Codes gibt man niemals weiter, auch nicht an Freunde. Kim über einen anderen Weg fragen.', 'Fraud: never pass on codes, not even to friends. Ask Kim another way.'),
  },
  {
    id: 'anhang',
    channel: 'mail',
    title: L('Rechnung im Anhang', 'Invoice attached'),
    official: 'kometenhof.example',
    fraud: true,
    typos: false,
    parts: [
      { role: 'absender', text: L('Kometenhof <abrechnung@rechnung-nr.test>', 'Comet Yard <abrechnung@rechnung-nr.test>'), target: 'abrechnung@rechnung-nr.test', sign: 'absender', why: ok('Die Domain gehört nicht zum Laden.', 'The domain does not belong to the shop.') },
      { role: 'betreff', text: L('Offene Rechnung', 'Unpaid invoice'), why: ok('Allein kein Warnzeichen, Rechnungen gibt es wirklich.', 'Not a warning sign by itself; invoices do exist.') },
      { role: 'text', text: L('Bitte heute bezahlen, sonst folgt das Inkasso.', 'Please pay today or debt collection follows.'), sign: 'drohung', why: ok('Drohung mit Kosten und Ärger.', 'A threat with costs and trouble.') },
      { role: 'anhang', text: L('Rechnung.pdf.exe', 'Invoice.pdf.exe'), sign: 'anhang', why: ok('Die Endung „exe“ ist ein Programm, das beim Öffnen ausgeführt würde. „pdf“ davor täuscht.', 'The ending “exe” is a program that would run when opened. The “pdf” before it misleads.') },
    ],
    verdict: L('Betrug: fremde Domain, Drohung und ein Programm als „Rechnung“ getarnt.', 'Fraud: foreign domain, threat and a program disguised as an “invoice”.'),
  },
  {
    id: 'gewinn',
    channel: 'mail',
    title: L('Du hast gewonnen', 'You have won'),
    official: 'kometenhof.example',
    fraud: true,
    typos: false,
    parts: [
      { role: 'absender', text: L('Kometenhof <gewinn@kometenhof.test>', 'Comet Yard <gewinn@kometenhof.test>'), target: 'gewinn@kometenhof.test', sign: 'absender', why: ok('Andere Endung als beim Laden (.example).', 'A different ending than the shop uses (.example).') },
      { role: 'betreff', text: L('Du hast eine Spielkonsole gewonnen!', 'You have won a games console!'), sign: 'gewinn', why: ok('Gewinn ohne Teilnahme.', 'A prize without having entered.') },
      { role: 'text', text: L('Melde dich mit deinem Spielkonto und Passwort an.', 'Sign in with your game account and password.'), sign: 'code', why: ok('Für einen Gewinn braucht niemand dein Passwort.', 'Nobody needs your password to give you a prize.') },
      { role: 'link', text: L('„Gewinn abholen“', '“Collect prize”'), target: 'https://kometenhof.test/gewinn', sign: 'link', why: ok('Die Domain ist kometenhof.test, nicht kometenhof.example.', 'The domain is kometenhof.test, not kometenhof.example.') },
    ],
    verdict: L('Betrug: Gewinn, Passwortfrage und fremde Endung.', 'Fraud: prize, password request and a different ending.'),
  },
  {
    id: 'buch',
    channel: 'mail',
    title: L('Buch bald fällig', 'Book due soon'),
    official: 'stadtbuecherei.example',
    fraud: false,
    typos: false,
    parts: [
      { role: 'absender', text: L('Stadtbücherei <ausleihe@stadtbuecherei.example>', 'City library <ausleihe@stadtbuecherei.example>'), target: 'ausleihe@stadtbuecherei.example', why: ok('Domain passt.', 'The domain matches.') },
      { role: 'betreff', text: L('Erinnerung: Rückgabe am Freitag', 'Reminder: return on Friday'), why: ok('Eine Frist, aber mit genügend Zeit und ohne Drohung.', 'A deadline, but with enough time and no threat.') },
      { role: 'text', text: L('Du kannst das Buch in der Bücherei oder online verlängern.', 'You can renew the book at the library or online.'), why: ok('Keine Forderung nach Passwort oder Geld.', 'No request for a password or money.') },
      { role: 'link', text: L('„Ausleihe ansehen“', '“View loans”'), target: 'https://www.stadtbuecherei.example/ausleihe', why: ok('Das Ziel hat die richtige Domain.', 'The target has the right domain.') },
    ],
    verdict: L('Echt: Absender und Link passen, kein Druck, keine Bitte um Geheimes.', 'Genuine: sender and link match, no pressure, no request for secrets.'),
  },
  {
    id: 'sport',
    channel: 'messenger',
    title: L('Sport fällt aus', 'PE cancelled'),
    official: 'schulportal.example',
    fraud: false,
    typos: true,
    parts: [
      { role: 'absender', text: L('Schulportal-App, Klasse 8b', 'School portal app, class 8b'), why: ok('Die Nachricht kommt in der App, in der du angemeldet bist.', 'The message arrives in the app you are signed into.') },
      { role: 'text', text: L('Morgen fällt die Sportstunde aus, bringt bitte euer Mathe-Buch mit.', 'PE is cancelled tomorrow, please bring your maths book.'), why: ok('Sachlich, ohne Forderung.', 'Factual, nothing demanded.') },
      { role: 'text', text: L('Vergesst die Stiffte nicht.', 'Dont forget your pens.'), why: ok('Ein Schreibfehler allein ist kein Warnzeichen. Menschen vertippen sich.', 'A typo alone is no warning sign. People make mistakes.') },
    ],
    verdict: L('Echt: nur eine Mitteilung, mit Tippfehler. Fehler allein beweisen keinen Betrug.', 'Genuine: just a notice, with a typo. Mistakes alone do not prove fraud.'),
  },
  {
    id: 'codesms',
    channel: 'sms',
    title: L('Dein Anmelde-Code', 'Your sign-in code'),
    official: 'plauderrad.example',
    fraud: false,
    typos: false,
    parts: [
      { role: 'absender', text: L('Plauderrad', 'Chatwheel'), why: ok('Du hast dich gerade selbst angemeldet und auf den Code gewartet.', 'You just signed in yourself and were expecting the code.') },
      { role: 'text', text: L('Dein Code ist 481 265. Gib ihn niemandem weiter.', 'Your code is 481 265. Do not share it with anyone.'), why: ok('Die Nachricht fragt nicht nach dem Code, sie warnt sogar davor.', 'The message does not ask for the code; it even warns against sharing.') },
      { role: 'text', text: L('Er ist 5 Minuten gültig.', 'It is valid for 5 minutes.'), why: ok('Eine kurze Gültigkeit schützt dich, sie drängt dich zu nichts.', 'A short validity protects you; it does not push you to do anything.') },
    ],
    verdict: L('Echt, wenn du ihn gerade angefordert hast. Kommt er unerwartet: nicht weitergeben, Passwort prüfen.', 'Genuine if you just requested it. If unexpected: do not share it, check your password.'),
  },
  {
    id: 'meldung',
    channel: 'mail',
    title: L('Neue Anmeldung', 'New sign-in'),
    official: 'plauderrad.example',
    fraud: false,
    typos: false,
    parts: [
      { role: 'absender', text: L('Plauderrad <sicherheit@plauderrad.example>', 'Chatwheel <sicherheit@plauderrad.example>'), target: 'sicherheit@plauderrad.example', why: ok('Domain passt.', 'The domain matches.') },
      { role: 'betreff', text: L('Anmeldung auf einem neuen Gerät', 'Sign-in on a new device'), why: ok('Sicherheitsmeldungen gibt es wirklich.', 'Security notices do exist.') },
      { role: 'text', text: L('Wenn du das nicht warst, öffne selbst die App und ändere dein Passwort.', 'If this wasn’t you, open the app yourself and change your password.'), why: ok('Sie fordert keinen Code und keinen Link: Du gehst den bekannten Weg selbst.', 'It asks for no code and no link: you take the known way yourself.') },
    ],
    verdict: L('Echt: Kein Link, kein Code, kein Druck. Du gehst selbst in die App.', 'Genuine: no link, no code, no pressure. You go into the app yourself.'),
  },
];

/* ------------------------------------------------------------------ */
/* Schutzziele                                                         */
/* ------------------------------------------------------------------ */

export const GOALS: Record<GoalId, { name: Txt; short: Txt; question: Txt }> = {
  v: { name: L('Vertraulichkeit', 'Confidentiality'), short: L('Vertraulich', 'Confidential'), question: L('Dürfen das nur die Berechtigten lesen?', 'Can only authorised people read it?') },
  i: { name: L('Integrität', 'Integrity'), short: L('Integer', 'Integrity'), question: L('Ist es unverändert und vollständig?', 'Is it unchanged and complete?') },
  f: { name: L('Verfügbarkeit', 'Availability'), short: L('Verfügbar', 'Available'), question: L('Ist es da, wenn man es braucht?', 'Is it there when needed?') },
  a: { name: L('Authentizität', 'Authenticity'), short: L('Echtheit', 'Authentic'), question: L('Stammt es wirklich von dem, der es sagt?', 'Does it really come from who it claims?') },
};

const w = (v: Txt, i: Txt, f: Txt, a: Txt): Record<GoalId, Txt> => ({ v, i, f, a });
const noV = L('Niemand Unbefugtes liest etwas.', 'Nobody unauthorised reads anything.');
const noI = L('An den Daten wird nichts verändert.', 'The data is not changed.');
const noF = L('Alles bleibt nutzbar.', 'Everything stays usable.');
const noA = L('Niemand gibt sich als jemand anderes aus.', 'Nobody pretends to be someone else.');

export const INCIDENTS: Incident[] = [
  { id: 'chat', title: L('Fremde lesen mit', 'Strangers read along'), story: L('Jemand Unbefugtes liest den Klassenchat mit.', 'Someone unauthorised reads the class chat.'), yes: ['v'], why: w(L('Ja: Nur Berechtigte sollen mitlesen.', 'Yes: only authorised people should read.'), noI, noF, noA) },
  { id: 'note', title: L('Note verändert', 'Grade changed'), story: L('In der Datenbank wird eine Note unbemerkt geändert.', 'A grade in the database is changed unnoticed.'), yes: ['i'], why: w(noV, L('Ja: Der Wert stimmt nicht mehr und niemand hat es erlaubt.', 'Yes: the value is wrong and nobody allowed it.'), noF, noA) },
  { id: 'server', title: L('Lernplattform weg', 'Learning platform down'), story: L('Am Abend vor der Prüfung ist der Server der Lernplattform ausgefallen.', 'The learning platform server fails the evening before an exam.'), yes: ['f'], why: w(noV, noI, L('Ja: Die Daten sind nicht erreichbar, wenn man sie braucht.', 'Yes: the data is unreachable when needed.'), noA) },
  { id: 'schulleitung', title: L('Falscher Absender', 'Fake sender'), story: L('Eine Mail gibt sich als Schulleitung aus und kommt von jemand anderem.', 'A mail claims to be from the head teacher but comes from someone else.'), yes: ['a'], why: w(noV, L('Es wird nichts Vorhandenes verändert, sondern etwas Neues vorgetäuscht.', 'Nothing existing is altered; something new is faked.'), noF, L('Ja: Der angebliche Absender ist nicht der wirkliche.', 'Yes: the claimed sender is not the real one.')) },
  { id: 'erpresser', title: L('Erpressungsprogramm', 'Ransomware'), story: L('Ein Erpressungsprogramm kopiert Dateien nach außen, verschlüsselt sie und verlangt Geld.', 'Ransomware copies files outside, encrypts them and demands money.'), yes: ['v', 'i', 'f'], why: w(L('Ja: Daten wurden kopiert und liegen bei Fremden.', 'Yes: data was copied and is in strangers’ hands.'), L('Ja: Die Dateien wurden ohne Erlaubnis verändert (überschrieben).', 'Yes: the files were altered without permission (overwritten).'), L('Ja: Du kommst nicht mehr an die Dateien.', 'Yes: you can no longer get at your files.'), noA) },
  { id: 'laptop', title: L('Laptop gestohlen', 'Laptop stolen'), story: L('Ein Laptop mit unverschlüsselter Festplatte und ohne Sicherung wird gestohlen.', 'A laptop with an unencrypted disk and no backup is stolen.'), yes: ['v', 'f'], why: w(L('Ja: Wer die Festplatte ausliest, sieht die Dateien.', 'Yes: whoever reads the disk sees the files.'), noI, L('Ja: Ohne Sicherung sind die Dateien für dich weg.', 'Yes: without a backup your files are gone.'), noA) },
  { id: 'konto', title: L('Konto übernommen', 'Account taken over'), story: L('Nach Phishing liest jemand deine Mails und schreibt in deinem Namen.', 'After phishing someone reads your mail and writes in your name.'), yes: ['v', 'a'], why: w(L('Ja: Fremde lesen deine Mails.', 'Yes: strangers read your mail.'), L('Es ist nicht gesagt, dass vorhandene Daten geändert werden.', 'Nothing says existing data is changed.'), L('Du kommst noch ins Konto, es ist nicht gesagt, dass es gesperrt ist.', 'Nothing says you are locked out.'), L('Ja: Nachrichten sehen aus, als kämen sie von dir.', 'Yes: messages look as if they come from you.')) },
  { id: 'unterwegs', title: L('Nummer ausgetauscht', 'Number swapped'), story: L('Unterwegs wird in einer Überweisung die Kontonummer ausgetauscht.', 'On the way, the account number in a transfer is swapped.'), yes: ['i'], why: w(L('Mitlesen wird nicht berichtet.', 'No reading along is reported.'), L('Ja: Die Nachricht kommt verändert an.', 'Yes: the message arrives altered.'), noF, L('Der Absender bleibt derselbe, nur der Inhalt ist anders.', 'The sender stays the same, only the content differs.')) },
  { id: 'wasser', title: L('Wasser im Serverraum', 'Water in the server room'), story: L('Wasser im Serverraum legt den Rechner mit allen Daten lahm.', 'Water in the server room stops the computer with all data.'), yes: ['f'], why: w(noV, L('Die Daten werden hier nicht absichtlich verändert; ob sie beschädigt sind, ist offen.', 'The data is not deliberately changed; whether it is damaged is open.'), L('Ja: Nichts ist mehr erreichbar. Nicht jede Gefahr ist ein Angriff.', 'Yes: nothing is reachable. Not every danger is an attack.'), noA) },
  { id: 'seite', title: L('Nachgemachte Seite', 'Imitation site'), story: L('Eine nachgemachte Anmeldeseite sieht aus wie das Schulportal und sammelt Passwörter.', 'An imitation sign-in page looks like the school portal and collects passwords.'), yes: ['v', 'a'], why: w(L('Ja: Die Passwörter gelangen an Fremde.', 'Yes: the passwords reach strangers.'), L('Das echte Portal wird nicht verändert.', 'The real portal is not changed.'), L('Das echte Portal läuft weiter.', 'The real portal keeps running.'), L('Ja: Die Seite gibt sich als das Schulportal aus.', 'Yes: the page pretends to be the school portal.')) },
];

/* ------------------------------------------------------------------ */
/* Schadprogramme                                                      */
/* ------------------------------------------------------------------ */

export type MalwareId = 'virus' | 'wurm' | 'trojaner' | 'erpresser';

export const MALWARE: { id: MalwareId; name: Txt; what: Txt; sign: Txt; protect: Txt }[] = [
  { id: 'virus', name: L('Virus', 'Virus'), what: L('Hängt sich an Dateien oder Programme und verbreitet sich, wenn jemand sie ausführt.', 'Attaches to files or programs and spreads when someone runs them.'), sign: L('Braucht einen Wirt und eine Handlung.', 'Needs a host and an action.'), protect: L('Nichts Unbekanntes ausführen, Updates, Virenschutz.', 'Run nothing unknown, updates, antivirus.') },
  { id: 'wurm', name: L('Wurm', 'Worm'), what: L('Verbreitet sich selbstständig über Netze, oft durch Lücken in Programmen.', 'Spreads by itself over networks, often through flaws in programs.'), sign: L('Braucht keinen Klick.', 'Needs no click.'), protect: L('Updates zeitnah einspielen, Firewall.', 'Install updates promptly, firewall.') },
  { id: 'trojaner', name: L('Trojaner', 'Trojan'), what: L('Gibt sich als nützliches Programm aus und tut im Verborgenen etwas anderes.', 'Poses as a useful program and secretly does something else.'), sign: L('Du holst ihn selbst ins Haus.', 'You bring it in yourself.'), protect: L('Programme nur aus bekannter Quelle.', 'Programs only from a trusted source.') },
  { id: 'erpresser', name: L('Erpressungsprogramm', 'Ransomware'), what: L('Verschlüsselt Dateien und verlangt Geld. Oft kommt es als Trojaner oder über eine Lücke.', 'Encrypts files and demands money. It often arrives as a Trojan or through a flaw.'), sign: L('Beschreibt die Wirkung, nicht den Weg.', 'Describes the effect, not the route.'), protect: L('Getrennte Sicherung. Zahlen hilft oft nicht.', 'A separate backup. Paying often does not help.') },
];

/* ------------------------------------------------------------------ */
/* Was tun?                                                            */
/* ------------------------------------------------------------------ */

export type ActionKind = 'stop' | 'pruefen' | 'melden' | 'loeschen' | 'passwort' | 'zweiter' | 'sperren' | 'erwachsene' | 'netz' | 'scan' | 'abmelden' | 'belege' | 'warnen' | 'nichts';

export const ACTIONS: Record<ActionKind, { do: Txt; why: Txt }> = {
  stop: { do: L('Nicht klicken, nicht antworten, nichts eingeben.', 'Do not click, reply or enter anything.'), why: L('Solange nichts eingegeben ist, ist meist noch nichts passiert.', 'As long as nothing is entered, usually nothing has happened yet.') },
  pruefen: { do: L('Selbst auf bekanntem Weg prüfen: App öffnen, Adresse selbst tippen oder unter bekannter Nummer anrufen.', 'Check yourself by a known way: open the app, type the address or call a number you know.'), why: L('So bestimmst du den Weg, nicht die Nachricht.', 'You choose the route, not the message.') },
  melden: { do: L('Melden: Schule, Anbieter oder die Meldefunktion der App.', 'Report it: to the school, the provider or via the app’s report button.'), why: L('Damit andere gewarnt werden. Melden hilft allen.', 'So others are warned. Reporting helps everyone.') },
  loeschen: { do: L('Die Nachricht danach löschen oder in den Spam-Ordner schieben.', 'Then delete the message or move it to spam.'), why: L('So tippt niemand später versehentlich darauf.', 'So nobody taps it by accident later.') },
  passwort: { do: L('Passwort sofort über den echten Weg ändern, am besten auf einem anderen Gerät, und überall, wo dasselbe benutzt wird.', 'Change the password at once via the real route, ideally on another device, and wherever the same one is used.'), why: L('Je schneller, desto weniger Zeit hat jemand mit dem alten.', 'The faster, the less time anyone has with the old one.') },
  zweiter: { do: L('Zweite Bestätigung (Zwei-Faktor) einschalten, siehe Simulation „Passwörter“.', 'Turn on a second factor; see the simulation “Passwords”.'), why: L('Ein Passwort allein genügt dann nicht mehr.', 'A password alone is then no longer enough.') },
  abmelden: { do: L('Alle anderen Anmeldungen beenden und Kontodaten (Mail, Telefon) prüfen.', 'End all other sessions and check the account details (mail, phone).'), why: L('Jemand könnte noch angemeldet sein oder die Daten geändert haben.', 'Someone may still be signed in or have changed details.') },
  sperren: { do: L('Karte oder Konto sofort sperren lassen, Nummer von der Karte oder der bekannten Seite.', 'Have the card or account blocked at once, using the number on the card or the known website.'), why: L('Nur das Geldinstitut kann Zahlungen stoppen.', 'Only the bank can stop payments.') },
  erwachsene: { do: L('Erwachsenen oder der Schule Bescheid sagen.', 'Tell an adult or your school.'), why: L('Niemand muss das allein regeln. Reinfallen ist kein Grund zur Scham.', 'Nobody has to sort this out alone. Being tricked is nothing to be ashamed of.') },
  netz: { do: L('Gerät vom Netz trennen: WLAN aus, Kabel ab.', 'Disconnect the device: Wi-Fi off, cable out.'), why: L('So kann nichts weiter gesendet oder auf andere Geräte verbreitet werden.', 'Then nothing more can be sent or spread to other devices.') },
  scan: { do: L('Gerät von einer fachkundigen Person oder mit aktuellem Schutzprogramm prüfen lassen.', 'Have the device checked by someone competent or with up-to-date security software.'), why: L('Ein Schutzprogramm findet viel, aber nicht alles.', 'Security software finds a lot, but not everything.') },
  belege: { do: L('Belege und Nachrichten aufheben, mit Erwachsenen Anzeige bei der Polizei erstatten.', 'Keep receipts and messages; with an adult, report it to the police.'), why: L('Die Belege helfen beim Zurückholen und Aufklären.', 'The evidence helps to recover money and investigate.') },
  warnen: { do: L('Freunde und Kontakte warnen: Nachrichten von dir könnten falsch sein.', 'Warn friends and contacts: messages from you may be fake.'), why: L('Gestohlene Konten werden oft für die nächsten Nachrichten benutzt.', 'Stolen accounts are often used for the next messages.') },
  nichts: { do: L('Keine weiteren Downloads erlauben, nichts installieren, Seite schließen.', 'Allow no downloads, install nothing, close the page.'), why: L('Nur das Ansehen einer Seite richtet bei aktuellem Gerät meist wenig an.', 'Merely viewing a page usually does little harm on an updated device.') },
};

export interface Situation {
  id: string;
  short: Txt;
  title: Txt;
  steps: ActionKind[];
}

export const SITUATIONS: Situation[] = [
  { id: 'nur-gesehen', short: L('Nachricht da', 'Message'), title: L('Nachricht kommt, noch nichts getan', 'Message arrives, nothing done yet'), steps: ['stop', 'pruefen', 'melden', 'loeschen'] },
  { id: 'geklickt', short: L('Link geöffnet', 'Link opened'), title: L('Link geöffnet, nichts eingegeben', 'Link opened, nothing entered'), steps: ['nichts', 'pruefen', 'scan', 'erwachsene', 'melden'] },
  { id: 'passwort', short: L('Passwort', 'Password'), title: L('Passwort auf der Seite eingegeben', 'Password entered on the page'), steps: ['passwort', 'abmelden', 'zweiter', 'erwachsene', 'warnen', 'melden'] },
  { id: 'geld', short: L('Geld, Bank', 'Money, bank'), title: L('Bankdaten eingegeben oder Geld überwiesen', 'Bank details entered or money sent'), steps: ['sperren', 'erwachsene', 'passwort', 'belege', 'melden'] },
  { id: 'anhang', short: L('Anhang', 'Attachment'), title: L('Anhang geöffnet, Gerät verhält sich seltsam', 'Attachment opened, device behaves oddly'), steps: ['netz', 'erwachsene', 'scan', 'passwort', 'melden'] },
  { id: 'code', short: L('Code weg', 'Code given'), title: L('Code an jemanden weitergegeben', 'Code given to someone'), steps: ['passwort', 'abmelden', 'erwachsene', 'warnen', 'melden'] },
];
