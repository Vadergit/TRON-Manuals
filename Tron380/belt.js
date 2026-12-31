// The front view is from above, the tail view faces the exposed hub.
// The two views are separated deliberately because their axes differ.
function beltDiagram(n, stage) {
  const routing = n === 51;
  const text = (x, y, s, size = 15) =>
    '<text text-anchor="middle" x="' +
    x +
    '" y="' +
    y +
    '" fill="#1b3246" font-weight="650" font-size="' +
    size +
    '">' +
    s +
    "</text>";
  const heading = routing
    ? L("Links zur Nase ziehen|Pull left run forward|向前拉左侧带")
    : stage < 3
      ? L("Rohr nach hinten|Draw boom back|尾管后移")
      : stage < 5
        ? L("Klemmen 1 und 2|Clamps 1 and 2|夹座 1 和 2")
        : L("Spur prüfen|Check tracking|检查带路");
  const tail = routing
    ? L("Blick auf Nabe|Facing hub|正对尾毂")
    : L("Handprüfung|By hand|手动检查");
  // Page 52 has the tail on the left. Move the complete views without
  // mirroring the text, belt colours or the rotation arrows.
  const frontView =
    text(107, 22, heading) +
    (routing ? "" : '<g transform="translate(212 140) rotate(180)">') +
    (routing
      ? '<path d="M157 47a23 23 0 1 1 0 46" stroke="#324e65" stroke-width="5" fill="none"/>'
      : '<circle cx="50" cy="70" r="29" fill="#dee6ef" stroke="#334d63" stroke-width="3"/>' +
        "") +
    '<g fill="#cbd7e6" stroke="#324e65" stroke-width="3"><circle cx="108" cy="47" r="9"/><circle cx="108" cy="93" r="9"/></g>' +
    '<path d="' +
    (routing ? "M157 93L108 82H18" : "M48 39Q60 39 71 45") +
    (routing ? "" : "L108 58H195") +
    '" stroke="#0683b5" stroke-width="5" fill="none"/>' +
    '<path d="' +
    (routing ? "M157 47L108 58H18" : "M48 101Q60 101 71 95") +
    (routing ? "" : "L108 82H195") +
    '" stroke="#f3651a" stroke-width="5" fill="none"/>' +
    (routing
      ? '<path d="M58 50l16 8-16 8M133 44l16 5-12 10" fill="#e95212"/>'
      : '<path d="M131 39H193m-12-8 13 8-13 8" stroke="#293e54" fill="none" stroke-width="4"/>' +
        "</g>" +
        text(162, 75, "80T") +
        text(71, 75, "1", 13) +
        text(31, 75, "2", 13));
  const tailView =
    text(274, 22, tail) +
    '<circle cx="274" cy="70" r="25" fill="#e7eef5" stroke="#344e67" stroke-width="3"/>' +
    text(274, 75, routing ? "↺" : "20T", routing ? 29 : 14) +
    '<path d="M321 43H274a27 27 0 0 0-27 27" stroke-width="5" fill="none" stroke="#0683b5"/>' +
    '<path d="M247 70a27 27 0 0 0 27 27h47" stroke-width="5" fill="none" stroke="#f3651a"/>' +
    '<path d="M309 89l15 8-15 8" fill="#e95212"/><path d="M310 35l-14 8 14 8" fill="#0683b5"/>';
  return (
    '<svg viewBox="0 0 340 119" role="img" aria-label="' +
    (routing ? heading + " · " + tail : tail + " · " + heading) +
    '">' +
    '<rect x=".5" y=".5" width="339" height="118" rx="12" fill="#fff" stroke="#cbd6e0"/>' +
    (routing
      ? frontView + '<path d="M213 12v95" stroke="#d2dae2"/>' + tailView
      : '<g transform="translate(-213 0)">' +
        tailView +
        '</g><path d="M127 12v95" stroke="#d2dae2"/><g transform="translate(127 0)">' +
        frontView +
        "</g>") +
    "</svg>"
  );
}

// The hand check is driven by one timeline for the belt and the tail shaft.
// Each pull eases to a stop. The end pose is exactly three full turns.
function handCheckTurns(u) {
  const ease = THREE.MathUtils.smoothstep;
  return (
    ease(u, 2.34, 2.99) + 0.75 * ease(u, 3.1, 3.47) + 1.25 * ease(u, 3.58, 3.97)
  );
}

// Reuse the live CAD scene for the two inspection views. Looking down at the
// front loop puts the nose at right. The hub is observed from its exposed end.
function drawHandCheck({
  u,
  host,
  renderer,
  camera,
  canvas,
  render,
  runs,
  bg,
}) {
  const T = THREE,
    V = T.Vector3,
    ease = T.MathUtils.smoothstep;
  const overview = ease(u, 2.3, 2.38) - ease(u, 2.98, 3.09);
  const top = ease(u, 3.12, 3.2) - ease(u, 3.38, 3.49);
  const tail = ease(u, 3.62, 3.71);
  if (!(overview || top || tail)) return bg;
  const w = bg ? bg.width : host.clientWidth,
    h = bg ? bg.height : host.clientHeight;
  if (!w || !h) return bg;
  const d = bg ? 1 : Math.min(devicePixelRatio || 1, 2);
  const out = bg ? document.createElement("canvas") : canvas;
  out.width = Math.round(w * d);
  out.height = Math.round(h * d);
  out.hidden = false;
  const c = out.getContext("2d");
  c.scale(d, d);
  if (bg) c.drawImage(bg, 0, 0);
  const orange = "#cd430a",
    blue = "#00668f";
  const hub = new V(570, -55.5, -36),
    loop = new V(13, -61, 0);
  const screen = (p, cam = camera, width = w, height = h) => {
    const q = p.clone().project(cam);
    return [((1 + q.x) * width) / 2, ((1 - q.y) * height) / 2];
  };
  const path = (line, colour, width) => {
    c.lineJoin = c.lineCap = "round";
    c.strokeStyle = "#ffffff";
    c.lineWidth = width + 3;
    c.stroke(line);
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.stroke(line);
  };
  const arrow = (x, y, a, size, colour) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    const tip = new Path2D();
    tip.moveTo(size, 0);
    tip.lineTo(-size * 0.65, -size * 0.76);
    tip.lineTo(-size * 0.34, 0);
    tip.lineTo(-size * 0.65, size * 0.76);
    tip.closePath();
    c.lineWidth = 2.5;
    c.strokeStyle = "white";
    c.stroke(tip);
    c.fillStyle = colour;
    c.fill(tip);
    c.restore();
  };
  function turn(x, y, r) {
    const size = Math.max(6, Math.min(14, r * 0.17));
    for (const end of [-1.42, Math.PI - 1.42]) {
      const arc = new Path2D();
      arc.arc(x, y, r, end + 1.94, end + 0.06, true);
      path(arc, blue, size * 0.38);
      arrow(
        x + r * Math.cos(end),
        y + r * Math.sin(end),
        end - Math.PI / 2,
        size,
        blue,
      );
    }
  }
  // In the overhead view the belt is edge-on. Trace the same projected
  // curve as the 3D strip, so even on a phone the two runs remain legible.
  function trace(cam, width, height, weight) {
    const distance = 2 * Math.PI * 6.39 * handCheckTurns(u);
    for (const { sign, curve } of runs) {
      const colour = sign > 0 ? "#f26014" : "#008bc4";
      const point = (p) => screen(p, cam, width, height);
      const line = new Path2D();
      line.moveTo(...point(curve.curves[0].v1));
      for (const segment of curve.curves) {
        if (segment.v2.x > 548) break;
        line.lineTo(...point(segment.v2));
      }
      c.lineJoin = c.lineCap = "round";
      c.strokeStyle = "#fff";
      c.lineWidth = weight + 1.25;
      c.stroke(line);
      c.strokeStyle = colour;
      c.lineWidth = weight;
      c.stroke(line);
      const pitch = width / (cam.right - cam.left) < 1.6 ? 26 : 12;
      const length = curve.getLength();
      c.lineWidth = weight * 0.45;
      c.strokeStyle = "rgba(255,255,255,.84)";
      const glints = new Path2D();
      for (
        let d = (pitch - ((sign * distance) % pitch)) % pitch;
        d < length - 38;
        d += pitch
      ) {
        glints.moveTo(...point(curve.getPoint(d / length)));
        glints.lineTo(...point(curve.getPoint((d + pitch * 0.21) / length)));
      }
      c.stroke(glints);
    }
  }
  function pull(cam, size, height, small) {
    trace(
      cam,
      size,
      height,
      small
        ? Math.min(4, size * 0.026)
        : Math.max(4, Math.min(7, size * 0.011)),
    );
    // Trace the tangent from the guide towards the future drive pulley.
    const projectAt = (t) =>
      screen(new V(37 - 25 * t, -61.1, 9 + 13.65 * t), cam, size, height);
    const [x, y] = projectAt(1),
      [x2, y2] = projectAt(0);
    const s = Math.max(5, Math.min(15, (x - x2) * 0.16));
    const line = new Path2D();
    line.moveTo(x2 - s * 0.8, y2 - s * 1.8);
    line.lineTo(x - s * 0.8, y - s * 1.8);
    path(line, orange, s * 0.4);
    arrow(x - s * 0.8, y - s * 1.8, Math.atan2(y - y2, x - x2), s, orange);
    if (!small) {
      const [mx, my] = projectAt(ease(u, 3.16, 3.38));
      c.beginPath();
      c.arc(mx, my, s * 0.45, 0, Math.PI * 2);
      c.fillStyle = "white";
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = orange;
      c.stroke();
    }
  }
  function label(text, x, y, max, colour, pill = false) {
    c.font =
      "bold " +
      Math.max(11, Math.min(17, w * 0.023, h * 0.045)) +
      "px system-ui";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = colour;
    if (pill) {
      const width = Math.min(max, c.measureText(text).width) + 24;
      c.beginPath();
      c.roundRect(x - width / 2, y - 13, width, 26, 13);
      c.fill();
      c.fillStyle = "white";
    }
    c.fillText(text, x, y, max);
  }
  if (overview > 0) {
    const r = Math.min(w * 0.184, h * 0.172),
      cy = h * 0.307;
    const side = Math.ceil(r * 2),
      source = renderer.domElement;
    const px = Math.round(side * renderer.getPixelRatio());
    const viewport = renderer.getViewport(new T.Vector4());
    c.globalAlpha = overview;
    trace(camera, w, h, Math.min(3.25, Math.max(1.8, w * 0.0048)));
    try {
      renderer.setViewport(0, 0, side, side);
      for (const front of [true, false]) {
        const cx = w * (front ? 0.745 : 0.255),
          colour = front ? orange : blue;
        const center = front ? loop : hub;
        const [x, y] = screen(center);
        c.beginPath();
        c.moveTo(cx, cy);
        c.lineTo(x, cy + r + (y - cy - r) * 0.55);
        c.lineTo(x, y);
        c.strokeStyle = colour;
        c.lineWidth = 1.6;
        c.stroke();
        c.beginPath();
        c.arc(x, y, 4, 0, Math.PI * 2);
        c.fillStyle = colour;
        c.fill();
        c.strokeStyle = "white";
        c.stroke();
        const span = front ? 49 : 48;
        const view = new T.OrthographicCamera(
          -span,
          span,
          span,
          -span,
          1,
          4000,
        );
        if (front) view.up.set(0, 0, 1);
        view.position
          .copy(center)
          .add(front ? new V(0, 1700, 0) : new V(0, 0, -1700));
        view.lookAt(center);
        view.updateMatrixWorld();
        render(view);
        c.save();
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.fillStyle = "#f6f9fc";
        c.fill();
        c.clip();
        c.translate(cx - r, cy - r);
        c.drawImage(source, 0, source.height - px, px, px, 0, 0, 2 * r, 2 * r);
        if (front) pull(view, 2 * r, 2 * r, true);
        else turn(r, r, 0.81 * r);
        c.restore();
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.strokeStyle = colour;
        c.lineWidth = 2;
        c.stroke();
        label(
          front
            ? L("Von Hand ziehen|Pull by hand|手拉皮带")
            : L("Hecknabe beobachten|Watch the hub|观察尾毂"),
          cx,
          cy - r - 15,
          w * 0.45,
          colour,
        );
      }
    } finally {
      renderer.setViewport(viewport);
      if (bg) render(camera);
    }
  }
  if (top > 0) {
    c.globalAlpha = top;
    pull(camera, w, h, false);
    label(
      L(
        "Links in Flugrichtung · Zur Nase ziehen|Flight left · Pull towards nose|飞行方向左侧 · 向机头拉",
      ),
      w / 2,
      Math.max(19, h * 0.09),
      w - 38,
      orange,
      true,
    );
  }
  if (tail > 0) {
    c.globalAlpha = tail;
    const [x, y] = screen(hub);
    turn(x, y, (39 * w) / (camera.right - camera.left));
    label(
      L(
        "Nabenseite · Gegen den Uhrzeigersinn|Hub side · Counterclockwise|正对尾毂 · 逆时针",
      ),
      w / 2,
      Math.max(19, h * 0.09),
      w - 38,
      blue,
      true,
    );
  }
  return out;
}
