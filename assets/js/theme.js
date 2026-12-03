/* Theme switcher: first-visit "choose your world" screen + 🎨 button.
   Each world is its own page: Comic = comic.html, 90s Retro = retro.html (a 90s desktop), Classic = the website.
   Load right after nav.js (not deferred) so the visitor is sent to their world before paint. */
(function () {
  var root = document.documentElement;
  var PAGES = { comic: "comic.html", retro: "retro.html" };
  var here = (/(comic|retro)\.html$/.exec(location.pathname) || [])[1]; // which world page we're on, if any
  var FONTS = { comic: "Bangers", retro: "VT323" };
  var THEMES = [
    ["comic", "Comic Multiverse", "A real comic book · swipe the pages"],
    ["retro", "90s Retro", "A 90s desktop · windows · Start menu"],
    ["classic", "Classic", "Clean, dark & professional"],
  ];

  function loadFont(t) {
    if (!FONTS[t] || document.getElementById("font-" + t)) return;
    var l = document.createElement("link");
    l.id = "font-" + t;
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=" + FONTS[t] + "&display=swap";
    document.head.appendChild(l);
  }

  // Send the visitor to their world: comic book, 90s desktop or the website.
  function route(t) {
    if (PAGES[t] && here !== t) location.replace(PAGES[t]);
    else if (!PAGES[t] && here) location.replace("index.html");
  }

  function apply(t) {
    root.removeAttribute("data-theme");
    try { localStorage.setItem("theme", t); } catch (e) {}
  }

  function openGate() {
    loadFont("comic"); loadFont("retro");
    var g = document.createElement("div");
    g.className = "theme-gate";
    g.setAttribute("role", "dialog");
    g.setAttribute("aria-modal", "true");
    g.setAttribute("aria-label", "Choose a theme");
    g.innerHTML = '<canvas class="tg-bg" aria-hidden="true"></canvas><p class="tg-eyebrow">Piyush Jain · Portfolio</p><h2 class="tg-title">Where do you want to go?</h2>' +
      '<p class="tg-sub">One portfolio, three worlds. Switch anytime with the 🎨 button.</p><div class="tg-cards">' +
      THEMES.map(function (t, i) {
        return '<button class="tg-card tg-' + t[0] + '" data-pick="' + t[0] + '"><i class="tg-prev" aria-hidden="true"></i><b>' + t[1] +
          "</b><span>" + t[2] + '</span><em aria-hidden="true">' + (i + 1) + " · Enter →</em></button>";
      }).join("") + '</div><p class="tg-keys">Tip: press 1, 2 or 3 · move the mouse or click to feed the snake</p><button class="tg-play" type="button">🐍 Can\'t decide? Play Snake</button>';
    document.body.appendChild(g);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) // self-playing snake behind the cards
      setTimeout(function () { loadSnake(function () { window.demoSnake(g.querySelector(".tg-bg")); }); }, 600);
    root.style.overflow = "hidden";
    g.querySelector("button").focus();
    var keys = function (e) { if (g.querySelector(".tg-snake")) return; var b = g.querySelectorAll("[data-pick]")[e.key - 1]; if (b) b.click(); };
    document.addEventListener("keydown", keys);

    g.addEventListener("click", function (e) {
      var p = e.target.closest(".tg-play");
      if (p) { // swap the button for a Snake board
        var box = document.createElement("div");
        box.className = "tg-snake";
        box.innerHTML = '<div class="sn-bar"><span class="sn-score"></span><span>Arrows / WASD · Space</span><button class="sn-x" type="button" aria-label="Close game">✕ Esc</button></div><div class="sn-wrap"><canvas width="320" height="320" aria-label="Snake game board"></canvas><p class="sn-msg">Press an arrow key or tap to start</p></div>' +
          '<div class="sn-pad"><button data-d="0,-1" aria-label="Up">&#9650;</button><button data-d="-1,0" aria-label="Left">&#9664;</button><button data-d="0,1" aria-label="Down">&#9660;</button><button data-d="1,0" aria-label="Right">&#9654;</button></div>';
        g.appendChild(box); // full-screen game; ✕ or Esc closes it
        var shut = function (ev) { if (ev.type === "click" || ev.key === "Escape") { box.remove(); document.removeEventListener("keydown", shut); p.focus(); } };
        box.querySelector(".sn-x").addEventListener("click", shut);
        document.addEventListener("keydown", shut);
        return window.playSnake(box);
      }
      var b = e.target.closest("[data-pick]");
      if (!b) return;
      var t = b.dataset.pick;
      document.removeEventListener("keydown", keys);
      apply(t);
      var close = function () { g.remove(); root.style.overflow = ""; route(t); };
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return close();
      g.classList.add("out-" + t);
      g.addEventListener("animationend", close, { once: true });
    });
  }

  // Snake: snake.js is fetched only when someone presses Play
  function loadSnake(cb) {
    if (window.makeSnake) return cb();
    var s = document.createElement("script");
    s.src = "assets/js/snake.js";
    s.onload = cb;
    document.head.appendChild(s);
  }
  window.playSnake = function (root, opts) { loadSnake(function () { window.makeSnake(root, opts); }); };

  var saved;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  if (here) saved = here; // opening comic.html / retro.html always shows that world
  window.openThemeGate = openGate; // used by the retro Start menu
  if (saved) { apply(saved); route(saved); }

  var slot = document.querySelector(".talk-btn");
  if (slot) {
    slot.insertAdjacentHTML("afterbegin",
      '<button class="theme-btn" type="button" aria-label="Change theme" title="Change theme"><i class="fa-solid fa-palette"></i></button>');
    slot.firstChild.addEventListener("click", openGate);
  }

  if (!saved) openGate();
})();
