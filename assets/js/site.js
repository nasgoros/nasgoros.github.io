// Dark mode switch, copy buttons and device search (Pagefind).
(function () {
  var body = document.body;
  var theme = document.getElementById("theme");
  theme.addEventListener("click", function () {
    var dark = body.classList.contains("dark") ||
      (!body.classList.contains("light") && matchMedia("(prefers-color-scheme: dark)").matches);
    body.classList.toggle("dark", !dark);
    body.classList.toggle("light", dark);
    try { localStorage.setItem("theme", dark ? "light" : "dark"); } catch (e) {}
  });

  if (navigator.clipboard) document.querySelectorAll(".content pre").forEach(function (pre) {
    var text = pre.textContent.trim();
    var button = document.createElement("button");
    button.type = "button"; button.className = "copy border"; button.textContent = "Copy command";
    button.addEventListener("click", function () {
      navigator.clipboard.writeText(text).then(function () {
        button.textContent = "Copied";
        setTimeout(function () { button.textContent = "Copy command"; }, 2000);
      });
    });
    pre.appendChild(button);
  });

  var form = document.getElementById("search");
  if (!form) return;
  var input = form.querySelector("input"), panel = form.querySelector(".results"), status = form.querySelector(".status");
  var engine, run = 0;

  function load() {
    if (!engine) engine = import(form.dataset.pagefind).then(function (p) { return p.init().then(function () { return p; }); });
    return engine;
  }
  function show(node, message) {
    panel.replaceChildren(node); panel.hidden = false; status.textContent = message;
  }
  function note(message) {
    var p = document.createElement("p"); p.textContent = message; show(p, message);
  }
  function row(data) {
    var li = document.createElement("li"), a = document.createElement("a");
    var name = document.createElement("strong"), chip = document.createElement("small"), code = document.createElement("small");
    a.href = data.url; name.textContent = data.meta.title; chip.textContent = data.meta.chip || ""; code.textContent = data.meta.codename || "";
    var left = document.createElement("span"); left.append(name, chip);
    a.append(left, code); li.append(a); return li;
  }
  async function search() {
    var id = ++run, query = input.value.trim();
    if (!query) { panel.hidden = true; panel.replaceChildren(); status.textContent = ""; return; }
    var found;
    try {
      var pagefind = await load();
      found = await pagefind.search(query);
      found = await Promise.all(found.results.slice(0, 8).map(function (r) { return r.data(); }));
    } catch (e) {
      engine = null;
      if (id === run) note("Search could not load. Pick your device from the list below.");
      return;
    }
    if (id !== run) return;
    // Every typed word must really occur in the device data; Pagefind alone also returns loose matches.
    var words = query.toLowerCase().split(/\s+/);
    found = found.filter(function (d) {
      var all = [d.meta.title, d.meta.codename, d.meta.chip, d.meta.keywords].join(" ").toLowerCase();
      return words.every(function (w) { return all.includes(w); });
    });
    if (!found.length) { note("No device matches “" + query + "”. Try the codename, or see the list below."); return; }
    var ul = document.createElement("ul"); found.forEach(function (d) { ul.append(row(d)); });
    show(ul, found.length === 1 ? "1 device found" : found.length + " devices found");
  }
  var timer;
  input.addEventListener("focus", function () { load().catch(function () { engine = null; }); }, { once: true });
  input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(search, 150); });
  input.addEventListener("keydown", function (e) { if (e.key === "Escape") { input.value = ""; search(); } });
  form.addEventListener("submit", async function (e) {
    e.preventDefault(); clearTimeout(timer); await search();
    var first = panel.querySelector("a"); if (first) location.href = first.href;
  });
  var q = new URLSearchParams(location.search).get("q");
  if (q) input.value = q;
  if (input.value) search();
})();
