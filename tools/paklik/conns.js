// [connector id, thread, name] in the order of the solution rows
// quads: négyesek (negyedkörök a sarkokban). A társadalom lapjai maguktól négyest alkotnak (T), hacsak a pakli maga nem ad T négyest.
// Minden pakliban egy négyes van, több mint 4 lappal: bármely 4 lapja 2x2-ben teljes négyes (Anjouk: a társadalom és a gazdaság 8 lapja).
module.exports = {
  anjouk: {
    sol: 'sol_a.json',
    // A két régi négyes (társadalom, a király és a földesúr jövedelmei) közötti új sarokkapcsolatok: van mondatuk, de az értékbe nem számítanak.
    valueIgnore: [['aranyforint', 'fő- és köznemesség'], ['regálé', 'fő- és köznemesség'], ['kapuadó', 'fő- és köznemesség'], ['aranyforint', 'szabad királyi város'],
      ['regálé', 'szabad királyi város'], ['kapuadó', 'szabad királyi város'], ['kilenced', 'szabad királyi város'], ['kapuadó', 'bányaváros'], ['kilenced', 'bányaváros'],
      ['aranyforint', 'mezőváros'], ['regálé', 'mezőváros']],
    quads: { T: ['Társadalom és gazdaság', '#d79a00', ['fő- és köznemesség', 'szabad királyi város', 'bányaváros', 'mezőváros', 'aranyforint', 'regálé', 'kapuadó', 'kilenced']] },
    threads: { K: ['I. Károly kora', '#1f63c4'], L: ['Nagy Lajos kora', '#2b8a3e'], Z: ['Zsigmond kora', '#b3142c'], S: ['Szent Korona', '#6f3fc4'],
      G: ['Gazdaság', '#e4631c'], B: ['Bandérium', '#d6418f'], T: ['Társadalom', '#d79a00'] },
    rows: [['L1', 'L', 'Nagy Lajos udvara'], ['G1', 'G', 'A király bevételei'], ['K1', 'K', 'A visegrádi királytalálkozó'], ['L2', 'L', 'Az 1351-es törvények'],
      ['Z1', 'Z', 'Az oszmán veszély'], ['G2', 'G', 'A nemesfémek'], ['S1', 'S', 'Küzdelem a trónért'], ['L3', 'L', 'Két ország, egy király'], ['G3', 'G', 'A jobbágyok terhei'],
      ['S2', 'S', 'Szent Korona-tan és ami hozzá tartozik'], ['B', 'B', 'Bandérium és ami hozzá tartozik'], ['K2', 'K', 'I. Károly és ami hozzá tartozik'], ['Z2', 'Z', 'Zsigmond és ami hozzá tartozik']]
  },
  hunyadiak: {
    sol: 'sol_h2.json',
    // A két régi négyes (Mátyás udvara és kincstára, Az Oszmán Birodalom) egy közös, 8 lapos négyes. Az új sarokkapcsolatok
    // a már meglévő Corvina – Oszmán Birodalom kivételével nem számítanak az értékbe.
    valueIgnore: [['szultán', 'Corvina'], ['szultán', 'rendkívüli hadiadó'], ['szultán', 'füstpénz'], ['szultán', 'Kolozsvár'],
      ['szpáhi', 'Corvina'], ['szpáhi', 'rendkívüli hadiadó'], ['szpáhi', 'füstpénz'], ['szpáhi', 'Kolozsvár'],
      ['janicsár', 'Corvina'], ['janicsár', 'rendkívüli hadiadó'], ['janicsár', 'füstpénz'], ['janicsár', 'Kolozsvár'],
      ['rendkívüli hadiadó', 'Oszmán Birodalom'], ['füstpénz', 'Oszmán Birodalom'], ['Kolozsvár', 'Oszmán Birodalom']],
    quads: { U: ['Mátyás állama és az Oszmán Birodalom', '#d79a00', ['Corvina', 'Kolozsvár', 'rendkívüli hadiadó', 'füstpénz', 'janicsár', 'szpáhi', 'szultán', 'Oszmán Birodalom']] },
    threads: { H: ['Hunyadi János', '#1f63c4'], M: ['Mátyás kora', '#2b8a3e'], F: ['Fekete sereg', '#3b4252'], O: ['Oszmánok', '#b3142c'],
      V: ['Harcmodor', '#e4631c'], A: ['Adók', '#0e9db3'], K: ['Kolozsvár', '#d6418f'], N: ['Nyugati hódítás', '#6f3fc4'] },
    rows: [['F1', 'F', 'Mátyás hadserege és jövedelmei'], ['H1', 'H', 'A csata vezérei'], ['V1', 'V', 'Szekérvár a hadjáratban'], ['M1', 'M', 'A reneszánsz udvar'],
      ['N', 'N', 'Nyugati hódítások'], ['F2', 'F', 'A huszita harcmodor'], ['H2', 'H', 'Hunyadi János és ami hozzá tartozik'], ['F3', 'F', 'A fekete sereg és ami hozzá tartozik'],
      ['A', 'A', 'A füstpénz és ami hozzá tartozik'], ['M2', 'M', 'Mátyás uralkodása'], ['O1', 'O', 'A szultán és hadserege'], ['K', 'K', 'Kolozsvár és ami hozzá tartozik'],
      ['O2', 'O', 'Az Oszmán Birodalom és ami hozzá tartozik'], ['M3', 'M', 'Mátyás trónja és koronája'], ['V2', 'V', 'Ostromok'], ['H3', 'H', 'Győzelem és vereség a Balkánon']]
  },
  // python solve.py "XXI. század" sol_x.json 200 "Európai Tanács|Európai Unió Tanácsa|Európai Parlament|Európai Bizottság|Brüsszel"
  // A négyes lapjai sarokkal illenek egymáshoz; buborék köztük csak a kiemelt párokhoz kell.
  // Egy szálon (színen) belül minden csatlakozó más helyen van (0, ±1, ±2), különben két csatlakozó lapjai egymáshoz is illenének.
  xxiszazad: {
    sol: 'sol_x.json',
    quads: { U: ['Az unió intézményei', '#d79a00', ['Európai Tanács', 'Európai Unió Tanácsa', 'Európai Parlament', 'Európai Bizottság', 'Brüsszel']] },
    threads: { E: ['Az Európai Unió', '#1f63c4'], M: ['Magyar politika', '#b3142c'], P: ['Parlament és Tanács', '#6f3fc4'],
      B: ['Az Európai Bizottság', '#e4631c'], I: ['Integráció', '#2b8a3e'] },
    rows: [['M1', 'M', 'Az Alaptörvény és a demokrácia'], ['E1', 'E', 'A gazdasági és pénzügyi unió'], ['E2', 'E', 'Az Európai Unió és ami hozzá tartozik'],
      ['M2', 'M', 'Gyurcsány Ferenc és ami hozzá tartozik'], ['P1', 'P', 'Az Európai Parlament és ami hozzá tartozik'], ['I', 'I', 'Az integráció és ami hozzá tartozik'],
      ['P2', 'P', 'Az Európai Tanács és ami hozzá tartozik'], ['B', 'B', 'Az Európai Bizottság és ami hozzá tartozik'], ['M3', 'M', 'Az 1999-es NATO-csatlakozás'],
      ['E3', 'E', 'A 2004-es csatlakozás']]
  },
  // py solve.py "Hidegháború" sol_h.json 200 "NATO|Varsói Szerződés|1949|1955|NSZK|NDK"
  // Egy szálon belül minden csatlakozó más helyen van (a csillagoké ±1, a többi 0 vagy ±2).
  hideghaboru: {
    sol: 'sol_h.json',
    quads: { N: ['Két Németország, két tömb', '#d79a00', ['NATO', 'Varsói Szerződés', '1949', '1955', 'NSZK', 'NDK']] },
    threads: { H: ['A hidegháború', '#1f63c4'], V: ['Válságok', '#b3142c'], B: ['Berlin', '#3b4252'], T: ['Tömbök', '#6f3fc4'],
      M: ['Megszállás', '#d6418f'], A: ['Ázsia', '#2b8a3e'], D: ['Dekolonizáció', '#e4631c'] },
    rows: [['H1', 'H', 'A hidegháború kezdete'], ['V1', 'V', 'A szuperhatalmak válsággócai'], ['H2', 'H', 'A két pólus'], ['T1', 'T', 'Hruscsov és a szovjet tömb'],
      ['M1', 'M', 'Szövetséges ellenőrzés'], ['A1', 'A', 'Felszabadulás a gyarmati uralom alól'], ['D1', 'D', 'A Közel-Kelet'], ['H3', 'H', 'Az új világrend 1945-ben'],
      ['V2', 'V', 'A kubai rakétaválság'], ['D2', 'D', 'A brit gyarmatbirodalom felbomlása'], ['A2', 'A', 'Kommunizmus Ázsiában'], ['B1', 'B', 'A berlini fal'],
      ['H4', 'H', 'A hidegháború és ami hozzá tartozik'], ['M2', 'M', 'A kitelepítés és ami hozzá tartozik'], ['T2', 'T', '1949 és ami hozzá tartozik'], ['B2', 'B', 'Berlin és ami hozzá tartozik']]
  }
};
