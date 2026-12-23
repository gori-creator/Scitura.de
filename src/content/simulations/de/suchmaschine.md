---
description: "Crawler, Index und Rangfolge verstehen: Links folgen, Wörter nachschlagen, Treffer mit UND und ODER verbinden, Punkte berechnen und Ergebnisse kritisch prüfen."
---

## Wie findet eine Suchmaschine etwas so schnell?

Du tippst zwei Wörter ein. Sofort erscheint eine Liste. Liest der Computer in diesem Moment das ganze Netz durch?

Nein. Das würde viel zu lange dauern. Die Suchmaschine hat vorher gearbeitet. Sie braucht drei Teile:

- Ein **Crawler** folgt Links und sammelt Seiten.
- Ein **Index** merkt sich zu jedem Wort die Seiten.
- Eine **Rangfolge** sortiert die Treffer nach Punkten.

Hier übst du an zwei erfundenen kleinen Webs, **Tiere** und **Fahrrad**. Jedes hat acht Seiten.

[Crawler](?mode=crawler&cn=tiere&cs=1&ck=2) · [Index](?mode=index&in=tiere&ik=2&iw=4) · [Suche](?mode=suche&sn=tiere&sv=und&sp=3) · [Rangfolge](?mode=ranking&rn=tiere&rw=1&rt=0&rl=0&ra=0) · [Links zählen](?mode=links&pn=tiere&pk=1&pw=5) · [Üben](?mode=ueben&qn=1)

## Die sechs Ansichten

- **Crawler:** Tippe „Nächster Schritt“ oder eine Seite, um dort zu starten. Stelle „Schritte“, „Gesperrte Seite (0 = keine)“ und „Als Nächstes“ ein.
- **Index:** Mit „Nächste Seite einlesen“ wächst das Verzeichnis. Tippe ein Wort an. „Füllwörter behalten“ zeigt auch Wörter wie „und“.
- **Suche:** Schreibe „Suchwörter“ und wähle bei „Verknüpfung“ UND oder ODER. Tippe einen Treffer an und lies die Seite.
- **Rangfolge:** Stelle vier Gewichte ein. Zusätzlich gibt es eine Trickseite und eine Anzeige.
- **Links zählen:** Mit „Nächste Runde“ wandert Gewicht über die Links. Du kannst einen „Zusätzlichen Link“ bauen.
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Antippen oder bei „Deine Antwort“ eine Zahl eintragen, dann „Prüfen“.

## Crawler

Ein **Crawler** ist ein Programm, das Seiten holt. Er beginnt auf einer Seite. Dort liest er alle Links. Neue Ziele merkt er sich und besucht sie später.

Im Web Tiere sehen die Links so aus:

| Seite | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Links zu | 2, 3, 4 | 1, 5 | 1, 5 | 1, 6 | 1, 7 | 4, 5 | 1, 5 | 1 |

Die Titel heißen Tierwelt, Mein Hund, Meine Katze, Der Igel, Futter, Garten, Tierarzt und Fotos.

Startet er auf Seite 1, liest er 1, 2, 3, 4, 5, 6, 7. **Seite 8 findet er nie.** Sie verlinkt zwar auf Seite 1, aber kein Weg führt zu ihr hin.

Die bekannten, noch nicht gelesenen Seiten stehen in einer Liste. Wird die **älteste** zuerst gelesen, ist es eine [Schlange](../../datenstrukturen-algorithmen/stapel-schlange/). Wird die **neueste** zuerst gelesen, ist es ein Stapel. Dann lautet die Reihenfolge 1, 2, 5, 7, 3, 4, 6. Die gefundenen Seiten bleiben gleich, nur die Reihenfolge ändert sich.

Eine Seite kann auch **gesperrt** sein. Dann liest der Crawler sie nicht und sieht ihre Links nicht. Sperrst du Seite 5, fehlen auch 7 und 8. Zu Seite 7 führt nur der Link auf Seite 5.

[Start bei Seite 1](?mode=crawler&cn=tiere&cs=1&ck=2&cb=0&cw=schlange) · [Alle Schritte](?mode=crawler&cn=tiere&cs=1&ck=8&cb=0&cw=schlange) · [Seite 5 gesperrt](?mode=crawler&cn=tiere&cs=1&ck=8&cb=5&cw=schlange) · [Neueste zuerst](?mode=crawler&cn=tiere&cs=1&ck=8&cb=0&cw=stapel) · [Fahrrad](?mode=crawler&cn=rad&cs=1&ck=8&cb=0&cw=schlange)

## Index

Stell dir ein dickes Buch vor. Hinten steht ein Verzeichnis: „Igel, Seite 12, 30“. So arbeitet auch der **Index**. Er ordnet jedem Wort die Seiten zu.

Beim Einlesen zerlegt die Simulation Titel und Text in Wörter. Sie schreibt alles klein und streicht Satzzeichen. Häufige Wörter wie „und“, „der“ oder „für“ heißen hier **Füllwörter**. Sie werden weggelassen.

| Wort | Seiten |
|---|---|
| futter | 2, 5 |
| garten | 4, 6 |
| hund | 1, 2, 3, 5, 7 |
| igel | 1, 4, 5, 6 |
| katze | 1, 3, 5, 7 |

Nach allen sieben Seiten hat der Index Tiere 15 Wörter. Mit Füllwörtern sind es 27.

Die Simulation vergleicht nur genau gleiche Wörter. „Hunde“ findet „Hund“ nicht. Echte Suchmaschinen können mehr (Entwurf).

[Nach zwei Seiten](?mode=index&in=tiere&ik=2&iw=4) · [Alle Seiten](?mode=index&in=tiere&ik=7&iw=7) · [Mit Füllwörtern](?mode=index&in=tiere&ik=7&iw=25&is=1)

## Suche

Beim Suchen liest die Suchmaschine keine Seite neu. Sie vergleicht nur Listen aus dem Index. Das ist viel schneller als [eine Seite nach der anderen durchzugehen](../../datenstrukturen-algorithmen/lineare-binaere-suche/).

- **UND:** Eine Seite muss in **allen** Listen stehen.
- **ODER:** Eine Liste genügt.

| Suche | UND | ODER |
|---|---|---|
| Hund Katze | 1, 3, 5, 7 | 1, 2, 3, 5, 7 |
| Hund Igel | 1, 5 | 1, 2, 3, 4, 5, 6, 7 |
| Garten Igel | 4, 6 | 1, 4, 5, 6 |

UND liefert nie mehr Treffer als ODER. Höchstens drei Wörter zählen hier. Füllwörter werden übergangen. Ganz ähnlich verbindet eine [Datenbank mit SQL](../../datenbanken/datenbanken-abfragen-mit-sql/) ihre Bedingungen.

[Hund UND Katze](?mode=suche&sn=tiere&sq=Hund%20Katze&sv=und&sp=3) · [Hund ODER Katze](?mode=suche&sn=tiere&sq=Hund%20Katze&sv=oder&sp=2) · [Hund UND Igel](?mode=suche&sn=tiere&sq=Hund%20Igel&sv=und&sp=5) · [Hunde](?mode=suche&sn=tiere&sq=Hunde&sv=und&sp=2)

## Rangfolge

Viele Treffer brauchen eine Reihenfolge. Jede Seite bekommt **Punkte**. Du stellst ein, wie stark jeder Faktor zählt (Gewicht 0 bis 3).

| Faktor | So wird gezählt |
|---|---|
| Wörter im Text | Vorkommen der Suchwörter mal Gewicht |
| Wort im Titel | Treffer im Titel mal 3 mal Gewicht |
| Links zur Seite | Seiten im Index, die hierher verlinken, mal Gewicht |
| Aktualität | bis 7 Tage 3, bis 60 Tage 2, bis 180 Tage 1, sonst 0, mal Gewicht |

Bei Gleichstand steht hier die kleinere Seitennummer vorn.

Beispiel: Suche „Hund“, Gewichte für Wörter, Titel und Links je 1, keine Aktualität.

Seite 1 hat 1 Wort, keinen Titeltreffer und 5 Links: zusammen **6**. Seite 2 hat 2 Wörter, 1 Titeltreffer (3 Punkte) und 1 Link: zusammen **6**. Bei Gleichstand steht Seite 1 oben.

Ändere die Gewichte, und eine andere Seite gewinnt. Zählst du nur Wörter, steht Seite 2 vorn. Mit der **Trickseite** (Seite 8) sieht es so aus: Sie schreibt „Hund“ viermal im Text und sagt sonst wenig. Beim bloßen Zählen gewinnt sie mit 4 Punkten. Mit Links oder Titel verliert sie oft wieder. Die Schalter „Trickseite (Seite 8) im Index“ und „Anzeige oben“ zeigen zwei weitere Fälle. Eine **Anzeige** steht oben, weil jemand bezahlt hat. Sie hat keine Punkte.

[Nur Wörter](?mode=ranking&rn=tiere&rw=1&rt=0&rl=0&ra=0) · [Trickseite](?mode=ranking&rn=tiere&rw=1&rt=0&rl=0&ra=0&rs=1) · [Links gegen den Trick](?mode=ranking&rn=tiere&rw=1&rt=1&rl=2&ra=0&rs=1) · [Anzeige](?mode=ranking&rn=tiere&rw=1&rt=1&rl=1&ra=0&rd=1)

## Links zählen

Wer viele Links bekommt, wirkt wichtig. Doch nicht jeder Link zählt gleich. Jede Seite hat ein **Gewicht**. In jeder Runde verteilt sie es gleichmäßig auf ihre Links. 15 % gehen als **Zufallssprünge** gleichmäßig an alle Seiten. Am Anfang hat jede Seite 12,5 %. Alle Anteile zusammen sind immer 100 %.

Nach einer Runde hat Seite 1 (Tierwelt) 39,1 %, Seite 5 (Futter) 23,1 %, Seite 4 (Der Igel) 10,7 % und Seite 8 (Fotos) 1,9 %. Nach 20 Runden sind es 29,4 %, 17,8 %, 13,4 % und 1,9 %.

Ein Link von einer gewichtigen Seite mit wenigen Links bringt viel. Baust du einen Link von Seite 1 zu Fotos, steigt Fotos nach 20 Runden auf 8,6 %. Ohne Zufallssprünge bekommt Fotos ohne Link gar nichts.

Dieser Grundgedanke heißt **PageRank**. Die Simulation zeigt ihn stark vereinfacht. Echte Verfahren sind größer und nutzen noch viel mehr Merkmale.

[Eine Runde](?mode=links&pn=tiere&pk=1&pw=1) · [20 Runden](?mode=links&pn=tiere&pk=20&pw=1) · [Link von Seite 1 zu Fotos](?mode=links&pn=tiere&pk=20&pa=1&pb=8&pw=8) · [Ohne Zufallssprünge](?mode=links&pn=tiere&pk=20&pz=0&pw=8)

## Klug suchen und Treffer prüfen

- Nimm wenige, treffende Wörter. Statt „wie ist das mit dem Igel im Winter“ genügt oft „Igel Winterschlaf“.
- Erkenne **Anzeigen**. Sie sind gekennzeichnet. Ein bezahlter Platz sagt nichts über die Güte.
- Platz 1 heißt nur: Nach den Regeln hat die Seite die meisten Punkte. Es heißt nicht „stimmt“.
- Vergleiche eine **zweite Quelle**, die unabhängig ist.
- Frage: Wer schreibt die Seite? Wann wurde sie geändert? Will sie etwas verkaufen?

**Suchanfragen verraten etwas über dich.** Aus Fragen kann man auf Interessen, Sorgen oder Orte schließen. Eine Suchmaschine kann Anfragen speichern. Gib darum keine Namen oder Adressen ein, die nicht nötig sind. Schau in den Datenschutz-Einstellungen nach, was gespeichert wird.

## Grenzen und Vertiefung

**Ein kleines Modell.** Die Webs haben je acht erfundene Seiten. Wortformen, Tippfehler, Ort und frühere Suchen kommen nicht vor. Echte Suchmaschinen werten sehr viele Merkmale aus. Welche genau, ist nicht vollständig veröffentlicht (Entwurf). Ein echter Crawler läuft außerdem ständig weiter, weil sich Seiten ändern.

**Weiterlesen:** Seiten und Links bilden einen [Graphen](../../datenstrukturen-algorithmen/graphen/). Wie eine Seite überhaupt zu dir kommt, steht bei [Wie eine Webseite zu dir kommt](../wie-eine-webseite-zu-dir-kommt/). Wie Links geschrieben werden, zeigt [HTML und CSS](../../daten-und-codierung/webseiten-html-css/). Die Liste des Crawlers erklärt [Stapel und Schlange](../../datenstrukturen-algorithmen/stapel-schlange/).

### Für Ältere: In Python nachbauen

Das Programm baut aus drei kurzen Texten einen Index. Dann sucht es mit UND. Es braucht nur die Standardbibliothek.

```python
texte = {
    1: "Der Hund spielt im Garten.",
    2: "Die Katze schläft im Garten.",
    3: "Hund und Katze sind Freunde.",
}
FUELLWOERTER = {"der", "die", "im", "und", "sind"}
def woerter(text):
    for zeichen in ".,:!?":
        text = text.replace(zeichen, " ")
    return [w for w in text.lower().split() if w not in FUELLWOERTER]
index = {}
for nummer, text in texte.items():
    for wort in woerter(text):
        index.setdefault(wort, set()).add(nummer)
def suche(anfrage):
    gesucht = woerter(anfrage)
    if not gesucht:
        return []
    treffer = set(texte)
    for wort in gesucht:
        treffer &= index.get(wort, set())
    return sorted(treffer)
for wort in sorted(index):
    print(wort, sorted(index[wort]))
print("Hund Garten:", suche("Hund Garten"))
```

```text
freunde [3]
garten [1, 2]
hund [1, 3]
katze [2, 3]
schläft [2]
spielt [1]
Hund Garten: [1]
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Die Suchmaschine liest bei jeder Anfrage das ganze Netz.“ | Sie vergleicht Listen aus dem Index, der vorher gebaut wurde. |
| „Suchmaschinen kennen alle Seiten.“ | Ohne Link dorthin findet ein Crawler eine Seite oft nicht. Gesperrte Seiten liest er nicht. |
| „Der erste Treffer stimmt immer.“ | Er hat nur die meisten Punkte nach den Regeln. |
| „Je öfter das Wort, desto besser die Seite.“ | Eine Seite kann ein Wort wiederholen, ohne etwas zu sagen. |
| „Alle Links zählen gleich viel.“ | Ein Link von einer gewichtigen Seite mit wenigen Links zählt mehr. |
| „Oben steht immer der beste Treffer.“ | Ganz oben kann eine bezahlte Anzeige stehen. |

## Aufgaben

Überlege zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vorhersagen.** Der Crawler startet auf Seite 1 im Web Tiere. Welche Seite findet er nie? [Zur Aufgabe](?mode=crawler&cn=tiere&cs=1&ck=0&cb=0&cw=schlange&_hide=1)

<details><summary>Lösung</summary>

**Seite 8 (Fotos).** Keine gefundene Seite verlinkt auf sie.

</details>

**2. Nachschlagen.** Lies alle 7 Seiten ein und achte nur auf „Igel“. Auf welchen Seiten steht „Igel“? [Zur Aufgabe](?mode=index&in=tiere&ik=1&iw=2&_hide=1)

<details><summary>Lösung</summary>

Auf **1, 4, 5 und 6**. Seite 4 hat „Igel“ auch im Titel.

</details>

**3. UND.** „Hund“ steht auf 1, 2, 3, 5, 7. „Igel“ steht auf 1, 4, 5, 6. Welche Seiten findet „Hund UND Igel“? [Zur Aufgabe](?mode=suche&sn=tiere&sq=Hund%20Igel&sv=und&sp=1&_hide=1)

<details><summary>Lösung</summary>

**1 und 5.** Nur diese Nummern stehen in beiden Listen.

</details>

**4. Erst vorhersagen.** Du suchst „Hunde“. Wie viele Treffer gibt es? [Zur Aufgabe](?mode=suche&sn=tiere&sq=Hunde&sv=und&sp=2&_hide=1)

<details><summary>Lösung</summary>

**Keinen.** Der Index kennt nur genau gleich geschriebene Wörter. Dort steht „hund“, nicht „hunde“.

</details>

**5. Erst vorhersagen.** Es zählen nur die Wörter im Text. Suche „Hund“. Seite 2 schreibt: „Ein Hund braucht Auslauf. Ein Hund mag Futter.“ Die Seiten 1, 3, 5 und 7 haben das Wort einmal. Wer steht oben? [Zur Aufgabe](?mode=ranking&rn=tiere&rw=1&rt=0&rl=0&ra=0&_hide=1)

<details><summary>Lösung</summary>

**Seite 2** mit 2 Punkten. Die anderen haben 1 Punkt.

</details>

**6. Der Trick.** Die Trickseite schreibt: „Hund, Hund, Hund: Fotos vom Hund.“ Nur die Wörter zählen. Welche Seite steht oben, mit wie vielen Punkten? [Zur Aufgabe](?mode=ranking&rn=tiere&rw=1&rt=0&rl=0&ra=0&rs=1&_hide=1)

<details><summary>Lösung</summary>

**Seite 8** mit **4 Punkten**. Sie sagt aber kaum etwas über Hunde.

</details>

**Erhöhtes Niveau**

**7. Erst vorhersagen.** Seite 5 ist gesperrt, Start bei Seite 1. Welche Seiten findet der Crawler nie? [Zur Aufgabe](?mode=crawler&cn=tiere&cs=1&ck=0&cb=5&cw=schlange&_hide=1)

<details><summary>Lösung</summary>

**7 und 8.** Zu Seite 7 führt nur der Link auf Seite 5. Seite 5 ist zwar bekannt, wird aber nicht gelesen. Seite 8 ist ohnehin unerreichbar.

</details>

**8. Stapel.** Im Web Fahrrad stehen diese Links: 1 zu 2 und 3, 2 zu 1, 6 und 7, 3 zu 1 und 4. Die Seiten 4, 6 und 7 führen nur zu schon bekannten Seiten. Start bei Seite 1, „neueste Links zuerst“. In welcher Reihenfolge wird gelesen? [Zur Aufgabe](?mode=crawler&cn=rad&cs=1&ck=0&cb=0&cw=stapel&_hide=1)

<details><summary>Lösung</summary>

**1, 2, 6, 7, 3, 4.** Seite 2 kommt zuerst. Ihre neuen Links 6 und 7 springen nach vorn. Erst danach folgt 3. Die Seiten 5 und 8 werden nie gefunden.

</details>

**9. Punkte rechnen.** Gewichte: Wörter 1, Titel 1, Links 1, Aktualität 0. Seite 1 hat 1 Wort im Text und 5 Links. Seite 2 hat 2 Wörter, 1 Titeltreffer und 1 Link. Berechne beide Summen. Wer steht oben? [Zur Aufgabe](?mode=ranking&rn=tiere&rw=1&rt=1&rl=1&ra=0&_hide=1)

<details><summary>Lösung</summary>

Seite 1: 1 + 0 + 5 = **6**. Seite 2: 2 + 3 + 1 = **6**. Gleichstand, also steht die kleinere Nummer oben: **Seite 1**.

</details>

**10. Erst vorhersagen.** Gewichte: Wörter 3, Links 1, sonst 0, mit Trickseite. Kommt die Trickseite (4 Wörter, keine Links zu ihr) auf Platz 1? Seite 1 hat 1 Wort und 6 Links. [Zur Aufgabe](?mode=ranking&rn=tiere&rw=3&rt=0&rl=1&ra=0&rs=1&_hide=1)

<details><summary>Lösung</summary>

**Ja.** Seite 8 hat 3 · 4 = 12 Punkte. Seite 1 hat 3 + 6 = 9. Ein hohes Gewicht auf Wörter lohnt den Trick.

</details>

**11. Gewicht verteilen.** Ohne Zufallssprünge. Am Anfang hat jede Seite 12,5 %. Die Seiten 2, 3, 6 und 7 verlinken auf Seite 5 und haben je 2 Links. Welches Gewicht hat Seite 5 nach einer Runde? [Zur Aufgabe](?mode=links&pn=tiere&pk=0&pz=0&pw=8&_hide=1)

<details><summary>Lösung</summary>

Jede gibt die Hälfte: 4 · 6,25 % = **25 %**. Prüfe mit „Nächste Runde“ und „Aufdecken“.

</details>

**12. Erst vorhersagen.** Fotos soll mehr Gewicht bekommen. Was bringt mehr: ein Link von Seite 1 (Tierwelt) oder von Seite 4 (Der Igel)? [Zur Aufgabe](?mode=links&pn=tiere&pk=20&pa=4&pb=8&pw=8&_hide=1)

<details><summary>Lösung</summary>

**Von Seite 1.** Nach 20 Runden hat Fotos damit 8,6 %, mit dem Link von Seite 4 nur 5,5 %. Seite 1 ist viel gewichtiger. Auch wenn sie ihr Gewicht dann auf vier Links teilt, bleibt ihr Anteil größer.

</details>

Weitere Aufgaben: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Du suchst für Referate, Hobbys und im Alltag. Wenn du weißt, wie die Liste entsteht, suchst du gezielter. Du erkennst Werbung und glaubst nicht alles, was oben steht. Und baust du selbst eine Seite, weißt du: Ohne Links dorthin findet sie vielleicht niemand.

## Unplugged

**Karteikasten-Index:** Jede Gruppe bekommt fünf Zettel mit kurzen Sätzen, nummeriert. Für jedes Wort gibt es eine Karte mit den Zettelnummern. Dann sucht eine Gruppe mit UND, die andere mit ODER.

**Menschen-Crawler:** Jede Person ist eine Seite und kennt nur ihre Links. Eine läuft als Crawler herum und führt eine Schlange. Wen findet sie nie?

## Für Lehrkräfte

**Einsatz (Entwurf):** Gedacht für die Klassen 7 bis 10. Vorwissen: Webseiten verlinken aufeinander, siehe [HTML und CSS](../../daten-und-codierung/webseiten-html-css/). **Lernziele:** Crawler, Index und Rangfolge unterscheiden. Verfolgen, welche Seiten ein Crawler findet. Listen mit UND und ODER verbinden. Punkte aus mehreren Faktoren berechnen. Trefferlisten kritisch lesen.

**Stundenverlauf (Entwurf, 90 Minuten):** (1) Einstieg (10 min): Wie findet man so schnell etwas? (2) Crawler und Index (25 min): Menschen-Crawler, Aufgaben 1, 2, 7. (3) Suche (15 min): Aufgaben 3, 4. (4) Rangfolge und Links (25 min): Aufgaben 5, 6, 9 bis 12. (5) Gespräch (15 min): Anzeigen, Quellen, Datenschutz.

**Differenzierung:** Mit wenig Vorwissen reichen die Aufgaben 1 bis 6. Schnelle Gruppen erweitern das Python-Programm um ODER. **Typische Schwierigkeiten:** UND und ODER werden vertauscht. Platz 1 wird mit „wahr“ gleichgesetzt. **Hinweis zum Modell (Entwurf):** Die Zahlen gehören nur zu diesen beiden erfundenen Webs. Die Rangfolge und die Verteilung der Gewichte sind stark vereinfacht. Aussagen über echte Suchmaschinen sind allgemein gehalten.
