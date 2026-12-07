/* hani — демо-панель управления
   Без бэкенда и внешних зависимостей.
   Данные хранятся только в localStorage этого браузера. */
(function () {
  "use strict";

  var KEY = "hani-admin-demo-v1";
  var SESSION = "hani-admin-session";
  var doc = document;

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function uid() { return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6); }
  function fmt(n) { return Number(n || 0).toLocaleString("ru-RU") + " ₸"; }

  function append(node, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) { child.forEach(function (c) { append(node, c); }); return; }
    node.append(child instanceof Node ? child : doc.createTextNode(String(child)));
  }

  function el(tag, props) {
    var node = doc.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k === "dataset") { Object.keys(v).forEach(function (d) { node.dataset[d] = v[d]; }); }
        else if (k === "on") { Object.keys(v).forEach(function (evt) { node.addEventListener(evt, v[evt]); }); }
        else if (k === "checked" || k === "disabled" || k === "selected") node[k] = !!v;
        else node.setAttribute(k, v === true ? "" : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(node, arguments[i]);
    return node;
  }

  function field(label, input, wide) {
    return el("label", { class: "field" + (wide ? " field--wide" : "") }, el("span", { text: label }), input);
  }

  /* ---------- исходные демо-данные ---------- */

  var DEFAULT = {
    brand: {
      heroTitle: "Кусочек на счастье.",
      heroLead: "Торты, чизкейки и синнабоны в четырёх кондитерских Уральска. Заходите за кусочком — или заказывайте торт к празднику.",
      phone: "+7 708 485 01 01",
      whatsapp: "+7 708 485 01 01",
      instagram: "@hani.uralsk",
      hours: "09:00–23:00",
      delivery: "до 22:30",
      freeFrom: "10 000 ₸",
      birthday: "−15%",
      addressMain: "Сырыма Датова, 30/1",
      address2: "Курмангалиева, 17",
      address3: "мкр. Астана, 3/1",
      address4: "Сырыма Датова, 30"
    },
    menu: [
      { id: "m01", category: "cakes", name: "Наполеон Средний", desc: "слоёный, с заварным кремом", price: 7300, image: "../assets/img/cake-napoleon.webp", visible: true },
      { id: "m02", category: "cakes", name: "Молочная девочка", desc: "тонкие коржи и сливочный крем", price: 7400, image: "../assets/img/cake-molochnaya.webp", visible: true },
      { id: "m03", category: "cakes", name: "Торт Милка Средний", desc: "шоколад, крем и голубика", price: 9700, image: "../assets/img/cake-milka.webp", visible: true },
      { id: "m04", category: "cakes", name: "Красный бархат Средний", desc: "бисквит и крем-чиз", price: 8200, image: "../assets/img/cake-tary.webp", visible: true },
      { id: "m05", category: "cakes", name: "Чёрная смородина", desc: "ягодный торт с нежным кремом", price: 10200, image: "../assets/img/cake-blackcurrant.webp", visible: true },
      { id: "m06", category: "cakes", name: "Пирог с тары", desc: "песочная основа и ореховая карамель", price: 6200, image: "../assets/img/cake-tary.webp", visible: true },
      { id: "m07", category: "cakes", name: "Кусочек «Чёрная смородина»", desc: "ягодный, с нежным кремом", price: 1490, image: "../assets/img/cake-blackcurrant.webp", visible: true },
      { id: "m08", category: "cakes", name: "Кусочек «Милка»", desc: "шоколадный, с голубикой", price: 1590, image: "../assets/img/cake-milka.webp", visible: true },
      { id: "m09", category: "cakes", name: "Кусочек «Клубничная Молочная девочка»", desc: "клубника и сливочный крем", price: 1590, image: "../assets/img/cake-molochnaya.webp", visible: true },
      { id: "m10", category: "cakes", name: "Бенто", desc: "маленький торт на двоих", price: 4200, image: "../assets/img/cake-molochnaya.webp", visible: true },
      { id: "m11", category: "desserts", name: "Моти чизкейк", desc: "черника, фисташка или шоколад", price: 2100, image: "../assets/img/dessert-moti-berry.webp", visible: true },
      { id: "m12", category: "desserts", name: "Синнабон", desc: "смородина, вишня или фисташка", price: 1590, image: "../assets/img/dessert-sinnabon-blackcurrant.webp", visible: true },
      { id: "m13", category: "desserts", name: "Тирамису", desc: "классический, с какао", price: 1690, image: "../assets/img/dessert-tiramisu.webp", visible: true },
      { id: "m14", category: "desserts", name: "Круассан фисташковый", desc: "в белом шоколаде", price: 1690, image: "../assets/img/dessert-croissant.webp", visible: true },
      { id: "m15", category: "desserts", name: "Тарталетка карамель-чиз", desc: "карамель и сливочный сыр", price: 1190, image: "../assets/img/dessert-tart.webp", visible: true },
      { id: "m16", category: "desserts", name: "Корпусный десерт «Фисташка»", desc: "мусс и хрустящий слой", price: 2490, image: "../assets/img/dessert-pistachio.webp", visible: true },
      { id: "m17", category: "desserts", name: "Кусочек торта", desc: "спросите, что свежее сегодня", price: 1490, image: "../assets/img/dessert-moti-choc.webp", visible: true },
      { id: "m18", category: "desserts", name: "Десерт «Красный бархат»", desc: "бисквит, крем-чиз и ягоды", price: 1250, image: "../assets/img/dessert-tart.webp", visible: true },
      { id: "m19", category: "drinks", name: "Лимонад «Малина»", desc: "ягодный, со льдом", price: 1290, image: "../assets/img/drink-berry.webp", visible: true },
      { id: "m20", category: "drinks", name: "Лимонад «Цитрус»", desc: "свежий, с цитрусом", price: 1290, image: "../assets/img/drink-lemonade.webp", visible: true },
      { id: "m21", category: "drinks", name: "Лимонад «Облепиха»", desc: "ягодный, с облепихой", price: 1290, image: "../assets/img/drink-lemonade.webp", visible: true },
      { id: "m22", category: "drinks", name: "Лимонад «Мохито»", desc: "мята и лайм", price: 1290, image: "../assets/img/drink-lemonade.webp", visible: true },
      { id: "m23", category: "drinks", name: "Bubble Tea «Pink Sky»", desc: "с тапиокой и льдом", price: 2190, image: "../assets/img/drink-bubble.webp", visible: true },
      { id: "m24", category: "drinks", name: "Bubble Tea «Caramel Coffee»", desc: "кофейный, с тапиокой", price: 2190, image: "../assets/img/drink-bubble.webp", visible: true }
    ],
    photos: [
      { id: "p01", src: "../assets/img/cake-blackcurrant.webp", caption: "Чёрная смородина", alt: "Торт «Чёрная смородина»" },
      { id: "p02", src: "../assets/img/dessert-moti-berry.webp", caption: "Моти чизкейк", alt: "Моти чизкейк с черникой" },
      { id: "p03", src: "../assets/img/dessert-sinnabon-blackcurrant.webp", caption: "Синнабон", alt: "Синнабон со смородиной" },
      { id: "p04", src: "../assets/img/dessert-croissant.webp", caption: "Круассан фисташковый", alt: "Фисташковый круассан" },
      { id: "p05", src: "../assets/img/cake-napoleon.webp", caption: "Наполеон", alt: "Торт «Наполеон»" },
      { id: "p06", src: "../assets/img/drink-berry.webp", caption: "Лимонад", alt: "Ягодный лимонад" },
      { id: "p07", src: "../assets/img/drink-bubble.webp", caption: "Bubble tea", alt: "Bubble tea с тапиокой" },
      { id: "p08", src: "../assets/img/cake-milka.webp", caption: "Торт Милка", alt: "Торт «Милка»" },
      { id: "p09", src: "../assets/img/cake-molochnaya.webp", caption: "Молочная девочка", alt: "Торт «Молочная девочка»" },
      { id: "p10", src: "../assets/img/dessert-tiramisu.webp", caption: "Тирамису", alt: "Десерт «Тирамису»" },
      { id: "p11", src: "../assets/img/dessert-tart.webp", caption: "Тарталетка", alt: "Тарталетка карамель-чиз" },
      { id: "p12", src: "../assets/img/dessert-pistachio.webp", caption: "Корпусный десерт", alt: "Корпусный десерт «Фисташка»" }
    ],
    orders: [
      { id: "o1042", number: 1042, name: "Айгуль", phone: "+7 701 234 18 90", items: "Наполеон Средний ×1, Моти чизкейк ×2", total: 11500, date: "сегодня, 10:24", status: "new" },
      { id: "o1041", number: 1041, name: "Данияр", phone: "+7 702 887 41 20", items: "Бенто ×1", total: 4200, date: "сегодня, 09:50", status: "work" },
      { id: "o1040", number: 1040, name: "Мадина", phone: "+7 705 310 77 04", items: "Чёрная смородина ×1", total: 10200, date: "вчера, 18:12", status: "done" },
      { id: "o1039", number: 1039, name: "Ерасыл", phone: "+7 708 540 22 61", items: "Лимонад ×4, Синнабон ×2", total: 8340, date: "вчера, 16:40", status: "done" },
      { id: "o1038", number: 1038, name: "Асель", phone: "+7 747 209 63 11", items: "Торт Милка Средний ×1", total: 9700, date: "вчера, 12:05", status: "cancel" }
    ],
    users: [
      { id: "u1", name: "Владелец hani", email: "owner@hani.demo", role: "owner", status: "active" },
      { id: "u2", name: "Айгуль", email: "editor@hani.demo", role: "editor", status: "active" },
      { id: "u3", name: "Данияр", email: "manager@hani.demo", role: "manager", status: "invited" }
    ]
  };

  var ROLES = {
    owner: { label: "владелец", can: ["dashboard", "menu", "photos", "texts", "orders", "users"] },
    editor: { label: "редактор", can: ["dashboard", "menu", "photos", "texts"] },
    manager: { label: "менеджер", can: ["dashboard", "orders"] }
  };

  var PRESETS = {
    owner: { name: "Владелец hani", email: "owner@hani.demo", role: "owner" },
    editor: { name: "Айгуль", email: "editor@hani.demo", role: "editor" },
    manager: { name: "Данияр", email: "manager@hani.demo", role: "manager" }
  };

  var CATS = [["cakes", "Торты"], ["desserts", "Десерты"], ["drinks", "Напитки"]];
  var STATUS = { new: ["новый", "new"], work: ["в работе", "work"], done: ["выполнен", "done"], cancel: ["отменён", "cancel"] };
  var TITLES = {
    dashboard: ["панель управления", "Обзор"],
    menu: ["каталог", "Меню и цены"],
    photos: ["медиа", "Фото"],
    texts: ["контент", "Тексты и контакты"],
    orders: ["продажи", "Заказы"],
    users: ["доступ", "Пользователи"]
  };

  function loadData() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && typeof d === "object") {
          return {
            brand: Object.assign({}, DEFAULT.brand, d.brand || {}),
            menu: Array.isArray(d.menu) ? d.menu : clone(DEFAULT.menu),
            photos: Array.isArray(d.photos) ? d.photos : clone(DEFAULT.photos),
            orders: Array.isArray(d.orders) ? d.orders : clone(DEFAULT.orders),
            users: Array.isArray(d.users) ? d.users : clone(DEFAULT.users)
          };
        }
      }
    } catch (e) { /* ignore corrupted storage */ }
    return clone(DEFAULT);
  }

  function getSession() {
    try {
      var raw = sessionStorage.getItem(SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  var state = {
    data: loadData(),
    session: null,
    view: "dashboard",
    menuCat: "cakes",
    orderFilter: "all",
    pendingPhoto: null
  };

  var saveTimer = null;
  var autoTimer = null;
  var toastTimer = null;

  function flashSaved() {
    var s = $("#save-state");
    if (!s) return;
    s.textContent = "сохранено";
    s.classList.add("is-on");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { s.classList.remove("is-on"); }, 1600);
  }

  function saveData() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state.data));
      flashSaved();
    } catch (e) {
      toast("Не хватает места в браузере. Удалите лишние фото.");
    }
  }

  function scheduleSave() {
    clearTimeout(autoTimer);
    autoTimer = setTimeout(saveData, 450);
  }

  function toast(msg) {
    var t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, 2600);
  }

  function closeSide() {
    $("#side").classList.remove("is-open");
    $("#side-toggle").setAttribute("aria-expanded", "false");
  }

  function updateBadges() {
    var n = state.data.orders.filter(function (o) { return o.status === "new"; }).length;
    $("#orders-badge").textContent = String(n);
  }

  function applyRole() {
    var s = state.session;
    if (!s || !ROLES[s.role]) return;
    var can = ROLES[s.role].can;
    $$(".side__link[data-nav]").forEach(function (b) {
      b.hidden = can.indexOf(b.dataset.nav) === -1;
    });
    $("#user-name").textContent = s.name;
    $("#user-role").textContent = ROLES[s.role].label;
    $("#user-ava").textContent = s.name.trim().charAt(0).toUpperCase();
    if (can.indexOf(state.view) === -1) state.view = can[0];
  }

  function go(view) {
    if (!state.session) return;
    if (ROLES[state.session.role].can.indexOf(view) === -1) view = "dashboard";
    state.view = view;
    $$(".side__link[data-nav]").forEach(function (b) { b.classList.toggle("is-active", b.dataset.nav === view); });
    $$(".view").forEach(function (s) { s.hidden = s.dataset.view !== view; });
    $("#view-eyebrow").textContent = TITLES[view][0];
    $("#view-title").textContent = TITLES[view][1];
    renderView(view);
    updateBadges();
    closeSide();
  }

  function renderView(view) {
    if (view === "dashboard") renderDashboard();
    else if (view === "menu") renderMenu();
    else if (view === "photos") renderPhotos();
    else if (view === "texts") renderTexts();
    else if (view === "orders") renderOrders();
    else if (view === "users") renderUsers();
  }

  /* ---------- общие блоки ---------- */

  function pageHead(kicker, title, sub, action) {
    return el("div", { class: "page-head" },
      el("div", null,
        el("p", { class: "kicker", text: kicker }),
        el("h2", { text: title }),
        sub ? el("p", { class: "muted", text: sub }) : null
      ),
      action || null
    );
  }

  function panel(title, body, action, flush) {
    var head = null;
    if (title || action) {
      head = el("div", { class: "panel__head" },
        title ? el("h3", { text: title }) : el("span"),
        action || null
      );
    }
    return el("section", { class: "panel" },
      head,
      el("div", { class: "panel__body" + (flush ? " panel__body--flush" : "") }, body || null)
    );
  }

  function stat(num, label, accent) {
    return el("div", { class: "stat" + (accent ? " stat--accent" : "") },
      el("p", { class: "stat__num", text: String(num) }),
      el("p", { class: "stat__label", text: label })
    );
  }

  function statusBadge(s) {
    var x = STATUS[s] || STATUS.new;
    return el("span", { class: "badge status--" + x[1], text: x[0] });
  }

  function statusSelect(o) {
    var sel = el("select", { class: "status-select status--" + o.status, dataset: { orderStatus: o.id }, "aria-label": "Статус заказа" });
    Object.keys(STATUS).forEach(function (k) {
      sel.append(el("option", { value: k, selected: o.status === k }, STATUS[k][0]));
    });
    return sel;
  }

  function ordersTable(list, compact) {
    if (!list.length) return el("p", { class: "empty", text: "Заказов пока нет." });
    var head = compact
      ? ["№", "Клиент", "Сумма", "Статус"]
      : ["№", "Клиент", "Состав", "Сумма", "Дата", "Статус", ""];
    return el("div", { class: "table-wrap" },
      el("table", { class: "table" },
        el("thead", null, el("tr", null, head.map(function (h) { return el("th", { text: h }); }))),
        el("tbody", null, list.map(function (o) {
          var cells = [
            el("td", null, el("strong", { text: "#" + o.number })),
            el("td", null,
              el("div", { class: "cell-main", text: o.name }),
              compact ? null : el("div", { class: "cell-sub", text: o.phone })
            )
          ];
          if (!compact) cells.push(el("td", { class: "cell-items", text: o.items }));
          cells.push(el("td", null, el("strong", { text: fmt(o.total) })));
          if (!compact) cells.push(el("td", { class: "cell-sub", text: o.date }));
          cells.push(el("td", null, compact ? statusBadge(o.status) : statusSelect(o)));
          if (!compact) {
            cells.push(el("td", null, el("button", { class: "link-btn", type: "button", dataset: { action: "order-view", id: o.id }, text: "Открыть" })));
          }
          return el("tr", null, cells);
        }))
      )
    );
  }

  /* ---------- обзор ---------- */

  function renderDashboard() {
    var d = state.data;
    var newOrders = d.orders.filter(function (o) { return o.status === "new"; }).length;
    var quick = el("div", { class: "quick" },
      el("button", { class: "btn btn--berry", type: "button", dataset: { action: "menu-add" }, text: "Добавить позицию" }),
      el("button", { class: "btn btn--line", type: "button", dataset: { action: "photo-add" }, text: "Загрузить фото" }),
      el("a", { class: "btn btn--line", href: "../index.html", target: "_blank", rel: "noopener noreferrer", text: "Открыть сайт ↗" })
    );

    $("#view-dashboard").replaceChildren(
      pageHead("панель управления", "Обзор", "Сводка по сайту и последние заказы."),
      el("div", { class: "stats" },
        stat(d.menu.length, "позиций в меню"),
        stat(newOrders, "новых заказов", newOrders > 0),
        stat(d.photos.length, "фотографий"),
        stat(d.users.length, "пользователей")
      ),
      el("div", { class: "grid-2" },
        panel("Последние заказы", ordersTable(d.orders.slice(0, 4), true),
          el("button", { class: "link-btn", type: "button", dataset: { action: "go-orders" }, text: "все заказы" }), true),
        panel("Быстрые действия", quick)
      ),
      el("p", { class: "note", text: "Демо: данные хранятся в этом браузере. Заказы вымышленные, фото и цены — из открытого каталога hani." })
    );
  }

  /* ---------- меню ---------- */

  function menuRow(item) {
    return el("div", { class: "mi", dataset: { id: item.id } },
      el("button", {
        class: "mi__thumb",
        type: "button",
        dataset: { action: "menu-photo" },
        title: "Заменить фото",
        "aria-label": "Заменить фото: " + item.name
      },
        el("img", { src: item.image, alt: "", loading: "lazy" }),
        el("span", { class: "mi__thumb-mark", text: "✎", "aria-hidden": "true" })
      ),
      el("div", { class: "mi__fields" },
        el("label", { class: "field field--tight" },
          el("span", { text: "Название" }),
          el("input", { type: "text", value: item.name, dataset: { field: "name" }, "aria-label": "Название" })
        ),
        el("label", { class: "field field--tight" },
          el("span", { text: "Описание" }),
          el("input", { type: "text", value: item.desc, dataset: { field: "desc" }, "aria-label": "Описание" })
        )
      ),
      el("label", { class: "field field--tight field--price" },
        el("span", { text: "Цена, ₸" }),
        el("input", { type: "number", min: "0", step: "10", value: item.price, dataset: { field: "price" }, "aria-label": "Цена" })
      ),
      el("label", { class: "switch" },
        el("input", { type: "checkbox", checked: item.visible !== false, dataset: { field: "visible" } }),
        el("span", { text: "на сайте" })
      ),
      el("button", { class: "icon-btn", type: "button", dataset: { action: "menu-del" }, "aria-label": "Удалить позицию", text: "×" })
    );
  }

  function renderMenu() {
    var items = state.data.menu.filter(function (x) { return x.category === state.menuCat; });
    var tabs = el("div", { class: "cat-tabs" }, CATS.map(function (c) {
      var n = state.data.menu.filter(function (x) { return x.category === c[0]; }).length;
      return el("button", { class: "cat-tab" + (c[0] === state.menuCat ? " is-active" : ""), type: "button", dataset: { cat: c[0] } },
        c[1] + " ", el("span", { text: String(n) })
      );
    }));

    $("#view-menu").replaceChildren(
      pageHead("каталог", "Меню и цены",
        items.length + " позиций в разделе · " + state.data.menu.length + " всего · нажмите на фото, чтобы заменить",
        el("button", { class: "btn btn--berry", type: "button", dataset: { action: "menu-add" }, text: "Добавить позицию" })
      ),
      tabs,
      el("div", { class: "menu-editor" }, items.map(menuRow)),
      el("p", { class: "note", text: "Демо: фото, цены и тексты сохраняются только в этом браузере и не попадают на живой сайт." })
    );
  }

  function defaultImage(cat) {
    if (cat === "drinks") return "../assets/img/drink-lemonade.webp";
    if (cat === "desserts") return "../assets/img/dessert-moti-berry.webp";
    return "../assets/img/cake-napoleon.webp";
  }

  function openMenuModal() {
    var name = el("input", { id: "new-name", type: "text", placeholder: "Например, «Медовик»" });
    var desc = el("input", { id: "new-desc", type: "text", placeholder: "Короткое описание" });
    var price = el("input", { id: "new-price", type: "number", min: "0", step: "10", value: "0" });
    var cat = el("select", { id: "new-cat" }, CATS.map(function (c) {
      return el("option", { value: c[0], selected: c[0] === state.menuCat }, c[1]);
    }));

    var pickedPhoto = null;
    var preview = el("img", { class: "menu-photo__img", src: defaultImage(state.menuCat), alt: "" });
    var photoInput = el("input", { type: "file", accept: "image/*", "aria-label": "Фото позиции" });
    var photoHint = el("p", { class: "menu-photo__hint", text: "JPG, PNG или WebP. Сожмётся автоматически." });

    photoInput.addEventListener("change", function () {
      var file = photoInput.files && photoInput.files[0];
      if (!file) return;
      photoHint.textContent = "Обрабатываю фото…";
      compressImage(file).then(function (dataUrl) {
        pickedPhoto = dataUrl;
        preview.src = dataUrl;
        photoHint.textContent = "Фото готово. Можно добавить позицию.";
      }).catch(function () {
        photoHint.textContent = "Не получилось прочитать фото. Попробуйте другое.";
      });
    });

    cat.addEventListener("change", function () {
      if (!pickedPhoto) preview.src = defaultImage(cat.value);
    });

    openModal("Новая позиция",
      el("div", { class: "form-grid" },
        field("Название", name, true),
        field("Описание", desc, true),
        field("Цена, ₸", price),
        field("Раздел", cat),
        el("div", { class: "field field--wide" },
          el("span", { text: "Фото" }),
          el("div", { class: "menu-photo" },
            preview,
            el("div", { class: "menu-photo__side" },
              photoInput,
              photoHint
            )
          )
        )
      ),
      [
        el("button", { class: "btn btn--line", type: "button", on: { click: closeModal }, text: "Отмена" }),
        el("button", { class: "btn btn--berry", type: "button", on: { click: function () {
          var n = name.value.trim();
          if (!n) { name.focus(); toast("Введите название"); return; }
          var id = uid();
          state.data.menu.push({
            id: id,
            category: cat.value,
            name: n,
            desc: desc.value.trim(),
            price: Number(price.value) || 0,
            image: pickedPhoto || defaultImage(cat.value),
            visible: true
          });
          saveData();
          state.menuCat = cat.value;
          closeModal();
          if (ROLES[state.session.role].can.indexOf("menu") !== -1) go("menu");
          else renderMenu();
          toast(pickedPhoto ? "Позиция добавлена с фото" : "Позиция добавлена");
        } }, text: "Добавить" })
      ]
    );

    setTimeout(function () { name.focus(); }, 60);
  }

  function removeMenu(id) {
    var item = state.data.menu.find(function (x) { return x.id === id; });
    if (!item) return;
    askConfirm("Удалить «" + item.name + "» из меню?", function () {
      state.data.menu = state.data.menu.filter(function (x) { return x.id !== id; });
      saveData();
      renderMenu();
      toast("Позиция удалена");
    });
  }

  /* ---------- фото ---------- */

  function photoCard(p) {
    return el("figure", { class: "ph", dataset: { photo: p.id } },
      el("img", { src: p.src, alt: p.alt || p.caption || "", loading: "lazy" }),
      el("figcaption", null,
        el("input", { type: "text", value: p.caption || "", dataset: { field: "caption" }, "aria-label": "Подпись к фото" }),
        el("div", { class: "ph__actions" },
          el("button", { type: "button", dataset: { action: "photo-replace" }, text: "Заменить" }),
          el("button", { class: "is-danger", type: "button", dataset: { action: "photo-del" }, text: "Удалить" })
        )
      )
    );
  }

  function renderPhotos() {
    $("#view-photos").replaceChildren(
      pageHead("медиа", "Фото", state.data.photos.length + " изображений · замените или добавьте свои",
        el("button", { class: "btn btn--berry", type: "button", dataset: { action: "photo-add" }, text: "Добавить фото" })
      ),
      el("div", { class: "photo-grid" }, state.data.photos.map(photoCard)),
      el("p", { class: "note", text: "Демо: фото сжимаются и хранятся в браузере. На сервер ничего не загружается." })
    );
  }

  function pickPhoto(target) {
    state.pendingPhoto = target;
    var input = $("#photo-file");
    input.value = "";
    input.click();
  }

  function compressImage(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var max = 900;
          var scale = Math.min(1, max / Math.max(img.width, img.height));
          var w = Math.max(1, Math.round(img.width * scale));
          var h = Math.max(1, Math.round(img.height * scale));
          var canvas = doc.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext("2d");
          if (!ctx) { reject(new Error("no canvas")); return; }
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.onerror = function () { reject(new Error("bad image")); };
        img.src = reader.result;
      };
      reader.onerror = function () { reject(new Error("read failed")); };
      reader.readAsDataURL(file);
    });
  }

  function removePhoto(id) {
    askConfirm("Удалить фото из подборки?", function () {
      state.data.photos = state.data.photos.filter(function (x) { return x.id !== id; });
      saveData();
      renderPhotos();
      toast("Фото удалено");
    });
  }

  /* ---------- тексты ---------- */

  function renderTexts() {
    var b = state.data.brand;

    function f(key, label, type, wide) {
      var input;
      if (type === "textarea") {
        input = el("textarea", { dataset: { text: key } }, b[key] || "");
      } else {
        input = el("input", { type: "text", value: b[key] || "", dataset: { text: key } });
      }
      return field(label, input, wide);
    }

    $("#view-texts").replaceChildren(
      pageHead("контент", "Тексты и контакты", "Эти поля можно будет подключить к сайту через бэкенд."),
      panel("Главный экран", el("div", { class: "form-grid" },
        f("heroTitle", "Заголовок", "text", true),
        f("heroLead", "Подзаголовок", "textarea", true)
      )),
      panel("Контакты", el("div", { class: "form-grid" },
        f("phone", "Телефон"),
        f("whatsapp", "WhatsApp"),
        f("instagram", "Instagram"),
        f("hours", "Часы работы")
      )),
      panel("Доставка", el("div", { class: "form-grid" },
        f("delivery", "Приём заказов"),
        f("freeFrom", "Бесплатная доставка от"),
        f("birthday", "Скидка на день рождения"),
        f("addressMain", "Главный адрес")
      )),
      panel("Адреса", el("div", { class: "form-grid" },
        f("address2", "Адрес 2"),
        f("address3", "Адрес 3"),
        f("address4", "Адрес 4")
      )),
      el("div", { class: "form-actions" },
        el("button", { class: "btn btn--berry", type: "button", dataset: { action: "texts-save" }, text: "Сохранить тексты" }),
        el("button", { class: "btn btn--line", type: "button", dataset: { action: "texts-reset" }, text: "Вернуть пример" })
      ),
      el("p", { class: "note", text: "Демо: сохранение работает только в этом браузере." })
    );
  }

  function saveTexts() {
    $$("[data-text]").forEach(function (inp) {
      state.data.brand[inp.dataset.text] = inp.value;
    });
    saveData();
    toast("Тексты сохранены");
  }

  function resetTexts() {
    askConfirm("Вернуть исходные тексты?", function () {
      state.data.brand = clone(DEFAULT.brand);
      saveData();
      renderTexts();
      toast("Тексты восстановлены");
    });
  }

  /* ---------- заказы ---------- */

  function renderOrders() {
    var filters = [["all", "Все"], ["new", "Новые"], ["work", "В работе"], ["done", "Выполнены"], ["cancel", "Отменены"]];
    var list = state.data.orders.filter(function (o) {
      return state.orderFilter === "all" || o.status === state.orderFilter;
    });

    var tabs = el("div", { class: "filter-tabs" }, filters.map(function (f) {
      var n = f[0] === "all" ? state.data.orders.length : state.data.orders.filter(function (o) { return o.status === f[0]; }).length;
      return el("button", { class: "filter-tab" + (f[0] === state.orderFilter ? " is-active" : ""), type: "button", dataset: { filter: f[0] } },
        f[1] + " ", el("span", { text: String(n) })
      );
    }));

    $("#view-orders").replaceChildren(
      pageHead("продажи", "Заказы", "Статусы, состав и связь с клиентом.",
        el("button", { class: "btn btn--berry", type: "button", dataset: { action: "order-add" }, text: "Добавить демо-заказ" })
      ),
      tabs,
      panel(null, ordersTable(list, false), null, true),
      el("p", { class: "note", text: "Демо: заказы вымышленные. В рабочей версии сюда приходят реальные заявки с сайта." })
    );
  }

  function addOrder() {
    var names = ["Айгуль", "Данияр", "Мадина", "Ерасыл", "Асель", "Нурлан"];
    var items = ["Наполеон Средний ×1", "Бенто ×1", "Моти чизкейк ×2", "Лимонад ×4, Синнабон ×2", "Торт Милка ×1"];
    var totals = [4200, 7300, 9700, 10200, 12500];
    var max = state.data.orders.reduce(function (m, o) { return Math.max(m, Number(o.number) || 0); }, 1000);
    var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };

    state.data.orders.unshift({
      id: uid(),
      number: max + 1,
      name: pick(names),
      phone: "+7 701 " + String(100 + Math.floor(Math.random() * 899)) + " " + String(10 + Math.floor(Math.random() * 89)) + " " + String(10 + Math.floor(Math.random() * 89)),
      items: pick(items),
      total: pick(totals),
      date: "сегодня",
      status: "new"
    });
    saveData();
    renderOrders();
    updateBadges();
    toast("Демо-заказ добавлен");
  }

  function kv(k, v) {
    return el("div", { class: "kv" }, el("span", { text: k }), el("strong", { text: v }));
  }

  function viewOrder(id) {
    var o = state.data.orders.find(function (x) { return x.id === id; });
    if (!o) return;
    var phone = String(o.phone || "").replace(/[^\d]/g, "");
    var wa = "https://wa.me/" + phone + "?text=" + encodeURIComponent("Здравствуйте! По заказу #" + o.number);

    openModal("Заказ #" + o.number,
      el("div", { class: "order-view" },
        kv("Клиент", o.name),
        kv("Телефон", o.phone),
        kv("Состав", o.items),
        kv("Сумма", fmt(o.total)),
        kv("Дата", o.date),
        kv("Статус", (STATUS[o.status] || STATUS.new)[0])
      ),
      [
        el("a", { class: "btn btn--line", href: wa, target: "_blank", rel: "noopener noreferrer", text: "WhatsApp" }),
        el("button", { class: "btn btn--berry", type: "button", on: { click: closeModal }, text: "Закрыть" })
      ]
    );
  }

  /* ---------- пользователи ---------- */

  function roleSelect(u) {
    var sel = el("select", { class: "role-select", dataset: { userRole: u.id }, "aria-label": "Роль пользователя" });
    [["owner", "владелец"], ["editor", "редактор"], ["manager", "менеджер"]].forEach(function (r) {
      sel.append(el("option", { value: r[0], selected: u.role === r[0] }, r[1]));
    });
    return sel;
  }

  function statusLabel(s) {
    return s === "active" ? "активен" : s === "blocked" ? "заблокирован" : "приглашён";
  }

  function renderUsers() {
    var rows = state.data.users.map(function (u) {
      return el("tr", null,
        el("td", null,
          el("div", { class: "cell-main", text: u.name }),
          el("div", { class: "cell-sub", text: u.email })
        ),
        el("td", null, roleSelect(u)),
        el("td", null, el("span", { class: "badge badge--" + (u.status || "invited"), text: statusLabel(u.status) })),
        el("td", null, el("button", { class: "link-btn", type: "button", dataset: { action: "user-del", id: u.id }, text: "Удалить" }))
      );
    });

    $("#view-users").replaceChildren(
      pageHead("доступ", "Пользователи", "Роли и приглашения. В демо права только имитируются.",
        el("button", { class: "btn btn--berry", type: "button", dataset: { action: "user-add" }, text: "Пригласить пользователя" })
      ),
      panel(null, el("div", { class: "table-wrap" },
        el("table", { class: "table" },
          el("thead", null, el("tr", null, ["Имя и email", "Роль", "Статус", ""].map(function (h) { return el("th", { text: h }); }))),
          el("tbody", null, rows)
        )
      ), null, true),
      el("p", { class: "note", text: "Демо: настоящие права и вход проверяются на сервере, а не в браузере." })
    );
  }

  function openUserModal() {
    var name = el("input", { id: "u-name", type: "text", placeholder: "Имя" });
    var email = el("input", { id: "u-email", type: "email", placeholder: "name@example.com" });
    var role = el("select", { id: "u-role" },
      [["editor", "редактор"], ["manager", "менеджер"], ["owner", "владелец"]].map(function (r) {
        return el("option", { value: r[0] }, r[1]);
      })
    );

    openModal("Пригласить пользователя",
      el("div", { class: "form-grid" },
        field("Имя", name, true),
        field("Email", email, true),
        field("Роль", role)
      ),
      [
        el("button", { class: "btn btn--line", type: "button", on: { click: closeModal }, text: "Отмена" }),
        el("button", { class: "btn btn--berry", type: "button", on: { click: function () {
          var n = name.value.trim();
          var e = email.value.trim();
          if (!n || !e) { toast("Укажите имя и email"); return; }
          state.data.users.push({ id: uid(), name: n, email: e, role: role.value, status: "invited" });
          saveData();
          closeModal();
          renderUsers();
          toast("Приглашение добавлено");
        } }, text: "Пригласить" })
      ]
    );

    setTimeout(function () { name.focus(); }, 60);
  }

  function removeUser(id) {
    var u = state.data.users.find(function (x) { return x.id === id; });
    if (!u) return;
    askConfirm("Удалить пользователя «" + u.name + "»?", function () {
      state.data.users = state.data.users.filter(function (x) { return x.id !== id; });
      saveData();
      renderUsers();
      toast("Пользователь удалён");
    });
  }

  /* ---------- модальные окна ---------- */

  function openModal(title, body, foot) {
    $("#modal-title").textContent = title;
    var b = $("#modal-body");
    b.replaceChildren();
    append(b, body);
    var f = $("#modal-foot");
    f.replaceChildren();
    append(f, foot);
    var d = $("#modal");
    if (typeof d.showModal === "function") d.showModal();
  }

  function closeModal() {
    var d = $("#modal");
    if (d && d.open) d.close();
  }

  function askConfirm(text, onYes) {
    $("#confirm-text").textContent = text;
    $("#confirm-yes").onclick = function () {
      $("#confirm").close();
      onYes();
    };
    var d = $("#confirm");
    if (typeof d.showModal === "function") d.showModal();
  }

  /* ---------- действия ---------- */

  function handleAction(action, btn) {
    if (action === "menu-add") openMenuModal();
    else if (action === "menu-del") removeMenu(btn.closest("[data-id]").dataset.id);
    else if (action === "menu-photo") pickPhoto("menu:" + btn.closest("[data-id]").dataset.id);
    else if (action === "photo-add") pickPhoto("new");
    else if (action === "photo-replace") pickPhoto(btn.closest("[data-photo]").dataset.photo);
    else if (action === "photo-del") removePhoto(btn.closest("[data-photo]").dataset.photo);
    else if (action === "order-add") addOrder();
    else if (action === "order-view") viewOrder(btn.dataset.id);
    else if (action === "go-orders") go("orders");
    else if (action === "texts-save") saveTexts();
    else if (action === "texts-reset") resetTexts();
    else if (action === "user-add") openUserModal();
    else if (action === "user-del") removeUser(btn.dataset.id);
  }

  doc.addEventListener("click", function (e) {
    var nav = e.target.closest("[data-nav]");
    if (nav) { go(nav.dataset.nav); return; }

    var cat = e.target.closest("[data-cat]");
    if (cat) { state.menuCat = cat.dataset.cat; renderMenu(); return; }

    var filt = e.target.closest("[data-filter]");
    if (filt) { state.orderFilter = filt.dataset.filter; renderOrders(); return; }

    var act = e.target.closest("[data-action]");
    if (act) { handleAction(act.dataset.action, act); return; }
  });

  doc.addEventListener("input", function (e) {
    var f = e.target.closest("[data-field]");
    if (!f || f.type === "checkbox") return;

    var row = f.closest(".mi");
    if (row) {
      var item = state.data.menu.find(function (x) { return x.id === row.dataset.id; });
      if (!item) return;
      if (f.dataset.field === "price") item.price = Number(f.value) || 0;
      else item[f.dataset.field] = f.value;
      scheduleSave();
      return;
    }

    var ph = f.closest("[data-photo]");
    if (ph) {
      var p = state.data.photos.find(function (x) { return x.id === ph.dataset.photo; });
      if (p) { p[f.dataset.field] = f.value; scheduleSave(); }
    }
  });

  doc.addEventListener("change", function (e) {
    var f = e.target.closest("[data-field]");
    if (f && f.type === "checkbox") {
      var row = f.closest(".mi");
      if (row) {
        var item = state.data.menu.find(function (x) { return x.id === row.dataset.id; });
        if (item) { item.visible = f.checked; scheduleSave(); }
      }
      return;
    }

    var st = e.target.closest("[data-order-status]");
    if (st) {
      var o = state.data.orders.find(function (x) { return x.id === st.dataset.orderStatus; });
      if (o) {
        o.status = st.value;
        saveData();
        renderOrders();
        updateBadges();
        toast("Статус обновлён");
      }
      return;
    }

    var ur = e.target.closest("[data-user-role]");
    if (ur) {
      var u = state.data.users.find(function (x) { return x.id === ur.dataset.userRole; });
      if (u) { u.role = ur.value; saveData(); }
    }
  });

  /* ---------- файлы ---------- */

  $("#photo-file").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var target = state.pendingPhoto;
    toast("Обрабатываю фото…");

    compressImage(file).then(function (dataUrl) {
      if (typeof target === "string" && target.indexOf("menu:") === 0) {
        var item = state.data.menu.find(function (x) { return x.id === target.slice(5); });
        if (!item) { toast("Позиция не найдена"); return; }
        item.image = dataUrl;
        saveData();
        renderMenu();
        toast("Фото «" + item.name + "» обновлено");
        return;
      }

      if (target === "new") {
        state.data.photos.unshift({ id: uid(), src: dataUrl, caption: "Новое фото", alt: "Фото из панели" });
      } else {
        var p = state.data.photos.find(function (x) { return x.id === target; });
        if (p) p.src = dataUrl;
      }
      saveData();
      renderPhotos();
      toast("Фото обновлено");
    }).catch(function () {
      toast("Не получилось загрузить фото");
    });

    e.target.value = "";
    state.pendingPhoto = null;
  });

  $("#export-btn").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify(state.data, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = el("a", { href: url, download: "hani-demo-data.json" });
    doc.body.append(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
    toast("JSON скачан");
  });

  $("#import-btn").addEventListener("click", function () {
    var input = $("#import-file");
    input.value = "";
    input.click();
  });

  $("#import-file").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var d = JSON.parse(reader.result);
        if (!d || !Array.isArray(d.menu) || !Array.isArray(d.users)) throw new Error("bad");
        state.data = {
          brand: Object.assign({}, DEFAULT.brand, d.brand || {}),
          menu: d.menu,
          photos: Array.isArray(d.photos) ? d.photos : [],
          orders: Array.isArray(d.orders) ? d.orders : [],
          users: d.users
        };
        saveData();
        applyRole();
        go(state.view);
        toast("Данные импортированы");
      } catch (err) {
        toast("Некорректный JSON");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  $("#reset-btn").addEventListener("click", function () {
    askConfirm("Сбросить все демо-данные к исходным?", function () {
      localStorage.removeItem(KEY);
      state.data = clone(DEFAULT);
      saveData();
      applyRole();
      go("dashboard");
      toast("Демо сброшено");
    });
  });

  /* ---------- вход и каркас ---------- */

  function login(role) {
    var s = PRESETS[role] || PRESETS.owner;
    state.session = { name: s.name, email: s.email, role: s.role };
    sessionStorage.setItem(SESSION, JSON.stringify(state.session));
    $("#login").hidden = true;
    $("#app").hidden = false;
    applyRole();
    go("dashboard");
    toast("Вы вошли как " + ROLES[s.role].label);
  }

  $("#login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var email = ($("#login-email").value || "").toLowerCase();
    var role = email.indexOf("editor") === 0 ? "editor" : email.indexOf("manager") === 0 ? "manager" : "owner";
    login(role);
  });

  $$("[data-login]").forEach(function (b) {
    b.addEventListener("click", function () { login(b.dataset.login); });
  });

  $("#logout-btn").addEventListener("click", function () {
    sessionStorage.removeItem(SESSION);
    state.session = null;
    $("#app").hidden = true;
    $("#login").hidden = false;
  });

  $("#side-toggle").addEventListener("click", function () {
    var open = $("#side").classList.toggle("is-open");
    this.setAttribute("aria-expanded", open ? "true" : "false");
  });

  $("#modal-close").addEventListener("click", closeModal);
  $("#modal").addEventListener("click", function (e) { if (e.target === this) closeModal(); });
  $("#confirm-no").addEventListener("click", function () { $("#confirm").close(); });
  $("#confirm-cancel").addEventListener("click", function () { $("#confirm").close(); });

  var saved = getSession();
  if (saved && saved.role && ROLES[saved.role]) {
    state.session = saved;
    $("#login").hidden = true;
    $("#app").hidden = false;
    applyRole();
    go("dashboard");
  } else {
    $("#login").hidden = false;
    $("#app").hidden = true;
  }
})();
