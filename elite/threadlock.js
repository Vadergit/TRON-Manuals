// One timeline for the actual CAD screw and the magnified applicator.
// Only positive manual callouts are eligible. A loose or factory assembly
// must not inherit the instruction from a later operation on the same part.
function createThreadlock(
  T,
  scene,
  renderer,
  host,
  shade,
  mat,
  shaftAxis,
  ease,
  threads,
) {
  const V = T.Vector3,
    X = new V(1, 0, 0),
    Y = new V(0, 1, 0);
  const badge = document.createElement("div");
  badge.className = "doseBadge";
  badge.hidden = true;
  host.append(badge);
  const detail = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 250);
  detail.environment = scene.environment;
  detail.background = new T.Color(0xf5f9ff);
  detail.add(new T.HemisphereLight(0xffffff, 0xb9c8dd, 1.35));
  const lamp = new T.DirectionalLight(0xffffff, 2.1);
  lamp.position.set(4, 8, 5);
  detail.add(lamp);
  const blue = new T.MeshPhysicalMaterial({
    side: T.DoubleSide,
    color: 0x0062ee,
    roughness: 0.2,
    clearcoat: 1,
    metalness: 0.08,
    emissive: 0x001666,
  });
  const red = new T.MeshStandardMaterial({ color: 0xc52b26, roughness: 0.46 });
  const ivory = new T.MeshStandardMaterial({
    color: 0xf8f6ed,
    roughness: 0.34,
  });
  const template = new T.Group(),
    tip = new T.Group();
  template.add(tip);
  function mesh(g, m, parent) {
    const o = new T.Mesh(g, m);
    parent.add(o);
    return o;
  }
  function tube(a, b, r, s, m) {
    mesh(new T.CylinderGeometry(s, r, b - a, 40), m, tip).position.y =
      (a + b) / 2;
  }
  tube(0, 6, 0.48, 1.48, ivory);
  tube(6, 7, 1.48, 2.3, ivory);
  tube(7, 8, 2.4, 2.4, red);
  tube(8, 11, 2.1, 2.1, red);
  tube(11, 16, 2.1, 5, red);
  tube(16, 27, 5, 5, red);
  tip.rotation.z = -0.23;
  const drop = mesh(new T.SphereGeometry(1, 32, 24), blue, template);
  const pos = drop.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i),
      s = 1 - 0.42 * y;
    pos.setXYZ(i, pos.getX(i) * s, y + 0.38 * y * y, pos.getZ(i) * s);
  }
  drop.geometry.computeVertexNormals();
  const film = new T.PlaneGeometry(1, 1, 48, 32);
  const patch = mesh(film, blue, template);
  patch.frustumCulled = false;
  const bead = mesh(new T.SphereGeometry(1, 24, 16), blue, template);
  const pool = [],
    lens = template.clone();
  detail.add(lens);
  const bolt = new T.Mesh();
  detail.add(bolt);
  function animate(group, u, scale, half, minimal) {
    const [nozzle, droplet, coat, bulb] = group.children;
    const ramp = (a, b) => ease((u - a) / (b - a));
    const land = ramp(0.33, 0.54),
      spread = ramp(0.52, 0.79);
    // Use the same size applicator for larger threads and the pinion shaft.
    const sizeFactor = Math.min(1, 1.35 / scale);
    nozzle.scale.setScalar(sizeFactor);
    nozzle.visible = u > 0 && u < 0.85;
    nozzle.position.y =
      1.5 +
      sizeFactor * (4.8 - 0.7 * ramp(0.22, 0.36)) +
      24 * (1 - ramp(0, 0.22) + ramp(0.55, 0.85));
    droplet.visible = u > 0.16 && u < 0.58;
    const size =
      (minimal ? 0.52 : 1) *
      sizeFactor *
      1.04 *
      ramp(0.16, 0.33) *
      (1 - ramp(0.515, 0.58));
    droplet.scale.set(size, size * (1.33 - 0.44 * land), size);
    droplet.position.y = 1.5 + sizeFactor * (2.6 * (1 - land) + 0.21);
    bulb.position.y = 1.5;
    bulb.scale.setScalar(
      (minimal ? 0.32 : 0.7) * sizeFactor * ramp(0.51, 0.56) * (1 - spread),
    );
    bulb.visible = u > 0.51 && u < 0.79;
    coat.visible = u > 0.51;
    group.scale.setScalar(scale);
    if (!coat.visible) return;
    const a = coat.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = (2 * (i % 49)) / 48 - 1,
        y = (2 * Math.floor(i / 49)) / 32 - 1;
      const angle = x * (minimal ? 0.13 + 0.32 * spread : 0.32 + 1.35 * spread);
      const along =
        half * y * (0.25 + 0.75 * spread) * Math.sqrt(Math.max(0, 1 - x * x));
      const radius =
        1.47 +
        (0.16 + 0.025 * Math.cos(along * 12.566 - angle)) *
          (1 - x ** 4) *
          (1 - y ** 4);
      a.setXYZ(i, along, radius * Math.cos(angle), radius * Math.sin(angle));
    }
    a.needsUpdate = true;
    coat.geometry.computeVertexNormals();
  }
  let active = [],
    paper = false;
  const batches = new Map();
  // Nominal shaft radii of the displayed CAD types (mm), independent of language.
  const radii = new Map();
  for (const [radius, types] of [
    [1, [22, 136]],
    [1.25, [206, 20, 198, 199, 24, 26, 34, 44, 92, 119, 161, 168]],
    [
      1.5,
      [
        2, 15, 19, 30, 31, 40, 62, 63, 64, 122, 123, 129, 131, 140, 141, 146,
        160, 189,
      ],
    ],
    [2, [6, 56, 57]],
    [3.5, [116]],
    [4, [71]],
    [4.5, [201]],
    [4.95, [51]],
  ])
    for (const type of types) radii.set(type, radius);
  function setup(row, tracks, pieces, plan) {
    batches.clear();
    bolt.clear();
    const page = +row[0];
    for (const track of tracks) {
      const id = track.object.userData.id;
      const pinion = row[4] === "pinion" && track.kind === "n";
      const canopyNut = row[4] === "capNut" && track.kind === "N";
      if (
        !track.studHolder &&
        !canopyNut &&
        !pinion &&
        !(track.rotation || ["s", "r"].includes(track.kind))
      )
        continue;
      if (
        !row[6].includes("Loctite 243") ||
        /Kein Loctite|Werkseitig gesichert|Noch nicht anziehen/i.test(row[6])
      )
        continue;
      if (
        [
          17, 166, 167, 168, 169, 364, 407, 408, 409, 410, 470, 502, 507,
        ].includes(id) ||
        (id >= 336 && id <= 343)
      )
        continue;
      if (page !== 52 && [144, 145, 219, 220, 489, 490].includes(id)) continue;
      // The ordinary latch nut engages the stationary housing thread, not the moving pin.
      const object = canopyNut
        ? pieces.get(id - 10)
        : id === 180
          ? pieces.get(174)
          : pinion
            ? pieces.get(123)
            : track.object;
      // Show the already mounted parts in the dosed thread's local coordinates.
      if (pinion || track.studHolder || track.washerId) {
        object.updateMatrix();
        const inverse = object.matrix.clone().invert();
        const previewParts = track.washerId ? [track.washerId] : pinion ? [124, 125] : [track.studHolder, plan.frontMount[2]];
        for (const id of previewParts) {
          const part = pieces.get(id);
          part.updateMatrix();
          const type = part.userData.type;
          const mesh = new T.Mesh(part.geometry, mat(type));
          mesh.matrixAutoUpdate = false;
          mesh.matrix.multiplyMatrices(inverse, part.matrix);
          mesh.userData.doseId = object.userData.id;
          if (track.washerId) mesh.userData.seat = mesh.matrix.clone();
          bolt.add(mesh);
        }
      }
      const type = object.userData.type;
      // Page 27 secures the holder end. The opposite tip enters the cross brace.
      const d = track.studHolder ? -shaftAxis[type] :
        canopyNut ? 2 : type === 71 ? 3 : pinion ? -3 : shaftAxis[type],
        axis = Math.abs(d) - 1;
      const local = new V().setComponent(axis, Math.sign(d));
      const bounds = object.geometry.boundingBox;
      const end =
        (d > 0 ? bounds.min : bounds.max).getComponent(axis) * Math.sign(d);
      const radius = radii.get(type);
      if (!radius) continue;
      const scale = radius / 1.5;
      // Short threaded ends stop before the neck of a ball or a bearing seat.
      const short = id === 572 ? 1.9 : {
        30: 1.8,
        31: 1.85,
        71: 2.05,
        116: 1.08,
        122: 2,
        140: 2.2,
        141: 2.2,
        161: 1.14,
        168: 1.5,
      }[type];
      // Place the dose on the same shoulder band the shader draws, clear of the pilot.
      const shoulder = type === 119 || type === 160 ? threads[type] : null;
      const half = canopyNut
        ? 0.42
        : type === 116
          ? 0.26
          : shoulder
            ? Math.min(1.4, (shoulder[2] - shoulder[1] - 0.5) / (2 * scale))
            : short
              ? Math.min(1.4, (short * 0.74) / scale)
              : pinion
                ? 0.47
                : type === 57
                  ? 0.92
                  : 1.58;
      // Nut bears at local Y=3.90 mm. Keep the blue film within its 3 mm width.
      const center = canopyNut
        ? 3.9
        : shoulder
          ? (Math.sign(d) * (shoulder[1] + shoulder[2])) / 2
          : end + (short ?? (pinion ? 2 : type === 57 ? 2.75 : 2.7 * scale));
      const batch = batches.get(track.slot) || [];
      track.dose = {
        object,
        local,
        center,
        scale,
        half,
        pinion,
        singleSpec: row[4] === "gearMesh"
          ? gearFasteners[track.index]
          : phaseData[row[4]]?.[track.slot]?.[3] || (() => {
              const desc = ["s","r"].includes(row[4]) ? fastenerInfo(row,track.slot)[1]
                : phaseData[row[4]]?.[track.slot]?.[1];
              if (!desc || /CAD|klären|nach Klärung|Steigung|\//.test(desc)) return;
              const sizes = desc.match(/M\d+(?:,\d+)? × \d+(?:,\d+)? mm/g);
              if (sizes?.length !== 1) return;
              return (desc.match(/^[A-Z] · /)?.[0] || "") + sizes[0];
            })(),
        crowded: pieces.size > 120,
        batch,
        index: batch.length,
      };
      batch.push(track);
      batches.set(track.slot, batch);
    }
  }
  function begin() {
    active = [];
  }
  // Hold at full extension until the drop has landed and the tip has cleared.
  const doseEnd = 0.5;
  const insertion = (u, finish = doseEnd) => Math.max(0, (u - finish) / (1 - finish));
  function timing(track, u, reverse) {
    if (!track.dose) return reverse ? Math.abs(2 * u - 1) : u;
    const start = reverse ? 0.26 : 0,
      finish = reverse ? 0.68 : doseEnd;
    const phase = (u - start) / (finish - start);
    if (track.fittingWasher) active.push({ track, phase: 0 });
    else if (phase > 0 && u < 0.9999) active.push({ track, phase });
    if (u < start) return reverse ? 1 - u / start : 0;
    return insertion(u, finish);
  }
  function basis(axis, up) {
    const z = new V().crossVectors(axis, up).normalize();
    return new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().makeBasis(axis, new V().crossVectors(z, axis), z),
    );
  }
  let preview = null;
  function prepare(cam, hide, classic) {
    badge.hidden = true;
    preview = null;
    for (const tool of pool) tool.visible = false;
    if (hide || paper) return;
    for (const [i, { track, phase }] of active.entries()) {
      const { object, local, center, scale, half, pinion } = track.dose;
      const axis = local.clone().applyQuaternion(object.quaternion);
      const anchor = object.position.clone().addScaledVector(axis, center);
      if (!pool[i]) {
        const tool = template.clone();
        tool.children[2].geometry = film.clone();
        scene.add(tool);
        pool.push(tool);
      }
      const tool = pool[i];
      const belowGear = [144, 145, 219, 220].includes(object.userData.id);
      // Reach the rear threads through the open underside, clear of the roof.
      const rearRelease =
        object.userData.type === 201 && object.userData.home.z > 0;
      const up = new V(
        0,
        rearRelease ? -1 : belowGear ? -0.35 : 1,
        rearRelease
          ? 0.48
          : pinion || belowGear
            ? 2
            : object.userData.id === 513
              ? 1.15
              : 0.32,
      ).applyQuaternion(cam.quaternion);
      if (
        object.userData.id === 28 ||
        [516, 517, 518, 519, 522, 523].includes(object.userData.id) ||
        Math.abs(axis.dot(up.clone().normalize())) > 0.95
      )
        up.copy(X).applyQuaternion(cam.quaternion);
      if ([518, 519].includes(object.userData.id)) up.negate();
      tool.position.copy(anchor);
      tool.quaternion.copy(basis(axis, up));
      if (!pinion && object === track.object && phase > 1) {
        const delta = object.quaternion
          .clone()
          .multiply(track.extended.clone().invert());
        tool.quaternion.premultiply(delta);
      }
      tool.visible = !classic;
      animate(tool, phase, scale, half, object.userData.type === 116);
      const [nozzle, drop] = tool.children;
      // Angle the tip into the cavity rather than through the canopy.
      const lean =
        object.userData.type === 201 ? (rearRelease ? 0.65 : 0.32) : 0;
      nozzle.rotation.z = lean || -0.23;
      nozzle.position.x = -(nozzle.position.y - 1.5) * Math.tan(lean);
      drop.position.x = -(drop.position.y - 1.5) * Math.tan(lean);
      if ((phase <= 1 || track.studHolder) && !preview) preview = { track, phase, anchor, classic };
    }
  }
  function render(cam) {
    if (!preview) return;
    const { track, phase, anchor } = preview;
    const { object, local, scale, half, center, pinion } = track.dose;
    const w = host.clientWidth,
      h = host.clientHeight;
    const x = anchor.clone().project(cam).x;
    const compact = matchMedia("(max-width:760px), (max-height:540px) and (orientation:landscape)").matches;
    const iw = Math.min(225, Math.max(124, Math.round(w * (compact ? .31 : .42)))),
      ih = Math.min(Math.round(iw * .49), Math.round(h * (compact ? .23 : .34)));
    if (ih < 44) return;
    const left = x > 0 ? 9 : w - iw - 9;

    badge.hidden = false;
    badge.dataset.part =
      pinion || object.userData.type === 201
        ? object.userData.id
        : track.object.userData.id;
    const { batch, index } = track.dose;
    const caption = document.createElement("span");
    badge.replaceChildren(caption);
    caption.textContent = track.fittingWasher ? tr("Scheibe aufschieben") :
      (object.userData.type === 116 ? "" : "Loctite 243 · ") +
      (object.userData.type === 116
        ? tr("Nur ganz wenig · vorne")
        : batch.length > 1
          ? index + 1 + " / " + batch.length
          : tr("mittelfest"));
    const singleSpec = track.dose.singleSpec;
    if (singleSpec) {
      const label = document.createElement("strong");
      label.textContent = ManualLanguages.spec(singleSpec);
      badge.prepend(label);
    }
    badge.style.cssText =
      "left:" + left + "px;width:" + iw + "px;--lens:" + ih + "px";
    // Keep the translated caption and dimensions in their own rows.
    for (const line of badge.children) {
      if (line.scrollWidth > iw)
        line.style.fontSize = parseFloat(getComputedStyle(line).fontSize) * (iw - 5) / line.scrollWidth + "px";
    }
    const lensTop = badge.offsetTop + badge.clientTop + (badge.querySelector("strong")?.offsetHeight || 0);
    if (
      ![116, 71, 6, 15].includes(object.userData.type) &&
      Math.abs(x) < 0.74 &&
      Math.abs(anchor.clone().project(cam).y) < 0.58 &&
      !preview.classic &&
      !track.dose.crowded &&
      !pinion &&
      (scale * 3 * w) / (cam.right - cam.left) > 22
    ) {
      badge.style.setProperty("--lens", "0px");
      return;
    }
    // Render a second view of the very same mesh. No substitute screw geometry.
    bolt.geometry = object.geometry;
    bolt.material = pinion
      ? shade(mat(51), object.userData.type, null)
      : shade(mat(19), object.userData.type, null);
    bolt.quaternion.setFromUnitVectors(local, X);
    // The exposed thread points left in the lens, the holder points along +X.
    lens.rotation.x = track.mountAngle || 0;
    if (track.studHolder) bolt.rotateOnWorldAxis(X, lens.rotation.x);
    bolt.position.set(-center, 0, 0);
    animate(lens, phase, scale, half, object.userData.type === 116);
    // Fit the entire rotated CAD part, keeping the applicator anchored at the origin.
    // The nozzle moves, so only the bolt bounds should determine framing.
    camera.position.set(8, 6, 90);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    bolt.updateMatrix();
    const view = new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse, bolt.matrix);
    const bounds = bolt.geometry.boundingBox.clone().applyMatrix4(view);
    for (const part of bolt.children) {
      part.visible = part.userData.doseId === object.userData.id;
      if (!part.visible) continue;
      if (part.userData.seat) {
        const at = distance => part.userData.seat.clone().setPosition(
          new V().setFromMatrixPosition(part.userData.seat).addScaledVector(local, -distance));
        part.matrix.copy(at(track.washerTravel));
        part.matrixWorldNeedsUpdate = true;
        part.material = mat(track.fittingWasher ? -1 : 61);
        // Keep the framing steady as the washer slides up the shank.
        const start = at(Math.abs(object.geometry.boundingBox.min.z) + 7);
        bounds.union(part.geometry.boundingBox.clone().applyMatrix4(view.clone().multiply(start)));
      }
      bounds.union(part.geometry.boundingBox.clone().applyMatrix4(view.clone().multiply(part.matrix)));
    }
    const mid = bounds.getCenter(new V());
    const extent = bounds.getSize(new V());
    const top = Math.max(extent.y * 0.82, extent.x * ih / (1.68 * iw), 4 * scale);
    const right = top * iw / ih;
    // Keep a little extra room above the thread for the drop.
    mid.y += top * 0.1;
    Object.assign(camera, {
      top: mid.y + top,
      bottom: mid.y - top,
      right: mid.x + right,
      left: mid.x - right,
    });
    camera.updateProjectionMatrix();
    const viewport = renderer.getViewport(new T.Vector4()),
      clip = renderer.getScissor(new T.Vector4()),
      test = renderer.getScissorTest();
    try {
      renderer.setViewport(left, h - lensTop - ih, iw, ih);
      renderer.setScissor(left, h - lensTop - ih, iw, ih);
      renderer.setScissorTest(true);
      renderer.render(detail, camera);
    } finally {
      renderer.setScissorTest(test);
      renderer.setScissor(clip);
      renderer.setViewport(viewport);
    }
  }
  function stageDuration(t, plan, mode) {
    const slot = Math.min(
      plan.stages.length - 1,
      Math.floor(t * plan.stages.length),
    );
    const size = batches.get(slot)?.length;
    if (plan.driver) return [3400, 6000, 3000, 4500][slot];
    if (plan.frontMount && slot === 1) return 6000;
    if (mode === "tailBracket" && slot === 1) return 6000;
    if (mode === "tailFit" && slot >= 2) return 5200;
    if (mode === "boomGuide" && slot === 0) return 6200;
    if (mode === "capNut" && slot >= endCapStages.length)
      return slot === endCapStages.length ? 12500 : 10500;
    if (mode === "mainGear") return slot === 3 ? 7100 : 4700;
    if (mode === "freewheel") return [6500, 4000, 5300, 4600, 6400, 4600, 9800][slot];
    if (mode === "mainshaft") return [5500,7400,4600,4600][slot];
    if (mode === "gearMesh") return size ? 8600 : 5200;
    if (mode === "edgeTrim") return slot ? 9400 : 6000;
    if (mode === "beltPusher" && slot === 5) return 7300;
    if (mode === "idlerCheck") return 7200;
    if (mode === "snapLocks") return 8500;
    if (!size) return 3300;
    if (mode === "pulley") return 15800;
    return Math.max(4400, 2200 * (1 + 0.62 * (size - 1)));
  }
  return {
    setup,
    begin,
    timing,
    insertion,
    prepare,
    render,
    stageDuration,
    setPaper(value) {
      paper = value;
    },
  };
}

// Schematic symbol for reference pages with no animated mesh.
function doseSymbol() {
  return '<svg class="doseSymbol" aria-hidden="true" viewBox="0 0 44 34"><path fill="#92a3b7" d="M1 26h42v7H1z"/><path d="M5 26l-2 7m7-7-2 7m7-7-2 7m7-7-2 7m7-7-2 7m7-7-2 7m7-7-2 7m7-7-2 7" stroke="#425773" stroke-width="1.6"/><g><path fill="#c12724" d="M16 0h14v6l-4 4h-6l-4-4z"/><path fill="#fff" stroke="#687d91" d="M20 10h6l-2 7h-2z"/></g><path fill="#005be0" d="M23 16q-6 8 0 8t0-8"/><ellipse fill="#0066eb" cx="23" cy="27" rx="6" ry="2.5"/></svg>';
}
