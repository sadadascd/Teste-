import * as THREE from 'three';

// ===================== CENA E CÂMERA =====================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB); // Céu azul claro
scene.fog = new THREE.Fog(0x87CEEB, 40, 100);

const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 28, 35);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// ===================== LUZES (Dia) =====================
scene.add(new THREE.AmbientLight(0xffffff, 1.2));
const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(20, 40, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -50; sun.shadow.camera.right = 50;
sun.shadow.camera.top = 50; sun.shadow.camera.bottom = -50;
scene.add(sun);

// ===================== MATERIAIS AUXILIARES =====================
function mat(color, emissive = null, emissiveIntensity = 0.3, metalness = 0.3, roughness = 0.6) {
  return new THREE.MeshStandardMaterial({ color, emissive: emissive ?? color, emissiveIntensity, metalness, roughness });
}
function glowMat(color, intensity = 1.5) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, transparent: true, opacity: 0.9 });
}

// ===================== CENÁRIO (CIDADE / RUA) =====================
const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), mat(0x333333, 0x000000, 0, 0, 1)); // Asfalto
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Caminho (Rua principal)
const waypoints = [
  new THREE.Vector3(-25, 0, -25),
  new THREE.Vector3(-25, 0, 0),
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(0, 0, 25),
  new THREE.Vector3(25, 0, 25),
];

// Faixas da rua (Asfalto da rota)
const pathMat = mat(0x222222);
for (let i = 0; i < waypoints.length - 1; i++) {
  const a = waypoints[i], b = waypoints[i + 1];
  const dx = b.x - a.x, dz = b.z - a.z;
  const len = Math.sqrt(dx * dx + dz * dz);
  const seg = new THREE.Mesh(new THREE.BoxGeometry(5, 0.1, len + 5), pathMat);
  seg.position.set((a.x + b.x) / 2, 0.05, (a.z + b.z) / 2);
  seg.rotation.y = Math.atan2(dx, dz);
  seg.receiveShadow = true;
  scene.add(seg);
}

// Faixas de pedestres (Crosswalk)
const stripeMat = mat(0xffffff);
for (let i = 0; i < 6; i++) {
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(4, 0.11, 0.4), stripeMat);
  stripe.position.set(-25 + (i - 2.5) * 1.2, 0.06, -22);
  scene.add(stripe);
  
  const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.11, 4), stripeMat);
  stripe2.position.set(22, 0.06, 25 + (i - 2.5) * 1.2);
  scene.add(stripe2);
}

// Prédios (Background)
const buildingColors = [0xaaaaaa, 0x888888, 0x555555, 0xdddddd, 0x667788];
for (let i = 0; i < 15; i++) {
  const w = 6 + Math.random() * 8;
  const h = 15 + Math.random() * 25;
  const d = 6 + Math.random() * 8;
  const bldg = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(buildingColors[i % buildingColors.length]));
  bldg.position.set((Math.random() - 0.5) * 90, h / 2, (Math.random() - 0.5) * 90);
  bldg.castShadow = true;
  bldg.receiveShadow = true;
  
  // Adiciona janelas (visual simples)
  for (let j = 0; j < 5; j++) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, d + 0.1), glowMat(0x44aaff, 0.8));
    win.position.set(bldg.position.x - w/2 + Math.random()*w, bldg.position.y + Math.random()*h - h/2, bldg.position.z);
    if (Math.random() > 0.5) scene.add(win);
  }
  scene.add(bldg);
}

// Outdoor Gigante (SUMMONING)
const billboardGroup = new THREE.Group();
const bbBase = new THREE.Mesh(new THREE.BoxGeometry(14, 8, 1), mat(0x222222));
billboardGroup.add(bbBase);
// Tela brilhante
const screenMat = new THREE.MeshStandardMaterial({ color: 0x00ffff, emissive: 0x00ffff, emissiveIntensity: 1.2 });
const bbScreen = new THREE.Mesh(new THREE.PlaneGeometry(13, 7), screenMat);
bbScreen.position.z = 0.51;
billboardGroup.add(bbScreen);
// Texto "SUMMONING" usando CanvasTexture
const canvas = document.createElement('canvas');
canvas.width = 512; canvas.height = 256;
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#00ffff'; ctx.fillRect(0, 0, 512, 256);
ctx.fillStyle = '#000000'; ctx.font = 'bold 60px Arial'; ctx.textAlign = 'center';
ctx.fillText('SUMMONING', 256, 140);
const textTexture = new THREE.CanvasTexture(canvas);
const textMat = new THREE.MeshBasicMaterial({ map: textTexture });
const bbText = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), textMat);
bbText.position.set(0, 0, 0.52);
billboardGroup.add(bbText);

billboardGroup.position.set(-15, 18, -30);
billboardGroup.rotation.y = 0.2;
scene.add(billboardGroup);

// Spots de posicionamento
const spotPositions = [
  [-18, -15], [-18, -8], [-18, 8], [-18, 15],
  [-10, -8], [-10, 8],
  [8, -15], [8, 8], [8, 15],
  [18, -8], [18, 8], [18, 15],
  [-8, 15], [-8, -15],
];

const spotMeshes = [];
spotPositions.forEach(([x, z]) => {
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.2, 28), new THREE.MeshBasicMaterial({ color: 0x4488ff, side: THREE.DoubleSide, transparent: true, opacity: 0.4 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, 0.05, z);
  scene.add(ring);
  spotMeshes.push(ring);
});

// ===================== DEFINIÇÃO DAS UNIDADES =====================
const ELEMENTS = {
  fire:  { name: 'Fogo',  color: 0xff4422, strongAgainst: 'ice' },
  ice:   { name: 'Gelo',  color: 0x44aaff, strongAgainst: 'wind' },
  wind:  { name: 'Vento', color: 0x44ff88, strongAgainst: 'fire' },
  dark:  { name: 'Trevas', color: 0xaa44ff, strongAgainst: 'light' },
  light: { name: 'Luz',   color: 0xffdd44, strongAgainst: 'dark' },
};

function getElementMultiplier(attackerEl, defenderEl) {
  if (!attackerEl || !defenderEl) return 1;
  if (ELEMENTS[attackerEl]?.strongAgainst === defenderEl) return 1.5;
  if (ELEMENTS[defenderEl]?.strongAgainst === attackerEl) return 0.7;
  return 1;
}

const UNIT_TYPES = {
  tanjiro: { name: 'Tanjiro', cost: 350, range: 3.5, damage: 25, spa: 0.8, color: 0x228b22, element: 'fire', upgrades: [{ damage: 60, range: 4, spa: 0.7, cost: 250 }, { damage: 130, range: 4.5, spa: 0.6, cost: 500 }] },
  zoro: { name: 'Zoro', cost: 500, range: 4.5, damage: 45, spa: 1.0, color: 0x006400, element: 'wind', upgrades: [{ damage: 100, range: 5, spa: 0.9, cost: 400 }, { damage: 220, range: 5.5, spa: 0.8, cost: 800 }] },
  naruto: { name: 'Naruto KCM', cost: 800, range: 4, damage: 50, spa: 0.5, color: 0xff8c00, element: 'wind', upgrades: [{ damage: 110, range: 4.5, spa: 0.4, cost: 600 }, { damage: 240, range: 5, spa: 0.3, cost: 1200 }] },
  ichigo: { name: 'Ichigo', cost: 1000, range: 6, damage: 120, spa: 1.5, color: 0x111111, element: 'dark', aoe: 1.5, upgrades: [{ damage: 280, range: 6.5, spa: 1.3, aoe: 2, cost: 800 }, { damage: 600, range: 7, spa: 1.1, aoe: 2.5, cost: 1600 }] },
  gojo: { name: 'Gojo', cost: 1500, range: 8, damage: 150, spa: 2.0, color: 0x00bfff, element: 'light', slow: 0.6, slowDuration: 2, upgrades: [{ damage: 350, range: 9, spa: 1.8, cost: 1200 }, { damage: 800, range: 10, spa: 1.5, cost: 2500 }] },
  luffy: { name: 'Luffy G5', cost: 2500, range: 6, damage: 300, spa: 1.5, color: 0xffffff, element: 'fire', aoe: 3, upgrades: [{ damage: 800, range: 7, spa: 1.2, aoe: 4, cost: 2000 }, { damage: 2000, range: 8, spa: 1.0, aoe: 5, cost: 5000 }] },
  escanor: { name: 'Escanor', cost: 700, range: 5, damage: 0, spa: 1, color: 0xffaa00, element: 'light', isSupport: true, buffDamage: 0.4, buffSpa: 0.2, upgrades: [{ buffDamage: 0.8, buffSpa: 0.3, range: 6, cost: 500 }, { buffDamage: 1.5, buffSpa: 0.5, range: 7, cost: 1000 }] },
  farmer: { name: 'Fazendeiro', cost: 200, range: 0, damage: 0, spa: 5, color: 0x88ff44, element: null, isFarmer: true, goldPerTick: 30, upgrades: [{ goldPerTick: 75, spa: 4.5, cost: 150 }, { goldPerTick: 150, spa: 4, cost: 350 }] },
};

// ===================== MODELOS DE PERSONAGENS =====================
function buildTanjiroModel() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 1.2, 8), mat(0x1a1a1a))).position.y = 0.8;
  const haori = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.5), mat(0x228b22, 0x228b22, 0.2)); haori.position.y = 1.0; g.add(haori);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 12), mat(0xffddaa)); head.position.y = 1.65; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12, 0, Math.PI * 2, 0, Math.PI / 1.5), mat(0x8b0000)); hair.position.y = 1.7; g.add(hair);
  const sword = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.4, 0.12), mat(0x333333)); sword.position.set(0.5, 1.0, 0.1); sword.rotation.z = -0.3; g.add(sword);
  g.traverse(o => o.castShadow = true);
  return g;
}
function buildZoroModel() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 1.2, 8), mat(0x006400))).position.y = 0.8;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 12), mat(0xffddaa)); head.position.y = 1.65; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.33, 8, 8), mat(0x32cd32)); hair.position.y = 1.75; g.add(hair);
  for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.2, 0.08), mat(0xdddddd)); k.position.set(-0.4 + i * 0.4, 1.0, -0.2); k.rotation.z = -0.2 + i * 0.2; g.add(k); }
  g.traverse(o => o.castShadow = true);
  return g;
}
function buildNarutoModel() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 1.2, 8), mat(0xff8c00))).position.y = 0.8;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 12), mat(0xffddaa)); head.position.y = 1.65; g.add(head);
  for(let i=0; i<6; i++){ const s = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 4), mat(0xffd700)); s.position.set((Math.random()-0.5)*0.4, 1.9 + Math.random()*0.1, (Math.random()-0.5)*0.4); s.rotation.set(Math.random(), Math.random(), Math.random()); g.add(s); }
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffdd00, transparent: true, opacity: 0.15, side: THREE.BackSide })); aura.position.y = 1.0; aura.userData.pulse = true; g.add(aura);
  g.traverse(o => o.castShadow = true);
  return g;
}
function buildIchigoModel() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 1.3, 8), mat(0x111111))).position.y = 0.8;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 12), mat(0xffddaa)); head.position.y = 1.7; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12), mat(0xff4500)); hair.position.y = 1.78; hair.scale.set(1, 0.8, 1); g.add(hair);
  const sword = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.8, 0.05), mat(0x222222)); sword.position.set(0.6, 1.2, 0.2); sword.rotation.z = -0.4; g.add(sword);
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 16), new THREE.MeshBasicMaterial({ color: 0x0000ff, transparent: true, opacity: 0.1, side: THREE.BackSide })); aura.position.y = 1.0; aura.userData.pulse = true; g.add(aura);
  g.traverse(o => o.castShadow = true);
  return g;
}
function buildGojoModel() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.4, 8), mat(0x1a1a2e))).position.y = 0.8;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), mat(0xffddaa)); head.position.y = 1.75; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 12, 0, Math.PI*2, 0, Math.PI/1.5), mat(0xffffff)); hair.position.y = 1.8; g.add(hair);
  const blind = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.15, 0.4), mat(0x111111)); blind.position.set(0, 1.78, 0.15); g.add(blind);
  const bOrb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), glowMat(0x00bfff, 3)); bOrb.position.set(-0.6, 1.2, 0.3); bOrb.userData.orbit = 1; g.add(bOrb);
  const rOrb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), glowMat(0xff0000, 3)); rOrb.position.set(0.6, 1.2, 0.3); rOrb.userData.orbit = -1; g.add(rOrb);
  g.traverse(o => o.castShadow = true);
  return g;
}
function buildLuffyModel() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 1.2, 8), mat(0xffffff, 0xdddddd, 0.2))).position.y = 0.8;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), mat(0xffddaa)); head.position.y = 1.65; g.add(head);
  for(let i=0; i<5; i++){ const f = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.4, 5), mat(0xffffff, 0xffffff, 0.8)); f.position.set(Math.cos(i)*0.2, 1.95 + Math.sin(i)*0.1, Math.sin(i)*0.2); f.rotation.set(Math.random(), Math.random(), Math.random()); g.add(f); }
  const clouds = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.1, 8, 32), mat(0xffffff, 0xffffff, 0.5)); clouds.rotation.x = Math.PI / 2; clouds.position.y = 1.3; clouds.userData.spin = true; g.add(clouds);
  const aura = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffaa, transparent: true, opacity: 0.2, side: THREE.BackSide })); aura.position.y = 1.0; aura.userData.pulse = true; g.add(aura);
  g.traverse(o => o.castShadow = true);
  return g;
}
function buildEscanorModel() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.4, 1.2, 8), mat(0xffaa00))).position.y = 0.8;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 12), mat(0xffddaa)); head.position.y = 1.65; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.33, 12, 12), mat(0xdddddd)); hair.position.y = 1.75; g.add(hair);
  const must = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.1), mat(0xdddddd)); must.position.set(0, 1.55, 0.25); g.add(must);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 16), glowMat(0xffaa00, 2)); sun.position.y = 1.0; sun.userData.pulse = true; g.add(sun);
  g.traverse(o => o.castShadow = true);
  return g;
}
function buildFarmerModel() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 1.0, 8), mat(0x88ff44, 0x88ff44, 0.15))).position.y = 0.85;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 12), mat(0xffddaa)); head.position.y = 1.65; g.add(head);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 16), mat(0xddaa44)); hat.position.y = 1.85; g.add(hat);
  const bag = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10), mat(0xaa8844)); bag.position.set(0.45, 0.7, 0.25); bag.scale.y = 1.2; g.add(bag);
  for (let i = 0; i < 3; i++) { const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 8), glowMat(0xffd700, 1.5)); coin.rotation.x = Math.PI / 2; coin.position.set(-0.3 + i * 0.2, 1.4 + i * 0.1, -0.2); coin.userData.spin = true; g.add(coin); }
  g.traverse(o => o.castShadow = true);
  return g;
}

const MODEL_BUILDERS = { tanjiro: buildTanjiroModel, zoro: buildZoroModel, naruto: buildNarutoModel, ichigo: buildIchigoModel, gojo: buildGojoModel, luffy: buildLuffyModel, escanor: buildEscanorModel, farmer: buildFarmerModel };

// ===================== ESTADO DO JOGO =====================
let gold = 2000; let lives = 15; let wave = 0; let waveActive = false; let enemiesToSpawn = 0; let spawnTimer = 0; let gameOver = false; let selectedType = null; let selectedTower = null;
const towers = []; const enemies = []; const projectiles = [];

const goldEl = document.getElementById('gold'); const livesEl = document.getElementById('lives'); const waveEl = document.getElementById('wave'); const waveStatusEl = document.getElementById('wave-status');
const startWaveBtn = document.getElementById('start-wave'); const selectedInfo = document.getElementById('selected-info'); const selectedName = document.getElementById('selected-name');
const selectedStats = document.getElementById('selected-stats'); const upgradeBtn = document.getElementById('upgrade-btn'); const sellBtn = document.getElementById('sell-btn');

function updateHUD() {
  goldEl.textContent = gold; livesEl.textContent = lives; waveEl.textContent = wave; waveStatusEl.textContent = waveActive ? '⚔️ Em andamento' : '⏸️ Prepare-se';
  document.querySelectorAll('.unit-btn').forEach(btn => { if (gold < UNIT_TYPES[btn.dataset.type].cost) btn.classList.add('disabled'); else btn.classList.remove('disabled'); });
  if (selectedTower) updateSelectedInfo(); else selectedInfo.classList.add('hidden');
}

document.querySelectorAll('.unit-btn').forEach(btn => {
  btn.addEventListener('click', () => { if (gold < UNIT_TYPES[btn.dataset.type].cost) return; selectedType = btn.dataset.type; selectedTower = null; document.querySelectorAll('.unit-btn').forEach(b => b.classList.remove('selected')); btn.classList.add('selected'); selectedInfo.classList.add('hidden'); });
});

const raycaster = new THREE.Raycaster(); const mouse = new THREE.Vector2();
renderer.domElement.addEventListener('click', (e) => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = -(e.clientY / innerHeight) * 2 + 1; raycaster.setFromCamera(mouse, camera);
  const towerHits = raycaster.intersectObjects(towers.map(t => t.mesh));
  if (towerHits.length > 0) { selectedTower = towers.find(t => t.mesh === towerHits[0].object); selectedType = null; document.querySelectorAll('.unit-btn').forEach(b => b.classList.remove('selected')); updateSelectedInfo(); return; }
  if (!selectedType) { selectedTower = null; selectedInfo.classList.add('hidden'); return; }
  const spotHits = raycaster.intersectObjects(spotMeshes);
  if (spotHits.length === 0) return;
  const ring = spotHits[0].object; const x = ring.position.x, z = ring.position.z;
  if (towers.some(t => Math.abs(t.x - x) < 0.1 && Math.abs(t.z - z) < 0.1)) return;
  if (gold < UNIT_TYPES[selectedType].cost) return;
  createTower(x, z, selectedType); gold -= UNIT_TYPES[selectedType].cost; selectedType = null; document.querySelectorAll('.unit-btn').forEach(b => b.classList.remove('selected')); updateHUD();
});

function createTower(x, z, type) {
  const cfg = UNIT_TYPES[type]; const group = new THREE.Group(); const model = MODEL_BUILDERS[type](); group.add(model);
  group.position.set(x, 0, z); scene.add(group);
  const rangeRing = new THREE.Mesh(new THREE.RingGeometry(cfg.range - 0.12, cfg.range, 48), new THREE.MeshBasicMaterial({ color: cfg.color, side: THREE.DoubleSide, transparent: true, opacity: 0.15 }));
  rangeRing.rotation.x = -Math.PI / 2; rangeRing.position.set(x, 0.07, z); scene.add(rangeRing);
  const tower = { mesh: group, model, x, z, type, level: 0, range: cfg.range, damage: cfg.damage, spa: cfg.spa, color: cfg.color, element: cfg.element, aoe: cfg.aoe || 0, slow: cfg.slow || 0, slowDuration: cfg.slowDuration || 0, isFarmer: cfg.isFarmer || false, goldPerTick: cfg.goldPerTick || 0, isSupport: cfg.isSupport || false, buffDamage: cfg.buffDamage || 0, buffSpa: cfg.buffSpa || 0, cooldownLeft: 0, rangeRing, totalSpent: cfg.cost };
  towers.push(tower); return tower;
}

function updateSelectedInfo() {
  if (!selectedTower) { selectedInfo.classList.add('hidden'); return; }
  const t = selectedTower; const cfg = UNIT_TYPES[t.type]; selectedInfo.classList.remove('hidden'); selectedName.textContent = `${cfg.name} (Nv.${t.level + 1})`;
  let stats = `Dano: ${t.damage}\nAlcance: ${t.range.toFixed(1)}\nSPA: ${t.spa.toFixed(2)}s`;
  if (t.aoe) stats += `\nÁrea: ${t.aoe}`; if (t.slow) stats += `\nLentidão: ${(t.slow * 100).toFixed(0)}%`;
  if (t.isFarmer) stats += `\nOuro/5s: ${t.goldPerTick}`; if (t.isSupport) stats += `\nBuff Dano: +${(t.buffDamage * 100).toFixed(0)}%\nBuff Vel: +${(t.buffSpa * 100).toFixed(0)}%`;
  if (t.element) stats += `\nElemento: ${ELEMENTS[t.element].name}`;
  selectedStats.textContent = stats;
  const nextUp = cfg.upgrades[t.level];
  if (nextUp) { upgradeBtn.textContent = `⬆ Evoluir (${nextUp.cost}💰)`; upgradeBtn.disabled = gold < nextUp.cost; }
  else { upgradeBtn.textContent = '✦ Nível Máximo'; upgradeBtn.disabled = true; }
  sellBtn.textContent = `💰 Vender (+${Math.floor(t.totalSpent * 0.6)}💰)`;
}

upgradeBtn.addEventListener('click', () => {
  if (!selectedTower) return; const t = selectedTower; const cfg = UNIT_TYPES[t.type]; const up = cfg.upgrades[t.level];
  if (!up || gold < up.cost) return; gold -= up.cost; t.totalSpent += up.cost; t.level++;
  if (up.damage !== undefined) t.damage = up.damage; if (up.range !== undefined) t.range = up.range; if (up.spa !== undefined) t.spa = up.spa;
  if (up.aoe !== undefined) t.aoe = up.aoe; if (up.slow !== undefined) t.slow = up.slow; if (up.slowDuration !== undefined) t.slowDuration = up.slowDuration;
  if (up.goldPerTick !== undefined) t.goldPerTick = up.goldPerTick; if (up.buffDamage !== undefined) t.buffDamage = up.buffDamage; if (up.buffSpa !== undefined) t.buffSpa = up.buffSpa;
  scene.remove(t.rangeRing); t.rangeRing = new THREE.Mesh(new THREE.RingGeometry(t.range - 0.12, t.range, 48), new THREE.MeshBasicMaterial({ color: t.color, side: THREE.DoubleSide, transparent: true, opacity: 0.15 }));
  t.rangeRing.rotation.x = -Math.PI / 2; t.rangeRing.position.set(t.x, 0.07, t.z); scene.add(t.rangeRing);
  t.model.scale.setScalar(1 + t.level * 0.12); updateHUD();
});

sellBtn.addEventListener('click', () => {
  if (!selectedTower) return; const t = selectedTower; gold += Math.floor(t.totalSpent * 0.6);
  scene.remove(t.mesh); scene.remove(t.rangeRing); towers.splice(towers.indexOf(t), 1); selectedTower = null; updateHUD();
});

// ===================== INIMIGOS =====================
const ENEMY_ELEMENTS = ['fire', 'ice', 'wind', 'dark', 'light'];
function spawnEnemy(waveNum, isElite = false, isBoss = false) {
  const mult = isBoss ? 8 : isElite ? 3 : 1; const hp = (35 + waveNum * 25) * mult;
  const speed = (1.8 + Math.min(waveNum * 0.06, 1.2)) * (isBoss ? 0.6 : isElite ? 0.8 : 1);
  const element = isBoss ? 'dark' : isElite ? 'fire' : ENEMY_ELEMENTS[Math.floor(Math.random() * ENEMY_ELEMENTS.length)];
  const color = isBoss ? 0xff2222 : isElite ? 0xff8800 : 0xaa44ff; const group = new THREE.Group();
  if (isBoss) {
    const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), mat(color, color, 0.7, 0.6, 0.3)); body.position.y = 1.1; body.castShadow = true; group.add(body);
    for (let i = 0; i < 4; i++) { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), glowMat(0xffdd00, 3)); const a = (i / 4) * Math.PI * 2; eye.position.set(Math.cos(a) * 0.6, 1.3, Math.sin(a) * 0.6); group.add(eye); }
    for (let i = 0; i < 5; i++) { const horn = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6, 6), mat(0x330000, 0xff2200, 0.4)); const a = (i / 5) * Math.PI * 2; horn.position.set(Math.cos(a) * 0.7, 1.9, Math.sin(a) * 0.7); horn.rotation.z = Math.cos(a) * 0.3; horn.rotation.x = Math.sin(a) * 0.3; group.add(horn); }
  } else if (isElite) {
    const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.7), mat(color, color, 0.6, 0.6, 0.3)); body.position.y = 0.85; body.castShadow = true; body.userData.spin = true; group.add(body);
    for (let i = 0; i < 6; i++) { const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.35, 4), glowMat(color, 2)); const a = (i / 6) * Math.PI * 2; spike.position.set(Math.cos(a) * 0.7, 0.85, Math.sin(a) * 0.7); spike.rotation.z = Math.cos(a) * Math.PI / 2; spike.rotation.x = Math.sin(a) * Math.PI / 2; group.add(spike); }
  } else {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 12), mat(color, color, 0.5, 0.5, 0.4)); body.position.y = 0.6; body.castShadow = true; group.add(body);
    for (const sx of [-0.15, 0.15]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), glowMat(0xffffff, 2)); eye.position.set(sx, 0.7, 0.4); group.add(eye); const pup = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), glowMat(0x000000, 0.5)); pup.position.set(sx, 0.7, 0.46); group.add(pup); }
  }
  if (!isBoss) { const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), glowMat(ELEMENTS[element].color, 2.5)); gem.position.y = isElite ? 1.6 : 1.2; gem.userData.spin = true; group.add(gem); }
  group.position.copy(waypoints[0]); group.position.y = 0; scene.add(group);
  enemies.push({ mesh: group, hp, maxHp: hp, speed, baseSpeed: speed, element, waypointIdx: 1, alive: true, isElite, isBoss, slowUntil: 0, slowFactor: 0 });
}

function fireProjectile(from, target, damage, color, element, aoe = 0, slow = 0, slowDuration = 0) {
  const geo = new THREE.SphereGeometry(aoe > 0 ? 0.28 : 0.15, 6, 6); const mesh = new THREE.Mesh(geo, glowMat(color, 1.5));
  mesh.position.copy(from); scene.add(mesh); projectiles.push({ mesh, target, damage, color, speed: 20, aoe, element, slow, slowDuration });
}

// ===================== LOOP =====================
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate); if (gameOver) { renderer.render(scene, camera); return; }
  const dt = Math.min(clock.getDelta(), 0.05); const now = performance.now() / 1000;

  if (waveActive && enemiesToSpawn > 0) { spawnTimer -= dt; if (spawnTimer <= 0) { const rem = enemiesToSpawn; if (wave % 5 === 0 && rem === 1) spawnEnemy(wave, false, true); else if (wave >= 3 && rem % 4 === 0) spawnEnemy(wave, true); else spawnEnemy(wave); enemiesToSpawn--; spawnTimer = 0.5; } }
  if (waveActive && enemiesToSpawn === 0 && enemies.filter(e => e.alive).length === 0) { waveActive = false; startWaveBtn.disabled = false; gold += 60 + wave * 20; updateHUD(); }

  enemies.forEach(e => {
    if (!e.alive) return; const target = waypoints[e.waypointIdx];
    if (!target) { e.alive = false; scene.remove(e.mesh); lives -= e.isBoss ? 5 : e.isElite ? 2 : 1; updateHUD(); if (lives <= 0) endGame(); return; }
    let spd = e.speed; if (now < e.slowUntil) spd *= (1 - e.slowFactor);
    const dir = new THREE.Vector3().subVectors(target, e.mesh.position); dir.y = 0; const dist = dir.length();
    if (dist < 0.35) e.waypointIdx++; else { dir.normalize(); e.mesh.position.addScaledVector(dir, spd * dt); }
  });

  towers.forEach(t => {
    if (t.isFarmer) { t.cooldownLeft -= dt; if (t.cooldownLeft <= 0) { t.cooldownLeft = t.spa; gold += t.goldPerTick; updateHUD(); } return; }
    if (t.damage <= 0) return; t.cooldownLeft -= dt; if (t.cooldownLeft > 0) return;
    let bestTarget = null, bestProgress = -1;
    enemies.forEach(e => {
      if (!e.alive) return; const d = new THREE.Vector2(e.mesh.position.x - t.x, e.mesh.position.z - t.z).length();
      if (d <= t.range) { const prog = e.waypointIdx * 100 - new THREE.Vector2(e.mesh.position.x - waypoints[e.waypointIdx - 1].x, e.mesh.position.z - waypoints[e.waypointIdx - 1].z).length(); if (prog > bestProgress) { bestProgress = prog; bestTarget = e; } }
    });
    if (bestTarget) {
      t.cooldownLeft = t.spa; let dmgMult = 1;
      towers.forEach(s => { if (!s.isSupport || s === t) return; const d = new THREE.Vector2(s.x - t.x, s.z - t.z).length(); if (d <= s.range) dmgMult += s.buffDamage; });
      const elMult = getElementMultiplier(t.element, bestTarget.element); const finalDmg = t.damage * dmgMult * elMult;
      fireProjectile(new THREE.Vector3(t.x, 1.2, t.z), bestTarget, finalDmg, t.color, t.element, t.aoe, t.slow, t.slowDuration);
    }
  });

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i]; if (!p.target.alive) { scene.remove(p.mesh); projectiles.splice(i, 1); continue; }
    const dir = new THREE.Vector3().subVectors(p.target.mesh.position, p.mesh.position); const dist = dir.length();
    if (dist < 0.7) {
      if (p.aoe > 0) { enemies.forEach(e => { if (!e.alive) return; const d = new THREE.Vector2(e.mesh.position.x - p.target.mesh.position.x, e.mesh.position.z - p.target.mesh.position.z).length(); if (d <= p.aoe) { e.hp -= p.damage * getElementMultiplier(p.element, e.element); if (p.slow > 0) { e.slowUntil = now + p.slowDuration; e.slowFactor = p.slow; } if (e.hp <= 0) killEnemy(e); } }); }
      else { p.target.hp -= p.damage * getElementMultiplier(p.element, p.target.element); if (p.slow > 0) { p.target.slowUntil = now + p.slowDuration; p.target.slowFactor = p.slow; } if (p.target.hp <= 0) killEnemy(p.target); }
      scene.remove(p.mesh); projectiles.splice(i, 1);
    } else { dir.normalize(); p.mesh.position.addScaledVector(dir, p.speed * dt); }
  }

  for (let i = enemies.length - 1; i >= 0; i--) { if (!enemies[i].alive) enemies.splice(i, 1); }

  // Animações
  const time = performance.now() / 1000;
  towers.forEach(tower => {
    tower.model.traverse(obj => {
      if (obj.userData.pulse) { const s = 1 + Math.sin(time * 3 + tower.x) * 0.1; obj.scale.setScalar(s); if (obj.material) obj.material.opacity = 0.7 + Math.sin(time * 3 + tower.x) * 0.2; }
      if (obj.userData.float) obj.position.y += Math.sin(time * 2 + tower.x * 0.5) * 0.003;
      if (obj.userData.orbit) obj.rotation.y += 0.02 * obj.userData.orbit;
      if (obj.userData.spin) obj.rotation.y += 0.03;
      if (obj.userData.wing) obj.rotation.y = obj.userData.wing * (0.4 + Math.sin(time * 4) * 0.2);
    });
  });
  enemies.forEach(e => { e.mesh.traverse(obj => { if (obj.userData.spin) obj.rotation.y += 0.05; if (obj.userData.pulse) { const s = 1 + Math.sin(time * 4 + e.hp) * 0.08; obj.scale.setScalar(s); if (obj.material) obj.material.opacity = 0.08 + Math.sin(time * 4 + e.hp) * 0.05; } }); });

  if (Math.floor(time * 2) % 2 === 0) updateHUD();
  renderer.render(scene, camera);
}

function killEnemy(e) { e.alive = false; scene.remove(e.mesh); gold += e.isBoss ? 150 : e.isElite ? 40 : 12 + wave * 2; updateHUD(); }
function endGame() { gameOver = true; document.getElementById('final-wave').textContent = wave; document.getElementById('game-over').classList.remove('hidden'); }

startWaveBtn.addEventListener('click', () => { if (waveActive || gameOver) return; wave++; waveActive = true; enemiesToSpawn = 6 + wave * 3; spawnTimer = 0; startWaveBtn.disabled = true; updateHUD(); });
animate();
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
updateHUD();