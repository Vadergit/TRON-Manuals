// Parametric illustrations. Local +Y is the hardware axis, head faces outward.
window.Mechanics = (() => {
  if (!window.THREE) return null;
  const T = THREE,
    PI = Math.PI,
    tau = 2 * PI,
    V = T.Vector3;
  const X = [0, 0, -PI / 2],
    Z = [PI / 2, 0, 0],
    down = [PI, 0, 0];
  const mat = (color, metalness = 0.75, roughness = 0.31) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const silver = mat(0x9aa8b6, 0.83, 0.28),
    edge = mat(0xf2f6fa, 0.88, 0.2),
    steel = mat(0x697886, 0.86, 0.24),
    dark = mat(0x212934, 0.56, 0.36),
    black = mat(0x080c12, 0.1, 0.54),
    brass = mat(0xd2a056, 0.72, 0.32),
    orange = mat(0xff580d, 0.33, 0.28),
    blue = mat(0x096ef2, 0.16, 0.28),
    green = mat(0x52b338, 0.1, 0.35),
    carbon = mat(0x293643, 0.34, 0.48);
  const clamp = (x) => Math.max(0, Math.min(1, x)),
    smooth = (x) => x * x * (3 - 2 * x),
    ease = (t, a = 0, b = 1) => smooth(clamp((t - a) / (b - a)));
  const paint = (t, a, b) => a + (b - a) * t;
  const sides = [-1, 1];
  function add(p, o, x = 0, y = 0, z = 0, rot) {
    p.add(o);
    o.position.set(x, y, z);
    if (rot) o.rotation.set(...rot);
    return o;
  }
  function group(p, ...args) {
    return add(p, new T.Group(), ...args);
  }
  function mesh(p, g, m, ...args) {
    const o = new T.Mesh(g, m);
    o.castShadow = o.receiveShadow = true;
    return add(p, o, ...args);
  }
  function ball(p, r, m, ...args) {
    return mesh(p, new T.SphereGeometry(r, 24, 16), m, ...args);
  }
  function lathe(p, path, m, ...args) {
    return mesh(
      p,
      new T.LatheGeometry(
        path.map((q) => new T.Vector2(...q)),
        64,
      ),
      m,
      ...args,
    );
  }
  function ring(p, r, h, b, m, ...args) {
    const a = h / 2,
      c = Math.min(0.28, h * 0.18, (r - b) * 0.23);
    return lathe(
      p,
      [
        [b, -a + c],
        [b + c, -a],
        [r - c, -a],
        [r, -a + c],
        [r, a - c],
        [r - c, a],
        [b + c, a],
        [b, a - c],
        [b, -a + c],
      ],
      m,
      ...args,
    );
  }
  function torus(p, r, d, m, ...args) {
    return mesh(
      p,
      new T.TorusGeometry(r, d, 12, 52).rotateX(PI / 2),
      m,
      ...args,
    );
  }
  function plate(
    p,
    w,
    h,
    d,
    m,
    x = 0,
    y = 0,
    z = 0,
    rot,
    holes = [],
    round = 1,
  ) {
    const s = new T.Shape(),
      a = w / 2,
      b = d / 2,
      c = Math.min(round, a, b);
    s.moveTo(-a + c, -b);
    s.lineTo(a - c, -b);
    s.quadraticCurveTo(a, -b, a, -b + c);
    s.lineTo(a, b - c);
    s.quadraticCurveTo(a, b, a - c, b);
    s.lineTo(-a + c, b);
    s.quadraticCurveTo(-a, b, -a, b - c);
    s.lineTo(-a, -b + c);
    s.quadraticCurveTo(-a, -b, -a + c, -b);
    for (const [u, v, r] of holes) {
      let q = new T.Path();
      q.absarc(u, -v, r, 0, tau, true);
      s.holes.push(q);
    }
    const e = Math.min(0.14, h / 6),
      geo = new T.ExtrudeGeometry(s, {
        depth: h - e * 2,
        bevelSegments: 2,
        bevelThickness: e,
        bevelSize: e,
        curveSegments: 10,
      });
    geo.translate(0, 0, -h / 2 + e).rotateX(-PI / 2);
    return mesh(p, geo, m, x, y, z, rot);
  }
  function hex(p, r, b, h, m, x, y, z, socket = false) {
    const shape = new T.Shape(),
      path = new T.Path();
    function polygon(o, R) {
      for (let j = 0; j <= 6; j++) {
        const a = (j * tau) / 6;
        o[j ? "lineTo" : "moveTo"](R * Math.cos(a), R * Math.sin(a));
      }
    }
    if (socket) {
      shape.absarc(0, 0, r, 0, tau);
      polygon(path, b);
    } else {
      polygon(shape, r);
      path.absarc(0, 0, b, 0, tau, true);
    }
    shape.holes.push(path);
    return mesh(
      p,
      new T.ExtrudeGeometry(shape, {
        depth: h - 0.18,
        bevelThickness: 0.09,
        bevelSize: 0.07,
        bevelSegments: 2,
        curveSegments: 20,
      })
        .translate(0, 0, -h / 2 + 0.09)
        .rotateX(-PI / 2),
      m,
      x,
      y,
      z,
    );
  }
  function thread(p, r, len, pitch, m) {
    const count = Math.ceil((len / pitch) * 24),
      vertex = [],
      index = [];
    for (let j = 0; j <= count; j++) {
      let a = (j / 24) * tau,
        y = -len + (j / 24) * pitch;
      for (let [dr, dy] of [
        [-0.19, -0.42],
        [0, -0.06],
        [0, 0.06],
        [-0.19, 0.42],
      ])
        vertex.push(
          (r + dr) * Math.cos(a),
          y + dy * pitch,
          -(r + dr) * Math.sin(a),
        );
      if (j)
        for (let k = 0; k < 3; k++) {
          let i = j * 4 + k;
          index.push(i - 4, i, i + 1, i - 4, i + 1, i - 3);
        }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(vertex, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return mesh(p, g, m);
  }
  function bolt(p, d, len, x, y, z, rot, head = dark, set = false) {
    const g = group(p, x, y, z, rot),
      r = d / 2,
      pitch = { 2: 0.4, 2.5: 0.45, 3: 0.5, 4: 0.7, 5: 0.8 }[d] || d / 6;
    const R = set ? r * 0.96 : r * 1.67,
      H = set ? 0.22 * d : d * 0.9;
    ring(g, r - 0.16, len, 0, steel, 0, -len / 2);
    thread(g, r, Math.min(len, d * 5), pitch, steel).position.y = -Math.max(
      0,
      len - d * 5,
    );
    ring(g, R, H * 0.54, 0, head, 0, H * 0.27);
    hex(g, R - 0.05, r * 0.9, H * 0.46, head, 0, H * 0.77, 0, true);
    ring(g, r * 0.82, 0.06, 0, black, 0, H * 0.7);
    // Contrasting radial witness line makes rotation visible at small sizes.
    plate(
      g,
      R * 0.4,
      0.08,
      0.34,
      head === orange ? black : orange,
      R * 0.75,
      H + 0.07,
      0,
      null,
      [],
      0.05,
    );
    if (head === orange)
      plate(
        g,
        0.11,
        H * 0.81,
        0.36,
        black,
        R - 0.02,
        H * 0.49,
        0,
        null,
        [],
        0.03,
      );
    g.userData = { pitch, len, d };
    return g;
  }
  function bearing(p, r, h, b, x = 0, y = 0, z = 0, rot) {
    const g = group(p, x, y, z, rot);
    ring(g, r, h, r * 0.85, edge);
    ring(g, r * 0.7, h, b, silver);
    ring(g, r * 0.86, h * 0.83, r * 0.68, dark);
    for (let k of sides) torus(g, r * 0.78, 0.09, steel, 0, k * h * 0.42);
    return g;
  }
  function build(key, phase, hard) {
    const root = new T.Group(),
      moves = [];
    let yaw = 0.52,
      pitch = 0.35,
      tilt = 0.0;
    const active = (k) => (k === phase ? orange : dark);
    function timeline(k, t, a = 0, b = 1) {
      return k < phase ? 1 : k > phase ? 0 : ease(t, a, b);
    }
    function slide(g, axis, from, to, k, a = 0.06, b = 0.92) {
      moves.push(
        (t) => (g.position[axis] = paint(timeline(k, t, a, b), from, to)),
      );
      return g;
    }
    function drive(g, k, gap, seat, engaged = 0, from = 0.04, to = 0.96) {
      const base = g.position.clone(),
        v = new V(0, 1, 0).applyQuaternion(g.quaternion),
        q = g.quaternion.clone();
      const bite = engaged || Math.min(g.userData.len * 0.6, gap * 0.68);
      moves.push((t) => {
        const f = typeof k === "function" ? k(t) : timeline(k, t, from, to);
        const approach = ease(f, 0, 0.39),
          turn = clamp((f - 0.39) / 0.61);
        g.position
          .copy(base)
          .addScaledVector(
            v,
            seat + (gap - bite) * (1 - approach) + bite * (1 - turn),
          );
        g.quaternion.copy(q);
        g.rotateY(((1 - turn) * tau * bite) / g.userData.pitch);
      });
      return g;
    }
    const circum = (n, r, cb, start = 0) => {
      for (let i = 0; i < n; i++) {
        let a = (i * tau) / n + start;
        cb(Math.cos(a) * r, Math.sin(a) * r, i, a);
      }
    };
    function hub(parent) {
      const h = group(parent);
      ring(h, 10, 33, 6.9, silver, 0, 0, 0, X);
      for (let side of sides) {
        ring(h, 10.35, 2.6, 7, edge, side * 15.3, 0, 0, X);
        ring(h, 10.05, 0.6, 7, steel, side * 13.6, 0, 0, X);
      }
      ring(h, 8.6, 16, 5.1, silver, 0, -12);
      ring(h, 9, 2, 5.1, edge, 0, -19);
      plate(h, 17, 5, 16, silver, 0, -14, 0, null, [[0, 0, 5.1]], 3);
      for (let z of sides) {
        ring(h, 3.5, 1.4, 1.6, steel, 0, -14, z * 8, Z);
        ring(h, 2, 0.4, 0, black, 0, -14, z * 8.5, Z);
      }
      plate(h, 15, 1.3, 8, dark, 0, 9.8, 0, null, [], 2);
      for (let i of sides) ring(h, 1.1, 0.4, 0, steel, i * 5, 10.5);
      return h;
    }
    function shaft(p) {
      ring(p, 4, 84, 2.5, edge, 0, 0, 0, X);
      for (let k of sides) ring(p, 3.99, 0.8, 2.5, steel, k * 41.5, 0, 0, X);
    }
    function grip(p, complete = true) {
      const g = group(p);
      ring(g, 10.3, 23, complete ? 4.1 : 8.05, silver, 11.5, 0, 0, X);
      ring(g, 10.55, 2, complete ? 4.2 : 8.05, edge, 1.1, 0, 0, X);
      ring(g, 10.55, 2, complete ? 4.2 : 8.05, edge, 22, 0, 0, X);
      for (let side of sides) {
        plate(
          g,
          31,
          3.2,
          14,
          silver,
          32,
          side * 8.5,
          0,
          null,
          [
            [9, 0, 2.55],
            [-3, 0, 2.8],
          ],
          5,
        );
        ring(g, 3.5, 0.44, 2.48, steel, 41, side * 10.2, 0);
      }
      if (complete) {
        for (let x of [0.3, 22.7]) bearing(g, 8, 0.9, 4, x, 0, 0, X);
      }
      return g;
    }
    function lever(parent, x = 0, y = 0, z = 0) {
      let g = group(parent, x, y, z);
      plate(
        g,
        26,
        5,
        7.8,
        silver,
        10,
        0,
        0,
        null,
        [
          [-10, 0, 3.6],
          [10, 0, 3.6],
        ],
        3,
      );
      for (let a of [0, 20]) {
        ring(g, 5, 6, 3.55, silver, a, 0);
        bearing(g, 3.5, 2, 1.5, a, 2);
        bearing(g, 3.5, 2, 1.5, a, -2);
        ring(g, 2.5, 1.8, 1.52, brass, a, 0);
      }
      return g;
    }
    function link(parent, x, y, z) {
      const g = group(parent, x, y, z);
      plate(g, 10, 7, 8, dark, 0, 0, 0, null, [[0, 0, 1.45]], 2);
      ring(g, 2.7, 10, 0, black, -9, 0, 0, X);
      ring(g, 4.5, 4, 2.5, dark, -17.2, 0, 0, Z);
      return g;
    }
    if (key === "H14") {
      yaw = -0.63;
      pitch = 0.3;
      ring(root, 7, 10, 3, dark, 0, 0, 0, X);
      for (const side of sides) {
        ring(root, 7.6, 1.8, 3, dark, side * 2.5, 0, 0, X);
        ring(root, 5.6, 1, 3, steel, side * 5, 0, 0, X);
        plate(root, 5, 3, 6, dark, 6, side * 8, 0, null, [], 1);
        for (const z of sides)
          plate(
            root,
            15,
            1.8,
            5,
            dark,
            11,
            side * 10,
            z * 2,
            Z,
            [
              [-5, 0, 1.2],
              [5, 0, 1.4],
            ],
            2.35,
          );
        ring(root, 1.15, 6.3, 0, edge, 6, side * 10, 0, Z);
      }
      ring(root, 4.1, 14, 2.6, brass, 0, 0, 0, X);
      moves.push((t) => (root.rotation.y = (phase + ease(t)) * PI));
    } else if (key === "H8" || key === "N6") {
      yaw = 0.76;
      pitch = 0.16;
      tilt = -0.22;
      hub(root);
      const main = group(root);
      ring(main, 5, 47, 3.5, edge);
      ring(main, 5.05, 1, 3.45, steel, 0, 22.8);
      slide(main, "y", -58, -32, 0);
      if (phase === 1) moves.push((t) => (root.rotation.y = PI * ease(t)));
      if (phase === 2) {
        const washer = ring(root, 8, 1.2, 5.2, orange, 16, -41);
        moves.push((t) => (washer.rotation.x = ease(t) * 1.35));
      }
    } else if (["H1", "N1"].includes(key)) {
      yaw = 0.71;
      pitch = 0.44;
      tilt = 0.31;
      hub(root);
      const sh = group(root);
      shaft(sh);
      // Exploded reference only. Original head is factory assembled.
      for (const side of sides) {
        const g = group(root);
        g.rotation.y = side === 1 ? 0 : PI;
        const sleeve = ring(g, 6.65, 10, 4.12, steel, 0, 0, 0, X);
        ring(sleeve, 6.85, 0.9, 4.12, edge, 0, 4.78);
        const rubber = torus(g, 5.35, 1.43, hard ? black : green, 0, 0, 0, X);
        const spacer = ring(g, 6.82, 2.4, 4.1, edge, 0, 0, 0, X);
        const seal = torus(g, 5.48, 1.33, dark, 0, 0, 0, X);
        moves.push((t) => {
          let amount =
            phase === 0
              ? 0.42 * ease(t)
              : phase === 1
                ? 0.42 + 0.32 * ease(t)
                : 0.74 + 0.26 * ease(t);
          if (key === "N1") amount = (phase + ease(t)) / 2;
          sleeve.position.x = paint(amount, 47, 8);
          rubber.position.x = paint(amount, 23, 1.5);
          seal.position.x = paint(amount, 32, 14.3);
          spacer.position.x = paint(amount, 39, 16.72);
          sh.position.x = paint(amount, -51, 0);
        });
      }
    } else if (["H2", "N2"].includes(key)) {
      yaw = 0.68;
      pitch = 0.29;
      tilt = 0.22;
      const g = group(root, 0, 0, 0, X),
        cage = group(g);
      const left = ring(g, 8, 1.05, 4.28, edge),
        right = ring(g, 8, 1.05, 4.03, edge);
      ring(cage, 7.85, 1, 7.22, brass);
      ring(cage, 4.78, 1, 4.1, brass);
      circum(12, 6, (x, z) => ball(cage, 1.32, edge, x, 0, z));
      const race = group(g);
      bearing(race, 8, 5, 4);
      const shim = ring(g, 8, 0.54, 4.05, orange);
      moves.push((t) => {
        const q = ease(t),
          close =
            phase === 0
              ? 0.24 * q
              : phase === 1 && key === "H2"
                ? 0.24 + 0.21 * q
                : 0.45 + 0.55 * q;
        left.position.y = -paint(close, 12, 1.91);
        right.position.y = -left.position.y;
        cage.rotation.y = q * PI * 0.34;
        race.position.y = paint(close, 29, 5.58);
        shim.position.y = paint(close, 20, 2.76);
        shim.visible = race.visible = phase === (key === "N2" ? 1 : 2);
      });
    } else if (key === "H3" || (key === "N3" && phase === 0)) {
      yaw = -0.61;
      pitch = 0.42;
      tilt = 0.09;
      const g = group(root);
      grip(g);
      plate(g, 8, 12, 12, silver, 5, -1, 9);
      const arm = group(g);
      plate(
        arm,
        6,
        6,
        27,
        dark,
        5,
        -1,
        21,
        null,
        [
          [0, -11, 1.4],
          [0, -7, 1.4],
          [0, 9, 1.3],
        ],
        2,
      );
      slide(arm, "y", -17, -9, 0);
      const pair = key === "N3" ? 0 : phase === 2 ? 2 : 1;
      for (let i = 0; i < 2; i++)
        drive(
          bolt(g, 2.5, 8, 5, -13, 10 + i * 4, down, active(pair)),
          pair,
          13,
          0,
          3,
          0.08 + i * 0.34,
          0.62 + i * 0.36,
        );
      const pivot = group(g, 5, -5, 30);
      ring(pivot, 2, 4, 0, steel);
      ball(pivot, 2.7, edge, 0, 3);
      const socket = key === "N3" ? 0 : 3;
      pivot.visible = phase === socket;
      bolt(pivot, 2.5, 5, 0, -2, 0, null, orange);
      pivot.position.y = -13;
      pivot.userData = { len: 5, pitch: 0.45 };
      pivot.rotation.x = PI;
      drive(pivot, socket, 10, 0, 4, key === "N3" ? 0.55 : 0.04);
      if (phase === 2) g.rotation.y = PI;
      pitch = -0.49;
    } else if (key === "H4" || key === "N3") {
      tilt = 0.21;
      yaw = 0.69;
      pitch = 0.4;
      hub(root);
      shaft(root);
      for (const i of sides) {
        const g = group(root);
        if (i < 0) g.rotation.y = PI;
        ring(g, 6.85, 14, 4.05, steel, 10, 0, 0, X);
        const shim = ring(g, 6, 1, 4.08, active(0), 0, 0, 0, X);
        const gripBody = grip(g);
        const cap = ring(g, 6, 2, 2.55, active(2), 0, 0, 0, X);
        const classic = key === "N3";
        slide(shim, "x", 46, 17.6, classic ? 1 : 0, 0.04, classic ? 0.21 : 0.9);
        slide(gripBody, "x", 54, 18.1, 1, 0.06, classic ? 0.56 : 0.92);
        plate(gripBody, 5, 5, 22, dark, 4, 0, 14);
        ball(gripBody, 2.7, edge, 4, -3, 23);
        slide(
          cap,
          "x",
          59,
          42.15,
          classic ? 1 : 2,
          classic ? 0.55 : 0.08,
          classic ? 0.7 : 0.95,
        );
        const screw = bolt(g, 5, 12, 43.15, 0, 0, X, active(classic ? 1 : 3));
        drive(
          screw,
          classic ? 1 : 3,
          24,
          0,
          10,
          classic ? 0.7 : i < 0 ? 0.04 : 0.35,
          i < 0 && !classic ? 0.68 : 0.99,
        );
        if (!classic) {
          cap.visible = phase >= 2;
          screw.visible = phase === 3;
          gripBody.visible = phase >= 1;
        }
      }
    } else if (key === "H5" || (key === "N4" && phase < 3)) {
      yaw = -0.43;
      pitch = -0.25;
      tilt = -0.14;
      lever(root);
      link(root, 0, 7.2, 0);
      ring(root, 2.5, 0.54, 1.55, brass, 0, 3.35);
      const classic = key === "N4",
        E = bolt(root, 3, 16, 0, -3.25, 0, down, orange);
      const sideBolt = bolt(
        root,
        2.5,
        8,
        5,
        7.2,
        0,
        X,
        active(classic ? 1 : -1),
      );
      if (classic) drive(sideBolt, 1, 12, 0, 6);
      drive(
        E,
        (t) =>
          classic
            ? timeline(2, t)
            : [1, 1 - ease(t, 0.07, 0.92), 0, ease(t, 0.04, 0.97), 1][phase],
        21,
        0,
        6,
      );
      const glue = ring(E, 1.58, 3, 0, blue, 0, -13);
      moves.push((t) => {
        glue.visible = !classic && phase >= 2;
        glue.scale.y = phase === 2 ? Math.max(0.001, ease(t)) : 1;
        if (!classic && phase === 0) root.rotation.y = -0.5 * (1 - ease(t));
        if (phase === 4) root.rotation.y = PI * ease(t);
      });
    } else if (key === "H6" || key === "N4") {
      hub(root);
      yaw = 0.49;
      pitch = 0.27;
      tilt = 0.13;
      for (let k of sides) {
        const side = group(root);
        if (k < 0) side.rotation.y = PI;
        const l = lever(side);
        l.rotation.z = -PI / 2;
        slide(l, "x", 25, 13, 0);
        l.position.y = -14;
        slide(ring(side, 3, 0.6, 1.55, brass, 0, -14, 0, X), "x", 16, 9.4, 0);
        slide(bolt(side, 3, 20, 0, -14, 0, X, orange), "x", 43, 31, 1);
      }
    } else if (key === "H7" || key === "N5") {
      yaw = 0.45;
      pitch = 0.67;
      ring(root, 20, 5, 12, dark);
      ring(root, 12, 15, 7, steel, 0, -4.5);
      ring(root, 17, 2, 8, silver, 0, 3.5);
      bearing(root, 8, 7, 5);
      circum(3, 14, (x, z, i) =>
        drive(
          bolt(root, 2, 4, x, 4.6, z, null, active(0)),
          0,
          7,
          0,
          3,
          0.03 + i * 0.2,
          0.55 + i * 0.2,
        ),
      );
      circum(4, 10, (x, z, i) =>
        drive(
          bolt(root, 2, 14, x, -12, z, down, active(1)),
          1,
          17,
          0,
          9,
          0.02 + i * 0.16,
          0.48 + i * 0.16,
        ),
      );
      if (phase === 1) pitch = -0.49;
      if (key === "H7")
        drive(bolt(root, 2.5, 8, 0, 0, 20, Z, active(2)), 2, 8, 0, 4);
      circum(
        4,
        19,
        (x, z, i, a) => {
          const b = group(root);
          b.rotation.y = -a;
          const l = group(b);
          ring(l, 1.4, 7, 0, steel, 0, 0, 0, X);
          ball(l, 2.45, edge, 4, 0, 0);
          slide(l, "x", 33, 22, key === "N5" ? 2 : 3);
        },
        0.65,
      );
    } else {
      buildSecondary({
        root,
        key,
        phase,
        active,
        drive,
        slide,
        moves,
        timeline,
        circum,
        lever,
        hub,
        grip,
        view: (a, b, c = 0) => {
          yaw = a;
          pitch = b;
          tilt = c;
        },
      });
    }
    // Inspection cues change the viewing angle without dismantling factory assemblies.
    if (
      { H38a: [0], N4: [0, 3], H14a: [0, 2], H49a: [0] }[key]?.includes(phase)
    ) {
      moves.push(
        (t) => (root.rotation.y = (phase === 2 ? PI : -1.18) * (1 - ease(t))),
      );
    }
    return {
      root,
      yaw,
      pitch,
      tilt,
      set: (t) => {
        for (const f of moves) f(t);
        root.updateMatrixWorld(true);
      },
    };
  }
  function buildSecondary({
    root,
    key,
    phase,
    active,
    drive,
    slide,
    moves,
    timeline,
    circum,
    lever,
    hub,
    grip,
    view,
  }) {
    let k = Number(key.slice(1, -1));
    const frame = (p, z) => {
      const g = group(p, 0, 0, z);
      for (const a of sides)
        plate(
          g,
          78,
          2,
          6,
          carbon,
          0,
          16 * a,
          0,
          Z,
          [
            [30, 0, 1.6],
            [-30, 0, 1.6],
          ],
          2,
        );
      for (const x of [-34, -7, 33])
        plate(g, 8, 2, 33, carbon, x, 0, 0, Z, [], 2);
      for (const x of [-21, 16])
        plate(g, 5, 2, 36, carbon, x, 0, 0, [PI / 2, x < 0 ? 0.69 : -0.79, 0]);
      return g;
    };
    const fan = (p, y) => {
      const g = group(p, 0, y);
      ring(g, 24, 2, 5, silver);
      ring(g, 10, 6, 5, steel);
      circum(22, 17, (x, z, i, a) =>
        plate(g, 13, 6, 1.1, silver, x, -4, z, [0, -a + 0.25, 0], [], 0.3),
      );
      return g;
    };
    function motor(p) {
      const g = group(p);
      plate(g, 23, 22, 26, steel, 0, -12, 0, null, [], 4);
      for (let i = 0; i < 7; i++)
        ring(g, 16, 1.5, 6, steel, 0, -12 - i * 2.8, 0);
      ring(g, 8, 15, 3, dark, 0, -8, 10, Z);
      ring(g, 5, 27, 0, edge, 0, 8);
      return g;
    }
    if (k === 17) {
      view(0.75, 0.25, 0.3);
      const g = group(root, 0, 0, 0, X);
      ring(g, 1.5, 42, 0, steel);
      ring(g, 4, 8, 1.5, steel, 0, -17);
      const h = group(g);
      ring(h, 6, 14, 2, silver);
      bearing(h, 5, 2, 1.55, 0, 7);
      slide(h, "y", 5, 3, 0);
      slide(ring(g, 3, 0.65, 1.55, orange), "y", -3, -12, 0);
      slide(ring(g, 3, 0.8, 1.55, edge), "y", 22, 11, 1);
      const nut = hex(g, 3.2, 1.6, 4, dark, 0, 0, 0);
      slide(nut, "y", 28, 13.5, 1);
      moves.push((t) => (nut.rotation.y = -tau * 6 * timeline(1, t)));
    } else if (k === 20) {
      view(0.48, 0.37, 0.16);
      ring(root, 3, 55, 0, edge, 0, 0, 0, X);
      const pulley = group(root, 0, 0, 0, X);
      ring(pulley, 10, 9, 3.1, dark);
      circum(19, 10, (x, z) => ring(pulley, 0.85, 9, 0, steel, x, 0, z));
      for (let a of sides) ring(pulley, 11.4, 1, 3.1, silver, 0, 5 * a);
      drive(bolt(root, 4, 5, 0, 0, 10, Z, active(0), true), 0, 8, 0, 4);
      const collar = group(root);
      slide(collar, "x", -21, -9, 1, 0.04, 0.49);
      ring(collar, 6.4, 6.8, 3.05, silver, 0, 0, 0, X);
      drive(
        bolt(collar, 4, 5, 0, 0, 6, Z, active(1), true),
        1,
        7,
        0,
        4,
        0.51,
        0.99,
      );
      bearing(root, 6, 5, 3, 0, 17, 0, Z);
      drive(bolt(root, 3, 8, 0, 17, 3, Z, active(2)), 2, 3, 0.1, 2);
    } else if ([14, 19, 23].includes(k)) {
      view(0.57, 0.44, 0.05);
      ring(root, 10, 40, 8.9, carbon, -24, 0, 0, X);
      ring(root, 3, 48, 0, steel, 10, 0, 0, Z);
      ring(root, 7, 8, 3, steel, 10, 0, 0, Z);
      const belt = group(root);
      for (const a of sides)
        plate(belt, 56, 4, 1, black, -18, 7 * a, 0, X).rotation.set(
          PI / 2,
          0,
          0,
        );
      if (k === 23 || k === 19) slide(belt, "x", 28, 0, k === 19 ? 2 : 0);
      for (const side of sides) {
        const g = group(root);
        g.rotation.y = side < 0 ? PI : 0;
        const base = group(g);
        plate(
          base,
          34,
          3,
          24,
          carbon,
          0,
          0,
          0,
          Z,
          [
            [side * 10, 0, 5.5],
            [side * -10, 7, 1.55],
            [side * -10, -7, 1.55],
          ],
          4,
        );
        bearing(base, 5.5, 4, 3, side * 10, 0, 0, Z);
        slide(
          base,
          "z",
          k === 23 ? 19 : 10,
          10,
          k === 23 ? (side < 0 ? 2 : 1) : 0,
        );
        for (let v of sides) {
          const a = k === 23 ? (side < 0 ? 2 : 1) : 1;
          const b = bolt(
            g,
            3,
            side > 0 ? 10 : 8,
            -10 * side,
            v * 7,
            12,
            Z,
            active(a),
          );
          if (k === 14)
            drive(
              b,
              (t) => (phase === 1 ? 1 - Math.sin(PI * ease(t)) : 1),
              10,
              0,
              5,
            );
          else if (k === 23) slide(b, "z", 31, 20, a);
          else b.visible = false;
        }
      }
      if (k === 19) {
        plate(root, 6, 2, 20, dark, 10, 0, 20, Z);
        for (let a of sides) {
          ball(root, 2, edge, 10, a * 9, 19);
          slide(ring(root, 3, 2, 2.1, steel, 10, a * 9, 0, Z), "z", 29, 19, 0);
          drive(bolt(root, 2, 6, 0, a * 7, 12, Z, active(1)), 1, 9, 0, 4);
        }
      }
      if (k === 14)
        for (let a of sides) ring(root, 6, 9, 3, silver, 10, 0, a * 19, Z);
    } else if (k === 24) {
      view(0.54, 0.34);
      for (let a of sides) {
        const g = group(root, 12 * a);
        if (phase === 0) {
          ring(g, 5, 10, 1.25, dark);
          ring(g, 5.6, 1, 0.1, steel, 0, 2);
          slide(ring(g, 5.5, 2, 1.4, silver), "y", 10, 6, 0, 0.03, 0.4);
          drive(bolt(g, 2.5, 6, 0, 7, 0, null, orange), 0, 10, 0, 4, 0.33, 1);
        } else if (phase === 1) {
          g.rotation.z = (-a * PI) / 2;
          ring(g, 3, 13, 1.55, steel, 0, -3);
          plate(g, 12, 2, 10, dark, 0, 4.5, 0, null, [[0, 0, 1.6]], 3);
          drive(bolt(g, 3, 6, 0, 5.5, 0, null, orange), 1, 10, 0, 4);
        } else {
          ring(g, 4, 19, 1.5, steel);
          ring(g, 6, 2, 1.6, dark, 0, 1);
          drive(bolt(g, 3, 12, 0, -17.5, 0, down, orange, true), 2, 13, 0, 4);
        }
      }
    } else if (k === 27 || k === 32) {
      view(0.53, k === 27 && phase === 1 ? -0.48 : 0.54, 0.14);
      if (k === 27 && phase === 1) {
        plate(
          root,
          31,
          3,
          13,
          carbon,
          0,
          -6,
          0,
          null,
          [
            [-8, 0, 1.5],
            [8, 0, 1.5],
          ],
          4,
        );
        for (let a of sides) {
          ring(root, 6, 8, 2, dark, a * 8);
          bearing(root, 5, 3, 1.52, a * 8, 3);
          drive(
            bolt(root, 3, 16, a * 8, -8, 0, down, orange),
            (t) => 1 - Math.sin(PI * ease(t)),
            18,
            0,
            5,
          );
        }
      } else {
        lever(root, -10);
        if (k === 32) {
          plate(root, 46, 2, 26, carbon, 0, 0, -11, Z, [
            [-10, 0, 1.6],
            [10, 0, 1.6],
          ]);
          for (let a of sides) {
            ring(
              root,
              3.5,
              7,
              1.55,
              a === 1 ? steel : dark,
              a * 10,
              0,
              -6.5,
              Z,
            );
            drive(
              bolt(root, 3, 6, a * 10, 0, -12, [-PI / 2, 0, 0], active(1)),
              1,
              9,
              0,
              4,
            );
          }
          if (phase === 0) moves.push((t) => (root.rotation.y = -PI * ease(t)));
          view(2.55, 0.52);
        } else
          drive(
            bolt(root, 3, 16, -10, 3.2, 0, null, orange),
            (t) => 1 - Math.sin(PI * ease(t)),
            18,
            0,
            6,
          );
      }
    } else if (k === 38 || k === 56) {
      view(0.55, 0.28, -0.11);
      if (k === 38 && key[0] === "H") {
        ring(root, 11, 42, 9.6, dark);
        for (let a of sides) {
          for (let y of [13, 18.5]) bearing(root, 9.5, 5, 5, 0, a * y);
          ring(root, 14, 3, 9.6, steel, 0, a * 19.5);
          const support = group(root);
          plate(
            support,
            48,
            4,
            33,
            carbon,
            0,
            0,
            0,
            null,
            [
              [0, 0, 10],
              ...[
                [-1, -1],
                [-1, 1],
                [1, -1],
                [1, 1],
              ].map(([x, z]) => [8.5 * x, 8.5 * z, 1.4]),
              [-19, 0, 3],
              [19, 0, 3],
            ],
            4,
          );
          slide(support, "y", a * 32, a * 23, 1);
          const q = a === 1 ? 2 : 3;
          circum(
            4,
            12,
            (x, z, i) => {
              const b = bolt(
                root,
                2.5,
                6,
                x,
                25 * a,
                z,
                a < 0 ? down : null,
                active(q),
              );
              b.visible = phase >= q;
              drive(b, q, 12, 0, 3, 0.01 + i * 0.19, 0.42 + i * 0.19);
            },
            PI / 4,
          );
        }
        if (phase === 3) view(0.55, -0.55);
      } else {
        const gear = group(root);
        ring(gear, 29, 5, 22, dark);
        ring(gear, 8, 9, 5.1, silver);
        circum(8, 15, (x, z, i, a) =>
          plate(gear, 19, 3, 3, dark, x, 0, z, [0, -a, 0]),
        );
        circum(80, 29, (x, z, i, a) =>
          plate(gear, 2, 5, 1, dark, x, 0, z, [0, -a, 0], [], 0.18),
        );
        slide(gear, "x", 46, 0, 0);
        ring(root, 10, 18, 5.2, steel, 0, 20);
        const rod = group(root);
        ring(rod, 5, 65, 3, silver);
        slide(rod, "y", 65, 21, 1);
        if (k === 56) slide(ring(root, 6.5, 0.7, 5, brass), "y", 49, 29.5, 1);
        drive(bolt(root, 3, 25, 0, 0, 9, Z, active(2)), 2, 25, 0, 5);
        slide(
          hex(root, 3, 1.5, 3, dark, 0, 0, 0, Z),
          "z",
          -26,
          -11,
          2,
          0.45,
          0.95,
        );
        const collar = group(root);
        ring(collar, 9, 7, 5.05, dark);
        slide(collar, "y", 45, 33.5, 3, 0.05, 0.53);
        for (let a of sides)
          drive(
            bolt(collar, 3, 12, 0, 0, 9 * a, [(a * PI) / 2, 0, 0], active(3)),
            3,
            7,
            0,
            4,
            0.55,
            0.96,
          );
      }
    } else if (k === 59) {
      view(0.65, 0.4);
      for (let a of sides) {
        plate(root, 6, 35, 5, carbon, a * 5, 18, 0);
        drive(bolt(root, 2.5, 6, a * 5, 3, 3, Z, active(0)), 0, 10, 0, 4);
        slide(bolt(root, 3, 6, a * 12, 0, 0, null, active(1)), "y", 13, 6, 1);
      }
      plate(root, 34, 4, 13, dark, 0, 0, 0, null, [
        [-12, 0, 1.6],
        [12, 0, 1.6],
      ]);
    } else if ([41, 45, 49, 50].includes(k)) {
      view(-0.61, 0.47);
      if (k === 49 || k === 50) {
        const eng = group(root);
        motor(eng);
        fan(eng, 11);
        for (let a of sides) {
          plate(eng, 34, 8, 6, silver, 0, -18, a * 16);
          if (k === 49) {
            slide(
              plate(eng, 27, 0.8, 6, brass, 0, 0, a * 16),
              "y",
              -36,
              -22.5,
              1,
            );
            for (let x of sides)
              slide(
                bolt(
                  eng,
                  4,
                  18,
                  x * 9,
                  -18,
                  a * 40,
                  [(a * PI) / 2, 0, 0],
                  orange,
                ),
                "z",
                a * 47,
                a * 39,
                2,
              );
          }
        }
        plate(
          eng,
          63,
          3,
          42,
          carbon,
          0,
          -25,
          0,
          null,
          [
            [-23, 0, 5],
            [23, 0, 5],
          ],
          4,
        );
        if (k === 49) return;
        slide(eng, "y", -44, 8, 0);
      }
      for (let a of sides) {
        const side = frame(root, a * 23);
        if (k !== 50)
          slide(side, "z", a * 40, a * 23, k === 45 && a === 1 ? 2 : 0);
        for (let x of sides) {
          const b = bolt(
            root,
            3,
            8,
            x * 30,
            -16,
            a * 24,
            [(a * PI) / 2, 0, 0],
            orange,
          );
          slide(b, "z", a * 56, a * (k === 50 ? 32 : 31), k === 50 ? 1 : 2);
          if (k === 50) b.visible = phase === 1;
          ring(root, 3.3, 8, 1.55, steel, x * 30, -16, a * 18, Z);
        }
      }
      if (k === 41) slide(plate(root, 58, 4, 42, steel), "y", -32, -14, 1);
      if (k === 45)
        slide(ring(root, 4.5, 12, 1.55, steel, -30, 16, 0, Z), "z", 46, 30, 1);
    } else if ([47, 48, 62].includes(k)) {
      view(0.52, 0.55, 0.04);
      if (k === 62) {
        ring(root, 18, 19, 5, steel);
        ring(root, 5, 42, 0, edge);
        plate(root, 16, 6, 12, dark, 0, 24);
        plate(root, 51, 4, 39, carbon, 0, 10, 0, null, [[0, 0, 9]], 5);
        moves.push((t) => (root.rotation.y = timeline(0, t) * 0.56));
        [0, 2, 1, 3].forEach((j, i) => {
          let a = PI / 4 + (PI / 2) * j;
          drive(
            bolt(
              root,
              3,
              8,
              24 * Math.cos(a),
              12,
              20 * Math.sin(a),
              null,
              active(1),
            ),
            1,
            4,
            0,
            3,
            i * 0.24,
            i * 0.24 + 0.27,
          );
        });
      } else {
        motor(root);
        const rotor = fan(root, 13);
        if (k === 47) {
          slide(rotor, "y", 31, 13, 1, 0.45, 0.97);
          circum(4, 8, (x, z, i) =>
            drive(
              bolt(rotor, 3, 6, x, 3, z, null, active(0)),
              0,
              12,
              0,
              5,
              i * 0.19,
              0.41 + i * 0.19,
            ),
          );
          slide(ring(root, 8, 1.4, 5, brass), "y", 23, 8, 1, 0.07, 0.52);
          const nut = hex(root, 7, 5, 5, steel, 0, 0, 0);
          nut.visible = phase === 2;
          slide(nut, "y", 31, 18.5, 2);
          moves.push((t) => (nut.rotation.y = -timeline(2, t) * tau * 4));
        } else {
          const clutch = group(root);
          ring(clutch, 17, 8, 7, brass);
          ring(clutch, 17.2, 2, 14, dark, 0, 2);
          bearing(clutch, 7, 6, 4);
          slide(clutch, "y", 37, 20, 0);
          for (let a of sides)
            drive(
              bolt(root, 4, 8, 11 * a, 24, 0, null, active(1)),
              1,
              23,
              0,
              6,
              a < 0 ? 0.04 : 0.44,
              a < 0 ? 0.59 : 0.99,
            );
        }
      }
    }
  }
  // Single reusable GPU context for all chapters and both models.
  let renderer,
    scene,
    camera,
    rig,
    observer,
    canvas,
    host,
    scale = 1,
    az = 0,
    el = 0,
    frameWidth = 1,
    frameHeight = 1,
    center = new V(),
    offset = new V(),
    drawPending;
  const pointers = new Map();
  function init() {
    renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    });
    canvas = renderer.domElement;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.62;
    scene = new T.Scene();
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 3000);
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
    renderer.shadowMap.enabled = true;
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
    canvas.setAttribute(
      "aria-label",
      "3D-Montage · ziehen zum Drehen, Mausrad zum Zoomen",
    );
    canvas.addEventListener("pointerdown", (e) => {
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
    });
    canvas.addEventListener("pointermove", (e) => {
      let old = pointers.get(e.pointerId);
      if (!old || !rig) return;
      const dx = e.clientX - old[0],
        dy = e.clientY - old[1];
      if (pointers.size === 1) {
        if (e.shiftKey || e.buttons === 2) {
          offset.x += dx / canvas.clientWidth;
          offset.y -= dy / canvas.clientHeight;
        } else {
          az -= dx * 0.009;
          el = Math.max(-1.5, Math.min(1.5, el + dy * 0.009));
        }
      } else {
        const [x, y] = [...pointers.values()].find((a) => a !== old);
        adjust(
          Math.hypot(e.clientX - x, e.clientY - y) /
            Math.max(1, Math.hypot(old[0] - x, old[1] - y)),
        );
      }
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      requestDraw();
    });
    canvas.onlostpointercapture = canvas.onpointercancel = (e) =>
      pointers.delete(e.pointerId);
    canvas.oncontextmenu = (e) => e.preventDefault();
    canvas.ondblclick = reset;
    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        adjust(Math.exp(-e.deltaY * 0.0015));
      },
      { passive: false },
    );
    observer = new ResizeObserver(resize);
  }
  function orient() {
    const q = new V(
      Math.sin(az) * Math.cos(el),
      Math.sin(el),
      Math.cos(az) * Math.cos(el),
    );
    camera.position.copy(q.multiplyScalar(600)).add(center);
    camera.up.set(0, 1, 0);
    camera.lookAt(center);
    camera.rotateZ(rig.tilt * 0.57);
    camera.updateMatrixWorld();
  }
  function fit() {
    const bounds = new T.Box3();
    center.set(0, 0, 0);
    orient();
    const iv = camera.matrixWorldInverse.clone();
    for (let t of [0, 0.5, 1]) {
      rig.set(t);
      rig.root.traverse((o) => {
        if (!o.isMesh || !o.visible || !o.parent.visible) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        bounds.union(
          o.geometry.boundingBox
            .clone()
            .applyMatrix4(new T.Matrix4().multiplyMatrices(iv, o.matrixWorld)),
        );
      });
    }
    if (bounds.isEmpty()) throw Error("Leere Szene");
    bounds.getCenter(center).applyMatrix4(camera.matrixWorld);
    const dimensions = bounds.getSize(new V());
    let r = Math.max(...dimensions.toArray()) * 0.82;
    const l = scene.keyLight;
    Object.assign(l.shadow.camera, { left: -r, right: r, bottom: -r, top: r });
    l.shadow.normalBias = r * 0.003;
    l.shadow.camera.updateProjectionMatrix();
    frameWidth = dimensions.x * 1.09;
    frameHeight = dimensions.y * 1.11;
  }
  function render() {
    if (!rig || !host?.clientWidth || !host.clientHeight) return;
    const ratio = host.clientWidth / host.clientHeight,
      h = Math.max(frameHeight, frameWidth / ratio) / scale,
      w = h * ratio;
    orient();
    camera.left = (-0.5 - offset.x) * w;
    camera.right = (0.5 - offset.x) * w;
    camera.top = (0.5 - offset.y) * h;
    camera.bottom = (-0.5 - offset.y) * h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  function requestDraw() {
    if (!drawPending)
      drawPending = requestAnimationFrame(() => {
        drawPending = 0;
        render();
      });
  }
  function resize() {
    if (host?.clientWidth && host.clientHeight) {
      renderer.setSize(host.clientWidth, host.clientHeight, false);
      render();
    }
  }
  function reset() {
    if (!rig) return;
    scale = 1;
    az = rig.yaw;
    el = rig.pitch;
    offset.set(0, 0, 0);
    render();
  }
  function adjust(f) {
    scale = Math.min(5, Math.max(0.48, scale * f));
    requestDraw();
  }
  function clear() {
    observer?.disconnect();
    pointers.clear();
    if (rig) {
      scene.remove(rig.root);
      rig.root.traverse((o) => o.geometry?.dispose());
      rig = null;
    }
    canvas?.remove();
    host = null;
  }
  function open(elm, key, phase, hard) {
    clear();
    if (!renderer) init();
    host = elm;
    host.append(canvas);
    rig = build(key, phase, hard);
    scene.add(rig.root);
    az = rig.yaw;
    el = rig.pitch;
    scale = 1;
    offset.set(0, 0, 0);
    fit();
    rig.set(0);
    observer.observe(host);
    resize();
  }
  return {
    open,
    clear,
    adjust,
    reset,
    seek: (t) => {
      if (rig) {
        rig.set(t);
        render();
      }
    },
  };
})();
