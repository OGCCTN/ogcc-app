/* Download page (index.html): device-specific install steps, a real
   Install button where the browser supports it, a QR code for computers,
   and service times from js/config.js. */
(function () {
  "use strict";
  var C = window.APP_CONFIG || {};
  // Old app links (#/sermons and so on) open the app itself.
  window.addEventListener("hashchange", function () { if (/^#\//.test(location.hash)) location.replace("app.html" + location.hash); });
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // Show this site's real address in the steps (app.ogcctn.church once the domain is set up).
  var host = location.host && !/^(localhost|127\.)/.test(location.host) ? location.host + location.pathname.replace(/index\.html$/, "").replace(/\/$/, "") : "app.ogcctn.church";
  $$(".host").forEach(function (el) { el.textContent = host; });

  // Pick the right steps for this device (only decides which instructions to show).
  var ua = navigator.userAgent;
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/.test(ua);
  var tabs = $$("[data-tab]");
  function showTab(name) {
    tabs.forEach(function (t) {
      var on = t.dataset.tab === name;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    $$(".panel").forEach(function (p) { p.hidden = p.id !== "p-" + name; });
  }
  showTab(isIOS ? "iphone" : isAndroid ? "android" : "computer");
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { showTab(t.dataset.tab); });
    t.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      showTab(next.dataset.tab); next.focus();
    });
  });

  // Chrome, Edge and Android: a real Install button.
  var deferred = null;
  var wraps = $$("[data-install-wrap]");
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferred = e;
    wraps.forEach(function (w) { w.hidden = false; });
  });
  window.addEventListener("appinstalled", function () {
    deferred = null;
    wraps.forEach(function (w) { w.hidden = true; });
    $("#installedNote").hidden = false;
  });
  function install() {
    if (!deferred) return Promise.resolve(false);
    deferred.prompt();
    return deferred.userChoice.then(function () {
      deferred = null;
      wraps.forEach(function (w) { w.hidden = true; });
      return true;
    }, function () { return false; });
  }
  $$("[data-install]").forEach(function (b) { b.addEventListener("click", install); });

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  $("#get").addEventListener("click", function () {
    install().then(function (done) {
      if (!done) $("#install").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    });
  });

  // QR code for people reading this on a computer.
  function drawQR() {
    if (!window.qrcode) return;
    var url = location.origin + location.pathname.replace(/index\.html$/, "");
    try {
      var qr = window.qrcode(0, "M");
      qr.addData(url); qr.make();
      $("#qr").innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
      $("#qrWrap").hidden = false;
    } catch (e) { /* leave it hidden */ }
  }
  if (window.qrcode) drawQR(); else window.addEventListener("load", drawQR);

  // Service times and address from js/config.js, so they stay in one place.
  if (Array.isArray(C.services) && C.services.length) {
    var ul = $("#times"); ul.textContent = "";
    C.services.forEach(function (s) {
      var li = document.createElement("li");
      var a = document.createElement("span"); a.textContent = s.name;
      var b = document.createElement("b"); b.textContent = s.time;
      li.appendChild(a); li.appendChild(b); ul.appendChild(li);
    });
  }
  if (C.address) $("#addr").textContent = C.address;
  if (C.mapsUrl && /^https:\/\//.test(C.mapsUrl)) $("#directions").href = C.mapsUrl;

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
})();
