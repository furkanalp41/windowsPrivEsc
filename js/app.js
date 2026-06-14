/* ============================================================
   Windows PrivEsc Akademi — uygulama mantığı (bağımlılıksız)
   İçerik index.html içindeki <script type="text/markdown"> bloklarından okunur.
   ============================================================ */
(function () {
  "use strict";

  // -------- Grup tanımları (sıra + etiket + ikon) --------
  var GROUPS = [
    { id: "method",    label: "Başlangıç",            icon: "🧭" },
    { id: "enum",      label: "Enumeration",          icon: "🔍" },
    { id: "foothold",  label: "İlk Erişim",           icon: "🚪" },
    { id: "scenario",  label: "Senaryolar",           icon: "🎯" },
    { id: "ad",        label: "Active Directory",     icon: "🏛️" },
    { id: "technique", label: "Teknik Kütüphanesi",   icon: "🛠️" },
    { id: "privilege", label: "Privilege İstismarı",  icon: "🪙" },
    { id: "helper",    label: "Yardımcı Komutlar",    icon: "⚡" },
    { id: "cheat",     label: "Hızlı Referans",       icon: "📋" }
  ];

  var ENTRIES = [];   // {id, group, title, difficulty, tags[], summary, md}
  var BY_ID = {};

  // -------- İçeriği DOM'dan topla --------
  function loadEntries() {
    var nodes = document.querySelectorAll('script[type="text/markdown"]');
    nodes.forEach(function (n) {
      var md = n.textContent.replace(/^\n/, "");
      // ortak girintiyi kırp (HTML içinde girintili yazılmış olabilir)
      var e = {
        id: n.getAttribute("data-id"),
        group: n.getAttribute("data-group") || "technique",
        title: n.getAttribute("data-title") || n.getAttribute("data-id"),
        difficulty: n.getAttribute("data-difficulty") || "Ref",
        tags: (n.getAttribute("data-tags") || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean),
        summary: n.getAttribute("data-summary") || "",
        md: md
      };
      ENTRIES.push(e);
      BY_ID[e.id] = e;
    });
  }

  function entriesOfGroup(g) { return ENTRIES.filter(function (e) { return e.group === g; }); }

  // ===================== Markdown -> HTML =====================
  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function escAttr(s) { return esc(s).replace(/"/g, "&quot;"); }

  // satır içi: önce escape, sonra `code`, **bold**, [link](url)
  function inline(s) {
    s = esc(s);
    s = s.replace(/`([^`]+)`/g, function (_, c) { return '<code class="inline">' + c + "</code>"; });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_, t, u) {
      return '<a href="' + escAttr(u) + '" target="_blank" rel="noopener">' + t + "</a>";
    });
    return s;
  }

  function highlightCode(raw) {
    // raw zaten HTML-escape'li gelir. Yorum satırlarını ve prompt'ları boya.
    return raw.split("\n").map(function (line) {
      var t = line.replace(/^\s+/, "");
      // tam yorum satırı: # ...  veya  // ...   veya  rem ...
      if (/^#(?!\{)/.test(t) || /^\/\//.test(t) || /^REM\s/i.test(t)) {
        return '<span class="cmt">' + line + "</span>";
      }
      // satır içi yorum  (...   # yorum)
      var m = line.match(/^(.*\S)(\s+#\s.*)$/);
      if (m && !/https?:/.test(m[2])) {
        return m[1] + '<span class="cmt">' + m[2] + "</span>";
      }
      return line;
    }).join("\n");
  }

  var cbCounter = 0;
  function codeBlock(code, lang) {
    var id = "cb" + (cbCounter++);
    var shown = highlightCode(esc(code));
    var label = lang ? esc(lang) : "shell";
    return (
      '<div class="codeblock">' +
        '<div class="cb-bar">' +
          '<span class="dots"><i class="r"></i><i class="y"></i><i class="g"></i></span>' +
          '<span class="cb-lang">' + label + "</span>" +
          '<button class="copy-btn" data-cb="' + id + '">📋 Kopyala</button>' +
        "</div>" +
        '<pre><code id="' + id + '">' + shown + "</code></pre>" +
      "</div>"
    );
  }

  function renderMarkdown(md) {
    var lines = md.replace(/\r\n/g, "\n").split("\n");
    var html = "", i = 0, inList = null;
    function closeList() { if (inList) { html += "</" + inList + ">"; inList = null; } }

    while (i < lines.length) {
      var line = lines[i];
      var trimmed = line.trim();

      // ---- fenced code ----
      if (/^```/.test(trimmed)) {
        var lang = trimmed.slice(3).trim();
        i++;
        var buf = [];
        while (i < lines.length && !/^```/.test(lines[i].trim())) { buf.push(lines[i]); i++; }
        i++; // kapanış ```
        closeList();
        html += codeBlock(buf.join("\n"), lang);
        continue;
      }

      // ---- table ----
      if (/^\s*\|/.test(line) && i + 1 < lines.length && /^\s*\|?[\s:|-]*-{2,}[\s:|-]*$/.test(lines[i + 1])) {
        closeList();
        var head = splitRow(line);
        i += 2; // başlık + ayraç
        var rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(splitRow(lines[i])); i++; }
        html += '<div class="tbl-wrap"><table><thead><tr>' +
          head.map(function (c) { return "<th>" + inline(c) + "</th>"; }).join("") +
          "</tr></thead><tbody>" +
          rows.map(function (r) {
            return "<tr>" + r.map(function (c) { return "<td>" + inline(c) + "</td>"; }).join("") + "</tr>";
          }).join("") +
          "</tbody></table></div>";
        continue;
      }

      // ---- blank ----
      if (trimmed === "") { closeList(); i++; continue; }

      // ---- heading ----
      var hm = line.match(/^(#{1,4})\s+(.*)$/);
      if (hm) { closeList(); var lv = hm[1].length + 1; html += "<h" + lv + ">" + inline(hm[2]) + "</h" + lv + ">"; i++; continue; }

      // ---- hr ----
      if (/^---+$/.test(trimmed)) { closeList(); html += "<hr>"; i++; continue; }

      // ---- callout ----
      var cm = line.match(/^>\s*(note|warn|tip|win|info)\s*:\s*(.*)$/i);
      if (cm) {
        closeList();
        var kind = cm[1].toLowerCase();
        var icons = { note: "ℹ️", warn: "⚠️", tip: "💡", win: "🏆", info: "📌" };
        var labels = { note: "NOT", warn: "DİKKAT", tip: "İPUCU", win: "ROOT/SYSTEM!", info: "BİLGİ" };
        html += '<div class="callout ' + kind + '"><span class="c-i">' + icons[kind] +
          '</span><div><b class="lbl">' + labels[kind] + "</b> " + inline(cm[2]) + "</div></div>";
        i++; continue;
      }

      // ---- generic blockquote ----
      var bm = line.match(/^>\s?(.*)$/);
      if (bm) { closeList(); html += "<blockquote>" + inline(bm[1]) + "</blockquote>"; i++; continue; }

      // ---- unordered list ----
      var um = line.match(/^\s*[-*]\s+(.*)$/);
      if (um) { if (inList !== "ul") { closeList(); html += "<ul>"; inList = "ul"; } html += "<li>" + inline(um[1]) + "</li>"; i++; continue; }

      // ---- ordered list ----
      var om = line.match(/^\s*\d+\.\s+(.*)$/);
      if (om) { if (inList !== "ol") { closeList(); html += "<ol>"; inList = "ol"; } html += "<li>" + inline(om[1]) + "</li>"; i++; continue; }

      // ---- paragraph ----
      closeList();
      var para = [line]; i++;
      while (i < lines.length && lines[i].trim() !== "" &&
        !/^(#{1,4}\s|>|\s*[-*]\s|\s*\d+\.\s|```|---+$|\s*\|)/.test(lines[i])) {
        para.push(lines[i]); i++;
      }
      html += "<p>" + inline(para.join(" ")) + "</p>";
    }
    closeList();
    return html;
  }

  function splitRow(line) {
    var t = line.trim().replace(/^\|/, "").replace(/\|$/, "");
    return t.split("|").map(function (c) { return c.trim(); });
  }

  // ===================== Sidebar =====================
  function buildSidebar() {
    var el = document.getElementById("sidebar");
    var html = "";
    GROUPS.forEach(function (g) {
      var items = entriesOfGroup(g.id);
      if (!items.length) return;
      html += '<div class="nav-group">';
      html += '<div class="nav-group-title"><span>' + g.icon + "</span><span>" + g.label + "</span></div>";
      items.forEach(function (e) {
        var diff = (g.id === "scenario") ? '<span class="diff diff-' + e.difficulty + '">' + e.difficulty + "</span>" : "";
        html += '<div class="nav-item" data-go="' + e.id + '">' +
          '<span class="n-ico">' + numIco(g.id, items.indexOf(e)) + "</span>" +
          "<span>" + esc(e.title) + "</span>" + diff + "</div>";
      });
      html += "</div>";
    });
    el.innerHTML = html;
  }

  function numIco(group, idx) {
    if (group === "scenario") return "S" + (idx + 1);
    return "›";
  }

  function setActiveNav(id) {
    document.querySelectorAll(".nav-item").forEach(function (n) {
      n.classList.toggle("active", n.getAttribute("data-go") === id);
    });
  }

  // ===================== Render views =====================
  var main = function () { return document.getElementById("content"); };

  function renderHome() {
    setActiveNav(null);
    var flow =
      "[1] Foothold (düşük yetkili shell)\n" +
      "      |\n" +
      "      v\n" +
      "[2] ENUMERATION  ->  whoami /priv  |  whoami /groups  |  systeminfo  |  winPEAS\n" +
      "      |\n" +
      "      v\n" +
      "[3] VEKTÖR SEÇ  ->  Token? Servis? Kayıtlı şifre? Kernel? Zamanlanmış görev?\n" +
      "      |\n" +
      "      v\n" +
      "[4] İSTİSMAR  ->  payload hazırla -> dosyayı transfer et -> tetikle\n" +
      "      |\n" +
      "      v\n" +
      "[5] NT AUTHORITY\\SYSTEM  ->  proof.txt / root.txt";

    var cards = "";
    GROUPS.forEach(function (g) {
      if (g.id === "method") return;
      var items = entriesOfGroup(g.id);
      cards += '<div class="card" data-go="' + (items[0] ? items[0].id : "") + '">' +
        '<div class="c-ico">' + g.icon + "</div>" +
        "<h3>" + g.label + "</h3>" +
        "<p>" + items.length + " bölüm</p></div>";
    });

    main().innerHTML =
      '<div class="hero">' +
        "<h1>Windows <span class=\"grad\">Privilege Escalation</span><br>Akademi</h1>" +
        '<p class="lead">OSCP Proving Grounds, Hack The Box ve TryHackMe (tjnull) için ' +
          "sıfırdan SYSTEM'e — her vektör, her komut, senaryo senaryo. Soldaki menüden bir " +
          "senaryo seç, adım adım ilerle. Üstteki arama ile herhangi bir komutu anında bul.</p>" +
        '<div class="flow">' + esc(flow) + "</div>" +
        '<div class="cards">' + cards + "</div>" +
      "</div>";
    document.title = "Windows PrivEsc Akademi";
    window.scrollTo(0, 0);
  }

  function renderEntry(id) {
    var e = BY_ID[id];
    if (!e) { renderHome(); return; }
    setActiveNav(id);
    var g = GROUPS.filter(function (x) { return x.id === e.group; })[0] || {};
    var diffBadge = (e.group === "scenario")
      ? '<span class="badge"><span class="diff diff-' + e.difficulty + '">' + e.difficulty + "</span></span>" : "";
    var tags = e.tags.map(function (t) { return '<span class="badge tag">' + esc(t) + "</span>"; }).join("");

    var html =
      '<div class="entry-head">' +
        '<div class="breadcrumb">' + (g.icon || "") + " " + esc(g.label || "") + "</div>" +
        "<h1>" + esc(e.title) + "</h1>" +
        '<div class="badges">' + diffBadge + tags + "</div>" +
      "</div>" +
      '<div class="md">' + renderMarkdown(e.md) + "</div>" +
      entryNav(e);

    main().innerHTML = html;
    document.title = e.title + " — Windows PrivEsc Akademi";
    window.scrollTo(0, 0);
  }

  function entryNav(e) {
    var idx = ENTRIES.indexOf(e);
    var prev = ENTRIES[idx - 1], next = ENTRIES[idx + 1];
    var h = '<div class="entry-nav">';
    h += prev
      ? '<a data-go="' + prev.id + '"><div class="lbl">← Önceki</div><div class="ttl">' + esc(prev.title) + "</div></a>"
      : '<a style="visibility:hidden"></a>';
    h += next
      ? '<a class="nx" data-go="' + next.id + '"><div class="lbl">Sonraki →</div><div class="ttl">' + esc(next.title) + "</div></a>"
      : '<a style="visibility:hidden"></a>';
    return h + "</div>";
  }

  // ===================== Arama =====================
  function runSearch(q) {
    q = q.trim().toLowerCase();
    if (!q) { route(); return; }
    setActiveNav(null);
    var terms = q.split(/\s+/);
    var hits = ENTRIES.map(function (e) {
      var hay = (e.title + " " + e.tags.join(" ") + " " + e.summary + " " + e.md).toLowerCase();
      var score = 0, ok = true;
      terms.forEach(function (t) {
        if (e.title.toLowerCase().indexOf(t) >= 0) score += 10;
        if (e.tags.join(" ").toLowerCase().indexOf(t) >= 0) score += 6;
        var c = hay.split(t).length - 1;
        if (c === 0) ok = false; else score += c;
      });
      return ok ? { e: e, score: score } : null;
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score; });

    var html = '<div class="search-results"><h2>"' + esc(q) + '" için ' + hits.length + " sonuç</h2>";
    if (!hits.length) html += '<div class="empty">Sonuç yok. Farklı bir terim dene (örn: <code class="inline">certutil</code>, <code class="inline">seimpersonate</code>, <code class="inline">unquoted</code>).</div>';
    hits.forEach(function (h) {
      var e = h.e;
      var g = GROUPS.filter(function (x) { return x.id === e.group; })[0] || {};
      var snippet = makeSnippet(e.md, terms[0]);
      html += '<div class="res-item" data-go="' + e.id + '">' +
        '<div class="r-grp">' + (g.icon || "") + " " + esc(g.label || "") + "</div>" +
        "<h3>" + esc(e.title) + "</h3>" +
        "<p>" + snippet + "</p></div>";
    });
    html += "</div>";
    main().innerHTML = html;
    window.scrollTo(0, 0);
  }

  function makeSnippet(md, term) {
    var plain = md.replace(/[`#>*|]/g, " ").replace(/\s+/g, " ").trim();
    var low = plain.toLowerCase();
    var pos = low.indexOf(term);
    var start = pos < 0 ? 0 : Math.max(0, pos - 40);
    var snip = plain.substr(start, 160);
    snip = esc(snip);
    if (term) {
      var re = new RegExp("(" + term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
      snip = snip.replace(re, "<mark>$1</mark>");
    }
    return (start > 0 ? "…" : "") + snip + "…";
  }

  // ===================== Routing =====================
  function route() {
    var h = location.hash.replace(/^#\/?/, "");
    var input = document.getElementById("search");
    if (input && input.value && document.activeElement !== input) input.value = "";
    if (!h || h === "home") { renderHome(); return; }
    renderEntry(h);
  }

  function go(id) {
    if (!id) return;
    var input = document.getElementById("search");
    if (input) input.value = "";
    location.hash = "/" + id;
    document.body.classList.remove("nav-open");
  }

  // ===================== Kopyalama + olaylar =====================
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove("show"); }, 1400);
  }

  function copyCode(btn) {
    var code = document.getElementById(btn.getAttribute("data-cb"));
    if (!code) return;
    var text = code.textContent;
    var done = function () {
      btn.classList.add("done"); btn.textContent = "✓ Kopyalandı";
      toast("Komut panoya kopyalandı");
      setTimeout(function () { btn.classList.remove("done"); btn.textContent = "📋 Kopyala"; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else { fallbackCopy(text, done); }
  }
  function fallbackCopy(text, cb) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); cb(); } catch (e) {}
    document.body.removeChild(ta);
  }

  function bindEvents() {
    // delege: tıklamalar
    document.addEventListener("click", function (ev) {
      var cb = ev.target.closest(".copy-btn");
      if (cb) { copyCode(cb); return; }
      var go_ = ev.target.closest("[data-go]");
      if (go_) { go(go_.getAttribute("data-go")); return; }
    });
    // arama
    var input = document.getElementById("search");
    var deb;
    input.addEventListener("input", function () {
      clearTimeout(deb); deb = setTimeout(function () { runSearch(input.value); }, 120);
    });
    input.addEventListener("keydown", function (e) { if (e.key === "Escape") { input.value = ""; route(); input.blur(); } });
    // '/' ile aramaya odaklan
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && document.activeElement !== input) { e.preventDefault(); input.focus(); }
    });
    // mobil menü
    document.getElementById("menuBtn").addEventListener("click", function () { document.body.classList.toggle("nav-open"); });
    document.querySelector(".backdrop").addEventListener("click", function () { document.body.classList.remove("nav-open"); });
    window.addEventListener("hashchange", route);
  }

  // ===================== Init =====================
  document.addEventListener("DOMContentLoaded", function () {
    loadEntries();
    buildSidebar();
    bindEvents();
    route();
  });
})();
