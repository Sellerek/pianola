// Profile graczy i kod przeniesienia. Wszystko zostaje na urządzeniu; kod przenosi profil ręcznie.
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => 'abcdefghijklmnopqrstuvwxyz012345'[b & 31]).join('');
const cleanName = s => [...String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, 14).join('');
const checksum = s => { let h = 7; for (const c of s) h = (h*31 + c.charCodeAt(0)) % 1679616; return h.toString(36).padStart(4, '0'); };
function encodeProfile(p, songs){
  const s = {}; songs.forEach(g => { const d = [...g.phrases, 0].map((_, i) => p.stars[g.id+':'+i] || 0).join(''); if (/[1-3]/.test(d)) s[g.id] = d; });
  const b = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({i:p.id, n:p.name, p:p.pet, s})))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return 'PIANOLA1.' + b + '.' + checksum(b);
}
// Zwraca sprawdzony profil albo null, gdy kod jest niepełny lub zmieniony.
function decodeProfile(code, songs, pets){
  try {
    const m = String(code).replace(/\s+/g, '').match(/^PIANOLA1\.([\w-]+)\.(\w{4})$/); if (!m || checksum(m[1]) !== m[2]) return null;
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))), name = cleanName(o.n);
    if (!/^[a-z0-9]{8}$/.test(o.i) || !name) return null;
    const stars = {}; songs.forEach(g => { const d = o.s && Object.hasOwn(o.s, g.id) ? String(o.s[g.id]) : ''; for (let i = 0; i <= g.phrases.length; i++) if (/[1-3]/.test(d[i] || '')) stars[g.id+':'+i] = +d[i]; });
    return {id:o.i, name, pet:Number.isInteger(o.p) && o.p >= 0 && o.p < pets ? o.p : 0, stars};
  } catch { return null; }
}
// Ten sam gracz z drugiego urządzenia: zostaje lepszy wynik z obu.
function mergeProfile(list, p){
  const old = list.find(x => x.id === p.id); if (!old){ list.push(p); return p; }
  for (const k in p.stars) old.stars[k] = Math.max(old.stars[k] || 0, p.stars[k]); return old;
}
// Zapis sprzed profili (same gwiazdki) staje się pierwszym graczem.
function migrate(S){
  if (!Array.isArray(S.profiles) || !S.profiles.length) S.profiles = [{id:newId(), name:'Gracz 1', pet:0, stars:S.stars || {}}];
  delete S.stars; if (!S.profiles.some(p => p.id === S.cur)) S.cur = S.profiles[0].id;
  return S;
}
if (typeof module !== 'undefined') module.exports = {newId, cleanName, encodeProfile, decodeProfile, mergeProfile, migrate};
