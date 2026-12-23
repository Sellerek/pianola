const {SONGS,parsePhrase}=require(__dirname+'/../songs.js'),{Detector}=require(__dirname+'/../detector.js');
const assert=require('assert'),sr=48000;
for(const s of SONGS)s.phrases.forEach((p,i)=>{const q=parsePhrase(p),bars={};q.raw.forEach(n=>{bars[n.bar]=(bars[n.bar]||0)+n.dur;assert(n.midi>=s.low&&n.midi<=s.high)});const nb=Object.keys(bars).length;assert(nb>=4&&nb<=8);assert.equal(q.chords.length,nb);for(const b in bars)assert.equal(bars[b],s.meter,s.id+i+' '+b)});
// Akordy znane odtwarzaczowi; bez "^" wyższy dźwięk = wyższy palec, ten sam dźwięk = ten sam palec.
for(const s of SONGS)s.phrases.forEach((p,i)=>{const {raw,chords}=parsePhrase(p);chords.forEach(c=>c.split('-').forEach(x=>assert('CFG'.includes(x))));raw.forEach((n,j)=>{const q=raw[j-1];assert(n.finger>=1&&n.finger<=5);if(q&&!n.move)assert.equal(Math.sign(n.midi-q.midi),Math.sign(n.finger-q.finger),`palce ${s.id} fraza ${i+1} nuta ${j+1}`)})});
const PETS=new Function(require('fs').readFileSync(__dirname+'/../art.js','utf8')+';return PETS')();
assert(PETS.length>=SONGS.reduce((a,s)=>a+s.phrases.length+1,0),'za mało zwierzaków');assert.equal(new Set(PETS.map(p=>p[0])).size,PETS.length);
const c=SONGS[1].phrases.flatMap(p=>parsePhrase(p).raw).map(n=>n.name+n.oct+':'+n.dur).join(' ');
assert.equal(c,'G4:1.5 A4:0.5 G4:1 E4:3 G4:1.5 A4:0.5 G4:1 E4:3 D5:2 D5:1 H4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 H4:0.5 A4:1 G4:1.5 A4:0.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 H4:0.5 A4:1 G4:1.5 A4:0.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:0.5 H4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:0.5 D4:1 C4:3 C4:3');
function synth(seq,kind,noise,detune=0){const len=seq.reduce((a,n)=>a+n[1],0)+1,o=new Float32Array(len*sr);let t=.4;for(const [m,d] of seq){const f=440*2**((m+detune-69)/12),hold=d*.9;for(let i=0;i<(hold+.3)*sr;i++){const x=i/sr;let e=Math.min(1,x/.006)*(x>hold?Math.exp(-(x-hold)*25):1);if(kind=='piano')e*=Math.exp(-x*2.2);const h=kind=='piano'?[1,.5,.3,.15]:[1,.7,.6,.5,.35,.2];let v=0;h.forEach((a,k)=>v+=a*Math.sin(2*Math.PI*f*(k+1)*x+k));const j=Math.floor(t*sr)+i;if(j<o.length)o[j]+=.06*e*v}t+=d}for(let i=0;i<o.length;i++)o[i]+=noise*(Math.random()*2-1);return o}
function run(a,off=0){const d=new Detector(sr);d.offset=off;const out=[];for(let i=0;i+2048<a.length;i+=800){const e=d.process(a.subarray(i,i+2048),i/sr*1000);if(e)out.push(e.note)}return out}
// Bez argumentów wszystko; `node test/unit.js organ 0.004` = jeden wariant (można puścić równolegle).
// Trzeci argument = id wybranych piosenek po przecinku.
const [,,K,N,ID]=process.argv;
if(require.main===module)for(const kind of K?[K]:['piano','organ'])for(const noise of N?[+N]:[0,.004]){
 const scale=[];for(let m=60;m<=77;m++)scale.push([m,.5],[m,.5]);
 const r=run(synth(scale,kind,noise));console.log(kind,noise,'skala x2',JSON.stringify(r)===JSON.stringify(scale.map(x=>x[0]))?'OK':r.join(' '));
 for(const s of SONGS.filter(s=>!ID||ID.split(',').includes(s.id))){const seq=s.phrases.flatMap(p=>parsePhrase(p).raw).filter(n=>!n.tie).map(n=>[n.midi,n.dur*60/s.bpm]);const r=run(synth(seq,kind,noise,.3),.3);console.log(' ',s.id,JSON.stringify(r)===JSON.stringify(seq.map(x=>x[0]))?'OK '+r.length:'\n'+seq.map(x=>x[0]).join(' ')+'\n'+r.join(' '))}}
module.exports={synth};
