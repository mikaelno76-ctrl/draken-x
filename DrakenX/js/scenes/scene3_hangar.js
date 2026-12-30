/**
 * ============================================================================
 * DRAKEN X — SCEN 3: BERGHANGAREN + STARTEN
 *
 *   scene3_hangar   Bergrummet under SAAB. Service (verktyg -> hydraulik ->
 *                   bränsle), dr Ragnaröks besök och BALDER-felet, och sist
 *                   berättelsens hinder: pansarportarna stannar halvvägs när
 *                   porslinssäkringen smäller, tills folien från limpan
 *                   sitter i säkringshållaren.
 *   scene3_start    Mellansekvens: klockan 04.15 dånar Tors Vrede ut i gryningen.
 *
 * Pusselkedjan från första prototypen (ChatGPT:s scen) är kvar med samma
 * flaggor; miljön är ombyggd och portarna/säkringen/starten är nya.
 * ============================================================================
 */
(function () {
    'use strict';
    const T = THREE;
    const { mat, glow, px, put, box, cyl, ball, cone, canvasTexture, sign, painted, hot, hotBox, skyDome, glowSprite, puff, stars,
            person, makeDraken, makeScene } = window.SceneKit;

    const JET_YAW = Math.PI * 0.75;                 // nosen snett inåt höger, mot portarna
    const JET_POS = [0.5, 2.04, -7.0];
    const DIR = [Math.sin(JET_YAW), Math.cos(JET_YAW)];   // rullriktning (x, z)
    const RAGNAROK = { kind: 'teen', coat: 'lab', glasses: true, hairStyle: 'bald', hairColor: 0xd8d8d0, beard: 'goatee', beardColor: 0xd8d8d0,
        jacketColor: 0xf0efe6, shirtColor: 0xdfe6ee, pantsColor: 0x30363e, tie: 0x7a1c22, heightScale: 1.0, shoulderScale: 0.98, jawWidth: 0.92 };

    function rockTexture() {
        const t = canvasTexture(256, 256, (g, w, h) => {
            g.fillStyle = '#2b323b'; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 900; i++) {
                const l = 14 + Math.random() * 22;
                g.fillStyle = 'hsla(' + (205 + Math.random() * 20) + ',12%,' + l + '%,0.55)';
                const x = Math.random() * w, y = Math.random() * h, r = 4 + Math.random() * 20;
                g.beginPath(); g.moveTo(x, y); g.lineTo(x + r, y + r * 0.3); g.lineTo(x + r * 0.6, y + r); g.lineTo(x - r * 0.2, y + r * 0.7); g.closePath(); g.fill();
            }
            g.strokeStyle = 'rgba(10,12,16,0.5)'; g.lineWidth = 1.5;
            for (let i = 0; i < 16; i++) { g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (Math.random() - 0.5) * 60; y += Math.random() * 40; g.lineTo(x, y); } g.stroke(); }
        });
        t.wrapS = t.wrapT = T.RepeatWrapping;
        return t;
    }

    /** Klocktavla som ritas om: bergrummets väggur går mot 04.15. */
    function drawClock(g, w, h, hh, mm, ss) {
        g.fillStyle = '#f2eedd'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, 7); g.fill();
        g.strokeStyle = '#15181c'; g.lineWidth = 8; g.stroke();
        g.fillStyle = '#15181c';
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.save(); g.translate(w / 2 + Math.sin(a) * (w / 2 - 22), h / 2 - Math.cos(a) * (w / 2 - 22)); g.rotate(a); g.fillRect(-3, -9, 6, 18); g.restore(); }
        const hand = (ang, len, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.sin(ang) * len, h / 2 - Math.cos(ang) * len); g.stroke(); };
        hand((hh % 12 + mm / 60) / 12 * Math.PI * 2, w * 0.24, 9, '#15181c');
        hand(mm / 60 * Math.PI * 2, w * 0.36, 6, '#15181c');
        if (ss !== undefined) hand(ss / 60 * Math.PI * 2, w * 0.39, 2.5, '#b81e1e');
        g.fillStyle = '#b81e1e'; g.beginPath(); g.arc(w / 2, h / 2, 7, 0, 7); g.fill();
    }

    // Gryningsljusets riktning in genom portarna (samma som H.dawn): snett inåt, åt vänster och svagt nedåt
    const SUN = new T.Vector3(-10, -4, 26).normalize();

    /**
     * Bergrummets spegelbild, som plåt och stål blänker av: lampraderna i valvet, det kalla
     * arbetsljuset och – när portarna står öppna – gryningen. Byggs en gång per spel och
     * sparas bland motorns gemensamma texturer, så att den överlever scenbyten.
     */
    function hangarEnv(R, open) {
        const key = open ? 'hangarEnvOpen' : 'hangarEnvClosed';
        if (!R || !R.renderer || !R.proceduralTextures || !T.PMREMGenerator) return null;
        if (R.proceduralTextures[key]) return R.proceduralTextures[key];
        try {
            const env = new T.Scene();
            const wall = (w, h, x, y, z, rx, ry, r, g, b) => {
                const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(r, g, b), side: T.DoubleSide, fog: false }));
                m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m); return m;
            };
            // rummet sett från planets plats: golv, valv och fyra väggar
            wall(40, 24, 0, -2, 3, -Math.PI / 2, 0, 0.16, 0.18, 0.21);
            wall(40, 24, 0, 9.2, 3, Math.PI / 2, 0, 0.03, 0.04, 0.06);
            wall(40, 12, 0, 3.6, -7, 0, 0, 0.07, 0.09, 0.12);
            wall(40, 12, 0, 3.6, 13, 0, Math.PI, 0.05, 0.06, 0.09);
            wall(24, 12, -19, 3.6, 3, 0, Math.PI / 2, 0.06, 0.08, 0.11);
            wall(24, 12, 19, 3.6, 3, 0, -Math.PI / 2, 0.06, 0.08, 0.11);
            // lampraderna
            for (let x = -13; x <= 13; x += 5.2) for (const z of [-2.5, 5.5]) wall(1.5, 1.5, x, 6.7, z, Math.PI / 2, 0, 7, 5.9, 3.6);
            // det kalla arbetsljuset snett framifrån
            wall(12, 5, -9, 8, 12.5, 0.5, Math.PI, 0.9, 1.15, 1.6);
            // portarna: grått stål, eller gryningen över slätten
            if (open) {
                wall(14, 3.2, 7.5, -0.4, -6.9, 0, 0, 0.05, 0.06, 0.08);
                wall(14, 1.1, 7.5, 1.6, -6.9, 0, 0, 3.4, 1.7, 0.75);
                wall(14, 1.6, 7.5, 2.95, -6.9, 0, 0, 1.3, 0.75, 0.75);
                wall(14, 3.2, 7.5, 5.3, -6.9, 0, 0, 0.14, 0.2, 0.5);
            } else {
                wall(14, 8.8, 7.5, 2.4, -6.9, 0, 0, 0.2, 0.24, 0.28);
            }
            const pm = new T.PMREMGenerator(R.renderer);
            const tex = pm.fromScene(env, 0.03, 0.1, 100).texture;
            pm.dispose();
            env.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
            R.proceduralTextures[key] = tex;
            return tex;
        } catch (err) {
            console.warn('[Hangaren] Ingen spegelbild:', err);
            return null;
        }
    }

    /**
     * Ljusstrålarna genom portarna: gryningen står lågt och lyser in genom dammet i bergrummet.
     * Två knippen genomskinliga ytor – skivor tvärs över strålen och blad längs med den – som
     * tillsammans ser ut som en ljuskropp både rakt framifrån och från sidan. Två ritanrop.
     */
    function makeShafts(room) {
        const g = new T.Group(); g.position.set(8, 0, -13.85);
        const W = 13.9, HH = 8.8, L = 17;
        const soft = canvasTexture(256, 256, (c, w, h) => {
            c.clearRect(0, 0, w, h);
            for (let i = 0; i < 46; i++) {       // strimmor: ljuset silas mellan balkar och portblad
                const x = Math.random() * w, ww = 3 + Math.random() * 22;
                const gr = c.createLinearGradient(x - ww, 0, x + ww, 0);
                gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,' + (0.1 + Math.random() * 0.24) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
                c.fillStyle = gr; c.fillRect(x - ww, 0, ww * 2, h);
            }
            c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(0, 0, w, h);
            // mjuka kanter runt om
            c.globalCompositeOperation = 'destination-in';
            let gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.2, 'rgba(0,0,0,1)'); gr.addColorStop(0.8, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = gr; c.fillRect(0, 0, w, h);
            gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.22, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0.7)');
            c.fillStyle = gr; c.fillRect(0, 0, w, h);
        });
        const along = canvasTexture(256, 128, (c, w, h) => {
            c.clearRect(0, 0, w, h);
            for (let i = 0; i < 26; i++) {
                const y = Math.random() * h, hh = 2 + Math.random() * 9;
                const gr = c.createLinearGradient(0, y - hh, 0, y + hh);
                gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,' + (0.12 + Math.random() * 0.3) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
                c.fillStyle = gr; c.fillRect(0, y - hh, w, hh * 2);
            }
            c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(0, 0, w, h);
            c.globalCompositeOperation = 'destination-in';
            const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0.95)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = gr; c.fillRect(0, 0, w, h);
        });
        const quads = (list) => {             // list: [[p0, p1, p2, p3, styrka], ...] med hörnen i ordningen nere-vänster, nere-höger, uppe-höger, uppe-vänster
            const pos = [], uv = [], col = [], idx = [];
            list.forEach((q, i) => {
                q.slice(0, 4).forEach(p => pos.push(p[0], p[1], p[2]));
                uv.push(0, 0, 1, 0, 1, 1, 0, 1);
                for (let k = 0; k < 4; k++) col.push(q[4], q[4], q[4]);
                idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
            });
            const geo = new T.BufferGeometry();
            geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
            geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
            return geo;
        };
        const mk = (geo, map, opacity) => {
            const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map, color: 0xffb070, vertexColors: true, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
            m.frustumCulled = false; m.renderOrder = 6; m.castShadow = false; m.userData.noContact = true; m.raycast = () => {}; g.add(m); return m;
        };
        const slices = [], K = 7;
        for (let i = 0; i < K; i++) {
            const sd = (i + 0.6) / K * L, ox = SUN.x * sd, oy = SUN.y * sd, oz = SUN.z * sd, f = Math.pow(1 - sd / L, 1.1);
            slices.push([[-W / 2 + ox, 0, oz], [W / 2 + ox, 0, oz], [W / 2 + ox, HH + oy, oz], [-W / 2 + ox, HH + oy, oz], f]);
        }
        const blades = [];
        [-5.6, -3.1, -0.4, 2.2, 4.9].forEach((x, i) => {
            blades.push([[x, 0, 0], [x + SUN.x * L, 0, SUN.z * L], [x + SUN.x * L, HH + SUN.y * L, SUN.z * L], [x, HH, 0], 0.75 + 0.25 * Math.sin(i * 2.1)]);
        });
        const a = mk(quads(slices), soft, 0), b = mk(quads(blades), along, 0);
        // dammkorn som glimmar i strålen
        const n = 150, dp = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
            const sd = Math.random() * 13, x = (Math.random() - 0.5) * (W - 1.5), y = 0.4 + Math.random() * 7.2;
            dp[i * 3] = x + SUN.x * sd; dp[i * 3 + 1] = Math.max(0.2, y + SUN.y * sd); dp[i * 3 + 2] = SUN.z * sd;
        }
        const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
        const dust = new T.Points(dg, new T.PointsMaterial({ color: 0xffd9a8, size: 0.07, sizeAttenuation: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
        dust.frustumCulled = false; dust.userData.noContact = true; dust.raycast = () => {}; g.add(dust);
        room.add(g);
        return {
            group: g,
            /** k = hur öppna portarna står (0..1), t = tid i sekunder, gain = styrka */
            set(k, t, gain = 1) {
                g.visible = k > 0.02;
                g.scale.x = Math.max(0.02, k);
                const breathe = 0.92 + 0.08 * Math.sin(t * 0.6);
                a.material.opacity = 0.15 * k * gain * breathe;
                b.material.opacity = 0.2 * k * gain * breathe;
                dust.material.opacity = 0.85 * k * Math.min(1, gain);
                dust.position.set(Math.sin(t * 0.11) * 0.35, Math.sin(t * 0.17) * 0.25, Math.sin(t * 0.07) * 0.5);
                soft.offset.x = (t * 0.004) % 1;
            }
        };
    }

    /**
     * Bygger bergrummet. opts.doors: 0 stängda, 0..1 öppna. Returnerar handtag för ljus, portar, klocka och plan.
     */
    function buildHangar(room, R, opts = {}) {
        const H = { lamps: [], shades: [] };
        const rock = rockTexture();
        const rockMat = (rx, ry) => { const t = rock.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new T.MeshStandardMaterial({ map: t, roughness: 0.96, metalness: 0.02 }); };
        const steel = mat(0x7d8fa0, 0.45, 0.35), darkSteel = mat(0x39434e, 0.55, 0.35), yellow = mat(0xe0b020, 0.55, 0.15);

        // Golv: slipad betong med gul rullinje och varselfält framför portarna
        const floorTex = canvasTexture(512, 512, (g, w, h) => {
            g.fillStyle = '#353c44'; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 2600; i++) { g.fillStyle = 'rgba(' + (Math.random() > 0.5 ? '255,255,255' : '0,0,0') + ',' + (Math.random() * 0.05) + ')'; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3); }
            g.strokeStyle = 'rgba(15,18,22,0.6)'; g.lineWidth = 2;
            for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); }
            for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(8,9,11,' + (0.15 + Math.random() * 0.25) + ')'; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 12 + Math.random() * 30, 8 + Math.random() * 16, Math.random() * 3, 0, 7); g.fill(); }
        });
        floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.repeat.set(7, 4);
        const floor = new T.Mesh(new T.PlaneGeometry(38, 22), new T.MeshStandardMaterial({ map: floorTex, roughness: 0.5, metalness: 0.1 }));
        H.floor = floor;
        floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -5); floor.receiveShadow = true; room.add(floor);
        // rullinje från planets nos ut genom portarna
        const line = box(room, 0.22, 0.012, 30, 0, 0.012, 0, mat(0xe8c020, 0.6)); line.castShadow = false;
        line.position.set(JET_POS[0] + DIR[0] * 8, 0.012, JET_POS[2] + DIR[1] * 8); line.rotation.y = JET_YAW;
        const hazard = canvasTexture(256, 32, (g, w, h) => { g.fillStyle = '#e0b020'; g.fillRect(0, 0, w, h); g.fillStyle = '#15181c'; for (let i = -2; i < 12; i++) { g.beginPath(); g.moveTo(i * 32, h); g.lineTo(i * 32 + 16, h); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 16, 0); g.closePath(); g.fill(); } });
        hazard.wrapS = T.RepeatWrapping; hazard.repeat.set(5, 1);
        const hz = new T.Mesh(new T.PlaneGeometry(14.4, 0.7), new T.MeshStandardMaterial({ map: hazard, roughness: 0.7 }));
        hz.rotation.x = -Math.PI / 2; hz.position.set(8, 0.014, -13.3); room.add(hz);

        // Bergväggar och valv
        const back = new T.Mesh(new T.PlaneGeometry(38, 12), rockMat(6, 2));
        back.position.set(0, 6, -14.02); room.add(back);
        // portöppningen är utsågad ur bakväggen: väggstycken runt om
        const wallPiece = (w, h, x, y) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), rockMat(w / 6, h / 6)); m.position.set(x, y, -14.0); room.add(m); return m; };
        back.visible = false;
        wallPiece(19.6, 12, -8.8, 6);        // vänster om portarna (x -18,6..1), ända ut till sidoväggen
        wallPiece(4, 12, 17, 6);             // höger om portarna (x 15..19)
        wallPiece(14, 3.2, 8, 10.4);         // över portarna (y 8.8..12)
        [-18.5, 18.5].forEach(x => { const m = new T.Mesh(new T.PlaneGeometry(22, 12), rockMat(4, 2)); m.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; m.position.set(x, 6, -4); room.add(m); });
        const ceil = new T.Mesh(new T.PlaneGeometry(38, 22), rockMat(6, 4)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 11.2, -5); room.add(ceil);
        // betongfundament längs väggarna + stålbågar
        box(room, 17.4, 1.2, 0.5, -8.2, 0.6, -13.7, mat(0x4a525c, 0.9));
        for (let x = -16; x <= 16.5; x += 5.4) {
            if (x < 0.6 || x > 15.4) box(room, 0.34, 10.6, 0.5, x, 5.3, -13.6, steel);
            const beam = box(room, 0.4, 0.5, 18.5, x, 10.6, -4.6, steel); beam.castShadow = false;
            [-11, -6, -1, 3].forEach(z => { const d = box(room, 0.12, 1.5, 0.12, x, 9.95, z, darkSteel); d.rotation.x = 0.5; d.castShadow = false; });
        }
        [-10.5, -3.5].forEach(z => { const b = box(room, 36, 0.3, 0.4, 0, 10.2, z, darkSteel); b.castShadow = false; });
        // traversbalk med lyftblock (ren stämning)
        const trav = new T.Group();
        box(trav, 30, 0.5, 0.6, 0, 9.3, 0, yellow); box(trav, 1.2, 0.7, 0.9, -6, 8.8, 0, darkSteel);
        cyl(trav, 0.02, 0.02, 2.6, -6, 7.2, 0, mat(0x1a1c20), 6); const hook = put(trav, new T.Mesh(new T.TorusGeometry(0.18, 0.05, 8, 14, 4.4), steel), -6, 5.8, 0);
        trav.position.set(-2, 0, -11.2); room.add(trav);

        // Pansarportarna i bakväggen (x 1..15, höjd 8.8): två blad som går isär
        const doorTex = canvasTexture(512, 512, (g, w, h) => {
            g.fillStyle = '#4b5661'; g.fillRect(0, 0, w, h);
            g.strokeStyle = 'rgba(20,24,28,0.8)'; g.lineWidth = 4;
            for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); }
            g.fillStyle = 'rgba(190,200,210,0.55)';
            for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) [[14, 14], [114, 14], [14, 114], [114, 114]].forEach(([dx, dy]) => { g.beginPath(); g.arc(x * 128 + dx, y * 128 + dy, 4, 0, 7); g.fill(); });
            for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(120,70,30,' + Math.random() * 0.16 + ')'; g.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 8, 20 + Math.random() * 70); }
            g.fillStyle = '#e0b020'; g.fillRect(0, h - 56, w, 56); g.fillStyle = '#15181c';
            for (let i = -2; i < 20; i++) { g.beginPath(); g.moveTo(i * 44, h); g.lineTo(i * 44 + 22, h); g.lineTo(i * 44 + 66, h - 56); g.lineTo(i * 44 + 44, h - 56); g.closePath(); g.fill(); }
        });
        const leaf = (txt) => {
            const g = new T.Group();
            const m = box(g, 7.1, 8.9, 0.45, 0, 4.45, 0, new T.MeshStandardMaterial({ map: doorTex, roughness: 0.6, metalness: 0.3 }));
            const st = sign(g, txt, 3.2, 2.2, 0, 5.2, 0.24, { bg: '#4b5661', fg: '#d8dde2', font: 300, border: false, lit: true });
            st.material.transparent = true; st.material.opacity = 0.75;
            return g;
        };
        H.doorL = leaf('3'); H.doorR = leaf('5');
        room.add(H.doorL, H.doorR);
        H.doorMeshes = [H.doorL.children[0], H.doorR.children[0]];
        H.setDoors = (k) => {
            H.doorK = k;
            H.doorL.position.set(4.5 - k * 6.9, 0, -14.35);
            H.doorR.position.set(11.5 + k * 6.9, 0, -14.35);
            if (H.dawn) H.dawn.intensity = k * (H.dawnGain || 0.95);
            if (H.dawnFill) H.dawnFill.intensity = k * 0.6;
            // När portarna står öppna är det gryningen som kastar skuggorna: långa, låga, tvärs över golvet.
            const open = k > 0.3;
            if (H.dawn && H.key && H.dawn.castShadow !== open) { H.dawn.castShadow = open; H.key.castShadow = !open; }
            if (H.gloss && H.envOpen !== (k > 0.5)) H.gloss(k > 0.5);
        };
        // portram med varsellampor
        box(room, 0.5, 9.2, 0.7, 0.8, 4.6, -13.75, yellow); box(room, 0.5, 9.2, 0.7, 15.2, 4.6, -13.75, yellow); box(room, 14.9, 0.5, 0.7, 8, 9.05, -13.75, yellow);
        H.beacons = [0.8, 15.2].map(x => { const b = ball(room, 0.2, x, 9.55, -13.5, glow(0xff8a1e)); b.castShadow = false; const l = new T.PointLight(0xff8a1e, 0, 9); l.position.set(x, 9.3, -13); room.add(l); return { b, l }; });

        // Världen utanför: gryning över Östgötaslätten, rullbanan snett ut från portarna
        const out = new T.Group();
        out.add(skyDome([[0, '#060a1e'], [0.36, '#14244c'], [0.455, '#3d4274'], [0.487, '#c8785a'], [0.499, '#ffc27a'], [0.503, '#161b22'], [1, '#0b0e12']], 430));
        const st = stars(260, 400); out.add(st);
        const grass = new T.Mesh(new T.PlaneGeometry(900, 900), mat(0x10161a, 0.95)); grass.rotation.x = -Math.PI / 2; grass.position.set(60, -0.06, -120); out.add(grass);
        const apron = new T.Mesh(new T.PlaneGeometry(46, 26), mat(0x1d2228, 0.6, 0.1)); apron.rotation.x = -Math.PI / 2; apron.position.set(10, -0.03, -27); out.add(apron);
        const rwy = new T.Mesh(new T.PlaneGeometry(18, 300), mat(0x1f242a, 0.6, 0.1)); rwy.rotation.x = -Math.PI / 2; rwy.rotation.z = -JET_YAW;
        rwy.position.set(JET_POS[0] + DIR[0] * 160, -0.02, JET_POS[2] + DIR[1] * 160); out.add(rwy);
        const lp = [], lc = [];
        for (let i = 1; i < 34; i++) {
            const d = 12 + i * 8.5, cx = JET_POS[0] + DIR[0] * d, cz = JET_POS[2] + DIR[1] * d;
            [-1, 1].forEach(sd => { lp.push(cx + sd * DIR[1] * 8.2, 0.22, cz - sd * DIR[0] * 8.2); if (i % 4) lc.push(0.3, 0.68, 1); else lc.push(1, 0.9, 0.6); });
            if (i % 2) { const dash = box(out, 0.35, 0.01, 3.4, cx, 0.0, cz, mat(0xd8dde2, 0.8)); dash.rotation.y = JET_YAW; dash.castShadow = false; }
        }
        // banljusen: en enda punktsvärm med mjuk glöd
        const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); lg.setAttribute('color', new T.Float32BufferAttribute(lc, 3));
        const lampDot = canvasTexture(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
        H.runwayLights = new T.Points(lg, new T.PointsMaterial({ map: lampDot, size: 1.5, sizeAttenuation: true, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
        H.runwayLights.frustumCulled = false; H.runwayLights.userData.noContact = true; out.add(H.runwayLights);
        // skogsranden långt borta
        for (let i = 0; i < 70; i++) { const a = -2.4 + i * 0.05 + Math.random() * 0.03, r = 300 + Math.random() * 40, hh = 10 + Math.random() * 9; const tr = cone(out, 7 + Math.random() * 5, hh, Math.sin(a) * r, hh / 2 - 1, -Math.cos(a) * r, new T.MeshBasicMaterial({ color: 0x0a0e12 }), 5); tr.castShadow = false; }
        // bergets utsida (enkelsidig mot rullbanan, syns bara utifrån)
        const face = (w, h, x, y) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), rockMat(w / 9, h / 9)); m.material.color.setHex(0x30343c); m.rotation.y = Math.PI; m.position.set(x, y, -14.6); out.add(m); };
        face(80, 24, -39, 12); face(80, 24, 55, 12); face(14, 15.2, 8, 16.4);
        // Berget ovanför klippväggen: toppar som bildar horisontlinjen, och två som döljer väggens ändar
        H.hills = new T.Group(); H.hills.visible = false; out.add(H.hills);      // bara i utomhusbilden
        [[-62, 24, 30, 18], [-30, 32, 30, 18], [-6, 42, 34, 18], [20, 46, 36, 18], [48, 35, 30, 18], [74, 28, 26, 18], [98, 22, 28, 18], [-84, 19, 24, -8], [101, 19, 23, -8]]
            .forEach(([x, h, r, z]) => { const c = cone(H.hills, r, h, x, h / 2 - 2, z, mat(0x12161b, 0.95), 7); c.castShadow = false; c.receiveShadow = false; });
        sign(out, 'SAAB  ·  BERGRUM 35', 9, 1.1, 8, 10.2, -14.7, { bg: '#1c2229', fg: '#8a939c', font: 44, border: false, lit: true, ry: Math.PI });
        room.add(out); H.outside = out;
        H.dawn = new T.DirectionalLight(0xffb480, 0, 1); H.dawn.position.set(12, 5, -30); H.dawn.target.position.set(2, 1, -4); room.add(H.dawn, H.dawn.target);
        { const sc = H.dawn.shadow.camera; sc.left = -19; sc.right = 19; sc.top = 13; sc.bottom = -7; sc.near = 4; sc.far = 62; H.dawn.shadow.mapSize.set(2048, 2048); H.dawn.shadow.bias = -0.0008; H.dawn.shadow.normalBias = 0.06; }
        H.dawnFill = new T.PointLight(0x8fb4ff, 0, 30); H.dawnFill.position.set(8, 4, -11); room.add(H.dawnFill);

        // Lampor: två rader plåtskärmar som vaknar i våg
        // Varje lampa hänger i sin sladd från valvet och kan pendla. På det slipade golvet under den ligger en ljuspöl.
        const poolTex = canvasTexture(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
        H.rigs = [];
        for (let x = -13; x <= 13; x += 5.2) for (const z of [-9.5, -1.5]) {
            const lamp = new T.PointLight(0xffe9b3, 0, 15, 2);
            lamp.position.set(x, 8.6, z); room.add(lamp); H.lamps.push(lamp);
            const rig = new T.Group(); rig.position.set(x, 10.5, z); room.add(rig); H.rigs.push(rig);
            cyl(rig, 0.02, 0.02, 1.6, 0, -0.8, 0, mat(0x15181c), 5).castShadow = false;
            const shade = put(rig, new T.Mesh(new T.ConeGeometry(0.75, 0.45, 20, 1, true), new T.MeshStandardMaterial({ color: 0x3d5a44, roughness: 0.5, side: T.DoubleSide, emissive: 0xffe2a0, emissiveIntensity: 0 })), 0, -1.55, 0, false);
            const bulb = ball(rig, 0.14, 0, -1.75, 0, new T.MeshBasicMaterial({ color: 0x2a2620, fog: false })); bulb.castShadow = false;
            const halo = glowSprite(0xffe2a0, 3.2, 0); halo.position.set(0, -1.8, 0); rig.add(halo);
            const pool = new T.Mesh(new T.PlaneGeometry(7.4, 7.4), new T.MeshBasicMaterial({ map: poolTex, color: 0xffdca0, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
            pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.022, z); pool.renderOrder = 2; pool.userData.noContact = true; pool.raycast = () => {}; room.add(pool);
            H.shades.push({ shade, bulb, halo, pool });
        }
        H.setLamps = (fn) => H.lamps.forEach((l, i) => {
            const k = Math.max(0, Math.min(1, fn(i)));
            l.intensity = k * 0.8;
            const s = H.shades[i]; s.bulb.material.color.setRGB(0.16 + k * 0.84, 0.15 + k * 0.8, 0.12 + k * 0.62); s.halo.material.opacity = k * 0.5; s.shade.material.emissiveIntensity = k * 0.25;
            s.pool.material.opacity = k * 0.09;
        });
        /** Lamporna pendlar (a = utslag i radianer): tryckvågen från motorn, eller portarnas skakningar. */
        H.swayLamps = (a, t) => H.rigs.forEach((r, i) => { r.rotation.z = a * Math.sin(t * 2.3 + i * 1.7); r.rotation.x = a * 0.6 * Math.sin(t * 1.9 + i * 2.9); });
        room.add(new T.HemisphereLight(0x9db9e6, 0x1c2430, 0.5));
        const key = new T.DirectionalLight(0xbfd4ff, 0.7); key.position.set(-6, 12, 8); key.castShadow = true; H.key = key;
        key.shadow.camera.left = -18; key.shadow.camera.right = 18; key.shadow.camera.top = 12; key.shadow.camera.bottom = -8; key.shadow.mapSize.set(1024, 1024);
        room.add(key);
        const rim = new T.DirectionalLight(0xffd89d, 0.45); rim.position.set(9, 9, -12); room.add(rim);

        // Tors Vrede
        H.jet = makeDraken({ gear: true });
        H.jet.position.set(JET_POS[0], JET_POS[1], JET_POS[2]);
        H.jet.rotation.order = 'YXZ';
        H.jet.rotation.y = JET_YAW;
        room.add(H.jet);
        // mjuk skugga under planet
        const sh = new T.Mesh(new T.CircleGeometry(1, 24), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false }));
        sh.rotation.x = -Math.PI / 2; sh.scale.set(5.6, 8.2, 1); sh.rotation.z = -JET_YAW; sh.position.set(JET_POS[0], 0.02, JET_POS[2]); room.add(sh); H.jetShadow = sh;

        // Väggur, skyltar, brandsläckare
        H.clockTex = canvasTexture(256, 256, (g, w, h) => drawClock(g, w, h, 3, 52));
        const clock = new T.Mesh(new T.CircleGeometry(0.95, 32), new T.MeshBasicMaterial({ map: H.clockTex, fog: false }));
        clock.position.set(-2.2, 7.3, -13.9); room.add(clock); H.clock = clock;
        H.setClock = (hh, mm, ss) => { const c = H.clockTex.image, g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); drawClock(g, c.width, c.height, hh, mm, ss); H.clockTex.needsUpdate = true; };
        sign(room, 'KUNGL. FLYGFÖRVALTNINGEN\nPROV 35X  ·  HEMLIG', 5.2, 1.0, -8.6, 7.2, -13.9, { bg: '#1a2028', fg: '#e8c020', font: 38, lit: true });
        sign(room, 'RÖKNING\nFÖRBJUDEN', 1.5, 0.9, -13.2, 3.4, -13.9, { bg: '#b81e1e', fg: '#ffffff', font: 60, lit: true });
        sign(room, 'PORTAR\nÖPPNAS FÖRE START', 2.6, 0.8, -0.9, 3.6, -13.9, { bg: '#e0b020', fg: '#15181c', font: 44, lit: true });
        [[-15.2, -13.4], [16.6, -13.4]].forEach(([x, z]) => { cyl(room, 0.14, 0.14, 0.62, x, 1.5, z, mat(0xc8102e, 0.4, 0.3), 12); cyl(room, 0.05, 0.07, 0.16, x, 1.88, z, mat(0x15181c), 8); });

        H.shafts = makeShafts(room);
        /**
         * Blank plåt och blankt stål: allt som är av metall i rummet får bergrummets spegelbild.
         * Anropas sist i scenens build (när allt står på plats) och när portarna öppnas.
         */
        H.gloss = (open) => {
            H.envOpen = !!open;
            const env = hangarEnv(R, open);
            if (!env) return;
            room.traverse(o => {
                if (!o.isMesh) return;
                [].concat(o.material).forEach(m => {
                    if (!m || !m.isMeshStandardMaterial) return;
                    if (m === floor.material) { m.envMap = env; m.envMapIntensity = 0.3; }
                    else if (m.metalness >= 0.25) { m.envMap = env; m.envMapIntensity = m.transparent ? 1.5 : 0.8; }
                });
            });
        };
        return H;
    }

    function fuseLook(sc, gs) {
        const blown = gs.getFlag('hangarFuseBlown'), fixed = gs.getFlag('hangarFuseFixed');
        sc.fuses[1].visible = !fixed;
        sc.fuses[1].material = blown ? mat(0x2a2622, 0.8) : sc.fuses[0].material;
        sc.foil.visible = !!fixed;
        sc.soot.visible = !!blown;
    }
    function clockUpd(sc, gs) {
        const steps = ['hangarToolsFound', 'hangarHydraulicsFixed', 'hangarFuelReady', 'hangarVisitorHandled', 'hangarBalderFixed', 'hangarChecklist', 'hangarFuseBlown', 'hangarFuseFixed', 'hangarDoorsOpen'];
        const n = steps.filter(f => gs.getFlag(f)).length;
        const mm = 52 + Math.round(n * 22 / steps.length);       // 03.52 -> 04.14
        sc.H.setClock(mm >= 60 ? 4 : 3, mm % 60);
    }

    // ==================================================================
    // SCEN: BERGHANGAREN (spelbar)
    // ==================================================================
    makeScene({
        id: 'scene3_hangar',
        fog: [0x060b14, 0.006],
        grade: { exposure: 1.75, bloom: 0.6, bloomThreshold: 0.88, vignette: 0.5, saturation: 1.06, shadowTint: [0.7, 0.86, 1.18], highTint: [1.14, 1.07, 0.92] },
        cam25: { dist: 12.6, height: 2.7, lookY: 2.05 },
        pan: [-4.6, 4.6],
        starts: { default: [150, 650, 'right'] },
        ambience: 'hall',
        build(R, gs) {
            const room = R.roomGroup;
            const H = this.H = buildHangar(room, R);
            H.setDoors(gs.getFlag('hangarDoorsOpen') ? 1 : gs.getFlag('hangarFuseBlown') ? 0.42 : 0);
            this.doorTarget = H.doorK;
            this.reveal = 0;
            this.flash = 0;

            const crateM = mat(0x6a5538, 0.85), red = mat(0xb34b29, 0.5, 0.3), grey = mat(0x596577, 0.6, 0.3), yellow = mat(0xe0b020, 0.55, 0.15), steel = mat(0x8a9aa8, 0.4, 0.4);

            // Vänster: förrådsskåp (gömställe), lådor och verktyg
            const lockers = new T.Group();
            for (let i = 0; i < 4; i++) { box(lockers, 0.9, 2.3, 0.7, i * 0.92, 1.15, 0, mat(0x3d4a44, 0.6, 0.3)); box(lockers, 0.5, 0.06, 0.02, i * 0.92, 1.9, 0.36, mat(0x15181c)); box(lockers, 0.04, 0.2, 0.04, i * 0.92 + 0.3, 1.2, 0.37, steel); }
            lockers.position.set(-12.2, 0, -4.2); lockers.rotation.y = 0.5; room.add(lockers);
            hotBox(room, 3.8, 2.4, 1.4, -10.9, 1.2, -4.6, 'hangar_hide', 'Skuggig nisch bakom förrådsskåpen', -8.6, 'left', 600);
            const crate = box(room, 1.9, 0.9, 1.2, -7.4, 0.45, -2.4, crateM);
            for (let i = 0; i < 3; i++) box(room, 1.92, 0.05, 1.22, -7.4, 0.2 + i * 0.28, -2.4, mat(0x4a3a26, 0.9));
            sign(room, 'SAAB\nRESERVDELAR', 1.2, 0.5, -7.4, 0.5, -1.79, { bg: '#6a5538', fg: '#1a1410', font: 44, border: false, lit: true });
            const toolbox = box(room, 1.1, 0.42, 0.6, -7.4, 1.11, -2.4, red); box(room, 0.5, 0.06, 0.08, -7.4, 1.38, -2.4, steel);
            hot(toolbox, 'hangar_tools', 'Verktygslåda med momentnyckel', -7.0, 'left', 612);
            // oljefat och en bromskloss
            [[-9.3, -2.2], [-9.9, -2.9]].forEach(([x, z]) => { cyl(room, 0.36, 0.36, 1.0, x, 0.5, z, mat(0x2a3b5a, 0.5, 0.35), 18); cyl(room, 0.37, 0.37, 0.05, x, 0.72, z, steel, 18); });

            // BALDER: Ragnaröks ljusrelä på sitt fundament, med vred och nödbrytaren MIDGÅRD på pelaren
            const coil = new T.Group();
            const pedestal = box(coil, 1.3, 1.5, 1.0, 0, 0.75, 0, mat(0x404956, 0.6, 0.3));
            sign(coil, 'BALDER', 1.0, 0.3, 0, 1.2, 0.51, { bg: '#15181c', fg: '#7fe0ff', font: 80, border: false });
            const copper = mat(0xc47d38, 0.3, 0.6);
            for (let i = 0; i < 5; i++) put(coil, new T.Mesh(new T.TorusGeometry(0.56, 0.06, 10, 30), copper), 0, 1.72 + i * 0.13, 0).rotation.x = Math.PI / 2;
            this.core = ball(coil, 0.3, 0, 2.0, 0, new T.MeshStandardMaterial({ color: 0x8fe8ff, emissive: 0x36bfff, emissiveIntensity: 1.2 })); this.core.castShadow = false;
            this.coilLight = new T.PointLight(0x55cfff, 0.2, 9); this.coilLight.position.set(0, 2.0, 0.4); coil.add(this.coilLight);
            this.coilHalo = glowSprite(0x55cfff, 2.2, 0.25); this.coilHalo.position.set(0, 2.0, 0); coil.add(this.coilHalo);
            const dial = cyl(coil, 0.2, 0.2, 0.1, 0.36, 0.9, 0.52, mat(0xe2bc66, 0.4, 0.5), 20); dial.rotation.x = Math.PI / 2;
            this.dialMark = box(coil, 0.03, 0.16, 0.02, 0.36, 0.97, 0.58, mat(0x15181c));
            coil.position.set(-4.4, 0, -4.4); room.add(coil);
            hot(pedestal, 'hangar_balder', 'BALDER, dr Ragnaröks experimentella ljusrelä', -4.4, 'front', 600);
            hot(dial, 'hangar_balder_dial', 'BALDER:s kalibreringsvred (nio lägen)', -3.9, 'front', 600);
            const pillar = box(room, 0.7, 5, 0.7, -6.4, 2.5, -4.8, mat(0x4a525c, 0.9));
            const breaker = box(room, 0.62, 0.9, 0.3, -6.4, 1.5, -4.32, mat(0x9c3434, 0.5, 0.3));
            this.breakerArm = box(room, 0.08, 0.42, 0.08, -6.4, 1.62, -4.12, mat(0x15181c)); this.breakerArm.rotation.x = gs.getFlag('hangarBalderBreakerSet') ? 0.9 : -0.9;
            sign(room, 'MIDGÅRD', 0.6, 0.16, -6.4, 2.08, -4.31, { bg: '#f2eedd', fg: '#15181c', font: 60, border: false, lit: true });
            hot(breaker, 'hangar_breaker', 'Nödströmbrytare märkt MIDGÅRD', -6.0, 'left', 600);

            // Mitten: hydraulikens servicepanel på en vagn under vingen, bränsleaggregat med slang
            const cart = new T.Group();
            const panel = box(cart, 1.3, 1.0, 0.6, 0, 0.85, 0, grey);
            [-0.5, 0.5].forEach(x => [-0.22, 0.22].forEach(z => cyl(cart, 0.12, 0.12, 0.08, x, 0.14, z, mat(0x15181c), 10).rotation.x = Math.PI / 2));
            for (let i = 0; i < 3; i++) { const g1 = cyl(cart, 0.13, 0.13, 0.04, -0.4 + i * 0.4, 1.05, 0.31, mat(0xf2eedd, 0.4), 16); g1.rotation.x = Math.PI / 2; }
            this.panelLamp = ball(cart, 0.06, 0.5, 0.62, 0.31, glow(gs.getFlag('hangarHydraulicsFixed') ? 0x4ae06a : 0xff4a3a));
            const hose1 = put(cart, new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, 1.3, -0.2), new T.Vector3(0.2, 1.7, -1.2), new T.Vector3(0.6, 1.9, -2.6)]), 12, 0.04, 6), mat(0x15181c, 0.6)), 0, 0, 0);
            cart.position.set(-1.6, 0, -3.3); cart.rotation.y = 0.2; room.add(cart);
            hot(panel, 'hangar_panel', 'Servicepanel för flygplanets hydraulik', -1.6, 'front', 600);

            const pump = new T.Group();
            const pbody = box(pump, 1.2, 1.9, 0.9, 0, 0.95, 0, mat(0x596a66, 0.5, 0.3));
            cyl(pump, 0.5, 0.5, 1.6, 1.3, 0.85, 0, yellow, 20).rotation.z = Math.PI / 2;
            sign(pump, 'FLYGFOTOGEN', 1.0, 0.22, 0, 1.6, 0.46, { bg: '#e0b020', fg: '#15181c', font: 60, border: false, lit: true });
            const g2 = cyl(pump, 0.2, 0.2, 0.04, 0, 1.15, 0.46, mat(0xf2eedd, 0.4), 18); g2.rotation.x = Math.PI / 2;
            this.fuelLamp = ball(pump, 0.06, 0.4, 0.7, 0.46, glow(gs.getFlag('hangarFuelReady') ? 0x4ae06a : 0xff4a3a));
            put(pump, new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-0.5, 0.9, 0), new T.Vector3(-1.3, 0.2, -0.6), new T.Vector3(-1.9, 0.15, -2.0), new T.Vector3(-1.6, 1.7, -3.4)]), 20, 0.05, 6), mat(0x15181c, 0.6)), 0, 0, 0);
            pump.position.set(4.4, 0, -3.0); room.add(pump);
            hot(pbody, 'hangar_fuel', 'Bränsleaggregat och slang', 4.2, 'front', 600);

            // Stegen upp till huven
            const lad = new T.Group();
            [-0.3, 0.3].forEach(x => box(lad, 0.06, 3.0, 0.06, x, 1.5, 0, yellow));
            for (let i = 0; i < 8; i++) box(lad, 0.6, 0.05, 0.06, 0, 0.3 + i * 0.36, 0, yellow);
            box(lad, 0.8, 0.06, 0.7, 0, 2.9, -0.4, yellow);
            const cx = JET_POS[0] + DIR[0] * 3.5, cz = JET_POS[2] + DIR[1] * 3.5;       // huvens mitt i världen
            lad.position.set(cx + 0.95, 0, cz + 0.95); lad.rotation.y = -Math.PI / 4; lad.rotation.x = 0; room.add(lad);
            hotBox(room, 2.2, 3.6, 2.2, cx + 0.5, 2.2, cz + 0.5, 'hangar_cockpit', 'J 35X Tors Vrede: stegen upp till cockpit', 2.6, 'right', 590);

            // Höger: ritbord med Ragnaröks ritningar, elskåpet för portarna, servicedörr
            const desk = new T.Group();
            const top = box(desk, 1.5, 0.06, 1.0, 0, 1.15, 0, mat(0xd8d2bc, 0.8)); top.rotation.x = -0.35;
            box(desk, 0.1, 1.1, 0.1, -0.6, 0.55, -0.2, grey); box(desk, 0.1, 1.1, 0.1, 0.6, 0.55, -0.2, grey); box(desk, 1.3, 0.06, 0.5, 0, 0.05, 0, grey);
            const sheet = painted(desk, 1.2, 0.8, 0, 1.2, 0.06, (g, w, h) => {
                g.fillStyle = '#e8ecf4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a4a8a'; g.lineWidth = 2;
                g.beginPath(); g.arc(w * 0.3, h * 0.5, h * 0.28, 0, 7); g.stroke(); g.beginPath(); g.arc(w * 0.3, h * 0.5, h * 0.12, 0, 7); g.stroke();
                for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; g.beginPath(); g.moveTo(w * 0.3 + Math.cos(a) * h * 0.28, h * 0.5 + Math.sin(a) * h * 0.28); g.lineTo(w * 0.3 + Math.cos(a) * h * 0.36, h * 0.5 + Math.sin(a) * h * 0.36); g.stroke(); }
                g.fillStyle = '#2a4a8a'; g.font = 'bold 22px sans-serif'; g.fillText('BALDER', w * 0.58, h * 0.3); g.font = '15px sans-serif'; ['Läge 3: service', 'Bryt MIDGÅRD', 'Återställ', 'Läge 9: ALDRIG inne'].forEach((s, i) => g.fillText(s, w * 0.58, h * 0.46 + i * 22));
            }, { rx: -0.35 - Math.PI / 2 + Math.PI / 2 });
            sheet.rotation.x = -0.35 - Math.PI / 2; sheet.position.set(0, 1.19, 0.0);
            desk.position.set(7.0, 0, -3.2); desk.rotation.y = -0.3; room.add(desk);
            hot(top, 'hangar_schematics', 'Dr Ragnaröks bortglömda ritningar', 6.6, 'right', 600);

            // Elskåp H: huvudström till portarna + säkringshållare med porslinssäkring
            const cab = new T.Group();
            box(cab, 0.8, 6, 0.8, 0, 3, -0.45, mat(0x4a525c, 0.9));
            const cabBody = box(cab, 1.5, 1.9, 0.4, 0, 1.75, 0.1, mat(0x5a6570, 0.5, 0.35));
            sign(cab, 'SKÅP H\nPORTAR · HUVUDSTRÖM', 1.3, 0.34, 0, 2.48, 0.31, { bg: '#e0b020', fg: '#15181c', font: 42, border: false, lit: true });
            // knivbrytare
            box(cab, 0.3, 0.7, 0.06, -0.38, 1.7, 0.32, mat(0x1a1c20));
            this.switchArm = new T.Group(); box(this.switchArm, 0.08, 0.6, 0.08, 0, 0.3, 0, mat(0xc47d38, 0.3, 0.7)); ball(this.switchArm, 0.09, 0, 0.62, 0, mat(0xb81e1e, 0.4)).castShadow = false;
            this.switchArm.position.set(-0.38, 1.42, 0.38); this.switchArm.rotation.x = gs.getFlag('hangarDoorsOpen') ? -0.2 : 1.1; cab.add(this.switchArm);
            const swHit = box(cab, 0.5, 0.95, 0.3, -0.38, 1.75, 0.42, new T.MeshBasicMaterial({ visible: false }));
            // säkringspanel: tre porslinssäkringar, den mittersta är portarnas
            box(cab, 0.62, 0.7, 0.06, 0.36, 1.7, 0.32, mat(0x1a1c20));
            this.fuses = [-0.2, 0, 0.2].map((dx, i) => {
                const f = cyl(cab, 0.075, 0.085, 0.16, 0.36 + dx, 1.72, 0.42, mat(0xf2eedd, 0.3, 0.05), 14); f.rotation.x = Math.PI / 2; f.castShadow = false;
                return f;
            });
            this.foil = cyl(cab, 0.05, 0.05, 0.2, 0.36, 1.72, 0.44, mat(0xd8dde2, 0.25, 0.85), 10); this.foil.rotation.x = Math.PI / 2; this.foil.castShadow = false;
            this.soot = new T.Mesh(new T.CircleGeometry(0.2, 16), new T.MeshBasicMaterial({ color: 0x0a0a0a, transparent: true, opacity: 0.75 })); this.soot.position.set(0.36, 1.86, 0.36); cab.add(this.soot);
            const fuHit = box(cab, 0.66, 0.8, 0.3, 0.36, 1.7, 0.42, new T.MeshBasicMaterial({ visible: false }));
            this.sparkLight = new T.PointLight(0x9fd8ff, 0, 10); this.sparkLight.position.set(0.3, 1.8, 1.0); cab.add(this.sparkLight);
            this.sparks = [0, 1, 2, 3, 4, 5].map(() => { const s = glowSprite(0xbfe4ff, 0.3, 0); cab.add(s); return s; });
            cab.position.set(9.3, 0, -4.4); room.add(cab);
            hot(swHit, 'hangar_huvudstrom', 'Knivbrytare: huvudström till pansarportarna', 8.6, 'right', 600);
            hot(fuHit, 'hangar_sakring', 'Säkringshållare med porslinssäkringar', 8.9, 'right', 600);
            fuseLook(this, gs);

            const sdoor = box(room, 1.5, 2.8, 0.2, 12.6, 1.4, -5.6, mat(0x39434c, 0.6, 0.3)); sdoor.rotation.y = -0.5;
            sign(room, 'KORRIDOR C', 1.2, 0.24, 12.5, 3.05, -5.5, { bg: '#15181c', fg: '#d8dde2', font: 60, border: false, lit: true, ry: -0.5 });
            hot(sdoor, 'hangar_exit', 'Servicedörr mot korridoren', 9.0, 'right', 600);

            // Portarna som klickyta
            hotBox(room, 14, 8.8, 0.6, 8, 4.4, -14.0, 'hangar_portar', 'Bergrummets pansarportar', 6.2, 'right', 590);
            // Planet som klickyta (för TITTA PÅ)
            hotBox(room, 6.5, 2.6, 5.0, -1.4, 2.4, -5.4, 'hangar_draken', 'J 35X Draken "Tors Vrede"', -0.6, 'front', 590);

            // Dr Ragnarök
            this.visitor = person(R, 'ragnarok', RAGNAROK, 7.9, 0, -2.2, -0.9, 1.0);
            this.visitStarted = gs.getFlag('hangarVisitorTriggered') && !gs.getFlag('hangarVisitorHandled');
            this.visitorTimer = this.visitStarted ? 6 : 0;
            this.visitorDialoguePlayed = false;
            this.visitor.group.visible = false;
            clockUpd(this, gs);
            H.gloss(H.doorK > 0.5);
            H.shafts.set(H.doorK, 0);
        },
        intro: [
            ['lasse', 'Conny... är det där verkligen ett flygplan?'],
            ['conny', 'Nä, Lasse. Dä ä en katedral som har fått vingar. Herregud, titta på henne!'],
            ['lasse', 'J trettiofem X. Tors Vrede. Och vi tänker flyga hela vägen till Afrika med den där.'],
            ['conny', 'Om vi får loss servicelåsen å får igång maskineriet först. Dä står ju verktyg överallt, å väggklocka visar snart fyra!']
        ],
        update(dt, t) {
            const gs = window.GameState, H = this.H;
            this.reveal += dt;
            const broken = gs.getFlag('hangarBalderFault') && !gs.getFlag('hangarBalderFixed');
            H.setLamps(i => broken ? (Math.sin(t * 18 + i * 1.9) > 0.3 ? 0.16 : 0) : (this.reveal - i * 0.17) / 1.15);
            if (this.flash > 0) { this.flash -= dt; H.setLamps(i => (Math.sin(t * 60 + i) > 0 ? 0.25 : 0.9)); }
            this.coilLight.intensity = broken ? 2.4 + Math.sin(t * 40) * 1.7 : 0.25;
            this.core.material.emissiveIntensity = broken ? 2.2 + Math.sin(t * 40) * 1.2 : 1.0 + Math.sin(t * 2) * 0.2;
            this.coilHalo.material.opacity = broken ? 0.7 : 0.22;
            // portarna glider mot sitt mål
            if (Math.abs(H.doorK - this.doorTarget) > 0.001) {
                const k = H.doorK + Math.sign(this.doorTarget - H.doorK) * Math.min(Math.abs(this.doorTarget - H.doorK), dt * 0.16);
                H.setDoors(k);
                gs.webgl.cameraShake = 0.012;
            }
            const moving = Math.abs(H.doorK - this.doorTarget) > 0.001;
            H.shafts.set(H.doorK, t);                       // gryningen silar in så långt portarna står öppna
            this.tremble = (this.tremble || 0) + ((moving ? 1 : 0) - (this.tremble || 0)) * Math.min(1, dt * 1.5);
            H.swayLamps(0.02 * this.tremble, t);            // tjugo ton stål i rörelse känns ända upp i lampsladdarna
            H.beacons.forEach((b, i) => { const on = moving && Math.sin(t * 7 + i * Math.PI) > 0; b.l.intensity = on ? 1.6 : 0; b.b.material.color.setHex(on ? 0xffb040 : 0x6a3a10); });
            // gnistor vid säkringen
            const sp = this.sparkT > 0;
            if (sp) this.sparkT -= dt;
            this.sparkLight.intensity = sp ? 2 + Math.random() * 5 : 0;
            this.sparks.forEach((s, i) => {
                if (!sp) { s.material.opacity = 0; return; }
                const a = t * 9 + i * 1.3, r = ((t * 2.2 + i * 0.37) % 1);
                s.position.set(0.36 + Math.cos(a) * r * 0.9, 1.72 + Math.sin(a * 1.7) * r * 0.7 - r * r * 0.6, 0.5 + r * 0.6);
                s.material.opacity = 1 - r; s.scale.setScalar(0.12 + Math.random() * 0.25);
            });
            // Ragnarök dyker upp
            if (this.visitStarted && !gs.getFlag('hangarVisitorHandled')) {
                this.visitorTimer += dt;
                if (this.visitorTimer > 5) {
                    this.visitor.group.visible = true;
                    if (!this.visitorDialoguePlayed) {
                        this.visitorDialoguePlayed = true;
                        window.VoiceEngine.speakSequence([
                            { speaker: 'ragnarok', text: 'Sigvard Ragnarök, teknologie doktor. Var är nu ritningarna till Balder? Jag lade dem på ett ställe där ingen skulle hitta dem. Det har fungerat.' },
                            { speaker: 'ragnarok', text: 'Ett fullständigt ofarligt ljusrelä. Bortsett från att det ibland släcker hela hangaren.' },
                            { speaker: 'ragnarok', text: 'Jag vrider upp kalibreringen ett snäpp. Vad skulle möjligen kunna gå fel?' }
                        ]);
                    }
                }
            }
            if (H.jet) H.jet.position.y = JET_POS[1] + Math.sin(t * 0.45) * 0.006;
        },
        interact(c, id, verb, item) {
            const gs = c.gs, say = c.say, look = verb === 'TITTA PÅ';
            const done = () => clockUpd(this, gs);
            switch (id) {
            case 'hangar_draken':
                c.seq([['lasse', 'Dubbeldelta, femton meter lång, tre kronor på vingarna och en gul blixt vid nosen. Och två säten under huven. Farsan din har byggt henne för två.'],
                       ['conny', 'Han sa alltid att X står för experiment. Ja tror dä står för "extra allt".']]);
                return true;
            case 'hangar_tools':
                if (!c.flag('hangarToolsFound')) {
                    c.set('hangarToolsFound'); c.sfx('pickup'); done();
                    say('conny', 'En momentnyckel! Å en servicelapp: "Säkra hydrauliken innan start." Ja visste att min praktik på cykelverkstan skulle komma till nytta!');
                } else say('lasse', 'Vi har redan verktygen. Conny ser farligt självsäker ut.');
                return true;
            case 'hangar_panel':
                if (!c.flag('hangarToolsFound')) say('lasse', 'Panelen är lös och en röd lampa lyser. Vi behöver nog en ordentlig nyckel, inte Connys fickkniv.');
                else if (!c.flag('hangarHydraulicsFixed')) {
                    c.set('hangarHydraulicsFixed'); c.sfx('relay_clack'); this.panelLamp.material.color.setHex(0x4ae06a); done();
                    say('conny', 'Så! Servicepanelen sitter å lampa slog om till grönt. Hydrauliken ä säkrad. Dä här ä nästan som å skruva på en Crescent, fast mä dödligare konsekvenser.');
                } else say('lasse', 'Hydrauliken är redan klar. Grön lampa.');
                return true;
            case 'hangar_fuel':
                if (!c.flag('hangarHydraulicsFixed')) say('lasse', 'Vi ska nog inte röra bränslet innan hydrauliken är säkrad.');
                else if (!c.flag('hangarFuelReady')) {
                    c.set('hangarFuelReady'); this.fuelLamp.material.color.setHex(0x4ae06a); done();
                    if (!this.visitStarted && !c.flag('hangarVisitorHandled')) {
                        this.visitStarted = true; this.visitorTimer = 0; c.set('hangarVisitorTriggered');
                        c.seq([['conny', 'Bränsleaggregatet går! Om nån frågar ä vi två väldit kortväxta flygtekniker.'],
                               ['lasse', 'Vänta. Hör du? Någon kommer genom korridoren!'],
                               ['conny', 'In bakom förrådsskåpen! Nu!']]);
                    } else say('conny', 'Bränsleaggregatet går! Om nån frågar ä vi två väldit kortväxta flygtekniker.');
                } else say('lasse', 'Tankarna är fulla. Mätaren står på "mer går inte".');
                return true;
            case 'hangar_hide':
                if (this.visitStarted && !c.flag('hangarVisitorHandled')) {
                    c.set('hangarVisitorHandled'); c.set('hangarBalderFault'); c.sfx('relay_clack');
                    this.visitor.group.visible = false; done();
                    c.seq([['ragnarok', 'Ritningarna! Där är de ju, på ritbordet. Så fantasilöst. Nu ska jag bara justera Balder till läge nio. Det finns ingen anledning till oro.'],
                           ['conny', 'Han gick! Men varför blinkar alla lampera som ett tivoli?'],
                           ['lasse', 'Han lämnade ett fel efter sig. Och sina ritningar. Vi får reda ut det innan vi flyger.']]);
                } else say('lasse', 'En mörk nisch bakom förrådsskåpen. Bra gömställe, om någon kommer.');
                return true;
            case 'hangar_balder':
                say('lasse', c.flag('hangarBalderFault') && !c.flag('hangarBalderFixed')
                    ? 'BALDER. Det står: belysningsautomat, konstruktör S. Ragnarök. Hela systemet verkar ha fått storhetsvansinne.'
                    : 'BALDER. Ett experimentellt ljusrelä. Varför behöver ett flygplan ett eget soluppgångsprogram?');
                return true;
            case 'hangar_schematics':
                c.set('hangarBalderClue'); c.set('balderNoseKnown');
                c.seq([['lasse', 'Ragnaröks ritning: "Vid okontrollerad gryning, ställ BALDER i läge tre. Bryt därefter MIDGÅRD. Återställ sist kalibreringen."'],
                       ['conny', 'Varför heter säkringa Midgård?'],
                       ['lasse', 'Här står: "för att universum ska förstå allvaret". Och längst ner, med rödpenna: "BALDER två sitter i 35X nos. Läge nio ger full gryning. ALDRIG inomhus."'],
                       ['conny', 'Å utomhus?'], ['lasse', 'Det står inte.']]);
                return true;
            case 'hangar_balder_dial':
                if (!c.flag('hangarBalderFault')) say('conny', 'Ett vred mä nie lägen. Vi kanske ska låta bli innan dä händer nåt.');
                else if (!c.flag('hangarBalderClue')) say('lasse', 'Nio lägen och inget vettigt schema. Vi måste hitta ritningen.');
                else if (!c.flag('hangarBalderDialSet')) { c.set('hangarBalderDialSet'); c.sfx('relay_clack'); this.dialMark.rotation.z = -1.0;
                    c.set('visitkortRagnarok');
                    c.seq([['conny', 'Läge tre, som dä stod på ritninga. Nu låter dä som en arg dammsugare.'],
                           ['conny', 'Arga dammsugare ä morsans bästa kunder. Ja lägger ett av hennes kort på ritbordet åt doktorn.'],
                           ['lasse', 'Conny! Vi har aldrig varit här!'],
                           ['conny', 'Vi, nä. Men kortet får väl ligga där.']]);
                }
                else if (c.flag('hangarBalderBreakerSet') && !c.flag('hangarBalderFixed')) { c.set('hangarBalderFixed'); c.sfx('relay_clack'); this.dialMark.rotation.z = 0; done(); say('lasse', 'Kalibreringen återställd! Balder är stabil och lamporna lyser som de ska. Ragnarök borde förbjudas att namnge strömbrytare.'); }
                else if (c.flag('hangarBalderFixed')) say('lasse', 'Balder mår bra nu. Vi rör inte vredet mer.');
                else say('conny', 'Vredet står redan på tre. Nu måste vi bryta Midgård.');
                return true;
            case 'hangar_breaker':
                if (!c.flag('hangarBalderFault')) say('lasse', 'MIDGÅRD. Vi låter den vara tills vidare.');
                else if (!c.flag('hangarBalderDialSet')) say('conny', 'Ritninga säjer att vi måste ställa Balder rätt först.');
                else if (!c.flag('hangarBalderBreakerSet')) { c.set('hangarBalderBreakerSet'); c.sfx('relay_clack'); this.breakerArm.rotation.x = 0.9; say('lasse', 'Midgård bruten. Nu återställer vi kalibreringsvredet!'); }
                else say('conny', 'Midgård ä redan bruten. Tillbaks till Balder-vredet!');
                return true;
            case 'hangar_cockpit':
                if (look && !c.flag('hangarChecklist')) { say('lasse', 'En gul stege upp till huven. Två säten, fyrahundra reglage och en ratt som ser ut att komma från en traktor.'); return true; }
                if (!c.flag('hangarHydraulicsFixed') || !c.flag('hangarFuelReady')) say('lasse', 'Tors Vrede är inte startklar. Vi måste göra klart servicen först: hydrauliken och bränslet.');
                else if (this.visitStarted && !c.flag('hangarVisitorHandled')) say('conny', 'Vi kan inte klättra in när en doktor står här å letar efter sina papper! Göm dej!');
                else if (c.flag('hangarBalderFault') && !c.flag('hangarBalderFixed')) say('lasse', 'BALDER:s relä blinkar fortfarande. Vi måste få ordning på Ragnaröks experiment innan start.');
                else if (!c.has('messing_nyckel')) say('lasse', 'Vi saknar mässingsnyckeln till prototypen!');
                else if (!c.flag('hangarChecklist')) {
                    c.set('hangarChecklist'); done();
                    c.seq([['conny', 'Ja sitter i framsits, Lasse. Fyrahundra reglage å inte ett enda som dä står START på.'],
                           ['lasse', c.has('sfi_j35x') ? 'Lugn. Jag slår upp förarinstruktionen. "Kapitel ett, Start. Punkt ett: Öppna bergrummets pansarportar. Punkt två: Glöm inte punkt ett."' : 'Farsan din har klistrat en lapp på instrumentbrädan: "Punkt ett: Öppna bergrummets pansarportar. Punkt två: Glöm inte punkt ett."'],
                           ['conny', 'Portera! Dom ä ju stängda! Huvudströmmen sitter i elskåpet borta vid högra pelarn. Ner igen!']]);
                } else if (!c.flag('hangarDoorsOpen')) say('conny', c.flag('hangarFuseBlown') ? 'Dä går inte å flyga ut genom en halvöppen port, Lasse. Vingera ä nie å en halv meter breda. Fixa säkringa!' : 'Först portera. Knivbrytarn i skåp H!');
                else {
                    c.set('hangarReadyForTakeoff');
                    c.seq([['lasse', 'Conny. Vi sitter faktiskt i Tors Vrede. Och portarna står öppna.'],
                           ['conny', 'Nyckeln i låset. Om dä finns en knapp märkt Katanga, tryck på den.'],
                           ['lasse', 'Håll i hatten!']], () => c.go('scene3_start'));
                }
                return true;
            case 'hangar_portar':
                if (c.flag('hangarDoorsOpen')) say('lasse', 'Pansarportarna står vidöppna. Därute ligger rullbanan och en strimma gryning över slätten.');
                else if (c.flag('hangarFuseBlown')) say('lasse', 'Portarna har stannat halvvägs. Springan är fyra meter bred och Draken är nio och en halv.');
                else c.seq([['lasse', 'Bergrummets pansarportar. Tjugo ton stål per blad, och någon har målat trettiofem på dem med meterhöga siffror.'], ['conny', 'Dom går på el. Ingen orkar veva dom.']]);
                return true;
            case 'hangar_huvudstrom':
                if (look) { say('lasse', 'En knivbrytare av koppar, stor som en yxa. "Portar, huvudström. Får endast manövreras av behörig." Vi är två obehöriga.'); return true; }
                if (c.flag('hangarDoorsOpen')) { say('conny', 'Portera ä öppna. Rör inte brytarn mer, Lasse!'); return true; }
                if (!c.flag('hangarChecklist')) { say('lasse', 'Portarnas huvudström. Vi öppnar inte förrän planet är klart, annars syns ljuset ända till vaktkuren.'); return true; }
                if (!c.flag('hangarFuseBlown')) {
                    c.set('hangarFuseBlown'); this.doorTarget = 0.42; this.switchArm.rotation.x = -0.2; c.sfx('door_heavy');
                    window.Engine.after(2300, () => { c.sfx('fuse_blow'); this.flash = 0.7; this.sparkT = 0.6; fuseLook(this, gs); this.switchArm.rotation.x = 1.1; gs.webgl.cameraShake = 0.09; });
                    done();
                    c.seq([['conny', 'Ja slår till huvudströmmen! Hör hur hydraulika maler! Portera går isär!'],
                           ['conny', 'PANG! Säkringa gick! Portera stannade halvvägs! Vi kommer inte ut!'],
                           ['lasse', 'Överbelastning. Porslinssäkringen i skåpet är svart som en bränd korv. Det måste i något som leder ström.']]);
                    return true;
                }
                if (!c.flag('hangarFuseFixed')) { c.sfx('relay_clack'); say('conny', 'Dä händer ingenting. Dö som en sill. Säkringa måste lagas först.'); return true; }
                c.set('hangarDoorsOpen'); this.doorTarget = 1; this.switchArm.rotation.x = -0.2; this.sparkT = 2.6; c.sfx('spark_buzz'); c.sfx('door_heavy'); done();
                c.seq([['conny', 'Ja slår till igen... Gnistregn! Dä fräser som en nyårsraket!'],
                       ['lasse', 'Men hydrauliken maler! Portarna går isär, hela vägen! Jag ser rullbanan!'],
                       ['conny', 'Väggklocka visar fjorton över fyra. Upp i planet, Lasse!']]);
                return true;
            case 'hangar_sakring':
                if (c.flag('hangarFuseFixed')) { say('lasse', 'En cylinder av folie från en Skogaholmslimpa, där det borde sitta en porslinssäkring på sextiotre ampere. Säg inget till Elverket.'); return true; }
                if (!c.flag('hangarFuseBlown')) { say('lasse', 'Tre porslinssäkringar på rad. Den mittersta är märkt "Portar, sextiotre ampere".'); return true; }
                if (verb === 'ANVÄND' && item === 'skogaholms_messmor') {
                    c.set('hangarFuseFixed'); c.sfx('pickup'); fuseLook(this, gs); done();
                    c.seq([['lasse', 'Jag sliter av foliepapperet runt Skogaholmslimpan, rullar ihop det till en stenhård cylinder och trycker in den i säkringshållaren.'],
                           ['conny', 'Folie i en säkring! Dä ä så villor brinner ner, Lasse!'],
                           ['lasse', 'Det här är ett bergrum, Conny. Det brinner inte. Slå till brytaren igen!']]);
                    return true;
                }
                if (verb === 'ANVÄND' && item === 'pilsner_tom') { say('lasse', 'Glas leder inte ström. Det vet till och med jag, och jag har Ba i fysik.'); return true; }
                if (verb === 'ANVÄND' && item === 'messing_nyckel') { say('conny', 'Inte nyckeln! Den ska sitta i tändningslåset, inte smälta i ett elskåp!'); return true; }
                if (verb === 'ANVÄND' && item === 'tiooring') { say('lasse', 'En tioöring bakom säkringen är ett gammalt knep, men den här hållaren är för djup. Det behövs något som går att forma.'); return true; }
                if (verb === 'ANVÄND' && item) { say('lasse', 'Det där leder ingen ström. Jag behöver något av metall som går att rulla ihop.'); return true; }
                c.seq([['lasse', 'Portarnas porslinssäkring. Smälttråden är av och porslinet är svart av sot. Och reservsäkringarna är förstås inlåsta på förrådet.'],
                       ['conny', 'Vi behöver nåt av metall som går å stoppa i hållarn. Nåt tunt. Va har vi i väska?']]);
                return true;
            case 'hangar_exit':
                say('conny', 'Tillbaks ut? Efter att vi hittat Sveriges hemligaste flygplan? Inte en chans!');
                return true;
            }
            return false;
        }
    });

    // ==================================================================
    // MELLANSEKVENS: STARTEN 04.15
    // ==================================================================
    const RIGHT = [-DIR[1], DIR[0]];                                   // höger om rullriktningen (x, z)
    const along = (d, side = 0) => [JET_POS[0] + DIR[0] * d + RIGHT[0] * side, JET_POS[2] + DIR[1] * d + RIGHT[1] * side];
    const clamp01 = (x) => Math.max(0, Math.min(1, x));
    const ease = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };

    /** Efterbrännkammarens låga: tre lager ljus, stötdiamanter och glöden inne i utloppet. */
    function makePlume(jet) {
        const P = new T.Group(); P.position.set(0, 0, -8.15); jet.add(P);
        const fade = canvasTexture(8, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.7)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.2)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
        const layer = (r0, tip, len, color, opacity) => {
            const geo = new T.CylinderGeometry(r0, tip, len, 20, 1, true); geo.translate(0, -len / 2, 0); geo.rotateX(Math.PI / 2);
            const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: fade, color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
            m.castShadow = false; m.frustumCulled = false; m.userData.noContact = true; m.userData.base = opacity; P.add(m); return m;
        };
        const layers = [layer(0.58, 0.2, 9.5, 0xff6a1c, 0.26), layer(0.47, 0.1, 6.8, 0xffb45a, 0.42), layer(0.33, 0.04, 4.4, 0xcfe9ff, 0.8)];
        const diamonds = [0, 1, 2, 3, 4, 5].map(i => { const d = glowSprite(0xfff0cc, 0.95 - i * 0.11, 0); P.add(d); return d; });
        // glöden inne i utloppet: vitgul i mitten där brännkammaren syns, mörkröd ut mot plåten
        const hot = canvasTexture(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,236,190,1)'); gr.addColorStop(0.3, 'rgba(255,150,60,1)'); gr.addColorStop(0.62, 'rgba(190,60,20,0.95)'); gr.addColorStop(0.86, 'rgba(70,18,8,0.9)'); gr.addColorStop(1, 'rgba(20,8,6,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
        const mouth = new T.Mesh(new T.CircleGeometry(0.6, 24), new T.MeshBasicMaterial({ map: hot, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false, side: T.DoubleSide }));
        mouth.position.set(0, 0, -0.115); mouth.scale.setScalar(0.93); mouth.userData.noContact = true; P.add(mouth);   // strax utanför utloppets bakre gavel
        const flare = glowSprite(0xffa050, 4.2, 0); flare.position.set(0, 0, -0.4); P.add(flare);
        const ebk = jet.userData.ebk;
        return {
            group: P,
            /** idle 0..1: motorn går och utloppet glöder. burn 0..1.25: efterbrännkammarens styrka. */
            set(idle, burn, t) {
                const fl = 0.9 + 0.1 * Math.sin(t * 47) + 0.06 * Math.sin(t * 91 + 1.3), on = burn > 0.01, b1 = Math.min(1, burn);
                const len = 0.45 + 0.55 * Math.min(1.25, burn) * (0.96 + 0.04 * Math.sin(t * 31));
                layers.forEach(m => { m.visible = on; m.material.opacity = m.userData.base * b1 * fl; m.scale.z = len; });
                diamonds.forEach((d, i) => { d.visible = on; d.material.opacity = b1 * (0.6 - i * 0.08) * (0.8 + 0.2 * Math.sin(t * 60 + i * 2.1)); d.position.set(0, 0, (-0.75 - i * 1.02) * len); });
                mouth.material.opacity = Math.min(1, idle * 0.85 + burn);
                mouth.material.color.setScalar(Math.min(1, 0.55 + 0.25 * idle + burn));
                flare.material.opacity = Math.min(0.5, idle * 0.06 + burn * 0.24) * fl;
                if (ebk) ebk.intensity = (idle * 0.4 + burn * 1.7) * fl;
            }
        };
    }

    /** Bergrummet så som pojkarna lämnar det: samma saker som i den spelbara scenen, men undanställda inför starten. */
    function dressForStart(room, H) {
        const grey = mat(0x596577, 0.6, 0.3), yellow = mat(0xe0b020, 0.55, 0.15), steel = mat(0x8a9aa8, 0.4, 0.4), dark = mat(0x15181c);
        // förrådsskåp, reservdelslåda med verktygslådan, oljefat
        const lockers = new T.Group();
        for (let i = 0; i < 4; i++) { box(lockers, 0.9, 2.3, 0.7, i * 0.92, 1.15, 0, mat(0x3d4a44, 0.6, 0.3)); box(lockers, 0.5, 0.06, 0.02, i * 0.92, 1.9, 0.36, dark); }
        lockers.position.set(-12.2, 0, -4.2); lockers.rotation.y = 0.5; room.add(lockers);
        box(room, 1.9, 0.9, 1.2, -7.4, 0.45, -2.4, mat(0x6a5538, 0.85));
        sign(room, 'SAAB\nRESERVDELAR', 1.2, 0.5, -7.4, 0.5, -1.79, { bg: '#6a5538', fg: '#1a1410', font: 44, border: false, lit: true });
        box(room, 1.1, 0.42, 0.6, -7.4, 1.11, -2.4, mat(0xb34b29, 0.5, 0.3));
        [[-9.3, -2.2], [-9.9, -2.9]].forEach(([x, z]) => { cyl(room, 0.36, 0.36, 1.0, x, 0.5, z, mat(0x2a3b5a, 0.5, 0.35), 18); cyl(room, 0.37, 0.37, 0.05, x, 0.72, z, steel, 18); });
        // BALDER, lugn igen, och pelaren med MIDGÅRD
        const coil = new T.Group();
        box(coil, 1.3, 1.5, 1.0, 0, 0.75, 0, mat(0x404956, 0.6, 0.3));
        sign(coil, 'BALDER', 1.0, 0.3, 0, 1.2, 0.51, { bg: '#15181c', fg: '#7fe0ff', font: 80, border: false });
        const copper = mat(0xc47d38, 0.3, 0.6);
        for (let i = 0; i < 5; i++) put(coil, new T.Mesh(new T.TorusGeometry(0.56, 0.06, 10, 30), copper), 0, 1.72 + i * 0.13, 0).rotation.x = Math.PI / 2;
        ball(coil, 0.3, 0, 2.0, 0, new T.MeshStandardMaterial({ color: 0x8fe8ff, emissive: 0x36bfff, emissiveIntensity: 1.1 })).castShadow = false;
        const halo = glowSprite(0x55cfff, 2.2, 0.22); halo.position.set(0, 2.0, 0); coil.add(halo);
        coil.position.set(-4.4, 0, -4.4); room.add(coil);
        box(room, 0.7, 5, 0.7, -6.4, 2.5, -4.8, mat(0x4a525c, 0.9)); box(room, 0.62, 0.9, 0.3, -6.4, 1.5, -4.32, mat(0x9c3434, 0.5, 0.3));
        // hydraulikvagnen undandragen, stegen lagd längs väggen, bränsleaggregatet med slangen upprullad
        const cart = new T.Group();
        box(cart, 1.3, 1.0, 0.6, 0, 0.85, 0, grey);
        [-0.5, 0.5].forEach(x => [-0.22, 0.22].forEach(z => cyl(cart, 0.12, 0.12, 0.08, x, 0.14, z, dark, 10).rotation.x = Math.PI / 2));
        ball(cart, 0.06, 0.5, 0.62, 0.31, glow(0x4ae06a));
        cart.position.set(-9.2, 0, -0.4); cart.rotation.y = 0.9; room.add(cart);
        const lad = new T.Group();
        [-0.3, 0.3].forEach(x => box(lad, 0.06, 3.0, 0.06, x, 1.5, 0, yellow));
        for (let i = 0; i < 8; i++) box(lad, 0.6, 0.05, 0.06, 0, 0.3 + i * 0.36, 0, yellow);
        lad.position.set(-14.6, 0.08, -7.5); lad.rotation.set(Math.PI / 2, 0, 0.12); room.add(lad);
        const pump = new T.Group();
        box(pump, 1.2, 1.9, 0.9, 0, 0.95, 0, mat(0x596a66, 0.5, 0.3));
        cyl(pump, 0.5, 0.5, 1.6, 1.3, 0.85, 0, yellow, 20).rotation.z = Math.PI / 2;
        sign(pump, 'FLYGFOTOGEN', 1.0, 0.22, 0, 1.6, 0.46, { bg: '#e0b020', fg: '#15181c', font: 60, border: false, lit: true });
        ball(pump, 0.06, 0.4, 0.7, 0.46, glow(0x4ae06a));
        put(pump, new T.Mesh(new T.TorusGeometry(0.34, 0.05, 8, 22), mat(0x15181c, 0.6)), -0.62, 1.1, 0).rotation.y = Math.PI / 2;
        pump.position.set(4.4, 0, -3.0); room.add(pump);
        // ritbordet, skåp H med folien i säkringshållaren, servicedörren
        const desk = new T.Group();
        box(desk, 1.5, 0.06, 1.0, 0, 1.15, 0, mat(0xd8d2bc, 0.8)).rotation.x = -0.35;
        box(desk, 0.1, 1.1, 0.1, -0.6, 0.55, -0.2, grey); box(desk, 0.1, 1.1, 0.1, 0.6, 0.55, -0.2, grey); box(desk, 1.3, 0.06, 0.5, 0, 0.05, 0, grey);
        desk.position.set(7.0, 0, -3.2); desk.rotation.y = -0.3; room.add(desk);
        const cab = new T.Group();
        box(cab, 0.8, 6, 0.8, 0, 3, -0.45, mat(0x4a525c, 0.9));
        box(cab, 1.5, 1.9, 0.4, 0, 1.75, 0.1, mat(0x5a6570, 0.5, 0.35));
        sign(cab, 'SKÅP H\nPORTAR · HUVUDSTRÖM', 1.3, 0.34, 0, 2.48, 0.31, { bg: '#e0b020', fg: '#15181c', font: 42, border: false, lit: true });
        box(cab, 0.3, 0.7, 0.06, -0.38, 1.7, 0.32, mat(0x1a1c20)); box(cab, 0.62, 0.7, 0.06, 0.36, 1.7, 0.32, mat(0x1a1c20));
        const arm = box(cab, 0.08, 0.6, 0.08, -0.38, 1.72, 0.4, copper); arm.rotation.x = -0.2;
        [-0.2, 0.2].forEach(dx => { const f = cyl(cab, 0.075, 0.085, 0.16, 0.36 + dx, 1.72, 0.42, mat(0xf2eedd, 0.3, 0.05), 14); f.rotation.x = Math.PI / 2; f.castShadow = false; });
        const foil = cyl(cab, 0.05, 0.05, 0.2, 0.36, 1.72, 0.44, mat(0xd8dde2, 0.25, 0.85), 10); foil.rotation.x = Math.PI / 2; foil.castShadow = false;
        cab.position.set(9.3, 0, -4.4); room.add(cab);
        const sdoor = box(room, 1.5, 2.8, 0.2, 12.6, 1.4, -5.6, mat(0x39434c, 0.6, 0.3)); sdoor.rotation.y = -0.5;
    }

    makeScene({
        id: 'scene3_start', mode: 'cutscene',
        fog: [0x0a1020, 0.004],
        grade: { exposure: 1.5, bloom: 0.55, bloomThreshold: 0.95, vignette: 0.5, saturation: 1.08, shadowTint: [0.7, 0.86, 1.18], highTint: [1.16, 1.06, 0.88] },
        // Bilderna före tändningen väntar in replikerna. Efter tändningen (T0) går filmen på klockan.
        minTime() { return this.T0 === null || this.T0 === undefined ? 1e9 : this.T0 + 16.4; },
        camera(t) {
            const j = this.H ? this.H.jet.position : { x: JET_POS[0], y: JET_POS[1], z: JET_POS[2] };
            const u = this.T0 === null || this.T0 === undefined ? -1 : t - this.T0;
            if (u < 0) {
                // 1. Bergrummet i gryningsljus: planet i helfigur, strålarna genom portarna
                if (t < 4.6) { const k = t / 4.6; return { pos: [1.2 + k * 1.6, 1.5 + k * 0.1, 9.6 - k * 0.8], look: [2.6, 3.1, -8], fov: 50, sway: 0.02 }; }
                // 2. Nosen och huven framifrån: två hjälmar, fyrahundra reglage
                if (t < 9.2) { const k = (t - 4.6) / 4.6; return { pos: [10.4 - k * 0.7, 3.4 - k * 0.2, -12.6 + k * 0.4], look: [JET_POS[0] + DIR[0] * 3.6, 2.85, JET_POS[2] + DIR[1] * 3.6], fov: 32, sway: 0.015 }; }
                // 3. Bakifrån, ut mot gryningen, medan motorn varvar upp
                const k = Math.min(1, (t - 9.2) / 8); return { pos: [-9.6 + k * 0.35, 1.7, 3.3 - k * 0.35], look: [0.5, 2.7, -7], fov: 40, sway: 0.02 };
            }
            // 4. Väggklockan slår om till 04.15
            if (u < 1.15) return { pos: [-2.2 + u * 0.05, 7.15, -9.4 - u * 0.25], look: [-2.2, 7.3, -13.9], fov: 28, sway: 0 };
            // 5. Utloppet: efterbrännkammaren tänder
            if (u < 3.9) { const k = (u - 1.15) / 2.75; return { pos: [-1.6 - k * 0.5, 1.15, 6.6 - k * 0.5], look: [-6.4, 2.05, 0.2], fov: 46, sway: 0.01 }; }
            // 6. Vid portstolpen: planet rullar förbi, vingen sveper över kameran
            if (u < 7.4) return { pos: [14.15, 0.85, -12.55], look: [j.x, j.y + 0.35, j.z], fov: 48, sway: 0.01 };
            // 7. Ute vid banan, lång brännvidd: planet kommer ur berget rakt mot kameran
            if (u < 10.6) { const c = along(80, -7.5); return { pos: [c[0], 1.15, c[1]], look: [j.x, j.y + 0.2, j.z], fov: 24, sway: 0.01 }; }
            // 8. Från sidan: nosen lyfter, hjulen släpper, Tors Vrede stiger mot gryningen
            const c = along(142, -46), a = along(3);
            return { pos: [c[0], 1.0, c[1]], look: [j.x + a[0] - JET_POS[0], j.y + 5.4 - Math.min(4.6, (j.y - JET_POS[1]) * 0.55), j.z + a[1] - JET_POS[2]], fov: 31, sway: 0.015 };
        },
        build(R, gs) {
            const room = R.roomGroup;
            const H = this.H = buildHangar(room, R);
            H.dawnGain = 0.95;
            H.setDoors(1); H.setLamps(() => 1); H.setClock(4, 14, 52);
            dressForStart(room, H);
            this.plume = makePlume(H.jet);
            this.T0 = null; this.lineNo = 0; this.lastLine = ''; this.tick = 0;
            this.sfxDone = {};
            // tryckvågens damm inne i bergrummet, och avgasdiset som blir hängande över banan
            this.blast = []; for (let i = 0; i < 14; i++) { const p = puff(0xcfd4dc, 2, 0); room.add(p); this.blast.push(p); }
            this.trail = []; for (let i = 0; i < 9; i++) { const p = puff(0xe6c8a8, 5, 0); const c = along(22 + i * 10); p.position.set(c[0], 1.4, c[1]); room.add(p); this.trail.push(p); }
            // Utsidan: ljuset som faller ut ur porten, tallar vid bergets fot och morgondimma över fältet
            const ext = this.ext = new T.Group(); ext.visible = false; H.outside.add(ext);
            const spillTex = canvasTexture(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.1, 0, w / 2, h * 0.1, h * 0.9); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
            const spill = new T.Mesh(new T.PlaneGeometry(26, 20), new T.MeshBasicMaterial({ map: spillTex, color: 0xffd89a, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
            spill.rotation.x = -Math.PI / 2; spill.rotation.z = Math.PI; spill.position.set(8, 0.03, -24.4); ext.add(spill);
            const portal = glowSprite(0xffd89a, 22, 0.3); portal.position.set(8, 4.4, -15.2); ext.add(portal);
            const pine = new T.MeshBasicMaterial({ color: 0x0b1210 });
            for (let i = 0; i < 34; i++) {
                const left = i % 2 === 0, x = left ? -8 - Math.random() * 62 : 40 + Math.random() * 46, z = -17 - Math.random() * 12, hh = 6 + Math.random() * 7;
                const tr = cone(ext, 1.6 + Math.random() * 1.4, hh, x, hh / 2 - 0.3, z, pine, 6); tr.castShadow = false; tr.receiveShadow = false;
            }
            this.mist = [];
            for (let i = 0; i < 9; i++) { const m = puff(0xd8b8a0, 46 + Math.random() * 30, 0.1 + Math.random() * 0.06); const c = along(50 + i * 24, (i % 2 ? 1 : -1) * (26 + Math.random() * 40)); m.position.set(c[0], 2.2 + Math.random() * 1.5, c[1]); ext.add(m); this.mist.push(m); }
            H.gloss(true);
            H.shafts.set(1, 0, 0.9);
            this.plume.set(0, 0, 0);
        },
        sequence: [
            ['berattare', 'Klockan fyra och fjorton, tisdagen den nittonde september nittonhundrasextioett.'],
            ['conny', 'Nyckeln i låset. Bränslepump. Tändning. Lasse... vilken ä efterbrännkammarn?'],
            ['lasse', 'Enligt instruktionen: den stora röda spaken som det står RÖR EJ på.'],
            ['conny', 'Då rör vi den.'],
            ['berattare', 'Klockan fyra och femton dånade Tors Vrede ut i gryningen. I en villa i Linköping ringde en väckarklocka, dovt och kladdigt, utan att någon hörde den.']
        ],
        onDone(c) { c.go('scene5_flyg_kobenhavn'); },
        update(dt, t) {
            const H = this.H, gs = window.GameState, A = window.AudioEngine, R = window.Renderer, FX = window.PostFX;
            const once = (k, at, fn) => { if (at && !this.sfxDone[k]) { this.sfxDone[k] = 1; fn(); } };

            // Vilken replik hörs just nu? Efterbrännkammaren tänds när Conny har sagt "Då rör vi den."
            const line = gs.subtitle && gs.subtitle.active ? gs.subtitle.text : '';
            if (line && line !== this.lastLine) {
                this.lastLine = line;
                if (line.indexOf('Nyckeln i låset') === 0) this.lineNo = Math.max(this.lineNo, 1);
                else if (line.indexOf('Enligt instruktionen') === 0) this.lineNo = Math.max(this.lineNo, 2);
                else if (line.indexOf('Då rör vi den') === 0) this.lineNo = Math.max(this.lineNo, 3);
                else if (line.indexOf('Klockan fyra och femton') === 0) this.lineNo = Math.max(this.lineNo, 4);
            }
            if (this.T0 === null && t >= 6.5 && (this.lineNo >= 4 || this._pendingDone || t > 45)) this.T0 = t;
            const u = this.T0 === null ? -1 : t - this.T0;

            // Klockan: sekundvisaren går mot tolv, minutvisaren slår om med ett litet överslag
            if (u < 0) { const sec = Math.floor(31 + t) % 60; if (sec !== this.tick) { this.tick = sec; H.setClock(4, 14, sec); } }
            else if (u < 1.2) {
                const mm = u < 0.4 ? 14 : 15 + 0.3 * Math.exp(-(u - 0.4) * 14) * Math.cos((u - 0.4) * 40);
                H.setClock(4, mm, u < 0.4 ? 58 + u * 5 : (u - 0.4) * 1.0);
            }
            once('clack', u >= 0.4, () => A && A.playSFX('relay_clack'));
            once('roar', u >= 1.4, () => A && A.playSFX('jet_roar'));
            once('roar2', u >= 7.4, () => A && A.playSFX('jet_roar'));

            // Motorn: varvar upp medan pojkarna läser checklistan, efterbrännkammare vid T0 + 1,4 s
            const idle = clamp01((t - 3.4) / 3);
            const burn = u < 1.4 ? 0 : Math.min(1.25, 0.3 + (u - 1.4) * 0.5);
            const flash = u >= 1.4 ? Math.exp(-(u - 1.4) * 5) : 0;       // tändningsblixten
            this.plume.set(idle, burn + flash * 0.5, t);

            // Rullningen: bromsarna släpps vid T0 + 3,6 s. En aning åt höger, så att vingspetsarna går fria från portstolparna.
            let d = 0; if (u > 3.6) { const v = u - 3.6; d = 0.5 * 3.0 * v * v; }
            const p = along(d, 0.35 * ease(0, 6, d));
            let y = JET_POS[1], pitch = 0.012 * Math.min(1, burn) * (1 - ease(0, 1.5, d)) - 0.07 * ease(78, 95, d);
            if (d > 95) { const over = d - 95; y += over * 0.22; pitch -= Math.min(0.23, over * 0.006); }
            const rumble = (idle * 0.003 + Math.min(1, burn) * 0.008) * (1 - ease(90, 110, d));
            H.jet.position.set(p[0], y + Math.sin(t * 61) * rumble, p[1]);
            H.jet.rotation.x = pitch;
            const gear = H.jet.userData.gear;
            if (gear) { const up = ease(7, 13, y - JET_POS[1]); gear.scale.y = 1 - 0.95 * up; gear.visible = up < 0.98; }
            H.jetShadow.position.set(p[0], 0.02, p[1]); H.jetShadow.material.opacity = Math.max(0, 0.34 - (y - JET_POS[1]) * 0.03);

            // Ljuset: strålarna genom portarna, lamporna som pendlar i tryckvågen
            const inside = 1 - ease(18, 34, d);
            H.shafts.set(1, t, 0.9);
            H.swayLamps((0.02 * idle + 0.1 * Math.min(1, burn)) * inside + 0.03 * (1 - inside), t * (1 + burn));
            if (burn > 0) H.setLamps(i => 0.82 + 0.18 * Math.sin(t * 23 + i * 1.7) * inside);
            H.beacons.forEach((b, i) => { const on = Math.sin(t * 7 + i * Math.PI) > 0; b.l.intensity = on ? 1.6 : 0; b.b.material.color.setHex(on ? 0xffb040 : 0x6a3a10); });

            // Värmedaller bakom utloppet
            if (FX && FX.setHeat && R && R.camera) {
                this._hp = this._hp || new T.Vector3();
                const back = 0.6 + 5.4 * Math.min(1, burn), front = u >= 7.4 && u < 10.6;
                // Framifrån ligger hettan bakom planet. Då dallrar bara luften närmast banan, inte vingar och fena.
                if (front) this._hp.set(p[0] - DIR[0] * 9, 0.7, p[1] - DIR[1] * 9);
                else this._hp.set(p[0] - DIR[0] * (8.2 + back), y + 0.25, p[1] - DIR[1] * (8.2 + back));
                R.camera.updateMatrixWorld(); R.camera.matrixWorldInverse.copy(R.camera.matrixWorld).invert();
                FX.setHeat(this._hp, R.camera, front ? 1.5 : 1.2 + 4.4 * Math.min(1, burn), front ? 0.5 : idle * 0.22 + Math.min(1, burn) * 0.75);
            }

            // Tryckvågens damm inne i bergrummet
            const nz = [p[0] - DIR[0] * 8.6, p[1] - DIR[1] * 8.6];
            this.blast.forEach((q, i) => {
                if (burn <= 0 || d > 34) { q.material.opacity = 0; return; }
                const c = (t * 0.6 + i / this.blast.length) % 1, r = 1.5 + c * 14, sp = (i % 5 - 2) * 0.22 * r;
                q.position.set(nz[0] - DIR[0] * r + RIGHT[0] * sp, 0.6 + c * 1.9 + (i % 3) * 0.2, nz[1] - DIR[1] * r + RIGHT[1] * sp);
                q.scale.setScalar(1.2 + c * 5); q.material.opacity = 0.4 * Math.min(1, burn) * (1 - c) * Math.min(1, c * 6) * inside;
            });
            // Avgasdiset över banan där planet har dragit fram
            this.trail.forEach((q, i) => {
                const age = d - (22 + i * 10);
                q.material.opacity = age > 0 ? 0.26 * Math.exp(-age / 55) * Math.min(1, age / 6) : 0;
                if (age > 0) { q.scale.setScalar(5 + age * 0.09); q.position.y = 1.4 + age * 0.012; }
            });

            gs.webgl.cameraShake = u < 0 ? 0.004 * idle
                : u < 1.4 ? 0.006
                : u < 3.9 ? 0.03 + 0.03 * Math.min(1, burn)
                : u < 7.4 ? 0.02 + 0.07 * Math.exp(-Math.pow((d - 8) / 7, 2))
                : u < 10.6 ? 0.012 + 0.08 * ease(52, 74, d)
                : 0.03 * Math.exp(-Math.pow((d - 140) / 30, 2)) + 0.008;
            const outside = u >= 7.4;
            H.hills.visible = outside; this.ext.visible = outside;
            if (outside) this.mist.forEach((m, i) => { m.position.x += Math.sin(i * 1.3) * dt * 0.25; });
        }
    });
})();
