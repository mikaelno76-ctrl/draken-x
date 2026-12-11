/**
 * ============================================================================
 * DRAKEN X — VARDAGSKAPITLET (första utkast)
 *
 * Medan Lasse och Conny dånar fram i Tors Vrede spelar man istället tre andra
 * människor mitt i en alldeles vanlig dag. Sysslor ska bockas av, sedan vänds
 * världen upp och ner:
 *   scene5_amalienborg  En (påhittad) dansk prinsessa på Amalienborg
 *   scene5_harpsund     Statsminister Tage Erlander på Harpsund
 *   scene5_ovala        President John F. Kennedy i Ovala rummet
 * Alla tre skildras med värme och respekt. Detaljerna är ett utkast att faktagranska.
 * ============================================================================
 */
(function () {
    'use strict';
    const K = window.SceneKit;
    const T = THREE;
    const { mat, glow, px, put, box, cyl, ball, canvasTexture, sign, skyDome, glowSprite, person, makeScene, hot } = K;

    const GRADE = (e) => ({ exposure: e, bloom: 0.35, bloomThreshold: 0.9, vignette: 0.38, saturation: 1.1, shadowTint: [0.92, 0.97, 1.08], highTint: [1.1, 1.0, 0.88] });
    const ACT = ['ANVÄND', 'PLOCKA UPP', 'ÖPPNA', 'PRATA MED'];

    // Gemensam rumsbas: golv, bakvägg, ljus
    function hall(R, o) {
        const room = R.roomGroup;
        room.add(new T.HemisphereLight(o.hemi || 0xfff0d8, o.ground || 0x6a5036, o.hemiI || 1.0));
        const key = new T.DirectionalLight(o.key || 0xffe6c0, o.keyI || 1.2);
        key.position.set(-4, 9, 6); key.castShadow = true;
        key.shadow.camera.left = -12; key.shadow.camera.right = 12; key.shadow.camera.top = 9; key.shadow.camera.bottom = -6;
        room.add(key);
        const floor = new T.Mesh(new T.PlaneGeometry(40, 20), o.floorMat || mat(o.floor, 0.6, 0.1));
        floor.rotation.x = -Math.PI / 2; floor.position.z = -2; floor.receiveShadow = true; room.add(floor);
        box(room, 40, 9, 0.3, 0, 4.5, -5.2, mat(o.wall, 0.9));
        if (o.panel) box(room, 40, 1.6, 0.12, 0, 0.8, -5.0, mat(o.panel, 0.7));
        return room;
    }
    function windowSky(room, x, y, w, h, stops) {
        const tex = canvasTexture(16, 128, (g, ww, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, ww, hh); });
        const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, fog: false }));
        m.position.set(x, y, -5.0); room.add(m);
        const f = mat(0xefe6d0, 0.7);
        box(room, w + 0.3, 0.15, 0.25, x, y + h / 2, -4.95, f); box(room, w + 0.3, 0.15, 0.25, x, y - h / 2, -4.95, f);
        box(room, 0.15, h, 0.25, x - w / 2, y, -4.95, f); box(room, 0.15, h, 0.25, x + w / 2, y, -4.95, f);
        box(room, 0.08, h, 0.2, x, y, -4.95, f); box(room, w, 0.08, 0.2, x, y, -4.95, f);
        return m;
    }
    // Plan som flyger förbi bakom fönstret (siluett)
    function flyer(room, y, z) {
        const g = new T.Group(); const m = mat(0x2a2f36, 0.5, 0.2);
        const f = new T.Mesh(new T.CylinderGeometry(0.28, 0.22, 3.2, 10), m); f.rotation.z = Math.PI / 2; g.add(f);
        box(g, 0.9, 0.05, 3.0, 0.1, 0, 0, m); box(g, 0.5, 0.7, 0.05, -1.5, 0.35, 0, m);
        g.position.set(-14, y, z); g.visible = false; room.add(g); return g;
    }

    // Sysslor: markerar en klar, räknar och kör finalen när allt är gjort
    function chores(prefix, total, finale) {
        return function (c, id, verb, item) {
            const spec = this.chores[id];
            if (!spec) return false;
            if (!ACT.includes(verb)) { c.say(spec.who, spec.look || 'Det där hör till dagens sysslor. Jag borde ta itu med det.'); return true; }
            const flag = prefix + '_' + id;
            if (c.flag(flag)) { c.say(spec.who, spec.again); return true; }
            if (spec.needs && !c.flag(prefix + '_' + spec.needs)) { c.say(spec.who, spec.notyet); return true; }
            c.set(flag);
            if (spec.fx) spec.fx.call(this, c);
            const n = (c.gs.flags[prefix + 'Count'] || 0) + 1;
            c.gs.flags[prefix + 'Count'] = n;
            c.seq(spec.lines, () => {
                if (n >= total && !c.flag(prefix + 'Finale')) { c.set(prefix + 'Finale'); finale.call(this, c); }
            });
            return true;
        };
    }
    function todo(c, prefix, total) { return (c.gs.flags[prefix + 'Count'] || 0) + '/' + total; }

    // ==================================================================
    // 1. AMALIENBORG — prinsessans förmiddag
    // ==================================================================
    const P = 'amal';
    makeScene({
        id: 'scene5_amalienborg', fog: [0x2a2418, 0.01], grade: GRADE(2.0),
        playAs: ['prinsessen', { kind: 'woman', jacketColor: 0x6a8fc0, hairColor: 0xd8b878, heightScale: 1.0 }],
        starts: { default: [260, 640, 'right'] },
        intro: [
            { speaker: 'berattare', text: 'Amalienborg, Köpenhamn. Den femtonde september 1961, en onsdag? Ingen vet längre. Men klockan är halv tolv och dagen är precis så stillsam som en kunglig dag kan vara.' },
            { speaker: 'prinsessen', text: 'Mor har bett mig sköta några småsaker före middagen. Pelargonierna, pianot, breven och Fido. I den ordningen, eller en annan. Det kommer ändå ingen att märka.' }
        ],
        build(R, gs) {
            const room = hall(R, { floor: 0x8a5a3a, wall: 0xd8c898, panel: 0x6a4a2a, hemi: 0xfff0d0, key: 0xffe2b0 });
            this.fx.win = windowSky(room, 0.2, 3.4, 4.4, 3.0, [[0, '#7aa8d8'], [1, '#cfe0ee']]);
            this.fx.plane = flyer(room, 3.5, -4.6);
            // Gardiner och kristallkrona
            [-2.4, 2.8].forEach(x => box(room, 0.7, 3.6, 0.3, x, 3.3, -4.8, mat(0x8a1a22, 0.8)));
            const chand = ball(room, 0.45, 0.2, 6.6, -2, glow(0xfff0c0)); this.fx.chand = chand;
            cyl(room, 0.02, 0.02, 1.6, 0.2, 7.5, -2, mat(0x333333, 0.5));
            // Tavlor
            [-5, 5.5].forEach((x, i) => { box(room, 1.3, 1.7, 0.1, x, 3.4, -5.0, mat(0xd4af37, 0.4, 0.5)); box(room, 1.1, 1.5, 0.12, x, 3.4, -4.95, mat(i ? 0x2a4a3a : 0x3a2a4a, 0.9)); });
            // Pelargoner (syssla 1)
            const pot = box(room, 1.6, 0.5, 0.5, -2.8, 0.7, -4.3, mat(0xb06a3a, 0.8));
            this.fx.flowers = [];
            for (let i = 0; i < 5; i++) { const f = ball(room, 0.3, -3.4 + i * 0.35, 1.2, -4.3, mat(0xd23a4a, 0.8)); f.scale.y = 0.7; this.fx.flowers.push(f); }
            hot(pot, 'pelargoner', 'Mors pelargoner', -2.8);
            // Piano (syssla 2)
            const piano = box(room, 2.6, 1.5, 1.2, 3.8, 0.75, -3.6, mat(0x15110e, 0.2, 0.4));
            box(room, 2.4, 0.08, 0.5, 3.8, 1.2, -2.95, mat(0xf0ead8, 0.6));
            hot(piano, 'piano', 'Flygeln', 3.8);
            // Skrivbord (syssla 3)
            const desk = box(room, 2.0, 1.0, 1.0, -0.2, 0.5, -3.8, mat(0x5a3a1a, 0.5, 0.1));
            box(room, 0.7, 0.04, 0.5, -0.2, 1.03, -3.8, mat(0xf4f0e0, 0.9));
            hot(desk, 'brev', 'Skrivbordet med breven', -0.2);
            // Hund + korg (syssla 4)
            const dog = new T.Group();
            ball(dog, 0.28, 0, 0.28, 0, mat(0xc89a5a, 0.9)); ball(dog, 0.17, 0.3, 0.42, 0, mat(0xc89a5a, 0.9)); box(dog, 0.1, 0.1, 0.1, 0.44, 0.38, 0, mat(0x222222));
            dog.position.set(6.0, 0, -2.3); room.add(dog); this.fx.dog = dog;
            const dogHit = box(room, 1.0, 0.8, 0.8, 6.0, 0.4, -2.3, mat(0xc89a5a, 0.9)); dogHit.material.transparent = true; dogHit.material.opacity = 0;
            hot(dogHit, 'hund', 'Fido', 6.0);
            // Klocka
            const clock = box(room, 0.6, 1.4, 0.4, -6.0, 0.7, -4.3, mat(0x6a3a1a, 0.5));
            hot(clock, 'klocka', 'Golvuret', -6.0);
            this.chores = {
                pelargoner: { who: 'prinsessen', again: 'De är redan så nöjda att de nästan hör hemma i Fredensborg.', lines: [
                    ['prinsessen', 'Pelargonierna ska ha vatten varannan dag, mor säger. Utom när hon själv glömt det i en vecka.'],
                    ['prinsessen', 'Så. De ser nästan tacksamma ut.']] },
                piano: { who: 'prinsessen', again: 'Fader säger att musik ska man öva tills grannarna blir rörda. Eller flyttar.', lines: [
                    ['prinsessen', 'Skalor. Tre gånger. Dur och moll. Pappa slår takten med foten i rummet intill och låtsas att han inte lyssnar.'],
                    ['prinsessen', 'Sist ett litet stycke av Carl Nielsen. Det är ju ändå vårt.']] },
                brev: { who: 'prinsessen', again: 'Breven är klara. Det finns alltid fler, men de får vänta till i morgon.', lines: [
                    ['prinsessen', 'Tackbrev, fyra stycken. En skolklass i Odense har ritat Amalienborg med tolv fönster för lite.'],
                    ['prinsessen', 'Jag skriver: Kære alle sammen, tusind tak. Och så klistrar jag på frimærket med fars profil. Han får en tunga för det.']] },
                hund: { who: 'prinsessen', again: 'Fido har redan ätit. Han ser ändå uttråkat anklagande ut.', lines: [
                    ['prinsessen', 'Fido! En kex, men inte två. Doktorn har sagt det.'],
                    ['prinsessen', 'Han tittar som om jag hade lovat honom hela Jylland.']] },
            };
        },
        interact: chores(P, 4, function (c) {
            const fx = this.fx;
            c.seq([
                ['prinsessen', 'Så, det var det. Nu hinner jag stå i fönstret och se på vaktavlösningen, innan middagen.'],
                ['berattare', 'Och då, ovanför Slotsholmen, hörs ett ljud som inte hör hemma i en kunglig förmiddag.']
            ], () => {
                fx.flyStart = fx.t || 0; fx.flyOn = true; fx.plane.visible = true;
                c.seq([
                    ['prinsessen', 'Vad i hela...?'],
                    ['berattare', 'Ett litet, tjutande flygplan med svenska kokarder drar fram över Amalienborgs Slotsplads, så lågt att pelargonierna lägger sig ner. Kristallkronan sjunger. Fido gömmer sig under flygeln.'],
                    ['prinsessen', 'Det flyger... upp och ner? Och där, i hytten, sitter två pojkar. Den ene ger mig en liten vinkning.'],
                    ['prinsessen', 'Mor kommer att få en synkope. Och far, far kommer att vilja prova.']
                ], () => { c.set('amalDone'); c.go('scene5_harpsund'); });
            });
        }),
        update(dt, t) {
            const fx = this.fx, R = window.Renderer;
            fx.t = t;
            if (fx.flyOn) {
                const k = (t - fx.flyStart) / 5.5;
                fx.plane.position.x = -14 + k * 28; fx.plane.rotation.z = -0.25 + Math.sin(k * 6) * 0.3;
                if (k > 1) { fx.flyOn = false; fx.plane.visible = false; }
                const sh = k < 1 ? 0.06 : 0; R.roomGroup.position.set(Math.sin(t * 55) * sh, Math.cos(t * 61) * sh, 0);
                if (fx.chand) fx.chand.position.x = 0.2 + Math.sin(t * 40) * 0.12 * (k < 1 ? 1 : 0);
                fx.flowers.forEach((f, i) => { f.position.y = 1.2 - Math.min(0.5, k) * 0.5; });
            } else if (R.roomGroup.position.x !== 0 && !fx.flyOn) R.roomGroup.position.set(0, 0, 0);
        },
        hotspots: {
            klocka: { look: ['prinsessen', 'Golvuret går fem minuter efter. Det har det gjort sedan min farfar. Då hinner man alltid dit i tid.'] }
        }
    });

    // ==================================================================
    // 2. HARPSUND — statsministerns dag
    // ==================================================================
    const H = 'harp';
    makeScene({
        id: 'scene5_harpsund', fog: [0x6a7a50, 0.012], grade: GRADE(2.0),
        playAs: ['erlander', { kind: 'teen', portrait: 'erlander', tie: 0x7a1c22, jacketColor: 0x4a4036, shirtColor: 0xf0ecdf, pantsColor: 0x23262c, hairColor: 0xb8b8b8, heightScale: 1.0, shoulderScale: 1.12, jawWidth: 1.12 }],
        starts: { default: [240, 640, 'right'] },
        intro: [
            { speaker: 'berattare', text: 'Harpsund, vid Hallsjön i Södermanland. Statsministern har lämnat Stockholm för att tänka klart. Det är nästan tyst. Nästan.' },
            { speaker: 'erlander', text: 'Några ärenden före middagen: betänkandena, pipan, fisket och dagboken. Samhället kan inte styras utan pipa.' }
        ],
        build(R, gs) {
            const room = R.roomGroup;
            room.add(skyDome([[0, '#6a9ac8'], [0.6, '#bcd8e6'], [1, '#e8ecd8']]));
            room.add(new T.HemisphereLight(0xe8f0d8, 0x4a5a30, 1.0));
            const sun = new T.DirectionalLight(0xfff0cc, 1.3); sun.position.set(-4, 9, 5); sun.castShadow = true; room.add(sun);
            const gr = new T.Mesh(new T.PlaneGeometry(50, 22), mat(0x5a8a3a, 0.95)); gr.rotation.x = -Math.PI / 2; gr.position.z = -3; gr.receiveShadow = true; room.add(gr);
            // Sjön
            this.fx.lake = new T.Mesh(new T.PlaneGeometry(40, 9), new T.MeshStandardMaterial({ color: 0x4a7a9a, roughness: 0.15, metalness: 0.3 }));
            this.fx.lake.rotation.x = -Math.PI / 2; this.fx.lake.position.set(0, 0.02, -8.5); room.add(this.fx.lake);
            // Skogsridå
            for (let i = 0; i < 14; i++) { const s = 2.4 + Math.random() * 1.4; cyl(room, 0.2, 0.3, 1.2, -12 + i * 1.9, 0.6, -13, mat(0x4a3220, 0.9)); put(room, new T.Mesh(new T.ConeGeometry(s * 0.6, s * 2.2, 8), mat(0x2a5a30, 0.9)), -12 + i * 1.9, s * 1.2, -13); }
            // Huvudbyggnad (gul träveranda)
            const house = new T.Group();
            box(house, 9, 3.6, 3.2, 0, 1.8, 0, mat(0xe8d49a, 0.9));
            box(house, 9.6, 0.4, 3.8, 0, 3.8, 0, mat(0x6a2a22, 0.7));
            for (let i = 0; i < 4; i++) box(house, 1.2, 1.4, 0.1, -3.3 + i * 2.2, 2.0, 1.62, glow(0xffe8a8));
            box(house, 9.4, 0.15, 1.4, 0, 0.8, 2.2, mat(0x8a6a3a, 0.8));
            house.position.set(-1.2, 0, -5.0); room.add(house);
            // Veranda: bord med papper (1), pipa (2)
            const tab = box(room, 2.2, 0.15, 1.0, -1.0, 1.0, -2.2, mat(0x7a5a30, 0.7));
            [-1.9, -0.1].forEach(x => { box(room, 0.1, 1.0, 0.1, x, 0.5, -2.45, mat(0x5a3a1a, 0.8)); box(room, 0.1, 1.0, 0.1, x, 0.5, -1.95, mat(0x5a3a1a, 0.8)); });
            const papers = box(room, 0.8, 0.22, 0.6, -1.5, 1.2, -2.2, mat(0xf4f0e0, 0.9));
            const pipe = box(room, 0.4, 0.08, 0.1, -0.4, 1.12, -2.2, mat(0x2a1a10, 0.4, 0.2));
            ball(room, 0.1, -0.2, 1.16, -2.2, mat(0x2a1a10, 0.4, 0.2));
            hot(papers, 'papper', 'Betänkandena', -1.5); hot(pipe, 'pipa', 'Pipan', -0.4);
            // Brygga + fiskespö (3)
            const pier = box(room, 3.4, 0.2, 1.2, 4.4, 0.2, -5.6, mat(0x8a6a3a, 0.8));
            const rod = cyl(room, 0.025, 0.04, 2.6, 5.4, 1.4, -5.3, mat(0x6a4a20, 0.6), 8); rod.rotation.z = -0.5;
            hot(rod, 'fiske', 'Fiskespöt på bryggan', 4.4); hot(pier, 'brygga', 'Bryggan', 4.4);
            this.fx.bob = ball(room, 0.07, 6.5, 0.1, -5.0, mat(0xd23a4a, 0.5));
            // Skrivbord inne på verandan: dagbok (4)
            const dbook = box(room, 0.7, 0.1, 0.5, -3.4, 1.05, -3.2, mat(0x3a2a22, 0.6));
            box(room, 1.6, 1.0, 0.8, -3.4, 0.5, -3.2, mat(0x6a4a2a, 0.6));
            hot(dbook, 'dagbok', 'Dagboken', -3.4);
            // Telefon (finalen), kanna
            const phone = box(room, 0.4, 0.25, 0.3, -1.9, 1.15, -2.2, mat(0x111111, 0.3, 0.5)); hot(phone, 'harp_telefon', 'Telefonen', -1.9);
            this.chores = {
                papper: { who: 'erlander', again: 'Betänkandena är avverkade. Nästa utredning börjar i morgon.', lines: [
                    ['erlander', 'Ett betänkande om trafiken, ett om skolan, ett om var vi ska gräva för de nya bostäderna. Det är mycket Sverige i en hög.'],
                    ['erlander', 'Jag lägger det på högen "Tänker på det". Den är väldigt hög.']] },
                pipa: { who: 'erlander', again: 'Pipan brinner så fint. Inga regeringskriser före fyra.', lines: [
                    ['erlander', 'Pipan. En statsminister utan pipa är bara en man med ett problem.'],
                    ['erlander', 'Tre drag. Lugnet kommer. Folkhemmet också, med lite tur.']] },
                fiske: { who: 'erlander', again: 'Flötet ligger stilla. En gädda som funderar. Jag respekterar det.', lines: [
                    ['erlander', 'Jag sätter mig på bryggan med spöet. Hallsjön ligger blank. Det är bara jag och en eventuell abborre.'],
                    ['erlander', 'Inget nappar. Det är underbart. Ingen ringer, ingen kräver.']] },
                dagbok: { who: 'erlander', again: 'Dagboken är skriven. Historien får vänta på mig.', lines: [
                    ['erlander', 'Dagboken. Jag skriver ner det viktiga: vem sa vad, och vem som skulle ha sagt något annat.'],
                    ['erlander', 'Idag skriver jag bara: "Stilla dag. Fridfullt. Misstänkt."']] },
            };
        },
        interact: chores(H, 4, function (c) {
            const fx = this.fx;
            c.seq([
                ['erlander', 'Fyra ärenden, noll krig. Jag tror jag förtjänar en kopp kaffe.'],
                ['berattare', 'Och då ringer telefonen. Inte den vanliga signalen, utan den långa, den som betyder Stockholm eller Köpenhamn.']
            ], () => {
                fx.rumble = 5;
                c.seq([
                    ['kampmann', 'Tage? Det er Viggo. Et svensk flyvemaskine har lige fløjet under bølgerne i Øresund. Og vores konge vil gerne vide, om det er en militær aktion.'],
                    ['erlander', 'Svenskt, säger du? Från Saab? Utan flygvapnets vetskap? Då är det en tonårig ungdom, Viggo. De är farligare än kärnvapen.'],
                    ['kampmann', 'Skal vi bringe dem ned?'],
                    ['erlander', 'Nej. Låt dem flyga. Jag har aldrig kunnat stoppa en tonåring. Det kan ingen. Men vi kan alltid se till att det finns kaffe när de landar.'],
                    ['berattare', 'Från Hallsjön hörs, långt borta, ett dovt åskliknande dån. Flötet gungar. En abborre rycker till.']
                ], () => { c.set('harpDone'); c.go('scene4_nordsjon'); });
            });
        }),
        update(dt, t) {
            const fx = this.fx;
            if (fx.bob) fx.bob.position.y = 0.1 + Math.sin(t * 1.4) * 0.015 + (fx.rumble ? Math.sin(t * 30) * 0.04 : 0);
            if (fx.lake) fx.lake.material.color.setHex(0x4a7a9a);
        },
        hotspots: {
            harp_telefon: { look: ['erlander', 'Telefonen. Så länge den tiger, är landet i gott skick.'] },
            brygga: { look: ['erlander', 'Bryggan har sett fler stora beslut än riksdagen. Fast inget av dem har lett till något.'] }
        }
    });

    // ==================================================================
    // 3. OVALA RUMMET — presidentens dag
    // ==================================================================
    const O = 'oval';
    makeScene({
        id: 'scene5_ovala', fog: [0x20283a, 0.008], grade: GRADE(1.9),
        playAs: ['kennedy', { kind: 'teen', portrait: 'kennedy', tie: 0x1a1a22, jacketColor: 0x23283a, shirtColor: 0xffffff, pantsColor: 0x23283a, hairColor: 0x9a5a34, heightScale: 1.08, shoulderScale: 1.0, jawWidth: 1.0 }],
        starts: { default: [260, 640, 'right'] },
        intro: [
            { speaker: 'berattare', text: 'Ovala rummet, Vita huset. President Kennedy har några minuter mellan två möten. Det är något han sällan har.' },
            { speaker: 'kennedy', text: 'Först ryggen, sedan pärmen, sedan globen. Och så kokosnöten. Kokosnöten måste alltid kollas.' }
        ],
        build(R, gs) {
            const room = hall(R, { floor: 0x2a3a5a, wall: 0xe8e0c4, panel: 0xc8b890, key: 0xffffff, hemi: 0xfff8e8 });
            // Fönster mot Rosenträdgården
            this.fx.win = windowSky(room, -1.2, 3.2, 4.6, 3.0, [[0, '#8ab4e0'], [0.6, '#cfe4f0'], [1, '#8aa860']]);
            sign(room, 'THE WHITE HOUSE', 2.8, 0.4, 3.6, 4.7, -5.0, { bg: '#1a2a5a', fg: '#ffffff', font: 30 });
            // Flagga
            box(room, 0.1, 3.4, 0.1, 5.8, 1.7, -4.4, mat(0x6a5030, 0.6)); box(room, 1.3, 0.9, 0.05, 5.8 + 0.7, 3.0, -4.4, mat(0x1a2a8a, 0.7));
            // Skrivbord (kokosnöt, pärm)
            const desk = box(room, 3.6, 1.1, 1.6, 0.8, 0.55, -3.0, mat(0x5a3a1a, 0.5, 0.1));
            const coco = ball(room, 0.17, 2.0, 1.28, -3.0, mat(0x6a4a2a, 0.9)); coco.scale.set(1, 0.8, 0.8);
            const binder = box(room, 0.8, 0.12, 0.6, -0.2, 1.16, -3.0, mat(0x6a1a22, 0.7));
            hot(coco, 'kokos', 'Kokosnöten (PT-109)', 2.0); hot(binder, 'parm', 'Briefingpärmen', -0.2);
            // Gungstol
            const rock = new T.Group();
            box(rock, 0.9, 0.12, 0.8, 0, 0.55, 0, mat(0x7a2a22, 0.8)); box(rock, 0.9, 1.0, 0.1, 0, 1.1, -0.4, mat(0x7a2a22, 0.8));
            [-0.4, 0.4].forEach(x => cyl(rock, 0.05, 0.05, 0.9, x, 0.15, 0, mat(0x3a2a18, 0.7), 8).rotation.x = Math.PI / 2);
            rock.position.set(-4.0, 0, -2.2); room.add(rock); this.fx.rock = rock;
            hot(rock.children[0], 'gungstol', 'Gungstolen', -4.0);
            // Glob
            const globe = ball(room, 0.55, -6.2, 1.3, -3.4, mat(0x3a6aa0, 0.5));
            box(room, 0.1, 1.0, 0.1, -6.2, 0.6, -3.4, mat(0x6a4a20, 0.6));
            hot(globe, 'glob', 'Globen', -6.2);
            // Röd telefon
            const phone = box(room, 0.5, 0.25, 0.4, -1.2, 1.24, -3.0, mat(0xc01818, 0.4, 0.3));
            hot(phone, 'ovala_telefon', 'Den röda telefonen', -1.2);
            // Kennedys scenpojke
            person(R, 'sekreterare', { kind: 'woman', jacketColor: 0x4a4a6a, hairColor: 0x5a3a22 }, 4.2, 0, -2.6, -0.4, 1.0, { id: 'sekreterare_npc', name: 'Sekreteraren', walkX: px(4.2), walkY: 600 });
            this.chores = {
                gungstol: { who: 'kennedy', again: 'Ryggen säger tack. Eller åtminstone mindre nej än annars.', lines: [
                    ['kennedy', 'Gungstolen. Läkaren säger att den är bra för ryggen. Jag säger att den är bra för sinnet. Vi har olika bevisbörda.'],
                    ['kennedy', 'Tjugo gungningar. Världen kan vänta. Den gör ändå det.']] },
                parm: { who: 'kennedy', again: 'Pärmen är genomläst. Resten av världen är det inte.', lines: [
                    ['kennedy', 'Dagens PM: Berlin, Laos, Kuba och jordbrukspolitik. Fyra problem på ett papper. Det är nästan effektivt.'],
                    ['kennedy', 'Jag skriver i marginalen: "Fråga Bobby." Det gör jag på varje sida.']] },
                glob: { who: 'kennedy', again: 'Världen är stor. Och just nu på väg att bli mycket mindre.', lines: [
                    ['kennedy', 'Jag snurrar på globen och sätter fingret på måfå. Stilla havet. Där finns åtminstone inga ministrar.'],
                    ['kennedy', 'En dag ska jag fråga varför man alltid hamnar i Afrika.']] },
                kokos: { who: 'kennedy', again: 'Kokosnöten är trygg. En liten påminnelse om att alla kan bli räddade.', lines: [
                    ['kennedy', 'Kokosnöten från Salomonöarna. Skal, snöre och ett meddelande, ristat med en kniv. Den räddade mig en gång.'],
                    ['kennedy', 'Nu räddar den mig varje dag från att ta mig själv på allvar.']] },
            };
        },
        interact: chores(O, 4, function (c) {
            const fx = this.fx;
            c.seq([
                ['kennedy', 'Fyra saker och ingen kris. Det måste vara rekord.'],
                ['berattare', 'Och då lyfter den röda telefonen av sig själv. Så säger i alla fall alla som varit med om det.']
            ], () => {
                c.seq([
                    ['baudouin', 'Monsieur le Président! Un avion suédois a écrit DAG au-dessus de mon palais!'],
                    ['kennedy', 'Baudouin, take it easy. DAG means day. In Swedish. It is positive.'],
                    ['baudouin', 'Il y avait deux garçons. Et un moteur de soixante et un!'],
                    ['kennedy', 'Two boys, one engine and a lot of smoke. Honestly, I envy them. Fine. Send two Phantoms. Escort them. And find me a Swede who understands English, because I would like to meet them.'],
                    ['sekreterare', 'Mr. President, the Secretary of State is calling about Berlin.'],
                    ['kennedy', 'Tell him to hold. There are two kids over Belgium and I am winning the day.']
                ], () => { c.set('ovalDone'); c.go('scene4_fantomer'); });
            });
        }),
        update(dt, t) { if (this.fx.rock) this.fx.rock.rotation.z = Math.sin(t * 1.6) * 0.04; },
        hotspots: {
            sekreterare_npc: { look: ['kennedy', 'Min sekreterare vet allt. Hon kan fråga mig vad jag ska göra. Det gör hon inte, vilket är ännu bättre.'], other: ['sekreterare', 'Mr. President, Berlin is waiting.'] },
            ovala_telefon: { look: ['kennedy', 'Den röda telefonen. Tyvärr kopplad till alla som inte vill ha mig lugn.'] }
        }
    });
})();
