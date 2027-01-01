const RadioImages = (() => {
  const text = (de, en, fr, it, zh) => ({de, en, fr, it, zh})[ManualLanguages.code] || en;
  const title = () => text("Modellbilder für den Sender", "Transmitter model images", "Images pour la radio", "Immagini per la radio", "遥控器模型图片");
  const dialog = document.getElementById("radioImages");
  const button = document.getElementById("radioOpen");
  const file = (path, size, use = "") =>
    `<a href="radio/${path}" download="${path.split("/").pop()}">${use ? use+" · " : ""}${size} ${path.split(".").pop().toUpperCase()} ↓</a>`;
  function open() {
    const side = text("Seite","Side","Profil","Lato","侧面");
    const angle = text("Schräg","Angled","Trois-quarts","Obliqua","斜视");
    const withoutBlades = text("Ohne Blätter","Without blades","Sans pales","Senza pale","无桨叶");
    const withBlades = text("Mit Blättern","With blades","Avec pales","Con pale","带桨叶");
    const views = [
      ["", "", withoutBlades, side],
      ["angle", "3D", withoutBlades, angle],
      ["sideSB", "SB", withBlades, side],
      ["angleSB", "SB3D", withBlades, angle]
    ];
    dialog.innerHTML = `
      <form method="dialog"><strong id="radioTitle">${title()}</strong><button aria-label="${tr("Schliessen")}">×</button></form>
      <div class="radioBody">
        <div class="radioViews">${views.map(([dir,id,label,perspective],i) =>
          `<button type="button" aria-pressed="${!i}"><img src="radio/${dir ? dir + "/" : ""}VBar${id}.png" alt="">${label}<small>${perspective}</small></button>`).join("")}</div>
        <div class="radioCover"><strong aria-live="polite">${withoutBlades} · ${side}</strong><a href="radio/TR7radio.zip" download>${text("Alle Bilder","All images","Toutes les images","Tutte le immagini","全部图片")} · ZIP ↓</a></div>
        <section><h3>VBar Control Touch / EVO</h3>
          <p>${text("In der VStabi Cloud beim Modell hochladen und den Sender synchronisieren. Beide Dateien sind im Querformat 16:9.","Upload to the model in VStabi Cloud and sync your radio. Both files use 16:9.","Ajoute l’image au modèle dans VStabi Cloud et synchronise la radio. Format 16:9.","Carica l’immagine nel modello su VStabi Cloud e sincronizza la radio. Formato 16:9.","在 VStabi Cloud 中将图片上传到对应模型，然后同步遥控器。两种文件均为 16:9。")}</p>
          ${file("VBar.jpg","960 × 540")}${file("VBar.png","960 × 540")}
        </section>
        <section><h3>RadioMaster · EdgeTX · ${text("Farbdisplay","Colour display","Écran couleur","Schermo a colori","彩屏")}</h3>
          <p>${text("Datei in den Ordner IMAGES kopieren und im Sender über «Assign bitmap» dem Modell zuweisen.","Copy to IMAGES and choose Assign bitmap on your radio.","Copie le fichier dans IMAGES et sélectionne Assign bitmap sur la radio.","Copia il file in IMAGES e seleziona Assign bitmap sulla radio.","将文件复制到 IMAGES 文件夹，在遥控器上选择 Assign bitmap。")}</p>
          ${file("TR7elite.png","192 × 114","Model Info")}${file("TR7list.png","156 × 92","Model Manager")}
          <details><summary>${text("Optionales Startbild für EdgeTX","Optional EdgeTX splash screen","Écran de démarrage EdgeTX en option","Schermata iniziale EdgeTX opzionale","可选 EdgeTX 开机画面")}</summary>
          <p>${text("Vorhandene splash.png sichern. Nur die zum Display passende Datei als IMAGES/splash.png speichern.","Back up your existing splash.png. Save only the matching size as IMAGES/splash.png.","Sauvegarde le fichier existant. Copie uniquement la taille adaptée sous IMAGES/splash.png.","Salva una copia del file esistente. Usa solo la dimensione adatta come IMAGES/splash.png.","备份原文件，只将匹配屏幕的文件保存为 IMAGES/splash.png。")}</p>
          ${file("TX16S/splash.png","480 × 272","TX16S / MKII")}${file("TX16SMK3/splash.png","800 × 480","TX16S MK3")}${file("TX15/splash.png","480 × 320","TX15")}
          </details>
        </section>
        <section><h3>JETI DC/DS-24</h3><p>Img → Model Image &amp; Colors</p>${file("TR7jeti.png","320 × 240")}</section>
        <section><h3>FrSky ETHOS</h3><p>bitmaps/models → Edit model → Picture</p>${file("TR7ethos.bmp","300 × 280")}</section>
      </div>`;
    const buttons = dialog.querySelectorAll(".radioViews button");
    const links = [...dialog.querySelectorAll("section a")];
    const paths = links.map(a => a.getAttribute("href").slice(6));
    buttons.forEach((button,i) => button.onclick = () => {
      const [dir,id,label,perspective] = views[i];
      buttons.forEach(b => b.setAttribute("aria-pressed",String(b === button)));
      dialog.querySelector(".radioCover strong").textContent = label + " · " + perspective;
      const files = {"TR7elite":"TR7","TR7list":"TR7L","TR7jeti":"Jeti","TR7ethos":"Ethos","VBar":"VBar"};
      links.forEach((a,j) => {
        const path = paths[j];
        const name = dir ? dir + "/" + path.replace(/^(TR7elite|TR7list|TR7jeti|TR7ethos|VBar)\./,(_,stem) => files[stem] + id + ".") : path;
        a.href = "radio/" + name;
        a.download = name.split("/").pop();
      });
    });
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  button.onclick = open;
  function update(page, direct) {
    button.hidden = page !== 1 && page !== 6;
    button.textContent = title() + " ↓";
    if (direct) open();
  }
  return { title, update, close: () => dialog.close() };
})();
