import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';

const rand = (a, b) => a + Math.random() * (b - a);

export function makeZombie() {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x5a6a4a, roughness: 0.9, metalness: 0.05 });
  const clothMat = new THREE.MeshStandardMaterial({ color: 0x3a4a3a, roughness: 0.95 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a3028, roughness: 0.95 });

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.28), clothMat);
  pelvis.position.y = 0.92; pelvis.castShadow = true; g.add(pelvis);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.32), clothMat);
  torso.position.y = 1.32; torso.castShadow = true; g.add(torso);
  for (let i = 0; i < 3; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.34), skinMat);
    rib.position.set(0, 1.18 + i * 0.14, 0.01); g.add(rib);
  }
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), skinMat);
  head.position.y = 1.82; head.castShadow = true; g.add(head);
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.22), skinMat);
  jaw.position.set(0, 1.7, 0.06); g.add(jaw);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff3300 });
  const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), eyeMat);
  e1.position.set(-0.09, 1.86, 0.21);
  const e2 = e1.clone(); e2.position.x = 0.09; g.add(e1, e2);

  function makeArm(side) {
    const arm = new THREE.Group();
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), clothMat);
    sh.position.set(side * 0.35, 1.55, 0); arm.add(sh);
    const up = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), clothMat);
    up.position.set(side * 0.38, 1.32, 0.15); up.rotation.x = -0.6; up.castShadow = true; arm.add(up);
    const lo = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 0.12), skinMat);
    lo.position.set(side * 0.38, 1.15, 0.42); lo.rotation.x = -1.1; arm.add(lo);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.16), skinMat);
    hand.position.set(side * 0.38, 1.05, 0.68); arm.add(hand);
    return { group: arm, up, lo, hand };
  }
  const armL = makeArm(-1), armR = makeArm(1);
  g.add(armL.group, armR.group);

  function makeLeg(side) {
    const leg = new THREE.Group();
    const hip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.2), clothMat);
    hip.position.set(side * 0.16, 0.68, 0); hip.castShadow = true; leg.add(hip);
    const knee = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.18), darkMat);
    knee.position.set(side * 0.16, 0.3, 0); knee.castShadow = true; leg.add(knee);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.28), darkMat);
    foot.position.set(side * 0.16, 0.05, 0.06); leg.add(foot);
    return { group: leg, hip, knee, foot };
  }
  const legL = makeLeg(-1), legR = makeLeg(1);
  g.add(legL.group, legR.group);
  g.userData = { torso, head, armL, armR, legL, legR, skinMat, clothMat, eyeMat };
  return g;
}

export function spawnZombies(scene, size, count = 9) {
  const arr = [];
  for (let i = 0; i < count; i++) {
    const zx = rand(10, size - 10), zz = rand(10, size - 10);
    const mesh = makeZombie();
    mesh.position.set(zx, 0, zz);
    scene.add(mesh);
    arr.push({
      x: zx, z: zz, r: 0.5, hp: 45, maxHp: 45,
      speed: rand(1.0, 1.7), dmg: 11,
      angle: 0, attackCd: 0, hitFlash: 0, wanderT: 0,
      wx: 0, wz: 0, alert: false, dead: false,
      walkPhase: rand(0, Math.PI * 2), mesh
    });
  }
  return arr;
}