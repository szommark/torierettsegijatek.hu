/*
 * Pakli: Az Anjouk és Luxemburgi Zsigmond (forrás: docs/kapcsolatok.xlsx)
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
    K: { name: 'I. Károly kora', letter: 'K', color: '#1f63c4' },
    L: { name: 'Nagy Lajos kora', letter: 'L', color: '#2b8a3e' },
    Z: { name: 'Zsigmond kora', letter: 'Z', color: '#b3142c' },
    S: { name: 'Szent Korona', letter: 'S', color: '#6f3fc4' },
    G: { name: 'Gazdaság', letter: 'G', color: '#e4631c' },
    B: { name: 'Bandérium', letter: 'B', color: '#d6418f' },
    T: { name: 'Társadalom és gazdaság', letter: 'T', color: '#d79a00' }
  };

  const connectors = {
    L1: { thread: 'L', slot: -1, name: 'Nagy Lajos udvara' },
    G1: { thread: 'G', slot: -1, name: 'A király bevételei' },
    K1: { thread: 'K', slot: 0, name: 'A visegrádi királytalálkozó' },
    L2: { thread: 'L', slot: 0, name: 'Az 1351-es törvények' },
    Z1: { thread: 'Z', slot: 0, name: 'Az oszmán veszély' },
    G2: { thread: 'G', slot: 0, name: 'A nemesfémek' },
    S1: { thread: 'S', slot: 0, name: 'Küzdelem a trónért' },
    L3: { thread: 'L', slot: 1, name: 'Két ország, egy király' },
    G3: { thread: 'G', slot: 1, name: 'A jobbágyok terhei' },
    S2: { thread: 'S', slot: -1, star: true, name: 'Szent Korona-tan és ami hozzá tartozik' },
    B: { thread: 'B', slot: 1, star: true, name: 'Bandérium és ami hozzá tartozik' },
    K2: { thread: 'K', slot: 2, star: true, name: 'I. Károly és ami hozzá tartozik' },
    Z2: { thread: 'Z', slot: -2, star: true, name: 'Zsigmond és ami hozzá tartozik' },
    T: { thread: 'T', corner: true, name: 'Társadalom és gazdaság' }
  };
  const token = t => {
    const [, id, sign, mark] = /^(\w+)([+-]?)(?::([+3]))?$/.exec(t);
    return { id, ...connectors[id], sign: sign === '-' ? -1 : 1, mark };
  };
  const card = (id, name, type, cat, value, tokens, effect, def, detail, more) =>
    ({ id, name, type, cat, value, tokens: tokens.split(' ').map(token), effect, def, detail, ...more });

  const cards = [
    // --- személyek ---
    card('karoly', 'I. (Anjou) Károly', 'személy', 'politika', 0, 'K1 B- K2+:+', 'reformok',
      'I. Károly az Anjou-ház első magyar királya volt, 1308 és 1342 között uralkodott.',
      'I. Károly legyőzte a tartományurakat, majd új, hozzá hű bárói réteget emelt fel.', { tags: ['király'] }),
    card('lajos', 'I. (Nagy) Lajos', 'személy', 'politika', 1, 'L1:+ L2:3 L3:+ K2- Z2-', 'hadjaratok',
      'I. (Nagy) Lajos 1342 és 1382 között volt magyar király.',
      'I. Lajos több hadjáratot vezetett Nápoly és a Balkán felé.', { tags: ['király'] }),
    card('zsigmond', 'Luxemburgi Zsigmond', 'személy', 'politika', 1, 'Z1:3 S2- Z2+:3', 'vegvarrendszer',
      'Luxemburgi Zsigmond 1387 és 1437 között uralkodott Magyarországon.',
      'Zsigmond 1433-ban német-római császár is lett.', { tags: ['király'] }),
    // --- fogalmak ---
    card('nemesseg', 'Fő- és köznemesség', 'fogalom', 'társadalom', 1, 'L2 S2- B-:3 K2- T', null,
      'A fő- és köznemesség a földbirtokos nemesi rend két rétege volt.',
      'A főnemesek nagybirtokokkal és országos tisztségekkel rendelkeztek, a köznemesek kisebb birtokon éltek.', { tags: ['nemesség'] }),
    card('szabad_kiralyi', 'Szabad királyi város', 'fogalom', 'társadalom', 3, 'Z2-:+ T', null,
      'A szabad királyi város közvetlenül a királynak adózó, önkormányzattal rendelkező város volt.',
      'A szabad királyi városok falakkal, saját bírósággal és vásártartási joggal rendelkeztek.', { tags: ['település'] }),
    card('banyavaros', 'Bányaváros', 'fogalom', 'társadalom', 2, 'G2:+ K2- T', null,
      'A bányaváros a nemesfémbányászatból élő, kiváltságos település volt.',
      'A felvidéki bányavárosok közül Körmöcbánya aranyáról, Selmecbánya ezüstjéről volt híres.', { tags: ['település'] }),
    card('mezovaros', 'Mezőváros', 'fogalom', 'társadalom', 3, 'G3 T', null,
      'A mezőváros földesúri fennhatóság alatt álló, vásártartási joggal rendelkező település volt.',
      'A mezővárosok lakói jogilag jobbágyok voltak, de több önállóságot élveztek, mint a falvak lakói.', { tags: ['település'] }),
    card('perszonalunio', 'Perszonálunió', 'fogalom', 'politika', 3, 'L3:3 Z2-', 'kozoskiraly',
      'A perszonálunió olyan kapcsolat, amelyben két államnak közös az uralkodója, de külön a kormányzata.',
      'A perszonálunióban az országok megtartják saját törvényeiket és intézményeiket.'),
    card('nemesi_jogok', 'Sarkalatos nemesi jogok', 'fogalom', 'politika', 2, 'L2:3 S2-', 'kivaltsag',
      'A sarkalatos nemesi jogok a nemesség legfontosabb kiváltságai voltak.',
      'A nemeseket törvényes ítélet nélkül nem lehetett letartóztatni, és nem fizettek adót.', { tags: ['nemesi jogok'] }),
    card('szent_korona', 'Szent Korona', 'fogalom', 'politika', 2, 'S1 S2-:+ K2- Z2-', 'koronazas',
      'A Szent Korona a magyar királyok koronázási ékszere és az államiság jelképe.',
      'A törvényes koronázást a Szent Koronával, Székesfehérváron, az esztergomi érseknek kellett elvégeznie.', { tags: ['korona'] }),
    card('korona_tan', 'Szent Korona-tan', 'fogalom', 'politika', 3, 'S2+:3 Z2-', 'korona_neveben',
      'A Szent Korona-tan szerint az államhatalom forrása nem a király személye, hanem a korona.',
      'A Szent Korona-tan a hatalom megosztását fejezte ki a király és a rendek között.', { tags: ['korona'] }),
    card('banderium', 'Bandérium', 'fogalom', 'hadi', 3, 'Z1 B+:+ K2-', 'zaszlo',
      'A bandérium a főurak saját zászlaja alatt harcoló, általuk kiállított katonai egység volt.',
      'A bandériumokat a főurak a királytól kapott tisztségek jövedelméből is fenntarthatták.', { tags: ['bandérium'] }),
    card('vegvar', 'Végvár', 'fogalom', 'hadi', 3, 'Z1 Z2-:+', 'vedvonal',
      'A végvár az ország határát védő erődítmény volt.',
      'A déli végvárrendszer legfontosabb pontja Nándorfehérvár volt.'),
    card('kepes_kronika', 'Képes Krónika', 'fogalom', 'kultúra', 3, 'L1:3 K2-', 'kronikas',
      'A Képes Krónika XIV. századi, miniatúrákkal díszített magyar történeti mű.',
      'A Képes Krónika festett képei a korabeli viseletet és fegyverzetet is megmutatják.'),
    card('aranyforint', 'Aranyforint', 'fogalom', 'gazdaság', 1, 'G1 G2 K2-:3 T', null,
      'Az aranyforint firenzei mintára vert, értékálló magyar aranypénz volt.',
      'Az aranyforint verése 1325 körül kezdődött, és egész Európában elfogadták.'),
    card('regale', 'Regálé', 'fogalom', 'gazdaság', 1, 'G1 G2:3 K2- T', 'kiralyi_jovedelem',
      'A regálé a királynak felségjogon járó jövedelem volt.',
      'A regálék közé tartozott a pénzverés, a nemesfémbányászat, a só és a harmincadvám jövedelme.'),
    card('kapuado', 'Kapuadó', 'fogalom', 'gazdaság', 2, 'G1 G3 K2-:3 T', null,
      'A kapuadó az első állandó, egyenes állami adó volt Magyarországon.',
      'A kapuadót jobbágykapunként kellett fizetni, összege évi 18 dénár volt.'),
    card('kilenced', 'Kilenced', 'fogalom', 'gazdaság', 2, 'L2:3 G3 T', null,
      'A kilenced a jobbágy terményadója volt, amelyet a földesúrnak fizetett.',
      'A kilenced a termés második tizedét jelentette, az egyházi tized után szedték be.'),
    // --- évszámok ---
    card('e1396', '1396', 'évszám', 'hadi', 3, 'Z1:3 B-', 'keresztes',
      '1396-ban keresztes hadjárat indult az oszmánok ellen.',
      'Az 1396-os hadjáratban francia, burgundi és német lovagok is részt vettek.'),
    card('e1301', '1301', 'évszám', 'politika', 3, 'S1:+ K2-', 'tronharcok',
      '1301-ben III. András halálával férfiágon kihalt az Árpád-ház.',
      '1301 után a tartományurak a saját területükön szinte királyként uralkodtak.'),
    card('e1308', '1308', 'évszám', 'politika', 3, 'S1:3 K2-:3', 'kiralyvalasztas',
      '1308-ban a rákosi országgyűlés új királyt választott.',
      'Az 1308-as választással lezárult a trónkövetelők hosszú küzdelme.'),
    card('e1335', '1335', 'évszám', 'politika', 3, 'K1:+', 'kereskedelem',
      '1335-ben három közép-európai király egyeztetett egymással.',
      '1335-ben új, Bécset elkerülő kereskedelmi útvonalról is megállapodtak.'),
    card('e1351', '1351', 'évszám', 'politika', 3, 'L2:+', 'torvenyek',
      '1351-ben az országgyűlés a nemesség és a jobbágyság helyzetét is érintő törvényeket fogadott el.',
      'Az 1351-ben bevezetett ősiség szerint a nemesi birtok nem volt eladható, a nemzetségen belül öröklődött.'),
    // --- helyszínek ---
    card('visegrad', 'Visegrád', 'helyszín', 'kultúra', 2, 'L1 K1:3', 'kereskedelem',
      'Visegrád Duna menti királyi székhely és vár volt.',
      'Visegrádon a fellegvár alatt díszes királyi palota épült.', { tags: ['magyar hely'] }),
    card('nikapoly', 'Nikápoly', 'helyszín', 'hadi', 3, 'Z1:+', 'vereseg',
      'Nikápoly az Al-Duna partján, a mai Bulgáriában található.',
      'Nikápolynál a lovagok elhamarkodott rohama vezetett a vereséghez.'),
    card('lengyelorszag', 'Lengyelország', 'helyszín', 'politika', 2, 'K1:3 L3:+', 'szovetseges',
      'Lengyelország Magyarország északi szomszédja és gyakori szövetségese volt.',
      'Lengyelország a XIV. században újra egységes királysággá vált.')
  ];

  // A lapok különleges képességei. Csak akkor lépnek életbe, ha a lap egy kint lévő laphoz kapcsolódik.
  const effects = {
    reformok: { name: 'Gazdasági reformok', text: '+2 pont minden érintett gazdaság lapért.',
      bonus: [{ n: 2, of: ['gazdaság'], where: 'touch' }] },
    hadjaratok: { name: 'Hadjáratok', text: 'Húzz egy véletlen lapot a dobópakliból, az alatta képpel lefelé fekvő lapokat is beleértve, ha van ott lap: az értékét pontként megkapod. Utána tedd vissza: a felfordított lapot keverd vissza a dobópakliba, a lefordítottat képpel lefelé tedd vissza alá.',
      kind: 'fortune' },
    vegvarrendszer: { name: 'Végvárrendszer', text: 'Pajzsot kapsz: a következő ellened irányuló hatás nem érvényesül.',
      kind: 'shield' },
    kozoskiraly: { name: 'Közös uralkodó', text: 'Nézd át a dobópaklit, és tegyél félre belőle egy lapot. Következő körödben a húzott lapot dobd el, a félretett lap a kezedbe kerül.',
      kind: 'salvage', burn: true },
    kivaltsag: { name: 'Nemesi kiváltság', text: 'Pajzsot kapsz: a következő ellened irányuló hatás nem érvényesül.',
      kind: 'shield' },
    koronazas: { name: 'Koronázás', text: '+3 pont minden érintett király lapért.',
      bonus: [{ n: 3, of: ['király'], where: 'touch' }] },
    korona_neveben: { name: 'A korona nevében', text: 'Tegyél félre egy kint lévő királyt, ha az asztal egyben marad. Következő körödben a húzott lapot dobd el, a király a kezedbe kerül.',
      kind: 'take', of: ['király'], aside: true, burn: true },
    zaszlo: { name: 'Zászló alatt', text: 'Párbaj 2-es erővel, +1 minden érintett király és nemesség lapért.',
      kind: 'duel', power: 2, plus: { n: 1, of: ['király', 'nemesség'] } },
    vedvonal: { name: 'Védelmi vonal', text: 'A következő köröd kezdetéig semmilyen hatás nem érhet.',
      kind: 'immune' },
    kronikas: { name: 'Krónikás', text: 'Tegyél félre egy lapot a dobópakliból.',
      kind: 'salvage' },
    kiralyi_jovedelem: { name: 'Királyi jövedelem', text: '+1 pont minden érintett királyért.',
      bonus: [{ n: 1, of: ['király'], where: 'touch' }] },
    keresztes: { name: 'Keresztes hadjárat', text: 'Párbaj 3-as erővel. Ha nem győzöl, te maradsz ki a következő körödből.',
      kind: 'duel', power: 3, risk: true },
    tronharcok: { name: 'Trónharcok', text: 'Mindenki felfedi a lapját. Akié a legkisebb értékű, kiesik; ha ez I. Károly, csak kimarad. Holtversenynél senki.',
      kind: 'lowest', spare: ['karoly'] },
    kiralyvalasztas: { name: 'Királyválasztás', text: 'Nézd meg a pakli felső 3 lapját. Egyet tegyél félre, a többit tedd vissza bármilyen sorrendben.',
      kind: 'top', keep: true },
    kereskedelem: { name: 'Kereskedelem és városok', text: 'Tegyél át egy kint lévő lapot bárhová, ahol illik, vagy cserélj fel két kint lévő lapot. Csak az új kiemelt párok és teljes négyesek érnek pontot.',
      kind: 'shift' },
    torvenyek: { name: 'Ősiség és kilenced', text: 'Tegyél át egy kint lévő lapot bárhová, ahol illik, vagy cserélj fel két kint lévő lapot. Csak az új kiemelt párok és teljes négyesek érnek pontot.',
      kind: 'shift' },
    vereseg: { name: 'Vereség', text: 'Ha a célpont lapja hadi, az a pakli aljára kerül. A célpont újat húz, és kimarad.',
      kind: 'strip', of: ['hadi'] },
    szovetseges: { name: 'Szövetséges', text: 'Tegyél félre egy lapot a dobópakliból.',
      kind: 'salvage' }
  };

  const L = {};
  const link = (a, b, s) => { L[[a, b].sort().join('|')] = s; };
  link('e1301', 'e1308', 'Az Árpád-ház 1301-es kihalása után hét évig trónharcok folytak, 1308-ban választottak végleg királyt.');
  link('e1301', 'szent_korona', '1301 után a trónkövetelők mind a Szent Koronával akarták megkoronáztatni magukat.');
  link('e1301', 'karoly', '1301-ben, az Árpád-ház kihalásakor lépett fel trónigényével I. Károly.');
  link('e1308', 'szent_korona', 'Az 1308-as királyválasztás után is szükség volt a Szent Koronával végzett koronázásra (1310).');
  link('e1308', 'karoly', '1308-ban az országgyűlés királlyá választotta I. Károlyt.');
  link('szent_korona', 'karoly', 'I. Károlyt csak azután ismerték el mindenütt, hogy 1310-ben a Szent Koronával is megkoronázták.');
  link('karoly', 'e1335', '1335-ben I. Károly királytalálkozót hívott össze.');
  link('karoly', 'visegrad', 'I. Károly Visegrádra helyezte át a királyi udvart.');
  link('karoly', 'lengyelorszag', 'I. Károly szövetségben állt Lengyelországgal, felesége lengyel királylány volt.');
  link('e1335', 'visegrad', '1335-ben Visegrádon tartották a királytalálkozót.');
  link('e1335', 'lengyelorszag', 'Az 1335-ös találkozón a magyar és a cseh király mellett Lengyelország uralkodója vett részt.');
  link('visegrad', 'lengyelorszag', 'Visegrádon egyezett meg Lengyelország királya a cseh uralkodóval és I. Károllyal.');
  link('lajos', 'e1351', '1351-ben I. Lajos törvényeket adott ki.');
  link('lajos', 'kilenced', 'I. Lajos tette kötelezővé a kilenced beszedését.');
  link('lajos', 'nemesi_jogok', 'I. Lajos megerősítette az Aranybullát, vagyis a nemesi jogok alapját.');
  link('lajos', 'nemesseg', 'I. Lajos kimondta, hogy a fő- és köznemességet azonos jogok illetik meg.');
  link('e1351', 'kilenced', 'Az 1351-es törvény egységesen előírta a kilencedet.');
  link('e1351', 'nemesi_jogok', 'Az 1351-es törvények megerősítették a nemesi jogokat, és bevezették az ősiséget.');
  link('e1351', 'nemesseg', '1351-ben a törvény a fő- és köznemesség azonos szabadságát rögzítette.');
  link('kilenced', 'nemesi_jogok', 'A kilenced egységes beszedése és a nemesi jogok megerősítése ugyanazokban a törvényekben szerepelt.');
  link('kilenced', 'nemesseg', 'A kilencedet a jobbágyok a fő- és köznemesség tagjainak, a földesuraknak fizették.');
  link('nemesi_jogok', 'nemesseg', 'A sarkalatos nemesi jogok elvileg a fő- és köznemesség minden tagját megillették.');
  link('karoly', 'aranyforint', 'I. Károly értékálló pénzt, aranyforintot veretett.');
  link('karoly', 'regale', 'I. Károly a királyi birtokok helyett főként a regálékra építette a bevételeit.');
  link('karoly', 'banyavaros', 'I. Károly a bányabér egy részének átengedésével ösztönözte a bányanyitást, ez a bányavárosokat is erősítette.');
  link('karoly', 'kapuado', 'I. Károly vezette be a kapuadót.');
  link('aranyforint', 'regale', 'Az aranyforint verése a pénzverési és a nemesfém-regáléhoz kapcsolódott.');
  link('aranyforint', 'banyavaros', 'Az aranyforinthoz a bányavárosok szolgáltatták az aranyat.');
  link('aranyforint', 'kapuado', 'Az aranyforint bevezetésével megszűnt a pénzrontás haszna, ezt pótolta a kapuadó.');
  link('regale', 'banyavaros', 'A bányavárosok nemesfémtermelése után a király regálébevételhez, bányabérhez jutott.');
  link('regale', 'kapuado', 'A kapuadó egy kieső regálébevételt, a kamara hasznát pótolta.');
  link('kapuado', 'kilenced', 'A kapuadót a királynak, a kilencedet a földesúrnak fizették a jobbágyok.');
  link('kapuado', 'mezovaros', 'A mezővárosok lakói is jobbágyok voltak, ezért kapuadót fizettek.');
  link('kilenced', 'mezovaros', 'A mezővárosok a kilenced és más terhek helyett gyakran egy összegben adóztak földesuruknak.');
  link('zsigmond', 'e1396', '1396-ban Luxemburgi Zsigmond keresztes hadjáratot vezetett az oszmánok ellen.');
  link('zsigmond', 'nikapoly', 'Luxemburgi Zsigmond Nikápolynál súlyos vereséget szenvedett az oszmánoktól.');
  link('zsigmond', 'vegvar', 'Luxemburgi Zsigmond építtette ki a déli végvárak vonalát.');
  link('zsigmond', 'banderium', 'Luxemburgi Zsigmond seregében a bandériumok is harcoltak.');
  link('e1396', 'nikapoly', '1396-ban zajlott a nikápolyi csata.');
  link('e1396', 'vegvar', 'Az 1396-os vereség után a védekezés került előtérbe, és megkezdődött a végvárak kiépítése.');
  link('e1396', 'banderium', 'Az 1396-os hadjáratban a nyugati lovagok mellett magyar bandériumok harcoltak.');
  link('nikapoly', 'vegvar', 'A nikápolyi vereség megmutatta, hogy a déli határt végvárakkal kell védeni.');
  link('nikapoly', 'banderium', 'Nikápolynál a bandériumok sem tudták megállítani az oszmán sereget.');
  link('vegvar', 'banderium', 'Az ország védelme a végvárakra és a bandériumokra épült.');
  link('karoly', 'banderium', 'I. Károly hadserege a bandériumokra épült.');
  link('karoly', 'nemesseg', 'I. Károly legyőzte a tartományurakat, és hozzá hű főnemességet emelt fel.');
  link('banderium', 'nemesseg', 'A főnemesek saját zászlajuk alatt, bandériumban vezették katonáikat, köztük sok köznemest.');
  link('lajos', 'lengyelorszag', 'I. Lajos 1370-től Lengyelország királya is volt.');
  link('lajos', 'perszonalunio', 'I. Lajos alatt perszonálunió kapcsolta össze a magyar és a lengyel királyságot.');
  link('lengyelorszag', 'perszonalunio', 'Lengyelország 1370 és 1382 között perszonálunióban állt Magyarországgal.');
  link('lajos', 'zsigmond', 'Luxemburgi Zsigmond I. Lajos lányát, Máriát vette feleségül, így került a magyar trónra.');
  link('zsigmond', 'perszonalunio', 'Luxemburgi Zsigmond magyar, német és cseh király is volt, országait perszonálunió kötötte össze.');
  link('szent_korona', 'korona_tan', 'A Szent Korona-tan szerint a Szent Korona az államot jelképezi, a hatalom tőle ered.');
  link('szent_korona', 'zsigmond', '1401-ben, Luxemburgi Zsigmond fogsága idején a bárók a Szent Korona nevében kormányoztak.');
  link('korona_tan', 'zsigmond', 'Luxemburgi Zsigmond korában jelent meg a Szent Korona-tan alapgondolata: az állam nem azonos a király személyével.');
  link('korona_tan', 'nemesi_jogok', 'A Szent Korona-tant és a sarkalatos nemesi jogokat később Werbőczy foglalta össze.');
  link('korona_tan', 'nemesseg', 'A Szent Korona-tan szerint a király mellett a fő- és köznemesség is a Szent Korona tagja.');
  link('karoly', 'lajos', 'I. Károlyt fia, I. Lajos követte a trónon.');
  link('karoly', 'kepes_kronika', 'A Képes Krónika elbeszélése I. Károly koráig tart.');
  link('lajos', 'kepes_kronika', 'A Képes Krónika I. Lajos udvarában készült.');
  link('lajos', 'visegrad', 'Visegrád I. Lajos uralkodásának egy részében is királyi székhely volt.');
  link('kepes_kronika', 'visegrad', 'A Képes Krónika és a visegrádi palota egyaránt az Anjou-udvar fényét mutatja.');
  link('nemesseg', 'szabad_kiralyi', 'A szabad királyi városok nem a nemességnek, hanem közvetlenül a királynak voltak alárendelve.');
  link('nemesseg', 'banyavaros', 'A nemesség azért vált érdekeltté a bányanyitásban, mert a birtokosok részesedtek a bányabérből.');
  link('nemesseg', 'mezovaros', 'A mezővárosok a nemesség, vagyis a földesurak fennhatósága alatt álltak.');
  link('szabad_kiralyi', 'banyavaros', 'A szabad királyi városok a kereskedelemből, a bányavárosok a nemesfémekből gazdagodtak.');
  link('szabad_kiralyi', 'mezovaros', 'A szabad királyi város a királytól, a mezőváros a földesúrtól függött.');
  link('banyavaros', 'mezovaros', 'A bányaváros a bányászatból, a mezőváros főként a mezőgazdaságból és a vásárokból élt.');
  link('szabad_kiralyi', 'zsigmond', 'Luxemburgi Zsigmond támogatta a városokat, 1405-ben a szabad királyi városok követeit is meghívta az országgyűlésre.');
  link('aranyforint', 'kilenced', 'Az aranyforint értékálló pénz volt, a kilencedet viszont a jobbágyok terményben fizették a földesúrnak.');
  link('kilenced', 'regale', 'A kilenced a földesúr, a regálé a király jövedelme volt.');
  link('aranyforint', 'nemesseg', 'Az aranyforint értékálló pénz volt, a nemesek birtokaik árát és a bírságokat is gyakran aranyforintban számolták.');
  link('regale', 'nemesseg', 'A regálé a királyt illette, nem a nemességet: ebből a király a nemesek birtokaitól független jövedelemhez jutott.');
  link('kapuado', 'nemesseg', 'A kapuadót csak a jobbágyok fizették, a fő- és köznemesség adómentes volt.');
  link('aranyforint', 'szabad_kiralyi', 'A szabad királyi városok kereskedői a távolsági kereskedelemben az értékálló aranyforintot használták.');
  link('regale', 'szabad_kiralyi', 'A szabad királyi városok a királynak adóztak, és rajtuk keresztül folyt a harmincadvám, a király egyik regáléja.');
  link('kapuado', 'szabad_kiralyi', 'A kapuadót a jobbágytelkek után szedték, a szabad királyi városok viszont egy összegben adóztak a királynak.');
  link('kilenced', 'szabad_kiralyi', 'A szabad királyi városok polgárai nem tartoztak földesúr alá, ezért kilencedet sem fizettek.');
  link('kapuado', 'banyavaros', 'A bányavárosok a bányabérrel, a jobbágyok a kapuadóval gyarapították a király bevételeit.');
  link('kilenced', 'banyavaros', 'A kilenced a földesúrnak járt, a bányavárosok viszont a királynak fizettek.');
  link('aranyforint', 'mezovaros', 'A mezővárosok állat- és borkereskedelmében az értékálló aranyforint is fizetőeszköz volt.');
  link('regale', 'mezovaros', 'A mezővárosok a földesúrnak adóztak, a regálé viszont csak a királyt illette.');

  // Esszéfeladatok: a kulcslapok csak emlékeztetők, nem hivatalos pontozás.
  const essays = [
    { id: 'karoly', title: 'I. Károly gazdasági reformjai',
      prompt: 'Mutasd be I. Károly trónra kerülését és gazdasági reformjait!',
      keys: ['karoly', 'e1308', 'aranyforint', 'regale', 'kapuado', 'banyavaros', 'visegrad', 'e1335'],
      sample: [
        ['e1301', 'e1308', 'karoly', 'e1335', 'visegrad'],
        ['kapuado', 'regale', 'aranyforint', 'banyavaros', null]
      ] },
    { id: 'lajos', title: 'I. Lajos törvényei',
      prompt: 'Mutasd be I. Lajos törvényeit és azok társadalmi hatását!',
      keys: ['lajos', 'e1351', 'kilenced', 'nemesi_jogok', 'nemesseg'],
      sample: [
        ['lajos', 'e1351', 'nemesi_jogok', 'nemesseg'],
        ['kapuado', 'kilenced', 'mezovaros', null]
      ] },
    { id: 'zsigmond', title: 'Luxemburgi Zsigmond és az oszmán veszély',
      prompt: 'Mutasd be Luxemburgi Zsigmond küzdelmét az oszmánok ellen és várospolitikáját!',
      keys: ['zsigmond', 'e1396', 'nikapoly', 'vegvar', 'banderium', 'szabad_kiralyi'],
      sample: [
        ['zsigmond', 'e1396', 'nikapoly', 'vegvar', 'banderium'],
        ['szabad_kiralyi', 'mezovaros', null, null, null]
      ] }
  ];

  // Hosszú nevek elválasztása az asztal kis lapjain.
  const hyphens = { perszonalunio: 'Perszonál|unió', aranyforint: 'Arany|forint', lengyelorszag: 'Lengyel|ország', banyavaros: 'Bánya|város' };
  // Ezek a szavak mondat közben is nagybetűsek maradnak az esszében.
  const proper = /^(I\.|Lajos|Luxemburgi|Zsigmond|Károly|Visegrád|Nikápoly|Lengyelország|Szent Korona)/;

  // Képek: img/anjouk/<lap>.jpg. Mind a Wikimedia Commonsról való, közkincs vagy szabad licencű.
  const images = {
    karoly: { title: 'Chronicon Pictum I Karoly Robert', by: 'ismeretlen szerző', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Chronicon_Pictum_I_Karoly_Robert.jpg' },
    lajos: { title: 'Képes krónika - 1.oldal - Lajos király a trónon', by: 'Kálti Márk', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:K%C3%A9pes_kr%C3%B3nika_-_1.oldal_-_Lajos_kir%C3%A1ly_a_tr%C3%B3non.jpg' },
    zsigmond: { title: 'Pisanello - Portrait of Emperor Sigismund of Luxembourg - WGA17873', by: 'Pisanellónak tulajdonítva', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Pisanello_-_Portrait_of_Emperor_Sigismund_of_Luxembourg_-_WGA17873.jpg' },
    nemesseg: { title: 'Garai Miklós pecsétje', by: 'Mühlbeck Károly', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Garai_Mikl%C3%B3s_pecs%C3%A9tje.jpg' },
    szabad_kiralyi: { title: 'View of Buda, 1493', by: 'Michel Wolgemut, Wilhelm Pleydenwurff', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:View_of_Buda,_1493.jpg' },
    banyavaros: { title: 'Annaberger-Bergaltar middle section', by: 'Hans Hesse', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Annaberger-Bergaltar_middle_section.jpg' },
    mezovaros: { title: 'Scène de foire - ca 1400 - BNF Fr12559 f167', by: 'Cité des Dames mesterének műhelye', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Sc%C3%A8ne_de_foire_-_ca_1400_-_BNF_Fr12559_f167.jpg' },
    perszonalunio: { title: 'Ludwik Wegierski (76843897) (cropped)', by: 'Jan Matejko', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Ludwik_Wegierski_(76843897)_(cropped).jpg' },
    nemesi_jogok: { title: 'Az Aranybulla pecsétje', by: 'ismeretlen szerző', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Az_Aranybulla_pecs%C3%A9tje.jpg' },
    szent_korona: { title: 'A Szent Korona elölről 2', by: 'Tolfavi', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:A_Szent_Korona_el%C3%B6lr%C5%91l_2.jpg' },
    korona_tan: { title: 'Recovery of the lost crown - Chronicon Pictum', by: 'Kálti Márk', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Recovery_of_the_lost_crown_-_Chronicon_Pictum.jpg' },
    banderium: { title: 'Rozgony Battle', by: 'Kálti Márk', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Rozgony_Battle.jpg' },
    vegvar: { title: 'Golubac Fortress (град Голубац)', by: 'Petar Milošević', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Golubac_Fortress_(%D0%B3%D1%80%D0%B0%D0%B4_%D0%93%D0%BE%D0%BB%D1%83%D0%B1%D0%B0%D1%86).jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0' },
    kepes_kronika: { title: 'Képes krónika - 7.oldal - A hunok bejövetele Pannóniába', by: 'Kálti Márk', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:K%C3%A9pes_kr%C3%B3nika_-_7.oldal_-_A_hunok_bej%C3%B6vetele_Pann%C3%B3ni%C3%A1ba.jpg' },
    aranyforint: { title: 'FlorenKarlaRobertazAnjou', by: 'ismeretlen szerző', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:FlorenKarlaRobertazAnjou.jpg' },
    regale: { title: 'Annaberger-Bergaltar lower section', by: 'Hans Hesse', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Annaberger-Bergaltar_lower_section.jpg' },
    kapuado: { title: 'Barátság Park, Holztor, 2025 Sopron', by: 'Globetrotter19', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Bar%C3%A1ts%C3%A1g_Park,_Holztor,_2025_Sopron.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0' },
    kilenced: { title: 'Les Très Riches Heures du duc de Berry juillet', by: 'Limbourg brothers / Barthélemy d\'Eyck', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Les_Tr%C3%A8s_Riches_Heures_du_duc_de_Berry_juillet.jpg' },
    e1396: { title: 'Bataille de Nicopolis (Archives B.N.) 1', by: 'Jean Colombe', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Bataille_de_Nicopolis_(Archives_B.N.)_1.jpg' },
    e1301: { title: 'Andrew III of Hungary - Chronicon Pictum', by: 'ismeretlen szerző', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Andrew_III_of_Hungary_-_Chronicon_Pictum.jpg' },
    e1308: { title: 'Képes krónika - 131.oldal - A gyermek Károly Róbertet Magyarországra hozzák', by: 'Kálti Márk', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:K%C3%A9pes_kr%C3%B3nika_-_131.oldal_-_A_gyermek_K%C3%A1roly_R%C3%B3bertet_Magyarorsz%C3%A1gra_hozz%C3%A1k.jpg' },
    e1335: { title: 'Visegrád - Royal Palace', by: 'Civertan', license: 'CC BY-SA 2.5', url: 'https://commons.wikimedia.org/wiki/File:Visegr%C3%A1d_-_Royal_Palace.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.5' },
    e1351: { title: 'Ludwik Węgierski seal 1370', by: 'ismeretlen szerző', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Ludwik_W%C4%99gierski_seal_1370.PNG' },
    visegrad: { title: 'Königsschloß4 - Mátyás Király Múzeum (König-Matthias-Museum), Visegrád', by: 'Mediatus', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:K%C3%B6nigsschlo%C3%9F4_-_M%C3%A1ty%C3%A1s_Kir%C3%A1ly_M%C3%BAzeum_(K%C3%B6nig-Matthias-Museum),_Visegr%C3%A1d.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0' },
    nikapoly: { title: 'Battle of Nicopolis', by: 'ismeretlen szerző', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Battle_of_Nicopolis.jpg' },
    lengyelorszag: { title: 'Kazimierz III Wielki (76845281) (cropped)', by: 'Jan Matejko', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Kazimierz_III_Wielki_(76845281)_(cropped).jpg' }
  };

  const deck = { id: 'anjouk', title: 'Az Anjouk és Luxemburgi Zsigmond', main: 'karoly', threads, connectors, cards, effects, links: L, essays, hyphens, proper, images,
    // Kapcsolatok, amelyek nem számítanak bele a lapok értékébe (lásd tools/paklik/conns.js valueIgnore).
    valueIgnore: [['aranyforint', 'nemesseg'], ['regale', 'nemesseg'], ['kapuado', 'nemesseg'], ['aranyforint', 'szabad_kiralyi'], ['regale', 'szabad_kiralyi'], ['kapuado', 'szabad_kiralyi'], ['kilenced', 'szabad_kiralyi'], ['kapuado', 'banyavaros'], ['kilenced', 'banyavaros'], ['aranyforint', 'mezovaros'], ['regale', 'mezovaros']] };
  if (typeof module === 'object' && module.exports) module.exports = deck;
  else (root.DECKS = root.DECKS || {})[deck.id] = deck;
})(typeof window !== 'undefined' ? window : globalThis);
