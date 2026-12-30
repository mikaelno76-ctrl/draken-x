/**
 * ============================================================================
 * DRAKEN X — VARDAGSKAPITLEN, DEL 2: HARPSUND
 *
 *   scene5_harpsund       Statsminister Tage Erlander en regnig morgon vid
 *                         Harpsundssjön: ekan ska ösas, äpplena plockas åt
 *                         Aina, pipan tändas och dagboken skrivas.
 *   scene5_harpsund_inne  Arbetsrummet: Köpenhamn ringer. Regnet ger
 *                         överhörning på linjen, och Ainas äppelskål står på
 *                         telefonsladden så att luren bara når halvvägs.
 *
 * Tage och Aina Erlander skildras med värme. Det komiska är en gammal
 * telefonväxel, ett regnväder och en skål äpplen.
 * ============================================================================
 */
(function () {
    'use strict';
    const K = window.SceneKit, V = window.Vardag;
    const T = THREE;
    const { mat, glow, px, put, box, cyl, ball, cone, canvasTexture, sign, painted, hot, hotBox, skyDome, glowSprite, puff, person, seated, tree, bush, makeScene } = K;
    const { GRADE, ACT, texParquet, texDamask, interior, tallWindow, picture, chores } = V;

    const TAGE = { kind: 'teen', portrait: 'erlander', tie: 0x7a1c22, jacketColor: 0x4a4036, shirtColor: 0xf0ecdf, pantsColor: 0x23262c, hairColor: 0xb8b8b8, heightScale: 1.08, shoulderScale: 1.1, jawWidth: 1.12 };
    const TAGE_UTE = Object.assign({}, TAGE, { coat: 0x7a7462, hat: 'fedora', hatColor: 0x4a4438, hatBand: 0x2a2620 });
    const AINA = { kind: 'woman', jacketColor: 0x6a7a8a, skirtColor: 0x4a5560, hairColor: 0xc8c8c4, hairStyle: 'updo', glasses: true, pearls: true, heightScale: 0.96 };
    const KNEEL = { thigh: 0.15, knee: 1.75, lean: 0.75, arm: -1.0, elbow: -1.5, head: 0.25, y: -0.5 };

    /** Regn: fallande streck inom ett block framför kameran. Returnerar update(dt). */
    function makeRain(room, n = 420, area = [22, 9, 12], center = [0, 4.5, -3]) {
        const pos = new Float32Array(n * 6), seed = [];
        for (let i = 0; i < n; i++) seed.push([(Math.random() - 0.5) * area[0], Math.random() * area[1], (Math.random() - 0.5) * area[2], 11 + Math.random() * 6]);
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
        const lines = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xcfe0f0, transparent: true, opacity: 0.38, fog: false }));
        lines.frustumCulled = false; lines.userData.noContact = true; room.add(lines);
        return (dt) => {
            for (let i = 0; i < n; i++) {
                const s = seed[i]; s[1] -= s[3] * dt; if (s[1] < 0) { s[1] += area[1]; s[0] = (Math.random() - 0.5) * area[0]; }
                const x = center[0] + s[0], y = center[1] - area[1] / 2 + s[1], z = center[2] + s[2];
                pos[i * 6] = x; pos[i * 6 + 1] = y; pos[i * 6 + 2] = z; pos[i * 6 + 3] = x + 0.05; pos[i * 6 + 4] = y + 0.42; pos[i * 6 + 5] = z;
            }
            g.attributes.position.needsUpdate = true;
        };
    }
    V.makeRain = makeRain;

    // ==================================================================
    // 1. HARPSUND — ute i regnet
    // ==================================================================
    const H = 'harp';
    makeScene({
        id: 'scene5_harpsund', fog: [0x8f9aa0, 0.02], grade: GRADE(1.55, { saturation: 0.95, bloom: 0.3, shadowTint: [0.9, 0.98, 1.1], highTint: [1.0, 1.02, 1.04] }),
        playAs: ['erlander', TAGE_UTE],
        starts: { default: [330, 640, 'right'], inne: [300, 640, 'right'] },
        ambience: 'rain',
        intro: [
            ['berattare', 'Harpsund i Södermanland, samma morgon. Det regnar över Harpsundssjön, stilla och envist, som det bara regnar på en statsminister som har tagit ledigt.'],
            ['erlander', 'Fyra små ärenden före frukost: ösa ekan, plocka äpplen åt Aina, tända pipan och skriva i dagboken. Ingen telefon, inga utredningar. Riket klarar sig en tisdag.']
        ],
        build(R, gs) {
            const room = R.roomGroup, fx = this.fx, G = window.Gronska;
            const W = fx.regn = window.Regn.create(R, room);
            const nc = (m) => { m.userData.noContact = true; return m; };
            G.setWind(1.7);
            // Mulen himmel med ett molntäcke som driver, mjukt ljus utan skarpa skuggor
            room.add(skyDome([[0, '#69747e'], [0.4, '#8f9aa2'], [0.5, '#b2babc'], [0.56, '#6a746c'], [1, '#4a5248']]));
            W.clouds({ y: 34, z: -60, opacity: 0.8, speed: 0.006 });
            room.add(new T.HemisphereLight(0xcfd8dc, 0x4a5a3a, 0.9));
            const sun = new T.DirectionalLight(0xe8eef0, 0.5); sun.position.set(-4, 9, 6); sun.castShadow = true;
            sun.shadow.camera.left = -12; sun.shadow.camera.right = 12; sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -6; room.add(sun);

            // Gräsmattan: genomblöt, med mörkare fläckar där vattnet står
            const lawnTex = canvasTexture(256, 256, (g, w, h) => {
                g.fillStyle = '#41683a'; g.fillRect(0, 0, w, h);
                for (let i = 0; i < 26; i++) { const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 50; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); const c = Math.random() < 0.5 ? '50,86,44' : '74,112,58'; gr.addColorStop(0, 'rgba(' + c + ',0.5)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } }
                for (let i = 0; i < 1700; i++) { g.fillStyle = 'hsla(' + (96 + Math.random() * 26) + ',' + (26 + Math.random() * 14) + '%,' + (20 + Math.random() * 13) + '%,0.7)'; g.fillRect(Math.random() * w, Math.random() * h, 1, 2 + Math.random() * 3); }
                for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(214,190,70,0.7)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 1.5); }
            });
            lawnTex.wrapS = lawnTex.wrapT = T.RepeatWrapping; lawnTex.repeat.set(12, 2.4);
            const grass = new T.Mesh(new T.PlaneGeometry(60, 12), new T.MeshStandardMaterial({ map: lawnTex, roughness: 0.9 }));
            grass.rotation.x = -Math.PI / 2; grass.position.set(0, 0, -1.5); grass.receiveShadow = true; room.add(grass); W.wet(grass, 0.22, 0.72);
            const soak = nc(new T.Mesh(new T.PlaneGeometry(60, 12), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.5, map: canvasTexture(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 30; i++) { const x = Math.random() * w, y = Math.random() * h, r = 14 + Math.random() * 40, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(20,36,20,0.45)'); gr.addColorStop(1, 'rgba(20,36,20,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } }) })));
            soak.rotation.x = -Math.PI / 2; soak.position.set(0, 0.006, -1.5); soak.raycast = () => {}; room.add(soak);
            // Grusgången: mörk av väta, med pölar
            const gravel = canvasTexture(256, 64, (g, w, h) => {
                g.fillStyle = '#948672'; g.fillRect(0, 0, w, h);
                for (let i = 0; i < 12; i++) { const x = Math.random() * w, y = Math.random() * h, r = 14 + Math.random() * 30; for (const dx of [-w, 0, w]) { const gr = g.createRadialGradient(x + dx, y, 0, x + dx, y, r); gr.addColorStop(0, 'rgba(70,62,52,0.45)'); gr.addColorStop(1, 'rgba(70,62,52,0)'); g.fillStyle = gr; g.fillRect(x + dx - r, y - r, r * 2, r * 2); } }
                for (let i = 0; i < 1500; i++) { const c = 96 + Math.random() * 90 | 0; g.fillStyle = 'rgb(' + c + ',' + (c - 8) + ',' + (c - 22) + ')'; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 1.6, 1 + Math.random() * 1.4); }
            });
            gravel.wrapS = gravel.wrapT = T.RepeatWrapping; gravel.repeat.set(7, 1);
            const path = new T.Mesh(new T.PlaneGeometry(22, 1.5), new T.MeshStandardMaterial({ map: gravel, roughness: 0.6 })); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.012, 0.6); path.receiveShadow = true; room.add(path); W.wet(path, 0.5, 0.42);
            const pools = [[-1.6, 0.5, 0.78, 0.36, 0.1], [2.4, 0.8, 0.7, 0.33, -0.15], [5.2, 0.4, 0.62, 0.3, 0.2], [-4.6, 0.95, 0.42, 0.22, 0], [8.0, 0.75, 0.5, 0.24, 0.1], [3.4, -0.75, 0.55, 0.26, 0.3]].map(([x, z, rx, rz, rot]) => W.puddle(x, z, rx, rz, rot, { y: 0.02 }));
            fx.puddles = W.rings({ n: 16, spots: pools, size: [0.08, 0.2], period: [0.55, 1.1], bright: 0.75, seg: 14 });
            const tuftList = []; for (let i = 0; i < 90; i++) { const x = -11 + Math.random() * 22, far = i % 2; tuftList.push([x, 0, far ? -0.19 - Math.random() * 0.1 : 1.37 + Math.random() * 0.1, 0.35 + Math.random() * 0.3]); }
            for (let i = 0; i < 60; i++) tuftList.push([-14 + Math.random() * 28, 0, -7.1 + Math.random() * 0.5, 1.2 + Math.random() * 1.2]);
            G.tufts(room, tuftList, { color: 0x3c6430, tip: 0x6a8a48 });

            // Harpsundssjön: krusningar som vandrar mot land, vindbyar, ringar efter regnet och den disiga andra stranden
            fx.lake = new T.Mesh(new T.PlaneGeometry(80, 40), new T.MeshStandardMaterial({ color: 0x566a72, roughness: 0.16, metalness: 0.5 }));
            fx.lake.rotation.x = -Math.PI / 2; fx.lake.position.set(0, -0.12, -27.4); room.add(nc(fx.lake));
            W.water(fx.lake, { rep: [30, 15], scale: 0.42, k: 1.05, speed: 0.045, gust: [80, 26, 2, 1], gustZ: -21, waves: [[80, 14, -14.6, 16, 5, 0.85, 0.05], [80, 24, -19.6, 10, 6, 0.6, 0.03]] });
            box(room, 60, 0.3, 0.5, 0, -0.1, -7.5, mat(0x3f5a30, 0.95));
            fx.rings = W.rings({ n: 120, spots: [{ x: 0, z: -14.5, rx: 17, rz: 6.5, y: -0.105 }], size: [0.45, 1.35], period: [1.2, 2.3], bright: 0.6, far: [-9, -26], inner: 0.72, seg: 28 });
            W.treeline(-52, -0.4, 150, 12, 0x8a9696, 2, { rep: 1.6 });
            W.treeline(-46.5, -0.3, 130, 7.5, 0x62726e, 1, { rep: 2.2, mirror: 1.5, mirrorOpacity: 0.34, waterY: -0.1 });
            W.mist([[-9, 0.9, -17, 18, 0.2, 0.08], [7, 0.7, -23, 24, 0.2, 0.06], [15, 1.1, -31, 28, 0.22, 0.05], [-17, 1.3, -36, 30, 0.2, 0.05], [0, 1.6, -42, 40, 0.22, 0.04]]);
            const reedList = []; for (let i = 0; i < 46; i++) { const x = -15 + i * 0.66 + Math.random() * 0.4; if (x > 3.4 && x < 9.2) continue; reedList.push([x, -0.16, -7.95 - Math.random() * 0.7, 0.75 + Math.random() * 0.55]); }
            G.reeds(room, reedList);
            [[-3.2, -7.7, 0.34], [1.9, -7.85, 0.26], [9.9, -7.7, 0.4], [10.6, -7.95, 0.24], [-11.5, -7.8, 0.3]].forEach(([x, z, r]) => { const st = ball(room, r, x, -0.02, z, mat(0x6a6c68, 0.5)); st.scale.set(1.3, 0.6, 1); W.wet(st, 0.5, 0.35); nc(st); });

            // parkens träd: september, och det blåser lite
            tree(room, 'birch', -9.5, -5.5, 5.5, 0x8aa040, { alt: 0xd8b83a, altShare: 0.32, wet: true }); tree(room, 'leaf', 9.2, -6.2, 6, 0x6a8a34, { alt: 0xb89a30, altShare: 0.14, wet: true }); tree(room, 'spruce', 11.5, -4.2, 6.5, undefined, { wet: true });
            tree(room, 'birch', 14.2, -6.9, 6.2, 0x8aa040, { alt: 0xd8b83a, altShare: 0.4, wet: true });
            [[-1.5, -6.4], [2.6, -6.6], [8.0, -2.8]].forEach(([x, z]) => bush(room, x, z, 0.7, 0x3a6a30, undefined, { wet: true }));
            const fallen = []; for (let i = 0; i < 46; i++) fallen.push([9.2 + (Math.random() - 0.5) * 7, -4.6 + (Math.random() - 0.5) * 4.5]); for (let i = 0; i < 34; i++) fallen.push([12 + (Math.random() - 0.5) * 6, -1.5 + (Math.random() - 0.5) * 5]);
            G.litter(room, fallen, [0xd8b83a, 0xc89a2a, 0xb87a2a, 0x9a8a3a]);

            // Herrgårdens hörn med veranda (vänster)
            const house = new T.Group(), plaster = mat(0xe6d49a, 0.92), white = mat(0xf2ede0, 0.7), roofM = mat(0x2c2a2a, 0.6);
            box(house, 7.5, 6.2, 3.0, 0, 3.1, 0, plaster);
            const rf = box(house, 8.1, 0.5, 3.6, 0, 6.4, 0, roofM); const rf2 = box(house, 7.0, 1.8, 2.6, 0, 7.4, 0, roofM); rf2.castShadow = false;
            [-3.6, 3.6].forEach(x => box(house, 0.3, 6.2, 3.1, x, 3.1, 0, white));
            box(house, 7.6, 0.25, 3.1, 0, 0.12, 0, mat(0x8a8478, 0.9));
            // putsen är mörk av väta nedtill och under fönstren
            const damp = nc(new T.Mesh(new T.PlaneGeometry(7.2, 6.0), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.9, map: canvasTexture(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createLinearGradient(0, h, 0, h * 0.55); gr.addColorStop(0, 'rgba(70,60,36,0.42)'); gr.addColorStop(1, 'rgba(70,60,36,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = Math.random() * w, y0 = Math.random() * h * 0.5, len = 30 + Math.random() * 90, sg = g.createLinearGradient(0, y0, 0, y0 + len); sg.addColorStop(0, 'rgba(70,60,36,0.3)'); sg.addColorStop(1, 'rgba(70,60,36,0)'); g.fillStyle = sg; g.fillRect(x, y0, 2 + Math.random() * 5, len); } }) })));
            damp.position.set(0, 3.1, 1.512); damp.raycast = () => {}; house.add(damp);
            [[-2.4, 3.6], [0, 3.6], [2.4, 3.6], [2.4, 1.5]].forEach(([x, y]) => { const w = new T.Group(); box(w, 1.1, 1.5, 0.08, 0, 0, 0, glow(0xffe2a0)); box(w, 1.25, 0.1, 0.12, 0, 0.78, 0.02, white); box(w, 1.25, 0.1, 0.12, 0, -0.78, 0.02, white); [-0.6, 0.6].forEach(s => box(w, 0.1, 1.6, 0.12, s, 0, 0.02, white)); box(w, 0.06, 1.5, 0.1, 0, 0, 0.03, white); box(w, 1.1, 0.06, 0.1, 0, 0.1, 0.03, white); w.position.set(x, y, 1.52); house.add(w);
                if (y > 3) W.pane(house, 1.1, 1.5, x, y, 1.61, { opacity: 0.9 }); });      // regnet når bara fönstren ovanför verandataket
            house.position.set(-6.6, 0, -4.6); room.add(house);
            // veranda: golv, stolpar, tak
            const ver = new T.Group(), wood = mat(0xf2ede0, 0.7), deck = new T.MeshStandardMaterial({ roughness: 0.7, map: (() => { const t = canvasTexture(256, 64, (g, w, h) => { g.fillStyle = '#8a7a5a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(60,48,30,0.16)' : 'rgba(150,130,96,0.14)'; g.fillRect(0, i * 8, w, 8); g.fillStyle = 'rgba(40,30,18,0.6)'; g.fillRect(0, i * 8, w, 1); } const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(40,34,24,0)'); gr.addColorStop(0.6, 'rgba(40,34,24,0)'); gr.addColorStop(1, 'rgba(40,34,24,0.5)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); return t; })() });
            const dk = box(ver, 6.0, 0.18, 2.0, 0, 0.09, 0, deck); box(ver, 6.4, 0.14, 2.4, 0, 2.95, 0, mat(0x3a3836, 0.6)); W.wet(dk, 0.55, 0.3);
            [-2.9, -1.0, 1.0, 2.9].forEach(x => box(ver, 0.14, 2.8, 0.14, x, 1.5, 0.9, wood));
            [-1.95, 0, 1.95].forEach(x => { box(ver, 1.76, 0.07, 0.07, x, 0.95, 0.9, wood); for (let i = 0; i < 6; i++) box(ver, 0.05, 0.8, 0.05, x - 0.75 + i * 0.3, 0.55, 0.9, wood).castShadow = false; });
            W.wet(wood, 0.4, 0.32);
            // hängränna längs takfoten, stuprör nedför hörnstolpen
            const zinc = mat(0x6e7478, 0.35, 0.6); W.wet(zinc, 0.7, 0.3);
            nc(box(ver, 6.5, 0.09, 0.12, 0, 2.86, 1.24, zinc)); nc(box(ver, 0.08, 2.5, 0.08, 3.06, 1.6, 1.0, zinc)); const mouth = nc(box(ver, 0.08, 0.08, 0.3, 3.06, 0.36, 1.12, zinc)); mouth.rotation.x = 0.5;
            ver.position.set(-5.6, 0, -2.1); room.add(ver);
            // stenläggningen där takdroppet landar
            for (let i = 0; i < 9; i++) { const sl = nc(box(room, 0.6, 0.04, 0.42, -8.4 + i * 0.72, 0.02, -0.82, mat(i % 2 ? 0x7c7a74 : 0x86847c, 0.6))); sl.rotation.y = (i % 3 - 1) * 0.04; sl.castShadow = false; W.wet(sl, 0.6, 0.25); }
            const eave = []; [-8.5, -7.6, -6.9, -6.1, -5.2, -4.6, -3.7, -3.0].forEach((x, i) => eave.push([x + (i % 2) * 0.12, 2.8, -0.86, 0.045, 0.5 + (i * 0.37) % 0.9]));
            for (let i = 0; i < 5; i++) eave.push([-2.54, 0.42, -0.92 + i * 0.012, 0.045, 0.1 + i * 0.03]);      // stupröret rinner hela tiden
            W.drips(eave, { ring: 0.17, bright: 0.6 });
            // lyktan under verandataket: varmt ljus mot den grå morgonen
            const lan = new T.Group(); cyl(lan, 0.012, 0.012, 0.3, 0, 0.15, 0, mat(0x2a2a2a, 0.5), 5); box(lan, 0.16, 0.2, 0.16, 0, -0.1, 0, glow(0xffd28a)); box(lan, 0.2, 0.03, 0.2, 0, 0.01, 0, mat(0x2a2a2a, 0.5)); box(lan, 0.2, 0.03, 0.2, 0, -0.21, 0, mat(0x2a2a2a, 0.5));
            lan.position.set(-6.5, 2.56, -2.2); nc(lan); room.add(lan);
            const lanHalo = glowSprite(0xffc070, 1.5, 0.3); lanHalo.position.set(-6.5, 2.46, -2.1); room.add(lanHalo);
            const lanLight = new T.PointLight(0xffc888, 0.75, 5.5, 1.6); lanLight.position.set(-6.5, 2.3, -2.0); room.add(lanLight);
            // dörren in
            const door = box(room, 1.1, 2.2, 0.1, -7.6, 1.28, -3.05, mat(0x4a5a44, 0.6)); box(room, 0.5, 0.8, 0.12, -7.6, 1.75, -3.03, glow(0xffe2a0)); ball(room, 0.04, -7.2, 1.25, -2.98, mat(0xd4af37, 0.3, 0.6));
            hot(door, 'dorr', 'Dörren in till arbetsrummet', -6.2, 'left', 585);
            // verandabordet: pipa, tändstickor och dagbok, korgstol
            const tb = new T.Group(); cyl(tb, 0.55, 0.55, 0.05, 0, 0.92, 0, wood, 20); cyl(tb, 0.05, 0.05, 0.75, 0, 0.55, 0, wood, 8); cyl(tb, 0.3, 0.32, 0.04, 0, 0.2, 0, wood, 14);
            const diary = box(tb, 0.34, 0.05, 0.26, -0.18, 0.97, 0.05, mat(0x3a2a22, 0.6)); diary.rotation.y = 0.3; box(tb, 0.02, 0.02, 0.2, -0.02, 0.99, 0.2, mat(0x1a2a5a, 0.4)).rotation.y = 1.0;
            const pipe = new T.Group(); cyl(pipe, 0.045, 0.035, 0.09, 0, 0.05, 0, mat(0x3a2414, 0.4, 0.2), 10); const stem = cyl(pipe, 0.012, 0.012, 0.22, 0.12, 0.05, 0, mat(0x15110e, 0.4), 6); stem.rotation.z = Math.PI / 2 - 0.2;
            pipe.position.set(0.22, 0.95, -0.1); tb.add(pipe); fx.pipe = pipe;
            box(tb, 0.09, 0.03, 0.06, 0.34, 0.965, 0.18, mat(0xd8c23a, 0.6)).rotation.y = 0.5;
            tb.position.set(-4.3, 0.18, -2.0); room.add(tb);
            hotBox(room, 0.5, 0.3, 0.5, -4.5, 1.3, -1.95, 'dagbok', 'Dagboken', -4.4, 'left', 585);
            hotBox(room, 0.4, 0.3, 0.4, -4.05, 1.3, -2.1, 'pipa', 'Pipan', -3.9, 'left', 585);
            fx.smoking = gs.getFlag(H + '_pipa');
            fx.smoke = W.smoke(-4.08, 1.24, -2.1, { ceil: 2.82, wind: 0.34, n: 16, life: 4.4, opacity: 1.0, color: 0x8892a2, size: 0.1, grow: 0.1 });
            const chair = new T.Group(), wick = mat(0xb89a5a, 0.9); cyl(chair, 0.36, 0.3, 0.42, 0, 0.21, 0, wick, 14); const bk = cyl(chair, 0.38, 0.38, 0.7, 0, 0.75, 0, wick, 14, ); bk.scale.z = 0.25; bk.position.z = -0.3;
            chair.position.set(-5.3, 0.18, -2.3); chair.rotation.y = 0.5; room.add(chair);
            // barometer på väggen
            const baro = cyl(room, 0.2, 0.2, 0.05, -3.4, 2.0, -3.04, mat(0xb8944a, 0.3, 0.6), 18); baro.rotation.x = Math.PI / 2;
            painted(room, 0.32, 0.32, -3.4, 2.0, -3.0, (g, w, h) => { g.fillStyle = '#f2ead0'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 7); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w * 0.2, h * 0.34); g.stroke(); }, { res: 64 });
            hot(baro, 'barometer', 'Barometern', -3.4, 'front', 585);

            // Äppelträdet och korgen
            const at = new T.Group(), swayAt = (y) => 0.55 * Math.pow(Math.max(0, Math.min(1.1, y / 4)), 1.7), bark = G.windMat({ map: G.tex('bark'), roughness: 0.7 }), bc = [0.36, 0.27, 0.2];
            [[[0, 0, 0], [0.04, 0.9, 0], [-0.05, 1.7, 0], [0, 2.3, 0]], [[-0.04, 1.6, 0], [0.4, 2.0, 0.05], [0.85, 2.35, 0.1]], [[-0.04, 1.75, 0], [-0.4, 2.05, -0.05], [-0.75, 2.3, -0.1]]].forEach((pts, i) => { const m = new T.Mesh(G.limb(pts, i ? 0.085 : 0.19, i ? 0.035 : 0.09, swayAt, { flare: i ? 0 : 0.5, color: bc, dark: !i, ts: i ? 4 : 7 }), bark); m.castShadow = true; at.add(m); });
            const lumps = [[0, 2.7, 0, 1.25, 1.0, 1.15], [0.9, 2.5, 0.1, 0.9, 0.72, 0.85], [-0.8, 2.4, -0.1, 0.9, 0.72, 0.85], [0.2, 3.3, 0, 0.8, 0.64, 0.75]];
            G.crown(at, lumps, { color: 0x4a7a30, alt: 0xa8a030, altShare: 0.1, size: 0.36, wet: true, swayAt, seed: 19 });
            fx.apples = [];
            for (let i = 0; i < 12; i++) {
                const l = lumps[i % 3], a = 0.5 + i * 0.83, ux = Math.cos(a) * 0.72, uy = Math.sin(a) * 0.5 - 0.25, uz = Math.sqrt(Math.max(0.05, 1 - ux * ux - uy * uy));
                const ap = ball(at, 0.095, l[0] + ux * l[3] * 1.02, l[1] + uy * l[4] * 1.02 - 0.06, l[2] + uz * l[5] * 1.03, mat(i % 3 ? 0xc8302a : 0xe0b030, 0.35)); ap.castShadow = false; nc(ap);
                if (gs.getFlag(H + '_applen') && i % 2) ap.visible = false;
                fx.apples.push(ap);
            }
            at.position.set(0.6, 0, -2.7); nc(at); room.add(at);
            [[0.1, -1.9, 0xc8302a], [1.0, -2.2, 0xe0b030], [-0.5, -2.4, 0xc8302a], [1.6, -3.0, 0xb8402a]].forEach(([x, z, c]) => nc(ball(room, 0.085, x, 0.07, z, mat(c, 0.4))));      // fallfrukt
            const under = []; for (let i = 0; i < 40; i++) under.push([0.6 + (Math.random() - 0.5) * 4.2, -2.6 + (Math.random() - 0.5) * 2.6]);
            G.litter(room, under, [0xa8a030, 0x8a8a34, 0xc8a030, 0x6a7a30]);
            const bas = new T.Group(); cyl(bas, 0.3, 0.24, 0.26, 0, 0.13, 0, mat(0xb08a4a, 0.9), 14); fx.basketApples = [0, 1, 2, 3, 4].map(i => { const a = ball(bas, 0.085, Math.cos(i * 1.3) * 0.14, 0.27, Math.sin(i * 1.3) * 0.14, mat(i % 2 ? 0xc8302a : 0xe0b030, 0.5)); a.visible = gs.getFlag(H + '_applen'); return a; });
            bas.position.set(1.5, 0, -1.6); room.add(bas);
            hotBox(room, 3.2, 3.6, 1.6, 0.6, 2.2, -2.3, 'applen', 'Äppelträdet', 0.8, 'front', 590);

            // Bryggan och Harpsundsekan
            const pier = new T.Group(), plank = mat(0x7c6c56, 0.9);
            for (let i = 0; i < 9; i++) box(pier, 0.42, 0.07, 1.5, i * 0.46, 0.3, 0, i % 3 ? plank : mat(0x716250, 0.9));
            [[0, 0.6], [0, -0.6], [3.6, 0.6], [3.6, -0.6], [1.8, 0.6], [1.8, -0.6]].forEach(([x, z]) => cyl(pier, 0.07, 0.07, 1.2, x, -0.1, z, mat(0x4a3c2e, 0.9), 8));
            pier.position.set(4.6, 0, -8.4); pier.rotation.y = Math.PI / 2 * 0.86; room.add(pier); W.wet(pier, 0.6, 0.26);
            const eka = new T.Group(), tar = mat(0x4a3220, 0.7), inner = mat(0x8a6a44, 0.8);
            const hs = new T.Shape(); hs.moveTo(-1.6, -0.55); hs.quadraticCurveTo(0.6, -0.75, 1.9, 0); hs.quadraticCurveTo(0.6, 0.75, -1.6, 0.55); hs.closePath();
            const hull = new T.Mesh(new T.ExtrudeGeometry(hs, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 1 }), tar); hull.rotation.x = Math.PI / 2; hull.position.y = 0.36; eka.add(hull);
            const ins = new T.Mesh(new T.ShapeGeometry(hs), inner); ins.rotation.x = -Math.PI / 2; ins.position.y = 0.3; ins.scale.set(0.9, 0.82, 1); eka.add(ins);
            fx.bilge = new T.Mesh(new T.ShapeGeometry(hs), mat(0x5a6e76, 0.1, 0.4, { transparent: true, opacity: 0.8 })); fx.bilge.rotation.x = -Math.PI / 2; fx.bilge.position.y = 0.33; fx.bilge.scale.set(0.86, 0.78, 1); fx.bilge.visible = !gs.getFlag(H + '_eka'); eka.add(fx.bilge);
            [-0.7, 0.5].forEach(x => box(eka, 0.22, 0.05, 1.05, x, 0.37, 0, inner));
            [-1, 1].forEach(s => { const o = cyl(eka, 0.025, 0.025, 2.4, 0.1, 0.42, s * 0.45, mat(0xb89a5a, 0.8), 6); o.rotation.z = Math.PI / 2; o.rotation.y = s * 0.12; });
            // relingslist runt skrovet, bordläggningens skarvar och öskaret på toften
            const rim = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(hs.getPoints(10).map(p => new T.Vector3(p.x, 0.385, -p.y)), true), 60, 0.035, 5, true), mat(0xa88a5a, 0.6)); eka.add(rim);
            [0.26, 0.14].forEach((y, i) => { const sk = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(hs.getPoints(10).map(p => new T.Vector3(p.x * (1.03 - i * 0.004), y, -p.y * (1.07 - i * 0.01))), true), 60, 0.012, 4, true), mat(0x2e2014, 0.8)); sk.castShadow = false; eka.add(sk); });
            const scoop = new T.Group(); box(scoop, 0.2, 0.09, 0.13, 0, 0, 0, mat(0xb89a5a, 0.7)); cyl(scoop, 0.016, 0.016, 0.16, 0.16, 0.02, 0, mat(0xb89a5a, 0.7), 5).rotation.z = Math.PI / 2 - 0.3; scoop.position.set(-0.7, 0.44, 0.2); scoop.rotation.y = 0.4; eka.add(scoop);
            W.wet(eka, 0.55, 0.3);
            eka.position.set(6.7, -0.28, -8.0); eka.rotation.y = 0.5; room.add(eka); fx.eka = eka;
            fx.bilgeRings = W.rings({ n: 5, spots: [{ x: 6.7, z: -8.0, rx: 0.9, rz: 0.26, rot: 0.5, y: 0.355, round: true, host: eka }], size: [0.07, 0.16], period: [0.5, 0.9], bright: 0.8, seg: 12 });
            fx.wake = W.rings({ n: 6, spots: [{ x: 6.7, z: -8.0, rx: 1.5, rz: 0.5, rot: 0.5, y: -0.1, round: true }], size: [0.9, 1.7], period: [2.6, 3.8], bright: 0.22 });
            // förtöjningen
            const rope = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(5.1, 0.42, -9.3), new T.Vector3(5.5, 0.12, -9.0), new T.Vector3(5.95, 0.1, -8.75)]), 12, 0.014, 5), mat(0xc8b890, 0.9)); nc(rope); rope.castShadow = false; room.add(rope);
            hotBox(room, 3.8, 1.0, 1.8, 6.7, 0.3, -8.0, 'eka', 'Harpsundsekan', 5.6, 'right', 585);
            hotBox(room, 1.7, 0.5, 4.0, 4.6, 0.3, -8.4, 'brygga', 'Bryggan', 4.6, 'front', 585);

            // Aina i verandadörren (under tak)
            person(R, 'aina', AINA, -6.4, 0.18, -2.5, 0.6, 1.0, { id: 'aina_npc', name: 'Aina Erlander', walkX: px(-5.4), walkY: 590, lookAt: 'left' });
            fx.rain = W.rain({ n: 820, area: [26, 9, 13], center: [0, 4.5, -3], slant: 0.2 });
            W.splashes([[-11, 11, -0.15, 1.35, 0.02], [-11, 11, -6.5, -0.3, 0.01], [-11, 11, 1.4, 3.2, 0.01], [-8.6, -2.6, -1.45, -1.1, 0.2], [4.6, 5.5, -12, -8.4, 0.35]], 110);
            fx.splash = puff(0xe8f0f2, 0.8, 0); room.add(fx.splash);

            const who = 'erlander';
            this.chores = {
                eka: { who, look: 'Harpsundsekan ligger vid bryggan, halvfull av regnvatten. Öskaret ligger på toften.', again: 'Ekan är öst och flyter som en kork. Till nästa regnskur, alltså om en kvart.',
                    fx(c) { c.sfx('splash'); fx.bilge.visible = false; fx.splashT = 1.2; },
                    lines: [[who, 'Fyrtio skopor. En statsminister ska kunna ösa sin egen eka. Det håller en ödmjuk, och det är det enda i riket som blir färdigt samma dag.'], [who, 'Någon gång ska jag ta med en riktigt stor potentat ut på sjön. Det går inte att hålla tal i en eka. Man får sitta still och ro i takt.']] },
                applen: { who, look: 'Aina vill ha äpplen till en kaka. Åkerö och Gravensteiner, blanka av regn.', again: 'Korgen är full. Aina har fått sina äpplen.',
                    fx(c) { fx.apples.forEach((a, i) => { if (i % 2) a.visible = false; }); fx.basketApples.forEach(a => { a.visible = true; }); c.sfx('pickup'); },
                    lines: [[who, 'En korg Åkerö åt Aina. De högsta når jag utan stege. Det är den enda fördelen med att vara en och nittiotvå, den och att man ser regnet komma först.'], ['aina', 'Tack, Tage! Jag ställer dem i den stora stengodsskålen inne hos dig, så har du något att tugga på när du läser betänkanden.'], [who, 'Gör det, Aina. Vad kan gå fel med en skål äpplen?']] },
                pipa: { who, look: 'Pipan ligger på verandabordet. Tändstickorna har jag i innerfickan, där regnet inte kommer åt.', again: 'Pipan brinner fint. Inga regeringskriser före frukost.',
                    fx() { fx.smoking = true; },
                    lines: [[who, 'Pipan. Tre tändstickor går åt i den här fukten, men sedan tar den sig.'], [who, 'Så. Tre drag och lugnet kommer. Folkhemmet också, med lite tur.']] },
                dagbok: { who, look: 'Dagboken. Jag skriver några rader varje dag, om vem som sade vad och vem som borde ha sagt något annat.', again: 'Dagens rader är skrivna. Historien får vänta på resten.',
                    lines: [[who, 'Tisdagen den nittonde september. Regn. Öste ekan. Plockade äpplen. Världen är orolig, men här hörs bara regnet mot verandataket.'], [who, 'Jag avslutar: "Stilla morgon. Fridfullt. Misstänkt fridfullt."']] }
            };
        },
        interact(c, id, verb, item) {
            const who = 'erlander';
            if (id === 'dorr') {
                if (c.flag(H + 'Finale')) { c.go('scene5_harpsund_inne'); return true; }
                c.say(who, verb === 'TITTA PÅ' ? 'Dörren in till arbetsrummet. Där inne står telefonen. Den är tyst, och det är precis så jag vill ha den.' : 'Inte än. Inne väntar betänkandena. Ute väntar bara regnet, och det begär ingenting.');
                return true;
            }
            if (id === 'aina_npc') {
                if (verb === 'TITTA PÅ') { c.say(who, 'Aina. Lärarinna, min bästa rådgivare och den enda i riket som säger emot mig före frukost.'); return true; }
                if (c.flag(H + 'Finale')) { c.seq([['aina', 'Tage, det ringer! Den långa signalen! Skynda dig in, jag har händerna fulla av deg!'], [who, 'Jag kommer, jag kommer.']]); return true; }
                c.seq(c.flag(H + '_applen')
                    ? [['aina', 'Äpplena står på telefonpallen inne hos dig, i den stora skålen. Rör dem inte förrän kakan är klar.'], [who, 'På telefonpallen. Jaha. Det är väl lika bra som något annat ställe.']]
                    : [['aina', 'Tage, du blir blöt. Men när du ändå är ute: jag behöver äpplen till en kaka. De högsta, de som bara du når.'], [who, 'Äpplen. Det ska bli. Ett ärende med tydligt mål och omedelbart resultat. Sådana får jag aldrig i Kanslihuset.']]);
                return true;
            }
            if (c.flag(H + 'Finale') && this.chores[id]) { c.say(who, 'Det ringer där inne. Den långa signalen. Allt annat får vänta.'); return true; }
            return chores(H, 4, function (c2) {
                const sc = this;
                c2.seq([[who, 'Fyra ärenden och inte ett enda krig. Nu har jag gjort mig förtjänt av en kopp kaffe.'],
                        ['berattare', 'Det var då telefonen ringde inne i arbetsrummet. Inte den vanliga korta signalen, utan den långa. Den som betyder Stockholm, eller något ännu värre.']],
                    () => { sc.fx.ring = true; c2.sfx('phone_ring_1961'); c2.seq([['aina', 'Tage! Telefonen! Det är den långa signalen!'], [who, 'Jag hör, Aina. Jag hör. Det var den morgonen.']]); });
            }).call(this, c, id, verb, item);
        },
        update(dt, t) {
            const fx = this.fx;
            if (fx.bilgeRings) fx.bilgeRings.on = fx.bilge.visible;        // det regnar i ekan tills den är öst
            if (fx.smoke) fx.smoke.on = !!fx.smoking;                       // piproken driver ut under verandataket
            if (fx.regn) fx.regn.update(dt, t);
            // ekan rycker i förtöjningen: den häver sig, rullar och svänger långsamt
            if (fx.eka) { fx.eka.position.y = -0.28 + Math.sin(t * 1.1) * 0.03 + Math.sin(t * 0.63 + 1) * 0.014; fx.eka.rotation.z = Math.sin(t * 0.8) * 0.045 + Math.sin(t * 1.9) * 0.008; fx.eka.rotation.x = Math.sin(t * 0.57 + 0.6) * 0.02; fx.eka.rotation.y = 0.5 + Math.sin(t * 0.21) * 0.035; }
            if (fx.splashT > 0) { fx.splashT -= dt; const k = 1 - fx.splashT / 1.2; fx.splash.position.set(7.6, 0.4 + Math.sin(k * Math.PI) * 0.9, -7.2); fx.splash.material.opacity = 0.7 * (1 - k); fx.splash.scale.setScalar(0.5 + k); }
            if (fx.ring) { fx.ringT = (fx.ringT || 0) + dt; if (fx.ringT > 6) { fx.ringT = 0; if (window.AudioEngine) window.AudioEngine.playSFX('phone_ring_1961'); } }
        },
        hotspots: {
            barometer: { look: ['erlander', 'Barometern står på storm. Det gör den alltid i september. Den är nog den enda riktigt konsekventa rådgivare jag har.'] },
            brygga: { look: ['erlander', 'Bryggan har hört fler förtroenden än hela riksdagen. Den för inga protokoll, och det är därför folk pratar här.'] }
        }
    });

    // ==================================================================
    // 2. HARPSUND — arbetsrummet och telefonen
    // ==================================================================
    const I = 'harpIn';
    function cordGeo(free) {
        const pts = free
            ? [[-0.55, 1.02, -1.55], [-0.75, 0.75, -1.2], [-0.95, 0.9, -0.7], [-1.1, 1.28, -0.3]]
            : [[-0.55, 1.02, -1.55], [-0.9, 0.6, -1.45], [-1.55, 0.44, -1.2], [-1.75, 0.44, -1.05], [-1.5, 0.5, -0.7], [-1.12, 0.66, -0.3]];
        return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2]))), 24, 0.014, 5);
    }
    makeScene({
        id: 'scene5_harpsund_inne', fog: [0x2a2620, 0.008], grade: GRADE(1.7, { bloom: 0.45 }),
        playAs: ['erlander', TAGE],
        starts: { default: [1000, 640, 'left'] },
        ambience: 'rain',
        onEnter(c) {
            if (c.flag(I + 'Done')) return;
            c.sfx('phone_ring_1961');
            if (!c.flag(I + 'Intro')) { c.set(I + 'Intro'); c.seq([['berattare', 'Arbetsrummet på Harpsund. Regnet smattrar mot rutan, telefonen ringer den långa signalen, och på pallen bredvid skrivbordet står Ainas största stengodsskål, full av nyplockade äpplen.'], ['erlander', 'Jag kommer, jag kommer! Vem det än är har han ont om tålamod.']]); }
            return true;
        },
        build(R, gs) {
            const fx = this.fx;
            const room = interior(R, { floorTex: texParquet('#7a5230', '#684426'), wallTex: [texDamask('#7c8a72', '#6f7d66'), 16, 5], panel: 0x5a4028, panelTrim: 0x4a3420, hemi: 0xfff0d8, key: 0xffe6c8, keyI: 0.75, hemiI: 0.7 });
            // regnigt fönster (går att stänga)
            // utsikten: mulen himmel, skogsranden på andra sidan sjön, gräsmattan och äppelträdet, allt suddigt bakom en blöt ruta
            const view = canvasTexture(256, 512, (g, w, h) => {
                const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7f8a92'); gr.addColorStop(0.46, '#aab2b4'); gr.addColorStop(0.5, '#7c8a8a'); gr.addColorStop(0.56, '#66787e'); gr.addColorStop(0.64, '#5a6e74'); gr.addColorStop(0.66, '#44683a'); gr.addColorStop(1, '#3a5a30'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
                g.fillStyle = 'rgba(92,108,104,0.9)'; for (let x = -10; x < w; x += 9 + Math.random() * 14) { const th = 14 + Math.random() * 26; g.beginPath(); g.moveTo(x, h * 0.52); g.lineTo(x + 7, h * 0.52 - th); g.lineTo(x + 14, h * 0.52); g.fill(); }
                g.fillStyle = '#3a3026'; g.fillRect(w * 0.66, h * 0.4, 9, h * 0.3);
                for (let i = 0; i < 26; i++) { const x = w * 0.69 + (Math.random() - 0.5) * 110, y = h * 0.36 + (Math.random() - 0.5) * 76, r = 16 + Math.random() * 18, c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, 'rgba(58,98,44,0.85)'); c.addColorStop(1, 'rgba(58,98,44,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }
                for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#c8302a' : '#e0b030'; g.beginPath(); g.arc(w * 0.69 + (Math.random() - 0.5) * 90, h * 0.37 + (Math.random() - 0.5) * 60, 3, 0, 7); g.fill(); }
            });
            const win = tallWindow(room, -4.4, 1.0, 1.9, 3.2, { view, curtain: 0x5a6a4a, pelmet: 0x4a5a3c, nx: 2, ny: 3 });
            fx.sash = box(room, 0.95, 3.2, 0.06, -4.9, 2.6, -4.6, mat(0xf2ead8, 0.6)); fx.sash.rotation.y = gs.getFlag(I + 'Window') ? 0 : 1.0; fx.sash.position.set(gs.getFlag(I + 'Window') ? -4.9 : -5.1, 2.6, gs.getFlag(I + 'Window') ? -4.9 : -4.55);
            hotBox(room, 2.0, 3.2, 0.5, -4.4, 2.6, -4.7, 'fonster', 'Fönstret (står på glänt, det regnar in)', -4.0, 'left', 590);
            fx.rainIn = V.makeRain(room, 40, [0.8, 2.2, 0.5], [-4.6, 2.2, -4.5]);
            // regnet utanför, dropparna och rännilarna på rutan, och det som har hunnit regna in
            const W = fx.regn = window.Regn.create(R, room);
            W.pane(win.group, 1.9, 3.2, 0, 1.6, 0.09, { fall: true, speed: 0.05 });
            W.puddle(-4.85, -4.42, 0.46, 0.17, 0.1, { y: 0.016, k: 0.8, opacity: 0.75 });
            fx.sillDrips = W.drips([[-5.25, 1.0, -4.6, 0.02, 0.7], [-4.95, 1.0, -4.58, 0.02, 1.1], [-4.6, 1.0, -4.6, 0.02, 1.6]], { ring: 0.13, bright: 0.5 });
            // kopplingsdosan under fönstret, vevapparaten på väggen
            const dosa = box(room, 0.26, 0.2, 0.1, -3.2, 1.55, -4.95, mat(0x1a1a1a, 0.4)); fx.dosaSpark = new T.PointLight(0x9fd8ff, 0, 3); fx.dosaSpark.position.set(-3.2, 1.6, -4.7); room.add(fx.dosaSpark);
            const vev = new T.Group(); box(vev, 0.5, 0.75, 0.22, 0, 0, 0, mat(0x5a3418, 0.45, 0.1));
            [-0.12, 0.12].forEach(x => { const b = ball(vev, 0.09, x, 0.24, 0.13, mat(0xb8944a, 0.3, 0.7)); b.scale.z = 0.5; });
            fx.crank = new T.Group(); box(fx.crank, 0.04, 0.2, 0.03, 0, 0.1, 0, mat(0x15110e, 0.4)); cyl(fx.crank, 0.022, 0.022, 0.1, 0, 0.2, 0.05, mat(0x15110e, 0.4), 6).rotation.x = Math.PI / 2;
            fx.crank.position.set(0.28, -0.1, 0.0); fx.crank.rotation.y = Math.PI / 2; vev.add(fx.crank);
            sign(vev, 'MELLÖSA\nVÄXEL', 0.36, 0.16, 0, -0.18, 0.115, { bg: '#f2ead0', fg: '#1a1410', font: 60, border: false, lit: true });
            vev.position.set(-2.2, 1.9, -4.9); room.add(vev);
            hot(vev.children[0], 'vev', 'Väggapparaten med vev till Mellösa växel', -2.2, 'front', 590);
            // bokhylla
            const shelf = new T.Group(); box(shelf, 2.6, 3.6, 0.5, 0, 1.8, 0, mat(0x4a3018, 0.5, 0.1));
            for (let r = 0; r < 4; r++) { box(shelf, 2.4, 0.05, 0.46, 0, 0.5 + r * 0.8, 0.02, mat(0x3a2410, 0.5)); for (let i = 0; i < 15; i++) { const h = 0.5 + Math.random() * 0.2; box(shelf, 0.13, h, 0.3, -1.08 + i * 0.155, 0.53 + r * 0.8 + h / 2, 0.1, mat([0x6a1c22, 0x1d3a5a, 0x2a4a34, 0x8a6a3a, 0x3a3a3a][(i + r) % 5], 0.8)).castShadow = false; } }
            shelf.position.set(3.4, 0, -4.7); room.add(shelf);
            hot(shelf.children[0], 'bokhylla', 'Bokhyllan', 3.4, 'front', 590);
            // porträtt och väggur
            picture(room, 0.8, 3.7, 1.0, 1.3, (g, w, h) => { g.fillStyle = '#3a3a34'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8b898'; g.beginPath(); g.ellipse(w / 2, h * 0.42, 20, 26, 0, 0, 7); g.fill(); g.fillStyle = '#2a2a2e'; g.fillRect(w * 0.18, h * 0.66, w * 0.64, h * 0.4); g.fillStyle = '#f2ede0'; g.fillRect(w * 0.44, h * 0.66, w * 0.12, h * 0.1); });
            hotBox(room, 1.2, 1.5, 0.3, 0.8, 3.7, -4.8, 'portratt', 'Porträtt av Per Albin Hansson', 0.8, 'front', 590);
            const wc = cyl(room, 0.3, 0.3, 0.06, -0.9, 4.2, -4.95, mat(0x4a3018, 0.5), 20); wc.rotation.x = Math.PI / 2;
            painted(room, 0.5, 0.5, -0.9, 4.2, -4.9, (g, w, h) => { g.fillStyle = '#f2ead0'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 7); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 6, h * 0.14); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w * 0.22, h * 0.6); g.stroke(); }, { res: 64 });
            // skrivbordet med betänkanden, lampa och telefon
            const desk = new T.Group(), oak = mat(0x6a4424, 0.45, 0.1);
            box(desk, 2.6, 0.08, 1.1, 0, 0.96, 0, oak); [-1.0, 1.0].forEach(x => box(desk, 0.55, 0.9, 1.0, x, 0.47, 0, oak)); box(desk, 1.5, 0.3, 0.06, 0, 0.75, -0.5, oak);
            for (let i = 0; i < 7; i++) box(desk, 0.5, 0.045, 0.36, 0.55 + (i % 2) * 0.03, 1.03 + i * 0.046, 0.05, mat(i % 2 ? 0xe8e2d0 : 0xdcd6c2, 0.9)).rotation.y = (i % 3) * 0.08;
            cyl(desk, 0.1, 0.13, 0.04, -0.1, 1.02, -0.3, mat(0xb8944a, 0.3, 0.6), 12); cyl(desk, 0.015, 0.015, 0.5, -0.1, 1.27, -0.3, mat(0xb8944a, 0.3, 0.6), 6); const ls = cone(desk, 0.24, 0.22, -0.1, 1.58, -0.3, mat(0x3a6a4a, 0.5, 0.1, { emissive: 0x2a5a3a, emissiveIntensity: 0.5 }), 14); ls.castShadow = false;
            const dl = new T.PointLight(0xffe2a8, 0.7, 6); dl.position.set(-0.1, 1.5, 0.1); desk.add(dl);
            desk.position.set(0.6, 0, -1.9); room.add(desk);
            hotBox(room, 1.0, 0.5, 0.6, 1.2, 1.25, -1.85, 'betankanden', 'Högen med betänkanden', 1.2, 'front', 585);
            const stol = new T.Group(); box(stol, 0.6, 0.08, 0.55, 0, 0.5, 0, mat(0x3a5a3a, 0.8)); box(stol, 0.6, 0.7, 0.07, 0, 0.9, -0.26, mat(0x3a5a3a, 0.8)); [[-0.25, 0.22], [0.25, 0.22], [-0.25, -0.22], [0.25, -0.22]].forEach(([x, z]) => box(stol, 0.05, 0.5, 0.05, x, 0.25, z, oak));
            stol.position.set(0.8, 0, -2.9); room.add(stol);
            // telefonen på skrivbordets vänstra hörn
            const ph = new T.Group(), bake = mat(0x111114, 0.25, 0.3);
            box(ph, 0.3, 0.12, 0.24, 0, 0.06, 0, bake); cyl(ph, 0.08, 0.1, 0.06, 0, 0.14, 0, bake, 12); const dial = cyl(ph, 0.07, 0.07, 0.015, 0, 0.1, 0.125, mat(0xe8e2d0, 0.4), 14); dial.rotation.x = Math.PI / 2 - 0.5;
            ph.position.set(-0.55, 1.0, -1.55); room.add(ph);
            fx.handset = new T.Group(); box(fx.handset, 0.07, 0.05, 0.3, 0, 0, 0, bake); [-0.13, 0.13].forEach(z => cyl(fx.handset, 0.045, 0.045, 0.05, 0, -0.02, z, bake, 10));
            room.add(fx.handset);
            fx.cord = new T.Mesh(cordGeo(gs.getFlag(I + 'Cord')), bake); room.add(fx.cord);
            hotBox(room, 0.6, 0.5, 0.5, -0.55, 1.2, -1.5, 'telefon', 'Telefonen', -1.0, 'right', 540);
            // telefonpallen med Ainas äppelskål
            const pall = new T.Group(); cyl(pall, 0.32, 0.32, 0.06, 0, 0.4, 0, oak, 16); [0, 1, 2].forEach(i => { const l = cyl(pall, 0.03, 0.03, 0.4, Math.cos(i * 2.1) * 0.22, 0.2, Math.sin(i * 2.1) * 0.22, oak, 6); });
            pall.position.set(-1.7, 0, -1.1); room.add(pall);
            fx.bowl = new T.Group(); const bw = new T.Mesh(new T.LatheGeometry([[0.12, 0], [0.3, 0.06], [0.36, 0.2], [0.34, 0.22], [0.27, 0.08], [0.1, 0.03]].map(p => new T.Vector2(p[0], p[1])), 18), mat(0x4a6a8a, 0.35, 0.1, { side: T.DoubleSide })); bw.castShadow = true; fx.bowl.add(bw);
            fx.bowl.position.set(-1.7, 0.43, -1.1); room.add(fx.bowl);
            fx.apples = [];
            for (let i = 0; i < 9; i++) { const a = ball(room, 0.085, 0, 0, 0, mat(i % 3 ? 0xc8302a : 0xe0b030, 0.45)); a.userData = { home: [-1.7 + Math.cos(i * 0.9) * (i < 6 ? 0.17 : 0.06), 0.6 + (i < 6 ? 0 : 0.11), -1.1 + Math.sin(i * 0.9) * (i < 6 ? 0.17 : 0.06)], v: [0, 0], roll: null }; fx.apples.push(a); }
            const spilled = gs.getFlag(I + 'Cord');
            fx.apples.forEach((a, i) => { if (spilled) a.position.set(-2.6 + i * 0.52 + (i % 2) * 0.2, 0.085, -0.9 + (i % 3) * 0.55); else a.position.set(...a.userData.home); });
            if (spilled) { fx.bowl.position.set(-2.3, 0.1, -0.7); fx.bowl.rotation.z = 1.2; }
            hotBox(room, 0.9, 0.7, 0.9, -1.7, 0.6, -1.1, 'skal', 'Ainas äppelskål (står på telefonsladden)', -1.3, 'left', 545);
            // radio, golvlampa, matta
            const radio = box(room, 0.9, 0.6, 0.4, 5.6, 1.1, -4.4, mat(0x6a4424, 0.45, 0.1)); box(room, 1.0, 0.8, 0.5, 5.6, 0.4, -4.4, mat(0x4a3018, 0.5)); box(room, 0.5, 0.3, 0.02, 5.45, 1.12, -4.19, mat(0xc8b888, 0.8)); ball(room, 0.05, 5.9, 1.0, -4.18, mat(0xe8e2d0, 0.4));
            hot(radio, 'radio', 'Radion', 5.4, 'front', 590);
            const rug = new T.Mesh(new T.PlaneGeometry(6.5, 2.6), mat(0x5a2a2a, 0.95)); rug.rotation.x = -Math.PI / 2; rug.position.set(0.4, 0.012, -0.4); rug.receiveShadow = true; room.add(rug);
            const rb = new T.Mesh(new T.PlaneGeometry(6.1, 2.2), mat(0x7a4a3a, 0.95)); rb.rotation.x = -Math.PI / 2; rb.position.set(0.4, 0.014, -0.4); room.add(rb);
            // dörr ut (höger) och Aina som kommer in på slutet
            const door = box(room, 1.2, 2.5, 0.1, 6.9, 1.25, -4.98, mat(0x4a5a44, 0.6)); ball(room, 0.04, 6.45, 1.2, -4.9, mat(0xd4af37, 0.3, 0.6));
            hot(door, 'dorr_ut', 'Dörren ut till verandan', 6.6, 'right', 590);
            fx.aina = person(R, 'aina', Object.assign({ apron: true }, AINA), 6.2, 0, -3.4, -0.7, 1.0, { id: 'aina_inne', name: 'Aina Erlander', walkX: px(5.0), walkY: 600, lookAt: 'right' });
            fx.aina.group.visible = gs.getFlag(I + 'Done');
            this.onPhone = false;
        },
        interact(c, id, verb, item) {
            const sc = this, fx = this.fx, who = 'erlander', gs = c.gs, act = ACT.includes(verb);
            const solved = () => c.flag(I + 'Line') && c.flag(I + 'Window') && c.flag(I + 'Cord');
            const kneel = () => { sc.onPhone = true; if (sc.player) sc.player.pose = KNEEL; };
            const finish = () => {
                sc.onPhone = false; if (sc.player) sc.player.pose = null; c.set(I + 'Done');
                c.seq([[who, 'Så! Nu står jag upp som en människa och hör dig som om du satt i rummet. Säg om alltihop, Viggo. Långsamt.'],
                       ['kampmann', 'Et svensk jagerfly, Tage! Tredive meter over Strøget! Hver eneste rude på Amalienborg er knust, pølsevognene ligger på siden, og prinsessen står i vinduet og sukker!'],
                       [who, 'Suckar hon? Då är det allvarligt. Vänta nu. Dubbeldelta, tre kronor och inget nummer på stjärtfenan? Det är SAAB:s prototyp. Den är så hemlig att inte ens jag har fått se den.'],
                       ['kampmann', 'Skal vi sende vores jagere op?'],
                       [who, 'Nej, nej, nej. Ingen skjuter på någon. Det sitter två pojkar i det där planet, det känner jag på mig. Ingen vuxen flyger så.'],
                       [who, 'Jag ringer flygstaben och skickar upp allt vi har som kan flyga. Inte för att stoppa dem, Viggo. För att följa efter och se till att de kommer hem.'],
                       [who, 'Och skicka räkningen för rutorna till Kanslihuset. Vi för upp den under oförutsedda pojkstreck.'],
                       ['telefonist', 'Ska jag koppla statsministern till flygstaben?'],
                       [who, 'Ja tack, fröken. Sedan till SAAB i Linköping. Och sedan, om det finns tid, till någon som kan förklara för min hustru varför hennes äpplen ligger på golvet.']],
                    () => {
                        fx.aina.group.visible = true;
                        c.seq([['aina', 'Tage! Varför ligger äpplena över hela golvet? Och varför är du dammig om knäna?'], [who, 'Rikets säkerhet, Aina.'], ['aina', 'Jaså, den. Då plockar jag upp dem själv, som vanligt. Vill rikets säkerhet ha kaffe?'], [who, 'Gärna. Det blir en lång dag.'],
                               ['berattare', 'Medan Sveriges flygvapen yrvaket letade efter sina stövlar var Tors Vrede redan på väg ut över Nordsjön. Åt alldeles fel håll.']],
                            () => c.go('scene4_nordsjon'));
                    });
            };
            const status = () => {
                const left = [];
                if (!c.flag(I + 'Line')) left.push(['tant', '...och sen två ägg och en kopp socker, Gunhild, och smöret ska vara rumsvarmt, annars skär det sig...']);
                if (!c.flag(I + 'Window')) left.push(['berattare', 'Det sprakade i luren som fläsk i en stekpanna. Regnet blåste in genom det öppna fönstret, rakt på kopplingsdosan.']);
                if (!c.flag(I + 'Cord')) left.push([who, 'Och luren når bara hit ner. Sladden sitter fast under Ainas äppelskål, och jag har en hand i luren och den andra i golvet.']);
                c.seq([['kampmann', 'Tage?! Er du der endnu?! Det knitrer som en stegepande!']].concat(left));
            };
            if (c.flag(I + 'Done')) {
                if (id === 'aina_inne') { c.seq([['aina', 'Drick ditt kaffe medan det är varmt, Tage. Flygvapnet klarar sig i fem minuter.'], [who, 'Det är just det jag är rädd för.']]); return true; }
                if (id === 'telefon') { c.say(who, 'Fröken i Mellösa kopplar som en hel generalstab. Jag stör henne inte nu.'); return true; }
            }
            switch (id) {
            case 'telefon':
                if (!act) { c.say(who, 'En svart bakelittelefon. Den har burit fler dåliga nyheter än hela Dagens Eko.'); return true; }
                if (!c.flag(I + 'Answered')) {
                    c.set(I + 'Answered'); kneel(); fx.ringing = false;
                    c.seq([[who, 'Erlander. Hallå? ... Luren tar stopp halvvägs! Sladden sitter fast under Ainas äppelskål!'],
                           ['berattare', 'Sveriges statsminister, en och nittiotvå lång, fick lägga sig på knä bredvid skrivbordet med huvudet under bordskanten för att nå luren.'],
                           ['kampmann', 'Tage! Hvad i hede hule helvede laver jeres flyvevåben?! København sejler i glasskår!'],
                           ['tant', '...nej Gunhild, kanel ska du inte ha i, det tar udden av äpplena...'],
                           [who, 'Hallå?! Viggo?! Jag hör dig knappt, det sprakar som ett åskväder och jag sitter fast under skrivbordet!'],
                           [who, 'Tre saker. En tant på linjen, ett åskväder i luren och en sladd som är för kort. En i taget, Tage. En i taget.']]);
                    return true;
                }
                kneel();
                if (solved()) finish(); else status();
                return true;
            case 'vev':
                if (!act) { c.say(who, 'Väggapparaten med vev. Ett varv på veven och fröken på Mellösa växel svarar, dygnet runt, i alla väder.'); return true; }
                if (!c.flag(I + 'Answered')) { c.say(who, 'Jag ska inte veva upp fröken i Mellösa i onödan. Först får jag höra vem det är som ringer.'); return true; }
                if (c.flag(I + 'Line')) { c.say('telefonist', 'Linjen är fri, statsministern. Fru Lundkvist i Flen bakar vidare på egen hand.'); return true; }
                c.set(I + 'Line'); c.sfx('phone_crank'); fx.crankT = 1.4;
                c.seq([[who, 'Jag lägger luren på golvet, där Viggo fortsätter ropa för sig själv, och drar ett varv på veven.'], ['telefonist', 'Mellösa!'],
                       [who, 'Fröken, det här är statsministern. Jag har Köpenhamn på linjen, och ett sockerkaksrecept.'],
                       ['telefonist', 'Kära nån, det är överhörning från Flen, det blir alltid så när det regnar. Jag drar ur fru Lundkvist. Sådär!'],
                       ['tant', '...och sen in i ugnen i fyrti minu...'], [who, 'Tack, fröken. Hälsa fru Lundkvist att kakan lät utmärkt.']],
                    () => { if (solved()) finish(); });
                return true;
            case 'fonster':
                if (c.flag(I + 'Window')) { c.say(who, 'Fönstret är stängt och haspat. Nu regnar det bara på utsidan, som sig bör.'); return true; }
                if (!act) { c.say(who, 'Fönstret står på glänt och regnet blåser in över fönsterbrädan, rakt på telefonens kopplingsdosa. Den fräser lite.'); return true; }
                c.set(I + 'Window'); c.sfx('door_heavy'); fx.sash.rotation.y = 0; fx.sash.position.set(-4.9, 2.6, -4.9);
                c.seq(c.flag(I + 'Answered')
                    ? [[who, 'Jag drar igen fönstret och haspar det. Kopplingsdosan slutar fräsa.'], ['kampmann', '...kan du høre mig nu, Tage?'], [who, 'Bättre, Viggo! Mycket bättre! Nu låter du bara som en arg dansk, inte som en arg dansk i ett åskväder.']]
                    : [[who, 'Jag drar igen fönstret och haspar det. Det regnade in på kopplingsdosan. Så, nu är det i alla fall torrt.']],
                    () => { if (solved()) finish(); });
                return true;
            case 'skal':
                if (c.flag(I + 'Cord')) { c.say(who, 'Skålen ligger på sidan och äpplena har rullat åt alla håll. Sladden är fri. Aina kommer att ha synpunkter.'); return true; }
                if (!act) { c.say(who, 'Ainas största stengodsskål, full av Åkerö. Hon har ställt den på telefonpallen. Mitt på sladden till luren.'); return true; }
                if (!c.flag(I + 'Answered')) { c.say(who, 'Ainas äppelskål står bra där den står. Det är telefonen som ringer, det är den jag ska ta!'); return true; }
                c.set(I + 'Cord'); kneel(); c.sfx('bottles_clink');
                fx.cord.geometry = cordGeo(true); fx.bowlFall = sc.t;
                fx.apples.forEach((a, i) => { a.userData.roll = { t0: sc.t + i * 0.05, vx: -1.2 + i * 0.42 + (i % 2) * 0.3, vz: 0.5 + (i % 3) * 0.45 }; });
                c.seq([[who, 'Släpper jag luren en gång till tror Viggo att jag har lagt på. En hand i luren och en i golvet. Det enda jag har ledigt är en fot. Jag sträcker ut benet, sätter klacken mot skålen och... bänder.'],
                       ['berattare', 'Skålen välte med en duns och nio Åkerö rullade ut över parketten som små röda klot i ett mycket långsamt biljardparti.'],
                       [who, 'Sladden är fri! Förlåt, Aina.']],
                    () => { if (solved()) finish(); });
                return true;
            case 'betankanden': c.say(who, 'Sju betänkanden: trafiken, skolan, tjänstepensionen, och fyra som jag har glömt vad de handlar om. De ligger kvar tills Köpenhamn har lugnat sig.'); return true;
            case 'bokhylla': c.say(who, 'Statens offentliga utredningar, årgång för årgång. Och längst ner, bakom en pärm, Ainas deckare.'); return true;
            case 'portratt': c.say(who, 'Per Albin tittar ner från väggen. Han behövde aldrig svara i telefon på knä. Men han hade heller ingen överljudsfart att ta ställning till.'); return true;
            case 'radio': c.say(who, 'Radion. Hela gårdagen handlade om Ndola. Jag orkar inte sätta på den än.'); return true;
            case 'dorr_ut':
                if (c.flag(I + 'Answered') && !c.flag(I + 'Done')) c.say(who, 'Jag kan inte gå ut i trädgården med Danmarks statsminister hängande i en sladd!');
                else c.say(who, 'Ut i regnet igen? Inte förrän telefonen har tystnat.');
                return true;
            }
            return false;
        },
        update(dt, t) {
            const sc = this, fx = this.fx, gs = window.GameState, R = window.Renderer;
            sc.t = t;
            if (fx.rainIn) fx.rainIn(gs.getFlag(I + 'Window') ? 0 : dt);
            if (fx.sillDrips) fx.sillDrips.show(!gs.getFlag(I + 'Window'));      // det droppar från fönsterbrädan tills fönstret är stängt
            if (fx.regn) fx.regn.update(dt, t);
            fx.dosaSpark.intensity = !gs.getFlag(I + 'Window') && Math.sin(t * 23) > 0.86 ? 1.6 : 0;
            if (fx.crankT > 0) { fx.crankT -= dt; fx.crank.rotation.x = t * 14; }
            // lämnar han telefonen reser han sig
            const a = sc.player;
            if (a && sc.onPhone) { const dx = (gs.player.x - 640) / 640 * 6.8 - (-1.0); if (Math.abs(dx) > 0.9 || gs.player.isWalking) { sc.onPhone = false; a.pose = null; } }
            // luren: i klykan, i handen eller dinglande
            if (!gs.getFlag(I + 'Answered') || (gs.getFlag(I + 'Done') && false)) { fx.handset.position.set(-0.55, 1.2, -1.55); fx.handset.rotation.set(0, Math.PI / 2, 0); }
            else if (sc.onPhone && a) { fx.handset.position.set(a.group.position.x - 0.12, gs.getFlag(I + 'Cord') ? 1.3 : 0.66, a.group.position.z + 0.28); fx.handset.rotation.set(0.5, 0.3, 0); }
            else if (gs.getFlag(I + 'Done') && a) { fx.handset.position.set(a.group.position.x + 0.2, 1.55, a.group.position.z + 0.12); fx.handset.rotation.set(1.2, 0, 0); }
            else { fx.handset.position.set(-1.15, 0.5 + Math.sin(t * 3) * 0.03, -0.7); fx.handset.rotation.set(1.4, 0, 0); }
            fx.cord.visible = !(gs.getFlag(I + 'Done'));
            // skålen välter, äpplena rullar
            if (fx.bowlFall !== undefined) { const k = Math.min(1, (t - fx.bowlFall) / 0.5); fx.bowl.position.set(-1.7 - k * 0.6, 0.43 - k * 0.33, -1.1 + k * 0.4); fx.bowl.rotation.z = k * 1.2; }
            fx.apples.forEach(ap => {
                const r = ap.userData.roll; if (!r) return;
                const u = t - r.t0; if (u < 0) return;
                const k = 1 - Math.exp(-u * 1.4), h = ap.userData.home;
                ap.position.set(h[0] + r.vx * k, Math.max(0.085, h[1] - u * 2.2), h[2] + r.vz * k);
                ap.rotation.x = u * 6 * (1 - k); ap.rotation.z = u * 4 * (1 - k);
            });
        },
        hotspots: {}
    });
})();
