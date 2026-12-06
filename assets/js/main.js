/* hani — демо-сайт кондитерской
   Без зависимостей. Без innerHTML с динамическими данными. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  root.classList.add("js");

  /* ---------- header state ---------- */

  var head = doc.querySelector(".site-head");
  if (head) {
    var onScroll = function () {
      head.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- open / closed status (Asia/Oral, UTC+5) ---------- */

  var statusEl = doc.querySelector("[data-open-status]");
  if (statusEl && window.Intl && Intl.DateTimeFormat) {
    var fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Oral",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    });

    var paintStatus = function () {
      var parts = {};
      fmt.formatToParts(new Date()).forEach(function (p) {
        parts[p.type] = p.value;
      });

      var h = parseInt(parts.hour, 10);
      var m = parseInt(parts.minute, 10);
      if (isNaN(h)) h = 0;
      if (isNaN(m)) m = 0;

      var now = h + m / 60;
      var openAt = 9;
      var closeAt = 23;
      var isOpen = now >= openAt && now < closeAt;

      if (isOpen) {
        statusEl.textContent = "Открыто · до 23:00";
        statusEl.setAttribute("data-state", "open");
      } else {
        statusEl.textContent = "Закрыто · с 09:00";
        statusEl.setAttribute("data-state", "closed");
      }
    };

    paintStatus();
    setInterval(paintStatus, 60000);
  }

  /* ---------- mobile navigation ---------- */

  var burger = doc.getElementById("burger");
  var nav = doc.getElementById("site-nav");

  if (burger && nav) {
    var navLinks = nav.querySelectorAll("a[href^='#']");
    var lastFocus = null;

    var setNav = function (open) {
      burger.classList.toggle("is-open", open);
      nav.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
      doc.body.classList.toggle("no-scroll", open);

      if (open) {
        lastFocus = doc.activeElement;
        var first = nav.querySelector("a, button");
        if (first) first.focus();
      } else if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus();
        lastFocus = null;
      }
    };

    burger.addEventListener("click", function () {
      setNav(!nav.classList.contains("is-open"));
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        if (nav.classList.contains("is-open")) setNav(false);
      });
    });

    doc.addEventListener("keydown", function (e) {
      if (!nav.classList.contains("is-open")) return;

      if (e.key === "Escape") {
        e.preventDefault();
        setNav(false);
        return;
      }

      if (e.key === "Tab") {
        var items = Array.prototype.slice.call(nav.querySelectorAll("a[href], button:not([disabled])"));
        if (burger) items.push(burger);
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && doc.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && doc.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------- menu tabs ---------- */

  var tabs = Array.prototype.slice.call(doc.querySelectorAll("[data-menu-tab]"));
  var panels = Array.prototype.slice.call(doc.querySelectorAll("[data-menu-panel]"));

  if (tabs.length && panels.length) {
    var activate = function (tab, focus) {
      var id = tab.getAttribute("data-menu-tab");
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.classList.toggle("is-active", selected);
        t.setAttribute("aria-selected", selected ? "true" : "false");
        t.tabIndex = selected ? 0 : -1;
      });
      panels.forEach(function (p) {
        p.hidden = p.getAttribute("data-menu-panel") !== id;
      });
      if (focus) tab.focus();
    };

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        activate(tab, false);
      });

      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          activate(next, true);
        }
      });
    });
  }

  /* ---------- toast ---------- */

  var toast = doc.getElementById("toast");
  var toastTimer = null;

  var showToast = function (message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3200);
  };

  /* ---------- copy address ---------- */

  var copyButtons = doc.querySelectorAll("[data-copy]");

  var copyText = function (text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = doc.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      doc.body.appendChild(area);
      area.select();
      var ok = false;
      try {
        ok = doc.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      doc.body.removeChild(area);
      if (ok) resolve();
      else reject(new Error("copy failed"));
    });
  };

  copyButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy") || "";
      if (!text) return;
      copyText(text).then(
        function () {
          showToast("Адрес скопирован");
        },
        function () {
          showToast("Не получилось скопировать. Адрес: " + text);
        }
      );
    });
  });

  /* ---------- lightbox ---------- */

  var gallery = Array.prototype.slice.call(doc.querySelectorAll("[data-gallery]"));
  var dialog = doc.getElementById("lightbox");

  if (gallery.length && dialog && typeof dialog.showModal === "function") {
    var img = doc.getElementById("lightbox-img");
    var caption = doc.getElementById("lightbox-caption");
    var count = doc.getElementById("lightbox-count");
    var current = 0;
    var opener = null;

    var render = function (index) {
      current = (index + gallery.length) % gallery.length;
      var trigger = gallery[current];
      var full = trigger.getAttribute("data-full") || "";
      var text = trigger.getAttribute("data-caption") || "";
      var thumb = trigger.querySelector("img");
      var alt = thumb ? thumb.getAttribute("alt") : "";

      img.src = full;
      img.alt = alt || text;
      caption.textContent = text;
      count.textContent =
        String(current + 1).padStart(2, "0") + " / " + String(gallery.length).padStart(2, "0");
    };

    var openAt = function (index, trigger) {
      opener = trigger || doc.activeElement;
      render(index);
      doc.body.classList.add("no-scroll");
      dialog.showModal();
      var closeBtn = dialog.querySelector("[data-lightbox-close]");
      if (closeBtn) closeBtn.focus();
    };

    gallery.forEach(function (trigger, i) {
      trigger.addEventListener("click", function () {
        openAt(i, trigger);
      });
    });

    var closeBtn = dialog.querySelector("[data-lightbox-close]");
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        dialog.close();
      });
    }

    var prev = dialog.querySelector("[data-lightbox-prev]");
    var next = dialog.querySelector("[data-lightbox-next]");
    if (prev) prev.addEventListener("click", function () { render(current - 1); });
    if (next) next.addEventListener("click", function () { render(current + 1); });

    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        render(current - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        render(current + 1);
      }
    });

    dialog.addEventListener("close", function () {
      doc.body.classList.remove("no-scroll");
      img.removeAttribute("src");
      if (opener && typeof opener.focus === "function") opener.focus();
    });

    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) dialog.close();
    });
  }

  /* ---------- reveal on scroll ---------- */

  var revealEls = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));

  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add("is-in"); });
    }
  }
})();
