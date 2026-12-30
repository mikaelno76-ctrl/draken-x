/**
 * ============================================================================
 * DRAKEN X: TORS VREDE (1961) - KARAKTÄRER v3 (characters.js)
 *
 * v3 (nyår 2026): figurerna såg ut som ledade dockor. Nu är armar och ben hela stycken
 * som böjs mjukt i armbåge och knä, bålen har axlar, bröstkorg och midja, huvudet har
 * fått hals, och var och en har sitt eget sätt att stå, gå och gestikulera (se MANNER).
 *
 * v2: ersatte de gamla provdockorna med riktiga, ledade figurer:
 *   - Mjuka former (svarvade lemmar, ellipsoider) i stället för lådor/cylindrar
 *   - Ansikten med ögonglob, iris, glimt, ögonlock, ögonbryn, näsa, läppar, öron
 *   - Frisyrer: Lasses sidbena, Connys brylkräm-kalufs, Tant Karins knut, polisens skärmmössa
 *   - Konturlinje som följer formen (utåtvänd normal) i stället för uppskalade kopior
 *   - Kantljus (rim light) som lyfter figurerna från bakgrunden
 *   - Levande animation: gångcykel utan glidande fötter, andning, viktförskjutning,
 *     blinkningar, ögonrörelser, talgester, huvudnickningar, vänder sig mot den som pratar
 *
 * Publikt API (används av renderer.js):
 *   Characters.create(R, id, style)  -> actor (samma fält som förut)
 *   Characters.update(actor, state)  -> animerar en figur ett steg
 * ============================================================================
 */

window.Characters = (function () {
    'use strict';
    const T = THREE;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));

    // ------------------------------------------------------------------
    // Små byggstenar
    // ------------------------------------------------------------------
    function bake(geo, sx, sy, sz) {
        geo.applyMatrix4(new T.Matrix4().makeScale(sx, sy, sz));
        return geo;
    }

    function ell(material, rx, ry, rz, ws = 18, hs = 14) {
        const m = new T.Mesh(bake(new T.SphereGeometry(1, ws, hs), rx, ry, rz), material);
        m.castShadow = true;
        return m;
    }

    function lathe(material, pts, seg = 22, sx = 1, sz = 1) {
        const g = bake(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg), sx, 1, sz);
        const m = new T.Mesh(g, material);
        m.castShadow = true;
        return m;
    }

    // Avsmalnande kapsel som hänger nedåt från y=0 till y=-len
    function limb(material, r0, r1, len, seg = 16) {
        const pts = [];
        const n = 5;
        for (let i = 0; i <= n; i++) {
            const a = (i / n) * Math.PI / 2;
            pts.push([r1 * Math.sin(a), -len + r1 - r1 * Math.cos(a)]);
        }
        for (let i = 0; i <= n; i++) {
            const a = (i / n) * Math.PI / 2;
            pts.push([r0 * Math.cos(a), -r0 + r0 * Math.sin(a)]);
        }
        return lathe(material, pts, seg);
    }

    // Kontur: kopia av geometrin, förskjuten längs utjämnade normaler (inga gliptäcken)
    function outlineGeometry(geo, thickness) {
        const pos = geo.attributes.position;
        const nor = geo.attributes.normal;
        if (!pos || !nor) return null;
        const keyOf = (i) => Math.round(pos.getX(i) * 2000) + ',' + Math.round(pos.getY(i) * 2000) + ',' + Math.round(pos.getZ(i) * 2000);
        const acc = new Map();
        for (let i = 0; i < pos.count; i++) {
            const k = keyOf(i);
            let e = acc.get(k);
            if (!e) { e = [0, 0, 0]; acc.set(k, e); }
            e[0] += nor.getX(i); e[1] += nor.getY(i); e[2] += nor.getZ(i);
        }
        const out = geo.clone();
        const p2 = out.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const e = acc.get(keyOf(i));
            const len = Math.hypot(e[0], e[1], e[2]) || 1;
            p2.setXYZ(i, pos.getX(i) + e[0] / len * thickness, pos.getY(i) + e[1] / len * thickness, pos.getZ(i) + e[2] / len * thickness);
        }
        p2.needsUpdate = true;
        return out;
    }

    // Svetsa ihop normaler för koincidenta hörn (tar bort synliga sömmar på svarvade/deformerade former)
    function weldNormals(geo) {
        const pos = geo.attributes.position, nor = geo.attributes.normal;
        const keyOf = (i) => Math.round(pos.getX(i) * 2000) + ',' + Math.round(pos.getY(i) * 2000) + ',' + Math.round(pos.getZ(i) * 2000);
        const acc = new Map();
        for (let i = 0; i < pos.count; i++) {
            const k = keyOf(i);
            let e = acc.get(k);
            if (!e) { e = [0, 0, 0]; acc.set(k, e); }
            e[0] += nor.getX(i); e[1] += nor.getY(i); e[2] += nor.getZ(i);
        }
        for (let i = 0; i < pos.count; i++) {
            const e = acc.get(keyOf(i));
            const len = Math.hypot(e[0], e[1], e[2]) || 1;
            nor.setXYZ(i, e[0] / len, e[1] / len, e[2] / len);
        }
        nor.needsUpdate = true;
        return geo;
    }

    // Huvudform i ett stycke: rund hjässa som smalnar av mot hakan (ingen söm mellan skalle och käke)
    function headGeometry(rx, ry, rz, taper, lengthen) {
        const g = new T.SphereGeometry(1, 40, 30);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
            let xx = x * rx, yy = y * ry, zz = z * rz;
            if (y < 0) {
                const k = Math.pow(-y, 1.5);
                xx *= 1 - taper * k;
                zz *= 1 - 0.10 * k;
                yy *= 1 + lengthen * k;
            }
            p.setXYZ(i, xx, yy, zz);
        }
        g.computeVertexNormals();
        return weldNormals(g);
    }

    const OUTLINE_MAT = new T.MeshBasicMaterial({ color: 0x1b120c, side: T.BackSide });

    function outline(mesh, thickness = 0.008) {
        const g = outlineGeometry(mesh.geometry, thickness);
        if (!g) return mesh;
        const o = new T.Mesh(g, OUTLINE_MAT);
        o.raycast = () => {};
        o.castShadow = false;
        mesh.add(o);
        return mesh;
    }

    // Kantljus: tänder en svag glöd där ytan vetter bort från kameran
    function addRim(material, color = 0xffe0b0, strength = 0.32) {
        material.onBeforeCompile = (shader) => {
            shader.uniforms.uRimColor = { value: new T.Color(color) };
            shader.uniforms.uRimStrength = { value: strength };
            shader.fragmentShader = 'uniform vec3 uRimColor;\nuniform float uRimStrength;\n' + shader.fragmentShader.replace(
                '#include <emissivemap_fragment>',
                `#include <emissivemap_fragment>
                 float rimF = pow(1.0 - saturate(dot(normalize(normal), normalize(vViewPosition))), 2.8);
                 totalEmissiveRadiance += uRimColor * rimF * uRimStrength;`
            );
        };
        return material;
    }

    function std(color, o = {}) {
        const m = new T.MeshStandardMaterial({
            color,
            roughness: o.roughness !== undefined ? o.roughness : 0.7,
            metalness: o.metalness !== undefined ? o.metalness : 0.0,
            map: o.map || null,
            emissive: o.emissive !== undefined ? o.emissive : 0x000000
        });
        if (o.rim !== false) addRim(m, o.rimColor || 0xffe0b0, o.rimStrength !== undefined ? o.rimStrength : 0.30);
        return m;
    }

    const basic = (color) => new T.MeshBasicMaterial({ color });

    /**
     * Rör byggt av ringar: [{ y, w, d, df?, x?, z?, sq?, bw? }, ...].
     * w = halvbredd, d = halvdjup bakåt, df = halvdjup framåt, (x, z) = ringens mitt,
     * sq = tvärsnittets form (1 = ellips, lägre = kantigare), bw = benvikter vid skinning.
     * Med ringar i stället för svarvade profiler kan en kropp ha axlar som sluttar,
     * bröstkorg, midja och rygg, och en arm eller ett ben kan vara ett enda stycke.
     */
    function tube(rings, seg = 20, o = {}) {
        const cap = (r, dir, n = 4) => {
            const out = [], h = Math.min(r.w, r.d) * (o.capScale || 1);
            for (let i = 1; i <= n; i++) {
                const a = i / n * Math.PI / 2, k = Math.max(0.004, Math.cos(a));
                out.push(Object.assign({}, r, { y: r.y + dir * Math.sin(a) * h, w: r.w * k, d: r.d * k, df: r.df !== undefined ? r.df * k : undefined }));
            }
            return out;
        };
        const dirOf = (a, b) => Math.sign(b.y - a.y) || 1;
        let list = rings.slice();
        const n0 = list.length;
        if (o.capEnd) list = list.concat(cap(list[n0 - 1], dirOf(list[n0 - 2], list[n0 - 1])));
        if (o.capStart) list = cap(list[0], -dirOf(list[0], list[1])).reverse().concat(list);
        const pos = [], uv = [], idx = [], sI = [], sW = [], skinnedGeo = rings.some(r => r.bw);
        list.forEach((r, j) => {
            const e = r.sq || o.sq || 1;
            for (let i = 0; i <= seg; i++) {
                const a = i / seg * Math.PI * 2, cx = Math.sin(a), cz = Math.cos(a);
                const px = Math.sign(cx) * Math.pow(Math.abs(cx), e), pz = Math.sign(cz) * Math.pow(Math.abs(cz), e);
                pos.push((r.x || 0) + px * r.w, r.y, (r.z || 0) + pz * (cz >= 0 && r.df !== undefined ? r.df : r.d));
                uv.push(i / seg, j / (list.length - 1));
                if (skinnedGeo) { const b = r.bw || [1, 0, 0]; sI.push(0, 1, b[2] ? 2 : 0, 0); sW.push(b[0], b[1] || 0, b[2] || 0, 0); }
            }
        });
        const up = dirOf(list[0], list[list.length - 1]) > 0;
        for (let j = 0; j < list.length - 1; j++) for (let i = 0; i < seg; i++) {
            const a = j * (seg + 1) + i, b = a + seg + 1;
            if (up) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        if (skinnedGeo) { geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(sI, 4)); geo.setAttribute('skinWeight', new T.Float32BufferAttribute(sW, 4)); }
        geo.setIndex(idx);
        geo.computeVertexNormals();
        return weldNormals(geo);
    }

    const OUTLINE_SKIN = new T.MeshBasicMaterial({ color: 0x1b120c, side: T.BackSide, skinning: true });

    /**
     * Lem i ett stycke som böjs mjukt över sina leder (armbåge, knä, axel).
     * Binds till skelettet sist i create(), när hela figuren hänger ihop.
     */
    // I den här three-versionen kan ett material inte delas mellan en stel yta och en som böjs
    // (det program som byggs först vinner), så varje lem får en egen tvilling av tygets material.
    const SKIN_TWIN = new WeakMap();
    function skinTwin(material) {
        let c = SKIN_TWIN.get(material);
        if (!c) {
            c = material.clone();
            c.onBeforeCompile = material.onBeforeCompile;
            c.skinning = true;
            SKIN_TWIN.set(material, c);
        }
        return c;
    }
    function skinned(rings, material, bones, seg = 16, o = {}, thickness = 0.007) {
        const mesh = new T.SkinnedMesh(tube(rings, seg, o), skinTwin(material));
        mesh.castShadow = true; mesh.frustumCulled = false; mesh.userData.bones = bones;
        const hull = new T.SkinnedMesh(outlineGeometry(mesh.geometry, thickness), OUTLINE_SKIN);
        hull.frustumCulled = false; hull.raycast = () => {};
        mesh.userData.hull = hull;
        return mesh;
    }

    // ------------------------------------------------------------------
    // Sätt att vara: hur var och en står, går, gestikulerar och ser ut i ansiktet.
    //   sway  hur mycket man flyttar vikten i vila        hip    stående på ett ben (0 = jämnt)
    //   chin  huvudets grundlutning (minus = hakan upp)   lean   bålens lutning (plus = framåt)
    //   arms  armarnas vila: hang | pockets | pocketR | back | hips | fold
    //   gest  gesternas storlek   tempo  gesternas takt   smile  grundleende   smirk  snett leende
    //   stride, swing, bounce, roll  gångens steglängd, armpendling, gung och vaggning
    //   idle  småsaker man gör när inget händer: think (handen mot hakan), comb (stryker luggen), rock (vaggar på hälarna)
    // ------------------------------------------------------------------
    const MANNER = {
        lugn:      { sway: 1.0, hip: 0.0, chin: 0.0, lean: 0.0, arms: 'hang', gest: 1.0, tempo: 1.0, smile: 0.15, smirk: 0, stride: 1.0, swing: 1.0, bounce: 1.0, roll: 1.0 },
        kaxig:     { sway: 1.3, hip: 0.75, chin: -0.07, lean: -0.035, arms: 'pockets', gest: 1.25, tempo: 1.15, smile: 0.4, smirk: 0.55, stride: 1.08, swing: 1.3, bounce: 1.25, roll: 1.6, idle: 'comb' },
        tankfull:  { sway: 0.7, hip: 0.15, chin: 0.035, lean: 0.02, arms: 'hang', gest: 0.75, tempo: 0.9, smile: 0.2, smirk: 0, stride: 1.0, swing: 0.9, bounce: 0.9, roll: 0.9, idle: 'think' },
        farbror:   { sway: 0.6, hip: 0.0, chin: 0.045, lean: 0.07, arms: 'back', gest: 0.6, tempo: 0.8, smile: 0.35, smirk: 0, stride: 0.86, swing: 0.5, bounce: 0.8, roll: 0.8 },
        president: { sway: 0.5, hip: 0.25, chin: -0.03, lean: 0.0, arms: 'pocketR', gest: 0.9, tempo: 1.0, smile: 0.4, smirk: 0.15, stride: 1.05, swing: 0.8, bounce: 1.0, roll: 0.9, chop: true },
        marskalk:  { sway: 0.8, hip: 0.0, chin: -0.06, lean: -0.05, arms: 'hips', gest: 1.5, tempo: 0.9, smile: 0.7, smirk: 0, stride: 1.0, swing: 1.0, bounce: 1.1, roll: 1.3, wide: true },
        kejsare:   { sway: 0.15, hip: 0.0, chin: -0.02, lean: 0.0, arms: 'fold', gest: 0.35, tempo: 0.6, smile: 0.05, smirk: 0, stride: 0.8, swing: 0.4, bounce: 0.6, roll: 0.5 },
        husmor:    { sway: 0.9, hip: 0.3, chin: 0.0, lean: 0.0, arms: 'hips', gest: 1.0, tempo: 1.1, smile: 0.4, smirk: 0, stride: 0.9, swing: 0.7, bounce: 0.9, roll: 1.1 },
        konstapel: { sway: 0.5, hip: 0.0, chin: -0.04, lean: -0.02, arms: 'back', gest: 0.7, tempo: 0.9, smile: -0.15, smirk: 0, stride: 1.0, swing: 0.8, bounce: 1.0, roll: 0.9, idle: 'rock' },
        dam:       { sway: 0.8, hip: 0.25, chin: 0.0, lean: 0.0, arms: 'fold', gest: 0.7, tempo: 1.0, smile: 0.4, smirk: 0, stride: 0.82, swing: 0.5, bounce: 0.8, roll: 1.2 },
        soldat:    { sway: 0.6, hip: 0.35, chin: -0.03, lean: 0.0, arms: 'hang', gest: 0.6, tempo: 0.9, smile: -0.1, smirk: 0, stride: 1.0, swing: 0.9, bounce: 1.0, roll: 1.0 }
    };
    function mannerOf(id, kind, style) {
        const m = style.manner || (id === 'conny' ? 'kaxig' : id === 'lasse' ? 'tankfull'
            : style.portrait === 'erlander' ? 'farbror' : style.portrait === 'kennedy' ? 'president'
            : id === 'tito' ? 'marskalk' : id === 'kejsare' ? 'kejsare' : id === 'mamma' ? 'husmor'
            : kind === 'cop' ? 'konstapel' : kind === 'merc' ? 'soldat' : kind === 'woman' ? 'dam' : 'lugn');
        return MANNER[m] || MANNER.lugn;
    }
    // Armarnas vilolägen: [axel fram/bak, axelns vridning, axel ut, armbåge]. Tecknet för sidan läggs på i update().
    const ARM_REST = {
        hang:    [0.04, 0.0, 0.06, -0.18],
        pockets: [0.13, 0.50, 0.14, -0.74],      // tummarna i fickorna, armbågarna lite utåt
        back:    [0.39, 1.21, -0.03, -0.59],     // händerna på ryggen
        hips:    [0.22, 0.99, 0.49, -1.12],      // händerna i sidan
        fold:    [-0.11, 0.74, -0.13, -0.56],    // händerna knäppta framför sig
        think:   [-0.72, 0.66, -0.25, -2.22],    // handen mot hakan
        comb:    [-2.67, 0.88, 0.23, -0.98]      // handen genom luggen
    };


    // ------------------------------------------------------------------
    // Skapa en figur
    // ------------------------------------------------------------------
    function create(R, id, style = {}) {
        const kind = style && style.kind ? style.kind : id === 'mamma' ? 'woman' : id === 'polis' ? 'cop' : id.indexOf('merc') === 0 ? 'merc' : 'teen';
        const sc = style.shoulderScale || 1.0;
        const hs = style.heightScale || 1.0;
        const jawW = style.jawWidth || 0.95;
        const fabric = R && R.proceduralTextures ? R.proceduralTextures.fabric : null;

        const group = new T.Group();
        group.scale.set(1, hs, 1);
        // Allt utom klickyta och markskugga ligger i riggen, så att kroppen kan flytta vikten över ett ben
        const rig = new T.Group();
        group.add(rig);

        // ----- Material -----
        const skinHex = style.skinColor || (kind === 'cop' ? 0xe0a98a : 0xeeb792);
        const skin = std(skinHex, { roughness: 0.58, emissive: 0x2a0f06, rimStrength: 0.22 });
        const hairHex = style.hairColor || 0x7a5c32;
        const hair = std(hairHex, {
            roughness: style.pompadour ? 0.22 : 0.58,
            metalness: style.pompadour ? 0.25 : 0.0,
            rimStrength: style.pompadour ? 0.5 : 0.35
        });
        const jacketIsLeather = id === 'conny';
        const jacket = std(style.jacketColor || 0x4a525d, {
            map: jacketIsLeather ? null : fabric,
            roughness: jacketIsLeather ? 0.34 : 0.9,
            metalness: jacketIsLeather ? 0.12 : 0.0,
            rimStrength: jacketIsLeather ? 0.45 : 0.28
        });
        const shirt = std(style.shirtColor || 0xf2efe6, { roughness: 0.75 });
        const pants = std(style.pantsColor || 0x181c22, { map: fabric, roughness: 0.85 });
        const shoeMat = std(kind === 'cop' ? 0x0d0d0f : 0x2a1a10, { roughness: 0.38, metalness: 0.05, rimStrength: 0.4 });
        const soleMat = std(0x2c1d12, { roughness: 0.8, rim: false });
        const metal = std(0xe6c767, { roughness: 0.25, metalness: 0.85 });
        const lipMat = std(0xb5584f, { roughness: 0.5, rim: false });
        const mouthDark = basic(0x3a0f10);
        const sclera = basic(0xf4f0e8);
        const irisHex = style.eyeColor ? style.eyeColor : id === 'lasse' ? 0x3d7fc4 : id === 'conny' ? 0x5a3a1c : kind === 'woman' ? 0x5b7d5a : 0x4d6a82;
        const irisMat = basic(irisHex);
        const pupilMat = basic(0x0a0808);
        const glintMat = basic(0xffffff);

        // ================================================================
        // UNDERKROPP: bäcken + ben
        // Skelettets mått är desamma som i v2 (sittställningar och knäfall bygger på dem),
        // men benen är nu ett enda stycke som böjs mjukt i knät.
        // ================================================================
        const lower = new T.Group();
        rig.add(lower);
        const skins = [];

        const HIP_Y = 0.92, KNEE = 0.455, SHIN = 0.375;
        const wide = 0.35 + 0.65 * sc;                       // bredden följer shoulderScale, men inte fullt ut
        const hipX = 0.104 * (0.6 + 0.4 * sc);
        const bareLegs = kind === 'woman';
        const legMat = bareLegs ? std(style.stockingColor || 0xe8b896, { roughness: 0.6 }) : pants;

        const pelvisW = (bareLegs ? 0.2 : 0.205) * (0.6 + 0.4 * sc);
        const pelvis = new T.Mesh(tube([
            { y: -0.1, w: pelvisW * 0.6, d: 0.09 }, { y: -0.05, w: pelvisW * 0.96, d: 0.112 }, { y: 0.0, w: pelvisW, d: 0.138 },
            { y: 0.06, w: pelvisW * 0.96, d: 0.138 }, { y: 0.11, w: pelvisW * 0.9, d: 0.13 }], 22, { capStart: true, capEnd: true, capScale: 0.2 }), bareLegs ? std(style.skirtColor || style.pantsColor || 0x3b4d5e, { roughness: 0.85, map: fabric }) : pants);
        pelvis.position.y = HIP_Y + 0.01;
        pelvis.castShadow = true;
        lower.add(pelvis);

        const buildLeg = (isLeft) => {
            const s = isLeft ? -1 : 1;
            const hip = new T.Bone();
            hip.position.set(s * hipX, HIP_Y, 0);
            const knee = new T.Bone();
            knee.position.set(0, -KNEE, 0);
            hip.add(knee);

            const r = bareLegs
                ? { top: 0.096, mid: 0.088, knee: 0.062, calf: 0.069, low: 0.052, ankle: 0.043, end: -KNEE - SHIN + 0.012 }
                : { top: 0.108, mid: 0.1, knee: 0.087, calf: 0.084, low: 0.08, ankle: 0.079, end: -KNEE - SHIN + 0.014 };   // byxan vilar på skon
            const rings = [], blend = 0.085;
            const add = (y, rad, z = 0) => { const k = clamp((-KNEE + blend - y) / (2 * blend), 0, 1); rings.push({ y, w: rad, d: rad * (bareLegs ? 1 : 1.05), z, bw: [1 - k, k] }); };
            const topR = bareLegs ? r.top : Math.max(r.top, hipX + 0.009);   // låren möts i grenen, också på den som är bred
            add(0.03, topR * 0.9); add(-0.03, topR); add(-0.13, topR * 0.99); add(-0.21, (topR + r.mid) / 2 + 0.003); add(-0.28, r.mid);
            for (let y = -KNEE + 0.1; y >= -KNEE - 0.1001; y -= 0.025) {
                const u = (y + KNEE) / 0.1;
                add(y, r.knee + (u > 0 ? (r.mid - r.knee) * u * 0.6 : (r.calf - r.knee) * -u * 0.75), u < 0 ? 0.004 * u : 0);
            }
            add(-KNEE - 0.17, r.calf, -0.008); add(-KNEE - 0.27, r.low, -0.004); add(r.end, r.ankle);
            const leg = skinned(rings, legMat, [hip, knee], 16, { capStart: true });
            leg.position.copy(hip.position); leg.userData.hull.position.copy(hip.position);
            rig.add(leg, leg.userData.hull);
            skins.push(leg);

            // Uppvikt jeansslag på Conny
            if (id === 'conny') {
                const cuff = lathe(std(0x3c5a85, { roughness: 0.9 }), [[0.079, -0.362], [0.09, -0.362], [0.092, -0.285], [0.082, -0.285]], 16);
                knee.add(cuff);
            }

            // Fot/sko
            const foot = new T.Group();
            foot.position.set(0, -SHIN, 0);
            const upper = ell(shoeMat, 0.066, 0.056, 0.155);
            upper.position.set(0, -0.034, 0.058);
            outline(upper, 0.006);
            const toe = ell(shoeMat, 0.062, 0.042, 0.085);
            toe.position.set(0, -0.057, 0.155);
            const sole = new T.Mesh(bake(new T.BoxGeometry(1, 1, 1), 0.112, 0.016, 0.3), soleMat);
            sole.position.set(0, -0.092, 0.068);
            const heel = new T.Mesh(bake(new T.BoxGeometry(1, 1, 1), 0.086, 0.028, 0.075), soleMat);
            heel.position.set(0, -0.092, -0.062);
            foot.add(upper, toe, sole, heel);
            knee.add(foot);

            hip.userData = { knee, foot };
            return hip;
        };
        const legL = buildLeg(true);
        const legR = buildLeg(false);
        rig.add(legL, legR);

        // Kjol för Tant Karin
        if (kind === 'woman') {
            const skirtPts = style.dress === 'long'
                ? [[0.0, 0.07], [0.37, 0.07], [0.38, 0.16], [0.33, 0.5], [0.25, 0.8], [0.188, 0.99], [0.0, 0.99]]
                : [[0.0, 0.50], [0.285, 0.50], [0.305, 0.62], [0.265, 0.78], [0.188, 0.99], [0.0, 0.99]];
            const skirt = lathe(std(style.skirtColor || style.pantsColor || 0x3b4d5e, { roughness: 0.85, map: fabric }),
                skirtPts, 26, 1.02, 0.86);
            skirt.position.y = 0.0;
            outline(skirt, 0.007);
            lower.add(skirt);
        }

        // ================================================================
        // ÖVERKROPP (vrids kring midjan)
        // ================================================================
        const WAIST = 1.0;
        const upperBody = new T.Group();
        upperBody.position.set(0, WAIST, 0);
        rig.add(upperBody);

        const torsoGroup = new T.Group();
        torsoGroup.position.set(0, 0.333, 0);
        upperBody.add(torsoGroup);

        // Bålen byggs av ringar: [höjd, halvbredd, halvdjup bak, halvdjup fram]. Axlarna sluttar,
        // bröstkorgen är djupast framtill och jackan går ner över byxlinningen.
        const TORSO = kind === 'woman'
            ? [[-0.38, 0.198, 0.132], [-0.31, 0.2, 0.136], [-0.2, 0.174, 0.122], [-0.07, 0.188, 0.134, 0.158], [0.06, 0.208, 0.138, 0.172], [0.16, 0.216, 0.13, 0.148], [0.235, 0.21, 0.116], [0.288, 0.142, 0.094], [0.33, 0.082, 0.078]]
            : [[-0.43, 0.208, 0.146], [-0.37, 0.222, 0.155], [-0.2, 0.216, 0.148], [-0.04, 0.23, 0.152, 0.162], [0.09, 0.248, 0.15, 0.166], [0.19, 0.254, 0.14, 0.15], [0.25, 0.246, 0.124], [0.297, 0.172, 0.1], [0.33, 0.09, 0.08]];
        const SQ = 0.86;                                     // lätt kantigt tvärsnitt, som ett klätt bröst och inte en tunna
        const torsoRings = TORSO.map(([y, w, d, df]) => ({ y, w: w * wide, d, df: df === undefined ? d : df, sq: SQ }));
        const torso = new T.Mesh(tube(torsoRings, 28, { capEnd: true, capScale: 0.3 }), jacket);
        torso.castShadow = true;
        outline(torso, 0.008);
        torsoGroup.add(torso);

        // jackans halvbredd (x) och halvdjup framåt (z) vid höjden y
        const halfW = (y) => {
            for (let i = 0; i < torsoRings.length - 1; i++) {
                const a = torsoRings[i], b = torsoRings[i + 1];
                if (y >= a.y && y <= b.y) { const k = (y - a.y) / Math.max(1e-6, b.y - a.y); return [a.w + (b.w - a.w) * k, a.df + (b.df - a.df) * k]; }
            }
            return [0.22 * wide, 0.15];
        };
        // framsidans z vid (x, y), så att knappar och fickor sitter i ytan
        const front = (x, y, lift = 0.004) => { const hw = halfW(y), k = Math.min(0.97, Math.abs(x) / hw[0]); return hw[1] * Math.pow(1 - Math.pow(k, 2 / SQ), SQ / 2) + lift; };
        // band runt bålen mellan två höjder (linning, bälte, krage)
        const band = (y0, y1, grow, material, steps = 3) => {
            const rs = [];
            for (let i = 0; i <= steps; i++) { const y = y0 + (y1 - y0) * i / steps, hw = halfW(y), back = (() => { for (let q = 0; q < torsoRings.length - 1; q++) { const a = torsoRings[q], b = torsoRings[q + 1]; if (y >= a.y && y <= b.y) { const k = (y - a.y) / Math.max(1e-6, b.y - a.y); return a.d + (b.d - a.d) * k; } } return hw[1]; })(); rs.push({ y, w: hw[0] + grow, d: back + grow, df: hw[1] + grow, sq: SQ }); }
            const m = new T.Mesh(tube(rs, 28), material); m.castShadow = true; torsoGroup.add(m); return m;
        };
        const suit = kind === 'teen' && !!style.tie;         // herrar med slips bär kavaj, pojkarna blixtlåsjacka

        if (kind === 'teen' || kind === 'cop' || kind === 'merc') {
            const dark = std(kind === 'cop' ? 0x0f1726 : 0x1b2a3c, { roughness: 0.7, rim: false });
            if (suit) {
                // Kavaj: skjortbröst i V, slag och två knappar
                const v = new T.Shape(); v.moveTo(-0.062, 0.31); v.lineTo(0.062, 0.31); v.lineTo(0, 0.04); v.closePath();
                const bib = new T.Mesh(new T.ShapeGeometry(v), shirt);
                bib.position.z = front(0, 0.2, 0.012); bib.rotation.x = -0.06;
                torsoGroup.add(bib);
                [-1, 1].forEach(s => {
                    const lap = new T.Mesh(new T.BoxGeometry(0.062, 0.3, 0.016), jacket);
                    lap.position.set(s * 0.058, 0.165, front(0.05, 0.17, 0.014));
                    lap.rotation.set(-0.05, s * 0.25, s * 0.215);
                    outline(lap, 0.004);
                    torsoGroup.add(lap);
                });
                [-0.04, -0.15].forEach(yy => { const b = new T.Mesh(new T.SphereGeometry(0.013, 8, 8), dark); b.position.set(0.012, yy, front(0.012, yy, 0.006)); torsoGroup.add(b); });
                const edge = new T.Mesh(new T.BoxGeometry(0.008, 0.36, 0.006), dark);
                edge.position.set(0.0, -0.2, front(0, -0.2, 0.003)); torsoGroup.add(edge);
            } else if (kind !== 'cop') {
                // Blixtlås, stickad linning och en dragkedjetapp
                for (let yy = -0.36; yy <= 0.245; yy += 0.05) {
                    const seg = new T.Mesh(new T.BoxGeometry(0.018, 0.052, 0.01), dark);
                    seg.position.set(0, yy + 0.025, front(0, yy + 0.025, 0.001));
                    torsoGroup.add(seg);
                }
                const tab = new T.Mesh(new T.BoxGeometry(0.02, 0.04, 0.012), metal);
                tab.position.set(0, 0.235, front(0, 0.235, 0.008)); torsoGroup.add(tab);
                band(-0.435, -0.37, 0.006, std(style.jacketColor !== undefined ? new T.Color(style.jacketColor).multiplyScalar(0.62).getHex() : 0x2d333b, { roughness: 0.95, rim: false }));
            }
            if (kind === 'cop') {
                // Mässingsknappar och bälte
                [-0.30, -0.18, -0.06, 0.06, 0.18].forEach(yy => {
                    [-0.06, 0.06].forEach(xx => {
                        const b = new T.Mesh(new T.SphereGeometry(0.016, 8, 8), metal);
                        b.position.set(xx, yy, front(xx, yy, 0.004));
                        torsoGroup.add(b);
                    });
                });
                band(-0.31, -0.25, 0.007, std(0x070707, { roughness: 0.4 }), 2);
                const buckle = new T.Mesh(new T.BoxGeometry(0.065, 0.065, 0.02), metal);
                buckle.position.set(0, -0.28, front(0, -0.28, 0.012));
                torsoGroup.add(buckle);
            } else {
                // Fickor
                [-1, 1].forEach(s => {
                    const px = s * halfW(-0.22)[0] * 0.56;
                    const pocket = new T.Mesh(new T.BoxGeometry(0.1, 0.013, 0.012), std(0x0f1a28, { rim: false }));
                    pocket.position.set(px, suit ? -0.22 : -0.2, front(px, -0.21, 0.002));
                    pocket.rotation.y = s * 0.5;
                    pocket.rotation.z = suit ? 0 : -s * 0.3;
                    torsoGroup.add(pocket);
                });
            }
        }

        if (kind === 'woman' ? style.apron !== false : !!style.apron) {
            // Förkläde med ficka
            const apronGeo = bake(new T.LatheGeometry([[0.29, 0.54], [0.292, 0.62], [0.268, 0.78], [0.208, 0.96], [0.2, 0.985]].map(q => new T.Vector2(q[0] + 0.008, q[1])), 20, -0.62, 1.24), 1.02, 1, 0.87);
            const apron = new T.Mesh(apronGeo, std(0xf3efe2, { roughness: 0.85, rim: false }));
            apron.material.side = T.DoubleSide;
            lower.add(apron);
            // bröstlapp och band
            if (kind === 'woman') {
                const bibA = new T.Mesh(new T.BoxGeometry(0.2, 0.2, 0.01), apron.material);
                bibA.position.set(0, -0.2, front(0, -0.2, 0.008)); torsoGroup.add(bibA);
                band(-0.325, -0.295, 0.006, apron.material, 1);
            }
        }
        if (kind === 'woman' && style.pearls !== false) {
            const pearls = new T.Group();
            for (let i = 0; i < 11; i++) {
                const p = new T.Mesh(new T.SphereGeometry(0.011, 8, 8), std(0xf6f1e6, { roughness: 0.2, metalness: 0.2 }));
                const ang = -0.9 + (i / 10) * 1.8, px = Math.sin(ang) * 0.085, py = 0.3 - Math.cos(ang) * 0.065 + 0.045;
                p.position.set(px, py, Math.max(0.06, front(px, Math.min(0.32, py), 0.008)));
                pearls.add(p);
            }
            torsoGroup.add(pearls);
        }

        // Krage: skjortkrage som tittar fram + jackans krage
        const neckBase = 0.325;
        const shirtCollar = lathe(shirt, [[0.066, neckBase - 0.035], [0.09, neckBase - 0.035], [0.092, neckBase + 0.04], [0.07, neckBase + 0.046]], 20);
        shirtCollar.scale.z = 0.96;
        torsoGroup.add(shirtCollar);
        if (kind !== 'woman') {
            if (!suit) {
                // Jackkrage: Connys skinnkrage står uppfälld, de andras ligger ner
                const up = id === 'conny';
                [-1, 1].forEach(s => {
                    const lap = new T.Mesh(new T.BoxGeometry(0.1, up ? 0.11 : 0.075, 0.018), jacket);
                    lap.position.set(s * 0.078, neckBase + (up ? 0.012 : -0.035), up ? 0.062 : 0.098);
                    lap.rotation.set(up ? -0.25 : 0.5, s * (up ? 0.75 : 0.4), s * (up ? -0.25 : -0.5));
                    outline(lap, 0.004);
                    torsoGroup.add(lap);
                });
                if (up) { const backC = lathe(jacket, [[0.085, neckBase - 0.03], [0.105, neckBase - 0.03], [0.112, neckBase + 0.07], [0.094, neckBase + 0.075]], 18); backC.scale.z = 0.9; backC.position.z = -0.012; torsoGroup.add(backC); }
            }
            if (kind === 'cop' || style.tie) {
                const tieM = std(style.tie || 0x14182c, { roughness: 0.5, rim: false });
                const knot = new T.Mesh(new T.BoxGeometry(0.038, 0.034, 0.02), tieM);
                knot.position.set(0, 0.288, front(0, 0.27, 0.022)); torsoGroup.add(knot);
                const blade = new T.Mesh(bake(new T.CylinderGeometry(0.03, 0.017, 0.2, 4), 1, 1, 0.3), tieM);
                blade.rotation.y = Math.PI / 4; blade.position.set(0, 0.172, front(0, 0.17, 0.02)); torsoGroup.add(blade);
            }
        }

        // ----- Armar: ett stycke från axel till handled, mjuk armbåge, axeln sitter i kroppen -----
        const sleeveMat = kind === 'woman' ? std(style.jacketColor || 0xb84a39, { roughness: 0.8, map: fabric }) : jacket;
        const SH_Y = 0.546, UARM = 0.335, FARM = 0.3;
        const shX = 0.254 * wide - 0.008;
        const buildArm = (isLeft) => {
            const s = isLeft ? -1 : 1;
            const anchor = new T.Bone();                       // sitter still i bålen: ger axeln en mjuk övergång
            anchor.position.set(s * shX, SH_Y, 0);
            const shoulder = new T.Bone();
            shoulder.position.copy(anchor.position);
            const elbow = new T.Bone();
            elbow.position.set(0, -UARM, 0);
            shoulder.add(elbow);
            upperBody.add(anchor);

            const fem = kind === 'woman' ? 0.88 : 1;
            const r = [0.08 * fem, 0.074 * fem, 0.063 * fem, 0.059 * fem, 0.05 * fem];
            const rings = [], blend = 0.07;
            const add = (y, rad, top = 0) => { const k = clamp((-UARM + blend - y) / (2 * blend), 0, 1); rings.push({ y, w: rad, d: rad, bw: [(1 - k) * (1 - top), k, top] }); };
            add(0.04, r[0] * 0.82, 0.65); add(0.0, r[0], 0.4); add(-0.07, r[0] * 0.97, 0.12); add(-0.18, r[1]);
            for (let y = -UARM + 0.075; y >= -UARM - 0.0751; y -= 0.025) { const u = (y + UARM) / 0.075; add(y, r[2] + (u > 0 ? (r[1] - r[2]) * u * 0.5 : 0)); }
            add(-UARM - 0.15, r[3]); add(-UARM - FARM + 0.03, r[4] + 0.008);
            const arm = skinned(rings, sleeveMat, [shoulder, elbow, anchor], 14, { capStart: true, capScale: 0.62 });
            arm.position.copy(shoulder.position); arm.userData.hull.position.copy(shoulder.position);
            upperBody.add(arm, arm.userData.hull);
            skins.push(arm);

            // Manschett
            const cuffMat = kind === 'cop' ? sleeveMat : shirt;
            const cuff = lathe(cuffMat, [[0.048 * fem, -FARM + 0.012], [0.058 * fem, -FARM + 0.012], [0.061 * fem, -FARM + 0.05], [0.053 * fem, -FARM + 0.05]], 14);
            elbow.add(cuff);

            // Hand: handflatan vänd mot låret, tummen framåt, fingrarna lätt krökta
            const hand = new T.Group();
            hand.position.set(0, -FARM - 0.015, 0);
            const palm = ell(skin, 0.023, 0.05, 0.039, 12, 10);
            palm.position.y = -0.034;
            outline(palm, 0.005);
            const fingers = ell(skin, 0.02, 0.043, 0.035, 12, 10);
            fingers.position.set(-s * 0.008, -0.09, -0.002);
            fingers.rotation.z = -s * 0.32;
            outline(fingers, 0.004);
            const thumb = ell(skin, 0.014, 0.031, 0.014, 8, 8);
            thumb.position.set(-s * 0.006, -0.046, 0.04);
            thumb.rotation.set(0.6, 0, 0);
            hand.add(palm, fingers, thumb);
            elbow.add(hand);

            shoulder.userData = { elbow, hand };
            return shoulder;
        };
        const armL = buildArm(true);
        const armR = buildArm(false);
        upperBody.add(armL, armR);

        // ----- Hals -----
        const neck = new T.Mesh(tube([{ y: 0.6, w: 0.07, d: 0.07 }, { y: 0.665, w: 0.06, d: 0.063 }, { y: 0.78, w: 0.057, d: 0.06 }], 14), skin);
        neck.castShadow = true;
        upperBody.add(neck);

        // ================================================================
        // HUVUD
        // ================================================================
        const headGroup = new T.Group();
        headGroup.position.set(0, 0.965, 0.012);
        headGroup.scale.setScalar(1.0);
        upperBody.add(headGroup);

        const SK = { rx: 0.186 * jawW, ry: 0.215, rz: 0.200 };
        const skullZ = (x, y) => {
            const t = 1 - (x / SK.rx) * (x / SK.rx) - (y / SK.ry) * (y / SK.ry);
            return SK.rz * Math.sqrt(Math.max(0.02, t));
        };

        const skull = new T.Mesh(headGeometry(SK.rx, SK.ry, SK.rz, id === 'conny' ? 0.26 : 0.34, 0.13), skin);
        skull.castShadow = true;
        outline(skull, 0.007);
        headGroup.add(skull);

        // Öron
        [-1, 1].forEach(s => {
            const ear = ell(skin, 0.026, 0.05, 0.03, 10, 10);
            ear.position.set(s * (SK.rx + 0.004), -0.005, -0.005);
            outline(ear, 0.004);
            headGroup.add(ear);
        });

        // Näsa
        const nose = ell(skin, 0.022, 0.036, 0.028, 12, 10);
        nose.position.set(0, -0.025, skullZ(0, -0.025) + 0.012);
        nose.rotation.x = 0.32;
        headGroup.add(nose);
        const noseTip = ell(skin, 0.021, 0.018, 0.021, 10, 8);
        noseTip.position.set(0, -0.058, skullZ(0, -0.05) + 0.045);
        headGroup.add(noseTip);

        // Ögon (egna grupper så de kan titta åt olika håll)
        const eyes = [];
        const eyelids = [];
        const eyebrows = [];
        let cigTip = null;
        // Ögonbrynen är mörkare än håret: annars försvinner minspelet på den som är blond eller gråhårig
        const browMat = std(new T.Color(hairHex).multiplyScalar(0.55).getHex(), { roughness: 0.8, rim: false });
        [-1, 1].forEach((s, idx) => {
            const ex = s * 0.072, ey = 0.028;
            const eyeCenterZ = skullZ(ex, ey) - 0.006;
            const eyeGroup = new T.Group();
            eyeGroup.position.set(ex, ey, eyeCenterZ);

            const ball = ell(sclera, 0.036, 0.031, 0.03, 14, 12);
            const iris = ell(irisMat, 0.0185, 0.0185, 0.008, 14, 10);
            iris.position.z = 0.0245;
            const pupil = ell(pupilMat, 0.0095, 0.0095, 0.006, 10, 8);
            pupil.position.z = 0.0295;
            const glint = ell(glintMat, 0.0055, 0.0055, 0.004, 8, 6);
            glint.position.set(0.008, 0.008, 0.0325);
            eyeGroup.add(ball, iris, pupil, glint);
            headGroup.add(eyeGroup);
            eyes.push(eyeGroup);

            // Övre ögonlock (kupol som roteras fram över ögat vid blinkning)
            const lid = new T.Mesh(new T.SphereGeometry(0.0385, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), skin);
            lid.scale.set(1.0, 0.95, 1.0);
            lid.position.copy(eyeGroup.position);
            lid.rotation.x = -0.38;
            headGroup.add(lid);
            eyelids.push(lid);

            // Ögonbryn
            const brow = ell(browMat, 0.045, 0.011, 0.0135, 10, 8);
            brow.position.set(ex, 0.085, skullZ(ex, 0.085) + 0.002);
            brow.rotation.z = -s * 0.10;
            brow.rotation.x = -0.2;
            headGroup.add(brow);
            eyebrows.push(brow);
        });

        // Mun: läppar och mungipor. Mungiporna lyfts i ett leende och sänks i bekymmer.
        const mouthY = -0.1;
        const mouthZ = Math.max(skullZ(0, mouthY), 0.045 + 0.15 * Math.sqrt(1 - Math.pow((mouthY + 0.11) / 0.115, 2))) + 0.004;
        const mouthInner = ell(mouthDark, 0.027, 0.003, 0.012, 12, 6);
        mouthInner.position.set(0, mouthY - 0.001, mouthZ - 0.004);
        const upperLip = ell(lipMat, 0.036, 0.0085, 0.016, 12, 8);
        upperLip.position.set(0, mouthY + 0.004, mouthZ);
        const lowerLip = ell(lipMat, 0.031, 0.0095, 0.016, 12, 8);
        lowerLip.position.set(0, mouthY - 0.011, mouthZ);
        headGroup.add(mouthInner, upperLip, lowerLip);
        const mouthCorners = [-1, 1].map(s => {
            const cM = ell(lipMat, 0.011, 0.0065, 0.009, 8, 6);
            cM.position.set(s * 0.036, mouthY - 0.003, mouthZ - 0.007);
            cM.userData.side = s;
            headGroup.add(cM);
            return cM;
        });

        // ----- Frisyrer -----
        const hairGroup = new T.Group();
        headGroup.add(hairGroup);
        const addHair = (mesh, x, y, z, rx = 0, ry = 0, rz = 0) => {
            mesh.position.set(x, y, z);
            mesh.rotation.set(rx, ry, rz);
            hairGroup.add(mesh);
            return mesh;
        };

        // Hårkalott: kupol över hjässa/nacke vars främre kant bildar hårfästet (täcker aldrig ansiktet)
        const hairDome = (extra, tilt, theta) => {
            const g = bake(new T.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * theta), SK.rx * extra, SK.ry * (extra + 0.02), SK.rz * extra);
            const m = new T.Mesh(g, hair);
            m.castShadow = true;
            m.rotation.x = tilt;
            m.position.set(0, 0.004, -0.004);
            outline(m, 0.006);
            hairGroup.add(m);
            return m;
        };

        if (kind === 'cop') {
            // Skärmmössa
            const capMat = std(0x101a2e, { roughness: 0.7 });
            const crown = lathe(capMat, [[0.0, 0.0], [0.215, 0.0], [0.235, 0.05], [0.245, 0.11], [0.0, 0.12]], 26);
            crown.position.set(0, 0.125, 0.0);
            outline(crown, 0.007);
            const band = lathe(std(0x070b14, { roughness: 0.5 }), [[0.21, 0.0], [0.225, 0.0], [0.226, 0.055], [0.212, 0.055]], 26);
            band.position.set(0, 0.125, 0.0);
            const brim = lathe(std(0x07090e, { roughness: 0.25, metalness: 0.1 }), [[0.0, 0.0], [0.2, 0.0], [0.21, 0.01], [0.0, 0.012]], 26, 1, 1);
            brim.scale.set(1.0, 1.0, 1.15);
            brim.position.set(0, 0.123, 0.09);
            brim.rotation.x = 0.28;
            const badge = new T.Mesh(new T.CircleGeometry(0.025, 14), metal);
            badge.position.set(0, 0.155, 0.226);
            hairGroup.add(crown, band, brim, badge);
            // Hår under mössan + mustasch
            addHair(ell(hair, 0.19, 0.12, 0.17), 0, -0.01, -0.05);
            const stache = ell(hair, 0.045, 0.014, 0.018);
            stache.position.set(0, mouthY + 0.025, mouthZ + 0.004);
            headGroup.add(stache);
        } else if (kind === 'merc') {
            hairDome(1.06, -0.5, 0.5);
            // Basker i snedställd stil
            const beret = ell(std(style.beretColor || 0x5a1f1a, { roughness: 0.9 }), 0.235, 0.075, 0.23, 22, 10);
            beret.position.set(0.035, 0.205, -0.01);
            beret.rotation.z = -0.22;
            beret.rotation.x = -0.12;
            outline(beret, 0.006);
            hairGroup.add(beret);
            // Mörka solglasögon
            const gl = basic(0x070707);
            [-1, 1].forEach(sx => {
                const lens = ell(gl, 0.048, 0.034, 0.014, 12, 8);
                lens.position.set(sx * 0.072, 0.028, skullZ(sx * 0.072, 0.028) + 0.03);
                headGroup.add(lens);
            });
            const bridge = new T.Mesh(new T.BoxGeometry(0.05, 0.01, 0.01), gl);
            bridge.position.set(0, 0.03, skullZ(0, 0.03) + 0.032);
            headGroup.add(bridge);
            // Mustasch
            const stache = ell(hair, 0.05, 0.015, 0.02);
            stache.position.set(0, mouthY + 0.03, mouthZ + 0.004);
            headGroup.add(stache);
            // Cigarett med glöd
            const cig = new T.Mesh(new T.CylinderGeometry(0.0085, 0.0085, 0.075, 8), basic(0xf1ece0));
            cig.rotation.set(Math.PI / 2 - 0.2, 0, 0.25);
            cig.position.set(0.035, mouthY - 0.004, mouthZ + 0.035);
            headGroup.add(cig);
            cigTip = new T.Mesh(new T.SphereGeometry(0.0105, 8, 8), basic(0xff5a1a));
            cigTip.position.set(0.045, mouthY - 0.016, mouthZ + 0.07);
            headGroup.add(cigTip);
        } else if (style.hairStyle) {
            const hsn = style.hairStyle;
            if (hsn === 'bald') {
                addHair(ell(hair, 0.172 * jawW, 0.085, 0.13), 0, -0.075, -0.09);
                [-1, 1].forEach(s => addHair(ell(hair, 0.03, 0.07, 0.1), s * (0.178 * jawW), -0.02, -0.03));
            } else if (hsn === 'crew') {
                hairDome(1.045, -0.52, 0.5);
                addHair(ell(hair, 0.172 * jawW, 0.1, 0.14), 0, -0.06, -0.08);
            } else if (hsn === 'slick') {
                hairDome(1.06, -0.55, 0.5);
                addHair(ell(hair, 0.176 * jawW, 0.13, 0.15), 0, -0.07, -0.08);
                addHair(ell(hair, 0.15, 0.045, 0.17), 0, 0.2, 0.02, -0.25, 0, 0);
                [-1, 1].forEach(s => addHair(ell(hair, 0.03, 0.09, 0.115), s * (0.172 * jawW), -0.03, -0.01));
            } else if (hsn === 'curly') {
                hairDome(1.1, -0.5, 0.52);
                for (let i = 0; i < 16; i++) {
                    const a1 = (i / 16) * Math.PI * 2, r1 = 0.15 + (i % 3) * 0.012;
                    addHair(ell(hair, 0.06, 0.055, 0.06, 10, 8), Math.cos(a1) * r1 * jawW, 0.13 + (i % 2) * 0.035, Math.sin(a1) * r1 * 0.95 - 0.02);
                }
                addHair(ell(hair, 0.17 * jawW, 0.12, 0.15), 0, -0.05, -0.085);
            } else if (hsn === 'long') {
                hairDome(1.08, -0.45, 0.52);
                addHair(ell(hair, 0.19 * jawW, 0.3, 0.1), 0, -0.2, -0.13);
                [-1, 1].forEach(s => addHair(ell(hair, 0.05, 0.22, 0.1), s * 0.175 * jawW, -0.13, -0.02));
                addHair(ell(hair, 0.15, 0.05, 0.1), 0, 0.155, 0.12, 0.45, 0, 0);
            } else if (hsn === 'bob') {
                hairDome(1.09, -0.45, 0.53);
                addHair(ell(hair, 0.2 * jawW, 0.17, 0.14), 0, -0.07, -0.1);
                [-1, 1].forEach(s => addHair(ell(hair, 0.055, 0.15, 0.13), s * 0.172 * jawW, -0.07, 0.0));
                addHair(ell(hair, 0.16, 0.05, 0.1), 0, 0.15, 0.125, 0.5, 0, 0);
            } else if (hsn === 'updo') {
                hairDome(1.09, -0.45, 0.53);
                addHair(ell(hair, 0.15, 0.13, 0.15), 0, 0.23, -0.04);
                [-1, 1].forEach(s => addHair(ell(hair, 0.045, 0.1, 0.12), s * 0.17 * jawW, -0.03, 0.0));
                addHair(ell(hair, 0.15, 0.05, 0.1), 0, 0.16, 0.12, 0.45, 0, 0);
            } else {
                hairDome(1.06, -0.5, 0.5);
            }
        } else if (kind === 'woman') {
            hairDome(1.08, -0.45, 0.52);
            const bun = ell(hair, 0.085, 0.085, 0.08);
            addHair(bun, 0, 0.17, -0.20);
            [-1, 1].forEach(s => addHair(ell(hair, 0.045, 0.11, 0.12), s * 0.168, -0.04, 0.0));
            // Pannlugg
            addHair(ell(hair, 0.15, 0.05, 0.1), 0, 0.155, 0.12, 0.45, 0, 0);
            // Hårband
            if (style.band !== false) {
                const band = lathe(std(style.band || 0xd24a3a, { roughness: 0.6 }), [[0.20, 0.0], [0.21, 0.0], [0.21, 0.028], [0.20, 0.028]], 24);
                band.position.set(0, 0.105, 0.0);
                band.scale.z = 1.05;
                hairGroup.add(band);
            }
        } else if (style.portrait === 'erlander') {
            // Tage Erlander: högt hårfäste, grå tofsar bak och på sidorna, runda mörka glasögon, pipa
            hairDome(1.06, -1.0, 0.30);
            addHair(ell(hair, 0.176 * jawW, 0.12, 0.15), 0, -0.07, -0.08);
            [-1, 1].forEach(s => addHair(ell(hair, 0.026, 0.085, 0.11), s * (0.172 * jawW), -0.02, -0.05));
            const rim = std(0x16181c, { roughness: 0.4, metalness: 0.2, rim: false });
            [-1, 1].forEach(sx => {
                const ring = new T.Mesh(new T.TorusGeometry(0.05, 0.0075, 8, 24), rim);
                ring.position.set(sx * 0.072, 0.028, skullZ(sx * 0.072, 0.028) + 0.034);
                headGroup.add(ring);
                const temple = new T.Mesh(new T.BoxGeometry(0.006, 0.006, 0.19), rim);
                temple.position.set(sx * 0.125, 0.034, skullZ(sx * 0.125, 0.034) - 0.05);
                headGroup.add(temple);
            });
            const br = new T.Mesh(new T.BoxGeometry(0.04, 0.008, 0.008), rim);
            br.position.set(0, 0.034, skullZ(0, 0.034) + 0.038);
            headGroup.add(br);
            const wood = std(0x3a1c0c, { roughness: 0.3, metalness: 0.1, rim: false });
            const stem = new T.Mesh(new T.CylinderGeometry(0.006, 0.007, 0.1, 8), wood);
            stem.rotation.set(Math.PI / 2 + 0.25, 0, 0.35);
            stem.position.set(0.05, mouthY - 0.012, mouthZ + 0.05);
            headGroup.add(stem);
            const bowl = new T.Mesh(new T.CylinderGeometry(0.02, 0.016, 0.04, 10), wood);
            bowl.position.set(0.075, mouthY - 0.045, mouthZ + 0.095);
            headGroup.add(bowl);
            cigTip = new T.Mesh(new T.SphereGeometry(0.012, 8, 8), basic(0xff6a1a));
            cigTip.position.set(0.075, mouthY - 0.026, mouthZ + 0.097);
            headGroup.add(cigTip);
        } else if (style.portrait === 'kennedy') {
            // John F. Kennedy: fyllig rödbrun frisyr med sidbena och hög kam, markerad käke
            hairDome(1.08, -0.45, 0.52);
            addHair(ell(hair, 0.176 * jawW, 0.13, 0.15), 0, -0.07, -0.08);
            [-1, 1].forEach(s => addHair(ell(hair, 0.034, 0.1, 0.12), s * (0.176 * jawW), -0.02, -0.01));
            addHair(ell(hair, 0.17, 0.085, 0.15), 0.03, 0.2, 0.09, 0.6, 0, -0.12);        // kammen
            addHair(ell(hair, 0.09, 0.04, 0.1), -0.1, 0.18, 0.14, 0.55, 0, 0.5);           // sidbenet
            addHair(ell(hair, 0.07, 0.05, 0.08), 0.12, 0.2, 0.08, 0.3, 0, -0.5);
        } else {
            // Gemensamt för pojkarna: hjässa + nacke + tinningar
            hairDome(1.07, -0.5, 0.5);
            addHair(ell(hair, 0.176 * jawW, 0.13, 0.15), 0, -0.07, -0.08);               // nacke
            if (!style.pompadour) {
                [-1, 1].forEach(s => addHair(ell(hair, 0.03, 0.095, 0.115), s * (0.172 * jawW), -0.03, -0.01)); // sidor
            }

            if (style.pompadour) {
                // Connys brylkrämslugg: hög, bakåtstruken våg + stjärt
                addHair(ell(hair, 0.125, 0.055, 0.2), 0, 0.225, 0.07, -0.5, 0, 0);
                addHair(ell(hair, 0.11, 0.05, 0.1), 0, 0.2, 0.19, -0.05, 0, 0);
                [-1, 1].forEach(s => {
                    addHair(ell(hair, 0.045, 0.05, 0.1), s * 0.125, 0.175, 0.07, -0.2, 0, -s * 0.35);
                });
                addHair(ell(hair, 0.085, 0.06, 0.06), 0, 0.0, -0.205);                         // ankstjärt
            } else {
                // Lasses sidbena: lugg som sveper över pannan
                addHair(ell(hair, 0.15, 0.052, 0.115), -0.03, 0.172, 0.105, 0.5, 0, 0.16);
                addHair(ell(hair, 0.075, 0.04, 0.09), -0.085, 0.145, 0.15, 0.7, 0, 0.65);
                addHair(ell(hair, 0.11, 0.048, 0.085), 0.07, 0.185, 0.07, 0.4, 0, -0.18);
                [-1, 1].forEach(s => addHair(ell(hair, 0.028, 0.07, 0.04), s * 0.178 * jawW, -0.04, 0.07));
            }
        }

        if (kind === 'merc') {
            const rifle = new T.Group();
            const wood = std(0x5a3a20, { roughness: 0.6 });
            const steel = std(0x15171a, { roughness: 0.35, metalness: 0.8 });
            const stock = new T.Mesh(new T.BoxGeometry(0.07, 0.09, 0.36), wood);
            stock.position.z = -0.38;
            const body = new T.Mesh(new T.BoxGeometry(0.06, 0.08, 0.3), steel);
            body.position.z = -0.05;
            const barrel = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.55, 8), steel);
            barrel.rotation.x = Math.PI / 2;
            barrel.position.z = 0.36;
            const mag = new T.Mesh(new T.BoxGeometry(0.05, 0.16, 0.06), steel);
            mag.position.set(0, -0.11, -0.02);
            mag.rotation.x = 0.25;
            rifle.add(stock, body, barrel, mag);
            rifle.position.set(0.12, 0.02, 0.2);
            rifle.rotation.set(-0.15, -0.35, 0.95);
            rifle.traverse(o => { if (o.isMesh) o.castShadow = true; });
            torsoGroup.add(rifle);
        }

        // ================================================================
        // TILLBEHÖR: hattar, skägg, glasögon, medaljer, rock, mantel
        // ================================================================
        if (style.glasses && style.portrait !== 'erlander') {
            const rimM = std(style.glasses === true ? 0x16181c : style.glasses, { roughness: 0.4, metalness: 0.2, rim: false });
            [-1, 1].forEach(sx => {
                const ring = new T.Mesh(new T.TorusGeometry(0.046, 0.0065, 8, 22), rimM);
                ring.position.set(sx * 0.072, 0.028, skullZ(sx * 0.072, 0.028) + 0.034);
                headGroup.add(ring);
                const temple = new T.Mesh(new T.BoxGeometry(0.006, 0.006, 0.19), rimM);
                temple.position.set(sx * 0.122, 0.034, skullZ(sx * 0.122, 0.034) - 0.05);
                headGroup.add(temple);
            });
            const br = new T.Mesh(new T.BoxGeometry(0.04, 0.007, 0.007), rimM);
            br.position.set(0, 0.034, skullZ(0, 0.034) + 0.038);
            headGroup.add(br);
        }
        if (style.beard) {
            const bm = style.beardColor ? std(style.beardColor, { roughness: 0.7 }) : hair;
            if (style.beard === 'mustache' || style.beard === 'full' || style.beard === 'goatee') {
                const st2 = ell(bm, style.beard === 'mustache' ? 0.055 : 0.048, 0.015, 0.02);
                st2.position.set(0, mouthY + 0.028, mouthZ + 0.004);
                headGroup.add(st2);
            }
            if (style.beard === 'goatee' || style.beard === 'full') {
                const chin = ell(bm, 0.06, 0.055, 0.05);
                chin.position.set(0, mouthY - 0.07, mouthZ - 0.035);
                headGroup.add(chin);
            }
            if (style.beard === 'full') {
                [-1, 1].forEach(sx => {
                    const jaw = ell(bm, 0.035, 0.085, 0.09);
                    jaw.position.set(sx * 0.125 * jawW, -0.1, 0.045);
                    jaw.rotation.z = sx * 0.25;
                    headGroup.add(jaw);
                });
            }
        }
        if (style.hat) {
            const hc = style.hatColor || 0x2a3442;
            const hatMat = std(hc, { roughness: 0.75 });
            if (style.hat === 'peaked') {
                const crown = lathe(hatMat, [[0.0, 0.0], [0.205, 0.0], [0.235, 0.06], [0.25, 0.12], [0.0, 0.135]], 26);
                crown.position.set(0, 0.125, 0.0); outline(crown, 0.007);
                const band = lathe(std(style.hatBand || 0x7a1c22, { roughness: 0.5 }), [[0.207, 0.0], [0.221, 0.0], [0.224, 0.055], [0.21, 0.055]], 26);
                band.position.set(0, 0.125, 0.0);
                const brim = lathe(std(0x07090e, { roughness: 0.25, metalness: 0.1 }), [[0.0, 0.0], [0.2, 0.0], [0.21, 0.01], [0.0, 0.012]], 26, 1, 1);
                brim.scale.set(1.0, 1.0, 1.15); brim.position.set(0, 0.123, 0.09); brim.rotation.x = 0.28;
                const badge = new T.Mesh(new T.CircleGeometry(0.03, 14), metal);
                badge.position.set(0, 0.185, 0.238); badge.rotation.x = -0.25;
                hairGroup.add(crown, band, brim, badge);
            } else if (style.hat === 'chef') {
                const white = std(0xf6f4ee, { roughness: 0.9 });
                const bandC = lathe(white, [[0.19, 0.0], [0.2, 0.0], [0.2, 0.1], [0.19, 0.1]], 24);
                bandC.position.set(0, 0.1, 0);
                const puff = ell(white, 0.24, 0.17, 0.24, 18, 12);
                puff.position.set(0, 0.3, 0); outline(puff, 0.006);
                hairGroup.add(bandC, puff);
            } else if (style.hat === 'flat') {
                const cap = ell(hatMat, 0.215, 0.075, 0.235, 20, 10);
                cap.position.set(0, 0.185, 0.02); cap.rotation.x = 0.12; outline(cap, 0.006);
                const peak = ell(hatMat, 0.12, 0.018, 0.09, 14, 8);
                peak.position.set(0, 0.14, 0.215);
                hairGroup.add(cap, peak);
            } else if (style.hat === 'fedora') {
                const brimF = lathe(hatMat, [[0.0, 0.0], [0.3, 0.0], [0.31, 0.012], [0.0, 0.02]], 28);
                brimF.position.set(0, 0.13, 0); brimF.scale.z = 1.08; outline(brimF, 0.005);
                const crownF = lathe(hatMat, [[0.0, 0.0], [0.2, 0.0], [0.19, 0.12], [0.16, 0.15], [0.0, 0.14]], 24);
                crownF.position.set(0, 0.14, 0); crownF.scale.z = 1.08; outline(crownF, 0.006);
                const ribbon = lathe(std(style.hatBand || 0x15171c, { roughness: 0.5 }), [[0.201, 0.0], [0.206, 0.0], [0.2, 0.04], [0.196, 0.04]], 24);
                ribbon.position.set(0, 0.145, 0); ribbon.scale.z = 1.08;
                hairGroup.add(brimF, crownF, ribbon);
            } else if (style.hat === 'tiara') {
                const gold = std(0xf2d060, { roughness: 0.25, metalness: 0.6 });
                const ring = new T.Mesh(new T.TorusGeometry(0.17, 0.012, 8, 28, Math.PI), gold);
                ring.position.set(0, 0.16, 0.02); ring.rotation.x = -0.35;
                hairGroup.add(ring);
                [-0.09, 0, 0.09].forEach((xx, i) => {
                    const gem = ell(std(i === 1 ? 0x5ad0ff : 0xffffff, { roughness: 0.1, metalness: 0.3 }), 0.018, 0.026, 0.014, 8, 8);
                    gem.position.set(xx, 0.19 + (i === 1 ? 0.14 : 0.115) * 0.9 - Math.abs(xx) * 0.1, 0.065 - Math.abs(xx) * 0.3);
                    hairGroup.add(gem);
                });
            } else if (style.hat === 'helmet') {
                const shell = new T.Mesh(bake(new T.SphereGeometry(1, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), SK.rx * 1.2, SK.ry * 1.16, SK.rz * 1.22), std(style.hatColor || 0xf1efe6, { roughness: 0.3, metalness: 0.05 }));
                shell.position.set(0, 0.012, -0.012); shell.rotation.x = -0.32; shell.castShadow = true; outline(shell, 0.007);
                const visor = new T.Mesh(bake(new T.SphereGeometry(1, 20, 10, -Math.PI * 0.42, Math.PI * 0.84, Math.PI * 0.18, Math.PI * 0.2), SK.rx * 1.25, SK.ry * 1.2, SK.rz * 1.3), std(0x1a2c3c, { roughness: 0.1, metalness: 0.4 }));
                visor.rotation.y = Math.PI / 2 * 0 ; visor.position.set(0, 0.06, 0.0); visor.rotation.x = -0.5;
                [-1, 1].forEach(sx => { const cup = ell(std(0x23282e, { roughness: 0.5 }), 0.035, 0.07, 0.07, 10, 10); cup.position.set(sx * (SK.rx + 0.03), -0.01, -0.005); hairGroup.add(cup); });
                const stripe = new T.Mesh(new T.BoxGeometry(0.04, 0.012, 0.36), std(style.hatBand || 0xf2c200, { roughness: 0.5, rim: false }));
                stripe.position.set(0, 0.245, -0.03); stripe.rotation.x = -0.1;
                hairGroup.add(shell, stripe);
            }
        }
        if (style.medals) {
            const cols = [0xc02020, 0xf2c200, 0x2a5ac0, 0x2a8a4a, 0xffffff, 0x8a2ab0];
            for (let r = 0; r < (style.medals === true ? 2 : style.medals); r++) {
                for (let i = 0; i < 4; i++) {
                    const yy = 0.16 - r * 0.045, mx = 0.16 * wide - i * 0.034;      // släpspännen bärs på vänster bröst
                    const m = new T.Mesh(new T.BoxGeometry(0.03, 0.03, 0.008), std(cols[(r * 4 + i) % cols.length], { roughness: 0.5, rim: false }));
                    m.position.set(mx, yy, front(mx, yy, 0.006));
                    m.rotation.y = 0.3;
                    torsoGroup.add(m);
                }
            }
        }
        if (style.epaulettes) {
            [-1, 1].forEach(sx => {
                const ep = new T.Mesh(new T.BoxGeometry(0.13, 0.022, 0.09), std(style.epaulettes === true ? 0xe6c767 : style.epaulettes, { roughness: 0.3, metalness: 0.6 }));
                ep.position.set(sx * 0.2 * wide, 0.262, 0);
                ep.rotation.z = -sx * 0.3;
                torsoGroup.add(ep);
            });
        }
        if (style.sash) {
            const sashM = std(style.sash, { roughness: 0.6, rim: false });
            const sash = new T.Mesh(new T.BoxGeometry(0.07, 0.66, 0.012), sashM);
            sash.position.set(0, -0.02, halfW(0)[1] + 0.01); sash.rotation.z = 0.62;
            torsoGroup.add(sash);
        }
        if (style.breastStar) {
            // ordensstjärnor på vänster bröst, under släpspännena
            const gm = std(0xe6c767, { roughness: 0.3, metalness: 0.7 }), n = style.breastStar === true ? 1 : style.breastStar;
            for (let i = 0; i < n; i++) {
                const sx = 0.09 * wide + (i % 2) * 0.045, sy = -0.005 - i * 0.07, star = new T.Group();
                for (let k = 0; k < 4; k++) { const ray = new T.Mesh(new T.BoxGeometry(0.06, 0.012, 0.006), gm); ray.rotation.z = k * Math.PI / 4; star.add(ray); }
                const gem = new T.Mesh(new T.SphereGeometry(0.012, 8, 6), std(i ? 0xc02020 : 0x2a8a4a, { roughness: 0.4, rim: false })); gem.position.z = 0.005; star.add(gem);
                star.position.set(sx, sy, front(sx, sy, 0.009)); star.rotation.y = 0.3; torsoGroup.add(star);
            }
        }
        if (style.collarTabs) {
            // kragspeglar med guldlöv
            [-1, 1].forEach(sx => {
                const x = sx * 0.05, y = 0.262, tab = new T.Mesh(new T.BoxGeometry(0.034, 0.05, 0.008), std(style.collarTabs, { roughness: 0.5, rim: false }));
                tab.position.set(x, y, front(x, y, 0.01)); tab.rotation.z = -sx * 0.45; torsoGroup.add(tab);
                const leaf = new T.Mesh(new T.BoxGeometry(0.01, 0.032, 0.004), std(0xe6c767, { roughness: 0.3, metalness: 0.7 })); leaf.position.set(x, y, front(x, y, 0.016)); leaf.rotation.z = -sx * 0.45; torsoGroup.add(leaf);
            });
        }
        if (style.mantle) {
            // mantel över axlarna: öppen framtill, guldkantad, med krage och kedja över bröstet
            const cp = typeof style.mantle === 'object' ? style.mantle : { color: style.mantle }, len = cp.length || 0.85, rows = 9, cols = 22, span = 1.95;
            const P = [], C = [], IDX = [], base = new T.Color(cp.color === undefined ? 0x14161e : cp.color), trim = new T.Color(cp.trim === undefined ? 0xd4af37 : cp.trim);
            for (let r = 0; r <= rows; r++) {
                const y = 0.3 - len * r / rows, hw = halfW(Math.max(-0.2, Math.min(0.26, y))), flare = (0.3 - y) * 0.16, top = r === 0 ? -0.06 : 0;
                for (let q = 0; q <= cols; q++) {
                    const th = -span + 2 * span * q / cols, rx = hw[0] + 0.105 + flare + top, rz = hw[1] + 0.07 + flare * 0.8 + top, fold = Math.sin(q * 2.1) * 0.012 * (r / rows);
                    P.push(Math.sin(th) * (rx + fold), y, -Math.cos(th) * (rz + fold));
                    const c = (q === 0 || q === cols || r === rows) ? trim : base; C.push(c.r, c.g, c.b);
                }
            }
            for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const a = r * (cols + 1) + q, b = a + 1, c2 = a + cols + 1, d = c2 + 1; IDX.push(a, c2, b, b, c2, d); }
            const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); cg.setAttribute('color', new T.Float32BufferAttribute(C, 3)); cg.setIndex(IDX); cg.computeVertexNormals();
            const cape = new T.Mesh(cg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: T.DoubleSide })); cape.castShadow = true; torsoGroup.add(cape);
            const gm = std(cp.trim === undefined ? 0xd4af37 : cp.trim, { roughness: 0.3, metalness: 0.7 });
            const collar = new T.Mesh(new T.TorusGeometry(0.1, 0.02, 6, 18, Math.PI * 1.5), gm); collar.rotation.x = Math.PI / 2; collar.rotation.z = Math.PI * 0.75 + Math.PI; collar.position.set(0, 0.3, -0.01); torsoGroup.add(collar);
            const chain = new T.Mesh(new T.TorusGeometry(0.2, 0.008, 5, 14, Math.PI * 0.62), gm); chain.rotation.z = Math.PI + Math.PI * 0.19; chain.position.set(0, 0.36, halfW(0.2)[1] + 0.03); torsoGroup.add(chain);
            [-1, 1].forEach(sx => { const clasp = new T.Mesh(new T.SphereGeometry(0.022, 8, 6), gm); clasp.scale.z = 0.5; clasp.position.set(sx * 0.165, 0.245, halfW(0.2)[1] + 0.04); torsoGroup.add(clasp); });
        }
        if (style.coat) {
            // Lång rock (labbrock, överrock) – nedre delen hänger från midjan
            const coatM = std(style.coat === 'lab' ? 0xf1efe8 : style.coat, { roughness: 0.85, map: fabric });
            const tail = new T.Mesh(tube([{ y: 0.5, w: 0.25 * wide, d: 0.182 }, { y: 0.53, w: 0.256 * wide, d: 0.186 }, { y: 0.8, w: 0.24 * wide, d: 0.174 }, { y: 0.99, w: 0.218 * wide + 0.012, d: 0.162 }].map(q => Object.assign(q, { sq: SQ })), 24), coatM);
            tail.castShadow = true;
            tail.material.side = T.DoubleSide;
            outline(tail, 0.006);
            lower.add(tail);
        }
        if (style.cape) {
            const capeM = std(style.cape, { roughness: 0.8, map: fabric });
            capeM.side = T.DoubleSide;
            const capeGeo = bake(new T.LatheGeometry([[0.2, 0.58], [0.3, 0.45], [0.36, 0.0], [0.42, -0.62], [0.44, -0.8]].map(q => new T.Vector2(q[0], q[1])), 22, Math.PI * 0.62, Math.PI * 1.76), 1.05 * sc, 1, 0.85);
            const cape = new T.Mesh(capeGeo, capeM);
            cape.castShadow = true;
            upperBody.add(cape);
            const clasp = ell(metal, 0.03, 0.03, 0.015, 10, 8);
            clasp.position.set(0, 0.62, 0.13);
            upperBody.add(clasp);
        }

        // ----- Träffyta för klick -----
        const hitbox = new T.Mesh(
            new T.BoxGeometry(0.85, 2.25, 0.65),
            new T.MeshBasicMaterial({ visible: false })
        );
        hitbox.position.set(0, 1.12, 0);
        group.add(hitbox);

        // ----- Mjuk markskugga -----
        const shadowTex = Characters_blobTexture();
        const blob = new T.Mesh(
            new T.PlaneGeometry(1.1, 0.75),
            new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.55, fog: false })
        );
        blob.rotation.x = -Math.PI / 2;
        blob.position.y = 0.012;
        blob.raycast = () => {};
        blob.renderOrder = 1;
        group.add(blob);

        // Bind lemmarna till sina skelett nu när hela figuren hänger ihop (armar och ben hänger rakt ner)
        group.updateMatrixWorld(true);
        skins.forEach(m => {
            const sk = new T.Skeleton(m.userData.bones);
            m.bind(sk);
            m.userData.hull.bind(sk, m.bindMatrix);
        });
        armL.rotation.order = armR.rotation.order = 'XZY';   // vrid armen kring sin egen axel först, lyft den sedan

        const actor = {
            id, kind, group, rig, lower, upperBody, torsoGroup, headGroup,
            manner: mannerOf(id, kind, style),
            legAmp: style.dress === 'long' ? 0.5 : 1,          // i lång klänning tar man korta steg, så benen stannar under kjolen
            mouthMesh: mouthInner, upperLip, lowerLip, mouthCorners, mouthBase: { y: mouthY, z: mouthZ },
            eyes, eyelids, eyebrows, hairGroup, blob, cigTip,
            leftLeg: legL, rightLeg: legR, leftArm: armL, rightArm: armR,
            hitbox,
            baseY: 0,
            pose: style.pose || null,
            blinkOffset: Math.random() * 4.0,
            anim: {
                phase: Math.random() * 6.28, walkBlend: 0, talkBlend: 0,
                yaw: 0, lookYaw: 0, lookPitch: 0,
                eyeX: 0, eyeY: 0, nextSaccade: 1 + Math.random() * 2, saccX: 0, saccY: 0,
                shift: 0, shiftTarget: 0, nextShift: 3 + Math.random() * 4,
                lastX: null, lastZ: null, blink: 0, nextBlink: 2 + Math.random() * 3,
                act: 0, actLen: 1, nextAct: 5 + Math.random() * 9, excite: 0, ask: 0, listen: 0,
                gestureArm: id === 'conny' ? 'L' : 'R'
            }
        };
        return actor;
    }

    let _blobTex = null;
    function Characters_blobTexture() {
        if (_blobTex) return _blobTex;
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        const g = c.getContext('2d');
        const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
        grd.addColorStop(0, 'rgba(0,0,0,0.85)');
        grd.addColorStop(0.55, 'rgba(0,0,0,0.38)');
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = grd;
        g.fillRect(0, 0, 128, 128);
        _blobTex = new OrigCanvas(c);
        return _blobTex;
    }
    const OrigCanvas = T.CanvasTexture;

    // ------------------------------------------------------------------
    // Animation
    // ------------------------------------------------------------------

    /**
     * state: { t, dt, walking, speed (världsenheter/s), talking,
     *          faceYaw (önskad kroppsvridning), lookDx (riktning mot den man tittar på, +x = höger) }
     */
    function update(actor, st) {
        if (!actor) return;
        const a = actor.anim, M = actor.manner || MANNER.lugn;
        const dt = clamp(st.dt || 0.016, 0.001, 0.1);
        const t = st.t;
        const bo = actor.blinkOffset;

        // ----- Blandningsvikter -----
        a.walkBlend = damp(a.walkBlend, st.walking ? 1 : 0, st.walking ? 9 : 7, dt);
        a.talkBlend = damp(a.talkBlend, st.talking ? 1 : 0, 8, dt);
        const w = a.walkBlend, tk = a.talkBlend, idle = 1 - w;
        const P = actor.pose && !st.walking ? actor.pose : null;

        // ----- Gångfas drivs av faktisk förflyttning (inga glidande fötter) -----
        const stride = 1.55 * M.stride;         // världsenheter per full gångcykel
        if (st.walking) a.phase += (Math.max(0.6, st.speed || 2.4) / stride) * Math.PI * 2 * dt;
        else a.phase = damp(a.phase, Math.round(a.phase / Math.PI) * Math.PI, 5, dt); // lägg ner fötterna parallellt
        const ph = a.phase, s = Math.sin(ph), c = Math.cos(ph);

        // ----- Kroppsvridning (mjuk) -----
        a.yaw = damp(a.yaw, st.faceYaw || 0, 7, dt);
        actor.group.rotation.y = a.yaw;

        // ----- Viktförskjutning i vila: den som står kaxigt vilar länge på samma ben -----
        a.nextShift -= dt;
        if (a.nextShift <= 0) {
            const side = M.hip > 0.4 && a.shiftTarget ? Math.sign(a.shiftTarget) * (Math.random() < 0.75 ? 1 : -1) : (Math.random() < 0.5 ? -1 : 1);
            a.shiftTarget = side * (0.45 + Math.random() * 0.55);
            a.nextShift = (3 + Math.random() * 5) / Math.max(0.3, M.sway) * (M.hip > 0.4 ? 1.8 : 1);
        }
        a.shift = damp(a.shift, a.shiftTarget, 1.6, dt);
        const stand = P ? 0 : a.shift * (0.35 * M.sway + M.hip) * idle;     // hur långt vikten ligger över ena benet
        const breath = Math.sin(t * 2.1 + bo);

        // ----- Småsaker i vila: handen mot hakan, luggen, vagga på hälarna -----
        let act = 0;
        if (M.idle && !P) {
            if (!st.walking && !st.talking && a.act <= 0) a.nextAct -= dt;
            if (a.nextAct <= 0 && a.act <= 0) { a.actLen = M.idle === 'comb' ? 2.0 : M.idle === 'think' ? 4.5 : 3.6; a.act = a.actLen; a.nextAct = 9 + Math.random() * 13; }
            if (st.walking) a.act = 0;
            if (a.act > 0) { a.act -= dt; act = clamp(Math.min((a.actLen - a.act) * 3.2, a.act * 3.2), 0, 1); act = act * act * (3 - 2 * act); }
        }
        const rock = M.idle === 'rock' ? act * (0.5 + 0.5 * Math.sin(t * 2.6)) : 0;

        // ----- Ben -----
        // Gång: höften pendlar, knät viker sig i pendlingen och fjädrar lätt när hälen tar i.
        const amp = M.stride * (actor.legAmp || 1);
        const hipOf = (p) => (Math.sin(p) * 0.5 + Math.sin(2 * p) * 0.05) * amp * w - 0.04 * w;   // kortare steg = mindre pendling, så fötterna inte glider
        const kneeOf = (p) => { const d = Math.atan2(Math.sin(p - 5.3), Math.cos(p - 5.3)); return (0.1 + (0.92 * Math.pow(Math.max(0, -Math.cos(p)), 1.15) + 0.2 * Math.exp(-(d * d) / 0.2)) * Math.min(1, amp)) * w; };
        const thL = hipOf(ph), thR = hipOf(ph + Math.PI);
        const kL = kneeOf(ph), kR = kneeOf(ph + Math.PI);
        // Vila: det avlastade benet viks lätt i knät och sätts fram en aning
        const freeL = Math.max(0, stand), freeR = Math.max(0, -stand);   // vikten åt höger (+) avlastar vänster ben
        const shiftX = 0.042 * stand, legTilt = -shiftX / 0.9;

        actor.leftLeg.rotation.x = P ? (P.thighL !== undefined ? P.thighL : P.thigh || 0) : thL - 0.16 * freeL;
        actor.rightLeg.rotation.x = P ? (P.thighR !== undefined ? P.thighR : P.thigh || 0) : thR - 0.16 * freeR;
        actor.leftLeg.userData.knee.rotation.x = P ? (P.knee || 0) : kL + 0.34 * freeL;
        actor.rightLeg.userData.knee.rotation.x = P ? (P.knee || 0) : kR + 0.34 * freeR;
        // Foten rullar: hälen i först, hela sulan i golvet under steget, frånskjut på tårna
        const footOf = (p) => {
            const u = Math.atan2(Math.sin(p), Math.cos(p)), L = (a0, a1, x0, x1) => a0 + (a1 - a0) * clamp((u - x0) / (x1 - x0), 0, 1);
            return u < -1.571 ? L(0.15, -0.28, -3.1416, -1.571) : u < -0.785 ? L(-0.28, 0, -1.571, -0.785) : u < 0.63 ? 0 : u < 1.571 ? L(0, 0.55, 0.63, 1.571) : L(0.55, 0.15, 1.571, 3.1416);
        };
        const legs = [actor.leftLeg, actor.rightLeg];
        legs.forEach((leg, i) => {
            leg.userData.foot.rotation.x = P ? 0 : footOf(ph + i * Math.PI) * w - (leg.rotation.x + leg.userData.knee.rotation.x) + 0.3 * rock;
        });
        // Kroppen bärs av det ben som når längst ner: då står foten i golvet i stället för att sväva
        const reach = (leg) => 0.455 * Math.cos(leg.rotation.x) + 0.375 * Math.cos(leg.rotation.x + leg.userData.knee.rotation.x);
        const carry = P ? 0 : (Math.max(reach(legs[0]), reach(legs[1])) - 0.83) * (0.45 + 0.2 * M.bounce);
        actor.leftLeg.rotation.z = P ? 0 : legTilt - 0.05 * freeL;
        actor.rightLeg.rotation.z = P ? 0 : legTilt + 0.05 * freeR;
        actor.leftLeg.rotation.y = P ? 0 : -0.2 * freeL - 0.06 * idle;      // fötterna pekar lätt utåt
        actor.rightLeg.rotation.y = P ? 0 : 0.2 * freeR + 0.06 * idle;

        // ----- Bål -----
        actor.group.position.y = (actor.baseY || 0) + (P && P.y ? P.y : 0) + carry + 0.034 * rock;
        actor.rig.position.x = shiftX;
        actor.rig.position.y = -0.006 * Math.abs(stand);
        actor.lower.rotation.y = 0.14 * s * w * M.roll;
        actor.lower.rotation.z = 0.05 * stand + 0.035 * c * w * M.roll;      // höften sjunker på det avlastade benets sida
        actor.upperBody.rotation.y = -0.20 * s * w * M.roll + (st.talking ? Math.sin(t * 1.3 + bo) * 0.05 * M.gest : 0);
        actor.upperBody.rotation.z = -0.055 * stand + 0.025 * c * w * M.roll;   // axlarna lutar åt andra hållet
        actor.upperBody.rotation.x = 0.05 * w + (P && P.lean ? P.lean : M.lean * idle) - 0.03 * rock;
        actor.upperBody.position.y = 0.95 + breath * 0.004 * idle;
        actor.torsoGroup.scale.set(1.0 + breath * 0.01, 1.0 + breath * 0.006, 1.0 + breath * 0.018);

        // ----- Armar -----
        const restOf = (side) => ARM_REST[M.arms === 'pocketR' ? (side < 0 ? 'pockets' : 'hang') : M.arms] || ARM_REST.hang;   // side -1 = figurens egen högra arm
        const beat = Math.sin(t * 2.4 * M.tempo + bo * 3);
        const swingAmp = 0.5 * M.swing;
        const setArm = (arm, swing, gesture, side) => {
            const R0 = restOf(side);
            let x = R0[0] * idle + swing + breath * 0.008 * idle;
            let y = R0[1] * idle;
            let z = R0[2] * idle + 0.06 * w;
            let e = R0[3] * idle - (0.22 + 0.5 * Math.max(0, -swing / Math.max(0.1, swingAmp))) * w - 0.03 * breath * idle;
            let handZ = 0;
            if (act > 0 && side < 0 && (M.idle === 'think' || M.idle === 'comb')) {
                const A = ARM_REST[M.idle], sweep = M.idle === 'comb' ? Math.sin((a.actLen - a.act) * 4.2) * 0.16 : Math.sin(t * 0.9) * 0.02;
                x += (A[0] + sweep - x) * act; y += (A[1] - y) * act; z += (A[2] - z) * act; e += (A[3] - e) * act;
            }
            if (P && P.arm !== undefined) {
                x = (side < 0 && P.armL !== undefined ? P.armL : P.arm) + breath * 0.01; y = 0; z = 0.05;
                e = P.elbow !== undefined ? P.elbow : -0.16;
                gesture *= 0.7;                                  // den som sitter gestikulerar också, men mindre
            }
            if (gesture > 0.02) {
                // Talgest: armen lyfts, underarmen slår takten. Presidenten hugger, marskalken slår ut med armarna.
                const g = gesture * M.gest, hit = M.chop ? Math.pow(Math.max(0, Math.sin(t * 5.2 * M.tempo + bo)), 3) : 0.5 + 0.5 * beat;
                const gx = -(0.42 + 0.2 * hit) * Math.min(1.4, g) + Math.sin(t * 3.1 * M.tempo + bo) * 0.1 * g;
                const gy = M.wide ? 0.1 : 0.45, gz = (M.wide ? 0.5 : 0.16) * Math.min(1.3, g);
                const ge = -(1.15 + (M.chop ? -0.5 * hit : 0.28 * Math.sin(t * 4.3 * M.tempo + bo))) * Math.min(1.2, 0.6 + 0.4 * g);
                x += (gx - x) * gesture; y += (gy - y) * gesture; z += (gz - z) * gesture; e += (ge - e) * gesture;
                handZ = Math.sin(t * 5.2 * M.tempo + bo) * 0.3 * gesture;
            }
            arm.rotation.x = damp(arm.rotation.x, x, 12, dt);
            arm.rotation.y = damp(arm.rotation.y, -side * y, 9, dt);
            arm.rotation.z = damp(arm.rotation.z, side * z, 10, dt);
            arm.userData.elbow.rotation.x = damp(arm.userData.elbow.rotation.x, e, 12, dt);
            arm.userData.hand.rotation.z = handZ;
        };
        const gestureLeft = a.gestureArm === 'L';
        setArm(actor.leftArm, -Math.sin(ph) * w * swingAmp, (gestureLeft || M.wide) ? tk : 0, -1);
        setArm(actor.rightArm, Math.sin(ph) * w * swingAmp, (!gestureLeft || M.wide) ? tk : 0, 1);

        // ----- Huvud & blick -----
        const lookDx = st.lookDx || 0;
        const wantYaw = clamp(lookDx * 0.16, -0.5, 0.5) * (0.55 + 0.45 * tk) - actor.group.rotation.y * 0.35;
        a.lookYaw = damp(a.lookYaw, wantYaw + Math.sin(t * 0.5 + bo) * 0.05, 4, dt);
        const nod = tk * (Math.sin(t * 7.3 * M.tempo + bo) * 0.03 + Math.max(0, Math.sin(t * 2.2 * M.tempo + bo)) * 0.05) * Math.min(1.2, 0.5 + 0.5 * M.gest);
        const down = act * (M.idle === 'think' ? 0.1 : M.idle === 'comb' ? 0.05 : 0);
        const wantPitch = Math.sin(t * 0.9 + bo) * 0.02 + nod - 0.03 * w + M.chin * (P ? 0.5 : 1) + down + (P && P.head ? P.head : 0);
        a.lookPitch = damp(a.lookPitch, wantPitch, 9, dt);
        actor.headGroup.rotation.y = a.lookYaw - actor.upperBody.rotation.y * 0.6;
        actor.headGroup.rotation.x = a.lookPitch;
        actor.headGroup.rotation.z = Math.sin(t * 0.7 + bo) * 0.015 + stand * 0.03 + act * (M.idle === 'think' ? 0.07 : 0) - actor.upperBody.rotation.z * 0.6;

        // Ögonrörelser (små hopp) – tittar åt samtalspartnern när man pratar
        a.nextSaccade -= dt;
        if (a.nextSaccade <= 0) {
            a.saccX = (Math.random() - 0.5) * 0.5;
            a.saccY = (Math.random() - 0.5) * 0.3;
            a.nextSaccade = 0.8 + Math.random() * 2.6;
        }
        const targetEyeX = clamp(lookDx * 0.05, -0.35, 0.35) * 0.6 + a.saccX * 0.5;
        a.eyeX = damp(a.eyeX, targetEyeX, 16, dt);
        a.eyeY = damp(a.eyeY, a.saccY * 0.5 + (M.idle === 'think' ? act * 0.25 : 0), 16, dt);
        actor.eyes.forEach(e => { e.rotation.y = a.eyeX; e.rotation.x = -a.eyeY; });

        // ----- Ansiktsuttryck: repliken styr. Utrop lyfter brynen, frågor lyfter ett, den som lyssnar är uppmärksam -----
        const txt = st.talking ? (st.text || '') : '';
        const excl = st.talking && /!/.test(txt) ? 1 : 0, ask = st.talking && /\?/.test(txt) ? 1 : 0;
        a.excite = damp(a.excite || 0, excl, 6, dt);
        a.ask = damp(a.ask || 0, ask, 6, dt);
        a.listen = damp(a.listen || 0, st.listening ? 1 : 0, 4, dt);
        const smile = clamp(M.smile + 0.35 * a.excite * Math.sign(M.smile + 0.2) + 0.12 * a.listen, -0.6, 1);

        // Blinkning
        a.nextBlink -= dt;
        if (a.nextBlink <= 0) { a.blink = 1; a.nextBlink = 2.2 + Math.random() * 3.6; if (Math.random() < 0.2) a.nextBlink = 0.25; }
        a.blink = Math.max(0, a.blink - dt * 7.5);
        const closure = a.blink > 0.5 ? (1 - (a.blink - 0.5) * 2) : a.blink * 2; // snabbt ner, snabbt upp
        const squint = 0.1 * Math.max(0, smile) - 0.1 * a.excite - 0.05 * a.ask;
        const lidAngle = -0.38 + 1.83 * clamp(P && P.sleep ? 1 : Math.max(closure, squint), 0, 1);
        actor.eyelids.forEach(l => { l.rotation.x = lidAngle; });

        // Ögonbryn
        const emph = tk * Math.max(0, Math.sin(t * 2.6 * M.tempo + bo * 2)) * 0.012;
        actor.eyebrows.forEach((b, i) => {
            const side = i === 0 ? -1 : 1;
            const lift = emph + 0.016 * a.excite + (i === 1 ? 0.02 : 0.004) * a.ask + 0.006 * a.listen + (M.idle === 'think' ? 0.008 * act * (i === 1 ? 1 : -0.6) : 0) + (M.smirk && i === 1 ? 0.006 : 0);
            b.position.y = 0.085 + lift;
            b.rotation.z = -side * (0.10 + 0.12 * a.excite - (M.smile < 0 ? 0.16 : 0));
        });

        // Mun: mungiporna bär uttrycket, läpparna pratar i stavelser
        const open = tk > 0.05 ? clamp(Math.abs(Math.sin(t * 9.0 * M.tempo + bo)) * (0.55 + 0.45 * Math.sin(t * 3.3 + bo * 2)) * 1.3, 0, 1) * tk : 0;
        const mb = actor.mouthBase;
        actor.mouthMesh.scale.set(1.0 - 0.15 * open + 0.1 * smile, 1 + open * 4.2, 1);
        actor.lowerLip.position.y = mb.y - 0.011 - 0.014 * open;
        actor.mouthMesh.position.y = mb.y - 0.001 - 0.005 * open;
        actor.upperLip.position.y = mb.y + 0.004 + 0.002 * open;
        actor.upperLip.scale.x = 1 + 0.1 * smile; actor.lowerLip.scale.x = 1 + 0.08 * smile;
        if (actor.mouthCorners) actor.mouthCorners.forEach(cM => {
            const sd = cM.userData.side, lift = smile * (1 + (sd > 0 ? M.smirk : -M.smirk * 0.6));
            cM.position.y = mb.y - 0.003 + 0.012 * lift - 0.005 * open;
            cM.position.x = sd * (0.036 + 0.004 * smile);
            cM.rotation.z = sd * 0.5 * lift;
        });

        // Skuggan följer med kroppen
        if (actor.blob) {
            actor.blob.scale.set(1 + 0.08 * w, 1, 1);
            actor.blob.position.y = 0.012 - (carry + 0.034 * rock) / (actor.group.scale.y || 1);   // skuggan ligger kvar på golvet
            actor.blob.position.x = shiftX;
        }
    }

    return { create, update, outline, std, ell, lathe, limb, addRim, tube, MANNER };
})();
