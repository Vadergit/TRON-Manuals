// X aft, Y up, -Z right. Map to the common camera coordinates once.
function flightRig(parent,photo=false) {
  const T=THREE,V=T.Vector3,M=T.Matrix4;
  const {pieces,blades,links,copies}=Viewer.rotorSource();
  const parts=new Map(),home=new Map(),base=new T.Group();
  const move=(x,y,z)=>new M().makeTranslation(x,y,z);
  const pivot=(x,y,z,r)=>move(x,y,z).multiply(r).multiply(move(-x,-y,-z));
  base.rotation.y=-Math.PI/2;
  parent.add(base);
  function add(id,src,pos,q,extra){
    const mat=src.material.clone();
    if(id===280 || id===146){mat.onBeforeCompile=src.material.onBeforeCompile;mat.customProgramCacheKey=src.material.customProgramCacheKey;}
    if(src.userData.base) mat.color.copy(src.userData.base);
    Object.assign(mat,{transparent:false,opacity:1,depthWrite:true,clippingPlanes:null});
    mat.emissive?.set(0);
    if(!photo && range("188 228-237 91-96").includes(id)) mat.color.set(0xff651a);
    if(!photo && id===280) Object.assign(mat,{transparent:true,opacity:.18,depthWrite:false});
    const o=new T.Mesh(src.geometry,mat);
    o.position.copy(pos);o.quaternion.copy(q);o.scale.copy(src.scale);o.updateMatrix();
    if(extra) o.matrix.premultiply(extra);
    if(id>=500 && id<=511) for(const wing of src.children) o.add(wing.clone());
    o.matrixAutoUpdate=false;
    base.add(o);
    if(!parts.has(id)) parts.set(id,[]);
    parts.get(id).push(o);
  }
  for(const id of configured(completeModel).ids){
    const src=pieces.get(id);
    if(!src) continue;
    add(id,src,src.userData.origin,src.userData.rest);
    for(const c of copies) if(c.src===src && c.xform) add(id,src,src.userData.origin,src.userData.rest,c.xform);
  }
  for(const {a,parts:items} of links) for(const [o,at] of items) {
    if(o.isMesh) add(a+1000,o,at,o.quaternion);
    else for (const m of o.children) if(m.isMesh)
      add(a+1000,m,m.position,m.quaternion,new M().compose(at,o.quaternion,o.scale));
  }
  const bladeIds=[];
  for(const o of blades.children){
    const id=(o.userData.main?500:510)+(o.userData.side>0?1:0);
    bladeIds.push(id);add(id,o,o.userData.home,o.quaternion);
  }
  const transform=(ids,m)=>{for(const i of ids)for(const o of parts.get(i)||[])o.matrix.premultiply(m)};
  const upper=blades.children.find(o=>!o.userData.main && o.userData.home.y>-55.5).userData.home;
  transform(range("96-107 123-131 134-141 145 510 511"),pivot(570,-55.5,-36,new M().makeRotationZ(Math.atan2(upper.x-570,upper.y+55.5))));
  for(const o of base.children)home.set(o,o.matrix.clone());
  function pose(axis,a) {
    for(const [o,m] of home){o.matrix.copy(m);o.matrixWorldNeedsUpdate=true}
    if(axis===3){
      transform(range("177-187 196-210 215 216 238 239 241 242 500 501"),new M().makeRotationY(Math.PI/2));
      const slide=2.1*a, turn=Math.asin(slide/8.6);
      transform(range("91-96 103 104 106 107"),move(0,0,slide));
      transform([102,105],move(0,0,slide*.5));
      transform(range("123 129-131 134-136 140 141 145 510"),pivot(570,-55.5,-36,new M().makeRotationY(-turn)));
      transform(range("124-128 137-139 511"),pivot(570,-55.5,-36,new M().makeRotationY(turn)));
      return;
    }
    const tilt=axis===0?new M().makeRotationX(-a*.14):new M().makeRotationZ(axis===1?a*.13:0);
    const swash=move(0,axis===2?a*3.6:0,0).multiply(pivot(0,22.5,0,tilt));
    transform(range("188 194 195 228-237"),swash);
    const lift=(x,z)=>new V(x,22.5,z).applyMatrix4(swash).y-22.5;
    for(const [x,z,ids] of [[-16.5,-28.5,[1232]],[-16.5,28.5,[1233]],[36,0,[259,260,261,264]],[0,-21.5,[227,1237]],[0,21.5,[1236]],[16.5,0,[225,226]],[-16.5,0,[191,192]]])
      transform(ids,move(0,lift(x,z),0));
    for(const [z,ids] of [[-21.5,[199,238,241,500]],[21.5,[180,239,242,501]]])
      transform(ids,pivot(0,60,0,new M().makeRotationX(-Math.asin(lift(0,z)/z))));
  }
  return {pose,parts,bladeIds};
}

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
    button.innerHTML=`<img src="${typeof offlineImages==="undefined"?"preview.png":offlineImages["preview.png"]}" alt="">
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
    const {parts,pose}=flightRig(body);
    const pivot=(x,y,z,r)=>new M().makeTranslation(x,y,z).multiply(r).multiply(new M().makeTranslation(-x,-y,-z));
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
        for(const [id,list] of parts) for(const o of list) o.visible=tail ? (id>=87&&id<=166&&id!==146 || id===510 || id===511) : id!==280 && (side || id<500 || id>501) && (id<87 || id>=173) && id!==510 && id!==511;
        body.matrix.identity();
        body.matrixWorldNeedsUpdate=true;
        const detail=tail?new V(22,-52,570):new V(0,23,0);
        view(x,y,width,height,detail,tail?[.12,.04,1]:side?[1,.14,0]:[0,.14,1],tail?115:145,tail?119:103);
      }
      function drawHeli(x,y,width,height) {
        for(const list of parts.values()) for(const o of list) o.visible=true;
        const rotation=tail?new M().makeRotationY(-hand*.4):side?new M().makeRotationX(-hand*.27):new M().makeRotationZ(-hand*.32);
        body.matrix.copy(pivot(0,0,tail?70:0,rotation));
        body.matrixWorldNeedsUpdate=true;
        view(x,y,width,height,new V(0,side||tail?-25:-37,tail?190:side?110:0),tail?[0,1,0]:side?[1,0,0]:[0,.08,1],tail?1000:side?1110:325,tail?980:side?445:315);
      }
      (wide?drawHeli:drawDetail)(0,0,w,h);
      (wide?drawDetail:drawHeli)(w-iw,0,iw,ih);
    }
    return {draw};
  }
  return {attach};
})();
