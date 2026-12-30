/**
 * ============================================================================
 * DRAKEN X: TORS VREDE (1961) – VILLANS MÖBLERING (scene1_mobler.js)
 * Fyller villans rum med det som ett hem från 1961 faktiskt har: tak och
 * taklampor, fönster med gardiner, mattor, tavlor, bokhyllor och krukväxter.
 *
 * Två rum har fått en egen prägel:
 *   - Arbetsrummet är också JAKTRUM: gevärshyllan (rör ej!), älghuvudet,
 *     rådjurshornen, tjädern och farbrors läderfåtölj från TV-rummet.
 *   - TV-rummet är också MUSIKRUM: piano, dragspel, skivskåp och farmors
 *     tramporgel.
 * Möbler som stod ensamma har flyttat dit de hör hemma: chefsskrivbordet
 * till källarkontoret, läsfåtöljen till övre hallen, och finrummet har fått
 * ett riktigt matsalsbord.
 *
 * Pusslen rörs inte. Allt nytt är stämning och några få tittasaker.
 * ============================================================================
 */
(function () {
    'use strict';
    const T = THREE, K = window.Mobelkit;
    const { mt, wood, cloth, lit, brass, chrome, iron, glass, bx, cy, sp, co, to, flat, paint, put, hang } = K;
    const TEAK = 0x8a481c, OAK = 0x4a2e16, PINE = 0xc79a5a, WHITE = 0xece7da, LEATHER = 0x5a3a22;
    const HALF = Math.PI / 2;

    const light = (R, x, y, z, color = 0xffd9a0, i = 0.45, dist = 6) => { const l = new T.PointLight(color, i, dist, 1.6); l.position.set(x, y, z); R.roomGroup.add(l); return l; };
    /** Sladd eller tråd mellan två höjder */
    const cord = (x, z, y0, y1, col = 0x1b1b1b) => { const g = new T.Group(); cy(g, 0.012, 0.012, y1 - y0, 0, (y1 - y0) / 2, 0, mt(col, 0.8), 5); return put(g, x, z, 0, { soft: true, y: y0 }); };
    /** Ställ en sak ovanpå en annan */
    const on = (parent, child, x, y, z, ry = 0, s = 1) => { child.position.set(x, y, z); child.rotation.y = ry; child.scale.setScalar(s); parent.add(child); return child; };

    // ------------------------------------------------------------------
    // Småsaker
    // ------------------------------------------------------------------
    function candlestick(h = 0.26) { const g = new T.Group(); cy(g, 0.06, 0.07, 0.02, 0, 0.01, 0, brass(), 10); cy(g, 0.014, 0.02, h, 0, h / 2, 0, brass(), 6); cy(g, 0.03, 0.02, 0.03, 0, h, 0, brass(), 8); cy(g, 0.013, 0.013, 0.2, 0, h + 0.11, 0, mt(0xf4efe0, 0.6), 6); return g; }
    function fruitBowl() { const g = new T.Group(); cy(g, 0.2, 0.1, 0.09, 0, 0.045, 0, mt(0x3f6f8a, 0.3), 14); [[0, 0.11, 0, 0xd9a23a], [0.08, 0.1, 0.04, 0xc8402e], [-0.08, 0.1, -0.03, 0x7a9a3a], [0.02, 0.1, -0.09, 0xd9822a]].forEach(([x, y, z, c]) => sp(g, 0.06, x, y, z, mt(c, 0.5), 1, 1, 1, 8)); return g; }
    function vase(col, h = 0.3) { const g = new T.Group(); cy(g, 0.05, 0.08, h, 0, h / 2, 0, mt(col, 0.3), 10); sp(g, 0.085, 0, h * 0.4, 0, mt(col, 0.3), 1, 1.1, 1, 10); return g; }
    function thermos() { const g = new T.Group(); cy(g, 0.055, 0.055, 0.28, 0, 0.14, 0, mt(0xa0302a, 0.4, 0.2), 10); cy(g, 0.045, 0.055, 0.06, 0, 0.31, 0, chrome(), 10); return g; }
    function cup(col = 0xf1ead6) { const g = new T.Group(); cy(g, 0.07, 0.07, 0.012, 0, 0.006, 0, mt(col, 0.4), 10); cy(g, 0.04, 0.03, 0.06, 0, 0.042, 0, mt(col, 0.4), 10); return g; }
    function papers(n = 5) { const g = new T.Group(); for (let i = 0; i < n; i++) bx(g, 0.3, 0.008, 0.21, (K.rnd() - 0.5) * 0.04, 0.004 + i * 0.008, (K.rnd() - 0.5) * 0.03, mt(i % 3 ? 0xf1ead6 : 0xdcd2b8, 0.9), 0, (K.rnd() - 0.5) * 0.4); return g; }
    function magazines(n = 6) { const g = new T.Group(); for (let i = 0; i < n; i++) bx(g, 0.26, 0.012, 0.34, (K.rnd() - 0.5) * 0.03, 0.006 + i * 0.012, 0, mt(K.pick([0xc8402e, 0x2f5f8a, 0xe2a52c, 0xf1ead6, 0x2f7a4a]), 0.7), 0, (K.rnd() - 0.5) * 0.3); return g; }
    function crate(w, h, d, col = 0xb58a52) { const g = new T.Group(); bx(g, w, h, d, 0, h / 2, 0, mt(col, 0.9)); bx(g, w * 0.16, 0.03, d + 0.05, 0, h + 0.005, 0, mt(0xd8c49a, 0.8)); bx(g, w * 0.4, h * 0.3, 0.07, 0, h * 0.5, d / 2, mt(0xf1ead6, 0.9)); return g; }
    function suitcase(w = 0.8, h = 0.5, col = 0x6a4a2a) { const g = new T.Group(); bx(g, w, h, 0.24, 0, h / 2, 0, mt(col, 0.6)); [-0.3, 0.3].forEach(k => bx(g, 0.04, h + 0.05, 0.3, k * w, h / 2, 0, mt(LEATHER, 0.6))); to(g, 0.07, 0.012, 0, h + 0.02, 0, mt(LEATHER, 0.6), 0, 0, 0, Math.PI); [-0.2, 0.2].forEach(k => bx(g, 0.05, 0.04, 0.07, k * w, h * 0.82, 0.125, brass())); return g; }
    function sideTable(h = 0.72, r = 0.3, col = TEAK) { return K.tableRound(r, h, wood(col), { legs: true }); }

    // ------------------------------------------------------------------
    // Musikrummet
    // ------------------------------------------------------------------
    function keysTex(n) {
        return (q, w, h) => {
            q.fillStyle = '#f6f1e2'; q.fillRect(0, 0, w, h); q.fillStyle = '#b8b09a';
            for (let i = 0; i <= n; i++) q.fillRect(Math.round(i * w / n), 0, 1, h);
            q.fillStyle = '#141414';
            for (let i = 0; i < n; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) q.fillRect((i + 0.68) * w / n, 0, w / n * 0.62, h * 0.62);
        };
    }
    function piano() {
        const g = new T.Group(), b = mt(0x15110e, 0.22, 0.12), w = 2.3;
        bx(g, w, 1.7, 0.4, 0, 0.85, -0.14, b); bx(g, w + 0.06, 0.05, 0.46, 0, 1.725, -0.14, b);
        bx(g, w, 0.1, 0.42, 0, 0.87, 0.24, b); bx(g, w, 0.07, 0.05, 0, 0.94, 0.455, b); bx(g, w - 0.26, 0.04, 0.3, 0, 0.94, 0.27, mt(0xf6f1e2, 0.4));
        paint(g, w - 0.26, 0.3, 0, 0.99, 0.27, keysTex(36), { rx: -HALF, res: 256 });
        [-1, 1].forEach(s => { bx(g, 0.13, 0.2, 0.42, s * (w / 2 - 0.065), 1.0, 0.24, b); cy(g, 0.055, 0.04, 0.86, s * (w / 2 - 0.1), 0.43, 0.38, b, 8); });
        bx(g, w - 0.26, 0.26, 0.03, 0, 1.19, 0.085, b, -0.1);
        bx(g, 0.95, 0.36, 0.02, 0, 1.38, 0.1, b, -0.22);
        [-0.22, 0.22].forEach(x => paint(g, 0.4, 0.32, x, 1.4, 0.145, K.PIC.noter, { rx: -0.22, res: 128 }));
        bx(g, 0.5, 0.12, 0.1, 0, 0.14, 0.1, b); [-0.12, 0, 0.12].forEach(x => bx(g, 0.05, 0.02, 0.17, x, 0.09, 0.2, brass(), 0.15));
        [-0.82, 0.82].forEach(x => { cy(g, 0.012, 0.012, 0.16, x, 1.42, 0.14, brass(), 6, HALF); cy(g, 0.04, 0.03, 0.03, x, 1.42, 0.22, brass(), 8); cy(g, 0.014, 0.014, 0.18, x, 1.52, 0.22, mt(0xf4efe0, 0.6), 6); });
        co(g, 0.085, 0.26, -0.75, 1.88, -0.14, wood(OAK), 4, 0, 0.78); bx(g, 0.012, 0.2, 0.012, -0.75, 1.87, -0.07, brass(), 0, 0, 0.25);
        const ph = new T.Group(); bx(ph, 0.22, 0.28, 0.02, 0, 0.14, 0, mt(0xb8902e, 0.4, 0.6), -0.15); paint(ph, 0.17, 0.23, 0, 0.145, 0.045, K.PIC.portratt, { rx: -0.15, res: 64 }); on(g, ph, 0.55, 1.75, -0.12, -0.2);
        on(g, vase(0x3f6f8a, 0.26), 0.95, 1.75, -0.16); [[0.9, 0.2], [1.0, 0.24], [0.96, 0.3]].forEach(([x, h]) => sp(g, 0.05, x, 2.02 + h, -0.16, mt(K.pick([0xe2566a, 0xf1ead6, 0xe9b23c]), 0.7), 1, 1, 1, 7));
        return g;
    }
    function pianoStool() { const g = new T.Group(), b = mt(0x15110e, 0.22, 0.12); cy(g, 0.27, 0.27, 0.1, 0, 0.64, 0, cloth(0x6a1f2a), 16); cy(g, 0.05, 0.07, 0.52, 0, 0.33, 0, b, 8); [0, 2.1, 4.2].forEach(a => bx(g, 0.34, 0.05, 0.07, Math.cos(a) * 0.15, 0.04, Math.sin(a) * 0.15, b, 0, -a)); return g; }
    function accordion() {
        const g = new T.Group(), red = mt(0xa81e2a, 0.22, 0.25), blk = mt(0x18181a, 0.6), dk = mt(0x6a1620, 0.7);
        for (let i = 0; i < 9; i++) bx(g, 0.036, 0.6, 0.3, -0.16 + i * 0.04, 0.32, 0, i % 2 ? blk : dk);
        bx(g, 0.15, 0.66, 0.32, -0.27, 0.33, 0, red); bx(g, 0.13, 0.66, 0.32, 0.25, 0.33, 0, red);
        bx(g, 0.07, 0.58, 0.07, -0.34, 0.33, 0.17, mt(0xf6f1e2, 0.4)); for (let i = 0; i < 9; i++) if (i % 3 !== 2) bx(g, 0.04, 0.035, 0.03, -0.35, 0.09 + i * 0.062, 0.2, blk);
        paint(g, 0.11, 0.5, 0.25, 0.33, 0.19, (q, w, h) => { q.fillStyle = '#a81e2a'; q.fillRect(0, 0, w, h); q.fillStyle = '#f1ead6'; for (let y = 0; y < 12; y++) for (let x = 0; x < 3; x++) { q.beginPath(); q.arc(w * (0.22 + x * 0.28), h * (0.06 + y * 0.08), w * 0.08, 0, 7); q.fill(); } }, { res: 32 });
        bx(g, 0.04, 0.5, 0.02, 0, 0.5, -0.17, mt(LEATHER, 0.6));
        return g;
    }
    function organ() {
        const g = new T.Group(), w = wood(0x3d2616, 0.45);
        bx(g, 1.5, 1.05, 0.6, 0, 0.525, 0, w); bx(g, 1.56, 0.06, 0.72, 0, 1.08, 0.04, w);
        bx(g, 1.24, 0.04, 0.22, 0, 1.13, 0.22, mt(0xf6f1e2, 0.4)); paint(g, 1.24, 0.22, 0, 1.18, 0.22, keysTex(28), { rx: -HALF, res: 256 });
        bx(g, 1.5, 0.3, 0.3, 0, 1.26, -0.15, w); for (let i = 0; i < 9; i++) cy(g, 0.026, 0.026, 0.05, -0.56 + i * 0.14, 1.31, 0.02, mt(0xf1ead6, 0.4), 8, HALF);
        bx(g, 1.5, 0.95, 0.08, 0, 1.88, -0.26, w); bx(g, 1.14, 0.04, 0.24, 0, 1.76, -0.13, w);
        on(g, K.mirror(0.6, 0.4, { frame: 0x2a1a10 }), 0, 2.04, -0.2);
        bx(g, 1.62, 0.08, 0.16, 0, 2.39, -0.25, w); sp(g, 0.17, 0, 2.46, -0.26, w, 2.3, 0.8, 0.35, 10);
        [-0.68, 0.68].forEach(x => { cy(g, 0.035, 0.035, 0.52, x, 1.66, -0.04, w, 8); sp(g, 0.05, x, 1.94, -0.04, w, 1, 1, 1, 8); on(g, candlestick(0.14), x * 0.62, 1.78, -0.12); });
        [-0.2, 0.2].forEach(x => bx(g, 0.3, 0.03, 0.36, x, 0.17, 0.36, cloth(0x7a2a22), 0.5));
        bx(g, 0.9, 0.42, 0.08, 0, 0.4, 0.3, mt(0x2a1a10, 0.6));
        return g;
    }
    function musicStand() { const g = new T.Group(), m = iron(); [0, 2.1, 4.2].forEach(a => cy(g, 0.012, 0.012, 0.6, Math.cos(a) * 0.17, 0.24, Math.sin(a) * 0.17, m, 5, Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6)); cy(g, 0.014, 0.014, 1.25, 0, 0.9, 0, m, 6); bx(g, 0.56, 0.4, 0.015, 0, 1.6, 0.04, m, -0.3); paint(g, 0.5, 0.34, 0, 1.63, 0.085, K.PIC.noter, { rx: -0.3, res: 128 }); return g; }
    function guitar() {
        const g = new T.Group(), top = wood(0xc98a3a, 0.3), dk = wood(0x3d2616, 0.4);
        cy(g, 0.21, 0.21, 0.09, 0, -0.26, 0, top, 20, HALF); cy(g, 0.155, 0.155, 0.09, 0, 0.02, 0, top, 20, HALF); bx(g, 0.26, 0.2, 0.09, 0, -0.1, 0, top);
        cy(g, 0.055, 0.055, 0.092, 0, -0.1, 0.001, mt(0x1a120c, 0.9), 14, HALF); bx(g, 0.14, 0.03, 0.02, 0, -0.33, 0.05, dk);
        bx(g, 0.055, 0.66, 0.03, 0, 0.46, 0.03, dk); bx(g, 0.085, 0.17, 0.03, 0, 0.86, 0.03, dk);
        return g;
    }

    // ------------------------------------------------------------------
    // Jaktrummet
    // ------------------------------------------------------------------
    /** Bössa längs x, pipan åt +x. kind: hagel | studsare | mynning */
    function gun(kind) {
        const g = new T.Group(), wal = wood(0x5a3218, 0.35), st = mt(0x2b2e33, 0.3, 0.8);
        flat(g, [[-0.8, -0.11], [-0.8, 0.06], [-0.42, 0.045], [-0.2, 0.05], [-0.2, -0.03], [-0.44, -0.045]], 0.05, 0, 0, -0.025, wal);
        bx(g, 0.26, 0.075, 0.045, -0.08, 0.012, 0, st); to(g, 0.04, 0.007, -0.11, -0.055, 0, st);
        if (kind === 'hagel') {
            [-0.017, 0.017].forEach(z => cy(g, 0.016, 0.016, 0.88, 0.48, 0.03, z, st, 8, 0, 0, HALF));
            bx(g, 0.3, 0.05, 0.055, 0.2, -0.005, 0, wal);
        } else if (kind === 'studsare') {
            cy(g, 0.014, 0.016, 0.8, 0.44, 0.03, 0, st, 8, 0, 0, HALF); bx(g, 0.5, 0.05, 0.045, 0.28, -0.008, 0, wal);
            sp(g, 0.018, -0.04, 0.035, 0.05, st, 1, 1, 1, 6); bx(g, 0.012, 0.03, 0.01, 0.8, 0.055, 0, st);
            bx(g, 0.86, 0.012, 0.03, 0.02, -0.1, 0.02, mt(LEATHER, 0.7), 0, 0, 0.035);
        } else {
            cy(g, 0.017, 0.017, 1.02, 0.55, 0.03, 0, st, 8, 0, 0, HALF); bx(g, 0.86, 0.045, 0.045, 0.46, -0.012, 0, wal);
            [0.25, 0.55, 0.85].forEach(x => cy(g, 0.03, 0.03, 0.03, x, 0.012, 0, brass(), 8, 0, 0, HALF));
            cy(g, 0.006, 0.006, 0.9, 0.5, -0.04, 0, brass(), 5, 0, 0, HALF); bx(g, 0.05, 0.06, 0.02, -0.06, 0.07, 0.03, st, 0, 0, 0.6); bx(g, 0.02, 0.17, 0.052, -0.805, -0.025, 0, brass());
        }
        return g;
    }
    function gunRack() {
        const g = new T.Group(), oak = wood(OAK, 0.5);
        bx(g, 2.3, 1.2, 0.04, 0, 0, 0, oak); bx(g, 2.42, 0.07, 0.1, 0, 0.62, 0.02, oak); bx(g, 2.42, 0.07, 0.1, 0, -0.62, 0.02, oak);
        [-0.5, 0.62].forEach(x => bx(g, 0.07, 1.14, 0.17, x, 0, 0.09, oak));
        ['hagel', 'studsare', 'mynning'].forEach((k, i) => { const y = 0.36 - i * 0.36; on(g, gun(k), -0.08, y, 0.2); [-0.5, 0.62].forEach(x => bx(g, 0.09, 0.03, 0.12, x, y - 0.055, 0.2, brass())); });
        window.SceneKit.sign(g, 'RÖR EJ', 0.52, 0.16, 0, -0.76, 0.03, { bg: '#f1ead6', fg: '#a11c1c', border: '#a11c1c', lit: true });
        return g;
    }
    const PALM = [[0, 0], [0.18, -0.04], [0.42, -0.03], [0.62, 0.04], [0.88, 0.0], [0.72, 0.13], [0.97, 0.2], [0.76, 0.27], [1.0, 0.42], [0.74, 0.4], [0.9, 0.6], [0.63, 0.5], [0.7, 0.74], [0.49, 0.54], [0.44, 0.76], [0.32, 0.5], [0.18, 0.28], [0.05, 0.12]];
    function mooseHead() {
        const g = new T.Group(), fur = mt(0x4a3524, 0.95), dark = mt(0x2e2017, 0.95), horn = mt(0x7d6c4e, 0.85);
        const sh = cy(g, 0.48, 0.48, 0.05, 0, 0, 0, wood(OAK, 0.5), 22, HALF); sh.scale.set(0.82, 1, 1.15);
        cy(g, 0.2, 0.31, 0.58, 0, -0.02, 0.3, fur, 12, HALF - 0.22);
        sp(g, 0.21, 0, -0.1, 0.62, fur, 0.92, 1, 1.2);
        cy(g, 0.13, 0.17, 0.46, 0, -0.27, 0.86, fur, 10, HALF + 0.55); sp(g, 0.14, 0, -0.4, 1.04, dark, 1, 0.9, 1);
        [-1, 1].forEach(s => {
            const e = sp(g, 0.1, s * 0.22, 0.08, 0.5, fur, 0.45, 1.25, 0.35); e.rotation.z = -s * 0.7;
            sp(g, 0.026, s * 0.15, -0.03, 0.74, mt(0x0c0a08, 0.1, 0.3), 1, 1, 1, 8);
            const a = flat(g, PALM, 0.04, s * 0.12, 0.08, 0.5, horn, 0.25, s > 0 ? -0.3 : Math.PI + 0.3, s > 0 ? 0.05 : -0.05); a.scale.set(1.05, 0.9, 1); if (s < 0) a.scale.z = -1;
        });
        co(g, 0.05, 0.22, 0, -0.44, 0.7, dark, 6, Math.PI);
        return g;
    }
    function antlerPlaque() {
        const g = new T.Group(), horn = mt(0x8a6a44, 0.8), bone = mt(0xe6dcc0, 0.8);
        flat(g, [[-0.12, 0.16], [0.12, 0.16], [0.14, 0], [0, -0.2], [-0.14, 0]], 0.03, 0, 0, 0, wood(0x3d2616, 0.5));
        sp(g, 0.06, 0, 0.1, 0.05, bone, 1, 0.8, 0.6, 8); bx(g, 0.08, 0.025, 0.07, 0, -0.06, 0.03, brass());
        [-1, 1].forEach(s => { cy(g, 0.014, 0.018, 0.2, s * 0.06, 0.23, 0.06, horn, 6, 0, 0, -s * 0.2); cy(g, 0.01, 0.014, 0.17, s * 0.09, 0.4, 0.06, horn, 6, 0.1, 0, -s * 0.08); cy(g, 0.008, 0.011, 0.09, s * 0.085, 0.31, 0.1, horn, 5, 0.9); cy(g, 0.008, 0.011, 0.08, s * 0.09, 0.44, 0.03, horn, 5, -0.8); });
        return g;
    }
    function tjader() {
        const g = new T.Group(), blk = mt(0x1b2226, 0.6), grn = mt(0x1d4a40, 0.35, 0.3), brn = mt(0x4a3424, 0.8);
        bx(g, 0.5, 0.04, 0.24, 0, 0.02, 0, wood(OAK)); cy(g, 0.035, 0.045, 0.6, 0, 0.1, 0, brn, 7, 0, 0, HALF);
        [-0.06, 0.06].forEach(z => cy(g, 0.012, 0.012, 0.16, 0, 0.2, z, mt(0x6a5a44, 0.8), 5));
        sp(g, 0.2, 0, 0.42, 0, blk, 1.25, 1, 0.85); sp(g, 0.14, 0.14, 0.42, 0, grn, 1, 1.1, 0.9);
        cy(g, 0.06, 0.09, 0.26, 0.2, 0.64, 0, blk, 8, 0, 0, -0.5); sp(g, 0.075, 0.29, 0.78, 0, blk, 1, 1, 1, 10);
        co(g, 0.03, 0.09, 0.38, 0.77, 0, mt(0xe6dcc0, 0.6), 6, 0, 0, -HALF); sp(g, 0.022, 0.3, 0.82, 0.05, mt(0xc8102e, 0.5), 1, 1, 1, 6);
        const fan = new T.Mesh(new T.CircleGeometry(0.34, 14, 0, Math.PI), mt(0x1b2226, 0.6, 0.04, { side: T.DoubleSide })); fan.position.set(-0.26, 0.44, 0); fan.rotation.set(0, HALF, 0); fan.rotation.z = 0.2; g.add(fan);
        [-1, 1].forEach(s => sp(g, 0.17, -0.02, 0.42, s * 0.16, brn, 1.1, 0.7, 0.3));
        return g;
    }
    function huntingHorn() { const g = new T.Group(); to(g, 0.14, 0.018, 0, 0, 0, brass()); cy(g, 0.02, 0.1, 0.22, 0.17, -0.12, 0, brass(), 12, 0, 0, 0.9); cy(g, 0.012, 0.012, 0.16, -0.16, 0.08, 0, brass(), 6, 0, 0, -0.9); to(g, 0.17, 0.008, 0, 0.08, 0.01, mt(0x2f5a3a, 0.8), 0, 0, 0, Math.PI); return g; }
    /** Plagg som hänger från en krok. kind: rock | hatt | vaska | forklade | stall */
    function garment(kind, col) {
        const g = new T.Group(), f = cloth(col);
        if (kind === 'hatt') { cy(g, 0.11, 0.125, 0.12, 0, -0.04, 0.08, f, 12); cy(g, 0.2, 0.2, 0.015, 0, -0.1, 0.08, f, 14); cy(g, 0.127, 0.127, 0.03, 0, -0.08, 0.08, mt(0x2a2018, 0.7), 12); flat(g, [[0, 0], [0.03, 0.16], [-0.02, 0.2]], 0.005, 0.1, -0.06, 0.1, mt(0xc8742a, 0.8)); }
        else if (kind === 'vaska') { cy(g, 0.008, 0.008, 0.4, 0, -0.2, 0.03, mt(LEATHER, 0.7), 5); bx(g, 0.42, 0.3, 0.1, 0, -0.52, 0.06, mt(col, 0.7)); bx(g, 0.44, 0.14, 0.16, 0, -0.43, 0.06, mt(LEATHER, 0.6)); bx(g, 0.04, 0.05, 0.05, 0, -0.5, 0.14, brass()); }
        else if (kind === 'forklade') { bx(g, 0.02, 0.3, 0.02, -0.08, -0.15, 0.03, f); bx(g, 0.02, 0.3, 0.02, 0.08, -0.15, 0.03, f); bx(g, 0.3, 0.26, 0.02, 0, -0.42, 0.03, f); bx(g, 0.5, 0.62, 0.02, 0, -0.86, 0.03, f); bx(g, 0.2, 0.16, 0.02, 0, -0.8, 0.07, mt(0xf1ead6, 0.9)); }
        else {
            const body = cy(g, 0.17, kind === 'stall' ? 0.2 : 0.3, kind === 'stall' ? 1.55 : 1.3, 0, kind === 'stall' ? -0.86 : -0.75, 0.06, f, 10); body.scale.z = 0.36;
            sp(g, 0.19, 0, -0.12, 0.06, f, 1.15, 0.45, 0.4, 10);
            [-1, 1].forEach(s => { const a = cy(g, 0.065, 0.075, 0.9, s * 0.27, -0.6, 0.06, f, 8, 0, 0, s * 0.1); a.scale.z = 0.55; });
            if (kind === 'stall') { bx(g, 0.012, 1.0, 0.03, 0, -0.6, 0.16, brass()); bx(g, 0.14, 0.12, 0.03, -0.09, -0.45, 0.16, mt(0x26405f, 0.9)); }
            else bx(g, 0.012, 1.1, 0.03, 0.02, -0.75, 0.165, mt(0x1a1a1a, 0.6));
        }
        return g;
    }
    /** Hängare: bräda med krokar och plagg. items = [[kind, color], ...] */
    function coatRack(w, items, o = {}) {
        const g = new T.Group(), wm = o.white ? mt(WHITE, 0.5) : wood(OAK, 0.5);
        bx(g, w, 0.14, 0.03, 0, 0, 0, wm);
        if (o.shelf) { bx(g, w, 0.03, 0.3, 0, 0.1, 0.15, wm); [-w / 2 + 0.1, w / 2 - 0.1].forEach(x => bx(g, 0.03, 0.2, 0.26, x, 0, 0.13, iron(), 0.6)); }
        items.forEach((it, i) => { const x = -w / 2 + (i + 0.5) * w / items.length; cy(g, 0.012, 0.012, 0.1, x, 0, 0.06, brass(), 6, HALF); sp(g, 0.022, x, 0, 0.11, brass(), 1, 1, 1, 6); if (it) on(g, garment(it[0], it[1]), x, it[0] === 'hatt' ? 0.02 : -0.02, 0.06); });
        return g;
    }
    function boots(col = 0x2f3a22, h = 0.55) { const g = new T.Group(), m = mt(col, 0.55); [-0.13, 0.13].forEach((x, i) => { bx(g, 0.16, 0.1, 0.36, x, 0.05, 0.06, m); cy(g, 0.085, 0.08, h, x, 0.1 + h / 2, -0.04, m, 10, 0, 0, i ? 0.06 : -0.03); }); return g; }
    function dogBasket() { const g = new T.Group(), wk = mt(0xb58a52, 0.9); const b = cy(g, 0.52, 0.46, 0.26, 0, 0.13, 0, wk, 16); b.scale.z = 0.72; const c = cy(g, 0.44, 0.44, 0.1, 0, 0.24, 0, cloth(0xa0302a), 16); c.scale.z = 0.7; bx(g, 0.2, 0.05, 0.05, 0.1, 0.31, 0.1, mt(0xe6dcc0, 0.7), 0, 0.5); sp(g, 0.04, 0.02, 0.31, 0.15, mt(0xe6dcc0, 0.7)); sp(g, 0.04, 0.19, 0.31, 0.06, mt(0xe6dcc0, 0.7)); return g; }

    // ------------------------------------------------------------------
    // Köket och badrummet
    // ------------------------------------------------------------------
    function fridge() {
        const g = new T.Group(), en = mt(0xf0ecdc, 0.25, 0.1);
        bx(g, 0.92, 1.92, 0.78, 0, 0.12 + 0.96, 0, en); const top = cy(g, 0.39, 0.39, 0.92, 0, 2.04, 0, en, 16, 0, 0, HALF); top.scale.set(0.4, 1, 1);
        bx(g, 0.84, 0.1, 0.7, 0, 0.06, 0, mt(0x2a2a2a, 0.8)); bx(g, 0.93, 0.014, 0.07, 0, 1.55, 0.39, mt(0xb8b4a4, 0.5));
        bx(g, 0.04, 0.5, 0.05, 0.34, 1.2, 0.44, chrome()); bx(g, 0.2, 0.045, 0.07, -0.2, 1.75, 0.39, chrome());
        const tin = new T.Group(); bx(tin, 0.5, 0.26, 0.3, 0, 0.13, 0, mt(0xc8402e, 0.4, 0.2)); bx(tin, 0.3, 0.1, 0.07, 0, 0.14, 0.15, mt(0xf1ead6, 0.8)); on(g, tin, 0, 2.2, 0);
        return g;
    }
    function stove() {
        const g = new T.Group(), en = mt(0xf0ecdc, 0.25, 0.1), blk = mt(0x18181a, 0.5, 0.2);
        bx(g, 0.86, 1.1, 0.76, 0, 0.55, 0, en); bx(g, 0.86, 0.3, 0.06, 0, 1.25, -0.35, en);
        [[-0.2, -0.14], [0.2, -0.14], [0, 0.18]].forEach(([x, z]) => cy(g, 0.13, 0.13, 0.02, x, 1.11, z, blk, 14));
        [-0.24, 0, 0.24].forEach(x => cy(g, 0.035, 0.035, 0.03, x, 1.26, -0.31, blk, 8, HALF));
        bx(g, 0.62, 0.42, 0.07, 0, 0.56, 0.38, blk); bx(g, 0.66, 0.03, 0.04, 0, 0.86, 0.44, chrome()); bx(g, 0.8, 0.18, 0.07, 0, 0.14, 0.38, mt(0xdcd8c8, 0.4));
        const k = new T.Group(); sp(k, 0.14, 0, 0.1, 0, mt(0xc9cdd0, 0.2, 0.8), 1, 0.8, 1); co(k, 0.03, 0.14, 0.15, 0.13, 0, mt(0xc9cdd0, 0.2, 0.8), 8, 0, 0, -1.0); to(k, 0.09, 0.012, 0, 0.2, 0, mt(0x1a1a1a, 0.6), 0, 0, 0, Math.PI); on(g, k, -0.2, 1.12, -0.14);
        const p = new T.Group(); cy(p, 0.13, 0.13, 0.16, 0, 0.08, 0, mt(0xb3261e, 0.35, 0.1), 14); cy(p, 0.135, 0.135, 0.02, 0, 0.17, 0, mt(0xb3261e, 0.35, 0.1), 14); sp(p, 0.025, 0, 0.2, 0, mt(0x1a1a1a, 0.5)); on(g, p, 0.2, 1.12, -0.14);
        return g;
    }
    function wallCabinets(w, h, n, col) {
        const g = new T.Group(), m = mt(col, 0.45), d = 0.4;
        bx(g, w, h, d, 0, 0, 0, m);
        for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n; bx(g, w / n - 0.05, h - 0.06, 0.07, x, 0, d / 2, mt(col, 0.4)); sp(g, 0.022, x + (i % 2 ? -1 : 1) * (w / n / 2 - 0.09), -h / 2 + 0.14, d / 2 + 0.05, chrome(), 1, 1, 1, 6); }
        bx(g, w, 0.03, d + 0.02, 0, -h / 2 - 0.015, 0.01, mt(0xdcd8c8, 0.5));
        return g;
    }
    function kokssoffa(w = 2.2, col = 0x7a9a8a) {
        const g = new T.Group(), m = mt(col, 0.5);
        bx(g, w, 0.07, 0.6, 0, 0.6, 0, m); bx(g, w, 0.3, 0.56, 0, 0.42, 0, m); bx(g, w, 0.09, 0.05, 0, 1.35, -0.28, m);
        for (let i = 0; i <= 12; i++) cy(g, 0.016, 0.016, 0.7, -w / 2 + 0.08 + i * (w - 0.16) / 12, 0.98, -0.28, m, 5);
        [-1, 1].forEach(s => { bx(g, 0.07, 1.36, 0.07, s * (w / 2 - 0.035), 0.68, -0.28, m); bx(g, 0.07, 0.9, 0.07, s * (w / 2 - 0.035), 0.45, 0.27, m); bx(g, 0.06, 0.05, 0.6, s * (w / 2 - 0.035), 0.92, 0, m); });
        paint(g, w - 0.2, 0.52, 0, 0.7, 0.01, (q, cw, ch) => { for (let i = 0; i < 24; i++) { q.fillStyle = i % 3 === 0 ? '#b3261e' : i % 3 === 1 ? '#f1ead6' : '#2f4a6a'; q.fillRect(i * cw / 24, 0, cw / 24 + 1, ch); } }, { rx: -HALF, res: 128, rough: 1 });
        bx(g, w - 0.2, 0.07, 0.52, 0, 0.65, 0.01, cloth(0xb3261e));
        return g;
    }
    function wallClock(r = 0.24, col = 0xc8402e) {
        const g = new T.Group(); cy(g, r, r, 0.05, 0, 0, 0, mt(col, 0.4), 20, HALF);
        paint(g, r * 1.7, r * 1.7, 0, 0, 0.058, (q, w, h) => { q.fillStyle = '#f6f1e2'; q.beginPath(); q.arc(w / 2, h / 2, w / 2, 0, 7); q.fill(); q.fillStyle = '#1a1a1a'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; q.fillRect(w / 2 + Math.cos(a) * w * 0.4 - 2, h / 2 + Math.sin(a) * h * 0.4 - 2, 4, 4); } q.strokeStyle = '#1a1a1a'; q.lineWidth = 4; q.beginPath(); q.moveTo(w / 2, h / 2); q.lineTo(w * 0.36, h * 0.3); q.moveTo(w / 2, h / 2); q.lineTo(w * 0.76, h * 0.44); q.stroke(); }, { res: 64, alpha: true });
        return g;
    }
    function plateRack(w = 1.5) {
        const g = new T.Group(), m = mt(WHITE, 0.5);
        bx(g, w, 0.035, 0.16, 0, 0, 0.08, m); bx(g, w, 0.035, 0.03, 0, 0.1, 0.15, m); bx(g, w, 0.08, 0.02, 0, -0.06, 0.01, m);
        for (let i = 0; i < 5; i++) { const x = -w / 2 + (i + 0.5) * w / 5; cy(g, 0.15, 0.15, 0.02, x, 0.17, 0.07, mt(0xf4f0e4, 0.25), 18, HALF - 0.14); cy(g, 0.1, 0.1, 0.022, x, 0.17, 0.073, mt(K.pick([0x2f5f8a, 0x2f7a4a, 0xb3261e]), 0.3), 18, HALF - 0.14); }
        return g;
    }
    function bonad(w = 1.2, h = 0.5) {
        const g = new T.Group();
        paint(g, w, h, 0, 0, 0, (q, cw, ch) => { q.fillStyle = '#efe6d0'; q.fillRect(0, 0, cw, ch); q.fillStyle = '#b3261e'; for (let x = 6; x < cw - 6; x += 10) { q.fillRect(x, 6, 5, 5); q.fillRect(x, ch - 11, 5, 5); } for (let y = 6; y < ch - 6; y += 10) { q.fillRect(6, y, 5, 5); q.fillRect(cw - 11, y, 5, 5); } q.fillStyle = '#2f4a6a'; for (let l = 0; l < 2; l++) for (let x = 30; x < cw - 30; x += 9) if ((x * (l + 3)) % 5) q.fillRect(x, ch * (0.36 + l * 0.24), 6, 9); q.fillStyle = '#2f7a4a'; [[20, ch / 2], [cw - 26, ch / 2]].forEach(([x, y]) => { q.beginPath(); q.arc(x + 3, y, 7, 0, 7); q.fill(); }); }, { res: 256, rough: 1 });
        cy(g, 0.012, 0.012, w + 0.1, 0, h / 2 + 0.01, 0.01, wood(OAK), 6, 0, 0, HALF);
        return g;
    }
    function laundryBasket() { const g = new T.Group(); cy(g, 0.3, 0.24, 0.62, 0, 0.31, 0, mt(0xb58a52, 0.95), 14); to(g, 0.3, 0.02, 0, 0.62, 0, mt(0x9a7442, 0.9), HALF); sp(g, 0.26, 0, 0.62, 0, mt(0xf1ead6, 0.95), 1, 0.4, 1, 10); bx(g, 0.2, 0.05, 0.3, 0.12, 0.72, 0.06, cloth(0x2f5f8a), 0.2, 0.4, 0.3); return g; }
    function bathScale() { const g = new T.Group(); bx(g, 0.42, 0.07, 0.5, 0, 0.035, 0, mt(0x9fd0c4, 0.35)); bx(g, 0.22, 0.06, 0.12, 0, 0.09, -0.16, mt(0xf6f1e2, 0.3)); return g; }
    function towelStack(n = 4) { const g = new T.Group(); for (let i = 0; i < n; i++) bx(g, 0.42, 0.07, 0.3, 0, 0.035 + i * 0.07, 0, cloth(K.pick([0xf1ead6, 0xd9663f, 0x9fd0c4, 0xe9c23a]))); return g; }
    function duck() { const g = new T.Group(), y = mt(0xf2c81e, 0.4); sp(g, 0.07, 0, 0.05, 0, y, 1.2, 0.85, 1, 10); sp(g, 0.045, 0.06, 0.12, 0, y, 1, 1, 1, 8); co(g, 0.02, 0.05, 0.12, 0.115, 0, mt(0xe2661e, 0.5), 6, 0, 0, -HALF); return g; }

    // ------------------------------------------------------------------
    // Källaren
    // ------------------------------------------------------------------
    function boiler() {
        const g = new T.Group(), en = mt(0x6f8a86, 0.4, 0.25), ir = iron(), wh = mt(0xd8d4c6, 0.6);
        bx(g, 1.5, 2.1, 1.15, 0, 1.15, 0, en); bx(g, 1.6, 0.1, 1.25, 0, 0.05, 0, mt(0x3a3a3a, 0.9)); bx(g, 1.54, 0.06, 1.2, 0, 2.23, 0, ir);
        bx(g, 0.5, 0.4, 0.04, -0.3, 1.3, 0.59, ir); bx(g, 0.22, 0.12, 0.04, -0.3, 1.3, 0.63, lit(0xff7a1e, 1.5)); bx(g, 0.05, 0.14, 0.07, -0.02, 1.3, 0.63, ir);
        bx(g, 0.5, 0.26, 0.04, -0.3, 0.62, 0.59, ir);
        [[0.4, 1.75], [0.4, 1.4]].forEach(([x, y]) => { cy(g, 0.11, 0.11, 0.04, x, y, 0.59, mt(0xf6f1e2, 0.3), 14, HALF); bx(g, 0.014, 0.09, 0.04, x + 0.02, y + 0.02, 0.63, mt(0xa11c1c, 0.5), 0, 0, -0.6); });
        bx(g, 0.5, 0.34, 0.5, 0.42, 0.42, 0.78, mt(0xa02a20, 0.4, 0.3)); cy(g, 0.11, 0.11, 0.3, 0.42, 0.42, 0.62, ir, 10, HALF); cy(g, 0.03, 0.03, 0.6, 0.72, 0.3, 0.8, mt(0xb87a3a, 0.4, 0.6), 6, 0, 0, HALF);
        cy(g, 0.17, 0.17, 1.3, -0.3, 2.9, -0.2, ir, 12); cy(g, 0.17, 0.17, 0.7, -0.3, 3.5, -0.5, ir, 12, HALF);
        [[0.35, 0.3], [0.55, -0.1]].forEach(([x, z]) => { cy(g, 0.07, 0.07, 1.6, x, 3.0, z, wh, 8); cy(g, 0.085, 0.085, 0.06, x, 2.5, z, mt(0xa02a20, 0.5, 0.3), 8); });
        return g;
    }
    function washer() {
        const g = new T.Group(), en = mt(0xf0ecdc, 0.25, 0.1);
        cy(g, 0.44, 0.44, 0.9, 0, 0.65, 0, en, 20); cy(g, 0.45, 0.45, 0.05, 0, 1.12, 0, chrome(), 20); cy(g, 0.3, 0.3, 0.04, 0, 1.16, 0, en, 16); sp(g, 0.04, 0, 1.2, 0, mt(0x1a1a1a, 0.5));
        [0.6, 2.2, 3.8, 5.4].forEach(a => cy(g, 0.03, 0.025, 0.22, Math.cos(a) * 0.34, 0.11, Math.sin(a) * 0.34, chrome(), 6));
        bx(g, 0.05, 0.7, 0.05, 0.4, 1.4, -0.2, chrome()); [1.62, 1.74].forEach(y => cy(g, 0.05, 0.05, 0.5, 0.15, y, -0.2, mt(0xe8e2d0, 0.7), 10, 0, 0, HALF)); bx(g, 0.05, 0.3, 0.07, -0.12, 1.68, -0.2, chrome());
        bx(g, 0.2, 0.1, 0.08, 0, 0.9, 0.43, mt(0xb3261e, 0.4)); cy(g, 0.03, 0.03, 0.5, -0.4, 0.3, 0.2, mt(0x2a2a2a, 0.8), 6, 0.4);
        return g;
    }
    function zincTub() { const g = new T.Group(), z = mt(0x9aa2a4, 0.4, 0.7); const o = new T.Mesh(new T.CylinderGeometry(0.42, 0.34, 0.36, 18, 1, true), mt(0x9aa2a4, 0.4, 0.7, { side: T.DoubleSide })); o.position.y = 0.18; g.add(o); cy(g, 0.34, 0.34, 0.02, 0, 0.01, 0, z, 18); to(g, 0.42, 0.015, 0, 0.36, 0, z, HALF); bx(g, 0.34, 0.56, 0.03, 0.05, 0.4, -0.2, wood(PINE), -0.35); bx(g, 0.28, 0.3, 0.035, 0.05, 0.36, -0.185, z, -0.35); return g; }
    /** Tvättlina med plagg. items: s skjorta, b blåställ, h handduk, k kopia (mörkrum), l lakan */
    function clothesLine(len, items, o = {}) {
        const g = new T.Group(); cy(g, 0.006, 0.006, len, 0, 0, 0, mt(0xe8e2d0, 0.8), 5, 0, 0, HALF);
        items.split('').forEach((k, i, all) => {
            const x = -len / 2 + (i + 0.5) * len / all.length, pin = () => [-1, 1].forEach(s => bx(g, 0.02, 0.07, 0.02, x + s * (k === 'k' ? 0.08 : 0.15), 0, 0, wood(PINE)));
            if (k === 's' || k === 'b') { const f = cloth(k === 's' ? 0xf4f1e8 : 0x2f4f7a); bx(g, 0.44, 0.7, 0.02, x, -0.36, 0, f); [-1, 1].forEach(s => bx(g, 0.14, 0.52, 0.02, x + s * 0.3, -0.28, 0, f, 0, 0, s * 0.25)); if (k === 'b') [-1, 1].forEach(s => bx(g, 0.2, 0.6, 0.02, x + s * 0.11, -0.98, 0, f)); pin(); }
            else if (k === 'h') { bx(g, 0.4, 0.62, 0.02, x, -0.32, 0, cloth(K.pick([0xd9663f, 0x9fd0c4, 0xe9c23a, 0xf1ead6]))); pin(); }
            else if (k === 'l') { bx(g, 0.95, 0.95, 0.02, x, -0.48, 0, cloth(0xf4f1e8)); pin(); }
            else if (k === 'k') { paint(g, 0.3, 0.38, x, -0.2, 0.005, (o.prints || [K.PIC.portratt])[i % (o.prints || [1]).length], { res: 64, double: true }); pin(); }
        });
        return g;
    }
    function dartboard() {
        const g = new T.Group();
        bx(g, 1.0, 1.0, 0.04, 0, 0, 0, mt(0x8a6a44, 0.95)); cy(g, 0.36, 0.36, 0.05, 0, 0, 0.03, mt(0x1a1a1a, 0.8), 24, HALF);
        paint(g, 0.7, 0.7, 0, 0, 0.09, (q, w, h) => { [['#1a1a1a', 0.5], ['#2f7a3a', 0.47], ['#f1ead6', 0.43], ['#1a1a1a', 0.3], ['#b3261e', 0.27], ['#f1ead6', 0.23], ['#1a1a1a', 0.1], ['#2f7a3a', 0.06], ['#b3261e', 0.03]].forEach(([c, r]) => { q.fillStyle = c; q.beginPath(); q.arc(w / 2, h / 2, w * r, 0, 7); q.fill(); }); q.strokeStyle = '#c9c9c4'; q.lineWidth = 1; for (let i = 0; i < 10; i++) { const a = i / 10 * 3.1416; q.beginPath(); q.moveTo(w / 2 + Math.cos(a) * w * 0.47, h / 2 + Math.sin(a) * h * 0.47); q.lineTo(w / 2 - Math.cos(a) * w * 0.47, h / 2 - Math.sin(a) * h * 0.47); q.stroke(); } }, { res: 128, alpha: true });
        [[0.44, 0.3, 0xc8402e], [-0.42, -0.38, 0x2f5f8a], [0.58, -0.12, 0xc8402e], [-0.2, 0.46, 0x2f5f8a], [0.1, 0.05, 0xe2a52c]].forEach(([x, y, c]) => { cy(g, 0.008, 0.008, 0.16, x, y, 0.12, chrome(), 5, HALF - 0.25); co(g, 0.03, 0.07, x, y + 0.045, 0.21, mt(c, 0.6), 4, HALF - 0.25); });
        return g;
    }
    function bicycle() {
        const g = new T.Group(), fr = mt(0x1f3f2f, 0.35, 0.4), ty = mt(0x151515, 0.9), ch = chrome();
        [-0.52, 0.52].forEach(x => { to(g, 0.4, 0.025, x, 0.43, 0, ty); to(g, 0.36, 0.008, x, 0.43, 0, ch); for (let i = 0; i < 6; i++) cy(g, 0.004, 0.004, 0.72, x, 0.43, 0, ch, 4, 0, 0, i / 6 * Math.PI); to(g, 0.44, 0.012, x, 0.43, 0, fr, 0, 0, 0.4, Math.PI * 0.75); });
        const tube = (x0, y0, x1, y1, r = 0.02) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); cy(g, r, r, l, (x0 + x1) / 2, (y0 + y1) / 2, 0, fr, 6, 0, 0, Math.atan2(dy, dx) - HALF); };
        tube(-0.52, 0.43, -0.1, 0.4); tube(-0.1, 0.4, -0.22, 1.0); tube(-0.22, 0.95, 0.42, 0.98); tube(-0.1, 0.4, 0.42, 0.92); tube(0.52, 0.43, 0.4, 1.12); tube(-0.52, 0.43, -0.2, 0.92);
        bx(g, 0.28, 0.06, 0.16, -0.24, 1.05, 0, mt(LEATHER, 0.6)); cy(g, 0.012, 0.012, 0.5, 0.38, 1.15, 0, ch, 6, HALF); cy(g, 0.09, 0.09, 0.02, -0.1, 0.4, 0.04, ch, 12, HALF);
        bx(g, 0.3, 0.02, 0.14, -0.62, 0.88, 0, ch);
        return g;
    }
    function pingisbord() { const g = new T.Group(); bx(g, 2.3, 1.5, 0.05, 0, 0.78, 0, mt(0x1f4a3a, 0.7), -0.12); paint(g, 2.3, 1.5, 0, 0.78, 0.06, (q, w, h) => { q.fillStyle = '#1f4a3a'; q.fillRect(0, 0, w, h); q.strokeStyle = '#f1ead6'; q.lineWidth = 5; q.strokeRect(3, 3, w - 6, h - 6); q.beginPath(); q.moveTo(0, h / 2); q.lineTo(w, h / 2); q.stroke(); }, { rx: -0.12, res: 128 }); return g; }
    function bar() {
        const g = new T.Group(), pine = wood(PINE, 0.45);
        bx(g, 2.0, 1.25, 0.55, 0, 0.625, 0, pine); bx(g, 2.2, 0.06, 0.75, 0, 1.28, 0.04, wood(OAK, 0.35));
        paint(g, 1.84, 0.9, 0, 0.68, 0.31, (q, w, h) => { q.fillStyle = '#8a1f22'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(0,0,0,0.35)'; q.lineWidth = 2; for (let i = -6; i < 14; i++) { q.beginPath(); q.moveTo(i * w / 8, 0); q.lineTo(i * w / 8 + h, h); q.moveTo(i * w / 8, h); q.lineTo(i * w / 8 + h, 0); q.stroke(); } q.fillStyle = '#d9b03a'; for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { q.beginPath(); q.arc(i * w / 8 + (j % 2 ? w / 16 : 0), (j + 0.5) * h / 4, 3, 0, 7); q.fill(); } }, { res: 256 });
        cy(g, 0.02, 0.02, 1.9, 0, 0.22, 0.34, brass(), 8, 0, 0, HALF);
        [[-0.7, 0x2f5a3a], [-0.52, 0x6a4a2a], [-0.36, 0xdcd8c8]].forEach(([x, c]) => { cy(g, 0.045, 0.045, 0.24, x, 1.43, -0.05, mt(c, 0.2, 0.1), 10); cy(g, 0.018, 0.03, 0.1, x, 1.6, -0.05, mt(c, 0.2, 0.1), 8); });
        [0.1, 0.24, 0.38].forEach(x => cy(g, 0.035, 0.025, 0.1, x, 1.36, 0.05, glass(), 10));
        on(g, K.tableLamp(0x2f5a3a, 0xc8402e, 0.9), 0.75, 1.31, -0.05);
        return g;
    }
    function applianceBench() {
        const g = new T.Group(), pine = wood(PINE, 0.5);
        bx(g, 1.2, 0.05, 0.5, 0, 0.9, 0, pine); bx(g, 1.2, 0.04, 0.46, 0, 0.3, 0, pine); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bx(g, 0.06, 0.9, 0.06, a * 0.55, 0.45, b * 0.2, pine));
        const tag = (x, y, z) => bx(g, 0.1, 0.06, 0.07, x, y, z, mt(0xf1ead6, 0.9), 0, 0, 0.2);
        bx(g, 0.3, 0.2, 0.18, -0.38, 1.02, 0, chrome()); [-0.07, 0.07].forEach(k => bx(g, 0.1, 0.03, 0.14, -0.38 + k, 1.13, 0, mt(0x8a5a2a, 0.8))); tag(-0.38, 1.0, 0.095);
        cy(g, 0.1, 0.13, 0.04, 0.05, 0.94, 0, iron(), 12); cy(g, 0.02, 0.02, 0.26, 0.05, 1.08, 0, iron(), 6); to(g, 0.16, 0.012, 0.05, 1.28, 0.02, chrome()); for (let i = 0; i < 4; i++) bx(g, 0.3, 0.02, 0.004, 0.05, 1.28, 0.02, mt(0x9aa2a4, 0.3, 0.7), 0, 0, i * 0.785); tag(0.05, 0.98, 0.14);
        cy(g, 0.15, 0.17, 0.2, 0.42, 1.02, 0, mt(0xe9e2d0, 0.3), 14); cy(g, 0.16, 0.12, 0.16, 0.42, 1.2, 0, chrome(), 14); bx(g, 0.05, 0.3, 0.05, 0.56, 1.2, -0.05, mt(0xe9e2d0, 0.3), 0, 0, -0.3); tag(0.42, 1.02, 0.175);
        bx(g, 0.34, 0.26, 0.24, -0.3, 0.45, 0, mt(0x5a6a4a, 0.5)); cy(g, 0.08, 0.08, 0.07, -0.3, 0.46, 0.12, mt(0xc9b46a, 0.6), 12, HALF); bx(g, 0.36, 0.3, 0.3, 0.25, 0.47, 0, mt(0xb58a52, 0.9));
        return g;
    }
    function filingCabinet() { const g = new T.Group(), m = mt(0x7d8a86, 0.45, 0.35); bx(g, 0.8, 2.0, 0.75, 0, 1.0, 0, m); for (let i = 0; i < 4; i++) { const y = 0.28 + i * 0.48; bx(g, 0.72, 0.42, 0.07, 0, y, 0.375, mt(0x8a9792, 0.45, 0.35)); bx(g, 0.24, 0.03, 0.05, 0, y + 0.08, 0.43, chrome()); bx(g, 0.16, 0.07, 0.07, 0, y - 0.06, 0.405, mt(0xf1ead6, 0.9)); } return g; }
    function rollBin() { const g = new T.Group(); cy(g, 0.22, 0.18, 0.55, 0, 0.275, 0, mt(0x5a6a4a, 0.6, 0.3), 12); for (let i = 0; i < 6; i++) { const a = i * 1.05; cy(g, 0.035, 0.035, 0.9 + K.rnd() * 0.3, Math.cos(a) * 0.09, 0.7, Math.sin(a) * 0.09, mt(i % 2 ? 0xf1ead6 : 0x9fb8d0, 0.9), 8, Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); } return g; }
    function cameraShelf() {
        const g = new T.Group(), w = wood(OAK, 0.6);
        bx(g, 1.3, 0.04, 0.3, 0, 0, 0.15, w); [-0.5, 0.5].forEach(x => bx(g, 0.03, 0.2, 0.24, x, -0.1, 0.12, iron(), 0.5));
        [[-0.4, 0x1a1a1a], [0, 0x3a2a1a], [0.4, 0x1a1a1a]].forEach(([x, c], i) => { bx(g, 0.26, 0.17, 0.1, x, 0.105, 0.14, mt(c, 0.6)); cy(g, 0.055, 0.055, 0.1 + i * 0.03, x + 0.02, 0.1, 0.22, chrome(), 12, HALF); cy(g, 0.04, 0.04, 0.02, x + 0.02, 0.1, 0.28 + i * 0.015, mt(0x10161c, 0.1, 0.4), 12, HALF); bx(g, 0.08, 0.04, 0.05, x - 0.06, 0.21, 0.14, chrome()); });
        return g;
    }
    function tripod(h = 1.5) { const g = new T.Group(), m = mt(0x2a2a2a, 0.5, 0.4); [0.5, 2.6, 4.7].forEach(a => cy(g, 0.016, 0.012, h, Math.cos(a) * 0.2, h / 2 - 0.02, Math.sin(a) * 0.2, m, 5, Math.sin(a) * 0.27, 0, -Math.cos(a) * 0.27)); cy(g, 0.04, 0.04, 0.08, 0, h, 0, m, 8); return g; }
    function workbench() {
        const g = new T.Group(), pine = wood(PINE, 0.55), ir = iron();
        bx(g, 2.2, 0.09, 0.7, 0, 1.0, 0, pine); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bx(g, 0.09, 0.96, 0.09, a * 1.0, 0.48, b * 0.28, pine)); bx(g, 2.0, 0.04, 0.6, 0, 0.3, 0, pine); bx(g, 0.6, 0.18, 0.5, -0.6, 0.85, 0.05, pine); sp(g, 0.025, -0.6, 0.85, 0.31, brass());
        bx(g, 0.2, 0.14, 0.24, 0.85, 1.12, 0.2, ir); bx(g, 0.06, 0.16, 0.2, 0.85, 1.22, 0.36, ir); cy(g, 0.012, 0.012, 0.3, 0.85, 1.14, 0.42, chrome(), 5, 0, 0, HALF);
        bx(g, 0.34, 0.1, 0.1, -0.1, 1.1, 0.05, mt(0x18181a, 0.4, 0.3)); bx(g, 0.1, 0.07, 0.09, 0.02, 1.2, 0.05, mt(0x18181a, 0.4, 0.3)); [-0.2, -0.08, 0.02].forEach(x => cy(g, 0.035, 0.035, 0.02, x, 1.07, 0.11, mt(0xa02a20, 0.5), 10, HALF));
        cy(g, 0.012, 0.012, 0.3, 0.4, 1.07, 0.1, chrome(), 5, HALF, 0.5); cy(g, 0.022, 0.022, 0.12, 0.33, 1.07, -0.03, wood(OAK), 6, HALF, 0.5);
        on(g, crate(0.5, 0.26, 0.4, 0x8a9aa0), -0.5, 0.32, 0); on(g, crate(0.4, 0.2, 0.36, 0xb3402e), 0.35, 0.32, 0.02);
        return g;
    }
    function pegboard(w = 2.0, h = 1.0) {
        const g = new T.Group();
        paint(g, w, h, 0, 0, 0, (q, cw, ch) => { q.fillStyle = '#c9b48a'; q.fillRect(0, 0, cw, ch); q.fillStyle = 'rgba(0,0,0,0.2)'; for (let x = 6; x < cw; x += 10) for (let y = 6; y < ch; y += 10) q.fillRect(x, y, 2, 2); q.fillStyle = '#3a3a3a'; q.fillRect(cw * 0.08, ch * 0.2, cw * 0.035, ch * 0.6); q.fillRect(cw * 0.05, ch * 0.2, cw * 0.1, ch * 0.14); q.fillStyle = '#8a5a2a'; q.fillRect(cw * 0.22, ch * 0.24, cw * 0.2, ch * 0.1); q.fillStyle = '#9aa2a4'; q.fillRect(cw * 0.2, ch * 0.34, cw * 0.26, ch * 0.2); q.fillStyle = '#a02a20'; q.fillRect(cw * 0.54, ch * 0.2, cw * 0.03, ch * 0.5); q.fillRect(cw * 0.6, ch * 0.2, cw * 0.03, ch * 0.42); q.fillStyle = '#3a3a3a'; q.fillRect(cw * 0.545, ch * 0.5, cw * 0.02, ch * 0.3); q.fillRect(cw * 0.605, ch * 0.5, cw * 0.02, ch * 0.24); q.strokeStyle = '#3a3a3a'; q.lineWidth = 5; q.beginPath(); q.arc(cw * 0.8, ch * 0.4, ch * 0.16, 0.6, 5.6); q.stroke(); q.fillRect(cw * 0.79, ch * 0.5, cw * 0.025, ch * 0.34); }, { res: 256 });
        bx(g, w + 0.06, h + 0.06, 0.02, 0, 0, -0.04, wood(OAK));
        return g;
    }

    // ------------------------------------------------------------------
    // Vinden, pojkrummet, hallen
    // ------------------------------------------------------------------
    /** Snedtak som reser sig från bakväggen mot betraktaren, med takstolar och takfönster. */
    function slopedRoof(y0 = 3.6, ang = 0.72, winX = 2.6) {
        const g = new T.Group(), len = 6.4, s = Math.sin(ang), c = Math.cos(ang), rx = HALF - ang;
        const at = (d, n = 0) => [y0 + s * d - c * n, -3.5 + c * d + s * n];
        const [my, mz] = at(len / 2);
        paint(g, 23.4, len, 0, my, mz, (q, w, h) => { q.fillStyle = '#7a5632'; q.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 6) { q.fillStyle = 'rgba(0,0,0,' + (0.12 + 0.12 * K.rnd()) + ')'; q.fillRect(x, 0, 1.5, h); if (K.rnd() < 0.3) { q.fillStyle = 'rgba(255,220,170,0.08)'; q.fillRect(x + 2, 0, 3, h); } } }, { rx, res: 512, rough: 0.9 });
        const rafter = wood(0x4a3220, 0.8), [ry, rz] = at(len / 2, 0.1);
        for (let x = -9.6; x <= 9.61; x += 2.4) bx(g, 0.17, len, 0.2, x, ry, rz, rafter, rx);
        const [by, bz] = at(0.06, 0.1); bx(g, 23.4, 0.14, 0.2, 0, by, bz, rafter, rx);
        const [wy, wz] = at(0.78, 0.05), fr = mt(0x2e2218, 0.7);
        paint(g, 1.25, 0.95, winX, wy, wz, (q, w, h) => { q.fillStyle = '#0a1326'; q.fillRect(0, 0, w, h); q.fillStyle = '#dfe8ff'; for (let i = 0; i < 40; i++) q.fillRect(K.rnd() * w, K.rnd() * h, K.rnd() < 0.2 ? 2 : 1, K.rnd() < 0.2 ? 2 : 1); q.fillStyle = '#f3ecd0'; q.beginPath(); q.arc(w * 0.7, h * 0.4, w * 0.08, 0, 7); q.fill(); q.fillStyle = '#0a1326'; q.beginPath(); q.arc(w * 0.74, h * 0.37, w * 0.07, 0, 7); q.fill(); }, { rx, glow: true, res: 128 });
        const [fy, fz] = at(0.78, 0.09);
        [[1.4, 0.09, 0, 0.52], [1.4, 0.09, 0, -0.52], [0.09, 1.0, -0.67, 0], [0.09, 1.0, 0.67, 0], [0.05, 1.0, 0, 0]].forEach(([w, h, dx, dd]) => { const [yy, zz] = at(0.78 + dd, 0.09); bx(g, w, h, 0.08, winX + dx, dd ? yy : fy, dd ? zz : fz, fr, rx); });
        return put(g, 0, 0, 0, { soft: true });
    }
    function trunk(w = 1.4) {
        const g = new T.Group(), b = mt(0x4a3524, 0.7), st = mt(LEATHER, 0.6);
        bx(g, w, 0.5, 0.7, 0, 0.25, 0, b); const lid = cy(g, 0.35, 0.35, w, 0, 0.5, 0, b, 14, 0, 0, HALF); lid.scale.set(0.42, 1, 1);
        [-0.32, 0.32].forEach(k => { bx(g, 0.07, 0.52, 0.76, k * w, 0.26, 0, st); const s = cy(g, 0.38, 0.38, 0.07, k * w, 0.5, 0, st, 14, 0, 0, HALF); s.scale.set(0.45, 1, 1); });
        bx(g, 0.1, 0.12, 0.07, 0, 0.46, 0.35, brass()); [[-1, 0.04], [1, 0.04], [-1, 0.46], [1, 0.46]].forEach(([a, y]) => bx(g, 0.08, 0.08, 0.08, a * (w / 2 - 0.04), y, 0.345, brass()));
        return g;
    }
    function telescope() {
        const g = tripod(1.25);
        const t = new T.Group(); cy(t, 0.07, 0.07, 1.15, 0, 0, 0, mt(0xf0ecdc, 0.3, 0.2), 12, 0, 0, HALF); cy(t, 0.08, 0.08, 0.1, 0.56, 0, 0, mt(0x1a1a1a, 0.5), 12, 0, 0, HALF); cy(t, 0.03, 0.03, 0.2, -0.64, 0, 0, mt(0x1a1a1a, 0.5), 8, 0, 0, HALF); cy(t, 0.02, 0.02, 0.4, 0.1, 0.1, 0, mt(0x1a1a1a, 0.5), 6, 0, 0, HALF);
        t.position.y = 1.36; t.rotation.z = 0.85; g.add(t);
        return g;
    }
    function rockingHorse() {
        const g = new T.Group(), w = mt(0xd8c8a8, 0.6), red = mt(0xb3261e, 0.5);
        [-0.16, 0.16].forEach(z => to(g, 0.85, 0.03, 0, 0.86, z, red, 0, 0, -HALF - 0.6, 1.2));
        sp(g, 0.24, 0, 0.72, 0, w, 1.6, 0.9, 0.7); cy(g, 0.1, 0.13, 0.4, 0.36, 0.98, 0, w, 8, 0, 0, -0.6); sp(g, 0.11, 0.5, 1.16, 0, w, 1.5, 0.9, 0.8);
        [[-0.25, -0.12], [-0.25, 0.12], [0.25, -0.12], [0.25, 0.12]].forEach(([x, z]) => cy(g, 0.035, 0.03, 0.5, x, 0.4, z, w, 6, 0, 0, x > 0 ? -0.25 : 0.25));
        bx(g, 0.26, 0.05, 0.3, -0.02, 0.92, 0, red); cy(g, 0.02, 0.02, 0.3, -0.42, 0.72, 0, mt(0x3a2a1a, 0.9), 5, 0, 0, 0.9); bx(g, 0.02, 0.2, 0.02, 0.4, 1.2, 0, mt(0x3a2a1a, 0.9), 0, 0, -0.6);
        return g;
    }
    function skis() { const g = new T.Group(), w = wood(0x8a5a2a, 0.4); [-0.08, 0.08].forEach((x, i) => { bx(g, 0.09, 2.5, 0.025, x, 1.25, i * 0.03, w); bx(g, 0.09, 0.2, 0.025, x, 2.56, i * 0.03 + 0.03, w, 0.35); bx(g, 0.1, 0.12, 0.04, x, 1.1, i * 0.03 + 0.02, iron()); }); [-0.22, 0.24].forEach(x => { cy(g, 0.012, 0.012, 1.9, x, 0.95, 0.05, mt(0xc79a5a, 0.5), 5); to(g, 0.06, 0.008, x, 0.14, 0.05, mt(LEATHER, 0.6), HALF); }); return g; }
    /** Modellflygplan. kind: draken | tunnan | lansen */
    function modelPlane(kind) {
        const g = new T.Group(), grey = mt(kind === 'tunnan' ? 0xb8bcc0 : kind === 'lansen' ? 0x5a6a4a : 0xc9cdd0, 0.35, 0.5), dk = mt(0x1a2026, 0.3, 0.3);
        if (kind === 'draken') { flat(g, [[0.5, 0], [0.12, 0.12], [-0.12, 0.26], [-0.42, 0.42], [-0.5, 0.42], [-0.5, -0.42], [-0.42, -0.42], [-0.12, -0.26], [0.12, -0.12]], 0.025, 0, 0, 0, grey, HALF); cy(g, 0.05, 0.06, 0.9, 0.05, 0.03, 0, grey, 10, 0, 0, HALF); co(g, 0.05, 0.22, 0.6, 0.03, 0, dk, 10, 0, 0, -HALF); flat(g, [[-0.5, 0], [-0.2, 0], [-0.44, 0.24], [-0.52, 0.24]], 0.02, 0, 0.05, -0.01, grey); sp(g, 0.045, 0.22, 0.07, 0, dk, 2.2, 0.8, 0.8, 8); }
        else if (kind === 'tunnan') { sp(g, 0.14, 0, 0, 0, grey, 2.3, 1, 1); cy(g, 0.03, 0.05, 0.5, -0.45, 0.08, 0, grey, 8, 0, 0, HALF); flat(g, [[0.1, 0.1], [-0.12, 0.55], [-0.26, 0.55], [-0.12, 0.1], [-0.12, -0.1], [-0.26, -0.55], [-0.12, -0.55], [0.1, -0.1]], 0.02, 0, 0, 0, grey, HALF); flat(g, [[-0.7, 0.08], [-0.52, 0.08], [-0.66, 0.3], [-0.74, 0.3]], 0.02, 0, 0, -0.01, grey); bx(g, 0.1, 0.012, 0.36, -0.68, 0.2, 0, grey); sp(g, 0.06, 0.12, 0.1, 0, dk, 1.8, 0.8, 0.8, 8); cy(g, 0.07, 0.07, 0.02, 0.32, 0, 0, dk, 10, 0, 0, HALF); }
        else { cy(g, 0.055, 0.07, 1.0, 0, 0, 0, grey, 10, 0, 0, HALF); co(g, 0.055, 0.2, 0.6, 0, 0, dk, 10, 0, 0, -HALF); flat(g, [[0.12, 0.06], [-0.18, 0.56], [-0.32, 0.56], [-0.16, 0.06], [-0.16, -0.06], [-0.32, -0.56], [-0.18, -0.56], [0.12, -0.06]], 0.02, 0, 0, 0, grey, HALF); flat(g, [[-0.5, 0.05], [-0.28, 0.05], [-0.46, 0.3], [-0.54, 0.3]], 0.02, 0, 0, -0.01, grey); bx(g, 0.12, 0.012, 0.4, -0.46, 0.06, 0, grey); sp(g, 0.05, 0.2, 0.06, 0, dk, 2.6, 0.8, 0.8, 8); }
        return g;
    }
    function pennants(w, n) { const g = new T.Group(); cy(g, 0.005, 0.005, w, 0, 0, 0, mt(0xe8e2d0, 0.8), 4, 0, 0, HALF); for (let i = 0; i < n; i++) flat(g, [[-0.1, 0], [0.1, 0], [0, -0.3]], 0.006, -w / 2 + (i + 0.5) * w / n, 0, 0, mt([0x1d5f9e, 0xe9c23a, 0xb3261e, 0x2f7a4a, 0xf1ead6][i % 5], 0.8)); return g; }
    function tableHockey() {
        const g = new T.Group();
        bx(g, 1.2, 0.12, 0.72, 0, 0.06, 0, mt(0xf0ecdc, 0.4)); bx(g, 1.2, 0.08, 0.03, 0, 0.16, -0.345, mt(0xf0ecdc, 0.4)); bx(g, 1.2, 0.08, 0.03, 0, 0.16, 0.345, mt(0xf0ecdc, 0.4)); [-0.585, 0.585].forEach(x => bx(g, 0.03, 0.08, 0.72, x, 0.16, 0, mt(0xf0ecdc, 0.4)));
        paint(g, 1.14, 0.66, 0, 0.15, 0, (q, w, h) => { q.fillStyle = '#eef2f4'; q.fillRect(0, 0, w, h); q.fillStyle = '#b3261e'; q.fillRect(w / 2 - 2, 0, 4, h); q.fillStyle = '#1d5f9e'; q.fillRect(w * 0.33, 0, 3, h); q.fillRect(w * 0.67, 0, 3, h); q.strokeStyle = '#b3261e'; q.lineWidth = 2; q.beginPath(); q.arc(w / 2, h / 2, h * 0.16, 0, 7); q.stroke(); }, { rx: -HALF, res: 128 });
        [[-0.4, -0.15, 0xe9c23a], [-0.2, 0.12, 0xe9c23a], [0.05, -0.05, 0xe9c23a], [-0.5, 0.02, 0xe9c23a], [0.4, 0.15, 0xb3261e], [0.2, -0.14, 0xb3261e], [-0.05, 0.2, 0xb3261e], [0.5, 0, 0xb3261e]].forEach(([x, z, c], i) => { bx(g, 0.04, 0.09, 0.02, x, 0.2, z, mt(c, 0.5)); if (i !== 7) sp(g, 0.018, x, 0.26, z, mt(0xe8c8a0, 0.6), 1, 1, 1, 6); });
        [-0.2, 0, 0.2].forEach(z => { cy(g, 0.008, 0.008, 0.3, -0.72, 0.1, z, chrome(), 5, 0, 0, HALF); sp(g, 0.022, -0.87, 0.1, z, mt(0xe9c23a, 0.5), 1, 1, 1, 6); cy(g, 0.008, 0.008, 0.3, 0.72, 0.1, z + 0.08, chrome(), 5, 0, 0, HALF); sp(g, 0.022, 0.87, 0.1, z + 0.08, mt(0xb3261e, 0.5), 1, 1, 1, 6); });
        return g;
    }
    function football() { const g = new T.Group(); sp(g, 0.17, 0, 0.17, 0, mt(0x8a5a2a, 0.6), 1, 1, 1, 12); to(g, 0.17, 0.006, 0, 0.17, 0, mt(0x3a2a1a, 0.8)); to(g, 0.17, 0.006, 0, 0.17, 0, mt(0x3a2a1a, 0.8), HALF); return g; }
    function globe() { const g = new T.Group(); cy(g, 0.12, 0.14, 0.03, 0, 0.015, 0, wood(OAK), 12); cy(g, 0.012, 0.012, 0.14, 0, 0.1, 0, brass(), 6); sp(g, 0.17, 0, 0.33, 0, mt(0x3f7fa8, 0.4), 1, 1, 1, 16); [[0.1, 0.38, 0.11], [-0.08, 0.3, 0.14], [0.02, 0.42, -0.14], [-0.13, 0.36, -0.08]].forEach(([x, y, z]) => sp(g, 0.07, x * 0.82, y, z * 0.82, mt(0x6a9a4a, 0.6), 1, 1, 0.5, 6)); to(g, 0.19, 0.008, 0, 0.33, 0, brass(), 0, 0.4, 0, Math.PI); return g; }
    function hatShelf() {
        const g = coatRack(2.2, [['rock', 0xb8a27a], ['rock', 0x5a3a22], null, ['rock', 0x39424a], ['vaska', 0x6a4a2a]], { shelf: true });
        on(g, garment('hatt', 0x5a5650), -0.7, 0.26, 0.08); const helm = new T.Group(); const h = new T.Mesh(new T.SphereGeometry(0.17, 14, 8, 0, 6.283, 0, HALF), mt(0xf0ecdc, 0.3)); helm.add(h); bx(helm, 0.36, 0.03, 0.2, 0, 0.0, 0.1, mt(0xf0ecdc, 0.3)); [-1, 1].forEach(s => bx(helm, 0.02, 0.16, 0.14, s * 0.17, -0.07, 0, mt(LEATHER, 0.6))); on(g, helm, 0.5, 0.2, 0.15);
        bx(g, 0.4, 0.14, 0.26, -0.1, 0.185, 0.16, mt(0x2f5f8a, 0.8));
        return g;
    }
    function umbrellaStand() { const g = new T.Group(); const o = new T.Mesh(new T.CylinderGeometry(0.16, 0.14, 0.6, 14, 1, true), mt(0xc9a03c, 0.3, 0.7, { side: T.DoubleSide })); o.position.y = 0.3; g.add(o); cy(g, 0.14, 0.14, 0.02, 0, 0.01, 0, brass(), 14); [[0.04, 0.1, 0x1a1a1a], [-0.05, -0.12, 0x2f3f5a]].forEach(([x, r, c]) => { co(g, 0.05, 0.85, x, 0.62, 0, mt(c, 0.7), 8, Math.PI, 0, r); cy(g, 0.012, 0.012, 0.3, x - r * 0.9, 1.15, 0, wood(OAK), 5, 0, 0, r); to(g, 0.04, 0.012, x - r * 1.2 + 0.04, 1.3, 0, wood(OAK), 0, 0, 0, Math.PI); }); return g; }
    function shoeRack() { const g = new T.Group(), w = wood(TEAK); bx(g, 1.1, 0.03, 0.34, 0, 0.3, 0, w); bx(g, 1.1, 0.03, 0.34, 0, 0.06, 0, w); [-0.52, 0.52].forEach(x => bx(g, 0.04, 0.34, 0.34, x, 0.17, 0, w)); [[-0.35, 0x1a1a1a], [0.0, 0x5a3a22], [0.34, 0x1a1a1a]].forEach(([x, c], i) => on(g, boots(c, i === 2 ? 0.3 : 0.1), x, i === 2 ? 0.075 : 0.315, 0, 0, 0.8)); return g; }

    // ==================================================================
    // RUMMEN
    // ==================================================================
    const FP = () => window.FurniturePack1961;
    const ROOMS = {

        // ---- Bottenplan: matsal & finrum -------------------------------
        villa_matsal(R) {
            const teak = wood(TEAK, 0.32);
            K.ceiling(4.15, 0xf3efe4);
            cord(0.8, -1.5, 3.5, 4.15); cord(1.85, -1.4, 3.15, 4.15);
            // Soffgruppen samlas till vänster om matsalsbordet
            K.move('gron_soffgrupp', -3.2, -1.62);
            put(K.armchair(0xa8862a, TEAK, { pillow: 0x2f5a4a }), -1.15, -1.75, -0.6);
            const st = sideTable(0.7, 0.28); on(st, K.tableLamp(0x8a2a22, 0xf1e6c8), 0, 0.7, 0); put(st, -4.72, -1.95);
            K.rug(-2.85, -0.75, 4.6, 1.9, 'rya', [0x6a2a1e, 0xb8642a, 0xd9a23a]);
            // Matsalsbordet under Bubble-lamporna
            const tb = K.tableRect(2.5, 0.95, 0.98, teak, { cloth: 0xf1ead6 });
            on(tb, candlestick(), -0.45, 0.99, 0); on(tb, candlestick(), 0.45, 0.99, 0); on(tb, fruitBowl(), 0, 0.99, 0);
            put(tb, 2.05, -1.7);
            [[1.4, -2.4, 0], [2.7, -2.4, 0], [1.4, -1.05, Math.PI], [2.7, -1.05, Math.PI], [0.52, -1.7, HALF], [3.58, -1.7, -HALF]].forEach(([x, z, ry]) => put(K.diningChair(teak), x, z, ry));
            K.rug(2.05, -1.5, 4.0, 1.9, 'pers', [0x7a2a22, 0xd8c49a, 0x1f3f5c]);
            // Väggen fylls ut
            put(K.moraClock(0x6f8f96), -4.84, -3.22);
            put(K.plantStand('svarmor', 0.7, 0.9), 4.95, -3.05);
            const lamp = K.tableLamp(0x8a2a22, 0xf1e6c8, 1.1); put(lamp, 4.12, -3.1, 0, { y: 1.04, shadow: false });
            [[2.15, 0x3f6f8a, 0.3], [2.4, 0xd9a23a, 0.22], [2.62, 0xe9e2d0, 0.36]].forEach(([x, c, h]) => put(vase(c, h), x, -3.1, 0, { y: 1.04, shadow: false }));
            K.picture(4.78, 2.5, 0.48, 0.62, 'portratt', { frame: 0xb8902e, gilt: true });
            // Vänster flygel: bokhyllan
            put(K.bookcase(2.2, 3.0, 0.42, 5, teak, { fill: 'bmbmb' }), -8.3, -3.26);
            put(K.plant('fikus', 1.25, 0xe9e2d0), -10.0, -2.9);
            // Höger flygel: läshörna vid fönstret
            K.windowBack(8.7, 2.4, 2.3, 2.0, { cur: 0x2f4a3a, long: true, kappa: 0x2f4a3a });
            put(K.armchair(0x7a2a22, TEAK, { plad: 0xd8c49a }), 9.1, -2.3, -0.5);
            put(K.floorLamp(0xe9dfc4), 10.15, -2.85);
            put(K.plantStand('ormbunke', 0.85, 0.9), 7.4, -3.0);
            light(R, 9.6, 2.2, -2.2, 0xffd9a0, 0.4, 5);
            K.spot('matsal_bord', 'Matsalsbordet (dukat)', 2.05, 1.14, -1.7, 2.6, 0.42, 0.95, 'front');
            K.spot('golvur_mora', 'Moraklockan', -4.84, 1.5, -3.15, 0.75, 3.0, 0.5, 'front');
        },

        // ---- Bottenplan: kök -------------------------------------------
        villa_kok(R) {
            K.ceiling(4.15, 0xf3efe4);
            K.pendant(-1.6, -1.7, 4.15, 0.55, 'klot', 0, { r: 0.26 });
            put(fridge(), -4.28, -3.05);
            put(wallCabinets(3.56, 0.86, 4, 0xbfd6b4), -1.63, -3.26, 0, { y: 3.08, shadow: false });
            put(stove(), 0.72, -3.05);
            hang(bonad(1.15, 0.5), 1.0, 2.75);
            K.windowBack(2.9, 2.5, 1.9, 1.5, { cafe: 0xf1ead6, cafePattern: K.PATTERN.ruta('#f1ead6', '#b3261e'), kappa: 0xf1ead6, kappaPattern: K.PATTERN.ruta('#f1ead6', '#b3261e'), plants: ['pelargon', 'pelargon'] });
            put(K.wardrobe(0.95, 3.0, 0.6, 1, mt(0xe9e4d0, 0.5), { vent: true }), 4.42, -3.15);
            K.rug(-1.6, -1.35, 4.2, 1.0, 'trasa', [0xb3261e, 0xf1ead6, 0x2f4a6a, 0xd9a23a]);
            // Vänster: kökssoffan
            put(kokssoffa(2.3, 0x7a9a8a), -8.3, -3.1);
            hang(plateRack(1.7), -8.3, 2.55); hang(wallClock(0.25, 0xc8402e), -9.75, 2.9);
            K.rug(-8.3, -1.9, 2.6, 1.0, 'trasa', [0x2f4a6a, 0xf1ead6, 0x7a9a8a]);
            const tool = new T.Group(); bx(tool, 0.56, 0.22, 0.26, 0, 0.11, 0, mt(0xa02a20, 0.45, 0.3)); to(tool, 0.1, 0.012, 0, 0.26, 0, chrome(), 0, 0, 0, Math.PI); put(tool, -6.85, -2.85, 0.2);
            // Höger: serveringsgången
            put(K.wardrobe(1.5, 3.1, 0.6, 2, mt(0xe9e4d0, 0.5)), 7.75, -3.15);
            hang(coatRack(1.5, [['forklade', 0xf1ead6], ['stall', 0x2f4f7a], ['forklade', 0xb3261e]], { white: true }), 9.55, 2.75);
            K.spot('kok_kylskap', 'Kylskåpet', -4.28, 1.2, -2.9, 0.95, 2.3, 0.9, 'front');
            K.spot('kok_bonad', 'Broderad bonad', 1.0, 2.75, -3.38, 1.2, 0.55, 0.2, 'front');
            K.spot('kok_blastall', 'Krokarna i serveringsgången', 9.55, 1.9, -3.3, 1.5, 2.0, 0.4, 'front', 5.9);
        },

        // ---- Bottenplan: föräldrasovrum --------------------------------
        villa_gastrum(R) {
            const teak = wood(TEAK, 0.32);
            K.ceiling(4.15, 0xf3efe4);
            K.rug(-0.45, -0.75, 5.0, 1.7, 'pers', [0x2f4a6a, 0xd8c49a, 0x7a2a22]);
            // Fönster med toalettbord
            K.windowBack(-4.3, 2.55, 2.0, 1.7, { cur: 0xc9a03c, long: true, kappa: 0xc9a03c });
            const tb = K.dresser(1.5, 1.0, 0.5, 2, teak);
            on(tb, K.mirror(0.5, 0.5, { round: true, frame: 0xb8902e, gilt: true }), 0, 1.5, -0.12); cy(tb, 0.02, 0.03, 0.22, 0, 1.15, -0.12, brass(), 6);
            [[-0.5, 0xe2a0b0, 0.14], [-0.36, 0x9fd0c4, 0.1], [-0.22, 0xd9c23a, 0.17]].forEach(([x, c, h]) => { cy(tb, 0.035, 0.04, h, x, 1.04 + h / 2, 0.05, mt(c, 0.15, 0.1), 8); sp(tb, 0.025, x, 1.06 + h, 0.05, brass(), 1, 1, 1, 6); });
            bx(tb, 0.24, 0.04, 0.07, 0.4, 1.06, 0.1, mt(0x9aa2a4, 0.3, 0.8), 0, 0.4); to(tb, 0.035, 0.012, 0.52, 1.06, 0.05, mt(0x9aa2a4, 0.3, 0.8), HALF);
            put(tb, -4.3, -3.2); put(K.stool(0.24, 0.55, 0xc9a03c), -4.3, -2.5);
            // Andra nattduksbordet och garderoben
            const ns = K.dresser(0.62, 0.72, 0.5, 2, mt(0xd9663f, 0.5)); on(ns, K.tableLamp(0xe9e2d0, 0xf1e6c8, 0.9), 0, 0.76, 0); put(ns, 2.0, -2.85);
            put(K.wardrobe(2.4, 3.3, 0.72, 4, teak, { handles: 'bar' }), 3.5, -3.1);
            cord(0.2, -2.15, 3.52, 4.15, 0x8a6a2a);
            // Vänster flygel: byrå och bröllopsfoto
            const by = K.dresser(1.6, 1.25, 0.55, 4, teak); on(by, candlestick(0.2), -0.55, 1.29, 0); on(by, candlestick(0.2), 0.55, 1.29, 0); bx(by, 0.3, 0.12, 0.2, 0, 1.35, 0, wood(OAK));
            put(by, -7.75, -3.15);
            K.picture(-7.75, 2.55, 0.8, 1.0, 'brollop', { frame: 0xb8902e, gilt: true, passe: true });
            const valet = new T.Group(); cy(valet, 0.016, 0.016, 1.5, 0, 0.75, 0, wood(OAK), 6); bx(valet, 0.5, 0.04, 0.3, 0, 0.03, 0, wood(OAK)); bx(valet, 0.5, 0.05, 0.06, 0, 1.5, 0, wood(OAK)); on(valet, garment('rock', 0x5a5e62), 0, 1.5, 0); put(valet, -9.55, -2.9, 0.2);
            // Höger flygel: läsfåtölj och spegel
            const sm = new T.Group(); on(sm, K.mirror(0.6, 1.7, { frame: 0x5c3a20 }), 0, 1.05, 0); [-0.36, 0.36].forEach(x => bx(sm, 0.05, 1.9, 0.05, x, 0.95, -0.02, wood(OAK))); bx(sm, 0.8, 0.05, 0.4, 0, 0.03, 0, wood(OAK)); sm.children[0].rotation.x = -0.08; put(sm, 7.45, -3.05, -0.15);
            put(K.armchair(0x526b7c, TEAK, { plad: 0xd9663f }), 8.9, -2.4, -0.45); put(K.floorLamp(0xe9dfc4), 9.95, -2.9);
            hang(K.wallShelf(1.5, 0.26, 'm'), 9.1, 2.75);
            light(R, 9.3, 2.2, -2.2, 0xffd9a0, 0.4, 5);
            K.spot('sovrum_garderob', 'Garderoben', 3.5, 1.65, -2.9, 2.4, 3.3, 0.6, 'front');
            K.spot('toalettbord_karin', 'Toalettbordet', -4.3, 1.1, -3.05, 1.5, 0.9, 0.6, 'front');
            K.spot('brollopsfoto', 'Bröllopsfotot', -7.75, 2.55, -3.38, 0.95, 1.15, 0.2, 'front', -6.0);
        },

        // ---- Övre plan: hallen -----------------------------------------
        villa_ovre_hall(R) {
            K.ceiling(4.15, 0xf3efe4);
            K.pendant(0, -1.3, 4.15, 0.45, 'ph', 0xf4f1e6);
            K.rug(0, -0.35, 12.6, 1.25, 'pers', [0x7a2a22, 0xd8c49a, 0x1f3f5c]);
            // Mellan dörrarna
            put(K.plantStand('ormbunke', 1.0, 1.0), -4.7, -3.0);
            hang(K.mirror(0.55, 0.8, { frame: 0xb8902e, gilt: true }), -1.9, 2.4);
            const con = new T.Group(); bx(con, 0.8, 0.04, 0.26, 0, 0, 0.13, wood(TEAK)); on(con, vase(0x3f6f8a, 0.24), -0.2, 0.02, 0.13); on(con, cup(), 0.2, 0.02, 0.13); hang(con, -1.9, 1.35);
            [[4.5, 2.9, 0.36, 0.46], [5.0, 2.9, 0.36, 0.46], [4.5, 2.25, 0.36, 0.46], [5.0, 2.25, 0.36, 0.46], [4.75, 1.62, 0.5, 0.4]].forEach(([x, y, w, h], i) => K.picture(x, y, w, h, i === 4 ? 'hast' : 'portratt', { frame: i % 2 ? 0x2a2018 : 0xb8902e, passe: true, res: 64 }));
            put(K.pinnstol(0x2a2a2a), 4.78, -3.0);
            // Vänster flygel: linneskåpet
            put(K.wardrobe(1.7, 3.2, 0.6, 2, mt(0xd8d2bc, 0.5)), -8.35, -3.15);
            put(K.plant('monstera', 1.2, 0xb5553a), -9.85, -2.85);
            // Höger flygel: läshörnan dit den skotskrutiga fåtöljen har flyttat
            K.windowBack(8.9, 2.5, 2.0, 1.8, { cur: 0x7a2a22, long: true, kappa: 0x7a2a22 });
            if (FP() && FP().buildPlaidChair) FP().buildPlaidChair(R, 8.0, -2.3, 0.35);
            put(K.floorLamp(0xe9dfc4), 9.15, -2.85);
            const st = sideTable(0.68, 0.26); on(st, magazines(5), 0, 0.69, 0); on(st, cup(), 0.12, 0.75, 0.1); put(st, 9.75, -2.3);
            light(R, 8.8, 2.2, -2.2, 0xffd9a0, 0.42, 5);
            K.spot('hall_familjefoton', 'Familjefotona', 4.75, 2.4, -3.4, 1.1, 1.9, 0.2, 'front');
        },

        // ---- Övre plan: badrummet --------------------------------------
        villa_bad_uppe(R) {
            K.ceiling(4.15, 0xf5f3ec);
            K.pendant(0.3, -1.5, 4.15, 0.25, 'klot', 0, { r: 0.24, light: 0xf4f7ff });
            // Duschdraperi och frostat fönster över badkaret
            const rail = new T.Group(); cy(rail, 0.018, 0.018, 2.7, 0, 0, 0, chrome(), 8, 0, 0, HALF); put(rail, -1.95, -2.35, 0, { y: 3.0, soft: true });
            const dr = new T.Group(); const c = K.curtainMesh(0.75, 2.05, 0x9fd0c4, { pattern: K.PATTERN.prick('#9fd0c4', '#f4f1e8'), freq: 30 }); c.position.y = -1.03; dr.add(c); put(dr, -2.95, -2.35, 0, { y: 3.0, soft: true });
            K.windowBack(-2.15, 2.7, 1.3, 1.0, { view: 'frost', cross: false });
            put(duck(), -1.1, -2.4, 0.6, { y: 1.14, shadow: false });
            // Höger om handfatet
            put(K.wardrobe(0.95, 2.9, 0.5, 1, mt(0xf0ecdc, 0.45)), 3.2, -3.2);
            put(laundryBasket(), 4.3, -2.95);
            put(bathScale(), 3.9, -1.75, 0.2);
            const stl = K.stool(0.24, 0.55, 0xf1ead6); on(stl, towelStack(4), 0, 0.55, 0); put(stl, 5.3, -3.0);
            hang(coatRack(1.5, [['rock', 0x2f5f8a], ['rock', 0xe2a0b0]], { white: true }), 6.55, 2.75);
            put(K.plantStand('ormbunke', 1.0, 0.9), 8.0, -3.0);
            hang(K.wallShelf(1.3, 0.24, 'f', mt(WHITE, 0.5)), 9.3, 2.6);
            put(K.pinnstol(0xf0ecdc), 9.3, -2.95, -0.3);
            // Vänster om dörren
            put(K.radiator(1.5, 0.85), -7.2, -3.3);
            const tr = new T.Group(); cy(tr, 0.015, 0.015, 1.4, 0, 0, 0.1, chrome(), 6, 0, 0, HALF); [[-0.4, 0xd9663f], [0.1, 0xf1ead6], [0.45, 0x9fd0c4]].forEach(([x, col]) => bx(tr, 0.34, 0.7, 0.04, x, -0.33, 0.1, cloth(col))); hang(tr, -7.2, 2.5);
            put(K.wardrobe(0.9, 1.5, 0.4, 1, mt(0xf0ecdc, 0.45)), -9.2, -3.25);
            const mg = magazines(8); put(mg, -9.2, -3.2, 0.2, { y: 1.55, shadow: false });
            K.rug(-1.95, -1.6, 2.2, 0.8, 'rand', [0x9fd0c4, 0xf4f1e8]);
            K.spot('bad_badrockar', 'Badrockarna', 6.55, 1.9, -3.3, 1.5, 2.0, 0.4, 'front', 5.6);
            K.spot('bad_vag', 'Personvågen', 3.9, 0.15, -1.75, 0.55, 0.3, 0.6, 'front');
        },

        // ---- Övre plan: TV- och musikrummet ----------------------------
        villa_tvrum(R) {
            const teak = wood(TEAK, 0.32);
            K.ceiling(4.15, 0xf3efe4);
            K.pendant(-0.4, -1.3, 4.15, 0.5, 'trumma', 0xd9742a);
            K.rug(-1.0, -0.95, 5.6, 2.0, 'rya', [0x8a3a1e, 0xd9822a, 0xe9c23a]);
            // Musikhörnan
            put(piano(), 3.25, -3.0); put(pianoStool(), 3.25, -2.2);
            K.picture(2.72, 2.9, 0.52, 0.66, 'portratt', { frame: 0xb8902e, gilt: true }); K.picture(3.78, 2.9, 0.52, 0.66, 'portratt', { frame: 0xb8902e, gilt: true });
            const rc = K.bookcase(1.6, 1.25, 0.5, 2, teak, { fill: 'll' }); on(rc, magazines(7), -0.4, 1.25, 0.02); on(rc, K.tableLamp(0xd9a23a, 0xf1e6c8, 0.9), 0.45, 1.25, 0);
            put(rc, 0.85, -3.22);
            hang(guitar(), 1.9, 2.25); K.picture(0.5, 2.4, 0.55, 0.55, 'abstrakt', { frame: 0x1a1a1a }); K.picture(1.2, 2.4, 0.55, 0.55, 'fagel', { frame: 0x1a1a1a });
            const ch = K.pinnstol(0x2a2a2a); on(ch, accordion(), 0, 0.63, 0, 0.2); put(ch, 4.72, -2.85, -0.25);
            // Vänster flygel: TV-soffan under fönstret
            K.windowBack(-7.7, 2.45, 2.4, 1.9, { cur: 0xc8742a, long: true, kappa: 0xc8742a });
            put(K.sofa(2.3, 0x3f5f6a), -7.7, -2.8, 0.18);
            put(K.stool(0.3, 0.42, 0xd9a23a), -6.1, -1.9);
            put(K.plantStand('monstera', 0.6, 1.0), -9.7, -2.9);
            // Höger flygel: farmors tramporgel
            put(organ(), 8.15, -3.12); put(musicStand(), 9.6, -2.6, -0.35);
            K.picture(9.85, 2.9, 0.6, 0.78, 'portratt', { frame: 0x2a2018, passe: true });
            put(K.plantStand('svarmor', 0.5, 0.9), 6.95, -3.05);
            K.spot('piano_musikrum', 'Pianot', 3.15, 1.0, -2.95, 2.1, 1.9, 0.55, 'front');
            K.spot('dragspel', 'Dragspelet', 4.72, 0.95, -2.7, 0.7, 0.9, 0.8, 'front');
            K.spot('tramporgel', 'Farmors tramporgel', 8.15, 1.3, -2.95, 1.7, 2.6, 0.8, 'front', 5.9);
        },

        // ---- Övre plan: arbetsrum och jaktrum --------------------------
        villa_mitt_sovrum(R) {
            const oak = wood(OAK, 0.5);
            K.ceiling(4.15, 0xe9e6da);
            K.pendant(0.1, -1.75, 4.15, 0.7, 'emalj', 0x1f4a3a);
            // Gevärshyllan med rådjurshornen ovanför
            hang(gunRack(), -3.45, 2.5, { z: -3.44 });
            [-4.5, -3.8, -3.1, -2.4].forEach(x => hang(antlerPlaque(), x, 3.5, { z: -3.45 }));
            const ch = K.dresser(2.0, 0.92, 0.5, 2, oak); on(ch, huntingHorn(), -0.55, 1.12, 0.05, 0.3); on(ch, thermos(), 0.2, 0.96, 0); bx(ch, 0.26, 0.1, 0.16, 0.6, 1.01, 0.02, mt(0xb3261e, 0.6)); [-0.05, 0.05].forEach(x => cy(ch, 0.035, 0.03, 0.14, -0.02 + x, 1.0, 0.14, mt(0x1a1a1a, 0.5), 8, HALF));
            put(ch, -3.45, -3.2);
            // Älgen och läderfåtöljen
            hang(mooseHead(), 3.45, 2.8, { z: -3.46, s: 1.2 });
            if (FP() && FP().buildLeatherChair) FP().buildLeatherChair(R, 3.25, -2.3, -0.3);
            const st = sideTable(0.7, 0.26, OAK); on(st, K.tableLamp(0x2f5a3a, 0xe9dfc4, 0.9), -0.05, 0.7, -0.05); on(st, magazines(3), 0.08, 0.7, 0.1); put(st, 4.5, -2.75);
            K.rug(3.1, -1.05, 2.5, 1.5, 'skinn', [0x8a7458, 0xe8dcc0]);
            K.rug(-0.1, -0.3, 6.2, 2.5, 'pers', [0x2f4a3a, 0xb89a5a, 0x5a2018]);
            [5.45, 6.15].forEach(x => hang(antlerPlaque(), x, 3.62, { z: -3.45 })); [-6.15, -5.45].forEach(x => hang(antlerPlaque(), x, 3.62, { z: -3.45 }));
            // Vänster flygel: lodenrockar, stövlar, bokhylla med tjäder
            hang(coatRack(1.7, [['rock', 0x3d5a46], ['hatt', 0x3d5a46], ['vaska', 0x6a4a2a], ['rock', 0x5a4a32]]), -7.55, 2.85);
            put(boots(0x2f3a22, 0.6), -7.95, -3.15); put(boots(0x3a2a1a, 0.5), -7.25, -3.15, 0.2);
            put(K.bookcase(1.8, 2.7, 0.45, 4, oak, { fill: 'bmbp' }), -9.45, -3.25);
            put(tjader(), -9.45, -3.2, -0.55, { y: 2.7, shadow: false });
            // Höger flygel: fönster, hundkorg
            K.windowBack(8.6, 2.45, 2.2, 1.9, { cur: 0x2f4a3a, long: true, view: 'skog' });
            put(dogBasket(), 8.3, -2.6, 0.2);
            put(K.plant('svarmor', 1.2, 0x5a4a32), 10.0, -3.0);
            K.spot('jakt_gevar', 'Gevärshyllan (rör ej)', -3.45, 2.45, -3.28, 2.4, 1.5, 0.3, 'front');
            K.spot('jakt_alg', 'Älghuvudet', 3.45, 2.95, -3.0, 2.3, 1.7, 0.9, 'front');
            K.spot('jakt_tjader', 'Den uppstoppade tjädern', -9.45, 3.1, -3.2, 1.0, 1.0, 0.5, 'front', -6.0);
        },

        // ---- Övre plan: pojkrummet -------------------------------------
        scene1_boyroom(R) {
            K.ceiling(4.15, 0xf3efe4);
            K.pendant(0.2, -1.0, 4.15, 0.3, 'kon', 0x2f5f8a);
            K.rug(0.9, -0.55, 4.2, 1.6, 'trasa', [0x2f4a6a, 0xf1ead6, 0xb3261e, 0xd9a23a]);
            // Gardiner runt persiennfönstret
            const cur = new T.Group(); [-1.42, 1.42].forEach((x, i) => { const c = K.curtainMesh(0.6, 2.5, 0x2f5f8a, { phase: i, pattern: K.PATTERN.rand('#2f5f8a', '#e9c23a') }); c.position.set(x, 0, 0); cur.add(c); }); cy(cur, 0.02, 0.02, 3.5, 0, 1.28, 0, wood(OAK), 6, 0, 0, HALF); put(cur, -3.6, -3.05, 0, { y: 2.42, soft: true });
            // Låg bokhylla under lutan
            const bc = K.bookcase(1.9, 1.45, 0.4, 3, wood(PINE, 0.5), { fill: 'kmb' }); on(bc, globe(), -0.55, 1.45, 0); on(bc, football(), 0.45, 1.45, 0.02);
            put(bc, -0.95, -3.25);
            hang(pennants(2.3, 8), 2.75, 3.25);
            // Modellplanen i taket
            [['tunnan', -2.0, 3.35, -1.7, 0.4, 0.05], ['lansen', 1.9, 3.5, -2.0, -0.3, -0.05], ['draken', 4.4, 3.3, -1.5, 0.2, 1.25]].forEach(([k, x, y, z, ry, rz]) => { const p = modelPlane(k); p.rotation.z = rz; put(p, x, z, ry, { y, soft: true }); cord(x, z, y + 0.05, 4.15, 0xe8e2d0); });
            // Vänster flygel: bordshockey
            const tbl = K.tableRect(1.5, 0.9, 0.85, wood(PINE, 0.5)); on(tbl, tableHockey(), 0, 0.85, 0); put(tbl, -8.6, -2.85);
            K.picture(-8.6, 2.8, 1.1, 0.8, 'ritning', { frame: 0x1a1a1a, res: 200 });
            put(magazines(9), -10.0, -2.9, 0.4);
            // Höger flygel: skidor, klubbor, garderob
            put(K.wardrobe(1.3, 3.0, 0.6, 2, mt(0xdcd6c2, 0.5)), 7.75, -3.15);
            const sk = skis(); sk.rotation.x = -0.1; put(sk, 9.2, -3.2);
            const klubba = new T.Group(); [0, 0.25].forEach((x, i) => { bx(klubba, 0.04, 1.6, 0.03, x, 0.85, 0, wood(PINE), 0, 0, -0.08 + i * 0.05); bx(klubba, 0.3, 0.07, 0.03, x + 0.18, 0.06, 0, wood(PINE), 0, 0, 0.2); }); put(klubba, 9.85, -3.25);
            K.spot('pojkrum_modellplan', 'Modellplanen i taket', 4.4, 3.3, -1.5, 1.3, 1.3, 0.8, 'front');
            K.spot('bordshockey', 'Bordshockeyspelet', -8.6, 1.0, -2.75, 1.6, 0.6, 1.0, 'front', -6.0);
        },

        // ---- Övre plan: krypinet under snedtaket -----------------------
        villa_krypin(R) {
            slopedRoof(3.6, 0.72, 2.7);
            K.pendant(0, -1.2, 5.6, 2.15, 'glodlampa', 0, { glowSize: 1.4 });
            K.rug(0.5, -0.8, 3.0, 1.2, 'trasa', [0x7a2a22, 0xd8c49a, 0x2f4a3a]);
            // Över och runt hobbybänken
            hang(pegboard(1.9, 0.9), 0.5, 2.05);
            hang(K.wallShelf(2.2, 0.26, 'f', wood(PINE, 0.6)), 0.5, 2.85);
            put(trunk(1.4), -2.6, -3.05, 0.08); put(magazines(6), -2.75, -3.05, 0.3, { y: 0.77, shadow: false });
            put(K.armchair(0x4a5a3a, OAK, { plad: 0x8a3a2a }), 3.2, -2.6, -0.4);
            put(K.floorLamp(0xc9b48a, { metal: 'svart', h: 2.0 }), 4.2, -3.05);
            put(telescope(), 5.4, -2.5, -HALF);
            // Vänster: kartonger, skidor
            const st = new T.Group(); on(st, crate(1.0, 0.6, 0.7), 0, 0, 0); on(st, crate(0.8, 0.5, 0.6, 0xa67c48), 0.05, 0.6, 0, 0.15); on(st, crate(0.6, 0.36, 0.5, 0xc49a62), -0.05, 1.1, 0, -0.2); put(st, -7.2, -3.0);
            const sk = skis(); sk.rotation.x = -0.1; put(sk, -8.3, -3.25);
            put(crate(1.1, 0.7, 0.7, 0x9a7442), -9.4, -3.0, 0.1); put(suitcase(0.8, 0.5), -9.4, -3.0, -0.1, { y: 0.7, shadow: false });
            // Höger: gunghäst och resväskor
            put(rockingHorse(), 7.4, -2.5, -0.5);
            const sv = new T.Group(); on(sv, suitcase(0.9, 0.55, 0x4a5a6a), 0, 0, 0); on(sv, suitcase(0.75, 0.45, 0x6a4a2a), 0.04, 0.55, 0, 0.1); put(sv, 9.1, -3.0);
            put(crate(0.9, 0.9, 0.7, 0xb58a52), 10.2, -3.0);
            light(R, 3.6, 2.0, -2.4, 0xffd9a0, 0.4, 4.5);
            K.spot('krypin_teleskop', 'Teleskopet', 5.4, 1.2, -2.5, 0.9, 2.2, 0.8, 'front');
            K.spot('krypin_koffert', 'Amerikakofferten', -2.6, 0.45, -2.9, 1.5, 0.9, 0.9, 'front');
        },

        // ---- Källaren: gillestuga och källargång -----------------------
        villa_kallare_hall(R) {
            const pine = wood(PINE, 0.5);
            K.ceiling(3.95, 0x7a6a56, { pipes: true, listCol: 0x5a4632, glow: 0.1 });
            K.pendant(0.9, -1.4, 3.95, 0.3, 'emalj', 0x2f5a3a);
            // Furupanel till brösthöjd
            const pan = new T.Group(); paint(pan, 23.4, 1.5, 0, 0.75, 0, (q, w, h) => { q.fillStyle = '#6e4c28'; q.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 5) { q.fillStyle = 'rgba(40,20,6,' + (0.2 + 0.25 * K.rnd()) + ')'; q.fillRect(x, 0, 1, h); } }, { res: 1024, rough: 0.6 }); bx(pan, 23.4, 0.07, 0.05, 0, 1.53, 0.01, pine); put(pan, 0, -3.466, 0, { soft: true });
            K.rug(0.2, -0.3, 9.5, 1.15, 'trasa', [0x4a1a14, 0x6a5e46, 0x20302a, 0x5a4418]);
            put(K.bookcase(1.1, 2.5, 0.4, 5, pine, { fill: 'jjjjk' }), -5.0, -3.25);
            put(applianceBench(), 4.75, -3.15);
            // Vänster: cykel och hopfällt pingisbord
            const pb = pingisbord(); put(pb, -9.3, -3.25);
            put(bicycle(), -8.0, -2.85, 0.06);
            // Höger: hembaren och darttavlan
            put(bar(), 8.75, -2.75);
            put(K.stool(0.22, 0.95, 0xa02a20, { metal: true }), 8.2, -2.0); put(K.stool(0.22, 0.95, 0xa02a20, { metal: true }), 9.3, -2.0);
            hang(dartboard(), 7.55, 2.5, { z: -3.44 });
            hang(K.wallShelf(1.6, 0.24, 'j', pine), 9.2, 2.6);
            light(R, 8.7, 2.2, -2.0, 0xffc890, 0.5, 5);
            K.spot('gillestuga_dart', 'Darttavlan', 7.55, 2.5, -3.35, 1.1, 1.1, 0.3, 'front', 5.9);
            K.spot('kund_apparater', 'Inlämnade apparater', 4.75, 0.9, -3.0, 1.25, 1.5, 0.7, 'front');
        },

        // ---- Källaren: mörkrummet --------------------------------------
        villa_morkrum(R) {
            K.ceiling(3.95, 0x2a1414, { pipes: true, listCol: 0x2a1414, glow: 0.05 });
            K.pendant(0, -1.2, 3.95, 0.5, 'emalj', 0x7a1414, { light: 0xff3a2a, glow: 0.45 });
            put(K.bookcase(1.2, 2.6, 0.4, 4, wood(OAK, 0.6), { fill: 'kfff' }), 4.3, -3.25);
            put(K.stool(0.22, 0.7, 0x2a2a2a), 5.55, -2.6);
            const tb = K.tableRect(1.2, 0.6, 0.9, wood(OAK, 0.6)); bx(tb, 0.6, 0.04, 0.5, 0, 0.92, 0, mt(0x4a5a4a, 0.6)); bx(tb, 0.62, 0.03, 0.04, 0, 1.0, -0.2, iron(), 0, 0, 0.35); on(tb, papers(6), 0.35, 0.9, 0.05); put(tb, 7.0, -3.1);
            const line = clothesLine(5.4, 'kkkkkkk', { prints: [K.PIC.portratt, K.PIC.ritning, K.PIC.hast, K.PIC.sjo, K.PIC.brollop, K.PIC.fagel, K.PIC.fjall] }); hang(line, 7.4, 3.05, { z: -3.0 });
            // Vänster om dörren: ljusridå, kamerahylla, stativ
            const dr = new T.Group(); const c = K.curtainMesh(0.9, 3.3, 0x141414, { freq: 22 }); c.position.y = 1.65; dr.add(c); put(dr, -6.95, -3.2, 0, { soft: true });
            hang(cameraShelf(), -8.4, 2.3); put(tripod(1.5), -8.2, -2.8); put(crate(0.8, 0.5, 0.6, 0x3a2a22), -9.5, -3.0);
            K.spot('morkrum_tvattlina', 'Torklinan med kopior', 7.4, 2.85, -2.95, 5.4, 0.7, 0.3, 'front', 5.9);
        },

        // ---- Källaren: pannrum och källarkontor ------------------------
        villa_tvatt_pannrum(R) {
            K.ceiling(3.95, 0x5a605c, { pipes: true, listCol: 0x444a46, glow: 0.1 });
            K.pendant(0, -2.0, 3.95, 0, 'ror');
            // Chefsskrivbordet från finrummet har hamnat under almanackan
            if (FP() && FP().buildChiefDesk) FP().buildChiefDesk(R, -3.75, -2.75, 0);
            const top = new T.Group(); on(top, K.deskLamp(0x2a2a2a), -0.75, 0, -0.15, 0.6); on(top, papers(8), 0.1, 0, 0.05); on(top, thermos(), 0.75, 0, -0.2); on(top, cup(), 0.55, 0, 0.1); bx(top, 0.5, 0.015, 0.06, -0.2, 0.01, 0.3, mt(0xf1ead6, 0.5), 0, 0.15); [0, 1, 2, 3].forEach(i => cy(top, 0.008, 0.008, 0.2, 0.3 + i * 0.03, 0.01, 0.32, mt(0xe2a52c, 0.6), 5, HALF)); put(top, -3.75, -2.75, 0, { y: 1.1, shadow: false });
            put(K.pinnstol(0x3a3a3a), -3.75, -1.95, Math.PI);
            put(filingCabinet(), 4.4, -3.1);
            put(rollBin(), 2.15, -2.9);
            hang((() => { const g = new T.Group(); paint(g, 1.7, 1.15, 0, 0, 0, K.PIC.ritning, { res: 256 }); [[-0.8, 0.52], [0.8, 0.52], [-0.8, -0.52], [0.8, -0.52]].forEach(([x, y]) => sp(g, 0.02, x, y, 0.01, mt(0xb3261e, 0.4), 1, 1, 1, 6)); return g; })(), 2.6, 2.75);
            // Vänster flygel: oljepannan
            put(boiler(), -8.6, -2.85);
            light(R, -8.9, 1.3, -1.9, 0xff8a3a, 0.7, 4.5);
            put(crate(0.7, 0.5, 0.5, 0x3a3a3a), -10.0, -2.9);
            // Höger flygel: tvättstugan
            put(washer(), 7.6, -2.9); put(zincTub(), 9.0, -2.9);
            hang(clothesLine(3.6, 'ssbss'), 8.6, 3.1, { z: -2.6 });
            K.spot('pannrum_panna', 'Oljepannan', -8.6, 1.3, -2.5, 1.7, 2.6, 1.3, 'front', -6.0);
            K.spot('pannrum_tvatt', 'Tvättlinan', 8.6, 2.5, -2.55, 3.6, 1.4, 0.3, 'front', 5.9);
        },

        // ---- Källaren: hobbyrummet med tågbanan ------------------------
        villa_tagbana(R) {
            K.ceiling(3.95, 0x6a6252, { pipes: true, listCol: 0x4a453b, glow: 0.1 });
            K.pendant(-1.3, -1.6, 3.95, 0, 'ror', 0, { light: 0xfff2d8 }); K.pendant(2.0, -1.6, 3.95, 0, 'ror', 0, { light: 0xfff2d8 });
            put(workbench(), 8.3, -3.0); hang(pegboard(2.0, 1.0), 8.3, 2.2);
            put(K.stool(0.22, 0.7, 0x3a3a3a), 8.1, -2.1);
            put(K.bookcase(1.6, 2.4, 0.4, 4, wood(PINE, 0.6), { fill: 'kkkf' }), -8.3, -3.25);
            K.picture(-9.9, 2.4, 0.7, 0.95, 'karta', { frame: 0x1a1a1a });
        },

        // ---- Bottenplan: hallen ----------------------------------------
        scene1_villa(R) {
            K.ceiling(4.15, 0xf3efe4);
            K.pendant(-1.0, -1.3, 4.15, 0.45, 'krona', 0);
            hang(hatShelf(), 8.75, 2.75); put(umbrellaStand(), 7.75, -3.0); put(shoeRack(), 8.9, -3.15);
            hang(K.mirror(0.6, 0.9, { frame: 0xb8902e, gilt: true }), 10.3, 2.3);
            put(K.plant('fikus', 1.25, 0xe9e2d0), -9.3, -2.9); put(K.pinnstol(0x2a2a2a), -10.2, -2.9, 0.4);
            K.spot('hall_hatthylla', 'Hatthyllan', 8.75, 2.0, -3.3, 2.2, 2.2, 0.4, 'front', 5.9);
        }
    };

    // ==================================================================
    // REPLIKER
    // ==================================================================
    const l = (text) => ({ speaker: 'lasse', text }), c = (text) => ({ speaker: 'conny', text });
    let gunTries = 0;
    const LINES = {
        jakt_gevar: {
            look: [l('Tre bössor på väggen: en dubbelpipig hagelbössa, en älgstudsare och en gammal mynningsladdare med mässingsbeslag. Och en skylt.'), c('Hagelbössan ä morsans. Studsarn ä farsans. Mynningsladdarn ä farfars, å den har ente smällt sen unionsupplösningen.')],
            other: () => [
                [l('Jag ska bara känna hur tung den är …'), c('Stopp där! Bössorna rör man ente. Dä ä den enda regeln i den här kåken som till å me farsan följer.'), l('Jag tittade bara. Med fingrarna.'), c('Dä ä precis så olyckor börjar. Slutstyckena ligger förresten inlåsta hos morsan, så du kan ente ens skjuta dej i foten.')],
                [l('Om jag bara rätar upp den lite, den hänger snett …'), c('Lasse. Händerna i fickorna.')],
                [c('Nä.')]
            ][Math.min(2, gunTries++)]
        },
        jakt_alg: { look: [l('En tolvtaggare! Han ser ut att ha gått rakt igenom väggen och fastnat.'), c('Morsan sköt han vid Sturefors femtisju. Farsan stod på passet bredvid å räknade på vindavdrift tills älgen hade gått förbi.')] },
        jakt_tjader: { look: [l('En uppstoppad tjäder på bokhyllan. Han ser djupt förolämpad ut.'), c('Dä skulle du också va om du fått stå å damma i farsans arbetsrum sen femtitre.')] },
        cognac_laderfatolj: { look: [l('Din pappas konjaksbruna snurrfåtölj har flyttat hit från TV-rummet. Här sitter han under älgen och läser Svensk Jakt med fötterna på pallen.'), c('Läser å läser. Han sover. Tidningen ä bara lock.')] },
        piano_musikrum: {
            look: [l('Ett svart piano med mässingsljusstakar. Noterna som står uppslagna är fulla av blyertsanteckningar: ”här andas man”.'), c('Morsans. Hon spelar Chopin när en förgasare har gjort henne ledsen.')],
            use: () => { playNoak(); return [l('Jag kan en enda låt. ”Gubben Noak”. Med ett finger.'), c('Dä räcker så. Sist nån spelade fel på dä där pianot kom farsan upp me stämgaffel å räknesticka.')]; }
        },
        dragspel: {
            look: [l('Ett rött dragspel i pärlemor, parkerat på en pinnstol.'), c('Farsans. Han spelar ”Drömmen om Elin” varje midsommar tills nån gömmer dä.')],
            other: [c('Låt dä stå. Sist nån flytta på dä hitta vi dä ente förrän till jul, å dä va den lugnaste hösten på länge.')]
        },
        tramporgel: { look: [l('En tramporgel med snidade ljushållare. Den luktar psalmbok.'), c('Farmors. Nu står den mest där å ser besviken ut när vi spelar The Shadows.')] },
        rutig_lasfatolj: { look: [c('Morsans läshörna. Den skotskrutiga fåtöljen stod i TV-rummet förut, men hon tröttna på att läsa Teknikens Värld till Kvitt eller dubbelt.')] },
        hall_familjefoton: { look: [l('Conny som konfirmand. Conny på moppe. Conny med gipsad arm bredvid samma moppe.'), c('Dä ä en kronologi.')] },
        matsal_bord: { look: [l('Matsalsbord i teak med sex stolar. Dukat med löpare och ljusstakar fast det är en helt vanlig vardag.'), c('Morsan dukar fint å lagar förgasare. Farsan diskar. Dä ä en ordning som funkar.')] },
        golvur_mora: { look: [l('En moraklocka som tickar så högtidligt att man rätar på ryggen.'), c('Den går fem minuter före. Farsan kallar dä säkerhetsmarginal.')] },
        teak_chefsskrivbord: { look: [l('Din pappas teakskrivbord från finrummet har hamnat här nere, under almanackan. Räknesticka, termos och fyra vässade blyertspennor i givakt.'), c('Morsan ville ha matsalsbord i matsaln. Farsan fick välja: skrivbordet eller han själv. Båda hamna i källarn.')] },
        kok_kylskap: {
            look: [l('Ett bulligt kylskåp som brummar som en nöjd katt.')],
            open: [l('Mjölk, smör, falukorv … och en förgasare i en glasskål?'), c('Den ligger i blöt. Morsan säger att fotogen å falukorv ente tar smak av varann om man har lock på.')]
        },
        kok_bonad: { look: [l('En broderad bonad i korsstygn: ”Den som väntar på något gott borde ha bytt tändstift.”'), c('Morsan broderade den själv. Mormor har ente hämtat sej än.')] },
        kok_blastall: { look: [l('Två förkläden och ett blåställ. Det är blåstället som är struket.'), c('Dä ä morsans finkläder.')] },
        sovrum_garderob: {
            look: [l('En garderob i teak som går från golv till tak.')],
            open: [l('Fyra kostymer i exakt samma grå. Längst in ett gevärsfodral, en hylla med hattar och ett blåställ på galge.'), c('Farsan köper samma kostym vart tredje år. Han säger att modet ä en mätosäkerhet.')]
        },
        toalettbord_karin: { look: [l('Parfym, puder, en hårborste … och en tolvmillimeters blocknyckel.'), c('Rör ente den. Hon vet exakt i vilken vinkel den ligger.')] },
        brollopsfoto: { look: [l('Bröllopsfotot. Din pappa och tant Karin på kyrktrappan. Han ser livrädd ut.'), c('Han hade just fått veta att dä va hon som lagat brudbilen.')] },
        bad_badrockar: { look: [l('En blå badrock och en rosa. Den blå har en skiftnyckel i fickan.'), c('Den rosa ä farsans. Dä va en röd strumpa i vittvätten. Fråga ente.')] },
        bad_vag: { look: [l('En personvåg. Någon har ritat ett litet blyertsstreck vid åttiotvå kilo och skrivit ”tolerans plus minus tre”.'), c('Farsan.')] },
        pojkrum_modellplan: { look: [l('En Tunnan, en Lansen och en Draken i sytråd från taket. Draken hänger med nosen rakt upp.'), c('Den ä ente felhängd. Dä ä en kobra. Den manövern kommer å göra nytta en vacker dag.')] },
        bordshockey: { look: [l('Bordshockey. Tre Kronor mot Sovjet, och Sovjets målvakt saknar huvud.'), c('Dä va en tackling. Regelrätt.')] },
        krypin_teleskop: { look: [l('Ett teleskop riktat mot takfönstret.'), c('Ja såg Sputnik i dä femtisju. En liten prick som gick rakt över Roxen. Sen dess heter hunden som han gör.')] },
        krypin_koffert: {
            look: [l('En gammal koffert med mässingsbeslag. ”Chicago 1911” står det på locket.')],
            open: [l('Malkulor, en plommonstop och ett foto på en man med mustasch framför en Ford.'), c('Farfars bror. Han for dit, tjäna ihop till en bil å for hem igen för att visa upp den.')]
        },
        gillestuga_dart: { look: [l('En darttavla. De flesta pilarna sitter i brädan runt omkring.'), c('Farsan räknar ut banan först. Dä ä därför han aldrig träffar.')] },
        kund_apparater: { look: [l('En brödrost, en bordsfläkt och en hushållsassistent med lappar på: ”Fru Lindqvist – brummar”, ”Kyrkoherden – luktar bränt”.'), c('Morsans kö. Kyrkoherdens brödrost ä här för tredje gången. Han rostar skorpor i den.'), l('Och orderblocket som sticker upp ur din bakficka?'), c('Ja ä firmans utesäljare. Provision i bullar. Man får ha örona mä sej, Lasse: allt som brummar ä en kund.')] },
        morkrum_tvattlina: { look: [l('Nyframkallade kopior på tork. En häst, en ritning, ett bröllop … och tant Karin med huvudet i en motorhuv.'), c('Den sista ä farsans favorit. Han har en likadan i plånboken.')] },
        pannrum_panna: { look: [l('Oljepannan mullrar som ett jetplan på tomgång.'), c('Farsan har trimmat brännarn. Vi har varmast i kvarteret å högst oljeräkning i Östergötland.')] },
        pannrum_tvatt: { look: [l('Fyra vita skjortor och ett blåställ på tork.'), c('Gissa vems som ä vems.')] },
        hall_hatthylla: { look: [l('Din pappas hatt, tant Karins skinnjacka och din mopedhjälm. Hjälmen luktar tvåtaktsolja.'), c('Dä heter herrparfym.')] }
    };

    function playNoak() {
        const A = window.AudioEngine;
        if (!A || typeof A._playTone !== 'function') return;
        const C = 261.6, D = 293.7, E = 329.6, F = 349.2;
        try { [C, C, C, E, D, D, D, F, E, E, D, D, C].forEach((f, i) => A._playTone(f, f, i === 12 ? 0.5 : 0.2, 'triangle', 0.22, i * 0.24)); } catch (_) { /* inget ljud – repliken räcker */ }
    }

    function seedOf(id) { let h = 1961; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0; return h; }

    window.Villa1961 = {
        rooms: ROOMS,
        /** Möblera rummet. Anropas efter att rummets egna möbler byggts men före figurerna. */
        furnish(R, roomId) {
            const build = ROOMS[roomId];
            if (!build || !K) return;
            K.begin(R, seedOf(roomId));
            try { build(R); } catch (e) { console.error('Villa1961: ' + roomId, e); }
            K.end();
            // I rummen står kameran minst fem meter från allt. Med närplanet på 0,6 i stället för
            // 0,1 blir djupbufferten sex gånger noggrannare, så att tavla och ram, lådfront och
            // byrå inte flimrar mot varandra. clearScene() återställer värdet inför nästa scen.
            if (R.camera && R.camera.near === 0.1) { R.camera.near = 0.6; R.camera.updateProjectionMatrix(); }
        },
        /** Repliker för de nya sakerna. Returnerar true om klicket är omhändertaget. */
        handle(hotspotId, verb) {
            const e = LINES[hotspotId];
            if (!e) return false;
            let seq = verb === 'ÖPPNA' && e.open ? e.open : verb === 'ANVÄND' && e.use ? e.use
                : (verb === 'ANVÄND' || verb === 'ÖPPNA' || verb === 'PLOCKA UPP') && e.other ? e.other : e.look;
            if (typeof seq === 'function') seq = seq();
            window.VoiceEngine.speakSequence(seq);
            return true;
        }
    };
})();
