/*
 * Pakli: Magyarország a XXI. században (forrás: docs/kapcsolatok.xlsx)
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
    E: { name: 'Az Európai Unió', letter: 'E', color: '#1f63c4' },
    M: { name: 'Magyar politika', letter: 'M', color: '#b3142c' },
    P: { name: 'Parlament és Tanács', letter: 'P', color: '#6f3fc4' },
    B: { name: 'Az Európai Bizottság', letter: 'B', color: '#e4631c' },
    I: { name: 'Integráció', letter: 'I', color: '#2b8a3e' },
    U: { name: 'Az unió intézményei', letter: 'U', color: '#d79a00' }
  };

  const connectors = {
    M1: { thread: 'M', slot: 0, name: 'Az Alaptörvény és a demokrácia' },
    E1: { thread: 'E', slot: 0, name: 'A gazdasági és pénzügyi unió' },
    E2: { thread: 'E', slot: 1, star: true, name: 'Az Európai Unió és ami hozzá tartozik' },
    M2: { thread: 'M', slot: -1, star: true, name: 'Gyurcsány Ferenc és ami hozzá tartozik' },
    P1: { thread: 'P', slot: 1, star: true, name: 'Az Európai Parlament és ami hozzá tartozik' },
    I: { thread: 'I', slot: -2, star: true, name: 'Az integráció és ami hozzá tartozik' },
    P2: { thread: 'P', slot: -2, star: true, name: 'Az Európai Tanács és ami hozzá tartozik' },
    B: { thread: 'B', slot: 2, star: true, name: 'Az Európai Bizottság és ami hozzá tartozik' },
    M3: { thread: 'M', slot: -2, star: true, name: 'Az 1999-es NATO-csatlakozás' },
    E3: { thread: 'E', slot: 2, star: true, name: 'A 2004-es csatlakozás' },
    U: { thread: 'U', corner: true, name: 'Az unió intézményei' }
  };
  const token = t => {
    const [, id, sign, mark] = /^(\w+)([+-]?)(?::([+3]))?$/.exec(t);
    return { id, ...connectors[id], sign: sign === '-' ? -1 : 1, mark };
  };
  const card = (id, name, type, cat, value, tokens, effect, def, detail, more) =>
    ({ id, name, type, cat, value, tokens: tokens.split(' ').map(token), effect, def, detail, ...more });

  const cards = [
    // --- személyek ---
    card('medgyessy', 'Medgyessy Péter', 'személy', 'magyar politika', 3, 'E2- M2- P2- E3-:3', 'szaznapos',
      'Medgyessy Péter 2002 és 2004 között volt Magyarország miniszterelnöke.',
      'Medgyessy Péter az MSZP–SZDSZ-kormány élén „jóléti rendszerváltást” hirdetett, és jelentősen emelte a közszférában dolgozók bérét.'),
    card('gyurcsany', 'Gyurcsány Ferenc', 'személy', 'magyar politika', 2, 'M2+ P2- E3-', 'oszod',
      'Gyurcsány Ferenc 2004 és 2009 között volt Magyarország miniszterelnöke.',
      'Gyurcsány Ferenc 2006-ban kiszivárgott őszödi beszéde után tüntetések kezdődtek, a 2008-as gazdasági válságban pedig az ország IMF-hitelre szorult.'),
    // --- fogalmak ---
    card('eu', 'Európai Unió', 'fogalom', 'európai integráció', 0, 'E2+:3 P1- P2- E3-:3', 'kozossegi_jog',
      'Az Európai Unió európai államok gazdasági és politikai közössége, amelyet az 1992-es maastrichti szerződés hozott létre.',
      'Az unió alapja a közös piac: az áruk, a szolgáltatások, a tőke és a személyek szabad mozgása.'),
    card('demokracia', 'Közvetett és közvetlen demokrácia', 'fogalom', 'magyar politika', 2, 'M1:+ M2- P1- M3- E3-', 'nepszavazas',
      'A közvetett demokráciában a nép választott képviselői útján, a közvetlen demokráciában maga dönt, például népszavazáson.',
      'Magyarországon az Országgyűlés a közvetett demokrácia, a népszavazás a közvetlen demokrácia legfontosabb eszköze.'),
    card('integracio', 'Integráció', 'fogalom', 'európai integráció', 2, 'E1 E2- I+:+ M3-', 'kozeledes',
      'Az integráció államok gazdasági és politikai egységesülése.',
      'Az európai integráció a II. világháború után kezdődött, hogy a közös gazdasági érdekek megakadályozzák az újabb háborút.'),
    card('euro', 'Euró', 'fogalom', 'európai integráció', 3, 'E1:3 E2- E3-', 'kozos_penz',
      'Az euró az Európai Unió gazdasági és pénzügyi uniójának közös pénze.',
      'Az euró 1999 óta számlapénz, 2002 óta készpénz is; Magyarország még nem vezette be.'),
    card('schengen', 'Schengeni egyezmény', 'fogalom', 'európai integráció', 3, 'M2- I- E3-', 'szabad_mozgas',
      'A schengeni egyezmény megszüntette a személyellenőrzést a részt vevő államok közös határain.',
      'A schengeni övezet külső határait a tagállamok közösen őrzik; Magyarország 2007 óta tagja.'),
    card('europai_tanacs', 'Európai Tanács', 'fogalom', 'uniós intézmények', 1, 'E2- M2- P2+:+ U', 'csucs',
      'Az Európai Tanács a tagállamok állam- és kormányfőinek testülete, ez szabja meg az unió irányát.',
      'Az Európai Tanácsnak állandó elnöke van, üléseit csúcstalálkozónak is nevezik.'),
    card('eu_tanacsa', 'Európai Unió Tanácsa', 'fogalom', 'uniós intézmények', 3, 'P1-:3 P2-:3 B- U', 'soros',
      'Az Európai Unió Tanácsa a tagállamok szakminisztereinek testülete, a Parlamenttel együtt alkotja az uniós jogot.',
      'Az elnökséget a tagállamok félévente váltva töltik be; Magyarország 2011-ben és 2024-ben elnökölt.'),
    card('parlament', 'Európai Parlament', 'fogalom', 'uniós intézmények', 1, 'P1+:+ E3- U', 'valasztas',
      'Az Európai Parlament az unió polgárai által közvetlenül választott képviseleti testület.',
      'Az Európai Parlamentet 1979 óta ötévente választják; Strasbourgban és Brüsszelben ülésezik.'),
    card('bizottsag', 'Európai Bizottság', 'fogalom', 'uniós intézmények', 1, 'E2- B+:3 U', 'eljaras',
      'Az Európai Bizottság az unió végrehajtó testülete, ez kezdeményezi az uniós jogszabályokat.',
      'Minden tagállam egy biztost ad, és a Bizottság ellenőrzi, betartják-e a tagállamok az uniós jogot.'),
    // --- évszámok ---
    card('e1957', '1957', 'évszám', 'európai integráció', 3, 'E2- I-:3 B-', 'romai',
      '1957-ben írták alá a római szerződést, amely létrehozta az Európai Gazdasági Közösséget.',
      'A római szerződést hat állam írta alá: Franciaország, az NSZK, Olaszország, Belgium, Hollandia és Luxemburg.'),
    card('e1992', '1992', 'évszám', 'európai integráció', 3, 'E1:+ E2-:+', 'pillerek',
      '1992-ben írták alá a maastrichti szerződést, amely létrehozta az Európai Uniót.',
      'A maastrichti szerződés 1993-ban lépett hatályba, és elindította a közös pénz bevezetését.'),
    card('e1999', '1999', 'évszám', 'magyar politika', 3, 'I- M3+', 'kollektiv',
      '1999-ben Magyarország Csehországgal és Lengyelországgal együtt a NATO tagja lett.',
      'A NATO-csatlakozást az 1997-es népszavazáson a szavazók nagy többsége támogatta.'),
    card('e2004', '2004', 'évszám', 'európai integráció', 1, 'M2- P1- E3+:+', 'csatlakozas',
      '2004. május 1-jén Magyarország kilenc másik országgal együtt az Európai Unió tagja lett.',
      'A csatlakozásról a 2003-as népszavazáson döntöttek a választók.'),
    card('e2012', '2012', 'évszám', 'magyar politika', 3, 'M1:3 E2- B-', 'alaptorveny',
      '2012. január 1-jén lépett hatályba Magyarország Alaptörvénye.',
      'Az Alaptörvényt 2011-ben fogadta el az Országgyűlés, és az 1949-es alkotmány helyébe lépett.'),
    // --- helyszínek ---
    card('brusszel', 'Brüsszel', 'helyszín', 'uniós intézmények', 2, 'E2-:+ B-:+ M3- U', 'szekhely',
      'Brüsszel Belgium fővárosa, az Európai Unió legfontosabb intézményeinek székhelye.',
      'Brüsszelben működik a NATO központja is.')
  ];

  // A lapok különleges képességei. Csak akkor lépnek életbe, ha a lap egy kint lévő laphoz kapcsolódik.
  const effects = {
    szaznapos: { name: 'Száznapos program', text: 'Húzz, és azonnal játssz ki még egy lapot. A következő körödben nem húzol.',
      kind: 'extra', nodraw: true },
    oszod: { name: 'Őszödi beszéd', text: 'Nézd meg egy ellenfél lapját, és ha akarod, cseréld el a tiéddel.',
      kind: 'lookswap' },
    kozossegi_jog: { name: 'Közösségi jog', text: '+2 pont minden érintett uniós intézmény lapért.',
      bonus: [{ n: 2, of: ['uniós intézmények'], where: 'touch' }] },
    nepszavazas: { name: 'Népszavazás', text: 'Mindenki felfedi a lapját. Akié a legkisebb értékű, kiesik; ha ez az Európai Unió, csak kimarad. Holtversenynél senki.',
      kind: 'lowest', spare: ['eu'] },
    kozeledes: { name: 'Közeledés', text: 'Tegyél e lap mellé egy kint lévő lapot, ha illik ide. Újra megkapod érte az összes pontot.',
      kind: 'move' },
    kozos_penz: { name: 'Közös pénz', text: 'Kétszer számít az érintett európai integráció lapok értéke.',
      bonus: [{ double: ['európai integráció'] }] },
    szabad_mozgas: { name: 'Szabad mozgás', text: 'Kicseréled a kezedben maradt lapot a célpont lapjával.',
      kind: 'swap' },
    csucs: { name: 'Csúcstalálkozó', text: 'Használd újra egy érintett lap képességét.',
      kind: 'reuse', of: '*' },
    soros: { name: 'Soros elnökség', text: 'Mindenki átadja a lapját a következő játékosnak.',
      kind: 'pass' },
    valasztas: { name: 'Választás', text: 'A legtöbb pontot szerző ellenfeled kimarad a következő köréből.',
      kind: 'skip', leader: true },
    eljaras: { name: 'Kötelezettségszegési eljárás', text: 'Párbaj 2-es erővel. Ha a célpont lapja magyar politika, 3-assal.',
      kind: 'duel', power: 2, vs: { n: 1, of: ['magyar politika'] } },
    romai: { name: 'Római szerződés', text: '+1 pont minden érintett európai integráció és uniós intézmény lapért.',
      bonus: [{ n: 1, of: ['európai integráció', 'uniós intézmények'], where: 'touch' }] },
    pillerek: { name: 'Három pillér', text: 'Nézd meg a pakli felső 3 lapját. Egyet tegyél félre, a többit tedd vissza bármilyen sorrendben.',
      kind: 'top', keep: true },
    kollektiv: { name: 'Kollektív védelem', text: 'Pajzs: kivédi a következő ellened irányuló hatást, és a támadó kimarad egy körből.',
      kind: 'shield', counter: true },
    csatlakozas: { name: 'Csatlakozás', text: 'Tegyél félre egy lapot a dobópakliból.',
      kind: 'salvage' },
    alaptorveny: { name: 'Alaptörvény', text: 'A következő köröd kezdetéig semmilyen hatás nem érhet.',
      kind: 'immune' },
    szekhely: { name: 'Székhely', text: 'Tegyél át egy kint lévő lapot, vagy cserélj meg kettőt. Csak új kiemelt pár és teljes négyes ér pontot.',
      kind: 'shift' }
  };

  const L = {};
  const link = (a, b, s) => { L[[a, b].sort().join('|')] = s; };
  link('eu', 'integracio', 'Az Európai Unió az európai integráció eddigi legszorosabb formája.');
  link('eu', 'euro', 'Az Európai Unió közös pénze az euró, de nem minden tagállam vezette be.');
  link('eu', 'europai_tanacs', 'Az Európai Unió irányát az Európai Tanács, a tagállamok állam- és kormányfőinek testülete szabja meg.');
  link('eu', 'parlament', 'Az Európai Unió polgárai 1979 óta közvetlenül választják az Európai Parlamentet.');
  link('eu', 'bizottsag', 'Az Európai Unió végrehajtó testülete az Európai Bizottság.');
  link('eu', 'brusszel', 'Az Európai Unió legfontosabb intézményei Brüsszelben működnek.');
  link('eu', 'e1957', 'Az Európai Unió elődjét, az Európai Gazdasági Közösséget az 1957-es római szerződés hozta létre.');
  link('eu', 'e1992', 'Az Európai Uniót az 1992-es maastrichti szerződés hozta létre.');
  link('eu', 'e2004', 'Magyarország 2004. május 1-jén lett az Európai Unió tagja.');
  link('eu', 'e2012', 'A 2012-ben hatályba lépett Alaptörvény rögzíti, hogy Magyarország részt vesz az Európai Unióban.');
  link('eu', 'medgyessy', 'Medgyessy Péter kormánya idején csatlakozott Magyarország az Európai Unióhoz.');
  link('europai_tanacs', 'eu_tanacsa', 'Az Európai Tanácsban az állam- és kormányfők, az Európai Unió Tanácsában a szakminiszterek ülnek: a kettőt könnyű összekeverni.');
  link('europai_tanacs', 'parlament', 'Az Európai Tanács elnöke minden ülés után beszámol az Európai Parlamentnek.');
  link('europai_tanacs', 'bizottsag', 'Az Európai Bizottság elnökét az Európai Tanács javasolja, és a Parlament választja meg.');
  link('europai_tanacs', 'brusszel', 'Az Európai Tanács csúcstalálkozóit Brüsszelben tartják.');
  link('eu_tanacsa', 'parlament', 'Az uniós jogszabályokat az Európai Parlament és az Európai Unió Tanácsa együtt fogadja el.');
  link('eu_tanacsa', 'bizottsag', 'Az Európai Bizottság javaslatairól az Európai Unió Tanácsa (a Parlamenttel együtt) dönt.');
  link('eu_tanacsa', 'brusszel', 'Az Európai Unió Tanácsa többnyire Brüsszelben ülésezik.');
  link('parlament', 'bizottsag', 'Az Európai Parlament választja meg az Európai Bizottságot, és bizalmatlansági indítvánnyal le is mondathatja.');
  link('parlament', 'brusszel', 'Az Európai Parlament Strasbourgban és Brüsszelben ülésezik.');
  link('bizottsag', 'brusszel', 'Az Európai Bizottság székhelye Brüsszel.');
  link('integracio', 'euro', 'A közös pénz, az euró a gazdasági integráció legmagasabb foka.');
  link('integracio', 'schengen', 'A schengeni egyezmény a belső határok megnyitásával a személyek szabad mozgását hozta az integrációba.');
  link('integracio', 'e1957', 'Az 1957-es római szerződéssel létrejött közös piac az európai gazdasági integráció kiindulópontja.');
  link('integracio', 'e1992', 'Az 1992-es maastrichti szerződés a gazdasági integrációt politikai unióvá bővítette.');
  link('integracio', 'e1999', 'Az 1999-es NATO-tagság Magyarország euroatlanti integrációjának első nagy lépése volt.');
  link('euro', 'e1992', 'Az 1992-es maastrichti szerződés döntött a gazdasági és pénzügyi unióról, vagyis az euró bevezetéséről.');
  link('euro', 'e2004', 'A 2004-ben csatlakozó Magyarország vállalta, hogy később bevezeti az eurót.');
  link('schengen', 'e2004', 'A 2004-ben csatlakozó Magyarország vállalta a schengeni szabályokat, és 2007-ben a schengeni övezet tagja lett.');
  link('schengen', 'gyurcsany', 'Gyurcsány Ferenc kormánya idején, 2007 decemberében lett Magyarország a schengeni övezet tagja.');
  link('demokracia', 'parlament', 'Az Európai Parlament a közvetett demokrácia intézménye: a polgárok által választott képviselők döntenek benne.');
  link('demokracia', 'e1999', 'Az 1999-es NATO-csatlakozást az 1997-es népszavazás, a közvetlen demokrácia eszköze hagyta jóvá.');
  link('demokracia', 'e2004', 'A 2004-es EU-csatlakozásról a 2003-as népszavazáson döntöttek a választók.');
  link('demokracia', 'e2012', 'A 2012-ben hatályba lépett Alaptörvény szerint a nép a hatalmát választott képviselői útján, kivételesen közvetlenül gyakorolja.');
  link('demokracia', 'gyurcsany', 'Gyurcsány Ferenc kormánya idején, 2008-ban népszavazás törölte el a vizitdíjat és a tandíjat.');
  link('medgyessy', 'e2004', 'Medgyessy Péter miniszterelnöksége alatt, 2004-ben lépett be Magyarország az Európai Unióba.');
  link('medgyessy', 'gyurcsany', 'Medgyessy Péter 2004-es lemondása után Gyurcsány Ferenc lett a miniszterelnök.');
  link('medgyessy', 'europai_tanacs', 'Medgyessy Péter 2003-ban Athénban, az Európai Tanács ülésén írta alá a csatlakozási szerződést.');
  link('gyurcsany', 'europai_tanacs', 'Miniszterelnökként Gyurcsány Ferenc is tagja volt az Európai Tanácsnak.');
  link('gyurcsany', 'e2004', '2004-ben, Medgyessy Péter lemondása után Gyurcsány Ferenc lett a miniszterelnök.');
  link('parlament', 'e2004', 'Magyarországon 2004-ben választottak először képviselőket az Európai Parlamentbe.');
  link('bizottsag', 'e1957', 'Az Európai Bizottság elődjét az 1957-es római szerződés hozta létre.');
  link('bizottsag', 'e2012', '2012-ben az Európai Bizottság kötelezettségszegési eljárást indított az Alaptörvényhez kapcsolódó törvények miatt.');
  link('e1999', 'brusszel', 'Az 1999-ben NATO-taggá vált Magyarország a szövetség brüsszeli központjában is képviselteti magát.');

  // Esszéfeladatok: a kulcslapok csak emlékeztetők, nem hivatalos pontozás.
  const essays = [
    { id: 'integracio', title: 'Az európai integráció',
      prompt: 'Mutasd be az európai integráció útját a római szerződéstől Magyarország csatlakozásáig!',
      keys: ['e1957', 'integracio', 'euro', 'e1992', 'eu', 'schengen', 'e2004', 'brusszel'],
      sample: [
        ['e1957', 'integracio', 'euro', 'e1992', 'eu'],
        [null, 'schengen', 'e2004', 'parlament', 'brusszel']
      ] },
    { id: 'magyar', title: 'Magyarország a NATO-ban és az Európai Unióban',
      prompt: 'Mutasd be Magyarország útját a NATO-tól az Európai Unióig és a XXI. század magyar politikáját!',
      keys: ['e1999', 'demokracia', 'e2004', 'medgyessy', 'gyurcsany', 'e2012', 'eu'],
      sample: [
        ['e1999', 'demokracia', 'e2004', 'medgyessy', 'gyurcsany'],
        [null, 'e2012', 'eu', 'europai_tanacs', null]
      ] },
    { id: 'intezmenyek', title: 'Az Európai Unió intézményei',
      prompt: 'Mutasd be az Európai Unió intézményeit és működésüket!',
      keys: ['europai_tanacs', 'eu_tanacsa', 'parlament', 'bizottsag', 'brusszel', 'demokracia', 'eu'],
      sample: [
        ['europai_tanacs', 'eu_tanacsa', 'parlament', 'bizottsag', 'brusszel'],
        ['medgyessy', null, 'demokracia', 'e2012', 'eu']
      ] }
  ];

  // Hosszú nevek elválasztása az asztal kis lapjain.
  const hyphens = { demokracia: 'Közvetett és közvetlen demo|krácia', integracio: 'Integ|ráció' };
  // Ezek a szavak mondat közben is nagybetűsek maradnak az esszében.
  const proper = /^(Európai|Medgyessy|Gyurcsány|Magyarország|Brüsszel|NATO|Alaptörvény)/;

  // Képek: img/xxiszazad/<lap>.jpg. Mind a Wikimedia Commonsról való, közkincs vagy szabad licencű.
  const images = {

  };

  const deck = { id: 'xxiszazad', title: 'Magyarország a XXI. században', main: 'eu', threads, connectors, cards, effects, links: L, essays, hyphens, proper, images };
  if (typeof module === 'object' && module.exports) module.exports = deck;
  else (root.DECKS = root.DECKS || {})[deck.id] = deck;
})(typeof window !== 'undefined' ? window : globalThis);
