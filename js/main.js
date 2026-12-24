/* Hiệu ứng cuộn: reveal từng khối, parallax theo scroll, nghiêng 3D theo con trỏ */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ── 1. reveal khi vào viewport ── */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  if (reduce || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    revealItems.forEach(function (el) { io.observe(el); });
  }

  if (reduce) return;

  /* ── 2. parallax theo scroll ── */
  var layers = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  var canvas = document.getElementById("scene");
  var heroInner = document.querySelector(".hero__inner");
  var ticking = false;

  function applyScroll() {
    ticking = false;
    var vh = window.innerHeight || 1;

    for (var i = 0; i < layers.length; i++) {
      var el = layers[i];
      var speed = parseFloat(el.getAttribute("data-parallax")) || 0;
      var rect = el.getBoundingClientRect();
      var center = rect.top + rect.height / 2 - vh / 2;
      var offset = (center / vh) * speed;
      el.style.setProperty("--py", offset.toFixed(2) + "px");
    }

    var k = Math.min(1, Math.max(0, window.scrollY / vh));

    if (heroInner) {
      heroInner.style.transform = "translate3d(0," + (k * 90).toFixed(1) + "px,0)";
      heroInner.style.opacity = (1 - k * 1.25).toFixed(3);
    }

    if (canvas) {
      canvas.style.opacity = (1 - k * 1.6).toFixed(3);
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(applyScroll);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  window.addEventListener("load", onScroll);
  applyScroll();

  /* ── 3. nghiêng 3D theo con trỏ ── */
  if (!canHover) return;

  var tilts = Array.prototype.slice.call(document.querySelectorAll("[data-tilt]"));
  var MAX_Y = 7;
  var MAX_X = 5;

  tilts.forEach(function (el) {
    var raf = 0;
    var pending = null;

    function render() {
      raf = 0;
      if (!pending) return;
      el.style.setProperty("--ry", (pending.x * MAX_Y).toFixed(2) + "deg");
      el.style.setProperty("--rx", (-pending.y * MAX_X).toFixed(2) + "deg");
    }

    el.addEventListener("pointermove", function (e) {
      var rect = el.getBoundingClientRect();
      pending = {
        x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
        y: ((e.clientY - rect.top) / rect.height - 0.5) * 2
      };
      if (!raf) raf = requestAnimationFrame(render);
    });

    el.addEventListener("pointerleave", function () {
      pending = null;
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--rx", "0deg");
    });
  });
})();
