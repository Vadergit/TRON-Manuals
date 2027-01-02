// TRON 7.0 Elite. CAD axes from behind: +X right, +Y up, +Z toward the tail.
const ControlCheck = (() => {
  const dialog = document.getElementById("controlCheck");
  const $ = selector => dialog.querySelector(selector);
  const lang = ["de","en","fr","it","zh"].indexOf(ManualLanguages.code);
  const t = (...labels) => labels[lang] || labels[1];
  const title = t("Steuerung und FBL prüfen","Control and FBL check","Commandes et FBL","Comandi e FBL","操控与 FBL 检查");
  const axes = ["Roll",t("Nick","Elevator","Tangage","Beccheggio","俯仰"),t("Pitch","Collective","Pas collectif","Collettivo","总距"),t("Heck","Yaw","Lacet","Coda","偏航")];
  const directions = [
    t("Links","Left","Gauche","Sinistra","左"),t("Rechts","Right","Droite","Destra","右"),
    t("Nach hinten","Back","Arrière","Indietro","向后"),t("Nach vorne","Forward","Avant","Avanti","向前"),
    t("Pitch reduzieren","Less pitch","Réduire","Riduci","减小总距"),t("Pitch erhöhen","More pitch","Augmenter","Aumenta","增大总距"),
    t("Nase links","Nose left","Nez à gauche","Muso a sinistra","机头向左"),t("Nase rechts","Nose right","Nez à droite","Muso a destra","机头向右")
  ];
  const reactions = [
    t("Taumelscheibe kippt nach links.","Swashplate tilts left.","Le plateau incline à gauche.","Il piatto si inclina a sinistra.","十字盘向左倾斜。"),
    t("Taumelscheibe kippt nach rechts.","Swashplate tilts right.","Le plateau incline à droite.","Il piatto si inclina a destra.","十字盘向右倾斜。"),
    t("Taumelscheibe kippt nach hinten.","Swashplate tilts back.","Le plateau incline vers l’arrière.","Il piatto si inclina indietro.","十字盘向后倾斜。"),
    t("Taumelscheibe kippt nach vorne.","Swashplate tilts forward.","Le plateau incline vers l’avant.","Il piatto si inclina in avanti.","十字盘向前倾斜。"),
    t("Taumelscheibe sinkt parallel.","Swashplate lowers evenly.","Le plateau descend à plat.","Il piatto scende parallelo.","十字盘水平下降。"),
    t("Taumelscheibe steigt parallel.","Swashplate rises evenly.","Le plateau monte à plat.","Il piatto sale parallelo.","十字盘水平上升。"),
    t("Pitchhülse nach rechts zum Heckrotor. Die Vorderkante des oberen Blatts geht nach rechts.","Slider right toward the rotor. The upper blade’s leading edge moves right.","Coulisseau à droite vers le rotor. Le bord d’attaque de la pale haute va à droite.","Cursore a destra verso il rotore. Il bordo d’attacco superiore va a destra.","滑套向右靠近尾桨，上方桨叶前缘向右。"),
    t("Pitchhülse nach links zum Gehäuse. Die Vorderkante des oberen Blatts geht nach links.","Slider left toward the case. The upper blade’s leading edge moves left.","Coulisseau à gauche vers le boîtier. Le bord d’attaque de la pale haute va à gauche.","Cursore a sinistra verso la scatola. Il bordo d’attacco superiore va a sinistra.","滑套向左靠近尾箱，上方桨叶前缘向左。")
  ];
  let wide=false, axis=0, sign=1, fbl=false, mode=2, model, frame, timer;
  function renderUI() {
    const right = axis===0 ? mode<=2 : axis===3 ? mode>2 : axis===1 ? mode%2===0 : mode%2===1;
    const vertical = axis===1 || axis===2;
    $("#ccRadio").hidden=fbl;
    dialog.querySelectorAll(".ccGimbal").forEach((pad,index)=>{
      pad.classList.toggle("active",!fbl && index===Number(right));
      pad.classList.toggle("vertical",vertical);
    });
    const stick = right ? t("Rechter Knüppel","Right stick","Manche droit","Stick destro","右摇杆") : t("Linker Knüppel","Left stick","Manche gauche","Stick sinistro","左摇杆");
    const input = axis===2 ? (sign>0?t("Nach oben","Up","Haut","Su","向上"):t("Nach unten","Down","Bas","Giù","向下")) : vertical ? directions[sign>0?3:2] : directions[sign>0?1:0];
    $("#ccInput").textContent = fbl ? t("Heli von Hand bewegen · Knüppel neutral","Move by hand · sticks centred","À la main · manches au neutre","A mano · stick al centro","手动移动机身 · 摇杆回中") : stick+" · "+input;
    $("#ccResponse").textContent = reactions[2*axis+((fbl?-sign:sign)>0?1:0)];
    $("#ccSwap").title = wide ? t("Detail","Detail","Détail","Dettaglio","细节") : t("Ganzer Heli","Full model","Modèle entier","Modello intero","全机");
    $("#ccView").textContent = wide && axis===3 ? t("Von oben","From above","Vue de dessus","Dall’alto","俯视") : axis===1 ? t("Von rechts · Nase rechts","Right side · nose right","Côté droit · nez à droite","Lato destro · muso a destra","右侧 · 机头朝右") : t("Von hinten","From behind","Vue arrière","Da dietro","后视");
    $("#ccMode").hidden=fbl;
    dialog.querySelectorAll("[data-axis]").forEach((b,i)=>{
      b.hidden=fbl && i===2;
      b.setAttribute("aria-pressed",i===axis);
    });
    dialog.querySelectorAll("[data-sign]").forEach((b,i)=>{
      b.textContent=directions[axis*2+i];
      b.setAttribute("aria-pressed",+b.dataset.sign===sign);
    });
    dialog.querySelectorAll("[data-fbl]").forEach((b,i)=>b.setAttribute("aria-pressed",Boolean(i)===fbl));
    $("#ccHint").textContent = fbl ?
      t("Beobachte die erste Gegenreaktion während der Bewegung relativ zur Rotorwelle.","Watch the initial correction relative to the shaft during movement.","Observe la correction initiale par rapport à l’axe pendant le mouvement.","Osserva la prima correzione rispetto all’albero durante il movimento.","观察移动时相对主轴的初始补偿。") :
      t("Heli ruhig halten. Vergleiche die erste Reaktion auf den Knüppelausschlag.","Keep the model still. Compare the initial stick response.","Garde le modèle immobile. Compare la réaction initiale.","Tieni fermo il modello. Confronta la risposta iniziale.","保持机身静止，观察初始响应。");
    play();
  }
  function play() {
    cancelAnimationFrame(frame);
    if (!dialog.open) return;
    const pad=$(".ccGimbal.active");
    const skip = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start=performance.now();
    function step(now) {
      const u=skip ? 1 : Math.min(1,Math.max(0,(now-start-220)/1250));
      const amount=sign*u*u*(3-2*u);
      if (pad) pad.style.setProperty("--travel",amount*34+"%");
      model?.draw(axis,fbl?-amount:amount,fbl?amount:0);
      if(u<1) frame=requestAnimationFrame(step);
    }
    step(start);
  }
  function prepare() {
    if (!dialog.open) return;
    if (!ready && !err) {
      timer=setTimeout(prepare,100);
      return;
    }
    try {
      if (!ready) throw Error("CAD unavailable");
      model ??= build($("#ccCanvas"));
      $("#ccLoading").hidden=true;
      play();
    } catch(e) {
      console.error(e);
      $("#ccLoading").textContent=t("3D-Modell nicht verfügbar","3D model unavailable","3D indisponible","3D non disponibile","无法显示三维模型");
    }
  }
  function setup() {
    dialog.innerHTML=`<header><h2 id="controlTitle">${title}</h2><form method="dialog"><button aria-label="${t("Schliessen","Close","Fermer","Chiudi","关闭")}">×</button></form></header>
      <div class="ccTabs"><button data-fbl="0">${t("Steuerbefehl","Stick input","Commande","Comando","遥控输入")}</button><button data-fbl="1">${t("Heli bewegen · FBL","Move heli · FBL","Bouger l’hélico · FBL","Muovi il modello · FBL","移动机身 · FBL")}</button></div>
      <div class="ccGrid"><div class="ccStage"><canvas id="ccCanvas" aria-hidden="true"></canvas><span id="ccView"></span><button id="ccSwap">${t("Ansicht wechseln","Switch view","Changer de vue","Cambia vista","切换视图")}</button><b id="ccLoading">TRON 3D …</b></div>
      <div class="ccPanel"><div id="ccRadio"><select id="ccMode" aria-label="Mode">${[1,2,3,4].map(i=>`<option value="${i}" ${i===2?"selected":""}>Mode ${i}</option>`).join("")}</select>
      <div class="ccSticks" aria-hidden="true"><span class="ccGimbal"></span><span class="ccGimbal"></span></div></div>
      <div class="ccTabs">${axes.map((a,i)=>`<button data-axis="${i}">${a}</button>`).join("")}</div>
      <div class="ccDirs"><button data-sign="-1"></button><button data-sign="1"></button></div>
      <div aria-live="polite"><strong id="ccInput"></strong><p id="ccResponse"></p></div>
      <p id="ccHint"></p><button id="ccReplay">↻ ${t("Wiederholen","Replay","Rejouer","Ripeti","重播")}</button></div></div>
      <footer>${t(
        "Warte, bis das FBL-System vollständig initialisiert ist. Neigst du den Heli, muss die Taumelscheibe gegensteuern. Drehst du die Nase, muss sich die Heckpitchhülse wie gezeigt bewegen. Bei fehlender, falscher oder unklarer Reaktion nicht starten. Die 3D-Ansicht zeigt Richtungen, keine Einstellwerte.",
        "Wait for the FBL system to finish initialising. Tilt the heli and check that the swashplate compensates as shown. Turn the nose and check the tail pitch slider’s response. Do not fly if the response is missing, incorrect or unclear. The 3D view shows directions only, not setup values.",
        "Attends la fin de l’initialisation du FBL. Quand tu inclines l’hélico, le plateau doit compenser comme indiqué. Quand tu tournes le nez, vérifie la compensation du coulisseau d’anticouple. Ne décolle pas si la réaction est absente, incorrecte ou ambiguë. La vue 3D montre le sens des mouvements, sans valeurs de réglage.",
        "Attendi che il sistema FBL completi l’inizializzazione. Quando inclini il modello, il piatto deve compensare come mostrato. Quando ruoti il muso, verifica la compensazione del cursore di coda. Non volare se la risposta è assente, errata o incerta. La vista 3D indica le direzioni, senza valori di regolazione.",
        "等待 FBL 系统完成初始化。倾斜机身时，十字盘应如图所示进行补偿。转动机头时，检查尾桨变距滑套的补偿方向。若无反应、反应错误或方向不明确，请勿起飞。三维视图仅示意方向，不代表设定值。"
      )}</footer>`;
    $("#ccMode").onchange=e=>{mode=+e.target.value; renderUI()};
    dialog.onclick=e=>{
      const d=e.target.dataset;
      if(d.fbl!==undefined) {fbl=Boolean(+d.fbl); if(fbl && axis===2) axis=0}
      else if(d.axis!==undefined) axis=+d.axis;
      else if(d.sign!==undefined) sign=+d.sign;
      else if(e.target.id==="ccSwap") wide=!wide;
      else if(e.target.id!=="ccReplay") return;
      renderUI();
    };
    new ResizeObserver(()=>{if(dialog.open) play()}).observe($(".ccStage"));
    dialog.onclose=()=>{clearTimeout(timer); cancelAnimationFrame(frame)};
  }
  function attach(section) {
    const button=document.createElement("button");
    button.className="ccOpen";
    button.innerHTML=`<img src="radio/angleSB/VBarSB3D.png" alt="">
      <span><strong>${title}</strong><span>${t("Vergleiche Knüppelbewegung und FBL-Gegenreaktion direkt am 3D-Modell.","Compare stick inputs and FBL corrections on the 3D model.","Compare les commandes et les corrections FBL sur le modèle 3D.","Confronta i comandi e le correzioni FBL sul modello 3D.","在三维模型上对比摇杆输入和 FBL 补偿。")}</span></span>
      <b>${t("3D-Check öffnen","Open 3D check","Ouvrir le test 3D","Apri test 3D","打开三维检查")} →</b>`;
    button.setAttribute("aria-haspopup","dialog");
    button.setAttribute("aria-controls","controlCheck");
    section.prepend(button);
    button.onclick=()=>{
      if(!dialog.children.length) setup();
      dialog.showModal();
      renderUI();
      requestModel();
      prepare();
    };
  }
  function build(canvas) {
    const T=THREE, V=T.Vector3, M=T.Matrix4;
    const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
    const scene=new T.Scene(), body=new T.Group(), camera=new T.OrthographicCamera();
    scene.add(body,new T.HemisphereLight(0xffffff,0xc3d1e4,2));
    for (const [x,y,z] of [[2,4,3],[-3,1,-2]]) {
      const light=new T.DirectionalLight(0xffffff,1.8);
      light.position.set(x,y,z);
      scene.add(light);
    }
    const parts=Viewer.controlParts(body);
    const focus=new T.MeshStandardMaterial({color:0xff641d,roughness:.51,side:T.DoubleSide});
    const metal=new T.MeshStandardMaterial({color:0x889bb2,roughness:.5,side:T.DoubleSide});
    const pivot=(x,y,z,rotation)=>new M().makeTranslation(x,y,z).multiply(rotation).multiply(new M().makeTranslation(-x,-y,-z));
    const move=(x,y,z)=>new M().makeTranslation(x,y,z);
    const ids=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
    function transform(list,m) {
      for (const id of list) parts.get(id).matrix.premultiply(m);
    }
    for(const mesh of parts.values()) mesh.updateMatrix();
    // Index the tail shaft and integral hub (524) together with the spindle and grips. Its upper blade travels aft (CCW from the hub).
    transform([...ids(524,545),...ids(551,557),...ids(662,664),...ids(667,669)],pivot(70.75,-73.75,958.5,new M().makeRotationX(Math.PI/2)));
    const home=new Map();
    for (const [id,o] of parts) {
      o.matrixAutoUpdate=false;
      home.set(id,o.matrix.clone());
      if(id===493) o.material=new T.MeshStandardMaterial({color:0x47566c,opacity:.19,transparent:true,depthWrite:false});
      else if((id>=450&&id<=469)||(id>=546&&id<=551)) o.material=focus;
      else if(!o.material.map && o.material.metalness>.55) o.material=metal;
    }
    function pose(axis,a) {
      for(const [id,o] of parts) o.matrix.copy(home.get(id));
      if(axis===3) {
        // Park the main rotor across the boom so the nose is visible from above.
        transform([...ids(366,448),...ids(460,464),466,468,...ids(470,477),...ids(670,679)],
          pivot(20,0,0,new M().makeRotationY(Math.PI/2)));
        // Leading grip arms, radius 12 mm. Slider towards case for nose right.
        const travel=-4*a, angle=Math.asin(travel/12);
        transform([...ids(546,557)],move(travel,0,0));
        transform([...ids(530,535),543,545,662,663,664],pivot(70.75,-73.75,958.5,new M().makeRotationY(-angle)));
        transform([...ids(536,541),542,544,667,668,669],pivot(70.75,-73.75,958.5,new M().makeRotationY(angle)));
        transform([514,515,516,517,518,519],pivot(48.3,-73.75,937.5,new M().makeRotationY(Math.asin(travel/21))));
        transform([590,592],move(0,0,travel*1.68));
        return;
      }
      const tilt=axis===0?new M().makeRotationZ(-a*.15):new M().makeRotationX(axis===1?-a*.15:0);
      const swash=move(0,axis===2?a*5:0,0).multiply(pivot(20,37.1,0,tilt));
      transform(ids(450,469),swash);
      const lift=(x,z)=>new V(x,37.1,z).applyMatrix4(swash).y-37.1;
      for(const [x,z,links] of [[55.5,-20.5,[478,482,486]],[-15.5,-20.5,[480,481,484]],[20,41,[479,483,485]],[48.8,0,[472,473,474]],[-8.8,0,[475,476,477]]]) {
        transform(links,move(0,lift(x,z),0));
      }
      const grip=x=>pivot(20,99,0,new M().makeRotationZ(Math.asin(lift(x,0)/(x-20))));
      transform([...ids(379,388),400,403,404,405,408,410,...ids(411,414),...ids(675,679)],grip(48.8));
      transform([...ids(389,399),401,402,406,407,409,...ids(415,418),...ids(670,674)],grip(-8.8));
      for (const driver of drivers) driver(swash);
    }
    // Both joints turn around X. Screw A stays on the hub, screw D travels
    // with the lever. Solve the triangle in YZ to keep the lower link rigid.
    const drivers = [[419,430,433,468],[436,447,448,466]].map(([arm,screwD,screwA,ball])=>{
      const point=id=>new V().setFromMatrixPosition(home.get(id));
      const base=point(screwA), joint=point(screwD), socket=point(ball);
      const side=Math.sign(socket.z);
      const span=(p,q)=>Math.hypot(q.y-p.y,q.z-p.z);
      const direction=(p,q)=>Math.atan2(q.z-p.z,q.y-p.y);
      const radius=span(base,joint), length=span(joint,socket);
      const leverAngle=end=>{
        const d=span(base,end);
        const cos=(radius*radius+d*d-length*length)/(2*radius*d);
        return direction(base,end)-side*Math.acos(T.MathUtils.clamp(cos,-1,1));
      };
      const rest=leverAngle(socket);
      const turn=(p,a)=>pivot(p.x,p.y,p.z,new M().makeRotationX(a));
      return swash=>{
        const end=socket.clone().applyMatrix4(swash);
        const lever=turn(base,leverAngle(end)-rest);
        transform([...ids(arm,arm+4),screwD],lever);
        const next=joint.clone().applyMatrix4(lever);
        const angle=direction(next,end)-direction(joint,socket);
        const link=move(0,next.y-joint.y,next.z-joint.z).multiply(turn(joint,angle));
        transform(ids(arm+5,arm+7),link);
      };
    });
    function view(x,y,w,h,center,dir,width,height) {
      const span=Math.max(width,h?height*w/h:0);
      camera.left=-span/2;camera.right=span/2;
      camera.top=span*h/w/2;camera.bottom=-camera.top;
      camera.far=6000;
      camera.up.set(0,1,0);
      if(dir[1]===1 && !dir[2]) camera.up.set(wide?0:-1,0,wide?-1:0);
      camera.position.copy(center).addScaledVector(new V(...dir).normalize(),3000);
      camera.lookAt(center);
      camera.updateProjectionMatrix();
      renderer.setViewport(x,y,w,h);
      renderer.setScissor(x,y,w,h);
      renderer.render(scene,camera);
    }
    function draw(axis,a,hand) {
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h) return;
      const ratio=Math.min(devicePixelRatio,1.5);
      if(renderer.getPixelRatio()!==ratio) renderer.setPixelRatio(ratio);
      if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)) renderer.setSize(w,h,false);
      pose(axis,a);
      body.matrixAutoUpdate=false;
      body.matrix.identity();
      body.matrixWorldNeedsUpdate=true;
      renderer.setScissorTest(true);
      const tail=axis===3, side=axis===1;
      const iw=Math.floor(w*.34),ih=Math.floor(h*.27);
      function drawDetail(x,y,width,height) {
        for(const [id,o] of parts) o.visible=tail ? id>=508&&id<=587 || id>=660&&id<670 : id<500;
        body.matrix.identity();
        body.matrixWorldNeedsUpdate=true;
        const detail=tail?new V(53,-51,959):new V(20,39,0);
        view(x,y,width,height,detail,tail?[.12,.04,1]:side?[1,.14,0]:[0,.14,1],tail?115:145,tail?119:103);
      }
      function drawHeli(x,y,width,height) {
        for(const o of parts.values()) o.visible=true;
        const rotation=tail?new M().makeRotationY(-hand*.4):side?new M().makeRotationX(-hand*.27):new M().makeRotationZ(-hand*.32);
        body.matrix.copy(pivot(20,0,tail?120:0,rotation));
        body.matrixWorldNeedsUpdate=true;
        view(x,y,width,height,new V(20,side||tail?-50:-85,tail?360:side?140:0),tail?[0,1,0]:side?[1,0,0]:[0,.08,1],tail?1720:side?2000:550,tail?1610:side?780:540);
      }
      (wide?drawHeli:drawDetail)(0,0,w,h);
      (wide?drawDetail:drawHeli)(w-iw,0,iw,ih);
    }
    return {draw};
  }
  return {attach};
})();
