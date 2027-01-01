// TRON 3.8 adaptation of the Elite applicator. Only the separate detail view
// demonstrates the dose. The 3.8 kit has no approved joint-by-joint lock list.
function threadLens(T, scene, renderer, host) {
  const ease = (u) => T.MathUtils.smoothstep(u, 0, 1);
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
  const lens = template.clone();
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

  const steel = new T.MeshStandardMaterial({
    color: 0x8fa2b9,
    roughness: 0.45,
    metalness: 0.48,
  });
  const profiled = ThreadForm.shade(steel.clone());
  const caption = document.createElement("span");
  const label = document.createElement("strong");
  badge.append(caption);
  return function render(cam, object, phase, spec, product, count) {
    badge.hidden = true;
    if (!object || phase <= 0 || phase > 1) return;
    const type = partTypes[object.userData.id];
    const local = [3, 5, 8, 75].includes(type)
      ? new V(0, -1, 0)
      : [12, 20, 26, 118].includes(type)
        ? new V(-1, 0, 0)
        : [67, 124].includes(type)
          ? new V(0, 1, 0)
          : type === 47
            ? new V(0, 0, -1)
            : new V(0, 0, 1);
    const dia =
      object.userData.illustratedDiameter ||
      (type === 124 || type === 67
        ? 2.5
        : Number(labels[type].match(/^M([0-9.]+)/)[1]));
    const scale = dia / 3;
    const bb = object.geometry.boundingBox;
    const end = Math.min(bb.min.dot(local), bb.max.dot(local));
    const half = 1.02,
      center = object.userData.threadCentre ?? end + 1.68 * scale;
    const anchor = object.localToWorld(local.clone().multiplyScalar(center));
    const w = host.clientWidth,
      h = host.clientHeight;
    const x = anchor.clone().project(cam).x;
    const compact = matchMedia(
      "(max-width:760px), (max-height:540px) and (orientation:landscape)",
    ).matches;
    const iw = Math.min(
        225,
        Math.max(124, Math.round(w * (compact ? 0.31 : 0.42))),
      ),
      ih = Math.min(
        Math.round(iw * 0.49),
        Math.round(h * (compact ? 0.23 : 0.34)),
      );
    if (ih < 44) return;
    // Avoid switching corners as the screw centre projects across x=0
    // during an orbit. The fork pivots stay in the upper right inset.
    if (badge.dataset.part !== String(object.userData.id))
      badge.dataset.corner = [118, 121].includes(object.userData.id)
        ? "right"
        : x > 0.1
          ? "left"
          : "right";
    const left = badge.dataset.corner === "left" ? 9 : w - iw - 9;

    badge.hidden = false;

    badge.dataset.part = object.userData.id;
    caption.textContent = count ? product + " · " + count : product;
    if (spec) {
      label.textContent = spec;
      if (!label.parentNode) badge.prepend(label);
    } else label.remove();
    badge.style.cssText =
      "left:" + left + "px;width:" + iw + "px;--lens:" + ih + "px";
    for (const line of badge.children) {
      line.style.fontSize = "";
      if (line.scrollWidth > iw)
        line.style.fontSize = parseFloat(getComputedStyle(line).fontSize)*(iw-5)/line.scrollWidth+"px";
    }
    const lensTop = badge.offsetTop + badge.clientTop + label.offsetHeight;
    bolt.geometry = object.geometry;
    // The assembly may mirror an entire side frame. The dose position and
    // shank axis above are in native part coordinates, so show the original
    // screw in this independent view while retaining its actual dimensions.
    bolt.scale.set(Math.abs(object.scale.x), Math.abs(object.scale.y), Math.abs(object.scale.z));
    bolt.material = object.geometry.attributes.threadUVW ? profiled : steel;
    bolt.quaternion.setFromUnitVectors(local, X);
    bolt.position.set(-center, 0, 0);
    animate(lens, phase, scale, half, false);
    // Fit the entire rotated CAD part, keeping the applicator anchored at the origin.
    // The nozzle moves, so only the bolt bounds should determine framing.
    camera.position.set(object.userData.illustratedDiameter && spec ? 42 : 8, 6, 90);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    bolt.updateMatrix();
    const bounds = bolt.geometry.boundingBox
      .clone()
      .applyMatrix4(
        new T.Matrix4().multiplyMatrices(
          camera.matrixWorldInverse,
          bolt.matrix,
        ),
      );
    const mid = bounds.getCenter(new V());
    const extent = bounds.getSize(new V());
    const top = Math.max(
      extent.y * 0.82,
      (extent.x * ih) / (1.68 * iw),
      4 * scale,
    );
    const right = (top * iw) / ih;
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
  };
}
// Schematic symbol for reference pages with no animated mesh.
function doseSymbol() {
  return '<svg class="doseSymbol" aria-hidden="true" viewBox="0 0 44 34"><path fill="#92a3b7" d="M1 26h42v7H1z"/><path d="M5 26l-2 7m7-7-2 7m7-7-2 7m7-7-2 7m7-7-2 7m7-7-2 7m7-7-2 7m7-7-2 7" stroke="#425773" stroke-width="1.6"/><g><path fill="#c12724" d="M16 0h14v6l-4 4h-6l-4-4z"/><path fill="#fff" stroke="#687d91" d="M20 10h6l-2 7h-2z"/></g><path fill="#005be0" d="M23 16q-6 8 0 8t0-8"/><ellipse fill="#0066eb" cx="23" cy="27" rx="6" ry="2.5"/></svg>';
}
