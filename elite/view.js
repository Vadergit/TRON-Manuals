const Viewer = (() => {
  const T = window.THREE,
    geometries = [],
    materials = {},
    pieces = new Map(),
    V = T?.Vector3;
  let dosing;
  let ink,
    classic = false;
  function setClassic(value) {
    if (classic === value) return;
    classic = value;
    if (!renderer) return;
    if (!classic) ink?.release();
    renderer.setPixelRatio(classic ? 2 : Math.min(2, devicePixelRatio || 1));
    resize();
  }
  let closeUp = false,
    slotNow = -1;
  let renderer,
    canvas,
    scene,
    camera,
    host,
    base,
    zoom,
    az,
    el,
    target,
    pivot,
    span,
    width,
    height,
    tracks = [],
    progress = 0,
    study,
    selection,
    mode;
  let detailTarget,
    plan,
    drag,
    guide,
    stageView,
    manualFrame = false;
  function screwAxis(o) {
    const d = shaftAxis[o.userData.type];
    if (!d) throw Error("Achse " + o.userData.id);
    return new V()
      .setComponent(Math.abs(d) - 1, Math.sign(d))
      .applyQuaternion(o.userData.q);
  }
  function line(points, o, offset) {
    if (offset.lengthSq() < 0.01) return;
    const center = o.geometry.boundingBox
      .getCenter(new V())
      .applyQuaternion(o.userData.q)
      .add(o.position)
      .sub(offset);
    // Lead directly to the mating face, not the midpoint of a long spacer.
    if ((mode === "braceFix" && o.userData.type === 28) ||
        (mode === "joinLeft" && o.userData.id === 81) ||
        (mode === "escFrame" && o.userData.id === 55)) center.x = 0;
    if (mode === "joinLeft" && o.userData.id === 8) {
      for (const id of [36,37]) {
        const hole = pieces.get(id).userData.home.clone();
        hole.x = 0;
        points.push(hole, hole.clone().add(offset));
      }
      return;
    }
    points.push(center, center.clone().add(offset));
  }
  function lines(points) {
    const attr = guide.geometry.attributes.position;
    points.forEach((pt, i) => attr.setXYZ(i, pt.x, pt.y, pt.z));
    guide.geometry.setDrawRange(0, points.length);
    attr.needsUpdate = true;
    guide.visible = points.length > 0;
  }
  function turn(o, axis, distance) {
    const profile = threads[o.userData.type];
    const angle = profile
      ? (2 * Math.PI * Math.min(distance, profile[2] - profile[1])) / profile[3]
      : distance * 0.55;
    o.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis, angle));
  }
  function pick(e) {
    const ray = new T.Raycaster(),
      rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: (2 * (e.clientX - rect.left)) / rect.width - 1,
        y: 1 - (2 * (e.clientY - rect.top)) / rect.height,
      },
      camera,
    );
    // A clipped shell must not intercept a click on an exposed part.
    const hits = ray.intersectObjects(
      [...pieces.values()].filter((o) => o.visible),
      true,
    );
    for (const { object, point } of hits) {
      if (!object.visible) continue;
      if (object.parent !== scene) return object.parent;
      if (isSectioned(object) && section.plane.distanceToPoint(point) < 0)
        continue;
      return object;
    }
  }
  function startDrag(e) {
    if (
      !plan ||
      e.shiftKey ||
      e.button !== 0 ||
      (mode === "boomGuide" && guideReview(progress))
    )
      return;
    const o = pick(e);
    const matches = tracks.filter((r) => r.object === o);
    if (!matches.length) return;
    const track =
      matches.find((r) => r.slot + 1 > progress * r.count) || matches.at(-1);
    const v = track.axis
      .clone()
      .multiplyScalar(mode === "freewheel" ? 1 : -1)
      .applyQuaternion(camera.quaternion.clone().invert());
    const len = Math.hypot(v.x, v.y);
    if (len < 0.14) return;
    pause();
    drag = {
      x: e.clientX,
      y: e.clientY,
      dx: v.x / len,
      dy: -v.y / len,
      track,
      start: Math.min(1, Math.max(0, progress * track.count - track.slot)),
      distance: Math.max(
        55,
        (len * track.gap * canvas.clientWidth) / (camera.right - camera.left),
      ),
    };
  }
  // Nuts are paired with their actual CAD fastener. Local +Z points
  // outward on locknuts. Plain servo nuts use the opposing stud axis.
  const studForNut = { 44: 43, 172: 171, 297: 296, 312: 311 };
  const lowerFrameSpacers = {
    245:[239,244], 246:[238,243], 247:[237,242], 248:[236,241], 249:[235,240],
    265:[254,260], 266:[258,261], 267:[256,262], 268:[257,263], 269:[259,264],
  };
  const capturedNut = { 470: 471, 364: 365 };
  const shaftAxis = {
    206: -2,
    20: -2,
    198: -2,
    199: -2,
    10: 3,
    30: -3,
    31: 2,
    76: -3,
    22: 2,
    69: 3,
    122: 2,
    140: 2,
    141: 2,
    152: -1,
    154: -1,
    160: -3,
    161: -3,
    168: 2,
    131: 3,
    15: 3,
    6: -3,
    2: -1,
    19: 3,
    24: -2,
    26: -3,
    34: -3,
    40: 3,
    44: -2,
    62: 3,
    63: 3,
    64: -1,
    92: -2,
    101: 3,
    116: -3,
    119: -2,
    56: 3,
    57: -3,
    120: 3,
    123: 3,
    129: 3,
    136: 2,
    142: 3,
    146: 3,
    189: 3,
  };
  const steel = [
    202, 203, 205, 206, 207, 208, 209, 17, 68, 197, 198, 199, 200, 2, 10, 11,
    14, 15, 19, 20, 22, 23, 24, 26, 30, 34, 40, 42, 44, 48, 54, 56, 57, 62, 63,
    64, 69, 76, 77, 83, 85, 87, 88, 89, 92, 94, 100, 101, 102, 104, 105, 108,
    110, 111, 112, 113, 114, 115, 116, 119, 120, 122, 123, 125, 126, 129, 130,
    131, 132, 134, 135, 136, 138, 140, 141, 142, 143, 144, 146, 147, 152, 154,
    156, 160, 161, 162, 164, 165, 167, 168, 169, 170, 171, 174, 175, 178,
    179, 181, 183, 186, 188, 189, 193, 195,
  ];
  // CAD types shared by both sides of the main and tail grips.
  const gripSpacer = type => type === 115 || type === 170;
  function mat(i) {
    if (gripSpacer(i))
      return (materials.gripSpacer ??= new T.MeshStandardMaterial({
        color: 0x365568, metalness: .48, roughness: .44, side: T.DoubleSide,
      }));
    if (i === 210) return materials.canopy;
    if (i === 213)
      return (materials.trim ??= new T.MeshStandardMaterial({
        color: 0x202329,
        roughness: 0.83,
      }));
    if (i === 211 || i === 212)
      return (materials.seal ??= new T.MeshStandardMaterial({
        color: 0xb61228,
        roughness: 0.65,
        side: T.DoubleSide,
      }));
    let key =
      i < 0
        ? i
        : steel.includes(i)
          ? 1
          : [
                16, 67, 196, 0, 27, 32, 35, 45, 49, 50, 65, 78, 149, 185, 191,
                194,
              ].includes(i)
            ? 2
            : [51, 52, 53, 54, 97, 173].includes(i)
              ? 3
              : [82, 90, 93].includes(i)
                ? 4
                : [107, 118, 184, 192].includes(i)
                  ? 5
                  : 0;
    if (!materials[key])
      materials[key] = new T.MeshStandardMaterial({
        color:
          key === -2
            ? 0x00acdf
            : key === -1
              ? 0xff641b
              : [0x4e5867, 0xced8e3, 0x27303b, 0xb59764, 0xb5bfce, 0x171c23][
                  key
                ],
        metalness: key < 0 ? 0.3 : key === 1 ? 0.81 : key === 2 ? 0.21 : 0.56,
        roughness: key === 1 ? 0.28 : 0.39,
        side: T.DoubleSide,
      });
    return materials[key];
  }
  let placements;
  function decode64(text) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text);
    const raw = atob(text);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return bytes;
  }
  async function init(node, payload) {
    host = node;
    if (!T) throw Error("WebGL");
    if (!globalThis.crypto?.subtle)
      throw Error("Web Crypto requires a secure context");
    // TRON3D v1: authenticated header, 96-bit nonce, ciphertext and 128-bit tag.
    const bytes = decode64(payload);
    const header = bytes.subarray(0, 8);
    if (
      bytes.length < 36 ||
      new TextDecoder().decode(header) !== "TRON3D\x01\x00"
    )
      throw Error("Unsupported TRON3D format");
    const key = await crypto.subtle.importKey(
      "raw",
      decode64(edition.material),
      "AES-GCM",
      false,
      ["decrypt"],
    );
    const compressed = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: bytes.subarray(8, 20),
        additionalData: header,
        tagLength: 128,
      },
      key,
      bytes.subarray(20),
    );
    const dataBuffer = await new Response(
      new Blob([compressed])
        .stream()
        .pipeThrough(new DecompressionStream("gzip")),
    ).arrayBuffer();
    const length = new DataView(dataBuffer).getUint32(0, true);
    placements = JSON.parse(
      new TextDecoder().decode(new Uint8Array(dataBuffer, 4, length)),
    );
    if (
      placements.length !== partTypes.length ||
      !placements.every(
        (r, i) =>
          r.length === 13 && r[0] === partTypes[i] && r.every(Number.isFinite),
      )
    )
      throw Error("TRON3D inventory mismatch");
    let off = 4 + Math.ceil(length / 4) * 4,
      lastYield = performance.now();
    while (off < dataBuffer.byteLength) {
      const [n, k] = new Uint32Array(dataBuffer, off, 2);
      off += 8;
      if (!n) {
        geometries.push(null);
        continue;
      }
      const geom = new T.BufferGeometry();
      geom.setAttribute(
        "position",
        new T.BufferAttribute(new Float32Array(dataBuffer, off, n * 3), 3),
      );
      off += 12 * n;
      geom.setIndex(
        new T.BufferAttribute(new Uint32Array(dataBuffer, off, k), 1),
      );
      off += 4 * k;
      if (geometries.length === 210) materials.canopy = canopyFinish(T, geom);
      geom.computeVertexNormals();
      geom.computeBoundingBox();
      geometries.push(geom);
      // Let the browser paint the loader and handle tab changes on slower phones.
      if (performance.now() - lastYield > 16) {
        await new Promise((resolve) => setTimeout(resolve, 0));
        lastYield = performance.now();
      }
    }
    if (geometries.length !== names.length)
      throw Error("TRON3D geometry count");
    renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    });
    renderer.localClippingEnabled = true;
    canvas = renderer.domElement;
    renderer.setPixelRatio(classic ? 2 : Math.min(2, devicePixelRatio || 1));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.79;
    scene = new T.Scene();
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10000);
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
    host.append(canvas);
    dosing = createThreadlock(
      T,
      scene,
      renderer,
      host,
      shade,
      mat,
      shaftAxis,
      ease,
      threads,
    );
    canvas.setAttribute(
      "aria-label",
      tr("3D-Modell drehen oder Bauteil auswählen"),
    );
    target = new V();
    pivot = new V();
    new ResizeObserver(resize).observe(host);
    const pointers = new Map();
    let tap;
    canvas.onpointerleave = () => inspection?.hooks.hover();
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      tap = [e.clientX, e.clientY];
      pointers.set(e.pointerId, tap);
      if (pointers.size === 1) startDrag(e);
      else {
        tap = null;
        drag = null;
      }
    };
    canvas.onpointermove = (e) => {
      const a = pointers.get(e.pointerId);
      if (!a) {
        if (inspection && e.pointerType === "mouse")
          inspection.hooks.hover(pick(e)?.userData.id, e);
        return;
      }
      const x = e.clientX,
        y = e.clientY;
      if (tap && Math.hypot(x - tap[0], y - tap[1]) > 4) tap = null;
      if (pointers.size > 1) {
        const b = [...pointers.values()].find((p) => p !== a);
        // Pinch to zoom and translate by the movement of the two-finger midpoint.
        target.add(
          new V(a[0] - x, y - a[1], 0)
            .applyQuaternion(camera.quaternion)
            .multiplyScalar(
              (camera.top - camera.bottom) / (2 * canvas.clientHeight),
            ),
        );
        adjust(
          Math.hypot(x - b[0], y - b[1]) /
            Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])),
        );
      } else if (drag) {
        const { dx, dy, track, start, distance } = drag;
        const d = (x - drag.x) * dx + (y - drag.y) * dy;
        if (!tap && Math.abs(d) > 2)
          window.seek(
            (track.slot + Math.max(0, Math.min(1, start + d / distance))) /
              track.count,
          );
      } else if (e.shiftKey || e.buttons === 2) {
        manualFrame = true;
        target.add(
          new V(a[0] - x, y - a[1], 0)
            .applyQuaternion(camera.quaternion)
            .multiplyScalar((camera.top - camera.bottom) / canvas.clientHeight),
        );
      } else {
        if (guideMount() || [433,496].includes(tracks[0]?.object.userData.id) || (tracks[0]?.object.userData.id === 364 && slotNow === 0)) manualFrame = true;
        az -= (x - a[0]) * 0.009;
        el = Math.max(-1.53, Math.min(1.53, el + (y - a[1]) * 0.009));
      }
      pointers.set(e.pointerId, [x, y]);
      draw();
    };
    canvas.onpointerup = (e) => {
      pointers.delete(e.pointerId);
      drag = null;
      if (!tap || document.body.classList.contains("inTour")) return;
      if (inspection) return inspection.hooks.select(pick(e)?.userData.id);
      select(pick(e));
    };
    canvas.onpointercancel = canvas.onlostpointercapture = (e) =>
      pointers.delete(e.pointerId);
    canvas.oncontextmenu = (e) => e.preventDefault();
    canvas.onwheel = (e) => {
      e.preventDefault();
      adjust(Math.exp(-e.deltaY * 0.0016));
    };
    canvas.ondblclick = reset;
  }
  function select(o) {
    if (selection) selection.material = selection.userData.normal;
    selection = o;
    if (o) o.material = mat(-2);
    document.querySelector("#selection").textContent = o
      ? tr(o.userData.label || names[o.userData.type])
      : "";
    draw();
  }
  function adjust(f) {
    manualFrame = true;
    zoom = Math.max(
      0.45,
      Math.min(
        document.body.classList.contains("inTour") || inspection || mode === "tailRod" || mode === "boomGuide" || closeUp || mode === "mainshaft" ? 75 : 12,
        zoom * f,
      ),
    );
    draw();
  }
  function resize() {
    if (!host.clientWidth || !host.clientHeight || !base) return;
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    draw();
  }
  function orient() {
    const a = az + (stageView ? stageView[0] - base[0] : 0);
    const elevation = el + (stageView ? stageView[1] - base[1] : 0);
    const focus = driverSpacerId && !closeUp && stageView
      ? target.clone().addScaledVector(tracks[0].axis, stageView[2] ?? 0)
      : target;
    camera.position
      .set(
        Math.sin(a) * Math.cos(elevation),
        Math.sin(elevation),
        Math.cos(a) * Math.cos(elevation),
      )
      .multiplyScalar(3500)
      .add(focus);
    camera.lookAt(focus);
    // Work with the guide facing up, as shown on page 24.
    if (mode === "boomGuide" || mode === "stack") camera.rotateZ(Math.PI);
    camera.updateMatrixWorld();
  }
  let section,
    sliced = false;
  const variants = new Map();
  // Cosmetic relief in the local coordinates of each fastener. Meshes stay unchanged.
  // Axis, beginning and end of the textured shank, visual spacing (mm).
  // Visual spacing only: the CAD provides smooth mating cylinders, not a pitch.
  const sleeveSpacing = 1;
  const pinionSpacing = 0.8;
  const sliderSpacing = 0.75; // Visual spacing only, no pitch specified.
  // TR702-715. Match both straight bore ends to the threaded shank,
  // excluding the entrance chamfers at |z| = 60.5…61 mm.
  const spindleScrew = ["z", 6.3, 21.75, 0.75];
  const boreEnd = 60.5;
  // Illustrative spacing shared by the M9 housing and mating nut.
  const lockSpacing = 0.75;
  const tailNutPitch = .5;
  const threads = {
    // M4 cross bolts. Limit the thread to the nut end, clear of both chamfers.
    142: ["z", -28.2, -23, .7, 1.95],
    101: ["z", -26, -20, .7, 2],
    102: ["z", .2, 4.8, .7, 2],
    // Reduced tail spindle ends and straight locknut bore, excluding chamfers.
    165: ["z", 22, 26.85, tailNutPitch, 1.45],
    11: ["z", -1.95, 1.567, tailNutPitch, 1.25],
    mainBladeBolt: ["y", -36.95, -25, .8, 2.42],
    tailBladeBolt: ["y", -21.2, -13, .5, 1.45],
    201: ["y", 0.25, 7.4, lockSpacing, 4.5],
    209: ["z", -1.25, 1.25, lockSpacing, 4.25],
    202: ["y", 16, 19.9, 0.45, 1.05],
    206: ["y", 2.5, 8.3, 0.45],
    20: ["y", 2.5, 12.25, 0.45],
    198: ["y", 1.4, 7.25, 0.45],
    199: ["y", 1.4, 7.25, 0.45],
    // Left-hand pair on the reduced sleeve end and the slider plate bore.
    173: ["z", 10.75, 17, sliderSpacing, 3.95],
    176: ["y", -3.25, 2.45, sliderSpacing, 3.75],
    105: [
      "z",
      boreEnd - (spindleScrew[2] - spindleScrew[1]),
      boreEnd,
      spindleScrew[3],
      3.15,
    ],
    // Only the reduced end below the bearing and the straight nut bore.
    // The two parts have opposite local Z axes.
    51: ["z", 11.8, 16, pinionSpacing, 4.9],
    54: ["z", 0.25, 3.75, pinionSpacing, 4.15],
    137: ["y", -4, 1.5, sleeveSpacing, 13.25],
    139: ["y", 2.1, 6.9, sleeveSpacing, 13.5],
    30: ["z", -11.5, -0.2, 0.5],
    31: ["y", -3.25, -0.75, 0.5],
    71: ["z", -4.25, 0.15, 0.75],
    195: ["z", -29.8, -0.2, 0.45],
    10: ["z", -29.7, 0, 0.5],
    22: ["y", -10.25, -4.5, 0.4],
    69: ["z", -11.7, 0, 0.45],
    122: ["y", -8.25, -4.5, 0.5],
    140: ["y", -15.4, -11, 0.5],
    141: ["y", -4.25, 0, 0.5],
    152: ["x", 1.7, 11.4, 0.5],
    154: ["x", 1.7, 13.4, 0.5],
    160: ["z", 2.5, 5.1, 0.5],
    161: ["z", 6.3, 8.25, 0.45],
    168: ["y", -7.3, -4.5, 0.45],
    131: ["z", -28, 0, 0.5],
    6: ["z", 0.25, 11, 0.7],
    15: ["z", -18, 0, 0.5],
    146: ["z", -13.7, 0, 0.5],
    143: ["z", -22.25, -11.46, 0.45],
    144: ["z", 7.96, 19.75, 0.45],
    34: ["z", 1.35, 5.8, 0.45],
    26: ["z", 1.35, 7.8, 0.45],
    116: spindleScrew,
    119: ["y", 2.5, 6.2, 0.45],
    120: ["z", -2.6, 0, 0.4],
    136: ["y", -4, 0, 0.4],
    56: ["z", -8, 0, 0.7],
    57: ["z", 0.25, 5, 0.7],
    2: ["x", 1.7, 7.4, 0.5],
    64: ["x", 1.7, 9.4, 0.5],
    ...Object.fromEntries(
      [19, 40, 62, 63, 123, 129, 189].map((i) => [i, ["z", -26, 0, 0.5]]),
    ),
    ...Object.fromEntries([24, 44, 92].map((i) => [i, ["y", 2.5, 16, 0.45]])),
  };
  function shade(source, type, plane) {
    const key = [
      source.id,
      type,
      plane?.constant,
      plane?.normal.toArray(),
    ].join("/");
    if (variants.has(key)) return variants.get(key);
    const m = source.clone();
    if (plane) {
      m.clippingPlanes = [plane];
      m.side = T.FrontSide;
    }
    if (type) {
      const [axis, start, end, pitch, threadRadius] = threads[type],
        radial = { x: "yz", y: "zx", z: "xy" }[axis];
      m.customProgramCacheKey = () => "thread" + type;
      m.onBeforeCompile = (shader) => {
        shader.vertexShader =
          "varying vec3 shaftPos;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nshaftPos=position;",
          );
        shader.fragmentShader =
          "varying vec3 shaftPos;\n" +
          shader.fragmentShader.replace(
            "#include <color_fragment>",
            `#include <color_fragment>
          float along=shaftPos.${axis};
          vec2 radial=shaftPos.${radial};
          float angle=atan(radial.y,radial.x);
          float band=along*(6.2831853/${pitch.toFixed(4)})${type === 173 || type === 176 ? "+" : "-"}angle;
          ${
            type === 143 || type === 144
              ? `
            // The grooved end is LH. The opposite end is RH.
            if(along>${start.toFixed(3)} && along<${end.toFixed(3)}) band+=2.0*angle;
            if(abs(along-${type === 143 ? "(-7.5)" : "5.7"})<0.52)diffuseColor.rgb=vec3(1.,.13,.002);
          `
              : ""
          }
          ${
            threadRadius
              ? `
          // Restrict the helix to the bore or spigot, leaving bearing seats untouched.
          // Mirror only the extent, keeping the same thread hand at both ends.
          ${type === 105 || type === 165 ? "along=abs(along);" : ""}
          float r = length(radial);
          float ridge = cos(band + ${type === 137 ? ((2 * Math.PI * 6.25) / pitch).toFixed(6) : "0.0"});
          float aa = 1.0 - smoothstep(2.8,6.5,fwidth(band));
          if(abs(r-${threadRadius.toFixed(3)})<0.035 && along>${start.toFixed(3)} && along<${end.toFixed(3)}){
            ${[11, 101, 102, 142, 105, 165, 173, 176, 201, 202, 209, "mainBladeBolt", "tailBladeBolt"].includes(type) ? "" : "diffuseColor.rgb = mix(diffuseColor.rgb,vec3(0.96,0.44,0.12),0.55);"}
            diffuseColor.rgb *= .7 + .56 * ridge * aa;
          }`
              : `
          float visibility=1.0-smoothstep(2.2,5.0,fwidth(band));
          if((${type === 57 || type === 6 ? "length(radial)>1.96 && " : ""}along>${start.toFixed(3)} && along<${end.toFixed(3)})${type === 143 ? " || (along>11.46 && along<22.25)" : type === 144 ? " || (along> -39.75 && along< -27.96)" : ""}){
            diffuseColor.rgb*=1.0+visibility*(0.51*cos(band)-0.32);
          }`
          }
          `,
          );
      };
    }
    variants.set(key, m);
    return m;
  }
  // Each cut is fixed relative to its solid (the tail shaft slides parallel
  // to its section). Cache in part coordinates so motion needs no re-meshing.
  const sectionCache = new Map(),
    hatchMaterials = new Map();
  function capGeometry(o, plane) {
    o.updateMatrix();
    const local = plane.clone().applyMatrix4(o.matrix.clone().invert());
    if (!o.geometry.boundingBox.intersectsPlane(local)) return null;
    const outward = local.normal.clone().negate();
    const u = new V(
      Math.abs(outward.x) < 0.8 ? 1 : 0,
      Math.abs(outward.x) < 0.8 ? 0 : 1,
      0,
    )
      .cross(outward)
      .normalize();
    const v = outward.clone().cross(u);
    const pos = o.geometry.attributes.position,
      idx = o.geometry.index.array;
    const d = new Float64Array(pos.count),
      x = d.slice(),
      y = d.slice(),
      p = new V();
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i);
      d[i] = local.distanceToPoint(p);
      x[i] = p.dot(u);
      y[i] = p.dot(v);
    }
    // Intersect each triangle with the plane. Use identical endpoint order
    // across shared edges and a half-open interval at vertices on the cut.
    const edges = [],
      levels = new Set();
    function cross(a, b) {
      if (d[a] > d[b]) return cross(b, a);
      const f = d[a] / (d[a] - d[b]);
      return [x[a] + f * (x[b] - x[a]), y[a] + f * (y[b] - y[a])];
    }
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i],
        b = idx[i + 1],
        c = idx[i + 2];
      const A = d[a] < 0,
        B = d[b] < 0,
        C = d[c] < 0;
      if (A === B && B === C) continue;
      let left = A !== B ? cross(a, b) : cross(a, c);
      let right = B !== C ? cross(b, c) : cross(a, c);
      if (left[1] === right[1]) continue;
      if (left[1] > right[1]) [left, right] = [right, left];
      const [x0, y0] = left,
        [x1, y1] = right;
      levels.add(y0);
      levels.add(y1);
      edges.push({
        y0,
        y1,
        at: (z) => x0 + (x1 - x0) * ((z - y0) / (y1 - y0)),
      });
    }
    // Even-odd fill per solid. Pair crossings separately on every strip
    // so a bore, groove or disconnected island never gets a convex lid.
    const sorted = [...levels].sort((a, b) => a - b);
    edges.sort((a, b) => a.y0 - b.y0);
    let active = [],
      cursor = 0;
    const vertices = [],
      uv = [];
    function emit(a, b) {
      p.copy(outward)
        .multiplyScalar(local.constant)
        .addScaledVector(u, a)
        .addScaledVector(v, b);
      vertices.push(p.x, p.y, p.z);
      uv.push(a, b);
    }
    for (let i = 1; i < sorted.length; i++) {
      const lo = sorted[i - 1],
        hi = sorted[i],
        mid = (lo + hi) / 2;
      if (hi - lo < 1e-8) continue;
      while (cursor < edges.length && edges[cursor].y0 <= lo)
        active.push(edges[cursor++]);
      active = active
        .filter((e) => e.y1 >= hi)
        .sort((a, b) => a.at(mid) - b.at(mid));
      if (active.length % 2) continue;
      for (let j = 0; j < active.length; j += 2) {
        const a = active[j],
          b = active[j + 1];
        const l = a.at(lo),
          r = b.at(lo),
          L = a.at(hi),
          R = b.at(hi);
        if (r - l > 1e-8) {
          emit(l, lo);
          emit(r, lo);
          emit(R, hi);
        }
        if (R - L > 1e-8) {
          emit(l, lo);
          emit(R, hi);
          emit(L, hi);
        }
      }
    }
    if (!vertices.length) return null;
    const geom = new T.BufferGeometry();
    geom.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geom.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    return geom;
  }
  function hatch(hot, sign, spacer) {
    const key = hot + ":" + sign + ":" + spacer;
    if (hatchMaterials.has(key)) return hatchMaterials.get(key);
    const m = new T.MeshBasicMaterial({
      color: hot ? 0xffac67 : spacer ? 0x42637a : 0xa9c0d5,
      toneMapped: false,
    });
    m.customProgramCacheKey = () => "section" + sign;
    m.onBeforeCompile = (shader) => {
      shader.vertexShader =
        "varying vec2 cutUV;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\ncutUV=uv;",
        );
      shader.fragmentShader =
        "varying vec2 cutUV;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `#include <color_fragment>
        float s=(cutUV.x + ${sign}.0*cutUV.y)*0.43;
        float aa=max(fwidth(s)*0.55,0.008);
        float line=1.0-smoothstep(0.055-aa,0.055+aa,abs(fract(s)-0.5));
        diffuseColor.rgb*=1.0-0.5*line*(1.0-smoothstep(0.18,0.48,aa));`,
        );
    };
    hatchMaterials.set(key, m);
    return m;
  }
  // True transverse section between the two mounting holes, in the final pose.
  function finProfile() {
    const inset = document.createElement("button");
    inset.className = "finProfile";
    inset.setAttribute("aria-pressed", "false");
    inset.onclick = () => {
      window.pause();
      inset.setAttribute(
        "aria-pressed",
        String(inset.getAttribute("aria-pressed") !== "true"),
      );
    };
    const img = document.createElement("canvas");
    img.width = 480;
    img.height = 350;
    const ctx = img.getContext("2d"),
      p = new V();
    const section = new T.Plane(new V(0, 0, 1), -916.01);
    for (const id of [500, 581, 583]) {
      const o = pieces.get(id),
        cap = capGeometry(o, section);
      if (!cap) continue;
      const profile = new Path2D();
      const pos = cap.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        p.fromBufferAttribute(pos, i).applyMatrix4(o.matrix);
        const x =
            240 + (p.x - 20) * 10 + (id === 581 ? -55 : id === 583 ? 55 : 0),
          y = 175 - (p.y + 76.8) * 10;
        if (i % 3 === 0) profile.moveTo(x, y);
        else profile.lineTo(x, y);
        if (i % 3 === 2) profile.closePath();
      }
      ctx.fillStyle = id === 500 ? "#364961" : "#ef540c";
      ctx.fill(profile);
      if (id !== 500) {
        // Trace the actual contact edge of the cut, including its slight camber.
        const mask = ctx.getImageData(0, 0, img.width, img.height);
        const right = id === 583,
          dir = right ? 1 : -1;
        ctx.beginPath();
        for (let y = 80; y <= 270; y++) {
          for (let x = 240 + dir * 145; Math.abs(x - 240) < 220; x += dir) {
            const i = 4 * (y * img.width + x);
            if (mask.data[i] > 205 && mask.data[i + 3] > 150) {
              ctx.lineTo(x, y);
              break;
            }
          }
        }
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#933211";
        ctx.stroke();
      }
      cap.dispose();
    }
    ctx.strokeStyle = "#e5500c";
    ctx.lineWidth = 4;
    for (const x of [63, 417]) {
      const dir = x < 240 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(x, 175);
      ctx.lineTo(x + 34 * dir, 175);
      ctx.moveTo(x + 23 * dir, 164);
      ctx.lineTo(x + 34 * dir, 175);
      ctx.lineTo(x + 23 * dir, 186);
      ctx.stroke();
    }
    ctx.fillStyle = "#334860";
    ctx.textAlign = "center";
    ctx.font = "bold 31px system-ui";
    ctx.fillText(tr("Heckrohr"), 240, 184);
    inset.append(img, tr("Rundung zum Rohr") + " ⤢");
    host.append(inset);
  }
  // Use the actual seat for both picking and rendering. A washer may still be
  // moving with its bearing after its own insertion stage has finished.
  function isSectioned(o) {
    if (!sliced || highlightIds.size || !section.ids.has(o.userData.id))
      return false;
    return (
      !thrustRaces[mode] ||
      o.position.distanceToSquared(o.userData.home) < 1e-10
    );
  }
  function showSection(id, o, plane) {
    // Opposite views of the same grip need opposite cap normals (pages 19–20).
    const prev = sectionCache.get(id);
    if (!prev || !prev.plane.equals(plane) || !prev.q.equals(o.quaternion)) {
      prev?.geom?.dispose();
      sectionCache.set(id, {
        geom: capGeometry(o, plane), plane: plane.clone(), q: o.quaternion.clone(),
      });
    }
    const { geom } = sectionCache.get(id);
    if (!geom) {
      if (o.userData.cap) o.userData.cap.visible = false;
      return;
    }
    const material = hatch(
      o.material === mat(-1) || o.material === mat(-2),
      id % 2 ? 1 : -1,
      gripSpacer(o.userData.type),
    );
    if (!o.userData.cap) {
      o.userData.cap = new T.Mesh(geom, material);
      o.add(o.userData.cap);
    }

    o.userData.cap.geometry = geom;
    o.userData.cap.material = material;
    o.userData.cap.visible = true;
  }
  // The first stage holds the intact grip until the thrust bearing starts moving.
  const bearingLead = 0.38;
  function cut() {
    if (section?.pinReview || thrustRaces[mode] || mode === "greaseGrip") section.manual = true;
    sliced = !!section && !sliced;
    if (mode === "boomGuide" && guideReview(progress)) {
      [az, el] = sliced ? base : guideAngle;
    }
    document.querySelector("#cut").setAttribute("aria-pressed", String(sliced));
    draw();
  }
  let highlightIds = new Set(),
    ghost;
  function highlight(ids) {
    highlightIds = new Set(ids);
    draw();
  }
  // Dimension the inner socket faces, not the ball centres or the overall rod.
  // The text is a target from the manual, not a live measurement of the CAD.
  function linkageDimension() {
    const overlay = host.querySelector(".rodSize");
    if (!overlay) return;
    overlay.hidden = !!highlightIds.size || !!selection;
    if (overlay.hidden) return;
    const w = host.clientWidth,
      h = host.clientHeight;
    const ratio = Math.min(2, devicePixelRatio || 1);
    if (
      overlay.width !== Math.round(w * ratio) ||
      overlay.height !== Math.round(h * ratio)
    ) {
      overlay.width = Math.round(w * ratio);
      overlay.height = Math.round(h * ratio);
    }
    const ctx = overlay.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (mode === "rodCheck") {
      const {u,close,below} = rodShot(progress);
      const good = u >= 3;
      const caption = tr(close > .5 ? (u < 2 ? "Aussenseite" : "Wechsel zur Innenseite")
        : good ? "Leichter Bogen · schematisch verstärkt" : "Zu gerade · zu wenig Vorspannung");
      overlay.setAttribute("aria-label",caption);
      ctx.save();
      ctx.textAlign = "center"; ctx.font = "bold 13px system-ui";
      if (close > .5) {
        ctx.globalAlpha = 2*close-1;
        ctx.fillStyle = "#ffffffef"; ctx.fillRect(w/2-102,h*.86-18,204,26);
        ctx.fillStyle = "#24364f"; ctx.fillText(caption,w/2,h*.86);
      } else {
        ctx.globalAlpha = below*(1-2*close);
        const r = Math.min(180,w*.39);
        ctx.translate(w/2,h*.72);
        ctx.fillStyle = "#ffffffef";
        ctx.fillRect(-r-12,-15,2*r+24,66);
        ctx.strokeStyle = "#677892"; ctx.lineWidth = 1.5;
        ctx.setLineDash([5,4]);
        ctx.beginPath(); ctx.moveTo(-r,0); ctx.lineTo(r,0); ctx.stroke();
        ctx.setLineDash([]); ctx.strokeStyle = good ? "#007959" : "#ba3614"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-r,0); ctx.quadraticCurveTo(0,good ? 38 : 2,r,0); ctx.stroke();
        ctx.fillStyle = "#24364f";
        for (const x of [-r,r]) {
          ctx.beginPath(); ctx.arc(x,0,5,0,2*Math.PI); ctx.fill();
        }
        ctx.fillText(caption,0,40,2*r+12);
      }
      ctx.restore();
      return;
    }
    if (mode === "gearCheck") {
      overlay.setAttribute("aria-label",tr("Die acht äusseren Schrauben niemals lösen!"));
      // Project the fixed head centres only while the underside faces the camera.
      const facing = -camera.position.clone().sub(target).normalize().y;
      if (facing < .22) return;
      ctx.save();
      ctx.globalAlpha = ease((facing-.22)/.32);
      const radius = Math.max(6, 4.6*w/(camera.right-camera.left));
      for (let id=336; id<=343; id++) {
        const point = pieces.get(id).position.clone().project(camera);
        ctx.beginPath();
        ctx.arc((1+point.x)*w/2,(1-point.y)*h/2,radius,0,2*Math.PI);
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#fff";
        ctx.stroke();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = "#ce210e";
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    if (mode === "springPreload") {
      const {turns} = preloadShot(progress);
      const point = new V(41.8,-76.25,86.65).project(camera);
      const x = (1+point.x)*w/2, y = (1-point.y)*h/2;
      const label = progress < 2/3 ? tr("Inbus 2,5 mm") : Math.floor(turns)+" / 4  ↻";
      overlay.setAttribute("aria-label",label);
      ctx.save();
      ctx.lineWidth = 3;
      if (!sliced) {
        ctx.beginPath();
        ctx.arc(x,y,Math.max(12,4*w/(camera.right-camera.left)),0,2*Math.PI);
        ctx.strokeStyle = "white"; ctx.lineWidth = 6; ctx.stroke();
        ctx.strokeStyle = "#f4560a"; ctx.lineWidth = 3; ctx.stroke();
      }
      const counting = progress >= 2/3;
      const compact = h < 300 || w < 380;
      const width = compact ? 132 : 156;
      const height = counting ? (compact ? 45 : 54) : 34;
      const left = (w - width) / 2, top = compact ? 6 : 10;
      ctx.beginPath();
      ctx.roundRect(left, top, width, height, 12);
      ctx.fillStyle = "#102940";
      ctx.shadowColor = "rgba(0, 12, 28, .45)";
      ctx.shadowBlur = 9;
      ctx.shadowOffsetY = 3;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.font = counting ? (compact ? "800 19px system-ui" : "800 23px system-ui") : "bold 15px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff";
      ctx.fillText(label, w/2, top + (counting ? (compact ? 18 : 22) : 17));
      if (counting) {
        const segment = (width - 36) / 4;
        for (let i = 0; i < 4; i++) {
          const x0 = left + 12 + i * (segment + 4), y0 = top + height - 13;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(x0, y0, segment, 5, 2.5);
          ctx.fillStyle = "#577188";
          ctx.fill();
          ctx.clip();
          ctx.fillStyle = "#ff782e";
          ctx.fillRect(x0, y0, segment * Math.max(0, Math.min(1, turns - i)), 5);
          ctx.restore();
        }
      }
      ctx.restore();
      return;
    }
    if (mode === "boomTension") {
      overlay.hidden = progress < .25;
      if (overlay.hidden) return;
      overlay.setAttribute("aria-label", tr("Heckrohr zurückziehen"));
      const start = new V(20,-74,190).project(camera);
      // Project a fixed 21 mm arrow along the boom at every zoom level.
      const end = new V(20,-74,211).project(camera);
      const x = (end.x-start.x)*w/2, y = (start.y-end.y)*h/2;
      const scale = Math.hypot(x,y)/57;
      if (!scale) return;
      ctx.save();
      ctx.translate((1+start.x)*w/2, (1-start.y)*h/2);
      ctx.rotate(Math.atan2(y,x));
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.moveTo(0,0); ctx.lineTo(57,0);
      ctx.moveTo(45,-10); ctx.lineTo(57,0); ctx.lineTo(45,10);
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 8; ctx.stroke();
      ctx.strokeStyle = "#172b42"; ctx.lineWidth = 4; ctx.stroke();
      ctx.restore();
      return;
    }
    if (directionCheck()) {
      overlay.setAttribute("aria-label", tr(mode === "beltCheck51" ? "Riemenlauf prüfen" : "Drehrichtung prüfen"));
      drawRotation(ctx, w, h);
      return;
    }
    if (edgeCheck) return;
    if (wiringView?.overview) {
      const small = w < 510;
      ctx.font = "bold " + (small ? 10 : 12) + "px system-ui";
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      const labels = [];
      const tracks = Wiring.leads.map(([, c, id], i) => {
        // Anchor TAIL on the outer end of its case, clear of the FBL deck in plan view.
        const point = (
          id === 161
            ? new V(63, -125, 127)
            : new T.Box3().setFromObject(pieces.get(id)).getCenter(new V())
        ).project(camera);
        const name = tr(rows.filter((r) => +r[0] === 54)[3 + i][1]);
        labels.push(Wiring.port(i) + " · " + name);
        return {
          x: ((1 + point.x) * w) / 2,
          y: ((1 - point.y) * h) / 2,
          color: "#" + c.toString(16).padStart(6, "0"),
          label: small ? Wiring.port(i) : labels[i],
          i,
        };
      });
      overlay.setAttribute("aria-label", labels.join(", "));
      for (const top of [true, false]) {
        const line = tracks
          .filter((o) => [2, 3, 4].includes(o.i) === top)
          .sort((a, b) => a.x - b.x);
        line.forEach(({ x, y, color, label, i: channel }, i) => {
          if (x < 0 || x > w || y < 0 || y > h) return;
          const tx = ((i + 0.5) * w) / line.length,
            ty = top ? 18 : h - 18;
          const width = ctx.measureText(label).width + 14;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(tx, ty);
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.strokeStyle = "white";
          ctx.stroke();
          ctx.fill();
          ctx.beginPath();
          ctx.roundRect(tx - width / 2, ty - 11, width, 22, 6);
          ctx.fill();
          ctx.fillStyle = Wiring.ink(channel);
          ctx.fillText(label, tx, ty, w/line.length-15);
        });
      }
      return;
    }
    if (
      mode === "armLock" ||
      mode === "z22" ||
      tensionSetup ||
      driverSpacerId ||
      thrustRaces[mode] ||
      mode === "tailRod" ||
      mode === "servoBalls" ||
      mode === "beltPusher" ||
      mode === "boomGuide"
    ) {
      const screen = (point) => {
        point.project(camera);
        return [((1 + point.x) * w) / 2, ((1 - point.y) * h) / 2];
      };
      const small = w < 470 || h < 220;
      const font = small ? 11 : 13;
      ctx.font = "bold " + font + "px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      function tag(x, y, text, color) {
        const width = ctx.measureText(text).width + 18;
        x = Math.max(width / 2 + 3, Math.min(w - width / 2 - 3, x));
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(x - width / 2, y - 11, width, 22, 6);
        ctx.fill();
        ctx.fillStyle = "white";
        ctx.fillText(text, x, y);
      }
      if (driverSpacerId) {
        const shim = pieces.get(driverSpacerId);
        const fade = ease(progress / .12) * (1 - ease((progress - .74) / .18));
        const label = tr("Distanzhülse B bleibt am Hebel");
        overlay.removeAttribute("aria-label");
        if (!shim || !fade) return;
        // Point to the lower edge of the actual sleeve, without covering its face.
        const box = new T.Box3().setFromObject(shim);
        const edge = box.getCenter(new V());
        edge.y = box.min.y;
        const [x,y] = screen(edge);
        if (x < 0 || x > w || y < 0 || y > h) return;
        overlay.setAttribute("aria-label",label);
        const tx = w*.74, ty = h*.79, color = "#006782";
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.beginPath();
        ctx.moveTo(x,y);
        ctx.lineTo(tx,ty);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
        tag(tx,ty,label,color);
        ctx.restore();
        return;
      }
      if (mode === "beltPusher") {
        overlay.removeAttribute("aria-label");
        // The two silhouettes only describe the clearance in the rear view.
        if (beltCheck(progress * 6) < 1 ||
            camera.getWorldDirection(new V()).z > -0.99998) return;
        const [left, top] = screen(new V(16, -62.56, 955.82));
        const [right, bottom] = screen(new V(24, -63, 958.42));
        if (bottom - top < 2 || left < 0 || right > w || top < 0 || bottom > h - 35) return;
        const label = tr("Abstand prüfen");
        overlay.setAttribute("aria-label", label);
        const color = "#ffcd38";
        const length = small ? 14 : 23;
        ctx.save();
        ctx.globalAlpha = ease((progress - 0.99) / 0.009);
        ctx.lineWidth = small ? 1 : 1.6;
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.shadowColor = "#141b28";
        ctx.shadowBlur = 2;
        ctx.setLineDash(small ? [4, 2] : [6, 3]);
        ctx.beginPath();
        for (const y of [top, bottom]) {
          ctx.moveTo(left, y);
          ctx.lineTo(right, y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        for (const fraction of [1.5 / 8, 6.5 / 8]) {
          const x = left + (right - left) * fraction;
          const y = bottom + 3;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - 4, y + 6);
          ctx.lineTo(x + 4, y + 6);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(x, y + 5);
          ctx.lineTo(x, y + length);
          ctx.stroke();
        }
        tag((left + right) / 2, Math.min(h - 13, bottom + length + 18), label, "#075b85");
        ctx.restore();
        return;
      }
      if (mode === "servoBalls") {
        overlay.removeAttribute("aria-label");
        if (progress * 3 >= 0.79) return;
        const arm = pieces.get(42);
        // Project the stud axis into the arm plane, excluding its axial offset.
        const hub = arm.userData.home;
        const hole = pieces.get(43).userData.home.clone();
        hole.x = hub.x;
        const [x, y] = screen(hub.clone());
        const [x2, y2] = screen(hole);
        const top = Math.max(28, Math.min(y, y2) - h * 0.24);
        if (Math.abs(x2 - x) < 50 || top + 8 > Math.min(y, y2)) return;
        const color = "#075b85";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, top);
        ctx.lineTo(x2, top);
        ctx.lineTo(x2, y2);
        for (const [cx, cy] of [
          [x, y],
          [x2, y2],
        ]) {
          ctx.moveTo(cx - 5, cy);
          ctx.lineTo(cx + 5, cy);
          ctx.moveTo(cx, cy + 5);
          ctx.lineTo(cx, cy);
          ctx.moveTo(cx - 4, top + 4);
          ctx.lineTo(cx + 4, top - 4);
        }
        ctx.strokeStyle = "white";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.7;
        ctx.stroke();
        const size = phaseData.servoBalls[0][0];
        tag((x + x2) / 2, top, size, color);
        overlay.setAttribute(
          "aria-label",
          size + " · " + tr("Mitte bis Mitte"),
        );
        return;
      }
      if (mode === "z22") {
        const label = tr("Bohrungen prüfen");
        overlay.setAttribute("aria-label", label);
        if (progress >= 0.32 || sliced || az !== 0 || el !== 0) return;
        const [x, y] = screen(
          pieces
            .get(562)
            .userData.home.clone()
            .add(new V(0, 0, 5)),
        );
        const radius = (1.28 * w) / (camera.right - camera.left) + 3;
        const color = "#075b85";
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.moveTo(x, y - radius);
        ctx.lineTo(x, 18);
        ctx.lineWidth = 4;
        ctx.strokeStyle = "white";
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = color;
        ctx.stroke();
        tag(x, 16, label, color);
        return;
      }
      if (mode === "armLock") {
        const nut = progress >= .5;
        const label = tr(nut ? "Hier kontern" : "Nur leicht anziehen!");
        const hold = tr("Hier festhalten");
        overlay.setAttribute("aria-label",nut ? hold + " · " + label : label);
        function callout(point, text, right, color) {
          const [x,y] = screen(point);
          if (x<0 || x>w || y<0 || y>h) return;
          const half = ctx.measureText(text).width/2+10;
          const tx = right ? w-half-5 : Math.max(half+5,x-w*.29);
          const ty = Math.max(16,Math.min(h-16,y+(nut ? 1 : -1)*h*(right ? .21 : .15)));
          ctx.beginPath(); ctx.moveTo(tx,ty); ctx.lineTo(x,y);
          ctx.lineWidth=4; ctx.strokeStyle="white"; ctx.stroke();
          ctx.lineWidth=2; ctx.strokeStyle=color; ctx.stroke();
          ctx.beginPath(); ctx.arc(x,y,3,0,Math.PI*2); ctx.fillStyle=color; ctx.fill();
          tag(tx,ty,text,color);
        }
        callout(new V(8,nut ? -101.55 : -71.75,76.5),label,false,"#b13700");
        if (nut) callout(new V(26,-97,84),hold,true,"#075b85");
        return;
      }
      if (tensionSetup) {
        if (
          progress < 0.5 ||
          !sliced ||
          host.querySelector(".doseBadge:not([hidden])")
        ) {
          overlay.removeAttribute("aria-label");
          return;
        }
        const spring = pieces.get(10);
        const seated = spring.position.x <= spring.userData.home.x + 0.001;
        const label = tr(seated ? "Alukante · bündig" : "Ziel · Alukante");
        overlay.setAttribute("aria-label", label);
        const edge = (dy) =>
          screen(spring.userData.home.clone().add(new V(0, dy, 0)));
        const [x, y] = edge(4);
        if (x < 0 || x > w || y < 0 || y > h) return;
        const color = seated ? "#08745c" : "#075b85";
        const tx = Math.max(ctx.measureText(label).width / 2 + 13, x);
        ctx.beginPath();
        ctx.moveTo(...edge(-5));
        ctx.lineTo(x, y);
        ctx.lineTo(tx, 17);
        ctx.lineWidth = 4;
        ctx.strokeStyle = "white";
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = color;
        ctx.stroke();
        tag(tx, 17, label, color);
        return;
      }
      if (mode === "boomGuide") {
        const { z, rear, step } = jigState(progress);
        if (guideReview(progress) || (step >= 2 && step < 3)) {
          // Pin the two ends to the mounting holes, not to the screen edges.
          const guide = pieces.get(501);
          const lift = guide.position.y - guide.userData.home.y;
          const ends = [502, 507].map((id) => {
            const hole = pieces.get(id).userData.home.clone();
            hole.y =
              lift +
              (progress >= assemblies.boomGuide.review ? -100.4 : -98.75);
            return screen(hole);
          });
          const labels = [tr("Rahmenende"), tr("Heckrotorende")];
          overlay.setAttribute("aria-label", labels.join(" · "));
          ends.forEach(([x, y], i) => {
            if (x < 0 || x > w || y < 0 || y > h) return;
            const left = x < ends[1 - i][0];
            const margin = ctx.measureText(labels[i]).width / 2 + 16;
            const tx = left ? margin : w - margin,
              ty = 18;
            const color = i ? "#075b85" : "#a33308";
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(x, y);
            ctx.strokeStyle = "white";
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.8;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(x, y, 3.6, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.strokeStyle = "white";
            ctx.lineWidth = 1;
            ctx.stroke();
            tag(tx, ty, labels[i], color);
          });
          return;
        }
        if (!sliced) return;
        const point = (dz, y) => screen(new V(20, y, z + dz));
        const [x, y] = point(0, -76.75);
        const color = "#075b85";
        ctx.beginPath();
        for (const [dz, dy] of [
          [-9, -91],
          [-4, -91],
          [-4, -87],
          [4, -87],
          [4, -91],
          [9, -91],
          [9, -63],
          [-9, -63],
        ])
          ctx.lineTo(...point(dz, dy));
        ctx.closePath();
        ctx.fillStyle = "rgba(19,165,205,.28)";
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        const label = "TR704-501";
        const side = tr(rear ? "Heckrotorende" : "Rahmenende");
        overlay.setAttribute("aria-label", side + " · " + label);
        if (x >= 0 && x <= w && y >= 0 && y <= h) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, h - 19);
          ctx.stroke();
          tag(x, h - 17, label, color);
        }
        tag(0, 17, side, rear ? "#075b85" : "#a33308");
        return;
      }
      if (thrustRaces[mode]) {
        const { part, towardCentre, offset, bore, bladeBore, rimRadii } =
          thrustRaces[mode];
        const bearing = pieces.get(part);
        const eye = new V(0, 0, 1).applyQuaternion(camera.quaternion);
        const sites = [
          new V(0, bore / 2, towardCentre * offset),
          new V(0, -bladeBore / 2, -towardCentre * offset),
        ].map((delta, i) => {
          // Before seating, the front washer hides the far bore. Land the
          // far leader on its visible rim, even when the viewer is rotated.
          if (!isSectioned(bearing) && delta.z * eye.z < 0) {
            const angle =
              Math.atan2(eye.y, eye.x) + (i ? -1 : 1) * Math.sign(eye.x) * 0.42;
            delta.x = rimRadii[i] * Math.cos(angle);
            delta.y = rimRadii[i] * Math.sin(angle);
          }
          return screen(delta.add(bearing.position));
        });
        const labels = [
          [
            tr("Innen · zum Zentralstück"),
            tr("Grösserer Innen-Ø") +
              " " +
              ManualLanguages.spec(bore.toFixed(1).replace(".", ",")) +
              " mm",
          ],
          [
            tr("Aussen · zum Blatt"),
            tr("Kleinerer Innen-Ø") +
              " " +
              ManualLanguages.spec(bladeBore.toFixed(1).replace(".", ",")) +
              " mm",
          ],
        ];
        overlay.setAttribute("aria-label", labels.flat().join(" · "));
        if (
          !sliced &&
          (section.manual || progress * plan.stages.length > bearingLead)
        )
          return;
        if (Math.floor(progress * plan.stages.length) === 1) {
          const main = mode === "grip";
          const shim = pieces.get(main ? 388 : 534);
          const [x, y] = screen(
            shim.position.clone().add(new V(0, main ? -6 : -2.25, 0)),
          );
          const label = main
            ? tr("Stufenscheibe C")
            : tr("Passscheibe C") + " · " + ManualLanguages.spec("0,15 mm");
          const tx = Math.min(
            w - ctx.measureText(label).width / 2 - 14,
            Math.max(ctx.measureText(label).width / 2 + 14, x),
          );
          const ty = h - 25;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(tx, ty);
          ctx.strokeStyle = "white";
          ctx.lineWidth = 5;
          ctx.stroke();
          ctx.strokeStyle = "#075b85";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, Math.PI * 2);
          ctx.fillStyle = "white";
          ctx.fill();
          ctx.stroke();
          tag(tx, ty, label, "#075b85");
          return;
        }
        // Keep the two leader endpoints on the CAD races. On phones use
        // one line at each edge, leaving the whole centre for the assembly.
        const compact = w < 600 || h < 260;
        const reversed = sites[0][0] > sites[1][0];
        sites.forEach(([x, y], i) => {
          if (x < 0 || x > w || y < 0 || y > h) return;
          const [title, value] = labels[i];
          const short = compact
            ? tr(i ? "Blattseite · Innen-Ø" : "Zentralstück · Innen-Ø") +
              " " +
              ManualLanguages.spec(
                (i ? bladeBore : bore).toFixed(1).replace(".", ","),
              ) +
              " mm"
            : "";
          const box = compact
            ? ctx.measureText(short).width + 18
            : Math.max(
                ctx.measureText(title).width,
                ctx.measureText(value).width,
              ) + 16;
          const left = Boolean(i) === reversed,
            tx = left ? box / 2 + 7 : w - box / 2 - 7,
            margin = compact ? 15 : 25,
            ty = i ? h - margin : margin;
          const color = i ? "#075b85" : "#a33308";
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(x, y);
          ctx.lineWidth = 4;
          ctx.strokeStyle = "white";
          ctx.stroke();
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = color;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x, y, 3.6, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.strokeStyle = "white";
          ctx.lineWidth = 1;
          ctx.stroke();
          if (compact) return tag(tx, ty, short, color);
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.roundRect(tx - box / 2, ty - 19, box, 38, 7);
          ctx.fill();
          ctx.fillStyle = "white";
          ctx.fillText(title, tx, ty - 8);
          ctx.fillText(value, tx, ty + 8);
        });
      } else if (progress >= 0.2 && progress < 0.6) {
        const epoxy = progress < 0.4;
        const sleeve = pieces.get(591);
        const site = epoxy
          ? new V(0, 1.5, 17.5)
              .applyQuaternion(sleeve.quaternion)
              .add(sleeve.position)
          : pieces
              .get(592)
              .position.clone()
              .addScaledVector(
                new V(1, 0, 0).applyQuaternion(pieces.get(592).quaternion),
                754,
              );
        const [x, y] = screen(site);
        const color = epoxy ? "#945000" : "#075b85";
        const label = tr(epoxy ? "Epoxidharz · schematisch" : "CFK-Stab");
        overlay.setAttribute("aria-label", label);
        if (x >= 0 && x <= w && y >= 0 && y <= h) {
          const lx = epoxy ? w * 0.64 : Math.max(60, x),
            ly = Math.max(17, y - h * 0.31);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(x, y);
          ctx.stroke();
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, 2 * Math.PI);
          ctx.fill();
          tag(lx, ly, label, color);
        }
      } else if (
        (progress >= 0.17 && progress < 0.2) ||
        (progress >= 0.6 && progress < 0.8)
      ) {
        const stem = pieces.get(593),
          sleeve = pieces.get(591);
        const [x1, y] = screen(stem.position.clone().add(new V(0, 0, -30)));
        const [x2] = screen(sleeve.position.clone());
        const top = Math.max(34, y - h * 0.26);
        ctx.strokeStyle = "#075b85";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x1, top);
        ctx.lineTo(x2, top);
        ctx.lineTo(x2, y);
        ctx.stroke();
        tag((x1 + x2) / 2, top - 10, "12 mm", "#075b85");
        if (progress >= 0.6)
          tag(
            w / 2,
            h - 16,
            "→  " + tr("Beidseitig fixieren") + "  ←",
            "#a33308",
          );
        overlay.setAttribute(
          "aria-label",
          progress >= 0.6 ? "12 mm · " + tr("Beidseitig fixieren") : "12 mm",
        );
      } else overlay.removeAttribute("aria-label");
      return;
    }
    const face = (id) => {
      const socket = pieces.get(id);
      const p = new V(0, 0, socket.geometry.boundingBox.min.z)
        .applyQuaternion(socket.quaternion)
        .add(socket.position)
        .project(camera);
      return new T.Vector2(((1 + p.x) * w) / 2, ((1 - p.y) * h) / 2);
    };
    const compact = w < 450;
    const pairs =
      mode === "pitchRods"
        ? [
            [475, 476],
            [472, 473],
          ]
        : [
            [481, 480],
            [478, 482],
            [479, 483],
          ];
    const label = tr("Soll") + " · " + phaseData[mode][2][0];
    overlay.setAttribute("aria-label", label);
    const font = compact ? 11 : 13;
    ctx.font = "bold " + font + "px system-ui";
    const bw = Math.ceil(ctx.measureText(label).width) + 16;
    const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
    let best;
    for (const pair of pairs) {
      const [a, b] = pair.map(face);
      const dir = b.clone().sub(a),
        length = dir.length();
      if (length < 15) continue;
      dir.normalize();
      for (const side of [1, -1]) {
        const normal = new T.Vector2(-dir.y * side, dir.x * side);
        const offset = compact ? 20 : 26;
        const c = a.clone().addScaledVector(normal, offset),
          d = b.clone().addScaledVector(normal, offset);
        const mid = c.clone().lerp(d, 0.5);
        const sign = normal.x > 0 ? 1 : -1;
        const x = mid.x + sign * (bw / 2 + 8),
          y = mid.y;
        const margin = Math.min(x - bw / 2, w - x - bw / 2, y - 14, h - y - 14);
        const off = [a, b, c, d].some(
          (p) => p.x < 5 || p.y < 5 || p.x > w - 5 || p.y > h - 5,
        );

        const score =
          (off ? -1000 : 0) +
          Math.min(0, margin) * 3 +
          (mid.x - w / 2) * sign +
          (side === 1 ? 12 : 0) +
          (pair === pairs[0] ? 80 : 0);
        if (!best || score > best.score)
          best = { score, a, b, c, d, normal, dir, mid, x, y, sign };
      }
    }
    const good = best && best.score > -700;
    const x = good ? clamp(best.x, bw / 2 + 5, w - bw / 2 - 5) : w / 2;
    const y = good ? clamp(best.y, 17, h - 17) : 20;
    const ink = "#075b94";
    if (good) {
      const { a, b, c, d, normal, dir, mid, sign } = best;
      ctx.beginPath();
      for (const [p, q, s] of [
        [a, c, 1],
        [b, d, -1],
      ]) {
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x + normal.x * 5, q.y + normal.y * 5);
        for (const r of [-1, 1]) {
          ctx.moveTo(q.x, q.y);
          ctx.lineTo(
            q.x + s * dir.x * 6 + r * normal.x * 2.5,
            q.y + s * dir.y * 6 + r * normal.y * 2.5,
          );
        }
      }
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(d.x, d.y);
      ctx.moveTo(mid.x, mid.y);
      ctx.lineTo(x, y);
      ctx.strokeStyle = "#ffffffde";
      ctx.lineWidth = 3.6;
      ctx.stroke();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.35;
      ctx.stroke();
    }
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.roundRect(x - bw / 2, y - 12, bw, 24, 5);
    ctx.fill();
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x, y);
  }
  // Local +Z runs from the threaded shoulder towards the open mouth on both sleeves.
  // The amber layer is a visual cue for the bond, not a metered amount.
  let adhesive;
  function makeApplicator(name = "tailRodEpoxy") {
    const root = new T.Group(),
      nozzle = new T.Group();
    const resin = new T.MeshStandardMaterial({
      color: 0xffab08,
      emissive: 0x613000,
      roughness: 0.24,
      side: T.DoubleSide,
    });
    const body = new T.MeshStandardMaterial({
      color: 0x1e5965,
      roughness: 0.42,
    });
    const tip = new T.MeshStandardMaterial({
      color: 0xe1e6e7,
      roughness: 0.28,
    });
    function pipe(parent, material, from, to, r1, r2, open = false) {
      const o = new T.Mesh(
        new T.CylinderGeometry(r2, r1, to - from, 48, 1, open),
        material,
      );
      o.rotation.x = Math.PI / 2;
      o.position.z = (from + to) / 2;
      parent.add(o);
      return o;
    }
    root.add(nozzle);
    pipe(nozzle, tip, 0, 6, 0.43, 0.92);
    pipe(nozzle, body, 6, 10, 0.92, 2.8);
    pipe(nozzle, body, 10, 18, 2.8, 2.8);
    root.name = name;
    const drop = new T.Mesh(new T.SphereGeometry(1, 32, 18), resin);
    root.add(drop);
    const film =
      name === "tailRodEpoxy"
        ? pipe(root, resin, 0, 1, 1.72, 1.72, true)
        : null;
    scene.add(root);
    return { root, nozzle, drop, film, resin };
  }
  // The U opens along local Y. Sweep each inner wall in opposite directions.
  let trimGlue;
  function showTrimGlue() {
    if (!trimGlue) {
      trimGlue = makeApplicator("trimGlue");
      const { root, nozzle, resin } = trimGlue;
      nozzle.scale.setScalar(0.73);
      nozzle.rotation.x = -Math.PI / 2;
      trimGlue.beads = [-1, 1].map((side) => {
        const bead = new T.Mesh(new T.SphereGeometry(1, 32, 16), resin);
        bead.position.set(side * 1.05, 2.6, 0);
        root.add(bead);
        return bead;
      });
    }
    const { root, nozzle, drop, beads } = trimGlue;
    const stage = progress * 3,
      slot = Math.floor(stage),
      u = stage - slot;
    root.visible =
      mode === "edgeTrim" &&
      slot > 0 &&
      slot <= 2 &&
      u >= 0.16 &&
      u < 0.78 &&
      !highlightIds.size &&
      !inspection;
    if (!root.visible) return;
    const profile = pieces.get(656 + slot);
    root.position.copy(profile.position);
    root.quaternion.copy(profile.quaternion);
    const first = ease((u - 0.22) / 0.14),
      second = ease((u - 0.4) / 0.14);
    const reach = ease((u - 0.16) / 0.06) - ease((u - 0.54) / 0.06);
    nozzle.visible = reach > 0;

    nozzle.position.set(
      0.52 * (2 * ease((u - 0.36) / 0.04) - 1),
      2.65 + 10 * (1 - reach),
      0.8 + 9.5 * (first - second) - 24 * (1 - reach) ** 2,
    );
    drop.visible = reach > 0;
    drop.position.copy(nozzle.position);
    drop.scale.setScalar(0.55 * reach);
    // Compress the illustrated adhesive into the clearance as the plate seats.
    const thickness = 0.04 + 0.45 * (1 - ease((u - 0.7) / 0.08));
    beads.forEach((bead, i) => {
      const length = 9.5 * (i ? second : first);
      bead.visible = length > 0;
      bead.position.z = i ? 10.3 - length / 2 : 0.8 + length / 2;
      bead.scale.set(thickness, 1.14, length / 2);
    });
  }
  function showAdhesive() {
    if (!adhesive) adhesive = [makeApplicator(), makeApplicator()];
    for (const [i, { root, nozzle, drop, film, resin }] of adhesive.entries()) {
      root.visible =
        mode === "tailRod" &&
        !highlightIds.size &&
        !inspection &&
        progress >= 0.2 &&
        progress < 0.6;
      if (!root.visible) continue;
      const sleeve = pieces.get(i ? 594 : 591);
      root.position.copy(sleeve.position);
      root.quaternion.copy(sleeve.quaternion);
      const u = progress * 5 - 1;
      // Enter through the bore, dispense by the end of the stud, then clear the tube.
      const travel = 1 - ease((u - 0.1) / 0.23) + ease((u - 0.66) / 0.22);
      nozzle.position.y = 22 * (1 - ease(u / 0.1) + ease((u - 0.88) / 0.1));
      nozzle.position.z = 19.7 + 14 * travel;
      nozzle.visible = u < 0.98;
      const flow = ease((u - 0.25) / 0.25);
      const depth = 4 + sleeve.position.distanceTo(sleeve.userData.home);
      const radius = flow * (1 - ease((u - 0.48) / 0.19));
      drop.visible = radius > 0;
      drop.position.z = 19.65 - radius * 0.85;
      drop.scale.set(radius, radius, radius * 1.21);
      const spread = ease((u - 0.39) / 0.32);
      const start = 17.9 - 9 * spread;
      const stop = Math.min(17.9 + 2.1 * spread, depth);
      film.visible = spread > 0 && stop > start;
      film.scale.y = Math.max(0.001, stop - start);
      film.position.z = (start + stop) / 2;
      if (
        resin.clippingPlanes?.length !== Number(sliced) ||
        (sliced && resin.clippingPlanes[0] !== section.plane)
      ) {
        resin.clippingPlanes = sliced ? [section.plane] : [];
        resin.needsUpdate = true;
      }
    }
  }
  function guideMount() {
    return tracks[0]?.object.userData.id === 494;
  }
  function draw() {
    if (!base || !host.clientHeight || !host.clientWidth) return;
    if (guideMount() && !closeUp && !manualFrame && !classic) {
      // Show the step under the bracket before moving above the screw heads.
      const turn = ease((progress - 0.025) / 0.27);
      const approach = ease((progress - 0.05) / 0.29);
      az = base[0] - 0.88 * (1 - turn);
      el = base[1] - 0.68 * (1 - turn);
      target.set(20, 35 - 22 * approach, 51 - 3 * approach);
      const aspect = host.clientWidth / host.clientHeight;
      zoom = Math.max(height, width / aspect) /
        Math.max(92 - 50 * approach, (80 - 23 * approach) / aspect);
    }
    if (tracks[0]?.object.userData.id === 364) {
      // Reveal the captive nut and the opposite bore below the drive.
      const local = progress * tracks.length;
      const isolate = closeUp && local >= 0.09 && local < 1;
      for (const [id, o] of pieces)
        o.visible = !isolate || (id >= 318 && id <= 365) || id === 449 ||
          id === 131 || id === 132 || highlightIds.has(id);
      if (feedBelt && pieces.has(564)) {
        pieces.get(564).visible = false;
        feedBelt.visible = !isolate;
      }
    }
    // Swing below the grips before screw 409 moves. Detail has its own axial view.
    if (tracks[0]?.object.userData.id === 407) {
      const swing = ease((progress - .5) * tracks.length / locateLead);
      stageView = closeUp ? null : [base[0], base[1] - (base[1] + .82) * swing];
    }
    orient();
    if (
      plan?.focus &&
      document.querySelector("#detail").getAttribute("aria-pressed") ===
        "true" &&
      zoom === 1
    )
      frameFocus(true);
    if (plan?.driver && !manualFrame && document.querySelector("#detail").getAttribute("aria-pressed") === "true") {
      const side = plan.driver.side, step = progress * 4;
      const approach = ease(step), fit = ease(step - 3);
      const aspect = host.clientWidth / host.clientHeight;
      target.set(20 + side * (78 - 21 * approach - 46 * fit), 61, -9.25 * side);
      az = base[0] - 1.11 * ease((step - 2.95) / .8);
      orient();
      zoom = Math.max(height, width / aspect) / Math.max(69 - 18 * approach + 15 * fit, (95 - 39 * approach + 26 * fit) / aspect);
    }
    if (plan?.links) {
      const detail =
        document.querySelector("#detail").getAttribute("aria-pressed") ===
        "true";
      // Keep the reference assembly available in the overview while threading the sockets.
      for (const [id, o] of pieces)
        o.visible =
          !detail ||
          progress >= 2 / 3 ||
          highlightIds.size > 0 ||
          (mode === "pitchRods"
            ? id >= 472 && id <= 477
            : id >= 478 && id <= 486);
    }
    if (mode === "gripArms") {
      const pair = progress < 0.25 ? [411, 412] : [415, 418];
      for (const [id, o] of pieces)
        o.visible =
          progress >= 0.5 || highlightIds.size > 0 || pair.includes(id);
    }
    if (
      mode === "r" &&
      pieces.size === 12 &&
      pieces.has(532) &&
      pieces.has(538)
    ) {
      for (const [id, o] of pieces)
        o.visible =
          !closeUp ||
          progress === 1 ||
          highlightIds.size > 0 ||
          progress < 0.5 === id < 536;
    }
    if (mode === "fin") {
      const profile = host.querySelector(".finProfile");
      profile.hidden = progress >= 0.5;
      if (profile.hidden) profile.setAttribute("aria-pressed", "false");
      if (!manualFrame && document.querySelector("#detail").getAttribute("aria-pressed") === "true") {
        const k = ease((progress - .75) / .065);
        target.set(20 + 20*k, -77 + 3*k, 916);
        const aspect = host.clientWidth / host.clientHeight;
        zoom = Math.max(height, width / aspect) / (184 + (Math.max(75, 104 / aspect) - 184) * k);
        orient();
      }
    }
    if (
      mode === "greaseGrip" || plan?.gripTool || plan?.hornBolt ||
      [
        "tail",
        "springPreload",
        "boomTension", "boomFeed", "rodCheck",
        "motorFit",
        "armLock", "idlerCheck",
        "tailIdler",
        "beltPusher",
        "mainshaft",
        "mainGear",
        "mainBlades", "tailBlades", "rotationCheck", "beltCheck51",
        "freewheel",
        "gearMesh",
        "escMount",
        "edgeTrim",
        "servoBalls",
        "capNut",
        "snapLocks",
        "trayFit",
        "batteryTray",
        "latch",
        "grip",
        "tailGrip",
        "tailRod",
        "tailBracket",
        "pitchFit", "swashFit",
        "tailFit",
        "boomGuide",
      ].includes(mode)
    ) {
      const detail =
        document.querySelector("#detail").getAttribute("aria-pressed") ===
        "true";
      const stage = plan
        ? Math.min(
            plan.stages.length - 1,
            Math.floor(progress * plan.stages.length),
          )
        : 0;
      if (mode === "tailRod") {
        for (const [id, o] of pieces)
          o.visible =
            highlightIds.size > 0 || (id !== 589 && id !== 590) || stage === 4;
      }
      if (mode === "servoBalls") {
        for (const [id, o] of pieces)
          o.visible =
            !detail || id === 42 || progress * 3 > 0.81 || highlightIds.has(id);
      }
      if (detail && !manualFrame) {
        let frame;
        if (mode === "tail") frame = tailNutShot(progress).frame;
        if (mode === "springPreload") frame = preloadShot(progress).frame;
        if (mode === "rodCheck") frame = rodShot(progress).frame;
        if (mode === "boomFeed") frame = boomFeedShot(progress).frame;
        if (mode === "boomTension") {
          const wide = boomOverview(progress);
          frame = plan.focus.map((v,i) => v + ([20,15,460,1320][i]-v)*wide);
        }
        if (mode === "greaseGrip") {
          frame = greaseDemo.frame.slice();
          frame[3] *= Math.min(1.54, host.clientWidth / host.clientHeight);
        }
        if (plan?.gripTool) frame = capTool.frame;
        if (directionCheck()) frame = rotationShot(progress).frame;
        if (bladeMode()) frame = bladeShot(progress).frame;
        if (mode === "armLock") frame = armShot(progress).frame;
        if (mode === "idlerCheck") {
          const out = ease(progress / 0.21) - ease((progress - 0.54) / 0.26);
          frame = [20 - 15 * out, -63.75, 939, 74 + 24 * out];
        }
        if (mode === "tailIdler") {
          const u = progress * 6;
          const seat = ease((u - 3.8) / 1.18);
          const bolt = ease((u - 4.84) / 0.28) - ease((u - 5.75) / 0.25);
          frame = [
            20 - 14 * bolt,
            -39.75 - 24 * seat,
            939,
            88 - 20 * seat + 36 * bolt,
          ];
        }
        if (mode === "beltPusher") {
          const u = progress * 6;
          const k = ease((u - 4.7) / 0.33);
          const check = beltCheck(u);
          const fit = [30 - 19 * k, -58.56 - 3 * k, 955.82 - 4 * k, 88];
          const gap = [20, -62.78, 955.82, 41];
          frame = fit.map((v, i) => v + (gap[i] - v) * check);
        }
        if (mode === "motorFit") {
          // Wait until the shaft is seated before framing the fasteners.
          const k = ease((progress - 0.25) / 0.08);
          frame = [20, -9 - 56 * k, -73, 334 - 190 * k];
        }
        if (mode === "servoBalls") {
          const k = ease((progress * 3 - 0.79) / 0.21);
          frame = plan.focus.map((v, i) => v + ([20, -78, 57, 308][i] - v) * k);
        }
        if (mode === "escMount") {
          const approach = ease((progress - 0.04) / 0.34);
          const seat = ease((progress - 0.54) / 0.32);
          frame = [20, -26 - 35 * seat, -174 + 215 * (1 - approach),
            1060 - 800 * approach - 24 * seat];
        }
        if (mode === "edgeTrim") {
          const u = progress * 3;
          const close = ease((u - 0.75) / 0.4) - ease((u - 2.86) / 0.14);
          const local = u - Math.floor(u);
          const detail =
            u >= 1 ? ease(local / 0.16) - ease((local - 0.58) / 0.16) : 0;
          const change = ease((u - 1.87) / 0.28);
          frame = [
            20 + 31 * close * (1 - 2 * change),
            -177 - 10 * close - 7 * detail,
            -162 - 9 * close - 9 * detail,
            190 - 132 * close - 22 * detail,
          ];
          const wide = [20, -85, -36, 490];
          const approach = ease((u - 0.09) / 0.39);
          frame = frame.map((v, i) => wide[i] + (v - wide[i]) * approach);
        }
        if (mode === "mainGear") {
          const u = progress * 6;
          const frames = [
            [-73, 311], [-73, 311], [-99, 169], [-49, 147],
            [-40, 177], [-74, 298], [-78, 187],
          ];
          const k = stage === 5 ? ease(u - 5) : ease((u - stage) / 0.32);
          const [y, size] = frames[stage].map((v, i) => v + (frames[stage + 1][i] - v) * k);
          frame = [20, y - 39 * (ease((u - 5) / 0.32) - ease((u - 5.32) / 0.68)), 0, size];
        }
        if (mode === "freewheel") {
          const [y, span] = freewheelCamera(progress);
          frame = [20, y, 0, span];
        }
        if (mode === "mainshaft") {
          const u = progress * 4;
          const aspect = host.clientWidth / host.clientHeight;
          const initial = Math.max(height, width / aspect) / Math.max(0.65, 1 / aspect);
          const {near,lower,insert,lift}=driveShot(progress);
          const drive = [20+68*(lower-insert),-86,12-12*lower,206+133*lower-144*insert+14*lift];
          const washer = [20, 17, 0, 145];
          const insertion = ease((u - 3.24) / 0.76);
          const shaft = [20, 94 - 103 * insertion, 0, 360 + 44 * insertion];
          const from = [[pivot.x, pivot.y, pivot.z, initial], drive, drive, washer][stage];
          const to = [drive, drive, washer, shaft][stage];
          const k = stage === 0 ? near : ease((u - stage) / 0.24);
          frame = from.map((v, i) => v + (to[i] - v) * k);
        }
        if (mode === "gearMesh") {
          const u = progress * plan.stages.length;
          const wide = [20, -48, -46, 242];
          const mount = [20, -70, -69, 142];
          const teeth = [20, -70, -64, 61];
          const from = stage === 0 ? wide : stage === 1 ? teeth : mount;
          const to = stage === 0 || stage === 5 ? teeth : mount;
          const k = stage === 0 ? ease((u - 0.17) / 0.25) : ease((u - stage) / 0.2);
          frame = from.map((v, i) => v + (to[i] - v) * k);
        }
        if (mode === "capNut") frame = releaseView.frame;
        if (mode === "snapLocks") {
          const k = ease(progress / 0.52),
            reveal = mountReveal(progress);
          frame = [
            20,
            -74 + 23 * reveal,
            -168 + 95 * k + 57 * reveal,
            847 - 186 * k - 251 * reveal,
          ];
        }
        if (plan?.hornBolt) {
          const start = plan.stages.length - (mode === "tailBracket" ? 2 : 4);
          const k = ease((progress * plan.stages.length - start) / 0.36);
          const bolt = pieces.get(plan.hornBolt);
          const centre = bolt.userData.home
            .clone()
            .addScaledVector(screwAxis(bolt), 8);
          if (mode === "tailBracket") centre.y += 6;
          const initial =
            mode === "tailBracket" ? [24, -126, 125, 155] : plan.focus;
          const span =
            mode === "tailBracket"
              ? initial[3]
              : Math.max(
                  initial[3],
                  (initial[3] * host.clientWidth) / host.clientHeight,
                );
          frame = [
            ...new V(...initial).lerp(centre, k).toArray(),
            span + (65 - span) * k,
          ];
        }
        if (mode === "swashFit") {
          const k = ease(progress / .42);
          const seat = ease((progress - .54) / .20);
          frame = [20, -28 + 64 * k + 9 * seat, 0, 337 - 202 * k - 26 * seat];
        }
        if (mode === "pitchFit") {
          const k = ease((progress - 0.31) / 0.34);
          frame = [93 - 28 * k, -73.75, 958.5, 142 - 33 * k];
        }
        if (mode === "tailFit") {
          const u = progress * 4 - stage;
          const travel = ease((u - 0.2) / 0.8);
          frame = [
            [14, -73.75, 993.5, 62],
            [18, -73.75, 993.5 - 35 * travel, 80],
            [67 - 21 * travel, -74, 958.5, 153 - 50 * travel],
            [48.25 + leverTravel(progress), -74, 956, 103 - 43 * ease(u / 0.4)],
          ][stage];
        }
        if (mode === "boomGuide") {
          const { z, step } = jigState(progress);
          const atSeat =
            ease((step - 1.7) / 0.3) * (1 - ease((step - 4) / 0.22)) +
            ease((step - 5.8) / 0.2) * (1 - ease((step - 7) / 0.22));
          const fitting = fittingView(step);
          // Keep the mouth of the boom in view as the jig crosses it.
          const entry = step < 5 ? 92.5 : 931.5;
          const center =
            z +
            (588.5 - z) * atSeat +
            (entry - z) * 0.45 * (1 - ease(Math.abs(entry - z) / 90));
          frame = guideReview(progress)
            ? [17, -97, 588.5, step < 0 ? 52 : 69]
            : [
                20 - 3 * fitting,
                -84 - 17 * fitting,
                center,
                136 + 5 * atSeat - 46 * fitting,
              ];
        }
        if (thrustRaces[mode]) {
          // Start with the complete grip and follow the stack into its seat.
          const main = mode === "grip";
          const frames = main
            ? [
                [-84, 168],
                [-84, 168],
                [-91, 155],
                [-64, 106],
                [-60, 100],
              ]
            : [
                [995, 96],
                [995, 96],
                [995, 96],
                [983, 62],
              ];
          const [z, span] = frames[stage],
            [end, size] = frames[stage + 1];
          const t = ease(progress * plan.stages.length - stage);
          frame = [
            ...(main ? [20, 99] : [70.75, -73.75]),
            z + (end - z) * t,
            span + (size - span) * t,
          ];
        }
        if (mode === "trayFit") {
          const k = ease((progress - 0.53) / 0.38);
          frame = [20 + 23 * k, -105 - 23 * k, -240 + 303 * k, 685 - 586 * k];
        }
        if (mode === "batteryTray") {
          const k = ease((progress - 0.04) / 0.21);
          frame = [20 + 10 * k, -116 - 13 * k, -86 + 149 * k, 365 - 272 * k];
        }
        if (mode === "tailBracket" && stage < 2) frame = [40, -115, 145, 148];
        if (mode === "latch") {
          // Follow the assembly across the plate before backing out screw C.
          const frames = [[60,-128,66,84],[33,-128,66,61],[26,-128,66,65],[66,-128,66,73]];
          const local = progress * plan.stages.length - stage;
          const previous = frames[Math.max(0, stage-1)];
          frame = previous.map((x,i) => x + (frames[stage][i]-x)*ease(local/.2));
        }
        if (mode === "tailRod") {
          // Follow the sleeve so the carbon tube enters from the left in the detail view.
          const sleeve = pieces.get(591);
          const u = progress * 5 - stage;
          const [center, width] = [
            [-11 + 16 * ease(u), 86 - 32 * ease(u)],
            [5 + 11 * ease(u / 0.25), 54 + 11 * ease(u / 0.25)],
            [16 - 13 * ease(u), 65 - 12 * ease(u)],
            [3, 53],
            [-39 + 39 * ease(u), 129 - 64 * ease(u)],
          ][stage];
          frame = [
            sleeve.position.x,
            sleeve.position.y,
            sleeve.position.z + center,
            width,
          ];
        }
        target.set(...frame);
        const ratio = host.clientWidth / host.clientHeight;
        zoom =
          Math.max(height, width / ratio) /
          Math.max(
            frame[3] * (thrustRaces[mode] ? 0.48 : 0.65),
            frame[3] / ratio,
          );
        orient();
      }
    }
    // Keep manual pan and zoom relative to the moving frame centre.
    if (plan?.guidedFrame && stageView) {
      const next = new V(20, stageView[4] ?? -54, stageView[2]);
      target.add(next.clone().sub(pivot));
      pivot.copy(next);
      width = stageView[3];
      height = width * .66;
      orient();
    }
    // Keep the sampled envelope for rotating hardware so the hex corners cannot pump the zoom.
    if (plan && !plan.focus && !plan.fixedFrame) {
      // Fit moving bounds in the original camera basis, preserving manual rotation and pan.
      const bounds = new T.Box3(),
        tmp = new T.Box3();
      for (const o of pieces.values()) {
        if (!o.visible) continue;
        o.updateMatrix();
        bounds.union(
          tmp
            .copy(o.geometry.boundingBox)
            .applyMatrix4(
              new T.Matrix4().multiplyMatrices(plan.basis, o.matrix),
            ),
        );
      }
      const next = bounds.getCenter(new V()).applyMatrix4(plan.back);
      target.add(next.clone().sub(pivot));
      pivot.copy(next);
      const size = bounds.getSize(new V());
      if (mode === "lower44" && progress < .25) {
        // Follow the five temporary screws from front to rear, then pull back.
        const t = progress * 4, slide = Math.max(0, (t - .05) * 5.6);
        const i = Math.min(4, Math.floor(slide));
        const focus = pieces.get(265+i).userData.home.clone();
        if (i < 4) focus.lerp(pieces.get(266+i).userData.home, ease((slide-i-.67)/.33));
        const approach = ease(t/.13) * (1-ease((t-.84)/.16));
        const shift = focus.sub(pivot).multiplyScalar(approach);
        target.add(shift);
        pivot.add(shift);
        size.lerp(new V(230,145,0),approach);
      }
      const prepArm = mode === "gripArms" && progress < 0.5;
      width = size.x * (prepArm ? 1.35 : 1.13);
      height = size.y * (prepArm ? 1.65 : mode === "slider" ? 1.42 : 1.16);
      orient();
    }
    // Orbit around the screen horizontal axis without a camera roll at the pole.
    const warning = (mode === "gearCheck" || mode === "guard" || mode === "braceFix" || swashWarning) && host.querySelector(".gearWarning");
    if (warning && mode === "gearCheck") {
      camera.rotateX(Math.PI * ease((progress - .17) / .56));
      camera.position.set(0,0,3500).applyQuaternion(camera.quaternion).add(target);
      camera.updateMatrixWorld();
    }
    const inset = warning ? warning.offsetHeight + 12 : 0;
    const bottomSpace = host.clientHeight < 310 ? 16 : 42;
    const available = Math.max(.3,1-(inset+bottomSpace)/host.clientHeight);
    const ratio = host.clientWidth / host.clientHeight,
      h = Math.max(warning ? (mode === "gearCheck" ? 138 : height) / available : height, width / ratio) / zoom,
      w = h * ratio;
    Object.assign(camera, {
      left: -w / 2,
      right: w / 2,
      top: h / 2,
      bottom: -h / 2,
    });
    if (warning) {
      const shift = (inset-bottomSpace)*h/(2*host.clientHeight);
      camera.top += shift;
      camera.bottom += shift;
    }
    camera.updateProjectionMatrix();
    if (mode === "z22")
      pieces.get(562).visible = progress >= 0.38 || highlightIds.has(562);
    if (plan?.links) {
      const badge = host.querySelector(".threadSide");
      badge.hidden =
        progress >= 2 / 3 ||
        !!highlightIds.size ||
        !!selection ||
        document.querySelector("#detail").getAttribute("aria-pressed") !==
          "true";
      if (!badge.hidden) {
        const left = progress < 1 / 3;
        const rod = pieces.get(mode === "pitchRods" ? 474 : 486);
        const z = mode === "pitchRods" ? (left ? -7.5 : 11) : left ? 5.7 : -27;
        const pt = new V(0, 0, z)
          .applyQuaternion(rod.quaternion)
          .add(rod.position)
          .project(camera);
        const x = ((pt.x + 1) * host.clientWidth) / 2;
        const y = ((1 - pt.y) * host.clientHeight) / 2;
        badge.textContent = tr(left ? "↶ LH" : "↷ RH");
        badge.style.left = x + "px";
        badge.style.top = y + "px";
        badge.classList.toggle("toLeft", x > host.clientWidth - 85);
        badge.hidden =
          y < 10 || y > host.clientHeight - 15 || x < 0 || x > host.clientWidth;
      }
    }
    const changed = [];
    if (releasePins) releasePins.visible = false;
    if (mode === "capNut" && !highlightIds.size) {
      showReleasePins();
      // Keep the local mounting pad visible from inside, clear of the roof.
      const shell = pieces.get(648),
        { side, inside } = releaseView;
      if (inside > 0 && shell.material === materials.canopy) {
        const key = "inside" + side;
        materials[key] ??= Object.assign(materials.canopy.clone(), {
          clippingPlanes: [new T.Plane(new V(side, 0, 0), -20 * side - 22)],
        });
        changed.push([shell, shell.material]);
        shell.material = materials[key];
      }
    }
    if (
      mode === "snapLocks" &&
      !highlightIds.size &&
      mountReveal(progress) > 0
    ) {
      const shell = pieces.get(648);
      materials.translucent ??= Object.assign(materials.canopy.clone(), {
        transparent: true,
        depthWrite: false,
        side: T.FrontSide,
      });
      materials.translucent.opacity = 1 - 0.88 * mountReveal(progress);
      changed.push([shell, shell.material]);
      shell.material = materials.translucent;
    }
    // Replace materials only for this render. The assembly pose, timing,
    // selection and cut settings survive both a hover and a pinned preview.
    if (wiringView || highlightIds.size || mode === "trayFit") {
      if (!ghost)
        ghost = new T.MeshBasicMaterial({
          color: 0x53667c,
          transparent: true,
          opacity: 0.095,
          depthWrite: false,
        });
      if (highlightIds.size && harness?.model.visible) {
        harness.model.traverseVisible(o => {
          if (!o.isMesh) return;
          changed.push([o, o.material]);
          o.material = ghost;
        });
      }
      for (const [id, o] of pieces) {
        if (wiringView && !highlightIds.size) {
          if (edgeCheck ? edgeCheck[5].includes(id) : wiringView.keep.has(id)) continue;
        } else if (!highlightIds.size) {
          // Only ghost the frame plates. The tray bracket and latch housing
          // stay solid as the pin slides home.
          if (id !== 0 && id !== 159) continue;
        }
        changed.push([o, o.material]);
        o.material = highlightIds.has(id) ? mat(-2) : ghost;
      }
    }
    for (const [id, o] of pieces) {
      // Remove the hardware with its parent plate, crossbar or boom clamp.
      if (mode === "springPreload" && (
        id === 159 || (id >= 69 && id <= 86) || (id >= 89 && id <= 93) ||
        id === 152 || id === 153 || (id >= 197 && id <= 205) ||
        id === 209 || (id >= 228 && id <= 231) || (id >= 498 && id <= 587)
      )) o.visible = !sliced && id !== 564;
      const plane = isSectioned(o) ? section.plane : null;
      if (plane) showSection(id, o, plane);
      else if (o.userData.cap) o.userData.cap.visible = false;
      const type = !highlightIds.size && o.userData.thread;
      if (!plane && !type) continue;
      changed.push([o, o.material]);
      o.material = shade(o.material, type, plane);
    }
    if (mode === "tailRod" || adhesive) showAdhesive();
    if (mode === "edgeTrim" || trimGlue) showTrimGlue();
    dosing.prepare(camera, !!highlightIds.size || !!inspection, classic);
    const guideShown = guide?.visible;
    if (guide && highlightIds.size) guide.visible = false;
    // Capture detail cameras before the main pass restores the full viewport.
    const beltOverview = mode === "beltCheck51" && progress*3 < 1.15;
    if (beltOverview || driverSpacerId) linkageDimension();
    if (classic) {
      ink ??= createInk(T, renderer);
      ink.render(
        scene,
        camera,
        pieces,
        guide,
        (id, o) =>
          highlightIds.size
            ? highlightIds.has(id)
              ? 3
              : 6
            : selection === o
              ? 3
              : o.userData.normal === materials.seal && materials.seal
                ? 7
                : o.userData.normal === mat(-1)
                  ? 2
                  : 1,
        !!highlightIds.size,
        mode === "tailRod" ? adhesive : null,
      );
    } else renderer.render(scene, camera);
    if (!driverSpacerId && !swashWarning) dosing.render(camera);
    if (repeatBadge) {
      // The four individual canopy positions already have numbered pins.
      repeatBadge.hidden = !!inspection || !!highlightIds.size || !!selection ||
        (mode === "capNut" && releaseView.phase >= 0);
      const lens = host.querySelector(".doseBadge");
      const besideLens = lens && !lens.hidden && parseFloat(lens.style.left) < 20;
      repeatBadge.style.left = besideLens ? (parseFloat(lens.style.width) + 19) + "px" : "";
    }
    if (!beltOverview && !driverSpacerId && host.querySelector(".rodSize")) linkageDimension();
    const activeEdge = host.closest("#cadSpot") ? tourEdge : wiringView && edgeCheck;
    if (activeEdge) {
      const point = new V(...activeEdge[1]).project(camera);
      const marker = document.getElementById(activeEdge === tourEdge ? "tourEdgeMarker" : "edgeMarker");
      marker.style.left = (1 + point.x) * 50 + "%";
      marker.style.top = (1 - point.y) * 50 + "%";
    }
    if (guide) guide.visible = guideShown;
    for (const [o, m] of changed) o.material = m;
    inspection?.hooks.project(project);
    const labels = document.getElementById("labels");
    labels.hidden =
      highlightIds.size > 0 ||
      mode !== "hub" ||
      progress !== 0 ||
      !!selection ||
      Math.abs(az - base[0]) > 0.13 ||
      Math.abs(el - base[1]) > 0.13 ||
      zoom !== 1;
    if (!labels.hidden) {
      const h = host.clientHeight;
      const offsets = [1, -1, -1, 1];
      [371, 367, 373, 368].forEach((id, i) => {
        const o = pieces.get(id),
          center = o.geometry.boundingBox
            .getCenter(new V())
            .applyMatrix4(o.matrixWorld)
            .project(camera);
        const marker = labels.children[i];
        const y = ((1 - center.y) * h) / 2;
        const yLabel = offsets[i] > 0 ? h - 21 : 21;
        marker.style.top = yLabel + "px";
        marker.style.left =
          Math.min(
            host.clientWidth - marker.offsetWidth / 2 - 5,
            Math.max(
              marker.offsetWidth / 2 + 5,
              ((1 + center.x) * host.clientWidth) / 2,
            ),
          ) + "px";
        marker.style.setProperty(
          "--lineH",
          Math.max(0, Math.abs(yLabel - y) - 18) + "px",
        );
      });
    }
  }
  function detail() {
    if (detailTarget) {
      const enabled =
        document.querySelector("#detail").getAttribute("aria-pressed") !==
        "true";
      document
        .querySelector("#detail")
        .setAttribute("aria-pressed", String(enabled));
      frameFocus(enabled);
      draw();
      return;
    }
    if (closeUp) {
      reset();
      return;
    }
    closeUp = true;
    slotNow = -1;
    document.querySelector("#detail").setAttribute("aria-pressed", "true");
    seek(progress);
  }
  function frameFocus(enabled) {
    manualFrame = false;
    target.copy(pivot);
    zoom = 1;
    if (enabled) {
      const [x, y, z, h] = detailTarget;
      target.set(x, y, z);
      zoom =
        Math.max(height, (width * host.clientHeight) / host.clientWidth) / h;
    }
  }
  function reset() {
    closeUp = false;
    document
      .querySelector("#detail")
      .setAttribute(
        "aria-pressed",
        String(mode === "escMount" || directionCheck() || bladeMode() || mode === "boomGuide" || mode === "tail" || mode === "springPreload" || mode === "boomTension" || mode === "boomFeed" || mode === "rodCheck" || mode === "mainshaft" || plan?.gripTool || !!plan?.hornBolt),
      );
    const review = mode === "boomGuide" && guideReview(progress);
    [az, el] = review ? guideAngle : base;
    if (guideMount() || mode === "escMount" || directionCheck() || bladeMode() || mode === "boomGuide" || mode === "tail" || mode === "springPreload" || mode === "boomTension" || mode === "boomFeed" || mode === "rodCheck" || mode === "mainshaft" || plan?.hornBolt) manualFrame = false;
    target.copy(pivot);
    zoom = 1;
    select(null);
  }
  // Time in service steps, height on the hub axis, span, azimuth, elevation.
  // Pause on the pin holes before turning, then look up at the lower support.
  // Both views look along a positive CAD axis. A negative Y rotation
  // is clockwise from above, a positive X rotation is CCW from the hub.
  function directionCheck() {
    return mode === "rotationCheck" || mode === "beltCheck51";
  }
  function rotationShot(t) {
    if (mode === "beltCheck51") {
      const u = t*3, top = ease((u-1)/.3), tail = ease((u-2)/.38);
      const span = 1560 - 1170*top + 530*Math.sin(Math.PI*tail) - 130*tail;
      return {
        frame: [20,-74+205*(1-top),365-330*top+923.5*tail,span],
        view: [Math.PI/2,(.64+.93*top)*(1-tail)],
      };
    }
    const u = 3*t, top = ease((u-1)/.3), tail = ease((u-2)/.38);
    const aspect = host.clientWidth / host.clientHeight;
    const fit = Math.min(aspect, 1/.65);
    const wide = Math.max(2360, 1150*fit), overhead = Math.max(2220, 2010*fit);
    const close = Math.max(440, (host.clientHeight < 265 ? 500 : 440)*fit);
    const span = (wide+(overhead-wide)*top) * (close/overhead)**tail;
    const pan = tail > 0 ? 1-((span-close)/(overhead-close))**2 : 0;
    return {
      frame: [20+51*pan, 99*top-172.75*pan, 120*(1-top)+958.5*pan, span],
      view: [Math.PI/2, (.48+(Math.PI/2-.481)*top)*(1-tail)],
    };
  }
  function rotateDrive(t) {
    // Four tail turns with the standard 22T pulley (manual pp. 21, 55).
    const ratio = 112 / 22;
    const angle = 4 * 2 * Math.PI * (mode === "beltCheck51" ? t : ease(t)) / ratio;
    const head = new T.Quaternion().setFromAxisAngle(new V(0,1,0),-angle);
    const tail = new T.Quaternion().setFromAxisAngle(new V(1,0,0),angle*ratio);
    const mast = new V(20,99,0), hub = new V(70.75,-73.75,958.5);
    for (const [id,o] of pieces) {
      const main = (id>=346 && id<=449) || (id>=460 && id<=464) ||
        (id>=466 && id<=477) || (id>=487 && id<=491) || id>=670;
      const rear = (id>=524 && id<=545) || id===547 || (id>=551 && id<=563) ||
        (id>=660 && id<670);
      if (!main && !rear) continue;
      const q = main ? head : tail, origin = main ? mast : hub;
      o.position.sub(origin).applyQuaternion(q).add(origin);
      o.quaternion.premultiply(q);
    }
  }
  // Same order in the 3D loop and projected check, from negative to positive X.
  const beltRunColors = ["#008fce","#ff6414"];
  // Schematic centreline. The left run at the open front loop becomes
  // the lower run at the tail. Project with the CAD camera even during orbit.
  function drawBeltRuns(ctx,w,h,view = camera) {
    const project = (x,y,z) => {
      const v = new V(x,y,z).project(view);
      return [(1+v.x)*w/2,(1-v.y)*h/2];
    };
    ctx.save();
    ctx.lineJoin = "round";
    // Leave the rotating grips unobstructed in the final hub close-up.
    if (progress >= 2.38/3) {
      const [x,y] = project(20,-73.75,958.5);
      const clip = new Path2D();
      clip.rect(0,0,w,h);
      clip.moveTo(x+w*.19,y);
      clip.arc(x,y,w*.19,0,Math.PI*2);
      ctx.clip(clip,"evenodd");
    }
    for (const side of [-1,1]) {
      const pts = [];
      for (let i=0;i<=24;i++) {
        const a = Math.PI*i/48;
        pts.push(project(20+side*50*Math.sin(a),-74,-50*Math.cos(a)));
      }
      // Blend the front loop into the straight run inside the boom.
      for (let i=1;i<24;i++) {
        const t = i/24;
        pts.push(project(20+side*(50-42*ease(t)),-74,110*t));
      }
      for (let i=0;i<=32;i++) {
        const a = i*Math.PI/64;
        pts.push(project(20+side*8*Math.cos(a),-74+side*10.75*Math.sin(a),110+i*24));
      }
      for (let i=0;i<=24;i++) {
        const a = Math.PI*i/48;
        pts.push(project(20,-73.75+side*10.75*Math.cos(a),958.5+10.75*Math.sin(a)));
      }
      if (side<0) pts.reverse();
      const line = new Path2D();
      pts.forEach(([x,y],i)=>i ? line.lineTo(x,y) : line.moveTo(x,y));
      const width = Math.max(2.6,Math.min(5,w/(view.right-view.left)*4));
      ctx.lineWidth = width+1.5;
      ctx.strokeStyle = "rgba(255,255,255,.8)";
      ctx.stroke(line);
      ctx.lineWidth = width;
      const runColor = beltRunColors[side < 0 ? 0 : 1];
      ctx.strokeStyle = runColor;
      ctx.stroke(line);
      // Short moving glints show travel without covering the belt profile.
      const pitch = Math.min(48,Math.max(26,w*.065));
      ctx.lineCap = "round";
      ctx.setLineDash([pitch*.27,pitch*.73]);
      ctx.lineDashOffset = -progress*pitch*16;
      ctx.lineWidth = width*.65;
      ctx.strokeStyle = "rgba(255,255,255,.75)";
      ctx.stroke(line);
      ctx.setLineDash([]);
      ctx.lineCap = "butt";
      if (side<0) {
        const [x,y] = project(-9,-74,55), [x2,y2] = project(20-(50-42*ease(.45)),-74,49.5);
        ctx.save();
        ctx.translate(x,y);
        const scale = .48 + width*.06;
        ctx.scale(scale,scale);
        ctx.rotate(Math.atan2(y2-y,x2-x));
        const tip = new Path2D("M 14 0 L -9 -11 L -5 0 L -9 11 Z");
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#fff";
        ctx.stroke(tip);
        ctx.fillStyle = runColor;
        ctx.fill(tip);
        ctx.restore();
      }
    }
    ctx.restore();
  }
  // Simultaneous views of the actual moving hub and the open front loop.
  function beltDetails(ctx,w,h,opacity) {
    const r = Math.min(w*.173,h*.173), cy = h*.27;
    const viewport = renderer.getViewport(new T.Vector4());
    const d = Math.ceil(2*r), px = Math.round(d*renderer.getPixelRatio());
    ctx.save();
    ctx.globalAlpha = opacity;
    renderer.setViewport(0,0,d,d);
    for (const front of [false,true]) {
      const cx = w*(front ? .73 : .23);
      const center = front ? new V(20,-74,29) : new V(71,-73.75,958.5);
      const point = center.clone().project(camera);
      const x = (1+point.x)*w/2, y = (1-point.y)*h/2;
      const color = front ? "#cc480c" : "#046b96";
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cx,cy);
      ctx.lineTo(x,cy+r+Math.max(0,y-cy-r)*.45);
      ctx.lineTo(x,y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x,y,4,0,2*Math.PI);
      ctx.fill();
      ctx.strokeStyle = "white";
      ctx.stroke();
      const size = front ? 94 : 74;
      const detail = new T.OrthographicCamera(-size,size,size,-size,.1,10000);
      if (front) detail.up.set(-1,0,0);
      detail.position.copy(center).add(front ? new V(0,3500,0) : new V(3500,0,0));
      detail.lookAt(center);
      renderer.render(scene,detail);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx,cy,r,0,2*Math.PI);
      ctx.fillStyle = "#f3f7fb";
      ctx.shadowColor = "#12294230";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 3;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.clip();
      ctx.translate(cx-r,cy-r);
      ctx.drawImage(canvas,0,canvas.height-px,px,px,0,0,2*r,2*r);
      if (front) {
        ctx.fillStyle = "rgba(247,250,253,.53)";
        ctx.fillRect(0,0,2*r,2*r);
        drawBeltRuns(ctx,2*r,2*r,detail);
      } else {
        ctx.translate(r,r);
        ctx.scale(r/100,r/100);
        ctx.lineCap = ctx.lineJoin = "round";
        for (let i=0;i<2;i++) {
          ctx.rotate(Math.PI);
          const arc = new Path2D();
          arc.arc(0,0,79,.6,-1.52,true);
          arc.moveTo(16,-89);
          arc.lineTo(2,-79);
          arc.lineTo(16,-68);
          ctx.lineWidth=10;
          ctx.strokeStyle="white";
          ctx.stroke(arc);
          ctx.lineWidth=5;
          ctx.strokeStyle=color;
          ctx.stroke(arc);
        }
      }
      ctx.restore();
      ctx.beginPath();
      ctx.arc(cx,cy,r,0,2*Math.PI);
      ctx.strokeStyle=color;
      ctx.lineWidth=2;
      ctx.stroke();
      const label = tr(front ? "Riemen von Hand ziehen" : "Heckrotornabe beobachten");
      const fs = Math.max(11,Math.min(19,w*.022,h*.045));
      ctx.font = "bold "+fs+"px system-ui";
      ctx.textAlign="center";
      ctx.textBaseline="middle";
      ctx.fillStyle=color;
      ctx.fillText(label,cx,cy-r-fs,w*.44);
    }
    renderer.setViewport(viewport);
    ctx.restore();
  }

  function drawRotation(ctx,w,h) {
    const belt = mode === "beltCheck51";
    const overview = belt ? 1-ease((progress*3-1)/.15) : 0;
    if (belt && overview < 1) {
      ctx.save();
      ctx.globalAlpha = 1-overview;
      drawBeltRuns(ctx,w,h);
      ctx.restore();
    }
    const u = progress*3;
    const top = ease((u-1)/.3), tail = ease((u-2)/.38);
    // Project two opposing arcs per rotor so they stay registered when
    // the user orbits the model. Leave the centre clear for the hub.
    function arcs(main,alpha) {
      if (!alpha) return;
      const radius = belt ? 61 : main ? 490+120*top : 188-28*tail;
      const colour = main ? "#e44609" : "#0073a5";
      const point = a => {
        const s = radius*Math.sin(a), c = radius*Math.cos(a);
        const v = main ? new V(20-s,99,c) : new V(71,s-73.75,958.5-c);
        v.project(camera);
        return [(1+v.x)*w/2,(1-v.y)*h/2];
      };
      const size = Math.max(7, Math.min(16, w*(main || tail ? .027 : .017)));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineCap = ctx.lineJoin = "round";
      for (const end of [.23*Math.PI,1.23*Math.PI]) {
        const [x,y] = point(end), [px,py] = point(end-.04);
        const a = Math.atan2(y-py,x-px);
        const line = new Path2D();
        for (let i=0;i<=60;i++) {
          const v = point(end-(60-i)*.032);
          if (i) line.lineTo(...v); else line.moveTo(...v);
        }
        const arrow = new Path2D();
        arrow.moveTo(x+size*.8*Math.cos(a),y+size*.8*Math.sin(a));
        for (const k of [-.72,.72])
          arrow.lineTo(x-size*Math.cos(a+k),y-size*Math.sin(a+k));
        arrow.closePath();
        for (const border of [true,false]) {
          ctx.strokeStyle = border ? "#ffffff" : colour;
          ctx.lineWidth = size*.33+(border?3:0);
          ctx.stroke(line);
          ctx.lineWidth = border ? 4 : 1;
          ctx.stroke(arrow);
          ctx.fillStyle = colour;
          ctx.fill(arrow);
        }
      }
      ctx.restore();
    }
    if (!belt) arcs(true,1-ease((u-2)/.12));
    if (overview) beltDetails(ctx,w,h,overview);
    arcs(false,(belt ? 0 : 1-top)+ease((u-2.2)/.18));
    // Hide the viewpoint caption while the camera moves or faces the reverse side.
    const facing = camera.position.clone().sub(target).normalize();
    const caption = top === 1 && tail === 0 && facing.y > .95
      ? belt ? ["Links in Flugrichtung", "Zur Nase", "#005c86"] : ["Von oben", "Im Uhrzeigersinn", "#ae3505"]
      : tail === 1 && facing.x > .95
        ? ["Nabenseite", "Gegen den Uhrzeigersinn", "#005c86"] : null;
    if (caption && h > 185) {
      const text = tr(caption[0]) + " · " + tr(caption[1]);
      ctx.save();
      ctx.font = "bold " + (w < 460 ? 11 : 14) + "px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const width = Math.min(w-12,ctx.measureText(text).width+24);
      ctx.fillStyle = caption[2];
      ctx.beginPath();
      ctx.roundRect((w-width)/2,5,width,26,13);
      ctx.fill();
      ctx.fillStyle = "white";
      ctx.fillText(text,w/2,18,width-12);
      ctx.restore();
    }
  }

  const bladeMode = () => mode === "mainBlades" || mode === "tailBlades";
  function bladeShot(t) {
    const main = mode === "mainBlades", u = t * plan.stages.length;
    const open = ease((u - 1) / .32);
    const slide = ease((u - plan.stages.length + 2 - .32) / .61);
    const bolt = ease((u - plan.stages.length + 1) / .28);
    const both = ease((u - plan.stages.length + .28) / .25);
    const near = main
      ? [20, 79 + 20*open + 22*bolt, 88.6 + 40*(open-slide), 74 + 59*open - 30*slide + 39*bolt, 1.22, -.69 + 1.04*open + .04*bolt]
      : [62 + 8.75*open + 8*bolt, -73.75, 996.85 + 16*(open-slide), 36 + 26*open - 13*slide + 18*bolt, -1.23 + .75*open + 1.19*bolt, .48 + .41*open];
    // Hold the complete helicopter, then keep the selected grip inside
    // the frame as the orthographic view narrows. Settle before insertion.
    if (u < .54) {
      const start = main ? [20,-40,300,1610,1.41,.18] : [20,-40,116,2010,-1.41,.19];
      const k = ease((u - .12) / .42);
      const span = start[3] * (near[3] / start[3]) ** k;
      const pan = 1 - ((span - near[3]) / (start[3] - near[3])) ** 1.55;
      const frame = start.slice(0,3).map((v,i) => v+(near[i]-v)*pan);
      const view = start.slice(4).map((v,i) => v+(near[i+4]-v)*k);
      return {frame: [...frame,span],view};
    }
    const far = main ? [20,35,116,2010,1.57,1.17] : [70.75,-73.75,958.5,340,1.57,.17];
    // Pull back at a constant perceived rate without losing the grip.
    const shot = near.map((x,i) => x + (far[i]-x)*(i < 3 ? both**2 : both));
    shot[3] = near[3] * (far[3]/near[3]) ** both;
    return {frame: shot.slice(0,4), view: shot.slice(4)};
  }

  // Trace each face in its own half of the texture. Coordinates run from
  // leading to trailing edge and from the bolt centre towards the tip.
  function bladeFinish(main) {
    const key = main ? "mainSkin" : "tailSkin";
    if (materials[key]) return materials[key];
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = main ? 4096 : 2048;
    const g = canvas.getContext("2d");
    g.fillStyle = "#edf4fa";
    g.fillRect(0,0,canvas.width,canvas.height);
    const weave = document.createElement("canvas");
    weave.width = weave.height = 24;
    const w = weave.getContext("2d");
    for (let j=0;j<4;j++) for (let i=0;i<4;i++) {
      const warp = (i+j)%4 < 2;
      w.fillStyle = warp ? "#191b20" : "#24272c";
      w.fillRect(6*i,6*j,6,6);
      w.fillStyle = "#111317";
      w.fillRect(6*i,6*j,warp ? 1 : 6,warp ? 6 : 1);
    }
    const carbon = g.createPattern(weave,"repeat");
    for (const back of [false,true]) {
      g.save();
      g.translate(back ? 512 : 0,0);
      g.scale(512/(main ? 49 : 144),canvas.height/(main ? 572 : 450));
      g.beginPath();
      g.rect(0,0,main ? 49 : 144,main ? 572 : 450);
      g.clip();
      g.fillStyle = carbon;
      carbon.setTransform(new DOMMatrix().scale(main ? .088 : .16,main ? .128 : .21));
      const paint = d => g.fill(new Path2D(d));
      if (!main) {
        // Swept tip bands, split arrow and narrow trailing-edge stripe.
        paint("M0 316 Q36 367 144 360 L144 401 Q35 408 0 357Z");
        paint("M0 258 Q25 289 70 295 L70 232 L144 272 L144 327 Q39 332 0 277Z");
        paint("M70 196 L144 236 L144 259 L70 219Z");
        paint("M70 146 L144 186 L144 223 L70 183Z");
        paint("M115 88 L144 103 L144 173 L115 158Z");
      } else if (!back) {
        paint("M0 59 Q24 64 49 76 L49 110 Q24 100 0 95Z");
        paint("M0 499 Q26 503 49 514 L49 532 Q24 521 0 517Z");
        paint("M0 488 Q22 491 49 505 L49 472 L23 457 L23 496 Q11 491 0 488Z");
        paint("M23 453 L49 468 L49 463 L23 448Z");
        paint("M23 444 L49 459 L49 443 L23 428Z");
        paint("M41 432 L41 377 L45 380 L45 290 L49 292 L49 437Z");
        g.fillStyle = "#f1f6fa";
        g.save();
        g.translate(24,99);
        g.rotate(-1.31);
        g.font = "italic 900 13px Arial";
        g.fillText("SB",0,10);
        g.restore();
      } else {
        paint("M0 60 Q25 72 49 78 L49 112 Q24 106 0 95Z");
        paint("M0 519 Q24 528 49 530 L49 509 Q24 507 0 498Z");
        paint("M0 492 Q26 502 49 503 L49 467 L24 456 L24 500 Q11 496 0 492Z");
        paint("M24 453 L49 463 L49 457 L24 447Z");
        paint("M24 443 L49 453 L49 438 L24 427Z");
        paint("M39 431 L39 378 L44 381 L44 289 L49 291 L49 435Z");
      }
      g.restore();
    }
    const map = new T.CanvasTexture(canvas);
    map.flipY = false;
    map.anisotropy = 8;
    return materials[key] = new T.MeshStandardMaterial({map,roughness:.54,metalness:.12,color:0xd6e1eb});
  }
  // Page 57, TR733-262/263. The nominal thickness is between the flat
  // faces. Approximate the crown from the 11 mm wide relief in the CAD grip.
  function bladeShim(thickness, lower) {
    const h = thickness / 2, bore = 2.56, rim = 14;
    const profile = [
      [bore, -h + .09], [bore + .09, -h],
      [rim - .18, -h], [rim, -h + .18],
      [rim, h - .18], [rim - .18, h], [5.5, h],
    ];
    for (let i = 1; i <= 18; i++) {
      const r = 5.5 - (5.5 - bore - .1) * i / 18;
      profile.push([r, h + Math.sqrt(11 * 11 - r * r) - Math.sqrt(11 * 11 - 5.5 * 5.5)]);
    }
    profile.push([bore, profile.at(-1)[1] - .08], profile[0]);
    // Keep the two broad faces flat across the breaks in the profile.
    const points = profile.flatMap(([r,y], i) => {
      const point = new T.Vector2(r,y);
      return i > 0 && (i <= 6 || i >= profile.length - 3) ? [point,point] : [point];
    });
    const geometry = new T.LatheGeometry(points,128);
    if (lower) geometry.rotateX(Math.PI);
    return geometry;
  }
  function addBlades(main, firstId = 660, parts = pieces, parent = scene) {
    const thickness = main ? +document.querySelector("#bladeRoot").value : 8;
    const shim = (18 - thickness) / 2;
    const bore = main ? 2.5 : 1.5;
    function disk(radius) {
      const s = new T.Shape();
      s.absarc(0,0,radius,0,2*Math.PI,false);
      return s;
    }
    function solid(shape, depth, hole = bore) {
      if (hole) shape.holes.push(disk(hole));
      return new T.ExtrudeGeometry(shape,{depth,curveSegments:32,bevelEnabled:false})
        .translate(0,0,-depth/2).rotateX(Math.PI/2);
    }
    for (const sign of [1,-1]) {
      const first = sign === 1 ? firstId : firstId + 5;
      function add(index, geometry, y, label, type = 110) {
        geometry.computeBoundingBox();
        const normal = mat(type), o = new T.Mesh(geometry,normal);
        if (!main) o.rotateZ(-Math.PI/2);
        if (sign < 0) o.rotateY(Math.PI);
        // Flip the tail airfoil about its span, keeping the grip and hardware fixed.
        if (!main && index === 2) o.rotateZ(Math.PI);
        if (main) o.position.set(20,99+y,sign*88.6);
        else o.position.set(70.75+y,-73.75,958.5+sign*38.35);
        const id = first+index;
        o.userData = {id, type, normal, label, bladePart:true, home:o.position.clone(), q:o.quaternion.clone()};
        parts.set(id,o);
        parent.add(o);
        return o;
      }
      if (main) for (const i of [0,1])
        add(i,bladeShim(shim,i === 1),(1-2*i)*(9-shim/2),"TR733-"+(shim===2?"262":"263"));
      // Black Belt inspired planform. Keep the root sized to the TRON grip.
      const r = main ? 14 : 6, length = main ? 685 : 105;
      const chord = main ? 61 : 29.8, half = main ? 3.8 : 1.75;
      const neck = main ? 20 : 8;
      const root = new T.Shape();
      root.absarc(0,0,r,Math.PI,2*Math.PI,false);
      root.lineTo(r,neck);
      root.lineTo(-r,neck);
      const blade = add(2,solid(root,thickness,bore+.05),0,main?"Hauptrotorblatt":"Heckrotorblatt",16);
      blade.userData.finish = materials.bladeRoot ??= new T.MeshStandardMaterial({color:0xc4d2e1,roughness:.62,metalness:.14});
      // Loft from a rectangular root to a symmetrical airfoil. The leading
      // edge stays straight until the rounded outer corner of the tip.
      const vertices = [], uv = [], triangles = [], stations = [];
      const radius = main ? 19 : 17;
      for (let i=0;i<=24;i++) stations.push(neck + (main?50:14)*i/24);
      for (let i=0;i<=32;i++) stations.push(length-radius*Math.cos(i*Math.PI/64));
      const samples = 48, ring = 2*(samples+1);
      stations.forEach((z,k)=>{
        const blend = ease((z-neck)/(main?42:12));
        const tip = (z-length+radius)/radius;
        const round = tip>0 ? radius*(1-Math.sqrt(Math.max(0,1-tip*tip))) : 0;
        const width = 2*r + (chord-2*r)*blend - round;
        for (let i=0;i<ring;i++) {
          const lower = i<=samples;
          const u = (1-Math.cos(Math.PI*(lower ? i : ring-1-i)/samples))/2;
          const profile = (.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u**3-.1015*u**4)/.1;
          const h = thickness/2*(1-blend) + blend*(.08 + half*profile)*(1-.65*ease(tip));
          vertices.push(-r+round+width*u,lower?-h:h,z);
          const chordPosition = (-r+round+width*u+r)/chord;
          uv.push((Number(lower) + .002 + .996*chordPosition)/2,z/length);
          if (k) {
            const l=(k-1)*ring+i, m=(k-1)*ring+(i+1)%ring;
            triangles.push(l,m,l+ring,m,m+ring,l+ring);
          }
        }
      });
      const end = (stations.length-1)*ring;
      for (let i=0;i<samples;i++) {
        const a=end+i, b=end+ring-1-i;
        triangles.push(a,a+1,b,b,a+1,b-1);
      }
      const wing = new T.BufferGeometry();
      wing.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
      wing.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      wing.setIndex(triangles);
      wing.computeVertexNormals();
      blade.add(new T.Mesh(wing,bladeFinish(main)));
      const top = main ? 14.5 : 7.25, bottom = main ? 14.5 : 6.25;
      const head = main ? 5 : 3, depth = main ? 5 : 4.5;
      // The STEP socket screw includes a recessed drive, radiused rim
      // and chamfered end. Scale the head and shank separately for the main grip.
      const screw = geometries[129].clone();
      if (main) {
        const pos = screw.attributes.position;
        for (let i=0; i<pos.count; i++) {
          const z = pos.getZ(i);
          const shank = z <= 0 && Math.hypot(pos.getX(i),pos.getY(i)) < 1.6;
          const scale = shank ? 2.42/1.45 : 4.25/2.6;
          pos.setXYZ(i,pos.getX(i)*scale,pos.getY(i)*scale,z*(z < 0 ? 35/20 : 5/3));
        }
        screw.computeVertexNormals();
      }
      screw.rotateX(-Math.PI/2).translate(0,-head/2,0);
      const bolt = add(3,screw,top+head/2,"Blattbolzen");
      bolt.userData.thread = main ? "mainBladeBolt" : "tailBladeBolt";

      // Type 11 is the same M3 locknut used on the tail spindle. Both
      // STEP models have the flat seating face at minimum local Z.
      const nut = geometries[main ? 102 : 11].clone();
      if (main) nut.scale(1.16,1.16,1);
      else nut.rotateZ(Math.PI/6);
      nut.center().rotateX(Math.PI/2);
      add(4,nut,-bottom-depth/2,"Sicherungsmutter");
    }
  }

  const freewheelShots = [
    [0, -68, 160, 0.72, 0.38],
    [0.23, -60, 68, 1.08, 0.98],
    [0.49, -58, 68, 1.08, 0.98],
    [0.68, -40, 106, 1.26, 0.37],
    [0.97, -2, 82, 1.41, 0.36],
    [1.35, 6, 64, 1.58, 0.45],
    [1.92, 8, 64, 1.58, 0.45],
    [2.24, -62, 76, 1.31, 0.57],
    [2.52, -52, 83, 1.18, 0.29],
    [2.94, -32, 74, 1.04, 0.24],
    [3.23, -61, 76, 0.82, 0.34],
    [3.87, -51, 74, 0.68, 0.26],
    [4.06, -69, 146, 0.53, 0.01],
    [4.31, -79, 78, 0.32, -0.88],
    [4.62, -85, 78, 0.32, -0.72],
    [5, -98, 82, 0.56, -0.38],
    [5.43, -105, 69, 0.79, -0.36],
    [5.75, -106, 69, 0.79, -0.36],
    [6, -49, 228, 0.92, 0.13],
    [6.26, -49, 228, 0.92, 0.13],
    [6.64, -43, 182, 1.08, 0.19],
    [6.84, -48, 119, 1.18, 0.33],
    [6.94, -60, 79, 1.2, 0.75],
    [7, -60, 79, 1.2, 0.75],
  ];
  function freewheelCamera(t) {
    const u = t * 7;
    const i = freewheelShots.findIndex(shot => shot[0] >= u);
    const a = freewheelShots[Math.max(0, i - 1)], b = freewheelShots[Math.max(1, i)];
    const k = ease((u - a[0]) / (b[0] - a[0]));
    return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k);
  }
  function ease(t) {
    t = Math.min(1, Math.max(0, t));
    return t * t * (3 - 2 * t);
  }
  // After screw C seats, look down the belt at the gap beneath both bearings.
  const beltCheck = (step) => ease((step - 5.62) / 0.32);
  // The jig is a diagram, not an invented CAD part. Use the original carbon
  // tube temporarily as a handle, with the nut travelling in the top recess.
  // Jig motion uses the original eight operation intervals, after the loose-part view.
  const guideStep = (t) => t * assemblies.boomGuide.stages.length - 1;
  const guideReview = (t) =>
    guideStep(t) < 0 || t >= assemblies.boomGuide.review;
  const guideAngle = [-1.27, -1.04];
  const fittingView = (step) =>
    ease((step - 1.85) / 0.15) * (1 - ease((step - 2.82) / 0.18));
  function jigState(t) {
    const step = guideStep(t),
      rear = step >= 5,
      sign = rear ? 1 : -1;
    const load = rear ? 5 : 0,
      withdrawal = rear ? 7 : 4;
    const seat = pieces.get(rear ? 506 : 505).userData.home;
    const travel = rear ? 365 : 518;
    const outside =
      1 -
      ease(rear ? (step - 5.25) / 0.75 : step - 1) +
      ease((step - withdrawal) / (rear ? 0.7 : 1));
    const z = seat.z + sign * travel * outside;
    const handle = ease((step - load) * (rear ? 9 : 3));
    return { rear, sign, z, handle, step };
  }
  function positionJig(t) {
    const { rear, sign, z, handle, step } = jigState(t);
    const tube = pieces.get(592);
    if (step < 0) {
      for (const [id, o] of pieces) o.visible = id === 501;
      const guide = pieces.get(501);
      guide.position.copy(guide.userData.home);
      return;
    }
    pieces.get(500).visible = pieces.get(505).visible = true;
    tube.visible = !guideReview(t);
    if (tube.visible) {
      const box = tube.geometry.boundingBox;
      tube.quaternion.setFromUnitVectors(new V(1, 0, 0), new V(0, 0, sign));
      const mouth = box.getCenter(new V());
      mouth.x = box.min.x;
      tube.position
        .set(20, -76.75, z + sign * 22 * (1 - handle))
        .sub(mouth.applyQuaternion(tube.quaternion));
    }
    pieces.get(506).visible = rear;
    const second = pieces.get(506);
    if (rear && step < 5.25)
      second.position.y -= 12 * (1 - ease((step - 5.11) / 0.14));
    for (const [id, start] of [
      [501, 2],
      [503, 2],
      [504, 2],
      [502, 3],
      [507, 6],
    ])
      pieces.get(id).visible = step >= start;
  }
  // Swing the lower mount about the axis of A/H. Rebuild from the CAD
  // pose on every seek so scrubbing and skipping cannot accumulate rotation.
  // The two follower heads share the same axial plane. Keep the slider
  // groove in that plane as the fork rotates around its bearing axis.
  const leverAngle = (t) => 1.12 * (1 - ease((t * 4 - 3.2) / 0.58));
  function leverTravel(t) {
    const a = leverAngle(t);
    return 0.75 * (1 - Math.cos(a)) + 20.99 * Math.sin(a);
  }
  // Open each rigid link around its own screw D. Keep the sockets clear
  // until the swashplate balls have reached their installed height.
  function positionSwashDrivers(t) {
    const opening = ease((t - .36) / .18);
    const closing = ease((t - .76) / .2);
    const axis = new V(1, 0, 0);
    for (const [pivotId, arm, side] of [[430, 424, 1], [447, 441, -1]]) {
      const pivot = pieces.get(pivotId).userData.home;
      const angle = -side * .31 * (opening - closing);
      for (let id = arm; id <= arm + 2; id++) {
        const o = pieces.get(id);
        o.position.copy(o.userData.home).sub(pivot).applyAxisAngle(axis, angle).add(pivot);
        o.quaternion.copy(o.userData.q);
        o.rotateOnWorldAxis(axis, angle);
        const moving = (opening > 0 && opening < 1) || (closing > 0 && closing < 1);
        o.userData.normal = mat(moving ? -1 : o.userData.type);
        o.material = selection === o ? mat(-2) : o.userData.normal;
      }
    }
  }
  function positionPitchDriver(t) {
    // Turn both sockets towards the free ends of their ball studs.
    // Hold that clearance until the shaft is at its final axial position.
    const turn = ease(t / 0.16) - ease((t - 0.66) / 0.3);
    const axis = new V(1, 0, 0),
      pivot = new V(0, -73.75, 958.5);
    const angle = 0.63 * turn;
    for (let id = 551; id <= 557; id++) {
      const o = pieces.get(id);
      o.position
        .copy(o.userData.home)
        .sub(pivot)
        .applyAxisAngle(axis, angle)
        .add(pivot);
      o.quaternion.copy(o.userData.q);
      o.rotateOnWorldAxis(axis, angle);
      if (id === 552 || id === 554) {
        o.userData.normal = mat(t < 0.16 || t >= 0.62 ? -1 : o.userData.type);
        o.material = selection === o ? mat(-2) : o.userData.normal;
      }
    }
  }
  function positionTailFit(t, phase) {
    if (phase <= 1) {
      // Keep the pulley and both flanges orange. Only shim A is blue.
      for (const id of [558, 560, 561]) pieces.get(id).userData.normal = mat(-1);
      pieces.get(559).userData.normal = (materials.pulleyShim ??=
        new T.MeshStandardMaterial({color: 0x008bea, metalness:.22, roughness:.45, side:T.DoubleSide}));
    }
    const pivot = new V(49, -73.75, 937.5),
      axis = new V(0, 1, 0);
    const a = leverAngle(t),
      dx = leverTravel(t);
    for (let id = 514; id <= 519; id++) {
      const o = pieces.get(id);
      o.position.sub(pivot).applyAxisAngle(axis, a).add(pivot);
      o.rotateOnWorldAxis(axis, a);
      if (phase === 3 && id >= 518) o.userData.normal = mat(-1);
    }
    for (let id = 524; id <= 557; id++) {
      const o = pieces.get(id);
      o.visible = phase >= 2;
      o.position.x += dx;
      if (phase === 2 && id !== 524) o.userData.normal = mat(o.userData.type);
    }
  }
  function swingMount(open) {
    const mount = pieces.get(8);
    const pivot = new V(8, -94.4, 76.5);
    const axis = new V(0, 1, 0);
    const angle = (-Math.PI / 3) * open;
    mount.position
      .copy(mount.userData.home)
      .sub(pivot)
      .applyAxisAngle(axis, angle)
      .add(pivot);
    mount.quaternion.copy(mount.userData.q);
    mount.rotateOnWorldAxis(axis, angle);
  }
  // Hold the overhead detail while both skirts settle on the chassis posts.
  const mountReveal = (t) => ease((t - 0.35) / 0.21) - ease((t - 0.82) / 0.18);
  let releaseView, releasePins, repeatBadge;
  // Hold the canopy overview after the separate cap assembly.
  const releaseTime = (u, slot) =>
    slot === endCapStages.length ? (u - 0.16) / 0.84 : u;
  function releaseCamera(slot, clock) {
    const phase = slot - endCapStages.length;
    if (phase < 0) {
      const home = pieces.get(604).userData.home;
      return {
        phase,
        view: assemblies.supersonic.view,
        frame: [home.x - 21, home.y, home.z, 68],
        opacity: 0,
        inside: 0,
      };
    }
    const u = releaseTime(clock, slot);
    const id = releaseOrder[phase],
      side = id < 626 ? -1 : 1;
    const home = pieces.get(id).userData.home;
    const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    const inside = ease((u - 0.33) / 0.115) - ease((u - 0.85) / 0.1);
    const zoom = ease((u - 0.015) / 0.155) - ease((u - 0.86) / 0.14);
    const x = home.x + side * (22 - 19 * inside);
    const near = [x, home.y, home.z, 74 - 27 * inside];
    const frame = mix(plan.focus, near, zoom);
    if (phase === 0) frame[3] += 170 * (1 - ease(clock / 0.12));
    const view = mix(
      plan.view,
      [
        side * (0.84 - 1.72 * inside),
        0.2 + (home.z > 0 ? -0.66 : 0.04) * inside,
      ],
      zoom,
    );
    if (phase === 0) view[1] -= 0.76 * (1 - ease(clock / 0.145));
    return {
      u,
      frame,
      view,
      inside,
      side,
      phase,
      opacity:
        (phase === 0 ? ease((clock - 0.095) / 0.05) : 1) *
        (1 - ease(zoom / 0.5)),
    };
  }
  function showReleasePins() {
    if (!releaseView.opacity || inspection || progress === 1) return;
    if (!releasePins) {
      releasePins = new T.Group();
      releasePins.name = "canopyLocations";
      scene.add(releasePins);
      releaseOrder.forEach((id, i) => {
        const c = document.createElement("canvas");
        c.width = c.height = 128;
        const ctx = c.getContext("2d");
        ctx.beginPath();
        ctx.arc(64, 64, 55, 0, Math.PI * 2);
        ctx.fillStyle = "#d33b00";
        ctx.fill();
        ctx.lineWidth = 8;
        ctx.strokeStyle = "#fff";
        ctx.stroke();
        ctx.font = "bold 72px Arial";
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.fillText(String(i + 1), 64, 89);
        const map = new T.CanvasTexture(c);
        map.colorSpace = T.SRGBColorSpace;
        const pin = new T.Sprite(
          new T.SpriteMaterial({
            map,
            depthTest: false,
            depthWrite: false,
            toneMapped: false,
          }),
        );
        pin.renderOrder = 1000;
        releasePins.add(pin);
      });
    }
    releasePins.visible = true;
    releasePins.children.forEach((pin, i) => {
      const hot = i === releaseView.phase,
        id = releaseOrder[i];
      pin.position.copy(pieces.get(id).userData.home);
      pin.position.x += id < 626 ? -6 : 6;
      pin.material.opacity = releaseView.opacity;
      pin.scale.setScalar(
        ((hot ? 36 : 29) * (camera.right - camera.left)) / host.clientWidth,
      );
    });
  }
  let tailWrenches;
  function tailNutShot(t) {
    const step = 5*t;
    const first = ease((step-1.85)/.32) - ease((step-2.79)/.42);
    const second = ease((step-2.79)/.42) - ease((step-3.75)/.34);
    const close = first+second;
    const follow = u => 87 - 62*ease((u-.27)/.36);
    const focus = first*follow(step-2) - second*follow(step-3);
    // Look into the socket on approach, then follow the nut into the grip.
    const face = u => -.66 + 1.02*ease((u-.29)/.32);
    const back = ease((step-4.54)/.23);
    const finish = ease((step-4.79)/.21);
    return {
      frame:[70.75,-73.75,958.5-focus,214-151*close+70*back-155*finish],
      view:[1.12+.45*ease((step-1.8)/.3)+first*face(step-2)-second*face(step-3),.35-.17*ease((step-1.8)/.3)],
    };
  }
  // The small axial clearance is illustrative, not a tightening specification.
  const tailClearance = .5;
  function tailNutTravel(step, slot, gap) {
    const u = step-slot;
    const approach = ease((u-.27)/.36);
    const start = ease((u-.63)/.32);
    const tighten = ease((step-4.1)/.43);
    return gap*(1-approach) + 4*(approach-start) + tailClearance*(start-tighten);
  }
  function placeTailWrench(index, step, nut, angle) {
    const key = tailWrenches[index], side = index ? 1 : -1;
    const u = step-2-index;
    key.visible = u >= 0 && step < 4.94;
    const gap = 55*(1-ease(u/.26)) + 124*ease((step-4.55)/.31);
    key.position.copy(nut.position);
    key.position.z += side*(gap-2.12);
    // Orient each socket to the flats of its CAD nut, facing outwards.
    key.rotation.set(0,index ? 0 : Math.PI,angle+(index ? .4598 : Math.PI-.4787),"YZX");
  }

  function armShot(t) {
    const side = ease((t-.32)/.15);
    const under = ease((t-.42)/.24);
    const finish = ease((t-.88)/.12);
    const lift = ease((t-.04)/.17);
    const hold = ease((t-.62)/.11)-finish;
    const frame = [20-10*lift+10*finish,-87+9*lift-23*under+14*finish+9*hold,76.5,
      71-20*lift+24*side-7*under+37*hold+3*finish];
    return {frame,view:[-.64+.4*side-.38*under,.65-.45*side-.68*under+.45*hold+.56*finish]};
  }
  function positionArmLock(t) {
    const bolt = pieces.get(17), nut = pieces.get(18);
    stageView = armShot(t).view;
    // Illustrative take-up only. Keep the screw stationary while locking the nut.
    const takeUp = 1-ease((t-.29)/.105);
    const lock = 1-ease((t-.73)/.105);
    const retreat = ease((t-.87)/.12);
    bolt.rotateOnWorldAxis(new V(0,1,0),.46*takeUp);
    nut.rotateOnWorldAxis(new V(0,1,0),-1.42*lock);
    bolt.position.y += .5*.46*takeUp/(2*Math.PI);
    nut.position.y -= .5*1.42*lock/(2*Math.PI);
    if (t<.5) bolt.userData.normal = mat(-1);
    if (t>=.5) nut.userData.normal = mat(-1);
    const wrench = tailWrenches[0];
    wrench.visible = t>.55 && t<.99;
    wrench.position.copy(nut.position);
    wrench.position.y += 1.98-45*(1-ease((t-.55)/.16)+retreat);
    wrench.rotation.set(Math.PI/2,.243-1.42*lock,0,"YXZ");
  }
  let hexKey;
  function preloadShot(t) {
    const u = 3*t;
    const zoom = ease((u-.14)/.48);
    const cut = ease((u-1)/.36);
    const rotation = Math.min(4, Math.max(0, (u-2.03)*4/.94));
    const turns = Math.floor(rotation) + ease(rotation % 1);
    const widen = ease((u-1.84)/.2);
    return {
      frame: [20+21.8*zoom-17*cut+15*widen, -55-21.25*zoom, -24+110.65*zoom, 510-449*zoom-32*cut+48*widen],
      // Stay on the socket side (+X) as the plate opens.
      view: [plan.view[0]-.07*cut, plan.view[1]*(1-cut)], turns,
    };
  }
  function makeHexKey() {
    // Sweep the same six flats along both legs and a tangent quarter circle.
    // Small corner radii catch the light without rounding off the flats.
    const bend = 4.5, corner = .09, bevel = .14;
    const profile = [], positions = [], normals = [], indices = [];
    const radius = (1.25 - corner) * 2 / Math.sqrt(3);
    for (let k = 0; k < 6; k++) {
      const a = .202 + k * Math.PI/3; // clock the tip to the socket
      for (let j = -2; j <= 2; j++) {
        const b = a + j * Math.PI/12;
        const ny = Math.sin(b), nz = Math.cos(b);
        profile.push([radius*Math.sin(a) + corner*ny, radius*Math.cos(a) + corner*nz, ny, nz]);
      }
    }
    const count = profile.length;
    function ring(x, y, angle, scale = 1, slope = 0) {
      const c = Math.cos(angle), s = Math.sin(angle);
      const first = positions.length/3;
      profile.forEach(([u,v,ny,nz], i) => {
        positions.push(x - s*u*scale, y + c*u*scale, v*scale);
        const r = Math.cos(slope), axial = Math.sin(slope);
        normals.push(c*axial - s*ny*r, s*axial + c*ny*r, nz*r);
        if (!first) return;
        const a = first+i, b = first+(i+1)%count;
        indices.push(a-count, a, b, a-count, b, b-count);
      });
    }
    // Ease the two exposed ends into flat end faces.
    for (let i = 4; i >= 0; i--) {
      const a = i*Math.PI/8;
      ring(bevel*(1-Math.sin(a)), 0, 0, 1-bevel*(1-Math.cos(a))/1.25, -a);
    }
    for (let i = 0; i <= 32; i++) {
      const a = i*Math.PI/64;
      ring(56-bend+bend*Math.sin(a), bend*(1-Math.cos(a)), a);
    }
    for (let i = 0; i <= 4; i++) {
      const a = i*Math.PI/8;
      ring(56, 15-bevel*(1-Math.sin(a)), Math.PI/2, 1-bevel*(1-Math.cos(a))/1.25, a);
    }
    const last = positions.length/3 - count;
    for (let i = 1; i < count-1; i++)
      indices.push(0, i, i+1, last, last+i+1, last+i);
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
    geometry.setIndex(indices);
    const key = new T.Mesh(geometry, new T.MeshStandardMaterial({
      color: 0x497eae, metalness: .45, roughness: .35,
    }));
    key.name = "Hex 2.5";
    return key;
  }
  function positionPreload(t) {
    if (!hexKey) scene.add(hexKey = makeHexKey());
    const {view,turns} = preloadShot(t);
    stageView = view;
    const screw = pieces.get(11), spring = pieces.get(10);
    const travel = turns*threads[screw.userData.type][3];
    screw.position.x -= travel;
    screw.rotateOnWorldAxis(new V(1,0,0),-2*Math.PI*turns);
    screw.userData.normal = mat(-1);
    spring.scale.y = (11-travel)/11;
    hexKey.visible = t*3 >= .62;
    const advance = ease((3*t-.62)/.34);
    const seat = ease((3*t-1.42)/.39);
    hexKey.position.copy(screw.position);
    hexKey.position.x += 86-68*advance-20*seat;
    hexKey.rotation.x = -2*Math.PI*turns;
  }

  // Like the 3.8, carry both coloured runs with the boom. The Elite's
  // longitudinal axis is Z. The loose front loop narrows between the idlers.
  let feedBelt, feedGhost;
  let rodGhost;
  function rodShot(t) {
    const u = 4*t, below = ease(u/.55);
    const close = ease((u-1)/.38) - ease((u-3)/.5);
    const turn = ease((u-2)/.45);
    const frame = [20-6*below,-50-54*below,370+170*below,1580-540*below];
    const detail = [20.8,-97,134,84];
    for (let i=0;i<4;i++) frame[i] += (detail[i]-frame[i])*close;
    const side = Math.PI/2, elevation = -.64-.90*below;
    return {u,below,close,turn,frame,view:[
      side + (-.53+.88*ease((u-1.87)/.51)-side)*close,
      elevation + (.03-elevation)*close,
    ]};
  }
  function positionRodCheck(t) {
    const {u,below,close,turn,view} = rodShot(t);
    stageView = view;
    rodGhost ??= new T.MeshBasicMaterial({color:0x7085a1,transparent:true,depthWrite:false});
    rodGhost.opacity = .065+.935*(1-below);
    for (const [id,o] of pieces) {
      if (id===171 || id===517 || (id>=589 && id<=595 && !(close && id===589)))
        o.userData.normal = mat(-1);
      else if (below && !(id>=160 && id<=173) && !(id>=501 && id<=523) && !(id>=589 && id<=595) && id!==601)
        o.userData.normal = rodGhost;
    }

    // The arm spans X=19.3..22.3 at the hole. Withdraw both fasteners
    // before swinging around its tip, on separate paths clear of the socket.
    const pivot = new V(20.8,-104.888,133.658);
    const free = ease((u-1.8)/.19)-ease((u-2.46)/.16);
    const clearance = ease((u-1.91)/.1)-ease((u-2.44)/.1);
    for (const id of [171,172]) {
      const o = pieces.get(id), sign = id===171 ? -1 : 1;
      const rotation = new T.Quaternion().setFromAxisAngle(new V(0,0,1),sign*Math.PI*turn);
      o.position.sub(pivot);
      o.position.x += sign*7*free;
      if (id===172) o.position.z -= 9*clearance;
      o.position.applyQuaternion(rotation).add(pivot);
      o.quaternion.premultiply(rotation);
    }
    const lift = ease((u-1.57)/.22)-ease((u-2.64)/.18);
    const off = ease((u-1.4)/.15)-ease((u-2.83)/.14);
    const delta = new V(12*turn+(2*turn-1)*5*off,22*lift,0);
    // Align the rigid end fittings with the bend. The offset falls to zero
    // at the guide and at the fixed rear ball (455 and 813 mm from the front).
    const ball = pieces.get(171).userData.home;
    const tangent = delta.clone().multiplyScalar(-1/455-1/813).add(new V(0,0,1)).normalize();
    const fit = new T.Quaternion().setFromUnitVectors(new V(0,0,1),tangent);
    for (const id of [589,591,593]) {
      const o = pieces.get(id);
      o.position.sub(ball).applyQuaternion(fit).add(ball).add(delta);
      o.quaternion.premultiply(fit);
    }

    // Keep the rear link fixed and pass through the same guide in both setups.
    const tube = pieces.get(592);
    if (!bowedTube || !delta.equals(bowedTube.userData.offset)) {
      const inverse = tube.quaternion.clone().invert();
      const guide = new V(14,-103.35,588.5).sub(tube.position).applyQuaternion(inverse);
      const end = new V(764,0,0).applyQuaternion(tube.quaternion).add(tube.position)
        .sub(ball).applyQuaternion(fit).add(ball).add(delta).sub(tube.position).applyQuaternion(inverse);
      const k = guide.x/end.x;
      const control = guide.addScaledVector(end,-k*k).multiplyScalar(1/(2*k*(1-k)));
      const path = new T.QuadraticBezierCurve3(new V(),control,end);
      bowedTube?.dispose();
      bowedTube = new T.TubeGeometry(path,80,2,20,false);
      bowedTube.computeBoundingBox();
      bowedTube.userData.offset = delta;
    }
    tube.geometry = bowedTube;
  }
  function boomFeedShot(t) {
    const u = 3*t;
    const approach = ease((u-.12)/.38);
    const detail = ease((u-.86)/.36);
    const finish = ease((u-1.85)/.52);
    const spread = ease((u-2.44)/.49);
    const offset = 330 - 139*ease((u-.42)/.55) - 66*ease((u-1.2)/.63)
      - 125*ease((u-2.08)/.85);
    return {
      offset, spread, loose: 1-ease((u-.93)/.29), ghost: ease((u-.4)/.32),
      view: [1.35-.3*approach+.43*detail-.26*finish,.35+.28*approach+.82*detail-.49*finish],
      frame: [20,-61-23*approach,480-273*approach-130*detail+18*finish-45*spread,
        1780-1390*approach-280*detail+206*finish],
    };
  }
  function positionFeed(t) {
    const {offset,spread,loose,ghost,view} = boomFeedShot(t);
    stageView = view;
    feedGhost ??= new T.MeshBasicMaterial({
      transparent:true, depthWrite:false, color:0x7085a1,
    });
    feedGhost.opacity = .09 + .91*(1-ghost);
    for (const [id,o] of pieces) {
      if (id>=500 && id<=587) o.position.z += offset;
      // The short CAD belt is replaced by the continuous illustrated belt.
      if (id===564) o.visible = false;
      // Keep both rollers, their spacers and both pairs of bearings opaque.
      if (ghost && !(id>=500 && id<=587) && id!==73 && id!==74 && !(id>=19 && id<=27))
        o.userData.normal = feedGhost;
    }
    updateBelt(offset,spread,loose);
  }
  // Page 52 uses the same loose loop as the end of page 51. Only the
  // insertion side rolls down. The opposite run stays above the third block.
  function driveShot(t) {
    const u = 4*t;
    const near = ease((u-.08)/.42);
    const lower = ease((u-.52)/.4);
    const insert = ease((u-1.09)/.54);
    const lift = ease((u-1.62)/.23);
    const seat = ease((u-1.84)/.14);
    const restore = ease((u-2)/.24);
    return {
      near, lower, insert, lift, seat, restore,
      view: [1.12+1.45*near+.17*lower-.27*insert-1.35*restore,
        .31+.44*near-.54*lower-.43*insert+.65*lift-.12*restore],
    };
  }
  function positionDrive(t) {
    const {near,lower,lift,seat,restore,view}=driveShot(t);
    stageView=view;
    const fade=near*(1-restore);
    // Reveal the pulley only as the camera rises, then restore the whole drive.
    const reveal=lift*(1-restore);
    const upper = materials.driveUpper ??= new T.MeshBasicMaterial({
      color:0x7085a1, transparent:true, depthWrite:false,
    });
    upper.opacity=1-.86*reveal;
    const raised=3.6*(1-ease((4*t-1.63)/.19));
    const ghost = materials.driveGhost ??= new T.MeshBasicMaterial({
      color:0x7085a1,transparent:true,depthWrite:false,
    });
    ghost.opacity=1-.953*fade;
    for(const [id,o] of pieces) {
      if(id>=318 && id<=363) {
        o.position.y+=raised;
        o.userData.normal = id<=346 && reveal>0 ? upper : mat(o.userData.type);
        continue;
      }
      // Pinion, upper collar and lower nut are a single unit in this shot.
      if (id>=123 && id<=126)
        o.visible = fade < .96 || highlightIds.has(id);
      if(id===564) o.visible=false;
      const roller=id>=19 && id<=27;
      const block=id===131 || id===132;
      if(fade && !roller && !block && id!==500) o.userData.normal=ghost;
    }
    updateBelt(0,1,0,lower,lift,seat);
  }
  // Tangent between front pulley and each guide roller in the XZ plane.
  // The belt clears the lower flange before tightening onto the toothed face.
  function drivePath(i,j,seat) {
    const r = 61.5-7.85*seat;
    const x = i ? 13 : 12;
    const guide = i ? 9.1 : 8;
    const angle = Math.asin((r+guide)/Math.hypot(x,76.5))-Math.atan2(x,76.5);
    if(j<=48) {
      const a = -Math.PI/2+(angle+Math.PI/2)*j/48;
      return [r*Math.cos(a),r*Math.sin(a)];
    }
    if(j<68) {
      const f = (j-48)/20;
      return [(r-f*(r+guide))*Math.cos(angle)+x*f,(r-f*(r+guide))*Math.sin(angle)+76.5*f];
    }
    const a=angle*(80-j)/12;
    return [x-guide*Math.cos(a),76.5-guide*Math.sin(a)];
  }
  function updateBelt(offset,spread,loose,lower=0,lift=0,seat=0,tailShift=0) {
    if (!feedBelt) {
      feedBelt = new T.Group();
      feedBelt.name = "boomFeed";
      scene.add(feedBelt);
      for (const color of beltRunColors) {
        const mesh = new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({
          color, roughness:.56, side:T.DoubleSide,
        }));
        mesh.frustumCulled = false;
        feedBelt.add(mesh);
      }
    }
    feedBelt.visible = true;
    const key=[offset,spread,loose,lower,lift,seat,tailShift].join("/");
    if (feedBelt.userData.key===key) return;
    feedBelt.userData.key=key;
    feedBelt.children.forEach((mesh,i)=>{
      const sign = i ? 1 : -1;
      const points = [], edges = [];
      const knot = (x,y,z,a=0)=>{
        points.push(new V(20+sign*x,y,z+offset+tailShift*ease((z-92)/780)));
        edges.push(new V(-Math.sin(a),Math.cos(a),0));
      };
      const half = Math.PI/2;
      const r = 3.25 + 43*spread + 5*loose;
      const centre = -76.75*(1-spread) + 5*loose;
      // The bight crosses the roller gap at y=-85.4, z=76.5.
      for (let j=0;j<=32;j++) {
        const a = half*j/32;
        knot(r*Math.sin(a),-85.4,centre-r*Math.cos(a));
      }
      for (let j=1;j<=48;j++) {
        const s = j/48;
        knot(3.25+(r-3.25)*(1-ease(s)), -85.4, centre+(71-centre)*s);
      }
      if (lower) for(let j=0;j<=80;j++) {
        const [x,z]=drivePath(i,j,seat);
        // Signed samples continue across the nose seam. Ease the height over
        // both colours instead of forcing one run down at their junction.
        const along=sign*j;
        const drop=lower*(1-lift)*ease((along+10)/27)*ease((67-along)/27);
        const roll=lower*(1-lift)*ease((along-4)/17)*ease((57-along)/19);
        points[j].lerp(new V(20+sign*x,-85.4,z),lower);
        points[j].y-=11.3*drop;
        // The inward normal (tangent × width) must point up when laid flat.
        edges[j].set(Math.sin(half*roll),Math.cos(half*roll),0);
      }
      for (let j=0;j<=96;j++) {
        const z = 79+j*8.75;
        const twistStart = 112 + 46*seat;
        const a = half*ease((z-twistStart)/(857-twistStart));
        // Keep both installed strands level through the guides. Transition
        // to the tail pulley inside the boom, away from the tensioner.
        const tautY = -85.4 + 11.65 * Math.max(0,(z-158)/(919-158));
        const looseY = -85.4+8.65*ease((z-79)/65)+3*ease((z-144)/680);
        const y = looseY + (tautY-looseY)*seat;
        knot((3.25+5*ease((z-79)/85))*Math.cos(a),y+sign*10.75*Math.sin(a),z,a);
      }
      for (let j=0;j<=24;j++) {
        const a=half*j/24;
        knot(0,-73.75+sign*10.75*Math.cos(a),958.5+10.75*Math.sin(a),half);
      }
      // Keep the outer backing smooth. Cut shallow grooves into the inside
      // of the front loop to show which face turns upwards during insertion.
      const grooves = 68;
      const profile = [[.19,0],[.3,.66],[.7,.66],[.81,0]];
      const g=mesh.geometry;
      if (!g.attributes.position) {
        const indices=[];
        function join(first,last) {
          for(let k=0;k<4;k++) {
            const a=4*first+k, b=4*first+(k+1)%4;
            const c=4*last+k, d=4*last+(k+1)%4;
            indices.push(a,b,d,a,d,c);
          }
        }
        for(let j=0;j<points.length-1;j++) {
          let prev=j;
          if(j<grooves) for(let m=0;m<profile.length;m++) {
            const next=points.length+j*profile.length+m;
            join(prev,next);
            prev=next;
          }
          join(prev,j+1);
        }
        g.setIndex(indices);
        const sections=points.length+grooves*profile.length;
        g.setAttribute("position",new T.BufferAttribute(new Float32Array(sections*12),3));
      }
      const pos=g.attributes.position;
      points.forEach((p,j)=>{
        const tangent=points[Math.min(points.length-1,j+1)].clone().sub(points[Math.max(0,j-1)]);
        const skin=tangent.cross(edges[j]).normalize().multiplyScalar(.56);
        const edge=edges[j].multiplyScalar(3.9);
        for(let k=0;k<4;k++) {
          const q=p.clone().addScaledVector(edge,k===1||k===2?1:-1).addScaledVector(skin,k>=2?1:-1);
          pos.setXYZ(4*j+k,q.x,q.y,q.z);
        }
      });
      const v=new V(), end=new V(), across=new V();
      for(let j=0;j<grooves;j++) {
        profile.forEach(([f,depth],m)=>{
          const dest=4*(points.length+j*profile.length+m);
          for(let k=0;k<4;k++) {
            const a=4*j+k;
            v.fromBufferAttribute(pos,a).lerp(end.fromBufferAttribute(pos,a+4),f);
            if(depth && (k>=2)===!!i) {
              const b=4*j+3-k;
              across.fromBufferAttribute(pos,b).lerp(end.fromBufferAttribute(pos,b+4),f);
              v.lerp(across,depth);
            }
            pos.setXYZ(dest+k,v.x,v.y,v.z);
          }
        });
      }
      pos.needsUpdate=true;
      g.computeVertexNormals();
      g.computeBoundingSphere();
    });
  }

  function boomOverview(t) {
    return ease((4*t-2)/.2) - ease((4*t-2.8)/.2);
  }
  function positionBoom(t) {
    const u = 4 * t;
    if (u >= 2 && u < 3) {
      stageView = [base[0], base[1] + .32 * boomOverview(t)];
      rotateDrive((u-2)*.5);
    }
    // Illustrative travel only. The assembled CAD pose is the tensioned position.
    const pull = ease((u - 1.05) / .83);
    for (const [id, part] of pieces)
      if (id >= 500 && id <= 587) part.position.z -= 5 * (1 - pull);
    if (u >= 1 && u < 2) pieces.get(500).userData.normal = mat(-1);
    [499, 498].forEach((id, i) => {
      const bolt = pieces.get(id);
      const lift = ease((u - .08 - i * .4) / .36) - ease((u - 3.06 - i * .43) / .38);
      const axis = screwAxis(bolt);
      bolt.position.addScaledVector(axis, 1.3 * lift);
      turn(bolt, axis, 1.3 * lift);
      if (u < 1 || u >= 3) bolt.userData.normal = mat(-1);
    });
  }

  function pose(t) {
    if (
      plan &&
      Math.min(
        plan.stages.length - 1,
        Math.floor(progress * plan.stages.length),
      ) !== Math.min(plan.stages.length - 1, Math.floor(t * plan.stages.length))
    )
      manualFrame = false;
    if (mode === "boomGuide")
      document.querySelector("#cut").hidden = guideStep(t) < 0;
    if (
      mode === "boomGuide" &&
      (guideReview(progress) !== guideReview(t) ||
        guideStep(progress) < 0 !== guideStep(t) < 0)
    ) {
      // Restore the matching overhead view at both ends of the assembly.
      sliced = !guideReview(t);
      document
        .querySelector("#cut")
        .setAttribute("aria-pressed", String(sliced));
      document.querySelector("#detail").setAttribute("aria-pressed", "true");
      manualFrame = false;
      [az, el] = sliced ? base : guideAngle;
    }
    if (mode === "tail" && (progress >= .4) !== (t >= .4)) {
      sliced = t >= .4;
      document.querySelector("#cut").setAttribute("aria-pressed", String(sliced));
    }
    if (mode === "springPreload" && (progress >= 1/3) !== (t >= 1/3)) {
      sliced = t >= 1/3;
      document.querySelector("#cut").setAttribute("aria-pressed", String(sliced));
    }
    if (tensionSetup && progress >= 0.5 !== t >= 0.5) {
      sliced = t >= 0.5;
      document
        .querySelector("#cut")
        .setAttribute("aria-pressed", String(sliced));
    }
    if (mode === "greaseGrip" || section?.pinReview || thrustRaces[mode]) {
      // Keep the timeline reversible and
      // honour a manual section choice until the animation is replayed.
      if (t === 0 && progress === 1) section.manual = false;
      if (!section.manual) {
        const review = mode === "greaseGrip" ? t >= .36 && t < .92 : section.pinReview
          ? t >= 0.7 && t < 0.98
          : t * plan.stages.length > bearingLead;
        if (sliced !== review) {
          sliced = review;
          document
            .querySelector("#cut")
            .setAttribute("aria-pressed", String(sliced));
        }
      }
    }
    progress = t;
    // Cut the sockets only once stationary, so their cached caps match their final orientation.
    if (mode === "tailRod") {
      for (const id of [589, 590]) {
        if (t >= 0.96) section.ids.add(id);
        else section.ids.delete(id);
      }
    }
    dosing.begin();
    if (plan) {
      const phase = Math.min(
        plan.stages.length - 1,
        Math.floor(t * plan.stages.length),
      );
      for (const o of pieces.values()) {
        o.position.copy(o.userData.home);
        o.quaternion.copy(o.userData.q);
        o.userData.normal = o.userData.finish || mat(o.userData.type);
      }
      const points = [],
        guides = [];
      if (mode === "capNut") {
        releaseView = releaseCamera(phase, t * plan.stages.length - phase);
        stageView = releaseView.view;
        // Show one loose lock for preparation, then its four complete copies.
        const preparing = releaseView.phase < 0;
        pieces.get(648).visible = !preparing || highlightIds.has(648);
        if (preparing)
          for (const [id, o] of pieces)
            o.visible = (id >= 604 && id <= 613) || highlightIds.has(id);
      } else if (directionCheck()) {
        rotateDrive(t);
        stageView = rotationShot(t).view;
      } else if (bladeMode()) {
        stageView = bladeShot(t).view;
      } else if (mode === "mainGear") {
        const u = t * 6;
        const elevations = [0.18, 0.18, -0.28, 0.33, 0.5, 0.14, -0.31];
        stageView = [base[0], elevations[phase] +
          (elevations[phase+1] - elevations[phase]) * ease((u-phase)/0.32)];
      } else if (mode === "freewheel") {
        stageView = freewheelCamera(t).slice(2);
      } else if (mode === "idlerCheck") {
        stageView = [base[0] + 1.08 * ease((t - 0.8) / 0.2), base[1]];
      } else if (mode === "tailIdler") {
        const step = t * plan.stages.length;
        const side = ease((step - 3.65) / 0.72);
        stageView = [base[0] - 0.44 * side, base[1] + 0.15 * side];
        for (const [id, o] of pieces)
          o.visible =
            (id >= 574 && id <= 579) ||
            (id === 580 ? phase === 5 : phase >= 4) ||
            highlightIds.has(id);
      } else if (mode === "beltPusher") {
        const step = t * plan.stages.length;
        const reverse = ease((step - 4.72) / 0.35);
        const remaining = 1 - beltCheck(step);
        stageView = [
          (base[0] - 1.19 * reverse) * remaining,
          (base[1] + 0.18 * reverse) * remaining,
        ];
        for (const [id, o] of pieces)
          o.visible =
            id === 565 ||
            (id >= 569 && id <= 573) ||
            phase === 5 ||
            highlightIds.has(id);
      } else if (mode === "servoBalls") {
        const k = ease((t * 3 - 0.79) / 0.21);
        stageView = [Math.PI / 2 + (base[0] - Math.PI / 2) * k, base[1] * k];
      } else if (mode === "edgeTrim") {
        const u = t * 3;
        stageView = [
          base[0] + 1.36 * (ease((u - 1.87) / 0.28) - ease((u - 2.86) / 0.14)),
          base[1],
        ];
      } else if (thrustRaces[mode]) {
        // Show the round faces first, then return to the axial section.
        const angle = mode === "grip" ? 1.12 : -1.06;
        const blend = ease(t * plan.stages.length - 1.65);
        stageView = [angle + (base[0] - angle) * blend, base[1]];
      } else if (mode === "boomGuide") {
        const step = guideStep(t);
        const fitting = fittingView(step);
        stageView = [base[0], base[1] - 1.02 * fitting];
      } else if (mode === "slider") {
        // Face the open side while the spacer and rear bearing enter.
        const step = t * plan.stages.length;
        const side = ease((step - 0.88) / 0.48) - ease((step - 2.88) / 0.48);
        const links = ease((step - 4.8) / 0.65) - ease((step - 7.65) / 0.35);
        stageView = [base[0] + 0.97 * side - 0.45 * links, base[1]];
      } else if (mode === "braceFix") {
        const u = t * 5 - phase, sweep = ease((u - .42) / .23);
        const enter = ease(u / .23), exit = phase === 4 ? ease((u - .9) / .1) : 0;
        const prev = phase ? [-.94, -.16, plan.views[phase-1][2], 245, -98] : [...base, -8, 515, -54];
        const next = [.78 - 1.72*sweep, -.24 + .08*sweep, plan.views[phase][2], 245, -98];
        stageView = prev.map((v,i) => v + (next[i]-v)*enter);
        stageView = stageView.map((v,i) => v + ([-.94,-.16,-8,515,-54][i]-v)*exit);
      } else if (plan.views) {
        const next = plan.views[phase] ?? plan.views.at(-1),
          prev = plan.guidedFrame && !phase ? [...base, -8, 515] : plan.views[Math.max(0, phase - 1)] ?? next;
        const k = ease(
          (t * plan.stages.length - phase) *
            (mode === "tailFit" && phase === 3 ? 1.4 :
              plan.guidedFrame && Math.abs(next[0]-prev[0]) > 1.4 ? 3.3 : 5),
        );
        stageView = prev.map((v, i) => v + (next[i] - v) * k);
        if (plan.guidedFrame && phase === plan.stages.length - 1) {
          const wide = ease((t * plan.stages.length - phase - .9) * 10);
          stageView = stageView.map((v,i) => v + ([...base,-8,515][i] - v) * wide);
        }
      }
      if (plan.hornBolt && mode !== "tailBracket") {
        const step = t * plan.stages.length - plan.stages.length + 4;
        const face = plan.views?.at(-1) ?? base;
        const tilt =
          ease(step / 0.32) - ease((step - 1) / 0.35) + ease((step - 3) / 0.32);
        if (step >= 0)
          stageView = [
            face[0],
            face[1] + ((mode === "rollTwo" ? -0.72 : 0.72) - face[1]) * tilt,
          ];
      }
      const hornStart = plan.hornBolt
        ? plan.stages.length - (mode === "tailBracket" ? 2 : 4)
        : Infinity;
      for (const track of tracks) {
        const { object: o, axis, slot, count, gap, kind, index, total } = track;
        let u = t * count - slot;
        // Subassemblies remain rigid. Independent pieces enter in sequence.
        const series = (mode === "lower43" && (slot < 2 || slot === 3)) ||
          (mode === "lower44" && (slot === 1 || slot === 2));
        const removing = mode === "lower44" && slot === 0;
        if (mode === "lower44" && o.userData.id === 255) o.visible = phase > 0;
        if (removing) {
          const out = (u - .05) * 5.6 - index;
          u = 1 - out / .72;
          o.visible = out < .72 || highlightIds.has(o.userData.id);
        }
        if (series || (mode === "motor" && slot === 1)) {
          const order = series ? index : [114,117,118].indexOf(o.userData.id);
          u = u * (series ? total : 3) - order;
          o.visible = u >= 0 || highlightIds.has(o.userData.id);
        }
        if (mode === "stack") {
          // The sleeve stays on its flange. Only introduce the next part once its seat is clear.
          o.visible = slot <= phase || highlightIds.has(o.userData.id);
          u = (u - .12) / .78;
        }
        const bracketPair = mode === "tailBracket" && slot === 1;
        const spacerFit = bracketPair ? ease(u / .2) : 1;
        if (bracketPair) u = (u - .2) / .8;
        if (mode === "capNut") {
          // Parts 607 and 609 also travel with the front left release later.
          // Only one set of tracks may position them at a time.
          const prepTrack = slot < endCapStages.length;
          const preparing = releaseView.phase < 0;
          if (prepTrack !== preparing) continue;
          if (!prepTrack) {
            const nut = kind === "N",
              inner = o.userData.type === 212;
            o.visible =
              slot < phase ||
              (slot === phase &&
                releaseView.u >= (nut ? 0.53 : inner ? 0.416 : 0.15)) ||
              highlightIds.has(o.userData.id);
            const clock = releaseTime(u, slot);
            u = nut
              ? (clock - 0.54) / 0.31
              : inner
                ? (clock - 0.435) / 0.09
                : (clock - 0.24) / 0.09;
          }
        }
        // Keep A facing the viewer until seated, then show the opposite sleeve.
        if (bladeMode()) {
          const last = slot === count - 1;
          // Keep the loose blades and shims off-screen until needed.
          if (last) o.visible = phase === slot;
          else if (slot > 0) o.visible = phase > 0;
          u = last ? (u - .28) / .43 : slot === 0 ? (u - .60) / .34 : (u - .32) / .61;
          // Only the bolt turns, once the end reaches the captive nut.
          if (last) {
            const engagement = mode === "mainBlades" ? 6 : 6.5;
            const remaining = gap * (1 - ease(u));
            const pitch = threads[o.userData.thread][3];
            o.rotateOnWorldAxis(axis, 2 * Math.PI * Math.min(remaining, engagement) / pitch);
          }
        }
        if (mode === "idlerCheck") u /= 0.8;
        if (mode === "beltPusher" && slot === 5) u /= 0.61;
        if (mode === "tailIdler" && slot === 4) u = (u - 0.14) / 0.8;
        if (mode === "mainGear" && slot > 0) u = (u - 0.32) / 0.68;
        if (mode === "mainshaft") {
          u = slot === 1 ? (u-.09)/.54 : (u-.24)/.76;
        }
        if (mode === "edgeTrim" && slot === 0) u = (u - 0.48) / 0.52;
        if (mode === "edgeTrim" && slot > 0) {
          // Present the groove to the viewer, then align it with the frame again.
          const turnOut = ease((u - 0.03) / 0.13) - ease((u - 0.6) / 0.1);
          o.rotateZ((slot === 1 ? 1 : -1) * 2.13 * turnOut);
          u = (u - 0.7) / 0.15;
        }
        if (mode === "snapLocks")
          u = o.userData.id === 648 ? t / 0.52 : (t - 0.56) / 0.26;
        if (mode === "trayFit") u = t / 0.88;
        // Keep loose horns and fasteners out of the view until their turn.
        if (plan.hornBolt) {
          const visibleFrom =
            slot >= hornStart && o.userData.id !== plan.hornBolt
              ? hornStart
              : slot;
          o.visible = phase >= visibleFrom || highlightIds.has(o.userData.id);
          if (slot >= hornStart) u = (u - 0.34) / 0.66;
        }
        if (mode === "idler" && slot === 3) {
          // Seat A and H before swinging the mount clear of G.
          u = o.userData.id === 28 ? (u - 0.54) / 0.3 : u / 0.38;
        }
        if (mode === "batteryTray" && slot === 0) u = (u - 0.5) / 0.5;
        if (mode === "slider" && (slot === 1 || slot === 3))
          u = (u - 0.36) / 0.64;
        if (plan.views && !plan.guidedFrame && slot > 0 && slot < hornStart) u = (u - 0.2) / 0.8;
        if (mode === "tailRod" && (slot === 0 || slot === 4)) u /= 0.8;
        if (mode === "boomGuide") {
          if (slot === 1) u = (u - 0.32) / 0.68;
          if (slot === 6) u = (u - 0.25) / 0.75;
          if (slot === 3)
            u = o.userData.id === 501 ? (u - 0.45) / 0.55 : u / 0.45;
        }
        if (thrustRaces[mode] && slot === 0)
          u = (u - bearingLead) / (1 - bearingLead);
        const washer = pieces.get(plan.washers?.[o.userData.id]);
        let washerTravel = 0;
        if (mode === "braceFix") {
          const screw = kind === "b";
          o.visible = u >= (screw ? .57 : 0) || highlightIds.has(o.userData.id);
          u = screw ? (u - .65) / .24 : (u - .23) / .19;
        } else if (mode === "motorFit" && kind === "s") {
          u = u * total - index;
          o.visible = slot <= phase && (!index || u >= 0) || highlightIds.has(o.userData.id);
        } else if (plan.guidedFrame) {
          // Leave time to pan, then present one fastener at a time. Derive
          // everything from the timeline so dragging backwards is reversible.
          const prior = slot ? plan.views[slot-1] : base;
          const lead = Math.abs(plan.views[slot][0] - prior[0]) > 1.4 ? .31 : slot === 0 ? .23 : .16;
          u = (u - lead) / (1 - lead - (slot === count-1 ? .11 : .035));
          if (kind === "s") u = u * total - index;
          o.visible = (slot <= phase && (kind !== "s" || !index || u >= 0)) || highlightIds.has(o.userData.id);
          if (washer) {
            washer.visible = o.visible || highlightIds.has(washer.userData.id);
            washerTravel = (Math.abs(o.geometry.boundingBox.min.z) + 7) * (1 - ease(u / .3));
            // Start the detail lens before the applicator arrives.
            track.fittingWasher = u >= 0 && u <= .33;
            track.washerTravel = washerTravel;
            u = (u - .33) / .67;
          }
        } else if (kind === "N") {
          u = mode === "tailBracket" ? (u - 0.52) / 0.48 : u * total - index;
        } else if (
          mode === "tailBracket" &&
          o.userData.id === 169 &&
          kind === "s"
        ) {
          u = u / 0.5;
        } else if (track.dose && kind === "s" && mode !== "pulley") {
          // Stagger the insertion, leaving only one nozzle in the frame at a time.
          const { batch, index } = track.dose;
          u = u * (1 + 0.62 * (batch.length - 1)) - 0.62 * index;
        } else if (kind === "s")
          u =
            mode === "pulley"
              ? u * total - index
              : u * 1.45 - (0.45 * index) / Math.max(1, total - 1);
        if (mode === "mainGear" && kind === "s")
          u = ((t * count - slot - 0.32) / 0.68) * total - index;
        if (kind === "r") u = u * total - index;
        if (plan.driver && slot === 1) {
          // Keep C seated while B travels over the same exposed thread.
          u = o.userData.id === plan.driver.shim ? u / .44 : (u - .54) / .42;
        }
        // Keep the coating on the screw during the following insertion stage.
        if (plan.driver && track.dose) u /= 2;
        const currentDose = track.dose && u >= 0 && u < 1;
        if (track.dose) u = dosing.timing(track, u, kind === "r");
        else if (track.frontMount) u = dosing.insertion(u);
        const f =
          kind === "r" && !track.dose
            ? ease((Math.abs(u - 0.5) - 0.1) / 0.4)
            : ease(u);
        let distance = gap * (1 - f);
        // Leave the slotted motor support free until gear mesh is set on page 56.
        if (washer && track.dose && plan.guidedFrame) distance += .55 * f;
        if (plan.driver && slot === 3) {
          // Separate the approach from the two illustrative turns in the hub.
          const engaged = ease((u - .46) / .48);
          const depth = 19.1;
          distance = (gap - depth) * (1 - ease(u / .46)) + depth * (1 - engaged);
          if (o.userData.id === plan.driver.screw) o.rotateOnWorldAxis(axis, -4 * Math.PI * engaged);
        }
        if (track.frontMount) {
          // Approach as one piece, then show two illustrative turns at the brace.
          const seated = ease((u - 0.36) / 0.64);
          distance = (gap - 6) * (1 - ease(u / 0.36)) + 6 * (1 - seated);
          const pivot = pieces.get(plan.frontMount[1]).userData.home;
          track.mountAngle = -4 * Math.PI * seated;
          o.position.sub(pivot).applyAxisAngle(axis, track.mountAngle).add(pivot);
          o.rotateOnWorldAxis(axis, track.mountAngle);
        }
        // Slide 189/190 onto 191/192 first. Each spacer then follows its
        // screw's actual staggered travel without inheriting its rotation.
        if (bracketPair) {
          if (kind === "x") distance = 0;
          else {
            const spacer = pieces.get(o.userData.id - 2);
            spacer.position.addScaledVector(axis, distance - 14 * (1 - spacerFit));
            if (phase === slot && (currentDose || spacerFit < 1)) spacer.userData.normal = mat(-1);
          }
        }
        if (mode === "tail" && kind === "N")
          distance = tailNutTravel(t*count,slot,gap);
        if (mode === "freewheel") {
          // Open the supports with their bearings seated. Return the stack in reverse order.
          const step = t * count;
          const back = ease((step - 6.18 - (5 - slot) * 0.115) / 0.245);
          const lead = [0.22, 0, 0.24, 0.23, 0.31, 0, 0][slot];
          const opening = ease((u - lead) / (1 - lead)) * (1 - back);
          distance = gap * opening;
          if (slot === 0 || slot === 4) {
            const lift = slot === 0
              ? 5 * ease(opening / 0.45) + (gap - 5) * ease((opening - 0.45) / 0.55)
              : distance;
            distance = lift;
            const bearing = pieces.get(o.userData.id + 1);
            bearing.position.addScaledVector(axis, lift);
            const turn = Math.PI * 4 * Math.min(1, lift / 5);
            o.rotateOnWorldAxis(axis, turn);
            bearing.rotateOnWorldAxis(axis, turn);
          }
        }
        // Slide the outer seal onto the loose release before inserting both.
        if (mode === "capNut" && o.userData.type === 211)
          distance -=
            13 *
            (1 - ease((releaseTime(t * count - slot, slot) - 0.17) / 0.065));
        if (mode === "slider" && slot === 4) {
          // Approach as a unit, then turn the seated sleeve on the LH thread.
          const engagement = 8 * sliderSpacing;
          distance =
            u < 0.5
              ? gap - (gap - engagement) * ease(2 * u)
              : engagement * (1 - ease(2 * u - 1));
          if (o.userData.id === 551 && distance < engagement)
            pieces
              .get(547)
              .rotateOnWorldAxis(
                axis,
                (2 * Math.PI * distance) / sliderSpacing,
              );
        }
        // The bearings and ring ride on A during dosing and insertion.
        if (mode === "beltPusher" && slot === 3)
          for (const id of [569, 570, 571])
            pieces.get(id).position.addScaledVector(axis, distance);
        if (washer) {
          washer.position.addScaledVector(axis, distance - washerTravel);
          if (slot === phase && o.visible && distance > 0) washer.userData.normal = mat(-1);
        }
        o.position.addScaledVector(axis, distance);
        // The loose links, pins and clips travel with the plate until it seats.
        if (mode === "slider" && slot > 4) {
          const plate = pieces.get(551);
          o.position.x += plate.position.x - plate.userData.home.x;
        }
        if (mode === "tailRod" && slot === 0)
          turn(o, axis, Math.min(18, distance));
        if (
          mode === "idler" &&
          o.userData.id === 28 &&
          slot === phase &&
          u >= 0
        )
          turn(o, axis, distance);
        if (kind === "s" || kind === "r" || kind === "n" || kind === "b")
          turn(o, axis, kind === "b" ? Math.min(distance, 6) : distance);
        if (mode === "swash" && slot === 4) {
          // The tool holds the lower sleeve while the upper ring turns.
          o.rotateOnWorldAxis(axis, (2 * Math.PI * distance) / sleeveSpacing);
        }
        if (mode === "tailRod" && slot === 4) {
          const origin = pieces.get(o.userData.id === 589 ? 593 : 595).userData
            .home;
          const angle = Math.PI * 6 * Math.min(1, distance / 12);
          o.position.sub(origin).applyAxisAngle(axis, angle).add(origin);
          o.rotateOnWorldAxis(axis, angle);
        }
        if (kind === "L" || kind === "R") {
          // Rotate about the rod centreline, not the offset CAD origin of the socket.
          const origin = o.userData.rod.userData.home;
          const engagement = mode === "pitchRods" ? 9.5 : 10.9;
          const angle =
            (kind === "L" ? -1 : 1) *
            Math.PI *
            6 *
            Math.min(distance / engagement, 1);
          o.position.sub(origin).applyAxisAngle(axis, angle).add(origin);
          o.rotateOnWorldAxis(axis, angle);
        }
        if (kind === "N") {
          // Rotate only over the last few millimetres, once the nut meets the thread.
          const angle =
            mode === "tail" ? 2*Math.PI*Math.min(distance,4)/tailNutPitch :
            mode === "capNut"
              ? (2 * Math.PI * Math.min(distance, 5.15)) / lockSpacing
              : Math.PI * 5 * ease(distance / 4);
          o.rotateOnWorldAxis(axis, angle);
          if (mode === "tail") placeTailWrench(slot-2,t*count,o,angle);
        }
        if (kind === "tighten") o.rotateOnWorldAxis(axis, 0.25 * (1 - f));
        if (mode === "guard" && slot === 1)
          o.rotateZ((-Math.min(4.6, distance) * 2 * Math.PI) / 0.45);
        if (
          !(removing && (u > 1.4 || u < 0) && t > .0125) &&
          !(mode === "braceFix" && kind === "b" && u >= 1) &&
          !((series || mode === "motor") && distance <= 0) &&
          !(plan.guidedFrame && (t === 1 || (kind === "s" && distance <= 0))) &&
          !(mode === "stack" && t === 1) &&
          !(mode === "slider" && (t === 1 || o.userData.id === 547)) &&
          !(mode === "mainGear" && (t === 1 || (kind === "s" && (u < 0 || u >= 1)))) &&
          !(bladeMode() && (t * count > count - .28 || (slot === 2 && mode === "mainBlades" && o.userData.id % 5 < 2))) &&
          !(mode === "freewheel" && t === 1) &&
          !(bracketPair && kind === "x") &&
          (slot === phase || (mode === "edgeTrim" && t >= 0.92)) &&
          (o.userData.type < 211 || mode === "edgeTrim") &&
          !(mode === "capNut" && kind === "x" && u >= 1) &&
          !(mode === "idler" && slot === 3 && (u < 0 || u > 1)) &&
          (kind === "N"
            ? u >= 0 && u <= 1
            : track.dose
              ? currentDose
              : (kind !== "r" && mode !== "pulley") ||
                kind === "y" ||
                (u >= 0 && u <= 1))
        )
          o.userData.normal = mat(-1);
        if (
          !(mode === "idler" && o.userData.id === 28 && u < 0) &&
          !(washer && distance < 1) &&
          !(mode === "gripArms" && phase < 2 && slot !== phase) &&
          mode !== "snapLocks" &&
          !(mode === "edgeTrim" && slot > 0 && u < 0) &&
          !(mode === "mainGear" && (slot !== phase || (kind === "s" && u < 0))) &&
          !(mode === "mainshaft" && slot === 1) &&
          !(mode === "beltPusher" && slot !== phase) &&
          (slot === phase || (kind === "s" && mode !== "capNut")) &&
          distance > 0 &&
          (total <= 6 ||
            kind === "s" ||
            o.userData.id ===
              (mode === "mainshaft" ? 449 : null) ||
            (!index && mode !== "mainshaft"))
        )
          guides.push([o, axis.clone().multiplyScalar(distance)]);
      }
      if (mode === "capNut") {
        if (releaseView.inside > 0)
          for (const [id, o] of pieces)
            if (id !== 648 && (o.userData.home.x - 20) * releaseView.side < 0)
              o.visible = false;
      }
      if (mode === "snapLocks") {
        const shell = pieces.get(648);
        shell.userData.normal = materials.canopy;
        stageView = [
          base[0] + 0.24 * mountReveal(t),
          base[1] + 1.12 * mountReveal(t),
        ];
        shell.morphTargetInfluences[0] = 1 - ease((t - 0.56) / 0.26);
        for (let i = 604; i <= 656; i++) {
          if (i === 648) continue;
          const mount = pieces.get(i);
          mount.position.z += shell.position.z - shell.userData.home.z;
          if (mount.userData.type !== 201 || t < 0.52 || t >= 0.85)
            mount.userData.normal = mat(mount.userData.type);
        }
      }
      if (mode === "idler" && phase === 3) {
        const u = t * 4 - 3;
        swingMount(ease((u - 0.38) / 0.16) - ease((u - 0.84) / 0.16));
      }
      if (mode === "trayFit") {
        // Retract the pin before the bracket arrives, release only when aligned.
        const lift = 5 * (ease((t - 0.59) / 0.12) - ease((t - 0.88) / 0.12));
        pieces.get(597).userData.normal = mat(197);
        for (const id of [175, 176, 177, 178])
          pieces.get(id).position.x += lift;
      }
      if (mode === "gearMesh") {
        const step = t * plan.stages.length;
        // Isolate the two toothed halves on each shaft while the frame masks the mesh.
        const cutaway = (step >= 0.29 && step < 1.10) || step >= 5.11;
        harness.model.visible = !cutaway;
        const travel = -6 * (1 - ease((step - 0.42) / 0.43));
        const check = ease((step - 5.22) / 0.78);
        // Rock the gears together, returning exactly to the original tooth phase.
        const angle = Math.sin(check * Math.PI * 2) * 0.15;
        for (const [id, o] of pieces) {
          const pinion = id === 123 || id === 124;
          const gear = id === 325 || id === 335;
          o.visible = !cutaway || gear || (id >= 114 && id <= 116) ||
            (id >= 123 && id <= 127) || highlightIds.has(id);
          if ((id >= 114 && id <= 130) || (id >= 138 && id <= 141) ||
              (id >= 146 && id <= 147) || (id >= 150 && id <= 151) ||
              (id >= 207 && id <= 208) || (id >= 215 && id <= 218) ||
              (id >= 221 && id <= 222)) o.position.z += travel;
          if (phase === 0 && !cutaway && [146, 147, 150, 151, 217, 218, 221, 222].includes(id))
            o.userData.normal = mat(-1);
          if (pinion || gear)
            o.rotateOnWorldAxis(new V(0, 1, 0), pinion ? -angle * 125 / 13 : angle);
        }
      }
      if (mode === "escMount") {
        const aligned = ease((t - 0.32) / 0.17);
        const side = ease((t - 0.46) / 0.42);
        stageView = [base[0] - 0.66 * side, base[1] + 0.14 * side];
        const seated = ease((t - 0.54) / 0.32);
        harness.placeESC((75 - 24 * aligned) * (1 - seated));
        if (t < 0.77) pieces.get(53).userData.normal = mat(-1);
      }
      if (mode === "tail") {
        stageView = tailNutShot(t).view;
        if (phase === 4) for (const id of [544,545]) pieces.get(id).userData.normal = mat(-1);
      }
      if (mode === "armLock") positionArmLock(t);
      if (mode === "springPreload") positionPreload(t);
      if (mode === "rodCheck") positionRodCheck(t);
      if (mode === "boomFeed") positionFeed(t);
      if (mode === "mainshaft") positionDrive(t);
      if (mode === "boomTension") {
        positionBoom(t);
        updateBelt(0,1,0,1,1,1,pieces.get(500).position.z-pieces.get(500).userData.home.z);
      }
      if (mode === "greaseGrip") {
        stageView = greaseDemo.motion(t);
        pieces.get(386).userData.normal = materials.greaseRace ??= new T.MeshStandardMaterial({
          color: 0x657991, roughness: .36, metalness: .5,
        });
      }
      if (plan.gripTool) {
        const step = t * plan.stages.length;
        if (plan.remove) {
          for (const [i, id] of [405, 406].entries()) {
            const pin = pieces.get(id);
            const axis = screwAxis(pin);
            const u = step - i;
            const travel = 3.7 * ease((u - .43) / .34) + 15 * ease((u - .77) / .14);
            pin.visible = u < .91;
            pin.position.addScaledVector(axis, travel);
            turn(pin, axis, travel);
            if (u >= 0) pin.userData.normal = mat(-1);
          }
        }
        stageView = capTool.motion(step - (plan.remove ? 2 : 0), plan.remove, pieces, ease);
      }
      if (plan.driver) {
        const shim = pieces.get(plan.driver.shim);
        const washer = pieces.get(plan.driver.washer);
        washer.visible = t * plan.stages.length >= 1.5 || highlightIds.has(plan.driver.washer);
        if (washer.visible && t < 1)
          washer.userData.normal = materials.driverWasher ??= new T.MeshStandardMaterial({
            color: 0x8355dc, metalness: .2, roughness: .4,
          });
        shim.visible = phase >= 1 || highlightIds.has(plan.driver.shim);
        if (phase >= 1 && t < 1)
          shim.userData.normal = materials.driverShim ??= new T.MeshStandardMaterial({
            color: 0x008ee8, metalness: .2, roughness: .4,
          });
      }
      if (mode === "lower44" && !phase) {
        const u = t * plan.stages.length;
        stageView = [base[0] - .34 * Math.sin(Math.PI*u), base[1] - .38*Math.sin(Math.PI*u)];
      } else if (mode === "lower44") stageView = null;
      if (mode === "tailFit") positionTailFit(t, phase);
      if (mode === "boomGuide") positionJig(t);
      // Resolve destinations after all parent group offsets have been applied.
      for (const [o, offset] of guides) if (o.visible) line(points, o, offset);
      for (const o of pieces.values())
        o.material = selection === o ? mat(-2) : o.userData.normal;
      lines(points);
      return;
    }
    const points = [];
    // The opposite frame uses a different CAD order. Follow the active screw axis.
    const activeScrew = tracks[Math.min(tracks.length - 1, Math.floor(t * tracks.length))]?.object.userData.id;
    const pair = lowerFrameSpacers[activeScrew];
    if (pair) {
      const side = activeScrew < 265 ? 245 : 265;
      for (let screw = side; screw < side + 5; screw++) {
        for (const id of lowerFrameSpacers[screw]) {
          const spacer = pieces.get(id);
          spacer.userData.normal = mat(screw === activeScrew && t < 1 ? -1 : spacer.userData.type);
          spacer.material = selection === spacer ? mat(-2) : spacer.userData.normal;
        }
      }
    }
    if (mode === "pitchFit") positionPitchDriver(t);
    if (mode === "swashFit") positionSwashDrivers(t);
    for (const track of tracks) {
      const { object, axis, gap, rotation, slot, count } = track;
      // Look straight through both bores, then pivot off-axis before insertion.
      if (mode === "z22") {
        const k = ease((t - 0.22) / 0.21);
        stageView = [-0.12 * k, 0.68 * k];
      }
      const travel =
        mode === "pitchFit"
          ? (t - 0.16) / 0.46
          : mode === "z22"
            ? (t - 0.46) / 0.54
            : section?.pinReview
              ? t / 0.68
              : t;
      let f = Math.min(1, Math.max(0, travel * count - slot));
      if (object.userData.id === 121 && !closeUp) f = Math.max(0, (f - .32) / .68);
      if (track.serial) {
        object.visible = slot <= Math.floor(t * count) || highlightIds.has(object.userData.id);
        object.userData.normal = mat(f < 1 ? -1 : object.userData.type);
        object.material = selection === object ? mat(-2) : object.userData.normal;
        if (object.visible && f < 1) line(points, object, axis.clone().multiplyScalar(gap * (1 - ease(f))));
      }
      if (object.userData.id === 409 || locateFirst(object.userData.id)) f = Math.max(0, (f - locateLead) / (1 - locateLead));
      // Factory-secured screws stay seated throughout the camera sweep.
      if (mode === "inspect") {
        object.userData.normal = mat(slot === Math.min(count - 1, Math.floor(t * count)) ? -1 : object.userData.type);
        object.material = selection === object ? mat(-2) : object.userData.normal;
        continue;
      }
      if (tensionSetup && object.userData.id === 28) {
        swingMount(ease(f / 0.12) - ease((f - 0.88) / 0.12));
        f = Math.max(0, Math.min(1, (f - 0.12) / 0.76));
      }
      const nut = pieces.get(capturedNut[object.userData.id]);
      if (nut) {
        // Seat the captive nut in its recess before bringing in the cross bolt.
        const cross = object.userData.id === 364;
        const seat = cross ? (f - .16) / .2 : (f - .31) / .13;
        const offset = axis.clone().multiplyScalar(-19 * (1 - ease(seat)));
        nut.position.copy(nut.userData.home).add(offset);
        nut.material =
          selection === nut ? mat(-2) : mat(seat < 1 ? -1 : nut.userData.type);
        line(points, nut, offset);
        const start = cross ? .64 : .76;
        f = Math.max(0, (f - start) / (1 - start));
      }
      f = dosing.timing(track, f, mode === "r" || track.relock);
      if (driverSpacerId) {
        // Screw D turns in place. The arm, ball link and screw C move as one.
        // The CAD tip extends 10.7 mm beyond sleeve B. Only turn while engaged.
        const travel = 18 * (1 - f);
        object.position.copy(object.userData.home);
        object.quaternion.copy(object.userData.q);
        turn(object, axis, Math.min(driverEngagement, travel));
        for (const id of [driverSpacerId + 1, driverSpacerId + 2, driverSpacerId + 3]) {
          const part = pieces.get(id);
          part.position.copy(part.userData.home).addScaledVector(axis, -travel);
        }
        const swing = ease(t / .29) - ease((t - .71) / .29);
        stageView = [base[0] - 1.26 * swing, .38 - .18 * swing, 11 * (1 - swing)];
        continue;
      }
      const adjusting = tensionSetup && object.userData.id === 11;
      // Slow the final turns. The recessed spring travels only while in
      // contact with the screw. The starting recess is illustrative.
      let remaining = 1 - ease(f);
      if (mode === "swashFit") {
        // Pause 18 mm below the balls while the links swing out.
        const approach = ease(t / .42), seat = ease((t - .54) / .20);
        remaining = ((gap - 18) * (1 - approach) + 18 * (1 - seat)) / gap;
        object.userData.normal = mat(t < .36 || (t >= .54 && t < .74) ? -1 : object.userData.type);
        object.material = selection === object ? mat(-2) : object.userData.normal;
      }
      if (adjusting && t >= 0.84) {
        // Spend the second half of insertion on the short final travel.
        remaining =
          f < 0.4
            ? 1 - (1 - 3 / gap) * ease(f / 0.4)
            : (3 / gap) * (1 - ease((f - 0.4) / 0.5));
      }
      if (adjusting) {
        const spring = pieces.get(10);
        spring.position.copy(spring.userData.home);
        spring.position.x += Math.min(3, gap * remaining);
      }
      object.position
        .copy(object.userData.home)
        .addScaledVector(axis, gap * remaining);
      object.quaternion.copy(object.userData.q);
      if (mode === "z22" && t >= 0.38)
        line(points, object, axis.clone().multiplyScalar(gap * remaining));
      // Visual cue for turning only. The CAD file does not define a tightening process.
      if (rotation) {
        const current = Math.min(count - 1, Math.floor(t * count));
        object.visible = true;
        line(points, object, axis.clone().multiplyScalar(gap * remaining));
        object.userData.normal = mat(
          slot === current && !(object.userData.id === 364 && t * count < 0.4)
            ? -1 : object.userData.type,
        );
        object.material =
          selection === object ? mat(-2) : object.userData.normal;
        turn(object, axis, gap * remaining);
      }
    }
    if (mode === "swashFit") {
      // Turn the outer ring and its hardware about the shaft, leaving the
      // inner ring and its four ball studs aligned with the head.
      const angle = -.49 * (1 - ease((t - .92) / .08));
      const axis = new V(0, 1, 0), pivot = pieces.get(449).userData.home;
      for (const id of [450,451,452,453,454,455,456,457,458,459,463,464,465]) {
        const ringPart = pieces.get(id);
        ringPart.position.sub(pivot).applyAxisAngle(axis, angle).add(pivot);
        ringPart.quaternion.copy(ringPart.userData.q);
        ringPart.rotateOnWorldAxis(axis, angle);
      }
    }
    lines(points);
  }
  const locateLead = 0.30;
  const locateFirst = id => [433, 448, 489, 144, 496, 497].includes(id);
  let openingView;
  function restoreOpeningView() {
    // Re-enter from the authored start, including automatic detail shots and
    // cut transitions. For moving assemblies the pivot follows the parts.
    manualFrame = false;
    slotNow = -1;
    progress = 0;
    stageView = null;
    drag = null;
    if (selection) selection.material = selection.userData.normal;
    selection = null;
    document.querySelector("#selection").textContent = "";
    ({ az, el, zoom, sliced, closeUp } = openingView);
    target.copy(pivot).add(openingView.offset);
    if (section) section.manual = false;
    document.querySelector("#cut").setAttribute("aria-pressed", String(sliced));
    document.querySelector("#detail").setAttribute("aria-pressed", openingView.detail);
  }
  function seek(t, navigate = false) {
    if (navigate) restoreOpeningView();
    pose(t);
    // Follow the shaft from the rotor side, then face both sockets before engagement.
    if (mode === "pitchFit") {
      stageView = [base[0] + 0.61 * ease((t - 0.31) / 0.34), base[1]];
    }
    if (tracks[0]?.object.userData.id === 119) {
      // Orbit to the opposite plate before applying threadlocker to screw 3.
      const swing = ease((t - .5) / .08);
      stageView = closeUp ? null : [base[0] + 1.58 * swing, base[1] - .18 * Math.sin(Math.PI*swing)];
    }
    // Move below the housing while both carrier screws are still seated.
    if (mode === "inspect") {
      const swing = ease((t - 0.5) / 0.08);
      stageView = [base[0] + 0.43 * swing, base[1] - 0.91 * swing];
    }

    if (closeUp && tracks.length) {
      const idx = Math.min(tracks.length - 1, Math.floor(t * tracks.length));
      if (idx !== slotNow) {
        slotNow = idx;
        const { object: o, axis: d, gap } = tracks[idx];
        target
          .copy(
            o.geometry.boundingBox
              .getCenter(new V())
              .applyQuaternion(o.userData.q)
              .add(o.userData.home),
          )
          .addScaledVector(d, mode === "inspect" ? 0 : gap * 0.42);
        az = Math.abs(d.y) > 0.92 ? 0.74 : Math.atan2(d.x, d.z) + 0.91;
        el = Math.abs(d.y) > 0.92 ? Math.sign(d.y) * 0.57 : 0.36;
        if ([144, 145, 219, 220].includes(o.userData.id)) el = -0.22;
        if (mode === "r" && [11, 28].includes(o.userData.id)) {
          az = o.userData.id === 11 ? 0 : 0.82;
          el = o.userData.id === 11 ? 0 : -0.46;
          if (o.userData.id === 11) target.set(20, -80, 86.65);
          if (o.userData.id === 28) target.set(34, -99.5, 76.5);
        }
        if (o.userData.id === 468) {
          // Look across the gap between the inner ball stud and the guide post.
          az = 1.36;
          el = 0.58;
        }
        if (capturedNut[o.userData.id]) {
          target.copy(o.userData.home).addScaledVector(d, -2);
          az = Math.atan2(d.x, d.z) + 1.28;
          el = 0.19;
        }
        if (o.userData.type === 116) {
          az = idx === 0 ? 1.04 : Math.PI - 1.04;
          el = 0.26;
        }
        if (o.userData.type === 119) {
          az = idx === 0 ? -2.35 : 0.79;
          el = 0.62;
        }
        zoom = Math.min(
          32,
          Math.max(
            1,
            Math.max(height, (width * host.clientHeight) / host.clientWidth) /
              (o.userData.type === 119 || o.userData.id === 468
                ? 31
                : o.userData.id === 11
                  ? Math.max(34, (49 * host.clientHeight) / host.clientWidth)
                  : tensionSetup
                    ? Math.max(
                        110,
                        (108 * host.clientHeight) / host.clientWidth,
                      )
                    : gap * 2.55),
          ),
        );
        if (driverSpacerId) {
          const aspect = host.clientWidth / host.clientHeight;
          target.copy(new T.Box3().setFromObject(pieces.get(driverSpacerId)).getCenter(new V())).addScaledVector(d,-7);
          target.y -= 4;
          az = base[0];
          el = base[1];
          zoom = Math.max(height, width / aspect) / Math.max(34, 55 / aspect);
        }
        // Keep the pivot and linkage in frame across all six tail lever fasteners.
        if (
          mode === "r" &&
          [516, 517, 518, 519, 522, 523].includes(o.userData.id)
        ) {
          const aspect = host.clientWidth / host.clientHeight;
          target.lerp(new V(36, -82, 946), 0.6);
          az = [518, 519].includes(o.userData.id) ? 1.92 : 1.12;
          el = Math.sign(d.y) * 0.64;
          zoom = Math.max(height, width / aspect) / Math.max(73, 94 / aspect);
        }
        if (mode === "r" && o.userData.id >= 463 && o.userData.id <= 469) {
          const aspect = host.clientWidth / host.clientHeight;
          target.lerp(new V(20, 32, 0), 0.36);
          zoom =
            Math.max(height, width / aspect) /
            Math.max(68, (o.userData.id === 465 ? 156 : 110) / aspect);
        }
        if (o.userData.id === 364) manualFrame = false;
        if (locateFirst(o.userData.id)) {
          tracks[idx].detailFrame = { center: target.clone(), zoom };
          manualFrame = false;
        }
      }
      if (tracks[idx].object.userData.id === 364 && !manualFrame) {
        const local = t * tracks.length;
        const approach = ease(local / 0.16);
        const swing = ease((local - 0.37) / 0.25);
        const finish = ease((local - 0.64) / 0.36);
        const aspect = host.clientWidth / host.clientHeight;
        const span = 280 - 222 * approach + 42 * swing - 42 * finish;
        target.set(20 + 17 * approach - 37 * swing + 18 * finish, -60 - 34.5 * approach, 0);
        az = 1.12 - 0.18 * approach - 1.94 * swing;
        el = 0.31 - 0.51 * approach;
        zoom = Math.max(height, width / aspect) / Math.max(span * 0.65, span / aspect);
      }
      const frame = tracks[idx].detailFrame;
      if (tracks[0].object.userData.id === 470 && !manualFrame) {
        // Establish both grips before approaching the empty nut pocket.
        // Keep the hub centred during the orbit and stay wide for bolt insertion.
        const approach = ease((t - .09) / .16);
        const orbit = ease((t - .49) / .24);
        const retreat = ease((t - .44) / .15);
        const settle = ease((t - .63) / .12);
        const aspect = host.clientWidth / host.clientHeight;
        az = -1.22 + .65 * approach - (Math.PI - 1.32) * orbit;
        el = .21 - .29 * approach + .28 * retreat - .12 * settle;
        target.set(20, 78 - 5 * approach + 5 * retreat - 5 * settle,
          12 * (approach - retreat) - 17 * settle);
        const span = 244 - 146 * approach + 146 * retreat - 100 * settle;
        zoom = Math.max(height, width / aspect) / Math.max(span * .69, span / aspect);
      } else if (tracks[0].object.userData.id === 433 && !manualFrame) {
        // Keep both screws seated during the half orbit to the opposite driver.
        const approach = ease((2*t - .03) / (locateLead - .03));
        const orbit = ease((2*t - 1) / locateLead);
        const side = 1 - 2*orbit;
        const bridge = Math.sin(Math.PI*orbit);
        const aspect = host.clientWidth / host.clientHeight;
        az = 2.38 - Math.PI*orbit;
        el = .24 - .36*approach - .14*bridge;
        target.set(20 + 23*side*approach, 81 - 18*approach, -9.25*side*approach);
        const span = 260 - 147*approach + 65*bridge;
        zoom = Math.max(height, width / aspect) / Math.max(span*.72, span/aspect);
      } else if (tracks[0].object.userData.id === 496 && !manualFrame) {
        // Orbit around the guide during the lead-in, before the second screw moves.
        const approach = ease((2 * t - 0.05) / (locateLead - 0.05));
        const sweep = ease((2 * t - 1) / locateLead);
        const bridge = 4 * sweep * (1 - sweep);
        const aspect = host.clientWidth / host.clientHeight;
        az = 1.07 * (1 - 2 * sweep);
        el = 0.53 + 0.22 * bridge;
        target.set(20 + 17 * (1 - 2 * sweep) * approach, -46 + 64 * approach, -15 + 60 * approach);
        const span = 430 - 358 * approach + 46 * bridge;
        zoom = Math.max(height, width / aspect) / Math.max(span * 0.82, span / aspect);
      } else if (frame && !manualFrame) {
        const local = t * tracks.length - idx;
        const k = ease((local - 0.05) / (locateLead - 0.05));
        const extent = Math.max(height, width * host.clientHeight / host.clientWidth);
        target.set(20, -46, -15).lerp(frame.center, k);
        zoom = extent / (355 * (1 - k) + extent / frame.zoom * k);
      }
    }
    draw();
  }
  let tensionSetup = false,
    bowedTube, fittedSpring;
  let harness, wiringView, capTool, greaseDemo;
  // CAD locations on the frame edges, in assembly coordinates.
  const edgeChecks = [
    ["Nickservo · Ausschnitt", [-.9,-44.5,70], -1.14, -.18, 72, [0,29]],
    ["Heckservo · äussere Platte", [51,-123.8,147.4], 1.35, .06, 77, [232,161]],
    ["Heckservo · innere Platte am Distanzhalter", [40,-124.8,150.5], -1.22, -.34, 68, [159,158,161]],
  ];
  let edgeCheck;
  function setupEdges(index) {
    const toggle = document.getElementById("edgeToggle");
    if (!toggle) return;
    const panel = document.getElementById("edgePanel");
    const marker = document.getElementById("edgeMarker");
    const prev = document.getElementById("edgePrev"), next = document.getElementById("edgeNext");
    const checks = index === 0 ? edgeChecks : index === 2 ? edgeChecks.slice(0,1)
      : index === 5 ? edgeChecks.slice(1) : [];
    edgeCheck = null;
    panel.hidden = marker.hidden = true;
    toggle.hidden = !checks.length;
    toggle.setAttribute("aria-expanded","false");
    toggle.textContent = "⚠ " + tr("Carbonkanten");
    if (!checks.length) return;
    prev.hidden = next.hidden = checks.length === 1;
    prev.setAttribute("aria-label",tr("Zurück"));
    next.setAttribute("aria-label",tr("Weiter"));
    document.getElementById("edgeHint").textContent = tr("Scharfe Carbonkante. Kabel vor Scheuern schützen.");
    let pos = 0;
    function show(i) {
      pos = (i + checks.length) % checks.length;
      edgeCheck = checks[pos];
      const [label, point, a, e, span] = edgeCheck;
      document.getElementById("edgeName").textContent =
        (checks.length > 1 ? (pos+1) + "/" + checks.length + " · " : "") + tr(label);
      panel.hidden = marker.hidden = false;
      toggle.setAttribute("aria-expanded","true");
      toggle.textContent = "× " + tr("Carbonkanten");
      base = [a,e];
      pivot.set(...point);
      width = span;
      height = span * .72;
      reset();
    }
    prev.onclick = () => show(pos-1);
    next.onclick = () => show(pos+1);
    toggle.onclick = () => {
      if (!edgeCheck) return show(0);
      edgeCheck = null;
      panel.hidden = marker.hidden = true;
      toggle.setAttribute("aria-expanded","false");
      toggle.textContent = "⚠ " + tr("Carbonkanten");
      base = wiringView.view;
      pivot.set(wiringView.x,wiringView.y,wiringView.z);
      width = wiringView.width;
      height = width * .65;
      reset();
    };
  }
  const driverSlack = 0.25; // Small visual clearance before final tightening.
  const driverEngagement = 10.7;
  let swashWarning = false;
  let driverSpacerId = null;
  function open(row) {
    const wiringIndex =
      +row[0] === 54 && row[2]
        ? rows.filter((r) => +r[0] === 54).indexOf(row) - 1
        : -1;
    const parts = expand(row[2]);
    const installed = row[4] === "escMount" || (+row[0] >= 54 && parts.includes(53));
    const wired = installed && +row[0] > 54 && parts.includes(127);
    if (installed || wiringIndex >= 0) harness ??= Wiring.create(T, scene);
    wiringView = harness?.(wiringIndex, false, wired, installed);
    setupEdges(wiringIndex);

    const [page, , ids, active, path] = row;
    // Reuse the five M3 × 8 screws from the second lower frame. Without the
    // flanged inserts their heads bear directly on the 1.8 mm upper plate.
    const temporary = (+page >= 41 && +page <= 43) || path === "lower44";
    const tightenDrivers = active === "433 448" && parts.includes(470);
    const prep = row[1] === "Endkappe vorbereiten";
    const tail = active === "562" || active === "563";
    tensionSetup = active === "28 11";
    section = null;
    function slice(ids, x, y, z, c) {
      section = {
        ids: new Set(expand(ids)),
        plane: new T.Plane(new V(x, y, z), c + 0.001),
      };
    }
    if (tensionSetup || path === "springPreload") slice("9", 0, 0, -1, 86.65);
    if (path === "hub" || active === "369-376" || active === "449")
      slice("366", -1, 0, 0, 20);
    if (active === "399 400") slice("368 379 382-389 392-398", -1, 0, 0, 20);
    if (path === "boomGuide") slice("500", 1, 0, 0, -25);
    if (path === "greaseGrip") slice("379 385 387 388 368 400 403 404", -1, 0, 0, 20);
    if (path === "grip") slice("379-388", -1, 0, 0, 20);
    if (path === "tail") slice("530 536", -1, 0, 0, 70.75);
    if (path === "tailGrip") slice("530 531 533 534 535", 1, 0, 0, -70.75);
    if (path === "tailRod") slice("591 592 594", -1, 0, 0, 14.7);
    if (path === "freewheel") slice("318-326 335", -1, 0, 0, 20);
    if (path === "swash") slice("450-452 460", -1, 0, 0, 20);
    if (tail || path === "tailFit")
      slice("508-510 524 558-561 565", 0, -1, 0, -73.75);
    if (active === "563") section.pinReview = true;
    if ((+page === 52 && path !== "springPreload") || (+page === 53 && active === "496 497") || +page === 56)
      slice("0 1 47-85 94-118 131 132 159 160 174-244 255", -1, 0, 0, 20);
    sliced =
      +page < 52 &&
      !!section &&
      !tensionSetup &&
      !thrustRaces[path] &&
      active !== "562" &&
      active !== "563" &&
      path !== "greaseGrip" &&
      path !== "tail" &&
      path !== "tailFit" &&
      path !== "hub" &&
      path !== "freewheel" &&
      path !== "swash" &&
      active !== "449";
    const button = document.querySelector("#cut");
    button.hidden = !section;
    button.textContent = tr(+page >= 52 ? "Rahmenschnitt" : "Schnitt");
    button.setAttribute("aria-label", button.textContent);
    button.dataset.compact = tr("Schnitt");
    button.setAttribute("aria-pressed", String(sliced));
    for (const o of pieces.values()) {
      scene.remove(o);
      if (o.userData.bladePart) o.traverse(child => child.geometry.dispose());
    }
    closeUp = false;
    document.querySelector("#detail").setAttribute("aria-pressed", "false");
    pieces.clear();
    selection = null;
    tracks = [];
    driverSpacerId = active === "430" ? 423 : active === "447" ? 440 : null;
    mode = active === "450-469" ? "swashFit" : active === "524-545" ? "pitchFit" : path;
    stageView = null;
    plan = sequence(row);
    if (feedBelt) feedBelt.visible = false;
    if ((mode === "tail" || mode === "armLock") && !tailWrenches) {
      tailWrenches = makeTailWrenches(T);
      scene.add(...tailWrenches);
    }
    if (tailWrenches) for (const key of tailWrenches) key.visible = false;
    if (hexKey) hexKey.visible = false;
    if (mode === "greaseGrip" && !greaseDemo) scene.add(greaseDemo = makeGreaseDemo(T, ease));
    if (greaseDemo) greaseDemo.visible = mode === "greaseGrip";
    if (capTool) capTool.visible = false;
    if (prep || plan?.gripTool) {
      if (!capTool) scene.add(capTool = makeCapTool(T));
      capTool.visible = true;
      capTool.place(1,110.1,9);
    }
    detailTarget =
      mode === "swashFit" ? [20, -28, 0, 337] : mode === "pitchFit"
        ? [63, -73.75, 958.5, 48]
        : plan?.focus ||
          (+page === 51
            ? [20, -75, 100, 400]
            : +page === 52 && path !== "s"
              ? [20, 35, 0, 535]
              : null);
    host.querySelector(".finProfile")?.remove();
    host.querySelector(".threadSide")?.remove();
    host.querySelector(".rodSize")?.remove();
    repeatBadge?.remove();
    repeatBadge = null;
    if (plan?.repeatCount) {
      repeatBadge = document.createElement("strong");
      repeatBadge.className = "repeatCount";
      repeatBadge.textContent = plan.repeatCount + "×";
      repeatBadge.setAttribute("aria-label", tr(row[1]) + " · " + repeatBadge.textContent);
      host.append(repeatBadge);
    }
    host.querySelector(".gearWarning")?.remove();
    swashWarning = +page === 15 && active === "453";
    if (mode === "gearCheck" || mode === "guard" || mode === "braceFix" || swashWarning) {
      const warning = document.createElement("div");
      warning.className = mode === "braceFix" ? "gearWarning braceNote" : "gearWarning";
      const headline = document.createElement("strong");
      headline.textContent = tr(mode === "braceFix" ? "Die fünf Schrauben sind provisorisch." : mode === "guard" ? "Crash Guard nicht zerlegen!" : swashWarning ? "Schraube B nur mit zwei Fingern leicht anziehen!" : "Achtung! Hauptzahnrad nicht zerlegen!");
      warning.append(headline, mode === "braceFix" ? " " : "", tr(mode === "braceFix" ? "Sie halten die Querverbinder in Position. Entferne die Schrauben auf Seite 44." : mode === "guard" ? "Beide Schrauben sind ab Werk festgezogen und mit Loctite gesichert." : swashWarning ? "Zu festes Anziehen beschädigt das Lager. Mit Loctite 243 sichern." : "Die acht äusseren Schrauben niemals lösen!"));
      host.append(warning);
    }
    manualFrame = false;
    if (
      directionCheck() ||
      mode === "armLock" ||
      mode === "rodCheck" ||
      mode === "gearCheck" ||
      mode === "springPreload" ||
      mode === "boomTension" ||
      mode === "armLock" ||
      mode === "z22" ||
      tensionSetup ||
      wiringView?.overview ||
      plan?.links ||
      driverSpacerId ||
      thrustRaces[mode] ||
      mode === "tailRod" ||
      mode === "servoBalls" ||
      mode === "beltPusher" ||
      mode === "boomGuide"
    ) {
      const label = document.createElement("span");
      const overlay = document.createElement("canvas");
      overlay.className = "rodSize";
      if (mode === "boomTension") overlay.classList.add("boomPull");
      overlay.setAttribute("role", "img");
      host.append(overlay);
      label.className = "threadSide";
      if (plan?.links) host.append(label);
    }
    drag = null;
    document.getElementById("labels").innerHTML =
      mode === "hub"
        ? plan.stages
            .map(
              ([name], i) =>
                '<button onclick="phasePlay(' +
                i +
                ')" title="' +
                tr(name) +
                '"><b>' +
                (i + 1) +
                "</b><span>" +
                tr(name) +
                "</span></button>",
            )
            .join("")
        : "";
    if (!guide) {
      const geometry = new T.BufferGeometry();
      geometry.setAttribute(
        "position",
        new T.BufferAttribute(new Float32Array(partTypes.length * 6), 3),
      );
      guide = new T.LineSegments(
        geometry,
        new T.LineBasicMaterial({
          color: 0xec6826,
          transparent: true,
          opacity: 0.68,
        }),
      );
      guide.frustumCulled = false;
      scene.add(guide);
    }
    guide.visible = false;
    const selected = expand(active),
      screw = ["s", "r", "inspect"].includes(path);
    document.querySelector("#detail").hidden = !screw && !detailTarget;
    study = !path || path === "gearCheck";
    const tokens = path.split(" "),
      batches = active.split(" ");
    for (const id of expand(temporary ? ids + " 265-269" : ids)) {
      const type = kitType(id),
        matrix = placements[id].slice(1),
        geom = geometries[type];
      if (!geom) continue;
      const hot = selected.includes(id),
        material = id === driverSpacerId
          ? (materials.driverBrass ??= new T.MeshStandardMaterial({
              color: 0xe4ae45, metalness: .42, roughness: .34,
            }))
          : mat(hot && !prep ? -1 : type);
      const o = new T.Mesh(geom, material);
      if (id === 10 && (tensionSetup || path === "armLock" || path === "springPreload" || path === "idler")) {
        // The CAD spring is supplied free (16 mm). Installed, its local Y
        // extends from the arm face X=.5 to the screw tip X=11.5.
        fittedSpring ??= geom.clone().scale(1, 11 / 16, 1);
        o.geometry = fittedSpring;
      }
      o.applyMatrix4(new T.Matrix4().set(...matrix, 0, 0, 0, 1));

      if (temporary && id >= 265 && id <= 269) o.position.x += 4.7;
      if (prep && id >= 401) o.position.z += id <= 402 ? 42 : -42;
      o.userData = {
        id,
        thread:
          threads[type] &&
          ([101, 102, 142, 201, 202, 206, 209].includes(type) ||
            type === 51 ||
            type === 54 ||
            type === 165 ||
            (type === 11 && (id === 544 || id === 545)) ||
            type === 105 ||
            type === 173 ||
            type === 176 ||
            (path === "swash" && (type === 137 || type === 139)) ||
            (path === "tailRod" && type === 195) ||
            (path === "latch" && type === 71) ||
            (path === "springPreload" && id === 11) ||
            (path === "capOut" && type === 119) ||
            (hot && screw) ||
            path === "guard" ||
            type === 143 ||
            type === 144)
            ? type
            : null,
        normal: material,
        type,
        home: o.position.clone(),
        q: o.quaternion.clone(),
      };
      if (+page === 14 && (id === 433 || id === 448) &&
          !tightenDrivers) {
        const axis = screwAxis(o);
        o.position.addScaledVector(axis, driverSlack);
        turn(o, axis, driverSlack);
        o.userData.home.copy(o.position);
        o.userData.q.copy(o.quaternion);
      }
      scene.add(o);
      pieces.set(id, o);
      if (
        hot &&
        !study &&
        !screw &&
        selected.length > 3 &&
        !batches.some((g) => parseInt(g) === id)
      )
        o.material = o.userData.normal = mat(type);
      if (!hot || study) continue;
      let axis = new V(),
        gap;
      if (screw) {
        axis = screwAxis(o);
        gap = Math.max(
          geom.boundingBox
            .getSize(new V())
            .getComponent(Math.abs(shaftAxis[type]) - 1) * 1.5,
          +page >= 32 && +page <= 45 ? 56 : 12,
        );
        // A stays threaded until the shaft and cross bolt are fitted.
        if (tightenDrivers) gap = driverSlack;
        // The rear stud has 7.7 mm clearance to the coaxial guide pin.
        if (id === 468) gap = 6.8;
      } else {
        const step =
          tokens.length === 1
            ? tokens[0]
            : tokens[batches.findIndex((g) => expand(g).includes(id))];
        const distance = +step.slice(1);
        axis[step[0]] = Math.sign(distance);
        gap = Math.abs(distance);
      }
      const serial = active === "99 100";
      tracks.push({
        object: o,
        axis,
        gap,
        rotation: screw && path !== "inspect",
        relock: +page === 52 && [489, 490].includes(id),
        serial,
        slot: screw || serial ? selected.indexOf(id) : 0,
        count: screw || serial ? selected.length : 1,
      });
    }
    // Keep the seated loop for the remaining page 52 operations.
    if (+page===52 && mode!=="mainshaft" && pieces.has(564) && pieces.has(347)) {
      pieces.get(564).visible=false;
      updateBelt(0,1,0,1,1,1);
    }
    if (bladeMode() || mode === "rotationCheck") {
      addBlades(mode === "mainBlades");
      // On the tail step the main rotor has already been assembled.
      if (mode !== "mainBlades") addBlades(true, 670);
    }
    // Detail cameras follow the assembly sequence, not CAD insertion order.
    if (screw) tracks.sort((a, b) => a.slot - b.slot);
    if (plan)
      plan.stages.forEach(([, , groups], slot) => {
        for (const [ids, d] of Object.entries(groups)) {
          const group = expand(ids);
          group.forEach((id, index) => {
            const object = pieces.get(id);
            if (!object) throw Error("CAD-Zuordnung " + id);
            const kind = Array.isArray(d)
              ? "vector"
              : d === "tighten"
                ? d
                : d[0];
            let offset = new V();
            if (kind === "s" || kind === "r" || kind === "b") {
              offset = screwAxis(object).multiplyScalar(+d.slice(1));
              object.userData.thread = threads[object.userData.type]
                ? object.userData.type
                : null;
            } else if (kind === "N") {
              const stud = pieces.get(studForNut[id]);
              offset = stud
                ? screwAxis(stud).negate()
                : new V(0, 0, 1).applyQuaternion(object.userData.q);
              offset.multiplyScalar(+d.slice(1));
            } else if (kind === "L" || kind === "R") {
              // Local +Z points towards the groove on servo rods, away on pitch rods.
              const rod = pieces.get(+d.slice(1));
              const side =
                (kind === "L" ? 1 : -1) * (rod.userData.type === 144 ? 1 : -1);
              offset.set(0, 0, side * 19).applyQuaternion(rod.userData.q);
              object.userData.rod = rod;
            } else if (kind === "vector") offset.fromArray(d);
            else if (kind === "tighten") offset.y = -1;
            else offset[kind === "n" ? "y" : kind] = +d.slice(1);
            if (path === "tailRod") {
              // Use the inclination of the installed carbon tube, not the world Z axis.
              const tube = pieces.get(592);
              offset.copy(
                new V(1, 0, 0)
                  .applyQuaternion(tube.userData.q)
                  .multiplyScalar(-offset.z),
              );
            }
            tracks.push({
              object,
              washerId: plan.washers?.[id],
              frontMount: plan.frontMount?.includes(id),
              studHolder: plan.frontMount?.[1] === id ? plan.frontMount[0] : null,
              axis: offset.clone().normalize(),
              gap: kind === "tighten" ? 0 : offset.length(),
              kind,
              slot,
              count: plan.stages.length,
              index,
              total: group.length,
            });
          });
        }
      });
    dosing.setup(row, tracks, pieces, plan);
    if (plan?.guidedFrame) {
      plan.durations = plan.stages.map((_, slot) => {
        const group = tracks.filter(track => track.slot === slot);
        const first = group[0];
        if (first.frontMount) return 6000;
        if (Math.abs(plan.views[slot][0] - (slot ? plan.views[slot-1] : plan.view)[0]) > 1.4)
          return first.kind === "s" ? 2400 + group.length*3400 : 5650;
        if (first.kind !== "s") return 4100;
        return 1300 + group.length * (first.washerId ? 4750 : 3300);
      });
    }
    for (const track of tracks) {
      if (!track.dose) continue;
      const temp = {
        quaternion: track.object.userData.q.clone(),
        userData: track.object.userData,
      };
      if (!track.studHolder) turn(temp, track.axis, driverSpacerId ? driverEngagement : track.gap);
      track.extended = temp.quaternion;
    }
    const pg = +page;
    base = [1.04, 0.36];
    if ([1, 3, 7, 26, 32, 33, 34, 39, 40, 41, 42, 43, 44, 51, 59].includes(pg))
      base = [pg === 32 || pg === 44 ? -1.32 : 1.32, 0.21];
    if ([11, 12, 13].includes(pg)) base = [1.05, 0.41];
    if ([17, 18, 19, 20, 21, 22, 23].includes(pg)) base = [0.48, 0.45];
    const assembledSlider = pg === 20 && !path;
    if (assembledSlider) base = [-0.72, 0.36];
    if ([28, 29, 30, 35, 36, 37, 38, 45, 48, 49, 50, 55, 56].includes(pg))
      base = [0.69, 0.68];
    if ((pg === 14 && parts.includes(449)) || pg === 16 || pg === 52) base = [0.85, 0.23];
    if (screw || (pg === 22 && path)) {
      const d = tracks[0].axis;
      base = [
        Math.abs(d.y) > 0.9 ? 0.83 : Math.atan2(d.x, d.z) + 0.88,
        Math.abs(d.y) > 0.9 ? Math.sign(d.y) * 0.65 : 0.38,
      ];
    }
    if (driverSpacerId) base = [Math.atan2(tracks[0].axis.x, tracks[0].axis.z) - .64, .38];
    if (pg === 1 || pg === 59 || pg === 3) base = [-1.41, 0.18];
    if (pg === 26 && screw) base = [-1.06, 0.25];
    if (pg === 53) base = active === "494 495" ? [Math.PI - 0.25, 0.43] : [0.61, 0.48];
    if (mode === "swashFit") base = [1.27, .23];
    if (mode === "pitchFit") base = [0.54, -0.24];
    if (prep) base = [1.38, 0.15];
    if (tail) base = active === "562" ? [0, 0] : [-1.02, 0.67];
    if (pg === 32 && !screw) base = [0.93, 0.32];
    if (pg === 41) base = [0.92, 0.36];
    if (pg === 51) base = [1.32, 0.32];
    if (pg === 52 && active === "8-28") base = [1.23, 0.4];
    if (path === "tailRod") {
      const tube = pieces.get(592);
      const axis = new V(1, 0, 0).applyQuaternion(tube.userData.q);
      const normal = new V(-1, 0, 0).addScaledVector(axis, axis.x).normalize();
      section.plane.setFromNormalAndCoplanarPoint(normal, tube.userData.home);
    }
    if (path === "fin") finProfile();
    if (plan) base = plan.view;
    if (wiringView) base = wiringView.view;
    az = base[0];
    el = base[1];
    zoom = 1;
    target.set(0, 0, 0);
    const bounds = new T.Box3(),
      tmp = new T.Box3(),
      x = new T.Matrix4();
    pose(0.5);
    orient();
    for (const t of [0, 0.5, 1]) {
      pose(t);
      orient();
      for (const o of pieces.values()) {
        o.updateMatrixWorld();
        bounds.union(
          tmp
            .copy(o.geometry.boundingBox)
            .applyMatrix4(
              x.multiplyMatrices(camera.matrixWorldInverse, o.matrixWorld),
            ),
        );
      }
    }
    pose(0.5);
    orient();
    if (plan) {
      plan.basis = camera.matrixWorldInverse.clone();
      plan.back = camera.matrixWorld.clone();
    }
    bounds.getCenter(pivot).applyMatrix4(camera.matrixWorld);
    target.copy(pivot);
    span = bounds.getSize(new V());
    width = span.x * 1.1;
    height = span.y * 1.14;
    if (mode === "stack") {
      target.set(20,-93,0);
      pivot.copy(target);
      width = 155;
      height = 132;
    }
    if (driverSpacerId) {
      width = Math.max(width, 70);
      height = Math.max(height, 60);
    }
    if (study) {
      width = Math.max(width, span.z * 0.78);
      height *= 1.02;
    }
    if (assembledSlider) {
      width *= 1.2;
      height *= 1.2;
    }
    if (wiringView) {
      const { x, y, z, width: w } = wiringView;
      target.set(x, y, z);
      pivot.copy(target);
      width = w;
      height = w * 0.65;
    }
    if (plan?.focus || mode === "pitchFit" || mode === "swashFit") {
      frameFocus(true);
      document.querySelector("#detail").setAttribute("aria-pressed", "true");
    }
    if (prep || tail) {
      if (active === "562") target.set(15, -73.75, 963.5);
      else if (prep) target.set(20, 99, 124);
      else target.set(20, -73.75, 958.5);
      zoom =
        Math.max(height, (width * host.clientHeight) / host.clientWidth) /
        (active === "562" ? 46 : prep ? Math.max(73,146*host.clientHeight/host.clientWidth) : 72);
    }
    if (
      [
        "28 11",
        "463 464 466 468 467 469 465",
        "516 517 518 519 522 523",
        "532 538",
        "399 400",
        "405 406",
        "470",
        "364 489 490",
        "144 145 219 220",
        "433 448",
        "496 497",
      ].includes(active)
    ) {
      closeUp = true;
      slotNow = -1;
      document.querySelector("#detail").setAttribute("aria-pressed", "true");
    }
    pose(study ? 0.5 : 0);
    openingView = {
      az, el, zoom, sliced, closeUp,
      offset: target.clone().sub(pivot),
      detail: document.querySelector("#detail").getAttribute("aria-pressed"),
    };
    resize();
    return Math.max(1, screw ? selected.length : 1);
  }
  // Use this same camera, poses and model to compose the illustrated sheet.
  // Restore the reader's camera and clipping controls before the next screen paint.
  function drawings(current, jobs, compact = false) {
    // Alpha in a WebGL canvas becomes black on direct JPEG export.
    const paper = document.createElement("canvas");
    function jpeg(source) {
      paper.width = source.width;
      paper.height = source.height;
      const ctx = paper.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, paper.width, paper.height);
      ctx.drawImage(source, 0, 0);
      return paper.toDataURL("image/jpeg", 0.94);
    }
    const detail = document.getElementById("detail");
    const saved = {
      az,
      el,
      zoom,
      target: target.clone(),
      progress,
      closeUp,
      manualFrame,
      slotNow,
      sliced,
      manualSection: section?.manual,
      selection: selection?.userData.id,
      highlightIds,
      detail: detail.getAttribute("aria-pressed"),
      css: host.style.cssText,
    };
    try {
      dosing.setPaper(true);
      host.style.width = compact ? "399px" : "570px";
      host.style.height = compact ? "280px" : "400px";
      highlightIds = new Set();
      let previous;
      for (const job of jobs) {
        if (!job.row[2]) continue;
        if (previous !== job.row) open(job.row);
        previous = job.row;
        seek(job.position);
        if ((mode === "s" || mode === "r") && !closeUp) {
          // Pair the spatial overview with the same close-up used by Detail.
          const inset = document.createElement("canvas");
          inset.width = canvas.width;
          inset.height = canvas.height;
          const ctx = inset.getContext("2d");
          ctx.drawImage(
            canvas,
            0,
            0,
            canvas.width * 0.84,
            canvas.height * 0.84,
          );
          closeUp = true;
          slotNow = -1;
          seek(job.position);
          const w = canvas.width,
            h = canvas.height;

          ctx.fillStyle = "white";
          ctx.fillRect(0, h * 0.84, w, h * 0.16);
          ctx.fillRect(w * 0.84, 0, w * 0.16, h);
          const r = h * 0.215;
          ctx.save();
          ctx.beginPath();
          ctx.arc(w - r - 8, h - r - 8, r, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(
            canvas,
            w / 2 - h * 0.4,
            h * 0.1,
            h * 0.8,
            h * 0.8,
            w - 2 * r - 8,
            h - 2 * r - 8,
            2 * r,
            2 * r,
          );
          ctx.restore();
          ctx.strokeStyle = "#77899b";
          ctx.lineWidth = 3;
          ctx.stroke();
          job.src = jpeg(inset);
          closeUp = false;
          slotNow = -1;
          az = base[0];
          el = base[1];
          zoom = 1;
          target.copy(pivot);
        } else if (host.querySelector(".rodSize")) {
          const copy = document.createElement("canvas");
          copy.width = canvas.width;
          copy.height = canvas.height;
          const ctx = copy.getContext("2d");
          ctx.drawImage(canvas, 0, 0);
          ctx.drawImage(
            host.querySelector(".rodSize"),
            0,
            0,
            copy.width,
            copy.height,
          );
          job.src = jpeg(copy);
        } else job.src = jpeg(canvas);
      }
    } finally {
      dosing.setPaper(false);
      host.style.cssText = saved.css;
      open(current);
      seek(saved.progress);
      sliced = saved.sliced;
      if (mode === "greaseGrip" || section?.pinReview || thrustRaces[mode])
        section.manual = saved.manualSection;
      document
        .getElementById("cut")
        .setAttribute("aria-pressed", String(sliced));
      detail.setAttribute("aria-pressed", saved.detail);
      manualFrame = saved.manualFrame;
      closeUp = saved.closeUp;
      slotNow = saved.slotNow;
      az = saved.az;
      el = saved.el;
      zoom = saved.zoom;
      target.copy(saved.target);
      highlightIds = saved.highlightIds;
      select(pieces.get(saved.selection));
    }
  }
  // Keep the CAD transforms immutable. Only translations are interpolated here.
  let inspection = null;
  function inspect(spec, hooks) {
    inspection = null;
    if (!spec) return;
    highlightIds.clear();
    open([0, "", spec.ids, "", ""]);
    const offsets = new Map();
    for (const [id, o] of pieces) {
      const d = new V();
      if (shaftAxis[o.userData.type] && !(id >= 336 && id <= 343))
        d.addScaledVector(screwAxis(o), spec.travel);
      offsets.set(id, d);
    }
    for (const [range, ...delta] of spec.moves)
      for (const id of expand(range)) offsets.get(id)?.add(new V(...delta));
    inspection = { offsets, hooks };
    base = spec.view;
    [az, el] = base;
    spread(1, true);
  }
  function spread(f, fit = false) {
    if (!inspection) return;
    const bounds = new T.Box3();
    orient();
    for (const [id, o] of pieces) {
      o.position
        .copy(o.userData.home)
        .addScaledVector(inspection.offsets.get(id), f);
      o.updateMatrixWorld();
      if (fit)
        bounds.union(
          o.geometry.boundingBox
            .clone()
            .applyMatrix4(
              new T.Matrix4().multiplyMatrices(
                camera.matrixWorldInverse,
                o.matrixWorld,
              ),
            ),
        );
    }
    if (fit) {
      bounds.getCenter(pivot).applyMatrix4(camera.matrixWorld);
      target.copy(pivot);
      const size = bounds.getSize(new V());
      width = size.x * 1.19;
      height = size.y * 1.22;
      zoom = 1;
    }
    if (inspection.ids) mark(inspection.ids, false, false);
    else draw();
  }
  function project(id) {
    const o = pieces.get(id);
    if (!o?.visible) return;
    const v = o.geometry.boundingBox
      .getCenter(new V())
      .applyMatrix4(o.matrixWorld)
      .project(camera);
    return [
      ((1 + v.x) * host.clientWidth) / 2,
      ((1 - v.y) * host.clientHeight) / 2,
    ];
  }
  function mark(ids, solo, focus) {
    if (!inspection) return;
    inspection.ids = ids;
    const bounds = new T.Box3(),
      points = [];
    for (const [id, o] of pieces) {
      const active = ids.includes(id);
      o.visible = !solo || active;
      o.material = o.userData.normal = mat(active ? -1 : o.userData.type);
      if (active && focus) bounds.expandByObject(o);
      if (active && !solo)
        line(points, o, o.position.clone().sub(o.userData.home));
    }
    lines(points);
    if (focus && !bounds.isEmpty()) {
      bounds.getCenter(target);
      zoom = Math.min(
        75,
        (Math.max(height, (width * host.clientHeight) / host.clientWidth) *
          0.72) /
          bounds.getSize(new V()).length(),
      );
    }
    draw();
  }
  const pinMaterials = new Map();
  let tourEdge;
  let tourFrame, fog, bright, gapFog;
  function tour(ids, angle, elevation, wide, instant, cableIndex = 0, zone = null, inspectionView = null) {
    cancelAnimationFrame(tourFrame);
    if (!pieces.has(672)) {
      addBlades(true, 670);
      addBlades(false);
    }
    fog ??= new T.MeshBasicMaterial({
      color: 0x647893,
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
    });
    fog.opacity = 0.13;
    bright ??= Object.assign(mat(-1).clone(), {
      transparent: true,
      side: T.FrontSide,
    });
    const lever = ids === "522 523" && !wide;
    const linkage = ids === "514-523 546-551 590" && !wide;
    const pin = ids === "562 563";
    tourEdge = !wide && typeof inspectionView === "number" ? edgeChecks[inspectionView] : null;
    document.getElementById("tourEdgeMarker").hidden = !tourEdge;
    const cables = ids === "wires" || ids === "esc";
    if (cables) harness ??= Wiring.create(T, scene);
    const powerContext = ids === "esc" || (!cables && (pin || fog));
    const focusArea = harness?.(
      cables ? (ids === "wires" ? cableIndex : 6) : -1, ids === "wires", powerContext,
    );
    const box = new T.Box3(),
      selected = new Set(cables ? [] : expand(ids));
    const boom = ids === "500" && !wide;
    const boomEntry = inspectionView === "entry";
    const shaft = ids === "524 547";
    const drivers = ids === "419-448 466 468";
    const longStuds = ids === "463 464";
    const swash = ids === "450-469";
    const grips = ids === "379 386 389 396";
    const holder = selected.has(569);
    const gap = holder && !wide;
    const animate = !instant && !matchMedia("(prefers-reduced-motion:reduce)").matches;
    const flyIn = (gap || pin) && !wide && animate;
    function pinMaterial(base) {
      if (!pinMaterials.has(base)) {
        pinMaterials.set(base, Object.assign(base.clone(), {transparent: true, side: T.FrontSide}));
      }
      return pinMaterials.get(base);
    }
    if (pin) harness.model.traverseVisible(o => {
      if (o.isMesh) o.material = pinMaterial(o.userData.finish);
    });
    function revealPin(u) {
      for (const m of pinMaterials.values()) {
        m.opacity = 1 - 0.94 * u;
        m.depthWrite = u < 0.55;
      }
    }
    gapFog ??= fog.clone();
    gapFog.opacity = 0;
    selection = null;
    for (const [id, o] of pieces) {
      const on = selected.has(id);
      const accent = drivers ? id === 433 || id === 448 : id === 450;
      const context = (longStuds && id >= 450 && id <= 469) || tourEdge?.[5].includes(id) || (lever && id >= 508 && id <= 521) || (ids === "wires" && id === 127 && cableIndex !== 9)
        || (boom && (id === 73 || id === 74)) || (shaft || holder || zone === 3 || zone === 4) && ((id >= 500 && id < 596) || (id >= 660 && id < 670))
        || (grips || zone === 1) && ((id >= 366 && id <= 491) || id >= 670);
      const sliderLinks = (id >= 552 && id <= 557) || id === 532 || id === 538;
      o.visible = (id !== 648 || wide || pin) && (!cables || id < 660) && !(linkage && sliderLinks);
      o.traverse((part) => {
        if (part.isMesh) {
          if (pin && id === 563) {
            part.material = shade(bright, o.userData.type, null);
            part.renderOrder = 3;
            return;
          }
          if (pin && !on && o.visible) {
            const base = part === o ? o.userData.finish || mat(o.userData.type)
              : o.userData.bladePart ? bladeFinish(id >= 670) : mat(o.userData.type);
            part.material = pinMaterial(base);
            part.renderOrder = 0;
            return;
          }
          // Keep the fasteners and bearings distinct from the orange linkage.
          if (on && linkage && (id >= 516 && id <= 523 || id === 547)) {
            part.material = mat(o.userData.type);
            part.renderOrder = 3;
            return;
          }
          if (on && (drivers || swash)) {
            part.material = mat(accent ? -1 : o.userData.type);
            part.renderOrder = 3;
            return;
          }
          part.material = on
            ? bright
            : context
              ? part === o ? o.userData.finish || mat(o.userData.type)
                : o.userData.bladePart ? bladeFinish(id >= 670) : mat(o.userData.type)
              : gap ? gapFog : fog;
          part.renderOrder = on ? 3 : 0;
        }
      });
      if (on) box.expandByObject(o);
    }
    if (!cables && box.isEmpty()) throw Error(ids);
    if (ids === "wires" && cableIndex > 0) [angle, elevation] = focusArea.view;
    if (tourEdge) [angle, elevation] = tourEdge.slice(2, 4);
    const a = wide ? -1.44 : angle,
      b = wide ? 0.33 : elevation;
    const pos = wide || zone === 0 ? new V(20, 0, 183) : box.getCenter(new V());
    if (boom && boomEntry) {
      new T.Box3().setFromObject(pieces.get(73)).expandByObject(pieces.get(74)).getCenter(pos);
      pos.z += 30;
    }
    if (shaft && !wide) pos.set(55, -74, 958.5);
    if (gap) pos.set(20, -62.78, 955.82);
    if (cables && !wide) pos.set(focusArea.x, focusArea.y, focusArea.z);
    if (tourEdge) pos.set(...tourEdge[1]);
    if (ids === "esc" && !wide) pos.set(20, -48, -148);
    const extent = wide || zone === 0
      ? 2380
      : tourEdge ? tourEdge[4]
      : boom ? (boomEntry ? 185 : 304)
      : inspectionView === "mainShaft" ? box.getSize(new V()).length() * 1.65
      : zone === 4 ? 88
      : shaft ? 332
      : linkage ? 88
      : lever ? 78
      : pin ? 22
      : longStuds ? 104
      : swash ? 124
      : drivers ? 90
      : grips ? 340
      : ids === "esc"
        ? 204
        : cables
          ? focusArea.width
          : gap
            ? 42
            : Math.max(
                51,
                box.getSize(new V()).length() * (selected.has(672) ? 1.06 : 1.25),
              );
    const aspect = host.clientWidth / host.clientHeight;
    const end =
      Math.max(height, width / aspect) /
      Math.max(
        extent / aspect,
        extent * (wide || zone === 0 ? 0.39 : selected.has(672) ? 0.41 : swash ? 0.54 : shaft ? 0.51 : cables ? 0.53 : 0.75),
      );
    const start = performance.now(),
      from = target.clone(),
      x = az,
      y = el,
      z = zoom;
    const delta = Math.atan2(Math.sin(a - x), Math.cos(a - x));
    if (pin) revealPin(wide || flyIn ? 0 : 1);
    const overview = new V(20, 0, 183);
    const tailHub = new V(55, -74, 958.5);
    const fit = (size, ratio) => Math.max(height, width / aspect) /
      Math.max(size / aspect, size * ratio);
    const full = fit(2380, 0.39);
    const overviewAz = a < 0 ? -1.44 : 1.44;
    const approach = animate && !wide && end > full * 1.15;
    function frame(now) {
      if (flyIn) {
        // Follow the boom first, then reveal the inspection point inside the tail.
        const ms = now - start;
        const travel = ease((ms - 550) / 2100);
        const detail = pin ? ease((ms - 2900) / 2300) : ease((ms - 2800) / 2000);
        if (pin) revealPin(ease((ms - 3400) / 1100));
        else gapFog.opacity = fog.opacity * (1 - detail);
        az = -1.44 + 0.36 * travel + (pin ? a + 1.08 : 1.08) * detail;
        el = 0.33 - 0.09 * travel + (pin ? b - 0.24 : -0.24) * detail;
        target.lerpVectors(overview, tailHub, travel).lerp(pos, detail);
        const nearTail = fit(350, 0.57);
        zoom = full * (nearTail / full) ** travel * (end / nearTail) ** detail;
        draw();
        if (ms < (pin ? 5200 : 4800)) tourFrame = requestAnimationFrame(frame);
        return;
      }
      if (approach) {
        // Interpolate the remaining offset in screen space so the point
        // stays in view even on the long journey to the tail.
        const u = ease((now - start - 350) / 1900);
        fog.opacity = 0.13 + 0.28 * (1 - ease(u / 0.75));
        zoom = full * (end / full) ** u;
        target.lerpVectors(overview, pos, 1 - (1 - u) * full / zoom);
        az = overviewAz + (a - overviewAz) * u;
        el = 0.33 + (b - 0.33) * u;
        draw();
        if (u < 1) tourFrame = requestAnimationFrame(frame);
        return;
      }
      const t = animate ? Math.min(1, (now - start) / 750) : 1;
      const u = t * t * (3 - 2 * t);
      az = x + delta * u;
      el = y + (b - y) * u;
      target.lerpVectors(from, pos, u);
      zoom = z * (end / z) ** u;
      draw();
      if (t < 1) tourFrame = requestAnimationFrame(frame);
    }
    frame(start);
  }
  return {
    // Separate poses share the manual's CAD buffers without moving the active assembly.
    controlParts(parent) {
      const parts = new Map();
      placements.forEach((p,id) => {
        const type = kitType(id), mesh = new T.Mesh(geometries[type], mat(type));
        mesh.applyMatrix4(new T.Matrix4().set(...p.slice(1),0,0,0,1));
        parts.set(id,mesh);
        parent.add(mesh);
      });
      addBlades(true,670,parts,parent);
      addBlades(false,660,parts,parent);
      return parts;
    },
    innovationSection: capGeometry,
    innovationThread: (material,id) => shade(material,kitType(id)),
    // Independent poses, shared CAD buffers. Never move the checklist model.
    spindleParts(tail = false) {
      const result = new Map();
      for (const [id, source] of pieces) {
        const included = tail ? (id >= 524 && id <= 545 || id >= 667 && id <= 669)
          : (id >= 366 && id <= 471 || id >= 675 && id <= 679);
        if (!included) continue;
        const mesh = new T.Mesh(source.geometry, source.userData.finish || mat(source.userData.type));
        mesh.position.copy(source.userData.home);
        mesh.quaternion.copy(source.userData.q);
        if (id === 677 || id === 667) mesh.add(new T.Mesh(source.children[0].geometry, bladeFinish(!tail)));
        result.set(id, mesh);
      }
      return { parts: result, axis: tail ? null : screwAxis(pieces.get(406)) };
    },
    innovationParts() {
      const parts = new Map(), parent = new T.Group();
      addBlades(true, 660, parts, parent);
      for (const id of [379,380,381,382,383,384,385,386,387,388,400,403,404,405,408,410,115,116,123,124,125,126,325,335,336,337,338,339,340,341,342,343,56,58,604,607,608,609,614,649,650,1,159,174,175,176,177,178,179,180,182,596,597,598,599]) {
        const type = kitType(id), mesh = new T.Mesh(geometries[type],mat(type));
        mesh.applyMatrix4(new T.Matrix4().set(...placements[id].slice(1),0,0,0,1));
        parts.set(id,mesh);
      }
      parts.get(123).material = shade(new T.MeshStandardMaterial({color:0xf2b75a,metalness:.29,roughness:.34,side:T.DoubleSide}),51);
      return parts;
    },
    // Upper blade-grip link socket. Isolate the demo from the installed CAD part.
    ballLinkJoint() {
      // Keep the installed CAD coordinates, independent of the current tour pose.
      return [411, 412, 472].map(id => {
        const source = pieces.get(id);
        const mesh = new T.Mesh(source.geometry.clone(), mat(source.userData.type).clone());
        mesh.position.copy(source.userData.home);
        mesh.quaternion.copy(source.userData.q);
        return mesh;
      });
    },
    ballLinkGeometry: () => pieces.get(472).geometry.clone().center().rotateX(-Math.PI/2),
    edgeChecks, tour, stopTour:()=>cancelAnimationFrame(tourFrame), inspect,
    spread,
    mark,
    stageDuration: () => mode === "latch" && progress >= .75 ? 8500
      : mode === "braceFix" ? 7600
      : mode === "lower44" && progress < .25 ? 12400
      : mode === "motor" && progress >= .5 ? 6500
      : (mode === "lower43" || mode === "lower44") && progress * plan.stages.length < (mode === "lower44" ? 3 : 2) ? 7700
      : mode === "motorFit" && Math.floor(progress * 4) === 1 ? 8500
      : plan?.guidedFrame
      ? plan.durations[Math.min(plan.stages.length - 1, Math.floor(progress * plan.stages.length))]
      : mode === "greaseGrip" ? 4600 : mode === "armLock" ? 6800 : mode === "rodCheck" ? 6200 : mode === "boomFeed" ? 4800 : mode === "tail" ? 5600 : mode === "springPreload" ? 5200 : mode === "boomTension" ? 4000 : plan?.gripTool ? 3600 : directionCheck() ? 6400 : bladeMode()
      ? (progress * plan.stages.length < 1 ? 7200 : 4400)
      : dosing.stageDuration(progress, plan, mode),
    drawings,
    init,
    classic: setClassic,
    highlight,
    cut,
    open,
    seek,
    adjust,
    reset,
    resize,
    detail,
    snapshot: () => {
      draw();
      const copy = document.createElement("canvas");
      copy.width = canvas.width;
      copy.height = canvas.height;
      const ctx = copy.getContext("2d");
      ctx.drawImage(canvas, 0, 0);
      if (host.querySelector(".rodSize"))
        ctx.drawImage(
          host.querySelector(".rodSize"),
          0,
          0,
          copy.width,
          copy.height,
        );
      const labels = document.getElementById("labels");
      if (!labels.hidden) {
        const rect = canvas.getBoundingClientRect();
        ctx.scale(copy.width / rect.width, copy.height / rect.height);
        for (const button of labels.children) {
          const { x, y, width, height } = button.getBoundingClientRect(),
            cx = x - rect.left + width / 2,
            cy = y - rect.top + height / 2;
          ctx.fillStyle = "#2c3d50";
          ctx.font = "bold 12px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(
            button.firstChild.textContent + " · " + button.title,
            cx,
            cy + 4,
          );
          ctx.fillRect(
            cx,
            cy + (cy < 50 ? 12 : -12),
            1,
            parseFloat(button.style.getPropertyValue("--lineH")) *
              (cy < 50 ? 1 : -1),
          );
        }
      }
      return copy.toDataURL();
    },
    poseError: () =>
      Math.max(
        mode === "escMount" ? harness.escDistance() : 0,
        ...[...pieces].map(([id, o]) => {
          o.updateMatrix();
          const expected = o.userData.bladePart
            ? new T.Matrix4().compose(o.userData.home, o.userData.q, o.scale)
            : new T.Matrix4().set(
            ...placements[id].slice(1),
            0,
            0,
            0,
            1,
          );
          return Math.max(
            ...expected.elements.map((v, i) =>
              Math.abs(o.matrix.elements[i] - v),
            ),
          );
        }),
      ),
    stats: () => [pieces.size, tracks.length],
    focus: () => {
      if (!selection) return;
      manualFrame = true;
      const b = new T.Box3().setFromObject(selection);
      b.getCenter(target);
      zoom = Math.min(
        12,
        (Math.max(width, height) / b.getSize(new V()).length) * 0.56,
      );
      draw();
    },
  };
})();
