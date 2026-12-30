/**
 * ============================================================================
 * DRAKEN X — VARDAGSKAPITLEN, DEL 3: BRYSSEL
 *
 *   scene5_ambassad      June (påhittad) försöker muntra upp sin Walter, den
 *                        amerikanske ambassadören (också påhittad) som slutat
 *                        tro på hopp: musik, tulpaner, goda nyheter, praliner.
 *   scene5_brysselkvall  Grand-Place i skymningen. Fiol, vafflor, och sedan
 *                        tre bokstäver av rök över rådhustornet: D, A, G.
 *
 * Mikaels idé: man spelar flickvännen som hela tiden peppar, och det är först
 * när ambassadören ser grabbarnas rökskrift som han vågar fria.
 * ============================================================================
 */
(function () {
    'use strict';
    const K = window.SceneKit, V = window.Vardag;
    const T = THREE;
    const { mat, glow, px, put, box, cyl, ball, cone, canvasTexture, sign, painted, hot, hotBox, skyDome, glowSprite, puff, stars, person, seated, makeDraken, makeScene, lampPost } = K;
    const { GRADE, ACT, texParquet, texDamask, interior, tallWindow, picture, chandelier, chores } = V;

    const AM = 'amb';
    const WALTER = { kind: 'teen', jacketColor: 0x2a2c33, shirtColor: 0xe8e6de, pantsColor: 0x2a2c33, hairColor: 0x8a8a88, hairStyle: 'slick', tie: 0x30303a, glasses: true, heightScale: 1.06, shoulderScale: 1.0, jawWidth: 1.02 };
    const JUNE = { kind: 'woman', dress: 'long', jacketColor: 0xc8566a, skirtColor: 0xb84a5e, hairColor: 0x7a4a2a, hairStyle: 'bob', apron: false, pearls: true, heightScale: 1.0, eyeColor: 0x4a7a5a };
    K.VOICES.vaffelfru = { name: 'MADAME GODELIEVE', color: '#f0c890', lang: 'sv-SE', pitch: 1.05, rate: 0.95, dialect: 'none' };
    if (window.VoiceEngine && window.VoiceEngine.profiles) window.VoiceEngine.profiles.vaffelfru = K.VOICES.vaffelfru;

    function rooftops(g, w, h) {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a6aa8'); gr.addColorStop(0.5, '#e0a070'); gr.addColorStop(0.72, '#f4c488');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.fillStyle = '#4a4050'; g.beginPath(); g.moveTo(w * 0.7, h * 0.74); g.lineTo(w * 0.72, h * 0.26); g.lineTo(w * 0.725, h * 0.2); g.lineTo(w * 0.73, h * 0.26); g.lineTo(w * 0.75, h * 0.74); g.fill();   // rådhustornet
        for (let i = 0; i < 16; i++) {
            const x = i * w / 15 - 10, bw = 26 + (i % 3) * 8, top = h * (0.62 + (i % 4) * 0.035);
            g.fillStyle = ['#4a3f4a', '#55485a', '#3f3644'][i % 3];
            g.fillRect(x, top, bw, h - top);
            g.beginPath(); g.moveTo(x, top); for (let s = 0; s < 4; s++) { g.lineTo(x + s * bw / 8, top - s * 6); g.lineTo(x + (s + 1) * bw / 8, top - s * 6); } for (let s = 3; s >= 0; s--) { g.lineTo(x + bw - (s + 1) * bw / 8, top - s * 6); g.lineTo(x + bw - s * bw / 8, top - s * 6); } g.fill();   // trappgavel
            g.fillStyle = 'rgba(255,214,140,0.9)'; if (i % 2) g.fillRect(x + bw * 0.3, top + 12, 5, 8); if (i % 3 === 0) g.fillRect(x + bw * 0.6, top + 26, 5, 8);
        }
    }

    // ==================================================================
    // 1. RESIDENSET — eftermiddag
    // ==================================================================
    makeScene({
        id: 'scene5_ambassad', fog: [0x2a2030, 0.008], grade: GRADE(1.7, { bloom: 0.45, highTint: [1.12, 1.0, 0.86] }),
        playAs: ['june', JUNE], starts: { default: [300, 640, 'right'] },
        ambience: 'hall',
        intro: [
            ['berattare', 'Bryssel, samma dag, sent på eftermiddagen. I den amerikanske ambassadörens residens sitter Walter Hale i sin öronlappsfåtölj. Han har läst telegram i tjugo år och tror inte längre på något som inte går att arkivera.'],
            ['june', 'Och jag är June, hans "goda vän" sedan fyra år. I dag ska jag få honom att le före middagen. Eller åtminstone att blinka. Jag har fyra vapen: musik, blommor, tidningen och choklad.']
        ],
        build(R, gs) {
            const fx = this.fx;
            const room = interior(R, { floorTex: texParquet('#5a3a24', '#4a2e1c'), wallTex: [texDamask('#8f7f7a', '#84746f'), 16, 5], panel: 0x4a3222, panelTrim: 0xc9a23a, hemi: 0xffe6c8, key: 0xffd9a0, keyI: 0.8, hemiI: 0.7 });
            const view = canvasTexture(512, 256, rooftops);
            const part = (u0, u1) => { const t = view.clone(); t.needsUpdate = true; t.repeat.set(u1 - u0, 1); t.offset.set(u0, 0); return t; };
            tallWindow(room, -3.6, 0.8, 2.0, 4.2, { view: part(0.05, 0.45), curtain: 0x3a4a6a, curtainDark: 0x2a3650, pelmet: 0xc9a23a });
            tallWindow(room, 1.2, 0.8, 2.0, 4.2, { view: part(0.5, 0.9), curtain: 0x3a4a6a, curtainDark: 0x2a3650, pelmet: 0xc9a23a });
            hotBox(room, 2.1, 4.2, 0.4, 1.2, 2.9, -4.7, 'fonster', 'Fönstret mot stadens tak', 1.2, 'front', 590);
            const sun = new T.DirectionalLight(0xffb070, 0.6); sun.position.set(2, 3, -9); room.add(sun);
            chandelier(room, -1.2, 4.2, -2.6, 8);
            // matta
            const rug = new T.Mesh(new T.PlaneGeometry(8, 3.2), mat(0x2a3a5a, 0.95)); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.6, 0.012, -1.3); rug.receiveShadow = true; room.add(rug);
            const rb = new T.Mesh(new T.PlaneGeometry(7.5, 2.7), mat(0x7a2a34, 0.95)); rb.rotation.x = -Math.PI / 2; rb.position.set(-0.6, 0.014, -1.3); room.add(rb);
            // öronlappsfåtöljen med Walter
            const ch = new T.Group(), leather = mat(0x5a2a22, 0.6);
            box(ch, 1.0, 0.3, 0.9, 0, 0.36, 0, leather); box(ch, 1.0, 1.1, 0.2, 0, 0.95, -0.4, leather); [-1, 1].forEach(s => { box(ch, 0.18, 0.5, 0.9, s * 0.55, 0.55, 0, leather); box(ch, 0.16, 0.5, 0.3, s * 0.52, 1.25, -0.25, leather); });
            [[-0.42, 0.35], [0.42, 0.35], [-0.42, -0.35], [0.42, -0.35]].forEach(([x, z]) => cyl(ch, 0.04, 0.03, 0.2, x, 0.1, z, mat(0x2a1a10, 0.5), 6));
            ch.position.set(-1.4, 0, -2.7); ch.rotation.y = 0.25; room.add(ch);
            fx.walter = seated(R, 'ambassador', WALTER, -1.36, 0.52, -2.6, 0.25, 1.0, { id: 'amb_npc', name: 'Ambassadör Walter Hale', walkX: px(-0.2), walkY: 600, lookAt: 'left' });
            const st = new T.Group(); cyl(st, 0.3, 0.3, 0.04, 0, 0.62, 0, mat(0x4a3222, 0.5), 16); cyl(st, 0.04, 0.04, 0.6, 0, 0.31, 0, mat(0x4a3222, 0.5), 8); cyl(st, 0.04, 0.035, 0.1, 0.05, 0.69, 0, mat(0xd8a858, 0.2, 0.1, { transparent: true, opacity: 0.7 }), 10);
            st.position.set(-2.4, 0, -2.5); room.add(st);
            // 1. radiogrammofon
            const gram = new T.Group(), teak = mat(0x8a5a30, 0.45, 0.1);
            box(gram, 1.5, 0.7, 0.6, 0, 0.55, 0, teak); [[-0.6, 0.2], [0.6, 0.2], [-0.6, -0.2], [0.6, -0.2]].forEach(([x, z]) => cyl(gram, 0.03, 0.02, 0.22, x, 0.1, z, mat(0x2a1a10, 0.5), 6));
            box(gram, 0.6, 0.4, 0.02, -0.38, 0.55, 0.31, mat(0xc8b888, 0.85)); box(gram, 0.6, 0.14, 0.02, 0.38, 0.68, 0.31, mat(0x1a1a1a, 0.4)); [0.2, 0.56].forEach(x => { const k = cyl(gram, 0.045, 0.045, 0.04, x, 0.46, 0.32, mat(0xe8e2d0, 0.4), 10); k.rotation.x = Math.PI / 2; });
            fx.disc = cyl(gram, 0.26, 0.26, 0.012, 0.3, 0.92, 0, mat(0x0c0c0e, 0.25, 0.3), 24); cyl(gram, 0.08, 0.08, 0.014, 0.3, 0.925, 0, mat(0xc8302a, 0.6), 14);
            const lid = box(gram, 1.5, 0.04, 0.6, 0, 1.2, -0.28, teak); lid.rotation.x = -1.1;
            gram.position.set(-5.6, 0, -4.2); room.add(gram);
            hotBox(room, 1.6, 1.3, 0.8, -5.6, 0.7, -4.1, 'gramofon', 'Radiogrammofonen', -5.4, 'front', 595);
            fx.notes = [0, 1, 2].map(i => { const s = new T.Sprite(new T.SpriteMaterial({ map: canvasTexture(64, 64, (g) => { g.fillStyle = '#ffe9a0'; g.font = 'bold 50px serif'; g.textAlign = 'center'; g.fillText(['♪', '♫', '♪'][i], 32, 48); }), transparent: true, opacity: 0, depthWrite: false })); s.scale.set(0.4, 0.4, 1); room.add(s); return s; });
            // 2. tulpaner på ett runt bord
            const rt = new T.Group(); cyl(rt, 0.5, 0.5, 0.05, 0, 0.78, 0, mat(0x4a3222, 0.45), 20); cyl(rt, 0.05, 0.05, 0.75, 0, 0.4, 0, mat(0x4a3222, 0.45), 8); cyl(rt, 0.3, 0.32, 0.04, 0, 0.02, 0, mat(0x4a3222, 0.45), 14);
            cyl(rt, 0.11, 0.08, 0.3, 0, 0.96, 0, mat(0x9ac8d0, 0.15, 0.3, { transparent: true, opacity: 0.8 }), 12);
            fx.tulips = [];
            for (let i = 0; i < 7; i++) { const a = i * 0.9; const stem = cyl(rt, 0.008, 0.008, 0.36, Math.cos(a) * 0.06, 1.24, Math.sin(a) * 0.06, mat(0x3f7a34, 0.8), 4); stem.rotation.z = Math.cos(a) * 0.25; const b = ball(rt, 0.05, Math.cos(a) * 0.12, 1.44, Math.sin(a) * 0.1, mat(0xf0c030, 0.6)); b.scale.y = 1.4; b.visible = stem.visible = gs.getFlag(AM + '_blommor'); fx.tulips.push(b, stem); }
            rt.position.set(0.2, 0, -3.5); room.add(rt);
            hotBox(room, 1.0, 1.6, 1.0, 0.2, 0.9, -3.5, 'blommor', 'Bordet med den tomma vasen', 0.4, 'front', 595);
            const wrap = new T.Group(); for (let i = 0; i < 7; i++) { const b = ball(wrap, 0.05, -0.12 + i * 0.04, 0.03 + (i % 2) * 0.03, 0.2, mat(0xf0c030, 0.6)); } const pap = cone(wrap, 0.14, 0.5, 0, 0, 0, mat(0xe8e2d0, 0.9), 8); pap.rotation.x = Math.PI / 2;
            wrap.position.set(4.9, 0.94, -3.5); wrap.visible = !gs.getFlag(AM + '_blommor'); room.add(wrap); fx.wrap = wrap;
            // 3 + 4. skrivbordet: tidning, pralinask, telegram, låda
            const desk = new T.Group(), mah = mat(0x4a2a1a, 0.4, 0.12);
            box(desk, 2.6, 0.08, 1.1, 0, 0.9, 0, mah); [-1.0, 1.0].forEach(x => box(desk, 0.55, 0.85, 1.0, x, 0.44, 0, mah));
            fx.drawer = box(desk, 1.4, 0.16, 0.5, 0, 0.76, 0.28, mat(0x5a3422, 0.4, 0.12)); ball(desk, 0.03, 0, 0.76, 0.56, mat(0xd4af37, 0.3, 0.6));
            for (let i = 0; i < 9; i++) box(desk, 0.44, 0.012, 0.3, -0.85 + (i % 2) * 0.03, 0.95 + i * 0.013, -0.15, mat(0xf0e8a8, 0.9)).rotation.y = (i % 4) * 0.07;
            const paper = box(desk, 0.6, 0.03, 0.42, 0.0, 0.96, -0.1, mat(0xe8e2d0, 0.9)); paper.rotation.y = -0.15;
            const pr = box(desk, 0.42, 0.1, 0.32, 0.85, 0.99, 0.05, mat(0x7a1c22, 0.5)); box(desk, 0.44, 0.02, 0.06, 0.85, 1.045, 0.05, mat(0xd4af37, 0.3, 0.6));
            cyl(desk, 0.1, 0.13, 0.04, -0.3, 0.96, -0.38, mat(0xb8944a, 0.3, 0.6), 12); cyl(desk, 0.015, 0.015, 0.45, -0.3, 1.2, -0.38, mat(0xb8944a, 0.3, 0.6), 6); const lsh = cone(desk, 0.22, 0.2, -0.3, 1.48, -0.38, mat(0x2a5a3a, 0.5, 0.1, { emissive: 0x2a5a3a, emissiveIntensity: 0.5 }), 14); lsh.castShadow = false;
            const dl = new T.PointLight(0xffe2a8, 0.6, 5); dl.position.set(-0.3, 1.4, 0.1); desk.add(dl);
            desk.position.set(4.4, 0, -3.5); room.add(desk);
            hotBox(room, 0.7, 0.3, 0.5, 4.4, 1.15, -3.6, 'tidning', 'Dagens tidning', 4.2, 'front', 595);
            hotBox(room, 0.5, 0.3, 0.4, 5.25, 1.15, -3.45, 'praliner', 'Pralinasken', 5.0, 'front', 595);
            hotBox(room, 0.55, 0.3, 0.4, 3.55, 1.15, -3.65, 'telegram', 'Högen med telegram', 3.5, 'front', 595);
            hotBox(room, 1.4, 0.2, 0.3, 4.4, 0.76, -2.95, 'lada', 'Skrivbordslådan', 4.4, 'front', 595);
            // flagga, sigill, porträtt
            cyl(room, 0.03, 0.03, 3.2, 6.9, 1.6, -4.5, mat(0xb8944a, 0.3, 0.6), 8); cyl(room, 0.2, 0.24, 0.08, 6.9, 0.04, -4.5, mat(0xb8944a, 0.3, 0.6), 14); ball(room, 0.06, 6.9, 3.24, -4.5, mat(0xd4af37, 0.3, 0.6));
            painted(room, 1.2, 1.9, 6.9 + 0.3, 2.1, -4.45, (g, w, h) => { g.fillStyle = '#b22234'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) g.fillRect(i * w / 6.5 + w / 13, 0, w / 13, h); g.fillStyle = '#1a2a6a'; g.fillRect(0, 0, w, h * 0.4); g.fillStyle = '#fff'; for (let i = 0; i < 20; i++) g.fillRect(6 + (i % 5) * 12, 8 + Math.floor(i / 5) * 12, 3, 3); }, { res: 64 }).rotation.z = 0.06;
            picture(room, -1.2, 3.9, 1.0, 1.3, (g, w, h) => { g.fillStyle = '#2a2a30'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8b898'; g.beginPath(); g.ellipse(w / 2, h * 0.4, 18, 24, 0, 0, 7); g.fill(); g.fillStyle = '#15151a'; g.fillRect(w * 0.2, h * 0.64, w * 0.6, h * 0.4); g.fillRect(w * 0.36, h * 0.12, w * 0.28, h * 0.1); });
            const who = 'june', a = 'ambassador';
            this.chores = {
                gramofon: { who, look: 'Radiogrammofonen. Walter har inte rört den sedan i våras. Jag har en glad skiva liggande överst.', again: 'Skivan snurrar fortfarande. Walter trummar med ett finger, och tror att jag inte ser det.',
                    fx() { fx.playing = true; },
                    lines: [[who, 'Jag lägger på en glad skiva. Trumpeter, saxofoner, solsken i vinyl. Walter, lyssna: livet!'], [a, 'Det är en trumpet, June. Sådana spelar man på begravningar också. Man spelar bara fortare.']] },
                blommor: { who, look: 'Vasen är tom. Tulpanerna jag köpte på Grand Sablon ligger kvar i sitt papper på skrivbordet.', again: 'Tulpanerna står där och är gula. Det är deras enda uppgift och de sköter den bra.',
                    fx(c) { fx.tulips.forEach(t => { t.visible = true; }); fx.wrap.visible = false; c.sfx('pickup'); },
                    lines: [[who, 'Gula tulpaner, rakt framför näsan på honom. De är nästan oförskämt hoppfulla.'], [a, 'Vackra. Om en vecka är de bruna. Precis som alla allianser jag har förhandlat fram.']] },
                tidning: { who, look: 'Dagens tidning. Det måste finnas en enda god nyhet i den. Någonstans. Långt bak.', again: 'Jag har läst den goda nyheten två gånger. Det finns bara en.',
                    lines: [[who, 'Walter, hör här! Skolbarn i Gent har samlat in pengar till en sjuk hund. Och hunden överlevde!'], [a, 'Hunden överlevde. Men läs längre ner: ägaren har gått i konkurs. Man får aldrig hela nyheten på första sidan.']] },
                praliner: { who, look: 'En ask praliner från chokladmakaren vid Sablon. Mitt tyngsta artilleri.', again: 'Asken är halvtom. Det är det närmaste Walter har kommit entusiasm den här veckan.',
                    lines: [[who, 'Praliner från chokladmakaren vid Sablon. Jag matar dig själv om det behövs, Walter.'], [a, 'Belgisk choklad är bara socker med diplomatpass. ... Men jag tar en. Jag är inget monster.']] }
            };
        },
        interact(c, id, verb, item) {
            const who = 'june', a = 'ambassador', act = ACT.includes(verb);
            if (id === 'lada') {
                if (!act) { c.say(who, 'Walters skrivbordslåda. Den är inte låst. En dam snokar inte. En dam letar efter frimärken.'); return true; }
                c.set('juneSawRing'); this.fx.drawerOpen = this.t;
                c.seq(c.num('juneRingLooks') ? [[who, 'Asken ligger kvar. Jag har fortfarande inte sett den.']] : [[who, 'Frimärken, lack, en brevkniv... och längst in en liten sammetsask från en juvelerare på avenue Louise.'], [who, 'Jag har inte sett den. Jag har absolut inte sett den. Jag stänger lådan och har aldrig varit här.']]);
                c.inc('juneRingLooks');
                return true;
            }
            if (id === 'telegram') { c.seq([[who, 'Telegram från hela världen. Berlin. Laos. Kongo. Överst ligger gårdagens, från Ndola. Walter har läst det så många gånger att hörnen är mjuka.'], [a, 'Rör dem inte, June. De ligger i den ordning världen går under.']]); return true; }
            if (id === 'fonster') { c.say(who, 'Bryssels tak i eftermiddagssol, trappgavlar och skorstenar, och längst bort rådhustornet vid Grand-Place. I kväll ska vi dit, vare sig han vill eller inte.'); return true; }
            if (id === 'amb_npc') {
                if (!act) { c.say(who, 'Walter ser ut som en man som har läst sista sidan i boken och inte tyckte om slutet.'); return true; }
                c.seq(c.num(AM + 'Count') < 4
                    ? [[who, 'Walter? Vad tänker du på?'], [a, 'På ingenting, June. Det är det enda ämne där jag aldrig har blivit besviken.']]
                    : [[who, 'Walter. Rocken. Hatten. Nu går vi.'], [a, 'Jag följer med. Under protest, och med paraply.']]);
                return true;
            }
            return chores(AM, 4, function (c2) {
                c2.seq([[who, 'Musik, blommor, goda nyheter och choklad. Jag har försökt allt. Hur kan en människa vara så uppgiven, Walter?'],
                        [a, 'Jag tror inte att världen är ond, June. Jag tror bara att den inte bryr sig. I förrgår natt störtade den ende man i FN som fortfarande försökte. I dag skriver jag ett telegram om saken. I morgon arkiverar någon telegrammet.'],
                        [who, 'Kom. Vi går ut i kväll. Grand-Place i skymningen, fiolmusik och vafflor. Ingen ambassadör har någonsin vunnit en förhandling mot en våffla.'],
                        [a, 'Om det regnar har jag rätt. Och jag älskar att ha rätt. Jag hatar det, men jag älskar det.']],
                    () => { c2.set('ambDone'); c2.go('scene5_flyg_bryssel'); });
            }).call(this, c, id, verb, item);
        },
        update(dt, t) {
            const fx = this.fx; this.t = t;
            if (fx.playing || window.GameState.getFlag(AM + '_gramofon')) { fx.disc.rotation.y = t * 3.4; fx.notes.forEach((n, i) => { const k = (t * 0.4 + i / 3) % 1; n.position.set(-5.3 + Math.sin(t * 2 + i * 2) * 0.3 + k * 0.6, 1.3 + k * 1.6, -3.9); n.material.opacity = 0.9 * (1 - k); }); }
            if (fx.drawerOpen !== undefined) { const k = t - fx.drawerOpen; fx.drawer.position.z = 0.28 + Math.max(0, Math.min(0.3, k < 2.4 ? k : 2.7 - k)); }
        },
        hotspots: {}
    });

    // ==================================================================
    // 2. GRAND-PLACE — skymning, och tre bokstäver på himlen
    // ==================================================================
    makeScene({
        // En dialogmeny är körbara funktioner och följer inte med i en sparfil.
        // Återskapa rätt fråga från antalet bokstäver vid återkomst.
        onEnter(c) {
            if (c.flag('ambKFinale') && !c.flag('ambKvallDone')) {
                this.onInteract('amb_npc', 'PRATA MED', null);
                return true;
            }
        },
        id: 'scene5_brysselkvall', fog: [0x2a2440, 0.008], grade: GRADE(1.75, { bloom: 0.7, bloomThreshold: 0.82, highTint: [1.14, 1.0, 0.84] }),
        playAs: ['june', Object.assign({}, JUNE, { coat: 0x7a2a3a })], starts: { default: [300, 640, 'right'] },
        cam25: { dist: 13, height: 2.0, lookY: 3.0 }, pan: [-3.0, 3.0],
        ambience: 'night',
        intro: [
            ['berattare', 'Grand-Place i skymningen. Gillehusens guld glöder, duvorna går till sängs och en fiol spelar något som nästan är glatt. June går. Walter följer med.'],
            ['june', 'En sista chans att få honom att tro på något. Fiolmusik eller vafflor. Helst båda, i den ordningen.']
        ],
        build(R, gs) {
            const room = R.roomGroup, fx = this.fx;
            room.add(skyDome([[0, '#0e1230'], [0.3, '#2a2a5a'], [0.44, '#7a4a6a'], [0.5, '#e89a60'], [0.52, '#2a2430'], [1, '#1a1620']]));
            room.add(stars(120, 82));
            room.add(new T.HemisphereLight(0xb8b0e0, 0x3a2a2a, 0.75));
            const moon = new T.DirectionalLight(0xc8c0ff, 0.6); moon.position.set(-4, 9, 6); moon.castShadow = true; moon.shadow.camera.left = -12; moon.shadow.camera.right = 12; moon.shadow.camera.top = 9; moon.shadow.camera.bottom = -6; room.add(moon);
            const cob = canvasTexture(256, 256, (g, w, h) => { g.fillStyle = '#4a464c'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.fillStyle = 'hsl(' + (250 + Math.random() * 40) + ',6%,' + (30 + Math.random() * 22) + '%)'; g.beginPath(); g.ellipse(x * 16 + 8 + (y % 2) * 8, y * 16 + 8, 7, 6.5, 0, 0, 7); g.fill(); } });
            cob.wrapS = cob.wrapT = T.RepeatWrapping; cob.repeat.set(12, 6);
            const ground = new T.Mesh(new T.PlaneGeometry(46, 22), new T.MeshStandardMaterial({ map: cob, roughness: 0.5, metalness: 0.08 })); ground.rotation.x = -Math.PI / 2; ground.position.z = -3; ground.receiveShadow = true; room.add(ground);
            // gillehus med trappgavlar och guld
            const gold = mat(0xd4af37, 0.3, 0.6);
            for (let i = 0; i < 8; i++) {
                const x = -10.5 + i * 2.9, hh = 3.5 + (i % 3) * 0.5, w = 2.7, g = new T.Group();
                box(g, w, hh, 1.6, 0, hh / 2, 0, mat([0x6a5a48, 0x5e5044, 0x74604a][i % 3], 0.85));
                for (let s = 0; s < 4; s++) box(g, w - s * 0.6, 0.36, 1.5, 0, hh + 0.18 + s * 0.36, 0, mat([0x6a5a48, 0x5e5044, 0x74604a][i % 3], 0.85));
                ball(g, 0.16, 0, hh + 1.62, 0.2, gold); box(g, w - 0.1, 0.1, 0.1, 0, hh, 0.82, gold); box(g, w - 0.1, 0.08, 0.1, 0, hh * 0.5, 0.82, gold);
                for (let f = 0; f < 2; f++) for (let k = 0; k < 3; k++) { const lit = (i + f + k) % 3 !== 0; box(g, 0.42, 0.7, 0.05, -0.8 + k * 0.8, 1.2 + f * 1.3, 0.82, lit ? glow(k % 2 ? 0xffd98a : 0xffe8b8) : mat(0x2a2630, 0.5)).castShadow = false; }
                box(g, 0.6, 0.7, 0.06, 1.0, 0.35, 0.82, mat(0x2a1c14, 0.7));
                g.position.set(x, 0, -7.4); room.add(g);
            }
            // rådhuset med sitt torn
            const hall = new T.Group(), stone = mat(0x8a7c68, 0.9);
            box(hall, 7.5, 4.6, 2.0, 0, 2.3, 0, stone); const hr = box(hall, 7.7, 1.6, 2.2, 0, 5.3, 0, mat(0x3a3a48, 0.7)); hr.castShadow = false;
            for (let k = 0; k < 9; k++) box(hall, 0.4, 1.3, 0.05, -3.2 + k * 0.8, 2.6, 1.02, glow(0xffd98a)).castShadow = false;
            for (let k = 0; k < 9; k++) box(hall, 0.5, 1.2, 0.2, -3.2 + k * 0.8, 0.7, 1.0, mat(0x2a2630, 0.6));
            box(hall, 1.7, 8.5, 1.7, 0, 6.5, 0.2, stone); box(hall, 2.0, 0.3, 2.0, 0, 10.8, 0.2, stone);
            for (let s = 0; s < 4; s++) { const c = cyl(hall, 0.12, 0.14, 1.6, (s % 2 ? 1 : -1) * 0.85, 11.7, 0.2 + (s < 2 ? 1 : -1) * 0.85, stone, 6); }
            const sp = cone(hall, 0.95, 4.2, 0, 13.0, 0.2, mat(0x3a3a48, 0.7), 8); ball(hall, 0.12, 0, 15.2, 0.2, gold);
            box(hall, 0.5, 0.8, 0.05, 0, 8.6, 1.06, glow(0xffe8b8));
            hall.position.set(-1.5, 0, -10.2); room.add(hall);
            const fl = new T.SpotLight(0xffd9a0, 1.6, 40, 0.7, 0.6); fl.position.set(-1.5, 0.5, -5); fl.target.position.set(-1.5, 9, -10); room.add(fl, fl.target);
            // lyktor
            [-6.2, -0.2, 5.6].forEach((x, i) => lampPost(room, x, -3.2, 0xffd88a, true, 3.6));
            // kaféet: bord och stolar
            [[-3.6, -2.2], [-2.2, -3.0]].forEach(([x, z]) => { cyl(room, 0.42, 0.42, 0.04, x, 0.74, z, mat(0xf2ede0, 0.6), 16); cyl(room, 0.04, 0.04, 0.72, x, 0.37, z, mat(0x1a1a1c, 0.5), 6); cyl(room, 0.24, 0.24, 0.03, x, 0.02, z, mat(0x1a1a1c, 0.5), 12); cyl(room, 0.03, 0.04, 0.12, x + 0.1, 0.82, z, glow(0xffc060), 8); });
            // Walter
            fx.walter = person(R, 'ambassador', Object.assign({}, WALTER, { coat: 0x3a3a44, hat: 'fedora', hatColor: 0x2a2a30 }), 1.2, 0, -1.6, -0.3, 1.0, { id: 'amb_npc', name: 'Ambassadör Walter Hale', walkX: px(0.2), walkY: 620, lookAt: 'right' });
            // fiolspelaren
            fx.vio = person(R, 'violinist', { kind: 'teen', jacketColor: 0x5a2a3a, shirtColor: 0xe8e2d0, pantsColor: 0x2a2a30, hairColor: 0x2a1a10, hairStyle: 'curly', beard: 'mustache', hat: 'flat', hatColor: 0x3a3028, heightScale: 0.98, pose: { arm: -1.2, armL: -0.9, elbow: -1.7 } }, -5.2, 0, -1.9, 0.4, 1.0, { id: 'violinist', name: 'Gatumusikanten', walkX: px(-4.1), walkY: 620, lookAt: 'left' });
            const vcase = box(room, 0.9, 0.12, 0.34, -4.4, 0.06, -1.3, mat(0x2a1a10, 0.7)); box(room, 0.84, 0.02, 0.28, -4.4, 0.13, -1.3, mat(0x7a1c2c, 0.9)); [0, 1, 2].forEach(i => cyl(room, 0.035, 0.035, 0.01, -4.6 + i * 0.16, 0.145, -1.3 + (i % 2) * 0.06, mat(0xd4af37, 0.3, 0.7), 10));
            // vaffelståndet
            const stand = new T.Group();
            box(stand, 2.2, 1.0, 1.0, 0, 0.5, 0, mat(0xd8d0b8, 0.8)); box(stand, 2.4, 0.08, 1.2, 0, 1.04, 0, mat(0x8a5a30, 0.6));
            [-1.05, 1.05].forEach(x => box(stand, 0.08, 1.5, 0.08, x, 1.8, 0.5, mat(0xf2ede0, 0.6)));
            const aw = box(stand, 2.6, 0.08, 1.5, 0, 2.55, 0.25, new T.MeshStandardMaterial({ map: canvasTexture(64, 16, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c8302a' : '#f2ede0'; g.fillRect(i * 8, 0, 8, h); } }), roughness: 0.8 })); aw.rotation.x = 0.25;
            sign(stand, 'GAUFRES · WAFELS', 1.9, 0.3, 0, 0.6, 0.51, { bg: '#7a1c22', fg: '#ffe9a0', font: 50, border: false });
            box(stand, 0.5, 0.14, 0.4, -0.5, 1.15, 0, mat(0x2a2a2e, 0.4, 0.5)); fx.waffles = [0, 1, 2].map(i => box(stand, 0.24, 0.05, 0.18, 0.3 + i * 0.3, 1.11, 0.1, mat(0xd8a050, 0.8)));
            const wl = new T.PointLight(0xffd08a, 1.1, 6); wl.position.set(0, 2.2, 0.6); stand.add(wl); ball(stand, 0.07, 0, 2.38, 0.5, glow(0xfff0c0));
            stand.position.set(6.0, 0, -2.6); room.add(stand);
            fx.steam = [0, 1].map(() => { const p = puff(0xffffff, 0.4, 0.3); room.add(p); return p; });
            person(R, 'vaffelfru', { kind: 'woman', jacketColor: 0x4a6a5a, skirtColor: 0x3a4a44, hairColor: 0x9a8a80, hairStyle: 'updo', pearls: false, heightScale: 0.95 }, 6.6, 0, -3.3, -0.4, 1.0, { id: 'vaffla', name: 'Madame Godelieve och hennes vafflor', walkX: px(5.0), walkY: 620, lookAt: 'right' });
            // duvor
            fx.doves = []; for (let i = 0; i < 9; i++) { const d = new T.Group(); const b = ball(d, 0.09, 0, 0.09, 0, mat(0x9a9aa8, 0.9)); b.scale.set(1.5, 1, 1); ball(d, 0.05, 0.12, 0.17, 0, mat(0x8a8a98, 0.9)); d.position.set(-1.5 + Math.random() * 5, 0, -3.6 - Math.random() * 1.6); d.rotation.y = Math.random() * 6; d.userData = { x: d.position.x, z: d.position.z, ph: Math.random() * 6, vx: (Math.random() - 0.5) * 4, vz: -1 - Math.random() * 2 }; room.add(d); fx.doves.push(d); }
            // rökbokstäverna och planet
            fx.letters = ['D', 'A', 'G'].map((ch, i) => {
                // har spelaren skrivit bokstäverna själv är det den röken som hänger här
                const own = gs.flags.dagStreck && gs.flags.dagStreck[ch];
                const tex = own && window.FlygKit ? window.FlygKit.smokeLetter(own) : canvasTexture(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.shadowColor = 'rgba(255,240,230,0.95)'; g.shadowBlur = 26; g.fillStyle = 'rgba(255,244,236,0.95)'; g.font = 'bold 180px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 128, 136); g.fillText(ch, 130, 138); });
                const sp2 = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, fog: false, color: 0xffe2d0 }));
                sp2.scale.set(4.2, 4.2, 1); sp2.position.set([-7.4, 1.8, 6.6][i], 10.0 + (i === 1 ? 0.3 : 0), -14); sp2.userData.noContact = true; room.add(sp2); return sp2;
            });
            fx.jet = makeDraken({ gear: false }); fx.jet.scale.setScalar(0.07); fx.jet.visible = false; room.add(fx.jet);
            fx.trail = []; for (let i = 0; i < 16; i++) { const p = puff(0xffeae0, 0.5, 0); room.add(p); fx.trail.push(p); }
            fx.shown = gs.flags.ambKvallLetters || 0;
            fx.letters.forEach((L, i) => { if (i < fx.shown) L.material.opacity = 0.95; });
            const who = 'june', a = 'ambassador';
            this.chores = {
                violinist: { who, look: 'En gatumusikant med fiol och uppfälld fodral. Han spelar något sorgset, mycket vackert.', again: 'Han spelar bara för oss nu. Och för en duva som verkar kunna melodin.',
                    lines: [[who, 'Herr musikant, kan ni spela något hoppfullt? Något man vågar tro på?'], ['violinist', 'Madame, jag spelar bara i moll. Men jag kan spela moll mycket hoppfullt.'], [a, 'Där har du hela Europa i en mening, June.']] },
                vaffla: { who, look: 'Ett vaffelstånd med randig markis. Det doftar smör, vanilj och pärlsocker över halva torget.', again: 'Vi har ätit upp. Walter har pärlsocker på slipsen och har inte märkt det.',
                    fx() { fx.waffles[0].visible = fx.waffles[1].visible = false; },
                    lines: [[who, 'Två vafflor, madame. Mycket pärlsocker och ingen grädde. Walter, gapa.'], ['vaffelfru', 'Monsieur ser ut att behöva tre. Den tredje bjuder huset på. Det gör vi för alla som ser ut som en måndag.'], [a, 'Socker. Det är så de tar knäcken på oss. ... Den var god. Skriv inte det i något telegram.']] }
            };
        },
        interact(c, id, verb, item) {
            const sc = this, fx = this.fx, who = 'june', a = 'ambassador', act = ACT.includes(verb);
            const letter = (n) => { fx.shown = n; c.set('ambKvallLetters', n); fx.reveal = { i: n - 1, t0: sc.t }; };
            const again = (line, retry) => c.seq([[a, line], [who, 'Nej. Det där dög inte. En gång till.']], retry);
            const round3 = () => {
                letter(3);
                c.seq([[who, 'Ett G! Det står DAG, Walter. D, A, G!'],
                       [a, 'Dag.'],
                       [a, 'Det är hans namn, June. Hammarskjölds. Någon har flugit hit och skrivit hans förnamn på himlen över Europa, med ett jaktplan, som man ritar i imman på en ruta.'],
                       [a, 'Och på hans språk betyder det ordet dagsljus. Jag har skrivit telegram i tjugo år och aldrig fått in så mycket på tre bokstäver.'],
                       [who, 'Så världen bryr sig, Walter?'],
                       [a, 'Någon i den gör det. Två, av flygningen att döma, och ingen av dem har flygcertifikat. Jag har haft fel, June. Det har hänt två gånger i mitt liv. Båda gångerna stod du bredvid.']],
                    () => c.seq(c.flag('juneSawRing')
                        ? [[a, 'June. Jag har en ask i innerfickan. Den har legat i min skrivbordslåda i två år.'], [who, 'Jag vet, Walter. Jag har dammat den.'], [a, 'Du har... Naturligtvis har du det. Vill du gifta dig med mig? Jag vågar tro på morgondagen om du står bredvid.'], [who, 'Ja. Ja, tusen gånger ja!']]
                        : [[a, 'June. Jag har haft en ring i skrivbordslådan i två år. Jag vågade aldrig, för jag trodde inte att det fanns någon morgondag att lova bort.'], [a, 'Vill du gifta dig med mig? Jag vågar tro på den om du står bredvid.'], [who, 'Ja. Ja, tusen gånger ja!']],
                        () => { c.sfx('romantic_crescendo'); c.seq([['violinist', 'Nu, madame, spelar jag i dur. Men bara i kväll.'], ['vaffelfru', 'Vafflor åt hela torget! Huset bjuder! Nej, monsieur l\'ambassadeur bjuder, han ser ut att ha råd!'], ['berattare', 'Högt över rådhustornet vickade ett silverfärgat plan på vingarna och försvann söderut. Tre bokstäver hängde kvar över Bryssel och blev sakta rosa.']], () => { c.set('ambKvallDone'); c.go('scene4_bryssel'); }); }));
            };
            const round2 = () => {
                letter(2);
                c.seq([[who, 'Ett A! Titta, Walter, det kommer en bokstav till!'], [a, 'D, A. "Da." Det är ryska för ja. Då är det alltså ryssarna, och de säger ja till något. Det brukar inte vara bra.']],
                    () => c.choose([
                        ['"Vänta på nästa bokstav, Walter."', () => c.seq([[who, 'Det är inte färdigt. Vänta på nästa bokstav. Du som alltid säger att man ska läsa hela telegrammet.'], [a, 'Det är oförskämt att citera en man mot honom själv. ... Jag väntar.']], round3)],
                        ['"Då går vi väl hem."', () => again('Äntligen ett förnuftigt förslag. Jag har ett telegram att skriva.', round2b)]
                    ]));
            };
            const round2b = () => c.choose([
                ['"Vänta på nästa bokstav, Walter."', () => c.seq([[who, 'Stanna. Vänta på nästa bokstav. Du som alltid säger att man ska läsa hela telegrammet.'], [a, 'Det är oförskämt att citera en man mot honom själv. ... Jag väntar.']], round3)],
                ['"Då går vi väl hem."', () => again('Rocken är redan knäppt.', round2b)]
            ]);
            const round1 = () => c.choose([
                ['"Det är inte reklam. Reklam flyger inte så illa."', () => c.seq([[who, 'Det där är inte reklam, Walter. Reklam flyger inte så illa. Titta på loopen, den är ju sned!'], [a, 'Hm. En reklamflygare hade fått sparken för den där svängen. Jag tittar. Men bara för att kontrollera.']], round2)],
                ['"Du har säkert rätt, Walter."', () => again('Naturligtvis har jag rätt. Det är mitt yrke.', round1)]
            ]);
            if (id === 'amb_npc') {
                if (act && c.flag('ambKFinale') && !c.flag('ambKvallDone')) {
                    if (c.num('ambKvallLetters') === 2) round2b();
                    else round1();
                    return true;
                }
                if (!act) { c.say(who, c.flag('ambKvallDone') ? 'Walter ler. Jag har väntat fyra år på att få se hur det ser ut.' : 'Walter tittar ner i gatstenarna. Han säger att de i alla fall är stabila.'); return true; }
                c.seq([[who, 'Walter, titta upp någon gång. Det är en vacker kväll.'], [a, 'Jag tittar på gatstenarna, June. De har legat här i trehundra år och har aldrig lovat någon något.']]);
                return true;
            }
            return chores(AM + 'K', 2, function (c2) {
                c2.seq([[who, 'Walter? Du lyssnar inte. Du... tittar upp?'],
                        ['berattare', 'Från väster, över gillehusens tak, kom ett ljud som inte hörde hemma i en Brysselkväll. Ett litet silverfärgat plan steg rakt upp i den sista solen, och efter sig drog det ett streck av vit rök.']],
                    () => {
                        fx.fly = { t0: sc.t }; fx.jet.visible = true; c2.sfx('jet_roar'); letter(1);
                        c2.seq([[who, 'Det ritar! Det ritar en bokstav! Ett D!'], [a, 'Ett D. Det är reklam, June. För ett tvättmedel, förmodligen. De har råd med flygplan nuförtiden.']], round1);
                    });
            }).call(this, c, id, verb, item);
        },
        update(dt, t) {
            const fx = this.fx; this.t = t;
            fx.steam.forEach((p, i) => { const k = (t * 0.4 + i / 2) % 1; p.position.set(5.5 + Math.sin(t + i) * 0.08, 1.3 + k * 1.2, -2.5); p.material.opacity = 0.3 * (1 - k); p.scale.setScalar(0.3 + k * 0.5); });
            if (fx.vio) { const a = fx.vio; if (a.pose) a.pose.arm = -1.2 + Math.sin(t * 5) * 0.25; }
            if (fx.reveal) { const k = Math.min(1, (t - fx.reveal.t0) / 2.5); fx.letters[fx.reveal.i].material.opacity = 0.95 * k; if (k >= 1) fx.reveal = null; }
            fx.letters.forEach((L, i) => { L.position.x += dt * 0.02; L.scale.x = 4.2 + Math.sin(t * 0.3 + i) * 0.08; });
            if (fx.fly) {
                const k = (t - fx.fly.t0) / 26, a = k * Math.PI * 6;
                const x = -10 + (k * 20) % 20, y = 10.0 + Math.sin(a) * 1.7, z = -14;
                fx.jet.position.set(x, y, z); fx.jet.rotation.set(0, Math.PI / 2, 0); fx.jet.rotation.z = Math.cos(a) * 0.8;
                fx.trail.forEach((p, i) => { const u = ((t * 0.8 + i / fx.trail.length) % 1); p.position.set(x - u * 2.2, y - Math.sin(a - u) * 0.2 * 0 - u * 0.15, z); p.material.opacity = 0.6 * (1 - u); p.scale.setScalar(0.3 + u * 0.9); });
                fx.doves.forEach(d => { const u = t - fx.fly.t0; d.position.set(d.userData.x + d.userData.vx * u, Math.min(9, u * 2.4), d.userData.z + d.userData.vz * u); d.visible = u < 5; });
                if (k > 1) { fx.fly = null; fx.jet.visible = false; fx.trail.forEach(p => { p.material.opacity = 0; }); }
            } else fx.doves.forEach(d => { d.rotation.y += Math.sin(t * 1.5 + d.userData.ph) * dt; d.position.y = Math.abs(Math.sin(t * 3 + d.userData.ph)) * 0.02; });
        },
        hotspots: {}
    });
})();
