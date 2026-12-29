/**
 * ============================================================================
 * DRAKEN X — FLYGNINGEN
 *
 * Mellansekvenser (man tittar, grabbarna pratar):
 *   scene4_nordsjon    Vilse över Nordsjön. Radarn piper på franska, atlasen
 *                      från 1954 och en pilsnerflaska visar vägen.
 *   scene4_bryssel     Efterspelet: bokstäverna hänger kvar och kungen ringer.
 *                      (Själva rökskriften spakas i js/flyg/bryssel.js.)
 *   scene4_fantomer    Två Phantomplan vid vingarna och ett läxförhör i Mach 2.
 * Spelbara cockpitscener (efter Belgrad sitter man själv i baksits igen):
 *   scene4_medelhavet  Ajvargaser, sprucken syrgasslang, messmör.
 *   scene4_katanga     BALDER i läge nio, Cobran, mikrofonen som glappar,
 *                      och ultimatumet på bredaste östgötska.
 * ============================================================================
 */
(function () {
    'use strict';
    const K = window.SceneKit;
    const T = THREE;
    const { mat, glow, px, put, box, cyl, ball, cone, canvasTexture, sign, painted, skyDome, glowSprite, puff, stars, person, seated, makeDraken, makeTunnan, makeScene, hot, hotBox } = K;

    const STYLE_LASSE = { jacketColor: 0x2b5c8f, shirtColor: 0xebe4d5, pantsColor: 0x1e2733, hairColor: 0xcfa95e, pompadour: false, hairStyle: 'bald', shoulderScale: 0.96, heightScale: 1.03, jawWidth: 0.90, hat: 'helmet' };
    const STYLE_CONNY = { jacketColor: 0x7c431e, shirtColor: 0xffffff, pantsColor: 0x161d26, hairColor: 0x14110f, pompadour: false, hairStyle: 'bald', shoulderScale: 1.14, heightScale: 0.98, jawWidth: 1.08, hat: 'helmet', hatBand: 0xc8302a };

    // Säkerhetsnät: grabbarnas packning ska finnas med när flygningen börjar (t.ex. vid hopp via scenväljaren).
    function ensureBag(gs) {
        if (!window.Engine.devMode) return;
        ['messing_nyckel', 'skogaholms_messmor', 'skolatlas_1954', 'betyg_engelska', 'pilsner_tom', 'sfi_j35x'].forEach(id => gs.addItem(id));
    }
    window.SceneKitEnsureBag = ensureBag;

    // ------------------------------------------------------------------
    // Världen utanför: himmel, sol, mark som rullar, moln som far förbi
    // ------------------------------------------------------------------
    function groundTexture(kind) {
        const tex = canvasTexture(512, 512, (g, w, h) => {
            const speck = (n, col, sw, sh) => { for (let i = 0; i < n; i++) { g.fillStyle = col(); g.fillRect(Math.random() * w, Math.random() * h, sw(), sh()); } };
            if (kind === 'sea') { g.fillStyle = '#28506e'; g.fillRect(0, 0, w, h); speck(1100, () => 'rgba(' + (150 + Math.random() * 90) + ',' + (190 + Math.random() * 60) + ',255,' + (0.06 + Math.random() * 0.18) + ')', () => 6 + Math.random() * 24, () => 1 + Math.random() * 2); }
            else if (kind === 'med') { g.fillStyle = '#1b6a9a'; g.fillRect(0, 0, w, h); speck(800, () => 'rgba(255,255,255,' + (0.05 + Math.random() * 0.2) + ')', () => 4 + Math.random() * 18, () => 1 + Math.random() * 2); g.fillStyle = '#c8b070'; g.beginPath(); g.ellipse(390, 120, 50, 22, 0.4, 0, 7); g.fill(); g.fillStyle = '#5a7a3a'; g.beginPath(); g.ellipse(392, 118, 38, 14, 0.4, 0, 7); g.fill(); }
            else if (kind === 'city') { g.fillStyle = '#0c1018'; g.fillRect(0, 0, w, h); speck(1900, () => Math.random() > 0.3 ? 'rgba(255,' + (190 + Math.random() * 50) + ',120,' + (0.4 + Math.random() * 0.6) + ')' : 'rgba(60,70,90,0.5)', () => 2, () => 2); g.strokeStyle = 'rgba(255,200,120,0.3)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(Math.random() * w, 0); g.lineTo(Math.random() * w, h); g.stroke(); } }
            else if (kind === 'alps') { g.fillStyle = '#4a5a52'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = Math.random() * w, y = Math.random() * h, r = 14 + Math.random() * 34; g.fillStyle = '#39463f'; g.beginPath(); g.moveTo(x - r, y + r * 0.6); g.lineTo(x, y - r); g.lineTo(x + r, y + r * 0.6); g.fill(); g.fillStyle = '#e8eef2'; g.beginPath(); g.moveTo(x - r * 0.35, y - r * 0.4); g.lineTo(x, y - r); g.lineTo(x + r * 0.35, y - r * 0.4); g.fill(); } }
            else if (kind === 'fields') { g.fillStyle = '#5a7a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = ['#6a8a3a', '#8a8a4a', '#4a6a34', '#a89a5a'][i % 4]; g.fillRect(Math.random() * w, Math.random() * h, 30 + Math.random() * 60, 20 + Math.random() * 40); } }
            else { g.fillStyle = '#9a4a28'; g.fillRect(0, 0, w, h); speck(1000, () => 'hsla(' + (10 + Math.random() * 20) + ',55%,' + (28 + Math.random() * 25) + '%,0.4)', () => 3 + Math.random() * 20, () => 2 + Math.random() * 6); g.strokeStyle = 'rgba(60,110,40,0.5)'; g.lineWidth = 5; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(Math.random() * w, 0); g.bezierCurveTo(Math.random() * w, h * 0.3, Math.random() * w, h * 0.6, Math.random() * w, h); g.stroke(); } }
        });
        tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(5, 5);
        return tex;
    }

    function world(room, o) {
        const W = { speed: o.speed === undefined ? 0.03 : o.speed, clouds: [] };
        room.add(skyDome(o.sky, 420));
        if (o.stars) room.add(stars(o.stars, 400));
        room.add(new T.HemisphereLight(o.hemi[0], o.hemi[1], o.hemi[2]));
        const sun = new T.DirectionalLight(o.sun, o.sunI); sun.position.set(o.sunPos[0], o.sunPos[1], o.sunPos[2]); room.add(sun);
        const ss = glowSprite(o.sun, o.sunSize || 60); ss.position.set(o.sunPos[0] * 30, o.sunPos[1] * 30, o.sunPos[2] * 30); room.add(ss);
        W.groundTex = groundTexture(o.ground);
        const ground = new T.Mesh(new T.PlaneGeometry(2400, 2400), new T.MeshBasicMaterial({ map: W.groundTex, fog: false }));
        ground.rotation.x = -Math.PI / 2; ground.position.y = o.groundY === undefined ? -60 : o.groundY; room.add(ground); W.ground = ground;
        const n = o.clouds === undefined ? 34 : o.clouds;
        for (let i = 0; i < n; i++) {
            const c = puff(o.cloud || 0xffffff, 30 + Math.random() * 50, o.cloudOpacity === undefined ? 0.75 : o.cloudOpacity);
            c.position.set((Math.random() - 0.5) * 420, (o.cloudY === undefined ? -26 : o.cloudY) + (Math.random() - 0.5) * 16, -340 + Math.random() * 420);
            room.add(c); W.clouds.push(c);
        }
        W.update = (dt) => {
            W.groundTex.offset.y -= dt * W.speed;
            W.clouds.forEach(c => { c.position.z += dt * W.speed * 2600; if (c.position.z > 90) { c.position.z = -340; c.position.x = (Math.random() - 0.5) * 420; } });
        };
        return W;
    }

    /** Planet utifrån. Nosen pekar in i bilden (-z), världen far förbi. */
    function addJet(room, o = {}) {
        const jet = makeDraken({ gear: false });
        jet.rotation.order = 'YXZ'; jet.rotation.y = Math.PI;
        jet.userData.setBurner(true, o.burner || 1);
        room.add(jet);
        return jet;
    }
    const GRADE = (e, b, o) => Object.assign({ exposure: e, bloom: b, bloomThreshold: 0.85, vignette: 0.38, saturation: 1.12, shadowTint: [0.9, 0.97, 1.1], highTint: [1.1, 1.0, 0.88] }, o || {});
    /** Växlar mellan kameralägen: [[tid, {pos, look, fov}], ...] relativt planet. */
    function shots(list) {
        return function (t) {
            let cur = list[0][1];
            for (const [at, s] of list) if (t >= at) cur = s;
            const j = this.jet ? this.jet.position : { x: 0, y: 0, z: 0 }, d = typeof cur === 'function' ? cur(t) : cur;
            return { pos: [j.x + d.pos[0], j.y + d.pos[1], j.z + d.pos[2]], look: [j.x + d.look[0], j.y + d.look[1], j.z + d.look[2]], fov: d.fov || 42, sway: d.sway === undefined ? 0.08 : d.sway };
        };
    }
    function bobJet(jet, t, k = 1) { jet.position.y = Math.sin(t * 0.9) * 0.25 * k; jet.rotation.z = Math.sin(t * 0.6) * 0.07 * k; jet.rotation.x = Math.sin(t * 0.5) * 0.02 * k; }

    // ==================================================================
    // 1. NORDSJÖN (mellansekvens)
    // ==================================================================
    makeScene({
        id: 'scene4_nordsjon', mode: 'cutscene', fog: [0x8fb0cc, 0.0008], grade: GRADE(1.25, 0.4), minTime: 22,
        camera: shots([[0, { pos: [5, 2.4, 15], look: [0, 0.4, -4] }], [7, { pos: [-9, 0.6, -5], look: [0, 0.8, -3], fov: 30 }], [13, { pos: [1.2, 4.5, 3], look: [0, 0.8, -6], fov: 46 }], [18, { pos: [7, -2.2, 12], look: [0, 0.4, -6] }]]),
        build(R, gs) {
            ensureBag(gs);
            this.W = world(R.roomGroup, { sky: [[0, '#2a5a9a'], [0.42, '#8ab8e0'], [0.5, '#e8eef2'], [0.52, '#3a6080'], [1, '#28506e']], hemi: [0xcfe0ff, 0x3a5a78, 1.0], sun: 0xfff2d0, sunI: 1.5, sunPos: [-6, 7, -6], ground: 'sea', speed: 0.05 });
            this.jet = addJet(R.roomGroup);
            // det som händer i baksits: atlasen mot instrumentbrädan med en pilsnerflaska som tyngd (syns i närbilden uppifrån)
            const book = box(this.jet, 0.44, 0.03, 0.3, 0, 1.24, 3.55, mat(0x2a6a4a, 0.8)); const page = box(this.jet, 0.4, 0.012, 0.26, 0, 1.262, 3.55, mat(0xf0ecd8, 0.9));
            const bottle = cyl(this.jet, 0.035, 0.04, 0.16, 0.1, 1.33, 3.5, mat(0x5a3a1a, 0.25, 0.2, { transparent: true, opacity: 0.85 }), 8); bottle.rotation.z = Math.PI / 2;
            const weight = gs.hasItem('pilsner_tom') ? bottle : box(this.jet, 0.06, 0.028, 0.16, 0.1, 1.30, 3.5, mat(0xe4b045, 0.2, 0.8));
            bottle.visible = false;
            this.props = [book, page, weight]; this.props.forEach(p => { p.visible = false; });
        },
        always: true,
        sequence: c => [
            ['berattare', 'Någonstans över Nordsjön, senare samma förmiddag. Bakom dem låg ett Köpenhamn utan fönsterrutor. Framför dem låg, såvitt någon visste, hela resten av världen.'],
            ['lasse', 'Conny, du måste äta något. Jag har Skogaholmslimpa med messmör.'],
            ['conny', 'Aldrig i livet! Dä här ä en hermetisk kabin utan ventilation, Lasse. Den tål inget maguppror. Stoppa undan limpa!'],
            ['lasse', 'Då har vi ett annat problem. Radarn snurrar som en karusell och piper på franska. Jag har ingen aning om var vi är.'],
            ['conny', 'Du har ju karta! Den du fick i folkskolan!'],
            ['lasse', 'Folkskolans Stora Världsatlas, nittonhundrafemtiofyra. Vänta... sidan fyrtiofem, Västeuropa. Men uppslaget fjädrar ihop hela tiden!'],
            ['lasse', 'Så. ' + (c.has('pilsner_tom') ? 'En pilsnerflaska' : 'Mässingsnyckeln') + ' tvärs över som tyngd. Nu ligger boken platt mot instrumentbrädan. Sikta längs bokryggen, Conny. Den pekar rakt på Bryssel.'],
            ['conny', 'Bokryggen i siktet. Kurs Belgien! Dä här ä bättre än radar, Lasse. Radarn kan inte ens svenska.']
        ],
        onDone(c) { c.go(c.flag('pumpSafe') ? 'scene5_ambassad' : 'scene4_glapp'); },
        update(dt, t) { this.W.update(dt); bobJet(this.jet, t); this.props.forEach(p => { p.visible = t > 12.5; }); }
    });

    // ==================================================================
    // 2. BRYSSEL (mellansekvens): loopen och tre bokstäver
    // ==================================================================
    makeScene({
        id: 'scene4_bryssel', mode: 'cutscene', fog: [0x2a2a50, 0.0008], grade: GRADE(1.2, 0.7, { highTint: [1.14, 1.0, 0.84] }), minTime: 13,
        camera(t) {
            const j = this.jet.position;
            if (t < 7) return { pos: [j.x + 7, j.y + 2.6, j.z + 15], look: [j.x - 3, j.y + 1.5, j.z - 20], fov: 46, sway: 0.08 };
            return { pos: [0, -63, 66], look: [0, -14, -60], fov: 54, sway: 0.05 };      // nerifrån slottet
        },
        build(R, gs) {
            const room = R.roomGroup;
            this.W = world(room, { sky: [[0, '#0e1230'], [0.3, '#2a2a5a'], [0.44, '#7a4a6a'], [0.498, '#e89a60'], [0.505, '#141420'], [1, '#0c1018']], stars: 160, hemi: [0xa8a0e0, 0x2a2030, 0.85], sun: 0xffb070, sunI: 1.2, sunPos: [6, 0.6, -8], sunSize: 80, ground: 'city', speed: 0.004, groundY: -70, cloud: 0xffc8b0, cloudOpacity: 0.35, clouds: 14, cloudY: -40 });
            this.jet = addJet(room);
            // slottet långt där nere
            const pal = new T.Group();
            box(pal, 60, 9, 12, 0, 4.5, 0, mat(0xd8cfb8, 0.9)); box(pal, 16, 13, 14, 0, 6.5, 0, mat(0xc8bfa8, 0.9)); const dome = ball(pal, 6, 0, 13, 0, mat(0x4a5a58, 0.6)); dome.scale.y = 0.6;
            for (let i = 0; i < 24; i++) for (let r = 0; r < 2; r++) box(pal, 1.2, 2.0, 0.2, -28 + i * 2.44, 2.4 + r * 3.4, 6.1, glow(i % 5 ? 0xffd98a : 0xfff0c8)).castShadow = false;
            pal.position.set(0, -70, -30); room.add(pal);
            this.letters = ['D', 'A', 'G'].map((ch, i) => {
                const own = gs.flags.dagStreck && gs.flags.dagStreck[ch];
                const tex = own && window.FlygKit ? window.FlygKit.smokeLetter(own) : canvasTexture(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.shadowColor = 'rgba(255,240,230,0.95)'; g.shadowBlur = 26; g.fillStyle = 'rgba(255,244,236,0.95)'; g.font = 'bold 180px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 128, 136); g.fillText(ch, 130, 138); });
                const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, fog: false, color: 0xffe2d0 }));
                s.scale.set(34, 34, 1); s.position.set(-36 + i * 36, 4, -60); room.add(s); return s;
            });
            this.trail = []; for (let i = 0; i < 26; i++) { const p = puff(0xffeae0, 3, 0); room.add(p); this.trail.push(p); }
            this.hist = [];
        },
        always: true,
        sequence: [
            ['conny', 'Titta bakåt, Lasse. Dom hänger kvar.'],
            ['lasse', 'Man kan läsa det. Till och med från fel håll.'],
            ['berattare', 'Nere på Grand-Place dansade en ambassadör med sin June. Men i slottet rakt under stod kung Baudouin i fönstret och bad att få bli kopplad till Washington.'],
            ['baudouin', 'Vem vågar skriva på min himmel?! Passez-moi la Maison Blanche!']
        ],
        onDone(c) { c.go('scene5_ovala'); },
        update(dt, t) {
            this.W.update(dt);
            const j = this.jet;
            bobJet(j, t); if (t < 7) j.position.set(-6 + t * 0.6, 6 + Math.sin(t * 0.9) * 0.25, 0); else j.position.set(46 + (t - 7) * 3, 30, -70);
            this.letters.forEach((L, n) => { L.material.opacity = 0.9; L.position.x = -36 + n * 36 + t * 0.35; });
            this.hist.unshift([j.position.x, j.position.y, j.position.z]); if (this.hist.length > 80) this.hist.pop();
            this.trail.forEach((p, i) => { const h = this.hist[Math.min(this.hist.length - 1, 2 + i * 3)]; if (!h || t < 8 || t > 20.5) { p.material.opacity = 0; return; } p.position.set(h[0], h[1], h[2]); p.scale.setScalar(2 + i * 0.35); p.material.opacity = 0.7 * (1 - i / this.trail.length); });
        }
    });

    // ==================================================================
    // 3. PHANTOMPLANEN (mellansekvens)
    // ==================================================================
    function phantom(room, x, y, z, side) {
        const g = new T.Group(), body = mat(0x8a9098, 0.4, 0.3), dark = mat(0x30343a, 0.4, 0.3);
        const fus = new T.Mesh(new T.LatheGeometry([[0.05, 8], [0.5, 6.4], [0.85, 3.5], [0.9, -2], [0.75, -6], [0.6, -6.4]].map(p => new T.Vector2(p[0], p[1])), 16), body); fus.rotation.x = Math.PI / 2; g.add(fus);
        const nose = new T.Mesh(new T.ConeGeometry(0.5, 1.7, 14), dark); nose.rotation.x = Math.PI / 2; nose.position.z = 7.2; g.add(nose);
        const ws = new T.Shape(); [[0.7, 2.2], [5.8, -1.6], [5.8, -2.8], [0.7, -2.6]].forEach((p, i) => i ? ws.lineTo(p[0], p[1]) : ws.moveTo(p[0], p[1])); [[-0.7, -2.6], [-5.8, -2.8], [-5.8, -1.6], [-0.7, 2.2]].forEach(p => ws.lineTo(p[0], p[1]));
        const wing = new T.Mesh(new T.ExtrudeGeometry(ws, { depth: 0.14, bevelEnabled: false }), body); wing.rotation.x = Math.PI / 2; wing.position.y = -0.3; g.add(wing);
        [-1, 1].forEach(s => { const tp = box(g, 2.6, 0.08, 1.4, s * 1.7, 0.2, -5.6, body); tp.rotation.z = -s * 0.4; const e = glowSprite(0xff9a40, 3.2); e.position.set(s * 0.45, -0.2, -6.9); g.add(e); const st = new T.Mesh(new T.CircleGeometry(0.5, 14), new T.MeshBasicMaterial({ color: 0x1a3a8a })); st.rotation.x = -Math.PI / 2; st.position.set(s * 3.4, -0.14, -1.4); g.add(st); });
        const fs = new T.Shape(); fs.moveTo(-3.6, 0.8); fs.lineTo(-6.2, 3.2); fs.lineTo(-6.8, 3.2); fs.lineTo(-6.4, 0.8); fs.closePath();
        const fin = new T.Mesh(new T.ExtrudeGeometry(fs, { depth: 0.1, bevelEnabled: false }), body); fin.rotation.y = -Math.PI / 2; fin.position.x = 0.05; g.add(fin);
        const can = ball(g, 1, 0, 0.85, 3.6, mat(0x1a3550, 0.1, 0.5, { transparent: true, opacity: 0.8 })); can.scale.set(0.45, 0.42, 1.8);
        g.position.set(x, y, z); g.rotation.y = Math.PI;
        g.traverse(o => { if (o.isMesh) o.castShadow = false; });
        room.add(g); return g;
    }
    makeScene({
        id: 'scene4_fantomer', mode: 'cutscene', fog: [0x6a7a98, 0.0008], grade: GRADE(1.2, 0.5), minTime: 22,
        camera: shots([[0, { pos: [0, 5, 26], look: [0, 0.5, -6], fov: 46 }], [8, { pos: [-13, 1.5, -9], look: [4, 0.6, 2], fov: 34 }], [15, { pos: [4, 2.2, 13], look: [0, 0.4, -5] }]]),
        build(R, gs) {
            ensureBag(gs);
            this.W = world(R.roomGroup, { sky: [[0, '#1a2a6a'], [0.36, '#5a70b0'], [0.47, '#e8a880'], [0.5, '#ffd8a0'], [0.515, '#4a5a52'], [1, '#39463f']], stars: 60, hemi: [0xbcd0f0, 0x405a70, 0.9], sun: 0xffc890, sunI: 1.4, sunPos: [7, 1.4, -8], sunSize: 70, ground: 'alps', speed: 0.045, cloud: 0xffd8c0, cloudOpacity: 0.6 });
            this.jet = addJet(R.roomGroup);
            this.ph = [phantom(R.roomGroup, -15, 1, 5, -1), phantom(R.roomGroup, 15, 1, 5, 1)];
        },
        always: true,
        sequence: [
            ['berattare', 'Över Alperna, i den sista solen, fick Tors Vrede sällskap. Två amerikanska Phantomplan lade sig längs vingarna, så nära att Lasse kunde se färgen på piloternas hjälmar.'],
            ['amerikan', 'Grabbar, dra av på gasen! Våra efterbrännkammare kokar!'],
            ['conny', 'Lasse! Nån pratar utrikiska i radion! Dä ä du som har trea i engelska!'],
            ['lasse', 'Hello sir mister pilot! Jag har läxförhör på måndag! Vad heter efterbrännkammare på engelska?'],
            ['amerikan', 'Did you ask for homework help at Mach two?! The word is afterburner!', 'en-US'],
            ['amerikan', 'Och vår ambassadör i Bryssel hälsar och tackar. Rökskriften fick honom att äntligen våga fria till sin fästmö!'],
            ['kennedy', 'Hörde du, Baudouin? Kärleken spirar utan belgisk byråkrati. Skicka dem en ask praliner!'],
            ['berattare', 'Och så slängde presidenten på luren, med halva skrivbordet i blöt och en cigarr i mungipan.'],
            ['lasse', 'Afterburner. Det ska jag skriva upp.'],
            ['conny', 'Skriv upp Belgrad mä. Bränslemätarn står på rött å klocka ä snart midnatt.']
        ],
        onDone(c) { c.go('scene4_belgrad'); },
        update(dt, t) { this.W.update(dt); bobJet(this.jet, t); this.ph.forEach((p, i) => { p.position.y = 1 + Math.sin(t * 0.8 + i * 2) * 0.35; p.rotation.z = Math.sin(t * 0.6 + i) * 0.05; p.position.z = 5 + Math.sin(t * 0.3 + i) * 1.2; }); }
    });

    // ------------------------------------------------------------------
    // Cockpit inifrån (spelbar): kameran sitter bakom Lasses axel
    // ------------------------------------------------------------------
    const CAM_IN = { pos: [1.25, 2.35, 3.3], look: [-0.25, 1.15, -1.6], sway: 0.012, fov: 50 };
    function cockpit(R, gs, o) {
        const room = R.roomGroup, fx = this.fx, pod = new T.Group();
        this.W = world(room, Object.assign({ groundY: -80, cloudY: -30 }, o));
        const frame = mat(0x5a626c, 0.5, 0.3), dark = mat(0x2a2e34, 0.6, 0.2), seatM = mat(0x3a4a3a, 0.85), skin = mat(0xcfd6dd, 0.35, 0.4);
        // nosen framför vindrutan
        const nose = new T.Mesh(new T.LatheGeometry([[0.02, 7.2], [0.2, 6.2], [0.5, 4.6], [0.8, 2.6]].map(p => new T.Vector2(p[0], p[1])), 20), skin); nose.rotation.x = -Math.PI / 2; nose.position.set(0, 0.55, 0.2); pod.add(nose);
        const anti = new T.Mesh(new T.PlaneGeometry(0.7, 3.4), mat(0x15181c, 0.9)); anti.rotation.x = -Math.PI / 2 + 0.11; anti.position.set(0, 1.12, -4.1); pod.add(anti);
        // vingrötter åt sidorna
        [-1, 1].forEach(s => { const w = box(pod, 3.2, 0.1, 5.0, s * 2.6, 0.45, -0.6, skin); w.rotation.y = s * 0.5; w.rotation.z = -s * 0.03; });
        // huvens bågar och vindrutans ram
        [-1.9, -0.2, 1.5].forEach(z => { const h = new T.Mesh(new T.TorusGeometry(1.05, 0.045, 8, 26, Math.PI), frame); h.position.set(0, 0.95, z); h.scale.set(1, 1.15, 1); pod.add(h); });
        const post = box(pod, 0.05, 0.9, 0.05, 0, 1.7, -2.15, frame); post.rotation.x = -0.5;
        [-1, 1].forEach(s => { box(pod, 0.09, 0.12, 4.6, s * 1.05, 0.95, -0.2, frame); box(pod, 0.5, 0.75, 4.6, s * 0.82, 0.55, -0.2, dark); });
        // främre instrumentbräda med mätare och radar
        const dash = box(pod, 1.5, 0.55, 0.2, 0, 1.12, -1.75, dark);
        const gauges = painted(pod, 0.86, 0.36, -0.28, 1.14, -1.64, (g, w, h) => { g.fillStyle = '#0d1014'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const cx = 30 + (i % 4) * 62, cy = 30 + Math.floor(i / 4) * 54; g.fillStyle = '#e8e2c8'; g.beginPath(); g.arc(cx, cy, 22, 0, 7); g.fill(); g.strokeStyle = '#b01818'; g.lineWidth = 3; const a = i * 1.7 + 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17); g.stroke(); } }, { glow: true });
        const radar = new T.Mesh(new T.CircleGeometry(0.2, 24), new T.MeshBasicMaterial({ map: canvasTexture(128, 128, (g, w, h) => { g.fillStyle = '#04140a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,255,120,0.6)'; g.lineWidth = 2; [20, 40, 60].forEach(r => { g.beginPath(); g.arc(64, 64, r, 0, 7); g.stroke(); }); for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(120,255,160,0.9)'; g.beginPath(); g.arc(30 + Math.random() * 70, 30 + Math.random() * 70, 2.5, 0, 7); g.fill(); } }) }));
        radar.position.set(0.42, 1.14, -1.64); pod.add(radar);
        fx.sweep = new T.Group(); const sw = new T.Mesh(new T.PlaneGeometry(0.2, 0.012), new T.MeshBasicMaterial({ color: 0x66ff99, transparent: true, opacity: 0.8 })); sw.geometry.translate(0.1, 0, 0); fx.sweep.add(sw); fx.sweep.position.set(0.42, 1.14, -1.63); pod.add(fx.sweep);
        // Connys stol och Conny (framsits)
        box(pod, 0.62, 1.0, 0.14, 0, 0.75, -0.55, seatM); box(pod, 0.4, 0.28, 0.16, 0, 1.38, -0.55, mat(0x15181c, 0.6));
        // baksits: Lasses stol, hans panel åt höger (radio, BALDER, mikrofon) och väskan åt vänster
        box(pod, 0.62, 0.9, 0.14, -0.05, 0.6, 1.25, seatM);
        const rp = box(pod, 0.34, 0.5, 1.1, 0.72, 1.0, 0.75, dark); rp.rotation.z = 0.25;
        const radio = box(pod, 0.05, 0.2, 0.36, 0.56, 1.2, 1.05, mat(0x3a3f46, 0.45, 0.35)); radio.rotation.z = 0.25;
        fx.radioLamp = ball(pod, 0.022, 0.55, 1.32, 1.18, glow(0x66ff66)); fx.radioLamp.castShadow = false;
        for (let i = 0; i < 3; i++) { const k = cyl(pod, 0.03, 0.03, 0.03, 0.555, 1.2, 0.93 + i * 0.12, mat(0xc8c8c8, 0.3, 0.6), 8); k.rotation.z = Math.PI / 2 + 0.25; }
        const bag = box(pod, 0.4, 0.3, 0.5, -0.72, 0.75, 1.15, mat(0x6a4426, 0.85)); box(pod, 0.42, 0.06, 0.2, -0.72, 0.92, 1.15, mat(0x4a2e18, 0.85));
        const stick = cyl(pod, 0.022, 0.03, 0.5, 0, 0.72, -1.0, mat(0x15171a, 0.5, 0.3), 8); stick.rotation.x = -0.25; fx.stick = stick;
        room.add(pod); fx.pod = pod;
        fx.conny = seated(R, 'conny', STYLE_CONNY, 0, 0.62, -0.78, Math.PI, 1.0);
        fx.lasse = seated(R, 'lasse', STYLE_LASSE, -0.05, 0.5, 1.0, Math.PI, 1.0);
        const reg = (mesh, id, name) => R.registerInteractive(mesh, { id, name, walkX: 640, walkY: 600 });
        reg(radar, 'cockpit_radar', 'Radarn'); reg(gauges, 'cockpit_instrument', 'Instrumenttavlan'); reg(radio, 'cockpit_radio', 'Pilotradion'); reg(bag, 'cockpit_bag', 'Lasses läderväska');
        reg(fx.conny.hitbox, 'cockpit_conny', 'Conny (vid spaken)');
        const hb = (w, h, d, x, y, z, id, name) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); pod.add(m); reg(m, id, name); return m; };
        return { pod, reg, hb, dark, frame };
    }
    function updateCockpit(dt, t) {
        const fx = this.fx; this.W.update(dt);
        if (fx.sweep) fx.sweep.rotation.z -= dt * (fx.sweepSpeed || 2.4);
        if (fx.radioLamp) fx.radioLamp.material.color.set(Math.sin(t * 4) > 0 ? 0x66ff66 : 0x1a4a1a);
        const sh = fx.shake || 0;
        if (fx.pod) { fx.pod.position.set(Math.sin(t * 31) * sh, Math.cos(t * 37) * sh + Math.sin(t * 0.8) * 0.01, 0); fx.pod.rotation.z = Math.sin(t * 0.6) * 0.012 + Math.sin(t * 23) * sh * 0.6; }
    }

    // ==================================================================
    // 4. MEDELHAVET (spelbar): ajvargaser och en sprucken syrgasslang
    // ==================================================================
    makeScene({
        id: 'scene4_medelhavet', mode: 'cutscene', fog: [0x6aa0d0, 0.0008], grade: GRADE(1.15, 0.35), camera: CAMERA_FN(),
        build(R, gs) {
            ensureBag(gs);
            const c = cockpit.call(this, R, gs, { sky: [[0, '#1a60b0'], [0.4, '#5aa8e8'], [0.495, '#cce4f5'], [0.505, '#1b6a9a'], [1, '#155a86']], hemi: [0xc0e0ff, 0x2a6a9a, 1.0], sun: 0xfff0c0, sunI: 1.6, sunPos: [1, 7, -5], ground: 'med', speed: 0.04 });
            const fx = this.fx;
            // syrgasmask på en krok + slangen ner till regulatorn
            const mask = new T.Group(); const cup = ball(mask, 0.09, 0, 0, 0, mat(0x2a3a2a, 0.7)); cup.scale.set(1, 1.2, 0.8); box(mask, 0.26, 0.03, 0.02, 0, 0.03, -0.04, mat(0x15181c, 0.8));
            mask.position.set(-0.62, 1.22, 0.7); c.pod.add(mask);
            fx.hose = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-0.62, 1.16, 0.7], [-0.7, 0.95, 0.62], [-0.78, 0.9, 0.85], [-0.8, 0.7, 0.95]].map(p => new T.Vector3(p[0], p[1], p[2]))), 16, 0.022, 6), mat(0x14181c, 0.8)); c.pod.add(fx.hose);
            fx.patch = ball(c.pod, 0.04, -0.75, 0.92, 0.75, mat(0xc47d2b, 0.6)); fx.patch.visible = gs.getFlag('medelhavetSolved');
            c.hb(0.34, 0.6, 0.4, -0.7, 1.0, 0.75, 'cockpit_hose', 'Syrgasmasken och slangen');
            fx.gas = []; for (let i = 0; i < 16; i++) { const p = puff(0x9ad06a, 0.5, 0.3); c.pod.add(p); p.userData.ph = Math.random(); fx.gas.push(p); }
            fx.hiss = []; for (let i = 0; i < 4; i++) { const p = puff(0xffffff, 0.12, 0.5); c.pod.add(p); fx.hiss.push(p); }
        },
        sequence: [
            ['berattare', 'Onsdag förmiddag, över Medelhavet. I Belgrad hade allt gått bra. Det var först på niotusen meters höjd som ajvarn slog till med full kraft.'],
            ['conny', 'Lasse... den där lingonsylten... ja tror inte dä va lingon.'],
            ['lasse', 'Kabinen fylls av gas och trycket stiger! Jag ser inte instrumenten! Jag måste ha på mig syrgasmasken innan jag svimmar!']
        ],
        interact(c, id, verb, item) {
            const fx = this.fx;
            if (c.flag('medelhavetSolved')) { c.say('lasse', 'Masken håller tätt. Messmör. Vem hade trott det.'); return true; }
            if (id === 'cockpit_hose') {
                if (verb === 'TITTA PÅ') { c.set('medelMask'); c.say('lasse', 'Syrgasmasken hänger på sin krok. Men det pyser om gummislangen: en spricka, lång som ett lillfinger. All syrgas försvinner ut i kabinen!'); return true; }
                if (verb === 'ANVÄND' && item === 'skogaholms_messmor') {
                    c.set('medelhavetSolved'); c.sfx('pickup'); fx.patch.visible = true;
                    c.seq([['lasse', 'Tuben med fjällbrynt messmör! Jag smetar ett tjockt lager över hela sprickan.'],
                           ['conny', 'Messmör på en syrgasslang?! Dä stelnar ju aldrig!'],
                           ['lasse', 'Det är minus femtio utanför, Conny. Känn! Hårt som betong. Masken håller tätt!'],
                           ['conny', 'Då ä dä första gången i världshistorien som den där limpa har räddat nån.'],
                           ['lasse', 'Kurs sydost. Enligt atlasen ligger Addis Abeba mellan två häftklamrar på sidan åttioett.']], () => c.go('scene4_addis'));
                    return true;
                }
                if (verb === 'ANVÄND' && item === 'tito_champagne') { c.say('lasse', 'Korka upp bubbelvin i en kabin som redan är full av gas? Då lyfter huven av sig själv.'); return true; }
                if (verb === 'ANVÄND' && item === 'skolatlas_1954') { c.say('lasse', 'Jag viftar med atlasen. Nu luktar hela Europa ajvar, från sidan tolv till sidan nittio.'); return true; }
                if (verb === 'ANVÄND' && item) { c.say('lasse', 'Det tätar ingen slang. Jag behöver något kladdigt som stelnar i kyla.'); return true; }
                c.set('medelMask');
                c.seq([['lasse', 'Jag tar masken... men det pyser! Gummislangen har en spricka och all syrgas försvinner ut!'], ['conny', 'Laga den då! Mä va som helst! Ja ser tre horisonter!']]);
                return true;
            }
            if (id === 'cockpit_conny' && item === 'skogaholms_messmor') { c.say('conny', 'TA BORT LIMPA! Ja kan inte ens titta på den! Smörj in nåt annat mä den!'); return true; }
            return false;
        },
        update(dt, t) {
            updateCockpit.call(this, dt, t);
            const fx = this.fx, solved = window.GameState.getFlag('medelhavetSolved');
            fx.gas.forEach((p, i) => { const k = (t * 0.12 + p.userData.ph) % 1; p.position.set(-0.3 + Math.sin(i * 2.4 + t * 0.4) * 0.5, 0.7 + k * 1.1, -0.9 + (i % 5) * 0.45); p.material.opacity = solved ? Math.max(0, p.material.opacity - dt * 0.2) : 0.28 * Math.sin(k * Math.PI); p.scale.setScalar(0.4 + k * 0.5); });
            fx.hiss.forEach((p, i) => { const k = (t * 1.6 + i / 4) % 1; p.position.set(-0.75 - k * 0.25, 0.92 + k * 0.15, 0.75 + k * 0.1); p.material.opacity = solved ? 0 : 0.6 * (1 - k); p.scale.setScalar(0.06 + k * 0.2); });
            fx.shake = solved ? 0.002 : 0.006;
        },
        hotspots: {
            cockpit_radar: { look: ['lasse', 'Radarn är lugn. Fiskebåtar, en färja och ett eko som jag tror är Kreta.'] },
            cockpit_instrument: { look: ['conny', 'Kabintrycket stiger. Nåla pekar på nåt som ja skulle vilja översätta mä "ajvar".'] },
            cockpit_radio: { look: ['lasse', 'Radion spelar italiensk schlager. Det blir inte bättre av att höra den genom ett gasmoln.'] },
            cockpit_conny: { look: ['lasse', 'Conny är grön i ansiktet men håller kursen. Stoltheten håller honom uppe. Den och säkerhetsbältet.'], other: ['conny', 'Ge mej inget ätbart, Lasse. Inget. Aldrig mer.'] },
            cockpit_bag: { look: ['lasse', 'Atlasen. Förarinstruktionen. Och längst ner något som har klibbat fast i fodret. Limpan!'] }
        }
    });

    // ==================================================================
    // 5. KATANGA (spelbar)
    // ==================================================================
    makeScene({
        id: 'scene4_katanga', mode: 'cutscene', fog: [0xc08a60, 0.0012], grade: GRADE(1.15, 0.5, { highTint: [1.14, 1.0, 0.84] }), camera: CAMERA_FN(),
        build(R, gs) {
            ensureBag(gs); if (window.Engine.devMode && !gs.hasItem('tito_champagne')) gs.addItem('tito_champagne');
            const c = cockpit.call(this, R, gs, { sky: [[0, '#241a3a'], [0.36, '#6a3a4a'], [0.47, '#d0804a'], [0.5, '#f4c890'], [0.51, '#7a3a20'], [1, '#6a3018']], stars: 50, hemi: [0xffd0a0, 0x6a2a10, 0.9], sun: 0xffc080, sunI: 1.3, sunPos: [-5, 0.8, -8], sunSize: 70, ground: 'red', speed: 0.02, groundY: -34, cloud: 0xffd8b8, cloudOpacity: 0.4, clouds: 12, cloudY: -18 });
            const fx = this.fx, room = R.roomGroup;
            // palatset med trädgård, stängsel och rabatter, långt där nere
            const pal = new T.Group();
            box(pal, 22, 5, 9, 0, 2.5, 0, mat(0xf0e6d2, 0.9)); box(pal, 23, 0.7, 10, 0, 5.3, 0, mat(0x9a6a3a, 0.8));
            for (let i = 0; i < 10; i++) cyl(pal, 0.4, 0.45, 4.6, -9.5 + i * 2.1, 2.3, 4.9, mat(0xfff4dc, 0.7), 10);
            for (let i = 0; i < 16; i++) { const f = ball(pal, 0.9, -15 + (i % 8) * 4.2, 0.3, 9 + Math.floor(i / 8) * 4, mat([0xd23a4a, 0xf0c030, 0xd06ab0][i % 3], 0.8)); f.scale.y = 0.4; }
            fx.fence = []; for (let i = 0; i < 18; i++) { const p = box(pal, 0.14, 2.2, 0.14, -19 + i * 2.2, 1.1, 18, mat(0x2a2a2e, 0.6)); fx.fence.push(p); }
            pal.position.set(0, -34, -46); room.add(pal); fx.pal = pal;
            fx.guns = []; for (let i = 0; i < 12; i++) { const gun = box(room, 0.12, 0.12, 1.6, -14 + Math.random() * 28, -20, -32 + Math.random() * 8, mat(0x14171a, 0.4, 0.6)); gun.userData = { vy: -3 - Math.random() * 5, y0: -12 - Math.random() * 10 }; gun.visible = false; fx.guns.push(gun); }
            // svenska flygvapnet bakom dem: Tunnor i FN-vitt
            fx.tunnor = [[-22, 3, -40], [24, 5, -55], [-34, 8, -70], [36, 2, -80]].map(([x, y, z]) => { const j = makeTunnan({ un: true, color: 0xf2f2ee }); j.position.set(x, y, z); j.rotation.y = Math.PI; j.visible = false; room.add(j); return j; });
            // BALDER II: vred på Lasses panel, mikrofon till den yttre högtalaren
            const dial = cyl(c.pod, 0.06, 0.06, 0.03, 0.55, 1.08, 0.62, mat(0xe2bc66, 0.4, 0.5), 14); dial.rotation.z = Math.PI / 2 + 0.25; fx.dial = dial;
            sign(c.pod, 'BALDER II', 0.26, 0.06, 0.545, 1.18, 0.62, { bg: '#15181c', fg: '#7fe0ff', font: 60, border: false, ry: -Math.PI / 2 + 0.0 });
            c.hb(0.2, 0.28, 0.26, 0.56, 1.1, 0.62, 'cockpit_balder', 'BALDER II (vred med nio lägen)');
            const mic = new T.Group(); cyl(mic, 0.03, 0.04, 0.2, 0, 0, 0, mat(0x3a3a42, 0.4, 0.5), 10); ball(mic, 0.05, 0, 0.13, 0, mat(0x9a9a9a, 0.3, 0.6)); mic.position.set(0.5, 1.02, 1.35); mic.rotation.z = 0.5; c.pod.add(mic); fx.mic = mic;
            c.hb(0.24, 0.36, 0.24, 0.5, 1.08, 1.35, 'cockpit_mic', 'Mikrofonen till den yttre högtalaren');
            fx.dawn = glowSprite(0xfff4d8, 400, 0); fx.dawn.position.set(0, 10, -120); room.add(fx.dawn);
            fx.dawnLight = new T.PointLight(0xfff0d0, 0, 400); fx.dawnLight.position.set(0, 6, -10); room.add(fx.dawnLight);
            fx.shake = 0.012; fx.sweepSpeed = 7;
            if (gs.getFlag('katangaBalder')) { fx.tunnor.forEach(j => { j.visible = true; }); }
        },
        sequence: [
            ['berattare', 'Torsdag, strax före gryningen. Katangas röda jord låg svart under dem, och någonstans därnere stod Moïse Tshombes palats, vaktat av legosoldater med blickar kalla som pansarstål.'],
            ['conny', 'Aj! Böngrytan, Lasse! Dunderböna slår volter i buken! Ja kan inte hålla spaken still!'],
            ['legosoldat', 'Radarn visar ett föremål som hoppar i sidled, upp och ner, och baklänges! Mon capitaine, det där är inget flygplan. Det är ett ufo!'],
            ['lasse', 'De tror att vi är ett ufo! Conny, det är ju lysande. Hade vi bara haft något som LYSTE också...'],
            ['berattare', 'I vår skröna hade FN fått uppgifter om att fyra män ur palatsvakten kunde ha varit inblandade i katastrofen vid Ndola. Nu ville pojkarna få dem ställda inför rätta.']
        ],
        interact(c, id, verb, item) {
            const fx = this.fx, gs = c.gs;
            if (id === 'cockpit_bag') {
                c.say('lasse', c.has('tito_champagne') ? 'Titos bubbelvin! Flaskan har en botten som en slägga.' :
                    'Atlasen, förarinstruktionen och den där mässingsnyckeln som väger ett halvt kilo.');
                return true;
            }
            const ultimatum = () => c.choose([
                ['"Legosoldater! Marschera till gränsen och låt er gripas av svensk polis!"', () => end([['lasse', 'LEGOSOLDATER I KATANGA! Dä här ä Lasse från Linköping! Ni ska marschera till gränsen mot Nordrhodesia å låta er gripas av svensk polis! Mä Yale-handbojor!']])],
                ['"I Dag Hammarskjölds namn: lägg ner vapnen och gå hem."', () => end([['lasse', 'LEGOSOLDATER! I Dag Hammarskjölds namn: lägg ner vapnen! Å gå sen till gränsen mot Nordrhodesia, där står svensk polis å väntar mä Yale-handbojor! Dä ä inte ett förslag!']])],
                ['"Det här är ett ufo. Från Östergötland."', () => end([['lasse', 'JORDBOR I KATANGA! Dä här ä ett ufo! Från Östergötland! Vi har kommit för å hämta er, å uppsamlingsplatsen ä gränsen mot Nordrhodesia! Svensk polis håller i handbojera! Dä ä Yale!']])]
            ]);
            const end = (lines) => c.seq(lines.concat([
                ['legosoldat', 'Vad säger rösten från himlen? Vilket språk är det?'],
                ['berattare', 'Ingen i Katanga förstod ett ord östgötska. Men alla förstod tonen. Det var tonen hos en sextonåring som har flugit jorden runt på en limpa och inte tänker ta nej för ett svar.'],
                ['conny', 'Dom går, Lasse! Hela bunten! I led, mot gränsen! Å titta bakom oss: Tunnor! Hela svenska flygvapnet!'],
                ['lasse', 'Erlander har skickat upp allt som kan flyga. Vi är inte ensamma längre, Conny.']]),
                () => { c.set('katangaSolved'); c.go('scene8_lotteri'); });
            if (id === 'cockpit_balder') {
                if (c.flag('katangaBalder')) { c.say('lasse', 'BALDER står på nio och hela himlen lyser. Jag rör inte vredet igen förrän vi är hemma.'); return true; }
                if (verb === 'TITTA PÅ') { c.say('lasse', 'Ett vred märkt BALDER två, med nio lägen. Det var det här Ragnarök skrev om på ritningen. Vad stod det nu i instruktionen?'); return true; }
                if (item === 'sfi_j35x') { c.set('balderRead'); c.seq([['lasse', 'Förarinstruktionen, bilaga B. "BALDER två, landningsljus av experimenttyp. Läge ett till åtta: belysning. Läge nio: full gryning, två miljoner candela. Används ALDRIG inomhus."'], ['conny', 'Vi ä inte inomhus, Lasse. Vi ä så långt från inomhus man kan komma.']]); return true; }
                if (item) { c.say('lasse', 'Det hjälper inte mot ett vred. Men det står säkert något om BALDER i förarinstruktionen.'); return true; }
                if (!c.flag('balderRead') && !c.flag('balderNoseKnown')) { c.say('lasse', 'Nio lägen och ingen aning om vad de gör. Jag vrider inte på något förrän jag har läst på. Förarinstruktionen!'); return true; }
                c.set('katangaBalder'); c.sfx('relay_clack'); fx.dawnT = this.t; fx.dial.rotation.x = 2.4;
                c.seq([['lasse', 'Läge nio. Full gryning. Håll för ögonen, Conny!'],
                       ['berattare', 'Under nosen på Tors Vrede tändes två miljoner candela. Över Katanga gick solen upp, en hel timme för tidigt och från alldeles fel håll.'],
                       ['legosoldat', 'Solen! Solen går upp i väster! Och den hoppar!'],
                       ['conny', 'Nu tar vi kobran en gång till! Håll i dej!'],
                       ['berattare', 'Rakt över palatset ryckte Conny spaken bakåt. Tors Vrede ställde sig på stjärten, tryckvågen blåste omkull staketen, och legosoldaterna kastade sina vapen i rabatterna.'],
                       ['lasse', 'Nu ultimatumet, i den yttre högtalaren! ... Det kommer bara knaster! Kabinkylan har fått kontakten att glappa!'],
                       ['conny', 'Ja kan inte hänga i luften hur länge som helst, Lasse! Fixa mikrofon!']],
                    () => { fx.cobra = true; });
                return true;
            }
            if (id === 'cockpit_mic') {
                if (!c.flag('katangaBalder')) { c.say('lasse', 'Mikrofonen till den yttre högtalaren. Den sparar vi tills vi har deras fulla uppmärksamhet.'); return true; }
                if (c.flag('katangaMic')) { ultimatum(); return true; }
                if (verb === 'ANVÄND' && item === 'tito_champagne') {
                    c.set('katangaMic'); c.sfx('bottles_clink');
                    c.seq([['lasse', 'Jag bankar på mikrofonen med botten av Titos bubbelvinsflaska. En gång. Två gånger. Tre...'], ['conny', 'Dä sprakade! Kontakten hoppade rätt! Du hörs över hela sta, Lasse! Säj nåt!']], ultimatum);
                    return true;
                }
                if (verb === 'ANVÄND' && item === 'messing_nyckel') {
                    c.set('katangaMic'); c.sfx('relay_clack');
                    c.seq([['lasse', 'Jag knackar med mässingsnyckelns tjocka ände mot mikrofonens hölje. Hallå?'],
                           ['conny', 'Ta dä lugnt! Du hörs ända hem te Linköping!'],
                           ['lasse', 'Samma nyckel till flygplanet och till utrikespolitiken. Det ska farsan få höra.']], ultimatum);
                    return true;
                }
                if (verb === 'ANVÄND' && item === 'pilsner_tom') { c.say('lasse', 'Pilsnerflaskan är för lätt. Jag behöver något tyngre. Metall, kanske?'); return true; }
                if (verb === 'ANVÄND' && item) { c.say('lasse', 'Det får inte kontakten att hoppa rätt. Jag behöver något tungt och hårt att banka med.'); return true; }
                c.say('lasse', 'Hallå? Hallå?! Bara knaster. Kontakten glappar. Farsan min brukar slå på radion hemma, med något tungt.');
                return true;
            }
            return false;
        },
        update(dt, t) {
            updateCockpit.call(this, dt, t);
            const fx = this.fx, gs = window.GameState; this.t = t;
            if (fx.dawnT !== undefined) { const k = Math.min(1, (t - fx.dawnT) / 2.5); fx.dawn.material.opacity = k * 0.85; fx.dawnLight.intensity = k * 2.2; fx.tunnor.forEach(j => { j.visible = k > 0.6; }); }
            else if (gs.getFlag('katangaBalder')) { fx.dawn.material.opacity = 0.85; fx.dawnLight.intensity = 2.2; }
            fx.tunnor.forEach((j, i) => { j.position.y += Math.sin(t * 0.8 + i) * dt * 0.4; });
            if (fx.cobra || gs.getFlag('katangaBalder')) {
                fx.shake = gs.getFlag('katangaSolved') ? 0.003 : 0.016; this.W.speed = 0;
                fx.fence.forEach((p, i) => { p.rotation.x = Math.min(1.45, p.rotation.x + dt * (1.5 + (i % 3) * 0.5)); });
                fx.guns.forEach(g => { g.visible = !gs.getFlag('katangaMic'); g.position.y += g.userData.vy * dt; g.rotation.x += dt * 3; if (g.position.y < -33) g.position.y = g.userData.y0; });
            }
        },
        hotspots: {
            cockpit_radar: { look: ['conny', 'Radarn visar ett stort eko: palatset. Å en massa små som springer åt olika håll.'] },
            cockpit_instrument: { look: ['lasse', 'Höjdmätaren står på trettio meter och fartmätaren på noll. Enligt instruktionen ska det inte gå.'] },
            cockpit_radio: { look: ['lasse', 'Radion sprakar av röster på franska. Ordet "ufo" låter likadant på alla språk.'] },
            cockpit_conny: { look: ['lasse', 'Conny håller planet i luften med tungan i mungipan och magen i uppror. Han har aldrig flugit bättre.'], other: ['conny', 'Lasse, ja har händera fulla! Å magen!'] }
        }
    });

    function CAMERA_FN() { return CAM_IN; }
})();
