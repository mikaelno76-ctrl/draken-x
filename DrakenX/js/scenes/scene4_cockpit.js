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
    const clamp01 = (x) => Math.max(0, Math.min(1, x));
    const ease = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };

    /**
     * F4H-1 Phantom II så som flottan flög den 1961: måsgrå ovansida, vit buk, svart nos.
     * Kännetecknen finns med: de uppvinklade yttervingarna, de nedhängande stabilisatorerna,
     * två motorutlopp under stjärtbommen, luftintagen vid förarkabinen och två man under huven.
     * Nosen åt +z, måtten i meter (planet är nitton meter långt, en fjärdedel längre än Draken).
     */
    function phantom(room, x, y, z, side) {
        const g = new T.Group(), top = mat(0xb9bdc2, 0.42, 0.3), white = mat(0xeeeeea, 0.5, 0.15), black = mat(0x15171a, 0.45, 0.2), steel = mat(0x3a3c42, 0.35, 0.6);
        const lathe = (pts, m, seg = 18) => { const q = new T.Mesh(new T.LatheGeometry(pts.map(v => new T.Vector2(v[0], v[1])), seg), m); q.rotation.x = Math.PI / 2; g.add(q); return q; };
        const flat = (pts, depth, m) => { const sh = new T.Shape(); pts.forEach((v, k) => k ? sh.lineTo(v[0], v[1]) : sh.moveTo(v[0], v[1])); sh.closePath(); const q = new T.Mesh(new T.ExtrudeGeometry(sh, { depth, bevelEnabled: false }), m); g.add(q); return q; };
        // kropp: övre kroppen löper ut i stjärtbommen, de två motorgondolerna ligger under och vid sidan
        const fus = lathe([[0.02, 8.6], [0.3, 7.9], [0.58, 6.6], [0.84, 4.9], [0.95, 2.6], [0.98, 0], [0.9, -3], [0.62, -5.6], [0.4, -7.6], [0.26, -8.7]], top); fus.scale.set(1, 1, 0.94);
        const radome = lathe([[0.02, 10.2], [0.16, 9.6], [0.3, 8.9], [0.42, 8.2], [0.5, 7.5]], black, 14); radome.rotation.x = Math.PI / 2 + 0.05; radome.position.y = -0.03;
        const glare = box(g, 0.5, 0.03, 2.0, 0, 0.72, 7.0, black); glare.rotation.x = 0.26;
        [-1, 1].forEach(sd => {
            const nac = lathe([[0.66, 4.2], [0.76, 2.5], [0.8, -1], [0.74, -4.4], [0.62, -5.9]], top, 14); nac.position.set(sd * 0.72, -0.34, 0);
            const belly = lathe([[0.6, 4.0], [0.7, 2.5], [0.74, -1], [0.68, -4.4]], white, 12); belly.position.set(sd * 0.72, -0.44, 0); belly.scale.set(1, 1, 0.9);
            // luftintag med avskiljarplåt
            box(g, 0.62, 1.05, 1.5, sd * 1.12, -0.05, 4.3, top); const mouth = new T.Mesh(new T.PlaneGeometry(0.5, 0.92), new T.MeshBasicMaterial({ color: 0x07090c })); mouth.position.set(sd * 1.12, -0.05, 5.06); g.add(mouth);
            box(g, 0.04, 1.2, 1.3, sd * 0.8, -0.02, 5.2, white); box(g, 0.64, 0.08, 0.16, sd * 1.12, 0.5, 5.02, mat(0xb01c1c, 0.5));
            // motorutlopp under stjärtbommen
            const noz = cyl(g, 0.5, 0.58, 1.0, sd * 0.66, -0.4, -6.3, steel, 16); noz.rotation.x = Math.PI / 2;
            const hot = new T.Mesh(new T.CircleGeometry(0.46, 16), new T.MeshBasicMaterial({ color: 0xff8a3a, fog: false })); hot.position.set(sd * 0.66, -0.4, -6.82); hot.rotation.y = Math.PI; g.add(hot);
            const e = glowSprite(0xffa050, 2.6, 0.8); e.position.set(sd * 0.66, -0.4, -7.2); g.add(e);
            const fl = cone(g, 0.36, 3.4, sd * 0.66, -0.4, -8.6, new T.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, fog: false }), 10); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
            (g.userData.flames = g.userData.flames || []).push(fl, e);
            // vinge: rakt innerparti, yttervingen uppvinklad tolv grader
            const inner = flat([[sd * 0.9, 2.5], [sd * 3.7, -0.6], [sd * 3.7, -3.5], [sd * 0.9, -3.3]], 0.17, top); inner.rotation.x = Math.PI / 2; inner.position.y = -0.52;
            const under = flat([[sd * 0.9, 2.4], [sd * 3.65, -0.65], [sd * 3.65, -3.45], [sd * 0.9, -3.25]], 0.03, white); under.rotation.x = Math.PI / 2; under.position.y = -0.7;
            const outer = new T.Group(); outer.position.set(sd * 3.7, -0.6, 0); outer.rotation.z = sd * 0.21; g.add(outer);
            { const sh = new T.Shape(); [[0, -0.6], [sd * 2.25, -3.0], [sd * 2.25, -3.9], [0, -3.5]].forEach((v, k) => k ? sh.lineTo(v[0], v[1]) : sh.moveTo(v[0], v[1])); sh.closePath(); const q = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.13, bevelEnabled: false }), top); q.rotation.x = Math.PI / 2; q.position.y = 0.08; outer.add(q); }
            const nav = glowSprite(sd < 0 ? 0xff3030 : 0x30ff60, 0.9, 0.9); nav.position.set(sd * 2.2, 0.1, -3.4); outer.add(nav);
            // nedhängande stabilisator (tjugotre grader)
            const stab = new T.Group(); stab.position.set(sd * 0.3, 0.2, 0); stab.rotation.z = -sd * 0.4; g.add(stab);
            { const sh = new T.Shape(); [[0, -6.7], [sd * 2.7, -8.3], [sd * 2.7, -9.0], [0, -8.7]].forEach((v, k) => k ? sh.lineTo(v[0], v[1]) : sh.moveTo(v[0], v[1])); sh.closePath(); const q = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }), top); q.rotation.x = Math.PI / 2; stab.add(q); }
            // fälltank under vingen
            const tank = lathe([[0.02, 2.6], [0.3, 1.6], [0.36, 0], [0.3, -1.8], [0.02, -2.7]], white, 10); tank.position.set(sd * 2.5, -1.25, -0.9); box(g, 0.08, 0.5, 1.4, sd * 2.5, -0.9, -0.9, white);
        });
        // fena med orange topp
        const fin = flat([[-4.4, 0.7], [-7.5, 3.75], [-8.9, 3.75], [-8.5, 0.6]], 0.12, top); fin.rotation.y = -Math.PI / 2; fin.position.x = 0.06;
        const tip = flat([[-7.1, 3.35], [-7.5, 3.75], [-8.9, 3.75], [-8.84, 3.35]], 0.14, mat(0xd8562a, 0.5)); tip.rotation.y = -Math.PI / 2; tip.position.x = 0.07;
        // huv i tandem: två hjälmar under glaset
        const glass = ball(g, 1, 0, 0.82, 4.7, mat(0x9cc4dc, 0.08, 0.4, { transparent: true, opacity: 0.32 })); glass.scale.set(0.5, 0.52, 2.15); glass.castShadow = false;
        [6.0, 4.7, 3.4].forEach(zz => { const hoop = new T.Mesh(new T.TorusGeometry(0.5, 0.03, 6, 16, Math.PI), top); hoop.position.set(0, 0.8, zz); hoop.scale.set(1, zz === 4.7 ? 1.02 : 0.9, 1); g.add(hoop); });
        [[5.4, side < 0 ? 0xd8302a : 0xe8c020], [3.9, 0xf1efe6]].forEach(([zz, col]) => { ball(g, 0.2, 0, 0.98, zz, mat(col, 0.4, 0.1)); ball(g, 0.14, 0, 0.94, zz + 0.13, mat(0x15181c, 0.2, 0.3)); });
        // märkning: stjärnan i sin vinge, NAVY på bakkroppen
        const star = canvasTexture(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#f2f2ee'; c.fillRect(8, 44, 240, 40); c.fillStyle = '#b01c1c'; c.fillRect(8, 58, 240, 12); c.fillStyle = '#12306a'; c.beginPath(); c.arc(128, 64, 54, 0, 7); c.fill(); c.fillStyle = '#f2f2ee'; c.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / 5, b = a + Math.PI / 5; c.lineTo(128 + Math.cos(a) * 48, 64 + Math.sin(a) * 48); c.lineTo(128 + Math.cos(b) * 19, 64 + Math.sin(b) * 19); } c.closePath(); c.fill(); c.strokeStyle = '#12306a'; c.lineWidth = 5; c.strokeRect(8, 44, 240, 40); });
        const navy = canvasTexture(256, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#15171a'; c.font = 'bold 52px Oswald, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NAVY', w / 2, h / 2 + 2); });
        const decal = (tex, w, h, px2, py, pz, ry, rx = 0) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); q.position.set(px2, py, pz); q.rotation.set(rx, ry, 0); g.add(q); return q; };
        [-1, 1].forEach(sd => { decal(star, 1.7, 0.85, sd * 1.435, 0.05, 2.9, sd * Math.PI / 2); decal(navy, 1.9, 0.48, sd * 0.86, 0.25, -4.2, sd * Math.PI / 2 - sd * 0.06); });
        decal(star, 2.4, 1.2, -2.6, -0.33, -1.6, 0, -Math.PI / 2).rotation.z = Math.PI / 2;
        // antikollisionsljus och kondensstrimmor
        const beacon = glowSprite(0xff2020, 1.6, 0); beacon.position.set(0, 3.9, -8.2); g.add(beacon); g.userData.beacon = beacon;
        g.userData.trails = contrails(g, [[-0.66, -0.4, -8], [0.66, -0.4, -8]]);
        g.position.set(x, y, z); g.rotation.order = 'YXZ'; g.rotation.y = Math.PI;
        g.traverse(o => { if (o.isMesh) o.castShadow = false; o.userData.noContact = true; });
        room.add(g); return g;
    }

    /** Kondensstrimmor: smala band som tunnas ut bakåt. pts = utloppens lägen i planets egna mått. */
    let _trailTex = null;
    function contrails(plane, pts, len = 150, width = 1.1) {
        if (!_trailTex) _trailTex = canvasTexture(32, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.06, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; const e = c.createLinearGradient(0, 0, w, 0); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(0.5, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = e; c.fillRect(0, 0, w, h); });
        return pts.map(([tx, ty, tz]) => {
            const geo = new T.PlaneGeometry(width, len); geo.translate(0, -len / 2, 0);        // v = 1 vid utloppet, 0 längst bak
            const q = new T.Group(); q.position.set(tx, ty, tz); q.rotation.x = Math.PI / 2;      // bandet ligger bakåt längs -z
            [0, Math.PI / 2].forEach(rz => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: _trailTex, color: 0xffe8d8, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide, fog: false })); m.rotation.y = rz; m.frustumCulled = false; q.add(m); });
            q.scale.set(1, 1, 1); plane.add(q); return q;
        });
    }

    /** Alperna som riktig terräng: tre likadana remsor som rullar under planen och byter plats. Höjderna går runt i längsled, så att skarvarna inte syns. */
    function alps(room) {
        const TW = 1700, TL = 1320, NX = 86, NZ = 76, PZ = 6;
        const lattice = (seed, per) => { const h = (xi, zi) => { zi = ((zi % per) + per) % per; let n = Math.imul(xi, 374761393) ^ Math.imul(zi, 668265263) ^ seed; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
            return (u, v) => { const xi = Math.floor(u), zi = Math.floor(v), a = u - xi, b = v - zi, sa = a * a * (3 - 2 * a), sb = b * b * (3 - 2 * b), p = h(xi, zi), q = h(xi + 1, zi), r = h(xi, zi + 1), w = h(xi + 1, zi + 1); return (p + (q - p) * sa + (r - p) * sb + (p - q - r + w) * sa * sb) * 2 - 1; }; };
        const n1 = lattice(11, PZ), n2 = lattice(29, PZ * 2), n3 = lattice(53, PZ * 4), n4 = lattice(71, PZ * 8), ridge = (a) => { a = 1 - Math.abs(a); return a * a; };
        const height = (x, z) => { const u = x / 215, v = z / TL * PZ; const m = ridge(n1(u, v)) + ridge(n2(u * 2 + 3, v * 2)) * 0.48 + ridge(n3(u * 4 + 7, v * 4)) * 0.22 + n4(u * 8, v * 8) * 0.05; return Math.pow(m / 1.7, 1.25) * 215 * (0.6 + 0.4 * ease(40, 420, Math.abs(x))); };
        const pos = [], col = [], idx = [], rock = new T.Color(0x5b6272), low = new T.Color(0x2b3944), snow = new T.Color(0xf6efe8), c = new T.Color();
        for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
            const x = (i / NX - 0.5) * TW, z = (j / NZ - 0.5) * TL, y = height(x, z); pos.push(x, y, z);
            const line = 96 + n3(x / 60, z / TL * PZ * 4) * 16;                                  // snögränsen vandrar lite
            c.copy(low).lerp(rock, ease(8, 70, y)).lerp(snow, ease(line - 10, line + 14, y)); col.push(c.r, c.g, c.b);
        }
        for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, d = a + NX + 1, e = d + 1; if ((i + j) % 2) idx.push(a, d, b, b, d, e); else idx.push(a, d, e, a, e, b); }
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
        const m = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92, metalness: 0 });
        const tiles = [0, 1, 2].map(k => { const t = new T.Group(); const mesh = new T.Mesh(geo, m); mesh.frustumCulled = false; mesh.userData.noContact = true; t.add(mesh);
            // molnhavet i dalarna
            for (let q = 0; q < 26; q++) { const x = (Math.random() - 0.5) * TW * 0.9, z = (Math.random() - 0.5) * TL, y = height(x, z); if (y > 46) continue; const p = puff(0xf2d6cc, 150 + Math.random() * 150, 0.5); p.position.set(x, 30 + Math.random() * 16, z); t.add(p); }
            t.position.set(0, -252, TL * (1 - k) - 200); room.add(t); return t; });
        const hz = new T.Mesh(new T.PlaneGeometry(6000, 6000), new T.MeshBasicMaterial({ color: 0x53607e, fog: false })); hz.rotation.x = -Math.PI / 2; hz.position.y = -258; hz.userData.noContact = true; room.add(hz);
        return { update(dz) { tiles.forEach(t => { t.position.z += dz; if (t.position.z > 1500) t.position.z -= TL * 3; }); } };
    }

    /** Ett upptornat moln: en klunga tussar, varma upptill där solen tar och blå i skuggan undertill. */
    function cumulus(room, x, y, z, s) {
        const g = new T.Group();
        for (let k = 0; k < 9; k++) { const up = Math.random(), p = puff(up > 0.5 ? 0xffe2cc : 0xb8b4d0, s * (0.5 + Math.random() * 0.6), 0.7); p.position.set((Math.random() - 0.5) * s * 1.4, (up - 0.4) * s * 0.7, (Math.random() - 0.5) * s * 0.9); g.add(p); }
        g.position.set(x, y, z); room.add(g); return g;
    }

    const FAN = [
        { pos: [0, 7.5, 41], look: [0, 0.6, -6], fov: 48, len: 5.5 },                // bakifrån: tre plan i bredd över topparna
        { pos: [-13, 1.5, -9], look: [4, 0.6, 2], fov: 34, len: 6 },               // Draken från sidan, amerikanen bortom
        { pos: [-22.5, 4.3, 17], look: [0, 0.3, -3], fov: 30, len: 6 },            // över ryggen på den ena Phantomen
        { pos: [6, 1.4, -46], look: [0, 1.2, 0], fov: 25, len: 5.5 },              // rakt framifrån, lång brännvidd
        { pos: [10, -9.5, 19], look: [0, 1.6, -2], fov: 52, len: 5 },                 // underifrån mot himlen
        { pos: [8, 3.4, 19], look: [0, 0.6, -6], fov: 40, len: 6 }                 // snett bakifrån
    ];
    makeScene({
        id: 'scene4_fantomer', mode: 'cutscene', fog: [0x6a7a98, 0.0008], grade: GRADE(1.2, 0.5),
        // Phantomplanen viker av när Lasse har fått sitt glosord. Sedan får bilden fyra och en halv sekund till.
        minTime() { return this.T1 === null || this.T1 === undefined ? 1e9 : this.T1 + 5; },
        camera(t) {
            if (this.T1 !== null && this.T1 !== undefined && t > this.T1 + 0.3) return { pos: [0, 11, 38], look: [0, 2.5, -10], fov: 52, sway: 0.05 };
            const total = FAN.reduce((a, q) => a + q.len, 0); let u = t % total, k = 0; while (u > FAN[k].len) { u -= FAN[k].len; k++; }
            const q = FAN[k], d = u * 0.12;                                              // en svag glidning i varje bild
            return { pos: [q.pos[0] + d * (k % 2 ? 1 : -1), q.pos[1] + d * 0.3, q.pos[2] - d], look: q.look, fov: q.fov, sway: 0.06 };
        },
        build(R, gs) {
            ensureBag(gs);
            const room = R.roomGroup;
            R.camera.far = 3200; R.camera.updateProjectionMatrix();
            this.W = world(room, { sky: [[0, '#1a2a6a'], [0.36, '#5a70b0'], [0.47, '#e8a880'], [0.5, '#ffd8a0'], [0.515, '#59668a'], [1, '#53607e']], stars: 60, hemi: [0xbcd0f0, 0x405a70, 0.9], sun: 0xffc890, sunI: 1.5, sunPos: [7, 1.4, -8], sunSize: 70, ground: 'alps', speed: 0.045, cloud: 0xffd8c0, cloudOpacity: 0.34, clouds: 12 });
            this.W.ground.visible = false;
            this.alps = alps(room);
            this.cum = [[-260, -40, -520, 130], [300, -20, -760, 170], [-420, 10, -1100, 220], [220, -70, -300, 110], [520, 30, -1300, 240]].map(q => cumulus(room, q[0], q[1], q[2], q[3]));
            // slöjmoln högt ovanför
            this.cirrus = [[-200, 170, -500], [260, 200, -820], [40, 230, -1250]].map(([x, y, z]) => { const p = puff(0xffd0c0, 520, 0.22); p.scale.set(620, 46, 1); p.position.set(x, y, z); room.add(p); return p; });
            this.jet = addJet(room);
            this.jetTrail = contrails(this.jet, [[0, 0, -9.5]], 170, 1.3);
            this.ph = [phantom(room, -15.5, 1, 6, -1), phantom(room, 15.5, 1, 6, 1)];
            this.ph.forEach(p => { p.userData.last = p.position.clone(); });
            this.T1 = null; this.lineNo = 0; this.lastLine = ''; this.rock = null;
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
        update(dt, t) {
            const gs = window.GameState;
            this.W.update(dt); this.alps.update(dt * this.W.speed * 2600);
            this.cum.forEach((c2, i) => { c2.position.z += dt * this.W.speed * 2600 * 0.8; if (c2.position.z > 260) { c2.position.z -= 1700; c2.position.x = (i % 2 ? 1 : -1) * (200 + Math.random() * 380); } });
            this.cirrus.forEach(c2 => { c2.position.z += dt * 22; if (c2.position.z > 200) c2.position.z -= 1500; });
            bobJet(this.jet, t);
            // Vilken replik hörs? Amerikanen vickar på vingarna när han svarar, och båda viker av när Lasse har fått sitt ord.
            const line = gs.subtitle && gs.subtitle.active ? gs.subtitle.text : '';
            if (line && line !== this.lastLine) {
                this.lastLine = line;
                if (line.indexOf('Did you ask for homework') === 0 && this.rock === null) this.rock = t + 0.6;
                if (line.indexOf('Afterburner. Det ska') === 0) this.lineNo = 8;
            }
            if (this.rock === null && t > 60) this.rock = t;
            if (this.T1 === null && t >= 8 && (this.lineNo >= 8 || this._pendingDone || t > 90)) { this.T1 = t; if (this.rock === null) this.rock = -99; }
            const brk = this.T1 === null ? 0 : Math.max(0, t - this.T1 - 0.5);
            this.ph.forEach((p, i) => {
                const sd = i ? 1 : -1, join = ease(0, 5, t - i * 0.7), u = p.userData;
                // på plats vid vingen: små, långsamma rättningar som aldrig är riktigt i takt med den andre
                let x = sd * 15.5 + 0.9 * Math.sin(t * 0.23 + i * 2.1) + 0.35 * Math.sin(t * 0.61 + i), y = 1 + 0.5 * Math.sin(t * 0.31 + i * 1.3) + 0.2 * Math.sin(t * 0.9 + i * 4), z = 6 + 1.6 * Math.sin(t * 0.17 + i * 2.7);
                // de glider in bakifrån och underifrån
                x += sd * 26 * (1 - join); y += -11 * (1 - join); z += 44 * (1 - join);
                // och viker av: rollar ut från Draken och drar iväg uppåt
                x += sd * brk * brk * 7; y += brk * brk * (i ? 3.4 : 2.2); z += -brk * brk * 5;
                const vx = (x - u.last.x) / Math.max(dt, 1e-3), vy = (y - u.last.y) / Math.max(dt, 1e-3);
                p.position.set(x, y, z); u.last.set(x, y, z);
                const wave = this.rock !== null && i === 0 ? Math.sin((t - this.rock) * 7) * 0.5 * ease(0, 0.3, t - this.rock) * (1 - ease(1.5, 2.1, t - this.rock)) : 0;
                const want = clamp01(Math.abs(vx) / 30) * -Math.sign(vx) * 0.9 + wave - sd * ease(0, 0.7, brk) * 1.25;
                p.rotation.z += (want - p.rotation.z) * Math.min(1, dt * 5);
                p.rotation.x += ((-vy * 0.012 - ease(0.3, 1.5, brk) * 0.3) - p.rotation.x) * Math.min(1, dt * 4);
                p.rotation.y = Math.PI - sd * ease(0.4, 2.5, brk) * 0.5;
                u.beacon.material.opacity = (t * 1.3 + i * 0.5) % 1 < 0.12 ? 1 : 0;
                const hot = 1 + ease(0, 0.6, brk) * 1.6; u.flames.forEach((f, k) => { if (k % 2 === 0) { f.scale.set(1, hot, 1); f.material.opacity = 0.35 + 0.15 * Math.sin(t * 40 + k); } else f.scale.setScalar(2.6 * (0.9 + 0.1 * Math.sin(t * 37 + k)) * (0.8 + hot * 0.2)); });
            });
        }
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
