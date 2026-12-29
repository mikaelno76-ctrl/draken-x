/**
 * ============================================================================
 * DRAKEN X: TORS VREDE (1961) - DIALEKT- & RÖSTMOTOR (voice.js)
 * Inkluderar Lasse, Conny, Tant Karin (Connys mamma i köket), Pappan, Bulten,
 * Överkonstapel Grym, 1961 års Radiouppläsare och de internationella ledarna.
 * ============================================================================
 */

window.VoiceEngine = {
    synth: window.speechSynthesis || null,
    voices: [],
    currentAudio: null,
    blipInterval: null,
    subtitleTimeout: null,
    speechToken: 0,
    preferredVoices: {},

    profiles: {
        'lasse': {
            name: 'LASSE',
            color: '#67b0e8',
            lang: 'sv-SE',
            pitch: 1.08,
            rate: 1.02,
            dialect: 'ostgotska_light'
        },
        'conny': {
            name: 'CONNY',
            color: '#ffaa00',
            lang: 'sv-SE',
            pitch: 0.94,
            rate: 0.95,
            dialect: 'ostgotska_broad'
        },
        'mamma': {
            name: 'TANT KARIN (CONNYS MAMMA)',
            color: '#f4a261',
            lang: 'sv-SE',
            pitch: 1.22,
            rate: 0.98,
            dialect: 'ostgotska_light'
        },
        'pappa': {
            name: 'CONNYS PAPPA',
            color: '#a3b8cc',
            lang: 'sv-SE',
            pitch: 0.78,
            rate: 0.86,
            dialect: 'none'
        },
        'radio': {
            name: 'SVERIGES RADIO (1961)',
            color: '#88dd88',
            lang: 'sv-SE',
            pitch: 0.88,
            rate: 0.94,
            dialect: 'radio_1961'
        },
        'bulten': {
            name: 'RAGGARKUNGEN BULTEN',
            color: '#ff5555',
            lang: 'sv-SE',
            pitch: 0.74,
            rate: 0.96,
            dialect: 'ostgotska_broad'
        },
        'polis': {
            name: 'ÖVERKONSTAPEL GRYM',
            color: '#99bbff',
            lang: 'sv-SE',
            pitch: 0.80,
            rate: 0.92,
            dialect: 'none'
        }
    },

    init() {
        if (!this.synth) return;
        const loadVoices = () => { this.voices = this.synth.getVoices(); };
        loadVoices();
        if (this.synth.addEventListener) {
            this.synth.addEventListener('voiceschanged', loadVoices);
        } else if (this.synth.onvoiceschanged !== undefined) {
            this.synth.onvoiceschanged = loadVoices;
        }
    },

    // Uppspelningen och berättelsens fortsättning har olika livslängd.
    // Bara ett avsiktligt scenbyte (eller flygradions prioritering) får kasta kön.
    sequence: null,
    line: null,
    get blocking() {
        return !!(this.sequence?.done || (this.line?.done && !this.sequence));
    },

    _releaseClip() {
        clearTimeout(this.clipTimer);
        const audio = this.currentAudio;
        this.currentAudio = null;
        if (!audio) return;
        audio.onended = audio.onerror = audio.onplaying = null;
        try { audio.pause(); } catch (_) {}
    },

    // En misslyckad hämtning får aldrig låsa dialogen eller spela över nästa replik.
    _playClip(path, token, fallback) {
        let audio;
        const active = () => token === this.speechToken && this.currentAudio === audio;
        const fail = () => {
            if (!active()) return;
            this._releaseClip();
            fallback();
        };
        try {
            audio = new Audio('assets/tal/' + path);
            this.currentAudio = audio;
            audio.onended = () => { if (active()) this._finish(token); };
            audio.onerror = fail;
            audio.onplaying = () => {
                if (!active()) return;
                clearTimeout(this.clipTimer);
                const length = Number.isFinite(audio.duration) && audio.duration > 0
                    ? audio.duration * 1000 : Math.max(30000, this.line.duration * 2);
                this.clipTimer = setTimeout(() => { if (active()) this._finish(token); }, length + 5000);
            };
            this.clipTimer = setTimeout(fail, 4500);
            audio.play()?.catch(fail);
        } catch (_) {
            if (audio) fail();
            else fallback();
        }
    },

    _silence() {
        ++this.speechToken;
        this._releaseClip();
        clearInterval(this.blipInterval);
        clearTimeout(this.subtitleTimeout);
        this.blipInterval = this.subtitleTimeout = null;
        if (this.utterance) {
            this.utterance.onend = this.utterance.onerror = null;
            this.utterance = null;
            try { this.synth?.cancel(); } catch (_) {}
        }
    },

    _hide() {
        const gs = window.GameState;
        gs.player.isTalking = gs.companion.isTalking = gs.subtitle.active = false;
        this.line = null;
        this._silence();
    },

    stop() {
        clearTimeout(this.gap);
        this.gap = null;
        this.sequence = null;
        this._hide();
    },

    // Byt till text utan att hoppa över den replik som spelaren håller på att läsa.
    muteCurrent() {
        if (!this.line) return;
        this._silence();
        this._textTimer(this.line, this.speechToken);
    },

    _textTimer(line, token) {
        const remaining = Math.max(400, line.duration - (performance.now() - line.start));
        // Avstängt tal betyder tyst läsning. Miljöljud styrs separat.
        if (GameState.settings.voiceEnabled && GameState.settings.sfxEnabled && !line.quietFallback) {
            this.blipInterval = setInterval(() => window.AudioEngine?.playSFX('voice_blip'), 95);
        }
        this.subtitleTimeout = setTimeout(() => this._finish(token), remaining);
    },

    _finish(token) {
        if (token !== this.speechToken || !this.line) return;
        const done = this.line.done;
        this._hide();
        if (done) done();
        window.Engine?.flushSave?.();
    },

    _play(speakerId, text, options, done) {
        this._hide();
        const token = this.speechToken, gs = window.GameState;
        const profile = this.profiles[speakerId] || this.profiles.lasse;
        const line = this.line = { start: performance.now(), duration: Math.max(2550, text.length * 62), quietFallback: options.quietFallback, done };
        Object.assign(gs.subtitle, { active: true, speaker: profile.name, speakerId, text, color: profile.color });
        gs.player.isTalking = speakerId === (gs.playerSpeakerId || 'lasse');
        gs.companion.isTalking = speakerId === 'conny';
        const entry = window.DXLines?.[speakerId + '|' + text.trim()];
        const [clipId, language, reading] = entry || [];
        window.Engine?.rememberLine?.(profile.name, text, clipId);
        if (reading === '') line.quietFallback = true;
        if (!gs.settings.voiceEnabled || reading === '' || (options.blip && !reading)) {
            this._textTimer(line, token);
            return;
        }

        const lang = language || options.lang || profile.lang || 'sv-SE';
        const synthesize = () => {
            if (token !== this.speechToken || this.line !== line) return;
            if (!this.synth || typeof SpeechSynthesisUtterance === 'undefined') {
                this._textTimer(line, token);
                return;
            }
            const fallback = () => { if (token === this.speechToken) this.muteCurrent(); };
            try {
                const voice = this._findBestVoice(lang, speakerId);
                // En telefon som bara har svenska röster ska inte stava sig genom amhariska.
                if (!voice && this.voices.length && language && !language.startsWith('sv')) {
                    line.quietFallback = true;
                    this._textTimer(line, token);
                    return;
                }
                const spoken = reading || options.spokenText ||
                    (options.lang || !lang.startsWith('sv') ? text : this._applyPhoneticDialect(text, profile.dialect));
                const utter = this.utterance = new SpeechSynthesisUtterance(spoken);
                utter.lang = lang;
                utter.pitch = profile.pitch;
                utter.rate = profile.rate;
                if (voice) utter.voice = voice;
                utter.onend = () => this._finish(token);
                utter.onerror = fallback;
                this.subtitleTimeout = setTimeout(() => this._finish(token), Math.max(line.duration + 5000, spoken.length * 105, 15000));
                this.synth.speak(utter);
            } catch (_) { fallback(); }
        };
        const path = clipId && window.DXAudio?.[clipId];
        if (path && typeof Audio !== 'undefined') this._playClip(path, token, synthesize);
        else synthesize();
    },

    speak(speakerId, text, options = {}) {
        // En kommentar från tågbanan eller väskan får aldrig stjäla ett scenbyte.
        if (this.blocking && !window.Flyg?.hud && !options.onComplete) return;
        this.stop();
        this._play(speakerId, text, options, options.onComplete);
    },

    skip() {
        if (!this.line) return false;
        this._finish(this.speechToken);
        return true;
    },

    speakSequence(lines, finalCallback = null) {
        if (!lines?.length) { finalCallback?.(); return; }
        if (this.blocking && !window.Flyg?.hud) {
            if (finalCallback) {
                const owner = this.sequence || this.line, previous = owner.done;
                const epoch = window.Engine?.epoch;
                owner.done = () => {
                    previous();
                    if (epoch === window.Engine?.epoch) this.speakSequence(lines, finalCallback);
                };
            }
            return;
        }
        this.stop();
        const seq = this.sequence = { i: 0, done: finalCallback };
        const advance = () => {
            if (this.sequence !== seq) return;
            this.gap = null;
            if (seq.i === lines.length) {
                this.sequence = null;
                seq.done?.();
                window.Engine?.flushSave?.();
                return;
            }
            const entry = lines[seq.i++];
            this._play(entry.speaker, entry.text, entry, () => {
                if (this.sequence === seq) this.gap = setTimeout(advance, 160);
            });
        };
        advance();
    },

    // A browser's installed Swedish voices determine the actual timbre and accent.
    // Assign distinct voices where possible, without pretending pitch creates a dialect.
    _findBestVoice(langCode, speakerId) {
        if (!this.voices || this.voices.length === 0) {
            this.voices = this.synth ? this.synth.getVoices() : [];
        }
        const prefix = langCode.split('-')[0].toLowerCase();
        const available = this.voices.filter(v => v.lang.toLowerCase().startsWith(prefix));
        if (!available.length) return null;
        const preferredName = this.preferredVoices[speakerId];
        const preferred = available.find(v => v.name === preferredName);
        if (preferred) return preferred;
        const voiceSlots = { lasse: 0, conny: 1, mamma: 2, pappa: 3, radio: 4, bulten: 5, polis: 6 };
        let slot = voiceSlots[speakerId];
        if (slot === undefined) {
            // Övriga roller sprids ut över de röster som finns, så att inte alla låter som Lasse
            slot = 0;
            for (let i = 0; i < speakerId.length; i++) slot = (slot * 31 + speakerId.charCodeAt(i)) % 97;
        }
        return available[slot % available.length];
    },

    // Can be set from a future settings UI after listing speechSynthesis.getVoices().
    setPreferredVoice(speakerId, voiceName) {
        if (!this.profiles[speakerId]) return false;
        this.preferredVoices[speakerId] = voiceName;
        return true;
    },

    _applyPhoneticDialect(text, dialectType) {
        if (!dialectType || dialectType === 'none') return text;
        let s = text;
        if (dialectType === 'ostgotska_broad') {
            s = s.replace(/\bdet är\b/gi, 'dä ä')
                 .replace(/\bdet\b/gi, 'dä')
                 .replace(/\binte\b/gi, 'ente')
                 .replace(/\bmed\b/gi, 'me')
                 .replace(/\boch\b/gi, 'å')
                 .replace(/\bjag\b/gi, 'ja')
                 .replace(/\bmig\b/gi, 'mej')
                 .replace(/\bdig\b/gi, 'dej');
        } else if (dialectType === 'ostgotska_light') {
            s = s.replace(/\bdet är\b/gi, 'de e')
                 .replace(/\bmig\b/gi, 'mej')
                 .replace(/\bdig\b/gi, 'dej');
        }
        return s;
    }
};
