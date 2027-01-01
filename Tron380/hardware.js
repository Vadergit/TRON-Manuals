// Material classes and the studio reflection map follow elite/view.js.
function workshopFinish(t) {
  const steel = [
    1, 3, 5, 8, 12, 13, 15, 18, 20, 23, 24, 26, 28, 30, 31, 34, 35, 40, 43, 45,
    46, 47, 48, 49, 50, 51, 55, 57, 58, 60, 61, 63, 64, 65, 66, 67, 68, 69, 70,
    71, 73, 75, 76, 82, 83, 85, 86, 87, 88, 93, 102, 103, 108, 109, 110, 111,
    112, 113, 114, 115, 116, 117, 118, 120, 122, 124, 125, 133, 134, 141, 142,
  ];
  const k = steel.includes(t)
    ? 1
    : [9, 16, 17, 41, 89, 96, 129, 132, 140].includes(t)
      ? 2
      : [54].includes(t)
        ? 3
        : [32, 36, 38, 77, 84].includes(t)
          ? 4
          : [
                10, 19, 21, 42, 53, 56, 80, 92, 95, 99, 100, 101, 104, 105, 106,
                107, 119, 121, 123, 126, 130, 135, 137, 138,
              ].includes(t)
            ? 5
            : 0;
  if ([79, 91, 143].includes(t))
    return new THREE.MeshPhongMaterial({
      color: 0xffffff,
      specular: 0x323438,
      shininess: 42,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
  const c = [97, 98, 131].includes(t)
    ? 0xf5f7fc
    : t === 127
      ? 0xffb300
      : [0x4e5867, 0xced8e3, 0x27303b, 0xb59764, 0xb5bfce, 0x171c23][k];
  return new THREE.MeshStandardMaterial({
    color: c,
    metalness:
      t === 131 || t === 127 ? 0.06 : k === 1 ? 0.81 : k === 2 ? 0.21 : 0.56,
    roughness: k === 1 ? 0.28 : 0.39,
    side: THREE.DoubleSide,
  });
}
function studio(T, scene, renderer) {
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.79;
  scene.add(new T.HemisphereLight(0xe5efff, 0xb2a18e, 1.15));
  for (let [x, y, z, c, p] of [
    [-5, 9, 4, 0xfff8ed, 2.15],
    [3, 3, -5, 0xdfeeff, 2.8],
    [4, 1, 6, 0xe6efff, 0.72],
  ]) {
    const l = new T.DirectionalLight(c, p);
    l.position.set(x, y, z);
    scene.add(l);
    if (x < 0) {
      l.castShadow = true;
      l.shadow.mapSize.set(1024, 1024);
      Object.assign(l.shadow.camera, { near: 1, far: 500 });
      l.shadow.bias = -0.00025;
      l.position.multiplyScalar(18);
      scene.keyLight = l;
    }
  }
  renderer.shadowMap.enabled = false;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  // Rectangular studio panels in a generated high-dynamic-range reflection map.
  const W = 512,
    H = 256,
    data = new Float32Array(W * H * 4);
  for (let i = 0; i < W; i++)
    for (let j = 0; j < H; j++) {
      const u = i / W,
        v = j / H;
      let L = 0.028 + 0.14 * v;
      if (v < 0.31) L = 0.18;
      if (v > 0.67) L = 0.8;
      if (v > 0.76 && v < 0.85) L = 4.4;
      if (
        v > 0.31 &&
        v < 0.66 &&
        ((u > 0.1 && u < 0.22) ||
          (u > 0.59 && u < 0.63) ||
          (u > 0.83 && u < 0.93))
      )
        L = 4.5;
      if (v > 0.49 && v < 0.52) L *= 0.23;
      data.set([L * 0.94, L, L * 1.08, 1], 4 * (j * W + i));
    }
  const tex = new T.DataTexture(data, W, H, T.RGBAFormat, T.FloatType);
  tex.mapping = T.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  const gen = new T.PMREMGenerator(renderer);
  scene.environment = gen.fromEquirectangular(tex).texture;
  gen.dispose();
  tex.dispose();
}
// Standard cable-end housing. The STEP's tabbed panel connector is not rendered.
function plug(T, mesh) {
  const outline = new T.Shape();
  outline.moveTo(-7.8, -4.1);
  for (const [x, y] of [
    [7.8, -4.1],
    [7.8, 2],
    [5.7, 4.1],
    [-5.7, 4.1],
    [-7.8, 2],
    [-7.8, -4.1],
  ])
    outline.lineTo(x, y);
  for (const z of [-3.6, 3.6]) {
    const h = new T.Path();
    h.absarc(z, 0, 2.24, 0, 2 * Math.PI, true);
    outline.holes.push(h);
  }
  mesh.geometry = new T.ExtrudeGeometry(outline, {
    depth: 15,
    bevelThickness: 0.34,
    bevelSize: 0.23,
    bevelSegments: 3,
  });
  mesh.geometry.translate(0, 0, -7.5);
  mesh.geometry.computeBoundingBox();
  mesh.position.set(-173, -47, 0);
  mesh.rotation.set(0, -Math.PI / 2, 0.04);
  for (const z of [-3.6, 3.6]) {
    const pin = new T.Mesh(
      new T.CylinderGeometry(1.95, 1.95, 10, 32, 1, true),
      new T.MeshStandardMaterial({
        color: 0xf1ba43,
        metalness: 0.7,
        side: T.DoubleSide,
      }),
    );
    pin.rotation.x = Math.PI / 2;
    pin.position.set(z, 0, 1);
    mesh.add(pin);
  }
  for (const z of [-6, -4]) {
    const rib = new T.Mesh(new T.BoxGeometry(16.8, 8.7, 0.85), mesh.material);
    rib.position.z = z;
    mesh.add(rib);
  }
}
// Reuse the Elite Flybarless housing, pad, LED strip, pin array and decal.
function flightController(T, root) {
  const group = (parent, x, y, z) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const fc = group(root, 81, -42.75, 0);
  fc.rotation.y = Math.PI / 2; // Header faces the tail.
  const blue = 0x006bb4,
    black = 0x151e2c,
    silver = 0xbac4cf;
  function mesh(parent, geometry, color, x, y, z) {
    const m = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ color, metalness: 0.25, roughness: 0.45 }),
    );
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function box(p, c, x, y, z, w, h, d) {
    return mesh(p, new T.BoxGeometry(w, h, d), c, x, y, z);
  }
  function shell(p, c, y, w, h, d) {
    const shape = new T.Shape(),
      a = w / 2,
      b = d / 2,
      r = 1.4;
    shape.moveTo(-a + r, -b);
    for (const [x, z] of [
      [a - r, -b],
      [a, -b + r],
      [a, b - r],
      [a - r, b],
      [-a + r, b],
      [-a, b - r],
      [-a, -b + r],
      [-a + r, -b],
    ])
      shape.lineTo(x, z);
    mesh(
      p,
      new T.ExtrudeGeometry(shape, {
        depth: h - 0.6,
        bevelThickness: 0.3,
        bevelSize: 0.3,
        bevelSegments: 2,
      }),
      c,
      0,
      y + 0.3,
      0,
    ).rotation.x = -Math.PI / 2;
  }
  box(fc, black, 0, -0.5, 0, 24, 1, 42);
  shell(fc, black, 0, 25.9, 1.6, 44.1);
  shell(fc, blue, 1.6, 25.9, 12.7, 44.1);
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 864;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.rotate(-Math.PI / 2);
  ctx.font = "italic bold 62px Arial";
  ctx.fillText("Flybarless", -610, 274);
  ctx.font = "italic bold 39px Arial";
  ctx.fillText("FBL", -580, 96);
  ctx.font = "bold 27px Arial";

  const decal = new T.Mesh(
    new T.PlaneGeometry(26, 44),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(cv),
      transparent: true,
      depthWrite: false,
    }),
  );
  decal.rotation.x = -Math.PI / 2;
  decal.position.y = 14.34;
  fc.add(decal);
  // Slots in the actual TRON 3.8 header are spaced across the tail-facing edge.
  let last = "";
  root.userData.labelPorts = () => {
    const codes = [0, 1, 2, 3, 4].map(Wiring.port);
    if (last === codes.join("/")) return;
    last = codes.join("/");
    ctx.clearRect(-864, 0, 182, 512);
    codes.forEach((name, i) =>
      ctx.fillText(name, -838, 265 + 50 * headerSlots[i], 145),
    );
    decal.material.map.needsUpdate = true;
  };
  box(fc, silver, 0, 14.32, -18, 10, 0.16, 4);
  box(fc, black, 0, 14.44, -18, 9, 0.15, 3);
  for (const x of [-6, 6]) box(fc, black, x, 7, -23, 2, 2, 2);
  for (const x of [-11, 11])
    for (const z of [-20, 20])
      mesh(
        fc,
        new T.CylinderGeometry(0.84, 0.84, 0.3, 12),
        silver,
        x,
        14.32,
        z,
      );
  for (let i = 0; i < 4; i++)
    box(fc, i === 2 ? 0x70ffaf : black, 9, 14.34, -16 + i * 6, 1, 0.14, 3);
  box(fc, black, 0, 7, 22.5, 24, 9, 1);
  for (let i = 0; i < 9; i++)
    for (let k = -1; k <= 1; k++)
      box(fc, 0xeeb753, (i - 4) * 2.54, 7 + k * 2.54, 26, 0.65, 0.65, 6);
}
// STEP gives a straight Ø3/2 x 463 tube. Keep both bonded ends coaxial,
// and bring its centreline through the actual bore of the guide.
function bendPushrod(T, pieces) {
  const rod = pieces.get(170),
    guide = pieces.get(147);
  const eye = rod.worldToLocal(guide.localToWorld(new T.Vector3(-2, -18, 0)));
  const rings = 260,
    sides = 48,
    verts = [],
    idx = [];
  const start = 22,
    stop = 463 - start;
  for (let i = 0; i <= rings; i++) {
    const z = (i * 463) / rings;
    const u =
      z < eye.z
        ? T.MathUtils.smoothstep(z, start, eye.z)
        : 1 - T.MathUtils.smoothstep(z, eye.z, stop);
    for (const r of [1.5, 1])
      for (let j = 0; j < sides; j++) {
        const a = (j * Math.PI * 2) / sides;
        verts.push(u * eye.x + r * Math.cos(a), u * eye.y + r * Math.sin(a), z);
      }
  }
  for (let i = 0; i <= rings; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * 2 * sides + j,
        b = i * 2 * sides + ((j + 1) % sides),
        c = a + sides,
        d = b + sides,
        e = a + 2 * sides,
        f = b + 2 * sides;
      if (i < rings)
        idx.push(a, b, e, b, f, e, c, e + sides, d, d, e + sides, f + sides);
      if (!i) idx.push(a, c, b, b, c, d);
      if (i === rings) idx.push(a, b, c, b, d, c);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  geo.setIndex(idx);
  geo.computeBoundingBox();
  geo.computeVertexNormals();
  rod.userData.straight = rod.geometry;
  rod.geometry = geo;
  // Keep the free end clear of the Mini ball while feeding and tensioning
  // the belt. Bonded portions translate as one, the guide bore stays fixed.
  const pos = geo.attributes.position;
  const home = pos.array.slice();
  const side = new T.Vector3(0, 0, 1).applyQuaternion(
    rod.quaternion.clone().invert(),
  );
  let previous = 0,
    prevRear = 0,
    prevZ = 0;
  const below = new T.Vector3(0, -1, 0).applyQuaternion(
    rod.quaternion.clone().invert(),
  );
  rod.userData.clearSocket = (distance) => rod.userData.tailFlex(distance, 0);
  rod.userData.tailFlex = (distance, rear, rearZ = 0) => {
    if (distance === previous && rear === prevRear && rearZ === prevZ) return;
    prevZ = rearZ;
    previous = distance;
    prevRear = rear;
    for (let j = 0; j <= rings; j++) {
      const d = (j * 463) / rings;
      const dz =
        distance * (1 - T.MathUtils.smoothstep(d, start, eye.z - 12)) +
        rearZ * T.MathUtils.smoothstep(d, eye.z + 12, stop);
      const dy = rear * T.MathUtils.smoothstep(d, eye.z + 12, stop);
      for (let k = j * 2 * sides; k < (j + 1) * 2 * sides; k++)
        pos.setXYZ(
          k,
          home[3 * k] + dz * side.x + dy * below.x,
          home[3 * k + 1] + dz * side.y + dy * below.y,
          home[3 * k + 2] + dz * side.z + dy * below.z,
        );
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
  };
}
// Elite/wiring.js uses a colour per function, independent of pin polarity.
const headerSlots = [-3, -1, 1, 3, 0];
const harnessColour = {
  263: 0x0056a6,
  24: 0xffcb20,
  265: 0xea5900,
  85: 0xb6b6b6,
  174: 0xb6b6b6,
  42: 0x262626,
};
function fittings(T, scene, pieces, latch, driveCAD) {
  const root = new T.Group();
  scene.add(root);
  const group = () => {
    const g = new T.Group();
    root.add(g);
    return g;
  };
  // Secondary restraint, following the inclination of the ESC tray.
  const escStrap = group();
  const web = new T.MeshStandardMaterial({ color: 0x1e2935, roughness: 0.95 });
  for (const [y, z, h, d] of [
    [14, 0, 0.82, 39.4],
    [-12.3, 0, 0.82, 39.4],
    [0.85, 19.35, 26, 0.8],
    [0.85, -19.35, 26, 0.8],
  ]) {
    const band = new T.Mesh(new T.BoxGeometry(7, h, d), web);
    band.position.set(0, y, z);
    escStrap.add(band);
  }
  escStrap.rotation.z = Math.PI / 18;
  const fbl = group(),
    motor = group(),
    power = group(),
    phases = group();
  flightController(T, fbl);
  const mat = (color) =>
    new T.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.32 });
  // Product-3220 (IGES) and TRON 3.8 Motor Gear 18T (STEP), native mm.
  // Project both shaft axes onto Y and clock the four motor holes to #28.
  const driveParts = driveCAD.map((geo, i) => {
    const m = mat(
      [
        0x303846, 0x212a35, 0x475261, 0xc16a2f, 0xb0bac7, 0xb6c4d5, 0x76869a,
        0x343c48,
      ][i],
    );
    if (i < 3) m.side = T.DoubleSide;
    const o = new T.Mesh(geo, m);
    o.name = [
      "3220 cap",
      "3220 bell",
      "3220 base",
      "3220 stator",
      "3220 bearings",
      "3220 shaft",
      "18T",
      "18T ring",
    ][i];
    o.rotation.x = i < 6 ? Math.PI / 2 : -Math.PI / 2;
    o.rotateOnWorldAxis(new T.Vector3(0, 1, 0), i < 6 ? Math.PI / 4 : Math.PI + 0.107765);
    o.position.set(-49.3, i < 6 ? 4 : -51.25, 0);
    motor.add(o);
    return o;
  });
  // Supplemental M3 × 4 in the radial bore of the STEP collar (local −X).
  // Keep both ends in the same mesh as the thread. The Elite applicator
  // renders the fastener geometry separately from the assembly hierarchy.
  function setScrewBody(length) {
    const h = length / 2, bevel = .29, rim = 1.5 - bevel;
    const outer = (top,bottom,height,z) =>
      new T.CylinderGeometry(top,bottom,height,60,1,true)
        .rotateX(Math.PI/2).translate(0,0,z).toNonIndexed();
    const barrel = outer(1.5,1.5,length-2*bevel,0);
    const face = new T.Shape(), socket = new T.Path();
    face.absarc(0,0,rim,0,2*Math.PI,false);
    for (let j=0;j<=6;j++) {
      const angle = -j*Math.PI/3;
      socket[j ? "lineTo" : "moveTo"](.866*Math.cos(angle),.866*Math.sin(angle));
    }
    face.holes.push(socket);
    const walls = new T.ExtrudeGeometry(new T.Shape(socket.getPoints().slice(0,6)),
      {depth:1.35,bevelEnabled:false}).translate(0,0,h-1.35);
    // Reverse the six walls and floor so the hex socket is recessed and closed.
    const pos = walls.attributes.position, inside = [];
    for (let i=0;i<pos.count;i+=3) {
      if ([0,1,2].every(j=>pos.getZ(i+j)>h-.001)) continue;
      for (const j of [0,2,1]) inside.push(pos.getX(i+j),pos.getY(i+j),pos.getZ(i+j));
    }
    const cavity = new T.BufferGeometry();
    cavity.setAttribute("position",new T.Float32BufferAttribute(inside,3));
    cavity.computeVertexNormals();
    const surfaces = [barrel,outer(rim,1.5,bevel,h-bevel/2),
      outer(1.5,rim,bevel,-h+bevel/2),
      new T.CircleGeometry(rim,60).rotateY(Math.PI).translate(0,0,-h).toNonIndexed(),
      new T.ShapeGeometry(face,30).translate(0,0,h).toNonIndexed(),cavity];
    const geo = new T.BufferGeometry();
    for (const key of ["position","normal"])
      geo.setAttribute(key,new T.Float32BufferAttribute(surfaces.flatMap(g=>Array.from(g.attributes[key].array)),3));
    ThreadForm.prepare(geo,[[3,length,[0,0,0],[0,0,1],[0,barrel.attributes.position.count],0]]);
    geo.computeBoundingBox();
    return geo;
  }
  const setBolt = new T.Mesh(setScrewBody(4), mat(0x475462));
  setBolt.userData.illustratedDiameter = 3;
  setBolt.name = "M3 × 4";
  ThreadForm.attach(setBolt);
  driveParts[7].add(setBolt);
  const studBody = setScrewBody(12);
  const studs = [1,-1].map(()=>{
    const o = new T.Mesh(studBody,mat(0x8194ab));
    o.userData.illustratedDiameter = 3;
    o.userData.id = 176;
    o.name = "M3 × 12";
    ThreadForm.attach(o);
    root.add(o);
    return o;
  });
  const routes = [],
    flexible = [];
  // As in the Elite view, move the three short ESC ends with the controller.
  // Share the original path at the join so the installed route stays unchanged.
  const escEnds = new T.Group();
  phases.add(escEnds);
  function followEsc(mesh, weight, atMotor = false) {
    const pos = mesh.geometry.attributes.position;
    const home = pos.array.slice(),
      gain = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) gain[i] = weight(i, pos);
    mesh.frustumCulled = false;
    const slide = atMotor ? new Float32Array(pos.count) : null;
    if (slide) {
      for (let i = 0; i < pos.count; i++)
        slide[i] = T.MathUtils.smoothstep(pos.getX(i), -71, -68.5);
    }
    flexible.push({ pos, home, gain, slide });
  }
  let lastLift = 0, lastSlide = 0;
  function liftEsc(dy, dx) {
    if (dy === lastLift && dx === lastSlide) return;
    lastSlide = dx;
    lastLift = dy;
    for (const { pos, home, gain, slide } of flexible) {
      for (let i = 0; i < pos.count; i++) {
        pos.setY(i, home[i * 3 + 1] + gain[i] * dy);
        if (slide) pos.setX(i, home[i * 3] + slide[i] * dx);
      }
      pos.needsUpdate = true;
    }
  }
  function cable(g, nodes, r, c) {
    const curve = new T.CatmullRomCurve3(nodes.map((p) => new T.Vector3(...p)));
    const m = new T.Mesh(
      new T.TubeGeometry(
        curve,
        T.MathUtils.clamp(nodes.length * 12, 60, 360),
        r,
        10,
        false,
      ),
      mat(c),
    );
    g.add(m);
    if (g === phases) {
      const geo = m.geometry;
      const rings = geo.parameters.tubularSegments, sides = geo.parameters.radialSegments;
      const at = u => curve.getPointAt(u);
      let j = 1;
      while (j < rings && at(j/rings).y > -40) j++;
      const split = j * sides * 6;
      const end = new T.Mesh(geo.clone(),m.material);
      end.geometry.setDrawRange(0,split);
      escEnds.add(end);
      geo.setDrawRange(split,geo.index.count-split);
      const tip = new T.Mesh(new T.CylinderGeometry(r+.18,r+.18,2.6,16),mat(0x222632));
      const a=at((j-5)/rings),b=at(j/rings);
      tip.position.lerpVectors(a,b,.5);
      tip.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
      escEnds.add(tip);
      followEsc(m, () => 0, true);
    }
    if (g.name === "42")
      followEsc(m, (i, p) => 1 - T.MathUtils.smoothstep(p.getX(i), -125, -76));
    routes.push({
      name: g.name,
      r,
      path: curve.getPoints(320).map((p) => p.toArray()),
    });
    return m;
  }
  power.name = "XT60";
  phases.name = "UVW";
  // Socket centres in local coordinates of the rotated HW housing.
  const socket = (...xyz) =>
    pieces
      .get(42)
      .localToWorld(new T.Vector3(...xyz))
      .toArray();
  for (const side of [-1, 1])
    cable(
      power,
      [
        socket(-28.5, -side * 11.5, -2.8),
        [-145, -34, side * 11.5],
        [-150, -39, side * 10.6],
        [-154, -44, side * 7],
        [-160, -47, side * 3.6],
        [-167, -47, side * 3.6],
      ],
      1.85,
      side < 0 ? 0xe1301a : 0x151b24,
    );
  // Fan the three unequally spaced sockets into equal parallel lanes about Z=0.
  for (let i = -1; i <= 1; i++) {
    const z = i * 4.4,
      exit = [-11.5, 3, 11.5][i + 1];
    cable(
      phases,
      [
        socket(28.3, -exit, -3.5),
        [-76, -23.1, exit],
        [-73.5, -27, 0.75 * exit],
        [-73.7, -36, z],
        [-76, -43, z],
        [-83, -46.9, z],
        [-88, -47.8, z],
        [-91, -51, z],
        [-88, -54.4, z],
        [-82, -54.8, z],
        [-73, -51.8, z],
        [-70.7, -48, z],
        // Turn into the offset side window in the stationary motor base.
        [-70.7, -40, z - 0.8],
        [-70.5, -35.4, z - 2.4],
        [-69.6, -33.1, z - 3.2],
        [-67.7, -32.1, z - 3.4],
        [-63.5, -32.1, z - 3.4],
      ],
      1.38,
      0xe76507,
    );
  }
  const leads = [];
  // Recess centres on the narrow walls, in local STEP coordinates.
  // The long edge runs along local Y. Mini has a shallow 0.5 mm slit.
  const slots = {
    24: [20.85642, -10.02188, -10.39995],
    174: [20.85642, -10.02188, -10.39995],
    265: [-51.5, 0, -16.1],
    263: [-51.5, 0, -16.1],
    85: [-1.2, -6.3, -12.15],
  };
  function lead(id, channel, points) {
    const servo = slots[id] && pieces.get(id);
    const width = new T.Vector3(0, 1, 0);
    if (servo) {
      const origin = servo.localToWorld(new T.Vector3(...slots[id]));
      const normal = new T.Vector3(
        [263, 265].includes(id) ? 1 : -1,
        0,
        0,
      ).applyQuaternion(servo.quaternion);
      width.applyQuaternion(servo.quaternion);
      // Start inside the relief and leave normal to its face before bending.
      points = [-0.3, 0, 1.4, 2.7]
        .map((d) => origin.clone().addScaledVector(normal, d).toArray())
        .concat(points);
    }
    const slot = headerSlots[channel];
    const c = harnessColour[id];
    const g = group();
    g.name = String(id);
    const z = -2.54 * slot;
    const p = [...points, [118, -35.75, z], [109, -35.75, z]];
    // As on the Elite, transport the ribbon frame around each bend. Projecting
    // the conductors onto a fixed vertical axis would merge them in the loop.
    const path = new T.CatmullRomCurve3(
      p.map((point) => new T.Vector3(...point)),
    );
    path.arcLengthDivisions = 1100;
    const n = 320,
      frames = path.computeFrenetFrames(n, false),
      centres = path.getSpacedPoints(n);
    const vertical = (k) =>
      Math.atan2(frames.binormals[k].y, frames.normals[k].y);
    const start = Math.atan2(
        width.dot(frames.binormals[0]),
        width.dot(frames.normals[0]),
      ),
      delta = vertical(n) - start,
      roll = Math.atan2(Math.sin(delta), Math.cos(delta));
    for (let i = -1; i <= 1; i++) {
      const nodes = centres.map((point, k) => {
        const a = start + roll * T.MathUtils.smoothstep(k, 0, n * 0.67);
        const spacing =
          i * (0.93 + 1.61 * T.MathUtils.smoothstep(k, n - 10, n));
        return point
          .clone()
          .addScaledVector(frames.normals[k], spacing * Math.cos(a))
          .addScaledVector(frames.binormals[k], spacing * Math.sin(a))
          .toArray();
      });
      const core = cable(g, nodes, 0.435, c);
      if (id === 85) {
        // Flatten the ribbon only as it passes through the Mini case slot.
        const pos = core.geometry.attributes.position,
          side = new T.Vector3(0, 0, 1);
        const origin = centres[0],
          v = new T.Vector3();
        for (let j = 0; j < pos.count; j++) {
          v.fromBufferAttribute(pos, j);
          const offset = v.z - origin.z;
          v.addScaledVector(
            side,
            -offset *
              0.55 *
              (1 - T.MathUtils.smoothstep(v.distanceTo(origin), 1.4, 3.3)),
          );
          pos.setXYZ(j, v.x, v.y, v.z);
        }
        core.geometry.computeVertexNormals();
      }
      core.material.color.multiplyScalar([0.55, 1, 0.76][i + 1]);
      core.material.emissive.setHex(c);
      core.material.emissiveIntensity = i === 0 ? 0.32 : 0.12;
    }
    const tag = new T.Mesh(new T.BoxGeometry(1.4, 7.8, 2.46), mat(c));
    tag.position.set(110.5, -35.75, z);
    g.add(tag);
    const end = new T.Mesh(new T.BoxGeometry(7, 7.6, 2.45), mat(0x1b232e));
    end.position.set(107.5, -35.75, z);
    g.add(end);
    leads.push({
      g,
      id,
      c,
      exit: servo ? servo.localToWorld(new T.Vector3(...slots[id])) : null,
    });
  }
  lead(263, 0, [
    [49, -32, 22.8],
    [52, -32.5, 22.8],
    [57, -32.5, 22],
    [65, -32, 20],
    [85, -35, 18],
    [110, -36, 18],
    [121, -36, 14],
  ]);
  lead(24, 1, [
    [14.7, -32, 17.75],
    [18, -34, 18.5],
    [24, -34, 20],
    [40, -36, 19],
    [59, -36, 19],
    [72, -36, 21.5],
    [87, -35, 21.5],
    [111, -36, 21],
    [125, -36, 14],
    [125, -36, 6],
  ]);
  lead(265, 2, [
    [14, -32, -17.75],
    [18, -34, -18.5],
    [24, -34, -19],
    [44, -32, -19],
    [78, -34, -18],
    [111, -35, -18],
    [122, -35, -12],
    [122, -35, -6],
  ]);
  lead(85, 3, [
    [78, -77.5, -40],
    [84, -74, -36],
    [91, -72, -29],
    [110, -62, -29],
    [119, -50, -21],
    [121, -41, -14],
  ]);
  lead(174, 3, [
    [74, -81, 38.6],
    [82, -76, 34],
    [91, -72, 29],
    [108, -62, 28],
    [119, -50, 21],
    [125, -45, 9],
    [128, -43, -5],
    [124, -41, -9],
  ]);
  // Keep the ribbon in the gap between roll servo and main bearing tube.
  lead(42, 4, [
    socket(-24.8, 15, -14),
    [-131, -40, -19],
    [-115, -37, -19],
    [-89, -32, -19],
    [-74, -34.6, -21.3],
    [-53, -34.6, -22.2],
    [-36, -34.2, -22.12],
    [-30.25, -34.12, -22.12],
    [-25, -33.7, -21],
    [-22, -32, -14],
    [-19, -30, -10.5],
    [-11, -29.5, -9.5],
    [1, -29.5, -9.2],
    [14, -29.5, -9.2],
    [22, -25, -10],
    [30, -24, -13],
    [33, -24, -19],
    [31, -27, -22],
    [30, -31, -22],
    [34, -34, -21],
    [48, -34, -21],
    [60, -34, -21],
    [86, -35, -21],
    [112, -35, -21],
    [128, -35, -15],
    [129, -35, -3],
  ]);
  // Same side tie and locking head as the Elite harness.
  const tie = group();
  function band(y, z, w, h) {
    const part = new T.Mesh(new T.BoxGeometry(2.6, w, h), mat(0x141a21));
    part.position.set(54, y, z);
    tie.add(part);
  }
  for (const sign of [-1, 1]) {
    band(-33.4 + sign * 2.35, -19.8, 0.46, 4.9);
    band(-33.4, -19.8 + sign * 2.3, 4.8, 0.46);
  }
  band(-31.4, -22.6, 1.6, 1.6);
  const roots = [false, true].map((tail) => {
    const stub = new T.Mesh(
      Finish.rootGeometry(tail, tail ? 17 : 26),
      mat(0x303d4e),
    );
    Finish.rootPose(stub, tail, tail ? -1 : 1, pieces);
    stub.userData.home = stub.position.clone();
    root.add(stub);
    return stub;
  });
  const keys = makeTailWrenches(T);
  root.add(...keys);
  const extraFixings = supplemental(T, root, pieces, mat);
  // The front tie passes through the 1.5 mm slot in the carbon tab.
  const frontTie = group();
  function strap(y, z, h, d) {
    const m = new T.Mesh(new T.BoxGeometry(1.8, h, d), mat(0x161c22));
    m.position.set(-30.25, y, z);
    frontTie.add(m);
  }
  strap(-36.85, -23.25, 0.42, 6.0);
  strap(-31.25, -23.25, 0.42, 6.0);
  strap(-34.05, -26.05, 5.6, 0.42);
  strap(-34.05, -20.45, 5.6, 0.42);
  strap(-31.4, -26.1, 1.7, 1.6);
  const ease = (x) => T.MathUtils.smoothstep(x, 0, 1);
  // Same stepped roller as #156. Lower MR62 and sleeve are absent
  // from the frame export. Keep them attached to each carrier after page 30.
  const rollerParts = [252, 253].flatMap((id) =>
    [158, 254].map((source) => {
      const o = new T.Mesh(
        pieces.get(source).geometry,
        mat(source === 158 ? 0xb07e47 : 0xabb8c7),
      );
      o.rotation.x = -Math.PI / 2;
      root.add(o);
      return { o, id, source };
    }),
  );
  function rollers(n, step, proof) {
    for (const { o, id, source } of rollerParts) {
      const carrier = pieces.get(id),
        sleeve = source === 158;
      const u = n === 30 ? step - (sleeve ? 1 : 2) : 1;
      o.visible = carrier.visible && (proof || u >= -1e-8);
      if (!o.visible) continue;
      o.position.copy(carrier.position);
      o.position.y -= (sleeve ? 0 : 3) + (sleeve ? 8 : 10) * (1 - ease(u));
      const m = o.material,
        a = carrier.material;
      m.color.set(
        !proof && u >= 0 && u < 1 ? 0xff641b : sleeve ? 0xb07e47 : 0xabb8c7,
      );
      m.transparent = a.transparent;
      m.opacity = a.opacity;
      m.depthWrite = a.depthWrite;
    }
  }
  // TR730-420 and tray catch, flight right (-Z) on panel #84.
  const bay = group(),
    catchGroup = new T.Group(),
    button = group();
  bay.add(catchGroup);
  const part = (g, geo, color, x, y, z) => {
    const o = new T.Mesh(geo, mat(color));
    g.add(o);
    o.position.set(x, y, z);
    return o;
  };
  part(catchGroup, latch[7], 0x161b22, 0, 0, 0);
  const flatHeads = [-5.5, 5.5].map((x) => {
    const g = new T.Group();
    bay.add(g);
    g.position.x = x;
    const o = part(
      g,
      new T.CylinderGeometry(1.14, 1.14, 2.8, 36),
      0x98a9be,
      0,
      -1,
      0,
    );
    ThreadForm.prepare(o.geometry, [[2.5, 2.8, [0, 0, 0], [0, 1, 0], [0, 74]]]);
    ThreadForm.attach(o);
    part(g, new T.CylinderGeometry(2.39, 1.14, 1.2, 40), 0xa1b1c6, 0, 1, 0);
    part(g, new T.CylinderGeometry(0.98, 0.98, 0.04, 6), 0x212933, 0, 1.61, 0);
    return g;
  });
  const latchParts = latch.slice(0, 7).map((geometry, j) => {
    const steel = j === 4 || j === 6;
    const material = new T.MeshStandardMaterial({
      color: steel ? 0xced8e3 : 0x4e5867,
      metalness: steel ? 0.81 : 0.56,
      roughness: steel ? 0.28 : 0.39,
      side: T.DoubleSide,
    });
    const mesh = new T.Mesh(geometry, material);
    mesh.name = "TR730-420 / " + (174 + j);
    mesh.userData.base = material.color.clone();
    if (j === 0 || j === 4) {
      mesh.userData.id = mesh.name;
      mesh.userData.illustratedDiameter = j === 0 ? 8 : 2.5;
      if (j === 0) mesh.userData.threadCentre = -4.05;
    }
    // Use the actual cylindrical faces, retaining the Elite thread pitch.
    const profile = [
      [8, 4, -6.26, -1.84],
      [-2.5, 1.05, -5, 14.4],
      null,
      null,
      [2.5, 1.25, 10, 17.76],
      null,
      [-8, 3.7, -5.96, -2.44],
    ][j];
    if (profile) {
      const [size, r, lo, hi] = profile,
        pos = geometry.attributes.position,
        spans = [];
      for (let i = 0; i < pos.count; i++) {
        if (
          Math.abs(Math.hypot(pos.getX(i), pos.getY(i)) - r) > 0.006 ||
          pos.getZ(i) < lo ||
          pos.getZ(i) > hi
        )
          continue;
        if (spans.length && spans.at(-2) + spans.at(-1) === i)
          spans[spans.length - 1]++;
        else spans.push(i, 1);
      }
      ThreadForm.prepare(geometry, [
        [size, hi - lo, [0, 0, 0], [0, 0, 1], spans],
      ]);
      ThreadForm.attach(mesh);
    }
    button.add(mesh);
    return mesh;
  });
  button.position.set(23.902244, -91.244305, -25.6);
  button.rotation.y = Math.PI;
  const microHorn = group(),
    microBall = part(
      microHorn,
      pieces.get(86).geometry,
      0xacbdca,
      0,
      13.5,
      6.5,
    );
  microBall.quaternion.copy(pieces.get(86).userData.rest);
  ThreadForm.attach(microBall);
  const arm = part(microHorn, pieces.get(172).geometry, 0x273444, 0, 0, 0);
  arm.quaternion.copy(pieces.get(172).userData.rest);
  const microNut = part(
    microHorn,
    hornNutGeometry(T),
    0x9dadc4,
    0,
    13.5,
    -0.25,
  );
  ThreadForm.attach(microNut);
  const centreScrew = part(
    microHorn,
    pieces.get(111).geometry,
    0x9fafc4,
    0,
    0,
    2,
  );
  ThreadForm.attach(centreScrew);
  microHorn.rotation.y = Math.PI;
  function additional(model, step, sel, proof) {
    const n = model.number,
      ramp = (a, b) => T.MathUtils.smoothstep(step, a, b);
    const tray = pieces.get(249),
      apron = pieces.get(84);
    bay.visible =
      tray.visible && !model.repair && (sel === null || sel === 249);
    if (bay.visible) {
      bay.position
        .set(15.5, 0, 164)
        .applyQuaternion(tray.quaternion)
        .add(tray.position);
      bay.rotation.z = (-8 * Math.PI) / 180;
      const first = n === 47 && !proof;
      catchGroup.position.y = first ? -15 * (1 - ramp(0.18, 0.93)) : 0;
      flatHeads.forEach((head, j) => {
        head.visible = !first || step >= 1;
        const turn = first ? 1 - ramp(1.15 + 0.39 * j, 1.54 + 0.39 * j) : 0;
        head.position.y = 10 * turn;
        head.rotation.y = turn * 4 * Math.PI;
      });
    }
    button.visible =
      apron.visible &&
      !model.repair &&
      (n === 1 ||
        (n === 47 && (step >= 2 || proof)) ||
        (n >= 51 && !model.wiring)) &&
      (sel === null || [84, 249].includes(sel));
    // Evaluate from the installed pose on every seek, including service views.
    const assembling = n === 47 && !proof;
    const u = assembling ? step : 9;
    const pull = 5 * (ramp(6.96, 7.15) - ramp(8.12, 8.43));
    const ghost =
      n === 51 || (n === 52 && (step < 4 || (step >= 7 && step < 9)));
    const inspect = assembling && u >= 8 && u < 8.84;
    const nut = 1 - ramp(4.42, 4.94),
      screw = 1 - ramp(6.53, 6.96);
    latchParts.forEach((mesh, j) => {
      const stage = [2, 2, 2, 2, 2, 3, 4][j];
      const sliding = j >= 1 && j <= 4;
      mesh.visible = u >= stage;
      mesh.rotation.z = 0;
      let shift = 0;
      if (assembling) {
        if (stage === 2) shift = 20 * (1 - ramp(2.38, 2.91));
        if (j === 5) shift = -15 * (1 - ramp(3.35, 3.94));
        if (j === 6) {
          shift = -12 * (1 - ramp(4.1, 4.42)) - 4.5 * nut;
          mesh.rotation.z = -12 * Math.PI * nut;
        }

        if (j === 4 && u >= 5) {
          shift = 14 * (ramp(5.44,5.93) - ramp(6.45, 6.66)) + 4.5 * ramp(5.08,5.44) * screw;
          mesh.rotation.z = 20 * Math.PI * ramp(5.08,5.44) * screw;
        }
        if (sliding) shift += pull;
      }
      mesh.position.z = shift;
      const m = mesh.material;
      m.color.copy(mesh.userData.base);
      if (
        assembling &&
        ((u >= stage && u < stage + 1) ||
          (u >= 5 && u < 7 && j === 4) ||
          (u >= 7 && u < 8 && j === 3) ||
          (inspect && j === 1))
      )
        m.color.set(0xff641b);
      m.opacity = ghost ? 0.05 : inspect && j !== 1 ? 0.12 : 1;
      m.transparent = m.opacity < 1;
      m.depthWrite = !m.transparent;
    });
    catchGroup.children[0].material.opacity = inspect ? 0.25 : 1;
    catchGroup.children[0].material.transparent = inspect;
    catchGroup.children[0].material.depthWrite = !inspect;
    const servo = pieces.get(174);
    microHorn.visible =
      servo.visible &&
      !model.repair &&
      !model.wiring &&
      (n === 1 || n >= 41) &&
      (sel === null || sel === 174);
    if (microHorn.visible) {
      const u = n === 41 && !proof ? step : 5;
      microHorn.position
        .set(63.65, -89.41, 12.4)
        .add(servo.position)
        .sub(servo.userData.origin);
      microHorn.position.y += 73 * (1 - T.MathUtils.smoothstep(u, 2, 2.39));
      microHorn.position.z -= 24 * (1 - T.MathUtils.smoothstep(u, 2.4, 3));
      microBall.position.z = 6.5 + 10 * (1 - T.MathUtils.smoothstep(u, 0, 1));
      microNut.visible = u >= 1;
      const gap =
        10 * (1 - T.MathUtils.smoothstep(u, 1.32, 1.71)) +
        1.6 * (1 - T.MathUtils.smoothstep(u, 1.71, 1.97));
      microNut.position.z = -0.25 - gap;
      microNut.rotation.set(Math.PI, 0, 0);
      microNut.rotateZ(
        (2 * Math.PI * Math.min(gap, 1.6)) / ThreadForm.pitch(2),
      );
      centreScrew.visible = u >= 3;
      centreScrew.position.z =
        2 + 9 * (1 - T.MathUtils.smoothstep(u, 3.12, 3.94));
      centreScrew.rotation.z =
        -Math.PI * 4 * T.MathUtils.smoothstep(u, 3.57, 3.94);
      for (const [j, o] of [microBall, microNut, arm, centreScrew].entries()) {
        o.material.color.set(
          Math.floor(u) === j ? 0xff641b : j === 2 ? 0x273444 : 0xacbdca,
        );
        o.material.transparent = servo.material.transparent;
        o.material.opacity = servo.material.opacity;
        o.material.depthWrite = servo.material.depthWrite;
      }
    }
  }
  const belt = driveBelt(T, group(), pieces);
  function update(model, t, sel, classic, proof, selSet) {
    const n = model.number,
      service =
        model.service &&
        [...selSet].some((i) => i === 34 || i === 42 || i === 243),
      all = n === 1 && (!model.service || service),
      wire = n === 54,
      step = t * model.phases.length;
    additional(model, step, sel, proof);
    rollers(n === 30 && !model.optional ? 0 : n, step, proof);
    if (n === 24 && model.optional) belt.root.visible = false;
    else belt.update(n, step, sel, proof);
    if (
      model.wiring ||
      (model.service && ![4, 13, 26].includes(model.inspection))
    )
      belt.root.visible = false;
    const installed = [55, 56, 57, 58, 59].includes(n);
    if (fbl.visible || wire || installed || all) fbl.userData.labelPorts();
    const seated = all || wire || installed || n === 53;
    const lift =
      n === 53
        ? pieces.get(42).position.y - pieces.get(42).userData.origin.y
        : 0;
    escStrap.visible =
      ((n === 53 && step >= 1.73) || installed || all) &&
      !model.repair &&
      (sel === null || sel === 42);
    escStrap.position.set(-111, -34, 0);
    web.color.set(n === 53 && step >= 1.73 && step < 1.95 ? 0xee641a : 0x1e2935);
    web.transparent = n === 53 && step < 1.87;
    web.opacity = web.transparent ? ease((step-1.73)/.14) : 1;
    power.position.y = escEnds.position.y = lift;
    // Fit the pinion from the free shaft end above the plate, then lower
    // the shaft into the counterbearing. Collar and gear move together.
    const fitting = n === 36 && !proof;
    const raised = fitting ? 55 * (1 - ease((step - 1.28) / 0.68)) : 0;
    for (const o of driveParts.slice(6)) {
      o.position.y =
        -51.25 + (fitting ? 1.6 * (1 - ease((step - 4.38) / .52)) - 26.6 * (1 - ease((step - .12) / .73)) : 0);
      o.material.emissive.set(
        (fitting && (step < 1 || step >= 4)) || (n === 56 && (step < 1 || step >= 2))
          ? 0x793206
          : 0,
      );
    }
    // The loose screw travels with the collar, then comes out for threadlocker.
    const withdraw = fitting ? ease((step - 5.02) / .22) : 0;
    const tighten = fitting ? ease((step - 5.59) / .32) : 1;
    const offset = (1.4 + 5.6 * withdraw) * (1 - tighten);
    setBolt.position.set(-4.5 - offset, 0, 9);
    setBolt.rotation.set(0, -Math.PI / 2, Math.min(4,offset) * 4 * Math.PI);
    setBolt.material.emissive.set(fitting && step >= 4 && step < 5.96 ? 0xb64100 : 0);
    motor.position.set(0, raised, 0);
    if (n === 44 || n >= 56 || (n === 1 && model.ids.includes(28)))
      motor.position
        .copy(pieces.get(28).position)
        .sub(pieces.get(28).userData.origin);
    if (n === 1 && model.service) motor.position.x = 1.6;
    liftEsc(lift, motor.position.x);
    fbl.visible = (all || wire || installed) && (!sel || wire || sel === 34);
    motor.visible =
      (seated || (n >= 36 && pieces.get(28).visible)) &&
      (!sel || [28, 42, 243].includes(sel));
    power.visible = seated && (!sel || sel === 243 || (!wire && sel === 42));
    phases.visible =
      seated && (!sel || [243, 28].includes(sel) || (!wire && sel === 42));
    for (const { g, id } of leads) {
      const i = [263, 24, 265, tailId(), 42].indexOf(id);
      g.visible =
        i >= 0 &&
        (all ||
          installed ||
          ((wire || n === 53) && id === 42) ||
          (wire && (step >= i + 1 || proof || sel !== null))) &&
        (sel === null ||
          sel === id ||
          sel === 34 ||
          (sel === 42 && id === 265));
    }
    tie.visible =
      (all || installed || (wire && (step >= 5 || proof || sel !== null))) &&
      (!sel || [34, 265, 42].includes(sel));
    frontTie.visible = tie.visible && (!sel || sel === 42 || sel === 34);
    if (model.wiring && !proof) {
      const id = Wiring.ids()[model.channel];
      for (const { g, id: leadId } of leads)
        g.visible =
          ((leadId !== 85 && leadId !== 174) || leadId === tailId()) &&
          (sel === null
            ? model.channel < 2 || leadId === id
            : sel === leadId || sel === 34);
      fbl.visible = sel === null || sel === 34 || !!harnessColour[sel];
      tie.visible = frontTie.visible =
        sel === 42 || (sel === null && (id === 0 || id === 42));
    }
    if (model.service) {
      const test = model.inspection,
        cable = test === 5,
        ch = model.channel;
      const channelId = Wiring.ids()[ch];
      power.visible = test === 6 || (cable && (ch === 0 || ch === 9));
      phases.visible = test === 6 || (cable && (ch === 0 || ch === 8));
      fbl.visible = cable && ch < 8;
      motor.visible =
        test === 15 || test === 6 || (cable && (ch === 0 || ch === 8));
      escStrap.visible = cable && ch === 0;
      for (const { g, id } of leads)
        g.visible =
          cable &&
          (ch < 2 || channelId === id) &&
          (![85, 174].includes(id) || id === tailId());
      tie.visible = frontTie.visible = cable && (ch === 0 || ch === 6);
      button.visible = test === 7 || test === 25;
      bay.visible = button.visible;
      microHorn.visible =
        microHorn.visible && (model.wide || [22, 34].includes(test));
    }
    // Avoid opaque floating hardware against transparent frame plates.
    const fadeMotor =
      sel === null &&
      !proof &&
      (n === 51 ||
        (n === 52 &&
          (step < 1 || (step >= 2 && step < 4) || (step >= 7 && step < 9))));
    if (fadeMotor) motor.visible = false;
    if (n === 56 && (step < 1 || step >= 2) && !proof && sel === null) {
      phases.visible = power.visible = fbl.visible = false;
      for (const lead of leads) lead.g.visible = false;
    }
    extraFixings.update(model, t, sel, proof, selSet);
    const frontPost = pieces.get(176);
    const mirror = extraFixings.entries.find(e=>e.id===176 && e.src)?.item;
    for (const [i, stud] of studs.entries()) {
      const post = i ? mirror : frontPost, sign = i ? -1 : 1;
      const fitting = !proof && !model.repair && n === (i ? 45 : 42);
      const u = step - (i ? 10 : 5);
      stud.visible = !!post?.visible && (!fitting || u >= 0);
      if (!stud.visible) continue;
      if (i) stud.position.setFromMatrixPosition(post.matrix);
      else stud.position.copy(post.position);
      const loose = fitting ? 1-T.MathUtils.smoothstep(u,.49,.97) : 0;
      stud.position.z -= sign * 14 * loose;
      stud.rotation.set(0, i ? 0 : Math.PI, loose*8*Math.PI);
      stud.userData.threadCentre = u < 1 ? -4 : 4;
      const live = fitting && u < 2;
      stud.material.color.set(live ? 0xff641b : 0x8194ab);
      for(const m of [stud,...stud.children]) {
        m.material.transparent = post.material.transparent;
        m.material.opacity = post.material.opacity;
        m.material.depthWrite = post.material.depthWrite;
      }
    }
    roots[0].visible =
      n === 57 && sel === null && (proof || (classic && step >= 1));
    roots[1].visible = n === 59 && sel === null && (classic || proof);
    roots.forEach((o, i) => {
      o.position.copy(o.userData.home);
      if (!proof && o.visible)
        o.translateX((i ? 14 : 22) * (1 - ease(step - (i ? 0 : 1))));
    });
    const small = n === 20;
    keys.forEach((key, i) => {
      const u = step - (small ? 2 : 3);
      key.visible =
        (small || n === 11) && u >= 0 && sel === null && (!classic || proof);
      if (!key.visible) return;
      const nut = pieces.get((small ? [128, 131] : [198, 205])[i]);
      key.scale.setScalar(small ? 4 / 5.5 : 1);
      key.quaternion.copy(nut.quaternion);
      if (!small) key.rotateZ(Math.PI / 6);
      key.position.copy(nut.position);
      key.translateZ((small ? 0.14 : -2.02) + 11 * (1 - ease(u / 0.2)));
    });
  }
  return {
    root,
    update,
    routes,
    leads,
    keys,
    roots,
    extraFixings,
    button,
    bay,
    microBall,
    motor,
    setBolt,
    studs,
    wiringParts: [fbl, motor, power, phases, tie, frontTie, escStrap],
    rollerParts,
    belt,
    cabled: () =>
      power.visible &&
      phases.visible &&
      leads.find((e) => e.id === 42).g.visible &&
      Math.abs(
        power.position.y -
          (pieces.get(243).position.y - pieces.get(243).userData.origin.y),
      ) < 1e-6 &&
      Math.abs(
        lastLift -
          (pieces.get(42).position.y - pieces.get(42).userData.origin.y),
      ) < 1e-6,
  };
}

// Supplemental hardware is kept outside the source inventory. A missing STEP
// occurrence never becomes a new stock number or verified screw length.
function supplemental(T, root, pieces, mat) {
  const V = T.Vector3,
    M = T.Matrix4,
    entries = [];
  const Y = new V(0, 1, 0),
    Z = new V(0, 0, 1);
  const steel = mat(0x9cabbf);
  function copy(id, xform, required = id) {
    const src = pieces.get(id),
      item = new T.Mesh(src.geometry, src.material.clone());
    root.add(item);
    item.matrixAutoUpdate = false;
    ThreadForm.attach(item, xform.determinant() < 0);
    entries.push({ id, required, item, xform, src });
  }
  const offset = (x, y, z) => new M().makeTranslation(x, y, z);
  const flipZ = new M().makeScale(1, 1, -1);
  const rel = (from, to) =>
    pieces
      .get(to)
      .matrix.clone()
      .multiply(pieces.get(from).matrix.clone().invert());
  for (const id of [45, 46]) copy(id, flipZ);
  for (const id of [186, 187]) copy(id, rel(242, 241), 241);
  for (const id of [212, 213, 214, 193, 219, 220, 221])
    copy(id, new M().makeRotationY(Math.PI), 224);
  for (const id of [215, 216, 209, 210]) copy(id, rel(180, 199), 199);
  for (const id of [140, 141]) copy(id, rel(136, 138), 138);
  for (const id of [
    25, 27, 29, 30, 31, 37, 38, 39, 40, 41, 55, 56, 59, 67, 68, 270, 175, 176,
    256, 26,
  ])
    copy(id, flipZ, 84);
  for (const id of [80, 83])
    for (let i = 1; i < 4; i++)
      copy(id, new M().makeRotationY((i * Math.PI) / 2));
  copy(273, offset(0, 0, -8));
  copy(274, offset(0, 0, 15));
  copy(47, offset(15.556, 0, 0));
  copy(36, offset(0, 0, 28));
  for (const z of [0, 28])
    copy(
      36,
      offset(-48 * Math.cos(Math.PI / 18), -48 * Math.sin(Math.PI / 18), z),
    );
  copy(248, flipZ, 246);
  copy(248, offset(-131.75, 8.055, 0), 245);
  copy(248, offset(-131.75, 8.055, 0).multiply(flipZ), 247);
  // The local +Z of #111 points out of the socket. Its origin is the seating plane.
  function screw(id, pt, outward, diameter = 2, length = 4, when = id) {
    const geo = pieces.get(111).geometry.clone(),
      v = geo.attributes.position;
    for (let j = 0; j < v.count; j++)
      v.setZ(j, v.getZ(j) * (v.getZ(j) < 0 ? length / 4 : diameter / 2));
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    geo.userData = {};
    ThreadForm.screw(geo, diameter, length, id === 240);
    const item = new T.Mesh(geo, steel.clone());
    ThreadForm.attach(item);
    const axis = new V(...outward).normalize();
    item.quaternion.setFromUnitVectors(Z, axis);
    item.scale.set(diameter / 2, diameter / 2, 1);
    item.userData = { id: 111, illustratedDiameter: diameter };
    root.add(item);
    entries.push({ id, required: id, item, axis, pt: new V(...pt), when });
  }
  for (const y of [-2.25, -30.25]) {
    for (const z of [14.25, 21.25]) {
      screw(24, [-1.05, y, z], [1, 0, 0]);
      screw(265, [-0.65, y, -z], [1, 0, 0]);
    }
    for (const x of [45, 52]) screw(263, [x, y, 7.4], [0, 0, -1]);
  }
  // Two separate backing plates and four black cups from the assembly reference.
  // These are visual aids. Use the TRON 3.8 ear centres, not the reference kit sizes.
  const clampParts = [];
  function tailClamps(id, points, side, ear, diameter) {
    const thickness = 2.3,
      rim = 0.9;
    const z = side * (24 - ear - thickness / 2);
    const push = (mesh, x, y, z, sign, pass) => {
      const pt = new V(x, y, z);
      root.add(mesh);
      clampParts.push({ id, mesh, pt, sign, pass });
    };
    const shape = new T.Shape();
    const dx = points[1][0] - points[0][0],
      dy = points[1][1] - points[0][1];
    const spacing = Math.hypot(dx, dy),
      end = spacing / 2 + (id === 85 ? 3.35 : 2.25);
    const w = id === 85 ? 3.03 : 2.08,
      c = 0.48;
    const corners = [
      [-end + c, -w],
      [end - c, -w],
      [end, -w + c],
      [end, w - c],
      [end - c, w],
      [-end + c, w],
      [-end, w - c],
      [-end, -w + c],
    ];
    shape.moveTo(...corners[0]);
    for (const xy of corners.slice(1)) shape.lineTo(...xy);
    shape.closePath();
    const radius = diameter / 2 + 0.025;
    for (const x of [-spacing / 2, spacing / 2]) {
      const path = new T.Path();
      path.absarc(x, 0, radius, 0, Math.PI * 2, true);
      shape.holes.push(path);
    }
    const body = new T.ExtrudeGeometry(shape, {
      depth: thickness - 0.2,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.095,
      bevelThickness: 0.1,
      curveSegments: 36,
    });
    body.translate(0, 0, -thickness / 2);
    const pos = body.attributes.position;
    const rows = [-spacing / 2, spacing / 2].map((x) => {
      const spans = [];
      for (let i = 0; i < pos.count; i += 3) {
        if (
          [0, 1, 2].every(
            (j) =>
              Math.abs(
                Math.hypot(pos.getX(i + j) - x, pos.getY(i + j)) -
                  (radius - 0.095),
              ) < 0.01,
          )
        )
          spans.push(i, 3);
      }
      return [-diameter, thickness, [x, 0, 0], [0, 0, 1], spans, 0];
    });
    body.setIndex(Array.from({ length: pos.count }, (_, i) => i));
    body.computeBoundingBox();
    ThreadForm.prepare(body, rows);
    for (const j of [0, 2]) {
      const [a, b] = points[j],
        [x, y] = points[j + 1];
      const plate = new T.Mesh(body, mat(0x242a32));
      ThreadForm.attach(plate);
      plate.rotation.z = Math.atan2(y - b, x - a);
      push(plate, (x + a) / 2, (y + b) / 2, z, -side, "K");
    }
    const r = diameter / 2 + 0.08,
      R = id === 85 ? 2.94 : 2.45;
    const cup = new T.LatheGeometry(
      [
        [r, 0],
        [R - 0.17, 0],
        [R, 0.17],
        [R, 0.78],
        [R - 0.12, rim],
        [R - 0.4, rim],
        [R - 0.48, 0.65],
        [r + 0.1, 0.65],
        [r, 0.55],
        [r, 0],
      ].map(([a, b]) => new T.Vector2(a, b)),
      56,
    );
    cup.computeBoundingBox();
    for (const [x, y] of points) {
      const washer = new T.Mesh(cup, mat(0x232931));
      washer.rotation.x = (side * Math.PI) / 2;
      push(washer, x, y, side * 25.6, side, "W");
      screw(
        id,
        [x, y, side * 26.25],
        [0, 0, side],
        diameter,
        2.25 + ear + thickness - 0.12,
      );
    }
  }
  tailClamps(
    85,
    [
      [40.18, -104.43],
      [45.04, -110.14],
      [71.81, -77.56],
      [76.67, -83.27],
    ],
    -1,
    2.5,
    2.5,
  );
  // Midpoints between the Micro ear and frame bores (0.4 mm offset in STEP).
  tailClamps(
    174,
    [
      [46.23, -99.62],
      [50.76, -104.95],
      [67.57, -81.49],
      [72.1, -86.82],
    ],
    1,
    1.2,
    2,
  );
  screw(266, [-14.05, -21.93, 17.75], [-1, 0, 0]);
  screw(269, [-14.15, -22.32, -17.75], [-1, 0, 0]);
  screw(268, [48.5, -22.32, -4.5], [0, 0, -1]);
  screw(172, [63.42, -89.61, -8.3], [0, 0, 1]);
  for (const x of [538.5, 548.5])
    screw(166, [x, -57.75, 11.7], [0, 0, 1], 2.35, 6);
  screw(147, [304.861, -69.75, 6.5], [0, 0, 1], 2, 12);
  copy(165, flipZ);
  for (const x of [538.5, 548.5])
    screw(165, [x, -57.75, -8.5], [0, 0, -1], 2.35, 4);
  for (const x of [-84.63, 47.13])
    for (const z of [-22, 22])
      screw(
        251,
        [x, x < 0 ? -132.38 : -140.44, z],
        [-0.061, -0.998, 0],
        2.45,
        6,
      );
  for (const x of [31, 51])
    screw(271, [x, -40.75, x === 51 ? -27.2 : -25.6], [0, 0, -1], 3, 6);
  screw(271, [31, -40.75, 25.6], [0, 0, 1], 3, 6);
  screw(256, [51, -40.75, 27.2], [0, 0, 1], 3, 6, 271);
  // #81 local X runs from the hex recess to the round counterbore.
  // Illustrative length spans the two seats (20), locknut (4.5) and one pitch.
  const crossAxis = new V(1, 0, 0).applyQuaternion(
    pieces.get(81).userData.rest,
  );
  const crossCentre = new V(0, -69.5, 0);
  screw(
    240,
    crossCentre.clone().addScaledVector(crossAxis, 10).toArray(),
    crossAxis.toArray(),
    2.9,
    25,
  );
  const driveNut = new T.Mesh(pieces.get(217).geometry, steel.clone());
  driveNut.scale.set(0.969, 0.969, 1); // clearance for radiused corners
  ThreadForm.attach(driveNut);
  root.add(driveNut);
  // Illustrate missing pitch and roll links between the actual STEP ball centres.
  const links = [
    [237, 238],
    [236, 239],
    [232, 257],
    [233, 267],
  ].map(([a, b]) => {
    const start = pieces.get(a).userData.origin,
      end = pieces.get(b).userData.origin;
    const axis = end.clone().sub(start).normalize();
    const parts = [];
    for (const id of [a, b]) {
      if (id === 237) continue; // #227 is already present at the lower ball
      const socket = new T.Mesh(pieces.get(227).geometry, mat(0x242d39));
      const z = axis.clone().multiplyScalar(id === a ? 1 : -1);
      const y = new V(0, 1, 0).applyQuaternion(pieces.get(id).userData.rest);
      const x = y.clone().cross(z).normalize();
      ThreadForm.attach(socket);
      socket.quaternion.setFromRotationMatrix(
        new M().makeBasis(x, z.clone().cross(x), z),
      );
      root.add(socket);
      parts.push([socket, pieces.get(id).userData.origin]);
    }
    const rod = LinkBench.shaft(T, start.distanceTo(end) - 18);
    // Keep the marked left-hand end above the drive for both link types.
    rod.quaternion.setFromUnitVectors(
      Y,
      axis.y < 0 ? axis.clone().negate() : axis,
    );
    root.add(rod);
    parts.push([rod, start.clone().lerp(end, 0.5)]);
    return { a, b, parts };
  });
  function update(model, t, sel, proof, active) {
    for (const { a, b, parts } of links) {
      const anchor = pieces.get(a),
        other = pieces.get(b);
      const ready =
        anchor.visible &&
        other.visible &&
        (a > 233 ? pieces.get(227).visible : pieces.get(259).visible) &&
        !model.repair;
      for (const [item, rest] of parts) {
        item.visible = ready;
        if (!ready) continue;
        if (a > 233 && model.driveAngle) {
          item.userData.initialQ ??= item.quaternion.clone();
          item.position.copy(rest).applyAxisAngle(Y, model.driveAngle);
          item.quaternion.copy(item.userData.initialQ);
          item.rotateOnWorldAxis(Y, model.driveAngle);
        } else {
          if (item.userData.initialQ)
            item.quaternion.copy(item.userData.initialQ);
          item.position
            .copy(rest)
            .add(anchor.position)
            .sub(anchor.userData.origin);
        }
        if (model.number === 16 && !proof) {
          const dx =
            pieces.get(227).position.x - pieces.get(227).userData.origin.x;
          item.position.x += a === 237 ? dx : -dx;
        }
        item.material.transparent = anchor.material.transparent;
        item.material.opacity = anchor.material.opacity;
        item.material.depthWrite = anchor.material.depthWrite;
        for (const child of item.children) {
          child.material.opacity = item.material.opacity;
          child.material.transparent = item.material.transparent;
          child.material.depthWrite = item.material.depthWrite;
        }
      }
    }
    const n = model.number,
      step = t * model.phases.length;
    driveNut.visible =
      pieces.get(240).visible &&
      pieces.get(81).visible &&
      (n !== 52 || proof || step >= 2.52);
    if (driveNut.visible) {
      const placing = n === 52 && !proof && step < 3;
      const travel = placing
        ? 16 * (1 - T.MathUtils.smoothstep(step, 2.63, 2.94))
        : 0;
      driveNut.position
        .copy(crossCentre)
        .addScaledVector(crossAxis, -12.15 - travel);
      driveNut.quaternion.setFromUnitVectors(Z, crossAxis);
      driveNut.rotateY(Math.PI);
      if (model.driveAngle) {
        driveNut.position.applyAxisAngle(Y, model.driveAngle);
        driveNut.rotateOnWorldAxis(Y, model.driveAngle);
      }
      const m = driveNut.material;
      m.color.set(placing ? 0xff641b : 0xaebcd1);
      m.opacity = pieces.get(81).material.opacity;
      m.transparent = m.opacity < 1;
      m.depthWrite = !m.transparent;
    }
    let count = 0;
    for (const { id, mesh, pt, sign, pass } of clampParts) {
      const servo = pieces.get(id);
      const event =
        n === 40 ? model.phases.findIndex((g) => g[0].axis === pass) : -1;
      const u = step - event;
      mesh.visible = servo.visible && (event < 0 || u >= 0 || proof);
      if (!mesh.visible) continue;
      mesh.position.copy(pt).add(servo.position).sub(servo.userData.origin);
      if (event >= 0)
        mesh.position.z +=
          sign *
          model.phases[event][0].distance *
          (1 - T.MathUtils.smoothstep(u, pass === "W" ? 0.38 : 0.06, 1));
      mesh.material.color.set(
        sel === id
          ? 0x00acdf
          : event >= 0 && u >= 0 && u < 0.96 && !proof
            ? 0xff641b
            : 0x232931,
      );
      // Only the servo case fades during installation. Wiring views keep their mask.
      const solid = n === 40 && !model.repair && sel === null;
      const transparent = !solid && servo.material.transparent;
      if (mesh.material.transparent !== transparent) mesh.material.needsUpdate = true;
      mesh.material.transparent = transparent;
      mesh.material.opacity = solid ? 1 : servo.material.opacity;
      mesh.material.depthWrite = solid || servo.material.depthWrite;
    }
    for (const ent of entries) {
      const { item, id, required, src, pt, axis, xform, when } = ent,
        o = pieces.get(id);
      item.visible = o.visible && pieces.get(required).visible;
      if (!item.visible) continue;
      if (src) {
        src.updateMatrix();
        item.matrix.multiplyMatrices(xform, src.matrix);
        if (n === 52 && [186, 187].includes(id)) {
          // The grip on the opposite side has a small CAD pitch offset.
          // Use the installed grip-to-grip transform in the moving head frame.
          const head = pieces.get(177),
            shift = head.position.clone().sub(head.userData.origin);
          if (model.driveAngle) {
            const turn = new M().makeRotationY(model.driveAngle);
            item.matrix
              .copy(turn)
              .multiply(xform)
              .multiply(new M().makeRotationY(-model.driveAngle))
              .multiply(src.matrix);
          } else {
            const d = shift
              .clone()
              .sub(
                shift
                  .clone()
                  .applyMatrix4(xform)
                  .sub(new V().setFromMatrixPosition(xform)),
              );
            item.matrix.elements[12] += d.x;
            item.matrix.elements[13] += d.y;
            item.matrix.elements[14] += d.z;
          }
        }
        if ([80, 83].includes(id) && n === 52 && step < 1) {
          // The copies rotate around the moving hub, not the global Y axis.
          const shift = src.position.clone().sub(src.userData.origin);
          const delta = shift.clone().sub(shift.clone().applyMatrix4(xform));
          item.matrix.elements[12] += delta.x;
          item.matrix.elements[13] += delta.y;
          item.matrix.elements[14] += delta.z;
        }
        item.matrixWorldNeedsUpdate = true;
        item.material.color.copy(o.material.color);
        item.material.transparent = o.material.transparent;
        item.material.opacity = o.material.opacity;
        item.material.depthWrite = o.material.depthWrite;
        if (id === 165 && n === 26) {
          item.visible = step >= 8 || proof;
          item.matrix.elements[14] -=
            14 * (1 - T.MathUtils.smoothstep(step, 8.39, 8.94));
          if (step < 9 && !proof) item.material.color.set(0xff641b);
        }
        if (n === 44 && [45, 46].includes(id))
          item.matrix.elements[14] += 2 * (o.position.z - o.userData.origin.z);
        if (n === 45 && required === 84) {
          const event = model.phases.findIndex(
            (g) => g[0].axis === "M" && g[0].ids.includes(id),
          );
          if (id === 176 && event >= 0 && !proof) {
            const v = step - event;
            item.visible = v >= -1;
            const spin = T.MathUtils.smoothstep(v,.71,.97);
            const c = o.position;
            item.matrix.premultiply(offset(-c.x,-c.y,0))
              .premultiply(new M().makeRotationZ(spin*8*Math.PI))
              .premultiply(offset(c.x,c.y,-22+16*T.MathUtils.smoothstep(v,.49,.71)+6*spin));
            if (v >= 0 && v < 1) item.material.color.set(0xff641b);
            continue;
          }
          if (event < 0) continue;
          const u = step - event;
          item.visible = proof || u >= -1e-8;
          const moving = u >= 0 && u < 1;
          const k =
            instruction(n, phaseIds(model.phases[event]))?.kind === "lock"
              ? 0.49
              : 0;
          const q = T.MathUtils.smoothstep(u, k, 1);
          const d = model.phases[event][0].distance * (1 - q);
          if (moving && k && q > 0.62) {
            const c = o.position.clone();
            c.z = -c.z;
            const turn = new M().makeRotationZ(
              Math.PI * 2 * T.MathUtils.smoothstep(q, 0.62, 1),
            );
            item.matrix
              .premultiply(offset(-c.x, -c.y, -c.z))
              .premultiply(turn)
              .premultiply(offset(c.x, c.y, c.z));
          }
          item.matrix.elements[14] += id === 39 ? d : -d;
          if (event < 2)
            item.matrix.elements[14] +=
              pieces.get(84).position.z - pieces.get(84).userData.origin.z;
          if (moving && !proof) item.material.color.set(0xff641b);
        }
      } else {
        if (
          (id === 271 &&
            !(pt.z < 0 ? pieces.get(84) : pieces.get(173)).visible) ||
          (id === 240 && !pieces.get(71).visible) ||
          (id === 28 && (!n || (n < 36 && n !== 1))) ||
          ([266, 268, 269].includes(id) && n === 31)
        ) {
          item.visible = false;
          continue;
        }
        let event = model.phases.findIndex((g) =>
          g.some((a) => a.axis === "H" && a.ids.includes(when)),
        );
        if (
          (n === 45 && when === 271 && pt.z > 0) ||
          (n === 41 && when === 174)
        )
          event = -1;
        const phase = event < 0 ? null : model.phases[event][0],
          u = step - event;
        item.position.copy(pt).add(o.position).sub(o.userData.origin);
        if (n === 26 && when === 165) {
          item.visible = step >= 9 || proof;
          const q = T.MathUtils.smoothstep(step, 9.09, 9.94);
          item.position.z -= 12 * (1 - q);
          item.quaternion.setFromUnitVectors(Z, axis);
          item.rotateZ(4 * Math.PI * (1 - T.MathUtils.smoothstep(q, 0.67, 1)));
          item.material.color.set(q < 1 ? 0xff641b : 0xaebcd1);
          count++;
          continue;
        }
        if (n === 26 && when === 166) {
          const progress = (a, b) => T.MathUtils.smoothstep(step, a, b);
          // The 6 mm example screws stop at the thread entrances. Keep
          // the 1.4 mm travel until the stack is aligned on the housing.
          const front = pt.x < 543.5;
          const drive = front ? progress(6.12, 6.9) : progress(7.12, 7.9);
          const headGap = 1.4 * (1 - drive) + 12 * (1 - progress(2.19, 2.92));
          item.position.z += headGap;
          item.quaternion.setFromUnitVectors(Z, axis);
          item.rotateZ(((1 - drive) * 2 * Math.PI * 1.4) / 0.45);
          const inMotion =
            (step >= 2 && step < 3) ||
            (step >= 6 && step < 8 && front === step < 7);
          item.material.color.set(inMotion && !proof ? 0xff641b : 0xaebcd1);
          item.material.transparent = sel !== null && sel !== 166;
          item.material.opacity = item.material.transparent ? 0.16 : 1;
          item.material.depthWrite = !item.material.transparent;
          count++;
          continue;
        }
        if (phase) {
          if (u < (when === 240 ? 0.3 : -1e-8) && !proof) {
            item.visible = false;
            continue;
          }
          item.quaternion.setFromUnitVectors(Z, axis);
          if (when === 240) {
            // Slide through the aligned bores first. Rotate only at the thread.
            const slide = T.MathUtils.smoothstep(u, 0.38, 0.68);
            const turns = T.MathUtils.smoothstep(u, 0.68, 0.97);
            item.position.addScaledVector(
              axis,
              (phase.distance - 5) * (1 - slide) + 5 * (1 - turns),
            );
            item.rotateZ(-2 * Math.PI * 10 * turns);
          } else {
            const a = T.MathUtils.smoothstep(u, n === 40 ? 0 : 0.49, 1);
            item.position.addScaledVector(axis, phase.distance * (1 - a));
            item.rotateZ(
              -2 *
                Math.PI *
                (n === 40 ? 4 * T.MathUtils.smoothstep(a, 0.51, 1) : a),
            );
          }
        }
        if (id === 240 && model.driveAngle) {
          item.position.applyAxisAngle(Y, model.driveAngle);
          item.rotateOnWorldAxis(Y, model.driveAngle);
        }
        item.material.color.set(
          sel === id
            ? 0x00acdf
            : phase && u >= 0 && u < 1 && !proof
              ? 0xff641b
              : 0xaebcd1,
        );
        item.material.transparent =
          (sel !== null && sel !== id) || o.material.transparent;
        item.material.opacity = item.material.transparent
          ? o.material.opacity
          : 1;
        item.material.depthWrite = !item.material.transparent;
      }
      if (
        n === 52 &&
        step >= 1 &&
        step < 2 &&
        required === 84 &&
        sel === null
      ) {
        item.material.transparent = true;
        item.material.opacity = 0.65;
        item.material.depthWrite = false;
      }
      if (
        n === 47 &&
        ((step >= 3 && step < 5.22) || (step >= 7.84 && step < 8.84)) &&
        sel === null
      ) {
        item.material.transparent = true;
        item.material.opacity = 0.055;
        item.material.depthWrite = false;
      }
      if (
        (n === 51 || (n === 52 && (step < 1 || (step >= 7 && step < 8)))) &&
        sel === null &&
        (!src || screwTypes.includes(partTypes[id]))
      ) {
        const opacity =
          src && [80, 83].includes(id) ? src.material.opacity : 0.044;
        if (item.material.transparent !== opacity < 1)
          item.material.needsUpdate = true;
        item.material.transparent = opacity < 1;
        item.material.opacity = opacity;
        item.material.depthWrite = opacity >= 1;
      }
      count++;
    }
    return count;
  }
  return { update, entries, clampParts, links, driveNut };
}

// Schematic quarter twist. Two strips share their front and rear tangencies.
// Width, slack and take-up travel are illustrative, never kit dimensions.
function driveBelt(T, root, pieces) {
  const V = T.Vector3,
    half = Math.PI / 2;
  const runs = [1, -1].map((sign) => {
    const mesh = new T.Mesh(
      new T.BufferGeometry(),
      new T.MeshStandardMaterial({
        color: sign > 0 ? 0xff6414 : 0x008fce,
        roughness: 0.56,
        side: T.DoubleSide,
      }),
    );
    mesh.frustumCulled = false;
    root.add(mesh);
    const dots = Array.from({ length: 25 }, () => {
      const o = new T.Mesh(
        new T.SphereGeometry(0.64, 10, 7),
        new T.MeshBasicMaterial({ color: 0xfff9e7 }),
      );
      root.add(o);
      return o;
    });
    return { sign, mesh, dots };
  });
  // The two strands pass on opposite sides of the crossbars in #87.
  // The shaft and wheel are already secured before the loose loop is seated.
  // dx and dy track the centre of the 20T wheel independently of the boom.
  function path(
    sign,
    open,
    dx,
    dy,
    loose,
    lift,
    short,
    feed,
    threading,
    front,
    slack,
    drop,
    spread,
    flare,
  ) {
    const line = [],
      widths = [];
    const knot = (x, y, z, a = 0) => {
      line.push(new V(x, y, sign * z));
      widths.push(new V(0, Math.cos(a), Math.sin(a)));
    };
    const R = 6.39 + 4.5 * slack,
      guideR = 3.77,
      wheelY = -55.5 + dy;
    const low = -55.5 - R,
      high = -50.25 - guideR + lift;
    if (short) {
      // The rest of the loose loop extends forward beyond the detail view.
      knot(397, sign > 0 ? low : high, 0, half);
      knot(548, sign > 0 ? low : high, 0, half);
    } else {
      // Lower the bight clear of the sleeve, spread it beyond the flange
      // and raise it from below before closing onto the pitch circle.
      if (front) {
        const alpha = half + (1.082 - half) * spread;
        const r = 4.9 + 20.75 * spread + flare;
        for (let j = 0; j <= 32; j++) {
          const a = Math.PI + ((alpha - Math.PI) * j) / 32;
          knot(
            (9 + feed) * (1 - spread) + r * Math.cos(a),
            -61.1 -
              drop *
                (1 - 0.37 * T.MathUtils.smoothstep(r * Math.sin(a), 14, 23)),
            r * Math.sin(a),
          );
        }
        if (!open || spread > 0)
          for (let j = 0; j <= 10; j++) {
            const a = alpha + ((half - alpha) * j) / 10;
            knot(46 - 4.1 * Math.cos(a), -61.25, 9 - 4.1 * Math.sin(a));
          }
      } else knot(46, -61.25, 4.9);
      for (let j = 0; j <= 72; j++) {
        const u = j / 72,
          a = half * T.MathUtils.smoothstep(u, 0.04, 0.95);
        knot(
          54 + 494 * u + (threading ? dx : dx * u),
          -61.25 +
            ((high + low) / 2 + 61.25) * u -
            ((sign * (high - low)) / 2) * Math.sin(a) -
            loose * 0.85 * Math.sin(Math.PI * u),
          4.82 * Math.cos(a),
          a,
        );
      }
    }
    const rear = (x, y) => knot(x + dx, y, 0, half);
    // Introduce a loose bight behind the already mounted pulley in the
    // channel between the flanges. Drawing both runs forward seats it.
    const setback = 9 * slack;
    let start = -half;
    if (sign > 0) {
      rear(553, low);
    } else {
      const gy = high + guideR,
        gap = gy - wheelY,
        span = 12 + setback;
      const a =
        Math.asin((R + guideR) / Math.hypot(span, gap)) - Math.atan2(gap, span);
      start = half + a;
      rear(558, high);
      for (let j = 1; j <= 12; j++) {
        const phi = (j * a) / 12;
        rear(558 + guideR * Math.sin(phi), gy - guideR * Math.cos(phi));
      }
    }
    for (let j = 0; j <= 40; j++) {
      const a = start * (1 - j / 40);
      rear(570 + setback + R * Math.cos(a), wheelY + R * Math.sin(a));
    }
    return { line, widths };
  }
  function update(n, u, sel, proof) {
    const short = n === 24 && u >= 1,
      tail = short || n === 26;
    root.visible =
      (sel === null || tail) &&
      ((tail && pieces.get(142).visible) ||
        (n === 1 && pieces.get(146).visible && pieces.get(81).visible) ||
        n === 51 ||
        n === 52 ||
        [53, 54, 55, 56, 57, 58, 59].includes(n));
    if (!root.visible) return;
    const front = true;
    const motion = n === 52 && !proof;
    const drop = motion
      ? 18 *
        (T.MathUtils.smoothstep(u, 0.02, 0.2) -
          T.MathUtils.smoothstep(u, 0.79, 0.94))
      : 0;
    const spread = motion
      ? T.MathUtils.smoothstep(u, 0.65, 0.79)
      : n === 51
        ? T.MathUtils.smoothstep(u, 2, 2.28)
        : n === 26
          ? 0
          : 1;
    const flare = motion
      ? 2.6 *
        (T.MathUtils.smoothstep(u, 0.65, 0.79) -
          T.MathUtils.smoothstep(u, 0.93, 1))
      : 0;
    const wheel = pieces.get(142);
    const dx = wheel.position.x - wheel.userData.origin.x;
    const dy = wheel.position.y - wheel.userData.origin.y;
    const slack = short ? 1 - T.MathUtils.smoothstep(u, 1.17, 1.92) : 0;
    const lift = short
      ? Math.min(
          1.8,
          Math.max(
            0,
            pieces.get(156).position.y - pieces.get(156).userData.origin.y,
          ),
        )
      : 0;
    // While threading the frame, the complete loop travels with the boom.
    // Keep the earlier tail-only assembly and the main gear lift independent.
    const feed = n === 51 ? dx : n === 26 ? dx * 0.45 : 0;
    const open = n === 51 || n === 26;
    const loose = open
      ? 1
      : n === 52
        ? 1 - T.MathUtils.smoothstep(u, 4.3, 4.88)
        : 0;
    const spin = open
      ? handCheckTurns(u)
      : n === 52
        ? T.MathUtils.smoothstep(u, 7.1, 7.93)
        : 0;
    for (const run of runs) {
      const { mesh, dots, sign } = run;
      const key = [
        open,
        dx,
        dy,
        loose,
        lift,
        short,
        feed,
        front,
        slack,
        drop,
        spread,
        flare,
      ].join("/");
      if (key !== run.key) {
        run.key = key;
        const { line, widths } = path(
          sign,
          open,
          dx,
          dy,
          loose,
          lift,
          short,
          feed,
          n === 51,
          front,
          slack,
          drop,
          spread,
          flare,
        );
        run.curve = new T.CurvePath();
        const pts = [],
          idx = [];
        // A solid section keeps the belt readable edge-on, including in
        // the axial cut through the idler. Backing thickness is illustrative.
        line.forEach((p, j) => {
          const dir = line[Math.min(line.length - 1, j + 1)]
            .clone()
            .sub(line[Math.max(0, j - 1)])
            .normalize();
          const normal = new V().crossVectors(dir, widths[j]).normalize();
          // Both halves end on the same radial seam.
          if (j === line.length - 1) normal.set(sign, 0, 0);
          const edge = widths[j].clone().multiplyScalar(2.02);
          const skin = normal.multiplyScalar(0.235);
          for (const [a, b] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ])
            pts.push(
              ...p
                .clone()
                .addScaledVector(edge, a)
                .addScaledVector(skin, b)
                .toArray(),
            );
          if (!j) return;
          run.curve.add(new T.LineCurve3(line[j - 1], p));
          for (let k = 0; k < 4; k++) {
            const a = (j - 1) * 4 + k,
              b = (j - 1) * 4 + ((k + 1) % 4);
            idx.push(a, b, a + 4, b, b + 4, a + 4);
          }
        });
        const h = 4 * (line.length - 1);
        idx.push(0, 2, 1, 0, 3, 2, h, h + 1, h + 2, h, h + 2, h + 3);
        let g = mesh.geometry;
        if (g.attributes.position?.count !== pts.length / 3) {
          g.dispose();
          mesh.geometry = g = new T.BufferGeometry();
          g.setIndex(idx);
          g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
        } else {
          g.attributes.position.array.set(pts);
          g.attributes.position.needsUpdate = true;
        }
        g.computeVertexNormals();
        g.computeBoundingBox();
        g.computeBoundingSphere();
      }
      dots.forEach((o, j) => {
        o.visible =
          front &&
          !proof &&
          ((n === 51 && u >= 2.14) || (n === 52 && u >= 7 && u < 8));
        if (o.visible && n === 51) {
          // Track the 20T wheel by its pitch circle, in opposite directions
          // on the outgoing and returning runs. Markers stay tangent to the belt.
          const length = run.curve.getLength();
          const travel = 2 * Math.PI * 6.39 * spin;
          const t =
            ((j + 0.5) / dots.length - (sign * travel) / length + 1) % 1;
          o.position.copy(run.curve.getPoint(t));
          const tangent = run.curve
            .getPoint(Math.min(1, t + 0.0005))
            .sub(run.curve.getPoint(Math.max(0, t - 0.0005)))
            .normalize();
          o.quaternion.setFromUnitVectors(new V(1, 0, 0), tangent);
          o.scale.set(4.1, 0.88, 0.88);
        } else if (o.visible) {
          o.scale.setScalar(1);
          o.quaternion.identity();
          o.position.copy(
            run.curve.getPoint(
              ((((j + 1 - sign * spin * 6.48) % 25) + 25) % 25) / 25,
            ),
          );
        }
      });
    }
  }
  return { update, root, runs };
}
