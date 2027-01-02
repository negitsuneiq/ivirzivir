// s3.js — 14 Su Baskını: Kapı sahnesi (kapisahne: cekis, iceri, kesit, oklar, adam)
import {THREE, seed, rnd, clamp, lerp, ss, eo, cv, tex, V, std, mesh} from './lib.js';
import {kurdan} from './kurdan.js';
import {cizili, kadra, oda, su, sicrat} from './esya.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const LC = 0x14173a;

const parlak = (c, r = 0.4, o = {}) =>
  new THREE.MeshPhysicalMaterial({color: c, roughness: r, clearcoat: 0.35, clearcoatRoughness: 0.35, ...o});

// Yumuşak yaylı aşma (çizgi film hareketi)
const sonen = (dt, w = 16, d = 6) => (dt <= 0 ? 0 : Math.exp(-d * dt) * sin(w * dt));
const tepe = (a, b, x) => {
  const u = clamp((x - a) / (b - a));
  return sin(u * PI);
};

// ============ KESİT DOKULARI ============
function kesitDuvarTex() {
  return tex(cv(256, 256, g => {
    g.fillStyle = '#f3a17d';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(255,228,208,0.20)';
    for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 10, 256);
  }), true, [4, 2.5]);
}

function kesitZeminOnTex() {
  return tex(cv(1024, 512, g => {
    // Y ekseni: 0..512 => dünya y = 0 .. -3.2 (her 160 px = 1.0 birim)
    // 1) Üst parke / döşeme tahtası (0..26 px => ~0.16 birim)
    g.fillStyle = '#bd7b48';
    g.fillRect(0, 0, 1024, 28);
    g.fillStyle = '#a36334';
    for (let x = 0; x < 1024; x += 64) {
      g.fillRect(x, 0, 4, 28);
      g.fillStyle = 'rgba(255,225,188,0.16)';
      g.fillRect(x + 8, 5, 48, 5);
      g.fillStyle = '#a36334';
    }

    // 2) Döşeme altı kiriş kuşağı (28..88 px => ~0.38 birim): koyu boşluk + düzgün ahşap kirişler
    g.fillStyle = '#201d42';
    g.fillRect(0, 28, 1024, 62);
    // Yatay alt destek kirişi (ince sıcak ahşap şerit)
    g.fillStyle = '#8b532c';
    g.fillRect(0, 76, 1024, 14);
    g.fillStyle = '#a4683b';
    g.fillRect(0, 78, 1024, 4);

    // Düzgün aralıklı dikey ahşap kiriş kesitleri (her 128 px bir kiriş)
    for (let x = 22; x < 1024; x += 128) {
      const w = 52, y = 30, h = 46;
      g.fillStyle = '#a96c3d';
      g.fillRect(x, y, w, h);
      // İç ahşap halka/damar çizgisi
      g.strokeStyle = '#7c4824';
      g.lineWidth = 2.5;
      g.strokeRect(x + 7, y + 7, w - 14, h - 14);
      g.strokeStyle = 'rgba(255,220,178,0.22)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x + 12, y + 18); g.lineTo(x + w - 12, y + 18);
      g.moveTo(x + 12, y + 29); g.lineTo(x + w - 12, y + 29);
      g.stroke();
      // Lacivert kontur
      g.strokeStyle = '#14173a';
      g.lineWidth = 4;
      g.strokeRect(x, y, w, h);
    }

    // Kuşak ayırıcı lacivert çizgiler
    g.strokeStyle = '#14173a';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(0, 28); g.lineTo(1024, 28);
    g.moveTo(0, 90); g.lineTo(1024, 90);
    g.stroke();

    // 3) Alt bölüm (90..512 px): sade lacivert-mor tuğla dokusu
    g.fillStyle = '#1c193b'; // derz rengi
    g.fillRect(0, 90, 1024, 422);
    const tuglaRenk = ['#2d2858', '#332e62', '#282450', '#38326a', '#2f2a5c'];
    const rowH = 38;
    const brickW = 102.4; // 10 tuğla / 1024 px -> kusursuz tekrar!
    for (let r = 0; r < 12; r++) {
      const y = 94 + r * rowH;
      const off = (r % 2) * (brickW * 0.5);
      for (let c = -1; c <= 10; c++) {
        const bx = c * brickW + off;
        const idx = (r * 7 + c * 3 + 30) % tuglaRenk.length;
        g.fillStyle = tuglaRenk[idx];
        g.fillRect(bx + 3, y + 2, brickW - 6, rowH - 6);
        // Çok hafif üst kenar ışığı (sade kalsın, altyazıyla yarışmasın)
        g.fillStyle = 'rgba(170,158,235,0.07)';
        g.fillRect(bx + 6, y + 4, brickW - 12, 4);
      }
    }
  }), true, [2.5, 1]);
}

function kesitHaliTex() {
  return tex(cv(256, 256, g => {
    g.fillStyle = '#d8c5ea';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#b99fd4';
    g.lineWidth = 10;
    g.strokeRect(14, 14, 228, 228);
    g.strokeStyle = '#eee3fa';
    g.lineWidth = 4;
    g.strokeRect(28, 28, 200, 200);
  }), true, [1, 1]);
}

// ============ YANDAN KESİT KAPI + ODA/KORİDOR KURULUMU ============
// Kapı x=0'da ince dik levha (x: -0.06..+0.06, y: 0..3.4, z: -1.4..+0.75).
// SOLDA (x < -0.06): oda ve 0.85 birim su. SAĞDA (x > +0.06): kuru koridor + dayama çıtası!
function kesitSahneKur() {
  const g = new THREE.Group();

  const duvarMat = std(0xffffff, 0.86, 0, {map: kesitDuvarTex()});
  const lilaMat = std(0xd8c8ec, 0.86);
  const kremMat = parlak(0xfff2dc, 0.52);
  const zeminOnMat = std(0xffffff, 0.82, 0, {map: kesitZeminOnTex()});
  const parkeUstMat = std(0xb97a4b, 0.72);
  const korZemUstMat = std(0xc9b4d8, 0.84);
  const kapiMat = parlak(0xe2583e, 0.36);
  const kapiKenarMat = parlak(0xc7422a, 0.44);
  const kolMat = parlak(0xf7c948, 0.22, {metalness: 0.3, clearcoat: 0.85});
  const citaMat = parlak(0xd9b894, 0.48);

  const Z_BACK = -1.65;
  const Z_CUT = 0.75;
  const DEPTH = Z_CUT - Z_BACK; // 2.40
  const Z_MID = (Z_BACK + Z_CUT) * 0.5; // -0.45

  // ---- ARKA DUVARLAR (üst bölüm y 150-430 px sade kalsın diye sakin yüzey) ----
  // Sol: oda arka duvarı (şeftali-mercan)
  mesh(new THREE.BoxGeometry(8.0, 7.2, 0.2), duvarMat, [-4.0, 3.6, Z_BACK - 0.1], g).castShadow = false;
  // Sağ: koridor arka duvarı (soluk lila)
  mesh(new THREE.BoxGeometry(8.0, 7.2, 0.2), lilaMat, [4.0, 3.6, Z_BACK - 0.1], g).castShadow = false;

  // Süpürgelikler (arka duvar dibi)
  mesh(new THREE.BoxGeometry(7.9, 0.24, 0.05), kremMat, [-4.0, 0.12, Z_BACK + 0.025], g).castShadow = false;
  mesh(new THREE.BoxGeometry(7.9, 0.24, 0.05), kremMat, [4.0, 0.12, Z_BACK + 0.025], g).castShadow = false;
  // İnce bel çıtası (sadece oda tarafı, y=1.32)
  mesh(new THREE.BoxGeometry(7.9, 0.06, 0.03), kremMat, [-4.0, 1.32, Z_BACK + 0.015], g).castShadow = false;

  // ---- ZEMİN KESİTİ (y: -3.2 .. 0 — alt kenar asla boş kalmaz) ----
  // Sol zemin (oda, parke)
  const solZem = new THREE.Mesh(
    new THREE.BoxGeometry(8.0, 3.2, DEPTH),
    [zeminOnMat, zeminOnMat, parkeUstMat, zeminOnMat, zeminOnMat, zeminOnMat]
  );
  solZem.position.set(-4.0, -1.6, Z_MID);
  solZem.receiveShadow = true;
  g.add(solZem);

  // Sağ zemin (koridor, kuru)
  const sagZem = new THREE.Mesh(
    new THREE.BoxGeometry(8.0, 3.2, DEPTH),
    [zeminOnMat, zeminOnMat, korZemUstMat, zeminOnMat, zeminOnMat, zeminOnMat]
  );
  sagZem.position.set(4.0, -1.6, Z_MID);
  sagZem.receiveShadow = true;
  g.add(sagZem);

  // Zemin kesit ön çizgisi (lacivert çerçeve)
  mesh(new THREE.BoxGeometry(16.0, 0.030, 0.030), new THREE.MeshBasicMaterial({color: LC}), [0, 0.004, Z_CUT + 0.006], g).castShadow = false;

  // Kuru koridor halısı (x > 0.25, kuru olduğunu vurgular)
  const korHali = mesh(new THREE.BoxGeometry(3.2, 0.035, 1.75), std(0xffffff, 0.9, 0, {map: kesitHaliTex()}), [1.95, 0.018, Z_MID + 0.08], g);
  korHali.castShadow = false;

  // ---- KAPI ÜSTÜ DUVAR KESİTİ (x = -0.13..+0.13, y = 3.44..7.2) ----
  const ustDuvarMat = parlak(0xead2be, 0.72);
  cizili(new THREE.BoxGeometry(0.26, 3.8, DEPTH), ustDuvarMat, [0, 3.44 + 1.9, Z_MID], g, 0.014);
  // Kapı üst kasası
  cizili(new THREE.BoxGeometry(0.32, 0.12, DEPTH + 0.04), kremMat, [0, 3.44, Z_MID], g, 0.012);

  // ---- DAYAMA ÇITASI (KORİDOR TARAFINDA, SAĞDA: x > +0.06) ----
  // Kapı sağa (koridora) açılmasın diye koridor tarafında duran belirgin çıta!
  const citaG = new THREE.Group();
  g.add(citaG);
  // Üst dayama çıtası bloğu (kapının sağ üst köşesine dayanır)
  cizili(new THREE.BoxGeometry(0.085, 0.14, DEPTH - 0.06), citaMat, [0.105, 3.31, Z_MID], citaG, 0.01);
  // Arka/yan dikey dayama çıtası (kapının sağ yüzü boyunca uzanır, kesitte açıkça görülür)
  cizili(new THREE.BoxGeometry(0.08, 3.38, 0.14), citaMat, [0.102, 1.69, Z_BACK + 0.16], citaG, 0.01);
  // Ön alt ve üst küçük destek çıtası (kesit düzleminde de sağdaki çıkıntı net görünsün)
  cizili(new THREE.BoxGeometry(0.075, 3.38, 0.08), citaMat, [0.10, 1.69, Z_CUT - 0.06], citaG, 0.01);
  // Koridor tarafı kasa dikmesi (arka planda)
  cizili(new THREE.BoxGeometry(0.28, 3.42, 0.12), kremMat, [0.02, 1.71, Z_BACK + 0.06], citaG, 0.012);

  // ---- İNCE DİK LEVHA KAPI (x: -0.06 .. +0.06, y: 0 .. 3.38) ----
  const kapiG = new THREE.Group();
  g.add(kapiG);
  const kapiGeo = new THREE.BoxGeometry(0.12, 3.38, DEPTH - 0.16);
  const kapiMesh = cizili(kapiGeo, kapiMat, [0, 1.69, Z_MID - 0.02], kapiG, 0.016);
  // Ön kesit yüzeyi (kapı kalınlığını net gösteren hafif koyu şerit)
  mesh(new THREE.PlaneGeometry(0.105, 3.34), kapiKenarMat, [0, 1.69, Z_CUT - 0.095], kapiG).castShadow = false;
  // Kapı kolu (oda tarafı -x, y=1.34; hem kesit hem adam çekiminde Kürdan'ın tutacağı kol)
  const kolG = new THREE.Group();
  kolG.position.set(-0.06, 1.34, -0.05);
  kapiG.add(kolG);
  cizili(new THREE.BoxGeometry(0.03, 0.28, 0.11), parlak(0xe0a92b, 0.28, {metalness: 0.35}), [-0.015, -0.02, 0], kolG, 0.008);
  const kolSap = new THREE.Group();
  kolSap.position.set(-0.03, 0, 0);
  kolG.add(kolSap);
  cizili(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 12).rotateZ(PI / 2), kolMat, [-0.11, 0, 0], kolSap, 0.008);
  cizili(new THREE.CapsuleGeometry(0.038, 0.24, 6, 14).rotateX(PI / 2), kolMat, [-0.21, 0, 0.09], kolSap, 0.01);
  // Koridor tarafı kol (sağda)
  const sagKolG = new THREE.Group();
  kapiG.add(sagKolG);
  cizili(new THREE.CylinderGeometry(0.024, 0.024, 0.13, 12).rotateZ(PI / 2), kolMat, [0.125, 1.40, -0.05], sagKolG, 0.008);
  cizili(new THREE.CapsuleGeometry(0.032, 0.18, 6, 12).rotateX(PI / 2), kolMat, [0.18, 1.40, 0.04], sagKolG, 0.009);

  // ---- SOLDA SU KESİTİ (x: -7.95 .. -0.068, y: 0 .. 0.85) — KAPIYA ASLA GEÇMEZ! ----
  const SU_W = 7.88;
  const SU_X0 = -7.948;
  const SU_X1 = -0.068; // kapının sol yüzü -0.06, arada 0.008 güvenli boşluk
  const SU_CX = (SU_X0 + SU_X1) * 0.5;
  const SU_H = 0.85;

  const suG = new THREE.Group();
  g.add(suG);

  // Su üst yüzeyi (dalgalı)
  const ustGeo = new THREE.PlaneGeometry(SU_W, DEPTH - 0.06, 36, 10);
  ustGeo.rotateX(-PI / 2);
  const ustMat = new THREE.MeshPhysicalMaterial({
    color: 0x3adcf0,
    roughness: 0.06,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const ustMesh = new THREE.Mesh(ustGeo, ustMat);
  ustMesh.position.set(SU_CX, 0, Z_MID);
  ustMesh.renderOrder = 3;
  suG.add(ustMesh);

  // Su ön kesit yüzeyi (kamera +z'den baktığı saydam cam kesit, üst kenarı dalgalı!)
  const onGeo = new THREE.PlaneGeometry(SU_W, SU_H, 40, 4);
  const onMat = new THREE.MeshPhysicalMaterial({
    color: 0x1ebed4,
    roughness: 0.12,
    clearcoat: 0.8,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const onMesh = new THREE.Mesh(onGeo, onMat);
  onMesh.position.set(SU_CX, SU_H * 0.5, Z_CUT - 0.03);
  onMesh.renderOrder = 4;
  suG.add(onMesh);

  // Su içi derinlik hacmi (hafif turkuaz)
  const icMesh = new THREE.Mesh(
    new THREE.BoxGeometry(SU_W - 0.02, SU_H - 0.02, DEPTH - 0.1),
    new THREE.MeshStandardMaterial({color: 0x0d8da8, roughness: 0.3, transparent: true, opacity: 0.18, depthWrite: false})
  );
  icMesh.position.set(SU_CX, SU_H * 0.5 - 0.01, Z_MID);
  icMesh.renderOrder = 1;
  suG.add(icMesh);

  // Ön kesit üst köpük / su yüzeyi şeridi (parlak beyaz-turkuaz)
  const cizPts = [];
  for (let i = 0; i <= 40; i++) cizPts.push(V(lerp(SU_X0, SU_X1, i / 40), SU_H, Z_CUT - 0.015));
  const kopukGeo = new THREE.BufferGeometry().setFromPoints(cizPts);
  // Kalın köpük şeridi (Ribbon / thin quad strip)
  const seritGeo = new THREE.PlaneGeometry(SU_W, 0.045, 40, 1);
  const seritMesh = new THREE.Mesh(
    seritGeo,
    new THREE.MeshBasicMaterial({color: 0xdffcff, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false})
  );
  seritMesh.position.set(SU_CX, SU_H, Z_CUT - 0.012);
  seritMesh.renderOrder = 5;
  suG.add(seritMesh);

  // Kapı sol yüzüne dayanan su köpüğü çizgisi (dikey ince parlak hat)
  const kapiKopuk = new THREE.Mesh(
    new THREE.PlaneGeometry(0.035, SU_H),
    new THREE.MeshBasicMaterial({color: 0xc2f8ff, transparent: true, opacity: 0.55, depthWrite: false})
  );
  kapiKopuk.position.set(SU_X1 - 0.015, SU_H * 0.5, Z_CUT - 0.01);
  kapiKopuk.renderOrder = 5;
  suG.add(kapiKopuk);

  const ustPos = ustGeo.attributes.position;
  const onPos = onGeo.attributes.position;
  const serPos = seritGeo.attributes.position;

  const suDalga = (wx, wz, t, amp = 0.025) =>
    SU_H + amp * (0.6 * sin(wx * 2.1 + t * 2.6) + 0.4 * cos(wx * 3.8 - wz * 1.6 - t * 3.1));

  const setSu = (t, amp = 0.022) => {
    for (let i = 0; i < ustPos.count; i++) {
      const lx = ustPos.getX(i), lz = ustPos.getZ(i);
      ustPos.setY(i, suDalga(lx + SU_CX, lz + Z_MID, t, amp));
    }
    ustPos.needsUpdate = true;
    ustGeo.computeVertexNormals();

    for (let i = 0; i < onPos.count; i++) {
      const lx = onPos.getX(i);
      const row = Math.floor(i / 41); // 0 = top, 4 = bottom
      const frac = 1 - row / 4;
      const topY = suDalga(lx + SU_CX, Z_CUT - 0.03, t, amp);
      onPos.setY(i, frac * topY - SU_H * 0.5);
    }
    onPos.needsUpdate = true;

    for (let i = 0; i < serPos.count; i++) {
      const lx = serPos.getX(i);
      const isTop = i < 41;
      const topY = suDalga(lx + SU_CX, Z_CUT - 0.012, t, amp);
      serPos.setY(i, (topY - SU_H) + (isTop ? 0.022 : -0.022));
    }
    serPos.needsUpdate = true;
  };

  // ---- ÖLÇÜ ÇİZGİSİ (kesit 27.5'te belirir: y=0 .. y=0.85, kapının hemen solunda net!) ----
  const olcuG = new THREE.Group();
  olcuG.position.set(-0.26, 0, Z_CUT + 0.06);
  g.add(olcuG);
  const olcuMat = new THREE.MeshBasicMaterial({color: 0xffe85c});
  const olcuCizMat = new THREE.MeshBasicMaterial({color: LC});
  const cizEk = (geo, pos, rotZ = 0) => {
    const m = new THREE.Mesh(geo, olcuMat);
    m.position.set(...pos);
    m.rotation.z = rotZ;
    m.renderOrder = 10;
    const bg = new THREE.Mesh(geo, olcuCizMat);
    bg.scale.set(1.55, 1.08, 0.8);
    bg.position.set(pos[0], pos[1], pos[2] - 0.008);
    bg.rotation.z = rotZ;
    bg.renderOrder = 9;
    olcuG.add(bg, m);
    return m;
  };
  // Dikey gövde
  cizEk(new THREE.BoxGeometry(0.04, SU_H - 0.10, 0.016), [0, SU_H * 0.5, 0]);
  // Üst ve alt yatay tırnaklar
  cizEk(new THREE.BoxGeometry(0.28, 0.036, 0.016), [0, SU_H, 0]);
  cizEk(new THREE.BoxGeometry(0.28, 0.036, 0.016), [0, 0.018, 0]);
  // Üst ve alt ok uçları
  const okUcGeo = new THREE.ConeGeometry(0.075, 0.14, 3);
  cizEk(okUcGeo, [0, SU_H - 0.08, 0], 0);
  cizEk(okUcGeo, [0, 0.08, 0], PI);

  // ---- 6 HİDROSTATİK BASINÇ OKU (oklar: soldan sağa, derinle doğrusal büyür, ucu kapıya değer!) ----
  const oklarG = new THREE.Group();
  g.add(oklarG);
  const okList = [];
  const okMat = parlak(0xffe866, 0.25, {emissive: 0xffc824, emissiveIntensity: 0.28, clearcoat: 0.5});
  const okParlakMat = new THREE.MeshBasicMaterial({color: 0xfff8c8});

  const N_OK = 6;
  const KAPI_SOL_X = -0.068;
  for (let i = 0; i < N_OK; i++) {
    // i=0 en üstte (yüzeye yakın, en kısa), i=5 en altta (en uzun) — derinlikle TAM doğrusal!
    const y = 0.75 - i * 0.132; // 0.750, 0.618, 0.486, 0.354, 0.222, 0.090
    const derinlik = SU_H - y;  // 0.100, 0.232, 0.364, 0.496, 0.628, 0.760
    const uzunluk = derinlik * 1.24; // 0.124 .. 0.942 (TAM doğrusal, kadraja sığar!)

    const og = new THREE.Group();
    // Yerel orijin OKUN UCU (x=0 -> dünya x=KAPI_SOL_X)!
    // Gövde -x'ten 0'a doğru uzanır, böylece scale.x büyüdükçe uç HEP kapıya değer!
    og.position.set(KAPI_SOL_X, y, Z_CUT + 0.06);
    oklarG.add(og);

    const headLen = Math.min(0.145, uzunluk * 0.65);
    const shaftLen = Math.max(0.015, uzunluk - headLen);
    const shaftH = lerp(0.032, 0.052, i / (N_OK - 1));
    const headH = lerp(0.072, 0.102, i / (N_OK - 1));

    // Ok şekli (2D Extrude -> kusursuz tek parça çizgi film oku + lacivert dış çizgi!)
    const sh = new THREE.Shape();
    sh.moveTo(-uzunluk, -shaftH * 0.5);
    sh.lineTo(-headLen, -shaftH * 0.5);
    sh.lineTo(-headLen, -headH * 0.5);
    sh.lineTo(0, 0);
    sh.lineTo(-headLen, headH * 0.5);
    sh.lineTo(-headLen, shaftH * 0.5);
    sh.lineTo(-uzunluk, shaftH * 0.5);
    sh.closePath();

    const geo = new THREE.ExtrudeGeometry(sh, {
      depth: 0.045,
      bevelEnabled: true,
      bevelSize: 0.008,
      bevelThickness: 0.008,
      bevelSegments: 2
    });
    geo.translate(0, 0, -0.0225);
    cizili(geo, okMat, [0, 0, 0], og, 0.014);

    // Üst kenarda hafif beyaz parlaklık şeridi
    if (shaftLen > 0.08) {
      const hi = new THREE.Mesh(new THREE.BoxGeometry(shaftLen * 0.85, shaftH * 0.25, 0.01), okParlakMat);
      hi.position.set(-headLen - shaftLen * 0.5, shaftH * 0.22, 0.03);
      og.add(hi);
    }

    okList.push({g: og, y, uzunluk, idx: i});
  }

  // ---- GICIRTI / GERİLİM ÇİZGİLERİ (oklar 30.9'da kapı çıtaya dayandığında) ----
  const gicirtiG = new THREE.Group();
  gicirtiG.position.set(0.15, 0.55, Z_CUT + 0.06);
  g.add(gicirtiG);
  const gicMat = new THREE.MeshBasicMaterial({color: 0xffe45e});
  const gicCiz = [];
  for (let i = 0; i < 5; i++) {
    const a = -0.65 + i * 0.32;
    const m = cizili(new THREE.BoxGeometry(0.22, 0.038, 0.02), gicMat, [cos(a) * 0.22, sin(a) * 0.22, 0], gicirtiG, 0.008);
    m.rotation.z = a;
    gicCiz.push(m);
  }

  // ---- SU ADAM (adam: 3.15 birim boy, saydam mavi, iri yarı, iki nokta göz + sırıtma) ----
  const suAdam = suAdamKur();
  g.add(suAdam);

  setSu(0);
  return {
    g, kapiG, kolG, sagKolG, kolSap, citaG, suG, setSu, olcuG, oklarG, okList, gicirtiG, suAdam,
    Z_CUT, KAPI_SOL_X
  };
}

// ============ İRİ YARI, KOMİK "SU ADAM" (boy: 3.15 birim, y=0 taban, +Z'ye bakar) ============
function suAdamKur() {
  const root = new THREE.Group();
  const gv = root.gv = new THREE.Group();
  root.add(gv);

  // Saydam parlak turkuaz-mavi su malzemesi
  const suM = new THREE.MeshPhysicalMaterial({
    color: 0x26c6e0,
    roughness: 0.06,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.64,
    depthWrite: false
  });
  // İnce koyu-mavi dış kontur (çizgi film uyumu, su şeffaflığını bozmadan net okunur)
  const konturM = new THREE.MeshBasicMaterial({
    color: 0x0b5878,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.52,
    depthWrite: false
  });
  konturM.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * 0.026;');
  };
  konturM.customProgramCacheKey = () => 'suadam_kontur';

  const suParca = (geo, pos, par) => {
    const m = new THREE.Mesh(geo, suM);
    if (pos) m.position.set(...pos);
    m.renderOrder = 6;
    const o = new THREE.Mesh(geo, konturM);
    o.renderOrder = 5;
    m.add(o);
    par.add(m);
    return m;
  };

  const S = (r, a = 24, b = 18) => new THREE.SphereGeometry(r, a, b);

  // İç su kabarcıkları (su hissini güçlendirir)
  const kabM = new THREE.MeshBasicMaterial({color: 0xd8fcff, transparent: true, opacity: 0.72, depthWrite: false});

  // Bacaklar (kalın, sudan yükselir, taban y=0..1.15)
  for (const sx of [-1, 1]) {
    const bac = suParca(new THREE.CapsuleGeometry(0.24, 0.72, 8, 16), [sx * 0.30, 0.56, 0], gv);
    bac.rotation.z = sx * 0.06;
  }
  // Bel ve kalça (y=1.05..1.45)
  const bel = suParca(S(0.56), [0, 1.25, 0], gv);
  bel.scale.set(1.02, 0.78, 0.76);

  // İri yarı göğüs / omuzlar (geniş üçgen vücut! y=1.55..2.45)
  const gogus = suParca(S(0.70), [0, 1.98, 0.02], gv);
  gogus.scale.set(1.12, 0.96, 0.68);
  // İri omuz topları
  for (const sx of [-1, 1]) {
    const om = suParca(S(0.32), [sx * 0.66, 2.28, 0], gv);
    om.scale.set(1.05, 0.92, 0.88);
  }

  // Gövde içi parıltı kabarcıkları
  for (const [bx, by, bz, br] of [[-0.25, 1.85, 0.25, 0.08], [0.32, 2.15, 0.18, 0.06], [0.1, 1.45, 0.22, 0.09], [-0.38, 2.28, 0.14, 0.05]]) {
    const k = new THREE.Mesh(S(br, 10, 8), kabM);
    k.position.set(bx, by, bz);
    k.renderOrder = 7;
    gv.add(k);
  }

  // Kafa (tepesi y ≈ 3.15!)
  const kafa = root.kafa = new THREE.Group();
  kafa.position.set(0, 2.74, 0.04);
  gv.add(kafa);
  const bas = suParca(S(0.41), [0, 0, 0], kafa);
  bas.scale.set(1.02, 1.0, 0.92);
  // Tepede komik küçük su damlası perçemi
  const per = suParca(S(0.14), [0.06, 0.40, 0.04], kafa);
  per.scale.set(0.85, 1.25, 0.85);
  per.rotation.z = -0.35;

  // YÜZ: YALNIZ İKİ NOKTA GÖZ VE SIRITMA!
  const yuzM = new THREE.MeshBasicMaterial({color: LC});
  for (const sx of [-1, 1]) {
    const goz = new THREE.Mesh(S(0.052, 14, 12), yuzM);
    goz.position.set(sx * 0.145, 0.06, 0.365);
    goz.scale.set(1, 1.15, 0.5);
    goz.renderOrder = 8;
    kafa.add(goz);
  }
  // Geniş keyifli sırıtma
  const siritGeo = new THREE.TubeGeometry(
    new THREE.QuadraticBezierCurve3(V(-0.18, -0.08, 0.34), V(0, -0.20, 0.39), V(0.18, -0.06, 0.34)),
    18, 0.028, 10
  );
  const sirit = new THREE.Mesh(siritGeo, yuzM);
  sirit.renderOrder = 8;
  kafa.add(sirit);

  // Kollar (kavuşturulabilir!)
  root.kol = [-1, 1].map(sx => {
    const kg = new THREE.Group();
    kg.position.set(sx * 0.68, 2.24, 0.02);
    gv.add(kg);
    suParca(new THREE.CapsuleGeometry(0.19, 0.46, 8, 14), [0, -0.26, 0], kg);
    const dir = kg.dir = new THREE.Group();
    dir.position.set(0, -0.52, 0);
    kg.add(dir);
    suParca(new THREE.CapsuleGeometry(0.17, 0.42, 8, 14), [0, -0.23, 0], dir);
    suParca(S(0.19), [0, -0.48, 0], dir);
    return kg;
  });

  // poz: kavustur (0..1 kolları göğüste kavuşturma), esne, kafa[x,y,z]
  root.poz = (t, p = {}) => {
    const f = {kavustur: 0, esne: 0, kafa: [0, 0, 0], ...p};
    const kv = clamp(f.kavustur);
    const e = f.esne + 0.018 * sin(t * 3.6);
    gv.scale.set(1 - e * 0.35, 1 + e, 1 - e * 0.35);
    kafa.rotation.set(f.kafa[0] + 0.03 * sin(t * 2.8), f.kafa[1], f.kafa[2]);

    // Kollar açıkken yanlarda rahat, kavustur=1 iken göğüste çapraz kavuşmuş!
    // Sol/sağ hafif ofsetli ki üst üste düzgün binsin
    root.kol[0].rotation.set(lerp(-0.18, -0.82, kv), lerp(0, 0.25, kv), lerp(-0.28, 0.48, kv));
    root.kol[0].dir.rotation.set(lerp(-0.25, -0.35, kv), 0, lerp(0.12, 1.52, kv));

    root.kol[1].rotation.set(lerp(-0.18, -0.95, kv), lerp(0, -0.25, kv), lerp(0.28, -0.48, kv));
    root.kol[1].dir.rotation.set(lerp(-0.25, -0.42, kv), 0, lerp(-0.12, -1.52, kv));
  };

  root.poz(0);
  return root;
}

// ============ HAYALET KAPI + SARI YELPAZE (iceri) ============
function hayaletKur() {
  const g = new THREE.Group();

  // Çeyrek daire sarı yelpaze (kapının odaya doğru açılacağı alan)
  // Menteşe: (4, 0, -0.765). Kapı kapalıyken +z yönünde (0..+1.53).
  // Odaya açılınca -x yönüne (-1.53..0) döner!
  const R = 1.53;
  const fanShape = new THREE.Shape();
  fanShape.moveTo(0, 0);
  // Shape 2D (x, y); rotateX(-PI/2) yapınca 2D +y -> 3D -z, 2D -y -> 3D +z!
  // Biz 3D'de (0, +z) ile (-x, 0) arasını istiyoruz -> 2D'de (0, -R) ile (-R, 0) arası -> açı -PI/2 .. -PI!
  for (let i = 0; i <= 28; i++) {
    const a = lerp(-PI * 0.5, -PI, i / 28);
    fanShape.lineTo(cos(a) * R, sin(a) * R);
  }
  fanShape.closePath();

  const fanGeo = new THREE.ShapeGeometry(fanShape);
  fanGeo.rotateX(-PI / 2);
  const fanMat = new THREE.MeshBasicMaterial({
    color: 0xffdf24,
    transparent: true,
    opacity: 0.56,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const fan = new THREE.Mesh(fanGeo, fanMat);
  fan.position.set(4.0, 0.90, -0.765);
  fan.renderOrder = 4;
  g.add(fan);

  // Yelpaze dış yay çizgisi (parlak sarı-beyaz)
  const yayPts = [];
  for (let i = 0; i <= 28; i++) {
    const a = lerp(0, PI * 0.5, i / 28); // 0 -> +z, PI/2 -> -x
    yayPts.push(V(4.0 - sin(a) * R, 0.92, -0.765 + cos(a) * R));
  }
  const yayGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(yayPts), 28, 0.032, 8, false);
  const yayMesh = new THREE.Mesh(yayGeo, new THREE.MeshBasicMaterial({color: 0xfff5a0, transparent: true, opacity: 0.92}));
  yayMesh.renderOrder = 5;
  g.add(yayMesh);

  // Yay üstünde içeri yönünü gösteren küçük ok başı
  const okBas = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.24, 4),
    new THREE.MeshBasicMaterial({color: 0xfff5a0})
  );
  okBas.position.set(4.0 - sin(PI * 0.42) * R, 0.93, -0.765 + cos(PI * 0.42) * R);
  okBas.rotation.set(0, 0, PI * 0.5);
  okBas.rotation.y = PI * 0.42;
  okBas.renderOrder = 5;
  g.add(okBas);

  // Yarı saydam "hayalet" kapı (menteşe (4, 0, -0.765), odaya doğru -x'e açılmaya kalkar)
  const hKapi = new THREE.Group();
  hKapi.position.set(4.0, 0, -0.765);
  g.add(hKapi);
  const hkMat = new THREE.MeshPhysicalMaterial({
    color: 0xffe46b,
    emissive: 0xffb824,
    emissiveIntensity: 0.35,
    roughness: 0.2,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const hkBox = new THREE.BoxGeometry(0.09, 3.4, 1.53);
  const hkMesh = new THREE.Mesh(hkBox, hkMat);
  hkMesh.position.set(0, 1.7, 1.53 / 2);
  hkMesh.renderOrder = 6;
  hKapi.add(hkMesh);
  // Hayalet kapı kenar çizgisi
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(hkBox),
    new THREE.LineBasicMaterial({color: 0xfff8c4, transparent: true, opacity: 0.95})
  );
  edges.position.copy(hkMesh.position);
  edges.renderOrder = 7;
  hKapi.add(edges);

  const ac = a => {
    // esya.js kapi.ac ile AYNI yön: negatif rotation.y -> +z'den -x'e (odaya içine!)
    hKapi.rotation.y = -clamp(a) * PI * 0.48;
  };

  return {g, fan, fanMat, hKapi, hkMat, ac};
}

// ============ KÜRDAN YÜZ KIZARIKLIĞI + TER DAMLALARI (cekis) ============
function kizarmaKur(q) {
  const g = new THREE.Group();
  q.kafa.add(g);

  // Kafa ana malzemesini yumuşakça kırmızıya kaydır (gözlüğün üstüne taşmaz!)
  const basMat = q.kafa.children[0].material;
  const bey = new THREE.Color(0xffffff);
  const kizRenk = new THREE.Color(0xff9c8e);

  // Gözlüğün altında kalan iki küçük pembe-kırmızı yanak kızarıklığı
  const kizMat = new THREE.MeshBasicMaterial({
    color: 0xff3b3b,
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const yanakGeo = new THREE.SphereGeometry(0.14, 14, 10);
  for (const sx of [-1, 1]) {
    const yk = new THREE.Mesh(yanakGeo, kizMat);
    yk.position.set(sx * 0.32, -0.22, 0.51);
    yk.scale.set(1.15, 0.72, 0.28);
    g.add(yk);
  }

  // Çizgi film ter damlaları
  const terMat = parlak(0x7beeff, 0.15, {clearcoat: 1});
  const terler = [];
  for (let i = 0; i < 4; i++) {
    const tg = new THREE.Group();
    const d = cizili(new THREE.ConeGeometry(0.045, 0.13, 10), terMat, [0, 0.04, 0], tg, 0.007);
    const alt = cizili(new THREE.SphereGeometry(0.045, 10, 8), terMat, [0, -0.02, 0], tg, 0.007);
    d.castShadow = alt.castShadow = false;
    g.add(tg);
    terler.push(tg);
  }

  const set = (guc, t) => {
    const v = clamp(guc);
    basMat.color.copy(bey).lerp(kizRenk, v * 0.82);
    g.visible = v > 0.01;
    kizMat.opacity = v * 0.36;
    for (let i = 0; i < terler.length; i++) {
      const f = ((t * 2.4 + i * 0.27) % 1);
      const sx = i % 2 ? 1 : -1;
      terler[i].visible = v > 0.2;
      terler[i].position.set(sx * (0.58 + f * 0.38), 0.35 + sin(f * PI) * 0.22 - f * 0.25, 0.28 + (i > 1 ? 0.12 : -0.08));
      terler[i].rotation.z = -sx * (0.6 + f * 0.9);
      const sc = sin(f * PI) * v;
      terler[i].scale.setScalar(Math.max(0.001, sc));
    }
  };
  set(0, 0);
  return {g, set};
}

// ============ ANA MODÜL: kapisahne ============
export function kapisahne(env) {
  const s = new THREE.Scene();

  // 1) ODA + SU + SIÇRAMA (cekis, iceri)
  const od = oda(s, env);
  const w = su(s);
  const sc = sicrat(s, 7);
  const hay = hayaletKur();
  s.add(hay.g);

  // 2) AYRI, TEMİZ YANDAN KESİT (kesit, oklar, adam)
  const kes = kesitSahneKur();
  s.add(kes.g);

  // 3) KÜRDAN (her iki dünyada paylaşılır)
  const q = kurdan();
  s.add(q);
  const kiz = kizarmaKur(q);

  // Ortak sahne sıfırlama (her kare baştan, deterministik)
  function modAyar(tip) {
    const odaMod = tip === 'oda';
    od.g.visible = odaMod;
    w.g.visible = odaMod;
    hay.g.visible = false;
    sc.set(0, V(0, 0.85, 0), 1);

    kes.g.visible = !odaMod;
    kes.olcuG.visible = false;
    kes.oklarG.visible = false;
    kes.gicirtiG.visible = false;
    kes.suAdam.visible = false;
    kes.kapiG.position.set(0, 0, 0);
    kes.kapiG.rotation.set(0, 0, 0);
    kes.kolG.visible = true;
    kes.sagKolG.visible = true;
    kes.kolSap.rotation.x = 0;

    od.kapi.ac(0);
    od.kapi.kol(0);

    q.visible = true;
    q.position.set(0, 0, 0);
    q.rotation.set(0, 0, 0);
    q.scale.setScalar(1);
    kiz.set(0, 0);

    s.background = new THREE.Color(odaMod ? 0x9bdaf5 : 0xe9c9be);
  }

  // =========================================================================
  // 1) cekis (21.4 – 23.6): Kürdan belinde su, sarı kolu iki patisiyle çeker.
  // 21.5 ilk asılma: kapı KIPIRDAMAZ, 21.5-22.8 donmuş gerginlik,
  // 22.8'den sonra bir ayağını kapıya dayar, geriye asılır, yüzü kızarır.
  // =========================================================================
  const cekis = (t, k, ag, cam) => {
    modAyar('oda');
    const kk = clamp(k);
    od.set(t);

    // Fazlar
    const tut = ss(21.40, 21.56, t);       // kola yapışma
    const ger = ss(21.52, 21.75, t);       // gerginlik başlar
    const ayak = eo(22.80, 23.08, t);      // 22.8'den sonra bir ayağını kapıya dayar!
    const tit = ger * sin(t * 58) * (0.014 + 0.012 * ayak);

    // Kapı HEP KAPALI, sadece kol aşağı iner
    od.kapi.ac(0);
    od.kapi.kol(lerp(0.25, 0.95, tut));

    // Su dalgası + Kürdan etrafında gergin halkalar
    w.set(t, {
      y: 0.85,
      dalga: 0.040,
      halka: [[3.15, 0.35, 0.45 + 0.45 * ayak]]
    });

    // Kürdan konumu: kapı menteşe tarafında durup öne-sağa (+x,+z) sarı kola uzanır!
    // 22.8'den sonra ayağını kapıya dayayıp (taban kapıya yaklaşır) gövdeyi geriye asılır (egil=-0.34),
    // böylece iki patisi sarı koldan HİÇ ayrılmaz ve yüzden tamamen ayrı, açıkta, büyük görünür!
    const qx = lerp(3.50, 3.60, ayak) + tit * 0.35;
    const qy = lerp(0.18, 0.28, ayak); // bel suda (y=0.85), 22.8'den sonra ayağını kapıya dayayıp asılır
    const qz = lerp(0.11, 0.17, ayak);
    q.position.set(qx, qy, qz);
    q.rotation.set(0, PI * 0.25, tit * 0.9);

    // İki kol ileri-sağa uzanıp sarı kolu (3.81, 1.35, 0.44) sıkıca ve açıkta tutar!
    // Gövde geriye eğildikçe (-0.34 rad) kolları ona göre öne (-2.00 -> -1.64) telafi ederek kolda kilitli tutarız!
    const kolX = lerp(-2.00, -1.64, ayak);
    const dirX = lerp(-0.10, -0.02, ayak);
    // 22.8'den sonra kapı tarafındaki ayağını (bac[1] = -1.62) kapıya dayayıp geriye asılır!
    const bac = [lerp(-0.08, 0.38, ayak), lerp(0.06, -1.62, ayak)];

    q.poz(t, {
      agiz: t > 22.80 ? Math.max(ag, 0.45) : 0,
      gul: -1,
      kas: 0.85 + 0.25 * ayak,
      kasY: -0.25,
      kapak: lerp(0.24, 0.36, ayak) * (t < 22.8 ? 1 : 0.72),
      bak: t < 22.8 ? [0.42, -0.10] : [0.22, -0.05],
      dik: 0.18 + 0.38 * ayak + 0.08 * sin(t * 40) * ger,
      sag: [kolX, -0.34, dirX],
      sol: [kolX, -0.26, dirX],
      bac,
      kafa: [lerp(-0.02, 0.14, ayak), lerp(-0.22, -0.28, ayak), tit * 1.4],
      egil: lerp(-0.04, -0.34, ayak),
      esne: -0.03 * ger + 0.04 * sin(t * 45) * ayak,
      gozlukY: 0.18 * ayak
    });

    kiz.set(ss(22.80, 23.25, t), t);

    // Kamera: +z sol-ön çaprazdan -> Kürdan'ın yüzü üç çeyrek (y~620-780 px),
    // sarı kol + iki pati yüzden ayrı, açıkta, büyük (y~860-960 px), kapı ve kasası okunur!
    const h = V(lerp(3.58, 3.55, kk), lerp(1.42, 1.40, kk), 0.28);
    const uz = lerp(4.75, 4.30, ss(0, 1, kk));
    const yon = V(lerp(-0.44, -0.38, kk), lerp(0.11, 0.09, kk), lerp(0.89, 0.92, kk));
    kadra(cam, h, 535, 865, uz, yon, 42);
  };

  // =========================================================================
  // 2) iceri (23.6 – 25.0): Yukarıdan çapraz: kapının önündeki suda çeyrek daire
  // sarı yelpaze; yarı saydam hayalet kapı açılmaya kalkar, suya çarpıp geri kapanır.
  // =========================================================================
  const iceri = (t, k, ag, cam) => {
    modAyar('oda');
    const kk = clamp(k);
    od.set(t);

    hay.g.visible = true;
    od.kapi.ac(0); // Gerçek kapı KAPALI!
    od.kapi.kol(0.35);

    // Hayalet kapı hareketi: 23.72-24.16 açılmaya kalkar -> suya çarpar -> 24.18-24.52 geri kapanır -> 24.6-24.95 ikinci küçük deneme
    let hAc = 0;
    if (t < 24.55) {
      const u1 = ss(23.68, 24.14, t);
      const u2 = ss(24.16, 24.52, t);
      hAc = 0.36 * u1 * (1 - u2);
    } else {
      const u3 = tepe(24.58, 24.96, t);
      hAc = 0.20 * u3;
    }
    hay.ac(hAc);
    hay.fanMat.opacity = 0.50 + 0.12 * sin(t * 7);

    // Suya çarpma anında zarif küçük sıçrama!
    const carp1 = t - 24.12;
    const carp2 = t - 24.76;
    if (carp1 >= 0 && carp1 < 0.65) {
      sc.set(carp1, V(3.38, 0.85, 0.52), 0.50);
    } else if (carp2 >= 0 && carp2 < 0.5) {
      sc.set(carp2, V(3.62, 0.85, 0.62), 0.36);
    }

    w.set(t, {
      y: 0.85,
      dalga: 0.042,
      halka: [
        [3.38, 0.52, carp1 >= 0 && carp1 < 0.9 ? 0.85 : 0.25],
        [1.95, -0.70, 0.30]
      ]
    });

    // Kürdan açılma yayının dışında (sol-arkada), başı tamamen kadrajda, sarı yelpaze ortada!
    q.position.set(2.05, 0, -0.72);
    q.rotation.set(0, PI * 0.28, 0);
    q.poz(t, {
      agiz: ag,
      gul: -0.4,
      kas: -0.45,
      kasY: 0.55,
      bak: [0.65, -0.25],
      dik: 0.16 + 0.22 * tepe(24.08, 24.38, t),
      sag: [-1.15, 0.35, -0.45],
      sol: [-0.45, 0.38, -0.65],
      kafa: [0.08, 0.16, 0.06 * sin(t * 5)],
      egil: 0.08
    });

    // Yukarıdan çapraz kamera: geri/sola alınmış -> Kürdan'ın başı kesilmez, sarı yelpaze tam ortada!
    const h = V(lerp(2.64, 2.58, kk), lerp(1.06, 1.00, kk), -0.20);
    const uz = lerp(7.95, 7.35, kk);
    const yon = V(lerp(-0.44, -0.36, kk), lerp(0.70, 0.65, kk), lerp(0.56, 0.67, kk));
    kadra(cam, h, 540, 825, uz, yon, 44);
  };

  // =========================================================================
  // 3) kesit (25.0 – 28.4): YANDAN KESİT (kamera +z'den bakar, kapı ortada ince dik levha).
  // SOLDA oda + 0.85 su, SAĞDA kuru koridor + çıta. Kürdan solda kola asılı.
  // 27.5'te su yüzeyinden zemine ince ölçü çizgisi belirir. Kamera alt yarıya yaklaşır.
  // =========================================================================
  const kesit = (t, k, ag, cam) => {
    modAyar('kesit');
    const kk = clamp(k);
    kes.setSu(t, 0.025);

    // 27.5'te ölçü çizgisi belirir (kapının hemen solunda, zoom'da bile tam görünür!)
    const olcuAc = eo(27.45, 27.82, t);
    kes.olcuG.visible = olcuAc > 0.01;
    kes.olcuG.scale.set(1, Math.max(0.001, olcuAc), 1);

    // Kapı kolu aşağı basılı
    kes.kolSap.rotation.x = 0.45;

    // Kürdan solda, belinde su (y=0.85), sağa (+x) kapıya dönük, iki eliyle sarı kola asılı!
    const cekSal = sin(t * 9.5) * 0.025;
    q.position.set(-0.77 + cekSal, 0.08, -0.04);
    q.rotation.set(0, PI * 0.46, 0.14 + cekSal * 1.2);
    q.poz(t, {
      agiz: ag,
      gul: -0.8,
      kas: 0.72,
      kasY: -0.15,
      bak: [0.25, 0.08],
      dik: 0.20 + 0.08 * sin(t * 14),
      sag: [-2.26, -0.10, -0.02],
      sol: [-2.26, -0.10, -0.02],
      bac: [-0.28, 0.22],
      kafa: [-0.06, -0.24, cekSal * 1.4],
      egil: -0.08,
      esne: -0.02 + 0.02 * sin(t * 9.5)
    });

    // Kamera +z'den bakar: kadraj yukarıda -> su yüzeyi y~720 px, zemin y~1080 px (altyazı üstünde!),
    // Kürdan'ın yüzü y 430-700 arasında!
    const zoom = ss(0.12, 0.95, kk);
    const h = V(lerp(-0.22, -0.28, zoom), 0.425, 0.45);
    const uz = lerp(6.60, 6.20, zoom);
    const yon = V(lerp(0.03, -0.02, zoom), lerp(0.04, 0.02, zoom), 1);
    kadra(cam, h, 540, 912, uz, yon, 40);
  };

  // =========================================================================
  // 4) oklar (28.4 – 31.45): Aynı kesit, kapının ALT yarısına yakın.
  // 6 ok sudan KAPIYA DOĞRU (soldan sağa), derinlikle TAM doğrusal, en alttaki her an en uzun.
  // Nabız bütün oklarda aynı anda ve aynı oranda atar. Su y~560 px, zemin y~1080 px.
  // =========================================================================
  const oklar = (t, k, ag, cam) => {
    modAyar('kesit');
    const kk = clamp(k);
    kes.setSu(t, 0.018);
    kes.kolG.visible = false;
    kes.sagKolG.visible = false;
    kes.oklarG.visible = true;
    q.visible = false; // Okların üstünü kapatmasın, odak tamamen basınç okları + kapı + kuru koridor!

    // 6 ok sırayla çıkar (28.44..29.35), nabız bütün oklarda AYNI ANDA ve AYNI ORANDA atar!
    const itme = ss(30.85, 31.02, t);
    const ortakNabiz = 0.055 * sin(t * 9.0) * ss(29.30, 29.60, t);
    const ortakItme = 0.065 * itme;
    for (const ok of kes.okList) {
      const t0 = 28.42 + ok.idx * 0.14;
      const ac = eo(t0, t0 + 0.22, t);
      const sx = Math.max(0.001, ac * (1 + ortakNabiz + ortakItme));
      ok.g.visible = ac > 0.01;
      ok.g.scale.set(sx, lerp(0.55, 1, ac), 1);
    }

    // 30.9'da kapı çıtaya gıcırdayıp titrer!
    const titGuc = ss(30.88, 30.96, t);
    if (titGuc > 0.01) {
      const sars = sin(t * 72) * 0.020 * titGuc;
      kes.kapiG.position.x = 0.018 * titGuc + sars;
      kes.kapiG.rotation.z = -0.008 * titGuc + sars * 0.5;
      kes.gicirtiG.visible = true;
      kes.gicirtiG.scale.setScalar(0.82 + 0.22 * sin(t * 40));
    }

    // Kapının alt yarısına yaklaş: su yüzeyi y~560 px, zemin y~1080 px, sağda kuru koridor net!
    const h = V(lerp(-0.34, -0.30, kk), 0.425, kes.Z_CUT);
    const uz = lerp(4.70, 4.45, ss(0, 1, kk));
    const yon = V(lerp(-0.02, 0.02, kk), 0.02, 1);
    kadra(cam, h, 540, 820, uz, yon, 38);
  };

  // =========================================================================
  // 5) adam (31.45 – 34.2): İri yarı, komik, saydam mavi "su adam" (3.15 birim,
  // iki nokta göz + sırıtma) ODA tarafında kapıya sırtını yaslar, 32.9'da kollarını
  // kavuşturur; Kürdan yanında kolu çekmeye çalışıp ona bıkkın bakar.
  // =========================================================================
  const adam = (t, k, ag, cam) => {
    modAyar('kesit');
    const kk = clamp(k);
    kes.setSu(t, 0.022);
    kes.kolG.visible = false; // Kapı kolu su adamın gövdesine saplanmasın (arkasında kalır)

    // Su adam: 31.45-32.10 sudan yükselir, kapıya (x=-0.06) sırtını yaslar — kapıdan sağa ASLA geçmez!
    const cik = eo(31.45, 32.08, t);
    const kav = eo(32.55, 32.95, t); // 32.9 "adam" -> kollarını kavuşturur!
    const asma = 0.05 * sonen(t - 32.92, 16, 6);

    kes.suAdam.visible = true;
    // Su adam oda tarafında, sırtı kapıya (x=-0.06) değecek biçimde yaslı, yüzü sola-kameraya dönük
    kes.suAdam.position.set(-0.47, lerp(-1.15, 0, cik), -0.18);
    kes.suAdam.rotation.set(0, -PI * 0.42, -0.06 * cik);
    kes.suAdam.scale.set(lerp(0.85, 1, cik), Math.max(0.05, cik), lerp(0.85, 1, cik));
    kes.suAdam.poz(t, {
      kavustur: clamp(kav + asma),
      esne: asma * 0.6,
      kafa: [0.06 * kav, lerp(0.24, 0.36, kav), -0.05 * kav]
    });

    // Kürdan solda: önce (31.45-32.65) kola uzanıp çekmeye çalışır,
    // sonra (32.75+) hafif geri çekilip dev su adama bıkkın bıkkın bakar!
    const bik = ss(32.65, 33.08, t);
    const cek = (1 - bik) * sin(t * 10) * 0.035;
    q.position.set(lerp(-1.86, -2.00, bik) + cek, 0, -0.08);
    q.rotation.set(0, lerp(PI * 0.44, PI * 0.22, bik), lerp(0.12, -0.04, bik));
    q.poz(t, {
      agiz: ag,
      gul: lerp(-0.7, 0.25, bik),
      kas: lerp(0.65, 0.30, bik),
      kasY: lerp(-0.1, -0.15, bik),
      tek: 0.85 * bik,
      kapak: lerp(0.15, 0.48, bik), // bıkkın yarı kapalı gözler!
      bak: [lerp(0.4, 0.85, bik), lerp(0.15, 0.62, bik)], // yukarı su adama yan bakış
      dik: 0.15 * (1 - bik),
      sag: [lerp(-1.95, -0.25, bik), lerp(-0.1, 0.32, bik), lerp(-0.15, -0.55, bik)],
      sol: [lerp(-1.95, -0.20, bik), lerp(-0.1, 0.32, bik), lerp(-0.15, -0.50, bik)],
      kafa: [lerp(-0.08, -0.26, bik), lerp(0.1, 0.34, bik), lerp(0, -0.12, bik)],
      egil: lerp(-0.06, 0.04, bik),
      gozlukY: 0.22 * bik
    });

    // Kamera: +z'den hafif sol-alttan, her iki yüz de y 450-1080 px (başlık altı, altyazı üstü)!
    const h = V(lerp(-0.74, -0.70, kk), lerp(1.56, 1.60, kk), 0);
    const uz = lerp(7.80, 7.30, ss(0, 1, kk));
    const yon = V(lerp(-0.14, -0.06, kk), lerp(0.05, 0.08, kk), 1);
    kadra(cam, h, 535, 845, uz, yon, 42);
  };

  // Etiket takılabilecek dünya noktaları (kurgu.js için opsiyonel yardımcı)
  const nokta = ad => {
    if (ad === 'su_olcu') return V(-0.26, 0.425, kes.Z_CUT + 0.06);
    if (ad === 'ok_orta') return V(-0.65, 0.44, kes.Z_CUT + 0.08);
    if (ad === 'cita') return V(0.12, 1.65, kes.Z_CUT);
    if (ad === 'su_adam') return V(-0.80, 2.75, 0);
    return od.kapi.kolYeri();
  };

  return {s, cekis, iceri, kesit, oklar, adam, nokta};
}
