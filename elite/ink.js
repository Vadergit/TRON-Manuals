// A live technical illustration from the viewer's orthographic camera.
// Render only visible surfaces. RGB stores view normals, alpha identifies
// the drawing pen and relief, and depth separates overlapping components.
function createInk(T, renderer) {
  const map = new WeakMap();
  const target = new T.WebGLRenderTarget(1, 1, {
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  });
  const pass = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    surface: { value: target.texture },
    depthMap: { value: target.depthTexture },
    pixel: { value: new T.Vector2() },
    scale: { value: 1 },
  };
  pass.add(
    new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms,
        depthTest: false,
        depthWrite: false,
        vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
        fragmentShader: `
      varying vec2 v;
      uniform sampler2D surface, depthMap;
      uniform vec2 pixel;
      uniform float scale;
      float edge(vec4 c,float z,vec2 d){
        vec4 n=texture2D(surface,v+pixel*d);
        if(n.a>.95)return 0.;
        float depth=abs(texture2D(depthMap,v+pixel*d).x-z)*scale;
        float crease=smoothstep(.19,.41,length(n.xyz-c.xyz));
        float border=step(.055,abs(n.a-c.a));
        return max(max(crease,border),smoothstep(1.9,5.,depth));
      }
      void main(){
        vec4 c=texture2D(surface,v);
        if(c.a<.02){gl_FragColor=vec4(1.);return;}
        if(c.a>.95){gl_FragColor=vec4(.92,.42,.19,1.);return;}
        float z=texture2D(depthMap,v).x;
        float outline=max(max(edge(c,z,vec2(-1,0)),edge(c,z,vec2(1,0))),
                          max(edge(c,z,vec2(0,1)),edge(c,z,vec2(0,-1))));
        float pen=floor(c.a*10.);
        vec3 ink=vec3(.12,.18,.25);
        vec3 wash=vec3(.83,.87,.91);
        if(pen==2.||pen==5.){ink=vec3(.76,.23,.025);wash=vec3(1.,.71,.48);}
        if(pen==3.){ink=vec3(.0,.33,.51);wash=vec3(.39,.86,1.);}
        if(pen==6.){ink=vec3(.80,.83,.87);wash=vec3(.96,.97,.98);}
        if(pen==7.){ink=vec3(.55,.03,.10);wash=vec3(.95,.20,.27);}
        float relief=clamp((c.a*10.-pen-.11)*2.,0.,1.);
        float light=clamp(dot(c.rgb*2.-1.,normalize(vec3(-.4,.65,.85))),0.,1.);
        float tint=pen==1.||pen==6.?.82:.25;
        vec3 face=mix(wash,vec3(1.),light*tint);
        gl_FragColor=vec4(mix(face,ink,max(outline,relief)),1.);
      }`,
      }),
    ),
  );
  const guideInk = new T.LineBasicMaterial({ color: 0xffffff });
  function surface(source, pen) {
    let pool = map.get(source);
    if (!pool) map.set(source, (pool = new Map()));
    if (pool.has(pen)) return pool.get(pen);
    const m = new T.MeshNormalMaterial({
      side: source.side,
      clippingPlanes: source.clippingPlanes,
    });
    if (pen === 6) m.depthWrite = false;
    m.customProgramCacheKey = () => pen + ":" + source.customProgramCacheKey();
    m.onBeforeCompile = (shader, gl) => {
      // Reuse the viewer's exact thread relief, groove mark and section hatching.
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `
        #include <normal_fragment_maps>
        vec4 diffuseColor=vec4(1.);
        #include <color_fragment>
      `,
      );
      source.onBeforeCompile(shader, gl);
      shader.fragmentShader = shader.fragmentShader.replace(
        /}\s*$/,
        `
        float code=${pen}.0;
        if(diffuseColor.r>diffuseColor.g+.4)code=2.;
        gl_FragColor.a=(code+.10+.55*max(0.,1.-diffuseColor.r))*.1;
      }`,
      );
    };
    pool.set(pen, m);
    return m;
  }
  function render(scene, camera, pieces, guide, role, preview, adhesive) {
    const { width, height } = renderer.domElement;
    target.setSize(width, height);
    uniforms.pixel.value.set(1 / width, 1 / height);
    uniforms.scale.value =
      ((camera.far - camera.near) * height) / (camera.top - camera.bottom);
    const saved = [];
    function assign(o, material, order = 0) {
      saved.push([o, o.material, o.renderOrder]);
      o.material = material;
      o.renderOrder = order;
    }
    try {
      for (const [id, o] of pieces) {
        const pen = role(id, o);
        assign(o, surface(o.material, pen), preview && pen === 3 ? 1 : 0);
        const cap = o.userData.cap;
        if (cap?.visible) assign(cap, surface(cap.material, pen === 2 ? 5 : 4));
      }
      for (const { root, resin } of adhesive || []) {
        root.traverseVisible((o) => {
          if (o.isMesh)
            assign(o, surface(o.material, o.material === resin ? 2 : 1));
        });
      }
      if (guide?.visible) assign(guide, guideInk);
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
    } finally {
      renderer.setRenderTarget(null);
      for (const [o, m, order] of saved) {
        o.material = m;
        o.renderOrder = order;
      }
    }
    renderer.render(pass, ortho);
  }
  return { render, release: () => target.setSize(1, 1) };
}
