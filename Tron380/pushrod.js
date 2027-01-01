// The 3.8 end fitting has a single STEP solid with a threaded tip. There
// is no separate Elite stud. Both nozzles follow the local sleeve bore.
function tailWorkshop(T, scene, pieces) {
  const V = T.Vector3;
  const root = new T.Group();
  scene.add(root);
  const gold = new T.MeshStandardMaterial({
    color: 0xffab08,
    emissive: 0x613000,
    roughness: 0.24,
    side: T.DoubleSide,
  });
  const barrel = new T.MeshStandardMaterial({
    color: 0x1e5965,
    roughness: 0.42,
    side: T.DoubleSide,
  });
  const tip = new T.MeshStandardMaterial({
    color: 0x8c9eac,
    roughness: 0.28,
    side: T.DoubleSide,
  });
  function pipe(parent, material, a, b, r, s, open = false) {
    const o = new T.Mesh(
      new T.CylinderGeometry(s, r, b - a, 48, 1, open),
      material,
    );
    o.rotation.x = Math.PI / 2;
    o.position.z = (a + b) / 2;
    parent.add(o);
    return o;
  }
  const tools = [169, 171].map((id) => {
    const g = new T.Group(),
      nozzle = new T.Group();
    root.add(g);
    g.add(nozzle);
    pipe(nozzle, tip, 0, 17, 0.33, 0.56);
    pipe(nozzle, barrel, 17, 20, 0.56, 2.05);
    pipe(nozzle, barrel, 20, 26, 2.05, 2.05);
    const drop = new T.Mesh(new T.SphereGeometry(1, 32, 16), gold);
    g.add(drop);
    const film = pipe(g, gold, 0, 1, 1.47, 1.47, true);
    return { id, g, nozzle, drop, film };
  });
  const rod = pieces.get(170),
    guide = pieces.get(147),
    curved = rod.geometry;
  const bracket = guide.geometry,
    position = bracket.attributes.position,
    original = position.array.slice();
  let flex = 0;
  function openSlot(amount) {
    if (flex === amount) return;
    flex = amount;
    for (let j = 0; j < position.count; j++) {
      const z = -original[3 * j] - 2,
        y = original[3 * j + 1] + 18;
      const normal = z * 0.5 + y * 0.8660254;
      const reach = z * 0.8660254 - y * 0.5;
      const factor =
        T.MathUtils.smoothstep(reach, -1.2, 1.3) *
        (1 - T.MathUtils.smoothstep(Math.hypot(y, z), 2.8, 5.35));
      const gap = 0.72 * amount * factor * Math.sign(normal);
      position.setXYZ(
        j,
        original[3 * j] - 0.5 * gap,
        original[3 * j + 1] + 0.8660254 * gap,
        original[3 * j + 2],
      );
    }
    position.needsUpdate = true;
    bracket.computeVertexNormals();
  }
  const label = document.createElement("div");
  label.className = "pushLabel";
  label.hidden = true;
  function reset(n) {
    rod.geometry = n === 25 ? rod.userData.straight : curved;
    root.visible = false;
    label.hidden = true;
    openSlot(0);
    rod.userData.tailFlex(0, 0);
  }
  function pose(model, u, proof) {
    const n = model.number,
      ease = (a, b) => T.MathUtils.smoothstep(u, a, b);
    const home = (i) => pieces.get(i).userData.origin;
    const shift = (i, d) => pieces.get(i).position.copy(home(i)).add(d);
    if (n === 25) {
      for (const { id, g, nozzle, drop, film } of tools) {
        // Run each nozzle only when its own end is in the close-up.
        const local = id === 169 ? u : 1 + (u - 3.36) / .64;
        const phase = id === 169 || u >= 4 ? u - (id === 169 ? 0 : 2) : local;
        const ease = (a,b) => T.MathUtils.smoothstep(phase,a,b);
        const o = pieces.get(id),
          axis = new V(0, 0, 1).applyQuaternion(o.userData.rest);
        // Keep the 26 mm applicator clear at the 22 mm approach position.
        const offset = 49 * (1 - ease(2.05, 2.95));
        shift(id, axis.clone().multiplyScalar(-offset));
        o.userData.pending = false;
        g.quaternion.copy(o.userData.rest);
        g.position.copy(o.position);
        const feed = ease(1.12, 1.4) - ease(1.68, 1.93);
        nozzle.visible = phase >= 1 && phase < 2;
        nozzle.position.z = 22 - 16.3 * feed;
        nozzle.position.y = 10 * (1 - ease(1, 1.12) + ease(1.93, 2));
        const flow = ease(1.39, 1.52) - ease(1.55, 1.7);
        drop.visible = flow > 0;
        drop.scale.set(0.76 * flow, 0.76 * flow, 0.88 * flow);
        drop.position.set(0, 0, 5.35);
        const spread = ease(1.47, 1.83);
        const len = (10 + 5 * ease(2.55, 2.96)) * spread;
        film.visible = len > 0.01;
        film.scale.y = Math.max(0.001, len);
        film.position.z = 3.85 + len / 2;
        const socket = id === 169 ? 167 : 168;
        if (!model.ids.includes(socket)) continue;
        const link = pieces.get(socket),
          travel = 19 * (1 - T.MathUtils.smoothstep(u,6.23,6.8));
        const turn = new T.Quaternion().setFromAxisAngle(
          axis,
          -6 * Math.PI * Math.min(1, travel / 9),
        );
        link.position
          .copy(home(socket))
          .sub(home(id))
          .applyQuaternion(turn)
          .add(home(id))
          .addScaledVector(axis, -travel - offset);
        link.quaternion.copy(link.userData.rest).premultiply(turn);
        link.userData.pending = u < 6 && !proof;
      }
    }
    if (n === 26) {
      const unit = 48 * (1 - ease(1.08, 1.95));
      for (const i of model.fixed) pieces.get(i).position.x = home(i).x + unit;
      pieces.get(146).userData.pending = false;
      pieces.get(146).position.copy(home(146));
      guide.position.copy(home(147));
      guide.position.x -= 266 * (1 - ease(0.05, 0.89));
      // Build the fin off the boom. The screws are attached to #166 and
      // both backing plates slide over their tips before the unit approaches.
      const away = 1 - ease(5.04, 5.49);
      const pack = new V(-32 * away, 35 * away, 46 * (1 - ease(5.5, 5.98)));
      for (const id of [166, 164, 165]) {
        shift(id, pack);
        if (id !== 166)
          pieces.get(id).position.z -=
            12 * (1 - ease(id === 164 ? 3.12 : 4.08, id === 164 ? 3.89 : 4.83));
        if (id === 166) pieces.get(id).userData.pending = u < 2;
      }
      // The rod enters through the diagonal split, not through the guide end.
      // Move with both sockets in place. The rear socket still clears its ball.
      const travel = 12 * (1 - ease(11.1, 11.87));
      const div = new V(0, -travel * 0.5, travel * 0.8660254);
      const lift = 5.45 * (1 - ease(12.16, 12.89));
      const front = model.micro ? 4.5 : 5.2;
      for (const i of [167, 168, 169, 170, 171])
        if (model.ids.includes(i)) {
          shift(i, div);
          if (i === 167 || i === 169) pieces.get(i).position.z += front;
          if (i === 168 || i === 171) {
            pieces.get(i).position.y -= lift;
            pieces.get(i).position.z -= div.z;
          }
        }
      rod.userData.tailFlex(front, lift, -div.z);
      openSlot(
        T.MathUtils.smoothstep(6 - travel, 0, 2.5) *
          T.MathUtils.smoothstep(travel, 0, 0.34),
      );
    }
  }
  function show(model, t, selected, proof, section) {
    const u = t * model.phases.length;
    root.visible =
      model.number === 25 &&
      !model.service &&
      !model.repair &&
      selected === null &&
      u >= 1 &&
      u < 5.1;
    label.hidden =
      proof ||
      model.service ||
      model.repair ||
      selected !== null ||
      ![25, 26].includes(model.number);
    if (label.hidden) return;
    const msg =
      model.number === 25
        ? u < 1
          ? "CFK · 2 × 3 × 463 mm"
          : u < 2
            ? "2K-Epoxidharz · schematisch|Two-part epoxy · illustrative|双组分环氧胶 · 示意"
            : u < 3
              ? "Servo · CFK|Servo · carbon|舵机端 · 碳管"
              : u < 4
                ? "Heckrotor · 2K-Epoxidharz|Tail · epoxy|尾端 · 环氧胶"
                : u < 5
                  ? "Heckrotor · CFK|Tail · carbon|尾端 · 碳管"
                  : u < 6
                    ? "Beide Enden fixieren|Secure both ends|固定两端"
                    : u < 6.8
                      ? "Kugelpfanne aufdrehen|Thread on ball link|旋入球头扣"
                  : !model.micro
                    ? "Mini · CAD ≈ 502,5 mm Mitte–Mitte|Mini · CAD ≈ 502.5 mm centre to centre|Mini · 模型中心距约 502.5 mm"
                    : "Micro · Anschluss prüfen|Micro · verify linkage|Micro · 核对连接"
        : u < 1
          ? "Führung · ca. 249 mm ab Rohranfang|Guide · approx. 249 mm from front|导向座 · 距管前端约 249 mm"
          : u < 2
            ? ""
            : u < 3
              ? "2 × M2,5 × 6 mm *|2 × M2.5 × 6 mm *|2 × M2.5 × 6 mm *"
              : u < 4
                ? "#164 · CFK · 1,6 mm|#164 · Carbon · 1.6 mm|#164 · 碳板 · 1.6 mm"
                : u < 5
                  ? "#165 · Gehäusestütze|#165 · Support|#165 · 支撑片"
                  : u < 6
                    ? "Finne komplett ansetzen|Fit the complete fin|整体安装垂尾"
                    : u < 11
                      ? ""
                      : u < 12
                        ? "Seitlich einklipsen|Snap in through side slot|从侧面卡入"
                        : "Pfanne auf die Kugel drücken|Snap socket onto ball|球头扣压到球上";
    label.classList.toggle("gold", model.number === 25 && ((u >= 1 && u < 2) || (u >= 3 && u < 4)));
    label.hidden = !msg;
    label.textContent = L(msg);
  }
  return { pose, reset, show, label, root };
}
