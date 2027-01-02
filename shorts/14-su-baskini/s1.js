// s1.js — 14 Su Baskını 'macera' modülü: kanca, kacar, boru, havuz, yuzuyor, kurek, batiyor, kapiya
import {THREE, clamp, lerp, ss, eo, cv, tex, V, std, mesh} from './lib.js';
import {kurdan} from './kurdan.js';
import {cizili, kadra, oda, su, silte, yastik, ordek, terlik, kepkagit, boru as yapBoru, sicrat} from './esya.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos;

// Kısa çizgi film hareket yardımcıları
const tepe = (a, b, x) => sin(PI * clamp((x - a) / (b - a)));
const sonen = (x, f = 18, d = 5.5) => x <= 0 ? 0 : Math.exp(-d * x) * sin(f * x);
const geri = (a, b, x, c = 1.7) => {
  const u = clamp((x - a) / (b - a));
  return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2;
};

// Kanca çekimi için çizgi film yorganı (havada dalgalanan, sonra şilteye inen)
function yorganYap() {
  const g = new THREE.Group();
  const W = 1.75, D = 1.45;
  const geo = new THREE.PlaneGeometry(W, D, 14, 12);
  geo.rotateX(-PI / 2);
  const pos = geo.attributes.position;
  const base = new Float32Array(pos.array.length);
  for (let i = 0; i < pos.count; i++) {
    base[i * 3] = pos.getX(i);
    base[i * 3 + 1] = pos.getY(i);
    base[i * 3 + 2] = pos.getZ(i);
  }
  const t = tex(cv(256, 256, c => {
    c.fillStyle = '#ff745c';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#fff3de';
    for (let y = 0; y < 256; y += 64) {
      for (let x = 0; x < 256; x += 64) {
        if (((x + y) / 64) % 2 === 0) c.fillRect(x, y, 64, 64);
      }
    }
    c.strokeStyle = '#d9452e';
    c.lineWidth = 8;
    c.strokeRect(8, 8, 240, 240);
  }), true);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: t,
    roughness: 0.68,
    clearcoat: 0.1,
    side: THREE.DoubleSide
  });
  const m = cizili(geo, mat, [0, 0, 0], g, 0.018);
  m.castShadow = true;
  m.receiveShadow = true;

  g.set = (tSec, ucus = 1) => {
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3], bz = base[i * 3 + 2];
      const r = Math.hypot(bx, bz);
      const dalga = ucus * (
        0.28 * sin(bx * 2.3 + tSec * 7.2) * cos(bz * 2.0 - tSec * 5.0)
        - 0.25 * (bx * bx + bz * bz) * 0.42
        + 0.14 * sin(r * 3.4 - tSec * 6)
      ) + (1 - ucus) * (0.04 * sin(bx * 3.2) * cos(bz * 2.8));
      pos.setXYZ(i, bx * lerp(1.0, 0.92, ucus), dalga, bz * lerp(1.0, 0.9, ucus));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };
  return g;
}

// Boru sahnesinde kafadan silkelenen çizgi film su damlaları (yatay halka olmadan temiz sıçrama)
function kafaDamlaYap(s, n = 14) {
  const g = new THREE.Group();
  s.add(g);
  const damlaMat = new THREE.MeshPhysicalMaterial({color: 0x62ecff, roughness: 0.1, clearcoat: 1});
  const geo = new THREE.SphereGeometry(0.068, 10, 8);
  const list = [];
  for (let i = 0; i < n; i++) {
    const m = cizili(geo, damlaMat, [0, 0, 0], g, 0.012);
    list.push({
      m,
      ang: (i / n) * PI * 2 + (i % 3) * 0.22,
      vr: 1.0 + (i % 4) * 0.32,
      vy: 1.1 + (i % 3) * 0.45,
      faz: (i * 0.19) % 1.0,
      sc: 0.72 + (i % 3) * 0.24
    });
  }
  g.set = (t, aktif, merkez) => {
    g.visible = aktif > 0.02;
    if (!g.visible) return;
    g.position.copy(merkez);
    for (let i = 0; i < n; i++) {
      const d = list[i];
      const u = ((t * 2.6 + d.faz) % 1.0);
      const r = d.vr * u;
      const y = d.vy * u - 3.2 * u * u;
      const s0 = d.sc * aktif * Math.sin(u * PI);
      d.m.position.set(cos(d.ang) * r, y, sin(d.ang) * r);
      d.m.scale.set(s0, s0 * 1.35, s0);
    }
  };
  g.visible = false;
  return g;
}

export function macera(env) {
  const s = new THREE.Scene();
  const od = oda(s, env);
  const w = su(s);

  const q = kurdan();
  s.add(q);

  const sl = silte();
  s.add(sl);
  const slMats = sl.children[0].material; // [yan, yan, ust, alt, yan, yan]

  const yas = yastik();
  s.add(yas);

  const ord = ordek();
  s.add(ord);

  const ter1 = terlik();
  const ter2 = terlik();
  ter2.scale.x = -1;
  s.add(ter1, ter2);

  // Kafadaki kaptan şapkası (dikenlerin üstünde temiz otursun diye y=0.72) + suda yüzen şapka
  const kep = kepkagit();
  kep.position.set(0, 0.72, 0.22);
  q.kafa.add(kep);
  const kepSu = kepkagit();
  kepSu.position.set(0, 0, 0);
  kepSu.rotation.set(0, 0, 0);
  s.add(kepSu);

  const br = yapBoru();
  br.position.set(-1.55, 2.75, -3.18);
  s.add(br);

  const yor = yorganYap();
  s.add(yor);

  const sc1 = sicrat(s, 22);
  const sc2 = sicrat(s, 18);
  const kafaDamla = kafaDamlaYap(s, 14);

  const _v0 = V(), _v1 = V(), _mid = V(), _dir = V();

  // Şilte ıslaklık rengi (0=kuru krem-sarı, 1=sırılsıklam koyu sünger)
  const islak = (a = 0) => {
    const k = clamp(a);
    slMats[0].color.setRGB(lerp(1, 0.30, k), lerp(1, 0.44, k), lerp(1, 0.54, k));
    slMats[2].color.setRGB(lerp(1, 0.28, k), lerp(1, 0.42, k), lerp(1, 0.52, k));
    slMats[3].color.setRGB(lerp(0.95, 0.24, k), lerp(0.81, 0.36, k), lerp(0.45, 0.45, k));
  };

  // Her çekim başında tüm nesneleri deterministik sıfırla
  const sifirla = (t) => {
    od.set(t);
    od.kapi.ac(0);
    od.kapi.kol(0);
    q.visible = true;
    q.position.set(0, 0, 0);
    q.rotation.set(0, 0, 0);
    q.scale.setScalar(1);
    sl.visible = true;
    sl.position.set(0, 0.9, 0);
    sl.rotation.set(0, 0, 0);
    sl.scale.setScalar(1);
    sl.egil(0);
    islak(0);
    yas.visible = false;
    yas.scale.setScalar(1);
    ord.visible = false;
    ord.scale.setScalar(1);
    ter1.visible = ter2.visible = false;
    ter1.scale.set(1, 1, 1);
    ter2.scale.set(-1, 1, 1);
    kep.visible = false;
    kepSu.visible = false;
    br.visible = false;
    br.scale.setScalar(1);
    yor.visible = false;
    sc1.set(0, V(0, 0.85, 0), 1);
    sc2.set(0, V(0, 0.85, 0), 1);
    kafaDamla.set(t, 0, V());
  };

  // Güvenli kamera: z < 8.45 ve su üstünde (y >= 0.98), duvar dışına taşmaz
  const camKoy = (cam, hedef, px, py, uz, yon, fov) => {
    kadra(cam, hedef, px, py, uz, yon, fov);
    cam.position.z = Math.min(cam.position.z, 8.4);
    cam.position.y = Math.max(cam.position.y, 0.98);
    cam.position.x = clamp(cam.position.x, -3.72, 3.72);
  };

  // İki elin dünya konumu arasına yastığı (kürek gibi) tam oturtur
  const yastikIkiEl = (ileriOfset = 0.08, asagiOfset = 0.14, dikTilt = 0.0) => {
    q.updateMatrixWorld(true);
    q.kollar[0].el.getWorldPosition(_v0);
    q.kollar[1].el.getWorldPosition(_v1);
    _mid.copy(_v0).add(_v1).multiplyScalar(0.5);
    _dir.copy(_v1).sub(_v0);
    const len = _dir.length();
    if (len > 0.01) _dir.divideScalar(len);
    yas.visible = true;
    yas.position.copy(_mid);
    yas.position.y -= asagiOfset;
    yas.position.z += ileriOfset;
    const yaw = Math.atan2(-_dir.z, _dir.x);
    const roll = Math.asin(clamp(_dir.y, -0.95, 0.95));
    yas.rotation.set(0.32 + dikTilt, yaw, roll, 'YXZ');
  };

  // =========================================================================
  // 1. kanca (0.00 - 1.45): İLK KARE kapak gibi güçlü! Su, yüzen şilte, havada panikleyen Kürdan, yorgan havada.
  //    Sonra şilteye düşer, büyük su sıçraması ve yaylanma.
  // =========================================================================
  const kanca = (t, k, ag, cam) => {
    const kk = clamp(k);
    sifirla(t);

    const dus = ss(0.34, 0.68, t);
    const indi = t >= 0.66;
    const xIn = t - 0.68;

    const halk = indi ? [[0, 0.25, 1.3 * (1 - ss(0.68, 1.45, t))]] : [[0, 0.25, 0.6]];
    w.set(t, {y: 0.85, dalga: 0.055, halka: halk});

    const sy = w.yuk(0, 0.25, t);
    const slCok = indi ? -0.25 * Math.exp(-4.5 * Math.max(0, xIn)) * cos(13 * Math.max(0, xIn)) : 0;
    const slY = sy + 0.06 + slCok;
    sl.position.set(0, slY, 0.25);
    sl.rotation.set(
      0.04 * sin(t * 3.1) + (indi ? 0.14 * sonen(xIn, 12, 4.5) : 0),
      -0.18 + 0.06 * sin(t * 2.2),
      0.05 * cos(t * 2.7) + (indi ? 0.16 * sonen(xIn, 15, 5) : 0)
    );
    sl.egil(indi ? 0.38 * Math.exp(-5.5 * Math.max(0, xIn)) * Math.max(0, cos(10 * Math.max(0, xIn))) : 0.04 * sin(t * 4));

    // t=0'da tüm Kürdan kadrajda sığacak yükseklikte havada panik, sonra şilteye düşüp seker
    const havaY = lerp(0.54, 0.0, dus * dus) + 0.08 * tepe(0.0, 0.4, t);
    const sekme = indi ? Math.max(0, 0.22 * sin(PI * clamp((t - 0.78) / 0.34))) : 0;
    const qY = slY + 0.21 + havaY + sekme;
    const esne = !indi
      ? 0.14 * (1 - dus * 0.4)
      : xIn < 0.08
        ? lerp(0.12, -0.26, xIn / 0.08)
        : -0.24 * Math.exp(-7 * (xIn - 0.08)) * cos(17 * (xIn - 0.08));

    q.position.set(0.05 * sin(t * 14) * (1 - dus), qY, 0.28);
    q.rotation.set(
      lerp(-0.12, 0.04, dus) + 0.1 * sonen(xIn, 14, 5),
      lerp(0.14, -0.05, kk) + 0.06 * sin(t * 5),
      lerp(-0.14, 0, dus) + 0.1 * sin(t * 19) * (1 - dus)
    );

    const panik = 1 - ss(0.95, 1.45, t) * 0.35;
    const kolC = sin(t * 26) * (1 - dus * 0.65);
    q.poz(t, {
      agiz: Math.max(ag, !indi ? 0.94 : lerp(0.84, 0.48, ss(0.7, 1.4, t))),
      gul: -1,
      kas: -0.42,
      kasY: 1.0 * panik,
      dik: lerp(1.0, 0.7, ss(0.85, 1.45, t)),
      bak: [0, indi ? -0.45 : -0.2],
      sag: !indi ? [-2.2 + 0.25 * kolC, 0.85, -0.35] : [-1.55 + 0.2 * sonen(xIn, 16, 4), 0.72, -0.45],
      sol: !indi ? [-2.1 - 0.25 * kolC, 0.85, -0.35] : [-1.45 - 0.2 * sonen(xIn, 16, 4), 0.72, -0.45],
      bac: !indi ? [-0.85 + 0.35 * sin(t * 28), 0.75 - 0.35 * sin(t * 28)] : [-0.15 * sekme * 4, 0.15 * sekme * 4],
      kafa: [!indi ? -0.1 : 0.14 * ss(0.7, 1.25, t), 0.08 * sin(t * 9), 0.1 * sin(t * 15) * (1 - dus)],
      egil: !indi ? -0.1 : 0.14 * ss(0.7, 1.15, t),
      esne,
      gozlukY: !indi ? 0.32 : 0.22 * Math.exp(-3 * Math.max(0, xIn)),
      ruzgar: !indi ? 1.0 : 0.35
    });

    // Havada dalgalanan parlak yorgan: t=0'da Kürdan'ın sol-arkasında havada çok net, sonra şilteye iner
    yor.visible = true;
    const yorUcus = 1 - ss(0.52, 1.08, t);
    yor.set(t, yorUcus);
    yor.position.set(
      lerp(-1.12, -0.82, ss(0.4, 1.08, t)),
      lerp(slY + 1.48, slY + 0.26, eo(0.25, 1.08, t)),
      lerp(-0.28, -0.05, ss(0.4, 1.08, t))
    );
    yor.rotation.set(
      lerp(0.62, 0.06, ss(0.4, 1.08, t)),
      lerp(0.38, 0.18, kk),
      lerp(-0.55, -0.04, ss(0.4, 1.08, t))
    );

    // Su üstünde ördek ve terlikler (odanın su bastığı ilk karede hemen okunsun)
    ord.visible = true;
    ord.position.set(1.25, w.yuk(1.25, 1.55, t) - 0.03, 1.55);
    ord.rotation.set(0.08 * sin(t * 4), -0.95 + 0.12 * sin(t * 2), 0.08 * cos(t * 3.5));

    ter1.visible = ter2.visible = true;
    ter1.position.set(-1.35, w.yuk(-1.35, 1.75, t) - 0.01, 1.75);
    ter1.rotation.set(0, 0.65, 0.06 * sin(t * 3));
    ter2.position.set(-0.85, w.yuk(-0.85, 2.05, t) - 0.01, 2.05);
    ter2.rotation.set(0, -0.45, -0.05 * cos(t * 3));

    if (t >= 0.64) {
      sc1.set(t - 0.64, V(0.15, 0.85, 0.58), 1.35);
      sc2.set(t - 0.68, V(-0.45, 0.85, 0.12), 1.05);
    }

    // Kamera: yakın, hafif alttan, gözler y>=480 px (başlık altında kalmasın), yatak ve su görünür!
    const sars = indi ? sonen(xIn, 48, 10) * 0.08 : 0;
    const hedefY = lerp(2.05, 1.65, eo(0.35, 0.85, t)) + sars;
    camKoy(
      cam,
      V(0.0, hedefY, 0.25),
      540,
      lerp(1185, 1065, kk),
      lerp(6.65, 6.15, kk),
      V(lerp(0.12, 0.2, kk), lerp(0.04, 0.09, kk), 1.0),
      44
    );
  };

  // =========================================================================
  // 2. kacar (1.45 - 3.05): Tepeden-çapraz geniş açı, şilte odanın ortasında dönerek yüzer,
  //    Kürdan şilteye oturup iki eliyle kenarlara gerçekten tutunur, kameraya bakar (soru).
  // =========================================================================
  const kacar = (t, k, ag, cam) => {
    const kk = clamp(k);
    sifirla(t);

    const sx = lerp(-0.35, 0.28, kk) + 0.14 * sin(t * 1.9);
    const sz = lerp(-0.1, 0.32, kk) + 0.12 * cos(t * 1.6);
    w.set(t, {y: 0.85, dalga: 0.048, halka: [[sx, sz, 0.78]]});

    const sy = w.yuk(sx, sz, t);
    const don = lerp(-0.48, 0.52, ss(0, 1, kk));
    sl.position.set(sx, sy + 0.055, sz);
    sl.rotation.set(0.05 * sin(t * 2.8), don, 0.06 * cos(t * 2.4));

    // Kürdan şiltenin üstüne oturur (y = sy + 0.05), iki eli şilteye sıkıca basıp tutunur!
    q.position.set(sx, sy + 0.05, sz);
    q.rotation.set(0, don * 0.55 - 0.15, 0.05 * sin(t * 3.5));

    const soru = ss(0.26, 0.64, kk);
    q.poz(t, {
      agiz: ag,
      gul: lerp(0.25, 0.8, soru),
      kas: -0.25,
      kasY: 0.45 + 0.25 * soru,
      tek: 1.0 * soru,
      dik: 0.22 + 0.12 * sin(t * 4),
      bak: [-0.2 * soru, lerp(0.25, 0.6, soru)],
      // Eller tam şilte yüzeyine basıp tutunuyor
      sag: [-0.28, 0.58, -0.32],
      sol: [-0.28, 0.58, -0.32],
      bac: [-1.18, -1.12],
      kafa: [lerp(0.05, -0.28, soru), lerp(0.12, -0.2, soru), 0.16 * soru + 0.04 * sin(t * 4)],
      egil: lerp(0.32, 0.18, soru),
      esne: -0.08 + 0.03 * sin(t * 5)
    });

    ord.visible = true;
    ord.position.set(1.75 - 0.22 * kk, w.yuk(1.75, -0.75, t) - 0.03, -0.75 + 0.2 * sin(t * 1.5));
    ord.rotation.set(0.05, -1.1 + 0.2 * kk, 0.05 * sin(t * 3));

    ter1.visible = ter2.visible = true;
    ter1.position.set(-1.75 + 0.2 * kk, w.yuk(-1.75, 1.35, t) - 0.01, 1.35);
    ter1.rotation.set(0, 0.9 + 0.25 * kk, 0.04);
    ter2.position.set(1.25, w.yuk(1.25, 1.85, t) - 0.01, 1.85 - 0.15 * kk);
    ter2.rotation.set(0, -0.7 - 0.2 * kk, -0.04);

    // Kamera: tepeden-çapraz geniş açı, soru anında yüzü iyice okunur
    camKoy(
      cam,
      V(sx, sy + 0.88, sz),
      540,
      860,
      lerp(7.1, 6.25, kk),
      V(lerp(-0.62, -0.35, kk), lerp(0.76, 0.56, kk), 0.95),
      46
    );
  };

  // =========================================================================
  // 3. boru (3.05 - 4.65): Kürdan önde yakın (sağda), kendini tanıtır gibi göğsüne dokunur;
  //    arkada sol duvarda boru PATLAMIŞ, fışkırıyor; su kafasına gelir, silkelenir!
  // =========================================================================
  const boru = (t, k, ag, cam) => {
    const kk = clamp(k);
    sifirla(t);

    const islan = ss(3.92, 4.06, t);
    const silkel = ss(4.06, 4.6, t);

    w.set(t, {y: 0.85, dalga: 0.045, halka: [[0.28, -0.2, 0.85]]});

    // Duvar borusu arka duvarda SOL-ÜSTTE tamamen görünür, akış Kürdan'ın kafasına doğru yay çizer!
    br.visible = true;
    br.position.set(-1.58, 3.62, -3.18);
    br.rotation.set(-0.16, 0.62, 0);
    br.scale.setScalar(1.25);
    const boruGuc = lerp(1.15, 1.65, ss(3.68, 4.04, t));
    br.set(t, boruGuc);

    const sy = w.yuk(0.28, 0.05, t);
    sl.position.set(0.28, sy + 0.055, 0.05);
    sl.rotation.set(0.03 * sin(t * 3), 0.16, 0.03 * cos(t * 2.5));

    q.position.set(0.28, sy + 0.265, 0.05);
    q.rotation.set(0, -0.18, 0);

    const tanit = ss(3.12, 3.34, t) * (1 - ss(3.86, 4.02, t));
    const salla = sin(t * 38) * silkel;

    q.poz(t, {
      agiz: Math.max(ag, islan * (1 - silkel * 0.55) * 0.7),
      gul: islan > 0.3 ? -1 : 1,
      kas: islan > 0.3 ? 0.55 : -0.1,
      kasY: lerp(0.35, 0.85, islan),
      tek: 0.7 * tanit,
      kapak: 0.78 * silkel,
      dik: lerp(0.15, 0.95, islan),
      bak: [0.05 * tanit, islan > 0.3 ? 0.45 : 0.0],
      // Sağ kol göğsüne dokunur, su çarpınca koruma/panik
      sag: islan < 0.4
        ? [lerp(-0.3, -1.18, tanit), lerp(0.25, -0.46, tanit), lerp(-0.3, -1.58, tanit)]
        : [-1.85 + 0.25 * salla, 0.65, -0.85],
      sol: islan < 0.4
        ? [-0.55, 0.48, -0.55]
        : [-1.75 - 0.25 * salla, 0.68, -0.8],
      kafa: [
        lerp(-0.04, -0.16, islan) + 0.08 * sin(t * 14) * silkel,
        0.55 * salla,
        lerp(0.08 * tanit, 0.3 * salla, islan)
      ],
      egil: lerp(-0.05, 0.12, islan),
      esne: -0.14 * tepe(3.92, 4.16, t) + 0.05 * sin(t * 28) * silkel
    });

    // Kafadan silkelenen temiz çizgi film su damlaları (yatay halka artefaktı yok!)
    kafaDamla.set(t, islan, V(0.28, sy + 2.05, 0.05));

    // Kamera: sol üstte patlak boru + fışkıran su yayı, ortaya yakın büyük Kürdan!
    camKoy(
      cam,
      V(0.0, sy + 1.65, -0.32),
      540,
      890,
      lerp(6.25, 6.05, kk),
      V(lerp(0.10, 0.06, kk), lerp(0.10, 0.12, kk), 1.0),
      44
    );
  };

  // =========================================================================
  // 4. havuz (4.65 - 6.10): Kamera su hizasında, önden mercan terlik çifti ve
  //    sarı ördek büyük büyük yüzerek geçer; arkada şiltede Kürdan başıyla izler.
  // =========================================================================
  const havuz = (t, k, ag, cam) => {
    const kk = clamp(k);
    sifirla(t);

    w.set(t, {y: 0.85, dalga: 0.045, halka: [[lerp(-1.2, 1.35, kk), 2.55, 0.65]]});

    // Önde BÜYÜK büyük yüzerek geçen sarı ördek ve mercan terlik çifti (soldan sağa)
    ord.visible = true;
    const ox = lerp(-1.25, 1.35, kk);
    const oz = 2.65 + 0.12 * sin(t * 2.4);
    ord.position.set(ox, w.yuk(ox, oz, t) - 0.04, oz);
    ord.rotation.set(0.08 * sin(t * 4.5), PI * 0.42 + 0.12 * sin(t * 3), 0.09 * cos(t * 4));
    ord.scale.setScalar(1.24);

    ter1.visible = ter2.visible = true;
    const tx1 = lerp(-1.95, 0.65, kk);
    const tz1 = 2.92;
    ter1.position.set(tx1, w.yuk(tx1, tz1, t) - 0.015, tz1);
    ter1.rotation.set(0.06 * sin(t * 3.8), 1.25 + 0.25 * kk, 0.08 * cos(t * 3.2));
    ter1.scale.setScalar(1.18);

    const tx2 = lerp(-0.62, 1.98, kk);
    const tz2 = 2.38;
    ter2.position.set(tx2, w.yuk(tx2, tz2, t) - 0.015, tz2);
    ter2.rotation.set(0.05 * cos(t * 3.6), 0.88 - 0.2 * kk, -0.07 * sin(t * 3.4));
    ter2.scale.set(-1.18, 1.18, 1.18);

    const sy = w.yuk(0.05, -0.45, t);
    sl.position.set(0.05, sy + 0.055, -0.45);
    sl.rotation.set(0.03 * sin(t * 2.6), -0.08, 0.04 * cos(t * 2.2));

    q.position.set(0.05, sy + 0.265, -0.45);
    q.rotation.set(0, lerp(-0.24, 0.26, kk), 0);

    const izle = lerp(-0.72, 0.72, kk);
    q.poz(t, {
      agiz: Math.max(ag, 0.28),
      gul: 0.3,
      kas: -0.35,
      kasY: 0.75,
      dik: 0.32,
      bak: [izle * 0.9, -0.4],
      sag: [-1.15, 0.68, -0.5],
      sol: [-1.15, 0.68, -0.5],
      kafa: [0.16, izle * 0.72, -izle * 0.16],
      egil: 0.12,
      esne: 0.03 * sin(t * 6)
    });

    br.visible = true;
    br.position.set(-1.95, 2.6, -3.18);
    br.rotation.set(0, 0.14, 0);
    br.set(t, 0.75);

    // Kamera: su hizasında alçak, üstte temiz başlık boşluğu!
    camKoy(
      cam,
      V(lerp(-0.08, 0.24, kk), 1.42, 0.75),
      540,
      890,
      5.42,
      V(lerp(-0.14, 0.06, kk), -0.03, 1.0),
      46
    );
  };

  // =========================================================================
  // 5. yuzuyor (6.10 - 8.40): Şiltenin ön kenarından eğilip suya bakar, patisini suya sokar (7.2),
  //    sonra sevinçten zıplar; şilte sallanır.
  // =========================================================================
  const yuzuyor = (t, k, ag, cam) => {
    const kk = clamp(k);
    sifirla(t);

    const egilK = ss(6.15, 6.62, t) * (1 - ss(7.36, 7.56, t));
    const dokun = ss(6.92, 7.20, t) * (1 - ss(7.42, 7.56, t));
    const hazir = tepe(7.38, 7.56, t);
    const zip = tepe(7.55, 8.02, t);
    const indi = t >= 8.0;
    const xIn = t - 8.0;

    const halk = [];
    if (t >= 7.16) halk.push([-0.15, 1.12, 1.0 * (1 - ss(7.16, 8.15, t))]);
    if (indi) halk.push([0.0, 0.1, 1.15 * (1 - ss(8.0, 8.4, t))]);
    w.set(t, {y: 0.85, dalga: 0.042, halka: halk});

    const sy = w.yuk(0, 0.1, t);
    const slCok = indi ? -0.18 * Math.exp(-5 * Math.max(0, xIn)) * cos(16 * Math.max(0, xIn)) : -0.04 * hazir;
    const slY = sy + 0.055 + slCok;
    sl.position.set(0, slY, 0.1);
    sl.rotation.set(
      0.16 * egilK + (indi ? 0.12 * sonen(xIn, 15, 5) : 0.03 * sin(t * 2.5)),
      0.15,
      -0.05 * egilK + (indi ? 0.14 * sonen(xIn, 13, 4.5) : 0.03 * cos(t * 2.3))
    );
    sl.egil(indi ? 0.25 * Math.exp(-6 * Math.max(0, xIn)) : 0);

    const sevinc = ss(7.42, 7.62, t);
    // Kürdan ön kenarda kameraya dönük eğilip patisini suya sokar, sonra sevinçle zıplar!
    const qx = lerp(0.05, 0.0, sevinc);
    const qz = lerp(0.76, 0.18, ss(7.44, 7.82, t));
    const comel = 0.12 * egilK;
    const qY = slY + 0.21 - comel + 0.44 * zip;

    q.position.set(qx, qY, qz);
    q.rotation.set(0, lerp(-0.14, -0.05, sevinc), 0);

    q.poz(t, {
      agiz: Math.max(ag, sevinc * 0.45),
      gul: lerp(0.35, 1.0, sevinc),
      kas: lerp(-0.25, -0.1, sevinc),
      kasY: lerp(0.35, 0.95, sevinc) + 0.25 * dokun,
      tek: 0.7 * (1 - sevinc),
      dik: 0.18 + 0.42 * zip,
      bak: [0, lerp(-0.65, 0.1, sevinc)],
      // Sağ kol ön kenardan dümdüz aşağı suya uzanır (t=7.2'de suya batar!), sonra iki kol sevinçle havaya!
      sag: sevinc < 0.5
        ? [lerp(-0.55, -0.92, dokun), lerp(0.22, -0.04, dokun), lerp(-0.25, -0.04, dokun)]
        : [-2.22, 0.75, -0.35],
      sol: sevinc < 0.5
        ? [-0.32, 0.58, -0.45]
        : [-2.22, 0.75, -0.35],
      bac: zip > 0.05 ? [-0.85 * zip, 0.65 * zip] : [-0.45 * egilK, -0.35 * egilK],
      kafa: [lerp(-0.40 * egilK, -0.10, sevinc), lerp(0.06, 0, sevinc), 0.08 * sin(t * 5)],
      egil: 0.80 * egilK - 0.10 * zip,
      esne: -0.16 * hazir + 0.16 * zip - (indi ? 0.2 * Math.exp(-8 * Math.max(0, xIn)) * cos(18 * Math.max(0, xIn)) : 0)
    });

    // t=7.2 pati suya deyince tam elin altında sıçrama!
    if (t >= 7.16 && t < 7.85) {
      q.updateMatrixWorld(true);
      q.kollar[0].el.getWorldPosition(_v0);
      sc1.set(t - 7.16, V(_v0.x, 0.85, _v0.z), 0.72);
    }
    if (indi) {
      sc2.set(t - 8.0, V(0.05, 0.85, 0.28), 1.05);
    }

    ord.visible = true;
    ord.position.set(-1.65, w.yuk(-1.65, 1.45, t) - 0.03, 1.45);
    ord.rotation.set(0.04, 0.75, 0.04 * sin(t * 3));

    camKoy(
      cam,
      V(0.02, slY + lerp(0.58, 0.85, sevinc) + 0.24 * zip, lerp(1.15, 0.30, sevinc)),
      540,
      lerp(1080, 1050, sevinc) + 160 * zip,
      lerp(5.75, 5.55, dokun) + 0.65 * sevinc + 0.25 * zip,
      V(lerp(-0.26, -0.15, kk), lerp(-0.06, 0.06, sevinc), 1.0),
      44
    );
  };

  // =========================================================================
  // 6. kurek (14.20 - 16.75): Kâğıt kaptan şapkasıyla, YASTIKLA kürek çeker (iki kulaç, su sıçrar),
  //    15.9'da pençesiyle ileriyi gösterir; gemi pruvası gibi alttan kahramanca kamera, şilte bize doğru ilerler.
  // =========================================================================
  const kurek = (t, k, ag, cam) => {
    const kk = clamp(k);
    sifirla(t);

    const kulac1 = tepe(14.32, 14.96, t);
    const kulac2 = tepe(15.02, 15.66, t);
    const isaret = geri(15.72, 16.02, t, 1.8);
    const isaretC = clamp(isaret);

    const ilerle = ss(14.2, 16.75, t) + 0.08 * ss(14.45, 14.95, t) + 0.08 * ss(15.15, 15.65, t);
    const sz = lerp(-1.15, 0.72, clamp(ilerle));
    const sx = 0.12 * sin(t * 2.5);

    const halk = [];
    if (t >= 14.52 && t < 15.4) halk.push([sx - 0.85, sz + 0.35, 1.05 * (1 - ss(14.52, 15.4, t))]);
    if (t >= 15.22 && t < 16.2) halk.push([sx + 0.85, sz + 0.35, 1.05 * (1 - ss(15.22, 16.2, t))]);
    w.set(t, {y: 0.85, dalga: 0.048, halka: halk});

    const sy = w.yuk(sx, sz, t);
    sl.position.set(sx, sy + 0.06, sz);
    sl.rotation.set(
      -0.06 - 0.05 * (kulac1 + kulac2) + 0.03 * sin(t * 3.2),
      PI / 2 + 0.1 * (kulac2 - kulac1),
      0.12 * (kulac1 - kulac2)
    );

    kep.visible = true;
    q.position.set(sx, sy + 0.27, sz + 0.25);
    // Kulaç yönüne göre gövde iyice döner ve eğilir ki yastık suya dalsın!
    const kurekFaz = kulac2 - kulac1; // -1 sağ kulaç (ekranda sol), +1 sol kulaç (ekranda sağ)
    const daldir = Math.max(kulac1, kulac2);
    q.rotation.set(0, 0.48 * kurekFaz - 0.08 * isaretC, 0.14 * (kulac1 - kulac2));

    const sagKol = isaretC < 0.05
      ? [-0.72 - 0.35 * daldir, 0.2 - 0.45 * kurekFaz, -0.42 - 0.22 * daldir]
      : [lerp(-0.9, -1.92, isaretC), lerp(0.2, 0.24, isaretC), lerp(-0.42, -0.14, isaretC)];
    const solKol = isaretC < 0.05
      ? [-0.72 - 0.35 * daldir, 0.2 + 0.45 * kurekFaz, -0.42 - 0.22 * daldir]
      : [lerp(-0.9, -0.68, isaretC), lerp(0.2, 0.32, isaretC), lerp(-0.42, -0.78, isaretC)];

    q.poz(t, {
      agiz: ag,
      gul: 1,
      kas: 0.25 * isaretC,
      kasY: 0.35 + 0.35 * isaretC,
      tek: 0.72 * isaretC,
      dik: 0.08,
      bak: [0, 0.14 * isaretC],
      sag: sagKol,
      sol: solKol,
      kafa: [-0.06 - 0.1 * isaretC, 0.22 * kurekFaz, 0.08 * (kulac1 - kulac2)],
      egil: 0.34 * daldir - 0.08 * isaretC,
      esne: 0.06 * isaretC - 0.06 * daldir,
      ruzgar: 0.65 + 0.55 * isaretC
    });

    // Yastık: kürek çekerken İKİ ELİNDE gerçekten tutulur ve suya doğru iner; 15.8'den sonra sol patisi yastığı sıkıca kavrar!
    if (isaretC < 0.25) {
      yastikIkiEl(0.14 + 0.12 * daldir, 0.06 + 0.07 * daldir, 0.5 * daldir);
    } else {
      q.updateMatrixWorld(true);
      q.kollar[1].el.getWorldPosition(_v1);
      yas.visible = true;
      yas.position.copy(_v1).add(V(0.02, -0.06, 0.05));
      yas.rotation.set(0.28, 0.25, -0.52);
    }

    if (t >= 14.52 && t < 15.3) sc1.set(t - 14.52, V(sx - 0.92, 0.85, sz + 0.45), 1.2);
    if (t >= 15.22 && t < 16.1) sc2.set(t - 15.22, V(sx + 0.92, 0.85, sz + 0.45), 1.2);

    // Gemi pruvası gibi alttan kahramanca kamera, şapka dahil temiz başlık boşluğu!
    camKoy(
      cam,
      V(sx, sy + 1.38, sz + 0.35),
      540,
      910,
      lerp(6.05, 5.38, kk),
      V(lerp(-0.22, 0.18, kk), lerp(-0.07, -0.03, kk), 1.0),
      44
    );
  };

  // =========================================================================
  // 7. batiyor (19.10 - 20.20): Şilte koyulaşmış, ortadan bükülüp suyun altına iner;
  //    Kürdan dizine, beline kadar suya gömülür, panik; şapka suda yüzer.
  // =========================================================================
  const batiyor = (t, k, ag, cam) => {
    const kk = clamp(k);
    sifirla(t);

    const bat = ss(0.0, 0.92, kk);
    w.set(t, {y: 0.85, dalga: 0.058, halka: [[0.0, 0.15, 0.95 + 0.35 * sin(t * 7)]]});

    // Şilte belirgin koyulaşmış (sırılsıklam), ortadan bükülüp suyun altına iner
    islak(lerp(0.68, 1.0, bat));
    const sy = w.yuk(0, 0.15, t);
    const slY = lerp(sy - 0.12, 0.12, bat);
    sl.position.set(0, slY, 0.15);
    sl.rotation.set(0.08 * sin(t * 6), -0.15 + 0.08 * bat, 0.1 * cos(t * 5.5));
    sl.egil(lerp(0.45, 1.42, bat));

    // Kürdan dizinden beline kadar suya gömülür!
    const qY = lerp(0.56, 0.03, bat);
    q.position.set(0.06 * sin(t * 16), qY, 0.18);
    q.rotation.set(0, 0.12 + 0.12 * sin(t * 9), 0.1 * sin(t * 18));

    const c = sin(t * 28);
    q.poz(t, {
      agiz: Math.max(ag, 0.72),
      gul: -1,
      kas: -0.45,
      kasY: 1.0,
      dik: 1.0,
      bak: [0.25 * sin(t * 10), -0.35],
      sag: [-2.15 + 0.3 * c, 0.82, -0.45],
      sol: [-2.15 - 0.3 * c, 0.82, -0.45],
      bac: [-0.4 * c, 0.4 * c],
      kafa: [-0.14, 0.22 * sin(t * 11), 0.12 * c],
      egil: -0.06,
      esne: 0.06 * sin(t * 20),
      gozlukY: 0.3 + 0.15 * bat
    });

    // Kaptan şapkası suda yüzerek uzaklaşır (şilteyle kesişmeden!)
    kep.visible = false;
    kepSu.visible = true;
    const kx = lerp(0.75, 1.32, eo(0, 1, kk));
    const kz = lerp(1.24, 1.54, eo(0, 1, kk));
    kepSu.position.set(kx, w.yuk(kx, kz, t) - 0.04, kz);
    kepSu.rotation.set(0.14 * sin(t * 4), 0.65 + 0.55 * kk, 0.22 * cos(t * 3.5));

    sc1.set((t * 1.45) % 0.85, V(-0.35, 0.85, 0.48), 0.95);
    sc2.set(((t + 0.35) * 1.45) % 0.85, V(0.42, 0.85, 0.38), 0.9);

    camKoy(
      cam,
      V(0.14, lerp(1.38, 1.15, bat), 0.28),
      540,
      895,
      lerp(6.05, 5.38, kk),
      V(lerp(0.5, 0.36, kk), lerp(0.44, 0.36, kk), 0.95),
      44
    );
  };

  // =========================================================================
  // 8. kapiya (20.20 - 21.40): Belinde su, kollarını açıp sağdaki KAPIYA doğru
  //    hızla yürür (dalga yarar), kamera arkasından-yanından takip eder, kapı büyür!
  // =========================================================================
  const kapiya = (t, k, ag, cam) => {
    const kk = clamp(k);
    sifirla(t);

    const qx = lerp(0.05, 2.72, ss(0, 1, kk));
    const qz = lerp(0.32, 0.05, kk);
    w.set(t, {y: 0.85, dalga: 0.052, halka: [[qx + 0.38, qz, 1.2], [qx - 0.55, qz, 0.72]]});

    islak(1.0);
    sl.position.set(-1.75, 0.14, 0.35);
    sl.rotation.set(0.05, -0.25, 0.08);
    sl.egil(1.2);

    kepSu.visible = true;
    kepSu.position.set(-1.45, w.yuk(-1.45, 1.1, t) - 0.04, 1.1);
    kepSu.rotation.set(0.12, 0.9, 0.18 * sin(t * 3));

    const adim = t * 14.5;
    q.position.set(qx, 0.0 + Math.abs(sin(adim)) * 0.05, qz);
    q.rotation.set(0, PI * 0.48 + 0.08 * sin(adim), 0.08 * cos(adim));

    q.poz(t, {
      agiz: Math.max(ag, 0.38),
      gul: -1,
      kas: 0.65,
      kasY: 0.45,
      dik: 0.15,
      bak: [0, 0.05],
      // Kollarını iki yana ve yukarı açıp suyu yararak kapıya koşar
      sag: [-1.45 + 0.42 * sin(adim), 0.95, -0.35],
      sol: [-1.45 - 0.42 * sin(adim), 0.95, -0.35],
      bac: q.yuru(adim, 0.95),
      kafa: [-0.08, 0.06 * sin(adim), 0.06 * cos(adim)],
      egil: 0.22,
      esne: 0.05 * sin(adim * 2),
      ruzgar: 0.75
    });

    sc1.set((t * 1.9) % 0.65, V(qx + 0.45, 0.85, qz + 0.25), 0.95);
    sc2.set(((t + 0.32) * 1.9) % 0.65, V(qx + 0.42, 0.85, qz - 0.25), 0.9);

    // Kamera: arka-yan 3/4 takip! Kürdan solda dalga yararak yürür, kırmızı-turuncu kapı sağda büyür!
    const hedefX = lerp(1.65, 3.22, kk);
    const hedefY = lerp(1.52, 1.65, kk);
    camKoy(
      cam,
      V(hedefX, hedefY, 0.05),
      530,
      880,
      lerp(6.25, 5.15, kk),
      V(lerp(-0.44, -0.4, kk), lerp(0.30, 0.24, kk), lerp(1.0, 0.9, kk)),
      46
    );
  };

  return {s, kanca, kacar, boru, havuz, yuzuyor, kurek, batiyor, kapiya};
}
