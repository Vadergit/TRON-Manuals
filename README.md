# SpaceMouse Manager für Windows

Herausgegeben von **FPVader** ([@Vadergit](https://github.com/Vadergit)).

Mit dem Manager lässt sich die **SpaceMouse Wireless 3DX-600044** über ein Micro-USB-Datenkabel ohne 3DxWare verwenden. Die App zeigt die sechs Achsen und beide Tasten an. Mit dem Testwürfel kannst du die Bewegung prüfen, bevor du Inventor öffnest.

**Vorabversion 0.1.0** · USB am echten Gerät getestet. Die Navigation in Autodesk Inventor muss noch mit einer installierten Inventor-Version geprüft werden.

![Windows-App mit Testwürfel und sechs Achsen](docs/manager.png)

## Installation

1. Inventor schliessen und die SpaceMouse mit einem USB-Datenkabel anschliessen. In Parallels unter **Geräte → USB → SpaceMouse Wireless** die Maus Windows zuweisen. Auf einem Windows-PC entfällt dieser Schritt.
2. Unter **Releases** die passende Datei laden und öffnen. Für Intel und AMD mit Windows x64 ist das `SpaceMouse-Manager-Setup-x64.exe`. Für Windows 11 auf ARM ist es `SpaceMouse-Manager-Setup-ARM64.exe`. Die Pakete sind nicht digital signiert. Die Prüfsummen stehen in SHA256SUMS.txt.
3. Auf **USB verbunden** achten. Bewege die Kappe leicht. Der Würfel und die Balken sollten reagieren. In Ruhe kann die Anzeige 0 Hz betragen. Die Simulation wirkt nur im Testfenster.
4. Den Manager geöffnet oder minimiert lassen. Inventor starten und ein Bauteil oder eine Baugruppe öffnen. Das Inventor-Fenster muss im Vordergrund sein. Falls Inventor das Add-in blockiert, den Eintrag **SpaceMouse Manager** im Zusatzmodul-Manager überprüfen. Die App versucht zusätzlich eine Verbindung über die aktive COM-Instanz.
5. Probiere zunächst die linke Taste für **Alles einpassen** und die rechte für **Isometrisch**. Bei ungewohnter Drehrichtung die betreffende Achse invertieren. Zum Kalibrieren die Kappe loslassen.

Die Installation erfolgt pro Windows-Benutzer. Als Laufzeit dient das in aktuellen Windows-11-Installationen enthaltene .NET Framework 4.8.1. Der ARM-Installer verwendet eine plattformneutrale .NET-Anwendung. Die Rechnerarchitektur des Inventor-Prozesses kann abweichen. Das ältere Framework-Add-in ist insbesondere bei neueren Inventor-Versionen noch nicht bestätigt.

**Bei Problemen** unter Diagnose exportieren das Protokoll speichern. Es enthält Betriebssystem, Verbindungsstatus, Gerätewerte und gegebenenfalls Fehlermeldungen. Vor einer öffentlichen Weitergabe persönliche Pfade prüfen. Unter Windows → Installierte Apps lässt sich der Manager wieder entfernen. Einstellungen und Diagnose bleiben unter %LOCALAPPDATA%\SpaceMouseManager erhalten.

## Funk ohne separaten Dongle

Für die Micro-USB-Ausführung nennt [3Dconnexion im Handbuch auf Seite 5](https://3dconnexion.com/manuals/spacemouse-wireless/de/Manual_3Dconnexion-SpaceMouse-Wireless_DE.pdf#page=5) drei Optionen. Das sind das USB-Kabel, der Universal Receiver und der im Keyboard Pro integrierte Empfänger. Das Keyboard Pro erfordert zur Kopplung laut Handbuch die 3Dconnexion-Einstellungen. Die [Bluetooth Edition mit USB-C](https://3dconnexion.com/us/press-room/introducing-the-spacemouse-wireless-bluetooth-edition-effortless-3d-navigation-anywhere-anytime/) ist eine andere Hardwaregeneration.

Dieser Manager unterstützt ausschliesslich die geprüfte USB-Kennung 256F:C62E. Er kann der älteren Maus keine Bluetooth-Funktion hinzufügen. Empfänger, Keyboard Pro und Bluetooth-Modelle sind nicht getestet oder freigeschaltet. Ein [nRF52832](https://www.nordicsemi.com/Products/nRF52832) hat ein programmierbares 2,4-GHz-Funkmodul. Daraus folgt keine Kompatibilität mit dem proprietären Kopplungs- und Datenprotokoll. Ein eigener Empfänger wäre zusätzliche Hardware. Eine externe USB-zu-Bluetooth-Brücke bräuchte USB-Host, Stromversorgung und Firmware und bliebe mit der Maus verkabelt.

## Tests und Entwicklung

[Prüfbericht](docs/TESTS.md) · [Autodesk Add-in-Verzeichnis](https://help.autodesk.com/cloudhelp/2026/ENU/Inventor-API/files/CreatingAnAddIn_Overview.htm) · [Autodesk zur Migration ab Inventor 2025](https://help.autodesk.com/cloudhelp/2026/ENU/Inventor-API/files/PortToNetCore_Overview.htm)

Unter Windows mit Windows PowerShell im Hauptverzeichnis `.\build.ps1` ausführen. Das Skript erzeugt beide Setups in artifacts und prüft die Kamera-Mathematik, HID-Verarbeitung und COM-Aktivierung. `.\verify.ps1` ist für ein isoliertes Testkonto ohne bestehende Installation vorgesehen. GitHub Actions führt beide Skripte aus.

Unabhängiges Projekt ohne Verbindung zu Autodesk oder 3Dconnexion.
