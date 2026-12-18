/* CASE STUDIES — slideshow, lightbox, back-to-top. Loaded after script.js. */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isZh = function () { return document.documentElement.lang === "zh-Hant"; };
  var toArr = function (list) { return Array.prototype.slice.call(list); };

  /* back to top */
  var totop = document.getElementById("totop");
  if (totop) {
    window.addEventListener("scroll", function () {
      totop.classList.toggle("show", window.scrollY > 600);
    }, { passive: true });
    totop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
  }

  /* slideshow */
  var show = document.getElementById("ocac");
  if (show) {
    var slides = toArr(show.querySelectorAll(".slide"));
    var dotWrap = show.querySelector(".dots");
    var cur = 0;
    slides.forEach(function (_, n) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Go to slide " + (n + 1));
      b.addEventListener("click", function () { go(n); });
      dotWrap.appendChild(b);
    });
    var dots = toArr(dotWrap.children);
    function go(n) {
      cur = (n + slides.length) % slides.length;
      slides.forEach(function (s, x) { s.classList.toggle("on", x === cur); });
      dots.forEach(function (d, x) { d.classList.toggle("on", x === cur); });
    }
    show.querySelector(".arw.r").addEventListener("click", function () { go(cur + 1); });
    show.querySelector(".arw.l").addEventListener("click", function () { go(cur - 1); });
    var stage = show.querySelector(".stage"), sx = 0;
    stage.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) go(dx < 0 ? cur + 1 : cur - 1);
    });
    go(0);
  }

  /* lightbox */
  var lb = document.getElementById("lb");
  if (lb) {
    var im = document.getElementById("lb-img"), cap = document.getElementById("lb-cap");
    var opener = null, idx = 0;
    var pics = function () { return toArr(document.querySelectorAll("img.zoom")); };
    function paint() {
      var a = pics(); if (!a.length) return;
      idx = (idx + a.length) % a.length;
      var p = a[idx];
      im.src = p.currentSrc || p.src;
      im.alt = p.alt || "";
      cap.textContent = (isZh() ? p.dataset.capZh : p.dataset.cap) || "";
    }
    function open(p) {
      opener = document.activeElement;
      idx = pics().indexOf(p);
      lb.classList.add("open");
      document.body.classList.add("lb-open");
      lb.setAttribute("aria-hidden", "false");
      paint();
      lb.querySelector(".lb-close").focus();
    }
    function close() {
      lb.classList.remove("open");
      document.body.classList.remove("lb-open");
      lb.setAttribute("aria-hidden", "true");
      im.src = "";
      if (opener && opener.focus) opener.focus();
    }
    document.addEventListener("click", function (e) {
      var p = e.target.closest && e.target.closest("img.zoom");
      if (p) open(p);
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function (e) { e.stopPropagation(); idx--; paint(); });
    lb.querySelector(".lb-next").addEventListener("click", function (e) { e.stopPropagation(); idx++; paint(); });
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.tagName === "FIGURE") close();
    });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") { idx++; paint(); }
      else if (e.key === "ArrowLeft") { idx--; paint(); }
    });
  }
})();
