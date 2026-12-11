/**
 * DRAKEN X — SCENKIT
 * Delade hjälpare och scenfabrik för de nyare scenerna (scene2_miljoer.js,
 * scene4_cockpit.js, scene4_akter.js). Exponeras som window.SceneKit.
 *
 * Lägen:
 *   mode 'room'     (standard)  2.5D-rum där Lasse och Conny går omkring.
 *   mode 'cutscene'             Fri kamera, inga gående figurer. Klick tolkas direkt.
 * Alla scener kan ha: intro (en gång), sequence + onDone (automatisk dialog som
 * låser upp utgången), interact (pusselogik) och hotspots (tittatexter/utgångar).
 */
(function () {
    'use strict';
    const T = THREE;

    // Röstprofiler för de nya rollerna (webbläsarens röstmotor väljer språk och tonläge)
    const VOICES = {
        erlander:  { name: 'TAGE ERLANDER', color: '#c9b79a', lang: 'sv-SE', pitch: 0.82, rate: 0.9, dialect: 'none' },
        kampmann:  { name: 'VIGGO KAMPMANN', color: '#e0a0a0', lang: 'da-DK', pitch: 0.9, rate: 1.0, dialect: 'none' },
        kennedy:   { name: 'JOHN F. KENNEDY (SKRÖNAN)', color: '#9ec3ff', lang: 'en-US', pitch: 0.9, rate: 0.92, dialect: 'none' },
        amerikan:  { name: 'AMERIKANSK PILOT', color: '#8fd0ff', lang: 'en-US', pitch: 0.8, rate: 1.05, dialect: 'none' },
        baudouin:  { name: 'KUNG BAUDOUIN (SKRÖNAN)', color: '#d8c7ff', lang: 'fr-FR', pitch: 1.0, rate: 0.95, dialect: 'none' },
        tito:      { name: 'MARSKALK TITO (SKRÖNAN)', color: '#ffb36b', lang: 'sr-RS', pitch: 0.75, rate: 0.9, dialect: 'none' },
        kejsare:   { name: 'KEJSARE HAILE SELASSIE (SKRÖNAN)', color: '#ffd45a', lang: 'sv-SE', pitch: 0.95, rate: 0.82, dialect: 'none' },
        prinsessa: { name: 'DEN ETIOPISKA PRINSESSAN', color: '#ffb0d8', lang: 'sv-SE', pitch: 1.3, rate: 0.9, dialect: 'none' },
        danskkung: { name: 'KUNG FREDERIK IX (SKRÖNAN)', color: '#ff9a9a', lang: 'da-DK', pitch: 0.78, rate: 0.92, dialect: 'none' },
        hovmastare:{ name: 'HOVMÄSTAREN', color: '#e6e6e6', lang: 'sv-SE', pitch: 1.0, rate: 0.95, dialect: 'none' },
        kock:      { name: 'PALATSKOCKEN', color: '#ff8a5a', lang: 'sv-SE', pitch: 0.85, rate: 1.1, dialect: 'none' },
        johansson: { name: 'KVARTERSPOLIS JOHANSSON', color: '#8aa4d0', lang: 'sv-SE', pitch: 0.88, rate: 0.95, dialect: 'sodermalm' },
        kollega:   { name: 'POLISKOLLEGAN', color: '#9ab0d0', lang: 'sv-SE', pitch: 0.95, rate: 1.0, dialect: 'none' },
        tankbil:   { name: 'TANKBILSFÖRAREN', color: '#cfcf9a', lang: 'sr-RS', pitch: 0.82, rate: 0.95, dialect: 'none' },
        prinsessen:{ name: 'PRINSESSAN', color: '#ffc0d8', lang: 'da-DK', pitch: 1.25, rate: 0.95, dialect: 'none' },
        sekreterare:{ name: 'SEKRETERAREN', color: '#d8d8f0', lang: 'en-US', pitch: 1.2, rate: 1.0, dialect: 'none' },
        ambassador:{ name: 'AMBASSADÖR HALE', color: '#b0b8c8', lang: 'en-US', pitch: 0.8, rate: 0.9, dialect: 'none' },
        june:{ name: 'JUNE', color: '#ffa0b0', lang: 'en-US', pitch: 1.3, rate: 1.0, dialect: 'none' },
        violinist:{ name: 'MUSIKANTEN', color: '#c8a070', lang: 'fr-FR', pitch: 0.95, rate: 0.95, dialect: 'none' },
        berattare: { name: 'BERÄTTAREN', color: '#e8e0c8', lang: 'sv-SE', pitch: 0.9, rate: 0.9, dialect: 'none' }
    };
    if (window.VoiceEngine && window.VoiceEngine.profiles) {
        Object.keys(VOICES).forEach(k => { if (!window.VoiceEngine.profiles[k]) window.VoiceEngine.profiles[k] = VOICES[k]; });
    }

    // ------------------------------------------------------------------
    // Hjälpare
    // ------------------------------------------------------------------
    const mat = (c, r = 0.7, m = 0.05, extra) =>
        new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, extra || {}));
    const glow = (c) => new T.MeshBasicMaterial({ color: c, fog: false });
    const px = (worldX) => Math.round(640 + (worldX / 6.8) * 640);

    function put(parent, mesh, x, y, z, shadow = true) {
        mesh.position.set(x, y, z);
        if (shadow) { mesh.castShadow = true; mesh.receiveShadow = true; }
        parent.add(mesh);
        return mesh;
    }
    const box = (p, w, h, d, x, y, z, m) => put(p, new T.Mesh(new T.BoxGeometry(w, h, d), m), x, y, z);
    const cyl = (p, rt, rb, h, x, y, z, m, seg = 16) => put(p, new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m), x, y, z);
    const ball = (p, r, x, y, z, m) => put(p, new T.Mesh(new T.SphereGeometry(r, 16, 12), m), x, y, z);

    function canvasTexture(w, h, draw) {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        draw(c.getContext('2d'), w, h);
        return new T.CanvasTexture(c);
    }

    /** Skylt med text (självlysande, påverkas inte av dimma). */
    function sign(parent, text, w, h, x, y, z, opt = {}) {
        const bg = opt.bg || '#c8102e', fg = opt.fg || '#fff2c4';
        const tex = canvasTexture(512, Math.max(64, Math.round(512 * h / w)), (g, cw, ch) => {
            g.fillStyle = bg; g.fillRect(0, 0, cw, ch);
            if (opt.border !== false) {
                g.strokeStyle = opt.border || fg; g.lineWidth = 10;
                g.strokeRect(10, 10, cw - 20, ch - 20);
            }
            g.fillStyle = fg;
            g.textAlign = 'center'; g.textBaseline = 'middle';
            const lines = String(text).split('\n');
            const fs = opt.font || Math.min(ch / (lines.length + 0.6), cw / (Math.max(...lines.map(l => l.length)) * 0.62 + 1));
            g.font = 'bold ' + Math.round(fs) + 'px Oswald, Impact, Arial Black, sans-serif';
            lines.forEach((l, i) => g.fillText(l, cw / 2, ch / 2 + (i - (lines.length - 1) / 2) * fs * 1.08));
        });
        const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, fog: false }));
        m.position.set(x, y, z);
        if (opt.ry) m.rotation.y = opt.ry;
        parent.add(m);
        return m;
    }

    /** Upplyst fönster med spröjs. */
    function windowLit(parent, w, h, x, y, z, color = 0xffd98a) {
        const g = new T.Group();
        g.add(new T.Mesh(new T.PlaneGeometry(w, h), glow(color)));
        const bar = mat(0x2a1d14, 0.8);
        box(g, w + 0.14, 0.07, 0.06, 0, h / 2, 0.02, bar);
        box(g, w + 0.14, 0.07, 0.06, 0, -h / 2, 0.02, bar);
        box(g, 0.07, h, 0.06, -w / 2, 0, 0.02, bar);
        box(g, 0.07, h, 0.06, w / 2, 0, 0.02, bar);
        box(g, 0.05, h, 0.05, 0, 0, 0.02, bar);
        box(g, w, 0.05, 0.05, 0, 0.0, 0.02, bar);
        g.position.set(x, y, z);
        parent.add(g);
        return g;
    }

    /** Amerikansk 50-talsbil, nosen åt +x. */
    function makeCar(o = {}) {
        const car = new T.Group();
        const body = mat(o.body || 0x1a1715, 0.32, 0.18);
        const top = mat(o.top || o.body || 0xb52222, 0.34, 0.12);
        const chrome = mat(0xe9edf0, 0.2, 0.35);
        const glass = mat(0x1d2c3d, 0.1, 0.1, { emissive: 0x0a1018, emissiveIntensity: 0.6 });
        const tyre = mat(0x0c0c0d, 0.9, 0.0);
        box(car, 4.3, 0.52, 1.72, 0, 0.56, 0, body);
        box(car, 1.25, 0.16, 1.62, 1.5, 0.9, 0, body);             // huv
        box(car, 1.05, 0.14, 1.6, -1.65, 0.9, 0, body);            // bagage
        box(car, 1.9, 0.5, 1.5, -0.15, 1.15, 0, glass);            // kupé
        box(car, 1.95, 0.08, 1.56, -0.15, 1.42, 0, top);           // tak
        [[0.7, 1.45], [-1.05, 1.15]].forEach(([x]) => box(car, 0.08, 0.5, 1.56, x, 1.15, 0, body)); // stolpar
        if (o.fins) {
            [-1, 1].forEach(s => { const f = box(car, 0.7, 0.22, 0.1, -2.05, 1.0, s * 0.76, body); f.rotation.z = 0.22; });
        }
        [-1, 1].forEach(s => {
            box(car, 4.34, 0.05, 0.03, 0, 0.62, s * 0.87, chrome); // kromlist
            ball(car, 0.14, 2.12, 0.66, s * 0.55, glow(0xfff1c2));  // strålkastare
            box(car, 0.08, 0.12, 0.22, -2.17, 0.72, s * 0.58, glow(0xc01818)); // baklykta
        });
        box(car, 0.14, 0.18, 1.7, 2.2, 0.32, 0, chrome);           // främre stötfångare
        box(car, 0.14, 0.18, 1.7, -2.2, 0.32, 0, chrome);          // bakre
        box(car, 0.05, 0.22, 0.9, 2.17, 0.62, 0, chrome);          // grill
        [[1.4, 0.84], [1.4, -0.84], [-1.4, 0.84], [-1.4, -0.84]].forEach(([x, z]) => {
            const w = cyl(car, 0.34, 0.34, 0.24, x, 0.34, z, tyre, 20);
            w.rotation.x = Math.PI / 2;
            const white = cyl(car, 0.25, 0.25, 0.255, x, 0.34, z, mat(0xe8e1cf, 0.8), 20);
            white.rotation.x = Math.PI / 2;
            const hub = cyl(car, 0.13, 0.13, 0.27, x, 0.34, z, chrome, 14);
            hub.rotation.x = Math.PI / 2;
        });
        return car;
    }

    /** Gatlykta i 50-talsstil. */
    function lampPost(parent, x, z, lightColor = 0xffd9a0, withLight = true, h = 4.2) {
        const g = new T.Group();
        const iron = mat(0x2c353d, 0.5, 0.35);
        cyl(g, 0.06, 0.1, h, 0, h / 2, 0, iron, 10);
        const arm = box(g, 0.9, 0.06, 0.06, 0.4, h, 0, iron);
        put(g, new T.Mesh(new T.SphereGeometry(0.24, 16, 12), glow(lightColor)), 0.85, h - 0.05, 0, false);
        if (withLight) {
            const l = new T.PointLight(lightColor, 0.9, 9);
            l.position.set(0.85, h - 0.3, 0.1);
            g.add(l);
        }
        g.position.set(x, 0, z);
        parent.add(g);
        return g;
    }

    /** Registrera hotspot. */
    function hot(mesh, id, name, worldX, look = 'front', walkY = 612) {
        window.Renderer.registerInteractive(mesh, { id, name, walkX: px(worldX), walkY, lookAt: look });
    }


    // ------------------------------------------------------------------
    // Fler hjälpare
    // ------------------------------------------------------------------
    function skyDome(stops, radius = 90) {
        const tex = canvasTexture(16, 256, (g, w, hh) => {
            const grad = g.createLinearGradient(0, 0, 0, hh);
            stops.forEach(([p, col]) => grad.addColorStop(p, col));
            g.fillStyle = grad; g.fillRect(0, 0, w, hh);
        });
        const dome = new T.Mesh(new T.SphereGeometry(radius, 24, 16),
            new T.MeshBasicMaterial({ map: tex, side: T.BackSide, fog: false, depthWrite: false }));
        dome.renderOrder = -10;
        return dome;
    }

    function glowSprite(color, size) {
        const tex = canvasTexture(128, 128, (g, w, hh) => {
            const gr = g.createRadialGradient(w / 2, hh / 2, 0, w / 2, hh / 2, w / 2);
            gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
            g.fillStyle = gr; g.fillRect(0, 0, w, hh);
        });
        const s = new T.Sprite(new T.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
        s.scale.set(size, size, 1);
        return s;
    }

    /** Placera en levande figur (andas, blinkar, pratar när den talar). */
    function person(R, id, style, x, y, z, ry = 0, scale = 1, hotspot) {
        const a = R.createCharacterMesh(id, style || {});
        a.group.position.set(x, y, z);
        a.group.rotation.y = ry;
        a.group.scale.setScalar(scale);
        R.actorsGroup.add(a.group);
        if (hotspot) R.registerInteractive(a.hitbox, Object.assign({ id, name: id, walkX: 640, walkY: 620 }, hotspot));
        return a;
    }

    /** Byt ut Lasse mot en annan spelbar figur och göm Conny. */
    function playAs(R, gs, id, style) {
        [R.lasseActor, R.connyActor].forEach(a => {
            if (!a) return;
            if (a.group.parent) a.group.parent.remove(a.group);
            const i = R.allActors ? R.allActors.indexOf(a) : -1; if (i >= 0) R.allActors.splice(i, 1);
            R.clickableMeshes = (R.clickableMeshes || []).filter(m => m !== a.hitbox);
        });
        R.connyActor = null;
        const a = R.createCharacterMesh(id, style || {});
        const pos = R.screenToWorld(gs.player.x, gs.player.y);
        a.group.position.copy(pos);
        R.actorsGroup.add(a.group);
        R.lasseActor = a;
        gs.playerSpeakerId = id;
        return a;
    }

    // ------------------------------------------------------------------
    // Scenfabrik
    // ------------------------------------------------------------------
    const goTo = (sceneId, side) => {
        window.GameState.entryFrom = side;
        window.Engine.loadScene(sceneId);
    };

    function makeCtx() {
        const gs = window.GameState, V = window.VoiceEngine, R = window.Renderer;
        return {
            gs, V, R,
            say: (spk, txt, cb) => V.speak(spk, txt, cb ? { onComplete: cb } : {}),
            seq: (lines, cb) => V.speakSequence(lines.map(([speaker, text]) => ({ speaker, text })), cb || null),
            has: (id) => gs.hasItem(id),
            give: (id) => gs.addItem(id),
            take: (id) => gs.removeItem(id),
            flag: (f) => gs.getFlag(f),
            set: (f, v = true) => gs.setFlag(f, v),
            go: (id, side) => goTo(id, side)
        };
    }

    function makeScene(def) {
        const mode = def.mode || 'room';
        const hotspots = def.hotspots || {};
        window.Engine.registerScene(def.id, {
            fx: {},
            init() {
                const R = window.Renderer, gs = window.GameState;
                R.clearScene(def.fog[0], def.fog[1], def.grade);
                gs.webgl.cameraMode = mode === 'room' ? 'room_25d' : 'cutscene_3d';
                gs.playerSpeakerId = null;
                const from = gs.entryFrom;
                gs.entryFrom = null;
                if (mode === 'room') {
                    const st = def.starts || {};
                    const start = st[from] || st.default || [180, 640, 'right'];
                    gs.player.x = start[0]; gs.player.y = start[1]; gs.player.direction = start[2] || 'right';
                    gs.companion.x = start[0] + (start[2] === 'left' ? 90 : -90); gs.companion.y = start[1] - 18;
                    gs.companion.direction = start[2] || 'right';
                }
                this.fx = {};
                this.t = 0;
                def.build.call(this, R, gs);
                if (mode === 'room') R.spawnMainActors(true);
                if (def.playAs) playAs(R, gs, def.playAs[0], def.playAs[1]);
                this._cam(0);
            },
            _cam(t) {
                if (mode === 'room' || !def.camera) return;
                const R = window.Renderer, c = def.camera, sw = c.sway || 0;
                R.camera.position.set(c.pos[0] + Math.sin(t * 0.5) * sw, c.pos[1] + Math.sin(t * 0.37) * sw * 0.5, c.pos[2]);
                R.camera.lookAt(c.look[0], c.look[1], c.look[2]);
                if (c.fov && R.camera.fov !== c.fov) { R.camera.fov = c.fov; R.camera.updateProjectionMatrix(); }
            },
            onEnter() {
                const gs = window.GameState, V = window.VoiceEngine;
                if (def.onEnter) def.onEnter.call(this, makeCtx());
                const ctx = makeCtx();
                const doneFlag = def.id + 'Done';
                if (def.sequence && (def.always || !gs.getFlag(doneFlag))) {
                    V.speakSequence(def.sequence, () => {
                        gs.setFlag(doneFlag);
                        if (def.onDone) def.onDone.call(this, ctx);
                    });
                    return;
                }
                const flag = def.id + 'IntroPlayed';
                if (def.intro && !gs.getFlag(flag)) {
                    gs.setFlag(flag, true);
                    V.speakSequence(def.intro);
                }
            },
            update(dt, ts) {
                this.t = ts * 0.001;
                this._cam(this.t);
                if (def.update) def.update.call(this, dt, this.t);
            },
            onInteract(id, verb, item) {
                const ctx = makeCtx();
                if (def.interact) {
                    const r = def.interact.call(this, ctx, id, verb, item);
                    if (r) return true;
                }
                const h = hotspots[id];
                if (!h) return false;
                if (h.exit) { goTo(h.exit[0], h.exit[1]); return true; }
                const pick = (h.other && verb && verb !== 'TITTA PÅ' && verb !== 'GÅ TILL') ? h.other : h.look;
                if (Array.isArray(pick[0])) window.VoiceEngine.speakSequence(pick.map(([s, t]) => ({ speaker: s, text: t })));
                else window.VoiceEngine.speak(pick[0], pick[1]);
                return true;
            }
        });
    }

    window.GoTo = goTo;
    window.SceneKit = { T, mat, glow, px, put, box, cyl, ball, canvasTexture, sign, windowLit, makeCar, lampPost, hot,
        skyDome, glowSprite, person, makeScene, goTo, makeCtx, playAs, VOICES };
})();
