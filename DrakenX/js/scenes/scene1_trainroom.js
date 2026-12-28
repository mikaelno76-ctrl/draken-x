/**
 * ============================================================================
 * DRAKEN X: TORS VREDE (1961) — KÄLLARPLAN: "MIN TÅGBANA" (scene1_trainroom.js)
 * NÖRDUTGÅVAN. Märklin H0 anno 1961, treledare växelström, byggd sedan 1956.
 *
 * Banan är en riktig liten anläggning med spårgraf och körbara tåg:
 *   - M-skenor 5100-serien med punktkontakter (lanserade 1956), uppkörbara växlar 5117
 *   - Station med två spår, utfartssignal 7039 med strömlös stoppsträcka
 *   - Godsspår med lastkaj och svängkran 7051, vändskiva 7186 och tre lokstallar 7028
 *   - Bergbana i nio procents stigning upp till Fjällstationen, kontaktledning
 *   - Lok: tanklok 3000 (BR 89), Krokodilen 3015, V 200 3021 och SJ Da 3030
 *   - Blå transformator: 16 volt körström, 24 volts överspänning slår om backreläet
 *
 * Två vyer delar samma bana och samma tillstånd:
 *   villa_tagbana           rummet (Lasse och Conny går omkring)
 *   villa_tagbana_narbild   uppe på pallen: ställverket med alla knappar
 *
 * Berättelsen: tåget ska köras på 24 volt tills chefskonstruktören kommer ut ur
 * pannrummet (flaggan pannrumOpen). Valfritt lokförarprov ger ett lokförarbevis.
 * ============================================================================
 */
(function () {
    'use strict';
    const T = THREE;
    const V3 = (x, y, z) => new T.Vector3(x, y, z);
    const M = (c, r = 0.7, m = 0.05, extra) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, extra || {}));
    const GLOW = (c) => new T.MeshBasicMaterial({ color: c, fog: false });
    const add = (p, mesh, x, y, z) => { mesh.position.set(x, y, z); p.add(mesh); return mesh; };
    const bx = (p, w, h, d, x, y, z, m) => add(p, new T.Mesh(new T.BoxGeometry(w, h, d), m), x, y, z);
    const cy = (p, rt, rb, h, x, y, z, m, seg = 10) => add(p, new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m), x, y, z);
    const texFrom = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return new T.CanvasTexture(c); };

    // ------------------------------------------------------------------
    // SPÅRPLAN (bordets koordinater: x höger, z mot betraktaren, y upp från bordsskivan)
    // ------------------------------------------------------------------
    const RC = { x: 1.9, z: 0.08, r: 0.70 };       // höger kurva
    const LC = { x: -1.9, z: 0.08, r: 0.70 };      // vänster kurva (i tunneln)
    const TT = { x: 1.62, z: 0.08, r: 0.26 };      // vändskivan
    const STALLS = [-0.7, 0, 0.7];                 // stallspårens vinklar ut från skivan
    const RAMP_TOP = 0.30;

    const line = (a, b, n = 6) => { const o = []; for (let i = 0; i <= n; i++) o.push(a.clone().lerp(b, i / n)); return o; };
    const arc = (c, a0, a1, y0 = 0, y1 = 0, n = 22, r) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push(V3(c.x + Math.cos(a) * (r || c.r), y0 + (y1 - y0) * i / n, c.z + Math.sin(a) * (r || c.r))); } return o; };
    const sCurve = (x0, z0, x1, z1, y0 = 0, y1 = 0, n = 10) => { const o = []; for (let i = 0; i <= n; i++) { const k = i / n, e = (1 - Math.cos(k * Math.PI)) / 2; o.push(V3(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, z0 + (z1 - z0) * e)); } return o; };
    const bez = (p0, p1, p2, p3, n = 16) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push(V3(u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], 0, u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1])); } return o; };
    const join = (...parts) => { const o = []; parts.forEach(p => p.forEach((v, i) => { if (!(o.length && i === 0 && o[o.length - 1].distanceTo(v) < 1e-4)) o.push(v); })); return o; };
    const rampY = (x) => RAMP_TOP * Math.max(0, Math.min(1, (1.2 - x) / 2.8));

    function buildPaths() {
        const P = {};
        const def = (id, pts) => {
            const cum = [0];
            for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
            P[id] = { id, pts, cum, len: cum[cum.length - 1] };
        };
        def('B1', line(V3(-1.3, 0, 0.78), V3(1.3, 0, 0.78), 10));
        def('B2a', join(sCurve(-1.3, 0.78, -0.9, 0.52), line(V3(-0.9, 0, 0.52), V3(0.2, 0, 0.52))));
        def('B2b', join(line(V3(0.2, 0, 0.52), V3(0.9, 0, 0.52)), sCurve(0.9, 0.52, 1.3, 0.78)));
        def('L', bez([0.2, 0.52], [0.62, 0.52], [0.92, 0.09], [TT.x - TT.r, TT.z]));
        def('C', join(line(V3(1.3, 0, 0.78), V3(1.9, 0, 0.78), 3), arc(RC, Math.PI / 2, -Math.PI / 2)));
        def('D1', line(V3(1.9, 0, -0.62), V3(-0.2, 0, -0.62), 10));
        def('D2', join(line(V3(-0.2, 0, -0.62), V3(-1.9, 0, -0.62), 8), arc(LC, -Math.PI / 2, -Math.PI * 1.5), line(V3(-1.9, 0, 0.78), V3(-1.3, 0, 0.78), 3)));
        def('G', join(sCurve(-0.2, -0.62, -0.6, -0.36), line(V3(-0.6, 0, -0.36), V3(-1.25, 0, -0.36))));
        // Bergbanan: ut från bakre högra hörnet, uppför rampen längs bakkanten, in på bergets platå
        const rampPts = []; for (let i = 0; i <= 24; i++) { const x = 1.4 - (3.0 * i / 24); rampPts.push(V3(x, rampY(x), -0.95)); }
        def('E', join(sCurve(1.9, -0.62, 1.4, -0.95, 0, rampY(1.4)), rampPts,
            arc({ x: -1.6, z: -0.55, r: 0.40 }, -Math.PI / 2, -Math.PI, RAMP_TOP, RAMP_TOP, 12),
            line(V3(-2.0, RAMP_TOP, -0.55), V3(-2.0, RAMP_TOP, -0.12), 4)));
        STALLS.forEach((a, i) => def('S' + (i + 1), line(V3(TT.x + Math.cos(a) * TT.r, 0, TT.z + Math.sin(a) * TT.r), V3(TT.x + Math.cos(a) * 0.72, 0, TT.z + Math.sin(a) * 0.72), 3)));
        P.TT = { id: 'TT', len: TT.r * 2, dynamic: true };
        return P;
    }

    // Växlar: tunga (toe) + rakspår (main) + kurvspår (div). [spår, ände]
    const TURNOUTS = {
        W1: { name: 'W1 STATION', toe: ['D2', 'b'], main: ['B1', 'a'], div: ['B2a', 'a'], at: [-1.3, 0.78], lamp: [-1.3, 0.95] },
        W2: { name: 'W2', toe: ['C', 'a'], main: ['B1', 'b'], div: ['B2b', 'b'], at: [1.3, 0.78], lamp: [1.3, 0.95], auto: true },
        W3: { name: 'W3 BERGBANA', toe: ['C', 'b'], main: ['D1', 'a'], div: ['E', 'a'], at: [1.9, -0.62], lamp: [2.05, -0.45] },
        W4: { name: 'W4 LOKSTALL', toe: ['B2a', 'b'], main: ['B2b', 'a'], div: ['L', 'a'], at: [0.2, 0.52], lamp: [0.2, 0.36] },
        W5: { name: 'W5 GODSSPÅR', toe: ['D1', 'b'], main: ['D2', 'a'], div: ['G', 'a'], at: [-0.2, -0.62], lamp: [-0.2, -0.78] }
    };
    const TT_STOPS = [-0.7, 0, 0.7, Math.PI - 0.7, Math.PI, Math.PI + 0.7];
    const angNear = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 0.03;

    // ------------------------------------------------------------------
    // BANANS TILLSTÅND (lever kvar mellan rumsvyn och närbilden)
    // ------------------------------------------------------------------
    const MJ = {
        P: null, power: 0, relay: 1, signalGo: false, ttAngle: 0, ttTarget: 0, ttIdx: 1,
        consists: [], active: 0, overdriveT: 0, bumped: 0, view: null, time: 0,

        reset(gs) {
            this.P = buildPaths();
            this.time = this.bumped = this.bufferStop = this.coupledAt = this._saidBuf = 0;
            this._saidSignal = this._saidCouple = this.moving = this.heldBySignal = false;
            this.view = null;
            Object.keys(TURNOUTS).forEach(k => { TURNOUTS[k].state = 'main'; });
            this.power = 0; this.relay = 1; this.signalGo = false; this.overdriveT = 0;
            this.ttIdx = 1; this.ttAngle = this.ttTarget = TT_STOPS[1];
            const car = (kind, len, name) => ({ kind, len, name });
            // Persontåget står vid plattformen på spår 1, nosen mot utfartssignalen
            this.consists = [
                { id: 'person', name: 'PERSONTÅGET (3000)', loco: 0, facing: 1, cars: [car('br89', 0.30, 'Tanklok 3000'), car('coachR', 0.36), car('coachG', 0.36), car('coachB', 0.36)], trail: [{ path: 'B1', sign: 1 }], s: 2.33 },
                { id: 'krok', name: 'KROKODILEN (3015)', loco: 0, facing: 1, cars: [car('krok', 0.44, 'Krokodilen 3015')], trail: [{ path: 'S2', sign: -1 }], s: 0.01 },
                { id: 'v200', name: 'V 200 (3021)', loco: 0, facing: 1, cars: [car('v200', 0.40, 'V 200 3021')], trail: [{ path: 'S1', sign: -1 }], s: 0.03 },
                { id: 'da', name: 'SJ Da (3030)', loco: 0, facing: 1, cars: [car('da', 0.30, 'SJ Da 3030')], trail: [{ path: 'S3', sign: -1 }], s: 0.08 },
                { id: 'gods', name: 'godsvagnarna', loco: -1, facing: 1, cars: [car('tank', 0.26), car('banan', 0.26), car('timmer', 0.26)], trail: [{ path: 'G', sign: 1 }], s: 0 }
            ];
            this.consists[4].s = this.P.G.len - 0.02;
            this.active = 0;
            if (gs && gs.getFlag('trainRunning')) { this.power = 2; this.signalGo = true; }
        },

        // Spara bara banans mekanik. Geometri, motorljud och vy byggs om när man kommer tillbaka.
        snapshot() {
            if (!this.P) return null;
            const { power, relay, signalGo, ttIdx, ttAngle, active, overdriveT, consists } = this;
            return { version: 1, power, relay, signalGo, ttIdx, ttAngle, active, overdriveT,
                consists: consists.map(({id, name, loco, facing, cars, trail, s}) => ({
                    id, name, loco, facing, cars: cars.map(({kind, len, name}) => ({kind, len, name})),
                    trail: trail.map(({path, sign}) => ({path, sign})), s
                })),
                switches: Object.fromEntries(Object.entries(TURNOUTS).map(([k, w]) => [k, w.state])) };
        },

        restore(data, gs) {
            this.view = this.P = null;
            if (data?.version !== 1) return;
            this.reset(gs);
            const {power, relay, signalGo, ttIdx, ttAngle, active, overdriveT, consists, switches} = data;
            const validCars = this.consists.flatMap(c => c.cars).map(c => c.kind).sort().join();
            const valid = c => c && Number.isFinite(c.s) && [1,-1].includes(c.facing) &&
                Array.isArray(c.cars) && c.cars.length && Number.isInteger(c.loco) && c.loco >= -1 && c.loco < c.cars.length &&
                c.cars.every(k => k && Number.isFinite(k.len) && k.len > 0 && k.len < 1) &&
                Array.isArray(c.trail) && c.trail.length && c.trail.length < 100 &&
                c.trail.every(e => e && Object.hasOwn(this.P, e.path) && [1,-1].includes(e.sign));
            if (![0,1,2,3].includes(power) || ![1,-1].includes(relay) || typeof signalGo !== 'boolean' ||
                !Number.isInteger(ttIdx) || !Number.isFinite(TT_STOPS[ttIdx]) || !Number.isFinite(ttAngle) ||
                !Number.isFinite(overdriveT) || !Array.isArray(consists) || !consists.every(valid) ||
                !Number.isInteger(active) || !consists[active] || consists[active].loco < 0 ||
                consists.flatMap(c => c.cars).map(c => c.kind).sort().join() !== validCars ||
                !Object.keys(TURNOUTS).every(k => ['main','div'].includes(switches?.[k]))) return;
            Object.assign(this, {power, relay, signalGo, ttIdx, ttAngle, ttTarget: TT_STOPS[ttIdx], active, overdriveT, consists});
            for (const k of Object.keys(TURNOUTS)) TURNOUTS[k].state = switches[k];
        },

        // ----- spårgeometri -----
        pos(path, s, out) {
            const p = this.P[path];
            if (p.dynamic) {
                const k = s - TT.r;
                out.p.set(TT.x + Math.cos(this.ttAngle) * k, 0, TT.z + Math.sin(this.ttAngle) * k);
                out.t.set(Math.cos(this.ttAngle), 0, Math.sin(this.ttAngle));
                return out;
            }
            s = Math.max(0, Math.min(p.len, s));
            let i = 1; while (i < p.cum.length - 1 && p.cum[i] < s) i++;
            const a = p.pts[i - 1], b = p.pts[i], k = (s - p.cum[i - 1]) / Math.max(1e-6, p.cum[i] - p.cum[i - 1]);
            out.p.copy(a).lerp(b, k);
            out.t.copy(b).sub(a).normalize();
            return out;
        },
        // Vart leder spårets ände? -> [spår, ände] man kommer in vid, eller null (stoppbock/ej inställd skiva)
        leave(path, end) {
            for (const k in TURNOUTS) {
                const w = TURNOUTS[k];
                const is = (leg) => leg[0] === path && leg[1] === end;
                if (is(w.toe)) return w[w.state];
                if (is(w.main) || is(w.div)) return w.toe;      // växeln körs upp
            }
            const ttEnd = (ang) => angNear(this.ttAngle, ang) ? ['TT', 'b'] : angNear(this.ttAngle + Math.PI, ang) ? ['TT', 'a'] : null;
            if (path === 'L' && end === 'b') return this.ttAngle === this.ttTarget ? ttEnd(Math.PI) : null;
            if (path[0] === 'S' && end === 'a') return this.ttAngle === this.ttTarget ? ttEnd(STALLS[+path[1] - 1]) : null;
            if (path === 'TT') {
                if (this.ttAngle !== this.ttTarget) return null;
                const ang = end === 'b' ? this.ttAngle : this.ttAngle + Math.PI;
                if (angNear(ang, Math.PI)) return ['L', 'b'];
                for (let i = 0; i < 3; i++) if (angNear(ang, STALLS[i])) return ['S' + (i + 1), 'a'];
            }
            return null;
        },
        length(c) { return c.cars.reduce((n, k) => n + k.len + 0.02, -0.02); },

        // Punkt x bakom tågets front, längs de spår tåget ligger på. Förlänger svansen vid behov.
        behind(c, x, out, extend) {
            let i = 0, s = c.s, rem = x;
            for (;;) {
                const e = c.trail[i], len = this.P[e.path].len;
                const avail = e.sign > 0 ? s : len - s;
                if (rem <= avail + 1e-9) return this.pos(e.path, s - rem * e.sign, out);
                rem -= avail;
                if (i + 1 >= c.trail.length) {
                    if (!extend) return this.pos(e.path, e.sign > 0 ? 0 : len, out);
                    const nx = this.leave(e.path, e.sign > 0 ? 'a' : 'b');
                    if (!nx) return null;
                    c.trail.push({ path: nx[0], sign: nx[1] === 'b' ? 1 : -1 });
                }
                i++;
                const n = c.trail[i];
                s = n.sign > 0 ? this.P[n.path].len : 0;
            }
        },
        // Flytta tåget d längs spåret (d > 0: fronten först). Returnerar false om det tar stopp.
        move(c, d) {
            const tmp = { p: V3(0, 0, 0), t: V3(0, 0, 0) };
            const L = this.length(c);
            if (d > 0) {
                let rem = d;
                while (rem > 1e-9) {
                    const e = c.trail[0], len = this.P[e.path].len;
                    const room = e.sign > 0 ? len - c.s : c.s;
                    // Utfartssignalen: stoppsträckan före signalen är strömlös när den visar stopp
                    if (!this.signalGo && e.sign > 0 && (e.path === 'B1' || e.path === 'B2b')) {
                        const stopS = e.path === 'B1' ? 2.35 : this.P.B2b.len - 0.28;
                        if (c.s <= stopS && c.s + rem > stopS) { c.s = stopS; this.heldBySignal = true; return false; }
                    }
                    if (rem < room) { c.s += rem * e.sign; rem = 0; break; }
                    const nx = this.leave(e.path, e.sign > 0 ? 'b' : 'a');
                    if (!nx) { c.s = e.sign > 0 ? len : 0; return false; }
                    rem -= room;
                    c.trail.unshift({ path: nx[0], sign: nx[1] === 'a' ? 1 : -1 });
                    c.s = nx[1] === 'a' ? 0 : this.P[nx[0]].len;
                }
            } else if (d < 0) {
                if (!this.behind(c, L - d, tmp, true)) return false;        // svansen når en stoppbock
                let rem = -d;
                while (rem > 1e-9) {
                    const e = c.trail[0], len = this.P[e.path].len;
                    const room = e.sign > 0 ? c.s : len - c.s;
                    if (rem <= room) { c.s -= rem * e.sign; rem = 0; break; }
                    rem -= room;
                    if (c.trail.length < 2) { c.s = e.sign > 0 ? 0 : len; return false; }
                    c.trail.shift();
                    const n = c.trail[0];
                    c.s = n.sign > 0 ? this.P[n.path].len : 0;
                }
            }
            // Släpp spår som svansen lämnat
            let need = L, i = 0, s = c.s;
            for (; i < c.trail.length; i++) {
                const e = c.trail[i], len = this.P[e.path].len;
                const avail = e.sign > 0 ? s : len - s;
                if (need <= avail) break;
                need -= avail;
                if (i + 1 < c.trail.length) s = c.trail[i + 1].sign > 0 ? this.P[c.trail[i + 1].path].len : 0;
            }
            c.trail.length = Math.min(c.trail.length, i + 1);
            return true;
        },
        ends(c, out) {
            const a = { p: V3(0, 0, 0), t: V3(0, 0, 0) }, b = { p: V3(0, 0, 0), t: V3(0, 0, 0) };
            this.behind(c, 0, a); this.behind(c, this.length(c), b);
            out.front = a.p; out.tail = b.p;
            return out;
        },
        onTurntable(c) { return c.trail.some(e => e.path === 'TT'); },
        whollyOnTurntable(c) { return c.trail.length === 1 && c.trail[0].path === 'TT'; },

        // ----- ett tidssteg -----
        step(dt, gs) {
            this.time += dt;
            // Vändskivan vrider sig mot sitt mål
            if (this.ttAngle !== this.ttTarget) {
                let d = Math.atan2(Math.sin(this.ttTarget - this.ttAngle), Math.cos(this.ttTarget - this.ttAngle));
                const stepA = 0.9 * dt;
                if (Math.abs(d) <= stepA) this.ttAngle = this.ttTarget; else this.ttAngle += Math.sign(d) * stepA;
            }
            const c = this.consists[this.active];
            this.heldBySignal = false;
            this.moving = false;
            if (c && c.loco >= 0 && this.power > 0) {
                const v = [0, 0.34, 0.66, 1.7][this.power];
                const d = v * dt * this.relay * c.facing;
                const before = c.s, path0 = c.trail[0].path;
                let ok = this.move(c, d);
                this.moving = ok || c.s !== before || c.trail[0].path !== path0;
                // Stöter tåget emot något? Vagnar kopplas, lok stannar buffert mot buffert.
                const e1 = this.ends(c, {});
                const lead = d > 0 ? e1.front : e1.tail;
                for (let i = 0; i < this.consists.length; i++) {
                    if (i === this.active) continue;
                    const o = this.consists[i], e2 = this.ends(o, {});
                    const dF = lead.distanceTo(e2.front), dT = lead.distanceTo(e2.tail);
                    if (Math.min(dF, dT) < Math.max(0.035, Math.abs(d) * 1.3)) {
                        if (o.loco < 0 && c.cars.length === 1) this.couple(c, o, d > 0, dF < dT, gs);
                        else { this.move(c, -d); this.power = 0; this.bumped = this.time; }
                        break;
                    }
                }
                if (!ok && !this.heldBySignal && this.power > 0) { this.power = 0; this.bufferStop = this.time; }
            }
            // Stallportarna (7028) öppnar sig själva när ett lok närmar sig
            this.doorOpen = [0, 0, 0];
            this.consists.forEach(k => k.trail.forEach(e => { if (e.path[0] === 'S') this.doorOpen[+e.path[1] - 1] = 1; if (e.path === 'TT') STALLS.forEach((a, i) => { if (angNear(this.ttAngle, a) || angNear(this.ttAngle + Math.PI, a)) this.doorOpen[i] = 1; }); }));
        },

        // Loket (ensamt) möter vagnarna: de hakar i (RELEX-koppel) och blir ett tåg.
        // frontLeading: lokets front träffar vagnarna (de hamnar framför); annars lokets svans (de hamnar bakom).
        // atOtherFront: det är vagnarnas front som ligger närmast loket.
        couple(c, o, frontLeading, atOtherFront, gs) {
            const dedupe = (list) => list.filter((e, i) => i === 0 || e.path !== list[i - 1].path);
            if (frontLeading) {
                // Tågets nya front blir vagnarnas bortre ände
                const far = atOtherFront ? this.spanOf(o) : null;
                const oTrail = atOtherFront ? o.trail.slice().reverse().map(e => ({ path: e.path, sign: -e.sign })) : o.trail.map(e => ({ path: e.path, sign: e.sign }));
                c.cars = (atOtherFront ? o.cars.slice().reverse() : o.cars.slice()).concat(c.cars);
                c.loco = c.cars.length - 1;
                c.trail = dedupe(oTrail.concat(c.trail));
                c.s = atOtherFront ? far.tailS : o.s;
            } else {
                const oTrail = atOtherFront ? o.trail.map(e => ({ path: e.path, sign: e.sign })) : o.trail.slice().reverse().map(e => ({ path: e.path, sign: -e.sign }));
                c.cars = c.cars.concat(atOtherFront ? o.cars.slice() : o.cars.slice().reverse());
                c.trail = dedupe(c.trail.concat(oTrail));
            }
            this.consists.splice(this.consists.indexOf(o), 1);
            this.active = this.consists.indexOf(c);
            this.power = 0;
            this.coupledAt = this.time;
            if (gs) gs.setFlag('mjCoupled', true);
            if (this.view) this.view.rebuildStock();
        },
        // Var ligger tågets svans?
        spanOf(o) {
            const L = this.length(o); let i = 0, s = o.s, rem = L;
            for (;;) {
                const e = o.trail[i], len = this.P[e.path].len, avail = e.sign > 0 ? s : len - s;
                if (rem <= avail + 1e-9 || i + 1 >= o.trail.length) return { tailPath: e.path, tailS: Math.max(0, Math.min(len, s - Math.min(rem, avail) * e.sign)) };
                rem -= avail; i++; s = o.trail[i].sign > 0 ? this.P[o.trail[i].path].len : 0;
            }
        },
        // Avkopplingsskenan: vagnarna blir stående, loket blir fritt
        uncouple(gs) {
            const c = this.consists[this.active];
            if (!c || c.cars.length < 2 || c.loco < 0) return false;
            const loco = c.cars[c.loco];
            const wag = c.cars.filter((k, i) => i !== c.loco);
            const o = { id: 'vagnar' + Math.floor(this.time * 10), name: 'vagnarna', loco: -1, facing: 1, cars: wag };
            if (c.loco === c.cars.length - 1) {
                // loket sist: vagnarna behåller fronten
                const wagLen = wag.reduce((n, k) => n + k.len + 0.02, 0);
                const walk = this.walkBack(c, wagLen);
                o.trail = c.trail.map(e => ({ path: e.path, sign: e.sign })); o.s = c.s;
                c.trail = walk.trail; c.s = walk.s;
            } else {
                // loket först: vagnarna börjar en loklängd bakom fronten
                const walk = this.walkBack(c, loco.len + 0.02);
                o.trail = walk.trail; o.s = walk.s;
            }
            c.cars = [loco]; c.loco = 0;
            this.consists.push(o);
            if (this.view) this.view.rebuildStock();
            return true;
        },
        walkBack(c, x) {
            let i = 0, s = c.s, rem = x;
            for (;;) {
                const e = c.trail[i], len = this.P[e.path].len, avail = e.sign > 0 ? s : len - s;
                if (rem <= avail + 1e-9 || i + 1 >= c.trail.length) return { trail: c.trail.slice(i).map(q => ({ path: q.path, sign: q.sign })), s: s - Math.min(rem, avail) * e.sign };
                rem -= avail; i++; s = c.trail[i].sign > 0 ? this.P[c.trail[i].path].len : 0;
            }
        }
    };
    window.MJ = MJ;

    // ------------------------------------------------------------------
    // RULLANDE MATERIEL
    // ------------------------------------------------------------------
    function wheels(g, len, col = 0xb01818, n = 3) {
        for (let i = 0; i < n; i++) [-1, 1].forEach(s => { const w = cy(g, 0.026, 0.026, 0.012, s * 0.05, 0.028, -len / 2 + (i + 0.5) * len / n, M(col, 0.5, 0.2), 10); w.rotation.z = Math.PI / 2; });
    }
    function makeVehicle(kind) {
        const g = new T.Group();
        const black = M(0x17191c, 0.45, 0.3), red = M(0xb01818, 0.5, 0.1);
        const lamp = () => new T.Mesh(new T.SphereGeometry(0.012, 8, 6), GLOW(0xfff0a0));
        if (kind === 'br89') {                         // Märklin 3000: litet tanklok, tre kopplade axlar
            bx(g, 0.11, 0.02, 0.29, 0, 0.055, 0, red);
            const boiler = cy(g, 0.043, 0.043, 0.15, 0, 0.12, 0.05, black, 12); boiler.rotation.x = Math.PI / 2;
            bx(g, 0.11, 0.07, 0.13, 0, 0.1, 0.04, black);             // vattentankar
            bx(g, 0.11, 0.12, 0.085, 0, 0.125, -0.095, black);        // hytt
            bx(g, 0.12, 0.012, 0.1, 0, 0.19, -0.095, black);
            cy(g, 0.014, 0.018, 0.04, 0, 0.175, 0.1, black, 8); cy(g, 0.016, 0.016, 0.025, 0, 0.165, 0.03, M(0xc9a23a, 0.3, 0.6), 8);
            add(g, lamp(), -0.03, 0.09, 0.15); add(g, lamp(), 0.03, 0.09, 0.15);
            wheels(g, 0.22);
        } else if (kind === 'krok') {                  // Märklin 3015: SBB Ce 6/8 III, grön och ledad
            const green = M(0x2f5a38, 0.5, 0.15);
            bx(g, 0.105, 0.13, 0.16, 0, 0.135, 0, green);                         // mittdelen med hytterna
            bx(g, 0.112, 0.012, 0.17, 0, 0.205, 0, M(0x8a8f96, 0.5, 0.3));
            [-1, 1].forEach(s => {
                const nose = bx(g, 0.085, 0.07, 0.13, 0, 0.095, s * 0.15, green);  // de långa nosarna
                bx(g, 0.1, 0.02, 0.15, 0, 0.055, s * 0.15, black);
                add(g, lamp(), -0.025, 0.1, s * 0.218); add(g, lamp(), 0.025, 0.1, s * 0.218);
                // strömavtagare (saxbygel)
                const pan = new T.Group();
                [-1, 1].forEach(k => { const leg = bx(pan, 0.004, 0.075, 0.004, 0, 0.035, k * 0.022, M(0x9aa2aa, 0.3, 0.6)); leg.rotation.x = k * 0.5; });
                bx(pan, 0.07, 0.004, 0.008, 0, 0.07, 0, M(0x9aa2aa, 0.3, 0.6));
                pan.position.set(0, 0.212, s * 0.045); g.add(pan);
            });
            wheels(g, 0.4, 0xb01818, 6);
            // koppelstänger
            [-1, 1].forEach(s => bx(g, 0.004, 0.008, 0.34, s * 0.058, 0.03, 0, M(0xc8ccd0, 0.3, 0.6)));
        } else if (kind === 'v200') {                  // Märklin 3021: röd diesel med silverrand
            const body = bx(g, 0.105, 0.105, 0.38, 0, 0.115, 0, M(0xa01c1c, 0.4, 0.15));
            bx(g, 0.108, 0.018, 0.385, 0, 0.165, 0, M(0x8a8f96, 0.45, 0.3));
            bx(g, 0.107, 0.012, 0.384, 0, 0.108, 0, M(0xd9dde2, 0.3, 0.5));
            bx(g, 0.1, 0.03, 0.36, 0, 0.05, 0, black);
            [-1, 1].forEach(s => { bx(g, 0.08, 0.035, 0.012, 0, 0.14, s * 0.186, M(0x1a2c3c, 0.1, 0.4)); add(g, lamp(), -0.03, 0.09, s * 0.192); add(g, lamp(), 0.03, 0.09, s * 0.192); });
            wheels(g, 0.34, 0x17191c, 4);
        } else if (kind === 'da') {                    // Märklin 3030: SJ Da, rödbrun med koppelstänger
            const brown = M(0x6a3020, 0.5, 0.15);
            bx(g, 0.105, 0.115, 0.28, 0, 0.12, 0, brown);
            bx(g, 0.11, 0.014, 0.29, 0, 0.185, 0, M(0x8a8f96, 0.5, 0.3));
            bx(g, 0.1, 0.025, 0.28, 0, 0.05, 0, black);
            [-1, 1].forEach(s => { bx(g, 0.07, 0.03, 0.01, 0, 0.145, s * 0.141, M(0x1a2c3c, 0.1, 0.4)); add(g, lamp(), 0, 0.1, s * 0.146); bx(g, 0.004, 0.008, 0.2, s * 0.058, 0.03, 0, M(0xc8ccd0, 0.3, 0.6)); });
            const pan = new T.Group(); [-1, 1].forEach(k => { const leg = bx(pan, 0.004, 0.07, 0.004, 0, 0.033, k * 0.02, M(0x9aa2aa, 0.3, 0.6)); leg.rotation.x = k * 0.5; }); bx(pan, 0.07, 0.004, 0.008, 0, 0.066, 0, M(0x9aa2aa, 0.3, 0.6));
            pan.position.set(0, 0.192, 0.05); g.add(pan);
            wheels(g, 0.24, 0x17191c, 3);
        } else if (kind.indexOf('coach') === 0) {      // plåtvagnar ur 4000-serien
            const col = { coachR: 0x8a2420, coachG: 0x2f5a38, coachB: 0x24486e }[kind];
            bx(g, 0.1, 0.1, 0.34, 0, 0.115, 0, M(col, 0.4, 0.2));
            bx(g, 0.104, 0.016, 0.345, 0, 0.172, 0, M(0x9aa0a6, 0.5, 0.3));
            bx(g, 0.102, 0.035, 0.3, 0, 0.125, 0, M(0xfff0b8, 0.4, 0, { emissive: 0xffd070, emissiveIntensity: 0.55 }));
            bx(g, 0.1, 0.03, 0.34, 0, 0.05, 0, black);
            wheels(g, 0.26, 0x17191c, 2);
        } else {                                       // godsvagnar
            bx(g, 0.1, 0.02, 0.25, 0, 0.055, 0, black);
            if (kind === 'tank') { const t = cy(g, 0.045, 0.045, 0.22, 0, 0.115, 0, M(0xf2c200, 0.35, 0.2), 14); t.rotation.x = Math.PI / 2; cy(g, 0.016, 0.016, 0.03, 0, 0.165, 0, M(0xb01818, 0.5), 8); bx(g, 0.002, 0.04, 0.07, 0.046, 0.115, 0, M(0xc01818, 0.5)); }
            else if (kind === 'banan') { bx(g, 0.1, 0.09, 0.24, 0, 0.11, 0, M(0xf0c832, 0.5, 0.1)); bx(g, 0.104, 0.012, 0.245, 0, 0.16, 0, M(0x9aa0a6, 0.5, 0.3)); bx(g, 0.101, 0.05, 0.06, 0, 0.11, 0, M(0x2a6a34, 0.6)); }
            else { bx(g, 0.1, 0.035, 0.24, 0, 0.08, 0, M(0x7a4a2a, 0.8)); for (let i = 0; i < 5; i++) { const lg = cy(g, 0.016, 0.016, 0.22, -0.03 + (i % 3) * 0.03, 0.115 + Math.floor(i / 3) * 0.028, 0, M(0xb8884a, 0.8), 8); lg.rotation.x = Math.PI / 2; } }
            wheels(g, 0.2, 0x17191c, 2);
        }
        g.traverse(o => { if (o.isMesh) o.castShadow = true; });
        return g;
    }

    // ------------------------------------------------------------------
    // ANLÄGGNINGEN (byggs i en grupp; samma kod för båda vyerna)
    // ------------------------------------------------------------------
    function trackTexture() {
        // Litograferad plåtbädd: ballast, slipers, två räler och punktkontakter i mitten
        const tex = texFrom(64, 128, (g, w, h) => {
            g.fillStyle = '#6d6252'; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 500; i++) { g.fillStyle = ['#84786a', '#5a5044', '#948a7a', '#4a4238'][i % 4]; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
            g.fillStyle = '#3a2c20'; for (let y = 6; y < h; y += 16) g.fillRect(8, y, w - 16, 7);
            g.fillStyle = '#d0d4d8'; g.fillRect(15, 0, 3, h); g.fillRect(w - 18, 0, 3, h);
            g.fillStyle = '#1c1e20'; for (let y = 9; y < h; y += 16) { g.beginPath(); g.arc(w / 2, y, 2.2, 0, 7); g.fill(); }
            g.fillStyle = '#2a2622'; g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h);
        });
        tex.wrapS = tex.wrapT = T.RepeatWrapping;
        return tex;
    }
    function ribbon(pts, width, tex) {
        const n = pts.length, pos = [], uv = [], idx = [];
        let dist = 0;
        for (let i = 0; i < n; i++) {
            const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
            const tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1;
            const nx = -tz / l, nz = tx / l;
            if (i) dist += pts[i].distanceTo(pts[i - 1]);
            pos.push(pts[i].x + nx * width / 2, pts[i].y + 0.014, pts[i].z + nz * width / 2, pts[i].x - nx * width / 2, pts[i].y + 0.014, pts[i].z - nz * width / 2);
            uv.push(0, dist / 0.19, 1, dist / 0.19);
            if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
        }
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        geo.setIndex(idx); geo.computeVertexNormals();
        const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: 0.15, side: T.DoubleSide }));
        m.receiveShadow = true;
        return m;
    }

    const MX0 = -3.06, MX1 = -1.46, MZ0 = -1.12, MZ1 = 1.08;
    const onPlateau = (x, z) => (x > -2.25 && z > -1.1 && z < -0.02) || (Math.hypot(x + 1.6, z + 0.55) < 0.62 && z < -0.3);
    function mh(x, z) {
        const bump = (cx, cz, r, h) => { const d = Math.hypot(x - cx, (z - cz) * 1.15) / r; return d < 1 ? h * Math.pow(Math.cos(d * Math.PI / 2), 1.5) : 0; };
        if (onPlateau(x, z)) return RAMP_TOP - 0.012;
        let h = Math.max(bump(-2.62, -0.62, 0.62, 1.15), bump(-2.3, 0.35, 0.78, 0.66), bump(-1.85, 0.74, 0.66, 0.52), bump(-2.72, 0.2, 0.5, 0.82), bump(-2.5, -0.15, 0.6, 0.6));
        h += (Math.sin(x * 23) * Math.cos(z * 19) + Math.sin(x * 41 + z * 37)) * 0.018 * Math.min(1, h * 4);
        return Math.max(0, h) * Math.min(1, Math.max(0, (MZ1 - z) / 0.12));
    }
    function mountainMesh() {
        // Höjdfält över vänstra tredjedelen: platå för Fjällstationen, toppar bakom, tunnlar under
        const NX = 32, NZ = 36, g = new T.Group();
        const geo = new T.PlaneGeometry(MX1 - MX0, MZ1 - MZ0, NX, NZ);
        geo.rotateX(-Math.PI / 2);
        const p = geo.attributes.position, col = [];
        const tint = (h, pl) => h > 0.85 ? [0.95, 0.96, 0.98] : h > 0.42 ? [0.52, 0.5, 0.47] : pl ? [0.5, 0.47, 0.42] : [0.3 + h * 0.3, 0.42 + h * 0.1, 0.24];
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i) + (MX0 + MX1) / 2, z = p.getZ(i) + (MZ0 + MZ1) / 2, h = mh(x, z);
            p.setX(i, x); p.setZ(i, z); p.setY(i, h);
            const c = tint(h, onPlateau(x, z)); col.push(c[0], c[1], c[2]);
        }
        geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
        geo.computeVertexNormals();
        const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }));
        m.castShadow = true; m.receiveShadow = true; g.add(m);
        // Stödmur i sten mot banans öppna sida (följer bergets profil)
        const pos = [], idx = [], N = 44;
        for (let i = 0; i <= N; i++) { const z = MZ0 + (MZ1 - MZ0) * i / N; pos.push(MX1, 0, z, MX1, mh(MX1, z), z); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
        const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); wg.setIndex(idx); wg.computeVertexNormals();
        g.add(new T.Mesh(wg, new T.MeshStandardMaterial({ color: 0x7c766c, roughness: 0.95, side: T.DoubleSide })));
        // Bakkant mot kulissen
        return g;
    }

    function house(p, x, z, w, d, h, wall, roof, ry = 0, lit = true) {
        const g = new T.Group();
        bx(g, w, h, d, 0, h / 2, 0, M(wall, 0.85));
        const r = add(g, new T.Mesh(new T.CylinderGeometry(0.001, d * 0.72, h * 0.55, 4, 1), M(roof, 0.8)), 0, h + h * 0.27, 0);
        r.rotation.y = Math.PI / 4; r.scale.set(w / d * 1.02, 1, 1.02);
        if (lit) for (let i = 0; i < 2; i++) bx(g, w * 0.2, h * 0.28, 0.004, (i - 0.5) * w * 0.5, h * 0.55, d / 2 + 0.002, GLOW(0xffdc8a));
        g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
        g.traverse(o => { if (o.isMesh) o.castShadow = true; });
        return g;
    }
    const spruce = (p, x, z, h = 0.22, y = 0) => { cy(p, 0.008, 0.012, h * 0.25, x, y + h * 0.12, z, M(0x4a3220, 0.9), 5); add(p, new T.Mesh(new T.ConeGeometry(h * 0.26, h * 0.85, 7), M(0x1e4a26, 0.95)), x, y + h * 0.62, z).castShadow = true; };

    /** Bygger hela anläggningen. Returnerar handtag för animation och klickytor. */
    function buildLayout(parent) {
        const L = new T.Group();
        parent.add(L);
        const view = { group: L, hit: {}, lamps: {}, stock: [], doors: [] };
        const P = MJ.P;

        // Gräsmatta (grönt strömaterial), sjö och väg
        const grass = texFrom(256, 128, (g, w, h) => {
            g.fillStyle = '#4c6b38'; g.fillRect(0, 0, w, h);
            for (let i = 0; i < 2600; i++) { g.fillStyle = ['#557a3c', '#42602f', '#5f8444', '#3a5529'][i % 4]; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
        });
        const board = bx(L, 6.2, 0.05, 2.3, 0, -0.025, 0, new T.MeshStandardMaterial({ map: grass, roughness: 0.95 }));
        board.receiveShadow = true;
        const lake = add(L, new T.Mesh(new T.CircleGeometry(0.34, 20), M(0x2f6a9a, 0.12, 0.3)), -0.2, 0.004, 0.05); lake.rotation.x = -Math.PI / 2; lake.scale.set(1.5, 0.8, 1);
        // Alpkuliss längs bakkanten
        const kul = texFrom(1024, 160, (g, w, h) => {
            const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#6fa8d8'); sky.addColorStop(1, '#d8e8f0'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
            [['#b9c4d0', 60, 0.9], ['#7f93a4', 86, 1.3], ['#4a6a52', 118, 2.1]].forEach(([c, base, f], k) => {
                g.fillStyle = c; g.beginPath(); g.moveTo(0, h);
                for (let x = 0; x <= w; x += 8) g.lineTo(x, base - Math.abs(Math.sin(x * 0.011 * f + k * 2) * 46 + Math.sin(x * 0.031 * f + k) * 16) * (1 - k * 0.25));
                g.lineTo(w, h); g.fill();
            });
            g.fillStyle = 'rgba(255,255,255,0.9)';
            for (let x = 0; x <= w; x += 8) { const y = 60 - Math.abs(Math.sin(x * 0.0099) * 46 + Math.sin(x * 0.0279) * 16); if (y < 34) g.fillRect(x, y, 8, 7); }
        });
        add(L, new T.Mesh(new T.PlaneGeometry(6.2, 0.95), new T.MeshBasicMaterial({ map: kul })), 0, 0.475, -1.145);

        // Spår
        const ttex = trackTexture();
        Object.keys(P).forEach(id => { if (!P[id].dynamic) L.add(ribbon(P[id].pts, 0.165, ttex)); });
        // Stoppbockar (7190) med röd lykta
        [['G', -1.29, 0, -0.36], ['E', -2.0, RAMP_TOP, -0.08]].forEach(([, x, y, z]) => { bx(L, 0.13, 0.07, 0.03, x, y + 0.05, z, M(0x3a3a3a, 0.6)); add(L, new T.Mesh(new T.SphereGeometry(0.014, 8, 6), GLOW(0xff3020)), x, y + 0.1, z); });

        // Rampens bropelare och räcken
        for (let x = 1.0; x > -1.5; x -= 0.36) { const y = rampY(x); if (y > 0.03) { bx(L, 0.07, y, 0.2, x, y / 2, -0.95, M(0x8a8478, 0.9)); bx(L, 0.1, 0.015, 0.22, x, y - 0.004, -0.95, M(0x6a655c, 0.9)); } }
        // Gallerbro (7162) över mitten av rampen
        [-1, 1].forEach(s => { for (let x = 0.3; x > -0.9; x -= 0.12) { const y = rampY(x) + 0.02; const d = bx(L, 0.01, 0.12, 0.008, x, y + 0.06, -0.95 + s * 0.095, M(0x5a6268, 0.5, 0.4)); d.rotation.z = (Math.round(x / 0.12) % 2 ? 1 : -1) * 0.6; } const top = bx(L, 1.2, 0.012, 0.01, -0.3, rampY(-0.3) + 0.135, -0.95 + s * 0.095, M(0x5a6268, 0.5, 0.4)); top.rotation.z = -Math.atan(RAMP_TOP / 2.8); });

        // Berget med tunnelportaler och Fjällstationen
        L.add(mountainMesh());
        const portal = (x, z, ry) => { const g = new T.Group(); bx(g, 0.3, 0.3, 0.03, 0, 0.15, 0, M(0x7a746a, 0.95)); const hole = add(g, new T.Mesh(new T.PlaneGeometry(0.2, 0.22), new T.MeshBasicMaterial({ color: 0x050505 })), 0, 0.11, 0.017); const archT = add(g, new T.Mesh(new T.CircleGeometry(0.1, 12, 0, Math.PI), new T.MeshBasicMaterial({ color: 0x050505 })), 0, 0.22, 0.017); g.position.set(x, 0, z); g.rotation.y = ry; L.add(g); };
        portal(MX1 + 0.012, -0.62, Math.PI / 2); portal(MX1 + 0.012, 0.78, Math.PI / 2);
        house(L, -1.72, -0.34, 0.24, 0.18, 0.14, 0xb8884a, 0x5a2a1a, 0.2).position.y = RAMP_TOP - 0.012;      // Fjällstationen
        const fjSign = texFrom(128, 32, (g, w, h) => { g.fillStyle = '#f4f0e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('FJÄLLSTATIONEN', w / 2, 23, w - 6); });
        add(L, new T.Mesh(new T.PlaneGeometry(0.24, 0.05), new T.MeshBasicMaterial({ map: fjSign })), -1.72, RAMP_TOP + 0.2, -0.235).rotation.y = 0.2;
        [[-2.75, 0.55], [-2.9, 0.1], [-2.5, 0.85], [-2.15, 0.6], [-1.75, 0.3], [-2.85, -0.95], [-1.7, 0.95]].forEach(([x, z]) => spruce(L, x, z, 0.2 + Math.random() * 0.1, mh(x, z) - 0.01));
        for (let i = 0; i < 14; i++) spruce(L, -1.2 + Math.random() * 3.9, -0.2 + Math.random() * 0.5 - (i % 2) * 0.15, 0.16 + Math.random() * 0.08);

        // Stationen ROXEN med plattformar, klocka och resenärer (Preiser, handmålade)
        const platM = M(0xb8b0a0, 0.9);
        bx(L, 2.0, 0.022, 0.085, 0, 0.011, 0.65, platM); bx(L, 1.7, 0.022, 0.1, -0.35, 0.011, 0.395, platM);
        const stn = new T.Group();
        bx(stn, 0.62, 0.2, 0.2, 0, 0.1, 0, M(0xd9c9a0, 0.85)); bx(stn, 0.24, 0.3, 0.22, 0, 0.15, 0, M(0xd0be90, 0.85));
        const sr = add(stn, new T.Mesh(new T.BoxGeometry(0.68, 0.03, 0.26), M(0x7a2a20, 0.8)), 0, 0.215, 0);
        add(stn, new T.Mesh(new T.ConeGeometry(0.2, 0.12, 4), M(0x7a2a20, 0.8)), 0, 0.36, 0).rotation.y = Math.PI / 4;
        const stnSign = texFrom(128, 32, (g, w, h) => { g.fillStyle = '#1d3f8a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 24px sans-serif'; g.textAlign = 'center'; g.fillText('ROXEN', w / 2, 24); });
        add(stn, new T.Mesh(new T.PlaneGeometry(0.2, 0.05), new T.MeshBasicMaterial({ map: stnSign })), 0, 0.26, 0.112);
        for (let i = 0; i < 5; i++) bx(stn, 0.05, 0.07, 0.004, -0.24 + i * 0.12, 0.11, 0.102, GLOW(0xffdc8a));
        add(stn, new T.Mesh(new T.CircleGeometry(0.03, 14), GLOW(0xfff8e0)), 0, 0.2, 0.113);
        stn.position.set(-0.45, 0, 0.27); L.add(stn);
        const figCols = [0xc02020, 0x2a4a9a, 0xe8c020, 0x2a7a3a, 0x7a4a2a, 0xd0d0d0, 0x1a1a1a, 0xc86a8a];
        for (let i = 0; i < 12; i++) { const f = cy(L, 0.008, 0.009, 0.045, -1.0 + i * 0.13 + Math.random() * 0.05, 0.045, i % 3 ? 0.4 : 0.65, M(figCols[i % 8], 0.7), 6); add(L, new T.Mesh(new T.SphereGeometry(0.008, 6, 5), M(0xe8b890, 0.7)), f.position.x, 0.075, f.position.z); }

        // Byn: kyrka och hus (Faller-byggsatser), Wiking-bilar på bygatan
        house(L, 0.12, -0.22, 0.2, 0.16, 0.14, 0xf0ead8, 0x8a2a20, 0.2);
        house(L, 0.42, -0.05, 0.18, 0.15, 0.13, 0xe8d8b0, 0x5a3a2a, -0.3);
        house(L, 0.72, -0.3, 0.18, 0.14, 0.12, 0xd8e0d0, 0x8a2a20, 0.1);
        const church = house(L, 0.38, -0.35, 0.16, 0.26, 0.17, 0xf4f0e8, 0x3a3a42, 0, false);
        bx(church, 0.1, 0.34, 0.1, 0, 0.17, 0.16, M(0xf4f0e8, 0.85)); add(church, new T.Mesh(new T.ConeGeometry(0.075, 0.2, 4), M(0x3a3a42, 0.8)), 0, 0.44, 0.16).rotation.y = Math.PI / 4;
        const road = add(L, new T.Mesh(new T.PlaneGeometry(1.3, 0.09), M(0x4a4a4e, 0.9)), 0.4, 0.003, -0.16); road.rotation.x = -Math.PI / 2; road.rotation.z = 0.12;
        [[0.05, -0.13, 0x8ab4d8], [0.55, -0.19, 0xd8d0c0], [0.86, -0.23, 0x2a6a3a]].forEach(([x, z, c]) => { bx(L, 0.07, 0.022, 0.035, x, 0.02, z, M(c, 0.3, 0.3)); bx(L, 0.035, 0.018, 0.032, x - 0.005, 0.04, z, M(c, 0.3, 0.3)); });

        // Godsmagasin med lastkaj och svängkran (7051)
        const shed = new T.Group();
        bx(shed, 0.5, 0.15, 0.17, 0, 0.1, 0, M(0x8a5a3a, 0.9)); bx(shed, 0.58, 0.02, 0.25, 0, 0.185, 0, M(0x4a4a4e, 0.8)); bx(shed, 0.7, 0.03, 0.1, 0, 0.015, -0.13, M(0xa8a090, 0.9));
        shed.position.set(-0.95, 0, -0.16); L.add(shed);
        const crane = new T.Group();
        cy(crane, 0.04, 0.05, 0.05, 0, 0.025, 0, M(0x4a4a4e, 0.6), 10); bx(crane, 0.07, 0.07, 0.07, 0, 0.085, 0, M(0x2a6a9a, 0.5, 0.2));
        const jib = bx(crane, 0.014, 0.014, 0.3, 0, 0.2, 0.1, M(0xd8a020, 0.5, 0.3)); jib.rotation.x = -0.6;
        cy(crane, 0.002, 0.002, 0.16, 0, 0.2, 0.225, M(0x222222), 4); bx(crane, 0.02, 0.02, 0.02, 0, 0.115, 0.225, M(0x222222));
        crane.position.set(-0.42, 0, -0.2); L.add(crane); view.crane = crane;

        // Vändskiva (7186) med manöverhus på bryggan, tre lokstallar i plåt (7028) med portar
        const pit = add(L, new T.Mesh(new T.CylinderGeometry(TT.r + 0.03, TT.r + 0.03, 0.012, 32), M(0x4a4640, 0.9)), TT.x, 0.006, TT.z);
        add(L, new T.Mesh(new T.TorusGeometry(TT.r + 0.03, 0.012, 6, 32), M(0x8a8478, 0.8)), TT.x, 0.012, TT.z).rotation.x = Math.PI / 2;
        const bridge = new T.Group();
        const btr = ribbon(line(V3(-TT.r, 0, 0), V3(TT.r, 0, 0), 2), 0.165, ttex); bridge.add(btr);
        [-1, 1].forEach(s => bx(bridge, TT.r * 2, 0.03, 0.012, 0, 0.03, s * 0.09, M(0x5a6268, 0.5, 0.4)));
        bx(bridge, 0.07, 0.08, 0.06, 0.12, 0.055, 0.125, M(0x2f5a38, 0.6));
        bridge.position.set(TT.x, 0.004, TT.z); L.add(bridge); view.bridge = bridge;
        STALLS.forEach((a, i) => {
            const g = new T.Group();
            const wall = M(0x9a3a2a, 0.75, 0.15);
            bx(g, 0.46, 0.2, 0.012, 0.53, 0.1, -0.11, wall); bx(g, 0.46, 0.2, 0.012, 0.53, 0.1, 0.11, wall); bx(g, 0.012, 0.2, 0.23, 0.76, 0.1, 0, wall);
            bx(g, 0.5, 0.012, 0.27, 0.53, 0.205, 0, M(0x5a5a5e, 0.6, 0.3));
            for (let k = 0; k < 3; k++) bx(g, 0.07, 0.05, 0.003, 0.4 + k * 0.13, 0.13, 0.117, GLOW(0xffdc8a));
            [-1, 1].forEach(s => { const d = new T.Group(); bx(d, 0.008, 0.18, 0.105, 0, 0.09, s * 0.052, M(0x2f5a38, 0.6)); d.position.set(0.3, 0, s * 0.105); d.userData.side = s; g.add(d); view.doors.push({ g: d, stall: i, side: s }); });
            g.position.set(TT.x, 0, TT.z); g.rotation.y = -a; L.add(g);
        });
        // Vattentorn och kolgård vid lokstallet
        cy(L, 0.03, 0.04, 0.18, 1.05, 0.09, -0.3, M(0x8a3a2a, 0.85), 8); cy(L, 0.07, 0.06, 0.09, 1.05, 0.22, -0.3, M(0x6a6e72, 0.6, 0.2), 12);
        bx(L, 0.16, 0.04, 0.1, 1.24, 0.02, -0.36, M(0x15171a, 0.95));

        // Utfartssignal 7039 (semafor) vid stationens högra ände
        const sig = new T.Group();
        cy(sig, 0.008, 0.01, 0.34, 0, 0.17, 0, M(0xe8e8e8, 0.6), 6);
        for (let i = 0; i < 6; i++) bx(sig, 0.018, 0.012, 0.018, 0, 0.03 + i * 0.05, 0, M(i % 2 ? 0xc01818 : 0xe8e8e8, 0.6));
        const arm = new T.Group(); bx(arm, 0.11, 0.022, 0.006, 0.055, 0, 0, M(0xc01818, 0.5)); bx(arm, 0.03, 0.022, 0.007, 0.105, 0, 0, M(0xf4f4f4, 0.5));
        arm.position.set(0, 0.32, 0.008); sig.add(arm);
        const sigLamp = add(sig, new T.Mesh(new T.SphereGeometry(0.013, 8, 6), GLOW(0xff2010)), -0.02, 0.27, 0.012);
        sig.position.set(1.12, 0, 0.92); L.add(sig); view.signalArm = arm; view.signalLamp = sigLamp;

        // Kontaktledning (master 7009) längs bakre raksträckan och bergbanan
        const wireM = M(0x8a6a3a, 0.4, 0.6);
        for (let x = 1.6; x >= -1.4; x -= 0.6) { const y = rampY(x); cy(L, 0.007, 0.009, 0.36 + y, x, (0.36 + y) / 2, -1.06, M(0x5a6268, 0.5, 0.4), 5); bx(L, 0.008, 0.008, 0.48, x, 0.33 + y, -0.83, M(0x5a6268, 0.5, 0.4)); }
        const w1 = bx(L, 3.2, 0.004, 0.004, 0.1, 0.3, -0.62, wireM);
        const w2 = bx(L, 3.0, 0.004, 0.004, -0.1, 0.3 + RAMP_TOP / 2, -0.95, wireM); w2.rotation.z = -Math.atan(RAMP_TOP / 2.8);

        // Växellyktor (visar läget) och båglampor (7048)
        Object.keys(TURNOUTS).forEach(k => {
            const w = TURNOUTS[k];
            bx(L, 0.03, 0.03, 0.03, w.lamp[0], 0.03, w.lamp[1], M(0x1a1a1a, 0.6));
            view.lamps[k] = add(L, new T.Mesh(new T.SphereGeometry(0.014, 8, 6), GLOW(0x30ff60)), w.lamp[0], 0.055, w.lamp[1]);
        });
        [[-1.0, 0.92], [0.5, 0.92], [1.45, 0.4], [-0.7, -0.5]].forEach(([x, z]) => { cy(L, 0.005, 0.006, 0.3, x, 0.15, z, M(0x3a3a3a, 0.6), 5); bx(L, 0.05, 0.004, 0.004, x + 0.02, 0.3, z, M(0x3a3a3a, 0.6)); add(L, new T.Mesh(new T.SphereGeometry(0.012, 8, 6), GLOW(0xfff2c0)), x + 0.045, 0.29, z); });

        // Rullande materiel
        view.rebuildStock = () => {
            view.stock.forEach(s => L.remove(s.mesh));
            view.stock = [];
            MJ.consists.forEach(c => c.cars.forEach(k => { const m = makeVehicle(k.kind); L.add(m); view.stock.push({ mesh: m, car: k, consist: c }); }));
        };
        view.rebuildStock();

        const tmp = { p: V3(0, 0, 0), t: V3(0, 0, 0) }, tmp2 = { p: V3(0, 0, 0), t: V3(0, 0, 0) };
        view.sync = (t) => {
            // tågens lägen
            MJ.consists.forEach(c => {
                let off = 0;
                c.cars.forEach((k, i) => {
                    const st = view.stock.find(s => s.car === k); if (!st) return;
                    MJ.behind(c, off, tmp); MJ.behind(c, off + k.len, tmp2);
                    st.mesh.position.copy(tmp.p).add(tmp2.p).multiplyScalar(0.5);
                    st.mesh.position.y += 0.014;
                    const dx = tmp.p.x - tmp2.p.x, dz = tmp.p.z - tmp2.p.z, dy = tmp.p.y - tmp2.p.y;
                    st.mesh.rotation.order = 'YXZ';
                    st.mesh.rotation.set(0, 0, 0);
                    st.mesh.rotation.y = Math.atan2(dx, dz) + (i === c.loco && c.facing < 0 ? Math.PI : 0);
                    st.mesh.rotation.x = -Math.atan2(dy, Math.hypot(dx, dz)) * (i === c.loco && c.facing < 0 ? -1 : 1);
                    off += k.len + 0.02;
                });
            });
            view.bridge.rotation.y = -MJ.ttAngle;
            view.signalArm.rotation.z += ((MJ.signalGo ? 0.75 : 0) - view.signalArm.rotation.z) * 0.2;
            view.signalLamp.material.color.setHex(MJ.signalGo ? 0x30ff60 : 0xff2010);
            Object.keys(TURNOUTS).forEach(k => view.lamps[k].material.color.setHex(TURNOUTS[k].state === 'main' ? 0x30ff60 : 0xffc020));
            view.doors.forEach(d => { const open = MJ.doorOpen && MJ.doorOpen[d.stall] ? 1 : 0; d.g.rotation.y += ((open ? -d.side * 1.5 : 0) - d.g.rotation.y) * 0.12; });
            if (view.crane) view.crane.rotation.y = Math.sin(t * 0.4) * 1.1;
        };
        return view;
    }

    // ------------------------------------------------------------------
    // MANÖVERBORD (endast i närbilden): blå ställpulter 7072 med stora knappar
    // ------------------------------------------------------------------
    function buildDesk(parent, R, view) {
        const D = new T.Group();
        D.position.set(0, -0.1, 1.46); D.rotation.x = 0.55;
        parent.add(D);
        bx(D, 6.2, 0.04, 0.62, 0, 0, 0, M(0x6a4a2a, 0.7));
        const labels = {};
        const label = (key, x, w, text, col = '#fff2c4', bg = '#1d2f5a') => {
            const c = document.createElement('canvas'); c.width = 256; c.height = 64;
            const tex = new T.CanvasTexture(c);
            const draw = (txt, colr) => { const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 256, 64); g.fillStyle = colr || col; g.font = 'bold 30px Oswald, Arial Narrow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 34, 244); tex.needsUpdate = true; };
            draw(text);
            add(D, new T.Mesh(new T.PlaneGeometry(w, w / 4), new T.MeshBasicMaterial({ map: tex })), x, 0.025, -0.19).rotation.x = -Math.PI / 2;
            labels[key] = draw;
        };
        const button = (id, name, x, col, w = 0.3) => {
            const b = bx(D, w, 0.05, 0.22, x, 0.045, 0.08, M(col, 0.35, 0.2));
            b.castShadow = true;
            R.registerInteractive(b, { id, name, walkX: 640, walkY: 600 });
            return b;
        };
        // Körström
        label('active', -2.55, 0.9, 'KÖRSTRÖM'); button('mj_active', 'Körströmsväljaren (vilket lok får ström)', -2.55, 0x2a4a9a, 0.86);
        // Transformator
        label('trafo', -1.5, 0.98, 'TRAFO 0'); button('mj_minus', 'Transformatorn: vrid ner', -1.84, 0x1d4e89, 0.28); button('mj_plus', 'Transformatorn: vrid upp', -1.5, 0xc01818, 0.28); button('mj_back', 'Transformatorn: 24 volt (backreläet)', -1.16, 0xd8a020, 0.28);
        // Signal
        label('sig', -0.55, 0.6, 'SIGNAL'); button('mj_signal', 'Utfartssignalen (7039)', -0.55, 0x8a1c1c, 0.56);
        // Växlar
        [['W1', 0.12], ['W3', 0.62], ['W4', 1.12], ['W5', 1.62]].forEach(([k, x]) => { label(k, x, 0.46, k); button('mj_' + k, 'Växel ' + TURNOUTS[k].name, x, 0x2a6a3a, 0.42); });
        // Vändskiva
        label('tt', 2.23, 0.56, 'VÄNDSKIVA'); button('mj_ttL', 'Vändskivan: vrid moturs', 2.08, 0x5a6268, 0.26); button('mj_ttR', 'Vändskivan: vrid medurs', 2.38, 0x5a6268, 0.26);
        // Avkoppling
        label('unc', 2.82, 0.5, 'AVKOPPLA'); button('mj_uncouple', 'Avkopplingsskenan (5112)', 2.82, 0x7a4a2a, 0.46);
        view.labels = labels;
        view.syncDesk = () => {
            const c = MJ.consists[MJ.active];
            labels.active(c ? c.name : '—');
            labels.trafo(MJ.power === 0 ? 'TRAFO 0' : MJ.power === 3 ? '24 V !!' : 'TRAFO ' + MJ.power + (MJ.relay < 0 ? ' BACK' : ''), MJ.power === 3 ? '#ff6040' : null);
            labels.sig(MJ.signalGo ? 'KÖR' : 'STOPP', MJ.signalGo ? '#60ff80' : '#ff6040');
            ['W1', 'W3', 'W4', 'W5'].forEach(k => labels[k](k + (TURNOUTS[k].state === 'main' ? ' RAK' : ' KURVA'), TURNOUTS[k].state === 'main' ? '#60ff80' : '#ffc020'));
        };
        view.syncDesk();
        return D;
    }

    // ------------------------------------------------------------------
    // HÄNDELSER: berättelsen (24 volt) och lokförarprovet
    // ------------------------------------------------------------------
    function checkEvents(gs, inCloseUp, dt) {
        const V = window.VoiceEngine;
        // 1. Chefskonstruktören rusar ut när banan körs på 24 volt
        if (MJ.power === 3 && MJ.moving && !gs.getFlag('pannrumOpen')) {
            MJ.overdriveT += Math.min(dt || 1 / 60, 0.25);
            if (MJ.overdriveT > 3.2) {
                gs.setFlag('pannrumOpen', true); gs.setFlag('trainOverdrive', true);
                MJ.power = 1;
                V.speakSequence([
                    { speaker: 'pappa', text: '(Inifrån pannrummet:) Vafalls?! Tjugofyra volt?! Vem kör mitt tåg på överspänning över viadukten? Lindningarna bränner! Jag kommer ut!' },
                    { speaker: 'conny', text: 'Bakom pusselkartongerna, Lasse! Fort!' },
                    { speaker: 'pappa', text: 'Ingen här. Reläet måste ha hängt sig. Så. Sexton volt, som det står i instruktionen. Duktig Krokodil.' },
                    { speaker: 'pappa', text: 'Två Treo till. Och så sätter jag mig här en minut och vilar ögonen. Klockan i hallen står på kvart över fyra. Det hinner jag... gott... och väl...' },
                    { speaker: 'lasse', text: 'Han somnade i fåtöljen med handen på transformatorn. Och pannrumsdörren står på vid gavel!' },
                    { speaker: 'conny', text: 'Smyg, Lasse. Farsans ritbord står där inne, å där ligger allt han inte törs ha på jobbet.' }
                ], () => { window.Engine.loadScene('villa_tagbana'); });
                return;
            }
        } else if (MJ.power !== 3) MJ.overdriveT = 0;

        if (V.subtitleTimeout || (gs.subtitle && gs.subtitle.active)) return;
        // 2. Småkommentarer
        if (MJ.heldBySignal && !MJ._saidSignal) { MJ._saidSignal = true; V.speak('conny', 'Tåget stannar för stoppsignalen, fast trafon står på. Dä ä Märklins finess: skenan framför signalen blir strömlös. Ställ signalen på kör!'); return; }
        if (MJ.bufferStop && MJ.time - MJ.bufferStop < 0.2 && !MJ._saidBuf) { MJ._saidBuf = MJ.time; V.speak('lasse', 'Stopp! Stoppbock, eller en vändskiva som inte står rätt. Jag vrider ner trafon innan något välter.'); return; }
        if (MJ._saidBuf && MJ.time - MJ._saidBuf > 8) MJ._saidBuf = 0;
        if (MJ.coupledAt && MJ.time - MJ.coupledAt < 0.3 && !MJ._saidCouple) {
            MJ._saidCouple = true;
            V.speakSequence([
                { speaker: 'lasse', text: 'Klick! RELEX-kopplen hakade i av sig själva. Krokodilen har tre vagnar på kroken: Shell-tanken, bananvagnen och timret.' },
                { speaker: 'conny', text: 'Nu backar du ut ur godsspåret. Tjugofyra volt-knappen slår om reläet, sen lägger du växel fem rakt å kör runt till bergbanan.' }
            ]);
            return;
        }
        // 3. Lokförarprovet: godståget framme vid Fjällstationen
        const c = MJ.consists[MJ.active];
        if (c && gs.getFlag('mjCoupled') && !gs.getFlag('mjExam') && c.cars.length >= 4 && c.cars.some(k => k.kind === 'krok')) {
            const lead = c.trail[0];
            const tailSpan = MJ.spanOf(c);
            const atTop = (lead.path === 'E' && c.s > MJ.P.E.len - 0.05) || (tailSpan.tailPath === 'E' && tailSpan.tailS > MJ.P.E.len - 0.05);
            if (atTop) {
                gs.setFlag('mjExam', true);
                MJ.power = 0;
                gs.addItem('lokforarbevis');
                if (window.AudioEngine) window.AudioEngine.playSFX('fanfare');
                V.speakSequence([
                    { speaker: 'conny', text: 'Godståg sextiotjugoett framme vid Fjällstationen, alla tre vagnarna med! Nio procents stigning å inte ett hjulspinn!' },
                    { speaker: 'lasse', text: 'Vändskiva, lokbyte, koppling, backning ur godsspåret och bergbana. Det där var hela trafikordern.' },
                    { speaker: 'conny', text: 'Farsan skrev under en hel bunt lokförarbevis i förväg nittonhundrafemtisju. "Utfärdat under protest" står dä på allihop. Här, Lasse. Du ä den förste som förtjänat ett.' }
                ]);
            }
        }
    }

    const NERD = {
        mj_landskap: [['conny', 'Märklin H noll, treledare växelström. Farsan har byggt sedan nittonhundrafemtisex, samma år som punktkontakterna kom. Mittledaren är bara små svarta prickar mellan rälerna.'], ['conny', 'Han säjer att riktiga järnvägar inte har tre räler, å att han därför slutade skämmas femtisex.']],
        mj_tunnel: [['conny', 'Hela vänsterkurvan ligger inne i berget. Trehundrasextio millimeters radie ser fånig ut, säjer farsan, så den ska ingen se.'], ['lasse', 'Berget är hönsnät, gips och sågspån. Snön på toppen är morsans potatismjöl.']],
        mj_station: [['conny', 'Stationen ä en Faller-byggsats som farsan döpt om till ROXEN med skyltfärg och linjal. Tolv handmålade resenärer från Preiser väntar på ett tåg som alltid kommer.'], ['conny', 'Han med röd rock ä stinsen. Han har stått givakt sen i julas.']],
        mj_lokstall: [['conny', 'Vändskivan sjuttioett-åttiosex med manöverhuset på bryggan, å tre plåtstall. Portarna öppnar sig själva när loket kommer. Där inne står Krokodilen, V tvåhundra å svenska Da-loket.'], ['lasse', 'Krokodilen väger nästan ett kilo. Den får man bara röra med bomullsvantar.']],
        mj_gods: [['lasse', 'Godsspåret med lastkaj och svängkran. Tre vagnar väntar: gula Shell-tankvagnen, bananvagnen och en timmervagn med riktiga björkpinnar.'], ['conny', 'Björkpinnarna ä från syrenhäcken. Säj inget.']],
        mj_bergbana: [['conny', 'Bergbanan upp till Fjällstationen. Nio procents stigning. Farsan säjer att dä ä fusk, men Krokodilen tar tolv vagnar å V tvåhundra åtta.'], ['lasse', 'Och kontaktledningen är riktig. Krokodilen kan ta strömmen uppifrån, med saxbygeln.']],
        mj_trafikorder: [['lasse', 'Din farsas maskinskrivna Trafikorder nummer ett, uppnålad på väggen: "Lokförarprov. Ett: ställ persontåget åt sidan. Två: hämta Krokodilen på vändskivan. Tre: koppla godsvagnarna på godsspåret. Fyra: backa ut. Fem: för godståget till Fjällstationen. Godkänd förare erhåller bevis."'], ['conny', 'Ingen har nånsin klarat dä. Inte ens farsbror Sixten, å han ä stins i Mjölby.']],
        mj_katalog: [['lasse', 'Märklinkatalogen nittonhundrasextioett, sextiotvå. Hundöron på varenda sida och ett kryss vid 3015: Krokodilen, etthundranio kronor. Det är två veckors mjölkpengar gånger tjugo.'], ['conny', 'Han köpte den på avbetalning hos Wentzels. Morsan tror fortfarande att dä ä en reservdel till pannan.']]
    };

    function handle(gs, id, verb, inCloseUp) {
        const V = window.VoiceEngine, A = window.AudioEngine;
        const say = (who, text) => V.speak(who, text);
        const seq = (arr) => V.speakSequence(arr.map(([speaker, text]) => ({ speaker, text })));
        const click = () => { if (A) A.playSFX('relay_clack'); };
        const c = MJ.consists[MJ.active];
        switch (id) {
            case 'marklin_transformator':               // rumsvyn: ett klick i taget, runt runt
                if (MJ.power === 3 || (MJ.power === 2 && gs.getFlag('pannrumOpen'))) {
                    click(); MJ.power = 0; gs.setFlag('trainRunning', false);
                    say('lasse', 'Jag vrider ner den röda ratten till noll. Tåget rullar ut och stannar.');
                    return true;
                }
                // faller igenom till "vrid upp"
            case 'mj_plus':
                click();
                if (MJ.power < 2) {
                    MJ.power++; MJ.relay = MJ.relay || 1; gs.setFlag('trainRunning', true);
                    if (MJ.power === 1 && !gs.getFlag('mjFirstStart')) {
                        gs.setFlag('mjFirstStart', true);
                        seq([['lasse', 'Jag vrider upp den röda ratten på den blå transformatorn. Sexton volt växelström ut i mittledaren. Det luktar varm ozon och lackad koppartråd.'],
                             ['conny', MJ.signalGo ? 'Å där går hon!' : 'Men tåget står kvar! Titta på semaforen vid stationen: vingen ligger vågrätt. Stopp. Ställ den på kör.']]);
                    }
                } else if (MJ.power === 2) {
                    if (gs.getFlag('pannrumOpen')) { say('conny', 'Inte tjugofyra volt en gång till, Lasse. Gubben sover, å Krokodilen har redan fått sitt.'); return true; }
                    MJ.power = 3;
                    seq([['conny', 'Vrid förbi stoppet, Lasse! Tjugofyra volt! Dä som bara ä till för å slå om backreläet!'], ['lasse', 'Snälltåget går i Mach två runt alpkulissen! Granarna lutar!']]);
                    if (A) A.playSFX('train_whistle');
                }
                return true;
            case 'mj_minus':
                click();
                if (MJ.power > 0) MJ.power--;
                if (MJ.power === 0) gs.setFlag('trainRunning', false);
                return true;
            case 'mj_back':
                if (MJ.power > 0 && MJ.moving) { say('lasse', 'Slår jag om reläet i full fart hoppar loket av skenorna. Först ner till noll.'); return true; }
                MJ.relay = -MJ.relay; if (A) A.playSFX('relay_clack');
                if (!gs.getFlag('mjRelaySaid')) { gs.setFlag('mjRelaySaid', true); seq([['lasse', 'Ett kort tryck med tjugofyra volt. Klack! säger omkastningsreläet inne i loket, och nu går det åt andra hållet.'], ['conny', 'Dä ä därför Märklin kan ha vändslingor utan kortslutning. Tvåledarfolket får sitta å löda.']]); }
                return true;
            case 'mj_signal':
            case 'mj_semafor':
                click(); MJ.signalGo = !MJ.signalGo; MJ._saidSignal = false;
                if (MJ.signalGo && !gs.getFlag('mjSignalSaid')) { gs.setFlag('mjSignalSaid', true); say('lasse', 'Semaforvingen går snett uppåt och lyktan slår om till grönt. Stoppsträckan får ström igen.'); }
                return true;
            case 'mj_W1': case 'mj_W3': case 'mj_W4': case 'mj_W5': {
                const k = id.slice(3), w = TURNOUTS[k];
                const pt = V3(w.at[0], 0, w.at[1]);
                const occupied = MJ.consists.some(cc => {
                    const e = MJ.ends(cc, {});
                    if (Math.min(e.front.distanceTo(pt), e.tail.distanceTo(pt)) < 0.14) return true;
                    const on = (leg) => cc.trail.some(q => q.path === leg[0]);
                    return on(w.toe) && (on(w.main) || on(w.div));
                });
                if (occupied) { say('conny', 'Inte lägga om växeln under tåget, Lasse! Då står Krokodilen på tvären över halva Roxen.'); return true; }
                click(); w.state = w.state === 'main' ? 'div' : 'main';
                if (!gs.getFlag('mjSwitchSaid')) { gs.setFlag('mjSwitchSaid', true); say('lasse', 'Magnetspolen i växeln smäller till och lyktan byter färg. Grönt är rakspår, gult är kurvspår.'); }
                return true;
            }
            case 'mj_ttL': case 'mj_ttR': {
                if (MJ.consists.some(cc => MJ.onTurntable(cc) && !MJ.whollyOnTurntable(cc))) { say('lasse', 'Loket står halvvägs ut på bryggan. Vrider jag nu ligger det i gropen.'); return true; }
                if (MJ.ttAngle !== MJ.ttTarget) return true;
                MJ.ttIdx = (MJ.ttIdx + (id === 'mj_ttL' ? 5 : 1)) % 6; MJ.ttTarget = TT_STOPS[MJ.ttIdx];
                if (A) A.playSFX('phone_crank');
                // loket på bryggan följer med (dess riktning i spårgrafen ändras inte, bryggan vrids under det)
                if (!gs.getFlag('mjTtSaid')) { gs.setFlag('mjTtSaid', true); say('conny', 'Skivan surrar runt. Den stannar bara mitt för ett spår, så dä ä bara å räkna klicken.'); }
                return true;
            }
            case 'mj_active': {
                if (MJ.power > 0) { say('lasse', 'Trafon till noll först. Annars rusar nästa lok iväg i samma ögonblick som det får ström.'); return true; }
                let i = MJ.active;
                for (let n = 0; n < MJ.consists.length; n++) { i = (i + 1) % MJ.consists.length; if (MJ.consists[i].loco >= 0) break; }
                MJ.active = i; MJ.relay = 1; click();
                if (!gs.getFlag('mjActiveSaid')) { gs.setFlag('mjActiveSaid', true); say('lasse', 'Körströmsväljaren. Alla spår där det står lok är strömlösa utom ett, annars skulle hela stallet köra ut på en gång.'); }
                return true;
            }
            case 'mj_uncouple':
                if (MJ.power > 0) { say('lasse', 'Man kopplar inte av i farten. Trafon till noll.'); return true; }
                if (MJ.uncouple(gs)) { if (A) A.playSFX('relay_clack'); say('lasse', 'Avkopplingsskenan lyfter kopplen. Vagnarna står kvar och loket är fritt.'); }
                else say('lasse', 'Det finns inga vagnar att koppla av från det här loket.');
                return true;
            case 'mj_pall':
                if (verb === 'TITTA PÅ') { say('lasse', 'Din farsas trebenta pall. Uppifrån den ser man hela banan och når alla knappar på ställverket.'); return true; }
                window.GoTo('villa_tagbana_narbild');
                return true;
            case 'mj_pappa':
                if (verb === 'PRATA MED') seq([['lasse', 'Farbror? Hallå?'], ['pappa', 'Mmm... luftintagen... sexton volt... inte röra Krokodilen...'], ['conny', 'Han sover som en stock i Kolmården. Två Treo å ett helt världsläge.']]);
                else if (verb === 'ANVÄND' || verb === 'PLOCKA UPP') say('conny', 'Rör inte farsan! Väcker du honom får vi sitta å lyssna på föredrag om deltavingar till jul.');
                else say('lasse', 'Chefskonstruktören sover i fåtöljen med glasögonen på sned och handen på den blå transformatorn. Han ser nästan fridfull ut.');
                if (A) A.playSFX('snore');
                return true;
            case 'samlarhylla_flygplan':
                seq([['lasse', 'Långa trähyllor med lok som väntar på sin tur, tennsoldater och ett gulgrönt propellerplan högst upp.'], ['conny', 'Å längst in kartongerna. Farsan sparar varenda Märklin-kartong, för en dag blir dom värda mer än loken, säjer han.']]);
                return true;
            case 'pusselkartonger_trave':
                say('conny', 'Höga travar me pussel på femtonhundra å tvåtusen bitar, Alperna å Göta kanal. Morsans vinterprojekt, å farsans ursäkt för alpkulissen.');
                return true;
            case 'marklin_landskap': seq(NERD.mj_landskap); return true;
            case 'lokstall_vandskiva': seq(NERD.mj_lokstall); return true;
        }
        if (NERD[id]) { seq(NERD[id]); return true; }
        return false;
    }

    // ------------------------------------------------------------------
    // RUMSVYN (anropas från HouseMap)
    // ------------------------------------------------------------------
    window.TrainRoom1961 = {
        view: null,

        buildTrainRoom(R, gs) {
            if (!MJ.P) MJ.reset(gs);
            const room = R.roomGroup;
            const pine = M(0xc8a26a, 0.55), ply = new T.MeshStandardMaterial({ color: 0xd8b888, map: R.proceduralTextures.wood, roughness: 0.65 });

            // Bordet: plywoodram på sex ben, banan ovanpå
            const tbl = new T.Group();
            [[-2.8, -0.95], [0, -0.95], [2.8, -0.95], [-2.8, 0.95], [0, 0.95], [2.8, 0.95]].forEach(([x, z]) => bx(tbl, 0.12, 0.9, 0.12, x, 0.45, z, ply).castShadow = true);
            bx(tbl, 6.28, 0.16, 0.05, 0, 0.86, 1.17, ply); bx(tbl, 0.05, 0.16, 2.34, -3.12, 0.86, 0, ply); bx(tbl, 0.05, 0.16, 2.34, 3.12, 0.86, 0, ply);
            tbl.position.set(0.4, 0, -1.65); room.add(tbl);
            const layoutHolder = new T.Group(); layoutHolder.position.set(0.4, 0.94, -1.65); room.add(layoutHolder);
            const view = buildLayout(layoutHolder);
            this.view = view; MJ.view = view;

            // Blå transformator och ställpulter vid bordets framkant
            const trafo = bx(room, 0.42, 0.2, 0.28, -1.45, 1.06, -0.36, M(0x1d4e89, 0.3, 0.4)); trafo.castShadow = true;
            const knob = cy(room, 0.07, 0.07, 0.05, -1.45, 1.19, -0.36, M(0xd62828, 0.4), 14); this.knob = knob;
            [-0.85, -0.45].forEach(x => { bx(room, 0.3, 0.06, 0.2, x, 1.0, -0.36, M(0x2a5a9a, 0.35, 0.3)); for (let i = 0; i < 4; i++) { bx(room, 0.04, 0.02, 0.04, x - 0.1 + i * 0.066, 1.04, -0.4, M(0x30a050, 0.4)); bx(room, 0.04, 0.02, 0.04, x - 0.1 + i * 0.066, 1.04, -0.32, M(0xc02020, 0.4)); } });
            R.registerInteractive(trafo, { id: 'marklin_transformator', name: 'Blå Märklin-transformator (röd hastighetsratt)', walkX: 465, walkY: 645, lookAt: 'front' });

            // Klickytor i rumsvyn (grova: detaljerna sköts från pallen)
            const hb = (w, h, d, x, y, z, id, name, walkX) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.userData.noContact = true; room.add(m); R.registerInteractive(m, { id, name, walkX, walkY: 630, lookAt: 'front' }); };
            hb(1.5, 1.3, 2.0, -1.95, 1.6, -1.65, 'mj_tunnel', 'Berget med tunnlar och Fjällstationen', 430);
            hb(1.6, 0.5, 0.5, 0.0, 1.2, -1.35, 'mj_station', 'Stationen ROXEN', 640);
            hb(0.25, 0.5, 0.3, 1.52, 1.2, -0.75, 'mj_semafor', 'Utfartssignalen (semafor 7039)', 760);
            hb(1.2, 0.45, 1.3, 2.25, 1.18, -1.6, 'lokstall_vandskiva', 'Vändskivan och lokstallarna', 900);
            hb(2.6, 0.5, 0.5, 0.2, 1.35, -2.62, 'mj_bergbana', 'Bergbanan med kontaktledning', 640);
            hb(1.0, 0.4, 0.4, -0.55, 1.15, -1.85, 'mj_gods', 'Godsspåret med svängkran', 590);

            // Pallen: upp och titta
            const stool = new T.Group();
            cy(stool, 0.22, 0.22, 0.05, 0, 0.5, 0, pine, 14); [0, 2.1, 4.2].forEach(a => { const leg = cy(stool, 0.025, 0.03, 0.52, Math.cos(a) * 0.15, 0.25, Math.sin(a) * 0.15, pine, 6); leg.rotation.z = Math.cos(a) * 0.15; leg.rotation.x = -Math.sin(a) * 0.15; });
            stool.position.set(2.2, 0, -0.1); room.add(stool);
            R.registerInteractive(stool.children[0], { id: 'mj_pall', name: 'Pallen (kliv upp till ställverket)', walkX: 860, walkY: 640, lookAt: 'right' });

            // Samlarhyllor med lok i väntan och orange Märklin-kartonger
            const shelf = new T.Group();
            const back = bx(shelf, 5.2, 1.55, 0.06, 0, 2.55, 0, pine);
            [1.9, 2.3, 2.7, 3.1].forEach(y => bx(shelf, 5.15, 0.04, 0.28, 0, y, 0.14, pine));
            ['br89', 'coachR', 'tank', 'v200', 'coachG', 'banan', 'da', 'timmer'].forEach((k, i) => { const v = makeVehicle(k); v.scale.setScalar(1.25); v.rotation.y = Math.PI / 2; v.position.set(-2.2 + i * 0.6, i % 2 ? 2.32 : 1.92, 0.16); shelf.add(v); });
            for (let i = 0; i < 12; i++) bx(shelf, 0.34, 0.09, 0.14, -2.3 + i * 0.4, 2.77 + (i % 3) * 0.0, 0.14, M(i % 4 === 0 ? 0xd8d0c0 : 0xd8742a, 0.7));
            for (let i = 0; i < 7; i++) bx(shelf, 0.34, 0.09, 0.14, -2.1 + i * 0.4, 2.87, 0.14, M(0xd8742a, 0.7));
            const plane = new T.Group(); const fz = cy(plane, 0.07, 0.05, 0.65, 0, 0, 0, M(0x3b5e2b, 0.45), 10); fz.rotation.z = Math.PI / 2; bx(plane, 0.18, 0.02, 0.72, 0, 0, 0, M(0xe6c229, 0.35));
            plane.position.set(-1.3, 3.28, 0.18); plane.rotation.set(0, 0.35, 0.15); shelf.add(plane);
            shelf.position.set(-2.4, 0, -3.38); room.add(shelf);
            R.registerInteractive(back, { id: 'samlarhylla_flygplan', name: 'Samlarhyllor med lok, kartonger och modellflygplan', walkX: 430, walkY: 575, lookAt: 'front' });

            // Trafikorder och katalog på väggen, pusseltravar
            const order = texFrom(256, 320, (g, w, h) => { g.fillStyle = '#f4efe0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; g.font = 'bold 22px Courier New, monospace'; g.fillText('TRAFIKORDER NR 1', 18, 38); g.font = '15px Courier New, monospace'; ['Lokförarprov:', '1. Persontåg åt sidan', '2. Krokodil på skivan', '3. Koppla godsvagnar', '4. Backa ur godsspår', '5. Till Fjällstationen', '', 'Godkänd erhåller', 'LOKFÖRARBEVIS.', '', '/Chefskonstr.'].forEach((t, i) => g.fillText(t, 18, 76 + i * 21)); g.fillStyle = '#b81e1e'; g.beginPath(); g.arc(128, 12, 6, 0, 7); g.fill(); });
            const orderM = add(room, new T.Mesh(new T.PlaneGeometry(0.62, 0.78), new T.MeshStandardMaterial({ map: order, roughness: 0.9 })), 1.55, 2.5, -3.42);
            R.registerInteractive(orderM, { id: 'mj_trafikorder', name: 'Trafikorder nr 1 (lokförarprovet)', walkX: 780, walkY: 575, lookAt: 'front' });
            const kat = texFrom(128, 160, (g, w, h) => { g.fillStyle = '#c01818'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.fillText('Märklin', w / 2, 34); g.font = 'bold 15px sans-serif'; g.fillText('1961/62', w / 2, 56); g.fillStyle = '#2f5a38'; g.fillRect(14, 80, 100, 26); g.fillStyle = '#17191c'; g.fillRect(14, 106, 100, 8); g.fillStyle = '#ffd24a'; g.fillRect(100, 88, 8, 8); });
            const katM = add(room, new T.Mesh(new T.PlaneGeometry(0.42, 0.52), new T.MeshStandardMaterial({ map: kat, roughness: 0.8 })), 0.95, 2.45, -3.42); katM.rotation.z = -0.04;
            R.registerInteractive(katM, { id: 'mj_katalog', name: 'Märklinkatalogen 1961/62', walkX: 720, walkY: 575, lookAt: 'front' });
            const stack = new T.Group(); const bc = [0xd64527, 0x245888, 0xe6af2e, 0x2b7a4b, 0x9e2a2b, 0x3b6e8c];
            for (let s2 = 0; s2 < 3; s2++) for (let b = 0; b < 6; b++) { const m = bx(stack, 0.56, 0.11, 0.42, s2 * 0.62, 0.06 + b * 0.115, 0, M(bc[(s2 + b) % 6], 0.5)); m.rotation.y = b % 2 ? 0.04 : -0.04; }
            stack.position.set(4.6, 0, -3.0); room.add(stack);
            R.registerInteractive(stack.children[0], { id: 'pusselkartonger_trave', name: 'Travar med 1500- och 2000-bitars pussel', walkX: 1040, walkY: 590, lookAt: 'front' });

            // Fåtöljen: här somnar chefskonstruktören när han lugnat sin Krokodil
            const SK = window.SceneKit;
            if (SK) {
                SK.armchair(room, -5.0, -2.3, 0.5, M(0x6a4a3a, 0.85), 1.1);
                if (gs.getFlag('pannrumOpen')) {
                    this.dad = SK.person(R, 'pappa', { kind: 'teen', hairStyle: 'bald', glasses: true, tie: 0x3a2a4a, jacketColor: 0x5a5a52, shirtColor: 0xe8e4d8, pantsColor: 0x3a3a3e, hairColor: 0x9a9a96, heightScale: 1.02, jawWidth: 1.05,
                        pose: { thigh: -1.45, knee: 1.5, arm: -0.2, elbow: -0.7, head: 0.35, lean: -0.12, sleep: true } }, -4.93, -0.42, -2.12, 0.5, 1.0,
                        { id: 'mj_pappa', name: 'Chefskonstruktören (sover)', walkX: 330, walkY: 610 });
                }
            }
            view.sync(0);
        },

        updateTrain(dt, timestamp) {
            if (!MJ.P || !this.view) return;
            const gs = window.GameState;
            MJ.step(Math.min(dt, 0.05), gs);
            this.view.sync(timestamp * 0.001);
            if (this.knob) this.knob.rotation.y = -MJ.power * 0.9;
            checkEvents(gs, false, dt);
        },

        handleTrainInteraction(hotspotId, verb) {
            return handle(window.GameState, hotspotId, verb, false);
        }
    };

    // ------------------------------------------------------------------
    // NÄRBILDEN: uppe på pallen, hela ställverket inom räckhåll
    // ------------------------------------------------------------------
    function registerCloseUp() {
        const SK = window.SceneKit;
        if (!SK) return;
        SK.makeScene({
            id: 'villa_tagbana_narbild', mode: 'cutscene', fog: [0x14110e, 0.004],
            grade: { exposure: 1.7, bloom: 0.3, highTint: [1.08, 1.0, 0.9], vignette: 0.42, saturation: 1.15 },
            camera: { pos: [0, 3.7, 3.65], look: [0, 0.15, 0.22], sway: 0.015, fov: 50 },
            intro: [
                ['lasse', 'Uppifrån pallen ser man alltihop: stationen, lokstallet, godsspåret och bergbanan. Och ställverket med alla knapparna.'],
                ['conny', 'Persontåget har ström nu. Trafon upp, signalen på kör. Vill du ha ut Krokodilen byter du körström å vrider skivan. Å rör inget med bara händerna!']
            ],
            build(R, gs) {
                if (!MJ.P) MJ.reset(gs);
                const room = R.roomGroup;
                room.add(new T.HemisphereLight(0xfff0d8, 0x2a2018, 0.75));
                const lamp = new T.DirectionalLight(0xffe2b0, 1.25); lamp.position.set(-2, 6, 3); lamp.castShadow = true;
                lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.camera.left = -4; lamp.shadow.camera.right = 4; lamp.shadow.camera.top = 3; lamp.shadow.camera.bottom = -3;
                room.add(lamp);
                const pool = new T.PointLight(0xffc880, 0.7, 9); pool.position.set(0, 2.6, 0.4); room.add(pool);
                // Källargolv och bordsram runt om
                const floor = add(room, new T.Mesh(new T.PlaneGeometry(20, 14), M(0x2a2622, 0.95)), 0, -0.95, 0); floor.rotation.x = -Math.PI / 2;
                bx(room, 6.3, 0.14, 0.05, 0, -0.07, 1.17, M(0xc8a26a, 0.6));
                const view = buildLayout(room);
                this.view = view; MJ.view = view;
                buildDesk(room, R, view);
                // Klickytor för den som vill veta mer
                const hb = (w, h, d, x, y, z, id, name) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); room.add(m); R.registerInteractive(m, { id, name, walkX: 640, walkY: 600 }); };
                hb(1.5, 1.2, 1.9, -2.3, 0.6, -0.05, 'mj_tunnel', 'Berget med tunnlar och Fjällstationen');
                hb(0.7, 0.4, 0.3, -0.45, 0.2, 0.27, 'mj_station', 'Stationen ROXEN');
                hb(1.0, 0.35, 1.0, 1.95, 0.17, 0.08, 'mj_lokstall', 'Vändskivan och lokstallarna');
                hb(1.1, 0.3, 0.3, -0.8, 0.15, -0.3, 'mj_gods', 'Godsspåret med svängkran');
                hb(2.6, 0.4, 0.2, 0.2, 0.3, -1.0, 'mj_bergbana', 'Bergbanan med kontaktledning');
                hb(0.2, 0.45, 0.2, 1.12, 0.22, 0.92, 'mj_semafor', 'Utfartssignalen (semafor 7039)');
                hb(0.7, 0.2, 0.5, 0.35, 0.1, -0.15, 'mj_landskap', 'Byn vid sjön');
                // Ner från pallen
                const down = SK.sign(room, '▼  NER FRÅN PALLEN', 1.5, 0.26, -2.35, 0.3, 1.25, { bg: '#3a2412', fg: '#ffdd80', font: 40 });
                down.rotation.x = -0.9;
                R.registerInteractive(down, { id: 'mj_ner', name: 'Kliv ner från pallen', walkX: 640, walkY: 600 });
                view.sync(0);
            },
            update(dt, t) {
                const gs = window.GameState;
                MJ.step(Math.min(dt, 0.05), gs);
                this.view.sync(t);
                this.view.syncDesk();
                checkEvents(gs, true, dt);
            },
            interact(c, id, verb) {
                if (id === 'mj_ner') { c.go('villa_tagbana'); return true; }
                return handle(c.gs, id, verb, true);
            },
            hotspots: {}
        });
    }
    if (window.SceneKit) registerCloseUp();
    else window.addEventListener('DOMContentLoaded', registerCloseUp);
})();
