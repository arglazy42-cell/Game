import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';

// Луч света (god ray) — аддитивный шейдер
export function makeShaftMaterial(color = 0xffcc88, intensity = 0.5) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
      uIntensity: { value: intensity }
    },
    vertexShader: `
      varying vec2 vUv; varying vec3 vWorldPos;
      void main(){
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor; uniform float uTime; uniform float uIntensity;
      varying vec2 vUv; varying vec3 vWorldPos;
      void main(){
        float edge = 1.0 - abs(vUv.x - 0.5) * 2.0;
        edge = pow(edge, 2.4);
        float vert = 1.0 - vUv.y;
        vert = pow(vert, 1.8);
        float flicker = 0.85 + 0.15 * sin(uTime * 1.7 + vWorldPos.x * 0.3);
        float a = edge * vert * flicker * uIntensity;
        gl_FragColor = vec4(uColor, a);
      }
    `
  });
}

// Трава — billboard с ветром
export function makeGrassMaterial(texture) {
  return new THREE.ShaderMaterial({
    transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, depthWrite: false,
    uniforms: {
      uMap: { value: texture },
      uTime: { value: 0 }
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main(){
        vUv = uv;
        vec3 pos = position;
        // ветер: смещение верхних вершин
        float wind = sin(uTime * 2.0 + pos.x * 3.0 + pos.z * 2.0) * 0.06;
        pos.x += wind * uv.y;
        pos.z += wind * 0.5 * uv.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      varying vec2 vUv;
      void main(){
        vec4 c = texture2D(uMap, vUv);
        if(c.a < 0.3) discard;
        // лёгкая тень снизу
        c.rgb *= 0.85 + 0.15 * vUv.y;
        gl_FragColor = c;
      }
    `
  });
}

// Небо — градиент с солнцем
export function makeSkyMaterial(sunDir) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: {
      uSunDir: { value: sunDir.clone().normalize() },
      uTop: { value: new THREE.Color(0x2a3a4a) },
      uHorizon: { value: new THREE.Color(0xd8a870) },
      uBottom: { value: new THREE.Color(0x1a1408) }
    },
    vertexShader: `
      varying vec3 vDir;
      void main(){
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir, uTop, uHorizon, uBottom;
      varying vec3 vDir;
      void main(){
        float h = vDir.y;
        vec3 col;
        if(h > 0.0) col = mix(uHorizon, uTop, pow(h, 0.6));
        else col = mix(uHorizon, uBottom, pow(-h, 0.5));
        // солнце
        float sun = max(dot(normalize(vDir), normalize(uSunDir)), 0.0);
        col += vec3(1.0, 0.8, 0.5) * pow(sun, 64.0) * 1.5;
        col += vec3(1.0, 0.6, 0.3) * pow(sun, 8.0) * 0.4;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
}