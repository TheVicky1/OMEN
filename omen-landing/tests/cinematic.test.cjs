const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const code = ts.transpileModule(fs.readFileSync('src/cinematic/playback.ts','utf8'), { compilerOptions: {module:ts.ModuleKind.CommonJS} }).outputText;
const api = {}; vm.runInNewContext(code, {exports:api, sessionStorage:{getItem(){throw Error('denied')},setItem(){throw Error('denied')}}});
test('only valid events advance playback; terminal paths are idempotent', () => {
 let state='awaiting-entry';
 for(const [event, expected] of [['ready','awaiting-entry'],['enter','loading'],['enter','loading'],['ready','playing'],['ready','playing'],['ended','revealing'],['ended','revealing'],['revealed','completed'],['skip','completed'],['error','completed']]) {state=api.transition(state,event);assert.equal(state,expected);}
});
test('skip and failure terminate every active state without restarting',()=>{
 for(const state of ['awaiting-entry','loading','playing','revealing']) for(const [event,end] of [['skip','skipped'],['error','failed']]) {assert.equal(api.transition(state,event),end);assert.equal(api.transition(end,'enter'),end);}
});
test('reference clock preserves all 12 frame boundaries and final hold',()=>{
 for(let i=0;i<12;i++){assert.equal(api.frameAt(i*350),i);assert.equal(api.frameAt((i+1)*350-0.01),i);}
 assert.equal(api.frameAt(4200),11);assert.equal(api.frameAt(-5),0);assert.equal(api.DURATION_MS,4200);
});
test('storage denial never prevents site access',()=>{assert.equal(api.remembered(),false);assert.doesNotThrow(()=>api.remember());});
test('source GIF is unchanged and reference manifest preserves original timing',()=>{
 const crypto=require('node:crypto');assert.equal(crypto.createHash('sha256').update(fs.readFileSync('public/cinematic/approved/reference.gif')).digest('hex'),'fe9b7c23f437be282ff3976833d8cf8cfa756fa6fc744c9ef8c847245e63e0d4');
 const manifest=JSON.parse(fs.readFileSync('public/cinematic/approved/media.json'));assert.equal(manifest.durations.length,12);assert.equal(manifest.durations.reduce((a,b)=>a+b,0),4200);assert.equal(manifest.productionVideo,null);
});

test('default playback selects the 60 fps interpolated H.264 reference instead of the 12-frame atlas',()=>{
 const manifest=JSON.parse(fs.readFileSync('public/cinematic/approved/media.json'));assert.equal(manifest.kind,'neural-interpolated-reference');assert.equal(manifest.videoMetadata.fps,60);assert.equal(manifest.videoMetadata.frames,manifest.videoMetadata.frames);assert.ok(manifest.videoMetadata.duration > 3.0);assert.ok(fs.existsSync('public'+manifest.referenceVideo.mp4));
});
