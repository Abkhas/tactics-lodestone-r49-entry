// LODESTONE entry — keyboard 1/2/3 choose, E end turn, R reset,
// C codex, L forge map. Mouse clicks the option cards. Offline, file://.
(function () {
  'use strict';
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var sim = window.LODE_SIM, render = window.LODE_RENDER, data = window.LODE_DATA;
  var state = sim.initialState();
  var view = 'cover';
  var q = new URLSearchParams(location.search).get('s');
  if (q === '1') state = sim.applyOption(state, 0);
  if (q === 'c') view = 'codex';
  if (q === 'l') view = 'forge';

  function draw() {
    if (view === 'codex') render.drawCodex(ctx, data);
    else if (view === 'forge') render.drawForge(ctx, data);
    else render.drawCover(ctx, state, sim);
  }
  function choose(i) { state = sim.applyOption(sim.initialState(), i); view = 'cover'; draw(); }
  document.addEventListener('keydown', function (e) {
    var k = e.key.toLowerCase();
    if (k === '1' || k === '2' || k === '3') choose(Number(k) - 1);
    else if (k === 'z') { state = sim.initialState(); view = 'cover'; draw(); }
    else if (k === 'r') { state = sim.initialState(); view = 'cover'; draw(); }
    else if (k === 'c') { view = 'codex'; draw(); }
    else if (k === 'l') { view = 'forge'; draw(); }
    else if (k === 'e') { state = sim.applyOption(state, 0); draw(); }
  });
  canvas.addEventListener('click', function (e) {
    var rect = canvas.getBoundingClientRect();
    var x = (e.clientX - rect.left) * 1024 / rect.width;
    var y = (e.clientY - rect.top) * 640 / rect.height;
    if (x > 706 && y > 158 && y < 158 + 3 * 104) choose(Math.floor((y - 158) / 104));
  });
  draw();
})();
