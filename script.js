(function () {
  var KEY = "habitos-v1";
  var COLORS = ["#FF6B5B", "#FF9F1C", "#FFD23F", "#8BD84B", "#2EC4B6", "#4CC9F0", "#9B7BFF", "#FF7EB6"];
  var SRC = { habitos: "habitos.html", parchis: "parchis.html" };
  var TITULO = { habitos: "Mis hábitos", parchis: "Parchís" };
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Navegación entre portal y apps ---------- */
  function route() {
    var r = location.hash.replace("#", "");
    var enApp = r === "habitos" || r === "parchis";
    $("home").hidden = enApp;
    $("apps").hidden = !enApp;
    ["habitos", "parchis"].forEach(function (k) {
      var f = $("f-" + k);
      if (k === r) {
        if (!f.getAttribute("src")) f.setAttribute("src", SRC[k]);
        f.hidden = false;
      } else {
        f.hidden = true; // se conserva cargado: no pierdes la partida al cambiar
      }
    });
    document.querySelectorAll(".bar nav a").forEach(function (a) {
      a.classList.toggle("on", a.dataset.r === r);
    });
    document.title = enApp ? TITULO[r] + " · Cumple y juega" : "Cumple y juega";
    if (!enApp) stats();
  }

  /* ---------- Resumen de hábitos de hoy ---------- */
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function hoyKey() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  function stats() {
    var habits = [];
    try { habits = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { habits = []; }
    var k = hoyKey();
    var hechos = habits.filter(function (h) { return h.done && h.done[k]; }).length;
    var total = habits.length;

    $("seg").innerHTML = total
      ? habits.map(function (h, i) {
          var c = COLORS[(h.c != null ? h.c : i) % COLORS.length];
          return '<i style="' + (h.done && h.done[k] ? "background:" + c : "") + '"></i>';
        }).join("")
      : "<i></i>";
    $("seg").setAttribute("aria-label", "Hábitos de hoy: " + hechos + " de " + total);

    $("ringN").textContent = hechos + "/" + total;
    $("arc").setAttribute("stroke-dasharray", (total ? hechos / total * 264 : 0) + " 264");

    var t;
    if (!total) t = "Añade tus primeros hábitos para empezar el día.";
    else if (hechos === total) t = "🎉 ¡Todo cumplido! Te has ganado una partida de parchís.";
    else {
      var f = total - hechos;
      t = "Te " + (f === 1 ? "falta 1 hábito" : "faltan " + f + " hábitos") + " para ganarte la partida.";
    }
    $("premio").textContent = t;
  }

  /* ---------- Dado de la portada ---------- */
  var PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  var PIPCOL = ["#f5c518", "", "#2f7de1", "#9B7BFF", "#FF4F8B", "#2EC4B6", "#e53935", "", "#2eaa4a"];
  var die = $("die");
  function cara(v) {
    die.innerHTML = "";
    for (var i = 0; i < 9; i++) {
      var e = document.createElement("i");
      if (PIPS[v].indexOf(i) >= 0) e.style.background = PIPCOL[i] || "#1E1245";
      die.appendChild(e);
    }
  }
  die.addEventListener("click", function () {
    die.classList.remove("roll");
    void die.offsetWidth;
    die.classList.add("roll");
    setTimeout(function () { cara(1 + Math.floor(Math.random() * 6)); }, 260);
  });
  cara(5);

  window.addEventListener("hashchange", route);
  window.addEventListener("storage", function (e) { if (e.key === KEY) stats(); });
  route();
})();
