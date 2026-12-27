/* ==========================================================
   Beauty Paradise & Nail Spa – JavaScript
   IMD318 Group Project (learning website)
   ========================================================== */
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var WA_NUMBER = "60167591413"; // Beauty Paradise WhatsApp number

  /* ---------- Mobile menu ---------- */
  var toggle = $(".menu-toggle"), menu = $(".menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  $$(".sub-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var li = btn.parentNode;
      li.classList.toggle("open");
      btn.textContent = li.classList.contains("open") ? "−" : "+";
    });
  });

  /* ---------- Sticky nav state + back to top ---------- */
  var nav = $("#navbar"), topBtn = $(".back-to-top");
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle("scrolled", y > 200);
    if (topBtn) topBtn.classList.toggle("show", y > 500);
  }
  window.addEventListener("scroll", onScroll);
  onScroll();

  /* ---------- Scroll reveal ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Homepage slider ---------- */
  var slides = $$(".slide");
  if (slides.length) {
    var current = 0, timer, dotsBox = $(".dots");
    slides.forEach(function (s, i) {
      var d = document.createElement("button");
      d.type = "button";
      d.setAttribute("aria-label", "Go to slide " + (i + 1));
      d.addEventListener("click", function () { go(i); restart(); });
      dotsBox.appendChild(d);
    });
    var dots = $$(".dots button");
    function go(n) {
      slides[current].classList.remove("active"); dots[current].classList.remove("on");
      current = (n + slides.length) % slides.length;
      slides[current].classList.add("active"); dots[current].classList.add("on");
    }
    function restart() { clearInterval(timer); timer = setInterval(function () { go(current + 1); }, 5500); }
    $(".slide-btn.next").addEventListener("click", function () { go(current + 1); restart(); });
    $(".slide-btn.prev").addEventListener("click", function () { go(current - 1); restart(); });
    go(0); restart();
  }

  /* ---------- Animated counters ---------- */
  $$(".count").forEach(function (el) {
    var target = parseInt(el.getAttribute("data-target"), 10), started = false;
    function run() {
      if (started) return; started = true;
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / 1400, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en, obs) { if (en[0].isIntersecting) { run(); obs.disconnect(); } }).observe(el);
    } else { run(); }
  });

  /* ---------- Testimonial rotator ---------- */
  var quotes = $$(".quote");
  if (quotes.length > 1) {
    var q = 0;
    setInterval(function () {
      quotes[q].classList.remove("active");
      q = (q + 1) % quotes.length;
      quotes[q].classList.add("active");
    }, 4500);
  }

  /* ---------- Opening status (sample hours 10am–8pm, Malaysia time) ---------- */
  $$(".open-status").forEach(function (el) {
    var open = parseInt(el.getAttribute("data-open"), 10), close = parseInt(el.getAttribute("data-close"), 10);
    var now = new Date();
    var myHour = (now.getUTCHours() + 8) % 24 + now.getUTCMinutes() / 60; // Malaysia is UTC+8
    var isOpen = myHour >= open && myHour < close;
    el.textContent = isOpen ? "● Open now" : "● Closed now – opens at " + open + ".00 am";
    el.classList.add(isOpen ? "is-open" : "is-closed");
  });

  /* ---------- Gallery filter + lightbox ---------- */
  var items = $$(".g-item");
  $$(".filter").forEach(function (btn) {
    btn.addEventListener("click", function () {
      $$(".filter").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var f = btn.getAttribute("data-filter");
      items.forEach(function (it) {
        it.classList.toggle("hide", f !== "all" && it.getAttribute("data-cat") !== f);
      });
    });
  });
  var lb = $(".lightbox");
  if (lb && items.length) {
    var lbImg = $("img", lb), lbCap = $(".lb-caption", lb), idx = 0;
    function visible() { return items.filter(function (i) { return !i.classList.contains("hide"); }); }
    function show(i) {
      var list = visible(); idx = (i + list.length) % list.length;
      lbImg.src = list[idx].getAttribute("href");
      lbImg.alt = list[idx].getAttribute("title");
      lbCap.textContent = list[idx].getAttribute("title");
    }
    items.forEach(function (it) {
      it.addEventListener("click", function (e) {
        e.preventDefault();
        show(visible().indexOf(it));
        lb.classList.add("open"); lb.setAttribute("aria-hidden", "false");
      });
    });
    function close() { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); }
    $(".lb-close", lb).addEventListener("click", close);
    $(".lb-next", lb).addEventListener("click", function () { show(idx + 1); });
    $(".lb-prev", lb).addEventListener("click", function () { show(idx - 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(idx + 1);
      if (e.key === "ArrowLeft") show(idx - 1);
    });
  }

  /* ---------- FAQ accordion + search ---------- */
  $$(".faq-q").forEach(function (q) {
    q.addEventListener("click", function () {
      var item = q.parentNode, open = item.classList.toggle("open");
      q.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  var faqFilter = $("#faqFilter");
  if (faqFilter) {
    faqFilter.addEventListener("input", function () {
      var term = faqFilter.value.toLowerCase();
      $$(".faq-item").forEach(function (it) {
        it.style.display = it.textContent.toLowerCase().indexOf(term) > -1 ? "" : "none";
      });
    });
  }

  /* ---------- Price estimator (VIP / normal price) ---------- */
  var estForm = $(".est-form");
  if (estForm) {
    var updateEst = function () {
      var tierInput = $("input[name=tier]:checked", estForm);
      var tier = tierInput ? tierInput.value : "np";
      var total = 0;
      $$(".est-item input", estForm).forEach(function (c) {
        var price = parseInt(c.getAttribute("data-" + tier), 10);
        c.parentNode.querySelector("span").textContent = "RM " + price;
        if (c.checked) total += price;
      });
      $("#estTotal").textContent = total;
    };
    estForm.addEventListener("change", updateEst);
    updateEst();
  }

  /* ---------- Promotion countdown ---------- */
  var cd = $(".countdown");
  if (cd) {
    var end = new Date(cd.getAttribute("data-end") + "+08:00").getTime();
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    var tick = function () {
      var diff = Math.max(0, end - Date.now());
      $(".cd-d", cd).textContent = pad(Math.floor(diff / 864e5));
      $(".cd-h", cd).textContent = pad(Math.floor(diff / 36e5) % 24);
      $(".cd-m", cd).textContent = pad(Math.floor(diff / 6e4) % 60);
      $(".cd-s", cd).textContent = pad(Math.floor(diff / 1e3) % 60);
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- Tip of the day ---------- */
  var tipEl = $("#tipOfDay");
  if (tipEl) {
    var tips = $$(".tip h3").map(function (h) { return h.textContent; });
    var t = new Date().getDate() % tips.length;
    tipEl.textContent = tips[t];
    $("#newTip").addEventListener("click", function () {
      t = (t + 1) % tips.length;
      tipEl.style.opacity = 0;
      setTimeout(function () { tipEl.textContent = tips[t]; tipEl.style.opacity = 1; }, 250);
    });
  }

  /* ---------- Form validation helpers ---------- */
  function check(form) {
    var ok = true;
    $$("[required]", form).forEach(function (f) {
      var bad = !f.value.trim() || (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value)) ||
                (f.type === "tel" && !/^[0-9+\-\s]{9,15}$/.test(f.value));
      f.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    return ok;
  }
  function message(form, text, good) {
    var m = $(".form-msg", form);
    m.textContent = text;
    m.className = "form-msg " + (good ? "ok" : "err");
  }

  /* Appointment form -> WhatsApp */
  var booking = $("#bookingForm");
  if (booking) {
    var dateField = $("#bDate");
    dateField.min = new Date().toISOString().split("T")[0];
    booking.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!check(booking)) { message(booking, "Please complete all required fields correctly.", false); return; }
      var text = "Hi Beauty Paradise, I would like to book an appointment.%0A" +
        "Name: " + encodeURIComponent($("#bName").value) + "%0A" +
        "Phone: " + encodeURIComponent($("#bPhone").value) + "%0A" +
        "Service: " + encodeURIComponent($("#bService").value) + "%0A" +
        "VIP member: " + encodeURIComponent($("#bVip") ? $("#bVip").value : "-") + "%0A" +
        "Date: " + encodeURIComponent(dateField.value) + "%0A" +
        "Time: " + encodeURIComponent($("#bTime").value) + "%0A" +
        "Notes: " + encodeURIComponent($("#bNotes").value || "-");
      message(booking, "Thank you! WhatsApp is opening with your booking details…", true);
      window.open("https://wa.me/" + WA_NUMBER + "?text=" + text, "_blank");
    });
  }

  /* Feedback form */
  var fb = $("#feedbackForm");
  if (fb) {
    fb.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!check(fb)) { message(fb, "Please fill in your name, a valid email and your message.", false); return; }
      var name = $("#fName").value.split(" ")[0];
      message(fb, "Thank you, " + name + "! Your feedback has been received. (Demo form – no data is sent.)", true);
      fb.reset();
    });
    fb.addEventListener("reset", function () { $$(".invalid", fb).forEach(function (f) { f.classList.remove("invalid"); }); });
  }


  /* ---------- Background music (off until the visitor turns it on; remembered between pages) ---------- */
  var bgm = $("#bgm"), musicBtn = $(".music-btn");
  if (bgm && musicBtn) {
    var store = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
    var label = $(".music-label", musicBtn), fade;
    var ui = function (on) {
      musicBtn.classList.toggle("on", on);
      musicBtn.setAttribute("aria-pressed", on ? "true" : "false");
      label.textContent = on ? "Music on" : "Play music";
      musicBtn.title = on ? "Pause music" : "Play relaxing spa music";
    };
    var fadeTo = function (target, done) {
      clearInterval(fade);
      fade = setInterval(function () {
        var v = bgm.volume + (target > bgm.volume ? 0.02 : -0.03);
        if ((target > bgm.volume && v >= target) || (target <= bgm.volume && v <= target)) {
          bgm.volume = Math.max(0, Math.min(1, target)); clearInterval(fade); if (done) done();
        } else { bgm.volume = Math.max(0, Math.min(1, v)); }
      }, 60);
    };
    var start = function () {
      var t = parseFloat(store("bp-music-time") || "0");
      bgm.volume = 0;
      var go = function () { fadeTo(0.35); ui(true); };
      var p = bgm.play();
      if (p && p.then) {
        p.then(function () { if (t && Math.abs(bgm.currentTime - t) > 1) { try { bgm.currentTime = t; } catch (e) {} } go(); })
         .catch(function () {
           ui(false);
           var resume = function () { document.removeEventListener("pointerdown", resume); document.removeEventListener("keydown", resume); if (store("bp-music") === "on") start(); };
           document.addEventListener("pointerdown", resume); document.addEventListener("keydown", resume);
         });
      } else { go(); }
    };
    var stop = function () { fadeTo(0, function () { bgm.pause(); }); ui(false); };
    musicBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (musicBtn.classList.contains("on")) { store("bp-music", "off"); stop(); }
      else { store("bp-music", "on"); start(); }
    });
    window.addEventListener("pagehide", function () { if (!bgm.paused) store("bp-music-time", String(bgm.currentTime)); });
    if (store("bp-music") === "on") { start(); }
  }

  /* ---------- External links open in a new tab ---------- */
  $$("a.ext").forEach(function (a) { a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); });

  /* ---------- Last updated ---------- */
  var lu = $$(".last-updated");
  var mod = new Date(document.lastModified);
  if (!isNaN(mod) && mod.getFullYear() > 2025) {
    var txt = mod.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    lu.forEach(function (el) { el.textContent = txt; });
  }
})();
