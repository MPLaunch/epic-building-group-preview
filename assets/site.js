/* Epic Building Group preview: menus, the three-bar quote card, project filters, a photo viewer, the panel.
   Demo forms send nothing. */
(function () {
  var d = document;
  // menus: the three bars of the logo
  d.querySelectorAll(".dd").forEach(function (dd) {
    var b = dd.querySelector(".ddb");
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      d.querySelectorAll(".dd.open").forEach(function (x) { if (x !== dd) { x.classList.remove("open"); x.querySelector(".ddb").setAttribute("aria-expanded", "false"); } });
      var o = dd.classList.toggle("open"); b.setAttribute("aria-expanded", o);
    });
  });
  d.addEventListener("click", function () { d.querySelectorAll(".dd.open").forEach(function (x) { x.classList.remove("open"); x.querySelector(".ddb").setAttribute("aria-expanded", "false"); }); });
  var mb = d.querySelector(".mbtn"), sh = d.getElementById("sheet");
  if (mb && sh) mb.addEventListener("click", function () { var open = sh.hidden; sh.hidden = !open; mb.setAttribute("aria-expanded", open); mb.textContent = open ? "Close" : "Menu"; d.body.classList.toggle("menu-open", open); solid(); });

  // header: see-through over the photo (their own website's look), solid once you scroll or open a menu
  var top = d.querySelector(".top.over");
  function solid() { if (top) top.classList.toggle("solid", window.scrollY > 40 || (sh && !sh.hidden) || !!d.querySelector(".dd.open")); }
  window.addEventListener("scroll", solid, { passive: true });
  d.addEventListener("click", function () { setTimeout(solid, 0); });
  solid();

  // "Request a quote" anywhere: scroll to the nearest quote card and open its first step
  d.querySelectorAll("[data-go]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var cards = d.querySelectorAll(".qcard"); if (!cards.length) return;
      e.preventDefault();
      var tgt = cards[0], vh = window.innerHeight;
      // the hero card if it is still on screen, otherwise the one at the end of the page
      var r = cards[0].getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh || a.closest(".callbar") || a.closest(".ps-d") || a.closest(".phero")) tgt = cards[cards.length - 1];
      tgt.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      tgt.classList.add("ping"); setTimeout(function () { tgt.classList.remove("ping"); }, 1400);
      var first = tgt.querySelector(".pick"); if (first) first.focus({ preventScroll: true });
      if (sh && !sh.hidden) mb.click();
    });
  });

  // quote card: step 1 = tap a bar (the logo's three bars), step 2 = name, phone, suburb
  d.querySelectorAll("[data-quote]").forEach(function (f) {
    var s2 = f.querySelector(".s2"), job = f.querySelector('input[name="job"]');
    f.querySelectorAll(".pick").forEach(function (p) {
      p.addEventListener("click", function () {
        f.querySelectorAll(".pick").forEach(function (x) { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
        p.classList.add("on"); p.setAttribute("aria-pressed", "true");
        job.value = p.getAttribute("data-job");
        var was = s2.classList.contains("show");
        s2.classList.add("show");
        if (!was) { var n = f.querySelector('input[name="name"]'); if (n) setTimeout(function () { n.focus({ preventScroll: true }); }, 60); }
      });
    });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = Array.prototype.filter.call(f.querySelectorAll("[required]"), function (i) { return !i.value.trim(); });
      if (bad.length) { bad.forEach(function (i) { i.classList.add("bad"); }); bad[0].focus(); return; }
      f.querySelector(".qdone").hidden = false;
      var btn = f.querySelector(".send"); btn.disabled = true; btn.textContent = "Sent (preview)";
    });
    f.addEventListener("input", function (e) { if (e.target.value.trim()) e.target.classList.remove("bad"); });
  });

  // projects: filter chips
  var chips = d.querySelectorAll(".chip"), all = d.getElementById("allcards");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      chips.forEach(function (x) { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
      c.classList.add("on"); c.setAttribute("aria-pressed", "true");
      var f = c.getAttribute("data-f");
      all.querySelectorAll(".pc").forEach(function (p) { p.hidden = !(f === "all" || (" " + p.getAttribute("data-cats") + " ").indexOf(" " + f + " ") > -1); });
    });
  });

  // photo viewer for project galleries
  var gs = d.querySelectorAll("[data-lb]");
  if (gs.length) {
    var lb = d.createElement("div"); lb.className = "lb"; lb.hidden = true;
    lb.innerHTML = '<button class="lbx" type="button" aria-label="Close">&times;</button><button class="lbp" type="button" aria-label="Previous photo">&larr;</button><img alt=""><button class="lbn" type="button" aria-label="Next photo">&rarr;</button>';
    d.body.appendChild(lb);
    var im = lb.querySelector("img"), cur = 0;
    function show(i) { cur = (i + gs.length) % gs.length; im.src = gs[cur].getAttribute("href"); im.alt = gs[cur].querySelector("img").alt; lb.hidden = false; }
    gs.forEach(function (g, i) { g.addEventListener("click", function (e) { e.preventDefault(); show(i); }); });
    lb.querySelector(".lbx").onclick = function () { lb.hidden = true; };
    lb.querySelector(".lbp").onclick = function () { show(cur - 1); };
    lb.querySelector(".lbn").onclick = function () { show(cur + 1); };
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.hidden = true; });
    d.addEventListener("keydown", function (e) { if (lb.hidden) return; if (e.key === "Escape") lb.hidden = true; if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });
  }

  // "Design preview" note
  var ab = d.getElementById("aboutbox");
  d.querySelectorAll("[data-about]").forEach(function (b) { b.addEventListener("click", function () { ab.hidden = !ab.hidden; }); });
  d.querySelectorAll("[data-close-about]").forEach(function (b) { b.addEventListener("click", function () { ab.hidden = true; }); });

  // "Why these pages?" panel, stuck to the left edge
  var panel = d.getElementById("why"), KEY = "why-auto-opened";
  function seen() { try { sessionStorage.setItem(KEY, "1"); } catch (e) {} }
  function wasSeen() { try { return !!sessionStorage.getItem(KEY); } catch (e) { return false; } }
  function openPanel() { panel.hidden = false; seen(); var x = panel.querySelector(".px"); if (x) x.focus({ preventScroll: true }); }
  d.querySelectorAll("[data-why]").forEach(function (b) { b.addEventListener("click", openPanel); });
  if (panel) {
    panel.addEventListener("click", function (e) { if (e.target === panel || e.target.hasAttribute("data-close")) panel.hidden = true; });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") panel.hidden = true; });
    // HARD RULE (Peter, 2 Dec 2026): opens by itself 5 seconds after the page loads, once per visit; waits while someone
    // types in a form; never for Google's speed test, so the score measures the website itself.
    if (!/Lighthouse|PageSpeed|Speed Insights/i.test(navigator.userAgent) && !wasSeen()) {
      var waited = 0;
      var tryOpen = function () {
        var a = d.activeElement;
        if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && waited < 30000) { waited += 2000; setTimeout(tryOpen, 2000); return; }
        if (!wasSeen() && panel.hidden) openPanel();
      };
      setTimeout(tryOpen, 5000);
    }
  }
})();
