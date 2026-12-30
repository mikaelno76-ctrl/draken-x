/**
 * ============================================================================
 * DRAKEN X — FLYGAVSNITT 3: DALGÅNGARNA I KATANGA
 *   scene4_flyg_katanga   Ravinen i Kundelungu i den sista solen. Håll planet
 *                         under kanten så att radarn inget ser, och dra på
 *                         efterbrännkammaren på låg höjd över flygfältet innan
 *                         legopiloten hinner upp. Ingen skjuter på någon.
 *
 * Lofoifallet finns på riktigt (det faller över 300 meter; här är det förkortat).
 * Ravinens form, flygfältet och piloten är påhittade.
 * ============================================================================
 */
(function () {
    'use strict';
    const T = THREE, K = window.SceneKit, G = window.FlygKit, F = window.Flyg;
    const { M, box, prism, cyl, ball, lathe, merge, rng } = G;
    const N1 = G.noise2(1234), N2 = G.noise2(77), H = 138;       // kantens höjd
    const cl = F.clamp, smooth = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

    // Ravinens mittlinje: riktning som svänger, uträknad stegvis. s = meter längs flygvägen.
    const L = 5600, DS = 10, C = [];
    (function () {
        // [vid s, kurs i grader (0 = norrut, medurs)]; tonas mjukt emellan. Slutet pekar mot solnedgången i väster.
        const K2 = [[0, 215], [420, 215], [800, 262], [1180, 212], [1560, 258], [1950, 300], [2350, 252], [2750, 205], [3150, 248], [3550, 292], [3950, 250], [4350, 268], [5600, 268]];
        let x = 0, z = 0; for (let s = 0; s <= L + 3000; s += DS) { let i = 0; while (i < K2.length - 2 && s > K2[i + 1][0]) i++; const a = K2[i], b = K2[i + 1], h = (a[1] + (b[1] - a[1]) * smooth(a[0], b[0], Math.min(s, b[0]))) * Math.PI / 180; C.push([x, z, h]); x += Math.sin(h) * DS; z -= Math.cos(h) * DS; }
    })();
    const at = (s) => { const q = cl(s / DS, 0, C.length - 1.001), i = Math.floor(q), f = q - i, a = C[i], b = C[i + 1]; return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, h: a[2] + (b[2] - a[2]) * f }; };
    const MOUTH = 4560, FIELD = 5150;                               // där ravinen öppnar sig, och där planet står
    const rim = (s) => H * (1 - smooth(MOUTH - 420, MOUTH + 160, s));
    /** Halva bredden på golvet, per sida (-1 vänster, 1 höger). */
    const halfW = (s, side) => { const base = 64 + N1(s * 0.0042, side * 9.1) * 13 + N1(s * 0.013, side * 4.7) * 6; return base + smooth(MOUTH - 500, MOUTH + 100, s) * 160 + 22 * Math.exp(-Math.pow((s - 2260) / 130, 2)) + 26 * (1 - smooth(0, 300, s)); };
    /** Väggens läge på höjden y: rasbrant längst ner, sedan klippa med avsatser. */
    const wallAt = (s, side, y) => { const h = Math.max(1, rim(s)), k = cl(y / h, 0, 1), w = halfW(s, side); return w + (y < 16 ? y * 0.75 : 12 + (y - 16) * 0.10) + Math.floor(k * 5) * 2.4 + N2(s * 0.02, y * 0.035 + side * 31) * 3.6; };
    const locate = (() => { let last = 0; return { reset(s) { last = s; }, find(x, z) { let bs = last, bd = 1e18; const i0 = Math.max(0, Math.floor(last / DS) - 14), i1 = Math.min(C.length - 1, Math.floor(last / DS) + 26); for (let i = i0; i <= i1; i++) { const dx = x - C[i][0], dz = z - C[i][1], d = dx * dx + dz * dz; if (d < bd) { bd = d; bs = i * DS; } } const p = at(bs), fx = Math.sin(p.h), fz = -Math.cos(p.h), dx = x - p.x, dz = z - p.z, al = dx * fx + dz * fz; return { s: bs + al, d: dx * Math.cos(p.h) + dz * Math.sin(p.h), h: p.h }; }, commit(s) { last = s; } }; })();
    const world = (s, d, y = 0) => { const p = at(s); return [p.x + Math.cos(p.h) * d, y, p.z + Math.sin(p.h) * d]; };

    // Hinder: klippnålar [s, d, radie nere, radie uppe, höjd] och naturliga broar [s, undersida, tjocklek]
    const NEEDLES = [[980, 22, 10, 6, 96], [1400, -26, 11, 6, 112], [2020, 20, 11, 6, 104], [2560, -30, 10, 6, 90], [2760, 28, 11, 6, 118], [3040, -24, 11, 6, 100], [3460, 30, 10, 6, 108], [3640, -30, 10, 6, 84], [3880, 24, 12, 7, 116]];
    const ARCHES = [[1740, 78, 22], [3250, 72, 26], [4150, 80, 24]];
    const FALL = [2260, 1];
    const PILOT = [FIELD, 34];
    // Connys linje i sidled
    const LANE = [[0, 0], [820, -6], [980, -22], [1200, 6], [1400, 22], [1620, 0], [1850, -8], [2020, -24], [2300, -4], [2560, 18], [2760, -18], [3040, 20], [3250, 0], [3460, -18], [3640, 18], [3880, -22], [4100, 0], [4500, 0], [5000, 14], [5150, 18], [9000, 18]];
    const lane = (s) => { let i = 0; while (i < LANE.length - 2 && s > LANE[i + 1][0]) i++; const a = LANE[i], b = LANE[i + 1]; return a[1] + (b[1] - a[1]) * smooth(a[0], b[0], s); };

    function rockMat() {
        const t = G.tex('ravin', 512, 1024, (g, w, h) => {
            const r = rng(41), cols = ['#b4694a', '#c4825c', '#a35c42', '#d6a880', '#8f503e', '#bb7452', '#b98d6c', '#9c5e48', '#c9966e'];
            let y = 0, i = 0; while (y < h) { const b = 12 + r() * 46; g.fillStyle = cols[i++ % cols.length]; g.fillRect(0, y, w, b); y += b; }
            for (let k = 0; k < 2200; k++) { g.fillStyle = 'rgba(' + (r() < 0.5 ? '40,14,8,' : '255,220,180,') + r() * 0.14 + ')'; g.fillRect(r() * w, r() * h, 14 + r() * 90, 1 + r() * 4); }
            for (let k = 0; k < 110; k++) { const x = r() * w; g.strokeStyle = 'rgba(40,16,10,' + (0.12 + r() * 0.3) + ')'; g.lineWidth = 1 + r() * 4; g.beginPath(); let yy = r() * h, xx = x; g.moveTo(xx, yy); for (let q = 0; q < 6; q++) { xx += (r() - 0.5) * 18; yy += 12 + r() * 40; g.lineTo(xx, yy); } g.stroke(); }
            for (let k = 0; k < 2600; k++) { const v = r() < 0.5 ? 0 : 255; g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.07)'; g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 5); }
        });
        return new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.6, vertexColors: true, roughness: 0.96, metalness: 0 });
    }

    // Det som bara syns (kollisionen räknas på wallAt/rim/halfW ovan och är orörd):
    /** Lagerföljden bugtar och förskjuts längs ravinen, så att banden i klippan inte ligger som linjaler. */
    const dipAt = (s, side) => N1(s * 0.0032, side * 5.3) * 26 + N1(s * 0.0105, side * 2.1 + 7) * 9 + Math.round(N2(s * 0.0016, side * 3.7) * 1.6) * 11;
    /** Mesor och klackar uppe på högslätten, en bit in från kanten. Själva kanten ligger kvar på radarhöjden. */
    const MESA_Q = [[0, 0], [10, 0], [26, 0.12], [60, 0.75], [120, 1], [210, 0]];
    const mesaAt = (s, side, q) => { let i = 0; while (i < MESA_Q.length - 2 && q > MESA_Q[i + 1][0]) i++; const a = MESA_Q[i], b = MESA_Q[i + 1], w = a[1] + (b[1] - a[1]) * cl((q - a[0]) / (b[0] - a[0]), 0, 1); return Math.max(0, N1(s * 0.0021 + side * 31, 4.2) - 0.05) * 80 * (rim(s) / H) * w; };
    const plateY = (s, side, q) => { const h = rim(s), d = wallAt(s, side, h) + q; return h + N1(s * 0.008 + d * 0.004, d * 0.011) * 5 * Math.min(1, q / 30) + q * 0.02 * (h / H) + mesaAt(s, side, q); };
    const riverC = (s) => Math.sin(s * 0.011) * 13 + Math.sin(s * 0.027) * 6 - Math.pow(Math.max(0, s - MOUTH + 260), 1.45) * 0.055;
    const riverW = (s) => 8 + N1(s * 0.01, 50) * 3 + 14 * Math.exp(-Math.pow((s - 2250) / 60, 2));

    function buildRavine(sc, R) {
        const room = R.roomGroup, ST = 12, n = Math.floor((MOUTH + 420) / ST), r = rng(5);
        // Profil: golv, rasbrant, klippa med avsatser, kant, högslätt
        const ys = [0.0, 0.0, 0.05, 0.12, 0.17, 0.24, 0.31, 0.38, 0.40, 0.48, 0.56, 0.60, 0.68, 0.76, 0.80, 0.88, 0.95, 1.0];
        const plate = [0, 10, 26, 60, 120, 210], pos = [], uv = [], col = [], IDX = [], idx2 = [], uv2 = [], P = ys.length + plate.length - 1 + 1;
        const dark = new T.Color(0x7a5a52), light = new T.Color(0xffffff), green = new T.Color(0x8f9458), sand = new T.Color(0xd0a47c);
        for (let side = -1; side <= 1; side += 2) {
            const base = pos.length / 3;
            for (let i = 0; i <= n; i++) {
                const s = i * ST - 260, h = rim(s);
                for (let j = 0; j < P; j++) {
                    let d, y, c;
                    if (j === 0) { d = 0; y = 0.4 + N1(s * 0.03, 3) * 0.6; c = sand; }
                    else if (j < ys.length) {
                        y = ys[j] * h; d = wallAt(s, side, y) + (j > 3 ? N1(s * 0.055, j * 1.7 + side * 13) * 2.2 : 0);
                        // övre halvan av väggen (ovanför flyghöjden): nischer som bryter den raka kanten
                        if (ys[j] > 0.5) d += Math.max(-2, N1(s * 0.016, side * 23 + 40) * 9) * smooth(0.5, 0.95, ys[j]);
                        c = new T.Color().copy(dark).lerp(light, 0.25 + ys[j] * 0.75);
                        c.multiplyScalar(0.8 + 0.34 * N1(s * 0.0055 + side * 9, y * 0.018));                       // ljusare och mörkare partier
                        const st = N2(s * 0.085, side * 17); if (st > 0.5 && ys[j] > 0.25) c.multiplyScalar(1 - (st - 0.5) * 0.9 * ys[j]);   // mörka rinnmärken från kanten
                        if (j === 1) { d -= 14; y = 0.6 + N1(s * 0.05, side) * 0.8; c = green; }
                    }
                    else { const q = plate[j - ys.length + 1] || 210; d = wallAt(s, side, h) + q; y = plateY(s, side, q); c = new T.Color(0xb8925a).lerp(green, 0.5 + N1(s * 0.012, d * 0.02) * 0.5); const mz = mesaAt(s, side, q); if (mz > 5) c.lerp(new T.Color().copy(dark).lerp(light, 0.8), Math.min(1, mz / 22)); }
                    const dip = dipAt(s, side);
                    const w = world(s, side * d, Math.max(y, 0)); pos.push(w[0], w[1], w[2]); uv.push(s / 90, j < ys.length ? (y + dip) / 74 : (y + dip + (d - wallAt(s, side, h)) * 0.2) / 74); col.push(c.r, c.g, c.b); uv2.push(w[0] / 90, w[2] / 90);
                }
            }
            for (let i = 0; i < n; i++) for (let j = 0; j < P - 1; j++) { const a = base + i * P + j, b = a + 1, c = a + P, d = c + 1, idx = j < 1 || j >= ys.length - 1 ? idx2 : IDX; if (side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
        }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(IDX); g.computeVertexNormals();
        const rm = sc.rock = rockMat(); rm.side = T.DoubleSide; const m = new T.Mesh(g, rm); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.noContact = true; room.add(m);
        // högslätten utanför: grovt rutnät som hoppar över ravinen
        const gp = [], gu = [], gc = [], gi = [], NX = 96, ext = 8600, ctr = at(2600), near = (x, z) => { let b = 1e18, bs = 0; for (let i = 0; i < C.length; i += 5) { const dx = x - C[i][0], dz = z - C[i][1], q = dx * dx + dz * dz; if (q < b) { b = q; bs = i * DS; } } return [Math.sqrt(b), bs]; };
        const info = []; for (let j = 0; j <= NX; j++) for (let i = 0; i <= NX; i++) { const x = ctr.x + (i / NX - 0.5) * ext, z = ctr.z + (j / NX - 0.5) * ext, [d, s] = near(x, z), h = rim(s) * (1 - 0) ; const y = s < MOUTH + 300 ? h + 1 + N1(x * 0.0016, z * 0.0016) * 16 * smooth(200, 700, d) + (h > 30 ? smooth(700, 2600, d) * 40 : 0) : -0.4; gp.push(x, y, z); gu.push(x / 120, z / 120); const c = new T.Color(0xb48a54).lerp(green, 0.45 + N1(x * 0.004, z * 0.004) * 0.5); gc.push(c.r, c.g, c.b); info.push([d, s]); }
        for (let j = 0; j < NX; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, q = [a, a + 1, a + NX + 1, a + NX + 2]; const cnt = q.filter(k => info[k][0] < 190 && info[k][1] < MOUTH + 200).length; if (cnt) continue; gi.push(q[0], q[2], q[1], q[1], q[2], q[3]); }
        const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(gp, 3)); g2.setAttribute('uv', new T.Float32BufferAttribute(gu, 2)); g2.setAttribute('color', new T.Float32BufferAttribute(gc, 3)); g2.setIndex(gi); g2.computeVertexNormals();
        const gt = G.tex('savann', 256, 256, (q, w, h) => { const rr = rng(8); q.fillStyle = '#d8c09a'; q.fillRect(0, 0, w, h); for (let i = 0; i < 3800; i++) { q.fillStyle = 'hsla(' + (24 + rr() * 50) + ',' + (30 + rr() * 26) + '%,' + (34 + rr() * 34) + '%,0.4)'; q.fillRect(rr() * w, rr() * h, 1 + rr() * 4, 1 + rr() * 6); } });
        const gm = new T.MeshStandardMaterial({ map: gt, vertexColors: true, roughness: 0.98 }); { const f = new T.BufferGeometry(); f.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); f.setAttribute('uv', new T.Float32BufferAttribute(uv2, 2)); f.setAttribute('color', new T.Float32BufferAttribute(col, 3)); f.setIndex(idx2); f.computeVertexNormals(); const fm = gm.clone(); fm.side = T.DoubleSide; const o = new T.Mesh(f, fm); o.receiveShadow = true; o.frustumCulled = false; o.userData.noContact = true; room.add(o); } const hm = new T.Mesh(g2, gm); hm.receiveShadow = true; hm.frustumCulled = false; hm.userData.noContact = true; room.add(hm);
        // slätten vid flygfältet
        const [px, , pz] = world(FIELD + 1500, 0), plain = new T.Mesh(new T.PlaneGeometry(9000, 9000), new T.MeshStandardMaterial({ map: (() => { const t = gt.clone(); t.needsUpdate = true; t.repeat.set(75, 75); return t; })(), color: 0xc08a5a, roughness: 0.98 })); plain.rotation.x = -Math.PI / 2; plain.position.set(px, -0.5, pz); plain.receiveShadow = true; plain.userData.noContact = true; room.add(plain);
        // floden på botten
        const rp = [], ri = []; let k = 0; for (let s = -250; s < MOUTH + 900; s += 14) { const c = Math.sin(s * 0.011) * 13 + Math.sin(s * 0.027) * 6 - Math.pow(Math.max(0, s - MOUTH + 260), 1.45) * 0.055, w = 8 + N1(s * 0.01, 50) * 3 + 14 * Math.exp(-Math.pow((s - 2250) / 60, 2)); const a = world(s, c - w, 1.5), b = world(s, c + w, 1.5); rp.push(...a, ...b); if (k) ri.push(k * 2 - 2, k * 2 - 1, k * 2, k * 2 - 1, k * 2 + 1, k * 2); k++; }
        const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); rg.setIndex(ri); sc.water = G.waterMat({ sun: SUN, deep: 0x3a3a30, horizon: 0xe8a066, sky: 0x8a78a0, sunColor: 0xffa860, glitter: 3, fog: 0xd09674, fogDensity: 0.0007 }); sc.water.side = T.DoubleSide; const river = new T.Mesh(rg, sc.water); river.frustumCulled = false; river.userData.noContact = true; room.add(river);
        // strömfåror: ljusa strimmor som driver nedströms, så att man ser att vattnet rinner
        { const fp = [], fu = [], fi = []; let n2 = 0; for (let s = -250; s < MOUTH + 900; s += 14) { const c = riverC(s), w = riverW(s) * 0.86, a = world(s, c - w, 1.62), b = world(s, c + w, 1.62); fp.push(...a, ...b); fu.push(0, s / 52, 1, s / 52); if (n2) fi.push(n2 * 2 - 2, n2 * 2 - 1, n2 * 2, n2 * 2 - 1, n2 * 2 + 1, n2 * 2); n2++; }
            const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); fg.setAttribute('uv', new T.Float32BufferAttribute(fu, 2)); fg.setIndex(fi);
            const ft = K.canvasTexture(128, 256, (g, w, h) => { const rr = rng(23); g.clearRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = 8 + rr() * (w - 16), y = rr() * h, l = 24 + rr() * 90, a = 0.12 + rr() * 0.4, gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,' + a + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, y, 1 + rr() * 3.5, l); if (y + l > h) g.fillRect(x, y - h, 1 + rr() * 3.5, l); }
                g.globalCompositeOperation = 'destination-in'; const e = g.createLinearGradient(0, 0, w, 0); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(0.2, 'rgba(0,0,0,1)'); e.addColorStop(0.8, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(0, 0, w, h); });
            ft.wrapS = ft.wrapT = T.RepeatWrapping; sc.flowTex = ft;
            const fm = new T.Mesh(fg, new T.MeshBasicMaterial({ map: ft, color: 0xffe6cc, transparent: true, opacity: 0.46, depthWrite: false, side: T.DoubleSide })); fm.frustumCulled = false; fm.userData.noContact = true; fm.renderOrder = 1; room.add(fm); }
        // klippnålar
        const rocks = new T.Group();
        const needle = (s, d, r0, r1, h, seed) => { const [x, , z] = world(s, d), gg = new T.CylinderGeometry(1, 1, 1, 14, 16), p = gg.attributes.position, u = gg.attributes.uv; for (let i = 0; i < p.count; i++) { const q = p.getY(i) + 0.5, a = Math.atan2(p.getZ(i), p.getX(i)), on = Math.hypot(p.getX(i), p.getZ(i)) > 0.5, rr = on ? (r0 + (r1 - r0) * Math.pow(q, 0.6)) * (1 + 0.16 * N1(a * 1.4 + seed, q * 6) + 0.1 * Math.sin(q * 34)) : 0; p.setXYZ(i, Math.cos(a) * rr, q * h, Math.sin(a) * rr); u.setXY(i, u.getX(i) * 1.2, q * h / 74); } gg.computeVertexNormals(); const cc = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const q = 0.55 + 0.45 * p.getY(i) / h; cc.set([q, q, q], i * 3); } gg.setAttribute('color', new T.BufferAttribute(cc, 3)); const o = new T.Mesh(gg, rm); o.position.set(x, 0, z); o.castShadow = o.receiveShadow = true; o.userData.noContact = true; room.add(o); };
        NEEDLES.forEach((q, i) => needle(q[0], q[1], q[2], q[3], q[4], i * 7));
        // naturliga broar
        ARCHES.forEach(([s, lo, th], ai) => { const wl = wallAt(s, -1, lo + 20) + 6, wr = wallAt(s, 1, lo + 20) + 6, ap = [], au = [], ac = [], aid = [], nx = 22, nr = 12; for (let i = 0; i <= nx; i++) { const f = i / nx, d = -wl + (wl + wr) * f, bow = Math.sin(f * Math.PI), y0 = lo - (1 - bow) * 16, t2 = th * (0.75 + (1 - bow) * 1.1), wd = 11 + (1 - bow) * 15; for (let j = 0; j <= nr; j++) { const a = j / nr * Math.PI * 2, nn = 1 + 0.2 * N1(i * 0.8 + ai * 9, a * 1.2), oy = y0 + t2 / 2 + Math.sin(a) * t2 / 2 * nn, os = Math.cos(a) * wd * nn, w = world(s + os, d, oy); ap.push(...w); au.push(d / 90, oy / 74); const c = 0.6 + 0.4 * Math.max(0, Math.sin(a)); ac.push(c, c, c); } } for (let i = 0; i < nx; i++) for (let j = 0; j < nr; j++) { const a = i * (nr + 1) + j, b = a + 1, c = a + nr + 1, d = c + 1; aid.push(a, b, c, b, d, c); } const ag = new T.BufferGeometry(); ag.setAttribute('position', new T.Float32BufferAttribute(ap, 3)); ag.setAttribute('uv', new T.Float32BufferAttribute(au, 2)); ag.setAttribute('color', new T.Float32BufferAttribute(ac, 3)); ag.setIndex(aid); ag.computeVertexNormals(); const o = new T.Mesh(ag, rm); o.castShadow = o.receiveShadow = true; o.userData.noContact = true; room.add(o); });
        void rocks; void r;
        // vattenfallet
        { const [s, side] = FALL, h = rim(s), top = wallAt(s, side, h), parts = sc.fall = []; const tx = K.canvasTexture(128, 512, (q, w, hh) => { const rr = rng(4); q.clearRect(0, 0, w, hh); for (let i = 0; i < 240; i++) { const x = rr() * w, y = rr() * hh, l = 40 + rr() * 160, a = 0.1 + rr() * 0.35, e = Math.min(1, Math.min(x, w - x) / 26); q.fillStyle = 'rgba(255,248,238,' + a * e + ')'; q.fillRect(x, y, 1 + rr() * 4, l); q.fillRect(x, y - hh, 1 + rr() * 4, l); } }); tx.wrapT = T.RepeatWrapping; [[0, 17, 1], [3, 11, 1.4]].forEach(([o, w, v]) => { const t = tx.clone(); t.needsUpdate = true; t.wrapT = T.RepeatWrapping; t.repeat.set(1, 1.4); const vg = new T.PlaneGeometry(w, h + 4, 1, 10), p = vg.attributes.position; for (let i = 0; i < p.count; i++) { const q = 1 - (p.getY(i) / (h + 4) + 0.5); p.setZ(i, Math.pow(q, 0.55) * 44 + o); p.setX(i, p.getX(i) * (0.7 + q * 0.7)); } vg.computeVertexNormals(); const f = new T.Mesh(vg, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide, color: 0xffe2cc })); const w0 = world(s, side * (top - 4), h / 2), c = at(s); f.position.set(w0[0], w0[1], w0[2]); f.rotation.y = Math.atan2(-Math.cos(c.h) * side, -Math.sin(c.h) * side); f.userData.noContact = true; f.renderOrder = 2; room.add(f); parts.push({ t, v }); });
            sc.mistAt = new T.Vector3(...world(s, side * (halfW(s, side) + 4), 5)); }
        // Växtlighet. Uppe på slätten miombo: glesa, flatkroniga träd, och i september slår de nya löven ut kopparröda.
        // Nere vid vattnet galleriskog, palmer och gräs. På klipphyllorna buskar. Allt i ett fåtal ritanrop.
        const q = rng(19), inst = (geo, mat, items) => { const m = new T.InstancedMesh(geo, mat, items.length), m4 = new T.Matrix4(), qq = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sv = new T.Vector3(), cc = new T.Color();
            items.forEach((it, k) => { e.set(it[7] || 0, it[6] || 0, it[8] || 0); qq.setFromEuler(e); m4.compose(v.set(it[0], it[1], it[2]), qq, sv.set(it[3], it[4], it[5])); m.setMatrixAt(k, m4); m.setColorAt(k, cc.set(it[9] === undefined ? 0xffffff : it[9]).multiplyScalar(0.84 + q() * 0.3)); });
            m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.userData.noContact = true; room.add(m); return m; };
        const lump = (det) => { const g = new T.IcosahedronGeometry(1, det), P2 = g.attributes.position; for (let k = 0; k < P2.count; k++) { const f = 0.84 + ((Math.sin(P2.getX(k) * 12.9 + P2.getY(k) * 78.2 + P2.getZ(k) * 37.7) * 43758.5) % 1 + 1) % 1 * 0.3; P2.setXYZ(k, P2.getX(k) * f, P2.getY(k) * f, P2.getZ(k) * f); } g.computeVertexNormals(); return g; };
        const leaf = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.98, flatShading: true }), bark = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
        const stem = new T.CylinderGeometry(0.5, 1, 1, 5); stem.translate(0, 0.5, 0);
        const pick = (a) => a[Math.floor(q() * a.length)], clear = (s, d) => !NEEDLES.some(z => Math.hypot(z[0] - s, z[1] - d) < z[2] + 6);
        const crowns = [], stems = [], fronds = [], tufts = [], stones = [];
        const MIOMBO = [0x7a7a34, 0x8a8038, 0x6a7030, 0x94903e, 0xa0703a, 0xb05a34, 0x86803a], GALLERI = [0x35562c, 0x3f6430, 0x2c4a2a, 0x4a6e34, 0x56703a], GRAS = [0xc8b060, 0xb8a850, 0x9a9a48, 0xd6c070];
        // miombo på högslätten
        for (let k = 0; k < 760; k++) { const s = -200 + q() * (MOUTH + 100), side = q() < 0.5 ? -1 : 1, off = 7 + q() * q() * 180, w = world(s, side * (wallAt(s, side, rim(s)) + off)), y = plateY(s, side, off) - 0.5, th = 4 + q() * 5, cw = th * (0.55 + q() * 0.3), col = pick(MIOMBO), ry = q() * 6;
            stems.push([w[0], y, w[2], 0.3, th, 0.3, ry, (q() - 0.5) * 0.24, (q() - 0.5) * 0.24, 0x4a3626]);
            crowns.push([w[0], y + th * 1.02, w[2], cw, th * 0.2, cw, ry, 0, 0, col]);
            crowns.push([w[0] + Math.cos(ry) * cw * 0.55, y + th * 0.9, w[2] + Math.sin(ry) * cw * 0.55, cw * 0.6, th * 0.15, cw * 0.6, ry, 0, 0, col]); }
        // galleriskog och palmer längs floden, gräs på bankarna
        for (let k = 0; k < 520; k++) { const s = -200 + q() * (MOUTH + 260), sd = q() < 0.5 ? -1 : 1, near2 = q() < 0.7, d = near2 ? riverC(s) + sd * (riverW(s) + 3 + q() * q() * 20) : sd * (20 + q() * (halfW(s, sd) - 26)); if (Math.abs(d) > halfW(s, d < 0 ? -1 : 1) - 15 || !clear(s, d)) continue;
            const w = world(s, d), h = near2 ? 8 + q() * 9 : 4 + q() * 5, ry = q() * 6, col = pick(near2 ? GALLERI : MIOMBO), cw = h * (near2 ? 0.34 : 0.5);
            stems.push([w[0], 0.4, w[2], 0.42, h * 0.62, 0.42, ry, (q() - 0.5) * 0.2, (q() - 0.5) * 0.2, 0x3e2e22]);
            crowns.push([w[0], 0.4 + h * 0.74, w[2], cw, h * (near2 ? 0.3 : 0.18), cw, ry, 0, 0, col]);
            if (near2) crowns.push([w[0] + Math.cos(ry) * cw * 0.7, 0.4 + h * 0.6, w[2] + Math.sin(ry) * cw * 0.7, cw * 0.7, h * 0.22, cw * 0.7, ry, 0, 0, col]); }
        for (let k = 0; k < 90; k++) { const s = -150 + q() * (MOUTH + 500), sd = q() < 0.5 ? -1 : 1, d = riverC(s) + sd * (riverW(s) + 1.5 + q() * 7); if (!clear(s, d)) continue; const w = world(s, d), h = 8 + q() * 7, lx = (q() - 0.5) * 0.3, lz = (q() - 0.5) * 0.3;
            stems.push([w[0], 0.4, w[2], 0.2, h, 0.2, 0, lx, lz, 0x6a5a48]); fronds.push([w[0] - Math.sin(lz) * h, 0.4 + h * 0.99, w[2] + Math.sin(lx) * h, 3 + q() * 1.2, 2.2, 3 + q() * 1.2, q() * 6, lx, lz, pick(GALLERI)]); }
        for (let k = 0; k < 640; k++) { const s = -200 + q() * (MOUTH + 500), sd = q() < 0.5 ? -1 : 1, d = riverC(s) + sd * (riverW(s) + 0.5 + q() * 9); if (!clear(s, d)) continue; const w = world(s, d), r2 = 1.1 + q() * 1.6; tufts.push([w[0], 0.35, w[2], r2, 0.8 + q() * 1.5, r2, q() * 6, 0, 0, pick(GRAS)]); }
        // buskar på klipphyllorna
        for (let k = 0; k < 340; k++) { const s = -150 + q() * (MOUTH - 300), side = q() < 0.5 ? -1 : 1, h = rim(s), lv = 2 + Math.floor(q() * 3), y = lv / 5 * h; if (h < 60) continue; const w = world(s, side * (wallAt(s, side, y - 0.6) + 1.3), y + 0.2), r2 = 1.1 + q() * 1.5; crowns.push([w[0], w[1] + r2 * 0.5, w[2], r2, r2 * 0.7, r2, q() * 6, 0, 0, pick(q() < 0.6 ? MIOMBO : GRAS)]); }
        // nedrasade block på rasbranten och ute på ravinbotten
        const ROCK = [0xb4694a, 0xa35c42, 0xc4825c, 0x8f503e, 0xbb7452];
        for (let k = 0; k < 520; k++) { const s = -200 + q() * (MOUTH + 100), side = q() < 0.5 ? -1 : 1, yt = q() * 14, out = q() < 0.25 ? q() * 12 : 0, d = halfW(s, side) + yt * 0.75 - 1.2 - out, y = out ? 0.4 : yt, r2 = 0.8 + Math.pow(q(), 3) * 5.2; if (!clear(s, side * d)) continue; const w = world(s, side * d, y); stones.push([w[0], y + r2 * 0.25, w[2], r2, r2 * (0.55 + q() * 0.4), r2 * (0.8 + q() * 0.5), q() * 6, q() * 0.6, q() * 0.6, pick(ROCK)]); }
        inst(lump(1), leaf, crowns); inst(stem, bark, stems); inst(lump(0), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96, flatShading: true }), stones);
        { const tg = new T.ConeGeometry(1, 1, 5); tg.translate(0, 0.5, 0); const tm = inst(tg, leaf, tufts); tm.castShadow = false; }
        { const pg = new T.ConeGeometry(1, 0.5, 7, 1, true); const pm = inst(pg, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: true, side: T.DoubleSide }), fronds); void pm; }
        // Dis som hänger kvar i ravinen: tunna, varma slöjor tvärs över dalen. De tonas in på håll och löses upp när man kommer nära.
        { const ht = K.canvasTexture(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h * 0.62, 2, w / 2, h * 0.62, w * 0.5); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
            sc.haze = []; for (let s = 520; s < MOUTH - 150; s += 340) { const p = at(s), wd = halfW(s, -1) + halfW(s, 1) + 70, m = new T.Mesh(new T.PlaneGeometry(wd * 1.5, 190), new T.MeshBasicMaterial({ map: ht, color: 0xffc898, transparent: true, opacity: 0, depthWrite: false, fog: false, side: T.DoubleSide }));
                m.position.set(p.x, 62, p.z); m.rotation.y = Math.PI - p.h; m.frustumCulled = false; m.userData.noContact = true; m.renderOrder = 3; room.add(m); sc.haze.push(m); } }
        // fåglar över ravinen
        const bp = new Float32Array(70 * 3); for (let i = 0; i < 70; i++) { bp[i * 3] = (q() - 0.5) * 70; bp[i * 3 + 1] = (q() - 0.5) * 24; bp[i * 3 + 2] = (q() - 0.5) * 70; } const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(bp, 3)); sc.birds = [620, 1900, 3650].map(s => { const b = new T.Points(bg, new T.PointsMaterial({ color: 0x2a1a1a, size: 3.2, map: G.birdTex(), transparent: true, depthWrite: false })); b.position.set(...world(s, 0, 128)); b.userData.noContact = true; room.add(b); return b; });
    }

    // ------------------------------------------------------------------
    // Flygfältet
    // ------------------------------------------------------------------
    /** Litet tvåsitsigt skolplan med V-formad stjärt och vingspetstankar. Nosen åt +z. */
    function makeSkolplan() {
        const g = new T.Group(), sk = new T.MeshStandardMaterial({ color: 0xc8ccc8, roughness: 0.5, metalness: 0.2 }), dk = M('svart'), gr = M('gron');
        const f = lathe(g, [[0.05, 5], [0.34, 4.3], [0.56, 3], [0.62, 1], [0.5, -2], [0.22, -5], [0.05, -5.2]], 0, 0, 0, sk, 16); f.rotation.x = Math.PI / 2;
        const w = new T.Shape(); [[0, 1.1], [5.6, 0.5], [5.6, -0.4], [0, -0.9], [-5.6, -0.4], [-5.6, 0.5]].forEach((p, i) => i ? w.lineTo(...p) : w.moveTo(...p)); const wm = new T.Mesh(new T.ExtrudeGeometry(w, { depth: 0.14, bevelEnabled: false }), sk); wm.rotation.x = Math.PI / 2; wm.position.y = -0.05; g.add(wm);
        [-1, 1].forEach(s => { const t = lathe(g, [[0.02, 1.2], [0.2, 0.7], [0.22, -0.6], [0.02, -1.1]], s * 5.7, 0, 0, gr, 10); t.rotation.x = Math.PI / 2; const e = cyl(g, 0.3, 0.32, 3.2, s * 0.72, -1.7, -0.6, sk, 12); e.position.set(s * 0.74, 0.02, -0.6); e.rotation.x = Math.PI / 2; const h = cyl(g, 0.24, 0.24, 0.05, 0, 0, 0, dk, 12); h.position.set(s * 0.74, 0.02, 1.02); h.rotation.x = Math.PI / 2; const v = box(g, 0.1, 2.5, 1.1, 0, 0, 0, sk); v.position.set(s * 0.95, 0.85, -4.3); v.rotation.z = -s * 0.85; });
        const c = ball(g, 1, 0, 0.55, 1.5, new T.MeshStandardMaterial({ color: 0x7ab0d0, roughness: 0.08, metalness: 0.4, transparent: true, opacity: 0.4 }), 1, 14); c.scale.set(0.42, 0.46, 1.9);
        [[0, 3.2], [-1.5, 0], [1.5, 0]].forEach(([x, z]) => { cyl(g, 0.05, 0.05, 0.8, x, -1.15, z, dk, 6); const q = cyl(g, 0.24, 0.24, 0.14, 0, 0, 0, dk, 12); q.position.set(x, -1.1, z); q.rotation.z = Math.PI / 2; });
        g.userData.y0 = 1.35; return g;
    }
    function buildField(sc, R) {
        const room = R.roomGroup, p = at(FIELD), g = new T.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = Math.PI - p.h + Math.PI;      // lokalt: -z framåt längs banan, +x höger
        g.rotation.y = -p.h; const live = sc.live = {}, r = rng(3);
        const lat = G.tex('laterit', 256, 1024, (q, w, h) => { const rr = rng(6); q.fillStyle = '#b06a44'; q.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const v = rr(); q.fillStyle = 'hsla(' + (12 + v * 16) + ',46%,' + (30 + rr() * 26) + '%,0.4)'; q.fillRect(rr() * w, rr() * h, 2 + rr() * 6, 2 + rr() * 16); } q.fillStyle = 'rgba(40,20,14,0.16)'; [90, 160].forEach(x => q.fillRect(x, 0, 9, h)); q.fillStyle = 'rgba(245,236,220,0.75)'; for (let y = 20; y < h; y += 128) q.fillRect(w / 2 - 3, y, 6, 62); q.fillRect(5, 0, 5, h); q.fillRect(w - 10, 0, 5, h); });
        const strip = new T.Mesh(new T.PlaneGeometry(46, 1300), new T.MeshStandardMaterial({ map: (() => { const t = lat.clone(); t.needsUpdate = true; t.repeat.set(1, 7); return t; })(), roughness: 0.97 })); strip.rotation.x = -Math.PI / 2; strip.position.set(0, 0.15, -180); strip.receiveShadow = true; strip.userData.live = true; g.add(strip);
        const apron = new T.Mesh(new T.PlaneGeometry(110, 170), new T.MeshStandardMaterial({ map: lat, color: 0xe8d0b8, roughness: 0.97 })); apron.rotation.x = -Math.PI / 2; apron.position.set(74, 0.1, -20); apron.receiveShadow = true; apron.userData.live = true; g.add(apron);
        const wall = new T.MeshStandardMaterial({ color: 0xd8c8a8, roughness: 0.9, map: G.stoneTex() }), tin = new T.MeshStandardMaterial({ color: 0x9a8a7a, roughness: 0.6, metalness: 0.2, map: G.tex('korr', 128, 64, (q, w, h) => { for (let x = 0; x < 32; x++) { q.fillStyle = x % 2 ? '#c8bcae' : '#8a7e72'; q.fillRect(x * 4, 0, 4, h); } q.fillStyle = 'rgba(140,60,30,0.3)'; for (let i = 0; i < 40; i++) q.fillRect(Math.random() * w, Math.random() * h, 8, 5); }) });
        [[112, -60], [112, 10]].forEach(([x, z]) => { const h = new T.Mesh(new T.CylinderGeometry(17, 17, 40, 20, 1, false, 0, Math.PI), tin); h.rotation.z = Math.PI / 2; h.rotation.y = 0; const w = new T.Group(); w.position.set(x, 0, z); w.add(h); h.rotation.set(Math.PI / 2, 0, 0); h.rotation.set(0, 0, Math.PI / 2); box(w, 0.6, 14, 30, -19.6, 0, 0, M('svart')); g.add(w); });
        const tw = new T.Group(); box(tw, 8, 13, 8, 0, 0, 0, wall); box(tw, 11, 4, 11, 0, 13, 0, M('glas')); box(tw, 12.4, 0.8, 12.4, 0, 17, 0, M('krita')); box(tw, 12.4, 0.6, 12.4, 0, 12.6, 0, M('krita')); cyl(tw, 0.1, 0.16, 8, 3, 17.8, 3, M('jarn'), 5); K.sign(tw, 'TOUR DE CONTRÔLE', 7.4, 1.0, -5.55, 11.9, 0, { bg: '#f2ead8', fg: '#3a2a1a', border: false, ry: -Math.PI / 2 }); tw.position.set(66, 0, 50); g.add(tw);
        [[92, 48, 16, 9], [92, 70, 12, 8], [84, -112, 14, 10]].forEach(([x, z, w, d]) => { box(g, w, 4.4, d, x, 0, z, wall); prism(g, w + 1.6, 2.4, d + 1.6, x, 4.4, z, tin); });
        // vindstrut
        const sock = live.sock = new T.Group(); sock.userData.live = true; const so = cyl(sock, 0.5, 1.0, 5, 0, 0, 0, M('rod'), 12); so.position.set(2.6, 0, 0); so.rotation.z = -Math.PI / 2 + 0.25; const so2 = cyl(sock, 0.82, 0.95, 1.1, 0, 0, 0, M('krita'), 12); so2.position.set(1.4, 0.3, 0); so2.rotation.z = -Math.PI / 2 + 0.25; sock.position.set(40, 9, 26); g.add(sock); cyl(g, 0.12, 0.18, 9.4, 40, 0, 26, M('krita'), 6);
        // fat, lådor, en jeep
        live.barrels = []; for (let i = 0; i < 9; i++) { const b = cyl(g, 0.45, 0.45, 1.3, 52 + (i % 3) * 1.1, 0, -24 + Math.floor(i / 3) * 1.1, i % 2 ? M('rod') : M('bla'), 12); b.userData.live = true; b.castShadow = true; live.barrels.push(b); } for (let i = 0; i < 7; i++) box(g, 1.6, 1.2, 1.2, 58 + (i % 4) * 1.8, i > 3 ? 1.2 : 0, -30, M('tra'));
        { const j = new T.Group(), gm = M('gron'); box(j, 1.7, 0.7, 3.4, 0, 0.6, 0, gm); box(j, 1.6, 0.7, 0.1, 0, 1.3, 0.5, M('glas')); [[-0.8, 1.1], [0.8, 1.1], [-0.8, -1.1], [0.8, -1.1]].forEach(([x, z]) => { const w = cyl(j, 0.4, 0.4, 0.3, 0, 0, 0, M('svart'), 12); w.position.set(x, 0.42, z); w.rotation.z = Math.PI / 2; }); j.position.set(48, 0, 8); j.rotation.y = 0.7; g.add(j); }
        for (let i = 0; i < 16; i++) K.tree(g, 'palm', 128 + r() * 40, -150 + i * 19, 9 + r() * 5);
        for (let i = 0; i < 26; i++) [-24.5, 24.5].forEach(x => { const l = ball(g, 0.35, x, 0.5, 420 - i * 46, K.glow(0xffd890), 1, 6); void l; });
        room.add(merge(g)); sc.fieldM = g;
        const gp = new T.Group(); gp.position.copy(g.position); gp.rotation.copy(g.rotation); room.add(gp); sc.gp = gp; void live;
        // de tre skolplanen; det mittersta är på väg ut
        live.planes = [[60, -52, -1.2], [60, -78, -1.2], [PILOT[1], 0, 0]].map(([x, z, ry], i) => { const f = makeSkolplan(), q = merge(f); q.position.set(x, 1.35, z); q.rotation.y = Math.PI + ry; gp.add(q); if (i === 2) live.hot = q; return q; });
        const st = { kind: 'teen', jacketColor: 0x8a8a5a, shirtColor: 0x8a8a5a, pantsColor: 0x8a8a5a, hairColor: 0x3a2a1a, hat: 'helmet', beard: 'mustache', heightScale: 1.02, shoulderScale: 1.08 };
        live.pilot = K.person(R, 'legopilot', st, 0, 0, 0, 0, 1.0); live.mek = K.person(R, 'mekaniker', { kind: 'teen', jacketColor: 0x3f5a7a, shirtColor: 0xd8d0c0, pantsColor: 0x3f5a7a, hairColor: 0x1a1410, hat: 'flat', skinColor: 0x7a4a30, heightScale: 0.98 }, 0, 0, 0, 0, 1.0);
        sc.fw = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(gp.matrixWorld); gp.updateMatrixWorld(true); sc.fieldYaw = -p.h;
    }

    // ------------------------------------------------------------------
    const SUN = [-0.985, 0.17, -0.02];
    K.makeScene({
        id: 'scene4_flyg_katanga', mode: 'cutscene', fog: [0xd09674, 0.0007], ambience: 'heat',
        grade: { exposure: 1.42, bloom: 0.5, bloomThreshold: 0.88, vignette: 0.34, saturation: 0.86, contrast: 1.07, aberration: 0.001, shadowTint: [0.93, 0.95, 1.1], highTint: [1.12, 1.0, 0.86] },
        build(R, gs) {
            if (window.SceneKitEnsureBag) window.SceneKitEnsureBag(gs);
            F.enter({ far: 9000 }); const room = R.roomGroup, me = this;
            room.add(new T.HemisphereLight(0xe0b8c0, 0x8a4a30, 0.86)); this.sun = G.sunLight(room, [-0.93, 0.36, 0.12], 0xffb070, 1.7, 420); const fill = new T.DirectionalLight(0x9a90d8, 0.34); fill.position.set(0.6, 0.7, 0.4); room.add(fill);
            room.add(G.sky({ sun: SUN, seed: 31, stops: [[1, '#2f4a92'], [0.55, '#5a6cb0'], [0.28, '#a084a8'], [0.13, '#e09a78'], [0.04, '#ffc078'], [0, '#ffd088'], [-0.04, '#c88a68'], [-1, '#8a5a48']], glow: 'rgba(255,196,110,A)', cloudLit: 'rgba(255,196,140,A)', cloudShade: 'rgba(150,100,130,A)', clouds: 52 }));
            this.disc = G.sunDisc(SUN, 0xffb060, 640); room.add(this.disc);
            buildRavine(this, R); buildField(this, R); locate.reset(0);
            this.jet = G.flyJet(room); this.trail = G.puffPool(room, 70, 0xf0c8a0); this.dust = G.puffPool(room, 70, 0xd09a70); this.mist = G.puffPool(room, 34, 0xffeadc); this.wash = G.puffPool(room, 56, 0xe2b48c);
            const p0 = world(20, 0, 62); this.phase = 'ankomst'; this.ph = 0; this.clock = 0; this.seenHigh = 0; this.said = {};
            const solid = (x, y, z) => {
                const q = locate.find(x, z), s = q.s, d = q.d, side = d < 0 ? -1 : 1, ad = Math.abs(d); if (y < 1.4) return { kind: ad < 24 && s < MOUTH ? 'vatten' : 'mark', name: 'marken' };
                const h = rim(s); if (h > 3 && y < h) { const w = wallAt(s, side, y); if (ad > w - 0.6) { return { kind: 'vagg', name: 'ravinväggen', n: [-side * Math.cos(q.h), 0, -side * Math.sin(q.h)] }; } }
                for (const k of NEEDLES) if (y < k[4] && Math.abs(s - k[0]) < 30) { const rr = k[2] + (k[3] - k[2]) * Math.pow(y / k[4], 0.6) + 0.4; if (Math.hypot(s - k[0], d - k[1]) < rr) { const px = s - k[0], pd = d - k[1], l = Math.hypot(px, pd) || 1, c = Math.cos(q.h), n = Math.sin(q.h); return { kind: 'torn', name: 'klippnålen', n: [(n * px + c * pd) / l, 0, (-c * px + n * pd) / l] }; } }
                for (const a of ARCHES) if (Math.abs(s - a[0]) < 17) { const wl = wallAt(a[0], -1, a[1]) + 6, wr = wallAt(a[0], 1, a[1]) + 6, f = cl((d + wl) / (wl + wr), 0, 1), bow = Math.sin(f * Math.PI), y0 = a[1] - (1 - bow) * 16, t2 = a[2] * (0.75 + (1 - bow) * 1.1); if (y > y0 && y < y0 + t2 && Math.abs(s - a[0]) < 11 + (1 - bow) * 15) return { kind: 'torn', name: 'stenbron' }; }
                if (s > FIELD - 160 && s < FIELD + 180) { if (Math.abs(d - 66) < 7 && Math.abs(s - (FIELD - 50)) < 7 && y < 20) return { kind: 'torn', name: 'kontrolltornet' }; if (d > 90 && d < 134 && s > FIELD - 34 && s < FIELD + 84 && y < 18) return { kind: 'tak', name: 'hangartaket' }; }
                return null;
            };
            F.begin({
                jet: this.jet, pos: p0, yaw: at(20).h, speed: 68, base: 66, assist: 0.5, softTowers: true, live: false, auto: true, boost: 0.42, ceil: 215, altMax: 250, turn: 0.72, camDist: 24, ground: () => 0.4, solid,
                autoTarget: (s) => me.autoTarget(s), autoEbk: () => me.phase === 'ravin' && me.s > FIELD - 330, ebkHot: () => me.phase === 'ravin' && me.s > FIELD - 330 && me.s < FIELD + 60,
                goalHead: 'KUNDELUNGU', goal: () => me.s > MOUTH - 200 ? 'Lågt över banan. EBK rakt över planet!' : 'Håll er i ravinen, under kanten.',
                onRewound: (S) => { const q = locate.find(S.pos.x, S.pos.z); locate.commit(Math.max(0, q.s)); me.high = 0; me.clock = Math.min(me.clock, me.clockAt(q.s)); me.passed = false; me.shock = 0; },
                failLine: (why, n) => { if (n % 5 === 0) return 'Ingen skyndar på er. Conny kan den här ravinen utantill nu, om ni låter honom flyga.'; const L = { 'ravinväggen': 'Nej. Den väggen har stått där i sexhundra miljoner år, och den har ingen buckla av ett svenskt flygplan.', 'klippnålen': 'Nej. Klippan står kvar. Alltså svängde de. Vi tar om det.', stenbron: 'Nej. Under, sa Lasse. Inte genom.', kontrolltornet: 'Nej. Kontrolltornet blev skrämt den dagen, inte träffat. En gång till.' }; return L[why] || 'Nej. Så gick det inte till. Vi backar filmen.'; },
                onScrape: (h) => { if (h.kind === 'vagg' && !me.said.v) { me.said.v = 1; F.radio([['lasse', 'Vi skrapade i Afrika, Conny!'], ['conny', 'Dä va Afrika som skrapa i oss.']]); } }
            });
        },
        onEnter(c) {
            this.c = c; const me = this; this.chaseLines = true;
            c.seq([
                ['berattare', 'Solen höll på att gå ner över Addis Abeba när de lyfte. Men de flög så fort åt sydväst att den aldrig hann. Det var fortfarande kväll när Katanga öppnade sig under dem.'],
                ['lasse', 'Kundelungu-platån. Atlasen visar en ravin som slutar vid ett flygfält. Och på flygfältet står Katangas jaktflyg.'],
                ['conny', 'Hela?'],
                ['lasse', 'Tre skolplan. Men det räcker för att förstöra för oss. Om en enda pilot kommer upp måste någon skjuta, och det tänker vi inte göra.'],
                ['conny', 'Då får han inte vilja upp. Vi tar ravinen, så radarn inget ser, å så hälsar vi på. Lågt. Mä efterbrännkammarn.']
            ], () => F.showCard({ kicker: 'LASSES PLAN · SKRIVEN PÅ LIMPPAPPERET', title: 'GENOM RAVINEN', button: 'TA SPAKEN', rows: ['1. Håll er nere under kanten. Radarn ser allt annat.', '2. Runt klippnålarna. Under stenbroarna.', '3. Lågt över banan. Håll in EBK rakt över planet.', '4. Lyfter piloten har vi misslyckats.'], go: () => me.start() }));
            return true;
        },
        update(dt, t) {
            const S = F.S, R = window.Renderer; if (!S) return; this.ph += dt; this.t = t; F.tickUi(dt);
            if (this.phase === 'ankomst' && !F.card) { S.freeCam = true; const k = Math.min(1, this.ph / 34), p = world(700 - k * 640, 40 - k * 40, 300 - k * 190), q = world(1100 - k * 700, 0, 70); F.S.live = false; R.camera.up.set(0, 1, 0); R.camera.position.set(p[0], p[1], p[2]); R.camera.lookAt(q[0], q[1], q[2]); const j = world(560 + this.ph * 9, 16, 236 - this.ph * 3.4), h = at(560 + this.ph * 9).h; S.pos.set(j[0], j[1], j[2]); this.jet.position.copy(S.pos); this.jet.up.set(0, 1, 0); this.jet.lookAt(j[0] + Math.sin(h), j[1] - 0.12, j[2] - Math.cos(h)); this.jet.rotateZ(Math.sin(t * 0.8) * 0.12); }
            if (this.phase === 'ravin' && !F.card) { F.step(dt); this.run(S, dt); }
            if (this.phase === 'skram') this.scare(dt);
            this.water.uniforms.uT.value = t; this.disc.userData.follow(R.camera); this.sun.userData.follow(this.phase === 'skram' ? this.fw(30, 0, 0) : S.pos, this.phase === 'skram' ? { x: 0, z: 0 } : S.f);
            this.fall.forEach(f => { f.t.offset.y = t * 0.55 * f.v; }); this.mt = (this.mt || 0) - dt; if (this.mt < 0) { this.mt = 0.16; this.mist.emit(new T.Vector3().copy(this.mistAt).add(new T.Vector3((Math.random() - 0.5) * 16, 0, (Math.random() - 0.5) * 16)), { life: 4.5, size: 12, grow: 34, alpha: 0.3, v: new T.Vector3(0, 5, 0) }); }
            this.birds.forEach((b, i) => { b.rotation.y = t * 0.2 + i * 2; b.position.y = 120 + Math.sin(t * 0.4 + i) * 6 + (this.s > [620, 1900, 3650][i] - 160 ? Math.min(60, (b.userData.u = (b.userData.u || 0) + dt * 18)) : 0); });
            const L2 = this.live; L2.sock.rotation.y = 0.6 + Math.sin(t * 1.3) * 0.12 + (this.shock ? Math.sin(t * 18) * 0.5 : 0);
            this.trail.update(dt); this.dust.update(dt); this.mist.update(dt); this.wash.update(dt);
            // floden rinner, diset tätnar på håll, och lågt över ravinbotten river planet upp damm efter sig
            // (diset syns bara nere i ravinen: uppifrån skulle slöjorna se ut som skivor)
            if (this.flowTex) this.flowTex.offset.y = -(t * 0.42) % 1;
            if (this.haze) { const cp = R.camera.position; this.haze.forEach(m => { const d = Math.hypot(m.position.x - cp.x, m.position.z - cp.z); m.material.opacity = 0.13 * smooth(70, 230, d) * (1 - smooth(800, 1500, d)) * (1 - smooth(70, 125, cp.y)); m.visible = m.material.opacity > 0.004; }); }
            if (S.mode === 'fly' && this.phase === 'ravin' && S.pos.y < 58 && this.s < MOUTH + 500) { this.wt = (this.wt || 0) - dt; if (this.wt < 0) { const k = 1 - S.pos.y / 58; this.wt = 0.05 + (1 - k) * 0.12; const f = S.f || { x: 0, z: 0 }; this.wash.emit(new T.Vector3(S.pos.x - f.x * 16 + (Math.random() - 0.5) * 9, 1.4, S.pos.z - f.z * 16 + (Math.random() - 0.5) * 9), { life: 2.4, size: 4, grow: 20, alpha: 0.2 + 0.22 * k, v: new T.Vector3((Math.random() - 0.5) * 5, 2.2, (Math.random() - 0.5) * 5) }); } }
            if (S.mode === 'fly' && Math.abs(S.roll) > 0.75 && this.phase === 'ravin') { this.tt = (this.tt || 0) - dt; if (this.tt < 0) { this.tt = 0.035; [-4.6, 4.6].forEach(x => this.trail.emit(new T.Vector3(x, 0, -3.6).applyMatrix4(this.jet.matrixWorld), { life: 0.8, size: 0.35, grow: 0.9, alpha: 0.35 })); } }
        }
    });

    const me = window.Scenes.scene4_flyg_katanga;
    /** Så långt har piloten hunnit när man passerar s: klockan är generös men går. */
    me.clockAt = (s) => Math.max(0, s / 66 * 0.92);
    me.start = function () { const S = F.S, p = world(20, 0, 64); this.phase = 'ravin'; this.ph = 0; this.clock = 0; this.high = 0; this.passed = false; locate.reset(20); S.freeCam = false; F._cam = null; S.live = true; S.auto = !!window.__FAST; S.pos.set(...p); S.yaw = at(20).h; S.pitch = S.roll = 0; S.v = 68; S.hist = []; S.grace = 1.5; this.s = 20; F.say('DU HAR SPAKEN', 2); };
    const STEPS = [[0, 'Piloten dricker kaffe'], [22, 'Piloten går mot planet'], [42, 'Piloten kliver i'], [62, 'Motorerna startar'], [80, 'Planet taxar ut'], [110, 'Planet rullar']];
    me.run = function (S, dt) {
        if (S.mode !== 'fly') { this.pilotShow(); return; }
        const q = locate.find(S.pos.x, S.pos.z); this.s = q.s; this.d = q.d; locate.commit(cl(q.s, 0, L + 2500)); this.clock += dt;
        const say = (k, at2, lines) => { if (!this.said[k] && this.s > at2 && F.radio(lines)) this.said[k] = 1; };
        say('a', 160, [['conny', 'Oj oj oj. Dä här ä bättre än alla flipperspel som finns.']]); say('b', 760, [['lasse', 'Klippnål rakt fram! Välj sida!']]); say('c', 1560, [['lasse', 'Stenbro! Under, Conny! UNDER!']]); say('d', 2040, [['lasse', 'Lofoifallet! Över trehundra meter, säger atlasen. Så här års är det mest ett duschmunstycke.']]); say('e', 2820, [['conny', 'Lasse, böngrytan! Dä kniper i svängarna!'], ['lasse', 'Knip tillbaka!']]); say('f', 3560, [['lasse', 'Ett duschmunstycke till och jag hade hunnit tvätta håret. Sväng!']]); say('g', 4060, [['lasse', 'Sista bron. Sedan öppnar det sig. Ner på marken, och tummen på EBK!']]);
        // fladdermusreflexer: böngrytan rycker till lite i en rak del
        if (this.s > 2880 && this.s < 2910 && !this.jolt) { this.jolt = 1; S.shake = 0.7; if (window.AudioEngine) window.AudioEngine.playSFX('stomach_rumble'); }
        // radarn
        const h = rim(this.s); if (this.s < MOUTH - 200 && S.pos.y > h + 6) { this.high = (this.high || 0) + dt; if (!this.said.r) { this.said.r = 1; F.radio([['lasse', 'Ner! Vi sticker upp! Radarn!']], true); } } else this.high = Math.max(0, (this.high || 0) - dt * 1.6);
        if (this.s >= MOUTH - 200 && S.pos.y > 95) this.high = (this.high || 0) + dt;
        if (this.high > 2.6) { this.high = 0; F.miss('radarn', 'Nej. Då hade radarn sett dem, och piloten hade varit uppe innan kaffet kallnat. De höll sig under kanten.'); return; }
        F.marks = this.s > 3300 ? [{ pos: this.fw(PILOT[1], 6, 0), label: this.s > MOUTH - 200 ? 'EBK HÄR!' : 'Flygfältet', color: '#ff9a5a' }] : [];
        // piloten hinner upp?
        if (this.clock > 128 && !this.passed) { this.clock = 122; F.miss('piloten', 'Där lyfte han. Och då hade historien fått ett tråkigt slut. Nej, de hann fram i tid. Vi tar om det.'); return; }
        // över planet
        const ds = this.s - FIELD, dd = this.d - PILOT[1];
        if (Math.abs(ds) < 95 && Math.abs(dd) < 60 && S.pos.y < 34 && S.burner > 0.55 && !this.passed) { this.passed = true; this.success(); return; }
        if (ds > 130 && !this.passed) { const why = S.pos.y >= 34 ? 'För högt. Piloten tittade upp, ryckte på axlarna och startade. Vi tar om det, och lägre.' : S.burner <= 0.55 ? 'Det var lågt och det var snyggt, men ingen hade rört den röda knappen. Piloten vinkade och lyfte. Om igen.' : 'Det var på fel sida om fältet. Piloten hann undra vad som hände, och sedan lyfte han. Om igen.'; F.miss('piloten', why); return; }
        this.pilotShow();
    };
    me.pilotShow = function () { // vad som händer nere på fältet
        const c = this.clock, L2 = this.live, set = (a, x, z, ry, on = true) => { const w = this.fw(x, 0.15, z); a.group.position.copy(w); a.baseY = w.y; a.group.rotation.y = this.fieldYaw + ry; a.anim.baseYaw = a.group.rotation.y; a.group.visible = on; };
        const k = cl((c - 22) / 20, 0, 1); set(L2.pilot, F.lerp(58, 36.2, k), F.lerp(30, 0, k), k < 1 ? -1.0 : 0, c < 44); set(L2.mek, 38, 3, -1.2, true);
        const taxi = c < 80 ? 0 : (c - 80) * 0.35, roll = c > 110 ? Math.pow(c - 110, 2) * 0.3 : 0; L2.hot.position.z = -taxi - roll; if (c > 62 && Math.random() < 0.3) this.dust.emit(this.fw(PILOT[1], 1.2, 6 - taxi), { life: 1.6, size: 1.5, grow: 6, alpha: 0.25 });
    };
    me.autoTarget = function (S) { const s = this.s || 20, a = 88, p = world(s + a, lane(s + a * 0.8), s > MOUTH - 100 ? Math.max(17, 46 - (s - MOUTH + 100) * 0.09) : 44 + (s > 3000 && s < 3240 ? -8 : 0)); void S; return new T.Vector3(p[0], p[1], p[2]); };
    F.katangaCustom = function (ctx, V, S) {
        const m = me2(); if (!m || m.phase !== 'ravin' || !S || S.mode !== 'fly' || F.card) return; const O = '"Oswald", "Arial Narrow", sans-serif';
        // pilotens klocka
        const st = STEPS.slice().reverse().find(q => m.clock >= q[0]), k = cl(m.clock / 128, 0, 1), w = V.tall ? V.w - 28 : 240, x = 14, y = V.tall ? 214 : 120; ctx.save(); ctx.fillStyle = 'rgba(16,11,8,0.72)'; F.round(ctx, x, y, w, 50, 7); ctx.fill(); ctx.fillStyle = '#f4ead2'; ctx.font = '700 17px ' + O; ctx.textAlign = 'left'; ctx.fillText(st[1], x + 12, y + 21); ctx.fillStyle = '#3a2c1a'; ctx.fillRect(x + 12, y + 31, w - 24, 9); ctx.fillStyle = k > 0.8 ? '#ff5a30' : k > 0.55 ? '#ffb040' : '#9ac06a'; ctx.fillRect(x + 12, y + 31, (w - 24) * k, 9);
        if (m.high > 0.15) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(S.t * 20); ctx.textAlign = 'center'; ctx.font = '700 36px ' + O; ctx.fillStyle = '#ff5a30'; ctx.fillText('NER! RADAR!', V.w / 2, V.h * 0.42); ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(V.w / 2 - 90, V.h * 0.44, 180, 9); ctx.fillStyle = '#ff5a30'; ctx.fillRect(V.w / 2 - 90, V.h * 0.44, 180 * cl(m.high / 2.6, 0, 1), 9); }
        ctx.restore();
    };
    const me2 = () => window.Engine.activeSceneObj === me ? me : null;

    // ------------------------------------------------------------------
    // Överflygningen: tryckvågen, mössorna och pilotens beslut
    // ------------------------------------------------------------------
    me.success = function () {
        const s = this, S = F.S, L2 = this.live; s.phase = 'skram'; s.ph = 0; S.live = false; S.freeCam = true; F.marks = []; F._radio = []; F._radioBusy = false; window.VoiceEngine.stop(); F.sound.stop(); F.view = 'ute'; s.jet.userData.hideIn.forEach(m => { m.visible = true; }); s.clock = Math.min(s.clock, 60); s.pilotShow();
        if (window.AudioEngine) { window.AudioEngine.playSFX('jet_roar'); setTimeout(() => window.AudioEngine.playSFX('sonic_boom'), 900); } s.shock = 0;
        L2.hot.position.z = 0; const put = (a, x, z, ry) => { const w = s.fw(x, 0.15, z); a.group.position.copy(w); a.baseY = w.y; a.group.rotation.y = s.fieldYaw + ry; a.anim.baseYaw = a.group.rotation.y; a.group.visible = true; }; put(L2.pilot, 38.6, 6.4, 0.25); put(L2.mek, 40.6, 5.6, -0.5); s.put = put;
        L2.bar0 = L2.barrels.map(b => b.position.clone());
    };
    me.scare = function (dt) {
        const s = this, k = s.ph, cam = window.Renderer.camera, L2 = s.live; cam.fov = F.V.tall ? 60 : 44; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0);
        const jz = 150 - k * 190, jp = s.fw(27, 19 + Math.max(0, k - 1) * 14, jz), jn = s.fw(27, 19 + Math.max(0, k - 1) * 14 + (k > 1 ? 0.12 : 0), jz - 1); s.jet.position.copy(jp); s.jet.up.set(0, 1, 0); s.jet.lookAt(jn); s.jet.userData.setBurner(true, 1.5); s.jet.visible = k < 6;
        if (k > 0.85 && !s.shock) { s.shock = 0.001; F.flash = 0.35; for (let i = 0; i < 46; i++) s.dust.emit(s.fw(8 + Math.random() * 60, 0.6, 26 - Math.random() * 60), { life: 3.4, size: 3, grow: 13, alpha: 0.42, v: new T.Vector3((Math.random() - 0.5) * 6, 1.6, (Math.random() - 0.5) * 6) }); }
        if (s.shock) { s.shock += dt; const u = s.shock; L2.barrels.forEach((b, i) => { const o = L2.bar0[i], q = Math.min(1, u * 1.4); b.position.set(o.x + q * (2 + i % 4) * 1.6, o.y - q * 0.2, o.z - q * (i % 3) * 2.2); b.rotation.set(q * Math.PI / 2, u < 2.4 ? u * 5 * (1 + i % 3) : b.rotation.y, 0); }); L2.hot.rotation.z = Math.sin(u * 13) * 0.16 * Math.max(0, 1 - u / 2.2); L2.hot.position.y = 1.35 + Math.abs(Math.sin(u * 9)) * 0.3 * Math.max(0, 1 - u / 1.6); }
        const sh = s.shock ? Math.max(0, 1.3 - s.shock) * 0.3 : k * 0.04, j = () => (Math.random() - 0.5) * sh;
        if (k < 3.4) { const p = s.fw(13, 1.7, 21), q = s.fw(31, 5.5, -6); cam.position.set(p.x + j(), p.y + j(), p.z); cam.lookAt(q); }
        else { const p = s.fw(38.2 + (F.V.tall ? 0 : 0), 1.75, 11.4 - Math.min(0.8, (k - 3.4) * 0.05)), q = s.fw(39.5, 1.35, 5.5); cam.position.copy(p); cam.lookAt(q); }
        if (!s.wet && k > 1) { // den blöta fläcken
            s.wet = 1; const pl = L2.pilot.group, tx = K.canvasTexture(64, 96, (g) => { g.clearRect(0, 0, 64, 96); const q = g.createRadialGradient(32, 26, 2, 32, 34, 30); q.addColorStop(0, 'rgba(38,36,16,0.95)'); q.addColorStop(0.7, 'rgba(48,46,22,0.85)'); q.addColorStop(1, 'rgba(48,46,22,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 70); g.fillStyle = 'rgba(48,46,22,0.8)'; g.fillRect(34, 40, 11, 44); }), m = new T.Mesh(new T.PlaneGeometry(0.26, 0.42), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.position.set(0.02, 0.76, 0.155); m.renderOrder = 4; pl.add(m);
        }
        if (!s.talk && k > 3.6) {
            s.talk = 1; const c = s.c; c.seq([
                ['berattare', 'Tryckvågen tog med sig två mössor, nio oljefat och all beslutsamhet som fanns på fältet.'],
                ['mekaniker', 'Mon capitaine? Planet är startklart.'], ['legopilot', 'Det är inte jag.'], ['mekaniker', 'Ni har... spillt, mon capitaine.'], ['legopilot', 'Det är flygfotogen.'], ['mekaniker', 'Den är varm.'],
                ['legopilot', 'Non. Non, non, non. Jag flyger inte i dag. Jag flyger inte i år. Den som vill upp dit får gå själv.'],
                ['conny', 'Han kommer inte upp, Lasse! Inte ett skott, inte en skråma!'], ['lasse', 'En kemtvätt, möjligen.']
            ], () => { s.c.set('ravinenKlar'); c.go('scene4_robot'); });
        }
    };
    const VP = window.VoiceEngine && window.VoiceEngine.profiles; if (VP) { VP.legopilot = { name: 'LEGOPILOTEN', color: '#d8d08a', lang: 'sv-SE', pitch: 0.85, rate: 0.95, dialect: 'none' }; VP.mekaniker = { name: 'MEKANIKERN', color: '#9ac0e0', lang: 'sv-SE', pitch: 1.1, rate: 1.0, dialect: 'none' }; }
    const oe = me.init; me.init = function () { oe.call(this); F.custom = F.katangaCustom; this.wet = this.talk = 0; this.jolt = 0; this.shock = 0; this.high = 0; this.s = 20; };
    window.FlygKatanga = { at, world, rim, halfW, wallAt, NEEDLES, ARCHES, MOUTH, FIELD, SUN, rockMat };
})();
