// LODESTONE sim — polarity tactics. Iron units are dragged by the
// lodestones, wooden units are immune. Pull distance = 7 - mass.
// Collision damage = tiles dragged x 4 into spikes/walls.
// Every number printed on the cover comes from pricedOptions().
(function (g) {
  'use strict';
  function pullTiles(mass) { return 7 - mass; }
  function collision(tiles) { return tiles * 4; }

  function initialState() {
    return {
      turn: 7, map: 41, charge: 3, chargeMax: 5, polarity: 'N',
      units: [
        { id: 'bram', name: 'BRAM', side: 'you', material: 'iron', mass: 4,
          hp: 26, maxHp: 26, col: 3, row: 3, role: 'knight' },
        { id: 'wren', name: 'WREN', side: 'you', material: 'wood', mass: 1,
          hp: 18, maxHp: 18, col: 0, row: 1, role: 'archer' },
        { id: 'pip', name: 'PIP', side: 'you', material: 'wood', mass: 2,
          hp: 16, maxHp: 16, col: 1, row: 5, role: 'sapper' },
        { id: 'maw', name: 'IRON MAW', side: 'foe', material: 'iron', mass: 3,
          hp: 62, maxHp: 62, col: 6, row: 1, role: 'boss' },
        { id: 'hound', name: 'HOUND', side: 'foe', material: 'iron', mass: 5,
          hp: 12, maxHp: 12, col: 7, row: 5, role: 'hound' },
        { id: 'brute', name: 'BRUTE', side: 'foe', material: 'iron', mass: 6,
          hp: 24, maxHp: 24, col: 6, row: 3, role: 'brute' }
      ],
      intents: [
        { who: 'IRON MAW', text: 'magnetise: drags BRAM 3, bite', dmg: 14 },
        { who: 'HOUND', text: 'overwatch shot on dragged iron', dmg: 9 },
        { who: 'BRUTE', text: 'advances, chain yank', dmg: 7 }
      ]
    };
  }

  function unit(s, id) { return s.units.filter(function (u) { return u.id === id; })[0]; }

  // The three priced decisions on the cover. Exact, no dice, no hit%.
  function pricedOptions(s) {
    var maw = unit(s, 'maw'), bram = unit(s, 'bram'), wren = unit(s, 'wren'),
        hound = unit(s, 'hound');
    var mawPull = pullTiles(maw.mass);            // 4
    var mawCrash = collision(mawPull);            // 16 into the spike pit
    var bramPull = pullTiles(bram.mass);          // 3
    var overwatch = 9;                            // hound intent, printed
    var pushTiles = 2, pushCrash = collision(pushTiles); // 8 into east wall
    var wrenShot = 9;                             // line opens after push
    return [
      { key: '1', name: 'FLIP NORTH — PULL',
        line: 'MAW drags ' + mawPull + ' to spikes −' + mawCrash +
          ' (' + maw.hp + '→' + (maw.hp - mawCrash) + ')',
        price: 'price: BRAM drags ' + bramPull + ', overwatch −' + overwatch +
          ' (' + bram.hp + '→' + (bram.hp - overwatch) + ')',
        plan: 'plan: WREN (wood) shoots MAW −7 → ' +
          (maw.hp - mawCrash - 7) },
      { key: '2', name: 'FLIP SOUTH — PUSH · 2⚡',
        line: 'MAW pushed ' + pushTiles + ', wall −' + pushCrash +
          ' (' + maw.hp + '→' + (maw.hp - pushCrash) + '), HOUND −8→' + (hound.hp - 8),
        price: 'price: charge ' + s.charge + '→' + (s.charge - 2) + ', BRAM shield down',
        plan: 'plan: WREN line opens, shot −' + wrenShot + ' → MAW ' +
          (maw.hp - pushCrash - wrenShot) },
      { key: '3', name: 'ANCHOR BRAM, PULL · 1⚡',
        line: 'BRAM anchored, MAW drags ' + mawPull + ' −' + mawCrash +
          ' (' + maw.hp + '→' + (maw.hp - mawCrash) + ')',
        price: 'price: MAW by WREN, bite −13 (' + wren.hp + '→' + (wren.hp - 13) + '), ' + s.charge + '→' + (s.charge - 1) + '⚡',
        plan: 'plan: PIP grounds the plate, next flip is free' }
    ];
  }

  // Blind END TURN is negative-EV: the Maw magnetises first.
  function blindEndTurn(s) {
    var bram = unit(s, 'bram');
    return { text: 'blind END TURN: MAW magnetises, BRAM drags 3 into the jaws −14 (' +
      bram.hp + '→' + (bram.hp - 14) + '), HOUND overwatch −9 after',
      bramHp: bram.hp - 14 - 9 };
  }

  function applyOption(s, idx) {
    var n = JSON.parse(JSON.stringify(s));
    var maw = unit(n, 'maw'), bram = unit(n, 'bram'), wren = unit(n, 'wren'),
        hound = unit(n, 'hound');
    if (idx === 0) { maw.hp -= 16; maw.col -= 4; bram.hp -= 9; bram.col -= 3; n.polarity = 'N'; }
    if (idx === 1) { maw.hp -= 8; maw.col += 2; hound.hp -= 8; bram.col += 1; n.charge -= 2; n.polarity = 'S'; }
    if (idx === 2) { maw.hp -= 16; maw.col -= 4; n.charge -= 1; n.polarity = 'N'; }
    n.turn += 1; n.resolved = idx;
    return n;
  }

  g.LODE_SIM = { initialState: initialState, pricedOptions: pricedOptions,
    blindEndTurn: blindEndTurn, applyOption: applyOption,
    pullTiles: pullTiles, collision: collision };
  if (typeof module !== 'undefined') module.exports = g.LODE_SIM;
})(typeof window !== 'undefined' ? window : globalThis);
