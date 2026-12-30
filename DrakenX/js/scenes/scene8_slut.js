/**
 * ============================================================================
 * DRAKEN X — AKT VII–VIII: POLISLOTTERIET, GRÄNSEN OCH EPILOGEN
 *
 *   scene8_lotteri   Mellansekvens: lyxbilshandlarna på Strandvägen går
 *                    treskift, och kvarterspolis Johansson lägger en miljon
 *                    kontant på en villavisning i Djursholm.
 *   scene4_gransen   Spelbart som Johansson vid Nordrhodesias gräns: fyrtio
 *                    grader, krympt ylleuniform, Yale-nyckeln fast i fodret,
 *                    en fällkniv och en påse smält bridgeblandning. Kollegan
 *                    är en gammal bekant från rondellen i Linköping.
 *   scene8_epilog    Landningen och det farsan visste, samtalet till Harpsund,
 *                    snöskottningen på F 3, våren i Köpenhamn och postboxen
 *                    på SAAB. Och limpan.
 * ============================================================================
 */
(function () {
    'use strict';
    const K = window.SceneKit, V = window.Vardag;
    const T = THREE;
    const { mat, glow, px, put, box, cyl, ball, cone, canvasTexture, sign, painted, hot, hotBox, skyDome, glowSprite, puff, stars, person, seated, tree, bush, makeCar, makeDraken, makeTunnan, makeScene } = K;
    const ACT = V.ACT;
    const GR = (e, o) => Object.assign({ exposure: e, bloom: 0.45, bloomThreshold: 0.88, vignette: 0.4, saturation: 1.1, shadowTint: [0.92, 0.96, 1.08], highTint: [1.1, 1.01, 0.88] }, o || {});
    const COP = { kind: 'cop', jacketColor: 0x14213d, shirtColor: 0xdbe4ee, pantsColor: 0x101828, hairColor: 0x6a5a48, shoulderScale: 1.2, jawWidth: 1.15 };
    const GRYM = { kind: 'cop', jacketColor: 0x14213d, shirtColor: 0xdbe4ee, pantsColor: 0x101828, hairColor: 0x555b6e };
    const TAGE = { kind: 'teen', portrait: 'erlander', tie: 0x7a1c22, jacketColor: 0x4a4036, shirtColor: 0xf0ecdf, pantsColor: 0x23262c, hairColor: 0xb8b8b8, heightScale: 1.08, shoulderScale: 1.1, jawWidth: 1.12 };
    const LASSE = { jacketColor: 0x2b5c8f, shirtColor: 0xebe4d5, pantsColor: 0x1e2733, hairColor: 0xcfa95e, pompadour: false, shoulderScale: 0.96, heightScale: 1.03, jawWidth: 0.90 };
    const CONNY = { jacketColor: 0x7c431e, shirtColor: 0xffffff, pantsColor: 0x161d26, hairColor: 0x14110f, pompadour: true, shoulderScale: 1.14, heightScale: 0.98, jawWidth: 1.08 };

    /** Kör en rad "bilder" i följd: varje bild har en kamerainställning (index) och repliker. */
    function beats(sc, c, list, done) {
        let i = 0;
        const epoch = window.Engine.epoch;
        const next = () => {
            if (epoch !== window.Engine.epoch) return;
            if (i >= list.length) { if (done) done(); return; }
            const b = list[i++]; sc.beat = b.shot; sc.beatT = sc.t;
            if (b.fx) b.fx();
            c.seq(b.lines, () => setTimeout(next, window.__FAST ? 0 : (b.hold || 900)));
        };
        next();
    }
    function sportsCar(col, kind) {
        const g = new T.Group(), body = mat(col, 0.25, 0.5), blk = mat(0x111214, 0.9), chrome = mat(0xd8dde2, 0.15, 0.9);
        const b = ball(g, 1, 0, 0.5, 0, body); b.scale.set(kind === 'jag' ? 2.3 : 1.9, 0.42, 0.85);
        const nose = ball(g, 1, kind === 'jag' ? 1.0 : 0.7, 0.52, 0, body); nose.scale.set(1.3, 0.36, 0.72);
        const cab = ball(g, 1, kind === 'jag' ? -0.55 : -0.2, 0.86, 0, mat(0x1a2a3a, 0.1, 0.5, { transparent: true, opacity: 0.8 })); cab.scale.set(0.75, 0.36, 0.66);
        [[1.25, 0.82], [1.25, -0.82], [-1.2, 0.82], [-1.2, -0.82]].forEach(([x, z]) => { const w = cyl(g, 0.33, 0.33, 0.2, x * (kind === 'jag' ? 1 : 0.85), 0.33, z, blk, 18); w.rotation.x = Math.PI / 2; const h = cyl(g, 0.16, 0.16, 0.21, x * (kind === 'jag' ? 1 : 0.85), 0.33, z, chrome, 12); h.rotation.x = Math.PI / 2; });
        [-0.45, 0.45].forEach(z => { const l = ball(g, 0.12, kind === 'jag' ? 2.0 : 1.75, 0.56, z, glow(0xfff4d0)); l.scale.x = 0.5; l.castShadow = false; });
        box(g, 0.06, 0.08, 1.5, kind === 'jag' ? 2.28 : 1.95, 0.36, 0, chrome);
        return g;
    }

    // ==================================================================
    // 1. POLISLOTTERIET (mellansekvens)
    // ==================================================================
    makeScene({
        id: 'scene8_lotteri', mode: 'cutscene', fog: [0x1a1c22, 0.004], grade: GR(1.7, { bloom: 0.6 }),
        camera(t) {
            const k = Math.min(1, (t - (this.beatT || 0)) / 14);
            return [{ pos: [-5 + k * 1.5, 2.0, 7.5], look: [0, 1.0, -1.5], fov: 44, sway: 0.02 },
                    { pos: [3.5 - k, 1.5, 4.2], look: [0.4, 1.1, -1.5], fov: 38, sway: 0.02 },
                    { pos: [101 + k, 1.9, 5.8], look: [100, 1.2, -1.5], fov: 44, sway: 0.02 }][this.beat || 0];
        },
        build(R, gs) {
            const room = R.roomGroup, fx = this.fx;
            room.add(new T.HemisphereLight(0xfff4e0, 0x4a4038, 0.9));
            const key = new T.DirectionalLight(0xffeed8, 0.9); key.position.set(-4, 9, 8); key.castShadow = true; key.shadow.camera.left = -14; key.shadow.camera.right = 14; key.shadow.camera.top = 9; key.shadow.camera.bottom = -6; room.add(key);
            // --- bilhallen på Strandvägen ---
            const fl = new T.Mesh(new T.PlaneGeometry(90, 20), mat(0x2a2c30, 0.25, 0.3)); fl.rotation.x = -Math.PI / 2; fl.position.z = -2; fl.receiveShadow = true; room.add(fl);
            box(room, 90, 8, 0.3, 0, 4, -7, mat(0xe8e2d0, 0.9));
            painted(room, 12, 4.4, 0, 3.2, -6.8, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0e1630'); gr.addColorStop(0.7, '#27304a'); gr.addColorStop(0.72, '#1a2a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,220,150,' + (0.4 + Math.random() * 0.6) + ')'; g.fillRect(Math.random() * w, h * (0.62 + Math.random() * 0.08), 3, 3); } g.strokeStyle = '#f2ead8'; g.lineWidth = 6; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); } }, { glow: true, res: 512 });
            sign(room, 'STRANDVÄGENS SPORTVAGNAR', 7, 0.6, 0, 6.2, -6.8, { bg: '#15181c', fg: '#d4af37', font: 44 });
            sign(room, 'ÖPPET DYGNET RUNT\nPGA POLISEN', 2.4, 0.9, 6.6, 3.2, -6.8, { bg: '#c8202a', fg: '#ffffff', font: 40 });
            const jag = sportsCar(0x8a1c22, 'jag'); jag.position.set(-1.6, 0, -2.4); jag.rotation.y = -0.5; room.add(jag); fx.jag = jag;
            const por = sportsCar(0xc8ccd2, 'por'); por.position.set(3.6, 0, -3.8); por.rotation.y = -2.4; room.add(por);
            [-1.6, 3.6].forEach((x, i) => { const sp = new T.SpotLight(0xfff2d8, 1.6, 14, 0.5, 0.5); sp.position.set(x, 6, i ? -3 : -1.4); sp.target.position.set(x, 0, i ? -3.8 : -2.4); room.add(sp, sp.target); });
            fx.dealer = person(R, 'bilhandlare', { kind: 'teen', jacketColor: 0x5a4a2a, shirtColor: 0xf2efe6, pantsColor: 0x3a3020, hairColor: 0x2a1a10, hairStyle: 'slick', tie: 0xc8202a, beard: 'mustache' }, 1.2, 0, -1.6, -0.4, 1.0);
            fx.queue = [0, 1, 2, 3].map(i => person(R, 'kopolis' + i, Object.assign({}, COP, { shoulderScale: 1.05 + (i % 2) * 0.15 }), -4.4 - i * 1.0, 0, -0.6 + (i % 2) * 0.3, 1.2, 1.0));
            fx.queue.forEach((a, i) => { const n = box(room, 0.16, 0.1, 0.02, -4.2 - i * 1.0, 1.2, -0.3 + (i % 2) * 0.3, mat(0x7ab07a, 0.8)); n.castShadow = false; });
            // --- villan i Djursholm ---
            const o = 100;
            const fl2 = new T.Mesh(new T.PlaneGeometry(40, 20), new T.MeshStandardMaterial({ map: V.texParquet(), roughness: 0.5 })); fl2.rotation.x = -Math.PI / 2; fl2.position.set(o, 0, -2); fl2.receiveShadow = true; room.add(fl2);
            box(room, 40, 8, 0.3, o, 4, -5.2, mat(0xd8d0b8, 0.9));
            painted(room, 5, 3.4, o - 1, 3.0, -5.0, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8ab8e0'); gr.addColorStop(0.55, '#dfeaf0'); gr.addColorStop(0.6, '#5a8ab0'); gr.addColorStop(0.8, '#4a7a9a'); gr.addColorStop(0.82, '#4a7a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#f2ede0'; g.beginPath(); g.moveTo(w * 0.6, h * 0.5); g.lineTo(w * 0.66, h * 0.3); g.lineTo(w * 0.7, h * 0.5); g.fill(); g.strokeStyle = '#f2ead8'; g.lineWidth = 8; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); }, { glow: true, res: 256 });
            V.chandelier(room, o, 4.4, -2.2, 8);
            box(room, 2.4, 0.08, 1.1, o + 0.6, 0.86, -2.0, mat(0x5a3418, 0.4, 0.1)); [[-1, 0.45], [1, 0.45], [-1, -0.45], [1, -0.45]].forEach(([x, z]) => box(room, 0.08, 0.85, 0.08, o + 0.6 + x, 0.43, -2.0 + z, mat(0x5a3418, 0.4, 0.1)));
            fx.case = new T.Group(); box(fx.case, 0.8, 0.22, 0.5, 0, 0.11, 0, mat(0x5a3a1c, 0.7)); const lid = box(fx.case, 0.8, 0.04, 0.5, 0, 0.5, -0.24, mat(0x5a3a1c, 0.7)); lid.rotation.x = -1.3;
            for (let i = 0; i < 8; i++) box(fx.case, 0.17, 0.06, 0.1, -0.28 + (i % 4) * 0.19, 0.25, -0.1 + Math.floor(i / 4) * 0.2, mat(0x7ab07a, 0.8)).castShadow = false;
            fx.case.position.set(o + 0.6, 0.9, -2.0); room.add(fx.case);
            fx.maklare = person(R, 'maklare', { kind: 'woman', jacketColor: 0x6a5a8a, skirtColor: 0x4a3e66, hairColor: 0xc8a050, hairStyle: 'bob', apron: false, pearls: true, glasses: true }, o + 2.4, 0, -1.6, -0.7, 1.0);
            fx.joh = person(R, 'johansson', COP, o - 0.9, 0, -1.5, 0.6, 1.0);
        },
        onEnter(c) {
            const sc = this;
            beats(sc, c, [
                { shot: 0, lines: [['berattare', 'Hemma i Sverige hade Lasses östgötska gått ut i radio, direkt från Katanga. I vår skröna kom FN och den svenska regeringen överens om att fyra misstänkta skulle föras till Sverige för rättslig prövning. Frågan var bara: vem skulle hämta dem?'],
                                   ['berattare', 'Rikspolisen löste saken med ett nationellt lotteri till förmån för pensionsfonden. Konstaplar pantsatte sina klockor och köpte lotter för miljoner.']] },
                { shot: 1, lines: [['bilhandlare', 'Tredje skiftet i natt, mina herrar! En Jaguar E-Type åt konstapeln, en Porsche åt överkonstapeln. Och nej, sirenen ingår inte, den får ni montera själva!'],
                                   ['berattare', 'Hur ett lotteri till förmån för pensionsfonden kunde sluta med att bilhandlarna på Strandvägen gick treskift har ingen kunnat förklara. Allra minst Riksrevisionen.']] },
                { shot: 2, lines: [['maklare', 'Och här har vi salongen, med utsikt över Stora Värtan. Utgångspriset är... Konstapeln? Vad gör konstapeln med väskan?'],
                                   ['johansson', 'Johansson. Kvarterspolis, Södermalm. En miljon, kontant. Jag tar den möblerad.'],
                                   ['berattare', 'Samma kväll drogs den stora vinsten: två man skulle flygas till gränsen mot Nordrhodesia med en låda splitternya Yale-handbojor. Den ene blev Johansson. Den andre hade aldrig vunnit något i hela sitt liv.']] }
            ], () => c.go('scene4_gransen'));
            return true;
        },
        update(dt, t) { this.t = t; if (this.fx.jag) this.fx.jag.rotation.y = -0.5 + Math.sin(t * 0.3) * 0.08; }
    });

    // ==================================================================
    // 2. GRÄNSEN (spelbart som Johansson)
    // ==================================================================
    makeScene({
        id: 'scene4_gransen', fog: [0xd8b888, 0.012], grade: GR(1.9, { bloom: 0.55, highTint: [1.16, 1.04, 0.84], saturation: 1.18 }),
        cam25: { dist: 9.8, height: 1.9, lookY: 1.6 }, pan: [-4.2, 4.2],
        playAs: ['johansson', COP], starts: { default: [330, 640, 'right'] },
        ambience: 'heat',
        intro: [
            ['berattare', 'Gränsen mot Nordrhodesia, fyrtio grader i skuggan. Två svenska poliser i vinteruniform av tjock ylle väntade vid bommen. Legosoldaterna hade redan kommit. De hade gått i tre dagar, för rösten från himlen hade sagt det.'],
            ['johansson', 'Johansson, Södermalm. Tjugo år på Götgatan, där det aldrig blir över tjugofem. Uniformen har krympt två nummer sedan flygplatsen och jag kan inte längre böja på armarna. Nu ska det bara låsas fast fyra legosoldater.']
        ],
        build(R, gs) {
            const room = R.roomGroup, fx = this.fx;
            room.add(skyDome([[0, '#4a8ad0'], [0.4, '#a8c8e8'], [0.5, '#f0e0b8'], [0.51, '#c8a060'], [1, '#b08040']]));
            room.add(new T.HemisphereLight(0xfff0d0, 0xa87840, 1.05));
            const sun = new T.DirectionalLight(0xfff2d0, 1.4); sun.position.set(2, 12, 5); sun.castShadow = true; sun.shadow.camera.left = -14; sun.shadow.camera.right = 14; sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -6; room.add(sun);
            const ss = glowSprite(0xfff4d0, 30, 0.9); ss.position.set(8, 40, -60); room.add(ss);
            const earth = new T.Mesh(new T.PlaneGeometry(80, 40), new T.MeshStandardMaterial({ map: (() => { const t = canvasTexture(128, 128, (g, w, h) => { g.fillStyle = '#b8683a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = 'hsla(' + (15 + Math.random() * 15) + ',50%,' + (34 + Math.random() * 20) + '%,0.5)'; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 2); } g.strokeStyle = 'rgba(80,40,20,0.35)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(Math.random() * w, Math.random() * h); g.lineTo(Math.random() * w, Math.random() * h); g.stroke(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(20, 10); return t; })(), roughness: 0.95 }));
            earth.rotation.x = -Math.PI / 2; earth.position.z = -8; earth.receiveShadow = true; room.add(earth);
            for (let i = 0; i < 30; i++) { const c = cone(room, 2 + Math.random() * 3, 1.5 + Math.random() * 2, -40 + i * 2.8, 0.6, -32 - Math.random() * 4, new T.MeshBasicMaterial({ color: 0xa89068 }), 5); c.castShadow = false; }
            tree(room, 'acacia', -8.6, -6.5, 5.5); tree(room, 'acacia', 9.5, -8, 6.5); tree(room, 'acacia', 2.5, -14, 7);
            const mound = cone(room, 0.7, 2.2, -6.2, 1.1, -5.2, mat(0x9a5a34, 0.95), 7);
            [[-3, 0.3], [6.2, -0.4], [9.4, 0.6]].forEach(([x, z]) => { for (let i = 0; i < 5; i++) { const g1 = cone(room, 0.03, 0.5 + Math.random() * 0.3, x + Math.random() * 0.5, 0.3, z - 1.6 + Math.random() * 0.3, mat(0xc8b060, 0.9), 4); g1.castShadow = false; } });
            // vägen, bommen, skylten, kuren
            const road = new T.Mesh(new T.PlaneGeometry(4.6, 40), mat(0xa85a34, 0.95)); road.rotation.x = -Math.PI / 2; road.position.set(3.2, 0.012, -10); room.add(road);
            cyl(room, 0.09, 0.09, 1.3, 0.6, 0.65, -3.4, mat(0xf2f2ee, 0.6), 8); fx.bom = new T.Group(); for (let i = 0; i < 9; i++) box(fx.bom, 0.62, 0.12, 0.12, 0.31 + i * 0.62, 0, 0, mat(i % 2 ? 0xc8202a : 0xf2f2ee, 0.6)); fx.bom.position.set(0.6, 1.25, -3.4); room.add(fx.bom);
            cyl(room, 0.06, 0.06, 2.6, 6.4, 1.3, -3.6, mat(0x5a4a38, 0.8), 6);
            sign(room, 'NORTHERN RHODESIA\nBORDER POST', 2.6, 0.9, 6.4, 2.5, -3.55, { bg: '#f2f2ee', fg: '#15181c', font: 40, lit: true });
            hotBox(room, 2.6, 0.9, 0.2, 6.4, 2.5, -3.5, 'skylt', 'Gränsskylten', 6.0, 'front', 600);
            hotBox(room, 5.8, 0.5, 0.4, 3.4, 1.25, -3.4, 'bom', 'Gränsbommen', 3.0, 'front', 600);
            const hut = new T.Group(); box(hut, 2.8, 2.6, 2.2, 0, 1.3, 0, mat(0xe8dcc0, 0.9)); const rf = box(hut, 3.4, 0.12, 2.9, 0, 2.75, 0.2, mat(0x8a8f96, 0.4, 0.6)); rf.rotation.x = 0.08; box(hut, 0.9, 1.9, 0.08, -0.6, 0.95, 1.12, mat(0x5a4a38, 0.8)); box(hut, 0.8, 0.7, 0.06, 0.7, 1.6, 1.12, mat(0x2a3a44, 0.4));
            hut.position.set(-3.4, 0, -4.6); room.add(hut);
            // svenska flaggan, termometern
            cyl(room, 0.03, 0.03, 2.4, -1.5, 1.2, -3.6, mat(0xc8ccd2, 0.3, 0.6), 6); fx.flag = painted(room, 0.9, 0.56, -1.02, 2.1, -3.6, (g, w, h) => { g.fillStyle = '#1d4e89'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c200'; g.fillRect(w * 0.3, 0, w * 0.14, h); g.fillRect(0, h * 0.4, w, h * 0.2); }, { res: 64 });
            const th = box(room, 0.16, 0.6, 0.04, -2.1, 1.6, -3.46, mat(0xf2f2ee, 0.6)); box(room, 0.04, 0.5, 0.045, -2.1, 1.62, -3.45, mat(0xc8202a, 0.5));
            hot(th, 'termometer', 'Termometern på kurens vägg', -2.0, 'front', 600);
            // bänken med ränseln, lådan med handbojor
            box(room, 1.8, 0.08, 0.5, -5.6, 0.5, -3.0, mat(0x8a6a44, 0.8)); [-6.3, -4.9].forEach(x => box(room, 0.1, 0.5, 0.45, x, 0.25, -3.0, mat(0x8a6a44, 0.8)));
            fx.bag = new T.Group(); box(fx.bag, 0.6, 0.45, 0.3, 0, 0.22, 0, mat(0x4a5a44, 0.85)); box(fx.bag, 0.62, 0.14, 0.32, 0, 0.42, 0, mat(0x3a4838, 0.85)); fx.bag.position.set(-5.6, 0.54, -3.0); room.add(fx.bag);
            hotBox(room, 0.7, 0.6, 0.4, -5.6, 0.85, -3.0, 'ransel', 'Johanssons ränsel', -5.0, 'left', 610);
            const crate = box(room, 1.1, 0.6, 0.7, -1.0, 0.3, -2.4, mat(0x6a5538, 0.85)); sign(room, 'YALE · 24 PAR', 0.9, 0.2, -1.0, 0.36, -2.04, { bg: '#6a5538', fg: '#15110e', font: 60, border: false, lit: true });
            fx.cuffs = [0, 1, 2].map(i => { const cu = new T.Mesh(new T.TorusGeometry(0.09, 0.018, 6, 14), mat(0xd8dde2, 0.15, 0.9)); cu.position.set(-1.3 + i * 0.28, 0.64, -2.4); cu.rotation.x = Math.PI / 2; room.add(cu); return cu; });
            hot(crate, 'handbojor', 'Lådan med Yale-handbojor', -0.6, 'left', 610);
            // legosoldaterna i skuggan under akacian
            const shade = new T.Mesh(new T.CircleGeometry(2.6, 20), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 })); shade.rotation.x = -Math.PI / 2; shade.position.set(7.4, 0.02, -2.6); room.add(shade);
            tree(room, 'acacia', 8.6, -3.8, 5.0);
            fx.mercs = [0, 1, 2, 3].map(i => seated(R, i === 0 ? 'legosoldat' : 'merc' + i, { kind: 'merc', jacketColor: [0x5a6a48, 0x6a6048, 0x4a5a48, 0x6a5a40][i], pantsColor: 0x4a4a38, hairColor: 0x2a2018, skinColor: i === 2 ? 0xc89a70 : undefined }, 6.0 + i * 0.95, 0.22, -2.2 - (i % 2) * 0.5, -0.5 + i * 0.1, 1.0));
            hotBox(room, 4.2, 1.6, 1.4, 7.4, 0.8, -2.4, 'legosoldater', 'Fyra legosoldater i skuggan', 5.6, 'right', 615);
            fx.grym = person(R, 'polis', GRYM, 4.8, 0, -1.9, -0.7, 1.0, { id: 'grym_npc', name: 'Kollegan (en överkonstapel från Linköping)', walkX: px(3.8), walkY: 615, lookAt: 'right' });
            fx.vultures = [0, 1, 2].map(i => { const v = box(room, 0.9, 0.04, 0.2, 0, 0, 0, new T.MeshBasicMaterial({ color: 0x2a2420 })); v.castShadow = false; v.userData.ph = i * 2.1; return v; });
            fx.shimmer = [0, 1, 2, 3].map(i => { const p = puff(0xfff0d0, 6, 0.1); p.position.set(-12 + i * 8, 0.8, -18); room.add(p); return p; });
        },
        afterSpawn(R, gs) {
            // Johanssons egna fickor (väskan byts först när han har klivit in i bilden)
            if (!gs.getFlag('gransBag')) { gs.setFlag('gransBag'); gs.addItem('bridgeblandning'); }
            // Johansson själv är klickbar: det är hans byxficka som är problemet
            if (this.player && this.player.hitbox) R.registerInteractive(this.player.hitbox, { id: 'byxficka', name: 'Johanssons byxficka', walkX: gs.player.x, walkY: gs.player.y, lookAt: 'front' });
        },
        interact(c, id, verb, item) {
            const sc = this, fx = this.fx, who = 'johansson', act = ACT.includes(verb);
            const needKey = c.flag('gransNeedKey'), calm = c.flag('gransCalm'), restless = c.flag('gransRestless') && !calm, open = c.flag('gransCuffsOpen');
            switch (id) {
            case 'handbojor':
                if (c.flag('gransDone')) { c.say(who, 'Lådan är tom. Tjugofyra par, och vi behövde fyra. Resten tar jag med hem till Södermalm.'); return true; }
                if (item === 'yale_nyckel' || (act && c.has('yale_nyckel'))) {
                    c.take('yale_nyckel'); c.set('gransCuffsOpen'); c.sfx('handcuffs');
                    c.seq([[who, 'Nyckeln i låset. Klick. Fyra par Yale-handbojor, öppna och blanka. Nu ska vi se, mina herrar.'], ['polis', 'Äntligen, Johansson. Bridgeblandninga ä nästan slut, å dom har börjat fråga efter den gröna.']]);
                    return true;
                }
                if (open) { c.say(who, 'Handbojorna är upplåsta. Nu ska de bara sitta på rätt handleder.'); return true; }
                if (!act) { c.say(who, 'En trälåda märkt Yale, tjugofyra par, fabriksnya. De är låsta parvis från fabriken, för säkerhets skull. Nyckeln har jag i byxfickan.'); return true; }
                c.set('gransNeedKey');
                c.seq([[who, 'Handbojorna är låsta från fabriken. Nyckeln ligger i höger byxficka. Jag ska bara...'], [who, 'Det går inte. Byxorna har krympt så att fickan är en springa. Och nyckeln har åkt ner i FODRET.'], ['polis', 'Dä ä svensk ylle, Johansson. Den ä gjord för Haparanda.']]);
                return true;
            case 'byxficka':
                if (c.has('yale_nyckel') || open) { c.say(who, 'Fickan är uppsprättad och fladdrar som en vimpel. Fru Johansson kommer att ha synpunkter.'); return true; }
                if (!needKey) { c.say(who, 'Höger byxficka. Där ligger nyckeln till handbojorna, tryggt och bra. Tror jag.'); return true; }
                if (item === 'fallkniv' || (act && c.has('fallkniv'))) {
                    if (restless) { c.seq([[who, 'Jag kan inte stå med näsan i byxfickan medan fyra legosoldater börjar resa på sig. Grym måste få något att bjuda på först.'], ['polis', 'Skynda dej, Johansson! Dom tittar mot horisonten!']]); return true; }
                    c.take('fallkniv'); c.give('yale_nyckel'); c.sfx('crowbar_creak');
                    c.seq([[who, 'Jag fäller upp min lilla kniv och sprättar upp byxfickan, söm för söm. Kronans ylle ger inte upp frivilligt.'], [who, 'Där! Nyckeln. Den hade krupit ända ner till knät. Den är varm som en nybakad bulle.']]);
                    return true;
                }
                if (item) { c.say(who, 'Det får inte upp ett byxfoder. Det behövs något vasst.'); return true; }
                c.seq([[who, 'Jag känner nyckeln genom tyget, långt ner i fodret. Två fingrar får jag in i fickan. Det räcker inte.'], [who, 'Fodret måste sprättas upp. Jag har en liten fällkniv någonstans. I ränseln, tror jag.']]);
                return true;
            case 'ransel':
                if (c.has('fallkniv') || c.has('yale_nyckel') || open) { c.say(who, 'Termosen och reglementet ligger kvar. Reglementet har inget kapitel om det här.'); return true; }
                if (!act) { c.say(who, 'Min ränsel. Termos, tjänstereglemente, och i ytterfacket den lilla fällkniv jag har haft sedan beredskapen.'); return true; }
                if (!needKey) { c.say(who, 'Jag behöver ingenting ur ränseln. Jag behöver bara låsa upp handbojorna. Det tar en halv minut.'); return true; }
                c.give('fallkniv'); c.set('gransRestless'); c.sfx('pickup');
                c.seq([[who, 'Fällkniven! Liten, men vass. Den har öppnat konservburkar i fem vintrar.'], ['polis', 'Johansson! Bridgeblandninga ä slut! Dom börjar skruva på sej å titta mot horisonten! Har du nåt å bjuda på?']]);
                return true;
            case 'grym_npc':
                if (verb === 'TITTA PÅ') { c.say(who, 'Min kollega, överkonstapel Grym från Linköping. Han vann den andra lotten. Han säger att han inte har sovit ordentligt sedan en natt i september.'); return true; }
                if (item === 'bridgeblandning') {
                    c.take('bridgeblandning'); c.set('gransCalm');
                    c.seq([[who, 'Jag har en påse bridgeblandning i fickan. Hade. Den har smält ihop till en enda klump.'], ['polis', 'Klump eller inte. Varsågoda, mina herrar: svensk bridgeblandning, sammansmält. Man får bryta av en bit var.'], ['legosoldat', 'Mon Dieu. Det är... fantastiskt. Vad är den gröna?'], ['polis', 'Dä vet ingen. Dä har ingen nånsin vetat.'], [who, 'De sitter som ljus. Nu har jag en stund på mig.']]);
                    return true;
                }
                if (item) { c.say('polis', 'Va ska ja mä den? Ja behöver nåt å bjuda på, Johansson. Dom blir oroliga av tystnad.'); return true; }
                c.seq(restless ? [['polis', 'Dä ä slut i påsen, Johansson! Har du inget sött? Nånting? Dom börjar prata franska mä varann, å dä ä aldrig bra.']]
                    : [['polis', 'Ja jaga en raggare i tre timmar den natta, Johansson. Runt rondellen, ner till Stora Torget, bort mot Mjölby. När ja kom tillbaks va grinden tom å ett jaktplan borta.'], ['polis', 'Sen vann ja på lotteri. Å nu står ja i Afrika å bjuder legosoldater på bridgeblandning. Ja förstår ingenting längre.'], [who, 'Det gör ingen, Grym. Det är det som är så rogivande.']]);
                return true;
            case 'legosoldater':
                if (c.flag('gransDone')) { c.say('legosoldat', 'De sitter bra, monsieur. Bättre än våra egna. Får man behålla dem efteråt?'); return true; }
                if (item === 'bridgeblandning') { c.say(who, 'Det är Grym som sköter förplägnaden. Jag ger påsen till honom, så får han dela rättvist.'); return true; }
                if (open && act) {
                    c.set('gransDone'); c.sfx('handcuffs'); window.Engine.after(500, () => c.sfx('handcuffs'));
                    c.seq([[who, 'Mina herrar. I Konungens namn, och i rikspolischefens, och i pensionsfondens: händerna, tack.'], ['berattare', 'Klick. Klick. Klick. Klick. Fyra par Yale-handbojor, och inte ett ont ord.'], ['legosoldat', 'Vi lade ner vapnen i rabatterna, monsieur. Sedan gick vi hit. Vi trodde att ni skulle vara fler. Och svalare.'], ['polis', 'Dä ä klart, Johansson. Nu får rätten avgöra saken hemma i Sverige. Å ja har en raggare å ta itu mä.'],
                           ['berattare', 'Så slutade pojkarnas äventyr i Katanga: med en fällkniv, en påse smält godis och fyra misstänkta som fördes till Sverige. Om de var skyldiga skulle avgöras i rätten, inte i ett jaktplan.']], () => c.go('scene8_epilog'));
                    return true;
                }
                if (!act) { c.say(who, 'Fyra legosoldater med blickar som en gång var kalla som pansarstål. Nu är de mest varma. De sitter i skuggan och väntar på att bli gripna.'); return true; }
                c.seq([['legosoldat', 'Vi är redo, monsieur. Rösten från himlen sa "svensk polis med Yale-handbojor". Vi ser polisen. Vi ser inga handbojor.'], [who, 'De kommer. Det är bara en liten teknisk fråga om en nyckel.']]);
                return true;
            case 'termometer': c.say(who, 'Fyrtio grader. I skuggan. Uniformsreglementet föreskriver vinterrock från första oktober, och i dag är det den första oktober.'); return true;
            case 'skylt': c.say(who, 'Northern Rhodesia. Så långt hemifrån har ingen från Södermalms vaktdistrikt varit i tjänsten. Inte ens när spårvagnen spårade ur vid Slussen.'); return true;
            case 'bom': c.say(who, 'En rödvit bom över en väg av röd jord. Samma modell som vid Skanstull, fast här finns det ingen att bötfälla.'); return true;
            }
            return false;
        },
        update(dt, t) {
            const fx = this.fx, gs = window.GameState;
            if (this.player && this.player.hitbox && this.player.hitbox.userData) { this.player.hitbox.userData.walkX = gs.player.x; this.player.hitbox.userData.walkY = gs.player.y; }
            if (fx.flag) fx.flag.rotation.y = Math.sin(t * 0.8) * 0.12;
            fx.vultures.forEach(v => { const a = t * 0.25 + v.userData.ph; v.position.set(4 + Math.cos(a) * 9, 9 + Math.sin(a * 2) * 0.6, -16 + Math.sin(a) * 5); v.rotation.y = -a; v.rotation.z = Math.sin(t * 3 + v.userData.ph) * 0.25; });
            fx.shimmer.forEach((p, i) => { p.scale.x = 6 + Math.sin(t * 2 + i) * 0.8; p.position.y = 0.8 + Math.sin(t * 1.3 + i * 2) * 0.1; });
            const restless = gs.getFlag('gransRestless') && !gs.getFlag('gransCalm');
            fx.mercs.forEach((m, i) => { if (m.anim) m.group.rotation.z = restless ? Math.sin(t * 4 + i) * 0.06 : 0; });
            fx.cuffs.forEach((cu, i) => { cu.visible = !gs.getFlag('gransDone'); cu.rotation.z = gs.getFlag('gransCuffsOpen') ? 0.6 : 0; });
        },
        hotspots: {}
    });

    // ==================================================================
    // 3. EPILOGEN (mellansekvens i fem bilder)
    // ==================================================================
    makeScene({
        id: 'scene8_epilog', mode: 'cutscene', fog: [0x8aa0b8, 0.0015], grade: GR(1.6, { bloom: 0.55 }),
        camera(t) {
            const u = t - (this.beatT || 0), k = Math.min(1, u / 16), jx = this.jetX || 0;
            return [{ pos: [9 - k * 2, 2.2, 12], look: [jx * 0.4, 1.8, -4], fov: 42, sway: 0.03 },                 // 0 landningen
                    { pos: [-1.5 - k, 1.7, 6.5], look: [-3.2, 1.4, -1.5], fov: 36, sway: 0.02 },                     // 1 farsan och grabbarna
                    { pos: [101.2 - k * 0.6, 1.75, 4.6], look: [100, 1.35, -1.8], fov: 40, sway: 0.015 },            // 2 Harpsund
                    { pos: [203 + k * 2, 2.4, 9.5], look: [200, 1.2, -3], fov: 44, sway: 0.03 },                     // 3 snöskottningen
                    { pos: [299 - k, 2.6, 8.5], look: [300, 2.6, -4], fov: 42, sway: 0.02 },                         // 4 Amalienborg på våren
                    { pos: [400.6, 1.6, 3.6 - k * 0.5], look: [400, 1.35, -2], fov: 36, sway: 0.015 },               // 5 postboxen
                    { pos: [9 - k, 6 + k * 3, 14], look: [0, 9 + k * 8, -30], fov: 44, sway: 0.03 }][this.beat || 0];   // 6 himlen
        },
        build(R, gs) {
            const room = R.roomGroup, fx = this.fx;
            room.add(skyDome([[0, '#2a4a8a'], [0.36, '#7aa0d0'], [0.47, '#f0c8a0'], [0.5, '#ffe0b0'], [0.51, '#4a5a48'], [1, '#3a4a3a']], 480)); room.add(stars(80, 450));
            room.add(new T.HemisphereLight(0xdfe8f8, 0x5a5a48, 0.95));
            const sun = new T.DirectionalLight(0xffe2c0, 1.0); sun.position.set(-6, 9, 8); room.add(sun);
            // --- 0/1: fältet i Linköping i gryningen ---
            const field = new T.Mesh(new T.PlaneGeometry(240, 80), mat(0x4a6a3a, 0.95)); field.rotation.x = -Math.PI / 2; field.position.set(0, -0.02, -10); room.add(field);
            const rw = new T.Mesh(new T.PlaneGeometry(240, 10), mat(0x2a2e34, 0.7)); rw.rotation.x = -Math.PI / 2; rw.position.set(0, 0, -4); room.add(rw);
            for (let i = -14; i <= 14; i++) box(room, 3, 0.01, 0.2, i * 7, 0.012, -4, mat(0xd8dde2, 0.8)).castShadow = false;
            for (let i = 0; i < 12; i++) tree(room, 'spruce', -50 + i * 9 + Math.random() * 4, -26 - Math.random() * 6, 6 + Math.random() * 3);
            const hang = new T.Group(); const arch = new T.Mesh(new T.CylinderGeometry(7, 7, 14, 20, 1, false, 0, Math.PI), mat(0x3a4a3e, 0.85)); arch.rotation.z = Math.PI / 2; arch.rotation.y = Math.PI / 2; hang.add(arch); box(hang, 9, 5, 0.2, 0, 2.5, 7.0, glow(0x3a3420));
            hang.position.set(-14, 0, -20); room.add(hang);
            fx.jet = makeDraken({ gear: true }); fx.jet.rotation.order = 'YXZ'; fx.jet.rotation.y = -Math.PI / 2; fx.jet.position.set(60, 2.04, -4); fx.jet.userData.setBurner(false); room.add(fx.jet);
            fx.dad = person(R, 'pappa', { jacketColor: 0x48586a, shirtColor: 0xc6c2b2, pantsColor: 0x30363e, hairColor: 0x999999, glasses: true, tie: 0x2a3a5a, kind: 'teen', heightScale: 1.04 }, -4.6, 0, -1.2, 0.6, 1.0);
            fx.lasse = person(R, 'lasse', LASSE, -2.2, 0, -1.0, -0.7, 1.0); fx.conny = person(R, 'conny', CONNY, -3.2, 0, -1.6, -0.5, 1.0);
            [fx.lasse, fx.conny].forEach(a => { a.group.visible = false; });
            // --- 2: Harpsund, kvällen ---
            let o = 100;
            box(room, 16, 0.1, 10, o, -0.05, -2, new T.MeshStandardMaterial({ map: V.texParquet('#7a5230', '#684426'), roughness: 0.5 })); const hw = box(room, 16, 7, 0.3, o, 3.5, -4.2, mat(0x7c8a72, 0.9));
            box(room, 2.6, 0.08, 1.1, o, 0.96, -2.0, mat(0x6a4424, 0.45, 0.1)); [-1, 1].forEach(s => box(room, 0.55, 0.9, 1.0, o + s, 0.47, -2.0, mat(0x6a4424, 0.45, 0.1)));
            const bowl = new T.Mesh(new T.LatheGeometry([[0.12, 0], [0.3, 0.06], [0.36, 0.2]].map(p => new T.Vector2(p[0], p[1])), 18), mat(0x4a6a8a, 0.35, 0.1, { side: T.DoubleSide })); bowl.position.set(o + 0.8, 1.0, -2.0); room.add(bowl);
            for (let i = 0; i < 6; i++) ball(room, 0.085, o + 0.8 + Math.cos(i) * 0.16, 1.17, -2.0 + Math.sin(i) * 0.16, mat(i % 3 ? 0xc8302a : 0xe0b030, 0.45));
            box(room, 0.3, 0.12, 0.24, o - 0.7, 1.06, -1.9, mat(0x111114, 0.25, 0.3)); cyl(room, 0.03, 0.025, 0.1, o - 0.15, 1.05, -1.7, mat(0xe8f0f4, 0.1, 0.3, { transparent: true, opacity: 0.7 }), 8); cyl(room, 0.05, 0.06, 0.26, o + 0.1, 1.13, -1.75, mat(0xe8e4c8, 0.15, 0.2, { transparent: true, opacity: 0.8 }), 10);
            painted(room, 1.8, 2.4, o - 3.4, 2.6, -4.0, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2248'); gr.addColorStop(0.6, '#4a4a7a'); gr.addColorStop(0.62, '#3a4a5a'); gr.addColorStop(1, '#2a3a2a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2ead8'; g.lineWidth = 8; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }, { glow: true });
            const dl = new T.PointLight(0xffe2a8, 1.2, 9); dl.position.set(o, 2.4, -0.6); room.add(dl);
            fx.tage = person(R, 'erlander', TAGE, o - 0.2, 0, -1.1, 0.2, 1.0);
            // --- 3: F 3 Malmslätt i snö ---
            o = 200;
            const snow = new T.Mesh(new T.PlaneGeometry(60, 40), mat(0xf2f6fa, 0.9)); snow.rotation.x = -Math.PI / 2; snow.position.set(o, 0.03, -6); room.add(snow);
            const tarm = new T.Mesh(new T.PlaneGeometry(9, 26), mat(0x2a2e34, 0.7)); tarm.rotation.x = -Math.PI / 2; tarm.position.set(o - 1, 0.05, -4); tarm.rotation.z = 0.2; room.add(tarm);
            [[o + 6, -9], [o + 11, -12], [o - 9, -11]].forEach(([x, z], i) => { const j = makeTunnan({}); j.position.set(x, 1.6, z); j.rotation.y = 0.5 + i * 0.4; room.add(j); const sn = ball(room, 1.4, x, 2.7, z, mat(0xffffff, 0.9)); sn.scale.set(1.6, 0.25, 1.2); });
            for (let i = 0; i < 9; i++) { const p = ball(room, 0.9 + Math.random() * 0.6, o - 6 + i * 1.6, 0.2, -0.4 - (i % 3) * 0.8, mat(0xffffff, 0.9)); p.scale.y = 0.6; }
            sign(room, 'KUNGL. ÖSTGÖTA FLYGFLOTTILJ\nF 3 MALMSLÄTT', 5, 1.0, o + 1, 3.4, -12, { bg: '#1d4e89', fg: '#f2c200', font: 40, lit: true });
            const SHOVEL = { arm: -0.9, elbow: -0.7, lean: 0.35 };
            fx.s1 = person(R, 'lasse', Object.assign({ pose: Object.assign({}, SHOVEL), hat: 'flat', hatColor: 0x3a4438 }, LASSE, { jacketColor: 0x5a6a5a }), o - 1.6, 0.05, -1.6, 0.6, 1.0);
            fx.s2 = person(R, 'conny', Object.assign({ pose: Object.assign({}, SHOVEL), hat: 'flat', hatColor: 0x3a4438 }, CONNY, { jacketColor: 0x5a6a5a, pompadour: false }), o + 0.6, 0.05, -2.2, -0.5, 1.0);
            fx.shovels = [fx.s1, fx.s2].map(a => { const s = new T.Group(); cyl(s, 0.025, 0.025, 1.3, 0, 0.65, 0, mat(0x8a6a44, 0.8), 6); box(s, 0.34, 0.4, 0.04, 0, 0.0, 0, mat(0x8a8f96, 0.4, 0.5)); s.rotation.z = 0.5; room.add(s); return s; });
            fx.flakes = []; for (let i = 0; i < 70; i++) { const f = new T.Mesh(new T.CircleGeometry(0.04, 5), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: T.DoubleSide })); f.userData = { x: o - 12 + Math.random() * 24, z: -10 + Math.random() * 14, ph: Math.random() }; room.add(f); fx.flakes.push(f); }
            // --- 4: Amalienborg på våren ---
            o = 300;
            const pl = new T.Mesh(new T.PlaneGeometry(40, 20), mat(0x9a948a, 0.9)); pl.rotation.x = -Math.PI / 2; pl.position.set(o, 0.02, -2); room.add(pl);
            box(room, 26, 11, 1, o, 5.5, -6, mat(0xb8b0a0, 0.9)); box(room, 27, 0.5, 1.4, o, 11.2, -6, mat(0x8a8478, 0.8));
            for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const wx = o - 9.6 + i * 3.2, wy = 2.8 + r * 4.2; box(room, 1.5, 2.6, 0.1, wx, wy, -5.45, mat(0x2a3a4a, 0.15, 0.4)); box(room, 1.7, 0.14, 0.2, wx, wy + 1.36, -5.4, mat(0xf2ede0, 0.7)); box(room, 1.7, 0.14, 0.2, wx, wy - 1.36, -5.4, mat(0xf2ede0, 0.7)); box(room, 0.07, 2.6, 0.12, wx, wy, -5.4, mat(0xf2ede0, 0.7)); }
            const lad = new T.Group(); [-0.3, 0.3].forEach(x => box(lad, 0.07, 6.2, 0.07, x, 3.1, 0, mat(0xc8a878, 0.8))); for (let i = 0; i < 14; i++) box(lad, 0.6, 0.05, 0.06, 0, 0.4 + i * 0.42, 0, mat(0xc8a878, 0.8));
            lad.position.set(o - 0.2, 0, -4.9); lad.rotation.x = -0.14; room.add(lad);
            fx.c4 = person(R, 'conny', Object.assign({ pose: { arm: -2.2, elbow: -0.5 }, apron: true }, CONNY), o - 0.2, 3.9, -4.75, Math.PI, 1.0);
            fx.p4 = person(R, 'prinsessen', { kind: 'woman', dress: 'long', jacketColor: 0xf0d870, skirtColor: 0xe8cc5a, hairColor: 0xd8b878, hairStyle: 'bob', band: 0xf2efe6, apron: false, pearls: false, heightScale: 0.98 }, o + 2.0, 0, -3.4, -0.5, 1.0);
            tree(room, 'leaf', o - 10, -3.6, 4.5, 0xe8a8c0); tree(room, 'leaf', o + 10.5, -3.8, 4.5, 0xf0b8cc);
            fx.shard = glowSprite(0xffffff, 0.8, 0.0); fx.shard.position.set(o + 2.25, 1.35, -3.2); room.add(fx.shard);
            // --- 5: postboxen på SAAB ---
            o = 400;
            box(room, 10, 0.1, 8, o, -0.05, -1, mat(0x5a5650, 0.8)); box(room, 10, 6, 0.3, o, 3, -2.6, mat(0xc8c4b4, 0.9));
            for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const bx = box(room, 0.42, 0.32, 0.06, o - 1.25 + i * 0.5, 0.9 + r * 0.4, -2.42, mat(r === 1 && i === 3 ? 0xb8944a : 0x6a7078, 0.4, 0.5)); cyl(room, 0.02, 0.02, 0.02, o - 1.25 + i * 0.5, 0.86 + r * 0.4, -2.38, mat(0x1a1a1a, 0.5), 6); }
            sign(room, 'SAAB · POSTFACK · PERSONAL', 2.8, 0.26, o, 2.8, -2.42, { bg: '#1d4e89', fg: '#ffffff', font: 44, border: false, lit: true });
            fx.l5 = person(R, 'lasse', Object.assign({ pose: { arm: -1.1, elbow: -1.2 } }, LASSE, { jacketColor: 0x3a4a5a, tie: 0x7a1c22, glasses: true, hairColor: 0xb8a070 }), o + 0.3, 0, -1.6, Math.PI - 0.4, 1.0);
            fx.letter = box(room, 0.26, 0.17, 0.01, o + 0.12, 1.42, -1.9, mat(0xf4f0e0, 0.9)); painted(room, 0.07, 0.07, o + 0.2, 1.47, -1.893, (g, w, h) => { g.fillStyle = '#2a8a4a'; g.fillRect(0, 0, w, h / 3); g.fillStyle = '#f2c200'; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = '#c8202a'; g.fillRect(0, h * 2 / 3, w, h / 3); }, { res: 32 });
            const pl5 = new T.PointLight(0xffe2a8, 1.1, 8); pl5.position.set(o, 2.6, 0.4); room.add(pl5);
            this.beat = 0; this.jetX = 60;
        },
        onEnter(c) {
            const sc = this, fx = this.fx, gs = c.gs;
            const heart = gs.getFlag('gaveClayHeart'), shard = gs.getFlag('prinsessanHarSkarvan');
            // Connys orderblock (maskinservice.js): det han skrev upp under resan kommer med posten.
            const M = window.Maskinservice, utrikes = [];
            if (M && M.har(gs, 'tito')) utrikes.push('en filmprojektor från Belgrad, förtullad som statsangelägenhet');
            if (M && M.har(gs, 'kejsaren')) utrikes.push('en dammsugare med kejserligt sigill från Addis Abeba');
            const fraga = ' samma fråga som alltid: ”Vad gjorde ni precis när den stannade?”';
            const paket = utrikes.length
                ? 'Hemma i källaren fick Karins Maskinservice den vintern kunder som posten i Linköping inte riktigt visste hur den skulle hantera: ' + utrikes.join(' och ') + ', och så en dammsugare från Harpsund. På varenda lapp skrev Karin' + fraga
                : 'Hemma i källaren fick Karins Maskinservice den vintern sin förnämsta kund dittills: en dammsugare från Harpsund. På lappen skrev Karin' + fraga;
            beats(sc, c, [
                { shot: 0, lines: [['berattare', 'Tre dygn efter starten tog Draken X mark i Linköping igen, med tom tank, sotig nos och en lejonamulett i baksits. Vid hangarporten stod en ensam man med en termos.']] },
                { shot: 1, fx() { fx.lasse.group.visible = fx.conny.group.visible = true; }, lines: [
                    ['pappa', 'Hundranittio knop i sättningen. För fort. Men rak.'],
                    ['conny', 'Farsan... vi kan förklara alltihop.'],
                    ['pappa', 'Vad är det ni ska förklara? Att nyckeln låg framme på hallbordet? Det gjorde den. Att väckarklockan stod på kvart över fyra? Det gjorde den också. Jag ställde den själv.'],
                    ['lasse', 'Farbror... visste?'],
                    ['pappa', 'Jag bygger flygplan, pojkar. Ingen frågar mig vad de ska användas till. I måndags frågade jag mig själv.'],
                    ['pappa', 'Jag gick hem. Din mamma satt hos mig en stund, Conny. Sen lade jag nyckeln där ni brukar leta efter kakor.'],
                    ['pappa', 'Messmöret på kläppen hade jag inte räknat med. Det var snyggt gjort.']]
                    .concat(gs.getFlag('visitkortRagnarok') ? [['pappa', 'Visitkortet på doktor Ragnaröks ritbord, däremot. Det får du förklara för din mor.'], ['conny', 'Dä va reklam, farsan.']] : []) },
                { shot: 2, lines: [
                    ['berattare', 'Samma kväll ringde Kennedy till Harpsund igen. Erlander, som äntligen hade fått äppelskålen flyttad från telefonsladden, tog en stadig sup akvavit innan han lyfte luren.'],
                    ['erlander', 'Herr president. Säg mig en sak, från en far till en annan. Vad hade ni gjort om er egen son hade snott en hemlig prototyp och flugit jorden runt med den?'],
                    ['kennedy', 'Tre års kadettskola utan permission!'],
                    ['erlander', 'Tack. Det var ett utmärkt förslag. Vi har ingen kadettskola som tar sextonåringar. Men vi har en flygflottilj i Östergötland, och där har det börjat snöa.'],
                    ['berattare', 'Under telegrammen på skrivbordet låg ett brev från Linköping, skrivet med blyerts på ett blad ur ett orderblock.'],
                    ['erlander', '”Bäste herr statsminister. Förlåt för flygplanet. Om det är någon maskin på Harpsund som brummar eller luktar bränt, så lagar min mor den. Karins Maskinservice, Linköping. Högaktningsfullt, Conny.”'],
                    ['erlander', 'Aina! Dammsugaren som tappar sugen i trappan. Vi skickar den till Linköping. Det är första gången den här historien ger mig en lösning i stället för ett problem.']] },
                { shot: 3, lines: [
                    ['berattare', 'Hela den vintern skötte två civilanställda den tyngsta snöskottningen på F 3 Malmslätt. Ingen av dem klagade. Den ene hade flugit Cobra över Katanga. Den andre brevväxlade med ett kejsarhus.'],
                    ['conny', 'Lasse. När dä blir vår ska ja till Köpenhamn. Ja har lovat en kung.'],
                    ['lasse', 'Trehundra rutor, Conny.'], ['conny', 'På en eftermidda. Ja har ju sagt dä.'],
                    ['berattare', paket]] },
                { shot: 4, fx() { fx.shardOn = true; }, lines: [
                    ['berattare', 'På våren tog Conny färjan över sundet med en hink fönsterkitt från en morbror i Finspång. Det tog inte en eftermiddag. Det tog fyra veckor.'],
                    ['prinsessen', shard ? 'Den sista rutan får ni inte röra. Där sitter den här. Jag sparade den, den morgonen. Jag signalerade med den.' : 'Den sista rutan får ni inte laga. Genom den såg jag ett flygplan en morgon i september.'],
                    ['conny', 'Va dä ni som blinka åt oss? Mä en glasbit? Ja höll på å köra in i Rundetårn!'],
                    ['berattare', 'Sedan dansade de schottis på Slotspladsen, så att livgardet tappade takten. Kung Frederik bjöd på Tuborg, precis som han hade lovat.']] },
                { shot: 5, lines: [
                    ['berattare', 'Och Lasse? Han började på SAAB och fick ett eget postfack i personalkorridoren. I det kom det brev med etiopiska frimärken, i decennier.'],
                    ['berattare', heart ? 'I ett palats i Addis Abeba stod under alla dessa år ett skevt lerhjärta från en lekskola i Linköping, på en hylla mellan gåvor från tre kungar.' : 'Vad som stod i breven vet ingen. Men han svarade på vartenda ett, med sin starka trea i engelska.']] },
                { shot: 6, hold: 1600, lines: [
                    ['berattare', 'Och Skogaholmslimpan med fjällbrynt messmör? Den rörde Conny aldrig mer i hela sitt liv.'],
                    ['berattare', 'Lasses och Connys äventyr är påhittat, liksom gripandet och den svenska rättsprocessen. I verkligheten är orsaken till katastrofen vid Ndola fortfarande inte fastställd. Men den trettionde september 1961 lämnade fem svenska J 29 Tunnan verkligen Sverige för FN-tjänst i Kongo. Och samma höst tilldelades Dag Hammarskjöld Nobels fredspris.']] }
            ], () => { c.set('spelKlart'); if (window.UI && window.UI.showTitleCard) window.UI.showTitleCard('SLUT', 'Draken X: Tors Vrede'); });
            return true;
        },
        update(dt, t) {
            const sc = this, fx = this.fx; sc.t = t;
            // landningen: planet rullar in och bromsar vid hangaren
            sc.jetX = Math.max(6, 60 - Math.pow(Math.min(t, 9), 1.0) * 6); fx.jet.position.x = sc.jetX;
            // snöskottarna
            [fx.s1, fx.s2].forEach((a, i) => { if (a.pose) { a.pose.arm = -0.9 + Math.sin(t * 2.4 + i * 1.6) * 0.5; a.pose.lean = 0.35 + Math.sin(t * 2.4 + i * 1.6) * 0.15; } const s = fx.shovels[i], p = a.group.position; s.position.set(p.x + (i ? -0.5 : 0.5), 0.3 + Math.max(0, Math.sin(t * 2.4 + i * 1.6)) * 0.5, p.z + 0.3); s.rotation.z = (i ? -1 : 1) * (0.5 + Math.sin(t * 2.4 + i * 1.6) * 0.4); });
            fx.flakes.forEach(f => { const k = (t * 0.12 + f.userData.ph) % 1; f.position.set(f.userData.x + Math.sin(t + f.userData.ph * 9) * 0.4, 7 * (1 - k), f.userData.z); });
            if (fx.c4 && fx.c4.pose) fx.c4.pose.arm = -2.2 + Math.sin(t * 3) * 0.2;
            fx.shard.material.opacity = fx.shardOn ? 0.5 + 0.5 * Math.sin(t * 6) : 0;
            if (fx.letter) fx.letter.rotation.z = Math.sin(t * 1.2) * 0.04;
        }
    });
})();
