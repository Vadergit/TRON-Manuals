// TR731-520 visual proportions from the manual. World coordinates in mm.
// 408 and 410 share the axis of the ports through grip 379 at bearing 386.
function makeGreaseDemo(T, ease) {
  const group = new T.Group(), syringe = new T.Group(), piston = new T.Group();
  group.name = "TR731-520";
  syringe.name = "Grease syringe";
  piston.name = "Syringe piston";
  group.position.set(20, 99, -51.1);
  group.add(syringe);
  syringe.add(piston);
  const metal = (color, metalness = .55, roughness = .28) =>
    new T.MeshStandardMaterial({color, metalness, roughness, side:T.DoubleSide});
  const steel = metal(0xd7e1ea), barrel = metal(0x243142,.35), black = metal(0x111823,.15);
  const grease = metal(0x007ab7,.12,.2);
  grease.emissive.setHex(0x003352);
  function mesh(parent, geometry, material, y=0) {
    const part = new T.Mesh(geometry, material);
    part.position.y = y;
    parent.add(part);
    return part;
  }
  function lathe(parent, material, points) {
    return mesh(parent, new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),64),material);
  }
  lathe(syringe,steel,[[.55,0],[1.35,0],[1.55,.4],[1.55,8],[2.4,8.8],[2.4,10],[6,10],[6.4,10.5],[6.4,14],[6,14.4],[0,14.4]]);
  lathe(syringe,barrel,[[0,14],[6.2,14],[6.4,14.4],[6.4,54],[6,54.4],[0,54.4]]);
  lathe(syringe,steel,[[0,54],[6.5,54],[6.5,55],[13.4,55],[14,55.6],[14,57],[13.4,57.6],[4,57.6],[4,59],[0,59]]);
  lathe(piston,steel,[[0,35],[1.8,35],[1.8,83],[3.4,83],[3.4,85],[10,85],[10.6,85.6],[10.6,87],[10,87.6],[0,87.6]]);
  mesh(piston,new T.CylinderGeometry(9.8,9.8,.6,64),black,87.8);
  // Illustrate the grease path in the exposed race, not a calibrated dose.
  const inlet = mesh(group,new T.CylinderGeometry(.77,.77,1,32),grease);
  const outlet = mesh(group,inlet.geometry,grease);
  const bead = mesh(group,new T.SphereGeometry(1,32,24),grease);
  bead.name = "Grease outlet";
  // Full annular cavity between the two race faces (2.6 mm).
  // Grow a fill front from the port, around the spindle, then down to the exit.
  const chamber = new T.Shape();
  chamber.absarc(0,0,10.54,0,2*Math.PI,false);
  const bore = new T.Path();
  bore.absarc(0,0,5.06,0,2*Math.PI,true);
  chamber.holes.push(bore);
  const flooded = new T.ShaderMaterial({
    transparent:true, depthWrite:false, side:T.FrontSide,
    uniforms:{level:{value:0}},
    vertexShader:`
      varying vec3 point;
      void main(){
        point=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 point;
      uniform float level;
      void main(){
        float radius=length(point.xy);
        float distanceFromTop=acos(clamp(point.y/radius,-1.,1.))/3.141593;
        float across=(10.54-radius)/5.48;
        float threshold=.64*distanceFromTop+.31*across+.04*pow(abs(point.z)/1.3,2.);
        // Flow around the outer rim, over the step and into the radial race.
        if(point.z < -1.301){
          float axial=clamp((-point.z-1.3)/8.7,0.,1.);
          float inward=point.z < -4.999 ? (9.25-radius)/2. : (10.55-radius)/1.55;
          threshold=.08+.48*distanceFromTop+.32*axial+.10*clamp(inward,0.,1.);
        }
        float fill=smoothstep(threshold,threshold+.018,level);
        float shine=1.-smoothstep(.0,.12,abs(point.z-.66));
        vec3 colour=mix(vec3(.01,.38,.68),vec3(.02,.82,.96),1.-min(abs(point.z)/1.3,1.));
        if(point.z < -1.301){
          float mid=point.z < -4.999 ? 8.25 : 9.775;
          colour=mix(vec3(.01,.45,.72),vec3(.02,.82,.96),1.-min(abs(radius-mid),1.));
        }
        gl_FragColor=vec4(colour+.13*shine,fill*.66);
      }`,
  });
  const volume = mesh(group,new T.ExtrudeGeometry(chamber,{
    depth:2.6,bevelEnabled:false,curveSegments:64,
  }).translate(0,0,-1.3),flooded);
  volume.name = "Grease chamber";
  // Match the section through grip 379. Only the rear half of these
  // cavities remains visible. Dimensions are relative to bearing 386.
  function sectionFill(name, inner, outer, start, end) {
    const ring = new T.Shape();
    ring.absarc(0,0,outer,Math.PI/2,3*Math.PI/2,false);
    ring.absarc(0,0,inner,3*Math.PI/2,Math.PI/2,true);
    ring.closePath();
    const geometry = new T.ExtrudeGeometry(ring,{
      depth:end-start, bevelEnabled:false, curveSegments:64,
    }).translate(0,0,-end);
    const part = mesh(volume, geometry, flooded);
    part.name = name;
  }
  sectionFill("Thrust race clearance",10.4,10.55,1.3,3.5);
  sectionFill("Stepped spacer cavity",9,10.55,3.5,5);
  sectionFill("Outer radial bearing",7.25,9.25,5,10);
  group.motion = t => {
    const u = t*3;
    const approach = ease((u-.16)/.66), withdraw = ease((u-2.2)/.52);
    const close = ease((u-1.0)/.38)-ease((u-2.35)/.62);
    const flow = ease((u-1.16)/.84);
    syringe.position.y = 13.5 + 14*(1-approach) + 85*withdraw;
    syringe.visible = withdraw < 1;
    piston.position.y = -8*ease((u-1)/.26)-16*flow;
    const fill = ease(flow/.16), drain = ease((flow-.78)/.14);
    inlet.visible = fill>0;
    inlet.scale.y = 3.02*fill;
    inlet.position.y = 13.5-inlet.scale.y/2;
    flooded.uniforms.level.value = Math.max(0,(flow-.16)/.60)*1.02;
    volume.visible = flow>.16;
    outlet.visible = drain>0;
    outlet.scale.y = 3.02*drain;
    outlet.position.y = -10.48-outlet.scale.y/2;
    const drop = ease((flow-.91)/.09)*(1-ease((u-2.57)/.29));
    bead.visible = drop>0;
    bead.scale.set(1.65*drop,2.15*drop,1.65*drop);
    bead.position.y = -13.5-1.3*drop;
    const centre = 144-8*approach-37*withdraw;
    group.frame = [20, centre*(1-close)+99*close, -51.1, (162-54*withdraw)*(1-close)+39*close];
    return [1.19+(Math.PI/2-1.19)*close,.26*(1-close)];
  };
  return group;
}
