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
check('Alla 51 scener kan initieras',()=>{
    assert.equal(Object.keys(Scenes).length,51);
    for(const id of Object.keys(Scenes)){
        reset();
        assert(Chapters.of(id),id);
        Engine.loadScene(id,true);
        Engine.activeSceneObj.update?.(.016,1000);
    }
});
check('Villan är möblerad · jaktrum, musikrum, flyttade möbler och orörda pussel',()=>{
    const errors=[], original=console.error, ids=()=>hots().map(x=>x.id), said=s=>Engine.log.some(l=>l.text.includes(s));
    console.error=(...a)=>errors.push(a.join(' '));
    try {
        // Pusselsakerna står kvar, och varje rum har fått sina nya saker.
        const rooms={
            scene1_villa:['bakelittelefon','aga_radio','hall_hatthylla'],
            villa_gastrum:['foraldrar_nattduksbord','sovrum_garderob','toalettbord_karin','brollopsfoto'],
            villa_kok:['tant_karin_mamma','koks_klappgrot_skal','kok_kylskap','kok_bonad','kok_blastall'],
            villa_matsal:['cado_barskap','gron_soffgrupp','matsal_bord','golvur_mora'],
            villa_ovre_hall:['antikt_sybord_fack','rutig_lasfatolj','hall_familjefoton'],
            villa_bad_uppe:['handfat_treo_spår','bad_badrockar','bad_vag'],
            villa_tvrum:['klotfatolj_ballchair','tjock_tv_1961','piano_musikrum','dragspel','tramporgel'],
            villa_mitt_sovrum:['facit_skrivmaskin','rod_vagghylla_ivar_lo','jakt_gevar','jakt_alg','jakt_tjader','cognac_laderfatolj'],
            scene1_boyroom:['golv_grammofon','svensk_luta','pojkrum_modellplan','bordshockey'],
            villa_krypin:['krypin_hobbybank','krypin_teleskop','krypin_koffert'],
            villa_kallare_hall:['to_verkstad','gillestuga_dart','kund_apparater'],
            villa_morkrum:['morkrum_forstoringsapparat','morkrum_tvattlina'],
            villa_tvatt_pannrum:['kallare_kassaskap','konstruktorens_ritbord','teak_chefsskrivbord','pannrum_panna','pannrum_tvatt'],
            villa_tagbana:['marklin_transformator','lokstall_vandskiva']
        };
        for(const [room,list] of Object.entries(rooms)){
            reset(); Engine.loadScene(room,true);
            for(const id of list) assert(ids().includes(id),id+' saknas i '+room);
            assert.equal(Renderer.camera.near,.6,'Närplanet i '+room);
        }
        // De flyttade möblerna finns bara på sin nya plats.
        reset(); Engine.loadScene('villa_tvrum',true);
        assert(!ids().includes('cognac_laderfatolj') && !ids().includes('rutig_lasfatolj'));
        Engine.loadScene('villa_matsal',true);
        assert(!ids().includes('teak_chefsskrivbord'));
        // Nästa scen utanför villan får tillbaka motorns vanliga närplan.
        Engine.loadScene('scene2_gate',true);
        assert.equal(Renderer.camera.near,.1);
        assert.deepEqual(errors,[]);
    } finally { console.error=original; }

    // Bössorna får man titta på men inte röra. Conny blir kortare för varje försök.
    reset(); load('villa_mitt_sovrum');
    look('jakt_gevar'); assert(said('unionsupplösningen'));
    take('jakt_gevar'); assert(said('Bössorna rör man ente'));
    use('jakt_gevar'); assert(said('Händerna i fickorna'));
    click('jakt_gevar','ÖPPNA'); assert.equal(Engine.log.at(-1).text,'Nä.');
    assert(!gs.inventory.length);
    look('cognac_laderfatolj'); assert(said('under älgen'));
    look('facit_skrivmaskin'); assert(gs.getFlag('readFacitClue'));

    // Musikrummet, kylskåpet och skrivbordet i källaren svarar på rätt verb.
    reset(); load('villa_tvrum');
    use('piano_musikrum'); assert(said('Gubben Noak'));
    look('tramporgel'); assert(said('psalmbok'));
    load('villa_kok');
    look('kok_kylskap'); assert(!said('förgasare i en glasskål'));
    click('kok_kylskap','ÖPPNA'); assert(said('förgasare i en glasskål'));
    gs.setFlag('pannrumOpen',true); load('villa_tvatt_pannrum');
    look('teak_chefsskrivbord'); assert(said('under almanackan'));
});
check('Connys orderblock · korvlådan, projektorn, kejsarens dammsugare och posten i epilogen',()=>{
    const lines=[], keep=Engine.rememberLine, said=s=>lines.some(t=>t.includes(s));
    Engine.rememberLine=function(who,text,clip){lines.push(text);return keep.call(this,who,text,clip);};
    try {
        // Fru Linds dammsugare var nummer sjutton. Första kunden under resan blir nummer arton.
        load('scene2_centrum');
        click('centrum_korvvagn','PRATA MED'); choose('susar i korvlåda');
        assert(said('Nummer arton')); assert.equal(Maskinservice.nummer(gs,'korvolle'),'arton');
        click('centrum_korvvagn','PRATA MED');
        assert(!gs.interaction.activeDialogueTree.options.some(o=>o.text.includes('korvlåda')),'Olle ska bara skrivas upp en gång');
        choose('ingenting ha');

        // Belgrad: först skålar man, sen säljer man.
        gs.setFlag('terrassIntro',true); load('scene6_terrass');
        look('projektor'); assert(said('surrar ojämnt'));
        use('projektor'); assert(said('Först skålar man. Sen säljer man.')); assert(!Maskinservice.har(gs,'tito'));
        gs.setFlag('belgradToast',true);
        use('projektor'); assert(said('Jag väntade på kyssen')); assert(said('nummer nitton'));
        use('projektor'); assert(said('Nummer nitton. Stötsäkert'));

        // Addis Abeba: beställningen tas upp i huvudspåret, efter grytan.
        for(const f of ['addisIntro','addisGreeted','addisPhone','addisCooked']) gs.setFlag(f,true);
        load('scene4_addis');
        look('hovdammsugare'); assert(said('rätt tillfälle'));
        use('bord'); assert(said('Jag regerade.')); assert(said('nummer tjugo')); assert(gs.getFlag('addisAte'));
        look('hovdammsugare'); assert(said('Nummer tjugo. Morsan'));

        // Epilogen: brevet till Harpsund, visitkortet och paketen.
        gs.setFlag('visitkortRagnarok',true); lines.length=0;
        load('scene8_epilog');
        assert(said('Förlåt för flygplanet')); assert(said('Dammsugaren som tappar sugen'));
        assert(said('filmprojektor från Belgrad') && said('kejserligt sigill') && said('dammsugare från Harpsund'));
        assert(said('Dä va reklam, farsan.')); assert(gs.getFlag('spelKlart'));

        // Utan en enda beställning blir Harpsund ensam kund, och ingen talar om visitkort.
        reset(); lines.length=0;
        load('scene8_epilog');
        assert(said('förnämsta kund dittills')); assert(!said('Belgrad, förtullad')); assert(!said('reklam'));
    } finally { Engine.rememberLine=keep; }
});
check('Figurerna · hela lemmar, eget kroppsspråk, fötter i golvet och orörda sittställningar',()=>{
    // Figurernas småsaker styrs av slumpen. Här får slumpen ett fast frö, så att provet ger samma svar varje gång.
    const slump=Math.random; let seed=7; Math.random=()=>(seed=seed*16807%2147483647)/2147483647;
    try {
    load('scene1_villa');
    const C=Characters, T=THREE, M=C.MANNER;
    const mk=(id,style)=>SceneKit.person(Renderer,id,style,0,0,0,0,1);
    const cast={
        lasse:Renderer.lasseActor, conny:Renderer.connyActor,
        erlander:mk('erlander',{kind:'teen',portrait:'erlander',tie:0x7a1c22,heightScale:1.08}),
        kennedy:mk('kennedy',{kind:'teen',portrait:'kennedy',tie:0x1a1a22,heightScale:1.08}),
        tito:mk('tito',{kind:'teen',medals:3,epaulettes:true,tie:0x1a1a22,shoulderScale:1.22}),
        kejsare:mk('kejsare',{kind:'teen',beard:'full',medals:3,epaulettes:true,sash:0x2a8a4a,tie:0x5a5234,heightScale:0.9}),
        mamma:mk('mamma',{}), polis:mk('polis',{kind:'cop'}), merc1:mk('merc1',{kind:'merc'}),
        prinsessen:mk('prinsessen',{kind:'woman',dress:'long',apron:false})
    };
    // Var och en har sitt eget sätt att vara
    const want={lasse:'tankfull',conny:'kaxig',erlander:'farbror',kennedy:'president',tito:'marskalk',kejsare:'kejsare',mamma:'husmor',polis:'konstapel',merc1:'soldat',prinsessen:'dam'};
    for(const id in want) assert.equal(cast[id].manner,M[want[id]],id+' ska ha sättet '+want[id]);
    assert.equal(cast.prinsessen.legAmp,0.5,'lång klänning ger korta steg');

    for(const id in cast){
        const a=cast[id], skins=[], rigid=new Set();
        a.group.traverse(o=>{ if(o.isSkinnedMesh) skins.push(o); else if(o.isMesh) rigid.add(o.material); });
        // Två armar och två ben i ett stycke, vart och ett med sin konturhinna, bundna till skelett
        assert.equal(skins.length,8,id+' ska ha fyra lemmar och fyra konturer');
        for(const m of skins){
            assert(m.skeleton&&m.skeleton.bones.length>=2,id+' saknar skelett');
            assert.equal(m.material.skinning,true);
            assert(!rigid.has(m.material),id+': ett böjligt material får inte delas med en stel yta');
        }
        for(const k of ['leftLeg','rightLeg','leftArm','rightArm']) assert(a[k].isBone,id+' '+k);
        assert(a.leftLeg.userData.knee.isBone&&a.leftLeg.userData.foot&&a.leftArm.userData.elbow.isBone&&a.leftArm.userData.hand);
        assert.equal(a.mouthCorners.length,2); assert.equal(a.eyebrows.length,2);
        for(const k of ['group','lower','upperBody','torsoGroup','headGroup','mouthMesh','upperLip','lowerLip','hitbox','blob']) assert(a[k],id+' saknar '+k);
    }

    // Gång: det ben som bär kroppen står i golvet, och inget värde spårar ur
    const finite=a=>{ a.group.traverse(o=>{ for(const v of [o.position.x,o.position.y,o.position.z,o.rotation.x,o.rotation.y,o.rotation.z]) assert(Number.isFinite(v),a.id+' fick ett ogiltigt värde'); }); };
    const ankle=(a,leg)=>{ a.group.updateMatrixWorld(true); return leg.userData.foot.getWorldPosition(new T.Vector3()).y/a.group.scale.y; };
    for(const id of ['lasse','kennedy','prinsessen','erlander']){
        const a=cast[id]; a.pose=null; a.baseY=0; let lo=9, hi=-9, kneeMax=0;
        for(let i=0;i<240;i++){
            C.update(a,{t:10+i/60,dt:1/60,walking:true,speed:2.4,talking:false,faceYaw:0.65,lookDx:0});
            if(i>60){ const y=Math.min(ankle(a,a.leftLeg),ankle(a,a.rightLeg)); lo=Math.min(lo,y); hi=Math.max(hi,y); kneeMax=Math.max(kneeMax,a.leftLeg.userData.knee.rotation.x); }
        }
        finite(a);
        assert(lo>0.05&&hi<0.15,id+': stödfoten ska stå i golvet, låg '+lo.toFixed(3)+'–'+hi.toFixed(3));
        assert(kneeMax>(id==='prinsessen'?0.3:0.7),id+' ska böja knät i steget');
    }

    // Vila: Conny hänger på ena benet med tummarna i fickorna, Erlander har händerna på ryggen, kejsaren står stilla
    const rest=(a,n=600,extra={})=>{ a.pose=null; for(let i=0;i<n;i++) C.update(a,Object.assign({t:50+i/60,dt:1/60,walking:false,speed:0,talking:false,faceYaw:0,lookDx:0},extra)); finite(a); };
    // (ett viktskifte var, sedan stilla, så att mätningen inte hamnar mitt i ett byte av ben)
    for(const id in cast){ const an=cast[id].anim; an.act=0; an.nextAct=1e9; an.nextShift=0; rest(cast[id],1); an.nextShift=1e9; rest(cast[id]); }
    assert(Math.abs(cast.conny.rig.position.x)>0.012,'Conny ska vila på ena benet');
    assert(Math.abs(cast.kejsare.rig.position.x)<0.004,'kejsaren står rakt');
    assert(cast.erlander.leftArm.userData.elbow.rotation.x<-0.4&&cast.erlander.leftArm.rotation.x>0.2,'Erlander har händerna på ryggen');
    assert(cast.conny.leftArm.userData.elbow.rotation.x<-0.5,'Conny har armbågarna böjda');
    assert(Math.abs(cast.lasse.leftArm.userData.elbow.rotation.x)<0.35,'Lasses armar hänger');
    // Presidenten har sin egen högra hand i fickan (figurens högra är vänster i bild)
    assert(cast.kennedy.leftArm.userData.elbow.rotation.x<-0.5&&cast.kennedy.rightArm.userData.elbow.rotation.x>-0.35);

    // Småsaker i vila: Lasse för handen mot hakan och släpper ner den igen, Conny drar handen genom luggen
    cast.lasse.anim.nextAct=0; rest(cast.lasse,120);
    assert(cast.lasse.leftArm.userData.elbow.rotation.x<-1.5,'Lasse ska ta sig om hakan');
    cast.lasse.anim.nextAct=1e9; rest(cast.lasse,420);
    assert(Math.abs(cast.lasse.leftArm.userData.elbow.rotation.x)<0.35,'och släppa ner handen igen');
    cast.conny.anim.nextAct=0; rest(cast.conny,60);
    assert(cast.conny.leftArm.rotation.x<-1.5,'Conny ska lyfta handen till luggen');
    cast.conny.anim.nextAct=1e9; rest(cast.conny,300);
    assert(cast.conny.leftArm.rotation.x>0,'och ta ner den igen');

    // Tal: utrop lyfter ögonbrynen, och marskalken slår ut med båda armarna
    const browY=a=>a.eyebrows[0].position.y;
    const calm=browY(cast.conny);
    rest(cast.conny,120,{talking:true,text:'Dä fixar morsan på en kvart!'});
    assert(browY(cast.conny)>calm+0.008,'utrop ska synas i ögonbrynen');
    rest(cast.tito,120,{talking:true,text:'Kypare!'});
    assert(cast.tito.leftArm.rotation.x<-0.15&&cast.tito.rightArm.rotation.x<-0.15,'marskalken talar med båda armarna');
    rest(cast.kennedy,120,{talking:true,text:'Ask not.'});
    assert(cast.kennedy.leftArm.userData.elbow.rotation.x<-0.5,'handen stannar i fickan när den andra armen talar');

    // Sittande och knästående ställningar från scenerna styr fortfarande benen exakt
    const SIT={thigh:-1.5,knee:1.5,arm:-0.35,elbow:-0.9};
    const k=cast.kejsare; k.pose=SIT;
    for(let i=0;i<200;i++) C.update(k,{t:80+i/60,dt:1/60,walking:false,speed:0,talking:false,faceYaw:0,lookDx:0});
    assert.equal(k.leftLeg.rotation.x,-1.5); assert.equal(k.rightLeg.userData.knee.rotation.x,1.5);
    assert(Math.abs(k.leftArm.rotation.x+0.35)<0.03&&Math.abs(k.leftArm.userData.elbow.rotation.x+0.9)<0.03,'sittande armar följer ställningen');
    assert.equal(k.leftLeg.userData.foot.rotation.x,0); assert.equal(k.rig.position.x,0);
    k.pose={thigh:0.15,knee:1.75,lean:0.95,arm:-1.25,elbow:-0.5,head:0.2,y:-0.5}; k.baseY=0;
    for(let i=0;i<200;i++) C.update(k,{t:90+i/60,dt:1/60,walking:false,speed:0,talking:false,faceYaw:0,lookDx:0});
    assert.equal(k.group.position.y,-0.5); assert.equal(k.upperBody.rotation.x,0.95);

    // Nästa scen ska kunna laddas och skeletten städas undan
    load('scene5_ovala'); assert.equal(Renderer.lasseActor.manner,M.president);
    load('scene4_addis');
    } finally { Math.random=slump; }
});
check('Bergrummet och starten 04.15 · strålar, skuggor, replikstyrd tändning, fria vingspetsar och lyft',()=>{
    const fast=global.__FAST; global.__FAST=false;
    try {
        // Bergrummet: gryningens strålar syns först när portarna öppnas, och då är det gryningen som kastar skuggorna
        load('scene3_hangar');
        let H=Engine.activeSceneObj.H;
        assert.equal(H.rigs.length,12,'tolv lampor som kan pendla');
        assert(!H.shafts.group.visible,'inga strålar genom stängda portar');
        assert(H.key.castShadow&&!H.dawn.castShadow);
        const ids=hots().map(h=>h.id);
        for(const id of ['hangar_hide','hangar_tools','hangar_balder','hangar_balder_dial','hangar_breaker','hangar_panel','hangar_fuel','hangar_cockpit','hangar_schematics','hangar_huvudstrom','hangar_sakring','hangar_exit','hangar_portar','hangar_draken'])
            assert(ids.includes(id),'klickytan '+id+' ska finnas kvar');
        gs.setFlag('hangarDoorsOpen',true); load('scene3_hangar'); H=Engine.activeSceneObj.H;
        tick(5);
        assert(H.shafts.group.visible,'strålar genom öppna portar');
        assert(H.dawn.castShadow&&!H.key.castShadow,'gryningen kastar skuggorna när portarna står öppna');

        // Starten: bilderna väntar in repliken. Ingen tändning förrän Conny har sagt sitt.
        const start=()=>{ load('scene3_start'); const sc=Engine.activeSceneObj; let ms=0;
            return {sc, run(sec,each){ const end=ms+sec*1000; for(;ms<end&&Engine.activeSceneObj===sc;ms+=1000/30){ sc.update(1/30,ms); if(each) each(); } }, get t(){return ms/1000;}}; };
        let S=start(), sc=S.sc; sc._pendingDone=null;
        Object.assign(gs.subtitle,{active:true,speakerId:'conny',text:'Då rör vi den.'});
        S.run(12); assert.equal(sc.T0,null,'tändningen väntar på berättaren');
        assert.equal(sc._minTime(),1e9);
        Object.assign(gs.subtitle,{active:true,speakerId:'berattare',text:'Klockan fyra och femton dånade Tors Vrede ut i gryningen. I en villa i Linköping ringde en väckarklocka, dovt och kladdigt, utan att någon hörde den.'});
        S.run(0.1); assert(sc.T0>11.9&&sc.T0<12.2,'tändning när berättaren säger fyra och femton');
        gs.subtitle.active=false;

        // Utan röst är replikerna slut direkt: då tänder motorn efter de första bilderna, aldrig före 6,5 sekunder
        S=start(); sc=S.sc; H=sc.H;
        assert(sc._pendingDone,'sekvensen ska vänta på bilderna');
        const x0=H.jet.position.x, z0=H.jet.position.z;
        S.run(6.4); assert.equal(sc.T0,null);
        S.run(0.2); assert(sc.T0>=6.5&&sc.T0<6.7);
        const T0=sc.T0;
        S.run(T0+1.3-S.t); assert.equal(PostFX.heat.amt>0,true,'värmedaller redan när motorn går');
        assert(!sc.plume.group.children[0].visible,'ingen låga före tändningen');
        S.run(1.0); assert(sc.plume.group.children[0].visible,'efterbrännkammaren har tänt');
        assert(Math.abs(H.jet.position.x-x0)<0.01&&Math.abs(H.jet.position.z-z0)<0.01,'bromsarna håller tills lågan står');

        // Rullningen: båda vingspetsarna ska gå fria från portstolparna (öppningen är 1,05–14,95)
        const RX=Math.SQRT1_2, tips=()=>[[H.jet.position.x-4.7*RX,H.jet.position.z-4.7*RX],[H.jet.position.x+4.7*RX,H.jet.position.z+4.7*RX]];
        let prev=tips(); const cross=[null,null];
        S.run(T0+10-S.t,()=>{ const now=tips(); now.forEach((p,i)=>{ if(cross[i]===null&&prev[i][1]>-14&&p[1]<=-14){ const k=(prev[i][1]+14)/(prev[i][1]-p[1]); cross[i]=prev[i][0]+(p[0]-prev[i][0])*k; } }); prev=now; });
        assert(cross[0]!==null&&cross[1]!==null,'planet ska ha rullat ut genom porten');
        assert(cross[0]>1.12,'vänster vingspets tar i stolpen: '+cross[0].toFixed(2));
        assert(cross[1]<14.88,'höger vingspets tar i stolpen: '+cross[1].toFixed(2));

        // Lyftet: i luften med stället infällt, och scenen slutar först när bilderna är klara
        S.run(T0+15.5-S.t);
        assert(H.jet.position.y>12,'Tors Vrede ska ha lyft'); assert(H.jet.rotation.x<-0.2,'med nosen upp');
        assert(!H.jet.userData.gear.visible,'och stället infällt');
        at('scene3_start');
        assert.equal(sc._minTime(),T0+16.4);
        S.run(1.2); flush();
        at('scene5_flyg_kobenhavn');
        assert.equal(PostFX.heat.amt,0,'värmedallret följer inte med till nästa scen');
    } finally { global.__FAST=fast; }
});
check('Ravinen, Phantom-planen och nattgatan · bara bilden är ny, väggarna står kvar och replikerna styr',()=>{
    const fast=global.__FAST;
    try {
        // Katanga: det som planet kan slå i (väggar, golvbredd, kant) ska vara exakt som före ombyggnaden
        const K=FlygKatanga, got=[];
        for(const s of [300,1400,2260,3250,4300]) for(const side of [-1,1]) got.push([s,side,+K.wallAt(s,side,40).toFixed(3),+K.wallAt(s,side,120).toFixed(3),+K.halfW(s,side).toFixed(3),+K.rim(s).toFixed(3)].join(','));
        assert.equal(got.join(' | '),'300,-1,92.018,109.368,76.773,138 | 300,1,84.612,97.647,66.696,138 | 1400,-1,87.606,105.275,71.509,138 | 1400,1,86.449,100.868,69.856,138 | 2260,-1,104.29,121.162,86.71,138 | 2260,1,97.344,115.907,81.453,138 | 3250,-1,81.27,95.855,62.746,138 | 3250,1,72.822,84.851,54.614,138 | 4300,-1,138.685,158.745,123.481,112.289 | 4300,1,133.737,147.696,113.816,112.289');
        load('scene4_flyg_katanga');
        assert(Engine.activeSceneObj.haze.length>=10,'disslöjor längs ravinen'); assert(Engine.activeSceneObj.flowTex,'strömfåror i floden'); assert(Engine.activeSceneObj.wash,'damm efter planet');

        // Phantom-planen: de viker av först när Lasse har fått sitt glosord, och scenen väntar in det
        global.__FAST=false;
        load('scene4_fantomer');
        let sc=Engine.activeSceneObj, ms=0; const run=(sec)=>{ const end=ms+sec*1000; for(;ms<end&&Engine.activeSceneObj===sc;ms+=1000/30) sc.update(1/30,ms); };
        sc._pendingDone=null;
        assert.equal(sc.ph.length,2); assert(sc.ph[0].userData.flames.length===4&&sc.ph[0].userData.beacon,'två motorer och antikollisionsljus');
        run(2); assert(sc.ph[0].position.z>20&&sc.ph[0].position.y<-2,'de kommer bakifrån och underifrån');
        run(8); assert(Math.abs(sc.ph[0].position.x+15.5)<2.2&&Math.abs(sc.ph[1].position.x-15.5)<2.2,'och lägger sig vid var sin vinge');
        Object.assign(gs.subtitle,{active:true,speakerId:'amerikan',text:'Did you ask for homework help at Mach two?! The word is afterburner!'});
        run(1.2); assert(sc.rock!==null,'amerikanen vickar på vingarna'); assert.equal(sc.T1,null);
        Object.assign(gs.subtitle,{active:true,speakerId:'lasse',text:'Afterburner. Det ska jag skriva upp.'});
        run(0.2); assert(sc.T1!==null,'nu viker de av'); const T1=sc.T1; assert.equal(sc._minTime(),T1+5);
        gs.subtitle.active=false;
        run(3.5); assert(sc.ph[0].position.x<-40&&sc.ph[1].position.x>40,'åt var sitt håll'); assert(Math.abs(sc.ph[0].rotation.z)>0.8,'i brant sväng');
        assert(Number.isFinite(sc.ph[0].position.y)&&Number.isFinite(sc.ph[0].rotation.x));
        global.__FAST=fast;

        // Nattgatan: alla tre utomhusscenerna är våta, och klickytorna är kvar
        const want={scene2_centrum:['centrum_bio','centrum_konditori','centrum_domkyrka','centrum_bil','korv_olle','centrum_exit_shell','centrum_exit_gate'],
            scene2_shell:['shell_cheva','shell_bulten','shell_skylt','shell_verkstad_dorr','shell_exit_gate','shell_exit_centrum'],
            scene2_gate:['rondell_lykta','overkonstapel_grym','vagvisare_shell']};
        for(const id in want){ reset(); load(id); const o=Engine.activeSceneObj, ids=hots().map(h=>h.id);
            assert(o.natt&&o.natt.lamps.length>=1,id+' ska ha blöt gata och lyktsken');
            for(const h of want[id]) assert(ids.includes(h),id+': klickytan '+h+' ska finnas kvar');
            o.update(1/30,1000); o.update(1/30,1033); }
        // Bultens däckrök ryker bara medan han river runt rondellen
        const g=Engine.activeSceneObj; assert.equal(g.smokeJets.length,3); assert(g.smokeJets.every(j=>!j.on));
        g.chaseSequence.active=true; g.chaseSequence.timer=0; g.update(1/30,2000);
        assert(g.smokeJets.every(j=>j.on),'rök under jakten');
        for(let i=0;i<200&&g.chaseSequence.active;i++) g.update(1/30,2033+i*33);
        g.update(1/30,9000); assert(g.smokeJets.every(j=>!j.on),'och ingen rök efteråt');
    } finally { global.__FAST=fast; }
});
check('Harpsund, Addis Abeba och djuren · regnet, vinden och lejonen lever, och klickytorna står kvar',()=>{
    const rnd=Math.random; let seed=7; Math.random=()=>{ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; };
    try {
        // Harpsund ute: regn, sjö och vind, och sysslorna syns i bilden
        reset(); load('scene5_harpsund');
        let o=Engine.activeSceneObj, fx=o.fx, ms=0; const run=(sec,sc=o)=>{ const end=ms+sec*1000; for(;ms<end;ms+=1000/30) sc.update(1/30,ms); };
        assert(fx.regn&&fx.rings&&fx.puddles&&fx.rain,'regn, ringar på sjön och i pölarna');
        assert.equal(Gronska.uniforms.uGWind.value,1.7,'det blåser på Harpsund');
        for(const h of ['dorr','dagbok','pipa','barometer','applen','eka','brygga','aina_npc']) assert(hots().map(x=>x.id).includes(h),'klickytan '+h+' ska finnas kvar');
        run(2); assert(fx.bilgeRings.on,'det regnar i ekan'); assert(!fx.smoke.on,'pipan är inte tänd');
        const y0=fx.eka.position.y, r0=fx.eka.rotation.z; run(0.7); assert(fx.eka.position.y!==y0&&fx.eka.rotation.z!==r0,'ekan rör sig i förtöjningen');
        use('eka'); use('pipa'); use('applen'); run(0.5);
        assert(!fx.bilgeRings.on,'öst eka: inga ringar i slagvattnet'); assert(fx.smoke.on,'tänd pipa: röken driver');
        assert.equal(fx.apples.filter(a=>!a.visible).length,6,'hälften av äpplena är plockade'); assert(fx.basketApples.every(a=>a.visible));
        // samma sak efter omladdning: bilden följer flaggorna
        load('scene5_harpsund'); o=Engine.activeSceneObj; fx=o.fx; run(0.2);
        assert(!fx.bilge.visible&&fx.smoking&&fx.apples.filter(a=>!a.visible).length===6,'ekan, pipan och äpplena minns vad som är gjort');
        // inne: det droppar från fönsterbrädan tills fönstret är stängt
        reset(); load('scene5_harpsund_inne'); o=Engine.activeSceneObj; fx=o.fx; run(0.3);
        assert(fx.sillDrips.mesh.visible,'det regnar in'); use('fonster'); run(0.3); assert(!fx.sillDrips.mesh.visible,'stängt fönster: slut på droppet');
        assert.equal(Gronska.uniforms.uGWind.value,1,'vinden nollställs i nästa scen');

        // Tronsalen: lejonen andas och ser sig omkring, och det vänstra gäspar när man klickar på det
        reset(); load('scene4_addis'); o=Engine.activeSceneObj; fx=o.fx;
        assert.equal(fx.lions.length,2); const L=fx.lions[0].userData, h0=L.head.rotation.y;
        run(9); assert(L.head.rotation.y!==h0,'lejonet ser sig omkring'); assert(Math.abs(L.jaw.rotation.z)<0.1,'munnen är stängd');
        for(const h of ['lejon0','lejon1','kejsare_npc','flagga','lulu','guldtelefon','hovm_npc']) assert(hots().map(x=>x.id).includes(h),'klickytan '+h+' ska finnas kvar');
        look('lejon0'); run(1.4); assert(L.jaw.rotation.z<-0.4,'lejonet gäspar'); assert(L.eyes[0].scale.y<0.5,'och kniper ihop ögonen');
        run(3); assert(Math.abs(L.jaw.rotation.z)<0.1,'sedan stänger det munnen igen');
        const torso=[]; fx.kejsare.group.traverse(m=>{ if(m.isMesh&&m.geometry.index&&m.geometry.index.count===1188) torso.push(m); });
        assert.equal(torso.length,1,'kejsaren bär mantel över axlarna');
        // Trädgården: fontänen rinner
        reset(); load('scene7_tradgard'); o=Engine.activeSceneObj; fx=o.fx; run(1);
        assert.equal(fx.jets.length,9,'åtta strålar från skålen och en ur lejonets gap'); assert(fx.flowTex.offset.x<0,'vattnet rinner');
        for(const h of ['fontan','in_igen','prinsessa_npc','hovm_tr']) assert(hots().map(x=>x.id).includes(h),'klickytan '+h+' ska finnas kvar');

        // Sputnik: går i takt med sträckan, stannar mjukt, nosar eller tittar upp
        const D=Djur, a=D.dachshund(null), st={x:-1.8,z:0,targetX:2.2,speed:0.95,direction:1,pauseTimer:0};
        let t=0; const go=(sec)=>{ for(let i=0;i<sec*30;i++){ t+=1/30; D.walkDachshund(a,st,1/30,t); } };
        go(0.1); assert(a.v<0.5,'han kommer upp i fart, han startar inte tvärt');
        go(1.5); assert(st.x>-1.0&&a.v>0.8,'han travar mot målet'); assert(Math.abs(a.legs[0].rotation.z-a.legs[3].rotation.z)<1e-9&&Math.abs(a.legs[0].rotation.z+a.legs[1].rotation.z)<1e-9,'diagonal trav');
        const p0=a.phase, x0=st.x; go(0.5); assert(Math.abs((a.phase-p0)-(st.x-x0)/0.13)<1e-6,'ett steg per tretton centimeter, oavsett fart');
        go(6); assert(st.pauseTimer>0||a.v<0.9,'han har varit framme och stannat');
        st.pauseTimer=3; a.sniff=1; go(1); assert(a.sniffK>0.8&&a.headGroup.position.y<0.36,'nosen i golvet'); assert(Math.abs(a.legs[0].rotation.z)<0.05,'och benen stilla');
        a.sniff=0; go(1); assert(a.sniffK<0.1,'eller så tittar han upp');
        // den lilla hunden darrar när den är rädd, och viftar annars
        const d=D.dog(); d.userData.tick(1/30,1,{}); const wag=d.userData.tail.rotation.z; d.userData.tick(1/30,1.03,{tremble:true}); assert(d.userData.tail.rotation.z>wag+1,'svansen mellan benen');
    } finally { Math.random=rnd; }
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
check('Radion behåller texten på skärmen och får ett svenskt talmanus',()=>{
    load('scene1_villa');
    gs.settings.voiceEnabled = true;
    global.SpeechSynthesisUtterance = class { constructor(text){ this.text = text; } };
    let spoken;
    VoiceEngine.synth = {getVoices:()=>[],speak:u=>{spoken ||= u;},cancel:()=>{}};
    click('aga_radio','ANVÄND',null,false);
    assert.equal(spoken.lang,'sv-SE');
    assert(spoken.text.includes('Förenta nationernas generalsekreterare'));
    assert(gs.subtitle.text.includes('FN:s generalsekreterare'));
    flush();
    delete global.SpeechSynthesisUtterance;
});
check('Karins scenprov har egen sparning och fungerar med tryck direkt i bilderna',()=>{
    Engine.devMode=true;
    Engine.karinPreview=true;
    try {
        localStorage.setItem('drakenx_spar_v2','ordinarie');
        localStorage.setItem('drakenx_test_v2','test');
        load('villa_verkstad');
        function press(x,y,id) {
            UI.render();
            const spot=Renderer.getHoveredObject(x,y);
            assert.equal(spot?.id,id);
            Engine._handleSceneObjectInteraction(spot);
            flush();
        }
        press(190,471,'karin_vacuum');
        press(1100,610,'karin_book');
        press(580,409,'karin_bench');
        choose('Rör den svarta');
        choose('Välj sladd');
        choose('Ta den svarta');
        choose('Stanna');
        reload();
        press(550,426,'karin_bench');
        choose('Hoppa fram');
        at('scene4_glapp');
        press(535,532,'pump_gauges');
        press(508,215,'pump_conny');
        press(1050,498,'pump_plug');
        choose('låsa fast');
        choose('Spela om');
        at('villa_verkstad');
        assert(!gs.getFlag('pumpSafe') && !gs.hasItem('telefonsladd'));
        assert.equal(localStorage.getItem('drakenx_spar_v2'),'ordinarie');
        assert.equal(localStorage.getItem('drakenx_test_v2'),'test');
    } finally { Engine.karinPreview=false; }
});
check('Tidig verkstadsrunda, avbrott vid telefonen och redan avklarat samtal',()=>{
    load('villa_verkstad');
    look('karin_stool');
    assert(Engine.log.at(-1).text.includes('åt mig'));
    look('karin_vacuum');
    look('karin_book');
    use('karin_bench');
    choose('Rör den svarta');
    choose('Lämna arbetsbänken');
    click('to_kallare_hall');
    click('to_verkstad');
    use('karin_bench');
    choose('Välj sladd');
    choose('Ta den svarta');
    click('to_kallare_hall');
    click('to_bottenplan');
    use('bakelittelefon');
    assert(gs.hasItem('telefonsladd') && !gs.getFlag('calledBulten'));
    gs.setFlag('connyAgreedToFly');
    gs.setFlag('foundBultenNumber');
    Engine.flushSave();
    click('bakelittelefon','ANVÄND','telefonsladd',false);
    assert(!gs.hasItem('telefonsladd') && VoiceEngine.blocking);
    reload();
    assert(gs.hasItem('telefonsladd') && !gs.getFlag('calledBulten'));
    use('bakelittelefon','telefonsladd');
    assert(gs.getFlag('calledBulten') && !gs.hasItem('telefonsladd'));
    gs.setFlag('testedWithKarin',false);
    load('villa_verkstad');
    use('karin_bench');
    assert(!gs.hasItem('telefonsladd') && !gs.interaction.inDialogue);
});
check('Talpaket per roll, engelsk Kennedy, svensk text och sena ljudhändelser',()=>{
    gs.settings.voiceEnabled = true;
    const keys = Object.keys(DXLines).filter(k=>k.startsWith('kennedy|'));
    assert.equal(keys.length,63);
    const key = keys[0], text = key.slice(key.indexOf('|')+1);
    const [id,lang,spoken] = DXLines[key];
    assert.equal(lang,'en-US');
    assert(spoken && text !== spoken);
    let exited=0,clips=[],heard=[];
    const saved=VoiceEngine.synth;
    global.Audio = class {
        constructor(src) { this.src=src; clips.push(this); }
        play(){ this.onplaying(); }
        pause(){this.paused=true;}
    };
    global.SpeechSynthesisUtterance = class { constructor(text){ this.text=text; } };
    VoiceEngine.voices=[];
    VoiceEngine.synth={getVoices:()=>[],speak:u=>heard.push(u),cancel:()=>{}};
    try {
        DXAudio[id]='kennedy/ny.wav';
        VoiceEngine.speak('kennedy',text,{onComplete:()=>exited++});
        assert.equal(gs.subtitle.text,text);
        assert.equal(clips[0].src,'assets/tal/kennedy/ny.wav');
        assert.equal(Engine.log.at(-1).clipId,id);
        const late=clips[0].onended;
        VoiceEngine.skip();
        assert(clips[0].paused);
        VoiceEngine.speak('kennedy',text);
        late();
        assert(gs.subtitle.active);
        const fail=clips[1].onerror;
        fail();fail();
        assert.equal(heard.length,1);
        assert.equal(heard[0].text,spoken);
        assert.equal(heard[0].lang,'en-US');
        heard[0].onend();
        assert(!gs.subtitle.active);
        assert.equal(exited,1);
        const intro=Object.keys(DXLines).find(k=>k.startsWith('berattare|'));
        VoiceEngine.speak('berattare',intro.split('|')[1]);
        assert(clips[2].src.startsWith('assets/tal/berattare/'));
        VoiceEngine.muteCurrent();
        assert(clips[2].paused);
        flush();
        assert.equal(heard.length,1);
        gs.settings.voiceEnabled=false;
        VoiceEngine.speak('kennedy',text);
        flush();
        assert.equal(clips.length,3);
    } finally {
        VoiceEngine.stop();
        delete DXAudio[id];
        delete global.Audio;
        delete global.SpeechSynthesisUtterance;
        VoiceEngine.synth=saved;
    }
});
check('Stäng av talet mitt över Nordsjön',()=>{
    gs.settings.voiceEnabled=true;
    Engine.loadScene('scene4_nordsjon');
    assert(gs.subtitle.active);
    gs.settings.voiceEnabled=false;
    VoiceEngine.muteCurrent();
    flush();
    at('scene4_glapp');
    assert(gs.getFlag('scene4_nordsjonDone'));
    assert(!gs.getFlag('testedWithKarin'));
    // Äldre sparningar efter villan behöver inte hämtas hem för att lösa felet.
    look('pump_gauges');
    talk('pump_conny');
    assert(Engine.log.some(x => x.text.includes('sitta bredvid')));
    use('pump_plug');
    choose('låsa fast');
    at('scene5_ambassad');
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
    assert(!gs.getFlag('calledBulten') && gs.getFlag('phoneCrackle'));
    assert(Objectives.current().includes('Karins verkstad'));
    const bagBefore = [...gs.inventory];
    click('kallardorr');
    click('to_verkstad');
    at('villa_verkstad');
    assert(Engine.log.some(l => l.text.includes('morsan starta eget')));
    use('karin_bench');
    assert(!gs.interaction.inDialogue);
    look('karin_book');
    reload();
    look('karin_vacuum');
    use('karin_bench');
    choose('Rör den vita');
    choose('Välj sladd');
    choose('Ta den vita');
    assert(!gs.hasItem('telefonsladd'));
    use('karin_bench');
    choose('Rör den svarta');
    choose('Välj sladd');
    choose('Ta den svarta');
    assert(gs.hasItem('telefonsladd'));
    use('karin_bench');
    assert(!gs.interaction.inDialogue && gs.inventory.filter(x=>x==='telefonsladd').length===1);
    click('to_kallare_hall');
    click('to_bottenplan');
    reload();
    use('bakelittelefon');
    assert(gs.getFlag('calledBulten'));
    assert.deepEqual(gs.inventory,bagBefore);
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
    at('scene4_glapp');
    const beforePump = [...gs.inventory];
    use('pump_plug');
    assert(!gs.interaction.inDialogue);
    look('pump_gauges');
    use('pump_plug');
    choose('Tryck dit');
    assert(!gs.getFlag('pumpSafe') && gs.getFlag('pumpSlip'));
    reload();
    assert(Objectives.current().includes('Fråga Conny'));
    talk('pump_conny');
    assert(Engine.log.some(x=>x.text.includes('Tröskeln, Lasse')));
    reload();
    use('pump_plug');
    choose('låsa fast');
    at('scene5_ambassad');
    assert(gs.getFlag('pumpSafe'));
    assert.deepEqual(gs._mainInventory || gs.inventory,beforePump);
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
