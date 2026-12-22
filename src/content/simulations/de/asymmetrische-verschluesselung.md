---
description: "Asymmetrische Verschlüsselung: Schlüsselaustausch, Schloss-Prinzip, digitale Signatur, Zertifikate, Rechnen mit kleinen Zahlen, Übungsaufgaben."
---

## Worum geht es?

Alice will Bob eine geheime Nachricht schicken. Eve kann alles mitlesen, was unterwegs ist. Deshalb verschlüsselt Alice die Nachricht. Dafür braucht sie einen **Schlüssel**.

Beim **symmetrischen** Verfahren gibt es genau **einen geteilten Schlüssel**. Damit wird verschlüsselt und auch entschlüsselt. Alice und Bob müssen ihn also beide kennen. Caesar ist ein Beispiel dafür. Und hier liegt das Problem: **Wie kommt der Schlüssel zu Bob, ohne dass Eve ihn sieht?**

Beim **asymmetrischen** Verfahren hat jede Person ein **Schlüsselpaar**: zwei Schlüssel, die zusammengehören. Was der eine verschließt, öffnet nur der andere.

| Begriff | Bedeutung |
|---|---|
| **symmetrisch** | derselbe Schlüssel zum Ver- und Entschlüsseln |
| **asymmetrisch** | zwei verschiedene Schlüssel, ein Paar |
| **öffentlicher Schlüssel** | darf jeder kennen |
| **privater Schlüssel** | behält man für sich und gibt ihn nie weiter |
| **Klartext** | die lesbare Nachricht |
| **Geheimtext** | die verschlüsselte Nachricht |
| **digitale Signatur** | ein Nachweis, von wem eine Nachricht kommt und dass sie unverändert ist |
| **Prüfzahl (Hashwert)** | ein kurzer Wert, der aus der Nachricht berechnet wird |
| **Zertifikat** | eine unterschriebene Aussage, wem ein öffentlicher Schlüssel gehört |

## Der Schlüsselaustausch

**Über die Leitung.** Alice denkt sich einen Schlüssel aus und schickt ihn an Bob. Eve hört die Leitung ab und kopiert ihn. Danach schickt Alice die verschlüsselte Nachricht. Eve kann sie öffnen. Die Verschlüsselung hat nichts genützt. [Schlüssel über die Leitung](?mode=austausch&wg=leitung&st=1)

**Beim Treffen.** Alice gibt Bob den Schlüssel direkt in die Hand. Eve sieht nichts davon. Später kann Eve nur den Geheimtext auffangen. [Schlüssel beim Treffen übergeben](?mode=austausch&wg=treffen&st=1)

Das Treffen ist sicher, aber umständlich. Mit jeder Webseite und jeder Person im Internet müsstest du dich vorher treffen. Das geht nicht. Dieses Problem heißt **Problem des Schlüsselaustauschs**.

## Wie viele Schlüssel braucht man?

In einer Gruppe sollen alle mit allen geheim schreiben können.

**Symmetrisch** braucht jedes Paar einen eigenen Schlüssel. Bei n Personen hat jede Person n − 1 Partner. Dabei wird jedes Paar zweimal gezählt:

**n · (n − 1) : 2**

**Asymmetrisch** hat jede Person ein Schlüsselpaar, also zwei Schlüssel:

**2 · n**

| Personen | symmetrisch | asymmetrisch |
|---|---|---|
| 2 | 1 | 4 |
| 5 | 10 | 10 |
| 10 | 45 | 20 |
| 20 | 190 | 40 |

Bei sehr kleinen Gruppen ist symmetrisch sparsamer. Bei **5 Personen** sind es beide Male 10 Schlüssel. Danach wächst die symmetrische Zahl viel schneller. [5 Personen: Gleichstand](?mode=anzahl&n=5) oder [20 Personen](?mode=anzahl&n=20)

Außerdem muss bei der symmetrischen Lösung jede Person viele Schlüssel geheim halten. Bei der asymmetrischen Lösung ist es nur einer: der eigene private Schlüssel.

## Das Schloss-Prinzip

Stell dir vor, Bob verteilt **offene Vorhängeschlösser**. Den einzigen Schlüssel dazu behält er.

1. Bob legt ein offenes Schloss öffentlich aus. Jeder darf es nehmen.
2. Alice legt ihre Nachricht in eine Kiste und drückt das Schloss zu. Dafür braucht sie keinen Schlüssel.
3. Jetzt kann nicht einmal Alice die Kiste wieder öffnen.
4. Bob öffnet sie mit seinem Schlüssel.

[Das Schloss-Prinzip Schritt für Schritt](?mode=schloss&sq=ablauf&st=1)

Das offene Schloss steht für den **öffentlichen** Schlüssel. Bobs Schlüssel steht für den **privaten** Schlüssel. Niemand musste vorher einen geheimen Schlüssel verschicken.

**Wer benutzt wessen Schlüssel?**

| Ziel | Wer handelt | Welcher Schlüssel |
|---|---|---|
| verschlüsseln | Absender | **öffentlicher** Schlüssel der Person, die lesen soll |
| entschlüsseln | Empfänger | **privater** Schlüssel des Empfängers |
| unterschreiben | Absender | **privater** Schlüssel des Absenders |
| Signatur prüfen | alle | **öffentlicher** Schlüssel des Absenders |

[Vier Schlüssel ausprobieren](?mode=schloss&sq=test&lk=1)

**Grenzen des Bildes.** Ein echter öffentlicher Schlüssel ist kein Schloss, sondern eine **Zahl** (genauer: ein Paar von Zahlen). Er lässt sich beliebig oft kopieren. Und die digitale Signatur passt nicht zum Schloss: Ein Schloss drückt man ohne Schlüssel zu. Für die Signatur passt besser das Bild eines **Siegels** oder **Stempels**: Nur du hast den Stempel, aber alle können den Abdruck vergleichen.

## Die digitale Signatur

Manchmal soll eine Nachricht gar nicht geheim sein. Bob will aber sicher sein: Sie kommt wirklich von Alice und wurde unterwegs nicht verändert. Dafür gibt es die **digitale Signatur**.

1. Aus der Nachricht wird eine kurze **Prüfzahl** (Hashwert) berechnet.
2. Alice rechnet mit ihrem **privaten** Schlüssel. So entsteht die Signatur.
3. Nachricht und Signatur werden gemeinsam verschickt.
4. Bob berechnet selbst die Prüfzahl der angekommenen Nachricht.
5. Bob öffnet die Signatur mit Alices **öffentlichem** Schlüssel.
6. Sind beide Zahlen gleich, ist die Signatur gültig.

[Alice unterschreibt, Bob prüft](?mode=signatur&an=keiner&nm=1&st=1)

Ändert Eve den Text, passt die Signatur nicht mehr. Eine neue Signatur kann sie nicht berechnen, weil ihr Alices privater Schlüssel fehlt. [Eve ändert den Text](?mode=signatur&an=text&nm=1&st=1) Unterschreibt Eve mit ihrem eigenen Schlüssel, fällt das bei der Prüfung ebenfalls auf. [Eve unterschreibt selbst](?mode=signatur&an=falsch&nm=2&st=1)

**Eine Signatur hält nichts geheim.** Eve kann Nachricht und Signatur lesen. Wer beides will, verschlüsselt und unterschreibt.

**Die Lern-Prüfzahl ist nicht sicher.** In der Simulation addierst du die Buchstabennummern (A = 1, …, Z = 26) und die Ziffern und nimmst den Rest beim Teilen durch 33. Es gibt nur 33 mögliche Werte, also haben viele Texte dieselbe Prüfzahl. Schon vertauschte Buchstaben ändern sie nicht. Echte Hashwerte sind viel länger, und niemand soll gezielt zwei Texte mit gleichem Wert finden können.

Die Rechnung in der Simulation zeigt das Prinzip mit RSA-Zahlen. Echte Signaturverfahren rechnen aufwendiger, und es gibt auch andere Verfahren.

## Wem gehört der Schlüssel?

Alice braucht Bobs öffentlichen Schlüssel. Aber woher weiß sie, dass er wirklich von Bob ist?

Eve sitzt in der Leitung. Sie hält Bobs Schlüssel auf und schickt Alice **ihren eigenen** mit dem Namen „Bob“. Alice verschlüsselt damit. Eve öffnet die Nachricht, liest sie, verschlüsselt sie neu für Bob und schickt sie weiter. Keiner merkt etwas. Das heißt **Man-in-the-Middle-Angriff** (Angriff durch eine Person in der Mitte). [Eve tauscht den Schlüssel aus](?mode=echt&zk=ohne&st=1)

Das Verfahren ist dabei nicht geknackt worden. Alice hatte nur den falschen Schlüssel.

Dagegen helfen zwei Wege:

- **Zertifikat:** Eine Zertifizierungsstelle (CA), der Alice vertraut, unterschreibt: „Dieser Schlüssel gehört zu Bob.“ Alice prüft diese Unterschrift mit dem öffentlichen Schlüssel der Stelle. [Zertifikat: der Angriff fällt auf](?mode=echt&zk=mit&st=1)
- **Fingerabdruck vergleichen:** Aus dem Schlüssel wird eine kurze Prüfzahl berechnet. Alice und Bob vergleichen sie, zum Beispiel beim Treffen oder am Telefon. Stimmt sie überein, haben beide den echten Schlüssel.

## Rechnen mit kleinen Zahlen

Wie kann ein Schlüssel verschließen und nur ein anderer öffnen? Ein Verfahren, das so etwas kann, heißt **RSA**, benannt nach Rivest, Shamir und Adleman (1977 entwickelt, 1978 veröffentlicht). Die Simulation rechnet mit winzigen Zahlen, damit du alles nachvollziehen kannst.

**Die Uhr.** Auf einer Uhr mit n Stunden zählt nur der Rest beim Teilen durch n. Dafür schreibt man **mod n**. Beispiel: 100 mod 33 = 1, denn 100 = 3 · 33 + 1.

**Ein Beispiel.** Bob hat n = 33 (aus den Primzahlen 3 und 11). Sein öffentlicher Schlüssel ist (n = 33, e = 3), sein privater d = 7. Alice will die Zahl m = 4 schicken.

**Verschlüsseln: 4³ mod 33**

| Rechnung | Rest |
|---|---|
| 4 · 4 = 16 | 16 |
| 16 · 4 = 64 | 31 |

Die Geheimzahl ist **31**.

**Entschlüsseln: 31⁷ mod 33**

| Rechnung | Rest |
|---|---|
| 31 · 31 = 961 | 4 |
| 4 · 31 = 124 | 25 |
| 25 · 31 = 775 | 16 |
| 16 · 31 = 496 | 1 |
| 1 · 31 = 31 | 31 |
| 31 · 31 = 961 | 4 |

Die Nachricht **4** ist wieder da. [Diese Rechnung Schritt für Schritt](?mode=zahlen&zt=rechnen&pq=33&m=4&wy=ver&st=1)

**Warum passt d = 7?** Aus den beiden Primzahlen 3 und 11 rechnet man (3 − 1) · (11 − 1) = 2 · 10 = 20. Die Zahl d wird so gewählt, dass e · d beim Teilen durch 20 den Rest 1 lässt. Hier ist 3 · 7 = 21, und 21 = 1 · 20 + 1. Dass dann wirklich die Nachricht zurückkommt, folgt aus einem Satz der Zahlentheorie.

**Der Angriff.** n ist öffentlich. Wer n in die beiden Primzahlen zerlegen kann, kann d genauso berechnen wie Bob. Bei 33 = 3 · 11 geht das sofort. Bei größeren Zahlen braucht man viel mehr Versuche. [Angriff auf n](?mode=zahlen&zt=angriff&gz=10403)

Echte Schlüssel haben ein n mit 2048 Bit oder mehr, das sind über 600 Stellen. Bisher ist kein Verfahren bekannt, das so ein n mit heutigen Computern in brauchbarer Zeit zerlegt.

**Achtung, Lernmodell.** Echtes RSA füllt die Nachricht vor dem Verschlüsseln mit **Zufall** auf. Sonst würden gleiche Nachrichten immer gleiche Geheimzahlen ergeben, und Eve könnte raten und vergleichen. Außerdem bleiben bei kleinen Zahlen manche Nachrichten beim Verschlüsseln gleich (0 und 1 immer).

## In der Praxis

Asymmetrisch zu rechnen ist langsam. Deshalb nutzt man meist **hybride** Verfahren: Mit dem asymmetrischen Teil wird nur ein kurzer gemeinsamer Schlüssel vereinbart und die Echtheit geprüft. Die Daten selbst werden dann symmetrisch verschlüsselt.

- **Webseiten:** Beim Aufruf einer Seite mit „https“ weist der Server ein Zertifikat vor. Danach vereinbaren Browser und Server Schlüssel für die Verbindung.
- **Messenger:** Viele verschlüsseln Ende-zu-Ende und bieten an, Sicherheitsnummern (Fingerabdrücke) zu vergleichen.
- **Software-Updates:** Der Hersteller signiert das Update. Dein Gerät prüft die Signatur, bevor es installiert.

**Quantencomputer:** Ein ausreichend großer Quantencomputer könnte RSA und ähnliche Verfahren brechen. Solche Computer gibt es bisher nicht in der nötigen Größe. Neue Verfahren, die auch dagegen schützen sollen, werden bereits eingeführt.

## So benutzt du die Simulation

In den Abläufen gehst du mit „Nächster Schritt“, „Zurück“, „Anfang“ und „Ende“ durch die Schritte oder spielst sie ab.

- **Schlüsselaustausch:** Wähle „über die Leitung“ oder „beim Treffen“. Tippe eine Person an, um zu sehen, was sie lesen kann.
- **Schlüssel zählen:** Ändere die Zahl der Personen (2 bis 20). Tippe eine Person an.
- **Schloss-Prinzip:** „Ablauf“ zeigt die Schritte. Bei „Ausprobieren“ wählst du oben den Schlüssel zum Verschlüsseln, unten den zum Öffnen. „Neu probieren“ setzt die Wahl zurück.
- **Digitale Signatur:** Wähle unter „Was macht Eve?“: nur mitlesen, Text ändern oder selbst unterschreiben. Es gibt vier Nachrichten.
- **Wem gehört der Schlüssel?:** Vergleiche den Ablauf ohne und mit Zertifikat.
- **Kleine Zahlen:** Bei „Rechnen“ wählst du die Primzahlen, die Nachricht und ob verschlüsselt oder unterschrieben wird. Bei „Angriff auf n“ tippst du eine Zeile an.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus. Antwort wählen oder Zahl eingeben, dann „Prüfen“.

## Ausprobieren

1. [Über die Leitung](?mode=austausch&wg=leitung&st=1): In welchem Schritt bekommt Eve den Schlüssel?
2. [Zehn Personen](?mode=anzahl&n=10&pe=1): Wie viele Schlüssel muss Person 1 jeweils geheim halten?
3. [Schlüssel ausprobieren](?mode=schloss&sq=test&lk=1): Welcher öffnet, und wer hat ihn?
4. [Mit dem privaten Schlüssel verschlüsseln](?mode=schloss&sq=test&lk=4): Ist die Nachricht geheim?
5. [Eve ändert den Text](?mode=signatur&an=text&nm=4&st=1): Woran merkt Bob das?
6. [Eve tauscht den Schlüssel](?mode=echt&zk=ohne&st=1): Wo hätte Alice misstrauisch werden können?
7. [Rechnen mit n = 55](?mode=zahlen&zt=rechnen&pq=55&m=2&wy=ver&st=1): Kommt die 2 am Ende wieder heraus?
8. [Üben: 12 Aufgabenarten](?mode=ueben&qn=1): sechs auf Grundniveau, sechs auf erhöhtem Niveau.

## Aufgaben

Überlege oder rechne zuerst, dann prüfe mit der Simulation.

**Grundniveau**

**1. Welcher Schlüssel?** Bob will Alice eine geheime Nachricht schicken. Mit welchem Schlüssel verschlüsselt er? [Zur Kontrolle](?mode=schloss&sq=ablauf&st=1&_hide=1)

<details>
<summary>Lösung</summary>

Mit **Alices öffentlichem** Schlüssel. Nur Alice hat den privaten Schlüssel dazu. Die Simulation zeigt denselben Ablauf andersherum: Alice schreibt an Bob.

</details>

**2. Symmetrisch zählen.** 6 Personen wollen einander geheim schreiben, symmetrisch. Wie viele Schlüssel braucht die Gruppe? [Zur Kontrolle](?mode=anzahl&n=6&_hide=1)

<details>
<summary>Lösung</summary>

Jede Person hat 5 Partner, jedes Paar wird doppelt gezählt: 6 · 5 : 2 = **15** Schlüssel.

</details>

**3. Asymmetrisch zählen.** 12 Personen benutzen asymmetrische Verschlüsselung. Wie viele Schlüssel gibt es insgesamt? Vergleiche mit symmetrisch. [Zur Kontrolle](?mode=anzahl&n=12&_hide=1)

<details>
<summary>Lösung</summary>

Asymmetrisch: 12 · 2 = **24** Schlüssel. Symmetrisch wären es 12 · 11 : 2 = 66. Geheim halten muss asymmetrisch jede Person nur einen Schlüssel.

</details>

**4. Wer öffnet?** Eine Nachricht wurde mit Alices öffentlichem Schlüssel verschlüsselt. Welcher Schlüssel öffnet sie, und wer kann das? [Zur Kontrolle](?mode=schloss&sq=test&lk=3&_hide=1)

<details>
<summary>Lösung</summary>

Nur **Alices privater** Schlüssel. Also kann nur **Alice** die Nachricht lesen. Auch die Person, die verschlüsselt hat, kann sie damit nicht wieder öffnen.

</details>

**5. Schlüssel unterwegs.** Alice verschlüsselt symmetrisch und schickt den Schlüssel über die Leitung. Wer kann die Nachricht am Ende lesen? Begründe. [Zur Kontrolle](?mode=austausch&wg=leitung&st=2&_hide=1)

<details>
<summary>Lösung</summary>

**Alice, Bob und Eve.** Eve kopiert den Schlüssel auf der Leitung. Damit öffnet sie später auch den Geheimtext. Der Schlüssel hätte selbst geheim übertragen werden müssen.

</details>

**6. Signieren und prüfen.** Alice unterschreibt eine Nachricht an Bob. Mit welchem Schlüssel unterschreibt sie, mit welchem prüft Bob? Bleibt die Nachricht dabei geheim? Überlege und probiere dann die Schlüssel aus. [Zur Kontrolle](?mode=schloss&sq=test&lk=1&_hide=1)

<details>
<summary>Lösung</summary>

Alice unterschreibt mit **ihrem privaten** Schlüssel. Bob prüft mit **Alices öffentlichem** Schlüssel. Die Nachricht ist **nicht geheim**: Wer mitliest, sieht sie.

</details>

**Erhöhtes Niveau**

**7. Verschlüsseln rechnen.** Der öffentliche Schlüssel ist n = 55, e = 3. Verschlüssele die Zahl 7. [Zur Kontrolle](?mode=zahlen&zt=rechnen&pq=55&m=7&wy=ver&st=1&_hide=1)

<details>
<summary>Lösung</summary>

7 · 7 = 49. 49 · 7 = 343, 343 − 6 · 55 = 13. Die Geheimzahl ist **13**.

</details>

**8. Entschlüsseln rechnen.** Bob bekommt die Geheimzahl 26. Sein privater Schlüssel ist n = 33, d = 7. Berechne 26⁷ mod 33. Prüfe mit dem öffentlichen Schlüssel e = 3. In der Simulation läuft dieselbe Rechnung beim Unterschreiben der Zahl 26. [Zur Kontrolle](?mode=zahlen&zt=rechnen&pq=33&m=26&wy=sig&st=1&_hide=1)

<details>
<summary>Lösung</summary>

Nur Reste behalten: 26 · 26 = 676 → 16; 16 · 26 = 416 → 20; 20 · 26 = 520 → 25; 25 · 26 = 650 → 23; 23 · 26 = 598 → 4; 4 · 26 = 104 → 5. Die Nachricht ist **5**. Probe: 5 · 5 = 25, 25 · 5 = 125 → 26. Das passt.

</details>

**9. Veränderte Nachricht.** Alice unterschreibt „Treffen um 3 Uhr“. Ihre Prüfzahl ist 26, die Signatur ist 5. Eve macht daraus „Treffen um 8 Uhr“ und lässt die Signatur stehen. Alices öffentlicher Schlüssel ist n = 33, e = 3. Was rechnet Bob, und was folgt? [Zur Kontrolle](?mode=signatur&an=text&nm=1&st=4&_hide=1)

<details>
<summary>Lösung</summary>

Die neue Ziffer ist um 5 größer. Aus der Buchstaben-Ziffern-Summe 158 wird 163, und 163 mod 33 = **31**. Die Signatur öffnen: 5³ mod 33: 5 · 5 = 25, 25 · 5 = 125 → **26**. 26 ≠ 31: Die Signatur ist **ungültig**. Bob weiß, dass etwas verändert wurde.

</details>

**10. Man-in-the-Middle.** Eve hält Bobs öffentlichen Schlüssel auf, bevor er bei Alice ankommt. Beschreibe, wie sie die Nachricht lesen kann, ohne dass jemand es merkt. [Zur Kontrolle](?mode=echt&zk=ohne&st=2&_hide=1)

<details>
<summary>Lösung</summary>

Eve schickt Alice ihren eigenen öffentlichen Schlüssel unter dem Namen „Bob“. Alice verschlüsselt damit. Eve fängt die Nachricht ab, öffnet sie mit ihrem privaten Schlüssel, liest sie, verschlüsselt sie mit Bobs echtem öffentlichem Schlüssel neu und schickt sie weiter. Das Verfahren ist nicht gebrochen, nur der Schlüssel war falsch.

</details>

**11. n zerlegen.** Bob nutzt n = 323 und e = 5. Zerlege n. Bestimme dann d mit 0 < d < 288, sodass 5 · d beim Teilen durch 288 den Rest 1 lässt. Warum ist das für echte Schlüssel kein Problem? [Zur Kontrolle](?mode=zahlen&zt=angriff&gz=323&_hide=1)

<details>
<summary>Lösung</summary>

323 = **17 · 19**. Also (17 − 1) · (19 − 1) = 16 · 18 = 288. Es ist 5 · 173 = 865 = 3 · 288 + 1, also **d = 173**. Echte n haben über 600 Stellen. Dafür ist bisher kein brauchbares Zerlegungsverfahren für heutige Computer bekannt.

</details>

**12. Zertifikat.** Eve schickt Alice wieder ihren eigenen Schlüssel als „Bob“, aber Alice prüft Zertifikate. Warum fällt der Angriff auf? Wem muss Alice dafür vertrauen? [Zur Kontrolle](?mode=echt&zk=mit&st=2&_hide=1)

<details>
<summary>Lösung</summary>

Ein gültiges Zertifikat für „Bob“ braucht die Unterschrift der Zertifizierungsstelle. Eve hat keine und kann sie nicht fälschen, weil ihr der private Schlüssel der Stelle fehlt. Alice muss der **Stelle** vertrauen und ihren echten öffentlichen Schlüssel schon haben. Prüft die Stelle schlecht oder wird sie angegriffen, hilft das Zertifikat nicht.

</details>

## Unplugged: Schlösser und Kiste

**Material:** eine abschließbare Kiste oder ein Beutel, mehrere Vorhängeschlösser mit Schlüsseln, Zettel.

1. Jede Person, die Nachrichten empfangen will, legt ihr **offenes** Schloss in die Mitte und behält den Schlüssel.
2. Wer schreibt, legt den Zettel in die Kiste und drückt das Schloss der Empfängerin zu.
3. Die Kiste wandert durch die Klasse. Eine Person spielt Eve und darf sie ansehen, aber nicht aufbrechen.
4. Die Empfängerin öffnet mit ihrem Schlüssel.

**Ohne Schlösser:** Umschläge gehen auch. Ein Umschlag mit dem Namen der Empfängerin steht für „mit ihrem Schloss verschlossen“, und nur sie darf ihn öffnen. Das ist eine Spielregel, keine echte Sicherheit.

**Zusatz Man-in-the-Middle:** Eve tauscht heimlich ein Schloss gegen ihr eigenes mit fremdem Namensschild. Wie könnte die Klasse das verhindern?

## Für Lehrkräfte

**Einsatz:** Die Simulation passt nach einer Einheit zu Caesar oder einem anderen symmetrischen Verfahren. Das Schloss-Prinzip und die Signatur kommen ohne Mathematik aus. Die Rechnung mit kleinen Zahlen setzt Reste beim Teilen voraus und eignet sich eher für höhere Klassen.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Allgemein formuliert fördert die Simulation das Analysieren und Bewerten von Verfahren, das Modellieren von Abläufen, das Argumentieren über Sicherheit und das Beurteilen von Schutzmaßnahmen im Umgang mit Daten.

**Verlauf:**

| Phase | Inhalt | Material |
|---|---|---|
| Einstieg | Wie kommt der Schlüssel zu Bob? | „Schlüsselaustausch“, Aufgabe 5 |
| Erarbeitung 1 | Schlüssel zählen | „Schlüssel zählen“, Aufgaben 2 und 3 |
| Erarbeitung 2 | Schloss-Prinzip | „Schloss-Prinzip“, Unplugged, Aufgaben 1 und 4 |
| Vertiefung 1 | Signatur, Echtheit | „Digitale Signatur“, „Wem gehört der Schlüssel?“, Aufgaben 6, 9, 10, 12 |
| Vertiefung 2 | Rechnen, Angriff | „Kleine Zahlen“, Aufgaben 7, 8, 11 |
| Sicherung | Wiederholen | „Üben“ |

**Typische Fehlvorstellungen:**

| Fehlvorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Man verschlüsselt mit dem eigenen öffentlichen Schlüssel.“ | Man nimmt den öffentlichen Schlüssel der Person, die lesen soll. | [Schloss-Prinzip](?mode=schloss&sq=ablauf&st=3) |
| „Der öffentliche Schlüssel muss geheim bleiben.“ | Er darf allen bekannt sein. Geheim bleibt nur der private. | [Offenes Schloss für alle](?mode=schloss&sq=ablauf&st=2) |
| „Mit dem öffentlichen Schlüssel kann man auch wieder öffnen.“ | Nur der private Partner öffnet. | [Derselbe Schlüssel passt nicht](?mode=schloss&sq=test&lk=1&ok=1) |
| „Eine Signatur macht die Nachricht geheim.“ | Sie zeigt Herkunft und Unverändertheit, lesbar bleibt die Nachricht. | [Signatur](?mode=signatur&an=keiner&nm=1&st=4) |
| „Asymmetrisch ist immer besser.“ | Es ist langsamer und braucht in sehr kleinen Gruppen mehr Schlüssel. In der Praxis werden beide kombiniert. | [Drei Personen](?mode=anzahl&n=3) |
| „Ein öffentlicher Schlüssel beweist, von wem er kommt.“ | Er trägt keinen Beweis. Man braucht Zertifikat oder Fingerabdruck. | [Eve tauscht den Schlüssel](?mode=echt&zk=ohne&st=3) |

**Grenzen der Simulation:** Die Zahlen sind winzig und nur zum Verstehen da. Zufälliges Auffüllen fehlt, die Prüfzahl ist vereinfacht, und echte Signatur- und Schlüsselvereinbarungsverfahren sind aufwendiger. Zertifikatsketten, Sperrlisten und Fehler bei der Prüfung kommen nicht vor. Die Versuche beim Zerlegen zählen nur einfache Probedivision; echte Angreifer nutzen bessere Verfahren.

**Differenzierung:** Die Aufgaben 1 bis 6 sind Grundniveau, 7 bis 12 erhöhtes Niveau. Zur Unterstützung dienen das Schloss-Bild, die Tabelle „Wer benutzt wessen Schlüssel?“ und die Schrittfolge. Stärkere Gruppen untersuchen den Man-in-the-Middle-Angriff oder rechnen mit n = 85. Die Links tragen die Einstellungen und lassen sich direkt verteilen.
