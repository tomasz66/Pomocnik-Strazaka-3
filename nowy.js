/* Pomocnik Strażaka: ekran główny, szukanie, wozy, akcja, wiedza, nowości.
   Dane, chmura, edycja, fiszki, biblioteka i Biuro zostają w index.html ("stare ekrany").

   index.html (D, EDITS, showX) --> przelicz() --> ekrany w #ekran
   stary ekran: switchView(id)  --> adres #/s/id, wspólny pasek na dole i przycisk Wróć */
(() => {
'use strict';
const ZDJ = '';
const SERIA = ['v1','v2','v3'];            // wozy z rysunkiem i modelem
const KROTKO = {v1:'GBA', v2:'GCBA', v3:'SCD', garaz:'Garaż'};
const BRAK_ZDJEC = ['images/vehicles_v2_zone_map_k1.jpg']; // wpisane w spis, ale pliku jeszcze nie ma
const BOKI = {v1: {
  k: {src: 'images/gba-bok-k.jpg', w: 1400, h: 591, pola: {"kab":[0.0722,0.1184,0.3306,0.4934],"dach":[0.4139,0.0237,0.5306,0.1211],"tyl":[0.9389,0.1513,0.0333,0.4934],"przod":[0.0344,0.5,0.0367,0.3026],"k1":[0.4167,0.2039,0.1844,0.5724],"k2":[0.6056,0.2039,0.1639,0.3592],"k3":[0.7733,0.2039,0.1628,0.5724]}},
  d: {src: 'images/gba-bok-d.jpg', w: 1400, h: 591, pola: {"kab":[0.6167,0.1184,0.3389,0.4803],"dach":[0.05,0.0237,0.5528,0.1211],"tyl":[0.0289,0.1513,0.035,0.5066],"przod":[0.9417,0.5,0.0372,0.2895],"d1":[0.4206,0.2105,0.185,0.5658],"d2":[0.2456,0.2105,0.1711,0.3553],"d3":[0.0678,0.2105,0.1733,0.5724]}},
  przod: {src: 'images/gba-przod.jpg'}, tyl: {src: 'images/gba-tyl.jpg'},
}, v2: {
  k: {"src":"images/gcba-bok-k.jpg","w":1400,"h":591,"pola":{"k1":[0.34,0.265,0.189,0.408],"k2":[0.548,0.265,0.216,0.303],"k3":[0.775,0.265,0.177,0.408]}},
  d: {"src":"images/gcba-bok-d.jpg","w":1400,"h":591,"pola":{"d1":[0.47,0.265,0.189,0.408],"d2":[0.237,0.265,0.216,0.303],"d3":[0.047,0.265,0.177,0.408]}},
}, v3: {
  k: {"src":"images/scd-bok-k.jpg","w":1400,"h":591,"pola":{"k1":[0.288,0.434,0.102,0.206],"k2":[0.404,0.434,0.19,0.179],"k3":[0.742,0.434,0.101,0.206],"k4":[0.853,0.434,0.102,0.206]}},
  d: {"src":"images/scd-bok-d.jpg","w":1400,"h":591,"pola":{"d1":[0.61,0.434,0.102,0.206],"d2":[0.407,0.434,0.19,0.179],"d3":[0.158,0.434,0.101,0.206],"d4":[0.045,0.434,0.102,0.206]}},
}};
const TEKSTURY = window.TEKSTURY = {};     // zdjęcia skrytek, z których korzysta też model 3D
let D, WOZY, INNE_WOZY, SPRZET = [];
const P2 = document.getElementById('p2');
const $ = (s) => P2.querySelector(s);
const EDYCJA = () => window.EDIT_MODE;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm = (s) => String(s ?? '').toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const odm = (n, a, b, c) => n + ' ' + (n===1 ? a : (n%10>1 && n%10<5 && (n%100<12||n%100>14)) ? b : c);
const ico = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  lupa: ico('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'),
  x: ico('<path d="M6 6l12 12M18 6 6 18"/>'),
  wstecz: ico('<path d="m15 5-7 7 7 7"/>'),
  dalej: ico('<path d="m9 5 7 7-7 7"/>'),
  akcja: ico('<path d="M12 3c1 4 5 5.500 5 10.500a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.500 1 2 1.500 2C11.500 9 11 6 12 3z"/>'),
  wiedza: ico('<path d="M4 5.500A2.500 2.500 0 0 1 6.500 3H20v15H6.500A2.500 2.500 0 0 0 4 20.500zM4 20.500A2.500 2.500 0 0 0 6.500 21H20"/>'),
  nowosci: ico('<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5"/>'),
  dom: ico('<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>'),
  odswiez: ico('<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>'),
  edycja: ico('<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>'),
  noc: ico('<path d="M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z"/>'),
  dzien: ico('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19"/>'),
  wiecej: ico('<path d="M4 7h16M4 12h16M4 17h16"/>'),
};

/* ---------- WYSZUKIWARKA ---------- */
// Słowa, które znaczą to samo. Nowy wyraz = jeden dopisek.
const SYNONIMY = [
  'szekla szakla', 'miernik detektor czujnik czujka dozymetr', 'lampa latarka reflektor szperacz swiatlo najasnica',
  'waz weze wezowy', 'radiotelefon radiostacja radio krotkofalowka', 'defibrylator aed', 'pacholek stozek',
  'lancuchowa pilarka', 'hooligan halligan', 'zawiesie petla', 'nosze deska', 'kamera termowizor termowizja',
  'plachta koc', 'oddymiajacy oddymianie wentylator', 'lukas hydrauliczne hydrauliczny rozpieracz', 'motopompa pompa niagara',
  'sztormiak sztormiaki plaszcz przeciwdeszczowa', 'kaptur ucieczkowa ucieczkowy', 'kanister paliwo benzyna',
].map((l) => l.split(' '));
const POMIJAJ = new Set('czym co do na w we z ze i o u jak gdzie jest sa dla mam lezy leza szukam potrzebuje sie po od przy'.split(' '));

// Zadania: co chcę zrobić -> jaki sprzęt. slowa = jak ktoś o to zapyta, sprzet = nazwy w spisie.
const ZADANIA = [
  {n:'Cięcie metalu', slowa:/^(metal|stal|pret|drut|zbrojen|beton)/, sprzet:/piła tarczowa|piły tarczowe|stali i betonu|szablasta|nożyce (hydr|do)|nożyco|typu kombi|zapasowe tarcze|tarcza do piły/i},
  {n:'Cięcie drewna', slowa:/^(drzew|drewn|galez|konar|wiatrolom|powalon)/, sprzet:/łańcuchow|pilarka (do drewna|stihl|husq)|kliny do obalania|siekiera|antyprzecięciowe|osłona przednia nóg|przyłbica do cięcia/i},
  {n:'Otwarcie drzwi', slowa:/^(drzwi|wywaz|wejsci|zamek|zamkn|wlam)/, sprzet:/hooligan|set of irons|rapid entry|łom |młot|siekiera|zestaw kluczy do skrzynek|ręczny zestaw hydr/i},
  {n:'Wypadek drogowy', slowa:/^(wypad|auto|samochod|kolizj|zakleszcz)/, sprzet:/rozpieracz|nożyce hydr|nożyco|typu kombi|stabilizacji( –|$)|stabilizacyjna|szybkiej stabil|airbag|szkł|przecinak do pasów|agregat hydr|zbijak|wybijak|sorbent$|ostr.*krawędzi|wspornik progowy/i},
  {n:'Pomiar gazu', slowa:/^(gaz|tlenek|stezeni|czad|co$|amoniak|metan)/, sprzet:/wielogaz|jednogaz|gazu|CO.*DYM|TOX CO/i},
  {n:'Oświetlenie', slowa:/^(oswietl|swiat|ciemn|noc)/, sprzet:/lampa|reflektor|latark|maszt ośw|szperacz|pochodnia|mtower/i},
  {n:'Prąd', slowa:/^(prad|zasila|przedluz|elektr)/, sprzet:/agregat (prąd|eise)|agregaty|przedłużacz|przewód zasil|agregat.*stacj/i},
  {n:'Pompowanie wody', slowa:/^(pompow|zalan|powodz|piwnic|wypomp)/, sprzet:/pompa (szlam|pływ|becz)|motopompa|niagara|ssawn/i},
  {n:'Oddymianie', slowa:/^(oddym|zadym|dym)/, sprzet:/oddymiaj|wentylator|kurtyna dym/i},
  {n:'Piana', slowa:/^(pian)/, sprzet:/pian|zasysacz/i},
  {n:'Pomoc medyczna', slowa:/^(medycz|kpp|rann|poszkod|krwotok|reanim|opatrun|tlen$)/, sprzet:/r1|aed|aptecz|opatrunek|staza|triage|szyny|^nosze|^deska|kamizelka ked|pulso|medyczn|koc termiczny|sanitarn/i},
  {n:'Praca na wysokości', slowa:/^(wysokosc|linow|alpin)/, sprzet:/alpinist|zjazdow|szelki|lonża|wysokościow|trójnóg|trójkąt ratowniczy|rollgliss|bloczek|asekuracyjna (50|25)/i},
  {n:'Woda i lód', slowa:/^(lod|toni|topiel|nurk|akwen)/, sprzet:/wodnego|w wodzie|nurkow|lodowe|płetwy|rzutka|boja|łódź|wodery|antypoślizgowe/i},
  {n:'Osy i szerszenie', slowa:/^(os[ay]?$|szerszen|owad|pszczol)/, sprzet:/osy i szerszenie/i},
  {n:'Wyciek i sorbent', slowa:/^(wyciek|plama|olej$|rozlew|neutral)/, sprzet:/sorbent|dyspergent|sintan|opryskiwacz ręczny/i},
];

// Pytania ze służby: ile tego mamy i gdzie leży. nie = co pominąć mimo podobnej nazwy
const PYTANIA = [
  {id:'lampy', n:'Lampy', sprzet:/lampa|latark|szperacz|maszt ośw|mtower/i, nie:/przedłużka|statyw/i},
  {id:'r1', n:'Torby R1', sprzet:/\bR1\b/},
  {id:'weze', n:'Węże'},
  {id:'pily-drewno', n:'Piły spalinowe do drewna', sprzet:/^(pilarka|piła łańcuchowa)/i, nie:/dewalt/i, uwaga:'Nie liczę dwóch akumulatorowych pił Dewalt z GBA (K2).'},
  {id:'pily-beton', n:'Piły do stali i betonu', sprzet:/stali i betonu|piła tarczowa (husq|stihl)/i},
  {id:'aparaty', n:'Aparaty powietrzne', sprzet:/aparat(y)? powietrzn|noszak aparatu/i},
  {id:'aed', n:'AED', sprzet:/AED/},
  {id:'agregaty', n:'Agregaty prądotwórcze', sprzet:/agregat (prądo|eisem)/i, nie:/przedłużacz/i},
  {id:'gasnice', n:'Gaśnice', sprzet:/^gaśnica/i},
  {id:'nosze', n:'Nosze i deski', sprzet:/^(nosze|deska)/i},
  {id:'kamery', n:'Kamery termowizyjne', sprzet:/^kamera termo/i},
  {id:'mierniki', n:'Mierniki gazów', sprzet:/wielogaz|jednogaz|detektor gazu|TOX CO/i},
];
// Węże tłoczne: [rodzaj, odcinki, metry odcinka, skrytki]. Źródło: spis i dane techniczne wozów
const WEZE = {
  v1: [['W-75', 9, 20, ['d2','d3']], ['W-52', 13, 20, ['d2','d3']], ['W-42', 1, 30, ['d1']]],
  v2: [['W-75', 10, 20, ['d2','d3']], ['W-52', 10, 20, ['d2','d3']], ['W-42', 4, 20, ['d2']]],
  v3: [['W-75', 2, 40, ['d2']], ['W-75', 2, 20, ['d2']], ['W-52', 2, 20, ['d2']]],
};
// Punkty na zdjęciach skrytek: [x, y, [id sprzętu]] w częściach szerokości i wysokości zdjęcia
const PUNKTY = {
  'v1:k1': [[.5,.18,['k147']]],
  'v1:k2': [[.68,.725,['k212']], [.82,.89,['k211']], [.62,.785,['k213']], [.17,.17,['k216']], [.3,.61,['k221']]],
  'v1:k3': [[.54,.59,['k313']], [.16,.2,['k301']]],
  'v1:d1': [[.3,.12,['d111']], [.68,.075,['d101']], [.14,.2,['d113']], [.77,.285,['d124']]],
  'v1:d2': [[.55,.46,['d205','d206']], [.5,.78,['d205','d206']]],
  'v1:d3': [[.25,.57,['d325']], [.32,.24,['d310']], [.4,.36,['d311']], [.72,.5,['d318','d319']]],
  'v2:k2': [[.67,.805,['v2k206']], [.84,.77,['v2k202']], [.9,.69,['v2k209']], [.135,.71,['v2k215']], [.79,.15,['v2k201']], [.72,.24,['v2k204']], [.13,.83,['v2k217']]],
  'v2:k3': [[.45,.22,['v2k303']], [.36,.48,['v2k307']]],
  'v2:d1': [[.36,.75,['v2d101']], [.8,.86,['v2d114']], [.59,.41,['v2d112']], [.17,.42,['v2d104']]],
  'v2:d2': [[.5,.47,['v2d203','v2d204','v2d205']], [.5,.71,['v2d203','v2d204','v2d205']]],
  'v2:d3': [[.5,.155,['v2d312']], [.46,.46,['v2d308']], [.48,.26,['v2d322']]],
  'v2:dach': [[.47,.094,['v2dach07']], [.18,.5,['v2dach04']], [.4,.55,['v2dach05']], [.31,.45,['v2dach06']], [.19,.93,['v2dach10']], [.71,.49,['v2dach21']], [.75,.64,['v2dach18','v2dach19']], [.69,.81,['v2dach12']], [.67,.225,['v2dach14']], [.695,.97,['v2dach08']]],
  'v3:k1': [[.27,.74,['s3d120']], [.21,.37,['s3k114']]],
  'v3:k2': [[.4,.38,['s3k204','s3k202','s3k203']], [.35,.67,['s3k207']]],
  'v3:k3': [[.28,.36,['s3k304']], [.71,.36,['s3k304']], [.39,.69,['s3k301']], [.66,.78,['s3k303']]],
  'v3:k4': [[.76,.67,['s3k401']], [.43,.27,['s3k402']]],
  'v3:d2': [[.4,.66,['s3d204']], [.78,.62,['s3d213','s3d214','s3d215']]],
  'v3:d3': [[.5,.6,['s3d302']]],
};

const slowa = (s) => norm(s).split(/[^a-z0-9]+/).filter(Boolean);
// Prosty rdzeń: "drabiny", "drabina", "drabinę" -> "drabin"
const rdzen = (t) => /\d/.test(t) || t.length < 4 ? t : t.replace(/(ami|ach|ego|emu|ych|ich|owa|owe|owy|iem|om|em|ow|ie|ia)$/,'').replace(/[aeiouy]+$/,'') || t;

const WYD = (t) => {
  for (const g of SYNONIMY) {
    if (g.includes(t) || g.some((x) => rdzen(x) === rdzen(t) && t.length > 3)) { return g.filter((x) => x !== t); }
  }
  return [];
};

// Składa dane ekranów z tego, co jest teraz w spisie. Wołane po każdej zmianie z chmury
function przelicz() {
  const b = window.D;
  D = {vehicles: b.vehicles, groups: b.groups || [], quiz: b.quiz || [], wiedza: window.WIEDZA, kat: window.WIEDZA_CATEGORIES, kit: window.DRIVER_KIT};
  D.items = b.items.map((x) => ({
    ...x, i: x.id, name: x.name || '', qty: x.qty || '',
    _n: slowa(x.name), _nr: norm(x.nr).replace(/\s/g,''),
    _r: slowa([x.notes, ...Object.entries(x.specs || {}).flat()].join(' ')),
    _sk: (b.vehicles[x.v]?.compartments || []).find((c) => c.id === x.comp),
  }));
  SPRZET = D.items.filter((it) => D.vehicles[it.v]);
  WOZY = SERIA.filter((v) => D.vehicles[v]);
  INNE_WOZY = Object.keys(D.vehicles).filter((v) => !SERIA.includes(v) && v !== 'garaz');
  Object.entries(D.vehicles).forEach(([v, x]) => {
    if (!KROTKO[v] || !SERIA.includes(v) && v !== 'garaz') { KROTKO[v] = x.icon || x.name; }
    Object.entries(x.zone_map || {}).forEach(([c, m]) => { if (m._photo && !BRAK_ZDJEC.includes(m._photo)) { TEKSTURY[v + ':' + c] = m._photo; } });
  });
}
przelicz();

function trafienie(slowaPoz, t) {
  if (slowaPoz.includes(t)) { return 10; }
  const r = rdzen(t);
  if (r.length > 2 && slowaPoz.some((w) => rdzen(w) === r)) { return 9; }
  if (t.length > 1 && slowaPoz.some((w) => w.startsWith(t))) { return 6; }
  return 0;
}

// Zwraca {mocne: trafienia w nazwie lub numerze, slabe: trafienia w opisie, zadanie}
function szukajSprzet(q) {
  const ts = slowa(q).filter((t) => !POMIJAJ.has(t));
  if (!ts.length) { return {mocne:[], slabe:[], zadanie:null}; }
  const mocne = [], slabe = [];
  for (const it of SPRZET) {
    let suma = 0, opis = false, ok = true;
    for (const t of ts) {
      let p = trafienie(it._n, t);
      if (!p && /\d/.test(t) && it._nr.split(/[-\/,]/).some((x) => x === t)) { p = 10; }
      if (!p) { p = Math.max(0, ...WYD(t).map((s) => trafienie(it._n, s) ? 5 : 0)); }
      if (!p && trafienie(it._r, t)) { p = 1; opis = true; }
      if (!p) { ok = false; break; }
      suma += p;
    }
    if (!ok) { continue; }
    if (it._n[0] && trafienie([it._n[0]], ts[0])) { suma += 4; }
    (opis ? slabe : mocne).push({it, p: suma});
  }
  const wgWagi = (a, b) => b.p - a.p;
  const zadanie = ZADANIA.find((z) => ts.some((t) => z.slowa.test(t)) && (ts.length > 1 || !mocne.some((m) => m.p >= 13)));
  return {mocne: mocne.sort(wgWagi).map((x) => x.it), slabe: slabe.sort(wgWagi).map((x) => x.it), zadanie};
}
const sprzetZadania = (z) => SPRZET.filter((it) => z.sprzet.test(it.name));

// Wiedza: zwracamy gotowe zdania i wiersze tabel, nie same tytuły
const FRAG = [];
D.wiedza.forEach((w) => {
  let dzial = '';
  w.blocks.forEach((b, bi) => {
    const dod = (tekst) => FRAG.push({w, bi, dzial, tekst, s: slowa(tekst), st: slowa(w.title + ' ' + dzial)});
    if (b.t === 'h') { dzial = b.text; }
    if (b.t === 'p') { b.text.split(/(?<=[.!?])\s+(?=[A-ZŻŹĆŁŚÓ])/).forEach(dod); }
    if (b.t === 'bullets') { (b.items || []).forEach(dod); }
    if (b.t === 'table') { b.rows.forEach((r) => dod(r[0] + ': ' + r.slice(1).map((c, i) => (b.cols && b.cols[i+1] ? b.cols[i+1] + ' ' : '') + c).join(', '))); }
    if (b.t === 'adr-plate') { dod(`${b.name}: numer zagrożenia ${b.kemler}, numer UN ${b.un}, klasa ${b.klasa}. ${b.why || ''}`); }
  });
});
D.quiz.forEach((q) => { q._s = slowa(q.q + ' ' + (q.a.find((a) => a.l === q.c)?.t || '')); });

function szukajTekst(q, lista, pola) {
  const ts = slowa(q).filter((t) => !POMIJAJ.has(t));
  if (!ts.length) { return []; }
  return lista.map((f) => {
    let p = 0;
    for (const t of ts) {
      const x = Math.max(...pola(f).map(([s, waga]) => (trafienie(s, t) || (WYD(t).some((y) => trafienie(s, y) > 8) ? 4 : 0)) * waga));
      if (!x) { return null; }
      p += x;
    }
    return {f, p};
  }).filter(Boolean).sort((a, b) => b.p - a.p).map((x) => x.f);
}
const szukajWiedza = (q) => szukajTekst(q, FRAG, (f) => [[f.s, 2], [f.st, 1]]);
const szukajPytania = (q) => szukajTekst(q, D.quiz, (x) => [[x._s, 1]]);

function zaznacz(tekst, q) {
  const ts = slowa(q || '').filter((t) => !POMIJAJ.has(t) && t.length > 1);
  if (!ts.length) { return esc(tekst); }
  return String(tekst).split(/([^\p{L}\p{N}]+)/u).map((w) => {
    const n = norm(w);
    return n && ts.some((t) => trafienie([n], t)) ? `<mark>${esc(w)}</mark>` : esc(w);
  }).join('');
}

/* ---------- RYSUNEK WOZU Z GÓRY ---------- */
// Przód u góry, kierowca po lewej: tak samo jak układ skrytek w obecnej aplikacji
function plan(vid, {lit = new Set(), duzy = false} = {}) {
  const sk = D.vehicles[vid].compartments, ma = (id) => sk.some((c) => c.id === id);
  const pary = ['1','2','3','4'].filter((n) => ma('k'+n) || ma('d'+n));
  const bok = duzy ? 26 : 22, sr = 100 - 2*bok, hs = vid === 'v3' ? 25 : 32;
  let y = 0, s = '';
  const pole = (id, x, yy, w, h, r = 2.5) => {
    const c = sk.find((k) => k.id === id);
    if (!c) { return ''; }
    const on = lit.has(id), ile = SPRZET.filter((i) => i.v === vid && i.comp === id).length;
    const kol = on ? 'var(--cz-ink)' : 'var(--ink)';
    const rect = `<rect x="${x}" y="${yy}" width="${w}" height="${h}" rx="${r}" fill="${on ? 'var(--cz)' : 'var(--tlo)'}" stroke="${on ? 'var(--cz)' : 'var(--woz-linia)'}" stroke-width="${duzy ? .6 : 1.2}"/>`;
    if (!duzy) { return on ? `<g data-go="#/woz/${vid}/${id}">${rect}<text x="${x + w/2}" y="${yy + h/2 + 3.8}" text-anchor="middle" font-size="11" font-weight="800" fill="${kol}">${esc(c.label)}</text></g>` : rect; }
    const cx = x + w/2, cy = yy + h/2, maly = h < 15;
    const napis = maly
      ? `<text x="${cx}" y="${cy+2.1}" text-anchor="middle" font-size="6" font-weight="700" fill="${kol}">${esc(c.label)} <tspan font-size="4.300" font-weight="500" fill="${on ? kol : 'var(--ink2)'}">${ile}</tspan></text>`
      : `<text x="${cx}" y="${cy+1.2}" text-anchor="middle" font-size="9.500" font-weight="750" fill="${kol}">${esc(c.label)}</text><text x="${cx}" y="${cy+7.200}" text-anchor="middle" font-size="4.300" fill="${on ? kol : 'var(--ink2)'}">${ile} poz.</text>`;
    return `<g class="sk" role="button" tabindex="0" aria-label="${esc(c.name)}, ${odm(ile,'pozycja','pozycje','pozycji')}" data-go="#/woz/${vid}/${id}">${rect}${napis}</g>`;
  };
  const kola = [];
  if (ma('przod')) { s += pole('przod', 22, y, 56, 11); y += 12.5; } else { y = 3; }
  const kabY = y;
  s += `<path d="M4 ${y+7}q0-7 7-7h78q7 0 7 7v27q0 3-3 3H7q-3 0-3-3z" fill="var(--woz)" stroke="var(--woz-linia)" stroke-width=".8"/>`;
  s += `<path d="M11 ${y+4}h78l-4 6H15z" fill="var(--woz-linia)" opacity=".55"/>`;
  s += pole('kab', 11, y+13, 78, 19);
  kola.push(y+13); y += 40;
  const h = pary.length * hs + 2, nadY = y;
  s += `<rect x="1" y="${y-1}" width="98" height="${h + (ma('tyl') ? 15 : 1)}" rx="3" fill="var(--woz)" stroke="var(--woz-linia)" stroke-width=".8"/>`;
  pary.forEach((n, i) => {
    s += pole('k'+n, 3, y + i*hs + 1, bok, hs - 2) + pole('d'+n, 97 - bok, y + i*hs + 1, bok, hs - 2);
  });
  const dach = ma('dach') ? 'dach' : 'nad';
  s += pole(dach, bok + 5, y + 1, sr - 10, h - 4);
  if (vid === 'v3') {
    // Drabina: znak rozpoznawczy SCD
    const on = lit.has('nad'), k = on ? 'var(--cz-ink)' : 'var(--woz-linia)', gora = nadY + 5, dol = nadY + h*(duzy ? .32 : .92);
    let d = `M42 ${gora}V${dol}M58 ${gora}V${dol}`;
    for (let t = gora + 4; t < dol; t += 6) { d += `M42 ${t}h16`; }
    s += `<path d="${d}" stroke="${k}" stroke-width="1.200" fill="none" pointer-events="none"/>`;
  }
  kola.push(nadY + h*.7);
  y += h;
  if (ma('tyl')) { s += pole('tyl', 14, y, 72, 12); y += 14; }
  const opony = kola.map((k) => [-3, 98].map((x) => `<rect x="${x}" y="${k}" width="5" height="17" rx="1.500" fill="var(--ink2)"/>`).join('')).join('');
  return `<svg class="${duzy ? 'plan' : ''}" viewBox="-4 -1 108 ${y+3}" ${duzy ? `role="group" aria-label="${esc(D.vehicles[vid].name)} z góry"` : 'aria-hidden="true"'}>${opony}${s}</svg>`;
}

/* ---------- WSPÓLNE KLOCKI ---------- */
const miejsce = (it) => it.v === 'garaz' ? 'Garaż' : (it._sk?.label || 'INNE');
const strona = (c) => ({'za kier.':'za kierowcą','za dow.':'za dowódcą'}[c?.side] || '');
const opisMiejsca = (it) => it.v === 'garaz' ? 'Garaż JRG' : `${D.vehicles[it.v].name}, ${(it._sk?.name || 'inny sprzęt').toLowerCase()}${strona(it._sk) ? ' ' + strona(it._sk) : ''}`;
const wiersz = (it, {q = '', tabliczka = true} = {}) => `<button class="w" data-go="#/sprzet/${it.i}">
  ${tabliczka ? `<span class="gdzie ${it.v === 'garaz' ? 'g' : ''}">${esc(miejsce(it))}</span>` : ''}
  <span class="n"><b>${zaznacz(it.name, q)}</b>${it.nr ? `<span class="nr">${esc(it.nr)}</span>` : ''}</span>
  <span class="ile">${esc(it.qty)}</span></button>`;
const wejscie = (go, t, opis = '') => `<button class="w" data-go="${go}"><span class="n"><b>${esc(t)}</b>${opis ? `<span class="szare maly">${esc(opis)}</span>` : ''}</span>${I.dalej}</button>`;
// Wiersz, który otwiera ekran z index.html. fn = nazwa z FUNKCJE, po dwukropku argument
const stary = (fn, t, opis = '') => `<button class="w" data-fn="${esc(fn)}"><span class="n"><b>${esc(t)}</b>${opis ? `<span class="szare maly">${esc(opis)}</span>` : ''}</span>${I.dalej}</button>`;
const TAK_PRZEWIN = 220; // stary widok zeruje przewinięcie po 150 ms
const FUNKCJE = {
  biuro: () => window.showBiuro(), przeglad: () => window.showPrzeglad(), karty: (v) => window.showKarty(v), kabina: (v) => window.showCabTilt(v),
  czujniki: () => window.showSensors(), kpp: () => window.showKppFromTab(), mapa: () => window.showCityMap(), ulica: (id) => window.showStreetDetail(id),
  taktyka: (id) => { window.showTaktyka(); setTimeout(() => document.getElementById(id)?.scrollIntoView({block: 'start'}), TAK_PRZEWIN); },
  pytania: () => window.showQuizHome(), fiszki: () => window.showFiszkiHub(), biblioteka: () => window.showBiblioteka(),
  bib: (q) => { window.showBiblioteka(); window.bibLoad().then(() => { document.getElementById('bib-search-input').value = q; window.handleBibSearch(); }).catch(() => {}); },
  dane: (v) => idz(v === 'garaz' ? '#/garaz' : `#/woz/${v}/dane`),
  edycja: () => window.toggleEditMode(), kopia: () => window.exportBackup(), odswiez: () => window.forceRefreshApp(), reset: () => window.resetAllEdits(), wyloguj: () => window.doLogout(),
};
// Polecenia edycji: ustawiają, gdzie jesteśmy, i otwierają okno z index.html
const EDYTUJ = {
  sprzet: (id) => { const it = SPRZET.find((i) => i.id === id); window.curV = it.v; window.curC = it.comp; window.openItemSheet(id); },
  nowy: (v, c) => { window.curV = v; window.curC = c; window.openItemSheet(null); },
  grupa: (v, c, g) => { window.curV = v; window.curC = c; window.openGroupSheet(g || null); },
  skrytka: (v, c) => { window.curV = v; window.openCompartmentSheet(v + ':' + c); },
  skrytkaNowa: (v) => { window.curV = v; window.openCompartmentSheet(null); },
  pojazd: (v) => window.openVehicleSheet(v), pojazdNowy: () => window.openVehicleSheet(null),
  garazSprzet: () => { window.curV = 'garaz'; window.addItemDirectToVehicle(); },
};
const pole = (q = '', ph = 'Nazwa, numer albo zadanie') => `<div class="pole">${I.lupa}<input type="search" id="q" value="${esc(q)}" placeholder="${ph}" aria-label="Szukaj" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button class="czysc" id="czysc" aria-label="Wyczyść" ${q ? '' : 'hidden'}>${I.x}</button></div>`;
// Ekran z przyciskiem powrotu: napis trafia na stałą górną belkę
let powrot = null;
const gora = (dokad = 'Wróć') => { powrot = dokad; return ''; };
const obraz = (src) => `<img src="${ZDJ}${esc(src)}" alt="" data-lupa loading="lazy">`;
const zdjecia = (vid, cid) => {
  const z = D.vehicles[vid].zone_map?.[cid];
  return z?._photo && !BRAK_ZDJEC.includes(z._photo) ? `<div class="zdj">${[z._photo, ...(z._photos || [])].map(obraz).join('')}</div>` : '';
};
const scena = (vid, {lit = [], na = '', niska = false} = {}) => !SERIA.includes(vid) ? '' : vid === 'v1' ? `<div data-gba>${gbaFoto(lit.length ? stronyDla(lit)[0] : 'k', lit)}</div>` : `<div class="scena ${niska ? 'niska' : ''}" data-scena="${vid}" data-lit="${lit.join(' ')}" data-na="${na}" role="img" aria-label="${esc(D.vehicles[vid].name)}, model 3D"></div>`;
const boki = (vid) => !SERIA.includes(vid) ? '' : `<div class="boki">${[['k','Kierowca'],['d','Dowódca'],['przod','Przód'],['tyl','Tył'],['gora','Góra']].map(([s, n]) => `<button data-bok="${s}">${n}</button>`).join('')}</div>`;
const ileSztuk = (it) => parseInt(it.qty, 10) || 1;
const sztuk = (l) => l.reduce((a, i) => a + ileSztuk(i), 0);
function modelWynikow(lista) {
  const miejsca = {}, suma = {};
  WOZY.forEach((v) => {
    const m = lista.filter((i) => i.v === v), c = [...new Set(m.map((i) => i.comp))];
    miejsca[v] = c.map((x) => ({c: x, t: sztuk(m.filter((i) => i.comp === x)) + ' szt.'})); suma[v] = sztuk(m) + ' szt.';
  });
  return WOZY.some((v) => miejsca[v].length) ? trzyWozy(miejsca, suma) : '';
}
// Bok wozu z podświetlonymi skrytkami: GBA na zdjęciu producenta, GCBA i SCD na obrazie z modelu
const bokWozu = (vid, str, lit = []) => `<div class="bok"><img decoding="sync" src="${BOKI[vid][str].src}" width="${BOKI[vid][str].w}" height="${BOKI[vid][str].h}" alt="${esc(D.vehicles[vid].name)}, strona ${str === 'k' ? 'kierowcy' : 'dowódcy'}">${Object.entries(BOKI[vid][str].pola).map(([c, [x, y, w, h]]) => { const s = D.vehicles[vid].compartments.find((z) => z.id === c); return s ? `<button class="${lit.includes(c) ? 'on' : ''}" data-go="#/woz/${vid}/${c}" data-n="${esc(s.label || s.name)}" aria-label="${esc(s.label || s.name)}" style="left:${x*100}%;top:${y*100}%;width:${w*100}%;height:${h*100}%"></button>` : ''; }).join('')}</div>`;
// Które boki pokazać. Kabinę, dach, przód i tył widać z obu stron, więc wystarczy jedna
function stronyDla(lit) {
  const k = lit.some((c) => /^k\d/.test(c)), d = lit.some((c) => /^d\d/.test(c));
  return k && d ? ['k','d'] : d ? ['d'] : ['k'];
}
// Wszystkie trzy wozy naraz, z góry. miejsca = {v1: [{c:'k1', t:'2 szt.'}]}, suma = {v1:'8 szt.'}
const trzyWozy = (miejsca, suma) => `<div class="wozy gora3">${WOZY.map((v) => {
  const m = miejsca[v] || [];
  return `<section class="${m.length ? '' : 'pusto'}"><b>${KROTKO[v]}</b><span>${m.length ? suma[v] : 'nie ma'}</span>${plan(v, {lit: new Set(m.map((x) => x.c))})}${m.map((x) => `<button data-go="#/woz/${v}/${x.c}"><span class="gdzie">${esc(D.vehicles[v].compartments.find((c) => c.id === x.c)?.label || x.c.toUpperCase())}</span>${x.t}</button>`).join('')}</section>`;
}).join('')}</div>`;
const PODPIS_GBA = '<p class="szare maly" style="margin-top:6px">Zdjęcie: BOCAR, Volvo FL tego samego typu. Układ skrytek jest jak u nas, ale sprzęt na zdjęciu nie jest nasz.</p>';
const gbaFoto = (b, lit = []) => bokWozu('v1', b, lit) + PODPIS_GBA;
// Obie strony wozu. Docelowo prawdziwe zdjęcia: wystarczy podmienić pliki w BOKI
const obieStrony = (vid) => !SERIA.includes(vid) ? '' : `<h2 class="str">Strona kierowcy</h2>${bokWozu(vid, 'k')}<h2 class="str">Strona dowódcy</h2>${bokWozu(vid, 'd')}${vid === 'v1' ? PODPIS_GBA : ''}`;
const resztaWozu = (vid) => vid === 'v1' ? `<h2>Przód, tył i dach</h2><div class="zdj">${[BOKI.v1.przod.src, BOKI.v1.tyl.src, TEKSTURY['v1:dach']].filter(Boolean).map(obraz).join('')}</div>` : SERIA.includes(vid) ? `<div id="model3d"><button class="wiecej" data-model="${vid}">Pokaż model 3D</button></div>` : '';

const daneKrotko = (it) => { const s = Object.entries(it.specs || {}); return `<span class="dane">${s.length ? s.map(([k, x]) => `<i>${esc(k)}:</i> ${esc(x)}`).join('<br>') : '<i>Brak danych technicznych</i>'}</span>`; };

// Duże zdjęcie skrytki z punktami. tylko = pokaż punkt jednego sprzętu
function zdjeciePunkty(vid, cid, tylko) {
  const z = D.vehicles[vid].zone_map?.[cid]; if (!z?._photo || BRAK_ZDJEC.includes(z._photo)) { return ''; }
  const p = (PUNKTY[vid + ':' + cid] || []).map((x, n) => [...x, n]).filter((x) => !tylko || x[2].includes(tylko));
  const nazwa = (ids) => ids.map((id) => SPRZET.find((i) => i.v === vid && i.comp === cid && i.id === id)?.name).filter(Boolean).join(', ');
  return `<div class="foto"><img decoding="sync" src="${ZDJ}${esc(z._photo)}" alt="Otwarta skrytka" ${p.length ? '' : 'data-lupa'}>${p.map(([x, y, ids, n]) => `<button class="pkt" style="left:${x*100}%;top:${y*100}%" data-pkt="${vid}:${cid}:${n}" aria-pressed="${!!tylko}" aria-label="${esc(nazwa(ids))}"></button>`).join('')}</div>${z._photos ? `<div class="zdj">${z._photos.map(obraz).join('')}</div>` : ''}`;
}

const PARAMETRY = 3, MAX_ZNAKOW = 60; // w dymku tylko krótkie, podstawowe dane
const podstawowe = (it) => Object.entries(it.specs || {}).filter(([k, x]) => !k.startsWith('Oznaczenie') && String(x).length <= MAX_ZNAKOW).slice(0, PARAMETRY);
const zamknijDymek = () => { $('.dymek')?.remove(); P2.querySelectorAll('.pkt[aria-pressed=true]').forEach((x) => x.setAttribute('aria-pressed', false)); };
function pokazDymek(b) {
  const otwarty = $('.dymek')?.dataset.dla === b.dataset.pkt;
  zamknijDymek();
  if (otwarty) { return; }
  const [v, c, n] = b.dataset.pkt.split(':'), foto = b.closest('.foto'), d = document.createElement('div');
  d.className = 'dymek'; d.dataset.dla = b.dataset.pkt;
  d.innerHTML = PUNKTY[v + ':' + c][+n][2].map((id) => SPRZET.find((i) => i.v === v && i.comp === c && i.id === id)).filter(Boolean)
    .map((i) => `<button data-go="#/sprzet/${i.i}"><b>${esc(i.name)}</b><span class="ilosc">${esc(i.qty)}${i.nr ? ' · nr ' + esc(i.nr) : ''}</span>${podstawowe(i).map(([k, x]) => `<span><i>${esc(k)}</i> ${esc(x)}</span>`).join('')}</button>`).join('');
  b.setAttribute('aria-pressed', true);
  foto.append(d);
  // Nad punktem, a gdy brakuje miejsca pod górną belką, to pod nim
  const f = foto.getBoundingClientRect(), p = b.getBoundingClientRect(), x = p.left + p.width / 2 - f.left, y = p.top + p.height / 2 - f.top;
  const ODSTEP = 16, BRZEG = 6, lewo = Math.max(BRZEG, Math.min(x - d.offsetWidth / 2, f.width - d.offsetWidth - BRZEG));
  const nad = f.top + y - d.offsetHeight - ODSTEP > $('#belka').getBoundingClientRect().bottom;
  d.classList.toggle('pod', !nad);
  d.style.cssText = `left:${lewo}px;top:${nad ? y - d.offsetHeight - ODSTEP : y + ODSTEP}px;--ogon:${x - lewo}px`;
}

// Zdjęcia trzymane w pamięci, żeby ekran pokazywał je od razu
const zapas = new Map();
const wczytaj = (src) => { if (src && !zapas.has(src)) { const i = new Image(); i.src = src; i.decode?.().catch(() => {}); zapas.set(src, i); } };
// Wstawia gotowe zdjęcie zamiast nowego znacznika, który przeglądarka wczytywałaby od początku
const wstawGotowe = () => P2.querySelectorAll('.bok img, .foto img').forEach((i) => {
  const g = zapas.get(i.getAttribute('src'));
  if (!g?.complete || !g.naturalWidth || g.isConnected) { return; }
  g.getAttributeNames().filter((a) => a !== 'src').forEach((a) => g.removeAttribute(a));
  i.getAttributeNames().filter((a) => a !== 'src').forEach((a) => g.setAttribute(a, i.getAttribute(a)));
  i.replaceWith(g);
});
const wczytajBoki = () => SERIA.forEach((v) => ['k','d'].forEach((s) => wczytaj(BOKI[v][s].src)));
const wczytajSkrytki = (vid) => Object.values(D.vehicles[vid]?.zone_map || {}).forEach((m) => { if (m._photo && !BRAK_ZDJEC.includes(m._photo)) { wczytaj(ZDJ + m._photo); } });

/* ---------- EKRANY ---------- */
const stan = {nowosci:'przepisy', zakladka:'sprzet', filtr:null, opis:false, ile:40};

// Przyciski widoczne tylko przy włączonej edycji: [[polecenie, napis]]
const edycja = (l) => EDYCJA() ? `<div class="tagi edy">${l.map(([p, n]) => `<button data-ed="${esc(p)}">${n}</button>`).join('')}</div>` : '';

function ekranStart() {
  return `<div class="gora">${pole()}</div><main id="tresc">${trescStart()}</main>`;
}
function trescStart() {
  return `<div class="wybor">${WOZY.map((v) => `<button data-go="#/woz/${v}"><b>${KROTKO[v]}</b><span>${odm(SPRZET.filter((i) => i.v === v).length, 'pozycja','pozycje','pozycji')}</span></button>`).join('')}</div>
  ${wejscie('#/karta', 'Karta zdarzenia', 'Praca pompy i postój')}
  ${wejscie('#/garaz', 'Garaż JRG', odm(SPRZET.filter((i) => i.v === 'garaz').length,'pozycja','pozycje','pozycji'))}
  ${INNE_WOZY.map((x) => wejscie('#/woz/' + x, D.vehicles[x].name, D.vehicles[x].sub)).join('')}${edycja([['pojazdNowy', 'Dodaj pojazd']])}
  <h2>Ile mamy i gdzie leży</h2>
  <div class="tagi">${PYTANIA.map((p) => `<button data-go="#/ile/${p.id}">${p.n}</button>`).join('')}</div>
  <h2>Co trzeba zrobić?</h2>
  <div class="tagi">${ZADANIA.map((z, i) => `<button data-go="#/zadanie/${i}">${z.n}</button>`).join('')}</div>`;
}

function listaSprzetu(lista, q) {
  return modelWynikow(lista) + [...WOZY, ...INNE_WOZY, 'garaz'].map((v) => {
    const m = lista.filter((i) => i.v === v);
    return m.length ? `<div class="grupa"><h2>${esc(D.vehicles[v].name)}</h2><span class="szare maly">${m.length} poz.</span></div>${m.map((i) => wiersz(i, {q})).join('')}` : '';
  }).join('');
}

function ekranIle(id) {
  const p = PYTANIA.find((x) => x.id === id);
  if (id === 'weze') { return ekranWeze(); }
  const pasuje = SPRZET.filter((i) => p.sprzet.test(i.name) && !p.nie?.test(i.name) && i.comp !== 'gc_zest');
  const woz = pasuje.filter((i) => i.v !== 'garaz'), nry = new Set(woz.map((i) => i._nr).filter(Boolean));
  // Garaż powtarza część sprzętu z wozów pod tym samym numerem: nie liczymy go drugi raz
  const garAll = pasuje.filter((i) => i.v === 'garaz'), gar = garAll.filter((i) => !nry.has(i._nr)), pow = garAll.length - gar.length;
  const rzad = (i) => `<button class="w" data-go="#/sprzet/${i.i}" style="align-items:flex-start"><span class="gdzie ${i.v === 'garaz' ? 'g' : ''}">${esc(miejsce(i))}</span><span class="n"><b>${esc(i.name)}</b>${i.nr ? `<span class="nr">${esc(i.nr)}</span>` : ''}${daneKrotko(i)}</span><span class="ile">${esc(i.qty)}</span></button>`;
  return `${gora()}<main><h1>${p.n}</h1><p class="suma">${sztuk(woz)} na wozach</p><p class="szare" style="margin-bottom:12px">${gar.length ? `Dodatkowo ${sztuk(gar)} w Garażu JRG.` : 'W Garażu JRG nie ma.'}</p>
    ${modelWynikow(woz)}
    ${[...WOZY, ...INNE_WOZY, 'garaz'].map((v) => { const m = v === 'garaz' ? gar : woz.filter((i) => i.v === v); return m.length ? `<div class="grupa"><h2>${esc(D.vehicles[v].name)}</h2><b>${sztuk(m)} szt.</b></div>${m.map(rzad).join('')}` : ''; }).join('')}
    ${p.uwaga ? `<p class="podp" style="margin-top:16px">${p.uwaga}</p>` : ''}${pow ? `<p class="podp" style="margin-top:16px">Garaż ma w spisie ${odm(pow,'pozycję','pozycje','pozycji')} z tym samym numerem co na wozach. Nie liczę ich drugi raz.</p>` : ''}</main>`;
}

function ekranWeze() {
  const metry = (l) => l.reduce((a, [, n, m]) => a + n * m, 0), wsz = WOZY.flatMap((v) => WEZE[v]);
  const rodzaje = ['W-75','W-52','W-42'];
  return `${gora()}<main><h1>Węże tłoczne</h1><p class="suma">${metry(wsz)} m łącznie</p><p class="szare" style="margin-bottom:12px">${wsz.reduce((a, x) => a + x[1], 0)} odcinków na trzech wozach.</p>
    ${trzyWozy(Object.fromEntries(WOZY.map((x) => [x, [...new Set(WEZE[x].flatMap((y) => y[3]))].sort().map((c) => ({c, t: [...new Set(WEZE[x].filter((y) => y[3].includes(c)).map((y) => y[0].replace('-', '\u2011')))].join(', ')}))])), Object.fromEntries(WOZY.map((x) => [x, metry(WEZE[x]) + ' m'])))}
    ${WOZY.map((v) => `<table class="liczby"><tr><th>${KROTKO[v]}</th><th>Odcinki</th><th>Razem</th></tr>${WEZE[v].map(([r, n, m, s]) => `<tr><td><b>${r}</b> <span class="szare maly">${s.join(', ').toUpperCase()}</span></td><td>${n} × ${m} m</td><td>${n*m} m</td></tr>`).join('')}<tr><td><b>Razem</b></td><td></td><td>${metry(WEZE[v])} m</td></tr></table>`).join('')}
    <h2>Trzy wozy razem</h2>
    <table class="liczby"><tr><th></th>${WOZY.map((x) => `<th>${KROTKO[x]}</th>`).join('')}<th>Razem</th></tr>${rodzaje.map((r) => `<tr><td><b>${r}</b></td>${WOZY.map((x) => `<td>${metry(WEZE[x].filter((y) => y[0] === r)) || '0'}</td>`).join('')}<td>${metry(wsz.filter((y) => y[0] === r))} m</td></tr>`).join('')}</table>
    <h2>Szybkie natarcie</h2><p>GBA 60 m, GCBA 80 m. Nie wliczam ich do sumy węży.</p>
    <p class="podp" style="margin-top:16px"><b>Do sprawdzenia na wozie.</b> Liczby są ze stanu na 07.10.2026 i nie zmieniają się same po edycji spisu. Spis GBA ma 10 odcinków W-75, a dane techniczne 9. Liczę 9. W SCD przyjąłem, że „W-75 40m, 2 szt.” to dwa odcinki po 40 m. Nie liczę węży z dwóch kasetonów SCD, bo spis nie podaje ich długości.</p></main>`;
}

// Reszta tego, co przeszukiwała poprzednia wersja
function szukajInne(q) {
  const n = norm(q).trim(), e = [];
  if (!n) { return e; }
  window.streetsSearch(n).forEach((s) => e.push(['ulica:' + s.id, s.ulica, 'Ulica · ' + (s.dzielnica || '')]));
  window.vehicleSpecsSearch(n).forEach((r) => e.push(['dane:' + r.id, r.v.name, r.matchedSpec || r.v.sub || '']));
  window.sensorsSearch(n).forEach((s) => e.push(['czujniki', s.name, 'Czujnik · ' + (s.vehicle || s.sub || '')]));
  window.noticesSearch(n).forEach((x) => e.push(['biuro', x.title, 'Biuro · ' + (x.date || '')]));
  window.inspectionsSearch(n).forEach((x) => e.push(['przeglad', x.subject, 'Przegląd · ' + (x.responsible || '')]));
  return e;
}
function trescWynikow(q) {
  const s = szukajSprzet(q);
  const w = szukajWiedza(q), p = szukajPytania(q), inne = szukajInne(q);
  // Zapytanie opisowe ("czym ciąć stal"): pokazujemy sprzęt do zadania
  const zad = s.zadanie ? sprzetZadania(s.zadanie) : [];
  const pokrewne = s.mocne.length && !s.mocne.some((i) => slowa(q).filter((t) => !POMIJAJ.has(t)).every((t) => trafienie(i._n, t) || i._nr.includes(t)));
  const sprzet = [...new Set([...s.mocne, ...zad])];
  if (stan.auto) { stan.zakladka = sprzet.length || s.slabe.length ? 'sprzet' : w.length ? 'wiedza' : p.length ? 'pytania' : inne.length ? 'inne' : 'sprzet'; }
  const zakl = [['sprzet','Sprzęt', sprzet.length || s.slabe.length], ['wiedza','Wiedza', w.length], ['pytania','Pytania', p.length], ['inne','Inne', inne.length]];
  let html = `<div class="przel" role="tablist">${zakl.map(([id, n, ile]) => `<button role="tab" data-zakl="${id}" aria-selected="${stan.zakladka === id}">${n} ${ile}</button>`).join('')}</div>`;
  if (stan.zakladka === 'sprzet') {
    if (pokrewne) { html += `<p class="podp">W nazwach nie ma „${esc(q)}”. Pokazuję sprzęt o podobnym znaczeniu.</p>`; }
    if (s.zadanie) { html += `<p class="podp">Pokazuję też sprzęt z grupy <b>${s.zadanie.n}</b>.</p>`; }
    if (sprzet.length) { html += listaSprzetu(sprzet, q); }
    else if (!s.slabe.length) {
      html += `<h2>W spisie nie ma „${esc(q)}”</h2><p class="szare">Spróbuj krótszego słowa, numeru z naklejki albo wybierz zadanie.</p><div class="tagi" style="margin-top:14px">${ZADANIA.map((z, i) => `<button data-go="#/zadanie/${i}">${z.n}</button>`).join('')}</div>`;
    }
    if (s.slabe.length) {
      const pokaz = stan.opis || !sprzet.length;
      html += pokaz ? `<h2>Słowo jest w opisie sprzętu</h2>${s.slabe.map((i) => wiersz(i, {q})).join('')}` : `<button class="wiecej" data-opis>Słowo w opisie sprzętu: ${s.slabe.length}</button>`;
    }
  }
  if (stan.zakladka === 'wiedza') {
    html += w.slice(0, stan.ile).map((f) => `<button class="frag" data-go="#/haslo/${f.w.id}/${f.bi}/${encodeURIComponent(q)}"><b>${esc(f.w.title)}${f.dzial ? ' · ' + esc(f.dzial) : ''}</b><p>${zaznacz(f.tekst, q)}</p></button>`).join('') || '<p class="szare">W wiedzy nie ma tego słowa.</p>';
  }
  if (stan.zakladka === 'pytania') { html += p.slice(0, stan.ile).map((x) => pytanie(x, q)).join('') || '<p class="szare">Żadne pytanie nie zawiera tego słowa.</p>'; }
  if (stan.zakladka === 'inne') { html += (inne.map(([f, t, o]) => stary(f, t, o)).join('') || '<p class="szare">Żadna ulica, czujnik ani wpis z Biura nie pasuje.</p>') + stary('bib:' + q, 'Szukaj w Bibliotece SCD-42', 'Instrukcja, usterki, szkolenie'); }
  const dl = {wiedza: w.length, pytania: p.length}[stan.zakladka] || 0;
  if (dl > stan.ile) { html += `<button class="wiecej" data-ile>Pokaż następne (zostało ${dl - stan.ile})</button>`; }
  return html;
}
const pytanie = (x, q = '') => `<div class="frag"><b>Pytanie ${x.num}</b><p>${zaznacz(x.q, q)}</p><p class="dob">${zaznacz(x.a.find((a) => a.l === x.c)?.t || '', q)}</p></div>`;

function ekranZadanie(i) {
  const z = ZADANIA[i];
  return `${gora()}<main><h1 style="margin-bottom:12px">${z.n}</h1>${listaSprzetu(sprzetZadania(z), '')}</main>`;
}

function ekranWoz(vid, cid, widok) {
  const v = D.vehicles[vid];
  if (!v) { return ekranStart(); }
  if (cid === 'kierowca' || cid === 'dane') { widok = cid; cid = null; }
  if (cid) { return ekranSkrytka(vid, cid); }
  widok = widok || 'skrytki';
  const zakl = [['','skrytki','Skrytki'], ['/kierowca','kierowca','Kierowca'], ['/dane','dane','Dane']];
  let t = '';
  if (widok === 'skrytki') {
    t = obieStrony(vid) + `<div class="tagi" style="margin-top:16px">${v.compartments.map((c) => `<button data-go="#/woz/${vid}/${c.id}">${esc(c.label || c.name)}</button>`).join('')}</div>` + resztaWozu(vid);
  }
  if (widok === 'kierowca') {
    const kit = D.kit[vid] || [], m = SPRZET.filter((i) => i.v === vid && (kit.includes(i.id) || kit.includes(i.id + ':' + i.comp))).sort((a, b) => a.name.localeCompare(b.name, 'pl'));
    const blok = (id) => {
      const c = v.compartments.find((x) => x.id === id), moje = m.filter((i) => i.comp === id);
      return c && moje.length ? `<div class="kb"><span class="gdzie">${esc(c.label)}</span>${moje.map((i) => `<button data-go="#/sprzet/${i.i}">${esc(i.name)}<span class="szare maly" style="white-space:nowrap"> ${esc(i.qty)}</span></button>`).join('')}</div>` : '<div class="kb"></div>';
    };
    const jest = (id) => m.some((i) => i.comp === id);
    t = (window.DRIVER_NOTES[vid] || '') + (SERIA.includes(vid) ? stary('kabina:' + vid, 'Podnoszenie kabiny', 'Zasady i kolejność kroków') : '') + [['przod'], ['kab'], ['k1','d1'], ['k2','d2'], ['k3','d3'], ['k4','d4'], ['tyl'], ['dach'], ['nad']].filter((r) => r.some(jest)).map((r) => `<div class="kr" style="grid-template-columns:repeat(${r.length},minmax(0,1fr))">${r.map(blok).join('')}</div>`).join('');
  }
  if (widok === 'dane') {
    const tab = (o) => `<dl>${Object.entries(o || {}).map(([k, x]) => `<dt>${esc(k)}</dt><dd>${esc(x)}</dd>`).join('')}</dl>`;
    t = `${vid === window.BIB_VEHICLE ? stary('biblioteka', 'Biblioteka SCD-42', 'Usterki, konserwacja, kontrolki, instrukcja') : ''}${SERIA.includes(vid) ? stary('karty:' + vid, 'Karta pojazdu', 'Wszystkie skrytki na jednym ekranie') + stary('kabina:' + vid, 'Podnoszenie kabiny') : ''}<h2>Dane techniczne</h2>${tab(v.specs)}${Object.keys(v.service || {}).length ? `<h2>Obsługa</h2>${tab(v.service)}` : ''}`;
  }
  return `${gora('Sprzęt')}<main><h1>${esc(v.name)}</h1><p class="szare maly">${esc(v.sub)}${v.equipmentDate ? ' · spis z ' + esc(v.equipmentDate) : ''}</p>
    <div class="przel" role="tablist">${zakl.map(([u, id, n]) => `<button role="tab" data-zamien="#/woz/${vid}${u}" aria-selected="${widok === id}">${n}</button>`).join('')}</div>${edycja([['pojazd:' + vid, 'Edytuj pojazd'], ['skrytkaNowa:' + vid, 'Dodaj skrytkę']])}${t}</main>`;
}

function ekranSkrytka(vid, cid) {
  const v = D.vehicles[vid], c = v.compartments.find((x) => x.id === cid);
  if (!c) { return ekranWoz(vid); }
  window.curV = vid; window.curC = cid;
  const m = SPRZET.filter((i) => i.v === vid && i.comp === cid);
  const grupy = [...new Set(m.map((i) => i.group || ''))];
  const gr = (id) => D.groups.find((g) => g.id === id);
  const wg = (a, b) => a.name.localeCompare(b.name, 'pl');
  return `${gora(v.name)}<main>${scena(vid, {lit: [cid], na: cid, niska: true})}<h1 style="margin-top:10px">${esc(c.label || c.name)}${strona(c) ? ', ' + strona(c) : ''}</h1><p class="szare maly">${esc(v.name)}, ${odm(m.length,'pozycja','pozycje','pozycji')}</p>${edycja([[`nowy:${vid}:${cid}`, 'Dodaj sprzęt'], [`grupa:${vid}:${cid}:`, 'Dodaj zestaw'], [`skrytka:${vid}:${cid}`, 'Edytuj skrytkę']])}
    ${zdjeciePunkty(vid, cid) || '<p class="podp" style="margin-top:12px">Brakuje zdjęcia tej skrytki.</p>'}${grupy.map((g) => `${g ? `<h2>${esc(gr(g)?.name || 'Zestaw')}${gr(g)?.nr ? ` <span class="nr">${esc(gr(g).nr)}</span>` : ''}</h2>${gr(g) ? edycja([[`grupa:${vid}:${cid}:${g}`, 'Edytuj zestaw']]) : ''}` : ''}${m.filter((i) => (i.group || '') === g).sort(wg).map((i) => wiersz(i, {tabliczka: false})).join('')}`).join('')}</main>`;
}

// Obsługa urządzenia: klucze "Uruchomienie 1", "Uruchomienie 2" składamy w ponumerowane listy
function obsluga(s) {
  const dzialy = {};
  Object.entries(s).forEach(([k, t]) => { const m = k.match(/^(.+?)\s+(\d+)$/); (dzialy[m ? m[1] : 'Inne'] ||= []).push([m ? +m[2] : 99, t]); });
  return '<h2>Obsługa</h2><div class="tekst">' + Object.entries(dzialy).map(([n, l]) => `<p><b>${esc(n)}</b></p><ol>${l.sort((a, b) => a[0] - b[0]).map((x) => `<li>${esc(x[1])}</li>`).join('')}</ol>`).join('') + '</div>';
}

function ekranSprzet(i) {
  const it = SPRZET.find((x) => x.id === i);
  if (!it) { return ekranStart(); }
  const sp = Object.entries(it.specs || {});
  // To samo w innych miejscach: zgodne pierwsze słowo nazwy (albo jego synonim) i jeszcze jedno, jeśli jest
  const glowne = it._n.filter((w) => w.length > 2 && !/\d/.test(w)).slice(0, 2);
  const inne = SPRZET.filter((x) => x !== it && glowne.length && glowne.every((g) => trafienie(x._n, g) > 8 || WYD(g).some((s) => trafienie(x._n, s) > 8))).slice(0, 8);
  const wie = szukajWiedza(glowne.join(' ')).slice(0, 3);
  return `${gora()}<main><h1>${esc(it.name)}</h1>
    <div style="display:flex;align-items:center;gap:14px;margin:10px 0 6px"><p class="miejsce" ${it.v === 'garaz' ? 'style="font-size:30px"' : ''}>${esc(miejsce(it))}</p><div><p>${esc(opisMiejsca(it))}</p><p>${it.nr ? `<span class="nr" style="font-size:15px">${esc(it.nr)}</span> ` : ''}<b>${esc(it.qty)}</b></p></div></div>
    ${edycja([['sprzet:' + it.id, 'Edytuj sprzęt i zdjęcia']])}${it.photoIds?.length ? `<div class="item-photos moje" id="ip-${esc(it.id)}"></div>` : ''}
    ${it.notes ? `<p class="podp" style="margin-top:12px">${esc(it.notes)}</p>` : ''}
    ${sp.length ? `<h2>Dane techniczne</h2><dl>${sp.map(([k, x]) => `<dt>${esc(k)}</dt><dd>${esc(x)}</dd>`).join('')}</dl>` : '<p class="podp" style="margin-top:12px">W spisie nie ma jeszcze danych technicznych.</p>'}
    ${it.service ? obsluga(it.service) : ''}
    ${it.v === 'garaz' ? '' : `<h2>Gdzie leży</h2>${scena(it.v, {lit: [it.comp], na: it.comp, niska: true})}${zdjeciePunkty(it.v, it.comp, (PUNKTY[it.v + ':' + it.comp] || []).some((x) => x[2].includes(it.id)) ? it.id : 'brak')}`}
    ${inne.length ? `<h2>Podobny sprzęt</h2>${inne.map((x) => `<button class="w" data-go="#/sprzet/${x.i}"><span class="gdzie ${x.v === 'garaz' ? 'g' : ''}">${esc(miejsce(x))}</span><span class="n"><b>${esc(x.name)}</b><span class="szare maly">${esc(D.vehicles[x.v].name)}</span></span><span class="ile">${esc(x.qty)}</span></button>`).join('')}` : ''}
    ${wie.length ? `<h2>Z wiedzy</h2>${wie.map((f) => `<button class="frag" data-go="#/haslo/${f.w.id}/${f.bi}/${encodeURIComponent(glowne.join(' '))}"><b>${esc(f.w.title)}</b><p>${zaznacz(f.tekst, glowne.join(' '))}</p></button>`).join('')}` : ''}</main>`;
}

const GARAZ_ZEST = 'gc_zest'; // ręczna ściąga w Garażu, nie osobny sprzęt
function ekranGaraz() {
  const wg = (a, b) => a.name.localeCompare(b.name, 'pl'), g = SPRZET.filter((i) => i.v === 'garaz').sort(wg);
  const lista = (l) => l.map((i) => wiersz(i, {tabliczka: false})).join('');
  return `${gora('Sprzęt')}<main><h1>Garaż JRG</h1>${edycja([['garazSprzet', 'Dodaj sprzęt']])}${lista(g.filter((i) => i.comp !== GARAZ_ZEST))}<h2>Zestawienie: piły i agregaty</h2>${lista(g.filter((i) => i.comp === GARAZ_ZEST))}</main>`;
}

function ekranWiedza() {
  return `<div class="gora">${pole('', 'Szukaj w wiedzy')}</div><main id="tresc"><h1 style="margin:6px 0 8px">Wiedza</h1>
    ${D.kat.map((k) => wejscie('#/kat/' + k.id, k.name, odm(D.wiedza.filter((w) => w.cat === k.id).length, 'temat','tematy','tematów'))).join('')}
    <h2>Nauka</h2>${stary('pytania', 'Baza pytań', D.quiz.length + ' pytań KG PSP')}${stary('fiszki', 'Fiszki', 'Sprzęt, dzielnice i ulice')}${stary('biblioteka', 'Biblioteka SCD-42', 'Usterki, konserwacja, instrukcja')}</main>`;
}
const ekranKat = (id) => `${gora('Wiedza')}<main><h1 style="margin-bottom:8px">${esc(D.kat.find((k) => k.id === id).name)}</h1>${D.wiedza.filter((w) => w.cat === id).map((w) => wejscie('#/haslo/' + w.id, w.title)).join('')}</main>`;

function ekranHaslo(id, bi, q = '') {
  const w = D.wiedza.find((x) => x.id === id);
  const blok = (b) => {
    if (b.t === 'h') { return `<h2>${zaznacz(b.text, q)}</h2>`; }
    if (b.t === 'p') { return `<p>${zaznacz(b.text, q)}</p>`; }
    if (b.t === 'bullets') { return `<ul>${(b.items || []).map((x) => `<li>${zaznacz(x, q)}</li>`).join('')}</ul>`; }
    if (b.t === 'table') { return `<div class="tab"><table>${b.cols ? `<tr>${b.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>` : ''}${b.rows.map((r) => `<tr>${r.map((c) => `<td>${zaznacz(c, q)}</td>`).join('')}</tr>`).join('')}</table></div>`; }
    if (b.t === 'adr-plate') { return `<div class="adr"><i>${esc(b.kemler)}</i><i>${esc(b.un)}</i></div><p><b>${zaznacz(b.name, q)}</b>, klasa ${esc(b.klasa)}</p><p>${zaznacz(b.why || '', q)}</p>`; }
    return b.src ? `${obraz(b.src)}${b.cap ? `<p class="szare maly">${esc(b.cap)}</p>` : ''}` : '';
  };
  return `${gora()}<main class="tekst"><h1>${esc(w.title)}</h1>${w.blocks.map((b, i) => `<div id="b${i}">${blok(b)}</div>`).join('')}</main>`;
}

function ekranAkcja() {
  return `<main><h1>Akcja</h1>
    ${wejscie('#/karta', 'Karta zdarzenia', 'Praca pompy i postój')}
    <h2>Na ile starczy powietrza</h2>
    <div class="licz" data-licz="powietrze"><label>Butla (l)<input inputmode="decimal" value="6"></label><label>Ciśnienie (bar)<input inputmode="decimal" value="300"></label><label>Zużycie (l/min)<input inputmode="decimal" value="30"></label></div><p class="wynik" id="w-powietrze"></p><p class="szare maly">Wzór jak w Taktyce. Realnie w butli jest ok. 10% mniej powietrza.</p>
    <h2>Zużyty tlen do karty KPP</h2>
    <div class="licz" style="grid-template-columns:1fr 1fr" data-licz="tlen"><label>Czas podawania (min)<input inputmode="decimal" value="10"></label><label>Przepływ (l/min)<input inputmode="decimal" value="15"></label></div><p class="wynik" id="w-tlen"></p>
    <h2>Sprzęt kierowcy</h2>${WOZY.map((v) => wejscie(`#/woz/${v}/kierowca`, D.vehicles[v].name)).join('')}
    <h2>Taktyka i materiały niebezpieczne</h2>
    ${wejscie('#/kat/materialy-niebezpieczne', 'Materiały niebezpieczne (ADR)')}${wejscie('#/czujniki', 'Progi alarmowe czujników')}${stary('czujniki', 'Czujniki na wozach', 'Ile sztuk i w której skrytce')}
    ${TAKTYKA.map(([id, n]) => stary('taktyka:' + id, n)).join('')}${stary('kpp', 'KPP', 'Karta i zasady postępowania')}${stary('mapa', 'Mapa miasta')}</main>`;
}
const TAKTYKA = [['tak-rota1','Rota I'],['tak-rota2','Rota II'],['tak-dowodzenie','Dowodzenie'],['tak-prady','Prądy gaśnicze'],['tak-aparaty','Aparaty powietrzne'],['tak-przeliczniki','Przeliczniki']];
const ekranCzujniki = () => `${gora('Akcja')}<main><h1>Progi alarmowe</h1>${window.SENSORS.map((s) => `<h2>${esc(s.name)}</h2><p class="szare maly">${esc([s.sub, s.vehicle].filter(Boolean).join(' · '))}</p><table><tr><th>Gaz</th><th>1. próg</th><th>2. próg</th><th></th></tr>${(s.gases || []).map((g) => `<tr><td><b>${esc(g.name)}</b></td><td>${esc(g.a1)}</td><td>${esc(g.a2)}</td><td>${esc(g.unit)}</td></tr>`).join('')}</table>`).join('')}</main>`;

/* ---------- KARTA ZDARZENIA ---------- */
// Licznik autopompy: w GBA i GCBA po przecinku są minuty (47,09 = 47 h 9 min), w SCD dziesiąte części godziny (0,1 = 6 min)
const LICZNIK_MINUTY = {wzor: /^(\d+)[,.]([0-5]\d)$/, mnoznik: 1, opis: 'Po przecinku minuty, zawsze dwie cyfry: 47,09 to 47 h 9 min.'};
const LICZNIK_DZIESIATE = {wzor: /^(\d+)[,.](\d)$/, mnoznik: 6, opis: 'Po przecinku jedna cyfra: 0,1 to 6 minut.'};
// Opisy liczników z Obsługi GBA, Wiedzy i przypomnień kierowcy (DRIVER_NOTES w index.html)
Object.assign(LICZNIK_MINUTY, {
  haslo: '0,01 = 1 minuta',
  odczyty: [['12,45','12 godzin i 45 minut'], ['12,59','12 godzin i 59 minut'], ['13,00','następna minuta po 12,59']],
  uwaga: 'Licznik liczy jak zegar. Po przecinku są minuty (od 00 do 59), a nie części godziny: 12,50 to 12 godzin i 50 minut, a nie 12 i pół godziny.',
});
Object.assign(LICZNIK_DZIESIATE, {
  haslo: '0,1 = 6 minut',
  odczyty: [['0,1','6 minut'], ['0,5','30 minut'], ['1,0','1 godzina']],
  uwaga: 'Licznik jest dziesiętny. Po przecinku są dziesiąte części godziny, a nie minuty.',
});
const KARTA_WOZY = {v1: ['GBA', 'Volvo', LICZNIK_MINUTY], v2: ['GCBA', 'Volvo', LICZNIK_MINUTY], v3: ['SCD', 'Iveco', LICZNIK_DZIESIATE]};
const KARTA_KLUCZ = 'karta-zdarzenia-2', DOBA = 1440, POSTOJ_CO = 5;
// Wiersze jak na papierze: [pole i podpis "od", pole i podpis "do", pole stanu pompy]
const KARTA_WIERSZE = {
  akcja: [[['wyjazd','wyjazd'], ['przyjazd','na miejscu'], 'pompa1'], [['koniec','koniec'], ['powrot','powrót'], 'pompa2']],
  rozruch: [[['wyjazd','od'], ['powrot','do'], 'pompa1']],
};

// Wpisy zostają w telefonie, osobno dla każdego wozu, żeby nie zginęły po zamknięciu aplikacji
let karta = {woz: 'v1', wpisy: {}};
try { karta = {...karta, ...JSON.parse(localStorage.getItem(KARTA_KLUCZ))}; } catch { /* uszkodzony zapis: zaczynamy od pustej karty */ }
const wpisKarty = () => (karta.wpisy[karta.woz] ||= {tryb: 'akcja'});
const zapiszKarte = () => { try { localStorage.setItem(KARTA_KLUCZ, JSON.stringify(karta)); } catch { /* brak miejsca: liczymy dalej bez zapisu */ } };

const minutyLicznika = (t, l) => { const m = (t || '').trim().match(l.wzor); return m ? +m[1] * 60 + +m[2] * l.mnoznik : null; };
const roznica = (a, b) => (a == null || b == null ? null : b - a);
// Minuty między godzinami, także przez północ
function ileMinut(a, b) {
  if (!a || !b) { return null; }
  const min = (t) => { const [g, m] = t.split(':'); return +g * 60 + +m; };
  return (min(b) - min(a) + DOBA) % DOBA;
}

function policzKarte(k, licznik) {
  const akcja = k.tryb === 'akcja';
  // Na akcji liczymy dopiero, gdy są wszystkie cztery godziny
  const komplet = k.wyjazd && k.powrot && (!akcja || (k.przyjazd && k.koniec));
  const realny = !komplet ? null : akcja ? ileMinut(k.przyjazd, k.koniec) : ileMinut(k.wyjazd, k.powrot);
  const stany = [k.pompa0, k.pompa1, akcja ? k.pompa2 : ''].map((t) => minutyLicznika(t, licznik));
  const pompa = roznica(stany[0], stany[1]), pompaPowrot = roznica(stany[1], stany[2]);
  const uwagi = [];

  if ([k.pompa0, k.pompa1, akcja ? k.pompa2 : ''].some((t, i) => t?.trim() && stany[i] === null)) { uwagi.push('Zły zapis stanu pompy. ' + licznik.opis); }
  if (pompa < 0 || (pompaPowrot !== null && pompaPowrot < 0)) { uwagi.push('Stan pompy jest mniejszy niż w poprzednim wpisie.'); }
  // Godziny wpisane nie po kolei razem obiegają zegar więcej niż raz
  const etapy = [ileMinut(k.wyjazd, k.przyjazd), ileMinut(k.przyjazd, k.koniec), ileMinut(k.koniec, k.powrot)];
  const poKolei = !akcja || etapy.reduce((a, b) => a + b, 0) < DOBA;
  if (!poKolei) { uwagi.push('Godziny nie są po kolei.'); }
  if (realny !== null && pompa > realny) { uwagi.push(`Pompa: ${pompa} min, to więcej niż realny czas (${realny} min). Sprawdź godziny i stan licznika.`); }

  const gotowe = poKolei && realny !== null && pompa !== null && pompa >= 0 && pompa <= realny;
  const postoj = gotowe ? Math.floor((realny - pompa) / POSTOJ_CO) * POSTOJ_CO : null;
  return {akcja, realny, pompa, pompaPowrot, postoj, uwagi};
}

// Formularz wygląda jak papierowa karta: szare kratki się wpisuje, białe liczą się same
function ekranKarta() {
  const k = wpisKarty(), licznik = KARTA_WOZY[karta.woz][2];
  const wybor = (pole, lista, akt) => `<div class="seg">${lista.map(([id, n, pod]) => `<button data-karta-${pole}="${id}" aria-pressed="${id === akt}">${n}${pod ? `<small>${pod}</small>` : ''}</button>`).join('')}</div>`;
  const godzina = ([id, n]) => `<td class="wpisz"><button data-karta-czas="${id}" aria-label="${n} ${k[id] || 'puste'}"><small>${n}</small><b>${k[id] || ''}</b></button></td>`;
  const stanPompy = (id, opis) => `<input inputmode="decimal" autocomplete="off" aria-label="${opis}" data-karta="${id}" value="${esc(k[id])}">`;
  const wiersze = KARTA_WIERSZE[k.tryb].map(([od, dokad, pompa], i) => `<tr>${godzina(od)}${godzina(dokad)}<td id="k-pompa${i}"></td><td class="wpisz">${stanPompy(pompa, 'Stan pompy, wiersz ' + (i + 1))}</td><td id="k-postoj${i}"></td></tr>`).join('');
  return `${gora()}<main class="karta-z"><h1>Karta zdarzenia</h1>
    ${wybor('woz', Object.entries(KARTA_WOZY).map(([id, w]) => [id, w[0], w[1]]), karta.woz)}${wybor('tryb', [['akcja','Akcja'],['rozruch','Rozruch']], k.tryb)}
    <div class="poprz"><span>Poprzedni stan pompy</span>${stanPompy('pompa0', 'Poprzedni stan pompy')}</div>
    <table><tr><th colspan="2">Godziny</th><th>Napęd urządzeń</th><th>Stan licznika</th><th>Praca na postoju</th></tr>${wiersze}</table>
    <div id="w-karta" aria-live="polite"></div>
    <button class="wiecej" data-karta-nowa>Nowy wpis</button>
    <h2>Jak czytać licznik ${KARTA_WOZY[karta.woz][0]}</h2><p class="wynik">${licznik.haslo}</p>
    <dl>${licznik.odczyty.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><p class="opis">${licznik.uwaga}</p>
    <h2>Jak liczyć postój</h2><ul class="opis"><li>Czas pompy wpisz co do minuty, tak jak wskazuje licznik.</li><li>Postój wpisz co 5 minut: 5, 10, 15 i tak dalej.</li><li>Pompa i postój razem nie mogą przekroczyć realnego czasu pracy.</li></ul>
    <p class="opis">Przykład: od 7:40 do 7:56 jest 16 minut, pompa 6, więc postój 10. Od 7:40 do 7:50 jest 10 minut, pompa 6, więc zamiast postoju kreska.</p></main>`;
}

function pokazKarte() {
  const cel = $('#w-karta'); if (!cel) { return; }
  const w = policzKarte(wpisKarty(), KARTA_WOZY[karta.woz][2]);
  const uwagi = document.activeElement?.dataset?.karta ? [] : w.uwagi; // w trakcie pisania liczba jest niepełna, więc nie ostrzegamy
  const ile = (n) => (n === null || n < 0 ? '' : n || '-');
  $('#k-pompa0').textContent = ile(w.pompa); $('#k-postoj0').textContent = ile(w.postoj);
  if (w.akcja) { $('#k-pompa1').textContent = ile(w.pompaPowrot) || '-'; $('#k-postoj1').textContent = '-'; }

  const suma = w.postoj === null ? `<p class="szare">Postój policzy się, gdy wpiszesz ${w.akcja ? 'cztery godziny' : 'obie godziny'} oraz poprzedni i nowy stan pompy.</p>`
    : `<p>Pompa ${w.pompa} + postój ${w.postoj} = <b>${w.pompa + w.postoj} min</b>. Realny czas${w.akcja ? ' na miejscu' : ''}: <b>${w.realny} min</b>.</p>`;
  cel.innerHTML = uwagi.map((u) => `<p class="uwaga">${esc(u)}</p>`).join('') + (uwagi.length && w.postoj === null ? '' : suma);
}

// Karuzela godzin: startuje od wpisanej godziny, a w pustym polu od aktualnej w Polsce. Zapisuje dopiero "Gotowe"
const ROLKA_WYS = 44, ROLKA_KOPIE = 7; // wysokość pozycji jak w CSS; kopie listy, żeby po 59 szło dalej 00
const dwieCyfry = (n) => String(n).padStart(2, '0');
const terazWPolsce = () => new Intl.DateTimeFormat('pl-PL', {timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(new Date());
const zamknijRolke = () => $('.rolka')?.remove();
function otworzRolke(id, napis) {
  zamknijRolke();
  const start = (wpisKarty()[id] || terazWPolsce()).split(':').map(Number);
  const kolumna = (ile, opis) => `<div class="kol" data-ile="${ile}" aria-label="${opis}">${Array.from({length: ile * ROLKA_KOPIE}, (_, i) => `<i>${dwieCyfry(i % ile)}</i>`).join('')}</div>`;
  P2.insertAdjacentHTML('beforeend', `<div class="rolka" data-pole="${id}"><div class="arkusz" role="dialog" aria-label="${esc(napis)}"><header><button data-rolka="wyczysc">Wyczyść</button><b>${esc(napis)}</b><button data-rolka="gotowe">Gotowe</button></header><div class="kola">${kolumna(24, 'Godziny')}<span>:</span>${kolumna(60, 'Minuty')}</div></div></div>`);
  P2.querySelectorAll('.rolka .kol').forEach((k, i) => { k.scrollTop = (Math.floor(ROLKA_KOPIE / 2) * k.dataset.ile + start[i]) * ROLKA_WYS; });
}
function klikRolki(e) {
  const guzik = e.target.closest('[data-rolka]')?.dataset.rolka, r = $('.rolka');
  if (!guzik) {
    if (e.target.matches('.kol i')) { e.target.parentElement.scrollTo({top: [...e.target.parentElement.children].indexOf(e.target) * ROLKA_WYS, behavior: 'smooth'}); }
    if (e.target === r) { zamknijRolke(); } // dotknięcie obok: bez zmian
    return;
  }
  const godzina = [...r.querySelectorAll('.kol')].map((k) => dwieCyfry(Math.round(k.scrollTop / ROLKA_WYS) % k.dataset.ile)).join(':');
  wpisKarty()[r.dataset.pole] = guzik === 'gotowe' ? godzina : '';
  zapiszKarte(); zamknijRolke(); odswiezListe();
}

// Końcowy stan pompy przechodzi do następnego wpisu jako poprzedni
function nowaKarta() {
  const k = wpisKarty();
  karta.wpisy[karta.woz] = {tryb: k.tryb, pompa0: (k.tryb === 'akcja' && k.pompa2) || k.pompa1 || k.pompa0};
  zapiszKarte(); rysuj();
}

// Nowości zbiera codzienny automat w repozytorium ppoz-wiadomosci. Ostatnią kopię trzyma service worker
const NOWOSCI_URL = 'https://raw.githubusercontent.com/tomasz66/ppoz-wiadomosci/main/';
const OFICJALNE = /^https:\/\/([a-z0-9-]+\.)*(sejm\.gov\.pl|eli\.gov\.pl|gov\.pl|cnbop\.pl|pkn\.pl|iso\.org|eur-lex\.europa\.eu)\//;
const NAZWY_AKTOW = {'DU/2026/1276': 'Oznakowanie punktów schronienia', 'DU/2026/815': 'Ustawa o ochronie przeciwpożarowej: plany ratownicze', 'DU/2026/556': 'Dopuszczenia CNBOP: pojazdy pożarnicze'};
const ZE_SWIATA = 30; // tyle zdarzeń zagranicznych pokazujemy
let nowosci = null, bladNowosci = false, pobieranie = null;

function ulozNowosci(w, prz) {
  const DZIS = new Date().toLocaleDateString('sv'), lista = (x) => (Array.isArray(x) ? x : [x]).filter(Boolean).map(String);
  const zr = (x) => x.zrodla || (/^http/.test(x.link || '') ? [[x.link_nazwa || 'Źródło', x.link]] : [[x.zrodlo || 'Źródło', '']]);
  const pl = (d) => d.split('-').reverse().join('.');
  const akt = (x) => ({typ: 'przepisy', od: x.od, grupa: !x.od || x.od > DZIS ? 'Wejdzie niebawem' : 'Już obowiązuje', data: x.od ? 'od ' + pl(x.od) : x.etap, tytul: x.krotko || NAZWY_AKTOW[x.id] || x.tytul, zajawka: x.co, tresc: [x.co], punkty: x.punkty, przyklad: x.przyklad, praktyka: x.dla, opowiedz: x.opowiedz, zrodla: [[x.id.startsWith('DU/') ? `Dz.U. ${x.id.split('/')[1]} poz. ${x.id.split('/')[2]}` : 'Przebieg prac w Sejmie', x.link]]});
  const akty = (prz.zmiany || []).filter((x) => x.co && x.od && x.rodzaj !== 'UCHYLONY' && (x.glowny || x.wazne || /straż/i.test(x.krotko || ''))).map(akt);
  const terminy = (w.terminy || []).filter((x) => x.data > DZIS && !/NIST/.test(x.tytul)).map((x) => ({typ: 'przepisy', od: x.data, grupa: 'Wejdzie niebawem', data: pl(x.data), tytul: x.tytul, zajawka: x.opis, tresc: lista([x.opis, x.wiecej]), opowiedz: x.opowiedz, zrodla: zr(x)}));
  const zdarz = (w.wydarzenia || []).map((x) => ({typ: 'zdarzenia', grupa: x.kraj === 'Polska' ? 'Polska' : 'Świat', kraj: x.kraj, data: x.data, tytul: x.tytul, zajawka: x.zajawka, tresc: lista(x.tresc), wniosek: x.wniosek, praktyka: x.praktyka, zrodla: zr(x)}));
  return [
    ...(prz.projekty || []).filter((x) => x.co).map(akt),
    ...[...akty.filter((x) => x.od > DZIS), ...terminy].sort((a, b) => a.od.localeCompare(b.od)),
    ...akty.filter((x) => x.od <= DZIS).sort((a, b) => b.od.localeCompare(a.od)),
    ...zdarz.filter((x) => x.grupa === 'Polska'), ...zdarz.filter((x) => x.grupa !== 'Polska').slice(0, ZE_SWIATA),
    ...[...(w.nowosci || []), ...(w.badania || []), ...(w.baterie || [])].map((x) => ({typ: 'technika', tytul: x.tytul, tresc: lista(x.tresc), zrodla: zr(x)})),
    ...(w.czywiesz || []).map((x) => ({typ: 'ciekawostki', tytul: x.tekst, tresc: [], zrodla: zr(x)})),
    ...(w.historia || []).map((x) => ({typ: 'ciekawostki', data: String(x.rok), tytul: x.tytul, zajawka: x.tekst, tresc: lista([x.tekst, x.wiecej]), zrodla: zr(x)})),
  // Przepis bez prostego komentarza albo bez oficjalnego źródła nie wchodzi
  ].filter((x) => x.typ !== 'przepisy' || (x.opowiedz && x.zrodla.every(([, u]) => OFICJALNE.test(u))));
}
function pobierzNowosci() {
  pobieranie ||= Promise.all(['wiadomosci.json', 'przepisy-zmiany.json'].map((p) => fetch(NOWOSCI_URL + p).then((r) => { if (!r.ok) { throw new Error(r.status); } return r.json(); })))
    .then(([w, p]) => { nowosci = ulozNowosci(w, p); bladNowosci = false; })
    .catch((e) => { console.error('Nowości', e); bladNowosci = true; pobieranie = null; })
    .then(() => { if (/^#\/nowos/.test(location.hash) && nowyWidok()) { rysuj(); } });
}
const czekaj = () => { if (!bladNowosci) { pobierzNowosci(); } return bladNowosci ? '<p class="podp">Nie udało się pobrać nowości. Sprawdź internet.</p><button class="wiecej" data-ponow>Spróbuj ponownie</button>' : '<p class="szare">Pobieram nowości.</p>'; };

const DZIALY_N = [['przepisy','Przepisy'],['zdarzenia','Zdarzenia'],['technika','Technika'],['ciekawostki','Ciekawostki']];
const ekranNowosci = () => `<main><h1 style="margin-bottom:10px">Nowości</h1><div class="seg">${DZIALY_N.map(([id, n]) => `<button data-now="${id}" aria-pressed="${stan.nowosci === id}" style="font-size:14px">${n}</button>`).join('')}</div>
  ${!nowosci ? czekaj() : nowosci.map((x, i) => x.typ === stan.nowosci ? `${x.grupa && x.grupa !== nowosci[i - 1]?.grupa ? `<h2>${x.grupa}</h2>` : ''}<button class="wpis" data-go="#/nowosc/${i}"><span class="szare maly">${esc([x.kraj, x.data].filter(Boolean).join(', '))}</span><b>${esc(x.tytul)}</b>${x.zajawka ? `<span>${esc(x.zajawka)}</span>` : ''}</button>` : '').join('')}</main>`;
const ekranNowosc = (i) => { const x = nowosci?.[i]; if (!x) { return `${gora('Nowości')}<main>${nowosci ? '<h1>Nie ma już tego wpisu</h1>' : czekaj()}</main>`; } return `${gora('Nowości')}<main class="tekst"><h1>${esc(x.tytul)}</h1><p class="szare maly">${esc([x.kraj, x.data].filter(Boolean).join(', '))}</p>${x.opowiedz ? `<div class="sedno"><h2>Jak to opowiedzieć</h2><p>${esc(x.opowiedz)}</p></div>` : ''}${x.tresc.map((t) => `<p>${esc(t)}</p>`).join('')}${x.punkty ? `<h2>Najważniejsze</h2><ul>${x.punkty.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${x.przyklad ? `<h2>Przykład</h2><p>${esc(x.przyklad)}</p>` : ''}${x.wniosek ? `<h2>Wniosek</h2><p>${esc(x.wniosek)}</p>` : ''}${x.praktyka ? `<h2>${x.typ === 'przepisy' ? 'Dla inspektora' : 'Na służbie'}</h2><p>${esc(x.praktyka)}</p>` : ''}<h2>${x.typ === 'przepisy' ? 'Oficjalne źródło' : 'Źródło'}</h2>${x.zrodla.map(([n, u]) => u ? `<p><a class="link" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></p>` : `<p>${esc(n)}</p>`).join('')}</main>`; };

const ekranWiecej = () => `<main><h1 style="margin-bottom:8px">Więcej</h1>
  <button class="w" data-fn="edycja"><span class="n"><b>Edycja danych</b><span class="szare maly">${EDYCJA() ? 'Przyciski edycji są przy wozach, skrytkach i sprzęcie' : 'To samo co ołówek na górze'}</span></span><span class="ile">${EDYCJA() ? 'włączona' : 'wyłączona'}</span></button>
  <h2>Jednostka</h2>${stary('biuro', 'Biuro', window.NOTICES.length ? odm(window.NOTICES.length, 'komunikat','komunikaty','komunikatów') : 'Brak komunikatów')}${stary('przeglad', 'Przegląd', 'Sprzęt i odpowiedzialni')}
  <h2>Zestawienia</h2>${stary('karty:v1', 'Karty pojazdów', 'Skrytki i dane na jednym ekranie')}${stary('karty:all', 'Zestawienie wozów', 'Agregaty, kanistry, piły i węże')}
  <h2>Aplikacja</h2>${stary('kopia', 'Zapisz kopię zapasową', 'Plik ze spisem i zdjęciami')}
  ${EDYCJA() ? stary('reset', 'Usuń wszystkie moje zmiany', 'Wraca pierwotny spis') + stary('wyloguj', 'Wyloguj się') : ''}</main>`;

/* ---------- NAWIGACJA ---------- */
const DZIALY = [['#/','Sprzęt',I.lupa],['#/akcja','Akcja',I.akcja],['#/wiedza','Wiedza',I.wiedza],['#/nowosci','Nowości',I.nowosci],['#/wiecej','Więcej',I.wiecej]];
const DZIAL = {'':0, szukaj:0, woz:0, garaz:0, sprzet:0, zadanie:0, akcja:1, karta:1, taktyka:1, czujniki:1, wiedza:2, kat:2, haslo:2, nowosci:3, nowosc:3, ile:0, wiecej:4};
const miejscaCzytania = {};
let obecny = null, glebokosc = 0;

function rysuj() {
  zamknijRolke();
  const h = location.hash || '#/', p = h.slice(2).split('/').map(decodeURIComponent);
  if (p[0] === 's') { wrocDoStarego(p[1]); return; }
  pokazNowy();
  const wraca = h in miejscaCzytania && rysuj.wstecz;
  const e = $('#ekran');
  if (p[0] !== 'zadanie' && p[0] !== 'szukaj') { stan.filtr = null; }
  const ekrany = {
    '': ekranStart, szukaj: () => `<div class="gora">${pole(p[1])}</div><main id="tresc">${trescWynikow(p[1] || '')}</main>`,
    woz: () => p[1] === 'garaz' ? ekranGaraz() : ekranWoz(p[1], p[2]), garaz: ekranGaraz, sprzet: () => ekranSprzet(p[1]), zadanie: () => ekranZadanie(+p[1]),
    wiedza: ekranWiedza, kat: () => ekranKat(p[1]), haslo: () => ekranHaslo(p[1], p[2], p[3]),
    akcja: ekranAkcja, karta: ekranKarta, czujniki: ekranCzujniki, ile: () => ekranIle(p[1]), nowosci: ekranNowosci, nowosc: () => ekranNowosc(+p[1]), wiecej: ekranWiecej,
  };
  powrot = null;
  e.innerHTML = (ekrany[p[0]] || ekranStart)();
  wstawGotowe();
  belka();
  pasek(DZIAL[p[0]] ?? 0);
  obecny = h;
  if (wraca) { scrollTo(0, miejscaCzytania[h]); }
  else if (p[0] === 'haslo' && p[2]) { const b = $('#b' + p[2]), m = b?.querySelector('mark') || b; if (m) { scrollTo(0, m.getBoundingClientRect().top + scrollY - 220); } }
  else { scrollTo(0, 0); }
  rysuj.wstecz = false;
  licz();
  podepnijModel();
  if (p[0] === 'woz') { wczytajSkrytki(p[1]); }
  if (p[0] === 'sprzet') { window.loadItemPhotos(SPRZET.filter((i) => i.id === p[1])); }
}
// Stała belka: powrót albo nazwa, a po prawej zawsze te same cztery przyciski
function belka() {
  const noc = document.documentElement.dataset.theme === 'dark';
  const guzik = (atr, ikona, opis, on) => `<button ${atr} aria-label="${opis}" title="${opis}" ${on === undefined ? '' : `aria-pressed="${!!on}"`}>${ikona}</button>`;
  $('#belka').innerHTML = (powrot ? `<button class="wstecz" data-wstecz>${I.wstecz}<span>${esc(powrot)}</span></button>` : '<button class="nazwa" data-go="#/">Pomocnik Strażaka</button>')
    + guzik('data-go="#/"', I.dom, 'Strona główna') + guzik('data-fn="odswiez"', I.odswiez, 'Odśwież aplikację') + guzik('data-fn="edycja"', I.edycja, 'Edycja danych', EDYCJA()) + guzik('id="motyw"', noc ? I.dzien : I.noc, noc ? 'Tryb jasny' : 'Tryb ciemny');
}
function pasek(akt) { $('#pas').innerHTML = DZIALY.map(([go, n, i], k) => `<button data-go="${go}" ${k === akt ? 'aria-current="page"' : ''}>${i}${n}</button>`).join(''); }

/* ---------- STARE EKRANY ---------- */
const DZIAL_STARY = {taktyka:1, kpp:1, sensors:1, 'city-map':1, 'street-detail':1, 'cab-tilt':1, 'quiz-home':2, 'quiz-list':2, 'fiszki-hub':2, 'fiszki-mode':2, 'fiszki-session':2, bib:2, 'bib-section':2};
// Ekrany, które trzeba złożyć od nowa przy powrocie (liczą postęp albo pokazują dane z edycji)
const SWIEZE = {'fiszki-hub': 'showFiszkiHub', biuro: 'showBiuro', 'przeglad-home': 'showPrzeglad', karty: 'showKarty', sensors: 'showSensors'};
const OD_ZERA = {...SWIEZE, taktyka: 'showTaktyka', kpp: 'showKppFromTab', 'city-map': 'showCityMap', 'quiz-home': 'showQuizHome', bib: 'showBiblioteka'};
const otwarte = new Set();
const staryWidok = window.switchView;
const nowyWidok = () => document.body.classList.contains('nowy');

function pokazNowy() {
  if (nowyWidok()) { return; }
  document.body.classList.add('nowy');
  // Inaczej zmiana w chmurze otworzyłaby stary ekran z powrotem
  document.querySelectorAll('.view.active').forEach((v) => v.classList.remove('active'));
}
function pokazStary(id) {
  const n = id.replace('view-', ''), go = '#/s/' + n;
  if (nowyWidok()) { miejscaCzytania[obecny] = scrollY; }
  staryWidok(id);
  document.body.classList.remove('nowy');
  otwarte.add(n);
  if (location.hash !== go) { glebokosc++; history.pushState({g: glebokosc}, '', go); }
  obecny = go;
  pasek(DZIAL_STARY[n] ?? 4);
  powrot = 'Wróć'; belka();
}
function wrocDoStarego(n) {
  const fn = otwarte.has(n) ? SWIEZE[n] : OD_ZERA[n];
  if (fn) { window[fn](); return; }
  if (otwarte.has(n)) { pokazStary('view-' + n); return; }
  history.replaceState(history.state, '', '#/'); rysuj();
}
const wroc = () => { if (glebokosc > 0) { history.back(); } else { idz('#/'); } };

// Po zapisie w oknie edycji: zostań, gdzie jesteś, a jeśli miejsce zniknęło, pokaż skrytkę
function poEdycji(go) {
  const h = location.hash || '#/', id = h.startsWith('#/sprzet/') && decodeURIComponent(h.slice(9));
  if (h === go || (id && SPRZET.some((i) => i.id === id))) { odswiezListe(); return; }
  if (id) { history.replaceState(history.state, '', go); rysuj(); return; }
  idz(go);
}
const ZYWE = /^#\/(szukaj|woz|garaz|sprzet|zadanie|ile|czujniki|wiecej|$)/; // ekrany zależne od danych z chmury
let czekaOdswiezenie = 0;
function odswiezPoZmianie() {
  clearTimeout(czekaOdswiezenie);
  czekaOdswiezenie = setTimeout(() => {
    if (!nowyWidok() || !ZYWE.test(location.hash || '#/')) { return; }
    const q = document.activeElement?.id === 'q' && $('#q').value;
    if (q === false) { if (!$('.dymek')) { odswiezListe(); } return; }
    $('#tresc').innerHTML = q.trim() ? trescWynikow(q) : trescStart(); podepnijModel();
  }, 120);
}

const oryginal = {rebuildD: window.rebuildD, rerender: window.rerenderCurrentView, zamknij: window.closeEditSheet};
Object.assign(window, {
  switchView: (id) => { if (id === 'view-home') { idz('#/'); } else { pokazStary(id); } },
  showHome: () => idz('#/'),
  showVehicle: (v) => poEdycji(v === 'garaz' ? '#/garaz' : '#/woz/' + v),
  showCompartment: (v, c) => poEdycji(v === 'garaz' ? '#/garaz' : `#/woz/${v}/${c}`),
  showWiedzaHub: () => idz('#/wiedza'), showWiedzaList: (k) => idz('#/kat/' + k), showWiedzaEntry: (id) => idz('#/haslo/' + id),
  rebuildD: () => { oryginal.rebuildD(); przelicz(); },
  rerenderCurrentView: () => { belka(); if (nowyWidok()) { odswiezPoZmianie(); } else { oryginal.rerender(); } },
  closeEditSheet: () => { oryginal.zamknij(); odswiezPoZmianie(); },
});
// Model 3D (ok. 600 KB) wczytujemy dopiero, gdy jest potrzebny
let silnik = null;
const skrypt = (src) => new Promise((ok, zle) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = zle; document.head.append(s); });
function podepnijModel() {
  const s = $('[data-scena]'); if (!s) { return; }
  const vid = s.dataset.scena, lit = s.dataset.lit.split(' ').filter(Boolean);
  silnik ||= skrypt('three.min.js').then(() => skrypt('model.js')).catch(() => { silnik = null; });
  silnik.then(() => {
    if (!s.isConnected) { return; }
    if (!window.Model?.dziala()) { s.innerHTML = plan(vid, {lit: new Set(lit)}); return; }
    window.Model.pokaz(s, vid, {lit, na: s.dataset.na || null, gdyKlik: (v, c) => idz(`#/woz/${v}/${c}`)});
  });
}
function idz(go) {
  if (go === location.hash) { scrollTo(0, 0); return; }
  miejscaCzytania[obecny] = scrollY;
  glebokosc++;
  history.pushState({g: glebokosc}, '', go);
  rysuj();
}
history.scrollRestoration = 'manual';
addEventListener('popstate', (e) => { miejscaCzytania[obecny] = scrollY; glebokosc = e.state?.g || 0; rysuj.wstecz = true; rysuj(); });

function szukaj(q) {
  const wWiedzy = (location.hash || '#/').startsWith('#/wiedza');
  if (!q.trim()) { history.replaceState(history.state, '', '#/'); $('#tresc').innerHTML = trescStart(); podepnijModel(); $('#czysc').hidden = true; obecny = '#/'; return; }
  const bylWynik = (location.hash || '').startsWith('#/szukaj');
  const go = '#/szukaj/' + encodeURIComponent(q);
  if (bylWynik) { history.replaceState(history.state, '', go); }
  else { miejscaCzytania[obecny] = scrollY; glebokosc++; history.pushState({g: glebokosc}, '', go); stan.auto = !wWiedzy; stan.zakladka = wWiedzy ? 'wiedza' : 'sprzet'; }
  obecny = go; stan.filtr = null; stan.opis = false; stan.ile = 40;
  $('#tresc').innerHTML = trescWynikow(q);
  podepnijModel();
  $('#czysc').hidden = false;
  scrollTo(0, 0);
}
function odswiezListe() { const y = scrollY; rysuj(); scrollTo(0, y); }

function licz() {
  pokazKarte();
  const w = (n) => [...P2.querySelectorAll(`[data-licz=${n}] input`)].map((i) => parseFloat(i.value.replace(',', '.')));
  if (!$('#w-powietrze')) { return; }
  const [v, b, z] = w('powietrze'), [c, f] = w('tlen');
  const dobre = (...x) => x.every((n) => n > 0);
  $('#w-powietrze').textContent = dobre(v, b, z) ? Math.floor(v*b/z) + ' min' : 'Wpisz trzy liczby';
  $('#w-tlen').textContent = dobre(c, f) ? String(Math.round(c*f*10)/10).replace('.', ',') + ' l tlenu' : 'Wpisz dwie liczby';
}

P2.addEventListener('input', (e) => {
  if (e.target.id === 'q') { szukaj(e.target.value); }
  if (e.target.closest('[data-licz]')) { licz(); }
  if (e.target.dataset.karta) { wpisKarty()[e.target.dataset.karta] = e.target.value; zapiszKarte(); pokazKarte(); }
});
P2.addEventListener('focusout', (e) => { if (e.target.dataset.karta) { setTimeout(pokazKarte); } });
document.addEventListener('keydown', (e) => {
  if (e.target.id === 'q' && e.key === 'Enter') { e.target.blur(); }
  if (e.target.matches?.('.sk') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); idz(e.target.dataset.go); }
  if (e.key === 'Escape') { window.closePhotoLightbox(); }
});
P2.addEventListener('click', (e) => {
  const t = (s) => e.target.closest(s);
  if (!t('.pkt') && !t('.dymek')) { zamknijDymek(); }
  if (t('#czysc')) { $('#q').value = ''; szukaj(''); $('#q').focus(); return; }
  if (t('[data-wstecz]')) { wroc(); return; }
  if (t('[data-fn]')) { const [f, ...a] = t('[data-fn]').dataset.fn.split(':'); FUNKCJE[f](a.join(':')); return; }
  if (t('[data-ed]')) { const [f, ...a] = t('[data-ed]').dataset.ed.split(':'); EDYTUJ[f](...a); return; }
  if (t('[data-ponow]')) { bladNowosci = false; rysuj(); return; }
  if (t('[data-model]')) { const v = t('[data-model]').dataset.model; $('#model3d').innerHTML = scena(v) + boki(v); podepnijModel(); return; }
  if (t('[data-bok]')) { window.Model?.strona(t('[data-bok]').dataset.bok); return; }
  if (t('[data-now]')) { stan.nowosci = t('[data-now]').dataset.now; rysuj(); return; }
  if (t('[data-pkt]')) { pokazDymek(t('[data-pkt]')); return; }
  if (t('[data-filtr]')) { const f = t('[data-filtr]').dataset.filtr; stan.filtr = f && f !== stan.filtr ? f : null; odswiezListe(); return; }
  if (t('[data-zakl]')) { stan.auto = false; stan.zakladka = t('[data-zakl]').dataset.zakl; stan.ile = 40; rysuj(); return; }
  if (t('[data-opis]')) { stan.opis = true; odswiezListe(); return; }
  if (t('[data-ile]')) { stan.ile += 40; odswiezListe(); return; }
  if (t('[data-zamien]')) { history.replaceState(history.state, '', t('[data-zamien]').dataset.zamien); rysuj(); return; }
  if (t('.rolka')) { klikRolki(e); return; }
  if (t('[data-karta-czas]')) { document.activeElement?.blur(); otworzRolke(t('[data-karta-czas]').dataset.kartaCzas, t('[data-karta-czas] ').querySelector('small').textContent); return; }
  if (t('[data-karta-woz]')) { karta.woz = t('[data-karta-woz]').dataset.kartaWoz; zapiszKarte(); odswiezListe(); return; }
  if (t('[data-karta-tryb]')) { wpisKarty().tryb = t('[data-karta-tryb]').dataset.kartaTryb; zapiszKarte(); odswiezListe(); return; }
  if (t('[data-karta-nowa]')) { if (confirm('Wyczyścić ten wpis? Ostatni stan pompy zostanie jako poprzedni.')) { nowaKarta(); } return; }
  if (t('#motyw')) { window.toggleTheme(); belka(); return; }
  if (t('[data-lupa]')) { window.openPhotoLightbox(t('[data-lupa]').src); return; }
  if (t('[data-go]')) { idz(t('[data-go]').dataset.go); }
});
stan.auto = true;
history.replaceState({g: 0}, '', location.hash || '#/');
rysuj();
wczytajBoki();
setTimeout(pobierzNowosci, 4000); // w tle, żeby nowości były też bez zasięgu
})();
