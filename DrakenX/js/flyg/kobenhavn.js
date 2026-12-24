/**
 * ============================================================================
 * DRAKEN X — FLYGAVSNITT 1: KØBENHAVN
 *   scene5_flyg_kobenhavn   Man spakar själv. Tio sevärdheter ur Lasses atlas,
 *                           torn att kryssa mellan, och en röd knapp på slutet.
 *
 * Kartan är ritad efter stadens verkliga lägen (Rådhuset i origo, meter österut
 * och norrut) och tornen har sina riktiga höjder. Kvarteren däremellan är fria
 * fantasier i rätt skala. Den lilla havfrue är med i replikerna men inte i bild.
 * ============================================================================
 */
(function () {
    'use strict';
    const T = THREE, K = window.SceneKit, G = window.FlygKit, F = window.Flyg;
    const { M, ubox, box, prism, pyr, cyl, ball, lathe, merge, City, Solids, rng } = G;
    const SUN = [0.80, 0.27, 0.36];                         // morgonsol från ostsydost
    const seg = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy))); return [Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t), t]; };
    const polyDist = (px, py, pts) => { let m = 1e9; for (let i = 0; i < pts.length - 1; i++) { const [d, t] = seg(px, py, pts[i], pts[i + 1]); const w = pts[i][2] === undefined ? 0 : (pts[i][2] + (pts[i + 1][2] - pts[i][2]) * t) / 2; m = Math.min(m, d - w); } return m; };

    // Vatten: mittlinjer [öster, norr, bredd]
    const HAMN = [[-380, -1900, 230], [-120, -1300, 210], [160, -850, 190], [430, -480, 150], [770, -265, 118], [1120, -150, 112], [1420, 20, 150], [1700, 330, 230], [1800, 800, 300], [1980, 1300, 360], [2280, 1900, 520], [2800, 2700, 900], [3300, 3400, 1300]];
    const KANALER = [[[600, -300, 22], [520, -120, 22], [510, 60, 22], [560, 170, 22], [700, 190, 22], [840, 110, 22], [985, -30, 22], [1010, -150, 24]], [[1130, -620, 26], [1300, -470, 26], [1440, -260, 26], [1560, -80, 26], [1650, 60, 30]], [[1085, 478, 27], [1320, 437, 27], [1660, 372, 30]]];
    const SJOAR = [[[-900, -120, 130], [-770, 210, 150], [-640, 480, 140]], [[-560, 640, 150], [-380, 980, 170], [-180, 1280, 160]], [[-90, 1400, 160], [110, 1700, 180], [330, 2050, 170]]];
    // Parker: [öster, norr, halvbredd, halvdjup, rot]
    const PARKER = [[-125, -235, 130, 95, 0.35], [-225, 585, 120, 95, 0.7], [600, 1035, 150, 160, 0.45], [255, 1265, 150, 170, 0.55], [1545, 1770, 260, 260, 0], [1700, 1290, 60, 180, 0.1]];
    const TORG = [[-10, 118, 62, 52, 0.35, 'plads'], [985, 520, 78, 72, 0.2, 'nytorv'], [1442, 934, 62, 62, -0.4, 'slot'], [660, -95, 70, 55, 0.0, 'slot'], [215, 330, 40, 34, 0.4, 'plads'], [580, 235, 46, 28, 0.2, 'plads']];

    // Sevärdheterna i den ordning atlasen tar dem. pos: [öster, norr]
    const SIGHTS = [
        { id: 'hotel', name: 'Royal Hotel', at: [-395, -56], top: 72, lines: [['lasse', 'Royal Hotel. Tjugotvå våningar, alldeles nytt. Arkitekten ritade allt själv, ända ner till gafflarna.']] },
        { id: 'raadhus', name: 'Rådhuset', at: [28, -20], top: 108, lines: [['conny', 'Rådhustornet! Hundrafem meter! Ja ser va klocka ä, å dä ä för tidigt!']] },
        { id: 'frue', name: 'Vor Frue Kirke', at: [157, 423], top: 64, lines: [['lasse', 'Vor Frue Kirke. Där inne står tolv apostlar i marmor. Alla ser förvånade ut just nu.']] },
        { id: 'rundetaarn', name: 'Rundetårn', at: [357, 623], top: 46, lines: [['lasse', 'Rundetårn! Tsar Peter red upp till toppen på häst.'], ['conny', 'Utan efterbrännkammare? Imponerande.']] },
        { id: 'nikolaj', name: 'Nikolaj Kirke', at: [677, 345], top: 74, lines: [['conny', 'Ett torn till! Dom har torn som Linköping har lyktstolpar!']] },
        { id: 'borgen', name: 'Christiansborg', at: [652, 22], top: 108, lines: [['lasse', 'Christiansborg. Folketinget. Vicka på vingarna, Conny, det är artigt mot en riksdag.']] },
        { id: 'borsen', name: 'Børsen', at: [905, -52], top: 58, lines: [['conny', 'Lasse! Dom har redan en drake på taket!'], ['lasse', 'Fyra. Med hopflätade stjärtar. Hälsa på kollegerna.']] },
        { id: 'frelser', name: 'Vor Frelsers Kirke', at: [1517, -322], top: 92, lines: [['lasse', 'Vor Frelsers Kirke! Trappan går utanpå spiran, fyra varv, ända upp till guldkulan.'], ['conny', 'Å farsan har räcke på källartrappa.']] },
        { id: 'nyhavn', name: 'Nyhavn', at: [1330, 440], top: 40, lines: [['lasse', 'Nyhavn. Där bodde H.C. Andersen. I tre olika hus. Den lille havfrue ska ligga längre norrut, men hon är visst mindre än man tror.']] },
        { id: 'marmor', name: 'Marmorkirken', at: [1210, 1034], top: 80, lines: [['lasse', 'Marmorkirken, och Amalienborg alldeles bredvid. Där sover kungen.'], ['conny', 'Då ska vi va tysta.']] }
    ];
    // Connys väg (öster, norr, höjd): används av "LÅT CONNY FLYGA"
    const ROUTE = [[-1000, -300, 62], [-640, -120, 58], [-400, 40, 60], [-150, 95, 58], [60, 150, 58], [215, 290, 56], [285, 440, 54], [300, 600, 56], [420, 720, 56], [570, 640, 56], [700, 480, 58], [775, 330, 58], [775, 170, 60], [740, 60, 60], [800, -60, 60], [930, -130, 62], [1130, -200, 60], [1350, -300, 62], [1480, -400, 62], [1620, -390, 62], [1680, -260, 60], [1600, -90, 58], [1480, 90, 56], [1390, 270, 56], [1345, 450, 58], [1310, 640, 58], [1290, 850, 60], [1290, 1050, 62], [1230, 1200, 66], [1040, 1260, 70], [860, 1150, 74], [800, 950, 74], [860, 760, 72], [1000, 700, 72], [1180, 760, 72], [1290, 900, 72]];

    // ------------------------------------------------------------------
    // Landmärkena
    // ------------------------------------------------------------------
    function landmarks(room, S) {
        const at = (e, n, ry = 0) => { const g = new T.Group(); g.position.set(e, 0, -n); g.rotation.y = ry; return g; };
        const done = (g) => { room.add(merge(g)); };
        const solidBox = (e, n, lx, lz, w, d, y, ry, name, y0 = 0) => { const c = Math.cos(ry), s = Math.sin(ry); S.add({ t: 'box', x: e + lx * c + lz * s, z: -n - lx * s + lz * c, w: w / 2 + 0.6, d: d / 2 + 0.6, rot: ry, y, y0, kind: 'torn', name }); };
        const solidCyl = (e, n, lx, lz, r, y, ry, name, y0 = 0, r1) => { const c = Math.cos(ry), s = Math.sin(ry); S.add({ t: 'cyl', x: e + lx * c + lz * s, z: -n - lx * s + lz * c, r: r + 0.6, r1: r1 === undefined ? undefined : r1 + 0.6, y, y0, kind: 'torn', name }); };
        const roofBox = (e, n, lx, lz, w, d, y, ry, name) => { const c = Math.cos(ry), s = Math.sin(ry); S.add({ t: 'box', x: e + lx * c + lz * s, z: -n - lx * s + lz * c, w: w / 2, d: d / 2, rot: ry, y, kind: 'tak', name }); };

        { // Royal Hotel 1960: låg bred sockel, hög glasskiva
            const e = -395, n = -56, ry = 0.35, g = at(e, n, ry);
            const glass = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28, metalness: 0.15, map: G.tex('gardinvagg', 256, 512, (c, w, h) => { const r = rng(2); for (let y = 0; y < 22; y++) for (let x = 0; x < 16; x++) { const X = x * w / 16, Y = y * h / 22, H = h / 22; c.fillStyle = ['#8fb0a8', '#9dbcb4', '#86a7a2'][Math.floor(r() * 3)]; c.fillRect(X, Y, w / 16, H); c.fillStyle = ['#38505a', '#48636c', '#2c4450', '#6d8a92'][Math.floor(r() * 4)]; c.fillRect(X, Y + H * 0.38, w / 16, H * 0.62); c.fillStyle = 'rgba(235,240,238,0.9)'; c.fillRect(X, Y, 1.4, H); } }) });
            box(g, 62, 8, 46, 4, 0, 4, M('stenmork')); box(g, 58, 3.2, 1, 4, 2, 27.4, M('glas'));
            const t = new T.Mesh(new T.BoxGeometry(48, 60, 15), [glass, glass, M('jarn'), M('jarn'), glass, glass]); t.position.set(0, 39, -4); const holder = new T.Group(); holder.userData.live = true; holder.add(t); t.castShadow = true; g.add(holder);
            box(g, 48.6, 1.2, 15.6, 0, 69, -4, M('jarn')); box(g, 20, 3, 8, 6, 70, -4, M('jarn'));
            const s = K.sign(holder, 'ROYAL HOTEL', 26, 3.6, 0, 66, 3.8, { bg: '#24343c', fg: '#f4f6f2', border: false }); s.castShadow = false;
            done(g); solidBox(e, n, 0, -4, 48, 15, 72, ry, 'Royal Hotel'); roofBox(e, n, 4, 4, 62, 46, 9, ry, 'taken');
        }
        { // Rådhuset 1905: rött tegel, tornet 105,6 m i östra hörnet
            const e = 0, n = 0, ry = 0.35, g = at(e, n, ry), br = M('tegel');
            ubox(g, 66, 27, 16, 0, 0, 34, br); ubox(g, 66, 24, 14, 0, 0, -34, br); ubox(g, 14, 24, 54, -26, 0, 0, br); ubox(g, 14, 24, 54, 26, 0, 0, br); ubox(g, 38, 20, 12, 0, 0, 2, br);
            prism(g, 66, 8, 17, 0, 27, 34, M('skiffer')); prism(g, 66, 7, 15, 0, 24, -34, M('skiffer')); prism(g, 54, 7, 15, -26, 24, 0, M('skiffer'), Math.PI / 2); prism(g, 54, 7, 15, 26, 24, 0, M('skiffer'), Math.PI / 2);
            [-33, 33].forEach(x => { ubox(g, 7, 31, 7, x, 0, 40, br); pyr(g, 8, 9, 8, x, 31, 40, M('kopparmork')); });
            ubox(g, 16, 33, 3, 0, 0, 42, M('rodsten')); for (let i = 0; i < 5; i++) box(g, 2, 2.6, 1.4, -7 + i * 3.5, 33, 42.6, M('sten')); ball(g, 1.3, 0, 21, 44.2, M('guld'), 2.2);
            const tx = 24, tz = 8; ubox(g, 11, 74, 11, tx, 0, tz, br); box(g, 12.6, 1.6, 12.6, tx, 74, tz, M('sten'));
            [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dx, dz]) => { const c = new T.Mesh(new T.CylinderGeometry(3.7, 3.7, 0.4, 28), M('krita')); c.rotation.set(dz ? Math.PI / 2 : 0, 0, dx ? Math.PI / 2 : 0); c.position.set(tx + dx * 5.6, 67, tz + dz * 5.6); g.add(c); const rr = new T.Mesh(new T.TorusGeometry(3.7, 0.35, 6, 28), M('guld')); rr.rotation.y = dx ? Math.PI / 2 : 0; rr.position.set(tx + dx * 5.9, 67, tz + dz * 5.9); g.add(rr); const h1 = box(g, dx ? 0.3 : 0.5, 2.8, dx ? 0.5 : 0.3, tx + dx * 6.0, 66.9, tz + dz * 6.0, M('svart')); void h1; });
            ubox(g, 9.4, 9, 9.4, tx, 75.6, tz, br); pyr(g, 10.4, 7, 10.4, tx, 84.6, tz, M('koppar'), 0.5); cyl(g, 2.2, 2.5, 4, tx, 91.4, tz, M('kopparmork'), 8); lathe(g, [[2.7, 0], [1.4, 2.5], [0.5, 6], [0.12, 9.6], [0.01, 10.2]], tx, 95.4, tz, M('koppar'), 8);
            done(g); solidBox(e, n, tx, tz, 11.5, 11.5, 84, ry, 'Rådhustornet'); solidCyl(e, n, tx, tz, 5, 106, ry, 'Rådhustornet', 84, 0.4); roofBox(e, n, 0, 0, 68, 84, 33, ry, 'Rådhusets tak');
        }
        { // Vor Frue Kirke: tempelfront och tungt torn med platt topp
            const e = 157, n = 423, ry = 0.5, g = at(e, n, ry);
            ubox(g, 72, 20, 30, 4, 0, 0, M('puts')); prism(g, 72, 8, 32, 4, 20, 0, M('kopparmork')); ubox(g, 16, 46, 16, -26, 0, 0, M('puts')); box(g, 18, 1.8, 18, -26, 46, 0, M('sten')); ubox(g, 13, 12, 13, -26, 47.8, 0, M('puts')); box(g, 14.6, 1.2, 14.6, -26, 59.8, 0, M('sten')); box(g, 0.5, 6, 0.5, -26, 61, 0, M('guld')); box(g, 3, 0.5, 0.5, -26, 64.4, 0, M('guld'));
            for (let i = 0; i < 6; i++) cyl(g, 0.9, 1.1, 14, -38, 1, -11 + i * 4.4, M('krita'), 10); box(g, 6, 2, 26, -37.6, 15, 0, M('krita')); prism(g, 26, 5, 6, -37.6, 17, 0, M('krita'), Math.PI / 2); ball(g, 7, 42, 14, 0, M('puts'));
            done(g); solidBox(e, n, -26, 0, 16, 16, 63, ry, 'Vor Frue Kirkes torn'); roofBox(e, n, 4, 0, 72, 32, 27, ry, 'kyrktaket');
        }
        { // Rundetårn 34,8 m + Trinitatis kirke
            const e = 357, n = 623, ry = 0.45, g = at(e, n, ry);
            const wall = new T.MeshStandardMaterial({ roughness: 0.88, map: G.tex('rundetaarn', 512, 256, (c, w, h) => { c.fillStyle = '#e6d6b4'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#d8b98a' : '#eadcbc'; c.fillRect(i * 32 + 10, 8, 12, h - 16); } for (let y = 0; y < 5; y++) for (let x = 0; x < 16; x++) { c.fillStyle = '#2a3038'; c.fillRect(x * 32 + 11, 26 + y * 46 + (x % 4) * 6, 10, 22); } }) });
            cyl(g, 7.5, 7.7, 34.8, 0, 0, 0, wall, 28); box(g, 0.1, 0.1, 0.1, 0, 0, 0, M('guld')); const rail = new T.Mesh(new T.TorusGeometry(7.4, 0.22, 6, 28), M('guld')); rail.rotation.x = Math.PI / 2; rail.position.y = 36.6; g.add(rail); for (let i = 0; i < 18; i++) box(g, 0.18, 1.9, 0.18, Math.cos(i / 9 * Math.PI) * 7.4, 34.8, Math.sin(i / 9 * Math.PI) * 7.4, M('guld'));
            cyl(g, 3, 3, 3.6, 0, 34.8, 0, M('puts'), 14); ball(g, 3.1, 0, 38.4, 0, M('koppar'));
            ubox(g, 48, 19, 19, 31, 0, 0, M('tegel')); prism(g, 48, 13, 21, 31, 19, 0, M('tegeltak'));
            done(g); solidCyl(e, n, 0, 0, 7.6, 41.5, ry, 'Rundetårn'); roofBox(e, n, 31, 0, 48, 21, 30, ry, 'kyrktaket');
        }
        { // Nikolaj: tegeltorn med nybarock spira
            const e = 677, n = 345, ry = 0.3, g = at(e, n, ry);
            ubox(g, 46, 15, 22, 24, 0, 0, M('tegel')); prism(g, 46, 11, 24, 24, 15, 0, M('tegeltak')); ubox(g, 13, 38, 13, -5, 0, 0, M('tegel')); box(g, 14.4, 1.2, 14.4, -5, 38, 0, M('sten')); pyr(g, 14, 7, 14, -5, 39.2, 0, M('koppar'), 0.5); cyl(g, 3, 3.3, 6, -5, 46, 0, M('kopparmork'), 8); lathe(g, [[3.8, 0], [2.6, 2], [1.4, 5], [1.7, 7], [0.8, 10], [0.25, 18], [0.02, 21]], -5, 52, 0, M('koppar'), 8); ball(g, 0.7, -5, 72.6, 0, M('guld'));
            done(g); solidBox(e, n, -5, 0, 13, 13, 46, ry, 'Nikolaj Kirkes torn'); solidCyl(e, n, -5, 0, 4.2, 73, ry, 'Nikolaj Kirkes spira', 46, 0.4); roofBox(e, n, 24, 0, 46, 24, 25, ry, 'kyrktaket');
        }
        { // Christiansborg 106 m
            const e = 652, n = 22, ry = 0.0, g = at(e, n, ry), gr = M('granit');
            ubox(g, 96, 24, 18, 0, 0, -26, gr); ubox(g, 18, 24, 62, -46, 0, 6, gr); ubox(g, 18, 24, 62, 46, 0, 6, gr); prism(g, 98, 8, 20, 0, 24, -26, M('koppar')); prism(g, 62, 8, 20, -46, 24, 6, M('koppar'), Math.PI / 2); prism(g, 62, 8, 20, 46, 24, 6, M('koppar'), Math.PI / 2);
            [-46, 46].forEach(x => { ubox(g, 12, 15, 70, x, 0, 72, M('putsgul')); prism(g, 70, 5, 13, x, 15, 72, M('tegeltak'), Math.PI / 2); });
            ubox(g, 17, 52, 17, 0, 0, -20, gr); box(g, 19, 1.8, 19, 0, 52, -20, M('sten')); ubox(g, 14, 14, 14, 0, 53.8, -20, gr); pyr(g, 15, 6, 15, 0, 67.8, -20, M('koppar'), 0.62); ubox(g, 8.6, 8, 8.6, 0, 73.8, -20, M('kopparmork')); lathe(g, [[5, 0], [3.4, 3], [1.6, 7], [1.9, 9], [0.8, 12], [0.3, 19], [0.05, 23]], 0, 81.8, -20, M('koppar'), 8);
            for (let i = 0; i < 3; i++) { ball(g, 1.0 - i * 0.2, 0, 98 + i * 1.9, -20, M('guld')); }
            done(g); solidBox(e, n, 0, -20, 17, 17, 68, ry, 'Christiansborgs torn'); solidCyl(e, n, 0, -20, 6, 106, ry, 'Christiansborgs torn', 68, 0.4); roofBox(e, n, 0, -26, 98, 20, 31, ry, 'slottstaket'); roofBox(e, n, -46, 6, 20, 62, 31, ry, 'slottstaket'); roofBox(e, n, 46, 6, 20, 62, 31, ry, 'slottstaket');
        }
        { // Børsen: långt lågt renässanshus, spiran av fyra flätade drakstjärtar, 56 m
            const e = 890, n = -58, ry = -0.42, g = at(e, n, ry);
            ubox(g, 120, 11, 19, 0, 0, 0, M('tegelmork')); prism(g, 122, 10, 21, 0, 11, 0, M('koppar')); for (let i = 0; i < 11; i++) [-1, 1].forEach(s => { ubox(g, 5, 7, 3, -50 + i * 10, 10, s * 8.4, M('tegelmork')); prism(g, 3.4, 4, 5.6, -50 + i * 10, 17, s * 8.4, M('koppar'), Math.PI / 2); });
            [-61, 61].forEach(x => { ubox(g, 3, 19, 17, x, 0, 0, M('tegelmork')); pyr(g, 3, 5, 9, x, 19, 0, M('sten')); });
            ubox(g, 7, 6, 7, 0, 19, 0, M('tegelmork')); pyr(g, 8, 3, 8, 0, 25, 0, M('koppar'), 0.6);
            for (let k = 0; k < 4; k++) { const pts = []; for (let i = 0; i <= 26; i++) { const q = i / 26, a = k * Math.PI / 2 + q * Math.PI * 3.2, r = 1.75 * (1 - q) + 0.12; pts.push(new T.Vector3(Math.cos(a) * r, 28 + q * 24, Math.sin(a) * r)); } g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.62, 6), M('kopparmork'))); const a = k * Math.PI / 2; const head = ball(g, 1.0, Math.cos(a) * 3.0, 28.2, Math.sin(a) * 3.0, M('koppar'), 0.8, 8); head.scale.x = 1.5; head.rotation.y = -a; }
            cyl(g, 0.1, 0.5, 4, 0, 52, 0, M('kopparmork'), 6); ball(g, 0.6, 0, 55, 0, M('guld'));
            done(g); solidCyl(e, n, 0, 0, 2.6, 56, ry, 'Børsens drakspira', 24, 0.6); roofBox(e, n, 0, 0, 122, 21, 21, ry, 'Børsens tak');
        }
        { // Vor Frelsers Kirke 90 m: trappan ringlar sig utanpå spiran
            const e = 1517, n = -322, ry = 0.5, g = at(e, n, ry), br = M('tegel');
            ubox(g, 46, 22, 26, 24, 0, 0, br); ubox(g, 24, 22, 46, 26, 0, 0, br); prism(g, 46, 11, 28, 24, 22, 0, M('tegeltak')); prism(g, 46, 11, 26, 26, 22, 0, M('tegeltak'), Math.PI / 2);
            ubox(g, 14, 44, 14, -4, 0, 0, br); box(g, 15.6, 1.4, 15.6, -4, 44, 0, M('sten')); cyl(g, 5.4, 5.8, 9, -4, 45.4, 0, M('kopparmork'), 8); box(g, 12.4, 0.8, 12.4, -4, 54.4, 0, M('guld'));
            const sp = cyl(g, 0.35, 4.6, 32, -4, 55, 0, M('svart'), 16); void sp;
            const N = 220, turns = 4, G2 = new G.Geo(), rail = []; const R = (q) => 4.7 * (1 - q) + 0.7;
            for (let i = 0; i < N; i++) { const q0 = i / N, q1 = (i + 1) / N, a0 = -q0 * turns * Math.PI * 2, a1 = -q1 * turns * Math.PI * 2, w = 1.5, P = (q, a, out, dy) => [-4 + Math.cos(a) * (R(q) + out), 55 + q * 30 + dy, Math.sin(a) * (R(q) + out)]; G2.quad(P(q1, a1, 0, 0), P(q1, a1, w, 0), P(q0, a0, w, 0), P(q0, a0, 0, 0), 1, 1, [1, 1, 1]); G2.quad(P(q0, a0, w, -0.3), P(q0, a0, w, 1.2), P(q1, a1, w, 1.2), P(q1, a1, w, -0.3), 1, 1, [1, 1, 1]); rail.push(new T.Vector3(...P(q0, a0, w, 1.25))); }
            const gd = new T.MeshStandardMaterial({ color: 0xe0b040, roughness: 0.35, metalness: 0.35, emissive: 0x4a3006, emissiveIntensity: 0.6, side: T.DoubleSide }); const st = G2.build(gd); g.add(st);
            g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rail.filter((_, i) => i % 3 === 0)), 260, 0.16, 5), M('guld')));
            ball(g, 1.5, -4, 87.4, 0, M('guld')); box(g, 0.5, 3, 0.5, -4, 88.4, 0, M('guld'));
            done(g); solidBox(e, n, -4, 0, 14, 14, 55, ry, 'Vor Frelsers Kirkes torn'); solidCyl(e, n, -4, 0, 6.4, 91, ry, 'spiran med trappan', 55, 1.2); roofBox(e, n, 24, 0, 46, 28, 32, ry, 'kyrktaket'); roofBox(e, n, 26, 0, 26, 46, 32, ry, 'kyrktaket');
        }
        { // Marmorkirken: kopparkupol 31 m bred, 77 m hög
            const e = 1210, n = 1034, ry = -0.405, g = at(e, n, ry), st = M('sten');
            cyl(g, 24, 25, 17, 0, 0, 0, st, 32); cyl(g, 18, 18, 18, 0, 17, 0, st, 32); for (let i = 0; i < 24; i++) { const a = i / 12 * Math.PI; cyl(g, 0.9, 1, 15, Math.cos(a) * 19, 18, Math.sin(a) * 19, M('krita'), 7); } cyl(g, 20.2, 20.2, 2, 0, 33, 0, st, 32);
            lathe(g, [[17.6, 0], [17.4, 5], [16.2, 11], [13.6, 17], [9.6, 22], [4.6, 25.4], [3, 26]], 0, 35, 0, M('koppar'), 32); for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI, pts = [[17.8, 0], [17.6, 5], [16.4, 11], [13.8, 17], [9.8, 22], [4.8, 25.4]].map(q => new T.Vector3(Math.cos(a) * q[0], 35 + q[1], Math.sin(a) * q[0])); g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 12, 0.35, 4), M('guld'))); }
            cyl(g, 2.8, 3, 7, 0, 61, 0, M('kopparmork'), 10); lathe(g, [[3.4, 0], [2, 2.4], [0.4, 5], [0.05, 8]], 0, 68, 0, M('koppar'), 10); box(g, 0.4, 3.4, 0.4, 0, 75, 0, M('guld'));
            for (let i = 0; i < 6; i++) cyl(g, 1.1, 1.3, 15, 27, 0, -12.5 + i * 5, M('krita'), 9); box(g, 8, 2.4, 30, 26, 15, 0, st); prism(g, 30, 6, 8, 26, 17.4, 0, st, Math.PI / 2);
            done(g); solidCyl(e, n, 0, 0, 24.5, 18, ry, 'Marmorkirken'); solidCyl(e, n, 0, 0, 20, 36, ry, 'Marmorkirken', 17); solidCyl(e, n, 0, 0, 18.5, 62, ry, 'Marmorkirkens kupol', 36, 6); solidCyl(e, n, 0, 0, 3.2, 78, ry, 'Marmorkirkens kupol', 60, 0.6);
        }
        { // Amalienborg: fyra lika palats runt ryttarstatyn
            const e = 1442, n = 934, ry = -0.405, g = at(e, n, ry);
            for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, p = new T.Group(); p.position.set(Math.cos(a) * 58, 0, Math.sin(a) * 58); p.rotation.y = -a + Math.PI / 2; ubox(p, 34, 15, 15, 0, 0, 0, M('vit')); pyr(p, 35, 6, 16, 0, 15, 0, M('skiffer'), 0.55); ubox(p, 12, 17.5, 17, 0, 0, 0, M('vit')); prism(p, 17.4, 4, 12.4, 0, 17.5, 0, M('skiffer'), Math.PI / 2); for (let k = 0; k < 4; k++) cyl(p, 0.5, 0.55, 9, -4.5 + k * 3, 5, -8.7, M('krita'), 7); [-26, 26].forEach(x => { ubox(p, 11, 10, 11, x, 0, 2, M('vit')); pyr(p, 11.4, 4, 11.4, x, 10, 2, M('skiffer'), 0.4); }); g.add(p); const c = Math.cos(ry), s = Math.sin(ry), lx = p.position.x, lz = p.position.z; S.add({ t: 'box', x: e + lx * c + lz * s, z: -n - lx * s + lz * c, w: 32, d: 9.5, rot: ry - a + Math.PI / 2, y: 21, kind: 'tak', name: 'Amalienborgs tak' }); }
            box(g, 6, 4, 3.4, 0, 0, 0, M('sten')); const b = ball(g, 1.5, 0, 6.4, 0, M('kopparmork')); b.scale.set(1.8, 1, 0.8); [[-1.6, 0.6], [-1.6, -0.6], [1.6, 0.6], [1.6, -0.6]].forEach(([x, z]) => box(g, 0.5, 2.4, 0.5, x, 4, z, M('kopparmork'))); const nk = box(g, 1, 2.4, 0.8, 2.5, 6.6, 0, M('kopparmork')); nk.rotation.z = -0.5; box(g, 0.9, 2.2, 0.9, 0, 7.3, 0, M('kopparmork')); ball(g, 0.5, 0, 10, 0, M('kopparmork'));
            done(g);
        }
        { // Rosenborg i Kongens Have
            const e = 520, n = 1120, ry = 0.45, g = at(e, n, ry), b = M('tegel');
            ubox(g, 44, 20, 13, 0, 0, 0, b); prism(g, 44, 9, 14, 0, 20, 0, M('kopparmork')); [[-15, 9, 40], [15, 9, 40], [0, -9, 58]].forEach(([x, z, h]) => { ubox(g, 8, h * 0.55, 8, x, 0, z, b); pyr(g, 8.6, h * 0.16, 8.6, x, h * 0.55, z, M('koppar'), 0.45); lathe(g, [[2, 0], [1.6, h * 0.08], [0.5, h * 0.16], [0.05, h * 0.29]], x, h * 0.71, z, M('koppar'), 8); solidCyl(e, n, x, z, 4.4, h, ry, 'Rosenborgs torn', 0, 1); });
            done(g); roofBox(e, n, 0, 0, 44, 14, 28, ry, 'slottstaket');
        }
        // Småspiror som man får kryssa mellan
        [[-12, 440, 78, 'Sankt Petri Kirkes spira', 0.4], [470, 330, 62, 'Helligåndskirkens spira', 0.3], [905, 90, 52, 'Holmens Kirkes spira', 0.1], [1180, 1330, 58, 'Sankt Pauls spira', -0.3], [-870, -430, 66, 'en kyrkspira på Vesterbro', 0.2], [1690, -640, 56, 'Christians Kirkes spira', 0.6], [250, 905, 50, 'Reformert Kirkes spira', 0.5]].forEach(([e, n, h, name, ry], i) => {
            const g = at(e, n, ry), b = M(i % 2 ? 'tegel' : 'tegelmork'); ubox(g, 32, 12, 14, 19, 0, 0, b); prism(g, 32, 8, 15, 19, 12, 0, M('tegeltak')); ubox(g, 9, h * 0.45, 9, 0, 0, 0, b); box(g, 10, 1, 10, 0, h * 0.45, 0, M('sten')); lathe(g, [[5.4, 0], [3.4, h * 0.05], [2.2, h * 0.12], [2.5, h * 0.15], [0.9, h * 0.3], [0.05, h * 0.54]], 0, h * 0.46, 0, M('koppar'), 8); ball(g, 0.6, 0, h, 0, M('guld'));
            done(g); solidBox(e, n, 0, 0, 9, 9, h * 0.5, ry, name); solidCyl(e, n, 0, 0, 4, h, ry, name, h * 0.45, 0.5); roofBox(e, n, 19, 0, 32, 15, 19, ry, 'kyrktaket');
        });
        // Fabriksskorstenar och gasklocka i söder
        [[-1180, -520, 62], [-1080, -660, 54], [-560, -640, 70], [-20, -640, 58], [1830, -160, 60], [2020, 60, 66], [1500, -760, 58]].forEach(([e, n, h]) => { const g = at(e, n); cyl(g, 1.7, 2.7, h, 0, 0, 0, M('rodsten'), 14); cyl(g, 2.1, 2.0, 1.4, 0, h - 1.4, 0, M('stenmork'), 14); done(g); solidCyl(e, n, 0, 0, 2.6, h, 0, 'en fabriksskorsten', 0, 1.8); });
        { const e = -330, n = -560, g = at(e, n); cyl(g, 24, 24, 26, 0, 0, 0, M('jarn'), 28); lathe(g, [[24, 0], [18, 4], [8, 7], [0.1, 8]], 0, 26, 0, M('kopparmork'), 28); for (let i = 0; i < 14; i++) box(g, 0.7, 34, 0.7, Math.cos(i / 7 * Math.PI) * 25, 0, Math.sin(i / 7 * Math.PI) * 25, M('svart')); done(g); solidCyl(e, n, 0, 0, 25, 34, 0, 'gasklockan'); }
    }

    // ------------------------------------------------------------------
    // Hamn, båtar, Tivoli, spårvagnar, Nyhavn
    // ------------------------------------------------------------------
    function details(room, S, live) {
        const g = new T.Group();
        const at = (e, n, ry = 0) => { const q = new T.Group(); q.position.set(e, 0, -n); q.rotation.y = ry; g.add(q); return q; };
        // Nyhavn: färgglada hus på båda sidor och skutor i kanalen
        const cols = ['gul', 'rod', 'bla', 'vit', 'putsgul', 'gron', 'tegel', 'puts']; const painted = {}; const pc = (c) => painted[c] || (painted[c] = new T.MeshStandardMaterial({ color: c, roughness: 0.86, map: G.facadeTex('puts') }));
        const palette = [0xe0a83a, 0xb8432f, 0x3f6f9c, 0xf0e8d8, 0xd87a3a, 0x7a9a6a, 0xc85a4a, 0xe8c868, 0x9a4a3a, 0x5f8fae]; void cols;
        const ang = Math.atan2(437 - 478, 1320 - 1085), r = rng(31), along = (s, off) => [1090 + Math.cos(ang) * s - Math.sin(ang) * off, 477 + Math.sin(ang) * s + Math.cos(ang) * off];
        [31, -31].forEach((side) => { let s = 0, i = 0; while (s < 470) { const w = 9 + r() * 5, h = 13 + r() * 6, [e, n] = along(s + w / 2, side + Math.sign(side) * 5); const q = at(e, n, ang); ubox(q, w, h, 11, 0, 0, 0, pc(palette[(i * 3 + (side > 0 ? 0 : 4)) % palette.length])); prism(q, w, 5, 11.6, 0, h, 0, M('tegeltak')); s += w; i++; } const [ce, cn] = along(235, side + Math.sign(side) * 5); S.add({ t: 'box', x: ce, z: -cn, w: 235, d: 6, rot: ang, y: 22, kind: 'tak', name: 'Nyhavns tak' }); });
        const boat = (e, n, ry, len, mast, hull, sail) => { const q = at(e, n, ry); const b = ball(q, 1, 0, 0.9, 0, hull, 1, 12); b.scale.set(len / 2, 1.9, len * 0.13); box(q, len * 0.86, 0.25, len * 0.2, 0, 1.9, 0, M('tra')); box(q, len * 0.2, 1.6, len * 0.13, -len * 0.18, 2.1, 0, M('vit')); if (mast) { [-0.12, 0.2].forEach((k, i) => { cyl(q, 0.12, 0.2, mast * (1 - i * 0.12), len * k, 2, 0, M('tra'), 6); const bm = cyl(q, 0.1, 0.1, len * 0.28, len * k - len * 0.13, 4.2, 0, M('tra'), 5); bm.rotation.z = Math.PI / 2; if (sail) { const s = new T.Mesh(new T.PlaneGeometry(len * 0.26, mast * 0.6), M('segel')); s.position.set(len * k - len * 0.13, 4.6 + mast * 0.3, 0); q.add(s); } else { const s = cyl(q, 0.35, 0.35, len * 0.26, len * k - len * 0.13, 4.5, 0, M('segel'), 6); s.rotation.z = Math.PI / 2; } }); } return q; };
        for (let i = 0; i < 9; i++) { const [e, n] = along(40 + i * 48, (i % 2 ? 7.5 : -7.5)); boat(e, n, ang, 20 + (i % 3) * 5, 17 + (i % 3) * 3, M(['svart', 'gron', 'tra', 'bla'][i % 4])); }
        // Fartyg i hamnen
        const ship = (e, n, ry, len, hull, name) => { const q = at(e, n, ry); const b = box(q, len, 7, len * 0.14, 0, 0, 0, hull); void b; const bow = pyr(q, 0.1, 7, len * 0.14, len / 2, 0, 0, hull, 0); bow.scale.x = 40; box(q, len * 0.98, 0.6, len * 0.145, 0, 6.6, 0, M('krita')); ubox(q, len * 0.36, 8, len * 0.11, -len * 0.05, 7, 0, M('vit')); box(q, len * 0.1, 3, len * 0.12, len * 0.1, 15, 0, M('vit')); cyl(q, len * 0.028, len * 0.03, 9, -len * 0.08, 15, 0, M('rod'), 12); cyl(q, len * 0.029, len * 0.029, 2, -len * 0.08, 22, 0, M('svart'), 12); [0.34, -0.36].forEach(k => cyl(q, 0.25, 0.4, 20, len * k, 7, 0, M('gul'), 6)); S.add({ t: 'box', x: e, z: -n, w: len / 2, d: len * 0.08, rot: ry, y: 24, kind: 'tak', name: name || 'ett fartyg' }); };
        ship(1760, 610, 1.35, 118, M('svart')); ship(1900, 990, 1.2, 96, M('rodsten')); ship(2140, 1500, 1.0, 140, M('svart')); ship(330, -560, 0.72, 70, M('gron'));
        for (let i = 0; i < 9; i++) boat(1450 + r() * 700, 100 + i * 170 + r() * 60, r() * 3, 9 + r() * 5, 10, M(['vit', 'rod', 'bla'][i % 3]), true);
        // Knippelsbro: två runda koppartorn
        { const e = 1105, n = -140, ry = -1.05, q = at(e, n, ry); box(q, 150, 2.2, 18, 0, 5, 0, M('jarn')); [-22, 22].forEach(x => { box(q, 15, 6, 24, x, 0, 0, M('stenmork')); const sx = x, sz = x > 0 ? 11 : -11; cyl(q, 3.2, 3.6, 20, sx, 5, sz, M('koppar'), 14); cyl(q, 4.2, 3.4, 3, sx, 25, sz, M('kopparmork'), 14); cyl(q, 0.3, 4.2, 2, sx, 28, sz, M('koppar'), 14); const c = Math.cos(ry), s = Math.sin(ry); S.add({ t: 'cyl', x: e + sx * c + sz * s, z: -n - sx * s + sz * c, r: 4.6, y: 30, kind: 'torn', name: 'Knippelsbros torn' }); }); }
        { const q = at(430, -480, 0.95); box(q, 170, 2.4, 20, 0, 6, 0, M('jarn')); [-40, 0, 40].forEach(x => box(q, 9, 7, 22, x, 0, 0, M('stenmork'))); }
        // Varvskranar på andra sidan hamnen
        [[2260, 830], [2300, 1010], [2420, 1180]].forEach(([e, n], i) => { const q = at(e, n, 0.4 + i * 0.5); [[-6, -6], [6, -6], [-6, 6], [6, 6]].forEach(([x, z]) => box(q, 1.2, 42, 1.2, x, 0, z, M('gul'))); [12, 27, 41].forEach(y => box(q, 13.6, 1, 13.6, 0, y, 0, M('gul'))); box(q, 74, 2.4, 3, 14, 45, 0, M('gul')); box(q, 9, 7, 8, -12, 42, 0, M('rod')); box(q, 0.4, 22, 0.4, 42, 23, 0, M('svart')); S.add({ t: 'cyl', x: e, z: -n, r: 9, y: 50, kind: 'torn', name: 'varvskranen' }); });
        // Tivoli: pariserhjul, berg-och-dalbana, kupoler
        const tv = at(-125, -235, 0.35); [[-70, 30, 14, 0xf0e4c0], [40, -40, 11, 0xe8c0b0], [80, 34, 9, 0xc8dcd0]].forEach(([x, z, s]) => { cyl(tv, s, s, 8, x, 0, z, M('krita'), 12); lathe(tv, [[s * 1.1, 0], [s * 0.9, s * 0.4], [s * 0.3, s * 0.8], [0.3, s * 1.2], [0.05, s * 1.7]], x, 8, z, M('kopparmork'), 12); });
        for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, x = 10 + Math.cos(a) * 52, z = 48 + Math.sin(a) * 20, h = 7 + Math.sin(a * 3) * 5 + Math.sin(a * 5) * 2; box(tv, 0.5, h, 0.5, x, 0, z, M('krita')); const x2 = 10 + Math.cos(a + 0.16) * 52, z2 = 48 + Math.sin(a + 0.16) * 20, h2 = 7 + Math.sin((a + 0.16) * 3) * 5 + Math.sin((a + 0.16) * 5) * 2, b = box(tv, Math.hypot(x2 - x, z2 - z) + 0.6, 0.6, 2.4, (x + x2) / 2, (h + h2) / 2, (z + z2) / 2, M('rod')); b.rotation.set(0, -Math.atan2(z2 - z, x2 - x), 0); b.rotateZ(Math.atan2(h2 - h, Math.hypot(x2 - x, z2 - z))); }
        const wheel = new T.Group(); wheel.userData.live = true; for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI, s = box(wheel, 0.4, 13, 0.4, 0, 0, 0, M('krita')); s.position.set(Math.cos(a) * 6.5, Math.sin(a) * 6.5, 0); s.rotation.z = a - Math.PI / 2; ball(wheel, 1.2, Math.cos(a) * 13, Math.sin(a) * 13, 0, M(['rod', 'gul', 'bla'][i % 3]), 1, 8); } const rim = new T.Mesh(new T.TorusGeometry(13, 0.35, 5, 36), M('krita')); wheel.add(rim); wheel.position.set(-28, 16, -44); tv.add(wheel); [-3, 3].forEach(z => { const l = box(tv, 0.7, 17, 0.7, -28, 0, -44 + z, M('jarn')); void l; }); live.wheel = wheel;
        S.add({ t: 'cyl', x: -125 + (-28) * Math.cos(0.35) + (-44) * Math.sin(0.35), z: 235 + 28 * Math.sin(0.35) + (-44) * Math.cos(0.35), r: 13, y: 30, kind: 'torn', name: 'pariserhjulet i Tivoli' });
        // Hovedbanegården med tak och ett ånglok
        { const q = at(-470, -260, 0.35); ubox(q, 130, 12, 36, 0, 0, 0, M('tegel')); prism(q, 130, 11, 38, 0, 12, 0, M('skiffer')); [-52, 52].forEach(x => { ubox(q, 10, 24, 10, x, 0, 18, M('tegel')); pyr(q, 11, 9, 11, x, 24, 18, M('kopparmork')); }); S.add({ t: 'box', x: -470, z: 260, w: 66, d: 19, rot: 0.35, y: 23, kind: 'tak', name: 'järnvägsstationens tak' }); for (let i = 0; i < 5; i++) box(q, 3, 4, 90, -28 + i * 14, 0.4, 70, i % 2 ? M('tegelmork') : M('gron')); }
        // Kastellet: stjärnformad vall med röda längor
        { const q = at(1545, 1770, 0.2), s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 5 * Math.PI, R = i % 2 ? 105 : 165; if (i) s.lineTo(Math.cos(a) * R, Math.sin(a) * R); else s.moveTo(R, 0); } s.closePath(); const v = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 6, bevelEnabled: true, bevelThickness: 3, bevelSize: 9, bevelSegments: 2 }), M('gras')); v.rotation.x = -Math.PI / 2; q.add(v); for (let i = 0; i < 6; i++) { ubox(q, 70, 7, 10, 0, 8, -50 + i * 20, M('tegel')); prism(q, 70, 5, 11, 0, 15, -50 + i * 20, M('tegeltak')); } cyl(q, 3, 5, 14, -80, 9, 60, M('krita'), 10); [0, 1].forEach(i => { const w = box(q, 24, 0.4, 1.6, -80, 21, 55.4, M('tra')); w.rotation.z = 0.5 + i * Math.PI / 2; }); }
        room.add(merge(g));
        // Spårvagnar som rullar
        live.trams = [[[-300, 40], [0, 165], [230, 350]], [[985, 600], [985, 460], [760, 250]], [[-700, -160], [-300, 40]], [[1050, 700], [1060, 1300]]].map((path, i) => { const t = new T.Group(); ubox(t, 14, 3.2, 2.6, 0, 0.6, 0, M('gul')); box(t, 14.1, 0.9, 2.7, 0, 0.5, 0, M('krita')); box(t, 13, 0.5, 2.2, 0, 3.8, 0, M('krita')); const m = merge(t); room.add(m); return { m, path, k: i * 0.23 }; });
        // Människor på taken och torgen syns inte härifrån, men duvorna gör det
        const dg = new T.BufferGeometry(), dp = new Float32Array(60 * 3); for (let i = 0; i < 60; i++) { dp[i * 3] = (r() - 0.5) * 60; dp[i * 3 + 1] = 20 + r() * 22; dp[i * 3 + 2] = (r() - 0.5) * 50; } dg.setAttribute('position', new T.BufferAttribute(dp, 3)); live.birds = [[0, 130], [1000, 520], [1440, 930], [660, -80]].map(([e, n]) => { const p = new T.Points(dg, new T.PointsMaterial({ color: 0x4a4a54, size: 2.0, map: G.birdTex(), transparent: true, depthWrite: false })); p.position.set(e, 0, -n); p.userData.noContact = true; room.add(p); return p; });
    }

    function polyBand(list) { const L = [], R = []; list.forEach((p, i) => { const a = list[Math.max(0, i - 1)], b = list[Math.min(list.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), w = p[2] / 2; L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]); }); return L.concat(R.reverse()); }

    function buildCity(scene, R) {
        const room = R.roomGroup, S = new Solids(80), live = scene.live = {};
        room.add(new T.HemisphereLight(0xcfdcf2, 0x6a5a4a, 0.72));
        scene.sun = G.sunLight(room, SUN, 0xffd2a0, 1.75, 460);
        const fill = new T.DirectionalLight(0x9ab4e0, 0.28); fill.position.set(-0.7, 0.5, 0.4); room.add(fill);
        room.add(G.sky({ sun: SUN, seed: 11, stops: [[1, '#3568b0'], [0.5, '#5f94d0'], [0.24, '#93b9de'], [0.1, '#cdd4d8'], [0.04, '#ecdcc2'], [0.0, '#f0d9b8'], [-0.05, '#d8cbb8'], [-1, '#8a90a0']], glow: 'rgba(255,226,170,A)', cloudLit: 'rgba(255,238,214,A)', cloudShade: 'rgba(176,176,204,A)' }));
        scene.disc = G.sunDisc(SUN, 0xffe0a8, 560); room.add(scene.disc);
        // mark
        const flat = (w, h, m, x, z, y, ry) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.rotation.x = -Math.PI / 2; const g = new T.Group(); g.add(p); g.position.set(x, y, z); if (ry) g.rotation.y = ry; p.receiveShadow = true; g.userData.noContact = true; room.add(g); return p; };
        const lay = (m, k) => { m.polygonOffset = true; m.polygonOffsetFactor = -k; m.polygonOffsetUnits = -k * 4; return m; };
        const asf = G.tex('gata', 256, 256, (g, w, h) => { const r = rng(3); g.fillStyle = '#a39c92'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const v = 90 + r() * 110; g.fillStyle = 'rgba(' + v + ',' + (v - 4) + ',' + (v - 10) + ',0.35)'; g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); } }).clone(); asf.needsUpdate = true; asf.repeat.set(420, 420);
        flat(9000, 9000, new T.MeshStandardMaterial({ map: asf, color: 0xb8b0a4, roughness: 0.96 }), 650, -350, 0);
        const grass = G.tex('gras', 256, 256, (g, w, h) => { const r = rng(6); g.fillStyle = '#7c8c5c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { g.fillStyle = 'hsla(' + (76 + r() * 34) + ',' + (18 + r() * 16) + '%,' + (36 + r() * 20) + '%,0.4)'; g.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 5); } });
        PARKER.forEach(([e, n, w, d, ry]) => { const t = grass.clone(); t.needsUpdate = true; t.repeat.set(w / 16, d / 16); flat(w * 2, d * 2, lay(new T.MeshStandardMaterial({ map: t, roughness: 0.98 }), 1), e, -n, 0.12, ry); const path = M('sten'); flat(w * 1.9, 4, lay(path, 2), e, -n, 0.2, ry); flat(4, d * 1.9, path, e, -n, 0.22, ry); });
        TORG.forEach(([e, n, w, d, ry, kind]) => { const t = G.tex('torg_' + kind, 256, 256, (g, cw, ch) => { const r = rng(8), a = kind === 'slot' ? '#b9b2a6' : '#c2b49c'; g.fillStyle = a; g.fillRect(0, 0, cw, ch); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = r() < 0.5 ? 0 : 255; g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + r() * 0.13 + ')'; g.fillRect(x * 8 + (y % 2) * 4, y * 8, 7, 7); } g.strokeStyle = 'rgba(255,250,235,0.55)'; g.lineWidth = 5; g.strokeRect(10, 10, cw - 20, ch - 20); if (kind !== 'plads') { g.beginPath(); g.arc(cw / 2, ch / 2, cw * 0.32, 0, 7); g.stroke(); } }); flat(w * 2, d * 2, lay(new T.MeshStandardMaterial({ map: t, roughness: 0.92 }), 2), e, -n, 0.24, ry); });
        // vatten med stenkaj
        const wm = scene.water = G.waterMat({ sun: SUN, deep: 0x1d3a44, horizon: 0xe6cfae, sky: 0x6f97c4, sunColor: 0xffd090, glitter: 5, fog: 0xe2d2bc, fogDensity: 0.00042 }); wm.polygonOffset = true; wm.polygonOffsetFactor = -3; wm.polygonOffsetUnits = -12;
        const quay = new T.Group();
        [HAMN].concat(KANALER, SJOAR).forEach(list => { const pts = polyBand(list), sh = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))), m = new T.Mesh(new T.ShapeGeometry(sh), wm); m.rotation.x = -Math.PI / 2; m.position.y = 0.4; m.userData.noContact = true; room.add(m); for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 2 || l > 1400) continue; const q = box(quay, l, 1.3, 1.6, (a[0] + b[0]) / 2, 0, -(a[1] + b[1]) / 2, M('stenmork')); q.rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]); } });
        room.add(merge(quay, { cast: false }));
        const sea = new T.Mesh(new T.PlaneGeometry(6000, 9000), wm); sea.rotation.x = -Math.PI / 2; sea.position.set(5900, 0.5, -1500); sea.userData.noContact = true; room.add(sea);

        landmarks(room, S); details(room, S, live);

        // Kvarteren: rutnät per stadsdel, med hål för allt som redan står där
        const city = new City({ seed: 5 }), spots = [];
        SIGHTS.forEach(s => spots.push([s.at[0], s.at[1], { hotel: 58, raadhus: 82, frue: 62, rundetaarn: 62, nikolaj: 50, borgen: 95, borsen: 78, frelser: 62, nyhavn: 0, marmor: 46 }[s.id]]));
        [[-12, 440, 34], [470, 330, 36], [905, 90, 36], [1180, 1330, 36], [-870, -430, 38], [1690, -640, 38], [250, 905, 38], [-470, -260, 92], [-330, -560, 46], [1442, 934, 92], [660, 120, 78], [640, -110, 60]].forEach(p => spots.push(p));
        const nyA = [1085, 478, 104], nyB = [1660, 372, 104];
        const free = (e, n, rad) => polyDist(e, n, HAMN) > rad + 14 && KANALER.every(k => polyDist(e, n, k) > rad + 7) && SJOAR.every(k => polyDist(e, n, k) > rad + 16) && seg(e, n, nyA, nyB)[0] > 48 + rad && spots.every(([x, y, r]) => Math.hypot(e - x, n - y) > r + rad * 0.8) && PARKER.concat(TORG).every(([x, y, w, d, ry]) => { const c = Math.cos(ry), s = Math.sin(ry), dx = e - x, dy = n - y, lx = dx * c + dy * s, ly = -dx * s + dy * c; return Math.abs(lx) > w + rad * 0.85 || Math.abs(ly) > d + rad * 0.85; }) && e < 2050 + (n > 900 ? 0 : 500);
        const rd = (e, n) => { let m = 1e9; for (let i = 0; i < ROUTE.length - 1; i++) m = Math.min(m, seg(e, n, ROUTE[i], ROUTE[i + 1])[0]); return m; };
        const placed = new Map(), key = (a, b) => Math.floor(a / 60) + ',' + Math.floor(b / 60);
        const clear = (e, n, rad) => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const a = placed.get((Math.floor(e / 60) + i) + ',' + (Math.floor(n / 60) + j)); if (a) for (const q of a) if (Math.hypot(q[0] - e, q[1] - n) < q[2] + rad + 6) return false; } return true; };
        const zon = (cx, cy, half, rot, bw, bd, street, test, h) => {
            const c = Math.cos(rot), s = Math.sin(rot), r = city.r;
            for (let i = -Math.ceil(half / (bw + street)); i <= half / (bw + street); i++) for (let j = -Math.ceil(half / (bd + street)); j <= half / (bd + street); j++) {
                const lx = i * (bw + street), ly = j * (bd + street) , e = cx + lx * c - ly * s, n = cy + lx * s + ly * c; if (!test(e, n)) continue;
                let w = bw * (0.86 + r() * 0.2), d = bd * (0.86 + r() * 0.2); const near = rd(e, n) < 430;
                for (const f of [1, 0.62, 0.4]) { const ww = w * f, dd = d * f, rad = Math.min(ww, dd) * 0.5 + Math.abs(ww - dd) * 0.22; if (ww < 14 || dd < 12) break; if (!free(e, n, rad) || !clear(e, n, rad)) continue; city.kvarter(e, -n, ww, dd, rot, { h: h + (r() - 0.5) * 3, detail: near ? 1 : 0 }); const kk = key(e, n); if (!placed.get(kk)) placed.set(kk, []); placed.get(kk).push([e, n, rad]); break; }
            }
        };
        const west = (e, n) => polyDist(e, n, SJOAR[0]) < 0 ; void west;
        const inner = (e, n) => e > -230 && e < 1080 && n > -260 && n < 960 && n < 900 + (e - 200) * 0.25;
        zon(420, 330, 900, 0.46, 58, 46, 11, inner, 16.5);
        zon(1290, 980, 900, -0.405, 74, 56, 15, (e, n) => e > 900 && n > 560 && n < 1560 && e < 1800, 16.5);
        zon(1420, -330, 700, 0.5, 66, 48, 12, (e, n) => polyDist(e, n, HAMN) > 0 && e > 950 && n < 80 && e < 1900 && n > -760, 14.5);
        zon(-900, -380, 1300, 0.35, 92, 60, 16, (e, n) => e < -230 && n < 480 && n > -1500, 18.5);
        zon(-700, 1300, 1700, 0.62, 100, 62, 18, (e, n) => (e < 420 && n > 480 && n < 2700), 17.5);
        zon(900, 1900, 1400, 0.1, 100, 66, 18, (e, n) => e > 380 && e < 1500 && n > 1300, 17);
        zon(1500, -1300, 1500, 0.2, 104, 64, 20, (e, n) => polyDist(e, n, HAMN) > 0 && n < -700 && e > 150, 12);
        const solids = city.solids; solids.forEach(o => S.add(o));
        city.meshes({}).forEach(m => room.add(m));
        // Träd: parker, alléer, torg
        const tr = [], r = rng(77); PARKER.forEach(([e, n, w, d, ry], i) => { const c = Math.cos(ry), s = Math.sin(ry), cnt = Math.round(w * d / (i === 0 ? 260 : 170)); for (let k = 0; k < cnt; k++) { const x = (r() - 0.5) * 2 * w, y = (r() - 0.5) * 2 * d; if (Math.abs(x) < 6 || Math.abs(y) < 6) continue; const ee = e + x * c - y * s, nn = n + x * s + y * c; if (!spots.every(([a, b, q]) => Math.hypot(ee - a, nn - b) > q * 0.7) || Math.hypot(ee - 520, nn - 1120) < 40 || (i === 4 && Math.hypot(ee - e, nn - n) < 190)) continue; if (i === 0 && Math.hypot(x, y) < 70) continue; tr.push([ee, -nn, 9 + r() * 8]); } });
        for (let i = 0; i < 20; i++) { const a = i / 10 * Math.PI; tr.push([985 + Math.cos(a) * 34, -(520 + Math.sin(a) * 34), 9]); }
        SJOAR.forEach(list => polyBand(list).forEach((p, i, all) => { const q = all[(i + 1) % all.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > 900) return; for (let k = 0; k < l / 17; k++) { const f = k * 17 / l; tr.push([p[0] + (q[0] - p[0]) * f + (r() - 0.5) * 5, -(p[1] + (q[1] - p[1]) * f) + (r() - 0.5) * 5, 8 + r() * 4]); } }));
        room.add(G.forest(tr, [0x4a6636, 0x56723a, 0x6c7a38, 0x96803a, 0x40603a, 0x74803e]));
        // morgondis i gatorna och rök ur skorstenarna
        scene.mist = []; for (let i = 0; i < 16; i++) { const p = K.puff(0xfff0dc, 200 + r() * 180, 0.12); p.position.set(-1000 + r() * 3200, 16 + r() * 16, -(-900 + r() * 2300)); room.add(p); scene.mist.push(p); }
        scene.smoke = G.puffPool(room, 46, 0xe8ddd4); scene.stacks = [[-1180, -520, 63], [-560, -640, 71], [-20, -640, 59], [1830, -160, 61], [1500, -760, 59], [-420, -190, 6]].map(([e, n, y]) => new T.Vector3(e, y, -n));
        return S;
    }

    // ------------------------------------------------------------------
    // Scenen
    // ------------------------------------------------------------------
    const PO = (e, n, y) => new T.Vector3(e, y, -n);
    K.makeScene({
        id: 'scene5_flyg_kobenhavn', mode: 'cutscene', fog: [0xe2d2bc, 0.00042], ambience: 'garden',
        grade: { exposure: 1.32, bloom: 0.42, bloomThreshold: 0.92, vignette: 0.3, saturation: 0.94, contrast: 1.05, aberration: 0.001, shadowTint: [0.92, 0.98, 1.09], highTint: [1.08, 1.0, 0.9] },
        build(R, gs) {
            F.enter({ far: 9000 });
            const S = buildCity(this, R); this.solids = S;
            this.jet = G.flyJet(R.roomGroup);
            this.trail = G.puffPool(R.roomGroup, 60, 0xffffff); this.fxg = G.puffPool(R.roomGroup, 26, 0xffb060, true);
            this.seen = {}; this.phase = 'ankomst'; this.ph = 0; this.wp = 0;
            const me = this;
            F.begin({
                jet: this.jet, pos: [4700, 95, -900], yaw: -Math.PI / 2 - 0.12, speed: 78, base: 70, live: false, auto: true, ceil: 150, altMax: 200,
                ground: () => 0.4, solid: (x, y, z) => { if (y < 0.6) return { kind: polyDist(x, -z, HAMN) < 0 || x > 2900 ? 'vatten' : 'mark', name: 'marken' }; if (y > 112) return null; return S.hit(x, y, z); },
                center: [560, -350], get radius() { return me.phase === 'ankomst' ? 0 : 1750; },
                autoTarget: (s) => me.autoTarget(s), autoEbk: () => me.phase === 'knappen' && F.radioQuiet(),
                ebkHot: () => me.phase === 'knappen',
                onRewound: (s) => { s.autoWas = 0; },
                goalHead: 'LASSES RESLISTA', goal: () => me.phase === 'knappen' ? 'Håll in EBK. Det står RÖR EJ på den.' : me.phase === 'tur' ? (me.next ? 'Flyg förbi: ' + me.next.name : '') : '',
                count: () => me.phase === 'tur' ? [Object.keys(me.seen).length, SIGHTS.length] : null,
                failLine: (why, n) => {
                    if (n % 5 === 0) return 'Berättaren har gott om tid. Men det finns en knapp som heter LÅT CONNY FLYGA, och ingen här skulle säga ett ord om saken.';
                    const L = { 'Rådhustornet': 'Nej. Så gick det inte till. Hade de kört in i Rådhustornet hade det stått i tidningen, och klockan hade gått fel.', 'Rundetårn': 'Nej. Tsar Peter klarade Rundetårn till häst. Då ska vi också klara det. En gång till.', 'spiran med trappan': 'Nej. Den trappan har fyra varv, och ingen har någonsin tagit alla på en gång. Vi backar.', 'Børsens drakspira': 'Nej. Drake mot drake, det blev aldrig av. Vi tar om det.', 'Royal Hotel': 'Nej. Då hade det stått "rum med hål" i broschyren. Vi tar om det där.', 'pariserhjulet i Tivoli': 'Nej. Pariserhjulet snurrar än i dag. Alltså hände det där aldrig.' };
                    return L[why] || ['Nej, så gick det inte till. ' + why.charAt(0).toUpperCase() + why.slice(1) + ' står nämligen kvar. Vi tar om det.', 'Vänta. Det där minns ingen i Köpenhamn. Då hände det nog inte. Vi backar filmen.', 'Nej. Conny har senare förklarat att det aldrig hände. Vi tror honom.'][n % 3];
                },
                onScrape: (h) => { if (h.kind === 'tak' && !me.tak) { me.tak = 1; F.radio([['lasse', 'Det där var takpannor, Conny!'], ['conny', 'Dom satt lösa.']]); } else if (h.kind === 'vatten' && !me.vatt) { me.vatt = 1; F.radio([['conny', 'Va dä där Öresund?'], ['lasse', 'Det var hamnen. Upp!']]); } }
            });
            this.first = false;
        },
        onEnter(c) {
            const me = this; me.c = c;
            c.seq([
                ['berattare', 'Det tog två och en halv timme att hitta till Danmark. Lasse skyllde på Småland. Småland skyllde på ingen.'],
                ['conny', 'Lasse! Va ä dä där för en stad? Dä ä gröna torn överallt!'],
                ['lasse', 'Köpenhamn! Sidan trettioett i atlasen. Det finns en lista: "Sevärdheter för den vetgirige resenären". Tio stycken.'],
                ['conny', 'Då tar vi alla tio. Lågt å sakta, så vi ser. Håll i atlasen!']
            ], () => me.handover());
            return true;
        },
        update(dt, t) {
            const me = this, S = F.S, R = window.Renderer; if (!S) return;
            this.ph += dt; F.tickUi(dt);
            const run = !F.card;
            if (this.phase !== 'smallen' && run) F.step(dt);
            if (this.phase === 'ankomst' && !F.card) {            // filmkamera under samtalet
                S.freeCam = true; const p = S.pos, a = this.ph * 0.05, cut = this.ph < 9;
                if (cut) R.camera.position.set(p.x - 27 + this.ph * 0.5, p.y + 3, p.z + 17 - a * 14); else R.camera.position.set(p.x + 30, p.y + 6 + (this.ph - 9) * 0.25, p.z - 13);
                R.camera.up.set(0, 1, 0); R.camera.lookAt(p.x - (cut ? 0 : 60), p.y - (cut ? 0 : 1), p.z + (cut ? 0 : 6));
            }
            if (this.phase === 'tur') this.tour(S);
            if (this.phase === 'knappen') { F.marks = []; if (S.burner > 0.8) { this.hold = (this.hold || 0) + dt; } else this.hold = 0; if (this.hold > 0.9 && (F.radioQuiet() || this.ph > 24)) this.boom(); }
            if (this.phase === 'smallen') this.boomUpdate(dt);
            // omgivningen
            this.water.uniforms.uT.value = t; this.disc.userData.follow(R.camera); this.sun.userData.follow(this.phase === 'smallen' ? { x: 0, z: -150 } : S.pos, this.phase === 'smallen' ? { x: 0, z: 0 } : S.f);
            const L = this.live; L.wheel.rotation.z = t * 0.12; L.birds.forEach((b, i) => { b.rotation.y = t * 0.35 + i; b.position.y = Math.sin(t * 0.7 + i) * 4; });
            L.trams.forEach((q) => { q.k = (q.k + dt * 0.03) % 2; const k = q.k < 1 ? q.k : 2 - q.k, n = q.path.length - 1, i = Math.min(n - 1, Math.floor(k * n)), f = k * n - i, a = q.path[i], b = q.path[i + 1]; q.m.position.set(a[0] + (b[0] - a[0]) * f, 0, -(a[1] + (b[1] - a[1]) * f)); q.m.rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]); });
            this.smT = (this.smT || 0) - dt; if (this.smT < 0) { this.smT = 0.22; const p = this.stacks[Math.floor(Math.random() * this.stacks.length)]; this.smoke.emit(p, { life: 9, size: 4, grow: 26, alpha: 0.4, v: new T.Vector3(3, 4.5, -1.5) }); }
            this.smoke.update(dt); this.trail.update(dt); this.fxg.update(dt);
            if (S.mode === 'fly' && Math.abs(S.roll) > 0.75 && this.phase !== 'smallen') { this.tt = (this.tt || 0) - dt; if (this.tt < 0) { this.tt = 0.035; [-4.6, 4.6].forEach(x => { const p = new T.Vector3(x, 0, -3.6).applyMatrix4(this.jet.matrixWorld); this.trail.emit(p, { life: 0.8, size: 0.35, grow: 0.9, alpha: 0.4 }); }); } }
        }
    });

    // Scenfabriken kopierar bara standardmetoderna, så resten hängs på det registrerade objektet
    const me = window.Scenes.scene5_flyg_kobenhavn;
    me.handover = function () {
        const s = this, go = () => {
            s.phase = 'tur'; s.ph = 0; const S = F.S; S.freeCam = false; F._cam = null; S.live = true; S.auto = !!window.__FAST; S.grace = 1.5;
            S.pos.set(-1560, 78, 470); S.yaw = Math.atan2(1165, 526); S.pitch = 0; S.roll = 0; S.hist = []; s.wp = 0; F.say('DU HAR SPAKEN', 2);
        };
        F.showCard({ kicker: 'SPECIELL FÖRARINSTRUKTION J 35X · KAP 2', title: 'FLYGNING', button: 'TA SPAKEN', go,
            rows: [(V) => V.touch ? 'Dra med tummen var som helst: planet följer.' : 'Dra med musen eller använd pilarna.', 'Åt sidan: planet lutar, och då svänger det.', 'Uppåt: upp. Släpp, så rätar det upp sig.', 'BROMS = tvärare svängar. VY = cockpit.', 'Flyg nära sevärdheterna. Inte för nära.'] });
    };
    me.tour = function (S) {
        const nx = SIGHTS.find(q => !this.seen[q.id]); this.next = nx;
        if (!nx) { this.phase = 'knappen'; this.ph = 0; F.marks = []; F.radio([['conny', 'Alla tio! Nu ä dä bara en sak ja måste få veta, Lasse. Va händer om man håller den röda i botten?'], ['lasse', 'Det står RÖR EJ på den, Conny.'], ['conny', 'Dä står inte hur länge.']]); return; }
        // alla sevärdheter räknas, i vilken ordning man än tar dem
        SIGHTS.forEach(q => { if (this.seen[q.id]) return; const d = Math.hypot(S.pos.x - q.at[0], -S.pos.z - q.at[1]); if (d < (q === nx ? 175 : 150) && S.pos.y < 135) { this.seen[q.id] = 1; if (window.AudioEngine) window.AudioEngine.playSFX(q.id === 'raadhus' || q.id === 'frelser' ? 'kyrkklocka' : 'sevardhet'); F.say(q.name.toUpperCase(), 1.6); F.radio(q.lines); } });
        F.marks = [{ pos: PO(nx.at[0], nx.at[1], nx.top + 14), label: nx.name }];
        if (S.out && !this.outSaid) { this.outSaid = 1; F.radio([['lasse', 'Nu tar kartan slut, Conny. Sväng tillbaka mot tornen!']]); } if (!S.out) this.outSaid = 0;
        if (S.pos.y > 150 && !this.highSaid) { this.highSaid = 1; F.radio([['lasse', 'Lägre! Här uppe ser radarn på Kastrup oss!']]); }
    };
    me.autoTarget = function (S) {
        if (this.phase === 'ankomst') return new T.Vector3(1500, 120, 100);
        // hoppa in på rutten där man är, om Conny tar över mitt i
        const d = (i) => Math.hypot(S.pos.x - ROUTE[i][0], -S.pos.z - ROUTE[i][1]);
        if (!S.autoWas) { let best = 0, bd = 1e9; const from = this.phase === 'knappen' ? 27 : this.next ? Math.max(0, [2, 4, 6, 8, 11, 13, 15, 18, 24, 27][SIGHTS.indexOf(this.next)] - 2) : 0; for (let i = from; i < Math.min(ROUTE.length, from + 4); i++) if (d(i) < bd) { bd = d(i); best = i; } this.wp = best; }
        S.autoWas = 2;
        if (this.wp >= ROUTE.length) this.wp = 28;
        if (this.wp > 28 && this.next && this.phase === 'tur') this.wp = Math.max(0, [2, 4, 6, 8, 11, 13, 15, 18, 24, 27][SIGHTS.indexOf(this.next)] - 1);
        const p = ROUTE[this.wp], dx = p[0] - S.pos.x, dz = -p[1] - S.pos.z, ahead = dx * Math.sin(S.yaw) - dz * Math.cos(S.yaw);
        if (d(this.wp) < 75 || (ahead < 0 && d(this.wp) < 190)) { this.wp++; if (this.wp >= ROUTE.length) this.wp = 28; }
        const q = ROUTE[this.wp]; return PO(q[0], q[1], q[2]);
    };

    // Ljudbangen: nere på Rådhuspladsen, där en pølsevogn just har öppnat
    me.boom = function () {
        const s = this, R = window.Renderer, S = F.S; s.phase = 'smallen'; s.ph = 0; S.live = false; S.freeCam = true; F.marks = []; F.sound.stop(); if (window.VoiceEngine) window.VoiceEngine.stop(); F._radio = []; F._radioBusy = false; F.view = 'ute'; s.jet.userData.hideIn.forEach(m => { m.visible = true; });
        const room = R.roomGroup, c = new T.Group(); c.position.set(-6, 0.3, -122); c.rotation.y = 0.5;
        const w = new T.Group(); K.box(w, 2.6, 1.5, 1.3, 0, 1.25, 0, M('rod')); K.box(w, 2.9, 0.14, 1.7, 0, 2.95, 0, M('krita')); [-1.25, 1.25].forEach(x => K.box(w, 0.08, 1.1, 0.08, x, 2.4, 0.6, M('krita'))); K.sign(w, 'PØLSER', 1.9, 0.5, 0, 1.4, 0.67, { bg: '#f2ead8', fg: '#a8281c', border: false }); [-0.9, 0.9].forEach(x => { const q = K.cyl(w, 0.42, 0.42, 0.12, x, 0.42, 0.7, M('svart'), 16); q.rotation.x = Math.PI / 2; const q2 = K.cyl(w, 0.42, 0.42, 0.12, x, 0.42, -0.7, M('svart'), 16); q2.rotation.x = Math.PI / 2; });
        s.sausage = [0, 1, 2, 3, 4, 5].map(i => { const p = K.cyl(w, 0.05, 0.05, 0.42, -0.7 + i * 0.28, 2.06, 0.2, M('rod'), 8); p.rotation.x = 1.2; return p; });
        c.add(w); room.add(c); s.cart = c; s.cartIn = w;
        s.man = K.person(R, 'polsemand', { kind: 'teen', jacketColor: 0xf2efe6, shirtColor: 0xf2efe6, pantsColor: 0x3a4048, hairColor: 0x7a5a3a, hat: 'chef', beard: 'mustache', apron: true, heightScale: 1.0 }, -8.6, 0.3, -121.4, 0.7, 1.0);
        s.glassP = []; for (let i = 0; i < 90; i++) { const q = new T.Mesh(new T.CircleGeometry(0.1 + Math.random() * 0.2, 3), new T.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.85, side: T.DoubleSide })); q.visible = false; room.add(q); s.glassP.push({ m: q, v: new T.Vector3() }); }
        s.hit = false; R.camera.fov = 48; R.camera.updateProjectionMatrix();
        window.VoiceEngine.speak('berattare', 'Conny passerade ljudvallen på trettio meters höjd, rakt över Strøget. Det brukar man inte göra.');
    };
    me.boomUpdate = function (dt) {
        const s = this, R = window.Renderer, cam = R.camera, k = s.ph, A = window.AudioEngine;
        // planet kommer från sydväst, rakt över torget och in över Strøget
        const u = (k - 2.2) / 1.5, x = -900 + (u + 1) * 900, z = 60 - (u + 1) * 200; s.jet.position.set(x, 36, z); s.jet.up.set(0, 1, 0); s.jet.lookAt(x + 900, 36, z - 200); s.jet.userData.setBurner(true, 1.5);
        cam.up.set(0, 1, 0); const sh = s.hit ? Math.max(0, 1.4 - (k - s.hitT)) * 0.25 : 0;
        cam.position.set(-9.4 + (Math.random() - 0.5) * sh, 1.75 + (Math.random() - 0.5) * sh, -115.6); cam.lookAt(-6.4, 2.3 + Math.max(0, 1 - Math.abs(k - 2.2)) * 5, -122);
        if (!s.roar && k > 0.5) { s.roar = 1; if (A) A.playSFX('jet_roar'); }
        if (!s.hit && k > 2.45) { s.hit = true; s.hitT = k; F.flash = 0.5; if (A) { A.playSFX('sonic_boom'); A.playSFX('glass_break'); } s.glassP.forEach((g, i) => { g.m.visible = true; const side = i % 3; g.m.position.set(side === 0 ? -30 + Math.random() * 40 : -34 + Math.random() * 60, 6 + Math.random() * 14, -150 + Math.random() * 18); g.v.set((Math.random() - 0.5) * 5, Math.random() * 3, 6 + Math.random() * 9); }); for (let i = 0; i < 22; i++) s.trail.emit(new T.Vector3(-26 + Math.random() * 40, 0.8, -128 + Math.random() * 10), { life: 2.4, size: 2, grow: 7, alpha: 0.35, color: 0xd8c8b0, v: new T.Vector3(4, 1.4, 2) }); }
        if (s.hit) { const q = k - s.hitT, a = Math.min(1.5, q * q * 5); s.cartIn.rotation.x = 0; s.cartIn.rotation.z = -a; s.cartIn.position.set(a * 0.9, a * 0.25, 0); s.sausage.forEach((p, i) => { p.position.y = 2.06 + Math.max(-1.6, q * 4.4 - q * q * 5.5 - i * 0.1); p.position.x += dt * (i - 2.5) * 0.9; p.rotation.z += dt * 9; }); s.glassP.forEach(g => { if (g.m.position.y < 0.4) { g.m.position.y = 0.4; return; } g.v.y -= 9.8 * dt; g.m.position.addScaledVector(g.v, dt); g.m.rotation.x += dt * 8; g.m.rotation.y += dt * 5; }); if (s.man.pose === undefined) s.man.group.position.y = 0.3 + Math.max(0, 0.35 - Math.pow(q - 0.35, 2) * 3); }
        if (s.hit && !s.said && (k > 6.2 || (k > 4.5 && !window.GameState.subtitle.active))) {
            s.said = 1; const c = s.c;
            c.seq([['polsemand', 'Hvad i alverden...?! Mine pølser!'], ['berattare', 'Men för att förstå vad som egentligen gick sönder måste vi backa klockan tjugo minuter, till ett fönster på Amalienborg, där någon skötte sina morgonsysslor.']], () => { F.film = 1; c.sfx('spola'); setTimeout(() => { if (window.GameState.currentScene === 'scene5_flyg_kobenhavn') c.go('scene5_amalienborg'); }, window.__FAST ? 0 : 900); });
        }
        if (s.said) F.fade = Math.min(0.9, (F.fade || 0) + dt * 0.02);
    };
    if (window.VoiceEngine) window.VoiceEngine.profiles.polsemand = { name: 'PØLSEMANDEN', color: '#f0b8a0', lang: 'da-DK', pitch: 0.9, rate: 1.05, dialect: 'none' };
    window.FlygKobenhavn = { SIGHTS, ROUTE };
})();
