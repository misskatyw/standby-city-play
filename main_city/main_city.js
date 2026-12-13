import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const params = new URLSearchParams(window.location.search);
const SHOT = Number(params.get('shot') || '1');
if (SHOT === 4) document.body.classList.add('mobile-mode');

const canvas = document.getElementById('game');
const hudEl = document.getElementById('hud');

const HdrSanitizeShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      bvec3 bad = bvec3(isnan(c.r) || isinf(c.r), isnan(c.g) || isinf(c.g), isnan(c.b) || isinf(c.b));
      c.rgb = mix(c.rgb, vec3(0.0), bad);
      c.rgb = clamp(c.rgb, vec3(0.0), vec3(10.0));
      gl_FragColor = vec4(c.rgb, 1.0);
    }`,
};

// ── Renderer & Exact Layer-1-Matched Post-Processing Pipeline ──
const W = window.innerWidth;
const H = window.innerHeight;
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = SHOT === 1 ? 0.98 : SHOT === 2 ? 0.94 : SHOT === 3 ? 0.96 : 0.95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#050913');
scene.fog = new THREE.FogExp2('#091121', SHOT === 1 ? 0.0045 : 0.0028);

const camera = new THREE.PerspectiveCamera(SHOT === 4 ? 54 : 48, W / H, 0.15, 420);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new ShaderPass(HdrSanitizeShader));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(W, H),
  SHOT === 1 ? 0.36 : 0.38,
  0.50,
  0.82,
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// ── Synthetic Midnight Harbour PMREM Environment Map (gives real glossy wet glass/water/steel sheen!) ──
function createNightEnvironment() {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#040812');

  const domeGeo = new THREE.SphereGeometry(50, 24, 16);
  const domeMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {},
    vertexShader: `varying vec3 vPos; void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vPos;
      void main() {
        float h = normalize(vPos).y;
        vec3 zenith = vec3(0.015, 0.030, 0.070);
        vec3 horizon = vec3(0.055, 0.090, 0.165);
        vec3 warmBand = vec3(0.75, 0.48, 0.16) * exp(-pow((h - 0.02) * 16.0, 2.0)) * 0.24;
        vec3 col = mix(horizon, zenith, clamp(h * 1.8, 0.0, 1.0)) + warmBand;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  envScene.add(new THREE.Mesh(domeGeo, domeMat));

  // Subtle warm city light pins around horizon (prevents washing dark water pale!)
  const ringMat = new THREE.MeshBasicMaterial({ color: '#c47e24' });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.6), ringMat);
    panel.position.set(Math.cos(a) * 32, 2.5, Math.sin(a) * 32);
    panel.lookAt(0, 2.5, 0);
    envScene.add(panel);
  }
  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}
scene.environment = createNightEnvironment();

// ── Asset Loaders ──
const texLoader = new THREE.TextureLoader();
const gltfLoader = new GLTFLoader();

function loadTex(url, opts = {}) {
  return new Promise((resolve, reject) => {
    texLoader.load(
      url,
      (t) => {
        if (!opts.linear) t.colorSpace = THREE.SRGBColorSpace;
        if (opts.repeat) {
          t.wrapS = THREE.RepeatWrapping;
          t.wrapT = THREE.RepeatWrapping;
          t.repeat.set(opts.repeat[0], opts.repeat[1]);
        }
        t.anisotropy = 4;
        resolve(t);
      },
      undefined,
      reject,
    );
  });
}

function loadGlb(url) {
  return new Promise((resolve, reject) => {
    gltfLoader.load(url, resolve, undefined, reject);
  });
}

function normalizeGlbToHeight(sourceScene, targetHeight, opts = {}) {
  let hasSkinned = false;
  sourceScene.traverse((o) => { if (o.isSkinnedMesh) hasSkinned = true; });
  const clone = opts.inPlace ? sourceScene : (hasSkinned ? SkeletonUtils.clone(sourceScene) : sourceScene.clone(true));
  const minRough = opts.minRoughness ?? 0.62;
  const maxMetal = opts.maxMetalness ?? 0.25;
  const emissiveDamp = opts.emissiveDamp ?? 0.45;

  clone.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      if (o.isSkinnedMesh) o.frustumCulled = false;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const next = mats.map((m) => {
        if (!m) return m;
        const cm = m.clone();
        if (typeof cm.roughness === 'number') cm.roughness = Math.max(minRough, cm.roughness);
        if (typeof cm.metalness === 'number') cm.metalness = Math.min(maxMetal, cm.metalness);
        if (typeof cm.emissiveIntensity === 'number') cm.emissiveIntensity = Math.min(emissiveDamp, cm.emissiveIntensity);
        return cm;
      });
      o.material = Array.isArray(o.material) ? next : next[0];
    }
  });

  clone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(clone);
  const size = box.getSize(new THREE.Vector3());
  const scale = targetHeight / Math.max(0.01, size.y);
  clone.scale.setScalar(scale);
  clone.updateMatrixWorld(true);
  const scaled = new THREE.Box3().setFromObject(clone);
  const center = scaled.getCenter(new THREE.Vector3());
  clone.position.set(-center.x, -scaled.min.y, -center.z);

  const wrapper = new THREE.Group();
  wrapper.add(clone);
  return wrapper;
}

// ── Crisp Procedural HK Graphic Textures (Zero Garbled Glyphs) ──
function makeCrosswalkTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(244, 247, 252, 0.80)';
  for (let x = 22; x < 490; x += 56) g.fillRect(x, 18, 30, 122);
  g.fillStyle = 'rgba(245, 175, 50, 0.92)';
  g.font = '700 34px "Noto Sans HK", "Noto Sans CJK HK", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('← 望左   LOOK LEFT', 256, 202);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeYellowBoxTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.strokeStyle = 'rgba(245, 166, 35, 0.68)';
  g.lineWidth = 14;
  g.strokeRect(18, 18, 476, 476);
  g.save();
  g.beginPath(); g.rect(24, 24, 464, 464); g.clip();
  g.lineWidth = 9;
  for (let d = -512; d <= 1024; d += 84) {
    g.beginPath(); g.moveTo(d, 0); g.lineTo(d + 512, 512); g.stroke();
    g.beginPath(); g.moveTo(d, 512); g.lineTo(d + 512, 0); g.stroke();
  }
  g.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeHkSignTex(bg, border, line1, line2, textColor = '#F8FAFC', accentColor = '#F5A623', w = 1024, h = 256) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = border;
  g.lineWidth = 12;
  g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = textColor;
  const fs1 = Math.min(Math.round(h * 0.25), Math.floor((w * 0.82) / Math.max(4, line1.length * 0.94)));
  g.font = `700 ${fs1}px "Noto Sans HK", "Noto Sans CJK HK", sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(line1, w / 2, line2 ? h * 0.37 : h * 0.5);
  if (line2) {
    g.fillStyle = accentColor;
    const fs2 = Math.min(Math.round(h * 0.16), Math.floor((w * 0.82) / Math.max(8, line2.length * 0.58)));
    g.font = `700 ${fs2}px "Noto Sans HK", sans-serif`;
    g.fillText(line2, w / 2, h * 0.72);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeVerticalFadeAlpha() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#000000');
  grad.addColorStop(0.18, '#000000');
  grad.addColorStop(0.42, '#ffffff');
  grad.addColorStop(1.0, '#ffffff');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 512);
  return new THREE.CanvasTexture(c);
}

function makeHarbourReflectionTex() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 1024, 512);

  // Columns of broken golden & cool-white Victoria Harbour water reflections aligned with skyline & landmarks
  const columns = [
    { x: 140, w: 68, col: [255, 185, 78], alpha: 0.42 },  // West IFG / West Kowloon
    { x: 280, w: 85, col: [255, 198, 96], alpha: 0.58 },  // IGC
    { x: 410, w: 120, col: [255, 166, 48], alpha: 0.65 }, // W+ wide amber wave
    { x: 560, w: 96, col: [255, 206, 105], alpha: 0.62 }, // HK Palace Museum gold
    { x: 695, w: 72, col: [155, 205, 255], alpha: 0.38 }, // TST cool tower lights
    { x: 825, w: 110, col: [255, 188, 72], alpha: 0.52 }, // Observation Wheel / East glow
    { x: 940, w: 58, col: [130, 195, 255], alpha: 0.32 }, // Kai Tak distant sheen
  ];

  let seed = 1337;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  for (const col of columns) {
    for (let y = 8; y < 495; y += 5) {
      const fade = Math.pow(1 - y / 512, 1.15);
      const spread = 1 + (y / 512) * 1.45;
      const bars = 2 + Math.floor(rnd() * 3);
      for (let b = 0; b < bars; b++) {
        const bw = col.w * spread * (0.28 + rnd() * 0.55);
        const bx = col.x + (rnd() - 0.5) * col.w * spread * 0.9 - bw / 2;
        const a = col.alpha * fade * (0.35 + rnd() * 0.65);
        const [r, gr, bl] = col.col;
        const grad = g.createLinearGradient(bx, y, bx + bw, y);
        grad.addColorStop(0, `rgba(${r},${gr},${bl},0)`);
        grad.addColorStop(0.5, `rgba(${r},${gr},${bl},${a.toFixed(3)})`);
        grad.addColorStop(1, `rgba(${r},${gr},${bl},0)`);
        g.fillStyle = grad;
        g.fillRect(bx, y, bw, 2.4 + rnd() * 2.2);
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeWakeTex() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 512);
  // V-shaped frothy golden-white ferry wake
  for (let i = 0; i < 60; i++) {
    const t = i / 60;
    const y = t * 490;
    const spread = 16 + t * 92;
    const a = (1 - t) * 0.42;
    g.strokeStyle = `rgba(210, 232, 245, ${a.toFixed(3)})`;
    g.lineWidth = 4 + t * 9;
    g.beginPath();
    g.moveTo(128 - spread, y);
    g.quadraticCurveTo(128, y - 10, 128 + spread, y);
    g.stroke();
  }
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, 'rgba(255, 224, 160, 0.35)');
  grad.addColorStop(0.45, 'rgba(180, 220, 245, 0.16)');
  grad.addColorStop(1, 'rgba(180, 220, 245, 0)');
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(112, 0); g.lineTo(144, 0); g.lineTo(232, 512); g.lineTo(24, 512); g.closePath();
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ── Night Sky Dome & Earned Belief Stars ──
function buildSkyAndStars() {
  const skyGeo = new THREE.SphereGeometry(240, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {},
    vertexShader: `varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vW;
      void main() {
        float h = clamp(normalize(vW).y, 0.0, 1.0);
        vec3 horizon = vec3(0.038, 0.064, 0.120);
        vec3 mid = vec3(0.018, 0.032, 0.068);
        vec3 top = vec3(0.008, 0.014, 0.032);
        vec3 col = mix(horizon, mid, smoothstep(0.0, 0.24, h));
        col = mix(col, top, smoothstep(0.24, 0.80, h));
        // Subtle warm Hong Kong harbour urban horizon haze
        float haze = exp(-pow(h * 12.5, 2.0)) * 0.09;
        col += vec3(0.96, 0.62, 0.22) * haze;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // Crisp subtle background stars + golden belief stars
  const count = 420;
  const pos = new Float32Array(count * 3);
  const cols = new Float32Array(count * 3);
  let s = 2026;
  const rnd = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < count; i++) {
    const theta = rnd() * Math.PI * 2;
    const phi = 0.14 + rnd() * 1.15;
    const r = 195 + rnd() * 25;
    pos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
    pos[i * 3 + 1] = Math.sin(phi) * r;
    pos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
    const warm = i < 45;
    cols[i * 3] = warm ? 1.0 : 0.88;
    cols[i * 3 + 1] = warm ? 0.82 : 0.93;
    cols[i * 3 + 2] = warm ? 0.48 : 1.0;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const starMat = new THREE.PointsMaterial({
    size: 1.55,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
    depthWrite: false,
  });
  scene.add(new THREE.Points(starGeo, starMat));
}

// ── Lighting Rig (Calibrated to Layer 1 Night Readability + Warm Amber Contrast) ──
function buildLighting() {
  const hemi = new THREE.HemisphereLight('#6f96d0', '#141b2a', 0.88);
  scene.add(hemi);

  const moon = new THREE.DirectionalLight('#c4dafc', 1.18);
  moon.position.set(-28, 52, 26);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.camera.left = -52;
  moon.shadow.camera.right = 52;
  moon.shadow.camera.top = 52;
  moon.shadow.camera.bottom = -52;
  moon.shadow.camera.near = 4;
  moon.shadow.camera.far = 160;
  moon.shadow.bias = -0.0005;
  moon.shadow.normalBias = 0.04;
  scene.add(moon);

  // Subtle warm bounce from Central Bazaar / Waterfront
  const warmFill1 = new THREE.PointLight('#F5A623', 5.0, 32, 1.45);
  warmFill1.position.set(-10, 6.2, 20);
  scene.add(warmFill1);

  const warmFill2 = new THREE.PointLight('#ffb954', 4.0, 30, 1.45);
  warmFill2.position.set(8, 5.5, 8);
  scene.add(warmFill2);

  const skybridgeGlow = new THREE.PointLight('#ffbd59', 5.5, 28, 1.3);
  skybridgeGlow.position.set(0, 7.6, -10);
  scene.add(skybridgeGlow);

  const wheelGlow = new THREE.PointLight('#ffb74d', 9.0, 48, 1.25);
  wheelGlow.position.set(18, 14, -30);
  scene.add(wheelGlow);

  const pierGlow = new THREE.PointLight('#F5A623', 6.2, 34, 1.3);
  pierGlow.position.set(-12, 6.5, -39);
  scene.add(pierGlow);
}

// ── Build Detailed Architectural 2026 Central + Victoria Harbour World ──
async function buildWorld() {
  await Promise.all([document.fonts.load('700 40px "Noto Sans HK"'), document.fonts.load('500 20px "Noto Sans HK"')]);
  buildSkyAndStars();
  buildLighting();

  const [
    texWetAsphalt,
    texAsphaltRough,
    texGranite,
    texSkyscraper,
    texTwoIfc,
    texHendarson,
    texCentralMarket,
    texKowloon2026,
    texWoodDeck,
    texWaterNormal,
    heroGltf,
    tramGltf,
    taxiGltf,
  ] = await Promise.all([
    loadTex('./assets/textures/hk_wet_asphalt.jpg', { repeat: [4, 12] }),
    loadTex('./tex/tex_wet_asphalt_roughness.jpg', { linear: true, repeat: [4, 12] }),
    loadTex('./assets/textures/hk_granite_pavement.jpg', { repeat: [12, 18] }),
    loadTex('./assets/textures/hk_skyscraper_night.jpg', { repeat: [1, 2] }),
    loadTex('./tex/tex_two_ifc_night.jpg', { repeat: [1, 2.2] }),
    loadTex('./tex/tex_henderson_night.jpg', { repeat: [1, 1.8] }),
    loadTex('./tex/tex_central_market_night.jpg', { repeat: [1.5, 1] }),
    loadTex('./tex/tex_kowloon_2026_harbour.jpg'),
    loadTex('./tex/tex_waterfront_wood_deck.jpg', { repeat: [18, 4] }),
    loadTex('./tex/tex_water_normal.png', { linear: true, repeat: [16, 12] }),
    loadGlb('./assets/models/hk_hero_animated.glb'),
    loadGlb('./assets/models/hk_tram.glb'),
    loadGlb('./assets/models/hk_taxi.glb'),
  ]);

  // ── 1. Wet Asphalt Roads (Pedder St N-S + Des Voeux Rd C E-W + Connaught Rd Waterfront) ──
  const asphaltMat = new THREE.MeshPhysicalMaterial({
    map: texWetAsphalt,
    roughnessMap: texAsphaltRough,
    roughness: 0.44,
    metalness: 0.16,
    clearcoat: 0.22,
    clearcoatRoughness: 0.38,
    color: '#a8b4c8',
  });
  const roadBase = new THREE.Mesh(new THREE.PlaneGeometry(160, 96), asphaltMat);
  roadBase.rotation.x = -Math.PI / 2;
  roadBase.position.set(0, 0, 10);
  roadBase.receiveShadow = true;
  scene.add(roadBase);

  // Double-yellow kerb stripes + dashed centerline along Pedder Street (N-S, x = -7.5 to +7.5)
  const yellowLineMat = new THREE.MeshStandardMaterial({ color: '#F5A623', roughness: 0.45 });
  const whiteLineMat = new THREE.MeshStandardMaterial({ color: '#e8edf5', roughness: 0.45 });
  for (const xOff of [-7.1, -6.82, 6.82, 7.1]) {
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 68), yellowLineMat);
    l.rotation.x = -Math.PI / 2;
    l.position.set(xOff, 0.014, 14);
    scene.add(l);
  }
  for (let z = -12; z <= 44; z += 4.8) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 2.2), whiteLineMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0, 0.015, z);
    scene.add(dash);
  }

  // Twin metallic Ding Ding tram tracks crossing Des Voeux Rd C (z = 16.5 and z = 19.6)
  const railMat = new THREE.MeshStandardMaterial({ color: '#9aa7bc', metalness: 0.85, roughness: 0.22 });
  for (const zTrack of [16.0, 17.05, 19.2, 20.25]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(110, 0.03, 0.09), railMat);
    rail.position.set(0, 0.015, zTrack);
    scene.add(rail);
  }

  // Authentic HK "← 望左 LOOK LEFT" crosswalk right in foreground of Pedder St!
  const crosswalkMat = new THREE.MeshStandardMaterial({
    map: makeCrosswalkTex(),
    transparent: true,
    roughness: 0.48,
    depthWrite: false,
  });
  const cw1 = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 4.4), crosswalkMat);
  cw1.rotation.x = -Math.PI / 2;
  cw1.position.set(0, 0.02, 24.5);
  scene.add(cw1);

  const yellowBox = new THREE.Mesh(
    new THREE.PlaneGeometry(12.4, 8.2),
    new THREE.MeshStandardMaterial({ map: makeYellowBoxTex(), transparent: true, roughness: 0.5, depthWrite: false }),
  );
  yellowBox.rotation.x = -Math.PI / 2;
  yellowBox.position.set(0, 0.018, 18.1);
  scene.add(yellowBox);

  // ── 2. Raised Hong Kong Granite Sidewalks + Waterfront Promenade Wood Boardwalk & Lawn ──
  const graniteMat = new THREE.MeshStandardMaterial({
    map: texGranite,
    color: '#d4dce9',
    roughness: 0.52,
    metalness: 0.08,
  });
  const kerbMat = new THREE.MeshStandardMaterial({ color: '#586274', roughness: 0.65 });

  function addSidewalk(x, z, w, d) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.18, d), graniteMat);
    slab.position.set(x, 0.09, z);
    slab.receiveShadow = true;
    scene.add(slab);
  }
  // West & East sidewalks along Pedder Street
  addSidewalk(-24, 34, 32, 28);   // SW block
  addSidewalk(24, 34, 32, 28);    // SE block
  addSidewalk(-24, 0, 32, 28);    // NW block (Central Bazaar + Two IFG plaza)
  addSidewalk(24, 0, 32, 28);     // NE block (The Hendarson + 長海二期 plaza)

  // Waterfront Promenade: lush dark night lawn + damp dark-teak wood boardwalk along Victoria Harbour (z = -18 to -38)
  const lawnMat = new THREE.MeshStandardMaterial({ color: '#172e24', roughness: 0.88, metalness: 0.04 });
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(160, 0.22, 11), lawnMat);
  lawn.position.set(0, 0.11, -21.5);
  lawn.receiveShadow = true;
  scene.add(lawn);

  const woodDeckMat = new THREE.MeshPhysicalMaterial({
    map: texWoodDeck,
    color: '#c9b7a2',
    roughness: 0.36,
    metalness: 0.08,
    clearcoat: 0.45,
    clearcoatRoughness: 0.28,
  });
  const boardwalk = new THREE.Mesh(new THREE.BoxGeometry(160, 0.28, 12.5), woodDeckMat);
  boardwalk.position.set(0, 0.14, -32.2);
  boardwalk.receiveShadow = true;
  scene.add(boardwalk);

  // Granite harbour seawall coping
  const seawall = new THREE.Mesh(new THREE.BoxGeometry(160, 1.35, 1.4), kerbMat);
  seawall.position.set(0, -0.32, -38.4);
  seawall.receiveShadow = true;
  scene.add(seawall);

  // ── 3. Authentic HK Tubular Pedestrian Railings (Pedestrian-Rail Separation!) & Waterfront Railings ──
  const railSteelMat = new THREE.MeshStandardMaterial({ color: '#b8c3d4', metalness: 0.78, roughness: 0.26 });
  function addHkRailingLine(x1, z1, x2, z2, yBase = 0.18, count = 8) {
    const group = new THREE.Group();
    const dx = x2 - x1; const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    for (const h of [0.96, 0.56]) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, len, 8), railSteelMat);
      bar.rotation.x = Math.PI / 2;
      bar.position.set(0, yBase + h, 0);
      group.add(bar);
    }
    for (let i = 0; i <= count; i++) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.98, 8), railSteelMat);
      post.position.set(0, yBase + 0.49, -len / 2 + (i / count) * len);
      group.add(post);
    }
    group.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    group.rotation.y = angle;
    scene.add(group);
  }
  // Street pedestrian railings keeping sidewalk safely separated from tram/road lanes!
  addHkRailingLine(-8.1, 28, -8.1, 38, 0.18, 6);
  addHkRailingLine(8.1, 28, 8.1, 38, 0.18, 6);
  addHkRailingLine(-8.1, 2, -8.1, 13, 0.18, 6);
  addHkRailingLine(8.1, 2, 8.1, 13, 0.18, 6);
  // Waterfront promenade railings along the Victoria Harbour seawall (gap left for Central Pier 7!)
  addHkRailingLine(-58, -37.8, -19, -37.8, 0.28, 16);
  addHkRailingLine(-5, -37.8, 58, -37.8, 0.28, 24);

  // ── 4. Iconic HK Street Props: Orange Litter Bins, Streetlamps, Enamel Plaques, Glowing Power Cables ──
  const orangeBinMat = new THREE.MeshStandardMaterial({ color: '#e6641c', roughness: 0.48 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#242c3c', metalness: 0.6, roughness: 0.38 });
  const lampEmissiveMat = new THREE.MeshStandardMaterial({
    color: '#fff4d8', emissive: '#ffae2b', emissiveIntensity: 2.6, toneMapped: false,
  });

  function addHkBin(x, z) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.88, 12), orangeBinMat);
    body.position.y = 0.44;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.25, 0.18, 12), darkMetalMat);
    cap.position.y = 0.96;
    g.add(body, cap);
    g.position.set(x, 0.18, z);
    scene.add(g);
  }
  addHkBin(-8.7, 29.2);
  addHkBin(8.7, 23.2);
  addHkBin(-8.7, 7.2);
  addHkBin(8.8, -28.5);

  function addStreetLamp(x, z, armDir = 1) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 6.8, 8), darkMetalMat);
    pole.position.y = 3.4;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.09, 0.09), darkMetalMat);
    arm.position.set(armDir * 0.65, 6.72, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.28), lampEmissiveMat);
    head.position.set(armDir * 1.25, 6.62, 0);
    g.add(pole, arm, head);
    g.position.set(x, 0.18, z);
    scene.add(g);
  }
  addStreetLamp(-8.5, 31, 1);
  addStreetLamp(8.5, 31, -1);
  addStreetLamp(-8.5, 11, 1);
  addStreetLamp(8.5, 11, -1);
  addStreetLamp(-8.5, -13, 1);
  addStreetLamp(8.5, -13, -1);

  // Warm waist-high waterfront bollard lamps along the boardwalk
  const bollardGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.92, 10);
  const bollardBulbGeo = new THREE.CylinderGeometry(0.078, 0.078, 0.16, 10);
  for (let bx = -42; bx <= 46; bx += 7.5) {
    if (bx > -18 && bx < -6) continue;
    const post = new THREE.Mesh(bollardGeo, darkMetalMat);
    post.position.set(bx, 0.74, -36.8);
    const bulb = new THREE.Mesh(bollardBulbGeo, lampEmissiveMat);
    bulb.position.set(bx, 1.06, -36.8);
    scene.add(post, bulb);
  }

  // Enamel HK Street Name Plaque ("德輔道中 DES VOEUX RD C")
  const plaqueTex = makeHkSignTex('#F8FAFC', '#0B0D12', '德輔道中', 'DES VOEUX RD C', '#0B0D12', '#1e293b', 512, 176);
  const plaqueMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.52, 0.06),
    new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35 }),
  );
  plaqueMesh.position.set(-8.6, 2.7, 22.8);
  plaqueMesh.rotation.y = Math.PI / 6;
  const plaquePole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.7, 8), darkMetalMat);
  plaquePole.position.set(-8.6, 1.53, 22.8);
  scene.add(plaqueMesh, plaquePole);

  // Glowing golden ground power cables (signature motif of 《待機城》!)
  const cableMat = new THREE.MeshStandardMaterial({
    color: '#F5A623', emissive: '#F5A623', emissiveIntensity: 1.85, roughness: 0.3, toneMapped: false,
  });
  const cableCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-9.5, 0.22, 34),
    new THREE.Vector3(-9.2, 0.22, 23),
    new THREE.Vector3(-9.8, 0.22, 10),
    new THREE.Vector3(-9.4, 0.22, -6),
    new THREE.Vector3(-11.5, 0.30, -32),
  ]);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve1, 48, 0.09, 8, false), cableMat));

  const cableCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(9.4, 0.22, 32),
    new THREE.Vector3(9.6, 0.22, 12),
    new THREE.Vector3(12.0, 0.28, -16),
    new THREE.Vector3(18.0, 0.30, -29),
  ]);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve2, 40, 0.085, 8, false), cableMat));

  // Travelling bright amber energy pulse orbs along the cable
  const pulseMat = new THREE.MeshBasicMaterial({ color: '#ffe49e', toneMapped: false });
  for (const t of [0.18, 0.52, 0.84]) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), pulseMat);
    orb.position.copy(cableCurve1.getPoint(t));
    orb.position.y += 0.08;
    scene.add(orb);
  }

  // ── 5. ICONIC 2026 CENTRAL LANDMARKS (Real Photographic PBR + Emissive Windows!) ──

  // 5A. Central Bazaar (中環墟市) — Left foreground heritage Streamline Moderne Bauhaus building
  const cmGroup = new THREE.Group();
  const cmMat = new THREE.MeshStandardMaterial({
    map: texCentralMarket,
    emissiveMap: texCentralMarket,
    emissive: new THREE.Color('#ffda99'),
    emissiveIntensity: 0.72,
    roughness: 0.58,
    metalness: 0.08,
  });
  const cmBody = new THREE.Mesh(new THREE.BoxGeometry(16, 14.5, 19), cmMat);
  cmBody.position.set(0, 7.25, 0);
  cmBody.castShadow = true;
  cmBody.receiveShadow = true;
  cmGroup.add(cmBody);
  // Warm rooftop parapet + illuminated bilingual HK sign
  const cmRoof = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.9, 19.4), new THREE.MeshStandardMaterial({ color: '#c4b096', roughness: 0.65 }));
  cmRoof.position.y = 14.8;
  cmGroup.add(cmRoof);
  const cmSignTex = makeHkSignTex('#1b242c', '#F5A623', '中環墟市', 'CENTRAL BAZAAR', '#fff5dc', '#F5A623', 1024, 240);
  const cmSign = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 1.7),
    new THREE.MeshStandardMaterial({ map: cmSignTex, emissiveMap: cmSignTex, emissive: '#ffdf9e', emissiveIntensity: 1.05, roughness: 0.35 }),
  );
  cmSign.position.set(8.08, 4.6, 2.5);
  cmSign.rotation.y = Math.PI / 2;
  cmGroup.add(cmSign);
  cmGroup.position.set(-19.2, 0.18, 25.5);
  scene.add(cmGroup);

  // 5B. Two IFG (IFG 二期) — Soaring stepped 2026 silver-glass skyscraper with recessed corner notches & iconic crown fins
  const ifcGroup = new THREE.Group();
  const ifcMat = new THREE.MeshPhysicalMaterial({
    map: texTwoIfc,
    emissiveMap: texTwoIfc,
    emissive: new THREE.Color('#ffe2ae'),
    emissiveIntensity: 0.62,
    roughness: 0.22,
    metalness: 0.62,
    clearcoat: 0.75,
  });
  const ifcSilverMat = new THREE.MeshStandardMaterial({ color: '#8a99b0', metalness: 0.85, roughness: 0.25 });
  const ifcTier1 = new THREE.Mesh(new THREE.BoxGeometry(16.5, 42, 16.5), ifcMat);
  ifcTier1.position.y = 21;
  const ifcTier2 = new THREE.Mesh(new THREE.BoxGeometry(14.0, 22, 14.0), ifcMat);
  ifcTier2.position.y = 53;
  const ifcTier3 = new THREE.Mesh(new THREE.BoxGeometry(11.4, 14, 11.4), ifcMat);
  ifcTier3.position.y = 71;
  ifcGroup.add(ifcTier1, ifcTier2, ifcTier3);
  // Iconic crown vertical silver prongs & warm golden rooftop beacon
  for (const [cx, cz] of [[-4.8, -4.8], [4.8, -4.8], [-4.8, 4.8], [4.8, 4.8], [0, -5.6], [0, 5.6], [-5.6, 0], [5.6, 0]]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.65, 8.5, 0.65), ifcSilverMat);
    fin.position.set(cx, 81.5, cz);
    ifcGroup.add(fin);
  }
  const ifcCrownGlow = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 0.55, 11.6),
    new THREE.MeshBasicMaterial({ color: '#ffcb6b', toneMapped: false }),
  );
  ifcCrownGlow.position.y = 78.2;
  ifcGroup.add(ifcCrownGlow);
  ifcGroup.position.set(-22.5, 0.18, -5.5);
  scene.add(ifcGroup);

  // 5C. The Hendarson (2026 Zaha Hadid curved sculpted glass landmark!) — Right foreground
  const hendGroup = new THREE.Group();
  const hendMat = new THREE.MeshPhysicalMaterial({
    map: texHendarson,
    emissiveMap: texHendarson,
    emissive: new THREE.Color('#ffd48c'),
    emissiveIntensity: 0.54,
    roughness: 0.14,
    metalness: 0.58,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
  });
  // Sculptural stacked undulating organic curved lobes (unmistakable The Hendarson silhouette!)
  const lobeSpecs = [
    { y: 6.5, h: 12, rx: 7.4, rz: 6.4, ox: 0.2, oz: 0 },
    { y: 18.2, h: 10.5, rx: 7.9, rz: 6.8, ox: -0.45, oz: 0.3 },
    { y: 28.5, h: 9.8, rx: 7.5, rz: 6.4, ox: 0.4, oz: -0.2 },
    { y: 38.0, h: 9.2, rx: 7.0, rz: 6.0, ox: -0.2, oz: 0.25 },
    { y: 46.5, h: 7.4, rx: 6.2, rz: 5.2, ox: 0.1, oz: 0 },
  ];
  for (const lb of lobeSpecs) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(lb.rx * 0.94, lb.rx, lb.h, 28, 1), hendMat);
    cyl.scale.set(1, 1, lb.rz / lb.rx);
    cyl.position.set(lb.ox, lb.y, lb.oz);
    cyl.castShadow = true;
    hendGroup.add(cyl);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(lb.rx * 1.01, lb.rx * 1.01, 0.35, 28),
      new THREE.MeshStandardMaterial({ color: '#c8b498', metalness: 0.85, roughness: 0.22 }),
    );
    band.scale.set(1, 1, lb.rz / lb.rx);
    band.position.set(lb.ox, lb.y + lb.h / 2, lb.oz);
    hendGroup.add(band);
  }
  hendGroup.position.set(20.5, 0.18, 22.0);
  scene.add(hendGroup);

  // 5D. Cheung Hoi Center II (長海二期) + Flanking 2026 Central Towers (authentic blackout contrast!)
  const ckcMat = new THREE.MeshPhysicalMaterial({
    map: texSkyscraper,
    emissiveMap: texSkyscraper,
    emissive: new THREE.Color('#ffda9e'),
    emissiveIntensity: 0.42,
    roughness: 0.24,
    metalness: 0.65,
    clearcoat: 0.6,
  });
  const darkTowerMat = new THREE.MeshStandardMaterial({
    map: texSkyscraper,
    emissiveMap: texSkyscraper,
    emissive: new THREE.Color('#9ab6e0'),
    emissiveIntensity: 0.16, // Dimmed blackout tower for authentic contrast!
    color: '#7c8ca8',
    roughness: 0.35,
    metalness: 0.55,
  });

  const ckc2 = new THREE.Mesh(new THREE.BoxGeometry(15.5, 56, 14.5), ckcMat);
  ckc2.position.set(24.0, 28.2, -5.0);
  scene.add(ckc2);

  // Flanking Central canyon towers (dark silhouettes)
  const extraTowers = [
    { x: -42, z: 10, w: 16, h: 48, d: 16, mat: darkTowerMat },
    { x: -46, z: -12, w: 15, h: 52, d: 15, mat: ckcMat },
    { x: 44, z: 12, w: 16, h: 46, d: 16, mat: darkTowerMat },
    { x: 45, z: -12, w: 15, h: 40, d: 15, mat: darkTowerMat },
    { x: -34, z: 46, w: 18, h: 44, d: 16, mat: darkTowerMat },
    { x: 34, z: 46, w: 18, h: 42, d: 16, mat: darkTowerMat },
  ];
  for (const tw of extraTowers) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(tw.w, tw.h, tw.d), tw.mat);
    m.position.set(tw.x, tw.h / 2, tw.z);
    scene.add(m);
  }

  // ── 6. WALKABLE +5.2m CENTRAL ELEVATED PEDESTRIAN FOOTBRIDGE (高層行人天橋＋望遠鏡觀景台!) ──
  const bridgeGroup = new THREE.Group();
  const bridgeY = 5.2;
  const bridgeConcreteMat = new THREE.MeshStandardMaterial({ color: '#465064', roughness: 0.62 });
  const bridgeGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#9bc4e8',
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
  });
  const bridgeLedMat = new THREE.MeshBasicMaterial({ color: '#ffd37d', toneMapped: false });

  // Main East-West span crossing over Pedder Street at z = -3.5
  const mainSpan = new THREE.Mesh(new THREE.BoxGeometry(36, 0.42, 4.4), graniteMat);
  mainSpan.position.set(0, bridgeY, -3.5);
  mainSpan.castShadow = true;
  mainSpan.receiveShadow = true;
  bridgeGroup.add(mainSpan);

  // North scenic lookout pier extending right out toward Victoria Harbour (z = -5.7 to -18.5!)
  const lookoutDeck = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.42, 13.5), graniteMat);
  lookoutDeck.position.set(0, bridgeY, -12.0);
  lookoutDeck.castShadow = true;
  lookoutDeck.receiveShadow = true;
  bridgeGroup.add(lookoutDeck);

  // Structural concrete bridge piers
  for (const [px, pz] of [[-9.2, -3.5], [9.2, -3.5], [-3.2, -16.2], [3.2, -16.2]]) {
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, bridgeY, 12), bridgeConcreteMat);
    pier.position.set(px, bridgeY / 2, pz);
    pier.castShadow = true;
    bridgeGroup.add(pier);
  }

  // Walkable stairs descending cleanly onto East sidewalk
  for (let i = 0; i < 16; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.32, 0.65), graniteMat);
    step.position.set(11.4, bridgeY - (i + 1) * (bridgeY / 16), -1.0 + i * 0.56);
    bridgeGroup.add(step);
  }

  // Architectural glass balustrades + brushed stainless steel top rails on bridge & lookout bay!
  function addBridgeGlassRail(x1, z1, x2, z2) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const angle = Math.atan2(x2 - x1, z2 - z1);
    const g = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.08, len), bridgeGlassMat);
    glass.position.y = bridgeY + 0.76;
    const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, len, 8), railSteelMat);
    topRail.rotation.x = Math.PI / 2;
    topRail.position.y = bridgeY + 1.32;
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, len), bridgeLedMat);
    ledStrip.position.y = bridgeY + 0.24;
    g.add(glass, topRail, ledStrip);
    g.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    g.rotation.y = angle;
    bridgeGroup.add(g);
  }
  addBridgeGlassRail(-17, -1.35, 10.1, -1.35);
  addBridgeGlassRail(12.7, -1.35, 17, -1.35); // gap = stair head
  addBridgeGlassRail(-17, -5.65, -3.8, -5.65);
  addBridgeGlassRail(3.8, -5.65, 17, -5.65);
  addBridgeGlassRail(-3.75, -5.65, -3.75, -18.65);
  addBridgeGlassRail(3.75, -5.65, 3.75, -18.65);
  addBridgeGlassRail(-3.75, -18.65, 3.75, -18.65);

  // Curved steel-and-glass overhead shelter ribs with warm glowing LED coves over main span & lookout!
  for (const rz of [-1.5, -5.5, -10.0, -14.5]) {
    const isSpan = rz > -6;
    const spanW = isSpan ? 22 : 7.8;
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.2, 0.16), darkMetalMat);
    postL.position.set(-spanW / 2 + 0.2, bridgeY + 1.8, rz);
    const postR = postL.clone();
    postR.position.x = spanW / 2 - 0.2;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(spanW, 0.18, 0.22), darkMetalMat);
    beam.position.set(0, bridgeY + 3.38, rz);
    const coveLed = new THREE.Mesh(new THREE.BoxGeometry(spanW - 0.6, 0.08, 0.14), bridgeLedMat);
    coveLed.position.set(0, bridgeY + 3.26, rz);
    bridgeGroup.add(postL, postR, beam, coveLed);
  }
  const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(24, 0.08, 4.8), bridgeGlassMat);
  canopyRoof.position.set(0, bridgeY + 3.52, -3.5);
  bridgeGroup.add(canopyRoof);

  // Authentic HK Dark-Green Overhead Footbridge Direction Sign (visible from both street & bridge!)
  const bridgeSignTex = makeHkSignTex('#0f4232', '#dbe8e2', '↑ 維港摩天輪 · 中環碼頭', '← IFG 二期   |   THE HENDARSON →', '#FFFFFF', '#FFD470', 1024, 220);
  const bridgeSignMat = new THREE.MeshStandardMaterial({
    map: bridgeSignTex, emissiveMap: bridgeSignTex, emissive: '#e8f5ee', emissiveIntensity: 0.72, roughness: 0.35,
  });
  const bridgeSignSouth = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.5, 0.16), bridgeSignMat);
  bridgeSignSouth.position.set(0, bridgeY + 1.15, -1.22);
  bridgeGroup.add(bridgeSignSouth);

  const lookoutSignTex = makeHkSignTex('#0f4232', '#F5A623', '← IFG · 天晴碼頭  |  摩天輪 · 添海公園 →', 'CENTRAL SKYBRIDGE  +5.2m', '#FFFFFF', '#FFD470', 1024, 200);
  const lookoutSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.72, 0.10),
    new THREE.MeshStandardMaterial({ map: lookoutSignTex, emissiveMap: lookoutSignTex, emissive: '#fff2d2', emissiveIntensity: 0.58 }),
  );
  lookoutSign.position.set(0, bridgeY + 3.12, -9.8);
  bridgeGroup.add(lookoutSign);

  // Interactive Brass Waterfront Telescope on the North Scenic Rail (x = 1.65, z = -17.8)
  const teleGroup = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d8a648', metalness: 0.86, roughness: 0.22 });
  const teleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.12, 12), darkMetalMat);
  const telePost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 1.28, 10), darkMetalMat);
  telePost.position.y = 0.66;
  const teleHead = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.56, 14), brassMat);
  teleHead.rotation.x = Math.PI / 2 - 0.12;
  teleHead.position.set(0, 1.38, -0.06);
  const teleLensGlow = new THREE.Mesh(new THREE.CircleGeometry(0.075, 12), new THREE.MeshBasicMaterial({ color: '#9ed8ff' }));
  teleLensGlow.position.set(0, 1.41, -0.34);
  teleLensGlow.rotation.y = Math.PI;
  teleGroup.add(teleBase, telePost, teleHead, teleLensGlow);
  teleGroup.position.set(1.55, bridgeY + 0.21, -17.65);
  bridgeGroup.add(teleGroup);

  scene.add(bridgeGroup);

  // ── 7. HARBOUR OBSERVATION WHEEL (維港摩天輪 — 42 Lit Glass Gondolas!) ──
  const wheelGroup = new THREE.Group();
  const whiteSteelMat = new THREE.MeshStandardMaterial({ color: '#e2e8f2', metalness: 0.55, roughness: 0.28 });
  const gondolaGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff4d2', emissive: '#ffae2b', emissiveIntensity: 1.85, roughness: 0.2, toneMapped: false,
  });
  const gondolaShellMat = new THREE.MeshPhysicalMaterial({
    color: '#1b2638', roughness: 0.18, metalness: 0.55, clearcoat: 1.0,
  });

  const hubY = 16.2;
  const wheelR = 12.6;

  // Twin A-frame tubular legs
  for (const side of [-1, 1]) {
    for (const splay of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 18.0, 10), whiteSteelMat);
      leg.position.set(splay * 3.8, hubY * 0.49, side * 2.1);
      leg.rotation.z = splay * 0.24;
      leg.rotation.x = -side * 0.07;
      wheelGroup.add(leg);
    }
  }
  // Double tubular rims + inner structural ring + glowing golden hub ring
  for (const rz of [-0.75, 0.75]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(wheelR, 0.20, 10, 64), whiteSteelMat);
    rim.position.set(0, hubY, rz);
    wheelGroup.add(rim);
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(wheelR * 0.76, 0.10, 8, 48), whiteSteelMat);
    innerRim.position.set(0, hubY, rz * 0.75);
    wheelGroup.add(innerRim);
  }
  const hubRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.22, 12, 32), gondolaGlowMat);
  hubRing.position.set(0, hubY, 0);
  wheelGroup.add(hubRing);

  // 42 Radial spokes & 42 warmly illuminated glass passenger gondolas!
  const spokeGeo = new THREE.CylinderGeometry(0.032, 0.032, wheelR, 6);
  const spokeInst = new THREE.InstancedMesh(spokeGeo, whiteSteelMat, 42);
  const gonCoreGeo = new THREE.BoxGeometry(0.76, 0.72, 0.92);
  const gonCapGeo = new THREE.CylinderGeometry(0.42, 0.48, 0.22, 8);
  const gonCoreInst = new THREE.InstancedMesh(gonCoreGeo, gondolaGlowMat, 42);
  const gonCapInst = new THREE.InstancedMesh(gonCapGeo, gondolaShellMat, 42);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    const gx = Math.cos(a) * wheelR;
    const gy = hubY + Math.sin(a) * wheelR;

    dummy.position.set(Math.cos(a) * (wheelR * 0.5), hubY + Math.sin(a) * (wheelR * 0.5), 0);
    dummy.rotation.set(0, 0, a - Math.PI / 2);
    dummy.updateMatrix();
    spokeInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(gx, gy - 0.55, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    gonCoreInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(gx, gy - 0.08, 0);
    dummy.updateMatrix();
    gonCapInst.setMatrixAt(i, dummy.matrix);
  }
  wheelGroup.add(spokeInst, gonCoreInst, gonCapInst);
  wheelGroup.position.set(17.5, 0.28, -32.0);
  wheelGroup.rotation.y = -0.22;
  scene.add(wheelGroup);

  // ── 8. CENTRAL PIER 7 — SUNNY FERRY TERMINAL (中環 7 號碼頭) ──
  const pierGroup = new THREE.Group();
  const pierGreenMat = new THREE.MeshStandardMaterial({ color: '#14543d', roughness: 0.48, metalness: 0.18 });
  const pierCreamMat = new THREE.MeshStandardMaterial({ color: '#ded9cc', roughness: 0.58 });
  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.65, 16.0), graniteMat);
  pierDeck.position.set(0, 0.25, -4.5);
  pierGroup.add(pierDeck);

  // Iconic arched green roof + cream colonnade
  const pierRoofLower = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.65, 16.0), pierGreenMat);
  pierRoofLower.position.set(0, 5.15, -4.5);
  const pierRoofUpper = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.75, 14.6), pierGreenMat);
  pierRoofUpper.position.set(0, 5.82, -4.5);
  const pierFrieze = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.24, 16.2), pierCreamMat);
  pierFrieze.position.set(0, 4.78, -4.5);
  pierGroup.add(pierRoofLower, pierRoofUpper, pierFrieze);

  for (const px of [-6.4, 6.4]) {
    for (const pz of [-10.5, -6.5, -2.5, 1.5]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.6, 0.45), pierCreamMat);
      col.position.set(px, 2.75, pz);
      pierGroup.add(col);
    }
  }
  const pierLightBar = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.14, 0.18), bridgeLedMat);
  pierLightBar.position.set(0, 4.65, -11.8);
  pierGroup.add(pierLightBar);

  const pierSignTex = makeHkSignTex('#0f4432', '#F5A623', '中環 7 號碼頭 · 天晴小輪', 'CENTRAL PIER 7  ·  SUNNY FERRY', '#FFFFFF', '#FFD470', 1024, 220);
  const pierSignMat = new THREE.MeshStandardMaterial({
    map: pierSignTex, emissiveMap: pierSignTex, emissive: '#ffe9b8', emissiveIntensity: 0.85,
  });
  const pierSignNorth = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.55, 0.18), pierSignMat);
  pierSignNorth.position.set(0, 5.2, -12.1);
  const pierSignSouth = pierSignNorth.clone();
  pierSignSouth.position.z = 3.1;
  pierGroup.add(pierSignNorth, pierSignSouth);

  pierGroup.position.set(-12.5, 0, -37.0);
  scene.add(pierGroup);

  // ── 9. VICTORIA HARBOUR 3D REFLECTIVE WATER + SHIMMER LAYER + 2026 KOWLOON PANORAMA ──
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: '#030a16',
    roughness: 0.16,
    metalness: 0.24,
    clearcoat: 0.45,
    clearcoatRoughness: 0.22,
    normalMap: texWaterNormal,
    normalScale: new THREE.Vector2(0.32, 0.72),
    envMapIntensity: 0.36,
  });
  const waterPlane = new THREE.Mesh(new THREE.PlaneGeometry(360, 175), waterMat);
  waterPlane.rotation.x = -Math.PI / 2;
  waterPlane.position.set(0, -0.35, -125);
  waterPlane.receiveShadow = true;
  scene.add(waterPlane);

  // Additive shimmer reflection veil stretched cleanly across the midnight harbour!
  const reflMat = new THREE.MeshBasicMaterial({
    map: makeHarbourReflectionTex(),
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const reflPlane = new THREE.Mesh(new THREE.PlaneGeometry(175, 118), reflMat);
  reflPlane.rotation.x = -Math.PI / 2;
  reflPlane.position.set(2, -0.31, -98);
  scene.add(reflPlane);

  // 2026 West Kowloon / Kowloon Panoramic Skyline Backdrop (IGC + W+ Wave + 西海故博館 + 啟海主場館!)
  texKowloon2026.wrapS = THREE.RepeatWrapping;
  texKowloon2026.repeat.x = -1;
  texKowloon2026.offset.x = 1;
  const kowloonArc = new THREE.CylinderGeometry(148, 148, 62, 48, 1, true, Math.PI * 0.62, Math.PI * 0.76);
  const kowloonMat = new THREE.MeshBasicMaterial({
    map: texKowloon2026,
    alphaMap: makeVerticalFadeAlpha(),
    transparent: true,
    side: THREE.BackSide,
    color: '#c8d4e8',
    fog: false,
  });
  const kowloonMesh = new THREE.Mesh(kowloonArc, kowloonMat);
  kowloonMesh.position.set(0, 15.2, -14);
  scene.add(kowloonMesh);

  // ── 10. SCULPTED 3D GREEN-AND-WHITE SUNNY FERRY (天晴小輪雙層實景船!) ──
  function buildStarFerry() {
    const g = new THREE.Group();
    // Double-ended curved boat hull shape
    const shape = new THREE.Shape();
    shape.moveTo(0, 7.6);
    shape.quadraticCurveTo(2.45, 5.2, 2.45, 0);
    shape.quadraticCurveTo(2.45, -5.2, 0, -7.6);
    shape.quadraticCurveTo(-2.45, -5.2, -2.45, 0);
    shape.quadraticCurveTo(-2.45, 5.2, 0, 7.6);

    const hullGreenMat = new THREE.MeshPhysicalMaterial({ color: '#114d36', roughness: 0.34, metalness: 0.22, clearcoat: 0.5 });
    const hullCreamMat = new THREE.MeshStandardMaterial({ color: '#ece8dc', roughness: 0.42 });
    const fenderMat = new THREE.MeshStandardMaterial({ color: '#15181e', roughness: 0.78 });
    const cabinWinMat = new THREE.MeshStandardMaterial({
      color: '#ffdf9e', emissive: '#f5a623', emissiveIntensity: 0.92, roughness: 0.25,
    });
    const teakMat = new THREE.MeshStandardMaterial({ color: '#6b492e', roughness: 0.62 });

    const hullGeo = new THREE.ExtrudeGeometry(shape, { depth: 1.25, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.10, bevelSegments: 3 });
    hullGeo.rotateX(Math.PI / 2);
    const hull = new THREE.Mesh(hullGeo, hullGreenMat);
    hull.position.y = 0.95;
    hull.castShadow = true;
    g.add(hull);

    // Cream waterline stripe + black rub-rail bumper
    const stripeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: false });
    stripeGeo.rotateX(Math.PI / 2);
    const stripe = new THREE.Mesh(stripeGeo, hullCreamMat);
    stripe.scale.set(1.015, 1, 1.015);
    stripe.position.y = 0.42;
    g.add(stripe);

    const bumper = new THREE.Mesh(stripeGeo, fenderMat);
    bumper.scale.set(1.03, 0.7, 1.03);
    bumper.position.y = 1.02;
    g.add(bumper);

    // Lower deck floor & warm interior cabin glow
    const lowerDeck = new THREE.Mesh(stripeGeo, teakMat);
    lowerDeck.scale.set(0.95, 0.5, 0.95);
    lowerDeck.position.y = 1.08;
    g.add(lowerDeck);

    // Architectural dark-green lower cabin core with recessed warm amber framed windows (never blown-out white!)
    const lowerCore = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.26, 8.4), hullGreenMat);
    lowerCore.position.y = 1.72;
    g.add(lowerCore);
    for (let wz = -3.2; wz <= 3.2; wz += 1.28) {
      for (const sx of [-1.67, 1.67]) {
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.88), cabinWinMat);
        pane.position.set(sx, 1.78, wz);
        g.add(pane);
      }
    }
    for (let pz = -4.8; pz <= 4.8; pz += 1.6) {
      for (const sx of [-2.08, 2.08]) {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.32, 6), hullCreamMat);
        st.position.set(sx, 1.75, pz);
        g.add(st);
      }
    }

    // Upper Cream Saloon (authentic Sunny Ferry white upper deck with warm windows & open bow/stern decks!)
    const upperDeck = new THREE.Mesh(stripeGeo, teakMat);
    upperDeck.scale.set(0.97, 0.6, 0.97);
    upperDeck.position.y = 2.48;
    g.add(upperDeck);

    const upperWall = new THREE.Mesh(new THREE.BoxGeometry(3.9, 1.48, 8.6), hullCreamMat);
    upperWall.position.y = 3.22;
    g.add(upperWall);

    for (let wz = -3.4; wz <= 3.4; wz += 1.13) {
      for (const sx of [-1.96, 1.96]) {
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.64, 0.84), cabinWinMat);
        pane.position.set(sx, 3.32, wz);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.10), teakMat);
        frame.position.set(sx, 3.32, wz + 0.56);
        g.add(pane, frame);
      }
    }

    const ferrySignTex = makeHkSignTex('#114d36', '#F5A623', '★ 天晴小輪  SUNNY FERRY', '', '#ffe9b2', '#F5A623', 512, 96);
    const ferrySignMat = new THREE.MeshStandardMaterial({ map: ferrySignTex, roughness: 0.4 });
    const signL = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.58), ferrySignMat);
    signL.position.set(-1.99, 2.74, 0);
    signL.rotation.y = -Math.PI / 2;
    const signR = signL.clone();
    signR.position.x = 1.99;
    signR.rotation.y = Math.PI / 2;
    g.add(signL, signR);

    // Iconic dark green upper roof + twin wheelhouses + yellow-and-green funnel
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 10.6), hullGreenMat);
    roof.position.y = 4.04;
    g.add(roof);

    for (const wz of [-4.6, 4.6]) {
      const wh = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.95, 1.25), hullCreamMat);
      wh.position.set(0, 4.58, wz);
      const whTop = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 1.45), hullGreenMat);
      whTop.position.set(0, 5.10, wz);
      g.add(wh, whTop);
    }

    const funnel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.54, 1.55, 14),
      new THREE.MeshStandardMaterial({ color: '#e8b93c', roughness: 0.42 }),
    );
    funnel.position.set(0, 4.82, 0);
    const funnelTop = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.45, 14), hullGreenMat);
    funnelTop.position.set(0, 5.55, 0);
    g.add(funnel, funnelTop);

    // Brass railings around open fore/aft upper decks + port/starboard maritime lights
    for (const ez of [-5.8, 5.8]) {
      const rail = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.035, 6, 16, Math.PI), brassMat);
      rail.rotation.x = Math.PI / 2;
      rail.rotation.z = ez > 0 ? 0 : Math.PI;
      rail.position.set(0, 3.32, ez * 0.88);
      g.add(rail);
    }
    const portNav = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: '#ff4b4b', toneMapped: false }));
    portNav.position.set(-2.05, 4.18, 4.2);
    const stbdNav = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: '#34d399', toneMapped: false }));
    stbdNav.position.set(2.05, 4.18, 4.2);
    g.add(portNav, stbdNav);

    // Warm golden glow light inside ferry illuminating its deck & water around hull!
    const ferryLight = new THREE.PointLight('#ffbd4a', 3.4, 16, 1.45);
    ferryLight.position.set(0, 3.8, 3.6);
    g.add(ferryLight);

    // Shimmering wake trailing behind stern
    const wakeMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 22),
      new THREE.MeshBasicMaterial({ map: makeWakeTex(), transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    wakeMesh.rotation.x = -Math.PI / 2;
    wakeMesh.position.set(0, 0.08, -18.2);
    g.add(wakeMesh);

    return g;
  }

  const starFerry = buildStarFerry();
  if (SHOT === 3) {
    starFerry.position.set(-4.0, -0.35, -56.0);
    starFerry.rotation.y = 0.42;
  } else {
    starFerry.position.set(-2.5, -0.35, -58.0);
    starFerry.rotation.y = 0.85;
  }
  scene.add(starFerry);

  // ── 11. REAL 3D GLB VEHICLES & CHARACTERS FROM EXISTING LIVE GAME (ZERO CYLINDER MANNEQUINS!) ──

  // 11A. Double-decker Hong Kong Ding Ding Tram (hk_tram.glb) on Des Voeux Rd C tracks!
  const tram = normalizeGlbToHeight(tramGltf.scene, 3.72, { minRoughness: 0.42, maxMetalness: 0.35, emissiveDamp: 0.72 });
  const tramBox = new THREE.Box3().setFromObject(tram);
  const tramSz = tramBox.getSize(new THREE.Vector3());
  if (tramSz.z > tramSz.x * 1.1) tram.rotation.y = Math.PI / 2; // align E-W along Des Voeux Rd C
  tram.position.set(-1.2, 0.03, 16.52);
  scene.add(tram);
  const tramLight = new THREE.PointLight('#ffbe55', 5.0, 16, 1.35);
  tramLight.position.set(1.5, 2.2, 16.5);
  scene.add(tramLight);

  // 11B. Authentic Hong Kong Red Taxi (hk_taxi.glb) parked cleanly on kerbside bay!
  const taxi = normalizeGlbToHeight(taxiGltf.scene, 1.56, { minRoughness: 0.36, maxMetalness: 0.42, emissiveDamp: 0.75 });
  taxi.position.set(4.8, 0.02, 26.8);
  taxi.rotation.y = Math.PI * 0.96;
  scene.add(taxi);
  const taxiGlow = new THREE.PointLight('#ff5a52', 2.2, 8, 1.5);
  taxiGlow.position.set(4.8, 0.9, 28.8);
  scene.add(taxiGlow);

  // 11C. Real Skeletal-Animated 3D Protagonist (hk_hero_animated.glb): idle <-> walk blended smoothly
  const heroRoot = new THREE.Group();
  const heroModel = normalizeGlbToHeight(heroGltf.scene, 1.74, { minRoughness: 0.66, maxMetalness: 0.16, emissiveDamp: 0.35, inPlace: true });
  heroModel.rotation.y = Math.PI / 2; // calibrated +X front -> -Z forward
  heroRoot.add(heroModel);
  const heroMixer = new THREE.AnimationMixer(heroGltf.scene);
  const findClip = (k) => heroGltf.animations.find((c) => c.name.toLowerCase().includes(k)) || heroGltf.animations[0];
  const actIdle = heroMixer.clipAction(findClip('idle'));
  const actWalk = heroMixer.clipAction(findClip('walk'));
  actIdle.play(); actWalk.play();
  actIdle.setEffectiveWeight(1); actWalk.setEffectiveWeight(0);
  let walkW = 0;

  const lanternOrb = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.062, 0.16, 10),
    new THREE.MeshStandardMaterial({ color: '#fff5dc', emissive: '#F5A623', emissiveIntensity: 2.5, toneMapped: false }),
  );
  lanternOrb.position.set(0.32, 0.94, -0.18);
  const lanternLight = new THREE.PointLight('#F5A623', 4.6, 16, 1.35);
  lanternLight.position.set(0.32, 1.15, -0.26);
  heroRoot.add(lanternOrb, lanternLight);
  scene.add(heroRoot);

  // ── 12. MAIN CITY PHASE 1: joystick walking + box collision + 1 demo level portal + HUD ──
  const START = { x: -4.6, z: 31.2 };
  const hs = { x: START.x, z: START.z, y: 0.18, lvl: 0, heading: 0 }; // lvl: 0 street / 0.5 stairs / 1 footbridge deck
  const R = 0.35; // hero footprint radius (collision uses RECT boxes only, never cylinders)
  const bx = (cx, cz, hw, hd) => [cx - hw, cx + hw, cz - hd, cz + hd]; // [x0,x1,z0,z1]
  const boxes = [
    bx(-19.2, 25.5, 8, 9.5),          // 中環墟市
    bx(-22.5, -5.5, 8.25, 8.25),      // IFG 二期
    bx(20.5, 22, 8.4, 7.1),           // 海德森 (Hendarson)
    bx(24, -5, 7.75, 7.25),           // 長海二期
    ...extraTowers.map((t) => bx(t.x, t.z, t.w / 2, t.d / 2)),
    [-8.2, -8.0, 28, 38], [8.0, 8.2, 28, 38], [-8.2, -8.0, 2, 13], [8.0, 8.2, 2, 13], // street railings
    [-19.9, -5.1, -49.6, -33.4],      // 7 號碼頭
    [12.4, 22.6, -35.6, -28.4],       // 維港摩天輪 footprint
    bx(-9.2, -3.5, 0.65, 0.65), bx(9.2, -3.5, 0.65, 0.65), bx(-3.2, -16.2, 0.65, 0.65), bx(3.2, -16.2, 0.65, 0.65), // bridge piers (boxes)
    [10.1, 12.7, -1.4, 6.4],          // stair body (entry only from the foot of the stairs)
    bx(-8.5, 31, 0.25, 0.25), bx(8.5, 31, 0.25, 0.25), bx(-8.5, 11, 0.25, 0.25), bx(8.5, 11, 0.25, 0.25), bx(-8.5, -13, 0.25, 0.25), bx(8.5, -13, 0.25, 0.25), // lamps
    bx(-8.7, 29.2, 0.3, 0.3), bx(8.7, 23.2, 0.3, 0.3), bx(-8.7, 7.2, 0.3, 0.3), bx(8.8, -28.5, 0.3, 0.3), bx(-8.6, 22.8, 0.12, 0.12), // bins + plaque pole
  ];
  for (const o of [tram, taxi]) {
    const b = new THREE.Box3().setFromObject(o);
    boxes.push([b.min.x, b.max.x, b.min.z, b.max.z]);
  }
  const GROUND = { x0: -33, x1: 33, z0: -37.35, z1: 46 };
  const DECK = [
    [-17.4, 17.4, -5.25, -1.75],   // main span (between glass rails)
    [10.45, 12.35, -1.75, -0.7],   // opening in south rail at stair head
    [-3.4, 3.4, -18.25, -5.0],     // lookout pier
  ];
  const TELE = bx(1.55, -17.65, 0.4, 0.4);
  const STAIR = { x0: 10.45, x1: 12.35, z0: -1.6, z1: 7.7 };
  const inB = (b, x, z, m = 0) => x > b[0] - m && x < b[1] + m && z > b[2] - m && z < b[3] + m;
  const inRectC = (b, x, z) => x >= b[0] && x <= b[1] && z >= b[2] && z <= b[3];

  function okAt(x, z, lvl) {
    if (lvl === 0.5) return x >= STAIR.x0 && x <= STAIR.x1 && z >= STAIR.z0 && z <= STAIR.z1;
    if (lvl === 1) return DECK.some((d) => inRectC(d, x, z)) && !inB(TELE, x, z, R * 0.6);
    if (x < GROUND.x0 || x > GROUND.x1 || z < GROUND.z0 || z > GROUND.z1) return false;
    for (const b of boxes) if (inB(b, x, z, R)) return false;
    return true;
  }
  function groundY(x, z) {
    if (z <= -25.95) return 0.28;
    if (z <= -16) return 0.22;
    if (Math.abs(x) >= 8 && ((z >= 20 && z <= 48) || (z >= -14 && z <= 14))) return 0.18;
    return 0.02;
  }
  function floorY(x, z, lvl) {
    if (lvl === 1) return bridgeY + 0.21;
    if (lvl === 0.5) return Math.min(bridgeY + 0.21, 5.035 - 0.58 * (z + 1.0) + 0.0);
    return groundY(x, z);
  }
  function moveHero(dx, dz) {
    if (okAt(hs.x + dx, hs.z, hs.lvl)) hs.x += dx;
    if (okAt(hs.x, hs.z + dz, hs.lvl)) hs.z += dz;
    // level transitions (stairs are the only way up / down)
    const inStairX = hs.x >= STAIR.x0 && hs.x <= STAIR.x1;
    if (hs.lvl === 0 && inStairX && hs.z > 6.4 && hs.z < 7.45) hs.lvl = 0.5;
    else if (hs.lvl === 0.5) {
      if (hs.z > 7.6) hs.lvl = 0;
      else if (hs.z < -1.05) hs.lvl = 1;
    } else if (hs.lvl === 1 && inStairX && hs.z > -0.95) hs.lvl = 0.5;
  }

  // Demo entry portal → G1-A (glowing ground ring + light beam)
  const G1A_URL = 'https://misskatyw.github.io/standby-city-play/minigames/g1a.html';
  const PORTAL = { x: -2.5, z: 24.2, r: 2.1 };
  const portal = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({ color: '#FFB84A', transparent: true, opacity: 0.9, side: THREE.DoubleSide, toneMapped: false });
  const ringMesh = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.3, 48), ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  const discMat = new THREE.MeshBasicMaterial({ color: '#F5A623', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const discMesh = new THREE.Mesh(new THREE.CircleGeometry(0.95, 40), discMat);
  discMesh.rotation.x = -Math.PI / 2;
  const beamMat = new THREE.MeshBasicMaterial({ color: '#FFC46B', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 7, 32, 1, true), beamMat);
  beam.position.y = 3.5;
  const portalLight = new THREE.PointLight('#F5A623', 3.2, 10, 1.4);
  portalLight.position.y = 1.2;
  portal.add(ringMesh, discMesh, beam, portalLight);
  portal.position.set(PORTAL.x, 0.05, PORTAL.z);
  scene.add(portal);

  // ── Input: joystick + keyboard + camera drag ──
  const stick = { x: 0, y: 0 };
  const keys = {};
  let camYaw = 0, camPitch = 0.26;
  const joy = document.getElementById('joy');
  const knob = document.getElementById('joy-knob');
  let joyId = null, joyC = { x: 0, y: 0 };
  function updJoy(e) {
    const maxR = 46;
    let dx = e.clientX - joyC.x, dy = e.clientY - joyC.y;
    const len = Math.hypot(dx, dy);
    if (len > maxR) { dx = dx / len * maxR; dy = dy / len * maxR; }
    stick.x = dx / maxR; stick.y = -dy / maxR;
    knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  }
  function endJoy(e) {
    if (e.pointerId !== joyId) return;
    joyId = null; stick.x = 0; stick.y = 0;
    knob.style.transform = 'translate(-50%, -50%)';
  }
  joy.addEventListener('pointerdown', (e) => {
    joyId = e.pointerId; joy.setPointerCapture(e.pointerId);
    const r = joy.getBoundingClientRect();
    joyC = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    updJoy(e); audio.start(); e.preventDefault();
  });
  joy.addEventListener('pointermove', (e) => { if (e.pointerId === joyId) updJoy(e); });
  joy.addEventListener('pointerup', endJoy);
  joy.addEventListener('pointercancel', endJoy);

  let dragId = null, dragLast = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (dragId !== null) return;
    dragId = e.pointerId; dragLast = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId); audio.start();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== dragId) return;
    camYaw -= (e.clientX - dragLast.x) * 0.0065;
    camPitch = Math.min(1.05, Math.max(0.05, camPitch + (e.clientY - dragLast.y) * 0.004));
    dragLast = { x: e.clientX, y: e.clientY };
  });
  const endDrag = (e) => { if (e.pointerId === dragId) dragId = null; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  const KEYMAP = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
  window.addEventListener('keydown', (e) => { if (KEYMAP[e.code]) { keys[KEYMAP[e.code]] = true; audio.start(); e.preventDefault(); } });
  window.addEventListener('keyup', (e) => { if (KEYMAP[e.code]) { keys[KEYMAP[e.code]] = false; e.preventDefault(); } });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  // ── HUD: battery / lit zones / minimap / mute / enter button ──
  const enterBtn = document.getElementById('enter-btn');
  const hintEl = document.getElementById('hint');
  const mapC = document.getElementById('minimap');
  const mctx = mapC.getContext('2d');
  const MAPS = mapC.width / 80;
  function drawMap() {
    const mx = (x) => (x + 40) * MAPS, mz = (z) => (z + 40) * MAPS;
    mctx.clearRect(0, 0, mapC.width, mapC.height);
    mctx.fillStyle = 'rgba(8,12,22,0.86)'; mctx.fillRect(0, 0, mapC.width, mapC.height);
    mctx.fillStyle = 'rgba(70,84,110,0.55)'; mctx.fillRect(mx(-8), mz(-40), 16 * MAPS, 90 * MAPS); // Pedder St
    mctx.fillRect(mx(-40), mz(14), 80 * MAPS, 6 * MAPS);                                         // Des Voeux Rd
    mctx.fillStyle = 'rgba(60,110,86,0.5)'; mctx.fillRect(mx(-40), mz(-37.5), 80 * MAPS, 21.5 * MAPS); // promenade
    mctx.fillStyle = 'rgba(200,210,230,0.22)';
    for (const b of boxes.slice(0, 7)) mctx.fillRect(mx(b[0]), mz(b[2]), (b[1] - b[0]) * MAPS, (b[3] - b[2]) * MAPS);
    mctx.fillRect(mx(-19.9), mz(-37.5), 14.8 * MAPS, 4.2 * MAPS);
    mctx.strokeStyle = hs.lvl > 0 ? 'rgba(130,230,255,0.95)' : 'rgba(130,230,255,0.4)'; mctx.lineWidth = 1.5;
    for (const d of DECK) mctx.strokeRect(mx(d[0]), mz(d[2]), (d[1] - d[0]) * MAPS, (d[3] - d[2]) * MAPS);
    mctx.fillStyle = '#FFB84A'; mctx.beginPath(); mctx.arc(mx(PORTAL.x), mz(PORTAL.z), 3.4, 0, 6.283); mctx.fill();
    mctx.save(); mctx.translate(mx(hs.x), mz(hs.z)); mctx.rotate(-hs.heading);
    mctx.fillStyle = '#FFFFFF'; mctx.beginPath(); mctx.moveTo(0, -6); mctx.lineTo(4.4, 5); mctx.lineTo(-4.4, 5); mctx.closePath(); mctx.fill();
    mctx.restore();
  }
  const muteBtn = document.getElementById('mute-btn');
  muteBtn.addEventListener('click', () => { audio.start(); audio.setMuted(!audio.muted); });
  enterBtn.addEventListener('click', () => { audio.start(); audio.chime(); setTimeout(() => { window.location.href = G1A_URL; }, 220); });

  const camOff = new THREE.Vector3();
  const camTarget = new THREE.Vector3();
  const camWant = new THREE.Vector3();
  function placeCamera(dt, snap) {
    camTarget.set(hs.x, hs.y + 1.45, hs.z);
    let dist = 5.4;
    const cp = Math.cos(camPitch), sp = Math.sin(camPitch);
    const fx = Math.sin(camYaw), fz = -Math.cos(camYaw);
    if (hs.lvl === 0) {
      for (; dist > 1.5; dist -= 0.3) {
        const cx = camTarget.x - fx * cp * dist, cz = camTarget.z - fz * cp * dist;
        if (!boxes.some((b) => inB(b, cx, cz, 0.35)) && cz > -37.9 && cz < 52) break;
      }
    }
    camWant.set(camTarget.x - fx * cp * dist, camTarget.y + sp * dist + 0.2, camTarget.z - fz * cp * dist);
    camWant.y = Math.max(camWant.y, hs.y + 0.7);
    if (snap) camera.position.copy(camWant); else camera.position.lerp(camWant, 1 - Math.exp(-dt * 14));
    camera.lookAt(camTarget);
  }

  // Test / QA hook (no network, read-only helpers)
  window.__mc = {
    get state() { return { x: hs.x, z: hs.z, y: hs.y, lvl: hs.lvl }; },
    teleport(x, z, lvl = 0) { hs.x = x; hs.z = z; hs.lvl = lvl; hs.y = floorY(x, z, lvl); },
    setYaw(a) { camYaw = a; },
    sim(wx, wz, sec) { const n = Math.round(sec * 30); for (let i = 0; i < n; i++) moveHero(wx * 3.1 / 30, wz * 3.1 / 30); },
    boxes, R, DECK, GROUND, PORTAL,
  };

  // ── Web Audio (zero-API): soft city hum + footsteps + chime, mute on every page ──
  const audio = {
    ctx: null, master: null, muted: localStorage.getItem('mc_muted') === '1', stepT: 0,
    start() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.8;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 2, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
      const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
      const g = this.ctx.createGain(); g.gain.value = 0.16;
      src.connect(lp); lp.connect(g); g.connect(this.master); src.start();
      this.noiseBuf = buf;
    },
    setMuted(m) {
      this.muted = m; localStorage.setItem('mc_muted', m ? '1' : '0');
      if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.04);
      syncMute();
    },
    step() {
      if (!this.ctx || this.muted) return;
      const t = this.ctx.currentTime;
      const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520 + Math.random() * 120; bp.Q.value = 0.9;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.1, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      s.connect(bp); bp.connect(g); g.connect(this.master); s.start(t, Math.random()); s.stop(t + 0.14);
    },
    chime() {
      if (!this.ctx || this.muted) return;
      const t = this.ctx.currentTime;
      [659.25, 987.77].forEach((f, i) => {
        const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t + i * 0.12); g.gain.exponentialRampToValueAtTime(0.22, t + i * 0.12 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 0.9);
        o.connect(g); g.connect(this.master); o.start(t + i * 0.12); o.stop(t + i * 0.12 + 1);
      });
    },
  };
  function syncMute() {
    muteBtn.textContent = audio.muted ? '開聲' : '靜音';
    muteBtn.setAttribute('aria-pressed', audio.muted ? 'true' : 'false');
  }
  syncMute();

  window.addEventListener('resize', () => {
    const nw = window.innerWidth, nh = window.innerHeight;
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh, false);
    composer.setSize(nw, nh);
  });

  document.getElementById('mode-hint').textContent = '待機城 · 主城 第 1 段';
  hs.y = floorY(hs.x, hs.z, hs.lvl);
  heroRoot.position.set(hs.x, hs.y, hs.z);
  placeCamera(0, true);
  await document.fonts.ready;
  window.__RENDER_DONE = true;

  const clock = new THREE.Clock();
  const baseFerryY = starFerry.position.y;
  let nearPortal = false, hintT = 0;
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // input → world direction relative to camera
    let ix = stick.x, iy = stick.y;
    if (keys.l) ix -= 1; if (keys.r) ix += 1; if (keys.u) iy += 1; if (keys.d) iy -= 1;
    let mag = Math.hypot(ix, iy);
    if (mag > 1) { ix /= mag; iy /= mag; mag = 1; }
    if (mag < 0.12) mag = 0;
    const walking = mag > 0;
    if (walking) {
      const fx = Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = Math.sin(camYaw);
      const wx = rx * ix + fx * iy, wz = rz * ix + fz * iy;
      moveHero(wx * 3.1 * dt, wz * 3.1 * dt); // |w| = mag, so analog stick = analog speed
      const want = Math.atan2(-wx, -wz);
      let da = want - hs.heading; da = Math.atan2(Math.sin(da), Math.cos(da));
      hs.heading += da * Math.min(1, dt * 12);
      audio.stepT -= dt * mag;
      if (audio.stepT <= 0) { audio.step(); audio.stepT = 0.36; }
    }
    hs.y += (floorY(hs.x, hs.z, hs.lvl) - hs.y) * Math.min(1, dt * 14);
    heroRoot.position.set(hs.x, hs.y, hs.z);
    heroRoot.rotation.y = hs.heading;
    walkW += ((walking ? 1 : 0) - walkW) * Math.min(1, dt * 9);
    actWalk.setEffectiveWeight(walkW); actIdle.setEffectiveWeight(1 - walkW);
    actWalk.timeScale = 0.6 + mag * 0.55;
    heroMixer.update(dt);

    // portal
    const pd = Math.hypot(hs.x - PORTAL.x, hs.z - PORTAL.z);
    const near = hs.lvl === 0 && pd < PORTAL.r;
    if (near !== nearPortal) { nearPortal = near; enterBtn.classList.toggle('show', near); if (near) audio.chime(); }
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
    ringMat.opacity = 0.6 + pulse * 0.4; discMat.opacity = 0.1 + pulse * 0.14 + (near ? 0.2 : 0);
    beamMat.opacity = 0.1 + pulse * 0.08; portalLight.intensity = 2.6 + pulse * 1.4;
    ringMesh.scale.setScalar(1 + (near ? 0.12 : 0) + pulse * 0.04);

    hintT += dt;
    if (hintT > 9 && hintEl.style.opacity !== '0') hintEl.style.opacity = '0';

    // ambient scene motion
    starFerry.position.y = baseFerryY + Math.sin(t * 1.4) * 0.08;
    starFerry.rotation.z = Math.sin(t * 0.9) * 0.015;
    waterMat.normalScale.set(0.32 + Math.sin(t * 1.1) * 0.06, 0.72 + Math.cos(t * 0.9) * 0.08);
    texWaterNormal.offset.y = (t * 0.03) % 1;
    texWaterNormal.offset.x = Math.sin(t * 0.25) * 0.02;
    lanternLight.intensity = 4.4 + Math.sin(t * 3.8) * 0.35;

    placeCamera(dt, false);
    drawMap();
    composer.render();
  }
  animate();
}

buildWorld().catch((err) => {
  console.error(err);
  window.__RENDER_DONE = true;
});
