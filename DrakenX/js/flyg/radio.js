/** Bara för det illustrerade läget. Samma scengränser och sparfiler som i 3D.
 * Flygningarna berättas genom radion, med vägval på platsen för styrmomenten. */
(() => {
    'use strict';
    const episodes = {};
    function episode(id, intro, options, ending, destination, flag) {
        episodes[id] = {
            init() {
                Renderer.clearScene();
                GameState.webgl.cameraMode = 'cutscene_3d';
                GameState.entryFrom = null;
            },
            onEnter() {
                const c = SceneKit.makeCtx();
                const proceed = () => c.seq(ending, () => {
                    if (flag) c.set(flag);
                    c.go(destination);
                });
                const ask = () => c.choose(options.map(([choice, reply, retry]) => [
                    choice, () => c.seq([reply], retry ? ask : proceed)
                ]));
                c.seq(intro, options.length ? ask : proceed);
            }
        };
    }

    episode('scene5_flyg_kobenhavn', [
        ['conny', 'Köpenhamn rakt fram! Va har du för riktmärke på kartan, Lasse?'],
        ['lasse', 'Jag har två kyrktorn, en spårvagn och en flottfläck över halva Själland.']
    ], [
        ['Följ spårvagnen', ['conny', 'Den svänger ju vid varenda hållplats! Ja tar hamnen i stället.']],
        ['Ta sikte på hamnen', ['lasse', 'Där ligger slottet! Conny, hur fort går det egentligen?']]
    ], [
        ['berattare', 'Tors Vrede passerade ljudvallen. I hela Köpenhamn gav fönsterrutorna upp på en och samma gång.'],
        ['berattare', 'Tjugo minuter tidigare, på Amalienborg, var allt fortfarande helt.']
    ], 'scene5_amalienborg');

    episode('scene5_flyg_bryssel', [
        ['lasse', 'Bryssel under oss. Alla där nere läser samma sorgliga nyhet om Dag Hammarskjöld.'],
        ['conny', 'Vi kunde skriva nåt åt dom i himlen. Vi har ju röken.']
    ], [
        ['Skriv DAG över Grand-Place', ['conny', 'Ett D med en loop. A går lätt. Å så ett G.']],
        ['Skriv hela efternamnet', ['lasse', 'Då får vi börja borta i Holland. Vad sägs om tre bokstäver?'], true]
    ], [
        ['lasse', 'Jag tror han hade sagt att loopen var onödig. Och sedan hade han stått kvar och tittat ändå.'],
        ['berattare', 'På Grand-Place började folk peka uppåt.']
    ], 'scene5_brysselkvall');

    episode('scene4_flyg_katanga', [
        ['lasse', 'Katanga. Radarn sveper över ravinen. Ser du floden, Conny?']
    ], [
        ['Stig över bergskammen', ['conny', 'Då får dom syn på oss direkt. Har du nån annan idé?'], true],
        ['Följ floden genom ravinen', ['conny', 'Håll i atlasen. Nu tar vi kurvorna som på flippern!']]
    ], [
        ['berattare', 'Tors Vrede följde det silverblanka bandet mellan de röda klipporna. Vid sista kröken öppnade sig himlen.']
    ], 'scene4_robot', 'ravinenKlar');
    episode('scene4_robot', [
        ['lasse', 'Conny! En robot rakt bakom oss!']
    ], [
        ['Låt Conny göra kobran', ['conny', 'Håll i dej. De här bromsarna har dom inte provat på besiktningen!']]
    ], [
        ['lasse', 'Den flög förbi! Nu är den framför oss! Men vad står det under tejpen på spaken?']
    ], 'scene4_laserminne');
    episode('scene4_laserminne', [
        ['berattare', 'Tre månader tidigare. På ritkontoret visade doktor Ragnarök sin senaste uppfinning.'],
        ['ragnarok', 'En stråle av ljus. Inga patroner, bara ljus.']
    ], [], [
        ['overste', 'Vem tände min cigarr?'],
        ['konstruktor', 'Förvaltningen godkänner bara kulspruta.'],
        ['ragnarok', 'Då skriver vi kulspruta. Med tejp.']
    ], 'scene4_laserskott');
    episode('scene4_laserskott', [
        ['lasse', 'Under tejpen står det LASER. Pricken i siktet slutar röra sig.']
    ], [
        ['Tryck in knappen', ['berattare', 'Ett kort ljussken. Sedan var himlen tom.']]
    ], [
        ['conny', 'Va VA dä för en kulspruta?!'],
        ['lasse', 'Ljus, Conny. Ljus.']
    ], 'scene4_katanga', 'robotenKlar');
    window.RadioFlights = episodes;
})();
