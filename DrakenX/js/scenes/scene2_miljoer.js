/**
 * ============================================================================
 * DRAKEN X — SCEN 2: EXTRA MILJÖER (första utkast, utan pussel)
 *   scene2_shell     Shell-macken vid rondellen (natt)
 *   scene2_centrum   Stora Torget i centrala Linköping (natt)
 *   scene2_verkstad  Bultens verkstad (interiör)
 *
 * Alla tre är utkast för miljö och stämning. Hotspots har tittatexter, men
 * inga föremål eller flaggor förändras – de krokar som kan bli pussel står
 * i listan HOOKS längst ner i varje scen.
 * Utgångar: gate <-> shell <-> verkstad, centrum <-> shell, centrum <-> gate.
 * ============================================================================
 */
(function () {
    'use strict';
    const T = THREE;

    const { mat, glow, px, put, box, cyl, ball, canvasTexture, sign, windowLit, makeCar, lampPost, hot, hotBox, person, seated, puff, makeScene, goTo } = window.SceneKit;

    const BULTEN_STYLE = { jacketColor: 0x1a1a1c, shirtColor: 0xf0f0e6, pantsColor: 0x2a3a5c, hairColor: 0x15110d, pompadour: true, shoulderScale: 1.18 };

    /** Bulten finns vid macken före jakten och gömmer sig i verkstaden efter den. Samma samtal på båda ställena. */
    function talkBulten(c, verb, item) {
        const lend = (lines) => {
            c.give('kofot'); c.sfx('pickup');
            c.seq(lines.concat([
                ['bulten', 'Hon heter Lilla Märta. Smidd i Eskilstuna nittonhundratrettiåtta. Ni får LÅNA henne. Ställ henne vid stängslet när ni ä klara, så hämtar ja henne.'],
                ['conny', 'Vi ska va rädda om henne, Bulten. Hon ska bara lyfta på ett galler.']
            ]));
        };
        if (verb === 'ANVÄND' && item === 'bulten_skamfoto') {
            if (c.has('kofot') || c.flag('fenceUnlocked')) { c.seq([['bulten', 'Stoppa undan den där bilden! Ni har ju redan fått va ni ville ha!'], ['lasse', 'Vi ville bara se om du fortfarande rodnar.']]); return true; }
            if (!c.flag('grilleSeen')) { c.seq([['bulten', 'VAR har ni fått tag på den där?! Dä va morsans födelsedag å förklät va hennes idé!'], ['lasse', 'Lugn, Bulten. Vi sparar den tills vi behöver något.']]); return true; }
            c.set('kofotByPhoto');
            lend([['lasse', 'Bulten. Vi behöver låna din kofot. Och innan du svarar: titta på det här fotot.'],
                  ['bulten', 'Förklät. Saftglaset. Sugröret. ... Ta kofoten. Ta va ni vill. Men den där bilden stannar mellan oss tre å Vår Herre.']]);
            return true;
        }
        if (verb === 'ANVÄND' && item) { c.say('bulten', 'Va ska ja mä den till? Ja ä raggare, inte pantbank.'); return true; }
        if (verb === 'TITTA PÅ') { c.say('lasse', 'Bulten. Linköpings raggarkung, en och nittio lång, brylkräm för en hel folkskola och ett hjärta av guld som han gör allt för att dölja.'); return true; }
        if (c.flag('fenceUnlocked')) { c.say('bulten', 'Ni fick upp gallret? Då ä vi kvitt. Lycka till, grabbar. Å kör försiktit, va ni nu ska köra.'); return true; }
        if (c.has('kofot')) { c.say('bulten', 'Stå inte här å häng! Lilla Märta vill ha nåt å bända i.'); return true; }
        if (!c.flag('grilleSeen')) {
            if (c.flag('bultenTriggered')) c.seq([['bulten', 'Ja skaka av mej Grym vid Tinnerbäcken. Han cirklar runt Stora Torget å letar. Kusten ä klar vid grinden, grabbar!'], ['conny', 'Du ä en konstnär, Bulten.']]);
            else c.seq([['bulten', 'Tjena, grabbar! Ja står å värmer V8:an tills ni ger signal vid gatlyktan. Sen ska Grym få se va fyrtiåttatusen tvåhundra poäng på Space Shot gör mä en mans reflexer!'], ['lasse', 'Är det ditt rekord på flippern?'], ['bulten', 'Sen femtinie. Den som slår dä får låna va han vill av mej. Dä har ingen gjort.']]);
            c.set('bultenChallenge');
            return true;
        }
        if (c.flag('flipperRecord')) {
            lend([['lasse', 'Bulten, gallret vid schaktet har rostat fast. Vi behöver låna en kofot.'],
                  ['bulten', 'Ja hörde klockerna på flippern ända hit. Femtientusen trehundra. Mitt rekord, borta på en natt. ... En man ska stå för sitt ord.']]);
            return true;
        }
        c.set('bultenChallenge');
        c.seq([['lasse', 'Bulten, gallret vid schaktet har rostat fast. Vi behöver låna en kofot.'],
               ['bulten', 'Min kofot? Lilla Märta? Henne lånar ja inte ut till snorvalpar som knappt slutat mä mjölktänder.'],
               ['bulten', 'Men ja ä en rättvis man. Den som slår mitt rekord på Space Shot borta vid macken, fyrtiåttatusen tvåhundra, han får låna va han vill.'],
               ['conny', 'Lasse. Ja behöver en tioöring.']]);
        return true;
    }

    /** Space Shot: tre val i rätt ordning (Bultens lapp på kylskåpet i verkstaden). */
    function playFlipper(c, scene) {
        const TARGETS = ['Månrampen', 'Saturnus ringar', 'Raketen'];
        const fail = (line) => {
            c.sfx('fuse_blow');
            c.seq([['conny', line], ['lasse', 'Kulan försvann i avloppet. Men hör: maskinen spottar ut tioöringen igen. Stures hemmalagning med ståltråd.'],
                   ['conny', c.flag('flipperClue') ? 'Va stod dä på Bultens lapp nu igen? Månen, ringarna, raketen?' : 'Dä finns en ordning på målen. Bulten kan den. Han har säkert skrivit upp den nånstans i verkstan.']]);
        };
        const win = () => {
            c.take('tiooring'); c.set('flipperRecord'); c.sfx('fanfare');
            if (scene.fx.score) scene.fx.score.material.map = scene.fx.scoreNew;
            const lines = [['conny', 'RAKETEN! Femtientusen trehundra! Nytt rekord! Klockerna går som i domkyrka på påskdan!'],
                           ['sture', '(Inifrån kiosken:) Vem i hela fridens namn... Femtientusen? Dä får ja skriva upp på tavla. Sen somnar ja om.']];
            if (!c.flag('bultenTriggered')) lines.push(['bulten', 'Mitt rekord! Fyrtiåttatusen tvåhundra sen femtinie, borta på en natt! ... En man ska stå för sitt ord, Conny. Du har en tjänst innestående.']);
            lines.push(['lasse', 'Med de där händerna kan du flyga vad som helst, Conny.'], ['conny', 'Dä ä precis va ja har sagt hela tin.']);
            c.seq(lines);
        };
        const round = (n) => {
            const order = [[1, 0, 2], [2, 1, 0], [0, 2, 1]][n];
            c.choose(order.map(i => [['Sikta på ', 'Nu: ', 'Sist: '][n] + TARGETS[i] + '!', () => {
                if (i !== n) return fail(['TILT! ' + TARGETS[i] + ' först ä som å börja mä efterrätten!', 'Nä! Fel mål! Lampera slocknar å kulan rinner ut!', 'Bom! Så nära! Den skulle ju ha gått i ' + TARGETS[2].toLowerCase() + '!'][n]);
                c.sfx('flipper_bell');
                if (n === 2) return win();
                c.say('conny', ['Pling! Månrampen! Tvåtusen å lamporna tänds!', 'Ringarna snurrar! Extraboll! Nu ä dä bara ett mål kvar!'][n], () => round(n + 1));
            }]));
        };
        c.sfx('coin');
        c.seq([['conny', 'Tioöringen i springan. Kulan upp. Flytta på dej, Lasse, nu ska en konstnär arbeta.'],
               ['lasse', c.flag('flipperClue') ? 'Kom ihåg Bultens lapp på kylskåpet. Det finns en ordning.' : 'Tre mål blinkar. Vilket tar man först?']], () => round(0));
    }

    // ==================================================================
    // 1. SHELL-MACKEN
    // ==================================================================
    makeScene({
        id: 'scene2_shell',
        fog: [0x0a0f18, 0.02],
        grade: { exposure: 3.1, bloom: 0.6, bloomThreshold: 0.85, vignette: 0.42, saturation: 1.12,
                 shadowTint: [0.82, 0.93, 1.22], highTint: [1.1, 1.0, 0.84] },
        starts: { default: [180, 640, 'right'], right: [1090, 640, 'left'], left: [180, 640, 'right'] },
        ambience: 'night',
        intro() {
            return window.GameState.getFlag('bultenTriggered')
                ? [['conny', 'Shell-macken. Tyst som i graven nu när Chevan ä borta. Bara flippern som står å blinkar för sej själv.'], ['lasse', 'Och två svarta däckspår rakt ut i rondellen. Bulten gömmer sig säkert i verkstaden.']]
                : [['conny', 'Där har vi henne. Shell-macken, nattöppet å kaffet ä kallt sen midsommar.'], ['lasse', 'Och där står Bulten och övervarvar Chevan så att pumparna dallrar.']];
        },
        build(R, gs) {
            const room = R.roomGroup;
            room.add(new T.AmbientLight(0x28364a, 0.55));
            const moon = new T.DirectionalLight(0x8ab4f8, 0.7);
            moon.position.set(-5, 11, 6); moon.castShadow = true;
            moon.shadow.camera.left = -12; moon.shadow.camera.right = 12; moon.shadow.camera.top = 9; moon.shadow.camera.bottom = -6;
            room.add(moon);

            // Underlag: asfalt och betongplatta under taket
            const N = this.natt = window.Nattgata.create(R, room);      // natten efter regnet: våt asfalt, speglingar, pölar
            const asph = new T.Mesh(new T.PlaneGeometry(40, 20), mat(0x1c2027, 0.5, 0.1));
            asph.rotation.x = -Math.PI / 2; asph.receiveShadow = true; asph.position.z = -2; room.add(asph);
            const slab = new T.Mesh(new T.PlaneGeometry(13.5, 5.6), mat(0x3b424b, 0.85));
            slab.rotation.x = -Math.PI / 2; slab.position.set(-0.2, 0.012, -1.1); slab.receiveShadow = true; room.add(slab);
            // målade linjer
            for (let i = -5; i <= 5; i++) box(room, 0.07, 0.01, 2.2, i * 1.2, 0.02, 3.4, mat(0xcfc7a8, 0.9));

            // Kioskbyggnad
            const kiosk = new T.Group();
            const wall = mat(0xd8d3c4, 0.9), red = mat(0xc8102e, 0.5), yellow = mat(0xffc72c, 0.5);
            box(kiosk, 5.4, 2.7, 2.6, 0, 1.35, 0, wall);
            box(kiosk, 5.6, 0.22, 2.8, 0, 2.8, 0, mat(0x6b2a22, 0.7));
            box(kiosk, 5.62, 0.2, 2.82, 0, 2.55, 0, red);
            box(kiosk, 5.62, 0.1, 2.82, 0, 2.38, 0, yellow);
            windowLit(kiosk, 1.5, 1.1, -1.7, 1.45, 1.32);
            windowLit(kiosk, 1.5, 1.1, 1.7, 1.45, 1.32, 0xffe3a8);
            // Dörr
            const door = box(kiosk, 0.95, 1.9, 0.08, 0, 0.98, 1.31, mat(0x7a2a24, 0.6));
            box(kiosk, 0.7, 1.0, 0.09, 0, 1.2, 1.32, glow(0xffd98a));
            sign(kiosk, 'NATTÖPPET', 1.9, 0.38, 0, 2.05, 1.34, { bg: '#10151c', fg: '#ffd86a', font: 40 });
            // Vittrade hyllor i fönstret: tidningar, cigarettpaket, läskflaskor
            [-1.7, 1.7].forEach((x, i) => {
                for (let k = 0; k < 5; k++) box(kiosk, 0.2, 0.28, 0.1, x - 0.5 + k * 0.25, 1.05, 1.28, mat([0xd23a2a, 0x2a6fb0, 0xe0b53a, 0x3a8a4a, 0xf0f0e6][(k + i) % 5], 0.6));
            });
            kiosk.position.set(2.7, 0, -4.6);
            room.add(kiosk);
            hot(box(room, 0.95, 1.9, 0.12, 2.7, 0.98, -3.27, mat(0x7a2a24, 0.6)), 'shell_kioskdorr', 'Kioskens dörr (nattöppet)', 2.7, 'front');
            hot(kiosk.children[0], 'shell_kiosk', 'Kioskbyggnaden', 1.0, 'front');

            // Flipperspel utanför kiosken (Connys älsklingsbål)
            const pin = new T.Group();
            box(pin, 0.9, 0.95, 1.5, 0, 0.48, 0, mat(0x233a63, 0.5, 0.2));
            const glass = box(pin, 0.86, 0.04, 1.4, 0, 1.02, 0, mat(0x9fe8ff, 0.2, 0.1, { emissive: 0x2a6a8a, emissiveIntensity: 0.6 }));
            glass.rotation.x = -0.28;
            box(pin, 0.9, 0.55, 0.08, 0, 1.45, -0.7, mat(0x233a63, 0.5));
            sign(pin, 'SPACE\nSHOT', 0.8, 0.45, 0, 1.45, -0.65, { bg: '#7a1030', fg: '#ffe38a', font: 62 });
            pin.position.set(5.2, 0, -3.2); pin.rotation.y = -0.4;
            room.add(pin);
            hot(pin.children[0], 'shell_flipper', 'Flipperspel "Space Shot"', 5.2, 'left');
            const scoreTex = (txt) => canvasTexture(256, 64, (g, w, h) => { g.fillStyle = '#12060a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffb02e'; g.font = 'bold 40px Courier New, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 2); });
            this.fx.scoreNew = scoreTex('REKORD 51 300 CON');
            this.fx.score = new T.Mesh(new T.PlaneGeometry(0.78, 0.18), new T.MeshBasicMaterial({ map: gs.getFlag('flipperRecord') ? this.fx.scoreNew : scoreTex('REKORD 48 200 BUL'), fog: false }));
            this.fx.score.position.set(0, 1.84, -0.65); pin.add(this.fx.score);
            const pinL = new T.PointLight(0xff5a8a, 0.7, 4); pinL.position.set(0, 1.5, 0.3); pin.add(pinL); this.fx.pinLight = pinL;

            // Tak (kapell) på fyra pelare
            const canopy = new T.Group();
            box(canopy, 9.2, 0.35, 4.0, 0, 3.9, 0, mat(0xf0e7cf, 0.6));
            box(canopy, 9.3, 0.24, 4.1, 0, 3.62, 0, red);
            box(canopy, 9.32, 0.12, 4.12, 0, 3.42, 0, yellow);
            [[-4.2, -1.7], [4.2, -1.7], [-4.2, 1.5], [4.2, 1.5]].forEach(([x, z]) => cyl(canopy, 0.15, 0.15, 3.6, x, 1.8, z, mat(0xe2ddd0, 0.7), 12));
            const lamps = [];
            [-3.2, 0, 3.2].forEach(x => {
                const l = new T.PointLight(0xfff0c8, 1.05, 10);
                l.position.set(x, 3.1, 0); canopy.add(l); lamps.push(l);
                box(canopy, 0.9, 0.06, 0.5, x, 3.2, 0, glow(0xfff8e0));
            });
            this.fx.canopyLights = lamps;
            canopy.position.set(-1.2, 0, -1.4);
            room.add(canopy);

            // Pumpöar med tre pumpar
            const pumpGroup = new T.Group();
            [-2.4, 0.6, 3.4].forEach((x, i) => {
                const p = new T.Group();
                box(p, 0.58, 1.55, 0.46, 0, 0.78, 0, mat(0xc8102e, 0.38, 0.1));
                box(p, 0.62, 0.34, 0.5, 0, 1.28, 0, mat(0xf3eedb, 0.5));
                box(p, 0.5, 0.2, 0.5, 0, 1.6, 0, mat(0xffc72c, 0.45));
                ball(p, 0.28, 0, 1.88, 0, mat(0xffd27a, 0.3, 0.05, { emissive: 0xaa7a1a, emissiveIntensity: 0.7 }));
                box(p, 0.06, 0.06, 0.42, 0.34, 0.95, 0, mat(0x111111, 0.6));  // slanghållare
                cyl(p, 0.03, 0.03, 0.55, 0.37, 0.62, 0.2, mat(0x0e0e0e, 0.8), 6);
                p.position.set(x, 0, 0);
                p.userData.idx = i;
                pumpGroup.add(p);
                hot(p.children[0], 'shell_pump' + i, 'Bensinpump', x - 1.2, 'front', 625);
            });
            pumpGroup.position.set(-1.2, 0, -1.0);
            room.add(pumpGroup);
            box(room, 8.0, 0.2, 0.9, -1.2, 0.1, -1.0, mat(0x4a525c, 0.85)); // pumpö

            // Hög Shell-skylt på stolpe
            const pole = new T.Group();
            cyl(pole, 0.1, 0.12, 6.2, 0, 3.1, 0, mat(0xdcdcdc, 0.4, 0.3), 12);
            const disc = new T.Mesh(new T.CylinderGeometry(1.0, 1.0, 0.16, 36), mat(0xffc72c, 0.4, 0.05, { emissive: 0x7a5a00, emissiveIntensity: 0.5 }));
            disc.rotation.x = Math.PI / 2; disc.position.set(0, 5.9, 0); pole.add(disc);
            const ring = new T.Mesh(new T.TorusGeometry(1.0, 0.1, 10, 36), mat(0xc8102e, 0.4));
            ring.position.set(0, 5.9, 0.08); pole.add(ring);
            sign(pole, 'SHELL', 1.5, 0.5, 0, 5.9, 0.1, { bg: '#ffc72c', fg: '#c8102e', border: false, font: 92 });
            sign(pole, 'BENSIN 0,69  ·  OLJA  ·  SERVICE', 2.4, 0.4, 0, 4.9, 0.06, { bg: '#10151c', fg: '#ffd86a', font: 30 });
            pole.position.set(-6.1, 0, -1.2);
            room.add(pole);
            hot(disc, 'shell_skylt', 'Skylten (lyser som en fyr)', -6.1, 'right');
            const glowL = new T.PointLight(0xffbb33, 1.1, 10); glowL.position.set(-5.4, 5.2, 0.2); room.add(glowL);

            // Oljeställ, däckstapel, luftslang
            const oil = new T.Group();
            box(oil, 1.4, 1.2, 0.6, 0, 0.6, 0, mat(0x30343a, 0.6, 0.2));
            for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++)
                cyl(oil, 0.1, 0.1, 0.32, -0.55 + c * 0.22, 0.2 + r * 0.38, 0.32, mat([0xffc72c, 0xc8102e, 0x1d4e89][r], 0.4, 0.3), 10);
            oil.position.set(-4.7, 0, -2.6); room.add(oil);
            hot(oil.children[0], 'shell_olja', 'Oljestället "Motorolja 20W"', -4.7, 'right');

            const tyres = new T.Group();
            for (let i = 0; i < 4; i++) {
                const ty = new T.Mesh(new T.TorusGeometry(0.34, 0.15, 12, 24), mat(0x111214, 0.92));
                ty.rotation.x = Math.PI / 2; ty.position.set(0, 0.16 + i * 0.3, 0);
                ty.castShadow = true; tyres.add(ty);
            }
            tyres.position.set(-6.0, 0, -2.4); room.add(tyres);
            hot(tyres.children[0], 'shell_dack', 'Däckstapel', -6.0, 'right');

            const air = new T.Group();
            box(air, 0.34, 1.3, 0.34, 0, 0.65, 0, mat(0x1d4e89, 0.4, 0.25));
            sign(air, 'LUFT', 0.3, 0.2, 0, 1.0, 0.18, { bg: '#fff2c4', fg: '#1d4e89', border: false });
            air.position.set(1.6, 0, 0.3);
            room.add(air);
            hot(air.children[0], 'shell_luft', 'Luftpump (gratis)', 1.6, 'front', 630);

            // Gatlykta och rondellens skylt bakom
            lampPost(room, -5.6, 0.6, 0xffd9a0, false, 4.0);

            // Bultens Cheva -57 vid verkstadsgaveln + Bulten
            if (!gs.getFlag('bultenTriggered')) {
                const cheva = makeCar({ body: 0x3a322c, top: 0xc42a2a, fins: true });
                cheva.position.set(5.4, 0, -0.9); cheva.rotation.y = Math.PI + 0.25; cheva.scale.setScalar(0.9);
                room.add(cheva);
                hot(cheva.children[0], 'shell_cheva', 'Bultens Cheva -57', 5.0, 'left');
                this.fx.cheva = cheva;
                const bulten = R.createCharacterMesh('bulten', BULTEN_STYLE);
                bulten.group.position.set(3.7, 0, 0.5); bulten.group.rotation.y = -0.9;
                R.actorsGroup.add(bulten.group);
                R.registerInteractive(bulten.hitbox, { id: 'shell_bulten', name: 'Bulten', walkX: px(3.0), walkY: 640, lookAt: 'right' });
                this.fx.bulten = bulten;
            } else {
                // Svarta däckspår där Chevan rivstartade
                [-0.35, 0.35].forEach(dz => { const tr = box(room, 4.6, 0.012, 0.16, 3.4, 0.022, -0.9 + dz, mat(0x08090b, 0.95)); tr.rotation.y = 0.22; tr.castShadow = false; });
            }

            // Verkstadsport (utgång höger) — Bultens verkstad
            const garage = new T.Group();
            box(garage, 3.6, 3.0, 2.2, 0, 1.5, 0, mat(0x59493c, 0.9));
            box(garage, 2.4, 2.2, 0.1, 0, 1.1, 1.12, mat(0x2d2a28, 0.6));
            for (let i = 0; i < 8; i++) box(garage, 2.36, 0.04, 0.12, 0, 0.2 + i * 0.27, 1.14, mat(0x1a1917, 0.7));
            sign(garage, 'BULTENS\nBIL & MOTOR', 2.5, 0.8, 0, 2.55, 1.15, { bg: '#1a1917', fg: '#ff4d2e', font: 54 });
            const gDoor = box(garage, 2.4, 2.2, 0.08, 0, 1.1, 1.17, mat(0x2d2a28, 0.6));
            garage.position.set(6.4, 0, -3.8); room.add(garage);
            hot(gDoor, 'shell_verkstad_dorr', 'Bultens verkstad', 5.9, 'right');

            // Vägvisare åt vänster (rondellen)
            const sg = new T.Group();
            cyl(sg, 0.05, 0.05, 2.2, 0, 1.1, 0, mat(0x666c74, 0.5, 0.4), 8);
            const arrow = sign(sg, '← RONDELLEN\nSAAB-GRINDEN', 1.6, 0.52, 0, 2.1, 0.04, { bg: '#1d4e89', fg: '#ffffff', font: 30 });
            sg.position.set(-6.4, 0, 0.7); room.add(sg);
            hot(arrow, 'shell_exit_gate', 'Vägen tillbaka till rondellen', -6.4, 'left', 640);
            // Skylt åt centrum
            const sg2 = new T.Group();
            cyl(sg2, 0.05, 0.05, 2.0, 0, 1.0, 0, mat(0x666c74, 0.5, 0.4), 8);
            const arrow2 = sign(sg2, 'LINKÖPING C →\nSTORA TORGET', 1.6, 0.52, 0, 1.9, 0.04, { bg: '#1d4e89', fg: '#ffffff', font: 28 });
            sg2.position.set(-4.7, 0, 0.9); room.add(sg2);
            hot(arrow2, 'shell_exit_centrum', 'Vägen in till centrum', -4.7, 'front', 640);

            // Natten efter regnet
            N.wet(asph); N.wet(slab, 0.5);
            [-3.2, 0, 3.2].forEach(x => { N.pool(x - 1.2, -1.4, 0xfff0c8, 2.4, 0.16); N.reflect(x - 1.2, 1.5, 0xfff0c8, { w: 1.5, len: 4.4, a: 0.3 }); });   // lysrören under taket
            N.lamp(-4.75, 3.95, 0.6, 0xffd9a0, { len: 4.8 });
            N.reflect(-6.1, -1.0, 0xffc72c, { w: 1.9, len: 6.4, a: 0.42 });                    // Shell-skylten
            N.reflect(-2.9, 0.3, 0xffd98a, { w: 1.4, len: 3.2, a: 0.22 }); N.reflect(0.5, 0.3, 0xffe3a8, { w: 1.4, len: 3.2, a: 0.22 });   // kioskens fönster
            [[2.6, 2.5, 1.7, 0.75, 0.2], [-4.2, 3.3, 1.3, 0.6, -0.3], [8.0, 2.8, 1.5, 0.7, 0.1], [-0.6, 4.1, 2.2, 0.7, 0], [-8.6, 1.6, 1.2, 0.55, 0.4], [5.6, 4.6, 1.0, 0.5, -0.2]].forEach(q => N.puddle(q[0], q[1], q[2], q[3], q[4]));
            N.mist([[-9, 1.2, -6.5, 9], [6, 1.0, -7.5, 11], [12, 1.4, -5.5, 8]]);
            if (this.fx.cheva) {
                // Chevan står och går på tomgång: krom, tända lyktor och avgaser som hänger kvar i nattluften
                N.chrome(this.fx.cheva); N.detail(this.fx.cheva, 'E 5757');
                N.headlights(this.fx.cheva, { len: 7 });
                N.exhaust(this.fx.cheva, { rate: 5, size: 0.28, grow: 1.5, life: 2.0, alpha: 0.3, back: 0.8 });
            }
        },
        update(dt, t) {
            if (this.fx.canopyLights) this.fx.canopyLights.forEach((l, i) => { l.intensity = 1.0 + Math.sin(t * 40 + i * 2.1) * (Math.sin(t * 0.7 + i) > 0.985 ? 0.5 : 0.015); });
            if (this.fx.cheva) this.fx.cheva.position.y = Math.sin(t * 38) * 0.006; // tomgång
            if (this.natt) this.natt.update(dt, t);
            if (this.fx.pinLight) { const k = Math.floor(t * 3) % 3; this.fx.pinLight.color.setHex([0xff5a8a, 0x5ac8ff, 0xffd24a][k]); this.fx.pinLight.intensity = 0.55 + 0.25 * Math.sin(t * 9); }
        },
        interact(c, id, verb, item) {
            if (id === 'shell_bulten') return talkBulten(c, verb, item);
            if (id === 'shell_flipper') {
                if (verb === 'TITTA PÅ') {
                    c.seq(c.flag('flipperRecord')
                        ? [['conny', 'Femtientusen trehundra. C-O-N. Dä står mitt namn på tavla nu, Lasse.'], ['lasse', 'Det får plats tre bokstäver. Tur att du inte heter Sven-Ingvar.']]
                        : [['conny', 'Space Shot! Rekordet ä Bultens: fyrtiåttatusen tvåhundra. Ja va uppe i fyrtisjutusen nie i somras, sen drog Sture ur sladden för han skulle dammsuga.'], ['lasse', 'Tre mål blinkar under glaset: Månrampen, Saturnus ringar och Raketen. En tioöring per kula.']]);
                    return true;
                }
                if (c.flag('flipperRecord')) { c.say('conny', 'Nä, Lasse. En mästare slutar på topp. Rekordet står.'); return true; }
                if (item && item !== 'tiooring') { c.say('conny', 'Den går inte i myntspringan. Ja har provat mä värre.'); return true; }
                if (!c.has('tiooring')) { c.seq([['conny', 'Ja har inga tioöringar, Lasse. Ja har en knapp, ett gem å en biobiljett från i maj.'], ['lasse', 'Det brukar ligga glömda växelmynt i telefonkiosker. Det finns en på Stora Torget.']]); return true; }
                playFlipper(c, this);
                return true;
            }
            if (id === 'shell_kioskdorr' && verb !== 'TITTA PÅ') {
                c.sfx('snore');
                c.seq([['lasse', 'Jag knackar försiktigt på rutan.'], ['sture', '(Mumlar i sömnen:) Sextinie öre litern... å korven ä slut... kom igen i morra...'], ['conny', 'Låt Sture sova. En man som somnar bland cigarettpaketen har förtjänat dä.']]);
                return true;
            }
            return false;
        },
        hotspots: {
            shell_kioskdorr: { look: ['lasse', 'Nattöppet säger skylten. Dörren är låst och innanför sover Sture bakom kassan med tidningen över ansiktet.'], other: ['conny', 'Jag knackar inte. En man som sover bland cigarettpaketen ska man respektera.'] },
            shell_kiosk: { look: ['conny', 'Här kan man köpa allt: tuggummi, bensin, tidningar och en sorts korv som varit varm sedan kriget.'] },
            shell_pump0: { look: ['lasse', 'Bensinpump. Skylten säger sextionio öre litern, vilket är rena rånet.'] },
            shell_pump1: { look: ['conny', 'Den här pumpen går bara på blyfri fantasi. Vi har ingen bil, Lasse.'] },
            shell_pump2: { look: ['lasse', 'Slangen är hoptejpad. Någon har försökt tanka sig själv.'] },
            shell_skylt: { look: ['conny', 'Man ser skylten från Norrköping. Det är meningen. Skeppsbrutna sjömän ska hitta hit.'] },
            shell_olja: { look: ['lasse', 'Motorolja i alla färger. En burk saknas, lagom för att bli en intressant ledtråd.'] },
            shell_dack: { look: ['conny', 'Fyra däck. Ett av dem har ett hål och ett rykte.'] },
            shell_luft: { look: ['lasse', 'Gratis luft. Det enda i Linköping som är gratis, kanske.'] },
            shell_cheva: { look: ['conny', 'Chevan står och gnolar på tomgång. Hon vill inte stå still. Bulten har fått henne att tro att hon är en tjur.'] },
            shell_verkstad_dorr: { exit: ['scene2_verkstad', 'left'] },
            shell_exit_gate: { exit: ['scene2_gate', 'right'] },
            shell_exit_centrum: { exit: ['scene2_centrum', 'left'] }
        }
    });

    // ==================================================================
    // 2. CENTRALA LINKÖPING — STORA TORGET
    // ==================================================================
    makeScene({
        id: 'scene2_centrum',
        fog: [0x0b1220, 0.015],
        grade: { exposure: 3.0, bloom: 0.65, bloomThreshold: 0.85, vignette: 0.42, saturation: 1.1,
                 shadowTint: [0.84, 0.94, 1.2], highTint: [1.1, 1.0, 0.84] },
        starts: { default: [180, 640, 'right'], left: [180, 640, 'right'], right: [1090, 640, 'left'] },
        ambience: 'night',
        intro: [
            { speaker: 'lasse', text: 'Stora Torget klockan tre på natten. Domkyrkan står där och ser missbelåten ut.' },
            { speaker: 'conny', text: 'Dä ä Folkungabrunnen som tittar. Den har sett alla fylletåg sen tjugosju. Å där står Korv-Olle, han stänger aldrig.' }
        ],
        build(R, gs) {
            const room = R.roomGroup;
            room.add(new T.AmbientLight(0x2a3a55, 0.6));
            const moon = new T.DirectionalLight(0x9ab8ff, 0.75);
            moon.position.set(-6, 12, 5); moon.castShadow = true;
            moon.shadow.camera.left = -13; moon.shadow.camera.right = 13; moon.shadow.camera.top = 10; moon.shadow.camera.bottom = -8;
            room.add(moon);

            const N = this.natt = window.Nattgata.create(R, room);      // natten efter regnet: våt kullersten, speglingar, pölar
            // Kullersten
            const cobble = canvasTexture(256, 256, (g, w, h) => {
                g.fillStyle = '#4a4d52'; g.fillRect(0, 0, w, h);
                for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
                    const l = 38 + Math.random() * 26;
                    g.fillStyle = 'hsl(' + (200 + Math.random() * 30) + ',6%,' + l + '%)';
                    g.beginPath(); g.ellipse(x * 16 + 8 + (y % 2) * 8, y * 16 + 8, 7, 6.5, 0, 0, 7); g.fill();
                }
            });
            cobble.wrapS = cobble.wrapT = T.RepeatWrapping; cobble.repeat.set(10, 6);
            const ground = new T.Mesh(new T.PlaneGeometry(44, 26), new T.MeshStandardMaterial({ map: cobble, roughness: 0.55, metalness: 0.05, bumpMap: cobble, bumpScale: 0.02 }));
            ground.rotation.x = -Math.PI / 2; ground.position.z = -4; ground.receiveShadow = true; room.add(ground);

            // Domkyrkan bakom (hög, upplyst västtorn med spira)
            const dom = new T.Group();
            const stone = mat(0xb9b3a4, 0.95), roofM = mat(0x3e5a52, 0.6, 0.2), dark = mat(0x4a463e, 0.9);
            box(dom, 9.5, 5.2, 3.6, 0, 2.6, 0, stone);                                   // långhus
            const roof = box(dom, 9.7, 0.4, 3.9, 0, 5.5, 0, roofM);
            put(dom, new T.Mesh(new T.CylinderGeometry(0.01, 2.3, 1.8, 4, 1), roofM), 0, 6.4, 0).rotation.y = Math.PI / 4;
            box(dom, 2.6, 8.8, 2.6, -4.6, 4.4, 0.9, stone);                              // västtorn
            box(dom, 2.9, 0.3, 2.9, -4.6, 8.9, 0.9, dark);
            const spire = put(dom, new T.Mesh(new T.ConeGeometry(1.55, 5.0, 4), roofM), -4.6, 11.5, 0.9);
            spire.rotation.y = Math.PI / 4;
            [[-4.6, 7.4], [-4.6, 5.0]].forEach(([x, y]) => windowLit(dom, 0.5, 1.1, x, y, 2.22, 0xffe2a0));
            for (let i = 0; i < 5; i++) windowLit(dom, 0.55, 1.7, -2.4 + i * 1.5, 2.7, 1.82, 0xffd480);
            const portal = box(dom, 1.3, 2.3, 0.2, -4.6, 1.15, 2.26, dark);
            box(dom, 0.9, 1.9, 0.22, -4.6, 0.95, 2.27, glow(0xffcf80));
            dom.position.set(1.0, 0, -11.5); dom.scale.setScalar(0.56); dom.position.z = -10.5;
            room.add(dom);
            const flood = new T.SpotLight(0xffe6b0, 2.4, 40, 0.8, 0.6);
            flood.position.set(-4, 1, -4); flood.target.position.set(-2.4, 6, -10.6);
            room.add(flood); room.add(flood.target);
            hot(dom.children[0], 'centrum_domkyrka', 'Linköpings domkyrka', 1.0, 'front', 600);

            // Hus längs sidorna: putsade stenhus från sekelskiftet, med sockel, gesimser, fönsteromfattningar,
            // brutet plåttak, takkupor och skorstenar. Klockan är tre på natten, så de flesta fönster är mörka.
            const mkHouse = (x, z, w, h, col, floors) => {
                const g = new T.Group(), wall = mat(col, 0.92), trim = mat(new T.Color(col).lerp(new T.Color(0xf2ead8), 0.6).getHex(), 0.9), plinth = mat(new T.Color(col).multiplyScalar(0.55).getHex(), 0.95), tin = mat(0x2b3238, 0.55, 0.35);
                const glass = new T.MeshStandardMaterial({ color: 0x0d1420, roughness: 0.1, metalness: 0.7, envMap: N.env, envMapIntensity: 1.3 });
                box(g, w, h, 3, 0, h / 2, 0, wall);
                box(g, w + 0.08, 0.6, 3.08, 0, 0.3, 0, plinth);                                    // sockel
                box(g, w + 0.34, 0.24, 3.34, 0, h - 0.02, 0, trim);                                // takgesims
                [-1, 1].forEach(sd => box(g, 0.3, h - 0.72, 0.08, sd * (w / 2 - 0.15), h / 2 + 0.24, 1.52, trim));   // hörnkedjor
                box(g, w + 0.1, 1.0, 2.7, 0, h + 0.6, -0.1, tin); box(g, w - 0.6, 0.25, 2.0, 0, h + 1.2, -0.1, tin);  // brutet tak
                const cols = Math.max(2, Math.floor(w / 1.6));
                for (let c = 0; c < cols; c += 2) { const dx = -w / 2 + (c + 0.5) * (w / cols); box(g, 0.8, 0.8, 0.5, dx, h + 0.55, 1.15, tin); box(g, 0.5, 0.5, 0.04, dx, h + 0.55, 1.41, glass); }   // takkupor
                [-0.3, 0.32].forEach(k => { box(g, 0.5, 1.3, 0.5, k * w, h + 1.6, -0.5, plinth); box(g, 0.6, 0.1, 0.6, k * w, h + 2.28, -0.5, tin); });   // skorstenar
                for (let f = 0; f < floors; f++) {
                    if (f > 0) box(g, w + 0.06, 0.1, 0.1, 0, 0.95 + f * 2.0, 1.52, trim);           // gördelgesims
                    for (let c = 0; c < cols; c++) {
                        const wx = -w / 2 + (c + 0.5) * (w / cols), wy = 1.8 + f * 2.0;
                        box(g, 0.96, 0.08, 0.14, wx, wy - 0.56, 1.54, trim); box(g, 1.0, 0.12, 0.1, wx, wy + 0.6, 1.53, trim);   // fönsterbänk och överstycke
                        if (Math.random() > 0.56 || f === 0) windowLit(g, 0.7, 1.0, wx, wy, 1.52, Math.random() > 0.5 ? 0xffd98a : 0xffeebd);
                        else windowLit(g, 0.7, 1.0, wx, wy, 1.52).children[0].material = glass;     // släckt: rutan speglar torget
                    }
                }
                g.position.set(x, 0, z);
                room.add(g);
                return g;
            };
            const left = mkHouse(-8.0, -7.5, 5.2, 7.2, 0xc7a67e, 3);
            const right = mkHouse(10.2, -7.0, 6.6, 6.4, 0x9fae9a, 3);
            mkHouse(-14.8, -8.8, 6.2, 8.6, 0xb98f7a, 4); mkHouse(17.4, -8.4, 6.4, 7.8, 0xc9b98a, 3);   // kvarteren fortsätter åt båda håll
            void left; void right;

            // Bio med neonmarkis (vänster hus)
            const bio = new T.Group();
            box(bio, 3.2, 0.9, 0.5, 0, 2.4, 0, mat(0x14181e, 0.5));
            sign(bio, 'B I O', 3.0, 0.7, 0, 2.4, 0.27, { bg: '#14181e', fg: '#ff4d6a', font: 78, border: '#ff4d6a' });
            const poster = (x, txt, col) => sign(bio, txt, 0.8, 1.15, x, 1.05, 0.12, { bg: col, fg: '#fff3c8', font: 36 });
            poster(-1.1, 'WESTERN\nIDAG', '#7a3a1a'); poster(0, 'ROCK\nNATT', '#1d2f6a'); poster(1.1, 'KOMEDI\n17.45', '#5a1a40');
            const bioL = new T.PointLight(0xff4d6a, 1.0, 7); bioL.position.set(0, 2.2, 1.2); bio.add(bioL);
            bio.position.set(-5.6, 0, -5.8); room.add(bio);
            hot(bio.children[0], 'centrum_bio', 'Biografen (kvällsföreställning slut)', -5.6, 'front');
            this.fx.bioLight = bioL;

            // Konditori med skylt
            const kond = new T.Group();
            box(kond, 3.6, 2.6, 0.4, 0, 1.3, 0, mat(0x7a5a46, 0.8));
            windowLit(kond, 2.6, 1.2, 0, 1.2, 0.22, 0xffcc88);
            sign(kond, 'KONDITORI', 2.4, 0.5, 0, 2.5, 0.25, { bg: '#2a1a14', fg: '#ffd27a', font: 52 });
            for (let i = 0; i < 6; i++) box(kond, 0.28, 0.2, 0.08, -0.9 + i * 0.36, 0.95, 0.22, mat([0xe8b0c0, 0xf4e2a0, 0xb5764a][i % 3], 0.7));
            kond.position.set(5.3, 0, -5.9); room.add(kond);
            hot(kond.children[0], 'centrum_konditori', 'Konditoriet (stängt, men det luktar kardemumma)', 5.3, 'front');

            // Folkungabrunnen (stiliserad)
            const fount = new T.Group();
            const bronze = mat(0x4a7a66, 0.45, 0.35), granite = mat(0x8c9096, 0.85);
            cyl(fount, 2.25, 2.35, 0.35, 0, 0.18, 0, granite, 40);
            cyl(fount, 2.0, 2.0, 0.55, 0, 0.5, 0, granite, 40);
            const water = new T.Mesh(new T.CircleGeometry(1.92, 40), mat(0x2d5b8a, 0.1, 0.4, { emissive: 0x0a2040, emissiveIntensity: 0.5, transparent: true, opacity: 0.9 }));
            water.rotation.x = -Math.PI / 2; water.position.y = 0.76; fount.add(water);
            cyl(fount, 0.45, 0.7, 1.3, 0, 1.2, 0, granite, 20);
            cyl(fount, 1.0, 0.4, 0.2, 0, 1.95, 0, granite, 24);
            // ryttare och springare (stiliserade)
            const horse = new T.Group();
            ball(horse, 0.42, 0, 0, 0, bronze).scale.set(1.6, 0.75, 0.8);
            cyl(horse, 0.1, 0.12, 0.7, 0.5, 0.35, 0.1, bronze, 8).rotation.z = -0.5;
            ball(horse, 0.22, 0.85, 0.55, 0.1, bronze);
            [[-0.4, 0.2], [-0.4, -0.2], [0.35, 0.2], [0.35, -0.2]].forEach(([x, z]) => cyl(horse, 0.07, 0.05, 0.6, x, -0.45, z, bronze, 6));
            cyl(horse, 0.14, 0.18, 0.55, 0, 0.55, 0, bronze, 8);
            ball(horse, 0.13, 0, 0.92, 0, bronze);
            horse.position.set(0, 2.55, 0); fount.add(horse);
            for (let i = 0; i < 6; i++) {
                const a = i / 6 * Math.PI * 2;
                const jet = cyl(fount, 0.02, 0.05, 0.9, Math.cos(a) * 1.5, 1.2, Math.sin(a) * 1.5, mat(0xbfe4ff, 0.1, 0.1, { transparent: true, opacity: 0.55 }), 6);
                jet.castShadow = false;
            }
            fount.position.set(1.6, 0, -3.4);
            fount.scale.setScalar(0.95);
            room.add(fount);
            hot(fount.children[1], 'centrum_brunn', 'Folkungabrunnen', 1.6, 'front', 615);
            this.fx.water = water;

            // Gatlyktor
            [[-3.6, 0.2], [4.4, 0.0], [-6.8, -1.0], [7.6, -2.0]].forEach(([x, z], i) => lampPost(room, x, z, 0xffd9a0, i < 2));

            // Parkerade bilar
            const volvo = makeCar({ body: 0x2f5b7a, top: 0xd9d4c4 }); volvo.position.set(-6.2, 0, -2.4); volvo.rotation.y = 0.08; volvo.scale.setScalar(0.85); room.add(volvo);
            const sedan = makeCar({ body: 0x8a2a2a, top: 0x8a2a2a }); sedan.position.set(5.9, 0, -1.9); sedan.rotation.y = Math.PI - 0.1; sedan.scale.setScalar(0.85); room.add(sedan);
            N.chrome(volvo); N.detail(volvo, 'E 21961'); N.chrome(sedan); N.detail(sedan, 'E 30415');
            hot(volvo.children[0], 'centrum_bil', 'Parkerad Volvo (olåst, men bromsvätskan luktar)', -6.2, 'front', 625);

            // Cykelställ och cyklar
            const racks = new T.Group();
            for (let i = 0; i < 5; i++) {
                const wheelR = new T.Mesh(new T.TorusGeometry(0.34, 0.03, 8, 20), mat(0x1c1c1c, 0.7, 0.4));
                wheelR.position.set(i * 0.32, 0.36, (i % 2) * 0.15); wheelR.rotation.y = 0.35; wheelR.castShadow = true; racks.add(wheelR);
            }
            box(racks, 1.9, 0.04, 0.06, 0.64, 0.45, 0.05, mat(0x1c1c1c, 0.7, 0.4));
            racks.position.set(3.1, 0, -0.5); room.add(racks);
            hot(racks.children[0], 'centrum_cyklar', 'Cykelställ', 3.2, 'front', 625);

            // Bänk
            const bench = new T.Group();
            box(bench, 1.6, 0.08, 0.5, 0, 0.55, 0, mat(0x6a4a2a, 0.8));
            box(bench, 1.6, 0.5, 0.06, 0, 0.82, -0.22, mat(0x6a4a2a, 0.8));
            [-0.7, 0.7].forEach(x => box(bench, 0.08, 0.55, 0.45, x, 0.27, 0, mat(0x1c1c1c, 0.7, 0.4)));
            bench.position.set(-0.4, 0, 0.0); room.add(bench);
            hot(bench.children[0], 'centrum_bank', 'Parkbänk med inbränt hjärta', -0.4, 'front', 625);

            // Telefonkiosk
            const tk = new T.Group();
            box(tk, 0.9, 2.2, 0.9, 0, 1.1, 0, mat(0x2a5a3a, 0.5, 0.2));
            box(tk, 0.7, 1.4, 0.92, 0, 1.2, 0, glow(0xfff0b0));
            sign(tk, 'TELEFON', 0.7, 0.22, 0, 2.05, 0.46, { bg: '#fff0b0', fg: '#1a3a24', border: false });
            tk.position.set(-6.5, 0, 0.0); room.add(tk);
            hot(tk.children[0], 'centrum_telefon', 'Telefonkiosk', -6.5, 'right', 625);

            // Kiosk med kvällstidningar
            const tid = new T.Group();
            box(tid, 1.5, 2.2, 1.2, 0, 1.1, 0, mat(0x8a2a22, 0.6));
            windowLit(tid, 1.0, 0.7, 0, 1.3, 0.62);
            sign(tid, 'TIDNINGAR', 1.4, 0.32, 0, 2.1, 0.62, { bg: '#2a1a14', fg: '#ffd27a', font: 36 });
            tid.position.set(7.4, 0, -0.6); room.add(tid);
            hot(tid.children[0], 'centrum_tidningskiosk', 'Tidningskiosk', 7.2, 'left', 625);

            // Returbunten utanför kiosken: gårdagens kvällstidningar, hopsnörda
            const bunt = new T.Group();
            for (let i = 0; i < 6; i++) box(bunt, 0.5, 0.05, 0.36, (i % 2) * 0.012, 0.03 + i * 0.052, 0, mat(i % 2 ? 0xe8e2d0 : 0xdcd6c2, 0.9));
            box(bunt, 0.52, 0.34, 0.03, 0, 0.17, 0, mat(0x8a6a3a, 0.9)); box(bunt, 0.03, 0.34, 0.38, 0, 0.17, 0, mat(0x8a6a3a, 0.9));
            bunt.position.set(6.25, 0, 0.15); bunt.rotation.y = 0.3;
            bunt.visible = !gs.hasItem('tidningsbunt') && !gs.getFlag('fenceUnlocked');
            room.add(bunt); this.fx.bunt = bunt;
            hotBox(room, 0.7, 0.5, 0.55, 6.25, 0.25, 0.15, 'centrum_tidningsbunt', 'Hopsnörd tidningsbunt (returer)', 6.0, 'right', 630);

            // Korv-Olle och hans korvlåda på hjul
            const vagn = new T.Group();
            box(vagn, 1.5, 0.75, 0.8, 0, 0.85, 0, mat(0xe8e2d0, 0.5, 0.1));
            box(vagn, 1.54, 0.12, 0.84, 0, 1.26, 0, mat(0xc8102e, 0.5));
            box(vagn, 1.7, 0.06, 1.0, 0, 2.25, 0, mat(0xc8102e, 0.6));
            [[-0.7, -0.38], [0.7, -0.38], [-0.7, 0.38], [0.7, 0.38]].forEach(([x, z]) => cyl(vagn, 0.02, 0.02, 0.95, x, 1.77, z, mat(0x8a8f96, 0.4, 0.5), 6));
            [-0.55, 0.55].forEach(x => { const w = cyl(vagn, 0.3, 0.3, 0.06, x, 0.3, 0.44, mat(0x1a1a1c, 0.8), 18); w.rotation.x = Math.PI / 2; });
            sign(vagn, 'VARM KORV', 1.3, 0.3, 0, 0.9, 0.41, { bg: '#e8e2d0', fg: '#c8102e', font: 54, border: false });
            cyl(vagn, 0.2, 0.2, 0.16, -0.35, 1.38, 0, mat(0xb8bcc2, 0.3, 0.6), 16);
            const vl = new T.PointLight(0xffe0a0, 1.1, 6); vl.position.set(0, 2.05, 0.2); vagn.add(vl);
            ball(vagn, 0.06, 0, 2.15, 0.2, glow(0xfff0c0));
            vagn.position.set(-1.2, 0, -1.3); room.add(vagn);
            this.fx.steam = [0, 1, 2].map(i => { const p = puff(0xffffff, 0.5, 0.35); p.position.set(-1.55, 1.6 + i * 0.3, -1.3); room.add(p); return p; });
            hot(vagn.children[0], 'centrum_korvvagn', 'Korv-Olles korvlåda', -1.2, 'front', 625);
            person(R, 'korvgubbe', { kind: 'teen', jacketColor: 0xe8e2d0, shirtColor: 0xf4f0e6, pantsColor: 0x2a2a30, hairColor: 0x8a8a84, hat: 'flat', hatColor: 0x4a4038, beard: 'mustache', beardColor: 0x8a8a84, apron: true, shoulderScale: 1.15, jawWidth: 1.12, heightScale: 0.97 },
                -2.4, 0, -1.0, 0.5, 1.0, { id: 'korv_olle', name: 'Korv-Olle', walkX: px(-3.3), walkY: 630, lookAt: 'right' });

            // Polisens Plymouth: först när jakten är i gång står den här med blåljuset på
            if (gs.getFlag('bultenTriggered')) {
                const pol = makeCar({ body: 0x2c3038, top: 0xf5f5f5 });
                pol.position.set(-4.6, 0, -2.9); pol.rotation.y = Math.PI + 0.1; pol.scale.setScalar(0.72);
                room.add(pol);
                const siren = new T.PointLight(0x3a7bff, 1.8, 8); siren.position.set(-4.6, 1.7, -2.9); room.add(siren);
                const sirenMesh = ball(room, 0.08, -4.6, 1.3, -2.9, glow(0x3a7bff));
                this.fx.siren = siren; this.fx.sirenMesh = sirenMesh;
                hot(pol.children[0], 'centrum_polisbil', 'Tomt polisfordon med blåljuset på', -4.6, 'front', 625);
                N.chrome(pol); N.detail(pol, 'E 110'); N.headlights(pol, { len: 6 });
                this.fx.sirenGlow = N.reflect(-4.6, -2.2, 0x3a7bff, { w: 2.2, len: 4.6, a: 0.5 });       // blåljuset i den våta stenen
            }

            // Utgångar: vägvisare
            const sgL = new T.Group();
            cyl(sgL, 0.05, 0.05, 2.0, 0, 1.0, 0, mat(0x666c74, 0.5, 0.4), 8);
            const aL = sign(sgL, '← SHELL\nMACKEN', 1.4, 0.62, 0, 1.9, 0.04, { bg: '#1d4e89', fg: '#ffffff', font: 36 });
            sgL.position.set(-7.5, 0, 0.8); room.add(sgL);
            hot(aL, 'centrum_exit_shell', 'Tillbaka mot Shell-macken', -7.5, 'left', 640);
            const sgR = new T.Group();
            cyl(sgR, 0.05, 0.05, 2.0, 0, 1.0, 0, mat(0x666c74, 0.5, 0.4), 8);
            const aR = sign(sgR, 'SAAB →\nGRINDEN', 1.4, 0.62, 0, 1.9, 0.04, { bg: '#1d4e89', fg: '#ffffff', font: 36 });
            sgR.position.set(7.6, 0, 0.8); room.add(sgR);
            hot(aR, 'centrum_exit_gate', 'Mot SAAB-grinden', 7.6, 'right', 640);

            // Natten efter regnet
            N.wet(ground);
            [[-3.6, 0.2], [4.4, 0.0], [-6.8, -1.0], [7.6, -2.0]].forEach(([x, z], i) => N.lamp(x + 0.85, 4.15, z, 0xffd9a0, { len: i < 2 ? 5.6 : 4.4, a: i < 2 ? 0.34 : 0.26, flicker: i === 3 }));
            this.fx.bioGlow = N.reflect(-5.6, -5.4, 0xff4d6a, { w: 3.2, len: 5.0, a: 0.42 });       // BIO-neonen
            N.reflect(5.3, -5.6, 0xffcc88, { w: 2.8, len: 4.4, a: 0.4 });                           // konditoriets fönster
            N.reflect(-1.6, -8.2, 0xffe6b0, { w: 3.4, len: 5.0, a: 0.2 });                          // den upplysta domkyrkan
            [[-1.2, 2.6, 1.2, 0.42, 0.2], [3.4, 3.4, 0.9, 0.34, -0.3], [-8.4, 1.9, 0.8, 0.3, 0.1], [9.2, 2.4, 1.0, 0.36, 0.3], [1.4, -3.0, 0.9, 0.34, 0]].forEach(q => N.puddle(q[0], q[1], q[2], q[3], q[4]));
            N.mist([[-11, 1.3, -6.6, 10], [8, 1.1, -8.2, 12], [0, 1.6, -9.4, 14]]);
        },
        update(dt, t) {
            if (this.natt) this.natt.update(dt, t);
            if (this.fx.siren) {
                const on = Math.sin(t * 9) > 0;
                this.fx.siren.intensity = on ? 2.2 : 0.2;
                this.fx.siren.color.set(on ? 0x3a7bff : 0xff3a3a);
                this.fx.sirenMesh.material.color.set(on ? 0x3a7bff : 0xff3a3a);
                if (this.fx.sirenGlow) { this.fx.sirenGlow.material.color.set(on ? 0x3a7bff : 0xff3a3a); this.fx.sirenGlow.material.opacity = on ? 0.55 : 0.25; }
            }
            if (this.fx.bioLight) this.fx.bioLight.intensity = 0.8 + (Math.sin(t * 17) > 0.6 ? 0.5 : 0);
            if (this.fx.bioGlow) this.fx.bioGlow.material.opacity = 0.32 + (Math.sin(t * 17) > 0.6 ? 0.2 : 0);   // neonen flimrar också i gatan
            if (this.fx.water) this.fx.water.material.emissiveIntensity = 0.45 + Math.sin(t * 2.2) * 0.1;
            if (this.fx.steam) this.fx.steam.forEach((p, i) => { const k = (t * 0.35 + i / 3) % 1; p.position.y = 1.5 + k * 1.3; p.position.x = -1.55 + Math.sin(t + i) * 0.08; p.material.opacity = 0.35 * (1 - k); p.scale.setScalar(0.35 + k * 0.5); });
        },
        interact(c, id, verb, item) {
            if (id === 'centrum_telefon' && verb !== 'TITTA PÅ') {
                if (c.flag('gotTiooring')) { c.say('lasse', 'Myntluckan är tom nu. Luren luktar pilsner och gammalt bråk.'); return true; }
                c.set('gotTiooring'); c.give('tiooring'); c.sfx('coin');
                c.seq([['lasse', 'Jag känner efter i myntluckan... Där! En tioöring. Någon har ringt upptaget och glömt växeln.'], ['conny', 'En tioöring! Vet du va en sån räcker till, Lasse? En kula på Space Shot.']]);
                return true;
            }
            if (id === 'centrum_tidningsbunt') {
                if (c.has('tidningsbunt') || c.flag('fenceUnlocked')) { c.say('lasse', 'Bunten har vi redan lånat.'); return true; }
                if (verb === 'TITTA PÅ') {
                    c.seq([['lasse', 'Gårdagens kvällstidningar, hopsnörda för retur. Hela förstasidan är en enda rubrik om Dag Hammarskjöld.'], ['conny', 'Dä ä därför vi ä ute i natt, Lasse.']]);
                    return true;
                }
                c.give('tidningsbunt'); c.sfx('pickup');
                if (this.fx.bunt) this.fx.bunt.visible = false;
                c.seq([['lasse', 'Ingen saknar en bunt returtidningar. Och en pojke med tidningar under armen klockan tre på natten ser precis ut som en tidningspojke.'], ['conny', 'En tidningspojk får fråga folk om vägen. Dä ä nästan hans jobb.']]);
                return true;
            }
            if (id === 'korv_olle' || id === 'centrum_korvvagn') {
                if (verb === 'TITTA PÅ') { c.say('lasse', 'Korv-Olle har stått på Stora Torget med sin korvlåda sedan före kriget. Han vet allt om alla som är vakna om nätterna.'); return true; }
                if (item === 'tiooring') { c.seq([['korvgubbe', 'En tioöring? Dä räcker till senapen, pojk. Korven kostar femti öre.'], ['conny', 'Behåll tioöringen, Lasse. Den har ett högre syfte.']]); return true; }
                if (item) { c.say('korvgubbe', 'Den där vill ja inte ha i lådan. Hälsovårdsnämnden ä på mej som dä ä.'); return true; }
                const about = (lines, flag) => () => { if (flag) c.set(flag); c.seq(lines); };
                c.choose([
                    ['Vad vet Olle om nattvakten på SAAB?', about([
                        ['korvgubbe', 'Evert i vaktkurn? Han köper två kokta mä bröd varje kväll klocka tie. Plikttrogen som en väggklocka. Han lämnar inte sin post om så hela Linköping brinner.'],
                        ['korvgubbe', 'Men han ä från Motala, å dä går han aldrig över. Fråga honom om vägen till Motala så står han å pratar i en kvart, mä ryggen åt hela världen å tårar i ögona.'],
                        ['lasse', 'Vägen till Motala. Tack, Olle. Det ska vi lägga på minnet.']], 'motalaClue')],
                    ['Har Olle sett överkonstapel Grym i natt?', about(c.flag('bultenTriggered')
                        ? [['korvgubbe', 'Sett? Han for förbi tre gånger efter en Cheva å skrek nåt om nittonhundrafemtiett års vägtrafikstadga. Sen parkera han där borta å sprang till fots.'], ['conny', 'Då ä han upptagen ett tag till. Bra.']]
                        : [['korvgubbe', 'Grym står väl vid SAAB-grinden som vanlit å väntar på raggare. Han har vaktat den där rondellen sen i somras.'], ['conny', 'Då får vi ge honom en raggare å jaga.']])],
                    ['Vi ska ingenting ha, tack.', about([['korvgubbe', 'Dä säjer alla. Sen kommer dom tillbaks klocka fyra.']])]
                ].concat(window.Maskinservice && !Maskinservice.har(c.gs, 'korvolle') ? [
                    // Conny tar upp beställningar åt Karins Maskinservice, även klockan tre på natten.
                    ['(Conny:) ”Olle, dä susar i korvlåda di.”', () => {
                        const nr = Maskinservice.skrivUpp(c.gs, 'korvolle');
                        c.seq([['conny', 'Olle. Korvlåda di susar. Dä ä termostaten som står å tvekar. Morsan lagar sånt, Karins Maskinservice i källarn hos oss. Ska ja skriva upp dej?'],
                               ['korvgubbe', 'Den har susat sen före kriget, pojk. Dä ä susandet som håller korven varm.'],
                               ['conny', 'Ja skriver upp dej ändå. Nummer ' + nr + '. Om den tystnar vet du vart du ska gå.'],
                               ['korvgubbe', 'Om den tystnar går ja i pension.'],
                               ['lasse', 'Du har orderblocket med dig. Klockan tre på natten.'],
                               ['conny', 'Fel sover inte, Lasse.']]);
                    }]
                ] : []));
                return true;
            }
            return false;
        },
        hotspots: {
            centrum_domkyrka: { look: [['lasse', 'Linköpings domkyrka. Femhundra år av folk som ångrar sig.'], ['conny', 'Och ändå dyker det upp nya syndare varje lördag.']] },
            centrum_bio: { look: ['conny', 'Bio! Kvällens film är slut, men affischen lovar en cowboy som aldrig verkar komma fram.'] },
            centrum_konditori: { look: ['lasse', 'Konditoriet. Stängt, men man känner kardemumman genom fönstret.'] },
            centrum_brunn: { look: [['lasse', 'Folkungabrunnen. Bronsryttaren rider mot Kungsgatan i åttio års tid utan att komma fram.'], ['conny', 'Samma resa som vi gör med vårt liv i Linköping.']] },
            centrum_bil: { look: ['conny', 'En Volvo. Någon har lämnat en halvrökt cigarr i askkoppen och ett fotbollskort på instrumentbrädan.'] },
            centrum_cyklar: { look: ['lasse', 'Cyklar. En har ett kedjeskydd gjort av en gammal Rydéns-skylt.'] },
            centrum_bank: { look: ['conny', 'Någon har skrivit "T + K 1959" i bänken. Det är minst tre T och två K i Linköping.'] },
            centrum_telefon: { look: ['lasse', 'En grön telefonkiosk. Katalogen ligger fuktig på hyllan och myntluckan står på glänt.'] },
            centrum_tidningskiosk: { look: [['conny', 'Kiosken ä stängd. Löpsedeln sitter kvar bakom gallret, å nere på marken ligger returbunten å väntar på morronbilen.'], ['lasse', 'I morgon står det något helt annat på löpsedlarna, Conny. Det ska vi se till.']] },
            centrum_polisbil: { look: [['lasse', 'Polisbilen står övergiven med blåljuset på.'], ['conny', 'Överkonstapel Grym är fortfarande på jakt. Det här är vår chans.']] },
            centrum_exit_shell: { exit: ['scene2_shell', 'right'] },
            centrum_exit_gate: { exit: ['scene2_gate', 'left'] }
        }
    });

    // ==================================================================
    // 3. BULTENS VERKSTAD
    // ==================================================================
    makeScene({
        id: 'scene2_verkstad',
        fog: [0x120d09, 0.012],
        grade: { exposure: 2.0, bloom: 0.45, bloomThreshold: 1.0, vignette: 0.4, saturation: 1.12,
                 shadowTint: [0.92, 0.96, 1.1], highTint: [1.12, 1.02, 0.84] },
        starts: { default: [210, 640, 'right'], left: [210, 640, 'right'] },
        always: false,
        onEnter(c) {
            if (c.flag('bultenTriggered') && !c.flag('verkstadAfterChase')) {
                c.set('verkstadAfterChase'); c.set('scene2_verkstadIntroPlayed');
                c.seq([['conny', 'Lyset ä släckt, men dä luktar varm motor. Bulten?'], ['bulten', 'Sch! Stäng porten! Chevan hänger på lyften å ja sitter här å ä osynlig. Grym tror ja ä i Mjölby.'], ['lasse', 'Han sitter i soffan med solglasögon på. Mitt i natten. Inomhus.']]);
                return true;
            }
        },
        intro: [
            { speaker: 'conny', text: 'Dä luktar bensin, cigarr å ungdomligt övermod. Välkommen till Bultens salong.' },
            { speaker: 'lasse', text: 'Lyften står tom, Chevan är ju ute vid macken. Men titta vad mycket verktyg.' }
        ],
        build(R, gs) {
            const room = R.roomGroup;
            room.add(new T.HemisphereLight(0xb8c4d8, 0x2a1f14, 0.55));

            // Golv, väggar, tak
            const floorMat = R._floorMaterial({ floorType: 'concrete', floorColor: 0x5a5650 });
            const floor = new T.Mesh(new T.PlaneGeometry(22, 12), floorMat);
            floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -2); floor.receiveShadow = true; room.add(floor);
            const brick = canvasTexture(256, 256, (g, w, h) => {
                g.fillStyle = '#7a4a38'; g.fillRect(0, 0, w, h);
                for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) {
                    g.fillStyle = 'hsl(' + (10 + Math.random() * 14) + ',40%,' + (28 + Math.random() * 16) + '%)';
                    g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14);
                }
            });
            brick.wrapS = brick.wrapT = T.RepeatWrapping; brick.repeat.set(4, 1);
            const backWall = new T.Mesh(new T.PlaneGeometry(22, 6.5), new T.MeshStandardMaterial({ map: brick, roughness: 0.95 }));
            backWall.position.set(0, 3.25, -8); backWall.receiveShadow = true; room.add(backWall);
            const sideL = new T.Mesh(new T.PlaneGeometry(12, 6.5), mat(0x6b5a4a, 0.95));
            sideL.rotation.y = Math.PI / 2; sideL.position.set(-9.2, 3.25, -2); room.add(sideL);
            const sideR = sideL.clone(); sideR.rotation.y = -Math.PI / 2; sideR.position.x = 9.2; room.add(sideR);
            const ceil = new T.Mesh(new T.PlaneGeometry(22, 12), mat(0x2a241e, 0.95));
            ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 6.4, -2); room.add(ceil);
            for (let x = -8; x <= 8; x += 4) box(room, 0.3, 0.4, 12, x, 6.1, -2, mat(0x3a2e24, 0.9));

            // Arbetslampor
            this.fx.lamps = [];
            [-5, 0, 5].forEach((x, i) => {
                const l = new T.PointLight(0xffe0a8, 1.25, 12);
                l.position.set(x, 5.4, -3); room.add(l); this.fx.lamps.push(l);
                cyl(room, 0.04, 0.04, 0.7, x, 6.0, -3, mat(0x222222), 6);
                const shade = put(room, new T.Mesh(new T.ConeGeometry(0.55, 0.38, 20, 1, true), mat(0x3a5a3a, 0.5, 0.2, { side: T.DoubleSide })), x, 5.55, -3, false);
                ball(room, 0.12, x, 5.4, -3, glow(0xfff4d0));
            });

            // Skjutport (utgång) i vänster vägg → Shell
            const gate = new T.Group();
            box(gate, 3.4, 3.6, 0.2, 0, 1.8, 0, mat(0x3a3430, 0.7));
            for (let i = 0; i < 9; i++) box(gate, 3.3, 0.05, 0.24, 0, 0.2 + i * 0.4, 0, mat(0x24201c, 0.8));
            box(gate, 3.5, 3.8, 0.1, 0, 1.9, -0.12, glow(0x1c2a44)); // natthimlen bakom springor
            sign(gate, 'UT TILL\nSHELL', 1.2, 0.5, 0, 3.9, 0.15, { bg: '#10151c', fg: '#ffd86a', font: 40 });
            gate.position.set(-6.6, 0, -4.6); gate.rotation.y = Math.PI / 2 * 0.0;
            room.add(gate);
            hot(gate.children[0], 'verkstad_exit', 'Verkstadsporten ut mot Shell-macken', -6.6, 'left', 635);

            // Bilen på lyft: Chevan
            const lift = new T.Group();
            [-1.2, 1.2].forEach(x => { box(lift, 0.28, 1.3, 0.28, x, 0.65, -0.95, mat(0xd2a022, 0.5, 0.3)); box(lift, 0.28, 1.3, 0.28, x, 0.65, 0.95, mat(0xd2a022, 0.5, 0.3)); });
            box(lift, 3.6, 0.16, 0.24, 0, 1.28, -0.95, mat(0xd2a022, 0.5, 0.3));
            box(lift, 3.6, 0.16, 0.24, 0, 1.28, 0.95, mat(0xd2a022, 0.5, 0.3));
            lift.position.set(0.8, 0, -3.2); room.add(lift);
            if (gs.getFlag('bultenTriggered')) {
                const cheva = makeCar({ body: 0x3a322c, top: 0xc42a2a, fins: true });
                cheva.position.set(0, 1.4, 0); cheva.scale.setScalar(0.85);
                lift.add(cheva);
                hot(cheva.children[0], 'verkstad_cheva', 'Bultens Cheva -57 på lyft', 0.8, 'front', 630);
                this.fx.cheva = cheva;
                // Bulten gömmer sig i raggarhörnan
                this.fx.bulten = seated(R, 'bulten', Object.assign({ glasses: true }, BULTEN_STYLE), -3.2, 0.5, -6.75, 0.2, 1.0,
                    { id: 'verkstad_bulten', name: 'Bulten (gömmer sig)', walkX: px(-3.2), walkY: 600, lookAt: 'front' });
            } else {
                hotBox(room, 3.6, 1.4, 2.0, 0.8, 0.7, -3.2, 'verkstad_lyft', 'Tom billyft', 0.8, 'front', 630);
            }
            // Bultens fusklapp på kylskåpet
            sign(room, 'SPACE SHOT\n1 MÅNEN\n2 RINGARNA\n3 RAKETEN', 0.42, 0.5, -1.7, 1.25, -6.78, { bg: '#f4efe0', fg: '#1a1a1a', font: 60, border: false, lit: true });

            // Motor på stativ (V8)
            const eng = new T.Group();
            box(eng, 1.1, 0.2, 0.9, 0, 0.45, 0, mat(0x25282c, 0.6, 0.4));
            [-0.1, 0.1].forEach(() => {});
            const block = box(eng, 0.9, 0.5, 0.7, 0, 0.8, 0, mat(0x4a4f56, 0.5, 0.4));
            [-0.27, 0.27].forEach(z => {
                const head = box(eng, 0.9, 0.2, 0.28, 0, 1.18, z, mat(0x8a8f96, 0.4, 0.4));
                head.rotation.x = z < 0 ? 0.35 : -0.35;
                for (let i = 0; i < 4; i++) cyl(eng, 0.05, 0.05, 0.22, -0.32 + i * 0.21, 1.32, z * 1.5, mat(0xc8102e, 0.5, 0.3), 8);
            });
            box(eng, 0.5, 0.18, 0.5, 0, 1.4, 0, mat(0xc8c8c8, 0.3, 0.5));
            eng.position.set(-4.2, 0, -1.8); room.add(eng);
            hot(block, 'verkstad_motor', 'Chevans V8-motor på stativ', -4.2, 'front', 625);

            // Arbetsbänk med skruvstycke, verktyg, termos
            const bench = new T.Group();
            box(bench, 3.4, 0.14, 1.1, 0, 1.0, 0, mat(0x6a4a2a, 0.75));
            [-1.5, 1.5].forEach(x => box(bench, 0.12, 1.0, 0.9, x, 0.5, 0, mat(0x2a2a2a, 0.7, 0.2)));
            box(bench, 3.2, 0.5, 0.9, 0, 0.35, 0, mat(0x3a3a3a, 0.7, 0.2));
            box(bench, 0.4, 0.4, 0.3, -1.1, 1.3, 0, mat(0xb8b8bd, 0.35, 0.5));       // skruvstycke
            cyl(bench, 0.1, 0.1, 0.35, 0.9, 1.25, 0.1, mat(0xc8102e, 0.4, 0.4), 12);  // termos
            for (let i = 0; i < 6; i++) box(bench, 0.04, 0.04, 0.28 + (i % 3) * 0.05, -0.4 + i * 0.12, 1.08, -0.15 + (i % 2) * 0.1, mat(0xb8b8bd, 0.3, 0.7)); // verktyg
            bench.position.set(5.2, 0, -6.6); room.add(bench);
            hot(bench.children[0], 'verkstad_banken', 'Arbetsbänk', 5.2, 'front', 600);

            // Verktygstavla (pegboard med silhuetter) bakom bänken
            const peg = new T.Group();
            box(peg, 3.4, 2.0, 0.08, 0, 0, 0, mat(0x6a5a3a, 0.9));
            const sil = mat(0x1a140e, 0.9);
            [[-1.2, 0.5, 0.1, 0.9], [-0.8, 0.5, 0.3, 0.2], [-0.2, 0.4, 0.14, 1.0], [0.4, 0.4, 0.5, 0.15], [0.9, 0.45, 0.16, 0.9], [1.3, 0.3, 0.3, 0.3]].forEach(([x, y, w, h]) => box(peg, w, h, 0.02, x, y, 0.06, sil));
            [[-1.2, -0.5], [-0.6, -0.55], [0.1, -0.5], [0.7, -0.6], [1.2, -0.5]].forEach(([x, y], i) => box(peg, 0.4 - (i % 2) * 0.15, 0.12, 0.02, x, y, 0.06, sil));
            peg.position.set(5.2, 3.0, -7.9); room.add(peg);
            hot(peg.children[0], 'verkstad_tavla', 'Verktygstavlan (alla silhuetter utom en)', 5.2, 'front', 600);

            // Verktygsskåp
            const chest = new T.Group();
            box(chest, 1.0, 1.7, 0.6, 0, 0.85, 0, mat(0xc8102e, 0.45, 0.25));
            for (let i = 0; i < 5; i++) box(chest, 0.9, 0.02, 0.62, 0, 0.3 + i * 0.3, 0.01, mat(0x6a1020, 0.6));
            for (let i = 0; i < 5; i++) box(chest, 0.3, 0.04, 0.08, 0, 0.2 + i * 0.3, 0.34, mat(0xd6d6da, 0.3, 0.7));
            chest.position.set(2.5, 0, -6.9); room.add(chest);
            hot(chest.children[0], 'verkstad_skap', 'Verktygsskåp (röd, låst)', 2.5, 'front', 600);

            // Däckhög och oljefat
            const tyres = new T.Group();
            for (let i = 0; i < 5; i++) {
                const ty = new T.Mesh(new T.TorusGeometry(0.34, 0.15, 12, 24), mat(0x111214, 0.92));
                ty.rotation.x = Math.PI / 2; ty.position.y = 0.16 + i * 0.3; ty.castShadow = true; tyres.add(ty);
            }
            tyres.position.set(-7.6, 0, -6.0); room.add(tyres);
            hot(tyres.children[0], 'verkstad_dack', 'Däckhög', -7.6, 'right', 610);
            [[-6.5, -7.0], [-7.2, -7.2]].forEach(([x, z]) => cyl(room, 0.38, 0.38, 1.0, x, 0.5, z, mat(0x2a3b5a, 0.5, 0.35), 18));
            hot(room.children[room.children.length - 1], 'verkstad_fat', 'Oljefat', -7.2, 'right', 610);

            // Soffa av bilsäte, radio, kylskåp (raggarhörnan)
            const sofa = new T.Group();
            box(sofa, 2.4, 0.36, 0.9, 0, 0.3, 0, mat(0x8a2a2a, 0.7));
            box(sofa, 2.4, 0.7, 0.25, 0, 0.75, -0.35, mat(0x8a2a2a, 0.7));
            [-1.3, 1.3].forEach(x => box(sofa, 0.2, 0.55, 0.9, x, 0.42, 0, mat(0x6a1a1a, 0.7)));
            sofa.position.set(-3.2, 0, -6.9); room.add(sofa);
            hot(sofa.children[0], 'verkstad_soffa', 'Soffa av ett Chevrolet-baksäte', -3.2, 'front', 600);

            const radio = new T.Group();
            box(radio, 0.7, 0.4, 0.3, 0, 0, 0, mat(0x8a5a2a, 0.5));
            ball(radio, 0.14, -0.2, 0, 0.16, glow(0xffd070)).scale.z = 0.3;
            for (let i = 0; i < 5; i++) box(radio, 0.04, 0.2, 0.02, 0.0 + i * 0.07, 0.0, 0.16, glow(0x3a2a14));
            radio.position.set(-3.0, 1.5, -7.0); room.add(radio);
            hot(radio.children[0], 'verkstad_radio', 'Radion (Radio Luxembourg)', -3.0, 'front', 600);

            const fridge = new T.Group();
            box(fridge, 0.9, 1.7, 0.8, 0, 0.85, 0, mat(0xd8d3c4, 0.4, 0.15));
            box(fridge, 0.05, 0.5, 0.06, 0.38, 1.1, 0.42, mat(0xc0c0c8, 0.3, 0.7));
            fridge.position.set(-1.7, 0, -7.2); room.add(fridge);
            hot(fridge.children[0], 'verkstad_kyl', 'Kylskåp med pilsner', -1.7, 'front', 600);

            // Affischer
            sign(room, 'ROCK\n& ROLL\nNATT', 1.2, 1.6, -8.6, 3.3, -3.0, { bg: '#1d2f6a', fg: '#ffd86a', font: 46, ry: Math.PI / 2 });
            sign(room, 'JAGA\nHÖGA FARTER', 1.5, 1.0, 9.1, 3.2, -3.6, { bg: '#7a1030', fg: '#fff2c4', font: 36, ry: -Math.PI / 2 });

            // Svetsgnista (animerad)
            const spark = new T.PointLight(0x7ab4ff, 0, 5);
            spark.position.set(3.7, 1.4, -4.6); room.add(spark);
            this.fx.spark = spark;
        },
        update(dt, t) {
            if (this.fx.spark) this.fx.spark.intensity = (Math.sin(t * 31) > 0.9 && Math.sin(t * 3.3) > 0.4) ? 1.8 : 0;
            if (this.fx.lamps) this.fx.lamps.forEach((l, i) => { l.intensity = 1.2 + Math.sin(t * 47 + i * 3) * 0.03; });
        },
        hotspots: {
            verkstad_exit: { exit: ['scene2_shell', 'right'] },
            verkstad_cheva: { look: [['lasse', 'Chevan hänger på lyften och tickar medan hon svalnar. Hon har ingen avgasledning och ändå hördes hon över halva Linköping.'], ['conny', 'Bulten påstår att hon har fyrahundra hästar. Dä ä fyra hästar. Å en get.']] },
            verkstad_lyft: { look: ['lasse', 'Billyften står tom. Det är här Chevan bor när hon inte står och skrämmer bensinpumparna vid macken.'] },
            verkstad_motor: { look: ['lasse', 'V8:an är hel, men någon har tagit tändstiften och sått dem i sin brevlåda.'] },
            verkstad_banken: { look: ['conny', 'Arbetsbänken. En termos, en halvt uppäten korvbröd och tre sorters skiftnycklar som inte passar.'] },
            verkstad_tavla: { look: [['lasse', 'Verktygstavlan. Varje verktyg hänger på sin målade silhuett, utom ett: en lång krok med klo i änden.'], ['conny', 'Kofoten. Lilla Märta kallar han henne. Hon ligger under Chevans förarsäte, ifall en diskussion skulle bli teknisk.']] },
            verkstad_skap: { look: ['conny', 'Det röda skåpet är låst med ett hänglås större än min mamma.'], other: ['lasse', 'Det går inte att dyrka med fickkniven. Jag har försökt. Tre gånger.'] },
            verkstad_dack: { look: ['lasse', 'En hög däck. Alla bär avtryck av Bultens speciella förarstil.'] },
            verkstad_fat: { look: ['conny', 'Oljefat. Ett av dem luktar inte olja, utan bränd gummi och dåligt omdöme.'] },
            verkstad_soffa: { look: ['lasse', 'En soffa av ett Chevrolet-baksäte. Någon har sovit här med kängorna på.'] },
            verkstad_radio: { look: ['conny', 'Radion står på Radio Luxembourg. Där spelas Elvis i ett prasslande hav av brus.'] },
            verkstad_kyl: { look: [['lasse', 'På kylskåpsdörren sitter en lapp med Bultens handstil: "Space Shot. Ett: Månrampen. Två: Saturnus ringar. Tre: Raketen. ALDRIG tvärtom."'], ['conny', 'Hans hemliga recept! Dä ä så han har hållit rekordet sen femtinie.']], other: ['lasse', 'Kylskåpet är fullt av pilsner och en burk surströmming som någon glömt sedan 1959. Jag låter båda vara.'] }
        },
        interact(c, id, verb, item) {
            if (id === 'verkstad_bulten') return talkBulten(c, verb, item);
            if (id === 'verkstad_kyl' && verb === 'TITTA PÅ') c.set('flipperClue');
            if (id === 'verkstad_cheva' && verb !== 'TITTA PÅ') { c.say('bulten', 'Rör inte Chevan! Hon ä varm å lättstött.'); return true; }
            return false;
        }
    });
})();
