/* ==========================================================================
   Home page — keeps the ticker at a steady reading speed whatever its length.
   ========================================================================== */
(function () {
  var SPEED = 70; // pixels per second (about the speed of the old <marquee>)

  function tune() {
    document.querySelectorAll(".marquee__track").forEach(function (track) {
      // The track travels its own width (which includes the 100% lead-in).
      var seconds = Math.max(10, track.offsetWidth / SPEED);
      track.style.setProperty("--marquee-duration", seconds.toFixed(1) + "s");
    });
  }

  tune();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tune);
  window.addEventListener("resize", tune);
})();
