// Örnek sahne: sil, yerine kendi modüllerini yaz. Kurallar: ../../.claude/skills/shorts-yap/sahne.md
import {THREE,V,std,mesh,lerp} from './lib.js';
export function ornek(env){const s=new THREE.Scene();s.environment=env;s.background=new THREE.Color(0x24435c);
 const l=new THREE.DirectionalLight(0xffe0b0,3);l.position.set(4,8,5);l.castShadow=true;s.add(l);
 mesh(new THREE.PlaneGeometry(80,80).rotateX(-Math.PI/2),std(0x8a7a5c,.9),[0,0,0],s);const k=mesh(new THREE.BoxGeometry(2,2,2),std(0xd0a040,.5),[0,1,0],s);
 return {s,upd(t,q,cam){k.rotation.y=t*.5;cam.fov=46;cam.position.set(0,lerp(3,4,q),9);cam.lookAt(V(0,-.6,0))}}}
