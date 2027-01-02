// Independent close-up of the TRON link. The assembly retains its original CAD geometry.
(() => {
  const button=document.getElementById("socketOpen"), dialog=document.getElementById("socketDialog");
  const t=(de,en,fr,it,zh)=>({de,en,fr,it,zh})[ManualLanguages.code] || en;
  const title=t("Kugelpfanne richtig aufdrücken","Fitting the ball link","Monter la chape","Montare l’uniball","安装球头扣");
  const labels=[
    t("Aussenseite","Outside","Extérieur","Esterno","外侧"),
    t("Innenseite","Inside","Intérieur","Interno","内侧"),
    t("Aufdrücken","Fit the link","Emboîter","Inserimento","压入")
  ];
  const notes=[
    t("Die Aussenseite ist glatt. Die Öffnung ist hier etwas kleiner.","The outside is smooth and has the slightly smaller opening.","La face extérieure est lisse. Son ouverture est légèrement plus petite.","La faccia esterna è liscia e ha il foro leggermente più piccolo.","外侧平滑，开口略小。"),
    t("Ein feiner Ring um die etwas grössere Öffnung kennzeichnet die Innenseite.","A fine ring around the slightly larger opening marks the inside.","Un fin anneau entoure l’ouverture légèrement plus grande de la face intérieure.","Un anello sottile circonda il foro leggermente più grande sul lato interno.","内侧开口稍大，边缘有一圈细环。"),
    t("Richte die Seite mit dem Ring zur Kugel aus und drücke die Pfanne gerade auf.","Face the ring towards the ball and press the link straight on.","Oriente l’anneau vers la boule et emboîte la chape bien dans l’axe.","Rivolgi l’anello verso la sfera e premi l’uniball in asse.","将带环的一侧朝向球头，对正后压入。")
  ];
  const replay=t("Wiederholen","Replay","Rejouer","Ripeti","重播");
  const $=s=>dialog.querySelector(s);
  button.textContent=t("Kugelpfanne · Ring zur Kugel","Ball link · Ring faces ball","Chape · Anneau vers la boule","Uniball · Anello verso la sfera","球头扣 · 带环面朝向球头")+"  ▶";
  let draw,frame,time=0,playing=false;
  function studio(){
    const T=THREE, renderer=new T.WebGLRenderer({canvas:$("canvas"),alpha:true,antialias:true});
    renderer.setSize(1100,720,false);
    const camera=new T.OrthographicCamera(-8.25,8.25,5.4,-5.4,.1,150);
    camera.position.z=60;
    const scene=new T.Scene(),group=new T.Group();
    const [arm,stud,link]=Viewer.ballLinkJoint();
    scene.add(group,new T.HemisphereLight(0xffffff,0xabc1db,1.65));
    for(const [x,y,z,power] of [[-4,6,4,2.2],[4,-1,3,1.3],[3,1,-4,2]]) {
      const l=new T.DirectionalLight(0xffffff,power);
      l.position.set(x,y,z);scene.add(l);
    }
    group.add(arm,stud,link);
    const center=new T.Vector3(51.5,99,0);
    for(const o of [arm,stud,link]){
      o.position.sub(center);
      o.material=new T.MeshStandardMaterial({color:o===link?0x354458:o===stud?0xb0c2d5:0x61748b,roughness:.48,side:T.DoubleSide});
    }
    const rest=link.position.clone(), armRest=arm.position.clone(), studRest=stud.position.clone();
    // Local +Y faces the stud. The photo reference shows a fine circular lip
    // absent from the symmetric STEP export. Emphasise it only in this view.
    const pos=link.geometry.attributes.position;
    const cx=.352778,cz=7;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i)-cx,z=pos.getZ(i)-cz;
      if(pos.getY(i)>2 && Math.abs(Math.hypot(x,z)-2.30)<.02)
        pos.setXYZ(i,cx+x*1.06,pos.getY(i),cz+z*1.06);
    }
    link.geometry.computeVertexNormals();
    const rim=new T.Mesh(new T.RingGeometry(2.43,2.63,120),new T.MeshStandardMaterial({side:T.DoubleSide}));
    rim.rotation.x=-Math.PI/2;
    rim.position.set(cx,2.035,cz);
    link.add(rim);
    const grey=new T.Color(0x8998ab),orange=new T.Color(0xff6518);
    return ms=>{
      const ease=(a,b)=>{const u=Math.min(1,Math.max(0,(ms-a)/(b-a)));return u*u*(3-2*u)};
      const turn=ease(1600,3200), side=ease(5700,7300), fit=ease(8000,10100);
      const gap=10*(1-fit);
      link.position.copy(rest);link.position.z+=gap;
      // Bring the stud into view only once the ring is visible in profile.
      const approach=24*(1-ease(6550,7800));
      arm.visible=stud.visible=side>.5;
      arm.position.copy(armRest);arm.position.z-=approach;
      stud.position.copy(studRest);stud.position.z-=approach;
      group.rotation.y=-Math.PI*turn+side*(Math.PI/2-.21);
      group.position.set(0,0,-gap*(1-side*.5)).applyQuaternion(group.quaternion);
      camera.zoom=1.13-.45*side;
      camera.updateProjectionMatrix();
      rim.material.color.copy(grey).lerp(orange,ease(3650,4150)-ease(8500,9350));
      renderer.render(scene,camera);
    };
  }
  function paint(ms){
    time=ms;
    const index=ms<2400?0:ms<5750?1:2;
    for(const [i,b] of [...dialog.querySelectorAll("nav button")].entries())
      b.setAttribute("aria-pressed",i===index);
    if($("p").textContent!==notes[index]) $("p").textContent=notes[index];
    $("input").value=ms;
    draw(ms);
  }
  function stop(){
    cancelAnimationFrame(frame);playing=false;
    $(".socketPlay").textContent=time>=10100?"↻ "+replay:"▶ "+t("Abspielen","Play","Lire","Riproduci","播放");
  }
  function play(){
    if(time>=10100)time=0;
    const start=performance.now()-time;
    playing=true;
    $(".socketPlay").textContent="Ⅱ "+t("Pause","Pause","Pause","Pausa","暂停");
    function tick(now){
      paint(Math.min(10100,now-start));
      if(time>=10100)stop();
      else frame=requestAnimationFrame(tick);
    }
    tick(performance.now());
  }
  function init(){
    dialog.innerHTML=`<div class="row"><h2 id="socketTitle">${title}</h2><form method="dialog"><button aria-label="${t("Schliessen","Close","Fermer","Chiudi","关闭")}">×</button></form></div>
      <nav>${labels.map(label=>`<button>${label}</button>`).join("")}</nav>
      <canvas aria-hidden="true"></canvas>
      <div class="row"><button class="socketPlay"></button><input type="range" min="0" max="10100" aria-label="${title}"></div>
      <p aria-live="polite"></p>
      <small>${t("Ring und Grössenunterschied sind zur Orientierung verstärkt dargestellt.","Ring and size difference exaggerated for clarity.","Anneau et différence de taille accentués pour plus de clarté.","Anello e differenza di diametro accentuati per chiarezza.","环和开口差异已放大示意。")}</small>`;
    draw=studio();
    dialog.addEventListener("close",stop);
    $(".socketPlay").onclick=()=>playing?stop():play();
    $("input").oninput=e=>{paint(+e.target.value);stop()};
    dialog.querySelectorAll("nav button").forEach((b,i)=>b.onclick=()=>{
      paint([0,4600,7350][i]);stop();
      if(i===2)play();
    });
  }
  button.onclick=()=>{
    if(!draw)init();
    showAssemblyDialog(dialog);
    paint(0);stop();
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches)play();
  };
})();
