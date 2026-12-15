// LODESTONE data — honest scale arrays; counts printed on the cover
// are the lengths of these arrays (verified in node before shipping).
(function (g) {
  'use strict';
  function range(n, fn) { var a = []; for (var i = 0; i < n; i++) a.push(fn(i)); return a; }
  var FORGES = ['North Forge', 'Saltworks', 'Bell Foundry', 'Ironmere', 'Copperdeep',
    'Storm Anvil', 'Glass Kiln', 'Last Lodestone'];
  var CLASS_ROOTS = ['Knight', 'Archer', 'Sapper', 'Warden', 'Lancer', 'Tinker', 'Bard',
    'Mason', 'Falconer', 'Pikeman', 'Alchemist', 'Scout', 'Duelist', 'Herbalist'];
  var CLASSES = [];
  CLASS_ROOTS.forEach(function (r) {
    CLASSES.push({ name: r + ' (iron)', material: 'iron', mass: 3 + (CLASSES.length % 3) });
    CLASSES.push({ name: r + ' (wood)', material: 'wood', mass: 1 + (CLASSES.length % 2) });
  });
  var SKILL_VERBS = ['Flip', 'Anchor', 'Repulse', 'Ground', 'Chain', 'Sling', 'Pin',
    'Scatter', 'Weld', 'Demagnetise', 'Overcharge', 'Shield'];
  var SKILLS = range(144, function (i) {
    return { name: SKILL_VERBS[i % 12] + ' ' + (Math.floor(i / 12) + 1),
      charge: 1 + (i % 3), tier: 1 + Math.floor(i / 48) };
  });
  var MAPS = range(96, function (i) {
    return { forge: FORGES[i % 8], index: Math.floor(i / 8) + 1,
      cols: 8 + (i % 3), rows: 6 + (i % 2), spikes: 2 + (i % 5) };
  });
  var RELICS = range(72, function (i) {
    return { name: 'Relic ' + (i + 1), pole: i % 2 ? 'S' : 'N', bonus: 1 + (i % 4) };
  });
  var BOSSES = range(20, function (i) {
    return { name: ['Iron Maw', 'Bell Golem', 'Chain Saint', 'Anvil Widow'][i % 4] + ' ' +
      (Math.floor(i / 4) + 1), hp: 48 + i * 3, mass: 3 + (i % 3) };
  });
  var TERRAINS = range(28, function (i) {
    return { name: ['spike pit', 'wood crate', 'copper plate', 'salt flat', 'bell tower',
      'chain post', 'glass shard'][i % 7] + ' ' + (Math.floor(i / 7) + 1),
      blocksPull: i % 7 === 1, conducts: i % 7 === 2 };
  });
  var STARS = range(264, function (i) { return { map: i % 96, star: (i % 3) + 1 }; });
  g.LODE_DATA = { FORGES: FORGES, CLASSES: CLASSES, SKILLS: SKILLS, MAPS: MAPS,
    RELICS: RELICS, BOSSES: BOSSES, TERRAINS: TERRAINS, STARS: STARS };
  if (typeof module !== 'undefined') module.exports = g.LODE_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
