---
description: "Hashwerte und digitale Signatur: Lern-Hashfunktion, Kollisionen, Dateien prüfen, unterschreiben, Zertifikate und Passwörter mit Salt."
---

## Worum geht es?

Wie merkt man, ob eine Datei unterwegs verändert wurde? Wie zeigt man, dass eine Nachricht wirklich von einer bestimmten Person stammt? Beides beruht auf **Hashwerten**.

Eine **Hashfunktion** macht aus beliebig langen Daten eine kurze Zahl mit **fester Länge**, den **Hashwert**. Er wirkt wie ein **Fingerabdruck** des Textes.

| Begriff | Bedeutung |
|---|---|
| **Hashfunktion** | Rechenvorschrift, die aus Daten einen kurzen Wert macht |
| **Hashwert** | dieser Wert, immer gleich lang |
| **Kollision** | zwei verschiedene Eingaben mit demselben Hashwert |
| **Einbahnstraße** | aus dem Wert lässt sich die Eingabe nicht zurückrechnen |
| **digitale Signatur** | Nachweis, von wem eine Nachricht kommt und dass sie unverändert ist |
| **Zertifikat** | unterschriebene Aussage, wem ein öffentlicher Schlüssel gehört |
| **Salt** | zufällige Zeichen, die vor dem Hashen an ein Passwort gehängt werden |

**Achtung, Lernmodell.** Die Hashfunktion in der Simulation hat nur 8 bis 32 Bit und ist **nicht sicher**. Echte Hashfunktionen liefern zum Beispiel 256 Bit.

## Eigenschaften eines Hashwerts

**Gleiche Eingabe, gleicher Wert.** Deshalb kann jeder nachrechnen.

**Kleine Änderung, ganz anderer Wert.** Ändere ein einziges Zeichen: Im Mittel kippt etwa die Hälfte der Bit. [Ein Zeichen anders](?mode=hash&hp=vergleich&t1=Hallo%20Bob%21&t2=Hallo%20Bob%3F&hb=16)

**Immer gleich lang.** Ein Buchstabe und ein ganzer Satz bekommen gleich viele Bit. [Kurzer und langer Text](?mode=hash&t1=A&t2=Ein%20sehr%20langer%20Satz%20mit%20vielen%20W%C3%B6rtern&hb=16)

**Einbahnstraße.** Ein Hashwert ist **keine Verschlüsselung**: Es gibt keinen Schlüssel, der ihn wieder lesbar macht. Wer die Eingabe sucht, muss probieren. Ein passender Text muss nicht der ursprüngliche sein. [Rückwärts?](?mode=hash&hp=rueck&t1=Kuchen&rv=0)

**So wird gerechnet.** Die Lern-Hashfunktion mischt Byte für Byte in eine Zahl ein, rührt am Ende kräftig um und behält die oberen Bit. [Rechenweg ansehen](?mode=hash&hp=weg&t1=Kuchen&hb=16)

## Kollisionen

Es gibt unendlich viele Texte, aber bei k Bit nur 2^k Werte. Also **muss** es Texte mit gleichem Wert geben (Schubfachprinzip).

Zufällig findet man eine Kollision viel früher, als man denkt. Schon nach etwa $1{,}25 \cdot \sqrt{2^k}$ Texten haben oft zwei denselben Wert. Das ist wie beim **Geburtstagsproblem**: Ab 23 Personen haben mit einer Wahrscheinlichkeit von mehr als 50 % mindestens zwei am selben Tag Geburtstag. [Kollision bei 8 Bit](?mode=kollision&ar=paar&kb=8&se=1&st=45)

| Bit | Werte | Versuche bis zu irgendeiner Kollision (ungefähr) |
|---|---|---|
| 8 | 256 | 20 |
| 16 | 65 536 | 321 |
| 24 | 16 777 216 | 5134 |

Soll ein zweiter Text zu **einem bestimmten** Text passen, braucht man etwa 2^k Versuche. [Zwilling zu einem Brief](?mode=kollision&ar=ziel&kb=12&se=2&st=1)

Ein gleicher Hashwert heißt deshalb nur: **sehr wahrscheinlich** dieselbe Datei. Sichere Hashfunktionen sind so lang und so gebaut, dass niemand zwei passende Eingaben finden kann.

## Integrität: Ist die Datei unverändert?

Alice stellt eine Datei bereit und nennt den Hashwert. Bob rechnet ihn selbst nach und vergleicht.

- **Übertragungsfehler:** Die Werte sind verschieden, der Fehler fällt auf. [Datei beschädigt](?mode=integritaet&an=zufall&wo=mit&st=1)
- **Fälscher, gleicher Weg:** Mallory tauscht Datei **und** Hashwert aus. Bob merkt nichts. [Fälscher](?mode=integritaet&an=faelscher&wo=mit&st=5)
- **Hashwert auf eigenem Weg:** Kommt der Wert zum Beispiel von einem Aushang, den Mallory nicht ändern kann, fällt die Fälschung auf. [Eigener Weg](?mode=integritaet&an=faelscher&wo=getrennt&st=5)

## Digitale Signatur

Alice unterschreibt nicht den ganzen Text, sondern seinen Hashwert.

1. Alice berechnet den Hashwert der Nachricht.
2. Sie rechnet ihn mit ihrem **privaten** Schlüssel zur Signatur um.
3. Nachricht und Signatur werden verschickt. **Die Nachricht bleibt lesbar.**
4. Bob hasht die Nachricht und öffnet die Signatur mit Alices **öffentlichem** Schlüssel.
5. Sind beide Zahlen gleich, ist die Signatur gültig.

[Alice unterschreibt, Bob prüft](?mode=signatur&sa=keiner&nm=1&st=1)

| Fall | Ergebnis | Grund |
|---|---|---|
| Nachricht geändert | ungültig | Hashwert passt nicht mehr |
| Signatur geändert | ungültig | Geöffnet ergibt sich ein anderer Wert |
| falscher öffentlicher Schlüssel | ungültig | gehört nicht zum privaten Schlüssel |
| Signatur kopiert | ungültig | gehört zu einer anderen Nachricht |
| Fälscher unterschreibt selbst | ungültig | anderer privater Schlüssel |
| mit öffentlichem Schlüssel „signiert“ | ungültig | Signieren geht nur mit dem privaten |
| anderer Text, gleicher Hashwert | **gültig** | Hashwert zu kurz: Kollision |

[Nachricht geändert](?mode=signatur&sa=text&nm=1&st=5) · [Öffentlicher Schlüssel](?mode=signatur&sa=oeffentlich&nm=2&st=5) · [Gleicher Hashwert](?mode=signatur&sa=kollision&nm=1&st=5)

Die Rechnung nutzt das Prinzip von RSA mit sehr kleinen Zahlen. Echte Verfahren füllen den Hashwert vorher auf und rechnen mit sehr großen Zahlen. Wie man mit kleinen Zahlen rechnet, zeigt die Simulation zur asymmetrischen Verschlüsselung.

## Zertifikate

Woher weiß Bob, dass der öffentliche Schlüssel wirklich Alice gehört? Eine vertrauenswürdige Stelle unterschreibt das in einem **Zertifikat**. Für Webseiten entsteht eine **Kette**:

**Wurzel** unterschreibt **Zwischenstelle**, diese unterschreibt **Webseite**.

Der Browser kennt die Wurzeln, denen er vertraut. Er prüft von unten nach oben: Name, Datum, Aussteller, Signatur und ob die Wurzel bekannt ist. [Kette prüfen](?mode=zertifikat&zf=ok&st=1)

- **Abgelaufen:** [Beispiel](?mode=zertifikat&zf=abgelaufen&st=4)
- **Falscher Name:** [Beispiel](?mode=zertifikat&zf=name&st=4)
- **Unbekannte Wurzel:** [Beispiel](?mode=zertifikat&zf=wurzel&st=4)
- **Glied fehlt:** [Beispiel](?mode=zertifikat&zf=fehlt&st=4)
- **Inhalt geändert:** [Beispiel](?mode=zertifikat&zf=geaendert&st=4)

**Was das Schloss im Browser sagt:** Die Verbindung ist verschlüsselt und das Zertifikat passt zur Adresse. Es sagt **nicht**, dass die Seite ehrlich ist. Auch eine Betrugsseite mit ähnlichem Namen kann ein gültiges Zertifikat haben. [Ähnlicher Name](?mode=zertifikat&zf=phishing&st=4)

## Passwörter speichern

Ein Dienst soll Passwörter **nicht im Klartext** speichern. Er speichert den Hashwert und vergleicht beim Anmelden. [Nur Hashwert](?mode=passwort&sp=hash&pw=sonne123)

Ein Dieb kann aber häufige Passwörter hashen und vergleichen. Gleiche Passwörter haben gleiche Werte. Ein **Salt** pro Konto ändert das: Gleiche Passwörter sehen verschieden aus und die Rechnung muss für jedes Konto neu gemacht werden. [Mit Salt](?mode=passwort&sp=salt&pw=sonne123)

Gegen schwache Passwörter hilft auch Salt nicht. In der Praxis nimmt man zusätzlich absichtlich **langsame** Verfahren. Mehr über gute Passwörter gehört zum Thema „Sichere Passwörter“.

## So benutzt du die Simulation

- **Hashwert:** Texte eintippen oder „Ein Zeichen ändern“. Teile: Vergleichen, Rechenweg, Rückwärts.
- **Kollisionen:** „Nächster Schritt“, „10 Texte mehr“ oder „Abspielen“. Der Startwert erzeugt andere Probetexte, die Suche ist wiederholbar.
- **Integrität** und **Signatur:** Fall wählen und die Schritte durchgehen.
- **Zertifikat:** Fehler wählen und von unten nach oben prüfen.
- **Passwörter:** Speicherart wählen, Passwort eintippen, Konto antippen.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus. Antwort wählen oder Zahl eingeben, dann „Prüfen“.

## Ausprobieren

1. [Ein Zeichen anders](?mode=hash&t1=Note%3A%202&t2=Note%3A%201&hb=32): Wie viele Bit kippen?
2. [Kollision suchen](?mode=kollision&kb=16&se=1&st=1): Wie viele Texte brauchst du?
3. [Fälscher](?mode=integritaet&an=faelscher&wo=getrennt&st=1): Warum fällt er diesmal auf?
4. [Signatur kopiert](?mode=signatur&sa=kopiert&nm=3&st=1): Woran merkt Bob das?
5. [Falscher Schlüssel](?mode=signatur&sa=schluessel&nm=4&st=1): Was wird verwechselt?
6. [Zertifikat](?mode=zertifikat&zf=wurzel&st=1): An welcher Stelle scheitert die Prüfung?
7. [Klartext](?mode=passwort&sp=klar&pw=qwertz): Was sieht ein Dieb?
8. [Üben](?mode=ueben&qn=1): sechs Aufgaben Grundniveau, sechs erhöhtes Niveau.

## Aufgaben

**1.** Zwei Texte unterscheiden sich in einem Buchstaben. Vermute, wie viele der 16 Bit kippen, und prüfe nach. [Zur Kontrolle](?mode=hash&t1=Maus&t2=Haus&hb=16&_hide=1)

<details>
<summary>Lösung</summary>

Meist etwa die Hälfte, also rund 8. Die genaue Zahl zeigt die Simulation nach dem Aufdecken. Kleine Änderungen ergeben ganz andere Werte.

</details>

**2.** Ein Hashwert hat 16 Bit. Wie viele verschiedene Werte gibt es?

<details>
<summary>Lösung</summary>

2^16 = **65 536** Werte.

</details>

**3.** Warum ist ein Hashwert keine Verschlüsselung? [Zur Kontrolle](?mode=hash&hp=rueck&t1=Banane&rv=0&_hide=1)

<details>
<summary>Lösung</summary>

Eine Verschlüsselung lässt sich mit dem Schlüssel rückgängig machen. Ein Hashwert hat keinen Schlüssel, und er ist viel kürzer als die Eingabe. Man kann nur Texte probieren.

</details>

**4.** Mallory tauscht auf einem Download-Server die Datei aus und ändert den daneben stehenden Hashwert. Merkt Bob das? Was müsste anders sein? [Zur Kontrolle](?mode=integritaet&an=faelscher&wo=mit&st=2&_hide=1)

<details>
<summary>Lösung</summary>

Nein, denn er vergleicht mit dem gefälschten Wert. Der Hashwert muss über einen Weg kommen, den Mallory nicht ändern kann, oder er muss **signiert** sein.

</details>

**5.** Alice signiert „Treffen um 3 Uhr am Tor.“. Bleibt die Nachricht dabei geheim? [Zur Kontrolle](?mode=signatur&sa=keiner&nm=2&st=3&_hide=1)

<details>
<summary>Lösung</summary>

Nein. Die Signatur beweist Herkunft und Unverändertheit. Wer geheim halten will, muss zusätzlich verschlüsseln.

</details>

**6.** Ein Browser zeigt das Schloss. Nenne, was damit sicher ist und was nicht. [Zur Kontrolle](?mode=zertifikat&zf=phishing&st=4&_hide=1)

<details>
<summary>Lösung</summary>

Sicher: Die Verbindung ist verschlüsselt und das Zertifikat passt zur **angezeigten** Adresse. Nicht sicher: dass die Seite ehrlich ist oder dass es die Seite ist, die du meintest. Lies die Adresse genau.

</details>

**7.** (erhöhtes Niveau) Ein Dieb hat eine Liste mit 1000 Konten und probiert 10 000 Wörter. Wie viele Hashwerte sind ohne Salt und mit eigenem Salt je Konto nötig? [Zur Kontrolle](?mode=passwort&sp=salt&_hide=1)

<details>
<summary>Lösung</summary>

Ohne Salt **10 000** (jedes Wort einmal, verglichen mit allen Konten). Mit Salt **10 000 000** (1000 · 10 000).

</details>

**8.** (erhöhtes Niveau) Warum hilft es gegen Kollisionsangriffe, den Hashwert von 16 auf 256 Bit zu verlängern? [Zur Kontrolle](?mode=kollision&kb=16&se=4&st=1&_hide=1)

<details>
<summary>Lösung</summary>

Die nötigen Versuche wachsen etwa mit $\sqrt{2^k}$. Jedes weitere Bit vergrößert sie um den Faktor $\sqrt{2}$. Bei 256 Bit wären es rund $2^{128}$ Versuche, viel mehr als heute machbar.

</details>

## Ideen für den Unterricht

**Unplugged: Fingerabdruck zum Rechnen.** Jede Person wählt ein kurzes Wort, addiert die Buchstabennummern (A = 1) und nimmt den Rest beim Teilen durch 16. Wer findet zuerst ein zweites Wort mit demselben Wert? Vertauschte Buchstaben genügen: Diese Funktion ist sehr schwach. Danach: Was müsste eine bessere Funktion tun?

**Unplugged: Geburtstage.** In der Klasse nacheinander die Geburtstage nennen, bis zwei übereinstimmen. Wie oft klappt das vor der 23. Person?

**Einsatz:** Vor der Signatur sollten öffentlicher und privater Schlüssel bekannt sein (Simulation zur asymmetrischen Verschlüsselung). Die Teile „Hashwert“ und „Integrität“ kommen ohne Vorwissen aus.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Analysieren von Verfahren, das Argumentieren über Sicherheit und das Beurteilen von Schutzmaßnahmen.

| Phase | Inhalt | Material |
|---|---|---|
| Einstieg | Wie prüft man eine Datei? | „Integrität“ |
| Erarbeitung 1 | Eigenschaften | „Hashwert“, Aufgaben 1 bis 3 |
| Erarbeitung 2 | Kollisionen | „Kollisionen“, Unplugged |
| Vertiefung | Signatur und Zertifikat | „Signatur“, „Zertifikat“, Aufgaben 4 bis 6 |
| Sicherung | Passwörter, Üben | „Passwörter“, „Üben“ |

**Typische Fehlvorstellungen:**

| Fehlvorstellung | Richtig ist |
|---|---|
| „Ein Hashwert lässt sich zurückrechnen.“ | Er ist eine Einbahnstraße; man kann nur probieren. |
| „Kleine Änderung, kleiner Unterschied.“ | Etwa die Hälfte der Bit kippt. |
| „Gleicher Hashwert heißt gleiche Datei.“ | Nur sehr wahrscheinlich; Kollisionen gibt es. |
| „Signieren heißt verschlüsseln.“ | Die Nachricht bleibt lesbar. |
| „Mit dem öffentlichen Schlüssel kann man unterschreiben.“ | Nur der private Schlüssel kann es. |
| „Das Schloss heißt, die Seite ist ehrlich.“ | Es heißt nur: richtige Adresse und verschlüsselt. |

**Grenzen der Simulation:** Die Hashfunktion und die Schlüssel sind winzig und nicht sicher. Sperrlisten für Zertifikate, weitere Felder und langsame Passwortverfahren fehlen.
