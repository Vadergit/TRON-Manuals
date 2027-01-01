// Schematic comparison, deliberately not a dimensional wear gauge.
const BallLinks = (() => {
  const label = () => tr("Kugelpfannen · Schäden im Bild");
  const captions = ["Rund · Vergleich", "Oval verformt", "Risse am Rand", "Riss am Gewinde"];
  const fractures = [
    "", "",
    "M87 18l-3 8 4 4-6 8 1 4 M137 63l-9 4-3-2-7 4-5 1",
    "M81 165l3-13-5-5 5-9-4-9 4-10-2-14",
  ];
  function figure(index) {
    const crack = fractures[index];
    return `<figure>
      <svg viewBox="0 0 170 198" aria-hidden="true">
        <path d="M74 156h22v42H74z" fill="url(#blSteel)"/>
        <path d="M75 171l20-4m-20 9 20-4m-20 9 20-4m-20 9 20-4m-20 9 20-4m-20 9 20-4" stroke="#526276" stroke-width="2"/>
        <path d="M65 165v-35C65 115 33 111 33 70a52 52 0 1 1 104 0c0 41-32 45-32 60v35Q85 170 65 165Z" fill="url(#blBody)" stroke="#192538" stroke-width="1.6"/>
        <circle cx="85" cy="70" r="48" fill="url(#blFace)" stroke="#8292a4"/>
        <path d="M68 129v33m33-33v33" stroke="#8594a6" stroke-width="1.5"/>
        <g class="${index === 1 ? 'blOval' : ''}">
          <circle cx="85" cy="70" r="33" fill="#152338" stroke="#8697aa"/>
          <circle cx="85" cy="72" r="30" fill="url(#blRim)"/>
          <circle cx="85" cy="70" r="28" fill="#f4f7fa"/>
        </g>
        ${index === 1 ? '<circle class="blGuide" cx="85" cy="70" r="28" fill="none" stroke="#d34809" stroke-dasharray="4 3" stroke-width="1.8"/>' : ''}
        ${crack ? `<path class="blCrack" d="${crack}" stroke-linejoin="round" fill="none"/>` : ''}
      </svg>
      <figcaption>${tr(captions[index])}</figcaption>
    </figure>`;
  }
  function open() {
    const dialog = document.createElement("dialog");
    dialog.id = "ballLinkGuide";
    dialog.setAttribute("aria-labelledby", "blTitle");
    dialog.innerHTML = `
      <div class="blHead"><strong id="blTitle">${label()}</strong><button aria-label="${tr("Schliessen")}">×</button></div>
      <div class="blContent">
        <p>${tr("Bei einem Crash können hohe Kräfte die Kunststoffpfanne verformen oder anreissen. Prüfe jede Pfanne bei gutem Licht von allen Seiten. Haarrisse sind oft kaum sichtbar.")}</p>
        <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
          <linearGradient id="blSteel"><stop stop-color="#718397"/><stop offset=".38" stop-color="#fff"/><stop offset="1" stop-color="#687c91"/></linearGradient>
          <linearGradient id="blBody"><stop stop-color="#192639"/><stop offset=".39" stop-color="#57677b"/><stop offset="1" stop-color="#162438"/></linearGradient>
          <linearGradient id="blFace" x2=".4" y2="1"><stop stop-color="#596c82"/><stop offset="1" stop-color="#253449"/></linearGradient>
          <linearGradient id="blRim" x2="0" y2="1"><stop stop-color="#0d1724"/><stop offset="1" stop-color="#aab9c9"/></linearGradient>
        </defs></svg>
        <div class="blGrid">${captions.map((_,i)=>figure(i)).join("")}</div>
        <label><input type="checkbox" checked> ${tr("Schäden überzeichnet anzeigen")}</label>
        <p><b>${tr("Spiel prüfen")}</b> ${tr("Halte den Hebel fest. Greife die Pfanne am Schaft und drücke und ziehe sie vorsichtig in Längsrichtung des Gestänges. Achte auf Spiel zwischen Pfanne und Kugel. Schwenken allein ist normal.")}</p>
        <p class="blWarn">${tr("Eine gerissene Pfanne kann sich im Flug von der Kugel lösen. Ersetze rissige, ovale oder lose Pfannen vor dem nächsten Flug. Im Zweifel ersetzen.")}</p>
      </div>`;
    document.body.append(dialog);
    dialog.querySelector("button").onclick = () => dialog.close();
    dialog.querySelector("input").onchange = e => dialog.classList.toggle("fine", !e.target.checked);
    dialog.onkeydown = e => e.stopPropagation();
    dialog.onclose = () => dialog.remove();
    dialog.showModal();
  }
  return {label, open};
})();
