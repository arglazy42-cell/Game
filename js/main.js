import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';
import { makeShaftMaterial, makeSkyMaterial } from './shaders.js';
import { buildCity, collideCity, tryMove, CITY_SIZE } from './world.js';
import { spawnZombies } from './enemies.js';
import { makeWeapon, updateWeapon } from './weapon.js';
import { initAudio, beep, noise } from './audio.js';

const isTouch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
if (isTouch) document.getElementById('touch').style.display = 'block';

// ============ RENDERER ============
const renderer = new THREE.WebGLRenderer({ antialias: !isTouch, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x8a7a5a, 0.008);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.08, 400);
camera.position.set(0, 1.7, 0);

// сцена оружия
const weaponScene = new THREE.Scene();
const weaponCam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.01, 10);
weaponScene.add(new THREE.AmbientLight(0xffffff, 0.7));
const wLight = new THREE.PointLight(0xffcc88, 1.2, 5);
wLight.position.set(0.3, 0.4, 0.5);
weaponScene.add(wLight);

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  weaponCam.aspect = innerWidth / innerHeight; weaponCam.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// ============ СВЕТ ============
const ambient = new THREE.AmbientLight(0x504838, 0.55); scene.add(ambient);
const hemi = new THREE.HemisphereLight(0x9ab0c0, 0x3a2a1a, 0.5); scene.add(hemi);

const sunDir = new THREE.Vector3(-55, 40, 35);
const sun = new THREE.DirectionalLight(0xffd9a0, 2.6);
sun.position.copy(sunDir);
sun.castShadow = true;
sun.shadow.mapSize.set(isTouch ? 1024 : 2048, isTouch ? 1024 : 2048);
sun.shadow.camera.near = 1; sun.shadow.camera.far = 250;
sun.shadow.camera.left = -120; sun.shadow.camera.right = 120;
sun.shadow.camera.top = 120; sun.shadow.camera.bottom = -120;
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
scene.add(sun); scene.add(sun.target);
sun.target.position.set(CITY_SIZE / 2, 0, CITY_SIZE / 2);

const rim = new THREE.DirectionalLight(0xffaa66, 0.5);
rim.position.set(45, 22, -35);
scene.add(rim);

// небо
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(300, 32, 16),
  makeSkyMaterial(sunDir)
);
scene.add(sky);

// ============ МИР ============
const { world, grass, trees } = buildCity(scene, sunDir);
const zombies = spawnZombies(scene, CITY_SIZE, 10);

// лучи света
const shaftMat = makeShaftMaterial(0xffcc88, 0.55);
const shaftGeo = new THREE.PlaneGeometry(3, 22);
const shafts = [];
for (let i = 0; i < 40; i++) {
  const s = new THREE.Mesh(shaftGeo, shaftMat.clone());
  const gx = 10 + Math.random() * (CITY_SIZE - 20);
  const gz = 10 + Math.random() * (CITY_SIZE - 20);
  s.position.set(gx, 10, gz);
  s.lookAt(gx - sunDir.x * 10, 10 - sunDir.y * 10, gz - sunDir.z * 10);
  s.rotateZ((Math.random() - 0.5) * 0.5);
  s.scale.set(0.8 + Math.random() * 2, 0.9 + Math.random() * 1.5, 1);
  world.add(s);
  shafts.push(s);
}

// оружие
const weaponGroup = makeWeapon(weaponScene);

// ============ ИГРОК ============
let state = 'menu';
let yaw = 0, pitch = 0;
let player = { x: 30, z: 30, r: 0.42, hp: 100, maxHp: 100, speed: 4.5, invuln: 0 };
let keys = {}, mouseDown = false;
let shake = 0, bloodT = 0, gameTime = 0;
let kills = 0, ammo = 30, ammoRes = 120, reloadT = 0, fireCd = 0;
let touchMove = { x: 0, y: 0 }, touchLook = { active: false, id: -1, lastX: 0, lastY: 0 };
let bobT = 0, bobAmt = 0, weaponRecoil = 0, weaponSwayX = 0, weaponSwayY = 0, lastYaw = 0, lastPitch = 0;
let particles = [], bullets = [];
let dosimeterAcc = 0, radiationLevel = 0;

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const $ = id => document.getElementById(id);

// ============ UI ============
function updateUI() {
  const p = player.hp / player.maxHp * 100;
  $('hpfill').style.width = p + '%';
  $('hpfill').style.background = p > 50 ? 'linear-gradient(90deg,#0f0,#7f0)' : p > 25 ? 'linear-gradient(90deg,#fa0,#ff0)' : 'linear-gradient(90deg,#f00,#f66)';
  $('ammoNum').textContent = ammo; $('ammoRes').textContent = ammoRes;
}
let msgTimer;
function showMsg(t, dur = 1800) {
  const m = $('msg'); m.textContent = t; m.classList.add('show');
  clearTimeout(msgTimer); msgTimer = setTimeout(() => m.classList.remove('show'), dur);
}

// ============ ЧАСТИЦЫ ============
const pGeo = new THREE.SphereGeometry(0.08, 4, 3);
const pMatCache = {};
function spawnParticles(x, y, z, color, count, spd = 3) {
  if (!pMatCache[color]) pMatCache[color] = new THREE.MeshBasicMaterial({ color, transparent: true });
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(pGeo, pMatCache[color].clone());
    m.position.set(x, y, z); scene.add(m);
    const a = rand(0, Math.PI * 2), el = rand(-0.5, 1);
    particles.push({ mesh: m, vx: Math.cos(a) * rand(0.5, spd), vy: el * rand(0.5, spd), vz: Math.sin(a) * rand(0.5, spd), life: 0.6, maxLife: 0.6 });
  }
}

// ============ СТРЕЛЬБА ============
function fire() {
  if (state !== 'play' || fireCd > 0 || reloadT > 0) return;
  if (ammo <= 0) { beep(120, 0.1, 'square', 0.08, -40); return; }
  ammo--; fireCd = 0.14;
  beep(200, 0.08, 'sawtooth', 0.14, -140);
  noise(0.12, 0.13);
  shake = Math.max(shake, 5);
  weaponRecoil = 1.0;
  $('flash').style.opacity = 0.14;
  setTimeout(() => $('flash').style.opacity = 0, 45);
  $('crosshair').classList.add('firing');
  setTimeout(() => $('crosshair').classList.remove('firing'), 100);
  const origin = new THREE.Vector3(player.x, 1.7, player.z);
  const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  const end = origin.clone().add(dir.clone().multiplyScalar(80));
  const geo = new THREE.BufferGeometry().setFromPoints([origin.clone(), end]);
  const mat = new THREE.LineBasicMaterial({ color: 0xffcc66, transparent: true, opacity: 0.9 });
  const line = new THREE.Line(geo, mat); scene.add(line);
  bullets.push({ line, life: 0.06, maxLife: 0.06 });
  let hitZ = null, hitDist = 80;
  for (const z of zombies) {
    if (z.dead) continue;
    const zc = new THREE.Vector3(z.x, 1.2, z.z);
    const toZ = zc.clone().sub(origin);
    const proj = toZ.dot(dir);
    if (proj < 0 || proj > hitDist) continue;
    const closest = origin.clone().add(dir.clone().multiplyScalar(proj));
    if (closest.distanceTo(zc) < 0.6) { hitDist = proj; hitZ = z; }
  }
  if (hitZ) {
    const dmg = rand(30, 46);
    hitZ.hp -= dmg; hitZ.hitFlash = 0.12; hitZ.alert = true;
    spawnParticles(hitZ.x, 1.2, hitZ.z, 0xaa0000, 12, 3.5);
    beep(80, 0.1, 'sawtooth', 0.12, -30);
    if (hitZ.hp <= 0) {
      hitZ.dead = true; kills++;
      scene.remove(hitZ.mesh);
      spawnParticles(hitZ.x, 1.0, hitZ.z, 0x880000, 22, 4);
      beep(60, 0.3, 'sawtooth', 0.15, -30);
      $('kills').textContent = kills;
    }
  }
  updateUI();
}
function reload() {
  if (reloadT > 0 || ammoRes <= 0 || ammo >= 30) return;
  reloadT = 1.3;
  beep(300, 0.08, 'square', 0.06);
  setTimeout(() => beep(400, 0.08, 'square', 0.06), 350);
  setTimeout(() => {
    const need = 30 - ammo, take = Math.min(need, ammoRes);
    ammo += take; ammoRes -= take; reloadT = 0; updateUI();
  }, 1300);
}

// ============ УРОН ============
function damagePlayer(dmg) {
  if (player.invuln > 0 || state !== 'play') return;
  player.hp -= dmg; player.invuln = 0.55;
  bloodT = 0.5; shake = Math.max(shake, 10 + dmg * 0.3);
  noise(0.15, 0.14); beep(110, 0.2, 'sawtooth', 0.16, -50);
  if (player.hp <= 0) { player.hp = 0; gameOver(); }
  updateUI();
}

// ============ ВВОД ============
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'KeyR' && state === 'play') reload();
});
addEventListener('keyup', e => keys[e.code] = false);
renderer.domElement.addEventListener('mousemove', e => {
  if (state !== 'play' || isTouch) return;
  yaw -= e.movementX * 0.0022;
  pitch = clamp(pitch - e.movementY * 0.0022, -1.1, 1.1);
});
addEventListener('mousedown', e => { if (e.button === 0) mouseDown = true; });
addEventListener('mouseup', e => { if (e.button === 0) mouseDown = false; });
addEventListener('contextmenu', e => e.preventDefault());

const joyBase = $('joyBase'), joyKnob = $('joyKnob'), lookZone = $('lookZone');
let joyActive = false, joyId = -1, joyCX = 0, joyCY = 0;
function joyStart(t) {
  const r = joyBase.getBoundingClientRect();
  joyCX = r.left + r.width / 2; joyCY = r.top + r.height / 2;
  joyActive = true; joyId = t.identifier; joyMove(t);
}
function joyMove(t) {
  if (!joyActive || t.identifier !== joyId) return;
  let dx = t.clientX - joyCX, dy = t.clientY - joyCY;
  const max = 48, len = Math.hypot(dx, dy);
  if (len > max) { dx = dx / len * max; dy = dy / len * max; }
  joyKnob.style.left = `calc(50% + ${dx}px)`; joyKnob.style.top = `calc(50% + ${dy}px)`;
  touchMove.x = dx / max; touchMove.y = dy / max;
}
function joyEnd(t) {
  if (t.identifier !== joyId) return;
  joyActive = false; joyId = -1;
  joyKnob.style.left = '50%'; joyKnob.style.top = '50%';
  touchMove.x = 0; touchMove.y = 0;
}
joyBase.addEventListener('touchstart', e => { e.preventDefault(); joyStart(e.changedTouches[0]); }, { passive: false });
joyBase.addEventListener('touchmove', e => { e.preventDefault(); joyMove(e.changedTouches[0]); }, { passive: false });
joyBase.addEventListener('touchend', e => { e.preventDefault(); joyEnd(e.changedTouches[0]); }, { passive: false });
joyBase.addEventListener('touchcancel', e => joyEnd(e.changedTouches[0]));
lookZone.addEventListener('touchstart', e => {
  e.preventDefault(); const t = e.changedTouches[0];
  touchLook.active = true; touchLook.id = t.identifier; touchLook.lastX = t.clientX; touchLook.lastY = t.clientY;
}, { passive: false });
lookZone.addEventListener('touchmove', e => {
  e.preventDefault();
  for (const t of e.changedTouches) {
    if (t.identifier !== touchLook.id) continue;
    const dx = t.clientX - touchLook.lastX, dy = t.clientY - touchLook.lastY;
    touchLook.lastX = t.clientX; touchLook.lastY = t.clientY;
    yaw -= dx * 0.006; pitch = clamp(pitch - dy * 0.006, -1.1, 1.1);
  }
}, { passive: false });
lookZone.addEventListener('touchend', e => {
  for (const t of e.changedTouches) if (t.identifier === touchLook.id) { touchLook.active = false; touchLook.id = -1; }
}, { passive: false });
function bindBtn(id, onDown, onUp) {
  const el = $(id);
  el.addEventListener('touchstart', e => { e.preventDefault(); el.classList.add('pressed'); onDown && onDown(); }, { passive: false });
  el.addEventListener('touchend', e => { e.preventDefault(); el.classList.remove('pressed'); onUp && onUp(); }, { passive: false });
  el.addEventListener('touchcancel', e => { el.classList.remove('pressed'); onUp && onUp(); }, { passive: false });
  el.addEventListener('mousedown', e => { e.preventDefault(); onDown && onDown(); });
  el.addEventListener('mouseup', e => { onUp && onUp(); });
}
bindBtn('btnFire', () => { if (state === 'play') fire(); });
bindBtn('btnReload', () => { if (state === 'play') reload(); });

// ============ FLOW ============
function startGame() {
  initAudio();
  player.hp = 100; player.invuln = 0;
  player.x = 30; player.z = 30;
  yaw = 0; pitch = 0;
  kills = 0; ammo = 30; ammoRes = 120; reloadT = 0; fireCd = 0;
  shake = 0; bloodT = 0; gameTime = 0; bobT = 0; bobAmt = 0; weaponRecoil = 0;
  state = 'play';
  $('start').style.display = 'none'; $('gameover').style.display = 'none';
  showMsg('ДОБРО ПОЖАЛОВАТЬ В ЗОНУ', 1800);
  updateUI();
}
function gameOver() {
  state = 'dead';
  $('stats').innerHTML = `Убито: ${kills}<br>Патронов осталось: ${ammo + ammoRes}`;
  $('gameover').style.display = 'flex';
  beep(70, 1, 'sawtooth', 0.2, -40); noise(0.5, 0.16);
}

// ============ UPDATE ============
function update(dt) {
  if (state !== 'play') return;
  gameTime += dt;

  // движение
  let mx = 0, mz = 0;
  if (keys['KeyW'] || keys['ArrowUp']) mz -= 1;
  if (keys['KeyS'] || keys['ArrowDown']) mz += 1;
  if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
  if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
  mx += touchMove.x; mz += touchMove.y;
  const ml = Math.hypot(mx, mz);
  let moving = false;
  if (ml > 0) {
    moving = true;
    mx /= ml; mz /= ml;
    const running = (keys['ShiftLeft'] || keys['ShiftRight']);
    const spd = player.speed * (running ? 1.65 : 1);
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const dx = (fx * (-mz) + rx * mx) * spd * dt;
    const dz = (fz * (-mz) + rz * mx) * spd * dt;
    tryMove(player, dx, dz);
  }

  // покачивание
  if (moving) { bobT += dt * 10; bobAmt = lerp(bobAmt, 1, 0.1); }
  else bobAmt = lerp(bobAmt, 0, 0.08);
  const bobY = Math.sin(bobT) * 0.045 * bobAmt;
  const bobX = Math.cos(bobT * 0.5) * 0.03 * bobAmt;
  const bobRoll = Math.sin(bobT * 0.5) * 0.012 * bobAmt;

  if (mouseDown || keys['KeyJ']) fire();
  if (fireCd > 0) fireCd -= dt;
  if (player.invuln > 0) player.invuln -= dt;
  if (weaponRecoil > 0) weaponRecoil = Math.max(0, weaponRecoil - dt * 6);

  camera.position.set(player.x + bobX * 0.3, 1.7 + bobY, player.z);
  camera.rotation.set(pitch, yaw, bobRoll, 'YXZ');

  // оружие
  const dYaw = yaw - lastYaw, dPitch = pitch - lastPitch;
  weaponSwayX = lerp(weaponSwayX, -dYaw * 1.8, 0.15);
  weaponSwayY = lerp(weaponSwayY, dPitch * 1.8, 0.15);
  lastYaw = yaw; lastPitch = pitch;
  updateWeapon(weaponGroup, bobT, bobAmt, weaponSwayX, weaponSwayY, weaponRecoil);

  // пули
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i]; b.life -= dt;
    b.line.material.opacity = b.life / b.maxLife;
    if (b.life <= 0) { scene.remove(b.line); b.line.geometry.dispose(); b.line.material.dispose(); bullets.splice(i, 1); }
  }

  // зомби
  for (const z of zombies) {
    if (z.dead) continue;
    if (z.hitFlash > 0) { z.hitFlash -= dt; z.mesh.userData.clothMat.emissive.setHex(0xffffff); z.mesh.userData.clothMat.emissiveIntensity = 1.4; }
    else z.mesh.userData.clothMat.emissive.setHex(0x000000);
    const dx = player.x - z.x, dz = player.z - z.z;
    const d = Math.hypot(dx, dz);
    if (d < 18) z.alert = true;
    if (d > 28) z.alert = false;
    if (z.alert) {
      const ang = Math.atan2(dx, dz);
      z.angle = ang;
      const spd = z.speed * dt;
      tryMove(z, Math.sin(ang) * spd, Math.cos(ang) * spd);
      z.mesh.rotation.y = ang;
      z.walkPhase += dt * 7;
      const wob = Math.sin(z.walkPhase) * 0.35;
      const wob2 = Math.cos(z.walkPhase) * 0.25;
      z.mesh.userData.legL.group.rotation.x = wob;
      z.mesh.userData.legR.group.rotation.x = -wob;
      z.mesh.userData.armL.group.rotation.x = wob2 * 0.5 - 0.2;
      z.mesh.userData.armR.group.rotation.x = -wob2 * 0.5 - 0.2;
      z.mesh.position.y = Math.abs(Math.sin(z.walkPhase)) * 0.04;
      if (d < z.r + player.r + 0.4) {
        if (z.attackCd <= 0) {
          damagePlayer(z.dmg); z.attackCd = 1.1;
          tryMove(player, -Math.sin(ang) * 0.4, -Math.cos(ang) * 0.4);
        }
      }
      if (z.attackCd > 0) z.attackCd -= dt;
    } else {
      z.wanderT -= dt;
      if (z.wanderT <= 0) {
        z.wanderT = rand(1, 3);
        const a = rand(0, Math.PI * 2);
        z.wx = Math.sin(a) * z.speed * 0.3; z.wz = Math.cos(a) * z.speed * 0.3;
      }
      tryMove(z, z.wx * dt, z.wz * dt);
      z.mesh.rotation.y += rand(-0.015, 0.015);
      z.walkPhase += dt * 3;
      z.mesh.position.y = Math.abs(Math.sin(z.walkPhase)) * 0.02;
    }
    z.mesh.position.x = z.x; z.mesh.position.z = z.z;
  }

  // частицы
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.mesh.position.x += p.vx * dt; p.mesh.position.y += p.vy * dt; p.mesh.position.z += p.vz * dt;
    p.vy -= 5 * dt; p.vx *= 0.94; p.vy *= 0.94; p.vz *= 0.94;
    p.life -= dt;
    p.mesh.material.opacity = p.life / p.maxLife;
    p.mesh.scale.setScalar(p.life / p.maxLife);
    if (p.life <= 0) { scene.remove(p.mesh); particles.splice(i, 1); }
  }

  // трава и лучи — время в шейдерах
  if (grass.mat.uniforms) grass.mat.uniforms.uTime.value = gameTime;
  for (const s of shafts) if (s.material.uniforms) s.material.uniforms.uTime.value = gameTime;

  // дозиметр
  dosimeterAcc += dt;
  if (dosimeterAcc > 0.5) {
    dosimeterAcc = 0;
    radiationLevel = 0.15 + Math.sin(gameTime * 0.3) * 0.05 + Math.random() * 0.05;
    $('dosimeter').textContent = '☢ ' + radiationLevel.toFixed(2) + ' мЗв/ч';
  }

  if (shake > 0) shake = Math.max(0, shake - dt * 30);
  if (bloodT > 0) bloodT = Math.max(0, bloodT - dt);
  $('blood').style.opacity = Math.min(1, bloodT * 2.5);

  // тени солнца следуют за игроком (чтобы не терять качество)
  sun.position.set(player.x + sunDir.x, sunDir.y, player.z + sunDir.z);
  sun.target.position.set(player.x, 0, player.z);
  sun.target.updateMatrixWorld();

  updateUI();
}

// ============ LOOP ============
let last = 0;
function loop(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0);
  last = ts;
  update(dt);
  if (shake > 0) {
    camera.position.x += rand(-shake * 0.015, shake * 0.015);
    camera.position.y += rand(-shake * 0.015, shake * 0.015);
  }
  renderer.autoClear = true;
  renderer.render(scene, camera);
  if (state === 'play' || state === 'dead') {
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(weaponScene, weaponCam);
    renderer.autoClear = true;
  }
  requestAnimationFrame(loop);
}

$('startBtn').onclick = startGame;
$('restartBtn').onclick = startGame;
requestAnimationFrame(loop);

setInterval(() => { if (state === 'play' && Math.random() < 0.35) beep(rand(35, 75), rand(0.8, 2.5), 'sine', 0.025, rand(-15, 15)); }, 4500);
setInterval(() => { if (state === 'play' && Math.random() < 0.2) noise(rand(0.1, 0.5), 0.025); }, 7000);