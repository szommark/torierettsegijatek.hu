// A lapok csoportosítása a képességük szerint (elemzéshez, egyensúlyhoz).
const TYPES = [
  { id: 'parbaj', name: 'Párbaj', desc: 'Megtámad egy ellenfelet: a célpont kiesik vagy kimarad.' },
  { id: 'buntetes', name: 'Büntetés párbaj nélkül', desc: 'Egy vagy több ellenfél biztosan veszít lapot vagy kört, vagy a lapok értéke dönt.' },
  { id: 'vedekezes', name: 'Védekezés', desc: 'Pajzs vagy védettség a következő hatások ellen.' },
  { id: 'pont', name: 'Pontszerző', desc: 'Plusz pont az érintett lapokért.' },
  { id: 'duplazo', name: 'Duplázó', desc: 'Gazdaság lap: kétszer számít a megnevezett érintett lapok értéke.' },
  { id: 'tempo', name: 'Plusz lépés', desc: 'Még egy lap kijátszása, vagy egy másik képesség újbóli használata.' },
  { id: 'kez', name: 'Kéz és pakli', desc: 'Lapcsere, lap elvétele az asztalról vagy a dobópakliból, a pakli vagy egy ellenfél lapjának megnézése.' },
  { id: 'nincs', name: 'Nincs képesség', desc: 'Csak a kategóriája (kultúra) vagy a négyese ad bónuszt, vagy semmi.' },
];
const CARDS = {
  gorogorszag: {
    nagy_sandor: 'parbaj', falanx: 'parbaj', sztrategosz: 'parbaj',
    cserepszavazas: 'buntetes', nepgyules: 'buntetes',
    ev490: 'vedekezes',
    periklesz: 'tempo',
    kleiszthenesz: 'kez', ev508: 'kez', herodotosz: 'kez',
  },
  anjouk: {
    banderium: 'parbaj', e1396: 'parbaj',
    nikapoly: 'buntetes', e1301: 'buntetes',
    zsigmond: 'vedekezes', nemesi_jogok: 'vedekezes', vegvar: 'vedekezes', e1335: 'vedekezes',
    karoly: 'pont', szent_korona: 'pont', korona_tan: 'pont', visegrad: 'pont',
    aranyforint: 'duplazo', regale: 'duplazo', kapuado: 'duplazo', kilenced: 'duplazo',
    lajos: 'tempo',
    perszonalunio: 'kez', kepes_kronika: 'kez', e1308: 'kez', e1351: 'kez', lengyelorszag: 'kez',
  },
  hunyadiak: {
    hunyadi_janos: 'parbaj', szpahi: 'parbaj', janicsar: 'parbaj', fekete_sereg: 'parbaj', zsoldos: 'parbaj',
    e1443: 'parbaj', e1453: 'parbaj', kenyermezo: 'parbaj',
    e1444: 'buntetes', varna: 'buntetes', csehorszag: 'buntetes',
    szekervar: 'vedekezes', nandorfehervar: 'vedekezes',
    szent_korona: 'pont', oszman: 'pont', osztrak: 'pont', e1456: 'pont',
    hadiado: 'duplazo', fustpenz: 'duplazo',
    matyas: 'tempo', kormanyzo: 'tempo', e1458: 'tempo',
    szultan: 'kez', corvina: 'kez', kolozsvar: 'kez',
  },
};
const typeOf = (deck, id) => (CARDS[deck] || {})[id] || 'nincs';
if (typeof module !== 'undefined') module.exports = { TYPES, CARDS, typeOf };
