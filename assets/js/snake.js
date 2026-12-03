/* Snake, shared by the theme picker and the 90s desktop. Loaded only when someone presses Play.
   makeSnake(root, { beep, live }): root holds canvas, .sn-score, .sn-msg and .sn-pad; live() says if keys/ticks apply now. */
window.makeSnake = function (root, o) {
  o = o || {};
  var q = function (s) { return root.querySelector(s); };
  var cv = q("canvas"), g = cv.getContext("2d"), N = 20, S = cv.width / N, msg = q(".sn-msg"), sc = q(".sn-score");
  var live = o.live || function () { return true; }, ac;
  var beep = o.beep || function (notes, len, type, vol) { // tiny Web Audio beep
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      notes.forEach(function (f, i) {
        var t = ac.currentTime + i * len * 0.6, os = ac.createOscillator(), gn = ac.createGain();
        os.type = type; os.frequency.value = f; gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + len);
        os.connect(gn); gn.connect(ac.destination); os.start(t); os.stop(t + len);
      });
    } catch (e) {}
  };
  var store = function (v) { try { return v === undefined ? localStorage.getItem("snake-best") : localStorage.setItem("snake-best", v); } catch (e) {} };
  var hi = +store() || 0, body, dir, next, food, score = 0, timer, over = true;
  var hit = function (p, r) { return p[0] === r[0] && p[1] === r[1]; };
  function show() { sc.textContent = "Score: " + score + "  ·  Best: " + hi; }
  function draw() {
    g.fillStyle = "#000"; g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = "#e00000"; g.fillRect(food[0] * S + 3, food[1] * S + 3, S - 6, S - 6);
    body.forEach(function (p, i) { g.fillStyle = i ? "#00a000" : "#60ff60"; g.fillRect(p[0] * S + 1, p[1] * S + 1, S - 2, S - 2); });
  }
  function place() { do food = [Math.random() * N | 0, Math.random() * N | 0]; while (body.some(function (p) { return hit(p, food); })); }
  function reset() { body = [[10, 10], [9, 10], [8, 10]]; dir = next = [1, 0]; score = 0; }
  function start() { reset(); over = false; msg.hidden = true; place(); draw(); show(); clearInterval(timer); timer = setInterval(step, 120); }
  function end() {
    over = true; clearInterval(timer);
    if (score > hi) { hi = score; store(hi); }
    beep([392, 262, 196], 0.18, "square", 0.04);
    msg.textContent = "GAME OVER · Score " + score + " · Space or tap to play again"; msg.hidden = false; show();
  }
  function step() {
    if (!root.isConnected) return clearInterval(timer);
    if (!live()) return; // paused
    dir = next;
    var h = [body[0][0] + dir[0], body[0][1] + dir[1]];
    if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || body.some(function (p) { return hit(p, h); })) return end();
    body.unshift(h);
    if (hit(h, food)) { score++; beep([880, 1320], 0.06, "square", 0.04); place(); show(); } else body.pop();
    draw();
  }
  function turn(d) { if (over) start(); if (d[0] !== -dir[0] || d[1] !== -dir[1]) next = d; }
  var K = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
  function key(e) {
    if (!root.isConnected) return document.removeEventListener("keydown", key);
    if (!live() || e.target.closest("input, textarea")) return;
    var k = K[e.key.toLowerCase()];
    if (k) { e.preventDefault(); turn(k); } else if (e.key === " ") { e.preventDefault(); if (over) start(); }
  }
  document.addEventListener("keydown", key);
  q(".sn-pad").addEventListener("click", function (e) { var b = e.target.closest("[data-d]"); if (b) turn(b.dataset.d.split(",").map(Number)); });
  var sx, sy; // swipe on the board
  cv.addEventListener("pointerdown", function (e) { sx = e.clientX; sy = e.clientY; if (over) start(); });
  cv.addEventListener("pointerup", function (e) {
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
  });
  reset(); food = [15, 10]; draw(); show();
};

/* Self-playing snake for the picker background: chases food (or your cursor), avoids walls and itself. Click/tap drops food. */
window.demoSnake = function (cv) {
  var g = cv.getContext("2d"), C = 22, W, H, body, food, dir, aim, seen = 0, host = cv.parentNode;
  var rnd = function (n) { return Math.random() * n | 0; };
  var free = function (p) { return p[0] >= 0 && p[1] >= 0 && p[0] < W && p[1] < H && !body.some(function (b) { return b[0] === p[0] && b[1] === p[1]; }); };
  function feed() { do food = [rnd(W), rnd(H)]; while (!free(food)); }
  function reset() {
    W = Math.ceil(innerWidth / C); H = Math.ceil(innerHeight / C); cv.width = W * C; cv.height = H * C;
    body = [[3, 3], [2, 3], [1, 3]]; dir = [1, 0]; feed();
  }
  function step() {
    if (!cv.isConnected) return clearInterval(t);
    if (document.hidden) return;
    var h = body[0], to = Date.now() - seen < 1500 ? aim : food; // follow the cursor while it moves
    var dist = function (p) { return Math.abs(p[0] - to[0]) + Math.abs(p[1] - to[1]); };
    var moves = [dir, [dir[1], -dir[0]], [-dir[1], dir[0]]].map(function (d) { return { d: d, p: [h[0] + d[0], h[1] + d[1]] }; })
      .filter(function (m) { return free(m.p); }).sort(function (a, b) { return dist(a.p) - dist(b.p); });
    if (!moves.length || body.length > 60) return reset();
    dir = moves[0].d; body.unshift(moves[0].p);
    if (moves[0].p[0] === food[0] && moves[0].p[1] === food[1]) feed(); else body.pop();
    g.clearRect(0, 0, cv.width, cv.height);
    g.fillStyle = "#ff2e63"; g.fillRect(food[0] * C + 5, food[1] * C + 5, C - 10, C - 10);
    body.forEach(function (p, i) { g.fillStyle = i ? "#00c000" : "#60ff60"; g.fillRect(p[0] * C + 2, p[1] * C + 2, C - 4, C - 4); });
  }
  var cell = function (e) { return [e.clientX / C | 0, e.clientY / C | 0]; };
  host.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") { aim = cell(e); seen = Date.now(); } });
  host.addEventListener("pointerdown", function (e) { // tap/click empty space: drop food there
    if (e.target.closest("button, .tg-snake")) return;
    var p = cell(e);
    if (free(p)) { food = p; seen = 0; }
  });
  reset();
  var t = setInterval(step, 90), rt;
  addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(reset, 200); });
};
