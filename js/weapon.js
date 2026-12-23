import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';

export function makeWeapon(scene) {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.45, metalness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5a3a1a, roughness: 0.75, metalness: 0.1 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.9 });
  const handMat = new THREE.MeshStandardMaterial({ color: 0x6a5a4a, roughness: 0.9 });

  const gun = new THREE.Group();
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.55, 10), metalMat);
  barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0, -0.35); gun.add(barrel);
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.12, 10), metalMat);
  muzzle.rotation.x = Math.PI / 2; muzzle.position.set(0, 0, -0.66); gun.add(muzzle);
  const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.35), woodMat);
  handguard.position.set(0, -0.01, -0.28); gun.add(handguard);
  const mag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.1), metalMat);
  mag.position.set(0, -0.12, -0.12); mag.rotation.x = 0.25; gun.add(mag);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.14, 0.06), woodMat);
  grip.position.set(0, -0.1, 0.04); grip.rotation.x = -0.25; gun.add(grip);
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 0.3), woodMat);
  stock.position.set(0, -0.02, 0.22); gun.add(stock);
  const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.18), metalMat);
  bolt.position.set(0.04, 0.02, -0.05); gun.add(bolt);
  const sight = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.04), metalMat);
  sight.position.set(0, 0.05, -0.55); gun.add(sight);
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.12), handMat);
  hand.position.set(0.01, -0.07, -0.28); gun.add(hand);
  const hand2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.12), handMat);
  hand2.position.set(-0.02, -0.1, 0.02); gun.add(hand2);

  gun.position.set(0.28, -0.26, -0.55);
  gun.rotation.set(0.02, -0.08, 0.04);
  group.add(gun);
  group.userData = { gun, basePos: gun.position.clone(), baseRot: gun.rotation.clone() };
  scene.add(group);
  return group;
}

export function updateWeapon(weaponGroup, bobT, bobAmt, swayX, swayY, recoil) {
  const u = weaponGroup.userData;
  const g = u.gun;
  const wbY = Math.sin(bobT) * 0.014 * bobAmt;
  const wbX = Math.cos(bobT * 0.5) * 0.012 * bobAmt;
  g.position.set(
    u.basePos.x + wbX + swayX * 0.15,
    u.basePos.y + wbY + swayY * 0.12 - recoil * 0.04,
    u.basePos.z + recoil * 0.12
  );
  g.rotation.set(
    u.baseRot.x + swayY * 0.4 + recoil * 0.12,
    u.baseRot.y + swayX * 0.5,
    u.baseRot.z - swayX * 0.3
  );
}