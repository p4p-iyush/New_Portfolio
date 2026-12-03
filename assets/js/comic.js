/* Comic book as a notebook ("copy").
   Desktop: open book, two pages side by side; phone: one page. Pages sit on leaves
   (front + back) that flip over the spine. Drag a page with mouse/finger to flip it,
   or use arrows / buttons / wheel / chapter menu. */
(function () {
  var book = document.getElementById("book");
  var pages = [].slice.call(book.children);
  var count = document.getElementById("cb-count");
  var jump = document.getElementById("cb-jump");
  var mq = window.matchMedia("(min-width: 900px) and (orientation: landscape)");
  var spread = mq.matches, n = pages.length, leaves = [], cur = 0, wheelLock = 0;

  // Build leaves: spread = 2 pages per leaf (front/back), single = 1.
  for (var i = 0; i < n; i += spread ? 2 : 1) {
    var leaf = document.createElement("div");
    leaf.className = "cb-leaf";
    leaf.appendChild(pages[i]);
    if (spread && pages[i + 1]) { pages[i + 1].classList.add("back"); leaf.appendChild(pages[i + 1]); }
    book.appendChild(leaf);
    leaves.push(leaf);
  }
  book.classList.toggle("spread", spread);
  mq.addEventListener("change", function () { location.reload(); });
  var L = leaves.length, max = spread ? L : L - 1;

  pages.forEach(function (p, i) { jump.add(new Option(i + 1 + ". " + p.dataset.title, i)); });

  function setZ() {
    leaves.forEach(function (l, j) { l.style.zIndex = j < cur ? 3 * L + j : 2 * L - j; });
  }
  // Paper flip sound, made with Web Audio (no file to download): filtered noise that sweeps up then fades.
  var ac, soundBtn = document.getElementById("cb-sound"), muted = false;
  try { muted = localStorage.getItem("cb-mute") === "1"; } catch (e) {}
  function showSound() { soundBtn.textContent = muted ? "🔇" : "🔊"; soundBtn.setAttribute("aria-pressed", !muted); soundBtn.setAttribute("aria-label", muted ? "Page sound off" : "Page sound on"); }
  soundBtn.onclick = function () { muted = !muted; try { localStorage.setItem("cb-mute", muted ? "1" : "0"); } catch (e) {} showSound(); };
  showSound();
  function swish() {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      var t = ac.currentTime, len = 0.5, sr = ac.sampleRate;
      var buf = ac.createBuffer(1, sr * len, sr), data = buf.getChannelData(0);
      for (var k = 0; k < data.length; k++) data[k] = (Math.random() * 2 - 1) * (Math.random() < 0.08 ? 1 : 0.35); // crackly paper
      var src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = buf;
      f.type = "bandpass"; f.Q.value = 0.7;
      f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(3200, t + 0.18); f.frequency.exponentialRampToValueAtTime(900, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.07); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      src.connect(f); f.connect(g); g.connect(ac.destination); src.start(t);
    } catch (e) {}
  }

  function go(i, quiet) {
    i = Math.max(0, Math.min(max, i));
    if (i !== cur && !quiet) swish();
    leaves.forEach(function (l, j) {
      if ((j < i) !== l.classList.contains("flipped")) l.style.zIndex = 5 * L; // moving leaf on top
      l.classList.toggle("flipped", j < i);
    });
    cur = i;
    setTimeout(setZ, 970);
    // visible pages: spread = back of leaf cur-1 + front of leaf cur
    var vis = spread ? [2 * cur - 1, 2 * cur] : [cur];
    vis = vis.filter(function (k) { return k >= 0 && k < n; });
    pages.forEach(function (p, k) { p.classList.toggle("is-current", vis.indexOf(k) > -1); });
    count.textContent = vis.map(function (k) { return k + 1; }).join("–") + " / " + n;
    jump.value = vis[0];
  }

  document.getElementById("cb-prev").onclick = function () { go(cur - 1); };
  document.getElementById("cb-next").onclick = function () { go(cur + 1); };
  jump.onchange = function () { var k = +jump.value; go(spread ? Math.floor((k + 1) / 2) : k); };

  window.addEventListener("keydown", function (e) {
    if (e.target === jump) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { go(cur + 1); e.preventDefault(); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { go(cur - 1); e.preventDefault(); }
  });

  // Drag a page to flip it (mouse, pen or finger).
  var d = null, dragged = false;
  book.addEventListener("pointerdown", function (e) {
    if (e.button || e.target.closest("a, button, select")) return;
    d = { x: e.clientX, y: e.clientY, leaf: null };
    dragged = false;
  });
  book.addEventListener("pointermove", function (e) {
    if (!d) return;
    var dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.leaf) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) { d = null; return; } // vertical: let the page scroll
      d.fwd = dx < 0;
      d.leaf = d.fwd ? (cur < max && leaves[cur]) : (cur > 0 && leaves[cur - 1]);
      if (!d.leaf) { d = null; return; }
      d.leaf.classList.add("drag");
      d.leaf.style.zIndex = 5 * L;
      d.leaf.style.visibility = "visible";
      // grab near the bottom/top corner -> page lifts tilted that way
      var r = d.leaf.getBoundingClientRect();
      d.leaf.style.setProperty("--tilt", ((d.y - r.top) / r.height - 0.5) * 10 + "deg");
      book.classList.add("dragging");
      swish(); // the page starts lifting
      book.setPointerCapture(e.pointerId);
      dragged = true;
    }
    d.p = Math.max(0, Math.min(1, (d.fwd ? -dx : dx) / d.leaf.offsetWidth));
    d.leaf.style.setProperty("--a", -180 * (d.fwd ? d.p : 1 - d.p) + "deg");
  });
  function drop() {
    if (!d) return;
    if (d.leaf) {
      var l = d.leaf;
      l.classList.remove("drag");
      l.style.visibility = "";
      l.style.removeProperty("--a"); // the class angle takes over and the turn finishes smoothly
      setTimeout(function () { l.style.removeProperty("--tilt"); }, 950);
      book.classList.remove("dragging");
      go(d.p > 0.3 ? cur + (d.fwd ? 1 : -1) : cur, true);
    }
    d = null;
  }
  book.addEventListener("dragstart", function (e) { e.preventDefault(); }); // no native image drag
  book.addEventListener("pointerup", drop);
  book.addEventListener("pointercancel", drop);
  book.addEventListener("click", function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);

  // Real pages don't scroll: if a page's content is too tall for this screen, shrink its text a little.
  function fit() {
    var base = parseFloat(getComputedStyle(document.body).fontSize);
    pages.forEach(function (p) {
      var fs = base;
      p.style.fontSize = "";
      while (p.scrollHeight > p.clientHeight + 4 && fs > 9) { fs -= 0.5; p.style.fontSize = fs + "px"; }
    });
  }
  var fitT;
  window.addEventListener("resize", function () { clearTimeout(fitT); fitT = setTimeout(fit, 150); });
  if (document.fonts) document.fonts.ready.then(fit);
  fit();

  // Mouse wheel turns pages.
  book.addEventListener("wheel", function (e) {
    e.preventDefault();
    if (Date.now() - wheelLock < 800) return;
    wheelLock = Date.now();
    go(cur + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });

  go(0, true);
  setZ();
})();
