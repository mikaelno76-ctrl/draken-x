/**
 * ============================================================================
 * DRAKEN X — AKT II–VIII: MELLANSPEL OCH MARKSCENER (första utkast)
 *
 * Mellanspel (cutscene-läge, utan hjältarna): Köpenhamn, Harpsund (även epilog),
 * Ovala rummet, Nordrhodesias gräns.
 * Spelbara markscener (2.5D): Belgrad, Addis Abeba.
 * ============================================================================
 */
(function () {
    'use strict';
    const K = window.SceneKit;
    const T = THREE;
    const { mat, glow, px, put, box, cyl, ball, canvasTexture, sign, windowLit, skyDome, glowSprite, person, makeScene, hot } = K;

    const GREY = (c, h) => ({ kind: 'teen', jacketColor: c, shirtColor: 0xf0ecdf, pantsColor: 0x23262c, hairColor: 0xb8b8b8, heightScale: h || 1.14, shoulderScale: 1.1, jawWidth: 1.05 });
    const SUIT = (c) => GREY(c);
    const GRADE = (e) => ({ exposure: e, bloom: 0.4, bloomThreshold: 0.9, vignette: 0.4, saturation: 1.08, shadowTint: [0.92, 0.97, 1.08], highTint: [1.1, 1.0, 0.86] });
    const CAM = { pos: [0, 1.7, 5.2], look: [0, 1.45, 0], sway: 0.05, fov: 46 };

    function interior(R, o) {
        const room = R.roomGroup;
        room.add(new T.HemisphereLight(o.hemi || 0xfff0d8, 0x3a2a20, o.hemiI || 0.9));
        const key = new T.DirectionalLight(o.key || 0xffe6c0, o.keyI || 1.2); key.position.set(-3, 6, 5); room.add(key);
        const floor = new T.Mesh(new T.PlaneGeometry(30, 20), mat(o.floor, 0.6, 0.1));
        floor.rotation.x = -Math.PI / 2; floor.position.z = -4; room.add(floor);
        box(room, 30, 8, 0.2, 0, 4, -5, mat(o.wall, 0.9));
        if (o.panel) box(room, 30, 2.2, 0.1, 0, 1.1, -4.9, mat(o.panel, 0.7));
    }
    function nextAfter(id) { return function (c) { c.go(id); }; }

    // ------------------------------------------------------------------
    // KÖPENHAMN — Amalienborg
    // ------------------------------------------------------------------
    makeScene({
        id: 'scene4_kobenhavn', mode: 'cutscene', fog: [0x20283a, 0.01], grade: GRADE(1.6), camera: CAM,
        build(R, gs) {
            window.SceneKitEnsureBag(gs);
            interior(R, { floor: 0x6a2a2a, wall: 0xd8c9a0, panel: 0x7a5a2a });
            [-5, 5].forEach(x => { const c = box(R.roomGroup, 0.9, 3.6, 0.9, x, 1.8, -4.2, mat(0xefe8d4, 0.8)); });
            box(R.roomGroup, 2.2, 1.4, 0.2, 0, 3.1, -4.85, mat(0x9a1a1a, 0.7));
            sign(R.roomGroup, 'AMALIENBORG', 3.2, 0.5, 0, 3.1, -4.7, { bg: '#7a1414', fg: '#ffe9a8', font: 38 });
            person(R, 'danskkung', SUIT(0x1d2f66), -0.9, 0, 0, 0.35, 1.0);
            person(R, 'hovmastare', SUIT(0x15171c), 1.1, 0, 0, -0.35, 1.0);
            const phone = box(R.roomGroup, 0.5, 0.3, 0.4, 0, 0.9, 0.6, mat(0xd4af37, 0.3, 0.5));
        },
        sequence: [
            { speaker: 'berattare', text: 'Köpenhamn, natten mellan den femtonde och sextonde september. Kung Frederik den nionde har just fått ett samtal han inte begripit ett ord av.' },
            { speaker: 'danskkung', text: 'Hvad siger du? Et svensk jagerfly uden pilot har overfaldet Ålborg? Og de unge drenge siger, at det er ungdommens ret?' },
            { speaker: 'hovmastare', text: 'Ja, Deres Majestæt. Och de bad om en kopp kaffe och en bulle.' },
            { speaker: 'danskkung', text: 'Giv dem begge to! Og ring til Erlander. Jeg tror, han behøver en cigar.' }
        ],
        onDone: nextAfter('scene4_harpsund'),
        hotspots: {}
    });

    // ------------------------------------------------------------------
    // HARPSUND — akt II och epilog (flaggan epilogReady)
    // ------------------------------------------------------------------
    makeScene({
        id: 'scene4_harpsund', mode: 'cutscene', fog: [0x3a4a30, 0.01], grade: GRADE(1.7), camera: CAM,
        build(R, gs) {
            interior(R, { floor: 0x5a3a22, wall: 0x6a4a2a, panel: 0x3a2412, key: 0xffd9a0 });
            // Brasa och fåtöljer
            box(R.roomGroup, 3, 2.2, 0.6, 3.4, 1.1, -4.6, mat(0x3a3a3a, 0.9));
            const fire = glowSprite(0xff8a30, 2.4); fire.position.set(3.4, 0.7, -4.2); R.roomGroup.add(fire); this.fx.fire = fire;
            box(R.roomGroup, 1.1, 0.7, 1.0, -1.2, 0.35, -0.5, mat(0x7a2a22, 0.8));
            box(R.roomGroup, 1.1, 0.7, 1.0, 1.2, 0.35, -0.5, mat(0x7a2a22, 0.8));
            const epi = gs.getFlag('epilogReady');
            person(R, 'erlander', SUIT(0x4a4036), -1.2, 0.35, -0.5, 0.3, 0.92);
            person(R, epi ? 'kennedy' : 'kampmann', SUIT(epi ? 0x23283a : 0x3a4a5a), 1.2, 0.35, -0.5, -0.3, 0.92);
            this.fx.epi = epi;
        },
        update(dt, t) { if (this.fx.fire) this.fx.fire.scale.setScalar(2.2 + Math.sin(t * 9) * 0.25); },
        onEnter() {
            const gs = window.GameState, V = window.VoiceEngine;
            if (gs.getFlag('epilogReady')) {
                if (gs.getFlag('slutSeen')) return;
                gs.setFlag('slutSeen');
                V.speakSequence([
                    { speaker: 'berattare', text: 'Harpsund, tre veckor senare. Statsministerns lantliga residens luktar tobak, björkved och diplomati.' },
                    { speaker: 'kennedy', text: 'Tage, tell me honestly. How long did you say those boys had been in cadet school?' },
                    { speaker: 'erlander', text: 'Tre år, president Kennedy. Kadettskola. Och ett mässingsnyckel från farfar.' },
                    { speaker: 'kennedy', text: 'Three years! Then I want them at the Bay of Pigs next spring.' },
                    { speaker: 'erlander', text: 'Jag misstänker att deras mammor har andra planer. Och nu ringer det från Amalienborg igen.' },
                    { speaker: 'berattare', text: 'Och i Köpenhamn står Conny med en hink kitt och försöker laga Amalienborgs fönster. Lasse håller i stegen. Det är inte hans bästa dag.' },
                    { speaker: 'berattare', text: 'DRAKEN X: TORS VREDE. SLUT. Tack för att du flög med.' }
                ]);
                return;
            }
            if (gs.getFlag('scene4_harpsundDone')) return;
            V.speakSequence([
                { speaker: 'berattare', text: 'Harpsund. Statsminister Erlander sitter vid brasan med danske kollegan Kampmann. Det är sent. Telefonen ringer ständigt.' },
                { speaker: 'kampmann', text: 'Tage, vi har två svenska pojkar i ett hemligt flygplan som flyger mot Belgien. Ska vi stoppa dem?' },
                { speaker: 'erlander', text: 'Stoppa? Nej, Viggo. Man kan inte stoppa ungdomen. Man kan bara se till att de har tillräckligt med bränsle.' },
                { speaker: 'kampmann', text: 'Och om de krockar med Atlantpakten?' },
                { speaker: 'erlander', text: 'Då säger vi att det var en övning. Alla tror på det om man säger det med pipa i mun.' }
            ], () => { gs.setFlag('scene4_harpsundDone'); window.GoTo('scene4_nordsjon'); });
        },
        hotspots: {}
    });

    // ------------------------------------------------------------------
    // OVALA RUMMET
    // ------------------------------------------------------------------
    makeScene({
        id: 'scene4_ovala', mode: 'cutscene', fog: [0x20283a, 0.008], grade: GRADE(1.7), camera: CAM,
        build(R, gs) {
            interior(R, { floor: 0x2a3a5a, wall: 0xe8e0c4, panel: 0xc8b890, key: 0xffffff });
            box(R.roomGroup, 3.2, 1.0, 1.4, 0, 0.5, -1.2, mat(0x5a3a1a, 0.5, 0.1));       // skrivbordet
            sign(R.roomGroup, 'THE WHITE HOUSE', 3, 0.45, 0, 3.4, -4.8, { bg: '#1a2a5a', fg: '#ffffff', font: 34 });
            const flag = box(R.roomGroup, 1.4, 1.0, 0.05, -3.2, 2.4, -4.7, mat(0x1a2a8a, 0.7));
            person(R, 'kennedy', SUIT(0x23283a), 0, 0, -2.0, 0, 1.0);
            const ph = box(R.roomGroup, 0.5, 0.2, 0.3, 0.9, 1.08, -1.0, mat(0x111111, 0.4, 0.4));
        },
        sequence: [
            { speaker: 'berattare', text: 'Ovala rummet. Det är sen kväll i Washington.' },
            { speaker: 'baudouin', text: 'Monsieur le Président! Un avion suédois a écrit DAG au-dessus de mon palais!' },
            { speaker: 'kennedy', text: 'Baudouin, take it easy. DAG means day. In Sweden. It is positive.' },
            { speaker: 'baudouin', text: 'Et si je vous disais que le plan a un moteur de soixante-et-un?' },
            { speaker: 'kennedy', text: 'Then he has taste. Send two Phantoms. Escort them. And bring me a Swede who understands English.' }
        ],
        onDone: nextAfter('scene4_fantomer'),
        hotspots: {}
    });

    // ------------------------------------------------------------------
    // BELGRAD — Titos trädgård (spelbar)
    // ------------------------------------------------------------------
    makeScene({
        id: 'scene4_belgrad', fog: [0xb8a878, 0.012], grade: GRADE(2.0),
        starts: { default: [200, 640, 'right'] },
        intro: [
            { speaker: 'conny', text: 'Belgrad. Någon pekar på oss med en gaffel.' },
            { speaker: 'lasse', text: 'Det är Tito. Han vill att vi äter. Det är aldrig en bra signal.' }
        ],
        build(R, gs) {
            const room = R.roomGroup;
            room.add(new T.HemisphereLight(0xfff0c8, 0x6a5a3a, 1.0));
            const sun = new T.DirectionalLight(0xffe0a0, 1.2); sun.position.set(-4, 9, 5); room.add(sun);
            const gr = new T.Mesh(new T.PlaneGeometry(40, 22), mat(0x6a7a3a, 0.9)); gr.rotation.x = -Math.PI / 2; gr.position.z = -3; room.add(gr);
            room.add(skyDome([[0, '#5a8ac8'], [0.6, '#aac8e8'], [1, '#f0e0b8']]));
            box(room, 14, 4.2, 0.4, 0, 2.1, -5.2, mat(0xe0d8c0, 0.9));
            for (let i = 0; i < 6; i++) windowLit(room, 1.0, 1.4, -5.2 + i * 2.1, 2.4, -4.95, 0xfff2c0);
            box(room, 6, 0.8, 0.4, 0, 4.4, -5.2, mat(0x8a2a24, 0.7));
            // Festbord
            const table = box(room, 4.2, 0.12, 1.2, 0.4, 1.0, -1.0, mat(0xf2ead2, 0.9));
            [-1.5, 2.3].forEach(x => { box(room, 0.1, 1.0, 0.1, x, 0.5, -0.5, mat(0x5a3a22, 0.8)); box(room, 0.1, 1.0, 0.1, x, 0.5, -1.5, mat(0x5a3a22, 0.8)); });
            // Ajvar-skål (röd), champagne (grön flaska)
            const bowl = cyl(room, 0.35, 0.22, 0.2, -0.5, 1.16, -1.0, mat(0xd0d0d0, 0.4, 0.4));
            const ajvar = cyl(room, 0.3, 0.3, 0.04, -0.5, 1.27, -1.0, mat(0xd23a18, 0.7));
            const bottle = cyl(room, 0.08, 0.1, 0.5, 1.6, 1.3, -1.0, mat(0x1a4a22, 0.2, 0.3));
            const bt = cyl(room, 0.03, 0.04, 0.2, 1.6, 1.65, -1.0, mat(0x1a4a22, 0.2, 0.3));
            this.fx.bottle = [bottle, bt];
            const tito = person(R, 'tito', GREY(0xe8e4d8, 1.1), 0.6, 0, -2.2, 0, 1.0, { id: 'tito_npc', name: 'Marskalk Tito', walkX: px(0.6), walkY: 600 });
            // Avgående plan
            const plane = box(room, 3.4, 0.5, 1.2, 5.2, 0.4, -2.2, mat(0x6a7078, 0.4, 0.3));
            hot(bowl, 'belgrad_ajvar', 'Skål med ajvar', -0.5);
            hot(table, 'belgrad_bord', 'Titos festbord', 0.4);
            if (!gs.hasItem('tito_champagne')) hot(bottle, 'belgrad_champagne', 'Champagneflaska (Titos)', 1.6);
            hot(plane, 'belgrad_plan', 'Tors Vrede', 5.2);
        },
        interact(c, id, verb) {
            const gs = c.gs;
            if (id === 'belgrad_ajvar' && (verb === 'ANVÄND' || verb === 'PLOCKA UPP' || verb === 'ÖPPNA')) {
                if (c.flag('belgradAte')) { c.say('lasse', 'Mer ajvar? Min mage vädjar om nåd.'); return true; }
                c.set('belgradAte');
                c.seq([
                    ['conny', 'Ät, Lasse! Det här är diplomati. Jag har redan tre portioner.'],
                    ['lasse', 'Det smakar paprika, vitlök och... sekunder. Jag ser Tito nicka. Han är nöjd.'],
                    ['tito', 'Bravo, dečko! Kom hit med dina papper, så skriver jag under rekvisitionen på bensin.']
                ]);
                return true;
            }
            if (id === 'tito_npc' && (verb === 'PRATA MED' || verb === 'ANVÄND')) {
                if (!c.flag('belgradAte')) { c.say('tito', 'Först äter vi. Sedan pratar vi. Så fungerar Jugoslavien.'); return true; }
                if (c.flag('belgradReq')) { c.say('tito', 'Rekvisitionen är skriven. Ta flaskan som tack, så kommer ni i alla fall ihåg mig.'); return true; }
                c.set('belgradReq');
                c.seq([
                    ['tito', 'Här: Rekvisition 1961, trehundra liter bensin till svenska flygande tonåringar. Och ta en flaska av min bästa champagne. Den är inte särskilt god, men den har bra botten.'],
                    ['lasse', 'Vi tackar och bockar. Conny, kom!']
                ]);
                return true;
            }
            if (id === 'belgrad_champagne' && (verb === 'PLOCKA UPP' || verb === 'ANVÄND')) {
                if (!c.flag('belgradReq')) { c.say('lasse', 'Jag stjäl inte vin från en marskalk. Inte innan han bett mig.'); return true; }
                c.give('tito_champagne');
                this.fx.bottle.forEach(m => { m.visible = false; });
                c.say('lasse', 'Titos champagne i kappsäcken. Och på botten står "Dobar Zvuk".');
                return true;
            }
            if (id === 'belgrad_plan') {
                if (!c.has('tito_champagne')) { c.say('conny', 'Vi har inte Titos flaska än. Jag har en känsla av att vi behöver den.'); return true; }
                c.seq([['conny', 'Lasse, ombord! Bensin, champagne och ajvar. Nästa stopp Medelhavet!']], () => c.go('scene4_medelhavet'));
                return true;
            }
            return false;
        },
        hotspots: { belgrad_bord: { look: ['conny', 'Dignande bord: ajvar, grillade korvar och någonting som ser ut som bröd men beter sig som betong.'] } }
    });

    // ------------------------------------------------------------------
    // ADDIS ABEBA — kejsarpalatset (spelbar)
    // ------------------------------------------------------------------
    makeScene({
        id: 'scene4_addis', fog: [0xe0b070, 0.012], grade: GRADE(2.0),
        starts: { default: [200, 640, 'right'] },
        intro: [
            { speaker: 'lasse', text: 'Addis Abeba. Kejsar Haile Selassie har sett oss landa och ringer redan efter honnörsmusik.' },
            { speaker: 'conny', text: 'Han har ett lejon. Jag tänker inte röra det.' }
        ],
        build(R, gs) {
            const room = R.roomGroup;
            room.add(new T.HemisphereLight(0xfff0c0, 0x7a4a20, 1.0));
            const sun = new T.DirectionalLight(0xffd890, 1.3); sun.position.set(-4, 9, 5); room.add(sun);
            const fl = new T.Mesh(new T.PlaneGeometry(40, 22), mat(0xb08a58, 0.8)); fl.rotation.x = -Math.PI / 2; fl.position.z = -3; room.add(fl);
            room.add(skyDome([[0, '#c88a50'], [0.5, '#f0c890'], [1, '#fff0d0']]));
            box(room, 14, 5, 0.4, 0, 2.5, -5.2, mat(0xf0e0b8, 0.9));
            for (let i = 0; i < 4; i++) cyl(room, 0.28, 0.3, 4.2, -5 + i * 3.3, 2.1, -4.6, mat(0xfff0d0, 0.7));
            box(room, 14.4, 0.35, 0.6, 0, 5.0, -5.0, mat(0x2a7a3a, 0.7));
            box(room, 14.4, 0.2, 0.6, 0, 5.3, -5.0, mat(0xe8c020, 0.7));
            box(room, 14.4, 0.15, 0.6, 0, 5.5, -5.0, mat(0xc02020, 0.7));
            // Tron + kejsare
            const throne = box(room, 1.4, 2.2, 0.6, -3.0, 1.1, -3.8, mat(0xd4af37, 0.3, 0.5));
            person(R, 'kejsare', GREY(0x6a2a1a, 0.95), -3.0, 0.55, -3.2, 0, 0.9);
            const prin = person(R, 'prinsessa', { kind: 'woman', dressColor: 0x2a7a5a }, 0.4, 0, -2.2, 0, 1.0, { id: 'prinsessa_npc', name: 'Prinsessan', walkX: px(0.4), walkY: 600 });
            const kock = person(R, 'kock', GREY(0xf0f0f0, 1.0), 3.4, 0, -2.4, -0.4, 1.0, { id: 'kock_npc', name: 'Palatskocken', walkX: px(3.4), walkY: 600 });
            // Guldtelefon
            const tel = box(room, 0.6, 0.35, 0.5, 5.0, 1.0, -2.0, mat(0xd4af37, 0.25, 0.6));
            box(room, 0.7, 1.0, 0.7, 5.0, 0.5, -2.0, mat(0x6a3a1a, 0.7));
            const lion = box(room, 1.1, 0.7, 0.5, -1.4, 0.35, -2.2, mat(0xc8903a, 0.9));
            hot(throne, 'addis_tron', 'Kejsarens tron', -3.0);
            hot(tel, 'addis_telefon', 'Den gyllene telefonen', 5.0);
            hot(lion, 'addis_lejon', 'Kejsarens lejon', -1.4);
        },
        interact(c, id, verb, item) {
            if (id === 'prinsessa_npc' && (verb === 'PRATA MED' || verb === 'ANVÄND')) {
                if (c.has('selassie_amulett')) { c.say('prinsessa', 'Bär amuletten väl. Den har fått mer respekt än jag.'); return true; }
                c.give('selassie_amulett');
                c.seq([
                    ['prinsessa', 'Du är den som flyger till Katanga? Ta min pappas amulett. Den ger ära och en aning rubbad värdighet.'],
                    ['lasse', 'Tack, prinsessan. Jag lovar att inte tappa den i någon fontän.']
                ]);
                return true;
            }
            if (id === 'kock_npc' && (verb === 'PRATA MED' || verb === 'ANVÄND')) {
                if (c.flag('addisBerbere')) { c.say('kock', 'Berbere är redan i hornet. Gå och ring, pojke!'); return true; }
                c.set('addisBerbere');
                c.seq([
                    ['kock', 'Kejsaren vill ha berbere i varenda soppa, jag tror att jag ska få brända fingrar. Ta lite av kryddan med dig. Den tål både hetta och Danmark.'],
                    ['lasse', 'Jag tar en nypa. Danmark kan behöva lite kryddning.']
                ]);
                return true;
            }
            if (id === 'addis_telefon') {
                if (!c.has('selassie_amulett') || !c.flag('addisBerbere')) { c.say('lasse', 'Den gyllene telefonen vågar jag inte röra utan kejsarens tillåtelse. Jag behöver amuletten från prinsessan och kryddan från kocken.'); return true; }
                if (c.flag('addisCalled')) return true;
                c.set('addisCalled');
                c.seq([
                    ['lasse', 'Jag lyfter luren, visar amuletten och sträcker mig efter berbere.'],
                    ['danskkung', 'Hvem er det? Kong Frederik. Jeg sidder i min pyjamas. Hvad vil du?'],
                    ['lasse', 'Ers majestät, vi behöver tillstånd att flyga genom luftrummet bortom Kongo. Kejsaren bjuder på peppar.'],
                    ['danskkung', 'Tilladelse givet. Men send ikke mere røg over Bryssel!']
                ], () => c.go('scene4_katanga'));
                return true;
            }
            return false;
        },
        hotspots: {
            addis_tron: { look: ['lasse', 'Tronen är i guld. Kejsaren sitter på den med den värdighet som bara gamla män och lejon har.'] },
            addis_lejon: { look: ['conny', 'Lejonet tittar på mig. Jag tittar på dörren.'], other: ['conny', 'Jag tänker inte röra det där lejonet.'] }
        }
    });

    // ------------------------------------------------------------------
    // NORDRHODESIAS GRÄNS — Johansson fångad
    // ------------------------------------------------------------------
    makeScene({
        id: 'scene4_gransen', mode: 'cutscene', fog: [0xb88860, 0.01], grade: GRADE(1.8),
        camera: { pos: [0, 1.7, 5.4], look: [0, 1.3, 0], sway: 0.05, fov: 48 },
        build(R, gs) {
            const room = R.roomGroup;
            room.add(skyDome([[0, '#8a4a2a'], [0.5, '#e0a060'], [1, '#f8d8a0']]));
            room.add(new T.HemisphereLight(0xffe0b0, 0x6a3a20, 1.0));
            const sun = new T.DirectionalLight(0xffd090, 1.3); sun.position.set(-4, 8, 5); room.add(sun);
            const g = new T.Mesh(new T.PlaneGeometry(50, 30), mat(0xa05a30, 0.95)); g.rotation.x = -Math.PI / 2; g.position.z = -6; room.add(g);
            box(room, 0.15, 2.0, 0.15, -4, 1.0, -1.5, mat(0x5a3a1a, 0.8)); box(room, 0.15, 2.0, 0.15, 4, 1.0, -1.5, mat(0x5a3a1a, 0.8));
            box(room, 8, 0.12, 0.12, 0, 1.6, -1.5, mat(0xf0f0f0, 0.7));                       // bom
            sign(room, 'NORDRHODESIA', 3.2, 0.5, 0, 2.4, -1.5, { bg: '#2a1a10', fg: '#f0d890', font: 36 });
            const tank = box(room, 3.4, 1.4, 1.5, 4.2, 0.9, -3.0, mat(0x8a8a7a, 0.4, 0.4));
            cyl(room, 0.6, 0.6, 3.2, 4.2, 1.6, -3.0, mat(0x9a9a8a, 0.4, 0.4)).rotation.z = Math.PI / 2;
            const joh = person(R, 'johansson', { kind: 'cop', heightScale: 1.05 }, 0, 0, 0.5, 0, 1.0, { id: 'johansson_npc', name: 'Kvartersbetjänt Johansson (bunden)', walkX: 640, walkY: 600 });
            const pocket = box(room, 0.3, 0.3, 0.1, 0.4, 0.75, 0.9, glow(0xffd24a)); pocket.visible = true;
            const rope = box(room, 1.1, 0.2, 0.2, 0, 1.0, 0.8, mat(0xc8a060, 0.9));
            [-2.2, -3.0, -3.8].forEach(x => person(R, 'merc' + (x < -3 ? 2 : 1), { kind: 'merc' }, x, 0, 0.0, 0.5, 0.95));
            const R_ = R;
            R.registerInteractive(pocket, { id: 'gransen_ficka', name: 'Johanssons byxficka', walkX: 640, walkY: 600 });
            R.registerInteractive(rope, { id: 'gransen_rep', name: 'Repet runt Johansson', walkX: 640, walkY: 600 });
            R.registerInteractive(tank, { id: 'gransen_tank', name: 'Tankbil', walkX: 640, walkY: 600 });
            this.fx.pocket = pocket; this.fx.rope = rope;
        },
        sequence: [
            { speaker: 'berattare', text: 'Nordrhodesias gräns. Legosoldaterna marscherar, svenska poliser tar emot dem med handbojor och hysteriska utropstecken.' },
            { speaker: 'tankbil', text: 'Stop! Stop! Ni kan inte köra över gränsen med sex ton förbjuden bensin!' },
            { speaker: 'johansson', text: 'Jag är kvartersbetjänt Johansson från Linköping. Jag försökte spärra gränsen med en kon. Jag är bunden.' },
            { speaker: 'kollega', text: 'Han håller en fällkniv i högra byxfickan, men kan inte nå den. Någon behöver hjälpa honom.' }
        ],
        interact(c, id, verb) {
            if (id === 'gransen_ficka') {
                if (c.flag('gransenKniv')) { c.say('johansson', 'Kniven är redan din. Skär försiktigt.'); return true; }
                c.set('gransenKniv');
                this.fx.pocket.visible = false;
                c.say('johansson', 'Där ja! Jag har fällkniven från ungdomen. Den har lärt mig mer än polishögskolan.');
                return true;
            }
            if (id === 'gransen_rep') {
                if (!c.flag('gransenKniv')) { c.say('johansson', 'Repet är för tjockt. Jag behöver nåt vasst. Titta i fickan.'); return true; }
                this.fx.rope.visible = false;
                c.seq([
                    ['johansson', 'Fri! Jag skriver strafföreläggande på hela Katanga!'],
                    ['kollega', 'Legosoldaterna är gripna. Och jag har inte sett nån flygande tonåring alls.'],
                    ['berattare', 'Och i en röd Jaguar-jeep rullar spänningen hem mot Linköping. Konflikten är över. Ungdomen har vunnit.']
                ], () => { c.set('epilogReady'); c.go('scene4_harpsund'); });
                return true;
            }
            if (id === 'gransen_tank') { c.say('tankbil', 'Nobody touches the tanker! It is full of Slivovitz!'); return true; }
            return false;
        },
        hotspots: { johansson_npc: { look: ['johansson', 'Binda en kvartersbetjänt är ett brott mot polisförbundets stadgar.'] } }
    });
})();
