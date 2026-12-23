{
const $ = id => document.getElementById(id);
const COL = {C:'#ff6b5e',D:'#ff9f40',E:'#ffd23f',F:'#74d66b',G:'#4fd0e0',A:'#8fa8ff',H:'#f093d8'};
const store = {get(){ try { return JSON.parse(localStorage.pianola||'{}') } catch { return {} } }, set(){ try { localStorage.pianola = JSON.stringify(S) } catch {} }};
const S = migrate(Object.assign({voice:true, view:'both', input:null, offset:null}, store.get()));
Object.defineProperty(S, 'stars', {get:() => S.profiles.find(p => p.id === S.cur).stars});   // niewyliczalne: nie trafia do zapisu
store.set(); navigator.storage?.persist?.().catch(()=>{});
const started = Date.now(); let restShown = false;

/* ---------- dźwięk ---------- */
let ac, master;
function audio(){
  if (!ac){ ac = new (window.AudioContext||window.webkitAudioContext)(); master = ac.createDynamicsCompressor(); master.connect(ac.destination); }
  if (ac.state !== 'running') ac.resume().catch(()=>{});
  if (navigator.audioSession) try { navigator.audioSession.type = stream ? 'play-and-record' : 'playback' } catch {}
  return ac;
}
let voices = [];
function tone(midi, at, dur, vol=.25){
  const f = 440*2**((midi-69)/12);
  [[1,1],[2,.35],[3,.12]].forEach(([h,a]) => { const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = f*h; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol*a, at+.008); g.gain.exponentialRampToValueAtTime(vol*a*.25, at+Math.max(.1,dur)); g.gain.linearRampToValueAtTime(0, at+dur+.12);
    o.connect(g).connect(master); o.start(at); o.stop(at+dur+.15); voices.push(o); o.onended = () => { voices = voices.filter(v => v !== o) }; });
}
const hush = () => { voices.forEach(o => { try { o.stop() } catch {} }); voices = [] };

/* ---------- lektor ---------- */
let talkUntil = 0, plVoice; const syn = window.speechSynthesis;
function pickVoice(){ plVoice = syn?.getVoices().find(v => /^pl/i.test(v.lang)) }
if (syn){ pickVoice(); syn.addEventListener?.('voiceschanged', pickVoice); }
const NAMES = {C:'ce',D:'de',E:'e',F:'ef',G:'gie',A:'a',H:'ha'};
function say(text){
  if (!S.voice || !syn || !plVoice) return;
  syn.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'pl-PL'; u.voice = plVoice; u.rate = .9;
  talkUntil = performance.now() + 900 + text.length*95;           // mikrofon nie słucha lektora
  u.onend = u.onerror = () => { talkUntil = Math.min(talkUntil, performance.now()+250) };
  syn.speak(u);
}

/* ---------- mikrofon ---------- */
let stream, source, analyser, det, buf, calib = null, micStart = 0, noise = [];
async function micOn(){
  if (stream) return;
  const m = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false, noiseSuppression:false, autoGainControl:false}});
  stream = m; audio();
  source = ac.createMediaStreamSource(m); const mute = ac.createGain(), hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 100;
  analyser = ac.createAnalyser(); analyser.fftSize = 2048; mute.gain.value = 0;
  source.connect(hp).connect(analyser).connect(mute).connect(ac.destination);   // Safari przetwarza tylko graf podłączony do wyjścia
  buf = new Float32Array(2048); det = new Detector(ac.sampleRate); det.offset = S.offset||0; micStart = performance.now(); noise = [];
}
function micOff(){ stream?.getTracks().forEach(t => t.stop()); source?.disconnect(); stream = source = analyser = null; $('mic').classList.remove('on'); }
function listen(t){
  if (!analyser) return;
  analyser.getFloatTimeDomainData(buf);
  if (t < talkUntil || G.mode === 'listen'){ det.reset(); return; }
  if (t-micStart > 250 && noise.length < 25){ noise.push(Detector.rms(buf)); if (noise.length === 25) det.threshold = Math.min(.02, Math.max(.004, noise.sort((a,b)=>a-b)[8]*3)); }
  const e = det.process(buf, t);
  $('mic').firstElementChild.style.transform = `scaleY(${Math.min(1, Math.sqrt(det.level)*2.2)})`;
  if (e) calib ? calib(e.raw) : play(e.note, false);
}

/* ---------- stan gry ---------- */
const G = {song:null, part:0, notes:[], raw:[], chords:[], beats:0, i:0, pos:0, mode:'learn', errs:0, bad:0, flash:null, wrong:null, t0:0, lastOk:null, lastOkT:0};
const isWhole = () => G.part === G.song.phrases.length;
const key = p => G.song.id + ':' + p;
function load(part){
  G.part = part; G.raw = []; G.notes = []; G.chords = []; G.beats = 0;
  (isWhole() ? G.song.phrases : [G.song.phrases[part]]).forEach(p => { const q = parsePhrase(p), bars = G.beats/G.song.meter;
    q.raw.forEach(n => { n.beat += G.beats; n.bar += bars; if (n.tie){ G.notes.at(-1).dur += n.dur; n.of = G.notes.length-1; } else { n.of = G.notes.length; G.notes.push({...n}); } G.raw.push(n); });
    G.chords.push(...q.chords); G.beats += q.beats; });
  dots(); restart(true);
}
function restart(speak){
  hush(); Object.assign(G, {i:0, pos:-.6, mode:'learn', errs:0, bad:0, wrong:null, flash:null, lastOk:null});
  $('b-listen').textContent = 'Posłuchaj'; staffKey = ''; hint();
  if (speak) say(isWhole() ? 'A teraz cała piosenka!' : 'Zagraj ' + NAMES[G.notes[0].name]);
}
function hint(){ const n = G.notes[G.i]; $('tip').textContent = G.mode === 'listen' ? 'Słuchaj i patrz' : !n ? '' : n.move ? `Przesuń rękę: ${n.name}, palec ${n.finger}` : G.i === 0 ? `Zagraj ${n.name}, palec ${n.finger}` : ''; }
// Oktawa jest celowo pomijana: stare keyboardy bywają przesunięte, a mikrofon myli oktawy.
function play(midi, screen){
  if (G.mode !== 'learn' || $('play').hidden || !$('over').hidden) return;
  const n = G.notes[G.i], now = performance.now(); if (!n) return;
  const same = screen ? midi === n.midi : (midi-n.midi) % 12 === 0;
  if (same){
    G.flash = {midi:n.midi, t:now}; G.lastOk = n.midi; G.lastOkT = now; G.wrong = null; G.bad = 0; G.i++; hint();
    if (G.i === G.notes.length) setTimeout(finish, 900);
  } else {
    if (!screen && G.lastOk !== null && (midi-G.lastOk) % 12 === 0 && now-G.lastOkT < 450) return;   // wybrzmiewa poprzednia nuta
    let w = midi; if (!screen){ while (w > G.song.high) w -= 12; while (w < G.song.low) w += 12; }
    G.errs++; G.bad++; G.wrong = {midi:w, t:now};
    $('tip').textContent = `Szukaj: ${n.name}`; if (G.bad % 3 === 0) say('Szukaj ' + NAMES[n.name]);
  }
}
const ROOT = {C:48,F:53,G:55};
function demo(){
  if (G.mode === 'listen') return restart(false);
  if (G.i >= G.notes.length) return;
  audio(); syn?.cancel(); talkUntil = 0; hush(); G.mode = 'listen'; $('b-listen').textContent = 'Stop'; hint();
  const spb = 60/G.song.bpm; G.t0 = ac.currentTime + .7; G.pos = -.7/spb;
  G.notes.forEach(n => tone(n.midi, G.t0+n.beat*spb, n.dur*spb*.93, .3));
  G.chords.forEach((c,b) => { const q = c.split('-'); for (let k=0;k<G.song.meter;k++) (k % (G.song.meter/q.length) ? [4,7] : [0]).forEach(d => tone(ROOT[q[Math.floor(k*q.length/G.song.meter)]]+d, G.t0+(b*G.song.meter+k)*spb, spb*.8, k?.045:.09)); });
}
function finish(){
  if ($('play').hidden || G.i < G.notes.length) return;
  const r = G.errs/G.notes.length, st = r <= .1 ? 3 : r <= .35 ? 2 : 1, k = key(G.part), first = !S.stars[k];
  S.stars[k] = Math.max(st, S.stars[k]||0); store.set(); dots();
  const id = petOf(G.song, G.part), next = !isWhole(), rest = !restShown && Date.now()-started > 6e5; if (rest) restShown = true;
  say((first ? 'Brawo! Nowy zwierzak: ' + PETS[id][0] : 'Brawo!') + (rest ? '. Czas na przerwę!' : ''));
  open(`<h2>${first ? PETS[id][0]+' jest z tobą!' : 'Brawo!'}</h2>${pet(id,'big')}<div class="stars">${star(1)}${star(st>1)}${star(st>2)}</div>${rest?'<p>Czas na małą przerwę!</p>':''}<div class="row"><button data-a="again">Jeszcze raz</button>${next?'<button class="main" data-a="next">Dalej</button>':'<button class="main" data-a="home">Piosenki</button>'}</div>`,
    {again:() => restart(true), next:() => load(G.part+1), home});
}

/* ---------- okna ---------- */
function open(html, acts){
  $('box').innerHTML = html; $('over').hidden = false;
  $('box').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a){ $('over').hidden = true; acts[a]?.(); } };
  $('box').querySelector('.main')?.focus({preventScroll:true});
}
const petOf = (song, p) => SONGS.slice(0, SONGS.indexOf(song)).reduce((a,s) => a+s.phrases.length+1, 0) + p;
function album(){
  let h = ''; SONGS.forEach(s => { for (let p=0;p<=s.phrases.length;p++){ const got = S.stars[s.id+':'+p], i = petOf(s,p); h += `<div class="${got?'':'no'}">${pet(i)}${got?PETS[i][0]:'?'}</div>`; } });
  open(`<h2>Moje zwierzaki</h2><div class="album">${h}</div><div class="row"><button class="main" data-a="x">Wróć</button></div>`, {});
}
function chooseInput(then){
  say('Na czym gramy?');
  open(`<h2>Na czym gramy?</h2>${pet(0,'big')}<div class="row"><button class="main" data-a="mic">Prawdziwy keyboard</button><button data-a="screen">Klawisze na ekranie</button><button data-a="x">Wróć</button></div>`,
    {mic:() => startMic(then, true), screen:() => { S.input = 'screen'; store.set(); micOff(); then?.(); }});
}
async function startMic(then, force){
  audio();
  try { await micOn(); }
  catch (e) {
    const why = e.name === 'NotFoundError' ? 'Nie widzę mikrofonu.' : 'Mikrofon jest zablokowany. Rodzicu: w Safari dotknij ikony obok adresu, potem Mikrofon → Pozwól.';
    return open(`<h2>Nie słyszę keyboardu</h2><p>${why}</p><div class="row"><button class="main" data-a="retry">Spróbuj znowu</button><button data-a="screen">Klawisze na ekranie</button></div>`,
      {retry:() => startMic(then, force), screen:() => { S.input = 'screen'; store.set(); then?.(); }});
  }
  S.input = 'mic'; store.set();
  if (force || S.offset === null) calibrate(then); else then?.();
}
const FINDC = `<svg viewBox="0 0 294 110" style="width:min(430px,90%)" aria-hidden="true">${[...'CDEFGAH'].map((n,i)=>`<rect x="${i*42+1}" y="1" width="40" height="106" rx="6" fill="${'CEG'.includes(n)?COL[n]:'#fff'}" stroke="#17204a" stroke-width="2"/><text x="${i*42+21}" y="98" text-anchor="middle" font-size="22" font-weight="700" fill="#17204a">${n}</text>`).join('')}${[0,1,3,4,5].map(i=>`<rect x="${i*42+29}" y="1" width="26" height="64" rx="4" fill="#17204a"/>`).join('')}</svg>`;
// C, E, G muszą do siebie pasować; różnica od wzorca = przestrojenie keyboardu.
function calibrate(then){
  const names = ['C','E','G'], want = [0,4,7]; let step = 0, off = 0; det.offset = 0; det.reset();
  open(`<h2 id="ct">Zagraj C</h2><p id="cp">C jest tuż przed dwoma czarnymi klawiszami, na środku keyboardu.</p>${FINDC}<p>Włącz w keyboardzie zwykłe brzmienie „piano”, bez rytmu.</p><div class="row"><button data-a="x">Pomiń</button></div>`, {x:() => { calib = null; det.offset = S.offset||0; then?.(); }});
  say('Zagraj ce, na środku keyboardu');
  calib = raw => {
    if (step === 0){ off = raw-60; off -= 12*Math.round(off/12); step = 1; }
    else { const d = raw-off-60-want[step], err = d-12*Math.round(d/12);
      if (Math.abs(err) > .5){ if (Math.abs(raw-off-60-want[step-1] - 12*Math.round((raw-off-60-want[step-1])/12)) < .5) return; step = 0; $('cp').textContent = 'Spróbujmy jeszcze raz od C.'; } else step++; }
    if (step < 3){ $('ct').textContent = 'Zagraj ' + names[step]; return; }
    calib = null; S.offset = det.offset = off; store.set(); $('over').hidden = true; say('Słyszę cię!'); then?.();
  };
}

/* ---------- gracze i panel rodzica ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const count = p => Object.keys(p.stars).length;
const note = m => m ? `<p class="err" role="alert">${esc(m)}</p>` : '';
function who(){
  open(`<h2>Kto dziś gra?</h2><div class="players">${S.profiles.map(p => `<button data-a="${p.id}" class="${p.id === S.cur ? 'main' : ''}">${pet(p.pet)}<b>${esc(p.name)}</b><small>Zwierzaki: ${count(p)}</small></button>`).join('')}</div><div class="row"><button data-a="parent">Rodzic</button></div>`,
    {parent:gate, ...Object.fromEntries(S.profiles.map(p => [p.id, () => { S.cur = p.id; store.set(); home(); say('Cześć, ' + p.name + '!'); }]))});
}
// PIN chroni przed przypadkiem, nie jest zabezpieczeniem danych.
const pinBox = '<input id="pin" class="pin" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="PIN, 4 cyfry">';
const field = id => $(id).value.trim();
function gate(msg){
  if (!S.pin) return newPin();
  open(`<h2>Panel rodzica</h2><p>Podaj PIN.</p>${note(msg)}${pinBox}<div class="row"><button data-a="forgot">Nie pamiętam</button><button data-a="x">Wróć</button><button class="main" data-a="ok">Dalej</button></div>`,
    {ok:() => field('pin') === S.pin ? panel() : gate('To nie ten PIN.'), forgot:() => forgot(), x:who}); $('pin').focus();
}
function newPin(msg){
  open(`<h2>Ustaw PIN rodzica</h2><p>4 cyfry. Bez nich nie można dodawać ani usuwać graczy.</p>${note(msg)}${pinBox}<div class="row"><button data-a="x">Wróć</button><button class="main" data-a="ok">Zapisz</button></div>`,
    {ok:() => { const v = field('pin'); if (!/^\d{4}$/.test(v)) return newPin('PIN musi mieć 4 cyfry.'); S.pin = v; store.set(); panel('PIN zapisany.'); }, x:who}); $('pin').focus();
}
function forgot(msg){
  const a = 12+Math.floor(Math.random()*8), b = 13+Math.floor(Math.random()*7);
  open(`<h2>Pytanie dla dorosłego</h2><p>Ile to jest ${a} × ${b}?</p>${note(msg)}<input id="ans" class="pin" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Wynik"><div class="row"><button data-a="x">Wróć</button><button class="main" data-a="ok">Dalej</button></div>`,
    {ok:() => +field('ans') === a*b ? newPin() : forgot('Zły wynik, nowe pytanie.'), x:() => gate()}); $('ans').focus();
}
function panel(msg){
  const acts = {add:() => edit(), paste:() => paste(), pin:() => newPin(), x:() => { home(); who(); }};
  S.profiles.forEach(p => { acts['e'+p.id] = () => edit(p); acts['c'+p.id] = () => showCode(p); acts['d'+p.id] = () => remove(p); });
  open(`<h2>Panel rodzica</h2>${msg ? `<p role="status">${esc(msg)}</p>` : ''}<div class="plist">${S.profiles.map(p => `<div>${pet(p.pet)}<b>${esc(p.name)}</b><span><button data-a="e${p.id}">Zmień</button><button data-a="c${p.id}">Kod</button>${S.profiles.length > 1 ? `<button data-a="d${p.id}">Usuń</button>` : ''}</span></div>`).join('')}</div><div class="row"><button class="main" data-a="add">Dodaj gracza</button><button data-a="paste">Wklej kod</button><button data-a="pin">Zmień PIN</button><button data-a="x">Gotowe</button></div>`, acts);
}
function edit(p, msg, name = p?.name ?? '', av = p?.pet ?? S.profiles.length % 12){
  open(`<h2>${p ? 'Zmień gracza' : 'Nowy gracz'}</h2>${note(msg)}<input id="nm" maxlength="14" autocomplete="off" placeholder="Imię lub ksywka" aria-label="Imię lub ksywka" value="${esc(name)}"><div class="avatars">${PETS.slice(0,12).map((q,i) => `<label><input type="radio" name="av" value="${i}" ${i === av ? 'checked' : ''} aria-label="${q[0]}">${pet(i)}</label>`).join('')}</div><div class="row"><button data-a="x">Wróć</button><button class="main" data-a="ok">Zapisz</button></div>`,
    {x:() => panel(), ok:() => { const n = cleanName($('nm').value), a = +($('box').querySelector('[name=av]:checked')?.value ?? av);
      if (!n) return edit(p, 'Wpisz imię lub ksywkę.', '', a); if (S.profiles.some(q => q !== p && q.name.toLowerCase() === n.toLowerCase())) return edit(p, 'Taki gracz już jest.', n, a);
      if (p) Object.assign(p, {name:n, pet:a}); else S.profiles.push({id:newId(), name:n, pet:a, stars:{}}); store.set(); panel(p ? 'Zapisano.' : 'Dodano gracza: ' + n); }});
}
function remove(p){
  open(`<h2>Usunąć: ${esc(p.name)}?</h2>${pet(p.pet,'big')}<p>Znikną wszystkie zwierzaki tego gracza (${count(p)}). Tego nie da się cofnąć, chyba że masz jego kod.</p><div class="row"><button data-a="del">Usuń</button><button class="main" data-a="x">Zostaw</button></div>`,
    {x:() => panel(), del:() => { S.profiles = S.profiles.filter(q => q !== p); if (S.cur === p.id) S.cur = S.profiles[0].id; store.set(); panel('Usunięto gracza: ' + p.name); }});
}
function showCode(p, msg){
  open(`<h2>Kod gracza ${esc(p.name)}</h2><p>Skopiuj i wklej na drugim urządzeniu: Rodzic → Wklej kod. Zachowaj go też jako kopię zapasową. Kod zawiera imię i postępy.</p>${msg ? `<p role="status">${esc(msg)}</p>` : ''}<textarea id="code" readonly rows="4" aria-label="Kod gracza">${encodeProfile(p, SONGS)}</textarea><div class="row"><button data-a="x">Wróć</button><button class="main" data-a="copy">Kopiuj</button></div>`,
    {x:() => panel(), copy:async () => { let ok = false; $('code').select(); try { await navigator.clipboard.writeText($('code').value); ok = true; } catch { try { $('over').hidden = false; $('code').select(); ok = document.execCommand('copy'); } catch {} } showCode(p, ok ? 'Skopiowane!' : 'Zaznacz kod palcem i skopiuj.'); }});
}
function paste(msg, val = ''){
  open(`<h2>Wklej kod gracza</h2><p>Jeśli ten gracz już tu jest, zostaną lepsze wyniki z obu urządzeń.</p>${note(msg)}<textarea id="code" rows="4" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Kod gracza">${esc(val)}</textarea><div class="row"><button data-a="x">Wróć</button><button class="main" data-a="ok">Dodaj</button></div>`,
    {x:() => panel(), ok:() => { const v = $('code').value, p = decodeProfile(v, SONGS, PETS.length); if (!p) return paste('Kod jest niepełny albo zmieniony. Skopiuj go jeszcze raz.', v);
      const had = S.profiles.some(q => q.id === p.id), r = mergeProfile(S.profiles, p); store.set(); panel((had ? 'Połączono postępy: ' : 'Dodano gracza: ') + r.name); }}); $('code').focus();
}

/* ---------- ekrany ---------- */
function home(){
  hush(); syn?.cancel(); talkUntil = 0; calib = null; G.mode = 'learn'; micOff(); audioIdle(); $('play').hidden = true; $('home').hidden = false;
  const me = S.profiles.find(p => p.id === S.cur); $('b-who').innerHTML = pet(me.pet) + `<span>${esc(me.name)}</span>`; $('b-who').setAttribute('aria-label', 'Gracz: ' + me.name + '. Zmień');
  $('n-stick').textContent = Object.keys(S.stars).length;
  const lv = ['Łatwa','Średnia','Trudna'], order = SONGS.map((_,i) => i).sort((a,b) => lv.indexOf(SONGS[a].level)-lv.indexOf(SONGS[b].level) || a-b);
  $('songs').innerHTML = order.map(i => { const s = SONGS[i], n = s.phrases.length+1, d = Object.keys(S.stars).filter(k => k.startsWith(s.id+':')).length; return `<button class="song" data-s="${i}">${pet(petOf(s,n-1))}<div><strong>${s.title}</strong><span>${s.level} · ${d} z ${n}</span></div></button>`; }).join('');
}
const audioIdle = () => { if (navigator.audioSession) try { navigator.audioSession.type = 'playback' } catch {} };
function start(song){
  audio(); if (syn && S.voice){ syn.cancel(); syn.speak(new SpeechSynthesisUtterance(' ')); }
  const go = () => { G.song = song; $('home').hidden = true; $('play').hidden = false; $('mic').classList.toggle('on', !!stream); view(); let p = 0; while (p < song.phrases.length && S.stars[song.id+':'+p]) p++; load(p); navigator.wakeLock?.request('screen').catch(()=>{}); };
  if (S.input === 'mic') startMic(go); else if (S.input === 'screen') go(); else chooseInput(go);
}
function dots(){ $('dots').innerHTML = [...G.song.phrases, 0].map((_,p) => `<button class="dot ${S.stars[key(p)]?'done':''} ${p===G.part?'on':''}" data-p="${p}">${p<G.song.phrases.length?p+1:'Całość'}</button>`).join(''); }
const VIEWS = {both:'Klocki + nuty', blocks:'Klocki', notes:'Nuty'};
function view(){ $('play').className = 'screen ' + S.view; $('b-view').textContent = VIEWS[S.view]; staffKey = ''; }

/* ---------- pięciolinia (VexFlow) ---------- */
let staffKey = '';
function staff(cur){
  if (S.view === 'blocks') return;
  const page = Math.floor((G.raw.find(n => n.of === cur) || G.raw.at(-1)).bar/4), el = $('staff'), W = el.clientWidth, H = el.clientHeight, k = [G.part,page,cur,W,H].join();
  if (k === staffKey || !W) return; staffKey = k; el.textContent = '';
  const F = (window.Vex.Flow || window.Vex), z = Math.min(H/128, W/560), w = W/z, r = new F.Renderer(el, F.Renderer.Backends.SVG); r.resize(W, H);
  const c = r.getContext(); c.scale(z, z); const D = {4:['w',0],3:['h',1],2:['h',0],1.5:['q',1],1:['q',0],.5:['8',0]}, y = Math.max(0,(H/z-128)/2), lead = 78; let x = 8, prev = null;
  for (let b = page*4; b < Math.min(page*4+4, G.beats/G.song.meter); b++){
    const bw = (w-16-lead)/4 + (b%4 ? 0 : lead), st = new F.Stave(x, y, bw); if (b%4 === 0) st.addClef('treble').addTimeSignature(G.song.meter+'/4'); if (b === G.beats/G.song.meter-1) st.setEndBarType(F.Barline.type.END);
    st.setContext(c).draw(); x += bw;
    const list = G.raw.filter(n => n.bar === b), vs = list.map(n => { const [d,dot] = D[n.dur], v = new F.StaveNote({keys:[(n.name==='H'?'b':n.name.toLowerCase())+'/'+n.oct], duration:d, dots:dot, auto_stem:true}); if (dot) F.Dot.buildAndAttach([v]);
      const col = n.of === cur ? '#d62f26' : n.of < cur ? '#9aa3bf' : '#17204a'; v.setStyle({fillStyle:col, strokeStyle:col}); v.setStemStyle?.({strokeStyle:col}); v.setFlagStyle?.({fillStyle:col, strokeStyle:col}); return v; });
    const beams = F.Beam.generateBeams(vs.filter((_,i) => list[i].dur <= .5 && (list[i+1]?.dur === .5 || list[i-1]?.dur === .5)));
    F.Formatter.FormatAndDraw(c, st, vs); beams.forEach(q => q.setContext(c).draw());
    list.forEach((n,i) => { if (n.tie && prev) new F.StaveTie({first_note:prev, last_note:vs[i], first_indices:[0], last_indices:[0]}).setContext(c).draw(); prev = vs[i]; });
  }
}

/* ---------- rysowanie klocków i klawiatury ---------- */
const cv = $('cv'), cx = cv.getContext('2d'); let W = 0, H = 0, L = {};
const BLACK = [1,3,6,8,10], NM = {0:'C',2:'D',4:'E',5:'F',7:'G',9:'A',11:'H'};
const isB = m => BLACK.includes(m%12);
function layout(){
  const d = Math.min(2, devicePixelRatio||1); W = cv.clientWidth; H = cv.clientHeight; if (cv.width !== Math.round(W*d) || cv.height !== Math.round(H*d)){ cv.width = Math.round(W*d); cv.height = Math.round(H*d); }
  cx.setTransform(d,0,0,d,0,0);
  const wh = []; for (let m=G.song.low;m<=G.song.high;m++) if (!isB(m)) wh.push(m);
  const kw = Math.min(W/wh.length, 130), x0 = (W-kw*wh.length)/2, kh = Math.min(H*.42, 230);
  L = {kw, kh, ky:H-kh, keys:{}}; wh.forEach((m,i) => L.keys[m] = {x:x0+i*kw, w:kw}); for (let m=G.song.low;m<=G.song.high;m++) if (isB(m)) L.keys[m] = {x:L.keys[m-1].x+kw*.69, w:kw*.62};
}
function rr(x,y,w,h,r){ cx.beginPath(); cx.roundRect ? cx.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2))) : cx.rect(x,y,w,h); }
function text(s,x,y,size,col){ cx.font = `700 ${size}px Baloo,sans-serif`; cx.fillStyle = col; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(s,x,y); }
function draw(t){
  layout(); cx.fillStyle = '#131d47'; cx.fillRect(0,0,W,H);
  for (const m in L.keys) if (!isB(+m)){ cx.fillStyle = COL[NM[m%12]]+'14'; cx.fillRect(L.keys[m].x+2,0,L.kw-4,L.ky); }
  const cur = Math.min(G.i, G.notes.length), ppb = Math.max(54, Math.min(120, L.ky/3.4)), active = G.notes[cur], soft = S.view === 'notes';
  if (!soft){
    cx.save(); cx.beginPath(); cx.rect(0,0,W,L.ky); cx.clip();
    for (let b=0;b<=G.beats;b+=G.song.meter){ cx.fillStyle = '#33448c'; cx.fillRect(0, L.ky-(b-G.pos)*ppb-1, W, 2); }
    G.notes.forEach((n,i) => { const yb = L.ky-(n.beat-G.pos)*ppb, h = n.dur*ppb-6, k = L.keys[n.midi], y = yb-h; if (yb < -10 || y > L.ky || i < cur) return;
      const w = k.w*.8, x = k.x+k.w*.1; cx.globalAlpha = i === cur ? 1 : .82; rr(x,y,w,h,14); cx.fillStyle = COL[n.name]; cx.fill(); if (i === cur){ cx.lineWidth = 5; cx.strokeStyle = '#fff'; cx.stroke(); }
      const fs = Math.min(34, w*.55, h*.8), wide = w > fs*2.1; text(n.name, wide ? x+w/2-fs*.45 : x+w/2, yb-h/2+(h>70?h/2-26:0)+2, fs, '#17204a');
      if (wide){ const cxx = x+w/2+fs*.6, cy = yb-h/2+(h>70?h/2-26:0); cx.beginPath(); cx.arc(cxx,cy,fs*.42,0,7); cx.fillStyle = '#fff'; cx.fill(); text(n.finger,cxx,cy+1,fs*.62,'#17204a'); }
      cx.globalAlpha = 1; });
    cx.restore();
  }
  for (const black of [false,true]) for (const ms in L.keys){ const m = +ms; if (isB(m) !== black) continue; const k = L.keys[m], h = black ? L.kh*.6 : L.kh, nm = NM[m%12];
    const on = active && active.midi === m && !(soft && !G.bad && G.mode === 'learn'), ok = G.flash && G.flash.midi === m && t-G.flash.t < 260, bad = G.wrong && G.wrong.midi === m && t-G.wrong.t < 700;
    rr(k.x+1.5, L.ky, k.w-3, h-4, black?6:10); cx.fillStyle = ok ? '#5fe0a5' : bad ? '#c4c9d8' : black ? '#17204a' : on ? COL[nm] : '#fff'; cx.fill(); if (black){ cx.lineWidth = 2; cx.strokeStyle = '#40549f'; cx.stroke(); }
    if (!black){ text(nm, k.x+k.w/2, L.ky+L.kh-28, Math.min(32,k.w*.5), '#17204a'); if (on){ const p = 1+Math.sin(t/180)*.06; cx.beginPath(); cx.arc(k.x+k.w/2, L.ky+L.kh-74, Math.min(24,k.w*.34)*p,0,7); cx.fillStyle = '#17204a'; cx.fill(); text(active.finger, k.x+k.w/2, L.ky+L.kh-73, Math.min(28,k.w*.42), '#fff'); } } }
}
let prevT = 0;
function frame(t){
  requestAnimationFrame(frame); const dt = Math.min(.1,(t-prevT)/1000); prevT = t; listen(t);
  if ($('play').hidden) return;
  if (G.mode === 'listen'){ G.pos = (ac.currentTime-G.t0)*G.song.bpm/60; let i = G.notes.findIndex(n => n.beat+n.dur > G.pos); G.i = i < 0 ? G.notes.length-1 : i; if (G.pos > G.beats+.6) restart(true); }
  else { const n = G.notes[G.i], to = n ? n.beat : G.beats+1; G.pos += (to-G.pos)*(1-Math.exp(-dt*9)); }
  staff(G.i); draw(t);
}
cv.addEventListener('pointerdown', e => {
  const r = cv.getBoundingClientRect(), x = e.clientX-r.left, y = e.clientY-r.top; if (y < L.ky || G.mode !== 'learn') return;
  const hit = black => Object.keys(L.keys).find(m => isB(+m) === black && x >= L.keys[m].x && x < L.keys[m].x+L.keys[m].w && (!black || y < L.ky+L.kh*.6)), m = hit(true) || hit(false); if (!m) return;
  audio(); if (!stream) tone(+m, ac.currentTime, .6, .35); play(+m, true);
});
$('songs').onclick = e => { const b = e.target.closest('[data-s]'); if (b) start(SONGS[b.dataset.s]); };
$('dots').onclick = e => { const b = e.target.closest('[data-p]'); if (b) load(+b.dataset.p); };
$('b-back').onclick = home; $('b-listen').onclick = demo; $('b-stick').onclick = album; $('b-who').onclick = who; $('box').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')){ e.preventDefault(); $('box').querySelector('.row .main')?.click(); } }); $('b-setup').onclick = () => { audio(); chooseInput(home); };
$('b-view').onclick = () => { const v = Object.keys(VIEWS); S.view = v[(v.indexOf(S.view)+1)%3]; store.set(); view(); };
const voiceBtn = () => { $('b-voice').textContent = 'Głos: ' + (S.voice?'tak':'nie'); $('b-voice').setAttribute('aria-pressed', S.voice); };
$('b-voice').onclick = () => { S.voice = !S.voice; store.set(); voiceBtn(); S.voice ? say('Cześć! Zagrajmy coś!') : syn?.cancel(); };
document.addEventListener('visibilitychange', () => { if (document.hidden){ hush(); syn?.cancel(); if (!$('play').hidden || calib){ $('over').hidden = true; home(); } } });
$('scene').innerHTML = scene(); voiceBtn(); home(); if (S.profiles.length > 1) who(); requestAnimationFrame(frame);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(()=>{});
}
