// s2.js: sunger modülü — dalis, hava, tasir, dolar
import {THREE,seed,rnd,clamp,lerp,ss,eo,noise,cv,tex,V,std,mesh} from './lib.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {kurdan} from './kurdan.js';
import {oda,silte as esyaSilte,kadra as esyaKadra,cizili} from './esya.js';

const PI=Math.PI,sin=Math.sin,cos=Math.cos,LC=0x14173a;
const sonen=(x,f=18,s=5)=>x<0?0:Math.exp(-s*x)*sin(f*x);
const tepe=(a,b,x)=>sin(PI*clamp((x-a)/(b-a)));

// Serbest kamera (dalis ve hava iç geçişleri için)
const bakCam=(cam,p,h,fov,f=.46,sx=0,yat=0)=>{
  cam.fov=fov;cam.up.set(0,1,0);cam.position.copy(p);cam.lookAt(h);
  const k=Math.tan(fov*PI/360);
  cam.rotateX(-Math.atan((1-2*f)*k));
  cam.rotateY(Math.atan(sx*k*.5625));
  cam.rotateZ(yat);
};

// Lacivert ters-yüz çizgi malzemesi
const cizM={};
const cizgiM=k=>{
  const key=String(k);
  if(cizM[key])return cizM[key];
  const m=new THREE.MeshBasicMaterial({color:LC,side:THREE.BackSide});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${Number(k).toFixed(4)};`)};
  m.customProgramCacheKey=()=>'s2ciz'+key;
  return cizM[key]=m;
};

// Derinleşen turkuaz su kesiti dokusu (altta kuru parke görünmez, koyulaşan turkuaz derinlik)
function suDerinTex(){
  return tex(cv(512,1024,(g,w,h)=>{
    const gr=g.createLinearGradient(0,0,0,h);
    gr.addColorStop(0.00,'#32d2e4');
    gr.addColorStop(0.07,'#22b4ca');
    gr.addColorStop(0.16,'#1189a6');
    gr.addColorStop(0.28,'#075c76');
    gr.addColorStop(0.42,'#043c52');
    gr.addColorStop(1.00,'#022434');
    g.fillStyle=gr;
    g.fillRect(0,0,w,h);

    // Yüzeye yakın yumuşak su altı ışık huzmeleri
    for(let i=0;i<7;i++){
      const x=36+i*76;
      const rg=g.createLinearGradient(x,0,x+65,h*.32);
      rg.addColorStop(0,'rgba(190,252,255,0.20)');
      rg.addColorStop(0.55,'rgba(90,220,238,0.07)');
      rg.addColorStop(1,'rgba(10,110,135,0)');
      g.fillStyle=rg;
      g.beginPath();
      g.moveTo(x-16,0);g.lineTo(x+22,0);g.lineTo(x+105,h*.34);g.lineTo(x+26,h*.34);
      g.closePath();g.fill();
    }
  }));
}

// Yumuşak 3D beyaz yukarı ok (kaldırma kuvveti)
function okYap(){
  const g=new THREE.Group();
  const mat=new THREE.MeshStandardMaterial({
    color:0xffffff,emissive:0xe6fbff,emissiveIntensity:.45,roughness:.25
  });
  const okCiz=cizgiM(.02);
  const sap=mesh(new THREE.CapsuleGeometry(.07,.24,10,20),mat,[0,-.10,0],g);
  sap.castShadow=false;sap.add(new THREE.Mesh(sap.geometry,okCiz));
  const uc=mesh(new THREE.ConeGeometry(.19,.26,24),mat,[0,.16,0],g);
  uc.castShadow=false;uc.add(new THREE.Mesh(uc.geometry,okCiz));
  return g;
}

export function sunger(env){
  const s=new THREE.Scene();

  // =================== 1. ORTAK ODA (esya.js) ===================
  const od=oda(s,env);
  const bgOda=s.background.clone();
  const bgHava=new THREE.Color(0xfff3b2);
  const fogOda=null;
  const fogHava=new THREE.Fog(0xfff3b2,2.4,8.6);
  const odaLights=s.children.filter(c=>c.isLight);

  // Zemin ve halının kesit önünden (+z > 0.80) taşmasını kes (altta kuru parke görünmesin)
  od.g.children.forEach(c=>{
    if(!c.isMesh||!c.geometry?.parameters)return;
    const p=c.geometry.parameters;
    if(p.depth>12&&c.position.y<0){
      // parke zemin: z -3.3..+0.80
      c.scale.z=4.1/p.depth;
      c.position.z=-3.3+4.1/2;
    }else if(p.depth>3&&p.depth<3.5&&p.height<0.05){
      // halı: z -1.5..+0.78
      c.scale.z=2.28/p.depth;
      c.position.z=-1.5+2.28/2;
    }
  });

  const odaG=new THREE.Group();
  s.add(odaG);

  // =================== SU (y = 0.85, altta derinleşen turkuaz) ===================
  const suG=new THREE.Group();
  odaG.add(suG);

  const suYuzG=new THREE.PlaneGeometry(7.96,4.03,40,18);
  suYuzG.rotateX(-PI/2);
  const suYuzBase=new Float32Array(suYuzG.attributes.position.array);
  const suYuzMat=new THREE.MeshPhysicalMaterial({
    color:0x2ec4d6,roughness:.14,metalness:0,clearcoat:.85,clearcoatRoughness:.12,
    transparent:true,opacity:.78,side:THREE.DoubleSide
  });
  const suYuzM=new THREE.Mesh(suYuzG,suYuzMat);
  suYuzM.position.set(0,.85,-1.185);
  suYuzM.receiveShadow=true;
  suG.add(suYuzM);

  // Derin su kesiti (y: -5.5 .. +0.85, alt ekran tamamen koyulaşan turkuaz su!)
  const suDerH=6.35;
  const suKesG=new THREE.PlaneGeometry(9.2,suDerH,48,14);
  const suKesBase=new Float32Array(suKesG.attributes.position.array);
  const suKesMat=new THREE.MeshBasicMaterial({
    map:suDerinTex(),side:THREE.FrontSide
  });
  const suKesM=new THREE.Mesh(suKesG,suKesMat);
  suKesM.position.set(0,.85-suDerH/2,.835);
  suG.add(suKesM);

  // İnce parlak su yüzeyi köpük/menisküs çizgisi
  const kopukG=new THREE.PlaneGeometry(8.6,.032,48,1);
  const kopukBase=new Float32Array(kopukG.attributes.position.array);
  const kopukM=new THREE.Mesh(
    kopukG,
    new THREE.MeshBasicMaterial({color:0xe8fcff,transparent:true,opacity:.86,toneMapped:false,depthWrite:false})
  );
  kopukM.position.set(0,.85,.878);
  suG.add(kopukM);

  // Ön su ince cam örtüsü (batan şilte kısmını hafif turkuazla sarar, gözenekleri bozmaz)
  const onSuG=new THREE.PlaneGeometry(8.6,suDerH,48,4);
  const onSuBase=new Float32Array(onSuG.attributes.position.array);
  const onSuM=new THREE.Mesh(
    onSuG,
    new THREE.MeshBasicMaterial({color:0x2ec4d6,transparent:true,opacity:.14,depthWrite:false})
  );
  onSuM.position.set(0,.85-suDerH/2,.874);
  suG.add(onSuM);

  const suYuk=(x,z,t,guc=1)=>guc*(.018*sin(x*2.1+t*2.8)+.012*cos(z*2.5-t*2.1)+.008*sin((x-z)*3.3+t*3.7));
  const suGuncelle=(t,guc=1)=>{
    const p1=suYuzG.attributes.position;
    for(let i=0;i<p1.count;i++){
      const x=suYuzBase[i*3],z=suYuzBase[i*3+2]-1.185;
      p1.setY(i,suYuk(x,z,t,guc));
    }
    p1.needsUpdate=true;suYuzG.computeVertexNormals();
    const p2=suKesG.attributes.position;
    for(let i=0;i<p2.count;i++){
      const x=suKesBase[i*3],y0=suKesBase[i*3+1];
      const f=clamp((y0+suDerH/2)/suDerH);
      const waveW=f*f*f*f;
      p2.setY(i,y0+waveW*suYuk(x,.83,t,guc));
    }
    p2.needsUpdate=true;
    const p3=kopukG.attributes.position;
    for(let i=0;i<p3.count;i++){
      const x=kopukBase[i*3],y0=kopukBase[i*3+1];
      p3.setY(i,y0+suYuk(x,.83,t,guc));
    }
    p3.needsUpdate=true;
    const p4=onSuG.attributes.position;
    for(let i=0;i<p4.count;i++){
      const x=onSuBase[i*3],y0=onSuBase[i*3+1];
      const f=clamp((y0+suDerH/2)/suDerH);
      p4.setY(i,y0+f*f*f*f*suYuk(x,.83,t,guc));
    }
    p4.needsUpdate=true;
  };

  // =================== KESİT ŞİLTE (esya.js kumaş malzemeleriyle, kesit için kalın SH=0.72) ===================
  const silteG=new THREE.Group();
  odaG.add(silteG);

  const SW=3.0,SH=.72,SD=1.7;
  // esya.js'teki şilte kumaş malzemelerini birebir kullan
  const refSilte=esyaSilte();
  const refMats=refSilte.children[0].material; // [yanMat, yanMat, ustMat, altMat, yanMat, yanMat]
  const kumasYanMat=refMats[0];
  const kumasUstMat=refMats[2];
  const kumasAltMat=refMats[3];
  const sungerYanMat=std(0xffe08a,.88,0);

  const govG=new RoundedBoxGeometry(SW,SH,SD-.04,4,.05);
  const govMats=[kumasYanMat,kumasYanMat,kumasUstMat,kumasAltMat,sungerYanMat,kumasYanMat];
  const govM=new THREE.Mesh(govG,govMats);
  govM.position.set(0,0,-.02);
  govM.castShadow=true;govM.receiveShadow=true;
  govM.add(new THREE.Mesh(govG,cizgiM(.022)));
  silteG.add(govM);

  // Kesit ön yüzü (z = +0.85): dinamik ıslanma renkli sünger düzlemi (vertexColors)
  const kesitW=SW-.10,kesitH=SH-.09;
  const kesitGeo=new THREE.PlaneGeometry(kesitW,kesitH,44,14);
  const kPos=kesitGeo.attributes.position;
  const kCol=new Float32Array(kPos.count*3);
  kesitGeo.setAttribute('color',new THREE.BufferAttribute(kCol,3));
  const kesitMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9});
  const kesitM=new THREE.Mesh(kesitGeo,kesitMat);
  kesitM.position.set(0,0,SD/2+.001);
  kesitM.receiveShadow=true;
  silteG.add(kesitM);

  // Kesit kenarında esya.js ile uyumlu beyaz-lacivert kumaş şeridi
  const biyeMat=std(0x24306e,.58,0);
  const biyeKoyu=std(0x1b2254,.55,0);
  const biyeBeyaz=std(0xfff9ee,.68,0);
  const cerUst=mesh(new THREE.BoxGeometry(SW+.01,.045,.034),biyeBeyaz,[0,SH/2-.018,SD/2+.004],silteG);
  const cerAlt=mesh(new THREE.BoxGeometry(SW+.01,.045,.034),biyeBeyaz,[0,-SH/2+.018,SD/2+.004],silteG);
  const cerSol=mesh(new THREE.BoxGeometry(.058,SH,.034),biyeMat,[-SW/2+.026,0,SD/2+.004],silteG);
  const cerSag=mesh(new THREE.BoxGeometry(.058,SH,.034),biyeMat,[SW/2-.026,0,SD/2+.004],silteG);
  mesh(new THREE.BoxGeometry(SW+.014,.018,.038),biyeKoyu,[0,SH/2-.003,SD/2+.005],silteG).castShadow=false;
  mesh(new THREE.BoxGeometry(SW+.014,.018,.038),biyeKoyu,[0,-SH/2+.003,SD/2+.005],silteG).castShadow=false;
  for(const o of[cerUst,cerAlt,cerSol,cerSag])o.castShadow=false;

  // =================== KESİTTEKİ GÖZENEKLER (ÇAKIŞMASIZ, 1 SN'DE OKUNUR) ===================
  seed(2027);
  const gozenekler=[];
  const addPore=(x,y,rad,force=false)=>{
    if(!force){
      if(Math.abs(x)>kesitW/2-rad-.032||Math.abs(y)>kesitH/2-rad-.028)return false;
      for(const g of gozenekler){
        if(Math.hypot(x-g.x,y-g.y)<g.rad+rad+.02)return false;
      }
    }
    const kenarX=1-Math.abs(x)/(kesitW/2);
    const altY=(y+kesitH/2)/kesitH;
    const mesafe=Math.min(kenarX*1.12,altY*.9)+(rnd()-.5)*.13;
    gozenekler.push({
      x,y,rad,
      sira:clamp(mesafe,0,1),
      faz:rnd()*6.283,
      elips:.88+rnd()*.22,
      aci:rnd()*PI
    });
    return true;
  };
  // Dalış hedefi merkez büyük gözenek
  addPore(0,.01,.072,true);
  // Büyük-orta gözenekler
  for(let i=0;i<1100;i++){
    const x=(rnd()-.5)*(kesitW-.1);
    const y=(rnd()-.5)*(kesitH-.08);
    const rad=.036+rnd()*.030;
    addPore(x,y,rad);
  }
  // Boşlukları dolduran küçük gözenekler
  for(let i=0;i<700;i++){
    const x=(rnd()-.5)*(kesitW-.08);
    const y=(rnd()-.5)*(kesitH-.06);
    const rad=.019+rnd()*.014;
    addPore(x,y,rad);
  }

  const GN=gozenekler.length;
  const rimIM=new THREE.InstancedMesh(
    new THREE.CircleGeometry(1,24),
    new THREE.MeshBasicMaterial({color:0xffffff}),
    GN
  );
  const icIM=new THREE.InstancedMesh(
    new THREE.CircleGeometry(1,24),
    new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),
    GN
  );
  const parIM=new THREE.InstancedMesh(
    new THREE.CircleGeometry(1,16),
    new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:true,opacity:.95}),
    GN
  );
  rimIM.frustumCulled=icIM.frustumCulled=parIM.frustumCulled=false;
  silteG.add(rimIM,icIM,parIM);

  const D=new THREE.Object3D();
  // Kuru sünger esya.js 0xffe08a tonunda sıcak krem-sarı, ıslak sünger koyu hardal
  const cKuruSun=new THREE.Color(0xffe08a),cIslakSun=new THREE.Color(0xb48020);
  const cHavaIc=new THREE.Color(0xffffff),cGecisIc=new THREE.Color(0x5ae8f7),cSuIc=new THREE.Color(0x0a7894);
  const cHavaRim=new THREE.Color(0xc99228),cSuRim=new THREE.Color(0x06485c);
  const cParHava=new THREE.Color(0xdcf8ff),cParSu=new THREE.Color(0xaef7ff);
  const cDalisDerin=new THREE.Color(0xfff1a8);
  const tmpC=new THREE.Color();

  const kesitGuncelle=(w,t,dalisDerin=0)=>{
    for(let i=0;i<kPos.count;i++){
      const vx=kPos.getX(i),vy=kPos.getY(i);
      const kx=1-Math.abs(vx)/(kesitW/2);
      const ay=(vy+kesitH/2)/kesitH;
      const d=Math.min(kx*1.05,ay*.95)+.06*(noise(vx*3.5,vy*5)-.5);
      const isl=ss(d-.10,d+.10,w*1.06);
      tmpC.copy(cKuruSun).lerp(cIslakSun,isl);
      tmpC.multiplyScalar(.94+.08*ay);
      tmpC.toArray(kCol,i*3);
    }
    kesitGeo.attributes.color.needsUpdate=true;

    for(let i=0;i<GN;i++){
      const g=gozenekler[i];
      const dol=w<=0?0:ss(g.sira-.05,g.sira+.14,w*1.08);
      const nabiz=dol>0&&dol<1?1+.16*sin(PI*dol):1+.025*sin(t*3.2+g.faz);
      const rx=g.rad*nabiz,ry=g.rad*g.elips*nabiz;

      D.position.set(g.x,g.y,SD/2+.004);
      D.rotation.set(0,0,g.aci);
      D.scale.set(rx*1.2,ry*1.2,1);
      D.updateMatrix();
      rimIM.setMatrixAt(i,D.matrix);
      tmpC.copy(cHavaRim).lerp(cSuRim,dol);
      rimIM.setColorAt(i,tmpC);

      D.position.set(g.x,g.y,SD/2+.007);
      D.scale.set(rx*.94,ry*.94,1);
      D.updateMatrix();
      icIM.setMatrixAt(i,D.matrix);
      if(i===0&&dalisDerin>0){
        tmpC.copy(cHavaIc).lerp(cDalisDerin,dalisDerin);
      }else if(dol<.5){
        tmpC.copy(cHavaIc).lerp(cGecisIc,dol*2);
      }else{
        tmpC.copy(cGecisIc).lerp(cSuIc,(dol-.5)*2);
      }
      icIM.setColorAt(i,tmpC);

      D.position.set(g.x-rx*.28,g.y+ry*.26,SD/2+.01);
      D.rotation.set(0,0,0);
      const pr=rx*(dol>.5?.26:.32)*(i===0?1-dalisDerin:1);
      D.scale.set(Math.max(.0001,pr),Math.max(.0001,pr),1);
      D.updateMatrix();
      parIM.setMatrixAt(i,D.matrix);
      tmpC.copy(cParHava).lerp(cParSu,dol);
      parIM.setColorAt(i,tmpC);
    }
    rimIM.instanceMatrix.needsUpdate=icIM.instanceMatrix.needsUpdate=parIM.instanceMatrix.needsUpdate=true;
    if(rimIM.instanceColor)rimIM.instanceColor.needsUpdate=true;
    if(icIM.instanceColor)icIM.instanceColor.needsUpdate=true;
    if(parIM.instanceColor)parIM.instanceColor.needsUpdate=true;
  };

  // =================== YUKARI İTEN 3 YUMUŞAK BEYAZ OK (tasir) ===================
  const oklarG=new THREE.Group();
  odaG.add(oklarG);
  const oklar=[-0.72,0,0.72].map(x=>{
    const o=okYap();
    o.position.set(x,.18,.90);
    oklarG.add(o);
    return o;
  });

  // =================== ÇIKAN BALONCUKLAR (dolar) ===================
  const BN=64;
  const balIM=new THREE.InstancedMesh(
    new THREE.SphereGeometry(1,16,12),
    new THREE.MeshBasicMaterial({
      color:0xf2feff,transparent:true,opacity:.92,toneMapped:false
    }),
    BN
  );
  const balCizIM=new THREE.InstancedMesh(
    new THREE.SphereGeometry(1,14,10),
    new THREE.MeshBasicMaterial({color:0x0a6c85,side:THREE.BackSide}),
    BN
  );
  balIM.frustumCulled=balCizIM.frustumCulled=false;
  odaG.add(balIM,balCizIM);

  seed(777);
  const balVeri=[...Array(BN)].map(()=>{
    const g=gozenekler[Math.floor(rnd()*GN)];
    return{g,r:.028+rnd()*.024,hiz:.56+rnd()*.42,sal:.04+rnd()*.045,faz:rnd()*6.283};
  });

  // Ayak ıslanınca su halkaları (dolar)
  const halkaMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,side:THREE.DoubleSide,toneMapped:false});
  const halkalar=[0,1].map(()=>{
    const m=new THREE.Mesh(new THREE.RingGeometry(.10,.15,28).rotateX(-PI/2),halkaMat.clone());
    m.visible=false;
    odaG.add(m);
    return m;
  });

  // =================== KÜRDAN ===================
  const q=kurdan();
  odaG.add(q);

  // =================== 2. SÜNGERİN İÇİ (hava) GRUBU ===================
  const havaG=new THREE.Group();
  s.add(havaG);

  // Açık hücreli sarı köpük ağı: pürüzsüz yuvarlak halkalar + yumuşak köprüler + düğümler
  seed(4243);
  const struts=[],nodes=[],rings=[],airBubs=[];
  const cell=1.18;
  const pts=new Map();
  const key=(ix,iy,iz)=>`${ix},${iy},${iz}`;
  for(let iz=-9;iz<=3;iz++){
    for(let iy=-3;iy<=3;iy++){
      for(let ix=-3;ix<=3;ix++){
        const px=ix*cell+(rnd()-.5)*.38;
        const py=iy*cell+(rnd()-.5)*.38;
        const pz=iz*cell+(rnd()-.5)*.34;
        const cx=.24*sin(pz*.44),cy=.16*cos(pz*.36);
        const dx=px-cx,dy=py-cy,rad=Math.hypot(dx,dy);
        let fx=px,fy=py;
        if(rad<.76){
          const ang=rad>.01?Math.atan2(dy,dx):rnd()*6.283;
          fx=cx+cos(ang)*(.82+rnd()*.28);
          fy=cy+sin(ang)*(.82+rnd()*.28);
        }
        const v=V(fx,fy,pz);
        pts.set(key(ix,iy,iz),v);
        nodes.push({v,r:.22+rnd()*.09,c:rnd()});
      }
    }
  }
  const dirs=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1]];
  for(let iz=-9;iz<=3;iz++){
    for(let iy=-3;iy<=3;iy++){
      for(let ix=-3;ix<=3;ix++){
        const a=pts.get(key(ix,iy,iz));
        for(const[dx,dy,dz]of dirs){
          const b=pts.get(key(ix+dx,iy+dy,iz+dz));
          if(!b)continue;
          if((dx+dy+dz)>1&&rnd()>.35)continue;
          const dist=a.distanceTo(b);
          if(dist>1.9)continue;
          const mid=a.clone().add(b).multiplyScalar(.5);
          const cx=.24*sin(mid.z*.44),cy=.16*cos(mid.z*.36);
          if(Math.hypot(mid.x-cx,mid.y-cy)<.65)continue;
          struts.push({a,b,r:.115+rnd()*.055,c:rnd()});
        }
      }
    }
  }
  for(let iz=-8;iz<=2;iz++){
    const pz=iz*1.02;
    const cx=.24*sin(pz*.44),cy=.16*cos(pz*.36);
    rings.push({
      p:V(cx+(rnd()-.5)*.2,cy+(rnd()-.5)*.2,pz),
      R:.92+rnd()*.2,
      t:.17+rnd()*.04,
      rx:(rnd()-.5)*.38,ry:(rnd()-.5)*.38,c:rnd()
    });
    for(let k=0;k<4;k++){
      const ang=k*PI/2+iz*.7+rnd()*.5;
      const dist=1.25+rnd()*.55;
      rings.push({
        p:V(cx+cos(ang)*dist,cy+sin(ang)*dist,pz+(rnd()-.5)*.4),
        R:.42+rnd()*.26,
        t:.12+rnd()*.04,
        rx:(rnd()-.5)*1.1,ry:(rnd()-.5)*1.1,c:rnd()
      });
    }
  }
  for(let i=0;i<130;i++){
    const pz=lerp(-8.8,1.8,rnd());
    const cx=.24*sin(pz*.44),cy=.16*cos(pz*.36);
    const ang=rnd()*6.283,rr=.12+rnd()*2.0;
    airBubs.push({
      x:cx+cos(ang)*rr,
      y:cy+sin(ang)*rr,
      z:pz,
      r:.055+rnd()*.11,
      faz:rnd()*6.283,
      amp:.024+rnd()*.032,
      hiz:2.4+rnd()*2.6
    });
  }

  // Yüksek segmentli pürüzsüz geometriler (köşeli görünüm yok!)
  const foamMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.78,metalness:0});
  const strutIM=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,1,20,1),foamMat,struts.length);
  const nodeIM=new THREE.InstancedMesh(new THREE.SphereGeometry(1,22,16),foamMat,nodes.length);
  const ringIM=new THREE.InstancedMesh(new THREE.TorusGeometry(1,.22,24,56),foamMat,rings.length);
  const cF1=new THREE.Color(0xffda63),cF2=new THREE.Color(0xebb538),cF3=new THREE.Color(0xffe68c);
  const Y=V(0,1,0);
  struts.forEach((st,i)=>{
    const dir=st.b.clone().sub(st.a),len=dir.length();
    D.position.copy(st.a).add(st.b).multiplyScalar(.5);
    D.quaternion.setFromUnitVectors(Y,dir.normalize());
    D.scale.set(st.r,len,st.r);
    D.updateMatrix();
    strutIM.setMatrixAt(i,D.matrix);
    strutIM.setColorAt(i,st.c<.33?cF1:st.c<.66?cF2:cF3);
  });
  nodes.forEach((nd,i)=>{
    D.position.copy(nd.v);
    D.quaternion.identity();
    D.scale.setScalar(nd.r*1.12);
    D.updateMatrix();
    nodeIM.setMatrixAt(i,D.matrix);
    nodeIM.setColorAt(i,nd.c<.5?cF1:cF2);
  });
  rings.forEach((rg,i)=>{
    D.position.copy(rg.p);
    D.rotation.set(rg.rx,rg.ry,0);
    D.scale.setScalar(rg.R);
    D.updateMatrix();
    ringIM.setMatrixAt(i,D.matrix);
    ringIM.setColorAt(i,rg.c<.4?cF1:rg.c<.75?cF3:cF2);
  });
  strutIM.instanceMatrix.needsUpdate=nodeIM.instanceMatrix.needsUpdate=ringIM.instanceMatrix.needsUpdate=true;
  strutIM.instanceColor.needsUpdate=nodeIM.instanceColor.needsUpdate=ringIM.instanceColor.needsUpdate=true;
  strutIM.frustumCulled=nodeIM.frustumCulled=ringIM.frustumCulled=false;
  havaG.add(strutIM,nodeIM,ringIM);

  // Parlak saydam hava kabarcıkları (pürüzsüz küre)
  const bubMat=new THREE.MeshPhysicalMaterial({
    color:0xe2fbff,roughness:.04,metalness:0,clearcoat:1,clearcoatRoughness:.03,
    transparent:true,opacity:.50,depthWrite:false
  });
  const bubRimMat=new THREE.MeshBasicMaterial({
    color:0xffffff,transparent:true,opacity:.95,toneMapped:false,depthWrite:false
  });
  const bubIM=new THREE.InstancedMesh(new THREE.SphereGeometry(1,28,20),bubMat,airBubs.length);
  const bubSpecIM=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),bubRimMat,airBubs.length);
  bubIM.frustumCulled=bubSpecIM.frustumCulled=false;
  havaG.add(bubIM,bubSpecIM);

  const havaHemi=new THREE.HemisphereLight(0xfffbe6,0xe8b848,1.0);
  const havaDir=new THREE.DirectionalLight(0xfff7dc,1.35);
  havaDir.position.set(1.5,3.5,4.0);
  const havaLight=new THREE.PointLight(0xfff6d4,1.9,14);
  havaG.add(havaHemi,havaDir,havaLight);

  const havaGuncelle=(t)=>{
    airBubs.forEach((b,i)=>{
      const dx=sin(t*b.hiz+b.faz)*b.amp;
      const dy=cos(t*(b.hiz*.85)+b.faz)*b.amp;
      const sc=b.r*(1+.06*sin(t*4.5+b.faz));
      D.position.set(b.x+dx,b.y+dy,b.z);
      D.rotation.set(0,0,0);
      D.scale.setScalar(sc);
      D.updateMatrix();
      bubIM.setMatrixAt(i,D.matrix);

      D.position.set(b.x+dx-sc*.34,b.y+dy+sc*.34,b.z+sc*.46);
      D.scale.setScalar(sc*.27);
      D.updateMatrix();
      bubSpecIM.setMatrixAt(i,D.matrix);
    });
    bubIM.instanceMatrix.needsUpdate=bubSpecIM.instanceMatrix.needsUpdate=true;
  };

  // =================== ORTAK SIFIRLAMA ===================
  const odaMod=(t=0)=>{
    od.g.visible=true;odaG.visible=true;havaG.visible=false;
    odaLights.forEach(l=>l.visible=true);
    od.set(t);
    s.environmentIntensity=.48;
    s.background.copy(bgOda);s.fog=fogOda;
    oklarG.visible=false;balIM.visible=false;balCizIM.visible=false;
    kopukM.visible=true;onSuM.visible=true;
    halkalar.forEach(h=>h.visible=false);
    q.visible=true;q.rotation.set(0,0,0);
    silteG.rotation.set(0,0,0);
  };

  const havaMod=()=>{
    od.g.visible=false;odaG.visible=false;havaG.visible=true;
    odaLights.forEach(l=>l.visible=false);
    s.environmentIntensity=.32;
    s.background.copy(bgHava);s.fog=fogHava;
  };

  // =================== 1. DALIS (8.4 - 10.0) ===================
  const dalis=(t,k,ag,cam)=>{
    k=clamp(k);
    if(k>.84){
      const dk=(k-.84)/.16;
      havaMod();
      havaGuncelle(t);
      const z=lerp(2.4,1.6,dk);
      const cx=.24*sin(z*.44),cy=.16*cos(z*.36);
      havaLight.position.set(cx+.4,cy+.6,z-.6);
      bakCam(cam,V(cx,cy,z),V(cx,cy,z-2.0),lerp(62,54,dk),.46,0,0);
      return;
    }
    const u=k/.84;
    odaMod(t);
    suGuncelle(t,1);
    const dal=ss(.5,1,u);
    kesitGuncelle(0,t,dal);
    kopukM.visible=u<.52;
    onSuM.visible=u<.52;

    const matY=.94+.02*sin(t*2.4);
    silteG.position.set(0,matY,0);
    silteG.rotation.z=.015*sin(t*1.9);

    const qs=.56;
    q.scale.setScalar(qs);
    q.position.set(-.45,matY+SH/2-.22*qs,-.22);
    q.rotation.set(0,.32,0);
    q.poz(t,{
      agiz:ag,gul:1,kasY:.3,bak:[.3,-.25],
      sag:[-.3,.35,-.5],sol:[-.3,.35,-.5],
      bac:[-1.25,-1.25],kafa:[.14,.15,0],esne:.02*sin(t*3)
    });

    const px=lerp(3.5,0,ss(0,.72,u));
    const py=lerp(matY+.98,matY+.01,ss(0,.78,u));
    const pz=lerp(4.6,SD/2+.16,eo(0,1,u)*.52+dal*.48);
    const hx=lerp(.45,0,ss(0,.75,u));
    const hy=lerp(matY+.34,matY+.01,ss(0,.75,u));
    const hz=lerp(.12,SD/2-.25,dal);
    bakCam(cam,V(px,py,pz),V(hx,hy,hz),lerp(40,56,dal),.50,0,.025*(1-u));
  };

  // =================== 2. HAVA (10.0 - 11.7) ===================
  const hava=(t,k,ag,cam)=>{
    k=clamp(k);
    havaMod();
    havaGuncelle(t);
    const z=lerp(1.6,-5.2,k);
    const cx=.24*sin(z*.44),cy=.16*cos(z*.36);
    const z2=z-2.0;
    const tx=.24*sin(z2*.44)+.1*sin(t*1.5),ty=.16*cos(z2*.36)+.08*cos(t*1.3);
    havaLight.position.set(cx+.4,cy+.6,z-.6);

    bakCam(cam,V(cx,cy,z),V(tx,ty,z2),54,.46,0,.04*sin(t*1.4));
  };

  // =================== 3. TASIR (11.7 - 14.2) ===================
  // Kamera şilte kesitine yakın (kesit >=%18, y~750-1050px), Kürdan üstte (başı y>=420px),
  // iki canlı zıplama, şilte belirgin batıp çıkar, oklar o anda büyür, kamera yana kayar!
  const tasir=(t,k,ag,cam)=>{
    k=clamp(k);
    odaMod(t);
    oklarG.visible=true;

    // İki belirgin zıplama:
    // 1) hazırlık 0.08..0.15, zıplama 0.15..0.33, şilte derin batış 0.33..0.50 (t=12.8 tam batış!), geri çıkış 0.49..0.57
    // 2) hazırlık 0.56..0.62, zıplama 0.62..0.77, şilte derin batış 0.77..0.92, geri çıkış 0.90..1.00
    const haz1=tepe(.08,.15,k),z1=tepe(.15,.33,k);
    const haz2=tepe(.56,.62,k),z2=tepe(.62,.77,k);
    const hop=.15*z1+.14*z2;
    const bat1=tepe(.33,.50,k),cik1=tepe(.48,.58,k);
    const bat2=tepe(.77,.92,k),cik2=tepe(.90,1.0,k);
    // Şilte belirgin batıp çıkar!
    const yay=-.27*bat1+.07*cik1-.24*bat2+.06*cik2;
    const bas=-.07*haz1-.06*haz2;

    const matY=.96+yay+bas+.014*sin(t*2.6);
    silteG.position.set(0,matY,0);
    silteG.rotation.z=.022*sin(t*2.3)+.045*bat1-.04*bat2;

    const dipGuc=clamp(-(yay+bas)/.24,0,1);
    suGuncelle(t,1+1.6*dipGuc);
    kesitGuncelle(0,t);

    // Altta yukarı iten 3 yumuşak beyaz ok — şilte batınca belirgin büyür, kesitin üstüne taşmaz!
    oklar.forEach((o,i)=>{
      const p=sin(t*4.5-i*.65);
      const sc=.88+.07*p+dipGuc*.56;
      const yAlt=matY-SH/2-.24-.22*sc+.035*p;
      o.position.set((i-1)*.68,yAlt,.91);
      o.scale.set(sc,sc*(1.05+.10*p+dipGuc*.22),sc);
    });

    const qs=.32;
    q.scale.setScalar(qs);
    const kY=matY+SH/2-.22*qs+hop;
    const ez=.18*(z1+z2)-.22*(bat1+bat2)+bas*1.4;
    q.position.set(0,kY,-.34);
    q.rotation.set(0,.14*sin(t*2.0),0);
    q.poz(t,{
      agiz:ag,gul:1,
      kasY:.32+.55*(z1+z2),
      dik:.06+.24*(z1+z2),
      bak:[.16*sin(t*2.1),hop>.03?.22:-.15],
      sag:[-.45-1.05*(z1+z2),.45+.45*(z1+z2),-.45],
      sol:[-.45-1.05*(z1+z2),.45+.45*(z1+z2),-.45],
      bac:[-1.25+.55*(z1+z2),-1.25+.55*(z1+z2)],
      kafa:[-.05+.1*sin(t*3),.14*sin(t*2.2),.07*sin(t*2.7)],
      esne:ez
    });

    // Şilte kesiti ekranda y~770-1120px (>=%18), Kürdan başı y>=420px; kamera belirgin yana kayar
    const panX=lerp(-.56,.56,ss(0,1,k));
    const yonX=lerp(-.26,.26,k);
    esyaKadra(cam,V(panX*.38,.96,SD/2),540,955,5.08,V(yonX,.07,1),40);
  };

  // =================== 4. DOLAR (16.75 - 19.1) ===================
  // Aynı kesit, yakın: kamera aşağı inip yaklaşır; su gözeneklere dalga dalga dolar, baloncuklar çıkar
  const dolar=(t,k,ag,cam)=>{
    k=clamp(k);
    odaMod(t);
    balIM.visible=true;balCizIM.visible=true;

    const w=ss(.02,.98,k);
    const matY=lerp(.96,.48,ss(0,1,k));
    silteG.position.set(0,matY,0);
    silteG.rotation.z=.018*sin(t*1.9)-.035*w;

    suGuncelle(t,1+.6*w);
    kesitGuncelle(w,t);

    balVeri.forEach((b,i)=>{
      const g=b.g;
      const tBas=g.sira*.82;
      const age=w-tBas;
      if(age<=0||age>.58){
        D.position.set(0,-10,0);D.scale.setScalar(.0001);
        D.updateMatrix();
        balIM.setMatrixAt(i,D.matrix);
        balCizIM.setMatrixAt(i,D.matrix);
      }else{
        const u=age/.58;
        const bx=g.x+sin(t*6.5+b.faz)*b.sal;
        const by=matY+g.y+u*b.hiz*1.25;
        const sc=b.r*sin(PI*clamp(u))*1.25;
        const py=Math.min(by,.91);
        D.position.set(bx,py,SD/2+.035);
        D.rotation.set(0,0,0);
        D.scale.setScalar(Math.max(.0001,sc));
        D.updateMatrix();
        balIM.setMatrixAt(i,D.matrix);
        D.scale.setScalar(Math.max(.0001,sc*1.22));
        D.updateMatrix();
        balCizIM.setMatrixAt(i,D.matrix);
      }
    });
    balIM.instanceMatrix.needsUpdate=balCizIM.instanceMatrix.needsUpdate=true;

    const qs=.32;
    q.scale.setScalar(qs);
    // 18.2'de (k ≈ 0.62) Kürdan'ın ayakları ıslanır -> irkilme ve aşağı bakış!
    const islakAn=ss(.55,.68,k);
    const irkil=tepe(.58,.76,k);
    const fark=ss(.28,.55,k);
    const kY=matY+SH/2-.22*qs+.05*irkil;
    q.position.set(0,kY,-.32);
    q.rotation.set(0,.05*sin(t*2),0);
    q.poz(t,{
      agiz:Math.max(ag,.55*irkil+.2*islakAn),
      gul:lerp(.8,-.8,islakAn),
      kas:lerp(0,-.65,islakAn),
      kasY:lerp(.1,.95,islakAn),
      dik:.06+.56*islakAn+.14*irkil,
      bak:[0,lerp(-.15,-.95,ss(.32,.66,k))],
      sag:[-.35-1.05*islakAn,.4+.5*islakAn,-.4-.5*islakAn],
      sol:[-.35-1.05*islakAn,.4+.5*islakAn,-.4-.5*islakAn],
      bac:[-1.25-.22*irkil,-1.25+.14*irkil],
      kafa:[lerp(.05,.46,ss(.3,.65,k)),.08*sin(t*4)*islakAn,.06*irkil],
      egil:.14*fark,
      esne:.07*irkil-.04*islakAn
    });

    halkalar.forEach((h,i)=>{
      const a=(k-.54)*2.2-i*.28;
      if(a>0&&a<1){
        h.visible=true;
        h.position.set((i?1:-1)*.13,.862,-.06);
        const sc=.7+a*2.2;
        h.scale.setScalar(sc);
        h.material.opacity=.92*(1-a);
      }
    });

    // Kamera aşağı inip yaklaşır (uzaklık 5.05 -> 4.18, hedef y aşağı iner)
    const hedefY=lerp(.96,.56,ss(0,1,k));
    const uz=lerp(5.05,4.18,ss(0,1,k));
    const yonX=lerp(.14,-.12,k);
    const yonY=lerp(.09,.03,k);
    esyaKadra(cam,V(0,hedefY,SD/2),540,lerp(955,980,k),uz,V(yonX,yonY,1),40);
  };

  // Etiket takılabilecek dünya noktaları
  const nokta=ad=>{
    silteG.updateMatrixWorld(true);
    q.updateMatrixWorld(true);
    if(ad==='silte')return silteG.position.clone().add(V(0,0,SD/2));
    if(ad==='oklar')return V(0,.18,.90);
    if(ad==='kurdan')return q.position.clone().add(V(0,.75,0));
    if(ad==='su')return V(-1.1,.85,.85);
    return V(0,1,0);
  };

  return{s,dalis,hava,tasir,dolar,nokta};
}
