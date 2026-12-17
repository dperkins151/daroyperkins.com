/* daroyperkins.com — upgrade interactions: stat counters, before/after
   sliders, project map. Vanilla JS, respects prefers-reduced-motion. */
(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile menu (shared with the inline fallback on other pages) */
  var menuBtn = document.getElementById("menuBtn");
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      document.getElementById("navLinks").classList.toggle("open");
    });
  }

  /* ---- Animated stat counters ---- */
  function formatVal(v, el) {
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var s = decimals > 0 ? v.toFixed(decimals) : Math.round(v).toLocaleString("en-US");
    return (el.getAttribute("data-prefix") || "") + s + (el.getAttribute("data-suffix") || "");
  }
  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-target"));
    if (reduceMotion) { el.textContent = formatVal(target, el); return; }
    var dur = 1500, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatVal(target * eased, el);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = formatVal(target, el);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll(".counter b[data-target]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { io.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---- Before / after sliders ---- */
  document.querySelectorAll("[data-ba]").forEach(function (fig) {
    var stage = fig.querySelector(".ba-stage");
    var range = fig.querySelector(".ba-range");
    function setPos(v) {
      v = Math.max(0, Math.min(100, v));
      stage.style.setProperty("--pos", v + "%");
      if (range) range.value = v;
    }
    if (range) {
      range.addEventListener("input", function () { setPos(parseFloat(range.value)); });
    }
    var dragging = false;
    function fromEvent(e) {
      var r = stage.getBoundingClientRect();
      var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
      setPos((x / r.width) * 100);
    }
    stage.addEventListener("pointerdown", function (e) { dragging = true; fromEvent(e); });
    window.addEventListener("pointermove", function (e) { if (dragging) fromEvent(e); });
    window.addEventListener("pointerup", function () { dragging = false; });
    setPos(50);
  });

  /* ---- Interactive project map ---- */
  var wrap = document.querySelector(".map-wrap");
  if (wrap) {
    var card = wrap.querySelector(".map-card");
    var cardImg = card.querySelector("img");
    var cardTitle = card.querySelector("h3");
    var cardMeta = card.querySelector(".map-meta");
    var cardText = card.querySelector(".map-text");
    var pins = wrap.querySelectorAll(".map-pin");
    function closeCard() {
      card.hidden = true;
      pins.forEach(function (p) { p.classList.remove("active"); });
    }
    pins.forEach(function (pin) {
      pin.addEventListener("click", function () {
        var wasActive = pin.classList.contains("active");
        pins.forEach(function (p) { p.classList.remove("active"); });
        if (wasActive) { card.hidden = true; return; }
        pin.classList.add("active");
        cardImg.src = pin.getAttribute("data-img");
        cardImg.alt = pin.getAttribute("data-alt") || "";
        cardTitle.textContent = pin.getAttribute("data-name");
        cardMeta.textContent = pin.getAttribute("data-meta");
        cardText.textContent = pin.getAttribute("data-text");
        card.hidden = false;
        /* Position the card near the pin, clamped inside the map. */
        var wx = parseFloat(pin.style.left), wy = parseFloat(pin.style.top);
        var cardW = Math.min(320, wrap.clientWidth - 24);
        var left = (wx / 100) * wrap.clientWidth + 18;
        if (left + cardW > wrap.clientWidth - 12) left = (wx / 100) * wrap.clientWidth - cardW - 18;
        if (left < 12) left = 12;
        var top = (wy / 100) * wrap.clientHeight - 40;
        top = Math.max(12, Math.min(top, wrap.clientHeight - card.offsetHeight - 12));
        card.style.left = left + "px";
        card.style.top = top + "px";
      });
    });
    var closeBtn = card.querySelector(".map-close");
    if (closeBtn) closeBtn.addEventListener("click", closeCard);
  }
})();
