/**
 * ============================================================================
 * DRAKEN X — VARDAGSKAPITLEN, DEL 1: KÖPENHAMN
 *
 * Efter starten spelar man inte grabbarna. Man spelar människor mitt i en helt
 * vanlig dag, tills två sextonåringar i ett lånat jaktplan vänder upp och ner
 * på den:
 *   scene5_amalienborg  En (påhittad, namnlös) ung dansk prinsessa en tidig
 *                       morgon: fem småsysslor, sedan ljudbangen över Strøget,
 *                       och efterspelet bland glasskärvorna.
 *   scene5_kampmann     Mellansekvens: statsminister Kampmann, kaffet,
 *                       nattskjortan och den röda telefonen.
 *
 * Filen delar också ut en liten rumsverktygslåda (window.Vardag) som Harpsund,
 * Bryssel och Ovala rummet bygger med. Verkliga personer (Kampmann, Erlander,
 * Kennedy m.fl.) är framlidna och skildras med värme: det är situationen som
 * är komisk, inte människorna.
 * ============================================================================
 */
(function () {
    'use strict';
    const K = window.SceneKit;
    const T = THREE;
    const { mat, glow, px, put, box, cyl, ball, cone, canvasTexture, sign, painted, hot, hotBox, glowSprite, puff, person, seated, makeDraken, makeScene } = K;

    const ACT = ['ANVÄND', 'PLOCKA UPP', 'ÖPPNA', 'PRATA MED'];
    const GRADE = (e, o) => Object.assign({ exposure: e, bloom: 0.4, bloomThreshold: 0.9, vignette: 0.38, saturation: 1.1, shadowTint: [0.92, 0.97, 1.08], highTint: [1.1, 1.0, 0.88] }, o || {});

    // ------------------------------------------------------------------
    // Rumsverktyg
    // ------------------------------------------------------------------
    function texParquet(c1 = '#8a5a34', c2 = '#74482a') {
        const t = canvasTexture(256, 256, (g, w, h) => {
            g.fillStyle = c1; g.fillRect(0, 0, w, h);
            for (let y = -1; y < 9; y++) for (let x = -1; x < 9; x++) {
                g.save(); g.translate(x * 32 + (y % 2) * 16, y * 32); g.rotate(((x + y) % 2 ? 1 : -1) * Math.PI / 4);
                g.fillStyle = Math.random() > 0.5 ? c1 : c2; g.globalAlpha = 0.55 + Math.random() * 0.45; g.fillRect(-21, -6, 42, 12);
                g.globalAlpha = 0.35; g.strokeStyle = '#2a1a0e'; g.strokeRect(-21, -6, 42, 12); g.restore();
            }
        });
        t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(16, 8);
        return t;
    }
    function texDamask(bg, fg) {
        const t = canvasTexture(128, 128, (g, w, h) => {
            g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.globalAlpha = 0.5;
            const motif = (x, y) => { g.beginPath(); g.ellipse(x, y, 9, 18, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x - 14, y + 8, 5, 10, 0.6, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 14, y + 8, 5, 10, -0.6, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - 24, 4, 0, 7); g.fill(); };
            motif(32, 40); motif(96, 104); motif(96, -24); motif(-32, 104); motif(160, 104);
        });
        t.wrapS = t.wrapT = T.RepeatWrapping;
        return t;
    }
    /**
     * Rum: golv, bakvägg (z = -5), bröstpanel, taklist och ljus.
     * o: floorTex | floor (färg), wallTex [tex, rx, ry] | wall (färg), panel, hemi, key, keyI, hemiI, cornice
     */
    function interior(R, o) {
        const room = R.roomGroup;
        room.add(new T.HemisphereLight(o.hemi || 0xfff0d8, o.ground || 0x6a5036, o.hemiI === undefined ? 0.85 : o.hemiI));
        const key = new T.DirectionalLight(o.key || 0xffe6c0, o.keyI === undefined ? 1.0 : o.keyI);
        key.position.set(o.keyX === undefined ? -4 : o.keyX, 9, 7); key.castShadow = true;
        key.shadow.camera.left = -12; key.shadow.camera.right = 12; key.shadow.camera.top = 9; key.shadow.camera.bottom = -6; key.shadow.mapSize.set(1024, 1024);
        room.add(key);
        const fm = o.floorTex ? new T.MeshStandardMaterial({ map: o.floorTex, roughness: o.floorRough || 0.5, metalness: 0.05 }) : mat(o.floor || 0x8a5a3a, 0.6, 0.1);
        const floor = new T.Mesh(new T.PlaneGeometry(40, 20), fm);
        floor.rotation.x = -Math.PI / 2; floor.position.z = -2; floor.receiveShadow = true; room.add(floor);
        let wm;
        if (o.wallTex) { const t = o.wallTex[0]; t.repeat.set(o.wallTex[1] || 14, o.wallTex[2] || 4); wm = new T.MeshStandardMaterial({ map: t, roughness: 0.92 }); }
        else wm = mat(o.wall || 0xd8c898, 0.92);
        const wall = new T.Mesh(new T.PlaneGeometry(40, 9), wm); wall.position.set(0, 4.5, -5.05); wall.receiveShadow = true; room.add(wall);
        if (o.panel) { box(room, 40, 1.3, 0.1, 0, 0.65, -5.0, mat(o.panel, 0.7)); box(room, 40, 0.08, 0.16, 0, 1.33, -4.97, mat(o.panelTrim || o.panel, 0.5)); box(room, 40, 0.22, 0.14, 0, 0.11, -4.96, mat(o.panelTrim || o.panel, 0.6)); }
        if (o.cornice !== false) box(room, 40, 0.3, 0.3, 0, 6.6, -4.9, mat(o.cornice || 0xf2ead8, 0.8)).castShadow = false;
        return room;
    }
    /** Målad utsikt bakom fönstren. */
    function backdrop(room, w, h, x, y, z, draw, res = 512) {
        const m = painted(room, w, h, x, y, z, draw, { glow: true, res });
        m.userData.noContact = true;
        return m;
    }
    /**
     * Högt fönster i bakväggen: hål i väggen fejkas med utsikten bakom en mörk nisch.
     * Returnerar { panes, group }. Rutorna är egna maskor så att de kan spricka.
     */
    function tallWindow(room, x, sill, w, h, o = {}) {
        const g = new T.Group(), frame = mat(o.frame || 0xf2ead8, 0.6), nx = o.nx || 2, ny = o.ny || 4, panes = [];
        // utsikten: ett utsnitt av en gemensam canvas eller en egen yta
        if (o.view) { const v = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: o.view, fog: false })); v.position.set(0, h / 2, -0.02); g.add(v); }
        box(g, w + 0.36, 0.16, 0.3, 0, h + 0.08, 0.06, frame); box(g, w + 0.5, 0.14, 0.42, 0, -0.07, 0.1, frame);
        [-1, 1].forEach(s => box(g, 0.16, h + 0.2, 0.3, s * (w / 2 + 0.08), h / 2, 0.06, frame));
        for (let i = 1; i < nx; i++) box(g, 0.07, h, 0.1, -w / 2 + i * w / nx, h / 2, 0.06, frame).castShadow = false;
        for (let j = 1; j < ny; j++) box(g, w, 0.06, 0.1, 0, j * h / ny, 0.06, frame).castShadow = false;
        const glass = new T.MeshStandardMaterial({ color: 0xcfe6f4, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.3 });
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
            const p = new T.Mesh(new T.PlaneGeometry(w / nx - 0.08, h / ny - 0.07), glass.clone());
            p.position.set(-w / 2 + (i + 0.5) * w / nx, (j + 0.5) * h / ny, 0.07); g.add(p); panes.push(p);
        }
        if (o.curtain) [-1, 1].forEach(s => {
            const c = box(g, 0.55, h + 0.5, 0.16, s * (w / 2 + 0.42), h / 2 + 0.1, 0.22, mat(o.curtain, 0.85));
            for (let k = 0; k < 3; k++) box(g, 0.05, h + 0.5, 0.18, s * (w / 2 + 0.25 + k * 0.17), h / 2 + 0.1, 0.24, mat(o.curtainDark || o.curtain, 0.9)).castShadow = false;
            c.userData.curtain = s;
        });
        if (o.curtain) box(g, w + 1.5, 0.28, 0.3, 0, h + 0.42, 0.24, mat(o.pelmet || o.curtain, 0.7));
        // blänk i glaset (försvinner när rutorna spricker)
        const sheen = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: sheenTex(), transparent: true, opacity: 0.5, depthWrite: false, fog: false }));
        sheen.position.set(0, h / 2, 0.075); g.add(sheen);
        g.position.set(x, sill, -4.98);
        room.add(g);
        return { group: g, panes, x, sill, w, h, sheen };
    }
    let _sheen = null;
    function sheenTex() {
        if (!_sheen) _sheen = canvasTexture(64, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createLinearGradient(0, h, w, 0); gr.addColorStop(0.3, 'rgba(255,255,255,0)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.35)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.05)'); gr.addColorStop(0.62, 'rgba(255,255,255,0.22)'); gr.addColorStop(0.7, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
        return _sheen;
    }
    /** Sprucket fönster: de flesta rutor försvinner, några hänger kvar som taggiga skärvor, och sprickor strålar ut. */
    function shatter(win, keep = 0.25) {
        if (win.broken) return; win.broken = true;
        if (win.sheen) win.sheen.visible = false;
        const cr = new T.Mesh(new T.PlaneGeometry(win.w, win.h), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, map: canvasTexture(128, 256, (g, w, h) => {
            g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1.4;
            for (let k = 0; k < 3; k++) { const cx = Math.random() * w, cy = Math.random() * h; for (let i = 0; i < 9; i++) { const a = Math.random() * 6.283, r = 20 + Math.random() * 70; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.5 + (Math.random() - 0.5) * 8, cy + Math.sin(a) * r * 0.5 + (Math.random() - 0.5) * 8); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke(); } }
            // hålen: mörkare, taggiga fält där glaset är borta
            g.fillStyle = 'rgba(20,24,34,0.28)';
            for (let k = 0; k < 4; k++) { const cx = Math.random() * w, cy = Math.random() * h; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = 12 + Math.random() * 26; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill(); }
        }) }));
        cr.position.set(0, win.h / 2, 0.08); win.group.add(cr);
        win.panes.forEach(p => {
            if (Math.random() > keep) { p.visible = false; return; }
            const s = new T.Shape(); const a = p.geometry.parameters.width / 2, b = p.geometry.parameters.height / 2;
            s.moveTo(-a, -b); s.lineTo(a * (Math.random() - 0.2), -b); s.lineTo(-a * 0.2, b * (Math.random() * 0.8)); s.lineTo(-a, b * (0.2 + Math.random() * 0.8)); s.closePath();
            p.geometry = new T.ShapeGeometry(s); p.material.opacity = 0.35;
            if (Math.random() > 0.5) p.scale.x = -1;
        });
    }
    /** Liten hund av klot: kropp, huvud, öron, svans som viftar (userData.tail). */
    function makeDog(col = 0xd8b070, ear = 0x8a5a30) {
        if (window.Djur) return window.Djur.dog(col, ear);       // hunden som andas, blinkar och vrider på öronen
        const d = new T.Group(), m = mat(col, 0.9), em = mat(ear, 0.9), bl = mat(0x15110e, 0.5);
        const body = ball(d, 0.2, 0, 0.26, 0, m); body.scale.set(1.5, 0.85, 0.9);
        const head = new T.Group(); ball(head, 0.15, 0, 0, 0, m); const sn = ball(head, 0.08, 0.13, -0.03, 0, m); sn.scale.set(1.2, 0.8, 0.8);
        ball(head, 0.03, 0.22, -0.02, 0, bl); [-1, 1].forEach(s => { ball(head, 0.022, 0.1, 0.05, s * 0.07, bl); const e = ball(head, 0.07, -0.03, 0.06, s * 0.13, em); e.scale.set(0.7, 1.3, 0.4); });
        head.position.set(0.3, 0.42, 0); d.add(head);
        [[0.18, 0.09], [0.18, -0.09], [-0.2, 0.09], [-0.2, -0.09]].forEach(([x, z]) => cyl(d, 0.035, 0.03, 0.18, x, 0.09, z, m, 6));
        const tail = cyl(d, 0.02, 0.03, 0.22, -0.32, 0.4, 0, m, 6); tail.rotation.z = 0.7;
        d.userData = { head, tail, body };
        d.traverse(o => { if (o.isMesh) o.castShadow = true; });
        return d;
    }
    /** Kristallkrona: arm, ljus och prismor. userData.swing styr gungningen. */
    function chandelier(room, x, y, z, n = 8) {
        const g = new T.Group(), brass = mat(0xd4af37, 0.3, 0.6);
        cyl(g, 0.015, 0.015, 1.4, 0, 0.9, 0, brass, 5).castShadow = false;
        ball(g, 0.14, 0, 0.1, 0, brass).castShadow = false;
        for (let i = 0; i < n; i++) {
            const a = i / n * Math.PI * 2, r = 0.62;
            const arm = cyl(g, 0.012, 0.012, r, Math.cos(a) * r / 2, 0.05, Math.sin(a) * r / 2, brass, 4); arm.rotation.z = Math.PI / 2; arm.rotation.y = -a; arm.castShadow = false;
            ball(g, 0.045, Math.cos(a) * r, 0.2, Math.sin(a) * r, glow(0xfff2c8)).castShadow = false;
            const pr = cone(g, 0.035, 0.16, Math.cos(a) * r, -0.08, Math.sin(a) * r, mat(0xe8f4ff, 0.05, 0.3, { transparent: true, opacity: 0.7 }), 4); pr.rotation.x = Math.PI; pr.castShadow = false;
        }
        const halo = glowSprite(0xffe9b0, 2.6, 0.35); halo.position.y = 0.15; g.add(halo);
        const l = new T.PointLight(0xffe2a8, 0.55, 12); l.position.y = 0.1; g.add(l);
        g.position.set(x, y, z); room.add(g);
        return g;
    }
    /** Tavla med guldram: draw ritar motivet. */
    function picture(room, x, y, w, h, draw, z = -4.98) {
        const g = new T.Group();
        box(g, w + 0.22, h + 0.22, 0.08, 0, 0, 0, mat(0xc9a23a, 0.35, 0.6));
        const p = painted(g, w, h, 0, 0, 0.05, draw, { res: 128 });
        g.position.set(x, y, z); room.add(g);
        return g;
    }

    /**
     * Sysslor: this.chores[id] = { who, look, again, needs, notyet, item, noitem, lines, fx }.
     * När alla är klara körs finale en gång.
     */
    function chores(prefix, total, finale) {
        return function (c, id, verb, item) {
            const spec = this.chores && this.chores[id];
            if (!spec) return false;
            const flag = prefix + '_' + id;
            if (!ACT.includes(verb)) { c.say(spec.who, c.flag(flag) ? spec.again : (spec.look || 'Det där hör till dagens sysslor.')); return true; }
            if (c.flag(flag)) { c.say(spec.who, spec.again); return true; }
            if (spec.needs && !c.flag(prefix + '_' + spec.needs)) { c.say(spec.who, spec.notyet); return true; }
            if (spec.item && !(c.has(spec.item))) { c.say(spec.who, spec.noitem); return true; }
            if (spec.item) c.take(spec.item);
            c.set(flag);
            if (spec.fx) spec.fx.call(this, c);
            const n = c.inc(prefix + 'Count');
            c.seq(spec.lines, () => {
                if (n >= total && !c.flag(prefix + 'Finale')) { c.set(prefix + 'Finale'); finale.call(this, c); }
            });
            return true;
        };
    }

    window.Vardag = { GRADE, ACT, texParquet, texDamask, interior, backdrop, tallWindow, shatter, makeDog, chandelier, picture, chores };

    // ==================================================================
    // 1. AMALIENBORG — prinsessans morgon
    // ==================================================================
    const P = 'amal';
    const PRINCESS = { kind: 'woman', dress: 'long', jacketColor: 0x7fa8d8, skirtColor: 0x6f98c8, hairColor: 0xd8b878, hairStyle: 'bob', band: 0xf2efe6, apron: false, pearls: false, heightScale: 0.98, eyeColor: 0x4a7ab0 };
    const MORTENSEN = { kind: 'woman', jacketColor: 0x2a2a32, skirtColor: 0x2a2a32, hairColor: 0xa8a8a4, hairStyle: 'updo', glasses: true, pearls: false, heightScale: 1.02 };

    function slotsplads(g, w, h) {
        const gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, '#6f8fc4'); gr.addColorStop(0.38, '#e8b48a'); gr.addColorStop(0.52, '#ffd9a0'); gr.addColorStop(0.56, '#b8a890');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        // solen bakom palatset mitt emot
        const sun = g.createRadialGradient(w * 0.62, h * 0.5, 4, w * 0.62, h * 0.5, 120); sun.addColorStop(0, 'rgba(255,244,200,1)'); sun.addColorStop(1, 'rgba(255,220,150,0)');
        g.fillStyle = sun; g.fillRect(0, 0, w, h);
        // palatset mitt emot: rokokofasad med fönsterrader och balustrad
        g.fillStyle = '#8e8676'; g.fillRect(0, h * 0.36, w, h * 0.3);
        g.fillStyle = '#7a7264'; g.fillRect(w * 0.36, h * 0.3, w * 0.28, h * 0.36);
        g.fillStyle = '#5a5448'; g.fillRect(0, h * 0.345, w, 5);
        for (let x = 6; x < w; x += 9) { g.fillStyle = '#6a6458'; g.fillRect(x, h * 0.33, 3, 8); }
        for (let r = 0; r < 2; r++) for (let x = 10; x < w; x += 26) { g.fillStyle = Math.random() > 0.8 ? '#ffe2a0' : '#3d3a36'; g.fillRect(x, h * (0.41 + r * 0.11), 10, 17); }
        // torget
        g.fillStyle = '#8a8478'; g.fillRect(0, h * 0.66, w, h * 0.34);
        for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(40,36,30,' + (0.05 + Math.random() * 0.1) + ')'; g.fillRect(Math.random() * w, h * 0.66 + Math.random() * h * 0.34, 5, 2); }
        // ryttarstatyn mitt på torget
        g.fillStyle = '#4a5a50'; g.fillRect(w * 0.47, h * 0.6, w * 0.06, h * 0.12);
        g.beginPath(); g.ellipse(w * 0.5, h * 0.56, 22, 10, 0, 0, 7); g.fill(); g.fillRect(w * 0.488, h * 0.49, 9, 22); g.beginPath(); g.arc(w * 0.497, h * 0.48, 5, 0, 7); g.fill();
        g.fillRect(w * 0.515, h * 0.52, 12, 6); g.fillRect(w * 0.47, h * 0.57, 3, 14); g.fillRect(w * 0.525, h * 0.57, 3, 14);
    }

    makeScene({
        id: 'scene5_amalienborg', fog: [0x2a2418, 0.008], grade: GRADE(1.75, { bloom: 0.55, highTint: [1.14, 1.02, 0.86] }),
        playAs: ['prinsessen', PRINCESS],
        starts: { default: [330, 640, 'right'] },
        ambience: 'garden',
        intro: [
            ['berattare', 'Amalienborg, Köpenhamn. Tisdagen den nittonde september 1961, kvart i sju på morgonen. Solen går upp bakom ryttarstatyn på Slotspladsen och hela hovet sover.'],
            ['prinsessen', 'Utom jag. Jag har fem småsaker att sköta före frukost: mors pelargonier, skalorna, tackbreven, golvuret och Fido. Ingen har någonsin märkt om jag har gjort dem. Det är det som är så rogivande.']
        ],
        build(R, gs) {
            const dam = texDamask('#b9c4b4', '#a3b09e');
            const room = interior(R, { floorTex: texParquet(), wallTex: [dam, 16, 5], panel: 0xe6e0cc, panelTrim: 0xc9a23a, hemi: 0xfff0d8, key: 0xffe2b8, keyI: 0.8, hemiI: 0.75 });
            this.bangDone = gs.getFlag('amalBang');
            // gryningsljus in genom fönstren
            const dawn = new T.DirectionalLight(0xffc890, 0.7); dawn.position.set(3, 4, -9); room.add(dawn);
            // utsikten och tre höga fönster
            const view = canvasTexture(1024, 512, slotsplads);
            const viewPart = (u0, u1) => { const t = view.clone(); t.needsUpdate = true; t.repeat.set(u1 - u0, 1); t.offset.set(u0, 0); return t; };
            this.wins = [[-4.6, 0.0, 0.3], [0, 0.35, 0.65], [4.6, 0.7, 1.0]].map(([x, u0, u1]) =>
                tallWindow(room, x, 0.75, 2.2, 4.6, { view: viewPart(u0, u1), curtain: 0x8a1a26, curtainDark: 0x6a1420, pelmet: 0xc9a23a, frame: 0xf4eedd }));
            if (this.bangDone) this.wins.forEach(w => shatter(w));
            hotBox(room, 2.3, 4.6, 0.5, 0, 3.0, -4.7, 'fonster', 'Fönstret mot Slotspladsen', 0, 'front', 590);
            // speglar och tavlor mellan fönstren
            this.pics = [
                picture(room, -2.3, 3.6, 0.9, 1.3, (g, w, h) => { g.fillStyle = '#3a3040'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8c8a8'; g.beginPath(); g.ellipse(w / 2, h * 0.4, 18, 24, 0, 0, 7); g.fill(); g.fillStyle = '#7a1c2c'; g.fillRect(w * 0.2, h * 0.62, w * 0.6, h * 0.4); }),
                picture(room, 2.3, 3.6, 0.9, 1.3, (g, w, h) => { g.fillStyle = '#28384a'; g.fillRect(0, 0, w, h); g.fillStyle = '#dfe8ee'; g.fillRect(0, h * 0.55, w, h * 0.1); g.fillStyle = '#f0e8d0'; g.beginPath(); g.moveTo(w * 0.5, h * 0.15); g.lineTo(w * 0.7, h * 0.55); g.lineTo(w * 0.35, h * 0.55); g.fill(); }),
                picture(room, -7.2, 3.9, 1.3, 1.0, (g, w, h) => { g.fillStyle = '#5a7a4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#a8c8e0'; g.fillRect(0, 0, w, h * 0.45); g.fillStyle = '#f2ead8'; g.fillRect(w * 0.3, h * 0.3, w * 0.4, h * 0.3); })
            ];
            this.chand = chandelier(room, 2.3, 4.15, -2.9, 10);
            // matta
            const rug = new T.Mesh(new T.PlaneGeometry(9, 3.6), new T.MeshStandardMaterial({ map: canvasTexture(256, 128, (g, w, h) => {
                g.fillStyle = '#7a2230'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b878'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.lineWidth = 2; g.strokeRect(18, 18, w - 36, h - 36);
                g.fillStyle = '#d8b878'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(w * (0.18 + i * 0.16), h / 2, 12, 20, 0, 0, 7); g.fill(); }
                g.fillStyle = '#2a3a5a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(w * (0.18 + i * 0.16), h / 2, 6, 11, 0, 0, 7); g.fill(); }
            }), roughness: 0.95 }));
            rug.rotation.x = -Math.PI / 2; rug.position.set(0.3, 0.012, -1.4); rug.receiveShadow = true; room.add(rug);

            // 1. Pelargonier på en blombänk under vänstra fönstret + kanna
            const bench = box(room, 2.3, 0.08, 0.5, -4.6, 0.82, -4.45, mat(0xf2ead8, 0.6));
            [-1, 1].forEach(s => box(room, 0.08, 0.8, 0.4, -4.6 + s * 1.0, 0.4, -4.45, mat(0xf2ead8, 0.6)));
            this.pots = [-0.8, -0.27, 0.27, 0.8].map((dx, i) => {
                const g = new T.Group();
                cyl(g, 0.16, 0.12, 0.26, 0, 0.13, 0, mat(0xb0623a, 0.85), 12);
                for (let k = 0; k < 6; k++) { const l = ball(g, 0.11, Math.cos(k) * 0.12, 0.36 + (k % 2) * 0.07, Math.sin(k) * 0.1, mat(0x3f7a34, 0.9)); l.scale.y = 0.6; }
                for (let k = 0; k < 4; k++) ball(g, 0.075, Math.cos(k * 1.7) * 0.11, 0.52 + (k % 2) * 0.06, Math.sin(k * 1.7) * 0.08, mat([0xd23a4a, 0xe86a8a, 0xd23a4a, 0xf2efe6][(i + k) % 4], 0.8));
                g.position.set(-4.6 + dx, 0.86, -4.45); room.add(g); return g;
            });
            const can = new T.Group();
            cyl(can, 0.16, 0.18, 0.3, 0, 0.15, 0, mat(0x4a8a6a, 0.4, 0.4), 14); const sp = cyl(can, 0.025, 0.04, 0.36, 0.26, 0.24, 0, mat(0x4a8a6a, 0.4, 0.4), 6); sp.rotation.z = -0.9;
            put(can, new T.Mesh(new T.TorusGeometry(0.1, 0.018, 6, 12, Math.PI), mat(0x4a8a6a, 0.4, 0.4)), -0.16, 0.17, 0).rotation.z = Math.PI / 2;
            can.position.set(-6.0, 0, -4.2); room.add(can);
            hotBox(room, 2.5, 1.3, 0.8, -4.6, 1.0, -4.35, 'pelargoner', 'Mors pelargonier', -4.6, 'front', 590);
            // 2. Flygeln
            const piano = new T.Group(), black = mat(0x0e0c0b, 0.18, 0.3);
            const ps = new T.Shape(); ps.moveTo(-1.0, -0.75); ps.lineTo(1.0, -0.75); ps.lineTo(1.0, 0.3); ps.quadraticCurveTo(0.9, 1.3, 0.1, 1.45); ps.quadraticCurveTo(-0.9, 1.5, -1.0, 0.5); ps.closePath();
            const pbody = new T.Mesh(new T.ExtrudeGeometry(ps, { depth: 0.36, bevelEnabled: false }), black); pbody.rotation.x = -Math.PI / 2; pbody.position.y = 0.72; pbody.castShadow = true; piano.add(pbody);
            const lid = new T.Mesh(new T.ExtrudeGeometry(ps, { depth: 0.04, bevelEnabled: false }), black); lid.rotation.x = -Math.PI / 2 + 0.5; lid.position.set(0, 1.1, -0.75); piano.add(lid);
            box(piano, 1.8, 0.06, 0.28, 0, 0.98, 0.86, mat(0xf4f0e2, 0.5)); for (let i = 0; i < 14; i++) box(piano, 0.05, 0.03, 0.16, -0.82 + i * 0.126, 1.02, 0.8, black).castShadow = false;
            [[-0.85, 0.6], [0.85, 0.6], [0, -1.2]].forEach(([x, z]) => cyl(piano, 0.06, 0.04, 0.72, x, 0.36, z, black, 8));
            box(piano, 0.9, 0.06, 0.4, 0, 0.5, 1.35, mat(0x4a1a22, 0.8)); [-0.38, 0.38].forEach(x => box(piano, 0.06, 0.5, 0.34, x, 0.25, 1.35, black));
            piano.position.set(4.6, 0, -2.9); piano.rotation.y = -0.35; room.add(piano);
            hotBox(room, 2.4, 1.3, 2.0, 4.6, 0.65, -2.6, 'piano', 'Flygeln', 4.2, 'right', 600);
            // 3. Skrivbord med tackbreven
            const desk = new T.Group(), wal = mat(0x6a3f22, 0.45, 0.1);
            box(desk, 1.7, 0.08, 0.8, 0, 0.86, 0, wal); box(desk, 1.6, 0.2, 0.7, 0, 0.74, 0, wal);
            [[-0.75, 0.3], [0.75, 0.3], [-0.75, -0.3], [0.75, -0.3]].forEach(([x, z]) => { const l = cyl(desk, 0.035, 0.02, 0.64, x, 0.32, z, wal, 8); });
            for (let i = 0; i < 4; i++) box(desk, 0.3, 0.012, 0.22, -0.4 + i * 0.09, 0.91 + i * 0.012, 0.05 - i * 0.03, mat(0xf4f0e0, 0.9)).rotation.y = i * 0.2;
            cyl(desk, 0.05, 0.06, 0.1, 0.5, 0.95, -0.15, mat(0x1a2a5a, 0.3, 0.3), 10); cyl(desk, 0.008, 0.008, 0.34, 0.53, 1.1, -0.15, mat(0xf2efe6, 0.7), 4).rotation.z = -0.4;
            box(desk, 0.5, 0.5, 0.06, 0, 0.5, 0.42, mat(0x4a1a22, 0.8)); box(desk, 0.5, 0.06, 0.46, 0, 0.48, 0.62, mat(0x4a1a22, 0.8));
            desk.position.set(-1.9, 0, -3.6); room.add(desk);
            hotBox(room, 1.8, 1.1, 0.9, -1.9, 0.6, -3.6, 'brev', 'Skrivbordet med tackbreven', -1.9, 'front', 595);
            // 4. Golvuret
            const clock = new T.Group();
            box(clock, 0.6, 2.4, 0.4, 0, 1.2, 0, mat(0x5a3418, 0.45, 0.1)); box(clock, 0.72, 0.16, 0.48, 0, 2.48, 0, mat(0x4a2a12, 0.45)); box(clock, 0.7, 0.2, 0.46, 0, 0.1, 0, mat(0x4a2a12, 0.45));
            this.clockFace = painted(clock, 0.44, 0.44, 0, 2.05, 0.21, (g, w, h) => { g.fillStyle = '#f2ead0'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 7); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = 4; g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 - 22, h / 2 + 40); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 - 62, h / 2 - 12); g.stroke(); }, { res: 128 });
            box(clock, 0.3, 0.9, 0.02, 0, 1.2, 0.21, mat(0x1a1410, 0.2, 0.2, { transparent: true, opacity: 0.6 }));
            this.pend = new T.Group(); cyl(this.pend, 0.008, 0.008, 0.6, 0, -0.3, 0, mat(0xd4af37, 0.3, 0.6), 4); const bobm = cyl(this.pend, 0.07, 0.07, 0.02, 0, -0.62, 0, mat(0xd4af37, 0.3, 0.6), 14); bobm.rotation.x = Math.PI / 2;
            this.pend.position.set(0, 1.62, 0.18); clock.add(this.pend);
            clock.position.set(-7.4, 0, -4.4); room.add(clock);
            hotBox(room, 0.8, 2.6, 0.6, -7.4, 1.3, -4.3, 'klocka', 'Golvuret', -6.6, 'left', 595);
            // 5. Kexburken på ett litet bord + Fido i sin korg
            const side = new T.Group();
            cyl(side, 0.4, 0.4, 0.04, 0, 0.72, 0, mat(0x6a3f22, 0.45), 20); cyl(side, 0.04, 0.04, 0.7, 0, 0.36, 0, mat(0x6a3f22, 0.45), 8); cyl(side, 0.24, 0.26, 0.04, 0, 0.02, 0, mat(0x6a3f22, 0.45), 14);
            const tin = cyl(side, 0.14, 0.14, 0.22, 0, 0.86, 0, mat(0x1d4e89, 0.35, 0.5), 16); cyl(side, 0.145, 0.145, 0.04, 0, 0.99, 0, mat(0xd4af37, 0.3, 0.6), 16);
            side.position.set(1.9, 0, -3.9); room.add(side);
            hot(tin, 'kexburk', 'Kexburken (Fidos)', 1.9, 'front', 595);
            const basket = new T.Group();
            const bk = cyl(basket, 0.5, 0.42, 0.24, 0, 0.12, 0, mat(0xb08a4a, 0.9), 16); cyl(basket, 0.44, 0.4, 0.06, 0, 0.2, 0, mat(0xc8405a, 0.9), 16);
            basket.position.set(7.0, 0, -2.2); room.add(basket);
            this.dog = makeDog(); this.dogHome = [7.0, 0.14, -2.2]; this.dogHide = [4.9, 0, -2.9];
            const safe = !this.bangDone || gs.getFlag('amalFidoSafe');
            this.dog.position.set(...(safe ? this.dogHome : this.dogHide)); this.dog.rotation.y = Math.PI * 0.85; room.add(this.dog);
            this.dogTo = null;
            this.dogHit = hotBox(room, 1.1, 0.9, 1.0, 7.0, 0.45, -2.2, 'hund', 'Fido', 6.4, 'right', 610);
            this.dogHit2 = hotBox(room, 1.4, 0.7, 1.2, 4.9, 0.35, -2.6, 'hund_gomd', 'Fido (under flygeln)', 4.4, 'right', 610);
            this.dogHit.visible = safe; this.dogHit2.visible = !safe;
            // kakelugn i hörnet
            const stove = new T.Group(); cyl(stove, 0.55, 0.55, 3.6, 0, 1.8, 0, mat(0xf2f0e6, 0.3, 0.1), 16); cyl(stove, 0.62, 0.62, 0.3, 0, 0.15, 0, mat(0xe4e0d2, 0.4), 16); cyl(stove, 0.6, 0.5, 0.3, 0, 3.75, 0, mat(0xe4e0d2, 0.4), 16);
            box(stove, 0.4, 0.5, 0.06, 0, 0.9, 0.54, mat(0xb8944a, 0.3, 0.6));
            stove.position.set(7.6, 0, -4.4); room.add(stove);

            // Glasskärvor på golvet (syns efter bangen)
            this.shards = new T.Group();
            for (let i = 0; i < 46; i++) {
                const s = new T.Mesh(new T.CircleGeometry(0.05 + Math.random() * 0.09, 3), new T.MeshBasicMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.55 + Math.random() * 0.4, side: T.DoubleSide }));
                s.rotation.x = -Math.PI / 2; s.rotation.z = Math.random() * 6;
                const wx = [-4.6, 0, 4.6][i % 3]; s.position.set(wx + (Math.random() - 0.5) * 2.6, 0.015 + Math.random() * 0.01, -4.5 + Math.random() * 1.9);
                this.shards.add(s);
            }
            this.shards.visible = this.bangDone; room.add(this.shards);
            this.shardHit = hotBox(room, 2.4, 0.3, 1.6, 0.9, 0.15, -3.3, 'skarvor', 'Glasskärvor på golvet', 0.9, 'front', 600);
            this.shardHit.visible = this.bangDone;

            // Frøken Mortensen (kommer inrusande efter bangen)
            this.mort = person(R, 'kammarfru', MORTENSEN, -0.9, 0, -2.2, 0.5, 1.0, { id: 'mortensen', name: 'Frøken Mortensen, kammarfru', walkX: px(-1.9), walkY: 620, lookAt: 'right' });
            this.mort.group.visible = this.bangDone && !gs.getFlag('amalMortensenGone');

            // Tors Vrede utanför fönstret
            this.jet = makeDraken({ gear: false }); this.jet.scale.setScalar(0.14); this.jet.position.set(-20, 5, -6.3); this.jet.rotation.y = Math.PI / 2; this.jet.visible = false; room.add(this.jet);
            this.fly = null; this.shake = 0; this.blink = glowSprite(0xffffff, 1.6, 0); this.blink.position.set(0, 3.2, -4.6); room.add(this.blink);

            const who = 'prinsessen';
            this.chores = {
                pelargoner: { who, look: 'Mors pelargonier på blombänken. Kannan står bredvid. Varannan dag, säger mor, utom de veckor hon själv glömmer det.', again: 'De har fått sitt. De ser nästan tacksamma ut.',
                    lines: [[who, 'Jag tar kannan och ger varje kruka en skvätt. Inte på bladen, säger mor. Det säger hon om allt.'], [who, 'Så. Fyra krukor, fyra nöjda pelargonier. Det är mer än man kan säga om regeringen, säger far.']] },
                piano: { who, look: 'Flygeln. Skalor före frukost, med dämparpedalen nere så att hovet får sova.', again: 'Skalorna är spelade. Flygeln behöver vila. Jag också.',
                    lines: [[who, 'Dämparpedalen ända ner. C-dur, a-moll, och så den där i Ess som alltid snubblar på lillfingret.'], [who, 'Sist några takter Carl Nielsen. Far slår takten med foten i rummet intill och låtsas att han sover.']] },
                brev: { who, look: 'Fyra tackbrev som ska vara skrivna före frukost. En skolklass i Odense har ritat Amalienborg.', again: 'Breven är klara och frimärkena sitter rakt. Nästan.',
                    lines: [[who, 'En skolklass i Odense har ritat Amalienborg med tolv fönster för lite. Jag skriver: Kære alle sammen, tusind tak, kom gärna och räkna dem själva.'], [who, 'Och så frimärket med fars profil. Han får en tunga för det, säger han alltid. Det är den äldsta vitsen i Danmark.']] },
                klocka: { who, look: 'Golvuret från farfars tid. Det ska dras upp varje tisdag och går ändå fem minuter efter.', again: 'Uppdraget. Det går fem minuter efter, som det ska.',
                    lines: [[who, 'Nyckeln sitter bakom luckan. Sju varv, inte åtta, annars blir det sorg i huset.'], [who, 'Det går fem minuter efter. Det har det gjort sedan min farfar. På Amalienborg kommer man aldrig för sent, man kommer i fars tid.']] },
                hund: { who, look: 'Fido ligger i sin korg och ser ut som en hund som aldrig har fått mat i hela sitt liv.', again: 'Fido har fått sitt kex. Han ser ändå uttråkat anklagande ut.',
                    item: 'hundkex', noitem: 'Fido vill ha sitt morgonkex. Burken står på det lilla bordet.',
                    lines: [[who, 'Sitt, Fido! Fint. Ett kex, men inte två. Det har doktorn sagt.'], [who, 'Han tittar på mig som om jag hade lovat honom hela Jylland.']] }
            };
        },
        interact(c, id, verb, item) {
            const sc = this, who = 'prinsessen', gs = c.gs, act = ACT.includes(verb);
            // ---- kexburken (före och efter) ----
            if (id === 'kexburk') {
                if (!act) { c.say(who, 'En blå plåtburk med guldlock. Fidos kex. Doktorn har bestämt att han får ett om dagen.'); return true; }
                if (c.has('hundkex')) { c.say(who, 'Jag har redan ett kex i handen.'); return true; }
                if (!c.flag('amalBang')) {
                    if (c.flag(P + '_hund')) { c.say(who, 'Ett kex om dagen, har doktorn sagt. Fido har fått sitt.'); return true; }
                    c.give('hundkex'); c.sfx('pickup'); c.say(who, 'Ett kex till Fido. Han hör locket på trettio meters håll.'); return true;
                }
                if (c.flag('amalFidoSafe')) { c.say(who, 'Fido har fått två kex i dag. Det får stanna mellan oss.'); return true; }
                c.give('hundkex'); c.sfx('pickup'); c.say(who, 'Doktorn har sagt ett kex om dagen. Men doktorn har aldrig varit med om en ljudbang. Det här är en två-kex-morgon.'); return true;
            }
            // ---- efter bangen ----
            if (c.flag('amalBang')) {
                if (id === 'mortensen') {
                    if (!act) { c.say(who, 'Frøken Mortensen har varit kammarfru sedan före kriget. Hon står mellan mig och fönstret som en dörr som har bestämt sig.'); return true; }
                    c.choose([
                        ['"Frøken Mortensen, se efter hur mor har det!"', () => c.seq([[who, 'Frøken Mortensen, spring och se efter hur mor har det!'], ['kammarfru', 'Hennes Majestät sover med vax i öronen, prinsesse. Hon sov sig igenom hela ockupationen. Jag stannar här.']])],
                        ['"Frøken Mortensen, hämta sopborste och skyffel!"', () => {
                            c.set('amalMortensenGone');
                            c.seq([[who, 'Frøken Mortensen, golvet är fullt av glas. Hämta sopborste och skyffel!'], ['kammarfru', 'En prinsessa sopar inte glas!'], [who, 'Nej. Men en kammarfru hämtar en sopborste.'], ['kammarfru', 'Det... är korrekt. Rör er inte ur fläcken, prinsesse. Jag är tillbaka om fem minuter.']],
                                () => { sc.mortLeave = sc.t; });
                        }],
                        ['"Frøken Mortensen, vi går ner i källaren."', () => c.seq([['kammarfru', 'Äntligen ett förnuftigt ord! Kom, prinsesse!'], [who, 'Nej, vänta. Då missar jag ju alltihop. Jag ångrar mig.'], ['kammarfru', 'Ungdomen.']])]
                    ]);
                    return true;
                }
                if (id === 'hund_gomd') {
                    if (item === 'hundkex' || (act && c.has('hundkex'))) {
                        c.take('hundkex'); c.set('amalFidoSafe'); c.sfx('dog_bark');
                        sc.dogTo = { from: sc.dogHide, to: sc.dogHome, t0: sc.t }; sc.dogHit.visible = true; sc.dogHit2.visible = false;
                        c.seq([[who, 'Fido! Titta vad jag har. Kom fram, lilla vän. Försiktigt, förbi glaset...'], [who, 'Så! Raka vägen till korgen med kexet i munnen. Stanna där, så skär du dig inte.']]);
                    } else c.seq([[who, 'Fido ligger under flygeln och darrar så att strängarna sjunger. Han kommer inte fram för vänliga ord.'], [who, 'Och golvet är fullt av glas. Han måste lockas raka vägen till korgen.']]);
                    return true;
                }
                if (id === 'hund') { c.say(who, 'Fido ligger i korgen med kexet mellan tassarna och tittar på fönstret som om det hade bitit honom.'); return true; }
                if (id === 'skarvor') {
                    if (c.has('glasskarva')) { c.say(who, 'En skärva räcker. Resten får Frøken Mortensen och sopborsten göra upp om.'); return true; }
                    if (!act) { c.say(who, 'Glas över hela parketten. Tvåhundra år gamla rutor, och varenda en har bestämt sig samma morgon.'); return true; }
                    c.give('glasskarva'); c.sfx('pickup');
                    c.say(who, 'Försiktigt. En stor skärva, blank som en spegel på ena sidan. Den här tänker jag behålla.');
                    return true;
                }
                if (id === 'fonster') {
                    if (!c.flag('amalMortensenGone')) { c.seq([['kammarfru', 'Prinsesse! Bort från fönstret! Det kan komma fler!'], [who, 'Jag kommer inte förbi henne. Hon måste ha något viktigare att göra.']]); return true; }
                    if (!c.flag('amalFidoSafe')) { c.say(who, 'Jag kan inte stå och titta på himlen medan Fido darrar bland glasskärvorna. Först han.'); return true; }
                    if (item === 'glasskarva' || (act && c.has('glasskarva'))) {
                        c.set('amalSignal');
                        sc.fly = { t0: sc.t, slow: true }; sc.jet.visible = true; c.sfx('jet_roar');
                        c.seq([[who, 'Där! Det kommer tillbaka, långsamt den här gången, lågt över taken. Jag håller upp skärvan mot soluppgången...'],
                               ['berattare', 'En solkatt dansade över Slotspladsen, upp längs en blank nos med tre kronor på, och rakt in i ögonen på en sextonåring från Linköping.'],
                               [who, 'Det vickar på vingarna! Det såg mig! Två pojkar under huven, och den ene lyfter på handen.'],
                               [who, 'Trehundra rutor. Mor får en synkope och far kommer att vilja provflyga. Och jag... jag tror att jag just blev förälskad i ett flygplan.'],
                               ['berattare', 'Och i en våning inte långt från Christiansborg hade Danmarks statsminister just fått sitt morgonkaffe på sängen.']],
                            () => { c.set('amalDone'); c.take('glasskarva'); gs.setFlag('prinsessanHarSkarvan'); c.go('scene5_kampmann'); });
                        return true;
                    }
                    c.seq([[who, 'Fönstret gapar tomt och morgonluften drar in. Långt borta vänder ett silverfärgat streck över Öresund. Det kommer tillbaka!'], [who, 'Om de bara kunde se mig. Jag skulle behöva något som blänker.']]);
                    return true;
                }
                if (this.chores[id]) { c.say(who, 'Det där har jag redan gjort. Och just nu finns det viktigare saker än ' + ({ pelargoner: 'pelargonier', piano: 'skalor', brev: 'tackbrev', klocka: 'golvur' }[id] || 'det') + '.'); return true; }
                return false;
            }
            // ---- före bangen ----
            if (id === 'fonster') { c.say(who, 'Solen går upp bakom Frederik den femte till häst. Om en timme byter livgardet vakt. Just nu är det bara jag och duvorna som är vakna.'); return true; }
            return chores(P, 5, function (c2) {
                c2.seq([[who, 'Så. Fem sysslor och ingen har märkt någonting, precis som vanligt. Nu hinner jag stå i fönstret en stund och se solen gå upp över Slotspladsen.'],
                        ['berattare', 'Det var då det hördes. Först som en geting, långt borta över Öresund. Sedan som ingenting någon på Amalienborg hade hört förut.']],
                    () => {
                        c2.set('amalBang'); sc.bang = sc.t; c2.sfx('jet_roar');
                        c2.seq([['berattare', 'Trettio meter över Strøget ville Conny känna på vridet och tryckte gasreglaget i botten. Tors Vrede gick genom ljudvallen, och ljudvallen gick genom Köpenhamn.'],
                                ['berattare', 'Varenda ruta på Christiansborg och Amalienborg sprack. På Rådhuspladsen lade sig pølsevagnarna på sidan som trötta kor.'],
                                ['kammarfru', 'PRINSESSE! Ner på golvet! Det är ryssen! Eller gasverket! Eller båda!'],
                                [who, 'Det var ett flygplan, Frøken Mortensen. Ett silverfärgat, med tre kronor på vingarna. Jag såg det. Och jag vill se det en gång till.']]);
                    });
            }).call(this, c, id, verb, item);
        },
        update(dt, t) {
            const sc = this, R = window.Renderer, gs = window.GameState;
            sc.t = t;
            if (sc.pend) sc.pend.rotation.z = Math.sin(t * 2.6) * 0.16;
            if (sc.dog) { if (sc.dog.userData.tick) sc.dog.userData.tick(dt, t, { tremble: !!sc.trembling }); else sc.dog.userData.tail.rotation.x = Math.sin(t * (sc.trembling ? 30 : 9)) * 0.5; }
            // bangen: 1,3 s efter ljudet kommer smällen
            if (sc.bang !== undefined && sc.bang !== null) {
                const k = t - sc.bang;
                if (k > 1.3 && !sc.bangDone) {
                    sc.bangDone = true; sc.shake = 1.6;
                    const A = window.AudioEngine; if (A) { A.playSFX('sonic_boom'); A.playSFX('glass_break'); window.Engine.after(700, () => A.playSFX('dog_bark')); }
                    sc.wins.forEach(w => shatter(w)); sc.shards.visible = true; sc.shardHit.visible = true;
                    sc.mort.group.visible = true;
                    sc.dog.position.set(...sc.dogHide); sc.dogHit.visible = false; sc.dogHit2.visible = true;
                    sc.pots.forEach((p, i) => { if (i % 2) { p.rotation.z = 1.4; p.position.y = 0.95; } });
                    sc.pics.forEach((p, i) => { p.rotation.z = (i % 2 ? -1 : 1) * (0.12 + i * 0.05); });
                    sc.jet.visible = true; sc.fly = { t0: t, slow: false };
                }
            }
            sc.trembling = gs.getFlag('amalBang') && !gs.getFlag('amalFidoSafe');
            if (sc.trembling && sc.dog) sc.dog.position.x = sc.dogHide[0] + Math.sin(t * 40) * 0.008;
            if (sc.shake > 0) { sc.shake -= dt; const s = Math.max(0, sc.shake) * 0.05; R.roomGroup.position.set(Math.sin(t * 55) * s, Math.cos(t * 61) * s, 0); }
            else if (R.roomGroup.position.x !== 0) R.roomGroup.position.set(0, 0, 0);
            const sw = Math.max(0, sc.shake) + (gs.getFlag('amalBang') ? 0.06 : 0.01);
            if (sc.chand) { sc.chand.rotation.z = Math.sin(t * 3.1) * 0.12 * sw; sc.chand.rotation.x = Math.cos(t * 2.7) * 0.1 * sw; }
            // planet utanför fönstret
            if (sc.fly) {
                const k = (t - sc.fly.t0) / (sc.fly.slow ? 9 : 0.7);
                sc.jet.position.set(-16 + k * 32, sc.fly.slow ? 4.2 + Math.sin(k * 3.1) * 0.5 : 4.6, -6.3);
                sc.jet.rotation.z = sc.fly.slow ? Math.sin(t * 5) * 0.5 * (k > 0.35 && k < 0.7 ? 1 : 0.1) : 0;
                if (sc.fly.slow) sc.blink.material.opacity = k > 0.25 && k < 0.5 ? 0.5 + 0.5 * Math.sin(t * 14) : 0;
                if (k > 1) { sc.fly = null; sc.jet.visible = false; sc.blink.material.opacity = 0; }
            }
            // Fido springer till korgen
            if (sc.dogTo) {
                const k = Math.min(1, (t - sc.dogTo.t0) / 1.6), a = sc.dogTo.from, b = sc.dogTo.to;
                sc.dog.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.abs(Math.sin(k * 14)) * 0.06, a[2] + (b[2] - a[2]) * k);
                sc.dog.rotation.y = 0; if (k >= 1) { sc.dogTo = null; sc.dog.rotation.y = Math.PI * 0.85; }
            }
            // Frøken Mortensen går efter sopborsten
            if (sc.mortLeave !== undefined && sc.mort.group.visible) {
                const k = (t - sc.mortLeave) / 2.2;
                sc.mort.group.position.x = -0.9 - k * 8; if (sc.mort.anim) sc.mort.anim.baseYaw = -1.4; sc.mort.group.rotation.y = -1.4;
                if (k > 1) sc.mort.group.visible = false;
            }
        },
        hotspots: {}
    });

    // ==================================================================
    // 2. KAMPMANNS SOVRUM — mellansekvens
    // ==================================================================
    makeScene({
        id: 'scene5_kampmann', mode: 'cutscene', fog: [0x1a1a22, 0.01], grade: GRADE(1.7, { bloom: 0.5 }),
        minTime: 13,
        camera(t) { const k = Math.min(1, t / 12); return { pos: [1.5 - k * 0.7, 1.75, 2.6 - k * 0.7], look: [0.0, 1.3, -2.8], fov: 46, sway: 0.012 }; },
        build(R, gs) {
            const room = interior(R, { floorTex: texParquet('#6a4a30', '#5a3e28'), wallTex: [texDamask('#6f7f8f', '#62727f'), 16, 5], panel: 0x4a3a2a, hemi: 0xf0e8ff, key: 0xffe2c0, keyI: 0.7, hemiI: 0.6 });
            const view = canvasTexture(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6f8fc4'); gr.addColorStop(0.6, '#f0c090'); gr.addColorStop(1, '#8a7a68'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#5a5248'; for (let i = 0; i < 9; i++) g.fillRect(i * 30, h * (0.62 + (i % 3) * 0.05), 26, h); g.fillStyle = '#3a4a44'; g.beginPath(); g.moveTo(150, h * 0.62); g.lineTo(158, h * 0.3); g.lineTo(166, h * 0.62); g.fill(); });
            this.win = tallWindow(room, 3.0, 1.0, 1.8, 3.2, { view, curtain: 0x3a4a6a, pelmet: 0x2a3650, nx: 2, ny: 3 });
            // säng
            const bed = new T.Group(), wood = mat(0x5a3418, 0.45, 0.1);
            box(bed, 2.2, 0.5, 3.0, 0, 0.45, 0, mat(0xf2efe6, 0.9)); box(bed, 2.3, 1.5, 0.16, 0, 0.9, -1.55, wood); box(bed, 2.3, 0.8, 0.14, 0, 0.5, 1.55, wood);
            const duv = box(bed, 2.25, 0.2, 1.9, 0, 0.78, 0.5, new T.MeshStandardMaterial({ map: canvasTexture(64, 64, (g, w, h) => { g.fillStyle = '#e8e4d8'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a7ab0'; for (let i = 0; i < 8; i++) g.fillRect(i * 8, 0, 3, h); }), roughness: 0.95 }));
            [-0.5, 0.5].forEach(x => box(bed, 0.8, 0.2, 0.5, x, 0.82, -1.15, mat(0xffffff, 0.9)));
            bed.position.set(-0.6, 0, -2.6); room.add(bed);
            // nattduksbord med den röda telefonen och lampan
            const nb = box(room, 0.8, 0.8, 0.6, 1.2, 0.4, -3.7, wood);
            this.phone = new T.Group(); box(this.phone, 0.36, 0.14, 0.26, 0, 0.07, 0, mat(0xc01818, 0.35, 0.3)); const hs = box(this.phone, 0.44, 0.07, 0.09, 0, 0.19, 0, mat(0xc01818, 0.35, 0.3)); this.handset = hs;
            this.phone.position.set(1.2, 0.8, -3.7); room.add(this.phone);
            this.phoneLamp = new T.PointLight(0xff3030, 0, 4); this.phoneLamp.position.set(1.2, 1.2, -3.4); room.add(this.phoneLamp);
            cyl(room, 0.05, 0.1, 0.4, 1.45, 1.0, -3.85, mat(0xb8944a, 0.3, 0.6), 10); const sh = cone(room, 0.26, 0.3, 1.45, 1.32, -3.85, mat(0xf2e2b8, 0.8, 0, { emissive: 0xffd890, emissiveIntensity: 0.6 }), 14); sh.castShadow = false;
            const bl = new T.PointLight(0xffd890, 0.8, 6); bl.position.set(1.45, 1.4, -3.5); room.add(bl);
            // brickan med kaffet
            this.tray = new T.Group(); box(this.tray, 0.6, 0.03, 0.4, 0, 0, 0, mat(0xb8bcc2, 0.3, 0.6));
            this.cup = new T.Group(); cyl(this.cup, 0.07, 0.05, 0.09, 0, 0.05, 0, mat(0xffffff, 0.3), 12); cyl(this.cup, 0.062, 0.062, 0.01, 0, 0.09, 0, mat(0x3a2414, 0.4), 12);
            this.cup.position.set(-0.12, 0.02, 0); this.tray.add(this.cup);
            cyl(this.tray, 0.09, 0.07, 0.2, 0.16, 0.1, 0, mat(0xe8e4d8, 0.3), 12);
            this.tray.position.set(-0.6, 1.05, -2.0); room.add(this.tray);
            this.stain = new T.Mesh(new T.CircleGeometry(0.2, 14), new T.MeshBasicMaterial({ color: 0x5a3418, transparent: true, opacity: 0 })); this.stain.position.set(-0.6, 1.5, -2.28); this.stain.scale.set(1, 1.5, 1); room.add(this.stain);
            this.splash = [0, 1, 2, 3, 4].map(() => { const p = puff(0x5a3418, 0.3, 0); room.add(p); return p; });
            picture(room, -3.6, 3.6, 1.2, 0.9, (g, w, h) => { g.fillStyle = '#b02a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(w * 0.3, 0, w * 0.12, h); g.fillRect(0, h * 0.42, w, h * 0.16); });
            // statsministern: sitter i sängen, far upp
            this.pm = seated(R, 'kampmann', { kind: 'teen', coat: 0xf2efe6, jacketColor: 0xf2efe6, shirtColor: 0xf2efe6, pantsColor: 0xf2efe6, hairColor: 0x4a3a2a, hairStyle: 'slick', glasses: true, heightScale: 1.0, shoulderScale: 1.08, jawWidth: 1.1 }, -0.6, 0.82, -2.6, 0.15, 1.0);
            this.done = {};
        },
        sequence: [
            ['berattare', 'Statsminister Viggo Kampmann hade arbetat till klockan två med finanslagen. Nu satt han i sängen med sitt morgonkaffe och tänkte att dagen i varje fall inte kunde bli värre än gårdagen.'],
            ['kampmann', 'Hvad i alverden var DET?!'],
            ['berattare', 'Statsministern flög ur lakanen, spillde skållhett kaffe över nattskjortan och kastade sig på den röda telefonen till Stockholm.'],
            ['kampmann', 'Giv mig Erlander! Nej, ikke kontoret! Han er på Harpsund. Det er han altid, når det brænder!'],
            ['telefonist', 'Köpenhamn söker Harpsund. Ett ögonblick. Det regnar på linjen.']
        ],
        onDone(c) { c.go('scene5_harpsund'); },
        update(dt, t) {
            const sc = this, A = window.AudioEngine, gs = window.GameState, once = (k, at, fn) => { if (t >= at && !sc.done[k]) { sc.done[k] = 1; fn(); } };
            once('boom', 4.2, () => { if (A) { A.playSFX('sonic_boom'); A.playSFX('glass_break'); } shatter(sc.win, 0.3); sc.shake = 1.2; });
            if (sc.shake > 0) { sc.shake -= dt; gs.webgl.cameraShake = 0.06 * Math.max(0, sc.shake); }
            // far upp ur sängen
            if (t > 4.4) {
                const k = Math.min(1, (t - 4.4) / 0.7), a = sc.pm;
                if (k >= 0.5) a.pose = null;
                a.baseY = -0.08 * (1 - k) + Math.sin(k * Math.PI) * 0.45;
                a.group.position.x = -0.6 + k * 1.45; a.group.position.z = -2.6 - k * 0.25;
                if (k >= 1) { a.group.rotation.y = 0.9; if (a.anim) a.anim.baseYaw = 0.9; }
                // kaffet flyger
                const u = Math.min(1, (t - 4.4) / 0.8);
                sc.cup.position.set(-0.12 + u * 0.1, 0.02 + Math.sin(u * Math.PI) * 0.7, u * 0.4); sc.cup.rotation.z = u * 4;
                sc.splash.forEach((p, i) => { const v = Math.max(0, Math.min(1, (t - 4.5 - i * 0.05) / 0.7)); p.position.set(-0.6 + (i - 2) * 0.12 * v, 1.2 + Math.sin(v * Math.PI) * 0.5, -1.7 + v * 0.3); p.material.opacity = v > 0 && v < 1 ? 0.7 * (1 - v) : 0; });
                sc.stain.material.opacity = Math.min(0.85, Math.max(0, (t - 4.9) * 2));
                sc.stain.position.set(a.group.position.x, 1.18, a.group.position.z + 0.2);
            }
            sc.phoneLamp.intensity = t > 6 ? (Math.sin(t * 9) > 0 ? 1.4 : 0.1) : 0;
            if (t > 7.2) sc.handset.visible = false;
        }
    });
})();
