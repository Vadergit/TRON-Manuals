// Shared inspection targets on the actual Mini and Micro lead paths.
const CablePoints = [
  {channel:2,shot:[.48,-.35,52,-32,22,60,44],name:"Nickservo · Kabelausgang|Elevator servo · lead exit|升降舵机出线口",how:"Prüfe am unteren Ausschnitt des Nickservos die Isolierung rund um den Kabelausgang und an der CFK-Kante.|Inspect the insulation at the lower lead exit and along the carbon edge.|检查升降舵机下方出线口和碳板边缘的绝缘层。"},
  {channel:5,shot:[2.72,-.38,91,-72,-29,71,55],micro:[.45,-.38,91,-72,29,71,55],name:"Heckservo · äussere Seitenplatte|Tail servo · outer frame|尾舵机外侧板",how:"Folge der Schlaufe bis zur Seitenplatte. Kontrolliere die Unterseite des Kabels und beide Kanten der Durchführung.|Follow the loop to the side frame. Inspect its underside and both edges of the opening.|检查尾舵机线环下方和侧板开口两侧。"},
  {channel:5,shot:[2.3,.32,119,-50,-21,68,52],micro:[.7,.32,119,-50,21,68,52],name:"Heckservo · innere Rahmenkante|Tail servo · inner frame edge|尾舵机内侧板",how:"Prüfe den Bogen zur FBL-Platte. Achte besonders auf die Isolierung zur inneren Carbonkante hin.|Inspect the bend towards the FBL tray, especially the insulation facing the inner carbon edge.|检查通往飞控板的弯曲处，特别是朝向内碳板边缘的绝缘层。"},
];
// Same logical channel presets as elite/wiring.js. No physical pin assignments.
const Wiring = (() => {
  // Logical outputs from the Elite with the elevator linkage at the rear.
  // https://manual.spirit-system.com/index.php/SpiritRS_Wiring/en
  // https://www.vstabi.info/en/node/1889
  // https://www.msh-electronics.com/faq/ (HR3 120, rear elevator)
  // https://wiki.beastx.com/images/MBPlus_Manual_V4.pdf
  // https://futabausa.com/wp-content/uploads/manuals/CGY760R_CGY755%28E%29.pdf
  const brain = [
    ["SRV2", "SRV3", "SRV1", "SRV4", "CH1"],
    "HR3 120° mit Nick hinten. Vergleiche SRV1–3 mit der Grafik im Setup-Assistenten. CH1 zeigt das PWM-Reglersignal.",
  ];
  const profiles = [
    ["Rotorflight", ["S1", "S2", "S3", "TAIL", "ESC"]],
    ["Spirit RS / GTR", ["CH2", "CH1", "CH3", "CH4", "THR"]],
    ["Mikado VBar NEO", ["CH1", "CH2", "CH3", "TAIL", "ESC"]],
    ["MSH Brain2", ...brain],
    ["iKon2", ...brain],
    [
      "BEASTX MICROBEAST PLUS",
      ["CH1", "CH2", "CH3", "CH4", "CH5"],
      "Beispiel mit Summensignal. CH5 ist der Gasausgang. Die beiden Rollservos an CH2 und CH3 können im Setup vertauscht sein.",
    ],
    [
      "Futaba CGY760R / CGY755",
      ["ELE", "PIT", "AIL", "RUD", "THR"],
      "H3-120 mit Nick hinten. Für den Regler an THR den Modus Gyro+THR prüfen.",
    ],
  ];
  const picker = document.getElementById("fbl");
  profiles.forEach(([name], i) => picker.add(new Option(name, i)));
  try {
    const saved = localStorage.getItem("Tron380-fbl");
    if (profiles.some(([name]) => name === saved))
      picker.selectedIndex = profiles.findIndex(([name]) => name === saved);
  } catch {}
  const profile = () => profiles[picker.selectedIndex];
  const port = (i) => profile()[1][i];
  const labels = [
    "Kabelwege",
    "Flybarless",
    "Nickservo",
    "Rollservo links",
    "Rollservo rechts",
    "Heckservo",
    "Reglersignal",
  ];
  const names = (i) => tr(labels[i]);
  const navName = (i) =>
    tr(["Kabelwege im Überblick", "Flybarless-Anschlüsse"][i] || labels[i]);
  const ids = () => [0, 34, 263, 24, 265, tailId(), 42];
  const index = () =>
    Math.max(0, Number(location.hash.match(/^#54-([2-8])$/)?.[1] || 2) - 2);
  const address = (i) => "54-" + (i + 2);
  const code = (i) => (i < 2 ? ["3D", "FBL"][i] : port(i - 2));
  const ink = (i) => ([1, 2, 3].includes(i) ? "#101010" : "#ffffff");
  const color = (i) =>
    i < 2
      ? "#526074"
      : "#" + harnessColour[ids()[i]].toString(16).padStart(6, "0");
  const text = [
    "Wähle dein Flybarless-System und tippe einen Kanal an, um seine Leitung einzeln zu sehen. Die Farben zeigen die Funktion. Prüfe die Zuordnung für Nick hinten und die Polung am Gerät.|Select your flybarless system and a channel to isolate its lead. Colours identify functions. Check the rear-elevator layout and polarity on your unit.|选择飞控系统和通道可单独查看对应导线。颜色代表功能。请核实后置升降舵机布局和插头极性。",
    "Die Stecker zeigen hier zum Heck. Führe die Kabel seitlich an der FBL-Platte entlang und im Bogen zurück zu den Anschlüssen. Die Beschriftung zeigt Funktionen. Prüfe Steckplätze, Einbaurichtung und Polung am eigenen Gerät.|The connectors face the tail in this example. Run the leads beside the FBL tray and loop them back to the header. Labels show functions. Check socket positions, orientation and polarity on your unit.|图中插头朝机尾。导线沿飞控板侧面走线，弯回接口。标签表示功能。请按实物核对插座、安装方向和极性。",
    "Führe das blaue Kabel vom hinteren Nickservo an der linken Seite der FBL-Platte nach hinten. Lege den Bogen zum Stecker so, dass der Servohebel über den ganzen Stellweg frei bleibt.|Route the blue lead from the rear elevator servo along the left side of the FBL tray. Loop it back to the connector and keep the horn clear throughout its travel.|蓝线从后置升降舵机沿飞控板左侧向后走线，再弯回插头。确保舵臂全行程无干涉。",
    "Führe das gelbe Kabel vom linken Rollservo innen an der linken Seitenplatte entlang. Links und rechts gelten in Flugrichtung. Lege es neben das Nickservokabel und führe es im Bogen zurück zum FBL.|Run the yellow lead from the left aileron servo along the inside of the left frame plate, viewed in the direction of flight. Follow the elevator lead and loop back to the FBL unit.|按飞行方向，黄线从左侧横滚舵机沿左侧板内侧向后，与升降舵机线并排，弯回飞控。",
    "Führe das orange Kabel vom rechten Rollservo innen an der rechten Seitenplatte nach hinten. Bündle es seitlich mit dem Reglerkabel. Halte die Anlenkungen frei.|Run the orange lead from the right aileron servo along the inside of the right frame plate. Bundle it with the ESC signal lead at the side. Keep clear of the linkages.|橙线从右侧横滚舵机沿右侧板内侧向后，与电调信号线一起固定。避开连杆。",
    "Führe das graue Kabel seitlich neben dem Heckrohr nach oben und im Bogen zum FBL. Halte den Servohebel und das Heckgestänge über den gesamten Stellweg frei.|Route the grey lead up beside the boom and loop it back to the FBL. Check clearance at the servo horn and pushrod over the full travel.|将灰线沿尾管侧面向上引，弯回飞控。确认尾舵臂和推杆全行程无干涉。",
    "Führe das schwarze Signalkabel tief am Motor vorbei. Sichere es an der CFK-Lasche zwischen Motor und Servo. Führe es zwischen Rollservo und Lagerrohr hindurch und befestige die Schlaufe seitlich am Kabelbündel.|Route the black signal lead low past the motor. Tie it to the carbon tab between motor and servo. Run it between the aileron servo and bearing tube, then secure the loop to the side bundle.|黑色信号线从电机下方经过，固定在电机和舵机之间的碳板耳片上。穿过横滚舵机与轴承管之间，留弯并与侧面线束固定。",
  ];
  function scenes(model) {
    return {
      ...model,
      wiring: true,
      channel: index(),
      phases: ids().map((id) => [{ axis: "P", distance: 0, ids: [id || 243] }]),
    };
  }
  function mount(on) {
    for (const id of ["fblBar", "wirePorts"]) el(id).hidden = !on;
    if (!on) el("wirePorts").replaceChildren();
    document.body.classList.toggle("wiring", on);
    if (location.hash.startsWith("#60-maintenance")) el("tour").before(el("tailChoice"));
    else el("ticks").after(el("tailChoice"));
  }
  function links(k, compact) {
    return labels
      .map((_, i) => {
        const label = names(i),
          title = code(i) + " · " + label;
        return (
          '<a href="#' +
          address(i) +
          '" ' +
          (i === k ? 'class="current" aria-current="step" ' : "") +
          (compact
            ? 'data-wire="' +
              ids()[i] +
              '" title="' +
              title +
              '" aria-label="' +
              title +
              '" '
            : "") +
          '><b style="background:' +
          color(i) +
          ";color:" +
          ink(i - 2) +
          '">' +
          code(i) +
          "</b>" +
          (compact ? "" : label) +
          "</a>"
        );
      })
      .join("");
  }
  function present(k) {
    const name = names(k);
    const {start,stop} = batch(k);
    groupTabs(k, names);
    revealAssembly();
    $("h1").textContent = name;
    document.title = "TRON 3.8 · " + name;
    el("count").textContent = L(
      "Teil " +
        (k + 1) +
        " von 7|Part " +
        (k + 1) +
        " of 7|第 " +
        (k + 1) +
        " 步，共 7 步",
    );
    el("title").textContent = tr("Verkabelung im Beispiel");
    el("supply").textContent =
      (k < 2 ? "Flybarless" : code(k)) + " · " + profile()[0];
    el("text").textContent =
      (k >= 2 && k <= 5
        ? L(
            "Das Kabel tritt unten an der schmalen Gehäuseseite aus dem rechteckigen Schlitz aus. |The lead exits through the rectangular slot near the bottom of the narrow face. |导线从外壳窄面靠近底部的矩形槽引出。",
          )
        : "") +
      L(text[k]) +
      (profile()[2] ? " " + tr(profile()[2]) : "");
    el("phases").hidden =
      el("time").hidden =
      el("sequenceBar").hidden =
      el("individual").hidden =
      $(".autoplayControl").hidden =
        true;
    el("orbit").hidden = el("cut").hidden = el("detail").hidden = true;
    el("flow").innerHTML =
      '<div class="wireLinks">' + links(k, false) + "</div>";
    [...el("flow").querySelectorAll("a")].forEach((a,i) => a.hidden = i < start || i >= stop);
    el("wirePorts").innerHTML = links(k, true);
    el("jumpLinks").innerHTML =
      k >= 2 && k <= 5
        ? '<button data-exit onclick="Viewer.wireExit()">' +
          L("Kabelausgang|Cable exit|出线口") +
          '</button><button onclick="Viewer.reset()">' +
          L("Kabelweg|Cable route|走线") +
          "</button>"
        : k === 6
          ? [
              [-2, "CFK-Lasche|Carbon tab|碳板耳片"],
              [-1, "Schlaufe|Loop|线环"],
              [243, "XT60 + U/V/W"],
            ]
              .map(
                ([id, label]) =>
                  '<button data-wire="' +
                  id +
                  '" onclick="Viewer.wireView(' +
                  id +
                  ')">' +
                  L(label) +
                  "</button>",
              )
              .join("")
          : "";
    CablePoints.forEach(({channel,name},i)=>{
      if(channel!==k) return;
      const button=document.createElement("button");
      button.textContent=i===0 ? L("Scheuerstelle prüfen|Check for chafing|检查磨损|Verifica sfregamento|Vérifier le frottement") : L(name).split(" · ").at(-1);
      button.onclick=()=>Viewer.cablePoint(i);
      el("jumpLinks").append(button);
    });
    el("ticks").innerHTML = labels
      .map(
        (_, i) =>
          '<a href="#' +
          address(i) +
          '" aria-label="' +
          names(i) +
          '" class="' +
          (i <= k ? "lit" : "") +
          '"></a>',
      )
      .join("");
    el("next").textContent =
      k < 6 ? tr("Weiter") + " →" : L("Nächste Seite|Next page|下一页") + " →";
  }
  picker.onchange = () => {
    try {
      localStorage.setItem("Tron380-fbl", profile()[0]);
    } catch {}
    present(step);
    if (ready) Viewer.reset();
  };
  const shots = [
    [0, 1.44, -9, -41, 0, 310, 160],
    [-1.51, 1.35, 86, -35, 0, 94, 94],
    [0.46, -0.29, 76, -27, 12, 141, 92],
    [0.42, -0.32, 57, -28, 10, 176, 104],
    [2.69, -0.32, 57, -28, -10, 176, 104],
    [2.78, 0.33, 88, -65, -11, 139, 120],
    [3.1, 0.61, -6, -33, -8, 306, 127],
  ];
  function shot(k) {
    return k === 5 && tailId() === 174
      ? [0.32, 0.33, 88, -65, 11, 139, 120]
      : shots[k];
  }
  const overlay = document.createElement("canvas");
  overlay.className = "wireLabels";
  overlay.hidden = true;
  function draw(visible, centre, camera, background) {
    if (!background) overlay.hidden = !visible;
    if (!visible) return background;
    const canvas = background ? document.createElement("canvas") : overlay;
    const w = background ? background.width : overlay.parentElement.clientWidth,
      h = background ? background.height : overlay.parentElement.clientHeight;
    if (!w || !h) return background;
    const d = background ? 1 : Math.min(2, devicePixelRatio || 1);
    canvas.width = w * d;
    canvas.height = h * d;
    const ctx = canvas.getContext("2d");
    ctx.scale(d, d);
    if (background) ctx.drawImage(background, 0, 0);
    const small = w < 510;
    ctx.font = "bold " + (small ? 10 : 12) + "px system-ui";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    const tracks = ids()
      .slice(2)
      .map((id, i) => {
        const anchor = centre(id);
        // Place the leader on the outer case, clear of the FBL deck.
        if (id === 85) anchor.set(63, -91, -42);
        if (id === 174) anchor.set(62, -93, 37);
        const point = anchor.project(camera);
        return {
          i,
          x: ((1 + point.x) * w) / 2,
          y: ((1 - point.y) * h) / 2,
          color: color(i + 2),
          label: port(i) + " · " + names(i + 2),
        };
      });
    canvas.setAttribute("aria-label", tracks.map((a) => a.label).join(", "));
    for (const top of [true, false]) {
      const line = tracks
        .filter(
          (o) => (o.i === 3 ? tailId() === 85 : [2, 4].includes(o.i)) === top,
        )
        .sort((a, b) => a.x - b.x);
      line.forEach(({ x, y, color, label, i: channel }, i) => {
        if (x < 0 || x > w || y < 0 || y > h) return;
        const tx = ((i + 0.5) * w) / line.length,
          ty = top ? 18 : h - 18;
        if (small) label = port(channel);
        const width = Math.min(
          w / line.length - 5,
          ctx.measureText(label).width + 14,
        );
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(tx, ty);
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.strokeStyle = "white";
        ctx.stroke();
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(tx - width / 2, ty - 11, width, 22, 6);
        ctx.fill();
        ctx.fillStyle = ink(channel);
        ctx.fillText(label, tx, ty, width - 10);
      });
    }
    return canvas;
  }
  return {
    profile,
    navName,
    ids,
    port,
    index,
    address,
    mount,
    present,
    scenes,
    shot,
    overlay,
    draw,
    names,
    code,
  };
})();
