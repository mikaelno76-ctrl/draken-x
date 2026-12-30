/**
 * ============================================================================
 * DRAKEN X — NATTGATAN
 *
 * Linköping klockan tre på natten, strax efter regn. Det här är verktygen som
 * gör gatan blöt och levande, och som de tre nattscenerna utomhus delar på:
 *
 *   wet(mesh)        blank, våt beläggning som speglar natten
 *   reflect(...)     gatlyktans eller neonskyltens spegling, utdragen mot betraktaren
 *   pool(...)        rund ljuspöl under en lampa
 *   puddle(...)      vattenpöl som blänker till i lyktskenet
 *   lamp(...)        glorian runt lyktan, skenet i den fuktiga luften, nattfjärilarna
 *   chrome(car)      krom som speglar gatan, lack som blänker
 *   detail(car, nr)  grill, strålkastarringar, dörrhandtag, lister och nummerskylt
 *   headlights(car)  strålkastare med ljuskägla och ljus på vägen, röda baklyktor
 *   exhaust(car)     avgaser ur röret, och däckrök när det behövs
 *   mist(...)        dimslöjor längs marken
 *   update(dt, t)    ska anropas varje bildruta av scenen
 *
 * Allt är bara bild. Inga klickytor, flaggor eller repliker rörs härifrån.
 * ============================================================================
 */
window.Nattgata = (function () {
    'use strict';
    const T = THREE, K = window.SceneKit;

    /** Nattens spegelbild: mörk himmel, en strimma ljusare vid horisonten, lyktor, en neonskylt och månen. */
    function env(R) {
        if (!R || !R.renderer || !R.proceduralTextures || !T.PMREMGenerator) return null;
        if (R.proceduralTextures.nattEnv) return R.proceduralTextures.nattEnv;
        try {
            const sc = new T.Scene();
            const pl = (w, h, x, y, z, rx, ry, r, g, b) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(r, g, b), side: T.DoubleSide, fog: false })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); sc.add(m); };
            pl(60, 60, 0, 14, 0, Math.PI / 2, 0, 0.012, 0.02, 0.05);                 // himlen
            pl(60, 60, 0, -1.2, 0, -Math.PI / 2, 0, 0.02, 0.024, 0.03);              // marken
            [[0, -30, 0], [0, 30, Math.PI], [-30, 0, Math.PI / 2], [30, 0, -Math.PI / 2]].forEach(([x, z, ry]) => { pl(60, 9, x, 9.5, z, 0, ry, 0.014, 0.024, 0.06); pl(60, 5, x, 2.5, z, 0, ry, 0.05, 0.07, 0.13); pl(60, 2.4, x, -0.2, z, 0, ry, 0.03, 0.035, 0.045); });
            [[-7, 3.4, -6], [6, 3.2, -8], [9, 3.6, 5], [-9, 3.2, 7], [1, 3.8, 9]].forEach(([x, y, z]) => pl(1.1, 1.1, x, y, z, 0, Math.atan2(-x, -z), 8, 6, 3.2));     // gatlyktor
            pl(4.5, 0.8, -12, 2.4, -3, 0, Math.PI / 2, 4.2, 0.7, 1.3);                // neon
            pl(5, 1.6, 11, 1.6, -9, 0, -0.8, 2.2, 1.6, 0.8);                          // ett upplyst skyltfönster
            pl(2.2, 2.2, -8, 12, 10, 1.0, Math.PI, 1.6, 2.1, 3.2);                    // månen
            const pm = new T.PMREMGenerator(R.renderer), tex = pm.fromScene(sc, 0.02, 0.1, 100).texture;
            pm.dispose(); sc.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
            R.proceduralTextures.nattEnv = tex;
            return tex;
        } catch (err) { console.warn('[Nattgatan] Ingen spegelbild:', err); return null; }
    }

    // Texturer som delas av alla speglingar. (Dukarna laddas upp igen av sig själva efter ett scenbyte.)
    let _streak = null, _blob = null, _beam = null, _edge = null;
    const tex = {
        streak() {      // en spegling på våt mark: ljus närmast lyktan, uppbruten av små vågor
            if (!_streak) _streak = K.canvasTexture(64, 256, (g, w, h) => {
                g.clearRect(0, 0, w, h);
                for (let i = 0; i < 150; i++) { const y = Math.random() * h, hh = 1 + Math.random() * 5, k = Math.pow(1 - y / h, 1.5), x0 = Math.random() * w * 0.3, x1 = w - Math.random() * w * 0.3; const gr = g.createLinearGradient(x0, 0, x1, 0); const a = (0.25 + Math.random() * 0.75) * k; gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,' + a + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x0, y, x1 - x0, hh); }
                const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, 'rgba(255,255,255,0.5)'); c.addColorStop(0.5, 'rgba(255,255,255,0.12)'); c.addColorStop(1, 'rgba(255,255,255,0)');
                const e = g.createLinearGradient(0, 0, w, 0); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(0.5, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)');
                g.globalCompositeOperation = 'lighter'; g.fillStyle = c; g.fillRect(w * 0.3, 0, w * 0.4, h);
                g.globalCompositeOperation = 'destination-in'; g.fillStyle = e; g.fillRect(0, 0, w, h);
            });
            return _streak;
        },
        blob() {
            if (!_blob) _blob = K.canvasTexture(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
            return _blob;
        },
        beam() {        // strålkastarens ljus: starkt och smalt vid lyktan, bredare och svagare längre fram
            if (!_beam) _beam = K.canvasTexture(256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); for (let x = 0; x < w; x += 2) { const u = x / w, half = h * (0.1 + 0.38 * u), a = Math.pow(1 - u, 1.6) * 0.95 * Math.min(1, u * 14), gr = g.createLinearGradient(0, h / 2 - half, 0, h / 2 + half); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,' + a + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, h / 2 - half, 2, half * 2); } });
            return _beam;
        },
        edge() {        // pölens form: några överlappande fläckar med mjuk kant
            if (!_edge) _edge = K.canvasTexture(128, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { const x = w * (0.3 + Math.random() * 0.4), y = h * (0.34 + Math.random() * 0.32), r = w * (0.16 + Math.random() * 0.16), gr = g.createRadialGradient(x, y, r * 0.55, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * 1.5, r, Math.random() * 3, 0, 7); g.fill(); } });
            return _edge;
        }
    };
    const flat = (w, l, map, color, opacity) => { const m = new T.Mesh(new T.PlaneGeometry(w, l), new T.MeshBasicMaterial({ map, color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; m.userData.noContact = true; m.raycast = () => {}; m.castShadow = false; return m; };

    function create(R, room) {
        const E = env(R), N = { env: E, lamps: [], jets: [], mists: [], moths: null };

        /** Våt beläggning: blankare, mörkare, och med nattens spegelbild i sig. */
        N.wet = (mesh, k = 1) => { const m = mesh && mesh.material; if (!m || !m.isMeshStandardMaterial) return; m.roughness = Math.min(m.roughness, 0.3); m.metalness = Math.max(m.metalness, 0.2); m.color.multiplyScalar(0.82); if (E) { m.envMap = E; m.envMapIntensity = 0.4 * k; } m.needsUpdate = true; };

        /** Spegling på marken från (x, z), utdragen mot betraktaren. o: w bredd, len längd, a styrka. */
        N.reflect = (x, z, color, o = {}) => { const len = o.len || 5, m = flat(o.w || 1, len, tex.streak(), color, o.a === undefined ? 0.5 : o.a); m.position.set(x, 0.034, z + len / 2 + (o.gap || 0.15)); (o.parent || room).add(m); return m; };
        N.pool = (x, z, color, r = 2, a = 0.2, parent) => { const m = flat(r * 2, r * 2, tex.blob(), color, a); m.position.set(x, 0.03, z); (parent || room).add(m); return m; };

        /** Vattenpöl: nästan en spegel. Lyktornas sken blänker till i den när man går förbi. */
        N.puddle = (x, z, rx = 1.4, rz = 0.7, rot = 0) => {
            const m = new T.Mesh(new T.PlaneGeometry(rx * 2, rz * 2), new T.MeshStandardMaterial({ color: 0x10151d, roughness: 0.06, metalness: 0.85, envMap: E, envMapIntensity: 0.9, alphaMap: tex.edge(), transparent: true, opacity: 0.62, depthWrite: false }));
            m.rotation.x = -Math.PI / 2; m.rotation.z = rot; m.position.set(x, 0.024, z); m.renderOrder = 1; m.userData.noContact = true; m.raycast = () => {}; m.receiveShadow = true; room.add(m); return m;
        };

        /** Lyktans gloria, ljuskäglan under den och speglingen i gatan. (x, y, z) = själva lampan. */
        N.lamp = (x, y, z, color = 0xffd9a0, o = {}) => {
            const halo = K.glowSprite(color, o.halo || 2.4, 0.5); halo.position.set(x, y, z); room.add(halo);
            // fukten i luften: ett stort, svagt sken under lampan (en kägla med skarpa kanter såg ut som en teaterstrålkastare)
            const cone = K.glowSprite(color, o.spread || 6.5, 0.1); cone.position.set(x, y - 0.9, z); room.add(cone);
            if (o.reflect !== false) N.reflect(x, z, color, { w: 1.0, len: o.len || 5.6, a: o.a === undefined ? 0.34 : o.a });
            N.pool(x, z, color, 2.3, 0.07);
            N.lamps.push({ x, y, z, halo, cone, base: 0.5, flick: !!o.flicker });
            return halo;
        };

        /** Krom som speglar gatan, och lack som blänker. Fungerar på alla bilar i spelet. */
        N.chrome = (car) => {
            const seen = new Set();
            car.traverse(o => { if (!o.isMesh) return; [].concat(o.material).forEach(m => {
                if (!m || !m.isMeshStandardMaterial || seen.has(m)) return; seen.add(m);
                const c = m.color, bright = c.r > 0.8 && c.g > 0.8 && c.b > 0.8;
                if ((bright && m.roughness <= 0.3) || m.metalness >= 0.5) { m.metalness = 0.96; m.roughness = 0.1; m.envMapIntensity = 1.6; }
                else if (m.roughness < 0.45) { m.roughness = Math.min(m.roughness, 0.22); m.metalness = Math.max(m.metalness, 0.3); m.envMapIntensity = 0.9; }
                else m.envMapIntensity = 0.25;
                if (E) m.envMap = E; m.needsUpdate = true;
            }); });
            return car;
        };

        /** Det som gör en låda till en bil från femtiotalet: grill, strålkastarringar, handtag, lister, nummerskylt. Nosen åt +x. */
        N.detail = (car, plate) => {
            const cr = new T.MeshStandardMaterial({ color: 0xe9edf0, roughness: 0.1, metalness: 0.96, envMap: E, envMapIntensity: 1.6 });
            const add = (geo, x, y, z) => { const m = new T.Mesh(geo, cr); m.position.set(x, y, z); m.userData.noContact = true; car.add(m); return m; };
            for (let i = -3; i <= 3; i++) add(new T.BoxGeometry(0.03, 0.2, 0.035), 2.21, 0.62, i * 0.13);
            [-1, 1].forEach(s => {
                add(new T.TorusGeometry(0.155, 0.025, 6, 16), 2.13, 0.66, s * 0.55).rotation.y = Math.PI / 2;
                add(new T.BoxGeometry(0.15, 0.03, 0.03), 0.12, 0.84, s * 0.875); add(new T.BoxGeometry(0.15, 0.03, 0.03), -0.75, 0.84, s * 0.875);
                add(new T.BoxGeometry(1.94, 0.03, 0.02), -0.15, 0.91, s * 0.77); add(new T.BoxGeometry(1.98, 0.03, 0.02), -0.15, 1.44, s * 0.79);
                add(new T.BoxGeometry(0.5, 0.05, 0.03), -1.9, 0.78, s * 0.87);
            });
            add(new T.ConeGeometry(0.035, 0.2, 6), 1.95, 1.02, 0).rotation.z = -Math.PI / 2;
            add(new T.BoxGeometry(0.03, 0.03, 1.5), 0.82, 1.42, 0); add(new T.BoxGeometry(0.03, 0.03, 1.5), -1.12, 1.42, 0);
            if (plate) [[2.29, Math.PI / 2], [-2.29, -Math.PI / 2]].forEach(([x, ry]) => { const p = K.sign(car, plate, 0.62, 0.17, x, 0.36, 0, { bg: '#0c0c0e', fg: '#f2f2ea', font: 74, border: '#c8c8c0', ry }); p.userData.noContact = true; });
            return car;
        };

        /**
         * Strålkastare och baklyktor. Ljuset följer bilen. o: front = lyktornas läge framme, rear = bak,
         * y = lyktornas höjd, half = halva avståndet mellan dem, len = hur långt ljuset når, on = tända från början.
         */
        N.headlights = (car, o = {}) => {
            const g = new T.Group(), fx = o.front === undefined ? 2.16 : o.front, y = o.y === undefined ? 0.66 : o.y, hz = o.half === undefined ? 0.55 : o.half, len = o.len || 8.5;
            [-1, 1].forEach(s => { const sp = K.glowSprite(0xfff3cf, 1.1, 0.95); sp.position.set(fx + 0.06, y, s * hz); g.add(sp); });
            const road = flat(len, 4.2, tex.beam(), 0xffeab8, 0.3); road.position.set(fx + len / 2, 0.035 - (o.lift || 0), 0); g.add(road);           // ljuset på vägen
            const air = new T.Mesh(new T.PlaneGeometry(len * 0.8, 2.6), new T.MeshBasicMaterial({ map: tex.beam(), color: 0xffeab8, transparent: true, opacity: 0.035, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
            air.position.set(fx + len * 0.4, y, 0); air.rotation.x = -Math.PI / 2; air.userData.noContact = true; air.raycast = () => {}; g.add(air);    // strålen i den fuktiga luften
            const side = air.clone(); side.rotation.x = 0; side.scale.y = 0.5; g.add(side);
            const rear = new T.Group(); [-1, 1].forEach(s => { const sp = K.glowSprite(0xff2a1a, 0.55, 0.85); sp.position.set((o.rear === undefined ? -2.2 : o.rear) - 0.04, y + 0.06, s * (hz + 0.03)); rear.add(sp); });
            g.traverse(q => { q.userData.noContact = true; }); rear.traverse(q => { q.userData.noContact = true; });
            car.add(g, rear); g.visible = o.on !== false; rear.visible = o.on !== false;
            return { group: g, rear, set(on) { g.visible = rear.visible = !!on; } };
        };

        /**
         * Avgaser och däckrök. Tussarna föds vid bilen och blir kvar i luften där de släpptes.
         * o: at = [x, y, z] i bilens mått, n antal, rate tussar per sekund, size, grow, life, alpha, color, back = hastighet bakåt.
         */
        N.exhaust = (car, o = {}) => {
            const n = o.n || 8, list = [], at = o.at || [-2.3, 0.28, -0.45];
            for (let i = 0; i < n; i++) { const p = K.puff(o.color || 0xaab2bd, 1, 0); p.visible = false; room.add(p); list.push({ s: p, life: 0, v: new T.Vector3() }); }
            const J = { on: o.on !== false, rate: o.rate || 4, acc: 0, i: 0, list, car, at: new T.Vector3(at[0], at[1], at[2]), o };
            N.jets.push(J);
            return J;
        };

        /** Dimslöjor längs marken, långt in i bilden. */
        N.mist = (list) => list.forEach(([x, y, z, s, a]) => { const p = K.puff(0x8fa2c0, s, a === undefined ? 0.07 : a); p.position.set(x, y, z); p.userData.x0 = x; room.add(p); N.mists.push(p); });

        const _w = new T.Vector3(), _q = new T.Quaternion(), _d = new T.Vector3();
        N.update = (dt, t) => {
            // nattfjärilar kring lyktorna (byggs första gången, när alla lyktor finns)
            if (!N.moths && N.lamps.length) {
                const per = 5, pos = new Float32Array(N.lamps.length * per * 3), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
                N.moths = new T.Points(geo, new T.PointsMaterial({ color: 0xfff0cc, size: 0.055, sizeAttenuation: true, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
                N.moths.frustumCulled = false; N.moths.userData.noContact = true; N.moths.userData.per = per; room.add(N.moths);
            }
            if (N.moths) { const p = N.moths.geometry.attributes.position, per = N.moths.userData.per; N.lamps.forEach((L, li) => { for (let k = 0; k < per; k++) { const a = t * (1.7 + k * 0.63) + k * 2.4 + li, r = 0.22 + 0.2 * Math.sin(t * 1.3 + k * 1.9 + li); p.setXYZ(li * per + k, L.x + Math.cos(a) * r, L.y - 0.1 + Math.sin(t * 2.1 + k * 1.4) * 0.18, L.z + Math.sin(a) * r); } }); p.needsUpdate = true; }
            N.lamps.forEach((L, i) => { const f = L.flick ? (Math.sin(t * 37 + i) > 0.93 && Math.sin(t * 1.9 + i * 3) > 0.2 ? 0.35 : 1) : 1; L.halo.material.opacity = L.base * f * (0.94 + 0.06 * Math.sin(t * 9 + i * 2)); L.cone.material.opacity = 0.1 * f; });
            N.mists.forEach((p, i) => { p.position.x = p.userData.x0 + Math.sin(t * 0.05 + i * 1.7) * 1.6; });
            // avgaser
            N.jets.forEach(J => {
                const o = J.o;
                if (J.on && J.car.visible !== false) { J.acc += dt * J.rate; while (J.acc > 1) { J.acc -= 1; const p = J.list[J.i = (J.i + 1) % J.list.length]; J.car.updateMatrixWorld(); _w.copy(J.at).applyMatrix4(J.car.matrixWorld); J.car.getWorldQuaternion(_q); _d.set(-1, 0, 0).applyQuaternion(_q); p.s.position.copy(_w); p.v.copy(_d).multiplyScalar(o.back === undefined ? 0.9 : o.back).add(_w.set((Math.random() - 0.5) * 0.3, 0.35 + Math.random() * 0.3, (Math.random() - 0.5) * 0.3)); p.life = p.max = o.life || 1.7; p.s.visible = true; p.s.material.rotation = Math.random() * 6; } }
                J.list.forEach(p => { if (p.life <= 0) return; p.life -= dt; if (p.life <= 0) { p.s.visible = false; return; } const k = 1 - p.life / p.max, z = (o.size || 0.3) + (o.grow || 1.3) * k; p.s.position.addScaledVector(p.v, dt); p.v.multiplyScalar(1 - dt * 0.9); p.s.scale.set(z, z * 0.8, 1); p.s.material.opacity = (o.alpha === undefined ? 0.32 : o.alpha) * (1 - k) * Math.min(1, k * 10 + 0.15); });
            });
        };
        return N;
    }

    return { create, env };
})();
