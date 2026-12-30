/**
 * ============================================================================
 * DRAKEN X — VARDAGSKAPITLEN, DEL 4: OVALA RUMMET
 *
 *   scene5_ovala   President John F. Kennedy har några lugna minuter:
 *                  gungstolen, pärmen, globen och kokosnöten. Sedan ringer
 *                  kung Baudouin, en manschettknapp fastnar i skrivbordskanten
 *                  och en kanna iskallt kaffe hamnar i lådan med Pentagons
 *                  hemligaste papper. Efterspelet är spelbart: loss ur
 *                  skrivbordet, läskpapper åt sekreterarna, en lugn cigarr,
 *                  och pilotradion inkopplad i luren.
 *
 * Kennedy skildras som i berättelsen: lugn, kvick och vänlig mitt i röran.
 * Sekreterarna är påhittade.
 * ============================================================================
 */
(function () {
    'use strict';
    const K = window.SceneKit, V = window.Vardag;
    const T = THREE;
    const { mat, glow, px, put, box, cyl, ball, cone, canvasTexture, sign, painted, hot, hotBox, glowSprite, puff, person, makeScene } = K;
    const { GRADE, ACT, interior, tallWindow, picture, chores } = V;

    const O = 'oval';
    const JFK = { kind: 'teen', portrait: 'kennedy', tie: 0x1a1a22, jacketColor: 0x23283a, shirtColor: 0xffffff, pantsColor: 0x23283a, hairColor: 0x9a5a34, heightScale: 1.08, shoulderScale: 1.0, jawWidth: 1.0 };
    const FINCH = { kind: 'woman', jacketColor: 0x4a4a6a, skirtColor: 0x3a3a54, hairColor: 0x5a3a22, hairStyle: 'updo', glasses: true, apron: false, pearls: true };
    const GABLE = { kind: 'woman', jacketColor: 0x7a5a4a, skirtColor: 0x5a4034, hairColor: 0xc8a050, hairStyle: 'bob', apron: false, pearls: false, heightScale: 0.96 };
    const ONKNEES = { thigh: 0.15, knee: 1.75, lean: 0.95, arm: -1.25, elbow: -0.5, head: 0.2, y: -0.5 };
    const setVoice = (k, name, color, pitch) => { K.VOICES[k] = { name, color, lang: 'sv-SE', pitch, rate: 1.0, dialect: 'none' }; if (window.VoiceEngine && window.VoiceEngine.profiles) window.VoiceEngine.profiles[k] = K.VOICES[k]; };
    setVoice('sekreterare', 'MISS FINCH', '#d8d8f0', 1.2); setVoice('sekreterare2', 'MISS GABLE', '#f0d8c8', 1.32);

    function roseGarden(g, w, h) {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6fa8e0'); gr.addColorStop(0.5, '#cfe4f0'); gr.addColorStop(0.55, '#5a8a48'); gr.addColorStop(1, '#3f6a34');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.fillStyle = '#f4f2ea'; for (let i = 0; i < 12; i++) g.fillRect(i * w / 11 - 4, h * 0.3, 9, h * 0.28); g.fillRect(0, h * 0.27, w, 10);
        for (let i = 0; i < 120; i++) { g.fillStyle = ['#e86a7a', '#f4f0e0', '#f0c8d0'][i % 3]; g.beginPath(); g.arc(Math.random() * w, h * (0.62 + Math.random() * 0.14), 2.4, 0, 7); g.fill(); }
        g.fillStyle = '#2f5a2a'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(i * w / 6, h * 0.58, 22, 0, 7); g.fill(); }
    }

    makeScene({
        id: 'scene5_ovala', fog: [0x20283a, 0.006], grade: GRADE(1.7, { bloom: 0.4 }),
        playAs: ['kennedy', JFK], starts: { default: [330, 640, 'right'] },
        ambience: 'hall',
        intro: [
            ['berattare', 'Washington, strax efter lunch samma dag. I Ovala rummet har president Kennedy några minuter mellan två möten. Det är en lyx han sällan får.'],
            ['kennedy', 'Fyra minuter, fyra saker: ryggen, pärmen, globen och kokosnöten. Kokosnöten måste alltid kollas.']
        ],
        build(R, gs) {
            const fx = this.fx;
            const room = interior(R, { floor: 0x4a5a4a, floorRough: 0.95, wall: 0xf0ead6, panel: 0xf4f0e2, panelTrim: 0xe0dac6, hemi: 0xfff8e8, key: 0xffffff, keyI: 0.85, hemiI: 0.85, cornice: 0xffffff });
            // den ovala mattan med sigillet
            const rug = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshStandardMaterial({ map: canvasTexture(512, 512, (g, w, h) => {
                g.fillStyle = '#5a6e60'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8cf9a'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 14, 0, 7); g.stroke();
                g.lineWidth = 5; g.beginPath(); g.arc(w / 2, h / 2, 96, 0, 7); g.stroke(); g.fillStyle = '#d8cf9a';
                for (let i = 0; i < 50; i++) { const a = i / 50 * 6.283; g.beginPath(); g.arc(w / 2 + Math.cos(a) * 80, h / 2 + Math.sin(a) * 80, 3.5, 0, 7); g.fill(); }
                g.beginPath(); g.moveTo(w / 2, h / 2 - 50); g.lineTo(w / 2 + 62, h / 2 - 8); g.lineTo(w / 2 + 20, h / 2); g.lineTo(w / 2 + 16, h / 2 + 46); g.lineTo(w / 2 - 16, h / 2 + 46); g.lineTo(w / 2 - 20, h / 2); g.lineTo(w / 2 - 62, h / 2 - 8); g.closePath(); g.fill();   // örnen, mycket förenklad
            }), roughness: 0.96 }));
            rug.rotation.x = -Math.PI / 2; rug.scale.set(7.2, 2.7, 1); rug.position.set(0.2, 0.012, -1.1); rug.receiveShadow = true; room.add(rug);
            // tre höga fönster mot Rosenträdgården, flaggorna
            const view = canvasTexture(512, 256, roseGarden);
            const part = (u0, u1) => { const t = view.clone(); t.needsUpdate = true; t.repeat.set(u1 - u0, 1); t.offset.set(u0, 0); return t; };
            [[-2.6, 0.02, 0.32], [0.4, 0.34, 0.66], [3.4, 0.68, 0.98]].forEach(([x, u0, u1]) => tallWindow(room, x, 0.7, 2.0, 4.4, { view: part(u0, u1), curtain: 0xa8b09a, curtainDark: 0x8a927e, pelmet: 0xa8b09a, frame: 0xffffff }));
            hotBox(room, 2.0, 4.4, 0.4, 3.4, 2.9, -4.7, 'fonster', 'Fönstret mot Rosenträdgården', 3.4, 'front', 590);
            const flagPole = (x, draw) => { cyl(room, 0.03, 0.03, 3.6, x, 1.8, -4.4, mat(0xb8944a, 0.3, 0.6), 8); cyl(room, 0.2, 0.24, 0.08, x, 0.04, -4.4, mat(0xb8944a, 0.3, 0.6), 14); ball(room, 0.07, x, 3.64, -4.4, mat(0xd4af37, 0.3, 0.6)); const f = painted(room, 1.0, 2.1, x + 0.28, 2.4, -4.35, draw, { res: 64 }); f.rotation.z = 0.07; return f; };
            flagPole(-4.4, (g, w, h) => { g.fillStyle = '#b22234'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) g.fillRect(i * w / 6.5 + w / 13, 0, w / 13, h); g.fillStyle = '#1a2a6a'; g.fillRect(0, 0, w, h * 0.4); g.fillStyle = '#fff'; for (let i = 0; i < 20; i++) g.fillRect(6 + (i % 5) * 12, 8 + Math.floor(i / 5) * 12, 3, 3); });
            flagPole(5.1, (g, w, h) => { g.fillStyle = '#1a2a6a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h * 0.5, 16, 0, 7); g.stroke(); g.fillStyle = '#d8cf9a'; g.fillRect(w / 2 - 6, h * 0.5 - 8, 12, 16); });
            hotBox(room, 1.2, 3.6, 0.4, -4.3, 1.9, -4.3, 'flagga', 'Stjärnbaneret', -4.3, 'front', 590);
            // marinmålning och skeppsmodell
            picture(room, -6.6, 3.7, 1.8, 1.2, (g, w, h) => { g.fillStyle = '#7a9ab8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a4a6a'; g.fillRect(0, h * 0.6, w, h); g.fillStyle = '#f2ede0'; [[0.3, 0.2], [0.55, 0.26], [0.72, 0.3]].forEach(([x, y]) => { g.beginPath(); g.moveTo(w * x, h * y); g.lineTo(w * (x + 0.1), h * 0.6); g.lineTo(w * (x - 0.07), h * 0.6); g.fill(); }); g.fillStyle = '#3a2a1a'; g.fillRect(w * 0.2, h * 0.6, w * 0.62, 6); });
            const ship = new T.Group(); box(ship, 0.9, 0.12, 0.2, 0, 0, 0, mat(0x3a2a1a, 0.6)); [-0.25, 0, 0.25].forEach(x => { cyl(ship, 0.012, 0.012, 0.6, x, 0.33, 0, mat(0x3a2a1a, 0.6), 4); box(ship, 0.2, 0.3, 0.01, x, 0.36, 0, mat(0xf2ede0, 0.9)).castShadow = false; });
            box(room, 1.3, 0.06, 0.4, 6.9, 2.4, -4.8, mat(0xffffff, 0.6)); ship.position.set(6.9, 2.5, -4.8); room.add(ship);
            hotBox(room, 1.2, 0.9, 0.4, 6.9, 2.8, -4.7, 'skepp', 'Skeppsmodellen', 6.5, 'front', 590);

            // Resolute-skrivbordet
            const desk = new T.Group(), oak = mat(0x5a3a1c, 0.45, 0.1), oakD = mat(0x4a2e14, 0.5, 0.1);
            box(desk, 3.4, 0.1, 1.5, 0, 0.98, 0, oak); box(desk, 3.2, 0.9, 1.35, 0, 0.5, 0, oakD);
            const front = painted(desk, 1.2, 0.7, 0, 0.5, 0.69, (g, w, h) => { g.fillStyle = '#4a2e14'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a34'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#8a6a34'; g.beginPath(); g.moveTo(w / 2, h * 0.25); g.lineTo(w * 0.78, h * 0.45); g.lineTo(w * 0.58, h * 0.5); g.lineTo(w * 0.56, h * 0.78); g.lineTo(w * 0.44, h * 0.78); g.lineTo(w * 0.42, h * 0.5); g.lineTo(w * 0.22, h * 0.45); g.closePath(); g.fill(); }, { res: 128 });
            [-1.15, 1.15].forEach(x => { for (let i = 0; i < 3; i++) { box(desk, 0.8, 0.22, 0.03, x, 0.24 + i * 0.26, 0.69, oak); ball(desk, 0.025, x, 0.24 + i * 0.26, 0.72, mat(0xd4af37, 0.3, 0.6)); } });
            // lådan med Pentagons papper (höger, överst), öppen efter olyckan
            fx.drawer = new T.Group(); box(fx.drawer, 0.78, 0.2, 0.7, 0, 0, 0, oak); box(fx.drawer, 0.7, 0.02, 0.62, 0, 0.09, 0, mat(0xf0ecd8, 0.9));
            fx.coffeeIn = box(fx.drawer, 0.68, 0.01, 0.6, 0, 0.105, 0, mat(0x4a2a14, 0.15, 0.3, { transparent: true, opacity: 0.85 })); fx.coffeeIn.visible = false;
            sign(fx.drawer, 'TOP SECRET', 0.5, 0.12, 0, 0.102, 0.1, { bg: '#f0ecd8', fg: '#b81e1e', font: 60, border: false, lit: true, rx: -Math.PI / 2 });
            fx.drawer.position.set(1.15, 0.76, 0.4); desk.add(fx.drawer);
            // på skivan: röd telefon + växel, kaffebricka, läskunderlägg, cigarrlåda, tändare, kokosnöt, pärm
            const phone = new T.Group(); box(phone, 0.34, 0.12, 0.26, 0, 0.06, 0, mat(0xc01818, 0.35, 0.3)); box(phone, 0.42, 0.07, 0.09, 0, 0.17, 0, mat(0xc01818, 0.35, 0.3));
            phone.position.set(-1.25, 1.03, 0.1); desk.add(phone);
            const vx = box(desk, 0.5, 0.14, 0.32, -0.72, 1.1, -0.2, mat(0x2a2e34, 0.4, 0.3)); fx.vxLamps = [0, 1, 2, 3, 4].map(i => { const l = ball(desk, 0.022, -0.9 + i * 0.09, 1.18, -0.1, glow(i === 0 ? 0xff3030 : 0x3a1a1a)); l.castShadow = false; return l; });
            fx.pot = new T.Group(); cyl(fx.pot, 0.1, 0.12, 0.24, 0, 0.12, 0, mat(0xc8ccd2, 0.2, 0.8), 14); cone(fx.pot, 0.1, 0.08, 0, 0.28, 0, mat(0xc8ccd2, 0.2, 0.8), 14); const spo = cyl(fx.pot, 0.02, 0.03, 0.16, 0.14, 0.16, 0, mat(0xc8ccd2, 0.2, 0.8), 6); spo.rotation.z = -0.9;
            box(desk, 0.5, 0.02, 0.34, 0.75, 1.04, -0.35, mat(0xc8ccd2, 0.2, 0.8)); fx.pot.position.set(0.75, 1.05, -0.35); desk.add(fx.pot); cyl(desk, 0.05, 0.04, 0.07, 0.95, 1.08, -0.3, mat(0xffffff, 0.3), 10);
            const blot = box(desk, 0.9, 0.02, 0.6, 0, 1.04, 0.3, mat(0x2a4a3a, 0.8)); fx.blotSheet = box(desk, 0.8, 0.012, 0.5, 0, 1.056, 0.3, mat(0xf0e0e0, 0.95));
            const hum = box(desk, 0.32, 0.14, 0.22, -0.45, 1.1, 0.42, mat(0x6a3a1c, 0.35, 0.1)); box(desk, 0.33, 0.02, 0.23, -0.45, 1.18, 0.42, mat(0x7a4a24, 0.35, 0.1));
            const lighter = cyl(desk, 0.045, 0.055, 0.12, -0.1, 1.09, 0.6, mat(0xd4af37, 0.25, 0.7), 10);
            const coco = ball(desk, 0.13, 1.35, 1.12, -0.1, mat(0x6a4a2a, 0.9)); coco.scale.set(1, 0.7, 0.85); box(desk, 0.3, 0.05, 0.26, 1.35, 1.045, -0.1, mat(0x3a2a1a, 0.5));
            const binder = box(desk, 0.55, 0.08, 0.42, -1.3, 1.07, -0.42, mat(0x1a2a5a, 0.6));
            desk.position.set(0.4, 0, -2.3); room.add(desk);
            const D = (x, y, z) => [0.4 + x, y, -2.3 + z];
            hotBox(room, 0.5, 0.35, 0.4, ...D(-1.25, 1.2, 0.1), 'ovala_telefon', 'Den röda telefonen', -1.0, 'front', 590);
            hotBox(room, 0.55, 0.3, 0.4, ...D(-0.72, 1.25, -0.2), 'vaxel', 'Den hemliga telefonväxeln', -0.4, 'front', 590);
            hotBox(room, 0.55, 0.45, 0.4, ...D(0.8, 1.25, -0.35), 'kanna', 'Silverkannan med kaffe', 1.2, 'front', 590);
            hotBox(room, 0.9, 0.2, 0.6, ...D(0, 1.12, 0.3), 'laskblock', 'Läskunderlägget', 0.4, 'front', 590);
            hotBox(room, 0.36, 0.3, 0.26, ...D(-0.45, 1.2, 0.42), 'humidor', 'Cigarrlådan', -0.2, 'front', 590);
            hot(lighter, 'tandare', 'Bordständaren', 0.2, 'front', 590);
            hotBox(room, 0.4, 0.35, 0.36, ...D(1.35, 1.2, -0.1), 'kokos', 'Kokosnöten från PT-109', 1.8, 'front', 590);
            hotBox(room, 0.6, 0.25, 0.46, ...D(-1.3, 1.2, -0.42), 'parm', 'Briefingpärmen', -1.5, 'front', 590);
            hotBox(room, 0.8, 0.3, 0.8, ...D(1.15, 0.78, 0.75), 'lada', 'Lådan med Pentagons papper', 1.6, 'front', 590);
            fx.cuffHit = hotBox(room, 0.3, 0.3, 0.3, ...D(-1.1, 1.0, 0.72), 'manschett', 'Manschettknappen (fast i skrivbordskanten)', -0.9, 'front', 590);
            fx.cuff = ball(room, 0.03, ...D(-1.1, 1.0, 0.78), mat(0xd4af37, 0.25, 0.8)); fx.cuff.castShadow = false;
            // presidentstolen bakom skrivbordet
            const pc = new T.Group(); box(pc, 0.8, 0.14, 0.7, 0, 0.55, 0, mat(0x1a1a1e, 0.5)); box(pc, 0.8, 1.2, 0.14, 0, 1.2, -0.32, mat(0x1a1a1e, 0.5)); cyl(pc, 0.05, 0.05, 0.5, 0, 0.25, 0, mat(0x8a8f96, 0.3, 0.6), 8);
            pc.position.set(0.4, 0, -3.6); room.add(pc);
            // gungstolen
            fx.rock = new T.Group(); const cane = mat(0xc8a870, 0.8), rw = mat(0x5a3418, 0.5);
            box(fx.rock, 0.7, 0.08, 0.62, 0, 0.5, 0, cane); box(fx.rock, 0.7, 0.95, 0.07, 0, 1.0, -0.32, cane); [-0.38, 0.38].forEach(x => { box(fx.rock, 0.06, 0.06, 0.6, x, 0.74, 0, rw); box(fx.rock, 0.05, 0.5, 0.05, x, 0.25, 0.26, rw); box(fx.rock, 0.05, 0.5, 0.05, x, 0.25, -0.26, rw); const rk = new T.Mesh(new T.TorusGeometry(0.9, 0.03, 6, 16, 0.9), rw); rk.position.set(x, 0.92, 0); rk.rotation.set(0, Math.PI / 2, -Math.PI / 2 - 0.45); fx.rock.add(rk); });
            box(fx.rock, 0.5, 0.06, 0.4, 0, 0.56, 0, mat(0x2a3a5a, 0.9));
            fx.rock.position.set(-4.4, 0, -2.2); fx.rock.rotation.y = 0.5; room.add(fx.rock);
            hotBox(room, 0.9, 1.5, 0.9, -4.4, 0.75, -2.2, 'gungstol', 'Gungstolen', -3.8, 'left', 600);
            // globen
            const gl = new T.Group(); cyl(gl, 0.04, 0.06, 0.9, 0, 0.45, 0, rw, 8); cyl(gl, 0.3, 0.34, 0.06, 0, 0.03, 0, rw, 14);
            fx.globe = ball(gl, 0.5, 0, 1.4, 0, new T.MeshStandardMaterial({ map: canvasTexture(256, 128, (g, w, h) => { g.fillStyle = '#3a6aa0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8b070'; [[40, 40, 34, 22], [70, 82, 16, 26], [128, 38, 22, 18], [136, 76, 18, 24], [180, 42, 44, 22], [214, 90, 16, 10]].forEach(([x, y, a, b]) => { g.beginPath(); g.ellipse(x, y, a, b, 0.3, 0, 7); g.fill(); }); }), roughness: 0.5 }));
            const ring = new T.Mesh(new T.TorusGeometry(0.54, 0.02, 6, 30), mat(0xb8944a, 0.3, 0.6)); ring.position.y = 1.4; ring.rotation.x = 0.4; gl.add(ring);
            gl.position.set(-6.7, 0, -3.2); room.add(gl);
            hotBox(room, 1.1, 1.2, 1.1, -6.7, 1.4, -3.2, 'glob', 'Globen', -6.0, 'left', 600);
            // soffa, bord med flygvapnets mottagare (pilotradion)
            const sofa = new T.Group(), cr = mat(0xe8e2cc, 0.9); box(sofa, 2.6, 0.4, 0.9, 0, 0.35, 0, cr); box(sofa, 2.6, 0.7, 0.22, 0, 0.8, -0.36, cr); [-1.35, 1.35].forEach(x => box(sofa, 0.2, 0.6, 0.9, x, 0.5, 0, cr));
            sofa.position.set(5.6, 0, -3.9); room.add(sofa);
            const rt = box(room, 1.0, 0.6, 0.6, 3.6, 0.3, -3.6, mat(0x5a3a1c, 0.45, 0.1));
            const radio = new T.Group(); box(radio, 0.8, 0.42, 0.4, 0, 0.21, 0, mat(0x5a6258, 0.5, 0.3)); for (let i = 0; i < 3; i++) { const k = cyl(radio, 0.05, 0.05, 0.04, -0.22 + i * 0.22, 0.14, 0.21, mat(0x1a1a1a, 0.4), 10); k.rotation.x = Math.PI / 2; }
            painted(radio, 0.6, 0.12, 0, 0.32, 0.205, (g, w, h) => { g.fillStyle = '#e8e0b8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; for (let i = 0; i < 20; i++) g.fillRect(6 + i * 12, 4, 2, i % 5 ? 8 : 16); g.fillStyle = '#c8302a'; g.fillRect(w * 0.62, 0, 3, h); }, { res: 128 });
            const ant = cyl(radio, 0.008, 0.008, 0.9, 0.34, 0.85, -0.1, mat(0xc8ccd2, 0.2, 0.8), 4); fx.radioLamp = ball(radio, 0.025, -0.34, 0.34, 0.21, glow(0x3aff6a)); fx.radioLamp.castShadow = false;
            radio.position.set(3.6, 0.6, -3.6); room.add(radio);
            hotBox(room, 0.9, 0.6, 0.5, 3.6, 0.9, -3.5, 'pilotradio', 'Flygvapnets radiomottagare', 3.4, 'front', 595);
            fx.patch = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[3.3, 0.8, -3.4], [2.6, 0.2, -3.0], [1.0, 0.1, -2.9], [-0.2, 0.6, -2.7], [-0.32, 1.1, -2.5]].map(p => new T.Vector3(p[0], p[1], p[2]))), 30, 0.012, 5), mat(0x1a1a1a, 0.6));
            fx.patch.visible = gs.getFlag(O + 'Radio'); room.add(fx.patch);
            // dörr och sekreterarna
            const door = box(room, 1.2, 2.6, 0.08, 7.4, 1.3, -4.98, mat(0xffffff, 0.6)); ball(room, 0.04, 6.95, 1.25, -4.9, mat(0xd4af37, 0.3, 0.6));
            const mess = gs.getFlag(O + 'Mess') && !gs.getFlag(O + 'Done');
            fx.finch = person(R, 'sekreterare', mess ? Object.assign({ pose: ONKNEES }, FINCH) : FINCH, mess ? 2.3 : 6.2, 0, mess ? -1.3 : -3.0, mess ? -0.9 : -0.6, 1.0, { id: 'sekr', name: 'Miss Finch', walkX: px(mess ? 3.0 : 5.2), walkY: 610, lookAt: mess ? 'left' : 'right' });
            fx.gable = person(R, 'sekreterare2', Object.assign({ pose: ONKNEES }, GABLE), 1.5, 0, -0.9, 0.9, 1.0, { id: 'sekr2', name: 'Miss Gable', walkX: px(0.8), walkY: 620, lookAt: 'right' });
            fx.gable.group.visible = mess;
            // papper på golvet
            fx.papers = new T.Group(); for (let i = 0; i < 11; i++) { const p = box(fx.papers, 0.3, 0.008, 0.22, 1.2 + Math.cos(i * 1.3) * 0.9, 0.02 + i * 0.001, -1.2 + Math.sin(i * 1.9) * 0.5, mat(i % 3 ? 0xf0ecd8 : 0xc8a878, 0.9)); p.rotation.y = i; p.castShadow = false; }
            fx.papers.visible = mess; room.add(fx.papers);
            fx.cigar = puff(0xe8e8e8, 0.3, 0); room.add(fx.cigar);
            fx.spill = [0, 1, 2, 3].map(() => { const p = puff(0x4a2a14, 0.3, 0); room.add(p); return p; });
            if (gs.getFlag(O + 'Mess')) { fx.drawer.position.z = 0.75; fx.coffeeIn.visible = true; fx.pot.rotation.z = -1.5; fx.pot.position.set(1.0, 1.1, 0.1); }
            fx.cuff.visible = fx.cuffHit.visible = gs.getFlag(O + 'Mess');
            if (gs.getFlag(O + 'Blot')) fx.blotSheet.visible = false;

            const who = 'kennedy';
            this.chores = {
                gungstol: { who, look: 'Gungstolen. Min läkare säger att den är bra för ryggen. Jag säger att den är bra för humöret. Vi har olika bevisbörda.', again: 'Ryggen säger tack. Eller i alla fall mindre nej än vanligt.',
                    fx() { fx.rocking = 3; },
                    lines: [[who, 'Tjugo gungningar. Världen får vänta så länge. Det gör den ändå, i regel.'], [who, 'Arton, nitton, tjugo. Så. Nu kan jag stå rak inför vem som helst som ringer.']] },
                parm: { who, look: 'Dagens briefingpärm. Blå i dag. Det brukar betyda att ingenting brinner före klockan tre.', again: 'Pärmen är läst. Resten av världen är det inte.',
                    lines: [[who, 'Dagens papper: Berlin, Laos, Kongo och jordbruksstödet. Fyra problem på ett ark. Det är nästan effektivt.'], [who, 'I marginalen skriver jag: "Fråga Bobby." Det skriver jag på varje sida.']] },
                glob: { who, look: 'Globen. Den är äldre än de flesta gränserna på den.', again: 'Jag snurrar inte en gång till. Den hamnar ändå där det är oroligt.',
                    fx() { fx.spin = 4; },
                    lines: [[who, 'Jag snurrar på globen och sätter fingret på måfå. Stilla havet. Där finns åtminstone inga utskott.'], [who, 'Ett försök till. Katanga. Globen har humor i dag.']] },
                kokos: { who, look: 'Ett halvt kokosnötsskal, gjutet i plast, på en liten träsockel. Det viktigaste föremålet i rummet.', again: 'Kokosnöten är kollad. Den ligger kvar. Det gör den alltid.',
                    lines: [[who, 'Kokosnöten från Salomonöarna. När båten hade gått under ristade jag in ett meddelande i skalet med en kniv, och två öbor paddlade genom fiendens vatten med det.'], [who, 'Den räddade elva man. Numera räddar den mig varje dag från att ta mig själv på för stort allvar.']] }
            };
        },
        interact(c, id, verb, item) {
            const sc = this, fx = this.fx, who = 'kennedy', act = ACT.includes(verb), gs = c.gs;
            const all = () => c.flag(O + 'Cuff') && c.flag(O + 'Blot') && c.flag(O + 'Cigar') && c.flag(O + 'Radio');
            const hint = () => {
                if (!c.flag(O + 'Cuff')) return [who, 'Först måste jag loss ur mitt eget skrivbord. Manschettknappen sitter fast i kanten.'];
                if (!c.flag(O + 'Blot')) return ['sekreterare', 'Mr President, papperen dryper! Vi har ingenting att torka med!'];
                if (!c.flag(O + 'Cigar')) return ['sekreterare2', 'Vi kommer att ställas inför rätta allihop! Eller hur, Mr President? Säg att vi inte gör det!'];
                return [who, 'Kungen vill ha ett flygplan nedskjutet. Innan jag svarar på det vill jag höra vad mina piloter ser. Flygvapnets mottagare står på bordet vid soffan.'];
            };
            if (c.flag(O + 'Mess') && !c.flag(O + 'Done')) {
                if (id === 'manschett') {
                    if (c.flag(O + 'Cuff')) { c.say(who, 'Manschettknappen sitter kvar i ekträet. Den får sitta där. Skrivbordet vann den på hederligt vis.'); return true; }
                    if (!act) { c.say(who, 'Vänster manschettknapp har hakat i den snidade kanten på skrivbordet. Trä från ett brittiskt polarskepp. Det släpper inte frivilligt.'); return true; }
                    c.set(O + 'Cuff'); c.sfx('relay_clack');
                    c.seq([[who, 'Jag knäpper upp manschetten och låter knappen sitta kvar i skrivbordet. Sedan kavlar jag upp båda ärmarna.'], [who, 'Så. Det borde man alltid göra innan man tar sig an Europa.']]);
                    return true;
                }
                if (!c.flag(O + 'Cuff') && id !== 'ovala_telefon' && !['fonster', 'flagga', 'skepp'].includes(id)) {
                    c.say(who, verb === 'TITTA PÅ' && id === 'lada' ? 'Hela kannan gick rakt ner i lådan. Försvarsplanerna för tre kontinenter ligger och drar som tepåsar.' : 'Jag når inte dit. Jag sitter fast i skrivbordskanten med vänster manschettknapp.');
                    return true;
                }
                if (id === 'laskblock') {
                    if (c.flag(O + 'Blot') || c.has('laskpapper')) { c.say(who, 'Läskpapperet är redan i bruk.'); return true; }
                    c.give('laskpapper'); c.sfx('pickup'); fx.blotSheet.visible = false;
                    c.say(who, 'Jag river loss hela bunten läskpapper ur underlägget. Det har torkat mina namnteckningar i åtta månader. Nu får det göra rätt för sig.');
                    return true;
                }
                if (id === 'sekr' || id === 'sekr2') {
                    if (item === 'laskpapper' || (act && c.has('laskpapper'))) {
                        c.take('laskpapper'); c.set(O + 'Blot');
                        c.seq([[who, 'Mina damer: läskpapper. Ett ark per hemlighet.'], ['sekreterare', 'Tack, Mr President! Miss Gable, ta Berlin, så tar jag flottan!'], ['sekreterare2', 'Berlin har runnit ihop med Laos, Miss Finch! Jag vet inte var det ena slutar!'], [who, 'Det gör ingen annan heller, Miss Gable. Torka försiktigt.']]);
                        return true;
                    }
                    if (!act) { c.say(who, 'Miss Finch och Miss Gable kryper runt på mattan och räddar papper. Ingen av dem har någonsin sett en statshemlighet i det här skicket.'); return true; }
                    c.seq(c.flag(O + 'Blot') ? [[id === 'sekr' ? 'sekreterare' : 'sekreterare2', 'Det torkar, Mr President! Sidan fyra går nästan att läsa igen!']] : [['sekreterare', 'Mr President, de dryper! Vi har bara våra näsdukar!'], [who, 'Vänta. Jag har något bättre på skrivbordet.']]);
                    return true;
                }
                if (id === 'humidor') {
                    if (c.flag(O + 'Cigar') || c.has('cigarr')) { c.say(who, 'En cigarr räcker. Jag ska lugna rummet, inte röka ut det.'); return true; }
                    c.give('cigarr'); c.sfx('pickup'); c.say(who, 'En cigarr ur lådan. Inte för smakens skull. För rummets.');
                    return true;
                }
                if (id === 'tandare') {
                    if (c.flag(O + 'Cigar')) { c.say(who, 'Cigarren brinner jämnt. Det är mer än man kan säga om världsläget.'); return true; }
                    if (!(item === 'cigarr' || (act && c.has('cigarr')))) { c.say(who, 'En bordständare av mässing. Den behöver något att tända.'); return true; }
                    c.take('cigarr'); c.set(O + 'Cigar'); fx.smoking = true;
                    c.seq([[who, 'Jag tänder cigarren, lugnt och omständligt, och blåser ut ett långt moln mot taket.'], ['sekreterare2', 'Han röker. Miss Finch, han röker! Då är det inte krig.'], ['sekreterare', 'Presidenten röker bara när han har läget under kontroll. Eller när han vill att vi ska tro det. Torka vidare, Miss Gable.']]);
                    return true;
                }
                if (id === 'pilotradio') {
                    if (c.flag(O + 'Radio')) { c.say('amerikan', 'Eagle One här. Vi ligger två minuter bakom målet. Det flyger... sir, det flyger som en fjäril med hicka.'); return true; }
                    if (!act) { c.say(who, 'Flygvapnets mottagare. En major ställde hit den i morse för att jag skulle få höra en övning över Atlanten. Den står på jaktflygets frekvens.'); return true; }
                    c.set(O + 'Radio'); fx.patch.visible = true; c.sfx('relay_clack');
                    c.seq([[who, 'Jag drar hörlurssladden ur mottagaren, tvärs över mattan, och sätter den i telefonväxelns jack. Nu hör Bryssel exakt samma sak som jag.'], ['amerikan', 'Eagle One till alla stationer. Vi har målet på radarn. Det flyger fortare än vi och har ingen aning om vart.']]);
                    return true;
                }
                if (id === 'lada') { c.say(who, 'Försvarsplanerna för tre kontinenter, marinerade i kallt kaffe. Lådan får stå öppen och lufta.'); return true; }
                if (id === 'kanna') { c.say(who, 'Kannan är tom. Allt som fanns i den ligger nu hos Pentagon.'); return true; }
                if (id === 'vaxel') { c.say(who, all() ? 'Växeln är uppkopplad: Bryssel på ettan, piloterna på tvåan.' : 'Växeln. Det var den jag sträckte mig efter. Jag tar det försiktigare nästa gång.'); return true; }
                if (id === 'ovala_telefon') {
                    if (!all()) { c.seq([['baudouin', 'Monsieur le Président? Jag väntar! Min himmel väntar också!'], hint()]); return true; }
                    c.set(O + 'Done');
                    c.seq([[who, 'Ers Majestät, tack för att ni väntade. Jag har kopplat in mina piloters radio på er linje. Lyssna själv.'],
                           ['amerikan', 'Eagle One till Vita huset. Vi har ögonkontakt med inkräktaren. Det är ett svenskt plan, sir. Och i förarkabinen sitter... det är två pojkar. Den ene vinkar.'],
                           ['baudouin', 'Des enfants? Barn?!'],
                           [who, 'Skjut inte, Eagle One. Lägg er vid deras vingar och be dem sakta ner. Och var vänliga. De har haft en lång dag.'],
                           ['sekreterare', 'Mr President, utrikesministern undrar om Berlin.'], [who, 'Be honom vänta. Det flyger två pojkar över Europa, och det här är det bästa som har hänt på hela veckan.']],
                        () => c.go('scene4_fantomer'));
                    return true;
                }
                if (this.chores[id]) { c.say(who, 'Det där får vänta. Jag har en kung på tråden och en låda full av kaffe.'); return true; }
            }
            // ---- före olyckan ----
            switch (id) {
            case 'fonster': c.say(who, 'Rosenträdgården. Trädgårdsmästaren planterar om den hela hösten. Det är det enda i Washington som blir vackrare av en utredning.'); return true;
            case 'flagga': c.say(who, 'Femtio stjärnor. Den femtionde kom i fjol. Jag räknar dem ibland, när någon pratar för länge i telefon.'); return true;
            case 'skepp': c.say(who, 'En fregatt under fulla segel. Jag har varit sjöman längre än jag har varit president. Det märks på möblemanget.'); return true;
            case 'sekr': if (!act) c.say(who, 'Miss Finch vet allt som händer i det här huset. Hon skulle kunna fråga mig vad jag ska göra härnäst. Hon gör det aldrig, och det är ännu bättre.'); else c.seq([['sekreterare', 'Fyra minuter till nästa möte, Mr President. Jag har inte sagt till någon att ni är ledig.'], [who, 'Ni är en nationell tillgång, Miss Finch.']]); return true;
            case 'ovala_telefon': c.say(who, 'Den röda telefonen. Så länge den är tyst mår världen bra. Den är sällan tyst länge.'); return true;
            case 'vaxel': c.say(who, 'Den hemliga telefonväxeln. Fem knappar, fem linjer, och en av dem går till flygvapnet. Man ska sträcka sig försiktigt efter den.'); return true;
            case 'kanna': c.say(who, 'En silverkanna med kaffe som har stått sedan i morse. Iskallt. Jag borde be någon ta bort den innan det händer något.'); return true;
            case 'laskblock': c.say(who, 'Läskunderlägget. Åtta månaders namnteckningar, spegelvända. En kryptograf skulle kunna läsa hela min politik i det.'); return true;
            case 'humidor': c.say(who, 'Cigarrlådan. Jag sparar dem till tillfällen då rummet behöver lugnas.'); return true;
            case 'tandare': c.say(who, 'En bordständare av mässing. En gåva från en senator som ville ha en bro.'); return true;
            case 'lada': c.say(who, 'Översta högerlådan. Pentagons allra hemligaste papper. De ligger tryggt där. Det är torrt, mörkt och ingenting kan hända dem.'); return true;
            }
            return chores(O, 4, function (c2) {
                c2.seq([[who, 'Fyra saker och ingen kris. Det måste vara rekord för det här rummet.'],
                        ['sekreterare', 'Mr President! Slottet i Bryssel på linje ett. Kung Baudouin personligen. Han låter... upprörd.'],
                        ['baudouin', 'Monsieur le Président! Ett jaktplan har skrivit på MIN himmel! Tre bokstäver av rök, rakt över slottet! Jag begär att det skjuts ner, immédiatement!'],
                        [who, 'Ers Majestät, ett ögonblick. Jag kopplar bara in flygvapnet på växeln...']],
                    () => {
                        c2.set(O + 'Mess'); sc.messT = sc.t; c2.sfx('bottles_clink'); c2.sfx('splash');
                        fx.cuff.visible = fx.cuffHit.visible = true;
                        c2.seq([['berattare', 'Presidenten sträckte sig efter den hemliga telefonväxeln. Manschettknappen fastnade i skrivbordskanten, armen tog tvärstopp, och en hel kanna iskallt kaffe gick rakt ner i lådan med Pentagons topphemliga dokument.'],
                                ['sekreterare2', 'Oh my! Försvarsplanerna! De simmar!'],
                                ['sekreterare', 'Miss Gable, ner på golvet och rädda vad som räddas kan!'],
                                [who, 'Lugn, mina damer. Papper torkar. Kungar väntar. ... Och jag sitter visst fast i mitt eget skrivbord.']]);
                    });
            }).call(this, c, id, verb, item);
        },
        update(dt, t) {
            const sc = this, fx = this.fx, gs = window.GameState; sc.t = t;
            if (fx.rocking > 0) fx.rocking -= dt;
            fx.rock.rotation.z = Math.sin(t * 2.2) * (fx.rocking > 0 ? 0.16 : 0.02);
            if (fx.spin > 0) { fx.spin -= dt; fx.globe.rotation.y += dt * fx.spin * 2.4; }
            fx.vxLamps.forEach((l, i) => l.material.color.setHex(i === 0 && gs.getFlag(O + 'Finale') && Math.sin(t * 8) > 0 ? 0xff3030 : i === 1 && gs.getFlag(O + 'Radio') ? 0x3aff6a : 0x3a1a1a));
            fx.radioLamp.material.color.setHex(Math.sin(t * 5) > 0 ? 0x3aff6a : 0x1a4a2a);
            // olyckan: kannan välter, lådan står öppen, damerna ner på golvet
            if (sc.messT !== undefined) {
                const k = Math.min(1, (t - sc.messT) / 0.6);
                fx.pot.rotation.z = -1.5 * k; fx.pot.position.set(0.75 + 0.25 * k, 1.05 + 0.05 * k, -0.35 + 0.45 * k);
                fx.drawer.position.z = 0.4 + 0.35 * k; fx.coffeeIn.visible = k > 0.5;
                fx.spill.forEach((p, i) => { const u = Math.max(0, Math.min(1, (t - sc.messT - i * 0.07) / 0.7)); p.position.set(0.4 + 1.15 + (i - 1.5) * 0.08, 1.15 - u * 0.3, -2.3 + 0.3 + u * 0.4); p.material.opacity = u > 0 && u < 1 ? 0.8 * (1 - u) : 0; });
                if (k >= 1 && !fx.down) {
                    fx.down = true; fx.papers.visible = true; fx.gable.group.visible = true;
                    const f = fx.finch; f.pose = ONKNEES; f.group.position.set(2.3, 0, -1.3); f.baseY = 0; f.group.rotation.y = -0.9; if (f.anim) f.anim.baseYaw = -0.9;
                    const h = f.hitbox && f.hitbox.userData; if (h) { h.walkX = px(3.0); h.lookAt = 'left'; }
                }
            }
            if (fx.smoking || gs.getFlag(O + 'Cigar')) { const a = sc.player; if (a) { const k = (t * 0.35) % 1; fx.cigar.position.set(a.group.position.x + 0.3, 1.7 + k * 1.0, a.group.position.z + 0.2); fx.cigar.material.opacity = 0.45 * (1 - k); fx.cigar.scale.setScalar(0.2 + k * 0.5); } }
        },
        hotspots: {}
    });
})();
