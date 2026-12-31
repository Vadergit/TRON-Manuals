// Enlarged schematics for the main and tail grips. +X always points towards the blade.
(() => {
  const dialog = document.getElementById("cageDialog");
  const viewport = document.getElementById("cageView");
  const gap = document.getElementById("raceGap");
  let draw;
  function createView(T) {
    const renderer = new T.WebGLRenderer({ alpha:true, antialias:true });
    viewport.append(renderer.domElement);
    const scene = new T.Scene();
    const sets = [];
    const camera = new T.OrthographicCamera(-1,1,1,-1,.1,200);
    const steel = new T.MeshStandardMaterial({color:0xbac9da,metalness:.42,roughness:.34});
    const chrome = new T.MeshStandardMaterial({color:0xe6efff,metalness:.55,roughness:.19});
    const bronze = new T.MeshStandardMaterial({color:0xdb7624,metalness:.3,roughness:.35});
    scene.add(new T.HemisphereLight(0xffffff,0x8e9baa,1.55));
    for (const [x,y,z,intensity] of [[5,8,6,2.25],[-5,1,3,1.25],[0,3,-6,1.8]]) {
      const light = new T.DirectionalLight(0xffffff,intensity);
      light.position.set(x,y,z);
      scene.add(light);
    }
    for (const tail of [false, true]) {
      const parts = new T.Group();
      scene.add(parts);
      function lathe(profile,material) {
        const points = profile.map(([r,x])=>new T.Vector2(r,x));
        const mesh = new T.Mesh(new T.LatheGeometry(points,128),material);
        mesh.rotation.z = -Math.PI/2;
        parts.add(mesh);
        return mesh;
      }
      function race(r,R,side) {
        // Profile starts at the back face. Both grooves face the ball centres.
        const profile = [[r+.2,-2.2],[R-.2,-2.2],[R,-2],[R,-.15],[R-.15,0]];
        for(let i=0;i<=32;i++){
          const u=1-i/16;
          profile.push([7.75+1.18*u,-.46*(1-u*u)]);
        }
        profile.push([r+.14,0],[r,-.14],[r,-2],[r+.2,-2.2]);
        const mesh=lathe(profile,steel);
        if(side>0) mesh.rotation.z=Math.PI/2;
        return mesh;
      }
      const spec = thrustRaces[tail ? "tailGrip" : "grip"];
      const scale = 10.5 / spec.rimRadii[0];
      const hub = race(spec.bore * scale / 2,10.5,-1);
      const blade = race(spec.bladeBore * scale / 2,spec.rimRadii[1] * scale,1);
      // A recessed web and two turned edges show the open face of the cage.
      const web = new T.Shape();
      web.absarc(0,0,9.72,0,2*Math.PI,false);
      function hole(x,y,r) {
        const cut = new T.Path();
        cut.absarc(x,y,r,0,2*Math.PI,true);
        web.holes.push(cut);
      }
      hole(0,0,5.76);
      const ball = new T.SphereGeometry(1.5,40,28);
      for (let i=0;i<11;i++) {
        const angle = 2*Math.PI*i/11;
        const y=7.75*Math.cos(angle), z=7.75*Math.sin(angle);
        hole(-z,y,1.51);
        const sphere = new T.Mesh(ball,chrome);
        sphere.position.set(0,y,z);
        parts.add(sphere);
      }
      const cage = new T.Mesh(new T.ExtrudeGeometry(web,{
        depth:.32,curveSegments:36,bevelThickness:.04,bevelSize:.04,bevelSegments:3,
      }),bronze);
      cage.rotation.y=Math.PI/2;
      cage.position.x=-.57;
      parts.add(cage);
      for (const r of [5.62,9.57])
        lathe([[r,-.65],[r+.3,-.65],[r+.3,.84],[r+.25,.9],[r+.05,.9],[r,.84],[r,-.65]],bronze);
      sets.push({parts,hub,blade,tail});
    }
    return () => {
      const w=viewport.clientWidth, h=viewport.clientHeight;
      if (!dialog.open || !w || !h) return;
      const separation=Number(gap.value)/100;
      for (const set of sets) set.parts.visible = set.tail === (row[4] === "tailGrip");
      const {hub,blade} = sets.find(set => set.parts.visible);
      hub.position.x=-(1.3+16*separation);
      blade.position.x=-hub.position.x;
      camera.position.set(36+22*separation,9,100);
      camera.lookAt(0,0,0);
      const span=Math.max(12,27*h/w);
      Object.assign(camera,{top:span,bottom:-span,left:-span*w/h,right:span*w/h});
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(2,devicePixelRatio || 1));
      renderer.setSize(w,h,false);
      renderer.render(scene,camera);
    };
  }
  document.getElementById("cageOpen").onclick = () => {
    const running=!!raf, origin=row, end=stopAt;
    pause();
    const tail = row[4] === "tailGrip";
    const spec = thrustRaces[row[4]];
    const labels = dialog.querySelectorAll(".raceLabels div");
    const diameter = n => ManualLanguages.spec("Ø " + n.toFixed(1).replace(".", ",") + " mm");
    dialog.querySelector("h2").textContent = tr(tail ? "Heckdrucklager B · Kugelkäfig" : "Drucklager B · Kugelkäfig");
    dialog.querySelector("p strong").textContent = tr(tail ? "Die offene Seite des Kugelkäfigs zeigt zum Heckrotorblatt." : "Die offene Seite des Kugelkäfigs zeigt zum Rotorblatt.");
    labels[0].querySelector("b").textContent = diameter(spec.bore);
    labels[2].querySelector("span").textContent = tr(tail ? "Zum Heckrotorblatt" : "Zum Rotorblatt");
    labels[2].querySelector("b").textContent = diameter(spec.bladeBore);
    viewport.setAttribute("aria-label", tr(tail ? "Offene Käfigseite zur Scheibe mit 4,0 mm Innenbohrung" : "Offene Käfigseite zur Scheibe mit 10,0 mm Innenbohrung"));
    gap.value=100;
    dialog.showModal();
    dialog.scrollTop=0;
    dialog.onclose=()=>{
      if (running && origin===row && cad && !document.hidden && !Repair.active) {
        play();
        stopAt=end;
      }
    };
    if (!draw) {
      try {
        draw=createView(window.THREE);
        new ResizeObserver(draw).observe(viewport);
        gap.oninput=draw;
      } catch {
        viewport.hidden=gap.parentElement.hidden=true;
      }
    }
    draw?.();
  };
})();
