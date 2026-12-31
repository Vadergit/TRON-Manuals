// Side artwork uses the coordinate system of reference photo 3524.
// The centreline and top spears instead follow transverse shell coordinates.
const Finish = (() => {
  const T = THREE,
    red = "#fc2514",
    ink = "#110f16",
    white = "#f6f7fa",
    violet = "#65369e";
  const wordmark = [
    "M12 352C9 352 6 350 5 347C3 344 4 341 6 339L256 42L12 41C9 41 6 39 5 36C4 34 4 30 6 28L27 3C28 1 31 0 33 0L480 0C483 0 486 2 487 5C488 8 488 11 486 14L464 38C463 40 461 41 458 41L409 41L149 349C148 351 145 352 143 352L12 352Z",
    "M600 352C598 352 595 351 594 349L385 98C383 95 382 92 384 89C385 86 388 85 391 85L610 85L647 41L508 41C505 41 502 39 501 37C500 34 500 30 502 28L523 3C525 1 527 0 529 0L909 0C912 0 915 2 917 5C918 8 918 11 915 14L790 163C788 165 786 166 783 166L591 166L737 339C739 341 740 344 738 347C737 350 734 352 731 352L600 352Z",
    "M980 352C978 352 975 351 974 349L817 163C814 160 814 155 817 152L943 3C944 1 946 0 949 0L1394 0C1397 0 1400 2 1401 5C1403 8 1402 11 1400 14L1117 349C1115 351 1113 352 1111 352L980 352M1007 206L1146 41L1063 41L964 158L1007 206Z",
    "M1535 352C1532 352 1530 351 1529 349L1411 209L1292 349C1291 351 1288 352 1286 352L1150 352C1147 352 1144 350 1143 347C1142 344 1142 341 1144 339L1427 3C1429 1 1431 0 1434 0L1434 0C1436 0 1438 1 1440 3L1581 177L1726 3C1728 1 1730 0 1732 0L1949 0C1952 0 1955 2 1956 5C1957 8 1957 11 1955 14L1672 349C1670 351 1668 352 1666 352L1535 352Z",
  ];
  function canvas(w, h, fill, draw) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    g.fillStyle = fill;
    g.fillRect(0, 0, w, h);
    const path = (color, d) => {
      g.fillStyle = color;
      g.fill(new Path2D(d));
    };
    draw(g, path);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.flipY = false;
    map.anisotropy = 4;
    return map;
  }
  function shell() {
    return canvas(2048, 2048, red, (g, path) => {
      for (let side = 0; side < 2; side++) {
        g.setTransform(
          2048 / 600,
          0,
          0,
          1024 / 340,
          (-600 * 2048) / 600,
          side * 1024 - (530 * 1024) / 340,
        );

        path(ink, "M668 797 L849 722 900 710 1030 741 960 850 670 850Z");
        path(
          white,
          "M736 795 L868 705 1067 624 1175 650 1150 654 1115 672 999 722 911 723 847 755Z",
        );
        path(white, "M738 822 L805 791 854 805 800 845Z");

        path(white, "M604 771 L663 758 732 741 667 764 618 777Z");
        path(violet, "M672 775 L850 697 1013 649 872 705 844 718Z");
        path(white, "M1060 618 L1166 650 1155 660Z");

        path(ink, "M1065 704 L1135 675 1159 652 1135 683Z");
        g.save();
        g.translate(987, 682);
        g.rotate(-0.395);
        g.scale(side ? -1 : 1, 1);
        g.transform(1, 0, -0.25, 1, 0, 0);
        g.translate(-61, -11);
        g.scale(0.061, 0.057);
        wordmark.forEach((d) => path("#191b20", d));
        path("#f7761c", "M29 344L260 51H367L126 344Z");
        g.restore();
        for (const [x, y, a, size, str] of [
          [1105, 682, -0.41, 7, "ENJOY TRON"],
          [796, 814, 0.07, 5, "HELICOPTERS"],
          [836, 611, -0.31, 6, "ENJOY TRON"],
        ]) {
          g.save();
          g.translate(x, y);
          g.rotate(a);
          g.scale(side ? -1 : 1, 0.78);
          g.fillStyle = ink;
          g.font = "italic 900 " + size + "px Arial";
          g.textAlign = "center";
          g.fillText(str, 0, 0);
          g.restore();
        }
      }
    });
  }
  function boom() {
    return canvas(4096, 512, white, (g) => {
      for (let side = 0; side < 2; side++) {
        g.save();
        g.translate(side ? 4096 : 0, side * 256);
        g.scale(side ? -1 : 1, 1);
        for (const [x, w, text] of [
          // Equal end margins also keep the reversed face clear of the front clamps.
          [720, 1040, "PERFORMANCE"],
          [2336, 1040, "GUARANTEED"],
        ]) {
          g.save();
          g.translate(x, 169);
          g.font = "italic 1000 108px Arial";
          g.scale(w / g.measureText(text).width, 1);
          g.lineJoin = "round";
          g.strokeStyle = ink;
          g.lineWidth = 16;
          g.strokeText(text, 0, 0);
          g.fillStyle = white;
          g.fillText(text, 0, 0);
          g.restore();
        }
        g.restore();
      }
    });
  }
  function uv(mesh, project) {
    const g = mesh.geometry,
      p = g.attributes.position,
      coords = new Float32Array(2 * p.count),
      v = new T.Vector3();
    for (let i = 0; i < p.count; i++)
      coords.set(
        project(v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrix)),
        i * 2,
      );
    g.setAttribute("uv", new T.BufferAttribute(coords, 2));
  }
  let weave;
  function apply(mesh, t) {
    const m = mesh.material;
    if ([9, 16, 17, 41, 89, 96, 129, 132, 140].includes(t)) {
      weave ??= canvas(128, 128, "#1a1920", (g) => {
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 8; j++) {
            const x = i * 16,
              y = j * 16;
            g.fillStyle = (i + j) % 4 < 2 ? "#2c2a31" : "#211f26";
            g.fillRect(x, y, 16, 16);
          }
      });
      weave.wrapS = weave.wrapT = T.RepeatWrapping;
      m.map = weave;
      uv(mesh, ({ x, y, z }) => [(x + y + z) / 12, (x - y - z) / 12]);
    } else if (t === 143 || t === 79) {
      m.map = t === 143 ? shell() : boom();
      m.shininess = 68;
      // Project in assembled coordinates, including while the part is being fitted.
      const mat = mesh.matrix.clone();
      m.customProgramCacheKey = () => "project" + t;
      m.onBeforeCompile = (s) => {
        if (!s.fragmentShader.includes("#include <map_fragment>")) return;
        s.uniforms.assembly = { value: mat };
        s.vertexShader =
          "uniform mat4 assembly; varying vec3 ref;\n" +
          s.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n ref=(assembly*vec4(position,1.)).xyz;",
          );
        s.fragmentShader =
          "varying vec3 ref;\n" +
          s.fragmentShader.replace(
            "#include <map_fragment>",
            t === 143
              ? `
 float x=ref.x, y=ref.y, z=abs(ref.z);
 vec2 photo=vec2(957.+1.51*x-.12*z,630.-1.51*y-.023*x+.55*z);
 vec2 st=(photo-vec2(600.,530.))/vec2(600.,340.);
 st.y=(st.y+step(ref.z,0.))*.5;
 vec3 coat=texture2D(map,st).rgb;
 vec3 glass=vec3(.006,.004,.008), scarlet=vec3(.974,.019,.007);
 float brow=min(-42.,-91.+.24*z+2.06*max(0.,10.-y));
 float nose=x+220.;
 float sill=-70.+.42*nose-.00048*nose*nose;
 if(x<brow && y>sill)coat=glass;
 if(x> -141. && x< -54. && y> -9. && abs(z-16.-.038*(x+85.))<(x+141.)*.054) coat=vec3(.96);
 if(z<8. && x> -108. && x< -54. && y> -2. && z<(.20*(x+108.)) && x< -81.-.65*z) coat=glass;
 diffuseColor.rgb*=coat;`
              : `
 float u=(ref.x-55.5)/497.;
 float v=clamp((-47.25-ref.y)/21.,.005,.995);
 diffuseColor.rgb*=texture2D(map,vec2(u,(v+step(ref.z,0.))*.5)).rgb;`,
          );
      };
    } else if (t === 91) {
      m.color.set(violet);
    }
    if (m.map) m.color.set(0xffffff);
  }
  // Flat, drilled roots. Local X points towards the tip, Y along the blade bolt.
  function rootGeometry(tail, end) {
    const radius = tail ? 4 : 6.5,
      half = tail ? 1.5 : 2.5,
      bore = tail ? 1.25 : 1.5;
    const outline = new T.Shape();
    outline.moveTo(0, -radius);
    outline.lineTo(end, -radius);
    outline.lineTo(end, radius);
    outline.lineTo(0, radius);
    outline.absarc(0, 0, radius, Math.PI / 2, Math.PI * 1.5, false);
    const hole = new T.Path();
    hole.absarc(0, 0, bore, 0, Math.PI * 2, true);
    outline.holes.push(hole);
    const geo = new T.ExtrudeGeometry(outline, {
      depth: 2 * half,
      bevelEnabled: false,
      curveSegments: 48,
    });
    geo.translate(0, 0, -half);
    geo.rotateX(-Math.PI / 2);
    geo.computeBoundingBox();
    return geo;
  }
  function rootPose(o, tail, side, pieces) {
    const v = new T.Vector3(),
      unit = (id, k) =>
        new T.Vector3()
          .setFromMatrixColumn(pieces.get(id).matrix, k)
          .normalize();
    const x = tail ? unit(101, 2) : unit(196, 2).negate();
    const y = tail ? unit(140, 1) : unit(209, 2);
    if (tail) {
      const anchor = pieces.get(140).position.clone();
      const ctr = pieces.get(101).position;
      const offset = anchor.sub(ctr);
      offset.addScaledVector(y, -offset.dot(y));
      o.position.copy(ctr).addScaledVector(offset, -side);
      if (side === 1) y.applyAxisAngle(new T.Vector3(0, 0, 1), Math.PI);
    } else o.position.set(0, 60, 0).addScaledVector(x, 48.5 * side);
    if (!tail && side === -1) {
      // Match the actual opposing grip pitch, including its small CAD offset.
      const opposite = pieces
        .get(199)
        .matrix.clone()
        .multiply(pieces.get(180).matrix.clone().invert());
      o.position.set(0, 60, 0).addScaledVector(x, 48.5).applyMatrix4(opposite);
      x.transformDirection(opposite);
      y.transformDirection(opposite);
    } else x.multiplyScalar(side);
    v.crossVectors(x, y).normalize();
    x.crossVectors(y, v).normalize();
    o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, v));
  }
  // Scaled Elite planform. Distances from bolt centre, in mm.
  function dimensions(main) {
    return main
      ? {
          length: 380,
          chord: 34,
          neck: 11,
          r: 6.5,
          half: 2.1,
          radius: 10.54,
          blendLength: 23.3,
          thickness: 5,
        }
      : {
          length: 65,
          chord: 18.45,
          neck: 6,
          r: 4,
          half: 1.08,
          radius: 10.52,
          blendLength: 7.43,
          thickness: 3,
        };
  }
  const stripes = [
    "M0 316 Q36 367 144 360 L144 401 Q35 408 0 357Z M0 258 Q25 289 70 295 L70 232 L144 272 L144 327 Q39 332 0 277Z M70 196 L144 236 L144 259 L70 219Z M70 146 L144 186 L144 223 L70 183Z M115 88 L144 103 L144 173 L115 158Z",
    "M0 59 Q24 64 49 76 L49 110 Q24 100 0 95Z M0 499 Q26 503 49 514 L49 532 Q24 521 0 517Z M0 488 Q22 491 49 505 L49 472 L23 457 L23 496 Q11 491 0 488Z M23 453 L49 468 L49 463 L23 448Z M23 444 L49 459 L49 443 L23 428Z M41 432 L41 377 L45 380 L45 290 L49 292 L49 437Z",
  ];
  const materials = {};
  function bladeFinish(main) {
    const key = main ? "mainSkin" : "tailSkin";
    if (materials[key]) return materials[key];
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = main ? 2048 : 1024;
    const g = canvas.getContext("2d");
    g.fillStyle = "#edf4fa";
    g.fillRect(0, 0, canvas.width, canvas.height);
    const weave = document.createElement("canvas");
    weave.width = weave.height = 24;
    const w = weave.getContext("2d");
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        const warp = (i + j) % 4 < 2;
        w.fillStyle = warp ? "#191b20" : "#24272c";
        w.fillRect(6 * i, 6 * j, 6, 6);
        w.fillStyle = "#111317";
        w.fillRect(6 * i, 6 * j, warp ? 1 : 6, warp ? 6 : 1);
      }
    const carbon = g.createPattern(weave, "repeat");
    for (const back of [false, true]) {
      g.save();
      g.translate(back ? 256 : 0, 0);
      g.scale(256 / (main ? 49 : 144), canvas.height / (main ? 572 : 450));
      g.beginPath();
      g.rect(0, 0, main ? 49 : 144, main ? 572 : 450);
      g.clip();
      g.fillStyle = carbon;
      carbon.setTransform(
        new DOMMatrix().scale(main ? 0.088 : 0.16, main ? 0.128 : 0.21),
      );
      const paint = (d) => g.fill(new Path2D(d));
      if (!main || !back) paint(stripes[+main]);
      if (main && !back) {
        g.fillStyle = "#f1f6fa";
        g.save();
        g.translate(24, 99);
        g.rotate(-1.31);
        g.font = "italic 900 13px Arial";
        g.fillText("SB", 0, 10);
        g.restore();
      } else if (main) {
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
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    return (materials[key] = new T.MeshStandardMaterial({
      map,
      roughness: 0.54,
      metalness: 0.12,
      color: 0xf8fbff,
      side: T.DoubleSide,
    }));
  }

  function blades(pieces) {
    const group = new T.Group();
    const ease = (x) => T.MathUtils.smoothstep(x, 0, 1);
    for (const main of [true, false]) {
      const { length, chord, neck, r, half, radius, blendLength, thickness } =
        dimensions(main);
      // Loft from a rectangular root to a symmetrical airfoil. The leading
      // edge stays straight until the rounded outer corner of the tip.
      const vertices = [],
        uv = [],
        triangles = [],
        stations = [];

      for (let i = 0; i <= 24; i++)
        stations.push(neck + (blendLength * i) / 24);
      for (let i = 0; i <= 32; i++)
        stations.push(length - radius * Math.cos((i * Math.PI) / 64));
      const samples = 48,
        ring = 2 * (samples + 1);
      stations.forEach((z, k) => {
        const blend = ease((z - neck) / blendLength);
        const tip = (z - length + radius) / radius;
        const round =
          tip > 0 ? radius * (1 - Math.sqrt(Math.max(0, 1 - tip * tip))) : 0;
        const width = 2 * r + (chord - 2 * r) * blend - round;
        for (let i = 0; i < ring; i++) {
          const lower = i <= samples;
          const u =
            (1 - Math.cos((Math.PI * (lower ? i : ring - 1 - i)) / samples)) /
            2;
          const profile =
            (0.2969 * Math.sqrt(u) -
              0.126 * u -
              0.3516 * u * u +
              0.2843 * u ** 3 -
              0.1015 * u ** 4) /
            0.1;
          const h =
            (thickness / 2) * (1 - blend) +
            blend * (0.08 + half * profile) * (1 - 0.65 * ease(tip));
          vertices.push(z, lower ? -h : h, r - round - width * u);
          const chordPosition = (-r + round + width * u + r) / chord;
          uv.push(
            (Number(lower) + 0.002 + 0.996 * chordPosition) / 2,
            z / length,
          );
          if (k) {
            const l = (k - 1) * ring + i,
              m = (k - 1) * ring + ((i + 1) % ring);
            triangles.push(l, m, l + ring, m, m + ring, l + ring);
          }
        }
      });
      const end = (stations.length - 1) * ring;
      for (let i = 0; i < samples; i++) {
        const a = end + i,
          b = end + ring - 1 - i;
        triangles.push(a, a + 1, b, b, a + 1, b - 1);
      }
      const wing = new T.BufferGeometry();
      wing.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
      wing.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      wing.setIndex(triangles);
      wing.computeVertexNormals();
      for (const side of [1, -1]) {
        const blade = new T.Mesh(
          rootGeometry(!main, neck),
          new T.MeshStandardMaterial({ color: 0xe2e9f0, roughness: 0.53 }),
        );
        rootPose(blade, !main, side, pieces);
        blade.add(new T.Mesh(wing, bladeFinish(main)));
        blade.userData = { main, side, home: blade.position.clone() };
        group.add(blade);
      }
    }
    return group;
  }
  return { apply, blades, rootPose, rootGeometry, dimensions, stripes };
})();
