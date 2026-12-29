const {reset,flush} = require('./runtime.cjs');
const assert = require('node:assert/strict');
const gs = GameState;
const {fly} = require('./flights.cjs');
function check(name, f) {
    reset();
    f();
    console.log('OK',name);
}
function load(s){Engine.loadScene(s);flush();}
function hots(){
    return Renderer.clickableMeshes.filter(m=>{
        for(let o=m;o;o=o.parent) if(o.visible===false) return false;
        return m.userData.isInteractive;
    }).map(x=>x.userData);
}
function click(id,verb='GÅ TILL',item=null,drain=true){
    const hot=hots().find(x=>x.id===id);
    assert(hot,'Okänd '+id+' i '+gs.currentScene+'. Tillgängliga '+hots().map(x=>x.id).join(', '));
    assert(!item || gs.hasItem(item),'Saknar '+item);
    gs.interaction.currentVerb=verb;
    gs.interaction.selectedItem=item;
    assert(!VoiceEngine.blocking,'Dialog blockerar '+id);
    assert(!gs.interaction.inDialogue,'Välj replik före '+id);
    Engine._handleSceneObjectInteraction(hot);
    for(let i=0;i<1000&&gs.player.isWalking;i++) Engine._updatePlayerMovement(1/60);
    assert(!gs.player.isWalking,'Kunde inte gå till '+id);
    if(drain)flush();
}
function choose(s){
    const options=gs.interaction.activeDialogueTree?.options;
    const option=options?.find(x=>x.text.includes(s));
    assert(option,'Replik saknas '+s+' '+JSON.stringify(options));
    option.onSelect();
    flush();
}
function tick(n=300){
    const scene=Engine.activeSceneObj;
    for(let i=0;i<n&&scene===Engine.activeSceneObj;i++) scene.update?.(1/60, i*1000/60);
    flush();
}
function use(id,item){click(id,'ANVÄND',item);}
function take(id){click(id,'PLOCKA UPP');}
function talk(id){click(id,'PRATA MED');}
function look(id){click(id,'TITTA PÅ');}
function at(id){assert.equal(gs.currentScene,id);}
function reload(){
    Engine.flushSave();
    assert(Engine.continueGame());
    flush();
}
check('Alla 49 scener kan initieras',()=>{
    assert.equal(Object.keys(Scenes).length,49);
    for(const id of Object.keys(Scenes)){
        reset();
        assert(Chapters.of(id),id);
        Engine.loadScene(id,true);
        Engine.activeSceneObj.update?.(.016,1000);
    }
});
check('Prolog: fem bilder, osäker haveriorsak, hopp och sparning',()=>{
    for (const radio of [false,true]) {
        Renderer.radio=radio;
        gs.inventory=[];
        Engine.loadScene('scene0_intro');
        const intro=Engine.activeSceneObj;
        assert(intro.cinematic && intro.shot===0);
        assert.equal(Renderer.roomGroup.children.length,0);
        assert.equal(gs.subtitle.text,intro.shots[0].text);
        assert.equal(gs.subtitle.speakerId,'berattare');
        assert(VoiceEngine.skip());
        flush();
        assert.equal(intro.shot,4);
        for (const shot of intro.shots) assert(Engine.log.some(line=>line.text===shot.text));
        at('scene1_boyroom');
        assert.equal(JSON.parse(localStorage.getItem(Engine.SAVE_KEY)).scene,'scene1_boyroom');
        assert(Engine.log.some(l=>l.text.includes('inte klarlagt')));
        assert.equal(gs.getFlag('listenedToRadio'),false);
        assert.deepEqual(gs.inventory,[]);
        assert.equal(intro.current(),false);
        reset();
        Renderer.radio=radio;
        Engine.loadScene('scene0_intro');
        intro.finish();
        flush();
        at('scene1_boyroom');
        assert.equal(intro.current(),false);
        assert.equal(gs.getFlag('listenedToRadio'),false);
    }
});
check('Hemkomsten · avbrott, paus, hopp och sparning med rätt väska',()=>{
    const film=Homecoming;
    load('scene1_boyroom');
    take('flätad_tidningskorg');
    const start=()=>{
        talk('conny_npc');
        gs.interaction.activeDialogueTree.options.find(o=>o.text.includes('fotbollen')).onSelect();
        flush(()=>film.active);
        assert(film.active && gs.subtitle.speakerId==='mamma');
        assert(!gs.getFlag('dadCameHome'));
        assert(!Engine.readSave().flags.talkedGirlsAndFootball);
    };
    start();
    reload();
    assert(!film.active && !gs.getFlag('talkedGirlsAndFootball'));
    start();
    const button=id=>document.getElementById('home-'+id).onclick();
    button('pause');
    flush();
    assert(film.active && film.paused && film.index===0);
    button('pause');
    button('next');
    assert.equal(gs.subtitle.speakerId,'pappa');
    flush(()=>film.index===4);
    assert(film.active && !gs.subtitle.active);
    button('exit');
    film.finish();
    flush();
    assert(!film.active && gs.getFlag('dadCameHome') && gs.getFlag('talkedGirlsAndFootball'));
    assert(!gs.getFlag('listenedToRadio') && !gs.getFlag('receivedClayHeart'));
    assert.equal(Engine.log.filter(l=>l.text.includes('AGA-radion')).length,1);
    reload();
    assert(!film.active && gs.getFlag('dadCameHome'));
    assert.deepEqual(gs.inventory,['skolatlas_1954']);
    talk('conny_npc');
    assert(!gs.interaction.activeDialogueTree.options.some(o=>o.text.includes('fotbollen')));
    choose('Avsluta');
    click('trappa_ner_hall');
    click('to_bottenplan');
    click('door_to_kok');
    assert(Objectives.current().includes('klappgröten'));
    look('koks_klappgrot_skal');
    assert(!gs.getFlag('helpedMomInKitchen'));
    talk('tant_karin_mamma');
    assert(!gs.hasItem('lerhjarta_dagis'));
    use('koks_klappgrot_skal');
    click('tant_karin_mamma','PRATA MED',null,false);
    assert(!gs.getFlag('receivedClayHeart'));
    reload();
    assert(gs.getFlag('helpedMomInKitchen') && !gs.hasItem('lerhjarta_dagis'));
    assert(hots().find(h=>h.id==='koks_klappgrot_skal').name.includes('färdigvispad'));
    assert(Objectives.current().includes('Karin'));
    talk('tant_karin_mamma');
    assert(Engine.log.some(l=>l.text.includes('får inte plats längre')));
    reload();
    talk('tant_karin_mamma');
    assert.deepEqual(gs.inventory,['skolatlas_1954','lerhjarta_dagis']);
    gs.removeItem('lerhjarta_dagis');
    talk('tant_karin_mamma');
    assert(!gs.hasItem('lerhjarta_dagis'));
});
check('Filmvisning från omslaget · två visningar lämnar sparfil och fältbok i fred',()=>{
    load('scene1_boyroom');
    const before=localStorage.getItem(Engine.SAVE_KEY);
    const log=Engine.log.slice();
    gs.settings.voiceEnabled=true;
    Engine.started=false;
    try {
        Homecoming.play();
        for(let i=0;i<2;i++){
            document.getElementById('home-next').onclick();
            flush();
            assert(Homecoming.active && Homecoming.index===-1);
            assert(Engine.log.some(l=>l.text.includes('syster Karin')));
        }
        Homecoming.finish();
        assert(!gs.getFlag('dadCameHome') && gs.settings.voiceEnabled);
        assert.deepEqual(Engine.log,log);
        assert.equal(localStorage.getItem(Engine.SAVE_KEY),before);
    } finally { Engine.started=true; }
});
check('Gångmotorn stannar även vid låg bildfrekvens',()=>{
    gs.webgl.cameraMode='room_25d';
    for (const fps of [10,20,30,60]){
        gs.player.x=500;gs.player.y=600;
        let calls=0;
        Engine.walkToAndExecute(506.9,600,'right',()=>calls++);
        for(let i=0;i<100;i++)Engine._updatePlayerMovement(1/fps);
        assert.equal(calls,1);
        assert.equal(gs.player.x,506.9);
        assert(!gs.player.isWalking);
    }
});
check('Stäng av talet mitt över Nordsjön',()=>{
    gs.settings.voiceEnabled=true;
    Engine.loadScene('scene4_nordsjon');
    assert(gs.subtitle.active);
    gs.settings.voiceEnabled=false;
    VoiceEngine.muteCurrent();
    flush();
    at('scene5_ambassad');
    assert(gs.getFlag('scene4_nordsjonDone'));
});
check('Replik med sen rösthändelse kör avslut endast en gång',()=>{
    gs.settings.voiceEnabled=true;
    global.SpeechSynthesisUtterance=class {};
    let late,calls=0;
    VoiceEngine.synth={getVoices:()=>[],speak:u=>{late=u.onend;},cancel:()=>late()};
    VoiceEngine.speakSequence([{speaker:'lasse',text:'Hallå?'}],()=>calls++);
    VoiceEngine.muteCurrent();
    assert(gs.subtitle.active);
    VoiceEngine.skip();
    late();
    flush();
    assert.equal(calls,1);
    delete global.SpeechSynthesisUtterance;
});
check('Åtskilda väskor, autosparning inom scen och separat testläge',()=>{
    load('scene1_boyroom');
    take('flätad_tidningskorg');
    assert(Engine.readSave().inventory.includes('skolatlas_1954'));
    load('scene5_amalienborg');
    assert.equal(gs.playerSpeakerId,'prinsessen');
    assert(!gs.hasItem('skolatlas_1954'));
    gs.addItem('hundkex');
    flush();
    reload();
    assert(gs.hasItem('hundkex'));
    load('scene5_harpsund');
    assert(!gs.hasItem('hundkex'));
    load('scene5_amalienborg');
    assert(gs.hasItem('hundkex'));
    load('scene4_belgrad');
    assert.deepEqual(gs.inventory,['skolatlas_1954']);
    Engine.devMode=true;
    load('scene4_katanga');
    assert(gs.hasItem('tito_champagne'));
    Engine.devMode=false;
    reload();
    at('scene4_belgrad');
    assert.deepEqual(gs.inventory,['skolatlas_1954']);
});
check('Sen timer och trasig lokal sparning stör inte nästa scen',()=>{
    load('scene1_boyroom');
    let called=false;
    Engine.after(2500,()=>called=true);
    load('scene1_villa');
    assert(!called);
    localStorage.db[Engine.SAVE_KEY]='{';
    assert.equal(Engine.readSave(),null);
    const set = localStorage.setItem;
    localStorage.setItem=()=>{throw Error('kvot');};
    try {
        gs.addItem('skogaholms_messmor');
        flush();
        assert(Engine.dirty);
    } finally {localStorage.setItem=set;}
    assert(Engine.flushSave());
    assert(Engine.readSave().inventory.includes('skogaholms_messmor'));
});
check('Avbrott efter lagning och äldre sparfil',()=>{
    gs.addItem('skogaholms_messmor');
    load('scene4_medelhavet');
    click('cockpit_hose','ANVÄND','skogaholms_messmor',false);
    assert(gs.getFlag('medelhavetSolved'));
    assert(!Engine.flushSave());
    assert(!Engine.readSave().flags.medelhavetSolved);
    VoiceEngine.muteCurrent();
    flush();
    at('scene4_addis');
    localStorage.db={drakenx_spar_v1:JSON.stringify({scene:'scene4_medelhavet',inventory:gs.inventory,flags:gs.flags})};
    reload();
    at('scene4_addis');
});
check('Skolväskan före radion och felaktig markering från äldre sparfil',()=>{
    localStorage.db={drakenx_spar_v1:JSON.stringify({scene:'scene1_boyroom',inventory:['skolatlas_1954'],flags:{openedSchoolBag:true}})};
    reload();
    assert(!gs.getFlag('openedSchoolBag'));
    click('svart_sängväska','ÖPPNA');
    assert(gs.getFlag('openedSchoolBag') && !gs.getFlag('drankNerveBeer'));
    reload();
    click('svart_sängväska','ÖPPNA');
    assert.deepEqual(gs.inventory,['skolatlas_1954','betyg_engelska','pilsner_tom']);
    gs.setFlag('listenedToRadio');
    click('svart_sängväska','ÖPPNA');
    assert(gs.getFlag('needsBathroom'));
});
function villa(extras=false){
    load('scene0_intro');
    at('scene1_boyroom');
    assert(Objectives.current().includes('fotboll'));
    talk('conny_npc');
    choose('fotbollen');
    assert(!Homecoming.active && gs.getFlag('dadCameHome'));
    assert(!gs.getFlag('listenedToRadio') && !gs.hasItem('lerhjarta_dagis'));
    assert(Engine.log.some(l=>l.text.includes('Jag älskar dig också')));
    assert(Engine.log.some(l=>l.text.includes('ritbord i pannrummet')));
    take('flätad_tidningskorg');
    assert(!gs.getFlag('openedSchoolBag'));
    click('trappa_ner_hall');
    click('to_bottenplan');
    click('ytterdorr','ÖPPNA');
    at('scene1_villa');
    assert(Objectives.current().includes('AGA-radion'));
    talk('conny_npc');
    assert(!gs.interaction.inDialogue && !gs.getFlag('connyAgreedToFly'));
    assert(Engine.log.at(-1).text.includes('AGA-radion'));
    use('aga_radio');
    assert(gs.getFlag('listenedToRadio'));
    take('messingbricka_obj');
    assert(!gs.hasItem('messing_nyckel'));
    take('skogaholms_obj');
    use('vackarklocka','skogaholms_messmor');
    take('messingbricka_obj');
    assert(gs.hasItem('messing_nyckel'));
    click('door_to_ovre_plan');
    if(extras){
        click('to_pojkrum');
        click('svart_sängväska','ÖPPNA');
        assert(gs.getFlag('openedSchoolBag') && gs.getFlag('needsBathroom'));
        click('trappa_ner_hall');
        click('to_bad_uppe');
        at('villa_bad_uppe');
        click('to_ovre_hall');
        assert(!gs.getFlag('needsBathroom'));
        reload();
        click('to_bad_uppe');
        look('handfat_treo_spår');
        assert(gs.getFlag('bathroomClueFound'));
        click('to_ovre_hall');
        take('antikt_sybord_fack');
    }
    click('to_mitt_sovrum');
    look('facit_skrivmaskin');
    click('to_ovre_hall');
    click('to_tvrum');
    take('klotfatolj_ballchair');
    click('to_ovre_hall');
    click('to_bottenplan');
    click('door_to_matsal');
    click('cado_barskap','ÖPPNA');
    click('to_hall');
    if(extras){
        click('door_to_kok');
        use('koks_klappgrot_skal');
        talk('tant_karin_mamma');
        assert(gs.hasItem('lerhjarta_dagis'));
        click('to_hall');
    }
    talk('conny_npc');
    choose('Du ska flyga');
    use('bakelittelefon');
    assert(gs.getFlag('calledBulten'));
    click('kallardorr');
    if(extras){
        click('to_morkrum');
        use('morkrum_forstoringsapparat','bulten_negativ');
        assert(gs.hasItem('bulten_skamfoto'));
        click('to_kallare_hall');
    }
    click('to_tagbana');
    use('mj_semafor');
    use('marklin_transformator');
    tick(25);
    const before=MJ.snapshot();
    Engine.saveGame();
    MJ.P=null;
    reload();
    assert.deepEqual(MJ.snapshot(),before);
    use('marklin_transformator');
    use('marklin_transformator');
    tick();
    assert(gs.getFlag('pannrumOpen'));
    click('to_kallare_hall');
    click('to_tvatt');
    take('sfi_parm');
    click('to_kallare_hall');
    click('to_bottenplan');
    click('ytterdorr');
    at('scene2_gate');
    assert(gs.hasItem('sfi_j35x'));
}
function belgrade(bottle){
    at('scene4_belgrad');
    talk('dragan_npc');
    assert(gs.hasItem('rekvisition'));
    click('bil');
    talk('tito_npc');
    choose('Živeli');
    click('kok_dorr');
    talk('milica_npc');
    use('milica_npc','skogaholms_messmor');
    click('kok_ut');
    use('conny_npc','ajvar_burk');
    if(bottle) take('ishink');
    use('tito_npc','rekvisition');
    use('tito_npc','ajvar_burk');
    click('till_bilen');
    use('dragan_npc','rekvisition');
    at('scene4_medelhavet');
    assert(!gs.hasItem('rekvisition'));
    assert.equal(gs.hasItem('tito_champagne'),bottle);
    use('cockpit_hose','skogaholms_messmor');
    at('scene4_addis');
}
check('Belgrad med flaskan, Medelhavet och mikrofonen',()=>{
    gs.addItem('skogaholms_messmor');
    gs.addItem('sfi_j35x');
    load('scene4_belgrad');
    belgrade(true);
    load('scene4_katanga');
    use('cockpit_balder','sfi_j35x');
    use('cockpit_balder');
    use('cockpit_mic','tito_champagne');
    assert(gs.interaction.inDialogue);
});
check('Prolog till grinden med tågomladdning',villa);
for (const radio of [true,false]) check('Prolog till epilog · ' + (radio ? 'radio och nyckel' : 'flygsimulering och bubbelvin'),()=>{
    Renderer.radio=radio;
    villa(!radio);
    look('rondell_lykta');
    assert.equal(Engine.log.at(-1).text.includes('flaskan'),!radio);
    if (radio) talk('conny_npc');
    else use('rondell_lykta','pilsner_tom');
    assert(gs.getFlag('bultenTriggered'));
    tick(500);
    look('ventilationsschakt');
    click('vagvisare_centrum');
    if(radio) take('centrum_telefon');
    take('centrum_tidningsbunt');
    click('centrum_exit_shell');
    if(radio){
        use('shell_flipper','tiooring');
        choose('Saturnus');
        assert(gs.hasItem('tiooring'));
        use('shell_flipper','tiooring');
        choose('Månrampen');
        choose('Saturnus');
        choose('Raketen');
    }
    click('shell_verkstad_dorr');
    if(radio) talk('verkstad_bulten');
    else use('verkstad_bulten','bulten_skamfoto');
    assert(gs.hasItem('kofot'));
    assert.equal(!!gs.getFlag('kofotByPhoto'),!radio);
    click('verkstad_exit');
    click('shell_exit_gate');
    use('nattvakt_evert','tidningsbunt');
    choose('Motala');
    use('ventilationsschakt','kofot');
    at('scene3_hangar');
    take('hangar_tools');
    use('hangar_panel');
    use('hangar_fuel');
    reload();
    use('hangar_hide');
    look('hangar_schematics');
    use('hangar_balder_dial');
    use('hangar_breaker');
    use('hangar_balder_dial');
    use('hangar_cockpit');
    use('hangar_huvudstrom');
    use('hangar_sakring','skogaholms_messmor');
    use('hangar_huvudstrom');
    use('hangar_cockpit');
    at('scene5_flyg_kobenhavn');
    if (radio) choose('hamnen');
    else fly('scene5_flyg_kobenhavn','scene5_amalienborg');
    at('scene5_amalienborg');
    for(const id of ['pelargoner','piano','brev','klocka','kexburk','hund']) use(id);
    tick();
    talk('mortensen');
    choose('sopborste');
    take('kexburk');
    reload();
    use('hund_gomd','hundkex');
    take('skarvor');
    use('fonster','glasskarva');
    at('scene5_harpsund');
    for(const id of ['eka','applen','pipa','dagbok','dorr','telefon','vev']) use(id);
    reload();
    use('fonster');
    use('skal');
    at('scene5_ambassad');
    for(const id of ['gramofon','blommor','tidning','praliner']) use(id);
    at('scene5_flyg_bryssel');
    if (radio) {
        choose('hela efternamnet');
        choose('Skriv DAG');
    } else fly('scene5_flyg_bryssel','scene5_brysselkvall');
    at('scene5_brysselkvall');
    use('violinist');
    use('vaffla');
    reload();
    choose('inte reklam');
    reload();
    choose('Vänta på');
    at('scene5_ovala');
    for(const id of ['gungstol','parm','glob','kokos']) use(id);
    tick();
    use('manschett');
    take('laskblock');
    reload();
    use('sekr','laskpapper');
    take('humidor');
    use('tandare','cigarr');
    use('pilotradio');
    use('ovala_telefon');
    assert.equal(gs.hasItem('pilsner_tom'),!radio);
    assert.equal(gs.hasItem('betyg_engelska'),!radio);
    belgrade(!radio);
    talk('kejsare_npc');
    choose('Bocka');
    use('guldtelefon');
    choose('Lova');
    click('dorr_kok');
    talk('kock_npc');
    choose('Rita en potatis');
    choose('Vifta');
    click('kok_ut');
    use('bord');
    click('dorr_tradgard');
    if(radio){
        talk('prinsessa_npc');
        choose('Roxen');
    } else {
        use('prinsessa_npc','lerhjarta_dagis');
        assert(gs.getFlag('gaveClayHeart') && !gs.hasItem('lerhjarta_dagis'));
    }
    click('in_igen');
    at('scene4_flyg_katanga');
    if (radio) {
        choose('Följ floden');
        choose('kobran');
        choose('knappen');
    } else fly('scene4_flyg_katanga','scene4_katanga');
    at('scene4_katanga');
    assert(gs.getFlag('ravinenKlar') && gs.getFlag('robotenKlar'));
    assert.equal(gs.hasItem('tito_champagne'),!radio);
    use('cockpit_balder');
    use('cockpit_mic',radio ? 'messing_nyckel' : 'tito_champagne');
    choose('ufo');
    at('scene4_gransen');
    use('handbojor');
    take('ransel');
    reload();
    use('grym_npc','bridgeblandning');
    use('byxficka','fallkniv');
    use('handbojor','yale_nyckel');
    use('legosoldater');
    at('scene8_epilog');
    assert(gs.getFlag('spelKlart'));
    assert(Engine.readSave().flags.spelKlart);
    assert(gs.hasItem('messing_nyckel') && gs.hasItem('selassie_amulett'));
    assert(!gs.hasItem('yale_nyckel') && !gs.hasItem('hundkex'));
});
