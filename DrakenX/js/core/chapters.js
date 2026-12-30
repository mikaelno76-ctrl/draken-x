/**
 * ============================================================================
 * DRAKEN X: TORS VREDE (1961) — KAPITEL & MÅL (chapters.js)
 *
 * Chapters.of(sceneId)  -> vilket kapitel en scen hör till (styr kapitelkorten)
 * Objectives.current()  -> en rad om vad som ska göras härnäst (visas vid MÅL)
 *
 * Målraden räknas fram ur flaggor och väska, i berättelsens ordning. Vill man
 * ändra en ledtråd räcker det att ändra texten här.
 * ============================================================================
 */
window.Chapters = {
    list: [
        { id: 'prolog', kicker: 'Prolog', title: 'Skuggorna över Katanga', scenes: ['scene0_intro'] },
        { id: 'villan', kicker: 'Kapitel 1', title: 'En nyckel som sitter fast', prefix: ['scene1_', 'villa_'] },
        { id: 'linkoping', kicker: 'Kapitel 2', title: 'Linköping by night', prefix: ['scene2_'] },
        { id: 'hangaren', kicker: 'Kapitel 3', title: 'Tors Vrede', prefix: ['scene3_'] },
        { id: 'kobenhavn', kicker: 'Kapitel 4', title: 'Chocken över Köpenhamn', scenes: ['scene5_flyg_kobenhavn', 'scene5_amalienborg', 'scene5_kampmann'] },
        { id: 'harpsund', kicker: 'Kapitel 5', title: 'En sladd som trasslat sig', scenes: ['scene5_harpsund', 'scene5_harpsund_inne', 'scene4_nordsjon', 'scene4_glapp'] },
        { id: 'bryssel', kicker: 'Kapitel 6', title: 'Rök över Bryssel', scenes: ['scene5_ambassad', 'scene5_flyg_bryssel', 'scene4_bryssel', 'scene5_brysselkvall'] },
        { id: 'ovala', kicker: 'Kapitel 7', title: 'En kaffekanna i Ovala rummet', scenes: ['scene5_ovala', 'scene4_fantomer'] },
        { id: 'belgrad', kicker: 'Kapitel 8', title: 'Ajvarfällan i Belgrad', scenes: ['scene4_belgrad'], prefix: ['scene6_'] },
        { id: 'addis', kicker: 'Kapitel 9', title: 'Fönsterkitt, kryddhylla och en kunglig amulett', scenes: ['scene4_medelhavet', 'scene4_addis'], prefix: ['scene7_'] },
        { id: 'katanga', kicker: 'Kapitel 10', title: 'Slaget om Katanga', scenes: ['scene4_flyg_katanga', 'scene4_robot', 'scene4_laserminne', 'scene4_laserskott', 'scene4_katanga'] },
        { id: 'lotteriet', kicker: 'Kapitel 11', title: 'Polislotteriet och en trång ylleuniform', scenes: ['scene8_lotteri', 'scene4_gransen'] },
        { id: 'epilog', kicker: 'Epilog', title: 'Uppgörelsen på Harpsund', scenes: ['scene4_harpsund'], prefix: ['scene8_epilog'] }
    ],
    of(sceneId) {
        return this.list.find(c => (c.scenes && c.scenes.includes(sceneId))) ||
            this.list.find(c => (c.prefix && c.prefix.some(p => sceneId.indexOf(p) === 0))) || null;
    }
};

window.Objectives = {
    /** Varje scen kan lägga en egen regel här: Objectives.rules.push(gs => text eller null). Första träffen vinner. */
    rules: [],
    current() {
        const gs = window.GameState;
        if (!gs) return '';
        for (const rule of this.rules) {
            let t = null;
            try { t = rule(gs); } catch (e) { t = null; }
            if (t) return t;
        }
        return '';
    }
};
