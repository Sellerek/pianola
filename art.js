// Własne zwierzaki: [imię, kolor, brzuszek, uszy, znak]
const PETS = [['Iskrolis','#ff8a3d','#fff0d6','point','bolt'],['Śnieżuś','#8fd0f5','#ffffff','round','flake'],['Listkot','#6cc26a','#eafbd8','point','leaf'],['Bulbek','#4d8df0','#dff0ff','fin','drop'],['Gwiazdul','#ffd23f','#fff8dc','long','star'],['Lawek','#e4483f','#ffe0c9','horn','flame'],['Mruczek','#a884e8','#f1e8ff','point','star'],['Kłapouś','#b9835a','#fbe9d6','flop','leaf'],['Szronik','#c9d8ee','#ffffff','long','flake'],['Pluskacz','#2fb6b0','#dffaf6','fin','drop'],['Grzmotek','#58628f','#e3e8ff','horn','bolt'],['Żarek','#f26b8a','#ffe9ee','round','flame'],
 ['Wichrun','#7fd8c4','#effff9','long','leaf'],
 ['Puchatka','#f7b2c8','#fff3f7','round','star'],
 ['Kamyk','#9a9a8c','#f1efe2','horn','bolt'],
 ['Falko','#3f9be0','#e2f4ff','fin','flake'],
 ['Mchuś','#8a9a4b','#f3f5d8','flop','leaf'],
 ['Migotka','#f2c14e','#fff6dc','point','star'],
 ['Borówek','#5b5fc7','#e6e7ff','round','drop'],
 ['Płomyczka','#ff6f4e','#ffe6d8','long','flame'],
 ['Zefirek','#b5e0f0','#ffffff','flop','flake'],
 ['Kasztanek','#a65f3a','#f8e0cc','point','leaf'],
 ['Piorunka','#e0b020','#fff4cc','fin','bolt'],
 ['Rosik','#6fc3b8','#e8fffb','round','drop'],
 ['Lodzia','#a9c4f5','#f7faff','horn','flake'],
 ['Węgielek','#4a4a5e','#ffd9b8','flop','flame'],
 ['Sianko','#d9c06a','#fffbe3','long','leaf'],
 ['Kometek','#7a6be0','#ece9ff','fin','star'],
 ['Malinka','#d94f7a','#ffe3ec','flop','drop'],
 ['Błyskot','#4fb0a0','#fdf7c8','long','bolt'],
 ['Jagódek','#7b4fa8','#f0e0ff','horn','star'],
 ['Koralik','#ff8f7a','#fff0ea','fin','flame'],
 ['Trawek','#4fa04f','#e6f8d4','round','leaf'],
 ['Mgiełka','#c4bfd6','#fbf9ff','point','flake'],
 ['Bursztyn','#e08a1e','#ffeccb','horn','flame'],
 ['Kropelka','#5cc8f0','#e9faff','long','drop'],
 ['Szyszek','#8b6b4a','#f3e6d2','round','leaf'],
 ['Lśnilka','#f09ae0','#fff0fc','horn','star'],
 ['Burzak','#3f5f8f','#dbe8ff','point','bolt'],
 ['Miętuś','#9fe6b8','#f6fff8','flop','star'],
 ['Lawenda','#b79af0','#f7f1ff','long','leaf'],
 ['Rakietek','#d8504a','#fff1d6','fin','bolt'],
 ['Śnieżka','#e4edf8','#ffffff','flop','drop'],
 ['Słonko','#ffc04a','#fff7dd','round','flame'],
 ['Nocek','#38427a','#cfd8ff','long','star'],
 ['Zorza','#48d0a8','#f4e6ff','horn','flake'],
 ['Choinek','#3f9a5f','#e9f7d9','point','star'],
 ['Dzwonek','#f0b429','#fff6d6','round','star'],
 ['Pierniczek','#a9683c','#ffe9cf','flop','flake'],
 ['Bombka','#e0455f','#ffe3e8','round','flake'],
 ['Sankuś','#5a86d8','#eaf2ff','long','bolt'],
 ['Kolędek','#9b6be0','#f3eaff','horn','star'],
 ['Orzeszek','#c08a52','#fff0db','point','leaf'],
 ['Sopelek','#8fd8ee','#f4fdff','fin','flake'],
 ['Barani','#efe6d8','#ffffff','flop','star'],
 ['Osiołek','#8d93a8','#eef0f7','long','leaf'],
 ['Wełniś','#f3d9c0','#fffaf3','round','flame'],
 ['Cynamon','#c4623a','#ffe6d4','point','flame'],
 ['Makówka','#6b5a8e','#ede6ff','flop','drop'],
 ['Świerczek','#2f8f7f','#dcf7ee','horn','leaf'],
 ['Lampion','#ff9a5a','#fff1df','long','flame'],
 ['Wanilka','#f5e3a0','#fffdf2','point','star'],
 ['Mrozik','#6fa8ea','#edf6ff','fin','bolt'],
 ['Anielka','#f6c6e6','#fff7fd','long','star']];
const MARK = {bolt:'M4-14L-8 3H-1L-4 14 8-4H1Z',star:'M0-14L4-4 14-4 6 3 9 13 0 7-9 13-6 3-14-4-4-4Z',drop:'M0-14C6-5 10 0 10 5A10 10 0 0 1-10 5C-10 0-6-5 0-14Z',leaf:'M-10 11C-14-6 0-14 12-12 14 4 4 14-10 11Z',flame:'M1-15C3-6 12-3 9 7 6 15-6 15-9 7-11 0-4-1-5-7-1-6 2-9 1-15Z',flake:'M-2-14H2V-5L9-10 12-7 5 0 12 7 9 10 2 5V14H-2V5L-9 10-12 7-5 0-12-7-9-10-2-5Z'};
const EARS = {point:'M-44-28L-50-84-8-58ZM44-28L50-84 8-58Z',round:'M-38-50m-22 0a22 22 0 1 0 44 0 22 22 0 1 0-44 0M38-50m-22 0a22 22 0 1 0 44 0 22 22 0 1 0-44 0',long:'M-32-44C-54-92-30-104-18-92-8-78-10-60-12-50ZM32-44C54-92 30-104 18-92 8-78 10-60 12-50Z',flop:'M-34-48C-84-52-78 14-58 18-44 18-42-10-36-28ZM34-48C84-52 78 14 58 18 44 18 42-10 36-28Z',horn:'M-36-40C-58-60-48-84-40-88-40-70-26-64-18-54ZM36-40C58-60 48-84 40-88 40-70 26-64 18-54Z',fin:'M-46-20L-84-48-78-16-84 8-48 6ZM46-20L84-48 78-16 84 8 48 6ZM-12-54L0-88 12-54Z'};
function petG([, c, b, ears, mark]){
  return `<g stroke="#17204a" stroke-width="4" stroke-linejoin="round"><path d="M42 62C80 66 88 34 72 22 70 40 58 44 40 42Z" fill="${c}"/><path d="${EARS[ears]}" fill="${c}"/><path d="M-36 26C-48 92 48 92 36 26Z" fill="${c}"/><ellipse cy="54" rx="21" ry="23" fill="${b}" stroke="none"/><ellipse cx="-22" cy="80" rx="17" ry="9" fill="${c}"/><ellipse cx="22" cy="80" rx="17" ry="9" fill="${c}"/><ellipse cy="-14" rx="54" ry="46" fill="${c}"/><ellipse cy="6" rx="29" ry="20" fill="${b}" stroke="none"/></g><path d="${MARK[mark]}" transform="translate(0-42)scale(.8)" fill="${b}"/><g fill="#17204a"><circle cx="-23" cy="-14" r="8"/><circle cx="23" cy="-14" r="8"/><ellipse cy="-1" rx="7" ry="5"/></g><g fill="#fff"><circle cx="-20" cy="-17" r="3"/><circle cx="26" cy="-17" r="3"/></g><path d="M-10 8Q-5 15 0 8 5 15 10 8" fill="none" stroke="#17204a" stroke-width="3.5" stroke-linecap="round"/><g fill="#ff7d8c" opacity=".65"><circle cx="-38" cy="2" r="7"/><circle cx="38" cy="2" r="7"/></g>`;
}
const pet = (i, cls='') => `<svg class="${cls}" viewBox="-95 -108 190 202" aria-hidden="true">${petG(PETS[i])}</svg>`;
const star = on => `<svg viewBox="-16 -16 32 32" aria-hidden="true"><path d="${MARK.star}" fill="${on?'#ffb800':'#d3daee'}"/></svg>`;
function scene(){
  let s = '', r = 7; const rnd = () => (r = r*16807 % 2147483647)/2147483647;
  for (let i=0;i<70;i++) s += `<circle cx="${rnd()*1200|0}" cy="${rnd()*380|0}" r="${(1.5+rnd()*3.5).toFixed(1)}" opacity="${(.4+rnd()*.6).toFixed(2)}"/>`;
  const tree = (x,y,k) => `<g transform="translate(${x} ${y})scale(${k})"><path d="M-9 0h18v26h-18z" fill="#5b3b2a"/><path d="M0-150L46-80H24L62-30H34L76 6H-76L-34-30H-62L-24-80H-46Z" fill="#187a5b"/><path d="M0-150L46-80Q22-92 0-78-22-92-46-80Z" fill="#f6f9ff"/></g>`;
  let keys = ''; for (let i=0;i<14;i++) keys += `<rect x="${-196+i*28}" y="0" width="26" height="50" rx="4" fill="#fff"/>`;
  [0,1,3,4,5,7,8,10,11,12].forEach(i => keys += `<rect x="${-177+i*28}" y="0" width="17" height="30" rx="3" fill="#17204a"/>`);
  return `<svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="985" cy="105" r="62" fill="#ffe9a8"/><g fill="#fff">${s}</g><path d="M0 300Q220 190 460 290T900 270 1200 300V460H0Z" fill="#40549f"/>${tree(150,330,1)}${tree(270,350,.7)}${tree(1050,335,1.05)}${tree(925,352,.65)}<path d="M0 370Q300 310 600 345T1200 350V460H0Z" fill="#f6f9ff"/><g transform="translate(600 262)scale(1.22)">${petG(['','#f3dcc0','#ffffff','flop','star'])}<path d="M-38 28Q0 46 38 28L40 42Q0 60-40 42Z" fill="#e4483f" stroke="#17204a" stroke-width="4"/></g><g transform="translate(365 318)scale(.72)">${petG(PETS[0])}</g><g transform="translate(835 318)scale(.72)">${petG(PETS[1])}</g><g transform="translate(600 342)"><rect x="-214" y="-22" width="428" height="80" rx="14" fill="#e4483f" stroke="#17204a" stroke-width="5"/>${keys}</g></svg>`;
}
