/**
 * DRAKEN X — SCENKIT
 * Delade hjälpare och scenfabrik för de nyare scenerna. Exponeras som window.SceneKit.
 *
 * Lägen:
 *   mode 'room'     (standard)  2.5D-rum där spelfiguren går omkring.
 *   mode 'cutscene'             Fri kamera, inga gående figurer. Klick tolkas direkt.
 * Alla scener kan ha: intro (en gång), sequence + onDone (automatisk dialog),
 * interact (pusselogik), hotspots (tittatexter/utgångar) och playAs (annan spelfigur
 * än Lasse, med egen väska).
 */
(function () {
    'use strict';
    const T = THREE;

    // Röstprofiler för de nyare rollerna. Språket styr vilken röst webbläsaren väljer;
    // enstaka repliker på annat språk anges per replik ([talare, text, 'en-US']).
    const SV = 'sv-SE';
    const V = (name, color, pitch, rate, lang) => ({ name, color, lang: lang || SV, pitch, rate, dialect: 'none' });
    const VOICES = {
        berattare:  V('BERÄTTAREN', '#e8e0c8', 0.9, 0.9),
        ragnarok:   V('TEKN. DR SIGVARD RAGNARÖK', '#9fe0ff', 1.05, 1.08),
        nattvakt:   V('NATTVAKTEN EVERT', '#b8c8a0', 0.85, 0.9),
        sture:      V('STURE PÅ SHELL', '#ffd27a', 0.8, 0.85),
        korvgubbe:  V('KORV-OLLE', '#e8a878', 0.9, 0.95),
        erlander:   V('TAGE ERLANDER', '#c9b79a', 0.82, 0.9),
        aina:       V('AINA ERLANDER', '#f0c8b0', 1.15, 0.95),
        telefonist: V('TELEFONISTEN I MELLÖSA', '#c8d8a8', 1.25, 1.05),
        tant:       V('EN RÖST PÅ LINJEN', '#d8c8e8', 1.3, 1.0),
        kampmann:   V('VIGGO KAMPMANN', '#e0a0a0', 0.9, 1.0, 'da-DK'),
        prinsessen: V('PRINSESSAN', '#ffc0d8', 1.25, 0.95),
        kammarfru:  V('FRØKEN MORTENSEN', '#e8d0c0', 1.1, 0.92),
        danskkung:  V('KUNG FREDERIK IX (SKRÖNAN)', '#ff9a9a', 0.78, 0.92),
        kennedy:    V('JOHN F. KENNEDY (SKRÖNAN)', '#9ec3ff', 0.9, 0.92),
        sekreterare: V('SEKRETERAREN', '#d8d8f0', 1.2, 1.0),
        baudouin:   V('KUNG BAUDOUIN (SKRÖNAN)', '#d8c7ff', 1.0, 0.95, 'fr-FR'),
        amerikan:   V('AMERIKANSK PILOT', '#8fd0ff', 0.8, 1.05),
        ambassador: V('AMBASSADÖR HALE', '#b0b8c8', 0.8, 0.9),
        june:       V('JUNE', '#ffa0b0', 1.3, 1.0),
        violinist:  V('MUSIKANTEN', '#c8a070', 0.95, 0.95),
        tito:       V('MARSKALK TITO (SKRÖNAN)', '#ffb36b', 0.75, 0.9),
        dragan:     V('TANKBILSFÖRAREN DRAGAN', '#cfcf9a', 0.82, 0.95),
        kokerska:   V('KOKERSKAN MILICA', '#f0b090', 1.1, 1.0),
        kypare:     V('KYPAREN', '#d0d0d0', 0.95, 1.0),
        kejsare:    V('KEJSAR HAILE SELASSIE (SKRÖNAN)', '#ffd45a', 0.95, 0.82),
        prinsessa:  V('DEN ETIOPISKA PRINSESSAN', '#ffb0d8', 1.3, 0.9),
        hovmastare: V('HOVMÄSTAREN', '#e6e6e6', 1.0, 0.95),
        kock:       V('PALATSKOCKEN', '#ff8a5a', 0.85, 1.1),
        legosoldat: V('LEGOSOLDATEN', '#b0a890', 0.8, 0.95),
        johansson:  V('KVARTERSPOLIS JOHANSSON', '#8aa4d0', 0.88, 0.95),
        bilhandlare: V('BILHANDLAREN PÅ STRANDVÄGEN', '#d8c090', 1.0, 1.05),
        maklare:    V('MÄKLAREN I DJURSHOLM', '#c8b8d8', 1.1, 1.0)
    };
    if (window.VoiceEngine && window.VoiceEngine.profiles) {
        Object.keys(VOICES).forEach(k => { window.VoiceEngine.profiles[k] = VOICES[k]; });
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
    const cone = (p, r, h, x, y, z, m, seg = 12) => put(p, new T.Mesh(new T.ConeGeometry(r, h, seg), m), x, y, z);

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
            lines.forEach((l, i) => g.fillText(l, cw / 2, ch / 2 + (i - (lines.length - 1) / 2) * fs * 1.08, cw - 44));
        });
        const material = opt.lit ? new T.MeshStandardMaterial({ map: tex, roughness: 0.8 }) : new T.MeshBasicMaterial({ map: tex, fog: false });
        const m = new T.Mesh(new T.PlaneGeometry(w, h), material);
        m.position.set(x, y, z);
        if (opt.ry) m.rotation.y = opt.ry;
        if (opt.rx) m.rotation.x = opt.rx;
        parent.add(m);
        return m;
    }

    /** Målad yta (tavla, karta, etikett): rita fritt på en canvas. */
    function painted(parent, w, h, x, y, z, draw, opt = {}) {
        const tex = canvasTexture(opt.res || 256, Math.round((opt.res || 256) * h / w), draw);
        const material = opt.glow ? new T.MeshBasicMaterial({ map: tex, fog: false, transparent: !!opt.transparent })
            : new T.MeshStandardMaterial({ map: tex, roughness: opt.rough || 0.85, transparent: !!opt.transparent });
        const m = new T.Mesh(new T.PlaneGeometry(w, h), material);
        m.position.set(x, y, z);
        if (opt.ry) m.rotation.y = opt.ry;
        if (opt.rx) m.rotation.x = opt.rx;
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
        box(g, 0.9, 0.06, 0.06, 0.4, h, 0, iron);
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
        return mesh;
    }
    /** Osynlig klickyta (för saker som är för små eller sammansatta). */
    function hotBox(parent, w, h, d, x, y, z, id, name, worldX, look, walkY) {
        const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false }));
        m.position.set(x, y, z);
        m.userData.noContact = true;
        parent.add(m);
        return hot(m, id, name, worldX === undefined ? x : worldX, look, walkY);
    }

    function skyDome(stops, radius = 90) {
        const tex = canvasTexture(16, 256, (g, w, hh) => {
            const grad = g.createLinearGradient(0, 0, 0, hh);
            stops.forEach(([p, col]) => grad.addColorStop(p, col));
            g.fillStyle = grad; g.fillRect(0, 0, w, hh);
        });
        const dome = new T.Mesh(new T.SphereGeometry(radius, 24, 16),
            new T.MeshBasicMaterial({ map: tex, side: T.BackSide, fog: false, depthWrite: false }));
        dome.renderOrder = -10;
        dome.userData.noContact = true;
        return dome;
    }

    let _glowTex = null;
    function glowSprite(color, size, opacity = 1) {
        if (!_glowTex) _glowTex = canvasTexture(128, 128, (g, w, hh) => {
            const gr = g.createRadialGradient(w / 2, hh / 2, 0, w / 2, hh / 2, w / 2);
            gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
            g.fillStyle = gr; g.fillRect(0, 0, w, hh);
        });
        const s = new T.Sprite(new T.SpriteMaterial({ map: _glowTex, color, opacity, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
        s.scale.set(size, size, 1);
        s.userData.noContact = true;
        return s;
    }

    let _puffTex = null;
    /** Mjuk rök-/molntuss (vanlig blandning, inte additiv). */
    function puff(color, size, opacity = 0.7) {
        if (!_puffTex) _puffTex = canvasTexture(128, 128, (g, w, h) => {
            for (let i = 0; i < 12; i++) {
                const cx = 34 + Math.random() * 60, cy = 40 + Math.random() * 48, r = 22 + Math.random() * 22;
                const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
                gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
                g.fillStyle = gr; g.fillRect(0, 0, w, h);
            }
        });
        const s = new T.Sprite(new T.SpriteMaterial({ map: _puffTex, color, opacity, transparent: true, depthWrite: false, fog: false }));
        s.scale.set(size, size * 0.62, 1);
        s.userData.noContact = true;
        return s;
    }

    /** Stjärnhimmel som punkter på en halvsfär. */
    function stars(n = 260, radius = 80, color = 0xffffff) {
        const pos = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
            const a = Math.random() * Math.PI * 2, e = 0.12 + Math.random() * 1.3;
            pos[i * 3] = Math.cos(a) * Math.cos(e) * radius;
            pos[i * 3 + 1] = Math.sin(e) * radius;
            pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * radius;
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(pos, 3));
        const p = new T.Points(g, new T.PointsMaterial({ color, size: 0.55, sizeAttenuation: true, transparent: true, opacity: 0.9, fog: false, depthWrite: false }));
        p.userData.noContact = true;
        return p;
    }

    /** Placera en levande figur (andas, blinkar, pratar när den talar). y = golvhöjd för fötterna. */
    function person(R, id, style, x, y, z, ry = 0, scale = 1, hotspot) {
        const a = R.createCharacterMesh(id, style || {});
        a.group.position.set(x, y, z);
        a.baseY = y;
        a.group.rotation.y = ry;
        a.group.scale.setScalar(scale);
        a.group.scale.y = scale * ((style && style.heightScale) || 1);
        R.actorsGroup.add(a.group);
        if (hotspot) R.registerInteractive(a.hitbox, Object.assign({ id, name: id, walkX: px(x), walkY: 612 }, hotspot));
        return a;
    }
    const SIT = { thigh: -1.5, knee: 1.5, arm: -0.35, elbow: -0.9 };
    /** Sittande figur. seatH = sitsens höjd över golvet (0,48 ger fötterna i golvet på en vuxen). */
    function seated(R, id, style, x, seatH, z, ry = 0, scale = 1, hotspot) {
        const st = Object.assign({}, style, { pose: Object.assign({}, SIT, style && style.pose) });
        return person(R, id, st, x, seatH - 0.9 * scale * ((style && style.heightScale) || 1), z, ry, scale, hotspot);
    }

    /** Byt ut Lasse mot en annan spelbar figur (med egen väska) och göm Conny. */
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
        gs.altInventories = gs.altInventories || {};
        if (!gs._mainInventory) gs._mainInventory = gs.inventory;
        gs.inventory = gs.altInventories[id] || (gs.altInventories[id] = []);
        return a;
    }

    // ------------------------------------------------------------------
    // Rekvisita
    // ------------------------------------------------------------------
    function tree(parent, kind, x, z, h = 3, col, opts) {
        if (window.Gronska) return window.Gronska.tree(parent, kind, x, z, h, col, opts);     // lövverk som rör sig i vinden
        const g = new T.Group();
        if (kind === 'spruce') {
            cyl(g, 0.08 * h / 3, 0.13 * h / 3, h * 0.3, 0, h * 0.15, 0, mat(0x4a3220, 0.95), 7);
            for (let i = 0; i < 3; i++) cone(g, h * (0.3 - i * 0.07), h * 0.42, 0, h * (0.42 + i * 0.22), 0, mat(col || 0x23522c, 0.95), 9);
        } else if (kind === 'birch') {
            cyl(g, 0.05 * h / 3, 0.08 * h / 3, h * 0.75, 0, h * 0.375, 0, mat(0xe8e6dc, 0.8), 7);
            const c = ball(g, h * 0.3, 0, h * 0.82, 0, mat(col || 0x7aa83a, 0.9)); c.scale.set(1, 1.25, 1);
            ball(g, h * 0.2, h * 0.14, h * 0.66, 0.05, mat(col || 0x6a9a34, 0.9));
        } else if (kind === 'palm') {
            const trunk = cyl(g, 0.07, 0.12, h, 0, h / 2, 0, mat(0x7a5a38, 0.9), 8); trunk.rotation.z = 0.06;
            for (let i = 0; i < 9; i++) {
                const a = (i / 9) * Math.PI * 2;
                const leaf = put(g, new T.Mesh(new T.SphereGeometry(1, 8, 6), mat(col || 0x2f7a36, 0.8)), Math.cos(a) * h * 0.2, h - 0.08, Math.sin(a) * h * 0.2);
                leaf.scale.set(h * 0.26, 0.04, 0.16); leaf.rotation.y = -a; leaf.rotation.z = -0.5;
            }
        } else if (kind === 'acacia') {
            const t1 = cyl(g, 0.07, 0.13, h * 0.7, 0, h * 0.35, 0, mat(0x5a4028, 0.95), 7); t1.rotation.z = 0.12;
            const c = ball(g, h * 0.5, 0.1, h * 0.78, 0, mat(col || 0x5a7a2e, 0.9)); c.scale.set(1.3, 0.28, 1.0);
            const c2 = ball(g, h * 0.3, -h * 0.25, h * 0.7, 0.1, mat(col || 0x4e6e28, 0.9)); c2.scale.set(1.2, 0.3, 1.0);
        } else {    // lövträd / jakaranda
            cyl(g, 0.09 * h / 3, 0.15 * h / 3, h * 0.5, 0, h * 0.25, 0, mat(0x4a3424, 0.95), 7);
            ball(g, h * 0.34, 0, h * 0.68, 0, mat(col || 0x3f7a34, 0.9));
            ball(g, h * 0.26, h * 0.22, h * 0.6, 0.1, mat(col || 0x356a2c, 0.9));
            ball(g, h * 0.24, -h * 0.2, h * 0.62, -0.1, mat(col || 0x4a8a3a, 0.9));
        }
        g.position.set(x, 0, z);
        g.userData.noContact = true;
        parent.add(g);
        return g;
    }

    function bush(parent, x, z, s = 0.6, col = 0x2f6a30, flower, opts) {
        if (window.Gronska) return window.Gronska.bush(parent, x, z, s, col, flower, opts);
        const g = new T.Group();
        ball(g, s, 0, s * 0.7, 0, mat(col, 0.95)).scale.set(1.2, 0.8, 1);
        ball(g, s * 0.7, s * 0.7, s * 0.55, 0.1, mat(col, 0.95));
        if (flower) for (let i = 0; i < 7; i++) ball(g, s * 0.12, (Math.random() - 0.5) * s * 1.8, s * (0.8 + Math.random() * 0.5), s * 0.6 + Math.random() * 0.1, mat(flower, 0.7));
        g.position.set(x, 0, z); parent.add(g);
        return g;
    }

    function table(parent, w, d, h, x, z, topMat, legMat) {
        const g = new T.Group();
        box(g, w, 0.07, d, 0, h, 0, topMat);
        const lm = legMat || topMat;
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cyl(g, 0.035, 0.03, h, sx * (w / 2 - 0.09), h / 2, sz * (d / 2 - 0.09), lm, 8));
        g.position.set(x, 0, z); parent.add(g);
        return g;
    }

    function chair(parent, x, z, ry, seatMat, woodMat, hgt = 0.5) {
        const g = new T.Group();
        const wm = woodMat || mat(0x5a3a1e, 0.6);
        box(g, 0.5, 0.07, 0.5, 0, hgt, 0, seatMat || wm);
        box(g, 0.5, 0.55, 0.06, 0, hgt + 0.33, -0.23, seatMat || wm);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cyl(g, 0.025, 0.02, hgt, sx * 0.21, hgt / 2, sz * 0.21, wm, 6));
        g.position.set(x, 0, z); g.rotation.y = ry || 0; parent.add(g);
        return g;
    }

    function armchair(parent, x, z, ry, m, s = 1) {
        const g = new T.Group();
        box(g, 0.95, 0.36, 0.85, 0, 0.36, 0.02, m);
        box(g, 0.95, 0.85, 0.2, 0, 0.82, -0.36, m);
        box(g, 0.17, 0.55, 0.85, -0.47, 0.5, 0.02, m);
        box(g, 0.17, 0.55, 0.85, 0.47, 0.5, 0.02, m);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cyl(g, 0.035, 0.025, 0.2, sx * 0.4, 0.1, sz * 0.32, mat(0x2a1a10, 0.6), 6));
        g.position.set(x, 0, z); g.rotation.y = ry || 0; g.scale.setScalar(s); parent.add(g);
        return g;
    }

    function rug(parent, w, d, x, z, draw) {
        const tex = canvasTexture(256, Math.round(256 * d / w), draw);
        const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
        m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); m.receiveShadow = true; m.userData.noContact = true;
        parent.add(m);
        return m;
    }

    function framed(parent, w, h, x, y, z, draw, frameCol = 0xc9a23a, opt = {}) {
        const g = new T.Group();
        box(g, w + 0.16, h + 0.16, 0.06, 0, 0, 0, mat(frameCol, 0.4, 0.4));
        painted(g, w, h, 0, 0, 0.035, draw, { res: opt.res || 256 });
        g.position.set(x, y, z); if (opt.ry) g.rotation.y = opt.ry; parent.add(g);
        return g;
    }

    function flag(parent, x, y, z, w, h, stripes, opt = {}) {
        const tex = canvasTexture(128, 96, (g, cw, ch) => {
            if (opt.draw) { opt.draw(g, cw, ch); return; }
            const vertical = opt.vertical;
            stripes.forEach((c, i) => {
                g.fillStyle = c;
                if (vertical) g.fillRect(i * cw / stripes.length, 0, cw / stripes.length + 1, ch);
                else g.fillRect(0, i * ch / stripes.length, cw, ch / stripes.length + 1);
            });
        });
        const m = new T.Mesh(new T.PlaneGeometry(w, h, 8, 1), new T.MeshStandardMaterial({ map: tex, roughness: 0.8, side: T.DoubleSide }));
        m.position.set(x, y, z); m.userData.flagBase = m.geometry.attributes.position.array.slice();
        parent.add(m);
        return m;
    }
    function waveFlag(m, t) {
        const p = m.geometry.attributes.position, b = m.userData.flagBase;
        if (!b) return;
        for (let i = 0; i < p.count; i++) {
            const x = b[i * 3];
            p.array[i * 3 + 2] = Math.sin(x * 4 + t * 4) * 0.06 * (x + m.geometry.parameters.width / 2);
        }
        p.needsUpdate = true;
    }

    function column(parent, x, z, h, r = 0.25, m) {
        const mm = m || mat(0xf2ead8, 0.7);
        const g = new T.Group();
        cyl(g, r, r * 1.08, h, 0, h / 2, 0, mm, 14);
        box(g, r * 2.8, 0.14, r * 2.8, 0, 0.07, 0, mm);
        box(g, r * 2.8, 0.16, r * 2.8, 0, h - 0.02, 0, mm);
        g.position.set(x, 0, z); parent.add(g);
        return g;
    }

    // ------------------------------------------------------------------
    // Flygplan
    // ------------------------------------------------------------------
    /**
     * J 35X "Tors Vrede": dubbeldelta, tvåsitsig huv, tre kronor. Nosen åt +z.
     * Byggd i meter (ca 15 lång, 9,4 i spännvidd). o.gear: landställ ute.
     */
    function makeDraken(o = {}) {
        const R = window.Renderer;
        const jet = new T.Group();
        const skin = new T.MeshStandardMaterial({
            color: 0xcfd6dd, metalness: 0.38, roughness: 0.34,
            map: R && R.proceduralTextures ? R.proceduralTextures.aircraftSkin : null
        });
        const dark = mat(0x23282e, 0.5, 0.3);
        const lathePts = [[0.02, 7.7], [0.14, 7.1], [0.36, 6.2], [0.62, 4.9], [0.82, 3.4], [0.92, 1.2], [0.94, -2.6], [0.86, -5.6], [0.72, -7.4], [0.66, -7.6]];
        const fus = new T.Mesh(new T.LatheGeometry(lathePts.map(p => new T.Vector2(p[0], p[1])), 28), skin);
        fus.rotation.x = Math.PI / 2; fus.castShadow = true; jet.add(fus);
        // Svart bländskydd på nosen + pitotrör
        const anti = new T.Mesh(new T.LatheGeometry([[0.02, 7.72], [0.145, 7.1], [0.365, 6.2]].map(p => new T.Vector2(p[0], p[1])), 20), dark);
        anti.rotation.x = Math.PI / 2; jet.add(anti);
        const pitot = cyl(jet, 0.012, 0.03, 1.5, 0, 0, 8.4, mat(0x9aa2aa, 0.3, 0.5), 6); pitot.rotation.x = Math.PI / 2;

        // Dubbeldeltavinge
        const half = [[0.5, 5.7], [2.35, 0.35], [4.7, -3.3], [4.7, -4.0], [0.5, -5.2]];
        const ws = new T.Shape();
        ws.moveTo(half[0][0], half[0][1]);
        half.slice(1).forEach(p => ws.lineTo(p[0], p[1]));
        half.slice().reverse().forEach(p => ws.lineTo(-p[0], p[1]));
        ws.closePath();
        const wing = new T.Mesh(new T.ExtrudeGeometry(ws, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.08, bevelSegments: 2 }), skin);
        wing.rotation.x = Math.PI / 2; wing.position.y = -0.1; wing.castShadow = true; wing.receiveShadow = true; jet.add(wing);

        // Luftintag (ovala) vid vingroten
        [-1, 1].forEach(s => {
            const lip = put(jet, new T.Mesh(new T.TorusGeometry(0.34, 0.06, 8, 20), skin), s * 0.98, 0.06, 5.5, false);
            lip.scale.set(0.8, 1.2, 1);
            const hole = put(jet, new T.Mesh(new T.CircleGeometry(0.32, 18), new T.MeshBasicMaterial({ color: 0x07090c })), s * 0.98, 0.06, 5.5, false);
            hole.scale.set(0.8, 1.2, 1);
            const duct = cyl(jet, 0.33, 0.4, 2.4, s * 0.98, 0.06, 4.25, skin, 14); duct.rotation.x = Math.PI / 2; duct.scale.set(0.8, 1, 1.2);
        });

        // Huv (tvåsits) med ram
        // två hjälmar under huven (Conny fram, Lasse bak)
        [[4.15, 0xf1efe6], [3.05, 0xf1efe6]].forEach(([z, c], i) => { const h = put(jet, new T.Mesh(new T.SphereGeometry(0.2, 12, 10), mat(c, 0.4, 0.1)), 0, 0.92, z, false); const v = put(jet, new T.Mesh(new T.SphereGeometry(0.17, 10, 8), mat(0x1a2c3c, 0.2, 0.4)), 0, 0.9, z + 0.07, false); put(jet, new T.Mesh(new T.BoxGeometry(0.42, 0.3, 0.3), mat(i ? 0x2b5c8f : 0x7c431e, 0.8)), 0, 0.62, z - 0.02, false); });
        const canopy = put(jet, new T.Mesh(new T.SphereGeometry(1, 22, 14), new T.MeshStandardMaterial({ color: 0x8fb8d8, metalness: 0.4, roughness: 0.06, transparent: true, opacity: o.canopy === undefined ? 0.34 : o.canopy, depthWrite: false })), 0, 0.72, 3.5, false);
        canopy.scale.set(0.5, 0.5, 2.0);
        [2.3, 3.5, 4.7].forEach(z => { const hoop = put(jet, new T.Mesh(new T.TorusGeometry(0.5, 0.03, 6, 18, Math.PI), skin), 0, 0.72, z, false); hoop.scale.y = 1.0 * (z === 3.5 ? 1 : 0.86); hoop.scale.x = z === 3.5 ? 1 : 0.86; });
        const spine = box(jet, 0.5, 0.3, 5.4, 0, 0.82, -0.6, skin); spine.scale.x = 0.9;

        // Fena
        const fs = new T.Shape();
        fs.moveTo(-1.2, 0.7); fs.lineTo(-6.0, 3.9); fs.lineTo(-7.0, 3.9); fs.lineTo(-7.3, 0.7); fs.closePath();
        const fin = new T.Mesh(new T.ExtrudeGeometry(fs, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.04, bevelSegments: 1 }), skin);
        fin.rotation.y = -Math.PI / 2; fin.position.x = 0.06; fin.castShadow = true; jet.add(fin);
        const finTex = canvasTexture(128, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#1a1c20'; g.font = 'bold 44px Oswald, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('35X', w / 2, h / 2 + 2); });
        [-1, 1].forEach(s => {
            const m = new T.Mesh(new T.PlaneGeometry(1.3, 0.65), new T.MeshBasicMaterial({ map: finTex, transparent: true }));
            m.position.set(s * 0.14, 2.3, -5.6); m.rotation.y = s * Math.PI / 2; jet.add(m);
        });

        // Utlopp + efterbrännkammare
        const noz = cyl(jet, 0.62, 0.7, 0.7, 0, 0, -7.9, dark, 20); noz.rotation.x = Math.PI / 2;
        const flame = cone(jet, 0.5, 5.5, 0, 0, -11, new T.MeshBasicMaterial({ color: 0x66c8ff, transparent: true, opacity: 0.75, fog: false, depthWrite: false }), 14);
        flame.rotation.x = -Math.PI / 2; flame.castShadow = false;
        const core = glowSprite(0xffb060, 4.5); core.position.set(0, 0, -8.6); jet.add(core);
        const ebk = new T.PointLight(0xffa050, 0, 26); ebk.position.set(0, 0, -9); jet.add(ebk);
        flame.visible = false; core.visible = false;

        // Tre kronor på vingar och kropp, Tors blixt vid nosen
        const kr = R && R.proceduralTextures ? R.proceduralTextures.treKronor : null;
        if (kr) {
            const km = new T.MeshBasicMaterial({ map: kr, transparent: true });
            [-1, 1].forEach(s => {
                const top = new T.Mesh(new T.CircleGeometry(0.62, 22), km); top.rotation.x = -Math.PI / 2; top.position.set(s * 3.1, 0.13, -2.0); jet.add(top);
                const side = new T.Mesh(new T.CircleGeometry(0.42, 22), km); side.rotation.y = s * Math.PI / 2; side.position.set(s * 0.93, 0.1, -3.4); jet.add(side);
            });
        }
        const boltS = new T.Shape();
        [[0, 0.3], [0.5, 0.05], [0.3, 0.05], [0.85, -0.3], [0.2, -0.05], [0.4, -0.05]].forEach((p, i) => i ? boltS.lineTo(p[0], p[1]) : boltS.moveTo(p[0], p[1]));
        [-1, 1].forEach(s => {
            const bolt = new T.Mesh(new T.ShapeGeometry(boltS), new T.MeshBasicMaterial({ color: 0xf2c200, side: T.DoubleSide }));
            bolt.position.set(s * 0.6, 0.12, 5.6); bolt.rotation.y = s * Math.PI / 2; bolt.scale.setScalar(1.1); jet.add(bolt);
        });

        // Landställ
        const gear = new T.Group();
        const strut = mat(0xaab2ba, 0.4, 0.4), tyre = mat(0x111214, 0.9);
        [[-1.5, -1.6], [1.5, -1.6], [0, 4.3]].forEach(([x, z], i) => {
            cyl(gear, 0.06, 0.06, 1.5, x, -0.95, z, strut, 8);
            const w = cyl(gear, i === 2 ? 0.26 : 0.36, i === 2 ? 0.26 : 0.36, 0.2, x, -1.68, z, tyre, 16); w.rotation.z = Math.PI / 2;
        });
        gear.visible = o.gear !== false;
        jet.add(gear);

        jet.userData = { flame, core, ebk, gear, canopy,
            setBurner(on, k = 1) { flame.visible = core.visible = !!on; ebk.intensity = on ? 2.4 * k : 0; flame.scale.set(k, k, k); } };
        jet.traverse(m => { m.userData.noContact = true; });
        return jet;
    }

    /** J 29 "Flygande Tunnan": tunnformad kropp, nosintag, pilvinge. Nosen åt +z, ca 10 m. */
    function makeTunnan(o = {}) {
        const jet = new T.Group();
        const skin = mat(o.color || 0xc9d0d6, 0.36, 0.36);
        const body = new T.Mesh(new T.LatheGeometry([[0.5, 4.6], [0.95, 3.6], [1.15, 1.5], [1.1, -0.6], [0.7, -1.9], [0.5, -2.2]].map(p => new T.Vector2(p[0], p[1])), 22), skin);
        body.rotation.x = Math.PI / 2; body.castShadow = true; jet.add(body);
        put(jet, new T.Mesh(new T.CircleGeometry(0.5, 18), new T.MeshBasicMaterial({ color: 0x06080a })), 0, 0, 4.61, false);
        const boom = cyl(jet, 0.22, 0.34, 4.4, 0, 0.75, -3.2, skin, 12); boom.rotation.x = Math.PI / 2;
        const ws = new T.Shape();
        [[0.9, 2.2], [5.4, 0.3], [5.4, -0.6], [0.9, 0.4]].forEach((p, i) => i ? ws.lineTo(p[0], p[1]) : ws.moveTo(p[0], p[1]));
        [[-0.9, 0.4], [-5.4, -0.6], [-5.4, 0.3], [-0.9, 2.2]].forEach(p => ws.lineTo(p[0], p[1]));
        const wing = new T.Mesh(new T.ExtrudeGeometry(ws, { depth: 0.14, bevelEnabled: false }), skin);
        wing.rotation.x = Math.PI / 2; wing.position.y = 0.2; wing.castShadow = true; jet.add(wing);
        const fs = new T.Shape(); fs.moveTo(-3.6, 0.9); fs.lineTo(-5.4, 2.9); fs.lineTo(-6.0, 2.9); fs.lineTo(-5.6, 0.9); fs.closePath();
        const fin = new T.Mesh(new T.ExtrudeGeometry(fs, { depth: 0.1, bevelEnabled: false }), skin); fin.rotation.y = -Math.PI / 2; fin.position.x = 0.05; jet.add(fin);
        box(jet, 3.6, 0.08, 0.9, 0, 2.7, -5.5, skin);
        const can = put(jet, new T.Mesh(new T.SphereGeometry(1, 16, 10), mat(0x1a3550, 0.1, 0.5, { transparent: true, opacity: 0.85 })), 0, 1.05, 1.9, false); can.scale.set(0.42, 0.45, 1.1);
        if (o.un) { // FN-vitt med svarta bokstäver
            const t = canvasTexture(128, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#111'; g.font = 'bold 50px Oswald, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('UN', w / 2, h / 2); });
            [-1, 1].forEach(s => { const m = new T.Mesh(new T.PlaneGeometry(1.2, 0.6), new T.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(s * 1.16, 0.1, 1.2); m.rotation.y = s * Math.PI / 2; jet.add(m); });
        }
        jet.traverse(m => { m.userData.noContact = true; });
        return jet;
    }

    // ------------------------------------------------------------------
    // Scenfabrik
    // ------------------------------------------------------------------
    const goTo = (sceneId, side) => {
        window.GameState.entryFrom = side;
        window.Engine.loadScene(sceneId);
    };

    /** Repliklista: [talare, text] eller [talare, text, 'en-US'] eller [talare, text, {lang, blip}] */
    function toLines(lines) {
        return lines.map(l => {
            if (!Array.isArray(l)) return l;
            const o = { speaker: l[0], text: l[1] };
            if (typeof l[2] === 'string') o.lang = l[2];
            else if (l[2]) Object.assign(o, l[2]);
            return o;
        });
    }

    function makeCtx() {
        const gs = window.GameState, Vo = window.VoiceEngine, R = window.Renderer, A = window.AudioEngine;
        return {
            gs, V: Vo, R,
            me: gs.playerSpeakerId || 'lasse',
            say: (spk, txt, cb) => Vo.speak(spk, txt, cb ? { onComplete: cb } : {}),
            seq: (lines, cb) => Vo.speakSequence(toLines(lines), cb || null),
            has: (id) => gs.hasItem(id),
            give: (id) => gs.addItem(id),
            take: (id) => gs.removeItem(id),
            flag: (f) => gs.getFlag(f),
            set: (f, v = true) => gs.setFlag(f, v),
            num: (f) => gs.flags[f] || 0,
            inc: (f) => { gs.setFlag(f, (gs.flags[f] || 0) + 1); return gs.flags[f]; },
            sfx: (name) => { if (A) A.playSFX(name); },
            go: (id, side) => goTo(id, side),
            choose: (opts) => window.Engine.startDialogue(opts.map(o => ({ text: o[0], onSelect: () => { window.Engine.endDialogue(); o[1](); } })))
        };
    }

    function makeScene(def) {
        const mode = def.mode || 'room';
        const hotspots = def.hotspots || {};
        window.Engine.registerScene(def.id, {
            fx: {},
            handlesItemsOnConny: !!def.itemsOnConny,
            init() {
                const R = window.Renderer, gs = window.GameState;
                R.clearScene(def.fog[0], def.fog[1], def.grade);
                gs.webgl.cameraMode = mode === 'room' ? 'room_25d' : 'cutscene_3d';
                const from = gs.entryFrom;
                gs.entryFrom = null;
                if (mode === 'room') {
                    const st = def.starts || {};
                    const start = st[from] || st.default || [180, 640, 'right'];
                    gs.player.x = start[0]; gs.player.y = start[1]; gs.player.direction = start[2] || 'right';
                    gs.companion.x = start[0] + (start[2] === 'left' ? 90 : -90); gs.companion.y = start[1] - 18;
                    gs.companion.direction = start[2] || 'right';
                }
                if (def.pan) R.panLimits = { min: def.pan[0], max: def.pan[1] };
                if (def.cam25 && mode === 'room') { R.cameraDistanceZ = def.cam25.dist || 8.2; R.cameraHeightY = def.cam25.height || 1.65; R.cameraLookY = def.cam25.lookY === undefined ? 1.32 : def.cam25.lookY; }
                if (def.dust === false || mode !== 'room') R.dustEnabled = false;
                this.fx = {};
                this.t = 0; this._t0 = null; this._pendingDone = null;
                if (window.Gronska) window.Gronska.reset();      // varje scen börjar med stilla sommarvind
                def.build.call(this, R, gs);
                if (mode === 'room') R.spawnMainActors(def.conny !== false && !def.playAs);
                if (def.playAs) {
                    const pa = typeof def.playAs === 'function' ? def.playAs(gs) : def.playAs;
                    this.player = playAs(R, gs, pa[0], pa[1]);
                }
                if (def.afterSpawn) def.afterSpawn.call(this, R, gs);
                this._cam(0);
            },
            _minTime() { return typeof def.minTime === 'function' ? def.minTime.call(this) : def.minTime; },
            _cam(t) {
                if (mode === 'room' || !def.camera) return;
                const R = window.Renderer, c = typeof def.camera === 'function' ? def.camera.call(this, t) : def.camera, sw = c.sway || 0;
                R.camera.position.set(c.pos[0] + Math.sin(t * 0.5) * sw, c.pos[1] + Math.sin(t * 0.37) * sw * 0.5, c.pos[2]);
                R.camera.lookAt(c.look[0], c.look[1], c.look[2]);
                if (c.fov && R.camera.fov !== c.fov) { R.camera.fov = c.fov; R.camera.updateProjectionMatrix(); }
            },
            onEnter() {
                const gs = window.GameState, Vo = window.VoiceEngine;
                const ctx = makeCtx();
                if (def.ambience && window.AudioEngine && window.AudioEngine.startAmbience) window.AudioEngine.startAmbience(def.ambience);
                if (def.onEnter && def.onEnter.call(this, ctx) === true) return;
                const doneFlag = def.id + 'Done';
                if (def.sequence && (def.always || !gs.getFlag(doneFlag))) {
                    const seq = typeof def.sequence === 'function' ? def.sequence.call(this, ctx) : def.sequence;
                    Vo.speakSequence(toLines(seq), () => {
                        const fin = () => { gs.setFlag(doneFlag); if (def.onDone) def.onDone.call(this, ctx); };
                        // minTime: låt bildberättandet gå klart även om replikerna tar slut fort (eller rösten är avstängd)
                        // (minTime kan vara en funktion, för sekvenser vars bilder väntar in en replik)
                        if (def.minTime && !window.Renderer.radio && !window.__FAST && this.t < this._minTime()) this._pendingDone = fin; else fin();
                    });
                    return;
                }
                const flag = def.id + 'IntroPlayed';
                if (def.intro && !gs.getFlag(flag)) {
                    gs.setFlag(flag, true);
                    Vo.speakSequence(toLines(typeof def.intro === 'function' ? def.intro.call(this, ctx) : def.intro));
                }
            },
            update(dt, ts) {
                if (this._t0 === null) this._t0 = ts;
                this.t = (ts - this._t0) * 0.001;          // sekunder sedan scenen började
                this._cam(this.t);
                if (def.update) def.update.call(this, dt, this.t);
                if (this._pendingDone && this.t >= this._minTime()) { const f = this._pendingDone; this._pendingDone = null; f(); }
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
                if (Array.isArray(pick[0])) window.VoiceEngine.speakSequence(toLines(pick));
                else window.VoiceEngine.speak(pick[0], pick[1]);
                return true;
            }
        });
    }

    window.GoTo = goTo;
    window.SceneKit = { T, mat, glow, px, put, box, cyl, ball, cone, canvasTexture, sign, painted, windowLit, makeCar, lampPost, hot, hotBox,
        skyDome, glowSprite, puff, stars, person, seated, SIT, makeScene, goTo, makeCtx, toLines, playAs, VOICES,
        tree, bush, table, chair, armchair, rug, framed, flag, waveFlag, column, makeDraken, makeTunnan };
})();
