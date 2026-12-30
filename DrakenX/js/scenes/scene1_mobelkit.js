/**
 * ============================================================================
 * DRAKEN X: TORS VREDE (1961) – MÖBELKIT (scene1_mobelkit.js)
 * Byggsats för villans möblering: tak och taklister, fönster med gardiner,
 * mattor, tavlor, bokhyllor, krukväxter, lampor och ett sextiotal möbler.
 *
 * Varje möbel byggs som en egen grupp med golvet i y = 0 och ställs ut med
 * Kit.put(). När rummet är klart slår Kit.end() ihop allt per material, så
 * att ett fullmöblerat rum bara kostar några tiotal ritanrop, och lägger en
 * mjuk kontaktskugga under allt som står på golvet.
 * ============================================================================
 */
(function () {
    'use strict';
    const T = THREE;
    let R = null, cache = {}, stage = null, soft = null, shade = null, rnd = Math.random;

    function rngMaker(seed) {
        let a = seed >>> 0;
        return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    }
    const pick = (list) => list[Math.floor(rnd() * list.length) % list.length];

    // ------------------------------------------------------------------
    // Material (delas inom rummet så att sammanslagningen blir effektiv)
    // ------------------------------------------------------------------
    const mt = (c, r = 0.7, m = 0.04, ex) => {
        const k = 'm' + c + '|' + r + '|' + m + (ex ? JSON.stringify(ex) : '');
        return cache[k] || (cache[k] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, ex || {})));
    };
    const wood = (c = 0x8a481c, r = 0.4) => cache['w' + c + r] || (cache['w' + c + r] =
        new T.MeshStandardMaterial({ color: c, map: R.proceduralTextures.wood, roughness: r }));
    const cloth = (c, r = 0.9) => cache['c' + c + r] || (cache['c' + c + r] =
        new T.MeshStandardMaterial({ color: c, map: R.proceduralTextures.fabric, bumpMap: R.proceduralTextures.fabric, bumpScale: 0.02, roughness: r }));
    const lit = (c, i = 0.8) => mt(c, 0.6, 0, { emissive: c, emissiveIntensity: i });
    const brass = () => mt(0xc9a03c, 0.28, 0.8);
    const chrome = () => mt(0xe4e6e8, 0.15, 0.9);
    const iron = () => mt(0x26282b, 0.55, 0.45);
    const glass = () => mt(0xbcd3dc, 0.08, 0.3, { transparent: true, opacity: 0.32 });

    // ------------------------------------------------------------------
    // Grundformer
    // ------------------------------------------------------------------
    const bx = (g, w, h, d, x, y, z, m, rx = 0, ry = 0, rz = 0) => {
        const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o;
    };
    const cy = (g, rt, rb, h, x, y, z, m, seg = 14, rx = 0, ry = 0, rz = 0) => {
        const o = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o;
    };
    const sp = (g, r, x, y, z, m, sx = 1, sy = 1, sz = 1, seg = 14) => {
        const o = new T.Mesh(new T.SphereGeometry(r, seg, Math.max(6, seg - 4)), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); g.add(o); return o;
    };
    const co = (g, r, h, x, y, z, m, seg = 12, rx = 0, ry = 0, rz = 0) => {
        const o = new T.Mesh(new T.ConeGeometry(r, h, seg), m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o;
    };
    const to = (g, r, t, x, y, z, m, rx = 0, ry = 0, rz = 0, arc = Math.PI * 2) => {
        const o = new T.Mesh(new T.TorusGeometry(r, t, 8, 22, arc), m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o;
    };
    /** Platt, utskuren form (horn, vimplar, vingar). pts = [[x, y], ...] */
    const flat = (g, pts, depth, x, y, z, m, rx = 0, ry = 0, rz = 0) => {
        const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]));
        const o = new T.Mesh(new T.ExtrudeGeometry(s, { depth, bevelEnabled: false }), m);
        o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o;
    };
    /** Målad yta. draw(g, w, h) ritar på en canvas. */
    function paint(g, w, h, x, y, z, draw, o = {}) {
        const res = o.res || 256, c = document.createElement('canvas');
        c.width = res; c.height = Math.max(16, Math.round(res * h / w));
        draw(c.getContext('2d'), c.width, c.height);
        const tex = new T.CanvasTexture(c);
        const m = o.glow
            ? new T.MeshBasicMaterial({ map: tex, fog: false })
            : new T.MeshStandardMaterial({ map: tex, roughness: o.rough || 0.85, alphaTest: o.alpha ? 0.5 : 0, side: o.double ? T.DoubleSide : T.FrontSide });
        const p = new T.Mesh(new T.PlaneGeometry(w, h), m);
        p.position.set(x, y, z); p.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); g.add(p); return p;
    }
    const hex = (c) => '#' + ('000000' + (c >>> 0).toString(16)).slice(-6);
    const tone = (c, f) => {
        const r = Math.min(255, Math.round((c >> 16 & 255) * f)), gg = Math.min(255, Math.round((c >> 8 & 255) * f)), b = Math.min(255, Math.round((c & 255) * f));
        return 'rgb(' + r + ',' + gg + ',' + b + ')';
    };

    // ------------------------------------------------------------------
    // Rummets ram: början, utställning, slut
    // ------------------------------------------------------------------
    function begin(renderer, seed = 1961) {
        R = renderer; cache = {}; rnd = rngMaker(seed);
        stage = new T.Group(); soft = new T.Group(); shade = new T.Group();
        if (R._ensureExtraTextures) R._ensureExtraTextures();
    }

    /** Ställ ut en möbel. o.soft = kastar ingen skugga (lampor, tunna väggprydnader), o.y = höjd över golvet. */
    function put(g, x, z, ry = 0, o = {}) {
        g.position.set(x, o.y || 0, z); g.rotation.y = ry;
        if (o.s) g.scale.setScalar(o.s);
        (o.soft ? soft : stage).add(g);
        if (!o.soft && o.shadow !== false && !(o.y > 0.4)) {
            const b = new T.Box3(), tmp = new T.Box3();
            g.updateMatrixWorld(true);
            g.traverse(q => { if (!q.isMesh) return; if (!q.geometry.boundingBox) q.geometry.computeBoundingBox(); b.union(tmp.copy(q.geometry.boundingBox).applyMatrix4(q.matrixWorld)); });
            const s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3());
            if (isFinite(s.x + s.z) && s.y > 0.15 && s.x < 9) {
                const m = new T.Mesh(new T.PlaneGeometry(s.x * 1.25 + 0.25, s.z * 1.25 + 0.25), cache.shade || (cache.shade = new T.MeshBasicMaterial({
                    map: R.proceduralTextures.softShadow, transparent: true, depthWrite: false, fog: false, opacity: 0.56,
                    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
                })));
                m.rotation.x = -Math.PI / 2; m.position.set(c.x, 0.024, c.z); shade.add(m);
            }
        }
        return g;
    }
    /** Väggprydnad: hängs på bakväggen i höjd y. */
    const hang = (g, x, y, o = {}) => put(g, x, o.z === undefined ? -3.4 : o.z, 0, Object.assign({ soft: true, y }, o));

    /**
     * Ett enda osynligt nät som kastar hela möblemangets skugga. Utan det ritas varje material
     * om sju gånger (riktat ljus plus taklampans sex väderstreck), med det ritas allt en gång.
     */
    function shadowProxy(grp) {
        const pos = [], v = new T.Vector3();
        grp.updateMatrixWorld(true);
        grp.traverse(o => {
            if (!o.isMesh || !o.geometry || o.material.transparent || o.material.isMeshBasicMaterial) return;
            const P = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : P.count, flip = o.matrixWorld.determinant() < 0;
            for (let i = 0; i < n; i++) {
                const q = flip ? i - (i % 3) + (2 - (i % 3)) : i;
                v.fromBufferAttribute(P, ix ? ix.getX(q) : q).applyMatrix4(o.matrixWorld); pos.push(v.x, v.y, v.z);
            }
        });
        if (!pos.length) return null;
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        const m = new T.Mesh(geo, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
        m.castShadow = true; m.renderOrder = -1; m.raycast = () => {}; m.userData.noContact = true;
        return m;
    }

    function end() {
        const F = window.FlygKit;
        const caster = F ? shadowProxy(stage) : null;
        [[stage, !caster], [soft, false], [shade, false]].forEach(([grp, cast]) => {
            if (!grp.children.length) return;
            const m = F ? F.merge(grp, { cast }) : grp;
            m.userData.noContact = true;
            if (grp === shade) m.children.forEach(c => { c.renderOrder = 1; c.raycast = () => {}; });
            R.roomGroup.add(m);
        });
        if (caster) R.roomGroup.add(caster);
        stage = soft = shade = null;
    }

    /** Osynlig klickyta. */
    function spot(id, name, x, y, z, w, h, d, look = 'front', walkX) {
        return window.SceneKit.hotBox(R.roomGroup, w, h, d, x, y, z, id, name, walkX === undefined ? Math.max(-6, Math.min(6, x)) : walkX, look, 600);
    }
    /** Flytta en befintlig möbel (hela dess grupp) efter hotspot-id. */
    function move(id, x, z, ry) {
        const hit = (R.clickableMeshes || []).filter(m => m.userData.id === id);
        if (!hit.length) return null;
        let top = hit[0]; while (top.parent && top.parent !== R.roomGroup) top = top.parent;
        top.position.x = x; if (z !== undefined) top.position.z = z; if (ry !== undefined) top.rotation.y = ry;
        const walkX = window.SceneKit.px(Math.max(-6, Math.min(6, x)));
        top.traverse(o => { if (o.userData && o.userData.isInteractive) o.userData.walkX = walkX; });
        return top;
    }

    // ------------------------------------------------------------------
    // Tak, taklampor, fönster, gardiner
    // ------------------------------------------------------------------
    /** Innertak med taklist. o.beams = bjälkar, o.pipes = värmerör (källaren). */
    function ceiling(y = 4.15, col = 0xf2eee4, o = {}) {
        const g = new T.Group();
        const m = mt(col, 0.95, 0, { emissive: col, emissiveIntensity: o.glow === undefined ? 0.16 : o.glow });
        const p = new T.Mesh(new T.PlaneGeometry(23.4, 5.4), m); p.rotation.x = Math.PI / 2; p.position.set(0, y, -0.8); g.add(p);
        if (o.list !== false) {
            const lm = mt(o.listCol || 0xf4efe2, 0.6);
            bx(g, 23.4, 0.16, 0.1, 0, y - 0.08, -3.45, lm); bx(g, 23.4, 0.05, 0.16, 0, y - 0.03, -3.42, lm);
        }
        if (o.beams) for (let x = -10; x <= 10.01; x += o.beams) bx(g, 0.2, 0.22, 5.2, x, y - 0.11, -0.9, wood(o.beamCol || 0x5a3a20, 0.7));
        if (o.pipes) {
            const pm = mt(0xd8d4c6, 0.5, 0.1), cl = iron();
            [[-3.1, 0.085], [-2.82, 0.06]].forEach(([z, r], i) => {
                cy(g, r, r, 23, 0, y - 0.2 - i * 0.03, z, pm, 10, 0, 0, Math.PI / 2);
                for (let x = -9; x <= 9; x += 3) bx(g, 0.05, 0.24, 0.05, x + i * 0.4, y - 0.12, z, cl);
            });
            [-6.5, 1.2, 7.4].forEach(x => { cy(g, 0.11, 0.11, 0.09, x, y - 0.2, -3.1, mt(0xa02a20, 0.5, 0.3), 10, 0, 0, Math.PI / 2); cy(g, 0.012, 0.012, 0.2, x, y - 0.33, -3.1, cl, 5); to(g, 0.07, 0.012, x, y - 0.43, -3.1, mt(0xa02a20, 0.5, 0.3), Math.PI / 2); });
        }
        put(g, 0, 0, 0, { soft: true });
        return g;
    }

    /** Taklampa i sladd. kind: kon | klot | trumma | ph | emalj | ror | glodlampa | krona */
    function pendant(x, z, top, len, kind = 'kon', col = 0xd9a23a, o = {}) {
        const g = new T.Group(), cord = mt(0x1b1b1b, 0.8), warm = o.light || 0xffe2a8, y = -len;
        if (kind !== 'ror') { cy(g, 0.012, 0.012, len, 0, -len / 2, 0, cord, 5); cy(g, 0.075, 0.06, 0.05, 0, -0.025, 0, cord, 10); }
        let glowSize = 1.5;
        if (kind === 'kon') {
            const s = new T.Mesh(new T.CylinderGeometry(0.07, 0.44, 0.36, 20, 1, true), mt(col, 0.5, 0.1, { side: T.DoubleSide })); s.position.y = y - 0.18; g.add(s);
            cy(g, 0.07, 0.07, 0.02, 0, y, 0, mt(col, 0.5, 0.1), 12); sp(g, 0.085, 0, y - 0.26, 0, lit(warm, 1.3));
        } else if (kind === 'klot') {
            cy(g, 0.06, 0.08, 0.09, 0, y - 0.04, 0, brass(), 10); sp(g, o.r || 0.3, 0, y - 0.08 - (o.r || 0.3), 0, lit(0xfff3d6, 0.75), 1, 1, 1, 18);
        } else if (kind === 'trumma') {
            const s = new T.Mesh(new T.CylinderGeometry(0.42, 0.46, 0.4, 22, 1, true), mt(col, 0.9, 0, { side: T.DoubleSide, emissive: col, emissiveIntensity: 0.45 })); s.position.y = y - 0.2; g.add(s);
            cy(g, 0.46, 0.46, 0.012, 0, y - 0.4, 0, lit(0xfff0cc, 0.7), 22); sp(g, 0.07, 0, y - 0.2, 0, lit(warm, 1.3));
        } else if (kind === 'ph') {
            const w = mt(col, 0.45, 0.05, { emissive: 0xffe9bd, emissiveIntensity: 0.3, side: T.DoubleSide });
            [[0.05, 0.46, 0.1, 0.05], [0.12, 0.33, 0.1, 0.17], [0.09, 0.21, 0.09, 0.28]].forEach(([a, b, h, dy]) => { const s = new T.Mesh(new T.CylinderGeometry(a, b, h, 22, 1, true), w); s.position.y = y - dy; g.add(s); });
            sp(g, 0.07, 0, y - 0.3, 0, lit(warm, 1.3));
        } else if (kind === 'emalj') {
            const s = new T.Mesh(new T.CylinderGeometry(0.08, 0.4, 0.2, 20, 1, true), mt(col, 0.35, 0.2, { side: T.DoubleSide })); s.position.y = y - 0.1; g.add(s);
            cy(g, 0.06, 0.08, 0.1, 0, y + 0.03, 0, mt(0xe8e4d8, 0.4), 10); sp(g, 0.075, 0, y - 0.19, 0, lit(warm, 1.4));
        } else if (kind === 'ror') {
            bx(g, 1.7, 0.07, 0.2, 0, -0.04, 0, mt(0xdcdcd4, 0.5, 0.2)); cy(g, 0.035, 0.035, 1.55, 0, -0.11, 0, lit(o.light || 0xeef4ff, 1.2), 8, 0, 0, Math.PI / 2);
            glowSize = 2.4;
        } else if (kind === 'krona') {
            cy(g, 0.05, 0.09, 0.22, 0, y - 0.05, 0, brass(), 10);
            for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; to(g, 0.2, 0.014, Math.cos(a) * 0.2, y - 0.16, Math.sin(a) * 0.2, brass(), Math.PI / 2, 0, -a, Math.PI); const lx = Math.cos(a) * 0.4, lz = Math.sin(a) * 0.4; cy(g, 0.03, 0.02, 0.07, lx, y - 0.13, lz, brass(), 8); const s = new T.Mesh(new T.CylinderGeometry(0.06, 0.12, 0.14, 10, 1, true), mt(0xf6ead0, 0.9, 0, { side: T.DoubleSide, emissive: 0xffdfa0, emissiveIntensity: 0.7 })); s.position.set(lx, y - 0.02, lz); g.add(s); }
        } else {
            cy(g, 0.035, 0.035, 0.09, 0, y + 0.02, 0, mt(0x2a2a2a, 0.6), 8); sp(g, 0.075, 0, y - 0.07, 0, lit(o.light || warm, 1.6)); glowSize = 1.1;
        }
        const sprite = window.SceneKit.glowSprite(o.light || warm, o.glowSize || glowSize, o.glow === undefined ? 0.3 : o.glow);
        sprite.position.set(0, kind === 'ror' ? -0.15 : y - 0.2, 0.05); sprite.userData.live = true; g.add(sprite);
        return put(g, x, z, 0, { soft: true, y: top });
    }

    function curtainMesh(w, h, col, o = {}) {
        const seg = Math.max(8, Math.round(w * 22)), geo = new T.PlaneGeometry(w, h, seg, 3), p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), yy = (p.getY(i) + h / 2) / h; p.setZ(i, Math.sin(x * (o.freq || 19) + (o.phase || 0)) * 0.03 * (0.55 + 0.45 * (1 - yy))); }
        geo.computeVertexNormals();
        const m = o.pattern
            ? (() => { const c = document.createElement('canvas'); c.width = 96; c.height = 96; o.pattern(c.getContext('2d'), 96, 96); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(w * 2.2)), Math.max(1, Math.round(h * 2.2))); return new T.MeshStandardMaterial({ map: t, roughness: 0.95, side: T.DoubleSide }); })()
            : (cache['cur' + col] || (cache['cur' + col] = new T.MeshStandardMaterial({ color: col, roughness: 0.95, side: T.DoubleSide, map: R.proceduralTextures.fabric })));
        return new T.Mesh(geo, m);
    }
    const PATTERN = {
        ruta: (a, b) => (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.globalAlpha = 0.55; g.fillRect(0, 0, w / 2, h); g.fillRect(0, 0, w, h / 2); g.globalAlpha = 1; },
        prick: (a, b) => (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; [[24, 24], [72, 72]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); }); },
        rand: (a, b) => (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.fillRect(0, 0, w * 0.22, h); g.fillRect(w * 0.5, 0, w * 0.1, h); },
        blad: (a, b) => (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; [[24, 30, 0.5], [70, 76, -0.6]].forEach(([x, y, r]) => { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.ellipse(0, 0, 9, 20, 0, 0, 7); g.fill(); g.restore(); }); }
    };

    function nightView(kind) {
        return (g, w, h) => {
            if (kind === 'frost') {
                const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5d7286'); gr.addColorStop(1, '#3d4c5c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
                g.fillStyle = 'rgba(255,255,255,0.07)'; for (let i = 0; i < 260; i++) g.fillRect(rnd() * w, rnd() * h, 3, 3);
                return;
            }
            const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1326'); gr.addColorStop(0.7, '#16243c'); gr.addColorStop(1, '#0c1420'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
            if (kind === 'stjarnor') { g.fillStyle = '#dfe8ff'; for (let i = 0; i < 46; i++) g.fillRect(rnd() * w, rnd() * h, rnd() < 0.2 ? 2 : 1, rnd() < 0.2 ? 2 : 1); g.fillStyle = '#f3ecd0'; g.beginPath(); g.arc(w * 0.72, h * 0.3, w * 0.07, 0, 7); g.fill(); g.fillStyle = '#0a1326'; g.beginPath(); g.arc(w * 0.75, h * 0.28, w * 0.062, 0, 7); g.fill(); return; }
            g.fillStyle = '#070c12'; g.beginPath(); g.moveTo(0, h * 0.62);
            for (let x = 0; x <= w; x += w / 9) g.lineTo(x, h * (0.52 + rnd() * 0.14)); g.lineTo(w, h); g.lineTo(0, h); g.fill();
            g.fillStyle = '#05080c'; [0.18, 0.8].forEach(fx => { g.beginPath(); g.moveTo(w * fx, h * 0.12); g.lineTo(w * (fx + 0.11), h * 0.7); g.lineTo(w * (fx - 0.11), h * 0.7); g.fill(); });
            if (kind !== 'skog') { g.fillStyle = '#0d1016'; g.fillRect(w * 0.42, h * 0.42, w * 0.3, h * 0.3); g.beginPath(); g.moveTo(w * 0.4, h * 0.43); g.lineTo(w * 0.57, h * 0.3); g.lineTo(w * 0.74, h * 0.43); g.fill(); g.fillStyle = '#e8b85a'; g.fillRect(w * 0.47, h * 0.5, w * 0.06, h * 0.08); g.fillRect(w * 0.6, h * 0.5, w * 0.06, h * 0.08); }
            const lg = g.createRadialGradient(w * 0.3, h * 0.36, 0, w * 0.3, h * 0.36, w * 0.2); lg.addColorStop(0, 'rgba(255,214,140,0.75)'); lg.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
            g.strokeStyle = 'rgba(190,210,235,0.3)'; g.lineWidth = 1; for (let i = 0; i < 46; i++) { const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 14); g.stroke(); }
        };
    }

    /**
     * Fönster i bakväggen. o.cur = gardinfärg, o.long = gardiner till golvet, o.kappa = kappans färg,
     * o.cafe = halvgardin, o.blind = persienn, o.plants = krukor på fönsterbrädan, o.view = utsikt.
     */
    function windowBack(x, yc, w, h, o = {}) {
        const g = new T.Group(), fr = mt(o.frame || 0xece7da, 0.5);
        paint(g, w, h, 0, 0, 0, nightView(o.view || 'tradgard'), { glow: true, res: 192 });
        bx(g, w + 0.16, 0.09, 0.1, 0, h / 2 + 0.045, 0.03, fr); bx(g, w + 0.16, 0.09, 0.1, 0, -h / 2 - 0.045, 0.03, fr);
        bx(g, 0.09, h, 0.1, -w / 2 - 0.045, 0, 0.03, fr); bx(g, 0.09, h, 0.1, w / 2 + 0.045, 0, 0.03, fr);
        const n = o.panes || Math.max(2, Math.round(w / 0.95));
        for (let i = 1; i < n; i++) bx(g, 0.06, h, 0.07, -w / 2 + i * w / n, 0, 0.03, fr);
        if (o.cross !== false && h > 1.3) bx(g, w, 0.05, 0.07, 0, h * 0.22, 0.03, fr);
        bx(g, w + 0.36, 0.05, 0.3, 0, -h / 2 - 0.1, 0.15, fr);
        if (o.blind) for (let y = h / 2 - 0.06; y > -h / 2 + (o.blind === true ? 0.1 : h * (1 - o.blind)); y -= 0.085) bx(g, w - 0.04, 0.012, 0.06, 0, y, 0.07, mt(0xe9e5d6, 0.5), 0.5);
        if (o.cur !== undefined) {
            const ch = o.long ? yc + h / 2 + 0.2 - 0.04 : h + 0.42, cyy = o.long ? (yc + h / 2 + 0.2) - ch / 2 - yc : -0.02, cw = Math.min(0.75, w * 0.3);
            [-1, 1].forEach(s => { const c = curtainMesh(cw, ch, o.cur, { phase: s, pattern: o.curPattern }); c.position.set(s * (w / 2 + 0.02 - cw * 0.18), cyy, 0.13); g.add(c); });
            cy(g, 0.022, 0.022, w + 0.9, 0, h / 2 + 0.2, 0.13, o.rod === 'tra' ? wood(0x6a4424) : brass(), 8, 0, 0, Math.PI / 2);
            [-1, 1].forEach(s => sp(g, 0.045, s * (w / 2 + 0.45), h / 2 + 0.2, 0.13, o.rod === 'tra' ? wood(0x6a4424) : brass(), 1, 1, 1, 8));
        }
        if (o.kappa !== undefined) { const k = curtainMesh(w + 0.5, 0.36, o.kappa, { freq: 26, pattern: o.kappaPattern }); k.position.set(0, h / 2 + 0.06, 0.16); g.add(k); }
        if (o.cafe !== undefined) { const k = curtainMesh(w, h * 0.42, o.cafe, { freq: 24, pattern: o.cafePattern }); k.position.set(0, -h * 0.29, 0.11); g.add(k); cy(g, 0.012, 0.012, w + 0.05, 0, -h * 0.08, 0.11, brass(), 6, 0, 0, Math.PI / 2); }
        (o.plants || []).forEach((k, i, all) => { const p = plant(k, 0.62, pick([0xb5553a, 0xe9e2d0, 0x3f6f8a])); p.position.set(-w / 2 + (i + 0.5) * w / all.length, -h / 2 - 0.075, 0.17); g.add(p); });
        return put(g, x, -3.45, 0, { soft: true, y: yc });
    }

    // ------------------------------------------------------------------
    // Mattor och tavlor
    // ------------------------------------------------------------------
    /** kind: rya | trasa | pers | rand | rund | skinn */
    function rug(x, z, w, d, kind, c = [0x9a3324, 0xd9a23a, 0x2d3d4f], ry = 0) {
        const g = new T.Group(), alpha = kind === 'rund' || kind === 'skinn';
        paint(g, w, d, 0, 0, 0, (q, cw, ch) => {
            const C = c.map(v => tone(v, 0.66));
            if (kind === 'trasa') {
                for (let y = 0; y < ch; y += 3) { q.fillStyle = tone(pick(c), 0.5 + rnd() * 0.3); q.fillRect(0, y, cw, 3); }
                q.fillStyle = 'rgba(255,255,255,0.07)'; for (let x2 = 0; x2 < cw; x2 += 5) q.fillRect(x2, 0, 1, ch);
            } else if (kind === 'pers') {
                q.fillStyle = C[0]; q.fillRect(0, 0, cw, ch); q.strokeStyle = C[1]; q.lineWidth = ch * 0.05; q.strokeRect(ch * 0.06, ch * 0.06, cw - ch * 0.12, ch - ch * 0.12);
                q.strokeStyle = C[2]; q.lineWidth = ch * 0.025; q.strokeRect(ch * 0.15, ch * 0.15, cw - ch * 0.3, ch - ch * 0.3);
                q.fillStyle = C[2]; q.beginPath(); q.ellipse(cw / 2, ch / 2, cw * 0.16, ch * 0.26, 0, 0, 7); q.fill(); q.fillStyle = C[1]; q.beginPath(); q.ellipse(cw / 2, ch / 2, cw * 0.09, ch * 0.15, 0, 0, 7); q.fill();
                q.fillStyle = C[1]; for (let i = 0; i < 26; i++) { const px = cw * (0.14 + 0.72 * rnd()), py = ch * (0.22 + 0.56 * rnd()); q.fillRect(px, py, 4, 4); }
            } else if (kind === 'rand') {
                const n = 9; for (let i = 0; i < n; i++) { q.fillStyle = C[i % C.length]; q.fillRect(i * cw / n, 0, cw / n + 1, ch); }
            } else if (kind === 'skinn') {
                q.clearRect(0, 0, cw, ch); q.fillStyle = C[0]; q.beginPath();
                for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, r = 0.36 + 0.09 * Math.sin(a * 4) + 0.05 * Math.sin(a * 7 + 1); const px = cw / 2 + Math.cos(a) * cw * r, py = ch / 2 + Math.sin(a) * ch * r; i ? q.lineTo(px, py) : q.moveTo(px, py); } q.fill();
                q.fillStyle = C[1]; q.globalAlpha = 0.6; for (let i = 0; i < 7; i++) { q.beginPath(); q.ellipse(cw * (0.3 + 0.4 * rnd()), ch * (0.3 + 0.4 * rnd()), cw * 0.08, ch * 0.1, rnd() * 3, 0, 7); q.fill(); } q.globalAlpha = 1;
            } else {
                if (alpha) q.clearRect(0, 0, cw, ch);
                const rings = 5;
                for (let i = 0; i < rings; i++) { q.fillStyle = C[i % C.length]; const f = 1 - i / rings; if (alpha) { q.beginPath(); q.ellipse(cw / 2, ch / 2, cw / 2 * f, ch / 2 * f, 0, 0, 7); q.fill(); } else q.fillRect(cw / 2 * (1 - f), ch / 2 * (1 - f), cw * f, ch * f); }
                for (let i = 0; i < 900; i++) { q.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.13)' : 'rgba(255,255,255,0.1)'; q.fillRect(rnd() * cw, rnd() * ch, 2, 4); }
            }
        }, { res: 256, alpha, rough: 1, rx: -Math.PI / 2 });
        return put(g, x, z, ry, { soft: true, y: 0.012 });
    }

    const PIC = {
        sjo(g, w, h) { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#9cc4de'); s.addColorStop(0.55, '#f1e3bd'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#4f6b56'; g.beginPath(); g.moveTo(0, h * 0.55); g.quadraticCurveTo(w * 0.3, h * 0.36, w * 0.6, h * 0.52); g.quadraticCurveTo(w * 0.8, h * 0.42, w, h * 0.5); g.lineTo(w, h * 0.62); g.lineTo(0, h * 0.62); g.fill(); g.fillStyle = '#5f8fae'; g.fillRect(0, h * 0.6, w, h * 0.4); g.fillStyle = '#e9e6dc'; [0.16, 0.22, 0.84].forEach(x => g.fillRect(w * x, h * 0.3, w * 0.022, h * 0.6)); g.fillStyle = '#4a7a3a'; [0.16, 0.22, 0.84].forEach(x => { g.beginPath(); g.ellipse(w * (x + 0.01), h * 0.26, w * 0.09, h * 0.17, 0, 0, 7); g.fill(); }); },
        alg(g, w, h) { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#f6c46a'); s.addColorStop(0.6, '#e2783a'); s.addColorStop(1, '#53301f'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#f9e9a8'; g.beginPath(); g.arc(w * 0.7, h * 0.42, h * 0.13, 0, 7); g.fill(); g.fillStyle = '#1e1610'; g.beginPath(); g.moveTo(0, h * 0.74); g.quadraticCurveTo(w * 0.5, h * 0.6, w, h * 0.76); g.lineTo(w, h); g.lineTo(0, h); g.fill(); for (let i = 0; i < 7; i++) { const x = w * (0.04 + i * 0.045 + (i > 3 ? 0.55 : 0)), t = h * (0.3 + rnd() * 0.18); g.beginPath(); g.moveTo(x, t); g.lineTo(x + w * 0.035, h * 0.78); g.lineTo(x - w * 0.035, h * 0.78); g.fill(); } const mx = w * 0.42, my = h * 0.56; g.fillRect(mx, my, w * 0.17, h * 0.1); g.fillRect(mx + w * 0.01, my + h * 0.08, w * 0.018, h * 0.14); g.fillRect(mx + w * 0.05, my + h * 0.08, w * 0.018, h * 0.13); g.fillRect(mx + w * 0.115, my + h * 0.08, w * 0.018, h * 0.14); g.fillRect(mx + w * 0.15, my + h * 0.08, w * 0.018, h * 0.13); g.beginPath(); g.moveTo(mx + w * 0.15, my); g.lineTo(mx + w * 0.22, my - h * 0.1); g.lineTo(mx + w * 0.27, my - h * 0.04); g.lineTo(mx + w * 0.24, my + h * 0.01); g.lineTo(mx + w * 0.17, my + h * 0.06); g.fill(); g.fillRect(mx + w * 0.17, my - h * 0.17, w * 0.09, h * 0.035); g.fillRect(mx + w * 0.18, my - h * 0.2, w * 0.012, h * 0.05); g.fillRect(mx + w * 0.215, my - h * 0.21, w * 0.012, h * 0.06); g.fillRect(mx + w * 0.245, my - h * 0.2, w * 0.012, h * 0.05); },
        fjall(g, w, h) { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#b7cfe6'); s.addColorStop(1, '#eef1ea'); g.fillStyle = s; g.fillRect(0, 0, w, h); [['#8d9db3', 0.3, 0.2], ['#6f8198', 0.62, 0.3], ['#56677c', 0.86, 0.44]].forEach(([c, px, py]) => { g.fillStyle = c; g.beginPath(); g.moveTo(w * (px - 0.42), h * 0.78); g.lineTo(w * px, h * py); g.lineTo(w * (px + 0.42), h * 0.78); g.fill(); g.fillStyle = '#f7f7f2'; g.beginPath(); g.moveTo(w * (px - 0.09), h * (py + 0.12)); g.lineTo(w * px, h * py); g.lineTo(w * (px + 0.09), h * (py + 0.12)); g.fill(); }); g.fillStyle = '#3d5a3c'; g.fillRect(0, h * 0.76, w, h * 0.24); g.fillStyle = '#a3302a'; g.fillRect(w * 0.14, h * 0.72, w * 0.1, h * 0.07); },
        hav(g, w, h) { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#dfe9ee'); s.addColorStop(0.5, '#a9c6d6'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#31607c'; g.fillRect(0, h * 0.55, w, h * 0.45); g.fillStyle = '#f4f1e6'; g.beginPath(); g.moveTo(w * 0.5, h * 0.18); g.lineTo(w * 0.66, h * 0.54); g.lineTo(w * 0.5, h * 0.54); g.fill(); g.beginPath(); g.moveTo(w * 0.47, h * 0.26); g.lineTo(w * 0.47, h * 0.54); g.lineTo(w * 0.36, h * 0.54); g.fill(); g.fillStyle = '#5a3a22'; g.fillRect(w * 0.33, h * 0.55, w * 0.36, h * 0.05); g.strokeStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 9; i++) { g.beginPath(); const y = h * (0.64 + i * 0.04); g.moveTo(w * rnd() * 0.6, y); g.lineTo(w * (0.3 + rnd() * 0.7), y); g.stroke(); } },
        blommor(g, w, h) { g.fillStyle = '#3d3528'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a8fa4'; g.beginPath(); g.moveTo(w * 0.4, h * 0.6); g.lineTo(w * 0.6, h * 0.6); g.lineTo(w * 0.56, h * 0.9); g.lineTo(w * 0.44, h * 0.9); g.fill(); ['#d94a3a', '#e9b23c', '#f1ead6', '#c96a9a', '#d94a3a', '#f1ead6', '#e9b23c'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(w * (0.3 + (i % 4) * 0.13), h * (0.26 + (i % 3) * 0.12), w * 0.085, 0, 7); g.fill(); }); g.fillStyle = '#4f7d3d'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(w * (0.28 + i * 0.09), h * 0.55, w * 0.05, h * 0.03, i, 0, 7); g.fill(); } },
        portratt(g, w, h) { g.fillStyle = '#d9c9a4'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a7350'; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.42, h * 0.45, 0, 0, 7); g.fill(); g.fillStyle = '#3b2d1e'; g.beginPath(); g.ellipse(w / 2, h * 0.95, w * 0.34, h * 0.36, 0, 0, 7); g.fill(); g.fillStyle = '#cdb58c'; g.beginPath(); g.ellipse(w / 2, h * 0.42, w * 0.15, h * 0.17, 0, 0, 7); g.fill(); g.fillStyle = '#3b2d1e'; g.beginPath(); g.ellipse(w / 2, h * 0.32, w * 0.16, h * 0.1, 0, 0, 7); g.fill(); },
        brollop(g, w, h) { g.fillStyle = '#cfc3a6'; g.fillRect(0, 0, w, h); g.fillStyle = '#9a8a6a'; g.fillRect(0, h * 0.72, w, h * 0.28); g.fillStyle = '#b5a888'; g.fillRect(w * 0.2, h * 0.08, w * 0.6, h * 0.64); g.fillStyle = '#2b2620'; g.fillRect(w * 0.29, h * 0.4, w * 0.17, h * 0.46); g.beginPath(); g.arc(w * 0.375, h * 0.33, w * 0.065, 0, 7); g.fill(); g.fillStyle = '#f4f0e4'; g.beginPath(); g.moveTo(w * 0.62, h * 0.4); g.lineTo(w * 0.76, h * 0.86); g.lineTo(w * 0.5, h * 0.86); g.fill(); g.fillStyle = '#d8c4a4'; g.beginPath(); g.arc(w * 0.62, h * 0.34, w * 0.06, 0, 7); g.fill(); g.fillStyle = '#f4f0e4'; g.beginPath(); g.arc(w * 0.635, h * 0.31, w * 0.07, 3.6, 6.6); g.fill(); },
        abstrakt(g, w, h) { g.fillStyle = '#e9dfc6'; g.fillRect(0, 0, w, h); [['#c8102e', 0.12, 0.14, 0.3, 0.42], ['#1d3f6e', 0.5, 0.1, 0.36, 0.26], ['#e2a52c', 0.44, 0.48, 0.2, 0.38], ['#26323a', 0.7, 0.44, 0.2, 0.46]].forEach(([c, x, y, ww, hh]) => { g.fillStyle = c; g.fillRect(w * x, h * y, w * ww, h * hh); }); g.strokeStyle = '#1a1a1a'; g.lineWidth = 3; g.beginPath(); g.arc(w * 0.28, h * 0.72, w * 0.12, 0, 7); g.stroke(); },
        fagel(g, w, h) { g.fillStyle = '#e8e2cc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a4126'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.05, h * 0.7); g.lineTo(w * 0.95, h * 0.58); g.stroke(); g.fillStyle = '#6f7f8f'; g.beginPath(); g.ellipse(w * 0.48, h * 0.48, w * 0.17, h * 0.13, -0.3, 0, 7); g.fill(); g.fillStyle = '#c9573a'; g.beginPath(); g.ellipse(w * 0.54, h * 0.52, w * 0.09, h * 0.08, -0.3, 0, 7); g.fill(); g.fillStyle = '#22262a'; g.beginPath(); g.arc(w * 0.63, h * 0.38, w * 0.06, 0, 7); g.fill(); g.fillStyle = '#4f7d3d'; [[0.2, 0.6], [0.78, 0.5], [0.86, 0.66]].forEach(([x, y]) => { g.beginPath(); g.ellipse(w * x, h * y, w * 0.05, h * 0.025, 0.5, 0, 7); g.fill(); }); },
        karta(g, w, h) { g.fillStyle = '#e4d8b4'; g.fillRect(0, 0, w, h); g.fillStyle = '#b7cf9a'; g.beginPath(); g.ellipse(w * 0.4, h * 0.45, w * 0.3, h * 0.3, 0.4, 0, 7); g.fill(); g.fillStyle = '#8fb5c9'; g.beginPath(); g.ellipse(w * 0.66, h * 0.62, w * 0.14, h * 0.1, -0.3, 0, 7); g.fill(); g.strokeStyle = '#7a6a4a'; g.lineWidth = 1; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(w * i / 5, 0); g.lineTo(w * i / 5, h); g.stroke(); g.beginPath(); g.moveTo(0, h * i / 5); g.lineTo(w, h * i / 5); g.stroke(); } g.fillStyle = '#b3261e'; [[0.3, 0.35], [0.46, 0.52], [0.36, 0.6], [0.56, 0.3]].forEach(([x, y]) => { g.fillRect(w * x - 4, h * y - 1, 9, 3); g.fillRect(w * x - 1, h * y - 4, 3, 9); }); },
        ritning(g, w, h) { g.fillStyle = '#1f4f86'; g.fillRect(0, 0, w, h); g.strokeStyle = '#dfeaf6'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.5, h * 0.1); g.lineTo(w * 0.57, h * 0.42); g.lineTo(w * 0.82, h * 0.8); g.lineTo(w * 0.56, h * 0.76); g.lineTo(w * 0.5, h * 0.86); g.lineTo(w * 0.44, h * 0.76); g.lineTo(w * 0.18, h * 0.8); g.lineTo(w * 0.43, h * 0.42); g.closePath(); g.stroke(); g.lineWidth = 1; g.strokeRect(w * 0.04, h * 0.05, w * 0.92, h * 0.9); g.strokeRect(w * 0.66, h * 0.84, w * 0.3, h * 0.11); g.beginPath(); g.moveTo(w * 0.18, h * 0.9); g.lineTo(w * 0.6, h * 0.9); g.moveTo(w * 0.9, h * 0.1); g.lineTo(w * 0.9, h * 0.8); g.stroke(); g.fillStyle = '#dfeaf6'; g.font = 'bold ' + Math.round(h * 0.06) + 'px monospace'; g.fillText('J 35X', w * 0.69, h * 0.92); },
        noter(g, w, h) { g.fillStyle = '#f3eedd'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a2a2a'; g.lineWidth = 1; for (let s = 0; s < 4; s++) for (let l = 0; l < 5; l++) { const y = h * (0.12 + s * 0.22) + l * h * 0.022; g.beginPath(); g.moveTo(w * 0.06, y); g.lineTo(w * 0.94, y); g.stroke(); } g.fillStyle = '#1a1a1a'; for (let i = 0; i < 30; i++) { const s = i % 4, x = w * (0.1 + rnd() * 0.8), y = h * (0.12 + s * 0.22) + rnd() * h * 0.09; g.beginPath(); g.ellipse(x, y, w * 0.016, h * 0.011, -0.4, 0, 7); g.fill(); g.fillRect(x + w * 0.012, y - h * 0.06, 1.5, h * 0.06); } },
        hast(g, w, h) { g.fillStyle = '#c9d6c0'; g.fillRect(0, 0, w, h); g.fillStyle = '#7d9a5c'; g.fillRect(0, h * 0.66, w, h * 0.34); g.fillStyle = '#6a4428'; g.beginPath(); g.ellipse(w * 0.48, h * 0.5, w * 0.2, h * 0.12, 0, 0, 7); g.fill(); [0.33, 0.39, 0.58, 0.64].forEach(x => g.fillRect(w * x, h * 0.54, w * 0.025, h * 0.22)); g.beginPath(); g.moveTo(w * 0.62, h * 0.46); g.lineTo(w * 0.74, h * 0.24); g.lineTo(w * 0.82, h * 0.3); g.lineTo(w * 0.7, h * 0.52); g.fill(); g.fillStyle = '#2e2018'; g.fillRect(w * 0.26, h * 0.44, w * 0.03, h * 0.2); }
    };
    /** Inramad tavla på bakväggen. o.frame = ramfärg, o.passe = passepartout, o.oval = oval ram */
    function picture(x, y, w, h, kind, o = {}) {
        const g = new T.Group(), fm = o.frame !== undefined ? mt(o.frame, 0.45, o.gilt ? 0.6 : 0.05) : wood(0x5c3a20, 0.5), t = 0.065;
        [[w + 2 * t, t, 0, h / 2 + t / 2], [w + 2 * t, t, 0, -h / 2 - t / 2], [t, h, -w / 2 - t / 2, 0], [t, h, w / 2 + t / 2, 0]].forEach(([a, b, px, py]) => bx(g, a, b, 0.08, px, py, 0.02, fm));
        if (o.passe) bx(g, w, h, 0.02, 0, 0, -0.02, mt(0xf2eee2, 0.9));
        const k = o.passe ? 0.74 : 1;
        paint(g, w * k, h * k, 0, 0, 0.03, PIC[kind] || PIC.sjo, { res: o.res || 160 });
        return hang(g, x, y, o);
    }

    // ------------------------------------------------------------------
    // Krukväxter, böcker, hyllor
    // ------------------------------------------------------------------
    function plant(kind = 'monstera', s = 1, potCol = 0xb5553a) {
        const g = new T.Group(), pot = mt(potCol, 0.8), l1 = mt(0x2f6b34, 0.75), l2 = mt(0x3f8442, 0.75);
        cy(g, 0.2 * s, 0.14 * s, 0.3 * s, 0, 0.15 * s, 0, pot, 12); cy(g, 0.215 * s, 0.2 * s, 0.05 * s, 0, 0.3 * s, 0, pot, 12);
        cy(g, 0.18 * s, 0.18 * s, 0.02, 0, 0.32 * s, 0, mt(0x33261a, 1), 12);
        if (kind === 'svarmor') {
            for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, h = (0.55 + rnd() * 0.5) * s, b = co(g, 0.06 * s, h, Math.cos(a) * 0.07 * s, 0.32 * s + h / 2, Math.sin(a) * 0.07 * s, i % 3 ? l1 : mt(0x8a9a3a, 0.75), 4, Math.sin(a) * 0.13, a, -Math.cos(a) * 0.13); b.scale.z = 0.3; }
        } else if (kind === 'fikus') {
            cy(g, 0.025 * s, 0.035 * s, 0.95 * s, 0, 0.78 * s, 0, mt(0x5a4630, 0.9), 6);
            for (let i = 0; i < 22; i++) { const a = rnd() * 6.283, r = rnd() * 0.36 * s, y = (1.0 + rnd() * 0.72) * s; const l = sp(g, 0.13 * s, Math.cos(a) * r, y, Math.sin(a) * r, i % 2 ? l1 : l2, 1, 0.16, 0.6, 7); l.rotation.set(rnd() - 0.5, a, rnd() - 0.5); }
        } else if (kind === 'pelargon') {
            for (let i = 0; i < 12; i++) { const a = rnd() * 6.283, r = rnd() * 0.17 * s; sp(g, 0.085 * s, Math.cos(a) * r, (0.42 + rnd() * 0.16) * s, Math.sin(a) * r, i % 2 ? l1 : l2, 1, 0.6, 1, 7); }
            for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; sp(g, 0.06 * s, Math.cos(a) * 0.1 * s, (0.64 + rnd() * 0.1) * s, Math.sin(a) * 0.1 * s, mt(pick([0xc8263a, 0xe2566a, 0xd8404a]), 0.7), 1, 0.8, 1, 7); }
        } else if (kind === 'ormbunke') {
            for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + rnd() * 0.3, len = (0.34 + rnd() * 0.22) * s; const l = sp(g, len, Math.cos(a) * len * 0.75, 0.36 * s + len * 0.32, Math.sin(a) * len * 0.75, i % 2 ? l1 : l2, 1, 0.05, 0.2, 7); l.rotation.set(0, -a, 0.5); }
        } else {
            for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + rnd() * 0.4, r = (0.2 + rnd() * 0.26) * s, y = (0.6 + rnd() * 0.75) * s; cy(g, 0.012, 0.012, y - 0.3 * s, Math.cos(a) * r * 0.5, 0.3 * s + (y - 0.3 * s) / 2, Math.sin(a) * r * 0.5, l1, 5, Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32); const l = sp(g, 0.21 * s, Math.cos(a) * r, y, Math.sin(a) * r, i % 2 ? l1 : l2, 1, 0.07, 0.78, 8); l.rotation.set(Math.sin(a) * 0.5, -a, -0.35); }
        }
        return g;
    }
    /** Piedestal med kruka */
    function plantStand(kind, h = 0.8, s = 0.9, col = 0x6a4424) {
        const g = new T.Group(), w = wood(col);
        cy(g, 0.2, 0.2, 0.03, 0, h, 0, w, 12); [0, 2.1, 4.2].forEach(a => cy(g, 0.018, 0.022, h, Math.cos(a) * 0.14, h / 2, Math.sin(a) * 0.14, w, 6, Math.sin(a) * 0.1, 0, -Math.cos(a) * 0.1));
        const p = plant(kind, s, pick([0xb5553a, 0xe9e2d0, 0x3f6f8a])); p.position.y = h + 0.015; g.add(p);
        return g;
    }

    const BOOKS = [0x7a2a22, 0x1f3f5c, 0x2f5a3a, 0xb9892e, 0x4a2f55, 0x8c5a2a, 0xd8cfb4, 0x222a30, 0x9a3a2a, 0x3f6f7a];
    /**
     * Fyll ett hyllplan. kind: b böcker, m blandat (böcker + prydnader), p pärmar, l LP-skivor,
     * j syltburkar, k kartonger, f färgburkar, e tomt.
     */
    function row(g, x0, x1, y, z, maxH, kind = 'b') {
        let x = x0;
        if (kind === 'e') return;
        while (x < x1 - 0.05) {
            if (kind === 'l') { const w = 0.014 + rnd() * 0.006; bx(g, w, Math.min(maxH, 0.46), 0.44, x + w / 2, y + Math.min(maxH, 0.46) / 2, z - 0.06, mt(pick(BOOKS.concat([0xe9e2d0, 0xc8402e, 0x2a8a8a])), 0.6), 0, 0, (rnd() - 0.5) * 0.05); x += w + 0.004; if (rnd() < 0.04) x += 0.12; continue; }
            if (kind === 'p') { const w = 0.1; bx(g, w, Math.min(maxH, 0.42), 0.3, x + w / 2, y + Math.min(maxH, 0.42) / 2, z - 0.02, mt(pick([0x2b2b2b, 0x39424a, 0x6a2a22, 0x2f4a3a]), 0.7)); bx(g, 0.06, 0.09, 0.07, x + w / 2, y + 0.26, z + 0.125, mt(0xf1ead6, 0.9)); x += w + 0.012; if (rnd() < 0.12) x += 0.1; continue; }
            if (kind === 'j') { const r = 0.065 + rnd() * 0.02, h = 0.16 + rnd() * 0.07; if (x + r * 2 > x1) break; cy(g, r, r, h, x + r, y + h / 2, z, mt(pick([0x8a1f2a, 0xb3401e, 0xd9a23a, 0x5a1f3a, 0x6a7a2a]), 0.25, 0.1), 10); cy(g, r * 1.05, r * 1.05, 0.03, x + r, y + h + 0.012, z, mt(pick([0xe9e2d0, 0xc8402e, 0xd9c23a]), 0.8), 10); x += r * 2 + 0.03; continue; }
            if (kind === 'f') { const r = 0.07 + rnd() * 0.03, h = 0.13 + rnd() * 0.1; if (x + r * 2 > x1) break; const tin = mt(pick([0xc9c9c4, 0x9aa6a8, 0xb8b29a]), 0.35, 0.6); cy(g, r, r, h * 0.22, x + r, y + h * 0.11, z, tin, 10); cy(g, r, r, h * 0.56, x + r, y + h * 0.5, z, mt(pick([0xc8102e, 0x1d5f8e, 0xe2a52c, 0x2f7a3a, 0xf1ead6]), 0.8), 10); cy(g, r, r, h * 0.22, x + r, y + h * 0.89, z, tin, 10); x += r * 2 + 0.035; continue; }
            if (kind === 'k') { const w = 0.3 + rnd() * 0.3, h = Math.min(maxH, 0.16 + rnd() * 0.2); if (x + w > x1) break; bx(g, w, h, 0.3, x + w / 2, y + h / 2, z, mt(pick([0xb58a52, 0xa67c48, 0xc49a62, 0x8a9aa0, 0xb3402e]), 0.9)); x += w + 0.03; continue; }
            if (kind === 'm' && rnd() < 0.2) {
                const t = rnd(), cx = x + 0.12;
                if (cx + 0.12 > x1) break;
                if (t < 0.3) { cy(g, 0.05, 0.07, 0.2, cx, y + 0.1, z, mt(pick([0x3f6f8a, 0xd9a23a, 0xe9e2d0, 0x8a2a22]), 0.3), 10); sp(g, 0.06, cx, y + 0.22, z, mt(pick([0x3f6f8a, 0xd9a23a, 0xe9e2d0]), 0.3), 1, 1, 1, 8); }
                else if (t < 0.55) { bx(g, 0.16, 0.2, 0.02, cx, y + 0.1, z, wood(0x4a2e16), -0.15); bx(g, 0.12, 0.16, 0.02, cx, y + 0.105, z + 0.035, mt(0xcfc3a6, 0.8), -0.15); }
                else if (t < 0.8) { sp(g, 0.085, cx, y + 0.085, z, mt(pick([0xe9e2d0, 0x7a2a22, 0x2f5a3a]), 0.35), 1, 1, 1, 10); }
                else { cy(g, 0.07, 0.05, 0.1, cx, y + 0.05, z, brass(), 8); cy(g, 0.012, 0.012, 0.16, cx, y + 0.18, z, mt(0xf1ead6, 0.8), 6); }
                x += 0.26; continue;
            }
            const w = 0.045 + rnd() * 0.05, h = Math.min(maxH, 0.34) * (0.72 + rnd() * 0.28), lean = rnd() < 0.06 ? 0.22 : 0;
            if (x + w > x1) break;
            bx(g, w, h, 0.2 + rnd() * 0.04, x + w / 2 + lean * h * 0.3, y + h / 2, z, mt(pick(BOOKS), 0.75), 0, 0, -lean);
            x += w + 0.004 + lean * h * 0.6; if (kind === 'm' && rnd() < 0.07) x += 0.1;
        }
    }
    /** Bokhylla. o.fill = en bokstav per hyllplan nedifrån (se row), o.back = ryggens material */
    function bookcase(w, h, d, rows, wm, o = {}) {
        const g = new T.Group(), t = 0.05;
        bx(g, t, h, d, -w / 2 + t / 2, h / 2, 0, wm); bx(g, t, h, d, w / 2 - t / 2, h / 2, 0, wm);
        bx(g, w, t, d, 0, h - t / 2, 0, wm); bx(g, w, 0.1, d, 0, 0.05, 0, wm); bx(g, w - 0.02, h - 0.02, 0.02, 0, h / 2, -d / 2 + 0.01, o.back || wm);
        const step = (h - 0.1 - t) / rows, fill = o.fill || 'b'.repeat(rows);
        for (let i = 0; i < rows; i++) {
            const y = 0.1 + i * step;
            if (i) bx(g, w - 2 * t, 0.035, d - 0.03, 0, y, 0.01, wm);
            row(g, -w / 2 + t + 0.02, w / 2 - t - 0.02, y + (i ? 0.018 : 0), d / 2 - 0.15, step - 0.09, fill[i] || 'b');
        }
        return g;
    }
    /** Vägghylla på konsoler */
    function wallShelf(w, d = 0.26, kind = 'm', wm) {
        const g = new T.Group(); wm = wm || wood(0x8a481c);
        bx(g, w, 0.04, d, 0, 0, d / 2, wm); [-w / 2 + 0.15, w / 2 - 0.15].forEach(x => bx(g, 0.03, 0.18, d * 0.8, x, -0.1, d * 0.4, iron(), 0.5));
        row(g, -w / 2 + 0.04, w / 2 - 0.04, 0.02, d / 2, 0.32, kind);
        return g;
    }

    // ------------------------------------------------------------------
    // Sittmöbler och bord
    // ------------------------------------------------------------------
    function armchair(col = 0x6a7a4a, wcol = 0x7c441e, o = {}) {
        const g = new T.Group(), f = cloth(col), w = wood(wcol);
        bx(g, 0.8, 0.2, 0.74, 0, 0.47, 0.02, f); bx(g, 0.78, 0.74, 0.16, 0, 0.97, -0.3, f, -0.2);
        [-0.44, 0.44].forEach(x => { bx(g, 0.075, 0.05, 0.82, x, 0.7, 0, w); cy(g, 0.03, 0.022, 0.7, x, 0.35, 0.34, w, 7, 0.12); cy(g, 0.03, 0.022, 0.72, x, 0.36, -0.33, w, 7, -0.14); });
        if (o.pillow !== undefined) bx(g, 0.4, 0.34, 0.12, 0.05, 0.75, -0.16, cloth(o.pillow), -0.3, 0, 0.15);
        if (o.plad !== undefined) { bx(g, 0.5, 0.05, 0.6, -0.12, 0.6, 0.05, cloth(o.plad)); bx(g, 0.5, 0.36, 0.05, -0.12, 0.42, 0.37, cloth(o.plad)); }
        return g;
    }
    function sofa(w = 2.2, col = 0x8a3f2a, wcol = 0x7c441e) {
        const g = new T.Group(), f = cloth(col), wm = wood(wcol), n = Math.max(2, Math.round(w / 0.8));
        bx(g, w, 0.2, 0.78, 0, 0.46, 0, f);
        for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n; bx(g, w / n - 0.04, 0.6, 0.17, x, 0.86, -0.29, f, -0.15); bx(g, w / n - 0.05, 0.1, 0.62, x, 0.6, 0.04, f); }
        [-1, 1].forEach(s => { bx(g, 0.09, 0.06, 0.84, s * (w / 2 + 0.03), 0.7, 0, wm); cy(g, 0.03, 0.022, 0.68, s * (w / 2 + 0.02), 0.34, 0.34, wm, 7, 0.1); cy(g, 0.03, 0.022, 0.7, s * (w / 2 + 0.02), 0.35, -0.34, wm, 7, -0.12); });
        return g;
    }
    function diningChair(wm, seat = 0x2f5a4a) {
        const g = new T.Group();
        bx(g, 0.48, 0.06, 0.46, 0, 0.6, 0, cloth(seat));
        [[-0.2, 0.19], [0.2, 0.19]].forEach(([x, z]) => cy(g, 0.022, 0.016, 0.58, x, 0.29, z, wm, 6));
        [-0.2, 0.2].forEach(x => cy(g, 0.022, 0.018, 1.32, x, 0.66, -0.21, wm, 6, -0.06));
        bx(g, 0.46, 0.2, 0.03, 0, 1.2, -0.25, wm, -0.06); bx(g, 0.44, 0.05, 0.025, 0, 0.95, -0.235, wm);
        return g;
    }
    function pinnstol(col = 0x2a2a2a) {
        const g = new T.Group(), m = mt(col, 0.5);
        cy(g, 0.25, 0.24, 0.05, 0, 0.6, 0, m, 14);
        [0.8, 2.35, 3.95, 5.5].forEach(a => cy(g, 0.022, 0.018, 0.6, Math.cos(a) * 0.2, 0.3, Math.sin(a) * 0.2, m, 6, Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12));
        for (let i = 0; i < 6; i++) { const a = Math.PI + 0.5 + i / 5 * (Math.PI - 1); cy(g, 0.011, 0.011, 0.62, Math.cos(a) * 0.22, 0.92, -Math.abs(Math.sin(a)) * 0.2 - 0.02, m, 5); }
        to(g, 0.23, 0.02, 0, 1.23, -0.05, m, Math.PI / 2, 0, 0, Math.PI).rotation.set(-Math.PI / 2 - 0.15, 0, 0);
        return g;
    }
    function stool(r = 0.24, h = 0.55, col = 0x7a2a22, o = {}) {
        const g = new T.Group(), w = o.metal ? chrome() : wood(0x6a4424);
        cy(g, r, r, 0.1, 0, h - 0.05, 0, cloth(col), 14);
        if (o.metal) { cy(g, 0.03, 0.03, h - 0.1, 0, (h - 0.1) / 2, 0, w, 8); cy(g, r * 0.95, r * 0.95, 0.03, 0, 0.015, 0, w, 14); to(g, r * 0.8, 0.014, 0, h * 0.4, 0, w, Math.PI / 2); }
        else [0, 2.1, 4.2].forEach(a => cy(g, 0.022, 0.016, h - 0.1, Math.cos(a) * r * 0.75, (h - 0.1) / 2, Math.sin(a) * r * 0.75, w, 6, Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14));
        return g;
    }
    function tableRect(w, d, h, wm, o = {}) {
        const g = new T.Group();
        bx(g, w, 0.06, d, 0, h - 0.03, 0, wm); bx(g, w - 0.3, 0.1, d - 0.3, 0, h - 0.1, 0, wm);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cy(g, 0.04, 0.026, h - 0.06, a * (w / 2 - 0.14), (h - 0.06) / 2, b * (d / 2 - 0.12), wm, 7, -b * 0.05, 0, a * 0.05));
        if (o.cloth !== undefined) {
            const cm = cloth(o.cloth, 0.95);
            bx(g, w + 0.06, 0.014, d + 0.06, 0, h + 0.007, 0, cm);
            [-1, 1].forEach(s => bx(g, w + 0.06, o.drop || 0.24, 0.012, 0, h - (o.drop || 0.24) / 2 + 0.01, s * (d / 2 + 0.03), cm));
            [-1, 1].forEach(s => bx(g, 0.012, o.drop || 0.24, d + 0.06, s * (w / 2 + 0.03), h - (o.drop || 0.24) / 2 + 0.01, 0, cm));
        }
        return g;
    }
    function tableRound(r, h, wm, o = {}) {
        const g = new T.Group();
        cy(g, r, r, 0.045, 0, h - 0.022, 0, wm, 22);
        if (o.legs) [0.5, 2.6, 4.7].forEach(a => cy(g, 0.028, 0.02, h - 0.04, Math.cos(a) * r * 0.6, (h - 0.04) / 2, Math.sin(a) * r * 0.6, wm, 6, Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16));
        else { cy(g, 0.05, 0.06, h - 0.07, 0, h / 2, 0, wm, 8); cy(g, r * 0.55, r * 0.6, 0.04, 0, 0.02, 0, wm, 14); }
        if (o.cloth !== undefined) cy(g, r + 0.02, r + 0.1, 0.12, 0, h - 0.05, 0, cloth(o.cloth, 0.95), 22);
        return g;
    }

    // ------------------------------------------------------------------
    // Förvaring, speglar, klockor, lampor
    // ------------------------------------------------------------------
    function wardrobe(w, h, d, n, wm, o = {}) {
        const g = new T.Group(), dark = mt(0x1a120c, 0.9), bh = h - 0.12;
        bx(g, w - 0.04, bh - 0.04, d - 0.08, 0, 0.12 + bh / 2, -0.01, dark); bx(g, w - 0.1, 0.12, d - 0.1, 0, 0.06, 0, dark);
        [-1, 1].forEach(s => bx(g, 0.035, bh, d, s * (w / 2 - 0.0175), 0.12 + bh / 2, 0, wm)); bx(g, w, 0.035, d, 0, 0.12 + 0.0175, 0, wm);
        bx(g, w + 0.06, 0.05, d + 0.04, 0, h + 0.025, 0, wm);
        for (let i = 0; i < n; i++) bx(g, (w - 0.07) / n - 0.016, bh - 0.06, 0.04, -w / 2 + 0.035 + (i + 0.5) * (w - 0.07) / n, 0.12 + bh / 2, d / 2 - 0.02, wm);
        for (let i = 0; i < n; i++) { const x = -w / 2 + (i + (i % 2 ? 0.14 : 0.86)) * w / n; if (o.handles === 'bar') bx(g, 0.025, 0.3, 0.03, x, h * 0.5, d / 2 + 0.02, brass()); else sp(g, 0.03, x, h * 0.5, d / 2 + 0.025, brass(), 1, 1, 1, 8); }
        if (o.vent) for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) bx(g, w / n * 0.5, 0.02, 0.07, -w / 2 + (i + 0.5) * w / n, h - 0.3 - k * 0.07, d / 2, dark);
        return g;
    }
    function dresser(w, h, d, n, wm, o = {}) {
        const g = new T.Group(), leg = 0.16, bh = h - leg;
        bx(g, w, bh, d, 0, leg + bh / 2, 0, wm); bx(g, w + 0.05, 0.04, d + 0.04, 0, h + 0.02, 0, wm);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cy(g, 0.03, 0.02, leg, a * (w / 2 - 0.08), leg / 2, b * (d / 2 - 0.07), wm, 6));
        for (let i = 0; i < n; i++) { const y = leg + (i + 0.5) * bh / n; bx(g, w - 0.08, bh / n - 0.04, 0.07, 0, y, d / 2, wm); [-0.28, 0.28].forEach(k => sp(g, 0.026, k * w, y, d / 2 + 0.05, o.knob ? mt(o.knob, 0.4) : brass(), 1, 1, 1, 8)); }
        return g;
    }
    function mirror(w, h, o = {}) {
        const g = new T.Group(), fm = o.frame !== undefined ? mt(o.frame, 0.4, o.gilt ? 0.6 : 0.05) : wood(0x5c3a20), gl = mt(0xa9c2cf, 0.12, 0.25, { emissive: 0x33444e, emissiveIntensity: 0.5 });
        if (o.round) { cy(g, w / 2 + 0.06, w / 2 + 0.06, 0.04, 0, 0, 0, fm, 26, Math.PI / 2); cy(g, w / 2, w / 2, 0.1, 0, 0, 0.004, gl, 26, Math.PI / 2); }
        else { const t = 0.06; bx(g, w, h, 0.03, 0, 0, 0, gl); [[w + 2 * t, t, 0, h / 2 + t / 2], [w + 2 * t, t, 0, -h / 2 - t / 2], [t, h, -w / 2 - t / 2, 0], [t, h, w / 2 + t / 2, 0]].forEach(([a, b, px, py]) => bx(g, a, b, 0.07, px, py, 0.01, fm)); }
        return g;
    }
    function moraClock(col = 0x9fb1a4) {
        const g = new T.Group(), m = mt(col, 0.55), tr = mt(0xe8dcb8, 0.5);
        bx(g, 0.62, 0.5, 0.36, 0, 0.25, 0, m); bx(g, 0.66, 0.05, 0.4, 0, 0.52, 0, tr);
        cy(g, 0.17, 0.25, 1.35, 0, 1.2, 0, m, 12); sp(g, 0.25, 0, 1.25, 0, m, 1, 1.15, 0.62, 14);
        cy(g, 0.16, 0.2, 0.16, 0, 1.94, 0, m, 12); cy(g, 0.36, 0.36, 0.34, 0, 2.36, 0, m, 22, Math.PI / 2);
        paint(g, 0.56, 0.56, 0, 2.36, 0.205, (q, w, h) => { q.fillStyle = '#f4eeda'; q.beginPath(); q.arc(w / 2, h / 2, w / 2, 0, 7); q.fill(); q.strokeStyle = '#2a2018'; q.lineWidth = 3; q.beginPath(); q.arc(w / 2, h / 2, w * 0.45, 0, 7); q.stroke(); q.fillStyle = '#2a2018'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; q.fillRect(w / 2 + Math.cos(a) * w * 0.37 - 2, h / 2 + Math.sin(a) * h * 0.37 - 2, 5, 5); } q.lineWidth = 4; q.beginPath(); q.moveTo(w / 2, h / 2); q.lineTo(w * 0.5, h * 0.2); q.moveTo(w / 2, h / 2); q.lineTo(w * 0.7, h * 0.6); q.stroke(); }, { res: 96, alpha: true });
        sp(g, 0.1, 0, 2.78, 0, tr, 1.6, 0.7, 0.7, 10); cy(g, 0.1, 0.1, 0.04, 0, 1.28, 0.16, mt(0x1a120c, 0.4), 14, Math.PI / 2); cy(g, 0.05, 0.05, 0.04, 0, 1.25, 0.2, brass(), 12, Math.PI / 2);
        return g;
    }
    function floorLamp(col = 0xe9dfc4, o = {}) {
        const g = new T.Group(), b = o.metal === 'svart' ? iron() : brass(), h = o.h || 2.3;
        cy(g, 0.2, 0.22, 0.04, 0, 0.02, 0, b, 16); cy(g, 0.018, 0.018, h - 0.3, 0, (h - 0.3) / 2, 0, b, 7);
        const s = new T.Mesh(new T.CylinderGeometry(0.2, 0.34, 0.42, 20, 1, true), mt(col, 0.9, 0, { side: T.DoubleSide, emissive: 0xffd89a, emissiveIntensity: 0.55 })); s.position.y = h - 0.2; g.add(s);
        const sprite = window.SceneKit.glowSprite(0xffd89a, 1.5, 0.28); sprite.position.set(0, h - 0.2, 0.1); sprite.userData.live = true; g.add(sprite);
        return g;
    }
    function tableLamp(col = 0x3f6f8a, shadeCol = 0xf1e6c8, s = 1) {
        const g = new T.Group();
        sp(g, 0.11 * s, 0, 0.12 * s, 0, mt(col, 0.3), 1, 1.15, 1, 12); cy(g, 0.015, 0.015, 0.16 * s, 0, 0.3 * s, 0, brass(), 6);
        const sh = new T.Mesh(new T.CylinderGeometry(0.12 * s, 0.2 * s, 0.24 * s, 16, 1, true), mt(shadeCol, 0.9, 0, { side: T.DoubleSide, emissive: 0xffd89a, emissiveIntensity: 0.6 })); sh.position.y = 0.46 * s; g.add(sh);
        const sprite = window.SceneKit.glowSprite(0xffd89a, 1.0 * s, 0.26); sprite.position.set(0, 0.46 * s, 0.1); sprite.userData.live = true; g.add(sprite);
        return g;
    }
    function deskLamp(col = 0x2a2a2a) {
        const g = new T.Group(), m = mt(col, 0.4, 0.4);
        cy(g, 0.1, 0.11, 0.03, 0, 0.015, 0, m, 12); cy(g, 0.012, 0.012, 0.42, 0.07, 0.22, 0, m, 5, 0, 0, -0.35); cy(g, 0.012, 0.012, 0.42, 0.06, 0.58, 0, m, 5, 0, 0, 0.42);
        const s = new T.Mesh(new T.CylinderGeometry(0.04, 0.13, 0.17, 14, 1, true), mt(col, 0.4, 0.4, { side: T.DoubleSide })); s.position.set(-0.08, 0.74, 0); s.rotation.z = -0.5; g.add(s);
        sp(g, 0.045, -0.1, 0.71, 0, lit(0xffe2a8, 1.4), 1, 1, 1, 8);
        return g;
    }
    function radiator(w = 1.4, h = 0.8) {
        const g = new T.Group(), m = mt(0xe9e6dc, 0.45, 0.2), n = Math.round(w / 0.1);
        for (let i = 0; i < n; i++) bx(g, 0.07, h, 0.16, -w / 2 + (i + 0.5) * w / n, 0.2 + h / 2, 0, m);
        cy(g, 0.025, 0.025, w + 0.2, 0, 0.26, 0, m, 6, 0, 0, Math.PI / 2); cy(g, 0.025, 0.025, 0.3, w / 2 + 0.1, 0.13, 0, m, 6); sp(g, 0.05, w / 2 + 0.1, 0.3, 0, brass(), 1, 1, 1, 8);
        return g;
    }

    window.Mobelkit = {
        get R() { return R; }, rnd: () => rnd(), pick, begin, end, put, hang, spot, move,
        mt, wood, cloth, lit, brass, chrome, iron, glass, bx, cy, sp, co, to, flat, paint, hex, tone,
        ceiling, pendant, curtainMesh, PATTERN, windowBack, rug, PIC, picture,
        plant, plantStand, row, bookcase, wallShelf,
        armchair, sofa, diningChair, pinnstol, stool, tableRect, tableRound,
        wardrobe, dresser, mirror, moraClock, floorLamp, tableLamp, deskLamp, radiator
    };
})();
