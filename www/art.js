/* === XENO SQUAD: 3D-АРЕНА И СКЕЛЕТНЫЕ 3D-ПЕРСОНАЖИ НА 360° (ЧАСТЬ 1) === */
window.VoidArt = (function() {
    const canvas = document.getElementById("gameCanvas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09111e);
    scene.fog = new THREE.FogExp2(0x09111e, 0.007);

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 1, 300);
    camera.position.set(0, 44, 38);

    window.addEventListener("resize", () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.25);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(30, 65, 35);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    const dCam = 48;
    dirLight.shadow.camera.left = -dCam; dirLight.shadow.camera.right = dCam;
    dirLight.shadow.camera.top = dCam; dirLight.shadow.camera.bottom = -dCam;
    scene.add(dirLight); scene.add(dirLight.target);

    const arenaGroup = new THREE.Group();
    const fxGroup = new THREE.Group();
    scene.add(arenaGroup);
    scene.add(fxGroup);

    function makeArenaFloorTex() {
        const c = document.createElement("canvas");
        c.width = 256; c.height = 256;
        const g = c.getContext("2d");
        g.fillStyle = "#162235"; g.fillRect(0, 0, 256, 256);
        g.fillStyle = "#1c2b42"; g.fillRect(4, 4, 120, 120); g.fillRect(132, 132, 120, 120);
        g.strokeStyle = "#0f172a"; g.lineWidth = 4;
        g.strokeRect(2, 2, 124, 124); g.strokeRect(130, 2, 124, 124);
        g.strokeRect(2, 130, 124, 124); g.strokeRect(130, 130, 124, 124);
        g.fillStyle = "rgba(0, 240, 255, 0.12)";
        g.fillRect(124, 0, 8, 256); g.fillRect(0, 124, 256, 8);
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(14, 14);
        return tex;
    }

    function buildArena(walls, bushes, crates) {
        while (arenaGroup.children.length > 0) arenaGroup.remove(arenaGroup.children[0]);

        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(90, 90),
            new THREE.MeshStandardMaterial({ map: makeArenaFloorTex(), roughness: 0.7, metalness: 0.2 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(45, 0, 45);
        floor.receiveShadow = true;
        arenaGroup.add(floor);

        const ring = new THREE.Mesh(
            new THREE.RingGeometry(4.2, 5.2, 32),
            new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2; ring.position.set(45, 0.05, 45);
        arenaGroup.add(ring);

        const wallMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.6 });
        const trimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 });
        for (const w of walls) {
            const g = new THREE.Group();
            g.position.set(w.x + w.w / 2, 0, w.z + w.h / 2);
            const box = new THREE.Mesh(new THREE.BoxGeometry(w.w, 3.6, w.h), wallMat);
            box.position.y = 1.8; box.castShadow = true; box.receiveShadow = true;
            const cap = new THREE.Mesh(new THREE.BoxGeometry(w.w + 0.25, 0.45, w.h + 0.25), trimMat);
            cap.position.y = 3.7;
            g.add(box, cap);
            arenaGroup.add(g);
        }

        const bushMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.8, transparent: true, opacity: 0.85 });
        for (const b of bushes) {
            const bg = new THREE.Group();
            bg.position.set(b.x, 0, b.z);
            for (let i = 0; i < 3; i++) {
                const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3 - i * 0.2, 0), bushMat);
                tuft.position.set((i - 1) * 0.7, 0.9 + (i % 2) * 0.3, (i % 2) * 0.5);
                tuft.castShadow = true;
                bg.add(tuft);
            }
            arenaGroup.add(bg);
        }

        const crateMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.5, roughness: 0.3 });
        for (const cr of crates) {
            const cg = new THREE.Group();
            cg.position.set(cr.x, 0, cr.z);
            const box = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 2.2), crateMat);
            box.position.y = 1.1; box.castShadow = true;
            const band = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.4, 2.35), trimMat);
            band.position.y = 1.1;
            cg.add(box, band);
            cr.mesh = cg;
            arenaGroup.add(cg);
        }
    }
    const HERO_STYLES = {
        trooper: { body: 0x3b82f6, trim: 0x00f0ff, eye: 0x38bdf8, weapon: "rifle", scale: 1.0 },
        shotgun: { body: 0x10b981, trim: 0xfacc15, eye: 0x34d399, weapon: "shotgun", scale: 1.05 },
        sniper:  { body: 0x6366f1, trim: 0xc084fc, eye: 0xa855f7, weapon: "sniper", scale: 0.98 },
        pyro:    { body: 0xdc2626, trim: 0xf97316, eye: 0xfde047, aura: 0xff5500, crown: "flame", scale: 1.15 },
        frost:   { body: 0x0284c7, trim: 0x7dd3fc, eye: 0xe0f2fe, aura: 0x38bdf8, crown: "ice", scale: 1.15 },
        zephyr:  { body: 0x14b8a6, trim: 0x99f6e4, eye: 0xffffff, aura: 0x2dd4bf, wings: true, scale: 1.12 },
        terra:   { body: 0x78350f, trim: 0xd97706, eye: 0xfbbf24, aura: 0xb45309, bulky: true, scale: 1.28 },
        hydra:   { body: 0x1d4ed8, trim: 0x38bdf8, eye: 0x00f0ff, aura: 0x0ea5e9, tail: true, scale: 1.15 },
        beast:   { body: 0x581c87, trim: 0xc084fc, eye: 0xf43f5e, aura: 0xa855f7, tail: true, horns: true, scale: 1.2 },
        sky:     { body: 0xeab308, trim: 0xfef08a, eye: 0xffffff, aura: 0xfacc15, wings: true, flying: true, scale: 1.12 },
        phantom: { body: 0x1e1b4b, trim: 0x818cf8, eye: 0xc084fc, aura: 0x6366f1, ghost: true, scale: 1.1 },
        boss:    { body: 0x881337, trim: 0xf43f5e, eye: 0xfacc15, aura: 0xff1e42, bulky: true, horns: true, tail: true, scale: 1.85 }
    };

    function createSkeletalActor(typeKey, starLevel) {
        const cfg = HERO_STYLES[typeKey] || HERO_STYLES.trooper;
        const sc = cfg.scale * (1 + (starLevel - 1) * 0.18);
        const root = new THREE.Group();
        root.scale.set(sc, sc, sc);

        const shadow = new THREE.Mesh(
            new THREE.CircleGeometry(0.95, 16),
            new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45 })
        );
        shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.04;
        root.add(shadow);

        const bodyMat = new THREE.MeshStandardMaterial({
            color: cfg.body, roughness: 0.4, metalness: 0.45,
            transparent: !!cfg.ghost, opacity: cfg.ghost ? 0.72 : 1.0
        });
        const trimMat = new THREE.MeshStandardMaterial({
            color: cfg.trim, emissive: cfg.trim, emissiveIntensity: 0.35, roughness: 0.3
        });
        const eyeMat = new THREE.MeshBasicMaterial({ color: cfg.eye });

        const hips = new THREE.Group();
        hips.position.y = 1.05;
        root.add(hips);

        function makeLeg(sideX) {
            const hipJoint = new THREE.Group();
            hipJoint.position.set(sideX, 0, 0);
            const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.55, 0.32), bodyMat);
            thigh.position.y = -0.25; thigh.castShadow = true;
            const kneeJoint = new THREE.Group();
            kneeJoint.position.y = -0.5;
            const shin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, 0.3), trimMat);
            shin.position.y = -0.25; shin.castShadow = true;
            kneeJoint.add(shin);
            hipJoint.add(thigh, kneeJoint);
            hips.add(hipJoint);
            return { hipJoint, kneeJoint };
        }
        const leftLeg = makeLeg(-0.28);
        const rightLeg = makeLeg(0.28);

        const torso = new THREE.Group();
        torso.position.y = 0.1;
        const wTorso = cfg.bulky ? 1.15 : 0.85;
        const chest = new THREE.Mesh(new THREE.BoxGeometry(wTorso, 0.95, 0.55), bodyMat);
        chest.position.y = 0.48; chest.castShadow = true;
        const pack = new THREE.Mesh(new THREE.BoxGeometry(wTorso * 0.7, 0.65, 0.3), trimMat);
        pack.position.set(0, 0.5, -0.35);
        torso.add(chest, pack);
        hips.add(torso);

        const head = new THREE.Group();
        head.position.y = 1.02;
        const skull = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.58, 0.62), bodyMat);
        skull.position.y = 0.29; skull.castShadow = true;
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.18, 0.12), eyeMat);
        visor.position.set(0, 0.32, 0.28);
        head.add(skull, visor);

        if (cfg.horns) {
            [-0.28, 0.28].forEach(hx => {
                const horn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.45, 6), trimMat);
                horn.position.set(hx, 0.68, 0.1); horn.rotation.x = 0.35;
                head.add(horn);
            });
        }
        if (cfg.crown === "flame" || cfg.crown === "ice") {
            const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), trimMat);
            crest.position.set(0, 0.72, 0);
            head.add(crest);
        }
        torso.add(head);

        const rightArm = new THREE.Group();
        rightArm.position.set(wTorso * 0.58, 0.78, 0);
        const armMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.72, 0.26), bodyMat);
        armMeshR.position.set(0, -0.2, 0.2); armMeshR.rotation.x = -Math.PI / 2.3;
        rightArm.add(armMeshR);

        const gun = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, cfg.weapon === "sniper" ? 1.35 : 0.9), trimMat);
        gun.position.set(0, -0.18, 0.65);
        rightArm.add(gun);

        const leftArm = new THREE.Group();
        leftArm.position.set(-wTorso * 0.58, 0.78, 0);
        const armMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.72, 0.26), bodyMat);
        armMeshL.position.set(0, -0.25, 0.1); armMeshL.rotation.x = -0.4;
        leftArm.add(armMeshL);
        torso.add(rightArm, leftArm);

        let leftWing = null, rightWing = null;
        if (cfg.wings) {
            const wingMat = new THREE.MeshStandardMaterial({ color: cfg.trim, emissive: cfg.trim, emissiveIntensity: 0.4, side: THREE.DoubleSide });
            leftWing = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.65), wingMat);
            leftWing.position.set(-0.85, 0.65, -0.25);
            rightWing = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.65), wingMat);
            rightWing.position.set(0.85, 0.65, -0.25);
            torso.add(leftWing, rightWing);
        }

        const tailSegs = [];
        if (cfg.tail) {
            let parent = hips;
            for (let s = 0; s < 4; s++) {
                const seg = new THREE.Group();
                seg.position.set(0, s === 0 ? 0.1 : 0, -0.38);
                const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.24 - s * 0.04, 0.24 - s * 0.04, 0.45), trimMat);
                mesh.position.z = -0.2;
                seg.add(mesh);
                parent.add(seg);
                tailSegs.push(seg);
                parent = seg;
            }
        }

        let auraRing = null;
        if (cfg.aura) {
            auraRing = new THREE.Mesh(
                new THREE.RingGeometry(0.75, 0.98, 24),
                new THREE.MeshBasicMaterial({ color: cfg.aura, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
            );
            auraRing.rotation.x = -Math.PI / 2; auraRing.position.y = 0.06;
            root.add(auraRing);
        }

        root.userData = {
            cfg, hips, torso, head, leftLeg, rightLeg, rightArm, leftArm,
            leftWing, rightWing, tailSegs, auraRing, chestMat: bodyMat
        };
        scene.add(root);
        return root;
    }

    function updateSkeletalActor(root, x, z, angleY, speedRatio, recoil, attackSwing, time, stealthAlpha) {
        root.position.set(x, 0, z);
        root.rotation.y = angleY;
        const u = root.userData;

        if (stealthAlpha !== undefined) {
            u.chestMat.transparent = true;
            u.chestMat.opacity = stealthAlpha;
        }

        const flyY = u.cfg.flying ? 1.1 + Math.sin(time * 5 + x) * 0.25 : 0;
        const runCycle = time * 11;
        const amp = Math.min(1, speedRatio);

        u.hips.position.y = 1.05 + flyY + (amp > 0.1 ? Math.abs(Math.sin(runCycle)) * 0.12 : 0);
        u.torso.rotation.x = amp * 0.18 + attackSwing * 0.35;

        const swingL = Math.sin(runCycle) * 0.75 * amp;
        const swingR = Math.sin(runCycle + Math.PI) * 0.75 * amp;
        u.leftLeg.hipJoint.rotation.x = swingL;
        u.leftLeg.kneeJoint.rotation.x = swingL < 0 ? -swingL * 0.85 : 0.1;
        u.rightLeg.hipJoint.rotation.x = swingR;
        u.rightLeg.kneeJoint.rotation.x = swingR < 0 ? -swingR * 0.85 : 0.1;

        u.rightArm.rotation.x = -recoil * 0.45 - attackSwing * 0.8;
        u.leftArm.rotation.x = swingR * 0.4;

        if (u.leftWing && u.rightWing) {
            const flap = Math.sin(time * 10) * 0.55;
            u.leftWing.rotation.z = flap;
            u.rightWing.rotation.z = -flap;
        }

        for (let i = 0; i < u.tailSegs.length; i++) {
            u.tailSegs[i].rotation.y = Math.sin(time * 7 - i * 0.8) * 0.35;
            u.tailSegs[i].rotation.x = 0.25 + attackSwing * 0.45;
        }

        if (u.auraRing) u.auraRing.rotation.z = time * 2.5;
    }

    function spawnUltWave(x, z, colorHex, maxRadius) {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.5, 1.4, 32),
            new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(x, 0.18, z);
        fxGroup.add(ring);
        return { mesh: ring, maxRadius, progress: 0 };
    }

    function renderFrame(camX, camZ, shakeX, shakeZ) {
        camera.position.set(camX + shakeX, 42, camZ + 36 + shakeZ);
        camera.lookAt(camX, 1.2, camZ);
        dirLight.position.set(camX + 25, 65, camZ + 30);
        dirLight.target.position.set(camX, 0, camZ);
        renderer.render(scene, camera);
    }

    return {
        scene, fxGroup, buildArena, createSkeletalActor, updateSkeletalActor, spawnUltWave, renderFrame
    };
})();
