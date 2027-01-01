function radioAsset(path) {
  if(path==="angleSB.png") path="angleSB/VBar.png";
  return (typeof transmitterPictures!=="undefined" && transmitterPictures[path]) || (typeof offlineRadio!=="undefined" ? offlineRadio[path] : "../elite/radio/"+path);
}
const RadioImages = (() => {
  const text = (de, en, fr, it, zh) => ({de, en, fr, it, zh})[ManualLanguages.code] || en;
  const title = () => text("Modell- und Startbilder", "Transmitter images", "Images pour la radio", "Immagini per la radio", "遥控器模型图片");
  const dialog = document.getElementById("radioImages");
  const button = document.getElementById("radioOpen");
  const file = (path, size, use = "") =>
    `<a class="radioFile" data-file="${path}" download="${path.split("/").pop()}">${use ? use+" · " : ""}${size} ${path.split(".").pop().toUpperCase()} ↓</a>`;
  const bootTitle = () => text("Startbilder","Splash screens","Écrans de démarrage","Schermate iniziali","开机画面");
  function setupBoot(start) {
    const screens = [
      ["800x480","TX16S Mark III"],
      ["480x272","TX16S / MKII · T16 / T18 · Horus X10S / X12S"],
      ["480x320","TX15 · T15 / Pro · PL18 / EV"],
      ["320x240","Flysky PA01"],
      ["320x480","Flysky NV14 / EL18"]
    ];
    const designs = ["midnight","carbon","race","speed","black","snow"];
    const tabs = dialog.querySelector(".radioTabs");
    const models = dialog.querySelector(".radioBody");
    const boot = dialog.querySelector(".radioBoot");
    boot.innerHTML = `
      <label>${text("Sender","Radio","Radio","Radio","遥控器")}
        <select><optgroup label="EdgeTX">${screens.map(([size,name])=>`<option value="${size}">${name} · ${size.replace("x"," × ")} · EdgeTX</option>`).join("")}</optgroup>
        <option value="ethos">FrSky ETHOS · Bitmap Widget</option>
        <option value="wave">Spirit Wave · PNG</option></select>
      </label>
      <p>${text("Wähle deinen Sender und tippe zum Herunterladen auf ein Bild. Sichere das bisherige Startbild und speichere die neue Datei als","Select the radio and tap an image to download. Back up the old image and save the new one as","Sélectionne la radio et touche une image. Sauvegarde l’ancienne image et enregistre la nouvelle sous","Seleziona la radio e tocca un’immagine. Salva una copia della precedente e usa il nome","选择遥控器，点击图片下载。备份原图，将新图片保存为")} <b>IMAGES/splash.png</b></p>
      <div class="radioViews"></div>
      <a class="radioZip" href="${radioAsset("TRON-EdgeTX.zip")}" download="TRON-EdgeTX.zip">EdgeTX · ${text("Alle Formate","All sizes","Tous les formats","Tutti i formati","全部尺寸")} · ZIP ↓</a>`;
    const select = boot.querySelector("select");
    const note = boot.querySelector("p");
    const edgeNote = note.innerHTML;
    const archive = boot.querySelector(".radioZip");
    const edgeLabel = archive.textContent;
    select.onchange = () => {
      const ethos = select.value === "ethos", wave = select.value === "wave";
      note.innerHTML = ethos ? "300 × 280 BMP · bitmaps/user → Bitmap → User bitmap"
        : wave ? text("800 × 480 PNG · Als Hintergrund oder Modellbild über die Weboberfläche hochladen.","800 × 480 PNG · Upload via the web interface as a background or model image.","800 × 480 PNG · Transfère via le web comme fond ou image du modèle.","800 × 480 PNG · Carica via web come sfondo o immagine del modello.","800 × 480 PNG · 通过网页上传为背景或模型图片。") : edgeNote;
      archive.download = ethos || wave ? "TRON-Logos.zip" : "TRON-EdgeTX.zip";
      archive.href = radioAsset(archive.download);
      archive.textContent = ethos || wave ? "FrSky + Spirit · ZIP ↓" : edgeLabel;
      boot.querySelector(".radioViews").innerHTML = designs.map(k => {
        const path = ethos ? `widgets/${k}.bmp` : `boot/${k}/${wave ? "800x480" : select.value}/splash.png`;
        const url=radioAsset(path);
        const filename = ethos ? k+".bmp" : wave ? k+".png" : "splash.png";
        return `<a href="${url}" download="${filename}"><img src="${url}" alt="">${k[0].toUpperCase()+k.slice(1)} ↓</a>`;
      }).join("");
    };
    function show(isBoot) {
      models.hidden = isBoot;
      boot.hidden = !isBoot;
      if (isBoot && !boot.querySelector("img")) select.onchange();
      [...tabs.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===Number(isBoot))));
      dialog.scrollTop = 0;
    }
    tabs.children[0].onclick = () => show(false);
    tabs.children[1].onclick = () => show(true);
    show(start);
  }
  let loading;
  async function open(start = false) {
    if(typeof transmitterPictures==="undefined"){
      const address=location.hash;
      loading ??= new Promise((resolve,reject)=>{
        const script=document.createElement("script");
        script.src="radio-images.js?v=pilot38";
        script.onload=resolve;script.onerror=reject;document.head.append(script);
      });
      try { await loading; }
      catch {
        loading=null;
        dialog.innerHTML='<form method="dialog"><button>×</button></form><p>'+text("Bilder konnten nicht geladen werden. Bitte erneut öffnen.","Could not load pictures. Please reopen.")+'</p>';
        dialog.showModal();
        return;
      }
      if(location.hash!==address) return;
    }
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
      <form method="dialog" class="row"><h2 id="radioTitle">${title()}</h2><button autofocus aria-label="${tr("Schliessen")}">✕</button></form>
      <div class="radioTabs"><button type="button">${text("Modellbilder","Model images","Modèles","Modelli","模型图片")}</button><button type="button">${bootTitle()} &amp; Logos</button></div>
      <div class="radioBoot" hidden></div>
      <div class="radioBody">
        <div class="radioViews">${views.map(([dir,id,label,perspective],i) =>
          `<button type="button" class="${i ? "" : "current"}" aria-pressed="${!i}"><img src="${radioAsset((dir||"side")+"/VBar.png")}" alt="">${label}<small>${perspective}</small></button>`).join("")}</div>
        <div class="radioCover"><strong aria-live="polite">${withoutBlades} · ${side}</strong><a class="radioZip" href="${radioAsset("TR38radio.zip")}" download="TR38radio.zip">${text("Alle Bilder","All images","Toutes les images","Tutte le immagini","全部图片")} · ZIP ↓</a></div>
        <select class="radioFilter" aria-label="${text("Sender","Radio","Radio","Radio","遥控器")}"></select>
        <section><h3>VBar Control Touch / EVO</h3>
          <p>${text("In der VStabi Cloud beim Modell hochladen und den Sender synchronisieren. Beide Dateien sind im Querformat 16:9.","Upload to the model in VStabi Cloud and sync your radio. Both files use 16:9.","Ajoute l’image au modèle dans VStabi Cloud et synchronise la radio. Format 16:9.","Carica l’immagine nel modello su VStabi Cloud e sincronizza la radio. Formato 16:9.","在 VStabi Cloud 中将图片上传到对应模型，然后同步遥控器。两种文件均为 16:9。")}</p>
          ${file("VBar.jpg","960 × 540")}${file("VBar.png","960 × 540")}
        </section>
        <section><h3>EdgeTX · RadioMaster / Jumper / Flysky · ${text("Farbdisplay","Colour display","Écran couleur","Schermo a colori","彩屏")}</h3>
          <p>${text("Datei in den Ordner IMAGES kopieren und im Sender über «Assign bitmap» dem Modell zuweisen.","Copy to IMAGES and choose Assign bitmap on your radio.","Copie le fichier dans IMAGES et sélectionne Assign bitmap sur la radio.","Copia il file in IMAGES e seleziona Assign bitmap sulla radio.","将文件复制到 IMAGES 文件夹，在遥控器上选择 Assign bitmap。")}</p>
          ${file("TR38.png","192 × 114","Model Info")}${file("TR38list.png","156 × 92","Model Manager")}
          <details><summary>${text("Optionales Startbild für EdgeTX","Optional EdgeTX splash screen","Écran de démarrage EdgeTX en option","Schermata iniziale EdgeTX opzionale","可选 EdgeTX 开机画面")}</summary>
          <p>${text("Vorhandene splash.png sichern. Nur die zum Display passende Datei als IMAGES/splash.png speichern.","Back up your existing splash.png. Save only the matching size as IMAGES/splash.png.","Sauvegarde le fichier existant. Copie uniquement la taille adaptée sous IMAGES/splash.png.","Salva una copia del file esistente. Usa solo la dimensione adatta come IMAGES/splash.png.","备份原文件，只将匹配屏幕的文件保存为 IMAGES/splash.png。")}</p>
          ${file("TX16S/splash.png","480 × 272","TX16S / MKII")}${file("TX16SMK3/splash.png","800 × 480","TX16S MK3")}${file("TX15/splash.png","480 × 320","TX15")}
          </details>
        </section>
        <section><h3>FrSky · ETHOS</h3><p>bitmaps/models → Model → Edit model → Picture</p>
          ${file("TR38ethos.bmp","300 × 280","X20")}${file("X18.bmp","180 × 168","X18")}
        </section>
        <section><h3>Spirit Wave</h3>
          <p>${text("Über die Weboberfläche des Senders hochladen und unter «Image» auswählen. Das PNG ist auf die Displaygrösse abgestimmt.","Upload via the radio’s web interface and choose Image. The PNG matches the display size.","Transfère le PNG au format de l’écran via l’interface web, puis choisis Image.","Carica il PNG in formato schermo tramite l’interfaccia web e scegli Image.","通过遥控器网页上传与屏幕尺寸一致的 PNG，然后选择 Image。")}</p>
          ${file("Wave.png","800 × 480")}
        </section>
        <section><h3>JETI · DC/DS-14 II, 16 II, 24</h3><p>Img → Model Image &amp; Colors</p>${file("TR38jeti.png","320 × 240")}</section>
        <section><h3>Spektrum · iX12 / iX20</h3><p>Model Image → Pick an image from the gallery</p>${file("iX.jpg","266 × 164")}</section>
        <section><h3>Futaba · T18MZ-WC / T32MZ</h3><p>Linkage Menu → Picture</p>${file("MZ.jpg","168 × 80")}</section>
        <section><h3>PowerBox · CORE / ATOM</h3>${file("Core.jpg","215 × 100")}</section>
        <section><h3>Graupner · mz-16 / mz-32</h3>
          <p>${text("Im Ordner «Image» speichern. Ersetze den Modellnamen im Dateinamen durch den exakten Namen im Sender. Behalte den Vorsatz 2X1_ oder 6X4_ bei.","Save in Image. Use the exact model name on the radio, keeping the 2X1_ or 6X4_ prefix where present.","Dans Image, utilise le nom exact du modèle et conserve le préfixe 2X1_ ou 6X4_ s’il existe.","Salva in Image con il nome esatto del modello. Mantieni il prefisso 2X1_ o 6X4_ se presente.","存入 Image 文件夹，文件名须与遥控器中的模型名称相同。保留 2X1_ 或 6X4_ 前缀。")}</p>
          ${file("2X1_TR38.bmp","158 × 52","2×1")}${file("TR38.bmp","158 × 106","2×2")}${file("6X4_TR38.bmp","480 × 214","6×4")}
        </section>
        <section><h3>EdgeTX · ${text("Schwarz-Weiss","Monochrome","Monochrome","Monocromatico","单色屏")}</h3>
          <p>212 × 64 · IMAGES → Assign bitmap</p>${file("BW.bmp","64 × 32","4 bit")}
        </section>
      </div>`;
    const filter = dialog.querySelector(".radioFilter");
    const sections = [...dialog.querySelectorAll(".radioBody section")];
    filter.add(new Option(text("Alle Sender","All radios","Toutes les radios","Tutte le radio","全部遥控器"),""));
    sections.forEach((section,i) => filter.add(new Option(section.querySelector("h3").textContent,i)));
    filter.onchange = () => sections.forEach((s,i) => s.hidden = filter.value !== "" && Number(filter.value) !== i);
    const buttons = dialog.querySelectorAll(".radioViews button");
    const links = [...dialog.querySelectorAll("section a")];

    buttons.forEach((button,i) => button.onclick = () => {
      const [dir,id,label,perspective] = views[i];
      buttons.forEach(b => {
        b.setAttribute("aria-pressed",String(b === button));
        b.classList.toggle("current", b === button);
      });
      dialog.querySelector(".radioCover strong").textContent = label + " · " + perspective;
      links.forEach(a => {
        const path=a.dataset.file;
        const splash=path.endsWith("splash.png");
        a.href=radioAsset(splash ? path : (dir||"side")+"/"+path);
        a.download=splash ? "splash.png" : path.replace(/\./,id+".");
      });
    });
    buttons[0].click();
    setupBoot(start);
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  function senderCard(target) {
    target.classList.add("senderCard");
    target.innerHTML = `
      <img src="${radioAsset("boot/midnight/480x272/splash.png")}" width="72" height="41" alt="">
      <span><strong>${text("Bilder für deinen Sender","Images for your radio","Images pour ta radio","Immagini per la tua radio","遥控器图片")}</strong>
      <span>${text("4 Modellbilder · 6 Startbilder","4 model images · 6 splash screens","4 modèles · 6 écrans de démarrage","4 modelli · 6 schermate iniziali","4 张模型图片 · 6 张开机画面")}</span></span>
      <b aria-hidden="true">→</b>`;
    target.onclick = () => open();
  }
  function addPreflightCard(checklist) {
    const card = button.cloneNode(false);
    card.removeAttribute("id");
    card.hidden = false;
    senderCard(card);
    checklist.append(card);
  }
  function update(page, direct) {
    button.hidden = page !== 1 && page !== 6;
    if (!button.hidden) senderCard(button);
    if (direct) open(direct === "#1-splash");
  }
  return { title, bootTitle, update, addPreflightCard, close: () => dialog.close() };
})();
