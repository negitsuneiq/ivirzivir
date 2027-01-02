// s4.js — 14 Su Baskını son modülü: uyari, cikar, atla, pat, bakis, soru, kapak
import {THREE, clamp, lerp, ss, eo, V, std, mesh} from './lib.js';
import {kurdan, KR} from './kurdan.js';
import {oda, su, sisme, ordek, sicrat, cizili, kadra} from './esya.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const NY = V(0, -1, 0);

const geri = (a, b, x, c = 1.8) => {
  const t = clamp((x - a) / (b - a));
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};
const sonen = (x, f = 18, s = 5) => (x < 0 ? 0 : Math.exp(-s * x) * sin(f * x));
const tepe = (a, b, x) => sin(PI * clamp((x - a) / (b - a)));

// Tek kıvrık lastik parçası (pat sonrası kafaya konan ve bakis'te dikenden çıkarılan)
function tekParca(renk = 0xff6b9d) {
  const sh = new THREE.Shape();
  sh.moveTo(-0.17, -0.085);
  sh.quadraticCurveTo(-0.02, -0.135, 0.18, -0.065);
  sh.quadraticCurveTo(0.12, 0.04, 0.15, 0.115);
  sh.quadraticCurveTo(-0.04, 0.075, -0.155, 0.105);
  sh.quadraticCurveTo(-0.11, 0.0, -0.17, -0.085);
  const geo = new THREE.ExtrudeGeometry(sh, {depth: 0.022, bevelEnabled: false, curveSegments: 6});
  geo.rotateX(-PI / 2);
  const pp = geo.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const px = pp.getX(i), pz = pp.getZ(i);
    pp.setY(i, pp.getY(i) + 0.055 * sin(px * 10 + 0.5) + 0.03 * cos(pz * 12));
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({
    color: renk,
    roughness: 0.22,
    clearcoat: 0.9,
    clearcoatRoughness: 0.15
  });
  const g = new THREE.Group();
  cizili(geo, mat, [0, 0, 0], g, 0.011);
  return g;
}

export function son(env) {
  const s = new THREE.Scene();
  const od = oda(s, env);
  const w = su(s);

  const q = kurdan();
  s.add(q);

  // Kol kemiklerini silindir + eklem küresine çevir: IK ile uzarken çizgi bozulmaz
  const kurkMat = q.kollar[0].children[0].material;
  const SIL = new THREE.CylinderGeometry(0.072, 0.072, 1, 14, 1, true);
  for (const g of q.kollar) {
    for (const m of [g.children[0], g.dirsek.children[0]]) {
      m.geometry = SIL;
      m.children[0].geometry = SIL;
    }
    cizili(new THREE.SphereGeometry(0.073, 14, 10), kurkMat, [0, 0, 0], g, 0.016);
    cizili(new THREE.SphereGeometry(0.073, 14, 10), kurkMat, [0, 0, 0], g.dirsek, 0.016);
  }

  // Eşyalar
  const sm = sisme();
  s.add(sm);

  const ord = ordek();
  s.add(ord);

  const sc1 = sicrat(s, 20);
  const sc2 = sicrat(s, 18);

  // Pat sonrası kafaya konan lastik parçası (dünyada veya kafada)
  const kafaParca = tekParca(0xff6b9d);
  s.add(kafaParca);

  // Bakis'te dikenden çıkarılan turkuaz lastik parçası
  const dikenParca = tekParca(0x2fd0dc);
  s.add(dikenParca);

  // Kolları standart boya döndür (q.poz normal çalışsın)
  const kolSifirla = () => {
    for (const g of q.kollar) {
      const d = g.dirsek;
      g.children[0].scale.set(1, 0.27, 1);
      g.children[0].position.set(0, -0.135, 0);
      d.position.set(0, -0.27, 0);
      d.children[0].scale.set(1, 0.25, 1);
      d.children[0].position.set(0, -0.125, 0);
      g.el.position.set(0, -0.25, 0);
      g.el.quaternion.identity();
      g.el.scale.setScalar(1);
    }
  };

  // 2-kemik kol IK: E (dirsek) ve H (el) q.govde yerel koordinatında
  const kol = (i, E, H, elQ = null) => {
    const g = q.kollar[i];
    const d = g.dirsek;
    const a = V(...E).sub(g.position);
    const b = V(...H).sub(V(...E));
    const la = Math.max(0.08, a.length());
    const lb = Math.max(0.08, b.length());
    g.quaternion.setFromUnitVectors(NY, a.clone().normalize());
    d.quaternion.setFromUnitVectors(NY, b.clone().normalize().applyQuaternion(g.quaternion.clone().invert()));
    g.children[0].scale.set(1, la, 1);
    g.children[0].position.set(0, -la / 2, 0);
    d.position.set(0, -la, 0);
    d.children[0].scale.set(1, lb, 1);
    d.children[0].position.set(0, -lb / 2, 0);
    g.el.position.set(0, -lb, 0);
    if (elQ) {
      g.el.quaternion.copy(g.quaternion).multiply(d.quaternion).invert().multiply(elQ);
    } else {
      g.el.quaternion.identity();
    }
  };

  // Dünya noktasını q.govde yerel uzayına çevir + otomatik dirsek hesaplı IK
  const govdeN = v => {
    q.updateMatrixWorld(true);
    return q.govde.worldToLocal(v.clone());
  };

  const kolHedef = (i, hedefDunya, dirsekYon = V(0, -0.5, -0.4), elQ = null, sabitBoy = false) => {
    const H = govdeN(hedefDunya);
    const S = q.kollar[i].position.clone();
    const diff = H.clone().sub(S);
    const dist = diff.length();
    const L1 = sabitBoy ? 0.27 : 0.30, L2 = sabitBoy ? 0.25 : 0.28;
    const maxL = L1 + L2;
    let E;
    const dir = diff.clone().normalize();
    const hint = dirsekYon.clone().addScaledVector(dir, -dirsekYon.dot(dir));
    if (hint.lengthSq() < 1e-4) hint.set(i ? 1 : -1, -0.5, 0);
    hint.normalize();
    if (sabitBoy && dist >= maxL * 0.995) {
      // Kol ölçeğini bozmadan (L1=0.27, L2=0.25) hedefe doğru doğal uzanma
      const Hc = S.clone().addScaledVector(dir, maxL * 0.995);
      E = S.clone().addScaledVector(dir, L1 * 0.995).addScaledVector(hint, 0.025);
      kol(i, [E.x, E.y, E.z], [Hc.x, Hc.y, Hc.z], elQ);
      return;
    }
    if (dist >= maxL * 0.96) {
      // Hafif çizgi film uzaması + küçük bükülme
      E = S.clone().addScaledVector(diff, L1 / maxL).addScaledVector(hint, 0.08);
    } else {
      const cosA = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
      const along = L1 * cosA;
      const perp = Math.sqrt(Math.max(0, L1 * L1 - along * along));
      E = S.clone().addScaledVector(dir, along).addScaledVector(hint, perp);
    }
    kol(i, [E.x, E.y, E.z], [H.x, H.y, H.z], elQ);
  };

  // Ortak sıfırlama (her fonksiyonun başında çağrılır)
  const reset = (t) => {
    od.set(t);
    od.kapi.ac(0);
    od.kapi.kol(0);
    sm.visible = false;
    sm.position.set(0, 0, 0);
    sm.rotation.set(0, 0, 0);
    sm.scale.setScalar(1);
    sm.sis(1);
    ord.visible = false;
    ord.position.set(0, 0, 0);
    ord.rotation.set(0, 0, 0);
    ord.scale.setScalar(1);
    kafaParca.visible = false;
    dikenParca.visible = false;
    sc1.set(0, V(0, 0.85, 0), 1);
    sc2.set(0, V(0, 0.85, 0), 1);
    q.visible = true;
    q.position.set(0, 0, 0);
    q.rotation.set(0, 0, 0);
    q.scale.setScalar(1);
    q.govde.rotation.set(0, 0, 0);
    q.govde.scale.setScalar(1);
    kolSifirla();
  };

  // =========================================================================
  // 1) uyari (34.2 – 37.4)
  // Ciddi, bel hizasında suda, pencereli duvar önünde; tek patisiyle "dikkat" der,
  // 36.2'de başını hayır diye sallar, iki patisini geri çeker.
  // ÜST YARI (y 380-760 px) simgelere kalacak: Kürdan'ın başı y >= 780 px!
  // =========================================================================
  const uyari = (t, k, ag, cam) => {
    reset(t);
    const kk = clamp(k);

    // 34.3-35.8: tek patiyle "dikkat!" uyarısı; 36.15-37.3: "elektriğe de dokunma!" baş sallama + iki pati geri çekme
    const dikk = geri(34.35, 34.72, t, 1.4) * (1 - ss(35.95, 36.22, t));
    const hayir = ss(36.12, 36.38, t);
    const kafaSal = sin((t - 36.15) * 18) * ss(36.12, 36.28, t) * (1 - ss(37.05, 37.38, t));
    const geriCek = geri(36.18, 36.52, t, 1.3);
    const sall = sin(t * 11) * dikk;

    w.set(t, {y: 0.85, dalga: 0.035, halka: [[0, 0.35, 0.35]]});

    q.position.set(0, 0, 0.35);
    q.rotation.set(0, lerp(0.08, -0.05, kk), 0);

    // Sağ pati (ekranda sol, i=0) başta hafif önde; sol pati (ekranda sağ, i=1) "dikkat!" diye baş hizasına kalkar;
    // 36.2'de ikisi de göğüs hizasında geri çekilip "hayır, dokunma!" der
    const sagKol = [
      lerp(-0.42, -1.15, geriCek),
      lerp(0.28, 0.62 + 0.12 * sin(t * 14) * hayir, geriCek),
      lerp(-0.45, -1.25, geriCek)
    ];
    const solKol = [
      lerp(lerp(-0.45, -2.35, clamp(dikk)), -1.15, geriCek),
      lerp(lerp(0.25, 0.42 + 0.14 * sall, clamp(dikk)), 0.62 - 0.12 * sin(t * 14) * hayir, geriCek),
      lerp(lerp(-0.35, -0.35, clamp(dikk)), -1.25, geriCek)
    ];

    q.poz(t, {
      agiz: ag,
      gul: lerp(0.2, -0.35, hayir),
      kas: lerp(0.55, 0.78, hayir),
      kasY: lerp(0.15, 0.48, hayir),
      tek: 0.4 * clamp(dikk),
      dik: 0.18 + 0.25 * hayir,
      bak: [0, 0.06],
      sag: sagKol,
      sol: solKol,
      kafa: [lerp(0.06, -0.08, hayir) + 0.04 * sin(t * 7) * clamp(dikk), kafaSal * 0.46, lerp(0.06, -0.06, hayir) + kafaSal * 0.14],
      egil: lerp(0.08, -0.1, geriCek),
      esne: 0.05 * sonen(t - 34.5, 16, 6) - 0.07 * tepe(36.12, 36.4, t)
    });

    // Kamera: pencereli arka duvar önünde, simgeler y 235-660, altyazı y 1120-1240;
    // baş tepesi y~690, çene y~1090 px, gövde ve su çizgisi altyazının arkasında/altında.
    const uz = lerp(8.45, 8.15, ss(0, 1, kk));
    const yon = V(lerp(-0.09, 0.08, kk), lerp(0.16, 0.14, kk), 1);
    kadra(cam, V(0, 1.40, 0.35), 540, 965, uz, yon, 44);
  };

  // =========================================================================
  // 2) cikar (37.4 – 39.1)
  // Sırtından buruşuk şişme yatağı çıkarır, bir nefeste üfler (38.4-39.0 şişer),
  // gururla kaldırır. İki pati yatağı gerçekten tutar!
  // =========================================================================
  const cikar = (t, k, ag, cam) => {
    reset(t);
    const kk = clamp(k);

    const cek = geri(37.42, 37.98, t, 1.5);       // sırtından öne çıkarma
    const nefes = tepe(37.95, 38.38, t);          // derin nefes alma (geriye yaslan)
    const ufle = ss(38.32, 38.82, t);             // üfleyip şişirme (38.32-38.82)
    const kaldir = ss(38.62, 38.98, t);           // gururla baş üstüne ve hafif öne kaldırma (dikenlerden geçmeden)

    w.set(t, {y: 0.85, dalga: 0.04, halka: [[-0.25, 0.25, 0.4 + 0.3 * clamp(kaldir)]]});

    q.position.set(-0.25, 0, 0.25);
    q.rotation.set(0, lerp(-0.55, 0.22, clamp(cek)), 0);

    // Üflerken yanaklar/gövde hafif şişip boşalır; kaldırınca gururlu gülüş!
    const agizVal = ufle > 0.02 && kaldir < 0.25
      ? lerp(0.18, 0.35, sin(ufle * PI))
      : Math.max(ag, 0.35 * clamp(kaldir));

    q.poz(t + 0.55, {
      agiz: agizVal,
      gul: kaldir > 0.2 ? 1 : (ufle > 0.05 ? 0.3 : 0.85),
      kas: ufle > 0.05 && kaldir < 0.3 ? 0.45 : -0.15,
      kasY: lerp(0.3, 0.85, clamp(kaldir)) + 0.35 * nefes,
      tek: 0.65 * clamp(kaldir),
      dik: 0.1 + 0.22 * nefes + 0.15 * tepe(38.8, 39.1, t),
      bak: [lerp(0.3, 0, clamp(kaldir)), lerp(-0.35, 0.08, clamp(kaldir))],
      kafa: [
        lerp(0.10, -0.18, nefes) + lerp(0, 0.04, ufle * (1 - clamp(kaldir))) - 0.10 * clamp(kaldir),
        lerp(-0.25, 0.06, clamp(cek)),
        lerp(-0.08, 0.08, clamp(kaldir))
      ],
      egil: -0.18 * nefes + 0.01 * ufle * (1 - clamp(kaldir)) - 0.10 * clamp(kaldir),
      esne: 0.14 * nefes + 0.14 * sonen(t - 38.9, 18, 6)
    });

    // Şişme yatak: önce sırtta küçük/buruşuk -> öne gelir -> üfleyince 0..1 şişer -> gururla baş üstüne kalkar!
    sm.visible = true;
    const sisMiktar = clamp(lerp(0.06, 1.0, eo(38.35, 38.92, t)));
    sm.sis(sisMiktar);

    // Yatağın boyutu: buruşukken elde katlı gibi (0.42), şişerken tam boya (0.76) büyür
    const smSc = lerp(0.42, 0.76, eo(38.32, 38.92, t)) * (1 + 0.05 * sonen(t - 38.92, 16, 6));
    sm.scale.setScalar(smSc);

    // Konum: sırttan -> çenesinin altında/hafif yanda -> baş üstünde ama biraz önde (dikenlerden GEÇMEZ!)
    const pSirt = V(-0.55, 1.15, -0.25);
    const pOn = V(lerp(-0.08, 0.06, ufle), lerp(0.84, 0.72, ufle), lerp(0.88, 1.06, ufle));
    const pUst = V(-0.06, 2.38, 0.88);
    const smPos = pSirt.clone().lerp(pOn, clamp(cek)).lerp(pUst, kaldir);
    smPos.z += sin(kaldir * PI) * 0.28; // kalkarken yüz ve dikenlerin önünden yay çizerek geçer
    sm.position.copy(smPos);
    sm.rotation.set(
      lerp(1.2, lerp(-0.08, 0.16, kaldir), clamp(cek)),
      lerp(-0.4, lerp(0.24, 0.12, kaldir), clamp(cek)),
      lerp(0.45, lerp(-0.08, -0.03, kaldir), clamp(cek))
    );
    sm.updateMatrixWorld(true);

    // İki pati kol ölçeğini BOZMADAN (sabitBoy=true) yatağa uzanır ve kaldırır!
    const solTut = sm.localToWorld(V(-0.88, -0.10, -0.12));
    const sagTut = sm.localToWorld(V(0.88, -0.10, -0.12));
    kolHedef(0, solTut, V(-0.92, -0.30, -0.10), null, true);
    kolHedef(1, sagTut, V(0.92, -0.30, -0.10), null, true);

    // Kamera: sağ-çapraz (uyari'dan tamamen farklı açı!), karakter + şişme yatak tam kadrajda
    const uz = lerp(5.35, 5.95, clamp(kaldir));
    const yon = V(lerp(0.50, 0.28, kk), lerp(0.20, 0.14, kk), 0.87);
    kadra(cam, V(-0.18, lerp(1.38, 1.72, clamp(kaldir)), 0.45), 540, 845, uz, yon, 44);
  };

  // =========================================================================
  // 3) atla (39.1 – 40.98)
  // Şişme yatak suda; Kürdan koşup yavaş çekim havaya zıplar (39.6-40.4),
  // dikenleri dik, havada süzülür; konar, yatak esner, 40.5-40.98 balon gibi
  // gerilir (dikenler batıyor), gözleri büyür!
  // =========================================================================
  const atla = (t, k, ag, cam) => {
    reset(t);
    const kk = clamp(k);

    const kos = ss(39.1, 39.62, t);
    const ucus = clamp((t - 39.6) / (40.38 - 39.6)); // 0..1 havada süzülme
    const havada = t >= 39.6 && t < 40.38;
    const kondu = t >= 40.38;
    const geril = ss(40.46, 40.98, t); // 40.5-40.98 balon gibi gerilme

    // Şişme yatak sağ-ortada suda yüzüyor
    const yatakX = 0.65, yatakZ = 0.2;
    const suY = w.yuk(yatakX, yatakZ, t);

    // Konunca yatak önce içeri çöker (esner), sonra balon gibi gerilip şişer ve titrer!
    const cokme = kondu ? tepe(40.38, 40.58, t) * 0.24 : 0;
    const titre = geril > 0.05 ? sin(t * 68) * 0.035 * geril : 0;
    const sisGer = 1 + 0.22 * geril + 0.04 * sin(t * 55) * geril;

    w.set(t, {
      y: 0.85,
      dalga: 0.045,
      halka: kondu
        ? [[yatakX, yatakZ, 0.95]]
        : [[lerp(-1.35, -0.45, kos), 0.25, 0.6]]
    });

    sm.visible = true;
    sm.sis(1);
    sm.position.set(yatakX + titre * 0.5, suY + 0.08 - cokme + geril * 0.09, yatakZ);
    sm.rotation.set(
      0.03 * sin(t * 2.5) + geril * 0.04 * sin(t * 48),
      -0.12,
      -0.02 * cos(t * 2.1) + titre
    );
    // Konunca yassılaşır, sonra balon gibi şişip gerilir!
    const esnY = kondu ? lerp(0.68, 1.28, geril) + 0.05 * sin(t * 55) * geril : 1.0;
    sm.scale.set(0.95 * sisGer, 0.95 * esnY, 0.95 * sisGer);

    // Su sıçraması: koşarken + yatağa konunca!
    if (t >= 39.2 && t < 39.9) {
      sc1.set(t - 39.2, V(lerp(-1.35, -0.55, kos), 0.85, 0.25), 0.7);
    }
    if (kondu) {
      sc2.set(t - 40.38, V(yatakX, 0.85, yatakZ), 1.05);
    }

    // Kürdan hareketi: koşma -> yavaş çekim havada süzülme -> yatağa konma + panik!
    let qx, qy, qz, rx = 0, ry = PI * 0.42, rz = 0;
    if (!havada && !kondu) {
      // Koşup suya basarak hızlanma (39.1 - 39.6)
      qx = lerp(-1.35, -0.45, kos);
      qy = 0 + Math.abs(sin(t * 16)) * 0.14;
      qz = 0.25;
      ry = PI * 0.45;
      rz = -0.12 * sin(t * 16);
    } else if (havada) {
      // Yavaş çekim epik sıçrama (39.6 - 40.38): sırtüstü/yüzüstü süzülür, dikenler dik!
      const u = ucus;
      qx = lerp(-0.45, yatakX, u);
      const ark = 4 * u * (1 - u);
      qy = lerp(0.15, suY + 0.42, u) + ark * 1.42;
      qz = lerp(0.25, yatakZ, u);
      rx = -lerp(0.2, 1.35, sin(u * PI * 0.85));
      ry = lerp(PI * 0.45, 0.18, u);
      rz = sin(u * PI) * 0.25;
    } else {
      // Yatağın üstünde! Önce sırtüstü/oturarak çöker, dikenleri batar, gözleri büyür!
      qx = yatakX + titre;
      qy = suY + 0.26 - cokme + geril * 0.22;
      qz = yatakZ + 0.05;
      rx = lerp(-0.65, -0.18, eo(40.38, 40.72, t));
      ry = lerp(0.18, 0.06, geril);
      rz = titre * 1.5;
    }

    q.position.set(qx, qy, qz);
    q.rotation.set(rx, ry, rz);

    // Gözler 40.5-40.98 arasında büyür!
    const gozBuy = 1 + 0.24 * geril;
    q.goz.forEach(g => g.scale.setScalar(gozBuy));

    q.poz(t, {
      agiz: kondu ? lerp(0.25, 0.92, geril) : (havada ? 0.72 : Math.max(ag, 0.3)),
      gul: kondu ? -1 : 1,
      kas: kondu ? -0.75 * geril : -0.2,
      kasY: havada ? 0.85 : lerp(0.4, 1.0, geril),
      dik: havada ? 0.92 : (kondu ? 1.0 : 0.25 + 0.3 * kos),
      bak: kondu ? [0, -0.65 * geril] : [0.3, -0.2],
      sag: havada ? [-2.2, 0.9, -0.2] : (kondu ? [-1.6, 0.85 + 0.15 * sin(t * 50) * geril, -0.4] : [-0.8 * sin(t * 16), 0.35, -0.6]),
      sol: havada ? [-2.2, 0.9, -0.2] : (kondu ? [-1.6, 0.85 - 0.15 * sin(t * 50) * geril, -0.4] : [0.8 * sin(t * 16), 0.35, -0.6]),
      bac: havada ? [-0.9, 0.7] : (kondu ? [-1.15, -1.05] : q.yuru(t * 16, 1.0)),
      kafa: kondu ? [0.22 * geril, 0, titre * 2] : [-0.15, 0, 0],
      esne: havada ? 0.16 : (kondu ? -0.18 * tepe(40.38, 40.6, t) + 0.08 * geril : 0)
    });

    // Kamera: oda içinde kalarak (x > -3.0, z < 8.5) sol-alttan dinamik takip -> Kürdan ve şişme yatak hep kadrajda!
    const camX = lerp(qx + 0.18, yatakX, ss(39.8, 40.42, t));
    const camY = kondu ? qy + 0.85 : lerp(1.38, qy + 0.72, ss(39.55, 40.05, t));
    const uz = lerp(6.1, 5.35, ss(40.25, 40.95, t));
    const yon = V(lerp(-0.18, -0.14, kk), lerp(0.16, 0.30, ss(40.2, 40.9, t)), 0.94);
    kadra(cam, V(camX, camY, 0.22), 540, 890, uz, yon, lerp(46, 43, geril));
  };

  // =========================================================================
  // 4) pat (40.98 – 42.6)
  // PAT! Beyaz parlama YOK; lastik parçaları saçılır, su sıçrar, Kürdan havada
  // bir an asılı kalıp suya OTURUR.
  // 41.6'dan sonra HER ŞEY DURGUN: su belinde, kameraya boş boş bakar,
  // TEK GÖZ KIRPAR. Kafasına bir lastik parçası konar!
  // =========================================================================
  const pat = (t, k, ag, cam) => {
    reset(t);
    // Göz ölçeğini sıfırla (atla'da büyütülmüştü)
    q.goz.forEach(g => g.scale.setScalar(1));

    const dt = Math.max(0, t - 40.98); // 0 .. 1.62
    const durgun = t >= 41.6;

    // 40.98 - 41.6 arası su dalgalı + sıçrama; 41.6'dan sonra su tamamen durgun!
    const suT = durgun ? 41.6 : t;
    const dalgaGuc = lerp(0.06, 0.004, ss(41.45, 41.65, t));
    w.set(suT, {
      y: 0.85,
      dalga: dalgaGuc,
      halka: dt < 0.72 ? [[0.45, 0.2, 1.1 * (1 - ss(0.45, 0.72, dt))]] : []
    });

    // Şişme yatak parçaları: 40.98'de PATLAR ve saçılır! (41.65'e kadar düşüp kaybolur)
    if (dt < 0.85) {
      sm.visible = true;
      sm.position.set(0.45, 1.05, 0.2);
      sm.parca(clamp(dt / 0.78), t);
    }

    // Sıçramalar: 40.98 patlama sıçraması + 41.40 Kürdan suya oturunca sıçrama!
    if (dt > 0.005 && dt < 0.62) {
      sc1.set(dt, V(0.45, 0.85, 0.2), 1.25);
    }
    if (t >= 41.36 && t < 41.95) {
      sc2.set(t - 41.36, V(0.45, 0.85, 0.2), 1.1 * (1 - ss(41.58, 41.88, t)));
    }

    // Kürdan:
    // 40.98 - 41.24: havada asılı kalır (çizgi film hang-time!)
    // 41.24 - 41.44: suya pat diye düşer ve oturur
    // 41.60 - 42.60: TAM HAREKETSİZLİK, boş bakış, TEK göz kırpma (42.08)!
    const dus = ss(41.22, 41.44, t);
    const oturY = 0.0; // ayaklar y=0, su y=0.85 tam belinde!
    const qY = t < 41.22
      ? 1.18 + sin(dt * 24) * 0.03
      : lerp(1.18, oturY, dus * dus);

    q.position.set(0.45, qY, 0.2);
    q.rotation.set(0, 0, 0);

    if (!durgun) {
      // Patlama + havada asılı kalma + suya düşüş
      const saskin = 1 - ss(41.42, 41.6, t);
      q.poz(t, {
        agiz: lerp(0.0, 0.88, saskin),
        gul: saskin > 0.3 ? -1 : 0.3,
        kas: -0.6 * saskin,
        kasY: 0.9 * saskin,
        dik: lerp(0.12, 1.0, saskin),
        bak: [0, -0.35 * saskin],
        sag: [lerp(0.05, -2.0, saskin), lerp(0.16, 0.85, saskin), lerp(-0.1, -0.3, saskin)],
        sol: [lerp(0.05, -2.0, saskin), lerp(0.16, 0.85, saskin), lerp(-0.1, -0.3, saskin)],
        bac: saskin > 0.2 ? [-0.8 * saskin, 0.6 * saskin] : [0, 0],
        kafa: [0, 0, 0],
        esne: -0.10 * tepe(41.4, 41.58, t)
      });
    } else {
      // 41.6'dan sonra TAM HAREKETSİZLİK!
      // Sabit tFreeze=0.5 vererek nefes/fular/otomatik kırpmayı SIFIRLIYORUZ!
      const tekKirp = Math.max(0, 1 - Math.abs(t - 42.08) / 0.065);
      q.poz(0.5, {
        agiz: 0,
        gul: 0.3,       // dümdüz boş ifade
        kas: 0,
        kasY: 0,
        tek: 0,
        kapak: tekKirp, // YALNIZ 42.08'de tek göz kırpma!
        bak: [0, 0],    // tam kameraya boş bakış
        dik: 0.12,
        sag: [0.05, 0.16, -0.1],
        sol: [0.05, 0.16, -0.1],
        bac: [0, 0],
        kafa: [0, 0, 0],
        egil: 0,
        esne: 0,
        disli: 0.8      // dişli göz bile donmuş!
      });
      // q.poz'daki nefes/otomatik kırpma artıklarını tam kilitle
      q.govde.scale.set(1, 1, 1);
    }

    // Kafasına tek bir pembe lastik parçası süzülüp konar (41.38 -> 41.72, sonra dikenlerin üstünde NET görünür!)
    if (t >= 41.38) {
      kafaParca.visible = true;
      const inis = ss(41.38, 41.72, t);
      const sallan = (1 - inis) * sin(t * 9) * 0.24;
      kafaParca.position.set(
        0.45 + 0.06 + sallan,
        lerp(3.25, 2.38, inis),
        0.2 + 0.38
      );
      kafaParca.rotation.set(
        lerp(0.95, 0.52, inis),
        lerp(1.4, 0.25, inis),
        lerp(-0.6, -0.22, inis) + sallan * 0.8
      );
      kafaParca.scale.setScalar(1.38);
    }

    // Kamera: 41.2-41.5 arası gözler y 450-900 arasında kalır ('PAT!' yazısı y 950-1230),
    // 41.6'dan sonra tam cepheden yakın ve TAŞ GİBİ SABİT!
    const yaklas = eo(41.15, 41.6, t);
    const sars = !durgun ? sonen(dt, 45, 9) * 0.06 : 0;
    const uz = lerp(6.1, 4.75, yaklas);
    const yon = V(lerp(0.22, 0.0, yaklas), lerp(0.24, 0.08, yaklas), 1);
    const hedefY = lerp(qY + 1.42, 1.45, ss(41.44, 41.6, t));
    const hedefPy = lerp(690, 795, ss(41.52, 41.62, t));
    kadra(cam, V(0.45, hedefY + sars, 0.2), 540, hedefPy, uz, yon, lerp(46, 40, yaklas));
  };

  // =========================================================================
  // 5) bakis (42.6 – 44.7)
  // Yakın plan, dikenlerine bakar, bir dikeninde takılı lastik parçasını
  // iki parmağıyla/patisiyle alır, utangaç omuz silker.
  // =========================================================================
  const bakis = (t, k, ag, cam) => {
    reset(t);
    q.goz.forEach(g => g.scale.setScalar(1));
    const kk = clamp(k);

    const uzan = ss(42.75, 43.18, t);              // pati dikene uzanır
    const cek = geri(43.22, 43.68, t, 1.2);        // parçayı çekip çıkarır ve bakar
    const silk = geri(43.88, 44.28, t, 1.5);       // utangaç omuz silkme

    w.set(t, {y: 0.85, dalga: 0.025, halka: [[0.45, 0.2, 0.25]]});

    q.position.set(0.45, 0, 0.2);
    q.rotation.set(0, lerp(0.28, -0.04, clamp(silk)), 0);

    // Kafa önce dikenine (sağa/yukarı) bakar, sonra elindeki parçaya, sonra kameraya utangaç!
    const kafaY = lerp(lerp(-0.42, -0.18, clamp(cek)), 0.05, clamp(silk));
    const kafaX = lerp(lerp(-0.14, 0.14, clamp(cek)), 0.06, clamp(silk));
    const kafaZ = lerp(0.12, -0.18, clamp(silk));

    q.poz(t, {
      agiz: ag,
      gul: lerp(0.3, 0.72, clamp(silk)),
      kas: lerp(-0.35, -0.45, clamp(silk)),
      kasY: lerp(0.2, 0.55, clamp(silk)),
      kapak: 0.12 * clamp(silk),
      bak: [lerp(0.65, 0, clamp(silk)), lerp(0.25, 0.05, clamp(silk))],
      dik: lerp(0.22, 0.08, clamp(silk)),
      kafa: [kafaX, kafaY, kafaZ],
      egil: lerp(0.04, -0.04, clamp(silk)),
      esne: 0.06 * tepe(43.88, 44.22, t) - 0.04 * tepe(43.2, 43.45, t)
    });

    // Kafadaki pembe parça hâlâ tepede durur (pat sahnesinden süreklilik!)
    kafaParca.visible = true;
    q.updateMatrixWorld(true);
    const kpDunya = q.kafa.localToWorld(V(0.06, 0.84, 0.36));
    kafaParca.position.copy(kpDunya);
    kafaParca.quaternion.copy(q.kafa.getWorldQuaternion(new THREE.Quaternion()));
    kafaParca.rotateX(0.52);
    kafaParca.rotateZ(-0.22);
    kafaParca.scale.setScalar(1.3);

    // Dikende takılı turkuaz parça: sağ ön dikende net görünür -> pati çekip göz önüne getirir -> omuz silker
    const dikenYer = q.kafa.localToWorld(V(0.72, 0.34, 0.42));
    const elBakYer = q.govde.localToWorld(V(0.32, 1.18, 0.80));
    const elSilkYer = q.govde.localToWorld(V(0.58, 1.12, 0.45));

    const parcaPos = dikenYer.clone()
      .lerp(elBakYer, clamp(cek))
      .lerp(elSilkYer, clamp(silk));

    dikenParca.visible = true;
    dikenParca.position.copy(parcaPos);
    dikenParca.rotation.set(
      lerp(0.65, 0.35, clamp(cek)),
      lerp(0.35, 0.85, clamp(cek)),
      lerp(-0.45, 0.25, clamp(silk))
    );
    dikenParca.scale.setScalar(1.1);

    // Sol kol (ekranda sağ, i=1): dikene uzanır, parçayı gerçekten tutar, öne getirir, sonra omuz silker!
    const dinlen1 = q.govde.localToWorld(V(0.54, 0.72, 0.22));
    const el1Hedef = dinlen1.clone()
      .lerp(dikenYer, uzan)
      .lerp(elBakYer, clamp(cek))
      .lerp(elSilkYer, clamp(silk));
    kolHedef(1, el1Hedef, V(0.9, -0.3, -0.25));

    // Sağ kol (ekranda sol, i=0): başta rahat, 43.9'da utangaç omuz silkme için yana kalkar!
    const dinlen0 = q.govde.localToWorld(V(-0.52, 0.65, 0.18));
    const silk0 = q.govde.localToWorld(V(-0.62, 1.12, 0.45));
    kolHedef(0, dinlen0.clone().lerp(silk0, clamp(silk)), V(-0.9, -0.35, -0.2));

    // Kamera: yakın plan, soldan hafif çapraz (pat'tan farklı açı!); çene y <= 1090 px (altyazı üstünde!)
    const uz = lerp(5.15, 5.35, kk);
    const yon = V(lerp(-0.32, -0.06, kk), lerp(0.12, 0.08, kk), 0.95);
    kadra(cam, V(0.50, 1.46, 0.25), 540, 800, uz, yon, 40);
  };

  // =========================================================================
  // 6) soru (44.7 – 47.81)
  // Kameraya eğilir, patisiyle izleyiciyi gösterir, tek kaş kalkık;
  // arkasından ördek yüzerek gelir, 46.5'te ördeği alıp kafasına koyar ve el sallar!
  // =========================================================================
  const soru = (t, k, ag, cam) => {
    reset(t);
    q.goz.forEach(g => g.scale.setScalar(1));
    const kk = clamp(k);

    const goster = geri(44.8, 45.22, t, 1.7) * (1 - ss(46.05, 46.32, t)); // izleyiciyi gösterme
    const egilme = ss(44.75, 45.15, t) * (1 - ss(46.15, 46.48, t));
    const al = ss(45.92, 46.15, t);           // ördeğe uzanıp tutma
    const tasi = ss(46.15, 46.75, t);         // 46.15-46.75 arası sürekli yay çizerek kafaya kaldırma
    const salla = ss(46.82, 47.12, t);        // son anda canlı el sallama!

    // Ördek arkadan yüzerek Kürdan'ın sağ yanına gelir (44.7 -> 46.15)
    const ordYuz = ss(44.7, 46.15, t);
    const ordSuX = lerp(-2.05, -0.58, ordYuz);
    const ordSuZ = lerp(-1.25, 0.42, ordYuz);
    const ordSuY = w.yuk(ordSuX, ordSuZ, t) - 0.04;

    w.set(t, {
      y: 0.85,
      dalga: 0.04,
      halka: [[0.1, 0.35, 0.35], [ordSuX, ordSuZ, 0.45 * (1 - tasi)]]
    });

    q.position.set(0.1, 0, 0.35);
    q.rotation.set(0, lerp(-0.12, 0.08, salla), 0);

    const elSallaZ = sin(t * 15) * 0.25 * salla;
    // Ağız yalnız 'ag' değerine bağlı; ag=0 iken kapalı ve gülümser (gul: 1)
    q.poz(t, {
      agiz: ag,
      gul: 1,
      kas: -0.1,
      kasY: 0.35 + 0.35 * clamp(goster) + 0.35 * salla,
      tek: 0.95 * (1 - salla * 0.6),
      dik: 0.12 + 0.14 * tepe(46.2, 46.8, t),
      bak: [lerp(0, -0.35, al * (1 - tasi)), lerp(0, 0.25, salla)],
      kafa: [
        lerp(0.06, -0.06, egilme) + 0.04 * sin(t * 6) * salla,
        lerp(0.04, -0.25, al * (1 - tasi)) + 0.08 * sin(t * 5) * salla,
        lerp(0.08, -0.06, salla)
      ],
      egil: 0.12 * egilme - 0.05 * salla,
      esne: -0.06 * sonen(t - 46.75, 20, 8) + 0.04 * sin(t * 8) * salla
    });

    q.updateMatrixWorld(true);

    // bakis'tan süreklilik: pembe parça soru'nun başında hâlâ kafasında, 44.8-45.3 arası kayıp suya düşer
    if (t < 45.50) {
      kafaParca.visible = true;
      const kpBas = q.kafa.localToWorld(V(0.06, 0.84, 0.36));
      const u = clamp((t - 44.8) / 0.50);
      const bat = ss(45.30, 45.50, t);
      const kpPos = kpBas.clone();
      kpPos.x -= 0.42 * ss(0, 0.65, u);
      kpPos.z += 0.30 * ss(0, 0.50, u);
      kpPos.y = lerp(kpBas.y, 0.84, u * u) - 0.16 * bat;
      kafaParca.position.copy(kpPos);
      kafaParca.quaternion.copy(q.kafa.getWorldQuaternion(new THREE.Quaternion()));
      kafaParca.rotateX(0.52 + u * 2.1);
      kafaParca.rotateZ(-0.22 + u * 1.3);
      kafaParca.scale.setScalar(1.3 * (1 - 0.5 * bat));
      if (t >= 45.28 && t < 45.95) {
        sc1.set(t - 45.28, V(kpPos.x, 0.85, kpPos.z), 0.36);
      }
    }

    // bakis'tan süreklilik: eldeki mavi parça soru'nun başında elde, 44.76-45.22 arası bırakılıp suya düşer
    if (t < 45.40) {
      dikenParca.visible = true;
      const birakBas = q.govde.localToWorld(V(0.58, 1.06, 0.42));
      const v = clamp((t - 44.76) / 0.44);
      const batM = ss(45.20, 45.40, t);
      const dpPos = birakBas.clone();
      dpPos.x += 0.18 * v;
      dpPos.z += 0.14 * v;
      dpPos.y = lerp(birakBas.y, 0.84, v * v) - 0.14 * batM;
      dikenParca.position.copy(dpPos);
      dikenParca.rotation.set(0.35 + v * 2.4, 0.85 + v * 1.5, 0.25 - v * 1.2);
      dikenParca.scale.setScalar(1.1 * (1 - 0.5 * batM));
      if (t >= 45.18 && t < 45.80) {
        sc2.set(t - 45.18, V(dpPos.x, 0.85, dpPos.z), 0.28);
      }
    }

    const kafaUst = q.kafa.localToWorld(V(0, 0.76, 0.14));
    const ordSuPos = V(ordSuX, ordSuY, ordSuZ);

    // Ördek konumu: suda yüzer -> 46.15-46.75 arası patiyle yay çizerek kafaya konar -> küçük ezilme-zıplama!
    ord.visible = true;
    const ordPos = ordSuPos.clone().lerp(kafaUst, tasi);
    if (tasi > 0.001 && tasi < 0.999) {
      const yay = sin(tasi * PI);
      ordPos.x -= yay * 0.34;
      ordPos.y += yay * 0.48;
      ordPos.z += yay * 0.36;
    }
    // Konarken küçük ezilme-zıplama (46.75+)
    const konDt = Math.max(0, t - 46.75);
    const ezil = t >= 46.75 ? -Math.exp(-10 * konDt) * sin(konDt * 24) * 0.18 : 0;
    const ordSc = 1.08;
    ord.scale.set(ordSc * (1 - ezil * 0.45), ordSc * (1 + ezil), ordSc * (1 - ezil * 0.45));
    ordPos.y += ezil < 0 ? ezil * 0.12 : ezil * 0.32;
    ord.position.copy(ordPos);
    ord.rotation.set(
      0.06 * sin(t * 5) - sin(tasi * PI) * 0.18,
      lerp(0.85, 0.15 + 0.18 * sin(t * 6), tasi),
      0.08 * cos(t * 4.5) - sin(tasi * PI) * 0.22
    );

    // Sağ kol (ekranda sol, i=0): 45.92-46.15 ördeği kavrar, 46.15-46.75 yay boyunca kaldırıp kafaya kondurur, 46.80+ açılır!
    const din0 = q.govde.localToWorld(V(-0.55, 0.86, 0.22));
    const tutOrd = ordPos.clone().add(V(-0.12, -0.02, 0.06));
    const ac0 = q.govde.localToWorld(V(-0.68, 1.22 + 0.08 * sin(t * 10), 0.32));
    let el0 = din0.clone().lerp(tutOrd, al);
    if (t > 46.78) {
      el0 = tutOrd.clone().lerp(ac0, ss(46.78, 47.12, t));
    }
    kolHedef(0, el0, V(-0.95, -0.25, -0.15));

    // Sol kol (ekranda sağ, i=1): 44.7'de mavi parçayı bırakıp 44.8-46.1 izleyiciyi işaret eder -> 46.85+ el sallar
    const isaret = q.govde.localToWorld(V(0.68, 1.32 + 0.04 * sin(t * 10), 0.78));
    const elSalla = q.govde.localToWorld(V(0.82 + elSallaZ * 0.45, 1.46 + 0.06 * cos(t * 15) * salla, 0.26));
    const din1 = q.govde.localToWorld(V(0.58, 1.06, 0.42)).lerp(q.govde.localToWorld(V(0.55, 0.86, 0.24)), ss(44.75, 45.1, t));
    const el1 = din1.clone().lerp(isaret, clamp(goster)).lerp(elSalla, salla);
    kolHedef(1, el1, V(0.85, -0.25, -0.15));

    // Kamera: çene y <= 1090 px; 46.1'den sonra ördek kafasındayken ördeğin tepesi y >= 390 px ('SIRADAKİ VİDEO?' y 220-360)!
    const uzak = ss(45.75, 46.55, t);
    const uz = lerp(5.8, 7.35, uzak);
    const yon = V(lerp(0.32, 0.08, kk), lerp(0.18, 0.12, kk), 0.94);
    kadra(cam, V(0.06, lerp(1.46, 1.56, uzak), 0.35), 540, lerp(810, 865, uzak), uz, yon, 42);
  };

  // =========================================================================
  // 7) kapak (t, k, ag, cam) — VİDEO KAPAĞI TEK KARE!
  // Kürdan belinde su, sağdaki kırmızı kapının sarı kolunu İKİ PATİSİYLE çekiyor,
  // yüzü kameraya dönük, PANİK (gözler faltaşı, ağız açık, dikenler dik).
  // Kürdan'ın yüzü ve kol ekran y 620-1350 px arasında; üst (y<600) ve alt (y>1400) sade!
  // =========================================================================
  const kapak = (t, k, ag, cam) => {
    reset(t);
    q.goz.forEach(g => g.scale.setScalar(1.18)); // faltaşı gibi büyük gözler!

    // Kapı kapalı, sarı kol aşağı çekilmiş!
    od.kapi.ac(0);
    od.kapi.kol(0.45);

    // Su: belinde (y=0.85), temiz ve parlak turkuaz, alt kısım sade
    w.set(1.2, {y: 0.85, dalga: 0.025, halka: [[2.78, 0.28, 0.5]]});

    // Kürdan belinde su, kırmızı kapının solunda geriye asılıyor;
    // gövde kapıya dönük, iki kol sağa uzanıp sarı kolu kavrıyor, YÜZÜ KAMERAYA DÖNÜK!
    q.position.set(2.68, 0, 0.26);
    q.rotation.set(0, 0.65, 0.15); // geriye (-x) asılma + kapıya dönük gövde!

    q.poz(1.0, {
      agiz: 0.92,
      gul: -1,
      kas: -0.78,
      kasY: 1.0,
      tek: 0,
      kapak: 0,
      dik: 1.0,           // dikenler tamamen dik!
      bak: [-0.28, 0.04], // kameraya panik bakış
      kafa: [-0.04, -0.82, -0.14], // yüz tam kameraya dönük!
      egil: -0.12,
      esne: 0.04,
      gozlukY: 0.12
    });

    // Sarı kapı kolunun dünya konumunu al ve İKİ PATİYİ doğrudan kolun üstüne yerleştir!
    const kolMerkez = od.kapi.kolYeri(); // ~ (3.81, 1.38, 0.42)
    // İki pati birbirini kapatmadan sarı kolun üstünde ayrı ayrı net görünür!
    const solPatiHedef = kolMerkez.clone().add(V(-0.07, 0.06, -0.04));
    const sagPatiHedef = kolMerkez.clone().add(V(-0.03, -0.07, 0.07));
    kolHedef(0, solPatiHedef, V(-0.1, -0.55, -0.5));
    kolHedef(1, sagPatiHedef, V(0.1, -0.95, 0.4));

    // Kamera: odanın içinden sağdaki kırmızı kapıya ve Kürdan'a bakar (z < 8.5, y > 1.2).
    // Kürdan'ın yüzü ve sarı kol ekran y 620-1350 px arasında; üst (y<600) sade duvar/kapı, alt (y>1400) sade su!
    kadra(cam, V(3.04, 1.36, 0.34), 555, 1040, 6.75, V(-0.35, 0.11, 0.93), 42);
  };

  return {s, uyari, cikar, atla, pat, bakis, soru, kapak};
}
