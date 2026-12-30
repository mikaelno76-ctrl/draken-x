/**
 * ============================================================================
 * DRAKEN X — MÅLRADEN
 * En rad längst ner i bilden som säger vad som är nästa steg, räknad ur
 * flaggor och väska i berättelsens ordning. Vill man ha en annan ledtråd
 * räcker det att ändra texten här. Returnerar en regel null går frågan vidare.
 * ============================================================================
 */
(function () {
    'use strict';
    const O = window.Objectives; if (!O) return;
    const at = (gs, ...p) => p.some(x => (gs.currentScene || '').indexOf(x) === 0);
    const F = (gs, k) => gs.getFlag(k), H = (gs, i) => gs.hasItem(i), N = (gs, k) => gs.flags[k] || 0;

    function remaining(gs, prefix, tasks) {
        const left = Object.keys(tasks).filter(key => !F(gs, prefix + '_' + key));
        if (!left.length) return 'Alla sysslor klara.';
        const count = Object.keys(tasks).length;
        return (count - left.length) + ' av ' + count + ' klara · ' + left.map(key => tasks[key]).join(', ') + '.';
    }

    O.rules.push(
        gs => {
            if (at(gs, 'villa_verkstad')) {
                if (H(gs, 'telefonsladd')) return Engine.karinPreview ? 'Välj provbänken för att hoppa till Nordsjön.' : 'Tillbaka till gillestugan. Ta med sladden upp till telefonen i hallen.';
                if (F(gs, 'calledBulten')) return 'Telefonen fungerar. Gå tillbaka till gillestugan.';
                if (!F(gs, 'serviceBook')) return 'Leta efter jobb nummer sjutton i Karins kundbok.';
                if (!F(gs, 'vacuumTag')) return 'Vilken maskin stannar i dörren? Undersök kundlapparna.';
                return 'Prova reservsladdarna vid bänken. Vilken håller även i rörelse?';
            }
            if (at(gs, 'scene1_', 'villa_') && F(gs, 'phoneCrackle') && !F(gs, 'calledBulten'))
                return H(gs, 'telefonsladd') ? 'Använd bakelittelefonen i hallen och ring Bulten.' : 'Gå till Karins verkstad vid gillestugan i källaren.';
            if (at(gs, 'scene4_glapp')) {
                if (F(gs, 'pumpSafe')) return 'Trycket är tillbaka. Planet stiger.';
                if (!F(gs, 'pumpGauge')) return 'Ni tappar höjd! Läs av mätarna.';
                if (!F(gs, 'pumpAdvice')) return F(gs, 'pumpSlip') ? 'Kontakten lossnade igen. Fråga Conny varför.' : 'Vad kom Conny att tänka på? Prata med honom.';
                return 'Hjälp Conny att få kontakten i luckan att sitta kvar.';
            }
            return null;
        },
        // ---------------- Villan ----------------
        (gs) => {
            if (!at(gs, 'scene1_', 'villa_')) return null;
            if (!F(gs, 'dadCameHome')) return 'Prata med Conny om fotbollen innan ni går ner.';
            if (gs.currentScene === 'villa_kok' && !F(gs, 'receivedClayHeart')) return F(gs, 'helpedMomInKitchen')
                ? 'Karin har något åt Lasse. Prata med henne vid diskbänken.'
                : 'Om du har en stund över vill Karin gärna ha hjälp med klappgröten.';
            if (at(gs, 'scene1_boyroom') && !H(gs, 'skolatlas_1954')) return 'Hitta världsatlasen innan ni lämnar pojkrummet.';
            if (!F(gs, 'listenedToRadio') && !F(gs, 'connyAgreedToFly')) return 'Lyssna på nyheterna på AGA-radion i hallen på bottenplanet.';
            if (!H(gs, 'skogaholms_messmor')) return 'Ta med Skogaholmslimpan från telefonbordet i hallen.';
            if (!H(gs, 'messing_nyckel')) return F(gs, 'clockMuted') ? 'Ta nyckeln under väckarklockan i hallen.' : 'Tysta väckarklockans kläpp med något segt och kladdigt.';
            if (!H(gs, 'skolatlas_1954')) return 'Hämta världsatlasen uppe på pojkrummet.';
            if (!H(gs, 'sfi_j35x')) return F(gs, 'pannrumOpen') ? 'Hämta förarinstruktionen i pannrummet.' : 'Connys farsa har låst in sig i pannrummet. Bara hans tågbana får ut honom.';
            if (!F(gs, 'connyAgreedToFly')) return 'Prata med Conny i hallen om vem som ska spaka planet.';
            if (!F(gs, 'calledBulten')) {
                if (F(gs, 'foundBultenNumber')) return 'Ring Bulten på bakelittelefonen i hallen.';
                if (F(gs, 'foundCadoKey')) return 'Prova den lilla nyckeln i Cado-skåpet i finrummet.';
                return F(gs, 'readFacitClue') ? 'Leta efter skåpsnyckeln bland dynorna i TV-rummet.' : 'Hitta Bultens nummer. Vad har pappa skrivit på sin Facit i arbetsrummet?';
            }
            return 'Allt är packat. Ut genom ytterdörren!';
        },
        // ---------------- Linköping ----------------
        (gs) => {
            if (!at(gs, 'scene2_')) return null;
            if (!F(gs, 'bultenTriggered')) return 'Ge Bulten signalen vid gatlyktan i rondellen.';
            if (!F(gs, 'grilleSeen')) return 'Undersök ventilationsschaktet borta vid stängslet.';
            if (!H(gs, 'kofot')) {
                if (H(gs, 'bulten_skamfoto')) return 'Visa Bulten fotot i verkstaden. Eller slå hans flipperrekord.';
                if (F(gs, 'flipperRecord')) return 'Rekordet är slaget. Hämta kofoten hos Bulten i verkstaden.';
                if (H(gs, 'tiooring')) return 'Slå Bultens rekord på Space Shot vid Shell-macken.';
                return F(gs, 'bultenChallenge') ? 'Flippern kostar en tioöring. Leta där folk glömmer växel.' : 'Gallret behöver en kofot. Bulten gömmer sig i verkstaden bakom Shell.';
            }
            if (!F(gs, 'vaktDistracted')) return H(gs, 'tidningsbunt') ? 'Få nattvakten Evert att vända ryggen till.' : 'Lasse behöver ett ärende hos nattvakten. Titta vid kiosken på Stora Torget.';
            return 'Nu! Bänd upp gallret med kofoten.';
        },
        // ---------------- Hangaren ----------------
        (gs) => {
            if (!at(gs, 'scene3_hangar')) return null;
            if (!F(gs, 'hangarToolsFound')) return 'Leta upp verktyg i hangaren.';
            if (!F(gs, 'hangarHydraulicsFixed')) return 'Säkra hydrauliken vid servicepanelen.';
            if (!F(gs, 'hangarFuelReady')) return 'Starta bränsleaggregatet.';
            if (F(gs, 'hangarVisitorTriggered') && !F(gs, 'hangarVisitorHandled')) return 'Någon kommer! Göm er bakom förrådsskåpen.';
            if (F(gs, 'hangarBalderFault') && !F(gs, 'hangarBalderFixed')) return !F(gs, 'hangarBalderClue') ? 'Lamporna har blivit galna. Läs Ragnaröks ritningar.' : !F(gs, 'hangarBalderDialSet') ? 'Ställ BALDER i läge tre.' : !F(gs, 'hangarBalderBreakerSet') ? 'Bryt nödströmbrytaren MIDGÅRD.' : 'Återställ BALDER:s kalibreringsvred.';
            if (!F(gs, 'hangarChecklist')) return 'Klättra upp i cockpit.';
            if (!F(gs, 'hangarFuseBlown')) return 'Slå på huvudströmmen till pansarportarna (skåp H).';
            if (!F(gs, 'hangarFuseFixed')) return 'Säkringen gick. Hitta något som leder ström.';
            if (!F(gs, 'hangarDoorsOpen')) return 'Slå till knivbrytaren en gång till.';
            return 'Portarna står öppna. Upp i planet!';
        },
        // ---------------- Vardagskapitlen ----------------
        (gs) => {
            if (!at(gs, 'scene5_amalienborg')) return null;
            if (!F(gs, 'amalBang')) return remaining(gs, 'amal', {pelargoner:'vattna blommorna', piano:'spela skalor', brev:'skriv tackbrev', klocka:'dra upp uret', hund:'mata Fido'});
            if (!F(gs, 'amalMortensenGone')) return 'Frøken Mortensen står i vägen för fönstret.';
            if (!F(gs, 'amalFidoSafe')) return 'Fido darrar under flygeln. Locka honom till korgen.';
            return H(gs, 'glasskarva') ? 'Signalera till planet från fönstret.' : 'Planet kommer tillbaka. Hitta något som blänker.';
        },
        (gs) => at(gs, 'scene5_harpsund_inne') ? (!F(gs, 'harpInAnswered') ? 'Svara i telefonen.' :
            !F(gs, 'harpInLine') ? 'Få bort tanten från linjen med hjälp av telefonisten.' :
            !F(gs, 'harpInWindow') ? 'Det regnar på kopplingsdosan. Stoppa sprakandet.' :
            'Frigör telefonsladden under äppelskålen.') : null,
        (gs) => at(gs, 'scene5_harpsund') ? (F(gs, 'harpFinale') ? 'Telefonen ringer. In genom verandadörren!' : remaining(gs, 'harp', {eka:'ös ekan', applen:'plocka äpplen', pipa:'tänd pipan', dagbok:'skriv dagbok'})) : null,
        (gs) => at(gs, 'scene5_ambassad') ? remaining(gs, 'amb', {gramofon:'spela en skiva', blommor:'ordna blommorna', tidning:'läs tidningen', praliner:'bjud på praliner'}) : null,
        (gs) => at(gs, 'scene5_brysselkvall') ? (N(gs, 'ambKCount') < 2 ? 'En kväll på Grand-Place: fiolmusik och vafflor.' : 'Få Walter att titta upp.') : null,
        (gs) => {
            if (!at(gs, 'scene5_ovala')) return null;
            if (!F(gs, 'ovalMess')) return remaining(gs, 'oval', {gungstol:'gungstolen', parm:'pärmen', glob:'globen', kokos:'kokosnöten'});
            if (!F(gs, 'ovalCuff')) return 'Kom loss ur skrivbordet.';
            const left = []; if (!F(gs, 'ovalBlot')) left.push('läskpapper åt sekreterarna'); if (!F(gs, 'ovalCigar')) left.push('en lugn cigarr'); if (!F(gs, 'ovalRadio')) left.push('pilotradion i luren');
            return left.length ? 'Kvar att göra: ' + left.join(', ') + '.' : 'Svara kungen i den röda telefonen.';
        },
        // ---------------- Belgrad ----------------
        (gs) => {
            if (!at(gs, 'scene4_belgrad', 'scene6_')) return null;
            if (!F(gs, 'belgradForm')) return 'Prata med föraren vid tankbilen.';
            if (F(gs, 'belgradFueled')) return null;
            if (!F(gs, 'belgradToast')) return at(gs, 'scene4_belgrad') ? 'Ta stabsbilen till marskalkens fest.' : 'Skåla med marskalken. På rätt språk.';
            if (!F(gs, 'belgradAte')) return H(gs, 'ajvar_burk') ? 'Ge Conny hans "lingonsylt".' : 'Conny äter bara lingonsylt. Fråga i köket.';
            if (!F(gs, 'belgradSigned')) return 'Be marskalken skriva under rekvisitionen.';
            if (!F(gs, 'belgradStamped')) return 'Underskriften finns. Nu fattas en stämpel, och stämpelfärg.';
            if (at(gs, 'scene6_terrass') && !H(gs, 'tito_champagne')) return 'Pappret är klart. Kika gärna i ishinken innan ni åker till Dragan.';
            return 'Tillbaka till Dragan med rekvisitionen.';
        },
        (gs) => at(gs, 'scene4_medelhavet') ? (F(gs, 'medelMask') ? 'Täta sprickan i syrgasslangen med något klibbigt.' : 'Kabinen fylls av gas. Undersök syrgasmasken.') : null,
        // ---------------- Addis Abeba ----------------
        (gs) => {
            if (!at(gs, 'scene4_addis', 'scene7_')) return null;
            if (!F(gs, 'addisGreeted')) return 'Hälsa på kejsaren, på rätt sätt.';
            if (!F(gs, 'addisPhone')) return 'Det har ringt till Conny. Hovmästaren har guldtelefonen.';
            if (!F(gs, 'addisCooked')) return 'Be palatsköket om mild kokt potatis åt Conny.';
            if (!F(gs, 'addisAte')) return 'Maten står på det runda bordet i tronsalen.';
            if (!H(gs, 'selassie_amulett')) return at(gs, 'scene7_tradgard') ? 'Säg något vackert. På det språk du kan bäst.' : 'Gå ut i trädgården medan Conny vilar.';
            return 'Dunderbönorna vaknar. Tillbaka till Conny!';
        },
        // ---------------- Katanga och gränsen ----------------
        (gs) => {
            if (!at(gs, 'scene4_katanga')) return null;
            if (!F(gs, 'katangaBalder')) return 'De tror att ni är ett ufo. Hitta något som lyser.';
            if (!F(gs, 'katangaMic')) return H(gs, 'tito_champagne') ? 'Mikrofonen glappar. Prova något tungt från Belgrad.' : 'Mikrofonen glappar. Knacka med något av mässing.';
            return 'Läs upp ultimatumet.';
        },
        (gs) => {
            if (!at(gs, 'scene4_gransen')) return null;
            if (F(gs, 'gransDone')) return null;
            if (F(gs, 'gransCuffsOpen')) return 'Sätt handbojorna på legosoldaterna.';
            if (H(gs, 'yale_nyckel')) return 'Lås upp handbojorna i lådan.';
            if (!F(gs, 'gransNeedKey')) return 'Lås upp Yale-handbojorna i lådan.';
            if (F(gs, 'gransRestless') && !F(gs, 'gransCalm')) return 'Legosoldaterna blir oroliga. Ge kollegan något att bjuda på.';
            return H(gs, 'fallkniv') ? 'Sprätta upp byxfickan.' : 'Nyckeln sitter i byxfodret. Hitta något vasst.';
        }
    );
})();
