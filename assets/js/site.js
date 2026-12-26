/* Réglage à renseigner dès que l'adresse e-mail de Pricile est connue.
   Exemple : const CONTACT_EMAIL = "contact@exemple.fr"; */
const CONTACT_EMAIL = ["potentielplus77", "gmail.com"].join("@");
const TELEPHONE = "06 99 62 25 40";

document.addEventListener("DOMContentLoaded", function () {
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("menu");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var ouvert = nav.classList.toggle("ouvert");
      btn.setAttribute("aria-expanded", ouvert ? "true" : "false");
    });
  }

  document.querySelectorAll("form[data-mail]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var statut = form.querySelector(".statut");
      statut.className = "statut";
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (!CONTACT_EMAIL) {
        statut.className = "statut info";
        statut.textContent =
          "Le formulaire sera activé très bientôt. En attendant, vous pouvez appeler le " + TELEPHONE + ".";
        return;
      }
      var d = new FormData(form);
      var lignes = [];
      d.forEach(function (v, k) {
        if (k !== "consent" && v) lignes.push(k + " : " + v);
      });
      var sujet = form.getAttribute("data-sujet") || "Message depuis le site";
      window.location.href =
        "mailto:" + CONTACT_EMAIL +
        "?subject=" + encodeURIComponent(sujet) +
        "&body=" + encodeURIComponent(lignes.join("\n"));
      statut.className = "statut ok";
      statut.textContent = "Votre application de messagerie s'ouvre avec votre message. Il suffit de l'envoyer.";
    });
  });
});

/* ---------- animations fluides (verre) ---------- */
document.addEventListener("DOMContentLoaded", function () {
  var reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // en-tête : se renforce au défilement
  var header = document.querySelector(".site-header");
  if (header) {
    var maj = function () { header.classList.toggle("scrolled", window.scrollY > 12); };
    window.addEventListener("scroll", maj, { passive: true }); maj();
  }

  // reflet de verre qui suit le pointeur
  document.addEventListener("pointermove", function (e) {
    var el = e.target.closest && e.target.closest(".carte, .btn");
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (e.clientX - r.left) + "px");
    el.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });

  // apparition douce au défilement
  if (!reduit && "IntersectionObserver" in window) {
    var cibles = document.querySelectorAll(".carte, .titre-section, .hero-logo, .cite, .liste-ok li, .coord li, .page-titre .fil, .bandeau .container");
    cibles.forEach(function (el) {
      var frere = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty("--i", Math.min(frere, 6));
      el.classList.add("reveal");
    });
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; io.unobserve(el);
        el.classList.add("in");
        setTimeout(function () { el.classList.remove("reveal", "in"); el.style.removeProperty("--i"); }, 1400);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    cibles.forEach(function (el) { io.observe(el); });
  }

  // transition douce entre les pages
  if (!reduit) {
    document.querySelectorAll("a[href]").forEach(function (a) {
      var h = a.getAttribute("href");
      if (!h || h.charAt(0) === "#" || /^(mailto:|tel:|https?:)/.test(h) || a.target) return;
      a.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        document.body.classList.add("sortie");
        setTimeout(function () { window.location.href = h; }, 240);
      });
    });
    window.addEventListener("pageshow", function (e) { if (e.persisted) document.body.classList.remove("sortie"); });
  }
});

/* ---------- information cookies ---------- */
document.addEventListener("DOMContentLoaded", function () {
  var bandeau = document.getElementById("cookie");
  var ok = document.getElementById("cookie-ok");
  if (!bandeau || !ok) return;
  var lu = false;
  try { lu = localStorage.getItem("potentiel-cookies-lu") === "1"; } catch (e) {}
  if (lu) return;
  setTimeout(function () { bandeau.hidden = false; }, 1400);
  ok.addEventListener("click", function () {
    try { localStorage.setItem("potentiel-cookies-lu", "1"); } catch (e) {}
    bandeau.classList.add("part");
    setTimeout(function () { bandeau.hidden = true; }, 450);
  });
});

/* ---------- e-mail reconstitué (protection contre les robots) ---------- */
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("a.mail[data-u]").forEach(function (a) {
    var adresse = a.getAttribute("data-u") + "@" + a.getAttribute("data-d");
    a.setAttribute("href", "mailto:" + adresse);
    a.textContent = adresse;
  });
});

/* ---------- barre de navigation : pilule glissante, progression, fermeture du menu ---------- */
document.addEventListener("DOMContentLoaded", function () {
  var ul = document.querySelector(".nav ul");
  var menu = document.getElementById("menu");
  var bouton = document.querySelector(".menu-btn");
  var progres = document.querySelector(".progres");

  if (ul) {
    var pilule = document.createElement("li");
    pilule.className = "pilule";
    pilule.setAttribute("aria-hidden", "true");
    ul.appendChild(pilule);
    ul.classList.add("avec-pilule");
    var liens = ul.querySelectorAll("li:not(.nav-tel):not(.nav-rdv):not(.nav-accueil) > a");
    var actif = ul.querySelector('li:not(.nav-rdv):not(.nav-accueil) > a[aria-current="page"]');
    var placer = function (a) {
      if (!a || !a.offsetWidth) { pilule.style.opacity = "0"; return; }
      var r = a.getBoundingClientRect(), u = ul.getBoundingClientRect();
      pilule.style.opacity = "1";
      pilule.style.width = a.offsetWidth + "px";
      pilule.style.height = a.offsetHeight + "px";
      pilule.style.transform = "translate(" + (r.left - u.left) + "px," + (r.top - u.top) + "px)";
    };
    liens.forEach(function (a) {
      a.addEventListener("pointerenter", function () { placer(a); });
      a.addEventListener("focus", function () { placer(a); });
    });
    ul.addEventListener("pointerleave", function () { placer(actif); });
    ul.addEventListener("focusout", function () { placer(actif); });
    window.addEventListener("resize", function () { placer(actif); });
    placer(actif);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placer(actif); });
  }

  if (progres) {
    var avancer = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progres.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ")";
    };
    window.addEventListener("scroll", avancer, { passive: true });
    window.addEventListener("resize", avancer);
    avancer();
  }

  if (menu && bouton) {
    var fermer = function () { menu.classList.remove("ouvert"); bouton.setAttribute("aria-expanded", "false"); };
    document.addEventListener("click", function (e) {
      if (menu.classList.contains("ouvert") && !menu.contains(e.target) && !bouton.contains(e.target)) fermer();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("ouvert")) { fermer(); bouton.focus(); }
    });
  }
});

/* date souhaitée : pas de date passée */
document.addEventListener("DOMContentLoaded", function () {
  var d = new Date();
  var jour = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  document.querySelectorAll('input[type="date"]').forEach(function (c) { c.min = jour; });
});

/* bouton cookie : rouvre l'information à tout moment */
document.addEventListener("DOMContentLoaded", function () {
  var bandeau = document.getElementById("cookie");
  var ouvrir = document.getElementById("cookie-ouvrir");
  var ok = document.getElementById("cookie-ok");
  if (!bandeau || !ouvrir || !ok) return;
  ouvrir.addEventListener("click", function () {
    bandeau.classList.remove("part");
    bandeau.hidden = false;
    ok.focus();
  });
  ok.addEventListener("click", function () {
    try { localStorage.setItem("potentiel-cookies-lu", "1"); } catch (e) {}
    bandeau.classList.add("part");
    setTimeout(function () { bandeau.hidden = true; }, 450);
  });
});
