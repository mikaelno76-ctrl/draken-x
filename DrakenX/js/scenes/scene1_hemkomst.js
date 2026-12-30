/*
 * Hemkomsten. En film i pojkrummets händelsekedja, utan nytt rum eller ny väska.
 * Bild och text följs åt även när talsyntesens tempo eller lästiden varierar.
 */
(() => {
    'use strict';
    const el = key => document.getElementById('home-' + key);
    const names = { mamma: 'Karin', pappa: 'Connys pappa', berattare: 'Berättaren' };
    const lines = [
        { shot: 'hemkomst', speaker: 'mamma', text: 'Men lilla vän… Hur är det egentligen med dig?' },
        { shot: 'hemkomst', speaker: 'pappa', text: 'Jag stod där ute en lång stund, Karin. Med nyckeln i handen.' },
        { shot: 'hemkomst', speaker: 'pappa', text: 'Förlåt. Du ska inte behöva se mig så här.' },
        { shot: 'hemkomst', speaker: 'mamma', text: 'Kom här.' },

        { shot: 'famnen', hold: 2400 },
        { shot: 'famnen', speaker: 'mamma', text: 'Minns du den där natten när Conny låg på lasarettet? Vi satt här i köket och väntade på att dom skulle ringa.' },
        { shot: 'famnen', speaker: 'pappa', text: 'Jag minns att jag inte visste vad jag skulle säga.' },
        { shot: 'famnen', speaker: 'mamma', text: 'Du sa ingenting. Du höll om mig tills det blev ljust.' },
        { shot: 'famnen', speaker: 'mamma', text: 'Så många gånger som du har hållit om mig… Nu är det faktiskt min tur.' },
        { shot: 'famnen', speaker: 'pappa', text: 'Vad skulle jag göra utan dig, Karin?' },
        { shot: 'famnen', speaker: 'mamma', text: 'Ja, förmodligen konstruera ett flygplan till.' },
        { shot: 'famnen', speaker: 'mamma', text: 'Kom nu. Nu går vi och lägger dig, så ska jag stoppa om dig.' },

        { shot: 'sangkanten', speaker: 'mamma', text: 'Så där, ja. Vill du att jag hämtar en liten whisky åt dig?' },
        { shot: 'sangkanten', speaker: 'pappa', text: 'Det kan vänta. Kan du inte sitta här en stund?' },
        { shot: 'sangkanten', speaker: 'mamma', text: 'Jo, det kan jag.' },
        { shot: 'handen', speaker: 'berattare', text: 'Han tryckte hennes hand tre gånger. Ett tryck för varje ord. Så hade de börjat på bio, långt innan Conny fanns.' },
        { shot: 'handen', speaker: 'mamma', text: 'Jag älskar dig också.' },

        { shot: 'syster', speaker: 'mamma', text: 'Du… När pojkarna har somnat kanske syster Karin kommer in och tittar till sin patient en gång till.' },
        { shot: 'syster', speaker: 'pappa', text: 'Och vem är det som tar hand om syster då?' },
        { shot: 'syster', speaker: 'mamma', text: 'Det brukar ju du göra.' },
        { shot: 'syster', hold: 1800 },

        { shot: 'koksladan', speaker: 'berattare', text: 'När han hade vilat en stund gick han ner till sitt ritbord i pannrummet. Karin gick tillbaka till köket.' },
        { shot: 'lerhjarta', speaker: 'berattare', text: 'Längst in bland handdukarna kände hon något litet och hårt.' },
        { shot: 'lerhjarta', speaker: 'mamma', text: 'Lasse, lilla vän…' }
    ];
    const shots = [...new Set(lines.map(line => line.shot))];
    const room = shot => ['sangkanten', 'handen', 'syster'].includes(shot) ? 'Sovrummet' : 'Köket';

    const film = window.Homecoming = {
        active: false,
        preload() {
            for (const id of shots) {
                const img = el(id);
                if (!img.src) img.src = 'assets/hemkomst/' + id + '.webp';
            }
        },
        play(done) {
            if (this.active) return;
            this.preload();
            this.active = true;
            this.done = done;
            this.preview = !done;
            this.visit = Engine.epoch;
            this.panel = document.getElementById('homecoming');
            if (this.preview) {
                // Startbildens filmprov lånar talmotorn utan att börja eller spara ett spel.
                this.oldVoice = GameState.settings.voiceEnabled;
                GameState.settings.voiceEnabled = false;
                this.oldLog = Engine.log;
                Engine.log = [];
            }
            this.panel.oncancel = e => { e.preventDefault(); this.finish(); };
            el('exit').textContent = this.preview ? 'Till spelet' : 'Hoppa över';
            el('exit').onclick = () => this.finish();
            el('voice').onclick = () => {
                const on = GameState.settings.voiceEnabled = !GameState.settings.voiceEnabled;
                if (!this.preview && window.Cabin?.ready) Cabin.savePrefs();
                this.voiceLabel();
                if (this.paused || this.index < 0) return;
                if (!on) VoiceEngine.muteCurrent();
                else this.show(this.index);
            };
            el('pause').onclick = () => {
                if (this.paused) this.show(this.index);
                else {
                    this.stopLine();
                    this.paused = true;
                    el('pause').textContent = 'Fortsätt';
                }
            };
            el('next').onclick = () => this.show(this.index + 1);
            this.voiceLabel();
            if (this.preview) this.poster(false);
            else this.show(0);
            this.panel.showModal?.();
        },
        voiceLabel() {
            const on = GameState.settings.voiceEnabled;
            el('voice').textContent = on ? 'Tal på' : 'Tal av';
            el('voice').setAttribute?.('aria-pressed', String(on));
        },
        frame(shot, who, words) {
            for (const id of shots) {
                el(id).classList.toggle('visible', shot === id);
                el(id).setAttribute?.('aria-hidden', String(shot !== id));
            }
            el('place').textContent = room(shot);
            el('who').textContent = who;
            el('words').textContent = words;
        },
        poster(ended) {
            this.index = -1;
            this.paused = true;
            el('pause').hidden = true;
            this.frame(ended ? 'lerhjarta' : 'hemkomst', 'Draken X · Tors vrede', ended ? 'Tre små tryck.' : 'Linköping, september 1961. Den här eftermiddagen går Connys pappa hem tidigt från Saab.');
            el('next').textContent = ended ? 'Se igen' : 'Spela scenen';
            el('next').focus?.();
        },
        stopLine() {
            clearTimeout(this.timer);
            VoiceEngine.stop();
        },
        show(index) {
            if (!this.active || Engine.epoch !== this.visit) return;
            this.stopLine();
            if (index >= lines.length) {
                if (this.preview) this.poster(true);
                else this.finish();
                return;
            }
            this.index = index;
            this.paused = false;
            const line = lines[index];
            el('pause').hidden = false;
            el('pause').textContent = 'Paus';
            el('next').textContent = index === lines.length - 1 ? 'Vidare →' : 'Nästa →';
            this.frame(line.shot, names[line.speaker] || '', line.text || '');
            const advance = () => this.show(index + 1);
            if (line.hold) this.timer = setTimeout(advance, line.hold);
            else VoiceEngine.speakSequence([{ ...line, quietFallback: true }], advance);
        },
        finish() {
            if (!this.active) return;
            const done = this.done;
            this.close();
            if (Engine.epoch === this.visit) done?.();
        },
        close() {
            if (!this.active) return;
            this.active = false;
            this.stopLine();
            this.panel.close?.();
            if (this.preview) {
                GameState.settings.voiceEnabled = this.oldVoice;
                Engine.log = this.oldLog;
            }
            this.done = null;
        }
    };
    window.addEventListener('DOMContentLoaded', () => {
        if (location.hash === '#hemkomsten' && !Engine.started) film.play();
    });
})();
