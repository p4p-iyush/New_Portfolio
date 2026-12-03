/* ==========================================================================
   Motion — the site's touch-and-feel layer. Loaded (deferred) on every page.

   1. reveal   — cards rise in, from blurred to sharp, one after another
   2. tilt     — cards lean in 3D toward the pointer, with a soft light sheen;
                 on phones they follow the finger while pressed, and the
                 device's motion sensor where the browser allows it
   3. magnetic — buttons and arrow links lean toward the cursor
   4. counters — numbers like "15+" count up when they come into view

   Content rendered later from JSON (About, Works, Certificates) is picked up
   automatically. Nothing runs when the visitor prefers reduced motion.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  if (reduceMotion.matches || !root.classList.contains("motion")) return;

  var SELECTORS = {
    reveal: [
      ".sub-section1_1",
      ".sub-marque",
      ".credentails",
      ".porfolios",
      ".box:not(.animate-fade-in-up)",
      ".card",
      ".Self_summary",
      ".category-header",
      ".word_card",
      ".certificate-card",
      ".chat-section",
      ".user-profile-card",
      ".credential-right > div",
      ".skill",
    ].join(","),
    tilt: [
      ".sub-section1_1:not(.experience)",
      ".credentails",
      ".porfolios",
      ".box:not(:has(form))",
      ".word_card",
      ".certificate-card",
    ].join(","),
    magnetic: [
      ".talk-btn a",
      "a:has(> .arrow-icon)",
      ".social-icon a",
      ".social-info a",
      "#send-btn",
      "#submitBtn",
    ].join(","),
    counter: "[data-count], .skill-percent",
  };

  var clamp = function (v, min, max) {
    return Math.min(max, Math.max(min, v));
  };

  /* ------------------------------------------------------------------------
     1. Reveal
     ------------------------------------------------------------------------ */
  var STAGGER_MS = 70;
  var MAX_STAGGER_STEPS = 6;
  var revealQueue = [];
  var revealFrame = 0;

  function flushReveals() {
    revealFrame = 0;
    // Reveal in reading order: top to bottom, then left to right.
    revealQueue.sort(function (a, b) {
      var ra = a.getBoundingClientRect();
      var rb = b.getBoundingClientRect();
      return Math.round(ra.top - rb.top) || ra.left - rb.left;
    });
    revealQueue.forEach(function (el, i) {
      var delay = Math.min(i, MAX_STAGGER_STEPS) * STAGGER_MS;
      el.style.setProperty("--reveal-delay", delay + "ms");
      el.classList.add("is-in");
      setTimeout(function () {
        el.classList.add("is-settled");
        el.style.removeProperty("--reveal-delay");
      }, delay + 950);
    });
    revealQueue = [];
  }

  var revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        revealObserver.unobserve(entry.target);
        revealQueue.push(entry.target);
      });
      if (revealQueue.length && !revealFrame) {
        revealFrame = requestAnimationFrame(flushReveals);
      }
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
  );

  function setupReveal(el) {
    revealObserver.observe(el);
  }

  /* ------------------------------------------------------------------------
     2. Tilt
     ------------------------------------------------------------------------ */
  var tilts = new Set();
  var visibleTilts = new Set();
  var tiltFrame = 0;

  var tiltVisibility = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) visibleTilts.add(entry.target);
      else visibleTilts.delete(entry.target);
    });
  });

  function maxAngle(el) {
    // Big panels lean less than small cards, so they feel equally heavy.
    return el.offsetWidth > 520 ? 3 : 6;
  }

  function animateTilts() {
    tiltFrame = 0;
    var moving = false;
    tilts.forEach(function (el) {
      var s = el._tilt;
      s.x += (s.tx - s.x) * 0.14;
      s.y += (s.ty - s.y) * 0.14;
      if (Math.abs(s.tx - s.x) > 0.01 || Math.abs(s.ty - s.y) > 0.01) {
        moving = true;
      } else {
        s.x = s.tx;
        s.y = s.ty;
      }
      el.style.setProperty("--tilt-x", s.x.toFixed(3) + "deg");
      el.style.setProperty("--tilt-y", s.y.toFixed(3) + "deg");
    });
    if (moving) tiltFrame = requestAnimationFrame(animateTilts);
  }

  function kickTilts() {
    if (!tiltFrame) tiltFrame = requestAnimationFrame(animateTilts);
  }

  // Lean the card so the point under the pointer sinks away, like pressing it.
  function aimTilt(el, clientX, clientY) {
    var r = el.getBoundingClientRect();
    var px = clamp((clientX - r.left) / r.width, 0, 1);
    var py = clamp((clientY - r.top) / r.height, 0, 1);
    var max = maxAngle(el);
    el._tilt.tx = (py - 0.5) * 2 * max;
    el._tilt.ty = (0.5 - px) * 2 * max;
    el.style.setProperty("--glare-x", (px * 100).toFixed(1) + "%");
    el.style.setProperty("--glare-y", (py * 100).toFixed(1) + "%");
    kickTilts();
  }

  function releaseTilt(el) {
    el._tilt.tx = 0;
    el._tilt.ty = 0;
    el.classList.remove("is-tilting");
    kickTilts();
  }

  function setupTilt(el) {
    el._tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    tilts.add(el);
    tiltVisibility.observe(el);

    var glare = document.createElement("span");
    glare.className = "tilt-glare";
    glare.setAttribute("aria-hidden", "true");
    el.appendChild(glare);
    el.classList.add("tilt");

    el.addEventListener("pointerenter", function (e) {
      if (e.pointerType === "mouse") el.classList.add("is-tilting");
    });
    el.addEventListener("pointermove", function (e) {
      if (e.pointerType === "mouse" || el._pressed) {
        el.classList.add("is-tilting");
        aimTilt(el, e.clientX, e.clientY);
      }
    });
    el.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "mouse") releaseTilt(el);
    });

    // Touch / pen: lean toward the finger while it is down.
    el.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse") return;
      el._pressed = true;
      el.classList.add("is-tilting");
      aimTilt(el, e.clientX, e.clientY);
    });
    ["pointerup", "pointercancel"].forEach(function (type) {
      el.addEventListener(type, function (e) {
        if (e.pointerType === "mouse") return;
        el._pressed = false;
        releaseTilt(el);
      });
    });
  }

  // Motion sensor (Android and most browsers that don't ask permission):
  // cards on screen lean gently as the phone tilts.
  function setupGyro() {
    if (finePointer.matches || !("DeviceOrientationEvent" in window)) return;
    if (typeof DeviceOrientationEvent.requestPermission === "function") return; // iOS asks first; skip
    var base = null;
    window.addEventListener("deviceorientation", function (e) {
      if (e.beta == null || e.gamma == null) return;
      if (!base) base = { beta: e.beta, gamma: e.gamma };
      // Let the neutral position drift slowly, so the way the phone is held
      // becomes "flat" again.
      base.beta += (e.beta - base.beta) * 0.01;
      base.gamma += (e.gamma - base.gamma) * 0.01;
      var dx = clamp((e.gamma - base.gamma) / 25, -1, 1);
      var dy = clamp((e.beta - base.beta) / 25, -1, 1);
      visibleTilts.forEach(function (el) {
        if (el._pressed) return;
        el._tilt.tx = -dy * 3;
        el._tilt.ty = dx * 3;
      });
      kickTilts();
    });
  }

  /* ------------------------------------------------------------------------
     3. Magnetic
     ------------------------------------------------------------------------ */
  var MAGNET_STRENGTH = 0.3;
  var MAGNET_MAX_PX = 10;

  function setupMagnetic(el) {
    if (!finePointer.matches) return;
    el.classList.add("magnetic");
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      var dx = clamp((e.clientX - (r.left + r.width / 2)) * MAGNET_STRENGTH, -MAGNET_MAX_PX, MAGNET_MAX_PX);
      var dy = clamp((e.clientY - (r.top + r.height / 2)) * MAGNET_STRENGTH, -MAGNET_MAX_PX, MAGNET_MAX_PX);
      el.classList.add("is-pulling");
      el.style.translate = dx.toFixed(1) + "px " + dy.toFixed(1) + "px";
    });
    el.addEventListener("pointerleave", function () {
      el.classList.remove("is-pulling");
      el.style.translate = "";
    });
  }

  /* ------------------------------------------------------------------------
     4. Counters
     ------------------------------------------------------------------------ */
  var counterObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        counterObserver.unobserve(entry.target);
        runCounter(entry.target);
      });
    },
    { threshold: 0.6 }
  );

  function runCounter(el) {
    var match = el.textContent.trim().match(/^(\D*)(\d+)(.*)$/);
    if (!match) return;
    var prefix = match[1];
    var target = parseInt(match[2], 10);
    var suffix = match[3];
    var duration = 1400;
    var start = performance.now();
    function step(now) {
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = prefix + Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(step);
    }
    el.textContent = prefix + "0" + suffix;
    requestAnimationFrame(step);
  }

  function setupCounter(el) {
    if (/\d/.test(el.textContent)) counterObserver.observe(el);
  }

  /* ------------------------------------------------------------------------
     Wiring — scan the page now and whenever new content is rendered.
     ------------------------------------------------------------------------ */
  var setups = [
    { selector: SELECTORS.reveal, flag: "_motionReveal", fn: setupReveal },
    { selector: SELECTORS.tilt, flag: "_motionTilt", fn: setupTilt },
    { selector: SELECTORS.magnetic, flag: "_motionMagnetic", fn: setupMagnetic },
    { selector: SELECTORS.counter, flag: "_motionCounter", fn: setupCounter },
  ];

  function scan(scope) {
    setups.forEach(function (s) {
      var list = [];
      if (scope.matches && scope.matches(s.selector)) list.push(scope);
      scope.querySelectorAll(s.selector).forEach(function (el) {
        list.push(el);
      });
      list.forEach(function (el) {
        if (el[s.flag]) return;
        el[s.flag] = true;
        s.fn(el);
      });
    });
  }

  var pendingNodes = [];
  var scanFrame = 0;
  new MutationObserver(function (mutations) {
    mutations.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType === 1 && !n.classList.contains("tilt-glare")) pendingNodes.push(n);
      });
    });
    if (pendingNodes.length && !scanFrame) {
      scanFrame = requestAnimationFrame(function () {
        scanFrame = 0;
        var nodes = pendingNodes;
        pendingNodes = [];
        nodes.forEach(function (n) {
          if (n.isConnected) scan(n);
        });
      });
    }
  }).observe(document.body, { childList: true, subtree: true });

  // Lets :active (press feedback) fire on iOS Safari.
  document.addEventListener("touchstart", function () {}, { passive: true });

  // If the visitor switches reduced motion on mid-visit, settle everything.
  reduceMotion.addEventListener &&
    reduceMotion.addEventListener("change", function (e) {
      if (e.matches) root.classList.remove("motion");
    });

  scan(document.body);
  setupGyro();
  root.classList.add("motion-live");
})();
