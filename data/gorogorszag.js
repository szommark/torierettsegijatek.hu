/*
 * Pakli: Az ókori Görögország (forrás: kategóriák.xlsx)
 *
 * BUBORÉKOK (tokens)  "SZÁL:MÉRET"
 *   szín  = szál (történelmi téma)
 *   méret = szerep
 *     ring (gyűrű)  <->  dot (pötty)   egész - rész kapcsolat
 *     disc (korong) <->  disc          egyenrangú kapcsolat
 *   Két lap akkor illeszkedik, ha van azonos színű, egymásba illő buborékjuk.
 *
 * Minden illeszkedő párhoz tartoznia kell egy mondatnak a "links" részben.
 * Ellenőrzés:  node tools/test.js
 */
(function (root) {
  const threads = {
    A: { name: 'Athén', letter: 'Α', color: '#1f63c4' },
    T: { name: 'Társadalom', letter: 'Τ', color: '#d79a00' },
    D: { name: 'Demokrácia', letter: 'Δ', color: '#2b8a3e' },
    K: { name: 'Klasszikus kor', letter: 'Κ', color: '#e4631c' },
    P: { name: 'Perzsa háborúk', letter: 'Π', color: '#b3142c' },
    F: { name: 'Filozófia', letter: 'Φ', color: '#6f3fc4' },
    H: { name: 'Hellenizmus', letter: 'Η', color: '#0e9db3' }
  };

  const card = (id, name, type, cat, value, tokens, effect, def, detail) =>
    ({ id, name, type, cat, value, tokens: tokens.split(' '), effect, def, detail });

  const cards = [
    // --- személyek ---
    card('kleiszthenesz', 'Kleiszthenész', 'személy', 'politika', 2, 'A:dot D:disc D:dot', 'reform',
      'Kleiszthenész athéni államférfi volt, aki átfogó reformokkal alakította át az államot.',
      'Kleiszthenész a polgárokat lakóhelyük szerint osztotta új egységekbe, és ezzel gyengítette a nemzetségek befolyását.'),
    card('periklesz', 'Periklész', 'személy', 'politika', 2, 'A:dot D:disc K:disc P:dot', 'napidij',
      'Periklész Athén vezető politikusa volt a Kr. e. V. század közepén.',
      'Periklész bevezette a napidíjat, hogy a szegényebb polgárok is viselhessenek hivatalt.'),
    card('nagy_sandor', 'Nagy Sándor', 'személy', 'hadi', 3, 'H:ring', 'hoditas',
      'Nagy Sándor makedón király volt, aki meghódította a Perzsa Birodalmat.',
      'Nagy Sándor birodalma a halála (Kr. e. 323) után részekre bomlott.'),
    card('herodotosz', 'Hérodotosz', 'személy', 'kultúra', 1, 'K:disc P:disc', null,
      'Hérodotosz görög történetíró volt, akit a történetírás atyjaként emlegetünk.',
      'Hérodotosz a saját élményeit és a mások elbeszéléseit egyaránt feljegyezte.'),
    card('platon', 'Platón', 'személy', 'kultúra', 2, 'F:disc', null,
      'Platón athéni filozófus, Szókratész tanítványa volt.',
      'Platón Athénban alapította meg iskoláját, az Akadémiát.'),
    card('arisztotelesz', 'Arisztotelész', 'személy', 'kultúra', 2, 'F:disc H:dot', null,
      'Arisztotelész az ókor egyik legsokoldalúbb tudósa és filozófusa volt.',
      'Arisztotelész munkássága a logikától a természettudományokon át a politikáig terjedt.'),

    // --- fogalmak: társadalom ---
    card('varosallam', 'Városállam', 'fogalom', 'társadalom', 2, 'A:dot T:disc', null,
      'A városállam egy városból és a környező földekből álló, önálló állam.',
      'A hegyekkel tagolt görög területeken egységes birodalom helyett sok kis városállam jött létre.'),
    card('polisz', 'Polisz', 'fogalom', 'társadalom', 1, 'A:dot T:disc F:disc', null,
      'A polisz a görög polgárok önkormányzattal rendelkező közössége volt.',
      'A polisz teljes jogú tagjai csak a szabad, felnőtt férfi polgárok voltak.'),
    card('arisztokracia', 'Arisztokrácia', 'fogalom', 'társadalom', 2, 'A:dot T:disc D:dot', null,
      'Az arisztokrácia a társadalom vezető rétege, a görög szó jelentése: a legjobbak uralma.',
      'Az arisztokrácia hatalma a földbirtokon és az előkelő származáson alapult.'),
    card('demosz', 'Démosz', 'fogalom', 'társadalom', 1, 'A:dot T:disc D:disc', null,
      'A démosz a köznépet jelentette: főként parasztokat, kézműveseket és kereskedőket.',
      'A démosz a hadseregben betöltött szerepe miatt egyre több jogot követelt.'),
    card('demokracia', 'Demokrácia', 'fogalom', 'társadalom', 0, 'A:dot T:disc D:disc D:dot', null,
      'A demokrácia népuralmat jelent: a döntéseket a polgárok közössége hozza.',
      'A demokráciában a nők, a rabszolgák és a betelepült idegenek (metoikoszok) nem vehettek részt a döntésekben.'),

    // --- fogalmak: politika, hadi, kultúra ---
    card('nepgyules', 'Népgyűlés', 'fogalom', 'politika', 2, 'A:dot D:disc', 'nepgyules',
      'A népgyűlés az athéni állam legfőbb döntéshozó szerve volt.',
      'A népgyűlésen minden felnőtt férfi polgár felszólalhatott és szavazhatott.'),
    card('cserepszavazas', 'Cserépszavazás', 'fogalom', 'politika', 1, 'A:dot D:disc D:dot', 'szamuzetes',
      'A cserépszavazás a zsarnokság megelőzésére szolgált.',
      'Cserépszavazással tíz évre száműzték azt a polgárt, akit elég sokan veszélyesnek ítéltek.'),
    card('falanx', 'Falanx', 'fogalom', 'hadi', 2, 'P:disc H:dot', 'roham',
      'A falanx zárt, több sor mély nehézgyalogos alakzat volt.',
      'A falanx ereje a fegyelemben és az egymást fedező pajzsokban rejlett.'),
    card('sztrategosz', 'Sztratégosz', 'fogalom', 'hadi', 2, 'A:dot P:disc P:ring', 'parancs',
      'A sztratégosz választott athéni hadvezér volt.',
      'Évente tíz sztratégoszt választottak, és a tisztséget többször is be lehetett tölteni.'),
    card('filozofia', 'Filozófia', 'fogalom', 'kultúra', 0, 'K:disc F:disc H:disc', null,
      'A filozófia a világ és az ember ésszerű magyarázatára törekszik.',
      'A görög gondolkodók a mítoszok helyett érvekkel próbálták megmagyarázni a világot.'),
    card('hellenizmus', 'Hellenizmus', 'fogalom', 'kultúra', 2, 'H:dot H:disc', null,
      'A hellenizmus a görög és a keleti kultúra összeolvadásának kora.',
      'A hellenizmus korában a görög nyelv a Földközi-tenger keleti térségének közös nyelvévé vált.'),

    // --- évszámok ---
    card('ev490', 'Kr. e. 490', 'évszám', 'hadi', 3, 'A:dot P:disc', 'pajzs',
      'Kr. e. 490-ben a görögök Marathónnál legyőzték a perzsa sereget.',
      'A marathóni győzelem megerősítette a polgárok önbizalmát.'),
    card('ev508', 'Kr. e. 508', 'évszám', 'politika', 2, 'A:dot D:ring', 'csere',
      'Kr. e. 508-ban új korszak kezdődött az athéni állam történetében.',
      'A Kr. e. 508-ban kialakított rend a származás helyett a lakóhelyre épült.'),
    card('ev5sz', 'Kr. e. V. század', 'évszám', 'kultúra', 1, 'A:dot K:disc', null,
      'A Kr. e. V. század a klasszikus görög kultúra virágkora volt.',
      'A Kr. e. V. században alkotott többek között Szophoklész, a drámaíró és Pheidiasz, a szobrász.'),

    // --- helyszínek ---
    card('athen', 'Athén', 'helyszín', 'helyszín', 0, 'A:ring', null,
      'Athén az Attikai-félsziget vezető városa volt.',
      'Athén gazdagságát a kereskedelem, a kézművesség és az ezüstbányák is növelték.'),
    card('alexandria', 'Alexandria', 'helyszín', 'helyszín', 3, 'H:dot H:disc', null,
      'Alexandria egyiptomi kikötőváros a Nílus deltájánál.',
      'Alexandria híres könyvtára a várost az ókori tudomány központjává tette.'),
    card('akropolisz', 'Akropolisz', 'helyszín', 'helyszín', 2, 'A:dot K:disc', null,
      'Az Akropolisz fellegvár és szent hely volt a város fölötti sziklán.',
      'Az Akropolisz legismertebb épülete a Parthenón, Pallasz Athéné temploma.')
  ];

  // A lapok egyedi hatásai. Csak akkor lépnek életbe, ha a lap egy csoporthoz kapcsolódik.
  const effects = {
    hoditas: { name: 'Hódítás', target: true,
      text: 'Párbaj 3-as erővel. A célpont felfedi a legerősebb lapját. Ha 2 vagy több a különbség, kiesik a fordulóból; ha 1, kimarad.' },
    roham: { name: 'Roham', target: true,
      text: 'Párbaj 2-es erővel. Ha 2 a különbség, a célpont kiesik a fordulóból; ha 1, kimarad.' },
    parancs: { name: 'Parancs', target: true,
      text: 'Párbaj. Az ereje 2, és minden érintett hadi lap után +1.' },
    pajzs: { name: 'Marathóni győzelem',
      text: 'Pajzsot kapsz: a következő ellened irányuló hatás nem érvényesül.' },
    szamuzetes: { name: 'Száműzetés', target: true,
      text: 'A célpont egy véletlen lapja a pakli aljára kerül, és a következő körében csak lapot húz, nem játszik ki.' },
    nepgyules: { name: 'Szavazás', target: true,
      text: 'A népgyűlés a legtöbb pontot szerző ellenfél ellen dönt: a következő körében csak lapot húz.' },
    reform: { name: 'Területi reform',
      text: 'Mindenki átad egy véletlen lapot a következő játékosnak, ahogy a reform is összekeverte a polgárokat.' },
    csere: { name: 'Új rend', target: true,
      text: 'Kicseréled a kezedben maradt lapot a célpont egy véletlen lapjával.' },
    napidij: { name: 'Napidíj',
      text: 'Húzol, és azonnal kijátszol még egy lapot.' }
  };

  const L = {};
  const link = (a, b, s) => { L[[a, b].sort().join('|')] = s; };

  // --- Athén (gyűrű) ---
  link('athen', 'ev490', 'Athén serege Kr. e. 490-ben Marathónnál megállította a perzsa támadást.');
  link('athen', 'ev508', 'Athén államrendjét Kr. e. 508-ban alakították át a demokrácia irányába.');
  link('athen', 'ev5sz', 'Athén a Kr. e. V. században élte fénykorát, ekkor vált Görögország vezető hatalmává.');
  link('athen', 'akropolisz', 'Athén fölé magasodik az Akropolisz, a város vallási központja.');
  link('athen', 'periklesz', 'Athén politikai életét Periklész irányította a legnagyobb virágzás idején.');
  link('athen', 'kleiszthenesz', 'Athén demokratikus berendezkedésének alapjait Kleiszthenész teremtette meg.');
  link('athen', 'varosallam', 'Athén az egyik legnagyobb és legjelentősebb görög városállam volt.');
  link('athen', 'polisz', 'Athén polisz volt: ügyeiről a polgárok közössége maga döntött.');
  link('athen', 'arisztokracia', 'Athén irányítása kezdetben az arisztokrácia kezében volt.');
  link('athen', 'demosz', 'Athén társadalmában a démosz hosszú küzdelemmel szerzett beleszólást a politikába.');
  link('athen', 'demokracia', 'Athénban alakult ki az ókori demokrácia legismertebb formája.');
  link('athen', 'sztrategosz', 'Athén hadseregét és flottáját a választott sztratégoszok vezették.');
  link('athen', 'nepgyules', 'Athénban a legfontosabb kérdésekről, például a háborúról és a békéről a népgyűlés döntött.');
  link('athen', 'cserepszavazas', 'Athénban cserépszavazással távolíthatták el a hatalomra törő politikusokat.');

  // --- Társadalom (korongok) ---
  link('varosallam', 'polisz', 'A görögök a városállamot polisznak nevezték.');
  link('varosallam', 'arisztokracia', 'A városállamok élén eredetileg az arisztokrácia tagjai álltak.');
  link('varosallam', 'demosz', 'A városállam lakosságának nagy részét a démosz alkotta.');
  link('varosallam', 'demokracia', 'A városállam kis mérete tette lehetővé, hogy a demokrácia közvetlen legyen.');
  link('polisz', 'arisztokracia', 'A polisz vezetését a földbirtokos arisztokrácia igyekezett a kezében tartani.');
  link('polisz', 'demosz', 'A poliszban a démosz tagjai is polgárok voltak, de kezdetben kevés politikai joguk volt.');
  link('polisz', 'demokracia', 'A polisz egyik lehetséges államformája a demokrácia volt.');
  link('arisztokracia', 'demosz', 'Az arisztokrácia és a démosz küzdelme határozta meg a korai athéni belpolitikát.');
  link('arisztokracia', 'demokracia', 'Az arisztokrácia előjogainak visszaszorulása nyitotta meg az utat a demokrácia előtt.');
  link('demosz', 'demokracia', 'A démosz szóból ered a demokrácia elnevezése, amelynek jelentése népuralom.');

  // --- Demokrácia: Kr. e. 508 (gyűrű) ---
  link('ev508', 'kleiszthenesz', 'Kr. e. 508-ban Kleiszthenész vezette be a reformjait.');
  link('ev508', 'cserepszavazas', 'Kr. e. 508 reformjaihoz köti a hagyomány a cserépszavazás bevezetését.');
  link('ev508', 'demokracia', 'Kr. e. 508-tól számítjuk az athéni demokrácia kialakulását.');
  link('ev508', 'arisztokracia', 'Kr. e. 508 reformjai megtörték az arisztokrácia politikai túlsúlyát.');

  // --- Demokrácia (korongok) ---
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
  link('kleiszthenesz', 'periklesz', 'Kleiszthenész művét Periklész fejlesztette tovább.');
  link('kleiszthenesz', 'demosz', 'Kleiszthenész a démosz támogatásával valósította meg terveit.');
  link('periklesz', 'demosz', 'Periklész a démosz szegényebb tagjai számára is lehetővé tette a hivatalviselést.');

  // --- Klasszikus kor (korongok) ---
  link('ev5sz', 'akropolisz', 'A Kr. e. V. században épültek fel az Akropolisz ma is látható templomai.');
  link('ev5sz', 'periklesz', 'A Kr. e. V. század közepét Periklész koraként is emlegetjük.');
  link('ev5sz', 'herodotosz', 'A Kr. e. V. században írta meg művét Hérodotosz.');
  link('ev5sz', 'filozofia', 'A Kr. e. V. században a filozófia érdeklődése a természetről az ember felé fordult.');
  link('akropolisz', 'periklesz', 'Az Akropolisz újjáépítését Periklész kezdeményezte.');
  link('akropolisz', 'herodotosz', 'Az Akropolisz perzsa feldúlásáról Hérodotosz is beszámolt.');
  link('akropolisz', 'filozofia', 'Az Akropolisz épületeinek arányossága és a filozófia egyaránt a rend és az ésszerűség görög eszményét tükrözi.');
  link('periklesz', 'herodotosz', 'Periklész Athénjában Hérodotosz is megfordult.');
  link('periklesz', 'filozofia', 'Periklész környezetéhez a filozófia művelői is hozzátartoztak.');
  link('herodotosz', 'filozofia', 'Hérodotosz kérdező, okokat kereső szemlélete rokon a filozófia gondolkodásmódjával.');

  // --- Perzsa háborúk (korongok és sztratégosz-gyűrű) ---
  link('ev490', 'falanx', 'Kr. e. 490-ben a falanx fegyelmezett rohama döntötte el a csatát.');
  link('ev490', 'sztrategosz', 'Kr. e. 490-ben az egyik sztratégosz, Miltiadész terve vezetett győzelemre.');
  link('ev490', 'herodotosz', 'Kr. e. 490 eseményeit Hérodotosz művéből ismerjük.');
  link('falanx', 'sztrategosz', 'A falanxot csatában a sztratégosz vezette.');
  link('falanx', 'herodotosz', 'A falanx harcait a perzsák ellen Hérodotosz is megörökítette.');
  link('sztrategosz', 'herodotosz', 'A sztratégoszok marathóni vitáját Hérodotosz írta le.');
  link('sztrategosz', 'periklesz', 'Sztratégoszként irányította Athént Periklész, akit tizenöt éven át minden évben újraválasztottak.');

  // --- Filozófia (korongok) ---
  link('filozofia', 'platon', 'A filozófia egyik legnagyobb hatású alakja Platón volt.');
  link('filozofia', 'arisztotelesz', 'A filozófia ismereteit Arisztotelész foglalta átfogó rendszerbe.');
  link('filozofia', 'polisz', 'A filozófia a polisz szabad vitáinak légkörében virágzott fel.');
  link('platon', 'arisztotelesz', 'Platón leghíresebb tanítványa Arisztotelész volt.');
  link('platon', 'polisz', 'Platón Az állam című művében az eszményi polisz berendezkedését írta le.');
  link('arisztotelesz', 'polisz', 'Arisztotelész szerint az ember természeténél fogva a poliszban élő, közösségi lény.');

  // --- Hellenizmus: Nagy Sándor (gyűrű) ---
  link('nagy_sandor', 'falanx', 'Nagy Sándor seregének magját a hosszú lándzsás makedón falanx alkotta.');
  link('nagy_sandor', 'arisztotelesz', 'Nagy Sándor nevelője Arisztotelész volt.');
  link('nagy_sandor', 'alexandria', 'Nagy Sándor alapította az egyiptomi Alexandriát.');
  link('nagy_sandor', 'hellenizmus', 'Nagy Sándor hódításai nyomán bontakozott ki a hellenizmus.');

  // --- Hellenizmus (korongok) ---
  link('hellenizmus', 'alexandria', 'A hellenizmus legfontosabb kulturális központja Alexandria volt.');
  link('hellenizmus', 'filozofia', 'A hellenizmus idején a filozófia a görög városokon túl, Keleten is elterjedt.');
  link('alexandria', 'filozofia', 'Alexandria tudósai között a filozófia művelői is ott voltak.');

  // Esszéfeladatok: a kulcslapok csak emlékeztetők, nem hivatalos pontozás.
  const essays = [
    { id: 'demokracia', title: 'Az athéni demokrácia',
      prompt: 'Mutasd be az athéni demokrácia kialakulását és működését!',
      keys: ['athen', 'ev508', 'kleiszthenesz', 'demokracia', 'nepgyules', 'cserepszavazas', 'periklesz', 'sztrategosz', 'demosz'],
      sample: [
        ['athen', 'varosallam', 'arisztokracia', 'demosz'],
        ['ev508', 'kleiszthenesz', 'cserepszavazas', 'demokracia'],
        ['sztrategosz', 'periklesz', 'nepgyules', null]
      ] },
    { id: 'kultura', title: 'A klasszikus görög kultúra',
      prompt: 'Mutasd be a görög kultúra virágkorát és legfontosabb alakjait!',
      keys: ['ev5sz', 'athen', 'akropolisz', 'periklesz', 'herodotosz', 'filozofia', 'platon', 'arisztotelesz'],
      sample: [
        ['varosallam', 'athen', 'ev5sz', 'akropolisz'],
        [null, 'periklesz', 'herodotosz', 'filozofia'],
        [null, 'polisz', 'arisztotelesz', 'platon']
      ] },
    { id: 'hellenizmus', title: 'Nagy Sándor és a hellenizmus',
      prompt: 'Mutasd be Nagy Sándor hódításait és azok kulturális következményeit!',
      keys: ['nagy_sandor', 'falanx', 'arisztotelesz', 'alexandria', 'hellenizmus', 'filozofia'],
      sample: [
        ['arisztotelesz', 'nagy_sandor', 'falanx'],
        ['filozofia', 'hellenizmus', 'alexandria']
      ] }
  ];

  const deck = { id: 'gorogorszag', title: 'Az ókori Görögország', threads, cards, effects, links: L, essays };
  if (typeof module === 'object' && module.exports) module.exports = deck;
  else (root.DECKS = root.DECKS || {})[deck.id] = deck;
})(typeof window !== 'undefined' ? window : globalThis);
