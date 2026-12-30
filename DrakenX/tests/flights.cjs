const {reset,flush} = require('./runtime.cjs');
const assert = require('node:assert/strict');

// Kör de riktiga flygscenerna med spelets inbyggda provflygare.
function fly(from,to) {
    assert.equal(GameState.currentScene,from);
    let frames=0;
    for (; frames<18000 && GameState.currentScene!==to; frames++) {
        const s=Engine.activeSceneObj;
        s.update(1/60,frames*1000/60);
        if (frames%30===0) UI.render();
        flush();
    }
    console.log('  Flygning', from, '→', GameState.currentScene, frames, 'bildsteg');
    assert.equal(GameState.currentScene,to);
    if(from==='scene4_flyg_katanga') assert(GameState.flags.robotenKlar && GameState.flags.ravinenKlar);
}

module.exports={fly};
if(require.main===module) {
    for(const [from,to] of [
        ['scene5_flyg_kobenhavn','scene5_amalienborg'],
        ['scene5_flyg_bryssel','scene5_brysselkvall'],
        ['scene4_flyg_katanga','scene4_katanga']
    ]) {
        reset();
        Engine.loadScene(from);
        flush();
        fly(from,to);
    }
}
