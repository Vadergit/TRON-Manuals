(() => {
  const T=THREE, V=T.Vector3, open=el('innoOpen'), box=document.createElement('dialog');
  const icons={
    play:'<path d="M6 3v18l15-9Z" fill="currentColor" stroke="none"/>',
    pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>',
    next:'<path d="M3 12h17M14 5l7 7-7 7"/>',
    replay:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  };
  const icon=k=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
  const stories=[
    {title:'Crash Guard',steps:[
      ['Schutzplatte','Chromstahlplatte','Ein Schutzschild aus Chromstahl','TRON verstärkt den Blatthalter genau dort, wo das Rotorblatt bei einem Crash aufschlagen kann. Die silberne Platte ist der Crash Guard.'],
      ['Aufprall','Kontaktstelle','Wenn das Blatt zurückklappt','Bei einem Crash kann das Blatt um den Blattbolzen nach hinten schwenken. Dabei trifft die Blattwurzel auf den Crash Guard.'],
      ['Lagersitz','Lagersitz','Warum der Lagersitz wichtig ist','Ein direkter Schlag auf das Aluminium kann den Lagersitz verformen. Dann lässt sich das Lager nur schwer ausbauen. Die steife Chromstahlplatte verteilt die Aufprallkraft auf eine grössere Fläche. Dank ihrer hohen Festigkeit schützt sie das darunterliegende Aluminium vor bleibender Verformung.']
    ]},
    {title:'Endkappen',steps:[
      ['Abdichtung','Endkappe mit O-Ring','Fett bleibt im Blatthalter','Wenn sich der Rotor dreht, drängt das Fett nach aussen. Die TRON Endkappe verschliesst den Lagerraum. Der O-Ring hält das Fett zurück und schützt vor Schmutz.'],
      ['Fettweg','Fettöffnung','Nachfetten ohne Zerlegen','Zum Nachfetten werden beide Verschlussschrauben entfernt. Frisches Fett gelangt von oben zum Drucklager. Überschüssiges Fett tritt unten aus. Danach werden beide Öffnungen wieder verschlossen.'],
      ['Im Flug','Drucklager','Über 200 Flüge mit Fett im Lager','Bei TRON war auch nach über 200 Flügen noch Fett im Lagerraum. Das kann den Verschleiss und den Aufwand fürs Nachfetten verringern. Die Flugzahl ist ein Erfahrungswert und kein festes Wartungsintervall.']
    ]},
    {title:'Drittes Motorlager',steps:[
      ['Verschleiss','Einlaufspur','Wenn die Motorwelle direkt im Lager läuft','Bei direkter Abstützung muss die Lagerbohrung zur 6-mm-Motorwelle passen. Das Lager fällt oft entsprechend klein aus. Dreht sich die Welle im Innenring, reibt sich Stahl ab. Die Welle wird an dieser Stelle dünner und muss ersetzt werden. Ein neues Lager allein genügt dann nicht.'],
      ['Vergleich','TRON','10 mm am Ritzel statt 6 mm an der Welle','TRON stützt das Ritzel im dritten Lagerbock ab. Sein 10-mm-Lagersitz erlaubt ein deutlich grösseres Lager. Es kann höhere Radialkräfte quer zur Welle und höhere Axialkräfte entlang der Welle aufnehmen als das kleinere Lager links. Das stabilisiert das Ritzel, entlastet die Motorlager und kann ihre Lebensdauer verlängern.'],
      ['Klemmung','Innenring','So schützt TRON die Motorwelle','Die Mutter klemmt den blauen Innenring fest gegen den Absatz des Ritzels. Beide drehen sich gemeinsam. Die Motorwelle sitzt im Ritzel und berührt den Innenring gar nicht. So kann sie an dieser Stelle nicht einlaufen.'],
      ['Wellenlänge','Motorwelle','Eine kurze Motorwelle genügt','Die Motorwelle muss nur ins Ritzel reichen. Bei Ø 6 mm genügen 15 mm Länge. Auch eine längere Welle passt durch das Ritzel. Die Abstützung bleibt in beiden Fällen gleich.']
    ]},
    {title:'Herringbone-Hauptzahnrad',steps:[
      ['Fertigung','Gefräste Zahnreihen','Zwei Hälften, eine Pfeilverzahnung','Wo die schrägen Zahnreihen in der Mitte zusammenlaufen, fehlt dem Fräser der Auslauf. TRON fräst beide Hälften einzeln und verschraubt sie im Werk. Die äusseren Schrauben dürfen nicht gelöst werden.'],
      ['Kraftfluss','Motorritzel','Das Ritzel drückt die Hälften zusammen','Die beiden Zahnreihen sind entgegengesetzt geneigt. Unter Antriebslast drückt das Ritzel die obere Hälfte nach unten und die untere nach oben. Beide Kräfte wirken zur Mitte hin.'],
      ['Rundlauf','Zahneingriff','Präziser Rundlauf unter Last','Beim Spritzgiessen kann sich ein Zahnrad beim Abkühlen verziehen. Durch das separate Fräsen kann TRON den Rundlauf präzise kontrollieren. Die verschraubten Hälften können unter Last ganz leicht elastisch nachgeben.']
    ]},
    {title:'Battery Release Knob',timings:[5000,10500,7500],steps:[
      ['Einschieben','Zugknopf','Akkuwechsel in Sekunden','Schiebe den Akkuträger in beide Schienen. Den Knopf musst du dabei nicht betätigen.'],
      ['Einrasten','Zugknopf','Ein Klick bestätigt das Einrasten','Die Schräge drückt den Stift zurück. Dann rastet er mit einem hörbaren Klick in die Bohrung ein. Die Feder hält ihn dort zuverlässig, denn Zug und Druck am Träger wirken quer zum Stift.'],
      ['Entriegeln','Zugknopf','Ein Zug genügt','Ziehe den Knopf nach aussen und den Akkuträger nach vorne. Sobald der Halter am Stift vorbei ist, kannst du den Knopf loslassen.']
    ]},
    {title:'Supersonic Canopy Release',groups:['Haube montieren','Haube abnehmen'],timings:[11500,12000,10000,9500],steps:[
      ['Aufsetzen','Stecknippel','Die Haube bis zum Anschlag aufschieben','Drücke die Haube neben dem Verschluss zum Rahmen. Der Teller tritt hervor. Schiebe Haube und Verschluss gemeinsam ganz auf den Stecknippel. Lass erst jetzt los. Die Haube federt etwas zurück, der Teller bleibt an Ort und Stelle.'],
      ['Zugprobe','Haube','Sicheren Halt prüfen','Ziehe kurz von innen an der Haube nach aussen. Der Verschluss muss eingerastet bleiben. Je stärker der Zug an der Haube, desto fester klemmt der Verschluss am Kugelbolzen. Das schützt die Haube auch bei Vibrationen und extremen Flugmanövern vor unbeabsichtigtem Lösen.'],
      ['Entriegeln','Haube eindrücken','Zum Abnehmen den Verschluss entriegeln','Setze Daumen und Zeigefinger direkt neben dem Verschluss auf die Haube. Drücke die Haube zum Rahmen hin (im Bild nach rechts), bis der Teller hervortritt.'],
      ['Abziehen','Hinter den Teller greifen','Teller festhalten und Haube abziehen','Sobald der Teller hervortritt, greife mit Daumen und Zeigefinger hinter seinen Rand. Halte ihn fest, damit er nicht zurückgleitet. Ziehe die Haube mit dem Verschluss gerade vom Stecknippel ab. Wiederhole beide Schritte an den übrigen Verschlüssen.']
    ]}
  ];
  const logo=document.querySelector('header img[alt="TRON"]').src;
  box.lang='de-CH';box.id='inno';box.setAttribute('aria-labelledby','innoTitle');
  box.innerHTML=`<div class="iStage">
    <div class="iHead"><div><div class="iBrand"><img alt="TRON" src="${logo}">INNOVATION</div><h2 id="innoTitle"></h2></div>
    <button class="iClose" aria-label="Schliessen">${icon('close')}</button></div>
    <div class="iScene"><svg class="iLine" width="100%" height="100%"><path/><circle r="5"/></svg><span class="iLabel"></span></div>
    <div class="iFoot"><span>TRON 7.0 ELITE &nbsp; / &nbsp; ROTORKOPF</span><span class="iMode"></span></div>
    </div><div class="iPaper">
    <div class="iControl"><button class="iPlay"></button><div class="iChapters"></div></div>
    <div class="iCopy" aria-live="polite"><h3></h3><p></p></div>
    <div class="iBottom"><button class="iAgain">${icon('replay')} Noch einmal</button><button class="iOther"></button></div>
    </div>`;
  document.body.append(box);
  const q=s=>box.querySelector(s), stage=q('.iScene'), chapters=q('.iChapters');
  let story=0,index=-1,time=0,last=0,rafId=0,render,playing=false,wasPlaying=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // Allow at least 12 seconds per scene, plus reading time for longer captions.
  const sceneDurations=stories.map(({steps,timings})=>timings??steps.map(([, ,heading,copy])=>{
    const words=(heading+' '+copy).trim().split(/\s+/).length;
    return Math.max(12000,1000+words*320);
  }));
  const firstSteps = new Map([[10,0],[12,1],[36,2],[48,3],[45,4],[58,5]]);
  window.innovationStep=()=>{
    const k=firstSteps.get(p);
    open.hidden=!cad || j!==(k===4?2:0) || k===undefined;
    if(open.hidden)return;
    open.disabled=!cad;
    const s=stories[k];
    open.title='TRON Innovation · '+s.title+' ansehen';
    open.setAttribute('aria-label',open.title);
    open.innerHTML=`<img alt="" src="${logo}"><span>Innovation${document.documentElement.lang.startsWith('de')?'':' · DE'}</span>`;
    open.onclick=()=>{
      if(!cad)return;
      wasPlaying=!!raf;pause();
      box.showModal();
      if(!render)render=studio();
      load(k);
    };
  };
  window.addEventListener('manual-language',innovationStep);
  innovationStep();
  const requestedPage = location.hash;
  const autoplayStory = new URLSearchParams(location.search).has('innovation');
  function ready(){
    if(!cad){if(autoplayStory && performance.now()<15000)requestAnimationFrame(ready);return}
    open.disabled=false;
    if(autoplayStory && requestedPage===location.hash && !open.hidden)open.click();
  }
  ready();
  function load(k){
    story=k; index=-1;
    const s=stories[k];
    q('.iFoot span').textContent='TRON 7.0 ELITE  /  '+(k===5?'HAUBE':k===4?'CHASSIS':k>=2?'HAUPTANTRIEB':'ROTORKOPF');
    q('h2').textContent=s.title;
    q('.iOther').innerHTML=(k===2?'Hauptzahnrad':k===3?'Akkuentriegelung':k===4?'Haubenverschluss':stories[(k+1)%stories.length].title)+' '+icon('next');
    chapters.replaceChildren();
    chapters.classList.toggle('iGrouped',!!s.groups);
    for(const name of s.groups||[]){
      const label=document.createElement('strong');
      label.textContent=name;
      chapters.append(label);
    }
    s.steps.forEach(([name],i)=>{
      const btn=document.createElement('button');
      btn.innerHTML='<span>0'+(i+1)+'</span> '+name+'<i></i>';
      if(s.groups)btn.setAttribute('aria-label',s.groups[Math.floor(i/2)]+' · '+name);
      btn.onclick=()=>start(i+(reduced.matches?.95:0));
      chapters.append(btn);
    });
    start(reduced.matches?.95:0);
  }
  const count=()=>stories[story].steps.length;
  function frame(){
    const n=Math.min(count()-1,Math.floor(time)), a=stories[story].steps[n];
    if(index!==n){
      chapters.querySelectorAll('strong').forEach((label,i)=>label.classList.toggle('active',i===Math.floor(n/2)));
      index=n;q('h3').textContent=a[2];q('p').textContent=a[3];
      q('.iLabel').textContent=a[1];
      q('.iMode').textContent=story===5?'Aussenansicht':story===4?['Führung','Federprinzip','Entriegelung'][n]:story===2?['Direkte Lagerung','Gleicher Massstab','TRON · Schnittansicht','Wellenlängen'][n]:story===3?['Werksmontage','Kraftrichtung','Zeitlupe'][n]:story?(n?'Schnittansicht':'Detailansicht'):(n===1?'Zeitlupe':'Detailansicht');
      if(!reduced.matches)q('.iCopy').animate([{opacity:.2,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:280});
    }
    chapters.querySelectorAll("button").forEach((btn,i)=>{
      btn.setAttribute('aria-pressed',String(n===i));
      btn.style.setProperty('--progress',Math.max(0,Math.min(1,time-i)));
    });
    render(story,time);
  }
  function tick(now){
    time=Math.min(count(),time+Math.max(0,Math.min(100,now-last))/sceneDurations[story][index]);
    last=now;frame();
    if(time===count())setPlay(false);
    else rafId=requestAnimationFrame(tick);
  }
  function setPlay(run){
    cancelAnimationFrame(rafId);playing=run;
    if(run){last=performance.now();rafId=requestAnimationFrame(tick)}
    q('.iPlay').innerHTML=icon(run?'pause':time===count()?'replay':'play');
    q('.iPlay').setAttribute('aria-label',run?'Pause':time===count()?'Wiederholen':'Abspielen');
  }
  function start(t){time=t;frame();setPlay(!reduced.matches)}
  function toggle(){if(time>=count())return start(0);setPlay(!playing)}
  q('.iPlay').onclick=toggle;
  q('.iPlay').setAttribute('aria-keyshortcuts','Space');
  q('.iPlay').title='Pause / Fortsetzen (Leertaste)';
  q('.iAgain').onclick=()=>start(0);
  q('.iOther').onclick=()=>load((story+1)%stories.length);
  q('.iClose').onclick=()=>box.close();
  box.onclick=e=>{if(e.target===box)box.close()};
  box.onclose=()=>{setPlay(false);if(wasPlaying)play()};
  box.onkeydown=e=>{
    e.stopPropagation();
    if(e.code==='Space'||e.key===' '){
      e.preventDefault();
      if(!e.repeat)toggle();
      return;
    }
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();start(Math.min(count()-1,Math.max(0,index+(e.key==='ArrowLeft'?-1:1)))+(reduced.matches?.95:0));
    }
  };
  new ResizeObserver(()=>{if(box.open&&render)frame()}).observe(stage);
  function studio(){
    const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,1600);
    const gl=new T.WebGLRenderer({antialias:true,alpha:true});
    gl.localClippingEnabled=true;
    gl.setPixelRatio(Math.min(devicePixelRatio,2));
    stage.prepend(gl.domElement);
    const parts=Viewer.innovationParts(), get=i=>parts.get(i);
    scene.add(new T.HemisphereLight(0xeaf4ff,0x869dc1,1.35));
    function sun(x,y,z,color,power){
      const light=new T.DirectionalLight(color,power);
      light.position.set(x,y,z);scene.add(light);
    }
    sun(-4,6,2,0xfff6e8,2.1);sun(4,3,-4,0xc8e4ff,2.5);sun(2,-3,3,0x91bfff,.85);
    const cut=new T.Plane(new V(-1,0,0),20),metal=(color,m=.42,r=.34)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r,side:T.DoubleSide});
    const position=new Map();
    for(const [id,obj] of parts){
      if(id>=660&&id<665)continue;
      if(id!==123)obj.material=metal(id===379?0x485a72:id===382?0xe7eff7:id===403?0xf48827:id===404?0x181d24:id===667?0x92a6bd:id===386?0xf5ba63:0xa1b2c8);
      position.set(id,obj.position.clone());scene.add(obj);
    }
    const syringe=makeGreaseDemo(T,x=>smooth(x));
    scene.add(syringe);
    const blade=get(667),guard=get(382),cap=get(403);
    const smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
    let width,height;
    function view(x,y,z,az,el,h,w){
      const a=width/height,size=Math.max(h,w/a);
      Object.assign(cam,{left:-size*a/2,right:size*a/2,top:size/2,bottom:-size/2});
      cam.position.set(x+300*Math.sin(az)*Math.cos(el),y+300*Math.sin(el),z+300*Math.cos(az)*Math.cos(el));
      cam.lookAt(x,y,z);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    }
    function tag(point,side,opacity=1,label=q('.iLabel'),line=q('.iLine')){
      const v=point.project(cam),x=(v.x+1)*width/2,y=(1-v.y)*height/2;
      const left=side===-1?Math.max(6,width*.065):width*.935-label.offsetWidth;
      const top=Math.max(5,Math.min(height-38,height*.07));
      label.style.left=left+'px';label.style.top=top+'px';
      label.style.opacity=line.style.opacity=opacity;
      const end=left+label.offsetWidth/2,ty=top+label.offsetHeight;
      line.querySelector('path').setAttribute('d',`M${x} ${y} L${end} ${ty+10} V${ty}`);
      line.querySelector('circle').setAttribute('cx',x);
      line.querySelector('circle').setAttribute('cy',y);
    }
    // Drive ratio and shaft centres match the gear-mesh view on page 56.
    const gears=[123,124,125,325,335,336,337,338,339,340,341,342,343],axis=new V(0,1,0);
    for(const id of gears){
      const o=get(id);
      if(id!==123)o.material=metal(id<300?0xf2b75a:id===325?0x7397c4:id===335?0xd1deec:0xff8844,.29);
      o.userData.rest=o.quaternion.clone();
    }
    stage.insertAdjacentHTML('beforeend','<svg class="iForces"><g fill="#ff6a21" stroke="white" stroke-width="1.4"><path d="M-5 -20H5V1H13L0 16 -13 1H-5Z"/><path d="M-5 -20H5V1H13L0 16 -13 1H-5Z"/></g></svg>');
    const arrows=q('.iForces');
    const clipMaterials=[379,385,386,387,388,400,403,404];
    // The original pinion and bearing share this centreline. Keep the
    // section planes independent of the other innovation scenes.
    const support=new T.Group(), example=new T.Group(), mount=new T.Group();
    scene.add(support); support.add(example,mount);
    const section=new T.Plane(new V(0,0,-1),-73.5);
    // The section is fixed to each solid. Translations along the cut require
    // no remeshing. Leave bores open and hatch adjacent sections oppositely.
    function closeSection(obj,plane,color,sign=1,innerRace=false){
      const geometry=Viewer.innovationSection(obj,plane);
      if(!geometry)return;
      const mat=new T.ShaderMaterial({
        side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
        uniforms:{base:{value:new T.Color(color)},direction:{value:sign},
          spacing:{value:gl.getPixelRatio()*9},race:{value:innerRace}},
        vertexShader:`varying vec3 pos;
          void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:`varying vec3 pos;
          uniform vec3 base;
          uniform float direction,spacing;
          uniform bool race;
          void main(){
            bool inner=race && length(pos.xy)<6.8;
            vec3 fill=inner?vec3(.048,.57,.92):base;
            float slope=inner?-1.:direction;
            float d=abs(fract((gl_FragCoord.x+slope*gl_FragCoord.y)/spacing)-.5);
            float stripe=1.-smoothstep(.025,.14,d);
            gl_FragColor=vec4(fill*(1.-.49*stripe),1.);
            #include <colorspace_fragment>
          }`
      });
      const cap=new T.Mesh(geometry,mat);
      obj.add(cap);
      return cap;
    }

    const shaftMaterial=metal(0xc2dcf1,.29),edge=metal(0xff6421,.22);
    function spindle(parent,r,h,y,material){
      const obj=new T.Mesh(new T.CylinderGeometry(r,r,h,96),material);
      obj.position.set(20,y,-73.5);parent.add(obj);return obj;
    }
    // Enlarged wear band on a schematic motor shaft with a sliding fit.
    const sample=spindle(example,3,30,-81,metal(0xb7cada));
    const worn=new T.LatheGeometry([[3,-15],[3,-5.4],[2.78,-5.16],[2.78,-2.08],[3,-1.84],[3,15]].map(([r,h])=>new T.Vector2(r,h)),96);
    const initial=sample.geometry;
    const wornBand=new T.CylinderGeometry(2.8,2.8,3.1,96,1,true);
    const wear=spindle(example,3.015,3.4,-84.62,edge);
    const newBand=wear.geometry;
    const stripe=new T.Mesh(new T.BoxGeometry(.42,26,.06),metal(0x435773));
    stripe.position.z=2.99;sample.add(stripe);
    const smallBearing=new T.Mesh(get(116).geometry,metal(0xa0b4cf));
    smallBearing.quaternion.copy(get(116).quaternion);
    smallBearing.scale.setScalar(.6);
    smallBearing.material.clippingPlanes=[section];
    example.add(smallBearing);
    smallBearing.position.set(20,-84.62,-73.5);
    closeSection(smallBearing,section,0xc3d4e6);
    // Tint only the inner race, leaving the balls and outer ring metallic.
    const bearing=metal(0xa5b9cf);
    bearing.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 bearingLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbearingLocal=position;');
      shader.fragmentShader='varying vec3 bearingLocal;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(length(bearingLocal.xy)<6.79)diffuseColor.rgb=vec3(.018,.50,.79);');
    };
    // Show rolling elements whole in the axial section.
    const ballGeometry=new T.SphereGeometry(1.49,40,28);
    const ballMaterial=metal(0x9bafc5,.39);
    const supportIds=[115,116,123,124,125,126];
    // Close the section at the common cylindrical contact. The actual
    // bearing and the pinion have coincident surfaces at a radius of 5 mm.
    const colors={116:0xc3d4e6,123:0xf6be61,124:0xf6be61,125:0xf6be61,126:0xff8a49};
    const items={};
    for(const id of supportIds){
      const base=get(id),mat=id===116?bearing:id===115?metal(0x43556f):id===126?metal(0xff822e):metal(0xeeb053);
      const part=items[id]=new T.Mesh(base.geometry,id===123||id===126?Viewer.innovationThread(mat,id):mat);
      part.material.clippingPlanes=[section];
      part.position.copy(position.get(id));part.quaternion.copy(base.quaternion);
      mount.add(part);
    }
    const caps=[];
    for(const id of [116,123,124,125,126]){
      const cap=closeSection(items[id],section,colors[id],id===126?-1:1,id===116);
      if(cap)caps.push(cap);
    }
    for(const sign of [-1,1]){
      const ball=new T.Mesh(ballGeometry,ballMaterial);
      ball.position.set(20+sign*7.92,-84.62,-73.5);
      mount.add(ball);caps.push(ball);
    }
    // Exchange the two shafts above the same pinion, keeping the bearing fixed.
    const shafts=[15,45].map(length=>spindle(mount,2.99,length,-50.62-length/2,shaftMaterial));
    function clampArrows(t,gap,fade){
      const scale=Math.min(1,width/610);
      arrows.style.opacity=fade;
      [...arrows.querySelectorAll('path')].forEach((path,i)=>{
        const direction=i?-1:1;
        const contact=new V(25.85,i?-87.62-gap:-81.62,-73.5).project(cam);
        const x=(1+contact.x)*width/2;
        const y=(1-contact.y)*height/2-direction*scale*(16+6*(1+Math.cos((t-1.6)*28)));
        path.setAttribute('transform',`translate(${x} ${y}) scale(${scale} ${direction*scale})`);
      });
    }
    const shaftLabel=q('.iLabel').cloneNode(false), shaftLine=q('.iLine').cloneNode(true);
    shaftLabel.textContent='Motorwelle';
    shaftLabel.style.borderColor=shaftLine.querySelector('path').style.stroke=
      shaftLine.querySelector('circle').style.fill='#83d3ff';
    stage.append(shaftLine,shaftLabel);
    const keyParts=[
      ['Ritzel',15,-76.8,'#f5bd65'],
      ['Innenring',25.9,-84.65,'#48c8fa'],
      ['Mutter',14.7,-89.5,'#ff944c']
    ].map(([name,x,y,color])=>{
      const label=document.createElement('span');
      label.className='iLabel iItem';
      label.textContent=name;label.style.borderColor=color;
      stage.append(label);
      const line=q('.iLine').cloneNode(true);
      line.classList.add('iItem');
      line.querySelector('circle').style.fill=color;
      line.querySelector('path').style.stroke=color;
      stage.append(line);
      return {label,line,x,y};
    });
    function identify(fade,nutGap){
      for(const {label,line,x,y} of keyParts){
        const pt=new V(x,y-(y<-88?nutGap:0),-73.5).project(cam);
        const px=(1+pt.x)*width/2,py=(1-pt.y)*height/2;
        const end=x<20?width*.045+label.offsetWidth:width*(width<500?.97:.915)-label.offsetWidth;
        const ty=py+(y<-88?12:y>-80?-14:0);
        label.style.left=(x<20?end-label.offsetWidth:end)+'px';
        label.style.top=(ty-label.offsetHeight/2)+'px';
        label.style.opacity=line.style.opacity=fade;
        line.querySelector('path').setAttribute('d',`M${px} ${py} L${(px+end)/2} ${ty} H${end}`);
        const dot=line.querySelector('circle');
        dot.setAttribute('cx',px);dot.setAttribute('cy',py);dot.setAttribute('r',width<500?3:4);
      }
    }
    // Both models share an orthographic camera. Adapt the example ring
    // profile to the 6/13 mm diameters of an open miniature bearing.
    const pair=new T.Group();
    support.add(pair);
    const profile=get(116).geometry.clone();
    const vertices=profile.attributes.position;
    for(let i=0;i<vertices.count;i++){
      const x=vertices.getX(i),y=vertices.getY(i),r=Math.hypot(x,y);
      const scale=r ? (3+(r-5)*3.5/6)/r : 1;
      vertices.setXYZ(i,x*scale,y*scale,vertices.getZ(i)*3.5/6);
    }
    const captions=document.createElement('div');
    captions.className='iSizes';
    captions.innerHTML='<div>Motorwelle · Beispiel<b>Bohrung Ø 6 mm</b>Aussen Ø 13 mm</div><div>TRON · Ritzel<b>Bohrung Ø 10 mm</b>Aussen Ø 22 mm</div>';
    stage.append(captions);
    const rings=[profile,get(116).geometry].map((geometry,i)=>{
      const mesh=new T.Mesh(geometry,metal(0xbacadd,.37));
      mesh.position.x=i?13:-13;
      pair.add(mesh);
      return mesh;
    });
    function motor(t,ramp){
      if(pair.visible){
        mount.visible=example.visible=false;
        q('.iLabel').style.opacity=q('.iLine').style.opacity=0;
        const tilt=.58*(1-ramp(3,3.45));
        for(const ring of rings)ring.rotation.x=tilt;
        view(0,3,0,0,0,36,52);
        gl.render(scene,cam);
        return;
      }
      example.visible=t<1;mount.visible=t>=1;
      if(t<1){
        const lift=ramp(.56,.86),damage=ramp(.12,.54);
        section.constant=-73.5;
        smallBearing.position.set(20,-84.62+9*lift,-73.5);
        sample.rotation.y=t*19;
        sample.geometry=damage===1?worn:initial;
        wear.geometry=damage===1?wornBand:newBand;
        wear.scale.y=.01+damage;
        wear.visible=damage>0;
        view(20,-82,-73.5,.37-.22*lift,.18,37,48);
        shaftLabel.textContent='Motorwelle';
        tag(new V(19,-70.5,-71),-1,1,shaftLabel,shaftLine);
        const showWear=lift>.48;
        q('.iLabel').textContent=showWear?'Einlaufspur':'Stützlager';
        tag(showWear?new V(22.65,-84.62,-72.7):new V(26,smallBearing.position.y,-73.5),1);
      }else{
        const seat=ramp(1.02,1.28),gap=12*(1-ramp(1.31,1.71));
        const inSection=t>=1.32;
        section.constant=inSection?-73.5:-50;
        items[115].visible=!inSection;
        for(const cap of caps)cap.visible=inSection;
        items[123].scale.set(.998,.998,1);
        for(const id of [123,124,125])items[id].position.y=position.get(id).y+16*(1-seat);
        items[126].position.y=position.get(126).y-gap;
        const compare=ramp(2,2.16);
        const focus=ramp(1.26,1.60)*(1-compare);
        view(20,-69-13*focus-3*compare,-73.5,.55*(1-ramp(1,1.32)),.14*(1-seat),
          76-44*focus-17*compare,106-(width<355?46:56)*focus-30*compare);
        const long=t>=2.56;
        const insert=long?ramp(2.56,2.79):ramp(2.12,2.26)-ramp(2.44,2.56);
        for(const [i,shaft] of shafts.entries()){
          shaft.visible=i===Number(long)&&insert>0;
          shaft.position.y=-50.62+shaft.geometry.parameters.height*(.5-insert);
        }
        if(t>=1.54&&t<2){
          tag(new V(20,-84,-73.5),1,0);
          identify(ramp(1.54,1.64),gap);
          clampArrows(t,gap,ramp(1.54,1.60));
        }else if(t<2){
          q('.iLabel').textContent=t<1.42?'Ritzelmutter':'Innenring';
          tag(t<1.42?new V(25,-89.6-gap,-73.5):new V(26,-84.6,-73.5),1);
        }else{
          q('.iLabel').textContent=long?'Längere Welle':'15 mm';
          tag(new V(20,-60,-73.5),1,smooth((insert-.7)/.3));
        }
      }
      gl.render(scene,cam);
    }
    const latchIds=[1,159,174,175,176,177,178,179,180,182,596,597,598,599];
    for(const id of latchIds){
      const color=id===175?0x57d8ff:id===597?0xe5a96b:id===177?0xff6b16:
        id===596?0x546a85:[1,182].includes(id)?0x9db5cc:0xd0d8e2;
      get(id).material=metal(color,.29);
      if([159,174,179,180].includes(id)){
        get(id).material.transparent=true;
        get(id).material.depthWrite=false;
      }
    }
    // Schematic compression spring. Keep the fixed seat at the knob end.
    const helix=Array.from({length:241},(_,i)=>{
      const u=i/240,a=u*Math.PI*16;
      return new V(-12.3*u,3.3*Math.sin(a),3.3*Math.cos(a));
    });
    const spring=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(helix),240,.28,10,false),metal(0xffbd57,.22));
    spring.position.set(49.2,-128.03,66.01);
    scene.add(spring);
    function release(t,ramp){
      const detail=ramp(.16,.98);
      const distance=17+145*(1-ramp(.02,.92))-17*ramp(1.04,1.56)+21*ramp(2.29,2.56)+297*ramp(2.56,2.97);
      const lift=t<2?4.5*(smooth((12-distance)/7)-ramp(1.523,1.539)):
        4.5*(ramp(2.05,2.23)-ramp(2.49,2.62));
      for(const id of [596,597,598,599]){
        get(id).position.z-=distance;
        get(id).position.y+=distance*Math.tan(Math.PI/36);
      }
      for(const id of [175,176,177,178])get(id).position.x+=lift;
      const showSpring=ramp(1.03,1.19)-ramp(2.36,2.52);
      for(const id of [174,179,180])get(id).material.opacity=1-.85*showSpring;
      spring.visible=showSpring>0;
      spring.scale.x=1-lift/12.3;
      get(159).material.opacity=.23*(1-detail);
      get(159).visible=detail<.99;
      const wide=Math.min(1,width/height/1.8);
      view(26+19*detail,-116-12*detail,-26+89*detail,(.6+.56*wide)*(1-detail),.7+.67*detail,
        42+(1-detail)*(255-110*wide),56+(1-detail)*276);
      const click=ramp(1.523,1.54)-ramp(1.56,1.64);
      get(177).material.emissive.setRGB(.15+.7*click,.025+.19*click,0);
      q('.iLabel').textContent='Zugknopf';
      tag(new V(59+lift,-123,66),1);
      if(t>=1&&t<2){
        shaftLabel.hidden=false;
        shaftLine.style.display='';
        shaftLabel.textContent=t<1.4?'Schräge':t<1.54?'Druckfeder':'Klick · Verriegelt';
        const point=t<1.4?new V(32,-124,74-distance):t<1.54?new V(44,-125,66):new V(32,-125,66);
        tag(point,-1,1,shaftLabel,shaftLine);
      }
      gl.render(scene,cam);
    }
    // Closed exterior only. A small painted panel represents the canopy.
    const locks=[56,58,604,607,608,609,614,649,650];
    for(const id of locks)get(id).material=metal([56,604,607,614].includes(id)?0x536680:[649,650].includes(id)?0x202939:0xd0dce8);
    const shell=new T.Group();
    scene.add(shell);
    const outline=new T.Shape();
    outline.moveTo(-13,-15);outline.lineTo(10,-15);outline.quadraticCurveTo(16,-15,16,-9);
    outline.lineTo(16,12);outline.quadraticCurveTo(16,15,13,15);
    outline.lineTo(-10,15);outline.quadraticCurveTo(-16,15,-16,9);
    outline.lineTo(-16,-12);outline.quadraticCurveTo(-16,-15,-13,-15);
    const opening=new T.Path();
    opening.absarc(0,0,4.5,0,Math.PI*2,true);outline.holes.push(opening);
    const skin=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.88,bevelEnabled:false,curveSegments:48}),metal(0x8291a3,.18));
    skin.rotation.y=Math.PI/2;
    skin.position.set(-28,-92,-122);
    shell.add(skin);
    const neck=new T.Mesh(new T.CylinderGeometry(3.45,3.45,4.5,72),metal(0x303b49));
    neck.rotation.z=Math.PI/2;
    shell.add(neck);
    const action=document.createElementNS('http://www.w3.org/2000/svg','svg');
    action.setAttribute('width','100%');action.setAttribute('height','100%');
    action.style.cssText='position:absolute;inset:0;pointer-events:none;filter:drop-shadow(0 1px 2px #061024)';
    action.innerHTML='<path fill="#ff812f" stroke="white" stroke-width="1" d="M-39 -3H-13V-9L0 0L-13 9V3H-39Z"/>';
    stage.append(action);
    function canopyDemo(t,ramp){
      const checking=t>=1&&t<2, cap=t>=3;
      // The stud arrests the disc on contact. Keep the canopy pressed
      // through the shared stroke, then let only the canopy spring back.
      const approach=10.6*(1-ramp(.04,.26));
      const slide=approach+5.4*(1-ramp(.46,.70))+16*ramp(3.14,3.67);
      const press=1.32*(ramp(.27,.41)-ramp(.78,.88)+ramp(2.18,2.49)-ramp(3.71,3.83));
      const detail=ramp(.09,.26)*.65+.35*ramp(1.81,2.16)-ramp(3.14,3.67);
      const tug=ramp(1.08,1.23)-ramp(1.34,1.48);
      shell.position.x=-slide+press;
      const discOffset=-slide;
      // Flex the edge of the canopy about the locked fastener.
      skin.rotation.set(0,Math.PI/2,0);
      skin.rotateOnWorldAxis(new V(0,0,1),-.07*tug);
      neck.position.set(-36.8-press,-92,-122);
      for(const id of locks)if(id>=604)get(id).position.x+=([607,608,609].includes(id)?discOffset:shell.position.x);
      const ring=get(604),disc=get(607);
      const grip=ramp(2.5,2.91)-ramp(3.71,3.91);
      const locked=t>=.88&&t<2;
      ring.material.emissive.setRGB(0,locked?.18+.23*tug:0,locked?.12:0);
      disc.material.color.setHex(0x536680);
      disc.material.emissive.setRGB(.23*grip,.065*grip,.01*grip);
      const scale=width<500?.72:1;
      view(-28-7*detail-(t<1?approach:slide)*.45,-92,-122,-.19-.25*detail,.17+.08*detail,44-detail*13,72-detail*31);
      const bolt=t<.21,showDisc=t>=.27&&t<.46;
      const target=bolt?new V(-24,-90,-120):
        checking&&t<1.48?new V(-28-tug,-102,-115):
        t>=2.65||showDisc?new V(-40+discOffset,-88,-118):
        t<.88?new V(-28+shell.position.x,-83,-119):new V(-33+shell.position.x,-87,-119);
      const caption=q('.iLabel');
      caption.textContent=bolt?'Stecknippel':t<.27?'Haube drücken':
        t<.46?'Teller tritt hervor':t<.70?'Gemeinsam aufschieben':t<.78?'Am Anschlag':
        t<.88?'Haube loslassen':t<1?'Klick · Eingerastet':
        checking?(t<1.48?'Haube ziehen':'Verriegelt'):t<2.55?'Haube eindrücken':
        t<3.14?'Hinter den Teller greifen':t<3.7?'Gemeinsam abziehen':'Gelöst';
      tag(target,bolt||checking&&t<1.48?1:-1);
      if(t>=2){
        q('.iLine').style.opacity=0;
        caption.style.left='12px';
        caption.style.top='4px';
      }
      const arrowPoint=(checking?new V(-28-tug,-102,-115):
        t<1?new V(-28+shell.position.x,-101,-116):
        t>=2&&!cap?new V(-29+press,-92,-111):
        new V((cap?-44:-35)-slide,-97,-117)).project(cam);
      const direction=cap||checking?-1:1;
      const arrow=action.firstChild;
      arrow.setAttribute('transform',`translate(${(1+arrowPoint.x)*width/2} ${(1-arrowPoint.y)*height/2}) scale(${direction*scale} ${scale})`);
      arrow.style.opacity=t<1?ramp(.12,.25)-ramp(.73,.78):checking?ramp(1,1.09)-ramp(1.34,1.48):
        cap?ramp(3.04,3.14)-ramp(3.6,3.71):ramp(2.08,2.18)-ramp(2.48,2.56);
      gl.render(scene,cam);
    }
    const gripSections=[];
    for(const id of clipMaterials){
      const cap=closeSection(get(id),cut,id===403?0xff9b48:id===379?0x8598b1:0xd6dfec,id%2?-1:1);
      if(cap)gripSections.push(cap);
    }
    let sliced=false;
    return (k,t)=>{
      if(width!==stage.clientWidth||height!==stage.clientHeight){
        width=stage.clientWidth;height=stage.clientHeight;
        if(!width||!height)return;
        gl.setSize(width,height,false);
      }
      const ramp=(a,b)=>smooth((t-a)/(b-a));
      for(const cap of gripSections)cap.visible=k===1&&t>=1;
      if(sliced!==!!k){
        sliced=!!k;
        for(const id of clipMaterials){
          const mat=get(id).material;mat.clippingPlanes=sliced?[cut]:null;mat.needsUpdate=true;
        }
      }
      for(const [id,home] of position){
        const obj=get(id);obj.position.copy(home);obj.visible=id<665||!k;
      }
      syringe.visible=k===1;
      for(const [id] of position)if(k===2||[115,116,126].includes(id)||gears.includes(id)!==(k===3))get(id).visible=false;
      arrows.style.opacity=0;
      for(const {label,line} of keyParts)label.style.opacity=line.style.opacity=0;
      shaftLabel.hidden=!(k===2&&t<1);
      shaftLine.style.display=shaftLabel.hidden?'none':'';
      support.visible=k===2;
      pair.visible=k===2&&t>=1&&t<2;
      captions.hidden=!pair.visible;

      spring.visible=false;
      for(const id of latchIds)get(id).visible=k===4;
      shell.visible=k===5;
      action.style.display=k===5?'':'none';
      for(const id of locks)get(id).visible=k===5;
      if(k===5){
        for(const [id] of position)if(!locks.includes(id))get(id).visible=false;
        return canopyDemo(t,ramp);
      }
      if(k===4){
        for(const [id] of position)if(!latchIds.includes(id))get(id).visible=false;
        return release(t,ramp);
      }
      if(k===2){
        // The comparison is inserted between the wear and clamping sequences.
        const phase=t<1?t:t<2?t+2:t-1;
        return motor(phase,(a,b)=>smooth((phase-a)/(b-a)));
      }
      if(k===3){
        const separation=1-ramp(.15,.62),screw=1-ramp(.56,.92);
        const approach=ramp(.88,1.35),detail=ramp(1.94,2.55);
        const angle=-.12*Math.max(0,t-1.33)**2;
        for(const id of gears){
          const o=get(id),pinion=id<300;
          o.quaternion.copy(o.userData.rest);
          if(pinion){
            o.position.z-=35*(1-approach);
            o.visible=t>.87;
          }else{
            o.position.y+=id===335?separation*19:-separation*19;
            if(id>=336){
              o.position.y-=screw*14;
              o.rotateOnWorldAxis(axis,screw*12);
              o.position.x-=20;o.position.applyAxisAngle(axis,angle);o.position.x+=20;
            }
          }
          o.rotateOnWorldAxis(axis,pinion?-angle*125/13:angle);
        }
        view(20,-69.62,-10-53*approach+18*detail,-1.94+.48*approach-.52*detail,-.36+.46*approach+.31*detail,132-64*approach+44*detail,200-96*approach+65*detail);
        if(t<1)tag(new V(-50,-64+19*separation,42),1);
        else if(t<2){
          tag(new V(14,-62,-73.5-35*(1-approach)),-1,approach);
          arrows.style.opacity=approach;
          const pt=new V(9,-69.62,-59).project(cam);
          [...arrows.querySelectorAll('path')].forEach((path,i)=>{
            const sign=i?1:-1,dy=sign*(32+9*Math.cos(t*21)),scale=Math.min(1,width/560);
            path.setAttribute('transform',`translate(${(1+pt.x)*width/2} ${(1-pt.y)*height/2+dy*scale}) scale(${scale} ${-sign*scale})`);
          });
        }else tag(new V(19,-69,-66),-1);
        gl.render(scene,cam);return;
      }
      guard.material.emissive.setHex(0);get(387).material.emissive.setHex(0);
      cut.constant=40;
      if(!k){
        // Pivot at the blade bolt. Stop at contact with the steel plate.
        const reveal=ramp(.02,.3)-ramp(.55,.9), fold=ramp(1.06,1.55),hit=ramp(1.48,1.56)-ramp(1.63,1.92);
        const close=ramp(.78,1.3),focus=ramp(2,2.6);
        for(const id of [382,383,384])get(id).position.x-=reveal*(id===382?11:21);
        blade.rotation.set(0,Math.PI+2.02*(fold-.78*focus),0);
        guard.material.emissive.setRGB(.56*hit,.1*hit,0);
        get(387).material.emissive.setRGB(.8*focus,.18*focus,.01);
        const body=get(379).material;
        body.transparent=focus>0;body.opacity=1-.82*focus;body.depthWrite=!focus;
        view(15-8*close+10*focus,99,-69-6*close+18*focus,-1.07-.5*close+.34*focus,.32+.76*close-.79*focus,67+19*close-32*focus,116+7*close-29*focus);
        if(t<1)tag(new V(5-11*reveal,103,-60),1);
        else if(t<2)tag(new V(4.5,102,-64.6),1);
        else tag(new V(12,105,-58),1,focus);
      }else{
        const body=get(379).material;body.transparent=false;body.opacity=1;body.depthWrite=true;
        const seat=ramp(.18,.79),remove=ramp(.91,1.2)-ramp(1.86,2.18),slice=ramp(.67,1.02),end=ramp(2,2.66);
        for(const id of [403,404])get(id).position.z-=18*(1-seat);
        get(405).visible=seat===1;
        for(const id of [408,410]){
          const obj=get(id),sign=id===408?1:-1;
          obj.position.y+=sign*22*remove;obj.visible=remove<.98;
          obj.rotation.copy(obj.userData.start??=obj.rotation.clone());
          obj.rotateOnWorldAxis(new V(0,1,0),sign*remove*10);
        }
        cut.constant=t>=1?20:40;
        const flow=ramp(1.2,1.87);
        syringe.motion(flow);
        syringe.children[0].visible=flow>0&&flow<1;
        const extra=(ramp(1.03,1.27)-ramp(1.38,1.53));
        view(20,99+extra*7,-67+13*slice,2.27-.70*slice+.22*end,.28*(1-slice)+.09*end,62-12*slice+extra*36+7*end,111-26*slice+16*end);
        if(t<1)tag(new V(28,100,get(403).position.z),1);
        else if(t<2)tag(new V(20,112,-51.1),-1);
        else tag(new V(20,106,-51.1),-1);
      }
      gl.render(scene,cam);
    };
  }
})();
