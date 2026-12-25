import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw, RotateCw, MousePointer2, Box } from 'lucide-react';

export default function CrowdScene({occupancy, available}) {
 const host=useRef(null), sceneRef=useRef(null), drag=useRef(null);
 const [angle,setAngle]=useState(-0.72), [failed,setFailed]=useState(false);
 const density=available?Math.max(0,Math.min(14,Math.round(occupancy*14/100))):0;
 useEffect(()=>{
  const el=host.current;if(!el)return;
  let renderer, resize, scene, render, observer;
  let lost;
  try{
   renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
   renderer.outputColorSpace=THREE.SRGBColorSpace;
   renderer.setClearColor(0x000000,0);
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
   renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
   renderer.domElement.setAttribute('aria-hidden','true');el.appendChild(renderer.domElement);
   scene=new THREE.Scene();
   const camera=new THREE.OrthographicCamera(-6,6,6,-6,0.1,70);
   const root=new THREE.Group();scene.add(root);
   scene.add(new THREE.HemisphereLight(0xffffff,0x8daca2,2.5));
   const light=new THREE.DirectionalLight(0xfff9ee,3.1);light.position.set(-5,12,9);light.castShadow=true;
   light.shadow.mapSize.set(1024,1024);light.shadow.camera.left=-9;light.shadow.camera.right=9;light.shadow.camera.top=9;light.shadow.camera.bottom=-9;light.shadow.bias=-.0006;scene.add(light);
   const mat=(color,roughness=.65)=>new THREE.MeshStandardMaterial({color,roughness});
   const white=mat(0xf7fbf9), edge=mat(0xd2e6de), teal=mat(0x147e72), mint=mat(0x8cd8bc), dark=mat(0x233d46), seat=mat(0x9bb9b0), floor=mat(0xe8f3ed), glass=new THREE.MeshStandardMaterial({color:0x9cdbd2,transparent:true,opacity:.36,roughness:.3,depthWrite:false});
   const cube=(w,h,d,x,y,z,m,parent=root)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;};
   const sphere=(r,x,y,z,m,parent)=>{const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),m);mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh;};
   const line=(pts,color=0x259d8a)=>{const geo=new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(...p)));const l=new THREE.Line(geo,new THREE.LineBasicMaterial({color}));root.add(l);return l;};
   cube(8.2,.44,6.8,0,-.29,0,edge);cube(8.05,.13,6.65,0,0,0,white);
   cube(7.72,.035,6.32,0,.079,0,floor);
   // Open-front architectural model with glazed wall and service counters.
   cube(8,.19,.17,0,.17,-3.2,edge);cube(8,2.1,.15,0,1.18,-3.2,white);
   cube(8,.13,.25,0,2.28,-3.2,edge);
   for(let x of [-2.95,-1,1,2.95]){cube(1.65,1.18,.04,x,1.48,-3.10,glass);cube(.045,1.18,.065,x,1.48,-3.07,white);}
   cube(.16,2.1,3.0,-3.93,1.18,-1.65,white);cube(.24,.13,3,-3.93,2.28,-1.65,edge);
   for(let x of [-2.65,-.1,2.45]){cube(1.85,.91,.66,x,.55,-1.91,white);cube(1.98,.14,.82,x,1.065,-1.91,teal);cube(.75,.38,.07,x,1.34,-2.13,dark);cube(.08,.20,.18,x,1.1,-2.13,dark);}
   // Waiting benches, queue guides and entry.
   for(let z of [-.25,1.05]){cube(1.72,.13,.47,-2.78,.56,z,seat);cube(1.72,.32,.10,-2.78,.75,z+.20,white);for(let x of [-3.38,-2.18])cube(.07,.48,.07,x,.30,z,dark);}
   for(let x of [.05,1.65,3.13])for(let z of [0.0,1.45]){cube(.13,.08,.13,x,.14,z,dark);cube(.045,.68,.045,x,.51,z,teal);sphere(.07,x,.88,z,teal,root);}
   for(let z of [0,1.45])line([[.05,.78,z],[1.65,.78,z],[3.13,.78,z]],0x7aaea2);
   // Translucent monitored area, floor grid and camera frustum.
   const zone=new THREE.Mesh(new THREE.PlaneGeometry(4.24,3.3),new THREE.MeshBasicMaterial({color:0x38bca0,transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false}));zone.rotation.x=-Math.PI/2;zone.position.set(1.1,.102,.48);root.add(zone);
   line([[-1.02,.12,-1.17],[3.22,.12,-1.17],[3.22,.12,2.13],[-1.02,.12,2.13],[-1.02,.12,-1.17]],0x28a58e);
   for(let x=-.8;x<3.22;x+=.55)line([[x,.108,-1.15],[x,.108,2.11]],0xaddbd0);
   for(let z=-.9;z<2.13;z+=.55)line([[-1,.108,z],[3.2,.108,z]],0xaddbd0);
   cube(.09,2.30,.09,3.63,1.25,-2.8,edge);const cam=new THREE.Group();cam.position.set(3.63,2.4,-2.8);cam.rotation.y=-.65;cam.rotation.x=-.18;root.add(cam);
   cube(.52,.27,.33,0,0,0,white,cam);cube(.29,.18,.04,0,-.015,.184,dark,cam);sphere(.066,0,-.015,.21,teal,cam);
   const fgeo=new THREE.BufferGeometry();fgeo.setAttribute('position',new THREE.Float32BufferAttribute([3.63,2.35,-2.8,-1,.13,-1.15,3.2,.13,2.1,3.63,2.35,-2.8,3.2,.13,2.1,3.2,.13,-1.15],3));fgeo.computeVertexNormals();
   const frustum=new THREE.Mesh(fgeo,new THREE.MeshBasicMaterial({color:0x41bba8,transparent:true,opacity:.07,side:THREE.DoubleSide,depthWrite:false}));root.add(frustum);
   line([[3.63,2.35,-2.8],[-1,.13,-1.15]],0x87cbbc);line([[3.63,2.35,-2.8],[3.2,.13,2.1]],0x87cbbc);
   const people=new THREE.Group();root.add(people);
   const skin=[mat(0xe2bd9e),mat(0x99674e),mat(0xc8956d),mat(0xf0cfad)];
   const clothes=[mat(0x348f7e),mat(0x567e9a),mat(0xc4a367),mat(0x799993),mat(0x445c75)];
   const points=[[-.6,.3],[.55,.64],[2.2,.45],[2.55,1.9],[.85,2.1],[-.4,1.7],[-2.65,-.25],[-2.7,1.02],[1.2,-1.1],[-.95,-1.2],[3.05,-1.15],[.1,-.57],[1.9,2.65],[-2.05,2.5]];
   points.forEach(([x,z],i)=>{const p=new THREE.Group();p.position.set(x,.13,z);p.rotation.y=i*.8;people.add(p);
    const sitting=i===6||i===7;const offset=sitting?.25:0;const height=sitting?.57:.74;
    sphere(.135,0,height+.20+offset,0,skin[i%4],p);
    const body=new THREE.Mesh(new THREE.CapsuleGeometry(.145,.25,4,8),clothes[i%5]);body.position.set(0,height-.035+offset,0);body.castShadow=true;p.add(body);
    for(let side of [-1,1]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.053,.30,3,6),dark);leg.position.set(side*.073,.25+offset,0);leg.castShadow=true;p.add(leg);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.046,.19,3,6),clothes[i%5]);arm.position.set(side*.16,height-.04+offset,0);arm.rotation.z=side*.15;p.add(arm);}
    p.visible=false;
   });
   const ground=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({opacity:.13}));ground.rotation.x=-Math.PI/2;ground.position.y=-.53;ground.receiveShadow=true;scene.add(ground);
   render=()=>{renderer.render(scene,camera)};
   const update=(a,n)=>{root.rotation.y=a;people.children.forEach((p,i)=>p.visible=i<n);render();};
   resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const ratio=w/h,span=Math.max(4.6,5.2/ratio);camera.left=-span*ratio;camera.right=span*ratio;camera.top=span;camera.bottom=-span;camera.position.set(0,8.8,12.8);camera.lookAt(0,.25,0);camera.updateProjectionMatrix();renderer.setSize(w,h,false);render();};
   observer=new ResizeObserver(resize);observer.observe(el);sceneRef.current={update};resize();update(angle,density);
   lost=e=>{e.preventDefault();setFailed(true)};renderer.domElement.addEventListener('webglcontextlost',lost);
   return ()=>{observer?.disconnect();sceneRef.current=null;renderer.domElement.removeEventListener('webglcontextlost',lost);scene.traverse(o=>{o.geometry?.dispose();if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>m.dispose());}});renderer.dispose();renderer.domElement.remove();};
  }catch(e){renderer?.dispose();renderer?.domElement.remove();observer?.disconnect();setFailed(true);}
 },[]);
 useEffect(()=>{sceneRef.current?.update(angle,density)},[angle,density]);
 return <div className="crowd3d">
  <div className="crowd3d-heading"><span><Box size={17}/> 3D monitoring concept</span><span className="crowd3d-label">ILLUSTRATIVE</span></div>
  <div className="crowd3d-stage">
   <div ref={host} className="crowd3d-canvas" data-renderer={failed?'fallback':'webgl'} role="img" aria-label="Illustrative three-dimensional public service lobby with a monitored zone, sample people, service counters and camera" onPointerDown={e=>{if(failed||e.pointerType==='touch')return;drag.current={x:e.clientX,angle};e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(drag.current)setAngle(drag.current.angle+(e.clientX-drag.current.x)*.008)}} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}/>
   {failed&&<svg className="crowd3d-fallback" viewBox="0 0 500 310" role="img" aria-label="Isometric illustration of a monitored service lobby"><polygon points="40,185 252,75 463,185 252,295" fill="#d4e7df"/><polygon points="40,172 252,63 463,172 252,281" fill="#f3faf6" stroke="#bed9d0"/><polygon points="40,172 40,95 252,0 252,63" fill="#dcece6"/><polygon points="252,0 463,95 463,172 252,63" fill="#e6f2ee"/><polygon points="165,165 276,110 386,170 275,225" fill="#b6e7d7" stroke="#158d7b" strokeWidth="2"/>{[0,1,2].map(i=><g key={i} transform={'translate('+(110+i*82)+','+(103+i*3)+')'}><path d="M0 0 60 -28 95 -8 35 21Z" fill="#19877a"/><path d="M0 0 35 21 35 45 0 24Z" fill="#c5ddd5"/><path d="M35 21 95 -8 95 15 35 45Z" fill="#f8fcfa"/></g>)}{Array.from({length:density},(_,i)=><g key={i} transform={'translate('+(170+(i%5)*40+Math.floor(i/5)*9)+','+(150+Math.floor(i/5)*31+(i%5)*5)+')'}><ellipse cy="16" rx="9" ry="4" fill="#a5c5bd"/><rect x="-6" y="-4" width="12" height="20" rx="6" fill={i%2?'#5f8390':'#228d7e'}/><circle cy="-9" r="6" fill="#c99e7e"/></g>)}</svg>}
   <span className="crowd3d-zone"><i/> Monitoring zone</span>
  </div>
  <div className="crowd3d-controls"><span><MousePointer2 size={13}/> {failed?'Isometric fallback':'Drag or rotate view'}</span><div><button type="button" aria-label="Rotate model left" disabled={failed} onClick={()=>setAngle(a=>a-.35)}><RotateCcw size={17}/></button><button type="button" disabled={failed} onClick={()=>setAngle(-.72)}>Reset</button><button type="button" aria-label="Rotate model right" disabled={failed} onClick={()=>setAngle(a=>a+.35)}><RotateCw size={17}/></button></div></div>
  <p className="crowd3d-caption">Concept scene · figures illustrate sample crowd density, not actual people or camera footage.</p>
 </div>
}
