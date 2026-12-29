/**
 * Prologen är en illustrerad filmsekvens i fem bilder, oberoende av WebGL.
 * Varje klipp följer samma berättar- och textmotor som resten av spelet.
 * Bilderna är dramatiseringar; ingenting visar eller påstår en fastställd
 * orsak till haveriet vid Ndola.
 */
window.Engine.registerScene('scene0_intro', {
    cinematic: true,
    shots: [
        {
            place: 'Katanga, Kongo · 1961',
            ambience: 'heat',
            speaker: 'berattare',
            text: 'Året var 1961. Kongo hade blivit självständigt året innan, men freden var långt borta. I Katangas roströda dagbrott bröts den koppar och kobolt som omvärlden inte kunde få nog av.'
        },
        {
            place: 'Katanga, Kongo · 1961',
            ambience: 'heat',
            speaker: 'berattare',
            text: 'Katanga hade brutit sig loss. Utländska legosoldater stred på utbrytarstatens sida. Mitt i konflikten försökte FN finna en väg till fred.'
        },
        {
            place: 'Över södra Afrika · September 1961',
            ambience: 'night',
            speaker: 'berattare',
            text: 'Dag Hammarskjöld, FN:s generalsekreterare, var på väg till Ndola för att förhandla om vapenvila. Hans flygplan hette Albertina. Han och alla ombord skulle förlora livet.'
        },
        {
            place: 'Ndola, Nordrhodesia · 18 september 1961',
            ambience: 'garden',
            speaker: 'berattare',
            text: 'Planet hade störtat. Vad som orsakade katastrofen är fortfarande inte klarlagt. Misstankar om ett angrepp skulle leva kvar, men misstankar är inte detsamma som bevis.'
        },
        {
            place: 'Linköping, Sverige · September 1961',
            ambience: 'hall',
            speaker: 'berattare',
            text: 'Nyheten nådde Sverige. Två sextonåringar i Linköping skulle snart få höra den på radion. De var övertygade om att Dag hade blivit mördad. Och just där börjar vår skröna.'
        }
    ],

    init() {
        Renderer.clearScene(0x080c10, 0);
        GameState.webgl.cameraMode = 'cutscene_3d';
        this.shot = -1;
        this.ambience = null;
    },

    onEnter() {
        const node = document.getElementById('prologue');
        this.visit = Engine.epoch;
        document.body.classList.add('prologue');
        node.hidden = false;
        const skip = document.getElementById('prologue-skip');
        const next = document.getElementById('prologue-next');
        const voice = document.getElementById('prologue-voice');
        const audio = document.getElementById('prologue-audio');
        skip.onclick = () => this.finish();
        next.onclick = () => {
            if (this.current()) VoiceEngine.skip();
        };
        voice.onclick = () => {
            if (!this.current()) return;
            GameState.settings.voiceEnabled = !GameState.settings.voiceEnabled;
            if (!GameState.settings.voiceEnabled) VoiceEngine.muteCurrent();
            if (window.Cabin?.ready) Cabin.savePrefs();
            this.updateButtons();
        };
        audio.onclick = () => {
            if (!this.current()) return;
            const on = GameState.settings.sfxEnabled = !GameState.settings.sfxEnabled;
            AudioEngine.toggleMute?.(on);
            if (on && this.ambience) AudioEngine.startAmbience(this.ambience);
            else AudioEngine.stopAmbience?.();
            if (window.Cabin?.ready) Cabin.savePrefs();
            this.updateButtons();
        };
        this.updateButtons();
        this.show(0);
    },

    current() {
        return Engine.activeSceneObj === this && Engine.epoch === this.visit;
    },

    updateButtons() {
        for (const [id, label, on] of [
            ['prologue-voice', 'Tal', GameState.settings.voiceEnabled],
            ['prologue-audio', 'Miljöljud', GameState.settings.sfxEnabled]
        ]) {
            const b = document.getElementById(id);
            b.textContent = label + (on ? ' på' : ' av');
            b.setAttribute?.('aria-pressed', String(on));
        }
    },

    show(index) {
        if (!this.current()) return;
        if (index >= this.shots.length) { this.finish(); return; }
        this.shot = index;
        const shot = this.shots[index];
        const node = document.getElementById('prologue');
        // I testmiljön saknas querySelectorAll, men berättelsen körs på riktigt.
        for (const [i, img] of Array.from(node.querySelectorAll?.('img[data-shot]') || []).entries()) {
            img.classList.toggle('visible', i === index);
        }
        for (const [i, bar] of Array.from(node.querySelectorAll?.('.intro-progress span') || []).entries()) {
            bar.classList.toggle('filled', i <= index);
        }
        document.getElementById('prologue-place').textContent = shot.place;
        document.getElementById('prologue-progress').setAttribute?.('aria-label', 'Bild ' + (index + 1) + ' av ' + this.shots.length);
        document.getElementById('prologue-caption').textContent = shot.text;
        document.getElementById('prologue-next').textContent = index === this.shots.length - 1 ? 'Till Linköping →' : 'Nästa →';
        if (shot.ambience !== this.ambience) {
            this.ambience = shot.ambience;
            AudioEngine.startAmbience(shot.ambience);
        }
        if (index === this.shots.length - 1) AudioEngine.playSFX('aga_radio_tune');
        VoiceEngine.speakSequence([{ ...shot, quietFallback: true }], () => this.show(index + 1));
    },

    finish() {
        if (this.current()) Engine.loadScene('scene1_boyroom');
    },

    onExit() {
        this.visit = -1;
        document.body.classList.remove?.('prologue');
        document.getElementById('prologue').hidden = true;
        AudioEngine.stopAmbience?.();
    }
});
