const names =
  `Rahmenplatte|Führungsschiene|M3 × 6|Spannerhalter|Spannarm|Feder|Madenschraube M4 × 12|Passscheibe|Distanzscheibe|Kugellager
M3 × 36|Sicherungsmutter M3|Umlenkrolle|Distanzhülse|Kugellager|M3 × 18|Servo|Servoscheibe|Servohalter|M3 × 6
M2,5 × 10|Servohebel|Kugelbolzen|Mutter M2|M2,5 × 8|Vierkantdistanz|Senkschraube M2,5 × 8|Reglerplatte|Rahmendistanz|Vorderer Haubenhalter
Gewindestift|Haubenverschluss|FBL-Platte|Abstandshalter|Senkschraube M2,5 × 6|Versteifungsplatte|Scheibe|Heckrohrklemme|Hinterer Haubenhalter|Sollbruchplatte
M3 × 8|Hauptlagerrohr|Hauptwellenlager|Servoträger|M2,5 × 6|Rahmenversteifung|Motorträger|Stützlagerbock|Stützlager|Seitenplatte
Seitenplatte|Ritzel unten|Ritzel oben|Ritzelring|Ritzelmutter|Motor|M4 × 8 oder M4 × 10 mm|Madenschraube M4 × 6|Dritter Lagerbock|Kugellager
Motorstütze|Scheibe|M3 × 10|M3 × 12|Linsenkopf M3 × 8|Rahmenplatte|Heckservoträger|Heckservo|Servoscheibe|M2,5 × 12
Servohebel|Verriegelung|Verriegelungsstift|Sicherungsring|Druckknopf|Federscheibe|Mutter|Sicherungsmutter|Untere Rahmenplatte|Kufenhalter
Distanzstück|Kunststoffring|Kufenbügel|Kufenrohr|Endstopfen|Freilaufnabe|Aussenhülse|Freilauf|Lagerhalter|Kugellager
Hauptzahnrad oben|Abdeckung|M2,5 × 12|Hauptzahnrad unten|Senkschraube M2,5 × 10|Passscheibe|Kunststoffscheibe|Riemenrad|Flansch|Adapter
Freilaufhülse|Querbolzen M4 × 26,5|Mutter M4|Zentralstück|Wellenstütze|Blattlagerwelle|Dämpfer|O-Ring|Scheibe|Blatthalter
Buchse|Crashguard|Kugellager|Drucklager|Kugellager|Stufenscheibe|Blattlagerwellenschraube|Endkappe|O-Ring|Sicherungsstift
Verschlussschraube|Blatthalterarm|Kugelbolzen|M3 × 16|Mitnehmer|Distanzring|Distanzring|Anlenkarm|Kugelpfanne|M3 × 20
Passscheibe|M3 × 28|Hauptwelle|Taumelscheibe aussen|Taumelscheibenlager|Scheibe|M2 × 4|Innenring|Gelenklager|Unterer Ring
Kugelbolzen|Führungsstift|Querbolzen M4 × 28,5|Blatthaltergestänge|Servogestänge|Klemmring|M3 × 14|Passscheibe|Führungshalter|Verdrehsicherung
Heckrohr|Heckstangenführung|M3 × 10|Distanzscheibe|M3 × 12|Heckgehäuse|Heckwellenlager|Hebelträger|Heckhebel|Heckhebelarm
Stift|Stift|Heckwelle|Heckdämpfer|Hülse|Heckblattlagerwelle|Heckblatthalter|Kugellager|Kugelbolzen|Drucklager
Scheibe|Scheibe|Lagerring|Schiebehülse|Radiallager|Distanzring|Schieberplatte|Anlenkung|Stift|Sicherungsring
Heckriemenrad|Passscheibe|Flansch|Querstift|Riemenabschnitt|Lagerabdeckung|Passscheibe|Halter|Distanzhülse|M3 × 25
Heckstütze|Heckfinne|Riemenabschnitt|Gewindeeinsatz|Heckstange|Gewindestift|Akkuträger|Verriegelungshalter|Senkschraube M2,5 × 8|Senkschraube M2,5 × 8|Servoabtrieb|Supersonic-Gehäuse|Verriegelungsstift|Kugel Ø 2 mm|Supersonic-Endkappe|Sicherungsring|M2,5 × 6|Kugelbolzen|Druckfeder|M9-Mutter|Haube TR732-151|O-Ring aussen|O-Ring innen|Kantenschutz`.split(
    /\n|\|/,
  );

// Use the confirmed kit screws in place of the original CAD instances.
// Each replacement shares the original screw's seating plane and local axis.
function kitType(id) {
  if (id === 568) return 19; // retainer M3 × 6
  if (id === 502) return 154; // guide M3 × 12
  if ([144, 145, 219, 220].includes(id)) return 62; // bearing block M3 × 10
  return partTypes[id];
}
function partName(id) {
  return names[kitType(id)];
}
