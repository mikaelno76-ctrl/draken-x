/**
 * ============================================================================
 * DRAKEN X — GRÖNSKAN
 *
 * Träd, buskar, vass och gräs som rör sig i vinden. SceneKits tree() och bush()
 * lämnar över hit, så alla scener som planterar något får samma växtlighet.
 *
 *   tree(parent, kind, x, z, h, col, opts)   'leaf', 'birch', 'spruce', 'palm', 'acacia', 'eucalyptus', 'enset', 'cypress'
 *   bush(parent, x, z, s, col, flower, opts)
 *   crown(parent, lumps, opts)               ett lövverk för sig (äppelträdet på Harpsund)
 *   reeds(parent, list, opts)                vassruggar, en instans per rugge
 *   tufts(parent, list, opts)                grästuvor
 *   litter(parent, list, colors, size)       nedfallna löv på marken
 *   setWind(k)                               vindstyrka för scenen (1 = stilla sommarvind)
 *   tick(t)                                  anropas av renderaren varje bildruta
 *
 * Lövverket är ett mörkt inre med hundratals små lövkort utanpå. Korten har
 * klotets normaler, så ljuset faller mjukt över kronan medan kanten blir lövig.
 * Vinden räknas i grafikkortet: varje hörn har en vikt (sway) som säger hur
 * mycket det följer med, noll vid roten och mest i topparna.
 *
 * Allt är bara bild. Inga klickytor, flaggor eller repliker rörs härifrån.
 * ============================================================================
 */
window.Gronska = (function () {
    'use strict';
    const T = THREE, K = window.SceneKit;
    const U = { uGTime: { value: 0 }, uGWind: { value: 1 } };

    const WIND = [
        '#ifdef USE_INSTANCING',
        '    vec4 gwp = modelMatrix * instanceMatrix * vec4(transformed, 1.0);',
        '#else',
        '    vec4 gwp = modelMatrix * vec4(transformed, 1.0);',
        '#endif',
        '    float gph = gwp.x * 0.35 + gwp.z * 0.27;',
        '    float ggust = 0.6 + 0.4 * sin(uGTime * 0.37 + gwp.x * 0.13 + gwp.z * 0.05);',
        '    float gsw = sway * uGWind * ggust;',
        '    transformed.x += gsw * (0.04 + sin(uGTime * 1.2 + gph) * 0.06 + sin(uGTime * 3.3 + gph * 2.3 + gwp.y * 1.7) * 0.018);',
        '    transformed.z += gsw * cos(uGTime * 0.95 + gph * 1.3) * 0.035;',
        '    transformed.y += gsw * sin(uGTime * 2.6 + gph * 1.9 + gwp.y * 2.3) * 0.012;'
    ].join('\n');

    /** Gör ett material vindkänsligt. Geometrin måste ha attributen sway och color. */
    function windify(m) {
        m.onBeforeCompile = (sh) => {
            sh.uniforms.uGTime = U.uGTime; sh.uniforms.uGWind = U.uGWind;
            sh.vertexShader = sh.vertexShader
                .replace('#include <common>', '#include <common>\nattribute float sway;\nuniform float uGTime;\nuniform float uGWind;')
                .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + WIND);
        };
        m.customProgramCacheKey = () => 'gronska-vind';
        return m;
    }
    function windMat(o) { return windify(new T.MeshStandardMaterial(Object.assign({ roughness: 0.86, metalness: 0, vertexColors: true }, o || {}))); }

    /** Slumptal som blir desamma varje gång för samma frö, så att ett träd ser likadant ut vid varje besök. */
    function rng(seed) {
        let a = (seed * 2654435761) >>> 0 || 1;
        return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    }

    // ---------------------------------------------------------------- texturer
    const _tex = {};
    function tex(name) {
        if (_tex[name]) return _tex[name];
        const r = rng(name.length * 977 + name.charCodeAt(0));
        let t;
        const leaf = (g, x, y, len, wid, ang, shade) => {
            g.save(); g.translate(x, y); g.rotate(ang);
            const c = Math.round(255 * shade), d = Math.round(255 * shade * 0.8);
            const gr = g.createLinearGradient(0, -wid, 0, wid); gr.addColorStop(0, 'rgb(' + c + ',' + c + ',' + c + ')'); gr.addColorStop(1, 'rgb(' + d + ',' + d + ',' + d + ')');
            g.fillStyle = gr; g.beginPath(); g.moveTo(-len / 2, 0); g.quadraticCurveTo(-len * 0.1, -wid, len / 2, 0); g.quadraticCurveTo(-len * 0.1, wid, -len / 2, 0); g.fill();
            g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-len / 2, 0); g.lineTo(len / 2, 0); g.stroke();
            g.restore();
        };
        if (name === 'lov') t = K.canvasTexture(256, 256, (g, w, h) => {            // en näve ovala löv
            g.clearRect(0, 0, w, h);
            for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + r() * 0.6, d = 28 + r() * 62; leaf(g, w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, 74 + r() * 30, 21 + r() * 9, a + (r() - 0.5) * 1.2, 0.72 + r() * 0.28); }
            for (let i = 0; i < 4; i++) leaf(g, w / 2 + (r() - 0.5) * 50, h / 2 + (r() - 0.5) * 50, 80, 25, r() * 6.283, 0.86 + r() * 0.14);
        });
        else if (name === 'bjork') t = K.canvasTexture(128, 256, (g, w, h) => {     // hängande kvist med små löv
            g.clearRect(0, 0, w, h);
            for (let k = 0; k < 3; k++) {
                const x0 = 26 + k * 38 + r() * 8; let x = x0;
                g.strokeStyle = 'rgba(90,70,50,1)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, 0);
                for (let y = 0; y <= h - 14; y += 14) { x = x0 + Math.sin(y * 0.03 + k) * 6; g.lineTo(x, y); } g.stroke();
                for (let y = 8; y < h - 20; y += 15) { const xx = x0 + Math.sin(y * 0.03 + k) * 6, s = (y / 15 | 0) % 2 ? 1 : -1; leaf(g, xx + s * 12, y + 6, 30 + r() * 8, 11 + r() * 3, s > 0 ? 0.6 : Math.PI - 0.6, 0.72 + r() * 0.28); }
            }
        });
        else if (name === 'euk') t = K.canvasTexture(128, 256, (g, w, h) => {      // hängande knippe av långa, smala blad
            g.clearRect(0, 0, w, h);
            g.strokeStyle = 'rgba(110,96,80,1)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2 + 4, h * 0.3); g.stroke();
            for (let i = 0; i < 11; i++) { const x0 = w / 2 + (r() - 0.5) * 26, y0 = r() * h * 0.3, a = Math.PI / 2 + (r() - 0.5) * 0.9, L = h * (0.5 + r() * 0.28); leaf(g, x0 + Math.cos(a) * L / 2, y0 + Math.sin(a) * L / 2, L, 11 + r() * 5, a, 0.7 + r() * 0.3); }
        });
        else if (name === 'akacia') t = K.canvasTexture(256, 256, (g, w, h) => {    // fina parblad
            g.clearRect(0, 0, w, h);
            for (let k = 0; k < 9; k++) {
                const a = r() * 6.283, x0 = w / 2 + (r() - 0.5) * 90, y0 = h / 2 + (r() - 0.5) * 90, L = 80 + r() * 40, sh = 0.72 + r() * 0.28;
                for (let i = 0; i < 11; i++) { const u = i / 10 - 0.5, x = x0 + Math.cos(a) * L * u, y = y0 + Math.sin(a) * L * u; leaf(g, x + Math.cos(a + 1.57) * 9, y + Math.sin(a + 1.57) * 9, 20, 6.5, a + 1.2, sh); leaf(g, x - Math.cos(a + 1.57) * 9, y - Math.sin(a + 1.57) * 9, 20, 6.5, a - 1.2, sh); }
            }
        });
        else if (name === 'palm') t = K.canvasTexture(128, 512, (g, w, h) => {      // ett palmblad, roten nedtill
            g.clearRect(0, 0, w, h);
            for (let y = h - 6; y > 8; y -= 9) { const u = 1 - y / h, half = (w / 2 - 4) * Math.pow(Math.sin(Math.min(1, u * 1.04 + 0.04) * Math.PI), 0.55), sh = 0.7 + r() * 0.3, c = Math.round(255 * sh); g.strokeStyle = 'rgb(' + c + ',' + c + ',' + c + ')'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 - half, y - 16 - half * 0.25); g.moveTo(w / 2, y); g.lineTo(w / 2 + half, y - 16 - half * 0.25); g.stroke(); }
            g.strokeStyle = 'rgb(150,150,130)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 6); g.stroke();
        });
        else if (name === 'banan') t = K.canvasTexture(128, 512, (g, w, h) => {    // ett brett blad med mittnerv, roten nedtill
            g.clearRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgb(190,190,190)'); gr.addColorStop(0.5, 'rgb(250,250,250)'); gr.addColorStop(1, 'rgb(170,170,170)');
            g.fillStyle = gr; g.beginPath(); g.moveTo(w / 2, h); g.bezierCurveTo(-w * 0.1, h * 0.8, -w * 0.05, h * 0.18, w / 2, 0); g.bezierCurveTo(w * 1.05, h * 0.18, w * 1.1, h * 0.8, w / 2, h); g.fill();
            g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const y = h * (0.15 + r() * 0.7), left = r() < 0.5; g.beginPath(); g.moveTo(left ? 0 : w, y); g.lineTo(left ? w * (0.14 + r() * 0.2) : w * (0.86 - r() * 0.2), y + 5); g.lineTo(left ? 0 : w, y + 9 + r() * 6); g.fill(); }
            g.globalCompositeOperation = 'source-atop'; g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 1; for (let y = 10; y < h; y += 8) { g.beginPath(); g.moveTo(w / 2, y + 10); g.lineTo(0, y - 6); g.moveTo(w / 2, y + 10); g.lineTo(w, y - 6); g.stroke(); }
            g.strokeStyle = 'rgb(210,214,170)'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 4); g.stroke(); g.globalCompositeOperation = 'source-over';
        });
        else if (name === 'blom') t = K.canvasTexture(128, 128, (g, w, h) => {      // några små blommor
            g.clearRect(0, 0, w, h);
            for (let k = 0; k < 5; k++) { const x = 26 + r() * 76, y = 26 + r() * 76, s = 13 + r() * 6; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + k; g.fillStyle = 'rgb(255,255,255)'; g.beginPath(); g.arc(x + Math.cos(a) * s * 0.6, y + Math.sin(a) * s * 0.6, s * 0.5, 0, 7); g.fill(); } g.fillStyle = 'rgb(255,226,120)'; g.beginPath(); g.arc(x, y, s * 0.3, 0, 7); g.fill(); }
        });
        else if (name === 'gran') t = K.canvasTexture(256, 256, (g, w, h) => {     // grankrage: tät upptill, grenfingrar med barr nedtill
            g.clearRect(0, 0, w, h); g.fillStyle = 'rgb(120,120,120)'; g.fillRect(0, 0, w, h * 0.42);
            for (let k = 0; k < 9; k++) { const x0 = (k + 0.5) / 9 * w + (r() - 0.5) * 8, len = h * (0.78 + r() * 0.22), wid = w / 9 * (0.52 + r() * 0.2); g.fillStyle = 'rgb(150,150,150)'; g.beginPath(); g.moveTo(x0 - wid, 0); g.lineTo(x0 + wid, 0); g.lineTo(x0 + wid * 0.5, len * 0.8); g.lineTo(x0, len); g.lineTo(x0 - wid * 0.5, len * 0.8); g.fill(); }
            for (let i = 0; i < 1500; i++) { const x = r() * w, y = r() * h, c = 110 + r() * 145 | 0; g.strokeStyle = 'rgba(' + c + ',' + c + ',' + c + ',0.9)'; g.globalCompositeOperation = 'source-atop'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 9, y + 5 + r() * 8); g.stroke(); }
            g.globalCompositeOperation = 'source-over';
        });
        else if (name === 'bark') t = K.canvasTexture(64, 128, (g, w, h) => {
            g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 90; i++) { const c = 70 + r() * 110 | 0; g.fillStyle = 'rgb(' + c + ',' + c + ',' + c + ')'; g.fillRect(r() * w, r() * h, 1.5 + r() * 2.5, 10 + r() * 34); }
        });
        else if (name === 'bjorkbark') t = K.canvasTexture(64, 128, (g, w, h) => {
            g.fillStyle = '#f4f2ea'; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(30,26,22,' + (0.5 + r() * 0.5) + ')'; g.fillRect(r() * w, r() * h, 5 + r() * 16, 1.5 + r() * 2.5); }
            for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(30,26,22,0.85)'; g.beginPath(); g.ellipse(r() * w, r() * h, 5 + r() * 4, 3 + r() * 3, 0, 0, 7); g.fill(); }
        });
        else t = K.canvasTexture(64, 128, (g, w, h) => {                             // palmstam med ringar
            g.fillStyle = '#a0a0a0'; g.fillRect(0, 0, w, h);
            for (let y = 0; y < h; y += 10) { g.fillStyle = 'rgba(40,30,20,0.55)'; g.fillRect(0, y, w, 2.5); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, y + 3, w, 2); }
        });
        t.wrapS = t.wrapT = T.RepeatWrapping;
        if ('anisotropy' in t) t.anisotropy = 4;
        _tex[name] = t;
        return t;
    }

    // -------------------------------------------------------------- geometrier
    function geo(P, N, C, S, UV, IDX) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
        g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
        g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
        g.setAttribute('sway', new T.Float32BufferAttribute(S, 1));
        if (UV) g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2));
        if (IDX) g.setIndex(IDX);
        return g;
    }

    /** Stam eller gren: en ring som sveps längs punkterna och smalnar av. */
    function limb(pts, r0, r1, swayAt, o = {}) {
        const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2]))), ts = o.ts || 7, rs = o.rs || 7;
        const P = [], N = [], C = [], S = [], UV = [], IDX = [], p = new T.Vector3(), tg = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), ref = new T.Vector3(0, 0, 1);
        const len = curve.getLength(), base = o.color || [1, 1, 1];
        for (let i = 0; i <= ts; i++) {
            const u = i / ts; curve.getPoint(u, p); curve.getTangent(u, tg);
            a.crossVectors(tg, ref); if (a.lengthSq() < 1e-4) a.set(1, 0, 0); a.normalize(); b.crossVectors(tg, a).normalize();
            let rad = r0 + (r1 - r0) * u; if (o.flare && u < 0.18) rad *= 1 + o.flare * Math.pow(1 - u / 0.18, 2);
            const sh = (o.dark ? 0.55 + 0.45 * Math.min(1, u * 2.5) : 1);
            for (let j = 0; j <= rs; j++) {
                const an = j / rs * Math.PI * 2, cx = Math.cos(an), sy = Math.sin(an);
                const nx = a.x * cx + b.x * sy, ny = a.y * cx + b.y * sy, nz = a.z * cx + b.z * sy;
                P.push(p.x + nx * rad, p.y + ny * rad, p.z + nz * rad); N.push(nx, ny, nz); C.push(base[0] * sh, base[1] * sh, base[2] * sh);
                S.push(swayAt(p.y)); UV.push(j / rs * (o.uRep || 2), u * len * (o.vRep || 0.9));
            }
        }
        for (let i = 0; i < ts; i++) for (let j = 0; j < rs; j++) { const q = i * (rs + 1) + j; IDX.push(q, q + 1, q + rs + 1, q + 1, q + rs + 2, q + rs + 1); }
        return geo(P, N, C, S, UV, IDX);
    }

    /** Det mörka inre i ett lövverk: knöliga klot, sammanslagna. */
    function blob(lumps, color, swayAt, R, k = 0.8) {
        const P = [], N = [], C = [], S = [], c = new T.Color(color), ico = new T.IcosahedronGeometry(1, 2), src = ico.attributes.position;
        let y0 = Infinity, y1 = -Infinity; lumps.forEach(l => { y0 = Math.min(y0, l[1] - l[4]); y1 = Math.max(y1, l[1] + l[4]); });
        lumps.forEach((l) => {
            const ph = R() * 9;
            for (let i = 0; i < src.count; i++) {
                const x = src.getX(i), y = src.getY(i), z = src.getZ(i);
                const d = k * (1 + 0.1 * Math.sin(x * 5.1 + ph) * Math.sin(y * 4.3 + ph * 1.7) + 0.08 * Math.sin(z * 6.3 + x * 3.1 + ph));
                const px = l[0] + x * l[3] * d, py = l[1] + y * l[4] * d, pz = l[2] + z * l[5] * d;
                P.push(px, py, pz);
                const nl = Math.hypot(x / l[3], y / l[4], z / l[5]) || 1; N.push(x / l[3] / nl, y / l[4] / nl, z / l[5] / nl);
                const sh = 0.16 + 0.2 * (py - y0) / (y1 - y0 || 1) + (y > 0 ? 0.08 : 0);
                C.push(c.r * sh, c.g * sh, c.b * sh); S.push(swayAt(py));
            }
        });
        ico.dispose();
        return geo(P, N, C, S, null, null);
    }

    /** Lövkorten utanpå. lumps: [x, y, z, rx, ry, rz]. */
    function cards(lumps, o, swayAt, R) {
        const P = [], N = [], C = [], S = [], UV = [], IDX = [];
        const base = new T.Color(o.color), alt = o.alt != null ? new T.Color(o.alt) : null, c = new T.Color();
        let y0 = Infinity, y1 = -Infinity, cx = 0, cy = 0, cz = 0;
        lumps.forEach(l => { y0 = Math.min(y0, l[1] - l[4]); y1 = Math.max(y1, l[1] + l[4]); cx += l[0]; cy += l[1]; cz += l[2]; });
        cx /= lumps.length; cy /= lumps.length; cz /= lumps.length;
        const n3 = new T.Vector3(), t3 = new T.Vector3(), b3 = new T.Vector3(), up = new T.Vector3(0, 1, 0), ln = new T.Vector3(), tmp = new T.Vector3();
        const size = o.size, flat = o.flat || 0, hang = !!o.hang, aspect = o.aspect || 1, flutter = o.flutter === undefined ? 0.5 : o.flutter;
        lumps.forEach(l => {
            const pw = 1.6, area = 4 * Math.PI * Math.pow((Math.pow(l[3] * l[4], pw) + Math.pow(l[3] * l[5], pw) + Math.pow(l[4] * l[5], pw)) / 3, 1 / pw);
            const n = Math.max(6, Math.round(area / (size * size * aspect) * 1.9 * (o.density || 1)));
            for (let i = 0; i < n; i++) {
                let dx, dy, dz, guard = 0;
                do { const u = R() * 2 - 1, a = R() * 6.283, s = Math.sqrt(1 - u * u); dx = s * Math.cos(a); dy = u; dz = s * Math.sin(a); }
                while (guard++ < 8 && ((dy < -0.45 && R() < 0.7) || (dz < -0.35 && R() < (o.backCull === undefined ? 0.5 : o.backCull))));
                const rr = 0.84 + R() * 0.26;
                const px = l[0] + dx * l[3] * rr, py = l[1] + dy * l[4] * rr, pz = l[2] + dz * l[5] * rr;
                n3.set(dx / l[3], dy / l[4], dz / l[5]).normalize();
                n3.x += (R() - 0.5) * 0.9; n3.y += (R() - 0.5) * 0.9 + flat * 1.6; n3.z += (R() - 0.5) * 0.9 + 0.25; n3.normalize();
                if (hang) { t3.set(-n3.z, 0, n3.x); if (t3.lengthSq() < 1e-4) t3.set(1, 0, 0); t3.normalize(); b3.set((R() - 0.5) * 0.25, -1, (R() - 0.5) * 0.25).normalize(); }
                else { t3.crossVectors(up, n3); if (t3.lengthSq() < 1e-4) t3.set(1, 0, 0); t3.normalize(); b3.crossVectors(n3, t3); const ro = R() * 6.283, co = Math.cos(ro), si = Math.sin(ro); tmp.copy(t3).multiplyScalar(co).addScaledVector(b3, si); b3.multiplyScalar(co).addScaledVector(t3, -si); t3.copy(tmp); }
                const w = size * aspect * (0.75 + R() * 0.5), h = size * (0.75 + R() * 0.5) * (hang ? o.hangLen || 1.7 : 1);
                ln.set(px - cx, py - cy, pz - cz).normalize().lerp(up, 0.28).normalize();
                const k = (py - y0) / (y1 - y0 || 1);
                let sh = (0.5 + 0.5 * k) * (0.66 + R() * 0.62); if (dy < -0.1) sh *= 0.78;
                c.copy(base); if (alt && R() < (o.altShare || 0.2)) c.lerp(alt, 0.55 + R() * 0.45); else { c.r += (R() - 0.35) * 0.1; c.g += (R() - 0.35) * 0.12; } c.multiplyScalar(sh);
                const q = P.length / 3, sw = swayAt(py), fl = flutter * (0.6 + R() * 0.8), flip = R() < 0.5;
                const corner = (su, sv, extra) => {
                    const oy = hang ? (sv + 0.5) : sv;     // hängande kort fäster i överkanten
                    P.push(px + t3.x * w * su + b3.x * h * oy, py + t3.y * w * su + b3.y * h * oy, pz + t3.z * w * su + b3.z * h * oy);
                    N.push(ln.x, ln.y, ln.z); C.push(c.r, c.g, c.b); S.push(sw + extra); UV.push(flip ? 0.5 - su : su + 0.5, hang ? 0.5 - sv : sv + 0.5);
                };
                corner(-0.5, -0.5, hang ? 0 : fl * 0.3); corner(0.5, -0.5, hang ? 0 : fl); corner(0.5, 0.5, fl); corner(-0.5, 0.5, hang ? fl : fl * 0.5);
                IDX.push(q, q + 1, q + 2, q, q + 2, q + 3, q, q + 2, q + 1, q, q + 3, q + 2);
            }
        });
        return geo(P, N, C, S, UV, IDX);
    }

    /** Ett helt lövverk: mörkt inre och lövkort. Returnerar en grupp. */
    function crown(parent, lumps, o) {
        const g = new T.Group(), R = o.rng || rng(o.seed || 7), swayAt = o.swayAt || (() => o.sway || 0.6);
        const inner = new T.Mesh(blob(lumps, o.inner != null ? o.inner : o.color, swayAt, R, o.core || 0.8), windMat({ roughness: 0.95 }));
        inner.castShadow = o.shadow !== false; inner.receiveShadow = false; g.add(inner);
        const m = windMat({ map: tex(o.tex || 'lov'), alphaTest: 0.4, roughness: o.wet ? 0.5 : 0.8 });
        const leaves = new T.Mesh(cards(lumps, o, swayAt, R), m); leaves.castShadow = false; leaves.receiveShadow = false; g.add(leaves);
        g.userData.noContact = true; g.userData.leaves = leaves;
        if (parent) parent.add(g);
        return g;
    }

    const rgb = (hex, k = 1) => { const c = new T.Color(hex); return [c.r * k, c.g * k, c.b * k]; };
    const seedOf = (x, z, h) => Math.abs(Math.round(x * 131 + z * 71 + h * 17)) + 3;

    // ------------------------------------------------------------------- träd
    function leafTree(g, h, col, o, R) {
        const S = (o.sway === undefined ? 1 : o.sway) * h * 0.2, swayAt = (y) => S * Math.pow(Math.max(0, Math.min(1.1, y / h)), 1.7);
        const lean = (R() - 0.5) * 0.06 * h, bark = windMat({ map: tex('bark'), roughness: 0.95 }), bc = rgb(o.bark || 0x5a4634);
        const top = [lean, h * 0.46, 0];
        g.add(new T.Mesh(limb([[0, 0, 0], [lean * 0.3, h * 0.2, 0], top, [lean * 1.2, h * 0.62, 0]], h * 0.05, h * 0.026, swayAt, { flare: 0.5, color: bc, dark: true }), bark));
        const lumps = [[lean, h * 0.70, 0, h * 0.30, h * 0.26, h * 0.28], [h * 0.22 + lean, h * 0.60, h * 0.08, h * 0.24, h * 0.20, h * 0.22], [-h * 0.21 + lean, h * 0.62, -h * 0.05, h * 0.23, h * 0.19, h * 0.22],
            [h * 0.04 + lean, h * 0.87, h * 0.02, h * 0.19, h * 0.15, h * 0.18], [-h * 0.05 + lean, h * 0.57, h * 0.2, h * 0.2, h * 0.16, h * 0.16]];
        [1, 2].forEach(i => { const l = lumps[i]; g.add(new T.Mesh(limb([[top[0], top[1] - h * 0.04, 0], [(top[0] + l[0]) / 2, h * 0.52, l[2] / 2], [l[0] * 0.8, l[1] - l[4] * 0.3, l[2]]], h * 0.024, h * 0.01, swayAt, { ts: 4, rs: 5, color: bc }), bark)); });
        g.children.forEach(m => { m.castShadow = true; });
        crown(g, lumps, Object.assign({ color: col, size: h * 0.075, tex: 'lov', swayAt, rng: R }, o));
    }
    function birch(g, h, col, o, R) {
        const S = (o.sway === undefined ? 1 : o.sway) * h * 0.26, swayAt = (y) => S * Math.pow(Math.max(0, Math.min(1.1, y / h)), 1.9);
        const euc = o.species === 'eucalyptus';
        const bark = windMat({ map: tex(euc ? 'bark' : 'bjorkbark'), roughness: 0.8 }), bc = euc ? rgb(0xc8c0b0) : [1, 1, 1];
        const b1 = (R() - 0.5) * 0.08 * h, b2 = (R() - 0.5) * 0.06 * h;
        const trunk = new T.Mesh(limb([[0, 0, 0], [b1 * 0.5, h * 0.3, 0], [b1, h * 0.6, b2 * 0.3], [b1 + b2, h * 0.9, b2 * 0.5]], h * (euc ? 0.03 : 0.026), h * 0.007, swayAt, { flare: 0.35, color: bc, dark: !euc, ts: 9, vRep: 0.7 }), bark);
        trunk.castShadow = true; g.add(trunk);
        const x0 = b1, lumps = [[x0, h * 0.74, 0, h * 0.17, h * 0.23, h * 0.16], [x0 + h * 0.1, h * 0.6, h * 0.04, h * 0.13, h * 0.17, h * 0.12], [x0 - h * 0.09, h * 0.63, -h * 0.03, h * 0.12, h * 0.16, h * 0.12], [x0 + b2, h * 0.93, 0, h * 0.09, h * 0.1, h * 0.09]];
        crown(g, lumps, Object.assign(euc ? { color: col, size: h * 0.07, aspect: 0.7, tex: 'euk', hang: true, hangLen: 1.7, swayAt, rng: R, flutter: 0.8, core: 0.7, density: 1.0 } : { color: col, size: h * 0.052, aspect: 0.75, tex: 'bjork', hang: true, hangLen: 1.9, swayAt, rng: R, flutter: 0.8, core: 0.62, density: 1.25 }, o));
    }
    function spruce(g, h, col, o, R) {
        const S = (o.sway === undefined ? 1 : o.sway) * h * 0.1, swayAt = (y) => S * Math.pow(Math.max(0, Math.min(1.1, y / h)), 2);
        const trunk = new T.Mesh(limb([[0, 0, 0], [0, h * 0.5, 0], [0, h * 0.98, 0]], h * 0.035, h * 0.006, swayAt, { flare: 0.3, color: rgb(0x4a3828), ts: 5 }), windMat({ map: tex('bark'), roughness: 0.95 }));
        trunk.castShadow = true; g.add(trunk);
        // grenvarv: varje varv är en krage av hängande grenar, tätast in mot stammen och fransig i kanten
        const P = [], N = [], C = [], Sx = [], UV = [], c = new T.Color(col || 0x23522c), tiers = 11, seg = 20;
        for (let i = 0; i < tiers; i++) {
            const u = i / (tiers - 1), yb = h * (0.12 + u * 0.7), rad = h * 0.31 * (1 - u * 0.88), hh = h * (0.26 - u * 0.1), ph = R() * 6.283, ring = [];
            for (let j = 0; j <= seg; j++) { const jj = j % seg, a = jj / seg * 6.283 + ph; if (j < seg) ring.push([a, rad * (0.9 + R() * 0.2), yb - rad * (0.2 + R() * 0.14), 0.85 + R() * 0.35]); else ring.push(ring[0]); }
            for (let j = 0; j < seg; j++) {
                const A = ring[j], B = ring[j + 1], am = (A[0] + (j + 1 === seg ? A[0] + 6.283 / seg : B[0])) / 2;
                const push = (x, y, z, a, sh, sw, uu, vv) => { P.push(x, y, z); const nl = Math.hypot(1, 0.6); N.push(Math.cos(a) / nl, 0.6 / nl, Math.sin(a) / nl); C.push(c.r * sh, c.g * sh * 1.04, c.b * sh); Sx.push(sw); UV.push(uu, vv); };
                push(0, yb + hh, 0, am, 0.42, swayAt(yb + hh), (j + 0.5) / seg * 5, 1);
                push(Math.cos(B[0]) * B[1], B[2], Math.sin(B[0]) * B[1], B[0], B[3], swayAt(B[2]) + S * 0.4 * (1 - u * 0.5), (j + 1) / seg * 5, 0);
                push(Math.cos(A[0]) * A[1], A[2], Math.sin(A[0]) * A[1], A[0], A[3], swayAt(A[2]) + S * 0.4 * (1 - u * 0.5), j / seg * 5, 0);
            }
        }
        const m = new T.Mesh(geo(P, N, C, Sx, UV, null), windMat({ map: tex('gran'), alphaTest: 0.4, roughness: o.wet ? 0.6 : 0.9, side: T.DoubleSide })); m.castShadow = true; g.add(m);
    }
    function palm(g, h, col, o, R) {
        const S = (o.sway === undefined ? 1 : o.sway) * h * 0.1, swayAt = (y) => S * Math.pow(Math.max(0, Math.min(1.1, y / h)), 2);
        const F = Object.assign({ n: 15, len: 0.44, width: 0.075, rise: [0.15, 0.5], droop: null, reach: 1, tex: 'palm', stem: 1, lean: 0.1, r0: 0.032, r1: 0.02, bark: 0x8a7458 }, o.frond || {}), H = h * F.stem;
        const lx = h * F.lean * (R() < 0.5 ? -1 : 1), top = new T.Vector3(lx, H, 0);
        const trunk = new T.Mesh(limb([[0, 0, 0], [lx * 0.2, H * 0.35, 0], [lx * 0.65, H * 0.7, 0], [lx, H, 0]], Math.max(0.09, h * F.r0), Math.max(0.06, h * F.r1), swayAt, { flare: 0.5, color: rgb(F.bark), ts: 9, vRep: 1.6, uRep: 1 }), windMat({ map: tex('palmbark'), roughness: 0.9 }));
        trunk.castShadow = true; g.add(trunk);
        const P = [], N = [], C = [], Sx = [], UV = [], IDX = [], c = new T.Color(col || 0x2f7a36), n = F.n, seg = 7;
        for (let i = 0; i < n; i++) {
            const a = i / n * 6.283 + R() * 0.3, L = h * F.len * (0.8 + R() * 0.35), rise = F.rise[0] + R() * F.rise[1], W = h * F.width, sh = 0.7 + R() * 0.4, ca = Math.cos(a), sa = Math.sin(a), q0 = P.length / 3, droop = F.droop === null ? 0.55 + rise * 0.6 : F.droop;
            for (let s = 0; s <= seg; s++) {
                const u = s / seg, out = L * F.reach * (u - 0.12 * u * u), yy = L * (rise * u - droop * u * u), k = sh * (0.75 + 0.25 * u);
                for (let e = -1; e <= 1; e += 2) {
                    P.push(top.x + ca * out - sa * W * e, top.y + yy - Math.abs(e) * W * 0.22, top.z + sa * out + ca * W * e);
                    N.push(ca * 0.25, 0.95, sa * 0.25); C.push(c.r * k, c.g * k, c.b * k); Sx.push(swayAt(H) + S * 1.6 * u * u); UV.push(e < 0 ? 0 : 1, u);
                }
            }
            for (let s = 0; s < seg; s++) { const q = q0 + s * 2; IDX.push(q, q + 1, q + 2, q + 1, q + 3, q + 2, q, q + 2, q + 1, q + 1, q + 2, q + 3); }
        }
        const m = new T.Mesh(geo(P, N, C, Sx, UV, IDX), windMat({ map: tex(F.tex), alphaTest: 0.35, roughness: 0.7 })); m.castShadow = false; g.add(m);
        const heart = new T.Mesh(new T.SphereGeometry(Math.max(0.12, h * 0.04), 8, 6), new T.MeshStandardMaterial({ color: 0x5a4a30, roughness: 0.9 })); heart.position.copy(top); g.add(heart);
    }
    function acacia(g, h, col, o, R) {
        const S = (o.sway === undefined ? 1 : o.sway) * h * 0.14, swayAt = (y) => S * Math.pow(Math.max(0, Math.min(1.1, y / h)), 1.8);
        const bark = windMat({ map: tex('bark'), roughness: 0.95 }), bc = rgb(0x6a5238), lx = h * 0.07;
        const fork = [lx, h * 0.42, 0];
        g.add(new T.Mesh(limb([[0, 0, 0], [lx * 0.4, h * 0.2, 0], fork], h * 0.045, h * 0.03, swayAt, { flare: 0.5, color: bc, dark: true, ts: 5 }), bark));
        const lumps = [[h * 0.05, h * 0.8, 0, h * 0.56, h * 0.085, h * 0.38], [-h * 0.27, h * 0.72, h * 0.08, h * 0.3, h * 0.065, h * 0.26], [h * 0.32, h * 0.74, -h * 0.05, h * 0.27, h * 0.06, h * 0.22]];
        [[-0.3, 0.1], [0.05, -0.12], [0.36, 0.06], [-0.05, 0.16]].forEach(([dx, dz]) => g.add(new T.Mesh(limb([fork, [lx + h * dx * 0.45, h * 0.6, h * dz * 0.5], [lx + h * dx, h * 0.76, h * dz]], h * 0.024, h * 0.008, swayAt, { ts: 5, rs: 5, color: bc }), bark)));
        g.children.forEach(m => { m.castShadow = true; });
        crown(g, lumps, Object.assign({ color: col || 0x5a7a2e, size: h * 0.085, tex: 'akacia', flat: 0.7, swayAt, rng: R, core: 0.7, backCull: 0.2 }, o));
    }

    function tree(parent, kind, x, z, h = 3, col, opts) {
        const g = new T.Group(), o = opts || {}, R = rng(seedOf(x, z, h));
        if (kind === 'spruce') spruce(g, h, col, o, R);
        else if (kind === 'birch' || kind === 'eucalyptus') birch(g, h, col || 0x7aa83a, kind === 'eucalyptus' ? Object.assign({ species: 'eucalyptus' }, o) : o, R);
        else if (kind === 'palm') palm(g, h, col, o, R);
        else if (kind === 'enset') palm(g, h, col || 0x4a8a3a, Object.assign({}, o, { frond: { n: 9, len: 0.78, width: 0.15, rise: [0.95, 0.35], droop: 0.5, reach: 0.5, tex: 'banan', stem: 0.26, lean: 0.03, r0: 0.07, r1: 0.05, bark: 0x7a8a4a } }), R);      // falsk banan
        else if (kind === 'cypress') { const S = (o.sway === undefined ? 1 : o.sway) * h * 0.08, sw = (y) => S * Math.pow(Math.max(0, Math.min(1.1, y / h)), 2); const tr = new T.Mesh(limb([[0, 0, 0], [0, h * 0.5, 0]], h * 0.02, h * 0.012, sw, { color: rgb(0x4a3828), ts: 3 }), windMat({ map: tex('bark'), roughness: 0.95 })); g.add(tr); crown(g, [[0, h * 0.54, 0, h * 0.085, h * 0.47, h * 0.085], [0.01 * h, h * 0.3, 0, h * 0.1, h * 0.24, h * 0.1]], Object.assign({ color: col || 0x2a4a30, size: h * 0.04, tex: 'akacia', swayAt: sw, rng: R, core: 0.88, density: 0.8 }, o)); }
        else if (kind === 'acacia') acacia(g, h, col, o, R);
        else leafTree(g, h, col || 0x3f7a34, o, R);
        g.position.set(x, 0, z);
        g.userData.noContact = true;
        if (parent) parent.add(g);
        return g;
    }

    function bush(parent, x, z, s = 0.6, col = 0x2f6a30, flower, opts) {
        const g = new T.Group(), o = opts || {}, R = rng(seedOf(x, z, s * 10));
        const S = (o.sway === undefined ? 1 : o.sway) * 0.35, swayAt = (y) => S * Math.pow(Math.max(0, Math.min(1.2, y / (s * 1.5))), 1.5);
        const lumps = [[0, s * 0.68, 0, s * 1.2, s * 0.78, s], [s * 0.7, s * 0.55, s * 0.1, s * 0.72, s * 0.66, s * 0.7], [-s * 0.55, s * 0.45, s * 0.2, s * 0.6, s * 0.5, s * 0.6]];
        crown(g, lumps, Object.assign({ color: col, size: Math.max(0.16, s * 0.3), tex: 'lov', swayAt, rng: R, density: 1.2 }, o));
        if (flower) {
            const fl = cards(lumps.map(l => [l[0], l[1] + l[4] * 0.1, l[2] + l[5] * 0.15, l[3] * 1.02, l[4] * 1.02, l[5] * 1.02]), { color: flower, size: Math.max(0.16, s * 0.3), density: 0.32, flutter: 0.4, backCull: 0.9 }, swayAt, R);
            const fm = new T.Mesh(fl, windMat({ map: tex('blom'), alphaTest: 0.4, roughness: 0.6 })); fm.userData.noContact = true; g.add(fm);
            const col3 = fl.attributes.color; for (let i = 0; i < col3.count; i++) { const k = Math.max(col3.getX(i), col3.getY(i), col3.getZ(i)) || 1, f = new T.Color(flower); col3.setXYZ(i, f.r * (0.85 + 0.15 * k), f.g * (0.85 + 0.15 * k), f.b * (0.85 + 0.15 * k)); }
        }
        g.position.set(x, 0, z); g.userData.noContact = true;
        if (parent) parent.add(g);
        return g;
    }

    // ---------------------------------------------------- vass, gräs och löv
    function blades(n, H, spread, R, o = {}) {
        const P = [], N = [], C = [], S = [], IDX = [], c1 = new T.Color(o.color || 0x7a8a3a), c2 = new T.Color(o.tip || 0xb8a860), c = new T.Color();
        for (let i = 0; i < n; i++) {
            const bx = (R() - 0.5) * spread, bz = (R() - 0.5) * spread * 0.6, hh = H * (0.6 + R() * 0.5), w = (o.width || 0.022) * (0.7 + R() * 0.6), a = R() * 3.14, lean = (R() - 0.5) * 0.35, ca = Math.cos(a), sa = Math.sin(a), q0 = P.length / 3, seg = 3;
            for (let s = 0; s <= seg; s++) {
                const u = s / seg, ww = w * (1 - u * 0.85), y = hh * u, off = lean * hh * u * u;
                for (let e = -1; e <= 1; e += 2) { P.push(bx + ca * ww * e + off, y, bz + sa * ww * e); N.push(0, 0.6, 0.8); c.copy(c1).lerp(c2, u * (0.5 + R() * 0.5)).multiplyScalar(0.55 + 0.45 * u); C.push(c.r, c.g, c.b); S.push((o.sway || 1.6) * u * u * (hh / H)); }
            }
            for (let s = 0; s < seg; s++) { const q = q0 + s * 2; IDX.push(q, q + 1, q + 2, q + 1, q + 3, q + 2, q, q + 2, q + 1, q + 1, q + 2, q + 3); }
            if (o.heads && R() < o.heads) {     // kaveldunets bruna kolv
                const q = P.length / 3, y0 = hh * 0.8, y1 = hh * 0.98, r2 = 0.022, x = bx + lean * hh * 0.8;
                [[-r2, y0], [r2, y0], [r2, y1], [-r2, y1]].forEach(([dx, y]) => { P.push(x + dx, y, bz); N.push(0, 0.5, 0.85); C.push(0.22, 0.14, 0.08); S.push((o.sway || 1.6) * 0.85 * (hh / H)); });
                IDX.push(q, q + 1, q + 2, q, q + 2, q + 3, q, q + 2, q + 1, q, q + 3, q + 2);
            }
        }
        return geo(P, N, C, S, null, IDX);
    }
    function instances(parent, g, m, list) {
        const mesh = new T.InstancedMesh(g, m, list.length), d = new T.Object3D();
        list.forEach((p, i) => { d.position.set(p[0], p[1] || 0, p[2]); const s = p[3] || 1; d.scale.set(s, s * (p[4] || 1), s); d.rotation.set(0, 0, 0); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); });
        mesh.castShadow = false; mesh.receiveShadow = false; mesh.frustumCulled = false; mesh.userData.noContact = true;
        if (parent) parent.add(mesh);
        return mesh;
    }
    /** Vassruggar. list: [x, y, z, skala]. */
    function reeds(parent, list, o = {}) { return instances(parent, blades(o.n || 16, o.h || 1.5, o.spread || 0.7, rng(o.seed || 11), Object.assign({ heads: 0.25, sway: 1.9 }, o)), windMat({ roughness: 0.8 }), list); }
    /** Grästuvor. list: [x, y, z, skala]. */
    function tufts(parent, list, o = {}) { return instances(parent, blades(o.n || 12, o.h || 0.3, o.spread || 0.35, rng(o.seed || 5), Object.assign({ color: 0x4a7a34, tip: 0x8aa850, width: 0.016, sway: 0.5 }, o)), windMat({ roughness: 0.85 }), list); }
    /** Nedfallna löv. list: [x, z]. */
    function litter(parent, list, colors, size = 0.09) {
        const g = new T.PlaneGeometry(size, size * 0.62); g.rotateX(-Math.PI / 2);
        const mesh = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, side: T.DoubleSide }), list.length), d = new T.Object3D(), c = new T.Color(), R = rng(list.length + 3);
        list.forEach((p, i) => { d.position.set(p[0], (p[2] === undefined ? 0.016 : p[2]) + R() * 0.004, p[1]); d.rotation.set((R() - 0.5) * 0.3, R() * 6.283, (R() - 0.5) * 0.3); const s = 0.7 + R() * 0.7; d.scale.set(s, 1, s); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); c.set(colors[(R() * colors.length) | 0]).multiplyScalar(0.75 + R() * 0.35); mesh.setColorAt(i, c); });
        mesh.castShadow = false; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.userData.noContact = true;
        if (parent) parent.add(mesh);
        return mesh;
    }

    return {
        tree, bush, crown, reeds, tufts, litter, limb, windMat, windify, tex, rng,
        uniforms: U,
        setWind(k) { U.uGWind.value = k; },
        reset() { U.uGWind.value = 1; },
        tick(t) { U.uGTime.value = t; }
    };
})();
