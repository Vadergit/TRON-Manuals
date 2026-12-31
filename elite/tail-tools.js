// TR501-518 pair. Handle proportions follow the illustration on page 5.
// Local +Z points from the 5.5 mm socket towards the handle.
function makeTailWrenches(T) {
  const tool = new T.Group();
  tool.name = "TR501-518";
  const finish = (color, roughness) => new T.MeshStandardMaterial({
    color, roughness, metalness: .62, side: T.DoubleSide,
  });
  const orange = finish(0xe36a32,.23), silver = finish(0xe1e7ef,.24);
  const inside = finish(0x813421,.45);
  function lathe(profile, material) {
    const geometry = new T.LatheGeometry(profile.map(([z,r]) => new T.Vector2(r,z)),96);
    geometry.rotateX(Math.PI/2);
    tool.add(new T.Mesh(geometry,material));
  }
  // Recessed six-point drive, with a lead-in chamfer and a dark floor.
  const socket = new T.Shape();
  socket.absarc(0,0,4.16,0,2*Math.PI,false);
  const bore = new T.Path();
  for (let i=0;i<=6;i++) {
    const a = i*Math.PI/3, r = 5.54/Math.sqrt(3);
    bore[i ? "lineTo" : "moveTo"](r*Math.cos(a),r*Math.sin(a));
  }
  socket.holes.push(bore);
  // Keep the entire socket intact when the blade grip is sectioned.
  tool.add(new T.Mesh(new T.ShapeGeometry(socket,48),orange));
  const hexRadius = 5.54/Math.sqrt(3);
  const recess = new T.CylinderGeometry(hexRadius,hexRadius,6,6,1,true,Math.PI/2);
  recess.rotateX(Math.PI/2);
  recess.translate(0,0,3);
  tool.add(new T.Mesh(recess,inside));
  lathe([[6,0],[6,hexRadius]],inside);
  const neck = [[0,4.16],[.2,4.32],[21,4.18]];
  for (let i=1;i<=32;i++){
    const k=i/32;
    neck.push([21+7*k,4.18+4.24*k*k*(3-2*k)]);
  }
  lathe(neck,orange);
  // Crossed grooves with a milled flat and a silver hex emblem.
  const canvas = document.createElement("canvas");
  canvas.width=1024; canvas.height=768;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="white"; ctx.fillRect(0,0,1024,768);
  ctx.strokeStyle="#333"; ctx.lineWidth=3;
  for (let x=-512;x<1536;x+=16) {
    ctx.beginPath();
    ctx.moveTo(x,0); ctx.lineTo(x+384,768);
    ctx.moveTo(x,0); ctx.lineTo(x-384,768);
    ctx.stroke();
  }
  ctx.fillStyle="white";
  ctx.fillRect(165,171,182,425);
  const grip = orange.clone();
  grip.bumpMap=new T.CanvasTexture(canvas);
  grip.bumpScale=.14;
  const body = new T.CylinderGeometry(8.42,8.42,34,128,170,true);
  body.rotateX(Math.PI/2);
  body.translate(0,0,45);
  const pos=body.attributes.position;
  for(let i=0;i<pos.count;i++){
    const d=Math.max(0,Math.abs(pos.getZ(i)-43)-8.2);
    const limit=7.27+4-Math.sqrt(Math.max(0,16-d*d));
    pos.setX(i,Math.min(limit,pos.getX(i)));
  }
  body.computeVertexNormals();
  tool.add(new T.Mesh(body,grip));
  const logo=new T.Shape();
  logo.absarc(0,0,2.27,0,2*Math.PI,false);
  const hex = new T.Path();
  for(let i=0;i<=6;i++){
    const a=i*Math.PI/3;
    hex[i ? "lineTo" : "moveTo"](1.55*Math.cos(a),1.55*Math.sin(a));
  }
  logo.holes.push(hex);
  const mark=new T.Mesh(new T.ShapeGeometry(logo),silver);
  mark.rotation.y=Math.PI/2;
  mark.position.set(7.29,0,43);
  tool.add(mark);
  for(const z of [62,65.25]){
    lathe([[z,8.42],[z+.12,8.32],[z+.94,8.32],[z+1.06,8.42]],silver);
    lathe([[z+1.06,8.42],[z+3.25,8.42]],orange);
  }
  lathe([[68.5,8.42],[68.9,8.1],[68.9,0]],orange);
  return [tool,tool.clone()];
}
