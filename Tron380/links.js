// One setup per pair. The 13 mm horn example (#232–257) has 44.82 mm
// between ball centres, less two 15 mm socket ends. Preserve the STEP ball poses.
const LinkBench = (() => {
  const gaps = [7.5, 14.8];
  const grooveY = 2.1;
  const entries = [
    [
      "2 × Pitchgestänge|2 × Pitch link|2 × 变距连杆",
      "CAD-Richtwert, vorläufig|Provisional CAD guide|暂定 CAD 参考值",
      "Beide gleich lang einstellen|Set both to the same length|两根等长",
    ],
    [
      "2 × Rollgestänge|2 × Aileron link|2 × 横滚连杆",
      "Richtwert, servoabhängig|Guide, depends on servo|随舵机而变的参考值",
      "Beide gleich lang einstellen|Set both to the same length|两根等长",
    ],
    [
      "Nickgestänge mit Versatz|Offset elevator link|带偏置的升降连杆",
      "CAD · 45.62 mm · M2.5 × 10",
      "Höhe 44,82 mm · Versatz 8,50 mm|Rise 44.82 mm · offset 8.50 mm|高度 44.82 mm · 偏置 8.50 mm",
    ],
  ];
  const instructions = [
    "Oben an der Nut ist das Linksgewinde, unten das Rechtsgewinde. Beide Pfannen gerade ansetzen und am Vierkant einstellen. Zwischen den inneren Kunststoffkanten messen. Die Öffnungen parallel ausrichten und bei 0° Pitch prüfen.|The groove marks the upper left-hand thread. The lower thread is right-hand. Start both sockets squarely and turn the square drive. Measure between the inner plastic faces. Align the bores parallel and check at zero pitch.|上端刻槽处为左旋螺纹，下端为右旋螺纹。对正两个球扣，转动方头调节。量取塑料球扣内端间距。两孔平行，零螺距时复核。",
    "Oben an der Nut ist das Linksgewinde, unten das Rechtsgewinde. Beide Pfannen gerade ansetzen und am Vierkant einstellen. Zwischen den inneren Kunststoffkanten messen. Bei Servomitte und 90° Hebelstellung prüfen, ob die Taumelscheibe waagrecht steht.|The groove marks the upper left-hand thread. The lower thread is right-hand. Start both sockets squarely and turn the square drive. Measure between the inner plastic faces. With servos centred and horns at 90°, check that the swashplate is level.|上端刻槽处为左旋螺纹，下端为右旋螺纹。对正两个球扣，转动方头调节。量取塑料球扣内端间距。舵机回中、舵臂呈90°时，检查十字盘是否水平。",
    "Die lange Gewindeseite von #261 in die obere Pfanne drehen. Das kurze Ende in den Gelenkblock #264 schrauben. Die untere Pfanne mit M2,5 × 10 von der Senkung her befestigen. 45,62 mm ist der schräge Abstand der Kugelmitten. Der Block bleibt versetzt.|Thread the long end of #261 into the upper socket, then the short end into block #264. Fit the lower socket with the M2.5 × 10 screw from the countersunk side. The diagonal centre distance is 45.62 mm. Keep the block offset.|将 #261 长螺纹端旋入上球扣，短端旋入 #264 连接块。从沉孔侧用 M2.5 × 10 固定下球扣。球心斜距为 45.62 mm。保留连接块偏置。",
  ];
  const gapText = (i) =>
    (i === 1 ? "≈ " : "") + decimal(gaps[i].toFixed(1)) + " mm";
  const instruction = (id) => {
    const i = id === 236 ? 0 : id === 232 ? 1 : 2;
    const [title, spec, care] = entries[i];
    return {
      title: L(title),
      spec: i === 2 ? decimal(spec) : gapText(i) + " · " + L(spec),
      care: L(care),
      kind: "caution",
    };
  };
  function copy(k) {
    if (k >= 2 && k <= 4) return L(instructions[k - 2]);
    if (k === 5)
      return L(
        "Die fertigen Pitchgestänge seitlich auf die Kugeln am Innenring und am Aluarm drücken. Beide Pfannen auf vollständigen Sitz und freie Bewegung prüfen. Roll- und Nickgestänge für Seite 52 bereitlegen.|Snap the pitch links onto the inner ring and arm balls from the side. Check full seating and free movement. Set aside the aileron and elevator links for page 52.|将变距连杆从侧面扣到内环和铝臂球头上，检查完全就位且活动顺畅。横滚和升降连杆留待第52页安装。",
      );
  }
  function shaft(T, length) {
    // One mesh for both the exploded bench and the installed link.
    const outer = new T.MeshStandardMaterial({
      color: 0xbbc9d8,
      metalness: 0.56,
      roughness: 0.34,
    });
    const root = new T.Mesh(
      new T.CylinderGeometry(0.99, 0.99, length, 36),
      outer,
    );
    const half = length / 2;
    for (const sign of [-1, 1]) {
      const h = half - 1.62;
      const end = new T.CylinderGeometry(1.17, 1.17, h, 48);
      ThreadForm.prepare(end, [[2.5, h, [0, 0, 0], [0, 1, 0], [0, 98]]]);
      const mesh = new T.Mesh(end, outer.clone());
      mesh.position.y = sign * (half - h / 2);
      ThreadForm.attach(mesh, sign > 0);
      root.add(mesh);
    }
    const block = new T.Mesh(
      new T.BoxGeometry(3.05, 3.24, 3.05),
      outer.clone(),
    );
    block.rotation.y = 0.43;
    const groove = new T.Mesh(
      new T.CylinderGeometry(1.19, 1.19, 0.55, 48),
      new T.MeshStandardMaterial({ color: 0x172637 }),
    );
    groove.position.y = grooveY;
    root.add(block, groove);
    return root;
  }
  function create(T, pieces, host, environment) {
    const scene = new T.Scene(),
      V = T.Vector3;
    scene.environment = environment;
    scene.add(new T.HemisphereLight(0xffffff, 0x9cb6cd, 1.5));
    const lamp = new T.DirectionalLight(0xffffff, 2);
    lamp.position.set(50, 48, 120);
    scene.add(lamp);
    const cv = document.createElement("canvas");
    cv.className = "wireLabels linkDimensions";
    cv.hidden = true;
    host.append(cv);
    function part(id) {
      const source = pieces.get(id);
      const o = new T.Mesh(source.geometry, source.material.clone());
      o.material.color.copy(source.userData.base);
      ThreadForm.attach(o);
      scene.add(o);
      return o;
    }
    const origin = (i) => pieces.get(i).userData.origin;
    const length = (a, b) => origin(a).distanceTo(origin(b));
    const samples = gaps.map((gap) => {
      const span = 30 + gap;
      const rod = shaft(T, span - 18);
      scene.add(rod);
      const top = part(227);
      ThreadForm.attach(top, true);
      return { span, rod, top, bottom: part(227) };
    });
    const elevator = [259, 260, 261, 264, 262].map(part);
    const mid = origin(259).clone().lerp(origin(260), 0.5);
    const measure = length(259, 260);
    let measurement, caption;
    function update(group, u) {
      const ease = (a, b) => T.MathUtils.smoothstep(u, a, b);
      for (const [i, { span, rod, top, bottom }] of samples.entries()) {
        top.visible = bottom.visible = rod.visible = i === group;
        if (!top.visible) continue;
        for (const [o, sign] of [
          [top, 1],
          [bottom, -1],
        ]) {
          const v = sign > 0 ? 1 - ease(0.05, 0.4) : 1 - ease(0.36, 0.73);
          const travel = 6.35 * v;
          o.position.set(0, sign * (span / 2 + travel), 0);
          o.rotation.set((sign * Math.PI) / 2, 0, 0);
          o.rotateOnWorldAxis(
            new V(0, 1, 0),
            -Math.PI * 4 * v + (group === 1 && sign > 0 ? Math.PI / 3 : 0),
          );
        }
        const face = (o) =>
          new V(0, 0, 15).applyQuaternion(o.quaternion).add(o.position);
        measurement = {
          label: L(entries[group][0]),
          title: gapText(group),
          top: face(top),
          bottom: face(bottom),
          seated: u >= 0.73,
        };
      }
      for (const [i, o] of elevator.entries()) {
        o.visible = group === 2;
        if (!o.visible) continue;
        const id = [259, 260, 261, 264, 262][i];
        o.position.copy(origin(id)).sub(mid);
        o.quaternion.copy(pieces.get(id).userData.rest);
        const w = 1 - ease(0.06, 0.34),
          d = 1 - ease(0.31, 0.55),
          r = 1 - ease(0.55, 0.68),
          q = 1 - ease(0.68, 0.91);
        if (id === 259) {
          o.position.y += 6 * w;
          o.rotateOnWorldAxis(new V(0, 1, 0), 4 * Math.PI * w);
        }
        if (id === 264) {
          o.position.y -= 3.6 * d;
          o.rotateOnWorldAxis(new V(0, 1, 0), -4 * Math.PI * d);
        }
        if (id === 260) o.position.y -= 7 * r;
        if (id === 262) {
          // Start above the recess only once the offset block has stopped turning.
          o.visible = u >= 0.55;
          o.position.y += 11 * q;
          o.rotateOnWorldAxis(
            new V(0, 1, 0),
            Math.PI * 6 * (1 - ease(0.75, 0.91)),
          );
        }
      }
      if (group === 2)
        measurement = {
          label: "#259 / #260",
          title: decimal(measure.toFixed(2)) + " mm",
          top: elevator[0].position,
          bottom: elevator[1].position,
          seated: u >= 0.68,
          elevator: true,
        };
      caption = L(
        group === 2
          ? "Mitte–Mitte · schräg|Centre to centre · diagonal|球心斜距"
          : "Innenmass · Kunststoff bis Kunststoff|Inside gap · plastic to plastic|两球扣内端间距",
      );
    }
    function draw(camera, bg) {
      const surface = bg ? document.createElement("canvas") : cv;
      const w = bg ? bg.width : host.clientWidth,
        h = bg ? bg.height : host.clientHeight;
      if (!w || !h) return bg;
      const d = bg ? 1 : Math.min(2, devicePixelRatio || 1);
      surface.width = w * d;
      surface.height = h * d;
      surface.hidden = false;
      const ctx = surface.getContext("2d");
      ctx.scale(d, d);
      if (bg) ctx.drawImage(bg, 0, 0);
      const size = Math.min(
        bg ? 30 : 17,
        Math.max(10, Math.min(w / (bg ? 25 : 32), h / (bg ? 18 : 25))),
      );
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold " + size + "px system-ui";
      function tag(x, y, value, c) {
        const m = ctx.measureText(value).width + 16;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.roundRect(x - m / 2, y - size * 0.88, m, size * 1.76, 5);
        ctx.fill();
        ctx.fillStyle = "white";
        ctx.fillText(value, x, y);
      }
      const { label, title, top, bottom, seated, elevator } = measurement;
      const project = (pt) => {
        const p = pt.clone().project(camera);
        return [((1 + p.x) * w) / 2, ((1 - p.y) * h) / 2];
      };
      const [a, b] = project(top),
        [c, e] = project(bottom);
      const desc = [label, caption, title];
      const line = (color, ...points) => {
        ctx.lineWidth = Math.max(1.5, size / 9);
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(...points[0]);
        for (const pt of points.slice(1)) ctx.lineTo(...pt);
        ctx.stroke();
      };
      const dot = (x, y, color) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(2.5, size * 0.18), 0, Math.PI * 2);
        ctx.fill();
      };
      const tx =
        (a + c) / 2 +
        (elevator
          ? Math.min(w * 0.153, h * 0.17)
          : -Math.min(w * 0.114, h * 0.15));
      const gapX = Math.max(
        ctx.measureText(title).width / 2 + 14,
        tx - w * 0.135,
      );
      const ty = (b + e) / 2;
      // Dimension only the seated plastic faces, never the exploded distance.
      if (
        (seated || elevator) &&
        Math.abs(e - b) > size * 1.6 &&
        Math.abs(a - c) < w * 0.15 &&
        tx > 30 &&
        tx < w - 30 &&
        b > 0 &&
        e < h
      ) {
        ctx.setLineDash(seated ? [] : [4, 4]);
        line("#267598", [a, b], [tx, b], [tx, e], [c, e]);
        ctx.setLineDash([]);
        for (const [x, y] of [
          [a, b],
          [c, e],
        ]) {
          dot(x, y, "#ff641b");
          ctx.fillRect(tx - 2, y - 2, 4, 4);
        }
        ctx.save();
        if (!elevator) line("#267598", [gapX, ty], [tx, ty]);
        ctx.translate(elevator ? tx : gapX, ty);
        if (elevator) ctx.rotate(-Math.PI / 2);
        tag(0, 0, title, "#174b6c");
        ctx.restore();
      }
      if (!elevator) {
        for (const [y, text, color] of [
          [grooveY, L("Linksgewinde|Left-hand thread|左旋螺纹"), "#a53c0c"],
          [-2.8, L("Rechtsgewinde|Right-hand thread|右旋螺纹"), "#34566e"],
        ]) {
          desc.push(text);
          const [cx, py] = project(new V(0, y, 0));
          // Start each leader at the visible edge so the dark groove remains readable.
          const x = cx + Math.abs((e - b) / (top.y - bottom.y)) * 1.15;
          const sign = Math.sign(y);
          const ly = Math.min(
            h - size * 3.6,
            Math.max(size * 3.6, py - sign * size * 2.2),
          );
          const half = ctx.measureText(text).width / 2 + 8;
          const lx = Math.min(w - half - 9, w * 0.775);
          if (py <= 0 || py >= h || Math.abs(e - b) < size || lx - half <= x)
            continue;
          line(
            color,
            [x, py],
            [x + (lx - half - x) * 0.42, ly],
            [lx - half, ly],
          );
          dot(x, py, color);
          tag(lx, ly, text, color);
        }
      }
      tag(w / 2, h - size * 1.5, label, "#27374d");
      ctx.fillStyle = "#1b405a";
      ctx.fillText(caption, w / 2, size * 1.3);
      surface.setAttribute("aria-label", desc.join(" · "));
      return surface;
    }
    return { scene, update, draw, cv };
  }
  function turn(o, u, distance = 12) {
    const p = (a, b) => THREE.MathUtils.smoothstep(u, a, b);
    const drive = p(0.025, 0.15) - p(0.84, 0.99);
    const withdraw = p(0.15, 0.32) - p(0.64, 0.84);
    o.translateZ(2 * drive + distance * withdraw);
    o.rotateZ(10 * Math.PI * drive);
  }
  return { instruction, copy, create, shaft, turn };
})();

// Same drilled, chamfered M2 nut for cyclic, Mini and illustrative Micro arms.
// Each ring goes around the axis, starting inside the bore on the bearing face.
function hornNutGeometry(T) {
  const profile = [
    [1.14, 0],
    [1.87, 0],
    [2, 0.16, true],
    [2, 1.44, true],
    [1.87, 1.6],
    [1.14, 1.6],
    [0.94, 1.4],
    [0.94, 0.2],
  ];
  const vertices = [],
    spans = [];
  const point = ([r, z, hex], i) => {
    const a = (i * Math.PI) / 36;
    const radius = hex ? r / Math.cos((((i % 12) - 6) * Math.PI) / 36) : r;
    return [radius * Math.cos(a), radius * Math.sin(a), z];
  };
  for (let j = 0; j < profile.length; j++) {
    const start = vertices.length / 3;
    const a = profile[j],
      b = profile[(j + 1) % profile.length];
    for (let i = 0; i < 72; i++) {
      vertices.push(
        ...point(a, i),
        ...point(a, i + 1),
        ...point(b, i + 1),
        ...point(a, i),
        ...point(b, i + 1),
        ...point(b, i),
      );
    }
    if (j === 6) spans.push(start, vertices.length / 3 - start);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  ThreadForm.prepare(geometry, [[-2, 1.6, [0, 0, 0.8], [0, 0, 1], spans]]);
  return geometry;
}
// The four M2 nuts are not exported. Locate their seats using each horn's
// rear face measured along the stud axis. Keep the nuts with their studs
// on all later pages, also when moving the completed horn onto its spline.
function hornHardware(T, pieces, scene, host) {
  const V = T.Vector3,
    root = new T.Group(),
    cv = document.createElement("canvas");
  scene.add(root);
  cv.className = "wireLabels hornDimensions";
  cv.hidden = true;
  host.append(cv);
  const geo = hornNutGeometry(T);
  const list = [
    [266, 267, 6, 1],
    [269, 257, 6.3, 1],
    [268, 258, 6.3, 3],
    [172, 86, 6.75, 1],
  ].map(([arm, id, depth, stage]) => {
    const nut = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ metalness: 0.53, roughness: 0.38 }),
    );
    root.add(nut);
    ThreadForm.attach(nut);
    const stud = pieces.get(id),
      horn = pieces.get(arm),
      axis = new V(0, -1, 0).applyQuaternion(stud.userData.rest).normalize();
    const from = horn.userData.origin,
      through = stud.userData.origin.clone().sub(from);
    const radius = through.addScaledVector(axis, -through.dot(axis)).length();
    return { arm, id, depth, stage, nut, axis, horn, stud, radius };
  });
  let lines = [];
  function update(model, t, selected, proof) {
    const u = t * model.phases.length;
    lines = [];
    if (model.number === 41 && model.ids.includes(174) && u < 2) {
      const pivot = new V(63.65, -16.41, -14.1);
      lines.push([
        pivot,
        pivot.clone().add(new V(0, 13.5, 0)),
        decimal("13.5 mm *"),
      ]);
    }
    if (model.number === 41 && u >= 4 && !proof) {
      const mini = model.ids.includes(85);
      const pivot = mini
        ? pieces.get(172).position.clone()
        : new V(63.65, -89.41, 12.4);
      lines.push([pivot, pivot.clone().add(new V(0, 13.5, 0)), "90°", "tail"]);
    }
    for (const o of list) {
      const { arm, id, depth, stage, nut, axis, horn, stud } = o;
      const prepare =
        model.number === (arm === 172 ? 41 : 31) &&
        !model.repair &&
        !model.service;
      const a = prepare && !proof ? u - stage : 1,
        gap =
          (arm === 172 ? 10 : 7) * (1 - T.MathUtils.smoothstep(a, 0.32, 0.71)) +
          1.6 * (1 - T.MathUtils.smoothstep(a, 0.71, 0.97));
      nut.visible = horn.visible && stud.visible && a >= -1e-8;
      if (nut.visible) {
        nut.position.copy(stud.position).addScaledVector(axis, depth + gap);
        nut.quaternion.setFromUnitVectors(new V(0, 0, 1), axis);
        nut.rotateZ((2 * Math.PI * Math.min(1.6, gap)) / ThreadForm.pitch(2));
        const m = nut.material;
        m.color.set(a < 1 && selected === null ? 0xff641b : 0xa9b9ce);
        m.opacity = selected === arm ? 1 : stud.material.opacity;
        m.transparent = m.opacity < 1;
        m.depthWrite = !m.transparent;
      }
      if (
        model.number === 37 &&
        !model.repair &&
        !proof &&
        u >= 8.2 &&
        [266, 269].includes(arm) &&
        stud.visible &&
        horn.visible
      ) {
        lines.push([horn.position.clone(), stud.position.clone(), "90°", true]);
      }
      if (
        prepare &&
        !(arm === 172 && u >= 2) &&
        stud.visible &&
        horn.visible &&
        a >= -1 &&
        a <= 1
      ) {
        // Page 31 shows the common setup radius. Preserve the actual CAD
        // radius for the inventory, audit, and the independent X15 drawing.
        const end = stud.userData.origin
          .clone()
          .addScaledVector(axis, 4)
          .add(horn.position)
          .sub(horn.userData.origin);
        const start = horn.position
          .clone()
          .addScaledVector(axis, end.clone().sub(horn.position).dot(axis));
        lines.push([
          start,
          end,
          arm === 172 ? decimal(String(+o.radius.toFixed(1))) + " mm" : "13 mm",
        ]);
      }
    }
  }
  function measure(camera, bg) {
    if (!lines.length) return bg;
    const out = bg ? document.createElement("canvas") : cv;
    const w = bg ? bg.width : host.clientWidth,
      h = bg ? bg.height : host.clientHeight;
    if (!w || !h) return bg;
    const d = bg ? 1 : Math.min(2, devicePixelRatio || 1);
    out.width = w * d;
    out.height = h * d;
    out.hidden = false;
    const ctx = out.getContext("2d");
    ctx.scale(d, d);
    if (bg) ctx.drawImage(bg, 0, 0);
    const pt = (v) => {
      const p = v.clone().project(camera);
      return [((1 + p.x) * w) / 2, ((1 - p.y) * h) / 2];
    };
    const size = Math.min(24, Math.max(11, Math.min(w / 33, h / 21)));
    ctx.font = "bold " + size + "px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const [a, b, s, square] of lines) {
      let [x, y] = pt(a),
        [xx, yy] = pt(b);
      if (square) {
        // Project the centreline and the future vertical pushrod in the horn plane.
        const q = (t, h) =>
          square === "tail"
            ? pt(new V(a.x + h, a.y + t * (b.y - a.y), a.z))
            : pt(new V(b.x, b.y + h, b.z + t * (a.z - b.z)));
        ctx.save();
        for (const [color, width] of [
          ["white", 4],
          ["#154760", 2],
        ]) {
          ctx.lineWidth = width;
          ctx.strokeStyle = color;
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.moveTo(...q(1, 0));
          ctx.lineTo(...q(0, 0));
          ctx.lineTo(...q(0, 3.4));
          ctx.lineTo(...q(0.26, 3.4));
          ctx.lineTo(...q(0.26, 0));
          ctx.stroke();
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(...q(0, 3.4));
          ctx.lineTo(...q(0, 15));
          ctx.stroke();
        }
        ctx.setLineDash([]);
        for (const t of [0, 1]) {
          ctx.beginPath();
          ctx.arc(...q(t, 0), 3.5, 0, Math.PI * 2);
          ctx.fillStyle = "#ff631a";
          ctx.strokeStyle = "white";
          ctx.fill();
          ctx.stroke();
        }
        const [tx, ty] = q(0.62, 8);
        const tw = ctx.measureText(s).width + size;
        ctx.fillStyle = "#153e59";
        ctx.beginPath();
        ctx.roundRect(tx - tw / 2, ty - size * 0.84, tw, size * 1.68, 5);
        ctx.fill();
        ctx.fillStyle = "white";
        ctx.fillText(s, tx, ty);
        ctx.restore();
        continue;
      }
      const vertical = Math.abs(xx - x) < Math.abs(yy - y);
      if (vertical) {
        [x, y] = [y, x];
        [xx, yy] = [yy, xx];
      }
      if (Math.abs(xx - x) < Math.min(w, h) * 0.079) continue;
      const left = vertical
        ? s.startsWith(decimal("13.5")) && lines.length === 1
          ? Math.max(2 * size, Math.min(y, yy) - 0.29 * Math.min(w, h))
          : Math.min(w - 1.9 * size, Math.max(y, yy) + Math.min(w, h) * 0.25)
        : Math.max(y, yy) + h * 0.21;
      if (left > (vertical ? w : h) - size) continue;
      const p = (a, b) => (vertical ? [b, a] : [a, b]);
      ctx.strokeStyle = "#235777";
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(...p(x, y));
      ctx.lineTo(...p(x, left));
      ctx.lineTo(...p(xx, left));
      ctx.lineTo(...p(xx, yy));
      ctx.stroke();
      for (const [cx, cy] of [
        [x, y],
        [xx, yy],
      ]) {
        ctx.fillStyle = "#ff631a";
        ctx.beginPath();
        ctx.arc(...p(cx, cy), 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(...p(cx, left), 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
      const tw = ctx.measureText(s).width + size;
      const [tx, ty] = p((x + xx) / 2, left);
      ctx.save();
      ctx.translate(tx, ty);
      if (vertical) ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = "#153e59";
      ctx.beginPath();
      ctx.roundRect(-tw / 2, -size * 0.84, tw, size * 1.68, 5);
      ctx.fill();
      ctx.fillStyle = "white";
      ctx.fillText(s, 0, 0);
      ctx.restore();
    }
    out.setAttribute("aria-label", lines.map((a) => a[2]).join(" / "));
    return out;
  }
  return {
    root,
    cv,
    update,
    measure,
    tailNut: list.find(o => o.arm === 172).nut,
    measuring: () => lines.length > 0,
    audit: () =>
      list
        .filter((o) => o.nut.visible)
        .map((o) => [
          o.id,
          o.radius,
          o.nut.position.distanceTo(o.stud.position) - o.depth,
        ]),
  };
}
