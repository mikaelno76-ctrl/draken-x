// Testkör originalscenernas Three.js-objekt, händelser och dialog med virtuell klocka.
// Grafikdrivrutin, ljudutgång och webbläsarens layout ingår inte.
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root,f), 'utf8');
global.THREE = require(process.env.THREE_PATH || 'three');
if (THREE.REVISION !== '128') throw Error('Testerna kräver three@0.128.0');
global.window = global;
global.self = global;
global.__FAST = true;
const timers = new Map(), noop = () => {};
let nextId = 0;
global.setTimeout = fn => { timers.set(++nextId,fn); return nextId; };
global.clearTimeout = id => timers.delete(id);
global.setInterval = () => ++nextId;
global.clearInterval = global.requestAnimationFrame = global.addEventListener = noop;
const gradient = { addColorStop: noop };
const ctx = new Proxy({}, {get(t,k){
    if (k in t) return t[k];
    if (k === 'createImageData' || k === 'getImageData')
        return (w,h) => ({data:new Uint8ClampedArray((w || 0)*(h || 0)*4),width:w,height:h});
    if (k === 'measureText') return s => ({width:String(s).length * 8});
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => gradient;
    if (k === 'createPattern') return () => ({});
    return noop;
}});
function el(){
    return {getContext:type => type === '2d' ? ctx : null, getBoundingClientRect:()=>({width:1280,height:1024,left:0,top:0}),
        style:{}, classList:{add:noop, remove:noop, toggle:noop}, addEventListener:noop, width:1280, height:1024};
}
const elems = {};
global.document = {body:el(), getElementById:id => elems[id] ||= el(), createElement:el, addEventListener:noop};
global.localStorage = {db:{}, setItem(k,v){this.db[k]=v;}, getItem(k){return this.db[k] ?? null;}};
const sources = [...read('index.html').matchAll(/<script src="(js\/[^"]+)"/g)].map(x=>x[1]);
for (const f of sources) vm.runInThisContext(read(f), {filename:f});
window.AudioEngine = {playSFX:noop, startAmbience:noop};
Renderer.init();
UI.init();
Engine.started = true;
const fresh = Engine.initialFlags = {...GameState.flags};
function flush(until){
    let n=0;
    while (timers.size && n++ < 1000) {
        if (until?.()) return;
        const [id,fn] = timers.entries().next().value;
        timers.delete(id);
        fn();
    }
    if(n>=1000) throw Error('Tillståndet stabiliserades inte');
}
function reset(){
    VoiceEngine.stop();
    VoiceEngine.synth = null;
    GameState.settings.voiceEnabled = GameState.settings.sfxEnabled = false;
    GameState.flags = {...fresh};
    GameState.inventory = [];
    GameState._mainInventory = null;
    GameState.altInventories = {};
    GameState.entryFrom = null;
    localStorage.db = {};
    Engine.devMode = false;
    Engine.log = [];
    MJ.P = MJ.view = null;
    Renderer.radio = false;
    timers.clear();
}
module.exports = {reset,flush,elems};
