/*
 * Pakli: Az ókori Görögország (forrás: kategóriák.xlsx)
 *
 * BUBORÉKOK
 *   Minden lap négy oldalán fél buborékok vannak. A négyes (A görög világ, 12 lap) lapjainak
 *   sarkaiban azonos színű negyedkörök vannak: ezek a lapok sarkukkal is összeérhetnek.
 *   Két lap akkor illeszkedik, ha az összeérő oldalakon egy TELJES, egyszínű kör jön létre.
 *
 *   A "connectors" egy-egy kapcsolattípus: szín (thread) + hely az oldalon (slot, -2 ... 2).
 *     sima kapcsolat  azonos hely mind a négy oldalon: a csoport minden tagja illik a többihez
 *     star            a középpont (A+) és a tagok (A-) tükrözött helyen vannak:
 *                     a tag a középponthoz illik, de két tag fél körei elcsúsznak egymás mellett
 *     corner          negyedkörök a sarkokban: egy négyes, mind a négy lapja illik egymáshoz
 *
 *   KIEMELT PÁROK: a lapoknál ":+" vagy ":3" állhat a kapcsolat után (pl. "R1:+").
 *     Ha egy "+" jelű és egy "3" jelű félkör áll össze teljes körré, a pár +3 pontot ér.
 *
 * Minden illeszkedő párhoz tartoznia kell egy mondatnak a "links" részben.
 * Ellenőrzés:  node tools/test.js
 */
(function (root) {
  const threads = {
    A: { name: 'Athén', letter: 'Α', color: '#1f63c4' },
    T: { name: 'A görög világ', letter: 'Γ', color: '#d79a00' },
    D: { name: 'Demokrácia', letter: 'Δ', color: '#2b8a3e' },
    R: { name: 'Reformok', letter: 'Ρ', color: '#d6418f' },
    K: { name: 'Klasszikus kor', letter: 'Κ', color: '#e4631c' },
    P: { name: 'Perzsa háborúk', letter: 'Π', color: '#b3142c' },
    F: { name: 'Filozófia', letter: 'Φ', color: '#6f3fc4' },
    H: { name: 'Hellenizmus', letter: 'Η', color: '#0e9db3' }
  };

  const connectors = {
    A: { thread: 'A', slot: 2, star: true, name: 'Athén és ami hozzá tartozik' },
    T: { thread: 'T', corner: true, name: 'A görög világ' },
    D1: { thread: 'D', slot: -1, name: 'A demokrácia kialakulása' },
    D2: { thread: 'D', slot: 0, name: 'A demokrácia fénykora' },
    R1: { thread: 'R', slot: 1, name: 'Kr. e. 508 reformjai' },
    R2: { thread: 'R', slot: 0, name: 'Az arisztokrácia visszaszorulása' },
    K1: { thread: 'K', slot: 1, name: 'Athén aranykora' },
    K2: { thread: 'K', slot: -1, name: 'Gondolkodás és történetírás' },
    P1: { thread: 'P', slot: 0, name: 'A perzsák elleni harc' },
    P2: { thread: 'P', slot: -1, name: 'A hadvezér mint államférfi' },
    F1: { thread: 'F', slot: 0, name: 'A filozófia művelői' },
    F2: { thread: 'F', slot: 1, name: 'Gondolatok az államról' },
    H: { thread: 'H', slot: 2, star: true, name: 'Nagy Sándor és öröksége' },
    H1: { thread: 'H', slot: 1, name: 'Hellenisztikus műveltség' }
  };
  const token = t => {
    const [, id, sign, mark] = /^(\w+)([+-]?)(?::([+3]))?$/.exec(t);
    return { id, ...connectors[id], sign: sign === '-' ? -1 : 1, mark };
  };
  const card = (id, name, type, cat, value, tokens, effect, def, detail) =>
    ({ id, name, type, cat, value, tokens: tokens.split(' ').map(token), effect, def, detail });

  const cards = [
    // --- személyek ---
    card('kleiszthenesz', 'Kleiszthenész', 'személy', 'politika', 3, 'A- D1 R1:+', 'reform',
      'Kleiszthenész athéni államférfi volt, aki átfogó reformokkal alakította át az államot.',
      'Kleiszthenész a polgárokat lakóhelyük szerint osztotta új egységekbe, és ezzel gyengítette a nemzetségek befolyását.'),
    card('periklesz', 'Periklész', 'személy', 'politika', 1, 'A- D2 K1:+ P2', 'napidij',
      'Periklész Athén vezető politikusa volt a Kr. e. V. század közepén.',
      'Periklész bevezette a napidíjat, hogy a szegényebb polgárok is viselhessenek hivatalt.'),
    card('nagy_sandor', 'Nagy Sándor', 'személy', 'hadi', 3, 'H+:+ T', 'hoditas',
      'Nagy Sándor makedón király volt, aki meghódította a Perzsa Birodalmat.',
      'Nagy Sándor birodalma a halála (Kr. e. 323) után részekre bomlott.'),
    card('herodotosz', 'Hérodotosz', 'személy', 'kultúra', 1, 'K1 K2 P1:3 T', 'tortenetiras',
      'Hérodotosz görög történetíró volt, akit a történetírás atyjaként emlegetünk.',
      'Hérodotosz a saját élményeit és a mások elbeszéléseit egyaránt feljegyezte.'),
    card('platon', 'Platón', 'személy', 'kultúra', 3, 'F1:3 F2 T', null,
      'Platón athéni filozófus, Szókratész tanítványa volt.',
      'Platón Athénban alapította meg iskoláját, az Akadémiát.'),
    card('arisztotelesz', 'Arisztotelész', 'személy', 'kultúra', 2, 'F1:3 F2 H-:3 T', null,
      'Arisztotelész az ókor egyik legsokoldalúbb tudósa és filozófusa volt.',
      'Arisztotelész munkássága a logikától a természettudományokon át a politikáig terjedt.'),

    // --- fogalmak: társadalom ---
    card('polisz', 'Polisz', 'fogalom', 'társadalom', 3, 'A-:3 T F2', null,
      'A polisz görög városállam, vagyis a polgárok önálló, önkormányzattal rendelkező közössége.',
      'A polisz teljes jogú tagjai csak a szabad, felnőtt férfi polgárok voltak.'),
    card('arisztokracia', 'Arisztokrácia', 'fogalom', 'társadalom', 2, 'A- T R2:3', null,
      'Az arisztokrácia a társadalom vezető rétege, a görög szó jelentése: a legjobbak uralma.',
      'Az arisztokrácia hatalma a földbirtokon és az előkelő származáson alapult.'),
    card('demosz', 'Démosz', 'fogalom', 'társadalom', 1, 'A- T D1:3 D2', null,
      'A démosz a köznépet jelentette: főként parasztokat, kézműveseket és kereskedőket.',
      'A démosz a hadseregben betöltött szerepe miatt egyre több jogot követelt.'),
    card('demokracia', 'Demokrácia', 'fogalom', 'társadalom', 1, 'A- T D1:3 D2 R1', null,
      'A demokrácia népuralmat jelent: a döntéseket a polgárok közössége hozza.',
      'A demokráciában a nők, a rabszolgák és a betelepült idegenek (metoikoszok) nem vehettek részt a döntésekben.'),

    // --- fogalmak: politika, hadi, kultúra ---
    card('nepgyules', 'Népgyűlés', 'fogalom', 'politika', 2, 'A- D1:+ D2', 'nepgyules',
      'A népgyűlés az athéni állam legfőbb döntéshozó szerve volt.',
      'A népgyűlésen minden felnőtt férfi polgár felszólalhatott és szavazhatott.'),
    card('cserepszavazas', 'Cserépszavazás', 'fogalom', 'politika', 1, 'A- D1 D2 R1:3', 'szamuzetes',
      'A cserépszavazás a zsarnokság megelőzésére szolgált.',
      'Cserépszavazással tíz évre száműzték azt a polgárt, akit elég sokan veszélyesnek ítéltek.'),
    card('falanx', 'Falanx', 'fogalom', 'hadi', 2, 'P1:3 H- T', 'roham',
      'A falanx zárt, több sor mély nehézgyalogos alakzat volt.',
      'A falanx ereje a fegyelemben és az egymást fedező pajzsokban rejlett.'),
    card('sztrategosz', 'Sztratégosz', 'fogalom', 'hadi', 2, 'A- P1:3 P2', 'parancs',
      'A sztratégosz választott athéni hadvezér volt.',
      'Évente tíz sztratégoszt választottak, és a tisztséget többször is be lehetett tölteni.'),
    card('filozofia', 'Filozófia', 'fogalom', 'kultúra', 2, 'K2 F1:+ H1 T', null,
      'A filozófia a világ és az ember ésszerű magyarázatára törekszik.',
      'A görög gondolkodók a mítoszok helyett érvekkel próbálták megmagyarázni a világot.'),
    card('hellenizmus', 'Hellenizmus', 'fogalom', 'kultúra', 2, 'H-:3 H1 T', null,
      'A hellenizmus a görög és a keleti kultúra összeolvadásának kora.',
      'A hellenizmus korában a görög nyelv a Földközi-tenger keleti térségének közös nyelvévé vált.'),

    // --- évszámok ---
    card('ev490', 'Kr. e. 490', 'évszám', 'hadi', 2, 'A- P1:+', 'pajzs',
      'Kr. e. 490-ben a görögök Marathónnál legyőzték a perzsa sereget.',
      'A marathóni győzelem megerősítette a polgárok önbizalmát.'),
    card('ev508', 'Kr. e. 508', 'évszám', 'politika', 2, 'A- R1:3 R2:+', 'csere',
      'Kr. e. 508-ban új korszak kezdődött az athéni állam történetében.',
      'A Kr. e. 508-ban kialakított rend a származás helyett a lakóhelyre épült.'),
    card('ev5sz', 'Kr. e. V. század', 'évszám', 'kultúra', 3, 'A- K1:3 K2', null,
      'A Kr. e. V. század a klasszikus görög kultúra virágkora volt.',
      'A Kr. e. V. században alkotott többek között Szophoklész, a drámaíró és Pheidiasz, a szobrász.'),

    // --- helyszínek ---
    card('athen', 'Athén', 'helyszín', 'helyszín', 0, 'A+:+', null,
      'Athén az Attikai-félsziget vezető városa volt.',
      'Athén gazdagságát a kereskedelem, a kézművesség és az ezüstbányák is növelték.'),
    card('alexandria', 'Alexandria', 'helyszín', 'helyszín', 3, 'H-:3 H1 T', null,
      'Alexandria egyiptomi kikötőváros a Nílus deltájánál.',
      'Alexandria híres könyvtára a várost az ókori tudomány központjává tette.'),
    card('akropolisz', 'Akropolisz', 'helyszín', 'helyszín', 3, 'A-:3 K1:3', null,
      'Az Akropolisz fellegvár és szent hely volt a város fölötti sziklán.',
      'Az Akropolisz legismertebb épülete a Parthenón, Pallasz Athéné temploma.')
  ];


  // A lapok különleges képességei. Csak akkor lépnek életbe, ha a lap egy kint lévő laphoz kapcsolódik.
  const effects = {
    hoditas: { name: 'Hódítás', text: 'Párbaj 3-as erővel. Ha párbajban téged támadnak, ez a lap 0-val véd.', kind: 'duel', power: 3, defend: 0 },
    roham: { name: 'Roham', text: 'Párbaj 2-es erővel.', kind: 'duel', power: 2 },
    parancs: { name: 'Parancs', text: 'Párbaj 2-es erővel, +1 minden érintett hadi lapért.', kind: 'duel', power: 2, plus: { n: 1, of: ['hadi'] } },
    pajzs: { name: 'Marathóni győzelem', text: 'Pajzsot kapsz: a következő ellened irányuló hatás nem érvényesül.', kind: 'shield' },
    szamuzetes: { name: 'Száműzetés', text: 'A célpont lapja a pakli aljára kerül. A célpont újat húz, és kimarad.', kind: 'exile' },
    nepgyules: { name: 'Szavazás', text: 'A legtöbb pontot szerző ellenfeled kimarad a következő köréből.', kind: 'skip', leader: true },
    reform: { name: 'Területi reform', text: 'Mindenki átadja a lapját a következő játékosnak, ahogy a reform is összekeverte a polgárokat.', kind: 'pass' },
    csere: { name: 'Új rend', text: 'Kicseréled a kezedben maradt lapot a célpont lapjával.', kind: 'swap' },
    napidij: { name: 'Napidíj', text: 'Húzz, és azonnal játssz ki még egy lapot. A következő körödben nem húzol.', kind: 'extra', nodraw: true },
    tortenetiras: { name: 'Történetírás', text: 'Tegyél félre egy lapot a dobópakliból.', kind: 'salvage' }
  };

  const L = {};
  const link = (a, b, s) => { L[[a, b].sort().join('|')] = s; };

  // --- Athén ---
  link('athen', 'ev490', 'Athén serege Kr. e. 490-ben Marathónnál megállította a perzsa támadást.');
  link('athen', 'ev508', 'Athén államrendjét Kr. e. 508-ban alakították át a demokrácia irányába.');
  link('athen', 'ev5sz', 'Athén a Kr. e. V. században élte fénykorát, ekkor vált Görögország vezető hatalmává.');
  link('athen', 'akropolisz', 'Athén fölé magasodik az Akropolisz, a város vallási központja.');
  link('athen', 'periklesz', 'Athén politikai életét Periklész irányította a legnagyobb virágzás idején.');
  link('athen', 'kleiszthenesz', 'Athén demokratikus berendezkedésének alapjait Kleiszthenész teremtette meg.');
  link('athen', 'polisz', 'Athén az egyik legnagyobb görög polisz, azaz városállam volt.');
  link('athen', 'arisztokracia', 'Athén irányítása kezdetben az arisztokrácia kezében volt.');
  link('athen', 'demosz', 'Athén társadalmában a démosz hosszú küzdelemmel szerzett beleszólást a politikába.');
  link('athen', 'demokracia', 'Athénban alakult ki az ókori demokrácia legismertebb formája.');
  link('athen', 'sztrategosz', 'Athén hadseregét és flottáját a választott sztratégoszok vezették.');
  link('athen', 'nepgyules', 'Athénban a legfontosabb kérdésekről, például a háborúról és a békéről a népgyűlés döntött.');
  link('athen', 'cserepszavazas', 'Athénban cserépszavazással távolíthatták el a hatalomra törő politikusokat.');

  // --- Társadalom ---
  link('polisz', 'arisztokracia', 'A polisz vezetését a földbirtokos arisztokrácia igyekezett a kezében tartani.');
  link('polisz', 'demosz', 'A poliszban a démosz tagjai is polgárok voltak, de kezdetben kevés politikai joguk volt.');
  link('polisz', 'demokracia', 'A polisz egyik lehetséges államformája a demokrácia volt.');
  link('arisztokracia', 'demosz', 'Az arisztokrácia és a démosz küzdelme határozta meg a korai athéni belpolitikát.');
  link('arisztokracia', 'demokracia', 'Az arisztokrácia előjogainak visszaszorulása nyitotta meg az utat a demokrácia előtt.');
  link('demosz', 'demokracia', 'A démosz szóból ered a demokrácia elnevezése, amelynek jelentése népuralom.');

  // --- Reformok: Kr. e. 508 ---
  link('ev508', 'kleiszthenesz', 'Kr. e. 508-ban Kleiszthenész vezette be a reformjait.');
  link('ev508', 'cserepszavazas', 'Kr. e. 508 reformjaihoz köti a hagyomány a cserépszavazás bevezetését.');
  link('ev508', 'demokracia', 'Kr. e. 508-tól számítjuk az athéni demokrácia kialakulását.');
  link('ev508', 'arisztokracia', 'Kr. e. 508 reformjai megtörték az arisztokrácia politikai túlsúlyát.');

  // --- Demokrácia ---
  link('demokracia', 'nepgyules', 'A demokrácia legfontosabb intézménye a népgyűlés volt.');
  link('demokracia', 'cserepszavazas', 'A demokrácia védelmét szolgálta a cserépszavazás.');
  link('demokracia', 'kleiszthenesz', 'A demokrácia kialakulását Kleiszthenész reformjai indították el.');
  link('demokracia', 'periklesz', 'A demokrácia Periklész idején teljesedett ki.');
  link('nepgyules', 'cserepszavazas', 'A népgyűlés évente döntött arról, hogy tartsanak-e cserépszavazást.');
  link('nepgyules', 'kleiszthenesz', 'A népgyűlés szerepét Kleiszthenész reformjai megerősítették.');
  link('nepgyules', 'periklesz', 'A népgyűlést Periklész kiváló szónokként tudta maga mellé állítani.');
  link('nepgyules', 'demosz', 'A népgyűlésben a démosz tagjai is szavazhattak.');
  link('cserepszavazas', 'kleiszthenesz', 'A cserépszavazás bevezetését a hagyomány Kleiszthenésznek tulajdonítja.');
  link('cserepszavazas', 'periklesz', 'Cserépszavazással Periklész több politikai ellenfelét is száműzték.');
  link('cserepszavazas', 'demosz', 'A cserépszavazás eszközt adott a démosz kezébe a túl nagy hatalmú vezetőkkel szemben.');
  link('kleiszthenesz', 'demosz', 'Kleiszthenész a démosz támogatásával valósította meg terveit.');
  link('periklesz', 'demosz', 'Periklész a démosz szegényebb tagjai számára is lehetővé tette a hivatalviselést.');

  // --- Klasszikus kor ---
  link('ev5sz', 'akropolisz', 'A Kr. e. V. században épültek fel az Akropolisz ma is látható templomai.');
  link('ev5sz', 'periklesz', 'A Kr. e. V. század közepét Periklész koraként is emlegetjük.');
  link('ev5sz', 'herodotosz', 'A Kr. e. V. században írta meg művét Hérodotosz.');
  link('ev5sz', 'filozofia', 'A Kr. e. V. században a filozófia érdeklődése a természetről az ember felé fordult.');
  link('akropolisz', 'periklesz', 'Az Akropolisz újjáépítését Periklész kezdeményezte.');
  link('akropolisz', 'herodotosz', 'Az Akropolisz perzsa feldúlásáról Hérodotosz is beszámolt.');
  link('periklesz', 'herodotosz', 'Periklész Athénjában Hérodotosz is megfordult.');
  link('herodotosz', 'filozofia', 'Hérodotosz kérdező, okokat kereső szemlélete rokon a filozófia gondolkodásmódjával.');

  // --- Perzsa háborúk ---
  link('ev490', 'falanx', 'Kr. e. 490-ben a falanx fegyelmezett rohama döntötte el a csatát.');
  link('ev490', 'sztrategosz', 'Kr. e. 490-ben az egyik sztratégosz, Miltiadész terve vezetett győzelemre.');
  link('ev490', 'herodotosz', 'Kr. e. 490 eseményeit Hérodotosz művéből ismerjük.');
  link('falanx', 'sztrategosz', 'A falanxot csatában a sztratégosz vezette.');
  link('falanx', 'herodotosz', 'A falanx harcait a perzsák ellen Hérodotosz is megörökítette.');
  link('sztrategosz', 'herodotosz', 'A sztratégoszok marathóni vitáját Hérodotosz írta le.');
  link('sztrategosz', 'periklesz', 'Sztratégoszként irányította Athént Periklész, akit tizenöt éven át minden évben újraválasztottak.');

  // --- Filozófia ---
  link('filozofia', 'platon', 'A filozófia egyik legnagyobb hatású alakja Platón volt.');
  link('filozofia', 'arisztotelesz', 'A filozófia ismereteit Arisztotelész foglalta átfogó rendszerbe.');
  link('platon', 'arisztotelesz', 'Platón leghíresebb tanítványa Arisztotelész volt.');
  link('platon', 'polisz', 'Platón Az állam című művében az eszményi polisz berendezkedését írta le.');
  link('arisztotelesz', 'polisz', 'Arisztotelész szerint az ember természeténél fogva a poliszban élő, közösségi lény.');

  // --- Hellenizmus: Nagy Sándor ---
  link('nagy_sandor', 'falanx', 'Nagy Sándor seregének magját a hosszú lándzsás makedón falanx alkotta.');
  link('nagy_sandor', 'arisztotelesz', 'Nagy Sándor nevelője Arisztotelész volt.');
  link('nagy_sandor', 'alexandria', 'Nagy Sándor alapította az egyiptomi Alexandriát.');
  link('nagy_sandor', 'hellenizmus', 'Nagy Sándor hódításai nyomán bontakozott ki a hellenizmus.');

  // --- Hellenizmus ---
  link('hellenizmus', 'alexandria', 'A hellenizmus legfontosabb kulturális központja Alexandria volt.');
  link('hellenizmus', 'filozofia', 'A hellenizmus idején a filozófia a görög városokon túl, Keleten is elterjedt.');
  link('alexandria', 'filozofia', 'Alexandria tudósai között a filozófia művelői is ott voltak.');

  // --- A régi négyesek (Makedón uralom, görög tudomány) belső kapcsolatai ---
  link('falanx', 'alexandria', 'A makedón falanx győzelmei nyitották meg az utat Egyiptomba, ahol Alexandria felépült.');
  link('falanx', 'hellenizmus', 'A makedón falanx hódításai nyomán terjedt el keleten a hellenizmus.');
  link('herodotosz', 'platon', 'Hérodotosz a történetírás, Platón a filozófia egyik első nagy klasszikusa volt.');
  link('arisztotelesz', 'herodotosz', 'Arisztotelész a Poétikában Hérodotosz művét hozta példának arra, miben különbözik a történetírás a költészettől.');

  // Esszéfeladatok: a kulcslapok csak emlékeztetők, nem hivatalos pontozás.
  const essays = [
    { id: 'demokracia', title: 'Az athéni demokrácia',
      prompt: 'Mutasd be az athéni demokrácia kialakulását és működését!',
      keys: ['athen', 'ev508', 'kleiszthenesz', 'demokracia', 'nepgyules', 'cserepszavazas', 'periklesz', 'sztrategosz', 'demosz'],
      sample: [
        ['athen', 'polisz', 'arisztokracia', 'demosz'],
        ['ev508', 'kleiszthenesz', 'cserepszavazas', 'demokracia'],
        ['sztrategosz', 'periklesz', 'nepgyules', null]
      ] },
    { id: 'kultura', title: 'A klasszikus görög kultúra',
      prompt: 'Mutasd be a görög kultúra virágkorát és legfontosabb alakjait!',
      keys: ['ev5sz', 'athen', 'akropolisz', 'periklesz', 'herodotosz', 'filozofia', 'platon', 'arisztotelesz'],
      sample: [
        ['ev490', 'athen', 'ev5sz', 'akropolisz'],
        [null, 'periklesz', 'herodotosz', 'filozofia'],
        ['demokracia', 'polisz', 'arisztotelesz', 'platon']
      ] },
    { id: 'hellenizmus', title: 'Nagy Sándor és a hellenizmus',
      prompt: 'Mutasd be Nagy Sándor hódításait és azok kulturális következményeit!',
      keys: ['nagy_sandor', 'falanx', 'arisztotelesz', 'alexandria', 'hellenizmus', 'filozofia'],
      sample: [
        ['arisztotelesz', 'nagy_sandor', 'falanx'],
        ['filozofia', 'hellenizmus', 'alexandria']
      ] }
  ];

  // Hosszú nevek elválasztása az asztal kis lapjain.
  const hyphens = { kleiszthenesz: 'Kleisz|thenész', arisztotelesz: 'Ariszto|telész', arisztokracia: 'Ariszto|krácia', demokracia: 'Demok|rácia',
    herodotosz: 'Héro|dotosz', cserepszavazas: 'Cserép|szavazás', sztrategosz: 'Sztraté|gosz', hellenizmus: 'Helle|nizmus' };

  // Ezek a szavak mondat közben is nagybetűsek maradnak az esszében.
  const proper = /^(Athén|Kr\.|Nagy Sándor|Kleiszthenész|Periklész|Platón|Arisztotelész|Hérodotosz|Alexandria)/;

  // Képek: img/gorogorszag/<lap>.jpg. Mind a Wikimedia Commonsról való, közkincs vagy szabad licencű.
  const images = {
    kleiszthenesz: { title: 'Cleisthenes Statue Aigaleo', by: 'JBradyK (fotó)', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Cleisthenes_Statue_Aigaleo.jpg' },
    periklesz: { title: 'Pericles Pio-Clementino Inv269', by: 'Kreszilasz nyomán', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Pericles_Pio-Clementino_Inv269.jpg' },
    nagy_sandor: { title: 'Alexander the Great mosaic', by: 'ismeretlen szerző', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Alexander_the_Great_mosaic.jpg' },
    herodotosz: { title: 'Herodotos Met 91.8', by: 'Marie-Lan Nguyen (fotó)', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Herodotos_Met_91.8.jpg' },
    platon: { title: 'Plato Silanion Musei Capitolini MC1377', by: 'Marie-Lan Nguyen (fotó)', license: 'CC BY 2.5', url: 'https://commons.wikimedia.org/wiki/File:Plato_Silanion_Musei_Capitolini_MC1377.jpg', licenseUrl: 'https://creativecommons.org/licenses/by/2.5' },
    arisztotelesz: { title: 'Aristotle Altemps Inv8575', by: 'Lüszipposz nyomán', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Aristotle_Altemps_Inv8575.jpg' },
    polisz: { title: 'Athens - 450-400 BC - silver tetradrachm - head of Athena - owl - München AS', by: 'ArchaiOptix (fotó)', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Athens_-_450-400_BC_-_silver_tetradrachm_-_head_of_Athena_-_owl_-_M%C3%BCnchen_AS.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0' },
    arisztokracia: { title: 'Cavalcade frieze Parthenon BM', by: 'Claire H. (fotó)', license: 'CC BY-SA 2.0', url: 'https://commons.wikimedia.org/wiki/File:Cavalcade_frieze_Parthenon_BM.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0' },
    demosz: { title: 'Ploughman BM 1906.12-15.1 cropped glare reduced', by: 'a Burgon-csésze festője, fotó: Marie-Lan Nguyen', license: 'CC BY-SA 2.5', url: 'https://commons.wikimedia.org/wiki/File:Ploughman_BM_1906.12-15.1_cropped_glare_reduced.png', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.5' },
    demokracia: { title: 'AGMA Stèle de la démocratie', by: 'Marsyas (fotó)', license: 'CC BY-SA 2.5', url: 'https://commons.wikimedia.org/wiki/File:AGMA_St%C3%A8le_de_la_d%C3%A9mocratie.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.5' },
    nepgyules: { title: 'Discurso funebre pericles', by: 'Philipp Foltz', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Discurso_funebre_pericles.PNG' },
    cserepszavazas: { title: 'Ostraka against Themistocles, 482 BC, Agora Museum Athens, 080634', by: 'Zde (fotó)', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Ostraka_against_Themistocles,_482_BC,_Agora_Museum_Athens,_080634.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0' },
    falanx: { title: 'Chigi vase detail', by: 'a Chigi-váza festője', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Chigi_vase_detail.jpg' },
    sztrategosz: { title: 'Busto di temistocle, da originale greco del V secolo ac, dal decumano presso il casamento del temistocle', by: 'Sailko (fotó)', license: 'CC BY 3.0', url: 'https://commons.wikimedia.org/wiki/File:Busto_di_temistocle,_da_originale_greco_del_V_secolo_ac,_dal_decumano_presso_il_casamento_del_temistocle.JPG', licenseUrl: 'https://creativecommons.org/licenses/by/3.0' },
    filozofia: { title: 'The School of Athens by Raffaello Sanzio da Urbino', by: 'Raffaello', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:%22The_School_of_Athens%22_by_Raffaello_Sanzio_da_Urbino.jpg' },
    hellenizmus: { title: 'Berlin - Pergamonmuseum - Altar 01', by: 'Lestat (Jan Mehlich) (fotó)', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Berlin_-_Pergamonmuseum_-_Altar_01.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0' },
    ev490: { title: 'Les Héros de Marathon Georges Rochegrosse 1859', by: 'Georges Rochegrosse', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Les_H%C3%A9ros_de_Marathon_Georges_Rochegrosse_1859.jpg' },
    ev508: { title: 'National Archaeological Museum of Naples - Tyrannicide group - Harmodius and Aristogeiton', by: 'Elliott Brown (fotó)', license: 'CC BY 2.0', url: 'https://commons.wikimedia.org/wiki/File:National_Archaeological_Museum_of_Naples_-_Tyrannicide_group_-_Harmodius_and_Aristogeiton.jpg', licenseUrl: 'https://creativecommons.org/licenses/by/2.0' },
    ev5sz: { title: 'Discobolus in National Roman Museum Palazzo Massimo alle Terme', by: 'Livioandronico2013 (fotó)', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Discobolus_in_National_Roman_Museum_Palazzo_Massimo_alle_Terme.JPG', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0' },
    athen: { title: 'Klenze, Leo von - Ideale Ansicht der Akropolis und des Areopag in Athen, 1846', by: 'Leo von Klenze', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Klenze,_Leo_von_-_Ideale_Ansicht_der_Akropolis_und_des_Areopag_in_Athen,_1846.jpg' },
    alexandria: { title: 'Lighthouse - Thiersch', by: 'Hermann Thiersch', license: 'közkincs', url: 'https://commons.wikimedia.org/wiki/File:Lighthouse_-_Thiersch.png' },
    akropolisz: { title: 'Attica 06-13 Athens 50 View from Philopappos - Acropolis Hill', by: 'A.Savin (fotó)', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Attica_06-13_Athens_50_View_from_Philopappos_-_Acropolis_Hill.jpg', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0' }
  };

  // --- A görög világ: a három régi négyes (Athén társadalma, Makedón uralom, Görög tudomány) egy közös négyes lett. ---
  // Az új sarokkapcsolatoknak is van mondata, de nem számítanak bele a lapok értékébe (valueIgnore).
  link('nagy_sandor', 'herodotosz', 'Hérodotosz a perzsa háborúkat írta meg, Nagy Sándor pedig egy évszázaddal később meghódította a Perzsa Birodalmat.');
  link('nagy_sandor', 'platon', 'Nagy Sándor nevelője, Arisztotelész Platón tanítványa volt.');
  link('nagy_sandor', 'polisz', 'Nagy Sándor és apja, II. Philipposz idején a görög poliszok makedón uralom alá kerültek, és elvesztették önállóságukat.');
  link('nagy_sandor', 'arisztokracia', 'Nagy Sándor seregében a makedón arisztokrácia tagjai a nehézlovasság élén harcoltak.');
  link('nagy_sandor', 'demosz', 'Az athéni démosz Nagy Sándor halála után fellázadt a makedón uralom ellen.');
  link('nagy_sandor', 'demokracia', 'Nagy Sándor halála után a makedónok Athénban is korlátozták a demokráciát.');
  link('nagy_sandor', 'filozofia', 'Nagy Sándor ifjúkorában Arisztotelésztől tanult filozófiát.');
  link('herodotosz', 'polisz', 'Hérodotosz a görög poliszok összefogását írta le a perzsák ellen.');
  link('herodotosz', 'arisztokracia', 'Hérodotosz művében perzsa előkelők vitatkoznak arról, hogy az egy ember uralma, az arisztokrácia vagy a nép uralma a jobb.');
  link('herodotosz', 'demosz', 'Hérodotosz szerint az athéni démosz szabadsága tette erőssé Athént.');
  link('herodotosz', 'demokracia', 'Hérodotosz a Kr. e. V. században, az athéni demokrácia fénykorában írta meg művét.');
  link('herodotosz', 'hellenizmus', 'Hérodotosz még idegen népekként írta le az egyiptomiakat és a perzsákat, a hellenizmus korában viszont a görög kultúra keveredett a keleti népekével.');
  link('herodotosz', 'alexandria', 'Hérodotosz részletesen írt Egyiptomról, ahol később Nagy Sándor Alexandriát alapította.');
  link('platon', 'arisztokracia', 'Platón a legbölcsebbek, a filozófusok uralmát tartotta a legjobbnak, ezt a legjobbak uralmának, arisztokráciának nevezte.');
  link('platon', 'demosz', 'Platón nem bízott a démosz döntéseiben, hiszen a polgárokból sorsolt bíróság ítélte halálra mesterét, Szókratészt.');
  link('platon', 'demokracia', 'Platón bírálta az athéni demokráciát, mert szerinte benne a hozzá nem értő tömeg döntött.');
  link('platon', 'falanx', 'Platón eszményi államában külön réteg, az őrök védték volna fegyverrel a közösséget, ahogy a falanx hoplitái a poliszt.');
  link('platon', 'hellenizmus', 'A hellenizmus korában Platón tanai a görög nyelvű Keleten is elterjedtek.');
  link('platon', 'alexandria', 'Alexandria könyvtárában Platón műveit is gyűjtötték és másolták.');
  link('arisztotelesz', 'arisztokracia', 'Arisztotelész szerint az arisztokrácia, a legjobbak uralma, az egyik helyes államforma.');
  link('arisztotelesz', 'demosz', 'Arisztotelész iskolája leírta, hogyan nőtt meg fokozatosan a démosz hatalma Athénban.');
  link('arisztotelesz', 'demokracia', 'Arisztotelész szerint a demokrácia a szegény sokaság uralma, amely könnyen csak a saját javát nézi.');
  link('arisztotelesz', 'falanx', 'Arisztotelész tanítványa, Nagy Sándor a makedón falanxszal hódította meg a Perzsa Birodalmat.');
  link('arisztotelesz', 'hellenizmus', 'Arisztotelész tanítványa, Nagy Sándor hódításaival kezdődött a hellenizmus kora.');
  link('arisztotelesz', 'alexandria', 'Alexandria tudósai Arisztotelész módszerét követve gyűjtötték és rendszerezték az ismereteket.');
  link('polisz', 'falanx', 'A polisz polgárai saját fegyverzetükben, falanxba rendeződve védték városukat.');
  link('polisz', 'filozofia', 'A görög filozófia a poliszok szabad polgárainak vitáiban fejlődött ki.');
  link('polisz', 'hellenizmus', 'A hellenizmus korában a poliszok nagy királyságok részei lettek, és elvesztették önállóságukat.');
  link('polisz', 'alexandria', 'Alexandria görög mintájú polisz volt, piactérrel, színházzal és gimnáziummal.');
  link('arisztokracia', 'falanx', 'A falanxban már nemcsak az arisztokrácia tagjai, hanem a fegyvert megvásárolni tudó parasztok is harcoltak, ezért nőtt a politikai súlyuk.');
  link('arisztokracia', 'filozofia', 'A filozófia művelői közül sokan, például Platón is, előkelő athéni arisztokrata családból származtak.');
  link('arisztokracia', 'hellenizmus', 'A hellenizmus korában a keleti városok előkelői, a helyi arisztokrácia vette át leghamarabb a görög műveltséget.');
  link('arisztokracia', 'alexandria', 'Alexandriát a makedón uralkodócsalád és a görög arisztokrácia irányította.');
  link('demosz', 'falanx', 'A démosz módosabb tagjai hoplitaként a falanxban harcoltak, és ezzel nőtt a politikai befolyásuk.');
  link('demosz', 'filozofia', 'A filozófia első nagy athéni mesterét, Szókratészt a démoszból sorsolt bírák ítélték halálra.');
  link('demosz', 'hellenizmus', 'A hellenizmus korában a démosz politikai szerepe csökkent, mert a hatalom az uralkodók kezébe került.');
  link('demosz', 'alexandria', 'Alexandria lakói nem alkottak a népgyűlésben döntő démoszt, mert a várost a király irányította.');
  link('demokracia', 'falanx', 'A falanxban együtt harcoló polgárok a politikában is egyenlő jogokat kívántak, ez is segítette a demokrácia kialakulását.');
  link('demokracia', 'filozofia', 'A demokrácia szabad vitái kedveztek a filozófiának, így Athén lett a görög gondolkodás központja.');
  link('demokracia', 'hellenizmus', 'A hellenizmus korában a demokrácia helyét a királyok egyeduralma vette át.');
  link('demokracia', 'alexandria', 'Alexandriát nem a demokrácia népgyűlése, hanem a Ptolemaiosz-dinasztia királyai irányították.');
  link('falanx', 'filozofia', 'A filozófia nagy alakja, Szókratész maga is hoplitaként harcolt a falanxban a peloponnészoszi háborúban.');
  const valueIgnore = [['nagy_sandor', 'herodotosz'], ['nagy_sandor', 'platon'], ['nagy_sandor', 'polisz'], ['nagy_sandor', 'arisztokracia'], ['nagy_sandor', 'demosz'], ['nagy_sandor', 'demokracia'], ['nagy_sandor', 'filozofia'], ['herodotosz', 'polisz'], ['herodotosz', 'arisztokracia'], ['herodotosz', 'demosz'], ['herodotosz', 'demokracia'], ['herodotosz', 'hellenizmus'], ['herodotosz', 'alexandria'], ['platon', 'arisztokracia'], ['platon', 'demosz'], ['platon', 'demokracia'], ['platon', 'falanx'], ['platon', 'hellenizmus'], ['platon', 'alexandria'], ['arisztotelesz', 'arisztokracia'], ['arisztotelesz', 'demosz'], ['arisztotelesz', 'demokracia'], ['arisztotelesz', 'falanx'], ['arisztotelesz', 'hellenizmus'], ['arisztotelesz', 'alexandria'], ['polisz', 'falanx'], ['polisz', 'filozofia'], ['polisz', 'hellenizmus'], ['polisz', 'alexandria'], ['arisztokracia', 'falanx'], ['arisztokracia', 'filozofia'], ['arisztokracia', 'hellenizmus'], ['arisztokracia', 'alexandria'], ['demosz', 'falanx'], ['demosz', 'filozofia'], ['demosz', 'hellenizmus'], ['demosz', 'alexandria'], ['demokracia', 'falanx'], ['demokracia', 'filozofia'], ['demokracia', 'hellenizmus'], ['demokracia', 'alexandria'], ['falanx', 'filozofia']];

  const deck = { id: 'gorogorszag', title: 'Az ókori Görögország', main: 'athen', threads, connectors, cards, effects, links: L, essays, hyphens, proper, images, valueIgnore };
  if (typeof module === 'object' && module.exports) module.exports = deck;
  else (root.DECKS = root.DECKS || {})[deck.id] = deck;
})(typeof window !== 'undefined' ? window : globalThis);
