/* ==========================================================================
   Site navbar — written once here, rendered into <nav id="site-nav"> on
   every page. Loaded right after that element (not deferred) so the bar is
   on screen before the first paint.
   ========================================================================== */
(function () {
  // Let CSS know motion is allowed, before anything is painted.
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("motion");
  }

  var LINKS = [
    { href: "index.html", label: "Home" },
    { href: "about.html", label: "About" },
    { href: "work.html", label: "Works" },
    { href: "certificates.html", label: "Certificates" },
    { href: "contact.html", label: "Contact" },
  ];

  var nav = document.getElementById("site-nav");
  if (!nav) return;

  var current = location.pathname.split("/").pop() || "index.html";

  nav.innerHTML =
    '<section class="logo">' +
    '  <img src="assets/images/profile/photo.jpeg" alt="Piyush Jain" width="50" height="50" />' +
    "</section>" +
    '<section class="nav-links" id="nav-links">' +
    LINKS.map(function (l) {
      var active = l.href === current ? ' aria-current="page"' : "";
      return '<a href="' + l.href + '"' + active + ">" + l.label + "</a>";
    }).join("") +
    "</section>" +
    '<section class="talk-btn"><a href="chatbot.html">CHATBOT</a></section>' +
    '<button class="hamburger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links">' +
    '  <i class="fas fa-bars"></i>' +
    "</button>";

  var hamburger = nav.querySelector(".hamburger");
  var navLinks = nav.querySelector(".nav-links");
  var icon = hamburger.querySelector("i");

  function setOpen(open) {
    navLinks.classList.toggle("active", open);
    icon.classList.toggle("fa-bars", !open);
    icon.classList.toggle("fa-times", open);
    hamburger.setAttribute("aria-expanded", String(open));
    hamburger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  hamburger.addEventListener("click", function () {
    setOpen(!navLinks.classList.contains("active"));
  });

  // Close the mobile menu when a link is chosen.
  navLinks.addEventListener("click", function (e) {
    if (e.target.closest("a") && window.innerWidth <= 992) setOpen(false);
  });
})();
