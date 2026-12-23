import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b));

function tex(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

export function makeConcreteTex() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#4a4840'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) {
    const g = randi(30, 90);
    x.fillStyle = `rgba(${g},${g-5},${g-10},${rand(.02,.09)})`;
    x.fillRect(rand(0, S), rand(0, S), rand(1, 3), rand(1, 3));
  }
  for (let i = 0; i < 30; i++) {
    x.fillStyle = `rgba(${randi(90,150)},${randi(45,80)},${randi(15,35)},${rand(.08,.22)})`;
    x.beginPath(); x.arc(rand(0, S), rand(0, S), rand(6, 28), 0, Math.PI * 2); x.fill();
  }
  x.strokeStyle = 'rgba(0,0,0,0.4)'; x.lineWidth = 1.2;
  for (let i = 0; i < 12; i++) {
    x.beginPath(); let px = rand(0, S), py = rand(0, S); x.moveTo(px, py);
    for (let s = 0; s < 8; s++) { px += rand(-24, 24); py += rand(-24, 24); x.lineTo(px, py); }
    x.stroke();
  }
  x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(0, S / 2); x.lineTo(S, S / 2); x.moveTo(S / 2, 0); x.lineTo(S / 2, S); x.stroke();
  for (let i = 0; i < 20; i++) {
    x.fillStyle = `rgba(15,15,15,${rand(.05,.16)})`;
    x.fillRect(rand(0, S), 0, rand(1, 4), rand(50, S));
  }
  return tex(c);
}

export function makeAsphaltTex() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#1c1c1e'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 14000; i++) {
    const g = randi(18, 75);
    x.fillStyle = `rgba(${g},${g},${g},${rand(.08,.32)})`;
    x.fillRect(rand(0, S), rand(0, S), rand(1, 2), rand(1, 2));
  }
  x.strokeStyle = 'rgba(0,0,0,0.65)'; x.lineWidth = 1;
  for (let i = 0; i < 16; i++) {
    x.beginPath(); let px = rand(0, S), py = rand(0, S); x.moveTo(px, py);
    for (let s = 0; s < 10; s++) { px += rand(-20, 20); py += rand(-20, 20); x.lineTo(px, py); }
    x.stroke();
  }
  x.fillStyle = 'rgba(190,170,40,0.45)';
  for (let i = 0; i < S; i += 32) x.fillRect(i, S / 2 - 3, 18, 6);
  for (let i = 0; i < 8; i++) {
    x.fillStyle = 'rgba(0,0,0,0.5)';
    x.beginPath(); x.arc(rand(0, S), rand(0, S), rand(4, 12), 0, Math.PI * 2); x.fill();
  }
  return tex(c);
}

export function makePanelTex() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#5a5850'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 5000; i++) {
    const g = randi(40, 100);
    x.fillStyle = `rgba(${g},${g-5},${g-8},${rand(.03,.1)})`;
    x.fillRect(rand(0, S), rand(0, S), rand(1, 3), rand(1, 3));
  }
  const cols = 4, rows = 6, cw = S / cols, ch = S / rows;
  for (let r = 0; r < rows; r++) for (let col = 0; col < cols; col++) {
    const wx = col * cw + cw * 0.22, wy = r * ch + ch * 0.2, ww = cw * 0.56, wh = ch * 0.55;
    x.fillStyle = '#2a2a2e'; x.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
    const dark = Math.random() < 0.35;
    x.fillStyle = dark ? '#08080a' : '#1a1a20'; x.fillRect(wx, wy, ww, wh);
    x.strokeStyle = '#2a2a2e'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(wx + ww / 2, wy); x.lineTo(wx + ww / 2, wy + wh);
    x.moveTo(wx, wy + wh / 2); x.lineTo(wx + ww, wy + wh / 2); x.stroke();
    if (!dark) { x.fillStyle = 'rgba(90,110,140,0.2)'; x.fillRect(wx + 2, wy + 2, ww / 2 - 3, wh / 2 - 3); }
    x.fillStyle = `rgba(20,15,10,${rand(.1,.25)})`;
    x.fillRect(wx + rand(0, ww), wy + wh, rand(1, 3), rand(4, 16));
  }
  for (let i = 0; i < 20; i++) {
    x.fillStyle = `rgba(${randi(100,160)},${randi(50,90)},${randi(15,40)},${rand(.08,.2)})`;
    x.beginPath(); x.arc(rand(0, S), rand(0, S), rand(4, 18), 0, Math.PI * 2); x.fill();
  }
  return tex(c);
}

export function makeMetalTex() {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#5a5048'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 3000; i++) {
    const g = randi(40, 90);
    x.fillStyle = `rgba(${g},${g-8},${g-15},${rand(.05,.15)})`;
    x.fillRect(rand(0, S), rand(0, S), rand(1, 3), rand(1, 3));
  }
  for (let i = 0; i < 20; i++) {
    x.fillStyle = `rgba(${randi(100,150)},${randi(45,75)},${randi(10,30)},${rand(.15,.35)})`;
    x.beginPath(); x.arc(rand(0, S), rand(0, S), rand(3, 14), 0, Math.PI * 2); x.fill();
  }
  return tex(c);
}

export function makeGrassTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  for (let i = 0; i < 18; i++) {
    const gx = rand(8, 56), gy = rand(20, 64);
    x.strokeStyle = `rgba(${randi(50,90)},${randi(70,110)},${randi(20,40)},${rand(.5,.9)})`;
    x.lineWidth = rand(1, 2.5);
    x.beginPath(); x.moveTo(gx, 64);
    x.quadraticCurveTo(gx + rand(-10, 10), gy, gx + rand(-16, 16), gy - rand(10, 30));
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  return t;
}

// Крона дерева — billboard с листвой
export function makeLeafTex() {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d');
  // полупрозрачный фон
  x.clearRect(0, 0, S, S);
  // много листиков
  for (let i = 0; i < 280; i++) {
    const cx = rand(20, S - 20), cy = rand(20, S - 20);
    const r = rand(4, 11);
    const g = randi(60, 130);
    x.fillStyle = `rgba(${randi(30,70)},${g},${randi(20,50)},${rand(.55,.95)})`;
    x.beginPath();
    x.ellipse(cx, cy, r, r * rand(0.4, 0.7), rand(0, Math.PI * 2), 0, Math.PI * 2);
    x.fill();
  }
  return new THREE.CanvasTexture(c);
}