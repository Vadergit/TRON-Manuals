// Motion is deliberately exaggerated, not a tolerance gauge.
const SpindleDemo = (() => {
  const copy = {
    de: [
      "Rundlauf prüfen · Animation", "Rundlauf der Blattlagerwelle", "Zugang", "Blattspitze", "Spalt",
      "Entferne den Sicherungsstift und ziehe die Endkappe mit dem Werkzeug TR731-521 heraus. Setze den Inbusschlüssel an der Wellenschraube an.",
      "Drehe die Blattlagerwelle langsam mit dem Inbusschlüssel, ohne die Wellenschraube zu lösen. Beobachte die gegenüberliegende Blattspitze. Bewegt sie sich auf und ab oder beschreibt sie einen Kreis, kann die Welle verbogen sein.",
      "Achte beim Drehen auf den Spalt zwischen Zentralstück und Blatthalter. Wird er abwechselnd enger und weiter, kann auch das auf eine verbogene Welle hinweisen. Montiere anschliessend alle ausgebauten Teile wieder gemäss Anleitung.",
      "Nur für Erfahrene. Die Bewegung ist überhöht dargestellt. Auch ohne sichtbare Bewegung kann die Welle verbogen sein. Im Zweifel vor dem nächsten Flug ersetzen.",
      "Pause", "Abspielen", "Wiederholen", "Schliessen"
    ],
    en: [
      "Check runout · Animation", "Main rotor spindle runout", "Access", "Blade tip", "Gap",
      "Remove the retaining pin and pull out the end cap with tool TR731-521. Insert the hex key into the spindle bolt.",
      "Slowly turn the spindle with a hex key without loosening the spindle bolt. Watch the opposite blade tip. If it moves up and down or traces a circle, the spindle may be bent.",
      "Watch the gap between the hub and blade grip as you turn the spindle. A gap that alternately narrows and widens can also indicate a bent spindle. Reinstall all removed parts according to the manual.",
      "For experienced users only. Motion is exaggerated. A spindle can be bent even without visible movement. If in doubt, replace it before flying again.",
      "Pause", "Play", "Replay", "Close"
    ],
    fr: [
      "Contrôler le faux-rond · Animation", "Faux-rond de l’axe de pieds de pales", "Accès", "Bout de pale", "Écart",
      "Retire la goupille et extrais le bouchon avec l’outil TR731-521. Engage la clé six pans dans la vis de l’axe.",
      "Tourne lentement l’axe avec une clé six pans sans desserrer la vis de l’axe. Observe le bout de la pale opposée. S’il monte et descend ou décrit un cercle, l’axe peut être voilé.",
      "Observe l’écart entre le moyeu et le pied de pale en tournant l’axe. S’il diminue puis augmente, l’axe peut aussi être voilé. Remonte ensuite toutes les pièces déposées en suivant la notice.",
      "Réservé aux personnes expérimentées. Le mouvement est amplifié. Même sans mouvement visible, l’axe peut être voilé. En cas de doute, remplace-le avant le prochain vol.",
      "Pause", "Lecture", "Revoir", "Fermer"
    ],
    it: [
      "Controllo dell’asse · Animazione", "Controllo dell’asse portapale", "Accesso", "Punta pala", "Spazio",
      "Rimuovi il perno di sicurezza ed estrai il tappo con l’utensile TR731-521. Inserisci la chiave a brugola nella vite dell’asse.",
      "Ruota lentamente l’asse portapale con una chiave a brugola senza allentare la vite dell’asse. Osserva la punta della pala opposta. Se si alza e si abbassa o descrive un cerchio, l’asse potrebbe essere piegato.",
      "Mentre ruoti l’asse, osserva lo spazio tra il mozzo e il portapala. Se si restringe e si allarga, anche questo può indicare un asse piegato. Rimonta tutti i componenti seguendo il manuale.",
      "Solo per utenti esperti. Il movimento è amplificato. L’asse può essere piegato anche senza movimenti visibili. In caso di dubbio sostituiscilo prima del prossimo volo.",
      "Pausa", "Riproduci", "Ripeti", "Chiudi"
    ],
    zh: [
      "检查跳动 · 动画", "主旋翼横轴跳动检查", "准备", "桨尖", "间隙",
      "拆下固定销，用 TR731-521 工具拉出端盖。将内六角扳手插入横轴螺丝。",
      "用内六角扳手缓慢转动横轴，切勿松开横轴螺丝。观察另一侧桨尖。如果桨尖上下移动或画圈，横轴可能已弯曲。",
      "转动时观察旋翼头中心座与桨夹之间的间隙。间隙时大时小也可能表示横轴弯曲。检查后按说明书装回所有拆下的零件。",
      "仅限有经验的用户。动画放大了运动幅度。即使看不到跳动，横轴也可能已弯曲。如有疑问，请在下次飞行前更换横轴。",
      "暂停", "播放", "重播", "关闭"
    ]
  };
  const words = () => copy[ManualLanguages.code] || copy.en;
  function studio(canvas) {
    const T = THREE, V = T.Vector3, scene = new T.Scene();
    const renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true});
    renderer.setSize(1440,720,false);
    const camera = new T.OrthographicCamera(-1,1,1,-1,1,2600);
    scene.add(new T.HemisphereLight(0xf1f7ff,0x8298b8,1.25));
    for (const [x,y,z,color,intensity] of [
      [3,6,4,0xfff6eb,2.1],[-4,3,-5,0xcbe4ff,2.6],[2,-4,1,0x93bdff,.85]
    ]) {
      const light = new T.DirectionalLight(color,intensity);
      light.position.set(x,y,z);
      scene.add(light);
    }
    const {parts,axis} = Viewer.spindleParts();
    const shaft = new T.Group(), grip = new T.Group(), driver = new T.Group();
    scene.add(shaft, grip, driver);
    shaft.position.set(20,99,0);
    grip.position.set(20,99,-28);
    driver.position.set(20,99,67);
    for (const [id, mesh] of parts) {
      const moving = (id>=379 && id<=388) || [378,403,404,405,408,410].includes(id)
        || (id>=411 && id<=414) || id>=675;
      const parent = moving ? grip : [368,399,400].includes(id) ? shaft : scene;
      mesh.position.sub(parent.position);
      parent.add(mesh);
    }
    const pin = parts.get(406), home = pin.position.clone(), pose = pin.quaternion.clone();
    const caps = [401,402].map(id => parts.get(id)), seated = caps.map(o=>o.position.z);
    const tool = makeCapTool(T);
    scene.add(tool);
    const orange = new T.MeshStandardMaterial({color:0xff731f,metalness:.27,roughness:.32});
    pin.material = caps[0].material = orange;
    // A hexagonal section swept around a radiused bend keeps the key in the socket.
    const path = new T.CurvePath();
    path.add(new T.LineCurve3(new V(0,0,-4),new V(0,0,70)));
    path.add(new T.QuadraticBezierCurve3(new V(0,0,70),new V(0,0,77),new V(0,7,77)));
    path.add(new T.LineCurve3(new V(0,7,77),new V(0,41,77)));
    const key = new T.Mesh(new T.TubeGeometry(path,96,2.8,6,false).toNonIndexed(),
      new T.MeshStandardMaterial({color:0x91cef5,metalness:.55,roughness:.3,flatShading:true}));
    driver.add(key);
    // Keep the reference stationary while the blade traces a cone about the spindle.
    const guide = new T.Mesh(new T.CylinderGeometry(.7,.7,150,12),
      new T.MeshBasicMaterial({color:0xff9c50}));
    guide.position.set(20,99,-765);
    guide.rotation.z = Math.PI/2;
    scene.add(guide);
    function view(x,y,z,az,el,width) {
      Object.assign(camera,{left:-width/2,right:width/2,top:width/4,bottom:-width/4});
      camera.position.set(x+1200*Math.sin(az)*Math.cos(el),y+1200*Math.sin(el),z+1200*Math.cos(az)*Math.cos(el));
      camera.lookAt(x,y,z);
      camera.updateProjectionMatrix();
    }
    function render(t,ramp) {
      const travel = 5*ramp(.45,1.65)+28*ramp(2.1,.9);
      pin.position.copy(home).addScaledVector(axis,travel);
      pin.quaternion.copy(pose);
      pin.rotateOnWorldAxis(axis,-Math.min(travel,5)*Math.PI*2);
      pin.visible = t<3;
      const pull = 100*ramp(5.1,2.1);
      tool.visible = t>2.7 && t<7.3;
      tool.place(1,68.1+pull,90*(1-ramp(2.7,1.25))+4*(1-ramp(3.95,1)));
      caps.forEach((o,i)=>{o.position.z = seated[i]+pull; o.visible = t<7.3;});
      driver.visible = t>=7.3;
      driver.position.z = 67+110*(1-ramp(7.3,1.9));
      const angle = Math.max(0,t-9.2)*Math.PI/2.7;
      shaft.rotation.z = driver.rotation.z = angle;
      const tilt = .066*ramp(9.2,1.1);
      grip.quaternion.setFromAxisAngle(new V(Math.cos(angle),Math.sin(angle),0),tilt);
      guide.visible = t>=16 && t<24;
      if(t<12) {
        const pan = ramp(2,2.4), back = ramp(7,3);
        view(20,104-5*pan,64+18*pan-39*back,1.27-.56*pan+.47*back,.47-.29*pan,116+38*pan+134*back);
      } else if(t<16) {
        const slide = ramp(12,4);
        view(20,99,-320-22*slide,1.78+.46*slide,.22-.13*slide,1020-225*slide);
      } else if(t<24) {
        view(20,99,-704,2.23+.36*ramp(16,8),.18,322);
      } else {
        const zoom = ramp(24,2.4);
        view(20,99+6*zoom,-28,-1.84+.24*zoom,.28-.16*zoom,156-90*zoom);
      }
      renderer.render(scene,camera);
    }
    function dispose() {
      for (const root of [tool,key,guide]) root.traverse(o=>{
        o.geometry?.dispose();
        o.material?.dispose();
      });
      orange.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    }
    return {render,dispose};
  }

  function open() {
    const w = words(), dialog = document.createElement("dialog");
    dialog.id = "spindleDemo";
    dialog.setAttribute("aria-labelledby", "sdTitle");
    dialog.innerHTML = `<div class="sdHead"><strong id="sdTitle">${w[1]}</strong><button aria-label="${w[12]}">×</button></div>
      <canvas width="1440" height="720" aria-hidden="true"></canvas>
      <section><div class="sdKeys"><button></button>${w.slice(2,5).map(label => `<button>${label}</button>`).join("")}</div>
      <p aria-live="polite"></p><div class="sdNote">${w[8]}</div></section>`;
    document.body.append(dialog);
    const [close, play, ...tabs] = dialog.querySelectorAll("button");
    const model = studio(dialog.querySelector("canvas"));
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
      model.render(time,ramp);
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
      model.dispose();
      dialog.remove();
    };
    draw();
    dialog.showModal();
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  return { label: () => words()[0], open };
})();
