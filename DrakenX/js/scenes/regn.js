/**
 * ============================================================================
 * DRAKEN X — REGNET
 *
 * Verktyg för en regnig dag. Harpsund använder dem ute och inne.
 *
 *   wet(mesh, k)        blöt yta som speglar den mulna himlen
 *   rain(o)             regnstreck i tre djup, snedställda av vinden
 *   rings(o)            ringar efter droppar: på sjön, i pölar, i en eka
 *   splashes(areas, n)  små stänk där dropparna slår i marken
 *   puddle(...)         vattenpöl med oregelbunden kant
 *   drips(list)         dropp från takfot och stupränna, med ring där de landar
 *   pane(...)           droppar och rännilar på en fönsterruta
 *   clouds(), treeline(), mist(), smoke()
 *   update(dt, t)       ska anropas varje bildruta av scenen
 *
 * Allt är bara bild. Inga klickytor, flaggor eller repliker rörs härifrån.
 * ============================================================================
 */
window.Regn = (function () {
    'use strict';
    const T = THREE, K = window.SceneKit;

    /** Den mulna himlens spegelbild: ljust grått uppåt, mörk skogsrand runt om, gräs under. */
    function env(R) {
        if (!R || !R.renderer || !R.proceduralTextures || !T.PMREMGenerator) return null;
        if (R.proceduralTextures.regnEnv) return R.proceduralTextures.regnEnv;
        try {
            const sc = new T.Scene();
            const pl = (w, h, x, y, z, rx, ry, r, g, b) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(r, g, b), side: T.DoubleSide, fog: false })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); sc.add(m); };
            pl(60, 60, 0, 14, 0, Math.PI / 2, 0, 0.62, 0.68, 0.74);                    // molntäcket
            pl(24, 24, -6, 13.9, 6, Math.PI / 2, 0, 0.95, 0.98, 1.0);                  // en ljusare fläck där solen står bakom molnen
            pl(60, 60, 0, -1.2, 0, -Math.PI / 2, 0, 0.07, 0.11, 0.06);                 // gräset
            [[0, -30, 0], [0, 30, Math.PI], [-30, 0, Math.PI / 2], [30, 0, -Math.PI / 2]].forEach(([x, z, ry]) => { pl(60, 10, x, 9, z, 0, ry, 0.5, 0.56, 0.6); pl(60, 5, x, 1.6, z, 0, ry, 0.1, 0.14, 0.11); });
            const pm = new T.PMREMGenerator(R.renderer), tex = pm.fromScene(sc, 0.03, 0.1, 100).texture;
            pm.dispose(); sc.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
            R.proceduralTextures.regnEnv = tex;
            return tex;
        } catch (err) { console.warn('[Regnet] Ingen spegelbild:', err); return null; }
    }

    // Dukar som delas. (De laddas upp igen av sig själva efter ett scenbyte.)
    const _c = {};
    function shared(name, w, h, draw) { if (!_c[name]) _c[name] = K.canvasTexture(w, h, draw); return _c[name]; }
    const dotTex = () => shared('dot', 32, 32, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const cloudTex = () => { const t = shared('moln', 512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 170; i++) { const x = Math.random() * w, y = Math.random() * h, r = 24 + Math.random() * 70, dark = Math.random() < 0.55, gr = g.createRadialGradient(x, y, 0, x, y, r), c = dark ? '70,78,88' : '226,232,236'; gr.addColorStop(0, 'rgba(' + c + ',' + (0.16 + Math.random() * 0.16) + ')'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gr; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.setTransform(1, 0, 0, 0.45, dx, dy + y * 0.55); g.fillRect(x - r, y - r, r * 2, r * 2); } } g.setTransform(1, 0, 0, 1, 0, 0); }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
    const dropsTex = () => shared('droppar', 256, 256, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        for (let i = 0; i < 150; i++) {
            const x = Math.random() * w, y = Math.random() * h, r = 1.5 + Math.pow(Math.random(), 2.2) * 6.5;
            const gr = g.createRadialGradient(x, y + r * 0.2, r * 0.2, x, y, r); gr.addColorStop(0, 'rgba(210,225,235,0.10)'); gr.addColorStop(0.75, 'rgba(40,52,62,0.38)'); gr.addColorStop(1, 'rgba(40,52,62,0)');
            g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * 0.85, r, 0, 0, 7); g.fill();
            g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, Math.max(0.6, r * 0.22), 0, 7); g.fill();
        }
    });
    const rillTex = (seed) => { const t = shared('rann' + seed, 128, 512, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        for (let k = 0; k < 4; k++) {
            let x = 14 + k * 30 + Math.random() * 12; const y0 = Math.random() * h, len = 150 + Math.random() * 200;
            for (const dy of [-h, 0]) {
                g.lineCap = 'round';
                for (const [lw, col] of [[4, 'rgba(40,52,62,0.16)'], [1.6, 'rgba(240,246,250,0.5)']]) {
                    g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); let xx = x; g.moveTo(xx, y0 + dy);
                    for (let y = 0; y < len; y += 8) { xx = x + Math.sin(y * 0.05 + k * 2) * 3 + Math.sin(y * 0.013 + k) * 5; g.lineTo(xx, y0 + dy + y); } g.stroke();
                }
                const xe = x + Math.sin(len * 0.05 + k * 2) * 3 + Math.sin(len * 0.013 + k) * 5;
                g.fillStyle = 'rgba(40,52,62,0.4)'; g.beginPath(); g.ellipse(xe, y0 + dy + len, 4.5, 6, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(xe - 1.5, y0 + dy + len - 2, 1.5, 0, 7); g.fill();
            }
        }
    }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
    const rippleTex = () => { const t = shared('krus', 256, 256, (g, w, h) => {      // normalkarta: små vågkammar tvärs över
        g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 420; i++) {
            const x = Math.random() * w, y = Math.random() * h, rx = 10 + Math.random() * 30, ry = 2 + Math.random() * 4.5, a = 0.25 + Math.random() * 0.5;
            for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
                const gr = g.createLinearGradient(0, y + dy - ry, 0, y + dy + ry);
                gr.addColorStop(0, 'rgba(128,72,255,0)'); gr.addColorStop(0.3, 'rgba(128,76,255,' + a + ')'); gr.addColorStop(0.5, 'rgba(128,128,255,' + a + ')'); gr.addColorStop(0.7, 'rgba(128,180,255,' + a + ')'); gr.addColorStop(1, 'rgba(128,184,255,0)');
                g.fillStyle = gr; g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, 0, 0, 7); g.fill();
            }
        }
    }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
    const gustTex = () => { const t = shared('by', 256, 128, (g, w, h) => {              // kattfötter: mörkare stråk där vinden tar i
        g.clearRect(0, 0, w, h);
        for (let i = 0; i < 16; i++) { const x = Math.random() * w, y = Math.random() * h, rx = 30 + Math.random() * 60, ry = 4 + Math.random() * 9, light = Math.random() < 0.4, c = light ? '225,235,240' : '30,42,48'; for (const dx of [-w, 0, w]) { const gr = g.createRadialGradient(x + dx, y, 0, x + dx, y, rx); gr.addColorStop(0, 'rgba(' + c + ',' + (light ? 0.2 : 0.3) + ')'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gr; g.save(); g.translate(x + dx, y); g.scale(1, ry / rx); g.translate(-(x + dx), -y); g.fillRect(x + dx - rx, y - rx, rx * 2, rx * 2); g.restore(); } }
    }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
    const waveTex = (seed) => { const t = shared('vag' + seed, 512, 256, (g, w, h) => {     // korta ljusa och mörka vågstreck
        g.clearRect(0, 0, w, h);
        for (let i = 0; i < 520; i++) { const x = Math.random() * w, y = Math.random() * h, len = 8 + Math.random() * 34, light = Math.random() < 0.5; g.fillStyle = light ? 'rgba(226,236,240,' + (0.16 + Math.random() * 0.3) + ')' : 'rgba(34,48,56,' + (0.14 + Math.random() * 0.26) + ')'; for (const dx of [-w, 0, w]) { g.beginPath(); g.ellipse(x + dx, y, len / 2, 0.9 + Math.random() * 1.1, 0, 0, 7); g.fill(); } }
    }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
    const fallTex = () => { const t = shared('fall', 128, 256, (g, w, h) => {            // regnet utanför rutan
        g.clearRect(0, 0, w, h); g.lineCap = 'round';
        for (let i = 0; i < 46; i++) { const x = Math.random() * w, y = Math.random() * h, len = 26 + Math.random() * 44; g.strokeStyle = 'rgba(236,242,246,' + (0.18 + Math.random() * 0.3) + ')'; g.lineWidth = 0.8 + Math.random() * 0.8; for (const dy of [-h, 0, h]) { g.beginPath(); g.moveTo(x, y + dy); g.lineTo(x + len * 0.08, y + dy + len); g.stroke(); } }
    }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
    function treelineTex(seed) {
        return shared('skog' + seed, 1024, 128, (g, w, h) => {
            g.clearRect(0, 0, w, h); g.fillStyle = '#fff';
            let x = 0; while (x < w) {
                const spruce = Math.random() < 0.62, tw = spruce ? 14 + Math.random() * 12 : 26 + Math.random() * 30, th = (spruce ? 0.55 + Math.random() * 0.42 : 0.4 + Math.random() * 0.3) * h;
                g.beginPath();
                if (spruce) { g.moveTo(x + tw / 2, h - th); for (let i = 1; i <= 5; i++) { const y = h - th + th * i / 5, ww = tw / 2 * i / 5; g.lineTo(x + tw / 2 + ww, y); g.lineTo(x + tw / 2 + ww * 0.6, y); } g.lineTo(x + tw / 2, h); for (let i = 5; i >= 1; i--) { const y = h - th + th * i / 5, ww = tw / 2 * i / 5; g.lineTo(x + tw / 2 - ww * 0.6, y); g.lineTo(x + tw / 2 - ww, y); } }
                else { for (let i = 0; i < 5; i++) g.ellipse(x + tw * (0.25 + Math.random() * 0.5), h - th * (0.45 + Math.random() * 0.45), tw * 0.36, th * 0.36, 0, 0, 7); g.rect(x, h - th * 0.5, tw, th * 0.5); }
                g.fill(); x += tw * (0.55 + Math.random() * 0.3);
            }
            g.fillRect(0, h - 10, w, 10);
        });
    }

    function create(R, room) {
        const W = { env: env(R), items: [], t: 0 };
        const flat = (m) => { m.userData.noContact = true; m.raycast = () => {}; m.castShadow = false; return m; };
        const add = (m) => { room.add(flat(m)); return m; };

        /** Blöt yta: blankare, och med himlen i sig. */
        W.wet = (mesh, k = 0.6, rough = 0.4) => {
            if (!mesh) return mesh;
            const one = (m) => { if (!m || !m.isMeshStandardMaterial) return; if (W.env) { m.envMap = W.env; m.envMapIntensity = k; } m.roughness = Math.min(m.roughness, rough); m.needsUpdate = true; };
            mesh.traverse ? mesh.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(one); }) : one(mesh);
            return mesh;
        };

        /** Regnstreck i tre djup. area: [bredd, höjd, djup], center: [x, y, z]. */
        W.rain = (o = {}) => {
            const n = o.n || 520, area = o.area || [24, 9, 13], cen = o.center || [0, 4.5, -3], slant = o.slant === undefined ? 0.16 : o.slant;
            const layers = o.layers || [[0.5, 0.0, 0.42, 0.26, 0.2], [0.34, 0.42, 0.78, 0.4, 0.34], [0.16, 0.78, 1.0, 0.62, 0.5]];   // andel, z från, z till, längd, täckning
            let done = 0; const parts = [];
            layers.forEach(([share, z0, z1, len, op]) => {
                const m = Math.max(1, Math.round(n * share)), pos = new Float32Array(m * 6), col = new Float32Array(m * 6), seed = [];
                for (let i = 0; i < m; i++) { seed.push([(Math.random() - 0.5) * area[0], Math.random() * area[1], (z0 + Math.random() * (z1 - z0) - 0.5) * area[2], 10 + Math.random() * 6, len * (0.75 + Math.random() * 0.5)]); const b = 0.6 + Math.random() * 0.4; col.set([b, b, b, b * 0.25, b * 0.25, b * 0.25], i * 6); }
                const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
                const lines = new T.LineSegments(g, new T.LineBasicMaterial({ color: o.color || 0xdbe8f2, vertexColors: true, transparent: true, opacity: op * (o.opacity || 1), fog: false, depthWrite: false }));
                lines.frustumCulled = false; add(lines); parts.push({ g, pos, seed, m }); done += m;
            });
            const h = { on: true, step(dt) {
                parts.forEach(({ g, pos, seed, m }) => {
                    for (let i = 0; i < m; i++) {
                        const s = seed[i]; s[1] -= s[3] * dt; if (s[1] < 0) { s[1] += area[1]; s[0] = (Math.random() - 0.5) * area[0]; }
                        const x = cen[0] + s[0] + (area[1] - s[1]) * slant * 0.3, y = cen[1] - area[1] / 2 + s[1], z = cen[2] + s[2];
                        pos[i * 6] = x; pos[i * 6 + 1] = y; pos[i * 6 + 2] = z; pos[i * 6 + 3] = x - s[4] * slant; pos[i * 6 + 4] = y + s[4]; pos[i * 6 + 5] = z;
                    }
                    g.attributes.position.needsUpdate = true;
                });
            } };
            W.items.push((dt) => { if (h.on) h.step(dt); });
            return h;
        };

        /** Ringar efter droppar. spots: [{x, z, rx, rz, y}] (rektanglar/ellipser där ringarna får uppstå). */
        W.rings = (o) => {
            const n = o.n || 40, size = o.size || [0.5, 1.0], per = o.period || [1.4, 2.4], spots = o.spots, bright = o.bright === undefined ? 0.5 : o.bright, far = o.far || null;
            const geo = new T.RingGeometry(o.inner || 0.86, 1, o.seg || 20); geo.rotateX(-Math.PI / 2);
            const mesh = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide }), n);
            const total = spots.reduce((a, s) => a + s.rx * s.rz, 0), st = [], d = new T.Object3D(), c = new T.Color(), base = new T.Color(o.color || 0xdfeaf0);
            const place = (q) => { let pick = Math.random() * total, s = spots[0]; for (const sp of spots) { pick -= sp.rx * sp.rz; if (pick <= 0) { s = sp; break; } } let u, v; do { u = Math.random() * 2 - 1; v = Math.random() * 2 - 1; } while (s.round && u * u + v * v > 0.8); const ca = Math.cos(s.rot || 0), sa = Math.sin(s.rot || 0), lx = u * s.rx, lz = v * s.rz; q.x = s.x + lx * ca + lz * sa; q.z = s.z - lx * sa + lz * ca; q.y = s.y; q.max = (size[0] + Math.random() * (size[1] - size[0])) * (s.k || 1); q.host = s.host || null; };
            for (let i = 0; i < n; i++) { const q = { ph: Math.random(), p: per[0] + Math.random() * (per[1] - per[0]), last: 0 }; place(q); st.push(q); }
            mesh.frustumCulled = false; mesh.renderOrder = 3; add(mesh);
            const h = { on: true, mesh };
            W.items.push((dt, t) => {
                mesh.visible = h.on; if (!h.on) return;
                for (let i = 0; i < n; i++) {
                    const q = st[i], k = (t / q.p + q.ph) % 1; if (k < q.last) place(q); q.last = k;
                    let y = q.y, x = q.x, z = q.z; if (q.host) { y += q.host.position.y; }
                    const s = q.max * (0.12 + 0.88 * k); d.position.set(x, y, z); d.scale.set(s, 1, s); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix);
                    let a = bright * Math.pow(1 - k, 1.6) * Math.min(1, k * 12); if (far) a *= Math.max(0.25, 1 - Math.max(0, far[0] - z) / (far[0] - far[1]));
                    c.copy(base).multiplyScalar(a); mesh.setColorAt(i, c);
                }
                mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
            });
            return h;
        };

        /** Små stänk där dropparna slår ner. areas: [x0, x1, z0, z1, y]. */
        W.splashes = (areas, n = 70, o = {}) => {
            const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), st = [], total = areas.reduce((a, r) => a + (r[1] - r[0]) * (r[3] - r[2]), 0);
            const place = (q) => { let pick = Math.random() * total, r = areas[0]; for (const ar of areas) { pick -= (ar[1] - ar[0]) * (ar[3] - ar[2]); if (pick <= 0) { r = ar; break; } } q.x = r[0] + Math.random() * (r[1] - r[0]); q.z = r[2] + Math.random() * (r[3] - r[2]); q.y = r[4]; q.life = 0.12 + Math.random() * 0.12; q.age = -Math.random() * 0.5; };
            for (let i = 0; i < n; i++) { const q = {}; place(q); st.push(q); }
            const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
            const pts = new T.Points(g, new T.PointsMaterial({ map: dotTex(), size: o.size || 0.11, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, sizeAttenuation: true }));
            pts.frustumCulled = false; add(pts);
            W.items.push((dt) => {
                for (let i = 0; i < n; i++) {
                    const q = st[i]; q.age += dt; if (q.age > q.life) place(q);
                    const k = q.age < 0 ? 0 : q.age / q.life, b = q.age < 0 ? 0 : (o.bright || 0.55) * Math.sin(k * Math.PI);
                    pos[i * 3] = q.x; pos[i * 3 + 1] = q.y + 0.02 + k * 0.07; pos[i * 3 + 2] = q.z; col[i * 3] = b; col[i * 3 + 1] = b; col[i * 3 + 2] = b * 1.05;
                }
                g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true;
            });
            return pts;
        };

        /** Sjö: himlen speglas, små vågkammar vandrar mot land och vindbyar drar över ytan. */
        W.water = (mesh, o = {}) => {
            const m = mesh.material, n = rippleTex().clone(); n.needsUpdate = true; n.wrapS = n.wrapT = T.RepeatWrapping; n.repeat.set(o.rep ? o.rep[0] : 26, o.rep ? o.rep[1] : 13);
            m.normalMap = n; m.normalScale = new T.Vector2(o.scale || 0.35, o.scale || 0.35); if (W.env) { m.envMap = W.env; m.envMapIntensity = o.k || 1; } m.needsUpdate = true;
            let gust = null, gt = null;
            if (o.gust) { gt = gustTex().clone(); gt.needsUpdate = true; gt.wrapS = gt.wrapT = T.RepeatWrapping; gt.repeat.set(o.gust[2] || 2, o.gust[3] || 1); gust = new T.Mesh(new T.PlaneGeometry(o.gust[0], o.gust[1]), new T.MeshBasicMaterial({ map: gt, transparent: true, opacity: o.gustOpacity || 0.8, depthWrite: false, fog: true })); gust.rotation.x = -Math.PI / 2; gust.position.set(mesh.position.x, mesh.position.y + 0.012, o.gustZ === undefined ? mesh.position.z : o.gustZ); gust.renderOrder = 1; add(gust); }
            const waves = (o.waves || []).map(([w, d, z, rx, rz, op, v], i) => { const t = waveTex(i + 1).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, rz); const p = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, fog: true })); p.rotation.x = -Math.PI / 2; p.position.set(mesh.position.x, mesh.position.y + 0.006 + i * 0.003, z); p.renderOrder = 1; add(p); return [t, v]; });
            W.items.push((dt, t) => { n.offset.y -= dt * (o.speed || 0.05); n.offset.x += dt * (o.speed || 0.05) * 0.35; if (gt) gt.offset.x += dt * 0.012; waves.forEach(([wt, v], i) => { wt.offset.y -= dt * v; wt.offset.x = Math.sin(t * 0.13 + i * 2) * 0.03 + t * 0.004 * (i ? -1 : 1); }); });
            return gust;
        };

        /** Vattenpöl med oregelbunden kant. Returnerar ytan där ringar kan uppstå. */
        W.puddle = (x, z, rx, rz, rot = 0, o = {}) => {
            const sh = new T.Shape(), n = 14, ph = Math.random() * 9;
            for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r = 1 + 0.16 * Math.sin(a * 3 + ph) + 0.1 * Math.sin(a * 5 + ph * 2); const px = Math.cos(a) * rx * r, py = Math.sin(a) * rz * r; if (i === 0) sh.moveTo(px, py); else sh.lineTo(px, py); }
            const m = new T.MeshStandardMaterial({ color: o.color || 0x4e5a5e, roughness: 0.06, metalness: 0.55, transparent: true, opacity: o.opacity || 0.9 });
            if (W.env) { m.envMap = W.env; m.envMapIntensity = o.k || 1.15; }
            const p = new T.Mesh(new T.ShapeGeometry(sh, 4), m); p.rotation.x = -Math.PI / 2; p.rotation.z = rot; p.position.set(x, o.y || 0.018, z); p.receiveShadow = true; p.renderOrder = 2; add(p);
            return { x, z, rx: rx * 0.8, rz: rz * 0.8, rot, y: (o.y || 0.018) + 0.006, round: true, k: o.ring || 1 };
        };

        /** Dropp från takfot eller stupränna. list: [x, y0, z, y1, period?]. */
        W.drips = (list, o = {}) => {
            const n = list.length, geo = new T.SphereGeometry(o.r || 0.017, 6, 5), mesh = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: o.color || 0xe6f0f6, transparent: true, opacity: 0.85, fog: false }), n);
            const ring = new T.RingGeometry(0.8, 1, 14); ring.rotateX(-Math.PI / 2);
            const rm = new T.InstancedMesh(ring, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide }), n);
            const st = list.map(p => ({ x: p[0], y0: p[1], z: p[2], y1: p[3], p: p[4] || (0.7 + Math.random() * 1.1), ph: Math.random(), fall: Math.sqrt(2 * Math.max(0.05, p[1] - p[3]) / 9.8) })), d = new T.Object3D(), c = new T.Color();
            mesh.frustumCulled = false; rm.frustumCulled = false; rm.renderOrder = 3; add(mesh); add(rm);
            W.items.push((dt, t) => {
                for (let i = 0; i < n; i++) {
                    const q = st[i], cyc = q.p + q.fall, u = (t + q.ph * cyc) % cyc;
                    if (u < q.p) { const k = u / q.p; d.position.set(q.x, q.y0 - 0.012 * k, q.z); d.scale.set(0.4 + 0.6 * k, 0.4 + 0.9 * k, 0.4 + 0.6 * k); }
                    else { const tau = u - q.p; d.position.set(q.x, q.y0 - 4.9 * tau * tau, q.z); d.scale.set(0.8, 2.6, 0.8); }
                    d.updateMatrix(); mesh.setMatrixAt(i, d.matrix);
                    const k2 = Math.min(1, u / 0.45), s = (o.ring || 0.16) * (0.2 + 0.8 * k2); d.position.set(q.x, q.y1 + 0.012, q.z); d.scale.set(s, 1, s); d.updateMatrix(); rm.setMatrixAt(i, d.matrix);
                    c.setScalar((o.bright || 0.55) * (1 - k2)); rm.setColorAt(i, c);
                }
                mesh.instanceMatrix.needsUpdate = true; rm.instanceMatrix.needsUpdate = true; if (rm.instanceColor) rm.instanceColor.needsUpdate = true;
            });
            return { mesh, rings: rm, show(v) { mesh.visible = rm.visible = !!v; } };
        };

        /** Droppar och rännilar på en fönsterruta. Läggs strax framför glaset. */
        W.pane = (parent, w, h, x, y, z, o = {}) => {
            const g = new T.Group(), mk = (map, op, rep) => { const t = map.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, fog: false })); flat(m); g.add(m); return t; };
            const k = o.opacity || 1, rw = Math.max(1, Math.round(w / 0.55)), rh = Math.max(1, Math.round(h / 0.55));
            mk(dropsTex(), 0.85 * k, [rw, rh]);
            const r1 = mk(rillTex(1), 0.8 * k, [Math.max(1, w / 0.6), h / 2.2]), r2 = mk(rillTex(2), 0.6 * k, [Math.max(1, w / 0.8), h / 2.9]);
            r2.offset.x = 0.37; g.children[1].position.z = 0.002; g.children[2].position.z = 0.004;
            const fall = o.fall ? mk(fallTex(), 0.9, [Math.max(1, w / 0.9), h / 1.6]) : null; if (fall) g.children[3].position.z = -0.03;
            g.position.set(x, y, z); if (o.ry) g.rotation.y = o.ry; g.userData.noContact = true; (parent || room).add(g);
            W.items.push((dt) => { r1.offset.y += dt * (o.speed || 0.045); r2.offset.y += dt * (o.speed || 0.045) * 1.9; if (fall) fall.offset.y += dt * 1.5; });
            return g;
        };

        /** Molntäcke som driver. */
        W.clouds = (o = {}) => {
            const t = cloudTex().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.rep || 3, o.rep || 3);
            const m = new T.Mesh(new T.PlaneGeometry(420, 260), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: o.opacity || 0.75, depthWrite: false, fog: false, side: T.DoubleSide }));
            m.rotation.x = Math.PI / 2; m.position.set(0, o.y || 30, o.z || -70); m.renderOrder = -5; add(m);
            W.items.push((dt) => { t.offset.x += dt * (o.speed || 0.004); t.offset.y += dt * (o.speed || 0.004) * 0.3; });
            return m;
        };

        /** Skogsrand i diset. */
        W.treeline = (z, y, w, h, color, seed = 1, o = {}) => {
            const t = treelineTex(seed).clone(); t.needsUpdate = true; t.wrapS = T.RepeatWrapping; t.repeat.set(o.rep || 1, 1); t.offset.x = (seed * 0.37) % 1;
            const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, color, transparent: true, alphaTest: 0.5, fog: false }));
            m.position.set(o.x || 0, y + h / 2, z); add(m);
            if (o.mirror) {     // spegelbilden i sjön
                const t2 = t.clone(); t2.needsUpdate = true; t2.repeat.set(o.rep || 1, -1); t2.offset.y = 1;
                const r = new T.Mesh(new T.PlaneGeometry(w, h * o.mirror), new T.MeshBasicMaterial({ map: t2, color, transparent: true, opacity: o.mirrorOpacity || 0.4, depthWrite: false, fog: false }));
                r.rotation.x = -Math.PI / 2; r.position.set(o.x || 0, o.waterY === undefined ? -0.1 : o.waterY, z + h * o.mirror / 2 + 0.2); r.renderOrder = 1; add(r);
            }
            return m;
        };

        /** Dimslöjor. list: [x, y, z, storlek, täckning, fart]. */
        W.mist = (list, color = 0xc8d2d6) => {
            const sprites = list.map(([x, y, z, s, a, v]) => { const p = K.puff(color, s, a); p.scale.set(s, s * 0.3, 1); p.position.set(x, y, z); p.userData.x0 = x; p.userData.v = v || 0.1; p.userData.a = a; add(p); return p; });
            W.items.push((dt, t) => sprites.forEach((p, i) => { p.position.x = p.userData.x0 + Math.sin(t * 0.05 * p.userData.v * 10 + i * 1.7) * 2.2; p.material.opacity = p.userData.a * (0.75 + 0.25 * Math.sin(t * 0.21 + i * 2.1)); }));
            return sprites;
        };

        /** Rök som stiger och driver med vinden. ceil: tak som röken följer i stället för att gå igenom. */
        W.smoke = (x, y, z, o = {}) => {
            const n = o.n || 9, life = o.life || 3.6, puffs = [];
            for (let i = 0; i < n; i++) { const p = K.puff(o.color || 0xe6e6e2, 0.3, 0); add(p); puffs.push(p); }
            const h = { on: false, x, y, z };
            W.items.push((dt, t) => puffs.forEach((p, i) => {
                if (!h.on) { p.material.opacity = 0; return; }
                const k = (t / life + i / n) % 1, u = k * life, rise = (o.rise || 0.42) * u * (1 - 0.3 * k);
                let py = h.y + rise, px = h.x + (o.wind || 0.3) * u * u * 0.28 + Math.sin(t * 1.3 + i * 2.1 + u * 1.6) * 0.05 * (0.4 + u);
                if (o.ceil !== undefined && py > o.ceil) { px += (py - o.ceil) * 1.4; py = o.ceil - 0.03 * Math.sin(u * 3 + i); }
                p.position.set(px, py, h.z + Math.cos(t * 0.9 + i * 1.3) * 0.04 * u);
                p.material.opacity = (o.opacity || 0.34) * Math.min(1, k * 7) * Math.pow(1 - k, 1.3);
                const s = (o.size || 0.1) + u * (o.grow || 0.14); p.scale.set(s, s * 0.9, 1);
            }));
            return h;
        };

        W.update = (dt, t) => { W.t = t; for (const f of W.items) f(dt, t); };
        return W;
    }

    return { create, env };
})();
