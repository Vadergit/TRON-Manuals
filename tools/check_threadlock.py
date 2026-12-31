"""Check dosing on every screw track, exclusions, replay and mobile switching."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = os.getenv("DOSE_URL", Path("TRON-7-Elite-Offline.html").resolve().as_uri())
with sync_playwright() as w:
    browser = w.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chromium"))
    page = browser.new_page(viewport={"width": 1120, "height": 790}, has_touch=True)
    page.context.set_offline(url.startswith("file:"))
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if "Shader Error" in m.text else None)
    page.add_init_script("""document.addEventListener('DOMContentLoaded',()=>{
      const draw=THREE.Scene.prototype.onBeforeRender;
      THREE.Scene.prototype.onBeforeRender=function(...args){
        if(this.keyLight){window.testScene=this;window.testCamera=args[2]}
        return draw?.apply(this,args)
      }
    })""")
    page.goto(url + "#14")
    page.wait_for_function("cad", timeout=45000)
    result = page.evaluate("""()=>{
      pause();el('autoplay').checked=false;
      const badge=$('.doseBadge'), seen=new Set(), steps=new Set();
      function check(t,id,r){
        Viewer.seek(t);
        const actual=badge.hidden?null:+badge.dataset.part;
        if(actual!==id)throw Error([r[1],t,id,actual].join(' / '));
        if(id!==null){seen.add(id);steps.add(r)}
      }
      for(const r of rows){
        if(!r[2]||!r[4])continue;
        const n=Viewer.open(r),plan=sequence(r);
        if(plan){
          plan.stages.forEach(([, ,groups],k)=>{
            if(r[4]==='idlerCheck'){
              check(.38,580,r);
              return;
            }
            if(driverSource(r)>=0){
              check((k+.4)/plan.stages.length,null,r);
              return;
            }
            if(r[4]==='mainGear'){check((k+.5)/6,null,r);return}
            if(r[4]==='gearMesh' && k>0 && k<5){
              expand(Object.keys(groups)[0]).forEach((id,i)=>check((k+.2+.4*(i+.42))/6,id,r));
              return;
            }
            if(r[4]==='capNut'){
              check((k+[.3,.25,.664,.6,.6,.6][k])/6,[null,609,626,637,615,604][k],r);
              return;
            }
            const screws=Object.entries(groups).filter(([,d])=>typeof d==='string'&&d.startsWith('s')).flatMap(([s])=>expand(s));
            const ids=screws.filter(i=>![17,144,145,166,167,168,169,219,220,282,283,284,285,489,490,502,507].includes(i));
            if(!ids.length){
              check((k+.4)/plan.stages.length,r[4]==='pinion'&&k===1?123:null,r);
              return;
            }
            ids.forEach((id,i)=>{
              let u=r[4]==='pulley'?(i+.19)/ids.length:(.19+.62*i)/(1+.62*(ids.length-1));
              if(plan.views&&k>0)u=.2+.8*u;
              check((k+u)/plan.stages.length,id,r)
            });
          });
        }else if(['s','r'].includes(r[4])){
          expand(r[3]).forEach((id,i)=>{
            const reverse=r[4]==='r'||[489,490].includes(id);
            const dry=[407,408,409,410,470,364].includes(id);
            const lead=[433,448,144,489,496,497].includes(id)?.30:0;
            check((i+lead+(1-lead)*(reverse?.42:.19))/n,dry?null:id,r)
          })
        }
        check(1,null,r);
        if(r[4]==='rotationCheck'){
          // Captive nuts and bolts follow their respective rotor through the check.
          for(const id of [663,664,668,669,673,674,678,679]){
            const part=testScene.children.find(o=>o.userData.id===id);
            const position=part.userData.home.clone();
            if(id>=670){
              const axis=new THREE.Vector3(20,0,0);
              position.sub(axis).applyAxisAngle(new THREE.Vector3(0,1,0),-8*Math.PI*22/112).add(axis);
            }
            if(position.distanceTo(part.position)>1e-6)throw Error('Rotor hardware '+id);
          }
          check(0,null,r);
        }
        if(r[4]==='rodCheck'){
          for(const id of [171,172]){
            const part=testScene.children.find(o=>o.userData.id===id);
            if(Math.abs(part.position.x+part.userData.home.x-41.6)>1e-6)
              throw Error('Tail servo hardware '+id);
          }
          check(0,null,r);
        }
        if(r[4]==='springPreload')check(0,null,r);
        if(Math.abs(Viewer.poseError()-(r[4]==='capOut'?42:0))>1e-6)throw Error('Final pose: '+r[1]);
      }
      for(const id of [568,572,580,609,57,58,84,85,178,180,399,400,405,406,43,171,296,311,412,418,463,464,465,466,467,468,469,516,517,518,519,522,523,532,538])
        if(!seen.has(id))throw Error('Missing dose '+id);
      const at=(n,k)=>rows.filter(r=>+r[0]===n)[k];
      for(const [p,j,nut,start,end,axis,sign] of [
        [16,1,471,0,.4,2,1],[52,1,365,0,.135,0,1],
        [20,0,544,.4,.6,2,-1],[20,0,545,.6,.8,2,1],

        [30,2,18,.75,1,1,-1],[40,2,181,5/8,1,0,1]
      ]){
        const r=at(p,j);
        Viewer.open(r);check(start,null,r);
        const part=testScene.children.find(o=>o.userData.id===nut);
        const delta=part.position.clone().sub(part.userData.home);
        if(delta.length()<10||delta.clone().normalize().getComponent(axis)*sign<.999)
          throw Error('Nut approach '+nut+' '+delta.toArray());
        check(start+.05,null,r);check(end,null,r);
        const clearance = p===20 ? .5 : 0;
        if(Math.abs(part.position.distanceTo(part.userData.home)-clearance)>.001)throw Error('Nut seat '+nut);
      }
      const tail=at(20,0);
      Viewer.open(tail);
      for(const id of [529,544,545]){
        const part=testScene.children.find(o=>o.userData.id===id);
        if(part.userData.thread!==(id===529?165:11))throw Error('Tail spindle thread '+id);
      }
      const keys=testScene.children.filter(o=>o.name==="TR501-518");
      for(const [t,space] of [[.8,.5],[.863,.25],[.91,0],[.8,.5],[1,0]]){
        check(t,null,tail);
        if(keys.length!==2 || keys.some(key=>key.visible!==(t<1)))throw Error('Wrench pair');
        for(const [i,key] of keys.entries()){
          key.traverse(o=>{
            if(o.isMesh && [o.material].flat().some(m=>m.clippingPlanes?.length))
              throw Error("Section cuts through socket wrench");
          });
          const nut=testScene.children.find(o=>o.userData.id===544+i);
          if(Math.abs(nut.position.distanceTo(nut.userData.home)-space)>.001 ||
              (t<1 && Math.abs(nut.position.distanceTo(key.position)-2.12)>.001))
            throw Error('Tail nut engagement '+t);
        }
      }
      for(const [j,size] of [[5,'28'],[6,'34–44']]){
        const r=at(16,j);Viewer.open(r);check(.52,null,r);
        if(!$('.rodSize').getAttribute('aria-label').includes(size))throw Error('Length '+size);
      }
      const mesh=id=>testScene.children.find(o=>o.userData.id===id);
      for(const [p,j,id,start,end] of [
        [52,1,489,1/3,1.30/3], [52,2,144,0,.30/4],
        [53,1,496,0,.30/2], [54,0,657,0,.48/3]
      ]){
        Viewer.open(at(p,j));
        Viewer.seek(start);
        const wide=testCamera.right-testCamera.left;
        const initial=mesh(id).position.clone();
        Viewer.seek(end);
        if(testCamera.right-testCamera.left>wide*.7 || initial.distanceTo(mesh(id).position)>.001)
          throw Error('Orientation before motion '+id);
      }
      Viewer.open(at(56,0));
      Viewer.seek(.5/6);
      const dz=o=>o.position.z-o.userData.home.z;
      if(dz(mesh(123))>=0 || dz(mesh(325))!==0 ||
         [114,115,124,127,151,217].some(id=>Math.abs(dz(mesh(id))-dz(mesh(123)))>.001))
        throw Error('Motor mount travel');
      Viewer.seek(5.5/6);
      if(![123,124,325,335].every(id=>mesh(id).quaternion.angleTo(mesh(id).userData.q)>.01))
        throw Error('Gear rotation');
      Viewer.open(at(31,0));
      Viewer.seek(.1);
      if(!document.querySelector(".rodSize")?.getAttribute("aria-label")?.includes("17 ± 2 mm"))throw Error("Missing servo arm dimension");
      for(const [arm,stud] of [[42,43],[170,171],[295,296],[309,311]]){
        const axis=new THREE.Vector3(0,1,0).applyQuaternion(mesh(stud).userData.q);
        const offset=mesh(arm).userData.home.clone().sub(mesh(stud).userData.home);
        if(Math.abs(offset.cross(axis).length()-17)>.01)throw Error("Servo spacing "+arm);
      }
      {
        const cap=at(58,0);
        function stable(start,end){
          let last;
          for(let i=0;i<=16;i++){
            Viewer.seek(start+i*(end-start)/16);
            const m=testCamera.projectionMatrix.clone().multiply(testCamera.matrixWorldInverse).elements;
            if(last && m.some((x,j)=>Math.abs(x-last[j])>1e-6))throw Error('Unstable framing '+start);
            last=m;
          }
        }
        Viewer.open(at(36,1)); stable(0,.25);
        Viewer.open(cap);
        for (const t of [0, .92, 0]) {
          check(t/6,null,cap);
          const gap=mesh(607).position.distanceTo(mesh(607).userData.home);
          if(mesh(648).visible || !mesh(607).visible || (t===0 ? gap<9.99 : gap>.25))throw Error('Cap placement');
        }
        check(1.25/6,609,cap);
        if(!mesh(609).visible||mesh(609).userData.thread!==206||mesh(648).visible)throw Error('Cap screw first');
        Viewer.seek(2/6);
        if(!mesh(648).visible||mesh(609).visible)throw Error('Canopy transition');
        const initialWidth=testCamera.right-testCamera.left;
        Viewer.seek(2.15/6);
        const pins=testScene.getObjectByName("canopyLocations");
        if(!pins?.visible||pins.children.length!==4||testCamera.right-testCamera.left>=initialWidth)
          throw Error('Missing overview or pins');
        for(const pin of pins.children){
          const pt=pin.position.clone().project(testCamera);
          if(Math.abs(pt.x)>.94||Math.abs(pt.y)>.94)throw Error('Canopy location outside frame');
        }
        for(const slot of [0,1,2,3,1,0,3]){
          const id=[626,637,615,604][slot];
          const atPhase=u=>(2+slot+(slot===0?.16+.84*u:u))/6;
          const gap=n=>mesh(n).position.distanceTo(mesh(n).userData.home);
          stable(atPhase(.46),atPhase(.845));
          check(atPhase(.2),null,cap);
          if(pins.visible||!mesh(id).visible||gap(id)<22.9||mesh(id+10).visible)throw Error('Outer release '+id);
          const outer=649+2*((id-604)/11),inner=outer+1;
          if(!mesh(outer).visible||gap(outer)>=gap(id)||mesh(inner).visible)throw Error('Outer seal '+id);
          check(atPhase(.46),null,cap);
          if(!mesh(inner).visible||gap(inner)<1||gap(outer)>.001||mesh(id+10).visible)throw Error('Inner seal '+id);
          check(atPhase(.60),id,cap);
          if(gap(inner)>.001)throw Error('Unseated seal '+id);
          if(mesh(id).userData.thread!==201||mesh(id+10).userData.thread!==209||gap(id)>.001||gap(id+10)<14.99)
            throw Error('M9 thread or timing '+id);
          check(atPhase(.855),null,cap);
          if(gap(id+10)>.001)throw Error('M9 seat '+id);
        }
        check(1,null,cap);
        if(!mesh(609).visible||!mesh(648).visible||Viewer.poseError()>1e-6)throw Error('Complete canopy');
      }
      {
        Viewer.open(at(58,1));
        const shell=mesh(648), vertex=new THREE.Vector3();
        if(!shell.material.map)throw Error("Missing canopy artwork");
        for(const t of [0,.31,.56,.7,1,.64,.15,1]){
          Viewer.seek(t);
          shell.updateMatrixWorld();
          for(const id of [604,615,626,637]){
            const boss=mesh(id),side=id<626?-1:1;
            const outer=649+2*((id-604)/11);
            for(const [ring,major,y] of [[outer,6.05,7.95],[outer+1,5.18,5.95]]){
              const seal=mesh(ring),pos=seal.geometry.attributes.position;
              if(seal.position.distanceTo(boss.position)>.001)throw Error('Seal detached '+ring);
              for(let k=0;k<pos.count;k++){
                const r=Math.hypot(pos.getX(k),pos.getZ(k));
                if(Math.abs(Math.hypot(r-major,pos.getY(k)-y)-.55)>.001)throw Error('Seal profile '+ring);
              }
            }
            let rim=0;
            for(let j=0;j<shell.geometry.attributes.position.count;j++){
              shell.getVertexPosition(j,vertex);
              vertex.applyMatrix4(shell.matrixWorld);
              if((vertex.x-20)*side<0)continue;
              const radius=Math.hypot(vertex.y-boss.position.y,vertex.z-boss.position.z);
              if(radius<4.50)throw Error("Housing blocked "+[id,t,radius]);
              if(Math.abs(radius-4.525)<.01 && Math.abs(vertex.x-mesh(id+10).position.x-side*2.6)<.01)rim++;
            }
            if(rim<8)throw Error("M9 nut off canopy seat "+[id,t,rim]);
          }
        }
      }
      {
        Viewer.open(at(54,0));
        const gap=id=>mesh(id).position.distanceTo(mesh(id).userData.home);
        Viewer.seek(0);
        if(gap(657)<20||gap(658)<20)throw Error("Trim preview");
        for(const slot of [1,2]){
          Viewer.seek((slot+.31)/3);
          const glue=testScene.getObjectByName("trimGlue");
          const [tip,drop,left,right]=glue.children;
          if(!glue.visible||!tip.visible||!left.visible||right.visible||tip.position.x>=0)throw Error("First glue pass");
          Viewer.seek((slot+.47)/3);
          if(!right.visible||tip.position.x<=0||gap(656+slot)<16)throw Error("Second glue pass");
          Viewer.seek((slot+.64)/3);
          if(tip.visible||left.scale.z<4.7||right.scale.z<4.7)throw Error("Trim coverage");
          Viewer.seek((slot+.89)/3);
          if(glue.visible||gap(656+slot)>.001)throw Error("Bonded trim");
        }
        Viewer.seek(.62);
        if(gap(657)>.001||gap(658)<16)throw Error("Trim sequence");
        Viewer.seek(1);
        for(const id of [657,658]){
          const o=mesh(id);
          o.geometry.computeBoundingBox();
          const box=o.geometry.boundingBox;
          if(gap(id)>.001||Math.abs(box.max.z-box.min.z-12)>.001||Math.abs(o.position.x-(id===657?51:-11))>.001)
            throw Error("Trim placement "+id);
        }
      }
      const bounds=id=>new THREE.Box3().setFromObject(mesh(id),true);
      Viewer.open(at(23,1));
      for(const step of [5.62,5.78,6,5.78,6]){
        Viewer.seek(step/6);
        if(Viewer.poseError()>1e-6)throw Error("Belt check before C seated");
        const dir=testCamera.getWorldDirection(new THREE.Vector3());
        if(!!document.querySelector("#space .rodSize[aria-label]")!==(step===6))
          throw Error("Belt clearance marker timing");
        if(step===6){
          const center=new THREE.Vector3(20,-62.78,955.82).project(testCamera);
          if(dir.z>-.9999||Math.hypot(center.x,center.y)>.01)throw Error("Belt gap framing");
        }else if(dir.x<.2)throw Error("Missing rear camera sweep");
      }
      Viewer.open(at(23,0));
      Viewer.seek(0);
      const pulley=[574,575,576,577,578,579].map(id=>mesh(id).position.clone());
      for(const t of [.1,.38,.62,.8,1,.38,0]){
        Viewer.seek(t);
        if(pulley.some((pos,i)=>pos.distanceTo(mesh(574+i).position)>1e-6))
          throw Error("Idler moved during relock");
        if(t===.38 && bounds(580).max.x>=bounds(579).min.x)
          throw Error("Screw A not fully removed");
        if((t>=.8||t===0)&&Viewer.poseError()>1e-6)throw Error("Screw A not seated");
      }
      {
      for(const [part,order] of [[2,[579,576,575,577,578]],[1,[565,573,569,570,571,572]]]){
        Viewer.open(at(23,part));
        for(const t of [0,.07,.21,.35,.58,.71,.83,1,.34,0,1]){
          Viewer.seek(t);
          for(let i=1;i<order.length;i++){
            const a=order[i-1],b=order[i];
            if(b===572){
              if(bounds(a).max.x>bounds(b).max.x-3+.01)throw Error("Bearing past screw head");
              continue;
            }
            if(bounds(a).max.x>bounds(b).min.x+.01)throw Error("Roller stack overlap "+[a,b,t]);
          }
          if(part===1){
            const head=bounds(572).max.x-3;
            for(const [id,slot,offset] of [[571,0,0],[570,1,3],[569,2,5]]){
              const gap=head-offset-bounds(id).max.x;
              if(t*6>=slot+1 ? Math.abs(gap)>.01 : t*6<=slot && gap<12)
                throw Error("Bearing on A "+[id,t,gap]);
            }
          }else{
            for(const id of order)
              if(Math.abs(mesh(id).position.y-mesh(574).position.y)>.01)throw Error("Loose idler spacer "+id);
          }
        }
        if(Viewer.poseError()>1e-6)throw Error("Tail roller assembly pose");
      }
      Viewer.open(at(45,2));
      for(const t of [.8,.88,1,.85,1]){
        Viewer.seek(t);
        if(t<1 && bounds(175).min.x<bounds(597).max.x)throw Error("Latch obstructs tray");
        if(t===1){
          const bore=mesh(597).localToWorld(new THREE.Vector3(11.8,6,305.5));
          const pin=bounds(175).getCenter(new THREE.Vector3());
          if(Math.hypot(pin.y-bore.y,pin.z-bore.z)>.03)throw Error("Tray bore offset");
        }
      }
      for(const [pg,j,servo,bolt,fixings] of [[32,2,29,46,[38,39,40,41]],
          [40,2,161,173,[166,167,168,169]],[46,0,290,299,[300,301,302,303]],
          [47,0,304,313,[314,315,316,317]]]){
        Viewer.open(at(pg,j));Viewer.seek(1);
        const local=id=>mesh(servo).worldToLocal(mesh(id).position.clone());
        if(local(bolt).distanceTo(new THREE.Vector3(-9.65,0,17.7))>.01)throw Error("Spline "+servo);
        for(const id of fixings){
          const v=local(id);
          if(Math.abs(Math.abs(v.x)-24.75)>.05||Math.abs(Math.abs(v.y)-5)>.05)
            throw Error("Servo hole "+id+" "+v.toArray());
        }
      }
      for(const [pg,j,arm,clamp,bolt] of [[32,2,42,45,46],[46,0,295,298,299],[47,0,309,310,313],[40,2,170,null,173]]){
        const row=at(pg,j), count=sequence(row).stages.length;
        Viewer.open(row);
        const offset=id=>mesh(id).position.clone().sub(mesh(id).userData.home);
        for(const step of (clamp?[0,1,1.6,2,2.6,3,4,1,4]:[1,1.6,2,2.6,3])){
          Viewer.seek((count-(clamp?4:3)+step)/count);
          if(mesh(bolt).visible!==(step>=2)||!mesh(arm).visible)
            throw Error("Arm visibility "+pg+" "+step);
          if((step>=2)!==(offset(arm).length()<.001) || (step>=3)!==(offset(bolt).length()<.001))
            throw Error("Arm seating order "+pg+" "+step);
          if(clamp){
            const gap=offset(clamp).sub(offset(arm));
            const expected=step>=1&&step<=3?1.35:0;
            if(Math.abs(gap.y*(pg===47?-1:1)-expected)>.001)
              throw Error("Clamp not travelling with arm "+pg+" "+step);
          }
        }
      }
      Viewer.open(at(18,0));
      for(const t of [0,.19,.4,.5,.54,.58,.76,1,.54,.58]){
        check(t,null,at(18,0));
        const direction=testCamera.getWorldDirection(new THREE.Vector3());
        if(Viewer.poseError()>1e-6)
          throw Error('Factory secured carrier screws must not move');
        if((t===.5 && direction.y>=0)||(t>=.58 && direction.y<.45))
          throw Error('Wrong view of tail lever carrier');
      }
      Viewer.open(at(21,0));
      // During axial travel, each socket must clear the end of its stud.
      for(const t of [.16,.4,.6,.62,.65,1,.55,1]){
        Viewer.seek(t);
        if(testCamera.getWorldDirection(new THREE.Vector3()).x>=0)
          throw Error('Tail shaft insertion viewed from the shaft end');
        if(t<1 && (bounds(552).min.z<=bounds(538).max.z ||
                   bounds(554).max.z>=bounds(532).min.z))
          throw Error('Tail pitch sockets cross ball studs at '+t);
        if(t>=.62 && Math.abs(bounds(524).min.x-4.75)>.01)
          throw Error('Shaft still moving as the sockets engage');
      }
      if(Viewer.poseError()>1e-6)throw Error('Tail pitch final pose');
      Viewer.open(at(21,1));
      const centerX=id=>bounds(id).getCenter(new THREE.Vector3()).x;
      for(const t of [0,.25,.5,.75,.83,.91,1,.3,1]){
        Viewer.seek(t);
        if(mesh(524).visible!==(t>=.5))throw Error('Tail shaft visible out of sequence');
        if(t>=.25 && Math.abs(bounds(559).max.x-bounds(558).min.x)>.01)
          throw Error('Shim away from pulley');
        if(t>=.5 && Math.abs(centerX(559)-10.075)>.01)throw Error('Shim not seated');
        if(t>=.75 && [518,519].some(id=>Math.abs(centerX(id)-centerX(546))>.04))
          throw Error('Lever outside groove at '+t);
      }
      if(Viewer.poseError()>1e-6)throw Error('Tail fit final pose');
      }
      {
      // Sight along the actual through-hole before the pin enters the frame.
      Viewer.open(at(22,0));
      Viewer.seek(.1);
      const pin=mesh(562), direction=testCamera.getWorldDirection(new THREE.Vector3());
      const ray=new THREE.Raycaster(pin.userData.home.clone().addScaledVector(direction,-100),direction);
      if(pin.visible || direction.z>-.9999 || ray.intersectObjects(
        testScene.children.filter(o=>o.visible && o.userData.home),false).length)
        throw Error('Blocked view through shaft and pulley');
      Viewer.seek(.54);
      if(!pin.visible || Math.abs(testCamera.getWorldDirection(direction).y)<.5)
        throw Error('Oblique insertion view missing');
      }
      // Page 22 stays solid until the locking screw has reached the pin.
      for (const i of [0,1]) {
        Viewer.open(at(22,i));
        for (const t of [0,.4,.66,.84,1,.8,.3]) {
          Viewer.seek(t);
          const cut=i===1 && t>=.70 && t<.98;
          if (el('cut').hidden || el('cut').getAttribute('aria-pressed')!==String(cut)
              || !!mesh(558).userData.cap?.visible!==cut) throw Error('Pin review '+i+' '+t);
          if(cut && Viewer.poseError()>1e-6) throw Error('Pin review before seating');
        }
        Viewer.cut();
        Viewer.seek(1);
        if(el('cut').getAttribute('aria-pressed')!=='true') throw Error('Manual pin section');
      }
      Viewer.open(at(20,1));
      Viewer.seek(0);
      if(Viewer.poseError()>1e-6) throw Error('Factory assembled pitch slider');
      Viewer.open(at(20,2));
      const order=[548,549,550,547,551];
      for(const t of [0,.1,.2,.3,.4,.5,.6,.7,.8,.9,.96,1,.31,1]){
        Viewer.seek(t);
        const stage=Math.floor(t*8);
        for(const [id,slot,axis,travel] of [[552,5,'x',20],[554,5,'x',20],[553,6,'z',-18],[555,6,'z',18],[556,7,'y',10],[557,7,'y',-10]]){
          const offset=mesh(id).position[axis]-mesh(id).userData.home[axis];
          const carry=axis==='x'?mesh(551).position.x-mesh(551).userData.home.x:0;
          if(slot!==stage && Math.abs(offset-carry-(slot>stage?travel:0))>.001)
            throw Error('Pitch slider linkage '+id+' at '+t);
        }
        order.forEach((id,i)=>{
          const offset=mesh(id).position.x-mesh(id).userData.home.x;
          if(i<stage ? Math.abs(offset)>.001 : i>stage && Math.abs(offset)<1)
            throw Error('Slider stage order '+id+' at '+t);
        });
        if(bounds(548).max.x>bounds(549).min.x+.001 || bounds(549).max.x>bounds(550).min.x+.001)
          throw Error('Spacer crosses a bearing at '+t);
      }
      Viewer.seek(.6);
      if(mesh(547).userData.thread!==173 || mesh(551).userData.thread!==176 ||
         [548,549,550].some(id=>mesh(id).userData.thread))
        throw Error('Pitch slider sleeve and plate threads');
      const spindleStep=at(11,2);
      Viewer.open(spindleStep);
      for(const [t,id] of [[.1,399],[.6,400]]){
        check(t,id,spindleStep);
        const shaft=mesh(368);
        if(shaft.userData.thread!==105 || mesh(id).userData.thread!==116 ||
           !shaft.userData.cap?.visible)throw Error('Missing sectioned spindle thread '+id);
      }
      // Both halves of the threaded connection remain visible during dosing.
      const pinionStep=at(36,0);
      Viewer.open(pinionStep);
      check(.60,123,pinionStep);
      for(const id of [123,126]){
        const {thread,type}=mesh(id).userData;
        if(!thread || thread!==type)throw Error('Missing pinion thread '+id);
      }
      if(mesh(116).userData.thread || mesh(124).userData.thread)
        throw Error('Unexpected thread on bearing or upper pinion');
      // Project bracket and screw on the bracket's transverse axis.
      // Whenever their vertical spans overlap, the whole shank and head
      // must clear the bracket, including when scrubbing backwards.
      for (const [r,end] of [[at(30,2),1],[at(30,1),.5]]) {
        Viewer.open(r);
        Viewer.seek(end);
        const bracket=mesh(8), bolt=mesh(28), pivot=new THREE.Vector3(8,-94.4,76.5);
        const localPivot=bracket.worldToLocal(pivot.clone());
        let crossings=0;
        for(const u of [...Array.from({length:81},(_,i)=>i/80),.95,.4,.75,.2,1]){
          Viewer.seek(u*end);
          const a=bounds(8),b=bounds(28);
          if (u*end>=.75 || end===.5) {
            if(bracket.localToWorld(localPivot.clone()).distanceTo(pivot)>1e-5)
              throw Error('Mount pivot drift '+u);
          }
          if(b.max.y<a.min.y || b.min.y>a.max.y)continue;
          crossings++;
          const axis=new THREE.Vector3(0,0,1).applyQuaternion(
            bracket.quaternion.clone().multiply(bracket.userData.q.clone().invert()));
          const clearance=Math.abs(b.getCenter(new THREE.Vector3()).sub(pivot).dot(axis));
          if(clearance<8+2.6)throw Error('G crosses mount '+r[0]+' '+u);
        }
        if(!crossings || bracket.quaternion.angleTo(bracket.userData.q)>1e-5)
          throw Error('Mount did not swing back');
      }
      // The spring must finish at the aluminium face, even after seeking backwards.
      Viewer.open(at(30,1));
      for(const t of [.9,.94,1,.92,1]){
        Viewer.seek(t);
        const spring=bounds(10), arm=bounds(9), screw=bounds(11);
        if(!mesh(9).userData.cap?.visible)throw Error('Missing tensioner section');
        const recess=spring.min.x-arm.min.x;
        if(t===1 ? Math.abs(recess)>1e-4 : recess<=0)throw Error('Spring recess '+recess);
        if(spring.max.x>screw.min.x+1e-4 || (t>=.92 && Math.abs(spring.max.x-screw.min.x)>1e-4))
          throw Error('Spring contact '+t);
      }
      Viewer.seek(.25);
      if(mesh(9).userData.cap?.visible)throw Error('Unwanted cut on G');
      // Show the lever pivot, the mounting point and the withdrawn fastener together.
      const lever=at(19,0);
      Viewer.open(lever);
      expand(lever[3]).forEach((id,i)=>{
        for(const u of [.05,.45,.95]){
          Viewer.seek((i+u)/6);
          for(const point of [mesh(516).userData.home,mesh(id).userData.home,mesh(id).position]){
            const v=point.clone().project(testCamera);
            if(Math.max(Math.abs(v.x),Math.abs(v.y))>.97)throw Error('Tail lever framing '+id+' '+v.toArray());
          }
        }
      });
      const gap=id=>mesh(id).position.distanceTo(mesh(id).userData.home);
      for(const [r,grip,part,bore,bladeBore] of [
        [at(10,1),379,386,'10,2','10,0'], [at(19,2),530,533,'4,2','4,0']
      ]){
        Viewer.open(r);
        const race=thrustRaces[r[4]],o=mesh(part);
        const v=o.geometry.attributes.position,pt=new THREE.Vector3();
        const limits=[[Infinity,0],[Infinity,0]];
        for(let i=0;i<v.count;i++){
          pt.fromBufferAttribute(v,i).applyQuaternion(o.userData.q);
          if(Math.abs(pt.z)<race.offset*.75)continue;
          const pair=limits[pt.z*race.towardCentre>0?0:1];
          const d=2*Math.hypot(pt.x,pt.y);
          pair[0]=Math.min(pair[0],d);pair[1]=Math.max(pair[1],d);
        }
        const [[idIn,odIn],[idOut,odOut]]=limits;
        if(!(idIn>idOut && Math.abs(idIn-race.bore)<.001 &&
            Math.abs(idOut-race.bladeBore)<.001))throw Error('Race orientation '+part+JSON.stringify(limits));
        // Raycast the rear leader against the uncut CAD. A projected point on
        // the hidden bore can appear on the nearer washer instead.
        const overlay=$('.rodSize'),ctx=overlay.getContext('2d'),dots=[];
        const arc=ctx.arc;
        ctx.arc=function(x,y,...args){dots.push([x,y]);return arc.call(this,x,y,...args)};
        try{Viewer.seek(0)}finally{ctx.arc=arc}
        const [x,y]=dots[part===386?1:0],ray=new THREE.Raycaster();
        ray.setFromCamera({x:2*x/overlay.clientWidth-1,y:1-2*y/overlay.clientHeight},testCamera);
        const hit=ray.intersectObject(o,false)[0];
        if(!hit||Math.abs(hit.point.z-o.position.z+race.offset)>.15)
          throw Error('Rear washer leader '+part);
        const inserts=part===386?[385,386,387,388]:[531,533,534,535];
        const initialGap=gap(part), count=sequence(r).stages.length;
        for(const t of [0,.37/count,.39/count,.18,.25,1/3,.56,2/3,.75,1,.45,0]){
          Viewer.seek(t);
          const started=gap(part)<initialGap-1e-6;
          if(!!mesh(grip).userData.cap?.visible!==started ||
             $('#cut').getAttribute('aria-pressed')!==String(started))
            throw Error('Grip section must follow thrust bearing movement '+grip+' at '+t);
          for(const id of inserts){
            if(!!mesh(id).userData.cap?.visible !== (started && gap(id)<1e-5))
              throw Error('Only section seated parts '+id+' at '+t);
          }
          const text=$('.rodSize').getAttribute('aria-label');
          if(!text.includes(bore)||!text.includes(bladeBore))throw Error('Bearing labels '+part);
        }
        Viewer.seek(.18);Viewer.cut();Viewer.seek(1);
        if(mesh(grip).userData.cap?.visible)throw Error('Manual section override');
        Viewer.seek(0);Viewer.seek(.18);
        if(!mesh(grip).userData.cap?.visible)throw Error('Automatic section on replay');
      }
      Viewer.open(at(10,1));Viewer.seek(.25);
      if(gap(387)-gap(388)<10)throw Error('Start with washer outside bearing');
      for(const t of [.5,.59,.71]){
        Viewer.seek(t);
        if(Math.abs(gap(388)-gap(387))>1e-6)throw Error('Seat washer before sliding bearing');
      }
      Viewer.open(at(15,3));Viewer.seek(.65);Viewer.cut();
      Viewer.seek(.87);
      if(gap(462)>1e-6||gap(460)<.5||mesh(460).quaternion.angleTo(mesh(460).userData.q)<.1)
        throw Error('Upper ring must turn against stationary lower sleeve');
      if(mesh(460).userData.thread!==137||mesh(462).userData.thread!==139||
         !mesh(460).userData.cap?.visible||!mesh(451).userData.cap?.visible)
        throw Error('Swashplate sleeve threads');
      const guide=at(24,0);
      Viewer.open(guide);
      Viewer.seek(.05);
      if(!mesh(501).visible || [500,502,503,504,505,506,507,592].some(id=>mesh(id).visible)
        || !el("cut").hidden || !$(".rodSize").getAttribute("aria-label").includes("Rahmenende"))
        throw Error('Loose guide orientation');
      const initialAngle=testCamera.quaternion.clone();
      Viewer.seek(1);
      if(initialAngle.angleTo(testCamera.quaternion)>1e-5 || !mesh(500).visible)
        throw Error('Guide inspection angle');
      for(const k of [0,1,1.5,2,2.9,3,4,4.7,5,5.6,6,7,7.6,7.8,8,2,6]){
        check((k+1)/9,null,guide);
        const front=mesh(505),back=mesh(506),tube=mesh(592);
        const assembly=k<7.74;
        if(!!mesh(500).userData.cap?.visible!==assembly||back.visible!==(k>=5)||tube.visible!==assembly)
          throw Error('Jig state '+k);
        if((k===1&&front.position.z>=92.5)||(k===5&&back.position.z<=931.5))
          throw Error('Wrong boom end '+k);
        for(const [nut,screw,seat,tight] of [[505,502,2,4],[506,507,6,7]]){
          if(k>=seat&&gap(nut)>.001)throw Error('Nut moved '+k);
          if(k>=tight&&gap(screw)>.001)throw Error('Screw moved '+k);
        }
        if(assembly){
          const direction=new THREE.Vector3(1,0,0).applyQuaternion(tube.quaternion);
          if(direction.z*(k>=5?1:-1)<.999)throw Error('Rod direction '+k);
        }
      }
      Viewer.seek(1);
      const span=testCamera.right-testCamera.left;
      Viewer.adjust(1.2);
      if(testCamera.right-testCamera.left>=span)throw Error('Guide zoom');
      Viewer.cut();Viewer.seek(1);
      if(!mesh(500).userData.cap?.visible)throw Error('Manual guide section');
      Viewer.cut();
      const rod=at(25,0);
      Viewer.open(rod);
      const applicators=testScene.children.filter(o=>o.name==='tailRodEpoxy');
      if(applicators.length!==2)throw Error('Missing epoxy applicators');
      for(const [sleeve,stud] of [[591,593],[594,595]]){
        check(0,null,rod);
        if(gap(stud)-gap(sleeve)<30)throw Error('Stud must start outside sleeve');
        check(.31,null,rod);
        if(gap(sleeve)<48||Math.abs(gap(sleeve)-gap(stud))>.001)
          throw Error('Seat stud before applying epoxy');
        for(const tool of applicators){
          const [tip,drop,film]=tool.children;
          if(!tool.visible||!tip.visible||tip.position.z>=23||tip.position.z<=18||
             !drop.visible||!film.visible||film.scale.y<1)
            throw Error('Epoxy must enter the sleeve at the stud');
        }
        check(.49,null,rod);
        if(applicators.some(tool=>tool.children[0].visible)||gap(sleeve)>=48||
           gap(sleeve)<1||Math.abs(gap(sleeve)-gap(stud))>.001)
          throw Error('Withdraw applicator before joining sleeve and rod');
      }
      check(.69,null,rod);
      if(applicators.some(tool=>tool.visible))throw Error('Epoxy tool after assembly');
      if(!mesh(592).userData.cap?.visible||!mesh(591).userData.cap?.visible||
         gap(593)>.001||mesh(589).visible||!$('.rodSize').getAttribute('aria-label').includes('12 mm'))
        throw Error('Rod cure stage');
      Viewer.open(at(40,1));Viewer.seek(.4);
      if(gap(179)>.001||gap(180)<20||gap(177)<25)throw Error('Washer before nut');
      Viewer.seek(.8);
      if(gap(180)+gap(177)>.001||gap(178)<25)throw Error('Cover before screw');
      const swash=at(15,2);
      Viewer.open(swash);
      const parts=testScene.children.filter(o=>o.userData.id);
      const ray=new THREE.Raycaster();
      [463,464,466,468,467,469,465].forEach((id,i)=>{
        const stud=parts.find(o=>o.userData.id===id);
        for(const u of [.01,.17,.43,.85,.99]){
          Viewer.seek((i+u)/7);
          const center=stud.geometry.boundingBox.getCenter(new THREE.Vector3())
            .applyMatrix4(stud.matrixWorld).project(testCamera);
          if(Math.max(Math.abs(center.x),Math.abs(center.y))>.65)
            throw Error('Off-center swashplate part '+id+' at '+u);
          ray.setFromCamera(center,testCamera);
          const hit=ray.intersectObjects(parts,false)[0]?.object.userData.id;
          if(hit!==id)throw Error('Swashplate '+id+' hidden by '+hit+' at '+u);
        }
      });
      route();pause();seek(.42);
      return [seen.size,steps.size];
    }""")
    print("CAD targets and operations",result,flush=True)
    assert page.locator(".doseBadge").is_visible()
    page.set_viewport_size({"width": 375, "height": 812})
    page.tap("#classic")
    assert page.evaluate("inkMode&&t===.42&&!$('.doseBadge').hidden")
    page.select_option("#language", "en")
    assert "medium strength" in page.inner_text(".doseBadge")
    assert page.locator("#paper,#drawing").count()==0
    page.tap("#model")
    page.evaluate("seek(.43);play();el('next').click();pause()")
    assert page.evaluate("j===1&&t===0&&$('.doseBadge').hidden")
    page.evaluate("go(13);pause();seek(.06)")
    assert not page.is_visible(".doseBadge") and not page.is_visible(".doseSymbol")
    page.evaluate("go(46);pause();seek(.55)")
    assert page.is_visible("#supply") and page.evaluate("cad")
    page.evaluate("go(28);pause();seek(.8)")
    assert page.is_visible("#supply .lock")
    page.tap("#spares")
    page.wait_for_selector("#rxPins button:visible")
    assert not page.is_visible(".doseBadge")
    assert not errors,errors
    print("Threadlock checks passed",url)
