/*
 * Pakli: A hidegháború (forrás: docs/kapcsolatok.xlsx)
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
    H: { name: 'A hidegháború', letter: 'H', color: '#1f63c4' },
    V: { name: 'Válságok', letter: 'V', color: '#b3142c' },
    B: { name: 'Berlin', letter: 'B', color: '#3b4252' },
    T: { name: 'Tömbök', letter: 'T', color: '#6f3fc4' },
    M: { name: 'Megszállás', letter: 'M', color: '#d6418f' },
    A: { name: 'Ázsia', letter: 'A', color: '#2b8a3e' },
    D: { name: 'Dekolonizáció', letter: 'D', color: '#e4631c' },
    N: { name: 'Két Németország, két tömb', letter: 'N', color: '#d79a00' }
  };

  const connectors = {
    H1: { thread: 'H', slot: -2, name: 'A hidegháború kezdete' },
    V1: { thread: 'V', slot: -2, name: 'A szuperhatalmak válsággócai' },
    H2: { thread: 'H', slot: 0, name: 'A két pólus' },
    T1: { thread: 'T', slot: 0, name: 'Hruscsov és a szovjet tömb' },
    M1: { thread: 'M', slot: 0, name: 'Szövetséges ellenőrzés' },
    A1: { thread: 'A', slot: 0, name: 'Felszabadulás a gyarmati uralom alól' },
    D1: { thread: 'D', slot: 0, name: 'A Közel-Kelet' },
    H3: { thread: 'H', slot: 2, name: 'Az új világrend 1945-ben' },
    V2: { thread: 'V', slot: 2, name: 'A kubai rakétaválság' },
    D2: { thread: 'D', slot: 2, name: 'A brit gyarmatbirodalom felbomlása' },
    A2: { thread: 'A', slot: 2, name: 'Kommunizmus Ázsiában' },
    B1: { thread: 'B', slot: 2, name: 'A berlini fal' },
    H4: { thread: 'H', slot: -1, star: true, name: 'A hidegháború és ami hozzá tartozik' },
    M2: { thread: 'M', slot: -1, star: true, name: 'A kitelepítés és ami hozzá tartozik' },
    T2: { thread: 'T', slot: 1, star: true, name: '1949 és ami hozzá tartozik' },
    B2: { thread: 'B', slot: 1, star: true, name: 'Berlin és ami hozzá tartozik' },
    N: { thread: 'N', corner: true, name: 'Két Németország, két tömb' }
  };
  const token = t => {
    const [, id, sign, mark] = /^(\w+)([+-]?)(?::([+3]))?$/.exec(t);
    return { id, ...connectors[id], sign: sign === '-' ? -1 : 1, mark };
  };
  const card = (id, name, type, cat, value, tokens, effect, def, detail, more) =>
    ({ id, name, type, cat, value, tokens: tokens.split(' ').map(token), effect, def, detail, ...more });

  const cards = [
    // --- fogalmak ---
    card('hideghaboru', 'Hidegháború', 'fogalom', 'világpolitika', 0, 'H1:+ H2:3 H4+:+', 'fegyverkezes',
      'A hidegháború az USA és a Szovjetunió, valamint szövetségeseik szembenállása volt 1947 és 1991 között, közvetlen háború nélkül.',
      'A hidegháborút a fegyverkezési verseny, a propaganda és a világ más részein vívott helyi háborúk jellemezték.'),
    // --- személyek ---
    card('truman', 'Harry S. Truman', 'személy', 'világpolitika', 1, 'H1:+ H3', 'truman_elv',
      'Harry S. Truman 1945 és 1953 között volt az Egyesült Államok elnöke.',
      'Truman 1947-ben hirdette meg a kommunizmus feltartóztatásának politikáját, és az ő elnöksége alatt jött létre a NATO.', { tags: ['nyugati'] }),
    card('hruscsov', 'Nyikita Sz. Hruscsov', 'személy', 'világpolitika', 2, 'T1 V2:+ H4- B2-', 'kockazat',
      'Nyikita Sz. Hruscsov 1953 és 1964 között volt a Szovjetunió vezetője.',
      'Hruscsov 1956-ban leleplezte Sztálin bűneit, de ugyanabban az évben leverette a magyar forradalmat.', { tags: ['kommunista'] }),
    card('kennedy', 'John F. Kennedy', 'személy', 'világpolitika', 3, 'V2:+ B2-', 'zarlat',
      'John F. Kennedy 1961 és 1963 között volt az Egyesült Államok elnöke.',
      'Kennedy elnöksége alatt épült fel a berlini fal, és zajlott a kubai rakétaválság; 1963-ban Dallasban meggyilkolták.', { tags: ['nyugati'] }),
    card('vorosilov', 'Kliment J. Vorosilov', 'személy', 'megosztott Európa', 3, 'M1:+ M2-', 'ellenorzes',
      'Kliment J. Vorosilov szovjet marsall, 1945 és 1947 között a magyarországi Szövetséges Ellenőrző Bizottság (SZEB) elnöke volt.',
      'Vorosilov a SZEB élén a magyar kommunisták hatalomra jutását segítette.', { tags: ['kommunista'] }),
    card('gandhi', 'Mahatma Gandhi', 'személy', 'dekolonizáció és harmadik világ', 3, 'A1 D2:+', 'eroszakmentes',
      'Mahatma Gandhi az indiai függetlenségi mozgalom vezetője volt.',
      'Gandhi az erőszakmentes ellenállást, a polgári engedetlenséget hirdette a brit gyarmati uralommal szemben.'),
    card('mao', 'Mao Ce-tung', 'személy', 'dekolonizáció és harmadik világ', 3, 'A1 A2 T2-:3', 'kulturalis',
      'Mao Ce-tung a kínai kommunisták vezetője, 1949-től a Kínai Népköztársaság első embere volt.',
      'Mao „nagy ugrás” programja éhínséget okozott, a kulturális forradalom pedig üldözte a vélt ellenségeket.', { tags: ['kommunista'] }),
    // --- fogalmak ---
    card('ketpolusu', 'Kétpólusú világ', 'fogalom', 'világpolitika', 2, 'H1 H2:+', 'ket_polus',
      'A kétpólusú világ a II. világháború utáni nemzetközi rend, amelyben a világ két, egymással szemben álló tömbre oszlott.',
      'Az egyik pólus az USA vezette nyugati, a másik a Szovjetunió vezette keleti tömb volt.'),
    card('szuperhatalom', 'Szuperhatalom', 'fogalom', 'világpolitika', 1, 'V1 H2 H3 H4-', 'nyomas',
      'A szuperhatalom olyan állam, amely gazdasági és katonai erejével az egész világ politikáját befolyásolja.',
      'A hidegháborúban két szuperhatalom volt: az Egyesült Államok és a Szovjetunió, mindkettő atomfegyverrel.'),
    card('ensz', 'ENSZ', 'fogalom', 'világpolitika', 2, 'D1 H3:3', 'rendezes',
      'Az Egyesült Nemzetek Szervezete (ENSZ) 1945-ben jött létre a béke és a nemzetközi biztonság megőrzésére.',
      'Az ENSZ legfontosabb testülete a Biztonsági Tanács, amelynek öt állandó tagja vétójoggal rendelkezik.'),
    card('nato', 'NATO', 'fogalom', 'hadi', 2, 'H4- T2-:3 N', 'kollektiv',
      'Az Észak-atlanti Szerződés Szervezete (NATO) az USA vezette nyugati katonai szövetség, 1949-ben alakult.',
      'A NATO tagjai vállalták, hogy az egyikük elleni támadást mindegyikük elleni támadásnak tekintik.', { tags: ['nyugati', 'tömb'] }),
    card('varsoi', 'Varsói Szerződés', 'fogalom', 'hadi', 1, 'T1:+ H4- T2- N', 'testveri',
      'A Varsói Szerződés a Szovjetunió vezette keleti katonai szövetség volt, 1955-ben alakult.',
      'A Varsói Szerződés csapatai 1968-ban leverték a prágai tavaszt.', { tags: ['kommunista', 'tömb'] }),
    card('vasfuggony', 'Vasfüggöny', 'fogalom', 'megosztott Európa', 2, 'H1 B1 H4-:3', null,
      'A vasfüggöny a nyugati és a keleti tömb közötti, szigorúan őrzött határ volt Európában.',
      'A kifejezést Churchill tette ismertté 1946-os fultoni beszédében.'),
    card('berlini_fal', 'Berlini fal', 'fogalom', 'megosztott Európa', 3, 'B1:3 H4- B2-:3', 'fal',
      'A berlini fal Kelet- és Nyugat-Berlin között húzódott 1961 és 1989 között.',
      'A falat az NDK építette, hogy megállítsa lakosai nyugatra menekülését; 1989-es lebontása a hidegháború végének jelképe lett.'),
    card('kitelepites', 'Kitelepítés', 'fogalom', 'megosztott Európa', 3, 'M2+', 'kitelepites',
      'A kitelepítés egy népcsoport lakóhelyéről való erőszakos eltávolítása.',
      'A II. világháború után a győztesek döntése alapján a németek millióit telepítették ki Kelet-Közép-Európából, köztük Magyarországról is.'),
    // --- évszámok ---
    card('e1945', '1945', 'évszám', 'világpolitika', 1, 'M1:3 H3:+ M2- B2-', 'potsdam',
      '1945-ben véget ért a II. világháború, és megalakult az ENSZ.',
      '1945-ben a győztes nagyhatalmak Jaltában és Potsdamban döntöttek Európa és Németország sorsáról.'),
    card('e1947', '1947', 'évszám', 'világpolitika', 1, 'H1:3 M1 D2:3 M2-', 'kezdet',
      '1947-ben a Truman-elv és a Marshall-terv meghirdetésével kezdetét vette a hidegháború.',
      '1947-ben írták alá a párizsi békeszerződéseket, és ebben az évben lett független India is.'),
    card('e1948', '1948', 'évszám', 'dekolonizáció és harmadik világ', 2, 'D1:+ D2 B2-:3', 'blokad',
      '1948-ban kikiáltották Izrael Állam függetlenségét, és megkezdődött Nyugat-Berlin blokádja.',
      '1948-ban az ENSZ elfogadta az Emberi Jogok Egyetemes Nyilatkozatát.'),
    card('e1949', '1949', 'évszám', 'hadi', 2, 'T2+:+ N', 'szovetsegek',
      '1949-ben megalakult a NATO, és Németország két államra, az NSZK-ra és az NDK-ra szakadt.',
      '1949-ben kiáltották ki a Kínai Népköztársaságot, és a Szovjetunió felrobbantotta első atombombáját.'),
    card('e1955', '1955', 'évszám', 'hadi', 2, 'T1:3 N', 'ket_tomb',
      '1955-ben az NSZK belépett a NATO-ba, válaszul megalakult a Varsói Szerződés.',
      '1955-ben Ausztria visszanyerte függetlenségét, és semleges állam lett.'),
    // --- helyszínek ---
    card('korea', 'Észak- és Dél-Korea', 'helyszín', 'hadi', 2, 'V1 A2 H4-', 'koreai',
      'Koreát a II. világháború után kettéosztották: északon kommunista, délen nyugatbarát állam jött létre.',
      'Az 1950 és 1953 közötti koreai háborúban az USA és az ENSZ csapatai Dél-Koreát, Kína Észak-Koreát támogatta.'),
    card('vietnam', 'Vietnam', 'helyszín', 'hadi', 1, 'V1 A1 A2 H4-', 'gerilla',
      'Vietnam francia gyarmat volt; függetlenségi háborúja után északi kommunista és déli nyugatbarát államra szakadt.',
      'A vietnami háborúban az USA a déli államot támogatta, de 1973-ban kivonult, és 1975-ben a kommunista észak egyesítette az országot.', { tags: ['kommunista'] }),
    card('afganisztan', 'Afganisztán', 'helyszín', 'hadi', 2, 'V1 H4-', 'temeto',
      'Afganisztánt 1979-ben megszállta a Szovjetunió, hogy megvédje az ottani kommunista kormányt.',
      'A szovjet csapatok tíz év háború után, 1989-ben vonultak ki Afganisztánból.'),
    card('kuba', 'Kuba', 'helyszín', 'hadi', 1, 'V1 V2:3 H4-', 'raketavalsag',
      'Kubában 1959-ben Fidel Castro vezetésével győzött a forradalom, és az ország a Szovjetunió szövetségese lett.',
      'Az 1962-es kubai rakétaválság idején a világ az atomháború szélére került.', { tags: ['kommunista'] }),
    card('berlin', 'Berlin', 'helyszín', 'megosztott Európa', 1, 'B2+:+', 'legihid',
      'Berlin Németország fővárosa; a II. világháború után a győztesek négy megszállási övezetre osztották.',
      'Kelet-Berlin az NDK fővárosa lett, Nyugat-Berlin az NSZK-hoz kötődött, és 1961-től fal választotta el őket.'),
    card('nszk', 'NSZK', 'helyszín', 'megosztott Európa', 1, 'M2- B2- N', 'gazdasagi_csoda',
      'A Német Szövetségi Köztársaság (NSZK) 1949-ben jött létre a nyugati megszállási övezetekből.',
      'Az NSZK a Marshall-terv segítségével gyorsan újjáépült, ezt nevezték német gazdasági csodának.', { tags: ['nyugati'] }),
    card('ndk', 'NDK', 'helyszín', 'megosztott Európa', 1, 'B1:+ B2- N', 'allambiztonsag',
      'A Német Demokratikus Köztársaság (NDK) 1949-ben jött létre a szovjet megszállási övezetből.',
      'Az NDK kommunista diktatúra volt, titkosrendőrsége, a Stasi szigorúan megfigyelte a lakosságot.', { tags: ['kommunista'] }),
    card('kozel_kelet', 'Közel-Kelet', 'helyszín', 'dekolonizáció és harmadik világ', 3, 'D1', 'valsagovezet',
      'A Közel-Kelet Nyugat-Ázsia és Egyiptom térsége a Földközi-tenger keleti partjától a Perzsa-öbölig.',
      'A Közel-Kelet a hidegháborúban az arab–izraeli háborúk és a nagyhatalmak versengésének színtere volt.'),
    card('izrael', 'Izrael', 'helyszín', 'dekolonizáció és harmadik világ', 3, 'D1:3', 'megelozo',
      'Izrael zsidó állam a Közel-Keleten, 1948-ban kiáltották ki a függetlenségét.',
      'Izraelt a megalakulása után arab szomszédai többször megtámadták, de minden alkalommal megvédte magát.')
  ];

  // A lapok különleges képességei. Csak akkor lépnek életbe, ha a lap egy kint lévő laphoz kapcsolódik.
  const effects = {
    fegyverkezes: { name: 'Fegyverkezési verseny', text: '+1 pont minden érintett hadi lapért.',
      bonus: [{ n: 1, of: ['hadi'], where: 'touch' }] },
    truman_elv: { name: 'Truman-elv', text: 'Párbaj 2-es erővel. Ha a célpont lapja kommunista, 3-assal.',
      kind: 'duel', power: 2, vs: { n: 1, of: ['kommunista'] } },
    kockazat: { name: 'Kockázatos játszma', text: 'Párbaj 3-as erővel. Ha nem győzöl, te maradsz ki a következő körödből.',
      kind: 'duel', power: 3, risk: true },
    zarlat: { name: 'Tengeri zárlat', text: 'Ha a célpont lapja kommunista, az a pakli aljára kerül. A célpont újat húz, és kimarad.',
      kind: 'strip', of: ['kommunista'] },
    ellenorzes: { name: 'Szövetséges ellenőrzés', text: 'Kicseréled a kezedben maradt lapot a célpont lapjával.',
      kind: 'swap' },
    eroszakmentes: { name: 'Erőszakmentesség', text: 'A következő köröd kezdetéig semmilyen hatás nem érhet: az erőszakra nem válaszolsz, de nem is hajolsz meg.',
      kind: 'immune' },
    kulturalis: { name: 'Kulturális forradalom', text: 'Mindenki átadja a lapját a következő játékosnak.',
      kind: 'pass' },
    ket_polus: { name: 'Két pólus', text: 'Te és a célpont felfeditek a lapotokat. Akié kisebb értékű, kiesik. Döntetlennél semmi.',
      kind: 'clash' },
    nyomas: { name: 'Nagyhatalmi nyomás', text: 'Párbaj 2-es erővel, +1 minden érintett hadi lapért.',
      kind: 'duel', power: 2, plus: { n: 1, of: ['hadi'] } },
    rendezes: { name: 'Nemzetközi rendezés', text: 'Tegyél át egy kint lévő lapot, vagy cserélj meg kettőt. Csak új kiemelt pár és teljes négyes ér pontot.',
      kind: 'shift' },
    kollektiv: { name: 'Kollektív védelem', text: 'A következő köröd kezdetéig semmilyen hatás nem érhet.',
      kind: 'immune' },
    testveri: { name: 'Testvéri segítség', text: 'Párbaj 2-es erővel, +1 minden érintett kommunista lapért.',
      kind: 'duel', power: 2, plus: { n: 1, of: ['kommunista'] } },
    fal: { name: 'A fal mögött', text: 'A következő köröd kezdetéig semmilyen hatás nem érhet.',
      kind: 'immune' },
    kitelepites: { name: 'Kitelepítés', text: 'A célpont lapja a pakli aljára kerül. A célpont újat húz, és kimarad.',
      kind: 'exile' },
    potsdam: { name: 'Potsdami döntések', text: 'Nézd meg a pakli felső 3 lapját. Egyet tegyél félre, a többit tedd vissza bármilyen sorrendben.',
      kind: 'top', keep: true },
    kezdet: { name: 'A hidegháború kezdete', text: 'Használd újra egy érintett lap képességét.',
      kind: 'reuse', of: '*' },
    blokad: { name: 'Berlini blokád', text: 'A célpont kimarad a következő köréből.',
      kind: 'skip' },
    szovetsegek: { name: 'Új szövetségek', text: 'Húzz, és játssz ki még egy lapot. Következő körödben nem húzol.',
      kind: 'extra', nodraw: true },
    ket_tomb: { name: 'Két tömb', text: 'Párbaj 2-es erővel, a NATO vagy a Varsói Szerződés mellett 3-assal.',
      kind: 'duel', power: 2, near: { n: 1, of: ['tömb'] } },
    koreai: { name: 'Koreai háború', text: 'Párbaj 2-es erővel. Ha győzöl, 1-es erővel egy másik ellenfelet is megtámadhatsz.',
      kind: 'duel', power: 2, chain: 1 },
    gerilla: { name: 'Gerillaháború', text: 'Párbaj 2-es erővel. Ha a célpont lapja nyugati, 3-assal.',
      kind: 'duel', power: 2, vs: { n: 1, of: ['nyugati'] } },
    temeto: { name: 'A birodalmak temetője', text: 'Párbaj 2-es erővel. Ha a célpont lapja kommunista, mindenképp kiesik.',
      kind: 'duel', power: 2, auto: ['kommunista'] },
    raketavalsag: { name: 'Rakétaválság', text: 'Mindenki felfedi a lapját. Akié a legkisebb értékű, kiesik; ha ez a hidegháború, csak kimarad. Holtversenynél senki.',
      kind: 'lowest', spare: ['hideghaboru'] },
    legihid: { name: 'Légihíd', text: 'Tegyél félre egy lapot a dobópakliból.',
      kind: 'salvage' },
    gazdasagi_csoda: { name: 'Gazdasági csoda', text: 'Kétszer számít az érintett megosztott Európa lapok értéke.',
      bonus: [{ double: ['megosztott Európa'] }] },
    allambiztonsag: { name: 'Állambiztonság', text: 'Nézd meg egy ellenfél lapját.',
      kind: 'look' },
    valsagovezet: { name: 'Válságövezet', text: 'Mindenki a pakli aljára teszi a lapját, és újat húz.',
      kind: 'refresh' },
    megelozo: { name: 'Megelőző csapás', text: 'Párbaj 2-es erővel. A célpont pajzsa nem véd, és el is vész.',
      kind: 'duel', power: 2, ignoreShield: true }
  };

  const L = {};
  const link = (a, b, s) => { L[[a, b].sort().join('|')] = s; };
  link('hideghaboru', 'ketpolusu', 'A hidegháború a kétpólusú világ szembenállása volt: az USA és a Szovjetunió köré szerveződő tömbök harca.');
  link('hideghaboru', 'szuperhatalom', 'A hidegháborút a két szuperhatalom, az USA és a Szovjetunió vívta egymással, közvetlen háború nélkül.');
  link('hideghaboru', 'vasfuggony', 'A hidegháborúban a vasfüggöny választotta el egymástól Európa nyugati és keleti felét.');
  link('hideghaboru', 'nato', 'A hidegháború nyugati katonai szövetsége a NATO volt, amely 1949-ben jött létre.');
  link('hideghaboru', 'varsoi', 'A hidegháborúban a keleti tömb katonai szövetsége a Varsói Szerződés volt.');
  link('hideghaboru', 'berlini_fal', 'A berlini fal 1961-től a hidegháború és a megosztott Európa legismertebb jelképe lett.');
  link('hideghaboru', 'truman', 'Harry S. Truman amerikai elnök 1947-ben meghirdetett elve, a feltartóztatás politikája nyitotta meg a hidegháborút.');
  link('hideghaboru', 'hruscsov', 'Hruscsov szovjet vezetése alatt a hidegháború enyhülésekkel és súlyos válságokkal (Berlin, Kuba) egyaránt járt.');
  link('hideghaboru', 'e1947', '1947-ben a Truman-elv és a Marshall-terv meghirdetésével kezdődött a hidegháború.');
  link('hideghaboru', 'korea', 'A koreai háború (1950–1953) volt a hidegháború első nagy fegyveres összecsapása.');
  link('hideghaboru', 'kuba', 'Az 1962-es kubai rakétaválság idején a hidegháború a legközelebb került ahhoz, hogy atomháborúvá váljon.');
  link('hideghaboru', 'vietnam', 'A vietnami háborúban az USA a hidegháború idején a kommunizmus terjedését akarta megállítani Ázsiában.');
  link('hideghaboru', 'afganisztan', 'A Szovjetunió 1979-ben megszállta Afganisztánt, ezzel a hidegháború újra kiéleződött.');
  link('berlin', 'berlini_fal', 'Az NDK 1961-ben a berlini fallal zárta el Kelet-Berlint Nyugat-Berlintől.');
  link('berlin', 'e1948', '1948-ban a Szovjetunió blokád alá vette Nyugat-Berlint, amelyet a nyugatiak légihíddal láttak el.');
  link('berlin', 'nszk', 'Nyugat-Berlin az NSZK-hoz kötődött, bár a négy nagyhatalom ellenőrzése alatt állt.');
  link('berlin', 'ndk', 'Kelet-Berlin az NDK fővárosa lett.');
  link('berlin', 'kennedy', 'John F. Kennedy 1963-ban Nyugat-Berlinben a szabadság mellett kiállva mondta: „Berlini vagyok.”');
  link('berlin', 'hruscsov', 'Hruscsov 1958-ban ultimátumban követelte Nyugat-Berlin státuszának megváltoztatását, 1961-ben pedig jóváhagyta a fal építését.');
  link('berlin', 'e1945', '1945-ben a szovjet csapatok elfoglalták Berlint, és a győztesek négy megszállási övezetre osztották a várost.');
  link('nato', 'varsoi', 'A NATO és a Varsói Szerződés a két szembenálló katonai tömb volt a hidegháborúban.');
  link('nato', 'e1949', 'A NATO-t 1949-ben alapították az USA vezetésével a szovjet terjeszkedés ellen.');
  link('nato', 'e1955', '1955-ben az NSZK belépett a NATO-ba.');
  link('nato', 'nszk', 'Az NSZK 1955-ben a NATO tagja lett, így Nyugat-Németország a nyugati tömb része lett.');
  link('nato', 'ndk', 'Az NDK határán húzódott a NATO és a keleti tömb közötti választóvonal Európa közepén.');
  link('varsoi', 'e1949', '1949-ben a NATO-val létrejött a nyugati katonai tömb; a keleti tömb a Varsói Szerződéssel 1955-ben követte.');
  link('varsoi', 'e1955', 'A Varsói Szerződést 1955-ben hozták létre a Szovjetunió vezetésével.');
  link('varsoi', 'nszk', 'A Varsói Szerződés megalakulását az váltotta ki, hogy az NSZK 1955-ben belépett a NATO-ba.');
  link('varsoi', 'ndk', 'Az NDK a Varsói Szerződés egyik alapító tagja volt.');
  link('e1949', 'e1955', '1949-ben a NATO, 1955-ben a Varsói Szerződés jött létre: ez a két év a két katonai tömb születése.');
  link('e1949', 'nszk', '1949-ben a nyugati megszállási övezetekből megalakult az NSZK.');
  link('e1949', 'ndk', '1949-ben a szovjet megszállási övezetből megalakult az NDK.');
  link('e1955', 'nszk', '1955-ben az NSZK visszanyerte szuverenitását, és belépett a NATO-ba.');
  link('e1955', 'ndk', '1955-ben az NDK is belépett az akkor alapított Varsói Szerződésbe.');
  link('nszk', 'ndk', 'Németország 1949-ben két államra szakadt: a nyugati NSZK-ra és a keleti NDK-ra.');
  link('truman', 'e1947', 'Harry S. Truman 1947-ben hirdette meg a kommunizmus feltartóztatásának politikáját, a Truman-elvet.');
  link('truman', 'vasfuggony', 'Churchill 1946-ban Truman jelenlétében, Fultonban beszélt az Európára ereszkedő vasfüggönyről.');
  link('truman', 'ketpolusu', 'Truman elve szerint a világ a szabad népekre és az elnyomó rendszerekre oszlik: ez a kétpólusú világ alapgondolata.');
  link('e1947', 'vasfuggony', '1947-re a vasfüggöny mögötti országokban a kommunisták megszerezték a hatalmat.');
  link('e1947', 'ketpolusu', '1947-ben a Truman-elvvel és a szovjet „két tábor” elmélettel véglegessé vált a kétpólusú világ.');
  link('vasfuggony', 'ketpolusu', 'A vasfüggöny Európán belül választotta el a kétpólusú világ két táborát.');
  link('ensz', 'e1945', 'Az ENSZ-t 1945-ben alapították meg San Franciscóban a béke és a nemzetközi biztonság megőrzésére.');
  link('ensz', 'szuperhatalom', 'Az ENSZ Biztonsági Tanácsában a szuperhatalmak állandó tagként vétójogot kaptak.');
  link('ensz', 'truman', 'Truman amerikai elnökként nyitotta meg 1945-ben az ENSZ alapító konferenciáját San Franciscóban.');
  link('e1945', 'szuperhatalom', '1945-ben a második világháborúból két szuperhatalom került ki győztesként: az USA és a Szovjetunió.');
  link('e1945', 'truman', 'Truman 1945-ben lett az USA elnöke; részt vett a potsdami konferencián, és ő rendelte el az atombomba bevetését.');
  link('szuperhatalom', 'truman', 'Truman az USA elnökeként a szovjet szuperhatalom terjeszkedését akarta feltartóztatni.');
  link('ketpolusu', 'szuperhatalom', 'A kétpólusú világ két pólusa a két szuperhatalom, az USA és a Szovjetunió volt.');
  link('vorosilov', 'e1945', 'Vorosilov marsall 1945-től a magyarországi Szövetséges Ellenőrző Bizottság (SZEB) elnöke volt.');
  link('vorosilov', 'e1947', 'Vorosilov a SZEB élén 1947-ig, a párizsi béke életbe lépéséig ellenőrizte Magyarországot.');
  link('vorosilov', 'kitelepites', 'A magyarországi németek kitelepítése a Vorosilov vezette Szövetséges Ellenőrző Bizottság felügyelete alatt zajlott.');
  link('e1945', 'e1947', 'A SZEB 1945-ben kezdte meg működését Magyarországon, és 1947-ben, a párizsi békével szűnt meg.');
  link('e1945', 'kitelepites', 'A győztes nagyhatalmak 1945-ben Potsdamban döntöttek a németek kitelepítéséről Lengyelországból, Csehszlovákiából és Magyarországról.');
  link('e1947', 'kitelepites', '1947-ben is folytatódott a németek kitelepítése, és megkezdődött a csehszlovák–magyar lakosságcsere.');
  link('kitelepites', 'nszk', 'A kitelepített németek nagy része a nyugati övezetekbe, a későbbi NSZK területére került.');
  link('berlini_fal', 'ndk', 'Az NDK 1961-ben építette fel a berlini falat, hogy megállítsa lakosai nyugatra menekülését.');
  link('berlini_fal', 'vasfuggony', 'A berlini fal a vasfüggöny legismertebb, kézzel fogható szakasza lett.');
  link('ndk', 'vasfuggony', 'Az NDK nyugati határán húzódott a vasfüggöny, amely kettévágta Németországot.');
  link('hruscsov', 'varsoi', 'Amikor Nagy Imre 1956-ban kilépett a Varsói Szerződésből, Hruscsov csapatokat küldött a forradalom leverésére.');
  link('hruscsov', 'e1955', '1955-ben Hruscsov vezetésével hozta létre a Szovjetunió a Varsói Szerződést.');
  link('szuperhatalom', 'korea', 'A koreai háborúban a két szuperhatalom a két koreai államot támogatta egymás ellen.');
  link('szuperhatalom', 'vietnam', 'Vietnamban az USA szuperhatalomként sem tudta legyőzni a kommunista északot.');
  link('szuperhatalom', 'afganisztan', 'Afganisztánban a szovjet szuperhatalom tíz év háború után vereséget szenvedett.');
  link('szuperhatalom', 'kuba', 'Kuba miatt a két szuperhatalom 1962-ben az atomháború szélére került.');
  link('korea', 'vietnam', 'Korea és Vietnam is kettéosztott ország lett, ahol a kommunista észak a déllel háborúzott.');
  link('korea', 'afganisztan', 'Koreában és Afganisztánban is helyi háború folyt, amelyben a szuperhatalmak érdekei ütköztek.');
  link('korea', 'kuba', 'Korea és Kuba a hidegháború két válsága volt, ahol a szembenállás majdnem világháborúvá vált.');
  link('vietnam', 'afganisztan', 'Ahogy az USA Vietnamban, úgy a Szovjetunió Afganisztánban bukott el egy hosszú háborúban.');
  link('vietnam', 'kuba', 'Kubában és Vietnamban is kommunista rendszer jött létre, és mindkettővel szemben az USA lépett fel.');
  link('afganisztan', 'kuba', 'Kubába a Szovjetunió rakétákat telepített, Afganisztánba csapatokat küldött: mindkettő súlyos hidegháborús válságot okozott.');
  link('kennedy', 'hruscsov', 'Kennedy és Hruscsov tárgyalásai vetettek véget a kubai rakétaválságnak, ezután forródrótot létesítettek Washington és Moszkva között.');
  link('kennedy', 'kuba', 'Kennedy 1962-ben tengeri zárlatot rendelt el Kuba körül, hogy kikényszerítse a szovjet rakéták elszállítását.');
  link('hruscsov', 'kuba', 'Hruscsov 1962-ben atomrakétákat telepített Kubába, majd az amerikai nyomásra visszavonta őket.');
  link('mao', 'korea', 'Mao Kínája kínai „önkénteseket” küldött a koreai háborúba Észak-Korea megsegítésére.');
  link('mao', 'vietnam', 'Mao kommunista Kínája fegyverrel és pénzzel támogatta Észak-Vietnamot.');
  link('mao', 'e1949', 'Mao Ce-tung 1949-ben kikiáltotta a Kínai Népköztársaságot.');
  link('gandhi', 'mao', 'Gandhi Indiája 1947-ben, Mao Kínája 1949-ben indult új úton: Ázsia két legnépesebb országa más-más utat választott.');
  link('gandhi', 'vietnam', 'India Gandhi vezetésével erőszakmentesen, Vietnam fegyveres harcban vívta ki függetlenségét a gyarmattartóktól.');
  link('gandhi', 'e1947', 'Gandhi erőszakmentes mozgalmának eredményeként India 1947-ben független lett.');
  link('gandhi', 'e1948', 'Gandhit 1948-ban egy hindu szélsőséges meggyilkolta.');
  link('e1947', 'e1948', '1947-ben India, 1948-ban Burma, Ceylon és Izrael vált ki a brit uralom alól.');
  link('izrael', 'kozel_kelet', 'Izrael megalakulása után a Közel-Kelet a zsidó állam és arab szomszédai háborúinak színtere lett.');
  link('izrael', 'e1948', '1948-ban kikiáltották Izrael Állam függetlenségét.');
  link('izrael', 'ensz', 'Az ENSZ 1947-ben Palesztina felosztásáról döntött, ez alapján jött létre Izrael.');
  link('kozel_kelet', 'e1948', '1948-ban kitört az első arab–izraeli háború a Közel-Keleten.');
  link('kozel_kelet', 'ensz', 'Az ENSZ békefenntartókat küldött a Közel-Keletre, és döntött Palesztina felosztásáról.');
  link('e1948', 'ensz', 'Az ENSZ 1948-ban fogadta el az Emberi Jogok Egyetemes Nyilatkozatát.');

  // Esszéfeladatok: a kulcslapok csak emlékeztetők, nem hivatalos pontozás.
  const essays = [
    { id: 'kezdet', title: 'A hidegháború kialakulása',
      prompt: 'Mutasd be, hogyan alakult ki a II. világháború után a kétpólusú világ és a hidegháború!',
      keys: ['e1945', 'ensz', 'truman', 'e1947', 'hideghaboru', 'ketpolusu', 'vasfuggony', 'nato', 'varsoi'],
      sample: [
        ['e1945', 'ensz', 'truman', 'e1947', 'hideghaboru'],
        ['ketpolusu', 'vasfuggony', 'berlini_fal', 'ndk', 'varsoi'],
        [null, null, 'nszk', 'e1949', 'nato']
      ] },
    { id: 'nemet', title: 'A német kérdés és Berlin',
      prompt: 'Mutasd be Németország kettéosztását és Berlin sorsát a hidegháborúban!',
      keys: ['e1945', 'berlin', 'e1948', 'e1949', 'nszk', 'ndk', 'berlini_fal', 'kitelepites', 'kennedy'],
      sample: [
        ['e1945', 'kitelepites', 'nszk', 'e1949', 'ndk'],
        [null, 'e1948', 'berlin', 'berlini_fal', null],
        [null, null, 'kennedy', 'hruscsov', null]
      ] },
    { id: 'valsagok', title: 'A hidegháború válságai és a harmadik világ',
      prompt: 'Mutasd be a hidegháború helyi háborúit és válságait, valamint a gyarmatok felszabadulását!',
      keys: ['mao', 'korea', 'vietnam', 'afganisztan', 'kuba', 'kennedy', 'hruscsov', 'gandhi', 'izrael'],
      sample: [
        ['gandhi', 'mao', 'korea', 'vietnam', 'afganisztan'],
        ['e1948', 'izrael', 'kozel_kelet', null, 'kuba'],
        [null, null, null, 'kennedy', 'hruscsov']
      ] }
  ];

  // Hosszú nevek elválasztása az asztal kis lapjain.
  const hyphens = { hideghaboru: 'Hideg|háború', szuperhatalom: 'Szuper|hatalom', vasfuggony: 'Vas|függöny', kitelepites: 'Kitele|pítés', afganisztan: 'Afga|nisztán' };
  // Ezek a szavak mondat közben is nagybetűsek maradnak az esszében.
  const proper = /^(Harry|Truman|Hruscsov|Kennedy|Churchill|Vorosilov|Mao|Gandhi|India|Nyugat-|Kelet-|Német|Kore|Kub|Vietnam|Afganisztán|Izrael|Amikor Nagy Imre|Berlin|NATO|ENSZ|SZEB|NSZK|NDK|Ahogy az USA)/;

  // Képek: img/hideghaboru/<lap>.jpg. Mind a Wikimedia Commonsról való, közkincs vagy szabad licencű.
  const images = {
    hideghaboru: { title: 'EUCOM Checkpoint Charlie Standoff 1961', by: 'U.S. European Command', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:EUCOM_Checkpoint_Charlie_Standoff_1961.jpg' },
    truman: { title: 'TRUMAN 58-766-06 (cropped)', by: 'Harry S. Truman Library', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:TRUMAN_58-766-06_(cropped).jpg' },
    hruscsov: { title: '1956 Press Photo Communist Party Secretary Nikita S. Khrushchev in Moscow (cropped)', by: 'TASZSZ', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:1956_Press_Photo_Communist_Party_Secretary_Nikita_S._Khrushchev_in_Moscow_(cropped).jpg' },
    kennedy: { title: 'John F. Kennedy, White House color photo portrait', by: 'Cecil W. Stoughton', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:John_F._Kennedy,_White_House_color_photo_portrait.jpg' },
    vorosilov: { title: 'K.E. Voroshilov TASS Portrait Trim Edit (cropped)', by: 'G. Weil (TASZSZ)', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:K.E._Voroshilov_TASS_Portrait_Trim_Edit_(cropped).jpg' },
    gandhi: { title: 'Mahatma-Gandhi, studio, 1931', by: 'Elliott & Fry', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Mahatma-Gandhi,_studio,_1931.jpg' },
    mao: { title: 'Mao Zedong 1950 Portrait (3x4 cropped)(2)', by: 'Chen Zhengqing', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Mao_Zedong_1950_Portrait_(3x4_cropped)(2).jpg' },
    ketpolusu: { title: 'NATO vs. Warsaw Pact (1949-1990)', by: 'Discombobulates', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:NATO_vs._Warsaw_Pact_(1949-1990).svg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0' },
    szuperhatalom: { title: 'Reagan and Gorbachev hold discussions', by: 'a Fehér Ház fotósa', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:President_Ronald_Reagan_and_Soviet_General_Secretary_Gorbachev_at_The_First_Summit_in_Geneva_Switzerland_-_DPLA_-_b534f3d00bb05c3cc293789b180d2116.jpg' },
    ensz: { title: 'United Nations Headquarters in New York City, view from Roosevelt Island', by: 'Neptuul', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:United_Nations_Headquarters_in_New_York_City,_view_from_Roosevelt_Island.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0' },
    nato: { title: 'Flag of NATO', by: 'NATO', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Flag_of_NATO.svg' },
    varsoi: { title: 'Warsaw Pact Logo', by: 'Fenn-O-maniC', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Warsaw_Pact_Logo.svg' },
    vasfuggony: { title: 'Vasfüggönybontó fortepan 40703', by: 'Fortepan / Urbán Tamás', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Vasf%C3%BCgg%C3%B6nybont%C3%B3_fortepan_40703.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0' },
    berlini_fal: { title: 'Berlin Wall Reinforced 306-bn-104-1 (cropped)', by: 'United States Information Service', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Berlin_Wall_Reinforced_306-bn-104-1_(cropped).jpg' },
    kitelepites: { title: 'A kitelepített németekre elékezve', by: 'Engusz', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:A_kitelep%C3%ADtett_n%C3%A9metekre_el%C3%A9kezve.JPG', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0' },
    e1945: { title: 'Yalta Conference (Churchill, Roosevelt, Stalin) (B&W)', by: 'az amerikai hadsereg fotósa', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Yalta_Conference_(Churchill,_Roosevelt,_Stalin)_(B%26W).jpg' },
    e1947: { title: 'Marshall Plan poster', by: 'E. Spreckmeester', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Marshall_Plan_poster.JPG' },
    e1948: { title: 'C-54 landing at Tempelhof', by: 'Henry Ries / USAF', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:C-54_landing_at_Tempelhof.jpg' },
    e1949: { title: 'NATOTreatyCopyAuthenticationPage', by: 'Daniel Bright', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:NATOTreatyCopyAuthenticationPage.jpg' },
    e1955: { title: 'Bundesarchiv Bild 183-30562-0001, Warschauer Konferenz, Grotewohl unterzeichnet', by: 'Bundesarchiv, Bild 183-30562-0001, ismeretlen szerző', license: 'CC BY-SA 3.0 DE', url: 'https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-30562-0001,_Warschauer_Konferenz,_Grotewohl_unterzeichnet.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/de' },
    korea: { title: 'Chosin', by: 'Peter McDonald (USMC)', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Chosin.jpg' },
    vietnam: { title: 'U.S. Army UH-1H Hueys insert ARVN troops at Khâm Đức, Vietnam, 12 July 1970 (79431435)', by: 'U.S. Air Force', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:U.S._Army_UH-1H_Hueys_insert_ARVN_troops_at_Kh%C3%A2m_%C4%90%E1%BB%A9c,_Vietnam,_12_July_1970_(79431435).jpg' },
    afganisztan: { title: 'Mortar attack on Shigal Tarna garrison, Kunar Province, 87', by: 'erwinlux', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Mortar_attack_on_Shigal_Tarna_garrison,_Kunar_Province,_87.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0' },
    kuba: { title: 'Fidel Castro and his men in the Sierra Maestra', by: 'ismeretlen szerző', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Fidel_Castro_and_his_men_in_the_Sierra_Maestra.jpg' },
    berlin: { title: 'Berlin Blockade-map', by: 'Complex01, Historicair', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Berlin_Blockade-map.svg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0' },
    nszk: { title: 'Adenauer Bouserath3', by: 'Peter Bouserath / KAS-ACDP', license: 'CC BY-SA 3.0 DE', url: 'https://commons.wikimedia.org/wiki/File:Adenauer_Bouserath3.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/de' },
    ndk: { title: 'Flag of the German Democratic Republic', by: 'Fritz Behrendt', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Flag_of_the_German_Democratic_Republic.svg' },
    kozel_kelet: { title: 'Middle East (orthographic projection)', by: 'TownDown', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Middle_East_(orthographic_projection).svg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0' },
    izrael: { title: 'Declaration of State of Israel 1948', by: 'Rudi Weissenstein', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Declaration_of_State_of_Israel_1948.jpg' }
  };

  const deck = { id: 'hideghaboru', title: 'A hidegháború', main: 'hideghaboru', threads, connectors, cards, effects, links: L, essays, hyphens, proper, images };
  if (typeof module === 'object' && module.exports) module.exports = deck;
  else (root.DECKS = root.DECKS || {})[deck.id] = deck;
})(typeof window !== 'undefined' ? window : globalThis);
