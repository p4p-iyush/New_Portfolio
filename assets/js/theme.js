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
    g.innerHTML = '<h2 class="tg-title">Where do you want to go?</h2><div class="tg-cards">' +
      THEMES.map(function (t) {
        return '<button class="tg-card tg-' + t[0] + '" data-pick="' + t[0] + '"><b>' + t[1] + "</b><span>" + t[2] + "</span></button>";
      }).join("") + "</div>";
    document.body.appendChild(g);
    root.style.overflow = "hidden";
    g.querySelector("button").focus();

    g.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pick]");
      if (!b) return;
      var t = b.dataset.pick;
      apply(t);
      var close = function () { g.remove(); root.style.overflow = ""; route(t); };
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return close();
      g.classList.add("out-" + t);
      g.addEventListener("animationend", close, { once: true });
    });
  }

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
