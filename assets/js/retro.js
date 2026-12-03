/* PiyushOS 95: boot screen, draggable windows, taskbar, Start menu, clock and sounds. No libraries. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var desk = $("#desk"), tasks = $("#tasks"), menu = $("#menu"), startBtn = $("#start");
  var wins = {}, z = 10, DATA;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = matchMedia("(max-width: 700px)"), touch = matchMedia("(pointer: coarse)");
  var store = function (k, v) { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) {} };

  /* ---------- data ---------- */
  var P = [ // [folder, name, tech, what it does, link]
    ["Featured", "Coding-Ka-Cricket", "MERN · Docker · Microservices", "Coding platform: online compiler, MCQs, auth and REST APIs. Built for 50+ concurrent code submissions · 400+ players."],
    ["Featured", "ERD Builder", "Next.js · React Flow · PostgreSQL · Supabase", "Visual database design with SQL parsing and auto relationships. Auto-save, version history, shareable links · about 60% less manual design effort."],
    ["Featured", "Sankat Mochan", "MERN · Python · RAG", "Healthcare portal: appointment booking, OPD management and a RAG AI assistant that explains medical reports."],
    ["Freelance", "Asusual.in", "React · Node.js · MongoDB · Stripe", "E-commerce: payments, cart, orders and an admin panel. 500+ orders · 80+ Lighthouse score.", "https://asusual.in"],
    ["Freelance", "Zenaura.in", "React · Node.js · Razorpay · AWS S3", "Crystal store: live inventory, filters, wishlist, Google login. 4.8/5 client rating · 99.9% uptime.", "https://zenaura.in"],
    ["Freelance", "The Gypsy Adventures", "React · Express · MongoDB · Razorpay", "Tour and hotel booking with an admin dashboard. 40% less server storage · 100+ active users.", "https://thegypsyadventures.com"],
    ["College & Personal", "Police MIS Dashboard", "PHP · MySQL · Chart.js", "200+ records with evidence logging, crime analysis and maps."],
    ["College & Personal", "JPL-PPL Platform", "React · Node.js · Monaco Editor", "Live quizzes, code compilation and an AI chatbot."],
    ["College & Personal", "Gaming Platform", "React · WebSocket", "Real-time multiplayer games."],
    ["College & Personal", "Denoise The Audio", "Python · SciPy · Librosa", "Cleans noise from audio with signal processing."],
    ["College & Personal", "Code Notepad", "React · Prism.js", "Notes with code highlighting, saved locally."],
    ["College & Personal", "Cloud Banking", "Flask · AWS EC2 · DynamoDB", "Secure accounts and transactions on AWS."],
    ["Data Analytics", "Insurance KPI Dashboard", "Power BI · DAX · Power Query", "Premiums, payouts, claim ratio and growth trends."],
    ["Data Analytics", "E-commerce MIS Reports", "Excel · Pivot Tables · XLOOKUP", "Daily and monthly reports: orders, payments, returns, revenue."],
    ["Data Analytics", "Weather Data Pipeline", "Python · Pandas · PostgreSQL", "Automated pipeline from the OpenWeatherMap API with live monitoring."],
    ["Data Analytics", "Customer and Sales Analysis", "SQL · Pandas · Power BI", "Joins, KPIs and data cleaning to find customer trends."],
  ];
  var JID = { "Sankat Mochan": "sankat-mochan", "Asusual.in": "asual-ecommerce", "Zenaura.in": "zenaura-ecommerce", "The Gypsy Adventures": "tga-tourism",
    "Police MIS Dashboard": "police-mis", "JPL-PPL Platform": "jpl-ppl", "Gaming Platform": "gaming-platform", "Denoise The Audio": "denoise-audio",
    "Code Notepad": "notepad-app", "Cloud Banking": "cloud-banking", "Insurance KPI Dashboard": "insurance-dashboard", "E-commerce MIS Reports": "ecommerce-mis",
    "Weather Data Pipeline": "weather-pipeline", "Customer and Sales Analysis": "customer-trends" }; // name -> id in projects.json (features, date)
  var MORE = { // projects not in projects.json
    "Coding-Ka-Cricket": { date: "2025", features: ["Online code compiler", "Timed MCQ rounds", "JWT login and REST APIs", "Dockerised microservices"] },
    "ERD Builder": { date: "2025", features: ["SQL to diagram parsing", "Auto-detected relationships", "Auto-save and version history", "Shareable links"] },
  };
  function info(i) { // extra data (date, features, github) for project i
    var p = P[i], x = MORE[p[1]];
    if (x || !JID[p[1]]) return Promise.resolve(x || {});
    return (DATA = DATA || fetch("assets/data/projects.json").then(function (r) { return r.json(); }))
      .then(function (d) { return d.projects.filter(function (q) { return q.id === JID[p[1]]; })[0] || {}; }).catch(function () { return {}; });
  }
  var ext = function (u, t) { return '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + t + "</a>"; };
  var EXT = { "Featured": ".exe", "Freelance": ".url", "College & Personal": ".exe", "Data Analytics": ".xls" };
  var CERTS = [ // [name, issuer, image]
    ["JavaScript", "HackerRank", "javascript-basic"], ["CSS", "HackerRank", "css-basic"],
    ["Python Essentials 1", "Cisco", "python-essentials-1"], ["Python Essentials 2", "Cisco", "python-essentials-2"],
    ["Introduction to Networks (CCNA 1)", "Cisco", "ccna-1"], ["Switching, Routing & Wireless (CCNA 2)", "Cisco", "ccna-2"],
    ["Enterprise Networking & Security (CCNA 3)", "Cisco", "ccna-3"], ["Introduction to Cybersecurity", "Cisco", "intro-to-cybersecurity"],
    ["Cybersecurity Essentials", "Cisco", "cybersecurity-essentials"], ["AI Builder Lab", "Hack2Skill", "hack2skill"],
    ["SQL (Basic + Intermediate)", "HackerRank"], ["Python", "HackerRank"], ["Power BI Fundamentals", "Microsoft"],
    ["SQL & PostgreSQL for Beginners", "Udemy"], ["React.js · Node.js · HTML · CSS", "Scaler"],
    ["Technology Job Simulation (Feb 2026)", "Deloitte Australia · Forage"],
  ];
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };

  /* ---------- sound (Web Audio, no files) ---------- */
  var ac, muted = store("os-mute") === "1", snd = $("#snd");
  function tone(notes, len, type, vol) {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      var t = ac.currentTime;
      notes.forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain(), at = t + i * len * 0.55;
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
        o.connect(g); g.connect(ac.destination); o.start(at); o.stop(at + len + 0.05);
      });
    } catch (e) {}
  }
  var chime = function () { // start-up sound: a soft rising chord, then a bell
    tone([262, 330, 392, 494], 2.4, "triangle", 0.07); tone([523, 659, 784, 988, 1319], 1.1, "sine", 0.09);
  };
  var openS = function () { tone([520, 780], 0.09, "triangle", 0.05); };
  var shutS = function () { tone([780, 520], 0.09, "triangle", 0.05); };
  var click = function () { tone([1200], 0.04, "square", 0.03); };
  function showSnd() { snd.textContent = muted ? "🔇" : "🔊"; snd.setAttribute("aria-label", muted ? "Sound off" : "Sound on"); }
  snd.onclick = function () { muted = !muted; store("os-mute", muted ? "1" : "0"); showSnd(); };
  showSnd();

  /* ---------- windows ---------- */
  function focus(w) {
    $$(".win.front").forEach(function (x) { x.classList.remove("front"); });
    w.classList.add("front");
    w.style.zIndex = ++z;
    $$(".task").forEach(function (t) { t.classList.toggle("on", t === w._task); });
  }
  function minimize(w) { shutS(); w.hidden = true; w.classList.remove("front"); w._task.classList.remove("on"); }
  function close(w) { shutS(); w._task.remove(); delete wins[w.dataset.id]; w.remove(); }

  function open(id) {
    var w = wins[id];
    if (w) { if (w.hidden) openS(); w.hidden = false; focus(w); return; }
    var tpl = $("#w-" + id);
    if (!tpl) return;
    var d = tpl.dataset, n = Object.keys(wins).length;
    w = document.createElement("section");
    w.className = "win" + (still ? "" : " open-anim");
    w.dataset.id = id;
    w.setAttribute("role", "dialog");
    w.setAttribute("aria-label", d.title);
    w.style.width = Math.min(+d.w, innerWidth - 16) + "px";
    w.style.height = Math.min(+d.h, innerHeight - 50) + "px";
    w.style.left = Math.max(4, Math.min(110 + n * 28, innerWidth - +d.w - 8)) + "px";
    w.style.top = Math.max(4, Math.min(16 + n * 26, innerHeight - +d.h - 50)) + "px";
    w.innerHTML = '<div class="win-title"><svg><use href="#' + d.icon + '"/></svg><b>' + esc(d.title) + '</b><div class="win-ctl">' +
      '<button data-min aria-label="Minimise">_</button><button data-max aria-label="Maximise">□</button><button data-x aria-label="Close">×</button></div></div><div class="win-body"></div>';
    $(".win-body", w).appendChild(tpl.content.cloneNode(true));
    desk.appendChild(w);
    wins[id] = w;

    var t = document.createElement("button");
    t.className = "task";
    t.innerHTML = '<svg><use href="#' + d.icon + '"/></svg><span>' + esc(d.title) + "</span>";
    t.onclick = function () { if (w.hidden || !w.classList.contains("front")) { w.hidden = false; focus(w); } else minimize(w); };
    tasks.appendChild(t);
    w._task = t;

    w.addEventListener("pointerdown", function () { focus(w); });
    w.addEventListener("click", function (e) {
      var b = e.target.closest("button, [data-tab]");
      if (!b) return;
      if (b.matches("[data-x], [data-close]")) return close(w);
      if (b.matches("[data-min]")) return minimize(w);
      if (b.matches("[data-max]")) return w.classList.toggle("max");
      if (b.dataset.tab) { // property-sheet tabs
        $$("[data-tab]", w).forEach(function (x) { x.classList.toggle("on", x === b); });
        $$("[data-panel]", w).forEach(function (p) { p.hidden = p.dataset.panel !== b.dataset.tab; });
      }
    });
    var bar = $(".win-title", w);
    bar.addEventListener("dblclick", function () { w.classList.toggle("max"); });
    bar.addEventListener("pointerdown", function (e) { // drag by the title bar
      if (e.target.closest(".win-ctl") || small.matches || w.classList.contains("max")) return;
      var dx = e.clientX - w.offsetLeft, dy = e.clientY - w.offsetTop;
      bar.setPointerCapture(e.pointerId);
      function move(ev) {
        w.style.left = Math.max(80 - w.offsetWidth, Math.min(innerWidth - 80, ev.clientX - dx)) + "px";
        w.style.top = Math.max(0, Math.min(desk.clientHeight - 24, ev.clientY - dy)) + "px";
      }
      function up() { bar.removeEventListener("pointermove", move); bar.removeEventListener("pointerup", up); }
      bar.addEventListener("pointermove", move);
      bar.addEventListener("pointerup", up);
    });

    if (id === "snake") w.classList.add("max"); // games open full screen
    if (INIT[id]) INIT[id](w);
    focus(w);
    openS();
  }

  var INIT = {
    projects: function (w) {
      var files = $("#files", w), details = $("#details", w), path = $("#path", w);
      function show(cat) {
        path.textContent = "C:\\Projects\\" + cat;
        files.innerHTML = P.map(function (p, i) {
          return p[0] !== cat ? "" : '<button class="file" data-i="' + i + '"><svg><use href="#i-file"/></svg><span>' + esc(p[1] + EXT[p[0]]) + "</span></button>";
        }).join("");
        details.textContent = "Select a file to see its details.";
      }
      $(".tree", w).addEventListener("click", function (e) {
        var b = e.target.closest("[data-cat]");
        if (!b) return;
        $$(".tree button", w).forEach(function (x) { x.classList.toggle("on", x === b); });
        show(b.dataset.cat);
      });
      files.addEventListener("click", function (e) {
        var f = e.target.closest(".file");
        if (!f) return;
        $$(".file", w).forEach(function (x) { x.classList.toggle("on", x === f); });
        var p = P[f.dataset.i];
        details.innerHTML = "<b>" + esc(p[1]) + "</b><p class=\"dim\">" + esc(p[0]) + "</p><p><b>Tech:</b> " + esc(p[2]) + "</p><p>" + esc(p[3]) + "</p>" +
          (p[4] ? ext(p[4], "Visit site →") : "") + '<br /><button data-web="' + f.dataset.i + '">Open in browser</button>';
        info(f.dataset.i).then(function (j) { if (j.features && $(".file.on", w) === f) extra(j, p); });
      });
      files.addEventListener("dblclick", function (e) { var f = e.target.closest(".file"); if (f) browse(+f.dataset.i); });
      details.addEventListener("click", function (e) { var b = e.target.closest("[data-web]"); if (b) browse(+b.dataset.web); });
      function extra(j, p) { // date + feature list
        $(".dim", details).textContent = p[0] + " · " + j.date;
        details.insertAdjacentHTML("beforeend", "<p><b>Features:</b></p><ul>" + j.features.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
          (j.github ? ext(j.github, "GitHub →") : ""));
      }
      show("Featured");
    },
    snake: function (w) { window.playSnake(w, { beep: tone, live: function () { return !w.hidden && w.classList.contains("front"); } }); },
    web: function (w) { // a 1990s browser showing each project as an old-style HTML page
      var view = $(".page", w), url = $(".url", w), status = $(".status", w), hist = [], at = -1;
      var slug = function (i) { return P[i][1].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, ""); };
      var a = function (i, t) { return '<a data-p="' + i + '">' + esc(t) + "</a>"; };
      function render(i) {
        url.value = "http://piyush.home/" + (i < 0 ? "index.html" : "projects/" + slug(i) + ".html");
        status.textContent = "Opening page...";
        setTimeout(function () { status.textContent = "Done"; }, 350);
        view.scrollTop = 0;
        if (i < 0) {
          view.innerHTML = "<h1>Piyush Jain's Projects</h1><p>Welcome to my home page! Here are the things I have built. Click a link to read more.</p><hr />" +
            Object.keys(EXT).map(function (c) {
              return "<h3>" + esc(c) + "</h3><ul>" + P.map(function (p, k) { return p[0] === c ? "<li>" + a(k, p[1]) + " - " + esc(p[2]) + "</li>" : ""; }).join("") + "</ul>";
            }).join("") + "<hr /><address>Best viewed at 800x600 · Last updated 2026</address>";
          return;
        }
        var p = P[i], n = P.length;
        view.innerHTML = "<h1>" + esc(p[1]) + "</h1><p><i>" + esc(p[0]) + ' project</i> <span class="when"></span></p><hr /><p>' + esc(p[3]) + "</p>" +
          "<h3>Built with</h3><p>" + esc(p[2]) + '</p><div class="feat"></div>' +
          (p[4] ? "<p>Visit the live site: " + ext(p[4], p[4]) + "</p>" : "") +
          "<hr /><p>" + a((i + n - 1) % n, "<< Previous") + " | " + a(-1, "Index") + " | " + a((i + 1) % n, "Next >>") + "</p>";
        info(i).then(function (j) {
          if (hist[at] !== i || !j.features) return;
          $(".when", view).textContent = "· " + j.date;
          $(".feat", view).innerHTML = "<h3>Features</h3><ul>" + j.features.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
            (j.github ? "<p>Source code: " + ext(j.github, "GitHub") + "</p>" : "");
        });
      }
      function go(i) { hist = hist.slice(0, at + 1); hist.push(i); at++; render(i); }
      w._go = go;
      $(".navbar", w).addEventListener("click", function (e) {
        var b = e.target.closest("[data-nav]"), k = b && b.dataset.nav;
        if (k === "back" && at > 0) render(hist[--at]);
        if (k === "fwd" && at < hist.length - 1) render(hist[++at]);
        if (k === "home") go(-1);
        if (k === "reload") render(hist[at]);
      });
      view.addEventListener("click", function (e) { var l = e.target.closest("[data-p]"); if (l) { e.preventDefault(); click(); go(+l.dataset.p); } });
      go(-1);
    },
    certs: function (w) {
      var list = $("#cert-list", w), img = $("#cert-img", w), cap = $("#cert-cap", w);
      list.innerHTML = CERTS.map(function (c, i) { return '<li data-i="' + i + '">' + (c[2] ? "🖼 " : "📄 ") + esc(c[0]) + "</li>"; }).join("");
      function pick(li) {
        $$("li", list).forEach(function (x) { x.classList.toggle("on", x === li); });
        var c = CERTS[li.dataset.i];
        img.hidden = !c[2];
        if (c[2]) { img.src = "assets/images/certificates/" + c[2] + ".webp"; img.alt = c[0] + " certificate"; }
        cap.textContent = c[0] + " · " + c[1] + (c[2] ? "" : " (no preview available)");
      }
      list.addEventListener("click", function (e) { var li = e.target.closest("li"); if (li) pick(li); });
      pick(list.firstChild);
    },
    display: function (w) {
      var list = $("#walls", w), prev = $("#wall-prev", w);
      list.innerHTML = WALLS.map(function (n) { return '<li data-w="' + n[0] + '">' + n[1] + "</li>"; }).join("");
      function pick(li) {
        $$("li", list).forEach(function (x) { x.classList.toggle("on", x === li); });
        setWall(li.dataset.w); prev.className = "screen w-" + li.dataset.w;
      }
      list.addEventListener("click", function (e) { var li = e.target.closest("li"); if (li) { click(); pick(li); } });
      pick($('[data-w="' + (store("os-wall") || "p1") + '"]', list) || list.firstChild);
    },
    contact: function (w) {
      $("#mail", w).addEventListener("submit", function (e) {
        e.preventDefault();
        location.href = "mailto:jain4piyush@gmail.com?subject=" + encodeURIComponent(this.s.value || "Hello Piyush") + "&body=" + encodeURIComponent(this.b.value);
      });
    },
  };

  function browse(i) { open("web"); wins.web._go(i); }

  /* ---------- desktop icons: click selects, double-click (or tap) opens, drag moves (saved) ---------- */
  var pos = {}; try { pos = JSON.parse(store("os-ico")) || {}; } catch (e) {}
  $$(".ico").forEach(function (b) {
    var go = function () {
      if (b.dataset.open) return open(b.dataset.open);
      store("theme", b.dataset.themeGo); // shortcuts to the other worlds
      location.href = b.getAttribute("href");
    };
    b.addEventListener("click", function (e) {
      e.preventDefault();
      if (b._moved) return (b._moved = false);
      if (touch.matches) return go();
      $$(".ico.sel").forEach(function (x) { x.classList.remove("sel"); });
      b.classList.add("sel");
    });
    b.addEventListener("dblclick", function () { if (!b._moved) go(); });
    var k = b.dataset.open || b.dataset.themeGo;
    if (pos[k]) b.style.translate = pos[k][0] + "px " + pos[k][1] + "px";
    b.addEventListener("pointerdown", function (e) { // drag icons around the desktop
      if (small.matches || e.button) return;
      var t = (b.style.translate || "0px 0px").split(" ").map(parseFloat), r = b.getBoundingClientRect();
      var ox = r.left - t[0], oy = r.top - (t[1] || 0), sx = e.clientX, sy = e.clientY, moved = false;
      b.setPointerCapture(e.pointerId);
      function move(ev) {
        var dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && Math.abs(dx) + Math.abs(dy) < 5) return;
        moved = true; b.classList.add("drag");
        var x = Math.max(-ox, Math.min(innerWidth - r.width - ox, t[0] + dx)), y = Math.max(-oy, Math.min(desk.clientHeight - r.height - oy, (t[1] || 0) + dy));
        b.style.translate = Math.round(x) + "px " + Math.round(y) + "px";
      }
      function up() {
        b.removeEventListener("pointermove", move); b.removeEventListener("pointerup", up); b.classList.remove("drag");
        if (!moved) return;
        b._moved = true; setTimeout(function () { b._moved = false; }, 400);
        pos[k] = b.style.translate.split(" ").map(parseFloat); store("os-ico", JSON.stringify(pos));
      }
      b.addEventListener("pointermove", move);
      b.addEventListener("pointerup", up);
    });
    b.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } });
  });
  desk.addEventListener("click", function (e) { if (e.target === desk || e.target.classList.contains("icons")) $$(".ico.sel").forEach(function (x) { x.classList.remove("sel"); }); });

  /* ---------- wallpaper (saved); right-click the desktop to change ---------- */
  var WALLS = [["p1", "Green Hill"], ["p2", "Blue Glow"], ["p3", "Green Valley"], ["p4", "Light Beams"]];
  function setWall(n) { desk.className = "desk w-" + n; store("os-wall", n); }
  var sw = store("os-wall"); setWall(WALLS.some(function (x) { return x[0] === sw; }) ? sw : "p1");
  desk.addEventListener("contextmenu", function (e) { if (e.target === desk || e.target.classList.contains("icons")) { e.preventDefault(); open("display"); } });

  /* ---------- Start menu ---------- */
  function toggleMenu(show) { menu.hidden = !show; startBtn.setAttribute("aria-expanded", show); if (show) click(); }
  startBtn.onclick = function (e) { e.stopPropagation(); toggleMenu(menu.hidden); };
  document.addEventListener("click", function (e) { if (!menu.hidden && !menu.contains(e.target)) toggleMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") toggleMenu(false); });
  menu.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    toggleMenu(false);
    if (b.dataset.open) open(b.dataset.open);
    if (b.dataset.act === "arrange") { pos = {}; store("os-ico", "{}"); $$(".ico").forEach(function (i) { i.style.translate = ""; }); }
    if (b.dataset.act === "theme" && window.openThemeGate) window.openThemeGate();
    if (b.dataset.act === "off") {
      var off = $("#off");
      off.hidden = false;
      off.onclick = function () { try { sessionStorage.removeItem("os-booted"); } catch (er) {} location.reload(); };
    }
  });

  /* ---------- clock ---------- */
  var clock = $("#clock");
  function tick() { clock.textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); }
  tick();
  setInterval(tick, 15000);

  /* ---------- boot screen (once per visit) ---------- */
  var boot = $("#boot");
  function ready(sound) {
    if (!boot || boot.classList.contains("done")) return;
    boot.classList.add("done");
    setTimeout(function () { boot.remove(); }, 350);
    try { sessionStorage.setItem("os-booted", "1"); } catch (e) {}
    if (sound) chime();
    open("about");
  }
  var booted; try { booted = sessionStorage.getItem("os-booted"); } catch (e) {}
  if (booted) { boot.remove(); boot = null; open("about"); return; }

  var lines = [
    "PiyushBIOS v1.0   (C) 1995-2026",
    "",
    "Processor   : Brain @ 2026 MHz ........ OK",
    "Memory test : 152 LeetCode problems ... OK",
    "Detecting   : React Native, MERN ...... OK",
    "Network     : Bhopal, India ........... OK",
    "",
    "Starting PiyushOS 95...",
  ];
  var pre = $("#boot-text"), i = 0;
  boot.addEventListener("click", function () { ready(true); });
  document.addEventListener("keydown", function once() { document.removeEventListener("keydown", once); ready(true); });
  (function line() {
    if (still) { pre.textContent = lines.join("\n"); i = lines.length; }
    else if (i < lines.length) { pre.textContent += lines[i++] + "\n"; return setTimeout(line, 140); }
    var bar = $(".boot-bar"), go = $(".boot-go");
    bar.hidden = false;
    requestAnimationFrame(function () { $("span", bar).style.width = "100%"; });
    setTimeout(function () { go.hidden = false; }, still ? 0 : 1400); // waits for a click/key: browsers only play sound after one
  })();
})();
