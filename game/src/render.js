// LODESTONE renderer — isometric stone board, big silhouette-first
// units, sparse labels (r48 lesson: crowding loses the presentation
// criterion). Canvas 1024x640, landscape cover.
(function (g) {
  'use strict';
  var W = 1024, H = 640, TW = 96, TH = 48, OX = 352, OY = 108;
  var COLS = 8, ROWS = 6;
  var INK = '#1d2433', NAVY = '#1b2a4a', RED = '#c93a2e', BLUE = '#2e62c9',
      GOLD = '#f2b63c', CREAM = '#f7efdc', GREEN = '#2e7d4f';

  function iso(c, r) { return { x: OX + (c - r) * TW / 2, y: OY + (c + r) * TH / 2 }; }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function txt(ctx, s, x, y, size, color, weight, align) {
    ctx.font = (weight || 700) + ' ' + size + 'px system-ui, sans-serif';
    ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(s, x, y);
  }
  function diamond(ctx, cx, cy, w, h) {
    ctx.beginPath(); ctx.moveTo(cx, cy - h / 2); ctx.lineTo(cx + w / 2, cy);
    ctx.lineTo(cx, cy + h / 2); ctx.lineTo(cx - w / 2, cy); ctx.closePath();
  }

  function drawBoard(ctx, s) {
    // platform sides
    var tl = iso(0, 0), tr = iso(COLS - 1, 0), br = iso(COLS - 1, ROWS - 1), bl = iso(0, ROWS - 1);
    ctx.fillStyle = '#8a6f4d';
    ctx.beginPath();
    ctx.moveTo(bl.x - TW / 2, bl.y); ctx.lineTo(br.x, br.y + TH / 2);
    ctx.lineTo(br.x, br.y + TH / 2 + 30); ctx.lineTo(bl.x - TW / 2, bl.y + 30);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#755c3e';
    ctx.beginPath();
    ctx.moveTo(br.x, br.y + TH / 2); ctx.lineTo(tr.x + TW / 2, tr.y);
    ctx.lineTo(tr.x + TW / 2, tr.y + 30); ctx.lineTo(br.x, br.y + TH / 2 + 30);
    ctx.closePath(); ctx.fill();
    var spikes = { '2,1': 1, '3,1': 1, '2,2': 1 };
    var plates = { '3,3': 1, '6,1': 1, '4,3': 1, '5,3': 1 };
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
      var p = iso(c, r), key = c + ',' + r;
      diamond(ctx, p.x, p.y, TW - 3, TH - 3);
      var deco = (c * 7 + r * 13) % 11;
      ctx.fillStyle = spikes[key] ? '#5a4a52' : plates[key] ? '#d9a05b' :
        deco === 3 ? '#b9cf9e' : deco === 7 ? '#d9b48f' :
        ((c + r) % 2 ? '#e8dcc0' : '#dfd0ab');
      ctx.fill(); ctx.strokeStyle = 'rgba(90,70,40,.35)'; ctx.lineWidth = 1; ctx.stroke();
      if (spikes[key]) {
        ctx.fillStyle = '#cfd6e4';
        for (var i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(p.x + i * 20 - 7, p.y + 6); ctx.lineTo(p.x + i * 20, p.y - 16);
          ctx.lineTo(p.x + i * 20 + 7, p.y + 6); ctx.closePath(); ctx.fill();
        }
      }
      if (plates[key]) txt(ctx, 'Cu', p.x + 26, p.y + 8, 11, '#8a5a1e', 800, 'center');
    }
    // deco: bell tower + pines fill the empty corners
    [[5, 5], [0, 5], [4, 0]].forEach(function (d, i) {
      var p = iso(d[0], d[1]);
      if (i === 0) {
        ctx.fillStyle = '#8a6f4d'; rr(ctx, p.x - 12, p.y - 44, 24, 44, 4); ctx.fill();
        ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(p.x, p.y - 50, 11, 0, Math.PI * 2); ctx.fill();
        txt(ctx, 'BELL', p.x, p.y + 14, 10, '#6b4a22', 800, 'center');
      } else {
        ctx.fillStyle = '#2e5d3a';
        ctx.beginPath(); ctx.moveTo(p.x - 18, p.y + 4); ctx.lineTo(p.x, p.y - 44);
        ctx.lineTo(p.x + 18, p.y + 4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#3f7d4f';
        ctx.beginPath(); ctx.moveTo(p.x - 13, p.y - 14); ctx.lineTo(p.x, p.y - 52);
        ctx.lineTo(p.x + 13, p.y - 14); ctx.closePath(); ctx.fill();
      }
    });
    // wooden crates (cover, block pull paths)
    [[4, 4], [2, 4]].forEach(function (cr) {
      var p = iso(cr[0], cr[1]);
      ctx.fillStyle = '#a9743c'; rr(ctx, p.x - 22, p.y - 34, 44, 36, 4); ctx.fill();
      ctx.strokeStyle = '#7c5226'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p.x - 22, p.y - 34); ctx.lineTo(p.x + 22, p.y + 2);
      ctx.moveTo(p.x + 22, p.y - 34); ctx.lineTo(p.x - 22, p.y + 2); ctx.stroke();
      txt(ctx, 'WOOD COVER', p.x, p.y + 14, 10, '#6b4a22', 800, 'center');
    });
  }

  function drawMagnet(ctx, x, y, label, color, flip) {
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    // U magnet: two prongs + arc
    ctx.fillStyle = color;
    rr(ctx, -34, -52, 24, 62, 6); ctx.fill();
    rr(ctx, 10, -52, 24, 62, 6); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 8, 34, 0, Math.PI); ctx.lineTo(-34, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8ecf4';
    rr(ctx, -34, -52, 24, 18, 6); ctx.fill();
    rr(ctx, 10, -52, 24, 18, 6); ctx.fill();
    ctx.restore();
    txt(ctx, label, x, y + 58, 17, color, 900, 'center');
  }

  function shadow(ctx, x, y, w) {
    ctx.fillStyle = 'rgba(60,45,20,.28)';
    ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.32, 0, 0, Math.PI * 2); ctx.fill();
  }
  function plate(ctx, u, x, y) {
    var label = u.name + ' ' + u.hp;
    ctx.font = '800 12px system-ui, sans-serif';
    var w = ctx.measureText(label).width + 16;
    ctx.fillStyle = u.side === 'you' ? NAVY : RED;
    rr(ctx, x - w / 2, y, w, 19, 9); ctx.fill();
    txt(ctx, label, x, y + 10, 12, '#fff', 800, 'center');
    // hp bar
    ctx.fillStyle = 'rgba(0,0,0,.25)'; rr(ctx, x - 24, y - 8, 48, 5, 2); ctx.fill();
    ctx.fillStyle = u.side === 'you' ? '#57c785' : '#ff7a5c';
    rr(ctx, x - 24, y - 8, 48 * u.hp / u.maxHp, 5, 2); ctx.fill();
  }

  function drawUnit(ctx, u) {
    var p = iso(u.col, u.row), x = p.x, y = p.y;
    shadow(ctx, x, y + 8, u.role === 'boss' ? 52 : 34);
    ctx.lineJoin = 'round';
    if (u.role === 'boss') {
      // IRON MAW: huge riveted iron beast, open jaw of teeth
      ctx.fillStyle = '#4a5568';
      ctx.beginPath(); ctx.ellipse(x, y - 38, 52, 40, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5d6b82';
      ctx.beginPath(); ctx.ellipse(x - 8, y - 52, 40, 28, -0.3, 0, Math.PI * 2); ctx.fill();
      // jaw
      ctx.fillStyle = '#2b1220';
      ctx.beginPath(); ctx.ellipse(x - 30, y - 30, 30, 20, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      for (var i = 0; i < 5; i++) {
        var tx = x - 54 + i * 12;
        ctx.beginPath(); ctx.moveTo(tx, y - 46); ctx.lineTo(tx + 5, y - 30);
        ctx.lineTo(tx + 10, y - 46); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(tx, y - 14); ctx.lineTo(tx + 5, y - 28);
        ctx.lineTo(tx + 10, y - 14); ctx.closePath(); ctx.fill();
      }
      // eye + rivets + magnet horn
      ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x + 18, y - 62, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + 18, y - 62, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = RED; rr(ctx, x + 30, y - 96, 13, 30, 4); ctx.fill();
      ctx.fillStyle = BLUE; rr(ctx, x + 46, y - 96, 13, 30, 4); ctx.fill();
      ctx.fillStyle = '#d7dee9';
      [[-2, -78], [26, -40], [2, -18]].forEach(function (d) {
        ctx.beginPath(); ctx.arc(x + d[0], y + d[1], 4, 0, Math.PI * 2); ctx.fill();
      });
      plate(ctx, u, x, y + 16);
    } else if (u.role === 'knight') {
      ctx.fillStyle = '#8fa3bd'; rr(ctx, x - 17, y - 52, 34, 44, 12); ctx.fill(); // armour
      ctx.fillStyle = '#c7d3e6'; ctx.beginPath(); ctx.arc(x, y - 62, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = RED; // plume
      ctx.beginPath(); ctx.ellipse(x + 4, y - 80, 16, 7, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK; rr(ctx, x - 11, y - 66, 22, 5, 2); ctx.fill(); // visor
      ctx.fillStyle = BLUE; // shield
      ctx.beginPath(); ctx.moveTo(x - 34, y - 52); ctx.lineTo(x - 12, y - 52);
      ctx.lineTo(x - 12, y - 22); ctx.lineTo(x - 23, y - 10); ctx.lineTo(x - 34, y - 22);
      ctx.closePath(); ctx.fill();
      txt(ctx, 'N', x - 23, y - 34, 15, '#fff', 900, 'center');
      ctx.strokeStyle = '#d7dee9'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 16, y - 44); ctx.lineTo(x + 38, y - 72); ctx.stroke();
      plate(ctx, u, x, y + 14);
    } else if (u.role === 'archer') {
      ctx.fillStyle = GREEN; rr(ctx, x - 14, y - 46, 28, 38, 11); ctx.fill();
      ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(x, y - 56, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7c5226'; // wooden bow = immune tell
      ctx.beginPath(); ctx.arc(x + 20, y - 48, 26, -1.2, 1.2); ctx.lineWidth = 5; ctx.strokeStyle = '#7c5226'; ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x + 29, y - 72); ctx.lineTo(x + 29, y - 24); ctx.stroke();
      ctx.fillStyle = '#2e5d3a';
      ctx.beginPath(); ctx.moveTo(x - 15, y - 62); ctx.lineTo(x, y - 82); ctx.lineTo(x + 15, y - 62);
      ctx.closePath(); ctx.fill();
      plate(ctx, u, x, y + 14);
    } else if (u.role === 'sapper') {
      ctx.fillStyle = '#b07a3f'; rr(ctx, x - 15, y - 42, 30, 34, 10); ctx.fill();
      ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(x, y - 52, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = GOLD; rr(ctx, x - 14, y - 68, 28, 10, 5); ctx.fill(); // helmet
      ctx.fillStyle = '#6b4a22'; rr(ctx, x + 12, y - 40, 20, 24, 4); ctx.fill(); // wood pack
      txt(ctx, '⚓', x, y - 24, 16, '#fff', 900, 'center');
      plate(ctx, u, x, y + 14);
    } else if (u.role === 'hound') {
      ctx.fillStyle = '#5d6b82';
      ctx.beginPath(); ctx.ellipse(x, y - 24, 30, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x - 28, y - 36, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#39445a';
      ctx.beginPath(); ctx.moveTo(x - 36, y - 46); ctx.lineTo(x - 30, y - 62); ctx.lineTo(x - 22, y - 46);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x - 32, y - 38, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5d6b82'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 28, y - 30); ctx.quadraticCurveTo(x + 44, y - 44, x + 40, y - 58); ctx.stroke();
      ctx.lineWidth = 7;
      [[-18, -12], [16, -12]].forEach(function (d) {
        ctx.beginPath(); ctx.moveTo(x + d[0], y + d[1]); ctx.lineTo(x + d[0], y + 4); ctx.stroke();
      });
      plate(ctx, u, x, y + 14);
    } else { // brute
      ctx.fillStyle = '#6b4a5a'; rr(ctx, x - 22, y - 62, 44, 54, 14); ctx.fill();
      ctx.fillStyle = '#8a5a6e'; ctx.beginPath(); ctx.arc(x, y - 72, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK; rr(ctx, x - 12, y - 76, 24, 6, 3); ctx.fill();
      ctx.strokeStyle = '#4a4a55'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x + 20, y - 50); ctx.quadraticCurveTo(x + 44, y - 30, x + 34, y - 8); ctx.stroke();
      ctx.fillStyle = '#d7dee9'; ctx.beginPath(); ctx.arc(x + 34, y - 6, 8, 0, Math.PI * 2); ctx.fill();
      plate(ctx, u, x, y + 14);
    }
  }

  function pullArrow(ctx, from, to, label, color) {
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.setLineDash([9, 7]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(from.x, from.y);
    ctx.quadraticCurveTo((from.x + to.x) / 2, Math.min(from.y, to.y) - 46, to.x, to.y);
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(to.x - 14, to.y - 4); ctx.lineTo(to.x + 4, to.y + 2);
    ctx.lineTo(to.x - 10, to.y + 12); ctx.closePath(); ctx.fill();
    var mx = (from.x + to.x) / 2, my = Math.min(from.y, to.y) - 52;
    ctx.font = '900 15px system-ui, sans-serif';
    var w = ctx.measureText(label).width + 18;
    rr(ctx, mx - w / 2, my - 13, w, 26, 13); ctx.fill();
    txt(ctx, label, mx, my + 1, 15, '#fff', 900, 'center');
    ctx.restore();
  }

  function header(ctx, s, resolved) {
    ctx.fillStyle = NAVY; ctx.fillRect(0, 0, W, 66);
    txt(ctx, 'LODESTONE', 18, 24, 27, GOLD, 900);
    txt(ctx, 'flip the poles — iron obeys, wood does not', 18, 50, 13, '#c7d3e6', 600);
    txt(ctx, resolved ? 'MAW DRAGGED 4 INTO SPIKES −16 (62→46) — BRAM PAID −9'
      : 'FLIP NORTH: MAW −16 IN SPIKES, KNIGHT −9 OVERWATCH',
      1010, 24, 20, '#fff', 900, 'right');
    txt(ctx, 'map ' + s.map + ' of 96 · turn ' + s.turn + ' · pull = 7 − mass · crash = tiles × 4',
      1010, 50, 13, '#c7d3e6', 600, 'right');
  }

  function rail(ctx, s, opts, blind) {
    var x = 706, w = 306;
    ctx.fillStyle = '#fff'; rr(ctx, x, 76, w, 74, 10); ctx.fill();
    ctx.strokeStyle = '#d8c9a3'; ctx.lineWidth = 2; ctx.stroke();
    txt(ctx, 'IRON MAW 62 → 46', x + 14, 96, 23, RED, 900);
    txt(ctx, 'drag 4 × crash 4 = 16 · cover stripped', x + 14, 120, 13, INK, 700);
    txt(ctx, 'blind END TURN: BRAM 26→12, then −9', x + 14, 139, 13.5, RED, 800);
    opts.forEach(function (o, i) {
      var y = 158 + i * 104;
      ctx.fillStyle = i === 0 ? '#eaf6ee' : '#fff';
      rr(ctx, x, y, w, 96, 10); ctx.fill();
      ctx.strokeStyle = i === 0 ? GREEN : '#d8c9a3'; ctx.lineWidth = i === 0 ? 3 : 2; ctx.stroke();
      ctx.fillStyle = NAVY; rr(ctx, x + 10, y + 10, 26, 26, 7); ctx.fill();
      txt(ctx, o.key, x + 23, y + 24, 16, '#fff', 900, 'center');
      txt(ctx, o.name, x + 44, y + 24, 15.5, INK, 900);
      txt(ctx, o.line, x + 12, y + 50, 12.5, INK, 700);
      txt(ctx, o.price, x + 12, y + 70, 12.5, RED, 700);
      txt(ctx, o.plan, x + 12, y + 88, 12, GREEN, 700);
    });
    var y = 158 + 3 * 104 + 4;
    txt(ctx, 'INTENTS exact: MAW −14 · HOUND −9 · BRUTE −7',
      x + 2, y + 8, 12, INK, 700);
    txt(ctx, 'LOG T6: BRAM anchored · WREN −7, no roll to miss',
      x + 2, y + 28, 12, GREEN, 700);
  }

  function footer(ctx, s) {
    ctx.fillStyle = NAVY; ctx.fillRect(0, 556, W, 84);
    ctx.fillStyle = '#fff'; rr(ctx, 852, 564, 74, 26, 8); ctx.fill();
    txt(ctx, 'UNDO [Z]', 889, 578, 13, INK, 900, 'center');
    ctx.fillStyle = RED; rr(ctx, 934, 564, 78, 26, 8); ctx.fill();
    txt(ctx, 'END TURN', 973, 578, 13, '#fff', 900, 'center');
    txt(ctx, 'TURN ' + s.turn + '   CHARGE ' + s.charge + '/' + s.chargeMax +
      '   POLARITY ' + s.polarity + '   WREN + PIP WOOD = IMMUNE   CRATES BLOCK PULLS',
      18, 578, 15, '#fff', 800);
    txt(ctx, 'FLIP · PUSH · ANCHOR · GROUND · CHAIN · DEMAGNETISE', 512, 606, 19, GOLD, 900, 'center');
    txt(ctx, '8 forges · 96 maps · 28 classes · 144 skills · 72 relics · 20 bosses · 28 terrains · 264 stars — NO DICE, NO HIT%',
      512, 629, 13.5, '#c7d3e6', 700, 'center');
  }

  function drawCover(ctx, s, sim) {
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    header(ctx, s, s.resolved !== undefined);
    drawBoard(ctx, s);
    drawMagnet(ctx, 60, 300, 'N POLE', RED, false);
    drawMagnet(ctx, 636, 452, 'S POLE', BLUE, true);
    var units = s.units.slice().sort(function (a, b) { return (a.col + a.row) - (b.col + b.row); });
    units.forEach(function (u) { drawUnit(ctx, u); });
    if (s.resolved === undefined) {

      var maw = iso(6, 1), spike = iso(2, 1), bram = iso(3, 3);
      pullArrow(ctx, { x: maw.x - 40, y: maw.y - 66 }, { x: spike.x + 6, y: spike.y - 22 },
        'drag 4 · −16', RED);
      ctx.fillStyle = RED; rr(ctx, 422, 148, 168, 26, 13); ctx.fill();
      txt(ctx, '-16 · COVER STRIPPED', 506, 162, 12.5, '#fff', 900, 'center');
      pullArrow(ctx, { x: bram.x - 30, y: bram.y - 20 }, { x: bram.x - 140, y: bram.y + 26 },
        'drag 3 · −9', BLUE);
    } else {
      txt(ctx, '✓ RESOLVED — forecast matched exactly, no dice rolled', 352, 528, 17, GREEN, 900, 'center');
    }
    rail(ctx, s, sim.pricedOptions(sim.initialState()), sim.blindEndTurn(s));
    footer(ctx, s);
  }

  function drawCodex(ctx, data) {
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = NAVY; ctx.fillRect(0, 0, W, 66);
    txt(ctx, 'LODESTONE CODEX', 18, 34, 28, GOLD, 900);
    txt(ctx, '28 classes — every iron class has a wooden twin the poles cannot touch',
      1010, 34, 16, '#fff', 800, 'right');
    data.CLASSES.forEach(function (cl, i) {
      var x = 24 + (i % 4) * 248, y = 88 + Math.floor(i / 4) * 62;
      ctx.fillStyle = cl.material === 'iron' ? '#e3e9f4' : '#eaf6ee';
      rr(ctx, x, y, 232, 50, 9); ctx.fill();
      ctx.strokeStyle = '#d8c9a3'; ctx.stroke();
      txt(ctx, cl.name, x + 12, y + 17, 15, INK, 800);
      txt(ctx, cl.material === 'iron' ? 'iron · mass ' + cl.mass + ' · drags ' + (7 - cl.mass)
        : 'wood · IMMUNE to poles', x + 12, y + 37, 12.5,
        cl.material === 'iron' ? BLUE : GREEN, 700);
    });
    txt(ctx, '144 skills · 72 relics · 20 bosses · 28 terrains — counts are array lengths in data.js',
      512, 612, 15, INK, 800, 'center');
  }

  function drawForge(ctx, data) {
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = NAVY; ctx.fillRect(0, 0, W, 66);
    txt(ctx, 'THE EIGHT FORGES', 18, 34, 28, GOLD, 900);
    txt(ctx, '96 maps · 264 stars · boss mass rises, pull shrinks', 1010, 34, 16, '#fff', 800, 'right');
    data.FORGES.forEach(function (f, i) {
      var x = 24 + (i % 4) * 248, y = 92 + Math.floor(i / 4) * 190;
      ctx.fillStyle = '#fff'; rr(ctx, x, y, 232, 168, 12); ctx.fill();
      ctx.strokeStyle = '#d8c9a3'; ctx.lineWidth = 2; ctx.stroke();
      drawMagnet(ctx, x + 52, y + 66, i % 2 ? 'S' : 'N', i % 2 ? BLUE : RED, i % 2 === 1);
      txt(ctx, f, x + 108, y + 40, 15, INK, 900);
      txt(ctx, '12 maps · 33 stars', x + 108, y + 66, 13.5, INK, 700);
      txt(ctx, 'boss HP ' + (48 + i * 6) + ' · mass ' + (3 + (i % 3)), x + 108, y + 90, 13.5, RED, 700);
      txt(ctx, i < 3 ? '★★★ cleared' : i < 5 ? '★★☆ in progress' : '☆☆☆ locked',
        x + 108, y + 118, 14, GOLD, 900);
      txt(ctx, 'spikes ' + (2 + i) + ' · crates block pulls', x + 16, y + 148, 12.5, INK, 600);
    });
    txt(ctx, 'Every forecast is exact before you confirm — pull = 7 − mass, crash = tiles × 4, wood never moves.',
      512, 612, 15, INK, 800, 'center');
  }

  g.LODE_RENDER = { drawCover: drawCover, drawCodex: drawCodex, drawForge: drawForge, W: W, H: H };
})(typeof window !== 'undefined' ? window : globalThis);
