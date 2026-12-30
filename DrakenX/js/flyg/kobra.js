/**
 * ============================================================================
 * DRAKEN X — KORT PARAD OCH KULSPRUTAN SOM INTE VAR NÅGON KULSPRUTA
 *   scene4_robot        Katanga får iväg en robot. Lasse vill fly eller fälla
 *                       remsor. Conny vägrar fuska och ställer planet på stjärten.
 *   scene4_laserminne   Tre månader tidigare: dr Ragnarök förklarar sitt förslag.
 *   scene4_laserskott   Man är Lasse. Ultrarapid. Sikta och håll in.
 *
 * Sant i sak: manövern kallades kort parad i flygvapnet, stanniolremsor mot
 * radar fanns redan 1943 och den första lasern blinkade i Kalifornien 1960.
 * Resten är skröna.
 * ============================================================================
 */
(function () {
    'use strict';
    const T = THREE, K = window.SceneKit, G = window.FlygKit, F = window.Flyg;
    const { M, box, cyl, lathe } = G, { mat, glow, person, seated, sign, painted } = K;
    const cl = F.clamp, sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const SUN = [-0.55, 0.13, -0.83];
    const VP = window.VoiceEngine && window.VoiceEngine.profiles;
    if (VP) { VP.konstruktor = Object.assign({}, VP.pappa, { name: 'CHEFSKONSTRUKTÖREN' }); VP.overste = { name: 'ÖVERSTE STÅHL', color: '#c8b078', lang: 'sv-SE', pitch: 0.72, rate: 0.92, dialect: 'none' }; VP.kamrer = { name: 'KAMRER LILJA', color: '#c8d0c0', lang: 'sv-SE', pitch: 1.2, rate: 1.04, dialect: 'none' }; }

    /** Högt över savannen i den sista solen. Marken och molnen far förbi med farten sc.go. */
    function arena(sc, R) {
        const room = R.roomGroup; room.add(new T.HemisphereLight(0xd8b8d0, 0x9a5a3a, 0.9)); const s = new T.DirectionalLight(0xffb878, 1.7); s.position.set(-0.55, 0.45, -0.5); room.add(s); const b = new T.DirectionalLight(0x9aa0e8, 0.5); b.position.set(0.6, 0.5, 0.8); room.add(b);
        room.add(G.sky({ sun: SUN, seed: 37, stops: [[1, '#26367c'], [0.55, '#4c5aa0'], [0.28, '#94709e'], [0.13, '#de8c70'], [0.04, '#ffbc70'], [0, '#ffce86'], [-0.05, '#c08468'], [-1, '#7a4c40']], glow: 'rgba(255,190,100,A)', cloudLit: 'rgba(255,186,130,A)', cloudShade: 'rgba(130,88,130,A)', clouds: 60 }));
        sc.disc = G.sunDisc(SUN, 0xffb060, 640); room.add(sc.disc);
        const t = G.tex('hogtsavann', 1024, 1024, (g, w, h) => { const r = G.rng(8); g.fillStyle = '#b07850'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { g.fillStyle = 'hsla(' + (16 + r() * 60) + ',' + (24 + r() * 24) + '%,' + (26 + r() * 30) + '%,0.3)'; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 22, 2 + r() * 12, r() * 3, 0, 7); g.fill(); } g.strokeStyle = 'rgba(255,206,140,0.5)'; for (let i = 0; i < 7; i++) { g.lineWidth = 2 + r() * 4; g.beginPath(); let x = r() * w; g.moveTo(x, 0); for (let y = 0; y <= h; y += 64) { x += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); } }).clone(); t.needsUpdate = true; t.repeat.set(7, 7); sc.gt = t;
        const gr = new T.Mesh(new T.PlaneGeometry(14000, 14000), new T.MeshStandardMaterial({ map: t, roughness: 1 })); gr.rotation.x = -Math.PI / 2; gr.position.y = -620; gr.userData.noContact = true; room.add(gr);
        sc.cl = []; for (let i = 0; i < 26; i++) { const p = K.puff(i % 3 ? 0xffc8a0 : 0xd0a0b8, 60 + Math.random() * 90, 0.5); p.position.set((Math.random() - 0.5) * 900, -70 - Math.random() * 120, -900 + Math.random() * 1200); room.add(p); sc.cl.push(p); }
        sc.pass = (dt, v) => { t.offset.y += dt * v * 0.0005; sc.cl.forEach(p => { p.position.z += dt * v; if (p.position.z > 320) { p.position.z = -900; p.position.x = (Math.random() - 0.5) * 900; } }); };
    }
    function makeRobot() {
        const g = new T.Group(), w = new T.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.45, metalness: 0.15 }), red = M('rod'), dk = M('svart');
        const b = lathe(g, [[0.02, 3.4], [0.16, 2.9], [0.3, 2.1], [0.32, 1.2], [0.32, -2.6], [0.24, -3]], 0, 0, 0, w, 18); b.rotation.x = Math.PI / 2; const n = lathe(g, [[0.021, 3.42], [0.165, 2.9], [0.25, 2.4]], 0, 0, 0, red, 18); n.rotation.x = Math.PI / 2; const ring = cyl(g, 0.33, 0.33, 0.3, 0, 0, 0, red, 18); ring.position.set(0, 0, 0.4); ring.rotation.x = Math.PI / 2;
        for (let i = 0; i < 4; i++) { const h = new T.Group(); h.rotation.z = i * Math.PI / 2 + Math.PI / 4; const f = box(h, 0.05, 0.95, 1.1, 0, 0.25, -2.3, red); const f2 = box(h, 0.05, 0.5, 0.6, 0, 0.28, 1.0, dk); void f; void f2; g.add(h); }
        [-1, 1].forEach(s => { const e = K.ball(g, 0.075, s * 0.2, 0.12, 2.55, glow(0xfff4c0)); e.castShadow = false; });      // två små lampor i nosen: den ser nästan förvirrad ut
        const fl = K.glowSprite(0xffa040, 3.4, 1); fl.position.set(0, 0, -3.6); g.add(fl); g.userData = { fl, noContact: true }; return g;
    }
    const ENTER = (sc) => { F.enter({ far: 9000, near: 0.3 }); if (window.SceneKitEnsureBag) window.SceneKitEnsureBag(window.GameState); void sc; };

    // ==================================================================
    // 1. ROBOTEN OCH KORT PARAD
    // ==================================================================
    K.makeScene({
        id: 'scene4_robot', mode: 'cutscene', fog: [0xc08a70, 0.00018], ambience: 'cockpit',
        grade: { exposure: 1.4, bloom: 0.6, bloomThreshold: 0.86, vignette: 0.36, saturation: 0.95, contrast: 1.07, shadowTint: [0.92, 0.95, 1.12], highTint: [1.12, 1.0, 0.86] },
        build(R) {
            ENTER(this); arena(this, R); const room = R.roomGroup; this.jet = G.flyJet(room); this.jet.rotation.order = 'YXZ'; this.jet.rotation.y = Math.PI; this.jet.userData.setBurner(true, 0.7);
            this.rob = makeRobot(); this.rob.rotation.y = Math.PI; this.rob.visible = false; room.add(this.rob); this.smoke = G.puffPool(room, 220, 0xf0dcc8); this.trail = G.puffPool(room, 60, 0xffffff); this.ph = 0; this.kob = -1; this.slow = 1; this.launch = -1;
        },
        onEnter(c) {
            this.c = c; const s = this, A = c.sfx;
            c.seq([['berattare', 'Allt hade kunnat sluta där. Men bakom hangaren stod en presenning, och under presenningen stod något som ingen hade läst instruktionen till.'], ['legosoldat', 'Vad gör den här knappen?']], () => {
                s.launch = s.ph; A('robot_start');
                c.seq([['lasse', 'CONNY! En robot! Bakom oss! Den har låst på oss!'], ['lasse', 'Dra på! Flyg ifrån den! Eller fäll remsorna, de där blanka som förvirrar! Ragnarök har stoppat ett helt fack fullt!'], ['conny', 'Nä.'], ['lasse', 'NÄ?!'],
                    ['conny', 'Ja vägrar å fuska, Lasse. Inte i flipper å inte i lufta. Tiltar man, så tiltar man. Dä här ska göras ordentligt.'], ['conny', 'Var beredd mä kulspruta.'], ['lasse', 'Vilken KULSPRUTA?!'], ['conny', 'Den bak hos dej. Håll i dej nu. I boken heter dä kort parad.']],
                () => { s.kob = 0; A('jet_roar'); setTimeout(() => A('svisch'), 2300); });
            });
            return true;
        },
        update(dt, t) {
            const s = this, R = window.Renderer, cam = R.camera, j = s.jet, r = s.rob; F.tickUi(dt); s.ph += dt; s.disc.userData.follow(cam); cam.up.set(0, 1, 0); const wide = F.V.tall ? 16 : 0; let fov = 44;
            const L = s.launch < 0 ? -1 : s.ph - s.launch; r.visible = L >= 0;
            if (s.kob < 0) {        // jakten
                s.pass(dt, 230); j.position.set(Math.sin(t * 0.5) * 1.5, Math.sin(t * 0.9) * 0.4, 0); j.rotation.set(Math.sin(t * 0.7) * 0.02, Math.PI, Math.sin(t * 0.6) * 0.09);
                if (L >= 0) { const z = Math.max(26, 420 - L * 34), w = Math.min(1, z / 120); r.position.set(j.position.x + Math.sin(t * 1.7) * 7 * w, -z * 0.22 + 1 + Math.cos(t * 1.3) * 4 * w, z); r.up.set(0, 1, 0); r.lookAt(j.position); s.puffs(dt, r, 1); s.beep = (s.beep || 0) - dt; if (s.beep < 0) { s.beep = Math.max(0.5, z / 180); if (window.AudioEngine) window.AudioEngine.playSFX('robot_las'); } }
                if (L < 0) { cam.position.set(9 - s.ph * 0.3, 3.2, -13); cam.lookAt(0, 0.4, 2); }
                else { const shot = Math.floor(L / 6.5) % 3; if (shot === 0) { cam.position.set(4.5, 3.4, -15); cam.lookAt(-1, -1.4, 30); fov = 40; } else if (shot === 1) { cam.position.set(-11, 1.2, 5); cam.lookAt(0, 0.4, 0); fov = 38; } else { cam.position.set(r.position.x + 3, r.position.y + 2.2, r.position.z + 9); cam.lookAt(j.position.x, j.position.y, -10); fov = 46; } }
            } else {                 // kobran: vanlig fart, ultrarapid när roboten går förbi, och så hänger allt
                const rate = s.kob < 1.5 ? 1 : s.kob < 3.6 ? 0.42 : s.kob < 4.4 ? 0.16 : 0.05; s.kob += dt * rate; const k = s.kob;
                const up = sm(0.35, 1.25, k), fall = sm(3.4, 6.5, k), pit = up * 1.92 * (1 - fall * 0.8), v = 230 * (1 - up * 0.93); s.pass(dt * rate, v); j.position.set(0, up * 5, 0); j.rotation.set(-pit, Math.PI, Math.sin(k * 5) * 0.05 * up);
                const rz = 26 - Math.pow(Math.max(0, k - 0.2), 1.9) * 9.5; r.position.set(1.5 - sm(1.2, 2.2, k) * 6.4, F.lerp(0.2, -2.2, sm(0.8, 2, k)), rz); r.up.set(0, 1, 0); r.lookAt(r.position.x, r.position.y + (k > 2.8 ? Math.sin(k * 6) * 2 : 0), rz - 10); s.puffs(dt * rate, r, rate);
                if (up > 0.2 && up < 1) { s.tt = (s.tt || 0) - dt; if (s.tt < 0) { s.tt = 0.03; [-4.4, 4.4, -2, 2].forEach(x => s.trail.emit(new T.Vector3(x, 0.3, -1.5).applyMatrix4(j.matrixWorld), { life: 1.1, size: 1.2, grow: 3, alpha: 0.5, v: new T.Vector3(0, 0, 26) })); } }
                const o = k < 1.3 ? [[-25, 2.4, 10], [0, 3.2 + up * 1.5, 1]] : [[-28 + (k - 1.3) * 1.4, 2.2, 7 - (k - 1.3) * 2.4], [-1.5, 4.4, -2.5]]; cam.position.set(...o[0]); cam.lookAt(...o[1]); fov = 44; if (k > 1.2) F.film = 0.16;
                if (!s.said1 && k > 1.35) { s.said1 = 1; window.VoiceEngine.speak('berattare', 'Kort parad: planet reser sig på stjärten och stannar i luften. Den som jagar gör det inte.'); }
                if (!s.said2 && k > 4.45 && (!window.GameState.subtitle.active || k > 4.9)) { s.said2 = 1; const c = s.c; c.seq([['lasse', 'Den flög förbi! Nu är den FRAMFÖR oss! Kulsprutan, kulsprutan... här! Det sitter en tejpbit där det står KULSPRUTA.'], ['lasse', 'Men det står något annat under tejpen.']], () => { F.film = 1; c.sfx('spola'); c.go('scene4_laserminne'); }); }
            }
            fov += wide; if (Math.abs(cam.fov - fov) > 0.1) { cam.fov = fov; cam.updateProjectionMatrix(); } s.smoke.update(dt * (s.kob > 1.5 ? 0.3 : 1)); s.trail.update(dt * (s.kob > 1.5 ? 0.35 : 1));
        }
    });
    window.Scenes.scene4_robot.puffs = function (dt, r, rate) { this.pt = (this.pt || 0) - dt; if (this.pt > 0) return; this.pt = this.kob >= 0 ? 0.013 : 0.035; this.smoke.emit(new T.Vector3(0, 0, -4).applyMatrix4(r.matrixWorld), { life: 3.6, size: 0.9, grow: 5.5, alpha: 0.6, v: new T.Vector3(0, 0, 34 * rate) }); };

    // ==================================================================
    // 2. TRE MÅNADER TIDIGARE
    // ==================================================================
    const RAGN = { kind: 'teen', coat: 'lab', glasses: true, hairStyle: 'bald', hairColor: 0xd8d8d0, beard: 'goatee', beardColor: 0xd8d8d0, jacketColor: 0xf0efe6, shirtColor: 0xdfe6ee, pantsColor: 0x30363e, tie: 0x7a1c22, heightScale: 1.0, shoulderScale: 0.98, jawWidth: 0.92 };
    K.makeScene({
        id: 'scene4_laserminne', mode: 'cutscene', fog: [0x3a2e22, 0.01], ambience: 'hall', minTime: 12,
        grade: { exposure: 1.55, bloom: 0.5, bloomThreshold: 0.85, vignette: 0.6, saturation: 0.42, contrast: 1.1, grain: 0.07, shadowTint: [1.04, 0.98, 0.86], highTint: [1.12, 1.02, 0.82] },
        camera(t) { const w = F.V.tall ? 3.4 : 0, q = this.beam !== undefined ? t - this.beam : -1; if (q > -0.2 && q < 4) return { pos: [2.9, 1.95, 1.9 + w * 0.6], look: [2.1, 1.35, -1.2], fov: 40, sway: 0.01 }; return { pos: [-0.4 + t * 0.03, 2.0, 6.6 + w - Math.min(1.1, t * 0.03)], look: [0.1, 1.25, -1.2], fov: 42 + w * 3, sway: 0.02 }; },
        build(R) {
            F.enter({ far: 200, near: 0.1, fov: 42 }); const room = R.roomGroup, wood = mat(0x6a4a2c, 0.55), me = this;
            room.add(new T.HemisphereLight(0xffe8c8, 0x3a2a1c, 0.55)); const lamp = new T.SpotLight(0xffe0b0, 2.0, 14, 0.95, 0.6); lamp.position.set(0, 4.3, -0.6); lamp.target.position.set(0, 0.8, -0.8); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.0008; room.add(lamp, lamp.target); const fr = new T.DirectionalLight(0xffe6c8, 0.42); fr.position.set(1, 2.6, 6); room.add(fr);
            const fl = new T.Mesh(new T.PlaneGeometry(16, 12), mat(0x5a4a3a, 0.7)); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; room.add(fl); const wl = new T.Mesh(new T.PlaneGeometry(16, 6), mat(0x8a8468, 0.95)); wl.position.set(0, 3, -3.6); wl.receiveShadow = true; room.add(wl); K.box(room, 16, 1.1, 0.06, 0, 0.55, -3.56, wood);
            // svarta tavlan
            K.box(room, 4.8, 2.3, 0.08, -0.4, 2.25, -3.52, wood); painted(room, 4.6, 2.1, -0.4, 2.25, -3.46, (g, w, h) => { g.fillStyle = '#26332c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,0.025)'; g.fillRect(Math.random() * w, Math.random() * h, 140, 20); } g.strokeStyle = '#eee9da'; g.fillStyle = '#eee9da'; g.lineWidth = 5; g.font = 'italic 44px Georgia, serif'; g.fillText('Förslag: LJUS', 40, 66); g.strokeRect(70, 170, 210, 70); g.beginPath(); for (let x = 80; x < 272; x += 16) { g.moveTo(x, 164); g.lineTo(x + 10, 246); } g.stroke(); g.fillStyle = '#e86a5a'; g.fillRect(96, 194, 160, 22); g.strokeStyle = '#e86a5a'; g.lineWidth = 7; g.beginPath(); g.moveTo(290, 205); g.lineTo(720, 205); g.stroke(); g.beginPath(); g.moveTo(720, 190); g.lineTo(750, 205); g.lineTo(720, 220); g.stroke(); g.fillStyle = '#eee9da'; g.font = 'italic 30px Georgia, serif'; g.fillText('rubin', 140, 285); g.fillText('(går att titta på, helst inte)', 330, 262); g.font = 'italic 34px Georgia, serif'; g.fillText('E = h\u03BD     h\u03BD = ganska mycket', 420, 350); g.strokeStyle = 'rgba(238,233,218,0.8)'; g.lineWidth = 3; g.beginPath(); g.arc(860, 130, 46, 0, 7); g.moveTo(860, 176); g.lineTo(860, 260); g.moveTo(820, 210); g.lineTo(900, 200); g.stroke(); g.font = 'italic 24px Georgia, serif'; g.fillText('fiende (glad)', 795, 300); }, { res: 1024 });
            // bordet, papper, kaffekoppar och prototypen
            K.box(room, 5.4, 0.09, 1.7, 0, 0.78, -0.9, wood); [[-2.4, -0.25], [2.4, -0.25], [-2.4, -1.55], [2.4, -1.55]].forEach(([x, z]) => K.box(room, 0.1, 0.76, 0.1, x, 0.38, z, wood)); for (let i = 0; i < 7; i++) { const p = K.box(room, 0.3, 0.006, 0.21, -2.1 + i * 0.66, 0.83 + i * 0.001, -0.6 - (i % 3) * 0.3, mat(0xf2ead6, 0.9)); p.rotation.y = i * 0.6; } [[-1.5, -0.5], [1.55, -0.62]].forEach(([x, z]) => { K.cyl(room, 0.05, 0.04, 0.08, x, 0.87, z, mat(0xf0ece0, 0.4), 12); K.cyl(room, 0.09, 0.09, 0.012, x, 0.832, z, mat(0xf0ece0, 0.4), 14); });
            const pr = me.proto = new T.Group(); K.box(pr, 0.5, 0.05, 0.26, 0, 0.03, 0, mat(0x2a2c30, 0.5, 0.3)); const rod = K.cyl(pr, 0.03, 0.03, 0.36, 0, 0.16, 0, new T.MeshStandardMaterial({ color: 0xff3040, emissive: 0xc00818, emissiveIntensity: 1.6, roughness: 0.15 }), 12); rod.rotation.z = Math.PI / 2; for (let i = 0; i < 8; i++) { const c = new T.Mesh(new T.TorusGeometry(0.068, 0.009, 6, 16), mat(0xe8f0f4, 0.2, 0.3)); c.rotation.y = Math.PI / 2; c.position.set(-0.15 + i * 0.043, 0.16, 0); pr.add(c); } [-0.2, 0.2].forEach(x => K.box(pr, 0.03, 0.2, 0.16, x, 0.13, 0, mat(0x9a7a3a, 0.35, 0.4))); pr.position.set(0.35, 0.83, -0.62); pr.rotation.y = -0.17; room.add(pr); const pl = me.pl = new T.PointLight(0xff3040, 0.5, 3); pl.position.set(0.35, 1.2, -0.5); room.add(pl);
            K.sign(room, 'RUM UTAN NUMMER', 1.5, 0.24, 3.5, 2.9, -3.5, { bg: '#e8e0cc', fg: '#2a2420', border: false, lit: true });
            // de närvarande
            me.rag = person(R, 'ragnarok', RAGN, -0.9, 0, -2.0, 0.15, 1.0);
            seated(R, 'konstruktor', { jacketColor: 0x48586a, shirtColor: 0xc6c2b2, pantsColor: 0x30363e, hairColor: 0x999999, glasses: true, tie: 0x2a3a5a, kind: 'teen', heightScale: 1.04 }, -2.2, 0.5, -1.75, 0.5, 1.0);
            seated(R, 'kamrer', { kind: 'teen', jacketColor: 0x5a5448, shirtColor: 0xe8e2d0, pantsColor: 0x3a362e, tie: 0x3a5a3a, hairStyle: 'bald', hairColor: 0x6a5a4a, glasses: true, heightScale: 0.94 }, 0.95, 0.5, -1.95, 0.0, 1.0);
            me.ov = seated(R, 'overste', { kind: 'teen', jacketColor: 0x6a6a52, shirtColor: 0xd8d2b8, pantsColor: 0x5a5a46, tie: 0x3a3a2a, hairColor: 0x8a8478, beard: 'mustache', medals: 2, shoulderScale: 1.1, heightScale: 1.05 }, 2.2, 0.5, -1.75, -0.45, 1.0);
            const cig = me.cig = new T.Group(); const cb = K.cyl(cig, 0.014, 0.014, 0.13, 0, 0, 0, mat(0x5a3a20, 0.8), 8); cb.rotation.x = Math.PI / 2; me.tip = K.ball(cig, 0.017, 0, 0, 0.068, new T.MeshBasicMaterial({ color: 0x3a3028 })); room.add(cig); me.smoke = G.puffPool(room, 16, 0xe8e0d0);
            me.ray = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 1, 6), new T.MeshBasicMaterial({ color: 0xff3a48, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false })); me.ray.visible = false; room.add(me.ray); F.film = 0.5;
            F.custom = (ctx, V) => { ctx.save(); ctx.textAlign = 'center'; ctx.globalAlpha = cl(5 - (me.t || 0), 0, 1); ctx.font = '700 30px Oswald, sans-serif'; ctx.fillStyle = '#f6e6c4'; ctx.strokeStyle = 'rgba(30,18,8,0.8)'; ctx.lineWidth = 6; const s = 'SAAB, LINKÖPING · TRE MÅNADER TIDIGARE'; ctx.strokeText(s, V.w / 2, V.h - 40, V.w - 30); ctx.fillText(s, V.w / 2, V.h - 40, V.w - 30); ctx.restore(); };
        },
        always: true,
        onEnter(c) {
            const s = this; c.seq([
                ['ragnarok', 'Mina herrar. I stället för en kulspruta i baksits föreslår jag ljus.'], ['overste', 'Ljus?'], ['ragnarok', 'Samlat ljus. Rubinrött. Ungefär som en ficklampa, fast tvärtom.'],
                ['konstruktor', 'Sigvard, du pratar om laser. I fjol fick en man i Kalifornien en rubin att blinka. Det är hela vetenskapen! Den finns knappt ens på experimentstadiet!'],
                ['kamrer', 'Laserpistoler? Ska jag bokföra det under vapen eller under nöjen?'], ['overste', 'Det är helt från vettet, doktorn! Det här är jorden! Inte någon planet om tvåtusen år!'], ['ragnarok', 'Vi får väl se.']
            ], () => { s.beam = s.t; c.sfx('laser'); F.flash = 0.25; c.seq([['overste', 'Vem tände min cigarr?'], ['konstruktor', 'Vad ska det stå på spaken? Förvaltningen godkänner bara kulspruta.'], ['ragnarok', 'Då skriver vi kulspruta. Med tejp.']], () => { F.film = 1; c.sfx('spola'); c.go('scene4_laserskott'); }); });
            return true;
        },
        update(dt, t) {
            F.tickUi(dt); this.t = t; const o = this.ov.group.position, q = this.beam === undefined ? -1 : t - this.beam, tip = new T.Vector3(o.x - 0.13, o.y + 1.86, o.z + 0.27); this.cig.position.set(tip.x + 0.03, tip.y, tip.z - 0.03); this.cig.rotation.y = -0.55; this.pl.intensity = 0.5 + Math.sin(t * 3) * 0.12 + (q >= 0 && q < 0.4 ? 4 : 0);
            const a = this.proto.localToWorld(new T.Vector3(0.24, 0.16, 0)); this.ray.visible = q >= 0 && q < 0.38; if (this.ray.visible) { const d = tip.clone().sub(a), l = d.length(); this.ray.position.copy(a).addScaledVector(d, 0.5); this.ray.scale.set(1.5, l, 1.5); this.ray.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); }
            if (q >= 0) { this.tip.material.color.set(Math.sin(t * 5) > 0 ? 0xff7a20 : 0xff5010); this.ct = (this.ct || 0) - dt; if (this.ct < 0) { this.ct = 0.4; this.smoke.emit(tip, { life: 3, size: 0.06, grow: 0.5, alpha: 0.4, v: new T.Vector3(0.02, 0.22, 0.02) }); } } this.smoke.update(dt); const cam = window.Renderer.camera; if (cam.far !== 200) { cam.far = 200; cam.updateProjectionMatrix(); }
        }
    });

    // ==================================================================
    // 3. LASSE SIKTAR
    // ==================================================================
    const NEED = 24;
    K.makeScene({
        id: 'scene4_laserskott', mode: 'cutscene', fog: [0xc08a70, 0.00018], ambience: 'cockpit',
        grade: { exposure: 1.4, bloom: 0.85, bloomThreshold: 0.8, vignette: 0.42, saturation: 0.95, contrast: 1.07, shadowTint: [0.92, 0.95, 1.14], highTint: [1.12, 1.0, 0.86] },
        build(R) {
            ENTER(this); arena(this, R); const room = R.roomGroup, me = this; this.jet = G.flyJet(room); this.jet.rotation.order = 'YXZ'; this.jet.userData.hideIn.forEach(m => { m.visible = false; }); this.jet.userData.setBurner(true, 0.6);
            this.rob = makeRobot(); room.add(this.rob); this.smoke = G.puffPool(room, 80, 0xf0dcc8); this.bang = G.puffPool(room, 60, 0xffc890); this.spark = G.puffPool(room, 70, 0xff5060, true);
            const bm = new T.MeshBasicMaterial({ color: 0xff2438, fog: false }), cm = new T.MeshBasicMaterial({ color: 0xffe0e0, fog: false }); this.bolts = Array.from({ length: 34 }, () => { const g = new T.Group(), a = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 7, 7), bm), b = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 7.2, 5), cm); a.rotation.x = b.rotation.x = Math.PI / 2; const h = K.glowSprite(0xff3048, 2.6, 0.7); g.add(a, b, h); g.visible = false; room.add(g); return { g, on: false, v: new T.Vector3() }; });
            this.flare = K.glowSprite(0xff4050, 3, 0); this.flare.position.set(0, -1.1, -7); room.add(this.flare);
            this.ph = 0; this.fails = 0; this.phase = 'inledning'; this.aim = { x: 0, y: -0.2 }; this.hold = false; this.hits = 0; this.tm = 0; this.fireT = 0; this.first = false;
            F.custom = (ctx, V) => me.sight(ctx, V);
        },
        onEnter(c) {
            this.c = c; const s = this; F.film = 1;
            c.seq([['lasse', 'Under tejpen står det: "Vi får väl se. S. Ragnarök."'], ['conny', 'SKJUT, Lasse! Den vänder!']], () => {
                F.showCard({ kicker: 'BAKSITS · SPAK MÄRKT KULSPRUTA', title: 'SIKTA PÅ ROBOTEN', button: 'KLAR', rows: [(V) => V.touch ? 'Dra med tummen: siktet följer efter.' : 'Sikta med musen. Håll in knappen.', 'Så länge du håller kvar skjuter den.', 'Allt går i ultrarapid. Den hinner ändå vända.'], go: () => { s.phase = 'sikta'; s.tm = 0; s.auto = !!window.__FAST; F.onPoint = (k, x, y) => s.point(k, x, y); F.say('SKJUT!', 1.2); } });
            });
            return true;
        },
        update(dt, t) { this.tick2(dt, t); }
    });
    const me = window.Scenes.scene4_laserskott;
    me.point = function (k, x, y) { if (this.phase !== 'sikta') return; const nx = x * 2 - 1, ny = 1 - y * 2; if (k === 'up') { this.hold = false; this.lastP = null; return; } if (F.V.touch) { if (k === 'move' && this.lastP) { this.aim.x = cl(this.aim.x + (nx - this.lastP[0]) * 1.25, -1, 1); this.aim.y = cl(this.aim.y + (ny - this.lastP[1]) * 1.25, -0.9, 1); } this.lastP = [nx, ny]; } else { this.aim.x = nx; this.aim.y = ny; } if (k === 'down') this.hold = true; };
    const LIM = 17;
    /** Robotens väg: letar, tvekar, vänder och kommer tillbaka. Sträckan i skärmandelar och avståndet i meter. */
    me.path = function (u) { const k = u / LIM; return { x: Math.sin(u * 0.62 + 0.6) * 0.52 + Math.sin(u * 1.37) * 0.16, y: 0.2 + Math.sin(u * 0.81 + 1) * 0.3 + Math.sin(u * 1.9) * 0.07, d: F.lerp(66, 19, Math.pow(k, 1.2)) }; };
    me.at = function (p) { const cam = window.Renderer.camera, h = Math.tan(cam.fov * Math.PI / 360) * p.d; return new T.Vector3(p.x * h * cam.aspect * (F.V.tall ? 0.8 : 1), p.y * h, -p.d).applyMatrix4(cam.matrixWorld); };
    me.tick2 = function (dt, t) {
        const s = this, R = window.Renderer, cam = R.camera; F.tickUi(dt); s.ph += dt; const slow = s.phase === 'klart' ? 1 : 0.16; if (F.film > 0.12) F.film = Math.max(0.12, F.film - dt * 1.3); s.pass(dt, 60 * slow + (s.phase === 'klart' ? 150 : 0)); s.disc.userData.follow(cam);
        const fov = F.V.tall ? 66 : 52; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
        const nose = s.phase === 'klart' ? Math.max(0, 0.16 - s.kt * 0.05) : 0.2 - Math.min(0.1, s.ph * 0.004); cam.up.set(Math.sin(Math.sin(t * 0.3) * 0.04), 1, 0); cam.position.set(0, 0, 0); cam.lookAt(Math.sin(t * 0.21) * 0.5, Math.sin(nose) * 20, -20); cam.updateMatrixWorld();
        const j = s.jet; j.position.set(0, -1.55, -0.2); j.quaternion.copy(cam.quaternion); j.rotateY(Math.PI); j.translateZ(-2.4); j.updateMatrixWorld();
        const k2 = F._keys || {}; if (s.phase === 'sikta') { s.aim.x = cl(s.aim.x + ((k2.r ? 1 : 0) - (k2.l ? 1 : 0)) * dt * 1.1, -1, 1); s.aim.y = cl(s.aim.y + ((k2.u ? 1 : 0) - (k2.d ? 1 : 0)) * dt * 1.1, -0.9, 1); }
        // roboten
        if (s.phase !== 'klart') {
            if (s.phase === 'sikta') s.tm += dt; const p = s.path(s.tm), w = s.at(p), w2 = s.at(s.path(s.tm + 0.35)); s.rob.position.copy(w); s.rob.up.set(0, 1, 0); const turn = sm(3, 9, s.tm), dir = w2.clone().sub(w).normalize().multiplyScalar(1).lerp(new T.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), 1 - turn).lerp(new T.Vector3().sub(w).normalize(), turn * 0.65); s.rob.lookAt(w.clone().add(dir)); s.rob.rotateZ(t * 0.9); s.rob.scale.setScalar(1.5);
            s.pt = (s.pt || 0) - dt; if (s.pt < 0) { s.pt = 0.045; s.smoke.emit(new T.Vector3(0, 0, -3.8).applyMatrix4(s.rob.matrixWorld), { life: 4, size: 0.9, grow: 3.2, alpha: 0.5 }); }
            if (s.phase === 'sikta') {
                if (s.auto) { const q = s.path(s.tm + 0.3); s.aim.x += (q.x * (F.V.tall ? 0.8 : 1) - s.aim.x) * F.ease(5, dt); s.aim.y += (q.y - s.aim.y) * F.ease(5, dt); s.hold = s.tm > 0.8; }
                const mag = Math.min(0.75, s.fails * 0.25); if (mag && (s.hold || k2.ebk)) { const q = s.path(s.tm + 0.25); s.aim.x += (q.x * (F.V.tall ? 0.8 : 1) - s.aim.x) * F.ease(4 * mag, dt); s.aim.y += (q.y - s.aim.y) * F.ease(4 * mag, dt); }
                s.fireT -= dt; if ((s.hold || k2.ebk) && s.fireT <= 0) { s.fireT = 0.1; s.shoot(p); }
                if (s.tm >= LIM) s.fail();
            }
        }
        // strålarna
        s.bolts.forEach(b => { if (!b.on) return; const st = 95 * dt, r = s.rob.position; if (b.hot && s.phase === 'sikta') { b.v.lerp(r.clone().sub(b.g.position).normalize(), F.ease(9, dt)).normalize(); b.g.lookAt(b.g.position.clone().add(b.v)); } b.g.position.addScaledVector(b.v, st); b.l += st; if (b.hot && s.phase === 'sikta' && b.g.position.distanceTo(r) < Math.max(2.4, st)) { b.on = b.g.visible = false; s.score(r); return; } if (b.l > 190) b.on = b.g.visible = false; });
        s.flare.material.opacity = Math.max(0, s.flare.material.opacity - dt * 7); s.smoke.update(dt * (s.phase === 'klart' ? 0.6 : 0.4)); s.bang.update(dt * (s.kt === undefined || s.kt < 1.2 ? 0.45 : 1)); s.spark.update(dt);
        if (s.phase === 'omtag') { s.rt = (s.rt || 0) + dt; F.film = 1; if (s.rt > 1.1) s.tm = Math.max(0, s.tm - dt * 14); if (s.rt > 2.6) { s.rt = 0; s.phase = 'sikta'; s.tm = 0; s.hits = 0; F.film = 0.3; F.say('EN GÅNG TILL', 1.2); } }
        if (s.phase === 'klart') { s.kt += dt; if (!s.said && s.kt > 1.6) { s.said = 1; const c = s.c; c.seq([['conny', 'Va VA dä för en kulspruta?!'], ['lasse', 'Ljus, Conny. Vi sköt ner en robot med ljus.'], ['conny', 'Å vi fuskade inte.'], ['lasse', 'Nej. Vi fuskade inte.'], ['berattare', 'Natten tillbringade de på en sandbank vid Lufirafloden, under vingen, med limpan som huvudkudde. I ett skåp i Linköping låg ett utlåtande med rubriken "Strålvapen: omöjligt". Strax före gryningen startade de igen.']], () => { c.set('robotenKlar'); c.go('scene4_katanga'); }); } if (s.kt > 16) F.fade = Math.min(0.7, (F.fade || 0) + dt * 0.12); }
    };
    me.shoot = function (p) {
        const d = p.d, s = this, px = p.x * (F.V.tall ? 0.8 : 1), asp = window.Renderer.camera.aspect, off = Math.hypot((s.aim.x - px) * asp, s.aim.y - p.y), cam = window.Renderer.camera, b = s.bolts.find(q => !q.on); if (!b) return; s.side = -(s.side || 1); const from = new T.Vector3(s.side * 0.55, -1.75, -6).applyMatrix4(cam.matrixWorld), h = Math.tan(cam.fov * Math.PI / 360) * d, to = new T.Vector3(s.aim.x * h * cam.aspect, s.aim.y * h, -d).applyMatrix4(cam.matrixWorld);
        b.on = true; b.l = 0; b.hot = off < 0.14 + 2.2 / d + s.fails * 0.05; b.v.copy(to).sub(from).normalize(); b.g.position.copy(from); b.g.lookAt(to); b.g.visible = true; s.flare.position.copy(from); s.flare.material.opacity = 0.9; if (window.AudioEngine) window.AudioEngine.playSFX('laser');
        if (!s.first) { s.first = true; F.flash = 0.18; F.radio([['lasse', 'DET ÄR INGEN KULSPRUTA!'], ['conny', 'VA Ä DÄ DÅ?!']], true); }
    };
    me.score = function (p) { const s = this; s.hits++; s.rob.rotateX(0.5); for (let i = 0; i < 7; i++) s.spark.emit(p, { life: 0.6, size: 1.6, grow: 2, alpha: 1, v: new T.Vector3((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16) }); if (window.AudioEngine) window.AudioEngine.playSFX('skrap'); if (s.hits < NEED) return; s.phase = 'klart'; s.kt = 0; s.hold = false; F.onPoint = null; s.rob.visible = false; F.flash = 0.7; F.film = 0.12; F._radio = []; if (window.AudioEngine) window.AudioEngine.playSFX('puff_small'); for (let i = 0; i < 40; i++) { const a = Math.random() * 6.3, e = Math.random() * 3.1, v = new T.Vector3(Math.cos(a) * Math.sin(e), Math.cos(e), Math.sin(a) * Math.sin(e)); s.bang.emit(p.clone().addScaledVector(v, 1.2), { life: 2.6 + Math.random() * 2, size: 2.4, grow: 9, alpha: 0.75, color: [0xffd8a0, 0xfff0d8, 0xff9a5a, 0xc8a8a8][i % 4], v: v.clone().multiplyScalar(7 + Math.random() * 7) }); s.spark.emit(p, { life: 1.6, size: 2.2, grow: 1, alpha: 1, v: v.multiplyScalar(22 + Math.random() * 20) }); } F.say('ROBOTEN ÄR BORTA', 2.4); };
    me.fail = function () { const s = this; s.fails++; s.phase = 'omtag'; s.rt = 0; s.hold = false; if (window.AudioEngine) window.AudioEngine.playSFX('film_stopp'); F.radio([['berattare', ['Nej. Så gick det inte till. Den kom inte ända fram. Vi tar om det.', 'Nej. Lasse hade stark trea i engelska och tvåa i gymnastik, men han träffade. En gång till.', 'Inte så heller. Håll siktet på den hela vägen, även när den vänder.'][(s.fails - 1) % 3]]], true); };
    me.sight = function (ctx, V) {
        const s = this; if (s.phase !== 'sikta' && s.phase !== 'omtag') return; const x = (s.aim.x + 1) / 2 * V.w, y = (1 - s.aim.y) / 2 * V.h, on = s.hold || (F._keys && F._keys.ebk), r = on ? 40 : 46;
        ctx.save(); ctx.strokeStyle = on ? '#ff4a4a' : '#ffd45a'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, 7); ctx.stroke(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(x + a * r * 0.7, y + b * r * 0.7); ctx.lineTo(x + a * r * 1.5, y + b * r * 1.5); ctx.stroke(); });
        const w = 250, X = V.w / 2 - w / 2, Y = V.h - 62; ctx.fillStyle = 'rgba(16,11,8,0.74)'; F.round(ctx, X - 16, Y - 10, w + 32, 62, 8); ctx.fill(); ctx.fillStyle = '#efe0b8'; ctx.fillRect(X, Y - 2, w, 24); ctx.fillStyle = '#2a1c12'; ctx.font = 'bold 19px "Courier Prime", monospace'; ctx.textAlign = 'center'; ctx.fillText('KULSPRUTA', V.w / 2, Y + 16); ctx.fillStyle = '#3a2620'; ctx.fillRect(X, Y + 31, w, 13); ctx.fillStyle = '#ff3a48'; ctx.fillRect(X, Y + 31, w * Math.min(1, s.hits / NEED), 13); ctx.strokeStyle = '#8c6222'; ctx.lineWidth = 2; ctx.strokeRect(X, Y + 31, w, 13);
        const k = cl(1 - s.tm / LIM, 0, 1); ctx.fillStyle = 'rgba(16,11,8,0.6)'; ctx.fillRect(V.w / 2 - 130, V.h - 82, 260, 8); ctx.fillStyle = k > 0.35 ? '#ffb040' : '#ff4a30'; ctx.fillRect(V.w / 2 - 130, V.h - 82, 260 * k, 8); ctx.restore();
    };
})();
