// esya.js — 14 Su Baskını ortak sahne eşyaları ve yardımcılar (yazan: esya ajanı)
// Kullanım:
//   cizili(geo, mat, pos, par, kal=0.02)     : lacivert (0x14173a) dış çizgili mesh ekler
//   kadra(cam, hedefV3, px, py, uz, yon, fov): hedefV3'ü 1080x1920 ekranda (px,py) pikseline getirir
//   oda(s, env)                              : {g, kapi, set(t)} — şeftali duvarlı oda, pencere, sağda kapı, kuru koridor
//   kapi()                                   : Group — menteşe orijinde, +Z yönünde 1.53x3.4; k.ac(0..1), k.kol(0..1), k.kolYeri()
//   su(s, o)                                 : {set(t, {y=.85, dalga=.05, halka:[]}), yuk(x, z, t)} — parlak yarı saydam dalgalı su
//   silte()                                  : Group — 3.0x1.7x0.42 sünger şilte (üstü y=+0.21), m.egil(a)
//   yastik()                                 : Group — kürek gibi tutulabilen yastık (~0.9x0.55)
//   ordek()                                  : Group — sarı oyuncak ördek (~0.5)
//   terlik()                                 : Group — mercan ev terliği (~0.45)
//   kepkagit()                               : Group — kâğıt kaptan şapkası (q.kafa.add, tepede y~0.62)
//   boru()                                   : Group — patlak duvar borusu, b.set(t, guc)
//   sisme(o)                                 : Group — pembe-turkuaz şişme yatak (3x1.6x0.45), m.sis(0..1), m.parca(k, t)
//   sicrat(s, n=18)                          : {set(a, yer, guc=1)} — çizgi film su sıçraması (damla + halka)

import {THREE, seed, rnd, clamp, lerp, ss, eo, cv, tex, V, std, mesh} from './lib.js';
import {kurdan} from './kurdan.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const LC = 0x14173a;

// ============ DIŞ ÇİZGİ VE MALZEME YARDIMCILARI ============
const _cizCache = {};
function cizgiMat(kal = 0.02) {
  const k = typeof kal === 'number' ? kal.toFixed(4) : String(kal);
  if (_cizCache[k]) return _cizCache[k];
  const m = new THREE.MeshBasicMaterial({color: LC, side: THREE.BackSide});
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace(
      '#include <begin_vertex>',
      `vec3 transformed = position + normal * ${k};`
    );
  };
  m.customProgramCacheKey = () => 'esya_ciz_' + k;
  return (_cizCache[k] = m);
}

export function cizili(geo, mat, pos, par, kal = 0.02) {
  const q = mesh(geo, mat, pos, par);
  if (kal) {
    const o = new THREE.Mesh(geo, cizgiMat(kal));
    o.castShadow = false;
    o.receiveShadow = false;
    q.add(o);
  }
  return q;
}

const parlak = (c, r = 0.4, o = {}) =>
  new THREE.MeshPhysicalMaterial({color: c, roughness: r, clearcoat: 0.35, clearcoatRoughness: 0.35, ...o});

// ============ KAMERA KADRAJ YARDIMCISI ============
// hedefV3'ü 1080x1920 ekranda (px, py) pikseline getirir (py: üstten aşağı).
export function kadra(cam, hedefV3, px = 540, py = 760, uzaklik = 6, yon = V(0, 0.25, 1), fov = 42) {
  const H = Array.isArray(hedefV3) ? V(...hedefV3) : hedefV3.clone();
  const D = (Array.isArray(yon) ? V(...yon) : yon.clone()).normalize();
  cam.fov = fov;
  cam.up.set(0, 1, 0);
  cam.position.copy(H).addScaledVector(D, uzaklik);
  cam.lookAt(H);
  const ndcX = (px / 1080) * 2 - 1;
  const ndcY = 1 - (py / 1920) * 2;
  const tY = Math.tan((fov * PI) / 360);
  const tX = tY * (1080 / 1920);
  cam.rotateY(Math.atan(ndcX * tX));
  cam.rotateX(-Math.atan(ndcY * tY));
}

// ============ DOKU ÜRETİCİLERİ ============
let _duvarTex, _parkeTex, _haliTex, _tablo1Tex, _tablo2Tex, _silteYanTex, _silteUstTex, _yastikTex, _koridorHaliTex, _gokTex, _suBumpTex;

function getDuvarTex() {
  if (_duvarTex) return _duvarTex;
  _duvarTex = tex(cv(256, 256, g => {
    // Sıcak şeftali-mercan 0xf4a582 taban
    g.fillStyle = '#f29e79';
    g.fillRect(0, 0, 256, 256);
    // Zarif dikey duvar kağıdı şeritleri
    g.fillStyle = 'rgba(255,226,204,0.22)';
    for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 11, 256);
    // Minik sıcak baklava noktaları
    g.fillStyle = 'rgba(255,244,230,0.18)';
    for (let y = 16; y < 256; y += 32) {
      for (let x = 21; x < 256; x += 32) {
        g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill();
      }
    }
  }), true, [5, 2.5]);
  return _duvarTex;
}

function getParkeTex() {
  if (_parkeTex) return _parkeTex;
  _parkeTex = tex(cv(512, 512, g => {
    g.fillStyle = '#b97a4b';
    g.fillRect(0, 0, 512, 512);
    seed(33);
    const cols = ['#be7e4e', '#ad6e41', '#c78a58', '#a46539'];
    for (let r = 0; r < 8; r++) {
      const y = r * 64, off = (r % 2) * 128;
      for (let c = -1; c < 3; c++) {
        g.fillStyle = cols[Math.floor(rnd() * cols.length)];
        g.fillRect(c * 256 + off + 2, y + 2, 252, 60);
        // ahşap damar çizgileri
        g.fillStyle = 'rgba(92,48,22,0.12)';
        g.fillRect(c * 256 + off + 10, y + 18, 236, 4);
        g.fillRect(c * 256 + off + 24, y + 40, 210, 3);
        g.strokeStyle = 'rgba(85,46,20,0.35)';
        g.lineWidth = 2;
        g.strokeRect(c * 256 + off + 1, y + 1, 254, 62);
      }
    }
  }), true, [2.5, 2]);
  return _parkeTex;
}

function getHaliTex() {
  if (_haliTex) return _haliTex;
  _haliTex = tex(cv(512, 512, g => {
    g.fillStyle = '#f8e5be';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = '#df6848';
    g.lineWidth = 26;
    g.strokeRect(26, 26, 460, 460);
    g.strokeStyle = '#338c94';
    g.lineWidth = 10;
    g.strokeRect(56, 56, 400, 400);
    g.fillStyle = '#f2b838';
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const cx = 128 + i * 85, cy = 128 + j * 85;
        g.beginPath();
        g.moveTo(cx, cy - 18); g.lineTo(cx + 18, cy); g.lineTo(cx, cy + 18); g.lineTo(cx - 18, cy);
        g.closePath();
        g.fill();
      }
    }
  }));
  return _haliTex;
}

function getKoridorHaliTex() {
  if (_koridorHaliTex) return _koridorHaliTex;
  _koridorHaliTex = tex(cv(256, 256, g => {
    g.fillStyle = '#d4c3e8';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#a88cc9';
    g.lineWidth = 16;
    g.strokeRect(18, 18, 220, 220);
    g.fillStyle = 'rgba(255,255,255,0.24)';
    for (let y = 38; y < 220; y += 28) g.fillRect(36, y, 184, 8);
  }));
  return _koridorHaliTex;
}

function getGokTex() {
  if (_gokTex) return _gokTex;
  _gokTex = tex(cv(256, 256, g => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#5ec4f2');
    gr.addColorStop(0.62, '#a7e4fa');
    gr.addColorStop(0.8, '#e3f7e8');
    gr.addColorStop(1, '#79c97a');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    // Uzak yumuşak yeşil tepeler
    g.fillStyle = '#6ec274';
    g.beginPath(); g.arc(65, 258, 95, PI, 0); g.fill();
    g.fillStyle = '#5bb365';
    g.beginPath(); g.arc(190, 262, 105, PI, 0); g.fill();
    // Parlak sıcak güneş
    const sg = g.createRadialGradient(204, 48, 6, 204, 48, 42);
    sg.addColorStop(0, 'rgba(255,248,196,1)');
    sg.addColorStop(0.45, 'rgba(255,236,140,0.6)');
    sg.addColorStop(1, 'rgba(255,236,140,0)');
    g.fillStyle = sg;
    g.beginPath(); g.arc(204, 48, 42, 0, 7); g.fill();
  }));
  return _gokTex;
}

function getTablo1Tex() {
  if (_tablo1Tex) return _tablo1Tex;
  _tablo1Tex = tex(cv(256, 256, g => {
    g.fillStyle = '#fff9ec';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#9fe2f2';
    g.fillRect(16, 16, 224, 140);
    g.fillStyle = '#2ec4d6';
    g.fillRect(16, 156, 224, 84);
    g.fillStyle = '#ffd152';
    g.beginPath(); g.arc(190, 62, 26, 0, 7); g.fill();
    g.fillStyle = '#e2583e';
    g.beginPath(); g.moveTo(74, 158); g.lineTo(176, 158); g.lineTo(158, 188); g.lineTo(92, 188); g.closePath(); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(124, 72); g.lineTo(170, 150); g.lineTo(124, 150); g.closePath(); g.fill();
    g.fillStyle = '#f7c948';
    g.beginPath(); g.moveTo(118, 86); g.lineTo(84, 150); g.lineTo(118, 150); g.closePath(); g.fill();
    g.strokeStyle = '#14173a'; g.lineWidth = 5;
    g.strokeRect(16, 16, 224, 224);
  }));
  return _tablo1Tex;
}

function getTablo2Tex() {
  if (_tablo2Tex) return _tablo2Tex;
  _tablo2Tex = tex(cv(256, 256, g => {
    g.fillStyle = '#fff7e8';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#b4e6f5';
    g.fillRect(16, 16, 224, 224);
    g.fillStyle = '#ffffff';
    for (const [x, y, r] of [[75, 76, 22], [102, 68, 28], [130, 76, 22]]) {
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    g.fillStyle = '#7ec87e';
    g.beginPath(); g.arc(85, 255, 115, PI, 0); g.fill();
    g.fillStyle = '#5bb36b';
    g.beginPath(); g.arc(185, 260, 105, PI, 0); g.fill();
    g.fillStyle = '#ff7b6b';
    for (const [x, y] of [[60, 190], [115, 208], [178, 195], [208, 212]]) {
      g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill();
    }
    g.strokeStyle = '#14173a'; g.lineWidth = 5;
    g.strokeRect(16, 16, 224, 224);
  }));
  return _tablo2Tex;
}

function getSilteYanTex() {
  if (_silteYanTex) return _silteYanTex;
  _silteYanTex = tex(cv(256, 128, g => {
    g.fillStyle = '#fff9ee';
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#24306e';
    for (let x = 0; x < 256; x += 24) g.fillRect(x, 0, 10, 128);
    g.fillStyle = '#1b2254';
    g.fillRect(0, 0, 256, 10);
    g.fillRect(0, 118, 256, 10);
  }), true, [6, 1]);
  return _silteYanTex;
}

function getSilteUstTex() {
  if (_silteUstTex) return _silteUstTex;
  _silteUstTex = tex(cv(512, 256, g => {
    g.fillStyle = '#ffe08a';
    g.fillRect(0, 0, 512, 256);
    g.strokeStyle = 'rgba(205,155,60,0.42)';
    g.lineWidth = 3;
    for (let i = -256; i < 768; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
      g.beginPath(); g.moveTo(i, 256); g.lineTo(i + 256, 0); g.stroke();
    }
    for (let x = 64; x < 512; x += 64) {
      for (let y = 64; y < 256; y += 64) {
        g.fillStyle = 'rgba(186,132,42,0.48)';
        g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill();
      }
    }
    g.strokeStyle = '#24306e';
    g.lineWidth = 10;
    g.strokeRect(5, 5, 502, 246);
  }));
  return _silteUstTex;
}

function getYastikTex() {
  if (_yastikTex) return _yastikTex;
  _yastikTex = tex(cv(256, 256, g => {
    g.fillStyle = '#fff9f0';
    g.fillRect(0, 0, 256, 256);
    for (let y = 24; y < 256; y += 48) {
      for (let x = 24; x < 256; x += 48) {
        g.fillStyle = ((x + y) / 48) % 2 === 0 ? '#5ecbd9' : '#ffc94d';
        g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill();
      }
    }
    // kenar dikiş çerçevesi
    g.strokeStyle = '#3bb3c4';
    g.lineWidth = 10;
    g.strokeRect(10, 10, 236, 236);
  }));
  return _yastikTex;
}

function getSuBumpTex() {
  if (_suBumpTex) return _suBumpTex;
  _suBumpTex = tex(cv(256, 256, g => {
    g.fillStyle = '#808080';
    g.fillRect(0, 0, 256, 256);
    seed(55);
    for (let i = 0; i < 65; i++) {
      const x = rnd() * 256, y = rnd() * 256, r = 18 + rnd() * 28;
      const gr = g.createRadialGradient(x, y, 2, x, y, r);
      const hi = rnd() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)';
      gr.addColorStop(0, hi);
      gr.addColorStop(1, 'rgba(128,128,128,0)');
      g.fillStyle = gr;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  }), false, [3, 2.5]);
  return _suBumpTex;
}

// ============ KAPI ============
// 1.53 x 3.4 birim. Menteşe ekseni yerel orijinde (0,0,0), kapı +Z'ye uzanır (0..1.53).
// k.ac(0..1) odanın içine (-x) açar. k.kol(0..1) kolu indirir. k.kolYeri() oda tarafı kol dünya konumu.
export function kapi() {
  const k = new THREE.Group();
  const W = 1.53, H = 3.4, T = 0.09;
  const kMat = parlak(0xe2583e, 0.38);
  const panelMat = parlak(0xc7422a, 0.45);
  const kolMat = parlak(0xf7c948, 0.22, {metalness: 0.3, clearcoat: 0.8});
  const rozetMat = parlak(0xe0a92b, 0.28, {metalness: 0.35});

  // Ana kapı kanadı
  cizili(new THREE.BoxGeometry(T, H, W), kMat, [0, H / 2, W / 2], k, 0.018);

  // Ön (-x oda) ve arka (+x koridor) paneller + ince çerçeve
  for (const sx of [-1, 1]) {
    cizili(new THREE.BoxGeometry(0.024, 1.36, 1.04), panelMat, [sx * (T / 2 + 0.008), 2.42, W / 2], k, 0.01);
    cizili(new THREE.BoxGeometry(0.024, 1.10, 1.04), panelMat, [sx * (T / 2 + 0.008), 0.88, W / 2], k, 0.01);
  }

  // Menteşeler (oda tarafı, z=0 yakınında)
  const mentMat = std(0xd9b24c, 0.3, 0.55);
  for (const my of [0.55, 1.7, 2.85]) {
    cizili(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 12), mentMat, [-T / 2 - 0.015, my, 0.02], k, 0.008);
  }

  // Kapı kolu (oda ve koridor tarafı, y=1.40, z=1.30)
  const kolY = 1.40, kolZ = 1.30;
  const kolGruplari = [];
  let odaKolUc = null;
  for (const sx of [-1, 1]) {
    // uzun aynalık
    cizili(new THREE.BoxGeometry(0.022, 0.28, 0.11), rozetMat, [sx * (T / 2 + 0.012), kolY - 0.03, kolZ], k, 0.008);
    // döner kol grubu
    const kg = new THREE.Group();
    kg.position.set(sx * (T / 2 + 0.025), kolY, kolZ);
    k.add(kg);
    cizili(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 12).rotateZ(PI / 2), kolMat, [sx * 0.06, 0, 0], kg, 0.008);
    cizili(new THREE.CapsuleGeometry(0.032, 0.22, 6, 14).rotateX(PI / 2), kolMat, [sx * 0.115, 0, -0.11], kg, 0.01);
    if (sx < 0) {
      odaKolUc = new THREE.Object3D();
      odaKolUc.position.set(-0.12, 0, -0.11);
      kg.add(odaKolUc);
    }
    kolGruplari.push(kg);
  }

  k.ac = a => {
    k.rotation.y = -clamp(a) * PI * 0.48;
  };
  k.kol = a => {
    const ang = clamp(a) * 0.52;
    kolGruplari.forEach(kg => { kg.rotation.x = ang; });
  };
  k.kolYeri = () => {
    k.updateMatrixWorld(true);
    return odaKolUc.getWorldPosition(V());
  };

  k.ac(0);
  k.kol(0);
  return k;
}

// ============ ODA ============
// x: -4..4, z: -3.2..3.2 (kamera tarafı +z açık). Sağ duvarda (x=4, z=0) kapı, x>4 kuru koridor.
// Elektrikli hiçbir şey YOK! Işık pencereden gelir.
export function oda(s, env) {
  if (env) {
    s.environment = env;
    s.environmentIntensity = 0.48;
  }
  s.background = new THREE.Color(0x9bdaf5);

  const g = new THREE.Group();
  s.add(g);

  const WH = 9;
  const WT = 0.24;
  const duvarMat = std(0xffffff, 0.84, 0, {map: getDuvarTex()});
  const kremMat = parlak(0xfff3dc, 0.52);
  const ahsapMat = parlak(0xc27b44, 0.5);
  const koyuAhsapMat = parlak(0x8c5127, 0.56);
  const parkeMat = std(0xffffff, 0.68, 0, {map: getParkeTex()});

  // ---- ZEMİN ----
  const zemin = mesh(new THREE.BoxGeometry(8.2, 0.2, 12.6), parkeMat, [0, -0.1, 3], g);
  zemin.castShadow = false;

  // Odada su altında görünen sevimli dokuma halı
  const hali = mesh(new THREE.BoxGeometry(4.4, 0.025, 3.2), std(0xffffff, 0.9, 0, {map: getHaliTex()}), [-0.25, 0.013, 0.1], g);
  hali.castShadow = false;

  // ---- ARKA DUVAR (z = -3.2, pencereli) ----
  const arkaZ = -3.2 - WT / 2;
  mesh(new THREE.BoxGeometry(2.65, WH, WT), duvarMat, [-2.775, WH / 2, arkaZ], g);
  mesh(new THREE.BoxGeometry(2.65, WH, WT), duvarMat, [2.775, WH / 2, arkaZ], g);
  mesh(new THREE.BoxGeometry(2.9, 1.75, WT), duvarMat, [0, 0.875, arkaZ], g);
  mesh(new THREE.BoxGeometry(2.9, WH - 4.05, WT), duvarMat, [0, 4.05 + (WH - 4.05) / 2, arkaZ], g);

  // ---- SOL DUVAR (x = -4) ----
  mesh(new THREE.BoxGeometry(WT, WH, 12.6), duvarMat, [-4 - WT / 2, WH / 2, 3], g);

  // ---- SAĞ DUVAR (x = 4, kapı boşluğu: z -0.765 .. +0.765, y 0 .. 3.4) ----
  const sagX = 4 + WT / 2;
  mesh(new THREE.BoxGeometry(WT, WH, 2.535), duvarMat, [sagX, WH / 2, -3.3 + 2.535 / 2], g);
  mesh(new THREE.BoxGeometry(WT, WH, 8.535), duvarMat, [sagX, WH / 2, 0.765 + 8.535 / 2], g);
  mesh(new THREE.BoxGeometry(WT, WH - 3.4, 1.53), duvarMat, [sagX, 3.4 + (WH - 3.4) / 2, 0], g);

  // ---- ARKA DUVARDA ÜÇGEN KUMAŞ BAYRAK SÜSÜ (elektriksiz, sevimli oda detayı) ----
  const bayrakG = new THREE.Group();
  bayrakG.position.set(0, 4.48, -3.14);
  g.add(bayrakG);
  const ipPts = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    ipPts.push(V(lerp(-3.5, 3.5, u), -sin(u * PI) * 0.28, 0));
  }
  const ipGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ipPts), 16, 0.014, 6, false);
  mesh(ipGeo, std(0x6e472b, 0.8), [0, 0, 0], bayrakG).castShadow = false;
  const bayrakRenk = [0xf7c948, 0x3dc4d6, 0xee6c4d, 0xfff3d6, 0x7bc96f];
  const flShape = new THREE.Shape();
  flShape.moveTo(-0.14, 0); flShape.lineTo(0.14, 0); flShape.lineTo(0, -0.26); flShape.closePath();
  const flGeo = new THREE.ShapeGeometry(flShape);
  for (let i = 1; i <= 11; i++) {
    const u = i / 12;
    const fx = lerp(-3.5, 3.5, u);
    const fy = -sin(u * PI) * 0.28;
    const fm = mesh(flGeo, std(bayrakRenk[i % bayrakRenk.length], 0.75, 0, {side: THREE.DoubleSide}), [fx, fy, 0.01], bayrakG);
    fm.rotation.z = -cos(u * PI) * 0.12;
    fm.castShadow = false;
  }

  // ---- KREM SÜPÜRGELİK + DUVAR ÇITASI ----
  const supH = 0.24, supT = 0.05;
  mesh(new THREE.BoxGeometry(8.02, supH, supT), kremMat, [0, supH / 2, -3.2 + supT / 2], g);
  mesh(new THREE.BoxGeometry(supT, supH, 6.4), kremMat, [-4 + supT / 2, supH / 2, 0], g);
  mesh(new THREE.BoxGeometry(supT, supH, 2.43), kremMat, [4 - supT / 2, supH / 2, -3.2 + 2.43 / 2], g);
  mesh(new THREE.BoxGeometry(supT, supH, 2.43), kremMat, [4 - supT / 2, supH / 2, 0.77 + 2.43 / 2], g);
  // İnce krem bel çıtası (y=1.32, kapı boşluğunu atlar)
  const belH = 0.065, belT = 0.035;
  mesh(new THREE.BoxGeometry(8.0, belH, belT), kremMat, [0, 1.32, -3.2 + belT / 2], g).castShadow = false;
  mesh(new THREE.BoxGeometry(belT, belH, 6.4), kremMat, [-4 + belT / 2, 1.32, 0], g).castShadow = false;
  mesh(new THREE.BoxGeometry(belT, belH, 2.42), kremMat, [4 - belT / 2, 1.32, -3.2 + 2.42 / 2], g).castShadow = false;
  mesh(new THREE.BoxGeometry(belT, belH, 2.42), kremMat, [4 - belT / 2, 1.32, 0.77 + 2.42 / 2], g).castShadow = false;

  // ---- KAPI KASASI VE KORİDOR TARAFI DAYAMA ÇITASI ----
  const kasaMat = parlak(0xfff1dc, 0.45);
  const kasaT = 0.11;
  cizili(new THREE.BoxGeometry(WT + 0.08, kasaT, 1.53 + kasaT * 2), kasaMat, [sagX, 3.4 + kasaT / 2, 0], g, 0.014);
  for (const sz of [-1, 1]) {
    cizili(new THREE.BoxGeometry(WT + 0.08, 3.4, kasaT), kasaMat, [sagX, 1.7, sz * (0.765 + kasaT / 2)], g, 0.014);
  }
  // DAYAMA ÇITASI (KORİDOR TARAFINDA! x > 4 tarafında)
  const citaMat = parlak(0xd9b894, 0.5);
  for (const sz of [-1, 1]) {
    cizili(new THREE.BoxGeometry(0.05, 3.36, 0.055), citaMat, [4.075, 1.68, sz * 0.74], g, 0.008);
  }
  cizili(new THREE.BoxGeometry(0.05, 0.055, 1.53), citaMat, [4.075, 3.37, 0], g, 0.008);

  // Kapı nesnesi: menteşe x=4, y=0, z=-0.765
  const kp = kapi();
  kp.position.set(4, 0, -0.765);
  g.add(kp);

  // ---- KORİDOR (x > 4, SOLUK LİLA, KURU HALI) ----
  const lilaMat = std(0xd8c8ec, 0.85);
  const korZemin = mesh(new THREE.BoxGeometry(4.5, 0.2, 6.6), std(0xc9b4d8, 0.85), [6.25, -0.1, 0], g);
  korZemin.castShadow = false;
  const korHali = mesh(new THREE.BoxGeometry(3.4, 0.03, 2.2), std(0xffffff, 0.9, 0, {map: getKoridorHaliTex()}), [5.95, 0.015, 0], g);
  korHali.castShadow = false;
  mesh(new THREE.BoxGeometry(4.6, WH, WT), lilaMat, [6.3, WH / 2, arkaZ], g);
  mesh(new THREE.BoxGeometry(WT, WH, 6.6), lilaMat, [8.5, WH / 2, 0], g);
  mesh(new THREE.BoxGeometry(4.4, supH, supT), kremMat, [6.3, supH / 2, -3.2 + supT / 2], g);

  // ---- GÜNDÜZ PENCERESİ (arka duvarda x: -1.45..1.45, y: 1.75..4.05) ----
  const penG = new THREE.Group();
  penG.position.set(0, 2.9, -3.2);
  g.add(penG);
  const gok = mesh(new THREE.PlaneGeometry(5.6, 4.2), new THREE.MeshBasicMaterial({map: getGokTex()}), [0, 0.05, -0.78], penG);
  gok.castShadow = gok.receiveShadow = false;

  const bulutG = new THREE.Group();
  bulutG.position.set(0, 0.35, -0.6);
  penG.add(bulutG);
  const bulutMat = new THREE.MeshBasicMaterial({color: 0xffffff});
  for (const [bx, by, br] of [[-0.95, 0.14, 0.34], [-0.55, 0.28, 0.42], [-0.15, 0.14, 0.32], [0.75, -0.05, 0.28], [1.08, 0.08, 0.35]]) {
    const bm = mesh(new THREE.SphereGeometry(br, 14, 10), bulutMat, [bx, by, 0], bulutG);
    bm.scale.set(1.25, 0.72, 0.35);
    bm.castShadow = bm.receiveShadow = false;
  }

  // Pencere kasası & bölme çıtaları
  const pF = 0.11;
  cizili(new THREE.BoxGeometry(3.08, pF, 0.26), kremMat, [0, 1.15, -0.04], penG, 0.012);
  cizili(new THREE.BoxGeometry(3.24, 0.12, 0.38), kremMat, [0, -1.16, 0.03], penG, 0.012); // denizlik
  for (const sx of [-1, 1]) {
    cizili(new THREE.BoxGeometry(pF, 2.34, 0.26), kremMat, [sx * 1.48, 0, -0.04], penG, 0.012);
  }
  cizili(new THREE.BoxGeometry(0.075, 2.25, 0.12), kremMat, [0, 0, -0.04], penG, 0.01);
  cizili(new THREE.BoxGeometry(2.9, 0.075, 0.12), kremMat, [0, -0.05, -0.04], penG, 0.01);

  // Perde kornişi + ahşap uç topları + yumuşak bağlı perdeler
  cizili(new THREE.CylinderGeometry(0.032, 0.032, 3.72, 12).rotateZ(PI / 2), koyuAhsapMat, [0, 1.32, 0.14], penG, 0.008);
  for (const sx of [-1, 1]) {
    cizili(new THREE.SphereGeometry(0.068, 12, 10), koyuAhsapMat, [sx * 1.88, 1.32, 0.14], penG, 0.008);
  }
  const perdeMat = parlak(0xfff1c9, 0.8);
  const bagMat = parlak(0xe2583e, 0.6);
  for (const sx of [-1, 1]) {
    const pg = new THREE.Group();
    pg.position.set(sx * 1.54, 0.05, 0.14);
    penG.add(pg);
    // Üst kısım (hafif dışa doğru toplanır)
    for (let i = 0; i < 3; i++) {
      const k = cizili(new THREE.CylinderGeometry(0.11, 0.095, 1.45, 12), perdeMat, [sx * (i - 1) * 0.11, 0.55, (i % 2) * 0.035], pg, 0.007);
      k.rotation.z = sx * 0.08;
    }
    // Alt etek (bağ altından hafif açılır)
    for (let i = 0; i < 3; i++) {
      const k = cizili(new THREE.CylinderGeometry(0.09, 0.155, 1.15, 12), perdeMat, [sx * (i - 1) * 0.11 + sx * 0.05, -0.68, (i % 2) * 0.035], pg, 0.007);
      k.rotation.z = -sx * 0.06;
    }
    // Kırmızı-mercan bağlama kurdelesi
    cizili(new THREE.TorusGeometry(0.21, 0.035, 8, 16).rotateX(PI / 2), bagMat, [sx * 0.04, -0.14, 0.01], pg, 0.007);
  }

  // Pencere denizliğinde sevimli saksı bitki + küçük ahşap kuş
  const saksiG = new THREE.Group();
  saksiG.position.set(-0.98, -1.1, 0.1);
  penG.add(saksiG);
  cizili(new THREE.CylinderGeometry(0.14, 0.1, 0.22, 16), parlak(0xd96b43, 0.65), [0, 0.11, 0], saksiG, 0.009);
  const yaprakMat = parlak(0x4eb35a, 0.55);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2;
    const yp = cizili(new THREE.SphereGeometry(0.1, 12, 10), yaprakMat, [cos(a) * 0.11, 0.28 + (i % 2) * 0.06, sin(a) * 0.11], saksiG, 0.008);
    yp.scale.set(0.7, 1.35, 0.7);
    yp.rotation.z = -cos(a) * 0.45;
    yp.rotation.x = sin(a) * 0.45;
  }

  // Pencere denizliğinde sağda minik yığılı kitaplar (saksıyı dengeler)
  cizili(new THREE.BoxGeometry(0.38, 0.075, 0.24), parlak(0x4c8ed9, 0.55), [0.95, -1.06, 0.08], penG, 0.007);
  cizili(new THREE.BoxGeometry(0.32, 0.07, 0.22), parlak(0xf7c948, 0.55), [0.94, -0.99, 0.08], penG, 0.007).rotation.y = 0.14;

  // ---- DUVAR ÇERÇEVELERİ ----
  const cerceve = (x, y, z, ry, w, h, mapTex) => {
    const fg = new THREE.Group();
    fg.position.set(x, y, z);
    fg.rotation.y = ry;
    g.add(fg);
    cizili(new THREE.BoxGeometry(w + 0.13, h + 0.13, 0.065), koyuAhsapMat, [0, 0, 0], fg, 0.012);
    const pic = mesh(new THREE.PlaneGeometry(w, h), std(0xffffff, 0.58, 0, {map: mapTex}), [0, 0, 0.038], fg);
    pic.castShadow = false;
  };
  cerceve(-2.72, 2.98, -3.16, 0, 0.96, 0.96, getTablo1Tex());
  cerceve(2.72, 2.98, -3.16, 0, 0.9, 0.9, getTablo2Tex());

  // ---- ARKA DUVARDA AHŞAP RAF + KİTAPLAR + OYUNCAK YELKENLİ ----
  const rafG = new THREE.Group();
  rafG.position.set(2.72, 1.98, -3.0);
  g.add(rafG);
  cizili(new THREE.BoxGeometry(1.36, 0.08, 0.36), ahsapMat, [0, 0, 0], rafG, 0.01);
  // raf destekleri
  for (const sx of [-0.46, 0.46]) {
    cizili(new THREE.BoxGeometry(0.06, 0.22, 0.26), koyuAhsapMat, [sx, -0.14, -0.04], rafG, 0.008);
  }
  const kitapRenk = [0x4c8ed9, 0xf2c14e, 0xe85d52, 0x5ab878, 0x9b6bc7];
  let kx = -0.52;
  for (let i = 0; i < 5; i++) {
    const kh = 0.3 + (i % 3) * 0.07;
    cizili(new THREE.BoxGeometry(0.09, kh, 0.24), parlak(kitapRenk[i], 0.6), [kx, 0.04 + kh / 2, 0], rafG, 0.008);
    kx += 0.1;
  }
  const tekG = new THREE.Group();
  tekG.position.set(0.32, 0.04, 0);
  rafG.add(tekG);
  cizili(new THREE.BoxGeometry(0.32, 0.1, 0.14), parlak(0xe2583e, 0.45), [0, 0.05, 0], tekG, 0.008);
  cizili(new THREE.ConeGeometry(0.11, 0.28, 3), parlak(0xfff8e8, 0.7), [0.02, 0.23, 0], tekG, 0.007);

  // ---- SOL ARKA KÖŞEDE AHŞAP KİTAPLIK / KOMODİN ----
  const dolapG = new THREE.Group();
  dolapG.position.set(-3.45, 0, -2.1);
  g.add(dolapG);
  cizili(new THREE.BoxGeometry(0.84, 2.25, 1.38), ahsapMat, [0, 1.125, 0], dolapG, 0.016);
  for (const ry of [1.24, 1.78]) {
    cizili(new THREE.BoxGeometry(0.08, 0.4, 1.16), std(0x6e4120, 0.85), [0.4, ry, 0], dolapG, 0.008);
  }
  for (const cy of [0.32, 0.76]) {
    cizili(new THREE.BoxGeometry(0.05, 0.34, 1.14), parlak(0xd48e54, 0.5), [0.43, cy, 0], dolapG, 0.009);
    cizili(new THREE.SphereGeometry(0.045, 12, 10), parlak(0xf7c948, 0.35), [0.48, cy, 0], dolapG, 0.006);
  }
  for (let i = 0; i < 4; i++) {
    cizili(new THREE.BoxGeometry(0.24, 0.34 + (i % 2) * 0.08, 0.1), parlak(kitapRenk[(i + 2) % 5], 0.55), [0.05, 2.42, -0.35 + i * 0.13], dolapG, 0.008);
  }

  // ---- SAĞ DUVARDA AHŞAP ASKILIK + HAVLU (kapının yanında, elektriksiz) ----
  const askiG = new THREE.Group();
  askiG.position.set(3.96, 2.15, -1.65);
  g.add(askiG);
  cizili(new THREE.BoxGeometry(0.06, 0.16, 0.86), koyuAhsapMat, [0, 0, 0], askiG, 0.009);
  for (const az of [-0.28, 0, 0.28]) {
    cizili(new THREE.SphereGeometry(0.042, 10, 8), parlak(0xf7c948, 0.4), [-0.06, 0, az], askiG, 0.006);
  }
  // Askıda asılı yumuşak çizgili havlu
  cizili(new THREE.BoxGeometry(0.06, 0.58, 0.24), parlak(0x52c2cf, 0.78), [-0.08, -0.31, -0.28], askiG, 0.009);

  // ---- IŞIKLAR (TEK GÖLGELİ IŞIK, PENCEREDEN GELİR) ----
  const hemi = new THREE.HemisphereLight(0xfff4e0, 0x6ab8c7, 0.82);
  s.add(hemi);

  const gunes = new THREE.DirectionalLight(0xfff0d2, 2.25);
  gunes.position.set(-1.5, 6.2, 3.8);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(2048, 2048);
  gunes.shadow.camera.near = 0.5;
  gunes.shadow.camera.far = 22;
  gunes.shadow.camera.left = -6;
  gunes.shadow.camera.right = 7;
  gunes.shadow.camera.top = 6;
  gunes.shadow.camera.bottom = -4;
  gunes.shadow.bias = -0.0005;
  s.add(gunes);

  const penIsik = new THREE.DirectionalLight(0xdaf5ff, 0.65);
  penIsik.position.set(0.5, 4.2, -5.5);
  s.add(penIsik);

  const set = t => {
    bulutG.position.x = sin(t * 0.12) * 0.35;
  };
  set(0);

  return {g, kapi: kp, set};
}

// ============ SU ============
// Oda genişliğinde (-3.98..3.98, -3.18..3.18), duvar dışına ASLA taşmaz.
// Parlak turkuaz 0x2ec4d6, yarı saydam, köpüklü kenar, deterministik dalgalar.
export function su(s, o = {}) {
  const W = o.w ?? 7.96;
  const D = o.d ?? 12.18; // öne (kameraya) doğru z=9'a uzar, kuru zemin görünmesin
  const ox = o.x ?? 0;
  const oz = o.z ?? (o.d ? 0 : 2.91);

  const g = new THREE.Group();
  s.add(g);

  let _y = 0.85, _dalga = 0.05, _halka = [];
  const yuk = (x, z, t) => {
    let h = _y;
    if (_dalga > 0) {
      h += _dalga * (
        0.52 * sin(x * 1.45 + t * 2.2) * cos(z * 1.15 - t * 1.4) +
        0.30 * sin(x * 2.7 - z * 2.1 + t * 3.1) +
        0.18 * cos(z * 3.4 + t * 2.6)
      );
    }
    for (let i = 0; i < _halka.length; i++) {
      const [hx, hz, guc] = _halka[i];
      const dist = Math.hypot(x - hx, z - hz);
      h += guc * 0.11 * sin(dist * 7.5 - t * 6.5) * Math.exp(-dist * 0.85);
    }
    return h;
  };

  const segX = 34, segZ = 26;
  const ustGeo = new THREE.PlaneGeometry(W, D, segX, segZ);
  ustGeo.rotateX(-PI / 2);

  // Canlı parlak turkuaz + ışık kırılması (caustics) + köpüklü kenar dokusu
  const suTex = tex(cv(512, 512, ctx => {
    // Doygun canlı turkuaz taban (ACES tonlamasında tam parlak 0x2ec4d6 görünür)
    ctx.fillStyle = '#0896b5';
    ctx.fillRect(0, 0, 512, 512);

    // Derinlik ve pencere yansıması tonlaması
    const rad = ctx.createRadialGradient(256, 165, 20, 256, 240, 340);
    rad.addColorStop(0, 'rgba(135, 248, 255, 0.58)');
    rad.addColorStop(0.55, 'rgba(24, 184, 210, 0.20)');
    rad.addColorStop(1, 'rgba(6, 108, 138, 0.46)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, 512, 512);

    // Parlak su yüzeyi şeritleri (caustic / güneş ışıltısı)
    ctx.strokeStyle = 'rgba(235, 254, 255, 0.48)';
    ctx.lineWidth = 4.5;
    for (let y = 18; y < 512; y += 36) {
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 12) {
        const wy = y + sin(x * 0.04 + y * 0.07) * 11 + cos(x * 0.08 - y * 0.04) * 5;
        if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.30)';
    ctx.lineWidth = 2.5;
    for (let x = 28; x < 512; x += 48) {
      ctx.beginPath();
      for (let y = 0; y <= 512; y += 16) {
        const wx = x + cos(y * 0.045 + x * 0.05) * 12;
        if (y === 0) ctx.moveTo(wx, y); else ctx.lineTo(wx, y);
      }
      ctx.stroke();
    }

    // Duvar kenarlarında köpüklü kenar + minik köpük kabarcıkları
    const drawEdge = (x, y, w, h, gx0, gy0, gx1, gy1) => {
      const gr = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
      gr.addColorStop(0, 'rgba(255,255,255,0.98)');
      gr.addColorStop(0.26, 'rgba(224,254,255,0.75)');
      gr.addColorStop(0.62, 'rgba(110,235,248,0.22)');
      gr.addColorStop(1, 'rgba(8,150,181,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(x, y, w, h);
    };
    const e = 30;
    drawEdge(0, 0, 512, e, 0, 0, 0, e);
    drawEdge(0, 512 - e, 512, e, 0, 512, 0, 512 - e);
    drawEdge(0, 0, e, 512, 0, 0, e, 0);
    drawEdge(512 - e, 0, e, 512, 512, 0, 512 - e, 0);

    // Kenar boyunca yumuşak köpük kabarcıkları
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    for (let i = 10; i < 502; i += 22) {
      const r = 4 + (i % 3) * 2.2;
      ctx.beginPath(); ctx.arc(i, 10 + (i % 7), r, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(i, 502 - (i % 7), r, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(10 + (i % 7), i, r, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(502 - (i % 7), i, r, 0, 7); ctx.fill();
    }
  }));

  const bumpT = getSuBumpTex();
  const ustMat = new THREE.MeshPhysicalMaterial({
    color: 0x42ddf0,
    map: suTex,
    bumpMap: bumpT,
    bumpScale: 0.065,
    roughness: 0.03,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 1.0,
    ior: 1.333,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const ustMesh = new THREE.Mesh(ustGeo, ustMat);
  ustMesh.position.set(ox, 0, oz);
  ustMesh.receiveShadow = true;
  ustMesh.renderOrder = 2;
  g.add(ustMesh);

  // Su altı hacmi (canlı turkuaz derinlik, zemin ve bacaklar net görünür)
  const altMat = new THREE.MeshStandardMaterial({
    color: 0x0a839e,
    roughness: 0.25,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: THREE.FrontSide
  });
  const altMesh = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, 1, D - 0.02), altMat);
  altMesh.renderOrder = 1;
  g.add(altMesh);

  // Ön su kesiti üst çizgisi
  const kenarMat = new THREE.MeshBasicMaterial({color: 0xdafbff, transparent: true, opacity: 0.85});
  const onCizgi = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, 0.03), kenarMat);
  onCizgi.renderOrder = 3;
  g.add(onCizgi);

  const posAttr = ustGeo.attributes.position;
  const set = (t = 0, opts = {}) => {
    _y = opts.y ?? 0.85;
    _dalga = opts.dalga ?? 0.05;
    _halka = opts.halka || [];

    const visible = _y > 0.005;
    g.visible = visible;
    if (!visible) return;

    // Su yüzeyi mikro dalga dokusunu deterministik kaydır
    bumpT.offset.set((t * 0.06) % 1, (t * 0.04) % 1);

    for (let i = 0; i < posAttr.count; i++) {
      const lx = posAttr.getX(i);
      const lz = posAttr.getZ(i);
      posAttr.setY(i, yuk(lx + ox, lz + oz, t));
    }
    posAttr.needsUpdate = true;
    ustGeo.computeVertexNormals();

    altMesh.scale.set(1, Math.max(0.01, _y - 0.01), 1);
    altMesh.position.set(ox, _y * 0.5 - 0.005, oz);
    onCizgi.position.set(ox, _y, oz + D / 2 - 0.016);
  };

  set(0);
  return {g, set, yuk};
}

// ============ SÜNGER ŞİLTE ============
// 3.0 x 1.7 x 0.42 birim, merkez orijinde, üstü y = +0.21. m.egil(a) ortadan bükülme.
export function silte() {
  const m = new THREE.Group();
  const W = 3.0, H = 0.42, D = 1.7;

  const geo = new THREE.BoxGeometry(W, H, D, 24, 4, 12);
  const pos = geo.attributes.position;
  const base = new Float32Array(pos.array.length);

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const nx = Math.abs(x) / (W / 2);
    const ny = Math.abs(y) / (H / 2);
    const nz = Math.abs(z) / (D / 2);
    const edge = Math.max(0, nx * nx + nz * nz - 1.35);
    if (edge > 0) {
      const f = 1 - edge * 0.055;
      x *= f;
      z *= f;
    }
    const rim = ss(0.75, 1.0, Math.max(nx, nz));
    y *= 1 - rim * 0.14 * ny;
    pos.setXYZ(i, x, y, z);
    base[i * 3] = x;
    base[i * 3 + 1] = y;
    base[i * 3 + 2] = z;
  }
  geo.computeVertexNormals();

  const yanMat = parlak(0xffffff, 0.72, {map: getSilteYanTex(), clearcoat: 0.1});
  const ustMat = parlak(0xffffff, 0.78, {map: getSilteUstTex(), clearcoat: 0.1});
  const altMat = parlak(0xf2cf72, 0.85, {clearcoat: 0.05});
  const mats = [yanMat, yanMat, ustMat, altMat, yanMat, yanMat];

  const body = new THREE.Mesh(geo, mats);
  body.castShadow = true;
  body.receiveShadow = true;
  const outline = new THREE.Mesh(geo, cizgiMat(0.022));
  body.add(outline);
  m.add(body);

  m.egil = a => {
    const k = clamp(a, -1.5, 1.5);
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3];
      const by = base[i * 3 + 1];
      const bz = base[i * 3 + 2];
      const u = bx / (W / 2);
      const bendY = k * 0.55 * (u * u - 0.35);
      const shrinkX = 1 - Math.abs(k) * 0.1 * u * u;
      pos.setXYZ(i, bx * shrinkX, by + bendY, bz);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };

  return m;
}

// ============ YASTIK ============
// Kürek gibi tutulabilen, ~0.9 x 0.55
export function yastik() {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.5, 24, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const sx = Math.sign(x), sy = Math.sign(y), sz = Math.sign(z);
    const ax = Math.pow(Math.abs(x) * 2, 0.78) * 0.45 * sx;
    const ay = Math.pow(Math.abs(y) * 2, 0.8) * 0.275 * sy;
    const az = Math.pow(Math.abs(z) * 2, 0.85) * 0.13 * sz;
    const corner = Math.abs(x * y) * 0.22;
    pos.setXYZ(i, ax * (1 + corner), ay * (1 + corner), az * (1 - corner * 0.7));
  }
  geo.computeVertexNormals();
  const mat = parlak(0xffffff, 0.68, {map: getYastikTex(), clearcoat: 0.12});
  cizili(geo, mat, [0, 0, 0], g, 0.016);
  return g;
}

// ============ SARI OYUNCAK ÖRDEK ============
// ~0.5 birim, sevimli sarı lastik ördek
export function ordek() {
  const g = new THREE.Group();
  const sari = parlak(0xffd428, 0.22, {clearcoat: 0.85, clearcoatRoughness: 0.18});
  const turuncu = parlak(0xff7728, 0.28, {clearcoat: 0.7});
  const siyah = parlak(LC, 0.15, {clearcoat: 1});
  const beyaz = new THREE.MeshBasicMaterial({color: 0xffffff});

  const gov = cizili(new THREE.SphereGeometry(0.21, 22, 16), sari, [0, 0.15, -0.02], g, 0.015);
  gov.scale.set(1.05, 0.82, 1.32);

  const kuy = cizili(new THREE.ConeGeometry(0.085, 0.18, 12), sari, [0, 0.24, -0.26], g, 0.012);
  kuy.rotation.x = -0.95;

  for (const sx of [-1, 1]) {
    const kn = cizili(new THREE.SphereGeometry(0.11, 14, 12), sari, [sx * 0.205, 0.17, -0.03], g, 0.01);
    kn.scale.set(0.45, 0.72, 1.25);
    kn.rotation.z = sx * 0.25;
  }

  cizili(new THREE.SphereGeometry(0.15, 20, 16), sari, [0, 0.36, 0.12], g, 0.014);

  const gaga = cizili(new THREE.SphereGeometry(0.085, 16, 12), turuncu, [0, 0.33, 0.275], g, 0.01);
  gaga.scale.set(1.1, 0.52, 1.15);

  for (const sx of [-1, 1]) {
    mesh(new THREE.SphereGeometry(0.032, 12, 10), siyah, [sx * 0.095, 0.4, 0.225], g).castShadow = false;
    mesh(new THREE.SphereGeometry(0.012, 8, 8), beyaz, [sx * 0.102, 0.412, 0.25], g).castShadow = false;
  }

  return g;
}

// ============ MERCAN TERLİK ============
// ~0.45 birim, mercan rengi ev terliği
export function terlik() {
  const g = new THREE.Group();
  const mercan = parlak(0xf26d5b, 0.52, {clearcoat: 0.15});
  const kremTaban = parlak(0xfff1d6, 0.65);

  const tabanGeo = new THREE.CapsuleGeometry(0.105, 0.24, 8, 16);
  tabanGeo.rotateX(PI / 2);
  const taban = cizili(tabanGeo, kremTaban, [0, 0.032, 0], g, 0.012);
  taban.scale.set(1.05, 0.32, 1.0);

  const bantGeo = new THREE.CylinderGeometry(0.105, 0.112, 0.2, 16, 1, false, 0, PI);
  bantGeo.rotateZ(PI / 2);
  bantGeo.rotateY(PI / 2);
  const bant = cizili(bantGeo, mercan, [0, 0.045, 0.055], g, 0.013);
  bant.scale.set(1.06, 1.15, 1.0);

  cizili(new THREE.SphereGeometry(0.036, 12, 10), parlak(0xffd275, 0.6), [0, 0.165, 0.07], g, 0.008);

  return g;
}

// ============ KÂĞIT KAPTAN ŞAPKASI ============
// Kürdan'ın kafasına q.kafa.add(kepkagit()); tepede y ~ 0.72 (dikenlerin üstünde temiz oturur)
export function kepkagit() {
  const g = new THREE.Group();
  g.position.set(0, 0.56, 0.24);
  g.rotation.x = -0.12;

  const kagitMat = parlak(0xfdfbf4, 0.68, {clearcoat: 0.08, side: THREE.DoubleSide});
  const lacivertMat = parlak(0x1f2b6c, 0.42);
  const altinMat = parlak(0xffbe24, 0.25, {metalness: 0.35});

  // Üçgen katlanmış kâğıt tepe (ön-arka eğimli)
  const shape = new THREE.Shape();
  shape.moveTo(-0.62, 0);
  shape.lineTo(0, 0.56);
  shape.lineTo(0.62, 0);
  shape.closePath();
  const ustGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2
  });
  ustGeo.translate(0, 0, -0.17);
  const up = ustGeo.attributes.position;
  for (let i = 0; i < up.count; i++) {
    const y = up.getY(i), z = up.getZ(i);
    const t = clamp(y / 0.56);
    up.setZ(i, z * lerp(1.0, 0.15, t));
  }
  ustGeo.computeVertexNormals();
  cizili(ustGeo, kagitMat, [0, 0.04, 0], g, 0.015);

  // Alt kıvrık kâğıt katlama şeridi
  cizili(new THREE.BoxGeometry(1.32, 0.2, 0.42), kagitMat, [0, 0.06, 0], g, 0.015);

  // Lacivert denizci şeridi (ön ve arka)
  for (const sz of [-1, 1]) {
    mesh(new THREE.BoxGeometry(1.28, 0.055, 0.02), lacivertMat, [0, 0.11, sz * 0.215], g).castShadow = false;
  }

  // Ön ortada altın kaptan yıldızı
  const yildiz = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.09 : 0.04;
    const a = (i / 10) * PI * 2 + PI / 2;
    if (i === 0) yildiz.moveTo(cos(a) * r, sin(a) * r);
    else yildiz.lineTo(cos(a) * r, sin(a) * r);
  }
  yildiz.closePath();
  cizili(new THREE.ExtrudeGeometry(yildiz, {depth: 0.024, bevelEnabled: false}), altinMat, [0, 0.31, 0.12], g, 0.009);

  return g;
}

// ============ PATLAK DUVAR BORUSU ============
// Yerel: flanş z=0 duvar yüzünde, boru +Z'ye çıkar, patlak uçtan yay çizerek su fışkırır.
export function boru() {
  const b = new THREE.Group();
  const metal = parlak(0x7c8ca3, 0.35, {metalness: 0.55});
  const koyuMetal = parlak(0x4b576b, 0.45, {metalness: 0.6});

  cizili(new THREE.CylinderGeometry(0.22, 0.24, 0.07, 18).rotateX(PI / 2), koyuMetal, [0, 0, 0.035], b, 0.012);
  cizili(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 16).rotateX(PI / 2), metal, [0, 0, 0.24], b, 0.013);
  cizili(new THREE.TorusGeometry(0.115, 0.028, 10, 18), koyuMetal, [0, 0, 0.45], b, 0.01);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2;
    const dis = cizili(new THREE.ConeGeometry(0.035, 0.095, 4), metal, [cos(a) * 0.11, sin(a) * 0.11, 0.49], b, 0.007);
    dis.rotation.x = PI / 2 + sin(a) * 0.45;
    dis.rotation.z = -cos(a) * 0.45;
  }

  const suMat = new THREE.MeshStandardMaterial({
    color: 0x35d6ed,
    roughness: 0.1,
    metalness: 0.05,
    transparent: true,
    opacity: 0.88
  });
  const kopukMat = new THREE.MeshBasicMaterial({color: 0xecfeff, transparent: true, opacity: 0.9});

  // Parabolik su yayı: 26 yoğun boğumlu akış
  const NSEG = 26;
  const segGeo = new THREE.SphereGeometry(0.078, 10, 8);
  const yayMesh = new THREE.InstancedMesh(segGeo, suMat, NSEG);
  yayMesh.frustumCulled = false;
  b.add(yayMesh);

  // Ağız köpük halkası + fışkıran damlalar
  const NDAMLA = 30;
  const damlaGeo = new THREE.SphereGeometry(0.042, 8, 8);
  const damlaMesh = new THREE.InstancedMesh(damlaGeo, kopukMat, NDAMLA);
  damlaMesh.frustumCulled = false;
  b.add(damlaMesh);

  seed(91);
  const damlaData = [];
  for (let i = 0; i < NDAMLA; i++) {
    damlaData.push({
      faz: rnd(),
      vx: (rnd() - 0.5) * 0.55,
      vy: 0.22 + rnd() * 0.58,
      vz: 1.45 + rnd() * 0.95,
      s: 0.55 + rnd() * 0.85
    });
  }

  const D = new THREE.Object3D();
  b.set = (t = 0, guc = 1) => {
    const g = clamp(guc, 0, 2);
    const vis = g > 0.02;
    yayMesh.visible = damlaMesh.visible = vis;
    if (!vis) return;

    const vz0 = 2.15 * g;
    const vy0 = 0.55 * g;
    const grav = 3.8;

    for (let i = 0; i < NSEG; i++) {
      const u = i / (NSEG - 1);
      const tau = u * 0.98;
      const z = 0.45 + vz0 * tau;
      const y = vy0 * tau - 0.5 * grav * tau * tau;
      const x = sin(t * 14 - u * 8) * 0.022 * u;
      const r = lerp(0.88, 1.5, u) * (0.92 + 0.12 * sin(t * 18 - i * 0.7)) * Math.min(1.2, g);
      D.position.set(x, y, z);
      D.scale.set(r, r * 0.9, r * 1.55);
      D.rotation.set(Math.atan2(-(vy0 - grav * tau), vz0), 0, 0);
      D.updateMatrix();
      yayMesh.setMatrixAt(i, D.matrix);
    }
    yayMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < NDAMLA; i++) {
      const d = damlaData[i];
      const tau = ((t * 1.45 + d.faz) % 1.0) * 1.05;
      const x = d.vx * tau * g;
      const y = d.vy * tau * g - 0.5 * grav * tau * tau;
      const z = 0.45 + d.vz * tau * g;
      const sc = d.s * (1 - tau * 0.45) * Math.min(1.2, g);
      D.position.set(x, y, z);
      D.scale.set(sc, sc * 0.85, sc * 1.55);
      D.rotation.set(0, 0, 0);
      D.updateMatrix();
      damlaMesh.setMatrixAt(i, D.matrix);
    }
    damlaMesh.instanceMatrix.needsUpdate = true;
  };

  b.set(0, 1);
  return b;
}

// ============ ŞİŞME YATAK ============
// Pembe-turkuaz boğumlu, 3.0 x 1.6 x 0.45.
// m.sis(0..1): buruşuktan dolgunaya. m.parca(k, t): patlayınca 24 yumuşak lastik parçası saçılır (k 0..1).
export function sisme(o = {}) {
  const m = new THREE.Group();
  const W = 3.0, D = 1.6;

  const anaGrup = new THREE.Group();
  m.add(anaGrup);

  const pembe = parlak(0xff6b9d, 0.22, {clearcoat: 0.9, clearcoatRoughness: 0.15});
  const turkuaz = parlak(0x2fd0dc, 0.22, {clearcoat: 0.9, clearcoatRoughness: 0.15});
  const beyaz = parlak(0xffffff, 0.3, {clearcoat: 0.6});

  const bogumlar = [];
  const N = 5;
  for (let i = 0; i < N; i++) {
    const zPos = lerp(-0.62, 0.62, i / (N - 1));
    const mat = i % 2 === 0 ? pembe : turkuaz;
    const geo = new THREE.CapsuleGeometry(0.185, W - 0.55, 8, 18);
    geo.rotateZ(PI / 2);
    const meshB = cizili(geo, mat, [0, 0, zPos], anaGrup, 0.017);
    meshB.scale.set(1, 1.15, 0.96);
    bogumlar.push({mesh: meshB, z0: zPos});
  }

  // Boğumları tek parça tutan esnek birleştirme tabanı (altta ince, şerit renklerini bozmaz!)
  const bagGeo = new THREE.BoxGeometry(W - 0.38, 0.065, D - 0.26, 10, 1, 5);
  const bagPos = bagGeo.attributes.position;
  const bagBase = new Float32Array(bagPos.array.length);
  bagBase.set(bagPos.array);
  const bagMesh = cizili(bagGeo, pembe, [0, -0.055, 0], anaGrup, 0.01);

  // Baş yastığı rulosu
  const basGeo = new THREE.CapsuleGeometry(0.21, D - 0.48, 8, 18);
  basGeo.rotateX(PI / 2);
  const basYastik = cizili(basGeo, pembe, [-1.18, 0.08, 0], anaGrup, 0.018);

  // Şişirme supabı
  cizili(new THREE.CylinderGeometry(0.045, 0.055, 0.07, 12), beyaz, [1.26, 0.18, 0.48], anaGrup, 0.008);

  // 24 organik kıvrımlı yırtık lastik parçası
  const NPARCA = 24;
  const parcaGrup = new THREE.Group();
  parcaGrup.visible = false;
  m.add(parcaGrup);

  // Yırtık üçgenimsi/kıvrık lastik parçası şekli
  const sh = new THREE.Shape();
  sh.moveTo(-0.18, -0.09);
  sh.quadraticCurveTo(-0.02, -0.14, 0.19, -0.07);
  sh.quadraticCurveTo(0.13, 0.04, 0.16, 0.12);
  sh.quadraticCurveTo(-0.04, 0.08, -0.16, 0.11);
  sh.quadraticCurveTo(-0.12, 0.0, -0.18, -0.09);
  const pGeo = new THREE.ExtrudeGeometry(sh, {depth: 0.024, bevelEnabled: false, curveSegments: 6});
  pGeo.rotateX(-PI / 2);
  const pp = pGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const px = pp.getX(i), pz = pp.getZ(i);
    // Yumuşak kıvrım (lastik gibi bükülmüş)
    pp.setY(i, pp.getY(i) + 0.065 * sin(px * 10 + 0.5) + 0.035 * cos(pz * 12));
  }
  pGeo.computeVertexNormals();

  seed(144);
  const parcalar = [];
  for (let i = 0; i < NPARCA; i++) {
    const ang = (i / NPARCA) * PI * 2 + (rnd() - 0.5) * 0.35;
    const hiz = 1.45 + rnd() * 2.1;
    const mat = i % 2 === 0 ? pembe : turkuaz;
    const pm = cizili(pGeo, mat, [0, 0, 0], parcaGrup, 0.011);
    parcalar.push({
      mesh: pm,
      x0: (rnd() - 0.5) * 1.5,
      z0: (rnd() - 0.5) * 0.8,
      vx: cos(ang) * hiz,
      vy: 2.1 + rnd() * 2.3,
      vz: sin(ang) * hiz,
      rx: (rnd() - 0.5) * 10,
      ry: (rnd() - 0.5) * 10,
      rz: (rnd() - 0.5) * 10,
      sc: 0.75 + rnd() * 0.65
    });
  }

  m.sis = v => {
    const s = clamp(v);
    anaGrup.visible = true;
    parcaGrup.visible = false;
    const sy = lerp(0.18, 1.0, eo(0, 1, s));
    const sx = lerp(0.76, 1.0, ss(0, 1, s));
    const sz = lerp(0.78, 1.0, ss(0, 1, s));
    anaGrup.scale.set(sx, sy, sz);
    const burusuk = 1 - s;
    // Tek parça dalgalı buruşma (tüpler birbirinden kopmaz, beraber büzülür!)
    bogumlar.forEach((b, i) => {
      const u = (i / (N - 1)) * 2 - 1;
      b.mesh.position.y = burusuk * (sin(i * 1.6 + 0.5) * 0.08 - 0.06 * (1 - u * u));
      b.mesh.position.z = b.z0 * lerp(0.92, 1.0, s);
      b.mesh.rotation.z = burusuk * sin(i * 1.3 + 0.2) * 0.07;
      b.mesh.rotation.x = burusuk * cos(i * 1.9) * 0.08;
      b.mesh.scale.set(lerp(0.94, 1.0, s), lerp(0.45, 1.15, s), lerp(0.95, 0.96, s));
    });
    // Birleştirici tabanı da aynı dalgayla buruştur
    for (let i = 0; i < bagPos.count; i++) {
      const bx = bagBase[i * 3], by = bagBase[i * 3 + 1], bz = bagBase[i * 3 + 2];
      const wave = burusuk * (0.12 * sin(bx * 2.6 + bz * 1.8) + 0.07 * cos(bx * 4.2));
      bagPos.setXYZ(i, bx, by * lerp(0.45, 1.0, s) + wave, bz);
    }
    bagPos.needsUpdate = true;
    bagGeo.computeVertexNormals();
    bagMesh.visible = true;
    basYastik.scale.set(lerp(0.65, 1.0, s), lerp(0.42, 1.0, s), lerp(0.92, 1.0, s));
    basYastik.rotation.z = burusuk * 0.12;
  };

  m.parca = (k, t = 0) => {
    const kk = clamp(k);
    if (kk <= 0.001) {
      anaGrup.visible = true;
      parcaGrup.visible = false;
      return;
    }
    anaGrup.visible = false;
    parcaGrup.visible = true;
    const tau = kk * 1.2;
    const grav = 6.2;
    for (let i = 0; i < NPARCA; i++) {
      const p = parcalar[i];
      const x = p.x0 + p.vx * tau;
      const y = Math.max(-0.15, p.vy * tau - 0.5 * grav * tau * tau + sin(t * 7 + i) * 0.04 * (1 - kk));
      const z = p.z0 + p.vz * tau;
      p.mesh.position.set(x, y, z);
      p.mesh.rotation.set(p.rx * tau, p.ry * tau, p.rz * tau);
      const s = p.sc * (1 - ss(0.82, 1.0, kk) * 0.35);
      p.mesh.scale.set(s, s, s);
    }
  };

  m.sis(1);
  return m;
}

// ============ ÇİZGİ FİLM SU SIÇRAMASI ============
// sicrat(s, n=18) -> {set(a, yerV3, guc=1)}: a = t0'dan beri geçen süre (sn)
export function sicrat(s, n = 18) {
  const g = new THREE.Group();
  g.visible = false;
  s.add(g);

  const damlaMat = new THREE.MeshStandardMaterial({color: 0x45e2f5, roughness: 0.1, metalness: 0.05});
  const tacMat = new THREE.MeshBasicMaterial({color: 0xbaf8ff, transparent: true, opacity: 0.58, side: THREE.DoubleSide, depthWrite: false});
  const halkaMat = new THREE.MeshBasicMaterial({color: 0xeffdff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false});

  // 2 genişleyen köpük halkası
  const halkalar = [0, 1].map(() => {
    const hm = new THREE.Mesh(new THREE.RingGeometry(0.78, 1.0, 28).rotateX(-PI / 2), halkaMat.clone());
    hm.renderOrder = 4;
    g.add(hm);
    return hm;
  });

  // Merkez sıçrama tacı (dışa açılan sivri dalgalı su tacı)
  const tacGeo = new THREE.CylinderGeometry(0.78, 0.34, 0.36, 18, 1, true);
  tacGeo.translate(0, 0.18, 0);
  const tp = tacGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    if (tp.getY(i) > 0.2) {
      const ang = Math.atan2(tp.getZ(i), tp.getX(i));
      const spike = 0.5 + 0.5 * sin(ang * 9);
      tp.setY(i, tp.getY(i) + spike * 0.24);
      tp.setX(i, tp.getX(i) * (1 + spike * 0.16));
      tp.setZ(i, tp.getZ(i) * (1 + spike * 0.16));
    }
  }
  tacGeo.computeVertexNormals();
  const tac = new THREE.Mesh(tacGeo, tacMat);
  tac.renderOrder = 3;
  g.add(tac);

  // Damla geometrisi (damla ucu hafif sivri, hızlı render için optimize segment)
  const dGeo = new THREE.SphereGeometry(0.072, 8, 6);
  const dp = dGeo.attributes.position;
  for (let i = 0; i < dp.count; i++) {
    const y = dp.getY(i);
    if (y > 0) {
      const f = 1 - (y / 0.072) * 0.48;
      dp.setX(i, dp.getX(i) * f);
      dp.setZ(i, dp.getZ(i) * f);
      dp.setY(i, y * 1.45);
    }
  }
  dGeo.computeVertexNormals();

  const dMesh = new THREE.InstancedMesh(dGeo, damlaMat, n);
  const dCiz = new THREE.InstancedMesh(dGeo, cizgiMat(0.009), n);
  dMesh.frustumCulled = dCiz.frustumCulled = false;
  g.add(dMesh, dCiz);

  seed(307 + n);
  const damlalar = [];
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * PI * 2 + (rnd() - 0.5) * 0.25;
    damlalar.push({
      ang,
      vr: 1.05 + rnd() * 1.2,
      vy: 2.2 + rnd() * 1.85,
      s: 0.65 + rnd() * 0.8
    });
  }

  const D = new THREE.Object3D();
  const set = (a, yer = V(0, 0.85, 0), guc = 1) => {
    if (a <= 0 || a > 1.35 || guc <= 0.01) {
      g.visible = false;
      return;
    }
    g.visible = true;
    const Y = Array.isArray(yer) ? V(...yer) : yer;
    g.position.copy(Y);

    // Taç sıçrama (ilk 0.55 sn görünür)
    const tacA = 1 - ss(0.18, 0.58, a);
    tac.visible = tacA > 0.02;
    if (tac.visible) {
      const ts = (0.45 + eo(0, 0.5, a) * 0.9) * guc;
      tac.scale.set(ts, (0.35 + sin(clamp(a / 0.5) * PI) * 0.95) * guc, ts);
      tac.material.opacity = tacA * 0.78;
    }

    // Halkalar
    halkalar.forEach((hm, idx) => {
      const ha = a - idx * 0.14;
      if (ha <= 0 || ha > 1.1) {
        hm.visible = false;
        return;
      }
      hm.visible = true;
      const r = (0.28 + eo(0, 1.0, ha) * 1.45) * guc;
      hm.scale.set(r, 1, r);
      hm.position.y = 0.03 + idx * 0.01;
      hm.material.opacity = (1 - ss(0.1, 1.05, ha)) * 0.88;
    });

    // Damlalar
    const grav = 6.8;
    const fade = 1 - ss(0.75, 1.25, a);
    for (let i = 0; i < n; i++) {
      const d = damlalar[i];
      const rad = d.vr * a * guc;
      const vy = d.vy * guc;
      const y = vy * a - 0.5 * grav * a * a;
      const curVy = vy - grav * a;
      const sc = d.s * fade * Math.min(1.25, guc) * (y < -0.15 ? 0 : 1);
      D.position.set(cos(d.ang) * rad, Math.max(-0.1, y), sin(d.ang) * rad);
      const stretch = 1 + clamp(Math.abs(curVy) * 0.16, 0, 0.75);
      D.scale.set(sc, sc * stretch, sc);
      D.rotation.set(0, -d.ang, clamp(-curVy * 0.22, -0.85, 0.85));
      D.updateMatrix();
      dMesh.setMatrixAt(i, D.matrix);
      dCiz.setMatrixAt(i, D.matrix);
    }
    dMesh.instanceMatrix.needsUpdate = dCiz.instanceMatrix.needsUpdate = true;
  };

  return {g, set};
}

// ============ VİTRİN DENEME ============
// n=0: oda+su+yüzen şilte+ördek+terlik+Kürdan şiltede (genel görünüş)
// n=1: kapı kapalı ve su, Kürdan kapı önünde belinde su (kapı ölçüsü doğru mu)
// n=2: patlak boru, yastık, kaptan şapkası Kürdan'ın kafasında
// n=3: şişme yatak şişik, yarı buruşuk ve parçalanmış
// n=4: sıçrama
export function deneme(env) {
  const s = new THREE.Scene();
  const od = oda(s, env);
  const w = su(s);

  const q = kurdan();
  s.add(q);

  const kep = kepkagit();
  q.kafa.add(kep);

  const sl = silte();
  s.add(sl);

  const ord = ordek();
  s.add(ord);

  const ter1 = terlik();
  const ter2 = terlik();
  ter2.scale.x = -1;
  s.add(ter1, ter2);

  const yas = yastik();
  s.add(yas);

  const br = boru();
  br.position.set(-2.15, 2.3, -3.18);
  s.add(br);

  const sm1 = sisme();
  const sm2 = sisme();
  const sm3 = sisme();
  s.add(sm1, sm2, sm3);

  const sc = sicrat(s, 22);

  return {
    s,
    upd(n, cam) {
      const idx = Math.round(n);
      od.set(idx * 0.5);
      od.kapi.ac(0);
      od.kapi.kol(0);

      sl.visible = false;
      ord.visible = false;
      ter1.visible = ter2.visible = false;
      yas.visible = false;
      br.visible = false;
      kep.visible = false;
      sm1.visible = sm2.visible = sm3.visible = false;
      q.visible = true;
      sc.set(0, V(0, 0.85, 0), 1);
      sl.egil(0);

      if (idx === 0) {
        // n=0: oda + su + yüzen şilte + ördek + terlik + Kürdan şiltede
        w.set(1.2, {y: 0.85, dalga: 0.045, halka: [[0, 0.15, 0.6]]});
        sl.visible = true;
        const sy = w.yuk(-0.2, 0.1, 1.2);
        sl.position.set(-0.2, sy + 0.06, 0.1);
        sl.rotation.set(0.03, -0.15, -0.02);

        q.position.set(-0.2, sy + 0.27, 0.1);
        q.rotation.set(0, 0.15, 0);
        q.poz(1.2, {gul: 1, agiz: 0.3, sag: [-1.4, 0.6, -0.6], sol: [-1.1, 0.5, -0.5]});

        ord.visible = true;
        ord.position.set(1.45, w.yuk(1.45, 1.25, 1.2) - 0.04, 1.25);
        ord.rotation.set(0.05, -0.75, 0.06);

        ter1.visible = ter2.visible = true;
        ter1.position.set(-1.65, w.yuk(-1.65, 1.45, 1.2) - 0.01, 1.45);
        ter1.rotation.set(0, 0.55, 0.05);
        ter2.position.set(-1.12, w.yuk(-1.12, 1.65, 1.2) - 0.01, 1.65);
        ter2.rotation.set(0, -0.35, -0.04);

        kadra(cam, V(-0.1, 1.6, 0.0), 540, 880, 8.2, V(-0.14, 0.34, 1), 46);
      } else if (idx === 1) {
        // n=1: kapı kapalı ve su, Kürdan kapı önünde belinde su (kapı ölçüsü + sarı kol net görünsün)
        w.set(2.0, {y: 0.85, dalga: 0.035, halka: [[2.95, 0.15, 0.45]]});
        od.kapi.kol(0.35);
        q.position.set(2.95, 0, -0.15);
        q.rotation.set(0, PI * 0.28, 0);
        q.poz(2.0, {gul: -1, kas: 0.6, sag: [-1.35, 0.15, -0.45], sol: [-1.35, 0.15, -0.45], egil: 0.1, bak: [0.6, 0.1]});

        kadra(cam, V(3.35, 1.7, 0.05), 550, 900, 6.5, V(-0.76, 0.16, 0.65), 45);
      } else if (idx === 2) {
        // n=2: patlak boru, yastık, kaptan şapkası Kürdan'ın kafasında
        w.set(2.8, {y: 0.85, dalga: 0.04});
        br.visible = true;
        br.set(2.8, 1.15);

        sl.visible = true;
        const sy = w.yuk(-0.2, -0.2, 2.8);
        sl.position.set(-0.2, sy + 0.06, -0.2);
        sl.rotation.set(0, 0.15, 0);

        kep.visible = true;
        q.position.set(-0.22, sy + 0.27, -0.15);
        q.rotation.set(0, -0.08, 0);
        q.poz(2.8, {gul: 1, sag: [-1.15, 0.35, -0.7], sol: [-0.95, 0.4, -0.7]});

        yas.visible = true;
        yas.position.set(0.68, sy + 1.08, 0.32);
        yas.rotation.set(0.18, 0.25, -0.35);

        kadra(cam, V(-0.32, 2.05, -0.55), 540, 880, 7.5, V(0.1, 0.15, 1), 44);
      } else if (idx === 3) {
        // n=3: şişme yatak şişik, yarı buruşuk ve parçalanmış (üçü de kadrajda net)
        w.set(3.4, {y: 0.85, dalga: 0.03});
        q.visible = false;

        sm1.visible = sm2.visible = sm3.visible = true;
        sm1.sis(1.0);
        sm1.position.set(-0.1, 3.25, -1.2);
        sm1.rotation.set(0.45, 0.12, 0);
        sm1.scale.setScalar(0.72);

        sm2.sis(0.35);
        sm2.position.set(0.1, 2.15, -0.8);
        sm2.rotation.set(0.48, -0.12, 0);
        sm2.scale.setScalar(0.72);

        sm3.parca(0.32, 3.4);
        sm3.position.set(0, 1.05, 0.5);
        sm3.rotation.set(0, 0, 0);
        sm3.scale.setScalar(0.75);

        kadra(cam, V(0, 2.05, -0.4), 540, 880, 7.6, V(0, 0.24, 1), 48);
      } else {
        // n=4: sıçrama
        w.set(4.1, {y: 0.85, dalga: 0.05, halka: [[0, 0.2, 1.0]]});
        sc.set(0.30, V(0, 0.85, 0.2), 1.15);

        q.position.set(0, 1.62, 0.2);
        q.rotation.set(0, 0, 0);
        q.poz(4.1, {agiz: 0.85, kasY: 1, dik: 0.9, sag: [-2.1, 0.7, -0.4], sol: [-2.1, 0.7, -0.4]});

        kadra(cam, V(0, 1.78, 0.2), 540, 910, 7.6, V(0.15, 0.26, 1), 44);
      }
    }
  };
}
