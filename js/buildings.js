import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';
import { makePanelTex } from './textures.js';

const rand = (a, b) => a + Math.random() * (b - a);

function panelMat(w, h) {
  const mat = new THREE.MeshStandardMaterial({
    map: makePanelTex(), roughness: 0.9, metalness: 0.15, color: 0x9a9090
  });
  mat.map.repeat.set(w / 3, h / 3);
  return mat;
}

export function makeHotel() {
  const g = new THREE.Group();
  const w = 12, h = 28, d = 10;
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), panelMat(w, h));
  body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xb0a8a0, roughness: 0.8 });
  for (let i = -2; i <= 2; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.45, h, d + 0.2), stripeMat);
    s.position.set(i * w / 5, h / 2, 0); g.add(s);
  }
  const signMat = new THREE.MeshBasicMaterial({ color: 0xcc3300 });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.7, 1.6), signMat);
  sign.position.set(0, h - 2.5, d / 2 + 0.11); g.add(sign);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.6, d + 0.5),
    new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.7 }));
  roof.position.y = h + 0.3; g.add(roof);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4, 6),
    new THREE.MeshStandardMaterial({ color: 0x888 }));
  ant.position.y = h + 2; g.add(ant);
  return g;
}

export function makePalace() {
  const g = new THREE.Group();
  const w = 16, h = 10, d = 12;
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), panelMat(w, h));
  body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const colMat = new THREE.MeshStandardMaterial({ color: 0xaaa89a, roughness: 0.8 });
  for (let i = -3; i <= 3; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, h, 10), colMat);
    c.position.set(i * w / 7, h / 2, d / 2 + 0.6); c.castShadow = true; g.add(c);
  }
  const portico = new THREE.Mesh(new THREE.BoxGeometry(w + 2, 0.7, 2.8), colMat);
  portico.position.set(0, h + 0.35, d / 2 + 0.6); g.add(portico);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.5, d + 0.3),
    new THREE.MeshStandardMaterial({ color: 0x3a3a3e }));
  roof.position.y = h + 0.25; g.add(roof);
  return g;
}

export function makeFerrisWheel() {
  const g = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x555550, roughness: 0.6, metalness: 0.7 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 4.5, 8), metalMat);
  base.position.y = 2.25; base.castShadow = true; g.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.18, 8, 32), metalMat);
  ring.position.y = 8.5; ring.rotation.y = Math.PI / 2; ring.castShadow = true; g.add(ring);
  const ring2 = ring.clone(); ring2.scale.set(0.85, 0.85, 0.85); g.add(ring2);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 6.5), metalMat);
    spoke.position.set(0, 8.5 + Math.cos(a) * 3.25, Math.sin(a) * 3.25);
    spoke.rotation.x = a; g.add(spoke);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85),
      new THREE.MeshStandardMaterial({ color: 0x4a4a50, roughness: 0.8 }));
    cab.position.set(0, 8.5 + Math.cos(a) * 6.5, Math.sin(a) * 6.5);
    cab.castShadow = true; g.add(cab);
  }
  return g;
}

export function makePanelHouse() {
  const g = new THREE.Group();
  const w = rand(9, 14), h = rand(12, 22), d = rand(8, 11);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), panelMat(w, h));
  body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.5, d + 0.4),
    new THREE.MeshStandardMaterial({ color: 0x2e2e32 }));
  roof.position.y = h + 0.25; g.add(roof);
  const balcMat = new THREE.MeshStandardMaterial({ color: 0x4a4a48, roughness: 0.8 });
  for (let fl = 1; fl < Math.floor(h / 3); fl++) {
    for (let bx = -w / 2 + 2; bx < w / 2 - 1; bx += 2.5) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.15, 0.5), balcMat);
      b.position.set(bx, fl * 3, d / 2 + 0.25); g.add(b);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.05), balcMat);
      rail.position.set(bx, fl * 3 + 0.35, d / 2 + 0.5); g.add(rail);
    }
  }
  return g;
}