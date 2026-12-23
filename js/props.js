import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';
import { makeMetalTex } from './textures.js';

const rand = (a, b) => a + Math.random() * (b - a);

export function makeMetalMats() {
  const metalTex = makeMetalTex();
  return {
    rust: new THREE.MeshStandardMaterial({ map: metalTex, color: 0x6a4a2a, roughness: 0.85, metalness: 0.4 }),
    metal: new THREE.MeshStandardMaterial({ map: metalTex, color: 0x3a3a40, roughness: 0.6, metalness: 0.65 }),
    barrel: new THREE.MeshStandardMaterial({ map: metalTex, color: 0x8a5a2a, roughness: 0.8, metalness: 0.35 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.9 })
  };
}

export function makeBus(mats) {
  const bus = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(7.4, 2.6, 2.8), mats.rust);
  body.position.y = 1.55; body.castShadow = true; body.receiveShadow = true; bus.add(body);
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.5, 2.7), mats.metal);
  skirt.position.y = 0.5; skirt.castShadow = true; bus.add(skirt);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.35, 2.6), mats.metal);
  roof.position.y = 3.0; roof.castShadow = true; bus.add(roof);
  const wmat = new THREE.MeshBasicMaterial({ color: 0x0a0a10 });
  for (let side = 0; side < 2; side++) {
    for (let w = 0; w < 5; w++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.85), wmat);
      win.position.set(-2.7 + w * 1.35, 2.1, side === 0 ? 1.41 : -1.41);
      if (side === 1) win.rotation.y = Math.PI;
      bus.add(win);
    }
  }
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.0), wmat);
  ws.position.set(3.71, 2.1, 0); ws.rotation.y = Math.PI / 2; bus.add(ws);
  const rear = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.0), wmat);
  rear.position.set(-3.71, 2.1, 0); rear.rotation.y = -Math.PI / 2; bus.add(rear);
  const wheelGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.35, 12);
  for (const wx of [-2.3, 2.3]) for (const wz of [-1.35, 1.35]) {
    const wh = new THREE.Mesh(wheelGeo, mats.dark);
    wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.58, wz);
    wh.castShadow = true; bus.add(wh);
  }
  return bus;
}

export function makeCar(mats) {
  const car = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.3, 1.2, 1.9), mats.rust);
  body.position.y = 0.85; body.castShadow = true; body.receiveShadow = true; car.add(body);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.4, 1.85), mats.metal);
  hood.position.set(1.45, 1.55, 0); car.add(hood);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 1.7), mats.metal);
  cab.position.set(-0.4, 1.85, 0); cab.castShadow = true; car.add(cab);
  const wmat = new THREE.MeshBasicMaterial({ color: 0x0a0a10 });
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.55), wmat);
  ws.position.set(0.72, 1.85, 0.86); car.add(ws);
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.55), wmat);
  rw.position.set(-1.52, 1.85, 0.86); car.add(rw);
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.25, 10);
  for (const wx of [-1.3, 1.3]) for (const wz of [-0.95, 0.95]) {
    const wh = new THREE.Mesh(wheelGeo, mats.dark);
    wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.38, wz); car.add(wh);
  }
  return car;
}

export function makeBarrel(mats) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.15, 12), mats.barrel);
  m.castShadow = true; m.receiveShadow = true;
  m.position.y = 0.58;
  return m;
}
export function makeCrate(mats) {
  const sz = rand(0.7, 1.1);
  const m = new THREE.Mesh(new THREE.BoxGeometry(sz, sz, sz), mats.rust);
  m.castShadow = true; m.receiveShadow = true;
  m.position.y = sz / 2;
  return m;
}
export function makeLamp(mats) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 8, 8), mats.metal);
  pole.position.y = 4; pole.castShadow = true; g.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.1), mats.metal);
  arm.position.set(0.7, 7.8, 0); g.add(arm);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffcc88 }));
  lamp.position.set(1.4, 7.7, 0); g.add(lamp);
  return g;
}

// Бордюр — низкий длинный бокс
export function makeCurb(mat, length, dir) {
  const geo = dir === 'x'
    ? new THREE.BoxGeometry(length, 0.25, 0.35)
    : new THREE.BoxGeometry(0.35, 0.25, length);
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  return m;
}