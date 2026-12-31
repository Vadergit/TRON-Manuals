// Inspection copies use the same triangulation and face masks as the assembly.
// Match nominal size, axis and overlapping threaded intervals at the installed pose.
const ThreadDetail = (() => {
  const T = THREE,
    V = T.Vector3,
    pairs = [];
  let viewer, env, section, hatching;
  function init(objects, scene, cap, hatch) {
    section = cap;
    hatching = hatch;
    env = scene.environment;
    const male = [],
      female = [];
    for (const [id, o] of objects) {
      const t = partTypes[id];
      const rows =
        t === 118
          ? [[3, 6, [16.5, 0, 0], [1, 0, 0]]]
          : o.geometry.userData.profiles || [];
      for (const [d, length, c, n, _, limits] of rows) {
        const axis = new V(...n),
          center = new V(...c);
        const side = [3, 5, 8, 12, 20, 26, 47, 48, 75, 118].includes(t)
          ? 1
          : [55, 111, 133].includes(t)
            ? Math.sign(center.dot(axis))
            : -1;
        const spans = !limits
          ? [[0, length]]
          : Array.isArray(limits)
            ? [
                [-1, limits[0]],
                [1, limits[1]],
              ]
            : [[Math.sign(limits), Math.abs(limits)]];
        for (const [sign, len] of spans) {
          const mid = center
            .clone()
            .addScaledVector(axis, (sign * (length - len)) / 2);
          const world = mid
            .clone()
            .applyQuaternion(o.userData.rest)
            .add(o.userData.origin);
          const dir = axis
            .clone()
            .applyQuaternion(o.userData.rest)
            .multiplyScalar(side);
          (d > 0 ? male : female).push({ id, d, mid, dir, world, len, o });
        }
      }
    }
    for (const a of male)
      for (const b of female) {
        if (
          a.id === b.id ||
          a.d !== -b.d ||
          Math.abs(a.dir.dot(b.dir)) < 0.9998
        )
          continue;
        const offset = a.world.clone().sub(b.world);
        if (
          Math.abs(offset.dot(a.dir)) >= (a.len + b.len) / 2 - 0.08 ||
          offset.cross(a.dir).length() > 0.15
        )
          continue;
        // A cross bore may divide one thread into several STEP faces.
        const old = pairs.find(([x, y]) => x.id === a.id && y.id === b.id);
        if (!old) pairs.push([a, b]);
        else if (
          b.world.dot(a.dir) - b.len / 2 <
          old[1].world.dot(a.dir) - old[1].len / 2
        )
          old[1] = b;
      }
  }
  // Reference-only pairs stay separate from the STEP inventory.
  const clamps = new Map();
  function addClamps(fixings) {
    for (const id of [85, 174]) {
      const bolt = fixings.entries.find((e) => e.id === id && e.pt).item;
      const plate = fixings.clampParts.find(
        (e) => e.id === id && e.pass === "K",
      ).mesh;
      const describe = (mesh, label) => {
        const [d, len, center] = mesh.geometry.userData.profiles[0];
        const o = new T.Mesh(mesh.geometry);
        o.scale.copy(mesh.scale);
        o.userData.rest = mesh.quaternion.clone();
        return { id, d, mid: new V(...center), len, o, label };
      };
      const a = describe(bolt, "Schraube *|Screw *|螺钉 *");
      a.dir = new V(0, 0, -1).applyQuaternion(a.o.userData.rest);
      const b = describe(plate, "Klemmplatte *|Backing plate *|夹板 *");
      clamps.set(id, [a, b]);
    }
  }
  function offer(host, page, ids) {
    const active = page.phases
      .flat()
      .flatMap((g) => (g.ids.length <= 8 ? g.ids : []));
    const list = pairs.filter(
      ([a, b]) =>
        active.includes(a.id) ||
        ([128, 131, 198, 205, 210, 141, 217].includes(b.id) &&
          active.includes(b.id)),
    );
    if (page.number === 40 && clamps.size)
      list.push(clamps.get(page.ids.includes(85) ? 85 : 174));
    if (!list.length) return;
    const button = document.createElement("button");
    button.id = "inspectThread";
    button.textContent = L("Gewindeschnitt|Thread section|螺纹剖面");
    button.onclick = () => {
      pause();
      open(
        list,
        Math.max(
          0,
          list.findIndex(([a, b]) => ids.includes(a.id) || ids.includes(b.id)),
        ),
      );
    };
    host.append(button);
  }
  function open(list, index) {
    const dialog = document.getElementById("threadDetail");
    const name = (a) =>
      a.label ? L(a.label) : "#" + a.id + " · " + part(partTypes[a.id]);
    dialog.innerHTML =
      '<header><h2 id="threadTitle">' +
      L("Gewindeschnitt|Thread section|螺纹剖面") +
      '</h2><button type="button" autofocus>' +
      L("Schliessen|Close|关闭") +
      "</button></header>" +
      '<select aria-labelledby="threadTitle">' +
      list
        .map(([a, b]) => "<option>" + name(a) + " → " + name(b) + "</option>")
        .join("") +
      "</select>" +
      '<div class="inspectView"></div><div class="inspectLabels"><b>' +
      L("Aussengewinde|External thread|外螺纹") +
      "</b><b>" +
      L("Innengewinde|Internal thread|内螺纹") +
      "</b></div><p>" +
      L(
        "Zur Ansicht auseinandergezogen. Gewindeprofil und Steigung sind schematisch.|Separated for inspection. Thread profile and pitch are illustrative.|为便于观察已分开展示。牙型与螺距仅作示意。",
      ) +
      "</p>";
    dialog.querySelector("button").onclick = () => dialog.close();
    const select = dialog.querySelector("select");
    select.selectedIndex = index;
    if (!viewer) {
      viewer = new T.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
      viewer.setSize(1440, 600, false);
      viewer.localClippingEnabled = true;
    }
    dialog.querySelector(".inspectView").append(viewer.domElement);
    select.onchange = () => render(...list[select.selectedIndex]);
    select.onchange();
    dialog.showModal();
  }
  function render(a, b) {
    const scene = new T.Scene(),
      normal = new V(1, 0, 0);
    scene.environment = env;
    scene.add(new T.HemisphereLight(0xffffff, 0xc4d3ec, 1.5));
    const key = new T.DirectionalLight(0xffffff, 2.3);
    key.position.set(-3, 6, 4);
    scene.add(key);
    const edge = new T.Plane(new V(1, 0, 0), -0.2 * a.d);
    const cut = new T.Plane(new V(0, 0, -1), 0.008);
    const rot = new T.Quaternion().setFromUnitVectors(a.dir, normal);
    function copy(row, offset, inside) {
      const material = new T.MeshStandardMaterial({
        color: inside ? 0x466582 : 0x677689,
        metalness: 0.23,
        roughness: 0.51,
      });
      const mesh = new T.Mesh(row.o.geometry, material);
      mesh.scale.copy(row.o.scale);
      ThreadForm.attach(mesh);
      mesh.quaternion.copy(rot).multiply(row.o.userData.rest);
      mesh.position.copy(row.mid).applyQuaternion(mesh.quaternion).negate();
      mesh.position.x += offset;
      if (inside) material.clippingPlanes = [cut, edge];
      scene.add(mesh);
      return mesh;
    }
    const left = copy(a, -a.len / 2 - 0.46 * a.d, false);
    const right = copy(b, b.len / 2 + 0.46 * a.d, true);
    const lid = section(right, cut);
    if (lid) {
      const face = new T.Mesh(lid, hatching(false, 1));
      face.position.copy(right.position);
      face.quaternion.copy(right.quaternion);
      face.material.clippingPlanes = [edge];
      scene.add(face);
    }
    const w = a.d * 2.75,
      h = w / 2.4;
    const camera = new T.OrthographicCamera(-w, w, h, -h, 0.1, 500);
    camera.position.set(0, 0, 220);
    viewer.render(scene, camera);
    hatching(false, 1).clippingPlanes = null;
    lid?.dispose();
    left.material.dispose();
    right.material.dispose();
  }
  return {
    init,
    offer,
    addClamps,
    connections: () => pairs.map(([a, b]) => [a.id, b.id]),
  };
})();
