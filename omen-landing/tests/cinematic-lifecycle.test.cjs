const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');
function compile(file){return ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;}
function harness({broken=false,storage=false,pendingLoad=false,reduced=false,videoKind=null,autoStart=false}={}){
 let cursor=0,states=[],refs=[],effects=[],pending=[],tree,now=0,id=0,finals=[],reveals=0,audioStops=0,draws=[],audioTicks=[];
 const frames=new Map(),listeners=new Map();
 const react={useState(init){const n=cursor++;if(!(n in states))states[n]=typeof init==='function'?init():init;return[states[n],v=>{states[n]=typeof v==='function'?v(states[n]):v}];},useRef(value){const n=cursor++;return refs[n]??=( {current:value});},useCallback(fn,deps){const n=cursor++;if(!refs[n]||deps.some((v,i)=>v!==refs[n].deps[i]))refs[n]={fn,deps};return refs[n].fn},useEffect(fn,deps){const n=cursor++;if(!effects[n]||deps.some((v,i)=>v!==effects[n].deps[i]))pending.push(()=>{effects[n]?.cleanup?.();effects[n]={deps,cleanup:fn()}})}};
 const document={body:{style:{overflow:'auto'}},hidden:false,addEventListener:(k,v)=>listeners.set(k,v),removeEventListener:k=>listeners.delete(k)};
 const media={matches:reduced,addEventListener:(k,v)=>listeners.set('motion',v),removeEventListener:()=>listeners.delete('motion')};
 const canvas={getContext:()=>({drawImage:(_image,x,y)=>draws.push([x,y])})};
 const video={currentTime:0,play(){return Promise.resolve()},canPlayType(){return 'probably'},pause(){},load(){},removeAttribute(){},muted:true};
 const jsx=(type,props)=>{if(props.ref){props.ref.current=type==='canvas'?canvas:type==='video'?video:{style:{}};}return{type,props}};
 const playback={};vm.runInNewContext(compile('src/cinematic/playback.ts'),{exports:playback,sessionStorage:{getItem(){if(storage)throw Error();return null},setItem(){if(storage)throw Error()}}});
 const audio={unlock(){},mute(){},tick(ms){audioTicks.push(ms)},pause(){},resume(){},stop(){audioStops++}};
 const context={exports:{},window:{matchMedia:()=>media},document,performance:{now:()=>now},requestAnimationFrame:fn=>{frames.set(++id,fn);return id},cancelAnimationFrame:id=>frames.delete(id),fetch:async()=>pendingLoad?new Promise(()=>{}):({ok:!broken,json:async()=>({productionVideo:videoKind==='master'?{mp4:'/master.mp4'}:null,referenceVideo:videoKind==='reference'?{mp4:'/reference.mp4'}:null})}),AbortController,Image:class{async decode(){}},require(name){if(name==='react')return react;if(name==='react/jsx-runtime')return{jsx,jsxs:jsx};if(name==='lucide-react')return{};if(name.endsWith('/playback'))return playback;if(name.endsWith('/sound'))return{createIntroSound:()=>audio};throw Error(name)}};
 vm.runInNewContext(compile('src/components/OmenOpeningSequence.tsx'),context);
 function render(){cursor=0;tree=context.exports.OmenOpeningSequence({onComplete:(...args)=>finals.push(args),onReveal:()=>reveals++,autoStart});const run=pending;pending=[];run.forEach(fn=>fn());}
 function find(node,predicate){if(!node||typeof node!=='object')return; if(predicate(node))return node;for(const child of [node.props?.children].flat(Infinity)){const match=find(child,predicate);if(match)return match;}}
 render();
 return {render,finals,draws,audioTicks,video,endVideo(){video.onended?.();render()},get reveals(){return reveals},get audioStops(){return audioStops},get frames(){return frames.size},get overflow(){return document.body.style.overflow},get state(){return tree.props['data-intro-state']},async enter(){find(tree,n=>n.type==='button'&&n.props.className?.includes('btn-primary')).props.onClick();render();await new Promise(resolve=>setImmediate(resolve));render()},step(ms){now+=ms;const run=[...frames.values()];frames.clear();run.forEach(fn=>fn(now));render()},escape(){listeners.get('keydown')?.({key:'Escape'});render()},hide(value){document.hidden=value;listeners.get('visibilitychange')?.()},unmount(){effects.forEach(e=>e?.cleanup?.())}};
}
test('actual component keeps one clock through loading/playing/reveal and cancels on unmount',async()=>{
 const h=harness();assert.equal(h.overflow,'hidden');await h.enter();assert.equal(h.state,'playing');assert.equal(h.frames,1);
 for(let i=0;i<12;i++)h.step(350);
 assert.equal(h.state,'revealing');assert.equal(h.reveals,1);assert.equal(h.frames,1);h.step(600);assert.equal(h.state,'completed');assert.equal(h.finals.length,1);assert.equal(h.frames,0);h.escape();assert.equal(h.finals.length,1);h.unmount();assert.equal(h.overflow,'auto');
});
test('hidden tab freezes playback and resume preserves reference position',async()=>{
 const h=harness();await h.enter();h.step(350);const before=h.draws.length;h.hide(true);h.step(10000);assert.equal(h.draws.length,before);assert.equal(h.state,'playing');h.hide(false);h.step(350);assert.equal(h.state,'playing');assert.equal(h.draws.length,before+1);h.unmount();assert.equal(h.frames,0);
});
test('Escape during playback stops audio and cannot finalize twice',async()=>{
 const h=harness();await h.enter();h.escape();h.escape();assert.equal(h.finals.length,1);assert.equal(h.state,'skipped');assert.ok(h.audioStops>0);h.unmount();assert.equal(h.frames,0);
});
test('failed manifest reveals the site once and cancels pending callbacks on removal',async()=>{
 const h=harness({broken:true});await h.enter();assert.equal(h.state,'failed');assert.equal(h.finals.length,1);h.unmount();assert.equal(h.frames,0);assert.equal(h.overflow,'auto');
});

test('load watchdog releases the hero after eight seconds without progress',async()=>{
 const h=harness({pendingLoad:true});await h.enter();assert.equal(h.state,'loading');h.step(8001);assert.equal(h.state,'failed');assert.equal(h.finals.length,1);h.unmount();assert.equal(h.frames,0);
});
test('reduced motion skips the attack without starting a clock',async()=>{
 const h=harness({reduced:true});await h.enter();assert.equal(h.state,'skipped');assert.equal(h.frames,0);assert.equal(h.finals.length,1);assert.equal(h.finals[0][0],true);h.unmount();
});
test('reduced motion with autoStart skips immediately without starting playback',async()=>{
 const h=harness({reduced:true,autoStart:true,videoKind:'reference'});
 assert.equal(h.state,'loading');
 await new Promise(resolve=>setImmediate(resolve));
 h.render();
 assert.equal(h.state,'skipped');assert.equal(h.frames,0);assert.equal(h.finals.length,1);assert.equal(h.finals[0][0],true);h.unmount();
});

test('interpolated video uses actual media time for sound, never the sparse frame canvas',async()=>{
 const h=harness({videoKind:'reference'});await h.enter();assert.equal(h.state,'playing');h.video.currentTime=2.45;h.step(16);assert.equal(h.audioTicks.at(-1),2450);assert.equal(h.draws.length,0);h.step(700);assert.equal(h.audioTicks.at(-1),2450);h.endVideo();assert.equal(h.state,'revealing');h.step(600);assert.equal(h.finals.length,1);h.unmount();assert.equal(h.frames,0);
});
test('production master retains embedded audio and never runs reference synthesis',async()=>{
 const h=harness({videoKind:'master'});await h.enter();h.video.currentTime=2.45;h.step(16);assert.equal(h.audioTicks.length,0);assert.ok(h.audioStops>0);h.unmount();
});

test('button-triggered possession starts immediately without a second entry gate',async()=>{
 const h=harness({videoKind:'reference',autoStart:true});assert.equal(h.state,'loading');await new Promise(resolve=>setImmediate(resolve));h.render();assert.equal(h.state,'playing');h.video.currentTime=2;h.step(16);assert.equal(h.draws.length,0);assert.equal(h.audioTicks.at(-1),2000);h.escape();assert.equal(h.finals.length,1);h.unmount();assert.equal(h.frames,0);
});
