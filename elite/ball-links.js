const BallLinks = (() => {
  const label = () => tr("Kugelpfannen · Schäden im Bild");
  const direction = () => tr("Halte den Hebel fest. Drücke die Pfanne entlang der Achse des Kugelbolzens kräftig vor und zurück, abwechselnd zum Hebel hin und von ihm weg.");
  const replaceNow = () => tr("Springt die Pfanne dabei leicht von der Kugel ab oder hat sie zu viel Spiel, ersetze sie sofort, auch wenn kein Schaden sichtbar ist.");
  const captions = ["Rund · Vergleich", "Oval verformt", "Risse am Rand", "Riss am Gewinde"];
  function studio(dialog) {
    const T = THREE, scene = new T.Scene();
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(500, 580, false);
    const camera = new T.OrthographicCamera(-5, 5, 5.8, -5.8, 0.1, 100);
    camera.position.z = 35;
    scene.add(new T.HemisphereLight(0xf1f7ff, 0x8298b8, 1.4));
    for (const [x,y,z,power] of [[-4,7,4,2.3],[4,-2,3,1],[2,3,-5,2.1]]) {
      const light = new T.DirectionalLight(0xffffff,power);
      light.position.set(x,y,z);
      scene.add(light);
    }
    // Local millimetres after orienting the original CAD stem down the Y axis.
    const original = Viewer.ballLinkGeometry(), oval = original.clone();
    const example = {value:0}, enhanced = {value:1};
    const material = new T.MeshStandardMaterial({color:0x445366, roughness:0.56, side:T.DoubleSide});
    // Place the illustrative fissures directly on the surface in part coordinates.
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms,{example,enhanced});
      shader.vertexShader = 'varying vec3 localPoint;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\n localPoint=position;');
      shader.fragmentShader = 'varying vec3 localPoint; uniform float example, enhanced;\n' +
        shader.fragmentShader.replace('#include <color_fragment>', `
          #include <color_fragment>
          vec2 p=localPoint.xy-vec2(0.,7.);
          float d=100.;
          if(example==2.) {
            if(p.y>2.1) d=abs(p.x-.12*sin(p.y*11.)-.07*sin(p.y*17.));
            if(p.x>2.1) d=min(d,abs(p.y-.21*(p.x-2.3)-.1*sin(p.x*14.)));
          }
          if(example==3. && localPoint.y < -4.7 && localPoint.z>0.)
            d=abs(p.x-.13*sin(p.y*4.)-.08*sin(p.y*9.)-.055*(localPoint.y+11.));
          float width=mix(.033,.108,enhanced);
          float mask=1.-smoothstep(width-.018,width+.018,d);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.003),mask);
          totalEmissiveRadiance+=mask*enhanced*vec3(1.,.16,.012);
        `);
    };
    const mesh = new T.Mesh(original,material);
    scene.add(mesh);
    const frames = dialog.querySelectorAll(".blGrid canvas");
    let yaw = -.24;
    function render() {
      enhanced.value = dialog.querySelector("input").checked ? 1 : 0;
      const src = original.attributes.position, dst = oval.attributes.position;
      for (let i=0; i<src.count; i++) {
        const x=src.getX(i), y=src.getY(i)-7;
        const weight = 1-T.MathUtils.smoothstep(Math.hypot(x,y),2.4,4);
        // Lengthen only the bore along the pushrod, retaining the outside contour.
        dst.setY(i,src.getY(i)+weight*y*(enhanced.value ? .28 : .055));
      }
      dst.needsUpdate = true;
      oval.computeVertexNormals();
      frames.forEach((canvas,i) => {
        example.value = i;
        mesh.geometry = i===1 ? oval : original;
        mesh.position.y = i===3 ? 5.25 : -5.65;
        mesh.rotation.set(i===3 ? -.54 : -.09, yaw, 0);
        renderer.render(scene,camera);
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(renderer.domElement,0,0);
      });
    }
    for (const canvas of frames) {
      let start;
      canvas.onpointerdown = e => {
        canvas.setPointerCapture(e.pointerId);
        start = yaw - e.clientX * .012;
      };
      canvas.onpointermove = e => {
        if (!canvas.hasPointerCapture(e.pointerId)) return;
        yaw = T.MathUtils.clamp(start + e.clientX * .012, -.9, .9);
        render();
      };
      canvas.ondblclick = () => { yaw = 0; render(); };
    }
    render();
    // The stud on arm 411 is threaded along assembly Z. Only the socket moves.
    const [arm, stud, socket] = Viewer.ballLinkJoint();
    const testScene = new T.Scene();
    for (const light of scene.children) if (light.isLight) testScene.add(light.clone());
    testScene.add(arm,stud,socket);
    const testCamera = new T.OrthographicCamera(-11,11,12.76,-12.76,.1,150);
    const ball = new T.Vector3(51.5,99,0);
    testCamera.position.copy(ball).add(new T.Vector3(42,3,20));
    testCamera.lookAt(ball);
    const arrows = [-1,1].map(sign => {
      const arrow = new T.ArrowHelper(new T.Vector3(0,0,sign),
        ball.clone().add(new T.Vector3(0,5.45,sign*.35)),5,0xf25b0c,1.5,1.35);
      arrow.line.visible = false;
      const shaft = new T.Mesh(new T.CylinderGeometry(.13,.13,3.6,10),arrow.cone.material);
      shaft.position.y = 1.8;
      arrow.add(shaft);
      testScene.add(arrow);
      return arrow;
    });
    const ctx = dialog.querySelector(".blTest canvas").getContext("2d");
    const play = dialog.querySelector(".blPlay");
    const rest = socket.position.z;
    let frame;
    function showTest(offset) {
      socket.position.z = rest + offset * .52;
      arrows.forEach((a,i) => {
        a.setColor(!offset || (i===0 ? offset<0 : offset>0) ? 0xe64a00 : 0xbecada);
        a.position.z = (i===0 ? -1 : 1)*.35 + offset*.95;
      });
      renderer.render(testScene,testCamera);
      ctx.clearRect(0,0,500,300);
      ctx.drawImage(renderer.domElement,0,140,500,300,0,0,500,300);
    }
    play.onclick = () => {
      cancelAnimationFrame(frame);
      const start = performance.now();
      function tick(now) {
        const u = Math.max(0,(now-start)/4400);
        if (u >= 1) return showTest(0);
        showTest(-Math.sin(u*4*Math.PI));
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    };
    showTest(0);
    return {render, dispose() {
      cancelAnimationFrame(frame);
      for (const part of [arm,stud,socket]) { part.geometry.dispose(); part.material.dispose(); }
      for (const arrow of arrows) {
        arrow.children.forEach(child => child.geometry.dispose());
        arrow.cone.material.dispose();
        arrow.line.material.dispose();
      }
      original.dispose(); oval.dispose(); material.dispose();
      renderer.dispose(); renderer.forceContextLoss();
    }};
  }
  function figure(index) {
    return `<figure>
      <canvas width="500" height="580" aria-hidden="true"></canvas>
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
        <div class="blGrid">${captions.map((_,i)=>figure(i)).join("")}</div>
        <label><input type="checkbox" checked> ${tr("Schäden überzeichnet anzeigen")}</label>
        <div class="blTest">
          <canvas width="500" height="300" aria-hidden="true"></canvas>
          <div><b>${tr("Spiel prüfen")}</b>
            <p>${direction()} ${tr("Schwenken allein ist normal.")}</p>
            <button type="button" class="blPlay">▶ ${tr("Prüfrichtung zeigen")}</button>
            <small>${tr("Bewegung überzeichnet")}</small>
          </div>
        </div>
        <p class="blWarn">${replaceNow()} ${tr("Ersetze auch rissige oder oval verformte Pfannen.")}</p>
      </div>`;
    document.body.append(dialog);
    dialog.querySelector("button").onclick = () => dialog.close();
    const model = studio(dialog);
    dialog.querySelector("input").onchange = model.render;
    dialog.onkeydown = e => e.stopPropagation();
    dialog.onclose = () => { model.dispose(); dialog.remove(); };
    dialog.showModal();
  }
  return {label, open, direction, replaceNow};
})();
