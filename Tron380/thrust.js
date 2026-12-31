// The two STEP families use opposite local Z directions for the larger bore.
// Both races are part of one rigid CAD occurrence. Project the labels anew on
// every draw, including camera orbit, slider scrubbing and classic prints.
function thrustOverlay(T) {
  const canvas = document.createElement("canvas");
  canvas.className = "thrustLabels";
  canvas.hidden = true;
  const V = T.Vector3;
  function draw(
    model,
    pieces,
    camera,
    time,
    section,
    selected,
    print = false,
    background = null,
  ) {
    const main = model.number === 10,
      id = main ? 182 : 125;
    const bearing = pieces.get(id),
      u = time * model.phases.length;
    const visible =
      !model.repair &&
      !model.service &&
      (main || model.number === 19) &&
      bearing.visible &&
      (selected === null || selected === id) &&
      (section || selected === id || (u >= 1 && u < 2));
    if (!background) canvas.hidden = !visible;
    if (!visible) return background;
    const surface = background ? document.createElement("canvas") : canvas;
    const dpi = background ? 1 : Math.min(2, window.devicePixelRatio || 1);
    const w = background ? background.width : canvas.parentElement.clientWidth,
      h = background ? background.height : canvas.parentElement.clientHeight;
    if (!w || !h) return background;
    if (surface.width !== Math.round(w * dpi))
      surface.width = Math.round(w * dpi);
    if (surface.height !== Math.round(h * dpi))
      surface.height = Math.round(h * dpi);
    const ctx = surface.getContext("2d");
    ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (background) ctx.drawImage(background, 0, 0);
    const inward = new V(0, 0, main ? 1 : -1).applyQuaternion(
      bearing.quaternion,
    );
    const eye = new V(0, 0, 1).applyQuaternion(camera.quaternion);
    const radial = new V().crossVectors(new V(0, 0, 1), inward).normalize();
    if (radial.y < 0) radial.negate();
    const labels = [0, 1].map((i) => {
      const d = (main ? 5 : 3) + (i ? 0 : 0.2),
        sign = i ? -1 : 1;
      const side = sign * (main ? 1.525 : 1.0);
      const point = bearing.position.clone().addScaledVector(inward, side);
      if (section)
        point.addScaledVector(radial, sign * (d / 2 + (main ? 0.44 : 0.28)));
      else {
        const towardEye = eye.clone().addScaledVector(inward, -eye.dot(inward));
        if (towardEye.lengthSq() < 0.001) towardEye.copy(radial);
        const rim = towardEye.normalize().applyAxisAngle(inward, sign * 0.45);
        point.addScaledVector(rim, (main ? 5 : 3) - 0.08);
      }
      point.project(camera);
      const value = decimal(d.toFixed(1)) + " mm";
      const title = i
        ? tr("Aussen · zum Blatt")
        : main
          ? L(
              "Innen · zum Zentralstück|Inside · to head block|内侧 · 朝向中心座",
            )
          : L("Innen · zur Hecknabe|Inside · to tail hub|内侧 · 朝向尾桨毂");
      const spec =
        tr(i ? "Kleinerer Innen-Ø" : "Grösserer Innen-Ø") + " " + value;
      return {
        x: ((1 + point.x) * w) / 2,
        y: ((1 - point.y) * h) / 2,
        title,
        spec,
        value,
        color: i ? "#075b85" : "#a33308",
      };
    });
    if (section) {
      const shim = pieces.get(main ? 183 : 126);
      if (shim.visible) {
        const face = shim.position
          .clone()
          .addScaledVector(radial, main ? 3.4 : 2.19)
          .project(camera);
        labels.push({
          x: ((1 + face.x) * w) / 2,
          y: ((1 - face.y) * h) / 2,
          title: "Shim",
          spec: decimal("0.15 mm"),
          value: "Shim " + decimal("0.15 mm"),
          color: "#005abe",
        });
      }
    }
    canvas.setAttribute(
      "aria-label",
      labels.map((r) => r.title + " · " + r.spec).join(" / "),
    );
    const compact = w < 565 || h < 260;
    const fs = print ? 52 : compact ? Math.max(9, Math.min(12, w / 27)) : 13;
    ctx.font = "bold " + fs + "px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    labels.forEach(({ x, y, title, spec, value, color }, i) => {
      if (x < 0 || x > w || y < 0 || y > h) return;
      const lines =
        i === 2
          ? [value]
          : print
            ? ["Ø " + value]
            : compact
              ? [title + " · Ø " + value]
              : [title, spec];
      const bw = Math.min(
        w - 10,
        Math.max(...lines.map((s) => ctx.measureText(s).width)) + fs * 1.45,
      );
      const bh = fs * (lines.length === 1 ? 2.06 : 3.16);
      const tx =
        i === 2
          ? labels[0].x < labels[1].x
            ? w - bw / 2 - fs * 0.5
            : bw / 2 + fs * 0.5
          : x < labels[1 - i].x
            ? bw / 2 + fs * 0.5
            : w - bw / 2 - fs * 0.5;
      const ty = i === 1 ? h - bh / 2 - fs * 0.5 : bh / 2 + fs * 0.5;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(x, y);
      ctx.lineWidth = fs * 0.32;
      ctx.strokeStyle = "#fff";
      ctx.stroke();
      ctx.lineWidth = fs * 0.14;
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, fs * 0.29, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = fs * 0.1;
      ctx.strokeStyle = "#fff";
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(tx - bw / 2, ty - bh / 2, bw, bh, fs * 0.46);
      ctx.fill();
      ctx.fillStyle = "#fff";
      lines.forEach((s, j) =>
        ctx.fillText(
          s,
          tx,
          ty + (j - (lines.length - 1) / 2) * fs * 1.22,
          bw - fs,
        ),
      );
    });
    return surface;
  }
  return { canvas, draw };
}
