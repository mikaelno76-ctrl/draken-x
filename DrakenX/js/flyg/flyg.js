/**
 * ============================================================================
 * DRAKEN X — FLYGMOTORN (flyg.js)
 *
 * Här spakar man själv. Planet har fart, tröghet och skevning: spaken åt sidan
 * lutar vingarna, och det är lutningen som svänger. Släpper man spaken rätar
 * planet upp sig.
 *
 *   Pekskärm   dra med tummen var som helst (inte på knapparna)
 *   Mus        håll nere knappen och dra
 *   Tangenter  piltangenter eller WASD, mellanslag = EBK, B = broms, V = vy
 *
 * Ingen dör i det här spelet. Kör man in i något säger berättaren att det inte
 * gick till så, filmen spolas tillbaka några sekunder och man får försöka igen.
 * Knappen "LÅT CONNY FLYGA" finns alltid för den som bara vill titta på utsikten.
 *
 * En flygscen anropar Flyg.enter() när den byggs och Flyg.begin({...}) när
 * planet ska börja flyga, och därefter Flyg.step(dt) i sin update.
 * ============================================================================
 */
(function () {
    'use strict';
    const T = THREE;
    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
    const lerp = (a, b, k) => a + (b - a) * k;
    const ease = (rate, dt) => 1 - Math.exp(-rate * dt);
    const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
    const OSW = '"Oswald", "Arial Narrow", sans-serif', COU = '"Courier Prime", "Courier New", monospace';

    const F = window.Flyg = {
        hud: false,          // helbild och egna reglage
        S: null,             // planets tillstånd
        C: null,             // scenens regler
        view: 'ute',
        invert: false,
        card: null,          // instruktionskort som väntar på ett tryck
        marks: [],           // märken i bilden: {pos, label, color}
        custom: null,        // scenens egen ritning ovanpå (ctx, V)
        onPoint: null,       // scenens egen pekhantering ('down'|'move'|'up', x, y i bildandelar 0..1)
        V: { w: 1280, h: 720, k: 1 },
        clamp, lerp, ease, wrap
    };
    try { F.invert = localStorage.getItem('drakenx_spak') === 'omvand'; } catch (e) { /* ingen lagring */ }

    // ------------------------------------------------------------------
    // Inkoppling
    // ------------------------------------------------------------------
    const cv = () => document.getElementById('ui-canvas');

    /** Slå på flygläget: helbild, lång sikt och egna reglage. */
    F.enter = function (o = {}) {
        const R = window.Renderer;
        F.hud = true; F.S = null; F.C = null; F.card = null; F.marks = []; F.custom = null; F.onPoint = null;
        F._keys = {}; F._stick = { on: false, x: 0, y: 0 }; F._press = {}; F._radio = []; F._fpsN = 0; F._fpsT = 0; F._ratio = null; F.toast = null; F.fade = 0; F.film = 0;
        document.body.classList.add('flyg-lage');
        R.camera.near = o.near || 1; R.camera.far = o.far || 9000; R.camera.fov = o.fov || 58;
        R.camera.updateProjectionMatrix();
        if (window.PostFX) window.PostFX.setRegion(1280, 1024, 0);
        F._layout();
    };

    /** Stängs av automatiskt vid varje scenbyte (Engine.loadScene). */
    F.reset = function () {
        if (F.hud) {
            F.hud = false;
            document.body.classList.remove('flyg-lage');
            if (window.PostFX) window.PostFX.setRegion(1280, 760, 264);
            const cam = window.Renderer && window.Renderer.camera;
            if (cam) { cam.aspect = 1280 / 760; cam.updateProjectionMatrix(); }
        }
        F.S = F.C = null; F._radio = []; F._radioBusy = false;
        F.sound.stop();
    };

    F._layout = function () {
        const el = cv(); if (!el) return;
        const r = el.getBoundingClientRect(), w = r.width || 1280, h = r.height || 1024, m = Math.min(w, h);
        const min = m < 480 ? 620 : m < 800 ? 760 : 900;      // större bokstäver på små skärmar
        const k = min / m;
        F.V.w = w * k; F.V.h = h * k; F.V.k = k; F.V.touch = F.V.touch || false;
        const cam = window.Renderer.camera, a = w / h;
        if (Math.abs(cam.aspect - a) > 0.001) { cam.aspect = a; cam.updateProjectionMatrix(); }
        const V = F.V, tall = V.h > V.w;
        V.tall = tall;
        V.stick = { x: tall ? 130 : 138, y: V.h - (tall ? 190 : 138), r: 88 };
        F.buttons = [
            { id: 'ebk', x: V.w - 104, y: V.h - (tall ? 190 : 118), r: 74, label: 'EBK' },
            { id: 'broms', x: V.w - 236, y: V.h - (tall ? 140 : 70), r: 46, label: 'BROMS' },
            { id: 'vy', x: V.w - 232, y: V.h - (tall ? 250 : 176), r: 36, label: 'VY' },
            { id: 'auto', x: V.w - 122, y: 34, w: 212, h: 40, label: F.S && F.S.auto ? 'TA SPAKEN' : 'LÅT CONNY FLYGA' },
            { id: 'inv', x: V.w - 122, y: 82, w: 212, h: 36, label: F.invert ? 'SPAK: OMVÄND' : 'SPAK: VANLIG' }
        ];
    };

    const toV = (e) => { const r = cv().getBoundingClientRect(); return [(e.clientX - r.left) / r.width * F.V.w, (e.clientY - r.top) / r.height * F.V.h]; };
    const hitButton = (x, y) => (F.buttons || []).find(b => F.buttonOn(b.id) && (b.r ? Math.hypot(x - b.x, y - b.y) < b.r + 14 : Math.abs(x - b.x) < b.w / 2 + 6 && Math.abs(y - b.y) < b.h / 2 + 4));
    F.flying = () => !!(F.S && F.C && F.S.live);
    F.buttonOn = (id) => F.flying() && !(F.C.hide && F.C.hide.includes(id));

    function press(id) {
        const A = window.AudioEngine;
        if (id === 'vy') { F.view = F.view === 'ute' ? 'inne' : 'ute'; if (A) A.playSFX('ui_click'); }
        else if (id === 'inv') { F.invert = !F.invert; if (A) A.playSFX('ui_click'); try { localStorage.setItem('drakenx_spak', F.invert ? 'omvand' : 'vanlig'); } catch (e) { /* ingen lagring */ } }
        else if (id === 'auto') { F.setAuto(!F.S.auto); if (A) A.playSFX('ui_click'); }
        else if (id === 'ebk' && A) A.playSFX('relay_clack');
    }
    F.setAuto = function (on) { if (F.S) { F.S.auto = !!on; F.say(on ? 'CONNY FLYGER' : 'DU HAR SPAKEN'); } };

    function down(e) {
        if (!F.hud) return;
        e.preventDefault();
        if (e.pointerType === 'touch') F.V.touch = true;
        const [x, y] = toV(e);
        try { cv().setPointerCapture(e.pointerId); } catch (err) { /* äldre webbläsare */ }
        if (F.card) { if (F.card.t > 0.5) { const c = F.card; F.card = null; if (window.AudioEngine) window.AudioEngine.playSFX('ui_click'); c.go(); } return; }
        const b = hitButton(x, y);
        if (b) { F._press[e.pointerId] = b.id; press(b.id); return; }
        if (F.onPoint) { F._press[e.pointerId] = 'point'; F.onPoint('down', x / F.V.w, y / F.V.h); return; }
        if (F.flying() && !F.S.auto) { F._stick = { on: true, id: e.pointerId, ox: x, oy: y, px: x, py: y, x: 0, y: 0 }; return; }
        if (window.VoiceEngine) window.VoiceEngine.skip();
    }
    function move(e) {
        if (!F.hud) return;
        const [x, y] = toV(e), st = F._stick;
        if (F._press[e.pointerId] === 'point' && F.onPoint) { F.onPoint('move', x / F.V.w, y / F.V.h); return; }
        if (st.on && st.id === e.pointerId) {
            const R = 92; let dx = (x - st.ox) / R, dy = (y - st.oy) / R; const l = Math.hypot(dx, dy);
            if (l > 1) { st.ox += dx * R * (1 - 1 / l); st.oy += dy * R * (1 - 1 / l); dx /= l; dy /= l; }   // spaken följer med tummen
            st.px = x; st.py = y; st.x = dx; st.y = dy;
        }
    }
    function up(e) {
        if (!F.hud) return;
        if (F._press[e.pointerId] === 'point' && F.onPoint) F.onPoint('up', 0, 0);
        delete F._press[e.pointerId];
        if (F._stick.on && F._stick.id === e.pointerId) F._stick = { on: false, x: 0, y: 0 };
    }
    const KEY = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd', ' ': 'ebk', b: 'broms', B: 'broms', v: 'vy', V: 'vy', Enter: 'ok' };
    window.addEventListener('DOMContentLoaded', () => {
        const el = cv(); if (!el) return;
        el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
        el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        window.addEventListener('keydown', (e) => {
            if (!F.hud || !KEY[e.key]) return;
            const k = KEY[e.key]; e.preventDefault();
            if (F.card && (k === 'ok' || k === 'ebk') && F.card.t > 0.5) { const c = F.card; F.card = null; c.go(); return; }
            if (!F._keys[k] && (k === 'vy') && F.flying()) press('vy');
            F._keys[k] = true;
        });
        window.addEventListener('keyup', (e) => { if (KEY[e.key] && F._keys) F._keys[KEY[e.key]] = false; });
        window.addEventListener('blur', () => { F._keys = {}; F._press = {}; F._stick = { on: false, x: 0, y: 0 }; });
    });
    F.held = (id) => !!((F._keys && F._keys[id]) || (F._press && Object.values(F._press).includes(id)));

    // ------------------------------------------------------------------
    // Radion: repliker som köas och aldrig avbryter varandra
    // ------------------------------------------------------------------
    F.radio = function (lines, prio) {
        if (prio) { F._radio = []; if (window.VoiceEngine) window.VoiceEngine.stop(); F._radioBusy = false; }
        else if (F._radio.length > 1) return false;            // hellre tyst än efter
        lines.forEach(l => F._radio.push(l));
        pump();
        return true;
    };
    function pump() {
        if (F._radioBusy || !F._radio.length) return;
        const l = F._radio.shift(); F._radioBusy = true;
        const sc = window.GameState.currentScene;
        window.VoiceEngine.speak(l[0], l[1], Object.assign({ onComplete: () => { if (window.GameState.currentScene !== sc) return; F._radioBusy = false; setTimeout(() => { if (window.GameState.currentScene === sc) pump(); }, 160); } }, typeof l[2] === 'string' ? { lang: l[2] } : {}));
    }
    F.radioQuiet = () => !F._radioBusy && !F._radio.length;
    F.say = (text, dur = 1.8) => { F.toast = { text, t: 0, dur }; };

    // ------------------------------------------------------------------
    // Flygningen
    // ------------------------------------------------------------------
    /**
     * o: { jet, pos:[x,y,z], yaw, pitch, speed, solid(x,y,z)->null|{kind,name,n:[x,y,z]}, ground(x,z),
     *      ceil, autoTarget(S)->Vector3, tick(S,dt), failLines, center/radius, radiusLine, camDist, turn }
     * yaw 0 = norrut (-z), positivt åt höger (öster, +x).
     */
    F.begin = function (o) {
        F.C = Object.assign({ base: 72, ceil: 1e9, turn: 0.66, climb: 0.62, camDist: 25, camUp: 6.2 }, o);
        F.S = { pos: new T.Vector3(o.pos[0], o.pos[1], o.pos[2]), f: new T.Vector3(), yaw: o.yaw || 0, pitch: o.pitch || 0, roll: 0, v: o.speed || F.C.base,
            burner: 0, sx: 0, sy: 0, t: 0, hist: [], histT: 0, live: o.live !== false, auto: !!o.auto, mode: 'fly', modeT: 0, fails: 0, streak: 0, streakT: 0, scrape: 0, shake: 0, grace: 1.2, bump: 0 };
        F.C.start = { pos: o.pos.slice(), yaw: o.yaw || 0 };
        F._cam = null;
        fwd(F.S); place(F.S); F.sound.start();
    };
    function fwd(S) { const c = Math.cos(S.pitch); S.f.set(Math.sin(S.yaw) * c, Math.sin(S.pitch), -Math.cos(S.yaw) * c); return S.f; }
    const _v = new T.Vector3(), _v2 = new T.Vector3(), _side = new T.Vector3(), _q = new T.Quaternion();

    function place(S) {
        const jet = F.C.jet; if (!jet) return;
        jet.position.copy(S.pos);
        jet.up.set(0, 1, 0);
        jet.lookAt(_v.copy(S.pos).add(S.f));
        jet.rotateZ(S.roll);
        if (S.aoa) jet.rotateX(-S.aoa);
        const k = S.burner;
        jet.userData.setBurner(k > 0.05, 0.35 + k * 0.95);
    }

    /** Vinkelriktning till en punkt: hur mycket spak som behövs. Används av Conny och av styrhjälpen. */
    F.steerTo = function (S, p) {
        const dx = p.x - S.pos.x, dy = p.y - S.pos.y, dz = p.z - S.pos.z, h = Math.hypot(dx, dz);
        return [clamp(wrap(Math.atan2(dx, -dz) - S.yaw) * 2.6, -1, 1), clamp((Math.atan2(dy, Math.max(h, 20))) / F.C.climb * 1.25, -1, 1)];
    };

    function input(S, dt) {
        const st = F._stick, k = F._keys, C = F.C; let x = 0, y = 0;
        S.help = Math.max(0, (S.help || 0) - dt);
        if ((S.auto || S.help > 0) && C.autoTarget) { const a = F.steerTo(S, C.autoTarget(S)); x = a[0]; y = a[1]; S.wantEbk = C.autoEbk ? C.autoEbk(S) : false; S.wantBrake = false; }
        else {
            if (st.on) { const dz = (v) => Math.sign(v) * Math.max(0, Math.abs(v) - 0.07) / 0.93; x = dz(st.x); y = -dz(st.y); }
            x += (k.r ? 1 : 0) - (k.l ? 1 : 0); y += (k.u ? 1 : 0) - (k.d ? 1 : 0);
            if (F.invert) y = -y;
            S.wantEbk = F.held('ebk'); S.wantBrake = F.held('broms');
        }
        if (F.testInput) { const a = F.testInput(S, dt); if (a) { x = a[0]; y = a[1]; if (a[2] !== undefined) S.wantEbk = a[2]; } }
        const rate = st.on ? 11 : 5.5;
        S.sx += (clamp(x, -1, 1) - S.sx) * ease(rate, dt); S.sy += (clamp(y, -1, 1) - S.sy) * ease(rate, dt);
    }

    /** Styrhjälp: känner av hinder rakt fram och lutar spaken lite åt det fria hållet. Blir tydligare efter missar. */
    function assist(S) {
        const C = F.C; S.warn = 0; if (S.auto && !C.autoAssist) return [0, 0];
        const look = S.v * 1.25, right = _side.set(Math.cos(S.yaw), 0, Math.sin(S.yaw));
        const blocked = (ang, up) => {
            const cy = Math.cos(S.yaw + ang), sy = Math.sin(S.yaw + ang), p = Math.sin(S.pitch + up), c = Math.cos(S.pitch + up);
            for (let i = 1; i <= 8; i++) { const d = look * i / 8; if (C.solid(S.pos.x + sy * c * d, S.pos.y + p * d, S.pos.z - cy * c * d)) return 1 - (i - 1) / 8; }
            return 0;
        };
        const mid = blocked(0, 0); S.warn = mid;
        const k = Math.min(1, (C.assist || 0.26) + S.streak * 0.22);
        if (!mid) { const l = blocked(-0.16, 0), r = blocked(0.16, 0); return [(l - r) * 0.3 * k, 0]; }
        const l = blocked(-0.34, 0), r = blocked(0.34, 0), u = blocked(0, 0.3);
        let ax = 0, ay = 0;
        if (l < r) ax = -1; else if (r < l) ax = 1; else ax = S.sx >= 0 ? 0.4 : -0.4;
        if (u < mid * 0.8) ay = 0.8;
        void right;
        return [ax * mid * k, ay * mid * k];
    }

    const PTS = [[0, 0, 7.2], [0, 0, 0], [4.3, 0, -3.2], [-4.3, 0, -3.2]];     // nos, kropp, vingspetsar (modellens axlar)

    F.step = function (dt) { for (let i = 0, n = window.__FAST ? 8 : 1; i < n; i++) stepOnce(dt); };      // __FAST: provkörningens snabbspolning
    function stepOnce(dt) {
        const S = F.S, C = F.C; if (!S) return;
        S.modeT += dt;
        if (S.mode === 'fly') {
            const n = Math.max(1, Math.ceil(dt / 0.02));
            for (let i = 0; i < n && S.mode === 'fly' && F.S === S; i++) sub(S, dt / n);
            if (F.S !== S) return;
            if (C.tick) C.tick(S, dt);
        } else if (S.mode === 'miss') { if (S.modeT > 1.0) { S.mode = 'rewind'; S.modeT = 0; S.rewN = S.hist.length; if (window.AudioEngine) window.AudioEngine.playSFX('spola'); } }
        else if (S.mode === 'rewind') rewind(S, dt);
        if (F.S !== S) return;
        place(S); camera(S, dt); F.sound.set(S);
    }

    function sub(S, dt) {
        const C = F.C;
        S.t += dt; S.grace = Math.max(0, S.grace - dt); S.streakT += dt; if (S.streakT > 16) { S.streak = 0; }
        S.scrape = Math.max(0, S.scrape - dt * 0.45); S.shake = Math.max(0, S.shake - dt * 1.6);
        input(S, dt);
        const as = assist(S);
        let sx = clamp(S.sx + as[0] * (1 - Math.abs(S.sx) * 0.4), -1, 1), sy = clamp(S.sy + as[1], -1, 1);
        // mjuka gränser: tak, golv och kanten på kartan
        if (S.pos.y > C.ceil) sy = Math.min(sy, -clamp((S.pos.y - C.ceil) / 30, 0, 1));
        const g = C.ground ? C.ground(S.pos.x, S.pos.z) : 0, alt = S.pos.y - g; S.alt = alt;
        if (alt < 16 && S.pitch < 0) sy = Math.max(sy, (16 - alt) / 12);
        if (C.radius) {
            const dx = S.pos.x - C.center[0], dz = S.pos.z - C.center[1], d = Math.hypot(dx, dz);
            S.out = d > C.radius;
            if (S.out) { const to = F.steerTo(S, _v.set(C.center[0], S.pos.y, C.center[1])); sx = lerp(sx, to[0], clamp((d - C.radius) / 260, 0.25, 1)); }
        }
        const rollT = sx * 1.28; S.roll += (rollT - S.roll) * ease(3.4, dt);
        S.yaw = wrap(S.yaw + Math.sin(S.roll) * C.turn * (1 + S.brake01 * 0.35 || 1) * dt);
        const pitchT = sy * C.climb; S.pitch += (pitchT - S.pitch) * ease(2.7, dt);
        S.burner += ((S.wantEbk ? 1 : 0) - S.burner) * ease(S.wantEbk ? 2.2 : 3.2, dt);
        S.brake01 = (S.brake01 || 0) + ((S.wantBrake ? 1 : 0) - (S.brake01 || 0)) * ease(3, dt);
        const vT = C.base * (1 + S.burner * (C.boost === undefined ? 0.55 : C.boost) - S.brake01 * 0.3) - S.pitch * 16;
        S.v += (vT - S.v) * ease(0.9 + S.burner * 0.5, dt);
        S.aoa = 0.05 + S.brake01 * 0.09 + Math.abs(Math.sin(S.roll)) * 0.07;
        fwd(S);
        S.pos.addScaledVector(S.f, S.v * dt);
        if (S.bump) { S.pos.y += S.bump * dt; S.bump *= 1 - ease(3, dt); }
        collide(S);
        S.histT -= dt;
        if (S.histT <= 0) { S.histT = 0.05; S.hist.push([S.pos.x, S.pos.y, S.pos.z, S.yaw, S.pitch, S.roll, S.v]); if (S.hist.length > 700) S.hist.shift(); }
    }

    function collide(S) {
        const C = F.C;
        _side.set(Math.cos(S.yaw), 0, Math.sin(S.yaw));            // höger i vågrätt plan
        const cr = Math.cos(S.roll), sr = Math.sin(S.roll);
        for (const p of PTS) {
            const wx = -p[0];                                       // modellens +x är vänster
            const x = S.pos.x + S.f.x * p[2] + _side.x * wx * cr, y = S.pos.y + S.f.y * p[2] - wx * sr, z = S.pos.z + S.f.z * p[2] + _side.z * wx * cr;
            const h = C.solid(x, y, z);
            if (!h) continue;
            if (S.grace > 0) { S.pos.y += h.kind === 'mark' ? 0.4 : 0; continue; }
            hit(S, h, p);
            return;
        }
    }
    function hit(S, h, p) {
        const C = F.C, A = window.AudioEngine;
        if (h.kind === 'mark' || h.kind === 'tak' || h.kind === 'vatten') {          // studs mot tak, gräs eller vatten: skrapa, inte krascha
            if (S.pitch > -0.36 && S.scrape < 1.7) {
                S.scrape += 0.5; S.pitch = Math.max(0.24, S.pitch); S.sy = 0.5; S.bump = 13; S.pos.y += 1.2; S.shake = 0.8; S.grace = 0.3;
                if (A) A.playSFX(h.kind === 'vatten' ? 'splash' : 'skrap');
                if (C.onScrape) C.onScrape(h, S);
                return;
            }
        } else if (h.kind === 'vagg' && h.n) {                                          // klippvägg: glid längs den om vinkeln är flack
            const into = -(S.f.x * h.n[0] + S.f.z * h.n[2]);
            if (into < 0.62 && S.scrape < 1.7) {
                S.scrape += 0.55; S.shake = 0.9; S.grace = 0.22;
                S.pos.x += h.n[0] * 3; S.pos.z += h.n[2] * 3;
                const turn = Math.sign(Math.cos(S.yaw) * h.n[0] + Math.sin(S.yaw) * h.n[2]) || 1;  // bort från väggen
                S.yaw += turn * (0.07 + into * 0.55); S.sx = turn * 0.7;
                if (A) A.playSFX('skrap');
                if (C.onScrape) C.onScrape(h, S);
                return;
            }
        }
        // vingspetsen snuddar vid en klippnål: en smäll och en knuff åt sidan, inte slutet på historien
        if (C.softTowers && h.n && p[0] && S.scrape < 1.2) {
            S.scrape += 0.9; S.shake = 1; S.grace = 0.35; S.pos.x += h.n[0] * 4; S.pos.z += h.n[2] * 4;
            const turn = Math.sign(Math.cos(S.yaw) * h.n[0] + Math.sin(S.yaw) * h.n[2]) || 1; S.yaw += turn * 0.1; S.sx = turn * 0.6;
            if (A) A.playSFX('skrap'); if (C.onScrape) C.onScrape(h, S); return;
        }
        F.miss(h.name || h.kind);
    }

    /** Så gick det inte till. */
    F.miss = function (why, line) {
        const S = F.S, C = F.C; if (!S || S.mode !== 'fly') return;
        S.mode = 'miss'; S.modeT = 0; S.fails++; S.streak++; S.streakT = 0; S.shake = 1.2;
        S.missText = 'SÅ GICK DET INTE TILL';
        if (window.AudioEngine) window.AudioEngine.playSFX('film_stopp');
        const l = line || (C.failLine ? C.failLine(why, S.fails) : null) || 'Nej. Så gick det inte till. Vi tar om det där.';
        F.radio([['berattare', l]], true);
        if (C.onMiss) C.onMiss(why);
    };
    function rewind(S, dt) {
        const back = Math.min(S.hist.length - 1, Math.round((4.2 + Math.min(4, (S.streak - 1) * 1.6)) / 0.05));
        S.rewN -= dt * 95;
        const stop = S.hist.length - 1 - back, i = Math.max(stop, Math.floor(S.rewN));
        const h = S.hist[Math.max(0, i)];
        if (h) { S.pos.set(h[0], h[1], h[2]); S.yaw = h[3]; S.pitch = h[4]; S.roll = h[5]; S.v = h[6]; fwd(S); }
        if (S.rewN <= stop || !h) {
            S.hist.length = Math.max(1, stop + 1); S.mode = 'fly'; S.modeT = 0; S.grace = 1.0; S.sx = S.sy = 0; S.pitch = Math.max(0, S.pitch * 0.3); S.roll *= 0.3; S.scrape = 0; S.shake = 0; S.bump = 0; F._cam = null;
            // fjärde missen på samma ställe: Conny går på känsla några sekunder, så att ingen fastnar
            if (S.streak >= 4) { S.help = 6; S.streak = 0; F.say('CONNY GÅR PÅ KÄNSLA', 2.2); } else F.say('DU HAR SPAKEN', 1.2);
            if (F.C.onRewound) F.C.onRewound(S);
        }
    }

    // ------------------------------------------------------------------
    // Kameran
    // ------------------------------------------------------------------
    function camera(S, dt) {
        const cam = window.Renderer.camera, C = F.C;
        if (S.freeCam) return;                              // scenen filmar själv
        const inside = F.view === 'inne' && S.mode === 'fly' && S.live;
        const jet = C.jet;
        if (jet && jet.userData.hideIn) jet.userData.hideIn.forEach(m => { m.visible = !inside; });
        const sh = S.shake * 0.5 + S.burner * 0.05, jx = (Math.random() - 0.5) * sh, jy = (Math.random() - 0.5) * sh;
        if (inside) {
            jet.updateMatrixWorld(true);
            cam.position.set(0, 1.3, 3.9).applyMatrix4(jet.matrixWorld);
            _v.set(0, 1.12, 40).applyMatrix4(jet.matrixWorld);
            cam.up.set(0, 1, 0).applyQuaternion(jet.getWorldQuaternion(_q));
            cam.lookAt(_v);
            cam.position.x += jx * 0.1; cam.position.y += jy * 0.1;
            F._cam = null;
        } else {
            const dist = C.camDist * (1 + S.burner * 0.18), flat = _v2.set(Math.sin(S.yaw), 0, -Math.cos(S.yaw));
            const want = _v.copy(S.pos).addScaledVector(flat, -dist * Math.cos(S.pitch * 0.6)); want.y += C.camUp - Math.sin(S.pitch * 0.6) * dist;
            if (!F._cam) F._cam = { p: want.clone(), r: 0 };
            const c = F._cam; c.p.lerp(want, ease(7.5, dt || 0.016)); c.r += (S.roll * 0.26 - c.r) * ease(5, dt || 0.016);
            const gy = C.ground ? C.ground(c.p.x, c.p.z) : 0; if (c.p.y < gy + 3) c.p.y = gy + 3;
            cam.position.set(c.p.x + jx, c.p.y + jy, c.p.z);
            cam.up.set(Math.sin(c.r) * Math.cos(S.yaw), Math.cos(c.r), Math.sin(c.r) * Math.sin(S.yaw));
            cam.lookAt(S.pos.x + S.f.x * 34, S.pos.y + 1.5 + S.f.y * 26, S.pos.z + S.f.z * 34);
        }
        const fov = (inside ? 70 : 58) + S.burner * 9 + (F.V.tall ? 14 : 0);
        if (Math.abs(cam.fov - fov) > 0.05) { cam.fov += (fov - cam.fov) * ease(4, dt || 0.016); cam.updateProjectionMatrix(); }
        cam.updateMatrixWorld();
    }

    // ------------------------------------------------------------------
    // Upplösningen sänks steg för steg om telefonen inte hinner med
    // ------------------------------------------------------------------
    F.watchSpeed = function (dt) {
        F._fpsT += dt; F._fpsN++;
        if (F._fpsT < 1.6) return;
        const avg = F._fpsT / F._fpsN; F._fpsT = 0; F._fpsN = 0;
        const steps = [1.5, 1.1, 0.8, 0.6], P = window.PostFX, R = window.Renderer;
        if (F._ratio === null) F._ratio = 0;
        if (avg > 0.031 && F._ratio < steps.length && !window.__NO_ADAPT) {
            F._ratio++;
            if (F._ratio < steps.length) P.setRegion(1280, 1024, 0, steps[F._ratio]);
            else R.roomGroup.traverse(o => { if (o.isDirectionalLight) o.castShadow = false; });       // sist: skuggorna
        }
    };

    // ------------------------------------------------------------------
    // Ljudet: brus genom ett filter som följer farten, och ett turbinvin
    // ------------------------------------------------------------------
    F.sound = {
        n: null,
        start() {
            const A = window.AudioEngine; if (this.n || !A || !A._ensureContext || !A._ensureContext()) return;
            const ac = A.ctx, len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
            let b = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b = b * 0.94 + w * 0.06; d[i] = w * 0.35 + b * 2.2; }
            const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
            const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
            const g = ac.createGain(); g.gain.value = 0;
            const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = 1100; const og = ac.createGain(); og.gain.value = 0;
            const r = ac.createOscillator(); r.type = 'sawtooth'; r.frequency.value = 58; const rf = ac.createBiquadFilter(); rf.type = 'lowpass'; rf.frequency.value = 190; const rg = ac.createGain(); rg.gain.value = 0;
            src.connect(f); f.connect(g); g.connect(A.sfxGain); o.connect(og); og.connect(A.sfxGain); r.connect(rf); rf.connect(rg); rg.connect(A.sfxGain);
            src.start(); o.start(); r.start();
            this.n = { src, f, g, o, og, r, rg };
        },
        set(S) {
            const n = this.n; if (!n) return;
            const t = window.AudioEngine.ctx.currentTime, q = S.mode === 'fly' ? 1 : 0.12, v = S.v / F.C.base;
            n.f.frequency.setTargetAtTime(260 + v * 330 + S.burner * 900, t, 0.12);
            n.g.gain.setTargetAtTime((0.13 + v * 0.05 + S.burner * 0.22) * q, t, 0.1);
            n.o.frequency.setTargetAtTime(700 + v * 520 + S.burner * 260, t, 0.2); n.og.gain.setTargetAtTime(0.012 * q, t, 0.2);
            n.r.frequency.setTargetAtTime(46 + v * 14 + S.burner * 18, t, 0.2); n.rg.gain.setTargetAtTime((0.05 + S.burner * 0.13) * q, t, 0.1);
        },
        stop() { const n = this.n; if (!n) return; this.n = null; [n.src, n.o, n.r].forEach(x => { try { x.stop(); x.disconnect(); } catch (e) { /* redan stoppad */ } }); }
    };

    // ------------------------------------------------------------------
    // Ritningen ovanpå bilden
    // ------------------------------------------------------------------
    const _p = new T.Vector3();
    F.project = function (v) {
        const cam = window.Renderer.camera; _p.copy(v).project(cam);
        const behind = _p.z > 1;
        return { x: (_p.x + 1) / 2 * F.V.w, y: (1 - _p.y) / 2 * F.V.h, behind };
    };

    F.draw = function (ctx, UI) {
        F._layout();
        const V = F.V, S = F.S, gs = window.GameState;
        ctx.save();
        ctx.scale(1280 / V.w, 1024 / V.h);                      // en enhet = lika stor på höjden och bredden
        ctx.lineJoin = 'round';
        if (F.custom) F.custom(ctx, V, S);
        if (F.flying()) { F.marks.forEach(m => drawMark(ctx, m)); }
        filmOverlay(ctx, S);
        if (F.flying() && S.mode === 'fly' && !F.card) { stick(ctx); buttons(ctx); gauges(ctx, S); goal(ctx); }
        if (F.toast && F.toast.t < F.toast.dur) { toast(ctx); }
        if (UI.titleCard) { ctx.save(); const k = Math.min(V.w / 1280, 1); ctx.translate(V.w / 2 - 640 * k, V.h * 0.5 - 360 * k); ctx.scale(k, k); UI._drawTitleCard(ctx); ctx.restore(); }
        if (gs.subtitle.active && gs.subtitle.text) subtitles(ctx, UI, gs.subtitle);
        if (F.card) card(ctx);
        if (F.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + clamp(F.fade, 0, 1) + ')'; ctx.fillRect(0, 0, V.w, V.h); }
        if (F.flash > 0) { ctx.fillStyle = 'rgba(255,250,235,' + clamp(F.flash, 0, 1) + ')'; ctx.fillRect(0, 0, V.w, V.h); }
        ctx.restore();
    };

    function round(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    F.round = round;

    function subtitles(ctx, UI, sub) {
        const V = F.V, flying = F.flying(), size = 23, w = Math.min(V.w - 40, flying && !V.tall ? V.w - 520 : 900);
        ctx.save(); ctx.font = 'bold ' + size + 'px ' + COU;
        const lines = UI._wrapText(ctx, sub.text, w - 44), h = lines.length * (size + 5) + 40, x = V.w / 2 - w / 2, y = V.tall ? 110 : 12;
        ctx.fillStyle = 'rgba(16,11,8,0.74)'; round(ctx, x, y, w, h, 8); ctx.fill();
        ctx.fillStyle = sub.color || '#ffcc55'; ctx.font = '700 15px ' + OSW; ctx.textAlign = 'center'; ctx.fillText(sub.speaker.toUpperCase(), V.w / 2, y + 21);
        ctx.font = 'bold ' + size + 'px ' + COU; ctx.fillStyle = '#fff6e2';
        lines.forEach((l, i) => ctx.fillText(l, V.w / 2, y + 45 + i * (size + 5)));
        ctx.restore();
    }

    function drawMark(ctx, m) {
        const V = F.V, S = F.S; if (S.mode !== 'fly') return;
        const p = F.project(m.pos), dist = m.pos.distanceTo(S.pos), col = m.color || '#ffd45a';
        let x = p.x, y = p.y, off = p.behind || x < 60 || x > V.w - 60 || y < 60 || y > V.h - 60;
        ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3; ctx.textAlign = 'center';
        if (off) {
            let dx = x - V.w / 2, dy = y - V.h / 2; if (p.behind) { dx = -dx; dy = Math.abs(dy) + V.h * 0.2; }
            const l = Math.hypot(dx, dy) || 1, rx = V.w / 2 - (V.tall ? 60 : 90), ry = V.h / 2 - 150, k = Math.min(rx / Math.abs(dx / l || 1e-6), ry / Math.abs(dy / l || 1e-6));
            x = V.w / 2 + dx / l * k; y = V.h / 2 + dy / l * k;
            ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx)); ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-10, -15); ctx.lineTo(-3, 0); ctx.lineTo(-10, 15); ctx.closePath(); ctx.fill();
            ctx.restore(); ctx.save(); ctx.fillStyle = col; ctx.textAlign = 'center';
            label(ctx, m.label, Math.round(dist / 10) * 10 + ' m', clamp(x, 110, V.w - 110), y + (y < V.h / 2 ? 40 : -46), col);
        } else {
            const b = 12 + Math.sin(S.t * 5) * 2; ctx.beginPath(); ctx.moveTo(x, y - b); ctx.lineTo(x + b, y); ctx.lineTo(x, y + b); ctx.lineTo(x - b, y); ctx.closePath(); ctx.stroke();
            label(ctx, m.label, Math.round(dist / 10) * 10 + ' m', x, y - 48, col);
        }
        ctx.restore();
    }
    function label(ctx, a, b, x, y, col) {
        ctx.font = '700 20px ' + OSW; const w = Math.max(ctx.measureText(a).width, 60) + 22;
        ctx.fillStyle = 'rgba(14,10,8,0.6)'; round(ctx, x - w / 2, y - 18, w, 44, 6); ctx.fill();
        ctx.fillStyle = col; ctx.fillText(a, x, y + 2); ctx.font = '700 15px ' + OSW; ctx.fillStyle = '#f4ead2'; ctx.fillText(b, x, y + 20);
    }

    function goal(ctx) {
        const V = F.V, C = F.C, txt = C.goal ? C.goal(F.S) : ''; if (!txt) return;
        ctx.save(); ctx.textAlign = 'left';
        const w = V.tall ? V.w - 260 : 240; ctx.font = '700 19px ' + OSW;
        const lines = []; let cur = ''; txt.split(' ').forEach(o => { if (ctx.measureText(cur + ' ' + o).width > w - 28 && cur) { lines.push(cur); cur = o; } else cur = cur ? cur + ' ' + o : o; }); lines.push(cur);
        const dots = C.count ? C.count(F.S) : null, h = 34 + lines.length * 24 + (dots ? 24 : 0);
        ctx.save(); ctx.translate(14, 14); ctx.rotate(-0.012);
        ctx.fillStyle = 'rgba(236,225,203,0.93)'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(181,34,34,0.85)'; ctx.font = '700 13px ' + OSW; ctx.fillText(C.goalHead || 'MÅL', 14, 21);
        ctx.fillStyle = '#1c1712'; ctx.font = '700 19px ' + OSW; lines.forEach((l, i) => ctx.fillText(l, 14, 44 + i * 24));
        if (dots) for (let i = 0; i < dots[1]; i++) { ctx.beginPath(); ctx.arc(20 + i * 20, h - 14, 6, 0, 7); ctx.fillStyle = i < dots[0] ? '#b52222' : 'rgba(0,0,0,0)'; ctx.fill(); ctx.strokeStyle = '#5a4a38'; ctx.lineWidth = 1.6; ctx.stroke(); }
        ctx.restore(); ctx.restore();
    }

    function stick(ctx) {
        const V = F.V, st = F._stick, S = F.S; if (S.auto) return;
        const on = st.on, x = on ? st.ox : V.stick.x, y = on ? st.oy : V.stick.y, r = V.stick.r;
        const sx = on ? st.x : S.sx, sy = on ? st.y : (F.invert ? S.sy : -S.sy);
        ctx.save(); ctx.globalAlpha = on ? 0.85 : 0.5;
        ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
        ctx.fillStyle = 'rgba(16,12,9,0.35)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,240,200,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - r * 0.8, y); ctx.lineTo(x + r * 0.8, y); ctx.moveTo(x, y - r * 0.8); ctx.lineTo(x, y + r * 0.8); ctx.stroke();
        const kx = x + sx * r * 0.72, ky = y + sy * r * 0.72;
        ctx.strokeStyle = '#1a1510'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(kx, ky); ctx.stroke();
        const g = ctx.createRadialGradient(kx - 8, ky - 10, 3, kx, ky, 32); g.addColorStop(0, '#5a5048'); g.addColorStop(1, '#15110d'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(kx, ky, 30, 0, 7); ctx.fill(); ctx.strokeStyle = '#8c6222'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#c22a1c'; ctx.beginPath(); ctx.arc(kx, ky - 6, 9, 0, 7); ctx.fill();
        if (!on && S.t < 9) { ctx.globalAlpha = 1; ctx.fillStyle = '#fff3d6'; ctx.font = '700 17px ' + OSW; ctx.textAlign = 'center'; ctx.fillText(V.touch ? 'DRA MED TUMMEN' : 'DRA MED MUSEN · PILAR', x, y - r - 12); }
        ctx.restore();
    }

    function buttons(ctx) {
        const S = F.S;
        F.buttons.forEach(b => {
            if (!F.buttonOn(b.id)) return;
            if (S.auto && (b.id === 'ebk' || b.id === 'broms' || b.id === 'inv')) return;
            const dn = F.held(b.id) || (b.id === 'ebk' && S.wantEbk);
            ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            if (b.r) {
                const hot = b.id === 'ebk' && F.C.ebkHot && F.C.ebkHot(S);
                ctx.globalAlpha = 0.86;
                const g = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.35, 4, b.x, b.y, b.r);
                if (b.id === 'ebk') { g.addColorStop(0, dn ? '#ffd07a' : '#e8482c'); g.addColorStop(1, dn ? '#d8541a' : '#7c1a0c'); } else { g.addColorStop(0, dn ? '#8a7450' : '#4a4036'); g.addColorStop(1, '#17120d'); }
                if (hot) { ctx.fillStyle = 'rgba(255,190,70,' + (0.35 + 0.3 * Math.sin(S.t * 12)) + ')'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 18, 0, 7); ctx.fill(); }
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.strokeStyle = '#d4af37'; ctx.lineWidth = b.id === 'ebk' ? 5 : 3; ctx.stroke();
                ctx.fillStyle = '#fff3d6'; ctx.font = '700 ' + (b.id === 'ebk' ? 32 : 18) + 'px ' + OSW; ctx.fillText(b.label, b.x, b.y + 1);
                if (b.id === 'ebk') { ctx.font = '700 12px ' + OSW; ctx.fillStyle = '#ffe0b0'; ctx.fillText('RÖR EJ', b.x, b.y + 32); }
            } else {
                ctx.globalAlpha = 0.8; ctx.fillStyle = 'rgba(24,18,13,0.78)'; round(ctx, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 8); ctx.fill(); ctx.strokeStyle = '#8c6222'; ctx.lineWidth = 2; ctx.stroke();
                ctx.fillStyle = '#ffdd80'; ctx.font = '700 18px ' + OSW; ctx.fillText(b.label, b.x, b.y + 1);
            }
            ctx.restore();
        });
    }

    function dial(ctx, x, y, r, val, max, name, num) {
        const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
        ctx.save(); ctx.globalAlpha = 0.88; ctx.fillStyle = '#0f0d0b'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#6e522b'; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = '#efe6cc'; ctx.lineWidth = 2;
        for (let i = 0; i <= 10; i++) { const a = lerp(a0, a1, i / 10), q = i % 5 ? 0.82 : 0.74; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q); ctx.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92); ctx.stroke(); }
        ctx.fillStyle = '#efe6cc'; ctx.textAlign = 'center'; ctx.font = '700 12px ' + OSW; ctx.fillText(name, x, y - r * 0.32); ctx.font = '700 17px ' + OSW; ctx.fillText(num, x, y + r * 0.62);
        const a = lerp(a0, a1, clamp(val / max, 0, 1)); ctx.strokeStyle = '#ff7a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 9, y - Math.sin(a) * 9); ctx.lineTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72); ctx.stroke();
        ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); ctx.restore();
    }
    function gauges(ctx, S) {
        const V = F.V, small = V.w < 980, x = V.w / 2 + (V.tall ? 0 : -14), y = V.h - (small ? 58 : 74), r = small ? 44 : 56, d = r * 2 + 12;
        const wide = V.w > 860;
        const kmh = Math.round(S.v * 4.4 * (F.C.show || 1) / 10) * 10;
        if (wide) dial(ctx, x - d, y, r, kmh, 1200, 'KM/H', kmh);
        if (wide) dial(ctx, x + d, y, r, S.alt, F.C.altMax || 250, 'HÖJD M', Math.max(0, Math.round(S.alt)));
        // konstgjord horisont
        ctx.save(); ctx.globalAlpha = 0.9; const R = r + 6; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.save(); ctx.clip();
        ctx.translate(x, y); ctx.rotate(-S.roll); const py = clamp(S.pitch * 70, -R, R);
        ctx.fillStyle = '#4a86b8'; ctx.fillRect(-R * 2, -R * 3, R * 4, R * 3 + py); ctx.fillStyle = '#6a4526'; ctx.fillRect(-R * 2, py, R * 4, R * 3); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-R * 2, py); ctx.lineTo(R * 2, py); ctx.stroke();
        ctx.lineWidth = 1.4; [-20, 20].forEach(q => { ctx.beginPath(); ctx.moveTo(-14, py + q); ctx.lineTo(14, py + q); ctx.stroke(); });
        ctx.restore();
        ctx.strokeStyle = '#ffb020'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 34, y); ctx.lineTo(x - 12, y); ctx.lineTo(x, y + 9); ctx.lineTo(x + 12, y); ctx.lineTo(x + 34, y); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.strokeStyle = '#6e522b'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
        if (S.warn > 0.45 && !S.auto) { ctx.save(); ctx.globalAlpha = 0.55 + 0.45 * Math.sin(S.t * 22); ctx.fillStyle = '#ff5a30'; ctx.font = '700 34px ' + OSW; ctx.textAlign = 'center'; ctx.fillText('SVÄNG!', V.w / 2, V.h * 0.36); ctx.restore(); }
    }

    function toast(ctx) {
        const V = F.V, t = F.toast, a = Math.min(1, t.t * 6) * Math.min(1, (t.dur - t.t) * 3);
        ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.font = '700 40px ' + OSW; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(20,12,6,0.7)'; ctx.fillStyle = '#ffe6a8'; const y = V.h * (V.tall ? 0.34 : 0.3);
        ctx.strokeText(t.text, V.w / 2, y, V.w - 40); ctx.fillText(t.text, V.w / 2, y, V.w - 40); ctx.restore();
    }

    /** Missen och tillbakaspolningen ser ut som en film som fastnat i projektorn. */
    function filmOverlay(ctx, S) {
        const V = F.V, on = S && (S.mode === 'miss' || S.mode === 'rewind'), k = Math.max(on ? 1 : 0, F.film || 0); if (!k) return;
        ctx.save(); ctx.fillStyle = 'rgba(92,58,24,' + 0.34 * k + ')'; ctx.fillRect(0, 0, V.w, V.h);
        for (let i = 0; i < 9; i++) { ctx.strokeStyle = 'rgba(255,240,210,' + (0.1 + Math.random() * 0.3) * k + ')'; ctx.lineWidth = 1 + Math.random() * 2; const x = Math.random() * V.w; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (Math.random() - 0.5) * 14, V.h); ctx.stroke(); }
        for (let i = 0; i < 12; i++) { ctx.fillStyle = 'rgba(20,10,4,' + (0.2 + Math.random() * 0.4) * k + ')'; ctx.beginPath(); ctx.arc(Math.random() * V.w, Math.random() * V.h, 1 + Math.random() * 5, 0, 7); ctx.fill(); }
        if (on) {
            ctx.textAlign = 'center'; ctx.font = '700 44px ' + OSW; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(20,12,6,0.75)'; ctx.fillStyle = '#ffe6a8';
            const tx = S.mode === 'miss' ? S.missText : '\u25C4\u25C4  SPOLAR TILLBAKA'; ctx.strokeText(tx, V.w / 2, V.h * 0.56, V.w - 40); ctx.fillText(tx, V.w / 2, V.h * 0.56, V.w - 40);
            if (S.mode === 'rewind') for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,245,220,0.14)'; ctx.fillRect(0, Math.random() * V.h, V.w, 6 + Math.random() * 22); }
        }
        ctx.restore();
    }

    function card(ctx) {
        const V = F.V, c = F.card, w = Math.min(V.w - 40, 760), rows = c.rows, h = 172 + rows.length * 40, x = V.w / 2 - w / 2, y = V.h / 2 - h / 2;
        ctx.save(); ctx.fillStyle = 'rgba(8,6,4,0.4)'; ctx.fillRect(0, 0, V.w, V.h);
        ctx.translate(V.w / 2, V.h / 2); ctx.rotate(-0.01); ctx.translate(-V.w / 2, -V.h / 2);
        ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24; ctx.fillStyle = '#ece1cb'; ctx.fillRect(x, y, w, h); ctx.shadowBlur = 0;
        ctx.strokeStyle = '#2b2620'; ctx.lineWidth = 2; ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
        ctx.textAlign = 'left'; ctx.fillStyle = '#b52222'; ctx.font = '700 17px ' + OSW; ctx.fillText(c.kicker, x + 28, y + 40, w - 56);
        ctx.fillStyle = '#17130f'; ctx.font = '700 34px ' + OSW; ctx.fillText(c.title, x + 28, y + 80, w - 56);
        ctx.font = 'bold 20px ' + COU; rows.forEach((r, i) => ctx.fillText(typeof r === 'function' ? r(V) : r, x + 28, y + 122 + i * 40, w - 56));
        const by = y + h - 52, p = 0.5 + 0.5 * Math.sin(c.t * 4);
        ctx.fillStyle = 'rgb(' + Math.round(170 + p * 40) + ',34,28)'; round(ctx, x + 26, by, w - 52, 38, 5); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '700 21px ' + OSW; ctx.fillText(c.button, V.w / 2, by + 27, w - 70);
        ctx.restore();
    }

    /** Tid som inte hör till fysiken: kort, texter, spelbilden per sekund. Anropas av varje flygscen. */
    F.tickUi = function (dt) {
        if (F.card) F.card.t += dt;
        if (F.toast) F.toast.t += dt;
        if (F.flash > 0) F.flash -= dt * 1.6;
        F.watchSpeed(dt);
    };
    F.showCard = function (o) { F.card = Object.assign({ t: 0 }, o); if (window.__FAST) { const c = F.card; F.card = null; setTimeout(c.go, 0); } };
})();
