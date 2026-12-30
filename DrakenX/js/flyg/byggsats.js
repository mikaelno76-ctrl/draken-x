/**
 * ============================================================================
 * DRAKEN X — BYGGSATS FÖR FLYGMILJÖERNA (byggsats.js)
 *
 * Städer, vatten, himmel och berg som ska ses från luften. Exponeras som
 * window.FlygKit. Allt slås ihop till få, stora modeller så att en hel stad
 * ritas på en handfull anrop och hinner med även på en telefon.
 * ============================================================================
 */
(function () {
    'use strict';
    const T = THREE, K = window.SceneKit;
    const lin = (hex) => { const c = new T.Color(hex); return [c.r, c.g, c.b]; };

    /** Slump med frö: staden ser likadan ut varje gång. */
    function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function noise2(seed) {
        const h = (x, y) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ seed; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
        return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1); return (a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv) * 2 - 1; };
    }

    // ------------------------------------------------------------------
    // Geometribyggare
    // ------------------------------------------------------------------
    class Geo {
        constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
        tri(a, b, c, ua, ub, uc, col) {
            const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
            let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
            this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
            for (let i = 0; i < 3; i++) { this.n.push(nx, ny, nz); this.c.push(col[0], col[1], col[2]); }
            this.u.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
        }
        quad(a, b, c, d, uw, uh, col, u0 = 0, v0 = 0) { this.tri(a, b, c, [u0, v0], [u0 + uw, v0], [u0 + uw, v0 + uh], col); this.tri(a, c, d, [u0, v0], [u0 + uw, v0 + uh], [u0, v0 + uh], col); }
        build(material, opt = {}) {
            const g = new T.BufferGeometry();
            g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
            g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
            g.computeBoundingSphere();
            const m = new T.Mesh(g, material); m.castShadow = opt.cast !== false; m.receiveShadow = true; m.userData.noContact = true;
            this.p = this.n = this.u = this.c = null;
            return m;
        }
    }

    // ------------------------------------------------------------------
    // Texturer
    // ------------------------------------------------------------------
    const cache = {};
    const tex = (key, w, h, draw, srgb = true) => cache[key] || (cache[key] = (() => {
        const t = K.canvasTexture(w, h, draw); t.wrapS = t.wrapT = T.RepeatWrapping; if (!srgb) t.encoding = T.LinearEncoding;
        const R = window.Renderer; if (R.renderer) t.anisotropy = Math.min(8, R.renderer.capabilities.getMaxAnisotropy()); return t;
    })());
    /** Fasad: 4 fönsteraxlar x 4 våningar. En ruta är 11 x 13 meter. */
    const FU = 11, FV = 13;
    function facadeTex(kind) {
        return tex('fasad_' + kind, 512, 512, (g, w, h) => {
            const r = rng(7), brick = kind === 'tegel';
            g.fillStyle = brick ? '#e6d8cf' : '#f6f2ea'; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 2600; i++) { const v = r() < 0.5 ? 0 : 255; g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.045)'; g.fillRect(r() * w, r() * h, brick ? 9 : 14, brick ? 2 : 9); }
            const cw = w / 4, ch = h / 4;
            for (let y = 0; y < 4; y++) {
                g.fillStyle = 'rgba(60,45,30,0.13)'; g.fillRect(0, y * ch + ch - 7, w, 4); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(0, y * ch + ch - 10, w, 3);
                for (let x = 0; x < 4; x++) {
                    const X = x * cw + cw * 0.27, Y = y * ch + ch * 0.2, W = cw * 0.46, H = ch * 0.58;
                    g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(X - 6, Y - 6, W + 12, H + 12); g.fillStyle = 'rgba(40,30,22,0.3)'; g.fillRect(X - 6, Y + H + 6, W + 12, 3);
                    const gr = g.createLinearGradient(X, Y, X + W, Y + H); gr.addColorStop(0, '#5c7487'); gr.addColorStop(0.5, '#26333f'); gr.addColorStop(1, '#1b242d'); g.fillStyle = gr; g.fillRect(X, Y, W, H);
                    g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(X + W / 2 - 2, Y, 4, H); g.fillRect(X, Y + H * 0.36, W, 4);
                }
            }
        });
    }
    function litTex(share, seed = 3) {
        return tex('ljus_' + share + seed, 512, 512, (g, w, h) => {
            const r = rng(seed); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const cw = w / 4, ch = h / 4;
            for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { if (r() > share) continue; const X = x * cw + cw * 0.27, Y = y * ch + ch * 0.2, W = cw * 0.46, H = ch * 0.58; g.fillStyle = ['#ffd58a', '#ffc46a', '#ffe6b8', '#f4a85a'][Math.floor(r() * 4)]; g.fillRect(X, Y, W, H); g.fillStyle = 'rgba(0,0,0,0.75)'; g.fillRect(X + W / 2 - 2, Y, 4, H); g.fillRect(X, Y + H * 0.36, W, 4); }
        });
    }
    const roofTex = () => tex('tak', 256, 256, (g, w, h) => { const r = rng(5); g.fillStyle = '#efe6e0'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) { g.fillStyle = 'rgba(30,10,5,0.22)'; g.fillRect(0, y * 16 + 12, w, 4); for (let x = 0; x < 16; x++) { const v = Math.floor(r() * 90); g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (0.05 + r() * 0.14) + ')'; g.fillRect(x * 16, y * 16, 15, 14); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x * 16 + 14, y * 16, 2, 14); } } });
    const stoneTex = () => tex('sten', 256, 256, (g, w, h) => { const r = rng(9); g.fillStyle = '#e9e4da'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 9; x++) { const v = r() < 0.5 ? 0 : 255; g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + r() * 0.12 + ')'; g.fillRect(x * 32 - (y % 2) * 16, y * 16, 31, 15); g.fillStyle = 'rgba(50,40,30,0.18)'; g.fillRect(x * 32 - (y % 2) * 16, y * 16 + 15, 32, 1); } });

    // ------------------------------------------------------------------
    // Hus och kvarter
    // ------------------------------------------------------------------
    class City {
        constructor(o = {}) {
            this.o = o; this.wall = new Geo(); this.roof = new Geo(); this.solids = []; this.r = rng(o.seed || 1);
            this.wallCols = (o.walls || [0xd8c8a8, 0xc9966c, 0xb47660, 0xe2d6bc, 0xa36a56, 0xcfb088, 0xd9bd98, 0x9a6a58, 0xe8dcc4, 0xb9a88e]).map(lin);
            this.roofCols = (o.roofs || [0xa4573f, 0x96503c, 0xb0674c, 0x87493a, 0x9c5a44, 0x66615c, 0x57555a]).map(lin);
        }
        /** Ett hus: sadeltak längs w. (x,z) mitten, rot runt y. */
        house(x, z, w, d, h, rot, rh, wc, rc, chim = true) {
            const c = Math.cos(rot), s = Math.sin(rot), P = (lx, y, lz) => [x + lx * c + lz * s, y, z - lx * s + lz * c], W = this.wall, Rf = this.roof, a = w / 2, b = d / 2, u0 = Math.floor(this.r() * 4) / 4, uw = w / FU, ud = d / FU, uh = h / FV;
            W.quad(P(-a, 0, b), P(a, 0, b), P(a, h, b), P(-a, h, b), uw, uh, wc, u0); W.quad(P(a, 0, -b), P(-a, 0, -b), P(-a, h, -b), P(a, h, -b), uw, uh, wc, u0);
            W.quad(P(a, 0, b), P(a, 0, -b), P(a, h, -b), P(a, h, b), ud, uh, wc, u0); W.quad(P(-a, 0, -b), P(-a, 0, b), P(-a, h, b), P(-a, h, -b), ud, uh, wc, u0);
            if (rh > 0) {
                const e = 0.5, y = h - 0.2, sl = Math.hypot(b + e, rh) / 5;
                Rf.quad(P(-a, y, b + e), P(a, y, b + e), P(a, h + rh, 0), P(-a, h + rh, 0), w / 5, sl, rc); Rf.quad(P(a, y, -b - e), P(-a, y, -b - e), P(-a, h + rh, 0), P(a, h + rh, 0), w / 5, sl, rc);
                W.tri(P(a, h, b), P(a, h, -b), P(a, h + rh, 0), [0.02, 0.02], [0.05, 0.02], [0.03, 0.04], wc); W.tri(P(-a, h, -b), P(-a, h, b), P(-a, h + rh, 0), [0.02, 0.02], [0.05, 0.02], [0.03, 0.04], wc);
            } else Rf.quad(P(-a, h, b), P(a, h, b), P(a, h, -b), P(-a, h, -b), w / 5, d / 5, rc);
            if (chim) { const n = 1 + (this.r() > 0.5 ? 1 : 0); for (let i = 0; i < n; i++) this.block(P(-a + w * (0.2 + 0.6 * this.r()), 0, (this.r() - 0.5) * 2), 0.9, 0.9, h + rh * 0.5, h + rh + 1.6, rot, wc); }
        }
        /** Låda utan fönster (skorsten, ventilation) mellan y0 och y1. */
        block(p, w, d, y0, y1, rot, col) {
            const c = Math.cos(rot), s = Math.sin(rot), P = (lx, y, lz) => [p[0] + lx * c + lz * s, y, p[2] - lx * s + lz * c], a = w / 2, b = d / 2, G = this.roof;
            G.quad(P(-a, y0, b), P(a, y0, b), P(a, y1, b), P(-a, y1, b), 0.2, 0.2, col); G.quad(P(a, y0, -b), P(-a, y0, -b), P(-a, y1, -b), P(a, y1, -b), 0.2, 0.2, col);
            G.quad(P(a, y0, b), P(a, y0, -b), P(a, y1, -b), P(a, y1, b), 0.2, 0.2, col); G.quad(P(-a, y0, -b), P(-a, y0, b), P(-a, y1, b), P(-a, y1, -b), 0.2, 0.2, col);
            G.quad(P(-a, y1, b), P(a, y1, b), P(a, y1, -b), P(-a, y1, -b), 0.2, 0.2, col);
        }
        /** Slutet kvarter runt en gård: husrad efter husrad. detail 0 = en länga per sida. */
        kvarter(x, z, w, d, rot, o = {}) {
            const r = this.r, hb = o.h || 17, dp = o.depth || 11, det = o.detail === undefined ? 1 : o.detail, c = Math.cos(rot), s = Math.sin(rot);
            const at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], pick = (a) => a[Math.floor(r() * a.length)];
            const rad = (len, off, vertical) => {
                let q = -len / 2; while (q < len / 2 - 1) {
                    let l = det ? 11 + r() * 12 : len; if (len / 2 - (q + l) < 8) l = len / 2 - q;
                    const h = hb + (r() - 0.5) * (det ? 7 : 4), rh = 4.5 + r() * 2, m = q + l / 2, p = vertical ? at(off, m) : at(m, off);
                    this.house(p[0], p[1], l, dp, h, rot + (vertical ? Math.PI / 2 : 0), rh, pick(this.wallCols), pick(this.roofCols), det > 0 && r() > 0.3);
                    q += l;
                }
            };
            if (w > 26 && d > 26) { rad(w, d / 2 - dp / 2, false); rad(w, -d / 2 + dp / 2, false); rad(d - dp * 2, w / 2 - dp / 2, true); rad(d - dp * 2, -w / 2 + dp / 2, true); }
            else if (w >= d) rad(w, 0, false); else rad(d, 0, true);
            this.solids.push({ t: 'box', x, z, w: w / 2, d: d / 2, rot, y: hb + 4, kind: 'tak', name: 'taken' });
        }
        /** Fyll en stadsdel med kvarter i rutnät. z: {c:[e,n], half, rot, bw, bd, street, test(e,n), h}; free(e,n,rad); near(e,n) -> avstånd till flygvägen */
        fill(z, free, near) {
            this.placed = this.placed || new Map(); const P = this.placed, c = Math.cos(z.rot), s = Math.sin(z.rot), r = this.r, cw = z.bw + z.street, cd = z.bd + z.street;
            const clear = (e, n, rad) => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const a = P.get((Math.floor(e / 60) + i) + ',' + (Math.floor(n / 60) + j)); if (a) for (const q of a) if (Math.hypot(q[0] - e, q[1] - n) < q[2] + rad + 6) return false; } return true; };
            for (let i = -Math.ceil(z.half / cw); i <= z.half / cw; i++) for (let j = -Math.ceil(z.half / cd); j <= z.half / cd; j++) {
                const lx = i * cw, ly = j * cd, e = z.c[0] + lx * c - ly * s, n = z.c[1] + lx * s + ly * c; if (!z.test(e, n)) continue;
                const w = z.bw * (0.86 + r() * 0.2), d = z.bd * (0.86 + r() * 0.2), nr = near(e, n) < 430;
                for (const f of [1, 0.62, 0.4]) { const ww = w * f, dd = d * f, rad = Math.min(ww, dd) * 0.5 + Math.abs(ww - dd) * 0.22; if (ww < 14 || dd < 12) break; if (!free(e, n, rad) || !clear(e, n, rad)) continue; this.kvarter(e, -n, ww, dd, z.rot, { h: z.h + (r() - 0.5) * 3, detail: nr ? 1 : 0 }); const kk = Math.floor(e / 60) + ',' + Math.floor(n / 60); if (!P.get(kk)) P.set(kk, []); P.get(kk).push([e, n, rad]); break; }
            }
        }
        meshes(o = {}) {
            const std = (map, extra) => new T.MeshStandardMaterial(Object.assign({ map, vertexColors: true, roughness: 0.86, metalness: 0.02 }, extra || {}));
            const out = [this.wall.build(std(facadeTex(o.facade || 'puts'), o.lit ? { emissive: 0xffffff, emissiveMap: litTex(o.lit), emissiveIntensity: o.litI || 0.9 } : {})), this.roof.build(std(roofTex()))];
            return out;
        }
    }

    // ------------------------------------------------------------------
    // Kollisioner: enkla kroppar i ett rutnät
    // ------------------------------------------------------------------
    class Solids {
        constructor(cell = 80) { this.c = cell; this.m = new Map(); this.n = 0; }
        add(o) {
            const rad = o.t !== 'box' ? Math.max(o.r, o.r1 || 0) : Math.hypot(o.w, o.d); o.cr = Math.cos(o.rot || 0); o.sr = Math.sin(o.rot || 0); this.n++;
            for (let i = Math.floor((o.x - rad) / this.c); i <= Math.floor((o.x + rad) / this.c); i++) for (let j = Math.floor((o.z - rad) / this.c); j <= Math.floor((o.z + rad) / this.c); j++) { const k = i + ',' + j; let a = this.m.get(k); if (!a) this.m.set(k, a = []); a.push(o); }
            return o;
        }
        hit(x, y, z) {
            const a = this.m.get(Math.floor(x / this.c) + ',' + Math.floor(z / this.c)); if (!a) return null;
            for (const o of a) {
                if (y > o.y || y < (o.y0 || 0)) continue;
                const dx = x - o.x, dz = z - o.z;
                if (o.t === 'sph') { const dy = y - o.cy; if (dx * dx + dz * dz + dy * dy < o.r * o.r) return o; }
                else if (o.t === 'cyl') { const r = o.r1 === undefined ? o.r : o.r + (o.r1 - o.r) * (y - (o.y0 || 0)) / (o.y - (o.y0 || 0)); if (dx * dx + dz * dz < r * r) return o; }
                else { const lx = dx * o.cr - dz * o.sr, lz = dx * o.sr + dz * o.cr; if (Math.abs(lx) < o.w && Math.abs(lz) < o.d) return o; }
            }
            return null;
        }
    }

    // ------------------------------------------------------------------
    // Slå ihop allt i en grupp till en modell per material
    // ------------------------------------------------------------------
    function merge(group, opt = {}) {
        group.updateMatrixWorld(true);
        const inv = new T.Matrix4().copy(group.matrixWorld).invert(), by = new Map(), m4 = new T.Matrix4(), n3 = new T.Matrix3(), v = new T.Vector3();
        group.traverse(o => {
            if (!o.isMesh || !o.geometry || o.userData.live) return;
            for (let p = o; p && p !== group; p = p.parent) if (p.userData.live) return;
            let e = by.get(o.material); if (!e) by.set(o.material, e = { p: [], n: [], u: [] });
            m4.multiplyMatrices(inv, o.matrixWorld); n3.getNormalMatrix(m4);
            const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, ix = g.index, cnt = ix ? ix.count : P.count, flip = m4.determinant() < 0;
            for (let i = 0; i < cnt; i++) {
                const q = flip ? i - (i % 3) + (2 - (i % 3)) : i, k = ix ? ix.getX(q) : q;
                v.fromBufferAttribute(P, k).applyMatrix4(m4); e.p.push(v.x, v.y, v.z);
                v.fromBufferAttribute(N, k).applyMatrix3(n3).normalize(); e.n.push(v.x, v.y, v.z);
                if (U) e.u.push(U.getX(k), U.getY(k)); else e.u.push(0, 0);
            }
        });
        const out = new T.Group(); out.userData.noContact = true;
        by.forEach((e, material) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(e.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(e.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(e.u, 2)); const mm = new T.Mesh(g, material); mm.castShadow = opt.cast !== false && !material.transparent && !material.isMeshBasicMaterial; mm.receiveShadow = true; mm.userData.noContact = true; out.add(mm); });
        const live = []; group.traverse(o => { if (o.userData.live && !(o.parent && o.parent.userData.live)) live.push(o); });
        live.forEach(o => { m4.multiplyMatrices(inv, o.matrixWorld); o.parent.remove(o); m4.decompose(o.position, o.quaternion, o.scale); out.add(o); });
        out.position.copy(group.position); out.quaternion.copy(group.quaternion); out.scale.copy(group.scale);
        return out;
    }

    // Delade material med namn
    const mats = {};
    function M(name) {
        if (mats[name]) return mats[name];
        const s = (c, r, m, e) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m || 0.02 }, e || {}));
        const f = (c, kind, e) => s(c, 0.85, 0.02, Object.assign({ map: facadeTex(kind || 'puts') }, e || {}));
        const def = {
            tegel: () => f(0xa8523a, 'tegel'), tegelmork: () => f(0x7c3a2c, 'tegel'), puts: () => f(0xe6d9be), putsgul: () => f(0xd9a85a), granit: () => f(0xb8b0a2), vit: () => f(0xf2ece0),
            sten: () => s(0xcfc6b4, 0.9, 0.02, { map: stoneTex() }), stenmork: () => s(0x8f877a, 0.9, 0.02, { map: stoneTex() }), rodsten: () => s(0xa24a34, 0.9, 0.02, { map: stoneTex() }),
            koppar: () => s(0x7fa995, 0.7, 0.05), kopparmork: () => s(0x5d8576, 0.72, 0.05), skiffer: () => s(0x4a4a52, 0.7, 0.05, { map: roofTex() }), tegeltak: () => s(0xa8462c, 0.85, 0.02, { map: roofTex() }),
            guld: () => s(0xe0b040, 0.32, 0.35, { emissive: 0x4a3006, emissiveIntensity: 0.6 }), svart: () => s(0x1c1c20, 0.6), jarn: () => s(0x3a4046, 0.55, 0.25), krita: () => s(0xf4efe4, 0.75),
            gras: () => s(0x5c8a3c, 0.98), trad: () => s(0x3f6a2e, 0.98), tradh: () => s(0xa8822e, 0.98), asfalt: () => s(0x5a5854, 0.95), rod: () => s(0xb03028, 0.6), gul: () => s(0xe8b83a, 0.6), bla: () => s(0x2f5f9a, 0.6), gron: () => s(0x2f7a4a, 0.7),
            glas: () => s(0x3a5a6a, 0.15, 0.3), tra: () => s(0x7a5230, 0.85), segel: () => s(0xf0e6cc, 0.9, 0, { side: T.DoubleSide }), krom: () => s(0xdfe6ec, 0.22, 0.4, { emissive: 0x20262c, emissiveIntensity: 0.5 })
        };
        return (mats[name] = (def[name] || (() => s(0xff00ff, 1)))());
    }

    // Byggklossar med fasadrutor i rätt skala
    function ubox(p, w, h, d, x, y, z, m) {
        const g = new T.BoxGeometry(w, h, d), u = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
        for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i, top = f === 2 || f === 3; u.setXY(k, top ? 0.02 : u.getX(k) * dims[f][0] / FU, top ? 0.02 : u.getY(k) * dims[f][1] / FV); }
        const o = new T.Mesh(g, m); o.position.set(x, y + h / 2, z); p.add(o); return o;
    }
    function prism(p, w, h, d, x, y, z, m, ry = 0) {            // sadeltak, nock längs w
        const G = new Geo(), a = w / 2, b = d / 2, c = [1, 1, 1], sl = Math.hypot(b, h) / 5;
        G.quad([-a, 0, b], [a, 0, b], [a, h, 0], [-a, h, 0], w / 5, sl, c); G.quad([a, 0, -b], [-a, 0, -b], [-a, h, 0], [a, h, 0], w / 5, sl, c);
        G.tri([a, 0, b], [a, 0, -b], [a, h, 0], [0, 0], [d / 5, 0], [d / 10, sl], c); G.tri([-a, 0, -b], [-a, 0, b], [-a, h, 0], [0, 0], [d / 5, 0], [d / 10, sl], c);
        const o = G.build(m); o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o;
    }
    function pyr(p, w, h, d, x, y, z, m, top = 0) {              // pyramid / valmat tak; top = andel platt topp
        const G = new Geo(), a = w / 2, b = d / 2, ta = a * top, tb = b * top, c = [1, 1, 1];
        G.quad([-a, 0, b], [a, 0, b], [ta, h, tb], [-ta, h, tb], w / 5, h / 5, c); G.quad([a, 0, -b], [-a, 0, -b], [-ta, h, -tb], [ta, h, -tb], w / 5, h / 5, c);
        G.quad([a, 0, b], [a, 0, -b], [ta, h, -tb], [ta, h, tb], d / 5, h / 5, c); G.quad([-a, 0, -b], [-a, 0, b], [-ta, h, tb], [-ta, h, -tb], d / 5, h / 5, c);
        if (top) G.quad([-ta, h, tb], [ta, h, tb], [ta, h, -tb], [-ta, h, -tb], 1, 1, c);
        const o = G.build(m); o.position.set(x, y, z); p.add(o); return o;
    }
    const cyl = (p, r1, r0, h, x, y, z, m, seg = 14) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r0, h, seg), m); o.position.set(x, y + h / 2, z); p.add(o); return o; };
    const box = (p, w, h, d, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); p.add(o); return o; };
    const ball = (p, r, x, y, z, m, sy = 1, seg = 16) => { const o = new T.Mesh(new T.SphereGeometry(r, seg, Math.round(seg * 0.7)), m); o.position.set(x, y, z); o.scale.y = sy; p.add(o); return o; };
    const lathe = (p, pts, x, y, z, m, seg = 20) => { const o = new T.Mesh(new T.LatheGeometry(pts.map(q => new T.Vector2(q[0], q[1])), seg), m); o.position.set(x, y, z); p.add(o); return o; };

    // ------------------------------------------------------------------
    // Himmel, vatten, mark
    // ------------------------------------------------------------------
    /** Målad himmel. sun: [x,y,z] riktning. stops: [[höjd -1..1, färg]...] */
    function sky(o) {
        const W = 2048, H = 1024, t = K.canvasTexture(W, H, (g) => {
            const gr = g.createLinearGradient(0, 0, 0, H); o.stops.forEach(([e, c]) => gr.addColorStop(0.5 - Math.asin(Math.max(-1, Math.min(1, e))) / Math.PI, c)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
            const s = new T.Vector3(...o.sun).normalize(), u = ((Math.atan2(s.z, -s.x) / (Math.PI * 2)) + 1) % 1, v = 0.5 - Math.asin(s.y) / Math.PI, r = rng(o.seed || 4);
            [u - 1, u, u + 1].forEach(uu => {
                [[0.34, 0.5], [0.17, 0.6], [0.07, 0.8]].forEach(([rad, a]) => { const x = uu * W, y = v * H, R = rad * W, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, o.glow.replace('A', a)); q.addColorStop(1, o.glow.replace('A', 0)); g.save(); g.translate(0, y); g.scale(1, 0.55); g.translate(0, -y); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); g.restore(); });
            });
            // slöjmoln i stråk, ljusare åt solhållet
            for (let i = 0; i < (o.clouds === undefined ? 46 : o.clouds); i++) {
                const cu = r(), ce = 0.03 + Math.pow(r(), 1.7) * 0.5, x = cu * W, y = H * (0.5 - ce * 0.5), d = Math.min(Math.abs(cu - u), 1 - Math.abs(cu - u)), len = 120 + r() * 300;
                for (let k = 0; k < 16; k++) { const X = x + (r() - 0.5) * len, Y = y + (r() - 0.5) * 16 * (0.6 + ce * 2), R = 20 + r() * 52, c = r() < 0.45 ? o.cloudLit : o.cloudShade, a = (0.05 + r() * 0.09) * (1.35 - d); [X, X - W, X + W].forEach(q => { const rg = g.createRadialGradient(q, Y, 0, q, Y, R); rg.addColorStop(0, c.replace('A', a)); rg.addColorStop(1, c.replace('A', 0)); g.save(); g.translate(0, Y); g.scale(1, 0.3); g.translate(0, -Y); g.fillStyle = rg; g.fillRect(q - R, Y - R, R * 2, R * 2); g.restore(); }); }
            }
        });
        t.wrapS = T.RepeatWrapping;
        const m = new T.Mesh(new T.SphereGeometry(o.radius || 6000, 40, 24), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false }));
        m.renderOrder = -20; m.userData.noContact = true; m.frustumCulled = false;
        m.onBeforeRender = (r, sc, cam) => { m.position.copy(cam.position); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); };
        return m;
    }
    function sunDisc(dir, color, size = 520, dist = 5200) {
        const g = new T.Group(); const d = new T.Vector3(...dir).normalize();
        const a = K.glowSprite(color, size * 2.6, 0.55), b = K.glowSprite(0xffffff, size * 0.55, 1); [a, b].forEach(s => { s.renderOrder = -15; g.add(s); });
        g.userData.follow = (cam) => g.position.copy(cam.position).addScaledVector(d, dist); return g;
    }

    /** Vatten: krusningar, himlens spegling och solens gata. */
    function waterMat(o) {
        const c = (h) => new T.Color(h);
        return new T.ShaderMaterial({
            uniforms: { uT: { value: 0 }, uSun: { value: new T.Vector3(...o.sun).normalize() }, uDeep: { value: c(o.deep) }, uHor: { value: c(o.horizon) }, uSky: { value: c(o.sky) }, uSunC: { value: c(o.sunColor) }, uGlit: { value: o.glitter === undefined ? 3 : o.glitter }, uFog: { value: c(o.fog) }, uFd: { value: o.fogDensity } },
            vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
            fragmentShader: `
                uniform float uT, uGlit, uFd; uniform vec3 uSun, uDeep, uHor, uSky, uSunC, uFog; varying vec3 vW;
                vec2 wv(vec2 p, vec2 d, float f, float s, float a){ float q = dot(p, d) * f + uT * s; return d * cos(q) * f * a; }
                void main(){
                    vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 v = toC / dist;
                    vec2 p = vW.xz; float k = 1.0 / (1.0 + dist * 0.004); float kb = 1.0 / (1.0 + dist * 0.0011);
                    vec2 wb = p + 7.0 * vec2(sin(p.y * 0.021 + uT * 0.2), sin(p.x * 0.017 - uT * 0.17));
                    vec2 g = (wv(wb, vec2(0.8,0.6), 0.11, 1.1, 0.30) + wv(wb, vec2(-0.5,0.86), 0.17, 1.5, 0.22) + wv(wb, vec2(0.98,-0.2), 0.23, 1.8, 0.12)) * kb;
                    vec2 q = p + g * 2.0;
                    g += (wv(q, vec2(0.96,-0.28), 0.42, 2.1, 0.11) + wv(q, vec2(0.2,0.98), 0.61, 2.7, 0.07) + wv(q, vec2(-0.86,-0.5), 1.07, 3.3, 0.04)) * k;
                    g += (wv(q, vec2(0.45,0.89), 2.3, 4.6, 0.018) + wv(q, vec2(-0.93,0.36), 3.1, 5.2, 0.013)) * k * k;
                    vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
                    float fr = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
                    vec3 r = reflect(-v, n); r.y = abs(r.y);
                    vec3 sk = mix(uHor, uSky, clamp(r.y * 1.7, 0.0, 1.0));
                    float sp = pow(max(dot(r, uSun), 0.0), 260.0) + 0.10 * pow(max(dot(r, uSun), 0.0), 26.0);
                    vec3 col = mix(uDeep, sk, clamp(fr, 0.0, 0.9)) + uSunC * sp * uGlit;
                    float f = 1.0 - exp(-uFd * uFd * dist * dist);
                    gl_FragColor = vec4(mix(col, uFog, f), 1.0);
                    #include <tonemapping_fragment>
                    #include <encodings_fragment>
                }`
        });
    }

    /** Solljus med skuggor som följer planet. */
    function sunLight(room, dir, color, intensity, size = 420, map = 2048) {
        const l = new T.DirectionalLight(color, intensity), d = new T.Vector3(...dir).normalize();
        l.castShadow = true; l.shadow.mapSize.set(map, map); const c = l.shadow.camera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 10; c.far = 2600; l.shadow.bias = -0.0009; l.shadow.normalBias = 0.9; l.shadow.radius = 2;
        room.add(l, l.target);
        const tx = size * 2 / map * 4;
        l.userData.follow = (p, ahead) => { const x = Math.round((p.x + ahead.x * size * 0.62) / tx) * tx, z = Math.round((p.z + ahead.z * size * 0.62) / tx) * tx; l.target.position.set(x, 0, z); l.position.set(x + d.x * 1200, d.y * 1200, z + d.z * 1200); };
        l.userData.follow({ x: 0, z: 0 }, { x: 0, z: 0 });
        return l;
    }

    /** Träd i mängder. list: [[x,z,h,färgindex]...] */
    function forest(list, cols, trunk = 0x4a3626) {
        const g = new T.Group(); g.userData.noContact = true; const crown = new T.IcosahedronGeometry(1, 1), P = crown.attributes.position, r = rng(12);
        for (let i = 0; i < P.count; i++) { const k = 0.86 + ((Math.sin(P.getX(i) * 12.9 + P.getY(i) * 78.2 + P.getZ(i) * 37.7) * 43758.5) % 1 + 1) % 1 * 0.26; P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, P.getZ(i) * k); } crown.computeVertexNormals();
        const m = new T.InstancedMesh(crown, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.98, flatShading: true }), list.length), s = new T.InstancedMesh(new T.CylinderGeometry(0.05, 0.09, 1, 5), new T.MeshStandardMaterial({ color: trunk, roughness: 1 }), list.length);
        const q = new T.Matrix4(), e = new T.Euler(), qq = new T.Quaternion(), v = new T.Vector3(), sc = new T.Vector3(), cc = cols.map(c => new T.Color(c)), tmp = new T.Color();
        list.forEach(([x, z, h, ci, y0], i) => { const y = y0 || 0, w = h * (0.34 + r() * 0.1); e.set(0, r() * 6, 0); qq.setFromEuler(e); q.compose(v.set(x, y + h * 0.66, z), qq, sc.set(w, h * 0.4, w)); m.setMatrixAt(i, q); tmp.copy(cc[ci === undefined ? Math.floor(r() * cc.length) : ci]).multiplyScalar(0.82 + r() * 0.34); m.setColorAt(i, tmp); q.compose(v.set(x, y + h * 0.2, z), qq, sc.set(h, h * 0.42, h)); s.setMatrixAt(i, q); });
        [m, s].forEach(o => { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; o.userData.noContact = true; }); g.add(m, s); return g;
    }

    /** Kontrollantens skrovlinje för rökpuffar: en pool som återanvänds. */
    function puffPool(room, n, color, additive) {
        const list = []; for (let i = 0; i < n; i++) { const p = additive ? K.glowSprite(color, 1, 0) : K.puff(color, 1, 0); p.visible = false; room.add(p); list.push({ s: p, life: 0, max: 1, v: new T.Vector3(), g: 1, a: 0.6, sz: 1 }); }
        let i = 0;
        return {
            emit(pos, o = {}) { const p = list[i = (i + 1) % n]; p.s.visible = true; p.s.position.copy(pos); p.max = p.life = o.life || 1.5; p.sz = o.size || 3; p.g = o.grow || 4; p.a = o.alpha === undefined ? 0.5 : o.alpha; if (o.v) p.v.copy(o.v); else p.v.set(0, 0, 0); if (o.color) p.s.material.color.set(o.color); p.s.material.rotation = Math.random() * 6; },
            update(dt) { list.forEach(p => { if (p.life <= 0) return; p.life -= dt; if (p.life <= 0) { p.s.visible = false; return; } const k = 1 - p.life / p.max; p.s.position.addScaledVector(p.v, dt); const z = p.sz + p.g * k; p.s.scale.set(z, additive ? z : z * 0.8, 1); p.s.material.opacity = p.a * (1 - k) * Math.min(1, k * 12 + 0.2); }); },
            clear() { list.forEach(p => { p.life = 0; p.s.visible = false; }); }
        };
    }

    /** Draken klar för flygning: gömmer huv och hjälmar i cockpitvyn, vingspetsar för kondensstrimmor. */
    function flyJet(room, o = {}) {
        const jet = K.makeDraken({ gear: false }); const hide = [];
        jet.children.forEach(m => { if (m === jet.userData.canopy) hide.push(m); else if (m.isMesh && m.position.y > 0.55 && m.position.z > 2.2 && m.position.z < 4.8 && Math.abs(m.position.x) < 0.1 && m.geometry.type !== 'TorusGeometry') hide.push(m); else if (m.geometry && m.geometry.type === 'TorusGeometry' && Math.abs(m.position.x) < 0.1) hide.push(m); });
        const gl = new T.Mesh(new T.CircleGeometry(0.56, 20), new T.MeshBasicMaterial({ color: 0xff7a2a, fog: false })); gl.rotation.y = Math.PI; gl.position.set(0, 0, -8.27); jet.add(gl); jet.add(K.glowSprite(0xff6a20, 2.2, 0.5)); jet.children[jet.children.length - 1].position.set(0, 0, -8.5);
        jet.userData.hideIn = hide; jet.userData.canopy.renderOrder = 3;
        if (o.shadow === false) jet.traverse(m => { m.castShadow = false; });
        jet.traverse(m => { const q = m.material; if (q && q.metalness > 0.3 && q.color && q.color.r > 0.4 && !q.transparent) { q.roughness = 0.52; q.metalness = 0.28; } });
        room.add(jet); return jet;
    }

    /** En rökbokstav ritad av spelarens egna streck: [[[x,y],...], ...] i rutan 0..1 med y uppåt. */
    function smokeLetter(strokes, size = 256) {
        return K.canvasTexture(size, size, (g, w, h) => {
            g.clearRect(0, 0, w, h); const r = rng(21), pad = 0.13, X = (x) => (pad + x * (1 - pad * 2)) * w, Y = (y) => (1 - pad - y * (1 - pad * 2)) * h;
            strokes.forEach(st => { for (let i = 0; i < st.length - 1; i++) { const [a, b] = st[i], [c, d] = st[i + 1], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 0.02)); for (let k = 0; k < n; k++) { const x = X(a + (c - a) * k / n) + (r() - 0.5) * 5, y = Y(b + (d - b) * k / n) + (r() - 0.5) * 5, R = w * (0.038 + r() * 0.024), q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(255,244,236,0.55)'); q.addColorStop(1, 'rgba(255,244,236,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); } } });
        });
    }

    const birdTex = () => tex('fagel', 64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(6, 26); g.quadraticCurveTo(20, 16, 32, 36); g.quadraticCurveTo(44, 16, 58, 26); g.stroke(); });

    window.FlygKit = { smokeLetter, birdTex, rng, noise2, Geo, City, Solids, merge, M, ubox, box, prism, pyr, cyl, ball, lathe, sky, sunDisc, waterMat, sunLight, forest, puffPool, flyJet, facadeTex, litTex, roofTex, stoneTex, tex, lin, FU, FV };
})();
