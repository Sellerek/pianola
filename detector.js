// Rozpoznaje pojedyncze dźwięki z mikrofonu (metoda McLeoda) i odróżnia powtórzone uderzenia.
class Detector {
  constructor(sr){ this.sr = sr; this.offset = 0; this.threshold = .006; this.reset(); }
  reset(){ this.hist = []; this.last = null; this.cand = null; this.count = 0; this.since = 0; this.armed = 0; this.lastEmit = -1e9; this.quiet = 0; this.level = 0; }
  static rms(b){ let s = 0; for (const x of b) s += x*x; return Math.sqrt(s/b.length); }
  pitch(b){
    const N = b.length, lo = Math.floor(this.sr/1150), hi = Math.min(N>>1, Math.ceil(this.sr/110)), n = new Float32Array(hi+2);
    for (let t = lo-1; t <= hi+1; t++){ let ac = 0, m = 0;
      for (let i = 0; i < N-t; i++){ const a = b[i], c = b[i+t]; ac += a*c; m += a*a + c*c; }
      n[t] = m ? 2*ac/m : 0; }
    const peaks = []; let best = 0, neg = false;
    // Pomijamy zbocze przy zerowym przesunięciu: szczyty liczą się po pierwszym zejściu poniżej zera.
    for (let t = lo; t <= hi; t++){ if (n[t] < 0) neg = true; if (neg && n[t] > 0 && n[t] > n[t-1] && n[t] >= n[t+1]){ peaks.push(t); best = Math.max(best, n[t]); } }
    const t = peaks.find(t => n[t] >= .92*best);
    if (!t || n[t] < .82) return null;
    const a = n[t-1], c = n[t+1], shift = (a-c)/(2*(a-2*n[t]+c) || 1);
    return 69 + 12*Math.log2(this.sr/(t+shift)/440);
  }
  // Zwraca {note, raw} w chwili nowego uderzenia, inaczej null.
  process(b, t){
    const r = this.level = Detector.rms(b);
    const old = this.hist.filter(h => t-h.t <= 130); const min = old.length ? Math.min(...old.map(h => h.r)) : r;
    old.push({t, r}); this.hist = old;
    if (r < this.threshold){ this.cand = null; if (!this.quiet) this.quiet = t; if (t-this.quiet > 30) this.last = null; return null; }
    this.quiet = 0;
    if (!this.armed && r > min*1.28 && t-this.lastEmit > 130){ this.armed = t; this.count = 0; }
    const raw = this.pitch(b);
    if (raw === null){ this.cand = null; return null; }
    const note = Math.round(raw-this.offset);
    if (note !== this.cand){ this.cand = note; this.count = 1; this.since = t; } else this.count++;
    if (this.count < 3 || t-this.since < 35) return null;
    if (note === this.last && !(this.armed && t-this.armed >= 60)) return null;
    this.last = note; this.armed = 0; this.lastEmit = t; this.hist = [];
    return {note, raw};
  }
}
if (typeof module !== 'undefined') module.exports = {Detector};
