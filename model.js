'use strict';
/* Trójwymiarowe wozy: bryła rysowana, w otwartych skrytkach prawdziwe zdjęcia.
   Osie: x = przód wozu, y = góra, z = strona dowódcy (kierowca ma z ujemne). Wymiary w metrach. */
window.Model = (() => {
  const WYM = {
    v1: {L: 8.37, W: 2.5, H: 3.33, kab: 2.95, dach: 2.92, boki: [['1', .33], ['2', .37], ['3', .30]]},
    v2: {L: 8.86, W: 2.5, H: 3.42, kab: 2.75, dach: 3.0, boki: [['1', .33], ['2', .37], ['3', .30]]},
    v3: {L: 10.4, W: 2.5, H: 3.4, kab: 2.15, dach: 2.2, boki: [['1', .17], ['2', .30], [null, .20], ['3', .165], ['4', .165]]},
  };
  // Którą część zdjęcia pokazać w skrytce [x, y, szerokość, wysokość] (część plików to dwa ujęcia jedno pod drugim)
  const KADR = {'v1:k1': [0, 0, 1, .495], 'v1:k2': [0, .5, 1, .5], 'v1:d1': [0, 0, 1, .357], 'v2:k2': [0, .53, 1, .34]};
  const KAT = {k: -Math.PI / 2, d: Math.PI / 2};
  let T, rend, scena, kam, plotno, env, el = null, woz = null, grupa = null, ruch = null, brudne = true, klik = null;
  const tekstury = {}, gotowe = {};
  const cel = {th: -1.05, fi: 1.32, r: 14, x: 0, y: 1.5, z: 0}, jest = {...cel};

  // Sprawdzamy raz: każda próba zajmuje jedno z kilkunastu miejsc, które przeglądarka daje na grafikę 3D
  let da = null;
  const dziala = () => { if (da === null) { try { da = !!(window.THREE && document.createElement('canvas').getContext('webgl2')); } catch { da = false; } } return da; };

  function start() {
    T = THREE;
    // Kolory podajemy jak w CSS
    T.ColorManagement.enabled = true; T.ColorManagement.legacyMode = false;
    rend = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
    rend.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    rend.outputEncoding = T.sRGBEncoding;
    rend.toneMapping = T.ACESFilmicToneMapping;
    rend.toneMappingExposure = 1.15;
    plotno = rend.domElement;
    plotno.addEventListener('webglcontextrestored', () => { brudne = true; });
    scena = new T.Scene();
    kam = new T.PerspectiveCamera(28, 1.3, .1, 80);
    // Otoczenie z jasnymi panelami: daje odbicia na lakierze i aluminium
    const s = new T.Scene();
    s.add(new T.Mesh(new T.SphereGeometry(20, 16, 12), new T.MeshBasicMaterial({color: 0x8c959c, side: T.BackSide})));
    [[0, 12, 0, 16, 1, 5], [-10, 6, -10, 8, 5, 1], [10, 6, 10, 8, 5, 1], [0, 5, 14, 14, 3, 1], [0, 5, -14, 14, 3, 1]].forEach(([x, y, z, a, b, c]) => {
      const m = new T.Mesh(new T.BoxGeometry(a, b, c), new T.MeshBasicMaterial({color: new T.Color(4, 4, 4)}));
      m.position.set(x, y, z); s.add(m);
    });
    env = new T.PMREMGenerator(rend).fromScene(s, .03).texture;
    scena.environment = env;
    const sl = new T.DirectionalLight(0xffffff, .9); sl.position.set(5, 9, 6); scena.add(sl);
    const sl2 = new T.DirectionalLight(0xffffff, .7); sl2.position.set(-4, 7, -7); scena.add(sl2);
    sterowanie();
    requestAnimationFrame(petla);
  }

  const M = {};
  function materialy() {
    const st = (color, roughness, metalness, inne = {}) => new T.MeshStandardMaterial({color, roughness, metalness, ...inne});
    Object.assign(M, {
      lakier: st(0xc8100f, .3, .1), alu: st(0xc3c8cc, .42, .85), ciemny: st(0x1c1f22, .75, .2), guma: st(0x15171a, .92, 0),
      szklo: st(0x10181e, .08, .6), bialy: st(0xe9ecee, .4, .1), felga: st(0xd2d6d9, .35, .6), wnetrze: st(0x6b7075, .8, .3, {side: T.BackSide}),
      niebieski: st(0x0b49d6, .2, .1, {emissive: 0x0a3fd0, emissiveIntensity: .7}), odblask: st(0xd8ef1f, .5, 0, {emissive: 0x7d8c10, emissiveIntensity: .5}),
      lampa: st(0xffffff, .15, .2, {emissive: 0xffffff, emissiveIntensity: .6}), rolety: st(0xa9b0b5, .5, .8),
    });
  }
  const klocek = (g, mat, a, b, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(a, b, c), mat); m.position.set(x, y, z); g.add(m); return m; };
  const ksztalt = (p) => { const s = new T.Shape(); p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
  const otwor = (x, y, w, h) => { const p = new T.Path(); p.moveTo(x, y); p.lineTo(x + w, y); p.lineTo(x + w, y + h); p.lineTo(x, y + h); p.closePath(); return p; };

  function napis(tekst, w, h, {tlo = '#a80c10', kol = '#fff', rozm = .78} = {}) {
    const c = document.createElement('canvas'); c.height = 128; c.width = Math.round(128 * w / h);
    const k = c.getContext('2d');
    if (tlo) { k.fillStyle = tlo; k.fillRect(0, 0, c.width, 128); }
    k.fillStyle = kol; k.font = `800 ${128 * rozm}px -apple-system, Arial, sans-serif`; k.textAlign = 'center'; k.textBaseline = 'middle';
    k.fillText(tekst, c.width / 2, 70);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: t, transparent: !tlo, toneMapped: false}));
  }

  // Zdjęcie przycięte tak, żeby wypełniło otwór bez zniekształceń
  function zdjecie(klucz, w, h) {
    const src = TEKSTURY[klucz];
    const mat = new T.MeshBasicMaterial({color: src ? 0xffffff : 0x9aa1a6, toneMapped: false});
    if (src) {
      const img = new Image();
      img.onload = () => {
        const t = new T.Texture(img); t.encoding = T.sRGBEncoding; t.anisotropy = 8; t.minFilter = T.LinearMipmapLinearFilter;
        let [kx, ky, kw, kh] = KADR[klucz] || [0, 0, 1, 1];
        const a = (kw * img.width) / (kh * img.height), b = w / h;
        if (a > b) { const n = kw * b / a; kx += (kw - n) / 2; kw = n; } else { const n = kh * a / b; ky += (kh - n) / 2; kh = n; }
        t.repeat.set(kw, kh); t.offset.set(kx, 1 - ky - kh); t.needsUpdate = true;
        mat.map = t; mat.needsUpdate = true; brudne = true;
      };
      img.src = src;
    }
    return new T.Mesh(new T.PlaneGeometry(w, h), mat);
  }

  function kolo(g, x, z) {
    const k = new T.Group(), zew = Math.sign(z);
    const cyl = (r, d, mat, dz) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, d, 36), mat); m.rotation.x = Math.PI / 2; m.position.z = dz * zew; k.add(m); };
    cyl(.52, .34, M.guma, 0); cyl(.33, .02, M.felga, .175); cyl(.2, .05, M.ciemny, .18); cyl(.12, .1, M.felga, .19);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, s = new T.Mesh(new T.CylinderGeometry(.022, .022, .03, 8), M.ciemny); s.rotation.x = Math.PI / 2; s.position.set(Math.cos(a) * .265, Math.sin(a) * .265, .19 * zew); k.add(s); }
    k.position.set(x, .52, z); g.add(k);
  }

  function zbuduj(vid) {
    const {L, W, H, kab, dach, boki} = WYM[vid], g = new T.Group(), pola = {};
    const tyl = -L / 2, przod = L / 2, zabF = przod - kab - .06, zabL = zabF - tyl, dol = .72;
    const dodaj = (id, hit, x, y, z, w, h, dlaRamki) => { hit.userData.cid = id; (pola[id] ||= {hit: [], p: new T.Vector3(x, y, z), w, h, zdj: []}).hit.push(hit); if (dlaRamki) { pola[id].ramka = dlaRamki; } };
    const ramka = (w, h, gr = .055) => {
      const r = new T.Group(), m = new T.MeshBasicMaterial({color: 0xffd400, toneMapped: false});
      [[w + gr * 2, gr, 0, h / 2 + gr / 2], [w + gr * 2, gr, 0, -h / 2 - gr / 2], [gr, h, -w / 2 - gr / 2, 0], [gr, h, w / 2 + gr / 2, 0]].forEach(([a, b, x, y]) => { const k = new T.Mesh(new T.BoxGeometry(a, b, .05), m); k.position.set(x, y, 0); r.add(k); });
      r.visible = false; return r;
    };

    // Rama i osie
    klocek(g, M.ciemny, L - .5, .28, .9, -.1, .72, 0);
    const osP = przod - (vid === 'v3' ? 1.5 : 1.35);
    let osT = 0;

    // Boki zabudowy z otworami na skrytki
    const pola2 = []; let xx = zabF;
    boki.forEach(([n, u]) => { const w = u * zabL; pola2.push({n, x1: xx - w, w}); xx -= w; });
    const nadKolem = vid === 'v3' ? pola2[2] : pola2[1];
    osT = nadKolem.x1 + nadKolem.w / 2;
    const R = .68;
    const bok = new T.Shape();
    bok.moveTo(tyl, dol); bok.lineTo(osT - R, dol); bok.absarc(osT, .52, Math.hypot(R, dol - .52), Math.atan2(dol - .52, -R), Math.atan2(dol - .52, R), true);
    bok.lineTo(zabF, dol); bok.lineTo(zabF, dach); bok.lineTo(tyl, dach); bok.closePath();
    const okna = pola2.filter((p) => p.n).map((p) => {
      const kolo = p === nadKolem, y0 = kolo ? 1.42 : (vid === 'v3' && p.n === '2' ? 1.12 : .98), y1 = dach - (vid === 'v3' ? .16 : .34);
      return {...p, x: p.x1 + .09, ww: p.w - .18, y: y0, hh: y1 - y0};
    });
    okna.forEach((o) => bok.holes.push(otwor(o.x, o.y, o.ww, o.hh)));
    const geo = new T.ExtrudeGeometry(bok, {depth: .05, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 24});
    [['k', -1], ['d', 1]].forEach(([str, zn]) => {
      const s = new T.Mesh(geo, M.lakier); s.position.z = zn > 0 ? W / 2 - .05 : -W / 2; g.add(s);
      okna.forEach((o) => {
        const id = str + o.n, cx = o.x + o.ww / 2, cy = o.y + o.hh / 2, z = zn * (W / 2 - .1);
        const f = zdjecie(`${vid}:${id}`, o.ww, o.hh); f.position.set(cx, cy, z); if (zn < 0) { f.rotation.y = Math.PI; } g.add(f);
        // Aluminiowa rama i zwinięta roleta nad otworem
        [[o.ww, .035, 0, -o.hh / 2], [.035, o.hh, -o.ww / 2, 0], [.035, o.hh, o.ww / 2, 0]].forEach(([a, b, x, y]) => klocek(g, M.alu, a, b, .11, cx + x, cy + y, zn * (W / 2 - .045)));
        klocek(g, M.rolety, o.ww, .1, .12, cx, o.y + o.hh - .05, zn * (W / 2 - .045));
        const uch = new T.Mesh(new T.CylinderGeometry(.018, .018, o.ww - .06, 10), M.bialy); uch.rotation.z = Math.PI / 2; uch.position.set(cx, o.y + o.hh - .1, zn * (W / 2 + .03)); g.add(uch);
        const r = ramka(o.ww, o.hh); r.position.set(cx, cy, zn * (W / 2 + .03)); g.add(r);
        const et = napis(id.toUpperCase(), .42, .24); et.position.set(cx, o.y - .15, zn * (W / 2 + .02)); if (zn < 0) { et.rotation.y = Math.PI; } g.add(et);
        dodaj(id, f, cx, cy, zn * W / 2, o.ww, o.hh, r); pola[id].zdj.push(f);
        if (!TEKSTURY[`${vid}:${id}`]) { for (let y = o.y + .06; y < o.y + o.hh - .1; y += .085) { klocek(g, M.rolety, o.ww - .04, .07, .03, cx, y, zn * (W / 2 - .06)); } }
      });
      // Odblaskowy pas i napis
      klocek(g, M.odblask, zabL - .1, .07, .01, (tyl + zabF) / 2, dach - (vid === 'v3' ? .07 : .07), zn * (W / 2 + .014));
      if (vid !== 'v3') { const n = napis('STRAŻ', 1.15, .2, {tlo: null, rozm: 1}); n.position.set((tyl + zabF) / 2, dach - .2, zn * (W / 2 + .016)); if (zn < 0) { n.rotation.y = Math.PI; } g.add(n); }
      kolo(g, osP, zn * (W / 2 - .2)); kolo(g, osT, zn * (W / 2 - .2));
    });
    klocek(g, M.ciemny, zabL - .04, dach - 1.25, W - .5, (tyl + zabF) / 2, (dach + 1.25) / 2 - .02, 0);

    // Tył z żaluzją
    const tylM = klocek(g, M.lakier, .06, dach - dol, W - .02, tyl + .02, (dach + dol) / 2, 0);
    const zh = dach - dol - .62;
    if (vid !== 'v3') {
      for (let y = 1.12; y < 1.12 + zh; y += .085) { klocek(g, M.rolety, .03, .07, 1.35, tyl - .03, y, 0); }
      const et = napis('TYŁ', .5, .24); et.position.set(tyl - .025, .93, 0); et.rotation.y = -Math.PI / 2; g.add(et);
      const r = ramka(1.35, zh); r.position.set(tyl - .05, 1.12 + zh / 2 - .03, 0); r.rotation.y = Math.PI / 2; g.add(r);
      dodaj('tyl', tylM, tyl, 1.8, 0, 1.4, zh, r);
    }
    [-1, 1].forEach((s) => { klocek(g, M.odblask, .01, dach - dol - .2, .12, tyl - .02, (dach + dol) / 2, s * (W / 2 - .12)); klocek(g, new T.MeshStandardMaterial({color: 0xc21010, emissive: 0x900000, emissiveIntensity: .6}), .04, .28, .1, tyl - .02, .86, s * (W / 2 - .32)); });

    // Kabina: profil boczny wyciągnięty na szerokość
    const kt = vid === 'v3' ? 2.75 : H - .52, kp = przod - kab;
    const prof = ksztalt([[kp, .62], [osP - .64, .62], [osP - .55, .95], [osP - .3, 1.14], [osP + .3, 1.14], [osP + .55, .95], [osP + .64, .62], [przod, .62], [przod, 1.58], [przod - .2, kt - .12], [przod - .34, kt], [kp, kt]]);
    const kg = new T.ExtrudeGeometry(prof, {depth: W - .16, bevelEnabled: true, bevelSize: .035, bevelThickness: .04, bevelSegments: 4});
    const kb = new T.Mesh(kg, M.lakier); kb.position.z = -(W - .16) / 2; g.add(kb);
    const ph = kt - .16, okno = (x1, x2, skos) => ksztalt([[x1, 1.62], [x2, 1.62], [x2 - skos, ph], [x1, ph]]);
    const szyby = kab > 2.5 ? [okno(kp + .22, przod - 1.42, 0), okno(przod - 1.3, przod - .16, .16)] : [okno(przod - 1.35, przod - .16, .16)];
    [-1, 1].forEach((zn) => {
      szyby.forEach((s) => { const m = new T.Mesh(new T.ExtrudeGeometry(s, {depth: .01, bevelEnabled: false}), M.szklo); m.position.z = zn > 0 ? W / 2 - .038 : -W / 2 + .028; g.add(m); });
      (kab > 2.5 ? [przod - 1.36, kp + .12, przod - .1] : [przod - 1.45, przod - .1]).forEach((x) => klocek(g, M.ciemny, .012, kt - 1.35, .01, x, (kt + 1.25) / 2, zn * (W / 2 - .038)));
      klocek(g, M.ciemny, .18, .035, .03, przod - 1.18, 1.5, zn * (W / 2 - .02));
      klocek(g, M.ciemny, .1, .42, .2, przod + .02, 2.02, zn * (W / 2 + .12));
      klocek(g, M.odblask, kab - .35, .07, .01, przod - kab / 2 - .05, 1.36, zn * (W / 2 - .033));
      klocek(g, M.lampa, .05, .16, .38, przod + .03, .98, zn * (W / 2 - .34));
      klocek(g, M.niebieski, .2, .16, .5, przod - .55, kt + .12, zn * (W / 2 - .42));
    });
    const dl = Math.hypot(.2, kt - .12 - 1.58), sz = klocek(g, M.szklo, .02, dl - .06, W - .34, przod - .1 + .035, (1.58 + kt - .12) / 2 + .01, 0); sz.rotation.z = Math.atan2(.2, kt - .12 - 1.58);
    klocek(g, M.ciemny, .04, .36, 1.3, przod + .03, 1.36, 0);
    for (let i = 0; i < 4; i++) { klocek(g, M.alu, .03, .02, 1.2, przod + .055, 1.23 + i * .085, 0); }
    const zd = klocek(g, M.bialy, .16, .34, W - .1, przod + .06, .7, 0);
    klocek(g, M.alu, .25, .1, W - .3, przod - .55, kt + .04, 0);
    const kabR = ramka(1.5, kt - 1.5); const kabL = kabR.clone();
    [[kabR, 1], [kabL, -1]].forEach(([r, s]) => { r.position.set(przod - .95, (kt + 1.4) / 2, s * (W / 2 + .03)); g.add(r); });
    dodaj('kab', kb, przod - .9, 1.9, 0, 1.8, 1.4); pola.kab.ramki = [kabR, kabL];
    if (vid !== 'v3') {
      const w = klocek(g, M.ciemny, .2, .2, .6, przod + .16, .7, 0);
      const r = ramka(.8, .34, .04); r.rotation.y = Math.PI / 2; r.position.set(przod + .28, .7, 0); g.add(r);
      dodaj('przod', w, przod + .2, .7, 0, 1.2, .5, r); zd.userData.cid = 'przod'; pola.przod.hit.push(zd);
    }

    // Dach
    const pod = klocek(g, M.alu, zabL - .02, .04, W - .06, (tyl + zabF) / 2, dach + .01, 0);
    const dId = vid === 'v3' ? 'nad' : 'dach';
    const dr = ramka(zabL - .2, W - .2, .07); dr.rotation.x = Math.PI / 2; dr.position.set((tyl + zabF) / 2, dach + .12, 0); g.add(dr);
    dodaj(dId, pod, (tyl + zabF) / 2, dach, 0, zabL, W, dr);
    const drabina = (x1, x2, y1, y2, z, sw, gr, mat = M.alu) => {
      const d = new T.Group(), dlg = Math.hypot(x2 - x1, y2 - y1);
      [-1, 1].forEach((s) => klocek(d, mat, dlg, gr, .05, 0, 0, s * sw / 2));
      for (let x = -dlg / 2 + .15; x < dlg / 2; x += .3) { klocek(d, M.alu, .035, .035, sw, x, 0, 0); }
      d.position.set((x1 + x2) / 2, (y1 + y2) / 2, z); d.rotation.z = Math.atan2(y2 - y1, x2 - x1); g.add(d); return d;
    };
    if (vid === 'v3') {
      // Drabina mechaniczna z koszem, obrotnica z tyłu
      const ob = new T.Mesh(new T.CylinderGeometry(.85, .95, .3, 40), M.ciemny); ob.position.set(tyl + 2.2, dach + .18, 0); g.add(ob);
      klocek(g, M.lakier, 1.5, .5, 1.5, tyl + 2.1, dach + .5, 0);
      [0, 1, 2, 3].forEach((i) => {
        const y = dach + .72 + i * .05, sw = 1.15 - i * .17, x1 = tyl + .7 + i * .16, x2 = przod - .1 + i * .13;
        drabina(x1, x2, y, y + .12, 0, sw, .06, M.bialy);
        [-1, 1].forEach((s) => { const gora = klocek(g, M.bialy, x2 - x1, .04, .04, (x1 + x2) / 2, y + .42 - i * .03, s * sw / 2); gora.rotation.z = .12 / (x2 - x1);
          for (let x = x1 + .2, n = 0; x < x2 - .3; x += .42, n++) { const k = klocek(g, M.bialy, .5, .028, .028, x + .2, y + .23, s * sw / 2); k.rotation.z = n % 2 ? .7 : -.7; } });
      });
      const ko = [przod + .55, dach + .75];
      klocek(g, M.alu, .95, .06, 1.7, ko[0], ko[1], 0);
      [[-.47, 0, .04, 1.7], [.47, 0, .04, 1.7], [0, -.85, .95, .04], [0, .85, .95, .04]].forEach(([x, z, a, c]) => { [.3, .6, .95].forEach((h) => klocek(g, h > .9 ? M.lakier : M.alu, a, .04, c, ko[0] + x, ko[1] + h, z)); });
      [[-.47, -.85], [.47, -.85], [-.47, .85], [.47, .85]].forEach(([x, z]) => klocek(g, M.alu, .04, .95, .04, ko[0] + x, ko[1] + .48, z));
    } else {
      const szer = vid === 'v1' ? .85 : W - .16, dlu = vid === 'v1' ? 3.32 : (W - .16) * 1.287;
      // Zdjęcie dachu: góra zdjęcia = przód wozu
      const f = zdjecie(vid + ':dach', szer, dlu); const o = new T.Group(); f.rotation.x = -Math.PI / 2; o.add(f); o.rotation.y = -Math.PI / 2;
      o.position.set(zabF - dlu / 2 - .35, dach + .06, vid === 'v1' ? W / 2 - .6 : 0); g.add(o); f.userData.cid = 'dach'; pola.dach.hit.push(f); pola.dach.zdj.push(f);
      if (vid === 'v1') { drabina(tyl + .2, zabF - .1, dach + .18, dach + .18, -W / 2 + .5, .5, .09); drabina(tyl + .7, zabF - .6, dach + .28, dach + .28, -W / 2 + .5, .4, .07); }
      else { klocek(g, M.alu, .75, .5, 1.6, tyl + .55, dach + .28, 0); }
      [-1, 1].forEach((s) => { const p = new T.Mesh(new T.CylinderGeometry(.02, .02, zabL - .2, 8), M.alu); p.rotation.z = Math.PI / 2; p.position.set((tyl + zabF) / 2, dach + .16, s * (W / 2 - .04)); g.add(p); klocek(g, M.niebieski, .22, .1, .12, tyl + .25, dach + .1, s * (W / 2 - .12)); });
    }

    // Miękki cień pod wozem
    const c = document.createElement('canvas'); c.width = 256; c.height = 96; const k = c.getContext('2d');
    k.filter = 'blur(9px)'; k.fillStyle = 'rgba(0,0,0,.55)'; k.fillRect(22, 22, 212, 52);
    const cien = new T.Mesh(new T.PlaneGeometry(L * 1.2, W * 1.75), new T.MeshBasicMaterial({map: new T.CanvasTexture(c), transparent: true, depthWrite: false})); cien.rotation.x = -Math.PI / 2; cien.position.y = .01; g.add(cien);
    return {g, pola, L, W, H};
  }

  /* ---- widok i dotyk ---- */
  const odleglosc = (szer, wys) => { const pion = Math.tan(kam.fov * Math.PI / 360), poz = pion * kam.aspect; return Math.max(szer / 2 / poz, wys / 2 / pion) * 1.06 + 1.2; };
  function ustaw(nowe, odRazu) { Object.assign(cel, nowe); while (cel.th - jest.th > Math.PI) { jest.th += 2 * Math.PI; } while (jest.th - cel.th > Math.PI) { jest.th -= 2 * Math.PI; } if (odRazu) { Object.assign(jest, cel); } brudne = true; }
  const calosc = () => ({x: woz === 'v3' ? .35 : 0, y: 1.55, z: 0, r: odleglosc(gotowe[woz].L * (woz === 'v3' ? 1.1 : 1.02), 3.9)});
  function strona(s, odRazu) {
    const w = {k: {th: KAT.k, fi: 1.45}, d: {th: KAT.d, fi: 1.45}, przod: {th: .35, fi: 1.4}, tyl: {th: Math.PI - .45, fi: 1.35}, gora: {th: -Math.PI / 2, fi: .35}, skos: {th: -.95, fi: 1.3}, skosD: {th: .95, fi: 1.3}}[s];
    ustaw({...calosc(), ...w}, odRazu);
  }
  function fokus(cid, odRazu) {
    const p = gotowe[woz].pola[cid];
    if (!p) { strona('skos', odRazu); return; }
    const bok = /^[kd]\d/.test(cid);
    const kat = bok ? {th: KAT[cid[0]] + (cid[0] === 'k' ? .22 : -.22), fi: 1.4} : cid === 'tyl' ? {th: Math.PI - .25, fi: 1.4} : cid === 'przod' ? {th: -.35, fi: 1.35} : cid === 'kab' ? {th: -.8, fi: 1.38} : {th: -1.2, fi: .62};
    ustaw({...kat, x: p.p.x, y: p.p.y, z: p.p.z * .6, r: bok ? odleglosc(p.w * 2, p.h * 1.5) : odleglosc(p.w * 1.35, 2.6)}, odRazu);
  }
  function petla() {
    requestAnimationFrame(petla);
    if (!el || !el.isConnected || !grupa) { return; }
    let d = 0;
    const tempo = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : .13;
    for (const k in cel) { const r = cel[k] - jest[k]; d += Math.abs(r); jest[k] += r * tempo; }
    if (d < .0015 && !brudne) { return; }
    brudne = false;
    const s = Math.sin(jest.fi);
    kam.position.set(jest.x + jest.r * s * Math.cos(jest.th), jest.y + jest.r * Math.cos(jest.fi), jest.z + jest.r * s * Math.sin(jest.th));
    kam.lookAt(jest.x, jest.y, jest.z);
    rend.render(scena, kam);
  }
  function sterowanie() {
    const p = new Map(); let start = null, rozstaw = 0;
    plotno.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';
    plotno.addEventListener('pointerdown', (e) => { p.set(e.pointerId, [e.clientX, e.clientY]); if (p.size === 1) { start = [e.clientX, e.clientY, 0]; } });
    plotno.addEventListener('pointermove', (e) => {
      const b = p.get(e.pointerId); if (!b) { return; }
      const dx = e.clientX - b[0], dy = e.clientY - b[1]; p.set(e.pointerId, [e.clientX, e.clientY]);
      if (p.size === 2) { const [a, c] = [...p.values()], r = Math.hypot(a[0] - c[0], a[1] - c[1]); if (rozstaw) { cel.r = Math.min(26, Math.max(2.6, cel.r * rozstaw / r)); } rozstaw = r; start = null; }
      else { if (start) { start[2] += Math.abs(dx) + Math.abs(dy); } cel.th += dx * .009; jest.th += dx * .009; if (e.pointerType === 'mouse') { cel.fi = Math.min(1.5, Math.max(.2, cel.fi - dy * .006)); } }
      brudne = true;
    });
    const koniec = (e) => {
      p.delete(e.pointerId); rozstaw = 0;
      if (e.type === 'pointerup' && start && start[2] < 9) {
        const r = plotno.getBoundingClientRect(), ray = new T.Raycaster();
        ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), kam);
        const t = ray.intersectObject(grupa, true).find((h) => h.object.userData.cid || h.object.material?.opacity === 1);
        let id = null;
        if (t) { const pola = gotowe[woz].pola; id = t.object.userData.cid; if (!id) { const bl = Object.entries(pola).map(([k, v]) => [k, v.p.distanceTo(t.point) / Math.max(v.w, v.h)]).sort((a, b) => a[1] - b[1])[0]; if (bl && bl[1] < .6) { id = bl[0]; } } }
        if (id && klik) { klik(woz, id); }
      }
      start = null;
    };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => plotno.addEventListener(n, koniec));
    plotno.addEventListener('wheel', (e) => { if (e.ctrlKey) { e.preventDefault(); cel.r = Math.min(26, Math.max(2.6, cel.r * (1 + e.deltaY * .01))); brudne = true; } }, {passive: false});
  }

  function pokaz(kont, vid, {lit = [], na = null, gdyKlik = null} = {}) {
    if (!rend) { start(); materialy(); }
    const tenSam = woz === vid;
    el = kont; klik = gdyKlik; el.appendChild(plotno);
    const w = el.clientWidth, h = el.clientHeight;
    rend.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix();
    if (!gotowe[vid]) { gotowe[vid] = zbuduj(vid); }
    if (grupa) { scena.remove(grupa); }
    woz = vid; grupa = gotowe[vid].g; scena.add(grupa);
    const s = new Set(lit);
    Object.entries(gotowe[vid].pola).forEach(([id, p]) => {
      const on = s.has(id);
      (p.ramki || [p.ramka]).forEach((r) => { if (r) { r.visible = on; } });
      p.zdj.forEach((f) => f.material.color.set(!s.size || on ? 0xffffff : 0x4a4e52));
    });
    if (na) { fokus(na, !tenSam); }
    else if (s.size) { const k = lit.filter((x) => x[0] === 'k' && x !== 'kab').length, d = lit.filter((x) => x[0] === 'd' && x !== 'dach').length; strona(!k && !d && s.has('dach') ? 'gora' : d > k ? 'skosD' : 'skos', !tenSam); }
    else { strona('skos', !tenSam); }
    brudne = true;
  }
  return {dziala, pokaz, strona, odswiez: () => { brudne = true; }};
})();
