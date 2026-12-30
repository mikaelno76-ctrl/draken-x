/**
 * ============================================================================
 * DRAKEN X — FLYGAVSNITT 2: BRYSSEL I SKYMNINGEN
 *   scene5_flyg_bryssel   Först en sväng över staden, sedan tre bokstäver av
 *                         rök. Bokstäverna ritas med tummen (eller musen), och
 *                         planet flyger efter fingret.
 *
 * Det spelaren skriver sparas i GameState.flags.dagStreck och är sedan samma
 * rök som June och Walter ser från Grand-Place.
 *
 * Innerstadens lägen är verkliga. Atomium, basilikan och triumfbågen är
 * flyttade närmare så att rundturen går på två minuter, och bågens valv är
 * vidare än i verkligheten. Den som vågar får gärna flyga igenom.
 * ============================================================================
 */
(function () {
    'use strict';
    const T = THREE, K = window.SceneKit, G = window.FlygKit, F = window.Flyg;
    const { M, ubox, box, prism, pyr, cyl, ball, lathe, merge, City, Solids, rng } = G;
    const SUN = [-0.93, 0.075, 0.25];
    const seg = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t); };
    const PO = (e, n, y) => new T.Vector3(e, y, -n);
    const SLOTT = [674, -545];

    const SIGHTS = [
        { id: 'atomium', name: 'Atomium', at: [-500, 1750], top: 106, r: 170, lines: [['lasse', 'Atomium! Från världsutställningen för tre år sedan. En järnatom, förstorad hundrasextiofem miljarder gånger.'], ['conny', 'Va ä dä för fel på järnatomer i vanlig storlek?']] },
        { id: 'basilika', name: 'Basilikan i Koekelberg', at: [-1150, 900], top: 94, r: 190, lines: [['lasse', 'Basilikan i Koekelberg. De började bygga nittonhundrafem och är inte klara än.'], ['conny', 'Samma gubbar som gjorde vårt garage.']] },
        { id: 'stadshus', name: 'Stadshuset, Grand-Place', at: [0, 0], top: 100, r: 170, lines: [['lasse', 'Stadshuset på Grand-Place. Tornet sitter inte mitt på huset, och ingen vet säkert varför.'], ['conny', 'Nån glömde tumstocken.']] },
        { id: 'justitie', name: 'Justitiepalatset', at: [-56, -1123], top: 108, r: 190, lines: [['lasse', 'Justitiepalatset. Större än Peterskyrkan i Rom.'], ['conny', 'Vi flyger runt. Ja har inget där å göra.']] },
        { id: 'bagen', name: 'Triumfbågen', at: [1500, -700], top: 66, r: 170, lines: [['lasse', 'Triumfbågen i Cinquantenaire-parken. Tre valv.'], ['conny', 'Säj inte att vi ska flyga igen...'], ['lasse', 'Nej.'], ['conny', 'Synd.']] },
        { id: 'katedral', name: 'Katedralen', at: [548, 133], top: 76, r: 170, lines: [['lasse', 'Katedralen. Där gifte sig kungen i december.'], ['conny', 'Grattis i efterskott!']] }
    ];
    const ROUTE = [[-120, 2150, 74], [-355, 1850, 74], [-385, 1640, 68], [-640, 1420, 66], [-1010, 1010, 72], [-960, 740, 72], [-600, 430, 66], [-240, 180, 62], [-40, 60, 60], [60, -120, 60], [60, -420, 62], [20, -760, 66], [40, -1000, 72], [170, -1230, 76], [460, -1230, 76], [840, -1010, 70], [1180, -800, 60], [1400, -640, 60], [1600, -480, 66], [1560, -200, 70], [1250, -20, 68], [900, 90, 66], [700, 250, 66], [480, 280, 66], [345, 110, 66], [420, -140, 72], [600, -420, 100], [700, -700, 130], [900, -800, 150], [1000, -500, 150], [700, -300, 150]];
    const AT_WP = [1, 4, 8, 12, 17, 21];

    function landmarks(room, S) {
        const at = (e, n, ry = 0) => { const g = new T.Group(); g.position.set(e, 0, -n); g.rotation.y = ry; return g; }, done = (g) => room.add(merge(g));
        const W = (e, n, lx, lz, ry) => [e + lx * Math.cos(ry) + lz * Math.sin(ry), -n - lx * Math.sin(ry) + lz * Math.cos(ry)];
        const sB = (e, n, lx, lz, w, d, y, ry, name, y0 = 0, kind = 'torn') => { const [x, z] = W(e, n, lx, lz, ry); S.add({ t: 'box', x, z, w: w / 2 + 0.5, d: d / 2 + 0.5, rot: ry, y, y0, kind, name }); };
        const sC = (e, n, lx, lz, r, y, ry, name, y0 = 0, r1) => { const [x, z] = W(e, n, lx, lz, ry); S.add({ t: 'cyl', x, z, r: r + 0.5, r1: r1 === undefined ? undefined : r1 + 0.5, y, y0, kind: 'torn', name }); };
        const lit = G.litTex(0.62, 8), warm = (base, kind) => new T.MeshStandardMaterial({ color: base, map: G.facadeTex(kind || 'puts'), roughness: 0.86, emissive: 0xffffff, emissiveMap: lit, emissiveIntensity: 1.0 });
        const gold = new T.MeshStandardMaterial({ color: 0xd8bc88, roughness: 0.85, map: G.stoneTex(), emissive: 0xffa850, emissiveIntensity: 0.34 }), goldW = new T.MeshStandardMaterial({ color: 0xd8bc88, roughness: 0.85, map: G.facadeTex('puts'), emissive: 0xffa850, emissiveMap: G.litTex(0.9, 5), emissiveIntensity: 0.9 });
        { // Atomium: nio klot, kuben står på ett hörn
            const e = -500, n = 1750, g = at(e, n, 0.4), sk = new T.MeshStandardMaterial({ color: 0xe4eaf2, roughness: 0.2, metalness: 0.45, emissive: 0x2a3448, emissiveIntensity: 0.8 }), a = 48.5, d = a * Math.sqrt(3), ctr = 9 + d / 2;
            const v = [[0, ctr - d / 2, 0]]; const h1 = ctr - d / 6, h2 = ctr + d / 6, R = a * Math.sqrt(2 / 3); for (let i = 0; i < 3; i++) v.push([Math.cos(i * 2.0944) * R, h1, Math.sin(i * 2.0944) * R]); for (let i = 0; i < 3; i++) v.push([Math.cos(i * 2.0944 + 1.0472) * R, h2, Math.sin(i * 2.0944 + 1.0472) * R]); v.push([0, ctr + d / 2, 0]); v.push([0, ctr, 0]);
            const tube = (p, q) => { const A = new T.Vector3(...p), B = new T.Vector3(...q), l = A.distanceTo(B), m = new T.Mesh(new T.CylinderGeometry(1.65, 1.65, l, 10), sk); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); g.add(m); };
            for (let i = 0; i < 8; i++) { tube(v[8], v[i]); for (let j = i + 1; j < 8; j++) { const l = Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]); if (Math.abs(l - a) < 1) tube(v[i], v[j]); } }
            v.forEach(([x, y, z]) => { const b = ball(g, 9, x, y, z, sk, 1, 26); void b; for (let k = 0; k < 12; k++) { const q = k / 6 * Math.PI, w = ball(g, 0.55, x + Math.cos(q) * 8.75, y + 0.8, z + Math.sin(q) * 8.75, K.glow(0xffe2a0), 1, 5); void w; } const [wx, wz] = W(e, n, x, z, 0.4); S.add({ t: 'sph', x: wx, z: wz, cy: y, r: 9.6, y: y + 10, y0: Math.max(0, y - 10), kind: 'torn', name: 'Atomium' }); });
            [1, 2, 3].forEach(i => { [-6, 6].forEach(k => { const l = cyl(g, 0.8, 0.8, v[i][1] - 6, v[i][0] * 0.92, 0, v[i][2] * 0.92 + k * 0.4, sk, 7); void l; }); }); cyl(g, 24, 25, 5, 0, 0, 0, M('stenmork'), 30); cyl(g, 0.4, 0.5, 9, 0, 101, 0, sk, 6); const spot = new T.PointLight(0xa8c8ff, 1.0, 190); spot.position.set(e + 30, 40, -n + 40); room.add(spot); done(g);
        }
        { // Basilikan i Koekelberg: art déco i tegel, grön kupol
            const e = -1150, n = 900, ry = -0.45, g = at(e, n, ry), b = warm(0x9a6a54, 'tegel');
            ubox(g, 140, 34, 34, 0, 0, 0, b); prism(g, 140, 8, 36, 0, 34, 0, M('kopparmork')); ubox(g, 36, 34, 96, 6, 0, 0, b); prism(g, 96, 8, 38, 6, 34, 0, M('kopparmork'), Math.PI / 2); [-17, 17].forEach(z => { ubox(g, 11, 60, 11, -62, 0, z, b); pyr(g, 12, 8, 12, -62, 60, z, M('kopparmork'), 0.3); sB(e, n, -62, z, 12, 12, 68, ry, 'basilikans torn'); });
            cyl(g, 19, 20, 20, 6, 40, 0, b, 24); lathe(g, [[19.5, 0], [18.5, 7], [15, 14], [9, 19.5], [3, 22]], 6, 60, 0, M('koppar'), 24); cyl(g, 2, 2.6, 6, 6, 81, 0, M('kopparmork'), 8); box(g, 0.5, 6, 0.5, 6, 87, 0, M('guld')); done(g); sC(e, n, 6, 0, 20, 82, ry, 'basilikans kupol', 0, 8); sB(e, n, 0, 0, 142, 36, 41, ry, 'basilikans tak', 0, 'tak'); sB(e, n, 6, 0, 38, 96, 41, ry, 'basilikans tak', 0, 'tak');
        }
        { // Stadshuset och Grand-Place, fasadbelyst
            const e = 0, n = 0, ry = 0.35, g = at(e, n, ry); ubox(g, 62, 22, 13, 4, 0, 0, goldW); prism(g, 64, 13, 15, 4, 22, 0, M('skiffer')); for (let i = 0; i < 12; i++) pyr(g, 1.6, 5, 1.6, -26 + i * 5.4, 22, 6.4, gold);
            ubox(g, 9.5, 46, 9.5, -5, 0, 5, goldW); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => { cyl(g, 0.9, 1.1, 14, -5 + x * 4.6, 42, 5 + z * 4.6, gold, 6); pyr(g, 2, 6, 2, -5 + x * 4.6, 56, 5 + z * 4.6, gold); }); cyl(g, 3.6, 4.2, 24, -5, 46, 5, gold, 8); for (let i = 0; i < 8; i++) { const a = i / 4 * Math.PI; box(g, 0.8, 9, 0.8, -5 + Math.cos(a) * 3.9, 66, 5 + Math.sin(a) * 3.9, gold); } lathe(g, [[3.6, 0], [2.2, 7], [1, 15], [0.1, 24]], -5, 70, 5, gold, 8); ball(g, 0.9, -5, 95, 5, M('guld'));
            const pal = [0xb89468, 0xa88054, 0xc8a878, 0x9a7650]; const r = rng(4); [[-1, 0], [0, 1]].forEach(([side, k]) => { for (let i = 0; i < 8; i++) { const h = 17 + r() * 5, q = new T.Group(); if (k === 0) { q.position.set(-28 + i * 8.6, 0, 74); q.rotation.y = Math.PI; } else { q.position.set(46, 0, 12 + i * 7.2); q.rotation.y = -Math.PI / 2; } ubox(q, 7.6, h, 9, 0, 0, 0, new T.MeshStandardMaterial({ color: pal[i % 4], map: G.facadeTex('puts'), roughness: 0.85, emissive: 0xffa048, emissiveMap: G.litTex(0.8, 6), emissiveIntensity: 0.8 })); for (let s = 0; s < 3; s++) box(q, 6.6 - s * 2, 2, 1.4, 0, h + s * 2, 3.8, gold); prism(q, 9, 5, 7.6, 0, h, 0, M('skiffer'), Math.PI / 2); g.add(q); } void side; });
            done(g); sB(e, n, -5, 5, 9.5, 9.5, 62, ry, 'Stadshusets torn'); sC(e, n, -5, 5, 4.2, 97, ry, 'Stadshusets torn', 60, 0.5); sB(e, n, 4, 0, 64, 15, 34, ry, 'Stadshusets tak', 0, 'tak'); const l = new T.PointLight(0xffb860, 1.5, 150); const [lx, lz] = W(e, n, 4, 38, ry); l.position.set(lx, 14, lz); room.add(l);
        }
        { // Katedralen: två trubbiga torn
            const e = 548, n = 133, ry = 0.2, g = at(e, n, ry), st = warm(0xcabfa8); ubox(g, 80, 26, 24, 14, 0, 0, st); prism(g, 80, 12, 26, 14, 26, 0, M('skiffer')); [-9.5, 9.5].forEach(z => { ubox(g, 13, 62, 13, -30, 0, z, gold); for (let i = 0; i < 4; i++) pyr(g, 2.4, 7, 2.4, -30 + (i % 2 ? 5.4 : -5.4), 62, z + (i < 2 ? 5.4 : -5.4), gold); sB(e, n, -30, z, 13, 13, 67, ry, 'katedralens torn'); }); done(g); sB(e, n, 14, 0, 80, 26, 37, ry, 'katedralens tak', 0, 'tak');
        }
        { // Justitiepalatset: väldigt, tungt, med kupol
            const e = -56, n = -1123, ry = 0.1, g = at(e, n, ry), st = warm(0xc6bca8); ubox(g, 150, 30, 120, 0, 0, 0, st); ubox(g, 96, 46, 74, 0, 0, 0, st); for (let i = 0; i < 12; i++) cyl(g, 1.7, 2, 24, -34 + i * 6.2, 4, 61.5, M('sten'), 9); box(g, 84, 4, 8, 0, 28, 62, M('sten')); prism(g, 40, 9, 8, 0, 32, 62, M('sten')); ubox(g, 44, 24, 44, 0, 46, 0, st); for (let i = 0; i < 16; i++) { const a = i / 8 * Math.PI; cyl(g, 1.1, 1.2, 14, Math.cos(a) * 15.6, 70, Math.sin(a) * 15.6, gold, 7); } cyl(g, 13, 13, 15, 0, 70, 0, gold, 20); cyl(g, 17, 17, 1.6, 0, 84, 0, M('sten'), 20); lathe(g, [[14, 0], [13, 5], [9, 11], [3, 14.6]], 0, 85, 0, M('kopparmork'), 20); cyl(g, 1.6, 2, 4, 0, 99, 0, M('guld'), 8); [[-64, -50], [64, -50], [-64, 50], [64, 50]].forEach(([x, z]) => { ubox(g, 18, 12, 18, x, 30, z, st); }); done(g);
            sB(e, n, 0, 0, 150, 120, 31, ry, 'Justitiepalatset', 0, 'tak'); sB(e, n, 0, 0, 96, 74, 47, ry, 'Justitiepalatset'); sB(e, n, 0, 0, 44, 44, 71, ry, 'Justitiepalatset'); sC(e, n, 0, 0, 17, 104, ry, 'Justitiepalatsets kupol', 70, 4);
        }
        { // Triumfbågen: tre valv, vagnen på toppen
            const e = 1500, n = -700, ry = 0.62, g = at(e, n, ry); [-46, -15.5, 15.5, 46].forEach((x, i) => { const w = i === 0 || i === 3 ? 10 : 8; box(g, w, 36, 16, x, 0, 0, gold); sB(e, n, x, 0, w, 16, 37, ry, 'Triumfbågen'); [-1, 1].forEach(s => { cyl(g, 1.1, 1.3, 30, x - 2.2, 2, s * 9.2, gold, 8); cyl(g, 1.1, 1.3, 30, x + 2.2, 2, s * 9.2, gold, 8); }); });
            [-30.7, 0, 30.7].forEach(x => { const R = 11.4; for (let k = 0; k < 12; k++) { const a = (k + 0.5) / 12 * Math.PI; const b = box(g, 3.4, 5.4, 15.6, x + Math.cos(a) * (R + 2.2), 25 + Math.sin(a) * (R + 2.2) - 2.7, 0, gold); b.rotation.z = a - Math.PI / 2; } }); box(g, 104, 8, 17, 0, 38, 0, gold); box(g, 108, 1.6, 20, 0, 46, 0, gold); box(g, 34, 7, 13, 0, 47.6, 0, gold); sB(e, n, 0, 0, 108, 20, 55, ry, 'Triumfbågen', 37.5);
            for (let i = 0; i < 4; i++) { const b = ball(g, 1.6, -4.5 + i * 3, 58, 3, M('kopparmork'), 0.9, 8); b.scale.z = 2.2; box(g, 0.8, 3.4, 0.8, -4.5 + i * 3, 59, 5.6, M('kopparmork')); [2, 4].forEach(z => box(g, 0.5, 3, 0.5, -4.5 + i * 3, 54.6, z, M('kopparmork'))); } box(g, 5, 3, 4, 0, 54.6, -2.6, M('kopparmork')); cyl(g, 0.5, 1, 6, 0, 57, -2.6, M('kopparmork'), 7); box(g, 0.2, 7, 0.2, 1.5, 58, -2.6, M('guld'));
            [-1, 1].forEach(s => { for (let i = 0; i < 9; i++) { const a = i / 8 * 1.2, x = s * (54 + Math.sin(a) * 60), z = -(1 - Math.cos(a)) * 70; cyl(g, 1, 1.1, 14, x, 0, z, gold, 7); if (i < 8) { const c = box(g, 9.6, 2, 5, s * (54 + Math.sin(a + 0.075) * 60), 14, -(1 - Math.cos(a + 0.075)) * 70, gold); c.rotation.y = s * a; } } }); done(g); const l = new T.PointLight(0xffb060, 1.4, 130); const [lx, lz] = W(e, n, 0, 34, ry); l.position.set(lx, 12, lz); room.add(l);
        }
        { // Slottet
            const [e, n] = SLOTT, g = at(e, n, 0), st = warm(0xd8ceb8); ubox(g, 150, 19, 18, 0, 0, 0, st); pyr(g, 152, 6, 20, 0, 19, 0, M('skiffer'), 0.7); ubox(g, 38, 24, 23, 0, 0, 0, st); [-62, 62].forEach(x => { ubox(g, 26, 22, 23, x, 0, 0, st); pyr(g, 27, 7, 24, x, 22, 0, M('skiffer'), 0.5); }); for (let i = 0; i < 6; i++) cyl(g, 1, 1.1, 14, -9 + i * 3.6, 7, 12.6, M('sten'), 8); prism(g, 24, 6, 6, 0, 24, 9.4, M('sten')); lathe(g, [[10, 0], [9.6, 4], [7, 8], [2, 10]], 0, 24, -1, M('skiffer'), 18); cyl(g, 0.15, 0.25, 12, 0, 33, -1, M('krita'), 5); done(g); sB(e, n, 0, 0, 152, 24, 30, 0, 'slottets tak', 0, 'tak');
        }
        [[-210, 230, 58, 'Sankta Katarinas spira', 0.2], [300, -240, 60, 'Kapellkyrkans spira', 0.5], [250, -640, 62, 'Sablonkyrkans spira', 0.3], [-470, -480, 56, 'en kyrkspira', 0.1], [1020, 420, 62, 'en kyrkspira', -0.3], [1050, -260, 58, 'en kyrkspira', 0.4], [-640, 640, 54, 'en kyrkspira', 0.6]].forEach(([e, n, h, name, ry], i) => { const g = at(e, n, ry), b = warm([0xb8a890, 0x9a6a54][i % 2]); ubox(g, 32, 14, 14, 20, 0, 0, b); prism(g, 32, 8, 15, 20, 14, 0, M('skiffer')); ubox(g, 9, h * 0.5, 9, 0, 0, 0, b); pyr(g, 9.6, h * 0.46, 9.6, 0, h * 0.5, 0, M('skiffer')); done(g); sB(e, n, 0, 0, 9, 9, h * 0.55, ry, name); sC(e, n, 0, 0, 3.8, h * 0.96, ry, name, h * 0.5, 0.4); sB(e, n, 20, 0, 32, 15, 22, ry, 'kyrktaket', 0, 'tak'); });
        [[-900, -300, 66], [-1050, -80, 58], [-960, 300, 62], [1380, 260, 60]].forEach(([e, n, h]) => { const g = at(e, n); cyl(g, 1.7, 2.7, h, 0, 0, 0, M('rodsten'), 12); done(g); sC(e, n, 0, 0, 2.6, h, 0, 'en fabriksskorsten', 0, 1.8); });
    }

    function buildCity(sc, R) {
        const room = R.roomGroup, S = new Solids(80);
        room.add(new T.HemisphereLight(0x8f8fd0, 0x4a3a40, 0.78)); sc.sun = G.sunLight(room, [-0.9, 0.24, 0.3], 0xff9a5a, 1.15, 430);
        const fill = new T.DirectionalLight(0x8090e0, 0.3); fill.position.set(0.7, 0.6, 0.2); room.add(fill);
        room.add(G.sky({ sun: SUN, seed: 23, stops: [[1, '#141a44'], [0.6, '#232a62'], [0.3, '#54477e'], [0.14, '#a8627e'], [0.05, '#ec8f5c'], [0, '#ffb870'], [-0.03, '#8a5a5a'], [-1, '#2a2434']], glow: 'rgba(255,170,90,A)', cloudLit: 'rgba(255,150,110,A)', cloudShade: 'rgba(86,70,130,A)', clouds: 58 }));
        const st = K.stars(420, 5200); st.material.size = 16; st.material.opacity = 0.75; st.onBeforeRender = (r, s, cam) => { st.position.copy(cam.position); }; st.frustumCulled = false; room.add(st);
        sc.disc = G.sunDisc(SUN, 0xff9a50, 620); room.add(sc.disc);
        const asf = G.tex('gatakvall', 512, 512, (g, w, h) => { const r = rng(3); g.fillStyle = '#4c4650'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const v = 50 + r() * 60; g.fillStyle = 'rgba(' + v + ',' + (v - 4) + ',' + (v + 8) + ',0.35)'; g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); } for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, q = g.createRadialGradient(x, y, 0, x, y, 34); q.addColorStop(0, 'rgba(255,190,110,0.34)'); q.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = q; g.fillRect(x - 34, y - 34, 68, 68); } }); asf.repeat.set(60, 60);
        const ground = new T.Mesh(new T.PlaneGeometry(9000, 9000), new T.MeshStandardMaterial({ map: asf, roughness: 0.94, emissive: 0xffffff, emissiveMap: asf, emissiveIntensity: 0.16 })); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 0); ground.receiveShadow = true; ground.userData.noContact = true; room.add(ground);
        const PARK = [[674, -380, 130, 105, 0], [1500, -700, 210, 150, 0.62], [-500, 1750, 240, 200, 0.4], [-1150, 760, 190, 70, -0.45]], gm = new T.MeshStandardMaterial({ color: 0x4c5c40, roughness: 0.98, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }); const TORG = [[14, -46, 44, 34, 0.35], [674, -715, 95, 130, 0]];
        PARK.forEach(([e, n, w, d, ry]) => { const g = new T.Group(), p = new T.Mesh(new T.PlaneGeometry(w * 2, d * 2), gm); p.rotation.x = -Math.PI / 2; p.receiveShadow = true; g.add(p); g.position.set(e, 0.12, -n); g.rotation.y = ry; g.userData.noContact = true; room.add(g); });
        landmarks(room, S);
        const city = new City({ seed: 9, walls: [0xc8b8a0, 0xa87060, 0xb89a80, 0xd8ccb8, 0x986050, 0xc0a890, 0xb08070, 0xd0c0a8], roofs: [0x5a5660, 0x4e4a56, 0x64606a, 0x7a4a40, 0x565260] });
        const spots = [[-500, 1750, 90], [-1150, 900, 100], [0, 0, 44], [-56, -1123, 112], [1500, -700, 120], [548, 133, 62], [674, -545, 96]].concat([[-210, 230], [300, -240], [250, -640], [-470, -480], [1020, 420], [1050, -260], [-640, 640]].map(p => [p[0] + 10, p[1], 38]), [[-900, -300, 10], [-1050, -80, 10], [-960, 300, 10], [1380, 260, 10]]);
        const inRect = (e, n, rad, L) => L.some(([x, y, w, d, ry]) => { const c = Math.cos(ry), s = Math.sin(ry), dx = e - x, dy = n - y; return Math.abs(dx * c + dy * s) < w + rad * 0.85 && Math.abs(-dx * s + dy * c) < d + rad * 0.85; });
        const BLVD = [[[-330, 780], [-250, 200], [-330, -400], [-160, -940]], [[-330, 780], [420, 620], [860, 240], [820, -420], [560, -960]], [[820, -330], [1300, -600]], [[-420, 700], [-1080, 830]]];
        const free = (e, n, rad) => spots.every(([x, y, r]) => Math.hypot(e - x, n - y) > r + rad * 0.8) && !inRect(e, n, rad, PARK) && !inRect(e, n, rad, TORG) && BLVD.every(b => { for (let i = 0; i < b.length - 1; i++) if (seg(e, n, b[i], b[i + 1]) < rad + 14) return false; return true; });
        const near = (e, n) => { let m = 1e9; for (let i = 0; i < ROUTE.length - 1; i++) m = Math.min(m, seg(e, n, ROUTE[i], ROUTE[i + 1])); return m; };
        const pent = (e, n) => e > -360 && e < 880 && n > -960 && n < 760;
        city.fill({ c: [200, -60], half: 900, rot: 0.35, bw: 62, bd: 48, street: 11, h: 17, test: pent }, free, near);
        city.fill({ c: [-900, 100], half: 1300, rot: -0.2, bw: 98, bd: 60, street: 16, h: 15, test: (e, n) => e < -330 && n < 1250 }, free, near);
        city.fill({ c: [1300, 100], half: 1500, rot: 0.6, bw: 96, bd: 60, street: 16, h: 17, test: (e, n) => e > 840 && n < 1300 }, free, near);
        city.fill({ c: [100, -1500], half: 1300, rot: 0.1, bw: 96, bd: 60, street: 16, h: 15, test: (e, n) => n < -930 && e < 1200 }, free, near);
        city.fill({ c: [0, 1500], half: 1500, rot: 0.42, bw: 104, bd: 64, street: 20, h: 13, test: (e, n) => n > 740 }, free, near);
        city.solids.forEach(o => S.add(o)); city.meshes({ lit: 0.34, litI: 1.15 }).forEach(m => { m.castShadow = true; room.add(m); });
        // gatlyktor längs boulevarderna och i parkerna, och bilar med lyktorna tända
        const pts = [], r = rng(14); BLVD.forEach(b => { for (let i = 0; i < b.length - 1; i++) { const [a, c] = [b[i], b[i + 1]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = -(c[1] - a[1]) / l, ny = (c[0] - a[0]) / l; for (let k = 0; k < l / 26; k++) [-1, 1].forEach(s => { const f = k * 26 / l; pts.push(a[0] + (c[0] - a[0]) * f + nx * s * 9, 6, -(a[1] + (c[1] - a[1]) * f + ny * s * 9)); }); } }); city.solids.forEach(o => { if (r() < 0.75) { const a = Math.floor(r() * 4), c = Math.cos(o.rot), s = Math.sin(o.rot), lx = (a % 2 ? 1 : -1) * (o.w + 4), lz = (a < 2 ? 1 : -1) * (o.d + 4); pts.push(o.x + lx * c + lz * s, 5.5, o.z - lx * s + lz * c); } }); for (let i = 0; i < 70; i++) pts.push(674 + (r() - 0.5) * 240, 5, 380 + (r() - 0.5) * 190);
        const glowT = K.canvasTexture(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.25, 'rgba(255,220,160,0.7)'); q.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
        const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); const lamps = new T.Points(pg, new T.PointsMaterial({ map: glowT, color: 0xffc070, size: 13, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: true })); lamps.frustumCulled = false; lamps.userData.noContact = true; room.add(lamps);
        const cn = 110, cp = new Float32Array(cn * 6), cc = new Float32Array(cn * 6); sc.cars = { p: cp, L: BLVD.map(b => { let l = 0; for (let i = 0; i < b.length - 1; i++) l += Math.hypot(b[i + 1][0] - b[i][0], b[i + 1][1] - b[i][1]); return l; }), B: BLVD, k: Array.from({ length: cn }, () => [Math.floor(r() * BLVD.length), r(), r() < 0.5 ? 1 : -1, 9 + r() * 6]) }; for (let i = 0; i < cn; i++) { cc.set([1, 0.95, 0.8, 1, 0.12, 0.06], i * 6); }
        const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.BufferAttribute(cp, 3)); cg.setAttribute('color', new T.BufferAttribute(cc, 3)); sc.cars.g = cg; const cm = new T.Points(cg, new T.PointsMaterial({ map: glowT, size: 6, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); cm.frustumCulled = false; cm.userData.noContact = true; room.add(cm);
        const tr = []; PARK.forEach(([e, n, w, d, ry], i) => { const c = Math.cos(ry), s = Math.sin(ry); for (let k = 0; k < w * d / 190; k++) { const x = (r() - 0.5) * 2 * w, y = (r() - 0.5) * 2 * d; if (Math.abs(x) < 9) continue; const ee = e + x * c - y * s, nn = n + x * s + y * c; if (i === 1 && (Math.abs(x) < 125 && Math.abs(y) < 60 || Math.abs(x) < 30)) continue; if (i === 2 && Math.hypot(x, y) < 95) continue; if (i === 0 && nn < -480) continue; tr.push([ee, -nn, 8 + r() * 6]); } });
        room.add(G.forest(tr, [0x4a5a38, 0x5a5a34, 0x6a5a30, 0x3e5036]));
        return S;
    }
    function moveCars(c, dt) { c.k.forEach((q, i) => { const b = c.B[q[0]]; q[1] = (q[1] + dt * q[3] / c.L[q[0]]) % 1; let d = (q[2] > 0 ? q[1] : 1 - q[1]) * c.L[q[0]], j = 0, l = 0; for (; j < b.length - 1; j++) { l = Math.hypot(b[j + 1][0] - b[j][0], b[j + 1][1] - b[j][1]); if (d <= l || j === b.length - 2) break; d -= l; } const f = Math.min(1, d / l), ux = (b[j + 1][0] - b[j][0]) / l * q[2], uy = (b[j + 1][1] - b[j][1]) / l * q[2], x = b[j][0] + (b[j + 1][0] - b[j][0]) * f + uy * 4, y = b[j][1] + (b[j + 1][1] - b[j][1]) * f - ux * 4; c.p.set([x + ux * 2, 1.2, -(y + uy * 2), x - ux * 2, 1.2, -(y - uy * 2)], i * 6); }); c.g.attributes.position.needsUpdate = true; }

    // ------------------------------------------------------------------
    // Bokstäverna: hjälplinjer i rutan 0..1 (y uppåt)
    // ------------------------------------------------------------------
    const arc = (cx, cy, rx, ry, a0, a1, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
    const GUIDE = {
        D: [[[0.2, 0.02], [0.2, 0.98]], [[0.2, 0.98]].concat(arc(0.34, 0.5, 0.5, 0.48, 90, -90), [[0.2, 0.02]])],
        A: [[[0.1, 0.02], [0.5, 0.98], [0.9, 0.02]], [[0.27, 0.38], [0.73, 0.38]]],
        G: [arc(0.52, 0.5, 0.42, 0.48, 48, 322, 34).concat([[0.87, 0.46], [0.56, 0.46]])]
    };
    const dense = (st, step = 0.022) => { const o = []; for (let i = 0; i < st.length - 1; i++) { const l = Math.hypot(st[i + 1][0] - st[i][0], st[i + 1][1] - st[i][1]), n = Math.max(1, Math.round(l / step)); for (let k = 0; k < n; k++) o.push([st[i][0] + (st[i + 1][0] - st[i][0]) * k / n, st[i][1] + (st[i + 1][1] - st[i][1]) * k / n]); } o.push(st[st.length - 1]); return o; };
    const PTS = {}, SPTS = {}; Object.keys(GUIDE).forEach(k => { SPTS[k] = GUIDE[k].map(st => dense(st)); PTS[k] = [].concat(...GUIDE[k].map(s => dense(s))); });
    const TIME = { D: 11, A: 12, G: 12 };

    K.makeScene({
        id: 'scene5_flyg_bryssel', mode: 'cutscene', fog: [0x8a5a62, 0.00036], ambience: 'night',
        grade: { exposure: 1.5, bloom: 0.75, bloomThreshold: 0.8, vignette: 0.34, saturation: 1.02, contrast: 1.05, aberration: 0.001, shadowTint: [0.88, 0.94, 1.14], highTint: [1.12, 1.0, 0.88] },
        build(R, gs) {
            if (window.SceneKitEnsureBag) window.SceneKitEnsureBag(gs);
            F.enter({ far: 9000 }); const S = buildCity(this, R), me = this; this.jet = G.flyJet(R.roomGroup); this.trail = G.puffPool(R.roomGroup, 60, 0xffd8c0); this.seen = {}; this.phase = 'ankomst'; this.ph = 0; this.wp = 0;
            this.word = []; this.R = R;
            F.begin({
                jet: this.jet, pos: [900, 190, -3300], yaw: -0.75 - Math.PI / 2 + 0.2, speed: 78, base: 70, live: false, auto: true, ceil: 165, altMax: 200, ground: () => 0,
                solid: (x, y, z) => { if (y < 0.3) return { kind: 'mark', name: 'marken' }; if (y > 110) return null; return S.hit(x, y, z); },
                center: [150, -300], get radius() { return me.phase === 'ankomst' ? 0 : 2050; },
                autoTarget: (s) => me.autoTarget(s),
                onRewound: (s) => { s.autoWas = 0; },
                goalHead: 'LASSES RESLISTA', goal: () => me.phase === 'tur' && me.next ? 'Flyg förbi: ' + me.next.name : me.phase === 'slott' ? 'Upp över kungliga slottet!' : '', count: () => me.phase === 'tur' ? [Object.keys(me.seen).length, SIGHTS.length] : null,
                failLine: (why, n) => { if (n % 5 === 0) return 'Berättaren skulle kunna stå här hela kvällen. Men knappen LÅT CONNY FLYGA finns, och den är inget nederlag.'; const L = { Atomium: 'Nej. Atomium har nio klot än i dag. Räkna efter. Vi tar om det.', 'Triumfbågen': 'Nej. Så gick det inte till. Den bågen firar femtio års självständighet, inte ett svenskt besök.', 'Stadshusets torn': 'Nej. Ärkeängeln på toppen står kvar, och han ser strängt på oss. Vi backar.' }; return L[why] || ['Nej, det där hände inte. Då hade det stått i Le Soir. Vi tar om det.', 'Stopp där. ' + why.charAt(0).toUpperCase() + why.slice(1) + ' klarade sig utan en repa, så det måste ha gått till på något annat sätt.', 'Nej. Filmen har hakat upp sig. Vi backar.'][n % 3]; }
            });
        },
        onEnter(c) {
            this.c = c; const me = this;
            c.seq([['berattare', 'Samma kväll, i den sista solen. Atlasens sida fyrtiofem höll fortfarande måttet, även om den luktade pilsner.'], ['lasse', 'Bryssel! Hela staden har tänt lamporna. Och listan för den vetgirige resenären har sex saker.'], ['conny', 'Då tar vi dom i skymninga. Ja har fått in stilen nu.']], () => {
                F.showCard({ kicker: 'LASSES RESLISTA · BRYSSEL', title: 'EN SVÄNG I SKYMNINGEN', button: 'TA SPAKEN', rows: ['Sex sevärdheter. Sedan upp över slottet.', 'Tornen är höga och ljuset är lågt.', 'BROMS hjälper i de tvära svängarna.'], go: () => { const S = F.S; me.phase = 'tur'; me.ph = 0; S.freeCam = false; F._cam = null; S.live = true; S.auto = !!window.__FAST; S.grace = 1.5; S.pos.set(180, 84, -2500); S.yaw = -0.72; S.pitch = S.roll = 0; S.hist = []; me.wp = 0; S.autoWas = 0; F.say('DU HAR SPAKEN', 2); } });
            });
            return true;
        },
        update(dt, t) {
            const S = F.S, R = window.Renderer; if (!S) return; this.ph += dt; this.t = t; F.tickUi(dt);
            if ((this.phase === 'ankomst' || this.phase === 'tur' || this.phase === 'slott') && !F.card) F.step(dt);
            if (this.phase === 'ankomst' && !F.card) { S.freeCam = true; const p = S.pos; R.camera.position.set(p.x + 24, p.y + 5, p.z - 24 + this.ph * 0.6); R.camera.up.set(0, 1, 0); R.camera.lookAt(p.x - 40, p.y - 9, p.z + 34); }
            if (this.phase === 'tur') this.tour(S);
            if (this.phase === 'slott') this.toPalace(S);
            if (this.phase === 'skriva') this.write(dt, t);
            this.disc.userData.follow(R.camera); this.sun.userData.follow(this.phase === 'skriva' ? { x: 674, z: 600 } : S.pos, this.phase === 'skriva' ? { x: 0, z: 0 } : S.f); moveCars(this.cars, dt); this.trail.update(dt);
            if (S.mode === 'fly' && Math.abs(S.roll) > 0.75 && this.phase !== 'skriva') { this.tt = (this.tt || 0) - dt; if (this.tt < 0) { this.tt = 0.035; [-4.6, 4.6].forEach(x => this.trail.emit(new T.Vector3(x, 0, -3.6).applyMatrix4(this.jet.matrixWorld), { life: 0.8, size: 0.35, grow: 0.9, alpha: 0.35 })); } }
        }
    });

    const me = window.Scenes.scene5_flyg_bryssel;
    me.tour = function (S) {
        const nx = SIGHTS.find(q => !this.seen[q.id]); this.next = nx;
        if (!nx) { this.phase = 'slott'; this.ph = 0; F.radio([['lasse', 'Conny, den röda spaken här bak är rökgeneratorn. Om vi ändå ska flyga i ring kan vi lika gärna skriva något.'], ['conny', 'Skriva? Va då?'], ['lasse', 'Hans namn. Tre bokstäver. Så att det syns ända till New York.']], true); return; }
        SIGHTS.forEach(q => { if (this.seen[q.id]) return; const d = Math.hypot(S.pos.x - q.at[0], -S.pos.z - q.at[1]); if (d < q.r && S.pos.y < 140) { this.seen[q.id] = 1; if (window.AudioEngine) window.AudioEngine.playSFX(q.id === 'katedral' ? 'kyrkklocka' : 'sevardhet'); F.say(q.name.toUpperCase(), 1.6); F.radio(q.lines); } });
        F.marks = [{ pos: PO(nx.at[0], nx.at[1], nx.top + 12), label: nx.name }];
        // genom valvet?
        const b = SIGHTS[4], c = Math.cos(0.62), s = Math.sin(0.62), dx = S.pos.x - b.at[0], dz = S.pos.z + b.at[1], lx = dx * c - dz * s, lz = dx * s + dz * c;
        if (Math.abs(lz) < 4 && Math.abs(lx) < 44 && S.pos.y < 38 && !this.arch) { this.arch = 1; window.GameState.setFlag('genomBagen'); F.say('GENOM VALVET!', 2.4); if (window.AudioEngine) window.AudioEngine.playSFX('fanfare'); F.radio([['lasse', 'CONNY! Det där var en triumfbåge!'], ['conny', 'Å dä där va en triumf.']], true); }
        if (S.out && !this.outSaid) { this.outSaid = 1; F.radio([['lasse', 'Nu är vi halvvägs till Holland. Vänd om!']]); } if (!S.out) this.outSaid = 0;
    };
    me.toPalace = function (S) {
        F.marks = [{ pos: PO(SLOTT[0], SLOTT[1], 60), label: 'Kungliga slottet' }]; const d = Math.hypot(S.pos.x - SLOTT[0], -S.pos.z - SLOTT[1]);
        if (d < 230 && (F.radioQuiet() || this.ph > 30)) this.startWriting();
    };
    me.autoTarget = function (S) {
        if (this.phase === 'ankomst') return new T.Vector3(-300, 130, -1200);
        const d = (i) => Math.hypot(S.pos.x - ROUTE[i][0], -S.pos.z - ROUTE[i][1]);
        if (!S.autoWas) { const from = this.phase === 'slott' ? 23 : this.next ? Math.max(0, AT_WP[SIGHTS.indexOf(this.next)] - 2) : 0; let b = from, bd = 1e9; for (let i = from; i < Math.min(ROUTE.length, from + 4); i++) if (d(i) < bd) { bd = d(i); b = i; } this.wp = b; } S.autoWas = 1;
        if (this.wp >= ROUTE.length) this.wp = 26; if (this.wp > 26 && this.phase === 'tur' && this.next) this.wp = Math.max(0, AT_WP[SIGHTS.indexOf(this.next)] - 1);
        const p = ROUTE[this.wp], dx = p[0] - S.pos.x, dz = -p[1] - S.pos.z, ahead = dx * Math.sin(S.yaw) - dz * Math.cos(S.yaw); if (d(this.wp) < 78 || (ahead < 0 && d(this.wp) < 190)) { this.wp++; if (this.wp >= ROUTE.length) this.wp = 26; }
        const q = ROUTE[this.wp]; return PO(q[0], q[1], q[2]);
    };

    // ------------------------------------------------------------------
    // Rökskriften
    // ------------------------------------------------------------------
    const CAM = new T.Vector3(674, 9, 800), LOOK = new T.Vector3(674, 236, 250), PLANE_Z = 250;
    me.startWriting = function () {
        const s = this, R = window.Renderer, S = F.S; s.phase = 'skriva'; s.ph = 0; S.live = false; S.freeCam = true; F.marks = []; F.sound.stop(); F.sound.start(); F.view = 'ute'; s.jet.userData.hideIn.forEach(m => { m.visible = true; }); s.jet.userData.setBurner(true, 0.7);
        s.letterI = 0; s.done = []; s.idle = true; s.autoW = !!S.auto; s.tries = 0; s.J = { x: 0.5, y: -0.6, vx: 0, vy: 0 };
        const tex = (window.__puffTex = window.__puffTex || K.canvasTexture(128, 128, (g) => { const r = rng(2); g.clearRect(0, 0, 128, 128); for (let i = 0; i < 16; i++) { const x = 38 + r() * 52, y = 38 + r() * 52, R2 = 16 + r() * 24, q = g.createRadialGradient(x, y, 0, x, y, R2); q.addColorStop(0, 'rgba(255,255,255,0.34)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } }));
        s.newSmoke = () => { const m = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tex, color: 0xffe2cc, transparent: true, depthWrite: false, fog: false, opacity: 0.95 }), 420); m.count = 0; m.frustumCulled = false; m.renderOrder = 5; m.userData.noContact = true; const g = new T.Group(); g.userData.noContact = true; g.add(m); R.roomGroup.add(g); return { g, m, pts: [], n: 0 }; };
        s.cur = s.newSmoke(); s.strokes = []; s.tLeft = TIME.D; s.started = false;
        F.custom = (ctx, V) => s.drawGuide(ctx, V);
        F.onPoint = (k, x, y) => s.pen(k, x, y);
        F.showCard({ kicker: 'RÖKGENERATORN · RÖD SPAK, BAKSITS', title: 'SKRIV D A G PÅ HIMLEN', button: 'RÖK PÅ', rows: [(V) => V.touch ? 'Skriv med tummen, längs den streckade linjen.' : 'Skriv med musen, längs den streckade linjen.', 'Planet flyger efter fingret. Stadigt, och utan att söla:', 'röken blåser bort. Lyft fingret så pyser det inte.'], go: () => { s.idle = false; F.say('D', 1.2); if (s.autoW || window.__FAST) s.autoPen(); } });
    };
    me.box = function () { // bokstavsrutan i världen, så stor att den fyller höjden eller bredden
        const cam = window.Renderer.camera, d = CAM.distanceTo(LOOK), h = 2 * d * Math.tan(cam.fov * Math.PI / 360), w = h * cam.aspect, size = Math.min(h * 0.62, w * 0.78); return { size, x: 674 - size / 2, y: LOOK.y - size * 0.5 };
    };
    me.toNorm = function (x, y) { const cam = window.Renderer.camera, v = new T.Vector3(x * 2 - 1, 1 - y * 2, 0.5).unproject(cam).sub(cam.position), t = (PLANE_Z - cam.position.z) / v.z, B = this.box(); return [(cam.position.x + v.x * t - B.x) / B.size, (cam.position.y + v.y * t - B.y) / B.size]; };
    me.pen = function (k, x, y) {
        const s = this; if (s.idle || s.autoW) return;
        if (k === 'up') { if (s.finger) s.tail = 0.22; return; }          // planet flyger klart strecket, sedan stängs röken
        const p = s.toNorm(x, y); if (!Number.isFinite(p[0])) return;
        if (k === 'down') { s.penDown(p); s.fPrev = p; s.fq = []; } else (s.fq = s.fq || []).push(p);
        s.finger = p;
    };
    /** Röken börjar precis där fingret sätts ner. (Modellen hinner ikapp på en blinkning.) */
    me.penDown = function (p) { const J = this.J; this.tail = 0; this.started = true; this.near = true; J.x = p[0]; J.y = p[1]; J.vx = J.vy = 0; this.strokes.push([]); };
    me.penUp = function () { if (this.idle || !this.cur) return; const ch = 'DAG'[this.letterI], cov = this.coverage(ch); if (cov >= 0.9) this.judge(true); };
    /** Hur stor del av bokstaven som är skriven. Varje streck måste vara med, även det lilla tvärstrecket i A. */
    me.coverage = function (ch) {
        const tol = 0.085 + Math.min(0.05, this.tries * 0.012), P = this.cur.pts; let c = 0, n = 0, worst = 1;
        SPTS[ch].forEach(st => { let k = 0; st.forEach(g => { for (const p of P) if (Math.abs(p[0] - g[0]) < tol && Math.hypot(p[0] - g[0], p[1] - g[1]) < tol) { k++; break; } }); c += k; n += st.length; worst = Math.min(worst, k / st.length); });
        return worst < 0.72 ? Math.min(0.6, c / n) : c / n;
    };
    me.judge = function (finished) {
        const s = this, ch = 'DAG'[s.letterI], P = s.cur.pts, G2 = PTS[ch], cov = s.coverage(ch); let dev = 0, stray = 0; P.forEach(p => { let m = 9; G2.forEach(g => { m = Math.min(m, Math.hypot(p[0] - g[0], p[1] - g[1])); }); dev += m; if (m > 0.14) stray++; }); dev /= P.length || 1; stray /= P.length || 1;
        const ok = cov >= (finished ? 0.9 : 0.82) && stray < 0.2; s.idle = true; s.tail = 0; s.fq = []; s.finger = null; s.last = { cov, dev, stray, t: TIME[ch] - s.tLeft };
        if (!ok) {
            s.tries++; const L = { D: ['Dä där blev en rova.', 'Magen på bokstaven kom iväg.'], A: ['Dä ser ut som ett tält som blåst omkull.', 'Den där har ett ben för lite.'], G: ['Nu står dä DAC. Han hette inte Dac.', 'Dä där ä en sexa, Lasse.'] };
            const why = s.tLeft <= 0 ? 'Röken hann blåsa bort innan vi var klara.' : stray >= 0.2 ? L[ch][s.tries % 2] : 'Röken tog slut på halva vägen.';
            const old = s.cur; s.drift = old; s.cur = s.newSmoke(); s.strokes = []; F.radio([['conny', why], ['lasse', s.tries % 2 ? 'Vi tar om den. Han förtjänar raka bokstäver.' : 'En gång till. Vi har rök så det räcker till hela alfabetet.']], true); s.tLeft = TIME[ch] + Math.min(5, s.tries * 1.2); s.started = false; setTimeout(() => { if (window.GameState.currentScene === 'scene5_flyg_bryssel') { s.idle = false; F.say(ch, 1); } }, 1600); return;
        }
        const thin = (st) => { const o = []; st.forEach((p, i) => { if (!i || i === st.length - 1 || Math.hypot(p[0] - o[o.length - 1][0], p[1] - o[o.length - 1][1]) > 0.035) o.push([+p[0].toFixed(3), +p[1].toFixed(3)]); }); return o; };
        const fl = window.GameState.flags; fl.dagStreck = Object.assign({}, fl.dagStreck, { [ch]: s.strokes.filter(q => q.length > 1).map(thin) });
        if (window.AudioEngine) window.AudioEngine.playSFX('sevardhet'); s.done.push({ smoke: s.cur, i: s.letterI, t0: s.ph }); s.tries = 0; s.letterI++;
        F.say(dev < 0.028 ? 'SOM TRYCKT!' : dev < 0.05 ? 'STADIGT!' : 'LITE VINGLIGT, MEN DET SYNS', 1.8);
        if (s.letterI < 3) { s.cur = s.newSmoke(); s.strokes = []; s.tLeft = TIME['DAG'[s.letterI]]; s.started = false; F.radio([s.letterI === 1 ? ['conny', 'D! Rak i ryggen, precis som han.'] : ['lasse', 'A! Glöm inte att andas, Conny. En kvar.']]); setTimeout(() => { if (window.GameState.currentScene === 'scene5_flyg_bryssel') { s.idle = false; F.say('DAG'[s.letterI], 1); if (s.autoW || window.__FAST) s.autoPen(); } }, 1500); return; }
        // klart
        F.onPoint = null; s.cur = null; s.ending = s.ph; const c = s.c;
        F._radio = []; c.seq([['conny', 'Å så G. Sådär. Tror du han hade tyckt om dä?'], ['lasse', 'Jag tror han hade sagt att loopen var onödig. Och sedan hade han stått kvar och tittat en stund till.'], ['berattare', 'Ingen av dem sa något på en lång stund. Nere på Grand-Place hade folk börjat peka uppåt.']], () => c.go('scene5_brysselkvall'));
    };
    /** Conny skriver själv: samma väg, med en aning vingel. */
    me.autoPen = function () { const s = this, ch = 'DAG'[s.letterI]; s.auto = { path: GUIDE[ch].map(q => dense(q, 0.012)), st: 0, k: 0, wait: 0.25 }; s.autoW = true; };
    me.write = function (dt, t) {
        const s = this, R = window.Renderer, cam = R.camera, J = s.J; if (!s.finger && s.fq) s.fq = []; if (cam.fov !== (F.V.tall ? 58 : 50)) { cam.fov = F.V.tall ? 58 : 50; cam.updateProjectionMatrix(); }
        cam.up.set(0, 1, 0); cam.position.copy(CAM); cam.lookAt(LOOK); cam.updateMatrixWorld(); const B = s.box();
        // små tidssteg och alla fingrets punkter däremellan: skriften blir likadan på en långsam telefon
        const n = Math.max(1, Math.ceil(dt / 0.012)), Q = s.fq && s.fq.length ? [s.fPrev || s.fq[0]].concat(s.fq) : null; s.fq = [];
        for (let i = 1; i <= n; i++) {
            if (Q && s.finger) { const u = i / n * (Q.length - 1), k = Math.min(Q.length - 2, Math.floor(u)), f = u - k; s.finger = [Q[k][0] + (Q[k + 1][0] - Q[k][0]) * f, Q[k][1] + (Q[k + 1][1] - Q[k][1]) * f]; }
            s.penStep(dt / n, t);
        }
        if (Q) s.fPrev = Q[Q.length - 1];
        const f = s.finger;
        // rita röken
        const m4 = s._m4 || (s._m4 = new T.Matrix4()), q4 = new T.Quaternion(), v = new T.Vector3(), sc = new T.Vector3(), ax = new T.Vector3(0, 0, 1);
        const lay = (C) => { const n = Math.min(420, C.pts.length); for (let i = 0; i < n; i++) { const p = C.pts[C.pts.length - n + i], age = Math.min(6, s.ph - p[2]), z = 0.052 + age * 0.0075 + p[3] * 0.018; q4.setFromAxisAngle(ax, p[3] * 6.3); m4.compose(v.set(p[0] + Math.sin(age * 0.5 + p[3] * 9) * 0.002 * age, p[1] + Math.cos(age * 0.4 + p[3] * 7) * 0.002 * age, 0), q4, sc.set(z, z, 1)); C.m.setMatrixAt(i, m4); } C.m.count = n; C.m.instanceMatrix.needsUpdate = true; };
        if (s.cur) { lay(s.cur); s.cur.g.position.set(B.x, B.y, PLANE_Z); s.cur.g.scale.setScalar(B.size); }
        if (s.drift) { lay(s.drift); s.drift.k = (s.drift.k || 0) + dt; s.drift.g.position.set(B.x + s.drift.k * 60, B.y + s.drift.k * 12, PLANE_Z - 2); s.drift.g.scale.setScalar(B.size * (1 + s.drift.k * 0.15)); s.drift.m.material.opacity = Math.max(0, 0.9 - s.drift.k * 0.55); if (s.drift.k > 1.8) { s.drift.g.parent.remove(s.drift.g); s.drift = null; } }
        // färdiga bokstäver flyttar upp i raden; när alla är klara växer ordet
        const all = s.ending !== undefined ? F.clamp((s.ph - s.ending) / 2.5, 0, 1) : 0, e2 = all * all * (3 - 2 * all), w0 = B.size * 0.2, w1 = Math.min(B.size * 0.5, B.size * 0.62 * Math.min(1.4, cam.aspect));
        s.done.forEach(d => { lay(d.smoke); const k = F.clamp((s.ph - d.t0) / 1.2, 0, 1), e = k * k * (3 - 2 * k), row = [674 + (d.i - 1) * w0 * 1.15 - w0 / 2, B.y + B.size * 1.06], big = [674 + (d.i - 1) * w1 * 1.02 - w1 / 2 + (s.ending !== undefined ? (s.ph - s.ending) * 0.8 : 0), LOOK.y - w1 * 0.35], x = F.lerp(F.lerp(B.x, row[0], e), big[0], e2), y = F.lerp(F.lerp(B.y, row[1], e), big[1], e2), z = F.lerp(F.lerp(B.size, w0, e), w1, e2); d.smoke.g.position.set(x, y, PLANE_Z - 1); d.smoke.g.scale.setScalar(z); });
        // planet: nosen dit det flyger, buken mot kameran i svängarna
        const jet = s.jet, sp = Math.hypot(J.vx, J.vy), kx = B.x + J.x * B.size, ky = B.y + J.y * B.size; s.JV = s.JV || { x: kx, y: ky }; { const q = F.ease(16, dt), q2 = s.JV; q2.x += (kx - q2.x) * q; q2.y += (ky - q2.y) * q; } jet.position.set(s.JV.x, s.JV.y, PLANE_Z + 6); if (sp > 0.02) { const d = v.set(J.vx, J.vy, 0).normalize(); jet.up.set(0, 0, 1); jet.lookAt(s.JV.x + d.x, s.JV.y + d.y, PLANE_Z + 6); jet.rotateZ(Math.sin(t * 1.3) * 0.25 + 0.5); } jet.scale.setScalar(B.size / 330 * 1.7);
        if (F.sound.n) F.sound.set({ mode: 'fly', v: 60 + sp * 30, burner: s.near && f ? 0.35 : 0.1 });
    };
    me.penStep = function (dt, t) {
        const s = this, J = s.J;
        if (s.auto && !s.idle) { const a = s.auto; if (a.wait > 0) { a.wait -= dt; s.finger = null; if (a.wait <= 0) s.penDown(a.path[a.st][0]); } else { const p = a.path[a.st]; a.k = Math.min(p.length - 1, a.k + dt * 0.62 / 0.012); const q = p[Math.floor(a.k)]; s.finger = [q[0] + Math.sin(t * 2.3) * 0.012, q[1] + Math.cos(t * 1.7) * 0.012]; if (a.k >= p.length - 1) { a.end = (a.end || 0) + dt; if (a.end > 0.25) { a.end = 0; a.k = 0; a.st++; a.wait = 0.2; s.finger = null; if (a.st >= a.path.length) { s.auto = null; s.judge(true); } } } } }
        // planet jagar fingret; röken kommer ur planet, inte ur fingret
        const f = s.finger; if (f) { const k = 21; J.vx += (f[0] - J.x) * k * k * dt - J.vx * 2 * k * 0.86 * dt; J.vy += (f[1] - J.y) * k * k * dt - J.vy * 2 * k * 0.86 * dt; if (s.tail > 0) { s.tail -= dt; if (s.tail <= 0) { s.finger = null; if (!s.idle) s.penUp(); } } }
        else { const cruise = 0.7, sp = Math.hypot(J.vx, J.vy) || 1; const a = Math.atan2(J.vy, J.vx) + dt * 1.5, v = sp + (cruise - sp) * Math.min(1, dt * 2); J.vx = Math.cos(a) * v; J.vy = Math.sin(a) * v; if (J.x < -0.5 || J.x > 1.5 || J.y < -0.2 || J.y > 1.35) { const to = Math.atan2(0.6 - J.y, 0.5 - J.x), da = F.wrap(to - Math.atan2(J.vy, J.vx)); const a2 = Math.atan2(J.vy, J.vx) + Math.sign(da) * dt * 3; J.vx = Math.cos(a2) * v; J.vy = Math.sin(a2) * v; } }
        J.x += J.vx * dt; J.y += J.vy * dt;
        if (s.cur) {
            const C = s.cur, st = s.strokes[s.strokes.length - 1], lp = st && st[st.length - 1];
            if (f && s.near && !s.idle) { const l = lp ? Math.hypot(J.x - lp[0], J.y - lp[1]) : 9; if (l > 0.012) { const n = lp ? Math.min(12, Math.ceil(l / 0.02)) : 1; for (let i = 1; i <= n; i++) { const x = lp ? lp[0] + (J.x - lp[0]) * i / n : J.x, y = lp ? lp[1] + (J.y - lp[1]) * i / n : J.y; C.pts.push([x, y, s.ph, Math.random()]); } st.push([J.x, J.y]); if (Math.random() < 0.12 && window.AudioEngine) window.AudioEngine.playSFX('rokpys'); } }
            if (s.started && !s.idle) { s.tLeft -= dt; if (s.tLeft <= 0) { s.tLeft = 0; s.auto = null; s.judge(false); } }
        }
    };
    me.drawGuide = function (ctx, V) {
        const s = this; if (s.phase !== 'skriva' || !s.cur) return; const cam = window.Renderer.camera, B = s.box(), ch = 'DAG'[s.letterI], pr = (p) => F.project(new T.Vector3(B.x + p[0] * B.size, B.y + p[1] * B.size, PLANE_Z)); void cam;
        ctx.save(); ctx.globalAlpha = s.idle ? 0.25 : 1; ctx.lineCap = 'round';
        GUIDE[ch].forEach((st, i) => { ctx.beginPath(); st.forEach((p, k) => { const q = pr(p); if (k) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }); ctx.strokeStyle = 'rgba(255,230,180,0.14)'; ctx.lineWidth = 44; ctx.setLineDash([]); ctx.stroke(); ctx.strokeStyle = 'rgba(255,236,196,0.8)'; ctx.lineWidth = 4; ctx.setLineDash([3, 16]); ctx.stroke(); ctx.setLineDash([]); if (!s.started) { const a = pr(st[0]), b = pr(st[1]); ctx.fillStyle = '#c22a1c'; ctx.beginPath(); ctx.arc(a.x, a.y, 19, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '700 21px Oswald, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(i + 1, a.x, a.y + 8); const an = Math.atan2(b.y - a.y, b.x - a.x); ctx.save(); ctx.translate(a.x + Math.cos(an) * 40, a.y + Math.sin(an) * 40); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-7, -9); ctx.lineTo(-7, 9); ctx.closePath(); ctx.fillStyle = '#ffd45a'; ctx.fill(); ctx.restore(); } });
        ctx.globalAlpha = 1; const w = 260, x = V.w / 2 - w / 2, y = V.h - 46, k = s.tLeft / TIME[ch]; ctx.fillStyle = 'rgba(16,11,8,0.7)'; F.round(ctx, x - 14, y - 26, w + 28, 52, 8); ctx.fill(); ctx.fillStyle = '#ffdd80'; ctx.font = '700 14px Oswald, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('RÖKEN HÄNGER KVAR', x, y - 8); ctx.fillStyle = '#3a2c1a'; ctx.fillRect(x, y, w, 12); ctx.fillStyle = k > 0.35 ? '#ffb040' : '#e8482c'; ctx.fillRect(x, y, w * Math.min(1, k), 12); ctx.restore();
    };
    window.FlygBryssel = { SIGHTS, ROUTE, GUIDE, PTS };
})();
