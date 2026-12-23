/* === XENO SQUAD: РОСТЕР ГЕРОЕВ, КЕЙСЫ, ПРОКАЧКА И ДВИЖОК БОЯ (ЧАСТЬ 1) === */
const HERO_DB = {
    trooper: { name: "Штурмовик", icon: "🔫", rarity: "РЕДКИЙ • ЧЕЛОВЕК", rCol: "#38bdf8", desc: "Скорострельная винтовка • Ульта: Шквал огня", hp: 120, dmg: 14, rate: 0.22, range: 18, color: 0x38bdf8, isBeast: false },
    shotgun: { name: "Дробовик",  icon: "💥", rarity: "РЕДКИЙ • ЧЕЛОВЕК", rCol: "#34d399", desc: "Залп картечью вблизи • Ульта: Разрывной выстрел", hp: 150, dmg: 12, rate: 0.65, range: 11, color: 0xfacc15, isBeast: false },
    sniper:  { name: "Снайпер",   icon: "🎯", rarity: "СВЕРХРЕДКИЙ • ЧЕЛОВЕК", rCol: "#a855f7", desc: "Дальний рельсотрон • Ульта: Бронебойный луч", hp: 95, dmg: 38, rate: 0.9, range: 26, color: 0xc084fc, isBeast: false },
    pyro:    { name: "Пиро",      icon: "🔥", rarity: "ЭПИЧЕСКОЕ СУЩЕСТВО", rCol: "#f97316", desc: "Огненные шары • Ульта: Кольцо пламени вокруг", hp: 165, dmg: 22, rate: 0.35, range: 16, color: 0xff5500, isBeast: true },
    frost:   { name: "Фрост",     icon: "❄️", rarity: "ЭПИЧЕСКОЕ СУЩЕСТВО", rCol: "#38bdf8", desc: "Ледяные шипы • Ульта: Заморозка врагов вокруг", hp: 160, dmg: 20, rate: 0.35, range: 17, color: 0x7dd3fc, isBeast: true },
    zephyr:  { name: "Зефир",     icon: "🌪️", rarity: "МИФИЧЕСКОЕ СУЩЕСТВО", rCol: "#2dd4bf", desc: "Воздушные клинки • Ульта: Смерч и рывок", hp: 145, dmg: 21, rate: 0.25, range: 18, color: 0x2dd4bf, isBeast: true },
    terra:   { name: "Терра",     icon: "🌋", rarity: "МИФИЧЕСКОЕ СУЩЕСТВО", rCol: "#f59e0b", desc: "Каменные глыбы • Ульта: Землетрясение", hp: 240, dmg: 28, rate: 0.55, range: 14, color: 0xd97706, isBeast: true },
    hydra:   { name: "Гидра",     icon: "💧", rarity: "ЭПИЧЕСКОЕ СУЩЕСТВО", rCol: "#0ea5e9", desc: "Струя воды • Ульта: Цунами + лечение отряда", hp: 175, dmg: 19, rate: 0.3, range: 16, color: 0x0ea5e9, isBeast: true },
    beast:   { name: "Бист",      icon: "🐺", rarity: "ЛЕГЕНДАРНОЕ СУЩЕСТВО", rCol: "#e879f9", desc: "Удар когтями • Ульта: Призыв дикой стаи", hp: 195, dmg: 26, rate: 0.32, range: 13, color: 0xc084fc, isBeast: true },
    sky:     { name: "Скай",      icon: "🦅", rarity: "МИФИЧЕСКОЕ СУЩЕСТВО", rCol: "#fde047", desc: "Перья-клинки с неба • Ульта: Небесный удар", hp: 155, dmg: 24, rate: 0.28, range: 20, color: 0xfacc15, isBeast: true },
    phantom: { name: "Фантом",    icon: "👻", rarity: "ЛЕГЕНДАРНОЕ СУЩЕСТВО", rCol: "#818cf8", desc: "Теневые клинки • Ульта: Невидимость + крит", hp: 150, dmg: 32, rate: 0.26, range: 13, color: 0x6366f1, isBeast: true }
};
const ALL_KEYS = Object.keys(HERO_DB);

let profile = JSON.parse(localStorage.getItem("xs_profile") || "null") || {
    trophies: 0, coins: 250, gems: 80, selected: "trooper",
    unlocked: { trooper: 1, shotgun: 1 }
};

function saveProfile() {
    localStorage.setItem("xs_profile", JSON.stringify(profile));
    document.getElementById("menuTrophies").innerText = profile.trophies;
    document.getElementById("menuCoins").innerText = profile.coins;
    document.getElementById("menuGems").innerText = profile.gems;
    renderLobbyRoster();
}

function renderLobbyRoster() {
    const bar = document.getElementById("lobbyRosterBar");
    if (!bar) return;
    bar.innerHTML = ALL_KEYS.map(k => {
        const h = HERO_DB[k];
        const lvl = profile.unlocked[k] || 0;
        const cls = "hero-chip" + (profile.selected === k ? " active" : "") + (lvl === 0 ? " locked" : "");
        return `<div class="${cls}" onclick="selectHero('${k}')">${h.icon}<br>${h.name}<br><span style="font-size:9px">${lvl > 0 ? "Ур." + lvl : "🔒"}</span></div>`;
    }).join("");

    const cur = HERO_DB[profile.selected] || HERO_DB.trooper;
    const curLvl = profile.unlocked[profile.selected] || 1;
    document.getElementById("selHeroRarity").innerText = cur.rarity;
    document.getElementById("selHeroRarity").style.color = cur.rCol;
    document.getElementById("selHeroName").innerText = `${cur.icon} ${cur.name.toUpperCase()} • УР. ${curLvl}`;
    document.getElementById("selHeroDesc").innerText = cur.desc;
}

window.selectHero = function(key) {
    if (!profile.unlocked[key]) { openShopModal(); return; }
    profile.selected = key;
    saveProfile();
};

window.openHeroesModal = function() {
    const list = document.getElementById("heroesUpgradeList");
    list.innerHTML = ALL_KEYS.map(k => {
        const h = HERO_DB[k];
        const lvl = profile.unlocked[k] || 0;
        const cost = lvl * 150;
        const btn = lvl === 0
            ? `<span style="font-size:11px;color:#94a3b8">В кейсах</span>`
            : `<button class="action-pill" onclick="upgradeHero('${k}')">Улучшить (${cost} 🪙)</button>`;
        return `<div class="item-card"><div><b>${h.icon} ${h.name}</b> <span style="color:#ffcc33">${lvl > 0 ? "Ур." + lvl : "🔒"}</span><br><span style="font-size:10px;color:${h.rCol}">${h.rarity}</span></div>${btn}</div>`;
    }).join("");
    document.getElementById("heroesModal").classList.remove("hidden");
};

window.upgradeHero = function(key) {
    const lvl = profile.unlocked[key] || 0;
    const cost = lvl * 150;
    if (lvl > 0 && profile.coins >= cost) {
        profile.coins -= cost;
        profile.unlocked[key] = lvl + 1;
        saveProfile();
        openHeroesModal();
    }
};

window.openShopModal = function() {
    document.getElementById("crateResultBox").classList.add("hidden");
    document.getElementById("shopModal").classList.remove("hidden");
};
window.openPassModal = function() { document.getElementById("passModal").classList.remove("hidden"); };
window.closeAllModals = function() {
    ["heroesModal", "shopModal", "passModal"].forEach(id => document.getElementById(id).classList.add("hidden"));
};
/* === XENO SQUAD: ГАЧА-РУЛЕТКА КЕЙСОВ, СБОР ОТРЯДА И СЛИЯНИЕ В ГИГАНТОВ (ЧАСТЬ 2) === */
window.openXenoCrate = function() {
    if (profile.gems < 40) return;
    profile.gems -= 40;
    const pool = ALL_KEYS.filter(k => k !== "trooper");
    const dropKey = pool[Math.floor(Math.random() * pool.length)];
    const h = HERO_DB[dropKey];
    const isNew = !profile.unlocked[dropKey];
    profile.unlocked[dropKey] = (profile.unlocked[dropKey] || 0) + 1;
    if (isNew) profile.selected = dropKey;
    saveProfile();

    const box = document.getElementById("crateResultBox");
    box.classList.remove("hidden");
    box.innerHTML = `${isNew ? "🎉 НОВЫЙ БОЕЦ ВЫБИТ!" : "⬆️ КАРТОЧКА СИЛЫ!"}<br><span style="font-size:18px;color:#ffcc33">${h.icon} ${h.name} (Ур.${profile.unlocked[dropKey]})</span>`;
};

window.buyPack = function(gemsAdd, coinsAdd) {
    profile.gems += gemsAdd;
    profile.coins += coinsAdd;
    saveProfile();
    const box = document.getElementById("crateResultBox");
    if (box) { box.classList.remove("hidden"); box.innerHTML = `✅ ПОЛУЧЕНО: +${gemsAdd} 💎 и +${coinsAdd} 🪙!`; }
};

window.claimFreePass = function() {
    profile.coins += 400;
    saveProfile();
    closeAllModals();
};

let state = "lobby";
let matchTime = 120;
let matchGems = 0;
let ultCharge = 0;
let stealthTimer = 0;
let shakeTimer = 0;

const ARENA_WALLS = [
    { x: 0, z: 0, w: 90, h: 2 }, { x: 0, z: 88, w: 90, h: 2 },
    { x: 0, z: 0, w: 2, h: 90 }, { x: 88, z: 0, w: 2, h: 90 },
    { x: 22, z: 22, w: 8, h: 3 }, { x: 60, z: 22, w: 8, h: 3 },
    { x: 22, z: 65, w: 8, h: 3 }, { x: 60, z: 65, w: 8, h: 3 },
    { x: 34, z: 43, w: 3, h: 6 }, { x: 53, z: 43, w: 3, h: 6 }
];
const ARENA_BUSHES = [
    { x: 16, z: 45 }, { x: 74, z: 45 }, { x: 45, z: 18 }, { x: 45, z: 72 },
    { x: 28, z: 32 }, { x: 62, z: 32 }, { x: 28, z: 58 }, { x: 62, z: 58 }
];

let crates = [];
let squad = [];
let enemies = [];
let projectiles = [];
let ultWaves = [];

const joy = { active: false, id: null, sx: 0, sy: 0, dx: 0, dz: 0 };
const gameCanvas = document.getElementById("gameCanvas");
gameCanvas.addEventListener("pointerdown", e => {
    if (state !== "play" || joy.active) return;
    joy.active = true; joy.id = e.pointerId; joy.sx = e.clientX; joy.sy = e.clientY; joy.dx = 0; joy.dz = 0;
});
gameCanvas.addEventListener("pointermove", e => {
    if (!joy.active || e.pointerId !== joy.id) return;
    const vx = e.clientX - joy.sx, vy = e.clientY - joy.sy;
    const d = Math.hypot(vx, vy), maxR = 52;
    if (d > 0) { const c = Math.min(d, maxR); joy.dx = (vx / d) * (c / maxR); joy.dz = (vy / d) * (c / maxR); }
});
function stopJoy(e) { if (joy.active && e.pointerId === joy.id) { joy.active = false; joy.dx = 0; joy.dz = 0; } }
gameCanvas.addEventListener("pointerup", stopJoy);
gameCanvas.addEventListener("pointercancel", stopJoy);

function addSquadMember(typeKey, x, z) {
    const h = HERO_DB[typeKey] || HERO_DB.trooper;
    const lvl = profile.unlocked[typeKey] || 1;
    const mesh = VoidArt.createSkeletalActor(typeKey, 1);
    squad.push({
        type: typeKey, stars: 1, x, z, angle: 0,
        hp: h.hp + lvl * 15, maxHp: h.hp + lvl * 15,
        dmg: h.dmg + lvl * 3, rate: h.rate, range: h.range, color: h.color,
        cd: 0, recoil: 0, mesh
    });
    // Слияние 3 одинаковых бойцов в огромного 3-звёздочного Гиганта (Squad Busters механика!)
    const same = squad.filter(m => m.type === typeKey && m.stars === 1);
    if (same.length >= 3) {
        for (let i = 0; i < 3; i++) {
            const idx = squad.indexOf(same[i]);
            VoidArt.scene.remove(squad[idx].mesh);
            squad.splice(idx, 1);
        }
        const giantMesh = VoidArt.createSkeletalActor(typeKey, 3);
        squad.push({
            type: typeKey, stars: 3, x, z, angle: 0,
            hp: (h.hp + lvl * 15) * 3.2, maxHp: (h.hp + lvl * 15) * 3.2,
            dmg: (h.dmg + lvl * 3) * 2.6, rate: h.rate * 0.85, range: h.range + 3, color: h.color,
            cd: 0, recoil: 0, mesh: giantMesh
        });
    }
}
/* === XENO SQUAD: УЛЬТЫ ВСЕХ ГЕРОЕВ И УПРАВЛЕНИЕ МАТЧЕМ (ЧАСТЬ 3А) === */
function clearMatchEntities() {
    squad.forEach(m => VoidArt.scene.remove(m.mesh));
    enemies.forEach(e => VoidArt.scene.remove(e.mesh));
    while (VoidArt.fxGroup.children.length > 0) VoidArt.fxGroup.remove(VoidArt.fxGroup.children[0]);
    squad = []; enemies = []; projectiles = []; ultWaves = [];
}

window.startArenaMatch = function() {
    document.getElementById("mainMenu").classList.add("hidden");
    document.getElementById("endModal").classList.add("hidden");
    document.getElementById("pauseModal").classList.add("hidden");
    document.getElementById("battleHud").classList.remove("hidden");
    document.getElementById("pauseBtn").classList.remove("hidden");
    document.getElementById("ultBtn").classList.remove("hidden");

    clearMatchEntities();
    crates = [
        { x: 18, z: 18, hp: 40 }, { x: 72, z: 18, hp: 40 },
        { x: 18, z: 72, hp: 40 }, { x: 72, z: 72, hp: 40 },
        { x: 45, z: 32, hp: 50 }, { x: 45, z: 58, hp: 50 }
    ];
    VoidArt.buildArena(ARENA_WALLS, ARENA_BUSHES, crates);

    matchTime = 120; matchGems = 0; ultCharge = 0; stealthTimer = 0;
    addSquadMember(profile.selected, 45, 76);

    // Босс в центре арены + отряды соперников
    spawnEnemy("boss", 45, 45);
    ["trooper", "shotgun", "pyro", "frost"].forEach((k, idx) => {
        spawnEnemy(k, 16 + idx * 18, 14);
    });
    state = "play";
};

function spawnEnemy(typeKey, x, z) {
    const h = HERO_DB[typeKey] || HERO_DB.trooper;
    const isBoss = typeKey === "boss";
    const mesh = VoidArt.createSkeletalActor(typeKey, isBoss ? 2 : 1);
    enemies.push({
        type: typeKey, isBoss, x, z, angle: 0,
        hp: isBoss ? 900 : h.hp * 0.9, maxHp: isBoss ? 900 : h.hp * 0.9,
        dmg: isBoss ? 22 : h.dmg * 0.7, speed: isBoss ? 4.5 : 6.8,
        range: isBoss ? 14 : h.range, cd: 0, freezeTimer: 0, attackSwing: 0, mesh
    });
}

window.triggerUltimate = function() {
    if (state !== "play" || ultCharge < 100 || squad.length === 0) return;
    ultCharge = 0; shakeTimer = 0.3;
    const cap = squad[0];
    const h = HERO_DB[cap.type] || HERO_DB.trooper;
    ultWaves.push(VoidArt.spawnUltWave(cap.x, cap.z, h.color, 18));

    if (cap.type === "beast") {
        addSquadMember("beast", cap.x - 2, cap.z);
        addSquadMember("beast", cap.x + 2, cap.z);
    } else if (cap.type === "phantom") {
        stealthTimer = 4.5;
    } else if (cap.type === "hydra") {
        squad.forEach(m => m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.45));
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        const d = Math.hypot(e.x - cap.x, e.z - cap.z);
        if (d < 18) {
            e.hp -= cap.dmg * 3.5;
            if (cap.type === "frost") e.freezeTimer = 3.5;
            if (cap.type === "terra" || cap.type === "zephyr") {
                const ang = Math.atan2(e.z - cap.z, e.x - cap.x);
                e.x = Math.max(4, Math.min(86, e.x + Math.cos(ang) * 9));
                e.z = Math.max(4, Math.min(86, e.z + Math.sin(ang) * 9));
            }
        }
    }
};

window.openPauseModal = function() { if (state === "play") { state = "paused"; document.getElementById("pauseModal").classList.remove("hidden"); } };
window.resumeMatch = function() { document.getElementById("pauseModal").classList.add("hidden"); state = "play"; };
window.exitToLobby = function() {
    ["pauseModal", "endModal", "battleHud", "pauseBtn", "ultBtn"].forEach(id => document.getElementById(id).classList.add("hidden"));
    document.getElementById("mainMenu").classList.remove("hidden");
    clearMatchEntities();
    state = "lobby";
};
/* === XENO SQUAD: ИГРОВОЙ ЦИКЛ 60 FPS, СБОР КРИСТАЛЛОВ И ФИНАЛ МАТЧА (ЧАСТЬ 3Б) === */
const projGeo = new THREE.SphereGeometry(0.32, 8, 8);
let showcaseActor = null;
let showcaseKey = "";
let totalTime = 0;

function finishMatch(win) {
    state = "over";
    const trophiesGain = win ? 12 + Math.floor(matchGems / 2) : -4;
    const coinsGain = 80 + matchGems * 15;
    profile.trophies = Math.max(0, profile.trophies + trophiesGain);
    profile.coins += coinsGain;
    saveProfile();

    document.getElementById("endIcon").innerText = win ? "🏆" : "💀";
    document.getElementById("endTitle").innerText = win ? "ПОБЕДА НА АРЕНЕ!" : "ОТРЯД РАЗБИТ";
    document.getElementById("endStats").innerText = `Собрано кристаллов: ${matchGems}`;
    document.getElementById("endReward").innerText = `${trophiesGain >= 0 ? "+" : ""}${trophiesGain} 🏆 • +${coinsGain} 🪙`;
    document.getElementById("endModal").classList.remove("hidden");
}

function resolveWalls(obj, r) {
    obj.x = Math.max(2 + r, Math.min(88 - r, obj.x));
    obj.z = Math.max(2 + r, Math.min(88 - r, obj.z));
    for (const w of ARENA_WALLS) {
        const cx = Math.max(w.x, Math.min(obj.x, w.x + w.w));
        const cz = Math.max(w.z, Math.min(obj.z, w.z + w.h));
        const dx = obj.x - cx, dz = obj.z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 < r * r) {
            const d = Math.sqrt(d2) || 0.001;
            obj.x += (dx / d) * (r - d);
            obj.z += (dz / d) * (r - d);
        }
    }
}

saveProfile();
let lastTick = performance.now();

function gameLoop(now) {
    const dt = Math.min(0.05, (now - lastTick) / 1000);
    lastTick = now;
    totalTime += dt;

    if (state === "lobby") {
        if (showcaseKey !== profile.selected) {
            if (showcaseActor) VoidArt.scene.remove(showcaseActor);
            showcaseKey = profile.selected;
            showcaseActor = VoidArt.createSkeletalActor(showcaseKey, 2);
        }
        if (showcaseActor) {
            VoidArt.updateSkeletalActor(showcaseActor, 45, 45, totalTime * 0.9, 0.25, 0, 0, totalTime, 1);
            VoidArt.renderFrame(45, 47, 0, 0);
        }
    }

    if (state === "play" && squad.length > 0) {
        if (showcaseActor) { VoidArt.scene.remove(showcaseActor); showcaseActor = null; showcaseKey = ""; }
        matchTime -= dt;
        if (matchTime <= 0) { finishMatch(true); requestAnimationFrame(gameLoop); return; }
        if (stealthTimer > 0) stealthTimer -= dt;
        if (shakeTimer > 0) shakeTimer -= dt;

        const cap = squad[0];
        const moveSpeed = 11.5;
        cap.x += joy.dx * moveSpeed * dt;
        cap.z += joy.dz * moveSpeed * dt;
        resolveWalls(cap, 1.1);

        const inBush = ARENA_BUSHES.some(b => Math.hypot(cap.x - b.x, cap.z - b.z) < 2.6);
        const alpha = stealthTimer > 0 ? 0.2 : (inBush ? 0.45 : 1.0);

        for (let i = 0; i < squad.length; i++) {
            const m = squad[i];
            if (i > 0) {
                const angSlot = (i / (squad.length - 1)) * Math.PI * 2 + totalTime * 0.8;
                const tx = cap.x + Math.cos(angSlot) * 2.6;
                const tz = cap.z + Math.sin(angSlot) * 2.6;
                m.x += (tx - m.x) * Math.min(1, dt * 6);
                m.z += (tz - m.z) * Math.min(1, dt * 6);
                resolveWalls(m, 0.9);
            }

            // Поиск ближайшей цели (враг или крио-кейс)
            let target = null, bestD = m.range;
            for (const e of enemies) {
                const d = Math.hypot(e.x - m.x, e.z - m.z);
                if (d < bestD) { bestD = d; target = e; }
            }
            if (!target) {
                for (const cr of crates) {
                    const d = Math.hypot(cr.x - m.x, cr.z - m.z);
                    if (d < bestD) { bestD = d; target = cr; }
                }
            }

            const spdRatio = i === 0 ? Math.hypot(joy.dx, joy.dz) : Math.hypot(joy.dx, joy.dz) * 0.9;
            if (target) m.angle = Math.atan2(target.x - m.x, target.z - m.z);
            else if (spdRatio > 0.1) m.angle = Math.atan2(joy.dx, joy.dz);

            m.cd -= dt;
            if (m.recoil > 0) m.recoil = Math.max(0, m.recoil - dt * 6);
            if (target && m.cd <= 0) {
                m.cd = m.rate; m.recoil = 1;
                const pMesh = new THREE.Mesh(projGeo, new THREE.MeshBasicMaterial({ color: m.color }));
                pMesh.position.set(m.x, 1.3, m.z);
                VoidArt.fxGroup.add(pMesh);
                projectiles.push({
                    mesh: pMesh, fromPlayer: true, dmg: m.dmg,
                    vx: Math.sin(m.angle) * 28, vz: Math.cos(m.angle) * 28, life: 0.9
                });
            }
            VoidArt.updateSkeletalActor(m.mesh, m.x, m.z, m.angle, spdRatio, m.recoil, 0, totalTime, alpha);
        }

        // Движение и атака врагов
        for (let i = enemies.length - 1; i >= 0; i--) {
            const e = enemies[i];
            if (e.hp <= 0) {
                VoidArt.scene.remove(e.mesh);
                matchGems += e.isBoss ? 10 : 3;
                ultCharge = Math.min(100, ultCharge + 25);
                if (e.isBoss) spawnEnemy("boss", 45, 45);
                else spawnEnemy(ALL_KEYS[Math.floor(Math.random() * ALL_KEYS.length)], 14 + Math.random() * 62, 12);
                enemies.splice(i, 1);
                continue;
            }
            if (e.freezeTimer > 0) { e.freezeTimer -= dt; continue; }
            const dToCap = Math.hypot(cap.x - e.x, cap.z - e.z);
            e.angle = Math.atan2(cap.x - e.x, cap.z - e.z);
            if (alpha > 0.3 && dToCap > 2.4 && dToCap < 32) {
                e.x += Math.sin(e.angle) * e.speed * dt;
                e.z += Math.cos(e.angle) * e.speed * dt;
                resolveWalls(e, 1.1);
            }
            e.cd -= dt;
            if (alpha > 0.3 && dToCap <= 3.2 && e.cd <= 0) {
                e.cd = 1.1; e.attackSwing = 1;
                cap.hp -= e.dmg;
                if (cap.hp <= 0) {
                    VoidArt.scene.remove(cap.mesh);
                    squad.shift();
                    if (squad.length === 0) { finishMatch(false); requestAnimationFrame(gameLoop); return; }
                }
            }
            if (e.attackSwing > 0) e.attackSwing = Math.max(0, e.attackSwing - dt * 3);
            VoidArt.updateSkeletalActor(e.mesh, e.x, e.z, e.angle, 0.7, 0, e.attackSwing, totalTime, 1);
        }

        // Полет снарядов и разбивание крио-кейсов
        for (let i = projectiles.length - 1; i >= 0; i--) {
            const p = projectiles[i];
            p.mesh.position.x += p.vx * dt; p.mesh.position.z += p.vz * dt; p.life -= dt;
            let hit = false;
            for (const e of enemies) {
                if (Math.hypot(p.mesh.position.x - e.x, p.mesh.position.z - e.z) < (e.isBoss ? 2.4 : 1.4)) {
                    e.hp -= p.dmg; ultCharge = Math.min(100, ultCharge + 8); hit = true; break;
                }
            }
            if (!hit) {
                for (let c = crates.length - 1; c >= 0; c--) {
                    const cr = crates[c];
                    if (Math.hypot(p.mesh.position.x - cr.x, p.mesh.position.z - cr.z) < 1.6) {
                        cr.hp -= p.dmg; hit = true;
                        if (cr.hp <= 0) {
                            VoidArt.scene.remove(cr.mesh);
                            matchGems += 2;
                            const unlockedList = Object.keys(profile.unlocked);
                            const rndHero = unlockedList[Math.floor(Math.random() * unlockedList.length)];
                            addSquadMember(rndHero, cr.x, cr.z);
                            crates.splice(c, 1);
                        }
                        break;
                    }
                }
            }
            if (hit || p.life <= 0) { VoidArt.fxGroup.remove(p.mesh); projectiles.splice(i, 1); }
        }

        // Анимация волн Ульты
        for (let i = ultWaves.length - 1; i >= 0; i--) {
            const w = ultWaves[i];
            w.progress += dt * 2.5;
            const sc = 1 + w.progress * w.maxRadius;
            w.mesh.scale.set(sc, sc, 1);
            w.mesh.material.opacity = Math.max(0, 1 - w.progress);
            if (w.progress >= 1) { VoidArt.fxGroup.remove(w.mesh); ultWaves.splice(i, 1); }
        }

        const mStr = String(Math.floor(matchTime / 60)).padStart(2, "0");
        const sStr = String(Math.floor(matchTime % 60)).padStart(2, "0");
        document.getElementById("hudSquad").innerText = `ОТРЯД: ${squad.length} (${squad[0].stars}★)`;
        document.getElementById("hudTimer").innerText = `${mStr}:${sStr}`;
        document.getElementById("hudGemsMatch").innerText = `💎 ${matchGems}`;
        document.getElementById("hudHpBar").style.width = `${Math.max(0, (squad[0].hp / squad[0].maxHp) * 100)}%`;

        const uBtn = document.getElementById("ultBtn");
        document.getElementById("ultPct").innerText = `${Math.floor(ultCharge)}%`;
        uBtn.classList.toggle("ready", ultCharge >= 100);

        const sx = shakeTimer > 0 ? (Math.random() - 0.5) * 0.9 : 0;
        const sz = shakeTimer > 0 ? (Math.random() - 0.5) * 0.9 : 0;
        VoidArt.renderFrame(squad[0].x, squad[0].z, sx, sz);
    }

    requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);
