(function () {
  // ===== Configuración (edita aquí) =====
  var WA = "51999999999";          // WhatsApp: código de país + número, sin + ni espacios
  var ADMIN_PASS = "admin123";     // Clave de demostración del administrador
  var KEY = "acobamba_v2";
  var U = "https://images.unsplash.com/";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function wa(msg) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg); }
  var CATS = { art: "Artesanías", pan: "Panadería", pos: "Postres" };

  function seed() {
    return {
      places: [
        { id: "t1", t: "Mirador del valle", d: "Vista amplia de los cerros y campos de cultivo. Ideal al amanecer.", l: "Cerros a las afueras de Acobamba", img: "img/turismo1.jpg" },
        { id: "t2", t: "Ruta de los andenes", d: "Caminata corta entre terrazas agrícolas que aún se trabajan.", l: "Comunidad campesina cercana", img: "img/turismo2.jpg" },
        { id: "t3", t: "Cumbres y cielo abierto", d: "Punto de observación de montañas y paisaje de puna.", l: "Zona alta, a pocas horas del pueblo", img: "img/turismo3.jpg" },
        { id: "t4", t: "Bosque y quebrada", d: "Sendero con sombra, agua y aves, ideal para una tarde tranquila.", l: "Quebrada junto al valle", img: "img/turismo4.jpg" }
      ],
      products: [
        { id: "p1", c: "art", t: "Telar andino", d: "Tejidos en lana de oveja, teñidos con plantas.", p: "S/ 60 – 180", who: "Taller de ejemplo", img: U + "photo-1590735213920-68192a487bc2?auto=format&fit=crop&w=800&q=70", st: "ok" },
        { id: "p2", c: "art", t: "Cerámica de la zona", d: "Tazas y platos hechos y pintados a mano.", p: "S/ 25 – 70", who: "Taller de ejemplo", img: U + "photo-1582735689369-4fe89db7114c?auto=format&fit=crop&w=800&q=70", st: "ok" },
        { id: "p3", c: "pan", t: "Pan de horno de barro", d: "Hogazas y panes dulces horneados al amanecer.", p: "S/ 1 – 15", who: "Panadería de ejemplo", img: U + "photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=70", st: "ok" },
        { id: "p4", c: "pan", t: "Roscas y empanadas", d: "Masa casera con rellenos de temporada.", p: "S/ 2 – 8", who: "Panadería de ejemplo", img: U + "photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=70", st: "ok" },
        { id: "p5", c: "pos", t: "Postres típicos", d: "Dulces tradicionales hechos por encargo.", p: "S/ 5 – 30", who: "Repostería de ejemplo", img: U + "photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=70", st: "ok" },
        { id: "p6", c: "pos", t: "Dulces de temporada", d: "Mermeladas, manjares y golosinas caseras.", p: "S/ 8 – 25", who: "Repostería de ejemplo", img: U + "photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=70", st: "ok" },
        { id: "p7", c: "pan", t: "Pan de quinua", d: "Pan integral con quinua de la zona. (Pendiente de aprobación)", p: "S/ 1 – 3", who: "María (ejemplo)", img: "", st: "pend" }
      ],
      likes: {}, requests: []
    };
  }
  var S = null;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!S || !S.places) S = seed();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var role = "visitante", askAdmin = false, filter = "all";
  function isAdmin() { return role === "admin"; }
  function toast(t) { var el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toast.h); toast.h = setTimeout(function () { el.classList.remove("show"); }, 2800); }
  function today() { return new Date().toLocaleDateString("es-PE"); }

  // ===== Render =====
  function likeBtn(id) {
    var l = S.likes[id] || { n: 0, me: false };
    return '<button class="btn like' + (l.me ? " on" : "") + '" data-like="' + id + '" aria-pressed="' + l.me + '" aria-label="Me gusta">♥ ' + l.n + "</button>";
  }
  function ph(src, alt) { return '<div class="ph">' + (src ? '<img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy" onerror="this.remove()">' : "") + "</div>"; }
  function renderPlaces() {
    $("#g-tur").innerHTML = S.places.length ? S.places.map(function (p) {
      return '<article class="card">' + ph(p.img, p.t) + '<div class="body"><h3>' + esc(p.t) + "</h3><p>" + esc(p.d) + '</p><p class="loc">' + esc(p.l) + '</p><div class="row">' + likeBtn(p.id) +
        (isAdmin() ? '<button class="btn small danger" data-delplace="' + p.id + '">Eliminar</button>' : "") + "</div></div></article>";
    }).join("") : '<p class="empty">Aún no hay lugares publicados.</p>';
  }
  function renderProducts() {
    var list = S.products.filter(function (p) { return p.st === "ok" && (filter === "all" || p.c === filter); });
    $("#g-prod").innerHTML = list.length ? list.map(function (p) {
      return '<article class="card">' + ph(p.img, p.t) + '<div class="body"><h3>' + esc(p.t) + '</h3><p class="tag">' + CATS[p.c] + "</p><p>" + esc(p.d) + '</p><p class="price">' + esc(p.p) + '</p><p class="loc">Por ' + esc(p.who) + '</p><div class="row">' +
        '<a class="btn small wa" target="_blank" rel="noopener" href="' + wa("Hola, quiero pedir: " + p.t + " (" + p.who + ")") + '">Pedir</a>' + likeBtn(p.id) +
        (isAdmin() ? '<button class="btn small danger" data-delprod="' + p.id + '">Quitar</button>' : "") + "</div></div></article>";
    }).join("") : '<p class="empty">No hay productos en esta categoría todavía.</p>';
  }
  function reqList(items, canDel) {
    return items.length ? '<ul class="list">' + items.map(function (r) {
      return "<li><span><strong>" + esc(r.tipo) + "</strong><small>" + esc(r.texto) + " · " + esc(r.quien) + " · " + esc(r.fecha) + "</small></span>" +
        (canDel ? '<button class="btn small danger" data-delreq="' + r.id + '">Eliminar</button>' : "") + "</li>";
    }).join("") + "</ul>" : '<p class="empty">Todavía no hay solicitudes.</p>';
  }
  function renderPanel() {
    var el = $("#panel"), h = "";
    if (askAdmin && !isAdmin()) {
      h = '<form id="loginform" class="panel" novalidate><h3>Ingreso de administrador</h3><label>Clave<input type="password" name="k" required autocomplete="current-password"></label><p class="empty">Clave de demostración: ' + ADMIN_PASS + '</p><div class="row"><button class="btn" type="submit">Ingresar</button></div><p class="fmsg" role="status" aria-live="polite"></p></form>';
    } else if (isAdmin()) {
      var pend = S.products.filter(function (p) { return p.st === "pend"; });
      var likes = 0; for (var k in S.likes) likes += S.likes[k].n;
      h = '<div class="panel"><h3>Panel del administrador</h3><div class="stats">' +
        '<div class="stat"><b>' + S.places.length + "</b>Lugares</div><div class=\"stat\"><b>" + S.products.filter(function (p) { return p.st === "ok"; }).length + "</b>Productos publicados</div>" +
        '<div class="stat"><b>' + pend.length + "</b>Por aprobar</div><div class=\"stat\"><b>" + S.requests.length + "</b>Solicitudes</div><div class=\"stat\"><b>" + likes + "</b>Me gusta</div></div>" +
        '<div class="blocks"><div><h4>Gestionar lugares</h4><form id="placeform" novalidate><label>Nombre<input name="t" required></label><label>Ubicación<input name="l" required></label><label>Descripción<textarea name="d" rows="2" required></textarea></label><button class="btn" type="submit">Agregar lugar</button><p class="fmsg" role="status" aria-live="polite"></p></form><p class="empty">Para quitar un lugar usa el botón "Eliminar" en su tarjeta.</p></div>' +
        "<div><h4>Productos por aprobar</h4>" + (pend.length ? '<ul class="list">' + pend.map(function (p) {
          return "<li><span><strong>" + esc(p.t) + "</strong><small>" + CATS[p.c] + " · " + esc(p.who) + " · " + esc(p.p) + "</small></span><span class=\"row\"><button class=\"btn small\" data-ok=\"" + p.id + '">Aprobar</button><button class="btn small danger" data-no="' + p.id + '">Rechazar</button></span></li>';
        }).join("") + "</ul>" : '<p class="empty">No hay productos pendientes.</p>') +
        "<h4>Supervisar solicitudes</h4>" + reqList(S.requests, true) + "</div></div>" +
        '<div class="row"><button class="btn chip" data-reset>Restablecer datos de ejemplo</button></div></div>';
    } else {
      var mine = S.requests.filter(function (r) { return r.quien === "Visitante"; });
      var n = 0; for (var j in S.likes) if (S.likes[j].me) n++;
      h = '<div class="panel"><h3>Panel del visitante</h3><p>Explora los lugares y productos, da Me gusta (♥) a lo que más te guste y envía solicitudes. Me gusta dados: <strong>' + n + '</strong>.</p><div class="blocks"><form id="reqform" novalidate><label>Tipo de solicitud<select name="tipo" required><option value="">Elige una</option><option>Reservar turismo vivencial</option><option>Pedir productos</option><option>Otra consulta</option></select></label><label>Detalle<textarea name="texto" rows="3" required></textarea></label><button class="btn" type="submit">Enviar solicitud</button><p class="fmsg" role="status" aria-live="polite"></p></form><div><h4>Mis solicitudes</h4>' + reqList(mine, false) + "</div></div></div>";
    }
    el.innerHTML = h;
    $$("[data-role]").forEach(function (b) { var on = (b.dataset.role === "admin") === (isAdmin() || askAdmin); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  }
  function render() { renderPlaces(); renderProducts(); renderPanel(); }

  // ===== Utilidades de formulario =====
  function check(f) {
    var ok = true;
    $$("input,textarea,select", f).forEach(function (i) {
      var v = i.value.trim(), bad = !v || (i.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v));
      i.classList.toggle("err", bad); if (bad) ok = false;
    });
    return ok;
  }
  function say(f, ok, t) { var m = $(".fmsg", f); if (m) { m.className = "fmsg " + (ok ? "ok" : "bad"); m.textContent = t; } }
  var BAD = "Completa todos los campos con datos válidos.";

  // ===== Eventos =====
  document.addEventListener("click", function (e) {
    var t = e.target.closest("button,a"); if (!t) return;
    var d = t.dataset;
    if (d.like) { var l = S.likes[d.like] || (S.likes[d.like] = { n: 0, me: false }); l.me = !l.me; l.n += l.me ? 1 : -1; save(); render(); }
    else if (d.f) { filter = d.f; $$("[data-f]").forEach(function (b) { b.classList.toggle("on", b === t); }); renderProducts(); }
    else if (d.role) {
      if (d.role === "admin") { askAdmin = !isAdmin(); } else { role = "visitante"; askAdmin = false; }
      render(); if (askAdmin) { var k = $("#loginform input"); if (k) k.focus(); }
    }
    else if (d.delplace) { S.places = S.places.filter(function (p) { return p.id !== d.delplace; }); save(); render(); toast("Lugar eliminado."); }
    else if (d.delprod) { S.products = S.products.filter(function (p) { return p.id !== d.delprod; }); save(); render(); toast("Producto retirado del catálogo."); }
    else if (d.ok || d.no) {
      var id = d.ok || d.no;
      if (d.ok) S.products.forEach(function (p) { if (p.id === id) p.st = "ok"; }); else S.products = S.products.filter(function (p) { return p.id !== id; });
      save(); render(); toast(d.ok ? "Producto aprobado y publicado." : "Producto rechazado.");
    }
    else if (d.delreq) { S.requests = S.requests.filter(function (r) { return r.id !== d.delreq; }); save(); render(); }
    else if (t.hasAttribute("data-reset")) { S = seed(); save(); render(); toast("Datos de ejemplo restablecidos."); }
  });

  document.addEventListener("submit", function (e) {
    var f = e.target; e.preventDefault(); var v = function (n) { return f.elements[n].value.trim(); };
    if (!check(f)) { say(f, false, BAD); return; }
    if (f.id === "loginform") {
      if (v("k") === ADMIN_PASS) { role = "admin"; askAdmin = false; render(); toast("Ingresaste como administrador."); } else { say(f, false, "Clave incorrecta."); }
    } else if (f.id === "regform") {
      S.products.push({ id: "p" + Date.now(), c: v("cat"), t: v("producto"), d: v("desc"), p: v("precio"), who: v("creador"), img: "", st: "pend", tel: v("tel") });
      save(); f.reset(); say(f, true, "¡Gracias! Recibimos tu producto. El administrador lo revisará antes de publicarlo."); renderPanel();
    } else if (f.id === "cform") {
      S.requests.push({ id: "r" + Date.now(), tipo: "Contacto: " + v("m"), texto: v("t"), quien: v("n"), fecha: today() });
      save(); f.reset(); say(f, true, "¡Gracias! Recibimos tu mensaje y te responderemos pronto."); renderPanel();
    } else if (f.id === "reqform") {
      S.requests.push({ id: "r" + Date.now(), tipo: v("tipo"), texto: v("texto"), quien: "Visitante", fecha: today() });
      save(); render(); toast("Solicitud enviada. Te responderemos pronto.");
    } else if (f.id === "placeform") {
      S.places.push({ id: "t" + Date.now(), t: v("t"), d: v("d"), l: v("l"), img: "" });
      save(); render(); toast("Lugar agregado.");
    }
  });

  // Navbar
  var nav = $(".nav"), b = $(".burger"), m = $("#menu");
  function sc() { nav.classList.toggle("sh", window.scrollY > 8); } sc(); window.addEventListener("scroll", sc, { passive: true });
  b.addEventListener("click", function () { var o = m.classList.toggle("open"); b.setAttribute("aria-expanded", o); });
  m.addEventListener("click", function (e) { if (e.target.tagName === "A") { m.classList.remove("open"); b.setAttribute("aria-expanded", "false"); } });

  // Enlaces de WhatsApp con mensaje predeterminado
  $$("[data-wa]").forEach(function (a) { a.href = wa(a.dataset.wa); });
  render();
})();
