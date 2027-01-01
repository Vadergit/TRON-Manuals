const Viewer = (() => {
  const T = THREE,
    V = T.Vector3,
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
  const geometries = [],
    pieces = new Map(),
    target = new V(),
    clip = new T.Plane(),
    pointer = new Map();
  const races = thrustOverlay(T);
  const armCanvas = document.createElement("canvas");
  armCanvas.className = "wireLabels armFaces";
  armCanvas.hidden = true;
  const gapCanvas = document.createElement("canvas");
  gapCanvas.className = "wireLabels rearClearance";
  gapCanvas.hidden = true;
  const guide = document.createElement("div");
  guide.className = "beltGuide";
  guide.hidden = true;
  let clampScrew, horns,
    bench,
    tail,
    doseLens,
    doseId,
    dosePhase,
    doseSchedule = [];
  let renderer,
    ink,
    host,
    classicMode = false,
    section = false,
    detailMode = false,
    angle,
    elevation,
    scale = 1,
    bounds,
    model,
    active = new Set(),
    selected = null,
    motion = new Map(),
    touring = false,
    current = 1;
  let placements,
    displayBlades,
    extras,
    proofing = false;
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
    // Turn each clamp about its own vertical centreline, including its M3.
    // The tray holes are paired at z = ±13. Updating placements here also
    // turns the insertion vectors and preserves the local thread geometry.
    for (const [body, screw] of [
      [49, 58],
      [50, 57],
    ]) {
      const x = placements[body][4];
      for (const id of [body, screw]) {
        const row = placements[id];
        for (const k of [1, 2, 3, 9, 10, 11, 12]) row[k] *= -1;
        row[4] = 2 * x - row[4];
      }
    }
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
      geom.computeVertexNormals();
      geom.computeBoundingBox();
      ThreadForm.prepare(geom, threadFaces[geometries.length]);
      // Only the 2.5 mm shoulder engages the fork. Leave each follower tip smooth.
      if (geometries.length === 63 || geometries.length === 62) {
        const pin = geometries.length === 63,
          pos = geom.attributes.position,
          rows = [];
        for (const id of pin ? [113] : [113, 114]) {
          const origin = new V(),
            axis = new V(0, 0, 1);
          if (!pin) {
            const local = (i) =>
              new T.Matrix4().set(...placements[i].slice(1), 0, 0, 0, 1);
            const m = local(112).invert().multiply(local(id));
            origin.setFromMatrixPosition(m);
            axis.transformDirection(m);
          }
          const spans = [];
          for (let j = 0; j < pos.count; j++) {
            const point = new V().fromBufferAttribute(pos, j).sub(origin),
              z = point.dot(axis);
            if (
              z < 1.999 ||
              z > 4.051 ||
              Math.abs(
                point.addScaledVector(axis, -z).length() - (pin ? 1.25 : 1.05),
              ) > 0.012
            )
              continue;
            spans.push(j, 1);
          }
          rows.push([
            pin ? 2.5 : -2.5,
            2.05,
            origin.toArray(),
            axis.toArray(),
            spans,
          ]);
        }
        ThreadForm.prepare(geom, rows);
      }
      geometries.push(geom);
      // Let the browser paint the loader and handle tab changes on slower phones.
      if (performance.now() - lastYield > 16) {
        await new Promise((resolve) => setTimeout(resolve, 0));
        lastYield = performance.now();
      }
    }
    // The Elite release and catch meshes are supplemental and do not change STEP IDs.
    const latch = geometries.splice(labels.length, 8);
    const driveCAD = geometries.splice(labels.length);
    if (
      geometries.length !== labels.length ||
      latch.length !== 8 ||
      driveCAD.length !== 8
    )
      throw Error("TRON 3.8 inventory");
    renderer = new T.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    host.append(renderer.domElement, guide, races.canvas, gapCanvas, armCanvas);
    ink = createInk(T, renderer);
    studio(T, scene, renderer);
    scene.add(camera);
    doseLens = threadLens(T, scene, renderer, host);
    placements.forEach(([t, ...m], i) => {
      const mesh = new T.Mesh(geometries[t], workshopFinish(t));
      mesh.applyMatrix4(new T.Matrix4().set(...m, 0, 0, 0, 1));
      if (i === 249) mesh.translateZ(3.175609); // Align the catch with the pin along the inclined rails.
      if (i === 42) mesh.rotateZ(Math.PI); // Normal to the inclined ESC tray, three terminals toward the motor.
      if (i === 243) plug(T, mesh);
      mesh.quaternion.normalize();
      mesh.updateMatrix();
      Finish.apply(mesh, t);
      ThreadForm.attach(mesh);
      mesh.userData = {
        rest: mesh.quaternion.clone(),
        origin: mesh.position.clone(),
        id: i,
        base: mesh.material.color.clone(),
      };
      mesh.visible = false;
      if (engagement[i]) {
        const mark = new T.Mesh(
          new T.PlaneGeometry(0.47, 0.16),
          new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }),
        );
        if (i === 140) {
          mark.rotation.x = Math.PI / 2;
          mark.position.set(1.59, -0.018, 0);
        } else mark.position.set(2.01, 0, 3.018);
        mark.visible = false;
        mesh.add(mark);
        mesh.userData.turnMark = mark;
      }
      pieces.set(i, mesh);
      scene.add(mesh);
    });

    bendPushrod(T, pieces);
    tail = tailWorkshop(T, scene, pieces);
    host.append(tail.label, Wiring.overlay);
    displayBlades = Finish.blades(pieces);
    scene.add(displayBlades);
    // The STEP has the slot and both bores, but no clamp screw occurrence.
    // Reuse the kit screw mesh for illustration without adding a BOM dimension.
    const ring = pieces.get(228), sample = pieces.get(152);
    clampScrew = new T.Mesh(sample.geometry, sample.material.clone());
    clampScrew.userData.id = 152;
    ThreadForm.attach(clampScrew);
    ring.add(clampScrew);
    horns = hornHardware(T, pieces, scene, host);
    bench = LinkBench.create(T, pieces, host, scene.environment);
    extras = fittings(T, scene, pieces, latch, driveCAD);

    events();
    new ResizeObserver(resize).observe(host);
  }
  // S = screw head, B = stud, T = tail spindle, A = main spindle,
  // R = battery rail. P shows a seated or preassembled part in place.
  // Captive hardware travels on the mating bolt axis. Only the driver turns.
  const captive = { 210: 209, 141: 140, 217: 218 };
  const engagement = { 209: 4.7, 140: 5.1, 218: 5 };
  function direction(i, axis) {
    if (
      model?.number === 10 &&
      [181, 182, 183, 184].includes(i) &&
      axis.toUpperCase() === "X"
    )
      return new V(0, 0, axis === "X" ? -1 : 1).applyQuaternion(
        pieces.get(182).userData.rest,
      );
    if (model.number === 21 && model.optional) {
      if ([103, 106].includes(i))
        return new V(0, -1, 0).applyQuaternion(pieces.get(i).userData.rest);
      if ([104, 107].includes(i))
        return new V(0, i === 104 ? 1 : -1, 0).applyQuaternion(
          pieces.get(i).userData.rest,
        );
    }
    if (model.number === 12 && axis === "D")
      return new V(0, 0, 1).applyQuaternion(pieces.get(i).userData.rest);
    if (axis === "N") return direction(captive[i], "S").negate();
    const a = axis.toUpperCase(),
      sign = a === axis ? 1 : -1;
    const basis = (id, column) =>
      new V(...[0, 4, 8].map((offset) => placements[id][column + offset]));
    const t = partTypes[i];
    const v =
      a === "S"
        ? [3, 5, 8, 75].includes(t)
          ? basis(i, 2).negate()
          : [12, 20, 26, 118].includes(t)
            ? basis(i, 1).negate()
            : basis(i, 3)
        : a === "B"
          ? basis(i, 2)
          : a === "A"
            ? basis(196, 3).negate()
            : a === "T"
              ? basis(101, 3)
              : a === "R"
                ? basis(249, 3)
                : a === "D"
                  ? basis(170, 3)
                  : new V(+(a === "X"), +(a === "Y"), +(a === "Z"));
    return v.normalize().multiplyScalar(sign);
  }
  // Display clearance only, not an assembly dimension.
  // The Micro arm is on the opposite side. Its example ball is at z=5.9
  // versus -3.8 on the X15. Both sockets stay on the bonded rod ends.
  const socketOffset = (micro, loose) =>
    micro ? 9.7 - 5.2 * loose : 5.2 * loose;
  // Both grip arms slide on together. Replay either joint from the hub side.
  let gripSide = 1;
  // Resolve actual CAD occurrences, mirrored copies and supplemental fasteners
  // once per sheet. Each slot owns its approach, dosing and engagement.
  let runs = [], currentBolt;
  function planFixings(page) {
    const n = page.number;
    runs = [];
    if (page.optional || page.service || page.repair || ![17,22,24,28,29,33,34,36,37,38,39,40,42,43,44,45,46,48,49,56].includes(n)) return;
    const { entries, clampParts } = extras.extraFixings;
    page.phases.forEach(([g], k) => {
      if (g.ids[0] === 176) return;
      const mirrored = g.axis === "M", added = g.axis === "H";
      if (!(n === 56 && k === 1) && !added && (!(mirrored || g.axis === "S") || !screwTypes.includes(partTypes[g.ids[0]]))) return;
      const bolts = [];
      for (const id of g.ids) {
        const src = pieces.get(id);
        if (added) {
          for (const e of entries.filter(e => e.when === id && (id !== 271 || (n === 45) === (e.pt.z < 0)))) {
            const washer = n === 40 && clampParts.find(c => c.id === id && c.pass === "W" && c.pt.x === e.pt.x && c.pt.y === e.pt.y);
            bolts.push({mesh:e.item, pos:e.pt, axis:e.axis, rest:new T.Quaternion().setFromUnitVectors(new V(0,0,1),e.axis), washer});
          }
          continue;
        }
        const axis = direction(id, "S");
        if (!mirrored) bolts.push({mesh:src, pos:src.userData.origin, rest:src.userData.rest, axis, support:n === 46 ? 244 : null});
        for (const e of entries.filter(e => e.id === id && e.src && ((mirrored || n === 56) ? e.required === 84 : e.required !== 84))) {
          const matrix = new T.Matrix4().compose(src.userData.origin,src.userData.rest,src.scale).premultiply(e.xform);
          const pos = new V(), rest = new T.Quaternion(), size = new V();
          matrix.decompose(pos,rest,size);
          bolts.push({mesh:e.item,id,pos,rest,size,axis:axis.clone().transformDirection(e.xform),support:n === 46 ? e.required : null});
        }
      }
      if (bolts.length < 2) return;
      // The CAD copies are ordered in quarter turns. Visit opposite pairs.
      if (n === 48 && bolts.length === 4)
        [bolts[1], bolts[2]] = [bolts[2], bolts[1]];
      if (n === 56) {
        bolts.sort((a,b) => b.pos.z-a.pos.z);
        for (const b of bolts) {
          b.pos = b.pos.clone();
          b.pos.x += 1.6;
        }
      }
      if (n === 38 && k < 6) for (const b of bolts) {
        b.pos = b.pos.clone();
        b.pos.x += 72;
      }
      if (n === 45 && k < 2) for (const b of bolts) {
        b.pos.z -= page.phases[2][0].distance;
      }
      runs[k] = {bolts, distance:g.distance, lock:doseSchedule[k] != null};
      if (n === 40) {
        // Complete the two screws at one servo ear before moving to the other.
        runs[k-1] = {...runs[k], first:0, count:2};
        runs[k] = {...runs[k], first:2, count:2};
      }
    });
  }

  function slot(step) {
    const k = Math.min(model.phases.length-1,Math.floor(step + 1e-9));
    const run = runs[k];
    if (!run) return;
    const u = (run.first || 0)+Math.max(0,step-k)*(run.count || run.bolts.length);
    const index = Math.min(run.bolts.length-1,Math.floor(u+1e-8));
    return {...run,index,u,bolt:run.bolts[index]};
  }

  function placeFixings() {
    currentBolt = null;
    if (!runs.length || proofing || selected !== null) return;
    const step = current*model.phases.length;
    const run = slot(step);
    const ease = T.MathUtils.smoothstep;
    if (model.number === 46 && step < 1) {
      for (const id of [245,246,247]) pieces.get(id).visible = false;
    }
    if (!run) return;
    const {index,bolts,distance,lock,u} = run;
    for (const [j,b] of bolts.entries()) {
      const {mesh,pos,rest,axis,washer,support} = b;
      const v = u-j, live = j === index;
      const service = model.number === 48 || model.number === 49;
      const align = service ? .3 : support && j ? .32 : .12;
      const start = lock ? align+.38 : align;
      const slide = ease(v,washer ? .54 : start,.98);
      const finalTurn = model.number === 56;
      const loose = [44,45].includes(model.number) && [29,30].includes(b.id ?? mesh.userData.id);
      const lift = service ? ease(v,.04,align)*(1-slide) : 0;
      const gap = service ? 14*lift : finalTurn ? .52*(1-slide) : distance*(1-slide)+(loose ? .52*slide : 0);
      if (support) {
        const holder = pieces.get(support);
        holder.visible = v >= 0;
        holder.position.copy(holder.userData.origin).addScaledVector(axis,j ? -10*(1-ease(v,0,align)) : 0);
        holder.material.color.copy(holder.userData.base);
        if (live) holder.material.color.set(0xff641b);
      }
      mesh.visible = service || finalTurn || v >= (washer ? 0 : align)-.00001;
      mesh.position.copy(pos).addScaledVector(axis,gap);
      mesh.quaternion.copy(rest);
      mesh.rotateOnWorldAxis(axis, service ? 6*Math.PI*ease(lift,0,.6) : finalTurn ? 2*Math.PI*(1-slide) : -4*Math.PI*ease(slide,.52,1));
      if (b.size) {
        mesh.userData.id = b.id;
        mesh.scale.copy(b.size);
        mesh.updateMatrix();
      }
      mesh.material.color.set(live ? 0xff641b : 0xaebcd1);
      if (washer) {
        washer.mesh.visible = mesh.visible;
        washer.mesh.position.copy(washer.pt).addScaledVector(axis,gap-10*(1-ease(v,.13,.48)));
        washer.mesh.material.color.set(live ? 0x0070dc : 0x232931);
      }
      if (live && lock) {
        currentBolt = mesh;
        dosePhase = (v-align)/.38;
      }
    }
  }
  function followFixing(step) {
    const run = slot(step);
    if (!run || [48,49].includes(model.number)) return;
    const {bolt,index,bolts,u,distance} = run;
    const v = u-index;
    const a = index ? bolts[index-1] : bolt;
    const mix = T.MathUtils.smoothstep(v,0,.23);
    const focus = a.pos.clone().lerp(bolt.pos,mix);
    const normal = a.axis.clone().lerp(bolt.axis,mix);
    focus.addScaledVector(normal,distance*.35);
    const blend = T.MathUtils.smoothstep(u,0,.24)*(1-T.MathUtils.smoothstep(u,bolts.length-.12,bolts.length));
    const ear = bolt.washer ? (index < 2 ? -1 : 1) : 0;
    const az = Math.atan2(normal.x+(ear ? ear*.56 : .42),normal.z+.23);
    const delta = az-angle;
    angle += Math.atan2(Math.sin(delta),Math.cos(delta))*blend;
    elevation = T.MathUtils.lerp(elevation,ear ? ear*.28 : normal.y*.98+.18,blend);
    target.lerp(focus,ear ? blend * .48 : blend);
    const w = ear ? 88 : Math.max(86,distance*2.1);
    frameSize = [T.MathUtils.lerp(frameSize[0],w,blend),T.MathUtils.lerp(frameSize[1],w*.78,blend)];
  }

  function open(page) {
    gripSide = 1;
    if (!renderer) return;
    stopTour();
    stopOrbit();
    clearCaps();
    autoCut = false;
    tail.reset(page.number);
    pieces.forEach((o) => {
      if (o.userData.turnMark) o.userData.turnMark.visible = false;
    });
    model = page;
    motion.clear();
    doseSchedule = page.phases.map((g) => {
      const ids = phaseIds(g);
      return instruction(page.number, ids)?.kind === "lock" ? (page.number === 14 && ids[0] === 190 ? 214 : ids[0]) : null;
    });
    planFixings(page);
    section = detailMode = touring = false;
    selected = null;
    for (const o of pieces.values()) o.visible = false;
    for (const i of page.ids) {
      const o = pieces.get(i);
      o.visible = true;
      o.userData.pending = false;
      o.position.copy(o.userData.origin);
      o.quaternion.copy(o.userData.rest);
    }
    page.phases.forEach((groups, index) =>
      groups.forEach(
        ({ axis, distance, ids }) =>
          ![
            "H",
            "K",
            "W",
            "C",
            "M",
            "Q",
            "E",
            "L",
            "V",
            "v",
            "G",
            "J",
          ].includes(axis) &&
          ids.forEach((i) =>
            motion.set(i, {
              index,
              delta: direction(i, axis).multiplyScalar(distance),
              seated: axis === "P",
            }),
          ),
      ),
    );
    if (page.micro && page.ids.includes(167) && page.number !== 25) {
      const loose = [26, 51].includes(page.number);
      for (const i of [167, 169])
        pieces.get(i).position.z += socketOffset(true, loose ? 1 : 0);
      pieces.get(170).userData.clearSocket(socketOffset(true, loose ? 1 : 0));
    }
    if (page.repair) {
      const c = box(page.ids, false).getCenter(new V());
      for (const i of page.ids) {
        let d = ([143, 144].includes(i) ? centre(142) : centre(i)).sub(c);
        d.multiplyScalar(0.65).addScaledVector(d.clone().normalize(), 8);
        motion.set(i, { index: 0, delta: d });
      }
    }
    el("selection").textContent = "";
    el("detail").setAttribute("aria-pressed", false);
    el("cut").setAttribute("aria-pressed", false);
    pose(1);
    reset();
  }
  function centre(i) {
    const o = pieces.get(i);
    o.updateMatrixWorld();
    return o.geometry.boundingBox
      .getCenter(new V())
      .applyMatrix4(o.matrixWorld);
  }
  function box(ids, exploded) {
    if (ids === model.ids && model.focus)
      ids = model.focus.filter((i) => model.ids.includes(i));
    const b = new T.Box3();
    for (const i of ids) {
      const o = pieces.get(i);
      o.updateMatrixWorld();
      const local = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      if (exploded && motion.has(i)) {
        local.translate(o.userData.origin.clone().sub(o.position));
        b.union(local);
        local.translate(motion.get(i).delta);
      }
      b.union(local);
    }
    if (
      model.number === 1 &&
      ids.length > 200 &&
      (model.service ? model.wide : bladesVisible)
    ) {
      b.expandByObject(displayBlades);
    }
    if ([11, 20].includes(model.number) && ids.length > 6 && !proofing) {
      const head = model.number === 11,
        ctr = head ? new V(0, 60, 0) : new V(570, -55.5, -36);
      for (const sign of [-1, 1])
        b.expandByPoint(
          ctr
            .clone()
            .addScaledVector(
              direction(0, head ? "A" : "T"),
              sign * (head ? 162 : 117),
            ),
        );
    }
    if ([57, 59].includes(model.number) && ids.length > 3)
      b.expandByObject(extras.roots[model.number === 59 ? 1 : 0]);
    if ([54, 53, 56].includes(model.number) && ids.length > 2)
      b.expandByPoint(new V(-30, 0, 23));
    if (model.number === 54 && ids.length > 2)
      b.expandByPoint(new V(131, -35, 12));
    if (model.number === 37 && ids.length > 3) b.expandByPoint(new V(24, 3, 0));
    if (model.number === 53 && ids.length > 2)
      b.expandByPoint(new V(-181, -62, -9));
    return b;
  }
  const sectionCache = new Map(),
    hatchMaterials = new Map();
  function capGeometry(o, plane) {
    if (o.matrixAutoUpdate) o.updateMatrix();
    const local = plane.clone().applyMatrix4(o.matrix.clone().invert());
    if (!o.geometry.index || !o.geometry.boundingBox?.intersectsPlane(local))
      return null;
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
  function hatch(hot, sign) {
    const key = hot + ":" + sign;
    if (hatchMaterials.has(key)) return hatchMaterials.get(key);
    const m = new T.MeshBasicMaterial({
      color: hot === "shim" ? 0x0063cb : hot ? 0xffac67 : 0xa9c0d5,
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
        float s=(gl_FragCoord.x + ${sign}.0*gl_FragCoord.y)/15.;
        float aa=max(fwidth(s)*0.55,0.008);
        float line=1.0-smoothstep(0.055-aa,0.055+aa,abs(fract(s)-0.5));
        diffuseColor.rgb*=1.0-0.5*line*(1.0-smoothstep(0.18,0.48,aa));`,
        );
    };
    hatchMaterials.set(key, m);
    return m;
  }
  // CAD centre of the bore, view width and height, normal axis, viewing side.
  // Keep the plane fixed through rotation so the cut stays concentric.
  const cuts = {
    9: [0, 60, 0, 89, 39],
    10: [26, 60, 0.1, 35, 23],
    11: [0, 60, 0, 99, 46],
    13: [0, 41, 0, 59, 38, 1],
    15: [0, 15, 0, 50, 31],
    16: [0, 44, 0, 110, 82],
    17: [570, -55.5, -3, 52, 37, 0],
    18: [570, -55.5, -36, 48, 30, 2, -1],
    19: [580.08, -60.93, -36, 23, 17, 2, -1],
    20: [570, -55.5, -36, 70, 47, 2, -1],
    21: [570, -55.5, -22, 54, 39, 0],
    22: [570, -55.5, -14, 69, 47, 0],
    25: [549.35, -75.52, 4, 56, 32],
    29: [61.5, -56, 0, 66, 48, 0],
    30: [46, -62, 0, 54, 31, 0],
    32: [0, -19, 0, 65, 55],
    33: [0, -21, 0, 89, 67],
    35: [-49.3, -55, 0, 51, 40],
    36: [-49.3, -35, 0, 78, 70],
    39: [55, -44, 0, 93, 68, 0],
    42: [46, -60, 0, 69, 45, 0],
    44: [-48, -42, 0, 129, 88],
    45: [0, -42, 0, 180, 126],
    43: [0, -42, 0, 180, 126],
    48: [0, -55, 0, 103, 58],
    49: [0, -57, 0, 98, 58],
    51: [570, -55.5, 0, 85, 54, 2, -1],
    52: [0, -43, 0, 117, 101],
    57: [45, 60, 0.17, 46, 33],
    59: [554, -47, -36, 35, 27, 2, -1],
  };
  function plan() {
    if (model.number === 40 && !model.repair && !model.service)
      return model.ids.includes(85)
        ? [40.18, -104.43, -24, 21, 14, 0]
        : [46.23, -99.62, 24, 20, 13, 0];
    return !model.repair && !model.service && cuts[model.number];
  }
  function frameCut() {
    const [x, y, z, w, h, axis = 2, side = 1] = plan();
    target.set(x, y, z);
    angle = axis === 0 ? Math.PI / 2 + 0.11 : side < 0 ? Math.PI + 0.09 : 0.09;
    elevation = axis === 1 ? 1.48 : 0.087;
    frameSize = [w, h];
    scale = 1;
  }
  const caps = new T.Group();
  scene.add(caps);
  function clearCaps() {
    caps.clear();
    for (const { geometry } of sectionCache.values()) geometry?.dispose();
    sectionCache.clear();
  }
  function showCaps() {
    caps.clear();
    const solids =
      renderer.clippingPlanes.length === 2
        ? [146, 170].map((id) => pieces.get(id))
        : [
            ...model.ids.map((i) => pieces.get(i)),
            ...extras.rollerParts.map((a) => a.o),
            ...(model.number === 40
              ? [
                  ...extras.extraFixings.clampParts.map((a) => a.mesh),
                  ...extras.extraFixings.entries
                    .filter((a) => [85, 174].includes(a.id))
                    .map((a) => a.item),
                ]
              : []),
          ];
    for (const [i, o] of solids.entries()) {
      if (!o.visible || o.material.transparent) continue;
      if (o.matrixAutoUpdate) o.updateMatrix();
      const prev = sectionCache.get(o);
      if (
        !prev?.matrix.equals(o.matrix) ||
        !prev.plane.equals(clip) ||
        prev.version !== o.geometry.attributes.position.version
      ) {
        prev?.geometry?.dispose();
        const geometry = capGeometry(o, clip);
        sectionCache.set(o, {
          geometry,
          matrix: o.matrix.clone(),
          plane: clip.clone(),
          version: o.geometry.attributes.position.version,
          lid: geometry ? new T.Mesh(geometry, hatch(false, 1)) : null,
        });
      }
      const { lid } = sectionCache.get(o);
      if (!lid) continue;
      lid.material = hatch(
        [183, 203, 126, 130].includes(o.userData.id)
          ? "shim"
          : model.number === 40
            ? !!o.userData.illustratedDiameter
            : active.has(o.userData.id) || i >= model.ids.length,
        model.number === 40 && i >= model.ids.length
          ? o.userData.illustratedDiameter
            ? -1
            : 1
          : i % 2
            ? 1
            : -1,
      );
      lid.matrixAutoUpdate = false;
      lid.matrix.copy(o.matrix);
      lid.matrix.setPosition(
        o.position.clone().addScaledVector(clip.normal, 0.002),
      );
      lid.matrixWorldNeedsUpdate = true;
      caps.add(lid);
    }
  }
  let orbitFrame = 0,
    autoCut = false;
  function stopOrbit() {
    cancelAnimationFrame(orbitFrame);
    orbitFrame = 0;
    el("orbit").setAttribute("aria-pressed", "false");
  }
  function orbit() {
    if (orbitFrame) {
      stopOrbit();
      return;
    }
    if (!model) return;
    pause();
    directed = false;
    const home = angle,
      start = performance.now();
    el("orbit").setAttribute("aria-pressed", "true");
    function tick(now) {
      const u = T.MathUtils.clamp((now - start) / 6200, 0, 1);
      angle = home + Math.PI * 2 * T.MathUtils.smoothstep(u, 0, 1);
      project();
      if (u < 1) orbitFrame = requestAnimationFrame(tick);
      else stopOrbit();
    }
    orbitFrame = requestAnimationFrame(tick);
  }
  // Absolute shots in CAD coordinates [phase, azimuth, elevation, x,y,z, width,height].
  // Interpolate in phase time, including backwards seeks. Manual orbit takes over.
  // prettier-ignore
  const shots={
    11:[[0,-.38,.38,0,60,0,107,54],[.92,-.28,.32,0,60,0,99,54],[1.0,-.43,.43,0,60,0,174,84],[1.98,-.29,.31,0,60,0,132,70],[2.0,-.54,.36,0,60,0,160,80],[2.98,-.54,.36,0,60,0,131,74],[3.0,-.68,.52,0,60,0,179,108],[3.87,-.64,.44,0,60,0,153,92]],
    56:[[0,-.29,-.31,-20,-49,0,127,86],[.32,-.16,-.7,-36,-52,0,61,42],[.97,-.16,-.7,-36,-52,0,61,42],[1.28,-.14,.14,-48,-41,27,87,65],[1.52,-.14,.14,-48,-41,27,87,65],[1.88,-3,.16,-48,-41,-27,87,65],[2.36,-3,-.64,-35,-51,0,71,49],[2.7,-3,-.53,-35,-51,0,71,49],[3,-3,-.45,-23,-51,0,124,85]],
    // Keep the whole carrier in view while moving around to the screw side.
    27:[[0,-.83,.21,62,-36,35,65,57],[.22,-.83,.21,62,-36,35,65,57],
      [.88,-1.02,.16,63,-36,30,59,52],[1,-1.02,.16,63,-36,35,62,53],
      [1.36,-2.34,.18,66,-35,30,63,54],[1.82,-2.34,.18,66,-35,24,59,54],
      [2,-2.34,.18,63,-35,29,57,53]],
    31:[[0,-1.14,.28,-15,-22,0,85,42],[.94,-1.56,.17,-15,-22,0,85,42],[1.34,1.08,.32,-11,-22,0,85,45],[1.9,1.5,.2,-11,-22,0,85,42],[2.29,2.62,.3,42,-22,-7,47,33],[2.95,3.02,.14,42,-22,-7,42,29],[3.36,.45,.32,42,-22,-2,42,29],[3.96,.08,.17,42,-22,-2,42,29]],
    41:[[0,.55,.19,63,-10,17,79,65],[.96,.08,.12,63,-10,17,60,48],[1.32,2.58,.16,63,-9,9,55,45],[1.73,2.72,.13,63,-9,11,53,43],[2,2.85,.1,63,-9,12,61,50],[2.23,1.48,.29,63,-48,9,148,143],[2.53,.98,.28,63,-85,5,120,96],[2.94,.61,.24,63,-88,-9,96,75],[3.34,.17,.14,63,-89,-11,78,64],[3.95,.17,.14,63,-89,-11,78,64],[4.35,0,0,64,-89,-9,96,74],[5,0,0,64,-89,-9,114,87]],
    34:[[0,.8,.33,19,-19,0,117,96],[.97,.38,.15,22,-19,0,86,74],[1.36,.45,-1.16,21,-40,0,77,68],[1.97,.45,-1.16,21,-40,0,77,68],[2.36,.48,1.21,21,-2,0,74,63],[2.96,.48,1.21,21,-2,0,74,63],[3.36,-.58,.24,-14,-18,0,95,79],[4.39,-1.2,.18,-14,-18,0,86,77]],
    44:[[0,2.16,.34,-38,-36,0,179,125],[.94,2.16,.34,-38,-36,0,179,125],[1.37,.48,.23,-28,-42,21,146,87],[2.33,.14,.16,-6,-41,24,116,82],[3.38,-.33,.28,-44,-41,21,120,77]],
    48:[[0,.5,.74,0,-54,0,118,98],[.12,.5,1.02,0,-53,0,102,92],[.93,.5,1.02,0,-53,0,102,92],[1,.5,.7,0,-54,0,116,91]],
    49:[[0,.5,-.72,0,-56,0,118,98],[.12,.5,-1.04,0,-60,0,102,92],[.93,.5,-1.04,0,-60,0,102,92],[1,.5,-.7,0,-56,0,116,91]],
    42:[[0,2.55,.23,-69,-67,12,234,131],[1.19,.24,.16,-86,-66,26,175,108],[2.35,2.24,.51,-91,-52,0,165,116],[3.24,.16,.19,-98,-44,17,155,96],[4.54,.95,.36,-78,-56,0,128,90],[5.19,1.2,.19,-77.5,-62.6,44,65,48],[5.97,1.2,.19,-77.5,-62.6,44,55,41],[6.45,1.03,.23,-77.5,-62.6,39,69,53],[6.95,.72,.24,-77.5,-62.6,29,83,63],[7.26,1.43,.33,-17,-63,0,264,138],[7.59,2.43,-.34,46,-59,0,128,94],[8.34,.32,-.25,46,-64,15,113,78]],
    32:[[0,-.58,.57,0,-21,0,97,104],[1.46,.54,-.6,0,-21,0,93,92],[1.98,.1,.17,0,-19,0,74,65]],
    30:[[0,1.03,.41,46,-36,0,44,34],[.85,1.36,.19,46,-40,0,40,29],[1.36,1.74,-.72,46,-44,0,40,30],[2.7,1.54,-.53,46,-43,0,40,30],[3.17,1.19,.42,46,-54,0,70,55],[4.1,1.19,.61,46,-61,0,69,42],[5.04,1.44,.19,46,-54,0,64,50],[6.23,1.73,.53,46,-58,0,64,50],[7.16,1.27,-.56,46,-72,0,70,57],[7.96,1.67,.09,46,-62,0,49,32]],
    19:[[0,2.7,.31,591,-65,-36,77,51],[1,2.51,.13,594,-68,-36,53,42],[1.31,2.82,.1,600,-72,-36,36,26],[1.96,3.05,.11,580,-61,-36,36,26],[2.41,2.63,.21,593,-68,-36,58,44],[3.8,2.56,.31,582,-62,-36,48,34],[4.87,3.16,.07,582,-62,-36,34,26]],
    18:[[0,2.51,.32,571,-56,-36,75,51],[2.9,3.21,.1,570,-55,-36,48,33]],
    10:[[0,-.75,.36,39,60,0,98,61],[1,.21,.21,44,60,0,79,50],[1.31,.57,.16,61,60,0,46,32],[1.96,.19,.12,26,60,0,46,32],[2.42,.52,.26,45,60,0,84,54],[3.34,1.16,.18,43,60,0,82,52],[3.98,.12,.12,26,60,0,47,32]],
    9:[[0,.5,.28,28,60,0,164,76],[1.9,.1,.12,0,60,0,103,52]],
    12:[[0,-1.39,.35,19,60,19,52,40],[.29,-1.39,.35,19,60,19,52,40],[.82,-.97,.54,19,60,13,40,31],[1.41,-.97,.54,19,60,13,40,31],[1.7,.5,1.23,0,60,0,98,79],[4.9,.25,.85,0,60,0,115,83],[6,.16,.72,0,60,0,143,89]],
    // Establish the complete rotor head, then follow the near driver and
    // return to both sides before the screw tips reach the hub.
    14:[[0,1.12,.08,0,44,0,177,109],[.13,1.12,.08,0,44,0,177,109],
      [.56,1.28,-.14,2,37,46,84,62],[.91,1.28,-.14,2,37,46,84,62],
      [1.4,2.12,-.21,3,36,34,69,55],[1.89,2.12,-.21,3,36,34,69,55],
      [2.28,1.79,-.15,0,40,0,133,87],[2.77,1.79,-.15,0,39,0,96,70],
      [2.9,1.79,-.15,0,39,0,96,70],[3,1.79,-.15,0,39,0,100,73],
      [3.27,-.46,.3,0,-21,0,155,231],[3.98,.32,.23,0,43,0,168,116],
      [4.12,.46,.18,0,44,0,154,106],[4.35,1.49,-.04,6,47,0,54,40],
      [4.5,1.49,-.04,6,47,0,54,40],[4.68,.97,-.12,12,47,0,64,48],
      [4.94,.97,-.12,10,47,0,64,48],[5.09,.07,.06,0,46,0,139,98],
      [5.28,-.97,-.12,-12,47,0,76,55],[5.75,-1.16,-.1,-7,47,0,62,46],
      [6,-.52,.25,0,39,0,166,115]],
    13:[[0,-.72,.28,-5,36,7,86,70],[.2,-.72,.28,-5,36,7,86,70],
      [1,-.68,.27,-4,36,7,66,55],[3,-.68,.36,4,37,6,60,51],
      [4.5,-1,.32,-11,36,3,63,51],[7.6,-.72,.23,-10,35,3,67,53]],
    // Keep the ring as a landmark instead of flipping to each stud axis.
    15:[[0,-.34,.78,-4,18,0,127,108],[.14,-.34,.78,-4,18,0,127,108],
      [.73,-.36,.89,-10,19,10,100,87],[.92,-.36,.89,-10,19,10,105,92],
      [1.62,-.71,1.09,-9,19,-6,105,91],[1.91,-.71,1.09,-9,19,-6,111,101],
      [2.68,-.3,1.04,2,19,0,89,78],[3.6,-.3,1.04,-3,19,0,94,81],
      [4,-.3,.94,0,18,0,122,103],[4.64,-.23,.94,0,19,3,94,80],
      [5.63,-.25,1.09,0,19,-3,97,84],[6.52,.28,.77,23,20,0,123,95],
      [6.94,.28,.77,23,20,0,123,95],[7,.38,.63,10,19,0,124,97],
      [7.31,-1.94,.37,-19.5,15,-4,42,31],[7.87,-2.12,.27,-19.5,15,-6,37,27],
      [8.76,-2.12,.27,-19.5,15,-6,37,27],[9,-2.46,.28,-19.5,15,-3,35,26],
      [9.6,-3,.87,0,18,0,102,80]],
    16:[[0, -0.49, 0.13, 0, -42, 0, 172, 280], [0.4, -0.49, 0.13, 0, -42, 0, 172, 280], [1, -0.45, 0.28, 0, 22, 0, 160, 125], [1.61, -0.57, 0.17, 0, 35, 0, 113, 83], [1.86, -0.57, 0.17, 0, 35, 0, 113, 83], [2, -0.57, 0.17, 0, 35, 0, 119, 87], [5, 0.52, 0.18, 0, 41, 0, 97, 85], [5.82, 0.25, 0.1, 0, 41, 0, 90, 75], [6, -0.45, 0.29, 0, 35, 0, 145, 111]],
    17:[[0,1.05,.73,569,-49,-1,51,41],[.48,1.23,.83,569,-54,-2,42,35],[.93,1.17,.39,569,-56,-8,39,32],[1.35,.54,.38,569,-56,9,45,37],[1.95,.54,.38,569,-56,9,45,37],[2.48,2.53,.32,558,-56,-16,52,39],[2.98,2.53,.32,558,-56,-16,52,39],[3.5,.52,.28,558,-56,-8,37,32],[5,1.98,.19,562,-56,-17,53,42],[7,2.16,.27,559,-56,-17,54,72],[8,2.49,.08,565,-56,-18,53,55],[8.43,2.69,.09,570,-56,-21,42,57],[9,2.57,.17,570,-55,-21,36,40]],
    21:[[0,1.99,.2,570,-55,-9,105,76],[.28,1.95,.18,570,-55,-9,108,77],[.95,2.39,.24,570,-55,-29,52,43],[1.96,2.89,.26,570,-55,-30,44,37],[2.9,2.29,.57,570,-55,-27,51,39]],
    22:[[-2,.92,.33,565,-53,6,79,58],[-1,.67,.28,568,-53,6,57,48],
      [-.3,.67,.28,568,-53,6,57,48],
      [0,1.12,-.45,565,-63,-6,87,80],[.84,1.21,-.24,565,-59,-4,72,62],
      [1.15,1.34,.14,566,-56,-32,119,91],[1.89,1.66,.45,565,-56,-23,89,72],
      [2.49,1.83,.61,565,-56,-23,70,54],[3,1.59,.56,567,-56,-17,73,54],
      [3.58,1.57,1.39,570,-55.5,6,29,22],[3.86,1.57,1.39,570,-55.5,6,29,22],
      [4.15,1.57,.47,570,-49,6,44,34],[4.53,1.57,.36,570,-49,6,44,34],
      [4.93,1.57,.34,570,-54,6,33,25],[5.32,1.23,.41,570,-55,-14,94,73],
      [5.87,1.23,.41,570,-55,-14,94,73],[6.34,1.57,.45,570,-54,6,32,24],
      [6.81,1.57,.5,570,-54,6,32,24],[7,1.48,.43,570,-55,-9,88,70]],
    23:[[0,2.57,-.51,564,-87,-4,61,62],[1.8,2.28,-.34,563,-66,-11,60,58],[2.53,2.73,-.86,564,-72,-14,56,48]],
    24:[[4,.69,.37,559,-52,1,69,48],
      [4.24,.69,.37,559,-52,1,69,48],[4.6,.74,.34,558,-49,9,72,53],[5,.88,.34,559,-43,4,73,61],
      [5.48,.71,.37,570,-55,0,71,53],[5.95,.71,.37,570,-55,0,65,50],[6.18,1.04,.34,561,-46,0,66,53],[6.99,.79,.47,562,-53,0,57,43],
      [7.35,.64,.52,558,-52,0,69,50],[8,.87,.48,569,-49,1,57,43],
      [8.2,1.34,.28,569,-32,0,65,54],[8.46,1.92,.18,569.194,-14.28,-4,30,22],
      [10.98,1.92,.18,569.194,-14.28,-4,30,22],[11.18,1.85,.16,569.194,-14.28,0,35,24],
      [11.96,1.85,.16,569.194,-14.28,0,35,24],[12.33,1.95,.28,569,-34,3,77,65],
      [12.97,1.92,.32,569,-46,6,50,42],[13.83,.68,.34,569,-47,10,52,42],
      [14.24,2.53,.25,568,-54,-8,116,87],[14.57,Math.PI/2,0,569.194,-53,-14,116,87],[14.93,Math.PI/2,0,569.194,-48.05,0,12,9.5]],
    25:[[0,3.12555,.01,314,-76,0,730,150],[.78,3.12555,0,49,-76,-4,95,45],
      [1.12,3.12555,0,48,-76,-4,50,28],[1.94,3.12555,0,48,-76,-4,50,28],
      [2.14,3.12555,0,62,-76,-4,101,46],[2.48,3.12555,0,72,-76,-4,90,40],[2.92,3.12555,0,91,-76,-3,53,27],
      [3.17,3.12555,0,314,-76,0,730,140],[3.38,3.12555,0,584,-75,5,50,28],
      [3.97,3.12555,0,584,-75,5,50,28],[4.14,3.12555,0,570,-75,5,101,46],[4.48,3.12555,0,559,-75,5,90,40],
      [4.92,3.12555,0,540,-75,4,53,27],[5.54,3.12555,0,314,-76,0,654,130],
      [6,3.12555,0,314,-76,0,654,130],[6.25,3.12555,.14,565,-75,4,82,44],[6.82,3.12555,.14,563,-75,4,70,37],[7,3.12555,.12,315,-76,0,582,137]],
    26:[[0,-2.92,0.17,62,-58,0,113,81],[0.5,-2.92,0.12,174,-58,0,388,108],[0.96,-2.92,0.07,305,-62,0,120,76],[1.18,-2.92,0.21,566,-57,0,168,97],[1.48,-2.92,0.23,564,-57,0,137,86],[1.93,-2.92,0.32,556,-57,0,107,80],[2.11,-2.13,0.24,534,-51,57,165,200],[2.33,-2.13,0.24,511.5,-23,62,60,45],[2.95,-2.13,0.24,511.5,-23,62,60,45],[3.18,-2.13,0.27,511.5,-23,51,53,39],[4.85,-2.13,0.27,511.5,-23,51,53,39],[5.18,-1.1,0.31,531,-39,32,142,104],[5.52,-1.1,0.3,545,-58,27,110,81],[5.98,-0.56,0.27,544,-58,10,65,45],[6.19,-0.33,0.2,541,-57,10,39,30],[6.94,-0.33,0.2,541,-57,10,39,30],[7.23,0.33,0.2,546,-57,10,39,30],[7.88,0.33,0.2,546,-57,10,39,30],[8.15,1.34,0.2,550,-58,0,96,69],[8.43,2.69,0.26,544,-58,-13,58,42],[9.75,3.34,0.18,544,-58,-10,43,34],[10.09,2.56,0.23,412,-64,0,395,164],[10.36,1.92,-.65,305,-71,7,50,41],[10.98,1.86,-.72,305,-71,7,41,32],[11.14,1.69,-0.22,305,-73,4,65,46],[11.33,1.563,-0.018,305,-76,3,27,21],[11.98,1.563,-0.018,305,-76,3,27,21],[12.15,2.96,-0.39,561,-78,3,47,36],[12.97,2.96,-0.39,562,-76,3,42,33]],
    29:[[0,2.89,.52,84,-51,0,106,80],[1.93,2.89,.77,84,-51,0,99,74],[2.34,2.86,.40,84,-58,-12,98,69],[3,2.86,.40,84,-58,-9,95,67]],
    28:[[0,.38,.72,-98,-49,0,168,120],[1,.28,.96,-98,-49,0,144,108]],
    33:[[0,-.42,.32,0,-18,0,129,121],[1.31,-.58,-.79,0,-35,0,87,77],[2.42,-.42,.64,0,-7,0,111,120],[3.87,-.33,.48,0,-5,0,96,97],[4,-.33,.36,0,-17,0,112,95],
      [4.29,-.85,.41,-7,-34,22,63,49],[4.92,-.61,.28,-7,-34,17,49,40],[5.87,-.61,-.66,-7,-35,16,63,49],
      [6,-1.12,-.35,-4,-30,0,104,85],[6.32,-2.32,.41,-7,-34,-22,63,49],[6.92,-2.55,.28,-7,-34,-17,49,40],
      [7.87,-2.55,-.66,-7,-35,-16,63,49],[8,-1.63,-.48,-3,-28,0,104,83]],
    35:[[0,-.72,.62,-49,-54,0,51,47],[1.23,-.51,.35,-48,-37,0,90,88]],
    36:[[0,-.8,.14,-49,13,0,88,100],[.32,-.97,.13,-49,-4,0,52,56],[.94,-1.05,.05,-49,4,0,41,46],[1.27,-.44,.09,-49,-4,0,131,148],[1.93,-.46,.01,-49,-31,0,99,96],[2,-.46,.01,-49,-31,0,99,96],[2.28,-.63,-.86,-49,-44,0,86,76],[2.98,-.63,-1.1,-49,-44,0,69,60],[3.31,.46,-1.14,-49,-44,0,76,64],[4,.46,-1.14,-49,-44,0,72,60],[4.36,.84,-.05,-47,-45,0,43,33],
      [4.93,.88,.04,-47,-47,0,39,31],[5.32,.78,-.08,-44,-46,0,36,29],[5.89,.89,-.08,-44,-46,0,36,29],[6,-.81,.13,-49,-34,0,91,73]],
    37:[[0,.56,.25,0,-19,25,98,85],[1.33,1.3,.13,0,-17,16,65,60],[1.94,1.32,.14,0,-17,16,65,60],[2.42,2.35,.24,0,-18,-23,95,78],[3.31,1.84,.11,0,-17,-17,64,59],[3.94,1.84,.11,0,-17,-17,64,59],[3.96,1.84,.11,0,-17,-17,64,59],[4.25,3.14,.55,-8,-18,0,122,99],[4.56,4.38,.16,-14,-21,23,57,46],[5.32,4.64,.08,-14,-21,23,51,41],[5.96,4.64,.08,-14,-21,23,51,41],[6.21,4.71,.15,-13,-21,0,101,66],[6.47,5.05,.16,-14,-21,-23,57,46],[7.34,4.79,.08,-14,-21,-23,51,41],[7.96,4.79,.08,-14,-21,-23,51,41],[8.24,4.712389,0,-13,-18,0,91,58],[9,4.712389,0,-13,-18,0,91,58]],
    38:[[0,2.38,.24,118,-17,-6,94,77],[.94,2.77,.18,118,-17,2,74,64],[1.36,3.04,.1,119,-17,4,58,54],[1.98,3.04,.1,119,-17,4,58,54],[2.37,2.46,.24,116,-21,-4,58,50],[3.28,3.0,.11,116,-21,-4,54,42],[3.93,3,.11,116,-21,-4,54,42],[4.36,1.89,.44,118,0,5,79,63],[5.34,.51,.28,119,2,17,70,56],[5.97,.29,.19,119,2,12,59,44],[6.18,2.73,.35,58,-19,0,184,105],[6.55,2.73,.35,50,-19,0,156,101],[6.99,2.68,.26,24,-19,0,133,98],[7.37,2.54,-1.19,48,-42,11,76,60],[7.98,2.54,-1.19,48,-42,11,76,60]],
    39:[[0,-.51,.26,43,-46,0,191,152],[.94,-.31,.04,44,-32,0,175,125],[1.37,.42,-1.13,57,-47,18,84,68],[1.98,.42,-1.13,57,-47,18,84,68],[2.39,2.63,-1.19,56,-47,-18,84,68],[2.98,2.63,-1.19,56,-47,-18,84,68]],
    43:[[0,2.31,.48,0,-54,26,337,194],[.83,2.69,.21,12,-51,0,324,171],[1.35,.18,.15,84,-58,25,141,97],[1.95,.18,.15,84,-58,25,141,97],[2.41,.38,.19,58,-36,23,125,86],[3.44,.11,.14,42,-41,23,103,81]],
    45:[[0,3.48,.34,-85,-71,-53,184,124],[1.15,3.27,.13,-88,-68,-56,176,110],[2,3.8,.41,-11,-64,-24,334,196],[3.25,3.24,.19,-24,-41,-24,166,97],[4.43,3.07,.22,-9,-40,-26,100,70],[5.4,3.49,.23,-46,-41,-25,123,74],[6.39,3.28,.26,-99,-47,-26,146,84],[7.1,3.22,.14,49,-54,-23,202,128],[7.58,3.09,.2,85,-55,-22,134,82],[8.43,2.92,-.21,47,-64,-22,96,70],[9.25,3.58,.18,-6,-49,-32,235,129],[9.75,3.25,.11,48,-43,-24,113,75],[9.98,2.79,.24,-14,-53,-24,243,136],[10.2,1.94,.19,-77.5,-62.6,-44,65,48],[10.97,1.94,.19,-77.5,-62.6,-44,55,41],[11.45,2.11,.23,-77.5,-62.6,-39,69,53],[11.95,2.42,.24,-77.5,-62.6,-29,83,63],[12.34,3.25,.11,48,-43,-24,113,75]],
    46:[[0,.16,.26,-20,-80,0,303,174],[1,.16,.26,-20,-80,0,303,174],[2.41,.36,-.45,-20,-122,0,339,185],[3.65,.46,-1.1,-20,-109,0,315,204]],
    47:[[0,3.78159,-0.52,-160,-73,-15,79,62],[0.97,3.54159,-0.45,-159,-62,-14,54,41],[1.32,2.96159,1.17,-159,-56,-14,56,42],[1.91,2.96159,1.17,-159,-57,-14,56,42],[2.15,3.08159,0.04,-64,-84,-17,264,111],[2.36,2.10159,0.28,24,-91,-39,61,47],[2.96,2.32159,0.24,24,-91,-31,47,34],[3.31,0.63159,-0.26,24,-91,-16,54,37],[3.95,0.39159,-0.19,24,-91,-21,42,32],[4.15,0.80159,-0.2,24,-91,-14,50,34],[4.93,0.39159,-0.13,24,-91,-20,38,28],[5.3,2.22159,0.26,24,-91,-45,56,40],[5.96,2.63159,0.17,24,-91,-39,47,33],[6.18,2.22159,0.24,24,-91,-49,51,38],[6.91,2.71159,0.23,24,-91,-39,40,29],[7.14,2.02159,0.28,24,-91,-39,53,37],[7.32,2.99159,0.09,-96,-78,0,351,166],[7.84,2.98159,0.12,8,-87,-12,130,82],[8.1,4.39159,-0.31,23,-90,-24,63,47],[8.72,4.27159,-0.25,23,-90,-21,46,32],[8.98,3.78159,0.19,24,-91,-33,68,46]],
    51:[[0,-3.14159,0.62,119,-58,0,243,128],[0.3,-3.14159,1.18,99,-61,0,194,105],[0.53,-3.14159,1.39,70,-61,0,131,78],[0.7,-3.14159,1.39,51,-61,0,113,76],[1.02,-3.14159,0.88,54,-61,0,153,88],[1.42,-3.14159,1.35,43,-61,0,109,73],[1.94,-3.14159,0.97,71,-60,0,168,95],[2.32,-3.14159,0.54,236,-51,0,873,370],[3,-3.14159,0.54,236,-51,0,873,370],[3.17,-3.14159,1.569,13,-61,0,164,116],[3.4,-3.14159,1.569,13,-61,0,164,116],[3.52,-3.14159,0.54,280,-54,0,795,306],[3.61,-3.14159,0.21,529,-57,-22,286,172],[3.69,-3.14159,0,561,-81,-31,231,219],[4,-3.14159,0,561,-81,-31,231,219]],
    52:[[0,2.86,0.46,0,-55,76,144,115],[0.22,2.86,0.31,0,-55,65,168,120],[0.53,2.86,-0.24,0,-61,27,160,115],[0.83,2.86,-0.57,0,-61,0,118,92],[1,2.94,-0.61,0,-61,0,130,106],[1.25,2.94,0.16,0,27,0,202,302],[1.84,2.94,0.24,0,-5,0,214,218],[2,2.94,0.22,0,-5,0,214,213],[2.19,2.84,-.27,0,-64,-5,139,100],[2.35,3.08,-.1,0,-69,-10,62,46],[2.51,3.08,-.1,0,-69,-10,62,46],[2.72,2.45,-.22,0,-69,-15,66,49],[2.98,2.45,-.22,0,-69,-11,62,46],[3.15,1.57,-.28,0,-69,0,104,80],[3.34,.7,-.23,0,-69,18,86,64],[3.89,.39,-.14,0,-69,9,66,47],[4,.6,-.27,0,-69,6,92,66],[4.26,3.14159,0,109,-51,0,300,160],[5,3.14159,0,109,-51,0,300,160],[5.32,3.02,0.34,96,-58,-9,129,88],[6,3.02,0.34,96,-58,-9,129,88],[6.31,3.02,0.34,103,-58,-9,126,85],[6.96,3.02,0.34,103,-58,-9,126,85],[7.24,2.96159,0.55,70,-57,3,170,106],[7.45,2.87159,1.1,14,-61,0,136,96],[7.99,2.78159,1.06,21,-61,0,158,112],[8.31,1.85159,-0.49,64,-80,-5,123,93],[9,1.85159,-0.49,64,-80,-5,123,93],[9.32,2.37159,0.31,40,16,0,97,86],[10.44,1.96159,0.23,49,6,0,60,57],[11.82,2.17159,0.18,47,7,0,68,61],[12.61,2.49159,0.24,13,7,0,128,115]],
    // Elite ESC shot, adapted to the smaller frame and the 3.8 axes.
    53:[[0,.51,.43,18,-14,0,616,400],[.08,.51,.43,18,-14,0,616,400],
      [.76,.51,.43,-107,-14,0,159,103],[.92,.51,.43,-107,-14,0,159,103],
      [1.08,.48,.44,-107,-14,0,159,103],[1.72,-.14,.57,-111,-36,0,157,102],
      [1.84,-.15,.57,-111,-36,0,157,102]],
    54:[[0,.63,.98,81,-35,0,142,119],[1.7,.13,1.08,69,-32,0,176,127],[3.4,-.32,1.18,47,-32,0,224,151],[4.3,-.72,.94,72,-56,-7,171,144],[5.21,-2.83,.41,-35,-31,-12,150,102],[5.92,-3.35,.87,14,-26,-11,150,98],[6.58,-3.37,.28,-99,-34,0,193,134]],
    55:[[0,2.85,-.29,68,-86,-3,130,98],[.81,2.85,-.29,66,-82,-3,80,61],[1.04,2.85,-.34,181,-76,0,328,100],[1.29,2.37,-.31,305,-75,0,46,35],[1.83,2.26,-.32,305,-75,0,33,24],[2.06,2.87,-.36,437,-76,0,348,100],[2.34,3.39,-.48,563,-73,4,55,41],[2.91,3.39,-.48,563,-73,4,43,33],[3.22,2.02,.15,570,-59,-18,67,49],[3.56,2.02,.15,570,-59,-18,67,49],[3.91,3.14,-.07,316,-73,0,620,166],[4,3.14,-.07,316,-73,0,620,166]],
    57:[[0,-.44,.59,43,60,0,78,66],[1.74,-.47,.53,48,60,0,90,68],[2.23,.31,-.57,48,54,0,49,40],[2.98,.31,-.57,48,54,0,49,40],[3.35,-.4,.88,48,62,0,43,33],[4,-.4,.88,48,62,0,43,33]],
    59:[[0,2.84,.18,551,-45,-36,76,63],[1.32,.75,.12,547,-43,-29,44,34],[1.99,.75,.12,547,-43,-29,44,34],[2.36,2.61,.18,547,-43,-37,35,27],[3,2.61,.18,547,-43,-37,35,27]]
  };
  let directed = false,
    frameSize = null;
  function trackShot() {
    const mini = model.ids.includes(85);
    const inside = mini ? 0.39 : 2.78,
      outside = mini ? 2.995 : 0.146;
    const list =
      model.number === 21 && model.optional
        ? [
            [0, 1.19, 0.29, 570, -55.5, -28, 84, 56],
            [2.9, 1.25, 0.24, 570, -55.5, -21, 49, 38],
            [4.95, 1.48, 0.15, 570, -55.5, -21, 45, 34],
            [5.48, 2.35, 0.33, 570, -55.5, -39, 61, 47],
            [6.93, 2.7, 0.27, 570, -55.5, -29, 44, 38],
            [7.92, 2.65, 0.25, 570, -55.5, -28, 33, 31],
          ]
        : model.number === 13 && !model.optional
          ? [
              [0, -.56, .24, -5, 35, 7, 79, 60],
              [.1, -.56, .24, -5, 35, 7, 79, 60],
              [.4, -.76, .2, -10, 36, 9, 60, 48],
              [.85, -.69, .18, -10, 36, 9, 58, 48],
              [1, -.63, .21, -6, 35, 7, 67, 53],
            ]
          : model.number === 30 && !model.optional
            ? [
                [0, 0.88, -0.54, 46, -66, -6, 58, 46],
                [0.38, 1.18, -0.26, 46, -73, -9, 54, 50],
                [0.89, 1.18, -0.26, 46, -73, -9, 54, 50],
                [1.15, 1.88, -0.34, 46, -71, 9, 56, 50],
                [1.85, 1.88, -0.34, 46, -71, 9, 56, 50],
                [2, 1.57, -0.56, 46, -62, 0, 61, 47],
              ]
            : model.number === 40
              ? [
                  [0, mini ? 1.18 : 1.96, 0.3, 59, -94, mini ? 2 : -2, 196, 142],
                  [0.92, inside, 0.24, 59, -94, mini ? -19 : 19, 132, 101],
                  [1.34, inside, 0.14, 59, -94, mini ? -19 : 19, 100, 79],
                  [2, inside, 0.14, 59, -94, mini ? -19 : 19, 100, 79],
                  [2.39, outside, -0.16, 59, -94, mini ? -26 : 26, 111, 86],
                  [3.3, outside, -0.16, 59, -94, mini ? -26 : 26, 100, 78],
                  [
                    4,
                    mini ? 3.05 : 0.09,
                    -0.09,
                    59,
                    -94,
                    mini ? -26 : 26,
                    148,
                    112,
                  ],
                ]
              : model.number === 50 && model.optional ? [[0,.5,.14,0,-45,0,132,204],[1,.5,.38,0,-56,0,115,87]] : shots[model.number];
    if (section) return false;
    if (
      !directed ||
      !list ||
      detailMode ||
      touring ||
      selected !== null ||
      proofing ||
      model.repair ||
      model.service
    )
      return false;
    let u = current * model.phases.length;
    const step = current * model.phases.length;

    if (model.number === 17)
      u = step < 7 ? step : step < 9 ? 7 + (step - 7) / 2 : step - 1;
    // Keep shaft and roller tracks relative to their original mechanical events.
    if (model.number === 22) u -= 2;
    if (model.number === 24 && !model.optional) u += 4;
    const j = list.findIndex((a) => a[0] > u);
    const a = list[j < 0 ? list.length - 1 : Math.max(0, j - 1)],
      b = j < 0 ? a : list[j];
    const blend = a === b ? 0 : T.MathUtils.smoothstep(u, a[0], b[0]);
    const at = (i) => T.MathUtils.lerp(a[i], b[i], blend);
    angle = at(1);
    elevation = at(2);
    target.set(at(3), at(4), at(5));
    frameSize = [at(6), at(7)];
    // The Mini and Micro output balls are on opposite sides of the frame.
    if (model.number === 55 && mini && u < 1.29)
      angle -= 2.49 * (1 - T.MathUtils.smoothstep(u, 0.86, 1.29));
    if (model.number === 51 && u >= 2 && u < 3.18) {
      const wide =
        T.MathUtils.smoothstep(u, 2, 2.32) - T.MathUtils.smoothstep(u, 3, 3.17);
      const height = Math.max(
        frameSize[1],
        (frameSize[0] * host.clientHeight) / Math.max(1, host.clientWidth),
      );
      target.y += height * 0.17 * wide;
    }
    if (model.number === 52 && model.micro && u >= 8 && u <= 9.32) {
      const m =
        T.MathUtils.smoothstep(u, 8, 8.31) - T.MathUtils.smoothstep(u, 9, 9.32);
      angle += 0.56 * m;
      target.z += 11 * m;
    }
    if (model.number === 41 && !mini) {
      angle = Math.PI - angle;
      target.z = 2.1 - target.z;
    }
    if (model.number === 30 && model.optional) {
      const lift =
        T.MathUtils.smoothstep(step, 2.85, 3.45) *
        (1 - T.MathUtils.smoothstep(step, 5.5, 6));
      target.y = T.MathUtils.lerp(target.y, -52, lift);
      frameSize[1] = Math.max(frameSize[1], 51 * lift);
    }
    if (model.number === 24 && model.optional) {
      target.set(558, -30.25, 0);
      frameSize = [45, 33];
    }
    if (model.number === 12 && gripSide < 0 && step < 1.41) {
      angle += Math.PI;
      target.x *= -1;
      target.z *= -1;
    }
    // The clamped assembly stays stationary. First turn to look along
    // the boom, then magnify the two keeper bearings at constant log scale.
    if (model.number === 24 && a[0] === 14.57) {
      frameSize = [6, 7].map((i) => a[i] * Math.pow(b[i] / a[i], blend));
    }
    // Guide the camera to the tool side before the thread engages. The
    // frame includes the loose head as well as the final seating surface.
    const idx = Math.min(Math.floor(step), model.phases.length - 1);
    function toolShot(k) {
      if (model.number === 15 || (model.number === 22 && k >= 2)) return;
      const group = model.phases[k]?.[0];
      if (!group) return;
      const { ids, axis, distance } = group;
      if (model.number === 17 && k === 7)
        return [2.71, 0.72, new V(557, -42, -17.5), 54, 48];
      if (model.number === 17 && k === 8)
        return [2.71, -0.72, new V(557, -68, -17.5), 54, 48];
      if (!["B", "s", "S", "M"].includes(axis)) return;
      if (axis === "M" && !screwTypes.includes(partTypes[ids[0]])) return;
      const set = ids.filter(
        (id) => axis !== "M" || screwTypes.includes(partTypes[id]),
      );
      const vectors = set.map((i) => {
        const dir = direction(i, axis === "M" ? "S" : axis);
        if (axis === "M") dir.z *= -1;
        return dir;
      });
      const unit = vectors[0];
      if (!vectors.every((e) => e.dot(unit) > 0.93)) return;
      const force = [
        12, 15, 17, 19, 22, 24, 30, 33, 34, 37, 42, 45, 46,
      ].includes(model.number);
      if (!force) return;
      const ext = new T.Box3();
      for (const id of set) {
        const o = pieces.get(id);
        const c = o.geometry.boundingBox
          .getCenter(new V())
          .applyQuaternion(o.userData.rest)
          .add(o.userData.origin);
        if (axis === "M") c.z *= -1;
        ext.expandByPoint(c);
        ext.expandByPoint(c.clone().addScaledVector(unit, distance * 0.68));
      }
      const bias =
        Math.abs(unit.y) > 0.88
          ? new V(0.37, 0, 0.66)
          : new V(0.44, 0.42, 0.38);
      bias.addScaledVector(unit, -bias.dot(unit)).normalize();
      const view = unit.clone().multiplyScalar(0.8).addScaledVector(bias, 0.6);
      const span = ext.getSize(new V()).length();
      const width = Math.max(49, span * 1.2 + 29);
      return [
        Math.atan2(view.x, view.z),
        Math.asin(view.y),
        ext.getCenter(new V()),
        width,
        width * 0.79,
      ];
    }
    const prev = model.number === 22 && idx === 2 ? null : toolShot(idx - 1),
      dest = toolShot(idx);
    const weight = T.MathUtils.smoothstep(
      step - idx,
      0,
      model.number === 24 && idx === model.phases.length - 1 ? 0.22 : 0.39,
    );
    // Pull back from the last cover screw before the pulley enters from below.
    if (model.number === 22 && idx === 1 && step >= 1.93 && dest) {
      const release = T.MathUtils.smoothstep(step, 1.93, 2);
      dest[0] = T.MathUtils.lerp(dest[0], angle, release);
      dest[1] = T.MathUtils.lerp(dest[1], elevation, release);
      dest[2].lerp(target, release);
      dest[3] = T.MathUtils.lerp(dest[3], frameSize[0], release);
      dest[4] = T.MathUtils.lerp(dest[4], frameSize[1], release);
    }
    if (prev || dest) {
      const normal = [angle, elevation, target.clone(), ...frameSize];
      const a = prev || normal,
        b = dest || normal;
      const diff = b[0] - a[0];
      angle = a[0] + Math.atan2(Math.sin(diff), Math.cos(diff)) * weight;
      elevation = T.MathUtils.lerp(a[1], b[1], weight);
      target.copy(a[2]).lerp(b[2], weight);
      frameSize = [
        T.MathUtils.lerp(a[3], b[3], weight),
        T.MathUtils.lerp(a[4], b[4], weight),
      ];
    }
    if (model.number === 11 && step >= 3) {
      // Keep the socket noses visible but give the grip bodies priority.
      frameSize[0] = Math.max(146, frameSize[0]);
    }
    if (model.number === 12 && step > 5.68) {
      const f = T.MathUtils.smoothstep(step, 5.68, 5.98);
      const delta = 0.16 - angle;
      angle += Math.atan2(Math.sin(delta), Math.cos(delta)) * f;
      elevation = T.MathUtils.lerp(elevation, 0.72, f);
      target.lerp(new V(0, 60, 0), f);
      frameSize = [
        T.MathUtils.lerp(frameSize[0], 143, f),
        T.MathUtils.lerp(frameSize[1], 88, f),
      ];
    }
    followFixing(step);
    project();
    return true;
  }
  function reset() {
    if (model?.wiring) delete model.edge;
    stopOrbit();
    autoCut = section = false;
    el("cut").setAttribute("aria-pressed", false);
    directed = true;
    if (!model) return;
    for (const b of document.querySelectorAll("#options [data-wire]"))
      b.setAttribute("aria-pressed", "false");
    [angle, elevation] = {
      mounts: [1.23, 0.21],
      rollA: [-0.87, 0.2],
      rollB: [-2.24, 0.18],
      hero: [-0.53, 0.48],
      wiring: [-0.15, 1.13],
      compare: [-1.24, -0.49],
      side: [-1, 0.34],
      back: [2.77, 0.4],
      top: [-0.3, 1.17],
      low: [-0.48, -0.62],
      front: [-0.4, 0.32],
    }[model.view] || [-0.4, 0.32];
    if (model.number === 40) {
      angle = model.ids.includes(85) ? 0.32 : 2.82;
      elevation = 0.17;
    }
    selected = null;
    el("selection").textContent = "";
    detailMode = false;
    el("detail").setAttribute("aria-pressed", false);
    paint();
    if (linkStage() >= 0) {
      frameLinks();
      return;
    }
    if (model.wiring) {
      const [az, alt, x, y, z, w, h] = Wiring.shot(model.channel);
      angle = az;
      elevation = alt;
      frameSize = [w, h];
      scale = 1;
      bounds = box(model.ids, false);
      target.set(x, y, z);
      resize();
      return;
    }
    fit(model.ids, true);
    if (
      ([12, 31, 41].includes(model.number) && model.phases.length) ||
      model.number === 40 ||
      model.number === 24 ||
      (model.number === 13 && !model.optional) ||
      (model.number === 21 && model.optional)
    )
      trackShot();
  }
  function fit(ids, exploded = false) {
    if (!ids.length) return;
    frameSize = null;
    bounds = box(ids, exploded);
    bounds.getCenter(target);
    scale = 1;
    resize();
  }
  function resize() {
    if (!renderer || !bounds || !host.clientWidth || !host.clientHeight) return;
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    project();
  }
  function project() {
    if (!bounds || !host.clientHeight || !host.clientWidth) return;
    const ar = host.clientWidth / host.clientHeight;
    camera.position
      .set(
        Math.sin(angle) * Math.cos(elevation),
        Math.sin(elevation),
        Math.cos(angle) * Math.cos(elevation),
      )
      .multiplyScalar(1700)
      .add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    const dim = bounds
      .clone()
      .applyMatrix4(camera.matrixWorldInverse)
      .getSize(new V());
    const h =
      (frameSize
        ? Math.max(frameSize[0] / ar, frameSize[1]) * 0.5
        : Math.max(1, dim.x / ar, dim.y) * 0.55) / scale;
    Object.assign(camera, { top: h, bottom: -h, left: -h * ar, right: h * ar });
    camera.updateProjectionMatrix();
    draw();
  }
  function linkStage() {
    if (model?.number !== 16 || proofing || model.repair || model.service)
      return -1;
    const k = Math.floor(current * model.phases.length);
    return model.phases[k]?.[0].axis === "L" ? k - 2 : -1;
  }
  function frameLinks() {
    selected = null;
    section = autoCut = detailMode = false;
    directed = true;
    el("selection").textContent = "";
    for (const id of ["cut", "detail"])
      el(id).setAttribute("aria-pressed", false);
    angle = linkStage() === 2 ? 0.91 : 0.17;
    elevation = 0.045;
    frameSize = [
      [70, 77],
      [74, 86],
      [67, 82],
    ][linkStage()];
    target.set(0, 0, 0);
    scale = 1;
    project();
  }
  function keeperFrame() {
    angle = Math.PI / 2;
    elevation = 0;
    target.set(569.194, -48.05, 0);
    frameSize = [12, 9.5];
    scale = 1;
    project();
  }
  // As in the Elite manual, mark the two projected edges only in the
  // aligned rear view. The illustrated belt does not set a kit tolerance.
  function keeperMarks(bg) {
    const inspection = touring && active.has(150) && active.has(151);
    if (
      !(
        inspection ||
        (model.number === 24 &&
          !model.repair &&
          current * model.phases.length >= model.phases.length - 0.07)
      ) ||
      section ||
      selected !== null ||
      detailMode ||
      !extras.belt.root.visible ||
      camera.getWorldDirection(new V()).x > -0.99998
    )
      return bg;
    const w = bg ? bg.width : host.clientWidth,
      h = bg ? bg.height : host.clientHeight;
    if (!w || !h) return bg;
    const projectEdge = (z, y) => {
      const p = new V(569.194, y, z).project(camera);
      return [((1 + p.x) * w) / 2, ((1 - p.y) * h) / 2];
    };
    const bottomOfBearing = Math.min(
      ...[150, 151].map(
        (i) => new T.Box3().setFromObject(pieces.get(i), true).min.y,
      ),
    );
    const beltTop = extras.belt.runs.find((r) => r.sign < 0).mesh.geometry
      .boundingBox.max.y;
    const [left, top] = projectEdge(2.32, bottomOfBearing);
    const [right, bottom] = projectEdge(-2.32, beltTop);
    if (bottom - top < 1 || top < 0 || bottom > h - 52 || left < 0 || right > w)
      return bg;
    const out = bg ? document.createElement("canvas") : gapCanvas;
    const d = bg ? 1 : Math.min(devicePixelRatio || 1, 2);
    out.width = w * d;
    out.height = h * d;
    out.hidden = false;
    const ctx = out.getContext("2d");
    ctx.scale(d, d);
    if (bg) ctx.drawImage(bg, 0, 0);
    const label = L("Abstand prüfen|Check clearance|检查间隙");
    out.setAttribute("aria-label", label);
    const size = Math.max(11, Math.min(w / 34, h / 22, 27));
    ctx.lineWidth = Math.min((bottom - top) * 0.34, size * 0.097);
    ctx.shadowColor = "#141b28";
    ctx.shadowBlur = 1.5 * d;
    ctx.strokeStyle = ctx.fillStyle = "#ffcd38";
    ctx.setLineDash([size * 0.42, size * 0.23]);
    ctx.beginPath();
    for (const y of [top, bottom]) {
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    for (const z of [-1.24, 1.24]) {
      const [x, y] = projectEdge(z, beltTop);
      ctx.beginPath();
      ctx.moveTo(x, y + 2);
      ctx.lineTo(x - size * 0.25, y + size * 0.55);
      ctx.lineTo(x + size * 0.25, y + size * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, y + size * 0.48);
      ctx.lineTo(x, y + size * 1.55);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.font = "bold " + size + "px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const x = (left + right) / 2,
      y = bottom + size * 2.7,
      tw = ctx.measureText(label).width + size * 1.4;
    ctx.fillStyle = "#075b85";
    ctx.beginPath();
    ctx.roundRect(x - tw / 2, y - size * 0.85, tw, size * 1.7, size * 0.35);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText(label, x, y);
    return out;
  }
  // Trace the two actual 0.15 mm washers, even when recessed behind the arms.
  function driverMarks(bg) {
    const u = current * model.phases.length;
    if (u < 1 || u >= 2 || !directed || section || detailMode || selected !== null ||
        proofing || model.repair || touring) return bg;
    const t = T.MathUtils.clamp((u - 1.27) / .73, 0, 1);
    const pos = centre(189);
    const w = bg ? bg.width : host.clientWidth, h = bg ? bg.height : host.clientHeight;
    if (!w || !h) return bg;
    const out = bg ? document.createElement("canvas") : armCanvas;
    const d = bg ? 1 : Math.min(devicePixelRatio || 1, 2);
    out.width = w*d;
    out.height = h*d;
    out.hidden = false;
    const ctx = out.getContext("2d");
    ctx.scale(d,d);
    if (bg) ctx.drawImage(bg,0,0);
    ctx.globalAlpha = T.MathUtils.smoothstep(t,0,.14)*(1-T.MathUtils.smoothstep(t,.8,1));
    const screen = (x,y) => {
      const v = pos.clone().add(new V(x,y,0)).project(camera);
      return [(1+v.x)*w/2,(1-v.y)*h/2];
    };
    function ring(r) {
      for (let i=0;i<=64;i++) {
        const a = i*Math.PI/32, pt = screen(r*Math.cos(a),r*Math.sin(a));
        if (i) ctx.lineTo(...pt); else ctx.moveTo(...pt);
      }
      ctx.closePath();
    }
    ctx.beginPath();
    ring(2.75); ring(1.5);
    ctx.fillStyle = "rgba(0,200,228,.52)";
    ctx.fill("evenodd");
    const label = L("Passscheibe nicht verlieren|Do not lose the shim|勿遗失垫片|Non perdere il rasamento|Ne pas perdre la rondelle");
    out.setAttribute("aria-label", label);
    const size = Math.max(11,Math.min(22,w*.032,h*.05));
    ctx.font = "bold "+size+"px Arial";
    const width = ctx.measureText(label).width+size*1.6;
    const x = w/2, y = size*1.65;
    ctx.beginPath();
    ring(3.45+.25*Math.sin(t*Math.PI*4));
    ctx.moveTo(...screen(0,3.45));
    ctx.lineTo(x,y);
    for (const [color,line] of [["white",5],["#006782",2.4]]) {
      ctx.strokeStyle = color; ctx.lineWidth = line; ctx.stroke();
    }
    ctx.fillStyle="#006782";
    ctx.beginPath();
    ctx.roundRect(x-width/2,y-size,width,size*2,size*.5);
    ctx.fill();
    ctx.fillStyle="white";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillText(label,x,y);
    return out;
  }
  function inspectionMarks(bg) {
    const point = model.service && model.inspection === 5 && model.zone != null
      ? model.zone : model.wiring ? model.edge : null;
    if (point != null && !model.wide && !proofing && selected == null) {
      const tag=CablePoints[point], shot=tailId()===174 && tag.micro || tag.shot;
      const pos=new V(...shot.slice(2,5)).project(camera);
      const w=host.clientWidth,h=host.clientHeight,d=Math.min(devicePixelRatio,2);
      armCanvas.width=w*d;armCanvas.height=h*d;armCanvas.hidden=false;
      const c=armCanvas.getContext("2d"); c.scale(d,d);
      c.translate(w*(1+pos.x)/2,h*(1-pos.y)/2);
      c.beginPath(); c.arc(0,0,Math.min(w,h)*.096,0,Math.PI*2);
      c.lineWidth=6;c.strokeStyle="#fff";c.stroke();
      c.lineWidth=3;c.strokeStyle="#ef510b";c.stroke();
      return bg;
    }
    if (model.number === 22 && current * model.phases.length >= 5.3 && selected === null && !proofing && !model.service && !model.repair && !section && directed) {
      // Local section through the pulley boss and blind seat. The shaft
      // remains solid below the recess. Movement is synced to the 3D screw.
      const out=bg ? document.createElement("canvas") : gapCanvas;
      const w=bg ? bg.width : host.clientWidth, h=bg ? bg.height : host.clientHeight;
      const d=bg ? 1 : Math.min(devicePixelRatio || 1,2);
      out.width=w*d; out.height=h*d; out.hidden=false;
      const c=out.getContext("2d");
      c.scale(d,d);
      if(bg) c.drawImage(bg,0,0);
      const u=current*model.phases.length-2, ease=(a,b)=>T.MathUtils.smoothstep(u,a,b);
      const scale=Math.min(w/555,h/365,2.7);
      c.translate(7,7); c.scale(scale,scale);
      c.globalAlpha=ease(3.3,3.51)*(1-ease(6.84,7));
      c.fillStyle="#fbfdff"; c.strokeStyle="#a7bcd2";
      c.beginPath(); c.roundRect(0,0,176,139,11); c.fill(); c.stroke();
      c.font="bold 14px system-ui"; c.textAlign="center"; c.fillStyle="#18344a";
      c.fillText(L("Schnitt · Sackloch|Blind bore · section|盲孔剖面|Sezione · foro cieco|Coupe · trou borgne"),88,20,162);
      c.save(); c.beginPath(); c.rect(9,28,158,102); c.clip();
      function hatch(path,fill,edge,sign) {
        c.fillStyle=fill; c.fill(path); c.save(); c.clip(path);
        c.strokeStyle=edge; c.lineWidth=.85; c.beginPath();
        for(let x=-145;x<310;x+=8){c.moveTo(x,0);c.lineTo(x+sign*135,135)}
        c.stroke(); c.restore(); c.strokeStyle="#354e68"; c.lineWidth=1.4; c.stroke(path);
      }
      const x=88+23*(1-ease(3.42,3.83));
      c.save();c.translate(x,0);
      hatch(new Path2D("M-72 78V48H-21L-17 52V78Z M72 78V48H21L17 52V78Z"),"#526982","#91a6ba",1);
      c.restore();
      const seat=88+3*(ease(5.26,5.43)-2*ease(5.46,5.69)+ease(5.74,5.94));
      c.save();c.translate(seat,0);
      hatch(new Path2D("M-82 80H-18L-12 87V103L-8 107H8L12 103V87L18 80H82V127H-82Z"),"#dae5ef","#91aac4",-1);
      c.strokeStyle="#007cbf"; c.lineWidth=2.4;
      c.stroke(new Path2D("M-18 80L-12 87V103L-8 107H8L12 103V87L18 80"));
      c.restore();
      c.strokeStyle="#2283ba";c.setLineDash([4,3]);c.lineWidth=1.4;
      c.beginPath();c.moveTo(88,29);c.lineTo(88,123);c.stroke();c.setLineDash([]);
      if(u>=4) {
        const y=24+70*ease(4.39,4.94)+12*ease(6.31,6.81);
        c.translate(88,y);
        const metal=c.createLinearGradient(-16,0,16,0);
        metal.addColorStop(0,"#c34708");metal.addColorStop(.42,"#ffa55d");metal.addColorStop(1,"#dd500a");
        const pin=new Path2D("M-15 -58H15V-25L8 -18V-2L6 0H-6L-8 -2V-18L-15 -25Z");
        c.fillStyle=metal;c.fill(pin);c.strokeStyle="#923b0a";c.stroke(pin);
        for(let j=0;j<8;j++){c.beginPath();c.moveTo(-15,-26-j*4);c.lineTo(15,-29-j*4);c.stroke()}
      }
      c.restore();
      return out;
    }
    if (model.number === 14) return driverMarks(bg);
    if (
      model.number === 51 &&
      !model.repair &&
      !touring &&
      !proofing &&
      !classicMode &&
      !section &&
      !detailMode &&
      directed &&
      selected === null
    ) {
      return drawHandCheck({
        u: current * model.phases.length,
        host,
        renderer,
        camera,
        canvas: armCanvas,
        render: renderAssembly,
        runs: extras.belt.runs,
        bg,
      });
    }
    const pull = model.number === 52;
    if (!pull && model.number !== 12) return keeperMarks(bg);
    const u = current * model.phases.length;
    if (
      proofing ||
      !directed ||
      section ||
      detailMode ||
      selected !== null ||
      touring ||
      model.repair ||
      (pull ? u < 4.25 || u >= 6.13 : u >= 0.49)
    )
      return bg;
    const w = bg ? bg.width : host.clientWidth,
      h = bg ? bg.height : host.clientHeight;
    if (!w || !h) return bg;
    const out = bg ? document.createElement("canvas") : armCanvas;
    const d = bg ? 1 : Math.min(devicePixelRatio || 1, 2);
    out.width = w * d;
    out.height = h * d;
    out.hidden = false;
    const ctx = out.getContext("2d");
    ctx.scale(d, d);
    if (bg) ctx.drawImage(bg, 0, 0);
    if (pull) {
      out.setAttribute(
        "aria-label",
        L(
          "Zug halten, bis die vordere Klemmschraube fest ist|Keep pulling until the front clamp screw is tight|保持向后拉力，直至前夹座螺钉拧紧",
        ),
      );
      const amount = T.MathUtils.smoothstep(u, 4.3, 4.88);
      // Follow the boom axis during the move from side view to the rear quarter.
      // Keep the arrow over the exposed tube, clear of the threadlocker inset.
      const close = T.MathUtils.smoothstep(u, 5, 5.32);
      const x = 139 + 14 * amount - 35 * close;
      const y = -37 - 11 * close;
      const project = (x) => {
        const p = new V(x, y, 0).project(camera);
        return new T.Vector2(((1 + p.x) * w) / 2, ((1 - p.y) * h) / 2);
      };
      const start = project(x),
        end = project(x + 51 - 24 * close);
      const delta = end.sub(start);
      const length = delta.length(),
        r = length * 0.16;
      ctx.translate(start.x, start.y);
      ctx.rotate(Math.atan2(delta.y, delta.x));
      ctx.globalAlpha =
        T.MathUtils.smoothstep(u, 4.25, 4.32) *
        (1 - T.MathUtils.smoothstep(u, 6, 6.13));
      ctx.lineJoin = ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(length, 0);
      ctx.moveTo(length - r, -r * 0.72);
      ctx.lineTo(length, 0);
      ctx.lineTo(length - r, r * 0.72);
      for (const [color, width] of [
        ["white", 0.64],
        ["#162438", 0.36],
      ]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = r * width;
        ctx.stroke();
      }
      return out;
    }
    const size = bg
      ? Math.min(w / 24, h / 15)
      : Math.max(11, Math.min(26, w / 34, h / 23));
    const arm = pieces.get(gripSide === 1 ? 242 : 241);
    const tab = L("Lasche|Grip tab|桨夹凸耳");
    const pocket =
      (gripSide === 1 ? "A · " : "B · ") + L("Ausfräsung|Recess|铣槽");
    out.setAttribute("aria-label", tab + " · " + pocket);
    ctx.globalAlpha = 1 - T.MathUtils.smoothstep(u, 0.36, 0.49);
    ctx.font = "bold " + size + "px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Anchor on the actual mating faces, clear of the two bores.
    for (const [label, point, offset, dir] of [
      [tab, new V(16.96 * gripSide, 58, 10.25 * gripSide), -0.085, 1],
      [
        pocket,
        new V(20.26 * gripSide, 62.45, 10.55 * gripSide)
          .add(arm.position)
          .sub(arm.userData.origin),
        0.11,
        -1,
      ],
    ]) {
      const p = point.project(camera),
        x = ((1 + p.x) * w) / 2,
        y = ((1 - p.y) * h) / 2;
      const tw = ctx.measureText(label).width + size * 1.25;
      const tx = T.MathUtils.clamp(x + offset * w, tw / 2 + 5, w - tw / 2 - 5);
      const ty = h * (dir === 1 ? 0.7 : 0.305);
      for (const [stroke, lw] of [
        ["#fff", 0.24],
        ["#104969", 0.11],
      ]) {
        ctx.lineWidth = size * lw;
        ctx.strokeStyle = stroke;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, ty - (ty - y) * 0.48);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
      ctx.fillStyle = "#104969";
      ctx.beginPath();
      ctx.roundRect(tx - tw / 2, ty - size * 0.85, tw, size * 1.7, size * 0.32);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillText(label, tx, ty);
      ctx.beginPath();
      ctx.arc(x, y, size * 0.23, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
    }
    return out;
  }
  function draw() {
    armCanvas.hidden = true;
    gapCanvas.hidden = true;
    if (!renderer || !model) return;
    const clampStep = model.number === 15 && !model.service && !model.repair ? current * model.phases.length : 0;
    const pull = T.MathUtils.smoothstep(clampStep,7.31,7.91) - T.MathUtils.smoothstep(clampStep,8.45,8.95);
    const inv = pieces.get(228).userData.rest.clone().invert();
    clampScrew.position.set(-19.5,-1.5,-3-10*pull).applyQuaternion(inv);
    clampScrew.quaternion.copy(inv);
    clampScrew.rotateX(Math.PI);
    clampScrew.rotateZ(8*Math.PI*Math.min(1,pull*1.65));
    const clampWork = clampStep >= 7 && clampStep < 9;
    clampScrew.material.color.set(clampWork ? 0xff6519 : 0xaab8c9);
    clampScrew.material.transparent = pieces.get(228).material.transparent;
    clampScrew.material.opacity = pieces.get(228).material.opacity;
    clampScrew.material.depthWrite = !clampScrew.material.transparent;
    const stageLink = linkStage();
    bench.cv.hidden = true;
    horns.cv.hidden = true;
    if (stageLink >= 0 && selected === null) {
      guide.hidden =
        Wiring.overlay.hidden =
        races.canvas.hidden =
        tail.label.hidden =
          true;
      doseLens(camera, null, 0);
      bench.update(stageLink, current * model.phases.length - stageLink - 2);
      renderer.clippingPlanes = [];
      renderer.render(bench.scene, camera);
      bench.draw(camera);
      return;
    }
    const spec = plan();
    const normal = new V();
    if (spec) normal.setComponent(spec[5] ?? 2, -(spec[6] ?? 1));
    const rodSection =
      model.number === 25 &&
      !model.repair &&
      selected === null &&
      current * model.phases.length >= .9 &&
      current * model.phases.length < 5.13;
    if (rodSection || (model.number === 25 && section)) {
      const axis = direction(170, "D");
      normal.set(0, 0, 1).addScaledVector(axis, -axis.z).normalize();
    }
    renderer.clippingPlanes =
      section || rodSection
        ? [
            clip.setFromNormalAndCoplanarPoint(
              spec ? normal : camera.getWorldDirection(new V()),
              model.number === 25
                ? pieces.get(170).position
                : spec
                  ? new V(...spec.slice(0, 3))
                  : box(model.ids, false).getCenter(new V()),
            ),
          ]
        : [];
    tail.show(model, current, selected, proofing, section);
    if (
      model.number === 26 &&
      !model.repair &&
      !section &&
      selected === null &&
      ((proofing && current === 1) ||
        (directed &&
          current * model.phases.length > 11.2 &&
          current * model.phases.length < 12.08))
    ) {
      // Look straight into the actual slot without the far end, socket or fin
      // obscuring the guide. The entire linkage remains in the assembly.
      clip.set(new V(-1, 0, 0), 308.65);
      renderer.clippingPlanes = [clip, new T.Plane(new V(1, 0, 0), -301.02)];
    }
    const fitting = [57, 59].includes(model.number) && !model.repair;
    for (const blade of displayBlades.children) {
      const { main, home } = blade.userData;
      const u = current * model.phases.length - (main ? 1 : 0);
      const mountedMain = main && [58, 59].includes(model.number);
      blade.visible =
        mountedMain ||
        (model.number !== 58 &&
          (!fitting || (main === (model.number === 57) && u >= 0)));
      if (model.service) blade.visible = ![5, 6].includes(model.inspection);
      blade.position.copy(home);
      if (fitting && !mountedMain)
        blade.translateX(
          (main ? 22 : 14) * (1 - T.MathUtils.smoothstep(u, 0, 1)),
        );
    }
    displayBlades.visible =
      !!model.service ||
      ((fitting || model.number === 58) &&
        !classicMode &&
        !proofing &&
        selected === null) ||
      (model.number === 1 &&
        !model.service &&
        !classicMode &&
        !section &&
        selected === null &&
        bladesVisible);
    extras.update(model, current, selected, classicMode, proofing, active);
    placeFixings();
    horns.update(model, current, selected, proofing);
    if (!proofing && selected === null && !section && directed)
      horns.measure(camera);
    caps.visible =
      !!((section || rodSection) && spec) ||
      renderer.clippingPlanes.length === 2;
    if (caps.visible) showCaps();
    if (!proofing) inspectionMarks();
    if (classicMode && !section && !tail.root.visible)
      ink.render(
        scene,
        camera,
        pieces,
        null,
        (i) => (selected !== null && isSelected(i) ? 3 : active.has(i) ? 2 : 1),
        false,
        [
          { root: extras.root },
          { root: horns.root },
          ...pieces.get(243).children.map((root) => ({ root })),
        ],
      );
    else if (touring) drawInspection();
    else renderAssembly();
    Wiring.draw(
      model.wiring && model.channel === 0 && selected === null && !proofing,
      centre,
      camera,
    );
    if (!proofing)
      races.draw(model, pieces, camera, current, section, selected);
    const stage = Math.floor(current * model.phases.length);
    guide.hidden =
      proofing ||
      model.repair ||
      model.service ||
      section ||
      selected !== null ||
      detailMode ||
      !(
        (model.number === 51 && stage >= 2 && classicMode) ||
        (model.number === 52 && stage === 7)
      );
    if (!guide.hidden) {
      const key = [model.number, stage, language()].join("/");
      if (guide.dataset.stage !== key) {
        guide.innerHTML = beltDiagram(model.number, stage);
        guide.dataset.stage = key;
      }
    }
    const currentAxis =
      model.phases[
        Math.min(
          model.phases.length - 1,
          Math.floor(current * model.phases.length),
        )
      ]?.[0]?.axis;
    const applicator =
      doseId === 176 && [42,45].includes(model.number) ? extras.studs[model.number === 45 ? 1 : 0] :
      clampWork && doseId === 228 ? clampScrew : model.number === 47
        ? doseId === 84
          ? extras.button.children[currentAxis === "W" ? 0 : 4]
          : null
        : model.number === 26 && doseId === 166
          ? extras.extraFixings.entries.find((e) => e.when === 166)?.item
          : currentAxis === "v"
            ? extras.extraFixings.entries.find((e) => e.id === 221).item
            : currentAxis === "H"
              ? extras.extraFixings.entries.find(
                  (e) =>
                    e.when === doseId &&
                    e.item.visible &&
                    (doseId !== 271 || (model.number === 45) === e.pt.z < 0),
                )?.item
              : pieces.get(doseId);
    const rail = (model.number === 42 || model.number === 45) && doseId === 40;
    const dosing = currentBolt && slot(current * model.phases.length);
    const pinion = model.number === 36 && doseId === 45 && current * model.phases.length >= 5;
    const fastener = pinion ? extras.setBolt : currentBolt || applicator;
    const type = partTypes[fastener?.userData.id];
    const doseSpec = pinion || doseId === 176 ? fastener.name + " mm"
      : !fastener?.userData.illustratedDiameter && /^M[0-9.]+ × [0-9]+/.test(labels[type] || "")
        ? decimal(screwName(type)) : "";
    doseLens(
      camera,
      proofing ||
        touring ||
        selected !== null ||
        section ||
        classicMode ||
        !host.clientWidth
        ? null
        : fastener,
      dosePhase,
      doseSpec,
      rail ? "Loctite · POM" : "Loctite 243",
      dosing ? (dosing.index+1) + " / " + dosing.bolts.length : "",
    );
  }
  function isSelected(i) {
    return selected === i || (selected === 142 && [143, 144].includes(i));
  }
  const contextMaterial = new T.MeshBasicMaterial({
    color: 0x53677f,
    opacity: 0.036,
    transparent: true,
    depthWrite: false,
  });
  // Limit cutaway views to the working assembly and its support. Mask both
  // STEP occurrences and supplemental parts for this draw only, so scrubbing,
  // picking and later assembly operations retain the complete installed state.
  // Include generated fasteners, thread meshes, mirrored links and servo horns
  // in the same background layer as the frame for every cable channel.
  const cableContext = contextMaterial.clone();
  cableContext.opacity = .019;
  function renderCables(view) {
    const focus = new Set([...extras.wiringParts, ...extras.leads.map(l => l.g)]);
    for (const id of [42, 243]) focus.add(pieces.get(id));
    const servos = new Set([263, 24, 265, 85, 174].map(id => pieces.get(id)));
    return renderFocus(view, focus, servos, cableContext);
  }
  // A focus root keeps its complete assembly. A surface keeps only its own
  // calibrated opacity, so attached threads cannot float in front of it.
  function renderFocus(view, focus, surfaces, background) {
    const faded = [];
    function visit(node) {
      if (!node.visible || focus.has(node)) return;
      if (node.isMesh && !surfaces.has(node)) {
        faded.push([node, node.material]);
        node.material = background;
      }
      for (const child of node.children) visit(child);
    }
    try {
      visit(scene);
      renderer.render(scene, view);
    } finally {
      for (const [node, material] of faded) node.material = material;
    }
  }
  // Main gear, lower belt pulley, hub, flanges and cross bolt.
  const mainDriveIds = new Set(range("71-83 240"));
  function renderAssembly(view = camera) {
    const n = model.number,
      u = current * model.phases.length;
    if (model.wiring && !model.service && !model.repair &&
        !proofing && selected === null && !section) return renderCables(view);
    if (proofing || model.service || model.repair || selected !== null)
      return renderer.render(scene, view);
    const meshCheck = n === 56 && (u < 1 || u >= 2);
    const tailLink = (n === 55 && u < 1) || (n === 52 && u >= 8 && u < 9);
    const skidMount = n === 46 && u < 2;
    if (meshCheck || tailLink || skidMount) {
      const focus = new Set(), surfaces = new Set();
      if (meshCheck) {
        focus.add(extras.motor);
        focus.add(extras.belt.root);
        for (const id of mainDriveIds) focus.add(pieces.get(id));
        for (const {id, item} of extras.extraFixings.entries)
          if (mainDriveIds.has(id)) focus.add(item);
        focus.add(extras.extraFixings.driveNut);
        for (const id of [28, 43, 44]) surfaces.add(pieces.get(id));
      } else if (tailLink) {
        focus.add(extras.microBall.parent);
        focus.add(horns.tailNut);
        for (const id of [85, 174, 86, 172, 167, 169, 170]) focus.add(pieces.get(id));
        if (n === 52) focus.add(pieces.get(146));
      } else {
        for (const id of [244, 245, 246, 247, 248]) focus.add(pieces.get(id));
        for (const id of [84, 173]) surfaces.add(pieces.get(id));
        for (const {id, item} of extras.extraFixings.entries)
          if (id >= 244 && id <= 248) focus.add(item);
      }
      return renderFocus(view, focus, surfaces, cableContext);
    }
    const clamps = n === 52 && u >= 5.18 && u < 7;
    const latch = n === 47 && u >= 2 && (u < 7.25 || u >= 7.84);
    // Keep the same isolated drive through both fasteners and the pullback.
    // Added hardware lives outside the CAD hierarchy and needs its own mask.
    const fastening = n === 52 && u >= 2 && u < 4.2;
    const belt = n === 51 || (n === 52 && (u < 1 || (u >= 7 && u < 8)));
    if (!latch && !belt && !fastening && !clamps)
      return renderer.render(scene, view);

    const keep = new Set(
      clamps
        ? []
        : latch
          ? [extras.button, extras.bay]
          : fastening
            ? [extras.belt.root]
            : [extras.belt.root, ...extras.rollerParts.map((r) => r.o)],
    );
    if (belt || fastening) {
      for (const { id, item } of extras.extraFixings.entries) {
        if (
          n === 51
            ? [140, 141, 165, 166].includes(id)
            : fastening
              ? id === 240
              : [80, 83, 240].includes(id)
        )
          keep.add(item);
      }
      if (n === 52) keep.add(extras.extraFixings.driveNut);
    }
    // Ghost installed surroundings as one neutral layer, including generated
    // screws, servo horns and links. Never mutate shared production materials.
    const surfaces = new Set();
    for (const i of model.ids) {
      const part = pieces.get(i);
      let retain;
      if (latch) {
        retain = i === 84 || i === 249 || (u >= 7 && i === 39);
      } else if (clamps) {
        retain = [34, 49, 50, 57, 58, 84, 146, 173].includes(i);
      } else if (fastening) {
        const gear = i >= 71 && i <= 82 && i !== 80;
        retain = gear || i === 240 || i <= 4;
      } else {
        const frame = [0, 28, 34, 49, 50, 63, 66, 84, 173, 271].includes(i);
        const guide = i >= 252 && i <= 255;
        const tail = i === 146 || (n === 51 && i >= 87 && i <= 166 && i !== 147);
        const drive = n === 52 && mainDriveIds.has(i);
        retain = frame || guide || tail || drive;
      }
      if (retain) (part.material.opacity < 0.5 ? surfaces : keep).add(part);
    }
    return renderFocus(view, keep, surfaces, n === 52 ? contextMaterial : cableContext);
  }
  function paint() {
    if (!model) return;
    for (const i of model.ids) {
      const o = pieces.get(i),
        m = o.material,
        chosen = selected === null ? active.has(i) : isSelected(i);
      o.visible =
        proofing ||
        ([13, 21].includes(model.number) && !!model.optional) ||
        !o.userData.pending ||
        selected === i;
      m.color.copy(o.userData.base);
      m.emissive.set(0);
      if (touring) {
        m.transparent = false;
        m.opacity = 1;
        m.depthWrite = true;
        continue;
      }
      if (model.wiring && selected === null &&
          !proofing && !model.service && !model.repair && !section) {
        const servo = i !== 42 && !!harnessColour[i];
        const source = model.wiring && (model.channel < 2 || Wiring.ids()[model.channel] === i);
        const solid = i === 42 || i === 243;
        m.transparent = !solid;
        m.opacity = solid ? 1 : servo ? (source ? .38 : .05) : .019;
        m.depthWrite = solid;
        continue;
      }
      if (model.number === 53 && !model.service && !model.repair && selected === null) {
        // Keep the chassis and ESC in their normal finishes. The tray is the target.
        m.transparent = false;
        m.depthWrite = true;
        m.opacity = 1;
        if (i === 35 && current < .77) {
          m.color.set(0xff781e);
          m.emissive.set(0xff740a);
        }
        continue;
      }
      if (
        chosen &&
        (selected !== null || current < 1 || touring || detailMode)
      ) {
        if (selected === null && [166, 185, 208].includes(i)) {
          m.emissive.set(i === 166 ? 0x1b0823 : 0x05080b);
        } else if (m.map) {
          if (i !== 280 || selected !== null)
            m.emissive.set(selected !== null ? 0x00a4cc : 0xcc4e13);
        } else m.color.set(selected !== null ? 0x00acdf : 0xff641b);
      }
      if (selected === null && ([183, 203, 126, 130, 189, 222].includes(i) || (model.number === 22 && i === 88) || (model.number === 24 && i === 162))) {
        m.color.set(0x0070dc);
        m.emissive.set(0x002b72);
      }
      if (model.number === 36 && current*model.phases.length >= 4 && !proofing && selected === null && [28,43,45,46].includes(i)) {
        m.transparent=true; m.opacity=.13; m.depthWrite=false;
        continue;
      }
      const guidePair = model.number === 55 && selected === 147 && i === 170;
      const ghost =
        !guidePair && (touring || selected !== null || detailMode) && !chosen;
      m.transparent = ghost;
      m.opacity = ghost ? (touring ? 0.115 : 0.16) : 1;
      m.depthWrite = !ghost;
      if (
        !proofing &&
        selected === null &&
        !classicMode &&
        !model.repair &&
        ((model.number === 54 && [84, 173].includes(i)) ||
          ([51, 52].includes(model.number) &&
            current * model.phases.length < 9 &&
            [84, 173].includes(i)))
      ) {
        m.transparent = true;
        m.opacity = [51, 52].includes(model.number)
          ? i === 146
            ? 0.1
            : 0.055
          : 0.16;
        m.depthWrite = false;
      }
      if (selected === null && !model.repair && !model.service) {
        const u = current * model.phases.length;
        const dim = (opacity) => {
          m.transparent = opacity < 1;
          m.opacity = opacity;
          m.depthWrite = opacity >= 1;
        };
        if (model.number === 46 && u < 2 && [84,173].includes(i) && !proofing) dim(.22);
        if (model.number === 40 && u >= 2 && u < 3.99 && [85,174].includes(i) && !proofing) dim(.36);
        if (model.number === 56 && !proofing && (u < 1 || u >= 2) && !mainDriveIds.has(i))
          dim([28, 43, 44].includes(i) ? 0.14 : 0.026);
        if (model.number === 55 && !proofing) {
          if (u < 1 && ![85, 174, 86, 172, 167, 169, 170].includes(i))
            dim(0.055);

          if (u >= 3 && [91, 93, 96, 167, 168, 169, 170, 171].includes(i))
            m.color.set(0xff641b);
        }
        if (model.number === 47) {
          if (u >= 3 && u < 5.22 && i !== 84) dim(0.028);
          if (u >= 7.84)
            dim(
              T.MathUtils.lerp(
                i === 249 ? 0.24 : 0.036,
                1,
                T.MathUtils.smoothstep(u, 8.74, 8.96),
              ),
            );
          if (i === 173 || i === 84) {
            m.color.copy(o.userData.base);
            m.emissive.set(0);
          }
        }
        if (
          model.number === 26 &&
          u >= 8 &&
          u < 10 &&
          i >= 89 &&
          i <= 145 &&
          ![142, 143, 144].includes(i)
        )
          dim(0.075);

        if (
          model.number === 41 &&
          model.ids.includes(174) &&
          i === 174 &&
          selected === null
        )
          m.color.copy(o.userData.base);
        if (
          !proofing &&
          !classicMode &&
          (model.number === 51 || model.number === 52)
        ) {
          const drive = model.number === 52;
          const route = !drive || u < 1 || (u >= 7 && u < 8);
          if (drive && u >= 2 && u < 4 && i === 240) {
            m.color.copy(o.userData.base);
            m.emissive.set(0);
          } else if (drive && i >= 71 && i <= 83) {
            // Only the large 110T gear fades. Keep the pulley, hub and flanges solid.
            m.color.copy(o.userData.base);
            dim(
              i === 78 && route
                ? 1 - 0.92 * T.MathUtils.smoothstep(u, 0.36, 0.64)
                : 1,
            );
          } else if (route) {
            const roller = i === 252 || i === 253;

            // Keep the sliding tube solid until it reaches the clamps.
            // Expose the runs only for the routing and twist checks.
            if (!drive && i >= 87 && i <= 171) {
              m.color.copy(o.userData.base);
              m.emissive.set(0);
              const inside =
                T.MathUtils.smoothstep(u, 1, 1.26) -
                T.MathUtils.smoothstep(u, 3.5, 3.69);
              dim(
                i === 146 ? 1 - 0.87 * inside : i >= 167 ? 1 - 0.8 * inside : 1,
              );
            } else if (!drive && [49, 50].includes(i)) {
              m.color.copy(o.userData.base);
              dim(0.035 + 0.37 * (1 - T.MathUtils.smoothstep(u, 0.9, 1.23)));
            } else if (roller || i === 254 || i === 255) {
              // The lower MR62s follow the roller finish. Keep the upper pair
              // equally solid and distinguish both races from the orange rims.
              m.color.set(roller ? 0xff721a : 0xb8c9de);
              m.emissive.set(0);
              dim(1);
            } else if (drive && i === 240) dim(1);
            else {
              m.color.copy(o.userData.base);
              dim(i === 146 ? 0.16 : i >= 167 && i <= 171 ? 0.23 : 0.035);
            }
          } else if (
            drive &&
            u >= 2 &&
            u < 4 &&
            ![240, 0, 1, 2, 3, 4].includes(i)
          )
            dim(0.035);
          else if (drive && u >= 4 && u < 7) {
            if ([84, 173].includes(i))
              dim(i === 84 ? 1 - 0.79 * T.MathUtils.smoothstep(u, 5, 5.24) : 1);
            // Look into the screw heads from the same side as the pull.
            if (u >= 5 && ![57, 58].includes(i)) {
              const fade = T.MathUtils.smoothstep(u, 5, 5.3);
              const level = [49, 50].includes(i)
                ? 0.21
                : i === 34
                  ? 0.11
                  : i === 146
                    ? 0.088
                    : i === 173
                      ? 0.28
                      : i === 84
                        ? 0.03
                        : 0.035;
              dim(T.MathUtils.lerp(m.opacity, level, fade));
            }
            if ([146, 49, 50].includes(i)) {
              m.color.copy(o.userData.base);
              m.emissive.set(0);
            }
          } else if (
            drive &&
            u >= 8 &&
            u < 9 &&
            ![85, 174, 86, 172, 167, 169, 170, 146].includes(i)
          )
            dim(0.07);
          else if (drive && u >= 1 && u < 2) {
            if (active.has(i) && i !== 240) m.color.copy(o.userData.base);
            if ([84, 173].includes(i)) dim(0.68);
          }
        }
      }
    }
  }
  // Articulations are evaluated from the home transform on every frame.
  // Rotations follow the measured TRON 3.8 pivot centres in assembly coordinates.
  function articulate(n, u) {
    if (n === 22) u -= 2;
    if (n === 24 && !model.optional) u += 4;
    const ease = (lo, hi) => T.MathUtils.smoothstep(u, lo, hi);
    const rotate = (ids, origin, axis, angle, offset = new V()) => {
      const r = new T.Quaternion().setFromAxisAngle(axis, angle);
      for (const id of ids) {
        const o = pieces.get(id);
        o.position
          .copy(o.userData.origin)
          .sub(origin)
          .applyQuaternion(r)
          .add(origin)
          .add(offset);
        o.quaternion.copy(o.userData.rest).premultiply(r);
      }
    };
    
    if (n === 53) {
      const lift = (46 - 15*ease(.64,.98)) * (1-ease(1.08,1.72));
      for (const id of [42,243]) {
        const part = pieces.get(id);
        part.position.copy(part.userData.origin);
        part.position.y += lift;
      }
    }
    if (n === 33 && !proofing) {
      for (const [id,k,sign] of [[9,4,1],[12,6,-1]]) {
        if (u < k || u >= k+1) continue;
        const o = pieces.get(id);
        o.position.copy(o.userData.origin);
        o.position.z += sign*16*(1-ease(k+.46,k+.95));
      }
    }
    if (n === 46 && u < 1) {
      const holder = pieces.get(244);
      holder.position.z = holder.userData.origin.z + 10*(1-ease(.12,.91));
    }
    // Depict the slotted mount moving as a unit. This mesh pose is not a setup dimension.
    if ((n === 1 || n >= 56) && model.ids.includes(28)) {
      const slide = n === 56 ? ease(0.36, 0.86) : 1;
      for (const id of [28, 29, 30, 43, 44, 45, 46]) {
        const o = pieces.get(id);
        o.position.x = o.userData.origin.x + 1.6 * slide;
      }
    }
    if (n === 56 && !proofing && (u < 1 || u >= 2)) {
      for (const id of [29, 30]) {
        const o = pieces.get(id);
        const q = 1 - ease(id === 29 ? 1.12 : 1.38, id === 29 ? 1.38 : 1.7);
        o.position
          .copy(o.userData.origin)
          .addScaledVector(direction(id, "S"), q * 0.52);
        o.position.x += 1.6 * ease(0.36, 0.86);
        o.quaternion.copy(o.userData.rest);
        o.rotateOnWorldAxis(direction(id, "S"), q * Math.PI * 2);
      }
    }
    if (n === 17) {
      const bearing = pieces.get(109);
      bearing.position.copy(bearing.userData.origin);
      bearing.position.y += 17 * (1 - ease(0.04, 0.48));
      bearing.position.z += 10 * (1 - ease(0.55, 0.94));
    }
    if (n === 12 && !proofing && u <= 1) {
      // Keep the pocket clear while its orientation is being identified.
      for (const id of [241, 242]) {
        const arm = pieces.get(id);
        arm.position
          .copy(arm.userData.origin)
          .addScaledVector(motion.get(id).delta, 1 - ease(0.34, 0.84));
      }
    }
    if (n === 25 || n === 26) tail.pose(model, u, proofing);
    if (n === 14 && u >= 3 && u < 4 && motion.has(240)) {
      const shaft = pieces.get(240);
      shaft.position.copy(shaft.userData.origin).addScaledVector(motion.get(240).delta, 1 - ease(3.29, 3.96));
    }
    if (n === 14 && u >= 4 && u < 5 && motion.has(217)) {
      const nut = pieces.get(217);
      nut.userData.pending = u < 4.51;
      nut.position
        .copy(nut.userData.origin)
        .addScaledVector(motion.get(217).delta, 1 - ease(4.63, 4.95));
    }
    if (n === 17 && u >= 9) {
      for (const i of [113, 114]) {
        const pin = pieces.get(i),
          spin = 1 - ease(9.49, 9.98);
        pin.position
          .copy(pin.userData.origin)
          .addScaledVector(
            motion.get(i).delta,
            (6.95 * (1 - ease(9.13, 9.49)) + 2.05 * spin) / 9,
          );
        pin.rotateZ(-2 * Math.PI * spin * 5);
      }
    }
    if (n === 24) {
      const rollerTime = u - 4;
      if (!model.optional) {
        // Bench assembly. The screw points toward +Z. Slide each part over
        // the exposed tip, then turn only the screw into the aluminium post.
        const keeper = rollerTime;
        const move = (a,b) => T.MathUtils.smoothstep(keeper,a,b);
        const height = 32*(1-move(8.34,8.92));
        const approach = -1.5*(1-move(8.88,9));
        const drive = move(7.51,7.96);
        const stack = -6*(1-drive);
        for (const [id,start,gap] of [[154,4,0],[151,4.43,13],[162,5,10],[150,6,9],[149,7,0]]) {
          const part = pieces.get(id);
          part.userData.pending = keeper < start;
          part.position.copy(part.userData.origin);
          part.position.y += height;
          part.position.z += approach + (id === 149 ? 0 : stack + gap*(1-move(start+.04,Math.floor(start)+.94)));
          part.quaternion.copy(part.userData.rest);
          if (id === 154) part.rotateOnWorldAxis(new V(0,0,1),Math.PI*16*(1-drive));
        }
      }
      const lift = model.optional ? 1-ease(6,7) : ease(4.59,4.96)-ease(6.14,6.95);
      for (const id of [156,157,158,159,160,161]) {
        const part = pieces.get(id);
        if (!model.optional) {
          part.position.copy(part.userData.origin);
          part.userData.pending = false;
          if (rollerTime >= .59 && rollerTime < 1 || rollerTime >= 2 && rollerTime < 3) active.add(id);
        }
        part.position.y += 20 * lift;
      }
      if (!model.optional && rollerTime < 3) {
        const bolt = pieces.get(122);
        bolt.position.copy(bolt.userData.origin);
        bolt.quaternion.copy(bolt.userData.rest);
        bolt.position.z += 3*ease(4.04,4.27)+20*ease(4.27,4.58);
        bolt.rotateZ(10*Math.PI*ease(4.04,4.27));
        bolt.userData.pending = rollerTime >= .59;
        if (rollerTime >= 0 && rollerTime < .59) active.add(122);
      }
    }
    if (n === 30 && !model.optional) {
      for (const [j, id] of [69, 70].entries()) {
        const o = pieces.get(id);
        o.position.copy(o.userData.origin);
        o.quaternion.copy(o.userData.rest);
        if (u >= j && u < j + 1) {
          LinkBench.turn(o, u - j, 16);
          active.add(id);
        }
      }
    }
    if (n === 30 && model.optional) {
      if (proofing) pieces.get(66).position.y += 21 * (1 - ease(6, 7));
      if (u >= 1 && u < 3) active.clear();
      const height = 21 * (1 - ease(5, 6));
      for (const i of [252, 253, 254, 255]) {
        const o = pieces.get(i);
        if (i < 254) o.position.copy(o.userData.origin);
        o.position.y += height;
        if (u >= 5 && u < 6) active.add(i);
      }
    }
    if (n === 38) {
      // Keep the loose bracket on the bench until both aileron servos are
      // secured. Move every mounted component with it, then lower together.
      const offset = new V(
        72 * (1 - ease(6.19, 6.72)),
        12 * (ease(6, 6.18) - ease(6.72, 7)),
        0,
      );
      const plate = pieces.get(15);
      plate.userData.pending = false;
      plate.position.copy(plate.userData.origin);
      for (const id of [15, 16, 17, 18, 263, 268, 258]) {
        pieces.get(id).position.add(offset);
        if (u >= 6 && u < 7) active.add(id);
      }
    }
    if (n === 47) {
      const tray = pieces.get(249);
      tray.position
        .copy(tray.userData.origin)
        .addScaledVector(
          direction(249, "R"),
          -185 * (1 - ease(7.3, 7.95)) -
            0.06 * (ease(8.47, 8.65) - ease(8.65, 8.9)),
        );
      if (u < 2 || (u >= 7 && u < 8)) active.add(249);
    }
    if (n === 31) pieces.get(268).userData.pending = u < 2;
    if (n === 41 && model.ids.includes(86)) {
      const horn = pieces.get(172);
      horn.userData.pending = false;
      horn.position.y = horn.userData.origin.y + 73 * (1 - ease(2, 2.39));
      horn.position.z = horn.userData.origin.z + 24 * (1 - ease(2.4, 3));
      pieces.get(86).position.y += horn.position.y - horn.userData.origin.y;
      pieces.get(86).position.z += horn.position.z - horn.userData.origin.z;
    }
    if (n === 45 && u < 2) {
      for (const id of model.phases[2][0].ids)
        pieces.get(id).userData.pending = false;
    }
    if (n === 51 || n === 52) {
      const shift =
        n === 51
          ? pages[51].phases[0][0].distance * (1 - ease(0, 1))
          : -3 * (ease(0, 0.78) - ease(4.3, 4.88));
      const rear = range("89-91 96-107 123-131 134-139 142-145");
      for (const id of pages[51].phases[0][0].ids) {
        const o = pieces.get(id);
        o.position.copy(o.userData.origin);
        o.position.x += shift;
      }
      const travel = n === 51 ? handCheckTurns(u) : 4 * ease(7.1, 7.93);
      rotate(
        rear,
        new V(570, -55.5, -36),
        new V(0, 0, -1),
        2 * Math.PI * travel,
        new V(shift, 0, 0),
      );
      if (model.ids.includes(167)) {
        const clear = socketOffset(
          model.micro,
          n === 51 ? 1 : 1 - ease(8.22, 8.94),
        );
        pieces.get(167).userData.pending = false;
        for (const i of [167, 169]) pieces.get(i).position.z += clear;
        pieces.get(170).userData.clearSocket(clear);
      }
    }
    if (n === 21 && !model.optional) {
      const a = 0.44 * (ease(0, 0.23) - ease(1.05, 1.88));
      const slide = new V(0, 0, 55 * (1 - ease(0.23, 0.98)));
      const ctr = pieces.get(89).userData.origin;
      const spindle = direction(101, "T");
      for (const id of [102, 105]) {
        const o = pieces.get(id),
          hinge = o.userData.origin.clone();
        hinge.z = pieces.get(103).userData.origin.z;
        const swing =
          (id === 102 ? -1 : 1) * 0.062 * (ease(0, 0.23) - ease(1.17, 1.88));
        const r = new T.Quaternion().setFromAxisAngle(new V(0, 0, 1), -a);
        rotate([id], hinge, spindle, swing);
        o.position.sub(ctr).applyQuaternion(r).add(ctr).add(slide);
        o.quaternion.premultiply(r);
      }
      rotate(
        [91, 92, 93, 94, 95, 96, 103, 104, 106, 107],
        ctr,
        new V(0, 0, 1),
        -a,
        slide,
      );
    }
    // Index the rotating assembly so the radial seat faces up. Keep the
    // stationary slider race in the fork. Use the same clocking on the next sheets.
    if ([22,23,24].includes(n) && !model.optional) {
      const pivot = new V(570,-55.5,0), z = new V(0,0,1);
      const bore = direction(90,"s");
      const up = Math.atan2(bore.x,bore.y);
      const fitting = n === 22 && !proofing;
      const align = fitting ? .54 * (1-ease(3.42,3.83)) : 0;
      rotate([142,143,144],pivot,z,up+align);
      const screw = pieces.get(90);
      rotate([90],pivot,z,up);
      if (fitting) {
        screw.userData.pending = u < 4;
        screw.position.y += 10*(1-ease(4.39,4.94)) + .74*(1-ease(6.31,6.81));
        screw.rotateOnWorldAxis(new V(0,1,0),-Math.PI*(6*ease(4.68,4.94)+3*ease(6.31,6.81)));
        if (u >= 4) active.add(90);
        if (u >= 5 && u < 6) active.add(89);
      }
      const rock = fitting ? .07*(ease(5.26,5.43)-2*ease(5.46,5.69)+ease(5.74,5.94)) : 0;
      rotate(pages[22].phases[3][0].ids.filter(i=>i!==93),pivot,z,up+rock);
    }
    if (n === 22) {
      // The pressed pulley and shim enter together, without the belt.
      for (const id of [142, 143, 144, 88]) {
        const o = pieces.get(id);
        o.position.y = o.userData.origin.y - 23 * (1 - ease(0.48, 1));
        if (id === 88) o.position.z += Math.sign(o.userData.origin.z - pieces.get(142).userData.origin.z)*9*(1-ease(.05,.43));
      }
      const pivot = pieces.get(112).userData.origin;
      const pin = pieces.get(113).userData.origin.clone().sub(pivot);
      const opening = 0.92,
        angle = opening * (ease(0, 0.63) - ease(2, 2.93));
      const stroke = (a) => pin.x * Math.sin(a) + pin.z * (1 - Math.cos(a));
      const remaining = 1 - ease(1, 2);
      const axial =
        stroke(u < 1 ? opening : angle) +
        (35 - stroke(opening)) * remaining +
        0.01 * (1 - ease(2.96, 3));
      rotate([112, 113, 114], pivot, new V(0, 1, 0), angle);
      for (const i of model.phases[3][0].ids) {
        const o = pieces.get(i);
        // The fork race keeps its clocking but shares the shaft travel.
        // Start from CAD for every part so the phase offset is applied only once.
        o.position.z = o.userData.origin.z - axial;
      }
    }
    if (n === 23) {
      // Keep the ball on the detached arm until both reach the fork.
      pieces.get(132).userData.pending = false;
      pieces.get(163).position.y -= 13 * (1 - ease(1, 2));
    }
    if (n === 52) {
      for (const [id, j] of [
        [58, 5],
        [57, 6],
      ]) {
        const o = pieces.get(id);
        const k = ease(j + 0.5, j + 1);
        o.position
          .copy(o.userData.origin)
          .addScaledVector(direction(id, "S"), 1.15 * (1 - k));
        o.quaternion.copy(o.userData.rest);
        if (k > 0 && k < 1)
          o.rotateOnWorldAxis(direction(id, "S"), -2 * Math.PI * k);
      }
    }
    if (n === 52) {
      model.driveAngle = u >= 7 && u < 8 ? -Math.PI * 2 * ease(7.1, 7.93) : 0;
      if (u >= 7 && u < 8)
        rotate(
          range("177-208 211-227 234-242"),
          new V(),
          new V(0, 1, 0),
          model.driveAngle,
        );
    }
    if (n === 52 && u >= 1) {
      rotate(
        range("71-83"),
        new V(0, -60, 0),
        new V(0, -1, 0),
        2 * Math.PI * ease(7.1, 7.93),
      );
    } else if (n === 52) {
      // Pass the sleeve just below the bearing block, then raise it to the seat.
      for (const id of model.phases[0][0].ids) {
        const o = pieces.get(id);
        o.position.copy(o.userData.origin);
        o.position.z += 78 * (1 - ease(0.22, 0.71));
        o.position.y -= 0.5 * (1 - ease(0.71, 0.76));
      }
    }
  }
  function pose(t) {
    current = t;
    const n = Math.max(1, model.phases.length),
      k = Math.min(n - 1, Math.floor(t * n));
    doseId = doseSchedule[k];
    dosePhase =
      model.number === 22 && k === 6 ? (t*n-k-.1)/.29 : model.number === 14 && k === 2 ? (t * n - k) / .36 : model.number === 26
        ? (t * n - k) / 0.4
        : [13, 30].includes(model.number) && !model.optional
          ? (t * n - k - 0.32) / 0.32
          : (t * n - k) / 0.49;
    if (model.number === 36 && k === 5) dosePhase = (t*n-5.25)/.34;
    if (model.number === 47 && k === 6) dosePhase = (t*n-6)/.45;
    active = new Set();
    for (const [i, { index, delta }] of motion) {
      const u =
        model.number === 14 && i === 218 ? (t * n - index - .26) / .74 :
        model.number === 12 && i === 238
          ? (t * n - index) / 0.68
          : t * n - index;
      const nut =
        [11, 20].includes(model.number) && [128, 131, 198, 205].includes(i);
      const q = THREE.MathUtils.smoothstep(
          u,
          nut
            ? 0.2
            : doseSchedule[index] != null
              ? 0.49
              : (model.number === 10 && i === 182) ||
                  (model.number === 19 && i === 125)
                ? 0.32
                : 0,
          nut ? 0.81 : 1,
        ),
        o = pieces.get(i);
      o.position.copy(o.userData.origin).addScaledVector(delta, 1 - q);
      o.userData.pending = u < -1e-8 && !model.fixed.includes(i);
      o.quaternion.copy(o.userData.rest);
      const driving =
        !model.repair &&
        engagement[i] &&
        model.phases[index]?.[0]?.axis === "S" &&
        u >= 0 &&
        u < 1;
      if (o.userData.turnMark) o.userData.turnMark.visible = !!driving;
      if (driving) {
        const axis = delta.clone().normalize();
        const travel = engagement[i];
        const drive = T.MathUtils.smoothstep(u, 0.37, 1);
        const remaining = travel * (1 - drive);
        const gap =
          (delta.length() - travel) * (1 - T.MathUtils.smoothstep(u, 0, 0.37));
        o.position
          .copy(o.userData.origin)
          .addScaledVector(axis, gap + remaining);
        // Back-calculate from the final angle so seeking never unwinds the nut.
        const lead = ThreadForm.pitch(i === 140 ? 2.5 : 3);
        o.rotateOnWorldAxis(axis, (2 * Math.PI * remaining) / lead);
      } else if (
        !model.repair &&
        !captive[i] &&
        ["s", "S", "B"].includes(model.phases[index]?.[0]?.axis) &&
        delta.lengthSq() > 0 &&
        q > 0 &&
        q < 1
      ) {
        // One illustrative turn only once the shank reaches the mating bore.
        o.rotateOnWorldAxis(
          delta.clone().normalize(),
          -2 * Math.PI * T.MathUtils.smoothstep(q, 0.62, 1),
        );
      }
      if (nut && q > 0 && q < 1)
        o.rotateOnWorldAxis(
          delta.clone().normalize(),
          -Math.PI * 2 * T.MathUtils.smoothstep(q, 0.65, 1),
        );
      if (index === k && !model.repair && !(model.optional && model.number === 50)) active.add(i);
    }
    if (!model.repair && !model.service) articulate(model.number, t * n);
    if (model.number === 42 && !model.repair && !proofing) {
      const o = pieces.get(176), u = t*n-6;
      o.userData.pending = u < -1;
      const spin = T.MathUtils.smoothstep(u,.71,.97);
      o.position.copy(o.userData.origin);
      o.position.z += 22-16*T.MathUtils.smoothstep(u,.49,.71)-6*spin;
      o.quaternion.copy(o.userData.rest);
      o.rotateOnWorldAxis(new V(0,0,1),-spin*8*Math.PI);
    }
    if (model.number === 14 && !model.repair && !model.service && !proofing) {
      // Build both mirrored units off the hub. The screw goes in from
      // outside and the shim approaches the exposed tip from the inside.
      const u = t * n, ease = T.MathUtils.smoothstep;
      // Seated tip at −5.338 mm, hub face at +5.525 mm.
      const driverDepth = 10.863;
      const advance = (32 - driverDepth) * ease(u, 2.38, 2.65);
      const thread = driverDepth * ease(u, 2.65, 2.94);
      const offset = 32 - advance - thread;
      for (const [id, track] of motion) {
        if (track.index >= 3) continue;
        const part = pieces.get(id);
        const shim = id === 189 || id === 222;
        part.userData.pending = shim && u < 1;
        const gap = id === 214 ? 22 * (1 - ease(u, .53, .94))
          : shim ? -18 * (1 - ease(u, 1.41, 1.91)) : 0;
        part.position.copy(part.userData.origin);
        part.position.z += Math.sign(track.delta.z) * (offset + gap);
        if (id === 214) {
          part.quaternion.copy(part.userData.rest);
          part.rotateOnWorldAxis(new V(0,0,1), -4 * Math.PI * thread / driverDepth);
          if (u >= 2 && u < 3) active.add(id);
        }
        if (u >= 2.6 && id !== 214) active.delete(id);
      }
    }
    if (model.number === 13 && !model.optional && !model.repair) {
      const screw = pieces.get(221);
      screw.position.copy(screw.userData.origin);
      screw.quaternion.copy(screw.userData.rest);
      if (k === 0) LinkBench.turn(screw, t * n);
      if (current < 1) active.add(221);
    }
    if (model.number === 16 && !model.repair) {
      const o = pieces.get(227);
      if (!proofing)
        o.position.x += 8 * (1 - T.MathUtils.smoothstep(t * n, 5.05, 5.81));
    }
    // Swing attached driver sockets clear while the swashplate slides onto
    // the shaft. The ball sockets stay rigidly attached to the short links.
    if (model.number === 16 && !model.repair) {
      const q = new T.Quaternion().setFromAxisAngle(
        new V(0, 1, 0),
        0.32 * (1 - T.MathUtils.smoothstep(t * n, 1.53, 2)),
      );
      for (const id of [228, 231, 232, 233]) {
        const o = pieces.get(id);
        o.position.applyQuaternion(q);
        o.quaternion.premultiply(q);
      }
    }
    if (model.number === 16 && !model.repair) {
      const a = 0.55 * (1 - T.MathUtils.smoothstep(t * n, 1, 2));
      for (const [arm, socket, sign] of [
        [192, 191, -1],
        [225, 226, 1],
      ]) {
        const pivot = pieces.get(arm).userData.origin;
        const r = new T.Quaternion().setFromAxisAngle(new V(0, 0, 1), sign * a);
        for (const id of [arm, socket]) {
          const o = pieces.get(id);
          o.position
            .copy(o.userData.origin)
            .sub(pivot)
            .applyQuaternion(r)
            .add(pivot);
          o.quaternion.copy(o.userData.rest).premultiply(r);
        }
      }
    }
    if (model.micro && model.ids.includes(167) && model.number !== 25) {
      const socket = pieces.get(167);
      socket.quaternion.copy(socket.userData.rest);
      socket.rotateOnAxis(new V(0, 0, 1), Math.PI);
      // Re-evaluate from the ball centre even during repeated seek calls.
      if (![26, 51, 52].includes(model.number))
        socket.position.copy(socket.userData.origin).add(new V(0, 0, 9.7));
      socket.position.x += 0.23;
      socket.position.y += 0.2;
    }
    for (const group of model.phases[k] || [])
      if (
        model.number !== 40 && !(model.number === 15 && k === 8) && !(model.number === 36 && k >= 4) &&
        ["H", "C", "Q"].includes(group.axis) &&
        !(model.number === 30 && [1, 2].includes(k))
      )
        for (const id of group.ids) active.add(id);
    paint();
  }
  function seek(t) {
    if (!model) return;
    if (orbitFrame) stopOrbit();
    if (model.wiring) {
      model.channel = Math.min(6, Math.floor(t * 7));
      pose(t);
      reset();
      return;
    }
    const old = [...active][0];
    const prior = linkStage();
    pose(t);
    const stage = linkStage();
    if (stage >= 0) {
      if (stage !== prior || selected !== null) frameLinks();
      else draw();
      return;
    }
    if (prior >= 0) reset();
    if (
      directed &&
      !proofing &&
      !model.repair &&
      !model.service &&
      selected === null &&
      !detailMode
    ) {
      const i = Math.min(
        Math.floor(t * model.phases.length),
        model.phases.length - 1,
      );
      const check = model.phases[i]?.[0].axis === "Q";
      if (check && plan() && ![9, 15, 18, 35, 50].includes(model.number)) {
        autoCut = section = true;
        el("cut").setAttribute("aria-pressed", true);
        frameCut();
        project();
        return;
      } else if (autoCut) {
        autoCut = section = false;
        el("cut").setAttribute("aria-pressed", false);
        if (!shots[model.number]) reset();
      }
    }
    if (trackShot()) return;
    if (
      detailMode &&
      active.size &&
      selected === null &&
      old !== [...active][0]
    )
      fit([...active], true);
    else draw();
  }
  function pick(i, focus = false) {
    if (!model || !model.ids.includes(i)) return;
    if ([143, 144].includes(i) && model.ids.includes(142)) i = 142;
    directed = false;
    selected = i;
    const t = partTypes[i];
    el("selection").textContent =
      "#" +
      i +
      " · " +
      (model.number === 54 && i === 34
        ? L("Flybarless-Einheit|Flybarless unit|飞控系统")
        : part(t)) +
      " " +
      measure(t) +
      " ⊕";
    paint();
    if (focus) fit([i]);
    else draw();
  }
  function fastenerView(id) {
    reset();
    if (!id) return;
    selected = id;
    const [az, elv] = {
      24: [1.45, 0.02],
      265: [1.69, 0.02],
      263: [3.12, 0.12],
      85: [Math.PI, 0.08],
      174: [0, 0.08],
      242: [1.22, 0.25],
      241: [-1.95, 0.25],
    }[id];
    angle = az;
    elevation = elv;
    bounds = box([id], false).expandByScalar(6);
    bounds.getCenter(target);
    scale = 1;
    for (const i of model.ids) {
      if (i === id) continue;
      if ([241, 242].includes(id) && [186, 187].includes(i)) {
        pieces.get(i).material.color.set(0x00acdf);
        continue;
      }
      const m = pieces.get(i).material;
      m.transparent = true;
      m.opacity = 0.11;
      m.depthWrite = false;
    }

    project();
  }
  function wireExit() {
    if (!model?.wiring) return;
    const id = Wiring.ids()[model.channel];
    const exit = extras.leads.find((l) => l.id === id)?.exit;
    if (!exit) return;
    reset();
    directed = false;
    angle = { 24: 0.72, 265: 2.45, 263: 0.25, 85: 2.31, 174: 0.83 }[id];
    elevation = [85, 174].includes(id) ? 0.59 : -0.9;
    target.copy(exit);
    frameSize = [27, 22];
    scale = 1;
    project();
  }
  function wireView(i) {
    pick(i < 0 ? 42 : i);
    const v = {
      [-2]: [3.09, 0.21, [-68, -49, -30], [5, -21, -10]],
      [-1]: [2.91, 0.93, [-20, -42, -26], [68, -12, 7]],
      147: [1.27, -0.39, [297, -82, -5], [313, -69, 8]],
      42: [-2.98, 0.96, [-144, -52, -32], [133, -8, 12]],
      243: [-0.19, -0.26, [-185, -66, -24], [-25, 0, 24]],
      34: [0.6, 1.19, [39, -51, -31], [137, -16, 32]],
      263: [0.6, 0.86, [30, -54, -20], [137, -5, 35]],
      24: [0.35, 0.85, [-15, -54, -20], [137, 0, 38]],
      265: [2.84, 0.88, [-15, -54, -38], [137, 0, 17]],
      85: [2.68, 0.28, [28, -119, -53], [137, -17, 28]],
      174: [0.26, 0.28, [28, -119, -24], [137, -17, 49]],
    }[i];
    if (!v) return;
    frameSize = null;
    angle = v[0];
    elevation = v[1];
    bounds = new T.Box3(new V(...v[2]), new V(...v[3]));
    bounds.getCenter(target);
    scale = 1;
    project();
  }
  // The Elite tour uses Z along the boom. TRON 3.8 uses X. Frame the actual
  // 3.8 inspection points in millimetres, independently of the assembly shots.
  let tourFrame = 0;
  function stopTour() {
    cancelAnimationFrame(tourFrame);
    tourFrame = 0;
  }
  const tourFog = new T.MeshBasicMaterial({
    color: 0x647893,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
  });
  const tourOrange = new T.MeshStandardMaterial({
    color: 0xff641b,
    metalness: 0.3,
    roughness: 0.39,
    transparent: true,
    side: T.FrontSide,
  });
  // The tail shaft and hub share a STEP solid. Only the exposed journal
  // between hub and bearing is the running surface for the slider.
  const journal = workshopFinish(partTypes[89]);
  journal.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying float tailZ;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ntailZ=(modelMatrix*vec4(position,1.)).z;",
      );
    shader.fragmentShader =
      "varying float tailZ;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        "#include <color_fragment>\nif(tailZ > -31.0 && tailZ < -11.0) diffuseColor.rgb=vec3(1.,.127,.011);",
      );
  };
  const tourThread = tourOrange.clone();
  ThreadForm.shade(tourThread);
  const revealMaterials = new WeakMap();
  const pinThread = tourOrange.clone();
  ThreadForm.shade(pinThread);
  function drawInspection() {
    const check = model.inspection,
      zone = model.zone;
    const saved = [];
    const role = new Map();
    const rear = check !== 5 && (check === 10 || check === 13 || zone === 3 || zone === 4);
    const head = check === 17 || (check !== 5 && zone === 1);
    const electric = check === 5 || check === 6;
    const drivers = check === 12,
      swash = check === 20;
    const pin = check === 26 && !model.wide;
    function partRole(id) {
      if (check === 5 && zone != null && [84,173,34].includes(id)) return "fog";
      if (check === 2 && (id === 136 || id === 138)) return "fog";
      if (check === 10 && id === 89) return "shaft";
      if (active.has(id)) {
        if (drivers && ![214, 218, 221].includes(id)) return "finish";
        if (swash && id !== 228) return "finish";
        if (electric) return "finish";
        return "orange";
      }
      if (
        (head && id >= 177 && id <= 242) ||
        (rear && id >= 87 && id <= 166 && id !== 146) ||
        ([27, 28].includes(check) && [49, 50].includes(id))
      )
        return "finish";
      return "fog";
    }
    for (const id of model.ids) role.set(pieces.get(id), partRole(id));
    for (const blade of displayBlades.children) {
      const main = blade.userData.main;
      role.set(
        blade,
        check === (main ? 1 : 2)
          ? "orange"
          : (main ? head : rear)
            ? "finish"
            : "fog",
      );
    }
    const { entries, links } = extras.extraFixings;
    for (const { item, id, src } of entries)
      role.set(
        item,
        src
          ? partRole(id)
          : check === 9 &&
              (zone === 0 ||
                (zone === 2 && id < 87) ||
                (zone === 3 && [165, 166].includes(id)) ||
                (zone === 4 && id === 147) ||
                (zone === 2 &&
                  [172, 240, 251, 256, 266, 268, 269, 271].includes(id)))
            ? "orange"
            : rear && [147, 165, 166].includes(id)
              ? "finish"
              : "fog",
      );
    for (const { a, parts } of links) {
      const pitch = a > 233;
      for (const [piece] of parts) {
        const socket = piece.geometry === pieces.get(227).geometry;
        const highlight = pitch
          ? check === 0 || check === 14
          : check === 19 || (check === 33 && socket);
        role.set(
          piece,
          highlight ? "orange" : head && pitch ? "finish" : "fog",
        );
      }
    }
    for (const { o, id } of extras.rollerParts) role.set(o, partRole(id));
    for (const group of [extras.button, extras.bay])
      role.set(group, [7, 25].includes(check) ? "orange" : "fog");
    role.set(
      extras.belt.root,
      check === 4 ? "orange" : check === 13 ? "belt" : "fog",
    );
    if (electric) {
      for (const g of extras.wiringParts)
        role.set(g, check === 6 && g === extras.motor ? "fog" : "finish");
      for (const { g } of extras.leads) role.set(g, "finish");
    }
    if (check === 15) {
      role.set(extras.motor, "fog");
      for (const o of extras.motor.children.slice(6)) role.set(o, "orange");
    }
    if (check === 34) role.set(extras.microBall, "orange");
    // Include supplemental links, mirrored bolts and blade roots in the same
    // pass as STEP meshes. Never change a shared assembly material in place.
    function visit(o, parentRole) {
      if (!o.visible) return;
      const mode = role.get(o) || parentRole;
      if (o.isMesh) {
        const m = o.material;
        saved.push([o, m, o.renderOrder]);
        if (pin && o.userData.id === 90) {
          pinThread.color
            .copy(o.userData.base)
            .lerp(tourOrange.color, model.reveal);
          o.material = pinThread;
          o.renderOrder = 3;
        } else if (mode === "shaft") o.material = journal;
        else if (mode === "orange" || mode === "belt") {
          o.material =
            mode === "belt"
              ? tourBelt
              : o.geometry.attributes.threadUVW
                ? tourThread
                : tourOrange;
          o.renderOrder = mode === "belt" ? 2 : 3;
        } else if (mode === "fog") {
          if (pin) {
            let p = revealMaterials.get(m);
            if (!p) {
              p = m.clone();
              p.transparent = true;
              p.side = T.FrontSide;
              revealMaterials.set(m, p);
            }
            // Reveal the radial screw through the near flange. Keep the wheel
            // and the tail mechanics as landmarks throughout the approach.
            const id = o.userData.id;
            const screen =
              [87, 88, 108, 109, 110, 146, 166].includes(id) ||
              o.parent === extras.belt.root;
            const pulley = id >= 142 && id <= 144;
            p.opacity = 1 - (screen ? 0.83 : pulley ? 0.26 : 0) * model.reveal;
            p.depthWrite = p.opacity > 0.9;
            o.material = p;
          } else o.material = tourFog;
        }
      }
      for (const child of o.children) visit(child, mode);
    }
    tourFog.opacity = model.fog;
    try {
      for (const o of pieces.values()) visit(o, "fog");
      for (const o of [displayBlades, extras.root, horns.root]) visit(o, "fog");
      renderer.render(scene, camera);
    } finally {
      for (const [o, m, order] of saved) {
        o.material = m;
        o.renderOrder = order;
      }
    }
  }
  const tourBelt = new T.MeshStandardMaterial({
    color: 0x202c3d,
    roughness: 0.65,
    side: T.DoubleSide,
  });
  const overview = [0.13, 0.33, 92, -26, 0, 1175, 458];
  function tourShot(check, channel, zone, framing) {
    if (model.wide) return overview;
    if (check === 9)
      return [
        overview,
        [0.47, 0.25, 0, 38, 0, 163, 100],
        [0.37, 0.17, -21, -65, 0, 330, 227],
        [2.6, 0.37, 560, -58, -18, 115, 86],
        [1.2, -0.74, 305, -73, 1, 42, 32],
      ][zone];
    if (check === 5 && zone != null) return framing;
    if (check === 5 && channel === 0) return [0, 1.28, -24, -41, 0, 356, 195];
    if (check === 5)
      return channel <= 6
        ? Wiring.shot(channel)
        : [
            [0.2, 0.76, 95, -34, 0, 142, 115],
            [0.21, -0.56, -82, -30, 0, 159, 125],
            [0.02, 0.68, -135, -38, 0, 154, 98],
          ][channel - 7];
    return framing;
  }
  function tour(ids, wide, check, channel, zone, instant, framing) {
    stopTour();
    const from = target.clone(),
      oldAngle = angle,
      oldElevation = elevation;
    const aspect = host.clientWidth / host.clientHeight;
    const oldSize = camera.top * 2;
    const fit = (s) => Math.max(s[5] / aspect, s[6]);
    const full = fit(overview);
    const startPoint = new V(...overview.slice(2, 5));
    const initial = performance.now();
    Object.assign(model, {
      inspection: check,
      channel,
      wide,
      zone,
      fog: 0.13,
      reveal: 1,
    });
    touring = true;
    selected = null;
    if (check === 5 && zone == null)
      ids = [
        "42 243",
        "34",
        "34",
        "34",
        "34",
        "34",
        "34 42",
        "34",
        "42",
        "42 243",
      ][channel];
    active = new Set(range(ids).filter((i) => model.ids.includes(i)));
    const shot = tourShot(check, channel, zone, framing);
    const [a, b, x, y, z] = shot;
    const end = fit(shot),
      pos = new V(x, y, z);
    const animate =
      !instant && !matchMedia("(prefers-reduced-motion:reduce)").matches;
    const flyIn = animate && !wide && (check === 13 || check === 26);
    const approach = animate && !wide && end < full / 1.15;
    const smooth = (x) => T.MathUtils.smoothstep(x, 0, 1);
    paint();
    scale = 1;
    function step(now) {
      const ms = now - initial;
      let height,
        again = false;
      if (flyIn) {
        const pin = check === 26,
          travel = smooth((ms - 550) / 2100);
        const detail = pin
          ? smooth((ms - 2900) / 2300)
          : smooth((ms - 2800) / 2000);
        const near = Math.max(173 / aspect, 99);
        angle = 0.13 + 0.36 * travel + (a - 0.49) * detail;
        elevation = 0.33 - 0.09 * travel + (b - 0.24) * detail;
        target
          .lerpVectors(startPoint, new V(570, -55, -22), travel)
          .lerp(pos, detail);
        height = full * (near / full) ** travel * (end / near) ** detail;
        if (pin) model.reveal = smooth((ms - 3400) / 1100);
        else model.fog = 0.13 * (1 - detail);
        again = detail < 1;
      } else if (approach) {
        const u = smooth((ms - 350) / 1900);
        model.fog = 0.13 + 0.28 * (1 - smooth(u / 0.75));
        height = full * (end / full) ** u;
        target.lerpVectors(startPoint, pos, 1 - ((1 - u) * full) / height);
        const start = a > Math.PI / 2 ? Math.PI - 0.13 : 0.13;
        angle = start + (a - start) * u;
        elevation = 0.33 + (b - 0.33) * u;
        again = u < 1;
      } else {
        const u = animate ? smooth(ms / 750) : 1;
        angle =
          oldAngle +
          Math.atan2(Math.sin(a - oldAngle), Math.cos(a - oldAngle)) * u;
        elevation = oldElevation + (b - oldElevation) * u;
        height = oldSize * (end / oldSize) ** u;
        target.lerpVectors(from, pos, u);
        again = u < 1;
      }
      if (check === 13 && !wide && !again) model.fog = 0;
      frameSize = [height * aspect, height];
      project();
      tourFrame = again ? requestAnimationFrame(step) : 0;
    }
    step(initial);
  }
  function adjust(s) {
    directed = false;
    scale = Math.max(0.2, Math.min(45, scale * s));
    project();
  }
  function events() {
    const c = renderer.domElement,
      ray = new T.Raycaster();
    function hit(e) {
      if (linkStage() >= 0) return;
      const r = c.getBoundingClientRect();
      ray.setFromCamera(
        new T.Vector2(
          (2 * (e.clientX - r.left)) / r.width - 1,
          1 - (2 * (e.clientY - r.top)) / r.height,
        ),
        camera,
      );
      return ray
        .intersectObjects(
          model.ids.map((i) => pieces.get(i)),
          false,
        )
        .find((o) => !section || clip.distanceToPoint(o.point) >= 0)?.object
        .userData.id;
    }
    let start, prev, dist, drag;
    const pinch = () => {
      const [a, b] = [...pointer.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    c.onpointerdown = (e) => {
      stopOrbit();
      c.setPointerCapture(e.pointerId);
      pointer.set(e.pointerId, e);
      start = prev = e;
      drag = null;
      if (pointer.size > 1) {
        dist = pinch();
        start = null;
        return;
      }
      if (!model || touring) return;
      const i = hit(e),
        g = motion.get(i);
      if (g && !model.repair) {
        const projected = (v) => {
          const p = v.project(camera);
          return new T.Vector2(
            (p.x * c.clientWidth) / 2,
            (-p.y * c.clientHeight) / 2,
          );
        };
        const p = centre(i);
        const v = projected(p.clone().add(g.delta)).sub(projected(p));
        if (v.length() > 12)
          drag = {
            v,
            index: g.index,
            initial: THREE.MathUtils.clamp(
              current * model.phases.length - g.index,
              0,
              1,
            ),
          };
      }
    };
    c.onpointermove = (e) => {
      if (!pointer.has(e.pointerId)) return;
      const previous = pointer.get(e.pointerId);
      pointer.set(e.pointerId, e);
      if (pointer.size > 1) {
        // A two-finger translation moves the projected midpoint by half
        // the distance travelled by each pointer, independently of pinch.
        directed = false;
        const f = camera.top / c.clientHeight;
        target.add(new V((previous.x-e.x)*f, (e.y-previous.y)*f, 0).applyQuaternion(camera.quaternion));
        project();
        const d = pinch();
        if (dist > 0 && d > 0) adjust(d / dist);
        dist = d;
        return;
      }
      if (!prev) return;
      const dx = e.x - prev.x,
        dy = e.y - prev.y;
      prev = e;
      if (drag && start) {
        const v = new T.Vector2(e.x - start.x, e.y - start.y);
        if (v.length() < 4) return;
        if (
          Math.abs(v.clone().normalize().dot(drag.v.clone().normalize())) > 0.72
        ) {
          pause();
          seek(
            (drag.index +
              THREE.MathUtils.clamp(
                drag.initial - v.dot(drag.v) / drag.v.lengthSq(),
                0,
                1,
              )) /
              model.phases.length,
          );
          return;
        }
        drag = null;
      }
      directed = false;
      if (e.shiftKey || e.buttons === 2) {
        const f = (2 * camera.top) / c.clientHeight;
        target.add(
          new V(-dx * f, dy * f, 0).applyQuaternion(camera.quaternion),
        );
      } else {
        angle -= dx * 0.009;
        elevation = THREE.MathUtils.clamp(elevation + dy * 0.009, -1.55, 1.55);
      }
      project();
    };
    c.oncontextmenu = (e) => e.preventDefault();
    c.onpointerup = c.onpointercancel = (e) => {
      pointer.delete(e.pointerId);
      if (!touring && start && Math.hypot(e.x - start.x, e.y - start.y) < 4) {
        const i = hit(e);
        if (i !== undefined) {
          pause();
          pick(i);
        } else {
          selected = null;
          el("selection").textContent = "";
          paint();
          draw();
        }
      }
      prev = [...pointer.values()][0];
      start = drag = null;
    };
    c.onwheel = (e) => {
      e.preventDefault();
      adjust(Math.exp(-e.deltaY * 0.0017));
    };
  }
  function classic(v) {
    classicMode = v;
    draw();
  }
  function cut() {
    pause();
    stopOrbit();
    autoCut = false;
    section = !section;
    if (!section) {
      reset();
      if (!model.service && !model.repair) trackShot();
      return;
    }
    directed = false;
    if (plan()) {
      selected = null;
      detailMode = false;
      el("detail").setAttribute("aria-pressed", false);
      el("selection").textContent = "";
      // The fully seated stack is the useful reference for a cut.
      if (current < 1) locate(1);
      paint();
      frameCut();
      project();
    }
    el("cut").setAttribute("aria-pressed", section);
    draw();
  }
  function detail() {
    detailMode = !detailMode;
    el("detail").setAttribute("aria-pressed", detailMode);
    selected = null;
    el("selection").textContent = "";
    paint();
    fit(detailMode && active.size ? [...active] : model.ids, true);
  }
  function proof(mounted = false, outer = false) {
    frameSize = null;
    proofing = true;
    section = false;
    const fitted = mounted;
    classicMode = !fitted && ![53,54].includes(model.number);
    const ids = model.ids;
    pose(fitted ? 1 : 0);
    active.clear();
    paint();
    if (mounted && ![1, 53, 54].includes(model.number))
      angle += angle < -0.8 ? 0.4 : -0.4;
    if (model.number === 1) {
      angle = -0.52;
      elevation = 0.45;
    }
    if (model.number === 29) {
      angle = mounted ? 2.74 : 2.56;
      elevation = mounted ? 0.39 : 0.48;
    }
    if (model.number === 12 && !mounted) {
      // Retain the complete head and all six numbered steps in the print overview.
      angle = -0.24;
      elevation = 1.18;
      frameSize = [146, 93];
    }
    if (model.number === 13 && !mounted) {
      pose(0.46);
      angle = -0.85;
      elevation = 0.48;
    }
    if (model.number === 20) {
      angle = 2.96;
      elevation = 0.12;
    }
    if (model.number === 16 && !mounted) {
      // Show the subassemblies side by side in print only.
      for (const id of model.phases[0][0].ids)
        pieces.get(id).position.add(new V(74, 158, 0));
      pieces.get(227).position.add(new V(74, -15, 0));
    }
    if (model.number === 58 && !mounted) pieces.get(280).position.x -= 330;
    if (model.number === 54 && mounted) {
      angle = 2.97;
      elevation = 0.94;
    }
    if (model.number === 53) {
      pose(mounted ? 1 : .48);
      angle = mounted ? -.15 : .51;
      elevation = mounted ? .57 : .43;
    }
    if (model.number === 54 && !mounted) {
      for (const i of [84, 173, 78]) {
        const m = pieces.get(i).material;
        m.transparent = true;
        m.opacity = 0.13;
        m.depthWrite = false;
      }
      elevation = 0.79;
      angle = -0.32;
    }
    if (model.number === 55 && mounted) {
      angle = 1.27;
      elevation = -0.39;
    }
    draw();
    bounds = box(ids, false);
    if ([11, 20].includes(model.number) && mounted)
      bounds
        .setFromObject(extras.keys[0])
        .union(new T.Box3().setFromObject(extras.keys[1]))
        .expandByScalar(7);
    if (model.number === 55 && mounted)
      bounds = new T.Box3(new V(297, -82, -5), new V(313, -69, 8));
    if (model.number === 40) {
      const mini = model.ids.includes(85);
      angle = outer ? (mini ? 3.04 : 0.1) : mini ? 0.32 : 2.82;
      elevation = outer ? -0.12 : 0.17;
      frameSize = [85, 61];
      bounds = new T.Box3().setFromCenterAndSize(
        new V(59, -94, mini ? -22 : 22),
        new V(68, 55, 12),
      );
    }
    if (model.number === 37 && mounted) {
      angle = -Math.PI / 2;
      elevation = 0;
      bounds = box(
        [24, 265, 266, 267, 269, 257, 5, 9, 12],
        false,
      ).expandByScalar(3);
    }
    if ([25, 26, 51].includes(model.number) && !mounted) angle = Math.PI;
    if (model.number === 26) {
      if (mounted) {
        angle = 1.563;
        elevation = -0.018;
        bounds = new T.Box3(new V(296, -84, -7), new V(314, -64, 10));
      } else bounds = box([87, 89, 146, 147, 166, 168, 170], false);
    }
    if (model.number === 25 && mounted) {
      pose(3.75 / 7);
      active.clear();
      paint();
      angle = Math.PI - 0.018;
      elevation = 0.06;
      frameSize = [55, 29];
      bounds = new T.Box3(new V(562, -84, 0), new V(614, -67, 8));
    }
    if (model.number === 21 && mounted) {
      angle = 2.48;
      elevation = 0.38;
      bounds = box([91, 93, 96, 102, 105, 123, 124], false).expandByScalar(6);
    }
    if (model.number === 17 && !mounted) {
      angle = 1.15;
      elevation = 0.28;
    }
    if (model.number === 22 && mounted) {
      angle = 1.1;
      elevation = -0.32;
      bounds = box([87, 88, 109, 110, 142], false).expandByScalar(6);
    }
    if (model.number === 45 && !mounted) bounds.expandByScalar(18);
    if (model.number === 39 && mounted) {
      angle = 0.36;
      elevation = -1.18;
      bounds = box([48, 62, 34, 49], false).expandByScalar(7);
    }
    if (model.number === 43 && !mounted) {
      angle = 2.39;
      elevation = 0.38;
    }
    if (model.number === 36) {
      bounds = new T.Box3(new V(-76, -72, -28), new V(-22, 9, 28));
      angle = -0.63;
      elevation = mounted ? -0.18 : -0.36;
    }
    if (model.number === 44 && mounted) {
      angle = 0.3;
      elevation = 0.22;
      bounds = box([25, 28, 43, 27], false).expandByScalar(6);
    }
    if (model.number === 30 && !mounted) {
      pose(0.24);
      active.clear();
      paint();
      angle = 1.27;
      elevation = 0.19;
    }
    if (model.number === 24 && !mounted) {
      angle = 1.27;
      elevation = 0.24;
      bounds = box(
        [87, 156, 157, 158, 159, 160, 161, 122, 151, 148, 152, 154, 155],
        false,
      ).expandByScalar(3);
    }
    if (model.number === 52 && !mounted) {
      angle = 2.6;
      elevation = 0.21;
      bounds = box(
        [0, 28, 34, 57, 58, 71, 78, 81, 177, 180, 199, 240, 167],
        false,
      ).expandByScalar(8);
    }
    if (model.number === 51 && mounted) {
      angle = -3.14;
      elevation = 0;
      bounds = box([89, 136, 138, 142], false).expandByScalar(7);
    }
    if (model.number === 52 && mounted) angle = 2.7;
    if (model.number === 52 && mounted)
      bounds = box([0, 5, 78, 240, 177, 180, 199], false).expandByScalar(6);
    if (model.number === 16 && mounted)
      bounds = box(
        [177, 180, 199, 188, 190, 224, 228, 231],
        false,
      ).expandByScalar(3);
    if (model.number === 54 && mounted) {
      bounds = new T.Box3(new V(-40, -42, -26), new V(65, -15, 4));
      for (const i of model.ids)
        if (![0, 265, 271, 5, 84].includes(i)) pieces.get(i).visible = false;
      selected = 42;
      for (const i of [265, 5, 271, 84]) {
        const m = pieces.get(i).material;
        m.transparent = true;
        m.opacity = 0.2;
        m.depthWrite = false;
      }
    }
    bounds.getCenter(target);
    if (model.number === 53) {
      target.set(mounted ? -111 : -107, mounted ? -36 : -14, 0);
      frameSize = [172, 105];
    }
    scale = 1;
    project();
    if (mounted && model.number === 24) {
      keeperFrame();
    }
    if (mounted && [10, 19, 32].includes(model.number)) {
      section = true;
      frameCut();
      project();
    }
    const width = mounted ? 1350 : 1680,
      height = mounted ? 780 : 980;
    const output = capture(width, height, true);
    proofing = false;
    section = false;
    selected = null;
    paint();
    return output;
  }
  function capture(width = 1380, height = 760, annotate = false) {
    const d = renderer.getPixelRatio();
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    const ar = width / height,
      dim = bounds
        .clone()
        .applyMatrix4(camera.matrixWorldInverse)
        .getSize(new V()),
      h = frameSize
        ? Math.max(frameSize[0] / ar, frameSize[1]) * 0.5
        : Math.max(1, dim.x / ar, dim.y) * 0.535;
    Object.assign(camera, { top: h, bottom: -h, left: -h * ar, right: h * ar });
    camera.updateProjectionMatrix();
    draw();
    const surface = races.draw(
      model,
      pieces,
      camera,
      current,
      section,
      selected,
      annotate,
      renderer.domElement,
    );
    const image = inspectionMarks(
      horns.measuring() &&
        !proofing &&
        selected === null &&
        !section &&
        directed
        ? horns.measure(camera, surface)
        : linkStage() >= 0 && selected === null
          ? bench.draw(camera, surface)
          : Wiring.draw(
              model.wiring &&
                model.channel === 0 &&
                selected === null &&
                !proofing,
              centre,
              camera,
              surface,
            ),
    ).toDataURL("image/png");
    const marks = annotate
      ? model.phases.map((g, i) => {
          const id =
              model.number === 53 && i === 1
                ? 42
                : model.number === 55 && i === 1
                  ? 147
                  : model.number === 26 && i === 0
                    ? 146
                    : g[0].ids[0],
            pos = (
              model.number === 52 && id === 142
                ? centre(252)
                : model.number === 52 && id === 146
                  ? new V(100, -56, 0)
                  : model.number === 30 && model.optional && [1, 2].includes(i)
                    ? extras.rollerParts[i - 1].o.position.clone()
                    : model.number === 54 && id === 34
                      ? new V(81, -28, 0)
                      : g[0].axis === "M"
                        ? new V().setFromMatrixPosition(
                            extras.extraFixings.entries.find(
                              (e) => e.id === id && e.required === 84,
                            ).item.matrix,
                          )
                        : g[0].axis === "H"
                          ? extras.extraFixings.entries
                              .find(
                                (e) =>
                                  e.when === id &&
                                  (id !== 271 ||
                                    (model.number === 45) === e.pt.z < 0),
                              )
                              ?.item.position.clone() || centre(id)
                          : centre(id)
            ).project(camera);
          return { x: (1 + pos.x) / 2, y: (1 - pos.y) / 2, index: i + 1 };
        })
      : [];
    renderer.setPixelRatio(d);
    resize();
    return annotate ? { image, marks } : image;
  }
  function bay() {
    open({
      ids: [84, 173, 249, 245, 247, 251, 39, 40, 41, 32, 33, 35, 28],
      phases: [],
      number: 7,
    });
    const a = (Math.PI * 8) / 180,
      up = new V(Math.sin(a), Math.cos(a), 0),
      forward = new V(Math.cos(a), -Math.sin(a), 0);
    const w = 1460,
      h = 1340,
      dy = 103;
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    target.copy(up).multiplyScalar(-dy);
    camera.position.copy(target).addScaledVector(forward, -1200);
    camera.lookAt(target);
    Object.assign(camera, {
      top: h / 20,
      bottom: -h / 20,
      left: -w / 20,
      right: w / 20,
    });
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    renderer.clippingPlanes = [new T.Plane(forward.clone().negate(), -27)];
    extras.root.visible = displayBlades.visible = false;
    ink.render(scene, camera, pieces, null, () => 1);
    extras.root.visible = true;
    const out = document.createElement("canvas");
    out.width = w;
    out.height = h;
    const ctx = out.getContext("2d");
    ctx.drawImage(renderer.domElement, 0, 0);
    ctx.scale(10, 10);
    ctx.translate(w / 20, h / 20 - dy);
    ctx.fillStyle = "#ff620b25";
    ctx.strokeStyle = "#dc550a";
    ctx.lineWidth = 0.46;
    ctx.setLineDash([1.2, 0.8]);
    ctx.fillRect(-20.5, 81.25, 41, 50.91);
    ctx.strokeRect(-20.5, 81.25, 41, 50.91);
    ctx.setLineDash([]);
    const line = (x, y, u, v) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(u, v);
      ctx.stroke();
    };
    function dim(x, y, length, label, angle = 0, c = "#104f75") {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.strokeStyle = ctx.fillStyle = c;
      line(0, 0, length, 0);
      for (const end of [0, length]) {
        const d = end ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(end, 0);
        ctx.lineTo(end + d * 3, -1.1);
        ctx.lineTo(end + d * 3, 1.1);
        ctx.fill();
      }
      ctx.textAlign = "center";
      ctx.font = "bold 5px Arial";
      ctx.fillStyle = "white";
      ctx.fillRect(length / 2 - 14, -3.5, 28, 7);
      ctx.fillStyle = c;
      ctx.fillText(label, length / 2, 1.7);
      ctx.restore();
    }
    ctx.strokeStyle = "#104f75";
    ctx.lineWidth = 0.3;
    for (const x of [-24, 24]) line(x, 59, x, 75);
    line(20.5, 81.25, 51, 81.25);
    line(21, 132.16, 51, 132.16);
    dim(-24, 63, 48, "48 mm");
    dim(47, 81.25, 50.91, "50.9 mm", Math.PI / 2);
    ctx.strokeStyle = "#b8400b";
    for (const x of [-20.5, 20.5]) line(x, 111, x, 126);
    dim(-20.5, 115, 41, "41 mm", 0, "#b8400b");
    return out.toDataURL();
  }
  return {
    ballLinkGeometry: () => pieces.get(227).geometry.clone().center().rotateX(Math.PI/2),
    ballLinkJoint() {
      // Align the real 3.8 stud with the local Z axis of the shared inspection studio.
      const anchor=pieces.get(238).userData.origin;
      const socket=extras.extraFixings.links.find(l=>l.a===237).parts[0][0];
      return [pieces.get(241),pieces.get(238),socket].map((src,i)=>{
        const o=new T.Mesh(src.geometry.clone(),src.material.clone());
        o.material.transparent=false;o.material.opacity=1;o.material.depthWrite=true;
        if(i<2) o.material.color.copy(src.userData.base);
        o.position.copy(i===2?anchor:src.userData.origin).sub(anchor);
        o.quaternion.copy(i===2?src.quaternion:src.userData.rest);
        o.applyMatrix4(new T.Matrix4().makeRotationY(-Math.PI/2));
        o.position.add(new V(51.5,99,0));
        return o;
      });
    },
    rotorSource: () => ({pieces,links:extras.extraFixings.links,blades:displayBlades, copies:extras.extraFixings.entries}),
    fixingCount: k => runs[k]?.count || runs[k]?.bolts.length || 0,
    fixingLabel: () => {
      const run = slot(current * model.phases.length);
      return run ? (run.bolt.washer && run.u-run.index < .5 ? L("Scheibe|Washer|垫圈|Rondella|Rondelle") : L("Schraube|Screw|螺钉|Vite|Vis")) + " " + (run.index+1) + " / " + run.bolts.length : "";
    },
    fastenerView,
    gripView: (id) => {
      gripSide = id === 241 ? -1 : 1;
    },
    wireView,
    wireExit,
    cablePoint(i) {
      if (!model?.wiring) return;
      reset();
      model.edge=i;
      const point=CablePoints[i],shot=tailId()===174 && point.micro || point.shot;
      directed=false;angle=shot[0];elevation=shot[1];target.set(...shot.slice(2,5));
      frameSize=shot.slice(5);scale=1;project();
    },
    bay,
    routes: () => extras.routes,
    init,
    open,
    seek,
    reset,
    classic,
    resize,
    tour,
    adjust,
    cut,
    orbit,
    detail,
    pick,
    focus: () => pick(selected, true),
    stopTour,
    capture,
    proof,
    audit: () => ({
      rod: [109, 110, 147, 146, 167, 168, 169, 170, 171].map((i) =>
        pieces.get(i).position.toArray(),
      ),
      epoxy: tail.root.visible,
      captive: Object.entries(captive)
        .filter(([id]) => model.ids.includes(+id))
        .map(([id, bolt]) =>
          [+id, bolt].map((j) => {
            const o = pieces.get(j);
            return [
              o.position.distanceTo(o.userData.origin),
              o.quaternion.angleTo(o.userData.rest),
            ];
          }),
        ),
      socketOffsets: [167, 169].map(
        (id) => pieces.get(id).position.z - pieces.get(id).userData.origin.z,
      ),
      section,
      caps: caps.children.length,
      inspection: model.inspection,
      inspectionFocus: [...active],
      inspectionCamera: [angle, elevation, ...target.toArray(), camera.top * 2],
      travelling: !!tourFrame,
      tailOpacity: [87, 89, 146, 166].map(
        (i) => pieces.get(i).material.opacity,
      ),
      serviceBlades: displayBlades.visible
        ? displayBlades.children.filter((b) => b.visible).length
        : 0,
      belt: extras.belt.root.visible,
      loopTip: extras.belt.root.visible
        ? extras.belt.runs.map((r) => r.curve.curves[0].v1.toArray())
        : [],
      beltSeats: extras.belt.root.visible
        ? extras.belt.runs.map(({ curve }) => {
            const end = curve.curves.at(-1).v2;
            const wheel = pieces.get(142),
              delta = wheel.position.clone().sub(wheel.userData.origin);
            return [end.x - delta.x, end.y - delta.y, end.z];
          })
        : [],
      rollers: extras.rollerParts
        .filter((a) => a.o.visible)
        .map((a) => [a.source, a.o.position.y - pieces.get(a.id).position.y]),
      boom: pieces.get(146).position.x - pieces.get(146).userData.origin.x,
      twist: pieces.get(96).quaternion.angleTo(pieces.get(96).userData.rest),
      gap: Math.abs(pieces.get(113).position.z - pieces.get(93).position.z),
      cabled: extras.cabled(),
      fin: [166, 164, 165].map((i) =>
        pieces
          .get(i)
          .position.clone()
          .sub(pieces.get(i).userData.origin)
          .toArray(),
      ),
      finScrews: extras.extraFixings.entries
        .filter((e) => e.when === 166 && e.item.visible)
        .map((e) => [
          e.item.position.clone().sub(e.pt).toArray(),
          e.item.quaternion.toArray(),
        ]),
      elevator: [15, 16, 17, 18, 263, 268, 258].map((i) =>
        pieces
          .get(i)
          .position.clone()
          .sub(pieces.get(i).userData.origin)
          .toArray(),
      ),
      frameOffsets: Object.fromEntries(
        [34, 48, 49, 50, 62, 173, 174, 266, 269, 271, 84, 85, 28]
          .filter((i) => pieces.get(i).visible)
          .map((i) => [
            i,
            pieces
              .get(i)
              .position.clone()
              .sub(pieces.get(i).userData.origin)
              .toArray(),
          ]),
      ),
      hornNuts: horns.audit(),
      linkStage: linkStage(),
      driverTravel:
        model.number === 13
          ? [
              pieces
                .get(221)
                .position.distanceTo(pieces.get(221).userData.origin),
              new V()
                .setFromMatrixPosition(
                  extras.extraFixings.entries.find((e) => e.id === 221).item
                    .matrix,
                )
                .distanceTo(
                  pieces
                    .get(221)
                    .userData.origin.clone()
                    .applyAxisAngle(new V(0, 1, 0), Math.PI),
                ),
            ]
          : [],
      wires: extras.leads.filter((e) => e.g.visible).map((e) => e.id),
      visible: model.ids.filter((i) => pieces.get(i).visible),
      clamps: extras.extraFixings.clampParts
        .filter((a) => a.mesh.visible)
        .map((a) => [
          a.id,
          a.pass,
          a.mesh.position.distanceTo(a.pt),
          a.mesh.geometry.attributes.threadUVW?.count || 0,
        ]),
      release: extras.button.visible
        ? extras.button.children.map((m) => (m.visible ? m.position.z : null))
        : [],
      driveNut: extras.extraFixings.driveNut.visible
        ? [
            ...extras.extraFixings.driveNut.position.toArray(),
            ...extras.extraFixings.driveNut.quaternion.toArray(),
          ]
        : null,
      added: extras.extraFixings.entries
        .filter((e) => e.item.visible)
        .map((e) => e.id),
    }),
    atRest: () =>
      model.ids.every((i) => {
        const o = pieces.get(i),
          pos = o.userData.origin.clone(),
          q = o.userData.rest.clone();
        const loose = [26, 51].includes(model.number);
        const micro =
          model.micro && model.ids.includes(167) && model.number !== 25;
        if (
          (model.number === 1 || model.number >= 56) &&
          model.ids.includes(28) &&
          [28, 29, 30, 43, 44, 45, 46].includes(i)
        )
          pos.x += 1.6;
        if ((loose || micro) && [167, 169].includes(i))
          pos.z += socketOffset(micro, loose ? 1 : 0);
        if (micro && i === 167) {
          pos.x += 0.23;
          pos.y += 0.2;
          q.multiply(
            new T.Quaternion().setFromAxisAngle(new V(0, 0, 1), Math.PI),
          );
        }
        return (
          o.position.distanceTo(pos) < 1e-7 && o.quaternion.angleTo(q) < 1e-6
        );
      }),
  };
})();
