import * as T from 'three';
const SKY=[0xd9814a,0x9fb0a4,0xc99a62,0xd8743a,0x3b3552];
export function createScene(canvas:HTMLCanvasElement,onSecret:(i:number)=>void){
  const small=innerWidth<700, still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const r=new T.WebGLRenderer({canvas,antialias:!small});
  r.setPixelRatio(Math.min(devicePixelRatio,small?1.25:1.75)); r.shadowMap.enabled=!small;
  const s=new T.Scene(); s.background=new T.Color(SKY[0]); const fog=s.fog=new T.Fog(SKY[0],40,230);
  const cam=new T.PerspectiveCamera(55,1,.1,600);
  const sun=new T.DirectionalLight(0xffc27a,2.6); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:250});
  s.add(sun,sun.target,new T.HemisphereLight(0xbfc8ff,0x4a3020,1.1));
  let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const mat=(c:number)=>new T.MeshStandardMaterial({color:c,flatShading:true,roughness:1});
  const h=(x:number,z:number)=>{const far=T.MathUtils.smoothstep(Math.abs(z),18,70);
    const river=Math.exp(-((z-14-6*Math.sin(x/17))**2)/14)*3;
    return far*(9+7*Math.sin(x/19)*Math.cos(z/23))+Math.sin(x/5)*Math.sin(z/7)*.5-river};
  const g=new T.PlaneGeometry(600,240,small?150:300,small?60:120).rotateX(-Math.PI/2).translate(180,0,0);
  const p=g.attributes.position, col:number[]=[];
  for(let i=0;i<p.count;i++){const x=p.getX(i);p.setY(i,h(x,p.getZ(i)));
    const c=new T.Color(x>225&&x<315?0xa95f32:x>135&&x<225?0x8a6a42:0x4d5c34);c.offsetHSL(0,0,(rnd()-.5)*.05);col.push(c.r,c.g,c.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3)); g.computeVertexNormals();
  const land=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));land.receiveShadow=true;s.add(land);
  const water=new T.Mesh(new T.PlaneGeometry(600,240).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x3f6f78,metalness:.6,roughness:.25}));
  water.position.set(180,-1.3,0);s.add(water);
  const add=(geo:T.BufferGeometry,c:number,x:number,y:number,z:number,ry=0)=>{const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;s.add(m);return m};
  const scatter=(geo:T.BufferGeometry,c:number,n:number,x0:number,w:number,lift:number)=>{const m=new T.InstancedMesh(geo,mat(c),n),o=new T.Object3D();
    for(let i=0;i<n;){const x=x0+rnd()*w,z=rnd()*150-100;if(Math.abs(z)<9||Math.abs(z-14-6*Math.sin(x/17))<6||z>30&&Math.abs(x%90-0)<12)continue;
      const k=.4+rnd()*.8;o.position.set(x,h(x,z)+lift*k,z);o.scale.setScalar(k);o.updateMatrix();m.setMatrixAt(i++,o.matrix)}
    m.castShadow=true;s.add(m)};
  const pine=new T.ConeGeometry(1.6,6,6), q=small?.5:1;
  scatter(pine,0x26402c,500*q,-80,210,2.8); scatter(pine,0x1f3a2b,500*q,55,70,2.8);
  scatter(new T.DodecahedronGeometry(1),0x77685a,250*q,-60,480,.3);
  scatter(new T.ConeGeometry(.25,1,4),0x9a8a48,1500*q,-60,280,.4);
  for(let i=0;i<22;i++){const H=35+rnd()*35,x=-90+i*26;add(new T.ConeGeometry(28,H,7),0x5d5262,x,H/2-4,-115-rnd()*25);add(new T.ConeGeometry(28*.28,H*.28,7),0xe8ddd0,x,H*.86-4,-115)}
  const house=(x:number,z:number,w:number,H:number,c:number,tilt=0)=>{const y=h(x,z);add(new T.BoxGeometry(w,H,5),c,x,y+H/2,z).rotation.z=tilt;
    add(new T.ConeGeometry(w*.75,2,4),0x3a241a,x,y+H+1,z,Math.PI/4);add(new T.BoxGeometry(w+1,.3,2),0x5a3b24,x,y+2.8,z+3);
    add(new T.BoxGeometry(1.2,2.2,.2),0x1c100a,x,y+1.1,z+2.55)};
  [-15,-7,2,11].forEach((d,i)=>house(180+d,-10+(i%2),i===2?8:6,i===2?7:5,i===2?0x8e3f2a:0x7a5232));
  add(new T.BoxGeometry(60,.1,7),0x9c7a52,180,.55,0);
  for(const d of [-11,-2,7,15]){add(new T.CylinderGeometry(.1,.1,3),0x2a1a10,180+d,1.5,-4);
    const l=add(new T.SphereGeometry(.3),0xffb347,180+d,3.2,-4);l.material.emissive.set(0xff9a2e);const pl=new T.PointLight(0xff9a2e,12,14);pl.position.copy(l.position);s.add(pl)}
  for(let i=0;i<14;i++){const x=240+rnd()*60,z=-15-rnd()*45,H=12+rnd()*22,R=3+rnd()*5;add(new T.CylinderGeometry(R*.7,R,H,7),0x9c4a28,x,H/2,z);add(new T.CylinderGeometry(R*.75,R*.7,2,7),0xc7783f,x,H,z)}
  house(350,-9,6,4,0x3f342c,.09);house(367,-12,7,5,0x352c26,-.07);
  for(let i=0;i<16;i++)add(new T.BoxGeometry(3,.25,.9),0x4a3524,360,.2+(i%5===2?-.4:0),6+i);
  const marks=SKY.map((_,i)=>{const m=add(new T.OctahedronGeometry(.8),0xffd27a,i*90+6,4,2);m.material.emissive.set(0xc98a20);m.userData.i=i;return m});
  const pts=new Float32Array(900);for(let i=0;i<900;i+=3){pts[i]=rnd()*60-30;pts[i+1]=rnd()*18;pts[i+2]=rnd()*40-10}
  const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(pts,3));
  const dust=new T.Points(dg,new T.PointsMaterial({color:0xffe0ae,size:.12,transparent:true,opacity:.7}));s.add(dust);
  let at=0,cx=0,mx=0,my=0,raf=0;const sky=new T.Color(SKY[0]);
  const size=()=>{r.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?72:55;cam.updateProjectionMatrix()};
  const frame=(t:number)=>{cam.position.set(cx+mx*8,11-my*4+(still?0:Math.sin(t/3000)*.4),38);cam.lookAt(cx,5,-8);
    sun.position.set(cx-50,45,30);sun.target.position.set(cx,0,0);dust.position.x=cx+(still?0:Math.sin(t/6000)*4);r.render(s,cam)};
  const loop=(t:number)=>{cx+=(at*90-cx)*(still?1:.035);sky.lerp(new T.Color(SKY[at]),.03);(s.background as T.Color).copy(sky);fog.color.copy(sky);
    marks.forEach(m=>m.rotation.y=still?0:t/900);frame(t);raf=requestAnimationFrame(loop)};
  const move=(e:PointerEvent)=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5};
  const click=(e:MouseEvent)=>{if((e.target as Element).closest('button,a,article,nav,section.panel,dialog'))return;
    const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
    const hit=ray.intersectObjects(marks)[0];if(hit)onSecret(hit.object.userData.i)};
  addEventListener('resize',size);addEventListener('pointermove',move);addEventListener('click',click);size();
  const shots=SKY.map((c,i)=>{cx=i*90;(s.background as T.Color).set(c);fog.color.set(c);frame(0);return canvas.toDataURL('image/jpeg',.8)});
  cx=0;raf=requestAnimationFrame(loop);
  return{shots,go:(i:number)=>{at=i},dispose:()=>{cancelAnimationFrame(raf);removeEventListener('resize',size);removeEventListener('pointermove',move);removeEventListener('click',click);r.dispose()}};
}
