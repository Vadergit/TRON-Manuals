// Side elevation. Motion is deliberately exaggerated, not a tolerance gauge.
const SpindleDemo = (() => {
  const copy = {
    de: [
      "Rundlauf prüfen · Animation", "Rundlauf der Blattlagerwelle", "Zugang", "Blattspitze", "Spalt",
      "Trenne den Flugakku. Nimm auf der Werkzeugseite das Rotorblatt ab. Entferne dort den Sicherungsstift und ziehe die Endkappe wie auf Seite 9 heraus. Eine offene Seite genügt.",
      "Drehe die Blattlagerwelle langsam mit dem Inbusschlüssel, ohne die Wellenschraube zu lösen. Beobachte die gegenüberliegende Blattspitze. Bewegt sie sich auf und ab oder beschreibt sie einen Kreis, kann die Welle verbogen sein.",
      "Achte beim Drehen auf den Spalt zwischen Zentralstück und Blatthalter. Wird er abwechselnd enger und weiter, kann auch das auf eine verbogene Welle hinweisen. Montiere anschliessend alle ausgebauten Teile wieder gemäss Anleitung.",
      "Nur für Erfahrene. Die Bewegung ist überhöht dargestellt. Auch ohne sichtbare Bewegung kann die Welle verbogen sein. Im Zweifel vor dem nächsten Flug ersetzen.",
      "Pause", "Abspielen", "Wiederholen", "Schliessen"
    ],
    en: [
      "Check runout · Animation", "Main rotor spindle runout", "Access", "Blade tip", "Gap",
      "Disconnect the flight battery. Remove the blade on the tool side. Remove the retaining pin on that side and pull out the end cap as shown on page 9. Opening one side is enough.",
      "Slowly turn the spindle with a hex key without loosening the spindle bolt. Watch the opposite blade tip. If it moves up and down or traces a circle, the spindle may be bent.",
      "Watch the gap between the hub and blade grip as you turn the spindle. A gap that alternately narrows and widens can also indicate a bent spindle. Reinstall all removed parts according to the manual.",
      "For experienced users only. Motion is exaggerated. A spindle can be bent even without visible movement. If in doubt, replace it before flying again.",
      "Pause", "Play", "Replay", "Close"
    ],
    fr: [
      "Contrôler le faux-rond · Animation", "Faux-rond de l’axe de pieds de pales", "Accès", "Bout de pale", "Écart",
      "Débranche la batterie de vol. Retire la pale du côté de l’outil. Enlève la goupille de ce côté et extrais le bouchon comme indiqué à la page 9. Un seul côté suffit.",
      "Tourne lentement l’axe avec une clé six pans sans desserrer la vis de l’axe. Observe le bout de la pale opposée. S’il monte et descend ou décrit un cercle, l’axe peut être voilé.",
      "Observe l’écart entre le moyeu et le pied de pale en tournant l’axe. S’il diminue puis augmente, l’axe peut aussi être voilé. Remonte ensuite toutes les pièces déposées en suivant la notice.",
      "Réservé aux personnes expérimentées. Le mouvement est amplifié. Même sans mouvement visible, l’axe peut être voilé. En cas de doute, remplace-le avant le prochain vol.",
      "Pause", "Lecture", "Revoir", "Fermer"
    ],
    it: [
      "Controllo dell’asse · Animazione", "Controllo dell’asse portapale", "Accesso", "Punta pala", "Spazio",
      "Scollega la batteria di volo. Rimuovi la pala dal lato dell’utensile. Togli il perno di sicurezza da quel lato ed estrai il tappo come indicato a pagina 9. Basta aprire un lato.",
      "Ruota lentamente l’asse portapale con una chiave a brugola senza allentare la vite dell’asse. Osserva la punta della pala opposta. Se si alza e si abbassa o descrive un cerchio, l’asse potrebbe essere piegato.",
      "Mentre ruoti l’asse, osserva lo spazio tra il mozzo e il portapala. Se si restringe e si allarga, anche questo può indicare un asse piegato. Rimonta tutti i componenti seguendo il manuale.",
      "Solo per utenti esperti. Il movimento è amplificato. L’asse può essere piegato anche senza movimenti visibili. In caso di dubbio sostituiscilo prima del prossimo volo.",
      "Pausa", "Riproduci", "Ripeti", "Chiudi"
    ],
    zh: [
      "检查跳动 · 动画", "主旋翼横轴跳动检查", "准备", "桨尖", "间隙",
      "断开动力电池。拆下工具一侧的桨叶。按第 9 页所示拆下该侧的固定销并拉出端盖。打开一侧即可。",
      "用内六角扳手缓慢转动横轴，切勿松开横轴螺丝。观察另一侧桨尖。如果桨尖上下移动或画圈，横轴可能已弯曲。",
      "转动时观察旋翼头中心座与桨夹之间的间隙。间隙时大时小也可能表示横轴弯曲。检查后按说明书装回所有拆下的零件。",
      "仅限有经验的用户。动画放大了运动幅度。即使看不到跳动，横轴也可能已弯曲。如有疑问，请在下次飞行前更换横轴。",
      "暂停", "播放", "重播", "关闭"
    ]
  };
  const words = () => copy[ManualLanguages.code] || copy.en;
  const drawing = `
  <svg viewBox="0 0 800 300" aria-hidden="true">
    <defs>
      <linearGradient id="sdMetal" x2="0" y2="1">
        <stop stop-color="#61768f"/><stop offset=".22" stop-color="#f0f8ff"/>
        <stop offset=".55" stop-color="#a4b6cf"/><stop offset="1" stop-color="#425770"/>
      </linearGradient>
      <linearGradient id="sdGrip" x2="0" y2="1">
        <stop stop-color="#94adca"/><stop offset=".1" stop-color="#617895"/>
        <stop offset=".65" stop-color="#30435f"/><stop offset="1" stop-color="#16243b"/>
      </linearGradient>
      <g id="sdFork" stroke="#9bb1ce" stroke-width="1" fill="url(#sdGrip)">
        <path d="M4 -38H66L89 -28H150Q162 -28 162 -16H84V16H162Q162 28 150 28H89L66 38H4L0 34V-34Z"/>
        <path d="M8 -37V37M70 -35V35M87 -26H150M87 26H150" stroke="#bed3ea" opacity=".6"/>
        <rect x="13" y="-21" width="48" height="42" rx="8" fill="#122139" stroke="#546983"/>
        <path d="M18 -14H56V14H18Z" fill="url(#sdMetal)"/>
      </g>
    </defs>
    <g data-part="scene">
      <path d="M319 170H341V272H319Z" fill="url(#sdMetal)"/>
      <path d="M284 104H376V195H357L351 228H309L303 195H284Z" fill="url(#sdGrip)" stroke="#afc6e3"/>
      <circle cx="330" cy="209" r="9" fill="url(#sdMetal)"/><path d="M325 209l3 -4h5l3 4 -3 4h-5Z" fill="#243652"/>
      <use href="#sdFork" transform="translate(278 150) scale(-1 1)"/>
      <path d="M216 136H393V164H216Z" fill="url(#sdMetal)"/>
      <path d="M216 139H393V161H216Z" fill="#fa7625"/>
      <path data-part="stripe" stroke="#ffdf99" stroke-width="3"/>
      <path d="M210 131H226V169H210Z" fill="url(#sdMetal)"/>
      <g data-part="cap">
        <rect x="190" y="130" width="17" height="40" rx="3" fill="#ff8d39"/>
        <path d="M196 130V170" stroke="#492f25" stroke-width="4"/>
        <path data-part="pin" d="M176 101l13 -5 13 38 -9 3Z" fill="#ffc577" stroke="#e86618"/>
      </g>
      <g data-part="key" stroke="#76d4ff" stroke-width="11" fill="none" stroke-linejoin="round">
        <path data-part="handle"/>
        <path d="M43 150H214"/>
      </g>
      <g data-part="blade">
        <path d="M491 136H558L615 129H750L761 136V164L750 171H615L558 164H491Z" fill="url(#sdMetal)"/>
        <path d="M701 129H712V171H701ZM720 129H750L761 136V164L750 171H720Z" fill="#ff7729"/>
        <use href="#sdFork" x="382" y="150"/>
        <path d="M502 116H516V184H502Z" fill="url(#sdMetal)"/>
        <rect x="496" y="111" width="26" height="10" rx="3" fill="url(#sdMetal)"/>
        <rect x="498" y="179" width="22" height="10" rx="2" fill="url(#sdMetal)"/>
      </g>
      <g data-part="tip" stroke="#8ddcff" fill="none" stroke-width="3">
        <path d="M666 150H794" stroke-dasharray="7 6"/>
        <path d="M780 96V204M772 105L780 96 788 105M772 195L780 204 788 195"/>
        <circle data-part="dot" cx="761" r="6" fill="#ff7529" stroke="white"/>
      </g>
      <g data-part="gap" stroke-width="1.2" fill="none">
        <path d="M376 89V134M376 98H352M369 94L376 98 369 102" stroke="#91e4ff"/>
        <path data-part="edge" stroke="#ff944a"/>
      </g>
    </g>
  </svg>`;

  function open() {
    const w = words(), dialog = document.createElement("dialog");
    dialog.id = "spindleDemo";
    dialog.setAttribute("aria-labelledby", "sdTitle");
    dialog.innerHTML = `<div class="sdHead"><strong id="sdTitle">${w[1]}</strong><button aria-label="${w[12]}">×</button></div>
      ${drawing}
      <section><div class="sdKeys"><button></button>${w.slice(2,5).map(label => `<button>${label}</button>`).join("")}</div>
      <p aria-live="polite"></p><div class="sdNote">${w[8]}</div></section>`;
    document.body.append(dialog);
    const [close, play, ...tabs] = dialog.querySelectorAll("button");
    const parts = Object.fromEntries([...dialog.querySelectorAll("[data-part]")].map(el => [el.dataset.part, el]));
    const attr = (id, name, val) => parts[id].setAttribute(name, val);
    const move = (id, transform) => attr(id, "transform", transform);
    const shift = (id, x, y) => move(id, `translate(${x} ${y})`);
    const duration = 12;
    let time = 0, step = -1, frame, last, playing = false;
    function draw() {
      const index = Math.min(2, Math.floor(time / duration));
      if (step !== index) {
        step = index;
        tabs.forEach((tab,i) => tab.setAttribute("aria-current", i === step));
        dialog.querySelector("p").textContent = w[5 + step];
      }
      const ramp = (start, length) => {
        const t = Math.max(0, Math.min(1, (time-start)/length));
        return t*t*(3-2*t);
      };
      const zoom = ramp(24,1.5), scale = 1 + 2.4*zoom;
      move("scene", `translate(400 150) scale(${scale}) translate(${-400+21*zoom} ${-150+25*zoom})`);
      shift("pin",-24*ramp(1,1.5),-70*ramp(1,1.5));
      shift("cap",-132*ramp(3,2),85*ramp(5,1.4));
      attr("cap","opacity",1-ramp(6,1));
      shift("key",-226*(1-ramp(7,2)),0);
      const angle = Math.max(0,time-9)*Math.PI/3, wave = Math.sin(angle);
      attr("handle","d",`M43 150V${150+85*Math.cos(angle)}`);
      attr("stripe","d",`M217 ${150+9*wave}h174`);
      attr("stripe","opacity",Math.max(0,Math.cos(angle)));
      move("blade",`rotate(${6*wave} 379 150)`);
      attr("tip","opacity",ramp(12,.6)*(1-zoom));
      attr("dot","cy",150+382*Math.sin(6*wave*Math.PI/180));
      attr("gap","opacity",zoom);
      const edge = 382+3.6*wave;
      attr("edge","d",`M${edge} 89V116M${edge} 98h24M${edge+7} 94l-7 4 7 4`);
    }
    function tick(now) {
      time = Math.min(duration*3,time + Math.max(0,Math.min(100,now-last))/1000);
      last = now;
      draw();
      if (time === duration*3) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    }
    function setPlaying(on) {
      cancelAnimationFrame(frame);
      playing = on;
      const ended = time === duration*3;
      if (on) {
        if (ended) time = 0;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
      play.textContent = on ? "Ⅱ" : ended ? "↻" : "▶";
      play.setAttribute("aria-label", w[on ? 9 : ended ? 11 : 10]);
    }
    close.onclick = () => dialog.close();
    play.onclick = () => setPlaying(!playing);
    tabs.forEach((tab,i) => tab.onclick = () => {
      time = i*duration;
      draw();
      setPlaying(true);
    });
    dialog.onkeydown = e => {
      e.stopPropagation();
      if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) play.click();
      }
    };
    dialog.onclose = () => {
      cancelAnimationFrame(frame);
      dialog.remove();
    };
    draw();
    dialog.showModal();
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  return { label: () => words()[0], open };
})();
