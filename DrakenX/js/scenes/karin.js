/** Karins Maskinservice och återkomsten av samma fel över Nordsjön.
 * Närbilder i spelbildens koordinater. Samma interaktion i alla tre spelsätt. */
(() => {
    'use strict';
    const gs = GameState;
    const flag = key => gs.getFlag(key);
    const preview = () => Engine.karinPreview;
    const cordReady = () => gs.hasItem('telefonsladd') || flag('calledBulten');
    const noop = () => {};
    const pictures = {};
    function picture(name) {
        if (!pictures[name]) {
            const img = document.createElement('img');
            img.src = 'assets/' + name + '.webp';
            pictures[name] = img;
        }
        return pictures[name];
    }

    // De större rektanglarna är klickytor. Skyltarnas mittpunkt kan ligga lite
    // vid sidan av så att själva föremålet förblir synligt.
    function plate(def) {
        Engine.registerScene(def.id, {
            init() {
                Renderer.clearScene(0x102124, 0);
                gs.webgl.cameraMode = 'closeup';
                this.ctx = SceneKit.makeCtx();
                this.points = def.spots.map(([id, name, label, x, y, w, h, tx, ty]) => {
                    const target = new THREE.Object3D();
                    Renderer.registerInteractive(target, { id, name });
                    return { data: target.userData, label, x, y, w, h, tx, ty };
                });
                def.images.forEach(picture);
            },
            onEnter() { def.enter(this.ctx); },
            onInteract(id, verb, item) {
                if (item) {
                    this.ctx.say('lasse', def.id === 'villa_verkstad'
                        ? 'Det är nog bäst att jag håller mina saker borta från kundernas.'
                        : 'Jag behöver ha händerna fria!');
                } else def.act(this.ctx, id, verb);
                return true;
            },
            pickAt(x, y) {
                return this.points.find(p => x >= p.x && x <= p.x+p.w && y >= p.y && y <= p.y+p.h)?.data || null;
            },
            drawPlate(g) {
                g.save();
                const img = picture(def.images[flag('pumpSafe') && def.images.length > 1 ? 1 : 0]);
                const ready = img.complete && img.naturalWidth;
                g.fillStyle = '#0b2125';
                g.fillRect(0,0,1280,760);
                if (ready) g.drawImage(img, 0, 0, 1280, 760);
                const compact = window.Cabin?.compact;
                const speaking = gs.subtitle.active || VoiceEngine.blocking;
                if ((!speaking && !gs.interaction.inDialogue) || !ready) {
                    for (const p of this.points) {
                        const focus = gs.interaction.hoveredObject?.id === p.data.id;
                        badge(g, p.label, p.tx, p.ty, focus, compact);
                    }
                }
                def.display?.(g, speaking);
                g.restore();
            }
        });
    }

    function badge(g, text, x, y, focus, compact) {
        g.save();
        const size = compact ? 31 : 21;
        g.font = 'bold ' + size + 'px Georgia, serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        const w = g.measureText(text).width + 34, h = size + 22;
        g.fillStyle = focus ? '#ffdb91' : 'rgba(9,27,29,.89)';
        g.strokeStyle = focus ? '#fff1be' : '#deb876';
        g.lineWidth = 2;
        g.beginPath();
        if (g.roundRect) g.roundRect(x-w/2,y-h/2,w,h,7);
        else g.rect(x-w/2,y-h/2,w,h);
        g.fill(); g.stroke();
        g.fillStyle = focus ? '#102a29' : '#fff1cd';
        g.fillText(text,x,y+1);
        g.restore();
    }

    // Modell av visarinstrumentet. Samma information finns i replikerna och
    // de skrivna mätresultaten, även om man hoppar över själva mätningen.
    let reading;
    function showMeter(g) {
        const elapsed = reading ? performance.now() - reading.start : Infinity;
        const live = elapsed < 2450;
        if (!live && !gs.interaction.inDialogue) return;
        const drop = live && !reading.black
            ? Math.max(0, Math.min(1, (elapsed-400)/180, (1620-elapsed)/200)) : 0;
        g.save();
        g.translate(640, 476);
        g.fillStyle = '#281d16';
        g.strokeStyle = '#daa962';
        g.lineWidth = 4;
        g.fillRect(-191,-182,382,224);
        g.strokeRect(-191,-182,382,224);
        g.fillStyle = '#f6e1b5';
        g.fillRect(-176,-167,352,161);
        g.font = 'bold 22px monospace';
        g.textAlign = 'center';
        g.fillStyle = '#38291b';
        g.fillText('0',-129,-62);
        g.fillText('1',129,-62);
        for (let i=0; i<=24; i++) {
            g.save();
            g.rotate(-.97 + i*.08);
            g.fillStyle = i<4 ? '#9a3924' : '#5a4730';
            g.fillRect(-1.5,-151,3,i%4 ? 9 : 19);
            g.restore();
        }
        g.save();
        g.rotate(live ? .92 - 1.84*drop : 0);
        g.strokeStyle = '#a12716';
        g.beginPath(); g.moveTo(0,0); g.lineTo(0,-136); g.stroke();
        g.restore();
        g.fillStyle = '#f6e1b5';
        g.fillText(live ? (reading.black ? 'SVART' : 'VIT') : 'KARINS MASKINSERVICE', 0,25);
        g.restore();
        const state = (key, result) => flag(key) ? result : 'ej provad';
        badge(g, 'VIT  ·  ' + state('whiteTest','glapp'), 420, 619, false, true);
        badge(g, 'SVART  ·  ' + state('blackTest','stadig'), 840, 619, false, true);
    }

    function inspectCleaner(c) {
        if (c.flag('vacuumTag')) {
            c.say('conny', 'Nummer sjutton. Över tröskeln sträcks sladden. Då stannar den.');
            return;
        }
        c.set('vacuumTag');
        c.seq([
            ['lasse', 'Den gröna är ju alldeles isärplockad. Här hänger en lapp. Sjutton. ”Stannar i dörren.”'],
            ['conny', 'Fru Lind tog med sig själva tröskeln hit också. Morsan hade sagt att hon ville se precis hur det gick till.']
        ], noop);
    }

    function readBook(c) {
        if (c.flag('serviceBook')) {
            c.say('lasse', 'Här står det. ”Nummer sjutton. Glapp vid fästet när sladden sträcks. Prova alltid i rörelse.”');
            return;
        }
        c.set('serviceBook');
        c.seq([
            ['lasse', 'Karins Maskinservice, Linköping. Sjutton. Fru Lind, dammsugare. Kunden tror att motorn är slut.'],
            ['conny', 'Läs vad morsan skrev under.'],
            ['lasse', '”Motorn frisk. Glapp vid fästet när sladden sträcks. Två kronor för arbetet. Tröskeln återlämnad.”'],
            ['conny', 'Hon frågar alltid samma sak. ”Vad gjorde du precis när den stannade?”']
        ], noop);
    }

    function takeCord(c, black) {
        if (!c.flag(black ? 'blackTest' : 'whiteTest')) {
            c.say('conny', 'Ska du chansa? Båda ger ju utslag när dom ligger still. Prova när dom rör sig.');
            return;
        }
        if (!black) {
            c.say('lasse', 'Nej, det var ju den som tappade kontakten. Då får vi bara samma elände igen.');
            return;
        }
        c.give('telefonsladd');
        c.set('testedWithKarin');
        c.seq([
            ['lasse', 'Den svarta håller. Jag tar den till telefonen i hallen.'],
            ['conny', 'Skriv upp den först.'],
            ['lasse', 'Måste du betala din egen mamma?'],
            ['conny', 'Nä. Men hon ska ju veta vad hon har i lager.']
        ], () => {
            if (preview()) previewJump(c);
        });
    }

    function previewJump(c) {
        c.choose([
            ['Scenprov · Hoppa fram till flygningen över Nordsjön', () => {
                c.take('telefonsladd');
                c.seq([['berattare', 'Med en ny sladd fick de tag i Bulten. Nästa gång det glappade hade pojkarna Nordsjön under sig.']],
                    () => c.go('scene4_glapp'));
            }],
            ['Stanna en stund i verkstaden', noop]
        ]);
    }

    function bench(c) {
        if (cordReady()) {
            if (preview() && c.has('telefonsladd')) previewJump(c);
            else c.say('conny', 'Klart här. Den vita får ligga kvar till morsan.');
            return;
        }
        if (!c.flag('serviceBook') || !c.flag('vacuumTag')) {
            c.seq([
                ['lasse', 'Två reservsladdar till telefonen. En vit och en svart. På mätaren ser båda hela ut.'],
                ['conny', c.flag('serviceBook') ? 'Titta på lappen på den gröna dammsugarn. Vad var det som hände hemma hos fru Lind?'
                    : 'Morsan har skrivit ”Se jobb sjutton” på lådan. Kolla i kundboken.']
            ], noop);
            return;
        }
        function test(black) {
            reading = { black, start: performance.now() };
            c.set(black ? 'blackTest' : 'whiteTest');
            c.sfx('ui_click');
            c.seq([black
                ? ['lasse', 'Jag rör den svarta fram och tillbaka. Nålen står kvar hela tiden.']
                : ['lasse', 'Jag böjer den vita vid fästet… Där! Nålen föll till noll. Och så upp igen.']], controls);
        }
        function controls() {
            const white = c.flag('whiteTest'), black = c.flag('blackTest');
            const choices = [
                [white ? 'Prova den vita igen · glapp' : 'Rör den vita sladden vid fästet', () => test(false)],
                [black ? 'Prova den svarta igen · stadig' : 'Rör den svarta sladden vid fästet', () => test(true)]
            ];
            if (white || black) choices.push(['Välj sladd till telefonen', () => c.choose([
                ['Ta den vita', () => takeCord(c, false)],
                ['Ta den svarta', () => takeCord(c, true)],
                ['Tillbaka till mätaren', controls]
            ])]);
            choices.push(['Lämna arbetsbänken', () => { reading = null; }]);
            c.choose(choices);
        }
        controls();
    }

    plate({
        id: 'villa_verkstad', images: ['verkstad'],
        spots: [
            ['karin_book', 'Karins kundbok', 'Kundbok', 913,521,367,184,1100,646],
            ['karin_vacuum', 'Dammsugarna med kundlappar', 'Dammsugare', 0,211,375,392,185,305],
            ['karin_bench', 'Provbänken med mätare och sladdar', 'Provbänk', 380,299,374,284,578,553],
            ['karin_iron', 'Lödkolven i sitt ställ', 'Lödkolv', 754,310,248,207,854,487],
            ['karin_mixers', 'Köksassistenterna på hyllan', 'Assistenter', 1002,72,278,420,1134,277],
            ['karin_stool', 'Connys pall', 'Pallen', 426,589,332,135,579,672],
            ['to_kallare_hall', 'Tillbaka till gillestugan', '‹ Gillestugan', 0,607,354,111,170,666]
        ],
        enter(c) {
            reading = null;
            if (c.flag('sawWorkshop')) return;
            c.set('sawWorkshop');
            const lines = [
                ['lasse', 'Vänta lite. Hette det inte förrådet här?'],
                ['conny', 'Jo, innan morsan starta eget. Hon lagar hushållsmaskiner. Nu får farsan ha vinterdäcken under trappan.'],
                ['lasse', 'Har hon lagat alla dom här?'],
                ['conny', 'Dom till höger är klara. Dom till vänster ska hon göra färdigt i morgon. Och den lilla pallen där… den är min.']
            ];
            if (!c.flag('phoneCrackle') && !c.flag('calledBulten'))
                lines.push(['conny', 'Just det, telefonen i hallen glappar. Hon bad mig prova två reservsladdar åt oss.']);
            c.seq(lines, noop);
        },
        act(c, id) {
            switch (id) {
                case 'to_kallare_hall': c.go('villa_kallare_hall'); break;
                case 'karin_vacuum': inspectCleaner(c); break;
                case 'karin_book': readBook(c); break;
                case 'karin_bench': bench(c); break;
                case 'karin_iron': c.say('conny', 'Lödkolven är kall. Ser du brännmärket i bänken? Det var första gången jag fick låna den.'); break;
                case 'karin_stool':
                    c.seq([
                        ['lasse', 'Varför står det ”verkmästarn” under pallen?'],
                        ['conny', 'Det skrev morsan när jag var sju. Jag höll ficklampan åt henne.'],
                        ['lasse', 'Och nu då?'],
                        ['conny', 'Nu håller hon den åt mig.']
                    ], noop);
                    break;
                case 'karin_mixers':
                    c.seq([
                        ['lasse', 'Tre köksassistenter. Hur håller hon reda på vilken som är vems?'],
                        ['conny', 'Nummer på lappen, namn i boken. Den gula är bagarns. Han betalar i pengar. Bullarna är till mig.']
                    ], noop);
            }
        },
        display(g) {
            if (!cordReady()) showMeter(g);
        }
    });

    function closeFlight(c) {
        if (!preview()) { c.go('scene5_ambassad'); return; }
        c.choose([
            ['Scenprovet är slut · Spela om från verkstaden', () => {
                for (const key of ['sawWorkshop','serviceBook','vacuumTag','blackTest','whiteTest','testedWithKarin',
                    'pumpGauge','pumpAdvice','pumpSlip','pumpSafe']) c.set(key, false);
                c.go('villa_verkstad');
            }],
            ['Fortsätt till Bryssel i testläget', () => c.go('scene5_ambassad')]
        ]);
    }

    function secure(c) {
        c.seq([['lasse', 'Jag har spaken!']], () => {
            c.sfx('ui_click');
            c.set('pumpSafe');
            flyLevel(c);
        });
    }

    function flyLevel(c) {
        c.seq([
            ['conny', 'Där satt ringen. Nu får du släppa, Lasse. Försiktigt.'],
            ['lasse', 'Trycket är tillbaka. Vi stiger, Conny. Vi stiger!'],
            ['conny', 'Håll ögonen på nålen ett tag till. Även när det skakar.'],
            ['lasse', '… Den står kvar.'],
            ['lasse', 'Vet du vad? När vi kommer hem ska jag tala om för din mamma att hon räddade livet på oss.'],
            ['conny', 'Gör för all del inte det.'],
            ['lasse', 'Varför då?'],
            ['conny', 'Då måste vi ju tala om var vi har varit.']
        ], () => closeFlight(c));
    }

    function plug(c) {
        if (!c.flag('pumpGauge')) {
            c.say('lasse', 'En lös kontakt! Men vad går den till? Jag måste få syn på vilken mätare som faller.');
            return;
        }
        const options = [
            ['Tryck dit kontakten och släpp', () => {
                c.set('pumpSlip');
                c.seq([
                    ['lasse', 'Grönt! Nu går den!'],
                    ['conny', '… Och där kom nästa luftgrop. Rött igen. Varför lossnar den?']
                ], noop);
            }],
            ['Håll fast kontakten med handen', () => c.seq([
                ['lasse', 'Jag kan hålla så här.'],
                ['conny', 'Ända till Afrika? Lasse, vi måste få den att sitta av sig själv.']
            ], noop)]
        ];
        if (c.flag('pumpAdvice')) options.push(['Ta spaken så Conny kan låsa fast kontakten med ringen', () => secure(c)]);
        options.push(['Titta upp från luckan', noop]);
        c.choose(options);
    }

    plate({
        id: 'scene4_glapp', images: ['nordsjon', 'planflykt'],
        spots: [
            ['pump_gauges','Mätarna på instrumentbrädan','Mätare',224,428,567,282,484,619],
            ['pump_conny','Conny vid spaken','Conny',335,62,436,360,529,299],
            ['pump_plug','Kontakten i den öppna luckan','Kontakt',795,337,485,373,1065,633],
            ['pump_sea','Havet under vingen','Nordsjön',0,97,320,323,152,225]
        ],
        enter(c) {
            if (c.flag('pumpSafe')) { closeFlight(c); return; }
            if (c.flag('pumpGauge')) {
                c.say('conny', 'Pumpen igen. Varje gång det skakar tappar vi trycket!');
                return;
            }
            c.seq([
                ['berattare', 'En luftgrop. En smäll vid Lasses högra knä. Motorljudet sjönk till en viskning.'],
                ['lasse', 'Conny? Jag ser vågorna.'],
                ['conny', 'Jag vet. Läs av mätarna åt mig. Fort!']
            ], noop);
        },
        act(c, id) {
            if (c.flag('pumpSafe')) { closeFlight(c); return; }
            switch (id) {
                case 'pump_sea': c.say('lasse', 'Jag kan se skummet på vågtopparna. Vi kommer alldeles för nära.'); break;
                case 'pump_gauges':
                    c.set('pumpGauge');
                    c.seq([
                        ['lasse', 'Bränsle kvar i tanken. Men trycket från matarpumpen föll precis när vi skakade till.'],
                        ['conny', 'Vad gjorde vi precis när den stannade…'],
                        ['lasse', 'Vad sa du?']
                    ], noop);
                    break;
                case 'pump_conny':
                    if (!c.flag('pumpGauge')) { c.say('conny', 'Jag håller i spaken. Du måste läsa av mätarna!'); break; }
                    c.set('pumpAdvice');
                    c.seq([
                        ['conny', c.flag('testedWithKarin') ? 'Fru Linds dammsugare.' : 'Morsan har en verkstad hemma. Jag brukar sitta bredvid när hon letar glapp.'],
                        ['lasse', 'Va?'],
                        ['conny', c.flag('testedWithKarin') ? 'Tröskeln, Lasse! Den stanna bara när det ryckte i sladden. Precis som nu.' : 'Det kan se helt ut tills det rycker i sladden. Det är därför hon provar i rörelse.'],
                        ['lasse', 'Här är en lös kontakt. Det sitter en räfflad ring på den.'],
                        ['conny', 'En låsring! Ta över spaken ett ögonblick. Jag når den om jag vrider mig.']
                    ], noop);
                    break;
                case 'pump_plug': plug(c); break;
            }
        },
        display(g, speaking) {
            if (!speaking && !gs.interaction.inDialogue && flag('pumpGauge') && !flag('pumpSafe'))
                badge(g, 'PUMP  ·  LÅGT TRYCK', 1035, 245, true, true);
        }
    });
})();
