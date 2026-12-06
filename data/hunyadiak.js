/*
 * Pakli: A Hunyadiak (forrás: docs/kapcsolatok.xlsx)
 *
 * A buborékok, a jelölések és az ellenőrzés leírása a gorogorszag.js elején van.
 * A kapcsolatok és a kiemelt párok pontosan egyeznek a táblázattal: node tools/test.js
 *
 * Különleges képességek ("effects"):
 *   bonus   pont lerakáskor. n: ennyi pont minden érintett lapért, of: milyen lapokért;
 *           double: ezeknek az érintett lapoknak az értéke kétszer számít (max: legfeljebb ennyi lapé)
 *   kind    mi történik a lerakás után (lásd usePower a js/engine.js fájlban)
 * Az "of" kategória, típus vagy a lapok "tags" listájának eleme, '*' = bármi.
 */
(function (root) {
  const threads = {
    H: { name: 'Hunyadi János', letter: 'H', color: '#1f63c4' },
    M: { name: 'Mátyás kora', letter: 'M', color: '#2b8a3e' },
    F: { name: 'Fekete sereg', letter: 'F', color: '#3b4252' },
    O: { name: 'Oszmánok', letter: 'O', color: '#b3142c' },
    V: { name: 'Harcmodor', letter: 'V', color: '#e4631c' },
    A: { name: 'Adók', letter: 'A', color: '#0e9db3' },
    K: { name: 'Kolozsvár', letter: 'K', color: '#d6418f' },
    N: { name: 'Nyugati hódítás', letter: 'N', color: '#6f3fc4' },
    U: { name: 'Mátyás állama és az Oszmán Birodalom', letter: 'U', color: '#d79a00' }
  };

  const connectors = {
    F1: { thread: 'F', slot: 0, name: 'Mátyás hadserege és jövedelmei' },
    H1: { thread: 'H', slot: 0, name: 'A csata vezérei' },
    V1: { thread: 'V', slot: 0, name: 'Szekérvár a hadjáratban' },
    M1: { thread: 'M', slot: 0, name: 'A reneszánsz udvar' },
    N: { thread: 'N', slot: 0, name: 'Nyugati hódítások' },
    F2: { thread: 'F', slot: 2, name: 'A huszita harcmodor' },
    H2: { thread: 'H', slot: 1, star: true, name: 'Hunyadi János és ami hozzá tartozik' },
    F3: { thread: 'F', slot: -1, star: true, name: 'A fekete sereg és ami hozzá tartozik' },
    A: { thread: 'A', slot: -1, star: true, name: 'A füstpénz és ami hozzá tartozik' },
    M2: { thread: 'M', slot: 1, star: true, name: 'Mátyás uralkodása' },
    O1: { thread: 'O', slot: -1, star: true, name: 'A szultán és hadserege' },
    K: { thread: 'K', slot: -2, star: true, name: 'Kolozsvár és ami hozzá tartozik' },
    O2: { thread: 'O', slot: 2, star: true, name: 'Az Oszmán Birodalom és ami hozzá tartozik' },
    M3: { thread: 'M', slot: -2, star: true, name: 'Mátyás trónja és koronája' },
    V2: { thread: 'V', slot: -2, star: true, name: 'Ostromok' },
    H3: { thread: 'H', slot: 2, star: true, name: 'Győzelem és vereség a Balkánon' },
    U: { thread: 'U', corner: true, name: 'Mátyás állama és az Oszmán Birodalom' }
  };
  const token = t => {
    const [, id, sign, mark] = /^(\w+)([+-]?)(?::([+3]))?$/.exec(t);
    return { id, ...connectors[id], sign: sign === '-' ? -1 : 1, mark };
  };
  const card = (id, name, type, cat, value, tokens, effect, def, detail, more) =>
    ({ id, name, type, cat, value, tokens: tokens.split(' ').map(token), effect, def, detail, ...more });

  const cards = [
    // --- személyek ---
    card('matyas', 'I. (Hunyadi) Mátyás', 'személy', 'politika', 0, 'F1:+ H2- M2+:3 K-:3 M3+:+', 'kozpontositas',
      'I. (Hunyadi) Mátyás 1458 és 1490 között volt magyar király.',
      'Mátyás a királyi hatalom megerősítésére törekedett, és hivatalaiba köznemeseket és polgárokat is kinevezett.', { tags: ['király', 'uralkodó'] }),
    card('hunyadi_janos', 'Hunyadi János', 'személy', 'hadi', 1, 'H1 H2+:+ H3-:3', 'torokvero',
      'Hunyadi János a XV. század legsikeresebb magyar hadvezére volt.',
      'Hunyadi János köznemesi származásból az ország leggazdagabb földbirtokosa lett.', { tags: ['uralkodó'] }),
    // --- fogalmak ---
    card('kormanyzo', 'Kormányzó', 'fogalom', 'politika', 3, 'H2-:3 M3-', 'helyettes',
      'A kormányzó a király távollétében vagy kiskorúsága idején irányította az országot.',
      'A kormányzó jogköre korlátozott volt, nagyobb birtokokat például nem adományozhatott.', { tags: ['uralkodó'] }),
    card('szultan', 'Szultán', 'fogalom', 'politika', 1, 'H1 O1+:3 V2-:+ U', 'parancs',
      'A szultán az oszmán állam korlátlan hatalmú uralkodója volt.',
      'A szultán rendelkezett az állam földjeivel és hadseregével is.', { tags: ['oszmán', 'uralkodó', 'szultán'] }),
    card('szent_korona', 'Szent Korona', 'fogalom', 'politika', 3, 'M2-:+ M3+', 'koronazas',
      'A Szent Korona a magyar királyok koronázási ékszere és az államiság jelképe.',
      'A törvényes koronázást a Szent Koronával, Székesfehérváron, az esztergomi érseknek kellett elvégeznie.', { tags: ['korona'] }),
    card('szekervar', 'Szekérvár', 'fogalom', 'hadi', 2, 'V1 F2 H2-:3 F3-', 'erod',
      'A szekérvár egymáshoz láncolt harci szekerekből álló, mozgatható erődítmény volt.',
      'A szekérvár védelméből a gyalogosok lőfegyverekkel és íjakkal harcoltak a lovasság ellen.'),
    card('szpahi', 'Szpáhi', 'fogalom', 'hadi', 3, 'O1-:+ O2- U', 'portya',
      'A szpáhi oszmán lovas katona volt.',
      'A szpáhik szolgálati birtokát tímárnak nevezték, ez nem öröklődött automatikusan.', { tags: ['oszmán'] }),
    card('janicsar', 'Janicsár', 'fogalom', 'hadi', 2, 'O1+ V2+:3 U', 'elit',
      'A janicsár az oszmán állandó gyalogság katonája volt.',
      'A janicsárok egy részét keresztény családoktól gyermekként elvett fiúkból nevelték.', { tags: ['oszmán'] }),
    card('fekete_sereg', 'Fekete sereg', 'fogalom', 'hadi', 1, 'F1:3 F3+ A-', 'allando',
      'A fekete sereg Mátyás király állandó hadserege volt.',
      'A fekete sereg nevét csak Mátyás halála után kezdték használni.'),
    card('zsoldos', 'Zsoldos', 'fogalom', 'hadi', 2, 'F1:+ F2 H2-', 'zsold',
      'A zsoldos pénzért harcoló, hivatásos katona volt.',
      'A zsoldosok fizetése nagy terhet jelentett, de a király így nem függött a nemesi hadaktól.'),
    card('corvina', 'Corvina', 'fogalom', 'kultúra', 2, 'M1 M2-:+ O2- U', 'konyvtar',
      'A corvinák díszes, kézzel írt kódexek voltak, amelyek a budai királyi könyvtárba készültek.',
      'A Corvina-könyvtár 2000–2500 kötetével Európa egyik legnagyobb gyűjteménye volt.'),
    card('hadiado', 'Rendkívüli hadiadó', 'fogalom', 'gazdaság', 2, 'F1:+ A-:3 U', 'hadikassza',
      'A rendkívüli hadiadó az országgyűlés által megszavazott, jobbágytelkenként fizetett adó volt.',
      'A rendkívüli hadiadó összege telkenként egy aranyforint volt, és néha évente kétszer is beszedték.'),
    card('fustpenz', 'Füstpénz', 'fogalom', 'gazdaság', 2, 'F1 F3- A+:+ K- U', 'tuzhely',
      'A füstpénz háztartásonként fizetett állami adó volt.',
      'A füstpénzt 1467-ben vezették be, és ez alól a korábbi mentességek sem adtak kibúvót.'),
    // --- évszámok ---
    card('e1443', '1443–44', 'évszám', 'hadi', 3, 'V1 H2- O2- H3+:+', 'hosszu_hadjarat',
      '1443–44-ben a magyar sereg mélyen behatolt a Balkánra.',
      'Az 1443–44-es hadjárat során a sereg Szófiáig jutott, majd a tél miatt visszafordult.'),
    card('e1444', '1444', 'évszám', 'hadi', 3, 'H1 H3-:+', 'kiraly_eleste',
      '1444-ben I. Ulászló király megszegte az oszmánokkal kötött békét.',
      '1444 novemberében I. Ulászló is elesett a csatatéren.'),
    card('e1453', '1453', 'évszám', 'hadi', 3, 'O1-:+ O2- V2-', 'agyu',
      '1453-ban Konstantinápoly elestével megszűnt a Bizánci Birodalom.',
      'Az 1453-as ostromnál óriási ágyúkkal törték a városfalakat.'),
    card('e1456', '1456', 'évszám', 'hadi', 3, 'H2- V2+:+', 'harangszo',
      '1456-ban hét évtizedre megállították az oszmánok magyarországi előrenyomulását.',
      'Az 1456-os győzelem emlékéhez kötjük a déli harangszót.'),
    card('e1458', '1458–90', 'évszám', 'politika', 1, 'M1 M2+ M3-:3', 'hosszu_uralkodas',
      '1458 és 1490 között a késő középkori Magyar Királyság egyik legerősebb időszaka zajlott.',
      'Az 1458–90 közötti időszakban a királyi jövedelmek jelentősen megnőttek.'),
    // --- helyszínek ---
    card('kolozsvar', 'Kolozsvár', 'helyszín', 'kultúra', 2, 'A- K+:+ U', 'alruhas',
      'Kolozsvár Erdély egyik legjelentősebb városa volt.',
      'Kolozsvár gazdag kereskedő- és iparosváros volt, Szent Mihály-temploma ma is áll.', { tags: ['magyar hely'] }),
    card('varna', 'Várna', 'helyszín', 'hadi', 3, 'O1- H3+:3', 'vesztett',
      'Várna fekete-tengeri kikötőváros a mai Bulgáriában.',
      'Várnánál a keresztény sereg jelentős túlerővel nézett szembe.'),
    card('nandorfehervar', 'Nándorfehérvár', 'helyszín', 'hadi', 2, 'H2-:3 O1- O2- V2-:3', 'kapu',
      'Nándorfehérvár a Duna és a Száva találkozásánál fekvő vár, a mai Belgrád.',
      'Nándorfehérvár védelmét Szilágyi Mihály irányította, Kapisztrán János keresztesei is segítették.'),
    card('kenyermezo', 'Kenyérmező', 'helyszín', 'hadi', 3, 'M2- K- O2-:+', 'diadal',
      'Kenyérmező dél-erdélyi síkság a Maros mentén, itt zajlott az 1479-es csata.',
      'Kenyérmezőnél Kinizsi Pál csapatai hátulról támadtak, ez döntötte el a csatát.'),
    card('oszman', 'Oszmán Birodalom', 'helyszín', 'politika', 1, 'O1- O2+:3 H3- U', 'terjeszkedes',
      'Az Oszmán Birodalom Kis-Ázsiából és a Balkánról kiinduló, hódító muszlim nagyhatalom volt.',
      'Az Oszmán Birodalom jövedelme a XV. században több mint kétszerese volt a magyar királyénak.', { tags: ['oszmán'] }),
    card('csehorszag', 'Csehország', 'helyszín', 'politika', 2, 'N:3 F2 F3- M2-', 'fogsag',
      'Csehország a Német-római Birodalom keleti részén fekvő királyság volt.',
      'Csehország koronájához Morvaország és Szilézia is hozzátartozott.'),
    card('osztrak', 'Osztrák tartományok', 'helyszín', 'politika', 1, 'N:+ F3- M2- M3-', 'uj_szekhely',
      'Az osztrák tartományok a Habsburg-család törzsterületei voltak.',
      'Az osztrák tartományok közül Alsó-Ausztria, Stájerország és Karintia egy része került magyar kézre.')
  ];

  // A lapok különleges képességei. Csak akkor lépnek életbe, ha a lap egy kint lévő laphoz kapcsolódik.
  const effects = {
    kozpontositas: { name: 'Központosítás', text: 'Használd újra egy érintett lap képességét.',
      kind: 'reuse', of: '*' },
    torokvero: { name: 'Törökverő', text: 'Párbaj 3-as erővel. Ha a célpont lapja oszmán, mindenképp kiesik.',
      kind: 'duel', power: 3, auto: ['oszmán'] },
    helyettes: { name: 'A király helyett', text: 'Használd egy érintett politikai lap képességét.',
      kind: 'reuse', of: ['politika'] },
    parancs: { name: 'Szultáni parancs', text: 'Mindenki a pakli aljára teszi a lapját, és újat húz.',
      kind: 'refresh' },
    koronazas: { name: 'Koronázás', text: '+3 pont minden érintett király lapért.',
      bonus: [{ n: 3, of: ['király'], where: 'touch' }] },
    erod: { name: 'Mozgó erőd', text: 'Pajzs: kivédi a következő ellened irányuló hatást, és a támadó kimarad egy körből.',
      kind: 'shield', counter: true },
    portya: { name: 'Portya', text: 'Párbaj 2-es erővel. Ha győzöl, a célpont lapját félreteszed.',
      kind: 'duel', power: 2, steal: true },
    elit: { name: 'Elit gyalogság', text: 'Párbaj 2-es erővel, a szultán mellett 3-assal.',
      kind: 'duel', power: 2, near: { n: 1, of: ['szultán'] } },
    allando: { name: 'Állandó hadsereg', text: 'Párbaj 3-as erővel, gazdaság lap mellett 4-essel.',
      kind: 'duel', power: 3, near: { n: 1, of: ['gazdaság'] } },
    zsold: { name: 'Zsoldfizetés', text: 'Párbaj 2-es erővel. Előtte +1 erőt vehetsz @HIRE@ pontért, legfeljebb kétszer.',
      kind: 'duel', power: 2, hire: true },
    konyvtar: { name: 'Könyvtár', text: 'Tegyél félre egy lapot a dobópakliból.',
      kind: 'salvage' },
    hadikassza: { name: 'Hadikassza', text: 'Kétszer számít az érintett hadi lapok értéke.',
      bonus: [{ double: ['hadi'] }] },
    tuzhely: { name: 'Tűzhelyenként', text: 'Kétszer számít az érintett helyszínek értéke.',
      bonus: [{ double: ['helyszín'] }] },
    hosszu_hadjarat: { name: 'Hosszú hadjárat', text: 'Párbaj 2-es erővel. Ha győzöl, 1-es erővel egy másik ellenfelet is megtámadhatsz.',
      kind: 'duel', power: 2, chain: 1 },
    kiraly_eleste: { name: 'A király eleste', text: 'Kiesik a célpont, ha Mátyás, Hunyadi János, a kormányzó vagy a szultán van a kezében.',
      kind: 'execute', of: ['uralkodó'] },
    agyu: { name: 'Faltörő ágyú', text: 'Párbaj 2-es erővel. A célpont pajzsa nem véd, és el is vész.',
      kind: 'duel', power: 2, ignoreShield: true },
    harangszo: { name: 'Déli harangszó', text: '+1 pont minden érintett hadi lapért.',
      bonus: [{ n: 1, of: ['hadi'], where: 'touch' }] },
    hosszu_uralkodas: { name: 'Hosszú uralkodás', text: 'Húzz, és azonnal játssz ki még egy lapot. A következő körödben nem húzol.',
      kind: 'extra', nodraw: true },
    alruhas: { name: 'Álruhás király', text: 'Nézd meg egy ellenfél lapját.',
      kind: 'look' },
    vesztett: { name: 'Vesztett csata', text: 'Te és a célpont felfeditek a lapotokat. Akié kisebb értékű, kiesik. Döntetlennél semmi.',
      kind: 'clash' },
    kapu: { name: 'Az ország kapuja', text: 'A következő köröd kezdetéig semmilyen hatás nem érhet.',
      kind: 'immune' },
    diadal: { name: 'Kinizsi rohama', text: 'Párbaj 2-es erővel. Ha a célpont lapja oszmán, 3-assal.',
      kind: 'duel', power: 2, vs: { n: 1, of: ['oszmán'] } },
    terjeszkedes: { name: 'Terjeszkedés', text: '+1 pont minden érintett helyszínért és oszmán lapért.',
      bonus: [{ n: 1, of: ['helyszín', 'oszmán'], where: 'touch' }] },
    fogsag: { name: 'Prágai fogság', text: 'A célpont kimarad a következő köréből.',
      kind: 'skip' },
    uj_szekhely: { name: 'Új székhely', text: 'Tegyél e lap mellé egy kint lévő lapot, ha illik ide. Újra megkapod érte az összes pontot.',
      kind: 'move' }
  };

  const L = {};
  const link = (a, b, s) => { L[[a, b].sort().join('|')] = s; };
  link('hunyadi_janos', 'e1444', '1444-ben Hunyadi János is ott harcolt I. Ulászló oldalán.');
  link('hunyadi_janos', 'varna', 'Várnánál Hunyadi János serege vereséget szenvedett.');
  link('hunyadi_janos', 'szultan', 'Hunyadi János két szultán, II. Murád és II. Mehmed seregeivel is megütközött.');
  link('e1444', 'varna', '1444-ben zajlott a várnai csata.');
  link('e1444', 'szultan', '1444-ben a szultán, II. Murád győzött a keresztény sereg fölött.');
  link('varna', 'szultan', 'Várnánál a szultán, II. Murád személyesen vezette az oszmán sereget.');
  link('hunyadi_janos', 'e1456', '1456-ban aratta legnagyobb győzelmét, majd nem sokkal később járványban meghalt Hunyadi János.');
  link('hunyadi_janos', 'nandorfehervar', 'Hunyadi János Nándorfehérvárnál megállította az oszmán sereget.');
  link('e1456', 'nandorfehervar', '1456-ban zajlott a nándorfehérvári diadal.');
  link('e1456', 'szultan', '1456-ban a szultán, II. Mehmed nagy sereggel indult Magyarország ellen.');
  link('nandorfehervar', 'szultan', 'Nándorfehérvárt a szultán, II. Mehmed ostromolta, de vissza kellett vonulnia.');
  link('janicsar', 'varna', 'Várnánál I. Ulászló a janicsárok elleni rohamban esett el.');
  link('janicsar', 'nandorfehervar', 'Nándorfehérvár falain a janicsárok is betörtek, de a védők kiverték őket.');
  link('hunyadi_janos', 'e1443', '1443–44 telén vezette Hunyadi János a hosszú (téli) hadjáratot.');
  link('hunyadi_janos', 'szekervar', 'Hunyadi János sikerrel alkalmazta a szekérvárat az oszmánok ellen.');
  link('e1443', 'szekervar', 'Az 1443–44-es hadjáratban a szekérvár is segítette a magyar sereget.');
  link('e1443', 'e1444', 'Az 1443–44-es hadjárat sikere után a béke felbontása vezetett az 1444-es vereséghez.');
  link('szekervar', 'zsoldos', 'A szekérvárak harcmodorát jól ismerték a huszita háborúkban edzett zsoldosok.');
  link('szekervar', 'fekete_sereg', 'A fekete sereg is használt szekérvárat.');
  link('szekervar', 'csehorszag', 'A szekérvár Csehországból, a huszitáktól terjedt el.');
  link('zsoldos', 'fekete_sereg', 'A fekete sereg állandó zsoldoshadsereg volt.');
  link('zsoldos', 'csehorszag', 'Sok zsoldos érkezett Csehországból.');
  link('fekete_sereg', 'csehorszag', 'A fekete sereg Csehországban is harcolt, és sok katonája onnan származott.');
  link('hunyadi_janos', 'zsoldos', 'Hunyadi János a birtokai jövedelméből zsoldosokat is fogadott.');
  link('szultan', 'janicsar', 'A janicsárok a szultán állandó, zsoldot kapó gyalogosai voltak.');
  link('szultan', 'szpahi', 'A szpáhik a szultántól kapott szolgálati birtok fejében harcoltak.');
  link('szultan', 'oszman', 'Az Oszmán Birodalom élén a szultán állt.');
  link('janicsar', 'szpahi', 'A janicsár gyalogos, a szpáhi lovas katona volt.');
  link('janicsar', 'oszman', 'A janicsárok az Oszmán Birodalom elit gyalogságát alkották.');
  link('szpahi', 'oszman', 'A szpáhik az Oszmán Birodalom lovasságát alkották.');
  link('e1453', 'szultan', '1453-ban a szultán, II. Mehmed elfoglalta Konstantinápolyt.');
  link('e1453', 'oszman', '1453-tól Konstantinápoly lett az Oszmán Birodalom központja.');
  link('e1453', 'janicsar', '1453-ban a janicsárok döntő szerepet játszottak Konstantinápoly ostromában.');
  link('e1453', 'e1456', 'Konstantinápoly 1453-as elfoglalása után, 1456-ban Magyarország került sorra.');
  link('oszman', 'varna', 'Várnánál az Oszmán Birodalom serege győzött.');
  link('oszman', 'nandorfehervar', 'Nándorfehérvár az Oszmán Birodalom Magyarország felé vezető útját zárta el.');
  link('oszman', 'kenyermezo', 'Kenyérmezőnél az Oszmán Birodalom Erdélybe betörő serege vereséget szenvedett.');
  link('oszman', 'e1443', 'Az 1443–44-es hadjárat mélyen behatolt az Oszmán Birodalom balkáni területeire.');
  link('matyas', 'hadiado', 'Mátyás szinte minden évben beszedte a rendkívüli hadiadót.');
  link('matyas', 'fustpenz', 'Mátyás a kapuadó helyett vezette be a füstpénzt.');
  link('matyas', 'fekete_sereg', 'Mátyás hozta létre a fekete sereget.');
  link('matyas', 'zsoldos', 'Mátyás hatalma nagyrészt a zsoldosokra támaszkodott.');
  link('hadiado', 'fustpenz', 'A rendkívüli hadiadó és a füstpénz Mátyás két fontos egyenes adója volt.');
  link('hadiado', 'fekete_sereg', 'A rendkívüli hadiadóból fedezték a fekete sereg költségeit.');
  link('hadiado', 'zsoldos', 'A rendkívüli hadiadó nagy része a zsoldosok fizetésére ment el.');
  link('fustpenz', 'fekete_sereg', 'A füstpénz is hozzájárult a fekete sereg fenntartásához.');
  link('fustpenz', 'zsoldos', 'A füstpénzből befolyt jövedelem a zsoldosok kifizetését is segítette.');
  link('matyas', 'e1458', '1458 és 1490 között uralkodott I. Mátyás.');
  link('matyas', 'csehorszag', 'Mátyást 1469-ben Csehország királyává választották.');
  link('matyas', 'osztrak', 'Mátyás elfoglalta az osztrák tartományok egy részét, 1485-ben Bécset is.');
  link('e1458', 'csehorszag', '1458–90 között a magyar király Csehország trónjáért is háborúzott.');
  link('e1458', 'osztrak', '1458–90 között az osztrák tartományok egy része magyar uralom alá került.');
  link('csehorszag', 'osztrak', 'Csehország és az osztrák tartományok voltak Mátyás nyugati hódításainak célpontjai.');
  link('matyas', 'kenyermezo', 'Mátyás hadvezérei, Báthory István és Kinizsi Pál győztek Kenyérmezőnél.');
  link('e1458', 'kenyermezo', 'Az 1458–90 közötti időszak egyik nagy török elleni győzelme a kenyérmezei csata (1479).');
  link('matyas', 'corvina', 'Mátyás könyvtárának díszes kódexei a corvinák.');
  link('e1458', 'corvina', 'A corvinák többsége az 1458–90 közötti uralkodás második felében készült.');
  link('matyas', 'szent_korona', 'Mátyás 1463-ban visszaszerezte a Szent Koronát, és 1464-ben megkoronázták vele.');
  link('e1458', 'szent_korona', 'Az 1458-ban kezdődő uralkodást az 1464-es, Szent Koronával végzett koronázás tette teljessé.');
  link('szent_korona', 'osztrak', 'A Szent Korona az osztrák tartományok urához, III. Frigyeshez került, tőle kellett kiváltani.');
  link('szent_korona', 'kormanyzo', 'Kormányzóra azért volt szükség, mert a gyermek V. László és a Szent Korona is III. Frigyesnél volt.');
  link('fekete_sereg', 'osztrak', 'A fekete sereg fontos szerepet játszott az osztrák tartományok elfoglalásában.');
  link('hunyadi_janos', 'matyas', 'I. Mátyás Hunyadi János kisebbik fia volt.');
  link('matyas', 'kolozsvar', 'Mátyás Kolozsváron született.');
  link('hunyadi_janos', 'kormanyzo', '1446-ban Hunyadi Jánost kormányzóvá választották.');
  link('matyas', 'kormanyzo', 'A fiatal Mátyás mellé 1458-ban nagybátyját, Szilágyi Mihályt választották kormányzónak.');
  link('corvina', 'oszman', 'Buda kifosztása után a megmaradt corvinák egy része oszmán hadizsákmányként Isztambulba került.');
  link('fustpenz', 'kolozsvar', 'Az 1467-ben bevezetett füstpénz miatt is fellázadtak az erdélyiek, akiket Mátyás Kolozsvárnál fékezett meg.');
  link('kolozsvar', 'kenyermezo', 'Kolozsvár főterén Mátyás szobránál a kenyérmezei csata két hőse, Kinizsi Pál és Báthory István is ott áll.');
  link('corvina', 'kolozsvar', 'A Corvina-könyvtár megalapítója, Mátyás király Kolozsváron született.');
  link('corvina', 'hadiado', 'A Corvina-könyvtár drága kódexeit Mátyás a megnövelt adóbevételekből, köztük a rendkívüli hadiadóból is fizette.');
  link('corvina', 'fustpenz', 'A Corvina-könyvtár gyarapítását is a füstpénzzel megnövelt királyi jövedelem tette lehetővé.');
  link('kolozsvar', 'hadiado', 'Kolozsvár környékének jobbágyai is fizették a rendkívüli hadiadót.');
  link('szultan', 'corvina', 'Buda 1526-os kifosztásakor a szultán, I. Szulejmán corvinákat is Isztambulba vitetett.');
  link('szultan', 'hadiado', 'A rendkívüli hadiadót Mátyás a szultán seregei elleni védekezésre is szedte.');
  link('szultan', 'fustpenz', 'A füstpénzből befolyt jövedelem a szultán elleni határvédelem költségeit is fedezte.');
  link('szultan', 'kolozsvar', 'A Kolozsváron született Mátyás a szultán seregeivel szemben inkább védekezett, nagy támadó hadjáratot nem indított ellene.');
  link('szpahi', 'corvina', 'Mátyás jövedelmeiből a szpáhik elleni határvédelemre és a corvinák díszes kódexeire is jutott.');
  link('szpahi', 'hadiado', 'A rendkívüli hadiadóból fizetett katonák a szpáhik portyái ellen is védték a déli határt.');
  link('szpahi', 'fustpenz', 'A szpáhik a szultántól kapott birtok jövedelméből éltek, a magyar király katonáit viszont adókból, például a füstpénzből fizették.');
  link('szpahi', 'kolozsvar', 'Erdélyt, így Kolozsvár vidékét is többször fenyegették az oszmán lovasok, köztük a szpáhik portyái.');
  link('janicsar', 'corvina', 'A janicsárokkal is megerősített oszmán sereg 1541-ben elfoglalta Budát, ahonnan a megmaradt corvinák egy része is elkerült.');
  link('janicsar', 'hadiado', 'A szultán janicsárjaival szemben Mátyás a rendkívüli hadiadóból fizetett zsoldos sereggel védekezett.');
  link('janicsar', 'fustpenz', 'A janicsárok a szultántól kaptak zsoldot, Mátyás katonáinak zsoldját pedig többek között a füstpénz fedezte.');
  link('janicsar', 'kolozsvar', 'A janicsárok az oszmán sereg gyalogosai voltak, Erdélyt és Kolozsvár vidékét pedig inkább a török lovasok portyái fenyegették.');
  link('hadiado', 'oszman', 'A rendkívüli hadiadót Mátyás az Oszmán Birodalom elleni védekezés költségeire is szedte.');
  link('fustpenz', 'oszman', 'A füstpénz és a többi adó tette lehetővé, hogy Mátyás erős haderővel védekezzen az Oszmán Birodalom ellen.');
  link('kolozsvar', 'oszman', 'Kolozsvár Erdély városa volt, Erdélyt pedig a XV. században többször feldúlták az Oszmán Birodalom csapatai.');

  // Esszéfeladatok: a kulcslapok csak emlékeztetők, nem hivatalos pontozás.
  const essays = [
    { id: 'janos', title: 'Hunyadi János harcai',
      prompt: 'Mutasd be Hunyadi János harcait az oszmánok ellen!',
      keys: ['hunyadi_janos', 'e1443', 'e1444', 'varna', 'e1456', 'nandorfehervar', 'szekervar', 'oszman'],
      sample: [
        ['hunyadi_janos', 'szekervar', 'e1443', 'e1444', 'varna'],
        ['e1456', 'nandorfehervar', 'janicsar', 'szultan', 'oszman']
      ] },
    { id: 'jovedelem', title: 'Mátyás jövedelmei és hadserege',
      prompt: 'Mutasd be Mátyás király jövedelmeit, hadseregét és nyugati hódításait!',
      keys: ['matyas', 'fustpenz', 'hadiado', 'zsoldos', 'fekete_sereg', 'csehorszag', 'osztrak'],
      sample: [
        ['matyas', 'fustpenz', 'hadiado', 'zsoldos'],
        ['fekete_sereg', 'csehorszag', 'osztrak', null]
      ] },
    { id: 'udvar', title: 'Mátyás reneszánsz udvara',
      prompt: 'Mutasd be Mátyás király udvarát és emlékét!',
      keys: ['matyas', 'corvina', 'e1458', 'kolozsvar'],
      sample: [
        ['e1458', 'matyas', 'corvina', 'kolozsvar'],
        ['kenyermezo', null, null, null]
      ] }
  ];

  // Hosszú nevek elválasztása az asztal kis lapjain.
  const hyphens = { nandorfehervar: 'Nándor|fehérvár', kenyermezo: 'Kenyér|mező', csehorszag: 'Cseh|ország', kolozsvar: 'Kolozs|vár' };
  // Ezek a szavak mondat közben is nagybetűsek maradnak az esszében.
  const proper = /^(Mátyás|I\.|Hunyadi|Várn|Nándorfehérvár|Kenyérmező|Konstantinápoly|Kolozsvár|Csehorsz|Oszmán|Buda|Szent Korona)/;

  // Képek: img/hunyadiak/<lap>.jpg. Mind a Wikimedia Commonsról való, közkincs vagy szabad licencű.
  const images = {
    matyas: { title: 'Andrea Mantegna - King Matthias Corvinus of Hungary', by: 'Andrea Mantegna', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Andrea_Mantegna_-_King_Matthias_Corvinus_of_Hungary.jpg' },
    hunyadi_janos: { title: 'Thuróczy krónika - Hunyadi János', by: 'Thuróczy János krónikája', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Thur%C3%B3czy_kr%C3%B3nika_-_Hunyadi_J%C3%A1nos.jpg' },
    kormanyzo: { title: 'Hunyadi János - Nemzeti Múzeum', by: 'ismeretlen szerző', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Hunyadi_J%C3%A1nos_-_Nemzeti_M%C3%BAzeum.jpg' },
    szultan: { title: 'Bellini, Gentile - Sultan Mehmet II', by: 'Gentile Bellini', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Bellini,_Gentile_-_Sultan_Mehmet_II.jpg' },
    szent_korona: { title: 'A Szent Korona elölről 2', by: 'Tolfavi', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:A_Szent_Korona_el%C3%B6lr%C5%91l_2.jpg' },
    szekervar: { title: 'Wagenburg', by: 'ismeretlen szerző', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Wagenburg.jpg' },
    szpahi: { title: 'OttomanHorseArcher (cropped)', by: 'ismeretlen szerző', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:OttomanHorseArcher_(cropped).jpg' },
    janicsar: { title: 'Yenieri-aturkishjanissary-gentilebellini', by: 'Gentile Bellini', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Yenieri-aturkishjanissary-gentilebellini.jpg' },
    fekete_sereg: { title: 'Saint George and Saint Florian, Black army', by: 'pónyiki templom freskója, 1478', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Saint_George_and_Saint_Florian,_Black_army.jpg' },
    zsoldos: { title: 'Stör, Niklas Zwei Landsknechte', by: 'Niklas Stör', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:St%C3%B6r,_Niklas_Zwei_Landsknechte.jpg' },
    corvina: { title: 'Codex Hieronymus, Bibliotheca Corviniana', by: 'Gherardo és Monte di Giovanni', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Codex_Hieronymus,_Bibliotheca_Corviniana.jpg' },
    hadiado: { title: 'Tax payment to a lord - BNF Fr9608 f11v', by: 'a Sainte-Chapelle apokalipszis-mestere', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Tax_payment_to_a_lord_-_BNF_Fr9608_f11v.jpg' },
    fustpenz: { title: 'Limbourg brothers - Les très riches heures du Duc de Berry - Fevrier (February), detail - WGA13019', by: 'Limbourg brothers', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Limbourg_brothers_-_Les_tr%C3%A8s_riches_heures_du_Duc_de_Berry_-_Fevrier_(February),_detail_-_WGA13019.jpg' },
    e1443: { title: 'Thuróczy krónika - Hunyadi János hosszú hadjárata', by: 'Thuróczy János krónikája', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Thur%C3%B3czy_kr%C3%B3nika_-_Hunyadi_J%C3%A1nos_hossz%C3%BA_hadj%C3%A1rata.jpg' },
    e1444: { title: 'Varna 1444 Polski Kronika from 1564', by: 'ismeretlen szerző', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Varna_1444_Polski_Kronika_from_1564.jpg' },
    e1453: { title: 'Le siège de Constantinople (1453) by Jean Le Tavernier after 1455', by: 'ismeretlen szerző', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Le_si%C3%A8ge_de_Constantinople_(1453)_by_Jean_Le_Tavernier_after_1455.jpg' },
    e1456: { title: 'Siege of Belgrade (1456), Ottoman miniature', by: 'oszmán miniatúra', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Siege_of_Belgrade_(1456),_Ottoman_miniature.jpg' },
    e1458: { title: 'Thuróczy krónika - Mátyás király (2)', by: 'Thuróczy János krónikája', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Thur%C3%B3czy_kr%C3%B3nika_-_M%C3%A1ty%C3%A1s_kir%C3%A1ly_(2).jpg' },
    kolozsvar: { title: 'A felújított kolozsvári Mátyás király szobor 2010-12-03', by: 'Markolaci', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:A_fel%C3%BAj%C3%ADtott_kolozsv%C3%A1ri_M%C3%A1ty%C3%A1s_kir%C3%A1ly_szobor_2010-12-03.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0' },
    varna: { title: 'Battle of Varna, Jan Matejko', by: 'Jan Matejko', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Battle_of_Varna,_Jan_Matejko.jpg' },
    nandorfehervar: { title: 'Dugovics', by: 'Wagner Sándor', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Dugovics.jpg' },
    kenyermezo: { title: 'Kenyérmezői csata', by: 'Eduard Gurk', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Keny%C3%A9rmez%C5%91i_csata.jpg' },
    oszman: { title: 'Fatih Sultan Mehmed und Ali Kuşçu', by: 'ismeretlen szerző', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Fatih_Sultan_Mehmed_und_Ali_Ku%C5%9F%C3%A7u.jpg' },
    csehorszag: { title: 'Jiří of Poděbrady and Matthias Corvinus by Mikoláš Aleš', by: 'Mikoláš Aleš', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Ji%C5%99%C3%AD_of_Pod%C4%9Bbrady_and_Matthias_Corvinus_by_Mikol%C3%A1%C5%A1_Ale%C5%A1.jpg' },
    osztrak: { title: 'Nuremberg chronicles f 098v99r 1', by: 'Michel Wolgemut, Wilhelm Pleydenwurff', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Nuremberg_chronicles_f_098v99r_1.png' }
  };

  const deck = { id: 'hunyadiak', title: 'A Hunyadiak', main: 'matyas', threads, connectors, cards, effects, links: L, essays, hyphens, proper, images,
    // Kapcsolatok, amelyek nem számítanak bele a lapok értékébe (lásd tools/paklik/conns.js valueIgnore).
    valueIgnore: [['szultan', 'corvina'], ['szultan', 'hadiado'], ['szultan', 'fustpenz'], ['szultan', 'kolozsvar'], ['szpahi', 'corvina'], ['szpahi', 'hadiado'], ['szpahi', 'fustpenz'], ['szpahi', 'kolozsvar'], ['janicsar', 'corvina'], ['janicsar', 'hadiado'], ['janicsar', 'fustpenz'], ['janicsar', 'kolozsvar'], ['hadiado', 'oszman'], ['fustpenz', 'oszman'], ['kolozsvar', 'oszman']] };
  if (typeof module === 'object' && module.exports) module.exports = deck;
  else (root.DECKS = root.DECKS || {})[deck.id] = deck;
})(typeof window !== 'undefined' ? window : globalThis);
