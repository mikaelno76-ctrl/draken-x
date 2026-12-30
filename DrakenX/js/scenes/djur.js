/**
 * ============================================================================
 * DRAKEN X — DJUREN
 *
 * Lejonen i Addis Abeba, hundarna på Amalienborg och i tronsalen, och taxen
 * Sputnik hemma i villan. Här finns både kropparna och det som gör dem levande:
 * de andas, blinkar, vrider på öronen, ser sig omkring med ryck och pauser som
 * djur gör, och lejonen gäspar ibland.
 *
 *   lion(o)                    vilande lejon. userData.tick(dt, t), userData.yawn()
 *   dog(col, ear)              liten sällskapshund. userData.tick(dt, t, { tremble, happy })
 *   dachshund(R)               Sputnik: { group, headGroup, tail, legs, ... }
 *   walkDachshund(a, s, dt, t) gång i takt med sträckan, nos i golvet när han stannar
 *
 * Allt är bara bild. Klickytor, flaggor och repliker ligger kvar i scenerna.
 * ============================================================================
 */
window.Djur = (function () {
    'use strict';
    const T = THREE;
    const sm = (k) => k * k * (3 - 2 * k);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    /** Kropp som sveps längs x-axeln. rings: [x, y, ry, rz]. Ryggen får färgen top, buken bottom. */
    function loft(rings, seg, top, bottom) {
        const P = [], C = [], IDX = [], n = rings.length, ct = new T.Color(top), cb = new T.Color(bottom === undefined ? top : bottom), c = new T.Color();
        for (let i = 0; i < n; i++) {
            const [x, y, ry, rz] = rings[i];
            for (let j = 0; j < seg; j++) { const a = j / seg * Math.PI * 2, cy = Math.cos(a), sz = Math.sin(a); P.push(x, y + cy * ry, sz * rz); c.copy(cb).lerp(ct, sm(clamp(cy * 0.75 + 0.6, 0, 1))); C.push(c.r, c.g, c.b); }
        }
        for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg, d = a + seg, e = b + seg; IDX.push(a, d, b, b, d, e); }
        const cap = (i, flip) => { const q = P.length / 3, r = rings[i]; P.push(r[0], r[1], 0); c.copy(cb).lerp(ct, 0.6); C.push(c.r, c.g, c.b); for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg; if (flip) IDX.push(q, a, b); else IDX.push(q, b, a); } };
        cap(0, true); cap(n - 1, false);
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(IDX); g.computeVertexNormals();
        return g;
    }
    /** Raggig päls: knöliga klot med strimmor i två färger. lumps: [x, y, z, rx, ry, rz]. */
    function shag(lumps, colA, colB, seed = 1) {
        const P = [], N = [], C = [], a = new T.Color(colA), b = new T.Color(colB), c = new T.Color(), ico = new T.IcosahedronGeometry(1, 3), src = ico.attributes.position;
        lumps.forEach((l, li) => {
            const ph = seed * 1.7 + li * 2.3;
            for (let i = 0; i < src.count; i++) {
                const x = src.getX(i), y = src.getY(i), z = src.getZ(i);
                const tuft = Math.sin(x * 9 + ph) * Math.sin(z * 8 + ph * 1.3) * Math.cos(y * 5 + ph * 0.7), d = 1 + 0.11 * tuft + 0.05 * Math.sin(y * 14 + x * 3 + ph);
                P.push(l[0] + x * l[3] * d, l[1] + y * l[4] * d - Math.max(0, tuft) * 0.03, l[2] + z * l[5] * d);
                const nl = Math.hypot(x / l[3], y / l[4], z / l[5]) || 1; N.push(x / l[3] / nl, y / l[4] / nl, z / l[5] / nl);
                c.copy(a).lerp(b, clamp(0.5 + tuft * 0.9 + (y < 0 ? -0.2 : 0.1), 0, 1)); C.push(c.r, c.g, c.b);
            }
        });
        ico.dispose();
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
        return g;
    }
    const std = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.85 }, o));
    function ell(parent, m, rx, ry, rz, x, y, z, seg = 14) { const s = new T.Mesh(new T.SphereGeometry(1, seg, Math.max(8, seg - 4)), m); s.scale.set(rx, ry, rz); s.position.set(x, y, z); s.castShadow = true; parent.add(s); return s; }

    /** Blick som flyttar sig med ryck och pauser. Returnerar step(dt) → [vridning, nick, lutning]. */
    function gaze(o = {}) {
        const s = { y: 0, p: 0, r: 0, ty: 0, tp: 0, tr: 0, wait: 1 + Math.random() * 3 }, yaw = o.yaw || 0.5, pitch = o.pitch || 0.14, speed = o.speed || 2.6;
        return (dt) => {
            s.wait -= dt;
            if (s.wait <= 0) { s.wait = (o.min || 2.2) + Math.random() * (o.span || 5); s.ty = (Math.random() * 2 - 1) * yaw * (Math.random() < 0.3 ? 0.2 : 1); s.tp = (Math.random() * 2 - 1) * pitch; s.tr = (Math.random() * 2 - 1) * (o.roll || 0.06); }
            const k = 1 - Math.exp(-dt * speed); s.y += (s.ty - s.y) * k; s.p += (s.tp - s.p) * k; s.r += (s.tr - s.r) * k;
            return s;
        };
    }
    /** Blinkning: returnerar step(dt) → 0 (öppet) till 1 (stängt). */
    function blinker(min = 2.4, span = 4) {
        let wait = 1 + Math.random() * span, t = 9, len = 0.16;
        return (dt) => { wait -= dt; t += dt; if (wait <= 0) { wait = min + Math.random() * span; t = 0; len = Math.random() < 0.25 ? 0.6 : 0.16; } return t < len ? Math.sin(t / len * Math.PI) : 0; };
    }
    /** Öronryck: returnerar step(dt) → [vänster, höger] i radianer. */
    function twitcher(min = 2, span = 4, amp = 0.5) {
        let wait = 1 + Math.random() * span, t = 9, side = 0;
        return (dt) => { wait -= dt; t += dt; if (wait <= 0) { wait = min + Math.random() * span; t = 0; side = Math.random() < 0.5 ? 0 : 1; } const v = t < 0.22 ? Math.sin(t / 0.22 * Math.PI) * amp : 0; return side ? [0, v] : [v, 0]; };
    }

    // ------------------------------------------------------------------ lejon
    /**
     * Vilande lejon, nosen åt +x. Abessinska lejon är kända för sin mörka man som går ner över
     * bröstet, och det är så Juda lejon ser ut vid kejsarens hov.
     * o.stone: ett material → lejonet blir en staty (och rör sig inte).
     */
    function lion(o = {}) {
        const g = new T.Group(), stone = o.stone || null, ph = Math.random() * 9;
        const fur = stone || std({ vertexColors: true, roughness: 0.82 }), furPlain = stone || std({ color: 0xa5855a, roughness: 0.82 }), cream = stone || std({ color: 0xd6c4a0, roughness: 0.85 });
        const maneM = stone || std({ vertexColors: true, roughness: 0.95 }), dark = stone || std({ color: 0x1a1410, roughness: 0.4 });
        const TAW = 0xa5855a, BELLY = 0xcfba92;
        // bålen andas
        const torso = new T.Mesh(loft([[-1.0, 0.3, 0.05, 0.05], [-0.9, 0.36, 0.25, 0.27], [-0.62, 0.41, 0.36, 0.38], [-0.2, 0.4, 0.33, 0.35], [0.2, 0.43, 0.35, 0.35], [0.5, 0.5, 0.37, 0.33], [0.68, 0.6, 0.3, 0.27], [0.8, 0.68, 0.2, 0.2]], 18, TAW, BELLY), fur); torso.castShadow = true; g.add(torso);
        // bakben hopvikta längs kroppen
        [-1, 1].forEach(s => {
            ell(g, furPlain, 0.36, 0.29, 0.17, -0.56, 0.3, s * 0.34);
            const foot = new T.Mesh(loft([[-0.62, 0.1, 0.09, 0.09], [-0.3, 0.085, 0.085, 0.085], [-0.08, 0.075, 0.075, 0.08]], 10, TAW, BELLY), fur); foot.position.z = s * 0.47; foot.castShadow = true; g.add(foot);
            ell(g, furPlain, 0.11, 0.07, 0.1, 0.0, 0.07, s * 0.47, 10);
        });
        // framben sträckta framåt, tassar med tår
        [-1, 1].forEach(s => {
            ell(g, furPlain, 0.2, 0.27, 0.14, 0.5, 0.36, s * 0.29);
            const arm = new T.Mesh(loft([[0.5, 0.15, 0.11, 0.11], [0.85, 0.12, 0.1, 0.1], [1.12, 0.1, 0.09, 0.1]], 10, TAW, BELLY), fur); arm.position.z = s * 0.27; arm.castShadow = true; g.add(arm);
            ell(g, furPlain, 0.14, 0.085, 0.125, 1.2, 0.085, s * 0.27, 10);
            const toes = new T.Mesh(shag([0, 1, 2, 3].map(i => [1.31, 0.05, s * 0.27 + (i - 1.5) * 0.058, 0.045, 0.045, 0.036]), 0xa5855a, 0xa5855a, 1), furPlain); g.add(toes);      // fyra tår i en maska
        });
        // manen: mörk och yvig, ända ner över bröstet
        const mane = new T.Mesh(shag([[0.6, 0.76, 0, 0.33, 0.44, 0.44], [0.8, 0.44, 0, 0.2, 0.3, 0.3], [0.5, 1.02, 0, 0.26, 0.2, 0.3], [0.36, 0.76, 0, 0.3, 0.34, 0.38], [0.92, 0.3, 0, 0.14, 0.2, 0.22]], 0x2e1c0e, 0x7a5226, 3), maneM); mane.castShadow = true; g.add(mane);
        // huvudet
        const head = new T.Group(); head.position.set(0.8, 0.86, 0);
        const skull = ell(head, furPlain, 0.2, 0.195, 0.19, 0.08, 0.02, 0, 16);
        ell(head, furPlain, 0.17, 0.065, 0.075, 0.22, 0.03, 0, 10);                                  // nosryggen
        ell(head, cream, 0.15, 0.105, 0.135, 0.28, -0.06, 0, 12);                                    // nospartiet
        ell(head, dark, 0.05, 0.04, 0.062, 0.42, -0.015, 0, 8);                                      // nosen
        ell(head, stone || std({ color: 0x3a1a16, roughness: 0.6 }), 0.1, 0.03, 0.085, 0.24, -0.135, 0, 8);  // gapet
        const jaw = new T.Group(); jaw.position.set(0.1, -0.12, 0); ell(jaw, cream, 0.14, 0.05, 0.1, 0.15, -0.035, 0, 10); ell(jaw, stone || std({ color: 0xc8605a, roughness: 0.5 }), 0.09, 0.012, 0.05, 0.16, 0.012, 0, 8);
        [-1, 1].forEach(s => { const t1 = new T.Mesh(new T.ConeGeometry(0.014, 0.05, 5), stone || std({ color: 0xf2eedc, roughness: 0.3 })); t1.position.set(0.26, 0.03, s * 0.055); jaw.add(t1); const t2 = t1.clone(); t2.rotation.x = Math.PI; t2.scale.setScalar(0.7); t2.position.set(0.35, -0.125, s * 0.055); head.add(t2); });
        head.add(jaw);
        const eyes = [-1, 1].map(s => { const e = new T.Group(); ell(e, stone || std({ color: 0xc8922a, roughness: 0.25 }), 0.03, 0.03, 0.03, 0, 0, 0, 8); ell(e, dark, 0.014, 0.022, 0.014, 0.022, 0, 0, 6); e.position.set(0.21, 0.075, s * 0.1); head.add(e); ell(head, furPlain, 0.05, 0.022, 0.04, 0.2, 0.115, s * 0.1, 8); return e; });
        const ears = [-1, 1].map(s => { const e = new T.Group(); ell(e, furPlain, 0.035, 0.06, 0.055, 0, 0.04, 0, 8); ell(e, dark, 0.02, 0.04, 0.038, 0.018, 0.04, 0, 6); e.position.set(0.02, 0.17, s * 0.16); e.rotation.x = s * 0.25; head.add(e); return e; });
        g.add(head);
        // svansen: fem leder och en tofs
        const tail = new T.Group(); tail.position.set(-0.96, 0.2, 0.1); const joints = []; let par = tail;
        for (let i = 0; i < 6; i++) { const j = new T.Group(); j.position.x = i ? -0.2 : 0; par.add(j); const seg = new T.Mesh(new T.CylinderGeometry(0.03 - i * 0.003, 0.034 - i * 0.003, 0.21, 7), furPlain); seg.rotation.z = Math.PI / 2; seg.position.x = -0.1; seg.castShadow = true; j.add(seg); joints.push(j); par = j; }
        const tuft = new T.Mesh(shag([[-0.26, 0, 0, 0.12, 0.06, 0.06]], 0x2e1c0e, 0x5a3a1c, 5), maneM); par.add(tuft);
        g.add(tail);

        const look = gaze({ yaw: 0.55, pitch: 0.12, min: 3, span: 6, speed: 1.9 }), blink = blinker(3, 5), twitch = twitcher(2.5, 5, 0.55);
        let yawnT = -1, nextYawn = 14 + Math.random() * 22;
        g.userData = {
            head, tail, jaw, eyes, ears, torso, mane,
            yawn() { if (yawnT < 0) yawnT = 0; },
            tick(dt, t) {
                if (stone) return;
                const br = Math.sin(t * 1.7 + ph); torso.scale.set(1, 1 + br * 0.018, 1 + br * 0.022); mane.scale.set(1, 1 + br * 0.008, 1 + br * 0.012);
                const s = look(dt); let pitch = s.p, open = 0, shut = blink(dt);
                nextYawn -= dt; if (nextYawn <= 0) { nextYawn = 24 + Math.random() * 26; if (yawnT < 0) yawnT = 0; }
                if (yawnT >= 0) { yawnT += dt; const k = yawnT / 3.4; if (k >= 1) yawnT = -1; else { const a = Math.sin(Math.min(1, k * 1.15) * Math.PI); open = a * a; pitch += open * 0.38; shut = Math.max(shut, Math.min(1, open * 1.6)); } }
                head.rotation.set(s.r, s.y, pitch + Math.sin(t * 0.6 + ph) * 0.015);
                jaw.rotation.z = -open * 0.8 - 0.02;
                eyes.forEach(e => { e.scale.y = 1 - shut * 0.9; });
                const tw = twitch(dt); ears[0].rotation.x = -0.25 - tw[0]; ears[1].rotation.x = 0.25 + tw[1];
                const flick = Math.max(0, Math.sin(t * 0.37 + ph * 2)) > 0.93 ? Math.sin(t * 13) * 0.35 : 0;
                joints.forEach((j, i) => { j.rotation.y = (i ? 0.34 : 0.5) + Math.sin(t * 0.8 - i * 0.6 + ph) * 0.09 * (1 + i * 0.25) + (i > 3 ? flick : 0); j.rotation.z = i ? 0 : -0.1; });
            }
        };
        // bara de stora kroppsdelarna kastar skugga; ögon, öron, tänder och tår behöver inte ritas en gång till för skuggans skull
        const big = new Set([torso, mane, skull]); g.traverse(o2 => { if (o2.isMesh && !big.has(o2) && Math.max(o2.scale.x, o2.scale.y, o2.scale.z) < 0.19) o2.castShadow = false; });
        g.userData.tick(0.016, 0);
        if (stone) { joints.forEach((j, i) => { j.rotation.y = i ? 0.34 : 0.5; }); head.rotation.y = 0; }
        return g;
    }

    // ------------------------------------------------------------- liten hund
    /** Liten sällskapshund, nosen åt +x. Samma mått som den gamla klothunden. */
    function dog(col = 0xd8b070, earCol = 0x8a5a30) {
        const d = new T.Group(), c = new T.Color(col), belly = c.clone().lerp(new T.Color(0xffffff), 0.35).getHex(), m = std({ vertexColors: true, roughness: 0.9 }), pm = std({ color: col, roughness: 0.9 }), em = std({ color: earCol, roughness: 0.9 }), bl = std({ color: 0x15110e, roughness: 0.35 });
        const body = new T.Mesh(loft([[-0.3, 0.27, 0.03, 0.03], [-0.25, 0.27, 0.13, 0.13], [-0.05, 0.25, 0.16, 0.16], [0.14, 0.27, 0.165, 0.155], [0.25, 0.31, 0.12, 0.11], [0.3, 0.35, 0.07, 0.07]], 14, col, belly), m); body.castShadow = true; d.add(body);
        const head = new T.Group(); ell(head, pm, 0.15, 0.145, 0.14, 0, 0, 0); ell(head, pm, 0.1, 0.065, 0.07, 0.14, -0.035, 0, 10); ell(head, bl, 0.03, 0.026, 0.032, 0.235, -0.02, 0, 8);
        const eyes = [-1, 1].map(s => { const e = ell(head, bl, 0.024, 0.026, 0.024, 0.1, 0.045, s * 0.075, 8); const gl = ell(head, std({ color: 0xffffff, roughness: 0.2 }), 0.007, 0.007, 0.007, 0.118, 0.056, s * 0.07, 5); gl.castShadow = false; return e; });
        const ears = [-1, 1].map(s => { const e = new T.Group(); const f = ell(e, em, 0.03, 0.1, 0.055, 0, 0.07, 0, 8); f.rotation.x = s * 0.15; e.position.set(-0.03, 0.08, s * 0.11); e.rotation.x = s * 0.35; head.add(e); return e; });
        head.position.set(0.3, 0.44, 0); d.add(head);
        const legs = [[0.18, 0.09], [0.18, -0.09], [-0.2, 0.09], [-0.2, -0.09]].map(([x, z]) => { const l = new T.Mesh(new T.CylinderGeometry(0.036, 0.028, 0.2, 7), pm); l.position.set(x, 0.1, z); l.castShadow = true; d.add(l); ell(d, pm, 0.04, 0.022, 0.034, x + 0.015, 0.02, z, 7); return l; });
        const tail = new T.Group(); const tm = new T.Mesh(new T.CylinderGeometry(0.012, 0.028, 0.24, 6), pm); tm.position.y = 0.12; tail.add(tm); tail.position.set(-0.28, 0.33, 0); tail.rotation.z = 0.7; d.add(tail);
        const look = gaze({ yaw: 0.6, pitch: 0.2, roll: 0.22, min: 1.2, span: 3, speed: 5 }), blink = blinker(2, 3), twitch = twitcher(1.5, 3, 0.4), ph = Math.random() * 9;
        d.userData = {
            head, tail, body, ears, eyes, legs,
            tick(dt, t, o = {}) {
                const br = Math.sin(t * (o.tremble ? 9 : 3.4) + ph); body.scale.set(1, 1 + br * 0.03, 1 + br * 0.035);
                const s = look(dt), sh = o.tremble ? Math.sin(t * 41) * 0.012 : 0;
                head.rotation.set(s.r + sh, s.y * (o.tremble ? 0.3 : 1), s.p + (o.tremble ? -0.25 : 0));
                const shut = blink(dt); eyes.forEach(e => { e.scale.y = 1 - shut * 0.9; });
                const tw = twitch(dt); ears[0].rotation.x = -0.35 - tw[0] + (o.tremble ? 0.5 : 0); ears[1].rotation.x = 0.35 + tw[1] - (o.tremble ? 0.5 : 0);
                const wag = o.tremble ? 0 : (o.happy === undefined ? 0.6 + 0.4 * Math.sin(t * 0.5 + ph) : o.happy);
                tail.rotation.x = Math.sin(t * (7 + wag * 7)) * 0.55 * Math.max(0.15, wag); tail.rotation.z = o.tremble ? 2.2 : 0.7;
            }
        };
        return d;
    }

    // ------------------------------------------------------------------ taxen
    /** Sputnik, en strävhårig tax: lång rygg, korta ben, skägg och buskiga ögonbryn. */
    function dachshund(R) {
        const g = new T.Group(), map = R && R.proceduralTextures ? R.proceduralTextures.fabric : null;
        const fur = std({ vertexColors: true, map, roughness: 0.88 }), furP = std({ color: 0x5c361a, map, roughness: 0.88 }), tan = std({ color: 0xa66b38, roughness: 0.8 }), nose = std({ color: 0x111111, roughness: 0.25 });
        const rig = new T.Group(); g.add(rig);                                // allt utom klickytan gungar med stegen
        const body = new T.Mesh(loft([[-0.44, 0.3, 0.03, 0.03], [-0.38, 0.29, 0.13, 0.13], [-0.15, 0.275, 0.15, 0.15], [0.12, 0.275, 0.155, 0.15], [0.3, 0.3, 0.16, 0.14], [0.4, 0.34, 0.1, 0.1], [0.45, 0.38, 0.06, 0.07]], 14, 0x5c361a, 0x96602e), fur); body.castShadow = true; rig.add(body);
        const collar = new T.Mesh(new T.TorusGeometry(0.115, 0.022, 6, 16), std({ color: 0xb52222, roughness: 0.4 })); collar.rotation.y = Math.PI / 2; collar.rotation.x = 0; collar.position.set(0.37, 0.33, 0); collar.rotation.z = -0.35; rig.add(collar);
        const tag = ell(rig, std({ color: 0xffcc33, metalness: 0.85, roughness: 0.2 }), 0.03, 0.03, 0.012, 0.4, 0.2, 0, 8);
        const headGroup = new T.Group(); headGroup.position.set(0.46, 0.43, 0);
        ell(headGroup, furP, 0.135, 0.125, 0.12, 0.02, 0.01, 0);
        const snout = new T.Mesh(loft([[0.05, -0.02, 0.085, 0.08], [0.2, -0.03, 0.062, 0.058], [0.3, -0.03, 0.045, 0.045]], 10, 0xa66b38, 0xb87a44), std({ vertexColors: true, roughness: 0.8 })); snout.castShadow = true; headGroup.add(snout);
        ell(headGroup, nose, 0.036, 0.032, 0.036, 0.31, -0.02, 0, 8);
        const beard = new T.Mesh(shag([[0.22, -0.09, 0, 0.09, 0.05, 0.06]], 0x8a5a2c, 0xc89a5a, 2), std({ vertexColors: true, roughness: 0.95 })); headGroup.add(beard);
        const eyes = [-1, 1].map(s => { const e = ell(headGroup, nose, 0.022, 0.024, 0.022, 0.105, 0.045, s * 0.07, 8); const br = new T.Mesh(shag([[0.1, 0.085, s * 0.07, 0.04, 0.02, 0.03]], 0x8a5a2c, 0xc89a5a, 4 + s), beard.material); headGroup.add(br); return e; });
        const ears = [-1, 1].map(s => { const e = new T.Group(); const f = ell(e, furP, 0.05, 0.11, 0.022, 0, -0.1, 0, 8); e.position.set(-0.02, 0.07, s * 0.115); e.rotation.x = s * 0.25; headGroup.add(e); return e; });
        rig.add(headGroup);
        // ben som svänger från höften, med tass
        const legs = [[0.27, 0.085], [0.27, -0.085], [-0.3, 0.085], [-0.3, -0.085]].map(([x, z]) => { const l = new T.Group(); const m = new T.Mesh(new T.CylinderGeometry(0.044, 0.034, 0.19, 8), tan); m.position.y = -0.095; m.castShadow = true; l.add(m); ell(l, tan, 0.05, 0.026, 0.04, 0.02, -0.185, 0, 8); l.position.set(x, 0.205, z); rig.add(l); return l; });
        const tail = new T.Group(); const tm = new T.Mesh(new T.CylinderGeometry(0.012, 0.034, 0.3, 7), furP); tm.position.y = 0.15; tm.castShadow = true; tail.add(tm); tail.position.set(-0.42, 0.33, 0); tail.rotation.z = 0.75; rig.add(tail);
        return { group: g, rig, headGroup, tail, legs, ears, eyes, body, look: gaze({ yaw: 0.7, pitch: 0.2, roll: 0.25, min: 0.9, span: 1.8, speed: 6 }), blink: blinker(2, 3), twitch: twitcher(1.2, 2.5, 0.35), phase: 0, v: 0, sniff: 0 };
    }

    /**
     * Sputnik går, stannar och nosar. s = { x, targetX, speed, direction, pauseTimer } ägs av scenen
     * (klick på hunden sätter pauseTimer). Returnerar true medan han står still.
     */
    function walkDachshund(a, s, dt, t) {
        const paused = s.pauseTimer > 0, diff = s.targetX - s.x;
        let want = 0;
        if (paused) s.pauseTimer -= dt;
        else if (Math.abs(diff) < 0.08) { s.pauseTimer = 2.2 + Math.random() * 2.5; s.targetX = s.x > 0 ? (-2.8 + Math.random() * 1.5) : (1.5 + Math.random() * 2.2); a.sniff = Math.random() < 0.6 ? 1 : 0; }
        else { s.direction = diff > 0 ? 1 : -1; want = s.speed * Math.min(1, Math.abs(diff) / 0.35 + 0.25); }
        // han kommer upp i fart och saktar in, i stället för att starta och stanna tvärt
        a.v += (want - a.v) * (1 - Math.exp(-dt * 5));
        const turned = Math.abs((s.direction > 0 ? 0 : Math.PI) - a.group.rotation.y) < 0.6;
        const step = (turned ? a.v : a.v * 0.3) * dt; s.x += s.direction * step; a.phase += step / 0.13;      // ett steg per tretton centimeter
        a.group.rotation.y += ((s.direction > 0 ? 0 : Math.PI) - a.group.rotation.y) * (1 - Math.exp(-dt * 7));
        const k = Math.min(1, a.v / 0.5), sw = Math.sin(a.phase) * 0.42 * k;
        a.legs[0].rotation.z = sw; a.legs[3].rotation.z = sw; a.legs[1].rotation.z = -sw; a.legs[2].rotation.z = -sw;       // diagonal trav
        a.rig.position.y = Math.abs(Math.cos(a.phase)) * 0.012 * k; a.rig.rotation.x = Math.sin(a.phase) * 0.035 * k; a.rig.rotation.z = Math.sin(a.phase * 2) * 0.012 * k;
        const br = Math.sin(t * 4.2); a.body.scale.set(1, 1 + br * 0.02, 1 + br * 0.03);
        // huvudet: framåt och lite gungande i trav; när han står still ser han sig omkring eller nosar i golvet
        const g = a.look(dt), still = 1 - k, sniffing = paused && a.sniff && s.pauseTimer > 0.8 ? 1 : 0;
        a.sniffK = (a.sniffK || 0) + (sniffing - (a.sniffK || 0)) * (1 - Math.exp(-dt * 4));
        a.headGroup.rotation.set(g.r * still * (1 - a.sniffK), g.y * still * (1 - a.sniffK * 0.7), g.p * still - a.sniffK * 0.75 + Math.sin(a.phase * 2) * 0.05 * k + a.sniffK * Math.sin(t * 17) * 0.04);
        a.headGroup.position.y = 0.43 - a.sniffK * 0.12; a.headGroup.position.x = 0.46 + a.sniffK * 0.04;
        const shut = a.blink(dt); a.eyes.forEach(e => { e.scale.y = 1 - shut * 0.9; });
        const tw = a.twitch(dt); a.ears[0].rotation.x = -0.25 - tw[0] - Math.abs(sw) * 0.25; a.ears[1].rotation.x = 0.25 + tw[1] + Math.abs(sw) * 0.25; a.ears.forEach(e => { e.rotation.z = Math.sin(a.phase * 2 + 1) * 0.12 * k; });
        // svansen: glad viftning när han står och tittar, lugnare i trav, stilla och rak när han nosar
        const wag = paused ? (a.sniffK > 0.5 ? 0.25 : 1) : 0.5;
        a.tail.rotation.x = Math.sin(t * (9 + wag * 8)) * 0.5 * wag; a.tail.rotation.z = 0.75 - a.sniffK * 0.5;
        a.group.position.x = s.x;
        return paused;
    }

    return { lion, dog, dachshund, walkDachshund, loft, shag, gaze, blinker, twitcher };
})();
