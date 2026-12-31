// TR731-521, reconstructed from the side and end views on pp. 11–12.
// Visual proportions referenced to the CAD cap (Ø21.1), not a manufacturing drawing.
// Local +Z runs outwards from the seating face to the open end of the handle.
function makeCapTool(T) {
  const tool = new T.Group();
  tool.name = "TR731-521";
  const metal = (color, roughness, metalness = .52) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide });
  const copper = metal(0xe5682c, .25), silver = metal(0xe3ebf2, .22);
  const dark = metal(0x32170f, .64);
  function add(geometry, material) {
    const mesh = new T.Mesh(geometry, material);
    tool.add(mesh);
    return mesh;
  }
  function turn(profile, material) {
    const points = profile.map(([r,z]) => new T.Vector2(r,z));
    add(new T.LatheGeometry(points, 96), material).rotation.x = Math.PI/2;
  }
  const neck = [[0,0],[4.4,0],[4.7,.3]];
  for (let i=1; i<=40; i++) {
    const u = i/40;
    neck.push([4.7 - .24*u + 3.19*u*u, .3 + 22.7*u]);
  }
  turn(neck, copper);
  // The visible grip flat is a chord cut into the cylinder with rounded runouts.
  const body = new T.CylinderGeometry(7.65,7.65,35,128,240,true);
  body.rotateX(Math.PI/2);
  body.translate(0,0,40.5);
  const pos = body.attributes.position;
  for (let i=0; i<pos.count; i++) {
    const edge = Math.max(0, Math.abs(pos.getZ(i)-41.5)-9.7);
    const limit = 6.72 + 2.6 - Math.sqrt(Math.max(0, 2.6**2-edge**2));
    pos.setX(i, Math.min(pos.getX(i),limit));
  }
  body.computeVertexNormals();
  add(body,copper);
  for (const z of [58,62]) {
    turn([[7.65,z],[7.57,z+.08],[7.57,z+.92],[7.65,z+1]], silver);
    turn([[7.65,z+1],[7.65,z+4]], copper);
  }
  turn([[7.65,66],[7.34,66.32],[6.15,66.32],[5.84,66]], copper);
  turn([[5.84,66],[5.84,43],[0,43]], dark);
  // Single start M3 coarse thread. The same pitch drives the relative travel.
  const pitch = .5, turns = 4, depth = pitch*turns;
  turn([[1.22,0],[1.22,-depth],[1.12,-depth-.1],[0,-depth-.1]], copper);
  const vertices=[], indices=[];
  for (let i=0; i<=turns*64; i++) {
    const a = i*Math.PI/32;
    for (const [r,h] of [[1.21,-.21],[1.5,-.035],[1.5,.035],[1.21,.21]]) {
      vertices.push(r*Math.cos(a),r*Math.sin(a),Math.max(-depth,Math.min(0,pitch*i/64-depth+h)));
    }
    for (let k=i*4; i && k<i*4+3; k++) indices.push(k-4,k,k+1,k-4,k+1,k-3);
  }
  const thread = new T.BufferGeometry();
  thread.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
  thread.setIndex(indices);
  thread.computeVertexNormals();
  add(thread,copper);

  // Absolute poses keep scrubbing, pause and reverse travel mechanically identical.
  tool.place = (side, face, gap) => {
    tool.position.set(20,99,side*(face+gap));
    tool.rotation.set(0,side<0 ? Math.PI : 0,Math.min(depth,gap)*2*Math.PI/pitch + (side<0 ? Math.PI : 0),"YXZ");
  };
  tool.motion = (step, remove, pieces, ease) => {
    // Negative steps precede tool engagement. Sweep over the head to see
    // each pin from its own side, then align with the first socket.
    if (step < 0) {
      tool.visible = false;
      const zoom = ease((step + 1.91)/.33);
      const across = ease((step + 1.04)/.46);
      const wide = Math.sin(Math.PI * across);
      const align = ease((step + .1)/.1);
      tool.frame = [20,99 + 14*zoom*(1-align),
        65.25*zoom*(2*across-1) + 19.85*align,
        308 - 236*zoom + 236*wide + 65*align];
      return [1.32 + zoom*(4.36-1.32) - 2.89*across - .33*align,
        .25 + .13*zoom + .95*wide - .26*align];
    }
    const first = step<3, side = first ? 1 : -1;
    const u = step-(first ? 0 : 3);
    const stroke = ease((u-1.07)/.86);
    const offset = 42*(remove ? stroke : 1-stroke);
    const approach = ease((u-.14)/.32), engage = ease((u-.48)/.5);
    const release = ease((u-2.02)/.51), retreat = ease((u-2.53)/.33);
    const prepared = first && !remove;
    const gap = depth*(1-engage+release)+(prepared ? 7 : 89)*(1-approach)+89*retreat;
    for (const s of [-1,1]) {
      const away = s===side ? offset : (first !== remove ? 42 : 0);
      for (const id of s<0 ? [403,404] : [401,402]) pieces.get(id).position.z += s*away;
    }
    tool.visible = (prepared || u>.14) && u<2.86;
    tool.place(side,68.1+offset,gap);
    // Follow each socket in profile while the thread is exposed. Move across
    // the full head only after the tool has cleared the first grip.
    const pan = ease((step-2.71)/.58);
    const wide = 1-ease(Math.abs(step-3)/.31);
    const macro = ease((u-.24)/.17)-ease((u-.66)/.36)
      + ease((u-1.93)/.33)-ease((u-2.59)/.18);
    const span = 137 + 145*wide - 103*macro;
    const centre = 68.1 + offset + 17 - 14*macro;
    tool.frame = [20,99,(1-2*pan)*centre,span];
    return [Math.PI/2 + (.43-.48*macro)*(2*pan-1), .12+.2*wide-.09*macro];
  };
  return tool;
}
