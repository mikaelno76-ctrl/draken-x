/** Startmeny, fältbok och pekskärmskontroller. Gåtorna avgörs alltid i scenerna. */
(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const gs = GameState, settings = gs.settings;
    const modes = {
        full: 'Peka, lös gåtor och flyg själv. Spelet sparas automatiskt.',
        low: 'Lättare grafik för mindre skärmar. Alla flygningar finns kvar.',
        radio: 'Illustrationer och samma gåtor. Flygningarna berättas med vägval.'
    };
    const chapters = {
        prolog: ['sverige', 0], villan: ['sverige', 1], linkoping: ['sverige', 2], hangaren: ['sverige', 3],
        kobenhavn: ['europa', 0], harpsund: ['europa', 1], bryssel: ['europa', 2], ovala: ['europa', 3],
        belgrad: ['soderut', 0], addis: ['soderut', 1], katanga: ['soderut', 2], lotteriet: ['soderut', 3],
        epilog: ['europa', 1]
    };

    function put(id, value) {
        const node = $(id);
        if (node.textContent !== value) node.textContent = value;
    }
    function button(label, action) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.onclick = action;
        return b;
    }
    function locationName(id) {
        const title = Array.from($('dev-scene-select').options).find(o => o.value === id)?.text || '';
        return title.replace(/^[^:]+: /, '').replace(/ \(.+$/, '').replace(/FLYG /, 'Flyg ') || 'Draken X';
    }

    // Samma synlighetsregel som i Renderer.getHoveredObject, även för genomskinliga träffytor.
    function visibleSpots() {
        const result = new Map();
        for (const mesh of Renderer.clickableMeshes) {
            const data = mesh.userData;
            if (!data.isInteractive || result.has(data.id) || data.id === 'skip_intro_click') continue;
            let parent = mesh;
            while (parent && parent.visible !== false) parent = parent.parent;
            if (!parent) result.set(data.id, data);
        }
        return result;
    }

    function drawSpots(target, spots) {
        const epoch = Engine.epoch;
        target.replaceChildren(...Array.from(spots.values(), data => button(data.name, () => {
            if ($('explore').open) $('explore').close();
            const current = visibleSpots().get(data.id);
            if (epoch !== Engine.epoch || !current || VoiceEngine.blocking || gs.interaction.inDialogue) return;
            Engine._handleSceneObjectInteraction(current);
            if (Renderer.radio) $('controls').scrollTop = 0;
        })));
    }

    function hint() {
        const f = name => gs.getFlag(name), h = name => gs.hasItem(name);
        const id = gs.currentScene;
        if (id === 'villa_verkstad') {
            if (f('calledBulten')) return 'Välj Gillestugan till vänster.';
            if (h('telefonsladd')) return Engine.karinPreview ? 'Öppna provbänken igen och välj flygningen.' : 'Gå ut till gillestugan och ta trappan till hallen. Använd telefonen.';
            if (!f('serviceBook') || !f('vacuumTag')) return 'Läs kundboken till höger och undersök dammsugarna till vänster.';
            return 'Rör den svarta sladden vid provbänken. Håller den? Välj i så fall den till telefonen.';
        }
        if (id === 'scene4_glapp') return 'Läs av mätarna och fråga Conny. Välj sedan kontakten och hjälp honom att låsa ringen.';
        if (/^(scene1_|villa_)/.test(id)) {
            if (f('phoneCrackle') && !f('calledBulten')) return h('telefonsladd') ?
                'Använd telefonen i hallen. Conny sätter dit den nya sladden.' :
                'Från hallen, gå ner i källaren och välj Karins Maskinservice längst till höger.';
            if (!f('dadCameHome')) return 'Välj Prata med och sedan Conny. Fråga om IFK Norrköping.';
            if (id === 'villa_kok' && !f('receivedClayHeart')) return f('helpedMomInKitchen')
                ? 'Välj Prata med och sedan Tant Karin.'
                : 'Prata med Karin, välj Använd på den gula skålen och prata med henne igen.';
            if (!f('listenedToRadio') && !f('connyAgreedToFly') && (id !== 'scene1_boyroom' || h('skolatlas_1954')))
                return 'Gå till hallen på bottenplanet. Välj Använd på AGA-radion på teakskänken.';
            if (!h('skolatlas_1954')) return 'Välj Plocka upp på den flätade tidningskorgen i pojkrummet.';
            if (!h('skogaholms_messmor')) return 'På telefonbordet i hallen ligger en smörgås. Ta med den.';
            if (!h('messing_nyckel')) return 'Använd mackan på väckarklockan. Plocka sedan upp mässingsbrickan.';
            if (!h('sfi_j35x')) return f('pannrumOpen') ? 'Pannrummet ligger vid gillestugan. Ta den blå pärmen.' :
                'I källaren, ställ semaforen på kör. Höj trafon till 24 V och låt tåget rulla några sekunder.';
            if (!f('connyAgreedToFly')) return 'Prata med Conny i hallen och föreslå att han ska spaka planet.';
            if (f('calledBulten')) return 'Välj ytterdörren i hallen på bottenplanet.';
            if (f('foundBultenNumber')) return 'Använd den svarta telefonen i hallen på bottenplanet.';
            return f('foundCadoKey') ? 'Öppna Cado-skåpet i finrummet, en trappa ner.' :
                'Välj Öppna på klotfåtöljen i TV-rummet. Titta räcker inte för att känna mellan dynorna.';
        }
        if (id.startsWith('scene2_')) {
            if (!f('bultenTriggered')) return 'Välj Använd på gatlyktan vid rondellen eller prata med Conny.';
            if (!f('grilleSeen')) return 'Titta på ventilationsgallret vid stängslet innan du besöker Bulten.';
            if (!h('kofot')) {
                if (f('flipperRecord')) return 'Prata med Bulten i verkstaden om rekordet.';
                if (h('bulten_skamfoto')) return 'Använd skamfotot på Bulten i verkstaden.';
                if (!h('tiooring')) return 'Plocka upp växeln i myntluckan på telefonen på Stora Torget.';
                return 'Titta på kylskåpet i verkstaden. Lappen där avslöjar ordningen på flipperns tre mål.';
            }
            return f('vaktDistracted') ? 'Använd kofoten på ventilationsgallret.' : 'Ta en tidningsbunt vid kiosken och använd den på nattvakten.';
        }
        if (id === 'scene3_hangar' && f('hangarFuseBlown') && !f('hangarFuseFixed')) return 'I spelet är det omslaget på mackan som hjälper Lasse. Använd mackan på säkringen.';
        if (id === 'scene5_amalienborg') {
            if (!f('amalBang')) return 'Välj Använd för att utföra sysslorna. Det finns kex till Fido i burken.';
            if (!f('amalMortensenGone')) return 'Be Frøken Mortensen hämta sopborste och skyffel.';
            if (!f('amalFidoSafe')) return 'Hämta ett till kex och använd det på Fido under flygeln.';
            return 'Ta en glasskärva och använd den på fönstret.';
        }
        if (id === 'scene5_harpsund_inne') return 'Svara i telefonen. Använd sedan veven, fönstret och fruktskålen.';
        if (id === 'scene4_gransen') return 'Undersök handbojorna. Hämta fällkniven i ränseln och ge Grym godiset innan du öppnar byxfickan.';
        if (id.startsWith('scene7_') || id === 'scene4_addis') {
            if (!f('addisGreeted')) return 'Bocka djupt för kejsaren.';
            if (!f('addisPhone')) return 'Använd guldtelefonen. Lova att det går på en eftermiddag.';
            if (!f('addisAte')) return 'Prata med kocken och visa vad ni vill ha. Ät sedan i tronsalen.';
            return h('selassie_amulett') ? 'Gå tillbaka in i tronsalen.' : 'Prata med prinsessan i trädgården. Tänk på en sjö hemma i Östergötland.';
        }
        if (id === 'scene4_medelhavet') return 'Använd messmörsmackan på syrgasslangen.';
        if (id === 'scene4_katanga') return !f('katangaBalder') ? 'Använd förarinstruktionen på BALDER och vrid sedan på reglaget.' :
            h('tito_champagne') ? 'Använd bubbelvinsflaskan på mikrofonen.' : 'Knacka på mikrofonen med mässingsnyckeln.';
        if (id.startsWith('scene6_') || id === 'scene4_belgrad') {
            if (!f('belgradForm')) return 'Prata med Dragan vid tankbilen.';
            if (!f('belgradToast')) return 'Ta bilen till festen. Skåla med ett Živeli!';
            if (!f('belgradAte')) return 'Visa Milica mackan i köket. Använd sedan ajvarburken på Conny.';
            if (!f('belgradSigned')) return 'Visa rekvisitionen för marskalken.';
            return f('belgradStamped') ? 'Ge rekvisitionen till Dragan vid tankbilen.' : 'Använd ajvarburken på marskalken. Hans ring kan göra avtryck.';
        }
        return '';
    }

    const Cabin = window.Cabin = {
        compact: false,
        ready: false,
        init() {
            let prefs;
            try { prefs = JSON.parse(localStorage.getItem('drakenx_val') || '{}'); } catch (_) {}
            for (const key of ['voiceEnabled','sfxEnabled','filmFilter']) {
                if (typeof prefs?.[key] === 'boolean') settings[key] = prefs[key];
            }
            const select = $('graphics');
            select.value = Object.hasOwn(modes, prefs?.graphics) ? prefs.graphics : 'full';
            const setMode = () => {
                settings.graphics = select.value;
                put('mode-info', modes[settings.graphics] + ' Tal med AI-röster och enhetens talsyntes.');
            };
            select.onchange = setMode;
            setMode();
            const begin = restore => {
                this.savePrefs();
                Engine.start(restore);
            };
            if (Engine.karinPreview) {
                put('btn-launch-game', 'Prova Karins verkstad');
                document.querySelector('.blurb').textContent = 'Karins verkstad och ett nödläge över Nordsjön. Scenprov med egen sparning.';
            }
            const save = Engine.readSave();
            if (save) {
                const ch = Chapters.of(save.scene);
                $('btn-continue-game').hidden = false;
                put('btn-continue-game', save.flags.spelKlart ? 'Spela epilogen igen' : 'Fortsätt · ' + (ch?.kicker || locationName(save.scene)));
                $('btn-launch-game').className = 'secondary';
                put('btn-launch-game', 'Nytt äventyr');
            }
            $('btn-launch-game').onclick = () => save ? $('confirm').showModal() : begin(false);
            $('restart').onclick = () => { $('confirm').close(); begin(false); };
            $('btn-continue-game').onclick = () => begin(true);
            $('skip-intro').onclick = () => {
                if (gs.currentScene === 'scene0_intro') Engine.loadScene('scene1_boyroom');
            };
            $('dismiss').onclick = () => { $('fallback').hidden = true; };
            $('menu').onclick = () => { Engine.flushSave(); location.reload(); };
            $('open-book').onclick = () => {
                this.updateBook();
                $('hint').open = false;
                $('book').showModal();
                $('book').scrollTop = 0;
            };
            document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
            $('open-things').onclick = () => {
                put('selection', this.sentence());
                drawSpots($('list'), visibleSpots());
                $('explore').showModal();
                $('explore').scrollTop = 0;
            };
            $('speech').onclick = () => VoiceEngine.skip();
            $('btn-toggle-voice').onclick = () => {
                settings.voiceEnabled = !settings.voiceEnabled;
                if (!settings.voiceEnabled) VoiceEngine.muteCurrent();
                this.savePrefs();
            };
            $('btn-toggle-sfx').onclick = () => {
                settings.sfxEnabled = !settings.sfxEnabled;
                AudioEngine.toggleMute(settings.sfxEnabled);
                this.savePrefs();
            };
            $('btn-toggle-fx').onclick = () => { settings.filmFilter = !settings.filmFilter; this.savePrefs(); };
            if (Engine.devMode) {
                $('dev-scene-select').hidden = $('test-info').hidden = false;
                $('dev-scene-select').onchange = e => {
                    $('book').close();
                    Engine.loadScene(e.target.value);
                };
            }
            const onSize = () => {
                this.compact = Renderer.radio || matchMedia('(max-width: 960px), (max-height: 635px)').matches;
                document.body.classList.toggle('compact', this.compact);
                this.sync(true);
            };
            window.addEventListener('resize', onSize);
            this.onSize = onSize;
            this.ready = true;
        },

        savePrefs() {
            try { localStorage.setItem('drakenx_val', JSON.stringify(settings)); } catch (_) {}
            $('cinema-overlay').classList.toggle('cinema-active', settings.filmFilter && settings.graphics !== 'low');
            for (const [id, label, on] of [['voice','Tal',settings.voiceEnabled], ['sfx','Ljud',settings.sfxEnabled], ['fx','Filmfilter',settings.filmFilter]]) {
                const control = $('btn-toggle-' + id);
                control.textContent = label + (on ? ' på' : ' av');
                control.setAttribute('aria-pressed', String(on));
            }
        },
        openGame() {
            document.body.classList.remove('start');
            document.body.classList.toggle('radio', Renderer.radio);
            $('fallback').hidden = !Renderer.radio || settings.graphics === 'radio';
            $('btn-toggle-fx').hidden = Renderer.radio || settings.graphics === 'low';
            this.commandButtons = UI.verbBoxes.map(box => button(box.verb, () => {
                UI.handleMouseClick(box.x + 1, box.y + 1);
                this.sync(true);
            }));
            $('commands').replaceChildren(...this.commandButtons);
            this.onSize();
        },
        error() {
            document.body.classList.add('start');
            $('boot-error').hidden = false;
            $('actions').hidden = true;
        },
        saveStatus(ok) {
            if (!this.ready) return;
            if (ok === null) { put('save-state', 'Sparar …'); return; }
            put('save-state', ok ? (Engine.devMode ? 'Testsparning' : 'Sparat') : 'Kunde inte spara');
            $('save-state').classList.toggle('failed', !ok);
        },
        sceneChanged() {
            if (!this.ready) return;
            const id = gs.currentScene, ch = Chapters.of(id);
            put('chapter', (Engine.devMode ? 'Test · ' : '') + (ch?.kicker || 'Draken X'));
            put('place', locationName(id));
            put('chapter-title', ch?.title || locationName(id));
            $('skip-intro').hidden = id !== 'scene0_intro';
            const [file, i] = id === 'scene4_medelhavet' ? ['soderut', 2] : (chapters[ch?.id] || chapters.villan);
            $('game-frame').classList.toggle('painted', !!Engine.activeSceneObj?.drawPlate);
            const art = $('illustration').style;
            if (Renderer.radio) {
                art.backgroundImage = 'url("assets/' + file + '.webp")';
                // Håll mitten av den valda fjärdedelen i bild även på smala skärmar.
                art.left = i % 2 ? '-100.75%' : '-0.25%';
                art.top = i > 1 ? '-100.75%' : '-0.25%';
                art.backgroundPosition = (i % 2 ? '75%' : '25%') + ' ' + (i > 1 ? '75%' : '25%');
            }
            $('controls').scrollTop = 0;
            $('inventory').open = false;
            this.spotKey = this.bagKey = null;
            this.nextUpdate = 0;
            if ($('explore').open) $('explore').close();
            if ($('book').open) this.updateBook();
        },
        sentence() {
            const a = gs.interaction;
            return a.selectedItem ? 'Använd ' + gs.itemCatalog[a.selectedItem].name + ' med …' : a.currentVerb;
        },
        updateBook() {
            put('book-place', locationName(gs.currentScene));
            put('mission', Objectives.current() || 'Följ berättelsen.');
            const clue = hint();
            $('hint').hidden = !clue;
            put('hint-text', clue);
            $('log').replaceChildren(...Engine.log.slice().reverse().map(line => {
                const p = document.createElement('p'), b = document.createElement('b');
                b.textContent = line.who + (line.clipId ? ' · ' + line.clipId : '') + '  ';
                p.append(b, line.text);
                return p;
            }));
        },
        sync(force = false) {
            if (!this.ready || !this.commandButtons || window.Flyg?.hud) return;
            const now = performance.now();
            if (!force && now < this.nextUpdate) return;
            this.nextUpdate = now + 90;
            const a = gs.interaction, sub = gs.subtitle;
            const options = a.activeDialogueTree?.options;
            const locked = VoiceEngine.blocking || !!Engine.activeSceneObj?._pendingDone;
            const spots = visibleSpots();
            const inScene = spots.size > 0;
            $('open-things').hidden = Renderer.radio || !inScene || a.inDialogue || locked;
            if ($('book').open && this.lastLine !== Engine.log.at(-1)) {
                this.lastLine = Engine.log.at(-1);
                this.updateBook();
            }
            if (!this.compact) return;
            const end = gs.currentScene === 'scene8_epilog' && gs.getFlag('spelKlart') && !sub.active && !VoiceEngine.sequence;
            const goal = end ? 'Slut · Tack för att du spelade Draken X!' : Objectives.current();
            put('objective', goal);
            $('objective').hidden = !goal;
            $('speech').hidden = !sub.active;
            if (sub.active) { put('words', sub.text); put('speaker', sub.speaker); }
            if (this.options !== options) {
                this.options = options;
                $('choices').replaceChildren(...(options || []).map(o => button(o.text, () => {
                    if (a.activeDialogueTree?.options !== options) return;
                    o.onSelect();
                    this.sync(true);
                })));
                if (options) $('controls').scrollTop = 0;
            }
            $('play').hidden = !inScene || a.inDialogue;
            $('controls').classList.toggle('story', $('play').hidden);
            if (!inScene || a.inDialogue) return;
            $('play').inert = locked;
            $('play').classList.toggle('waiting', locked);
            this.commandButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(UI.verbs[i] === a.currentVerb)));
            put('using', a.selectedItem ? this.sentence() : gs.player.isWalking ? 'På väg …' : '');
            const train = gs.currentScene.startsWith('villa_tagbana') && window.MJ?.P;
            put('train', train ? MJ.consists[MJ.active].name + ' · ' + (MJ.signalGo ? 'KÖR' : 'STOPP') +
                ' · ' + (MJ.power === 3 ? '24 V' : 'Trafo ' + MJ.power) + (MJ.relay < 0 ? ' · Back' : '') : '');
            const bagKey = JSON.stringify([gs.inventory, a.selectedItem]);
            if (bagKey !== this.bagKey) {
                this.bagKey = bagKey;
                $('inventory').hidden = !gs.inventory.length;
                put('bag-label', 'Väska · ' + gs.inventory.length);
                $('items').replaceChildren(...gs.inventory.map((id, i) => {
                    const b = button(gs.itemCatalog[id].name, () => {
                        if (gs.inventory[i] !== id) return;
                        UI.invPage = Math.floor(i / 8);
                        const box = UI.invBoxes[i % 8];
                        UI.handleMouseClick(box.x + 1, box.y + 1);
                        $('inventory').open = false;
                        this.sync(true);
                    });
                    b.setAttribute('aria-pressed', String(id === a.selectedItem));
                    return b;
                }));
            }
            if (Renderer.radio) {
                const spotKey = JSON.stringify(Array.from(spots.values(), s => [s.id,s.name]));
                if (spotKey !== this.spotKey) {
                    this.spotKey = spotKey;
                    drawSpots($('things'), spots);
                }
            }
        }
    };
})();
