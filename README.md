# TRON Manuals

[Alle Handbücher](https://vadergit.github.io/TRON-Manuals/) · [Rückmeldung](https://github.com/Vadergit/TRON-Manuals/issues/new)

[Elite auf Deutsch](https://vadergit.github.io/TRON-Manuals/elite/index.html?lang=de#1) · [Elite in English](https://vadergit.github.io/TRON-Manuals/elite/index.html?lang=en#1) · [简体中文](https://vadergit.github.io/TRON-Manuals/elite/index.html?lang=zh#1)

Die Modellauswahl und der Elite unterstützen Deutsch, Englisch und vereinfachtes Chinesisch. Die Auswahl oben rechts wird im Browser gespeichert. Ein Link mit `?lang=zh`, `?lang=en` oder `?lang=de` vor der Seitennummer öffnet die gewünschte Sprache. Alle drei Sprachen nutzen dieselben CAD-Daten und denselben Montagefortschritt.

**Testversion zur technischen Prüfung.** Die Originalzeichnungen und die Arbeitsanweisungen sind gemeinsam zu lesen. Bei unklaren Angaben vor der Montage TRON kontaktieren.

| Modell | Schritte | Animierte Abläufe | Druckfassung |
|---|---:|---:|---|
| [TRON 7.0 Elite v1.0.1](https://vadergit.github.io/TRON-Manuals/elite/index.html#1) | 124 | 107 | [Original, 60 Seiten](https://tronhelicopters.com/wp-content/uploads/2026/07/1.0.1_manual_7.0_ELITE.pdf) |

## TRON 7.0 Elite

Die Dosierspitze für Loctite 243 ist beispielsweise am [Mitnehmer](https://vadergit.github.io/TRON-Manuals/elite/index.html#14) und am [unteren Riemenrad](https://vadergit.github.io/TRON-Manuals/elite/index.html#49) zu sehen. Die Tropfengrösse und die Drehbewegung sind schematisch. Die Hinweise zur Zuordnung und zu abweichenden CAD-Massen im jeweiligen Schritt bleiben massgebend. Die Darstellung in `elite/threadlock.js` folgt der Animationszeit. Kleine Gewinde erscheinen zusätzlich im Detailfenster. Für Seiten ohne eindeutig zugeordnete Schraubengeometrie gibt es ein animiertes Symbol im Hinweisfeld.

Die [Ersatzteilübersicht](https://vadergit.github.io/TRON-Manuals/elite/index.html#explosion/head) zeigt Rotorkopf, Heckrotor, Hauptantrieb, Chassis und Heckrohr. Ein Klick auf ein Teil aktualisiert den Link, etwa [Verschlussschraube am Kopf](https://vadergit.github.io/TRON-Manuals/elite/index.html#explosion/head/407). Die Suche berücksichtigt alle fünf Baugruppen. Mengen beziehen sich auf das Modell. „Gruppe“ verweist auf den zugeordneten Artikel, dessen Lieferumfang im Shop zu prüfen ist. Die Positionsnummern gelten innerhalb der Übersicht. Die Abstände in der Explosion dienen der Identifikation und geben keine Demontagefolge vor.

`elite/repair.js` definiert Gruppierung, Kamera und Verschiebungen je CAD-Instanz. Die Ansicht verwendet den vorhandenen Viewer, die Artikelzuordnungen, Massangaben und Schritte des Manuals. `tools/check_repair.py` prüft offline oder mit `REPAIR_URL` gegen die Webversion, einschliesslich der ursprünglichen CAD-Positionen bei Reglerstellung null.

Beim [Einsetzen des Ritzels](elite/index.html#36) ist der Drehzahlrechner direkt verlinkt. Nach Seite 54 folgt die [Einstellung des Zahneingriffs](elite/index.html#56). Die Seitenzahlen entsprechen der Originalzeichnung.

Der [RPM-Rechner auf Seite 60](elite/index.html#60) verwendet die Zähnezahlen aus dem Manual (S. 36 und 55) und die [EGODRIFT-Standardwerte](https://egodrift.com/blogs/news/egodrift-headspeed-calculator-v1) von 3,8 V pro Zelle und 80 % Reglerausgang. Die Ritzelkarten zeigen die geschätzte Drehzahl beim eingestellten Ausgang und den für das Ziel benötigten Ausgang. Markiert wird die nächstliegende Variante innerhalb von 60–85 % und bis 2600 rpm. Das Heck wird aus der Zieldrehzahl berechnet. Die Werte ersetzen keine Messung. Die Drehzahlgrenzen der verwendeten Komponenten beachten.

[Gesamtmodell](https://vadergit.github.io/TRON-Manuals/elite/index.html#59) · [Blatthalter](https://vadergit.github.io/TRON-Manuals/elite/index.html#11-2) · [Mitnehmer](https://vadergit.github.io/TRON-Manuals/elite/index.html#14) · [Servoträger](https://vadergit.github.io/TRON-Manuals/elite/index.html#37-3) · [Heckrotor](https://vadergit.github.io/TRON-Manuals/elite/index.html#21-2)

106 der 113 Ansichten zeigen 3D-Modelle, davon 94 mit Bewegung. [Seite 28](elite/index.html#28) zeigt die Montage des Akkuträgers TR700-711, [Seite 45](elite/index.html#45-3) das Einschieben und Einrasten. Die Vorbereitung führt von der Modellabbildung über Sicherheit, Hersteller, Werkzeug und Elektronik direkt zu Seite 9. Die Seitenzahlen beziehen sich auf das Original. Mit der Nummer einer Schraube startest du die Einzelansicht. Über **Detail** wechselst du zurück zur Baugruppe. Auf ein Teil und dann auf seinen Namen tippen, um es zu zentrieren. Fahre mit dem Zeiger über eine TR-Nummer oder tippe sie an, um das Teil im Modell oder in der Originalzeichnung zu finden. Die Shop-Suche bleibt separat erreichbar.

[Zentralstück in der Explosionsansicht](https://vadergit.github.io/TRON-Manuals/elite/index.html#9) · [Lager des Blatthalters](https://vadergit.github.io/TRON-Manuals/elite/index.html#10-2) · [Pitchschieber](https://vadergit.github.io/TRON-Manuals/elite/index.html#20-2)

Die Phasenliste nennt Lager- und Scheibenmasse in mm (Innen-Ø × Aussen-Ø × Breite oder Dicke). **Teile und Masse** führt zur jeweiligen Ansicht. Die Suche akzeptiert auch Eingaben wie `10x21x7`. Die blaue Zeile kennzeichnet Loctite 243 für die markierten Gewinde. Werkseitige Sicherungen und Ausnahmen sind separat vermerkt. Masse aus dem Modell sind mit CAD gekennzeichnet. Abweichungen insbesondere auf S. 14, 15, 19, 23, 24, 30, 36, 48, 49 und 50 vor dem Einbau klären.

Die Explosionsansichten zeigen den Aufbau der Baugruppen. Mit **Zusammenbauen** läuft die gesamte Folge. Die Nummern wählen einzelne Phasen aus. Ziehe ein bewegliches Teil entlang seiner Achse oder drehe die Ansicht am Hintergrund. **Drucken** übernimmt die aktuelle Ansicht mit dem Hinweis zur jeweiligen Phase. Die Reihenfolge innerhalb der Explosionsbilder erklärt die räumliche Zuordnung. Werkseitig vormontierte Einheiten bleiben montiert. Die Bewegung der O-Ringe zeigt ihre Position ohne elastische Verformung.

Auf [Seite 49](elite/index.html#49) sind die acht Senkschrauben am unteren Riemenrad gemeint. Die Schrauben der beiden Hauptzahnrad-Hälften auf Seite 48 bleiben unberührt. Vor dem Einbau die abweichenden Masse auf Seite 36 und 49 mit TRON klären.

Mit **Schnitt** siehst du das Innere der [Blatthalter](elite/index.html#11-3), der [Taumelscheibe beim optionalen Lagerwechsel](elite/index.html#15-4) und des [Heckgehäuses](elite/index.html#22). Schraffierte Flächen zeigen den Materialquerschnitt jedes einzelnen Bauteils. **Weiter** springt sofort zur nächsten Phase oder Schraube. Gewinde sind grafisch angedeutet. Die Endkappen liegen zur Vorbereitung auf Seite 11 jeweils 42 mm vor dem Sitz. Die Bewegung auf Seite 12 beginnt genau dort.

Das Modell enthält 659 Instanzen. Die beiden 12 mm langen Kantenschutzprofile TR694-601 sind nach Seite 54 modelliert. Aussenkontur, Fase und Sitz entlang der Rahmenkante sind angenähert. Auf S. 27 und 58 sind die vier Supersonic-Verschlüsse aus der Baugruppe V3 den vorhandenen Kugelbolzen zugeordnet. Die Servogehäuse auf S. 32, 40, 46 und 47 sind vereinfachte Nachzeichnungen nach den KST-Datenblättern [X20-2208 V8](https://www.kst-servo-shop.de/media/5b/dd/a2/1748439022/KST_0408_X20_2208_V8_Datenblatt_04_2025_de.pdf) und [X20-1035 V3](https://www.kst-servo-shop.de/media/6f/e3/12/1748439024/KST_0432_X20_1035_V3_Datenblatt_04_2025_de.pdf). Die Befestigungen und Hebel stammen aus der Elite-Baugruppe. Die Haube TRON 7.0 Elite übernimmt die vier Bohrungsachsen aus der STEP-Datei und das nachgezeichnete Dekor von Seite 58. Im Anzeigemodell sind die Aufnahmen seitlich an die Bolzen angepasst und die vorderen Öffnungen für die M9-Verschlüsse erweitert. Die acht O-Ringe sind schematisch mit rundem Querschnitt dargestellt. Die Rotorblätter fehlen, der Riemen ist unvollständig. Farben, Bewegungswege und Drehungen dienen der Orientierung. Der Endpunkt jeder Animation wird gegen die CAD-Transformation getestet. Kollisionsfreiheit, Gewindesteigung und Anzugsmomente sind nicht validiert.

**Vor Montage klären.** Unter anderem weichen Angaben zu Scheiben auf S. 14, 21 und 50 und zu Schrauben auf S. 24, 30, 32, 36, 45, 49 und 52 voneinander ab. Die mehrsprachige Kurzfassung begleitet die vollständigen Originalseiten. Vergleiche jede Verbindung mit dem Bausatz und kläre Abweichungen mit TRON.

Die STEP-Datei bleibt lokal. Der Export mit Python 3.12, cadquery-ocp-novtk 8.0.1.2.0, NumPy und cryptography erfolgt über `python tools/elite.py /pfad/modell.stp /pfad/akkutraeger.STEP /pfad/verschluss.STEP /pfad/haube.stp`. Der Export speichert nur Dreiecksnetze und numerische Transformationen. Bei einem neuen CAD-Stand müssen die Zuordnungen in elite/steps.js, elite/names.js und die Bewegungsachsen in elite/view.js erneut geprüft werden. Der Browsertest `python tools/check_elite.py` verwendet Playwright. Für die Webansicht werden WebGL, Web Crypto (HTTPS, localhost oder unterstützte lokale Dateien) und DecompressionStream benötigt. Die Originalzeichnungen bleiben ohne 3D zugänglich.

### Klassische Ansicht und Druckausgabe

[Beispiel auf Seite 13](https://vadergit.github.io/TRON-Manuals/elite/index.html?view=classic&lang=de#13-1-3) · [English](https://vadergit.github.io/TRON-Manuals/elite/index.html?view=classic&lang=en#13-1-3)

**Klassisch** schaltet die aktuelle CAD-Szene auf eine technische Linienzeichnung um. **Montageblatt** zeigt die Arbeitsschritte einer Originalseite gemeinsam. Ein Klick auf ein Bild öffnet die zugehörige Phase. Das Drucksymbol am Modell druckt den aktuellen Blickwinkel. Der Druckknopf im Montageblatt druckt die ganze Folge.

Die Webansichten und Montageblätter verwenden dieselben Geometrien, Posen, Übersetzungen, Texte und Materialangaben. Die Linien entstehen im Browser aus Flächennormalen und Tiefenwerten der sichtbaren Teile. Die Originalzeichnung bleibt als separate Quelle erhalten. Ohne CAD bleibt die Originalseite bzw. die bestehende Bildansicht massgebend.

Für eine neue Gesamtausgabe nach einer Änderung im Projektordner mit Python, Playwright, Chromium und PyMuPDF ausführen:

```sh
python tools/classic.py --lang de
python tools/classic.py --lang en
python tools/classic.py --lang zh
python tools/offline.py
python tools/check_classic.py
python tools/check_threadlock.py
```

Die Bücher TRON-7-Elite-Classic-de.pdf, TRON-7-Elite-Classic-en.pdf und TRON-7-Elite-Classic-zh.pdf sind lokale Momentaufnahmen. Die Seiten enthalten Lesezeichen und Links zur Webansicht. Im Link steht hinter dem Doppelkreuz die Originalseite, gefolgt von Teil und Phase (jeweils ab 1). Die verlinkten Webansichten benötigen eine Internetverbindung. Für Offline-Navigation das HTML öffnen.

### Elite-Veröffentlichung und Offline-Datei

Der Export erzeugt bei jedem Durchlauf ein zusammengehöriges Paar aus `elite/elite.tron3d.js` und `elite/edition.js`. Beide gemeinsam ausliefern und bei neuer Edition auch den Versionsparameter von `edition.js` in `elite/index.html` erhöhen. TRON3D v1 verschlüsselt die Netze und Einbaupositionen mit AES-256-GCM. Der JavaScript-Transport unterstützt auch die lokale Vorschau. Die Verschlüsselung erschwert die direkte Weiterverwendung. Für die automatische Anzeige erhält jeder Browser das Schlüsselmaterial. Frühere Versionen können ungeschützte Daten enthalten. Vertrauliche Konstruktionsdaten gehören nicht in dieses öffentliche Repository.

Mit `python tools/offline.py` im Projektordner entsteht die eigenständige Datei `TRON-7-Elite-Offline.html`. Sie enthält den gleichen verschlüsselten Modellstand, die Zeichnungen und alle drei Sprachen. Externe Links benötigen eine Internetverbindung.

## Modellvorschau

Nur TRON 7.0 Elite und TRON 3.8 lassen sich öffnen. Die übrigen Karten zeigen den Stand der geplanten Handbuch-Updates und werden beim Drucken ausgeblendet. Die NiTron-50-Handbücher wurden zurückgezogen.

Modellbezeichnungen und Produktbilder von [TRON Helicopters](https://tronhelicopters.com/helicopters/) und aus dem [Hersteller-Shop](https://tronhelicopters.com/shop_mainpage/). Die Website läuft über GitHub Pages aus dem Hauptverzeichnis von main.

## Weitere Sprachen für den Elite

1. `locales/en.js` als Vorlage kopieren. In `ManualLanguages.register` den Sprachcode und den Eigennamen der Sprache eintragen.
2. Die Werte übersetzen. Deutsche Schlüssel, Platzhalter wie `{0}`, Artikelnummern und Masse beibehalten. Fehlende Schlüssel erscheinen auf Deutsch. Für neue oder geänderte Anweisungen die Übersetzung im gleichen Schritt ergänzen.
3. Das Sprachpaket in `index.html` und `elite/index.html` vor `ManualLanguages.init` laden. Sprachmenü und Suchindex berücksichtigen registrierte Sprachen automatisch.
4. `tools/check_languages.py` und `tools/check_elite.py` mit Playwright ausführen. Technische Angaben und Warnungen zusätzlich fachlich prüfen. Originalzeichnungen und PDF-Dateien bleiben in ihrer jeweiligen Originalsprache.
