/**
 * ============================================================================
 * DRAKEN X — AKT II–VI: COCKPIT-SCENERNA (första utkast)
 *
 * Fem vyer ur Tors Vredes cockpit, sedda bakifrån Lasse (baksits) och Conny
 * (spaken). Alla delar byggfunktion och skiljer sig i himmel, mark och pussel:
 *
 *   scene4_nordsjon    Radarn pep på franska. Skolatlas + pilsnerflaska.
 *   scene4_bryssel     Rökskrift över slottet: D–A–G.
 *   scene4_fantomer    Två Phantom-plan vid vingen. Betyget på radion.
 *   scene4_medelhavet  Ajvargaser och spruckken syrgasslang. Messmör.
 *   scene4_katanga     Hover över Tshombes palats. Vinflaska på mikrofonen.
 *
 * Flöde: hangar -> amalienborg -> harpsund -> nordsjon -> bryssel -> ovala ->
 * fantomer -> belgrad -> medelhavet -> addis -> katanga -> gransen -> epilog.
 * ============================================================================
 */
(function () {
    'use strict';
    const K = window.SceneKit;
    const T = THREE;
    const { mat, glow, put, box, cyl, ball, canvasTexture, sign, skyDome, glowSprite, person, makeScene } = K;

    const STYLE_LASSE = { jacketColor: 0x2b5c8f, shirtColor: 0xebe4d5, pantsColor: 0x1e2733, hairColor: 0xcfa95e, pompadour: false, shoulderScale: 0.96, heightScale: 1.03, jawWidth: 0.90 };
    const STYLE_CONNY = { jacketColor: 0x7c431e, shirtColor: 0xffffff, pantsColor: 0x161d26, hairColor: 0x14110f, pompadour: true, shoulderScale: 1.14, heightScale: 0.98, jawWidth: 1.08 };

    // Säkerhetsnät: grabbarnas packning ska finnas med när flygningen börjar.
    function ensureBag(gs) {
        ['messing_nyckel', 'skogaholms_messmor', 'skolatlas_1954', 'betyg_engelska', 'pilsner_tom'].forEach(id => gs.addItem(id));
    }
    window.SceneKitEnsureBag = ensureBag;

    // ------------------------------------------------------------------
    // Gemensam cockpit
    // ------------------------------------------------------------------
    function groundTexture(kind) {
        const tex = canvasTexture(512, 512, (g, w, h) => {
            if (kind === 'sea') {
                g.fillStyle = '#244a6a'; g.fillRect(0, 0, w, h);
                for (let i = 0; i < 900; i++) {
                    g.fillStyle = 'rgba(' + (150 + Math.random() * 90) + ',' + (190 + Math.random() * 60) + ',255,' + (0.08 + Math.random() * 0.2) + ')';
                    g.fillRect(Math.random() * w, Math.random() * h, 6 + Math.random() * 24, 1 + Math.random() * 2);
                }
            } else if (kind === 'med') {
                g.fillStyle = '#1b6a9a'; g.fillRect(0, 0, w, h);
                for (let i = 0; i < 700; i++) {
                    g.fillStyle = 'rgba(255,255,255,' + (0.06 + Math.random() * 0.2) + ')';
                    g.fillRect(Math.random() * w, Math.random() * h, 4 + Math.random() * 18, 1 + Math.random() * 2);
                }
            } else if (kind === 'city') {
                g.fillStyle = '#0c1018'; g.fillRect(0, 0, w, h);
                for (let i = 0; i < 1600; i++) {
                    const lit = Math.random() > 0.3;
                    g.fillStyle = lit ? 'rgba(255,' + (190 + Math.random() * 50) + ',120,' + (0.4 + Math.random() * 0.6) + ')' : 'rgba(60,70,90,0.5)';
                    g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
                }
                g.strokeStyle = 'rgba(255,200,120,0.3)'; g.lineWidth = 2;
                for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(Math.random() * w, 0); g.lineTo(Math.random() * w, h); g.stroke(); }
            } else {
                g.fillStyle = '#9a4a28'; g.fillRect(0, 0, w, h);
                for (let i = 0; i < 1000; i++) {
                    g.fillStyle = 'hsla(' + (10 + Math.random() * 20) + ',55%,' + (28 + Math.random() * 25) + '%,0.4)';
                    g.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 20, 2 + Math.random() * 6);
                }
                g.strokeStyle = 'rgba(60,110,40,0.5)'; g.lineWidth = 5;
                for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(Math.random() * w, 0); g.bezierCurveTo(Math.random() * w, h * 0.3, Math.random() * w, h * 0.6, Math.random() * w, h); g.stroke(); }
            }
        });
        tex.wrapS = tex.wrapT = T.RepeatWrapping;
        tex.repeat.set(4, 4);
        return tex;
    }

    function buildCockpit(R, gs, o) {
        const room = R.roomGroup;
        room.add(skyDome(o.sky));
        const hemi = new T.HemisphereLight(o.hemi[0], o.hemi[1], o.hemi[2]); room.add(hemi);
        const sun = new T.DirectionalLight(o.sun, o.sunI); sun.position.set(o.sunPos[0], o.sunPos[1], o.sunPos[2]); room.add(sun);
        const sunSprite = glowSprite(o.sun, o.sunSize || 26); sunSprite.position.set(o.sunPos[0] * 5, o.sunPos[1] * 5, -70); room.add(sunSprite);

        // Mark (rullar förbi)
        this.fx.groundTex = groundTexture(o.ground);
        const ground = new T.Mesh(new T.PlaneGeometry(420, 420),
            new T.MeshBasicMaterial({ map: this.fx.groundTex, fog: false }));
        ground.rotation.x = -Math.PI / 2; ground.position.set(0, o.groundY === undefined ? -8 : o.groundY, -60);
        room.add(ground);
        this.fx.groundSpeed = o.speed === undefined ? 0.02 : o.speed;

        // Moln
        const cloudTex = canvasTexture(128, 128, (g, w, h) => {
            for (let i = 0; i < 14; i++) {
                const gr = g.createRadialGradient(20 + Math.random() * 88, 40 + Math.random() * 50, 0, 64, 64, 50 + Math.random() * 14);
                gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
                g.fillStyle = gr; g.fillRect(0, 0, w, h);
            }
        });
        this.fx.clouds = [];
        for (let i = 0; i < 26; i++) {
            const c = new T.Sprite(new T.SpriteMaterial({ map: cloudTex, color: o.cloud, transparent: true, opacity: o.cloudOpacity === undefined ? 0.7 : o.cloudOpacity, depthWrite: false, fog: false }));
            const s = 10 + Math.random() * 16; c.scale.set(s * 1.6, s * 0.7, 1);
            c.position.set((Math.random() - 0.5) * 80, -9 + Math.random() * 16, -95 + Math.random() * 60);
            room.add(c); this.fx.clouds.push(c);
        }

        // Cockpit: kåpa, båge, instrumentbräda
        const frame = mat(0x5a626c, 0.55, 0.3), dash = mat(0x484e56, 0.6, 0.2), panelM = mat(0x5a626c, 0.5, 0.25);
        for (let i = -1; i <= 1; i += 2) {
            const rib = new T.Mesh(new T.TorusGeometry(2.1, 0.07, 8, 30, Math.PI), frame);
            rib.position.set(i * 0.02, 0.2, -0.4 - (i + 1) * 0.55); rib.rotation.z = 0; room.add(rib);
        }
        const sideL = box(room, 0.12, 1.4, 4.0, -2.6, 0.9, -1.0, frame); sideL.rotation.z = 0.1;
        const sideR = box(room, 0.12, 1.4, 4.0, 2.6, 0.9, -1.0, frame); sideR.rotation.z = -0.1;
        box(room, 4.2, 0.1, 0.12, 0, 3.4, -2.2, frame);                           // övre kantlist
        box(room, 4.0, 0.7, 2.2, 0, 0.25, -1.1, dash);                            // konsolen
        const top = box(room, 3.8, 0.12, 1.5, 0, 0.65, -1.6, dash); top.rotation.x = 0.12;
        box(room, 3.8, 0.75, 0.15, 0, 1.0, -2.2, panelM);                         // framkant

        // Instrumenttavla
        const gaugeTex = canvasTexture(512, 192, (g, w, h) => {
            g.fillStyle = '#0d1014'; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 6; i++) {
                const cx = 50 + i * 82, cy = 96;
                g.fillStyle = '#e8e2c8'; g.beginPath(); g.arc(cx, cy, 36, 0, 7); g.fill();
                g.strokeStyle = '#222'; g.lineWidth = 2;
                for (let t = 0; t < 12; t++) { const a = t / 12 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 28, cy + Math.sin(a) * 28); g.lineTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34); g.stroke(); }
                g.strokeStyle = '#b01818'; g.lineWidth = 3; const a = (i * 1.7 + 1) % 6.28; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26); g.stroke();
            }
        });
        const gauges = new T.Mesh(new T.PlaneGeometry(2.1, 0.48), new T.MeshStandardMaterial({ map: gaugeTex, emissive: 0x332a1a, emissiveIntensity: 0.4, roughness: 0.6 }));
        gauges.position.set(-0.85, 1.0, -2.12); room.add(gauges);

        // Radar (sveper) med blippar
        const radarTex = canvasTexture(256, 256, (g, w, h) => {
            g.fillStyle = '#04140a'; g.fillRect(0, 0, w, h);
            g.strokeStyle = 'rgba(60,255,120,0.55)'; g.lineWidth = 2;
            [30, 60, 90, 120].forEach(r => { g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); });
            g.beginPath(); g.moveTo(128, 8); g.lineTo(128, 248); g.moveTo(8, 128); g.lineTo(248, 128); g.stroke();
            for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(120,255,160,0.9)'; g.beginPath(); g.arc(60 + Math.random() * 140, 60 + Math.random() * 140, 3, 0, 7); g.fill(); }
        });
        const radar = new T.Mesh(new T.CircleGeometry(0.46, 32), new T.MeshBasicMaterial({ map: radarTex }));
        radar.position.set(0.9, 1.05, -2.11); room.add(radar);
        const sweep = new T.Mesh(new T.PlaneGeometry(0.46, 0.02), new T.MeshBasicMaterial({ color: 0x66ff99, transparent: true, opacity: 0.8 }));
        sweep.geometry.translate(0.23, 0, 0);
        const sweepGroup = new T.Group(); sweepGroup.add(sweep); sweepGroup.position.set(0.9, 1.05, -2.1); room.add(sweepGroup);
        this.fx.sweep = sweepGroup;
        const rimR = new T.Mesh(new T.TorusGeometry(0.47, 0.025, 8, 28), frame); rimR.position.set(0.9, 1.05, -2.1); room.add(rimR);

        // Radiopanel, kontrollhandtag, gasreglage
        const radio = box(room, 0.8, 0.3, 0.2, 1.65, 0.78, -1.75, mat(0x3a3f46, 0.45, 0.35));
        for (let i = 0; i < 4; i++) cyl(room, 0.04, 0.04, 0.06, 1.4 + i * 0.16, 0.8, -1.62, mat(0xc8c8c8, 0.3, 0.6), 10).rotation.x = Math.PI / 2;
        const lamp = ball(room, 0.04, 1.98, 0.94, -1.75, glow(0x66ff66));
        this.fx.radioLamp = lamp;
        const stick = cyl(room, 0.04, 0.05, 0.8, 0.35, 0.75, -0.9, mat(0x15171a, 0.5, 0.3), 10); stick.rotation.x = -0.25;
        ball(room, 0.07, 0.35, 1.15, -0.98, mat(0x15171a, 0.5, 0.3));

        // Stolar, huvudstöd och figurerna
        const seatM = mat(0x8a4a3a, 0.8);
        box(room, 0.8, 1.2, 0.18, -0.5, 0.6, 0.7, seatM);       // Lasse (bakre)
        box(room, 0.8, 1.2, 0.18, 0.45, 0.6, -0.5, seatM);      // Conny (främre)
        box(room, 0.5, 0.25, 0.14, -0.5, 1.28, 0.7, seatM);
        box(room, 0.5, 0.25, 0.14, 0.45, 1.28, -0.5, seatM);
        this.fx.lasse = person(R, 'lasse', STYLE_LASSE, -0.5, -0.22, 0.45, Math.PI, 1.0);
        this.fx.conny = person(R, 'conny', STYLE_CONNY, 0.45, -0.22, -0.7, Math.PI, 1.0);
        // Hjälmar/huvuden ska vara synliga över stolsryggen
        this.fx.lasse.group.position.y = 0.0;
        this.fx.conny.group.position.y = 0.0;

        // Hotspots: grundpaket
        const reg = (mesh, id, name) => R.registerInteractive(mesh, { id, name, walkX: 640, walkY: 600 });
        reg(radar, 'cockpit_radar', 'Radarn');
        reg(gauges, 'cockpit_instrument', 'Instrumenttavlan');
        reg(radio, 'cockpit_radio', 'Pilotradion');
        reg(this.fx.conny.hitbox, 'cockpit_conny', 'Conny (vid spaken)');
        const bag = box(room, 0.7, 0.35, 0.5, -1.55, 0.2, 0.9, mat(0x5a3a22, 0.85));
        reg(bag, 'cockpit_bag', 'Lasses läderväska');
        reg(top, 'cockpit_dash', 'Instrumentbrädan');
        return { reg, radio, radar, top };
    }

    function updateCockpit(dt, t) {
        const fx = this.fx;
        if (fx.groundTex) fx.groundTex.offset.y -= dt * (fx.groundSpeed || 0);
        if (fx.clouds) fx.clouds.forEach(c => { c.position.z += dt * (fx.groundSpeed || 0) * 900; if (c.position.z > -28) c.position.z = -95; });
        if (fx.sweep) fx.sweep.rotation.z -= dt * (fx.sweepSpeed || 2.4);
        if (fx.radioLamp) fx.radioLamp.material.color.set(Math.sin(t * 4) > 0 ? 0x66ff66 : 0x1a4a1a);
        const R = window.Renderer;
        if (fx.shake) { R.camera.position.x += Math.sin(t * 38) * fx.shake; R.camera.position.y += Math.cos(t * 41) * fx.shake; }
        if (fx.phantoms) fx.phantoms.forEach((p, i) => { p.position.y = 0.4 + Math.sin(t * 0.8 + i * 2) * 0.12; p.rotation.z = Math.sin(t * 0.6 + i) * 0.04; });
    }

    const GRADE = (e, b) => ({ exposure: e, bloom: b, bloomThreshold: 0.9, vignette: 0.35, saturation: 1.12, shadowTint: [0.9, 0.97, 1.1], highTint: [1.1, 1.0, 0.88] });
    const CAMERA = { pos: [0, 2.0, 4.2], look: [0, 1.55, -4], sway: 0.03, fov: 62 };

    // ==================================================================
    // 1. NORDSJÖN — atlas, pilsnerflaska och en radar som pep på franska
    // ==================================================================
    makeScene({
        id: 'scene4_nordsjon', mode: 'cutscene', fog: [0x7aa0c8, 0.002], grade: GRADE(1.0, 0.25), camera: CAMERA,
        build(R, gs) {
            window.SceneKitEnsureBag(gs);
            buildCockpit.call(this, R, gs, {
                sky: [[0, '#2a5a9a'], [0.5, '#8ab8e0'], [0.7, '#f4d8a8'], [1, '#d88a50']], hemi: [0xbcd8ff, 0x3a5a78, 0.9],
                sun: 0xffd9a0, sunI: 1.6, sunPos: [-6, 4, -8], cloud: 0xffffff, ground: 'sea', speed: 0.05
            });
            this.fx.sweepSpeed = 9;                      // radarn snurrar vilt
        },
        always: true,
        sequence: [
            { speaker: 'conny', text: 'Det här är mat för själen! Hör bara på motorn!' },
            { speaker: 'lasse', text: 'Conny, radarn snurrar som en snurra och piper på franska. Vi är över Nordsjön och jag vet inte vart vi är på väg.' },
            { speaker: 'conny', text: 'Sikta mot bokryggen på sidan fyrtiofem, sa du. Men var är atlasen?' },
            { speaker: 'lasse', text: 'Här! Jag slår upp sidan fyrtiofem och lägger pilsnerflaskan som tyngd över uppslaget. Nu ligger den plant.' },
            { speaker: 'conny', text: 'Jag ser bokryggen! Kurs Bryssel! Äntligen en radar utan franska!' }
        ],
        onDone(c) { c.go('scene5_ambassad'); },
        interact(c, id, verb, item) {
            const gs = c.gs;
            if (id === 'cockpit_radar') {
                c.say('lasse', gs.getFlag('nordsjonSolved') ? 'Radarn pep bara tills vi hittade kursen. Nu tystnar den, till slut.' : 'Radarn snurrar så att pipet låter som en Edith Piaf-skiva. Vi behöver en egen karta.');
                return true;
            }
            if (id === 'cockpit_bag' && (verb === 'PLOCKA UPP' || verb === 'ÖPPNA')) {
                c.give('skolatlas_1954'); c.give('pilsner_tom');
                c.say('lasse', 'Under tre pilsnerflaskor ligger Folkskolans Stora Världsatlas från 1954. Och ja, jag har en pilsnerflaska kvar.');
                return true;
            }
            if (id === 'cockpit_conny' && verb === 'ANVÄND' && item === 'skogaholms_messmor') {
                c.say('conny', 'Aldrig i livet, Lasse! En hermetisk kabin utan ventilation tål inte maguppror. Ge mig inte nån limpa nu.');
                return true;
            }
            if (id === 'cockpit_dash' && verb === 'ANVÄND') {
                if (item === 'skolatlas_1954') {
                    if (c.flag('nordsjonAtlasPlaced')) { c.say('lasse', 'Atlasen ligger redan där. Men sidan kryper hela tiden ihop.'); return true; }
                    c.set('nordsjonAtlasPlaced');
                    c.say('lasse', 'Jag slår upp sidan fyrtiofem på instrumentbrädan. Men den vill rulla ihop sig som en dålig skolpojke. Jag behöver nåt tungt som håller den platt.');
                    return true;
                }
                if (item === 'pilsner_tom') {
                    if (!c.flag('nordsjonAtlasPlaced')) { c.say('lasse', 'En tom pilsnerflaska på instrumentbrädan? Tyvärr bara dekoration. Jag behöver nåt att hålla fast.'); return true; }
                    if (c.flag('nordsjonSolved')) return true;
                    c.set('nordsjonSolved');
                    c.seq([
                        ['lasse', 'Pilsnerflaskan som tyngd över uppslaget! Nu ligger sidan fyrtiofem plant. Conny, sikta mot bokryggen!'],
                        ['conny', 'Jag ser den! Kurs Bryssel! Äntligen en radar utan franska!'],
                        ['lasse', 'Det är nästan synd att vi ska åka förbi Paris.']
                    ], () => c.go('scene5_ambassad'));
                    return true;
                }
            }
            return false;
        },
        update: updateCockpit,
        hotspots: {
            cockpit_instrument: { look: ['conny', 'Alla visare pekar åt olika håll. Det är lugnande på ett obehagligt sätt.'] },
            cockpit_radio: { look: ['lasse', 'Radion sprakar bara. Nån pratar franska i bakgrunden.'] },
            cockpit_conny: { look: ['lasse', 'Conny håller spaken som om den vore en hårdkokt flipperkula.'], other: ['conny', 'Hörru Lasse, ge mig inget nu. Jag styr.'] },
            cockpit_bag: { look: ['lasse', 'Min läderväska. Atlasen ligger nånstans längst ner under pilsnerflaskorna.'] },
            cockpit_dash: { look: ['conny', 'Instrumentbrädan är sned. Det är kanske inte planets fel utan min.'] }
        }
    });

    // ==================================================================
    // 2. BRYSSEL — rök över slottet
    // ==================================================================
    makeScene({
        id: 'scene4_bryssel', mode: 'cutscene', fog: [0x2a3550, 0.002], grade: GRADE(0.85, 0.25), camera: CAMERA,
        build(R, gs) {
            const c = buildCockpit.call(this, R, gs, {
                sky: [[0, '#0e1a3a'], [0.5, '#2a3a6a'], [0.75, '#c88a60'], [1, '#e8a060']], hemi: [0x8aa0e0, 0x2a2030, 0.8],
                sun: 0xffb070, sunI: 1.1, sunPos: [5, 3, -8], cloud: 0xffd2b0, ground: 'city', speed: 0.03, cloudOpacity: 0.5
            });
            // Slottet: ljus byggnad med torn nere i staden
            const palace = new T.Group();
            box(palace, 9, 1.6, 3, 0, 0.8, 0, mat(0xd8cfb8, 0.9));
            box(palace, 2.2, 2.6, 2.4, 0, 1.3, 0, mat(0xc8bfa8, 0.9));
            put(palace, new T.Mesh(new T.ConeGeometry(1.4, 1.8, 4), mat(0x3a4a58, 0.8)), 0, 3.5, 0);
            for (let i = 0; i < 12; i++) box(palace, 0.35, 0.6, 0.05, -4 + i * 0.75, 1.0, 1.52, glow(0xffd98a));
            palace.position.set(0, -24, -30); palace.rotation.x = 0.05;
            R.roomGroup.add(palace);
            this.fx.palace = palace;
            // Rökskrift: tre bokstäver som dyker upp en och en
            this.fx.letters = ['D', 'A', 'G'].map((ch, i) => {
                const tex = canvasTexture(256, 256, (g, w, h) => {
                    g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, h);
                    g.shadowColor = 'rgba(255,255,255,0.9)'; g.shadowBlur = 28;
                    g.fillStyle = 'rgba(255,255,255,0.92)'; g.font = 'bold 190px Impact, Arial Black, sans-serif';
                    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 128, 140);
                });
                const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, fog: false }));
                s.scale.set(7, 7, 1); s.position.set(-8 + i * 8, 5.5, -26);
                R.roomGroup.add(s); return s;
            });
            // Röklevern (klickbar)
            const lever = cyl(R.roomGroup, 0.05, 0.05, 0.5, -1.55, 0.95, -1.5, mat(0xc01818, 0.4, 0.3), 10);
            lever.rotation.z = 0.4;
            ball(R.roomGroup, 0.09, -1.45, 1.17, -1.5, mat(0xc01818, 0.4, 0.3));
            c.reg(lever, 'cockpit_smoke', 'Rökgeneratorn (röd spak)');
            this.fx.lever = lever;
        },
        always: true,
        sequence: [
            { speaker: 'conny', text: 'Över Bryssel drar jag en loop och ritar med rök! Vi ska signera Europa!' },
            { speaker: 'lasse', text: 'Då behöver vi rökgeneratorn. Den röda spaken. Dra i den tre gånger, så skriver vi DAG.' },
            { speaker: 'conny', text: 'D som i Dag! A! Och G! Det står DAG över kungliga palatset!' },
            { speaker: 'lasse', text: 'Nere i slottet ringer en telefon, tror jag. Kung Baudouin är rasande.' },
            { speaker: 'baudouin', text: 'Qui ose écrire DAG sur mon palais?! Passez-moi la Maison Blanche!' }
        ],
        onDone(c) { c.go('scene5_brysselkvall'); },
        interact(c, id, verb) {
            const gs = c.gs;
            if (id === 'cockpit_smoke') {
                const n = (gs.flags.brysselLetters || 0);
                if (n >= 3) { c.say('lasse', 'DAG står redan över palatset. Det är nästan för snyggt.'); return true; }
                gs.flags.brysselLetters = n + 1;
                const L = this.fx.letters[n];
                this.fx.reveal = { m: L, t: 0 };
                if (n + 1 === 1) c.say('conny', 'D som i Dag! Skriv vidare, Lasse!');
                else if (n + 1 === 2) c.say('lasse', 'A. Än en gång så har vi hela ordet.');
                else {
                    c.seq([
                        ['conny', 'G! Det står DAG över kungliga palatset!'],
                        ['lasse', 'Nere i slottet ringer en telefon, tror jag. Kung Baudouin är rasande.'],
                        ['baudouin', 'Qui ose écrire DAG sur mon palais?! Passez-moi la Maison Blanche!']
                    ], () => c.go('scene5_brysselkvall'));
                }
                return true;
            }
            return false;
        },
        update(dt, t) {
            updateCockpit.call(this, dt, t);
            this.fx.letters.forEach((L, i) => { if (t > 3 + i * 2.2) L.material.opacity = Math.min(1, (t - 3 - i * 2.2) * 1.2); });
            if (this.fx.reveal) { this.fx.reveal.t += dt; this.fx.reveal.m.material.opacity = Math.min(1, this.fx.reveal.t * 1.2); }
            if (this.fx.lever) this.fx.lever.rotation.z = 0.4 - Math.min(0.8, (window.GameState.flags.brysselLetters || 0) * 0.26);
        },
        hotspots: {
            cockpit_radar: { look: ['lasse', 'Radarn visar Bryssel som en enda gul klump. Det är charmigt.'] },
            cockpit_instrument: { look: ['conny', 'Höjd, fart och en visare som bara pekar mot Danmark.'] },
            cockpit_radio: { look: ['lasse', 'Radion är tyst. Än så länge.'] },
            cockpit_conny: { look: ['lasse', 'Conny håller på att få en loop att se elegant ut.'] },
            cockpit_bag: { look: ['lasse', 'Väskan. Ingen mat. Inga pilsner. Bara papper och stolthet.'] },
            cockpit_dash: { look: ['conny', 'Under oss ligger Bryssel som en glittrande mattlapp.'] }
        }
    });

    // ==================================================================
    // 3. PHANTOM-PLANEN — betyget på radion
    // ==================================================================
    function phantom(R, x, y, z, side) {
        const g = new T.Group();
        const body = mat(0x6a7078, 0.4, 0.3);
        const fus = new T.Mesh(new T.CylinderGeometry(0.7, 0.55, 9, 14), body); fus.rotation.x = Math.PI / 2; g.add(fus);
        const nose = new T.Mesh(new T.ConeGeometry(0.7, 3, 14), mat(0x30343a, 0.4, 0.3)); nose.rotation.x = -Math.PI / 2; nose.position.z = -6; g.add(nose);
        const wing = new T.Mesh(new T.BoxGeometry(9, 0.1, 3.5), body); wing.position.set(0, -0.1, 1.2); g.add(wing);
        [-1, 1].forEach(s => { const e = glowSprite(0xff8a30, 3); e.position.set(s * 0.4, 0, 4.9); g.add(e); });
        const tail = new T.Mesh(new T.BoxGeometry(0.1, 1.9, 1.8), body); tail.position.set(0, 1.0, 3.6); g.add(tail);
        const star = new T.Mesh(new T.CircleGeometry(0.4, 14), new T.MeshBasicMaterial({ color: 0x1a3a8a })); star.rotation.x = -Math.PI / 2; star.position.set(side * 3.2, 0.06, 1.2); g.add(star);
        g.position.set(x, y, z); g.rotation.y = Math.PI; g.scale.setScalar(0.8);
        g.traverse(o => { if (o.isMesh) o.castShadow = false; });
        R.roomGroup.add(g); return g;
    }

    makeScene({
        id: 'scene4_fantomer', mode: 'cutscene', fog: [0x6a7a98, 0.002], grade: GRADE(1.0, 0.25), camera: CAMERA,
        build(R, gs) {
            window.SceneKitEnsureBag(gs);
            buildCockpit.call(this, R, gs, {
                sky: [[0, '#2a4a8a'], [0.5, '#7aa0d0'], [0.72, '#f2d0a0'], [1, '#e8a060']], hemi: [0xbcd0f0, 0x405a70, 0.9],
                sun: 0xffe0b0, sunI: 1.5, sunPos: [4, 3, -8], cloud: 0xffffff, ground: 'sea', speed: 0.045
            });
            this.fx.phantoms = [phantom(R, -9, 0.4, -12, -1), phantom(R, 9, 0.4, -12, 1)];
        },
        always: true,
        sequence: [
            { speaker: 'amerikan', text: 'Grabbar, dra av på gasen! Våra efterbrännkammare kokar!' },
            { speaker: 'conny', text: 'Lasse, nån pratar engelska på radion! Förklara dig!' },
            { speaker: 'lasse', text: 'Hello sir mister pilot! Jag har läxförhör på måndag! Vad heter efterbrännkammare på engelska?' },
            { speaker: 'amerikan', text: 'Did you ask for homework help at Mach two?! The word is afterburner! Och vår ambassadör i Bryssel hälsar och tackar, rökskriften fick honom att äntligen våga fria till sin fästmö!' },
            { speaker: 'kennedy', text: 'Hörde du, Baudouin? Kärleken spirar utan belgisk byråkrati. Skicka dem en ask praliner!' },
            { speaker: 'conny', text: 'Han tackade för rökskriften. Kurs Belgrad, Lasse!' }
        ],
        onDone(c) { c.go('scene4_belgrad'); },
        interact(c, id, verb, item) {
            const gs = c.gs;
            if (id === 'cockpit_radio') {
                if (verb === 'ANVÄND' && item === 'betyg_engelska') {
                    if (c.flag('fantomerSolved')) return true;
                    c.set('fantomerSolved');
                    c.seq([
                        ['lasse', 'Hello sir mister pilot! Jag har läxförhör på måndag! Vad heter efterbrännkammare på engelska?'],
                        ['amerikan', 'Did you ask for homework help at Mach two?! The word is afterburner! Och vår ambassadör i Bryssel hälsar och tackar, rökskriften fick honom att äntligen våga fria till sin fästmö!'],
                        ['kennedy', 'Hörde du, Baudouin? Kärleken spirar utan belgisk byråkrati. Skicka dem en ask praliner!'],
                        ['conny', 'Han tackade för rökskriften. Kurs Belgrad, Lasse!']
                    ], () => c.go('scene4_belgrad'));
                    return true;
                }
                if (verb === 'ANVÄND') { c.say('lasse', 'Det där hjälper inte på radion. Vad hade en riktig diplomat visat? Mitt betyg kanske?'); return true; }
                c.say('lasse', 'Amerikanen i radion väntar på mig. Jag har min starka trea i engelska. Det borde väl fungera?');
                return true;
            }
            return false;
        },
        update: updateCockpit,
        hotspots: {
            cockpit_radar: { look: ['conny', 'Radarn visar två stora gula fläckar bredvid oss. Det är Phantomplanen.'] },
            cockpit_instrument: { look: ['lasse', 'Fartmätaren visar ett tal som jag inte vågar uttala.'] },
            cockpit_conny: { look: ['lasse', 'Conny ser ut att vara djupt imponerad av amerikanerna.'], other: ['conny', 'Nä, Lasse. Du tar radion. Jag tar spaken.'] },
            cockpit_bag: { look: ['lasse', 'Väskan innehåller mitt betyg från magister Karlsson med en stark trea i engelska.'], other: ['lasse', 'Ingenting i väskan lär nån engelska. Utom betyget.'] },
            cockpit_dash: { look: ['conny', 'Båda Phantomplanen håller samma fart. Vi blir eskorterade som statsöverhuvuden.'] }
        }
    });

    // ==================================================================
    // 4. MEDELHAVET — ajvargaser och en spruckken syrgasslang
    // ==================================================================
    makeScene({
        id: 'scene4_medelhavet', mode: 'cutscene', fog: [0x6aa0d0, 0.002], grade: GRADE(0.8, 0.2), camera: CAMERA,
        build(R, gs) {
            const c = buildCockpit.call(this, R, gs, {
                sky: [[0, '#1a60b0'], [0.5, '#5aa8e8'], [0.75, '#cce4f5'], [1, '#f2f0e0']], hemi: [0xc0e0ff, 0x2a6a9a, 1.0],
                sun: 0xfff0c0, sunI: 1.9, sunPos: [0, 7, -6], cloud: 0xffffff, ground: 'med', speed: 0.04, sunSize: 20
            });
            // Syrgasmask och spruckken slang
            const mask = new T.Group();
            box(mask, 0.34, 0.26, 0.2, 0, 0, 0, mat(0x2a3a2a, 0.7));
            const hose = new T.Mesh(new T.TorusGeometry(0.42, 0.04, 8, 26, Math.PI * 1.3), mat(0x14181c, 0.8));
            hose.rotation.z = 0.7; hose.position.set(-0.15, -0.35, 0); mask.add(hose);
            mask.position.set(-1.6, 1.15, 0.0); mask.rotation.y = 0.5;
            R.roomGroup.add(mask);
            c.reg(hose, 'cockpit_hose', 'Syrgasslangen (spruckken)');
            this.fx.hose = hose;
            this.fx.gas = [];
            for (let i = 0; i < 14; i++) {
                const p = glowSprite(0x9ad06a, 0.8); p.position.set(-1.4 + Math.random() * 0.4, 1.0 + Math.random() * 0.4, 0.2); R.roomGroup.add(p); this.fx.gas.push(p);
            }
        },
        sequence: [
            { speaker: 'conny', text: 'Lasse... det där ajvarn... ursäkta mig. Fönstret!' },
            { speaker: 'lasse', text: 'Kabinen luktar som ett balkankrig. Jag tar syrgasmasken.' },
            { speaker: 'lasse', text: 'Vänta. Slangen har en spricka och all syrgas pyser ut! Jag behöver nåt tätt som sitter fast!' }
        ],
        interact(c, id, verb, item) {
            if (id === 'cockpit_hose') {
                if (verb === 'ANVÄND' && item === 'skogaholms_messmor') {
                    if (c.flag('medelhavetSolved')) return true;
                    c.set('medelhavetSolved');
                    c.seq([
                        ['lasse', 'Tuben med fjällbrynt messmör! Jag smetar ett tjockt lager över sprickan.'],
                        ['conny', 'Den iskalla kabinluften får smöret att stelna till betong!'],
                        ['lasse', 'Masken håller tätt! Jag guidar oss hela vägen till Addis Abeba!']
                    ], () => c.go('scene4_addis'));
                    return true;
                }
                if (verb === 'ANVÄND') { c.say('lasse', 'Det där lagar inte slangen. Jag behöver nåt som både är kladdigt och stelnar i kyla.'); return true; }
                c.say('lasse', 'Slangen pyser. Jag har inget tätt. Eller har jag? Det luktar messmör i ryggsäcken.');
                return true;
            }
            return false;
        },
        update(dt, t) {
            updateCockpit.call(this, dt, t);
            if (this.fx.gas && !window.GameState.getFlag('medelhavetSolved')) this.fx.gas.forEach((p, i) => { p.position.y += dt * 0.15; p.position.x -= dt * 0.05; if (p.position.y > 1.9) { p.position.y = 1.0; p.position.x = -1.4 + Math.random() * 0.4; } p.visible = true; });
            else if (this.fx.gas) this.fx.gas.forEach(p => { p.visible = false; });
        },
        hotspots: {
            cockpit_radar: { look: ['lasse', 'Radarn är lugn. Bara fiskebåtar och havet.'] },
            cockpit_instrument: { look: ['conny', 'Kabintrycket stiger. Nålen pekar på "ajvar".'] },
            cockpit_radio: { look: ['lasse', 'Radion spelar italiensk schlager. Det blir inte bättre.'] },
            cockpit_conny: { look: ['lasse', 'Conny är grön i ansiktet och försöker se samlad ut.'], other: ['conny', 'Ge mig inget ätbart, Lasse. Inget.'] },
            cockpit_bag: { look: ['lasse', 'Väskan. Messmöret ligger längst ner. Nu är det inte mat. Nu är det byggmaterial.'] },
            cockpit_dash: { look: ['conny', 'Instrumentbrädan har en aningen grön ton. Det är jag.'] }
        }
    });

    // ==================================================================
    // 5. KATANGA — hover över palatset
    // ==================================================================
    makeScene({
        id: 'scene4_katanga', mode: 'cutscene', fog: [0xc08a60, 0.003], grade: GRADE(1.0, 0.3), camera: CAMERA,
        build(R, gs) {
            const c = buildCockpit.call(this, R, gs, {
                sky: [[0, '#6a3a1a'], [0.45, '#d0804a'], [0.7, '#f4c890'], [1, '#e8a060']], hemi: [0xffd0a0, 0x6a2a10, 0.95],
                sun: 0xffc080, sunI: 1.6, sunPos: [-5, 5, -8], cloud: 0xffe0c0, ground: 'red', speed: 0, groundY: -12, cloudOpacity: 0.45
            });
            this.fx.shake = 0.004;
            // Tshombes palats: vit byggnad med kolonner och trädgård
            const pal = new T.Group();
            box(pal, 8, 2.2, 4, 0, 1.1, 0, mat(0xf0e6d2, 0.9));
            box(pal, 8.6, 0.3, 4.6, 0, 2.3, 0, mat(0x9a6a3a, 0.8));
            for (let i = 0; i < 8; i++) cyl(pal, 0.18, 0.2, 2.0, -3.5 + i, 1.0, 2.2, mat(0xfff4dc, 0.7), 10);
            put(pal, new T.Mesh(new T.ConeGeometry(2.4, 1.1, 4), mat(0x6a3a22, 0.8)), 0, 3.0, 0).rotation.y = Math.PI / 4;
            box(pal, 0.6, 1.0, 0.1, 0, 0.5, 2.1, mat(0x3a1a10, 0.8));
            pal.position.set(0, -11.5, -22);
            R.roomGroup.add(pal);
            // Rabatter och nedkastade vapen
            for (let i = 0; i < 14; i++) {
                const flower = ball(R.roomGroup, 0.35, -8 + (i % 7) * 2.6, -11.8, -17 + Math.floor(i / 7) * 3, mat([0xd23a4a, 0xf0c030, 0xd06ab0][i % 3], 0.8)); flower.scale.y = 0.5;
            }
            this.fx.guns = [];
            for (let i = 0; i < 10; i++) {
                const gun = box(R.roomGroup, 0.05, 0.05, 0.9, -7 + Math.random() * 14, -2 - Math.random() * 6, -18 + Math.random() * 4, mat(0x14171a, 0.4, 0.6));
                gun.userData.vy = -0.5 - Math.random() * 1.5;
                gun.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
                this.fx.guns.push(gun);
            }
            // Högtalarmikrofon
            const mic = cyl(R.roomGroup, 0.05, 0.07, 0.34, 1.0, 0.9, -1.7, mat(0x3a3a42, 0.4, 0.5), 10); mic.rotation.z = 0.5;
            ball(R.roomGroup, 0.09, 1.18, 1.04, -1.7, mat(0x9a9a9a, 0.3, 0.6));
            c.reg(mic, 'cockpit_mic', 'Mikrofonen till den externa högtalaren');
        },
        sequence: [
            { speaker: 'conny', text: 'Cobra-manöver över Tshombes palats! Håll i er!' },
            { speaker: 'lasse', text: 'Tryckvågen blåser ner staketen och legosoldaterna kastar vapnen i rabatterna!' },
            { speaker: 'lasse', text: 'Dags för ultimatumet i externa högtalaren. Men det kommer bara ett svagt knaster. Mikrofonen glappar!' },
            { speaker: 'conny', text: 'Jag kan inte hålla hovern hur länge som helst, Lasse! Fixa kontakten!' }
        ],
        interact(c, id, verb, item) {
            if (id === 'cockpit_mic') {
                if (verb === 'ANVÄND' && item === 'tito_champagne') {
                    if (c.flag('katangaSolved')) return true;
                    c.set('katangaSolved');
                    c.seq([
                        ['lasse', 'Jag bankar på mikrofonen med botten av den jugoslaviska vinflaskan. En gång... två gånger...'],
                        ['conny', 'Det hoppade rätt! Kontakten har fått grepp!'],
                        ['lasse', 'Legosoldater! Marschera mot gränsen och låt er gripas av svensk polis! Jag talar bredaste östgötska, och jag menar allvar!']
                    ], () => c.go('scene4_gransen'));
                    return true;
                }
                if (verb === 'ANVÄND') { c.say('lasse', 'Det där får inte kontakten att sitta. Jag behöver nåt hårt och med botten. Vinflaskan från Tito!'); return true; }
                c.say('lasse', 'Mikrofonen knastrar. Kontakten glappar. Jag behöver banka på den med nåt tungt.');
                return true;
            }
            return false;
        },
        update(dt, t) {
            updateCockpit.call(this, dt, t);
            if (this.fx.guns) this.fx.guns.forEach(g => { g.position.y += g.userData.vy * dt; g.rotation.x += dt; if (g.position.y < -11.6) g.position.y = -2 - Math.random() * 4; });
        },
        hotspots: {
            cockpit_radar: { look: ['conny', 'Radarn visar ett enda stort eko: Tshombes palats. Och en massa mindre som springer åt olika håll.'] },
            cockpit_instrument: { look: ['lasse', 'Höjdmätaren visar trettio meter. Det är för lågt för en generalsekreterare men lagom för en tonåring.'] },
            cockpit_radio: { look: ['lasse', 'Radion gnisslar. Nån på marken ber om nåd på franska.'] },
            cockpit_conny: { look: ['lasse', 'Conny håller planet stilla i en skakig hover med tungan i mungipan.'], other: ['conny', 'Lasse, jag har händerna fulla!'] },
            cockpit_bag: { look: ['lasse', 'I väskan ligger vinflaskan från Tito. Det är inte alltid ett vapen. Men nu är det ett.'] },
            cockpit_dash: { look: ['conny', 'Vi hovrar nästan helt still. Det borde vara omöjligt.'] }
        }
    });
})();
