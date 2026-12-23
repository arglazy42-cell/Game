import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';
import { makeAsphaltTex } from './textures.js';
import { buildLawns, buildGrass, buildTrees, buildBushes } from './nature.js';
import { makeHotel, makePalace, makeFerrisWheel, makePanelHouse } from './buildings.js';
import { makeMetalMats, makeBus, makeCar, makeBarrel, makeCrate, makeLamp, makeCurb } from './props.js';

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b));

// Открытый город: размер в метрах
export const CITY_SIZE = 220;

// Список коллайдеров (AABB)
export const colliders = [];

function addBoxCollider(cx, cz, w, d) {
  colliders.push({ x1: cx - w / 2, x2: cx + w / 2, z1: cz - d / 2, z2: cz + d / 2 });
}

export function buildCity(scene, sunDir) {
  const S = CITY_SIZE;
  const world = new THREE.Group();
  scene.add(world);

  // земля — большая плоскость с асфальтом
  const asphaltTex = makeAsphaltTex();
  asphaltTex.repeat.set(S / 6, S / 6);
  const groundMat = new THREE.MeshStandardMaterial({
    map: asphaltTex, roughness: 0.95, metalness: 0.05, color: 0x9a9a9a
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(S, S), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(S / 2, 0, S / 2);
  ground.receiveShadow = true;
  world.add(ground);

  // газоны
  buildLawns(scene, S, 22);

  // === ПЛАНИРОВКА ГОРОДА: сетка улиц ===
  // Улицы идут крест-накрест. Дороги шириной 12 м.
  const roadMat = new THREE.MeshStandardMaterial({
    map: asphaltTex, roughness: 0.9, color: 0x8a8a8a
  });

  // центральная площадь
  const plazaSize = 40;
  const plazaX = S / 2, plazaZ = S / 2;

  // проспекты (горизонтальные и вертикальные)
  const streetPositions = [40, 90, 140, 190];
  const streetWidth = 12;
  // вертикальные
  for (const sx of streetPositions) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(streetWidth, S), roadMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(sx, 0.02, S / 2);
    m.receiveShadow = true;
    world.add(m);
  }
  // горизонтальные
  for (const sz of streetPositions) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(S, streetWidth), roadMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(S / 2, 0.02, sz);
    m.receiveShadow = true;
    world.add(m);
  }

  // бордюры вдоль улиц
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x6a6a68, roughness: 0.9 });
  for (const sx of streetPositions) {
    for (const side of [-1, 1]) {
      const curb = makeCurb(curbMat, S, 'z');
      curb.position.set(sx + side * (streetWidth / 2 + 0.2), 0.13, S / 2);
      world.add(curb);
    }
  }
  for (const sz of streetPositions) {
    for (const side of [-1, 1]) {
      const curb = makeCurb(curbMat, S, 'x');
      curb.position.set(S / 2, 0.13, sz + side * (streetWidth / 2 + 0.2));
      world.add(curb);
    }
  }

  // === ЗДАНИЯ ===
  const mats = makeMetalMats();

  // Гостиница «Полесье» на центральной площади
  const hotel = makeHotel();
  hotel.position.set(plazaX - 22, 0, plazaZ - 10);
  hotel.rotation.y = Math.PI / 2;
  world.add(hotel);
  addBoxCollider(plazaX - 22, plazaZ - 10, 12, 12);

  // ДК «Энергетик»
  const palace = makePalace();
  palace.position.set(plazaX + 25, 0, plazaZ + 5);
  world.add(palace);
  addBoxCollider(plazaX + 25, plazaZ + 5, 18, 14);

  // Колесо обозрения
  const wheel = makeFerrisWheel();
  wheel.position.set(plazaX, 0, plazaZ + 30);
  wheel.rotation.y = Math.PI / 2;
  world.add(wheel);
  addBoxCollider(plazaX, plazaZ + 30, 4, 4);

  // Панельки вокруг — по сетке кварталов
  const houses = [];
  const blocks = [
    { x: 20, z: 20 }, { x: 70, z: 20 }, { x: 120, z: 20 }, { x: 170, z: 20 },
    { x: 20, z: 70 }, { x: 170, z: 70 },
    { x: 20, z: 120 }, { x: 170, z: 120 },
    { x: 20, z: 170 }, { x: 70, z: 170 }, { x: 120, z: 170 }, { x: 170, z: 170 },
    { x: 65, z: 65 }, { x: 65, z: 140 }, { x: 140, z: 65 }, { x: 140, z: 140 },
  ];
  for (const b of blocks) {
    const h = makePanelHouse();
    h.position.set(b.x + rand(-4, 4), 0, b.z + rand(-4, 4));
    h.rotation.y = randi(0, 4) * Math.PI / 2;
    world.add(h);
    addBoxCollider(b.x, b.z, 12, 10);
    houses.push(h);
  }

  // === ДЕРЕВЬЯ, КУСТЫ, ТРАВА ===
  const trees = buildTrees(scene, S, 90);
  for (const p of trees.positions) addBoxCollider(p.x, p.z, 0.5, 0.5);
  buildBushes(scene, S, 240);
  const grass = buildGrass(scene, S, 4200);

  // === ПРОПСЫ: машины, автобусы, бочки, ящики, фонари ===
  for (let i = 0; i < 6; i++) {
    const bus = makeBus(mats);
    const onStreet = randi(0, 2) === 0;
    if (onStreet) {
      const sx = streetPositions[randi(0, streetPositions.length)] + rand(-3, 3);
      bus.position.set(sx, 0, rand(15, S - 15));
      bus.rotation.y = 0;
    } else {
      const sz = streetPositions[randi(0, streetPositions.length)] + rand(-3, 3);
      bus.position.set(rand(15, S - 15), 0, sz);
      bus.rotation.y = Math.PI / 2;
    }
    world.add(bus);
    addBoxCollider(bus.position.x, bus.position.z, 7.4, 2.8);
  }
  for (let i = 0; i < 14; i++) {
    const car = makeCar(mats);
    car.position.set(rand(15, S - 15), 0, rand(15, S - 15));
    car.rotation.y = rand(0, Math.PI * 2);
    world.add(car);
    addBoxCollider(car.position.x, car.position.z, 4.3, 2.0);
  }
  for (let i = 0; i < 40; i++) {
    const b = makeBarrel(mats);
    b.position.set(rand(10, S - 10), 0.58, rand(10, S - 10));
    world.add(b);
  }
  for (let i = 0; i < 30; i++) {
    const c = makeCrate(mats);
    c.position.set(rand(10, S - 10), c.position.y, rand(10, S - 10));
    world.add(c);
  }
  // фонари вдоль улиц
  for (const sx of streetPositions) {
    for (let z = 10; z < S - 10; z += 22) {
      const lamp = makeLamp(mats);
      lamp.position.set(sx + streetWidth / 2 + 1.2, 0, z);
      world.add(lamp);
    }
  }
  for (const sz of streetPositions) {
    for (let x = 10; x < S - 10; x += 22) {
      const lamp = makeLamp(mats);
      lamp.position.set(x, 0, sz + streetWidth / 2 + 1.2);
      world.add(lamp);
    }
  }

  return { world, grass, trees };
}

// Проверка коллизии AABB (игрок как круг, аппроксимируем)
export function collideCity(x, z, r) {
  // границы города
  if (x < r || x > CITY_SIZE - r || z < r || z > CITY_SIZE - r) return true;
  for (const c of colliders) {
    const nx = Math.max(c.x1, Math.min(x, c.x2));
    const nz = Math.max(c.z1, Math.min(z, c.z2));
    const dx = x - nx, dz = z - nz;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}

export function tryMove(ent, dx, dz) {
  if (!collideCity(ent.x + dx, ent.z, ent.r || 0.42)) ent.x += dx;
  if (!collideCity(ent.x, ent.z + dz, ent.r || 0.42)) ent.z += dz;
}