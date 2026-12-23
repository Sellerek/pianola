// Piosenki. Nuta: "wysokość długość palec", długość w ćwierćnutach; H = polskie H.
// "^" przed nutą = tu przesuwamy rękę, "~" = łuk (przedłużenie poprzedniej nuty).
// Każda fraza to zwykle 4 takty (może być 5-8) rozdzielone "|"; chords = akord na każdy takt ("C-G" = po pół taktu).
// Nowe piosenki dopisuj NA KOŃCU: od kolejności zależy, który zwierzak należy do której frazy.
const SONGS = [
 {id:'jingle', title:'Jingle Bells', category:'Święta', level:'Łatwa', meter:4, bpm:96, low:60, high:72, phrases:[
  {chords:'C C C C', notes:'E4 1 3, E4 1 3, E4 2 3 | E4 1 3, E4 1 3, E4 2 3 | E4 1 3, G4 1 5, C4 1.5 1, D4 .5 2 | E4 4 3'},
  {chords:'F C G G', notes:'F4 1 4, F4 1 4, F4 1.5 4, F4 .5 4 | F4 1 4, E4 1 3, E4 1 3, E4 .5 3, E4 .5 3 | E4 1 3, D4 1 2, D4 1 2, E4 1 3 | D4 2 2, G4 2 5'},
  {chords:'C C C C', notes:'E4 1 3, E4 1 3, E4 2 3 | E4 1 3, E4 1 3, E4 2 3 | E4 1 3, G4 1 5, C4 1.5 1, D4 .5 2 | E4 4 3'},
  {chords:'F C G C', notes:'F4 1 4, F4 1 4, F4 1.5 4, F4 .5 4 | F4 1 4, E4 1 3, E4 1 3, E4 .5 3, E4 .5 3 | G4 1 5, G4 1 5, F4 1 4, D4 1 2 | C4 4 1'}]},
 {id:'cicha', title:'Cicha noc', category:'Święta', level:'Średnia', meter:3, bpm:80, low:60, high:79, phrases:[
  {chords:'C C C C', notes:'G4 1.5 3, A4 .5 4, G4 1 3 | E4 3 1 | G4 1.5 3, A4 .5 4, G4 1 3 | E4 3 1'},
  {chords:'G G C C', notes:'^D5 2 5, D5 1 5 | H4 3 3 | C5 2 4, C5 1 4 | G4 3 1'},
  {chords:'F F C C', notes:'^A4 2 3, A4 1 3 | C5 1.5 5, H4 .5 4, A4 1 3 | G4 1.5 2, A4 .5 3, G4 1 2 | E4 3 1'},
  {chords:'F F C C', notes:'A4 2 3, A4 1 3 | C5 1.5 5, H4 .5 4, A4 1 3 | G4 1.5 2, A4 .5 3, G4 1 2 | E4 3 1'},
  {chords:'G G C C', notes:'^D5 2 3, D5 1 3 | F5 1.5 5, D5 .5 3, H4 1 1 | C5 3 2 | E5 3 4'},
  {chords:'C G C C', notes:'^C5 1 5, G4 1 3, E4 1 1 | ^G4 1.5 5, F4 .5 4, D4 1 2 | C4 3 1 | ~C4 3 1'}]},
 {id:'baranek', title:'Mary i baranek', category:'Dziecięce', level:'Łatwa', meter:4, bpm:100, low:60, high:72, phrases:[
  {chords:'C C G C', notes:'E4 1.5 3, D4 .5 2, C4 1 1, D4 1 2 | E4 1 3, E4 1 3, E4 2 3 | D4 1 2, D4 1 2, D4 2 2 | E4 1 3, G4 1 5, G4 2 5'},
  {chords:'C C G C', notes:'E4 1.5 3, D4 .5 2, C4 1 1, D4 1 2 | E4 1 3, E4 1 3, E4 1 3, E4 1 3 | D4 1 2, D4 1 2, E4 1 3, D4 1 2 | C4 4 1'}]},
 {id:'janie', title:'Panie Janie', category:'Dziecięce', level:'Łatwa', meter:4, bpm:100, low:55, high:72, phrases:[
  {chords:'C C C C', notes:'C4 1 1, D4 1 2, E4 1 3, C4 1 1 | C4 1 1, D4 1 2, E4 1 3, C4 1 1 | E4 1 3, F4 1 4, G4 2 5 | E4 1 3, F4 1 4, G4 2 5'},
  {chords:'C C G-C G-C', notes:'G4 .5 4, A4 .5 5, G4 .5 4, F4 .5 3, E4 1 2, C4 1 1 | G4 .5 4, A4 .5 5, G4 .5 4, F4 .5 3, E4 1 2, C4 1 1 | ^C4 1 4, G3 1 1, C4 2 4 | C4 1 4, G3 1 1, C4 2 4'}]},
 {id:'gwiazdka', title:'Mrugaj, gwiazdko', category:'Dziecięce', level:'Łatwa', meter:4, bpm:96, low:60, high:72, phrases:[
  {chords:'C F-C F-C G-C', notes:'C4 1 1, C4 1 1, G4 1 4, G4 1 4 | A4 1 5, A4 1 5, G4 2 4 | ^F4 1 4, F4 1 4, E4 1 3, E4 1 3 | D4 1 2, D4 1 2, C4 2 1'},
  {chords:'C-F C-G C-F C-G', notes:'G4 1 5, G4 1 5, F4 1 4, F4 1 4 | E4 1 3, E4 1 3, D4 2 2 | G4 1 5, G4 1 5, F4 1 4, F4 1 4 | E4 1 3, E4 1 3, D4 2 2'},
  {chords:'C F-C F-C G-C', notes:'C4 1 1, C4 1 1, G4 1 4, G4 1 4 | A4 1 5, A4 1 5, G4 2 4 | ^F4 1 4, F4 1 4, E4 1 3, E4 1 3 | D4 1 2, D4 1 2, C4 2 1'}]},
 {id:'most', title:'Most w Londynie', category:'Dziecięce', level:'Łatwa', meter:4, bpm:104, low:60, high:72, phrases:[
  {chords:'C C G C', notes:'G4 1.5 4, A4 .5 5, G4 1 4, F4 1 3 | E4 1 2, F4 1 3, G4 2 4 | D4 1 1, E4 1 2, F4 2 3 | E4 1 2, F4 1 3, G4 2 4'},
  {chords:'C C G C', notes:'G4 1.5 4, A4 .5 5, G4 1 4, F4 1 3 | E4 1 2, F4 1 3, G4 2 4 | D4 2 1, G4 2 4 | E4 1 2, ^C4 3 1'}]},
 {id:'oda', title:'Oda do radości', category:'Klasyka', level:'Średnia', meter:4, bpm:88, low:55, high:72, phrases:[
  {chords:'C G C C-G', notes:'E4 1 3, E4 1 3, F4 1 4, G4 1 5 | G4 1 5, F4 1 4, E4 1 3, D4 1 2 | C4 1 1, C4 1 1, D4 1 2, E4 1 3 | E4 1.5 3, D4 .5 2, D4 2 2'},
  {chords:'C G C G-C', notes:'E4 1 3, E4 1 3, F4 1 4, G4 1 5 | G4 1 5, F4 1 4, E4 1 3, D4 1 2 | C4 1 1, C4 1 1, D4 1 2, E4 1 3 | D4 1.5 2, C4 .5 1, C4 2 1'},
  {chords:'G G-C G C-G', notes:'D4 1 2, D4 1 2, E4 1 3, C4 1 1 | D4 1 2, E4 .5 3, F4 .5 4, E4 1 3, C4 1 1 | D4 1 2, E4 .5 3, F4 .5 4, E4 1 3, D4 1 2 | C4 1 1, D4 1 2, ^G3 2 1'},
  {chords:'C G C G-C', notes:'E4 1 3, E4 1 3, F4 1 4, G4 1 5 | G4 1 5, F4 1 4, E4 1 3, D4 1 2 | C4 1 1, C4 1 1, D4 1 2, E4 1 3 | D4 1.5 2, C4 .5 1, C4 2 1'}]},
 {id:'donald', title:'Stary Donald farmę miał', category:'Dziecięce', level:'Średnia', meter:4, bpm:88, low:55, high:72, phrases:[
  {chords:'C F-C C-G C', notes:'C4 1 3, C4 1 3, C4 1 3, G3 1 1 | A3 1 2, A3 1 2, G3 2 1 | E4 1 5, E4 1 5, D4 1 4, D4 1 4 | C4 3 3, G3 1 1'},
  {chords:'C F-C C-G C', notes:'C4 1 3, C4 1 3, C4 1 3, G3 1 1 | A3 1 2, A3 1 2, G3 2 1 | E4 1 5, E4 1 5, D4 1 4, D4 1 4 | C4 3 3, G3 .5 1, G3 .5 1'},
  {chords:'C C C C', notes:'C4 1 3, C4 1 3, C4 1 3, G3 .5 1, G3 .5 1 | C4 1 3, C4 1 3, C4 2 3 | C4 .5 3, C4 .5 3, C4 1 3, C4 .5 3, C4 .5 3, C4 1 3 | C4 .5 3, C4 .5 3, C4 .5 3, C4 .5 3, C4 1 3, C4 1 3'},
  {chords:'C F-C C-G C', notes:'C4 1 3, C4 1 3, C4 1 3, G3 1 1 | A3 1 2, A3 1 2, G3 2 1 | E4 1 5, E4 1 5, D4 1 4, D4 1 4 | C4 4 3'}]},
 {id:'augustyn', title:'Kochany Augustyn', category:'Ludowe', level:'Średnia', meter:3, bpm:112, low:55, high:72, phrases:[
  {chords:'C C G C', notes:'G4 1.5 4, A4 .5 5, G4 .5 4, F4 .5 3 | E4 1 2, C4 1 1, C4 1 1 | ^D4 1 5, G3 1 1, G3 1 1 | ^E4 1 3, C4 1 1, C4 1 1'},
  {chords:'C C G C', notes:'G4 1.5 4, A4 .5 5, G4 .5 4, F4 .5 3 | E4 1 2, C4 1 1, C4 1 1 | ^D4 1 5, G3 1 1, G3 1 1 | ^C4 3 1'},
  {chords:'G C G C', notes:'D4 1 5, G3 1 1, G3 1 1 | ^E4 1 3, C4 1 1, C4 1 1 | ^D4 1 5, G3 1 1, G3 1 1 | ^E4 1 3, C4 1 1, C4 1 1'},
  {chords:'C C G C', notes:'G4 1.5 4, A4 .5 5, G4 .5 4, F4 .5 3 | E4 1 2, C4 1 1, C4 1 1 | ^D4 1 5, G3 1 1, G3 1 1 | ^C4 3 1'}]},
 {id:'radosc', title:'Radość światu', category:'Święta', level:'Trudna', meter:4, bpm:112, low:60, high:72, phrases:[
  {chords:'C G C-G C', notes:'C5 2 5, H4 1.5 4, A4 .5 3 | G4 3 2, F4 1 1 | ^E4 2 3, D4 2 2 | C4 3 1, ^G4 1 2'},
  {chords:'F G C C', notes:'A4 3 3, A4 1 3 | H4 3 4, H4 1 4 | C5 3 5, C5 1 5 | C5 1 5, H4 1 4, A4 1 3, G4 1 2'},
  {chords:'C C C C', notes:'G4 1.5 3, F4 .5 2, E4 1 1, C5 1 5 | C5 1 5, H4 1 4, A4 1 3, G4 1 2 | ^G4 1.5 3, F4 .5 2, E4 1 1, E4 1 1 | E4 1 1, E4 1 1, E4 1 1, E4 .5 1, F4 .5 2'},
  {chords:'C G G C-F', notes:'G4 3 3, F4 .5 2, E4 .5 1 | ^D4 1 2, D4 1 2, D4 1 2, D4 .5 2, E4 .5 3 | F4 3 4, E4 .5 3, D4 .5 2 | C4 1 1, ^C5 2 5, A4 1 3'},
  {chords:'C C-G C C', notes:'G4 1.5 2, F4 .5 1, ^E4 1 3, F4 1 4 | E4 2 3, D4 2 2 | C4 4 1 | ~C4 4 1'}]},
 {id:'pojdzmy', title:'Pójdźmy wszyscy do stajenki', category:'Święta', level:'Łatwa', meter:4, bpm:96, low:55, high:72, phrases:[
  {chords:'C C C C', notes:'G3 1 1, A3 1 2, G3 1 1, A3 1 2 | G3 1.5 1, C4 .5 3, E4 1 5, C4 1 3 | G3 1 1, A3 1 2, G3 1 1, A3 1 2 | G3 1.5 1, C4 .5 3, E4 1 5, C4 1 3'},
  {chords:'G C G F-C', notes:'^F4 1.5 5, E4 .5 4, D4 1 3, D4 1 3 | E4 1.5 4, D4 .5 3, C4 1 2, C4 1 2 | H3 1 1, H3 1 1, ^A3 1 1, H3 1 2 | C4 1.5 3, D4 .5 4, E4 1 5, E4 1 5'},
  {chords:'G C G F-C', notes:'^F4 1.5 5, E4 .5 4, D4 1 3, D4 1 3 | E4 1.5 4, D4 .5 3, C4 1 2, C4 1 2 | H3 1 1, H3 1 1, ^A3 1 1, H3 1 2 | C4 1.5 3, C4 .5 3, C4 1 3, C4 1 3'}]},
 {id:'przybiezeli', title:'Przybieżeli do Betlejem', category:'Święta', level:'Średnia', meter:4, bpm:120, low:59, high:72, phrases:[
  {chords:'C C C-F C', notes:'C4 1 2, H3 1 1, C4 1 2, D4 1 3 | E4 1 4, D4 1 3, E4 1 4, F4 1 5 | ^G4 2 4, A4 2 5 | G4 4 4'},
  {chords:'C C C-F C', notes:'^C4 1 2, H3 1 1, C4 1 2, D4 1 3 | E4 1 4, D4 1 3, E4 1 4, F4 1 5 | ^G4 2 4, A4 2 5 | G4 4 4'},
  {chords:'C F-C F G', notes:'^C5 2 5, G4 1 2, G4 1 2 | ^A4 1 5, G4 1 4, F4 1 3, E4 1 2 | F4 2 3, F4 1 3, F4 1 3 | G4 1 4, F4 1 3, E4 1 2, D4 1 1'},
  {chords:'C-F C C-G C', notes:'^E4 2 3, F4 2 4 | G4 4 5 | E4 2 3, D4 2 2 | C4 4 1'}]},
 {id:'wsrod', title:'Wśród nocnej ciszy', category:'Święta', level:'Średnia', meter:4, bpm:108, low:55, high:72, phrases:[
  {chords:'C-G C C-G C', notes:'C4 2 2, D4 1 3, H3 1 1 | C4 2 2, ^G3 2 1 | ^E4 1 3, E4 1 3, F4 1 4, D4 1 2 | E4 4 3'},
  {chords:'C-G C C-G C', notes:'^C4 2 2, D4 1 3, H3 1 1 | C4 2 2, ^G3 2 1 | ^E4 1 3, E4 1 3, F4 1 4, D4 1 2 | E4 4 3'},
  {chords:'C G C G C-G C', notes:'^C4 1 2, E4 1 4, C4 1 2, E4 1 4 | F4 1.5 5, D4 .5 3, H3 1 1, ^G3 1 1 | ^C4 1 2, E4 1 4, C4 1 2, E4 1 4 | F4 1.5 5, D4 .5 3, H3 1 1, ^G3 1 1 | ^C4 1 1, C4 1 1, D4 1 2, D4 1 2 | C4 4 1'}]},
 {id:'dzisiaj', title:'Dzisiaj w Betlejem', category:'Święta', level:'Trudna', meter:3, bpm:80, low:55, high:72, phrases:[
  {chords:'C C C G', notes:'C4 1 4, C4 .5 4, G3 .5 1, C4 .5 4, D4 .5 5 | ^E4 1 2, E4 .5 2, D4 .5 1, E4 .5 2, F4 .5 3 | G4 .5 4, A4 .5 5, G4 1 4, F4 1 3 | E4 1 2, D4 2 1'},
  {chords:'C C C G', notes:'^C4 1 4, C4 .5 4, G3 .5 1, C4 .5 4, D4 .5 5 | ^E4 1 2, E4 .5 2, D4 .5 1, E4 .5 2, F4 .5 3 | G4 .5 4, A4 .5 5, G4 1 4, F4 1 3 | E4 1 2, D4 2 1'},
  {chords:'G C G C', notes:'^G4 1 5, G4 .5 5, F4 .5 4, E4 .5 3, D4 .5 2 | C4 1 1, C4 .5 1, ^G3 .5 1, C4 .5 3, E4 .5 5 | ^G4 1 5, G4 .5 5, F4 .5 4, E4 .5 3, D4 .5 2 | C4 1 1, C4 .5 1, ^G3 .5 1, C4 .5 3, E4 .5 5'},
  {chords:'F F C G C', notes:'^F4 .5 3, A4 .5 5, G4 .5 4, F4 .5 3, E4 .5 2, F4 .5 3 | F4 .5 3, A4 .5 5, G4 .5 4, F4 .5 3, E4 .5 2, F4 .5 3 | G4 .5 4, G4 .5 4, A4 1 5, G4 1 4 | F4 1 3, E4 1 2, D4 1 1 | ^C4 3 1'}]},
];
const PC = {C:0,D:2,E:4,F:5,G:7,A:9,H:11};
function parsePhrase(p){
  let beat = 0; const raw = [];
  p.notes.split('|').forEach((bar, b) => bar.split(',').forEach(s => {
    const m = s.trim().match(/^([\^~]?)([CDEFGAH])(\d) ([\d.]+) (\d)$/);
    if (!m) throw new Error('Zła nuta: ' + s);
    const n = {name:m[2], oct:+m[3], midi:12*(+m[3]+1)+PC[m[2]], dur:+m[4], finger:+m[5], move:m[1]==='^', tie:m[1]==='~', beat, bar:b};
    beat += n.dur; raw.push(n);
  }));
  return {raw, beats:beat, chords:p.chords.split(' ')};
}
if (typeof module !== 'undefined') module.exports = {SONGS, parsePhrase, PC};
