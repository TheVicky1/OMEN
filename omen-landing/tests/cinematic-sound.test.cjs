const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');
function setup(){
 const gains=[];let starts=0,closes=0;
 const param=()=>({value:0,setValueAtTime(v){this.value=v},cancelScheduledValues(){},exponentialRampToValueAtTime(v){this.value=v}});
 const node=()=>({connect(){return this},disconnect(){}});
 class AudioContext{currentTime=0;destination={};createGain(){const gain={...node(),gain:param()};gains.push(gain);return gain}createOscillator(){return{...node(),frequency:param(),start(){starts++},stop(){}}}resume(){return Promise.resolve()}suspend(){return Promise.resolve()}close(){closes++;return Promise.resolve()}}
 const api={};vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/cinematic/sound.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports:api,AudioContext});
 return{sound:api.createIntroSound(),gains,get starts(){return starts},get closes(){return closes}};
}
test('sound mute immediately gates active sources; stop closes the owned context',()=>{
 const h=setup();h.sound.unlock();h.sound.mute(false);h.sound.tick(350);assert.equal(h.starts,1);assert.ok(h.gains[0].gain.value>0);h.sound.mute(true);assert.equal(h.gains[0].gain.value,0);h.sound.tick(1050);assert.equal(h.starts,1);h.sound.stop();h.sound.stop();assert.equal(h.closes,1);
});
test('skipped or late sound cues do not pile up after a slow browser frame',()=>{
 const h=setup();h.sound.unlock();h.sound.mute(false);h.sound.tick(2950);assert.equal(h.starts,1);h.sound.tick(3000);assert.equal(h.starts,1);h.sound.stop();
});
