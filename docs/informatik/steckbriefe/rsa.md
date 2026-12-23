# RSA am kleinen Beispiel (rsa) – Standard

Klassenstufen: 11–13 · Länder: HH S2.2; HE E.5; NW Q1; RP LF3; SL H6, H7; SN LK8 (aus `docs/INFORMATIK-PLAN.md` Nr. 63; dort auch BW 10.M1, wegen Klassenstufe 10 nicht zugeordnet) · Niveau: GK / LK

## Lernziele

1. Aus zwei Primzahlen p und q ein Schlüsselpaar erzeugen (n, φ(n), e, d), d mit dem erweiterten euklidischen Algorithmus.
2. Mit c = m^e mod n verschlüsseln und mit m = c^d mod n entschlüsseln; die Bedingung m < n begründen.
3. Schnelles Potenzieren (quadrieren und multiplizieren) anwenden und den Aufwand vergleichen.
4. Signieren und Prüfen als Umkehrung der Schlüsselrollen beschreiben.
5. Begründen, dass die Sicherheit auf dem Aufwand des Faktorisierens beruht, und sagen, warum in der Praxis hybrid verschlüsselt wird.

## Fehlvorstellungen (Ansicht „Irrtümer“ und im Ablauf)

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Mit dem öffentlichen Schlüssel kann man auch entschlüsseln.“ | c^e mod n wird wirklich gerechnet und ergibt nicht m; Eve sieht das im Ablauf. |
| „p und q sind egal.“ | p = q: die Formel (p − 1) · (q − 1) stimmt nicht, manche m kommen falsch zurück. Kleines p: nach wenigen Versuchen zerlegt. |
| „n muss geheim bleiben.“ | n braucht jede Person zum Verschlüsseln; geheim sind p, q, φ(n) und d. |
| „e und d sind Kehrwerte.“ | 1 : e ist ein Bruch, d eine ganze Zahl mit e · d ≡ 1 (mod φ(n)). |
| „RSA ist sicher, weil niemand multiplizieren kann.“ | Multiplizieren ist ein Schritt, Zerlegen braucht viele Versuche. |
| „Lange Nachrichten verschlüsselt man direkt mit RSA.“ | Zählung der Blöcke gegen hybride Verschlüsselung. |

## Algorithmen und Zählweise

- Erweiterter euklidischer Algorithmus als Tabelle (Rest r, Quotient q, Zahl t mit r ≡ t · e mod φ(n)).
- Quadrieren und Multiplizieren von links nach rechts; gezählt werden Multiplikationen (Quadrieren zählt mit). Vergleich: x − 1 Multiplikationen beim einzelnen Malnehmen.
- Probedivision: Teiler 2, 3, 5, 7, 9, …; gezählt wird jede Division.
- Grenzen: p, q von 2 bis 97, e und Exponent bis 9999; alle Produkte bleiben weit unter 2^53, Potenzen rechnet der Kern mit BigInt.

## Ansichten (`mode`)

- `schluessel` – Schlüssel erzeugen, Schritt für Schritt mit Euklid-Tabelle; ungültige Wahl mit Ursache.
- `verschluesseln` – Zahl m oder kurzer Text (nur zur Anschauung), Alice, Eve, Bob.
- `potenz` – schnelles Potenzieren.
- `signieren` – unterschreiben und prüfen, Eve ändert etwas.
- `angriff` – n durch Probedivision zerlegen, d berechnen, Aufwand gegen Länge.
- `irrtum` – sechs Irrtümer mit gerechnetem Gegenbeispiel.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte (von Hand)

- p = 11, q = 13, e = 7: n = 143, φ = 120, d = 103 (7 · 103 = 721 = 6 · 120 + 1); m = 9 → c = 48.
- p = 61, q = 53, e = 17: n = 3233, φ = 3120, d = 2753; m = 65 → c = 2790.
- x = 103 = 1100111₂: 6 Quadrate und 4 Multiplikationen = 10 statt 102.

## Modellgrenzen

Lernmodell, nicht sicher: winzige Zahlen, kein Auffüllen (Padding), kein Zufall. Echte Schlüssel haben mindestens 2048 Bit; Signaturen werden über Hashwerte gebildet (siehe `hashwert-signatur`). Aussagen zu Quantencomputern sind eine Einordnung.

## Datenschutz und Daten

Nur selbst gewählte Zahlen und kurze Texte; nichts wird gespeichert, Eingaben stehen nur im geteilten Link.

## Bilder

Runde 118 in `docs/BILDER-WUNSCHLISTE.md`. Vorhandene Fotos (Schlösser, Kiste, Briefkasten, Schlüsselbund, Siegel, Zahnräder, Zahlenschloss, Brief, Lupe) werden wiederverwendet; neu: Taschenrechner, Tresor, Füller mit Urkunde, Serverschrank, Kryostat.
