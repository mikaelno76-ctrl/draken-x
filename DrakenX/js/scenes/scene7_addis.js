/**
 * ============================================================================
 * DRAKEN X — AKT V: ADDIS ABEBA (spelbart, tre platser)
 *
 *   scene4_addis     Tronsalen i Jubileumspalatset. Kejsar Haile Selassie tar
 *                    emot, två lejon ligger vid tronen, och i en antik
 *                    guldtelefon väntar kung Frederik IX med trehundra
 *                    krossade rutor.
 *   scene7_kok       Palatsköket. Lasse ber om mild kokt potatis åt Connys
 *                    sargade mage. Kocken förstår att krigarna behöver styrka.
 *   scene7_tradgard  Trädgården i skymningen: prinsessan, Roxen och amuletten.
 *
 * Kejsaren och kung Frederik skildras med respekt: värdigheten är deras,
 * missförstånden är grabbarnas. Prinsessan, hovmästaren och kocken är påhittade.
 * ============================================================================
 */
(function () {
    'use strict';
    const K = window.SceneKit, V = window.Vardag;
    const T = THREE;
    const { mat, glow, px, put, box, cyl, ball, cone, canvasTexture, sign, painted, hot, hotBox, skyDome, glowSprite, puff, stars, person, seated, tree, bush, column, makeScene } = K;
    const ACT = V.ACT;
    const GR = (e, o) => Object.assign({ exposure: e, bloom: 0.5, bloomThreshold: 0.88, vignette: 0.4, saturation: 1.14, shadowTint: [0.92, 0.95, 1.08], highTint: [1.12, 1.02, 0.86] }, o || {});
    const SKIN = 0x8a5a3c;
    const KEJSARE = { kind: 'teen', skinColor: SKIN, jacketColor: 0x7a6e48, shirtColor: 0xe8e2cc, pantsColor: 0x7a6e48, hairColor: 0x2a2622, hairStyle: 'curly', beard: 'full', beardColor: 0x4a4640, medals: 3, epaulettes: true, sash: 0x2a8a4a, tie: 0x5a5234, heightScale: 0.9, shoulderScale: 1.0, jawWidth: 0.95 };
    const PRINSESSA = { kind: 'woman', skinColor: SKIN, dress: 'long', jacketColor: 0xf6f2e6, skirtColor: 0xf6f2e6, hairColor: 0x15110e, hairStyle: 'updo', band: 0xd4af37, apron: false, pearls: false, heightScale: 0.97, eyeColor: 0x3a2414 };
    const HOVM = { kind: 'teen', skinColor: SKIN, jacketColor: 0xf2efe6, shirtColor: 0xffffff, pantsColor: 0x23262c, hairColor: 0x15110e, hairStyle: 'crew', sash: 0xc8302a, heightScale: 1.04 };
    const KOCK = { kind: 'teen', skinColor: SKIN, jacketColor: 0xffffff, shirtColor: 0xffffff, pantsColor: 0x3a3a44, hairColor: 0x15110e, hat: 'chef', beard: 'mustache', apron: true, shoulderScale: 1.2, jawWidth: 1.15 };

    function flagEth(g, w, h) { ['#2a8a4a', '#f2c200', '#c8202a'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h / 3, w, h / 3 + 1); }); g.fillStyle = '#8a5a20'; g.beginPath(); g.ellipse(w / 2, h / 2, h * 0.2, h * 0.13, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2 + h * 0.2, h / 2 - h * 0.08, h * 0.09, 0, 7); g.fill(); g.fillRect(w / 2 - h * 0.02, h * 0.2, 3, h * 0.3); }
    function makeLion() {
        const g = new T.Group(), fur = mat(0xc89a50, 0.9), mane = mat(0x6a4420, 0.95);
        const body = ball(g, 0.42, 0, 0.4, 0, fur); body.scale.set(1.8, 0.85, 0.95);
        const head = new T.Group(); ball(head, 0.42, -0.05, 0, 0, mane).scale.set(0.9, 1.05, 1.05); ball(head, 0.27, 0.12, -0.02, 0, fur); const mz = ball(head, 0.14, 0.34, -0.1, 0, mat(0xe0c088, 0.9)); mz.scale.set(1.1, 0.8, 1.1); ball(head, 0.045, 0.46, -0.06, 0, mat(0x1a1410, 0.5));
        [-1, 1].forEach(s => { ball(head, 0.03, 0.3, 0.07, s * 0.12, mat(0x1a1410, 0.4)); ball(head, 0.08, 0.02, 0.26, s * 0.2, mane); });
        head.position.set(0.72, 0.72, 0); g.add(head);
        [[0.7, 0.3], [0.7, -0.3]].forEach(([x, z]) => { const p = ball(g, 0.14, x + 0.25, 0.12, z, fur); p.scale.set(2.2, 0.8, 1); });
        [[-0.6, 0.36], [-0.6, -0.36]].forEach(([x, z]) => { const p = ball(g, 0.2, x, 0.2, z, fur); p.scale.set(1.4, 0.9, 1); });
        const tail = cyl(g, 0.03, 0.04, 0.9, -1.1, 0.2, 0.2, fur, 6); tail.rotation.z = Math.PI / 2; tail.rotation.y = 0.5; ball(g, 0.08, -1.5, 0.2, 0.42, mane);
        g.userData = { head, tail };
        g.traverse(o => { if (o.isMesh) o.castShadow = true; });
        return g;
    }

    // ==================================================================
    // 1. TRONSALEN
    // ==================================================================
    makeScene({
        id: 'scene4_addis', fog: [0x2a1c14, 0.006], grade: GR(1.75),
        cam25: { dist: 9.6, height: 1.9, lookY: 1.7 }, pan: [-4.2, 4.2],
        starts: { default: [260, 640, 'right'], kok: [200, 640, 'right'], tradgard: [1120, 640, 'left'] },
        ambience: 'hall',
        onEnter(c) {
            window.SceneKitEnsureBag(c.gs);
            if (c.has('selassie_amulett') && c.flag('addisAte') && !c.flag('addisLeft')) { this._depart(c); return true; }
            if (c.flag('addisIntro')) return true;
            c.set('addisIntro');
            c.seq([['berattare', 'Onsdag eftermiddag, Addis Abeba. Marskalken hade hållit ord: på flygfältet väntade en svart limousin, och i Jubileumspalatset väntade Hans Kejserliga Majestät Haile Selassie den förste på två pojkar med sot i ansiktet.'],
                   ['conny', 'Lasse. Dä ligger två lejon breve tron.'], ['lasse', 'De är tama.'], ['conny', 'Hur vet du dä?'], ['lasse', 'De har inte ätit hovmästaren.']]);
            return true;
        },
        build(R, gs) {
            const fx = this.fx;
            const marble = canvasTexture(128, 128, (g, w, h) => { g.fillStyle = '#e8dcc4'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a2a22'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); g.strokeStyle = 'rgba(255,255,255,0.15)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(Math.random() * w, Math.random() * h); g.lineTo(Math.random() * w, Math.random() * h); g.stroke(); } });
            marble.wrapS = marble.wrapT = T.RepeatWrapping; marble.repeat.set(16, 8);
            const room = V.interior(R, { floorTex: marble, floorRough: 0.3, wall: 0xe8dcc0, panel: 0xc8a850, panelTrim: 0xd4af37, hemi: 0xfff0d8, key: 0xffe2b8, keyI: 0.8, hemiI: 0.8, cornice: 0xd4af37 });
            // röd matta fram till tronen
            const rc = new T.Mesh(new T.PlaneGeometry(14, 2.4), mat(0x8a1c22, 0.95)); rc.rotation.x = -Math.PI / 2; rc.position.set(0, 0.012, -0.9); rc.receiveShadow = true; room.add(rc);
            [-1.12, 1.12].forEach(z => { const e = new T.Mesh(new T.PlaneGeometry(14, 0.12), mat(0xd4af37, 0.5, 0.3)); e.rotation.x = -Math.PI / 2; e.position.set(0, 0.014, -0.9 + z); room.add(e); });
            // höga fönster med eukalyptus utanför
            const view = canvasTexture(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6aa8e0'); gr.addColorStop(0.6, '#f0d8a0'); gr.addColorStop(0.62, '#6a8a4a'); gr.addColorStop(1, '#4a6a34'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { const x = 20 + i * 36; g.fillStyle = '#5a4a34'; g.fillRect(x, h * 0.3, 4, h * 0.4); g.fillStyle = '#5a8a5a'; g.beginPath(); g.ellipse(x + 2, h * 0.28, 18, 40, 0, 0, 7); g.fill(); } g.fillStyle = '#8a6ab0'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(Math.random() * w, h * (0.5 + Math.random() * 0.1), 3, 0, 7); g.fill(); } });
            [-5.2, 5.2].forEach(x => V.tallWindow(room, x, 0.8, 1.8, 4.4, { view, curtain: 0x7a1c22, curtainDark: 0x5a1218, pelmet: 0xd4af37, frame: 0xf2ead8 }));
            [-7.4, -3.0, 3.0, 7.4].forEach(x => column(room, x, -4.5, 6.4, 0.3, mat(0xf2ead8, 0.6)));
            V.chandelier(room, -2.4, 4.3, -2.4, 10); V.chandelier(room, 2.4, 4.3, -2.4, 10);
            // tronen på sitt podium, flaggan bakom
            const dais = new T.Group(), gold = mat(0xd4af37, 0.3, 0.6), velvet = mat(0x8a1c22, 0.9);
            box(dais, 4.2, 0.24, 2.4, 0, 0.12, 0, mat(0x7a1c22, 0.9)); box(dais, 3.4, 0.2, 1.9, 0, 0.34, -0.1, mat(0x8a2228, 0.9));
            box(dais, 1.1, 0.16, 0.9, 0, 0.94, -0.3, velvet); box(dais, 1.2, 1.9, 0.2, 0, 1.9, -0.75, velvet); box(dais, 1.34, 2.06, 0.14, 0, 1.92, -0.84, gold);
            [-0.62, 0.62].forEach(x => { box(dais, 0.16, 0.6, 0.9, x, 1.2, -0.3, gold); ball(dais, 0.12, x, 1.56, 0.12, gold); box(dais, 0.14, 0.5, 0.14, x, 0.69, 0.05, gold); });
            const crown = cone(dais, 0.32, 0.4, 0, 3.15, -0.8, gold, 8); ball(dais, 0.09, 0, 3.4, -0.8, mat(0xc8202a, 0.3));
            dais.position.set(0, 0, -3.3); room.add(dais);
            painted(room, 2.6, 1.6, 0, 4.6, -4.95, flagEth, { res: 256 });
            hotBox(room, 2.6, 1.6, 0.2, 0, 4.6, -4.9, 'flagga', 'Kejsardömets flagga med Juda lejon', 0, 'front', 590);
            fx.kejsare = seated(R, 'kejsare', KEJSARE, 0, 1.0, -3.55, 0, 1.0, { id: 'kejsare_npc', name: 'Kejsar Haile Selassie', walkX: px(0.9), walkY: 600, lookAt: 'left' });
            // lejonen
            fx.lions = [[-2.9, 0.5], [2.9, Math.PI - 0.5]].map(([x, ry], i) => { const l = makeLion(); l.position.set(x, 0, -3.0); l.rotation.y = ry; room.add(l); hotBox(room, 2.2, 1.2, 1.2, x, 0.6, -3.0, 'lejon' + i, i ? 'Lejonet till höger' : 'Lejonet till vänster', x * 0.75, 'front', 600); return l; });
            // hunden Lulu på en kudde
            const lulu = V.makeDog(0xe8d8b8, 0xc8a878); lulu.scale.setScalar(0.6); lulu.position.set(1.2, 0.5, -2.7); lulu.rotation.y = Math.PI / 2 + 0.6; room.add(lulu); fx.lulu = lulu;
            box(room, 0.6, 0.12, 0.5, 1.2, 0.5, -2.7, velvet);
            hotBox(room, 0.7, 0.6, 0.6, 1.2, 0.75, -2.7, 'lulu', 'En mycket liten hund på en sammetskudde', 1.6, 'left', 600);
            // hovmästaren med guldtelefonen
            fx.hovm = person(R, 'hovmastare', HOVM, -5.4, 0, -2.3, 0.6, 1.0, { id: 'hovm_npc', name: 'Hovmästaren', walkX: px(-4.4), walkY: 610, lookAt: 'left' });
            const tele = new T.Group(); cyl(tele, 0.22, 0.26, 0.08, 0, 0.04, 0, gold, 16); cyl(tele, 0.07, 0.1, 0.34, 0, 0.25, 0, gold, 10); const cr = box(tele, 0.3, 0.04, 0.08, 0, 0.44, 0, gold); const hs = box(tele, 0.5, 0.07, 0.08, 0, 0.5, 0, gold); [-0.24, 0.24].forEach(x => ball(tele, 0.07, x, 0.46, 0, gold));
            const tbl = cyl(room, 0.34, 0.34, 0.05, -4.1, 0.9, -3.4, mat(0x3a2414, 0.4, 0.2), 16); cyl(room, 0.05, 0.08, 0.9, -4.1, 0.45, -3.4, mat(0x3a2414, 0.4, 0.2), 8);
            tele.position.set(-4.1, 0.93, -3.4); room.add(tele); fx.tele = tele;
            hotBox(room, 0.7, 0.8, 0.6, -4.1, 1.25, -3.4, 'guldtelefon', 'Antik guldtelefon', -3.6, 'left', 600);
            // hovets dammsugare har blivit stående bakom pelaren, och den går fortfarande
            const vac = new T.Group(), vg = mat(0x7f9a90, 0.35, 0.3), vk = mat(0xd8dce0, 0.2, 0.8), vb = mat(0x1a1a1c, 0.8);
            cyl(vac, 0.17, 0.17, 0.62, 0, 0.27, 0, vg, 16).rotation.z = Math.PI / 2;
            [-0.31, 0.31].forEach(x => { ball(vac, 0.17, x, 0.27, 0, vk).scale.x = 0.45; });
            [-0.13, 0.13].forEach(z => { box(vac, 0.66, 0.03, 0.04, 0, 0.04, z, vk); [-0.2, 0.2].forEach(x => box(vac, 0.03, 0.1, 0.03, x, 0.09, z, vk)); });
            box(vac, 0.3, 0.025, 0.03, 0, 0.52, 0, vb); [-0.14, 0.14].forEach(x => box(vac, 0.025, 0.1, 0.025, x, 0.47, 0, vb));
            const seg = (a, b, r, m) => { const va = new T.Vector3(a[0], a[1], a[2]), d = new T.Vector3(b[0], b[1], b[2]).sub(va), s = cyl(vac, r, r, d.length(), 0, 0, 0, m, 8); s.position.copy(va).addScaledVector(d, 0.5); s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); };
            [[0.36, 0.27, 0], [0.54, 0.44, 0.06], [0.74, 0.5, 0.14], [0.92, 0.42, 0.24], [1.02, 0.24, 0.32]].forEach((p, i, all) => { if (i) seg(all[i - 1], p, 0.03, vb); });
            seg([1.02, 0.24, 0.32], [1.2, 1.15, 0.12], 0.016, vk); seg([1.02, 0.24, 0.32], [1.0, 0.05, 0.36], 0.016, vk); box(vac, 0.3, 0.05, 0.1, 1.0, 0.03, 0.38, vb);
            vac.position.set(-6.2, 0, -3.3); vac.rotation.y = Math.PI + 0.25; room.add(vac);
            hotBox(room, 1.7, 1.25, 0.9, -6.75, 0.62, -3.3, 'hovdammsugare', 'Hovets dammsugare (står och går)', -6.0, 'left', 600);
            // festbordet där grytan serveras
            const ft = new T.Group(); cyl(ft, 0.75, 0.75, 0.06, 0, 0.8, 0, mat(0xf2efe6, 0.8), 24); cyl(ft, 0.1, 0.3, 0.8, 0, 0.4, 0, mat(0x3a2414, 0.4, 0.2), 10);
            fx.stew = new T.Group(); cyl(fx.stew, 0.3, 0.24, 0.24, 0, 0.12, 0, mat(0x3a2a22, 0.7), 16); cyl(fx.stew, 0.27, 0.27, 0.02, 0, 0.23, 0, mat(0x8a2a12, 0.6), 16); fx.stew.position.y = 0.84; fx.stew.visible = gs.getFlag('addisCooked'); ft.add(fx.stew);
            ft.position.set(4.4, 0, -2.2); room.add(ft);
            hotBox(room, 1.5, 0.7, 1.5, 4.4, 1.0, -2.2, 'bord', 'Det runda bordet', 3.8, 'right', 610);
            fx.stewSteam = [0, 1].map(() => { const p = puff(0xff7a3a, 0.4, 0); room.add(p); return p; });
            // dörrar
            const dk = box(room, 1.3, 2.6, 0.12, -8.2, 1.3, -4.0, mat(0x4a2a1a, 0.6)); sign(room, 'KÖKET', 0.9, 0.22, -8.2, 2.8, -3.9, { bg: '#d4af37', fg: '#2a1a10', font: 60, border: false, lit: true });
            hot(dk, 'dorr_kok', 'Dörren till palatsköket', -7.4, 'left', 600);
            const dg = box(room, 1.6, 2.8, 0.12, 8.3, 1.4, -4.0, mat(0x4a2a1a, 0.6)); box(room, 1.2, 2.2, 0.14, 8.3, 1.4, -3.98, glow(0xf0a868)); sign(room, 'TRÄDGÅRDEN', 1.3, 0.22, 8.3, 3.0, -3.9, { bg: '#d4af37', fg: '#2a1a10', font: 50, border: false, lit: true });
            hot(dg, 'dorr_tradgard', 'Dörren ut till trädgården', 7.5, 'right', 600);
        },
        afterSpawn(R, gs) {
            this._depart = (c) => {
                c.set('addisLeft');
                c.seq([['conny', 'LASSE! Där ä du! Dä rör sej i magen! Dunderböna slår volter! Vi måste upp i lufta NU!'],
                       ['lasse', 'Ers Majestät, tack för allt! Vi måste lyfta innan det händer något i ert palats!'],
                       ['kejsare', 'Flyg väl, mina unga vänner. Var hövliga när ni kommer fram, även mot dem som inte förtjänar det. Det förvirrar dem. Och hälsa Katanga att världen ser på.'],
                       ['berattare', 'Med dunderbönorna bubblande i buken dundrade Conny åt sydväst, i kapp med solnedgången. Och långt uppe i norr lyfte allt som Sverige hade som kunde flyga.']], () => c.go('scene4_flyg_katanga'));
            };
        },
        interact(c, id, verb, item) {
            const fx = this.fx, act = ACT.includes(verb);
            const greeted = c.flag('addisGreeted'), phoned = c.flag('addisPhone'), cooked = c.flag('addisCooked'), ate = c.flag('addisAte');
            const phone = () => c.choose([
                ['(Viska:) "Lova att du fixar alltihop på en eftermiddag!"', () => {
                    c.set('addisPhone'); c.sfx('romantic_crescendo');
                    c.seq([['conny', 'Ers Majestät! Trehundra rutor kittar ja om på en eftermidda. Min morbror ä glasmästare i Finspång, ja kan alla knepen. Å Strøget sopar ja mä grannens traktor!'],
                           ['danskkung', 'HA HA HA HA! På en eftermiddag! Med grannens traktor! Det var det friskaste jag har hört sedan jag gick till sjöss!'],
                           ['danskkung', 'Kom till København, min pojke. Kitta mina rutor, så bjuder jag på en Tuborg. Och sedan får vi se vad prinsessan säger om en dans.'],
                           ['conny', 'Han la på. Lasse... ja tror ja har lovat å kitta om ett slott.'],
                           ['kejsare', 'En man som lovar för mycket och sedan håller det. Sådana har jag byggt ett rike med. Nu ska ni äta.'],
                           ['conny', 'Nåt milt, om ja får be. Magen min ä fortfarande i Belgrad. Kokt potatis, Lasse. Fråga i köket. Bara kokt potatis!']]);
                }],
                ['(Viska:) "Skyll på ljudvallen!"', () => c.seq([['conny', 'Ers Majestät, dä va inte vi. Dä va ljudvallen.'], ['danskkung', 'Ljudvallen har ingen adress, unge man. Det har ni. Försök igen!']], phone)],
                ['(Viska:) "Säg att vi betalar!"', () => c.seq([['conny', 'Vi betalar, Ers Majestät! Ja har... vänta... en knapp, ett gem å en biobiljett från i maj.'], ['danskkung', 'Det räcker till en halv ruta. Jag har trehundra. Försök igen!']], phone)]
            ]);
            switch (id) {
            case 'kejsare_npc':
                if (verb === 'TITTA PÅ') { c.say('lasse', 'Kejsaren är inte lång. Men han sitter så stilla att hela rummet rättar sig efter honom. Skägget är grått och ögonen missar ingenting.'); return true; }
                if (item === 'selassie_amulett') { c.say('kejsare', 'Den har tillhört min familj länge. Nu tillhör den en pojke som talar om sjöar. Bär den med aktning.'); return true; }
                if (item) { c.say('kejsare', 'Behåll den, min unge vän. En resenär ska inte ge bort sin packning innan resan är slut.'); return true; }
                if (!greeted) {
                    c.choose([
                        ['Bocka djupt', () => { c.set('addisGreeted'); c.seq([['lasse', 'Ers Kejserliga Majestät. Vi bockar som vi lärde oss i dansskolan: djupt, och utan att ramla.'], ['kejsare', 'Marskalk Tito ringde i natt. Han sade: "Det kommer två pojkar i ett flygplan som de inte äger, på väg till ett krig som inte är deras. Ge dem mat." Jag har varit kejsare i trettioett år. Det är den klokaste uppmaning jag har fått.'], ['kejsare', 'Men först: det har ringt till er. Från Europa. Min hovmästare har telefonen.']]); }],
                        ['Sträck fram handen', () => c.seq([['lasse', 'God dag, herr kejsare! Lasse från Linköping!'], ['hovmastare', '(Viskar:) Man tar inte Juda lejon i hand, unge herre. Man bugar. Djupt.']])],
                        ['Gör honnör', () => c.seq([['conny', 'Vi ä ju flygare, Lasse! Honnör!'], ['hovmastare', '(Viskar:) Ni har ingen mössa. Honnör utan mössa är en vinkning. Man bugar, unge herrar.']])]
                    ]);
                    return true;
                }
                if (!phoned) { c.say('kejsare', 'Telefonen, mina unga vänner. Den som ringer har väntat i tjugo minuter, och han lät inte som en man som brukar vänta.'); return true; }
                if (!cooked) { c.say('kejsare', 'Mitt kök är ert. Säg till min kock vad er vän behöver. Han är en stor konstnär. Han lyssnar inte alltid, men han är en stor konstnär.'); return true; }
                if (!ate) { c.say('kejsare', 'Grytan står på bordet. Min kock har lagt hela sin själ i den. Det vore en sorg om den kallnade.'); return true; }
                c.seq(c.has('selassie_amulett') ? [['kejsare', 'Ni bär amuletten. Då har trädgården sagt sitt. Flyg nu, och flyg väl. Och när ni kommer fram: var hövliga, även mot dem som inte förtjänar det. Det förvirrar dem.']] : [['kejsare', 'Medan er vän samlar sig: gå ut i trädgården. Solen går ner över eukalyptusträden, och en ung prinsessa av mitt hus vill se pojken som hittade hit med en skolatlas.']]);
                return true;
            case 'hovm_npc': case 'guldtelefon':
                if (verb === 'TITTA PÅ') { c.say('lasse', id === 'guldtelefon' ? 'En telefon av guld, med lur som en liten trumpet. Den ser ut att ha ringt upp drottning Victoria.' : 'Hovmästaren står rak som en flaggstång med en guldtelefon inom räckhåll. Han har sett allt, och ingenting av det har förvånat honom.'); return true; }
                if (!greeted) { c.say('hovmastare', 'Först hälsar man på Hans Majestät, unge herrar. Sedan talar man i telefon. I den ordningen har det varit sedan telefonen uppfanns.'); return true; }
                if (phoned) { c.say('hovmastare', cooked ? 'Köket har redan fått sin beställning, unge herre. Gud vare med er vän.' : 'Köket ligger genom dörren till vänster. Kocken talar fyra språk, men inget av dem är ert.'); return true; }
                c.sfx('phone_ring_1961');
                c.seq([['hovmastare', 'Köpenhamn söker herr Conny. Personligt samtal. Från Hans Majestät kung Frederik den nionde av Danmark.'],
                       ['conny', 'Kungen?! Av DANMARK?! Lasse, håll i mej. ... Hallå? Dä ä Conny.'],
                       ['danskkung', 'Unge man! Det är jag som äger Amalienborg. Det hade i går morse tolvhundra fönsterrutor. I dag har det niohundra. Jag har räknat!'],
                       ['danskkung', 'Trehundra rutor ska kittas om och hela Strøget ska sopas innan det blir tal om någon bal med min dotter. Hon står i fönstret och suckar, och det drar! Nå?'],
                       ['conny', '(Håller för luren:) Lasse! Va säjer ja?!']], phone);
                return true;
            case 'lejon0': case 'lejon1':
                c.seq(id === 'lejon0' ? [['lasse', 'Lejonet gäspar. Det har fler tänder än hela vår klass tillsammans.'], ['conny', 'Titta inte på dä, Lasse. Dä känner om man ä från Östergötland.']] : [['conny', 'Dä här lejonet tittar på mej som morsan tittar på en söndagsstek.'], ['hovmastare', 'Han heter Mekuria och har ätit middag. Stå bara inte mellan honom och Hans Majestät.']]);
                return true;
            case 'lulu': c.seq([['lasse', 'En pytteliten hund ligger på en sammetskudde vid tronens fot och ser mycket viktig ut.'], ['hovmastare', 'Lulu går före alla ministrar. Hon har aldrig behövt begära ordet.']]); return true;
            case 'hovdammsugare': {
                const M = window.Maskinservice, nr = M && M.nummer(c.gs, 'kejsaren');
                if (item) return false;
                if (nr) c.seq([['lasse', 'Dammsugaren är avstängd och har fått en adresslapp om skaftet: ”Karins Maskinservice, Linköping, Suède”.'], ['conny', 'Nummer ' + nr + '. Morsan kommer å bli så gla. Eller rädd.']]);
                else c.seq([['lasse', 'En dammsugare står och går för sig själv bakom pelaren. Någon har blivit bortkallad mitt i mattan.'],
                            ['conny', 'Hör du, Lasse? Den hackar. Dä ä kolborstera. Säj inget än, ja väntar på rätt tillfälle.'],
                            ['lasse', 'Det finns inget rätt tillfälle för det där, Conny.'],
                            ['conny', 'Dä finns alltid ett tillfälle. Dä gäller bara å ha orderblocket framme.']]);
                return true;
            }
            case 'flagga': c.say('lasse', 'Grönt, gult och rött, och i mitten ett lejon som bär ett kors. Juda lejon. Det riktiga ligger tre meter bort och snarkar.'); return true;
            case 'bord':
                if (!cooked) { c.say('lasse', 'Ett runt bord, dukat för två. Här ska Conny få sin kokta potatis, om jag bara kan förklara vad en potatis är.'); return true; }
                if (ate) { c.say('lasse', 'Grytan är uppäten. Conny skrapade kastrullen. Han ångrar det redan, han vet bara inte om det än.'); return true; }
                c.set('addisAte'); fx.ateT = this.t;
                // Mätt och modig tar Conny upp en beställning åt Karins Maskinservice. Kejsaren behåller värdigheten.
                const nr = window.Maskinservice ? window.Maskinservice.skrivUpp(c.gs, 'kejsaren') : 'tjugo';
                c.seq([['lasse', 'Conny... det blev inte potatis. Det blev böngryta. Med kryddor. Kocken var mycket stolt.'],
                       ['conny', 'Böner! Ja sa ju i Belgrad att böner ä opålitliga. Men en kejsare säjer man inte nej till. Ja tar en liten sked.'],
                       ['conny', 'Hm. Dä va ju... inte så farligt. Lite varmt. Gott, faktiskt! Ja tar resten.'],
                       ['berattare', 'Berbere Explosivo verkar inte genast. Den väntar. Den har tålamod. Den hade väntat i etthundra år på en östgötsk mage.'],
                       ['conny', 'Ers Majestät, en sak bara, när ja ändå har ordet. Dammsugarn som står å går bakom pelarn därborta. Den låter inte frisk. Dä ä kolborstera.'],
                       ['hovmastare', '(Viskar:) Man anmärker inte på Juda lejons hushåll, unge herre.'],
                       ['conny', 'Ja anmärker inte, ja tar upp beställning. Morsan min har Karins Maskinservice hemma i Linköping. Ho frågar alltid samma sak först: va gjorde Ers Majestät precis när den stanna?'],
                       ['kejsare', 'Jag regerade.'],
                       ['conny', 'Dä brukar inte va dä. Ja skriver upp Ers Majestät som nummer ' + nr + '. Skicka den, så ä den tillbaks te jul.'],
                       ['kejsare', 'En son som söker arbete åt sin mor i en främmande tronsal. Sådant ser jag gärna. Hovmästare, låt packa dammsugaren, och skriv adressen med tydliga bokstäver.'],
                       ['kejsare', 'Er vän har god aptit. Det gläder min kock. Medan han vilar: trädgården är som vackrast nu. En ung prinsessa av mitt hus vill gärna se pojken med skolatlasen.']]);
                return true;
            case 'conny_npc':
                if (item || verb === 'TITTA PÅ') return false;
                c.say('conny', !greeted ? 'Hur hälsar man på en kejsare, Lasse? Dä stod inte i läseboka.' : !phoned ? 'Dä ä nån i telefon. Till oss. I ETIOPIEN. Ja törs inte ens gissa.' : !cooked ? 'Kokt potatis, Lasse. Mild. Utan nånting. Köket ligger till vänster.' : !ate ? 'Dä luktar mat från bordet där borta. Blev dä potatis?' : c.has('selassie_amulett') ? 'Lasse! Dä rör sej i magen! Dunderböna! Vi måste upp i lufta NU!' : 'Gå ut i trädgårn du, ja sitter här å... känner efter. Dä kurrar lite. Säkert ingenting.');
                return true;
            case 'dorr_kok': if (!phoned) { c.say('hovmastare', 'Köket kan vänta, unge herre. Telefonen kan det inte.'); return true; } c.go('scene7_kok', 'tron'); return true;
            case 'dorr_tradgard':
                if (!ate) { c.say('hovmastare', 'Trädgården visas efter måltiden, unge herre. Hans Majestät håller på ordningen: först maten, sedan skönheten.'); return true; }
                if (c.has('selassie_amulett')) { this._depart(c); return true; }
                c.go('scene7_tradgard', 'tron'); return true;
            }
            return false;
        },
        update(dt, t) {
            const fx = this.fx; this.t = t;
            fx.lions.forEach((l, i) => { l.userData.head.rotation.z = Math.sin(t * 0.5 + i * 2) * 0.12; l.userData.head.rotation.y = Math.sin(t * 0.3 + i) * 0.3; l.userData.tail.rotation.y = 0.5 + Math.sin(t * 1.3 + i) * 0.4; });
            if (fx.lulu) fx.lulu.userData.tail.rotation.x = Math.sin(t * 12) * 0.5;
            const hot2 = window.GameState.getFlag('addisCooked') && !window.GameState.getFlag('addisAte');
            fx.stew.visible = window.GameState.getFlag('addisCooked');
            fx.stewSteam.forEach((p, i) => { const k = (t * 0.5 + i / 2) % 1; p.position.set(4.4, 1.15 + k * 1.0, -2.2); p.material.opacity = hot2 ? 0.5 * (1 - k) : 0; p.scale.setScalar(0.3 + k * 0.5); });
        },
        hotspots: {}
    });

    // ==================================================================
    // 2. PALATSKÖKET
    // ==================================================================
    makeScene({
        id: 'scene7_kok', fog: [0x2a1c10, 0.008], grade: GR(1.7, { bloom: 0.45 }),
        conny: false,
        starts: { default: [1080, 640, 'left'], tron: [1080, 640, 'left'] },
        ambience: 'hall',
        intro: [['lasse', 'Palatsköket. Lergrytor stora som tunnor, korgar med platta bröd och en kryddhylla som luktar ända ut i korridoren. Conny väntar i tronsalen. Jag ska bara be om kokt potatis. Hur svårt kan det vara?']],
        build(R, gs) {
            const fx = this.fx;
            const wall = canvasTexture(64, 64, (g, w, h) => { g.fillStyle = '#d8c49a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(120,90,50,' + Math.random() * 0.12 + ')'; g.fillRect(Math.random() * w, Math.random() * h, 6, 3); } }); wall.wrapS = wall.wrapT = T.RepeatWrapping;
            const ft = canvasTexture(64, 64, (g, w, h) => { g.fillStyle = '#9a6a48'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a4e34'; g.lineWidth = 2; g.strokeRect(0, 0, 32, 32); g.strokeRect(32, 32, 32, 32); }); ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set(24, 12);
            const room = V.interior(R, { floorTex: ft, floorRough: 0.8, wallTex: [wall, 10, 3], hemi: 0xfff0d8, key: 0xffe2b8, keyI: 0.8, hemiI: 0.8, cornice: 0x6a4a2a });
            // eldstaden med böngrytan
            const hearth = new T.Group(); box(hearth, 2.6, 0.5, 1.2, 0, 0.25, 0, mat(0x5a5048, 0.9)); box(hearth, 0.9, 0.3, 0.06, 0, 0.3, 0.61, glow(0xff7a2a));
            const pot = new T.Mesh(new T.LatheGeometry([[0.2, 0], [0.62, 0.2], [0.7, 0.6], [0.5, 0.95], [0.56, 1.0]].map(p => new T.Vector2(p[0], p[1])), 20), mat(0x3a2a22, 0.8, 0.1, { side: T.DoubleSide })); pot.position.y = 0.5; pot.castShadow = true; hearth.add(pot);
            fx.soup = cyl(hearth, 0.5, 0.5, 0.02, 0, 1.42, 0, mat(0x8a5a2a, 0.6), 20);
            hearth.position.set(-0.6, 0, -3.9); room.add(hearth);
            fx.fire = new T.PointLight(0xff8a3a, 1.0, 7); fx.fire.position.set(-0.6, 0.7, -2.9); room.add(fx.fire);
            hot(pot, 'gryta', 'Den stora lergrytan', -0.6, 'front', 595);
            fx.steam = [0, 1, 2].map(() => { const p = puff(0xffffff, 0.5, 0.3); room.add(p); return p; });
            // den heliga kryddhyllan
            const sh = new T.Group(); [0, 0.6, 1.2].forEach(y => box(sh, 2.4, 0.06, 0.4, 0, y, 0, mat(0x5a3a1c, 0.7)));
            for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { if (r === 1 && i === 3) continue; const t = cyl(sh, 0.1, 0.1, 0.26, -0.96 + i * 0.32, r * 0.6 + 0.16, 0, mat([0xd8a030, 0x7a4a2a, 0x3a6a3a, 0xc8642a, 0xe8d8a8][(i + r) % 5], 0.6), 10); }
            fx.tin = new T.Group(); cyl(fx.tin, 0.13, 0.13, 0.34, 0, 0.17, 0, mat(0xc8202a, 0.4, 0.3), 12); cyl(fx.tin, 0.135, 0.135, 0.04, 0, 0.36, 0, mat(0xd4af37, 0.3, 0.6), 12);
            painted(fx.tin, 0.2, 0.2, 0, 0.17, 0.132, (g, w, h) => { g.fillStyle = '#f2c200'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8202a'; g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w - 8, h * 0.7); g.lineTo(w / 2 + 6, h * 0.6); g.lineTo(w / 2, h - 6); g.lineTo(w / 2 - 6, h * 0.6); g.lineTo(8, h * 0.7); g.closePath(); g.fill(); }, { res: 64 });
            fx.tin.position.set(0, 0.63, 0.02); sh.add(fx.tin);
            sh.position.set(3.4, 1.5, -4.75); room.add(sh);
            if (gs.hasItem('berbere')) fx.tin.visible = false;
            const halo = glowSprite(0xffe9a0, 2.4, 0.3); halo.position.set(3.4, 2.3, -4.5); room.add(halo);
            hotBox(room, 2.5, 2.0, 0.5, 3.4, 2.3, -4.7, 'kryddhylla', 'Kockens heliga kryddhylla', 3.2, 'front', 590);
            // brödkorgar, grönsaker (ingen potatis)
            [[-4.6, 0xc8a050], [-3.6, 0x8a2a2a]].forEach(([x, col]) => { cyl(room, 0.5, 0.4, 0.5, x, 0.25, -3.9, mat(0xb08a4a, 0.9), 16); const lid = cone(room, 0.56, 0.6, x, 0.8, -3.9, mat(col, 0.9), 16); });
            hotBox(room, 2.2, 1.2, 1.0, -4.1, 0.6, -3.9, 'korgar', 'Flätade brödkorgar', -4.0, 'front', 595);
            const vt = new T.Group(); box(vt, 2.2, 0.1, 0.9, 0, 0.9, 0, mat(0xc8a878, 0.8)); [[-1, 0.35], [1, 0.35], [-1, -0.35], [1, -0.35]].forEach(([x, z]) => box(vt, 0.1, 0.9, 0.1, x, 0.45, z, mat(0x8a6a44, 0.8)));
            for (let i = 0; i < 6; i++) ball(vt, 0.09, -0.8 + i * 0.3, 1.0, (i % 2) * 0.2 - 0.1, mat([0xc8302a, 0x3f7a34, 0xe8b030, 0x8a3a8a][i % 4], 0.6)).castShadow = false;
            vt.position.set(6.2, 0, -3.5); room.add(vt);
            hotBox(room, 2.2, 0.5, 0.9, 6.2, 1.15, -3.5, 'gronsaker', 'Bordet med grönsaker', 6.0, 'front', 595);
            const door = box(room, 1.3, 2.6, 0.1, 7.9, 1.3, -4.98, mat(0x4a2a1a, 0.6)); hot(door, 'kok_ut', 'Dörren tillbaka till tronsalen', 7.2, 'right', 600);
            fx.kock = person(R, 'kock', KOCK, 1.0, 0, -2.6, -0.4, 1.05, { id: 'kock_npc', name: 'Palatskocken', walkX: px(2.0), walkY: 612, lookAt: 'left' });
            fx.hovm = person(R, 'hovmastare', HOVM, 4.6, 0, -2.4, -0.7, 1.0, { id: 'hovm_kok', name: 'Hovmästaren (tolkar)', walkX: px(3.8), walkY: 620, lookAt: 'right' });
            fx.poof = [0, 1, 2, 3, 4].map(() => { const p = puff(0xc8202a, 0.4, 0); room.add(p); return p; });
        },
        interact(c, id, verb, item) {
            const sc = this, fx = this.fx, act = ACT.includes(verb), cooked = c.flag('addisCooked');
            const finale = (how) => {
                c.set('addisCooked'); fx.poofT = sc.t; c.sfx('fuse_blow');
                c.seq([['hovmastare', how],
                       ['kock', 'Krigarna ska till Katanga! Krigarna behöver STYRKA! Jag ger dem det heligaste jag har!'],
                       ['berattare', 'Och innan Lasse hann säga "kokt potatis" en gång till hade kocken tagit en hel näve ur den röda burken på den heliga hyllan och släppt den i Connys böngryta.'],
                       ['lasse', 'Vad står det på burken?'],
                       ['hovmastare', '"Berbere Explosivo. Smälter armerat stål." Det är kockens egen blandning. Hans farfar använde den vid Adua, mot italienarna. Inte i maten. Mot italienarna.'],
                       ['kock', 'Grytan bärs in till den store flygaren! Han kommer att tacka mig!'],
                       ['lasse', 'Det tror jag inte. Men jag tar med mig en burk. Som bevis.']]);
            };
            const round2 = () => c.choose([
                ['Vifta framför munnen: "inte starkt"', () => finale('Unge herrn viftar framför munnen. Kocken säger: "Eld! Han vill att det ska brinna i munnen!"')],
                ['Viska på engelska: "not strong"', () => finale('Kocken kan ett engelskt ord av de där två. Han säger: "Strong! Yes! STRONG!"')],
                ['Gör tummen ner åt kryddhyllan', () => finale('Unge herrn pekar på den heliga hyllan. Kocken säger: "Han har valt! Han pekar på den översta burken!"')]
            ]);
            const round1 = () => c.choose([
                ['Rita en potatis i mjölet på bordet', () => c.seq([['lasse', 'Jag ritar en potatis i mjölet. Rund. Knölig. Med små ögon.'], ['hovmastare', 'Kocken säger: "En sten med ögon. Pojken vill ha sten. De är hårda, de där nordborna."'], ['lasse', 'Inte sten! Det ska vara MILT. Hur visar man milt?']], round2)],
                ['Hålla sig om magen och se lidande ut', () => c.seq([['lasse', 'Jag håller mig om magen och ser ut som Conny gjorde över Medelhavet.'], ['hovmastare', 'Kocken säger: "Hungrig! Den store flygaren är så hungrig att hans vän har ont!"'], ['lasse', 'Nej, nej. Inte mycket mat. MILD mat. Hur visar man milt?']], round2)],
                ['Säga "potato" mycket långsamt', () => c.seq([['lasse', 'Po. Tä. To. Kokt. Po-tä-to.'], ['hovmastare', 'Kocken säger att det låter som ett trumsolo. Han tycker om er, unge herre. Han förstår ingenting, men han tycker om er.'], ['lasse', 'Det ska i alla fall vara MILT. Hur visar man milt?']], round2)]
            ]);
            if (id === 'kock_npc' || id === 'hovm_kok') {
                if (verb === 'TITTA PÅ') { c.say('lasse', id === 'kock_npc' ? 'Palatskocken. Två meter i kockmössan, mustasch som ett cykelstyre och en slev som han bär som ett svärd.' : 'Hovmästaren har följt med som tolk. Han översätter allt jag säger, ord för ord. Det är det som är problemet.'); return true; }
                if (cooked) { c.say(id === 'kock_npc' ? 'kock' : 'hovmastare', id === 'kock_npc' ? 'STYRKA! Säg till den store flygaren att han ska äta allt. Även botten!' : 'Grytan är redan på väg in, unge herre. Jag har sett den där burken öppnas två gånger i mitt liv. Båda gångerna bytte vi tapeter.'); return true; }
                if (item === 'skogaholms_messmor') { c.seq([['lasse', 'Titta! Så här mild mat äter vi hemma. Bröd med messmör.'], ['kock', '(Smakar. Ser bedrövad ut.)'], ['hovmastare', 'Kocken frågar om ert land är mycket fattigt. Han vill hjälpa. Han säger att han har något som ger styrka.'], ['lasse', 'Nej! Vänta! Jag ska förklara!']], round1); return true; }
                if (item) { c.say('hovmastare', 'Kocken tackar, men han lagar bara det han själv har burit hem från marknaden.'); return true; }
                c.seq([['lasse', 'God dag! Min vän i tronsalen har ont i magen. Han behöver mild, kokt potatis. Ingenting annat. Potatis.'],
                       ['hovmastare', '(Översätter.) Kocken frågar vad en potatis är.'],
                       ['lasse', 'Vad en potatis ÄR? Det är... man gräver upp den. Den är rund. Hur ska jag förklara det här?']], round1);
                return true;
            }
            if (id === 'kryddhylla') {
                if (!cooked) { c.seq([['lasse', 'En hylla med kryddburkar i alla färger. Den röda i mitten har en egen gloria, verkar det som.'], ['hovmastare', 'Rör inte hyllan, unge herre. Kocken har ärvt den. Den röda burken öppnas bara vid krig och kröningar.']]); return true; }
                if (c.has('berbere')) { c.say('lasse', 'Jag har redan en burk. En räcker. En räcker till hela Östergötland.'); return true; }
                if (!act) { c.say('lasse', 'På den röda burken sitter en etikett med en gul blixt. "Berbere Explosivo. Smälter armerat stål."'); return true; }
                c.give('berbere'); c.sfx('pickup'); fx.tin.visible = false;
                c.seq([['lasse', 'Jag tar med mig burken. Kocken nickar som om jag hade bett om hans välsignelse.'], ['kock', 'Åt krigarnas mödrar! Så att de vet vad deras söner har ätit!']]);
                return true;
            }
            if (id === 'gryta') { c.say('lasse', cooked ? 'Den stora grytan bubblar vidare. Ångan är röd. Jag visste inte att ånga kunde vara röd.' : 'Bönor, lök och något som luktar gott. Det här hade faktiskt kunnat gå bra, om jag bara hade fått honom att låta det vara.'); return true; }
            if (id === 'korgar') { c.say('lasse', 'Stora flätade korgar med platta, mjuka bröd som ser ut som pannkakor med hål i. Ingen potatis.'); return true; }
            if (id === 'gronsaker') { c.say('lasse', 'Tomater, paprika, lök och något lila. Jag letar igenom hela bordet. Det finns inte en enda potatis i hela Etiopien.'); return true; }
            if (id === 'kok_ut') { if (!cooked) { c.say('lasse', 'Jag kan inte gå tillbaka till Conny tomhänt. Han litar på mig. Kokt potatis, Lasse, sa han.'); return true; } c.go('scene4_addis', 'kok'); return true; }
            return false;
        },
        update(dt, t) {
            const fx = this.fx; this.t = t;
            fx.steam.forEach((p, i) => { const k = (t * 0.3 + i / 3) % 1; p.position.set(-0.6 + Math.sin(t + i * 2) * 0.2, 1.6 + k * 1.6, -3.8); p.material.opacity = 0.35 * (1 - k); p.scale.setScalar(0.4 + k * 0.8); p.material.color.setHex(window.GameState.getFlag('addisCooked') ? 0xff6a4a : 0xffffff); });
            fx.fire.intensity = 0.9 + Math.sin(t * 11) * 0.15 + Math.sin(t * 23) * 0.08;
            if (fx.poofT !== undefined) fx.poof.forEach((p, i) => { const k = Math.max(0, Math.min(1, (t - fx.poofT - i * 0.08) / 1.4)); p.position.set(-0.6 + Math.cos(i * 1.3) * k * 1.2, 1.5 + k * 1.6, -3.8 + Math.sin(i * 1.3) * k * 0.5); p.material.opacity = k > 0 && k < 1 ? 0.8 * (1 - k) : 0; p.scale.setScalar(0.4 + k * 1.6); });
        },
        hotspots: {}
    });

    // ==================================================================
    // 3. TRÄDGÅRDEN I SKYMNINGEN
    // ==================================================================
    makeScene({
        id: 'scene7_tradgard', fog: [0x4a2a3a, 0.01], grade: GR(1.75, { bloom: 0.75, bloomThreshold: 0.8, highTint: [1.16, 1.0, 0.84] }),
        conny: false,
        cam25: { dist: 10, height: 2.0, lookY: 2.0 }, pan: [-3.6, 3.6],
        starts: { default: [240, 640, 'right'], tron: [240, 640, 'right'] },
        ambience: 'garden',
        intro: [['berattare', 'Ute i palatsträdgården gick solen ner bakom eukalyptusträden. Jakarandorna stod lila, fontänen porlade, och på en bänk satt en ung prinsessa av kejsarhuset med en bok i knät.'], ['lasse', 'Jag har sot i ansiktet, ajvar på skjortan och har inte sovit sedan i måndags. Det här kommer att gå jättebra.']],
        build(R, gs) {
            const room = R.roomGroup, fx = this.fx;
            room.add(skyDome([[0, '#2a2460'], [0.3, '#6a3a7a'], [0.42, '#d86a5a'], [0.49, '#ffb070'], [0.5, '#ffd8a0'], [0.51, '#3a4a34'], [1, '#2a3424']])); room.add(stars(60, 85));
            room.add(new T.HemisphereLight(0xffc8a8, 0x3a4a30, 0.85));
            const sun = new T.DirectionalLight(0xffa860, 0.9); sun.position.set(6, 3, -8); room.add(sun);
            const key = new T.DirectionalLight(0xffd8c0, 0.5); key.position.set(-4, 8, 6); key.castShadow = true; key.shadow.camera.left = -12; key.shadow.camera.right = 12; key.shadow.camera.top = 9; key.shadow.camera.bottom = -6; room.add(key);
            const ss = glowSprite(0xffb060, 26, 0.9); ss.position.set(20, 4, -70); room.add(ss);
            const lawn = new T.Mesh(new T.PlaneGeometry(50, 22), mat(0x4a7a3a, 0.95)); lawn.rotation.x = -Math.PI / 2; lawn.position.z = -3; lawn.receiveShadow = true; room.add(lawn);
            const path = new T.Mesh(new T.PlaneGeometry(26, 1.8), mat(0xc8b898, 0.9)); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.012, 0.5); path.receiveShadow = true; room.add(path);
            // palatsets vägg med bågar, till vänster
            const pw = new T.Group(); box(pw, 9, 6.5, 1.5, 0, 3.25, 0, mat(0xe8dcc0, 0.9)); box(pw, 9.4, 0.4, 1.9, 0, 6.6, 0, mat(0xd4c498, 0.8));
            for (let i = 0; i < 4; i++) { box(pw, 1.3, 3.0, 0.1, -3.2 + i * 2.1, 1.9, 0.76, glow(0xffd08a)).castShadow = false; const a = cyl(pw, 0.65, 0.65, 0.1, -3.2 + i * 2.1, 3.4, 0.76, glow(0xffd08a), 16); a.rotation.x = Math.PI / 2; a.castShadow = false; }
            pw.position.set(-8.4, 0, -7.6); pw.rotation.y = 0.25; room.add(pw);
            const dback = box(room, 1.4, 2.6, 0.12, -9.4, 1.3, -1.0, mat(0x4a2a1a, 0.6)); dback.rotation.y = 0.9;
            hot(dback, 'in_igen', 'Dörren tillbaka in i palatset', -8.4, 'left', 620);
            // jakarandor, eukalyptus, cypresser
            tree(room, 'leaf', -3.4, -6.4, 6.5, 0x8a6ab8); tree(room, 'leaf', 6.8, -5.6, 6.0, 0x9a70c8); tree(room, 'leaf', 1.6, -9.5, 7.5, 0x7a5aa8);
            [[-11, -9], [10.5, -8.5], [12.5, -4]].forEach(([x, z]) => tree(room, 'birch', x, z, 8, 0x6a9a6a));
            [[-1.2, -5.8], [4.2, -6.8], [9, -3]].forEach(([x, z]) => bush(room, x, z, 0.8, 0x3a6a34, 0xe86a8a));
            fx.petals = []; for (let i = 0; i < 18; i++) { const p = new T.Mesh(new T.CircleGeometry(0.05, 5), new T.MeshBasicMaterial({ color: 0xb89ae0, side: T.DoubleSide, transparent: true, opacity: 0.9 })); p.userData = { x: -5 + Math.random() * 14, z: -6 + Math.random() * 5, ph: Math.random() }; room.add(p); fx.petals.push(p); }
            // fontänen
            const fo = new T.Group(), st = mat(0xd8d0bc, 0.8);
            cyl(fo, 1.5, 1.6, 0.4, 0, 0.2, 0, st, 28); fx.water = new T.Mesh(new T.CircleGeometry(1.36, 28), mat(0x6a8ab0, 0.1, 0.4, { emissive: 0x4a2a3a, emissiveIntensity: 0.5 })); fx.water.rotation.x = -Math.PI / 2; fx.water.position.y = 0.42; fo.add(fx.water);
            cyl(fo, 0.18, 0.28, 1.1, 0, 0.9, 0, st, 12); cyl(fo, 0.6, 0.2, 0.14, 0, 1.5, 0, st, 20);
            const fl = makeLion(); fl.scale.setScalar(0.42); fl.position.set(0, 1.56, 0); fl.traverse(o => { if (o.isMesh) o.material = st; }); fo.add(fl);
            fx.jets = [0, 1, 2, 3, 4, 5].map(i => { const j = cyl(fo, 0.015, 0.03, 0.7, Math.cos(i) * 0.75, 1.2, Math.sin(i) * 0.75, mat(0xdfefff, 0.1, 0.1, { transparent: true, opacity: 0.5 }), 5); j.castShadow = false; return j; });
            fo.position.set(1.6, 0, -3.6); room.add(fo);
            hotBox(room, 3.2, 2.2, 3.2, 1.6, 1.1, -3.6, 'fontan', 'Fontänen med ett lejon av sten', 1.0, 'front', 600);
            // lyktor
            [-4.6, 7.4].forEach(x => { cyl(room, 0.04, 0.05, 2.2, x, 1.1, -1.6, mat(0x2a2420, 0.6), 6); const l = ball(room, 0.16, x, 2.3, -1.6, glow(0xffc870)); l.castShadow = false; const pl = new T.PointLight(0xffc070, 0.9, 7); pl.position.set(x, 2.2, -1.3); room.add(pl); });
            // bänken och prinsessan
            const bn = new T.Group(); box(bn, 1.9, 0.1, 0.55, 0, 0.5, 0, st); box(bn, 1.9, 0.6, 0.1, 0, 0.85, -0.24, st); [-0.8, 0.8].forEach(x => box(bn, 0.14, 0.5, 0.5, x, 0.25, 0, st));
            bn.position.set(5.0, 0, -2.4); bn.rotation.y = -0.25; room.add(bn);
            fx.pr = seated(R, 'prinsessa', PRINSESSA, 4.9, 0.55, -2.3, -0.3, 1.0, { id: 'prinsessa_npc', name: 'Den unga prinsessan', walkX: px(3.8), walkY: 615, lookAt: 'right' });
            const book = box(room, 0.3, 0.04, 0.22, 5.35, 0.62, -2.2, mat(0x7a1c22, 0.7));
            // hovmästaren på hörbart avstånd
            fx.hovm = person(R, 'hovmastare', HOVM, 7.6, 0, -3.2, -0.9, 1.0, { id: 'hovm_tr', name: 'Hovmästaren (på hörbart avstånd)', walkX: px(6.6), walkY: 620, lookAt: 'right' });
            fx.amulet = glowSprite(0xffd870, 1.2, 0); room.add(fx.amulet);
            fx.hearts = [0, 1, 2].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: canvasTexture(64, 64, (g) => { g.fillStyle = '#ff8aa0'; g.font = '50px serif'; g.textAlign = 'center'; g.fillText('♥', 32, 48); }), transparent: true, opacity: 0, depthWrite: false })); s.scale.set(0.4, 0.4, 1); room.add(s); return s; });
        },
        interact(c, id, verb, item) {
            const sc = this, fx = this.fx, act = ACT.includes(verb), got = c.has('selassie_amulett');
            const amulet = (extra) => {
                c.give('selassie_amulett'); c.set('addisAmulet'); fx.amT = sc.t; c.sfx('romantic_crescendo');
                c.seq((extra || []).concat([
                    ['hovmastare', 'Hennes Höghet förstod inte orden, unge herre. Men hon säger att hon förstod sjön.'],
                    ['berattare', 'Rörd till tårar lossade prinsessan en tung guldamulett från sin egen hals och hängde den om Lasses, över sotfläckarna och ajvarn.'],
                    ['prinsessa', 'Konjo. (Hon lägger handen över amuletten och säger något mer, långsamt, som om hon ville att han skulle komma ihåg ljudet.)', { blip: true }],
                    ['hovmastare', 'Hennes Höghet säger: "Skriv till mig." Och så säger hon en adress. Jag skriver upp den åt er, unge herre. Det verkar gå fortare så.'],
                    ['lasse', 'Jag ska skriva. Varje vecka. Jag har Ba plus i svenska.']]));
            };
            const compliment = () => c.choose([
                ['"Dina ögon ä vackrare än sjön Roxen en sommarmorron."', () => amulet([['lasse', 'Ja förstår inte ett ord av va du säjer. Men dina ögon ä vackrare än sjön Roxen en sommarmorron, när dimma lättar å hägrarna står i vassen.']])],
                ['"Dina ögon ä vackrare än Stångån i november."', () => c.seq([['lasse', 'Dina ögon ä vackrare än Stångån i november.'], ['hovmastare', 'Hennes Höghet undrar om Stångån är en flod eller en sjukdom.'], ['lasse', 'Nej, nej. Jag menar något större. Något blankare.']], compliment)],
                ['"Dina ögon ä vackrare än Kinda kanal vid slussarna."', () => c.seq([['lasse', 'Dina ögon ä vackrare än Kinda kanal ve slussera i Hovetorp.'], ['hovmastare', 'Hennes Höghet frågar vad en sluss är. Jag har förklarat att det är en sorts trappa för båtar. Hon ser inte smickrad ut.'], ['lasse', 'Vänta. Jag har en bättre.']], compliment)]
            ]);
            if (id === 'prinsessa_npc') {
                if (verb === 'TITTA PÅ') { c.say('lasse', 'Hon har vit klänning med en bård i guld, och hon tittar på mig som om jag vore en mycket ovanlig fågel. Jag har glömt hur man andas.'); return true; }
                if (item === 'lerhjarta_dagis') {
                    if (c.flag('gaveClayHeart')) { c.say('lasse', 'Hon har redan hjärtat.'); return true; }
                    c.take('lerhjarta_dagis'); c.set('gaveClayHeart'); fx.heartT = sc.t;
                    const lines = [['lasse', 'Jag har ingenting fint att ge. Bara det här. Jag gjorde det i lekskolan, av lera. Det är skevt.'],
                                   ['prinsessa', '(Hon tar lerhjärtat i båda händerna, som om det kunde gå sönder av en blick.)', { blip: true }],
                                   ['hovmastare', 'Hennes Höghet säger att hon har fått smycken av tre kungar. Men ingen av dem hade gjort dem själv.']];
                    if (got) c.seq(lines); else amulet(lines.concat([['lasse', 'Å dina ögon ä vackrare än sjön Roxen en sommarmorron. Dä ville ja ha sagt.']]));
                    return true;
                }
                if (item === 'selassie_amulett') { c.say('hovmastare', 'Hennes Höghet säger att en gåva inte lämnas tillbaka. Den bärs.'); return true; }
                if (item) { c.say('hovmastare', 'Hennes Höghet tackar, men undrar om unge herrn möjligen har något som han har gjort själv.'); return true; }
                if (got) { c.seq([['prinsessa', '(Hon ler och pekar upp mot himlen, där den första stjärnan har tänts.)', { blip: true }], ['hovmastare', 'Hennes Höghet säger att samma stjärna syns från Linköping. Hon har frågat mig var det ligger. Jag har sagt: norrut.']]); return true; }
                c.seq([['prinsessa', 'Selam. (Hon säger något mer på amhariska, mjukt och smäktande, som regn mot ett plåttak.)', { blip: true }],
                       ['lasse', 'Jag förstår ingenting. Jag rodnar så att det syns genom sotet. Säg något, Lasse. Säg något vackert. På det språk du kan bäst.']], compliment);
                return true;
            }
            if (id === 'hovm_tr') { c.say('hovmastare', got ? 'Adressen ligger i er bröstficka, unge herre. Tappa den inte över Kongo.' : 'Jag står här och ser åt ett annat håll, unge herre. Det är mitt yrke.'); return true; }
            if (id === 'fontan') { c.say('lasse', 'Ett stenlejon som sprutar vatten. Runt kanten har lila blommor från träden lagt sig som konfetti.'); return true; }
            if (id === 'in_igen') {
                if (!got) { c.say('lasse', 'Gå in igen? Hon tittar ju på mig. Jag kan inte gå förrän jag har sagt något. Vad som helst.'); return true; }
                c.go('scene4_addis', 'tradgard'); return true;
            }
            return false;
        },
        update(dt, t) {
            const fx = this.fx; this.t = t;
            fx.petals.forEach(p => { const k = (t * 0.08 + p.userData.ph) % 1; p.position.set(p.userData.x + Math.sin(t * 0.7 + p.userData.ph * 9) * 0.6, 5.5 * (1 - k), p.userData.z); p.rotation.set(t * 2 + p.userData.ph, t, 0); });
            fx.jets.forEach((j, i) => { j.scale.y = 1 + Math.sin(t * 5 + i) * 0.12; });
            fx.water.material.emissiveIntensity = 0.45 + Math.sin(t * 2.2) * 0.1;
            if (fx.amT !== undefined && window.Renderer.lasseActor) { const p = window.Renderer.lasseActor.group.position, k = Math.min(1, (t - fx.amT) / 3); fx.amulet.position.set(p.x, 1.25, p.z + 0.25); fx.amulet.material.opacity = 0.9 * Math.sin(k * Math.PI) + (k >= 1 ? 0.25 + Math.sin(t * 3) * 0.1 : 0); }
            if (fx.heartT !== undefined) fx.hearts.forEach((h, i) => { const k = ((t - fx.heartT) * 0.4 + i / 3) % 1; h.position.set(4.9 + Math.sin(t * 2 + i * 2) * 0.3, 1.6 + k * 1.4, -2.2); h.material.opacity = (t - fx.heartT) < 9 ? 0.9 * (1 - k) : 0; });
        },
        hotspots: {}
    });
})();
