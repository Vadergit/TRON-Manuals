// Illustrative harness in chassis coordinates (mm). Independent of the STEP parts.
// https://doc.rotorflight.org/stable/configurator/tabs/mixer/
const Wiring = (() => {
  // Logical outputs for the Elite with the elevator linkage at the rear.
  // https://manual.spirit-system.com/index.php/SpiritRS_Wiring/en
  // https://www.vstabi.info/en/node/1889
  // https://www.msh-electronics.com/faq/ (HR3 120, rear elevator)
  // https://wiki.beastx.com/images/MBPlus_Manual_V4.pdf
  // https://futabausa.com/wp-content/uploads/manuals/CGY760R_CGY755%28E%29.pdf
  const brain = [
    ["SRV2", "SRV3", "SRV1", "SRV4", "CH1"],
    "HR3 120° mit Nick hinten. Vergleiche SRV1–3 mit der Grafik im Setup-Assistenten. CH1 zeigt das PWM-Reglersignal.",
  ];
  const profiles = [
    ["Rotorflight", ["S1", "S2", "S3", "TAIL", "ESC"]],
    ["Spirit RS / GTR", ["CH2", "CH1", "CH3", "CH4", "THR"]],
    ["Mikado VBar NEO", ["CH1", "CH2", "CH3", "TAIL", "ESC"]],
    ["MSH Brain2", ...brain],
    ["iKon2", ...brain],
    [
      "BEASTX MICROBEAST PLUS",
      ["CH1", "CH2", "CH3", "CH4", "CH5"],
      "Beispiel mit Summensignal. CH5 ist der Gasausgang. Die beiden Rollservos an CH2 und CH3 können im Setup vertauscht sein.",
    ],
    [
      "Futaba CGY760R / CGY755",
      ["ELE", "PIT", "AIL", "RUD", "THR"],
      "H3-120 mit Nick hinten. Für den Regler an THR den Modus Gyro+THR prüfen.",
    ],
  ];
  const picker = document.getElementById("fbl");
  profiles.forEach(([name], i) => picker.add(new Option(name, i)));
  try {
    const saved = localStorage.getItem("elite-fbl");
    if (profiles.some(([name]) => name === saved))
      picker.selectedIndex = profiles.findIndex(([name]) => name === saved);
  } catch {}
  const profile = () => profiles[picker.selectedIndex];
  const port = (i) => profile()[1][i];
  const spec = (r) => {
    if (+r[0] !== 54) return r[6];
    const i = rows.filter((a) => +a[0] === 54).indexOf(r);
    if (i < 1) return r[6];
    return (i > 2 ? port(i - 3) : "Flybarless") + " · " + profile()[0];
  };
  picker.onchange = () => {
    try {
      localStorage.setItem("elite-fbl", profile()[0]);
    } catch {}
    route();
    picker.focus({ preventScroll: true });
  };
  const leads = [
    [
      "S1",
      0x0056a6,
      29,
      [1.2, -0.36, 9, -34, 102, 208],
      [
        [-23, -47.5, 58],
        [-23, -51, 58],
        [-23, -53, 62],
        [-22, -51, 68],
        [-18, -46, 70],
        // Lower rear notch in the left frame, between servo Z=68 and Z=72.
        [-12, -44.5, 70],
        [-2, -44.5, 70],
        [1, -44.5, 70],
        [5, -49, 70],
        [8, -54, 70],
        // Lay the ribbon on plate 69 (Y = -56) beneath the elevator horn.
        [11, -55.2, 70],
        [13, -55.32, 69],
        [16, -55.38, 64],
        [19, -55.38, 58],
        [23, -55.26, 52],
        [25.4, -54.5, 49.8],
        [26.6, -52, 48.7],
        [27.3, -48, 48],
        [28.4, -44, 47.6],
        [30.4, -41.8, 47.6],
        [33.2, -41.5, 48.3],
        [36, -42.1, 50.5],
      ],
    ],
    [
      "S2",
      0xffcb20,
      304,
      [1.06, -0.36, 6, -24, 79, 245],
      [
        [5, -47.5, 23],
        [5, -51, 23],
        [6, -55, 24],
        [8, -56.45, 27],
        [10, -56.45, 30],
        [11, -52, 31],
        [12, -46, 33],
        [21, -45, 37],
        [30, -44, 43],
      ],
    ],
    [
      "S3",
      0xea5900,
      290,
      [1.25, -0.37, 34, -22, 80, 245],
      [
        [35, -47.5, 23],
        [35, -51, 23],
        [34, -55, 24],
        [32, -56.45, 27],
        [30, -56.45, 30],
        [29, -52, 31],
        [29, -46, 34],
        [32, -46, 40],
      ],
    ],
    [
      "TAIL",
      0xb6b6b6,
      161,
      [1.08, 0.27, 33, -79, 131, 265],
      [
        [58, -114.5, 139.5],
        // Keep the exit boot, then tuck through the lower notch in plate
        // 232 (X=50..52) and pass below the inner plate towards the horn.
        [58, -112, 142],
        [58, -112.5, 145],
        [58, -117, 147],
        [57, -122, 147.4],
        [54, -123.8, 147.4],
        [51, -123.8, 147.4],
        [48.5, -123.8, 147.4],
        [46, -124.5, 148],
        [42, -126, 149.5],
        // Turn inside the spacer before climbing up the rear web.
        [38, -125, 150],
        [36.5, -121, 152.8],
        [36.5, -116, 155],
        [37, -113, 161],
        [38.5, -110, 169],
        [38.9, -102, 171.5],
        [38.9, -79, 171.5],
        [38.9, -71, 170],
        [38.9, -66.5, 166],
        [38.9, -65.9, 160.5],
        [38.35, -65.9, 154],
        [38, -65.5, 144],
        [38, -65, 130],
        [38, -68, 116],
        [38, -63, 114],
        [38, -60.2, 116],
      ],
    ],
    [
      "ESC",
      0x262626,
      53,
      [1.46, -0.23, 18, -28, -21, 465],
      [
        [33, -47, -131.2],
        [33, -47, -124],
        [33, -52, -116],
        [33, -53, -110],
        [34, -46, -103],
        // Follow the mount (Y = -46.12) around the motor feet and
        // stay outside the RH carbon plate above the reinforcement.
        [37, -45.4, -96],
        [43, -45.4, -91],
        [46.6, -45.4, -85],
        [46.6, -45.4, -63],
        [46.2, -45.4, -56],
        [44, -44, -50],
        [43.6, -41.3, -42],
        [43.6, -41.3, -37.25],
        [43.6, -41.3, -24],
        // Stay level through the frame opening and follow the angled
        // inner edge of the roll servo before joining the loom.
        [43.6, -41.3, -12],
        [43.6, -41.3, -8],
        [42.6, -41.3, -6],
        [38, -41.3, -3],
        [34.5, -41.3, 1],
        [31, -41.3, 7],
        [25, -41.3, 14],
        [21, -41.3, 20],
        [22, -41.3, 25],
        [29, -41.3, 34],
        [34, -41.3, 39],
        [35.6, -43, 43],
        [36, -46, 47],
      ],
    ],
  ];
  function create(T, scene) {
    const electronics = new T.Group();
    electronics.name = "Electronics";
    scene.add(electronics);
    const root = new T.Group();
    root.name = "Flybarless";
    electronics.add(root);
    const group = (parent, x, y, z) => {
      const g = new T.Group();
      g.position.set(x, y, z);
      parent.add(g);
      return g;
    };
    const fc = group(root, 20, -34.45, 123);
    fc.rotation.y = Math.PI; // Header faces the nose (-Z), USB-C faces the tail.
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
    // Independent of the FBL overlay. The plate is CAD instance 53.
    const esc = group(electronics, 20, -66.7, -170);
    esc.name = "ESC controller";
    const seated = esc.position.clone();
    esc.rotation.x = -Math.PI / 15;
    shell(esc, black, 0, 43, 18, 84);
    shell(esc, 0x465770, 18, 44, 3, 85);
    for (let x = -20; x <= 20; x += 4) box(esc, black, x, 23, 0, 2, 5, 81);
    function ribbon(parent, path, color, i) {
      // Transport a flat three-core cross section along the route. Roll it
      // progressively into the connector's vertical pin order.
      const n = Math.ceil(path.getLength() * 1.6);
      const frames = path.computeFrenetFrames(n, false);
      const angle = (k, v) =>
        Math.atan2(v.dot(frames.binormals[k]), v.dot(frames.normals[k]));
      const start = angle(0, new T.Vector3(1, 0, 0));
      const delta = angle(n, new T.Vector3(0, 1, 0)) - start;
      const roll = Math.atan2(Math.sin(delta), Math.cos(delta));
      const centers = path.getSpacedPoints(n);
      // Set the ribbon width upright where S1 crosses the frame plate.
      const crossing = i === 0 ? centers.findIndex(p => p.x >= -1) : -1;
      const turn = i === 0 ? angle(crossing, new T.Vector3(0, 1, 0)) - start : 0;
      const entryRoll = Math.atan2(Math.sin(turn), Math.cos(turn));
      // Lay the four ribbons flat against one another through the tie.
      const tieIndex = i === 3 ? -1 : centers.findIndex(p => p.x > 37 && p.z >= 58);
      const rearIndex = centers.findIndex(p => p.x > 37 && p.y > -61 && p.z >= 122.5 && p.z < 124);
      for (const core of [-1, 0, 1]) {
        const points = centers.map((point, k) => {
          // Turn the elevator ribbon edge-on in the narrow side opening.
          const entry =
            i === 0
              ? T.MathUtils.smoothstep(k, 0, crossing - 8) *
                (1 - T.MathUtils.smoothstep(k, crossing + 18, crossing + 64))
              : 0;
          const theta =
            start +
            entry * entryRoll +
            roll * T.MathUtils.smoothstep(k, n - 118, n - 62);
          const flat = i === 3
            ? 1 - T.MathUtils.smoothstep(Math.abs(k - rearIndex), 8, 24)
            : T.MathUtils.smoothstep(k, tieIndex - 28, tieIndex - 7) *
              (1 - T.MathUtils.smoothstep(k, rearIndex + 8, rearIndex + 24));
          const target = angle(k, new T.Vector3(1, 0, 0)) - theta;
          let aligned = theta + flat * Math.atan2(Math.sin(target), Math.cos(target));
          // Turn S1 flat after clearing the notch. Keep all three cores
          // at the same height across the plate and through the return.
          if (i === 0 && k > crossing && k < tieIndex) {
            const tangent = frames.tangents[k];
            const width = new T.Vector3(0, 1, 0).cross(tangent);
            const upright = angle(k, new T.Vector3(0, 1, 0));
            const laid = angle(k, width);
            aligned = upright - Math.PI * .5 * T.MathUtils.smoothstep(point.x, 1, 8);
            if (point.x >= 8) aligned = laid;
          }
          // Keep the tail ribbon flat against the inside of the rear frame.
          if (i === 3 && point.z > 150) {
            const width = new T.Vector3(1, 0, 0).cross(frames.tangents[k]);
            const twist = angle(k, width) - aligned;
            aligned += T.MathUtils.smoothstep(point.z, 150, 158) *
              Math.atan2(Math.sin(twist), Math.cos(twist));
          }
          const offset =
            core * (1.09 + 1.45 * T.MathUtils.smoothstep(k, n - 13, n));
          return point
            .clone()
            .addScaledVector(frames.normals[k], Math.cos(aligned) * offset)
            .addScaledVector(frames.binormals[k], Math.sin(aligned) * offset);
        });
        const wire = mesh(
          parent,
          new T.TubeGeometry(
            new T.CatmullRomCurve3(points),
            n,
            0.545,
            8,
            false,
          ),
          color,
          0,
          0,
          0,
        );
        wire.material.color.multiplyScalar([0.55, 1, 0.76][core + 1]);
        wire.material.emissive.setHex(color);
        wire.material.emissiveIntensity = core === 0 ? 0.32 : 0.12;
      }
    }
    const wires = leads.map(([name, color, , , points], i) => {
      const g = group(root, 0, 0, 0);
      g.name = name;
      const x = 20 - (i - 4) * 2.54;
      box(g, black, x, -27.45, 94.5, 2.44, 7.7, 12);
      box(g, color, x, -27.45, 90, 2.48, 7.8, 2);
      // Bundle along the RH frame. Fold back beneath the deck, then
      // rise at its front edge, leaving the USB-C end clear.
      // Keep the return runs on the connector side of the X=20 centreline.
      const returnX = 21.8 + (4 - i) * 2.1;
      const tieY = -42.7 - 1.32 * (i === 4 ? 3 : i);
      // The tail servo joins below the other four leads at the rear slot.
      const rearY = -54.35 - 1.32 * [0, 1, 2, 4, 3][i];
      const radius = (38 - returnX) / 2;
      // Nest the returns in connector order so the ribbons never swap sides.
      const bend = Array.from({ length: 13 }, (_, k) => {
        const t = (Math.PI * k) / 12;
        return [
          38 - radius * (1 - Math.cos(t)),
          rearY + (-45 - rearY) * T.MathUtils.smoothstep(k + 2, 0, 9),
          128 + radius * Math.sin(t),
        ];
      });
      const path = new T.CatmullRomCurve3(
        [
          ...points,
          ...(i === 3
            ? []
            : [
                [38, tieY, 54],
                [38, tieY, 58],
                [38, tieY, 62],
                [37.8, tieY, 68],
                [37.8, tieY - 4, 94],
                [37.8, tieY - 5, 105],
                [38, rearY + 1, 115],
              ]),
          [38, rearY, 120],
          [38, rearY, 122.5],
          [38, rearY, 125],
          ...bend,
          [returnX, -45, 114],
          [returnX, -45, 97],
          // Give S1 a tangent semicircle between the tray and the plug.
          ...(i === 0 ? Array.from({length: 13}, (_, k) => {
            const t = Math.PI * k / 12;
            const r = (45 - 27.45) / 2;
            return [returnX + (x - returnX) * (1 - Math.cos(t)) / 2,
              -45 + r * (1 - Math.cos(t)), 87 - r * Math.sin(t)];
          }) : [
            [returnX, -44, 89],
            [x + (returnX - x) * .65, -40, 85],
            [x, -34, 84],
            [x, -29, 85],
            [x, -27.45, 87],
          ]),
          [x, -27.45, 89],
        ].map((v) => new T.Vector3(...v)),
      );
      ribbon(g, path, color, i);
      if (name === "TAIL") {
        // Turn the strap across the vertical slots, then over the web
        // between the upper slot and the octagonal window.
        for (const [y, edge] of [[-102, 168], [-79, 167.4]]) {
          const tie = frameTie(0, edge, 175, "Tail tie " + y, g, true);
          tie.rotation.x = Math.PI / 2;
          tie.position.y = y;
        }
        frameTie(160.5, -71.8, -61.25, "Tail upper tie", g, true);
      }
      if (name === "ESC") {
        // Thread a flat tie through the two slots in frame plate 159.
        const tie = group(g, 0, 0, -37.25);
        tie.name = "ESC frame tie";
        for (const y of [-37.25, -45.25])
          box(tie, black, 42.4, y, 0, 5.8, .5, 2.4);
        box(tie, black, 39.75, -41.25, 0, .5, 8, 2.4);
        box(tie, black, 45.2, -41.25, 0, .5, 8, 2.4);
        box(tie, black, 45.35, -44.5, 0, 2, 2, 3.1);
      }
      // Strain relief on the short face nearest the output spline.
      if (i < 4) {
        const boot = group(g, ...points[0]);
        if (i === 3) boot.rotation.x = (-Math.PI * 3) / 4;

        box(boot, black, 0, -0.55, 0, 5.2, 1.9, 3.2);
        box(boot, black, 0, -2.05, 0, 4.5, 1.4, 2.7);
      }
      return g;
    });
    // Plate 159 spans X=40..41.8. The lower slot and the octagonal
    // window share Z=58. Wrap around the web between them and the loom.
    function frameTie(z, bottom, top, name, parent = root, single = false) {
      const tie = group(parent, 0, 0, z);
      const inside = single ? 37.7 : 35.8;
      const shoulder = inside + 2.2;
      tie.name = name;
      const loop = new T.Shape();
      loop.moveTo(42.3, bottom - .25);
      loop.lineTo(shoulder, bottom - .25);
      loop.quadraticCurveTo(inside, bottom - .25, inside, bottom + 1.7);
      loop.lineTo(inside, top - 2.05);
      loop.quadraticCurveTo(inside, top + .25, shoulder, top + .25);
      loop.lineTo(42.3, top + .25);
      loop.closePath();
      const inner = new T.Path();
      inner.moveTo(41.85, bottom + .25);
      inner.lineTo(41.85, top - .25);
      inner.lineTo(shoulder, top - .25);
      inner.quadraticCurveTo(inside + .5, top - .25, inside + .5, top - 2.05);
      inner.lineTo(inside + .5, bottom + 1.7);
      inner.quadraticCurveTo(inside + .5, bottom + .25, shoulder, bottom + .25);
      inner.closePath();
      loop.holes.push(inner);
      mesh(tie, new T.ExtrudeGeometry(loop, {depth: 2.5, bevelEnabled: false}),
        black, 0, 0, -1.25);
      box(tie, black, 42.95, top - .85, 0, 2.1, 2.4, 3.5);
      return tie;
    }
    const strap = frameTie(58, -48.5, -40.55, "RH frame harness tie");
    const rearStrap = frameTie(122.5, -61.25, -52.45, "Rear harness tie");
    // Schematic power leads can also be shown without the signal harness.
    const aerials = group(root, 0, 0, 0);
    const power = group(electronics, 0, 0, 0);
    power.name = "Power leads";
    const phases = group(power, 0, 0, 0);
    const supply = group(power, 0, 0, 0);
    const escEnds = group(phases, 0, 0, 0);
    function leadTube(parent, points, radius, color) {
      const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
      mesh(parent, new T.TubeGeometry(path, 40, radius, 12, false), color, 0, 0, 0);
    }
    for (const sign of [-1, 1]) {
      const x = 20 + sign * 7;
      leadTube(aerials, [[x,-27,145],[x,-26,151],[20+sign*17,-22,162],
        [20+sign*32,-20,174],[20+sign*49,-18,188]], 0.95, 0xe89013);
      const lane = 20 + sign * 4;
      leadTube(supply, [[lane,-65,-211],[lane,-66,-223],[lane,-77,-239],
        [lane,-92,-248],[lane,-105,-250],[lane,-110,-250]], 2.8, sign > 0 ? 0xd83b16 : black);
    }
    const plug = group(supply, 20, -109, -250);
    shell(plug, 0xb52313, -12, 17, 12, 10);
    shell(plug, 0xe3411b, -5, 18, 2, 11);
    for (const x of [-4, 4]) {
      mesh(plug, new T.CylinderGeometry(3.6, 3.6, 5, 24), black, x, 1, 0);
      mesh(plug, new T.CylinderGeometry(3.4, 3.4, 4, 24), 0xb52313, x, -13, 0);
      mesh(plug, new T.RingGeometry(1.7, 2.6, 24), 0xe0af43, x, -15.05, 0).rotation.x = Math.PI / 2;
    }
    // Exit the fixed lower motor housing below the rotating bell.
    for (const offset of [-7, 0, 7]) {
      const x = 20 + offset;
      // Separate the moving ESC leads from the fixed motor leads at the bottom of the loop.
      const y = -62 + offset * 0.35;
      leadTube(escEnds, [[x,-49,-130],[x,-48,-123],[x,-51,-119],
        [x,y,-115],[x,y,-111]], 2.3, 0xe76507);
      leadTube(phases, [[x,y,-111],[x,y,-108],[x,-56,-105],
        [x,-44,-106],[x,-38,-102],[x,-38,-98]], 2.3, 0xe76507);
      mesh(escEnds, new T.CylinderGeometry(2.65, 2.65, 5, 18),
        black, x, y, -113).rotation.x = Math.PI / 2;
    }
    electronics.traverse(o => { if (o.isMesh) o.userData.finish = o.material; });
    const inspectionViews = [
      [-1.5,1.15,20,-26,145,168],
      [-1.17,0.26,20,-31,-135,218],
      [-1.08,0.24,20,-80,-201,192],
    ];
    const show = (index, inspection = false, context = false, installed = false) => {
      esc.visible = installed || index >= 0 || !!context;
      show.placeESC(0);
      const complete = index < 0 && !!context;
      const all = index === 0 || complete;
      // Keep both sets of leads on every installed ESC. Only the explicit
      // battery / motor inspection filters isolate a single power route.
      power.visible = esc.visible;
      phases.visible = !inspection || index !== 9;
      supply.visible = !inspection || index !== 8;
      electronics.visible = esc.visible;
      electronics.traverse(o => {
        if (o.isMesh) o.material = context?.isMaterial ? context : o.userData.finish;
      });
      root.visible = index >= 0 || complete;
      if (!root.visible) return null;
      ctx.clearRect(-864, 0, 160, 512);
      wires.forEach((g, i) => {
        g.visible = index < 2 || index === i + 2;
        ctx.fillText(port(i), -842, 65 + i * 49, 132);
      });
      decal.userData.finish.map.needsUpdate = true;
      strap.visible = all;
      rearStrap.visible = all || index === 5;
      aerials.visible = complete || (inspection && (all || index === 7));
      if (complete) return null;

      const lead = leads[index - 2];
      const [az, el, x, y, z, width] =
        (inspection && inspectionViews[index - 7]) || lead?.[3] || (inspection && index === 0 ? [-1.57, 1.25, 20, -41, -30, 515] : null) ||
        (index === 1
          ? [0.06, 1.35, 20, -33, 111, 143]
          : [-1.57, 1.25, 20, -41, -20, 467]);
      return {
        overview: index === 0,
        view: [az, el],
        x,
        y,
        z,
        width,
        keep: new Set([62, 127, ...(lead ? [lead[2]] : leads.map((l) => l[2]))]),
      };
    };
    show.model = electronics;
    show.escDistance = () => esc.position.distanceTo(seated);
    show.placeESC = lift => {
      esc.position.copy(seated);
      esc.translateY(lift);
      supply.position.subVectors(esc.position, seated);
      escEnds.position.copy(supply.position);
    };
    return show;
  }
  const ink = i => [1,2,3].includes(i) ? "#101010" : "#ffffff";
  return { create, leads, ink, spec, port, note: () => profile()[2] };
})();
