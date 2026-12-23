import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';
import { makeGrassMaterial } from './shaders.js';
import { makeGrassTex, makeLeafTex } from './textures.js';

const rand = (a, b) => a + Math.random() * (b - a);

// Газон — большие плоскости с тёмно-зелёной текстурой
export function buildLawns(scene, size, count = 18) {
  const g = new THREE.Group();
  const texCanvas = document.createElement('canvas');
  texCanvas.width = texCanvas.height = 128;
  const x = texCanvas.getContext('2d');
  x.fillStyle = '#2a3a1a'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 3000; i++) {
    const g2 = Math.floor(rand(30, 70));
    x.fillStyle = `rgba(${g2},${g2 + 30},${g2 - 10},${rand(.1, .4)})`;
    x.fillRect(rand(0, 128), rand(0, 128), rand(1, 3), rand(1, 3));
  }
  const tex = new THREE.CanvasTexture(texCanvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 1, color: 0x8a9a6a });
  for (let i = 0; i < count; i++) {
    const w = rand(8, 22), d = rand(8, 22);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(rand(10, size - 10), 0.01, rand(10, size - 10));
    m.receiveShadow = true;
    g.add(m);
  }
  scene.add(g);
  return g;
}

// Трава — instanced billboards с ветром
export function buildGrass(scene, size, count = 3500) {
  const grassTex = makeGrassTex();
  const mat = makeGrassMaterial(grassTex);
  const geo = new THREE.PlaneGeometry(0.9, 0.9);
  const dummy = new THREE.Object3D();
  const inst = new THREE.InstancedMesh(geo, mat, count);
  for (let i = 0; i < count; i++) {
    dummy.position.set(rand(0, size), 0.45, rand(0, size));
    dummy.rotation.y = rand(0, Math.PI);
    dummy.scale.setScalar(rand(0.6, 1.5));
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.frustumCulled = false;
  scene.add(inst);
  return { mesh: inst, mat };
}

// Дерево: ствол + несколько billboard-плоскостей с листвой
export function makeTree(leafMat) {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.95 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 4.5, 8), trunkMat);
  trunk.position.y = 2.25; trunk.castShadow = true; trunk.receiveShadow = true; g.add(trunk);
  // ветки
  for (let i = 0; i < 4; i++) {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.8, 5), trunkMat);
    br.position.set(rand(-0.4, 0.4), 3.8 + i * 0.3, rand(-0.4, 0.4));
    br.rotation.set(rand(-0.6, 0.6), rand(0, Math.PI), rand(-0.6, 0.6));
    br.castShadow = true; g.add(br);
  }
  // листва — 4 пересекающиеся плоскости
  const leafGeo = new THREE.PlaneGeometry(4.2, 4.2);
  for (let i = 0; i < 4; i++) {
    const l = new THREE.Mesh(leafGeo, leafMat);
    l.position.y = 5.4;
    l.rotation.y = i * Math.PI / 4;
    l.castShadow = false;
    g.add(l);
  }
  return g;
}

export function buildTrees(scene, size, count = 70) {
  const leafMat = new THREE.MeshBasicMaterial({
    map: makeLeafTex(), transparent: true, alphaTest: 0.35,
    side: THREE.DoubleSide, depthWrite: false
  });
  const g = new THREE.Group();
  const dummy = new THREE.Object3D();
  // делаем инстанс стволов
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.35, 4.5, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.95 });
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  trunkInst.castShadow = true; trunkInst.receiveShadow = true;
  // инстанс листвы (4 плоскости на дерево = 4*count)
  const leafGeo = new THREE.PlaneGeometry(4.2, 4.2);
  const leafInst = new THREE.InstancedMesh(leafGeo, leafMat, count * 4);
  const positions = [];
  for (let i = 0; i < count; i++) {
    const x = rand(6, size - 6), z = rand(6, size - 6);
    const scale = rand(0.8, 1.4);
    positions.push({ x, z, scale });
    dummy.position.set(x, 2.25 * scale, z);
    dummy.scale.setScalar(scale);
    dummy.rotation.y = rand(0, Math.PI * 2);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
    for (let k = 0; k < 4; k++) {
      dummy.position.set(x, 5.4 * scale, z);
      dummy.scale.setScalar(scale);
      dummy.rotation.y = k * Math.PI / 4 + rand(-0.15, 0.15);
      dummy.updateMatrix();
      leafInst.setMatrixAt(i * 4 + k, dummy.matrix);
    }
  }
  trunkInst.instanceMatrix.needsUpdate = true;
  leafInst.instanceMatrix.needsUpdate = true;
  trunkInst.frustumCulled = false;
  leafInst.frustumCulled = false;
  g.add(trunkInst, leafInst);
  scene.add(g);
  return { group: g, positions };
}

// Кусты — billboard-плоскости
export function buildBushes(scene, size, count = 200) {
  const bushTex = makeLeafTex();
  const mat = new THREE.MeshBasicMaterial({
    map: bushTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, depthWrite: false
  });
  const geo = new THREE.PlaneGeometry(1.6, 1.6);
  const inst = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    dummy.position.set(rand(0, size), 0.8, rand(0, size));
    dummy.rotation.y = rand(0, Math.PI);
    dummy.scale.setScalar(rand(0.7, 1.4));
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.frustumCulled = false;
  scene.add(inst);
  return inst;
}