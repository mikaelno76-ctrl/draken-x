/**
 * ============================================================================
 * DRAKEN X: TORS VREDE (1961) - WEBAUDIO 1961 SOUND ENGINE (audio.js)
 * Komplett ljudeffekts- och atmosfärsyntetisator (Inklusive Taxen Sputniks
 * skall, Treo-brus, Bakelit-fingerskiva, Cheva V8 och Romantiskt Crescendo!).
 * ============================================================================
 */

window.AudioEngine = {
    ctx: null,
    masterGain: null,
    sfxGain: null,
    ambienceGain: null,
    ambienceNodes: [],
    isInitialized: false,

    init() {
        if (this.isInitialized) return;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;

        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.85;
        this.masterGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.9;
        this.sfxGain.connect(this.masterGain);

        this.ambienceGain = this.ctx.createGain();
        this.ambienceGain.gain.value = 0.32;
        this.ambienceGain.connect(this.masterGain);

        this.isInitialized = true;
    },

    _ensureContext() {
        if (!window.GameState?.settings.sfxEnabled) return false;
        if (!this.isInitialized) {
            try { this.init(); } catch (_) { window.GameState.settings.sfxEnabled = false; return false; }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume()?.catch?.(() => {});
        }
        return this.ctx && window.GameState && window.GameState.settings.sfxEnabled;
    },

    toggleMute(enabled) {
        if (!this.masterGain || !this.ctx) return;
        this.masterGain.gain.setTargetAtTime(enabled ? 0.85 : 0.0, this.ctx.currentTime, 0.05);
    },

    playSFX(type) {
        if (!this._ensureContext()) return;
        const now = this.ctx.currentTime;

        switch (type) {
            case 'ui_click':
                this._playTone(720, 420, 0.04, 'triangle', 0.25);
                break;

            case 'pickup':
                this._playTone(440, 660, 0.09, 'sine', 0.35, 0);
                this._playTone(660, 880, 0.14, 'sine', 0.35, 0.08);
                break;

            case 'footstep_wood':
                this._playFilteredNoise(160, 'lowpass', 0.05, 0.28);
                break;

            case 'front_door':
                // Ytterdörrens dova slag genom taket och låset som faller i.
                this._playFilteredNoise(195, 'lowpass', 0.19, 0.46);
                this._playTone(98, 53, 0.18, 'sine', 0.23);
                this._playFilteredNoise(1150, 'bandpass', 0.045, 0.16, 0.075);
                break;

            case 'footstep_concrete':
                this._playFilteredNoise(420, 'bandpass', 0.04, 0.22);
                break;

            case 'treo_fizz':
                this._playFilteredNoise(2400, 'bandpass', 1.4, 0.22);
                break;

            case 'bottles_clink':
                this._playTone(1480, 1490, 0.12, 'sine', 0.3, 0.0);
                this._playTone(1720, 1710, 0.15, 'sine', 0.28, 0.09);
                break;

            case 'dog_bark':
                // Taxen Sputniks dubbel-skall ("Voff-voff!")
                this._playTone(320, 140, 0.11, 'sawtooth', 0.35, 0.0);
                this._playFilteredNoise(900, 'bandpass', 0.09, 0.25, 0.0);
                this._playTone(360, 130, 0.14, 'sawtooth', 0.38, 0.16);
                this._playFilteredNoise(950, 'bandpass', 0.12, 0.28, 0.16);
                break;

            case 'rotary_dial':
                for (let i = 0; i < 7; i++) {
                    this._playTone(950, 600, 0.025, 'square', 0.2, i * 0.07);
                }
                break;

            case 'phone_ring_1961':
                for (let i = 0; i < 10; i++) {
                    this._playTone(1150, 1350, 0.04, 'triangle', 0.35, i * 0.055);
                }
                break;

            case 'aga_radio_tune':
                this._playTone(650, 1950, 0.55, 'sine', 0.15);
                this._playFilteredNoise(1100, 'bandpass', 0.55, 0.25);
                break;

            case 'stomach_rumble':
                this._playTone(95, 52, 0.85, 'sawtooth', 0.45);
                break;

            case 'v8_cheva_burnout':
                this._playTone(55, 195, 1.8, 'sawtooth', 0.5, 0);
                this._playFilteredNoise(650, 'bandpass', 1.6, 0.45, 0.25);
                break;

            case 'police_siren_1961':
                for (let i = 0; i < 4; i++) {
                    const freq = i % 2 === 0 ? 440 : 587;
                    this._playTone(freq, freq, 0.38, 'sawtooth', 0.28, i * 0.4);
                }
                break;

            case 'romantic_crescendo':
                // För kyssen med den etiopiska prinsessan!
                [261.6, 329.6, 392.0, 523.2].forEach((freq, idx) => {
                    this._playTone(freq, freq * 1.02, 2.8, 'sine', 0.22, idx * 0.25);
                });
                break;

            case 'voice_blip':
                this._playTone(210 + Math.random() * 80, 190, 0.035, 'triangle', 0.12);
                break;

            // ---- Förstärkningsomgången ----
            case 'alarm_clock':
                for (let i = 0; i < 26; i++) this._playTone(2100 + (i % 2) * 380, 2050, 0.03, 'square', 0.22, i * 0.045);
                break;
            case 'alarm_muffled':
                for (let i = 0; i < 9; i++) this._playFilteredNoise(180, 'lowpass', 0.05, 0.4, i * 0.09);
                break;
            case 'jet_roar':
                this._playFilteredNoise(520, 'lowpass', 3.2, 0.55);
                this._playTone(70, 190, 3.0, 'sawtooth', 0.22);
                break;
            case 'sonic_boom':
                this._playTone(60, 24, 0.5, 'sine', 0.95);
                this._playFilteredNoise(200, 'lowpass', 0.55, 0.8);
                this._playTone(55, 22, 0.6, 'sine', 0.9, 0.16);
                this._playFilteredNoise(160, 'lowpass', 0.8, 0.7, 0.16);
                break;
            case 'glass_break':
                for (let i = 0; i < 14; i++) {
                    this._playFilteredNoise(5200 + Math.random() * 3000, 'highpass', 0.08 + Math.random() * 0.1, 0.3, i * 0.05 + Math.random() * 0.04);
                    this._playTone(2400 + Math.random() * 2600, 1800, 0.12, 'triangle', 0.12, i * 0.06 + 0.1);
                }
                break;
            case 'fuse_blow':
                this._playFilteredNoise(3200, 'bandpass', 0.07, 0.7);
                this._playTone(120, 40, 0.5, 'sawtooth', 0.4, 0.05);
                break;
            case 'spark_buzz':
                for (let i = 0; i < 12; i++) this._playFilteredNoise(2600, 'bandpass', 0.03, 0.35, i * 0.06 + Math.random() * 0.03);
                this._playTone(100, 100, 0.9, 'sawtooth', 0.16);
                break;
            case 'relay_clack':
                this._playFilteredNoise(1400, 'bandpass', 0.03, 0.5);
                this._playFilteredNoise(900, 'bandpass', 0.04, 0.4, 0.09);
                break;
            case 'train_whistle':
                this._playTone(980, 960, 0.5, 'triangle', 0.25);
                this._playTone(1240, 1220, 0.5, 'triangle', 0.18);
                break;
            case 'train_roll':
                for (let i = 0; i < 8; i++) this._playFilteredNoise(700, 'bandpass', 0.05, 0.22, i * 0.16 + (i % 2) * 0.05);
                break;
            case 'coin':
                this._playTone(1900, 1850, 0.07, 'sine', 0.3);
                this._playTone(2600, 2500, 0.2, 'sine', 0.22, 0.05);
                break;
            case 'flipper_bell':
                [1320, 1760, 1320, 2093, 1760, 2637].forEach((f, i) => this._playTone(f, f, 0.09, 'square', 0.16, i * 0.1));
                break;
            case 'crowbar_creak':
                this._playTone(240, 620, 0.7, 'sawtooth', 0.22);
                this._playFilteredNoise(900, 'bandpass', 0.25, 0.4, 0.7);
                break;
            case 'cork_pop':
                this._playTone(420, 90, 0.08, 'sine', 0.6);
                this._playFilteredNoise(3000, 'highpass', 0.5, 0.18, 0.06);
                break;
            case 'phone_crank':
                for (let i = 0; i < 8; i++) this._playFilteredNoise(1200, 'bandpass', 0.04, 0.3, i * 0.08);
                break;
            case 'splash':
                this._playFilteredNoise(1500, 'lowpass', 0.6, 0.5);
                this._playTone(300, 120, 0.25, 'sine', 0.2);
                break;
            case 'snore':
                this._playFilteredNoise(240, 'lowpass', 0.9, 0.3);
                this._playTone(92, 70, 0.9, 'sawtooth', 0.12);
                break;
            case 'handcuffs':
                for (let i = 0; i < 5; i++) this._playFilteredNoise(3800, 'bandpass', 0.02, 0.4, i * 0.035);
                this._playTone(1500, 1400, 0.08, 'triangle', 0.25, 0.2);
                break;
            case 'fanfare':
                [392, 523.2, 659.2, 784, 659.2, 784, 1046.5].forEach((f, i) => this._playTone(f, f, i === 6 ? 0.9 : 0.16, 'triangle', 0.24, i * 0.15));
                break;
            case 'door_heavy':
                this._playTone(48, 60, 2.2, 'sawtooth', 0.4);
                this._playFilteredNoise(300, 'lowpass', 2.2, 0.35);
                break;
            // ---- Flygavsnitten ----
            case 'film_stopp':
                this._playTone(520, 40, 0.75, 'sawtooth', 0.26);
                this._playFilteredNoise(1800, 'bandpass', 0.5, 0.25);
                break;
            case 'spola':
                for (let i = 0; i < 34; i++) this._playFilteredNoise(2200 + i * 60, 'bandpass', 0.018, 0.3, i * 0.034);
                this._playTone(260, 1500, 1.2, 'triangle', 0.12);
                break;
            case 'skrap':
                this._playFilteredNoise(2600, 'bandpass', 0.45, 0.6);
                this._playTone(190, 90, 0.35, 'square', 0.18);
                break;
            case 'svisch':
                this._playFilteredNoise(700, 'bandpass', 0.55, 0.5);
                break;
            case 'sevardhet':
                this._playTone(880, 880, 0.18, 'sine', 0.2);
                this._playTone(1318, 1318, 0.4, 'sine', 0.18, 0.12);
                break;
            case 'kyrkklocka':
                [392, 494, 330, 262].forEach((f, i) => { this._playTone(f, f * 0.998, 2.4, 'sine', 0.2, i * 0.55); this._playTone(f * 2.76, f * 2.75, 1.1, 'sine', 0.06, i * 0.55); });
                break;
            case 'rokpys':
                this._playFilteredNoise(3400, 'highpass', 0.4, 0.14);
                break;
            case 'robot_start':
                this._playFilteredNoise(900, 'lowpass', 2.2, 0.8);
                this._playTone(120, 420, 1.6, 'sawtooth', 0.2);
                break;
            case 'robot_las':
                for (let i = 0; i < 6; i++) this._playTone(1560, 1560, 0.06, 'square', 0.12, i * 0.12);
                break;
            case 'laser':
                this._playTone(2700, 210, 0.2, 'sawtooth', 0.17);
                this._playTone(3400, 320, 0.17, 'square', 0.07);
                break;
            case 'avtryckare_klick':
                this._playFilteredNoise(2400, 'bandpass', 0.03, 0.55);
                this._playTone(320, 260, 0.04, 'square', 0.16, 0.03);
                break;
            case 'puff_small':
                this._playTone(95, 28, 0.9, 'sine', 0.8);
                this._playFilteredNoise(620, 'lowpass', 1.1, 0.7);
                for (let i = 0; i < 9; i++) this._playTone(1100 + Math.random() * 1700, 500, 0.12, 'triangle', 0.08, 0.15 + i * 0.06);
                break;
            case 'applause':
                for (let i = 0; i < 40; i++) this._playFilteredNoise(1800 + Math.random() * 1600, 'bandpass', 0.03, 0.16, Math.random() * 1.8);
                break;
        }
    },

    // Atmosfärer per miljötyp (anropas med ett typnamn från scenkitet)
    _ambienceDefs: {
        cockpit: [{ noise: 260, type: 'lowpass', vol: 0.5 }, { osc: 86, wave: 'sawtooth', vol: 0.05 }, { osc: 172, wave: 'sine', vol: 0.03 }],
        night: [{ noise: 420, type: 'lowpass', vol: 0.12 }, { osc: 48, wave: 'sine', vol: 0.04 }],
        rain: [{ noise: 3600, type: 'highpass', vol: 0.11 }, { noise: 700, type: 'lowpass', vol: 0.12 }],
        garden: [{ noise: 900, type: 'bandpass', vol: 0.05 }, { chirp: 1 }],
        hall: [{ osc: 50, wave: 'sine', vol: 0.05 }, { noise: 200, type: 'lowpass', vol: 0.05 }],
        feast: [{ noise: 800, type: 'bandpass', vol: 0.14 }, { noise: 300, type: 'lowpass', vol: 0.08 }],
        heat: [{ noise: 5200, type: 'bandpass', vol: 0.05 }, { osc: 60, wave: 'sine', vol: 0.03 }]
    },

    _startDefinedAmbience(defs) {
        defs.forEach(d => {
            if (d.osc) {
                const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
                osc.type = d.wave || 'sine'; osc.frequency.value = d.osc; g.gain.value = d.vol;
                osc.connect(g); g.connect(this.ambienceGain); osc.start();
                this.ambienceNodes.push(osc);
            } else if (d.noise) {
                const len = this.ctx.sampleRate * 2;
                const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
                const data = buf.getChannelData(0);
                for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
                const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
                const f = this.ctx.createBiquadFilter(); f.type = d.type; f.frequency.value = d.noise;
                const g = this.ctx.createGain(); g.gain.value = d.vol;
                src.connect(f); f.connect(g); g.connect(this.ambienceGain); src.start();
                this.ambienceNodes.push(src);
            } else if (d.chirp) {
                const id = setInterval(() => {
                    if (!this.ctx || !window.GameState || !window.GameState.settings.sfxEnabled) return;
                    if (Math.random() < 0.5) return;
                    const f0 = 2400 + Math.random() * 1600;
                    for (let i = 0; i < 3; i++) this._playTone(f0, f0 * 1.25, 0.06, 'sine', 0.05, i * 0.11);
                }, 1400);
                this._ambienceTimers.push(id);
            }
        });
    },
    _ambienceTimers: [],

    startAmbience(sceneId) {
        if (!this._ensureContext()) return;
        this.stopAmbience();
        if (this._ambienceDefs[sceneId]) { this._startDefinedAmbience(this._ambienceDefs[sceneId]); return; }

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = sceneId === 'scene2_gate' ? 62 : 50;
        gain.gain.value = 0.06;
        osc.connect(gain);
        gain.connect(this.ambienceGain);
        osc.start();
        this.ambienceNodes.push(osc);
    },

    stopAmbience() {
        this.ambienceNodes.forEach(node => {
            try { node.stop(); node.disconnect(); } catch (e) {}
        });
        this.ambienceNodes = [];
        this._ambienceTimers.forEach(id => clearInterval(id));
        this._ambienceTimers = [];
    },

    _playTone(startFreq, endFreq, duration, waveType = 'sine', volume = 0.3, delay = 0) {
        const startTime = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = waveType;
        osc.frequency.setValueAtTime(startFreq, startTime);
        if (startFreq !== endFreq) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
        }

        gain.gain.setValueAtTime(volume, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.02);
    },

    _playFilteredNoise(cutoffFreq, filterType = 'lowpass', duration = 0.2, volume = 0.3, delay = 0) {
        const startTime = this.ctx.currentTime + delay;
        const bufferSize = Math.floor(this.ctx.sampleRate * duration);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.setValueAtTime(cutoffFreq, startTime);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(volume, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        noise.start(startTime);
    }
};
