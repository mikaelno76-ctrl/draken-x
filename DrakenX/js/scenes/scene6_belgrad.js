/**
 * ============================================================================
 * DRAKEN X — AKT IV: AJVARFÄLLAN I BELGRAD (spelbart, tre platser)
 *
 *   scene4_belgrad   Batajnicas flygfält, natt. Tankbilsföraren Dragan fyller
 *                    inte på en droppe utan rekvisition R-7, underskriven och
 *                    stämplad av marskalken personligen.
 *   scene6_terrass   Marskalk Titos fest. Först skålar man, sedan äter man,
 *                    sist skriver man. Conny vill ha lingonsylt.
 *   scene6_kok       Kokerskan Milicas kök. På burkarna står LJUTI AJVAR,
 *                    och Ljuti måste ju betyda ljuvlig.
 *
 * Kedjan: blankett av Dragan -> skål ("Živeli!") -> byt till dig en burk hos
 * Milica mot en skiva limpa med messmör -> Conny äter tre matskedar -> Lasse
 * smusslar undan bubbelvinet -> Tito skriver under -> sigillringen doppas i
 * ajvar som stämpelfärg -> Dragan tankar -> Medelhavet.
 *
 * Tito skildras som värd: generös, högljudd och road. Övriga är påhittade.
 * ============================================================================
 */
(function () {
    'use strict';
    const K = window.SceneKit, V = window.Vardag;
    const T = THREE;
    const { mat, glow, px, put, box, cyl, ball, cone, canvasTexture, sign, painted, hot, hotBox, skyDome, glowSprite, puff, stars, person, seated, tree, bush, makeCar, makeDraken, makeScene, lampPost } = K;
    const ACT = V.ACT;
    const GR = (e, o) => Object.assign({ exposure: e, bloom: 0.6, bloomThreshold: 0.85, vignette: 0.42, saturation: 1.12, shadowTint: [0.84, 0.94, 1.2], highTint: [1.12, 1.0, 0.84] }, o || {});

    const TITO = { kind: 'teen', jacketColor: 0xf2efe6, shirtColor: 0xffffff, pantsColor: 0xe8e4d8, hairColor: 0x9a9a98, hairStyle: 'slick', medals: 3, epaulettes: true, tie: 0x1a1a22, shoulderScale: 1.22, jawWidth: 1.2, heightScale: 0.98 };
    const DRAGAN = { kind: 'teen', jacketColor: 0x4a5a4a, shirtColor: 0x8a8a78, pantsColor: 0x3a4438, hairColor: 0x2a2018, beard: 'mustache', hat: 'flat', hatColor: 0x3a4438, shoulderScale: 1.16, jawWidth: 1.14 };
    const MILICA = { kind: 'woman', jacketColor: 0x7a3a3a, skirtColor: 0x3a3a44, hairColor: 0x5a4a44, hairStyle: 'updo', band: 0xc8302a, pearls: false, heightScale: 0.94, shoulderScale: 1.1 };
    const WAITER = { kind: 'teen', jacketColor: 0x15151a, shirtColor: 0xffffff, pantsColor: 0x15151a, hairColor: 0x1a1410, hairStyle: 'slick', tie: 0x15151a, beard: 'mustache', heightScale: 1.02 };

    function jugoFlag(g, w, h) { g.fillStyle = '#1a3a8a'; g.fillRect(0, 0, w, h / 3); g.fillStyle = '#fff'; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = '#c8202a'; g.fillRect(0, h * 2 / 3, w, h / 3); g.fillStyle = '#c8202a'; g.strokeStyle = '#f2c200'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? h * 0.13 : h * 0.3; g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }

    // ==================================================================
    // 1. BATAJNICA — plattan, tankbilen och Dragan
    // ==================================================================
    makeScene({
        id: 'scene4_belgrad', fog: [0x0a0f1a, 0.012], grade: GR(2.6),
        cam25: { dist: 10.5, height: 2.1, lookY: 1.7 }, pan: [-4.2, 4.2],
        starts: { default: [300, 640, 'right'], fest: [1080, 640, 'left'] },
        ambience: 'night',
        onEnter(c) {
            window.SceneKitEnsureBag(c.gs);
            if (c.flag('belgradIntro')) return true;
            c.set('belgradIntro');
            c.seq([['berattare', 'Strax efter midnatt tog Tors Vrede mark på Batajnicas militärflygfält utanför Belgrad, på de sista dropparna fotogen. Jugoslavien var alliansfritt, precis som Sverige. Det borde alltså gå bra.'],
                   ['conny', 'Tanken ä tom som min plånbok, Lasse. Men där står en tankbil! Vinka åt gubben!']]);
            return true;
        },
        build(R, gs) {
            const room = R.roomGroup, fx = this.fx;
            room.add(skyDome([[0, '#060a1c'], [0.4, '#101a3a'], [0.5, '#27304a'], [0.51, '#0c1016'], [1, '#080a0e']])); room.add(stars(240, 85));
            room.add(new T.HemisphereLight(0x8fa8e0, 0x202428, 0.6));
            const moon = new T.DirectionalLight(0x9ab8ff, 0.75); moon.position.set(-6, 11, 6); moon.castShadow = true; moon.shadow.camera.left = -14; moon.shadow.camera.right = 14; moon.shadow.camera.top = 10; moon.shadow.camera.bottom = -8; room.add(moon);
            const ms = glowSprite(0xdfe8ff, 5, 0.9); ms.position.set(-18, 16, -60); room.add(ms);
            const tar = new T.Mesh(new T.PlaneGeometry(60, 30), mat(0x24282e, 0.7, 0.1)); tar.rotation.x = -Math.PI / 2; tar.position.z = -6; tar.receiveShadow = true; room.add(tar);
            for (let i = -6; i <= 6; i++) box(room, 2.2, 0.01, 0.12, i * 4.4, 0.012, 2.6, mat(0xd8d4b8, 0.8)).castShadow = false;
            for (let i = 0; i < 14; i++) { const b = ball(room, 0.08, -20 + i * 3.2, 0.1, -15, glow(i % 3 ? 0x4aa8ff : 0xffe9a0)); b.castShadow = false; }
            // hangar med röd stjärna, i bakgrunden
            const hg = new T.Group(); const arch = new T.Mesh(new T.CylinderGeometry(6, 6, 13, 20, 1, false, 0, Math.PI), mat(0x3a423e, 0.8)); arch.rotation.z = Math.PI / 2; arch.rotation.y = Math.PI / 2; hg.add(arch);
            box(hg, 12, 0.4, 0.3, 0, 0.2, 6.5, mat(0x2a302c, 0.8)); const dr = box(hg, 8, 4.4, 0.2, 0, 2.2, 6.4, glow(0x3a3420));
            painted(hg, 1.6, 1.6, 0, 5.0, 6.52, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#c8202a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? w * 0.2 : w * 0.46; g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } g.fill(); }, { res: 128, glow: true, transparent: true });
            hg.position.set(-11, 0, -19); room.add(hg);
            // Tors Vrede på plattan
            const jet = makeDraken({ gear: true }); jet.position.set(-4.6, 2.04, -7.6); jet.rotation.y = Math.PI / 2 - 0.5; jet.userData.setBurner(false); room.add(jet); fx.jet = jet;
            hotBox(room, 7, 3, 5, -4.2, 1.8, -6.4, 'draken', 'Tors Vrede (tanken tom)', -3.2, 'front', 590);
            // tankbilen
            const tb = new T.Group(), og = mat(0x4a5a44, 0.6, 0.2);
            const tank = cyl(tb, 1.0, 1.0, 4.4, -0.4, 1.9, 0, mat(0x8a9088, 0.4, 0.45), 20); tank.rotation.z = Math.PI / 2;
            [-2.6, 1.8].forEach(x => { const e = ball(tb, 1.0, x, 1.9, 0, mat(0x8a9088, 0.4, 0.45)); e.scale.x = 0.3; });
            box(tb, 1.7, 1.6, 2.0, 3.0, 1.5, 0, og); box(tb, 1.0, 0.7, 1.8, 3.2, 2.0, 0, glow(0x2a3a44)); box(tb, 6.4, 0.3, 1.9, 0.4, 0.75, 0, mat(0x1a1c1e, 0.7));
            [[-2.0, 1], [-0.6, 1], [2.9, 1], [-2.0, -1], [-0.6, -1], [2.9, -1]].forEach(([x, s]) => { const w = cyl(tb, 0.5, 0.5, 0.34, x, 0.5, s * 0.95, mat(0x111214, 0.9), 16); w.rotation.x = Math.PI / 2; });
            sign(tb, 'JUGOPETROL', 2.8, 0.46, -0.4, 1.9, 1.01, { bg: '#8a9088', fg: '#c8202a', font: 60, border: false, lit: true });
            sign(tb, 'ZAPALJIVO', 1.2, 0.24, -0.4, 1.35, 1.0, { bg: '#f2c200', fg: '#15181c', font: 50, border: false, lit: true });
            fx.hose = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-2.9, 1.2, 0.4], [-4.0, 0.2, 0.6], [-6.2, 0.15, -1.2], [-7.4, 1.6, -4.6]].map(p => new T.Vector3(p[0], p[1], p[2]))), 24, 0.06, 6), mat(0x15181c, 0.7)); fx.hose.visible = false; tb.add(fx.hose);
            [3.6].forEach(x => [-0.7, 0.7].forEach(z => { const l = ball(tb, 0.14, x + 0.3, 1.1, z, glow(0xfff2c0)); l.castShadow = false; }));
            tb.position.set(2.6, 0, -4.6); tb.rotation.y = 0.12; room.add(tb);
            hot(tank, 'tankbil', 'Tankbilen (flygfotogen)', 2.0, 'front', 590);
            const tl = new T.PointLight(0xffe2a8, 1.1, 10); tl.position.set(3.0, 3.4, -1.6); room.add(tl);
            fx.dragan = person(R, 'dragan', DRAGAN, 4.9, 0, -2.3, -0.5, 1.0, { id: 'dragan_npc', name: 'Tankbilsföraren Dragan', walkX: px(3.8), walkY: 615, lookAt: 'right' });
            // flaggstång, vindstrut, vaktkur, stabsbilen
            cyl(room, 0.05, 0.07, 7, -8.4, 3.5, -3.6, mat(0xc8ccd2, 0.3, 0.6), 8); fx.flag = painted(room, 2.0, 1.2, -7.35, 6.3, -3.6, jugoFlag, { res: 128 });
            hotBox(room, 2.2, 1.4, 0.3, -7.35, 6.3, -3.6, 'flagga', 'Jugoslaviens flagga', -7.0, 'left', 590);
            cyl(room, 0.04, 0.05, 4.5, 8.8, 2.25, -8, mat(0xc8ccd2, 0.3, 0.6), 6); fx.sock = cone(room, 0.3, 1.4, 9.5, 4.4, -8, mat(0xe8642a, 0.8), 10); fx.sock.rotation.z = -Math.PI / 2;
            const car = makeCar({ body: 0x15171a, top: 0x15171a }); car.position.set(8.2, 0, -1.9); car.rotation.y = Math.PI + 0.2; car.scale.setScalar(0.95); room.add(car);
            const pen = painted(room, 0.36, 0.24, 7.25, 1.35, -1.7, jugoFlag, { res: 64 }); pen.rotation.y = -0.2;
            hot(car.children[0], 'bil', 'Marskalkens stabsbil (till festen)', 7.2, 'right', 625);
            lampPost(room, 6.4, -3.6, 0xffe2a8, true, 4.4); lampPost(room, -1.4, -3.9, 0xffe2a8, false, 4.4);
            fx.fuelT = null;
        },
        interact(c, id, verb, item) {
            const fx = this.fx, act = ACT.includes(verb), signed = c.flag('belgradSigned'), stamped = c.flag('belgradStamped');
            if (id === 'dragan_npc') {
                if (verb === 'TITTA PÅ') { c.say('lasse', 'En tankbilsförare med mustasch, keps och en tandpetare i mungipan. Han lutar sig mot cisternen som om den vore hans häst.'); return true; }
                if (c.flag('belgradFueled')) { c.say('dragan', 'Tanken är full. Flyg försiktigt. Och hälsa marskalken att stämpeln var den godaste jag har sett.'); return true; }
                if (item && item !== 'rekvisition') { c.say('dragan', item === 'pilsner_tom' ? 'Tom flaska? I Jugoslavien ger man bort fulla.' : 'Det där är ingen rekvisition. Det där är en sak.'); return true; }
                if (!c.flag('belgradForm')) {
                    c.set('belgradForm'); c.give('rekvisition'); c.sfx('pickup');
                    c.seq([['lasse', 'God kväll! Vi behöver flygfotogen. Fullt, tack. Och kolla gärna oljan.'],
                           ['dragan', 'Flygfotogen. Da. Har ni rekvisition?'], ['lasse', 'Rekvi... vad för något?'],
                           ['dragan', 'Formulär R-sju. Underskrift av marskalken personligen. Och stämpel. Utan rekvisition, ingen fotogen. Utan stämpel är det bara ett papper, och papper brinner dåligt i jetmotor.'],
                           ['dragan', 'Här. En blankett får ni gratis. Det är det enda som är gratis på hela flygfältet.'],
                           ['conny', 'Marskalken? Tito?! Var hittar vi honom mitt i natta?'],
                           ['dragan', 'Marskalken har fest. Han har alltid fest när det kommer utlänningar. Stabsbilen där borta kör er.']]);
                    return true;
                }
                if (!signed) { c.seq([['dragan', 'Blanketten är tom. Jag kan läsa, pojk. Underskrift av marskalken. Bilen står där.'], ['conny', 'Han ä som en svensk tulltjänsteman, fast mä mustasch.']]); return true; }
                if (!stamped) { c.seq([['dragan', 'Underskrift, da. Stämpel, ne. Ordning är ordning, även i socialismen.'], ['lasse', 'Tillbaka till festen, Conny. Vi glömde stämpeln.']]); return true; }
                c.set('belgradFueled'); c.take('rekvisition'); fx.hose.visible = true; fx.fuelT = this.t; c.sfx('relay_clack');
                c.seq([['dragan', 'Underskrift... stämpel... Den luktar paprika. Då är den äkta. Fyll på!'],
                       ['berattare', 'Tretusen liter jugoslavisk flygfotogen forsade ner i Tors Vrede. Dragan arkiverade rekvisitionen i bröstfickan, bredvid tandpetarna.'],
                       ['conny', 'Fullt! Å ja mår prima, Lasse. Den där lingonsylten satt som en smäck. Lite varm i halsen bara.'],
                       ['lasse', 'Nästa anhalt Addis Abeba. Marskalken har ringt i förväg. Håll i hatten!']], () => c.go('scene4_medelhavet'));
                return true;
            }
            if (id === 'bil') {
                if (!act && verb !== 'GÅ TILL') { c.say('lasse', 'En svart stabsbil med en liten flagga på framskärmen. Chauffören sitter redan och väntar med motorn i gång.'); return true; }
                if (!c.flag('belgradForm')) { c.say('conny', 'Vi kan inte åka på fest förrän vi vet om vi får nån soppa, Lasse. Prata mä gubben vid tankbilen först!'); return true; }
                if (c.flag('belgradFueled')) { c.say('lasse', 'Festen får klara sig utan oss. Vi har ett flygplan att passa.'); return true; }
                c.go('scene6_terrass', 'flygfalt'); return true;
            }
            if (id === 'tankbil') { c.say('lasse', 'En cistern full av flygfotogen, och en chaufför som vaktar den som en drake vaktar guld. På sidan står det "Zapaljivo". Jag gissar på "eldfarligt".'); return true; }
            if (id === 'draken') { c.seq([['lasse', 'Tors Vrede står och tickar medan hon svalnar. Bränslemätaren visar en nål som ligger ner och vilar.'], ['conny', 'Hon har burit oss från Linköping till Belgrad på en tank å en limpa. Nu ska hon ha käk.']]); return true; }
            if (id === 'flagga') { c.say('lasse', 'Blått, vitt och rött med en röd stjärna i mitten. Alliansfria, precis som vi. Fast med mer stjärna.'); return true; }
            return false;
        },
        update(dt, t) {
            const fx = this.fx; this.t = t;
            if (fx.flag) { fx.flag.rotation.y = Math.sin(t * 1.4) * 0.25; fx.flag.position.x = -7.35 + Math.sin(t * 1.4) * 0.05; }
            if (fx.sock) fx.sock.rotation.y = Math.sin(t * 0.9) * 0.3;
            if (fx.fuelT !== null && fx.fuelT !== undefined) fx.hose.scale.y = 1 + Math.sin(t * 9) * 0.03;
        },
        hotspots: {}
    });

    // ==================================================================
    // 2. TITOS TERRASS — festen
    // ==================================================================
    makeScene({
        id: 'scene6_terrass', fog: [0x101426, 0.008], grade: GR(1.55, { bloom: 0.75, bloomThreshold: 0.8 }),
        cam25: { dist: 9.6, height: 1.9, lookY: 1.6 }, pan: [-4.2, 4.2],
        starts: { default: [240, 640, 'right'], flygfalt: [240, 640, 'right'], kok: [1150, 640, 'left'] },
        ambience: 'feast', itemsOnConny: true,
        onEnter(c) {
            if (c.flag('terrassIntro')) return true;
            c.set('terrassIntro');
            c.seq([['berattare', 'Marskalk Tito tog emot på terrassen, i vit uniform och på strålande humör. Tre veckor tidigare hade han haft tjugofem alliansfria statschefer här i Belgrad. Två svenska pojkar i ett lånat jaktplan var en lättare match.'],
                   ['tito', 'Svenska flygare! Alliansfria, som vi! Sätt er, sätt er! I Jugoslavien är gästen kung, ända tills han försöker gå hem.']]);
            return true;
        },
        build(R, gs) {
            const room = R.roomGroup, fx = this.fx;
            room.add(skyDome([[0, '#060a1c'], [0.4, '#141c40'], [0.5, '#2a2a4a'], [0.51, '#0c1016'], [1, '#080a0e']])); room.add(stars(200, 85));
            room.add(new T.HemisphereLight(0x8f98d8, 0x3a2a20, 0.55));
            const key = new T.DirectionalLight(0xffd8a0, 0.6); key.position.set(-3, 8, 7); key.castShadow = true; key.shadow.camera.left = -13; key.shadow.camera.right = 13; key.shadow.camera.top = 9; key.shadow.camera.bottom = -6; room.add(key);
            // stenlagd terrass och gräs
            const tile = canvasTexture(128, 128, (g, w, h) => { g.fillStyle = '#b8ac98'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a7e6c'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.strokeRect(i * 64 - 32, 0, 64, 64); g.strokeRect(i * 64, 64, 64, 64); } });
            tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.repeat.set(16, 6);
            const fl = new T.Mesh(new T.PlaneGeometry(44, 14), new T.MeshStandardMaterial({ map: tile, roughness: 0.75 })); fl.rotation.x = -Math.PI / 2; fl.position.z = -2; fl.receiveShadow = true; room.add(fl);
            // det vita huset med kolonner
            const hs = new T.Group(), wh = mat(0xc8c6cc, 0.85);
            box(hs, 20, 7.5, 3, 0, 3.75, 0, wh); box(hs, 21, 0.6, 3.6, 0, 7.6, 0, mat(0xe0dac8, 0.8)); const ped = cone(hs, 5.4, 2.0, 0, 8.9, 0.6, wh, 3); ped.rotation.y = Math.PI / 6 * 0; ped.scale.z = 0.3;
            for (let i = 0; i < 6; i++) { cyl(hs, 0.34, 0.38, 6.6, -5 + i * 2, 3.3, 2.0, wh, 14); box(hs, 0.9, 0.24, 0.9, -5 + i * 2, 6.7, 2.0, wh); }
            for (let i = 0; i < 7; i++) if (i !== 3) box(hs, 1.0, 2.6, 0.1, -9 + i * 3, 3.0, 1.52, glow(0xffd98a)).castShadow = false;
            box(hs, 1.6, 3.2, 0.12, 0, 1.6, 1.54, mat(0x4a3222, 0.6));
            hs.position.set(-1.5, 0, -9.5); room.add(hs);
            // cypresser, lyktgirlanger
            [-10.5, -8.6, 9.6, 11.2].forEach((x, i) => { const c = cone(room, 0.6, 5.5 + (i % 2), x, 2.9, -6.6, mat(0x1c3a2a, 0.95), 8); });
            fx.lanterns = [];
            for (let i = 0; i < 15; i++) { const x = -7.5 + i * 1.05, y = 3.5 - Math.sin(i / 14 * Math.PI) * 0.55; const l = ball(room, 0.11, x, y, -2.9, glow([0xffc860, 0xff8a60, 0xffe9a0, 0x9ad0ff][i % 4])); l.castShadow = false; fx.lanterns.push(l); if (i % 5 === 2) { const pl = new T.PointLight(0xffc880, 0.7, 7); pl.position.set(x, y - 0.2, -2.6); room.add(pl); } }
            [-7.6, 7.3].forEach(x => cyl(room, 0.05, 0.05, 3.6, x, 1.8, -2.9, mat(0x2a2a2e, 0.6), 6));
            sign(room, 'ŽIVELI!', 2.6, 0.6, 0, 4.4, -3.0, { bg: '#c8202a', fg: '#f2c200', font: 100 });
            hotBox(room, 2.7, 0.7, 0.2, 0, 4.4, -3.0, 'banderoll', 'Banderoll över bordet', 0, 'front', 590);
            // långbordet med vit duk och fat
            const tab = new T.Group();
            box(tab, 7.6, 0.06, 1.3, 0, 0.92, 0, mat(0xffffff, 0.9)); box(tab, 7.6, 0.5, 0.02, 0, 0.68, 0.66, mat(0xf4f0e6, 0.9)); [-3.5, 3.5].forEach(x => box(tab, 0.1, 0.9, 1.1, x, 0.45, 0, mat(0x4a3222, 0.6)));
            const dish = (x, z, col, n) => { cyl(tab, 0.3, 0.24, 0.05, x, 0.97, z, mat(0xf2f0ea, 0.3), 16); for (let i = 0; i < n; i++) { const b = ball(tab, 0.07, x + Math.cos(i * 2.4) * 0.14, 1.03, z + Math.sin(i * 2.4) * 0.14, mat(col, 0.7)); b.scale.set(1.4, 0.7, 0.8); b.castShadow = false; } };
            dish(-2.6, 0, 0x7a4a2a, 7); dish(-1.5, 0.1, 0x8aa050, 6); dish(-0.3, -0.1, 0xd8b070, 5); dish(1.0, 0.1, 0x7a4a2a, 6); dish(2.4, 0, 0xe8dcb8, 5);
            [-3.0, -1.9, -0.8, 0.4, 1.7, 3.0].forEach((x, i) => { cyl(tab, 0.035, 0.03, 0.12, x, 1.01, 0.42, mat(0xe8f0f4, 0.1, 0.3, { transparent: true, opacity: 0.6 }), 8); cyl(tab, 0.13, 0.13, 0.015, x, 0.96, 0.3, mat(0xffffff, 0.3), 14); });
            [-2.0, 0.3, 2.0].forEach(x => { cyl(tab, 0.03, 0.04, 0.3, x, 1.1, -0.35, mat(0xd4af37, 0.3, 0.6), 8); const f = cone(tab, 0.03, 0.1, x, 1.3, -0.35, glow(0xffd070), 6); f.castShadow = false; });
            tab.position.set(-0.3, 0, -2.2); room.add(tab);
            hotBox(room, 7.6, 0.5, 1.3, -0.3, 1.1, -2.2, 'fat', 'Festbordet', -0.6, 'front', 590);
            // ishinken med bubbelvinet
            const ice = new T.Group(); cyl(ice, 0.22, 0.17, 0.34, 0, 0.17, 0, mat(0xc8ccd2, 0.2, 0.8), 14); fx.bottles = [-0.07, 0.08].map((x, i) => { const b = new T.Group(); cyl(b, 0.05, 0.055, 0.3, 0, 0.15, 0, mat(0x1c3a22, 0.25, 0.2), 10); cyl(b, 0.02, 0.03, 0.14, 0, 0.36, 0, mat(0x1c3a22, 0.25, 0.2), 8); cyl(b, 0.024, 0.024, 0.06, 0, 0.42, 0, mat(0xd4af37, 0.3, 0.6), 8); b.position.set(x, 0.14, i * 0.05); b.rotation.z = x * 3; ice.add(b); return b; });
            const stnd = cyl(room, 0.04, 0.04, 0.7, 4.4, 0.35, -1.5, mat(0xc8ccd2, 0.2, 0.8), 6); cyl(room, 0.2, 0.2, 0.03, 4.4, 0.02, -1.5, mat(0xc8ccd2, 0.2, 0.8), 12);
            ice.position.set(4.4, 0.7, -1.5); room.add(ice);
            if (gs.hasItem('tito_champagne') || gs.getFlag('gotBubbel')) fx.bottles[1].visible = false;
            hotBox(room, 0.6, 0.9, 0.6, 4.4, 1.0, -1.5, 'ishink', 'Ishinken med jugoslaviskt bubbelvin', 3.9, 'right', 610);
            // Tito vid bordets kortända, gäster, kypare, dragspelare
            fx.tito = person(R, 'tito', TITO, -4.7, 0, -1.9, 0.7, 1.0, { id: 'tito_npc', name: 'Marskalk Tito', walkX: px(-3.5), walkY: 615, lookAt: 'left' });
            seated(R, 'general', { kind: 'teen', jacketColor: 0x4a5a44, pantsColor: 0x3a4438, hairColor: 0x8a8a84, hairStyle: 'bald', beard: 'mustache', medals: 2, epaulettes: true, shoulderScale: 1.2 }, -1.9, 0.5, -3.15, 0.1, 1.0, { id: 'general', name: 'En general', walkX: px(-1.9), walkY: 590, lookAt: 'front' });
            seated(R, 'diplomat', { kind: 'woman', jacketColor: 0x2a4a5a, skirtColor: 0x2a4a5a, hairColor: 0x2a1a14, hairStyle: 'updo', apron: false }, 0.9, 0.5, -3.15, -0.1, 1.0, { id: 'diplomat', name: 'En attaché', walkX: px(0.9), walkY: 590, lookAt: 'front' });
            [-1.9, 0.9].forEach(x => { box(room, 0.5, 0.06, 0.5, x, 0.48, -3.15, mat(0x4a3222, 0.6)); box(room, 0.5, 0.6, 0.06, x, 0.8, -3.4, mat(0x4a3222, 0.6)); });
            fx.waiter = person(R, 'kypare', WAITER, 5.3, 0, -2.0, -0.6, 1.0, { id: 'kypare_npc', name: 'Kyparen', walkX: px(4.9), walkY: 620, lookAt: 'right' });
            fx.acc = person(R, 'dragspelare', { kind: 'teen', jacketColor: 0x7a2a22, shirtColor: 0xf2efe6, pantsColor: 0x2a2a30, hairColor: 0x1a1410, hairStyle: 'curly', beard: 'mustache', pose: { arm: -0.9, elbow: -1.3 } }, -7.6, 0, -2.4, 0.6, 1.0, { id: 'dragspel', name: 'Dragspelaren', walkX: px(-6.6), walkY: 615, lookAt: 'left' });
            fx.box = box(room, 0.5, 0.4, 0.24, -7.45, 1.2, -2.1, mat(0xc8202a, 0.5)); fx.box.rotation.y = 0.6;
            // marskalkens filmprojektor: efter maten blir det bio på husväggen
            const pj = new T.Group(), pg = mat(0x3a4640, 0.45, 0.4), pk = mat(0x15171a, 0.5, 0.3), pc = mat(0xc8ccd2, 0.2, 0.8), pw = mat(0x4a3222, 0.6);
            cyl(pj, 0.36, 0.36, 0.04, 0, 0.86, 0, pw, 16); cyl(pj, 0.04, 0.07, 0.86, 0, 0.43, 0, pw, 8); cyl(pj, 0.24, 0.26, 0.03, 0, 0.015, 0, pw, 12);
            box(pj, 0.3, 0.05, 0.24, 0, 0.905, 0, pk); box(pj, 0.42, 0.3, 0.2, 0, 1.08, 0, pg);
            cyl(pj, 0.05, 0.06, 0.2, -0.05, 1.1, -0.18, pc, 12).rotation.x = Math.PI / 2;
            [[-0.2, 1.5], [0.22, 1.44]].forEach(([x, y]) => { cyl(pj, 0.19, 0.19, 0.03, x, y, 0.02, pk, 20).rotation.x = Math.PI / 2; cyl(pj, 0.05, 0.05, 0.05, x, y, 0.03, pc, 10).rotation.x = Math.PI / 2; box(pj, 0.03, y - 1.2, 0.03, x * 0.8, 1.2 + (y - 1.2) / 2, -0.02, pg).rotation.z = -x * 0.55; });
            pj.position.set(6.4, 0, -3.0); pj.rotation.y = -0.25; room.add(pj);
            hotBox(room, 0.9, 1.8, 0.7, 6.4, 0.9, -3.0, 'projektor', 'Marskalkens filmprojektor (surrar ojämnt)', 6.0, 'right', 610);
            // köksdörren
            const kd = box(room, 1.2, 2.4, 0.12, 8.0, 1.2, -4.0, mat(0x6a4a2a, 0.7)); box(room, 0.6, 0.5, 0.14, 8.0, 1.75, -3.98, glow(0xffd98a)); sign(room, 'KUHINJA', 1.0, 0.24, 8.0, 2.6, -3.96, { bg: '#f2ede0', fg: '#2a1a10', font: 60, border: false, lit: true });
            const kl = new T.PointLight(0xffd08a, 0.9, 6); kl.position.set(8.0, 2.4, -2.9); room.add(kl);
            hot(kd, 'kok_dorr', 'Dörren till köket', 7.4, 'right', 600);
            // vägen tillbaka till bilen
            const sg = new T.Group(); cyl(sg, 0.05, 0.05, 1.8, 0, 0.9, 0, mat(0x2a2a2e, 0.6), 6); const ar = sign(sg, '← AERODROM', 1.5, 0.34, 0, 1.75, 0.04, { bg: '#1d4e89', fg: '#ffffff', font: 50 }); sg.position.set(-9.2, 0, 0.4); room.add(sg);
            hot(ar, 'till_bilen', 'Stabsbilen tillbaka till flygfältet', -8.6, 'left', 640);
            fx.sweat = [0, 1, 2, 3, 4, 5].map(() => { const p = puff(0x9ad0ff, 0.12, 0); room.add(p); return p; });
            fx.steam = puff(0xff6a3a, 0.4, 0); room.add(fx.steam);
        },
        afterSpawn(R, gs) { },
        interact(c, id, verb, item) {
            const sc = this, fx = this.fx, act = ACT.includes(verb);
            const toast = c.flag('belgradToast'), ate = c.flag('belgradAte'), signed = c.flag('belgradSigned'), stamped = c.flag('belgradStamped');
            const doToast = () => c.choose([
                ['"Skål!"', () => c.seq([['lasse', 'Skål, herr marskalk!'], ['tito', 'Skål? Det låter som något man äter soppa ur. Nej, nej. Hur säger vi här? Titta dig omkring, pojk!']])],
                ['"Živeli!"', () => { c.set('belgradToast'); c.sfx('bottles_clink'); c.seq([['lasse', 'Živeli, herr marskalk!'], ['tito', 'ŽIVELI! Hör ni det? En svensk som kan det viktigaste ordet i vårt språk! Då är han redan halvt jugoslav.'], ['tito', 'Och nu äter ni. Båda två. Ordentligt! Här går ingen från bordet med rak rygg.'], ['conny', 'Lasse... ja äter inget som ja inte kan uttala. Magen min ä östgötsk. Hade dom bara haft köttbullar mä lingonsylt.']]); }],
                ['"Cheers!"', () => c.seq([['lasse', 'Cheers, mister marshal!'], ['tito', 'Engelska? Vid mitt bord? Vi är alliansfria, unge man! Försök igen, och den här gången utan stormakt.']])]
            ]);
            if (id === 'tito_npc') {
                if (verb === 'TITTA PÅ') { c.say('lasse', 'Marskalk Josip Broz Tito. Vit uniform, tre rader medaljer och ett skratt som hörs till Zagreb. På höger hand sitter en sigillring stor som en femöring.'); return true; }
                if (item === 'ajvar_burk' && signed && !stamped) {
                    c.set('belgradStamped'); c.sfx('relay_clack');
                    c.seq([['lasse', 'Herr marskalk: sigillringen. Och här är stämpelfärgen.'],
                           ['tito', 'Ha! Ringen i ajvarn och ajvarn på pappret. Så! Röd som partiboken och starkare än hela diplomatiska kåren. Den stämpeln förfalskar ingen.'],
                           ['tito', 'Vart flyger ni sedan, pojkar? ... Katanga. Jag förstår. Då behöver ni en vän på vägen.'],
                           ['tito', 'Jag ringer kejsaren i Addis Abeba. Han satt vid det här bordet för tre veckor sedan. Han tycker om modiga människor. Och lejon. Hälsa honom från Belgrad!'],
                           ['conny', 'Kejsaren. Av Etiopien. Lasse, i morse stal vi en nyckel i en hall i Linköping.']]);
                    return true;
                }
                if (item === 'rekvisition' || (act && !item && toast && ate && !signed)) {
                    if (!toast) { c.say('tito', 'Papper? Efter maten! Först skålar man. Sedan äter man. Sist skriver man. I den ordningen har vi byggt ett land.'); return true; }
                    if (!ate) { c.seq([['tito', 'Du har skålat, bra. Men din kamrat har inte rört maten! Ingen skriver under något åt en man som sitter hungrig vid mitt bord.'], ['conny', 'Lingonsylt, Lasse. Hitta lingonsylt, så äter ja va som helst.']]); return true; }
                    if (signed) { c.say('tito', stamped ? 'Underskrivet och stämplat! Ge er av innan jag bjuder på efterrätt.' : 'Underskrivet är det. Stämpel? Stämpeln ligger på kontoret, och kontoret sover.'); return true; }
                    c.set('belgradSigned'); c.sfx('pickup');
                    c.seq([['tito', 'Tre rågade matskedar ljuti ajvar utan att blinka! Den pojken kan flyga vad som helst. Ge hit pappret!'],
                           ['tito', 'Så. Josip Broz Tito, med alla titlar. Stämpel? Stämpeln ligger på kontoret, och kontoret sover till klockan åtta.'],
                           ['conny', '(Viskar:) Han har en sigillring på handa, Lasse. Dä enda som fattas ä stämpelfärg. Nåt rött å kladdit.']]);
                    return true;
                }
                if (item) { c.say('tito', 'En gåva? Tack, men behåll den. Jag har ett helt slott fullt av saker som folk har gett mig.'); return true; }
                if (!toast) { c.seq([['tito', 'Glasen är fyllda! En skål för flygarna från norr! Vad säger man i Sverige? Nej, vänta: vad säger man HÄR?']], doToast); return true; }
                if (!ate) { c.seq([['tito', 'Ät, pojkar, ät! Det där är ćevapčići, det där är sarma och det där längst bort vet inte ens kokerskan vad det är.'], ['conny', 'Lingonsylt, Lasse. Fråga i köket.']]); return true; }
                if (!signed) { c.say('tito', 'Nå? Var det inte något papper ni ville ha påskrivet? Fram med det medan jag är på gott humör. Det vill säga när som helst.'); return true; }
                if (!stamped) { c.say('tito', 'Stämpeln sover på kontoret. Men en marskalk har alltid sitt sigill på fingret. Hitta något att doppa det i!'); return true; }
                c.say('tito', 'Flyg nu! Och kom tillbaka när ni är klara med Afrika. Då bjuder jag på riktig mat.');
                return true;
            }
            if (id === 'projektor') {
                // Conny tar upp beställningar åt Karins Maskinservice. Marskalken är road, som alltid.
                const M = window.Maskinservice, sold = M && M.har(c.gs, 'tito');
                if (verb === 'TITTA PÅ') {
                    c.seq([['lasse', 'En filmprojektor på ett litet bord, riktad mot den vita husväggen. Här ser man tydligen bio under bar himmel.']]
                        .concat(sold ? [] : [['conny', 'Den surrar ojämnt. Hör du, Lasse? Så där låter inte en projektor som mår bra.']]));
                    return true;
                }
                if (item) return false;
                if (sold) { c.seq([['lasse', 'Kyparen har börjat linda in projektorn i en bordsduk.'], ['conny', 'Nummer ' + M.nummer(c.gs, 'tito') + '. Stötsäkert packat, hoppas ja. Morsan tar extra för glaskross.']]); return true; }
                if (!toast || !M) { c.say('conny', 'Inte nu, Lasse. Först skålar man. Sen säljer man.'); return true; }
                const nr = M.skrivUpp(c.gs, 'tito');
                c.seq([['conny', 'Herr marskalk! Projektorn där borta. Den surrar ojämnt, dä hörs ända hit. Dä ä griparn som slirar.'],
                       ['tito', 'Du hör felet på min projektor genom en dragspelare och fyrtio gäster?'],
                       ['conny', 'Ja ä uppväxt i en verkstad. Morsan har Karins Maskinservice i Linköping. Ho frågar alltid samma sak först: va gjorde marskalken precis när den stanna?'],
                       ['tito', 'Jag väntade på kyssen! Den stannar alltid före kyssen. Fyrtio gäster, och ingen av oss har sett slutet.'],
                       ['conny', 'Dä ä värmen. Filmen sväller. Skicka den te morsan, så får marskalken se hela slutet. Ja skriver upp er som nummer ' + nr + '.'],
                       ['tito', 'HA! En pojke som tar upp beställningar åt sin mor vid mitt bord! Sådana förhandlare skulle jag ha haft med mig till Genève. Kypare! Packa projektorn. Den ska till Linköping, som statsangelägenhet.'],
                       ['lasse', 'Conny. Vi har stulit ett jaktplan, och du tar upp beställningar.'],
                       ['conny', 'Planet ä lånat, Lasse. Beställninga ä på riktit.']]);
                return true;
            }
            if (id === 'conny_npc') {
                if (item === 'ajvar_burk') {
                    if (!toast) { c.say('conny', 'Inte än, Lasse. Marskalken står mä glaset i handa å väntar på nåt.'); return true; }
                    if (ate) { c.say('conny', 'TA BORT BURKEN. Ja ser dubbelt redan.'); return true; }
                    c.set('belgradAte'); fx.ajvarT = sc.t;
                    c.seq([['lasse', 'Lingonsylt, Conny! Jugoslavisk. Det står "ljuvlig" på burken.'],
                           ['conny', 'Äntligen nåt en människa kan äta! Ja tar tre rågade matskedar, så ser marskalken att vi har hyfs.'],
                           ['berattare', 'En. Två. Tre. Sedan gick det fem sekunder.'],
                           ['conny', '...'],
                           ['berattare', 'Svetten stod som en fontän ur Connys panna. Men marskalken tittade, hela bordet tittade, och stoltheten tvingade honom att svälja.'],
                           ['tito', 'HA HA HA! Tre skedar ljuti ajvar, rakt upp och ner! Det klarar inte ens mina generaler! Kypare, vatten åt hjälten! Nej, vatten gör det värre. Bröd!'],
                           ['lasse', '(Alla tittar på Conny. Ingen tittar på ishinken.)']]);
                    return true;
                }
                if (item === 'skogaholms_messmor') { c.say('conny', 'Inte limpa! Inte ens i Jugoslavien!'); return true; }
                if (item) return false;
                if (verb === 'TITTA PÅ') return false;
                c.say('conny', !c.flag('belgradForm') ? 'Vi skulle ha pratat mä gubben vid tankbilen först, Lasse.' : !toast ? 'Marskalken väntar på en skål. Säj nåt artit på hans eget språk. Dä står säkert nånstans.' : !ate ? 'Lingonsylt, Lasse. Röd, söt å svensk. Kolla i köket, dom har väl burkar.' : !signed ? 'Fram mä blankettn... nu... medan ja... fortfarande... kan se.' : !stamped ? 'Stämpelfärg. Nåt rött. Ja vet nåt rött. Ja glömmer dä aldrig.' : 'Till bilen, Lasse. Fort. Innan dom bjuder på mer.');
                return true;
            }
            if (id === 'ishink') {
                if (c.has('tito_champagne')) { c.say('lasse', 'En flaska räcker. Den ligger tryggt i ryggsäcken, inlindad i atlasen.'); return true; }
                if (!act) { c.say('lasse', 'En ishink med jugoslaviskt bubbelvin. Tjocka gröna flaskor med en botten som en slägga.'); return true; }
                if (!ate) { c.seq([['kypare', 'Flaskorna är räknade, unge herrn. Marskalkens egen källare.'], ['lasse', 'Han har ögonen på mig. Det skulle behövas något som fick hela festen att titta åt ett annat håll.']]); return true; }
                c.give('tito_champagne'); c.set('gotBubbel'); c.sfx('pickup'); fx.bottles[1].visible = false;
                c.seq([['lasse', 'Medan hela festen tittar på Conny låter jag en flaska bubbelvin glida ner i ryggsäcken. Som minne. Och för att man aldrig vet när man behöver något tungt.'], ['kypare', '(Räknar flaskorna. Räknar om. Tittar på marskalken. Bestämmer sig för att han har räknat fel.)']]);
                return true;
            }
            if (id === 'kypare_npc') {
                if (verb === 'TITTA PÅ') { c.say('lasse', 'En kypare med vit servett över armen och en blick som räknar allt: gäster, glas och flaskor.'); return true; }
                c.seq([['lasse', 'Ursäkta, vad ropar alla när de höjer glasen?'], ['kypare', '"Živeli", unge herrn. Det betyder ungefär "må vi leva". Det står på banderollen, för dem som glömmer efter tredje glaset.']]);
                return true;
            }
            if (id === 'banderoll') { c.say('lasse', 'En röd banderoll med guldbokstäver: ŽIVELI, med en liten hake över Z:et. Det är nog inte namnet på marskalken.'); return true; }
            if (id === 'fat') {
                if (!act) { c.say('lasse', 'Små korvar utan skinn, kåldolmar, pajer med ost, och fem sorters saker som jag inte vet vad de är.'); return true; }
                c.set('lasseAte'); c.seq([['lasse', 'Jag tar för mig av allt. Små korvar utan skinn, kåldolmar som smakar sur fest och en paj som är nittio procent smör. Det är gott alltihop!'], ['conny', 'Du äter som en utrikeskorrespondent, Lasse. Ja väntar på nåt ja känner igen.']]);
                return true;
            }
            if (id === 'general') { c.say('lasse', 'En general med fler medaljer än marskalken vågar ha. Han sover med öppna ögon. Det är en konst man lär sig på långa partikongresser.'); return true; }
            if (id === 'diplomat') { c.seq([['diplomat', 'Ni är pojkarna som skrev på himlen över Bryssel. Hela diplomatkåren talar om det. Halva kåren är rasande. Den andra halvan har friat.'], ['lasse', 'Vi skrev bara ett namn.'], ['diplomat', 'Det räcker ibland.']]); return true; }
            if (id === 'dragspel') { c.say('dragspelare', 'Jag kan fyrahundra visor. Marskalken vill bara höra tre. Vill ni höra en av de andra trehundranittiosju? ... Nej. Det vill ingen.'); return true; }
            if (id === 'kok_dorr') { c.go('scene6_kok', 'terrass'); return true; }
            if (id === 'till_bilen') {
                if (!c.flag('belgradStamped')) { c.say('lasse', 'Vi kan inte åka tillbaka till Dragan utan underskrift och stämpel. Han kan läsa.'); return true; }
                c.go('scene4_belgrad', 'fest'); return true;
            }
            return false;
        },
        update(dt, t) {
            const sc = this, fx = this.fx, R = window.Renderer; sc.t = t;
            fx.lanterns.forEach((l, i) => { l.position.z = -2.9 + Math.sin(t * 1.2 + i * 0.5) * 0.04; });
            if (fx.acc && fx.acc.pose) { fx.acc.pose.arm = -0.9 + Math.sin(t * 3) * 0.12; fx.box.scale.x = 1 + Math.sin(t * 3) * 0.25; }
            if (fx.ajvarT !== undefined && R.connyActor) {
                const k = t - fx.ajvarT, p = R.connyActor.group.position;
                fx.sweat.forEach((s, i) => { const u = ((k * 1.5 + i / 6) % 1); s.position.set(p.x + Math.cos(i * 1.1) * u * 0.5, 1.75 + Math.sin(u * Math.PI) * 0.5, p.z + 0.2); s.material.opacity = k > 6 && k < 22 ? 0.9 * (1 - u) : 0; });
                fx.steam.position.set(p.x, 2.1 + ((k * 0.5) % 1) * 0.6, p.z); fx.steam.material.opacity = k > 6 && k < 22 ? 0.5 * (1 - ((k * 0.5) % 1)) : 0;
            }
        },
        hotspots: {}
    });

    // ==================================================================
    // 3. MILICAS KÖK
    // ==================================================================
    makeScene({
        id: 'scene6_kok', fog: [0x2a1c10, 0.008], grade: GR(1.75, { bloom: 0.4, shadowTint: [0.95, 0.97, 1.05] }),
        starts: { default: [220, 640, 'right'], terrass: [220, 640, 'right'] },
        ambience: 'hall',
        intro: [['lasse', 'Köket. Det luktar grillad paprika, vitlök och vedrök, och någon sjunger bakom en gryta stor som ett badkar.'], ['conny', 'Dä luktar gott, dä erkänner ja. Men ja äter bara dä röda, Lasse. Lingonsylt.']],
        build(R, gs) {
            const fx = this.fx;
            const tile = canvasTexture(128, 128, (g, w, h) => { g.fillStyle = '#e8e2d0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8b098'; g.lineWidth = 2; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.strokeRect(i * 32, j * 32, 32, 32); g.fillStyle = '#7a9ab8'; for (let i = 0; i < 4; i++) g.fillRect(i * 32 + 12, 76, 8, 8); });
            tile.wrapS = tile.wrapT = T.RepeatWrapping;
            const ft = canvasTexture(64, 64, (g, w, h) => { g.fillStyle = '#8a4a34'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a3e2a'; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32); }); ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set(24, 12);
            const room = V.interior(R, { floorTex: ft, floorRough: 0.7, wallTex: [tile, 20, 5], hemi: 0xfff0d8, key: 0xffe2b8, keyI: 0.8, hemiI: 0.8, cornice: 0x6a4a2a });
            // vedspisen med grytor
            const stove = new T.Group(), iron = mat(0x1c1c20, 0.5, 0.4);
            box(stove, 3.2, 1.0, 1.1, 0, 0.5, 0, iron); box(stove, 3.3, 0.06, 1.2, 0, 1.03, 0, mat(0x2a2a30, 0.4, 0.5)); box(stove, 0.6, 0.4, 0.04, -0.9, 0.45, 0.56, glow(0xff7a2a)); box(stove, 0.5, 3.4, 0.5, 1.3, 2.7, -0.3, iron);
            const pot = cyl(stove, 0.62, 0.55, 0.7, -0.5, 1.4, 0, mat(0x8a8f96, 0.3, 0.6), 20); cyl(stove, 0.58, 0.58, 0.02, -0.5, 1.74, 0, mat(0x8a3a1a, 0.6), 20); const pot2 = cyl(stove, 0.34, 0.3, 0.4, 0.8, 1.25, 0.1, mat(0xb8642a, 0.3, 0.6), 16);
            stove.position.set(0.6, 0, -4.2); room.add(stove);
            const fl = new T.PointLight(0xff8a3a, 0.9, 6); fl.position.set(-0.3, 0.6, -3.2); room.add(fl); fx.fire = fl;
            hot(pot, 'gryta', 'Den stora grytan', 0.2, 'front', 595);
            fx.steam = [0, 1, 2, 3].map(() => { const p = puff(0xffffff, 0.5, 0.3); room.add(p); return p; });
            // hyllan med de röda burkarna
            const sh = new T.Group(); [0, 0.7, 1.4].forEach(y => box(sh, 2.6, 0.06, 0.4, 0, y, 0, mat(0x6a4a2a, 0.7)));
            fx.jars = [];
            for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const j = new T.Group(); cyl(j, 0.13, 0.13, 0.36, 0, 0.18, 0, mat(0xc02a1a, 0.25, 0.1, { transparent: true, opacity: 0.92 }), 12); cyl(j, 0.135, 0.135, 0.05, 0, 0.38, 0, mat(0xd4af37, 0.3, 0.6), 12); box(j, 0.18, 0.14, 0.01, 0, 0.18, 0.131, mat(0xf2ede0, 0.9)); j.position.set(-1.05 + i * 0.35, r * 0.7 + 0.03, 0); sh.add(j); fx.jars.push(j); }
            sh.position.set(-4.4, 1.5, -4.75); room.add(sh);
            if (gs.hasItem('ajvar_burk') || gs.getFlag('milicaTrade')) fx.jars[10].visible = false;
            sign(room, 'LJUTI AJVAR', 1.6, 0.3, -4.4, 3.75, -4.9, { bg: '#f2ede0', fg: '#c02a1a', font: 70, lit: true });
            hotBox(room, 2.7, 2.2, 0.5, -4.4, 2.4, -4.7, 'ajvar_hylla', 'Hyllan med röda burkar', -4.2, 'front', 590);
            // paprikaflätor och vitlök i taket
            for (let k = 0; k < 4; k++) { const x = -1.6 + k * 1.2; for (let i = 0; i < 7; i++) { const p = cone(room, 0.07, 0.3, x + Math.sin(i * 2) * 0.07, 4.0 - i * 0.17, -4.6, mat(k % 2 ? 0xc8302a : 0x9a2018, 0.6), 6); p.rotation.x = Math.PI; p.castShadow = false; } }
            hotBox(room, 4.6, 1.4, 0.3, 0.2, 3.5, -4.6, 'paprika', 'Flätor av torkad paprika', 0.2, 'front', 590);
            // arbetsbord med bröd, och dörren ut
            const wt = new T.Group(); box(wt, 2.4, 0.1, 1.0, 0, 0.92, 0, mat(0xc8a878, 0.8)); [[-1.1, 0.4], [1.1, 0.4], [-1.1, -0.4], [1.1, -0.4]].forEach(([x, z]) => box(wt, 0.1, 0.9, 0.1, x, 0.45, z, mat(0x8a6a44, 0.8)));
            const br = ball(wt, 0.28, -0.5, 1.08, 0, mat(0xc8904a, 0.85)); br.scale.set(1.3, 0.6, 1); cyl(wt, 0.3, 0.3, 0.04, 0.5, 0.99, 0, mat(0xf2f0ea, 0.5), 16); for (let i = 0; i < 5; i++) ball(wt, 0.06, 0.4 + (i % 3) * 0.1, 1.04, -0.08 + (i % 2) * 0.12, mat(0xf4f0e2, 0.6)).castShadow = false;
            wt.position.set(4.2, 0, -3.4); room.add(wt);
            hotBox(room, 2.4, 0.6, 1.0, 4.2, 1.2, -3.4, 'arbetsbord', 'Arbetsbordet', 4.0, 'front', 595);
            const door = box(room, 1.2, 2.5, 0.1, -7.6, 1.25, -4.98, mat(0x6a4a2a, 0.7)); hot(door, 'kok_ut', 'Dörren tillbaka till terrassen', -6.8, 'left', 600);
            fx.milica = person(R, 'kokerska', MILICA, 2.1, 0, -2.9, -0.5, 1.0, { id: 'milica_npc', name: 'Kokerskan Milica', walkX: px(1.0), walkY: 610, lookAt: 'right' });
        },
        interact(c, id, verb, item) {
            const fx = this.fx, act = ACT.includes(verb);
            const give = () => { c.give('ajvar_burk'); c.set('milicaTrade'); c.sfx('pickup'); fx.jars[10].visible = false; };
            if (id === 'milica_npc') {
                if (verb === 'TITTA PÅ') { c.say('lasse', 'Kokerskan Milica. Röd schalett, armar som en smed, och en slev som hon håller som en marskalkstav. Hon har lagat mat åt Tito sedan partisantiden.'); return true; }
                if (item === 'skogaholms_messmor') {
                    if (c.flag('milicaTrade')) { c.say('kokerska', 'En skiva till? Ne, ne. Spara resten. Du kommer att behöva den, det känner jag i knäna.'); return true; }
                    give();
                    c.seq([['lasse', 'Jag har inga pengar. Men jag har det här: Skogaholmslimpa med fjällbrynt messmör. Jag skär en skiva åt er.'],
                           ['kokerska', 'Vad är det här? Ost... som smakar kola? Bog te mazo! Brun ost som smakar kola! Det ska marskalken ha till frukost!'],
                           ['kokerska', 'Här, pojk. En burk av min starkaste. Ljuti. Hälften åt dig, hälften åt din fiende.'],
                           ['conny', 'Hon tyckte om messmöret. Dä ä nåt fel på dä här landet, Lasse. Men lingonsylt har dom.']]);
                    return true;
                }
                if (item === 'pilsner_tom') { c.say('kokerska', 'En tom flaska? Jag har hundra tomma flaskor. Kom tillbaka med något som går att äta.'); return true; }
                if (item === 'betyg_engelska') { c.say('kokerska', 'Papper? Jag lagar mat, pojk. Papper är för dem på terrassen.'); return true; }
                if (item) { c.say('kokerska', 'Det där kan jag inte lägga i en gryta. Har du inget ätbart att byta med? Något från ditt eget land?'); return true; }
                if (c.flag('milicaTrade')) { c.seq([['kokerska', 'Har din kamrat smakat? Nå? Grät han?'], ['lasse', 'Han är mycket rörd.']]); return true; }
                c.set('milicaAsked');
                c.seq([['lasse', 'Ursäkta, fru kokerska. Har ni lingonsylt? Lingon. Små. Röda. Runda. Man har det till köttbullar.'],
                       ['kokerska', 'Lingon? Ne razumem. Här finns ajvar, pindjur, kajmak, och mera ajvar. Rött vill du ha? Hela hyllan är röd!'],
                       ['kokerska', 'Men nema džabe, pojk! Inget är gratis i mitt kök, inte ens för marskalkens gäster. Vad har du att byta med? Något gott från ditt eget land?']]);
                return true;
            }
            if (id === 'ajvar_hylla') {
                if (c.has('ajvar_burk') || c.flag('milicaTrade')) { c.say('lasse', 'En burk räcker. Conny äter ändå inte mer än en gång av något han inte kan stava till.'); return true; }
                if (!act) { c.seq([['lasse', 'Röda glasburkar på rad, med guldlock. På etiketten står "Ljuti ajvar". Ljuti... det måste betyda ljuvlig.'], ['conny', 'Ljuvlig lingonsylt! Titta på färgen, Lasse! Precis som morsans!']]); return true; }
                c.seq([['kokerska', 'Hej, hej, hej! Fingrarna från hyllan! Nema džabe! Vad har du att byta med?'], ['lasse', 'Hon vill ha något i utbyte. Något ätbart. Från Sverige.']]);
                return true;
            }
            if (id === 'gryta') { c.seq([['lasse', 'En gryta stor som ett badkar. Bönor, rökt fläsk och paprika. Det bubblar som ett träsk.'], ['conny', 'Bönor. Dä äter ja i alla fall aldrig. Bönor ä opålitliga.']]); return true; }
            if (id === 'paprika') { c.say('lasse', 'Flätor av torkad paprika hänger från taket som röda istappar. Det är väl sådana de mal ner till... något milt och gott, antar jag.'); return true; }
            if (id === 'arbetsbord') { c.say('lasse', 'Nybakat bröd och ett fat vitlök. Milica har skalat hundra klyftor och har hundra kvar.'); return true; }
            if (id === 'kok_ut') { c.go('scene6_terrass', 'kok'); return true; }
            return false;
        },
        update(dt, t) {
            const fx = this.fx;
            fx.steam.forEach((p, i) => { const k = (t * 0.3 + i / 4) % 1; p.position.set(0.1 + Math.sin(t + i * 2) * 0.2, 1.9 + k * 1.6, -4.1); p.material.opacity = 0.35 * (1 - k); p.scale.setScalar(0.4 + k * 0.8); });
            if (fx.fire) fx.fire.intensity = 0.8 + Math.sin(t * 11) * 0.15 + Math.sin(t * 23) * 0.08;
        },
        hotspots: {}
    });
    ['general', 'diplomat', 'dragspelare'].forEach((k, i) => { K.VOICES[k] = { name: ['GENERALEN', 'ATTACHÉN', 'DRAGSPELAREN'][i], color: ['#c8c8a0', '#a8d0e0', '#e0a878'][i], lang: 'sv-SE', pitch: [0.75, 1.2, 0.9][i], rate: 0.95, dialect: 'none' }; if (window.VoiceEngine && window.VoiceEngine.profiles) window.VoiceEngine.profiles[k] = K.VOICES[k]; });
})();
