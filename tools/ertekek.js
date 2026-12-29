// A lapok értéke a kapcsolatok számából: a fő lap 0, a többi 1-3 (kevés kapcsolat = több pont)
// és a szimulációból legfeljebb ±1 igazítás (tools/paklik/fix.json, a görög paklinál a GOROG_FIX alább).
// node tools/ertekek.js        -> kiírja az értékeket és a különbségeket
// node tools/ertekek.js --write -> a görög pakliba beírja (a másik kettőt a tools/paklik/gen.js írja)
const fs = require('fs'), path = require('path');
const E = require('../js/engine.js');
const MAIN = { gorogorszag: 'athen', anjouk: 'karoly', hunyadiak: 'matyas', xxiszazad: 'eu', hideghaboru: 'hideghaboru' };
const FIX = { gorogorszag: require('./paklik/gorog_fix.json'), ...require('./paklik/fix.json') };
// valueIgnore: ezek a párok illenek, de az értékbe nem számítanak (Anjouk: a közös négyes új sarokkapcsolatai).
const ignored = (deck, a, b) => (deck.valueIgnore || []).some(p => p.includes(a.id) && p.includes(b.id));
const links = (deck, c) => deck.cards.filter(o => o !== c && E.match(o, c).length && !ignored(deck, o, c)).length;
/** A szabály szerinti érték (igazítás nélkül). */
function ruleValue(deck, c) {
  if (c.id === MAIN[deck.id]) return 0;
  const n = links(deck, c), base = n <= 4 ? 3 : n <= 6 ? 2 : 1;
  return base;
}
const finalValue = (deck, c, fix = (FIX[deck.id] || {})[c.id] || 0) => (c.id === MAIN[deck.id] ? 0 : Math.max(1, Math.min(3, ruleValue(deck, c) + fix)));
module.exports = { MAIN, FIX, links, ruleValue, finalValue };

if (require.main === module) {
  for (const id of Object.keys(MAIN)) {
    const deck = require(`../data/${id}.js`);
    const diff = deck.cards.filter(c => c.value !== finalValue(deck, c));
    console.log(id, diff.length ? diff.map(c => `${c.id} ${c.value}->${finalValue(deck, c)}`).join(', ') : 'rendben');
    if (id === 'gorogorszag' && process.argv.includes('--write') && diff.length) {
      const f = path.join(__dirname, '../data/gorogorszag.js');
      let s = fs.readFileSync(f, 'utf8');
      for (const c of diff) s = s.replace(new RegExp("(card\\('" + c.id + "', '[^']*', '[^']*', '[^']*', )\\d"), `$1${finalValue(deck, c)}`);
      fs.writeFileSync(f, s);
    }
  }
}
