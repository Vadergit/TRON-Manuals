// Constant visual lead for both members of a pair. STEP has no thread metadata.
// Each mask refers to complete face spans, not a distance test on the whole part.
const ThreadForm = (() => {
  const T = THREE,
    V = T.Vector3;
  const pitch = (size) =>
    ({ 2: 0.4, 2.5: 0.45, 3: 0.5, 5: 0.75, 8: 0.75 })[Math.abs(size)];
  function prepare(geo, rows) {
    if (!rows?.length) return;
    const pos = geo.attributes.position,
      uv = new T.BufferAttribute(new Float32Array(pos.count * 4), 4);
    const zone = new T.BufferAttribute(new Float32Array(pos.count * 2), 2);
    const point = new V();
    for (const [size, length, center, axis, spans, mode] of rows) {
      const n = new V(...axis).normalize(),
        u = new V(Math.abs(n.x) < 0.8 ? 1 : 0, Math.abs(n.x) < 0.8 ? 0 : 1, 0)
          .cross(n)
          .normalize(),
        v = n.clone().cross(u);
      const org = new V(...center),
        lead = pitch(size);
      // Positive and negative lengths limit the thread to the respective end.
      const left = Array.isArray(mode) ? mode[0] : mode < 0 ? -mode : 0;
      const right = Array.isArray(mode) ? mode[1] : mode > 0 ? mode : 0;
      for (let k = 0; k < spans.length; k += 2)
        for (let i = spans[k]; i < spans[k] + spans[k + 1]; i++) {
          point.fromBufferAttribute(pos, i).sub(org);
          const z = point.dot(n);
          uv.setXYZW(i, point.dot(u), point.dot(v), z / lead, Math.sign(size));
          zone.setXY(
            i,
            mode ? (left - length / 2 - z) / lead : 1,
            mode ? (right - length / 2 + z) / lead : 1,
          );
        }
    }
    geo.setAttribute("threadUVW", uv);
    geo.setAttribute("threadEnds", zone);
    geo.userData.profiles = rows;
  }
  function shade(m, mirrored = false) {
    const hand = mirrored ? "+" : "-";
    m.customProgramCacheKey = () => "tron38-helix-" + hand;
    m.onBeforeCompile = (shader) => {
      const vary = "varying vec4 vShaft; varying vec2 vEnds;\n";
      shader.vertexShader =
        vary +
        "attribute vec4 threadUVW; attribute vec2 threadEnds;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nvShaft=threadUVW;vEnds=threadEnds;",
        );
      shader.fragmentShader =
        vary +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `#include <color_fragment>
        // Use the continuous radial vector to avoid a seam at the atan branch.
        float ramp = max(vEnds.x,vEnds.y);
        float turns = vShaft.z ${hand} atan(vShaft.y, vShaft.x+0.000001)*.15915494;
        float aa = fwidth(vShaft.z)+length(fwidth(vShaft.xy))*.12;
        float strength=(1.-smoothstep(.28,.85,aa))*smoothstep(-.12,.12,ramp);
        if(abs(vShaft.w)>.5){
          float phase=turns*6.2831853;
          float wave=cos(phase)*vShaft.w;
          float root=1.-smoothstep(-.93,-.17,wave);
          float glint=smoothstep(.08,.95,sin(phase)*vShaft.w);
          float land=smoothstep(.52,.95,wave);
          vec3 base=diffuseColor.rgb;
          vec3 hi=base*(.44+.63*glint+.22*land)+vec3(.13,.15,.18)*glint;
          vec3 groove=mix(hi,base*.09,root);
          diffuseColor.rgb=mix(base,groove,strength);
        }`,
        );
    };
    return m;
  }
  function attach(object, mirrored = false) {
    if (object.geometry.attributes.threadUVW) shade(object.material, mirrored);
  }
  function screw(geo, diameter, length, through = false) {
    const size = diameter >= 2.85 ? 3 : diameter > 2.2 ? 2.5 : 2;
    const rows = threadFaces[61].map(([_, len, c, a, spans]) => [
      size,
      (len * length) / 4,
      c.map((v) => (v * length) / 4),
      a,
      spans,
      through ? -5 : 0,
    ]);
    prepare(geo, rows);
  }
  return { prepare, shade, attach, screw, pitch };
})();
