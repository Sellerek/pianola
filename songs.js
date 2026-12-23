// Piosenki. Nuta: "wysokość długość palec", długość w ćwierćnutach; H = polskie H.
// "^" przed nutą = tu przesuwamy rękę, "~" = łuk (przedłużenie poprzedniej nuty).
// Każda fraza to 4 takty rozdzielone "|"; chords = akord na każdy takt.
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
