// Site scripts
document.addEventListener("DOMContentLoaded", function () {

  // Footer year
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Mobile menu
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("siteNav");

  if (toggle && header && nav) {
    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    // Close menu on link click
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        header.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  // Products dropdown
  var dropdowns = document.querySelectorAll(".has-sub");

  function closeDropdowns(except) {
    dropdowns.forEach(function (item) {
      if (item === except) return;
      item.classList.remove("open");
      item.querySelector(".sub-toggle").setAttribute("aria-expanded", "false");
    });
  }

  dropdowns.forEach(function (item) {
    var btn = item.querySelector(".sub-toggle");
    btn.addEventListener("click", function (event) {
      event.stopPropagation();
      var open = !item.classList.contains("open");
      closeDropdowns(item);
      item.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  document.addEventListener("click", function () { closeDropdowns(null); });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeDropdowns(null);
  });

  // Featured carousel
  var spot = document.getElementById("spotlight");
  if (spot) {
    var slides = Array.prototype.slice.call(spot.querySelectorAll(".slide"));
    var title = spot.querySelector(".spot-title");
    var text = spot.querySelector(".spot-text");
    var link = spot.querySelector(".spot-link");
    var count = slides.length;
    var current = 0;
    var paused = false;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function placeSlides() {
      slides.forEach(function (slide, i) {
        var offset = (i - current + count) % count;
        var pos = offset === 0 ? "mid" : offset === 1 ? "right" : offset === count - 1 ? "left" : "hidden";
        slide.dataset.pos = pos;
      });
    }

    function showSlide(index) {
      current = (index + count) % count;
      var d = slides[current].dataset;
      placeSlides();
      dots.forEach(function (dot, i) {
        dot.setAttribute("aria-current", String(i === current));
      });
      title.textContent = d.title;
      text.textContent = d.text;
      link.href = d.link;
    }

    // Carousel dots
    var dotWrap = spot.querySelector(".carousel-dots");
    var dots = [];
    if (dotWrap) {
      slides.forEach(function (slide, i) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot";
        dot.setAttribute("aria-label", "Show machine " + (i + 1) + " of " + count);
        dot.addEventListener("click", function () { showSlide(i); });
        dotWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    spot.querySelectorAll("[data-step]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        showSlide(current + Number(btn.dataset.step));
      });
    });

    // Side slide click
    slides.forEach(function (slide, i) {
      slide.addEventListener("click", function () {
        if (i !== current) showSlide(i);
      });
    });

    spot.addEventListener("mouseenter", function () { paused = true; });
    spot.addEventListener("mouseleave", function () { paused = false; });
    spot.addEventListener("focusin", function () { paused = true; });
    spot.addEventListener("focusout", function () { paused = false; });

    if (!reduceMotion) {
      setInterval(function () {
        if (!paused) showSlide(current + 1);
      }, 6000);
    }

    showSlide(0);
  }

  // Inquiry form
  document.querySelectorAll(".sfn-form").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        var firstInvalid = form.querySelector(":invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var message = form.querySelector(".form-feedback");
      if (message) {
        message.hidden = false;
        message.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      form.reset();
      form.classList.remove("was-validated");
    });
  });

  // Scroll highlight in nav
  var pathname = window.location.pathname.replace(/\/$/, "");
  var path = pathname.split("/").pop() || "index.html";
  var header = document.querySelector(".site-header");
  var spyItems = [];
  var spyLinks = [];

  document.querySelectorAll(".site-nav a").forEach(function (link) {
    var href = link.getAttribute("href") || "";
    var target = null;
    var normalizedHref = href.split("#")[0];

    if ((href === "index.html" || href === "../index.html") && path === "index.html") {
      // Home link
      target = document.body;
    } else if (href.indexOf("#") === 0 || (path === "index.html" && /(?:^|\/)index\.html#/.test(href))) {
      var id = href.split("#")[1];
      target = id ? document.getElementById(id) : null;
    }

    if (target) {
      spyItems.push({ link: link, target: target });
      spyLinks.push(link);
    }
  });

  function updateNav() {
    var line = (header ? header.offsetHeight : 0) + 140;
    var current = null;
    spyItems.slice().sort(function (a, b) {
      return a.target.getBoundingClientRect().top + window.scrollY -
             (b.target.getBoundingClientRect().top + window.scrollY);
    }).forEach(function (item) {
      var box = item.target.getBoundingClientRect();
      if (box.top <= window.innerHeight * 0.6 && box.bottom > line) current = item;
    });
    spyItems.forEach(function (item) {
      item.link.classList.toggle("active", item === current);
    });
  }

  if (spyItems.length) {
    window.addEventListener("scroll", updateNav, { passive: true });
    window.addEventListener("resize", updateNav);
    updateNav();
  }

  // Current page link
  document.querySelectorAll(".site-nav a").forEach(function (link) {
    if (spyLinks.indexOf(link) !== -1) return;
    var href = link.getAttribute("href") || "";
    var normalizedHref = href.split("#")[0];
    if (normalizedHref.endsWith("/" + path) || normalizedHref === path) link.classList.add("active");
  });
});
