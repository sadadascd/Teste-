import * as THREE from 'three';

// ===================== CENA =====================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080812);
scene.fog = new THREE.Fog(0x080812, 35, 90);

const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 26, 28);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// ===================== LUZ =====================
scene.add(new THREE.AmbientLight(0x404060, 2.5));
const moon = new THREE.DirectionalLight(0x8899ff, 3);
moon.position.set(20, 35, 15);
moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048);
moon.shadow.camera.left = -40; moon.shadow.camera.right = 40;
moon.shadow.camera.top = 40; moon.shadow.camera.bottom = -40;
scene.add(moon);

const accent1 = new THREE.PointLight(0xff4488, 2, 35);
accent1.position.set(-12, 10, -12);
scene.add(accent1);
const accent2 = new THREE.PointLight(0x4488ff, 2, 35);
accent2.position.set(12, 10, 12);
scene.add(accent2);

// ===================== MAPA =====================
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(55, 55),
  new THREE.MeshStandardMaterial({ color: 0x12121f, roughness: 0.95 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Caminho em S
const waypoints = [
  new THREE.Vector3(-22, 0, -22),
  new THREE.Vector3(-22, 0, 0),
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(0, 0, 22),
  new THREE.Vector3(22, 0, 22),
];

const pathMat = new THREE.MeshStandardMaterial({ color: 0x1e1e35, emissive: 0x0a0a15 });
for (let i = 0; i < waypoints.length - 1; i++) {
  const a = waypoints[i], b = waypoints[i + 1];
  const dx = b.x - a.x, dz = b.z - a.z;
  const len = Math.sqrt(dx * dx + dz * dz);
  const seg = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.08, len + 3.5), pathMat);
  seg.position.set((a.x + b.x) / 2, 0.04, (a.z + b.z) / 2);
  seg.rotation.y = Math.atan2(dx, dz);
  seg.receiveShadow = true;
  scene.add(seg);
}

const gridHelper = new THREE.GridHelper(55, 28, 0x222240, 0x15152a);
gridHelper.position.y = 0.01;
scene.add(gridHelper);

// ===================== ELEMENTOS (sistema ASTD) =====================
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

// ===================== SPOTS =====================
const spotPositions = [
  [-15, -15], [-15, -8], [-15, 8], [-15, 15],
  [-8, -8], [-8, 8],
  [8, -15], [8, 8], [8, 15],
  [15, -8], [15, 8], [15, 15],
  [-8, 15], [-8, -15],
];

const spotMeshes = [];
spotPositions.forEach(([x, z]) => {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.2, 28),
    new THREE.MeshBasicMaterial({ color: 0x4488ff, side: THREE.DoubleSide, transparent: true, opacity: 0.25 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, 0.05, z);
  scene.add(ring);
  spotMeshes.push(ring);
});

// ===================== DEFINIÇÃO DAS UNIDADES =====================
// Baseado em Anime Vanguards (atributos: dano, SPA, alcance) e ASTD (elementos, farm)
const UNIT_TYPES = {
  warrior: {
    name: 'Guerreiro', cost: 100, baseUpgradeCost: 80,
    range: 3.5, damage: 12, spa: 0.9, color: 0x44aaff, element: 'wind',
    description: 'DPS barato, evolução custo-benefício',
    upgrades: [
      { damage: 25, range: 4, spa: 0.8, cost: 80 },
      { damage: 50, range: 4.5, spa: 0.7, cost: 180 },
    ],
  },
  mage: {
    name: 'Mago', cost: 250, baseUpgradeCost: 200,
    range: 5, damage: 30, spa: 1.5, color: 0xff44aa, element: 'fire', aoe: 1.5,
    description: 'Dano em área, bom contra grupos',
    upgrades: [
      { damage: 60, range: 5.5, spa: 1.3, aoe: 1.8, cost: 200 },
      { damage: 120, range: 6, spa: 1.1, aoe: 2.2, cost: 450 },
    ],
  },
  sniper: {
    name: 'Atirador', cost: 400, baseUpgradeCost: 300,
    range: 10, damage: 60, spa: 2.2, color: 0xffaa00, element: 'light',
    description: 'Alcance enorme, ótimo contra boss',
    upgrades: [
      { damage: 120, range: 11, spa: 2.0, cost: 300 },
      { damage: 250, range: 12, spa: 1.8, cost: 700 },
    ],
  },
  farmer: {
    name: 'Fazendeiro', cost: 200, baseUpgradeCost: 150,
    range: 0, damage: 0, spa: 5, color: 0x88ff44, element: null, isFarmer: true,
    goldPerTick: 25,
    description: 'Gera ouro passivamente (farm unit)',
    upgrades: [
      { goldPerTick: 50, spa: 4.5, cost: 150 },
      { goldPerTick: 100, spa: 4, cost: 350 },
    ],
  },
  support: {
    name: 'Suporte', cost: 350, baseUpgradeCost: 280,
    range: 4.5, damage: 0, spa: 1, color: 0xffff88, element: 'light', isSupport: true,
    buffDamage: 0.3, buffSpa: 0.15,
    description: 'Buffa dano e velocidade de aliados próximos',
    upgrades: [
      { buffDamage: 0.5, buffSpa: 0.25, range: 5, cost: 280 },
      { buffDamage: 0.8, buffSpa: 0.4, range: 6, cost: 600 },
    ],
  },
  frost: {
    name: 'Gélido', cost: 300, baseUpgradeCost: 240,
    range: 5, damage: 15, spa: 1.2, color: 0x88ddff, element: 'ice', slow: 0.5, slowDuration: 1.5,
    description: 'Congela e desacelera inimigos',
    upgrades: [
      { damage: 35, slow: 0.6, slowDuration: 2, range: 5.5, cost: 240 },
      { damage: 70, slow: 0.75, slowDuration: 2.5, range: 6, cost: 520 },
    ],
  },
  berserker: {
    name: 'Berserker', cost: 500, baseUpgradeCost: 400,
    range: 2.8, damage: 45, spa: 0.5, color: 0xff3333, element: 'dark',
    description: 'DPS altíssimo, alcance muito curto',
    upgrades: [
      { damage: 100, range: 3.2, spa: 0.4, cost: 400 },
      { damage: 220, range: 3.5, spa: 0.3, cost: 900 },
    ],
  },
  dragon: {
    name: 'Dragão', cost: 800, baseUpgradeCost: 600,
    range: 6, damage: 80, spa: 2, color: 0xff8800, element: 'fire', aoe: 3,
    description: 'Dano massivo em área, muito caro',
    upgrades: [
      { damage: 180, range: 7, aoe: 3.5, cost: 600 },
      { damage: 400, range: 8, aoe: 4, cost: 1400 },
    ],
  },
};

// ===================== ESTADO =====================
let gold = 800;
let lives = 15;
let wave = 0;
let waveActive = false;
let enemiesToSpawn = 0;
let spawnTimer = 0;
let gameOver = false;
let selectedType = null;
let selectedTower = null;

const towers = [];
const enemies = [];
const projectiles = [];

// ===================== HUD =====================
const goldEl = document.getElementById('gold');
const livesEl = document.getElementById('lives');
const waveEl = document.getElementById('wave');
const waveStatusEl = document.getElementById('wave-status');
const startWaveBtn = document.getElementById('start-wave');
const selectedInfo = document.getElementById('selected-info');
const selectedName = document.getElementById('selected-name');
const selectedStats = document.getElementById('selected-stats');
const upgradeBtn = document.getElementById('upgrade-btn');
const sellBtn = document.getElementById('sell-btn');

function updateHUD() {
  goldEl.textContent = gold;
  livesEl.textContent = lives;
  waveEl.textContent = wave;
  waveStatusEl.textContent = waveActive ? '⚔️ Em andamento' : '⏸️ Prepare-se';
  
  document.querySelectorAll('.unit-btn').forEach(btn => {
    const type = btn.dataset.type;
    const cfg = UNIT_TYPES[type];
    if (gold < cfg.cost) btn.classList.add('disabled');
    else btn.classList.remove('disabled');
  });
  
  if (selectedTower) updateSelectedInfo();
  else selectedInfo.classList.add('hidden');
}

// ===================== SELEÇÃO DE UNIDADE =====================
document.querySelectorAll('.unit-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const type = btn.dataset.type;
    if (gold < UNIT_TYPES[type].cost) return;
    selectedType = type;
    selectedTower = null;
    document.querySelectorAll('.unit-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedInfo.classList.add('hidden');
  });
});

// ===================== RAYCASTER =====================
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener('click', (e) => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);

  // Primeiro tenta selecionar uma torre existente
  const towerMeshes = towers.map(t => t.mesh);
  const towerHits = raycaster.intersectObjects(towerMeshes);
  if (towerHits.length > 0) {
    const hitMesh = towerHits[0].object;
    selectedTower = towers.find(t => t.mesh === hitMesh);
    selectedType = null;
    document.querySelectorAll('.unit-btn').forEach(b => b.classList.remove('selected'));
    updateSelectedInfo();
    return;
  }

  // Se tem tipo selecionado, tenta colocar
  if (!selectedType) {
    selectedTower = null;
    selectedInfo.classList.add('hidden');
    return;
  }

  const spotHits = raycaster.intersectObjects(spotMeshes);
  if (spotHits.length === 0) return;

  const ring = spotHits[0].object;
  const x = ring.position.x, z = ring.position.z;
  if (towers.some(t => Math.abs(t.x - x) < 0.1 && Math.abs(t.z - z) < 0.1)) return;

  const cfg = UNIT_TYPES[selectedType];
  if (gold < cfg.cost) return;

  createTower(x, z, selectedType);
  gold -= cfg.cost;
  selectedType = null;
  document.querySelectorAll('.unit-btn').forEach(b => b.classList.remove('selected'));
  updateHUD();
});

function createTower(x, z, type) {
  const cfg = UNIT_TYPES[type];
  const group = new THREE.Group();
  
  // Corpo
  const bodyMat = new THREE.MeshStandardMaterial({ color: cfg.color, emissive: cfg.color, emissiveIntensity: 0.25 });
  let bodyGeo;
  if (type === 'dragon') bodyGeo = new THREE.ConeGeometry(0.7, 1.8, 6);
  else if (type === 'farmer') bodyGeo = new THREE.BoxGeometry(0.9, 1.2, 0.9);
  else if (type === 'support') bodyGeo = new THREE.OctahedronGeometry(0.6);
  else if (type === 'frost') bodyGeo = new THREE.IcosahedronGeometry(0.6);
  else if (type === 'berserker') bodyGeo = new THREE.DodecahedronGeometry(0.65);
  else bodyGeo = new THREE.CylinderGeometry(0.45, 0.55, 1.5, 8);
  
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.75;
  body.castShadow = true;
  group.add(body);

  // Detalhe superior (indicador de elemento)
  if (cfg.element) {
    const elColor = ELEMENTS[cfg.element].color;
    const gem = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 8, 8),
      new THREE.MeshStandardMaterial({ color: elColor, emissive: elColor, emissiveIntensity: 1 })
    );
    gem.position.y = 1.6;
    group.add(gem);
  }

  group.position.set(x, 0, z);
  scene.add(group);

  const rangeRing = new THREE.Mesh(
    new THREE.RingGeometry(cfg.range - 0.12, cfg.range, 48),
    new THREE.MeshBasicMaterial({ color: cfg.color, side: THREE.DoubleSide, transparent: true, opacity: 0.08 })
  );
  rangeRing.rotation.x = -Math.PI / 2;
  rangeRing.position.set(x, 0.07, z);
  scene.add(rangeRing);

  const tower = {
    mesh: group, body, x, z, type,
    level: 0, // 0, 1, 2
    range: cfg.range, damage: cfg.damage, spa: cfg.spa,
    color: cfg.color, element: cfg.element,
    aoe: cfg.aoe || 0, slow: cfg.slow || 0, slowDuration: cfg.slowDuration || 0,
    isFarmer: cfg.isFarmer || false, goldPerTick: cfg.goldPerTick || 0,
    isSupport: cfg.isSupport || false, buffDamage: cfg.buffDamage || 0, buffSpa: cfg.buffSpa || 0,
    cooldownLeft: 0, rangeRing,
    totalSpent: cfg.cost,
  };

  towers.push(tower);
  return tower;
}

// ===================== INFO DA TORRE SELECIONADA =====================
function updateSelectedInfo() {
  if (!selectedTower) { selectedInfo.classList.add('hidden'); return; }
  const t = selectedTower;
  const cfg = UNIT_TYPES[t.type];
  selectedInfo.classList.remove('hidden');
  selectedName.textContent = `${cfg.name} (Nv.${t.level + 1})`;
  
  let stats = `Dano: ${t.damage}\nAlcance: ${t.range.toFixed(1)}\nSPA: ${t.spa.toFixed(2)}s`;
  if (t.aoe) stats += `\nÁrea: ${t.aoe}`;
  if (t.slow) stats += `\nLentidão: ${(t.slow * 100).toFixed(0)}%`;
  if (t.isFarmer) stats += `\nOuro/5s: ${t.goldPerTick}`;
  if (t.isSupport) stats += `\nBuff Dano: +${(t.buffDamage * 100).toFixed(0)}%\nBuff Vel: +${(t.buffSpa * 100).toFixed(0)}%`;
  if (t.element) stats += `\nElemento: ${ELEMENTS[t.element].name}`;
  selectedStats.textContent = stats;

  const nextUpgrade = cfg.upgrades[t.level];
  if (nextUpgrade) {
    upgradeBtn.textContent = `⬆ Evoluir (${nextUpgrade.cost}💰)`;
    upgradeBtn.disabled = gold < nextUpgrade.cost;
    upgradeBtn.style.display = 'block';
  } else {
    upgradeBtn.textContent = '✦ Nível Máximo';
    upgradeBtn.disabled = true;
  }

  const sellValue = Math.floor(t.totalSpent * 0.6);
  sellBtn.textContent = `💰 Vender (+${sellValue}💰)`;
}

upgradeBtn.addEventListener('click', () => {
  if (!selectedTower) return;
  const t = selectedTower;
  const cfg = UNIT_TYPES[t.type];
  const up = cfg.upgrades[t.level];
  if (!up || gold < up.cost) return;

  gold -= up.cost;
  t.totalSpent += up.cost;
  t.level++;

  if (up.damage !== undefined) t.damage = up.damage;
  if (up.range !== undefined) t.range = up.range;
  if (up.spa !== undefined) t.spa = up.spa;
  if (up.aoe !== undefined) t.aoe = up.aoe;
  if (up.slow !== undefined) t.slow = up.slow;
  if (up.slowDuration !== undefined) t.slowDuration = up.slowDuration;
  if (up.goldPerTick !== undefined) t.goldPerTick = up.goldPerTick;
  if (up.buffDamage !== undefined) t.buffDamage = up.buffDamage;
  if (up.buffSpa !== undefined) t.buffSpa = up.buffSpa;

  // Atualiza anel de alcance
  scene.remove(t.rangeRing);
  t.rangeRing = new THREE.Mesh(
    new THREE.RingGeometry(t.range - 0.12, t.range, 48),
    new THREE.MeshBasicMaterial({ color: t.color, side: THREE.DoubleSide, transparent: true, opacity: 0.08 })
  );
  t.rangeRing.rotation.x = -Math.PI / 2;
  t.rangeRing.position.set(t.x, 0.07, t.z);
  scene.add(t.rangeRing);

  // Aumenta o modelo visualmente
  t.body.scale.setScalar(1 + t.level * 0.15);
  t.body.position.y = 0.75 * (1 + t.level * 0.15);

  updateHUD();
});

sellBtn.addEventListener('click', () => {
  if (!selectedTower) return;
  const t = selectedTower;
  const sellValue = Math.floor(t.totalSpent * 0.6);
  gold += sellValue;
  scene.remove(t.mesh);
  scene.remove(t.rangeRing);
  towers.splice(towers.indexOf(t), 1);
  selectedTower = null;
  updateHUD();
});

// ===================== INIMIGOS =====================
const ENEMY_ELEMENTS = ['fire', 'ice', 'wind', 'dark', 'light'];

function spawnEnemy(waveNum, isElite = false, isBoss = false) {
  const mult = isBoss ? 8 : isElite ? 3 : 1;
  const hp = (35 + waveNum * 25) * mult;
  const speed = (1.8 + Math.min(waveNum * 0.06, 1.2)) * (isBoss ? 0.6 : isElite ? 0.8 : 1);
  const element = isBoss ? 'dark' : isElite ? 'fire' : ENEMY_ELEMENTS[Math.floor(Math.random() * ENEMY_ELEMENTS.length)];
  const color = isBoss ? 0xff0000 : isElite ? 0xff6600 : 0xaa44ff;

  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5 });
  let geo;
  if (isBoss) geo = new THREE.IcosahedronGeometry(0.9, 1);
  else if (isElite) geo = new THREE.OctahedronGeometry(0.7);
  else geo = new THREE.SphereGeometry(0.5, 10, 10);

  const body = new THREE.Mesh(geo, bodyMat);
  body.castShadow = true;
  group.add(body);

  // Indicador de elemento
  if (!isBoss) {
    const elColor = ELEMENTS[element].color;
    const gem = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 6, 6),
      new THREE.MeshStandardMaterial({ color: elColor, emissive: elColor, emissiveIntensity: 1 })
    );
    gem.position.y = 0.7;
    group.add(gem);
  }

  group.position.copy(waypoints[0]);
  group.position.y = isBoss ? 1 : 0.6;
  scene.add(group);

  enemies.push({
    mesh: group, hp, maxHp: hp, speed,
    baseSpeed: speed, element,
    waypointIdx: 1, alive: true,
    isElite, isBoss,
    slowUntil: 0, slowFactor: 0,
  });
}

// ===================== PROJÉTEIS =====================
function fireProjectile(from, target, damage, color, element, aoe = 0, slow = 0, slowDuration = 0) {
  const geo = new THREE.SphereGeometry(aoe > 0 ? 0.28 : 0.15, 6, 6);
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.5 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(from);
  scene.add(mesh);
  projectiles.push({ mesh, target, damage, color, speed: 20, aoe, element, slow, slowDuration });
}

// ===================== LOOP =====================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  if (gameOver) { renderer.render(scene, camera); return; }

  const dt = Math.min(clock.getDelta(), 0.05);
  const now = performance.now() / 1000;

  // Spawn de inimigos
  if (waveActive && enemiesToSpawn > 0) {
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      const remaining = enemiesToSpawn;
      if (wave % 5 === 0 && remaining === 1) spawnEnemy(wave, false, true);
      else if (wave >= 3 && remaining % 4 === 0) spawnEnemy(wave, true);
      else spawnEnemy(wave);
      enemiesToSpawn--;
      spawnTimer = 0.5;
    }
  }

  // Fim da onda
  if (waveActive && enemiesToSpawn === 0 && enemies.filter(e => e.alive).length === 0) {
    waveActive = false;
    startWaveBtn.disabled = false;
    gold += 60 + wave * 20;
    updateHUD();
  }

  // Movimento dos inimigos
  enemies.forEach(e => {
    if (!e.alive) return;
    const target = waypoints[e.waypointIdx];
    if (!target) {
      e.alive = false;
      scene.remove(e.mesh);
      lives -= e.isBoss ? 5 : e.isElite ? 2 : 1;
      updateHUD();
      if (lives <= 0) endGame();
      return;
    }

    let spd = e.speed;
    if (now < e.slowUntil) spd *= (1 - e.slowFactor);

    const dir = new THREE.Vector3().subVectors(target, e.mesh.position);
    dir.y = 0;
    const dist = dir.length();
    if (dist < 0.35) {
      e.waypointIdx++;
    } else {
      dir.normalize();
      e.mesh.position.addScaledVector(dir, spd * dt);
    }
  });

  // Ataque e habilidades das torres
  towers.forEach(t => {
    // Fazendeiro: gera ouro
    if (t.isFarmer) {
      t.cooldownLeft -= dt;
      if (t.cooldownLeft <= 0) {
        t.cooldownLeft = t.spa;
        gold += t.goldPerTick;
        updateHUD();
      }
      return;
    }

    // Suporte: buffa torres próximas (aplicado no cálculo de dano)
    // (o buff é aplicado dinamicamente abaixo no cálculo de dano das torres)

    if (t.damage <= 0) return;

    t.cooldownLeft -= dt;
    if (t.cooldownLeft > 0) return;

    // Encontra alvo (prioriza o mais próximo da base)
    let bestTarget = null, bestProgress = -1;
    enemies.forEach(e => {
      if (!e.alive) return;
      const d = new THREE.Vector2(e.mesh.position.x - t.x, e.mesh.position.z - t.z).length();
      if (d <= t.range) {
        const progress = e.waypointIdx * 100 - new THREE.Vector2(e.mesh.position.x - waypoints[e.waypointIdx - 1].x, e.mesh.position.z - waypoints[e.waypointIdx - 1].z).length();
        if (progress > bestProgress) { bestProgress = progress; bestTarget = e; }
      }
    });

    if (bestTarget) {
      t.cooldownLeft = t.spa;
      
      // Calcula buff de suporte
      let dmgMult = 1;
      towers.forEach(s => {
        if (!s.isSupport || s === t) return;
        const d = new THREE.Vector2(s.x - t.x, s.z - t.z).length();
        if (d <= s.range) dmgMult += s.buffDamage;
      });

      // Multiplicador elemental
      const elMult = getElementMultiplier(t.element, bestTarget.element);
      const finalDmg = t.damage * dmgMult * elMult;

      fireProjectile(
        new THREE.Vector3(t.x, 1.2, t.z),
        bestTarget,
        finalDmg,
        t.color,
        t.element,
        t.aoe,
        t.slow,
        t.slowDuration
      );
    }
  });

  // Projéteis
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    if (!p.target.alive) { scene.remove(p.mesh); projectiles.splice(i, 1); continue; }

    const dir = new THREE.Vector3().subVectors(p.target.mesh.position, p.mesh.position);
    const dist = dir.length();
    if (dist < 0.7) {
      // Impacto
      if (p.aoe > 0) {
        // Dano em área
        enemies.forEach(e => {
          if (!e.alive) return;
          const d = new THREE.Vector2(e.mesh.position.x - p.target.mesh.position.x, e.mesh.position.z - p.target.mesh.position.z).length();
          if (d <= p.aoe) {
            const elMult = getElementMultiplier(p.element, e.element);
            e.hp -= p.damage * elMult;
            if (p.slow > 0) {
              e.slowUntil = performance.now() / 1000 + p.slowDuration;
              e.slowFactor = p.slow;
            }
            if (e.hp <= 0) killEnemy(e);
          }
        });
      } else {
        const elMult = getElementMultiplier(p.element, p.target.element);
        p.target.hp -= p.damage * elMult;
        if (p.slow > 0) {
          p.target.slowUntil = performance.now() / 1000 + p.slowDuration;
          p.target.slowFactor = p.slow;
        }
        if (p.target.hp <= 0) killEnemy(p.target);
      }
      scene.remove(p.mesh);
      projectiles.splice(i, 1);
    } else {
      dir.normalize();
      p.mesh.position.addScaledVector(dir, p.speed * dt);
    }
  }

  // Limpa mortos
  for (let i = enemies.length - 1; i >= 0; i--) {
    if (!enemies[i].alive) enemies.splice(i, 1);
  }

  // Atualiza HUD periodicamente
  if (Math.floor(now * 2) % 2 === 0) updateHUD();

  renderer.render(scene, camera);
}

function killEnemy(e) {
  e.alive = false;
  scene.remove(e.mesh);
  const reward = e.isBoss ? 150 : e.isElite ? 40 : 12 + wave * 2;
  gold += reward;
  updateHUD();
}

function endGame() {
  gameOver = true;
  document.getElementById('final-wave').textContent = wave;
  document.getElementById('game-over').classList.remove('hidden');
}

// ===================== INICIAR ONDA =====================
startWaveBtn.addEventListener('click', () => {
  if (waveActive || gameOver) return;
  wave++;
  waveActive = true;
  enemiesToSpawn = 6 + wave * 3;
  spawnTimer = 0;
  startWaveBtn.disabled = true;
  updateHUD();
});

animate();

// ===================== RESPONSIVO =====================
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

updateHUD();